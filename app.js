import { Oracle, drawQuestions, QUESTIONS, PHRASE } from './oracle.js';
import { AnimeOracle, drawAnimeQuestions, ANIME_QUESTIONS, A_PHRASE, A_GENRES } from './anime-oracle.js';
import { Lumen, WARDROBES } from './lumen.js';
import { sfx } from './sound.js';

const IMG = 'https://image.tmdb.org/t/p/';
const GENRES = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Science fiction', 10770: 'TV movie', 53: 'Thriller', 10752: 'War', 37: 'Western' };
const COUNTRIES = [['US', 'United States'], ['GB', 'United Kingdom'], ['IN', 'India'], ['CA', 'Canada'], ['AU', 'Australia'], ['IE', 'Ireland'], ['NZ', 'New Zealand'], ['DE', 'Germany'], ['FR', 'France'], ['ES', 'Spain'], ['IT', 'Italy'], ['NL', 'Netherlands'], ['BR', 'Brazil'], ['MX', 'Mexico'], ['JP', 'Japan'], ['KR', 'South Korea'], ['SG', 'Singapore'], ['ZA', 'South Africa']];
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n.toLocaleString('en-US');
const rt = m => m ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min' : '';
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const wait = ms => new Promise(r => setTimeout(r, ms));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Two libraries share the site: movies, hosted by Lumen the peacock, and anime, hosted by Kiko the fox.
// Each keeps its own seen list, recent picks, question history and wardrobe. Anime routes start with #a/.
const MODES = {
  movies: { kind: 'peacock', host: 'Lumen', data: 'data/movies.json', shards: 'data/s/', pre: '', key: 'matinee-', one: 'film', many: 'films', minVotes: 500,
    tmdb: m => `movie/${m.id}`, byHour: h => h >= 5 && h < 12 ? 'chai' : h >= 21 || h < 5 ? 'mystic' : 'classic',
    fit: { dark: 'mystic', fear: 'mystic', mind: 'mystic', heart: 'flute', music: 'flute', wonder: 'flute', old: 'flute', laugh: 'chai', light: 'chai', brief: 'chai', adrenaline: 'classic', epic: 'classic', popular: 'classic' } },
  anime: { kind: 'fox', host: 'Kiko', data: 'data/anime.json', shards: 'data/as/', pre: 'a/', key: 'matinee-anime-', one: 'title', many: 'titles', minVotes: 150,
    tmdb: m => `${m.f ? 'movie' : 'tv'}/${m.tm}`, byHour: h => h >= 5 && h < 12 ? 'school' : h >= 21 || h < 5 ? 'night' : h >= 17 ? 'ramen' : 'shrine',
    fit: { dark: 'night', fear: 'night', mind: 'night', heart: 'shrine', wonder: 'shrine', old: 'shrine', adrenaline: 'shrine', epic: 'shrine', mecha: 'shrine', popular: 'shrine', music: 'school', sport: 'school', life: 'school', laugh: 'ramen', light: 'ramen', brief: 'ramen', film: 'ramen' } }
};
let mode = '', MODE = MODES.movies, here = '';
const R = r => '#' + MODE.pre + r; // a link inside the current mode
const libs = {};
let DATA, M = [], byId = new Map(), ORC, seen = new Set(), saved = new Set(), recent = [], qhist = [], details = new Map(), shardLoads = new Map();
const visits = store.get('matinee-visits', 0) + 1; store.set('matinee-visits', visits);
let cc = store.get('matinee-cc', null) || (() => { const r = (navigator.language.split('-')[1] || '').toUpperCase(); return COUNTRIES.some(c => c[0] === r) ? r : 'US'; })();
// Lumen's wardrobe: 'auto' dresses for the time of day and changes mid-game to suit your answers; anything else is your pick.
let wardrobe = 'auto', outfit = 'classic';
const WR = () => WARDROBES[MODE.kind];
const byHour = () => MODE.byHour(new Date().getHours());
let stageLm = null, stageSay = null, chatted = false;
const closet = () => `<div class="wardrobe" role="group" aria-label="${MODE.host}’s outfit">${Object.entries(WR()).map(([k, o]) => `<button type="button" data-wear="${k}" aria-pressed="${k === outfit}" title="${o.name}${wardrobe === k ? ' (tap again for auto)' : ''}"><span aria-hidden="true">${o.icon}</span></button>`).join('')}</div>`;
function dress(name, line) {
  outfit = name;
  document.querySelectorAll('[data-wear]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.wear === name); b.title = WR()[b.dataset.wear].name + (wardrobe === b.dataset.wear ? ' (tap again for auto)' : ''); });
  if (stageLm?.svg.isConnected) { stageLm.wear(name); if (line) setTimeout(() => stageSay?.(line), reduced ? 0 : 450); }
}
let lib = {};

const poster = (m, size = 'w342') => m.p ? `<img src="${IMG}${size}${esc(m.p)}" alt="" loading="lazy" decoding="async">` : `<div class="ph">${esc(m.t)}</div>`;
const saveSeen = () => { store.set(MODE.key + 'seen', [...seen]); store.set(MODE.key + 'saved', [...saved]); const n = $('#seen-n'); n.textContent = saved.size; n.hidden = !saved.size; };
const saveLib = () => { const { q, g, dec, type, len, sort, hide } = lib; store.set(MODE.key + 'lib', { q, g, dec, type, len, sort, hide }); };
// A little message at the bottom of the screen, with an optional Undo.
let toastT = 0;
function toast(text, undo) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(text)}</span>${undo ? '<button type="button" id="undo">Undo</button>' : ''}`;
  el.onclick = ev => { if (ev.target.id === 'undo') { undo(); el.classList.remove('show'); } };
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), undo ? 5500 : 2600);
}
const heart = m => `<button class="heart" type="button" data-save="${m.id}" aria-pressed="${saved.has(m.id)}" aria-label="${saved.has(m.id) ? 'Remove from watchlist' : 'Save to watchlist'}" title="${saved.has(m.id) ? 'On your watchlist' : 'Save for later'}">${saved.has(m.id) ? '♥' : '♡'}</button>`;
const sub = m => mode === 'anime' ? `${m.y}, ${m.f ? 'film' : m.e ? m.e + ' ep' + (m.e === 1 ? '' : 's') : 'series'}` : `${m.y}${m.r ? ', ' + rt(m.r) : ''}`;
const card = m => `<div class="card ${seen.has(m.id) ? 'seen' : ''}"><a href="${R('film-' + m.id)}"><div class="poster">${poster(m)}</div><b>${esc(m.t)}</b><small>${sub(m)}</small></a><button class="eye" type="button" data-seen="${m.id}" aria-pressed="${seen.has(m.id)}" aria-label="${seen.has(m.id) ? 'Remove from seen' : 'Mark as seen'}" title="${seen.has(m.id) ? 'Seen' : 'Mark as seen'}">✓</button>${heart(m)}</div>`;
async function detail(id) {
  if (details.has(id)) return details.get(id);
  // Details come bundled in 512 shard files (data/s/<id % 512>.json); one fetch fills in every film in that shard.
  const k = id % 512, D = details, loads = shardLoads; // this mode's caches, even if the mode changes mid-load
  if (!loads.has(k)) loads.set(k, fetch(`${MODE.shards}${k}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(all => { for (const x in all) D.set(+x, all[x]); }));
  await loads.get(k);
  if (!D.has(id)) D.set(id, {});
  return D.get(id);
}

