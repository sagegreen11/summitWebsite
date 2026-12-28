import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { sqlOne } from "./db";
import { ensureReady } from "./ready";

const COOKIE = "summit_admin";
const MAX_AGE = 60 * 60 * 12;

export const ROLES = ["admin", "editor", "care"] as const;
export type Role = (typeof ROLES)[number];
export type Permission = "content" | "submissions" | "accounts" | "backups";

const PERMISSIONS: Record<Role, Permission[]> = {
  admin: ["content", "submissions", "accounts", "backups"],
  editor: ["content"],
  care: ["submissions"],
};

export function can(role: string, permission: Permission): boolean {
  return (PERMISSIONS[role as Role] ?? []).includes(permission);
}

export function permissionsFor(role: string): Permission[] {
  return PERMISSIONS[role as Role] ?? [];
}

export type AdminSession = {
  id: string;
  email: string;
  role: string;
};

export class SessionConfigError extends Error {}

const cache = globalThis as unknown as { devSecret?: Promise<string> };

async function sessionSecret(): Promise<string> {
  const fromEnv = process.env.SESSION_SECRET?.trim() ?? "";
  const production = process.env.NODE_ENV === "production" || Boolean(process.env.CURSOR_APP_ID?.trim());
  if (production) {
    if (fromEnv.length < 32) {
      throw new SessionConfigError("SESSION_SECRET must be set to at least 32 characters.");
    }
    return fromEnv;
  }
  if (fromEnv) return fromEnv;
  cache.devSecret ??= (async () => {
    const existing = await readFile(".session-secret", "utf8").catch(() => "");
    if (existing.trim()) return existing.trim();
    const created = randomBytes(32).toString("hex");
    await writeFile(".session-secret", created, { mode: 0o600 });
    return created;
  })();
  return cache.devSecret;
}

export async function sessionConfigured(): Promise<boolean> {
  try {
    await sessionSecret();
    return true;
  } catch {
    return false;
  }
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function passwordStamp(hash: string) {
  return hash.slice(-12);
}

export async function createSessionCookie(admin: AdminSession): Promise<string> {
  const secret = await sessionSecret();
  const row = await sqlOne<{ password_hash: string }>("select password_hash from admins where id = $1", [admin.id]);
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${admin.id}.${exp}`;
  return `${payload}.${sign(`${payload}.${passwordStamp(row?.password_hash ?? "")}`, secret)}`;
}

export async function readSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  let secret: string;
  try {
    secret = await sessionSecret();
  } catch {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, exp, mac] = parts;
  if (!/^[0-9a-f-]{36}$/i.test(id) || Number(exp) * 1000 < Date.now()) return null;
  await ensureReady();
  const admin = await sqlOne<{ id: string; email: string; role: string; password_hash: string }>(
    "select id, email, role, password_hash from admins where id = $1",
    [id],
  );
  if (!admin) return null;
  const expected = Buffer.from(sign(`${id}.${exp}.${passwordStamp(admin.password_hash)}`, secret));
  const given = Buffer.from(mac);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  if (!(ROLES as readonly string[]).includes(admin.role)) return null;
  return { id: admin.id, email: admin.email, role: admin.role };
}

export function sessionCookie(value: string, maxAge = MAX_AGE) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${
    process.env.NODE_ENV === "production" ? "; Secure" : ""
  }`;
}

export async function verifyLogin(email: string, password: string): Promise<AdminSession | null> {
  await ensureReady();
  const admin = await sqlOne<{ id: string; email: string; role: string; password_hash: string }>(
    "select id, email, role, password_hash from admins where lower(email) = lower($1)",
    [email.trim()],
  );
  if (!admin) {
    await bcrypt.hash(password.slice(0, 72), 12);
    return null;
  }
  const ok = await bcrypt.compare(password, admin.password_hash);
  if (!ok) return null;
  return { id: admin.id, email: admin.email, role: admin.role };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function assertSameOrigin(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return Response.json({ error: "Forbidden" }, { status: 403 });
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return Response.json({ error: "Forbidden" }, { status: 403 });
  return null;
}
