import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";

function displayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(" ")} ${parts[parts.length - 1][0]}.`;
}

/** Public verified activities feed */
export const GET = handle(async (req: NextRequest) => {
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(24, Math.max(3, Number(sp.get("pageSize") || 9)));
  const districtId = sp.get("districtId");
  const tehsilId = sp.get("tehsilId");
  const categoryId = sp.get("categoryId");
  const pillarId = sp.get("pillarId");
  const search = sp.get("search")?.trim();

  const where: Record<string, unknown> = { status: "VERIFIED", isPublic: true };
  if (districtId) where.districtId = districtId;
  if (tehsilId) where.tehsilId = tehsilId;
  if (categoryId) where.categoryId = categoryId;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { village: { contains: search } },
      { description: { contains: search } },
    ];
  }
  if (pillarId) where.category = { pillarId };

  const [total, activities] = await Promise.all([
    db.activity.count({ where }),
    db.activity.findMany({
      where,
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true, code: true, title: true, description: true, date: true, village: true,
        locationDetails: true, participants: true, treesPlanted: true, wasteCollectedKg: true,
        wasteRecycledKg: true, volunteerHours: true, awarenessSessions: true, areaCleanedSqm: true,
        locationsCleaned: true,
        category: { select: { id: true, name: true, color: true, icon: true } },
        district: { select: { name: true } },
        tehsil: { select: { name: true } },
        unionCouncil: { select: { name: true } },
        user: { select: { fullName: true } },
        photos: { take: 3, orderBy: { sortOrder: "asc" }, select: { id: true, type: true, caption: true } },
      },
    }),
  ]);

  return ok({
    total,
    page,
    pageSize,
    items: activities.map((a) => ({ ...a, userName: displayName(a.user.fullName), user: undefined })),
  });
});
