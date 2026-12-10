// Builds Matinee's anime library from TMDB: Japanese animated series and films.
// Usage: needs TMDB_TOKEN=... or TMDB_API_KEY=... in .env, then:  npm run anime
// Output: data/anime.json (index for the question engine) and data/as/<id % 512>.json (details, bundled in 512 shards).
// Raw API responses are cached in data/.cache/a so an interrupted run resumes where it stopped.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data');
const CACHE = join(OUT, '.cache', 'a');
const SHARDS = join(OUT, 'as');
for (const d of [OUT, CACHE]) mkdirSync(d, { recursive: true });

const COUNTRIES = ['US', 'GB', 'IN', 'CA', 'AU', 'IE', 'NZ', 'DE', 'FR', 'ES', 'IT', 'NL', 'BR', 'MX', 'JP', 'KR', 'SG', 'ZA'];
const CONCURRENCY = 16;
// Films get ids offset by this, so they never collide with series ids.
export const FILM_OFFSET = 10_000_000;
// Keywords the anime question engine can ask about (matched by TMDB keyword name).
export const KEYWORDS = ['based on manga', 'based on light novel', 'based on video game', 'shounen', 'seinen', 'shoujo', 'josei', 'isekai', 'mecha',
  'slice of life', 'iyashikei', 'school', 'high school', 'school life', 'romance', 'romantic comedy', 'love triangle', 'comedy', 'parody', 'gag humor',
  'supernatural', 'magic', 'magical girl', 'demon', 'yokai', 'ghost', 'vampire', 'zombie', 'monster', 'horror', 'gore', 'psychological', 'psychological thriller',
  'mystery', 'detective', 'thriller', 'time travel', 'post-apocalyptic future', 'dystopia', 'cyberpunk', 'space', 'space opera', 'robot', 'giant robot',
  'artificial intelligence (a.i.)', 'martial arts', 'samurai', 'ninja', 'swordplay', 'tournament', 'superhero', 'super power', 'sports', 'volleyball', 'basketball',
  'baseball', 'soccer', 'boxing', 'music', 'idol', 'band', 'cooking', 'food', 'coming of age', 'friendship', 'family', 'war', 'military', 'revenge', 'historical',
  'fantasy world', 'dragon', 'reincarnation', 'video game', 'survival', 'tragedy', 'philosophy', 'surreal', 'cute girls doing cute things', 'workplace',
  'adventure', 'sword and sorcery', 'witch', 'spirit', 'japanese mythology', 'countryside', 'nature', 'flying', 'female protagonist',
  'japanese high school', 'romcom', 'high school romance', 'love polygon', 'dark fantasy', 'fantasy', 'urban fantasy', 'parallel world', 'magic school', 'suspense', 'conspiracy',
  'police', 'assassin', 'angst', 'philosophical', 'bukatsu', 'school club', 'competition', 'rivalry', 'battle', 'fight', 'fighting', 'combat', 'gunfight', 'youkai',
  'alien', 'cyborg', 'android', 'adventurer'];
