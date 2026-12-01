import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, canReview, getIp, handle, logAudit, ok, requireUser } from "@/lib/api";
import { MEASUREMENT_FIELDS } from "@/lib/constants";

function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

async function loadActivity(id: string) {
  const activity = await db.activity.findUnique({
    where: { id },
    include: {
      category: true,
      district: true, tehsil: true, unionCouncil: true,
      campaign: { select: { id: true, title: true } },
      photos: { orderBy: { sortOrder: "asc" }, select: { id: true, type: true, caption: true, size: true } },
      verifications: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { reviewer: { select: { id: true, fullName: true, role: true } } },
      },
    },
  });
  if (!activity) throw new ApiError("Activity not found", 404);
  return activity;
}

function canView(user: any, activity: any): boolean {
  if (activity.userId === user.id) return true;
  if (user.role === "SUPER_ADMIN") return true;
  if (activity.status === "VERIFIED" && activity.isPublic) return true;
  if (canReview(user)) {
    // jurisdiction check
    if (user.role === "DISTRICT_ADMIN") {
      const d = user.assignedDistrictId || user.districtId;
      return !d || activity.districtId === d;
    }
    if (user.role === "COORDINATOR") {
      const uc = user.assignedUcId;
      const t = user.assignedTehsilId || user.tehsilId;
      const d = user.assignedDistrictId || user.districtId;
      return uc ? activity.unionCouncilId === uc : t ? activity.tehsilId === t : d ? activity.districtId === d : true;
    }
  }
  return false;
}

function canEdit(user: any, activity: any): boolean {
  if (activity.userId !== user.id) return false;
  return ["DRAFT", "REJECTED", "CORRECTION"].includes(activity.status);
}

/** GET: activity detail (owner, reviewer, or public-verified) */
export const GET = handle(async (_req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser();
  const { id } = await ctx.params;
  const activity = await loadActivity(id);
  if (!canView(user, activity)) throw new ApiError("You do not have access to this activity record", 403);
  return ok({ activity, permissions: { canEdit: canEdit(user, activity), canReview: canReview(user) && activity.userId !== user.id && activity.status !== "VERIFIED" } });
});

/** PUT: edit own activity before verification / after correction request */
export const PUT = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await ctx.params;
  const activity = await loadActivity(id);
  if (!canEdit(user, activity)) {
    throw new ApiError("This record cannot be edited (verified records are locked)", 403);
  }
  const body = await req.json();

  const title = String(body.title || activity.title).trim();
  const categoryId = String(body.categoryId || activity.categoryId);
  const description = String(body.description || activity.description).trim();
  const dateStr = String(body.date || activity.date.toISOString());
  if (title.length < 5) throw new ApiError("Activity title must be at least 5 characters");
  if (description.length < 20) throw new ApiError("Please describe the activity in at least 20 characters");
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) throw new ApiError("Invalid date");

  const category = await db.activityCategory.findUnique({ where: { id: categoryId } });
  if (!category || !category.active) throw new ApiError("Invalid category");

  const impact: Record<string, number | null> = {};
  for (const f of MEASUREMENT_FIELDS) {
    if (f.key === "participants") continue;
    impact[f.key] = numOrNull(body[f.key]);
  }
  const participants = Math.max(1, numOrNull(body.participants) ?? activity.participants);
  if (impact.treesPlanted != null && impact.treesSurviving != null && impact.treesSurviving > impact.treesPlanted) {
    throw new ApiError("Surviving trees cannot exceed trees planted");
  }

  // optionally replace photos
  const photosInput = body.photos;
  if (photosInput !== undefined) {
    if (!Array.isArray(photosInput) || photosInput.length === 0) {
      throw new ApiError("At least one photograph is required");
    }
    await db.activityPhoto.deleteMany({ where: { activityId: id } });
    for (const [i, p] of photosInput.slice(0, 8).entries()) {
      const dataUrl = String(p?.dataUrl || "");
      const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(dataUrl);
      if (!m) throw new ApiError("Unsupported photo format");
      const size = Math.floor(m[2].length * 0.75);
      if (size > 1_600_000) throw new ApiError("Photo too large (max 1.6MB)");
      await db.activityPhoto.create({
        data: {
          activityId: id,
          type: ["BEFORE", "DURING", "AFTER", "OTHER"].includes(String(p?.type)) ? String(p.type) : "DURING",
          mime: m[1], size, data: m[2],
          caption: p?.caption ? String(p.caption).slice(0, 160) : null,
          sortOrder: i,
        },
      });
    }
  }

  const updated = await db.activity.update({
    where: { id },
    data: {
      title, categoryId, description, date,
      startTime: body.startTime !== undefined ? (body.startTime ? String(body.startTime) : null) : undefined,
      endTime: body.endTime !== undefined ? (body.endTime ? String(body.endTime) : null) : undefined,
      durationHours: numOrNull(body.durationHours),
      village: body.village !== undefined ? String(body.village || "").trim() || null : undefined,
      locationDetails: body.locationDetails !== undefined ? String(body.locationDetails || "").trim() || null : undefined,
      lat: numOrNull(body.lat), lng: numOrNull(body.lng),
      participants,
      organizer: body.organizer !== undefined ? String(body.organizer || "").trim() || null : undefined,
      treesPlanted: impact.treesPlanted, treesSurviving: impact.treesSurviving,
      wasteCollectedKg: impact.wasteCollectedKg,
      wasteRecycledKg: impact.wasteRecycledKg,
      locationsCleaned: impact.locationsCleaned,
      areaCleanedSqm: impact.areaCleanedSqm,
      awarenessSessions: impact.awarenessSessions,
      volunteerHours: impact.volunteerHours,
    },
  });

  await logAudit({ actor: user, action: "ACTIVITY_UPDATED", entity: "Activity", entityId: id, details: title, ip: getIp(req) });
  return ok({ activity: { id: updated.id, code: updated.code, status: updated.status } });
});

/** DELETE: delete own unverified activity (or admin) */
export const DELETE = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await ctx.params;
  const activity = await loadActivity(id);
  const isOwner = activity.userId === user.id;
  const isAdmin = user.role === "SUPER_ADMIN";
  if (!isOwner && !isAdmin) throw new ApiError("Not permitted", 403);
  if (isOwner && activity.status === "VERIFIED" && !isAdmin) {
    throw new ApiError("Verified activities cannot be deleted. Contact the administrator.", 403);
  }
  await db.activity.delete({ where: { id } });
  await logAudit({ actor: user, action: "ACTIVITY_DELETED", entity: "Activity", entityId: id, details: activity.title, ip: getIp(req) });
  return ok({ deleted: true });
});
