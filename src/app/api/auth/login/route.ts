import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { setSessionCookie, verifyPassword, type Role } from "@/lib/auth";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, ok, rateLimit } from "@/lib/api";

export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  rateLimit(req, "login", 10, 60_000);

  const body = await req.json();
  const identifier = String(body.identifier || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!identifier || !password) throw new ApiError("Please enter your email/mobile/ID and password");

  const user = await db.user.findFirst({
    where: { OR: [{ email: identifier }, { phone: identifier }, { volunteerCode: identifier.toUpperCase() }] },
    include: { district: true, tehsil: true, unionCouncil: true, assignedDistrict: true, assignedTehsil: true, assignedUc: true },
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new ApiError("Invalid credentials. Please check your details and try again.", 401);
  }
  if (user.status === "PENDING") {
    throw new ApiError("Your registration is pending approval by the administrator.", 403);
  }
  if (user.status === "SUSPENDED") {
    throw new ApiError("Your account has been suspended. Please contact the platform administrator.", 403);
  }
  if (user.status === "INACTIVE") {
    throw new ApiError("Your account is inactive. Please contact the platform administrator.", 403);
  }

  await setSessionCookie(user.id, user.role as Role);
  await logAudit({ actor: undefined, action: "LOGIN", entity: "User", entityId: user.id, details: `${user.fullName} signed in`, ip: getIp(req) });

  return ok({
    user: {
      id: user.id, fullName: user.fullName, role: user.role, status: user.status,
      volunteerCode: user.volunteerCode,
    },
  });
});
