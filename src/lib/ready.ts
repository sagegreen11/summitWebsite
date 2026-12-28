import bcrypt from "bcryptjs";
import { snapshotIfStale } from "./backup";
import { sql, sqlOne } from "./db";
import { seedContent } from "./seed";

const cache = globalThis as unknown as { summitReady?: Promise<void> };

export function ensureReady(): Promise<void> {
  cache.summitReady ??= boot().catch((error: unknown) => {
    cache.summitReady = undefined;
    throw error;
  });
  return cache.summitReady;
}

async function boot(): Promise<void> {
  await sql("select 1");
  await seedContent();
  await bootstrapAdmin();
  await snapshotIfStale().catch((error: unknown) => console.error("Backup snapshot failed", error));
}

async function bootstrapAdmin(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim() ?? "";
  const password = process.env.ADMIN_PASSWORD?.trim() ?? "";
  if (!email || !password) return;
  const existing = await sqlOne<{ id: string }>(
    "select id from admins where lower(email) = lower($1)",
    [email],
  );
  const passwordHash = await bcrypt.hash(password, 12);
  if (existing) {
    if (process.env.ADMIN_PASSWORD_RESET === "1") {
      await sql("update admins set password_hash = $1 where id = $2", [
        passwordHash,
        existing.id,
      ]);
    }
    return;
  }
  await sql(
    "insert into admins (email, password_hash, role) values ($1, $2, 'admin')",
    [email, passwordHash],
  );
}
