// Lumen: a round, fluffy little peacock who has watched every film ever made from the back row.
// A procedural SVG puppet. Body, feather fan, crest, eyes, brows, mouth, arms, hands, props and beads are damped springs,
// so moods blend, gestures overshoot and settle, and the crest and beads lag behind the body.
// The eyes change shape with the mood (stars, hearts, spirals, >< and tears), and little face marks pop up
// (an anger vein, a sweat drop, blush lines, sparkles).
// Four outfits from the brand art: the classic peacock (trishul and horn), a chai hoodie, a bansuri hood with a third eye,
// and a midnight hood (trishul, damru and Om).
import { sfx } from './sound.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const f1 = n => Math.round(n * 10) / 10;
const S = Math.sin, C = Math.cos;
const INK = '#1d2748', SKIN = '#f8d6bf', GOLD = '#e8b43c', FUR = '#38b49d', FUR2 = '#7fdcc8';
const FOX = '#f28c38', FOX2 = '#ffd1a1', CREAM = '#fff7ef'; // Kiko, the anime host: a little kitsune
const EX = 116, EY = 192; // left eye; the right one is mirrored around x = 150
let uid = 0;

class Spring {
  constructor(v, k = 170, d = 18) { this.v = this.t = v; this.vel = 0; this.k = k; this.d = d; }
  step(dt) { this.vel += (this.k * (this.t - this.v) - this.d * this.vel) * dt; this.v += this.vel * dt; }
}
// [rest value, stiffness, damping]. Low damping = bouncy.
const SPEC = {
  pop: [1, 120, 10], x: [0, 70, 11], y: [0, 110, 12], sq: [1, 320, 11], lean: [0, 90, 10],
  hx: [0, 140, 15], hy: [0, 160, 15], tilt: [0, 120, 12], tip: [0, 70, 4.5], bead: [0, 60, 5],
  gx: [0, 280, 25], gy: [0, 280, 25], open: [1, 1100, 45], eye3: [1, 160, 16], ep: [1, 260, 11],
  sh: [1, 120, 11], lw: [15, 220, 20], lt: [17, 220, 20], lb: [17, 220, 20], rw: [15, 220, 20], rt: [17, 220, 20], rb: [17, 220, 20],
  lby: [0, 200, 15], lba: [0, 200, 15], rby: [0, 200, 15], rba: [0, 200, 15],
  mw: [7, 240, 20], mo: [0, 800, 30], mc: [3, 220, 18], ms: [0, 220, 18], cat: [1, 200, 18],
  blush: [.55, 40, 11], fan: [0, 80, 8], puff: [0, 90, 9], el: [0, 150, 9], er: [0, 150, 9],
  lhx: [98, 160, 14], lhy: [250, 160, 14], rhx: [202, 160, 14], rhy: [250, 160, 14], la: [0, 260, 20], ra: [0, 260, 20]
};

// Faces. eyes [width, top, bottom] (a negative bottom makes a closed, smiling ^ eye); brows [lift, angle] per side
// (angle > 0 raises the inner end: worried; < 0: cross); mouth [width, open, smile, smirk, cat] (cat = the :3 mouth).
// e: special eyes (star, heart, spiral, squeeze, teary); wav: wobbly mouth; marks: vein, sweat, lines, spark.
const FACE = {
  neutral:    { l: [15, 17, 17], r: [15, 17, 17], bl: [0, 0],   br: [0, 0],   m: [7, 0, 3, 0, 1], shine: 1.1 },
  happy:      { l: [15, 18, 13], r: [15, 18, 13], bl: [-5, 3],  br: [-5, 3],  m: [9, 4, 5, 0, 0], blush: .85, tilt: -3, shine: 1.35 },
  delighted: { l: [15, 17, 17], r: [15, 17, 17], bl: [-7, 4],  br: [-7, 4],  m: [11, 9, 6, 0, 0], blush: 1, fan: 1, e: 'star', marks: ['spark', 'lines'] },
  surprised:  { l: [14, 21, 20], r: [14, 21, 20], bl: [-11, 2], br: [-11, 2], m: [5, 8, 0, 0, 0], fan: .6, eye3: 1.3, shine: .7 },
  sly:        { l: [15, 11, 15], r: [15, 13, 15], bl: [2, -7],  br: [-6, 4],  m: [8, 0, 4, 4, 0], tilt: -7, shine: 1 },
  knowing:    { l: [15, 12, 15], r: [15, 12, 15], bl: [-4, 6],  br: [-4, 6],  m: [8, 0, 4, 2, 0], tilt: 5, shine: 1.1 },
  intrigued:  { l: [16, 21, 17], r: [14, 13, 14], bl: [-9, 3],  br: [1, -3],  m: [5, 2, 0, 2, 0], tilt: 8, eye3: 1.2, shine: 1.2 },
  thinking:   { l: [14, 15, 15], r: [14, 15, 15], bl: [-5, 2],  br: [0, -3],  m: [5, 0, -1, -3, 0], tilt: -6, eye3: 1.4, shine: .9 },
  spooked:   { l: [15, 18, 18], r: [15, 18, 18], bl: [-8, 9],  br: [-8, 9],  m: [9, 1.5, -3, 0, 0], blush: .2, fan: .7, e: 'teary', wav: true, marks: ['sweat'], shine: 1.4 },
  amused:     { l: [15, 16, 12], r: [15, 13, 13], bl: [-4, 3],  br: [0, -2],  m: [10, 5, 6, 2, 0], blush: .85, tilt: 4, shine: 1.25 },
  sleepy:     { l: [15, 7, 15],  r: [15, 7, 15],  bl: [3, 2],   br: [3, 2],   m: [4, 1.5, 0, 0, 0], tilt: 9, eye3: 0, shine: .8 },
  cross:     { l: [15, 10, 13], r: [15, 10, 13], bl: [4, -12], br: [4, -12], m: [6, 0, -4, 0, 0], blush: 1, puff: 1, marks: ['vein'] },
  dizzy:     { l: [15, 17, 17], r: [15, 17, 17], bl: [-4, 6],  br: [-4, 6],  m: [9, 3, -1, 3, 0], tilt: 10, e: 'spiral', wav: true },
  flattered: { l: [15, 17, 17], r: [15, 17, 17], bl: [-4, 5],  br: [-4, 5],  m: [7, 0, 4, 0, 1], blush: 1.2, tilt: -8, e: 'heart', marks: ['lines', 'spark'] },
  joy:       { l: [15, 10, -5], r: [15, 10, -5], bl: [-5, 4],  br: [-5, 4],  m: [11, 8, 6, 0, 0], blush: 1, marks: ['lines'] },
  squish:    { l: [15, 17, 17], r: [15, 17, 17], bl: [-5, 4],  br: [-5, 4],  m: [10, 8, 5, 0, 0], blush: 1.1, e: 'squeeze', marks: ['lines'] },
  proud:      { l: [15, 13, 15], r: [15, 13, 15], bl: [-8, -2], br: [-8, -2], m: [8, 0, 5, 3, 0], blush: .9, tilt: -6, fan: 1, marks: ['spark'], shine: 1.25 }
};

// Outfits. props per hand: [prop, resting angle].
export const OUTFITS = {
  classic: { name: 'Peacock', icon: '🦚', arm: SKIN, hand: 'tuft', r: ['trishul', 16], horn: true, beads: true, crest: true, cap: true },
  chai:    { name: 'Chai hoodie', icon: '☕', arm: '#f0893b', hand: 'paw', l: ['chai', 0], hoodie: ['#f0893b', '#cf6a22'], collar: true, beads: true, crest: true, cap: true },
  flute:   { name: 'Bansuri hood', icon: '🎶', arm: '#ead3b5', hand: 'tuft', r: ['flute', 112], hoodie: ['#ead3b5', '#cdb08b'], hood: true, pocket: true, eye3: true },
  mystic:  { name: 'Midnight hood', icon: '🔱', arm: '#2c2c36', hand: 'tuft', l: ['trishul', -16], r: ['damru', 0], hoodie: ['#2c2c36', '#17171d'], hood: true, om: true, beads: true, crest: true, face: 'knowing' }
};

// Kiko's wardrobe (the fox, for anime).
export const FOX_OUTFITS = {
  shrine: { name: 'Shrine fox', icon: '⛩️', arm: CREAM, hand: 'tuft', r: ['gohei', 14], hoodie: [CREAM, '#e0473a'], collar: true, bell: true, mask: true, crest: true, cap: true },
  school: { name: 'School day', icon: '🎒', arm: '#2c3e74', hand: 'paw', l: ['book', -6], hoodie: ['#2c3e74', '#f4f1ea'], collar: true, tie: true, crest: true, cap: true },
  ramen:  { name: 'Ramen hoodie', icon: '🍜', arm: '#ff9fbd', hand: 'paw', l: ['ramen', 0], hoodie: ['#ff9fbd', '#f06f98'], collar: true, crest: true, cap: true },
  night:  { name: 'Moon festival', icon: '🏮', arm: '#3b2f73', hand: 'tuft', r: ['lantern', 0], hoodie: ['#3b2f73', '#271f52'], hood: true, mask: true, crest: true, face: 'knowing' }
};
export const WARDROBES = { peacock: OUTFITS, fox: FOX_OUTFITS };
// Ear positions by mood (the fox only): negative droops them, positive perks them up.
const EARS = { sleepy: -16, spooked: -24, cross: -12, dizzy: -10, thinking: -4, surprised: 9, delighted: 7, intrigued: 5, proud: 4 };

