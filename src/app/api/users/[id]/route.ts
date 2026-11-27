import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, notify, ok, requireRole } from "@/lib/api";

/** PATCH: manage a user — status, role, jurisdiction, verify permission */
export const PATCH = handle(async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(req);
  const actor = await requireRole("SUPER_ADMIN", "DISTRICT_ADMIN");
  const { id } = await ctx.params;
  const body = await req.json();

  const target = await db.user.findUnique({ where: { id } });
  if (!target) throw new ApiError("User not found", 404);

  // District admins may only manage users in their district and only volunteers/coordinators
  if (actor.role === "DISTRICT_ADMIN") {
    const d = actor.assignedDistrictId || actor.districtId;
    const inScope = target.districtId === d || target.assignedDistrictId === d;
    if (!inScope) throw new ApiError("This user is outside your jurisdiction", 403);
    if (target.role === "SUPER_ADMIN") throw new ApiError("You cannot modify a super admin", 403);
  }

  const data: Record<string, unknown> = {};
  const notes: string[] = [];

  if (body.status && ["PENDING", "ACTIVE", "SUSPENDED", "INACTIVE"].includes(body.status)) {
    if (target.id === actor.id) throw new ApiError("You cannot change your own status", 403);
    data.status = body.status;
    notes.push(`status → ${body.status}`);
    if (body.status === "ACTIVE" && target.status === "PENDING") {
      await notify(target.id, "REGISTRATION_APPROVED", "Registration approved",
        "Your account has been approved. Welcome to Green & Clean Malakand! You can now sign in and submit activities.", "dashboard");
    }
    if (body.status === "SUSPENDED") {
      await notify(target.id, "ACCOUNT_SUSPENDED", "Account suspended",
        "Your account has been suspended by the administrator. Please contact the platform administrator for assistance.", undefined);
    }
  }

  if (body.role && ["SUPER_ADMIN", "DISTRICT_ADMIN", "COORDINATOR", "VOLUNTEER"].includes(body.role)) {
    if (actor.role !== "SUPER_ADMIN") throw new ApiError("Only the super admin can change roles", 403);
    if (target.id === actor.id && body.role !== "SUPER_ADMIN") throw new ApiError("You cannot demote yourself", 403);
    data.role = body.role;
    notes.push(`role → ${body.role}`);
  }

  if (body.canVerify !== undefined) {
    if (actor.role !== "SUPER_ADMIN") throw new ApiError("Only the super admin can grant verification permission", 403);
    data.canVerify = Boolean(body.canVerify);
    notes.push(`verification permission → ${Boolean(body.canVerify)}`);
  }

  if (body.assignedDistrictId !== undefined) {
    if (actor.role !== "SUPER_ADMIN") throw new ApiError("Only the super admin can assign jurisdictions", 403);
    if (["SUPER_ADMIN", "DISTRICT_ADMIN", "COORDINATOR"].includes(String(body.role ?? target.role))) {
      data.assignedDistrictId = body.assignedDistrictId || null;
      data.assignedTehsilId = body.assignedTehsilId || null;
      data.assignedUcId = body.assignedUcId || null;
      notes.push("jurisdiction updated");
    }
  }

  if (Object.keys(data).length === 0) throw new ApiError("No changes provided");

  const updated = await db.user.update({ where: { id }, data });
  await logAudit({
    actor, action: "USER_UPDATED", entity: "User", entityId: id,
    details: `${updated.fullName}: ${notes.join(", ")}`, ip: getIp(req),
  });

  return ok({
    user: { id: updated.id, fullName: updated.fullName, role: updated.role, status: updated.status, canVerify: updated.canVerify },
  });
});