/* ---------------- Lumen's voice ---------------- */
// Types text into an element. With a host attached, every character moves its mouth (silently: no typing sounds).
// Each element has its own token, so a quick aside and the main line can run at the same time.
const toks = new WeakMap();
let skip = null;
function say(el, text, lm = null, speed = 15) {
  if (!el) return Promise.resolve();
  const tok = (toks.get(el) || 0) + 1; toks.set(el, tok);
  return new Promise(res => {
    if (reduced) { el.textContent = text; return res(); }
    el.textContent = ''; el.classList.add('typing');
    const bub = el.closest('.bubble, .lb-bubble, .hero-say'); if (bub && !reduced) { bub.classList.remove('boing'); void bub.offsetWidth; bub.classList.add('boing'); }
    const main = el.id === 'say' || el.id === 'lb-say';
    let i = 0;
    const done = () => { el.textContent = text; el.classList.remove('typing'); if (main) skip = null; res(); };
    if (main) skip = () => { if (toks.get(el) === tok) { toks.set(el, tok + 1); done(); } };
    const step = () => {
      if (toks.get(el) !== tok || !el.isConnected) { el.classList.remove('typing'); return res(); }
      i++; el.textContent = text.slice(0, i);
      const ch = text[i - 1];
      if (lm) lm.speak(ch);
      if (i >= text.length) return done();
      setTimeout(step, /[.!?…]/.test(ch) && text[i] === ' ' ? speed * 9 : ch === ',' ? speed * 4 : speed);
    };
    step();
  });
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// Lumen's lines. Persona: a round, vain, warm little peacock who has watched every film ever made from the back row.
const LUMEN = {
  greet() {
    const h = new Date().getHours();
    if (h >= 23 || h < 5) return pickOne(['Still awake? Good. The best films start after midnight.', 'Ah, a fellow creature of the night.', 'Can’t sleep either? Let’s find you something worth staying up for.']);
    if (h < 12) return pickOne(['A film in the morning? Bold. I like you already.', 'Good morning! I’m on my third chai. Feathers fully fluffed.']);
    if (h < 17) return pickOne(['An afternoon matinee. My favourite kind.', 'Good afternoon! Perfect light for a picture.']);
    return pickOne(['Good evening. Another soul who can’t decide what to watch.', 'Ah, evening. Showtime.', 'Evening! The chai’s hot and my tail is freshly fanned.']);
  },
  intro() {
    if (visits === 1) return `${this.greet()} I’m Lumen. Part peacock, part film critic, all opinions. I’ve watched every film ever made from the back row. Answer five little questions, with your gut, not your head, and I’ll find your film.`;
    if (seen.size) return pickOne([`You came back! They always do. ${plural(seen.size, 'film')} crossed off, thousands to go. I’ve shuffled the deck.`, `Back again, and ${plural(seen.size, 'film')} wiser. Five new questions. Gut, not head.`]);
    return pickOne([`${this.greet()} You again! My favourite. New night, new questions.`, 'Welcome back. I dusted off five questions you haven’t heard yet.', 'Oh good, it’s you. I saved some fresh riddles.']);
  },
  ready: () => pickOne(['Five questions. No wrong answers.', 'Gut, not head.', 'No wrong answers. Only revealing ones.']),
  prefix: i => [pickOne(['First question. ', 'Let’s begin. ', 'Question one. ']), pickOne(['Next. ', 'Now then. ', '', 'Ooh, I like this one. ']), pickOne(['Tell me this. ', 'Mm. ', 'Halfway there. ', '']), pickOne(['Two left. ', 'Nearly there. ', 'Question four. ']), pickOne(['Last one. Make it count. ', 'Final question. ', 'One more, and then the magic. '])][i],
  speed: ms => ms < 1800 && Math.random() < .7 ? pickOne(['Instantly. ', 'No hesitation. ', 'Quick! ']) : ms > 14000 && Math.random() < .7 ? pickOne(['You took your time with that one. ', 'A careful choice. ']) : '',
  idle: () => pickOne(['Take your time. The film isn’t going anywhere.', 'No wrong answers. Well. Mostly.', 'I can wait. I waited forty years for colour.', 'Go with the one that made you smile first.', 'Hover over one. I won’t judge. Out loud.', 'Still deciding? I once watched a man choose popcorn for an entire trailer.']),
  hover: mood => pickOne({
    spooked: ['Ooh. Brave.', 'That one makes my feathers stand up.'], delighted: ['Oh, I like where your cursor is going.', 'Ooh, that one!'],
    sly: ['Interesting…', 'A little mischievous, aren’t we?'], knowing: ['Mm-hm. I had a feeling.', 'Thought so.'], intrigued: ['Go on…', 'Curious, curious.'],
    amused: ['Heh. Go on, pick it.', 'That one made me smile.'], happy: ['Aww.', 'That one’s sweet.'], surprised: ['Really? That one?', 'Oh! Didn’t expect you there.'],
    thinking: ['A thinker’s choice.', 'Hmm. Deep waters.'], neutral: ['Hm. Fair.', 'That one?'] }[mood] || ['That one?']),
  observe: d => ({ laugh: 'I’m seeing a pattern. You want to laugh tonight. Properly laugh.', fear: 'There’s a little dark corner in you that likes being scared.', heart: 'You’re a softie. I can tell. It’s lovely.',
    wonder: 'You keep reaching for the strange and magical. So do I.', mind: 'You like to think. I’ll find something that thinks back.', adrenaline: 'Your pulse wants something to do. Noted.',
    dark: 'You keep choosing the shadows. My kind of person.', light: 'Sunshine, every time. I’m warming up just watching you.', real: 'You want it true, or close to it.',
    old: 'An old soul. You’d have loved 1939.', retro: 'There’s a VHS tape somewhere in your heart.', new: 'You want something fresh off the reel.', foreign: 'Subtitles don’t scare you. Good.',
    epic: 'You want something big. Wide-screen big.', brief: 'You want it tight. No wasted minutes.', popular: 'You like a film everyone’s talking about. Nothing wrong with that.',
    obscure: 'You want the film nobody else has found yet.', music: 'You keep humming. I can hear it.' })[d],
  think: () => pickOne(['Hmm. Let me look through the reels…', 'Five answers. Let me consult my feathers…', 'Give me a moment. I’m checking every reel I own…', 'Shh. I’m consulting the archive. It’s very dusty in here.', 'Shuffling a few thousand films with my tail. Bear with me…']),
  reveal(m, top) {
    const a = PHRASE[top[0]], b = PHRASE[top[1]], t = m.t;
    const opts = [`I held your answers up to my best feather, and it tingled: ${t}.`, `Five answers, one film. Tonight, you’re watching ${t}.`, `Ta-da! ${t}. Don’t thank me. Well. Thank me a little.`, `Found it. ${t}. I’d bet my best feather on it.`];
    if (a) opts.push(`${cap(a)}${b ? ' and ' + b : ''}. I know just the film: ${t}.`, `You wanted ${a}. Trust me on this one: ${t}.`, `${cap(a)}${b ? ', with ' + b : ''}? Easy. ${t}, ${m.y}.`);
    return pickOne(opts);
  },
  seen: t => pickOne([`Of course you’ve seen it. Taste like yours gets around. Then try ${t}.`, `Already seen it? You’re ahead of me. How about ${t}?`, `Fine. A different reel, then: ${t}.`, `You’ve seen everything, haven’t you? Very well. ${t}.`]),
  pass: t => pickOne([`Picky. I respect that. What about ${t}?`, `Too obvious? Let me reach for the dusty shelf. ${t}.`, `Tough crowd. How about ${t}?`, `Not tonight, then. Maybe ${t} is more your mood.`]),
  swap: t => pickOne([`Good eye. ${t} was on my shortlist too.`, `Ah, ${t}. I nearly picked that myself.`, `${t}? Not a bad instinct at all.`]),
  empty: 'I’ve run out of reels that suit you. Shall we try five new questions?',
  poke: n => pickOne([
    ['Hee! That tickles.', 'Oh! Hello to you too.', 'Careful, I’m mostly fluff.'],
    ['Hey! Personal space, please.', 'You poked a peacock. Bold move.', 'Do that again and I’m picking a four-hour silent film.'],
    ['I’m warning you. I know where the director’s cut is.', 'You’re ruffling my feathers. Literally.', 'Rude. Charming, but rude.'],
    ['Wheee! No. Stop. Okay, one more.', 'I’m shedding! Look what you did!'],
    ['Everything’s… in… black and white…', 'I see stars. And three of my own tails.', 'There are three of you now. All with good taste, at least.']][Math.min(n, 5) - 1]),
  wear: (k, why) => why ? pickOne({ mystic: ['This calls for a costume change. Something darker.', 'Hold on. The mood just got serious. One moment.'],
      flute: ['Your answers are practically music. Let me dress for it.', 'Wait. This needs a flute.'],
      chai: ['You need cosy. I need chai. Back in a second.', 'Comfort viewing calls for a hoodie.'],
      classic: ['Full feathers for this one. You’ve earned the good tail.'] }[k])
    : pickOne({ classic: ['The classic. Feathers out, trident up.', 'Back to basics. Still gorgeous.'], chai: ['Hoodie on, chai in hand. Cosy mode.', 'Ahh. Chai o’clock.'],
      flute: ['Hood up. Flute out. Very mysterious.', 'The flute look. I play three notes, very well.'], mystic: ['Midnight hood. Now I’m spooky.', 'The dark look. Don’t tell my mother.'] }[k]),
  pet: () => pickOne(['Ooh. Right there. Heh.', 'Prrr… I mean. Ahem. Dignified peacock noises.', 'You may continue. For science.', 'My feathers are melting.', 'Okay, you can stay.']),
  wake: () => pickOne(['Hm? Oh! I wasn’t asleep. I was… buffering.', 'Who woke the peacock? Oh. It’s you. Hello!', 'I was dreaming in Technicolor. Where were we?', 'Sorry. Long night. I was at a drive-in in 1957.']),
  nudge: () => pickOne(['Psst. You can poke me. Or pet me. I won’t tell anyone.', 'Go on, poke me. Or give my feathers a rub.']),
  auto: 'Auto wardrobe. I’ll dress for the occasion.'
};
// Kiko's lines. Persona: a mischievous little fox spirit with nine tails who has watched every anime ever aired, some twice, at 3 a.m.
const KIKO = {
  greet() {
    const h = new Date().getHours();
    if (h >= 23 || h < 5) return pickOne(['Still up? Same. The best episodes air after midnight.', 'Ah, a fellow night fox.', 'Can’t sleep? Let’s find you something worth one more episode.']);
    if (h < 12) return pickOne(['Anime before breakfast? A true fan.', 'Good morning! I had ramen for breakfast. Don’t judge.']);
    if (h < 17) return pickOne(['An afternoon binge. Excellent life choices.', 'Good afternoon! Perfect weather for staying in.']);
    return pickOne(['Good evening. Another soul with an empty watchlist.', 'Evening! Tails fluffed, snacks ready.', 'Ah, evening. Prime time.']);
  },
  intro() {
    if (!store.get('matinee-anime-met', false)) { store.set('matinee-anime-met', true); return `${this.greet()} I’m Kiko. Fox spirit, nine tails, zero chill. I’ve watched every anime ever aired, some of them twice, at 3 a.m. Answer five little questions, with your gut, not your head, and I’ll find your next obsession.`; }
    if (seen.size) return pickOne([`You came back! ${plural(seen.size, 'title')} crossed off, thousands to go. I’ve shuffled the deck.`, `Back again, and ${plural(seen.size, 'title')} wiser. Five new questions. Gut, not head.`]);
    return pickOne([`${this.greet()} You again! My favourite. New night, new questions.`, 'Welcome back. I dug out five questions you haven’t heard yet.', 'Oh good, it’s you. I saved some fresh riddles.']);
  },
  ready: () => pickOne(['Five questions. No wrong answers.', 'Gut, not head.', 'Trust your instincts. Foxes do.']),
  prefix: i => LUMEN.prefix(i),
  speed: ms => LUMEN.speed(ms),
  idle: () => pickOne(['Take your time. The anime isn’t going anywhere.', 'No wrong answers. Well. Mostly.', 'I can wait. I once waited eight years for a second season.', 'Go with the one that made you smile first.', 'Hover over one. I won’t judge. Out loud.', 'Still deciding? I once spent a whole episode choosing a snack.']),
  hover: mood => mood === 'spooked' ? pickOne(['Ooh. Brave.', 'That one puffs my tails up.']) : LUMEN.hover(mood),
  observe: d => ({ laugh: 'I’m seeing a pattern. You want to laugh. Properly laugh.', fear: 'There’s a little dark corner in you that likes being scared.', heart: 'You’re a softie. I can tell. It’s lovely.',
    wonder: 'You keep reaching for other worlds. So do I.', mind: 'You like to think. I’ll find something that thinks back.', adrenaline: 'You want big fights and bigger feelings. Noted.',
    dark: 'You keep choosing the shadows. My kind of human.', light: 'Pure comfort, every time. My tails are wagging.', life: 'You want ordinary days made special. I get it.',
    sport: 'I can hear sneakers squeaking. You want a team to cheer for.', mecha: 'Giant robots. Your heart says giant robots.', music: 'You keep humming. I can hear it.',
    old: 'An old soul. You’d have loved hand-painted cels.', new: 'You want this season’s hottest thing.', epic: 'You want somewhere to live for months.', brief: 'You want something you can actually finish.',
    film: 'One perfect evening, not a commitment. Got it.', popular: 'You like what everyone’s talking about. Nothing wrong with that.', obscure: 'You want the gem nobody else has dug up.' })[d],
  think: () => pickOne(['Hmm. Let me check my scrolls…', 'Five answers. Let me ask my tails…', 'One moment. Flipping through every season ever aired…', 'Shh. Consulting the shrine archive.', 'Sniffing out the perfect show. Foxes have very good noses.']),
  reveal(m, top) {
    const a = A_PHRASE[top[0]], b = A_PHRASE[top[1]], t = m.t;
    const opts = [`I sniffed it out: ${t}.`, `Five answers, one anime. Tonight, you’re watching ${t}.`, `Ta-da! ${t}. You can thank me in fried tofu.`, `Found it. ${t}. I’d bet all nine tails on it.`];
    if (a) opts.push(`${cap(a)}${b ? ' and ' + b : ''}. I know just the one: ${t}.`, `You wanted ${a}. Trust the fox: ${t}.`, `${cap(a)}${b ? ', with ' + b : ''}? Easy. ${t}.`);
    return pickOne(opts);
  },
  seen: t => pickOne([`Seen it already? Of course you have. Then try ${t}.`, `Ahead of me, as usual. How about ${t}?`, `Fine. A different scroll, then: ${t}.`, `You’ve watched everything, haven’t you? Very well. ${t}.`]),
  pass: t => pickOne([`Picky. I respect that. What about ${t}?`, `Too obvious? Let me dig deeper. ${t}.`, `Tough crowd. How about ${t}?`, `Not tonight, then. Maybe ${t} is more your mood.`]),
  swap: t => pickOne([`Good eye. ${t} was on my shortlist too.`, `Ah, ${t}. I nearly picked that myself.`, `${t}? Excellent instincts.`]),
  empty: 'I’ve run out of shows that suit you. Shall we try five new questions?',
  poke: n => pickOne([
    ['Hee! That tickles.', 'Oh! Hello to you too.', 'Careful, I’m mostly fluff.'],
    ['Hey! Personal space, please.', 'You poked a fox spirit. Bold.', 'Do that again and I’m recommending a 900-episode filler arc.'],
    ['I’m warning you. I know all the spoilers.', 'You’re ruffling my tails. Literally.', 'Rude. Cute, but rude.'],
    ['Wheee! No. Stop. Okay, one more.', 'I’m shedding! Look at the sofa!'],
    ['Everything’s… spinning… like a transformation sequence…', 'I see stars. And ten tails.', 'There are three of you now. All with great taste, at least.']][Math.min(n, 5) - 1]),
  wear: (k, why) => why ? pickOne({ night: ['This calls for a costume change. Something mysterious.', 'The mood just got dark. One moment.'],
      shrine: ['This feels important. Let me dress properly.', 'Shrine robes for this one. Very official.'],
      school: ['Your answers smell like a club room. Uniform on!', 'Wait. This needs a school uniform.'],
      ramen: ['You need cosy. I need ramen. Back in a second.', 'Comfort viewing calls for a hoodie.'] }[k])
    : pickOne({ shrine: ['Shrine robes and a bell. Very proper.', 'The classic fox look.'], school: ['Uniform on. Is there a test? I didn’t study.', 'School day! I sit by the window.'],
      ramen: ['Hoodie on, ramen in paw. Cosy mode.', 'Ahh. Noodle o’clock.'], night: ['Moon festival! Lantern lit.', 'The night look. Very mysterious. Very fox.'] }[k]),
  pet: () => pickOne(['Ooh. Right behind the ears. Yes.', 'My tails are wagging. I can’t stop them.', 'You may continue. For science.', 'Nine tails, all melting.', 'Okay, you can stay.']),
  wake: () => pickOne(['Hm? Oh! I wasn’t asleep. I was… buffering.', 'Who woke the fox? Oh. It’s you. Hello!', 'I was dreaming in 4K. Where were we?', 'Sorry. Long night. Season finale.']),
  nudge: () => pickOne(['Psst. You can poke me. Or pet me. I won’t bite.', 'Go on, poke me. Or scratch behind my ears.']),
  auto: 'Auto wardrobe. I’ll dress for the occasion.'
};
let L = LUMEN;

/* ---------------- little floating stickers ---------------- */
const FLOAT = {
  marigold: '<svg viewBox="-12 -12 24 24"><g stroke="#1d2748" stroke-width="1.6"><circle r="10" fill="#f7a531"/><circle r="6.5" fill="#f39a1f"/><circle r="3" fill="#e0473a"/></g></svg>',
  bell: '<svg viewBox="-10 -11 20 22"><path d="M0-8C-4-8-6-5-6-1V3L-8 6H8L6 3V-1C6-5 4-8 0-8Z" fill="#e8b43c" stroke="#1d2748" stroke-width="1.6" stroke-linejoin="round"/><circle cy="8" r="2" fill="#1d2748"/></svg>',
  spark: '<svg viewBox="-10 -10 20 20"><path d="M0-9L2.4-2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4-2.4Z" fill="#fff" stroke="#1d2748" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="-9 -8 18 16"><path d="M0 6C-7 1-8-3-5-5C-3-6.5-1-5.5 0-3.5C1-5.5 3-6.5 5-5C8-3 7 1 0 6Z" fill="#ff8f9c" stroke="#1d2748" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  feather: '<svg viewBox="-4 -14 30 28"><path d="M0 0C8-6 18-8 24-3C26 0 26 0 24 3C18 8 8 6 0 0Z" fill="#2fa89a" stroke="#1d2748" stroke-width="1.6"/><ellipse cx="19" rx="4" ry="3" fill="#dcb24c"/><ellipse cx="19" rx="2" ry="1.6" fill="#22347c"/></svg>',
  paisley: '<svg viewBox="-12 -14 24 28"><path d="M2 12C-10 10-10-6 0-10C8-12 10-2 4 2C0 4-2 0 0-2" fill="#d9f2ee" stroke="#1d2748" stroke-width="1.6" stroke-linecap="round"/></svg>',
  sakura: '<svg viewBox="-12 -12 24 24"><g fill="#ffc0d3" stroke="#1d2748" stroke-width="1.4" stroke-linejoin="round">' + [0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0C-5-3-6-8-3-11L0-9L3-11C6-8 5-3 0 0Z"/>`).join('') + '</g><circle r="2.2" fill="#f7c948" stroke="#1d2748" stroke-width="1.2"/></svg>',
  onigiri: '<svg viewBox="-12 -12 24 24"><path d="M0-10C4-10 11 4 10 8C9 11-9 11-10 8C-11 4-4-10 0-10Z" fill="#fff" stroke="#1d2748" stroke-width="1.6" stroke-linejoin="round"/><path d="M-6 3H6V10H-6Z" fill="#1d2748"/></svg>',
  star: '<svg viewBox="-12 -12 24 24"><path d="M0-10L3-3L10-3L4 2L6 9L0 5L-6 9L-4 2L-10-3L-3-3Z" fill="#ffd23f" stroke="#1d2748" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  mask: '<svg viewBox="-14 -16 28 30"><path d="M-9-4L-12-15L-3-8ZM9-4L12-15L3-8Z" fill="#fff" stroke="#1d2748" stroke-width="1.6" stroke-linejoin="round"/><path d="M-10-6C-11 4-6 11 0 12C6 11 11 4 10-6C7-10-7-10-10-6Z" fill="#fff" stroke="#1d2748" stroke-width="1.6"/><path d="M-7-1q3-2 5 0M2-1q3-2 5 0" stroke="#e0473a" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>'
};
const SPOTS = {
  movies: { home: [['marigold', 14, 22, 1.1, 6], ['spark', 82, 18, .9, 4.5], ['heart', 76, 62, 1, 5.5], ['feather', 10, 70, 1.2, 7], ['bell', 88, 40, 1, 6.5], ['paisley', 22, 48, 1, 8], ['spark', 30, 12, .7, 5], ['marigold', 66, 84, .8, 7.5]],
    scene: [['spark', 6, 14, .9, 5], ['marigold', 40, 88, .9, 7], ['heart', 34, 10, .9, 6], ['feather', 92, 80, 1.1, 8], ['bell', 4, 60, .9, 6.5], ['spark', 96, 12, .7, 4.5]] },
  anime: { home: [['sakura', 14, 22, 1.1, 6], ['star', 82, 18, .9, 4.5], ['heart', 76, 62, 1, 5.5], ['onigiri', 10, 70, 1.1, 7], ['mask', 88, 40, 1.1, 6.5], ['sakura', 22, 48, .9, 8], ['spark', 30, 12, .7, 5], ['sakura', 66, 84, .8, 7.5]],
    scene: [['sakura', 6, 14, .9, 5], ['onigiri', 40, 88, .9, 7], ['star', 34, 10, .9, 6], ['mask', 92, 80, 1.1, 8], ['sakura', 4, 60, .9, 6.5], ['spark', 96, 12, .7, 4.5]] }
};
const floaties = spots => `<div class="floaties" aria-hidden="true">${spots.map(([k, x, y, s, d], i) => `<i class="fl ${i > 3 ? 'fl-more' : ''}" style="left:${x}%;top:${y}%;--s:${s};--d:${d}s">${FLOAT[k]}</i>`).join('')}</div>`;

// A little burst of confetti from wherever you tap a button or an answer.
function popAt(x, y, n = 10) {
  if (reduced) return;
  const box = document.createElement('div'); box.className = 'pop'; box.style.left = x + 'px'; box.style.top = y + 'px';
  const cols = ['#f7a531', '#1f9e8f', '#ff8f9c', '#e0473a', '#2f6fb5', '#f7c948'];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.random() * .5, d = 34 + Math.random() * 34, b = document.createElement('b');
    b.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 10}px;--r:${Math.random() * 360}deg;background:${cols[i % cols.length]}`;
    if (i % 3 === 0) b.className = 'st';
    box.appendChild(b);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 800);
}

/* ---------------- home ---------------- */
// A row of posters on the home page, if there is anything to show.
function shelf(title, ids, more) {
  const l = ids.map(id => byId.get(id)).filter(Boolean).slice(0, 12);
  return l.length ? `<section class="wrap sec"><div class="shelf-head"><h2>${title}</h2>${more ? `<a href="${more}">See all</a>` : ''}</div><div class="row">${l.map(card).join('')}</div></section>` : '';
}
function viewHome() {
  const pool = M.filter(m => m.p).slice(0, 120).sort(() => Math.random() - .5);
  const per = innerWidth < 700 ? 8 : 20; // phones load far fewer posters behind the hero
  const rows = [0, 1, 2].map(r => pool.slice(r * per, r * per + per));
  const track = row => { const items = row.map(m => `<img src="${IMG}w185${esc(m.p)}" alt="" loading="lazy">`).join(''); return `<div class="track">${items}${items}</div>`; };
  app.innerHTML = `<section class="hero">
    <div class="wall" aria-hidden="true">${rows.map(track).join('')}</div>
    ${floaties(SPOTS[mode].home)}
    <div class="hero-in">
      <div class="hero-lumen"><div class="lm-wrap"><div class="lm-host"></div>${closet()}</div><p class="hero-say" id="hero-say"></p></div>
      <h1>Five questions. <em>One</em> ${mode === 'anime' ? 'anime' : 'film'} for tonight.</h1>
      <p>${mode === 'anime' ? `Kiko, a mischievous little fox spirit, asks five strange little questions about you, not about anime, then picks from ${fmt(M.length)} series and films and shows you where to stream it.`
        : `Lumen, a very opinionated little peacock, asks five strange little questions about you, not about movies, then picks from ${fmt(M.length)} films and shows you where to watch it.`}</p>
      <div class="go"><a class="btn primary" href="${R('play')}" data-new>Meet ${MODE.host}</a><a class="btn" href="${R('library')}">Browse the library</a></div>
      <div class="stats"><span><b>${fmt(M.length)}</b>${mode === 'anime' ? 'series and films' : 'films'}</span><span><b>5</b>questions, always</span><span><b>${(mode === 'anime' ? ANIME_QUESTIONS : QUESTIONS).length}</b>riddles in the deck</span></div>
    </div></section>${shelf('Your watchlist', [...saved].reverse(), R('lists'))}${shelf(`${MODE.host} picked these for you lately`, recent.filter(id => !saved.has(id)))}`;
  const el = $('#hero-say');
  let poked = false;
  const lm = new Lumen($('.hero-lumen .lm-host'), { kind: MODE.kind, outfit, onPet: () => { poked = true; say(el, L.pet(), lm, 18); }, onPoke: n => { poked = true; say(el, L.poke(n), lm, 18); }, onWake: () => say(el, L.wake(), lm, 18) });
  stageLm = lm; stageSay = t => say(el, t, lm, 18); chatted = false;
  lm.mood('happy');
  setTimeout(() => { if (el.isConnected) say(el, L.greet(), lm, 22); }, reduced ? 0 : 700);
  setTimeout(() => { if (el.isConnected && !poked && !chatted) say(el, L.nudge(), lm, 22); }, 11000);
}

/* ---------------- play: the scene ---------------- */
const play = { phase: 'idle', qs: [], i: 0, chosen: [], t0: 0, current: null, mood: 'delighted', act: 'present', line: '', typedFor: null, lm: null, timers: [], quipT: 0, dwellT: 0, hoverQuip: false };
const clearTimers = () => { play.timers.forEach(clearTimeout); play.timers = []; clearTimeout(play.dwellT); };
const short = s => s.length > 24 ? s.slice(0, s.lastIndexOf(' ', 24)) + '…' : s;
// An aside next to Lumen for things said out of turn: pokes, hovering, waking up, observations.
function quip(text) {
  const el = $('#aside'); if (!el || !text) return;
  say(el, text, play.lm, 18);
  clearTimeout(play.quipT); play.quipT = setTimeout(() => { if (el.textContent === text) el.textContent = ''; }, 7000);
}

function startScene() {
  clearTimers();
  ORC.reset(); ORC.recent = new Set(recent.slice(0, 150)); ORC.excluded = seen; ORC.saved = saved;
  ORC.taste({ saved: [...saved], seen: [...seen], passed: store.get(MODE.key + 'passes', []) });
  Object.assign(play, { phase: 'intro', qs: (mode === 'anime' ? drawAnimeQuestions : drawQuestions)(qhist), i: 0, chosen: [], current: null, typedFor: null });
  app.innerHTML = `<section class="scene">
    <div class="beam" aria-hidden="true"></div>
    ${floaties(SPOTS[mode].scene)}
    <div class="wrap scene-in">
      <div class="lumen-col"><div class="lm-wrap"><div class="lm-host"></div>${closet()}</div><p class="aside" id="aside" aria-live="polite"></p></div>
      <div class="talk">
        <ol class="frames" aria-label="Your answers">${[0, 1, 2, 3, 4].map(i => `<li class="fr" data-i="${i}"><span>${i + 1}</span></li>`).join('')}</ol>
        <div class="bubble" id="bubble" title="Click to skip"><p id="say" aria-live="polite"></p></div>
        <div class="stage" id="stage"></div>
      </div>
    </div></section>`;
  play.lm = new Lumen($('.scene .lm-host'), { kind: MODE.kind, outfit, onPet: () => quip(L.pet()), onPoke: n => quip(L.poke(n)), onWake: () => quip(L.wake()) });
  stageLm = play.lm; stageSay = quip;
  intro();
}
async function intro() {
  play.lm.mood('happy');
  await wait(reduced ? 0 : 650);
  if (play.phase !== 'intro') return;
  await say($('#say'), L.intro(), play.lm);
  if (play.phase !== 'intro') return;
  $('#stage').innerHTML = `<div class="cue"><button class="btn primary big" type="button" id="ready">I'm ready</button><span>${L.ready()}</span></div>`;
  $('#ready').focus({ preventScroll: true });
  play.lm.look(.6, .8, 1.4);
}
async function ask() {
  clearTimers();
  play.phase = 'asking';
  const q = play.qs[play.i];
  qhist = [q.id, ...qhist.filter(x => x !== q.id)].slice(0, 80); store.set(MODE.key + 'qhist', qhist);
  document.querySelectorAll('.fr').forEach((f, i) => f.classList.toggle('now', i === play.i));
  $('#stage').innerHTML = '';
  play.lm.mood(pickOne(['neutral', 'intrigued', 'neutral', 'happy']));
  await say($('#say'), L.prefix(play.i) + q.q, play.lm);
  if (play.phase !== 'asking' || play.qs[play.i] !== q) return;
  play.phase = 'choosing'; play.hoverQuip = false;
  $('#stage').innerHTML = `<div class="opts">${q.o.map((o, k) => `<button class="opt" type="button" data-k="${k}" style="animation-delay:${k * 60}ms"><kbd>${k + 1}</kbd><span>${esc(o[0])}</span></button>`).join('')}</div>`;
  if (innerWidth > 860) play.lm.gesture('point'); else play.lm.look(.3, 1, 1.4);
  play.t0 = performance.now();
  play.timers.push(setTimeout(() => { if (play.phase === 'choosing') { play.lm.tempFace('sly', 2.5); play.lm.idle('peek'); quip(L.idle()); } }, 15000));
}
async function choose(k) {
  if (play.phase !== 'choosing') return;
  clearTimers();
  play.phase = 'reacting';
  const q = play.qs[play.i], o = q.o[k], ms = performance.now() - play.t0;
  ORC.answer(q.o, k); play.last = o;
  play.chosen.push(o[0]);
  document.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; b.classList.add(j === k ? 'picked' : 'faded'); });
  const fr = document.querySelector(`.fr[data-i="${play.i}"]`); fr.classList.remove('now'); fr.classList.add('done'); fr.innerHTML = `<span>${esc(short(o[0]))}</span>`;
  $('#aside').textContent = '';
  play.lm.react(o[2]);
  await wait(reduced ? 0 : 350);
  await say($('#say'), L.speed(ms) + o[3], play.lm);
  if (play.phase !== 'reacting') return;
  if (play.i === 2) {
    const top = ORC.top(1)[0], fit = MODE.fit[top];
    if (wardrobe === 'auto' && fit && fit !== outfit && !reduced) { quip(L.wear(fit, true)); setTimeout(() => { if (play.phase === 'reacting' || play.phase === 'asking') dress(fit); }, 1300); }
    else quip(L.observe(top));
  }
  const last = play.i === 4;
  $('#stage').insertAdjacentHTML('beforeend', `<div class="cue"><button class="btn primary next" type="button" id="next"><i></i>${last ? `Show me my ${MODE.one === 'film' ? 'film' : 'anime'}` : 'Next question'}</button><button class="link" type="button" id="redo">Change my answer</button></div>`);
  $('#next').focus({ preventScroll: true });
  if (!reduced) play.timers.push(setTimeout(() => { if (play.phase === 'reacting') next(); }, 5200));
}
// Undo the last answer and ask the same question again.
function redo() {
  if (play.phase !== 'reacting' || !play.last) return;
  clearTimers();
  ORC.undo();
  play.chosen.pop(); play.last = null;
  const fr = document.querySelector(`.fr[data-i="${play.i}"]`); fr.classList.remove('done'); fr.innerHTML = `<span>${play.i + 1}</span>`;
  play.lm.react('thinking'); quip(pickOne(['Changed your mind? Allowed.', 'A do-over. I’ll pretend I didn’t see that.', 'Fine, fine. Again.']));
  ask();
}
function next() {
  if (play.phase !== 'reacting') return;
  clearTimers();
  if (play.i < 4) { play.i++; ask(); } else think();
}
async function think() {
  play.phase = 'thinking';
  play.lm.think(true);
  const pool = ORC.ranked(24).filter(m => m.p);
  $('#stage').innerHTML = `<div class="flick"><div class="poster" id="flick">${pool[0] ? poster(pool[0], 'w342') : ''}</div></div>`;
  pool.slice(0, 16).forEach(m => { new Image().src = IMG + 'w342' + m.p; });
  const talk = say($('#say'), L.think(), play.lm);
  const m = ORC.pick();
  if (!m) { await talk; play.lm.think(false); play.lm.mood('knowing'); play.lm.gesture('shrug'); $('#stage').innerHTML = `<div class="cue"><button class="btn primary" type="button" data-new>Five new questions</button></div>`; await say($('#say'), L.empty, play.lm); return; }
  if (!reduced) {
    let delay = 60, j = 0;
    while (delay < 340) { await wait(delay); const x = pool[j++ % pool.length]; if (x && $('#flick')) { $('#flick').innerHTML = poster(x, 'w342'); sfx.tick(); } delay *= 1.13; }
  }
  if ($('#flick')) { $('#flick').innerHTML = poster(m, 'w342'); $('#flick').classList.add('land'); }
  await talk;
  if (play.phase !== 'thinking') return;
  play.lm.think(false); play.lm.react('surprised');
  await wait(reduced ? 0 : 1000);
  if (play.phase !== 'thinking') return;
  present(m, L.reveal(m, ORC.top(2)), 'delighted', 'present');
}
function present(m, line, mood, act) {
  recent = [m.id, ...recent.filter(x => x !== m.id)].slice(0, 200); store.set(MODE.key + 'recent', recent);
  Object.assign(play, { phase: 'reveal', current: m, line, mood, act, typedFor: null });
  viewFilm(m, 'pick');
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function nextPick(kind) {
  if (kind === 'pass') { ORC.pass(play.current); store.set(MODE.key + 'passes', [play.current.id, ...store.get(MODE.key + 'passes', []).filter(x => x !== play.current.id)].slice(0, 80)); }
  if (kind === 'seen') { const id = play.current.id, t = play.current.t; seen.add(id); saveSeen(); toast(`${t} moved to your seen list`, () => { seen.delete(id); saveSeen(); ORC.W = null; }); }
  const m = ORC.pick();
  if (!m) { Object.assign(play, { line: L.empty, mood: 'knowing', act: 'shrug', typedFor: null }); viewFilm(play.current, 'pick'); return; }
  present(m, kind === 'seen' ? L.seen(m.t) : L.pass(m.t), kind === 'seen' ? 'knowing' : 'sly', kind);
}
// What the little Lumen on the film page does as it introduces a pick.
const ACTS = {
  present: lm => lm.present(),
  seen: lm => { lm.react('knowing'); lm.after(.6, () => lm.gesture('shrug')); },
  pass: lm => lm.react('sly'),
  swap: lm => lm.react('happy'),
  shrug: lm => { lm.mood('knowing'); lm.gesture('shrug'); }
};

/* ---------------- film (reveal or library) ---------------- */
let filmToken = 0;
function similar(m) { return ORC.similar(m, 14); }
function offers(d) {
  const e = d.wp?.[cc];
  const prov = ids => (ids || []).map(id => { const p = DATA.providers?.[id]; return p ? `<span class="prov">${p[1] ? `<img src="${IMG}w92${esc(p[1])}" alt="" loading="lazy">` : ''}${esc(p[0])}</span>` : ''; }).join('');
  const groups = e ? [['Stream', e.f], ['Free', e.a], ['Rent', e.r], ['Buy', e.b]].filter(g => g[1]?.length) : [];
  return groups.length ? groups.map(([h, ids]) => `<div class="offer"><h3>${h}</h3><div class="provs">${prov(ids)}</div></div>`).join('')
    : `<p class="none">No streaming, rental or purchase listings in ${esc(COUNTRIES.find(c => c[0] === cc)?.[1])} right now.</p>`;
}
function viewFilm(m, how) {
  const tok = ++filmToken;
  // Render once the film's details are in (they're local and small), so Lumen's entrance never restarts.
  if (!details.has(m.id)) { detail(m.id).then(() => { if (tok === filmToken) viewFilm(m, how); }); return; }
  const dd = details.get(m.id), isSeen = seen.has(m.id), pick = how === 'pick';
  const more = pick ? ORC.ranked(14).filter(x => x.id !== m.id) : similar(m);
  const title = dd.lg ? `<img class="logo" src="${IMG}w500${esc(dd.lg)}" alt="${esc(m.t)}"><h1 class="sr">${esc(m.t)}</h1>` : `<h1>${esc(m.t)}</h1>`;
  const acts = pick
    ? `<a class="btn primary" href="#watch">Where to watch</a><button class="btn" type="button" id="seen-next">I've seen it</button><button class="btn" type="button" id="pass">Not feeling it</button><button class="btn" type="button" data-new>Five new questions</button>`
    : `<a class="btn primary" href="#watch">Where to watch</a><button class="btn ${isSeen ? 'light' : ''}" type="button" data-seen="${m.id}" aria-pressed="${isSeen}">${isSeen ? 'Seen ✓' : 'Mark as seen'}</button><a class="btn" href="${R('play')}" data-new>Ask ${MODE.host} instead</a>`;
  const anime = mode === 'anime', GN = anime ? A_GENRES : GENRES, isSaved = saved.has(m.id);
  const trailer = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${m.t} ${m.y} ${anime ? 'anime ' : ''}trailer`)}`;
  const minis = `<div class="minis"><button class="mini ${isSaved ? 'on' : ''}" type="button" data-save="${m.id}" aria-pressed="${isSaved}">${isSaved ? '♥ On your watchlist' : '♡ Save for later'}</button><a class="mini" href="${trailer}" target="_blank" rel="noopener">▶ Trailer</a><button class="mini" type="button" data-share="${m.id}">↗ Share</button></div>`;
  const facts = anime
    ? [m.y + (m.on ? ', still airing' : ''), m.f ? rt(m.r) : [m.e ? plural(m.e, 'episode') : '', dd.ns > 1 ? plural(dd.ns, 'season') : ''].filter(Boolean).join(', '), m.f ? 'Film' : 'Series']
    : [m.y, rt(m.r)];
  const cred = anime
    ? `${dd.st?.length ? `Studio: ${esc(dd.st.join(', '))}. ` : ''}${dd.dir?.length ? `${m.f ? 'Directed' : 'Created'} by ${esc(dd.dir.join(', '))}. ` : ''}${dd.cast?.length ? `Voices: ${esc(dd.cast.slice(0, 4).join(', '))}.` : ''}`
    : `${dd.dir?.length ? `Directed by ${esc(dd.dir.join(', '))}. ` : ''}${dd.cast?.length ? `Starring ${esc(dd.cast.slice(0, 4).join(', '))}.` : ''}`;
  app.innerHTML = `<section class="film">
    <div class="bd" style="${dd.b ? `background-image:url(${IMG}w1280${esc(dd.b)})` : ''}"></div>
    <div class="wrap film-in">
      ${pick ? `<div class="lb"><div class="lm-host"></div><div class="lb-bubble"><p id="lb-say"></p></div></div>` : ''}
      <div>
        ${pick ? '' : '<p class="kick">From the library</p>'}
        ${title}
        <div class="facts">${facts.filter(Boolean).map(f => `<span>${esc(f)}</span>`).join('')}${m.c ? `<span>${esc(m.c)}</span>` : ''}${m.va ? `<span class="star">★ ${m.va.toFixed(1)}</span>` : ''}${dd.ot ? `<span>${esc(dd.ot)}</span>` : ''}</div>
        <div class="chips">${m.g.map(g => GN[g] ? `<span class="chip">${GN[g]}</span>` : '').join('')}</div>
        <p class="ov">${esc(dd.o || '')}</p>
        <p class="cred">${cred}</p>
        <div class="acts">${acts}</div>${minis}
        <p class="keys">${pick ? 'Keys: <kbd>W</kbd> where to watch · <kbd>S</kbd> seen it · <kbd>N</kbd> not feeling it · <kbd>L</kbd> save for later' : 'Keys: <kbd>W</kbd> where to watch · <kbd>L</kbd> save for later · <kbd>Esc</kbd> back'}</p>
        ${pick && play.chosen.length ? `<p class="trail">Your answers: ${play.chosen.map(esc).join(' · ')}</p>` : ''}
      </div>
      <div class="poster">${poster(m, 'w500')}</div>
    </div></section>
  <section class="wrap sec" id="watch">
    <div class="watch"><h2>Where to watch</h2><select class="cc" id="cc" aria-label="Country">${COUNTRIES.map(c => `<option value="${c[0]}" ${c[0] === cc ? 'selected' : ''}>${c[1]}</option>`).join('')}</select></div>
    <div class="offers" id="offers">${offers(dd)}</div>
    <p class="src">Listings come from JustWatch through TMDB and change often. <a href="https://www.themoviedb.org/${MODE.tmdb(m)}/watch?locale=${cc}" target="_blank" rel="noopener" id="tmdb-watch">See the live page</a>${dd.imdb ? ` or <a href="https://www.imdb.com/title/${esc(dd.imdb)}/" target="_blank" rel="noopener">open on IMDb</a>` : ''}.</p>
  </section>
  ${more.length ? `<section class="wrap sec"><h2>${pick ? MODE.host + ' also considered' : 'More like this'}</h2><div class="row">${more.slice(0, 12).map(card).join('')}</div></section>` : ''}`;
  if (pick) {
    app.querySelectorAll('.row .card a').forEach(a => a.dataset.swap = '1');
    const el = $('#lb-say'), fresh = play.typedFor !== m.id;
    const lm = new Lumen($('.lb .lm-host'), { kind: MODE.kind, cls: 'mini', outfit, sleep: false, enter: fresh, onPoke: n => say(el, L.poke(n), lm, 18) });
    lm.mood(play.mood);
    if (fresh) { play.typedFor = m.id; (ACTS[play.act] || ACTS.present)(lm); say(el, play.line, lm, 18); } else el.textContent = play.line;
  }
}

/* ---------------- library ---------------- */
// How long it is: short, medium or long (by runtime for films, by episodes for series).
const size = m => mode === 'anime' ? (m.f || m.e <= 13 ? 's' : m.e < 40 ? 'm' : 'l') : (m.r <= 100 ? 's' : m.r <= 140 ? 'm' : 'l');
// A random good, unseen title from whatever the filters currently show.
function surprise() {
  const l = libList().filter(m => !seen.has(m.id) && m.p), good = l.filter(m => m.va >= 7 && m.vc >= MODE.minVotes / 5);
  const from = (good.length >= 5 ? good : l).slice(0, 400);
  if (!from.length) return toast(`Nothing to pick from. Try fewer filters.`);
  location.hash = R('film-' + pickOne(from).id);
}
function libList() {
  const q = lib.q.trim().toLowerCase();
  let l = M.filter(m => (!q || m.t.toLowerCase().includes(q)) && (!lib.g || m.g.includes(+lib.g)) && (!lib.dec || Math.floor(m.y / 10) * 10 === +lib.dec) && (!lib.type || (lib.type === 'film') === !!m.f) && (!lib.len || size(m) === lib.len) && (!lib.hide || !seen.has(m.id)));
  if (lib.sort === 'rating') l = l.filter(m => m.vc >= MODE.minVotes).sort((a, b) => b.va - a.va);
  else if (lib.sort === 'new') l = l.sort((a, b) => b.y - a.y || b.vc - a.vc);
  else if (lib.sort === 'az') l = l.sort((a, b) => a.t.localeCompare(b.t));
  return l;
}
function drawGrid() {
  const l = libList();
  $('#lib-count').textContent = `${fmt(l.length)} of ${fmt(M.length)} ${MODE.many}`;
  $('#grid').innerHTML = l.length ? l.slice(0, lib.shown).map(card).join('') : `<p class="empty">No ${MODE.many} match. Try fewer filters or another spelling.</p>`;
  $('#sentinel').hidden = l.length <= lib.shown;
}
function viewLibrary() {
  const decades = [...new Set(M.map(m => Math.floor(m.y / 10) * 10))].sort((a, b) => b - a);
  app.innerHTML = `<section class="wrap">
    <div class="lib-head"><h1>${mode === 'anime' ? 'The anime library' : 'The library'}</h1><p id="lib-count"></p></div>
    <div class="tools">
      <input type="search" id="lib-q" placeholder="Search by title (press /)" value="${esc(lib.q)}" aria-label="Search by title">
      ${mode === 'anime' ? `<select id="lib-type" aria-label="Type"><option value="">Series and films</option><option value="series" ${lib.type === 'series' ? 'selected' : ''}>Series</option><option value="film" ${lib.type === 'film' ? 'selected' : ''}>Films</option></select>` : ''}
      <select id="lib-g" aria-label="Genre"><option value="">All genres</option>${Object.entries(mode === 'anime' ? A_GENRES : GENRES).filter(([id]) => id !== '10770').sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => `<option value="${id}" ${lib.g == id ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select id="lib-len" aria-label="Length"><option value="">Any length</option>${(mode === 'anime' ? [['s', 'Short (film or up to 13 eps)'], ['m', 'Medium (14 to 39 eps)'], ['l', 'Long (40+ eps)']] : [['s', 'Under 1 h 40'], ['m', '1 h 40 to 2 h 20'], ['l', 'Over 2 h 20']]).map(([v, n]) => `<option value="${v}" ${lib.len === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select id="lib-dec" aria-label="Decade"><option value="">Any decade</option>${decades.map(d => `<option value="${d}" ${lib.dec == d ? 'selected' : ''}>${d}s</option>`).join('')}</select>
      <select id="lib-sort" aria-label="Sort"><option value="pop">Most popular</option><option value="rating">Highest rated</option><option value="new">Newest</option><option value="az">A to Z</option></select>
      <label><input type="checkbox" id="lib-hide" ${lib.hide ? 'checked' : ''}>Hide seen</label>
      <button class="btn surprise" type="button" id="surprise" title="Open a random good title from these results">🎲 Surprise me</button>
    </div>
    <div class="grid" id="grid"></div><div id="sentinel" style="height:40px"></div></section>`;
  $('#lib-sort').value = lib.sort;
  drawGrid();
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !$('#sentinel').hidden) { lib.shown += 60; drawGrid(); } }, { rootMargin: '600px' });
  io.observe($('#sentinel'));
}

/* ---------------- seen ---------------- */
let clearArmed = false;
function viewSeen() {
  const w = [...saved].map(id => byId.get(id)).filter(Boolean).reverse(), l = [...seen].map(id => byId.get(id)).filter(Boolean).reverse();
  const n = (k, x) => `${fmt(x)} ${x === 1 ? MODE.one : MODE.many}`;
  app.innerHTML = `<section class="wrap">
    <div class="lib-head"><h1>Your watchlist</h1><p>${w.length ? n('w', w.length) + ' saved for later.' : ''}</p></div>
    ${w.length ? `<div class="grid">${w.map(card).join('')}</div>` : `<p class="empty">Nothing saved yet. Tap ♡ on any poster, or “Save for later” on a title page.</p>`}
    <div class="lib-head"><h2>Seen</h2><p>${l.length ? `${n('s', l.length)}. ${MODE.host} won't suggest these.` : ''}</p></div>
    ${l.length ? `<div class="tools"><button class="btn" type="button" id="clear">Clear seen list</button></div><div class="grid">${l.map(card).join('')}</div>`
      : `<p class="empty">Nothing here yet. Tap ✓ on any poster in the library, or tell ${MODE.host} "I've seen it", and it won't come up again.</p><p style="text-align:center"><a class="btn primary" href="${R('library')}">Open the library</a></p>`}
  </section>`;
}

/* ---------------- routing + events ---------------- */
// Switches between the movie and anime libraries: loads the data the first time, then swaps every per-mode state over.
async function useMode(name) {
  if (name === mode) return;
  const C = MODES[name];
  const st = libs[name] ||= { lib: { q: '', g: '', dec: '', type: '', len: '', sort: 'pop', hide: false, shown: 60, scroll: 0 }, details: new Map(), shardLoads: new Map() };
  if (!st.DATA) {
    const r = await fetch(C.data);
    if (!r.ok) throw new Error('missing ' + C.data);
    st.DATA = await r.json(); st.M = st.DATA.movies || st.DATA.items; st.byId = new Map(st.M.map(m => [m.id, m]));
  }
  clearTimers(); Object.assign(play, { phase: 'idle', current: null, chosen: [], typedFor: null });
  mode = name; MODE = C; L = name === 'anime' ? KIKO : LUMEN;
  ({ DATA, M, byId, lib, details, shardLoads } = st);
  seen = new Set(store.get(C.key + 'seen', [])); saved = new Set(store.get(C.key + 'saved', [])); recent = store.get(C.key + 'recent', []); qhist = store.get(C.key + 'qhist', []);
  if (!st.libLoaded) { st.libLoaded = true; Object.assign(lib, store.get(C.key + 'lib', {})); }
  st.ORC ||= name === 'anime' ? new AnimeOracle(M, DATA) : new Oracle(M, DATA);
  ORC = st.ORC; ORC.excluded = seen; ORC.saved = saved;
  wardrobe = store.get(C.key + 'outfit', 'auto'); if (wardrobe !== 'auto' && !WR()[wardrobe]) wardrobe = 'auto';
  outfit = wardrobe === 'auto' ? byHour() : wardrobe;
  document.body.classList.toggle('anime', name === 'anime');
  document.querySelector('meta[name="theme-color"]').content = name === 'anime' ? '#fde3ec' : '#fbe5d3';
  document.title = name === 'anime' ? 'Matinee · Anime' : 'Matinee';
  document.querySelectorAll('[data-nav]').forEach(a => { a.href = R(a.dataset.nav); });
  $('.brand').href = R('');
  document.querySelectorAll('[data-mode]').forEach(a => a.setAttribute('aria-current', a.dataset.mode === name ? 'page' : 'false'));
  saveSeen();
}
let routeTok = 0;
async function route() {
  const tok = ++routeTok;
  // Leaving the library? Remember how far down you were, so coming back from a title lands you in the same spot.
  const leaving = here, leftLib = lib, leftY = scrollY;
  if (leaving === 'library') leftLib.scroll = leftY;
  let h = location.hash.slice(1);
  if (h === 'watch') return;
  const anime = h === 'a' || h.startsWith('a/');
  if (anime) h = h.slice(2);
  try { await useMode(anime ? 'anime' : 'movies'); } catch (err) { console.error(err); return setup(); }
  if (tok !== routeTok) return;
  here = h;
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', h === a.dataset.nav || (h === 'seen' && a.dataset.nav === 'lists') || (h.startsWith('film-') && a.dataset.nav === 'library')));
  clearArmed = false;
  skip = null;
  if (h !== 'play') { clearTimers(); if (play.phase !== 'reveal') play.phase = 'idle'; }
  if (h === 'play') { play.phase === 'reveal' && play.current ? viewFilm(play.current, 'pick') : startScene(); }
  else if (h === 'library') viewLibrary();
  else if (h === 'seen' || h === 'lists') viewSeen();
  else if (/^film-\d+$/.test(h) && byId.has(+h.slice(5))) viewFilm(byId.get(+h.slice(5)), 'lib');
  else viewHome();
  window.scrollTo({ top: h === 'library' && leaving.startsWith('film-') ? lib.scroll : 0, behavior: 'instant' });
}

document.addEventListener('click', e => {
  const hit = e.target.closest?.('.opt:not(:disabled), .btn.primary, .wardrobe button'); if (hit && e.clientX) popAt(e.clientX, e.clientY, hit.classList.contains('opt') ? 12 : 9);
  if (e.target.closest('#bubble, .lb-bubble') && skip) { skip(); return; }
  const t = e.target.closest('button, a');
  if (!t) return;
  if (t.dataset.mode) {
    // The Movies / Anime switch keeps you on the same kind of page in the other library.
    e.preventDefault();
    if (t.dataset.mode === mode) { if (here) location.hash = R(''); return; }
    const keep = ['play', 'library', 'seen', 'lists'].includes(here) ? here : '';
    location.hash = MODES[t.dataset.mode].pre + keep || '#';
    return;
  }
  if (t.dataset.wear) {
    const k = t.dataset.wear;
    wardrobe = wardrobe === k ? 'auto' : k; store.set(MODE.key + 'outfit', wardrobe);
    chatted = true;
    const next = wardrobe === 'auto' ? byHour() : k;
    if (next === outfit) { stageLm?.wake(true); stageLm?.hop(1); stageSay?.(wardrobe === 'auto' ? L.auto : L.wear(k)); dress(next); return; }
    return dress(next, wardrobe === 'auto' ? L.auto : L.wear(k));
  }
  if (t.dataset.seen) {
    e.preventDefault();
    const id = +t.dataset.seen, on = !seen.has(id), name = byId.get(id)?.t;
    const apply = v => {
      v ? seen.add(id) : seen.delete(id); saveSeen();
      if (here === 'seen' || here === 'lists') return viewSeen();
      document.querySelectorAll(`[data-seen="${id}"]`).forEach(b => {
        b.setAttribute('aria-pressed', v); b.closest('.card')?.classList.toggle('seen', v);
        if (b.classList.contains('btn')) { b.textContent = v ? 'Seen ✓' : 'Mark as seen'; b.classList.toggle('light', v); }
      });
      if (here === 'library' && lib.hide) drawGrid();
    };
    apply(on);
    if (on) toast(`${name} marked as seen`, () => apply(false));
    return;
  }
  if (t.dataset.save) {
    e.preventDefault();
    const id = +t.dataset.save, on = !saved.has(id), m = byId.get(id);
    const apply = v => {
      v ? saved.add(id) : saved.delete(id); saveSeen();
      if (here === 'seen' || here === 'lists') return viewSeen();
      document.querySelectorAll(`[data-save="${id}"]`).forEach(b => {
        b.setAttribute('aria-pressed', v);
        if (b.classList.contains('mini')) { b.textContent = v ? '♥ On your watchlist' : '♡ Save for later'; b.classList.toggle('on', v); }
        else { b.textContent = v ? '♥' : '♡'; b.title = v ? 'On your watchlist' : 'Save for later'; }
      });
    };
    apply(on);
    if (on && !reduced) { const r = t.getBoundingClientRect(); popAt(r.left + r.width / 2, r.top + r.height / 2, 8); }
    toast(on ? `${m.t} saved to your watchlist` : `${m.t} removed from your watchlist`, () => apply(!on));
    return;
  }
  if (t.dataset.share) {
    const m = byId.get(+t.dataset.share), url = location.origin + location.pathname + R('film-' + m.id);
    const text = `${MODE.host} on Matinee thinks I should watch ${m.t}.`;
    if (navigator.share) navigator.share({ title: m.t, text, url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => toast('Link copied'), () => toast(url));
    return;
  }
  if (t.hasAttribute('data-new')) { e.preventDefault(); play.phase = 'idle'; if (here === 'play') startScene(); else location.hash = R('play'); return; }
  if (t.dataset.swap) { e.preventDefault(); const m = byId.get(+t.getAttribute('href').match(/film-(\d+)/)[1]); ORC.shown.add(m.id); ORC.W = null; present(m, L.swap(m.t), 'happy', 'swap'); return; }
  if (t.getAttribute('href') === '#watch') { e.preventDefault(); $('#watch').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
  if (t.dataset.k != null) return choose(+t.dataset.k);
  switch (t.id) {
    case 'ready': play.phase = 'asking'; ask(); break;
    case 'next': next(); break;
    case 'seen-next': nextPick('seen'); break;
    case 'pass': nextPick('pass'); break;
    case 'snd': sfx.on = !sfx.on; drawSound(); if (sfx.on) sfx.chime(); break;
    case 'clear': { const was = [...seen]; seen.clear(); saveSeen(); viewSeen(); toast('Seen list cleared', () => { was.forEach(id => seen.add(id)); saveSeen(); viewSeen(); }); break; }
    case 'redo': redo(); break;
    case 'surprise': surprise(); break;
  }
});
document.addEventListener('input', e => { if (e.target.id === 'lib-q') { lib.q = e.target.value; lib.shown = 60; drawGrid(); saveLib(); } });
document.addEventListener('change', e => {
  const id = e.target.id;
  if (id === 'cc') {
    cc = e.target.value; store.set('matinee-cc', cc);
    const m = here.startsWith('film-') ? byId.get(+here.slice(5)) : play.current;
    if (m) { $('#offers').innerHTML = offers(details.get(m.id) || {}); $('#tmdb-watch').href = `https://www.themoviedb.org/${MODE.tmdb(m)}/watch?locale=${cc}`; }
  }
  if (id === 'lib-g') lib.g = e.target.value;
  if (id === 'lib-dec') lib.dec = e.target.value;
  if (id === 'lib-sort') lib.sort = e.target.value;
  if (id === 'lib-type') lib.type = e.target.value;
  if (id === 'lib-len') lib.len = e.target.value;
  if (id === 'lib-hide') lib.hide = e.target.checked;
  if (id.startsWith('lib-')) { lib.shown = 60; drawGrid(); saveLib(); }
});
document.addEventListener('keydown', e => {
  const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
  if (e.key === 'Escape' && typing && document.activeElement.id === 'lib-q') { document.activeElement.blur(); return; }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), onTitle = here.startsWith('film-') || (here === 'play' && play.phase === 'reveal');
  if (k === '/' && here === 'library') { e.preventDefault(); $('#lib-q')?.focus(); return; }
  if (onTitle && k === 'w') { e.preventDefault(); $('#watch')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
  if (onTitle && k === 'l') { e.preventDefault(); $('.minis [data-save]')?.click(); return; }
  if (here === 'play' && play.phase === 'reveal' && k === 's') { e.preventDefault(); nextPick('seen'); return; }
  if (here === 'play' && play.phase === 'reveal' && k === 'n') { e.preventDefault(); nextPick('pass'); return; }
  if (here.startsWith('film-') && e.key === 'Escape') { history.length > 1 ? history.back() : (location.hash = R('library')); return; }
  if (here === 'play' && play.phase === 'reacting' && e.key === 'Backspace') { e.preventDefault(); redo(); return; }
  if (here !== 'play') return;
  const n = parseInt(e.key, 10);
  if (play.phase === 'choosing' && n >= 1 && n <= 4) { e.preventDefault(); choose(n - 1); }
  else if ((e.key === ' ' || e.key === 'Enter') && skip && !/BUTTON|A/.test(document.activeElement?.tagName)) { e.preventDefault(); skip(); }
});
// Hovering an answer: Lumen tries the matching face on, and after a moment may comment.
document.addEventListener('mouseover', e => {
  const b = e.target.closest?.('.opt');
  if (!b || play.phase !== 'choosing' || b.contains(e.relatedTarget)) return;
  const mood = play.qs[play.i].o[+b.dataset.k][2];
  play.lm.preview(mood);
  clearTimeout(play.dwellT);
  play.dwellT = setTimeout(() => { if (play.phase === 'choosing' && !play.hoverQuip && Math.random() < .65) { play.hoverQuip = true; quip(L.hover(mood)); } }, 1300);
});
document.addEventListener('mouseout', e => {
  const b = e.target.closest?.('.opt');
  if (!b || b.contains(e.relatedTarget) || play.phase !== 'choosing') return;
  clearTimeout(play.dwellT); play.lm.unpreview();
});
window.addEventListener('hashchange', route);
const SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>';
function drawSound() {
  const b = $('#snd');
  b.innerHTML = SPEAKER + (sfx.on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>' : '<path d="m16 9 5 6M21 9l-5 6"/>') + `</svg><span>Sound ${sfx.on ? 'on' : 'off'}</span>`;
  b.setAttribute('aria-pressed', sfx.on); b.setAttribute('aria-label', sfx.on ? 'Turn Lumen’s sound off' : 'Turn Lumen’s sound on');
}
drawSound();

/* ---------------- boot ---------------- */
function setup() {
  app.innerHTML = `<div class="setup"><h1>The library isn't built yet.</h1>
    <p>Matinee gets its films and anime from TMDB. To build the libraries:</p>
    <ol><li>Create a free account at <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener">themoviedb.org</a> and copy your API Read Access Token.</li>
    <li>Put it in a file called <code>.env</code> in this folder: <code>TMDB_TOKEN=your-token</code></li>
    <li>Run <code>npm run data</code> and <code>npm run anime</code>, then refresh this page.</li></ol>
    <p>If you opened this file directly, run <code>npm start</code> and visit <code>http://localhost:5173</code> instead.</p></div>`;
}
route();
