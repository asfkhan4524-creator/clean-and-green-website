import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, notify, ok, requireUser } from "@/lib/api";

/** POST: join a campaign */
export const POST = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await ctx.params;
  const campaign = await db.campaign.findUnique({ where: { id } });
  if (!campaign) throw new ApiError("Campaign not found", 404);
  if (["CANCELLED", "COMPLETED"].includes(campaign.status)) throw new ApiError("This campaign is not accepting registrations", 409);

  await db.campaignRegistration.upsert({
    where: { campaignId_userId: { campaignId: id, userId: user.id } },
    create: { campaignId: id, userId: user.id },
    update: { status: "JOINED" },
  });
  await notify(user.id, "CAMPAIGN_ANNOUNCED", `Joined: ${campaign.title}`,
    "You are registered for this campaign. Activities you submit can now be linked to it.", "my-activities");
  if (campaign.coordinatorId) {
    await notify(campaign.coordinatorId, "TASK_ASSIGNED", "New campaign registration",
      `${user.fullName} registered for "${campaign.title}".`, "campaigns");
  }
  await logAudit({ actor: user, action: "CAMPAIGN_JOINED", entity: "Campaign", entityId: id, details: campaign.title, ip: getIp(req) });
  return ok({ joined: true });
});

/** DELETE: withdraw from a campaign */
export const DELETE = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await ctx.params;
  await db.campaignRegistration.updateMany({
    where: { campaignId: id, userId: user.id, status: "JOINED" },
    data: { status: "WITHDRAWN" },
  });
  return ok({ withdrawn: true });
});
