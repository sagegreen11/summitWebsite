import { sqlOne } from "@/lib/db";
import { isUuid } from "@/lib/guard";
import { ensureReady } from "@/lib/ready";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return new Response("Not found", { status: 404 });
  await ensureReady();
  const row = await sqlOne<{ mime: string; bytes: Uint8Array }>("select mime, bytes from uploads where id = $1", [id]);
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "content-type": row.mime,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