// Gestures: [seconds (Infinity = hold), u => pose]. A pose places the hands (l, r) and can angle the props (la, ra).
// The arms are short and stubby, so a hand aimed further than they reach just stretches toward it.
const REST = { l: [98, 250], r: [202, 250] };
const SH = { l: [90, 226], r: [210, 226] }, REACH = 62;
const GEST = {
  rest:    [Infinity, () => ({})],
  wave:    [1.5, u => ({ r: [240 + S(u * 13) * 12, 160 + C(u * 13) * 5], ra: S(u * 13) * 18 })],
  point:   [1.3, u => ({ r: [268 + S(u * 9) * 5 * Math.max(0, 1 - u), 214], ra: 75, lean: 3 })],
  present: [2.3, () => ({ l: [44, 170], r: [256, 170], la: -25, ra: 25 })],
  chin:    [Infinity, u => ({ l: [112, 252], r: [172, 228 + (S(u * 7) > .5 ? -4 : 0)] })],
  think:   [Infinity, u => ({ l: [112, 252], r: [172, 228 + (S(u * 7) > .5 ? -4 : 0)] })],
  cover:   [1.5, u => ({ l: [118, 194], r: u > .85 ? [196, 226] : [182, 194] })],
  peek:    [1.7, u => u < .9 ? { l: [118, 194], r: [182, 194] } : { l: [60, 196], r: [240, 196], la: -30, ra: 30 }],
  rub:     [1.7, u => ({ l: [140 + S(u * 17) * 6, 248], r: [160 - S(u * 17) * 6, 248] })],
  clap:    [1.4, u => { const k = Math.abs(S(u * 9.5)); return { l: [142 - k * 30, 230], r: [158 + k * 30, 230] }; }],
  jazz:    [1.4, u => ({ l: [56 + S(u * 22) * 4, 178], r: [244 - S(u * 22) * 4, 178], la: S(u * 22) * 15, ra: -S(u * 22) * 15 })],
  shrug:   [1.6, () => ({ l: [60, 222], r: [240, 222], la: -30, ra: 30 })],
  fold:    [2.2, () => ({ l: [178, 248], r: [122, 244] })],
  raise:   [1.4, u => ({ r: [226, 150 + S(u * 10) * 3 * Math.max(0, 1 - u)] })],
  crest:   [1.3, u => ({ r: [196 + S(u * 9) * 5, 160] })],
  stretch: [1.8, () => ({ l: [70, 150], r: [230, 150] })],
  belly:   [1.6, u => ({ l: [124, 256 + S(u * 20) * 2], r: [176, 256 - S(u * 20) * 2] })],
  hug:     [Infinity, () => ({ l: [126, 244], r: [174, 244] })],
  twirl:   [2.2, u => ({ r: [240, 176], ra: u * 900 })],
  conduct: [2.6, u => ({ r: [226 + C(u * 7) * 10, 196 + S(u * 14) * 8], ra: C(u * 7) * 20 })],
  sip:     [2.2, u => u < 1.8 ? { l: [138, 222], la: -40 } : {}],
  play:    [3.2, u => ({ l: [120, 218 + S(u * 8) * 2], r: [184, 218 - S(u * 8) * 2], ra: 0 })],
  rattle:  [1.8, u => ({ r: [234, 180], ra: S(u * 40) * 30 })],
  dance:   [2.4, u => ({ l: [62 + S(u * 8) * 6, 172 + Math.abs(S(u * 8)) * 30], r: [238 + S(u * 8) * 6, 172 + Math.abs(C(u * 8)) * 30] })],
  cheeks:  [1.6, u => ({ l: [104, 214 + S(u * 14) * 2], r: [196, 214 - S(u * 14) * 2] })],
  read:    [2.8, u => ({ l: [128, 212 + S(u * 3) * 2], la: 6 })],
  swing:   [2.2, u => ({ r: [232, 188], ra: S(u * 9) * 22 })]
};

// How Lumen reacts to an answer, by mood: a gesture, body motion, particles and a sound.
const REACT = {
  neutral:   { g: ['raise', 'hug'], go: L => L.loop('nod', .9), snd: 'boop' },
  happy:     { g: ['wave', 'hug', 'cheeks'], go: L => { L.hop(1); L.loop('wiggle', .8); L.burst('heart'); }, snd: 'boop' },
  delighted: { g: ['clap', 'jazz', 'dance'], go: L => { L.hop(3); L.flare(1.8); L.burst('sparkle', 8); }, snd: 'chime' },
  surprised: { g: ['raise', 'jazz'], go: L => { L.hop(1, 1.5); L.burst('bang'); L.s.fan.vel += 6; }, snd: 'pop' },
  sly:       { g: ['rub'], go: L => L.loop('sway', 2.2), snd: 'boop' },
  knowing:   { g: ['fold'], go: L => L.loop('nod', 1.1), snd: 'boop' },
  intrigued: { g: ['chin', 'point'], go: L => { L.loop('leanin', 1.6); L.burst('q'); }, snd: 'pop' },
  thinking:  { g: ['chin'], go: L => L.burst('dots', 3) },
  spooked:   { g: ['cover', 'peek'], go: L => { L.loop('shiver', 1.3); L.burst('sweat'); L.s.y.vel += 140; L.s.fan.vel += 10; }, snd: 'spook' },
  amused:    { g: ['belly'], go: L => { L.tempFace('joy', .8); L.loop('chuckle', 1.6); L.burst('haha'); }, snd: 'boop' }
};

