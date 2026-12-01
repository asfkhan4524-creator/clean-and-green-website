import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { handle } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

/** Serves a user's avatar — authenticated users only */
export const GET = handle(async (_req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const session = await getSessionUser();
  if (!session) return new NextResponse("Not found", { status: 404 });
  const { id } = await ctx.params;
  const user = await db.user.findUnique({ where: { id }, select: { avatarData: true, avatarMime: true } });
  if (!user?.avatarData || !user.avatarMime) return new NextResponse("Not found", { status: 404 });
  const bytes = Buffer.from(user.avatarData, "base64");
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": user.avatarMime,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, max-age=3600",
    },
  });
});
