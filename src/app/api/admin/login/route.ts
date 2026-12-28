import { assertSameOrigin, createSessionCookie, sessionConfigured, sessionCookie, verifyLogin } from "@/lib/auth";
import { bad, clean, clientKey, rateLimit, readJson } from "@/lib/guard";

export async function POST(request: Request) {
  const originError = assertSameOrigin(request);
  if (originError) return originError;
  if (!(await sessionConfigured())) {
    console.error("Admin login disabled: SESSION_SECRET is missing or shorter than 32 characters.");
    return bad("Administrator sign-in is not configured on this site.", 503);
  }
  const body = await readJson(request, 4_000);
  const email = clean(body?.email, 200).toLowerCase();
  const password = String(body?.password ?? "").slice(0, 200);
  const [ipOk, emailOk] = await Promise.all([
    rateLimit(`login:${clientKey(request)}`, 10, 900),
    rateLimit(`login-email:${email}`, 10, 900),
  ]);
  if (!ipOk || !emailOk) return bad("Too many attempts. Try again later.", 429);
  const admin = await verifyLogin(email, password);
  if (!admin) return bad("Email or password is incorrect.", 401);
  const response = Response.json({ ok: true, email: admin.email, role: admin.role });
  response.headers.append("set-cookie", sessionCookie(await createSessionCookie(admin)));
  return response;
}
