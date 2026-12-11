// @ts-nocheck -- test file: runs the game's own script from public/ with a stub page
/* 🚆 Tsukuba Express Rush (11 Dec 2026): the train points along its own rails on every track.
   The painted train (train-rear.webp) shows its roof running straight up the picture. On the outer tracks that made the
   front look tilted off the rails, so the roof is now slanted toward the vanishing point where all the rails meet.
   This drives a run in Node with the painting "loaded", records how the train is drawn while it stands still on each
   track, and checks that the roof's centre line and the track's rails head for the same point, and that the rear face is
   drawn upright. */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

function standingPoses(W, H) {
  const html = readFileSync('public/txrush/index.html', 'utf8').replace(/\r\n/g, '\n');
  const start = html.indexOf('<script>\n{'), end = html.indexOf('</script>', start);
  let code = html.slice(start + 8, end).trimEnd();
  code = code.slice(0, -1) + `
;globalThis.__stops = [];
{ const _a = arriveStation; arriveStation = function (i) { __stops.push({ i, dist }); return _a.apply(this, arguments); }; }
{ const _t = drawTrain; drawTrain = function (...a) { __rec.on = true; __rec.ops = []; try { return _t.apply(this, a); } finally { __rec.on = false; } }; }
globalThis.__T = { s: () => ({ v, lane, trainX, st, stopT, gi, dist, CX, Y0, F, camX }), SEG, cfg, choose, depart, frame, gantries: () => gantries, LANES, TRAINZ, CAMH, hasTrain: () => !!art.train };
}`;
  let now = 1000; const timers = [];
  const deep = () => { const store = {}; return new Proxy(function () {}, {
    get(t, k) { if (k === Symbol.iterator) return function* () {}; if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (k in store) return store[k]; if (k === 'querySelectorAll') return () => [deep(), deep(), deep()]; return (store[k] = deep()); },
    set(t, k, val) { store[k] = val; return true; }, apply: () => deep(), construct: () => deep() }); };
  const rec = { on: false, ops: [] };
  // the main canvas: records the train's drawing calls; everything else is a no-op
  const ctx = new Proxy({}, { get(t, k) { if (k in t) return t[k]; return (...a) => { if (rec.on && ['save', 'restore', 'translate', 'rotate', 'transform', 'drawImage'].includes(k)) rec.ops.push([k, a]); return deep(); }; }, set(t, k, v) { t[k] = v; return true; } });
  const doc = deep(); doc.getElementById = id => { const el = deep(); if (id === 'c') el.getContext = () => ctx; return el; };
  // pictures "load" at once; the train has the painting's real size
  function Img() { const im = deep(); let src = ''; return new Proxy(im, { get(t, k) { if (k === 'width') return /train-rear/.test(src) ? 257 : 512; if (k === 'height') return /train-rear/.test(src) ? 416 : 512; return im[k]; },
    set(t, k, v) { if (k === 'src') { src = v; timers.push({ at: now, f: () => im.onload && im.onload() }); } else im[k] = v; return true; } }); }
  const sb = { innerWidth: W, innerHeight: H, devicePixelRatio: 1, console, performance: { now: () => now }, requestAnimationFrame() {}, addEventListener() {}, document: doc, __rec: rec,
    location: { hash: '', search: '?embed=1' }, localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), fetch: () => new Promise(() => {}),
    setTimeout: (f, ms) => timers.push({ at: now + (ms || 0), f }), clearTimeout() {}, Image: Img, Path2D: function () { return deep(); },
    speechSynthesis: deep(), SpeechSynthesisUtterance: function () { return deep(); }, AudioContext: function () { return deep(); }, navigator: deep() };
  sb.window = sb;
  vm.createContext(sb); vm.runInContext(code, sb);
  const T = sb.__T; T.cfg.mode = 'tap'; T.cfg.voice = 'off';
  for (const t of timers.splice(0)) t.f();
  T.depart();
  const poses = {}; const plan = [0, 2, 1]; const picked = new Set();
  for (let f = 0; f < 60 * 400; f++) {
    now += 1000 / 60;
    const s0 = T.s(), g = T.gantries()[s0.gi];
    const seg = g ? Math.floor(g.pos / T.SEG) : 0; // signs before station 1 pick track 0, then 2, then 1; a sign of the next stretch waits until we have stopped
    if (g && g.shown && !g.done && !(s0.stopT > 0) && seg <= Math.floor(s0.dist / T.SEG) && !picked.has(s0.gi)) { picked.add(s0.gi); T.choose(plan[seg % 3], 'tap'); }
    for (const t of timers.splice(0)) { if (t.at <= now) t.f(); else timers.push(t); }
    T.frame(now);
    const s = T.s();
    if (s.stopT > 0 && s.v === 0 && Math.abs(s.trainX - T.LANES[s.lane]) < 1e-9 && !(s.lane in poses)) poses[s.lane] = { s, ops: rec.ops.slice() };
    if (s.st === 'end' && s.v === 0) break;
  }
  return { T, poses, stops: sb.__stops };
}

