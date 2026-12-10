// The recommendation engine shared by both libraries (oracle.js configures it for films, anime-oracle.js for anime).
//
// Every title carries a trait profile worked out offline by scripts/build-traits.mjs from all its TMDB keywords
// (comedy, fear, heart, wonder, mind, adrenaline, dark, light, ...), plus two warning traits: harsh (graphic content)
// and kid (made for small children). Five answers build a taste profile, and each title is scored as
//
//   rating confidence  x  fit  x  era / length / language fit
//   where fit = how much of what you asked for it has, minus what you turned down, minus strong traits you never asked for
//   x  common-sense adjustments (franchise order, small children's films, graphic content, docs, recaps, ...)
//
// What it learns from:
//   - the option you pick (a strong yes) and the three you passed over (a mild no), so "not horror" counts too;
//   - "Not feeling it": titles much like the one you turned down drop away for the rest of the game;
//   - your watchlist (strong), seen list (light) and past turn-downs, as a gentle long-term lean;
//   - your seen list for franchises: part 2 is welcome once you've seen part 1, and held back until then.
// Picks are drawn at random from the strongest few, weighted by score, so the same answers can land somewhere new,
// and the shortlist is diversified so it isn't six entries of one series.

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PASSED_OVER = 0.25; // how much an option you didn't choose counts against its traits
export class Engine {
  constructor(items, data, cfg) {
    this.m = items; this.cfg = cfg;
    this.excluded = new Set(); this.recent = new Set(); this.saved = new Set();
    const dims = data.dims || [];
    this.DIMS = cfg.dims;
    this.C = cfg.dims.filter(d => dims.includes(d));            // content traits the questions can move
    this.F = cfg.dims.filter(d => !dims.includes(d) && !['popular', 'obscure'].includes(d)); // era, length, language...
    const ix = this.C.map(d => dims.indexOf(d)), hi = dims.indexOf('harsh'), ki = dims.indexOf('kid');
    const n = items.length, C = this.C.length;
    this.vec = new Float32Array(n * C); this.len = new Float32Array(n);
    this.harsh = new Float32Array(n); this.kid = new Float32Array(n);
    this.fac = this.F.map(() => new Float32Array(n));
    const vcs = items.map(m => m.vc).sort((a, b) => a - b);
    const pct = v => { let lo = 0, h = vcs.length; while (lo < h) { const mid = (lo + h) >> 1; vcs[mid] < v ? lo = mid + 1 : h = mid; } return lo / vcs.length; };
    this.pop = new Float32Array(n); this.qBase = new Float32Array(n); this.qGem = new Float32Array(n);
    this.groups = new Map(); this.idx = new Map();
    const P = cfg.prior;
    items.forEach((m, i) => {
      this.idx.set(m.id, i);
      const v = m.v || '';
      let s = 0;
      ix.forEach((j, c) => { const x = j >= 0 && v[j] ? +v[j] / 9 : 0; this.vec[i * C + c] = x; s += x * x; });
      this.len[i] = Math.sqrt(s);
      this.harsh[i] = hi >= 0 && v[hi] ? +v[hi] / 9 : 0; this.kid[i] = ki >= 0 && v[ki] ? +v[ki] / 9 : 0;
      const fv = cfg.facets(m); this.F.forEach((d, k) => { this.fac[k][i] = fv[d] || 0; });
      const p = pct(m.vc); this.pop[i] = p;
      // Rating confidence: the average shrunk toward a typical score by vote count, so a few hype votes can't win.
      const vb = (m.va * m.vc + P.mean * P.votes) / (m.vc + P.votes);
      this.qBase[i] = clamp((vb - P.floor) / P.span, .03, 1) ** 2 * (0.4 + Math.log10(m.vc + 10) / P.vcDiv);
      // Hidden-gem version: trusts smaller vote counts, cares less about fame and more about the score.
      const vg = (m.va * m.vc + P.mean * P.votes / 5) / (m.vc + P.votes / 5);
      this.qGem[i] = clamp((vg - P.floor - .5) / P.span, .02, 1) ** 2.5 * (m.vc >= P.minGem ? 1 : .15) * (1.15 - .7 * p);
      if (m.fr) { if (!this.groups.has(m.fr)) this.groups.set(m.fr, []); this.groups.get(m.fr)[m.fo] = i; }
    });
    // Library-wide average profile, so long-term taste is "what you like more than most", not "what most films are".
    this.mean = new Float32Array(C);
    for (let i = 0; i < n; i++) for (let c = 0; c < C; c++) this.mean[c] += this.vec[i * C + c] / n;
    this.facMean = this.fac.map(a => a.reduce((s, x) => s + x, 0) / n);
    // Rare traits are specific requests: asking for sport or music says more than asking for action, which is everywhere.
    const rare = [...this.mean].map(x => (1 / (x + .08)) ** (cfg.rarity ?? .5)), avg = rare.reduce((a, b) => a + b, 0) / C;
    this.rare = new Float32Array(rare.map(x => x / avg));
    this.lt = null;
    this.reset();
  }

