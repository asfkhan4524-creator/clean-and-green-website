import { db } from "@/lib/db";
import { getSettings, handle, ok } from "@/lib/api";

/** Public leaderboard — verified activities only */
export const GET = handle(async () => {
  const settings = await getSettings();
  if (settings.leaderboardEnabled !== "true") {
    return ok({ enabled: false, volunteers: [], localities: [] });
  }

  const volunteerGroups = await db.activity.groupBy({
    by: ["userId"],
    where: { status: "VERIFIED", isPublic: true },
    _count: { _all: true },
    _sum: { treesPlanted: true, wasteCollectedKg: true, volunteerHours: true, participants: true },
    orderBy: { _count: { userId: "desc" } },
    take: 10,
  });

  const users = await db.user.findMany({
    where: { id: { in: volunteerGroups.map((g) => g.userId) } },
    select: { id: true, fullName: true, volunteerCode: true, district: { select: { name: true } } },
  });

  const volunteers = volunteerGroups.map((g, i) => {
    const u = users.find((x) => x.id === g.userId);
    const parts = (u?.fullName ?? "").trim().split(/\s+/);
    return {
      rank: i + 1,
      name: parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(" ")} ${parts[parts.length - 1][0]}.`,
      code: u?.volunteerCode ?? null,
      district: u?.district?.name ?? null,
      verifiedActivities: g._count._all,
      treesPlanted: g._sum.treesPlanted ?? 0,
      wasteCollectedKg: Math.round(g._sum.wasteCollectedKg ?? 0),
      volunteerHours: Math.round(g._sum.volunteerHours ?? 0),
      participants: g._sum.participants ?? 0,
    };
  });

  const localityGroups = await db.activity.groupBy({
    by: ["unionCouncilId"],
    where: { status: "VERIFIED", isPublic: true },
    _count: { _all: true },
    orderBy: { _count: { unionCouncilId: "desc" } },
    take: 8,
  });
  const ucs = await db.unionCouncil.findMany({
    where: { id: { in: localityGroups.map((g) => g.unionCouncilId) } },
    select: { id: true, name: true, tehsil: { select: { name: true, district: { select: { name: true } } } } },
  });
  const localities = localityGroups.map((g, i) => {
    const uc = ucs.find((x) => x.id === g.unionCouncilId);
    return {
      rank: i + 1,
      name: uc?.name ?? "Unknown",
      tehsil: uc?.tehsil?.name ?? null,
      district: uc?.tehsil?.district?.name ?? null,
      verifiedActivities: g._count._all,
    };
  });

  return ok({ enabled: true, volunteers, localities });
});
