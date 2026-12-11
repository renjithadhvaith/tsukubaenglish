// @ts-nocheck -- test file: runs the game's own script from public/ with a stub page
/* 🚆 Tsukuba Express Rush (11 Dec 2026): trains stay on their rails at stations.
   Drives a whole run in Node (tap mode, a sign picked at random, an outer track picked during a stop) and checks that
   no part of a platform lying behind the train is painted over it, and that a train standing at a platform is on a track
   and does not slide sideways. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function run(W, H, seed) {
  const html = readFileSync('public/txrush/index.html', 'utf8').replace(/\r\n/g, '\n');
  const start = html.indexOf('<script>\n{'), end = html.indexOf('</script>', start);
  let code = html.slice(start + 8, end).trimEnd();
  code = code.slice(0, -1) + `
;globalThis.__log = [];
{ const _t = drawTrain; drawTrain = function (...a) { __log.push({ k: 'train' }); return _t.apply(this, a); }; }
{ const _s = station; station = function (i, z, S, lo = 0, hi = 999) { const zFar = Math.min(z + 120, 230, hi), zNear = Math.max(6.5, z - 30, lo); if (zNear < zFar) __log.push({ k: 'st', zFar }); return _s.apply(this, arguments); }; }
globalThis.__T = { s: () => ({ v, lane, trainX, st, stopT, gi }), cfg, choose, depart, frame, gantries: () => gantries, LANES, TRAINZ };
}`;
  let now = 1000; const timers = [];
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const deep = () => { const store = {}; return new Proxy(function () {}, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (k in store) return store[k]; if (k === 'querySelectorAll') return () => [deep(), deep(), deep()]; return (store[k] = deep()); },
    set(t, k, val) { store[k] = val; return true; }, apply: () => deep(), construct: () => deep() }); };
  const sb = { innerWidth: W, innerHeight: H, devicePixelRatio: 1, console, performance: { now: () => now }, requestAnimationFrame() {}, addEventListener() {}, document: deep(),
    location: { hash: '', search: '?embed=1' }, localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), fetch: () => new Promise(() => {}),
    setTimeout: (f, ms) => timers.push({ at: now + (ms || 0), f }), clearTimeout() {}, Image: function () { return deep(); }, Path2D: function () { return deep(); },
    speechSynthesis: deep(), SpeechSynthesisUtterance: function () { return deep(); }, AudioContext: function () { return deep(); }, navigator: deep() };
  sb.window = sb;
  vm.createContext(sb); vm.runInContext(code, sb);
  const T = sb.__T, L = T.LANES; T.cfg.mode = 'tap'; T.cfg.voice = 'off'; T.depart();
  const out = { overTrain: 0, standingOffTrack: 0, standingSlides: 0, offRange: 0, stopPicks: 0, done: false };
  let prev = null; const picked = new Set();
  for (let f = 0; f < 60 * 400 && !out.done; f++) {
    now += 1000 / 60; sb.__log.length = 0;
    const s0 = T.s(), g = T.gantries()[s0.gi];
    if (g && g.shown && !g.done && !picked.has(s0.gi) && rnd() < 0.02) { picked.add(s0.gi); T.choose(Math.floor(rnd() * 3), 'tap'); }
    if (s0.stopT > 0 && s0.stopT < 1.5 && g && g.shown && !g.done && !picked.has('stop' + s0.gi)) { picked.add('stop' + s0.gi); picked.add(s0.gi); T.choose(s0.lane === 0 ? 2 : 0, 'tap'); out.stopPicks++; }
    for (const t of timers.splice(0)) { if (t.at <= now) t.f(); else timers.push(t); }
    T.frame(now);
    const s = T.s(), ti = sb.__log.findIndex(e => e.k === 'train');
    sb.__log.forEach((e, i) => { if (e.k === 'st' && i > ti && e.zFar > T.TRAINZ + 1e-6) out.overTrain++; });
    if (Math.abs(s.trainX) > 3.4 + 1e-6) out.offRange++;
    if (s.stopT > 0 && s.v === 0) { if (!L.some(x => Math.abs(s.trainX - x) < 0.002)) out.standingOffTrack++; if (prev && prev.stopT > 0 && prev.trainX !== s.trainX) out.standingSlides++; }
    prev = s; out.done = s.st === 'end' && s.v === 0;
  }
  return out;
}

describe('Tsukuba Express Rush rails', () => {
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) it(`keeps the train on its rails at stations (${W}x${H})`, () => {
    const r = run(W, H, 7);
    expect(r.done).toBe(true);
    expect(r.stopPicks).toBeGreaterThan(0);
    expect(r).toMatchObject({ overTrain: 0, standingOffTrack: 0, standingSlides: 0, offRange: 0 });
  });
});
