import { NextRequest, NextResponse } from "next/server";
import { db } from "./db";
import { getSessionUser, SessionUser, Role } from "./auth";

export class ApiError extends Error {
  status: number;
  extra?: Record<string, unknown>;
  constructor(message: string, status = 400, extra?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

/** Wrap a route handler with centralized error handling */
export function handle(fn: (req: NextRequest, ctx?: any) => Promise<NextResponse>) {
  return async (req: NextRequest, ctx?: any) => {
    try {
      return await fn(req, ctx);
    } catch (e: any) {
      if (e instanceof ApiError) return fail(e.message, e.status, e.extra);
      console.error("[api-error]", req.url, e);
      return fail("Internal server error", 500);
    }
  };
}

/**
 * CSRF defense-in-depth.
 * The primary CSRF protection is the SameSite=Lax session cookie; this check is
 * a second layer. It must tolerate reverse-proxy / tunnel deployments where the
 * public origin differs from the internal Host header, while still rejecting
 * genuine cross-site browser requests.
 *
 * Allow when ANY of the following holds:
 *  1. No Origin header (non-browser clients, same-origin form posts).
 *  2. Origin host matches the request Host or any X-Forwarded-Host entry
 *     (hostname-level comparison, tolerant of port shifts across proxies).
 *  3. The browser's Sec-Fetch-Site metadata says the request context is
 *     same-origin / same-site / none (modern browsers always send it for
 *     fetch/XHR/form navigations and it cannot be forged by web pages).
 * Reject otherwise (e.g. Sec-Fetch-Site: cross-site, or unrecognised Origin).
 */
export function assertSameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser / same-origin form posts

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    throw new ApiError("Invalid origin", 403);
  }

  // 1) Trusted host candidates: Host + X-Forwarded-Host (proxies / tunnels)
  const candidates = new Set<string>();
  const host = req.headers.get("host");
  if (host) candidates.add(host.toLowerCase());
  const fwdHost = req.headers.get("x-forwarded-host");
  if (fwdHost) {
    for (const h of fwdHost.split(",")) {
      const t = h.trim().toLowerCase();
      if (t) candidates.add(t);
    }
  }
  const originHost = originUrl.host.toLowerCase();
  const originName = originUrl.hostname.toLowerCase();
  for (const c of candidates) {
    if (c === originHost) return; // exact host:port match
    if (c.split(":")[0] === originName) return; // hostname match, port shifted by proxy
  }

  // 2) Browser request-context metadata (set by the browser, not forgeable)
  const secFetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite && ["same-origin", "same-site", "none"].includes(secFetchSite)) return;
  if (secFetchSite === "cross-site") throw new ApiError("Cross-origin request rejected", 403);

  // 3) Unrecognised origin with no trustworthy signals — reject.
  throw new ApiError("Cross-origin request rejected", 403);
}

// ---------- Simple in-memory rate limiter ----------
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(req: NextRequest, bucket: string, limit: number, windowMs: number) {
  const ip = getIp(req);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count += 1;
  if (entry.count > limit) {
    throw new ApiError("Too many requests. Please try again shortly.", 429);
  }
}

export function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

// ---------- Auth guards ----------
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new ApiError("Authentication required", 401);
  return user;
}

export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new ApiError("You do not have permission to perform this action", 403);
  return user;
}

export function isAdminLike(user: SessionUser): boolean {
  return user.role === "SUPER_ADMIN" || user.role === "DISTRICT_ADMIN";
}

export function canReview(user: SessionUser): boolean {
  if (user.role === "SUPER_ADMIN" || user.role === "DISTRICT_ADMIN") return true;
  return user.role === "COORDINATOR" && user.canVerify;
}

// ---------- Jurisdiction ----------
/** Prisma WHERE fragment restricting results to the user's administrative jurisdiction */
export function jurisdictionWhere(user: SessionUser, prefix: "" | "activity." | "user." = "") {
  const key = (name: string) => (prefix ? `${prefix}${name}` : name);
  if (user.role === "SUPER_ADMIN") return {};
  if (user.role === "DISTRICT_ADMIN") {
    const dId = user.assignedDistrictId || user.districtId;
    return dId ? { [key("districtId")]: dId } : {};
  }
  if (user.role === "COORDINATOR") {
    const ucId = user.assignedUcId;
    const tId = user.assignedTehsilId || user.tehsilId;
    const dId = user.assignedDistrictId || user.districtId;
    const w: Record<string, unknown> = {};
    if (ucId) w[key("unionCouncilId")] = ucId;
    else if (tId) w[key("tehsilId")] = tId;
    else if (dId) w[key("districtId")] = dId;
    return w;
  }
  return { [key("userId")]: user.id };
}

/** Jurisdiction filter for direct queries on the User table */
export function userJurisdictionWhere(user: SessionUser): Record<string, unknown> {
  if (user.role === "SUPER_ADMIN") return {};
  if (user.role === "DISTRICT_ADMIN") {
    const d = user.assignedDistrictId || user.districtId;
    return d ? { districtId: d } : {};
  }
  if (user.role === "COORDINATOR") {
    const uc = user.assignedUcId;
    const t = user.assignedTehsilId || user.tehsilId;
    const d = user.assignedDistrictId || user.districtId;
    const w: Record<string, unknown> = {};
    if (uc) w.unionCouncilId = uc;
    else if (t) w.tehsilId = t;
    else if (d) w.districtId = d;
    return w;
  }
  return { id: user.id };
}

// ---------- Audit ----------
export async function logAudit(o: {
  actor?: SessionUser | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: string | null;
  ip?: string;
}) {
  try {
    await db.auditLog.create({
      data: {
        actorId: o.actor?.id ?? null,
        actorName: o.actor?.fullName ?? "System",
        action: o.action,
        entity: o.entity,
        entityId: o.entityId ?? null,
        details: o.details ?? null,
        ip: o.ip ?? null,
      },
    });
  } catch (e) {
    console.error("[audit-log]", e);
  }
}

// ---------- Settings ----------
let settingsCache: { data: Record<string, string>; at: number } | null = null;
const SETTINGS_TTL = 30_000;

export async function getSettings(): Promise<Record<string, string>> {
  if (settingsCache && Date.now() - settingsCache.at < SETTINGS_TTL) return settingsCache.data;
  const rows = await db.platformSetting.findMany();
  const data: Record<string, string> = {};
  for (const r of rows) data[r.key] = r.value;
  settingsCache = { data, at: Date.now() };
  return data;
}

export async function setSetting(key: string, value: string) {
  await db.platformSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  settingsCache = null;
}

export function clearSettingsCache() {
  settingsCache = null;
}

// ---------- Notifications ----------
export async function notify(userId: string, type: string, title: string, body: string, link?: string) {
  await db.notification.create({ data: { userId, type, title, body, link: link ?? null } });
}
