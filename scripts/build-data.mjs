// Builds Matinee's film library from TMDB.
// Usage: put TMDB_TOKEN=... (API Read Access Token) or TMDB_API_KEY=... in .env, then run:  npm run data
// Output: data/movies.json (index used by the question engine) and data/d/<id>.json (details per film).
// Raw API responses are cached in data/.cache so an interrupted run resumes where it stopped.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data');
const CACHE = join(OUT, '.cache');
const DETAIL = join(OUT, 'd');
for (const d of [OUT, CACHE, DETAIL]) mkdirSync(d, { recursive: true });

// ---- settings ----
const MAIN_PAGES = +(process.env.PAGES || 300);          // 20 films per page, most-voted first
const MIN_VOTES = 300;
const EXTRA_LANGS = ['hi', 'ta', 'te', 'ml', 'ko', 'ja', 'fr', 'es', 'it', 'de', 'zh', 'cn', 'da', 'sv', 'pt', 'fa', 'tr'];
const EXTRA_PAGES = 5;
const COUNTRIES = ['US', 'GB', 'IN', 'CA', 'AU', 'IE', 'NZ', 'DE', 'FR', 'ES', 'IT', 'NL', 'BR', 'MX', 'JP', 'KR', 'SG', 'ZA'];
const CONCURRENCY = 16;
// Keywords the question engine can ask about (matched by TMDB keyword name).
export const KEYWORDS = ['based on true story', 'biography', 'based on novel or book', 'twist ending', 'plot twist', 'time travel',
  'outer space', 'spacecraft', 'astronaut', 'space travel', 'superhero', 'based on comic', 'dystopia', 'post-apocalyptic future',
  'heist', 'bank robbery', 'coming of age', 'high school', 'sports', 'boxing', 'artificial intelligence (a.i.)', 'robot', 'revenge',
  'zombie', 'vampire', 'monster', 'serial killer', 'road trip', 'christmas', 'musical', 'female protagonist', 'dog', 'friendship',
  'anime', 'martial arts', 'dinosaur', 'alien', 'magic', 'survival', 'dark comedy', 'romantic comedy', 'satire', 'world war ii',
  'small town', 'new york city', 'detective', 'psychological thriller', 'family relationships', 'father son relationship',
  'mother daughter relationship', 'feel-good', 'mockumentary', 'parody', 'spy', 'gangster', 'courtroom', 'prison', 'haunted house',
  'supernatural', 'witch', 'pirate', 'cult film', 'surrealism', 'love triangle', 'wedding', 'cooking', 'music band', 'dance'];

// ---- auth ----
function loadEnv() {
  const p = join(ROOT, '.env');
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*"?([^"#]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
loadEnv();
const TOKEN = process.env.TMDB_TOKEN, KEY = process.env.TMDB_API_KEY;
if (!TOKEN && !KEY) {
  console.error('No TMDB credentials found. Add TMDB_TOKEN=... or TMDB_API_KEY=... to .env (see .env.example).');
  process.exit(1);
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(path, params = {}) {
  const url = new URL('https://api.themoviedb.org/3' + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (!TOKEN) url.searchParams.set('api_key', KEY);
  for (let attempt = 0; attempt < 6; attempt++) {
    let res;
    try {
      res = await fetch(url, { headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN, accept: 'application/json' } : { accept: 'application/json' } });
    } catch (e) { await sleep(1000 * (attempt + 1)); continue; }
    if (res.status === 429) { await sleep((+res.headers.get('retry-after') || 2) * 1000); continue; }
    if (res.status === 401) { console.error('TMDB rejected the credentials (401). Check the value in .env.'); process.exit(1); }
    if (res.status === 404) return null;
    if (!res.ok) { await sleep(800 * (attempt + 1)); continue; }
    return res.json();
  }
  throw new Error('TMDB request kept failing: ' + path);
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } }));
}

