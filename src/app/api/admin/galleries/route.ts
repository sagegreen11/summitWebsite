import { adminRoute, InputError, int, link, required, uuid } from "@/lib/adminApi";
import { getGalleries } from "@/lib/content";
import { sql, sqlOne } from "@/lib/db";
import { clean, isoDate } from "@/lib/guard";

function year(value: unknown) {
  const y = int(value);
  if (y < 1900 || y > 2200) throw new InputError("Enter a valid year.");
  return y;
}

export const GET = adminRoute("content", async () => ({ galleries: await getGalleries(false) }));

export const POST = adminRoute("content", async ({ body }) => {
  if (body.action === "photos") {
    const galleryId = uuid(body.gallery_id);
    const urls = Array.isArray(body.image_urls) ? body.image_urls.slice(0, 100) : [];
    if (!urls.length) throw new InputError("Choose at least one photograph.");
    const images = urls.map((u) => link(u, "Photograph"));
    const last = await sqlOne<{ n: number }>("select coalesce(max(sort_order), 0)::int as n from gallery_photos where gallery_id = $1", [galleryId]);
    let order = Number(last?.n ?? 0);
    const takenOn = isoDate(body.taken_on);
    for (const image of images) {
      order += 1;
      await sql(
        "insert into gallery_photos (gallery_id, image_url, caption, taken_on, sort_order, placeholder) values ($1,$2,'',$3,$4,$5)",
        [galleryId, image, takenOn, order, !image],
      );
    }
    return { added: images.length };
  }
  const y = year(body.year);
  const gallery = await sqlOne(
    "insert into galleries (year, title, published, sort_order) values ($1,$2,$3,0) returning id",
    [y, clean(body.title, 120) || `${y} Year in Review`, Boolean(body.published)],
  );
  return { gallery };
});

export const PUT = adminRoute("content", async ({ body }) => {
  if (body.action === "reorder") {
    const galleryId = uuid(body.gallery_id);
    const ids = Array.isArray(body.ids) ? body.ids.map(uuid) : [];
    await sql(
      `update gallery_photos p set sort_order = o.n from unnest($2::uuid[]) with ordinality as o(id, n)
       where p.id = o.id and p.gallery_id = $1`,
      [galleryId, ids],
    );
    return;
  }
  const id = uuid(body.id);
  if (body.kind === "photo") {
    const image = link(body.image_url, "Photograph");
    await sql(
      "update gallery_photos set image_url=$2, caption=$3, taken_on=$4, placeholder=$5, alt_text=$6 where id=$1",
      [id, image, clean(body.caption, 300), isoDate(body.taken_on), !image, clean(body.alt_text, 300)],
    );
    return;
  }
  await sql("update galleries set year=$2, title=$3, published=$4 where id=$1", [
    id,
    year(body.year),
    required(body.title, "Title", 120),
    Boolean(body.published),
  ]);
});

export const DELETE = adminRoute("content", async ({ params }) => {
  const photo = params.get("photo");
  if (photo) {
    await sql("delete from gallery_photos where id = $1", [uuid(photo)]);
    return;
  }
  const id = uuid(params.get("id"));
  await sql("delete from gallery_photos where gallery_id = $1", [id]);
  await sql("delete from galleries where id = $1", [id]);
});
