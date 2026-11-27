import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, notify, ok, requireRole } from "@/lib/api";

/** GET: user list (admins see jurisdiction; coordinators see their volunteers) */
export const GET = handle(async (req: NextRequest) => {
  const user = await requireRole("SUPER_ADMIN", "DISTRICT_ADMIN", "COORDINATOR");
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize") || 15)));

  const where: Record<string, unknown> = {};
  const scope = sp.get("scope") || "all";
  if (scope === "volunteers") where.role = "VOLUNTEER";
  if (user.role === "COORDINATOR") {
    where.role = "VOLUNTEER";
    const uc = user.assignedUcId;
    const t = user.assignedTehsilId || user.tehsilId;
    const d = user.assignedDistrictId || user.districtId;
    if (uc) where.unionCouncilId = uc;
    else if (t) where.tehsilId = t;
    else if (d) where.districtId = d;
  } else if (user.role === "DISTRICT_ADMIN") {
    const d = user.assignedDistrictId || user.districtId;
    if (d) where.districtId = d;
    if (scope === "staff") where.role = { in: ["DISTRICT_ADMIN", "COORDINATOR"] };
  } else if (scope === "staff") {
    where.role = { in: ["DISTRICT_ADMIN", "COORDINATOR"] };
  }

  const role = sp.get("role");
  if (role && role !== "ALL") where.role = role;
  const status = sp.get("status");
  if (status && status !== "ALL") where.status = status;
  if (sp.get("districtId")) where.districtId = sp.get("districtId");
  const search = sp.get("search")?.trim();
  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
      { volunteerCode: { contains: search.toUpperCase() } },
    ];
  }

  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true, fullName: true, email: true, phone: true, role: true, status: true, volunteerCode: true,
        village: true, category: true, skills: true, canVerify: true, createdAt: true,
        district: { select: { id: true, name: true } },
        tehsil: { select: { id: true, name: true } },
        unionCouncil: { select: { id: true, name: true } },
        assignedDistrict: { select: { id: true, name: true } },
        assignedTehsil: { select: { id: true, name: true } },
        assignedUc: { select: { id: true, name: true } },
        _count: { select: { activities: { where: { status: "VERIFIED" } } } },
      },
    }),
  ]);

  return ok({
    total, page, pageSize,
    items: users.map((u) => ({ ...u, verifiedActivities: u._count.activities, _count: undefined, hasAvatar: !!(u as any).avatarData })),
  });
});
