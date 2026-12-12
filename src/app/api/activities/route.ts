import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, canReview, getIp, handle, jurisdictionWhere, logAudit, notify, ok, requireUser } from "@/lib/api";
import { MEASUREMENT_FIELDS } from "@/lib/constants";

const MAX_PHOTOS = 8;
const MAX_PHOTO_BYTES = 1_600_000; // ~1.6MB binary each
const PHOTO_TYPES = ["BEFORE", "DURING", "AFTER", "OTHER"];

function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parsePhotos(input: unknown): { type: string; mime: string; size: number; data: string; caption: string | null }[] {
  if (!Array.isArray(input)) return [];
  const out: { type: string; mime: string; size: number; data: string; caption: string | null }[] = [];
  for (const p of input.slice(0, MAX_PHOTOS)) {
    const dataUrl = String(p?.dataUrl || p || "");
    const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(dataUrl);
    if (!m) throw new ApiError("One of the photographs is in an unsupported format");
    const mime = m[1];
    if (!["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(mime)) {
      throw new ApiError("Only JPEG, PNG, WebP images are allowed");
    }
    const size = Math.floor(m[2].length * 0.75);
    if (size > MAX_PHOTO_BYTES) throw new ApiError("One of the photographs is too large (max 1.6MB). Please choose a smaller image.");
    const type = PHOTO_TYPES.includes(String(p?.type)) ? String(p.type) : "DURING";
    const caption = p?.caption ? String(p.caption).slice(0, 160) : null;
    out.push({ type, mime, size, data: m[2], caption });
  }
  return out;
}

/** GET: role-scoped activity list with filters */
export const GET = handle(async (req: NextRequest) => {
  const user = await requireUser();
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize") || 12)));

  const where: Record<string, unknown> = {};
  const status = sp.get("status");
  if (status && status !== "ALL") where.status = status;
  if (sp.get("categoryId")) where.categoryId = sp.get("categoryId");
  if (sp.get("campaignId")) where.campaignId = sp.get("campaignId");
  // Geography parameters may narrow the list. They are applied before the
  // session scope so they cannot replace an assigned district, tehsil, or UC.
  if (sp.get("districtId")) where.districtId = sp.get("districtId");
  if (sp.get("tehsilId")) where.tehsilId = sp.get("tehsilId");
  if (sp.get("ucId")) where.unionCouncilId = sp.get("ucId");
  const mine = sp.get("mine") === "1";
  if (mine || user.role === "VOLUNTEER") {
    where.userId = user.id;
  } else {
    Object.assign(where, jurisdictionWhere(user));
  }
  if (sp.get("from") || sp.get("to")) {
    where.date = {
      ...(sp.get("from") ? { gte: new Date(sp.get("from")!) } : {}),
      ...(sp.get("to") ? { lte: new Date(sp.get("to") + "T23:59:59") } : {}),
    };
  }
  const search = sp.get("search")?.trim();
  if (search) {
    where.OR = [{ title: { contains: search } }, { village: { contains: search } }, { code: { contains: search } }];
  }

  const [total, activities] = await Promise.all([
    db.activity.count({ where }),
    db.activity.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true, code: true, title: true, description: true, date: true, village: true, status: true,
        participants: true, treesPlanted: true, wasteCollectedKg: true, wasteRecycledKg: true,
        volunteerHours: true, rejectionReason: true, correctionNote: true, verifiedAt: true, createdAt: true,
        category: { select: { id: true, name: true, color: true, icon: true } },
        district: { select: { id: true, name: true } },
        tehsil: { select: { id: true, name: true } },
        unionCouncil: { select: { id: true, name: true } },
        user: { select: { id: true, fullName: true, volunteerCode: true } },
        campaign: { select: { id: true, title: true } },
        _count: { select: { photos: true } },
      },
    }),
  ]);

  return ok({ total, page, pageSize, items: activities });
});

