// Works out what every title is like, offline, from the full TMDB records cached by build-data / build-anime.
// Writes three extra fields into data/movies.json and data/anime.json:
//   v   trait profile: one digit (0-9) per trait in the file's `dims` list (comedy, fear, heart, ...),
//       built from genres, every TMDB keyword (including TMDB's tone tags like "hilarious" or "suspenseful"),
//       certificate and runtime. Evidence is combined with a noisy-OR, so several weak hints add up.
//   fr  franchise group (when the library holds more than one entry of it) and fo its order (0 = first);
//   sq  how much it leans on something you should see first: 1 sequel/spin-off, 2 recap or compilation film.
// No network: run `npm run traits` after either library is (re)built.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const ALL = ['laugh', 'fear', 'heart', 'wonder', 'mind', 'adrenaline', 'dark', 'light', 'real', 'life', 'sport', 'mecha', 'music', 'harsh', 'kid'];
export const MOVIE_DIMS = ['laugh', 'fear', 'heart', 'wonder', 'mind', 'adrenaline', 'dark', 'light', 'real', 'music', 'harsh', 'kid'];
export const ANIME_DIMS = ['laugh', 'fear', 'heart', 'wonder', 'mind', 'adrenaline', 'dark', 'light', 'life', 'sport', 'mecha', 'music', 'harsh', 'kid'];

