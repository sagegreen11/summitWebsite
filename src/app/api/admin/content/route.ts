import { sql } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const rows = await sql<{ key: string; value: string }>("select key, value from site_content order by key");
  return Response.json({ content: Object.fromEntries(rows.map((row) => [row.key, row.value])) });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as { key?: string; value?: string } | null;
  const key = clean(body?.key, 80);
  if (!key || key === "seed_version") {
    return Response.json({ error: "A content key is required." }, { status: 400 });
  }
  await sql(
    `insert into site_content (key, value, updated_at) values ($1, $2, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, clean(body?.value, 20000)],
  );
  return Response.json({ ok: true });
}
