import { sql } from "@/lib/db";
import { bad, clean } from "@/lib/guard";
import { notifyStaff } from "@/lib/notify";
import { screenSubmission } from "@/lib/spam";

export async function POST(request: Request) {
  const check = await screenSubmission(request, "prayer");
  if ("response" in check) return check.response;
  const { body } = check;
  const requestText = clean(body.request, 4000);
  if (requestText.length < 8) return bad("Please share a prayer request.");
  await sql("insert into prayer_requests (name, contact, request, share_consent) values ($1, $2, $3, $4)", [
    clean(body.name, 120),
    clean(body.contact, 200),
    requestText,
    body.share_consent === "yes" || body.share_consent === true,
  ]);
  await notifyStaff("New prayer request", "A prayer request was submitted on the church website.").catch(() => undefined);
  return Response.json({ ok: true });
}
