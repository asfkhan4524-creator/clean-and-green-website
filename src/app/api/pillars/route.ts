import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, ok, requireRole } from "@/lib/api";

/** GET: pillars with categories (public) */
export const GET = handle(async () => {
  const pillars = await db.pillar.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      categories: {
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  const parsed = pillars.map((p) => ({
    ...p,
    categories: p.categories.map((c) => ({ ...c, measurementFields: JSON.parse(c.measurementFields || "[]") })),
  }));
  return ok({ pillars: parsed });
});

/** POST: create pillar (super admin) */
export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const key = String(body.key || "").trim().toUpperCase().replace(/\s+/g, "_");
  const title = String(body.title || "").trim();
  if (!key || !title) throw new ApiError("Key and title are required");
  if (await db.pillar.findUnique({ where: { key } })) throw new ApiError("A pillar with this key already exists");
  const created = await db.pillar.create({
    data: {
      key, title,
      titleUr: body.titleUr || null, titlePs: body.titlePs || null,
      description: String(body.description || ""),
      icon: String(body.icon || "leaf"),
      color: String(body.color || "#087F5B"),
      sortOrder: body.sortOrder != null ? Number(body.sortOrder) : 99,
    },
  });
  await logAudit({ actor: user, action: "CREATE_PILLAR", entity: "Pillar", entityId: created.id, details: title, ip: getIp(req) });
  return ok(created);
});

/** PATCH: update pillar (super admin) */
export const PATCH = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const id = String(body.id || "");
  const pillar = await db.pillar.findUnique({ where: { id } });
  if (!pillar) throw new ApiError("Pillar not found", 404);
  const updated = await db.pillar.update({
    where: { id },
    data: {
      title: body.title != null ? String(body.title) : undefined,
      titleUr: body.titleUr != null ? String(body.titleUr) : undefined,
      titlePs: body.titlePs != null ? String(body.titlePs) : undefined,
      description: body.description != null ? String(body.description) : undefined,
      icon: body.icon != null ? String(body.icon) : undefined,
      color: body.color != null ? String(body.color) : undefined,
      active: body.active != null ? Boolean(body.active) : undefined,
      sortOrder: body.sortOrder != null ? Number(body.sortOrder) : undefined,
    },
  });
  await logAudit({ actor: user, action: "UPDATE_PILLAR", entity: "Pillar", entityId: id, details: updated.title, ip: getIp(req) });
  return ok(updated);
});

/** DELETE: soft-deactivate pillar (super admin) */
export const DELETE = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const id = String(body.id || "");
  const pillar = await db.pillar.findUnique({ where: { id }, include: { categories: { take: 1 } } });
  if (!pillar) throw new ApiError("Pillar not found", 404);
  const updated = await db.pillar.update({ where: { id }, data: { active: false } });
  await logAudit({ actor: user, action: "DEACTIVATE_PILLAR", entity: "Pillar", entityId: id, details: pillar.title, ip: getIp(req) });
  return ok(updated);
});
