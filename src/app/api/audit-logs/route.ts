import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { handle, ok, requireRole } from "@/lib/api";

export const GET = handle(async (req: NextRequest) => {
  await requireRole("SUPER_ADMIN");
  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const pageSize = Math.min(100, Math.max(10, Number(sp.get("pageSize") || 25)));
  const where: Record<string, unknown> = {};
  const action = sp.get("action");
  if (action && action !== "ALL") where.action = { contains: action };
  if (sp.get("actorId")) where.actorId = sp.get("actorId");
  if (sp.get("from")) where.createdAt = { gte: new Date(sp.get("from")!) };

  const [total, logs] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
  ]);
  return ok({ total, page, pageSize, logs });
});
