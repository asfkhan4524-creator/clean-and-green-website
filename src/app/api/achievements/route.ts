import { handle, ok, requireUser } from "@/lib/api";
import { computeEarnedBadges, getVolunteerStats } from "@/lib/badges";
import { BADGES } from "@/lib/constants";
import { db } from "@/lib/db";

export const GET = handle(async () => {
  const user = await requireUser();
  const [stats, achievements] = await Promise.all([
    getVolunteerStats(user.id),
    db.achievement.findMany({ where: { userId: user.id }, orderBy: { awardedAt: "desc" } }),
  ]);
  const earned = computeEarnedBadges(stats);
  return ok({
    stats,
    badges: BADGES.map((b) => {
      const e = earned.find((x) => x.key === b.key)!;
      const awarded = achievements.find((a) => a.badge === b.key);
      return { ...b, earned: e.earned || !!awarded, awardedAt: awarded?.awardedAt ?? null, note: awarded?.note ?? null };
    }),
  });
});
