import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";

/** Public impact statistics — verified activities only */
export const GET = handle(async () => {
  const where = { status: "VERIFIED", isPublic: true };

  const [verifiedCount, volunteers, treesAgg, wasteAgg, recycleAgg, hoursAgg, participantsAgg, areasAgg, locationsAgg, districts, ucs] =
    await Promise.all([
      db.activity.count({ where }),
      db.user.count({ where: { role: "VOLUNTEER", status: "ACTIVE" } }),
      db.activity.aggregate({ where, _sum: { treesPlanted: true } }),
      db.activity.aggregate({ where, _sum: { wasteCollectedKg: true } }),
      db.activity.aggregate({ where, _sum: { wasteRecycledKg: true } }),
      db.activity.aggregate({ where, _sum: { volunteerHours: true } }),
      db.activity.aggregate({ where, _sum: { participants: true } }),
      db.activity.aggregate({ where, _sum: { areaCleanedSqm: true } }),
      db.activity.aggregate({ where, _sum: { locationsCleaned: true } }),
      db.activity.findMany({ where, select: { districtId: true }, distinct: ["districtId"] }),
      db.activity.findMany({ where, select: { unionCouncilId: true }, distinct: ["unionCouncilId"] }),
    ]);

  // monthly series last 12 months
  const since = new Date();
  since.setMonth(since.getMonth() - 11);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);
  const monthly = await db.activity.findMany({
    where: { ...where, date: { gte: since } },
    select: { date: true, treesPlanted: true, wasteCollectedKg: true },
  });
  const monthBuckets: { key: string; label: string; activities: number; trees: number; waste: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    monthBuckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString("en", { month: "short" }), activities: 0, trees: 0, waste: 0 });
  }
  for (const a of monthly) {
    const k = `${a.date.getFullYear()}-${a.date.getMonth()}`;
    const b = monthBuckets.find((m) => m.key === k);
    if (b) {
      b.activities += 1;
      b.trees += a.treesPlanted ?? 0;
      b.waste += a.wasteCollectedKg ?? 0;
    }
  }

  return ok({
    verifiedActivities: verifiedCount,
    volunteers,
    treesPlanted: treesAgg._sum.treesPlanted ?? 0,
    wasteCollectedKg: Math.round(wasteAgg._sum.wasteCollectedKg ?? 0),
    wasteRecycledKg: Math.round(recycleAgg._sum.wasteRecycledKg ?? 0),
    volunteerHours: Math.round(hoursAgg._sum.volunteerHours ?? 0),
    participants: participantsAgg._sum.participants ?? 0,
    areaCleanedSqm: areasAgg._sum.areaCleanedSqm ?? 0,
    locationsCleaned: locationsAgg._sum.locationsCleaned ?? 0,
    districtsEngaged: districts.length,
    localities: ucs.length,
    monthly: monthBuckets,
  });
});
