import { sql } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const [prayers, volunteers] = await Promise.all([
    sql("select * from prayer_requests order by created_at desc"),
    sql("select * from volunteer_submissions order by created_at desc"),
  ]);
  return Response.json({ prayers, volunteers });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = clean(body?.kind, 20);
  const id = clean(body?.id, 40);
  const status = clean(body?.status, 40) || "reviewed";
  if (kind === "prayer") {
    await sql("update prayer_requests set status = $2 where id = $1", [id, status]);
  } else {
    await sql("update volunteer_submissions set status = $2 where id = $1", [id, status]);
  }
  return Response.json({ ok: true });
}
