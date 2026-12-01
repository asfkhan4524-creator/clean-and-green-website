import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { canReview, handle } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

/**
 * Serves activity photographs.
 * Public: photos of VERIFIED public activities.
 * Otherwise: only the owner or an authorized reviewer may view.
 */
export const GET = handle(async (_req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  const photo = await db.activityPhoto.findUnique({
    where: { id },
    select: { data: true, mime: true, activity: { select: { status: true, isPublic: true, userId: true } } },
  });
  if (!photo) return new NextResponse("Not found", { status: 404 });

  const act = photo.activity;
  const isPublicView = act.status === "VERIFIED" && act.isPublic;
  if (!isPublicView) {
    const user = await getSessionUser();
    if (!user) return new NextResponse("Not found", { status: 404 });
    const ownerOrReviewer = user.id === act.userId || (canReview(user) && user.role !== "VOLUNTEER");
    if (!ownerOrReviewer) return new NextResponse("Not found", { status: 404 });
  }

  const bytes = Buffer.from(photo.data, "base64");
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": photo.mime,
      "Content-Length": String(bytes.length),
      "Cache-Control": isPublicView ? "public, max-age=86400, immutable" : "private, no-store",
    },
  });
});
