import { adminRoute, required } from "@/lib/adminApi";
import { sql } from "@/lib/db";

export const GET = adminRoute("content", async () => ({
  notes: await sql("select key, title, body, resolved from admin_notes order by resolved, title"),
}));

export const PUT = adminRoute("content", async ({ body }) => {
  await sql("update admin_notes set resolved = $2, updated_at = now() where key = $1", [required(body.key, "Note"), Boolean(body.resolved)]);
});
