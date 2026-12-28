import { adminRoute, int, link, required, uuid } from "@/lib/adminApi";
import { getOpportunities } from "@/lib/content";
import { sql, sqlOne } from "@/lib/db";
import { clean } from "@/lib/guard";

const parse = (body: Record<string, unknown>) => [
  required(body.title, "Title", 160),
  clean(body.description, 2000),
  link(body.image_url, "Image"),
  Boolean(body.published),
  int(body.sort_order),
];

export const GET = adminRoute("content", async () => ({ opportunities: await getOpportunities(false) }));

export const POST = adminRoute("content", async ({ body }) => ({
  opportunity: await sqlOne(
    "insert into serve_opportunities (title, description, image_url, published, sort_order) values ($1,$2,$3,$4,$5) returning id",
    parse(body),
  ),
}));

export const PUT = adminRoute("content", async ({ body }) => {
  await sql(
    "update serve_opportunities set title=$2, description=$3, image_url=$4, published=$5, sort_order=$6, updated_at=now() where id=$1",
    [uuid(body.id), ...parse(body)],
  );
});

export const DELETE = adminRoute("content", async ({ params }) => {
  await sql("delete from serve_opportunities where id = $1", [uuid(params.get("id"))]);
});