// ---- 1. collect ids ----
const ids = new Set();
const pages = [];
for (let p = 1; p <= MAIN_PAGES; p++) pages.push({ p, lang: null });
for (const lang of EXTRA_LANGS) for (let p = 1; p <= EXTRA_PAGES; p++) pages.push({ p, lang });
console.log(`Collecting films from ${pages.length} discover pages…`);
await pool(pages, CONCURRENCY, async ({ p, lang }) => {
  const params = { sort_by: 'vote_count.desc', include_adult: 'false', include_video: 'false', page: p, 'vote_count.gte': lang ? 80 : MIN_VOTES };
  if (lang) params.with_original_language = lang;
  const r = await api('/discover/movie', params);
  for (const m of r?.results || []) ids.add(m.id);
});
console.log(`${ids.size} unique films found. Fetching details…`);

// ---- 2. details ----
const list = [...ids];
let done = 0;
const raw = new Map();
await pool(list, CONCURRENCY, async id => {
  const cp = join(CACHE, id + '.json');
  let m;
  if (existsSync(cp)) m = JSON.parse(readFileSync(cp, 'utf8'));
  else {
    m = await api('/movie/' + id, { append_to_response: 'keywords,watch/providers,release_dates,credits,images', include_image_language: 'en,null', language: 'en-US' });
    if (m) writeFileSync(cp, JSON.stringify(m));
  }
  if (m) raw.set(id, m);
  if (++done % 250 === 0) console.log(`  ${done} / ${list.length}`);
});

// ---- 3. shape output ----
const kwIndex = new Map(KEYWORDS.map((k, i) => [k, i]));
const providers = {};
const movies = [];
for (const m of raw.values()) {
  if (m.adult || !m.poster_path || !m.release_date || (m.runtime || 0) < 40) continue;
  const us = (m.release_dates?.results || []).find(r => r.iso_3166_1 === 'US');
  const cert = (us?.release_dates || []).map(r => r.certification).find(Boolean) || '';
  const kws = [...new Set((m.keywords?.keywords || []).map(k => kwIndex.get(k.name.toLowerCase())).filter(v => v !== undefined))];
  const logos = (m.images?.logos || []).filter(l => l.iso_639_1 === 'en' || l.iso_639_1 == null).sort((a, b) => (b.iso_639_1 === 'en') - (a.iso_639_1 === 'en') || b.vote_average - a.vote_average);
  movies.push({
    id: m.id, t: m.title, y: +m.release_date.slice(0, 4), r: m.runtime || 0,
    g: (m.genres || []).map(g => g.id), k: kws, l: m.original_language,
    va: Math.round((m.vote_average || 0) * 10) / 10, vc: m.vote_count || 0, p: m.poster_path,
    c: cert, s: m.belongs_to_collection ? 1 : 0
  });
  const wp = {};
  for (const cc of COUNTRIES) {
    const e = m['watch/providers']?.results?.[cc];
    if (!e) continue;
    const pick = arr => (arr || []).sort((a, b) => a.display_priority - b.display_priority).slice(0, 6).map(x => { providers[x.provider_id] = [x.provider_name, x.logo_path]; return x.provider_id; });
    wp[cc] = { f: pick(e.flatrate), a: pick(e.ads).concat(pick(e.free)), r: pick(e.rent), b: pick(e.buy) };
  }
  const crew = m.credits?.crew || [];
  writeFileSync(join(DETAIL, m.id + '.json'), JSON.stringify({
    o: m.overview || '', tg: m.tagline || '', b: m.backdrop_path || '', lg: logos[0]?.file_path || '',
    dir: crew.filter(c => c.job === 'Director').map(c => c.name).slice(0, 3),
    cast: (m.credits?.cast || []).slice(0, 6).map(c => c.name),
    imdb: m.imdb_id || '', ot: m.original_title !== m.title ? m.original_title : '', wp
  }));
}
movies.sort((a, b) => b.vc - a.vc);
writeFileSync(join(OUT, 'movies.json'), JSON.stringify({ built: new Date().toISOString().slice(0, 10), keywords: KEYWORDS, providers, movies }));
console.log(`Done: ${movies.length} films written to data/movies.json, details in data/d/.`);
