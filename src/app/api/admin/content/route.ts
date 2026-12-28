import { adminRoute, InputError, link } from "@/lib/adminApi";
import { sql } from "@/lib/db";
import { CONTENT_KEYS, IMAGE_SLOTS } from "@/lib/fields";
import { clean } from "@/lib/guard";

const imageKeys = new Set(IMAGE_SLOTS.map((s) => s.key));

export const GET = adminRoute("content", async () => {
  const rows = await sql<{ key: string; value: string }>("select key, value from site_content order by key");
  return { content: Object.fromEntries(rows.filter((r) => CONTENT_KEYS.has(r.key)).map((r) => [r.key, r.value])) };
});

export const PUT = adminRoute("content", async ({ body }) => {
  const values = body.values && typeof body.values === "object" ? (body.values as Record<string, unknown>) : { [clean(body.key, 80)]: body.value };
  const updates = Object.entries(values).map(([key, value]) => {
    if (!CONTENT_KEYS.has(key)) throw new InputError("Unknown content field.");
    return [key, imageKeys.has(key) ? link(value, "Image") : clean(value, 20000)] as const;
  });
  for (const [key, value] of updates) {
    await sql(
      `insert into site_content (key, value, updated_at) values ($1, $2, now())
       on conflict (key) do update set value = excluded.value, updated_at = now()`,
      [key, value],
    );
  }
});
