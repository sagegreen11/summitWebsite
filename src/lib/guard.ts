import { createHash } from "node:crypto";
import { assertSameOrigin, can, readSession, type AdminSession, type Permission } from "./auth";
import { sql, sqlOne } from "./db";
import { ensureReady } from "./ready";

export async function guardAdmin(request: Request, permission: Permission): Promise<AdminSession | Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    const originError = assertSameOrigin(request);
    if (originError) return originError;
  }
  const session = await readSession();
  if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, permission)) {
    return Response.json({ error: "Your role does not have access to this section." }, { status: 403 });
  }
  return session;
}

export function clientKey(request: Request): string {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  await ensureReady();
  const row = await sqlOne<{ hits: number }>(
    `insert into rate_limits (bucket, window_start, hits) values ($1, now(), 1)
     on conflict (bucket) do update set
       hits = case when rate_limits.window_start < now() - ($2::int * interval '1 second') then 1 else rate_limits.hits + 1 end,
       window_start = case when rate_limits.window_start < now() - ($2::int * interval '1 second') then now() else rate_limits.window_start end
     returning hits`,
    [key, windowSeconds],
  );
  if (Math.random() < 0.02) {
    await sql("delete from rate_limits where window_start < now() - interval '1 day'");
  }
  return Number(row?.hits ?? 0) <= limit;
}

export function clean(value: unknown, max = 4000): string {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, max);
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function bad(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function readJson(request: Request, maxBytes = 64_000): Promise<Record<string, unknown> | null> {
  const text = await request.text().catch(() => "");
  if (!text || text.length > maxBytes) return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export function isoDate(value: unknown): string | null {
  const text = clean(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) ? text : null;
}
