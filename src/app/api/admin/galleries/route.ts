import { sql, sqlOne } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const galleries = await sql("select * from galleries order by year desc");
  const photos = await sql("select * from gallery_photos order by sort_order");
  return Response.json({ galleries, photos });
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const action = clean(body?.action, 40);
  if (action === "photo") {
    const row = await sqlOne(
      `insert into gallery_photos (gallery_id, image_url, caption, taken_on, sort_order, placeholder)
       values ($1,$2,$3,$4,$5,$6) returning *`,
      [
        clean(body?.gallery_id, 40),
        clean(body?.image_url, 500),
        clean(body?.caption, 300),
        clean(body?.taken_on, 20) || null,
        Number(body?.sort_order ?? 0),
        !clean(body?.image_url, 500),
      ],
    );
    return Response.json({ photo: row });
  }
  const year = Number(body?.year);
  if (!year) return Response.json({ error: "Year is required." }, { status: 400 });
  const row = await sqlOne(
    "insert into galleries (year, title, published, sort_order) values ($1,$2,$3,$4) returning *",
    [year, clean(body?.title, 120) || `${year} Year in Review`, Boolean(body?.published), Number(body?.sort_order ?? 0)],
  );
  return Response.json({ gallery: row });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (clean(body?.kind, 20) === "photo") {
    await sql(
      `update gallery_photos set image_url=$2, caption=$3, taken_on=$4, sort_order=$5, placeholder=$6 where id=$1`,
      [
        clean(body?.id, 40),
        clean(body?.image_url, 500),
        clean(body?.caption, 300),
        clean(body?.taken_on, 20) || null,
        Number(body?.sort_order ?? 0),
        !clean(body?.image_url, 500),
      ],
    );
    return Response.json({ ok: true });
  }
  await sql(
    "update galleries set year=$2, title=$3, published=$4, sort_order=$5 where id=$1",
    [
      clean(body?.id, 40),
      Number(body?.year),
      clean(body?.title, 120),
      Boolean(body?.published),
      Number(body?.sort_order ?? 0),
    ],
  );
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const url = new URL(request.url);
  const photoId = url.searchParams.get("photo");
  const id = url.searchParams.get("id");
  if (photoId) {
    await sql("delete from gallery_photos where id = $1", [photoId]);
  } else if (id) {
    await sql("delete from gallery_photos where gallery_id = $1", [id]);
    await sql("delete from galleries where id = $1", [id]);
  }
  return Response.json({ ok: true });
}