/** POST: create activity (any authenticated user can submit) */
export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const body = await req.json();

  const title = String(body.title || "").trim();
  const categoryId = String(body.categoryId || "");
  const description = String(body.description || "").trim();
  const dateStr = String(body.date || "");
  const districtId = String(body.districtId || "");
  const tehsilId = String(body.tehsilId || "");
  const unionCouncilId = String(body.unionCouncilId || "");
  const status = body.status === "DRAFT" ? "DRAFT" : "SUBMITTED";

  if (title.length < 5) throw new ApiError("Activity title must be at least 5 characters");
  if (title.length > 120) throw new ApiError("Activity title is too long");
  if (!categoryId) throw new ApiError("Please select an activity category");
  if (description.length < 20) throw new ApiError("Please describe the activity in at least 20 characters");
  if (!dateStr || isNaN(Date.parse(dateStr))) throw new ApiError("Please provide a valid activity date");
  const date = new Date(dateStr);
  if (date > new Date(Date.now() + 86400000)) throw new ApiError("Activity date cannot be in the future");

  const uc = await db.unionCouncil.findUnique({ where: { id: unionCouncilId }, include: { tehsil: true } });
  if (!uc || uc.tehsilId !== tehsilId) throw new ApiError("Invalid union council");
  const tehsil = await db.tehsil.findUnique({ where: { id: tehsilId } });
  if (!tehsil || tehsil.districtId !== districtId) throw new ApiError("Invalid tehsil");

  const category = await db.activityCategory.findUnique({ where: { id: categoryId } });
  if (!category || !category.active) throw new ApiError("Invalid category");

  const lat = numOrNull(body.lat);
  const lng = numOrNull(body.lng);
  if (lat !== null && (lat < -90 || lat > 90)) throw new ApiError("Invalid latitude");
  if (lng !== null && (lng < -180 || lng > 180)) throw new ApiError("Invalid longitude");

  // impact numbers
  const impact: Record<string, number | null> = {};
  for (const f of MEASUREMENT_FIELDS) {
    if (f.key === "participants") continue;
    const v = numOrNull(body[f.key]);
    if (v !== null && v < 0) throw new ApiError(`${f.label} cannot be negative`);
    impact[f.key] = v;
  }
  const participants = Math.max(1, numOrNull(body.participants) ?? 1);
  const treesPlanted = impact.treesPlanted;
  const treesSurviving = impact.treesSurviving;
  if (treesPlanted != null && treesSurviving != null && treesSurviving > treesPlanted) {
    throw new ApiError("Surviving trees cannot exceed trees planted");
  }

  const photos = parsePhotos(body.photos);
  if (status === "SUBMITTED" && photos.length === 0) {
    throw new ApiError("Please attach at least one photograph as evidence before submitting");
  }

  let code = `GCM-${new Date().getFullYear()}-D${Date.now().toString(36).toUpperCase()}`;
  const seq = (await db.activity.count()) + 1;
  code = `GCM-${new Date().getFullYear()}-${String(seq).padStart(5, "0")}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

  const activity = await db.activity.create({
    data: {
      code, title, categoryId, description,
      userId: user.id,
      date,
      startTime: body.startTime ? String(body.startTime) : null,
      endTime: body.endTime ? String(body.endTime) : null,
      durationHours: numOrNull(body.durationHours),
      districtId, tehsilId, unionCouncilId,
      village: String(body.village || "").trim() || null,
      locationDetails: String(body.locationDetails || "").trim() || null,
      lat, lng,
      participants,
      organizer: String(body.organizer || "").trim() || null,
      status,
      campaignId: body.campaignId ? String(body.campaignId) : null,
      treesPlanted, treesSurviving,
      wasteCollectedKg: impact.wasteCollectedKg,
      wasteRecycledKg: impact.wasteRecycledKg,
      locationsCleaned: impact.locationsCleaned,
      areaCleanedSqm: impact.areaCleanedSqm,
      awarenessSessions: impact.awarenessSessions,
      volunteerHours: impact.volunteerHours,
      photos: { create: photos.map((p, i) => ({ ...p, sortOrder: i })) },
    },
  });

  await db.activityVerification.create({
    data: {
      activityId: activity.id, reviewerId: user.id,
      action: status === "DRAFT" ? "DRAFT_CREATED" : "SUBMITTED",
      comment: status === "DRAFT" ? "Draft saved." : "Activity submitted for verification.",
    },
  });

  if (status === "SUBMITTED") {
    // notify reviewers in jurisdiction
    const reviewers = await db.user.findMany({
      where: {
        status: "ACTIVE",
        OR: [
          { role: "SUPER_ADMIN" },
          { role: "DISTRICT_ADMIN", assignedDistrictId: districtId },
          { role: "COORDINATOR", canVerify: true,
            OR: [{ assignedUcId: unionCouncilId }, { assignedTehsilId: tehsilId }, { assignedDistrictId: districtId }] },
        ],
      },
      select: { id: true },
    });
    for (const r of reviewers) {
      if (r.id === user.id) continue;
      await notify(r.id, "ACTIVITY_SUBMITTED", "New activity awaiting verification",
        `${user.fullName} submitted "${title}" in ${tehsil.name}. Open the verification queue to review it.`, "verification");
    }
  }

  await logAudit({
    actor: user, action: status === "DRAFT" ? "ACTIVITY_DRAFT" : "ACTIVITY_SUBMITTED",
    entity: "Activity", entityId: activity.id, details: title, ip: getIp(req),
  });

  return ok({ activity: { id: activity.id, code: activity.code, status: activity.status } });
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
