// Preserves the audio sermon archive that currently streams from FaithConnector.
//
//   node scripts/export-audio.mjs download <folder> [--limit N]
//   DATABASE_URL=... node scripts/export-audio.mjs relink <folder> <new-base-url>
import { createWriteStream } from "node:fs";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const [mode, folder, ...rest] = process.argv.slice(2);

function usage() {
  console.error("Usage:\n  node scripts/export-audio.mjs download <folder> [--limit N]\n  DATABASE_URL=... node scripts/export-audio.mjs relink <folder> <new-base-url>");
  process.exit(1);
}

function fileName(url) {
  const raw = decodeURIComponent(new URL(url).pathname.split("/").pop());
  const safe = raw.replace(/[^A-Za-z0-9._-]+/g, "_");
  return /\.(mp3|m4a|wav|aac|ogg)$/i.test(safe) ? safe : `${safe.split(".")[0]}.mp3`;
}

async function size(path) {
  return stat(path).then((s) => s.size, () => -1);
}

async function fetchFile(url, dest) {
  const head = await fetch(url, { method: "HEAD" });
  if (!head.ok) throw new Error(`HTTP ${head.status}`);
  const expected = Number(head.headers.get("content-length"));
  if (expected > 0 && (await size(dest)) === expected) return expected;
  const part = `${dest}.part`;
  const have = Math.max(0, await size(part));
  const res = await fetch(url, { headers: have ? { range: `bytes=${have}-` } : {} });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const append = have > 0 && res.status === 206;
  await pipeline(Readable.fromWeb(res.body), createWriteStream(part, { flags: append ? "a" : "w" }));
  const got = await size(part);
  if (expected > 0 && got !== expected) throw new Error(`incomplete download (${got} of ${expected} bytes)`);
  await rename(part, dest);
  return got;
}

async function download() {
  const limitAt = rest.indexOf("--limit");
  const limit = limitAt >= 0 ? Number(rest[limitAt + 1]) : Infinity;
  const sermons = JSON.parse(await readFile(new URL("../src/data/sermons.json", import.meta.url), "utf8"));
  await mkdir(folder, { recursive: true });

  const files = new Map();
  for (const s of sermons) if (!files.has(s.audio)) files.set(s.audio, fileName(s.audio));
  const queue = [...files.entries()].slice(0, limit);
  const done = new Map();
  const failed = [];
  let next = 0;
  async function worker() {
    while (next < queue.length) {
      const [url, name] = queue[next++];
      try {
        done.set(url, await fetchFile(url, join(folder, name)));
        console.log(`[${done.size}/${queue.length}] ${name}`);
      } catch (error) {
        failed.push(url);
        console.error(`failed ${url}: ${error.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));

  const manifest = sermons
    .filter((s) => done.has(s.audio))
    .map((s) => ({
      source_id: `faithconnector:${s.id}`,
      title: s.title,
      date: s.date,
      speaker: s.speaker,
      series: s.series,
      category: s.category,
      original_url: s.audio,
      file: files.get(s.audio),
      bytes: done.get(s.audio),
    }));
  await writeFile(join(folder, "manifest.json"), JSON.stringify(manifest, null, 2));
  const total = [...done.values()].reduce((a, b) => a + b, 0);
  console.log(`export-audio: ${done.size} files (${(total / 1e9).toFixed(2)} GB) in ${folder}`);
  if (failed.length) {
    console.error(`export-audio: ${failed.length} failed. Run the same command again to retry.`);
    process.exit(1);
  }
}

async function relink() {
  const url = process.env.DATABASE_URL?.trim();
  const base = rest[0]?.replace(/\/+$/, "");
  if (!url || !base || !/^https:\/\//.test(base)) usage();
  const manifest = JSON.parse(await readFile(join(folder, "manifest.json"), "utf8"));
  const sample = `${base}/${encodeURIComponent(manifest[0].file)}`;
  const check = await fetch(sample, { method: "HEAD" });
  if (!check.ok) throw new Error(`${sample} returned HTTP ${check.status}. Upload the files first.`);

  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  let changed = 0;
  try {
    await client.query("begin");
    for (const item of manifest) {
      const next = `${base}/${encodeURIComponent(item.file)}`;
      const result = await client.query(
        `update media_items set audio_url = $2,
           external_url = case when external_url = $3 or external_url = '' then $2 else external_url end
         where source_id = $1 and audio_url = $3`,
        [item.source_id, next, item.original_url],
      );
      changed += result.rowCount;
    }
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    await client.end();
  }
  console.log(`export-audio: relinked ${changed} recordings to ${base}`);
}

if (!folder) usage();
if (mode === "download") await download();
else if (mode === "relink") await relink();
else usage();
