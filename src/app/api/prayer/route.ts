import { sql } from "@/lib/db";
import { clean, rateLimit } from "@/lib/guard";
import { notifyStaff } from "@/lib/notify";
import { ensureReady } from "@/lib/ready";

export async function POST(request: Request) {
  if (!rateLimit(request, "prayer")) {
    return Response.json({ error: "Please wait before sending another request." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (clean(body.company, 80)) return Response.json({ ok: true });
  const requestText = clean(body.request, 4000);
  if (requestText.length < 8) {
    return Response.json({ error: "Please share a prayer request." }, { status: 400 });
  }
  await ensureReady();
  await sql(
    `insert into prayer_requests (name, contact, request, share_consent)
     values ($1, $2, $3, $4)`,
    [
      clean(body.name, 120),
      clean(body.contact, 200),
      requestText,
      body.share_consent === "yes" || body.share_consent === true,
    ],
  );
  await notifyStaff("New prayer request", "A prayer request was submitted on the church website.").catch(
    () => undefined,
  );
  return Response.json({ ok: true });
}