  reset() { this.u = Object.fromEntries(this.DIMS.map(d => [d, 0])); this.hist = []; this.passed = []; this.shown = new Set(); this.W = null; }
  // An answer: the chosen option's traits count fully; the options passed over count a little against theirs.
  answer(options, k) {
    const chosen = options[k][1], delta = { ...chosen };
    options.forEach((o, j) => { if (j !== k) for (const [d, v] of Object.entries(o[1])) if (!(d in chosen) && v > 0) delta[d] = (delta[d] || 0) - PASSED_OVER * v; });
    this.add(delta); this.hist.push(delta);
  }
  undo() { const d = this.hist.pop(); if (d) this.add(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, -v]))); }
  add(traits) { for (const [d, v] of Object.entries(traits)) if (d in this.u) this.u[d] += v; this.W = null; }
  // "Not feeling it": titles much like this one fade for the rest of the game.
  pass(m) { const i = this.idx.get(m?.id); if (i != null) this.passed.push(i); this.W = null; }
  // Long-term lean from the lists: watchlist counts most, seen a little, turned-down titles against.
  taste({ saved = [], seen = [], passed = [] } = {}) {
    const C = this.C.length, acc = new Float32Array(C);
    let w = 0;
    const put = (ids, k) => { for (const id of ids) { const i = this.idx.get(id); if (i == null) continue; w += Math.abs(k); for (let c = 0; c < C; c++) acc[c] += k * (this.vec[i * C + c] - this.mean[c]); } };
    put(saved, 1); put(seen.slice(-120), .35); put(passed.slice(-60), -.5);
    const nrm = Math.hypot(...acc);
    this.lt = w >= 2 && nrm > 0 ? { v: acc.map(x => x / nrm), k: .35 * Math.min(1, w / 6) } : null;
    this.W = null;
  }

  cos(i, j) {
    const C = this.C.length; let s = 0;
    for (let c = 0; c < C; c++) s += this.vec[i * C + c] * this.vec[j * C + c];
    return s / ((this.len[i] * this.len[j]) || 1);
  }
  // How alike two titles feel: trait profile first, then shared genres.
  alike(i, j) {
    const a = this.m[i].g, b = this.m[j].g, sh = a.filter(x => b.includes(x)).length;
    return .6 * this.cos(i, j) + .4 * sh / (a.length + b.length - sh || 1);
  }
  // What should come before this title, and has it been seen?
  franchise(i) {
    const m = this.m[i];
    if (m.sq === 2) return .05;                                  // recap and compilation films: never the place to start
    if (!m.fo) return 1;
    const g = this.groups.get(m.fr) || [], before = g.slice(0, m.fo).filter(j => j != null);
    if (!before.length) return 1;
    const prev = this.m[before[before.length - 1]];
    if (this.excluded.has(prev.id)) return 1.35;                 // seen the one before: a natural next watch
    if (before.some(j => this.excluded.has(this.m[j].id))) return 1.1;
    return this.cfg.followUp(m, prev);
  }

  score() {
    const u = this.u, C = this.C.length, n = this.m.length, cfg = this.cfg;
    const cu = new Float32Array(this.C.map((d, c) => u[d] * (u[d] > 0 ? this.rare[c] : 1)));
    let pos = 0; for (const x of cu) if (x > 0) pos += x;
    if (this.lt) { const mag = Math.hypot(...cu) || 1; for (let c = 0; c < C; c++) cu[c] += this.lt.k * mag * this.lt.v[c]; }
    let want = 0; for (const x of cu) if (x > 0) want += x;
    const conf = Math.min(1, pos / 4), kRej = cfg.rej ?? .8, kOff = cfg.off ?? .35;
    const fu = this.F.map(d => u[d]), fz = Math.sqrt(1 + fu.reduce((s, x) => s + Math.abs(x), 0));
    const gem = clamp(((u.obscure || 0) - (u.popular || 0)) / 2.5, -1, 1);
    const ctx = { u, light: u.light >= 1.5 && u.dark + u.fear <= .5, dark: u.dark + u.fear >= 3 && u.light <= 0 };
    const W = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const m = this.m[i];
      if (this.excluded.has(m.id) || this.shown.has(m.id)) continue;
      let has = 0, rej = 0, off = 0;
      for (let c = 0; c < C; c++) { const f = this.vec[i * C + c], x = cu[c]; if (x > 0) has += x * f; else { rej -= x * f; off += f * f * (x < 0 ? 0 : 1); } }
      const sim = want ? (has - kRej * rej) / want - kOff * off / C : 0;
      let fac = 0; for (let k = 0; k < fu.length; k++) if (fu[k]) fac += fu[k] * (this.fac[k][i] - this.facMean[k]);
      const q = gem > 0 ? this.qBase[i] * (1 - gem) + this.qGem[i] * gem * 1.2 : this.qBase[i] * (1 + .5 * -gem * this.pop[i]);
      let w = q ** (cfg.qPow ?? 1) * Math.exp(cfg.kFit * sim * conf + cfg.kFacet * fac / fz);
      // Warnings: graphic content and small children's films stay out unless the answers point there.
      const kid = this.kid[i], harsh = this.harsh[i];
      if (kid >= .6) w *= u.light >= 2.5 && !ctx.dark ? 1 : .3; else if (kid >= .4) w *= u.light >= 1.5 ? .9 : .6;
      if (ctx.light && harsh >= .5) w *= .3; else if (harsh >= .7 && u.dark < 1.5 && u.fear < 1.5) w *= .7;
      if (ctx.dark && kid >= .3) w *= .3;
      w *= cfg.adjust(m, u, ctx) * this.franchise(i);
      for (const p of this.passed) { w *= Math.exp(-5 * Math.max(0, this.alike(i, p) - .55)); if (m.fr && m.fr === this.m[p].fr) w *= .3; }
      if (this.recent.has(m.id)) w *= .35;
      if (this.saved.has(m.id)) w *= 1.25;
      W[i] = w;
    }
    return (this.W = W);
  }

  // The strongest titles, best first, with at most one per franchise and no near-duplicates crowding the top.
  order(k, pool = 60) {
    const W = this.W || this.score();
    const top = [];
    for (let i = 0; i < W.length; i++) if (W[i] > 0) top.push(i);
    top.sort((a, b) => W[b] - W[a]);
    const cand = top.slice(0, pool), out = [], fr = new Set();
    while (out.length < k && cand.length) {
      let best = -1, bv = -Infinity;
      for (let c = 0; c < cand.length; c++) {
        const i = cand[c], f = this.m[i].fr;
        if (f && fr.has(f)) continue;
        let near = 0; for (const j of out) near = Math.max(near, this.cos(i, j));
        const v = Math.log(W[i]) - 2.5 * Math.max(0, near - .9) / .1;
        if (v > bv) { bv = v; best = c; }
      }
      if (best < 0) break;
      const i = cand.splice(best, 1)[0];
      out.push(i); if (this.m[i].fr) fr.add(this.m[i].fr);
    }
    return out;
  }
  ranked(k = 20) { return this.order(k).map(i => this.m[i]); }
  // A weighted draw from the strongest dozen: good answers lead somewhere good, and not always the same place.
  pick() {
    const W = this.W || this.score(), top = this.order(12);
    if (!top.length) return null;
    const ws = top.map(i => W[i] ** (this.cfg.pickPow ?? 1)), sum = ws.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum, idx = top[0];
    for (let j = 0; j < top.length; j++) { r -= ws[j]; if (r <= 0) { idx = top[j]; break; } }
    this.shown.add(this.m[idx].id); this.W = null;
    return this.m[idx];
  }
  // "More like this": closest in feel, then shared genres and tags, era and type; quality breaks ties.
  similar(m, k = 14) {
    const i = this.idx.get(m.id); if (i == null) return [];
    const g = new Set(m.g), kw = new Set(m.k), me = this.m[i];
    const res = [];
    for (let j = 0; j < this.m.length; j++) {
      const x = this.m[j];
      if (j === i || this.excluded.has(x.id)) continue;
      const shared = x.g.filter(y => g.has(y)).length, sharedK = x.k.filter(y => kw.has(y)).length;
      const gj = shared / (g.size + x.g.length - shared || 1), kj = sharedK / (kw.size + x.k.length - sharedK || 1);
      let s = .55 * this.cos(i, j) + .2 * gj + .15 * kj + .1 * Math.max(0, 1 - Math.abs(x.y - me.y) / 25);
      if (Math.abs(this.kid[i] - this.kid[j]) > .4) s *= .6;
      if (Math.abs(this.harsh[i] - this.harsh[j]) > .5) s *= .75;
      s *= this.cfg.alike ? this.cfg.alike(me, x) : 1;
      s *= .55 + .45 * Math.min(1, this.qBase[j] / .6);
      if (x.fr && x.fr === me.fr) s *= x.fo === (me.fo || 0) + 1 ? 1.15 : .7; // the next entry is a fine suggestion; the rest of the series can wait
      else s *= Math.min(1, this.franchise(j)) ** .5;             // part 3 of something else can wait until you've seen part 1
      res.push([s, j]);
    }
    res.sort((a, b) => b[0] - a[0]);
    const out = [], seenFr = new Map();
    for (const [, j] of res) {
      const f = this.m[j].fr;
      if (f && f !== me.fr && (seenFr.get(f) || 0) >= 1) continue;
      if (f) seenFr.set(f, (seenFr.get(f) || 0) + 1);
      out.push(this.m[j]);
      if (out.length >= k) break;
    }
    return out;
  }
  top(n = 2) { return this.DIMS.filter(d => this.u[d] >= 1.5).sort((a, b) => this.u[b] - this.u[a]).slice(0, n); }
}
