// Bundles data/d/<id>.json (one file per film) into data/s/<id % 512>.json, so a deploy uploads ~520 files instead of ~6,850.
// Run after build-data.mjs (npm run data does both).
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SHARDS = 512;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(ROOT, 'data', 'd'), out = join(ROOT, 'data', 's');
const files = (await readdir(src)).filter(f => /^\d+\.json$/.test(f));
const shards = Array.from({ length: SHARDS }, () => ({}));
for (const f of files) { const id = parseInt(f, 10); shards[id % SHARDS][id] = JSON.parse(await readFile(join(src, f), 'utf8')); }
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true });
await Promise.all(shards.map((s, k) => writeFile(join(out, `${k}.json`), JSON.stringify(s))));
console.log(`Bundled ${files.length} film details into ${SHARDS} files in data/s/.`);
