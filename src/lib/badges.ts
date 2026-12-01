import { db } from "@/lib/db";
import { BADGES } from "@/lib/constants";

export interface VolunteerStats {
  verifiedCount: number;
  cleanlinessCount: number;
  treesPlanted: number;
  wasteRecycledKg: number;
  participants: number;
  activeMonths: number;
}

export async function getVolunteerStats(userId: string): Promise<VolunteerStats> {
  const activities = await db.activity.findMany({
    where: { userId, status: "VERIFIED" },
    select: {
      date: true,
      treesPlanted: true,
      wasteRecycledKg: true,
      participants: true,
      category: { select: { name: true } },
    },
  });
  const months = new Set<string>();
  let cleanlinessCount = 0;
  let treesPlanted = 0;
  let wasteRecycledKg = 0;
  let participants = 0;
  for (const a of activities) {
    months.add(`${a.date.getFullYear()}-${a.date.getMonth()}`);
    if (a.category.name === "Community Cleanliness" || a.category.name === "Waste Collection") cleanlinessCount++;
    treesPlanted += a.treesPlanted ?? 0;
    wasteRecycledKg += a.wasteRecycledKg ?? 0;
    participants += a.participants ?? 0;
  }
  return { verifiedCount: activities.length, cleanlinessCount, treesPlanted, wasteRecycledKg, participants, activeMonths: months.size };
}

export function computeEarnedBadges(stats: VolunteerStats): { key: string; earned: boolean }[] {
  return BADGES.map((b) => {
    let earned = false;
    if (b.key === "GREEN_CHAMPION") earned = stats.verifiedCount >= 20;
    if (b.key === "CLEANLINESS_HERO") earned = stats.cleanlinessCount >= 10;
    if (b.key === "PLANTATION_AMBASSADOR") earned = stats.treesPlanted >= 300;
    if (b.key === "RECYCLING_CHAMPION") earned = stats.wasteRecycledKg >= 200;
    if (b.key === "COMMUNITY_LEADER") earned = stats.participants >= 200;
    if (b.key === "ENVIRONMENTAL_GUARDIAN") earned = stats.activeMonths >= 6;
    return { key: b.key, earned };
  });
}

/** Re-evaluates and awards achievements for a user (idempotent). */
export async function evaluateBadges(userId: string) {
  const stats = await getVolunteerStats(userId);
  const earned = computeEarnedBadges(stats);
  for (const e of earned) {
    if (!e.earned) continue;
    const def = BADGES.find((b) => b.key === e.key)!;
    await db.achievement.upsert({
      where: { userId_badge: { userId, badge: e.key } },
      create: { userId, badge: e.key, note: def.requirement },
      update: {},
    });
  }
}
