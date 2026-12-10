// Tiny WebAudio sound kit for Lumen. Nothing plays until the visitor has clicked or pressed a key,
// and everything respects the header toggle (stored in localStorage).
let ctx = null, unlocked = false, noise = null;
let on = (() => { try { return JSON.parse(localStorage.getItem('matinee-sound') ?? 'true'); } catch { return true; } })();
const unlock = () => { unlocked = true; };
addEventListener('pointerdown', unlock, { once: true, capture: true });
addEventListener('keydown', unlock, { once: true, capture: true });

function ac() {
  if (!on || !unlocked) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, { type = 'triangle', vol = .05, slide = 0, at = 0, attack = .012 } = {}) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .03);
}
function hiss(dur, from, to, vol = .05, at = 0) {
  const c = ac(); if (!c) return;
  if (!noise) { noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .35); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur + .05);
}

export const sfx = {
  get on() { return on; },
  set on(v) { on = !!v; try { localStorage.setItem('matinee-sound', JSON.stringify(on)); } catch {} },
  pop() { tone(420, .1, { slide: 2.2, vol: .05 }); },
  boop() { tone(260, .14, { type: 'sine', slide: 1.7, vol: .07 }); },
  tick() { tone(1500 + Math.random() * 300, .02, { type: 'square', vol: .006, attack: .002 }); },
  chime() { [784, 988, 1319].forEach((f, i) => tone(f, .55, { type: 'sine', vol: .035, at: i * .07 })); },
  tada() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? .8 : .16, { type: 'triangle', vol: .055, at: i * .085 })); },
  spook() { tone(520, .5, { type: 'sine', slide: .45, vol: .05 }); tone(530, .5, { type: 'sine', slide: .44, vol: .03, at: .03 }); },
  whoosh() { hiss(.45, 300, 2400, .06); },
  hum() { [392, 440, 494, 440].forEach((f, i) => tone(f, .3, { type: 'sine', vol: .03, at: i * .32 })); },
  yawn() { tone(330, .7, { type: 'sine', slide: .6, vol: .04 }); },
  snore() { hiss(.9, 180, 320, .025); },
  poof() { hiss(.4, 1200, 260, .07); tone(700, .18, { type: 'sine', slide: .45, vol: .035 }); },
  sneeze() { tone(420, .3, { type: 'sine', slide: 1.9, vol: .035 }); hiss(.32, 2600, 700, .1, .32); tone(300, .12, { type: 'square', slide: .6, vol: .02, at: .32 }); },
  sip() { hiss(.55, 350, 1900, .035); tone(520, .25, { type: 'sine', slide: .7, vol: .03, at: .6 }); },
  damru() { [0, .12, .24, .36].forEach((a, i) => tone(i % 2 ? 190 : 140, .09, { type: 'triangle', vol: .09, at: a })); },
  bell() { [1568, 2093, 1568].forEach((f, i) => tone(f, .7, { type: 'sine', vol: .025, at: i * .09 })); },
  purr() { for (let i = 0; i < 7; i++) tone(i % 2 ? 210 : 180, .1, { type: 'sine', vol: .045, at: i * .085 }); tone(660, .35, { type: 'sine', slide: 1.3, vol: .03, at: .62 }); },
  flute() { [587, 659, 784, 880, 784, 659, 587].forEach((f, i) => tone(f, .42, { type: 'sine', vol: .035, at: i * .42, attack: .06 })); }
};
