import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, canReview, getIp, handle, jurisdictionWhere, logAudit, notify, ok, requireUser } from "@/lib/api";
import { evaluateBadges } from "@/lib/badges";

/**
 * POST: reviewer action on an activity.
 * body: { action: "START_REVIEW" | "APPROVE" | "REJECT" | "REQUEST_CORRECTION", comment? }
 * Reviewers cannot verify their own activities.
 */
export const POST = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const user = await requireUser();
  const { id } = await ctx.params;
  const body = await req.json();
  const action = String(body.action || "");
  const comment = String(body.comment || "").trim();

  if (!canReview(user)) throw new ApiError("You are not authorized to review activities", 403);

  const activity = await db.activity.findUnique({ where: { id }, include: { user: true, tehsil: true, district: true } });
  if (!activity) throw new ApiError("Activity not found", 404);

  if (activity.userId === user.id) {
    throw new ApiError("You cannot verify your own activity submission", 403);
  }

  // jurisdiction check for coordinators / district admins
  if (user.role !== "SUPER_ADMIN") {
    const jw = jurisdictionWhere(user);
    const matches = await db.activity.count({ where: { ...jw, id } });
    if (matches === 0) throw new ApiError("This activity is outside your jurisdiction", 403);
  }

  if (!["SUBMITTED", "UNDER_REVIEW", "VERIFIED", "REJECTED", "CORRECTION"].includes(activity.status)) {
    throw new ApiError("Draft activities must be submitted before review", 409);
  }

  if (action === "START_REVIEW") {
    if (!["SUBMITTED", "CORRECTION", "REJECTED"].includes(activity.status)) {
      // allow re-review of verified too (SUPER_ADMIN correction); keep simple
    }
    await db.activity.update({ where: { id }, data: { status: "UNDER_REVIEW" } });
    await db.activityVerification.create({
      data: { activityId: id, reviewerId: user.id, action: "UNDER_REVIEW", comment: comment || "Review started." },
    });
    await notify(activity.userId, "ACTIVITY_SUBMITTED", "Activity under review",
      `Your activity "${activity.title}" is now under review.`, "my-activities");
    return ok({ status: "UNDER_REVIEW" });
  }

  if (action === "APPROVE") {
    if (activity.status === "VERIFIED") throw new ApiError("Activity is already verified", 409);
    await db.activity.update({
      where: { id },
      data: {
        status: "VERIFIED",
        verifiedAt: new Date(),
        verifiedById: user.id,
        reviewNotes: comment || "Verified after review of photographs, location and impact figures.",
        rejectionReason: null,
        correctionNote: null,
      },
    });
    await db.activityVerification.create({
      data: { activityId: id, reviewerId: user.id, action: "APPROVED", comment: comment || "Approved and added to official statistics." },
    });
    await notify(activity.userId, "ACTIVITY_VERIFIED", "Activity verified",
      `Your activity "${activity.title}" has been verified and is now part of the official impact statistics. Congratulations!`, "my-activities");
    await evaluateBadges(activity.userId);
    await logAudit({ actor: user, action: "ACTIVITY_VERIFIED", entity: "Activity", entityId: id, details: activity.title, ip: getIp(req) });
    return ok({ status: "VERIFIED" });
  }

  if (action === "REJECT") {
    if (comment.length < 10) throw new ApiError("Please provide a rejection reason (at least 10 characters)");
    await db.activity.update({
      where: { id },
      data: { status: "REJECTED", rejectionReason: comment, verifiedById: null, verifiedAt: null, correctionNote: null },
    });
    await db.activityVerification.create({
      data: { activityId: id, reviewerId: user.id, action: "REJECTED", comment },
    });
    await notify(activity.userId, "ACTIVITY_REJECTED", "Activity rejected",
      `Your activity "${activity.title}" was rejected. Reason: ${comment}`, "my-activities");
    await logAudit({ actor: user, action: "ACTIVITY_REJECTED", entity: "Activity", entityId: id, details: activity.title, ip: getIp(req) });
    return ok({ status: "REJECTED" });
  }

  if (action === "REQUEST_CORRECTION") {
    if (comment.length < 10) throw new ApiError("Please describe what needs correction (at least 10 characters)");
    await db.activity.update({
      where: { id },
      data: { status: "CORRECTION", correctionNote: comment, rejectionReason: null, verifiedById: null, verifiedAt: null },
    });
    await db.activityVerification.create({
      data: { activityId: id, reviewerId: user.id, action: "REQUEST_CORRECTION", comment },
    });
    await notify(activity.userId, "CORRECTION_REQUESTED", "Correction requested",
      `Your activity "${activity.title}" needs correction: ${comment}`, "my-activities");
    await logAudit({ actor: user, action: "ACTIVITY_CORRECTION", entity: "Activity", entityId: id, details: activity.title, ip: getIp(req) });
    return ok({ status: "CORRECTION" });
  }

  throw new ApiError("Invalid review action");
});
