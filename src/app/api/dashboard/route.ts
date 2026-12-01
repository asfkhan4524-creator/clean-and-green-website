import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { handle, jurisdictionWhere, ok, requireUser, userJurisdictionWhere } from "@/lib/api";

/** Role-scoped dashboard statistics + chart series */
export const GET = handle(async (req: NextRequest) => {
  const user = await requireUser();
  const sp = req.nextUrl.searchParams;

  const where: Record<string, unknown> = user.role === "VOLUNTEER" ? { userId: user.id } : jurisdictionWhere(user);
  if (sp.get("districtId")) where.districtId = sp.get("districtId");
  if (sp.get("tehsilId")) where.tehsilId = sp.get("tehsilId");
  if (sp.get("ucId")) where.unionCouncilId = sp.get("ucId");
  if (sp.get("categoryId")) where.categoryId = sp.get("categoryId");
  if (sp.get("status") && sp.get("status") !== "ALL") where.status = sp.get("status");
  if (sp.get("from") || sp.get("to")) {
    where.date = {
      ...(sp.get("from") ? { gte: new Date(sp.get("from")!) } : {}),
      ...(sp.get("to") ? { lte: new Date(sp.get("to") + "T23:59:59") } : {}),
    };
  }

  // For volunteers, user counts are personal
  const userWhere = user.role === "VOLUNTEER"
    ? { id: user.id }
    : { ...userJurisdictionWhere(user), role: "VOLUNTEER" } as Record<string, unknown>;

  const [total, statusGroups, trees, waste, recycled, hours, participants, areas, locations, ucs, volunteers, volunteersActive, allActivities] =
    await Promise.all([
      db.activity.count({ where }),
      db.activity.groupBy({ by: ["status"], where, _count: { _all: true } }),
      db.activity.aggregate({ where, _sum: { treesPlanted: true, treesSurviving: true } }),
      db.activity.aggregate({ where, _sum: { wasteCollectedKg: true } }),
      db.activity.aggregate({ where, _sum: { wasteRecycledKg: true } }),
      db.activity.aggregate({ where, _sum: { volunteerHours: true } }),
      db.activity.aggregate({ where, _sum: { participants: true } }),
      db.activity.aggregate({ where, _sum: { areaCleanedSqm: true } }),
      db.activity.aggregate({ where, _sum: { locationsCleaned: true } }),
      db.activity.findMany({ where, select: { unionCouncilId: true }, distinct: ["unionCouncilId"] }),
      db.user.count({ where: userWhere }),
      db.user.count({ where: { AND: [userWhere, { status: "ACTIVE" }] } }),
      db.activity.findMany({
        where,
        select: {
          date: true, status: true, userId: true, treesPlanted: true, wasteCollectedKg: true, wasteRecycledKg: true,
          districtId: true, categoryId: true,
        },
      }),
    ]);

  const statusCount = (s: string) => statusGroups.find((g) => g.status === s)?._count._all ?? 0;

  // ---- monthly series (last 12 months) ----
  const nowD = new Date();
  const since = new Date(nowD.getFullYear(), nowD.getMonth() - 11, 1);
  const monthLabels: { key: string; label: string }[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    monthLabels.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString("en", { month: "short" }) });
  }
  const monthly = monthLabels.map((m) => ({ ...m, activities: 0, verified: 0, trees: 0, waste: 0, recycled: 0, users: new Set<string>() }));
  const districtCounter = new Map<string, number>();
  const categoryCounter = new Map<string, number>();
  let verified = 0, pending = 0, rejected = 0, correction = 0, drafts = 0;

  for (const a of allActivities) {
    if (a.date >= since) {
      const k = `${a.date.getFullYear()}-${a.date.getMonth()}`;
      const bucket = monthly.find((m) => m.key === k);
      if (bucket) {
        bucket.activities += 1;
        bucket.users.add(a.userId);
        if (a.status === "VERIFIED") bucket.verified += 1;
        bucket.trees += a.treesPlanted ?? 0;
        bucket.waste += a.wasteCollectedKg ?? 0;
        bucket.recycled += a.wasteRecycledKg ?? 0;
      }
    }
    districtCounter.set(a.districtId, (districtCounter.get(a.districtId) ?? 0) + 1);
    categoryCounter.set(a.categoryId, (categoryCounter.get(a.categoryId) ?? 0) + 1);
    if (a.status === "VERIFIED") verified++;
    else if (a.status === "SUBMITTED" || a.status === "UNDER_REVIEW") pending++;
    else if (a.status === "REJECTED") rejected++;
    else if (a.status === "CORRECTION") correction++;
    else drafts++;
  }

  const [districts, categories] = await Promise.all([
    db.district.findMany({ select: { id: true, name: true } }),
    db.activityCategory.findMany({ select: { id: true, name: true, color: true } }),
  ]);

  const byDistrict = districts
    .map((d) => ({ name: d.name, value: districtCounter.get(d.id) ?? 0 }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  const byCategory = categories
    .map((c) => ({ name: c.name, color: c.color ?? "#087F5B", value: categoryCounter.get(c.id) ?? 0 }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // ---- recent activities ----
  const recent = await db.activity.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 6,
    select: {
      id: true, code: true, title: true, status: true, date: true,
      category: { select: { name: true, color: true } },
      user: { select: { fullName: true } },
    },
  });

  const volunteerTrend = monthly.map((m) => ({ label: m.label, volunteers: m.users.size }));

  return ok({
    summary: {
      total,
      verified,
      pending,
      rejected,
      correction,
      drafts,
      treesPlanted: trees._sum.treesPlanted ?? 0,
      treesSurviving: trees._sum.treesSurviving ?? 0,
      wasteCollectedKg: Math.round(waste._sum.wasteCollectedKg ?? 0),
      wasteRecycledKg: Math.round(recycled._sum.wasteRecycledKg ?? 0),
      volunteerHours: Math.round(hours._sum.volunteerHours ?? 0),
      participants: participants._sum.participants ?? 0,
      areaCleanedSqm: areas._sum.areaCleanedSqm ?? 0,
      locationsCleaned: locations._sum.locationsCleaned ?? 0,
      localities: ucs.length,
      volunteers,
      volunteersActive,
    },
    charts: {
      monthly: monthly.map(({ users, ...m }) => ({ ...m, volunteers: volunteerTrend.find((v) => v.label === m.label)?.volunteers ?? 0 })),
      byDistrict,
      byCategory,
      verification: [
        { name: "Verified", value: verified },
        { name: "Pending review", value: pending },
        { name: "Requires correction", value: correction },
        { name: "Rejected", value: rejected },
        { name: "Drafts", value: drafts },
      ],
    },
    recent,
  });
});
