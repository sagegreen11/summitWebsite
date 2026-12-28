import type { AdminSession, Permission } from "./auth";
import { snapshotIfStale } from "./backup";
import { bad, clean, guardAdmin, isUuid, readJson } from "./guard";
import { safeLink } from "./links";

export class InputError extends Error {}

export function adminRoute(
  permission: Permission,
  handler: (ctx: { request: Request; admin: AdminSession; body: Record<string, unknown>; params: URLSearchParams }) => Promise<unknown>,
) {
  return async (request: Request) => {
    const admin = await guardAdmin(request, permission);
    if (admin instanceof Response) return admin;
    let body: Record<string, unknown> = {};
    if (request.method === "POST" || request.method === "PUT") {
      const parsed = await readJson(request, 256_000);
      if (!parsed) return bad("Invalid request");
      body = parsed;
    }
    try {
      if (request.method !== "GET") await snapshotIfStale().catch(() => undefined);
      const result = await handler({ request, admin, body, params: new URL(request.url).searchParams });
      if (result instanceof Response) return result;
      return Response.json(result ?? { ok: true }, { headers: { "cache-control": "no-store" } });
    } catch (error) {
      if (error instanceof InputError) return bad(error.message);
      console.error("Admin request failed", error);
      return bad("Something went wrong. Please try again.", 500);
    }
  };
}

export function required(value: unknown, label: string, max = 200) {
  const text = clean(value, max);
  if (!text) throw new InputError(`${label} is required.`);
  return text;
}

export function uuid(value: unknown) {
  const text = clean(value, 40);
  if (!isUuid(text)) throw new InputError("Invalid item.");
  return text;
}

export function link(value: unknown, label: string, options?: Parameters<typeof safeLink>[1]) {
  const result = safeLink(clean(value, 1000), options);
  if (result === null) throw new InputError(`${label} must be a valid link starting with https://.`);
  return result;
}

export function int(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}
