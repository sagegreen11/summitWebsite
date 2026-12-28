// Usage:
//   DATABASE_URL=... node scripts/backup.mjs export backup.json
//   DATABASE_URL=... node scripts/backup.mjs restore backup.json
import { readFile, writeFile } from "node:fs/promises";
import pg from "pg";

const TABLES = [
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
];

const [mode, file] = process.argv.slice(2);
const url = process.env.DATABASE_URL?.trim();
if (!url || !file || !["export", "restore"].includes(mode)) {
  console.error("Usage: DATABASE_URL=... node scripts/backup.mjs <export|restore> <file.json>");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  if (mode === "export") {
    const tables = {};
    for (const name of ["uploads", ...TABLES]) {
      const { rows } = await client.query(`select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) as rows from ${name} t`);
      tables[name] = rows[0].rows;
    }
    const backup = { format: "summit-church-backup", version: 1, created_at: new Date().toISOString(), tables };
    await writeFile(file, JSON.stringify(backup), { mode: 0o600 });
    console.log(`backup: wrote ${file}`);
  } else {
    const backup = JSON.parse(await readFile(file, "utf8"));
    if (backup.format !== "summit-church-backup" || !TABLES.every((t) => Array.isArray(backup.tables?.[t]))) {
      throw new Error("Not a valid Summit Church backup.");
    }
    await client.query("begin");
    try {
      if (Array.isArray(backup.tables.uploads)) {
        await client.query(
          "insert into uploads select * from jsonb_populate_recordset(null::uploads, $1::jsonb) on conflict (id) do nothing",
          [JSON.stringify(backup.tables.uploads)],
        );
      }
      for (const name of [...TABLES].reverse()) await client.query(`delete from ${name}`);
      for (const name of TABLES) {
        const rows = name === "gallery_photos"
          ? backup.tables[name].map((row) => ({ ...row, alt_text: typeof row.alt_text === "string" ? row.alt_text : "" }))
          : backup.tables[name];
        await client.query(`insert into ${name} select * from jsonb_populate_recordset(null::${name}, $1::jsonb)`, [
          JSON.stringify(rows),
        ]);
      }
      await client.query("commit");
      console.log(`backup: restored ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
} finally {
  await client.end();
}
