import { adminRoute, InputError, link, required, uuid } from "@/lib/adminApi";
import { getEventRows } from "@/lib/content";
import { sql, sqlOne } from "@/lib/db";
import { dayKey, parseChurchInput, RECURRENCES } from "@/lib/events";
import { clean, isoDate } from "@/lib/guard";
import { canvaEmbedUrl } from "@/lib/links";

function parseEvent(body: Record<string, unknown>) {
  const title = required(body.title, "Title");
  const starts = parseChurchInput(clean(body.starts_at, 40));
  if (!starts) throw new InputError("A valid start date and time is required.");
  const endsRaw = clean(body.ends_at, 40);
  const ends = endsRaw ? parseChurchInput(endsRaw) : null;
  if (endsRaw && !ends) throw new InputError("Enter a valid end date and time.");
  if (ends && ends <= starts) throw new InputError("The end time must be after the start time.");
  const canvaRaw = clean(body.canva_url, 4000);
  const canva = canvaRaw ? canvaEmbedUrl(canvaRaw) : "";
  if (canva === null) {
    throw new InputError("Paste a Canva design link such as https://www.canva.com/design/…/view, or the Canva embed code.");
  }
  const recurrence = (RECURRENCES as readonly string[]).includes(String(body.recurrence)) ? String(body.recurrence) : "none";
  const until = recurrence === "none" ? null : isoDate(body.recurrence_until);
  if (until && until < dayKey(starts)) throw new InputError("The repeat end date must be on or after the start date.");
  return [
    title,
    clean(body.description, 8000),
    clean(body.location, 300),
    starts.toISOString(),
    ends?.toISOString() ?? null,
    Boolean(body.all_day),
    link(body.registration_url, "Registration link", { allowMail: true }),
    link(body.flyer_url, "Flyer"),
    canva,
    body.published !== false,
    recurrence,
    until,
  ];
}

export const GET = adminRoute("content", async () => ({ events: (await getEventRows(false)).reverse() }));

export const POST = adminRoute("content", async ({ body }) => {
  const row = await sqlOne(
    `insert into events (title, description, location, starts_at, ends_at, all_day, registration_url, flyer_url, canva_url, published, recurrence, recurrence_until)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    parseEvent(body),
  );
  return { event: row };
});

export const PUT = adminRoute("content", async ({ body }) => {
  const id = uuid(body.id);
  if (body.action === "skip" || body.action === "restore") {
    const day = isoDate(body.day);
    if (!day) throw new InputError("Choose a date.");
    if (body.action === "skip") {
      await sql("insert into event_exceptions (event_id, occurs_on) values ($1, $2) on conflict do nothing", [id, day]);
    } else {
      await sql("delete from event_exceptions where event_id = $1 and occurs_on = $2", [id, day]);
    }
    return;
  }
  if (body.action === "publish") {
    await sql("update events set published = $2, updated_at = now() where id = $1", [id, Boolean(body.published)]);
    return;
  }
  await sql(
    `update events set title=$2, description=$3, location=$4, starts_at=$5, ends_at=$6, all_day=$7,
      registration_url=$8, flyer_url=$9, canva_url=$10, published=$11, recurrence=$12, recurrence_until=$13, updated_at=now()
     where id=$1`,
    [id, ...parseEvent(body)],
  );
});

export const DELETE = adminRoute("content", async ({ params }) => {
  await sql("delete from events where id = $1", [uuid(params.get("id"))]);
});
