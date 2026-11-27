import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, ok, requireUser } from "@/lib/api";
import { getSessionUser, sanitizeUser } from "@/lib/auth";

/** GET: own profile */
export const GET = handle(async () => {
  const session = await getSessionUser();
  if (!session) throw new ApiError("Authentication required", 401);
  const user = await db.user.findUnique({
    where: { id: session.id },
    include: { district: true, tehsil: true, unionCouncil: true, assignedDistrict: true, assignedTehsil: true, assignedUc: true },
  });
  return ok({ user: sanitizeUser(user) });
});

/** PUT: update own profile */
export const PUT = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const session = await requireUser();
  const body = await req.json();

  const fullName = body.fullName !== undefined ? String(body.fullName || "").trim() : undefined;
  if (fullName !== undefined && fullName.length < 3) throw new ApiError("Name must be at least 3 characters");

  const email = body.email !== undefined ? String(body.email || "").trim().toLowerCase() : undefined;
  if (email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new ApiError("Invalid email address");
    const dup = await db.user.findFirst({ where: { email, id: { not: session.id } } });
    if (dup) throw new ApiError("This email is already used by another account");
  }
  const phone = body.phone !== undefined ? String(body.phone || "").trim() : undefined;

  const data: Record<string, unknown> = {};
  if (fullName !== undefined) data.fullName = fullName;
  if (email !== undefined) data.email = email || null;
  if (phone !== undefined) data.phone = phone || null;
  if (body.address !== undefined) data.address = String(body.address || "").trim() || null;
  if (body.village !== undefined) data.village = String(body.village || "").trim() || null;
  if (body.skills !== undefined) data.skills = String(body.skills || "").trim() || null;
  if (body.category !== undefined) data.category = String(body.category || "").trim() || null;
  if (body.emailNotifications !== undefined) data.emailNotifications = Boolean(body.emailNotifications);

  // geo update with validation
  if (body.districtId !== undefined) {
    const districtId = body.districtId ? String(body.districtId) : null;
    const tehsilId = body.tehsilId ? String(body.tehsilId) : null;
    const unionCouncilId = body.unionCouncilId ? String(body.unionCouncilId) : null;
    if (unionCouncilId) {
      const uc = await db.unionCouncil.findUnique({ where: { id: unionCouncilId }, include: { tehsil: true } });
      if (!uc || uc.tehsilId !== tehsilId) throw new ApiError("Invalid union council");
      data.unionCouncilId = unionCouncilId;
      data.tehsilId = tehsilId;
      data.districtId = uc.tehsil.districtId;
    } else {
      data.unionCouncilId = null;
      data.tehsilId = tehsilId;
      data.districtId = districtId;
    }
  }

  // avatar (base64 data URL, max 400KB)
  if (body.avatarDataUrl !== undefined) {
    if (body.avatarDataUrl === null || body.avatarDataUrl === "") {
      data.avatarData = null;
      data.avatarMime = null;
    } else {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(body.avatarDataUrl));
      if (!m) throw new ApiError("Avatar must be a JPEG/PNG/WebP image");
      const size = Math.floor(m[2].length * 0.75);
      if (size > 400_000) throw new ApiError("Avatar image is too large (max 400KB)");
      data.avatarData = m[2];
      data.avatarMime = m[1];
    }
  }

  const updated = await db.user.update({ where: { id: session.id }, data, include: { district: true, tehsil: true, unionCouncil: true, assignedDistrict: true, assignedTehsil: true, assignedUc: true } });
  await logAudit({ actor: session, action: "PROFILE_UPDATED", entity: "User", entityId: session.id, ip: getIp(req) });
  return ok({ user: sanitizeUser(updated) });
});
