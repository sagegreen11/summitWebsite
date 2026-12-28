import { adminRoute, InputError, required, uuid } from "@/lib/adminApi";
import { hashPassword, ROLES } from "@/lib/auth";
import { sql, sqlOne } from "@/lib/db";

function role(value: unknown) {
  if (!(ROLES as readonly string[]).includes(String(value))) throw new InputError("Choose a role.");
  return String(value);
}

function password(value: unknown) {
  const text = String(value ?? "");
  if (text.length < 12) throw new InputError("Passwords must be at least 12 characters.");
  return text.slice(0, 200);
}

async function ensureAnotherAdmin(id: string) {
  const others = await sqlOne<{ n: number }>("select count(*)::int as n from admins where role = 'admin' and id <> $1", [id]);
  if (!Number(others?.n)) throw new InputError("At least one administrator account must remain.");
}

export const GET = adminRoute("accounts", async () => ({
  accounts: await sql("select id, email, role, created_at from admins order by email"),
}));

export const POST = adminRoute("accounts", async ({ body }) => {
  const email = required(body.email, "Email").toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError("Enter a valid email.");
  if (await sqlOne("select id from admins where lower(email) = $1", [email])) throw new InputError("That email already has an account.");
  const r = role(body.role);
  await sql("insert into admins (email, password_hash, role) values ($1, $2, $3)", [email, await hashPassword(password(body.password)), r]);
});

export const PUT = adminRoute("accounts", async ({ body }) => {
  const id = uuid(body.id);
  if (body.role !== undefined) {
    const r = role(body.role);
    if (r !== "admin") await ensureAnotherAdmin(id);
    await sql("update admins set role = $2 where id = $1", [id, r]);
  }
  if (body.password) await sql("update admins set password_hash = $2 where id = $1", [id, await hashPassword(password(body.password))]);
});

export const DELETE = adminRoute("accounts", async ({ params, admin }) => {
  const id = uuid(params.get("id"));
  if (id === admin.id) throw new InputError("You cannot delete your own account.");
  await ensureAnotherAdmin(id);
  await sql("delete from admins where id = $1", [id]);
});
