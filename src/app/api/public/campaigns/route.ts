import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";

/** Public campaigns (active / completed) with participant counts */
export const GET = handle(async () => {
  const campaigns = await db.campaign.findMany({
    where: { isPublic: true },
    orderBy: { startDate: "desc" },
    include: {
      category: { select: { id: true, name: true, color: true, icon: true } },
      coordinator: { select: { fullName: true } },
      _count: { select: { registrations: { where: { status: "JOINED" } }, activities: { where: { status: "VERIFIED" } } } },
    },
  });
  return ok({
    campaigns: campaigns.map((c) => ({
      id: c.id, title: c.title, description: c.description, objectives: c.objectives,
      startDate: c.startDate, endDate: c.endDate, location: c.location,
      targetParticipants: c.targetParticipants, status: c.status,
      category: c.category, coordinatorName: c.coordinator?.fullName ?? null,
      joinedCount: c._count.registrations, verifiedActivities: c._count.activities,
    })),
  });
});
