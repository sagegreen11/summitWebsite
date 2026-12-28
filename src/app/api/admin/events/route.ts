import { sql, sqlOne } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const events = await sql("select * from events order by starts_at desc");
  return Response.json({ events });
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = clean(body?.title, 200);
  const starts = clean(body?.starts_at, 40);
  if (!title || !starts) return Response.json({ error: "Title and start time are required." }, { status: 400 });
  const row = await sqlOne(
    `insert into events
      (title, description, location, starts_at, ends_at, all_day, registration_url, flyer_url, canva_url, published, recurrence, recurrence_until)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     returning *`,
    [
      title,
      clean(body?.description, 8000),
      clean(body?.location, 300),
      starts,
      clean(body?.ends_at, 40) || null,
      Boolean(body?.all_day),
      clean(body?.registration_url, 500),
      clean(body?.flyer_url, 500),
      clean(body?.canva_url, 500),
      body?.published !== false,
      ["none", "weekly", "biweekly", "monthly"].includes(String(body?.recurrence))
        ? String(body?.recurrence)
        : "none",
      clean(body?.recurrence_until, 20) || null,
    ],
  );
  return Response.json({ event: row });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = clean(body?.id, 40);
  if (!id) return Response.json({ error: "Missing event" }, { status: 400 });
  await sql(
    `update events set
      title=$2, description=$3, location=$4, starts_at=$5, ends_at=$6, all_day=$7,
      registration_url=$8, flyer_url=$9, canva_url=$10, published=$11, recurrence=$12,
      recurrence_until=$13, updated_at=now()
     where id=$1`,
    [
      id,
      clean(body?.title, 200),
      clean(body?.description, 8000),
      clean(body?.location, 300),
      clean(body?.starts_at, 40),
      clean(body?.ends_at, 40) || null,
      Boolean(body?.all_day),
      clean(body?.registration_url, 500),
      clean(body?.flyer_url, 500),
      clean(body?.canva_url, 500),
      Boolean(body?.published),
      ["none", "weekly", "biweekly", "monthly"].includes(String(body?.recurrence))
        ? String(body?.recurrence)
        : "none",
      clean(body?.recurrence_until, 20) || null,
    ],
  );
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  await sql("delete from events where id = $1", [id]);
  return Response.json({ ok: true });
}