/* ---------- shapes ---------- */
const STAR = 'M0-8L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z';
const HEART = 'M0 6C-7 1-8-3-5-5C-3-6.5-1-5.5 0-3.5C1-5.5 3-6.5 5-5C8-3 7 1 0 6Z';
const DROP = 'M0-6C2-2 4 0 4 2.5A4 4 0 0 1-4 2.5C-4 0-2-2 0-6Z';
const PETAL = 'M0-7C4-4 4 3 0 7C-4 3-4-4 0-7Z';
const SAKURA = 'M0 7C-5 3-6-3-3-7L0-4L3-7C6-3 5 3 0 7Z';
const BELL = 'M0-8C-4-8-6-5-6-1V3L-8 6H8L6 3V-1C6-5 4-8 0-8ZM-2 7A2 2 0 0 0 2 7';
const TUFT = 'M-11-9C-13-17-3-20 1-14C7-20 16-14 13-6C18-1 16 8 10 10L12 19L4 13L1 21L-3 13L-9 19L-9 10C-17 9-18-1-11-9Z';
const STAR5 = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 7.5 : 16; return `${i ? 'L' : 'M'}${f1(C(a) * k)} ${f1(S(a) * k)}`; }).join('') + 'Z';
const SPIRAL = 'M0 0' + Array.from({ length: 34 }, (_, i) => { const a = i * .42, r = 1 + i * .4; return `L${f1(C(a) * r)} ${f1(S(a) * r)}`; }).join('');
const eye = (x, y, w, t, b) => `M${f1(x - w)} ${y}C${f1(x - w)} ${f1(y - t * 1.33)} ${f1(x + w)} ${f1(y - t * 1.33)} ${f1(x + w)} ${y}C${f1(x + w)} ${f1(y + b * 1.33)} ${f1(x - w)} ${f1(y + b * 1.33)} ${f1(x - w)} ${y}Z`;
const brow = (x, y, a, side) => {
  const r = a * Math.PI / 180, dx = 6.5 * C(r), dy = 6.5 * S(r);
  return `M${f1(x + side * dx)} ${f1(y + dy)}Q${f1(x)} ${f1(y - 2.5)} ${f1(x - side * dx)} ${f1(y - dy)}`;
};
const mline = (x, y, w, c, sm, cat) => {
  const ly = y - c * .4 + sm * .5, ry = y - c * .4 - sm * .5, my = y + c * .5 * (1 - cat) - cat * 1.5;
  return `M${f1(x - w)} ${f1(ly)}Q${f1(x - w / 2)} ${f1(y + c * .7)} ${f1(x)} ${f1(my)}Q${f1(x + w / 2)} ${f1(y + c * .7)} ${f1(x + w)} ${f1(ry)}`;
};
const wavy = (x, y, w) => `M${f1(x - w)} ${f1(y)}Q${f1(x - w * .75)} ${f1(y - 3)} ${f1(x - w * .5)} ${f1(y)}T${f1(x)} ${f1(y)}T${f1(x + w * .5)} ${f1(y)}T${f1(x + w)} ${f1(y)}`;
const mouth = (x, y, w, o, c, sm) => {
  const ly = y - c * .5 + sm * .5, ry = y - c * .5 - sm * .5, up = y + c * .5 - o * .45, lo = y + c * .5 + 1.4 + o * 1.5;
  return `M${f1(x - w)} ${f1(ly)}Q${f1(x + sm * .3)} ${f1(up)} ${f1(x + w)} ${f1(ry)}Q${f1(x + sm * .3)} ${f1(lo)} ${f1(x - w)} ${f1(ly)}Z`;
};
function arm(sx, sy, hx, hy, side) {
  const dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1, bend = Math.sqrt(Math.max(0, 32 * 32 - (d / 2) ** 2)) * .6;
  let px = -dy / d, py = dx / d;
  if (Math.abs(px) < .15 ? py < 0 : px * side < 0) { px = -px; py = -py; }
  return `M${sx} ${sy}Q${f1((sx + hx) / 2 + px * bend)} ${f1((sy + hy) / 2 + py * bend)} ${f1(hx)} ${f1(hy)}`;
}
const reach = ([sx, sy], [x, y]) => { const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy); return d > REACH ? [sx + dx / d * REACH, sy + dy / d * REACH] : [x, y]; };
const bez = (a, b, c, d, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); };
// A furry edge through a list of points: a little swept tuft between each pair, pushed away from (cx, cy).
function fur(pts, amp, cx, cy, move = true) {
  let d = move ? `M${f1(pts[0][0])} ${f1(pts[0][1])}` : '';
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], mx = (ax + bx) / 2, my = (ay + by) / 2;
    let nx = mx - cx, ny = my - cy; const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
    const px = mx + nx * amp + (bx - ax) * .22, py = my + ny * amp + (by - ay) * .22;
    d += `Q${f1((ax + px) / 2 + nx * amp * .35)} ${f1((ay + py) / 2 + ny * amp * .35)} ${f1(px)} ${f1(py)}Q${f1((px + bx) / 2 - nx * amp * .1)} ${f1((py + by) / 2 - ny * amp * .1)} ${f1(bx)} ${f1(by)}`;
  }
  return d;
}
// One fluffy peacock feather pointing along +x, from the fan's centre.
function feather(L, fill) {
  const w = L * .17, e = L * .8, P = (x, y) => [L * x, w * y], pts = [];
  for (let i = 0; i <= 7; i++) pts.push(bez(P(.05, 0), P(.3, -.5), P(.62, -1.15), P(.9, -.75), i / 7));
  for (let i = 1; i <= 3; i++) pts.push(bez(P(.9, -.75), P(1.03, -.4), P(1.03, .4), P(.9, .75), i / 3));
  for (let i = 1; i <= 7; i++) pts.push(bez(P(.9, .75), P(.62, 1.15), P(.3, .5), P(.05, 0), i / 7));
  return `<path d="${fur(pts, L * .045, L * .55, 0)}Z" fill="${fill}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M8 0H${f1(e)}" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>`
    + `<ellipse cx="${f1(e)}" rx="${f1(L * .115)}" ry="${f1(w * .6)}" fill="#dcb24c" stroke="${INK}" stroke-width="2"/>`
    + `<ellipse cx="${f1(e)}" rx="${f1(L * .078)}" ry="${f1(w * .4)}" fill="#2bb5b3"/>`
    + `<path d="M${f1(e - L * .05)} ${f1(-w * .2)}C${f1(e)} ${f1(-w * .34)} ${f1(e + L * .05)} ${f1(-w * .14)} ${f1(e + L * .02)} 0C${f1(e + L * .05)} ${f1(w * .14)} ${f1(e)} ${f1(w * .34)} ${f1(e - L * .05)} ${f1(w * .2)}Z" fill="#22347c"/>`;
}
// One fluffy fox tail pointing along +x from the body's centre, with a cream tip.
function foxTail(L) {
  const w = L * .2, P = (x, y) => [L * x, w * y], pts = [];
  for (let i = 0; i <= 8; i++) pts.push(bez(P(.04, 0), P(.25, -.9), P(.62, -1.35), P(.92, -.6), i / 8));
  for (let i = 1; i <= 4; i++) pts.push(bez(P(.92, -.6), P(1.06, -.3), P(1.06, .3), P(.92, .6), i / 4));
  for (let i = 1; i <= 8; i++) pts.push(bez(P(.92, .6), P(.62, 1.35), P(.25, .9), P(.04, 0), i / 8));
  const tip = pts.filter(p => p[0] > L * .84), a = tip[tip.length - 1], b = tip[0];
  const back = [0, 1, 2, 3, 4].map(i => [a[0] + (b[0] - a[0]) * i / 4 - S(i / 4 * Math.PI) * L * .05, a[1] + (b[1] - a[1]) * i / 4]);
  return `<path d="${fur(pts, L * .05, L * .5, 0)}Z" fill="${FOX}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="${fur(tip, L * .05, L * .5, 0)}${fur(back, -L * .035, L * .5, 0, false)}Z" fill="${CREAM}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M${f1(L * .14)} ${f1(-w * .25)}Q${f1(L * .42)} ${f1(-w * .8)} ${f1(L * .66)} ${f1(-w * .6)}" stroke="${FOX2}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
// Big fox ears: the left one; the right is mirrored. Each pivots at its base.
const EAR = `<path d="M-66 20C-74-12-70-46-58-70C-38-56-20-34-10 2Z" fill="${FOX}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-57 8C-61-16-58-40-54-54C-41-43-29-28-22-4Z" fill="#ffc2cc"/>
  <path d="M-60 16C-58 2-53-8-48-14C-46-6-40 2-30 8Z" fill="${CREAM}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
// The fluffy green mane: a furry outer edge over the top of the head, and a hairline with a little widow's peak.
function mane() {
  const out = [];
  for (let i = 0; i <= 18; i++) { const a = (166 + i * (208 / 18)) * Math.PI / 180; out.push([150 + 87 * C(a), 194 + 92 * S(a)]); }
  const inn = [out[18], [222, 216], [216, 186], [206, 158], [190, 140], [170, 134], [150, 146], [130, 134], [110, 140], [94, 158], [84, 186], [78, 216], out[0]];
  return `${fur(out, 6.5, 150, 194)}${fur(inn, -4, 150, 212, false)}Z`;
}
const PROPS = `
  <g data-prop="trishul"><path d="M0 34V-56M-17-84C-19-62-11-56 0-56C11-56 19-62 17-84M0-56V-94" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M0 34V-56M-17-84C-19-62-11-56 0-56C11-56 19-62 17-84M0-56V-94" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-17-92L-21-82H-13ZM17-92L13-82H21ZM0-104L-5-93H5Z" fill="${GOLD}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>
  <g data-prop="chai"><path data-steam d="M-4-34C-8-40 0-44-4-50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path data-steam d="M5-34C1-40 9-44 5-50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-13-26H13L9 4H-9Z" fill="#c0693d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-10-12H10" stroke="#e7a47a" stroke-width="2.5"/>
    <ellipse cy="-26" rx="13" ry="3.6" fill="#7a3f22" stroke="${INK}" stroke-width="2.5"/></g>
  <g data-prop="flute"><rect x="-132" y="-5" width="154" height="10" rx="5" fill="#d9a35a" stroke="${INK}" stroke-width="3"/>
    <path d="M-112-5v10M8-5v10" stroke="#8a5a2b" stroke-width="4"/>${[-30, -46, -62, -78, -94].map(x => `<circle cx="${x}" r="2.2" fill="${INK}"/>`).join('')}</g>
  <g data-prop="damru"><g transform="translate(0 -22)"><path d="M-13-18H13L3 0L13 18H-13L-3 0Z" fill="#b8763f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cy="-18" rx="13" ry="4" fill="#f3dcb2" stroke="${INK}" stroke-width="2.5"/><ellipse cy="18" rx="13" ry="4" fill="#f3dcb2" stroke="${INK}" stroke-width="2.5"/>
    <path d="M0 0C-8 4-14 8-18 14M0 0C8-4 14-8 18-14" stroke="${INK}" stroke-width="1.6" fill="none"/><circle cx="-18" cy="15" r="3.2" fill="${INK}"/><circle cx="18" cy="-15" r="3.2" fill="${INK}"/></g></g>
  <g data-prop="gohei"><path d="M0 30V-70" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M0 30V-70" stroke="#c98a4a" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-2-64L-16-55L-6-49L-18-39L-8-33L-17-23M2-64L16-55L6-49L18-39L8-33L17-23" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M-2-64L-16-55L-6-49L-18-39L-8-33L-17-23M2-64L16-55L6-49L18-39L8-33L17-23" fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/></g>
  <g data-prop="book"><g transform="translate(0 -22) rotate(-8)"><rect x="-17" y="-21" width="34" height="42" rx="3" fill="#ff7aa2" stroke="${INK}" stroke-width="3"/><path d="M-11-21V21" stroke="${INK}" stroke-width="2"/>
    <path d="M-4-9h14M-4-1h10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="${STAR}" transform="translate(4 10) scale(.7)" fill="#ffd23f" stroke="${INK}" stroke-width="1.4"/></g></g>
  <g data-prop="ramen"><path data-steam d="M-7-36C-11-42-3-46-7-52" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path data-steam d="M5-36C1-42 9-46 5-52" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M4-31L22-56M10-30L27-54" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><path d="M4-31L22-56M10-30L27-54" stroke="#c98a4a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-21-24H21C21-8 12 2 0 2C-12 2-21-8-21-24Z" fill="#e0473a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-15-15q15 6 30 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cy="-24" rx="21" ry="5.5" fill="#f7d58b" stroke="${INK}" stroke-width="2.6"/><path d="M-13-24q3-3 6 0t6 0t6 0" stroke="#e2a83a" stroke-width="2" fill="none"/><circle cx="-9" cy="-25" r="3.6" fill="#fff" stroke="#ff7aa2" stroke-width="1.6"/></g>
  <g data-prop="lantern"><path d="M0 26V-30" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0 26V-30" stroke="#8a5a2b" stroke-width="3.5" stroke-linecap="round"/>
    <g transform="translate(0 -52)"><circle data-glow r="30" fill="#ffd27a" opacity=".35"/><path d="M-11-18H11C23-12 23 12 11 18H-11C-23 12-23-12-11-18Z" fill="#e0473a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-17-6H17M-17 6H17" stroke="#b8323a" stroke-width="2"/><rect x="-7" y="-23" width="14" height="5" rx="1.5" fill="${INK}"/><rect x="-7" y="18" width="14" height="5" rx="1.5" fill="${INK}"/></g></g>`;
const hand = (F, F2) => `<g transform="scale(1.15)"><path data-hand="tuft" d="${TUFT}" fill="${F}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path data-hand="tuft" d="M-4-6q3-4 7-2M-6 2q2-3 6-2" stroke="${F2}" stroke-width="2" fill="none" stroke-linecap="round"/></g><g data-hand="paw"><circle r="13" fill="${SKIN}" stroke="${INK}" stroke-width="2.8"/><path d="M-5-4v3M0-5v3M5-4v3" stroke="${INK}" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/></g>`;
// Special eyes, drawn centred on each eye and swapped in by mood.
const EYEFX = side => `
  <path data-e="star" d="${STAR5}" fill="#ffd23f" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><circle data-e="star" cx="-4" cy="-4" r="2.6" fill="#fff"/>
  <path data-e="heart" d="${HEART}" transform="scale(2.15)" fill="#ff4f73" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><circle data-e="heart" cx="-7" cy="-6" r="2.6" fill="#fff"/>
  <path data-e="spiral" data-spin d="${SPIRAL}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path data-e="squeeze" d="${side < 0 ? 'M-9-9L8 0L-9 9' : 'M9-9L-8 0L9 9'}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
  <g data-e="teary"><path d="M-11 11Q0 16 11 11" fill="none" stroke="#bfe6ff" stroke-width="3" stroke-linecap="round"/><path data-tear d="${DROP}" transform="translate(${side * 9} 20) scale(1.3)" fill="#8fd0ff" stroke="${INK}" stroke-width="1.4"/></g>`;

function markup(id, cls, kind) {
  const fox = kind === 'fox', F1 = fox ? FOX : FUR, F2 = fox ? FOX2 : FUR2;
  const back = [], front = [];
  for (let k = -6; k <= 6; k++) back.push(-90 + k * 25);
  for (let k = -4; k <= 3; k++) front.push(-77.5 + k * 25);
  const beads = Array.from({ length: 15 }, (_, i) => { const t = i / 14, x = (1 - t) ** 2 * 96 + 2 * (1 - t) * t * 150 + t * t * 204, y = (1 - t) ** 2 * 222 + 2 * (1 - t) * t * 272 + t * t * 222; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="5"/>`; }).join('');
  const tails = [-4, 4, -3, 3, -2, 2, -1, 1, 0].map((k, i) => `<g data-f="b" data-a="${-90 + k * 19}" data-i="${i}">${foxTail(162)}</g>`).join('');
  const strand = a => `<path transform="rotate(${a})" d="M0 0C-6-10-5-26 0-36C5-26 6-10 0 0Z" fill="${FUR}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const side = (k, x) => `<g data-p="${k}" transform="translate(${x} ${EY})">${EYEFX(x < 150 ? -1 : 1)}</g>`;
  return `<svg class="lumen ${fox ? 'fox' : ''} ${cls || ''}" viewBox="-6 20 312 310" aria-hidden="true">
  <ellipse data-p="shadow" cx="150" cy="294" rx="72" ry="9" fill="${INK}" opacity=".12"/>
  <g data-p="root">
    <g data-p="fan">${fox ? tails : back.map((a, i) => `<g data-f="b" data-a="${a}" data-i="${i}">${feather(150, '#2f6fb5')}</g>`).join('') + front.map((a, i) => `<g data-f="f" data-a="${a}" data-i="${i}">${feather(124, '#2fa89a')}</g>`).join('')}</g>
    <ellipse cx="123" cy="276" rx="18" ry="11" fill="${fox ? FOX : SKIN}" stroke="${INK}" stroke-width="3"/><ellipse cx="177" cy="276" rx="18" ry="11" fill="${fox ? FOX : SKIN}" stroke="${INK}" stroke-width="3"/>
    <g data-p="crest"><g transform="translate(150 112)">${fox ? `<g data-p="earL">${EAR}</g><g data-p="earR"><g transform="scale(-1 1)">${EAR}</g></g>`
      : `${strand(-58)}${strand(-30)}${strand(30)}${strand(58)}<g transform="rotate(-90)">${feather(86, '#2fa89a')}</g>${strand(-12)}${strand(12)}`}</g></g>
    <path d="M150 106C199 106 232 150 233 198C234 244 202 272 150 272C98 272 66 244 67 198C68 150 101 106 150 106Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.4"/>
    <path d="M72 226C88 262 212 262 228 226C220 266 80 266 72 226Z" fill="#efbfa2" opacity=".55"/>
    <path d="M70 228q-6 6-2 13M230 228q6 6 2 13M84 252q-4 5 0 10M216 252q4 5 0 10" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/>
    <g data-p="cap"><path d="${mane()}" fill="${F1}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M106 124q10-9 24-9M170 115q14 0 24 9M78 172q2-16 11-26M222 172q-2-16-11-26M138 106q12-5 24 0M96 136q4-6 10-9M204 136q-4-6-10-9" stroke="${F2}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
    <g data-p="hoodie">
      <path data-p="torso" d="M69 210C65 250 96 273 150 273C204 273 235 250 231 210C210 236 90 236 69 210Z" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path data-p="ribs" d="M86 258C112 272 188 272 214 258" fill="none" stroke-width="4" stroke-linecap="round"/>
      <g data-p="collar"><path d="M70 211C92 242 208 242 230 211" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path data-p="collarIn" d="M70 211C92 242 208 242 230 211" fill="none" stroke-width="12" stroke-linecap="round"/></g>
      <g data-p="strings"><path d="M140 236L137 258M160 236L163 258" stroke="#fff4e6" stroke-width="3" stroke-linecap="round"/><path d="M137 258v5M163 258v5" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
      <path data-p="pocket" d="M118 248C118 244 182 244 182 248L176 266H124Z" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <text data-p="om" x="150" y="264" text-anchor="middle" font-size="22" font-weight="700" fill="${GOLD}" stroke="${INK}" stroke-width=".8">ॐ</text>
    </g>
    ${fox ? `<g data-p="tie"><path d="M150 238L127 227L129 251ZM150 238L173 227L171 251Z" fill="#e0473a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M146 241L139 264L150 257L161 264L154 241Z" fill="#e0473a" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="150" cy="238" r="5.5" fill="#c4323a" stroke="${INK}" stroke-width="2.4"/></g>
    <g data-p="bell"><path d="M112 232Q150 254 188 232" stroke="#e0473a" stroke-width="4.5" fill="none" stroke-linecap="round"/><g transform="translate(150 254) scale(1.25)"><path d="${BELL}" fill="${GOLD}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g></g>` : ''}
    <path data-p="hood" fill-rule="evenodd" d="M150 90C212 90 246 138 246 194C246 222 236 238 224 246C190 254 110 254 76 246C64 238 54 222 54 194C54 138 88 90 150 90ZM150 126C190 126 218 156 218 192C218 226 190 248 150 248C110 248 82 226 82 192C82 156 110 126 150 126Z" stroke="${INK}" stroke-width="3.4"/>
    <g data-p="horn" transform="translate(0 6)"><path d="M60 196C70 238 110 254 150 250C190 246 220 226 236 198C239 204 241 209 243 214C227 248 193 270 150 274C102 278 62 262 44 232Z" fill="#f1c09a" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M98 252l-5 19M206 236l9 13" stroke="${INK}" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>
      <g fill="#dc9c80" stroke="${INK}" stroke-width="1.6"><circle cx="118" cy="263" r="6.5"/><circle cx="150" cy="264" r="6.5"/><circle cx="181" cy="256" r="6"/><circle cx="222" cy="231" r="4.5"/></g>
      <ellipse cx="52" cy="214" rx="17" ry="27" transform="rotate(-28 52 214)" fill="#f1c09a" stroke="${INK}" stroke-width="3.4"/>
      <ellipse cx="52" cy="214" rx="10" ry="18" transform="rotate(-28 52 214)" fill="#b47a62" stroke="${INK}" stroke-width="2.5"/></g>
    <g data-p="beads" fill="#9a5530" stroke="${INK}" stroke-width="1.8">${beads}</g>
    <g data-p="head">
      ${fox ? `<g data-p="mask" transform="translate(212 136) rotate(24) scale(.5)"><path d="M-30-10L-40-48L-10-24ZM30-10L40-48L10-24Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M-33-15C-35 14-18 37 0 41C18 37 35 14 33-15C24-27-24-27-33-15Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-31-38l6 12M31-38l-6 12" stroke="#e0473a" stroke-width="5" stroke-linecap="round"/>
        <path d="M-23-2q8-7 15 0M8-2q7-7 15 0" stroke="#e0473a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-5 25h10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
      <path d="M150 145C144 152 144 160 150 165C156 160 156 152 150 145Z" fill="#e0473a" stroke="${INK}" stroke-width="1.4"/>` : `<path d="M150 152V166" stroke="#e0473a" stroke-width="3.4" stroke-linecap="round"/>`}
      <g data-p="e3"><path data-p="e3eye" fill="${GOLD}" stroke="${INK}" stroke-width="1.6"/><circle data-p="e3p" cx="150" cy="142" r="2.2" fill="${INK}"/></g>
      <g data-p="blush" fill="#ff8f9c"><ellipse cx="97" cy="214" rx="14" ry="8.5"/><ellipse cx="203" cy="214" rx="14" ry="8.5"/></g>
      ${fox ? `<path d="M70 205l14 4M68 216h15M71 227l13-4M230 205l-14 4M232 216h-15M229 227l-13-4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>` : ''}
      <g data-p="brows" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" fill="none"><path data-p="bL"/><path data-p="bR"/></g>
      <g data-p="eyes">
        <g data-p="eN"><path data-p="eL" fill="#1b2552"/><path data-p="eR" fill="#1b2552"/>
          <ellipse data-p="iL" fill="${fox ? '#9a5fd6' : '#4a6fc9'}"/><ellipse data-p="iR" fill="${fox ? '#9a5fd6' : '#4a6fc9'}"/>
          <g fill="#fff"><circle data-p="kL" r="5.8"/><circle data-p="kR" r="5.8"/><circle data-p="sL" r="2.5"/><circle data-p="sR" r="2.5"/><path data-p="tL" d="${STAR}"/><path data-p="tR" d="${STAR}"/></g>
          <g fill="#ff9db0"><circle data-p="dL" r="1.8"/><circle data-p="dR" r="1.8"/></g></g>
        ${side('xL', EX)}${side('xR', 300 - EX)}
      </g>
      <path data-p="mline" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path data-p="mopen" fill="#9b2f3e" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse data-p="tongue" fill="#ff8fa0"/>
      <g data-p="marks">
        <path data-m="vein" d="M-8-3Q-3-3-3-8M3-8Q3-3 8-3M8 3Q3 3 3 8M-3 8Q-3 3-8 3" stroke="#e0473a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path data-m="sweat" d="${DROP}" fill="#8fd0ff" stroke="${INK}" stroke-width="1.2"/>
        <path data-m="lines" d="M90 209l-4 7M97 209l-4 7M104 209l-4 7M196 209l-4 7M203 209l-4 7M210 209l-4 7" stroke="#e8606f" stroke-width="2.3" stroke-linecap="round"/>
        <g data-m="spark" fill="#f7c948" stroke="${INK}" stroke-width="1.4"><path d="${STAR}"/><path d="${STAR}"/></g>
      </g>
    </g>
    <g fill="none" stroke-linecap="round"><path data-p="aLo" stroke="${INK}" stroke-width="30"/><path data-p="aL" stroke-width="23.5"/><path data-p="aRo" stroke="${INK}" stroke-width="30"/><path data-p="aR" stroke-width="23.5"/></g>
    <g data-p="hL"><g data-p="pL">${PROPS}</g>${hand(F1, F2)}</g>
    <g data-p="hR"><g data-p="pR">${PROPS}</g>${hand(F1, F2)}</g>
    <g data-p="fx" font-family="'Baloo 2', Nunito, sans-serif" font-weight="800"></g>
  </g></svg>`;
}

/* ---------- particles ---------- */
const PART = {
  sparkle: (i, n) => { const a = i / n * Math.PI * 2 + rand(-.3, .3), v = rand(90, 160); return { d: STAR, fill: '#f7c948', stroke: true, x: 150 + C(a) * 40, y: 176 + S(a) * 40, vx: C(a) * v, vy: S(a) * v - 30, life: rand(.7, 1.1), g: 60, vr: rand(-260, 260), s0: rand(.9, 1.4), s1: 0 }; },
  sakura: () => ({ d: SAKURA, fill: pick(['#ffc0d3', '#ff9fbd', '#ffe0ea', '#fff']), stroke: true, x: 150 + rand(-40, 40), y: 70, vx: rand(-180, 180), vy: rand(-260, -80), g: 380, life: rand(1.4, 2), vr: rand(-400, 400), wob: 8, s0: 1.3, s1: 1.2 }),
  tuft: () => { const a = rand(-170, -10) * Math.PI / 180; return { html: `<path d="M-8 4C-10-4-4-10 0-6C4-12 12-6 8 2C6 8-6 8-8 4Z" fill="${FOX}" stroke="${INK}" stroke-width="2"/>`, x: 150 + C(a) * 100, y: 196 + S(a) * 100, vx: rand(-30, 30), vy: -20, g: 40, life: 2, wob: 16, vr: rand(-90, 90), s0: 1, s1: 1 }; },
  petal: () => ({ d: PETAL, fill: pick(['#f39a1f', '#f6b92b', '#e8562a', '#ffcf4a']), stroke: true, x: 150 + rand(-40, 40), y: 70, vx: rand(-180, 180), vy: rand(-260, -80), g: 380, life: rand(1.4, 2), vr: rand(-400, 400), wob: 8, s0: 1.1, s1: 1 }),
  bell: () => ({ d: BELL, fill: GOLD, stroke: true, x: 150 + rand(-60, 60), y: 70, vx: rand(-90, 90), vy: rand(-200, -120), g: 360, life: 1.6, vr: rand(-200, 200), s0: 1.4, s1: 1.4 }),
  heart: () => ({ d: HEART, fill: '#ff5d73', stroke: true, x: 210 + rand(-8, 8), y: 158, vx: rand(8, 30), vy: -55, g: -10, life: 1.5, wob: 9, s0: .6, s1: 1.7 }),
  note: () => ({ text: pick(['♪', '♫']), size: 24, fill: INK, x: 226, y: 190, vx: rand(20, 40), vy: -48, life: 1.8, wob: 12, s0: .6, s1: 1.1 }),
  z: () => ({ text: 'z', size: 22, fill: INK, x: 210, y: 140, vx: 22, vy: -30, life: 2.3, wob: 8, s0: .5, s1: 1.7 }),
  bang: () => ({ text: '!', size: 48, fill: '#e0473a', x: 234, y: 110, life: .95, pop: true, s1: 1 }),
  q: () => ({ text: '?', size: 42, fill: '#2fa89a', x: 234, y: 112, life: 1.1, pop: true, s1: 1 }),
  achoo: () => ({ text: 'achoo!', size: 26, fill: INK, x: 242, y: 196, vx: 30, life: 1.1, pop: true, s1: 1 }),
  ahh: () => ({ text: 'ahh~', size: 22, fill: INK, x: 88, y: 176, vx: -10, vy: -14, life: 1.3, pop: true, s1: 1 }),
  haha: () => ({ text: pick(['hehe', 'haha', 'pfft']), size: 22, fill: INK, x: 236, y: 150, vy: -12, life: 1.2, pop: true, s1: 1 }),
  twinkle: () => { const a = rand(-200, 20) * Math.PI / 180, r = rand(120, 165); return { d: STAR, fill: pick(['#fff', '#f7c948', '#ffe08a']), stroke: true, x: 150 + C(a) * r, y: 196 + S(a) * r, life: rand(1, 1.6), pop: true, s1: rand(.6, 1.1), vr: rand(-90, 90) }; },
  sweat: () => ({ d: DROP, fill: '#8fd0ff', stroke: true, x: 220, y: 158, vx: 30, vy: -50, g: 320, life: .9, s0: 1.4, s1: 1.2 }),
  dots: i => ({ circle: 3.5 + i * 2.5, fill: '#fff', stroke: true, x: 210 + i * 14, y: 126 - i * 17, life: 1.3, delay: i * .22, pop: true, s1: 1 }),
  orbit: (i, n) => ({ d: STAR, fill: '#f7c948', stroke: true, orbit: true, ph: i / n * Math.PI * 2, life: 2.3, s0: 1, s1: 1 }),
  feather: () => { const a = rand(-170, -10) * Math.PI / 180; return { html: feather(46, '#2fa89a'), x: 150 + C(a) * 110, y: 196 + S(a) * 110, vx: rand(-30, 30), vy: -20, g: 40, life: 2.4, wob: 22, rot: rand(0, 360), vr: rand(-60, 60), s0: 1, s1: 1 }; },
  puff: (i, n) => { const a = i / n * Math.PI * 2; return { html: `<g fill="#fffaf2" stroke="${INK}" stroke-width="2.5"><circle cx="-8" cy="2" r="9"/><circle cx="7" cy="3" r="8"/><circle cx="0" cy="-5" r="10"/></g>`, x: 150 + C(a) * 70, y: 194 + S(a) * 70, vx: C(a) * 40, vy: S(a) * 40 - 10, life: .9, s0: .6, s1: 2.2 }; },
  snort: () => ({ html: `<g fill="#fffaf2" stroke="${INK}" stroke-width="2"><circle cx="-5" r="6"/><circle cx="5" cy="1" r="5"/><circle cy="-4" r="6"/></g>`, x: 178, y: 220, vx: rand(40, 90), vy: rand(-20, 10), life: .8, s0: .5, s1: 1.8 })
};

/* ---------- the shared clock, pointer and activity ---------- */
const all = new Set();
let px = innerWidth / 2, py = innerHeight / 3, moved = -1e9, active = performance.now(), raf = 0, last = 0, slow = 0, frame = 0;
const touch = () => { active = performance.now(); for (const L of all) L._activity(); };
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; moved = performance.now(); touch(); }, { passive: true });
// On a phone there's no cursor, so the eyes follow your last tap instead.
addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; moved = performance.now(); }, { passive: true });
['pointerdown', 'keydown', 'wheel', 'scroll'].forEach(ev => addEventListener(ev, touch, { passive: true }));
function tick(now) {
  const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now;
  // If frames are slow (a busy phone), draw every other frame. The springs still step every frame.
  slow = slow * .95 + (raw > .024 ? .05 : 0); frame++;
  const drawNow = slow < .5 || frame % 2 === 0;
  for (const L of all) { if (!L.svg.isConnected) { L.destroy(); continue; } L.update(dt, now); if (L.visible && drawNow) L.draw(); }
  raf = all.size ? requestAnimationFrame(tick) : 0;
}

export class Lumen {
  // o: { cls, outfit, idle, sleep, poke, enter, onPoke(n), onWake() }
  constructor(host, o = {}) {
    this.o = { idle: true, sleep: true, poke: true, enter: true, ...o };
    this.kind = o.kind === 'fox' ? 'fox' : 'peacock'; this.W = WARDROBES[this.kind];
    host.innerHTML = markup(++uid, o.cls, this.kind);
    this.svg = host.querySelector('svg');
    this.el = {}; this.svg.querySelectorAll('[data-p]').forEach(n => { this.el[n.dataset.p] = n; });
    this.mk = {}; this.svg.querySelectorAll('[data-m]').forEach(n => { this.mk[n.dataset.m] = n; });
    this.efx = ['xL', 'xR'].map(k => [...this.el[k].querySelectorAll('[data-e]')]);
    this.spins = [...this.svg.querySelectorAll('[data-spin]')]; this.tears = [...this.svg.querySelectorAll('[data-tear]')];
    this.sparks = [...this.mk.spark.children];
    this.feathers = [...this.svg.querySelectorAll('[data-f]')].map(el => ({ el, a: +el.dataset.a, i: +el.dataset.i, back: el.dataset.f === 'b' }));
    this.s = Object.fromEntries(Object.entries(SPEC).map(([k, [v, kk, d]]) => [k, new Spring(v, kk, d)]));
    Object.assign(this, { t: 0, base: 'neutral', face: 'neutral', faceTilt: 0, faceFan: 0, mouthBase: 0, mouthT: 0, g: null, baseG: 'rest', eyeMode: null, wav: false,
      lookAt: null, lookUntil: 0, talkUntil: 0, nextBlink: rand(1, 3), blinkAt: -1, squeezeUntil: 0, nextIdle: rand(2.5, 5), busyUntil: 0,
      sleeping: false, thinking: false, nextZ: 0, nextDots: 0, pokes: 0, pokeAt: -9, fanUntil: 0, hoverSince: 0, rect: null, rectAt: -1, petCool: 0, nextTwinkle: 2, wagUntil: 0,
      parts: [], loops: [], timers: [], visible: true });
    this._outfit(this.W[o.outfit] ? o.outfit : Object.keys(this.W)[0]);
    this.mood('neutral');
    if (this.o.poke) {
      this.svg.classList.add('pokeable'); this.svg.addEventListener('pointerdown', () => this.poke());
      // Petting: rub back and forth over Lumen and it melts.
      let lx = null, ly = null, amt = 0, at = 0;
      this.svg.addEventListener('pointermove', e => {
        const now = performance.now();
        if (now - at > 450) { amt = 0; lx = null; }
        if (lx != null) amt += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
        lx = e.clientX; ly = e.clientY; at = now;
        if (amt > 520 && this.t > this.petCool) { amt = 0; this.pet(); }
      }, { passive: true });
    }
    this.io = new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }); this.io.observe(this.svg);
    if (this.o.enter && !reduced) this.enter();
    all.add(this);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  destroy() { all.delete(this); this.io.disconnect(); }

  /* ----- public ----- */
  mood(name) {
    if (name === 'neutral' && this.W[this.outfit].face) name = this.W[this.outfit].face;
    this.base = FACE[name] ? name : 'neutral'; this._face(this.base); return this;
  }
  tempFace(name, sec) { this._face(name); this.after(sec, () => { if (this.face === name) this._face(this.base); }); return this; }
  preview(name) { if (!this.sleeping && !this.thinking) this._face(name); }
  unpreview() { if (!this.sleeping && !this.thinking) this._face(this.base); }
  gesture(name, dur) { const g = GEST[name]; if (g) this.g = { fn: g[1], t0: this.t, dur: dur ?? g[0] }; return this; }
  hold(name) { this.baseG = GEST[name] ? name : 'rest'; this.g = null; return this; }
  look(gx, gy, sec = 1.2) { this.lookAt = [gx, gy]; this.lookUntil = this.t + sec; return this; }
  after(sec, fn) { this.timers.push([this.t + sec, fn]); }
  loop(kind, dur, a = 1) { this.loops.push({ kind, t0: this.t, dur, a }); return this; }
  hop(n = 1, p = 1) { for (let i = 0; i < n; i++) this.after(i * .3, () => { this.s.y.vel -= 240 * p; this.s.sq.vel += 2.8 * p; }); return this; }
  flare(sec = 1.6) { this.fanUntil = this.t + sec; this.s.fan.vel += 4; return this; }
  get outfitName() { return this.outfit; }
  // Costume change: a puff of smoke, a spin, and a new outfit.
  wear(name, anim = true) {
    if (!this.W[name] || name === this.outfit) return this;
    if (!anim || reduced) { this._outfit(name); this.mood(this.base); return this; }
    this.wake(true); this.loop('spin', .8); this.burst('puff', 8); this.hop(1, 1.3); sfx.poof();
    this.after(.32, () => { this._outfit(name); this.mood('neutral'); this.tempFace('delighted', 1.3); this.flare(1.2); this.burst('sparkle', 6); });
    this.busyUntil = this.t + 2.2;
    return this;
  }
  react(m) {
    this.wake(true);
    const R = REACT[m] || REACT.neutral, g = pick(R.g);
    this.mood(m); this.gesture(g, GEST[g][0] === Infinity ? 1.9 : undefined);
    if (!reduced) R.go(this);
    if (R.snd) sfx[R.snd]();
    this.busyUntil = this.t + 3;
    return this;
  }
  present() {
    this.wake(true); this.mood('delighted'); this.gesture('present'); this.hop(2, .8); this.flare(2.6);
    this.after(.3, () => { this.burst('petal', coarse ? 16 : 26); this.burst('sparkle', 8); this.burst('bell', 2); });
    sfx.tada(); this.after(.4, () => sfx.bell()); this.busyUntil = this.t + 3.5;
    return this;
  }
  think(on) {
    this.thinking = on;
    if (on) { this.wake(true); this._face('thinking'); this.hold('think'); this.nextDots = this.t + .4; sfx.whoosh(); }
    else { this.hold('rest'); this._face(this.base); }
    return this;
  }
  // Called for every typed character so the mouth, head and brows move with the words.
  speak(ch) {
    if (this.sleeping) this.wake(true);
    this.talkUntil = this.t + .4;
    if (/[aeiouy]/i.test(ch)) this.mouthT = rand(5, 8);
    else if (/[a-z0-9]/i.test(ch)) this.mouthT = Math.max(this.mouthT, rand(2, 4));
    else if (/[.!?…,]/.test(ch)) this.mouthT = 0;
    if (reduced) return;
    if (ch === ' ' && Math.random() < .3) { this.s.hy.vel += rand(-28, 28); this.s.tilt.vel += rand(-34, 34); }
    if (ch === '!') { this.s.y.vel -= 90; this.s.sq.vel += 1.2; this.s.lby.vel -= 90; this.s.rby.vel -= 90; this.s.fan.vel += 2; }
    if (ch === '?') { this.s.tilt.vel += 80; this.s.rby.vel -= 110; }
  }
  burst(type, n = 1) {
    if (reduced || !this.visible) return;
    if (this.kind === 'fox') type = { petal: 'sakura', feather: 'tuft', bell: 'sakura' }[type] || type;
    for (let i = 0; i < n; i++) {
      const p = { x: 0, y: 0, vx: 0, vy: 0, g: 0, vr: 0, rot: 0, wob: 0, s0: 1, s1: 1, delay: 0, age: 0, ph: rand(0, 6), ...PART[type](i, n) };
      const el = document.createElementNS(NS, p.text ? 'text' : p.html ? 'g' : p.circle ? 'circle' : 'path');
      if (p.text) { el.textContent = p.text; el.setAttribute('font-size', p.size); el.setAttribute('text-anchor', 'middle'); el.setAttribute('dominant-baseline', 'central'); el.setAttribute('stroke', '#fff'); el.setAttribute('stroke-width', 4); el.setAttribute('paint-order', 'stroke'); }
      else if (p.html) el.innerHTML = p.html;
      else if (p.circle) el.setAttribute('r', p.circle);
      else el.setAttribute('d', p.d);
      if (p.fill) el.setAttribute('fill', p.fill);
      if (p.stroke) { el.setAttribute('stroke', INK); el.setAttribute('stroke-width', 2); el.setAttribute('stroke-linejoin', 'round'); }
      el.setAttribute('opacity', 0);
      this.el.fx.appendChild(el); p.el = el; this.parts.push(p);
    }
  }
  enter() { this.s.pop.v = 0; this.s.y.v = 50; this.after(.35, () => { if (!this.g) { this.gesture('wave'); this._face('happy'); this.after(1.4, () => this._face(this.base)); } }); this.busyUntil = 2; }
  sleep() {
    if (this.sleeping) return;
    this.sleeping = true; this._face('sleepy'); this.hold('hug'); this.nextZ = this.t + .6; sfx.yawn();
  }
  wake(quiet) {
    if (!this.sleeping) return false;
    this.sleeping = false; this.hold('rest'); this._face(this.base);
    if (!quiet) { this.tempFace('surprised', 1); this.s.y.vel -= 320; this.s.sq.vel += 3; this.s.fan.vel += 10; this.burst('bang'); sfx.pop(); this.busyUntil = this.t + 2.5; this.after(.9, () => this.o.onWake?.()); }
    return true;
  }
  pet() {
    this.wake(true);
    this.petCool = this.t + 4; this.pokes = 0;
    this.tempFace('joy', 1.4); this.after(1.4, () => { this.tempFace('flattered', 1.4); this.burst('heart', 2); });
    this.loop('wiggle', 2.2, .8); this.s.blush.vel += 4; this.s.sq.vel -= 2; this.flare(2.2);
    this.burst('heart', 3); this.burst('sparkle', 4); sfx.purr(); this.wagUntil = this.t + 2.6;
    this.busyUntil = this.t + 3.2;
    this.o.onPet?.();
  }
  poke() {
    if (this.wake()) return;
    const s = this.s, t = this.t;
    this.pokes = t - this.pokeAt < 4 ? this.pokes + 1 : 1; this.pokeAt = t;
    const n = this.pokes;
    s.sq.vel -= 6; s.y.vel += 80;
    navigator.vibrate?.(n >= 4 ? [12, 40, 12] : 10);
    if (n === 1) { this.tempFace('squish', 1.3); this.loop('jelly', 1); this.burst('haha'); this.after(1.3, () => { this.tempFace('flattered', 1.2); this.burst('heart'); }); sfx.boop(); }
    else if (n === 2) { this.tempFace('surprised', 1.1); this.hop(1, 1.3); this.burst('bang'); this.gesture('jazz'); s.fan.vel += 12; sfx.pop(); }
    else if (n === 3) { this.tempFace('cross', 1.9); this.gesture('fold'); this.burst('snort'); sfx.boop(); }
    else if (n === 4) { this.tempFace('delighted', 1.4); this.loop('spin', 1); this.burst('feather', 3); this.burst('sparkle', 5); sfx.whoosh(); }
    else { this.tempFace('dizzy', 2.4); this.burst('orbit', 4); this.loop('woozy', 2.4); sfx.boop(); }
    this.busyUntil = t + 2.6;
    this.o.onPoke?.(n);
  }

  /* ----- internals ----- */
  _outfit(name) {
    const o = this.W[name], E = this.el, show = (el, on) => el && el.setAttribute('display', on ? 'inline' : 'none');
    this.outfit = name; this.svg.dataset.outfit = name;
    show(E.crest, o.crest); show(E.cap, o.cap); show(E.hoodie, o.hoodie); show(E.hood, o.hood); show(E.beads, o.beads); show(E.horn, o.horn);
    show(E.collar, o.collar); show(E.tie, o.tie); show(E.bell, o.bell); show(E.mask, o.mask); show(E.strings, o.hoodie && !o.om && !o.tie && !o.bell); show(E.pocket, o.pocket); show(E.om, o.om); show(E.e3, o.eye3);
    if (o.hoodie) { E.torso.setAttribute('fill', o.hoodie[0]); E.ribs.setAttribute('stroke', o.hoodie[1]); E.collarIn.setAttribute('stroke', o.hoodie[1]); E.hood.setAttribute('fill', o.hoodie[0]); }
    E.aL.setAttribute('stroke', o.arm); E.aR.setAttribute('stroke', o.arm);
    for (const side of ['l', 'r']) {
      const h = E[side === 'l' ? 'hL' : 'hR'], prop = o[side];
      h.querySelectorAll('[data-hand]').forEach(n => show(n, n.dataset.hand === o.hand));
      h.querySelectorAll('[data-prop]').forEach(n => show(n, prop && n.dataset.prop === prop[0]));
    }
    this.restA = { l: o.l?.[1] || 0, r: o.r?.[1] || 0 };
    this.steam = [...E.hL.querySelectorAll('[data-steam]')];
  }
  _face(name) {
    const f = FACE[name] || FACE.neutral, s = this.s, E = this.el;
    this.face = name;
    [s.lw.t, s.lt.t, s.lb.t] = f.l; [s.rw.t, s.rt.t, s.rb.t] = f.r;
    [s.lby.t, s.lba.t] = f.bl; [s.rby.t, s.rba.t] = f.br;
    [s.mw.t, this.mouthBase, s.mc.t, s.ms.t, s.cat.t] = f.m;
    s.el.t = s.er.t = EARS[name] || 0;
    s.blush.t = f.blush ?? .55; s.sh.t = f.shine ?? 1.15; s.eye3.t = f.eye3 ?? 1; s.puff.t = f.puff || 0;
    this.faceFan = f.fan || 0; this.faceTilt = f.tilt || 0; this.wav = !!f.wav;
    const mode = f.e || '';
    if (mode !== this.eyeMode) {
      this.eyeMode = mode; if (mode) s.ep.v = .2;
      E.eN.setAttribute('display', !mode || mode === 'teary' ? 'inline' : 'none');
      for (const list of this.efx) for (const n of list) n.setAttribute('display', n.dataset.e === mode ? 'inline' : 'none');
    }
    const marks = new Set(f.marks || []);
    for (const k in this.mk) this.mk[k].setAttribute('display', marks.has(k) ? 'inline' : 'none');
    this.svg.dataset.mood = name;
  }
  _activity() { if (this.sleeping) this.wake(); }
  _idle(now) {
    const t = this.t, quiet = (now - active) / 1000;
    if (this.o.sleep && !this.sleeping && !this.thinking && quiet > 50 && t > this.talkUntil) this.sleep();
    if (this.sleeping) { if (t > this.nextZ) { this.burst('z'); this.nextZ = t + 1.5; } return; }
    if (this.thinking) { if (t > this.nextDots) { this.burst('dots', 3); this.nextDots = t + 1.5; } return; }
    if (this.o.idle && t > this.nextTwinkle && !this.sleeping) { this.burst('twinkle'); this.nextTwinkle = t + rand(1.6, 3.4); }
    if (!this.o.idle || t < this.nextIdle || t < this.busyUntil || t < this.talkUntil || this.g) return;
    this.nextIdle = t + rand(3, 6.5);
    if (this.hoverSince && now - this.hoverSince > 1500) { this.hoverSince = now + 6000; return this.idle('shy'); }
    const extra = { classic: [['twirl', 1.4], ['crest', .8]], chai: [['sip', 2.4]], flute: [['play', 2.4]], mystic: [['rattle', 2]],
      shrine: [['twirl', 1.2]], school: [['read', 2]], ramen: [['sip', 2.4]], night: [['swing', 2]] }[this.outfit] || [];
    if (this.kind === 'fox') extra.push(['twitch', 2.2], ['wag', 1.6]);
    const acts = [['glance', 2.4], ['blink2', 1], ['preen', 1], ['sneeze', .6], ['dance', .8], ['peek', .7], ['hum', .8], ['bounce', 1.3], ['wiggle', 1.2], ['notice', 1.1], ['tilt', 1], ['cheeks', .4],
      ['stretch', quiet > 20 ? 1.4 : .2], ['wave', now - moved < 1500 ? .7 : 0], ...extra];
    let r = Math.random() * acts.reduce((a, x) => a + x[1], 0);
    for (const [name, w] of acts) { if ((r -= w) <= 0) return this.idle(name); }
  }
  idle(name) {
    const t = this.t, s = this.s;
    switch (name) {
      case 'glance': { const side = pick([-1, 1]); this.look(side * rand(.6, 1), rand(-.5, .3), rand(.7, 1.3)); if (Math.random() < .5) this.after(1.3, () => this.look(-side * rand(.5, .9), rand(-.3, .3), .8)); break; }
      case 'blink2': this.blinkAt = t; this.nextBlink = t + .22; break;
      case 'preen': this.flare(2); this.tempFace('proud', 2); this.loop('sway', 2, .6); this.after(.45, () => { s.tip.vel += 170; this.burst('sparkle', 4); sfx.bell(); }); break;
      case 'sneeze':
        this.tempFace('intrigued', .95); this.look(0, -.4, .9); s.sq.vel += 1.5;
        this.after(.55, () => { s.sq.vel += 2; this.tempFace('squish', .5); });
        this.after(.95, () => { s.y.vel -= 220; s.sq.vel -= 7; s.fan.vel += 14; s.tip.vel += 200; this.mouthT = 9; this.burst('achoo'); this.burst('snort'); this.burst('feather', 2); this.tempFace('dizzy', .8); sfx.sneeze(); });
        break;
      case 'dance': this.gesture('dance'); this.tempFace('happy', 2.4); this.loop('groove', 2.4); this.flare(2.2); sfx.hum(); this.after(.4, () => this.burst('note')); this.after(1.4, () => this.burst('note')); break;
      case 'peek': this.gesture('peek'); this.after(.9, () => { this.tempFace('delighted', 1); this.burst('sparkle', 3); sfx.pop(); }); break;
      case 'hum': this.gesture('conduct'); this.tempFace('happy', 2.6); this.loop('hum', 2.6); sfx.hum();
        for (let i = 0; i < 5; i++) this.after(i * .5, () => { this.burst('note'); this.mouthT = 2.5; }); break;
      case 'stretch': this.gesture('stretch'); this.tempFace('sleepy', 1.7); s.sq.vel += 3; this.flare(1.4); this.after(.45, () => { this.mouthT = 9; sfx.yawn(); }); this.after(.9, () => { this.mouthT = 9; }); break;
      case 'wave': this.gesture('wave'); this.tempFace('happy', 1.5); break;
      case 'shy': this.tempFace('flattered', 1.8); this.gesture('cheeks'); this.loop('wiggle', 1.4, .7); this.look(rand(-.8, .8), .5, 1.2); this.burst('heart'); break;
      case 'bounce': this.tempFace('happy', 1.2); this.hop(2, .7); break;
      case 'wiggle': this.tempFace(pick(['happy', 'amused']), 1.6); this.loop('wiggle', 1.6); s.blush.vel += 2; break;
      case 'notice': this.look(0, 0, 1.6); this.tempFace('delighted', 1.4); this.hop(1, .6); this.burst('sparkle', 3); sfx.pop(); break;
      case 'tilt': this.tempFace('intrigued', 1.6); this.loop('tilt', 1.6); this.burst('q'); break;
      case 'cheeks': this.gesture('cheeks'); this.tempFace('squish', 1.4); this.loop('jelly', 1.2, .6); break;
      case 'twirl': this.gesture('twirl'); this.look(.7, -.6, 2.2); this.after(2.2, () => this.burst('sparkle', 4)); break;
      case 'crest': this.gesture('crest'); this.tempFace('proud', 1.4); this.after(.45, () => { s.tip.vel += 170; }); break;
      case 'sip': this.gesture('sip'); this.after(.5, () => { this.squeezeUntil = this.t + .5; this.tempFace('happy', 1.6); sfx.sip(); });
        this.after(1.7, () => { this.burst('ahh'); s.blush.vel += 3; s.y.vel -= 60; }); break;
      case 'play': this.gesture('play'); this.tempFace('happy', 3.2); this.look(.6, -.3, 3); this.loop('hum', 3.2); sfx.flute();
        for (let i = 0; i < 6; i++) this.after(.2 + i * .45, () => this.burst('note')); break;
      case 'twitch': { const k = pick(['el', 'er']); s[k].vel += pick([-1, 1]) * 520; this.after(.35, () => { s[k].vel -= 300; }); if (Math.random() < .5) this.tempFace('intrigued', .9); break; }
      case 'wag': this.wagUntil = t + 1.8; this.tempFace(pick(['happy', 'delighted']), 1.8); this.loop('wiggle', 1.8, .5); break;
      case 'read': this.gesture('read'); this.tempFace('intrigued', 2.2); this.look(-.25, .7, 2.2);
        this.after(2.2, () => { this.tempFace('surprised', 1.2); this.burst('bang'); this.s.el.vel += 300; this.s.er.vel -= 300; sfx.pop(); }); break;
      case 'swing': this.gesture('swing'); this.tempFace('happy', 2.2); this.loop('sway', 2.2, .6); sfx.bell(); this.after(1.1, () => { sfx.bell(); this.burst('twinkle'); }); break;
      case 'rattle': this.gesture('rattle'); this.tempFace('amused', 1.8); this.loop('groove', 1.8, .6); sfx.damru(); this.after(.9, () => sfx.damru()); this.after(1.7, () => this.burst('sparkle', 3)); break;
    }
  }
  update(dt, now) {
    const s = this.s; this.t += dt; const t = this.t;
    for (let i = this.timers.length - 1; i >= 0; i--) if (t >= this.timers[i][0]) { const fn = this.timers[i][1]; this.timers.splice(i, 1); fn(); }
    // Pointer: where it is relative to Lumen's eyes, and whether it is hovering over Lumen. The box is re-measured a few times a second.
    let gx = 0, gy = 0;
    if (this.visible && now - this.rectAt > 300) { this.rect = this.svg.getBoundingClientRect(); this.rectAt = now; }
    const r = this.visible ? this.rect : null;
    if (r) {
      const over = !coarse && px > r.left && px < r.right && py > r.top && py < r.bottom && now - moved < 3000;
      this.hoverSince = over ? (this.hoverSince || now) : 0;
      if (now - moved < 6000) { gx = clamp((px - (r.left + r.width / 2)) / 260); gy = clamp((py - (r.top + r.height * .55)) / 260); }
    }
    if (this.lookAt && t < this.lookUntil) [gx, gy] = this.lookAt;
    else if (this.thinking) [gx, gy] = [.2, -1];
    else if (this.sleeping) [gx, gy] = [0, .6];
    this._idle(now);
    // Pose from the current gesture.
    let pose;
    if (this.g) {
      const u = t - this.g.t0;
      if (u > this.g.dur) { this.g = null; for (const k of ['la', 'ra']) s[k].v = ((s[k].v % 360) + 540) % 360 - 180; }
      else pose = this.g.fn(u);
    }
    if (!pose) pose = GEST[this.baseG][1](t);
    [s.lhx.t, s.lhy.t] = reach(SH.l, pose.l || REST.l); [s.rhx.t, s.rhy.t] = reach(SH.r, pose.r || REST.r);
    s.la.t = pose.la ?? this.restA.l; s.ra.t = pose.ra ?? this.restA.r;
    // Body loops (sway, shiver, chuckle, ...), each fading out at its end.
    const o = { x: 0, hx: 0, hy: 0, tilt: 0, lean: 0, y: 0, flip: 1 };
    this.loops = this.loops.filter(L => {
      const u = t - L.t0; if (u > L.dur) return false;
      const e = clamp((L.dur - u) / .4, 0, 1) * L.a;
      switch (L.kind) {
        case 'sway': o.lean += S(u * 3.4) * 4 * e; o.tilt += S(u * 3.4 + .5) * 5 * e; break;
        case 'shiver': o.x += S(u * 75) * 1.8 * e; break;
        case 'chuckle': o.hy -= Math.abs(S(u * 16)) * 3 * e; o.tilt += S(u * 8) * 2 * e; break;
        case 'jelly': o.x += S(u * 30) * 2 * e; o.tilt += S(u * 15) * 4 * e; break;
        case 'wiggle': o.lean += S(u * 20) * 5 * e; o.x += S(u * 20) * 2.5 * e; o.tilt += S(u * 10) * 3 * e; break;
        case 'tilt': o.tilt += 14 * e; o.hy += 2 * e; break;
        case 'nod': o.hy += S(u * 11) * 4 * e; break;
        case 'hum': o.tilt += S(u * 3.2) * 6 * e; o.x += S(u * 1.6) * 4 * e; break;
        case 'groove': o.x += S(u * 8) * 7 * e; o.lean += S(u * 8) * 6 * e; o.y -= Math.abs(C(u * 8)) * 8 * e; break;
        case 'leanin': o.hy += 6 * e; o.tilt += 4 * e; o.lean += 2 * e; break;
        case 'spin': o.flip = C(u * Math.PI * 4); break;
        case 'woozy': o.lean += S(u * 3) * 6 * e; o.tilt += S(u * 3 + 1) * 9 * e; break;
      }
      return true;
    });
    this.flip = o.flip;
    s.gx.t = gx * 7; s.gy.t = gy * 6;
    s.hx.t = gx * 4 + o.hx; s.hy.t = gy * 2.5 + (this.sleeping ? 6 : 0) + o.hy;
    s.tilt.t = this.faceTilt + gx * 3 + o.tilt;
    const fl = reduced ? 0 : 1;
    s.y.t = fl * S(t * 1.25) * 6 + (this.sleeping ? 6 : 0) + o.y;
    s.x.t = fl * S(t * .6) * 3 + o.x;
    s.lean.t = (pose.lean || 0) + o.lean + gx * 1.5;
    s.sq.t = 1 + fl * S(t * (this.sleeping ? .9 : 1.7)) * (this.sleeping ? .035 : .018);
    s.fan.t = this.sleeping ? -.4 : Math.max(this.faceFan, t < this.fanUntil ? 1 : 0) + fl * S(t * .8) * .05;
    // Blinks: every few seconds, sometimes a double.
    if (!this.sleeping && t > this.nextBlink) { this.blinkAt = t; this.nextBlink = t + (Math.random() < .18 ? .24 : rand(2.2, 5.5)); }
    s.open.t = this.sleeping ? .05 : t < this.squeezeUntil ? .08 : t - this.blinkAt < .09 ? 0 : 1;
    this.mouthT = Math.max(0, this.mouthT - dt * 30);
    s.mo.t = Math.max(this.mouthBase, this.mouthT, this.sleeping ? 1.5 + S(t * .9) * 1.5 : 0);
    s.tip.t = clamp(-s.hx.vel * .1 - s.tilt.vel * .22 - s.x.vel * .12 - s.lean.vel * .2, -14, 14);
    s.bead.t = clamp(-s.x.vel * .06 - s.lean.vel * .08, -10, 10);
    // Step the springs (substeps keep the stiff ones stable).
    const n = Math.ceil(dt / (1 / 120)), h = dt / n;
    for (const k in s) { const sp = s[k]; if (reduced && k !== 'open' && k !== 'mo') { sp.v = sp.t; sp.vel = 0; } else for (let i = 0; i < n; i++) sp.step(h); }
    // Particles.
    this.parts = this.parts.filter(p => {
      p.age += dt; if (p.age < p.delay) return true;
      const u = (p.age - p.delay) / p.life;
      if (u >= 1) { p.el.remove(); return false; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      let x = p.x + (p.wob ? S(p.age * 6 + p.ph) * p.wob : 0), y = p.y;
      if (p.orbit) { const a = p.ph + p.age * 4.5; x = 150 + C(a) * 58; y = 100 + S(a) * 13; }
      const sc = p.pop ? p.s1 * (u < .15 ? u / .15 * 1.25 : u < .3 ? 1.25 - (u - .15) / .15 * .25 : 1) : p.s0 + (p.s1 - p.s0) * u;
      p.el.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(p.rot)}) scale(${Math.max(0, sc).toFixed(2)})`);
      p.el.setAttribute('opacity', (u > .7 ? (1 - u) / .3 : 1).toFixed(2));
      return true;
    });
  }
  draw() {
    const s = this.s, E = this.el, v = k => s[k].v, t = this.t;
    const sq = Math.max(.6, v('sq')), pop = Math.max(0, v('pop')), puff = clamp(v('puff'), 0, 1.3);
    const sx = 1 / Math.sqrt(sq) * pop * (this.flip ?? 1) * (1 + puff * .06);
    E.root.setAttribute('transform', `translate(${f1(v('x'))} ${f1(v('y'))}) translate(150 282) rotate(${f1(v('lean') + v('tilt') * .2)}) scale(${sx.toFixed(3)} ${(sq * pop).toFixed(3)}) translate(-150 -282)`);
    this.svg.style.opacity = clamp(pop * 1.4, 0, 1);
    // The feather fan: breathes, sways, flares when proud, droops when sleepy, ripples while thinking.
    const fan = v('fan'), drift = clamp(-s.x.vel * .06 - s.lean.vel * .05, -10, 10), wag = t < this.wagUntil ? S(t * 15) * 9 : 0;
    for (const f of this.feathers) {
      const wave = (t % 6.5) * 16 - 2, pos = (f.a + 165) / 12.5, shim = Math.max(0, 1 - Math.abs(wave - pos) / 2.2) * .07;
      const ripple = (this.thinking ? Math.max(0, S(t * 7 - f.i * .55)) * .08 : 0) + shim;
      const a = -90 + (f.a + 90) * (1 + fan * .13) + S(t * 1.3 + f.i * .8) * (f.back ? 1.6 : 2.4) + drift * (f.back ? .6 : 1) + wag * (1 + (f.a + 90) / 160);
      f.el.setAttribute('transform', `translate(150 196) rotate(${f1(a)}) scale(${(1 + fan * .09 + ripple).toFixed(3)})`);
    }
    const hx = v('hx'), hy = v('hy'), tilt = v('tilt'), tip = clamp(v('tip'), -18, 18);
    E.crest.setAttribute('transform', `translate(${f1(hx * .7)} ${f1(hy * .7)}) rotate(${f1(tilt * .5 + tip * 1.5)} 150 112)`);
    if (E.earL) { E.earL.setAttribute('transform', `rotate(${f1(v('el') - fan * 3)} -40 12)`); E.earR.setAttribute('transform', `rotate(${f1(-v('er') + fan * 3)} 40 12)`); }
    E.head.setAttribute('transform', `translate(${f1(hx)} ${f1(hy)}) rotate(${f1(tilt * .45)} 150 200)`);
    E.beads.setAttribute('transform', `rotate(${f1(v('bead'))} 150 214)`);
    // Eyes: glossy, with a lighter iris, two highlights and a pink glint when open; or a special shape for the mood.
    const gx = v('gx'), gy = v('gy'), op = clamp(v('open'), 0, 1.2);
    E.eyes.setAttribute('transform', `translate(${f1(gx)} ${f1(gy)})`);
    if (!this.eyeMode || this.eyeMode === 'teary') {
      const sh = clamp(v('sh'), .5, 1.6), jit = this.eyeMode === 'teary' ? S(t * 9) * .9 : 0;
      for (const [side, x] of [['L', EX], ['R', 300 - EX]]) {
        const k = side === 'L' ? 'l' : 'r', w = v(k + 'w'), et = v(k + 't') * op, eb = v(k + 'b') * op, shine = et > 9 && eb > 8;
        E['e' + side].setAttribute('d', eye(x, EY, w, et, eb));
        E['i' + side].setAttribute('cx', x); E['i' + side].setAttribute('cy', f1(EY + eb * .45)); E['i' + side].setAttribute('rx', f1(w * .68)); E['i' + side].setAttribute('ry', f1(Math.max(.1, eb * .42))); E['i' + side].setAttribute('opacity', shine ? 1 : 0);
        // Highlights grow when Lumen is happy or moved, shrink to pinpoints when startled, and glisten gently.
        const g = S(t * 2.3 + (side === 'L' ? 0 : 1.7)) * .5 * sh;
        E['k' + side].setAttribute('cx', f1(x - w * .3 + jit + g)); E['k' + side].setAttribute('cy', f1(EY - et * .38 + jit)); E['k' + side].setAttribute('r', f1(5.6 * sh)); E['k' + side].setAttribute('opacity', shine ? 1 : 0);
        E['s' + side].setAttribute('cx', f1(x + w * .38)); E['s' + side].setAttribute('cy', f1(EY + eb * .36)); E['s' + side].setAttribute('r', f1(2.4 * sh)); E['s' + side].setAttribute('opacity', shine ? 1 : 0);
        const tw = sh > 1.15 && shine ? Math.max(0, S(t * 2.6 + (side === 'L' ? 0 : 2))) : 0;
        E['t' + side].setAttribute('transform', `translate(${f1(x + w * .42)} ${f1(EY - et * .5)}) rotate(${f1(t * 60)}) scale(${(tw * .55).toFixed(2)})`);
        E['d' + side].setAttribute('cx', f1(x - w * .42)); E['d' + side].setAttribute('cy', f1(EY + eb * .5)); E['d' + side].setAttribute('opacity', shine ? 1 : 0);
      }
    }
    if (this.eyeMode) {
      const ep = Math.max(0, v('ep')), pulse = this.eyeMode === 'heart' ? 1 + Math.max(0, S(t * 9)) * .12 : this.eyeMode === 'star' ? 1 + S(t * 6) * .05 : 1;
      const sc = this.eyeMode === 'teary' ? 1 : ep * pulse;
      E.xL.setAttribute('transform', `translate(${EX} ${EY}) scale(${sc.toFixed(3)})`); E.xR.setAttribute('transform', `translate(${300 - EX} ${EY}) scale(${sc.toFixed(3)})`);
      if (this.eyeMode === 'spiral') this.spins.forEach((n, i) => n.setAttribute('transform', `rotate(${f1((i ? -1 : 1) * t * 420)})`));
      if (this.eyeMode === 'star') this.efx.forEach(list => list[0].setAttribute('transform', `rotate(${f1(S(t * 3) * 8)})`));
      if (this.eyeMode === 'teary') this.tears.forEach((n, i) => { const ph = (t * .8 + i * .5) % 1; n.setAttribute('transform', `translate(${(i ? 1 : -1) * 9} ${f1(16 + ph * 12)}) scale(${(1.3 * (1 - ph * .5)).toFixed(2)})`); n.setAttribute('opacity', (1 - ph).toFixed(2)); });
    }
    // Face marks.
    if (this.mk.vein.getAttribute('display') !== 'none') this.mk.vein.setAttribute('transform', `translate(212 146) scale(${(1 + Math.abs(S(t * 10)) * .25).toFixed(2)})`);
    if (this.mk.sweat.getAttribute('display') !== 'none') this.mk.sweat.setAttribute('transform', `translate(216 ${f1(160 + (t * 6 % 6))}) scale(1.5)`);
    if (this.mk.spark.getAttribute('display') !== 'none') this.sparks.forEach((n, i) => n.setAttribute('transform', `translate(${i ? 226 : 76} ${i ? 150 : 158}) rotate(${f1(t * 90 * (i ? -1 : 1))}) scale(${(.8 + Math.abs(S(t * 4 + i * 1.5)) * .5).toFixed(2)})`));
    E.brows.setAttribute('transform', `translate(${f1(gx * .5)} ${f1(gy * .4)})`);
    E.bL.setAttribute('d', brow(EX, 168 + v('lby') - (v('lt') - 17) * .5, v('lba'), -1));
    E.bR.setAttribute('d', brow(300 - EX, 168 + v('rby') - (v('rt') - 17) * .5, v('rba'), 1));
    // Mouth: a closed line (smile, :3 or wobbly) that opens into a mouth with a tongue when talking.
    const mo = Math.max(0, v('mo')), mk = clamp((mo - .6) / 1.6, 0, 1), mx = 150 + gx * .5, my = 214 + gy * .4, mw = v('mw'), mc = v('mc'), ms = v('ms');
    E.mline.setAttribute('d', this.wav ? wavy(mx, my, mw) : mline(mx, my, mw, mc, ms, clamp(v('cat'), 0, 1))); E.mline.setAttribute('opacity', (1 - mk).toFixed(2));
    E.mopen.setAttribute('d', mouth(mx, my, mw, mo, mc, ms)); E.mopen.setAttribute('opacity', mk.toFixed(2));
    E.tongue.setAttribute('cx', f1(mx + ms * .3)); E.tongue.setAttribute('cy', f1(my + mc * .5 + mo * .7)); E.tongue.setAttribute('rx', f1(mw * .5)); E.tongue.setAttribute('ry', f1(mo * .3)); E.tongue.setAttribute('opacity', mk.toFixed(2));
    E.blush.setAttribute('opacity', clamp(v('blush'), 0, 1).toFixed(2));
    if (this.outfit === 'flute') { const o3 = clamp(v('eye3'), 0, 1.5) * op; E.e3eye.setAttribute('d', eye(150, 142, 8, 5 * o3, 5 * o3)); E.e3p.setAttribute('opacity', o3 > .4 ? 1 : 0); E.e3p.setAttribute('cx', f1(150 + gx * .25)); }
    // Short stubby arms, hands and props.
    const lx = v('lhx'), ly = v('lhy'), rx = v('rhx'), ry = v('rhy');
    const al = arm(SH.l[0], SH.l[1], lx, ly, -1), ar = arm(SH.r[0], SH.r[1], rx, ry, 1);
    E.aL.setAttribute('d', al); E.aLo.setAttribute('d', al); E.aR.setAttribute('d', ar); E.aRo.setAttribute('d', ar);
    E.hL.setAttribute('transform', `translate(${f1(lx)} ${f1(ly)})`); E.hR.setAttribute('transform', `translate(${f1(rx)} ${f1(ry)})`);
    E.pL.setAttribute('transform', `rotate(${f1(v('la'))})`); E.pR.setAttribute('transform', `rotate(${f1(v('ra'))})`);
    if (/^(chai|ramen)$/.test(this.W[this.outfit].l?.[0])) this.steam.forEach((p, j) => { const ph = (t * .7 + j * .5) % 1; p.setAttribute('transform', `translate(${f1(S(t * 3 + j) * 2)} ${f1(-ph * 14)})`); p.setAttribute('opacity', ((1 - ph) * .9).toFixed(2)); });
    const up = clamp(-v('y') / 40, -1, 1);
    E.shadow.setAttribute('rx', f1(72 - up * 14)); E.shadow.setAttribute('opacity', (.12 - up * .04).toFixed(3));
  }
}
