import { sql } from "@/lib/db";
import { clean, rateLimit } from "@/lib/guard";
import { notifyStaff } from "@/lib/notify";
import { ensureReady } from "@/lib/ready";

export async function POST(request: Request) {
  if (!rateLimit(request, "volunteer")) {
    return Response.json({ error: "Please wait before sending another form." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (clean(body.company, 80)) return Response.json({ ok: true });
  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  if (!name || !email.includes("@")) {
    return Response.json({ error: "Name and a valid email are required." }, { status: 400 });
  }
  await ensureReady();
  await sql(
    `insert into volunteer_submissions (name, email, phone, interest, message)
     values ($1, $2, $3, $4, $5)`,
    [name, email, clean(body.phone, 40), clean(body.interest, 200), clean(body.message, 4000)],
  );
  await notifyStaff(
    "New volunteer interest",
    `${name} submitted a volunteer interest form.`,
  ).catch(() => undefined);
  return Response.json({ ok: true });
}
