import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, handle, ok } from "@/lib/api";

/** Public detail of a verified public activity */
export const GET = handle(async (_req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  const activity = await db.activity.findUnique({
    where: { id },
    select: {
      id: true, code: true, title: true, description: true, date: true, startTime: true, endTime: true,
      village: true, locationDetails: true, lat: true, lng: true, participants: true, organizer: true,
      treesPlanted: true, treesSurviving: true, wasteCollectedKg: true, wasteRecycledKg: true,
      locationsCleaned: true, areaCleanedSqm: true, awarenessSessions: true, volunteerHours: true,
      verifiedAt: true,
      category: { select: { id: true, name: true, color: true, icon: true } },
      district: { select: { name: true } },
      tehsil: { select: { name: true } },
      unionCouncil: { select: { name: true } },
      user: { select: { fullName: true, volunteerCode: true } },
      campaign: { select: { id: true, title: true } },
      photos: { orderBy: { sortOrder: "asc" }, select: { id: true, type: true, caption: true } },
    },
  });
  if (!activity) throw new ApiError("Activity not found", 404);

  const full = await db.activity.findUnique({ where: { id }, select: { status: true, isPublic: true } });
  if (!full || full.status !== "VERIFIED" || !full.isPublic) {
    throw new ApiError("This activity is not publicly available", 403);
  }

  const parts = activity.user.fullName.trim().split(/\s+/);
  return ok({
    ...activity,
    userName: parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(" ")} ${parts[parts.length - 1][0]}.`,
    user: undefined,
  });
});
