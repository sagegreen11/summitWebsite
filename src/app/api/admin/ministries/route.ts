import { adminRoute, InputError, int, link, required, uuid } from "@/lib/adminApi";
import { sql, sqlOne } from "@/lib/db";
import { clean } from "@/lib/guard";

async function parse(body: Record<string, unknown>, id?: string) {
  const name = required(body.name, "Name", 120);
  const slug = (clean(body.slug, 80) || name).toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) throw new InputError("Enter a valid page address.");
  const clash = await sqlOne("select id from ministries where slug = $1 and ($2::uuid is null or id <> $2::uuid)", [slug, id ?? null]);
  if (clash) throw new InputError("Another ministry already uses that page address.");
  return [
    slug,
    name,
    clean(body.summary, 500),
    clean(body.body, 10000),
    clean(body.meeting_info, 500),
    clean(body.contact_info, 300),
    link(body.image_url, "Image"),
    link(body.connect_url, "Get Connected link", { allowMail: true }),
    clean(body.connect_label, 60) || "Get Connected",
    int(body.sort_order),
    body.published !== false,
  ];
}

export const GET = adminRoute("content", async () => ({
  ministries: await sql("select * from ministries order by sort_order, name"),
}));

export const POST = adminRoute("content", async ({ body }) => ({
  ministry: await sqlOne(
    `insert into ministries (slug, name, summary, body, meeting_info, contact_info, image_url, connect_url, connect_label, sort_order, published)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
    await parse(body),
  ),
}));

export const PUT = adminRoute("content", async ({ body }) => {
  const id = uuid(body.id);
  await sql(
    `update ministries set slug=$2, name=$3, summary=$4, body=$5, meeting_info=$6, contact_info=$7, image_url=$8,
      connect_url=$9, connect_label=$10, sort_order=$11, published=$12, updated_at=now() where id=$1`,
    [id, ...(await parse(body, id))],
  );
});

export const DELETE = adminRoute("content", async ({ params }) => {
  await sql("delete from ministries where id = $1", [uuid(params.get("id"))]);
});
