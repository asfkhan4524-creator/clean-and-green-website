import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, notify, ok, requireRole, requireUser } from "@/lib/api";

/** GET: campaigns for management (admins/coordinators) + volunteer participation view */
export const GET = handle(async () => {
  const user = await requireUser();
  const campaigns = await db.campaign.findMany({
    orderBy: { startDate: "desc" },
    include: {
      category: { select: { id: true, name: true, color: true, icon: true } },
      pillar: { select: { id: true, title: true } },
      coordinator: { select: { id: true, fullName: true } },
      _count: { select: { registrations: { where: { status: "JOINED" } }, activities: true } },
    },
  });
  const myRegs = await db.campaignRegistration.findMany({ where: { userId: user.id, status: "JOINED" }, select: { campaignId: true } });
  const mine = new Set(myRegs.map((r) => r.campaignId));
  return ok({
    campaigns: campaigns.map((c) => ({ ...c, joined: mine.has(c.id) })),
  });
});

/** POST: create campaign (admin) */
export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN", "DISTRICT_ADMIN");
  const body = await req.json();
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  if (title.length < 5) throw new ApiError("Campaign title must be at least 5 characters");
  if (description.length < 20) throw new ApiError("Please describe the campaign (at least 20 characters)");
  const startDate = new Date(body.startDate);
  const endDate = new Date(body.endDate);
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) throw new ApiError("Please provide valid start and end dates");
  if (endDate <= startDate) throw new ApiError("End date must be after the start date");

  const campaign = await db.campaign.create({
    data: {
      title, description,
      objectives: String(body.objectives || "").trim() || null,
      categoryId: body.categoryId ? String(body.categoryId) : null,
      pillarId: body.pillarId ? String(body.pillarId) : null,
      startDate, endDate,
      location: String(body.location || "").trim() || null,
      targetParticipants: Math.max(0, Number(body.targetParticipants) || 0),
      coordinatorId: body.coordinatorId ? String(body.coordinatorId) : null,
      status: ["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"].includes(body.status) ? body.status : "PLANNED",
      isPublic: body.isPublic !== false,
    },
  });

  // announce to active volunteers
  const volunteers = await db.user.findMany({ where: { role: "VOLUNTEER", status: "ACTIVE" }, select: { id: true } });
  for (const v of volunteers) {
    await notify(v.id, "CAMPAIGN_ANNOUNCED", `New campaign: ${title}`, description.slice(0, 160), "campaigns");
  }

  await logAudit({ actor: user, action: "CAMPAIGN_CREATED", entity: "Campaign", entityId: campaign.id, details: title, ip: getIp(req) });
  return ok({ campaign });
});

/** PATCH: update campaign (admin) */
export const PATCH = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN", "DISTRICT_ADMIN");
  const body = await req.json();
  const id = String(body.id || "");
  const campaign = await db.campaign.findUnique({ where: { id } });
  if (!campaign) throw new ApiError("Campaign not found", 404);

  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = String(body.title).trim();
  if (body.description !== undefined) data.description = String(body.description).trim();
  if (body.objectives !== undefined) data.objectives = String(body.objectives || "").trim() || null;
  if (body.location !== undefined) data.location = String(body.location || "").trim() || null;
  if (body.status !== undefined && ["PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"].includes(body.status)) data.status = body.status;
  if (body.targetParticipants !== undefined) data.targetParticipants = Math.max(0, Number(body.targetParticipants) || 0);
  if (body.startDate) data.startDate = new Date(body.startDate);
  if (body.endDate) data.endDate = new Date(body.endDate);
  if (body.isPublic !== undefined) data.isPublic = Boolean(body.isPublic);
  if (body.coordinatorId !== undefined) data.coordinatorId = body.coordinatorId ? String(body.coordinatorId) : null;

  const updated = await db.campaign.update({ where: { id }, data });
  await logAudit({ actor: user, action: "CAMPAIGN_UPDATED", entity: "Campaign", entityId: id, details: `${updated.title} (${updated.status})`, ip: getIp(req) });
  return ok({ campaign: updated });
});

/** DELETE: cancel campaign (super admin) */
export const DELETE = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const id = String(body.id || "");
  const campaign = await db.campaign.findUnique({ where: { id } });
  if (!campaign) throw new ApiError("Campaign not found", 404);
  const used = await db.activity.count({ where: { campaignId: id } });
  if (used > 0) {
    const updated = await db.campaign.update({ where: { id }, data: { status: "CANCELLED" } });
    await logAudit({ actor: user, action: "CAMPAIGN_CANCELLED", entity: "Campaign", entityId: id, details: campaign.title, ip: getIp(req) });
    return ok({ cancelled: true, campaign: updated });
  }
  await db.campaign.delete({ where: { id } });
  await logAudit({ actor: user, action: "CAMPAIGN_DELETED", entity: "Campaign", entityId: id, details: campaign.title, ip: getIp(req) });
  return ok({ deleted: true });
});
