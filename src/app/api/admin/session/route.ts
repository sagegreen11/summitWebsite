import { permissionsFor, readSession } from "@/lib/auth";

export async function GET() {
  const session = await readSession();
  if (!session) return Response.json({ authenticated: false }, { status: 401 });
  return Response.json({ authenticated: true, email: session.email, role: session.role, permissions: permissionsFor(session.role) });
}
