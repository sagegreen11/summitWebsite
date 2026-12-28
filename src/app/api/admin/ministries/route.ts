import { sql, sqlOne } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  return Response.json({ ministries: await sql("select * from ministries order by sort_order, name") });
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = clean(body?.name, 120);
  if (!name) return Response.json({ error: "Name is required." }, { status: 400 });
  const slug = slugify(clean(body?.slug, 80) || name);
  const row = await sqlOne(
    `insert into ministries (slug, name, summary, body, meeting_info, contact_info, image_url, connect_url, connect_label, sort_order, published)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning *`,
    [
      slug,
      name,
      clean(body?.summary, 500),
      clean(body?.body, 8000),
      clean(body?.meeting_info, 1000),
      clean(body?.contact_info, 500),
      clean(body?.image_url, 500),
      clean(body?.connect_url, 500),
      clean(body?.connect_label, 80) || "Get Connected",
      Number(body?.sort_order ?? 0),
      body?.published !== false,
    ],
  );
  return Response.json({ ministry: row });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  await sql(
    `update ministries set slug=$2, name=$3, summary=$4, body=$5, meeting_info=$6, contact_info=$7,
      image_url=$8, connect_url=$9, connect_label=$10, sort_order=$11, published=$12, updated_at=now()
     where id=$1`,
    [
      clean(body?.id, 40),
      slugify(clean(body?.slug, 80) || clean(body?.name, 120)),
      clean(body?.name, 120),
      clean(body?.summary, 500),
      clean(body?.body, 8000),
      clean(body?.meeting_info, 1000),
      clean(body?.contact_info, 500),
      clean(body?.image_url, 500),
      clean(body?.connect_url, 500),
      clean(body?.connect_label, 80) || "Get Connected",
      Number(body?.sort_order ?? 0),
      Boolean(body?.published),
    ],
  );
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  await sql("delete from ministries where id = $1", [new URL(request.url).searchParams.get("id") ?? ""]);
  return Response.json({ ok: true });
}
