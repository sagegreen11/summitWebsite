import { assertSameOrigin, requireAdmin, type AdminSession } from "./auth";

export async function guardAdmin(request: Request): Promise<AdminSession | Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    const originError = assertSameOrigin(request);
    if (originError) return originError;
  }
  return requireAdmin();
}

const hits = new Map<string, number[]>();

export function rateLimit(request: Request, key: string, limit = 8, windowMs = 10 * 60 * 1000) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const bucket = `${key}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(bucket) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(bucket, recent);
  return true;
}

export function clean(value: unknown, max = 4000): string {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, max);
}
