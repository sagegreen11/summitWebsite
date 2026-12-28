import { sqlOne } from "@/lib/db";
import { bad, guardAdmin } from "@/lib/guard";

function sniff(bytes: Buffer): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request, "content");
  if (admin instanceof Response) return admin;
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return bad("Choose a file to upload.");
  if (file.size > 8 * 1024 * 1024) return bad("Images must be 8 MB or smaller.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) return bad("Upload a PNG, JPG, or WebP image.");
  const row = await sqlOne<{ id: string }>(
    "insert into uploads (filename, mime, bytes) values ($1, $2, $3) returning id",
    [file.name.slice(0, 180), mime, bytes],
  );
  return Response.json({ url: `/api/files/${row?.id}` });
}
