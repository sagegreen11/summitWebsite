import { createSessionCookie, SESSION_COOKIE, sessionCookieOptions, verifyLogin } from "@/lib/auth";
import { clean, rateLimit } from "@/lib/guard";

export async function POST(request: Request) {
  if (!rateLimit(request, "login", 10, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = clean(body?.email, 200);
  const password = String(body?.password ?? "");
  const admin = await verifyLogin(email, password);
  if (!admin) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }
  const token = await createSessionCookie(admin);
  const response = Response.json({ ok: true, email: admin.email, role: admin.role });
  response.headers.append(
    "set-cookie",
    `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionCookieOptions().maxAge}${
      process.env.NODE_ENV === "production" ? "; Secure" : ""
    }`,
  );
  return response;
}
