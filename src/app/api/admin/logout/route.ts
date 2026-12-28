import { assertSameOrigin, sessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  const response = Response.json({ ok: true });
  response.headers.append("set-cookie", sessionCookie("", 0));
  return response;
}
