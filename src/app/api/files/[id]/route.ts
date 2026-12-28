import { sqlOne } from "@/lib/db";
import { ensureReady } from "@/lib/ready";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return new Response("Not found", { status: 404 });
  }
  await ensureReady();
  const row = await sqlOne<{ mime: string; bytes: Buffer | Uint8Array; filename: string }>(
    "select mime, bytes, filename from uploads where id = $1",
    [id],
  );
  if (!row) return new Response("Not found", { status: 404 });
  const bytes = row.bytes instanceof Uint8Array ? row.bytes : new Uint8Array(row.bytes);
  return new Response(Buffer.from(bytes), {
    headers: {
      "content-type": row.mime,
      "cache-control": "public, max-age=31536000, immutable",
      "content-disposition": `inline; filename="${row.filename.replace(/"/g, "")}"`,
    },
  });
}
