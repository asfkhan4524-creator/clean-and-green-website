import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ApiError, assertSameOrigin, getIp, handle, logAudit, ok, requireRole, requireUser } from "@/lib/api";

/** GET: full geography tree (public) */
export const GET = handle(async () => {
  const districts = await db.district.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      tehsils: {
        orderBy: { sortOrder: "asc" },
        include: {
          ucs: {
            orderBy: { sortOrder: "asc" },
            include: { localities: { orderBy: { name: "asc" }, select: { id: true, name: true } } },
          },
        },
      },
    },
  });
  return ok({ districts });
});

/** POST: create district / tehsil / union council / locality (admin) */
export const POST = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const type = String(body.type || "");
  const name = String(body.name || "").trim();
  if (!name) throw new ApiError("Name is required");

  if (type === "district") {
    const code = String(body.code || name.slice(0, 2).toUpperCase());
    const dup = await db.district.findFirst({ where: { name } });
    if (dup) throw new ApiError("District already exists");
    const created = await db.district.create({
      data: {
        name, code,
        lat: body.lat != null ? Number(body.lat) : null,
        lng: body.lng != null ? Number(body.lng) : null,
        sortOrder: body.sortOrder != null ? Number(body.sortOrder) : 99,
      },
    });
    await logAudit({ actor: user, action: "CREATE_DISTRICT", entity: "District", entityId: created.id, details: name, ip: getIp(req) });
    return ok(created);
  }

  const parentId = String(body.parentId || "");
  if (!parentId) throw new ApiError("Parent is required");

  if (type === "tehsil") {
    const district = await db.district.findUnique({ where: { id: parentId } });
    if (!district) throw new ApiError("District not found");
    const created = await db.tehsil.create({ data: { districtId: parentId, name, sortOrder: 99 } });
    await logAudit({ actor: user, action: "CREATE_TEHSIL", entity: "Tehsil", entityId: created.id, details: `${name} (${district.name})`, ip: getIp(req) });
    return ok(created);
  }
  if (type === "uc") {
    const tehsil = await db.tehsil.findUnique({ where: { id: parentId } });
    if (!tehsil) throw new ApiError("Tehsil not found");
    const created = await db.unionCouncil.create({ data: { tehsilId: parentId, name, sortOrder: 99 } });
    await logAudit({ actor: user, action: "CREATE_UC", entity: "UnionCouncil", entityId: created.id, details: name, ip: getIp(req) });
    return ok(created);
  }
  if (type === "locality") {
    const uc = await db.unionCouncil.findUnique({ where: { id: parentId } });
    if (!uc) throw new ApiError("Union council not found");
    const created = await db.locality.create({
      data: {
        unionCouncilId: parentId, name,
        lat: body.lat != null ? Number(body.lat) : null,
        lng: body.lng != null ? Number(body.lng) : null,
      },
    });
    await logAudit({ actor: user, action: "CREATE_LOCALITY", entity: "Locality", entityId: created.id, details: name, ip: getIp(req) });
    return ok(created);
  }
  throw new ApiError("Invalid type");
});

/** PATCH: rename district / tehsil / uc / locality (admin) */
export const PATCH = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const type = String(body.type || "");
  const id = String(body.id || "");
  const name = String(body.name || "").trim();
  if (!id || !name) throw new ApiError("ID and name are required");

  const map: Record<string, () => Promise<unknown>> = {
    district: () => db.district.update({ where: { id }, data: { name } }),
    tehsil: () => db.tehsil.update({ where: { id }, data: { name } }),
    uc: () => db.unionCouncil.update({ where: { id }, data: { name } }),
    locality: () => db.locality.update({ where: { id }, data: { name } }),
  };
  const fn = map[type];
  if (!fn) throw new ApiError("Invalid type");
  const updated = await fn();
  await logAudit({ actor: user, action: "RENAME_GEO", entity: type, entityId: id, details: name, ip: getIp(req) });
  return ok(updated);
});

/** DELETE: remove geographic entity (admin). Blocks when records reference it. */
export const DELETE = handle(async (req: NextRequest) => {
  assertSameOrigin(req);
  const user = await requireRole("SUPER_ADMIN");
  const body = await req.json();
  const type = String(body.type || "");
  const id = String(body.id || "");
  if (!id) throw new ApiError("ID is required");

  if (type === "district") {
    const [acts, users, tehsils] = await Promise.all([
      db.activity.count({ where: { districtId: id } }),
      db.user.count({ where: { OR: [{ districtId: id }, { assignedDistrictId: id }] } }),
      db.tehsil.count({ where: { districtId: id } }),
    ]);
    if (acts > 0 || users > 0) throw new ApiError("Cannot delete: activities or users exist in this district", 409, { acts, users });
    if (tehsils > 0) throw new ApiError("Delete the tehsils of this district first", 409, { tehsils });
    await db.district.delete({ where: { id } });
  } else if (type === "tehsil") {
    const [acts, users, ucs] = await Promise.all([
      db.activity.count({ where: { tehsilId: id } }),
      db.user.count({ where: { OR: [{ tehsilId: id }, { assignedTehsilId: id }] } }),
      db.unionCouncil.count({ where: { tehsilId: id } }),
    ]);
    if (acts > 0 || users > 0) throw new ApiError("Cannot delete: activities or users exist in this tehsil", 409);
    if (ucs > 0) throw new ApiError("Delete the union councils of this tehsil first", 409);
    await db.tehsil.delete({ where: { id } });
  } else if (type === "uc") {
    const [acts, users] = await Promise.all([
      db.activity.count({ where: { unionCouncilId: id } }),
      db.user.count({ where: { OR: [{ unionCouncilId: id }, { assignedUcId: id }] } }),
    ]);
    if (acts > 0 || users > 0) throw new ApiError("Cannot delete: activities or users exist in this union council", 409);
    await db.unionCouncil.delete({ where: { id } });
  } else if (type === "locality") {
    await db.locality.delete({ where: { id } });
  } else {
    throw new ApiError("Invalid type");
  }
  await logAudit({ actor: user, action: "DELETE_GEO", entity: type, entityId: id, ip: getIp(req) });
  return ok({ deleted: true });
});
