import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { canReview, handle, jurisdictionWhere, ok } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

/**
 * Map markers. Public: verified public activities with coordinates.
 * Reviewers/admins: can include pending statuses via ?status=
 */
export const GET = handle(async (req: NextRequest) => {
  const user = await getSessionUser();
  const sp = req.nextUrl.searchParams;
  const isReviewer = user ? canReview(user) : false;

  const where: Record<string, unknown> = { lat: { not: null }, lng: { not: null } };

  if (isReviewer && sp.get("scope") === "review") {
    Object.assign(where, jurisdictionWhere(user!));
    const status = sp.get("status");
    if (status && status !== "ALL") where.status = status;
    else where.status = { in: ["VERIFIED", "SUBMITTED", "UNDER_REVIEW"] };
  } else {
    where.status = "VERIFIED";
    where.isPublic = true;
  }

  if (sp.get("districtId")) where.districtId = sp.get("districtId");
  if (sp.get("categoryId")) where.categoryId = sp.get("categoryId");
  if (sp.get("from") || sp.get("to")) {
    where.date = {
      ...(sp.get("from") ? { gte: new Date(sp.get("from")!) } : {}),
      ...(sp.get("to") ? { lte: new Date(sp.get("to") + "T23:59:59") } : {}),
    };
  }

  const items = await db.activity.findMany({
    where,
    orderBy: { date: "desc" },
    take: 400,
    select: {
      id: true, code: true, title: true, status: true, date: true, lat: true, lng: true, village: true,
      participants: true, treesPlanted: true, wasteCollectedKg: true,
      category: { select: { id: true, name: true, color: true, icon: true } },
      district: { select: { name: true } },
      unionCouncil: { select: { name: true } },
      photos: { take: 1, orderBy: { sortOrder: "asc" }, select: { id: true } },
    },
  });

  return ok({ items, canReviewScope: isReviewer });
});
