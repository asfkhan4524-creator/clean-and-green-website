import { cookies } from "next/headers";
import crypto from "crypto";
import * as bcrypt from "bcryptjs";
import { db } from "./db";

const SECRET = process.env.AUTH_SECRET || "gcm-dev-secret-change-me-in-production";
export const COOKIE_NAME = "gcm_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type Role = "SUPER_ADMIN" | "DISTRICT_ADMIN" | "COORDINATOR" | "VOLUNTEER";

export const ROLES: Role[] = ["SUPER_ADMIN", "DISTRICT_ADMIN", "COORDINATOR", "VOLUNTEER"];

export function hashPassword(pw: string): string {
  return bcrypt.hashSync(pw, 10);
}

export function verifyPassword(pw: string, hash: string): boolean {
  return bcrypt.compareSync(pw, hash);
}

interface TokenPayload {
  sub: string;
  role: Role;
  exp: number;
}

function sign(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function signToken(userId: string, role: Role): string {
  const payload: TokenPayload = { sub: userId, role, exp: Date.now() + SESSION_TTL_MS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyToken(token: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as TokenPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, role: Role) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, signToken(userId, role), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: Role;
  status: string;
  volunteerCode: string | null;
  districtId: string | null;
  tehsilId: string | null;
  unionCouncilId: string | null;
  village: string | null;
  address: string | null;
  category: string | null;
  skills: string | null;
  hasAvatar: boolean;
  assignedDistrictId: string | null;
  assignedTehsilId: string | null;
  assignedUcId: string | null;
  canVerify: boolean;
  emailNotifications: boolean;
  createdAt: Date;
  district?: { id: string; name: string } | null;
  tehsil?: { id: string; name: string } | null;
  unionCouncil?: { id: string; name: string } | null;
  assignedDistrict?: { id: string; name: string } | null;
  assignedTehsil?: { id: string; name: string } | null;
  assignedUc?: { id: string; name: string } | null;
}

export function sanitizeUser(u: any): SessionUser {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    role: u.role as Role,
    status: u.status,
    volunteerCode: u.volunteerCode,
    districtId: u.districtId,
    tehsilId: u.tehsilId,
    unionCouncilId: u.unionCouncilId,
    village: u.village,
    address: u.address,
    category: u.category,
    skills: u.skills,
    hasAvatar: !!u.avatarData,
    assignedDistrictId: u.assignedDistrictId,
    assignedTehsilId: u.assignedTehsilId,
    assignedUcId: u.assignedUcId,
    canVerify: u.canVerify,
    emailNotifications: u.emailNotifications,
    createdAt: u.createdAt,
    district: u.district ? { id: u.district.id, name: u.district.name } : null,
    tehsil: u.tehsil ? { id: u.tehsil.id, name: u.tehsil.name } : null,
    unionCouncil: u.unionCouncil ? { id: u.unionCouncil.id, name: u.unionCouncil.name } : null,
    assignedDistrict: u.assignedDistrict ? { id: u.assignedDistrict.id, name: u.assignedDistrict.name } : null,
    assignedTehsil: u.assignedTehsil ? { id: u.assignedTehsil.id, name: u.assignedTehsil.name } : null,
    assignedUc: u.assignedUc ? { id: u.assignedUc.id, name: u.assignedUc.name } : null,
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await db.user.findUnique({
    where: { id: payload.sub },
    include: {
      district: true, tehsil: true, unionCouncil: true,
      assignedDistrict: true, assignedTehsil: true, assignedUc: true,
    },
  });
  if (!user) return null;
  if (user.status === "SUSPENDED" || user.status === "INACTIVE") return null;
  return sanitizeUser(user);
}

/** Volunteer code generator: GCM-VOL-XXXX */
export function nextVolunteerCode(seq: number): string {
  return `GCM-VOL-${String(seq).padStart(4, "0")}`;
}

export function generateActivityCode(seq: number): string {
  return `GCM-${new Date().getFullYear()}-${String(seq).padStart(5, "0")}`;
}
