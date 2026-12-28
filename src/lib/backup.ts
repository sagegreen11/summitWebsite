import { sql, sqlOne, transaction } from "./db";

export const BACKUP_TABLES = [
  "site_content",
  "admin_notes",
  "ministries",
  "events",
  "event_exceptions",
  "galleries",
  "gallery_photos",
  "media_items",
  "serve_opportunities",
  "prayer_requests",
  "volunteer_submissions",
] as const;

export type Backup = {
  format: "summit-church-backup";
  version: 1;
  created_at: string;
  tables: Record<string, Record<string, unknown>[]>;
};

export async function createBackup({ uploads = false } = {}): Promise<Backup> {
  const names: string[] = uploads ? ["uploads", ...BACKUP_TABLES] : [...BACKUP_TABLES];
  const tables: Backup["tables"] = {};
  for (const name of names) {
    const row = await sqlOne<{ rows: Record<string, unknown>[] }>(
      `select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) as rows from ${name} t`,
    );
    tables[name] = row?.rows ?? [];
  }
  return { format: "summit-church-backup", version: 1, created_at: new Date().toISOString(), tables };
}

export function isBackup(value: unknown): value is Backup {
  const b = value as Backup | null;
  return Boolean(
    b && b.format === "summit-church-backup" && b.version === 1 && b.tables &&
      BACKUP_TABLES.every((t) => Array.isArray(b.tables[t])),
  );
}

export async function restoreBackup(backup: Backup) {
  await transaction(async (query) => {
    if (Array.isArray(backup.tables.uploads)) {
      await query(
        "insert into uploads select * from jsonb_populate_recordset(null::uploads, $1::jsonb) on conflict (id) do nothing",
        [JSON.stringify(backup.tables.uploads)],
      );
    }
    for (const name of [...BACKUP_TABLES].reverse()) await query(`delete from ${name}`);
    for (const name of BACKUP_TABLES) {
      const rows = name === "gallery_photos"
        ? backup.tables[name].map((row) => ({ ...row, alt_text: typeof row.alt_text === "string" ? row.alt_text : "" }))
        : backup.tables[name];
      await query(`insert into ${name} select * from jsonb_populate_recordset(null::${name}, $1::jsonb)`, [
        JSON.stringify(rows),
      ]);
    }
  });
}

export async function storeSnapshot(createdBy: string) {
  const payload = await createBackup();
  await sql("insert into backups (created_by, payload) values ($1, $2::jsonb)", [createdBy, JSON.stringify(payload)]);
  await sql("delete from backups where id not in (select id from backups order by created_at desc limit 14)");
}

/** Keeps a rolling set of daily snapshots without needing a scheduler. */
export async function snapshotIfStale() {
  const recent = await sqlOne("select id from backups where created_at > now() - interval '1 day' limit 1");
  if (!recent) await storeSnapshot("system");
}
