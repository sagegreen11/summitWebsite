import { sql, sqlOne } from "@/lib/db";
import { clean, guardAdmin } from "@/lib/guard";

export async function GET(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  return Response.json({
    media: await sql("select * from media_items order by published_on desc nulls last, title"),
  });
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = clean(body?.title, 200);
  if (!title) return Response.json({ error: "Title is required." }, { status: 400 });
  const row = await sqlOne(
    `insert into media_items (title, kind, speaker, series, published_on, youtube_id, audio_url, external_url, description, published)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *`,
    [
      title,
      clean(body?.kind, 40) || "video",
      clean(body?.speaker, 120),
      clean(body?.series, 120),
      clean(body?.published_on, 20) || null,
      clean(body?.youtube_id, 20),
      clean(body?.audio_url, 500),
      clean(body?.external_url, 500),
      clean(body?.description, 2000),
      body?.published !== false,
    ],
  );
  return Response.json({ item: row });
}

export async function PUT(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  await sql(
    `update media_items set title=$2, kind=$3, speaker=$4, series=$5, published_on=$6, youtube_id=$7,
      audio_url=$8, external_url=$9, description=$10, published=$11 where id=$1`,
    [
      clean(body?.id, 40),
      clean(body?.title, 200),
      clean(body?.kind, 40) || "video",
      clean(body?.speaker, 120),
      clean(body?.series, 120),
      clean(body?.published_on, 20) || null,
      clean(body?.youtube_id, 20),
      clean(body?.audio_url, 500),
      clean(body?.external_url, 500),
      clean(body?.description, 2000),
      Boolean(body?.published),
    ],
  );
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  await sql("delete from media_items where id = $1", [new URL(request.url).searchParams.get("id") ?? ""]);
  return Response.json({ ok: true });
}
