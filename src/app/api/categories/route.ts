import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, ok, requireRole } from "@/lib/api";

const MEASUREMENT_KEYS = [
  "treesPlanted", "treesSurviving", "wasteCollectedKg", "wasteRecycledKg",
  "locationsCleaned", "participants", "areaCleanedSqm", "awarenessSessions", "volunteerHours",
];

function validateFields(fields: unknown): string[] {
  if (!Array.isArray(fields)) return [];
  return fields.filter((f) => MEASUREMENT_KEYS.includes(String(f))).map(String);
}

/** GET: full pillar/category tree for management (authed) — includes inactive items */
export const GET = handle(async () => {
  await requireRole("SUPER_ADMIN", "DISTRICT_ADMIN", "COORDINATOR");
  const pillars = await db.pillar.findMany({
    orderBy: { sortOrder: "asc" },
    include: { categories: { orderBy: { sortOrder: "asc" } } },
  });
  const parsed = pillars.map((p) => ({
    ...p,
    categories: p.categories.map((c) => ({ ...c, measurementFields: JSON.parse(c.measurementFields || "[]") })),
  }));
  return ok({ pillars: parsed });
});

/** POST: create activity category (super admin) */
export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const pillarId = String(body.pillarId || "");
  const name = String(body.name || "").trim();
  const pillar = await db.pillar.findUnique({ where: { id: pillarId } });
  if (!pillar) throw new ApiError("Pillar not found", 404);
  if (!name) throw new ApiError("Category name is required");
  const created = await db.activityCategory.create({
    data: {
      pillarId, name,
      nameUr: body.nameUr || null, namePs: body.namePs || null,
      icon: String(body.icon || "sprout"),
      color: String(body.color || "#087F5B"),
      measurementFields: JSON.stringify(validateFields(body.measurementFields)),
      sortOrder: body.sortOrder != null ? Number(body.sortOrder) : 99,
    },
  });
  await logAudit({ actor: user, action: "CREATE_CATEGORY", entity: "ActivityCategory", entityId: created.id, details: name, ip: getIp(req) });
  return ok(created);
});

/** PATCH: update activity category (super admin) */
export const PATCH = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const id = String(body.id || "");
  const cat = await db.activityCategory.findUnique({ where: { id } });
  if (!cat) throw new ApiError("Category not found", 404);
  const updated = await db.activityCategory.update({
    where: { id },
    data: {
      name: body.name != null ? String(body.name) : undefined,
      nameUr: body.nameUr != null ? String(body.nameUr) : undefined,
      namePs: body.namePs != null ? String(body.namePs) : undefined,
      icon: body.icon != null ? String(body.icon) : undefined,
      color: body.color != null ? String(body.color) : undefined,
      active: body.active != null ? Boolean(body.active) : undefined,
      measurementFields: body.measurementFields != null ? JSON.stringify(validateFields(body.measurementFields)) : undefined,
      sortOrder: body.sortOrder != null ? Number(body.sortOrder) : undefined,
    },
  });
  await logAudit({ actor: user, action: "UPDATE_CATEGORY", entity: "ActivityCategory", entityId: id, details: updated.name, ip: getIp(req) });
  return ok(updated);
});

/** DELETE: deactivate category (super admin) — soft delete keeps existing activities intact */
export const DELETE = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const id = String(body.id || "");
  const cat = await db.activityCategory.findUnique({ where: { id } });
  if (!cat) throw new ApiError("Category not found", 404);
  const inUse = await db.activity.count({ where: { categoryId: id } });
  if (inUse > 0) {
    const updated = await db.activityCategory.update({ where: { id }, data: { active: false } });
    await logAudit({ actor: user, action: "DEACTIVATE_CATEGORY", entity: "ActivityCategory", entityId: id, details: cat.name, ip: getIp(req) });
    return ok({ deactivated: true, category: updated });
  }
  await db.activityCategory.delete({ where: { id } });
  await logAudit({ actor: user, action: "DELETE_CATEGORY", entity: "ActivityCategory", entityId: id, details: cat.name, ip: getIp(req) });
  return ok({ deleted: true });
});
