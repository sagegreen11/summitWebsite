import { sql, sqlOne } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  return Response.json({
    opportunities: await sql("select * from serve_opportunities order by sort_order, title"),
  });
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = clean(body?.title, 160);
  if (!title) return Response.json({ error: "Title is required." }, { status: 400 });
  const row = await sqlOne(
    `insert into serve_opportunities (title, description, image_url, published, sort_order)
     values ($1,$2,$3,$4,$5) returning *`,
    [title, clean(body?.description, 2000), clean(body?.image_url, 500), Boolean(body?.published), Number(body?.sort_order ?? 0)],
  );
  return Response.json({ opportunity: row });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  await sql(
    `update serve_opportunities set title=$2, description=$3, image_url=$4, published=$5, sort_order=$6, updated_at=now() where id=$1`,
    [
      clean(body?.id, 40),
      clean(body?.title, 160),
      clean(body?.description, 2000),
      clean(body?.image_url, 500),
      Boolean(body?.published),
      Number(body?.sort_order ?? 0),
    ],
  );
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  await sql("delete from serve_opportunities where id = $1", [new URL(request.url).searchParams.get("id") ?? ""]);
  return Response.json({ ok: true });
}
