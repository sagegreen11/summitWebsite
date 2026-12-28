import { sql } from "@/lib/db";
import { bad, clean } from "@/lib/guard";
import { notifyStaff } from "@/lib/notify";
import { screenSubmission } from "@/lib/spam";

export async function POST(request: Request) {
  const check = await screenSubmission(request, "volunteer");
  if ("response" in check) return check.response;
  const { body } = check;
  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Name and a valid email are required.");
  await sql("insert into volunteer_submissions (name, email, phone, interest, message) values ($1, $2, $3, $4, $5)", [
    name,
    email,
    clean(body.phone, 40),
    clean(body.interest, 200),
    clean(body.message, 4000),
  ]);
  await notifyStaff("New volunteer interest", `${name} submitted a volunteer interest form.`).catch(() => undefined);
  return Response.json({ ok: true });
}