// where the roof and the rear face end up on screen, following the canvas calls drawTrain made
function trainOnScreen(ops) {
  let m = [1, 0, 0, 1, 0, 0]; const stack = []; const draws = [];
  for (const [k, a] of ops) {
    if (k === 'save') stack.push(m); else if (k === 'restore') m = stack.pop();
    else if (k === 'translate') m = mul(m, [1, 0, 0, 1, a[0], a[1]]);
    else if (k === 'rotate') m = mul(m, [Math.cos(a[0]), Math.sin(a[0]), -Math.sin(a[0]), Math.cos(a[0]), 0, 0]);
    else if (k === 'transform') m = mul(m, a);
    else if (k === 'drawImage' && a.length === 9) draws.push({ m, a });
  }
  return draws;
}

describe('Tsukuba Express Rush train heading', () => {
  it('stops once at each station, at the station', () => {
    const { T, stops } = standingPoses(1280, 720);
    expect(stops.map(x => [x.i, x.dist])).toEqual([[1, T.SEG], [2, 2 * T.SEG], [3, 3 * T.SEG]]);
  });
  for (const [W, H] of [[1280, 720], [390, 844], [844, 390]]) it(`points the train along its own rails on every track (${W}x${H})`, () => {
    const { T, poses } = standingPoses(W, H);
    expect(T.hasTrain()).toBe(true);
    expect(Object.keys(poses).sort()).toEqual(['0', '1', '2']);
    for (const lane of [0, 1, 2]) {
      const { s, ops } = poses[lane];
      const draws = trainOnScreen(ops);
      const roof = draws.find(d => d.a[2] === 0), face = draws.find(d => d.a[2] > 0);
      expect(roof && face, 'train drawn as roof + rear face').toBeTruthy();
      // the roof's centre line: from where it meets the rear face up to the top of the picture
      const [, , , , , dx, dy, dw, dh] = roof.a, ys = face.a[6];
      const bottom = apply(roof.m, dx + dw / 2, ys), top = apply(roof.m, dx + dw / 2, dy);
      // the rails of this track run to the vanishing point (CX, Y0)
      const vp = [s.CX, s.Y0];
      const ux = top[0] - bottom[0], uy = top[1] - bottom[1], vx = vp[0] - bottom[0], vy = vp[1] - bottom[1];
      const angle = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) * 180 / Math.PI;
      expect(angle, `track ${lane}: roof vs rails, degrees`).toBeLessThan(0.5);
      // the rear face stays upright: its left edge is vertical on screen
      const fa = face.a, p1 = apply(face.m, fa[5], fa[6]), p2 = apply(face.m, fa[5], fa[6] + fa[8]);
      expect(Math.abs(p2[0] - p1[0]), `track ${lane}: rear face upright`).toBeLessThan(0.01);
    }
  });
});
