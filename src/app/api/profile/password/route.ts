import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, ok, rateLimit, requireUser } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";

export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  rateLimit(req, "password-change", 5, 300_000);
  const session = await requireUser();
  const body = await req.json();
  const current = String(body.currentPassword || "");
  const next = String(body.newPassword || "");

  const user = await db.user.findUnique({ where: { id: session.id } });
  if (!user || !verifyPassword(current, user.passwordHash)) {
    throw new ApiError("Your current password is incorrect", 401);
  }
  if (next.length < 8) throw new ApiError("New password must be at least 8 characters long");

  await db.user.update({ where: { id: session.id }, data: { passwordHash: hashPassword(next) } });
  await logAudit({ actor: session, action: "PASSWORD_CHANGED", entity: "User", entityId: session.id, ip: getIp(req) });
  return ok({ changed: true });
});
