import { adminRoute, InputError, uuid } from "@/lib/adminApi";
import { sql } from "@/lib/db";

const table = (kind: unknown) => {
  if (kind === "prayer") return "prayer_requests";
  if (kind === "volunteer") return "volunteer_submissions";
  throw new InputError("Unknown submission type.");
};

export const GET = adminRoute("submissions", async () => {
  const [prayers, volunteers] = await Promise.all([
    sql("select * from prayer_requests order by created_at desc limit 500"),
    sql("select * from volunteer_submissions order by created_at desc limit 500"),
  ]);
  return { prayers, volunteers };
});

export const PUT = adminRoute("submissions", async ({ body }) => {
  const status = ["new", "reviewed", "archived"].includes(String(body.status)) ? String(body.status) : "reviewed";
  await sql(`update ${table(body.kind)} set status = $2 where id = $1`, [uuid(body.id), status]);
});

export const DELETE = adminRoute("submissions", async ({ params }) => {
  await sql(`delete from ${table(params.get("kind"))} where id = $1`, [uuid(params.get("id"))]);
});
