import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { handle, ok, requireUser } from "@/lib/api";

/** GET: own notifications (latest 50) with unread count */
export const GET = handle(async () => {
  const user = await requireUser();
  const [notifications, unread] = await Promise.all([
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 }),
    db.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  return ok({ notifications, unread });
});

/** POST: mark notifications read — {id} or {all:true} */
export const POST = handle(async (req: NextRequest) => {
  const user = await requireUser();
  const body = await req.json().catch(() => ({}));
  if (body.all) {
    await db.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  } else if (body.id) {
    await db.notification.updateMany({ where: { id: String(body.id), userId: user.id }, data: { read: true } });
  }
  return ok({ done: true });
});

/** DELETE: clear all own notifications */
export const DELETE = handle(async () => {
  const user = await requireUser();
  await db.notification.deleteMany({ where: { userId: user.id } });
  return ok({ cleared: true });
});
