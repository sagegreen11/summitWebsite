import { createBackup, isBackup, restoreBackup, storeSnapshot } from "@/lib/backup";
import { sql, sqlOne } from "@/lib/db";
import { bad, guardAdmin, isUuid, readJson } from "@/lib/guard";

export const dynamic = "force-dynamic";

function download(payload: unknown, name: string) {
  return new Response(JSON.stringify(payload), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
    },
  });
}

export async function GET(request: Request) {
  const admin = await guardAdmin(request, "backups");
  if (admin instanceof Response) return admin;
  const params = new URL(request.url).searchParams;
  if (params.get("download") === "current") {
    const backup = await createBackup({ uploads: true });
    return download(backup, `summit-backup-${backup.created_at.slice(0, 10)}.json`);
  }
  const id = params.get("id");
  if (id) {
    if (!isUuid(id)) return bad("Invalid backup.");
    const row = await sqlOne<{ payload: unknown }>("select payload from backups where id = $1", [id]);
    return row ? download(row.payload, `summit-snapshot-${id}.json`) : bad("Backup not found.", 404);
  }
  const backups = await sql("select id, created_at, created_by from backups order by created_at desc");
  return Response.json({ backups }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const admin = await guardAdmin(request, "backups");
  if (admin instanceof Response) return admin;
  const body = await readJson(request, 200_000_000);
  if (!body) return bad("Invalid request");
  if (body.action === "snapshot") {
    await storeSnapshot(admin.email);
    return Response.json({ ok: true });
  }
  if (body.action === "restore") {
    let payload: unknown = body.backup;
    if (typeof body.id === "string" && isUuid(body.id)) {
      payload = (await sqlOne<{ payload: unknown }>("select payload from backups where id = $1", [body.id]))?.payload;
    }
    if (!isBackup(payload)) return bad("That file is not a valid Summit Church backup.");
    await storeSnapshot(`${admin.email} (before restore)`);
    try {
      await restoreBackup(payload);
    } catch (error) {
      console.error("Restore failed", error);
      return bad("The backup could not be restored. Nothing was changed.");
    }
    return Response.json({ ok: true });
  }
  return bad("Unknown action.");
}
