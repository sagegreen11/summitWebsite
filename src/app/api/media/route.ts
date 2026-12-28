import { searchMedia } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const result = await searchMedia({
    q: p.get("q") ?? "",
    kind: p.get("kind") ?? "",
    series: p.get("series") ?? "",
    speaker: p.get("speaker") ?? "",
    page: Number(p.get("page") ?? 1) || 1,
  });
  return Response.json(result);
}
