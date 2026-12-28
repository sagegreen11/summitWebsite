import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminApp } from "@/components/AdminApp";
import { permissionsFor, readSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const session = await readSession();
  if (!session) redirect("/admin/login");
  return <AdminApp user={session} permissions={permissionsFor(session.role)} />;
}
