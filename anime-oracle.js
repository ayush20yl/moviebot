// Kiko's five questions for anime, and the taste profile they build.
// Same idea as the film oracle: each answer nudges hidden traits, and every title gets trait scores
// from its genres, keywords, era, length (episodes) and whether it's a film.
import { ANIME_QUESTIONS } from './anime-questions.js';
export { ANIME_QUESTIONS };

export const A_DIMS = ['laugh', 'fear', 'heart', 'wonder', 'mind', 'adrenaline', 'dark', 'light', 'life', 'sport', 'mecha', 'music', 'old', 'new', 'epic', 'brief', 'film', 'popular', 'obscure'];

export const A_PHRASE = { laugh: 'something to laugh at', fear: 'a proper chill', heart: 'something for your heart', wonder: 'a world to get lost in',
  mind: 'a puzzle to chew on', adrenaline: 'big fights and bigger feelings', dark: 'a darker edge', light: 'pure comfort', life: 'everyday magic',
  sport: 'a team to cheer for', mecha: 'giant robots', music: 'music', old: 'a classic', new: 'something fresh this season', epic: 'a long adventure',
  brief: 'something you can finish this weekend', film: 'a film', popular: 'a crowd favourite', obscure: 'a hidden gem' };

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Deal 5: two story, one tone, one commitment (era and length), one taste. Least recently seen first.
export function drawAnimeQuestions(history = []) {
  const age = new Map(history.map((id, i) => [id, i]));
  const deal = (g, n) => shuffle(ANIME_QUESTIONS.filter(q => q.group === g))
    .sort((a, b) => (age.has(b.id) ? age.get(b.id) : 1e9) - (age.has(a.id) ? age.get(a.id) : 1e9))
    .slice(0, n);
  return shuffle([...deal('g', 2), ...deal('t', 1), ...deal('e', 1), ...deal('s', 1)]).map(q => ({ ...q, o: shuffle([...q.o]) }));
}

// Genre ids as stored in data/anime.json (TMDB's TV ids; films are mapped onto them).
export const A_GENRES = { 10759: 'Action and adventure', 35: 'Comedy', 80: 'Crime', 18: 'Drama', 10751: 'Family', 10762: 'Kids', 9648: 'Mystery',
  10765: 'Sci-fi and fantasy', 10768: 'War and politics', 10749: 'Romance', 27: 'Horror', 10402: 'Music', 36: 'History' };
const G = { action: 10759, comedy: 35, crime: 80, drama: 18, family: 10751, kids: 10762, mystery: 9648, scifan: 10765, war: 10768, romance: 10749, horror: 27, music: 10402, history: 36 };

import { Engine } from './engine.js';

const ANIME = {
  dims: A_DIMS,
  kFit: 8.5, kFacet: 2.8, qPow: 1.4, pickPow: 1,
  prior: { mean: 7.2, votes: 250, floor: 6.3, span: 2.2, vcDiv: 4.5, minGem: 40 },
  facets: m => ({
    old: m.y < 2000 ? 1 : m.y < 2007 ? .5 : 0,
    new: m.y >= 2021 ? 1 : m.y >= 2016 ? .6 : 0,
    epic: m.f ? 0 : m.e >= 75 ? 1 : m.e >= 40 ? .7 : m.e >= 26 ? .35 : 0,
    brief: m.f ? 1 : m.e && m.e <= 13 ? .85 : m.e <= 26 ? .45 : 0,
    film: m.f ? 1 : 0
  }),
  adjust(m, u) {
    let w = 1;
    if (m.f) w *= u.film > 0 ? 1 : u.film < 0 ? .45 : .6;
    if (u.old <= 0 && m.y < 1995) w *= .5;
    if (u.brief > 0 && !m.f && m.e > 30) w *= .4;
    if (u.epic <= 0 && !m.f && m.e > 150) w *= .45;
    if (!m.f && m.e && m.e <= 4) w *= .6;                                // OVAs and specials
    return w;
  },
  // Season 2 or a film that follows a series needs the series first; same-name shows that stand alone get a lighter touch.
  followUp: (m, prev) => m.sq === 1 ? (m.f && !prev.f ? .15 : .25) : .7,
  alike: (a, b) => (!!a.f === !!b.f ? 1.08 : 1)
};

export class AnimeOracle extends Engine {
  constructor(items, data) { super(items, data, ANIME); }
}
