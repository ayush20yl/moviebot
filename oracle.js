// Lumen's five symbolic questions and the taste profile they build.
// Each option nudges hidden traits; every film gets a trait score from its genres, keywords, era, language and length.

export const DIMS = ['laugh', 'fear', 'heart', 'wonder', 'mind', 'adrenaline', 'dark', 'light', 'real', 'old', 'retro', 'new', 'foreign', 'epic', 'brief', 'popular', 'obscure', 'music'];

import { QUESTIONS } from './questions.js';
export { QUESTIONS };

export const PHRASE = { laugh: 'something to laugh at', fear: 'a chill down your spine', heart: 'something that gets to your heart', wonder: 'a sense of wonder',
  mind: 'a puzzle to chew on', adrenaline: 'a racing pulse', dark: 'a darker edge', light: 'warmth', real: 'a story rooted in real life', old: 'an old soul’s film',
  retro: 'a dose of the 80s and 90s', new: 'something fresh', foreign: 'a trip beyond English', epic: 'something sweeping', brief: 'something brisk',
  popular: 'a crowd favourite', obscure: 'a hidden find', music: 'music' };

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Deal 5: two story, one tone, one era, one taste. Within each group, questions this player has never seen come first,
// then the ones seen longest ago; ties are random. history = ids asked, most recent first.
export function drawQuestions(history = []) {
  const age = new Map(history.map((id, i) => [id, i]));
  const deal = (g, n) => shuffle(QUESTIONS.filter(q => q.group === g))
    .sort((a, b) => (age.has(b.id) ? age.get(b.id) : 1e9) - (age.has(a.id) ? age.get(a.id) : 1e9))
    .slice(0, n);
  const set = shuffle([...deal('g', 2), ...deal('t', 1), ...deal('e', 1), ...deal('s', 1)]);
  return set.map(q => ({ ...q, o: shuffle([...q.o]) }));
}

import { Engine } from './engine.js';

// Films: era, length, language and fame are read straight from the data; everything else comes from the trait profile.
const late = () => { const h = new Date().getHours(); return h >= 23 || h < 4; };
const FILM = {
  dims: DIMS,
  kFit: 8.5, kFacet: 2.8, qPow: 1.4, pickPow: 1.3,
  prior: { mean: 6.4, votes: 1500, floor: 5.6, span: 2.6, vcDiv: 5, minGem: 150 },
  facets: m => ({
    old: m.y < 1975 ? 1 : m.y < 1985 ? .6 : m.y < 1990 ? .3 : 0,
    retro: m.y >= 1980 && m.y < 2000 ? 1 : m.y >= 1975 && m.y < 2003 ? .4 : 0,
    new: m.y >= 2018 ? 1 : m.y >= 2012 ? .6 : m.y >= 2008 ? .2 : 0,
    foreign: m.l !== 'en' ? 1 : 0,
    epic: m.r >= 150 ? 1 : m.r >= 135 ? .6 : m.r >= 125 ? .25 : 0,
    brief: m.r && m.r <= 95 ? 1 : m.r <= 105 ? .7 : m.r <= 115 ? .35 : 0
  }),
  adjust(m, u) {
    let w = 1;
    if (m.l !== 'en') w *= u.foreign > 0 ? 1 : u.foreign < 0 ? .4 : .55;   // subtitles only when the answers lean that way
    if (u.old <= 0 && m.y < 1975) w *= .55;
    if (m.g.includes(99) && u.real < 2.5) w *= .2;                       // documentaries need a clear "real life" lean
    if (m.g.includes(10770)) w *= .5;                                    // TV films
    if (u.brief > 0 && m.r > 135) w *= .45;
    if (u.epic <= 0 && m.r > 170) w *= .55;
    if (late() && u.epic <= 0 && m.r > 150) w *= .8;                     // it's late: go easy on three-hour films
    return w;
  },
  // A sequel when its predecessor is unseen: held back, unless it's a reboot many years later.
  followUp: (m, prev) => m.y - prev.y > 12 ? .85 : .2
};

export class Oracle extends Engine {
  constructor(movies, data) { super(movies, data, FILM); }
}
