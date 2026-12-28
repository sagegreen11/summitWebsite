import { sqlOne } from "@/lib/db";
import { guardAdmin } from "@/lib/guard";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const admin = await guardAdmin(request);
  if (admin instanceof Response) return admin;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a file to upload." }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return Response.json({ error: "Upload a PNG, JPG, or WebP image." }, { status: 400 });
  }
  if (file.size > 8 * 1024 * 1024) {
    return Response.json({ error: "Images must be 8 MB or smaller." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const row = await sqlOne<{ id: string }>(
    "insert into uploads (filename, mime, bytes) values ($1, $2, $3) returning id",
    [file.name.slice(0, 180), file.type, bytes],
  );
  return Response.json({ url: `/api/files/${row?.id}` });
}
