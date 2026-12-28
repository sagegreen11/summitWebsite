import { getEventsInRange } from "@/lib/content";
import { startOfKey } from "@/lib/events";

export const dynamic = "force-dynamic";

const KEY = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  if (!KEY.test(from) || !KEY.test(to)) return Response.json({ error: "Invalid date range" }, { status: 400 });
  const start = startOfKey(from);
  const end = startOfKey(to);
  const span = end.getTime() - start.getTime();
  if (!(span > 0) || span > 100 * 86_400_000) return Response.json({ error: "Invalid date range" }, { status: 400 });
  const events = (await getEventsInRange(start, end, true)).map((event) => ({ ...event, exceptions: undefined }));
  return Response.json({ events });
}