// Genre evidence. Movie ids, then the TV ids the anime library uses.
const GENRE = {
  35: { laugh: .85, light: .3 }, 27: { fear: .95, dark: .45 }, 53: { fear: .3, mind: .35, adrenaline: .45, dark: .3 }, 10749: { heart: .85, light: .15 },
  18: { heart: .35, real: .2 }, 14: { wonder: .85 }, 878: { wonder: .7, mind: .3, mecha: .25 }, 16: { wonder: .4, light: .4, kid: .2 }, 12: { wonder: .5, adrenaline: .5 },
  9648: { mind: .85 }, 28: { adrenaline: .9 }, 10752: { dark: .55, real: .5, adrenaline: .35 }, 80: { dark: .6, mind: .3 }, 36: { real: .8 }, 99: { real: .9 },
  10751: { light: .85, kid: .45 }, 10402: { music: .9, heart: .15 }, 37: { adrenaline: .4, dark: .2 }, 10770: {},
  10759: { adrenaline: .8, wonder: .3 }, 10762: { light: .8, kid: .85 }, 10765: { wonder: .75 }, 10768: { dark: .55, real: .3, adrenaline: .3 }
};
// Keyword evidence: [pattern, traits]. Patterns match whole words in TMDB keyword names.
const LEX = [
  // tone tags TMDB adds to many titles
  ['hilarious|amused|witty|playful|lighthearted|cheerful|mischievous|campy|exuberant|joyful|celebratory', { laugh: .65, light: .35 }],
  ['absurd|absurdist|satire|satirical|parody|spoof|slapstick( comedy)?|gag humor|farce|mockumentary|sitcom|black comedy|stoner comedy|teen comedy|buddy comedy|comedy', { laugh: .75 }],
  ['dark comedy', { laugh: .6, dark: .45 }],
  ['romcom|romantic comedy', { laugh: .6, heart: .7, light: .35 }],
  ['suspenseful|tense|intense|anxious|frantic|thriller|suspense', { adrenaline: .4, mind: .3, fear: .2 }],
  ['frightened|horrified|sinister|macabre|disturbed|distressing|shocking|ominous|eerie|creepy|unsettling', { fear: .55, dark: .4 }],
  ['whimsical|awestruck|enchant|wonder|vibrant|dreamlike', { wonder: .6, light: .2 }],
  ['complex|thoughtful|ambiguous|introspective|reflective|philosophical|philosophy|cerebral|thought provoking|contemplative|bewildered|baffled', { mind: .55 }],
  ['sentimental|romantic|loving|tender|bittersweet|melancholy|empathetic|compassionate|sympathetic|intimate|heart warming|heartwarming|nostalgic|moving', { heart: .55 }],
  ['grim|bleak|somber|dreary|harsh|bitter|depressing|cynical|tragic|tragedy|angst|despair|nihilism|nihilistic|hopeless', { dark: .6, heart: .15 }],
  ['comforting|hopeful|inspirational|enthusiastic|adoring|appreciative|admiring|wholesome|uplifting|feel good|feel-good|cute|calm|soothing', { light: .55, heart: .2 }],
  ['bold|aggressive|audacious|exhilarated|excited|powerful|defiant', { adrenaline: .4 }],
  // fear
  ['horror|supernatural horror|psychological horror|survival horror|folk horror|cosmic horror|slasher|found footage|haunted house|haunting|haunted|exorcism|possession|poltergeist|paranormal|occult|demonic|satanism', { fear: .9, dark: .4 }],
  ['ghost|zombie|vampire|werewolf|demon|monster|creature|curse|cursed|evil spirit|evil|witchcraft|cannibal|cult|yokai|youkai|giant monster|kaiju|nightmare|serial killer|psychopath|home invasion|stalker|killer', { fear: .65, dark: .35 }],
  ['gore|body horror|splatter|torture|mutilation|sadism|sadistic|brutality|graphic violence|extreme violence', { fear: .4, dark: .6, harsh: .75 }],
  ['rape|sexual abuse|sexual violence|incest|child abuse|pedophilia|abuse', { dark: .7, harsh: .9 }],
  // heart
  ['love|romance|falling in love|first love|new love|love of one\'s life|true love|forbidden love|unrequited love|love triangle|love polygon|lovers|wedding|marriage proposal|high school romance|shoujo|josei|boys\' love \\(bl\\)|girls\' love \\(gl\\)|yuri|shoujo-ai', { heart: .7 }],
  ['grief|loss of loved one|dying and death|terminal illness|cancer|widow|widower|funeral|mourning|loneliness|tearjerker', { heart: .55, dark: .25 }],
  ['friendship|best friend|male friendship|female friendship|childhood friends|found family|family relationships|parent child relationship|father daughter relationship|father son relationship|mother daughter relationship|mother son relationship|sibling relationship|brother sister relationship|coming of age|growing up|first kiss', { heart: .45 }],
  // wonder
  ['magic|magical|fantasy|fantasy world|high fantasy|dark fantasy|urban fantasy|fairy tale|fairy|wizard|witch|sorcerer|sword and sorcery|dragon|elves|mythology|japanese mythology|greek mythology|god|gods|goddess|angel|spirit|spirits|enchanted|curse breaking|magical girl|magic school|portal|parallel world|other world|alternative reality|another world|isekai|reincarnation|summons|transported to another world', { wonder: .7 }],
  ['space|outer space|space travel|spacecraft|spaceship|planet|alien|aliens|alien invasion|extraterrestrial|time travel|time machine|time loop|dinosaur|future|futuristic|science fiction|space opera|astronaut|galaxy|black hole', { wonder: .6, mind: .15 }],
  ['superhero|super power|supernatural power|superpower|psychic power|mutant|secret identity|marvel cinematic universe \\(mcu\\)|dc extended universe \\(dceu\\)|henshin heroes', { wonder: .45, adrenaline: .5 }],
  ['adventure|adventurer|quest|journey|treasure|treasure hunt|expedition|exploration|lost civilization|pirate|jungle|island|dungeon|dungeon crawling|steampunk|epic', { wonder: .5, adrenaline: .3 }],
  // mind
  ['twist ending|plot twist|mind bending|mindfuck|nonlinear timeline|unreliable narrator|puzzle|riddle|whodunit|murder mystery|mystery|detective|private detective|investigation|investigator|police detective|amateur detective|sherlock holmes|clue|cold case', { mind: .75 }],
  ['psychological|psychological thriller|psychological drama|surreal|surrealism|dream|dreams|lucid dreaming|memory|memory loss|amnesia|identity|split personality|hallucination|paranoia|insanity|madness|existentialism|simulation|virtual reality|artificial intelligence \\(a\\.i\\.\\)|consciousness|ethical dilemma|moral dilemma|game of death|death game|mind game|mind control|manipulation', { mind: .65 }],
  ['conspiracy|cover-up|political intrigue|political thriller|espionage|spy|secret agent|double agent|mole|hacker|cybercrime|heist|con man|con artist|swindle|scam|neo-noir|film noir|noir|courtroom|legal thriller|chess|card game|strategy', { mind: .5, adrenaline: .2 }],
  // adrenaline
  ['action|action hero|chase|car chase|foot chase|shootout|gunfight|gun fu|fight|fighting|fistfight|brawl|martial arts|kung fu|karate|boxing|mixed martial arts|sword fight|swordplay|swordsman|samurai|ninja|katana|battle|combat|tournament|showdown|explosion|bomb|escape|prison escape|on the run|manhunt|race against time|survival|disaster|natural disaster|hostage|rescue mission|assassin|assassination|hitman|mercenary|bounty hunter|vigilante|revenge|shounen|battle royale|one man army|special forces|navy seal|terrorist|terrorism', { adrenaline: .6 }],
  ['war|world war i|world war ii|vietnam war|military|soldier|army|navy|air force|battlefield|army sergeant|resistance|rebellion|invasion|siege', { adrenaline: .4, dark: .35, real: .25 }],
  ['car race|racing|street racing|race car|motorcycle|fast cars|speed', { adrenaline: .6, sport: .4 }],
  // dark
  ['murder|serial murder|homicide|crime|criminal|gangster|gang|mafia|mob|organized crime|yakuza|drug|drugs|drug dealer|drug cartel|drug addiction|cartel|corruption|police corruption|prison|prisoner|death row|robbery|bank robbery|kidnapping|blackmail|extortion|hitman|crime boss|crime lord', { dark: .55, mind: .1 }],
  ['dystopia|post-apocalyptic future|apocalypse|end of the world|totalitarian regime|oppression|genocide|holocaust|slavery|massacre|seinen|violence|suicide|suicide attempt|self-harm|depression|mental illness|addiction|alcoholism|domestic violence|psychopath|sociopath', { dark: .6 }],
  // light
  ['family|family film|kids|children|childhood|children\'s adventure|based on children\'s book|kodomo|cartoon|anthropomorphism|talking animal|animals|animal|pets|dog|puppy|cat|kitten|horse|toy|toys|christmas|santa claus|holiday|birthday|thanksgiving|halloween party|summer camp|princess|prince|fairy godmother', { light: .55, kid: .35 }],
  ['iyashikei|slice of life|cute girls doing cute things|healing|relaxing|countryside|rural|rural japan|small town|village|cooking|food|baking|cafe|restaurant|picnic|camping|gardening|daily life|everyday life|workplace comedy', { light: .55, life: .7 }],
  // real
  ['based on true story|based on real events|true story|true crime|biography|biopic|biographical|historical|historical fiction|historical drama|history|period drama|period piece|costume drama|19th century|18th century|17th century|16th century|medieval|ancient rome|ancient greece|ancient egypt|victorian era|1910s|1920s|1930s|1940s|1950s|1960s|1970s|cold war|civil rights|politics|politician|election|president|journalism|journalist|newspaper|social issues|racism|poverty|immigration|refugee|labor|strike|whistleblower|documentary', { real: .65 }],
  ['sports|sport|athlete|coach|team|underdog|championship|olympics|olympic games', { real: .3, sport: .7 }],
  // life (anime first)
  ['school|high school|school life|japanese high school|high school student|high school girl|high school boy|japanese junior high schooler|middle school|elementary school|school club|bukatsu|transfer student|classmate|student|university|college|adolescence|youth|teenager|teenage girl|teenage boy|working life|work|workplace|job|office|otaku|club|part-time job', { life: .55 }],
  // sport
  ['volleyball|basketball|baseball|soccer|football|football \\(soccer\\)|american football|tennis|table tennis|ping pong|swimming|running|track and field|cycling|bicycle|golf|figure skating|ice skating|ice hockey|hockey|rugby|wrestling|sumo|skateboarding|surfing|archery|kendo|judo|climbing|marathon|bowling|badminton|go \\(game\\)|shogi|karuta|competition|rivalry', { sport: .75 }],
  // mecha
  ['mecha|giant robot|real robot|super robot|piloted robot|robot|robots|gundam|cyborg|android|cyberpunk|space battle|space war|space fleet|starship|power armor|exoskeleton', { mecha: .75, wonder: .25 }],
  // music
  ['music|musical|music band|band|rock band|singer|singing|songwriter|idol|idols|concert|dance|dancing|ballet|jazz|piano|pianist|violin|orchestra|choir|hip-hop|rap|rapper|composer|opera|musician|guitar|drummer|k-pop|j-pop|vocaloid', { music: .75 }],
];
// Keywords are supporting evidence: worth about 0.4 of a genre, so a single tag can't outweigh what a title fundamentally is.
const KW_WEIGHT = { movies: .4, items: .7 }; // anime genres are coarse, so its tags carry more
const RX = LEX.map(([p, t]) => [new RegExp('^(?:' + p + ')$'), t]);

