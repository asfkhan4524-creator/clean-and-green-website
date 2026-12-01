import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, nextVolunteerCode, setSessionCookie } from "@/lib/auth";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, notify, ok, rateLimit, getSettings } from "@/lib/api";

export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  rateLimit(req, "register", 8, 60_000);

  const body = await req.json();
  const fullName = String(body.fullName || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");
  const districtId = body.districtId ? String(body.districtId) : null;
  const tehsilId = body.tehsilId ? String(body.tehsilId) : null;
  const unionCouncilId = body.unionCouncilId ? String(body.unionCouncilId) : null;
  const village = String(body.village || "").trim();
  const address = String(body.address || "").trim();
  const category = String(body.category || "").trim();
  const skills = String(body.skills || "").trim();

  if (fullName.length < 3) throw new ApiError("Please enter your full name");
  if (!email && !phone) throw new ApiError("Email address or mobile number is required");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new ApiError("Please enter a valid email address");
  if (phone && !/^\+?\d[\d\s-]{6,18}$/.test(phone)) throw new ApiError("Please enter a valid mobile number");
  if (password.length < 8) throw new ApiError("Password must be at least 8 characters long");
  if (!districtId || !tehsilId || !unionCouncilId) throw new ApiError("Please select your district, tehsil and union council");
  if (!village) throw new ApiError("Please enter your village or locality");
  if (!category) throw new ApiError("Please select a volunteer category");

  const dup = await db.user.findFirst({
    where: email ? { OR: [{ email }, ...(phone ? [{ phone }] : [])] } : { phone },
  });
  if (dup) throw new ApiError("An account with this email or mobile number already exists");

  const geo = await db.unionCouncil.findUnique({ where: { id: unionCouncilId }, include: { tehsil: true } });
  if (!geo || geo.tehsilId !== tehsilId) throw new ApiError("Invalid union council selection");
  const tehsil = await db.tehsil.findUnique({ where: { id: tehsilId } });
  if (!tehsil || tehsil.districtId !== districtId) throw new ApiError("Invalid tehsil selection");

  const settings = await getSettings();
  const autoApprove = settings.registrationMode !== "REQUIRE_APPROVAL";

  let seq = (await db.user.count({ where: { role: "VOLUNTEER" } })) + 1;
  let volunteerCode = nextVolunteerCode(seq);
  while (await db.user.findUnique({ where: { volunteerCode } })) {
    seq += 1;
    volunteerCode = nextVolunteerCode(seq);
  }

  const user = await db.user.create({
    data: {
      fullName, email: email || null, phone: phone || null,
      passwordHash: hashPassword(password),
      role: "VOLUNTEER",
      status: autoApprove ? "ACTIVE" : "PENDING",
      volunteerCode,
      districtId, tehsilId, unionCouncilId,
      village, address: address || null, category, skills: skills || null,
    },
  });

  await notify(
    user.id, "WELCOME",
    autoApprove ? "Welcome to Clean & Green Malakand" : "Registration received",
    autoApprove
      ? "Your volunteer account is active. Log your first environmental activity to start contributing."
      : "Your volunteer registration is pending approval by the administrator. You will be notified once approved.",
    autoApprove ? "submit-activity" : undefined
  );

  await logAudit({
    action: autoApprove ? "VOLUNTEER_REGISTERED" : "VOLUNTEER_PENDING",
    entity: "User", entityId: user.id,
    details: `${fullName} registered as volunteer (${volunteerCode})`, ip: getIp(req),
  });

  if (autoApprove) await setSessionCookie(user.id, "VOLUNTEER");

  return ok({
    user: { id: user.id, fullName: user.fullName, volunteerCode: user.volunteerCode, status: user.status },
    autoApproved: autoApprove,
  });
});
