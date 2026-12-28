import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { sqlOne } from "./db";
import { ensureReady } from "./ready";

const COOKIE = "summit_admin";
const MAX_AGE = 60 * 60 * 12;

export type AdminSession = {
  id: string;
  email: string;
  role: string;
};

async function sessionSecret(): Promise<string> {
  const fromEnv = process.env.SESSION_SECRET?.trim() ?? "";
  if (fromEnv) return fromEnv;
  try {
    const existing = (await readFile(".session-secret", "utf8")).trim();
    if (existing) return existing;
  } catch {
    // create a local secret for development
  }
  const created = randomBytes(32).toString("hex");
  await writeFile(".session-secret", created, { mode: 0o600 });
  return created;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export async function createSessionCookie(admin: AdminSession): Promise<string> {
  const secret = await sessionSecret();
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${admin.id}.${exp}.${admin.role}`;
  return `${payload}.${sign(payload, secret)}`;
}

export async function readSession(): Promise<AdminSession | null> {
  await ensureReady();
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [id, exp, role, mac] = parts;
  const secret = await sessionSecret();
  const payload = `${id}.${exp}.${role}`;
  const expected = sign(payload, secret);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(exp) * 1000 < Date.now()) return null;
  const admin = await sqlOne<{ id: string; email: string; role: string }>(
    "select id, email, role from admins where id = $1",
    [id],
  );
  return admin;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  };
}

export { COOKIE as SESSION_COOKIE };

export async function verifyLogin(email: string, password: string): Promise<AdminSession | null> {
  await ensureReady();
  const admin = await sqlOne<{
    id: string;
    email: string;
    role: string;
    password_hash: string;
  }>("select id, email, role, password_hash from admins where lower(email) = lower($1)", [
    email.trim(),
  ]);
  if (!admin) return null;
  const ok = await bcrypt.compare(password, admin.password_hash);
  if (!ok) return null;
  return { id: admin.id, email: admin.email, role: admin.role };
}

export async function requireAdmin(): Promise<AdminSession | Response> {
  const session = await readSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}

export function isEditor(session: AdminSession): boolean {
  return session.role === "admin" || session.role === "editor";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function assertSameOrigin(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const origin = request.headers.get("origin");
  if (!origin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}