// Shown on the site? These are left out of the library entirely.
const SKIP_KEYWORDS = new Set(['ecchi', 'hentai', 'erotic', 'softcore', 'pornography', 'fan service']);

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
if (!TOKEN && !KEY) { console.error('No TMDB credentials found. Add TMDB_TOKEN=... or TMDB_API_KEY=... to .env (see .env.example).'); process.exit(1); }

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(path, params = {}) {
  const url = new URL('https://api.themoviedb.org/3' + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (!TOKEN) url.searchParams.set('api_key', KEY);
  for (let attempt = 0; attempt < 6; attempt++) {
    let res;
    try { res = await fetch(url, { headers: TOKEN ? { Authorization: 'Bearer ' + TOKEN, accept: 'application/json' } : { accept: 'application/json' } }); }
    catch (e) { if (attempt === 5) console.error('Network error:', e.cause?.code || e.message); await sleep(1000 * (attempt + 1)); continue; }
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

// ---- 1. collect ids: every Japanese animated series and film with enough votes ----
const found = [];
for (const [kind, minVotes] of [['tv', 20], ['movie', 40]]) {
  const base = { with_genres: 16, with_original_language: 'ja', sort_by: 'vote_count.desc', include_adult: 'false', 'vote_count.gte': minVotes };
  const first = await api('/discover/' + kind, { ...base, page: 1 });
  const pages = Math.min(500, first?.total_pages || 1);
  const ids = new Set((first?.results || []).map(r => r.id));
  await pool(Array.from({ length: pages - 1 }, (_, i) => i + 2), CONCURRENCY, async p => { const r = await api('/discover/' + kind, { ...base, page: p }); for (const x of r?.results || []) ids.add(x.id); });
  console.log(`${ids.size} ${kind === 'tv' ? 'series' : 'films'} found.`);
  for (const id of ids) found.push({ kind, id });
}

// ---- 2. details ----
let done = 0;
const raw = [];
await pool(found, CONCURRENCY, async ({ kind, id }) => {
  const cp = join(CACHE, kind + id + '.json');
  let m;
  if (existsSync(cp)) m = JSON.parse(readFileSync(cp, 'utf8'));
  else {
    const append = kind === 'tv' ? 'keywords,watch/providers,content_ratings,aggregate_credits,images,external_ids' : 'keywords,watch/providers,release_dates,credits,images';
    m = await api(`/${kind}/${id}`, { append_to_response: append, include_image_language: 'en,null', language: 'en-US' });
    if (m) writeFileSync(cp, JSON.stringify(m));
  }
  if (m) raw.push({ kind, m });
  if (++done % 250 === 0) console.log(`  ${done} / ${found.length}`);
});

// ---- 3. shape output ----
// One genre list for series and films (TMDB uses different ids for TV and movies).
const GMAP = { 28: 10759, 12: 10759, 878: 10765, 14: 10765, 10752: 10768, 53: 9648, 10770: 0 };
const kwIndex = new Map(KEYWORDS.map((k, i) => [k, i]));
const providers = {}, items = [], shards = {}, kwCount = {};
for (const { kind, m } of raw) {
  const film = kind === 'movie';
  const date = film ? m.release_date : m.first_air_date;
  if (m.adult || !m.poster_path || !date) continue;
  const kwNames = (film ? m.keywords?.keywords : m.keywords?.results || []).map(k => k.name.toLowerCase());
  if (kwNames.some(k => SKIP_KEYWORDS.has(k))) continue;
  for (const k of kwNames) kwCount[k] = (kwCount[k] || 0) + 1;
  const eps = film ? 0 : m.number_of_episodes || 0;
  const runtime = film ? m.runtime || 0 : (m.episode_run_time || [])[0] || (m.last_episode_to_air?.runtime) || 24;
  if (film && runtime < 40) continue; // shorts
  let cert = '';
  if (film) { const us = (m.release_dates?.results || []).find(r => r.iso_3166_1 === 'US'); cert = (us?.release_dates || []).map(r => r.certification).find(Boolean) || ''; }
  else cert = (m.content_ratings?.results || []).find(r => r.iso_3166_1 === 'US')?.rating || '';
  const g = [...new Set((m.genres || []).map(x => GMAP[x.id] ?? x.id).filter(x => x && x !== 16))];
  const id = film ? FILM_OFFSET + m.id : m.id;
  const logos = (m.images?.logos || []).filter(l => l.iso_639_1 === 'en' || l.iso_639_1 == null).sort((a, b) => (b.iso_639_1 === 'en') - (a.iso_639_1 === 'en') || b.vote_average - a.vote_average);
  items.push({
    id, tm: m.id, f: film ? 1 : 0, t: film ? m.title : m.name, y: +date.slice(0, 4), r: runtime, e: eps,
    g, k: [...new Set(kwNames.map(k => kwIndex.get(k)).filter(v => v !== undefined))],
    va: Math.round((m.vote_average || 0) * 10) / 10, vc: m.vote_count || 0, p: m.poster_path, c: cert,
    on: !film && /returning|production/i.test(m.status || '') ? 1 : 0
  });
  const wp = {};
  for (const cc of COUNTRIES) {
    const e = m['watch/providers']?.results?.[cc];
    if (!e) continue;
    const pick = arr => (arr || []).sort((a, b) => a.display_priority - b.display_priority).slice(0, 6).map(x => { providers[x.provider_id] = [x.provider_name, x.logo_path]; return x.provider_id; });
    wp[cc] = { f: pick(e.flatrate), a: pick(e.ads).concat(pick(e.free)), r: pick(e.rent), b: pick(e.buy) };
  }
  const crew = film ? (m.credits?.crew || []).filter(c => c.job === 'Director').map(c => c.name) : (m.created_by || []).map(c => c.name);
  const cast = film ? (m.credits?.cast || []).slice(0, 6).map(c => c.name) : (m.aggregate_credits?.cast || []).slice(0, 6).map(c => c.name);
  const orig = film ? m.original_title : m.original_name, title = film ? m.title : m.name;
  (shards[id % 512] ||= {})[id] = {
    o: m.overview || '', tg: m.tagline || '', b: m.backdrop_path || '', lg: logos[0]?.file_path || '',
    dir: crew.slice(0, 3), cast, st: (m.production_companies || []).slice(0, 2).map(c => c.name),
    ns: film ? 0 : m.number_of_seasons || 0,
    imdb: (film ? m.imdb_id : m.external_ids?.imdb_id) || '', ot: orig !== title ? orig : '', wp
  };
}
items.sort((a, b) => b.vc - a.vc);
rmSync(SHARDS, { recursive: true, force: true }); mkdirSync(SHARDS, { recursive: true });
for (let k = 0; k < 512; k++) writeFileSync(join(SHARDS, k + '.json'), JSON.stringify(shards[k] || {}));
writeFileSync(join(OUT, 'anime.json'), JSON.stringify({ built: new Date().toISOString().slice(0, 10), keywords: KEYWORDS, providers, items }));
const used = KEYWORDS.map(k => [k, kwCount[k] || 0]);
console.log('Keyword coverage:', used.map(([k, n]) => `${k}:${n}`).join(', '));
console.log('Most common keywords not in the list:', Object.entries(kwCount).filter(([k]) => !kwIndex.has(k)).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, n]) => `${k}:${n}`).join(', '));
console.log(`Done: ${items.length} titles (${items.filter(x => !x.f).length} series, ${items.filter(x => x.f).length} films) written to data/anime.json, details in data/as/.`);