function traits(rec, genres, cert, runtime, kwWeight) {
  const miss = Object.fromEntries(ALL.map(d => [d, 1]));
  const hit = t => { for (const [d, w] of Object.entries(t)) miss[d] *= 1 - w; };
  for (const g of genres) if (GENRE[g]) hit(GENRE[g]);
  const kws = (rec.keywords?.keywords || rec.keywords?.results || []).map(k => k.name.toLowerCase().trim());
  const KS = kwWeight;
  for (const k of kws) for (const [rx, t] of RX) if (rx.test(k)) hit(Object.fromEntries(Object.entries(t).map(([d, w]) => [d, d === 'harsh' || d === 'kid' ? w : w * KS])));
  const v = Object.fromEntries(ALL.map(d => [d, 1 - miss[d]]));
  const mature = /^(R|NC-17|TV-MA)$/.test(cert), gentle = /^(G|TV-Y|TV-Y7|TV-G)$/.test(cert), pg = /^(PG|TV-PG)$/.test(cert);
  const kidsy = genres.includes(10751) || genres.includes(10762);
  if (mature) { v.harsh = 1 - (1 - v.harsh) * .75; v.dark = 1 - (1 - v.dark) * .8; v.light *= .45; v.kid *= .1; }
  if (gentle) { v.kid = 1 - (1 - v.kid) * .55; v.light = 1 - (1 - v.light) * .7; v.dark *= .5; v.harsh *= .2; }
  if (pg && kidsy) v.kid = 1 - (1 - v.kid) * .7;
  if (genres.includes(16) && kidsy) v.kid = 1 - (1 - v.kid) * .6;
  if (kidsy) { v.dark *= .35; v.harsh *= .2; v.fear *= .6; }
  // TMDB tags "anime" or "based on manga" on everything in the anime library, so they carry no signal there.
  return { v, kws };
}

