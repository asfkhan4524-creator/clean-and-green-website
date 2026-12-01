import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, notify, ok, requireUser } from "@/lib/api";

/** POST: owner submits a draft, or resubmits after correction/rejection */
export const POST = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await ctx.params;

  const activity = await db.activity.findUnique({
    where: { id },
    include: { photos: { select: { id: true } }, tehsil: true },
  });
  if (!activity) throw new ApiError("Activity not found", 404);
  if (activity.userId !== user.id) throw new ApiError("Only the owner can submit this activity", 403);
  if (!["DRAFT", "REJECTED", "CORRECTION"].includes(activity.status)) {
    throw new ApiError("This activity is already submitted", 409);
  }
  if (activity.photos.length === 0) {
    throw new ApiError("Please attach at least one photograph before submitting");
  }

  const wasResubmission = activity.status !== "DRAFT";
  await db.activity.update({
    where: { id },
    data: {
      status: "SUBMITTED",
      rejectionReason: null,
      correctionNote: null,
      resubmissions: wasResubmission ? activity.resubmissions + 1 : 0,
    },
  });
  await db.activityVerification.create({
    data: {
      activityId: id, reviewerId: user.id,
      action: wasResubmission ? "RESUBMITTED" : "SUBMITTED",
      comment: wasResubmission ? "Corrections applied and resubmitted for verification." : "Activity submitted for verification.",
    },
  });

  const reviewers = await db.user.findMany({
    where: {
      status: "ACTIVE",
      OR: [
        { role: "SUPER_ADMIN" },
        { role: "DISTRICT_ADMIN", assignedDistrictId: activity.districtId },
        { role: "COORDINATOR", canVerify: true,
          OR: [{ assignedUcId: activity.unionCouncilId }, { assignedTehsilId: activity.tehsilId }, { assignedDistrictId: activity.districtId }] },
      ],
    },
    select: { id: true },
  });
  for (const r of reviewers) {
    if (r.id === user.id) continue;
    await notify(r.id, wasResubmission ? "ACTIVITY_SUBMITTED" : "ACTIVITY_SUBMITTED",
      wasResubmission ? "Activity resubmitted for verification" : "New activity awaiting verification",
      `${user.fullName} submitted "${activity.title}" in ${activity.tehsil.name}. Open the verification queue to review it.`, "verification");
  }

  await logAudit({ actor: user, action: wasResubmission ? "ACTIVITY_RESUBMITTED" : "ACTIVITY_SUBMITTED", entity: "Activity", entityId: id, details: activity.title, ip: getIp(req) });
  return ok({ status: "SUBMITTED" });
});