const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const root = t => norm(t.split(/[:：]| - | – |\(/)[0].replace(/\b(the movie|movie|film|season \d+|part \w+|chapter \w+|[ivx]+|\d+)\s*$/i, ''));

function build(file, key, dims, dir, path) {
  const D = JSON.parse(readFileSync(file, 'utf8')), L = D[key];
  const recs = new Map();
  for (const m of L) { const f = dir + '/' + path(m) + '.json'; if (existsSync(f)) recs.set(m.id, JSON.parse(readFileSync(f, 'utf8'))); }
  const groups = new Map(); // franchise key -> titles
  const add = (k, m) => { if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); };
  const flags = new Map();
  for (const m of L) {
    const rec = recs.get(m.id) || {};
    const { v, kws } = traits(rec, m.g, m.c || '', m.r, KW_WEIGHT[key]);
    m.v = dims.map(d => Math.min(9, Math.round(v[d] * 9))).join('');
    const has = re => kws.some(k => re.test(k));
    flags.set(m.id, { recap: has(/^(compilation|edited from tv series|recap|recap film|summary)$/), seq: has(/^(sequel|spin off|spin-off|prequel|continuation|second part|sequel to)$/), ova: has(/^original video animation \(ova\)$/) });
    if (rec.belongs_to_collection) add('c' + rec.belongs_to_collection.id, m);
    else if (key === 'items') add('t' + root(m.t), m);
  }
  // Anime: a film whose title starts with a series' title belongs to that series (Jujutsu Kaisen 0, Haikyu!! The Dumpster Battle...).
  if (key === 'items') {
    const series = L.filter(m => !m.f && norm(m.t).length >= 5).map(m => [norm(m.t), root(m.t), m]);
    for (const m of L) {
      const n = norm(m.t), r = root(m.t);
      const parent = series.find(([sn, sr, s]) => s.id !== m.id && (n.startsWith(sn + ' ') || (sr.length >= 5 && r === sr)) && s.y <= m.y);
      if (parent) {
        const pk = [...groups].find(([, ms]) => ms.includes(parent[2]))?.[0] || 't' + parent[1];
        for (const [k, ms] of groups) { const i = ms.indexOf(m); if (i >= 0 && k !== pk) ms.splice(i, 1); }
        if (!groups.get(pk)?.includes(m)) add(pk, m);
        if (!groups.get(pk).includes(parent[2])) add(pk, parent[2]);
      }
    }
  }
  let gid = 0, grouped = 0, follow = 0;
  for (const m of L) { delete m.fr; delete m.fo; delete m.sq; }
  for (const [, ms] of groups) {
    const u = [...new Set(ms)];
    if (u.length < 2) continue;
    gid++;
    // Series before films, then by year: the entry to start with comes first.
    u.sort((a, b) => a.y - b.y || (a.f || 0) - (b.f || 0) || b.vc - a.vc);
    u.forEach((m, i) => { m.fr = gid; m.fo = i; grouped++; if (i) follow++; });
  }
  for (const m of L) {
    const f = flags.get(m.id);
    if (f.recap) m.sq = 2;
    else if (f.seq || f.ova || m.fo) m.sq = 1;
  }
  D.dims = dims;
  writeFileSync(file, JSON.stringify(D));
  return { titles: L.length, groups: gid, grouped, follow, sequelFlag: L.filter(m => m.sq === 1).length, recaps: L.filter(m => m.sq === 2).length };
}

if (existsSync('data/movies.json')) console.log('movies', build('data/movies.json', 'movies', MOVIE_DIMS, 'data/.cache', m => m.id));
if (existsSync('data/anime.json')) console.log('anime', build('data/anime.json', 'items', ANIME_DIMS, 'data/.cache/a', m => (m.f ? 'movie' : 'tv') + m.tm));
