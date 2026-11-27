// @ts-nocheck -- checked by Learning Hub tests (Node route bot + Chromium); skip strict type rules for this game file
/* 🚲 Tsukuba 3D Ride: follow directions on a bike through a small 3D town (Mt. Tsukuba behind, a rocket at the space center).
   Modes: 👂 Listen & Do (one command at a time) · 🗺️ Listen to the way (the whole route, then ride it) · 🗣️ Tell the way (a friend gives directions).
   3D: three.js (MIT) loaded from a CDN only when this game opens (never in the main app bundle). Our own town, bike and code. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { useLocks } from '../lib/locks';
import {
  countProfileCustomizations,
  getActiveRideProfile,
  placeWithArticle,
  resolvePlaceName,
  useRidePlaces,
  type RideTownProfile,
} from '../lib/ridePlaces';
import { speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { useStudentPreview } from '../lib/view';
import { RidePlacesEditor } from '../components/RidePlacesEditor';
import './ride3d.css';

/* ================= pure engine (no DOM) ================= */
export const N = 4; /* 4×4 blocks, corners 0..4 */
const DX = [0, 1, 0, -1], DY = [1, 0, -1, 0]; /* d: 0 north, 1 east, 2 south, 3 west */
const NUMW = ['zero', 'one', 'two', 'three', 'four'];
const ORD = ['', 'first', 'second', 'third', 'fourth'];
export type Pos = { x: number; y: number; d: number };
export type Act = 'S' | 'L' | 'R';
export const START: Pos = { x: 2, y: 0, d: 0 };
export { DX, DY };
export function rideStep(p: Pos, a: Act): Pos | null {
  if (a === 'L') return { x: p.x, y: p.y, d: (p.d + 3) % 4 };
  if (a === 'R') return { x: p.x, y: p.y, d: (p.d + 1) % 4 };
  const x = p.x + DX[p.d], y = p.y + DY[p.d];
  return x < 0 || y < 0 || x > N || y > N ? null : { x, y, d: p.d };
}
/** the block (cell) ahead on the left / right of a corner */
export function sideCell(p: Pos, side: 'left' | 'right'): number {
  const fx = DX[p.d], fy = DY[p.d]; const sx = side === 'left' ? -fy : fy, sy = side === 'left' ? fx : -fx;
  const cx = Math.floor(p.x + 0.5 * fx + 0.5 * sx), cy = Math.floor(p.y + 0.5 * fy + 0.5 * sy);
  return cx < 0 || cy < 0 || cx >= N || cy >= N ? -1 : cy * N + cx;
}
export type Route = { acts: Act[]; side: 'left' | 'right'; cell: number; lines: string[]; cmds: { say: string; want: Act | 'STOP' }[] };
/** a random route to a cell that holds a place; style 2 = "Turn right at the second corner." */
export function makeRoute(places: Record<number, unknown>, rnd: () => number, style: 1 | 2 = 1, maxLegs = 2, avoid?: Set<number>): Route | null {
  for (let t = 0; t < 400; t++) {
    let p: Pos = { ...START }; const acts: Act[] = []; const legs: { turn?: 'L' | 'R'; n: number }[] = [];
    const nLegs = maxLegs > 1 && rnd() < 0.8 ? maxLegs : 1; let ok = true; /* most routes have a turn */
    for (let L = 0; L < nLegs; L++) {
      let turn: 'L' | 'R' | undefined;
      if (L > 0) { turn = rnd() < 0.5 ? 'L' : 'R'; p = rideStep(p, turn)!; acts.push(turn); }
      const n = 1 + Math.floor(rnd() * 3); let q: Pos | null = p;
      for (let k = 0; k < n && q; k++) q = rideStep(q, 'S');
      if (!q) { ok = false; break; }
      for (let k = 0; k < n; k++) acts.push('S');
      p = q; legs.push({ turn, n });
    }
    if (!ok) continue;
    const side: 'left' | 'right' = rnd() < 0.5 ? 'left' : 'right';
    const cell = sideCell(p, side);
    if (cell < 0 || places[cell] == null || (avoid && avoid.has(cell) && t < 300)) continue; /* new places first */
    /* spoken route */
    const lines: string[] = [];
    legs.forEach((g, i) => {
      const nx = legs[i + 1];
      /* style 2: "Turn right at the second corner." = straight n blocks + the next turn (that turn is not said again) */
      if (g.turn && !(style === 2 && i > 0)) lines.push('Turn ' + (g.turn === 'L' ? 'left' : 'right') + '.');
      if (style === 2 && nx && nx.turn) lines.push('Turn ' + (nx.turn === 'L' ? 'left' : 'right') + ' at the ' + ORD[g.n] + ' corner.');
      else lines.push('Go straight for ' + NUMW[g.n] + ' block' + (g.n > 1 ? 's' : '') + '.');
    });
    lines.push('Stop.', 'It’s on your ' + side + '.');
    /* one-at-a-time commands for 👂 Listen & Do */
    const cmds = acts.map(a => ({ say: a === 'S' ? 'Go straight.' : a === 'L' ? 'Turn left.' : 'Turn right.', want: a as Act | 'STOP' }));
    cmds.push({ say: 'Stop.', want: 'STOP' });
    return { acts, side, cell, lines, cmds };
  }
  return null;
}
/** where a list of actions ends (null = left the roads) */
export function runActs(acts: Act[]): Pos | null { let p: Pos | null = { ...START }; for (const a of acts) { if (!p) return null; p = rideStep(p, a); } return p; }

/* ---------- places ---------- */
type Kind = 'station' | 'school' | 'hospital' | 'park' | 'library' | 'museum' | 'post' | 'police' | 'fire' | 'shop' | 'shrine' | 'temple' | 'castle'
  | 'church' | 'aquarium' | 'stadium' | 'zoo' | 'fun' | 'pool' | 'rocket' | 'dome' | 'house' | 'tower';
export type Place = { w: string; p: string; kind: Kind; target: boolean; baseW?: string };
const KINDS: [RegExp, Kind][] = [[/station$/, 'station'], [/school|academy|gakuen/, 'school'], [/hospital/, 'hospital'], [/\bpark$/, 'park'], [/library/, 'library'],
  [/museum/, 'museum'], [/post office/, 'post'], [/police/, 'police'], [/fire station/, 'fire'], [/shrine/, 'shrine'], [/temple/, 'temple'],
  [/castle/, 'castle'], [/church/, 'church'], [/aquarium/, 'aquarium'], [/stadium|gym/, 'stadium'], [/zoo/, 'zoo'], [/amusement/, 'fun'], [/pool/, 'pool']];
export function kindOf(w: string): Kind {
  const x = w.toLowerCase();
  if (x.includes('police')) return 'police'; if (x.includes('fire station')) return 'fire';
  for (const [re, k] of KINDS) if (re.test(x)) return k;
  return 'shop';
}
const DEFAULT_PLACES: [string, string][] = [['park', '🌳'], ['elementary school', '🏫'], ['station', '🚉'], ['hospital', '🏥'], ['library', '📚'], ['post office', '🏤'],
  ['supermarket', '🛒'], ['bookstore', '📖'], ['restaurant', '🍴'], ['museum', '🏛️'], ['bakery', '🥖'], ['flower shop', '💐']];
const SKIP = /^(house|bus stop|home)$/i;
export function townPlaces(all: Item[], profile: RideTownProfile | null = getActiveRideProfile()): Place[] {
  const isPic = (p: string) => !!p && !p.startsWith('#') && !/^[A-Za-z]/.test(p);
  const seen = new Set<string>();
  const rawBase: { w: string; p: string }[] = [];
  const src = all.filter(i => /town|places/i.test(i.group || '') && isPic(i.p) && !SKIP.test(i.w));
  for (const it of (src.length >= 6 ? src : DEFAULT_PLACES.map(([w, p]) => ({ w, p })))) {
    const k = it.w.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    rawBase.push({ w: it.w, p: it.p });
  }

  const hiddenSet = new Set(profile?.hidden || []);
  const visibleBase = rawBase.filter(it => !hiddenSet.has(it.w.toLowerCase()));
  const activeBase = visibleBase.length + (profile?.added.length || 0) >= 4 ? visibleBase : rawBase;

  const out: Place[] = activeBase.map(it => {
    const renamed = resolvePlaceName(it.w, profile);
    const baseKind = kindOf(it.w);
    return {
      w: renamed,
      p: it.p,
      kind: baseKind !== 'shop' ? baseKind : kindOf(renamed),
      target: true,
      baseW: it.w,
    };
  });

  if (profile?.added?.length) {
    for (const ad of profile.added) {
      if (!ad.w.trim()) continue;
      out.push({
        w: ad.w.trim(),
        p: ad.p || '🏫',
        kind: kindOf(ad.w),
        target: true,
        baseW: ad.w.trim(),
      });
    }
  }
  return out;
}
/** 16 blocks: up to 12 lesson places + Tsukuba landmarks + houses */
export function buildTown(places: Place[], rnd: () => number, profile: RideTownProfile | null = getActiveRideProfile()): Record<number, Place> {
  const pick = places.slice(); for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = pick[i]; pick[i] = pick[j]; pick[j] = t; }
  const chosen = pick.slice(0, 12);
  const spaceName = resolvePlaceName('Space Center', profile);
  const expoName = resolvePlaceName('Expo Center', profile);
  const extra: Place[] = [
    { w: spaceName, p: '🚀', kind: 'rocket', target: false, baseW: 'Space Center' },
    { w: expoName, p: '🔭', kind: 'dome', target: false, baseW: 'Expo Center' },
  ];
  const cells = Array.from({ length: N * N }, (_v, i) => i); for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
  const town: Record<number, Place> = {};
  [...chosen, ...extra].forEach((pl, k) => { if (k < cells.length) town[cells[k]] = pl; });
  cells.forEach(c => { if (!town[c]) town[c] = { w: 'house', p: '🏠', kind: rnd() < 0.5 ? 'house' : 'tower', target: false }; });
  return town;
}
export function targetsOf(town: Record<number, Place>): Record<number, Place> {
  const t: Record<number, Place> = {}; Object.keys(town).forEach(k => { const pl = town[+k]; if (pl && pl.target) t[+k] = pl; }); return t;
}
/** fixed lines (also made by the voice notebook) */
export function rideFixedLines(): string[] {
  const out = ['Go straight.', 'Turn left.', 'Turn right.', 'Stop.', 'It’s on your left.', 'It’s on your right.', 'Oops! No road.', 'Listen again.'];
  [1, 2, 3, 4].forEach(n => out.push('Go straight for ' + NUMW[n] + ' block' + (n > 1 ? 's' : '') + '.'));
  [1, 2, 3, 4].forEach(n => ['left', 'right'].forEach(s => out.push('Turn ' + s + ' at the ' + ORD[n] + ' corner.')));
  return out;
}
export const placeLines = (w: string) => {
  const np = placeWithArticle(w);
  return ['Let’s go to ' + np + '.', 'This is ' + np + '.', 'Where is ' + np + '?'];
};

/* ================= three.js scene ================= */
const THREE_URLS = ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://unpkg.com/three@0.170.0/build/three.module.min.js'];
let threeP: Promise<any> | null = null;
export function loadThree(): Promise<any> {
  if (!threeP) threeP = (async () => {
    for (const u of THREE_URLS) { try { const url = u; return await import(/* @vite-ignore */ url); } catch { /* try the next CDN */ } }
    threeP = null; throw new Error('3D library did not load');
  })();
  return threeP;
}
const B = 14; /* block size in world units */
const BS = 0.8; /* building scale: room for a sidewalk, and the bike camera can see past them */
const ROAD = 3.6;
const wx = (x: number) => (x - N / 2) * B;
const wz = (y: number) => -(y - N / 2) * B;
const yaw = (d: number) => -d * Math.PI / 2;
export function lowEnd(): boolean {
  try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3 || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}
function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

export function makeScene(T: any, host: HTMLElement, town: Record<number, Place>, opts: { night: boolean; words: boolean; low: boolean; noSigns?: boolean }) {
  const renderer = new T.WebGLRenderer({ antialias: !opts.low, powerPreference: 'low-power', preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.low ? 1 : 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  host.appendChild(renderer.domElement); renderer.domElement.className = 'rd-canvas';
  const scene = new T.Scene();
  const sky = opts.night ? 0x0d1a3a : 0x9fd8ff;
  scene.background = new T.Color(sky); scene.fog = new T.Fog(sky, 60, 150);
  const cam = new T.PerspectiveCamera(55, 1, 0.5, 400);
  const hemi = new T.HemisphereLight(opts.night ? 0x8899cc : 0xffffff, opts.night ? 0x223344 : 0x88aa66, opts.night ? 0.95 : 1.15); scene.add(hemi);
  const sun = new T.DirectionalLight(opts.night ? 0x99aaff : 0xffffff, opts.night ? 0.35 : 1.3); sun.position.set(30, 60, 20); scene.add(sun);
  let rocketG: any = null; /* the Space Center rocket (🚀 launch) */
  const mats = new Map<string, any>();
  const mat = (c: number, emissive = 0) => { const k = c + ':' + emissive; if (!mats.has(k)) mats.set(k, new T.MeshLambertMaterial({ color: c, emissive: emissive || 0x000000 })); return mats.get(k); };
  const geos: any[] = [];
  const add = (g: any, m: any, x: number, y: number, z: number, parent: any = scene, ry = 0) => { geos.push(g); const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; parent.add(o); return o; };
  const box = (w: number, h: number, d: number, c: number, x: number, y: number, z: number, parent?: any, em = 0) => add(new T.BoxGeometry(w, h, d), mat(c, em), x, y + h / 2, z, parent);
  const cyl = (r1: number, r2: number, h: number, c: number, x: number, y: number, z: number, parent?: any, seg = 12) => add(new T.CylinderGeometry(r1, r2, h, seg), mat(c), x, y + h / 2, z, parent);
  const cone = (r: number, h: number, c: number, x: number, y: number, z: number, parent?: any, seg = 4, ry = Math.PI / 4) => add(new T.ConeGeometry(r, h, seg), mat(c), x, y + h / 2, z, parent, ry);
  const ball = (r: number, c: number, x: number, y: number, z: number, parent?: any, em = 0) => add(new T.SphereGeometry(r, 12, 8), mat(c, em), x, y, z, parent);
  /* ✨ glow kit (our own, no extra library): one soft round texture used for halos, light pools, stars, sparks and flames.
     Additive sprites look like bloom but cost almost nothing, so old tablets stay smooth. */
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(255,255,255,0.8)'); g.addColorStop(0.55, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const halo = (color: number, size: number, x: number, y: number, z: number, op = 0.85, parent: any = scene) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    sp.scale.set(size, size, 1); sp.position.set(x, y, z); parent.add(sp); return sp; };
  /* sparks glow (additive) at night; by day they are drawn normally so they still show on the bright sky */
  const sparkMat = (size: number, glow = opts.night) => new T.PointsMaterial({ size: glow ? size : size * 1.25, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: glow ? T.AdditiveBlending : T.NormalBlending });
  const tree = (x: number, z: number, s = 1, parent?: any) => { cyl(0.25 * s, 0.3 * s, 1.4 * s, 0x8a5a2b, x, 0, z, parent, 6); cone(1.3 * s, 2.8 * s, 0x3f9e4d, x, 1.2 * s, z, parent, 7, 0); };
  /* ground + roads */
  const size = N * B + 70;
  add(new T.PlaneGeometry(size, size), mat(opts.night ? 0x3d6b45 : 0x8fd18b), 0, 0, 0).rotation.x = -Math.PI / 2;
  for (let i = 0; i <= N; i++) {
    box(ROAD, 0.06, N * B + ROAD + 8, 0x5a5f66, wx(i), 0.01, wz(N / 2) + 4);
    box(N * B + ROAD, 0.07, ROAD, 0x5a5f66, 0, 0.01, wz(i));
  }
  { /* centre dashes: one instanced mesh = one draw call */
    const dg = new T.BoxGeometry(0.18, 0.08, 1.2); geos.push(dg);
    const dm = new T.InstancedMesh(dg, mat(0xf4f4f4), (N + 1) * N * 3 * 2); const o = new T.Object3D(); let n = 0;
    for (let i = 0; i <= N; i++) for (let k = 0; k < N; k++) for (let q = 1; q < 4; q++) {
      o.position.set(wx(i), 0.06, wz(k + q / 4)); o.rotation.set(0, 0, 0); o.updateMatrix(); dm.setMatrixAt(n++, o.matrix);
      o.position.set(wx(k + q / 4), 0.07, wz(i)); o.rotation.set(0, Math.PI / 2, 0); o.updateMatrix(); dm.setMatrixAt(n++, o.matrix);
    }
    scene.add(dm);
  }
  /* 🏙️ 26 Nov 2026: a friendlier town (static, drawn only when the camera moves): a pavement round every block,
     zebra crossings at the corners, street lamps by day too, flower beds and a few parked cars */
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) box(B - ROAD + 0.2, 0.12, B - ROAD + 0.2, opts.night ? 0x6f7680 : 0xd9dcd2, wx(i + 0.5), 0.0, wz(j + 0.5));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) box(B - ROAD - 1.6, 0.14, B - ROAD - 1.6, opts.night ? 0x3d6b45 : 0x8fd18b, wx(i + 0.5), 0.01, wz(j + 0.5));
  { const zg = new T.BoxGeometry(0.45, 0.09, 2.2); geos.push(zg); const zn = (N + 1) * (N + 1) * 4 * 5; const zm = new T.InstancedMesh(zg, mat(0xf7f7f7), zn); const o = new T.Object3D(); let n = 0;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let side = 0; side < 4; side++) for (let q = -2; q <= 2; q++) {
      const horiz = side < 2, sg = side % 2 ? 1 : -1; const cx = wx(i) + (horiz ? q * 0.7 : sg * (ROAD / 2 + 1.4)), cz = wz(j) + (horiz ? sg * (ROAD / 2 + 1.4) : q * 0.7);
      o.position.set(cx, 0.05, cz); o.rotation.set(0, horiz ? 0 : Math.PI / 2, 0); o.updateMatrix(); zm.setMatrixAt(n++, o.matrix); }
    zm.count = n; scene.add(zm); }
  if (!opts.night) for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) if ((i + j) % 2 === 1) { cyl(0.09, 0.09, 4.4, 0x6b6f76, wx(i) - 3.3, 0, wz(j) - 3.3, scene, 6); ball(0.32, 0xfff3c8, wx(i) - 3.3, 4.6, wz(j) - 3.3); }
  if (!opts.low) {
    const fl = [0xff7aa8, 0xffd23f, 0xb084ff, 0xff8f4a];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const c = fl[(i * 3 + j) % 4]; const x = wx(i + 0.5) - (B - ROAD) / 2 + 1.1, z = wz(j + 0.5) + (B - ROAD) / 2 - 1.1;
      box(1.4, 0.35, 1.4, 0x7a5232, x, 0.1, z); ball(0.32, c, x - 0.3, 0.65, z); ball(0.3, c, x + 0.35, 0.62, z + 0.2); ball(0.28, 0x4caf50, x, 0.6, z - 0.35); }
    const car = (x: number, z: number, ry: number, c: number) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; box(1.6, 0.8, 3.2, c, 0, 0.3, 0, g); box(1.4, 0.7, 1.7, 0xd8eefc, 0, 1.1, -0.2, g);
      for (const [a, b] of [[-0.8, 1], [0.8, 1], [-0.8, -1], [0.8, -1]]) { const w = cyl(0.38, 0.38, 0.3, 0x222222, a, 0.05, b, g, 10); w.rotation.z = Math.PI / 2; w.position.y = 0.38; } scene.add(g); };
    [[1, 0.25, 0xe53935], [3, 0.7, 0x1e88e5], [0, 2.3, 0xfdd835], [4, 1.6, 0x43a047], [2, 3.7, 0x8e24aa]].forEach(([i, j, c]) => car(wx(i) + (i === 4 ? -2.6 : 2.6), wz(j), 0, c));
  }
  /* start: home + "START" stripes */
  for (let q = -1; q <= 1; q++) box(0.5, 0.1, 1.6, 0xffffff, wx(2) + q, 0.02, wz(0) + 5);
  /* Mt. Tsukuba: two peaks (Nantai-san and Nyotai-san) to the north */
  const mz = wz(N) - 75;
  add(new T.ConeGeometry(30, 34, 9), mat(opts.night ? 0x223a55 : 0x5b8f6a), -12, 17, mz, scene, 0.3);
  add(new T.ConeGeometry(27, 32, 9), mat(opts.night ? 0x223a55 : 0x669c74), 14, 16, mz - 4, scene, 0.9);
  add(new T.ConeGeometry(70, 16, 10), mat(opts.night ? 0x1c3048 : 0x7aae80), 0, 8, mz + 6, scene, 0.2);
  /* trees around the town */
  const nT = opts.low ? 10 : 24;
  for (let k = 0; k < nT; k++) { const a = (k / nT) * Math.PI * 2; tree(Math.cos(a) * (N * B / 2 + 12 + (k % 3) * 4), Math.sin(a) * (N * B / 2 + 12 + (k % 2) * 5), 1 + (k % 3) * 0.25); }
  /* ☁️ day: a few soft clouds and a sun glow (static: drawn only when the camera moves) */
  if (!opts.night) {
    const cg = new T.SphereGeometry(1, 12, 9); geos.push(cg); const cm = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a9bb0, fog: false });
    const nc = opts.low ? 3 : 7;
    for (let k = 0; k < nc; k++) { const a = (k / nc) * Math.PI * 2 + 0.4, R = 62 + (k % 3) * 16; const cl = new T.Group(); cl.position.set(Math.cos(a) * R, 24 + (k % 4) * 4, Math.sin(a) * R);
      [[0, 0, 0, 6], [5.5, -1, 1, 4.5], [-5.5, -1.2, -0.5, 4.2], [2, 2.5, 0, 4], [-2.5, 1.8, 1, 3.6]].forEach(([x, y, z, r]) => { const s = new T.Mesh(cg, cm); s.position.set(x, y, z); s.scale.set(r * 1.3, r, r); cl.add(s); });
      cl.scale.setScalar(1 + (k % 2) * 0.4); scene.add(cl); }
    halo(0xfff2b0, 46, 60, 95, -170, 0.75);
  }
  /* night: street lamps + stars */
  if (opts.night) {
    const poolG = new T.PlaneGeometry(9, 9); geos.push(poolG);
    const poolM = new T.MeshBasicMaterial({ map: glowTex, color: 0xffb84a, transparent: true, opacity: opts.low ? 0.4 : 0.55, blending: T.AdditiveBlending, depthWrite: false });
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) if ((i + j) % 2 === 0) { cyl(0.12, 0.12, 4, 0x777777, wx(i) + 2.4, 0, wz(j) + 2.4, scene, 6); ball(0.45, 0xffe9a8, wx(i) + 2.4, 4.2, wz(j) + 2.4, scene, 0xffd36a);
      halo(0xffd27a, 3.4, wx(i) + 2.4, 4.2, wz(j) + 2.4, 0.9); const pool = new T.Mesh(poolG, poolM); pool.rotation.x = -Math.PI / 2; pool.position.set(wx(i) + 2.4, 0.09, wz(j) + 2.4); scene.add(pool); }
    const moon = new T.Mesh(new T.SphereGeometry(5, 20, 14), new T.MeshBasicMaterial({ color: 0xfff4d6, fog: false })); moon.position.set(-70, 78, -150); scene.add(moon); geos.push(moon.geometry);
    halo(0xfff0c0, 34, -70, 78, -150, 0.7);
    const sg = new T.BufferGeometry(); const pts: number[] = [];
    for (let k = 0; k < 400; k++) { const a = Math.random() * Math.PI * 2, e = 0.15 + Math.random() * 1.2; pts.push(Math.cos(a) * 180 * Math.cos(e), 30 + Math.sin(e) * 140, Math.sin(a) * 180 * Math.cos(e)); }
    sg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); geos.push(sg);
    const sc0: number[] = []; for (let k = 0; k < 400; k++) { const t = Math.random(); sc0.push(t < 0.15 ? 1 : 0.85, t < 0.15 ? 0.85 : 0.9, 1); } sg.setAttribute('color', new T.Float32BufferAttribute(sc0, 3));
    const stM = sparkMat(2.4, true); stM.fog = false; stM.sizeAttenuation = true; scene.add(new T.Points(sg, stM));
  }
  /* buildings */
  const signs: Record<number, any> = {}; const groups: Record<number, any> = {};
  const win = opts.night ? 0xffd36a : 0;
  const windows = (g: any, w: number, h: number, d: number, floors: number, x0 = 0, z0 = 0) => {
    for (let f = 0; f < floors; f++) for (let q = -1; q <= 1; q++) box(w * 0.18, 0.7, 0.08, opts.night ? 0xffe6a0 : 0x6fa8dc, x0 + q * w * 0.3, 0.9 + f * (h / floors), z0 + d / 2 + 0.04, g, win);
  };
  const buildOne = (pl: Place, g: any) => {
    const c = [0xf5e6c8, 0xe8d3b9, 0xd9e7f2, 0xf2d6d6, 0xe3f0d8, 0xf0e2f5][hash(pl.w) % 6];
    switch (pl.kind) {
      case 'station': box(8, 3.2, 5, 0xc9d6df, 0, 0, 0, g); box(9, 0.5, 6, 0x2f6fb5, 0, 3.2, 0, g); box(1.6, 5.5, 1.6, 0xc9d6df, 3, 0, 0, g); ball(0.6, 0xffffff, 3, 5, 0.85, g); windows(g, 8, 3.2, 5, 1); break;
      case 'school': box(8.5, 6, 4.5, 0xf2ead8, 0, 0, -0.5, g); box(1.8, 8.5, 1.8, 0xf2ead8, 0, 0, 1.4, g); ball(0.7, 0xffffff, 0, 7.6, 2.35, g); windows(g, 8.5, 6, 4.5, 3, 0, -0.5); break;
      case 'hospital': box(6.5, 8, 5.5, 0xffffff, 0, 0, 0, g); box(2.2, 0.6, 0.2, 0xe23b3b, 0, 6.6, 2.8, g); box(0.6, 2.2, 0.2, 0xe23b3b, 0, 5.8, 2.8, g); windows(g, 6.5, 8, 5.5, 3); break;
      case 'park': [[-2.5, -2], [2.6, -1.5], [-1.5, 2.4], [2.4, 2.5]].forEach(([x, z]) => tree(x, z, 1.1, g)); cyl(1.4, 1.6, 0.6, 0x9ccfff, 0, 0, 0, g, 16); cyl(0.2, 0.2, 1.6, 0xdddddd, 0, 0, 0, g, 8); break;
      case 'library': case 'museum': box(7.5, 4.5, 5, pl.kind === 'library' ? 0xd8c7a7 : 0xe9e4da, 0, 0, -0.5, g); for (let q = -3; q <= 3; q += 1.5) cyl(0.3, 0.3, 4.5, 0xffffff, q, 0, 2.3, g, 8); box(8.3, 0.6, 6, 0xbfb3a0, 0, 4.5, 0, g); add(new T.CylinderGeometry(0.01, 4.2, 1.8, 3), mat(0xbfb3a0), 0, 5.95, 0, g, 0).rotation.z = Math.PI / 2; break;
      case 'post': box(6, 4.5, 5, 0xe8553d, 0, 0, 0, g); box(6.4, 0.5, 5.4, 0xffffff, 0, 4.5, 0, g); windows(g, 6, 4.5, 5, 1); break;
      case 'police': box(5.5, 4.5, 5, 0xf3f6fb, 0, 0, 0, g); box(5.7, 1, 5.2, 0x2a4f9c, 0, 3.4, 0, g); ball(0.45, 0xff2b2b, 0, 4.9, 0, g, 0x880000); windows(g, 5.5, 3, 5, 1); break;
      case 'fire': box(7, 5, 5, 0xd8322b, 0, 0, 0, g); box(1.8, 9, 1.8, 0xd8322b, 3, 0, -1.5, g); for (let q = -2; q <= 1; q += 2) box(1.7, 2.6, 0.1, 0x333333, q, 0, 2.55, g); break;
      case 'shrine': for (const q of [-1.6, 1.6]) cyl(0.25, 0.25, 4, 0xd33a2c, q, 0, 2.5, g, 8); box(4.6, 0.4, 0.5, 0xd33a2c, 0, 3.8, 2.5, g); box(4, 0.3, 0.4, 0xd33a2c, 0, 3.1, 2.5, g); box(4.5, 2.5, 3.5, 0xc9a26b, 0, 0, -1.5, g); cone(3.8, 2, 0x4b4038, 0, 2.5, -1.5, g); break;
      case 'temple': box(5.5, 3, 4.5, 0x8a5a3b, 0, 0, 0, g); cone(4.8, 2.2, 0x3f3a36, 0, 3, 0, g); box(3, 1.6, 2.5, 0x8a5a3b, 0, 4.6, 0, g); cone(3, 1.8, 0x3f3a36, 0, 6.2, 0, g); break;
      case 'castle': box(6.5, 3, 5.5, 0x9c968c, 0, 0, 0, g); box(5, 2.6, 4, 0xffffff, 0, 3, 0, g); cone(4.4, 1.6, 0x3d4e5c, 0, 5.6, 0, g); box(3.2, 2, 2.6, 0xffffff, 0, 7.2, 0, g); cone(2.9, 1.6, 0x3d4e5c, 0, 9.2, 0, g); break;
      case 'church': box(5, 5, 6, 0xf4efe6, 0, 0, 0, g); cone(4.2, 2.6, 0x8c4b3a, 0, 5, 0, g); box(1.6, 8, 1.6, 0xf4efe6, 0, 0, 3, g); cone(1.3, 3, 0x8c4b3a, 0, 8, 3, g); box(0.25, 1.4, 0.25, 0xffd700, 0, 11, 3, g); box(0.9, 0.25, 0.25, 0xffd700, 0, 11.7, 3, g); break;
      case 'aquarium': box(7, 3, 5.5, 0x2f7fc1, 0, 0, 0, g); add(new T.SphereGeometry(2.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: 0x9fe3ff, transparent: true, opacity: 0.75 }), 0, 3, 0, g); break;
      case 'stadium': { const s = add(new T.CylinderGeometry(4.6, 4.2, 3, 20, 1, true), new T.MeshLambertMaterial({ color: 0xe6e6e6, side: T.DoubleSide }), 0, 1.5, 0, g); s.scale.z = 0.8; const f = cyl(4, 4, 0.1, 0x3fae49, 0, 0, 0, g, 20); f.scale.z = 0.8; break; }
      case 'zoo': for (let q = -3; q <= 3; q += 1) { box(0.2, 1.4, 0.2, 0x8a5a2b, q, 0, 3, g); box(0.2, 1.4, 0.2, 0x8a5a2b, q, 0, -3, g); } tree(-2, 0, 1, g); tree(2.2, -0.6, 1.2, g); cyl(0.5, 0.6, 2.5, 0xe8b14a, 0.6, 0, 1, g, 8); ball(0.6, 0xe8b14a, 0.6, 3.1, 1, g); break;
      case 'fun': { const w = add(new T.TorusGeometry(3.2, 0.25, 6, 24), mat(0xff6fb1), 0, 5, 0, g); w.rotation.y = Math.PI / 2; for (const q of [-1, 1]) cyl(0.2, 0.2, 5, 0xbbbbbb, 0, 0, q, g, 6); box(4, 0.4, 1.5, 0x4bc0ff, 2.5, 0, 2.5, g); break; }
      case 'pool': box(7, 0.4, 5, 0xdddddd, 0, 0, 0, g); box(6, 0.42, 4, 0x47b8ff, 0, 0.02, 0, g); box(2, 3, 1.2, c, -2.5, 0, -2.8, g); break;
      case 'rocket': cyl(0.9, 0.9, 9, 0xffffff, 0, 0, 0, g, 14); cone(0.9, 2.6, 0xffffff, 0, 9, 0, g, 14, 0); for (const q of [0, 1, 2, 3]) add(new T.BoxGeometry(0.15, 2.2, 1.6), mat(0x2f6fb5), Math.cos(q * Math.PI / 2) * 1.2, 1.1, Math.sin(q * Math.PI / 2) * 1.2, g, q * Math.PI / 2); box(1.9, 0.5, 1.9, 0xff7a1a, 0, 6.5, 0, g); g.userData.pad = box(5, 0.4, 5, 0xbbbbbb, 0, 0, 0, g); break;
      case 'dome': cyl(3.6, 3.6, 2, 0xd9d9e8, 0, 0, 0, g, 20); add(new T.SphereGeometry(3.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xb9c4dd), 0, 2, 0, g); break;
      case 'house': box(4.2, 3, 4, c, -1, 0, -1, g); cone(3.4, 2, 0xb5533c, -1, 3, -1, g); tree(2.4, 2.2, 0.7, g); break;
      case 'tower': box(4.5, 9, 4.5, c, 0, 0, 0, g); windows(g, 4.5, 9, 4.5, 4); break;
      default: { box(6.5, 4.2, 5, c, 0, 0, 0, g); const aw = box(6.7, 0.25, 1.6, [0xff6b6b, 0x4ecdc4, 0xffbe3d, 0x8e7dff][hash(pl.w) % 4], 0, 2.6, 2.9, g); aw.rotation.x = 0.35; windows(g, 6.5, 2.2, 5, 1); }
    }
  };
  const signTex = (pl: Place, withWord: boolean) => {
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 204; const x = cv.getContext('2d')!;
    x.fillStyle = 'rgba(255,255,255,0.95)'; x.strokeStyle = '#2b2b45'; x.lineWidth = 8;
    const r = 40; x.beginPath(); x.moveTo(r, 6); x.arcTo(634, 6, 634, 198, r); x.arcTo(634, 198, 6, 198, r); x.arcTo(6, 198, 6, 6, r); x.arcTo(6, 6, 634, 6, r); x.closePath(); x.fill(); x.stroke();
    x.textBaseline = 'middle'; x.textAlign = withWord ? 'left' : 'center';
    x.font = '94px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.fillText(pl.p, withWord ? 26 : 320, 102);
    if (withWord) {
      x.fillStyle = '#2b2b45';
      const maxW = 462;
      const wordsArr = pl.w.trim().split(/\s+/);
      if (pl.w.length > 14 && wordsArr.length >= 2) {
        let bestIdx = 1;
        let bestDiff = Infinity;
        for (let s = 1; s < wordsArr.length; s++) {
          const l1 = wordsArr.slice(0, s).join(' ');
          const l2 = wordsArr.slice(s).join(' ');
          const diff = Math.abs(l1.length - l2.length);
          if (diff < bestDiff) { bestDiff = diff; bestIdx = s; }
        }
        const line1 = wordsArr.slice(0, bestIdx).join(' ');
        const line2 = wordsArr.slice(bestIdx).join(' ');
        let fs = 52;
        x.font = 'bold ' + fs + 'px "Nunito","Fredoka",sans-serif';
        while ((x.measureText(line1).width > maxW || x.measureText(line2).width > maxW) && fs > 28) {
          fs -= 2;
          x.font = 'bold ' + fs + 'px "Nunito","Fredoka",sans-serif';
        }
        x.fillText(line1, 152, 72, maxW);
        x.fillText(line2, 152, 134, maxW);
      } else {
        let fs = 64;
        x.font = 'bold ' + fs + 'px "Nunito","Fredoka",sans-serif';
        while (x.measureText(pl.w).width > maxW && fs > 30) {
          fs -= 3;
          x.font = 'bold ' + fs + 'px "Nunito","Fredoka",sans-serif';
        }
        x.fillText(pl.w, 152, 102, maxW);
      }
    }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 2; return t;
  };
  const sprites: any[] = [];
  Object.keys(town).forEach(k => {
    const cell = +k; const pl = town[cell]; const cx = cell % N, cy = Math.floor(cell / N);
    const g = new T.Group(); g.position.set(wx(cx + 0.5), 0, wz(cy + 0.5)); g.rotation.y = (hash((pl.baseW || pl.w) + cell) % 4) * Math.PI / 2 * (pl.kind === 'rocket' || pl.kind === 'house' || pl.kind === 'tower' || pl.kind === 'park' ? 1 : 0);
    buildOne(pl, g); g.scale.setScalar(BS); scene.add(g); groups[cell] = g; if (pl.kind === 'rocket') rocketG = g;
    if (pl.kind !== 'house' && pl.kind !== 'tower' && !opts.noSigns) {
      const sm = new T.SpriteMaterial({ map: signTex(pl, opts.words || !pl.target), depthTest: false }); const sp = new T.Sprite(sm); sp.renderOrder = 5; /* 26 Nov 2026: signs are always visible (like map labels) */
      sp.scale.set(6.2, 1.98, 1); /* signs sit just above the roofs, so the bike camera doesn't cut them off at the top */
      sp.position.set(wx(cx + 0.5), (pl.kind === 'rocket' ? 13 : pl.kind === 'castle' ? 11.5 : pl.kind === 'church' ? 12.5 : pl.kind === 'tower' ? 9 : 7.5) * BS + 0.8, wz(cy + 0.5));
      sp.userData.y0 = sp.position.y; scene.add(sp); signs[cell] = sp; sprites.push(sm);
    }
  });
  /* the bike (faces -Z) */
  const bike = new T.Group(); scene.add(bike);
  const wheelG = new T.TorusGeometry(0.55, 0.12, 8, 18); geos.push(wheelG);
  const wheels = [0.95, -0.95].map(z => { const w = new T.Mesh(wheelG, mat(0x222222)); w.position.set(0, 0.67, z); w.rotation.y = Math.PI / 2; bike.add(w); return w; });
  box(0.15, 0.15, 1.9, 0x1e88e5, 0, 0.95, 0, bike); box(0.15, 0.9, 0.15, 0x1e88e5, 0, 0.9, 0.3, bike); box(0.15, 0.8, 0.15, 0x1e88e5, 0, 1.0, -0.85, bike); box(0.9, 0.12, 0.12, 0x333333, 0, 1.8, -0.85, bike);
  box(0.35, 0.12, 0.5, 0x333333, 0, 1.75, 0.35, bike);
  const rider = new T.Group(); bike.add(rider);
  cyl(0.38, 0.42, 1.2, 0xffb000, 0, 1.85, 0.15, rider, 10); ball(0.36, 0xf2c9a0, 0, 3.35, 0.05, rider);
  add(new T.SphereGeometry(0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe53935), 0, 3.42, 0.05, rider);
  box(0.16, 0.9, 0.16, 0x2a3f8f, 0.2, 1.2, 0.2, rider); box(0.16, 0.9, 0.16, 0x2a3f8f, -0.2, 1.2, 0.2, rider);
  const arms = box(0.9, 0.14, 0.14, 0xffb000, 0, 2.45, -0.35, rider); arms.rotation.x = -0.4;
  /* star marker (Tell mode) */
  const star = new T.Mesh(new T.OctahedronGeometry(1.1), new T.MeshLambertMaterial({ color: 0xffd400, emissive: 0x886600 })); star.visible = false; scene.add(star); geos.push(star.geometry);

  /* animation: render only while something moves */
  const tweens: { t0: number; dur: number; fn: (k: number) => void; res: () => void }[] = [];
  let bursts: any[] = []; let shells: any[] = []; let flameGlow: any = null; let raf = 0; let alive = true; let camMode: 'chase' | 'bird' | 'rocket' | 'arrive' = 'chase'; let userCam: 'chase' | 'bird' = 'chase'; let arriveAt = { x: 0, z: 0 }; let shake = 0;
  let flame: any = null; const choiceSprites: any[] = [];
  const heading = { x: wx(START.x), z: wz(START.y), ry: yaw(START.d) };
  const placeBike = () => { bike.position.set(heading.x, 0, heading.z); bike.rotation.y = heading.ry; };
  const camTarget = () => {
    const fx = -Math.sin(heading.ry), fz = -Math.cos(heading.ry); /* forward of a model facing -Z */
    if (camMode === 'bird') return { px: 0, py: 68, pz: 40, lx: 0, ly: 0, lz: -3 }; /* the whole town, north at the top (like the mini map) */
    if (camMode === 'arrive') { /* 🎬 swing round to show the rider in front of the place, with its sign */
      let ux = arriveAt.x - heading.x, uz = arriveAt.z - heading.z; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      return { px: heading.x - ux * 10 + uz * 4, py: 6, pz: heading.z - uz * 10 - ux * 4, lx: arriveAt.x, ly: 4, lz: arriveAt.z }; }
    if (camMode === 'rocket' && rocketG) { const p = rocketG.position; return { px: p.x + 22, py: 9 + p.y * 0.55, pz: p.z + 26, lx: p.x, ly: 6 + p.y, lz: p.z }; }
    return { px: heading.x - fx * 8, py: 7.5, pz: heading.z - fz * 8, lx: heading.x + fx * 10, ly: 2.2, lz: heading.z + fz * 10 };
  };
  const look = { x: 0, y: 0, z: 0 };
  const snapCam = () => { const c = camTarget(); cam.position.set(c.px, c.py, c.pz); look.x = c.lx; look.y = c.ly; look.z = c.lz; cam.lookAt(look.x, look.y, look.z); };
  const resize = () => { const w = host.clientWidth || 600, h = host.clientHeight || 360; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 72 : w / h < 1.4 ? 62 : 55; cam.updateProjectionMatrix(); render(); }; /* phones (portrait) get a wider view */
  /* 🪧 keep every sign inside the picture: a sign that would poke out of the top slides down until it fits */
  const vtmp = new T.Vector3();
  const fitSigns = () => {
    cam.updateMatrixWorld(); const tanH = Math.tan(cam.fov * Math.PI / 360);
    for (const k in signs) { const sp = signs[k]; const y0 = sp.userData.y0; sp.position.y = y0; vtmp.copy(sp.position).project(cam);
      if (vtmp.z < 1 && vtmp.y > 0.72) { const dist = cam.position.distanceTo(sp.position); sp.position.y = Math.max(2.6, y0 - (vtmp.y - 0.72) * dist * tanH * 1.15); } }
  };
  const render = () => { fitSigns(); renderer.render(scene, cam); };
  const frame = (now: number) => {
    raf = 0; if (!alive) return;
    for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; const k = Math.min(1, (now - tw.t0) / tw.dur); tw.fn(k); if (k >= 1) { tweens.splice(i, 1); tw.res(); } }
    placeBike();
    const c = camTarget(); const a = 0.12;
    cam.position.x += (c.px - cam.position.x) * a; cam.position.y += (c.py - cam.position.y) * a; cam.position.z += (c.pz - cam.position.z) * a;
    look.x += (c.lx - look.x) * a; look.y += (c.ly - look.y) * a; look.z += (c.lz - look.z) * a;
    if (shake > 0) { cam.position.x += (Math.random() - 0.5) * shake; shake *= 0.85; if (shake < 0.02) shake = 0; }
    cam.lookAt(look.x, look.y, look.z);
    if (star.visible) { star.rotation.y = now / 600; star.position.y = 12 + Math.sin(now / 300) * 0.5; }
    for (let b = bursts.length - 1; b >= 0; b--) { const p = bursts[b]; const pos = p.geo.attributes.position; const dt = 1 / 60; p.life -= dt;
      for (let i = 0; i < p.n; i++) { p.v[i * 3] *= 0.985; p.v[i * 3 + 2] *= 0.985; p.v[i * 3 + 1] = p.v[i * 3 + 1] * 0.985 - p.g * dt; pos.array[i * 3] += p.v[i * 3] * dt; pos.array[i * 3 + 1] += p.v[i * 3 + 1] * dt; pos.array[i * 3 + 2] += p.v[i * 3 + 2] * dt; }
      p.mat.opacity = Math.max(0, Math.min(1, p.life / 0.9)); p.mat.size = p.size * (0.6 + 0.4 * Math.min(1, p.life / p.life0 * 1.5)) * (p.life > 0.25 || Math.random() < 0.6 ? 1 : 0.3); /* twinkle at the end */
      pos.needsUpdate = true; if (p.life <= 0) { scene.remove(p.pts); p.geo.dispose(); p.mat.dispose(); bursts.splice(b, 1); } }
    for (let s = shells.length - 1; s >= 0; s--) { const sh = shells[s]; const k = Math.min(1, (now - sh.t0) / sh.dur); sh.sp.position.y = sh.y0 + (sh.y1 - sh.y0) * (1 - Math.pow(1 - k, 2)); sh.sp.material.opacity = 0.9 * (1 - k * 0.3);
      if (k >= 1) { scene.remove(sh.sp); sh.sp.material.dispose(); shells.splice(s, 1); burst(sh.x, sh.y1, sh.z, sh.n, sh.pal, sh.speed); } }
    if (flameGlow && rocketG) { flameGlow.position.set(rocketG.position.x, rocketG.position.y + 0.4, rocketG.position.z); flameGlow.scale.setScalar(9 + Math.random() * 3); }
    render();
    const camMoving = Math.abs(c.px - cam.position.x) + Math.abs(c.pz - cam.position.z) + Math.abs(c.py - cam.position.y) > 0.05;
    if (flame) { const fp = flame.geo.attributes.position; const base = rocketG ? rocketG.position : { x: 0, y: 0, z: 0 };
      for (let i = 0; i < flame.n; i++) { flame.life[i] -= 1 / 60; if (flame.life[i] <= 0) { flame.life[i] = 0.4 + Math.random() * 0.6; fp.array[i * 3] = base.x + (Math.random() - 0.5) * 1.2; fp.array[i * 3 + 1] = base.y + 0.3; fp.array[i * 3 + 2] = base.z + (Math.random() - 0.5) * 1.2; flame.v[i * 3] = (Math.random() - 0.5) * 3; flame.v[i * 3 + 1] = -6 - Math.random() * 8; flame.v[i * 3 + 2] = (Math.random() - 0.5) * 3; }
        fp.array[i * 3] += flame.v[i * 3] / 60; fp.array[i * 3 + 1] = Math.max(0.2, fp.array[i * 3 + 1] + flame.v[i * 3 + 1] / 60); fp.array[i * 3 + 2] += flame.v[i * 3 + 2] / 60; }
      fp.needsUpdate = true; }
    if (tweens.length || bursts.length || shells.length || camMoving || shake || star.visible || flame) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };
  const tween = (dur: number, fn: (k: number) => void) => new Promise<void>(res => { tweens.push({ t0: performance.now(), dur: opts.low ? dur * 0.85 : dur, fn, res }); kick(); });
  const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const PALETTES = [[[1, 0.36, 0.54], [1, 0.75, 0.85]], [[1, 0.83, 0.2], [1, 0.55, 0.15]], [[0.3, 0.8, 1], [0.7, 0.95, 1]], [[0.5, 1, 0.5], [0.95, 1, 0.6]], [[0.75, 0.5, 1], [1, 0.6, 0.9]], [[1, 1, 1], [1, 0.85, 0.3]]];
  /** one firework burst: a sphere of glowing sparks (+ an inner ring of a second colour) that slows, falls and fades */
  function burst(x: number, y: number, z: number, n = 160, pal?: number[][], speed = 11, sizeK = 1) {
    n = Math.round(n * (opts.low ? 0.5 : 1)); if (bursts.length > 6) { const o = bursts.shift(); scene.remove(o.pts); o.geo.dispose(); o.mat.dispose(); }
    const P = pal || PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const geo = new T.BufferGeometry(); const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3); const v = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; const inner = i % 3 === 0;
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = speed * (inner ? 0.55 : 0.85 + Math.random() * 0.3);
      v[i * 3] = r * Math.cos(th) * s; v[i * 3 + 1] = u * s + 2; v[i * 3 + 2] = r * Math.sin(th) * s; col.set(inner ? P[1] : P[0], i * 3); }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const size = (2.3 + speed * 0.08) * sizeK; const m = sparkMat(size); const pts = new T.Points(geo, m); pts.frustumCulled = false; scene.add(pts);
    bursts.push({ pts, geo, mat: m, v, n, life: 1.9, life0: 1.9, g: 6, size: m.size }); kick();
  }
  /** a glowing shell rises, then bursts */
  function shell(x: number, z: number, y0: number, y1: number, n = 160, speed = 11, pal?: number[][]) {
    const sp = halo(0xfff1c4, 1.8, x, y0, z, 0.9); shells.push({ sp, x, z, y0, y1, t0: performance.now(), dur: 650 + Math.random() * 250, n, speed, pal }); kick();
  }
  const api = {
    reset(p: Pos) {
      /* a soft fade instead of the rider jumping back to the start in plain view */
      try { host.classList.remove('rd-blink'); void host.offsetWidth; host.classList.add('rd-blink'); } catch { /* ignore */ }
      tweens.length = 0; /* stop an arrival still playing */
      camMode = userCam; rider.position.y = 0; arms.rotation.z = 0; heading.x = wx(p.x); heading.z = wz(p.y); heading.ry = yaw(p.d); placeBike(); snapCam(); render(); },
    /** 🏁 the rider turns to the place, rolls up to it and hops off with a wave; the camera swings round to show it */
    async arrive(cell: number) {
      const bx = wx(cell % N + 0.5), bz = wz(Math.floor(cell / N) + 0.5); arriveAt = { x: bx, z: bz };
      const dx = bx - heading.x, dz = bz - heading.z, len = Math.hypot(dx, dz) || 1;
      const r0 = heading.ry; let d = Math.atan2(-dx, -dz) - r0; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      const x0 = heading.x, z0 = heading.z, roll = Math.max(0, Math.min(3.4, len - 4.5));
      camMode = 'arrive';
      await tween(800, k => { heading.ry = r0 + d * ease(Math.min(1, k * 1.5)); const e = ease(k); heading.x = x0 + (dx / len) * roll * e; heading.z = z0 + (dz / len) * roll * e; wheels.forEach(w => { w.rotation.x = -k * 6; }); });
      await tween(1000, k => { rider.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * 0.7; arms.rotation.z = Math.sin(k * Math.PI * 6) * 0.7; });
      rider.position.y = 0; arms.rotation.z = 0;
    },
    async move(from: Pos, to: Pos) {
      const x0 = wx(from.x), z0 = wz(from.y), x1 = wx(to.x), z1 = wz(to.y);
      await tween(850, k => { const e = ease(k); heading.x = x0 + (x1 - x0) * e; heading.z = z0 + (z1 - z0) * e; wheels.forEach(w => { w.rotation.x = -k * 10; }); rider.position.y = Math.abs(Math.sin(k * Math.PI * 4)) * 0.05; });
    },
    async turn(to: Pos, dir: 1 | -1) {
      const r0 = heading.ry, r1 = r0 - dir * Math.PI / 2;
      await tween(450, k => { heading.ry = r0 + (r1 - r0) * ease(k); bike.rotation.z = dir * Math.sin(k * Math.PI) * 0.18; });
      heading.ry = yaw(to.d); bike.rotation.z = 0;
    },
    async bump() { const x0 = heading.x, z0 = heading.z; const fx = -Math.sin(heading.ry), fz = -Math.cos(heading.ry); shake = 0.5;
      await tween(500, k => { const s = Math.sin(k * Math.PI) * 1.4; heading.x = x0 + fx * s; heading.z = z0 + fz * s; }); heading.x = x0; heading.z = z0; },
    celebrate(cell: number) {
      const cx = wx(cell % N + 0.5), cz = wz(Math.floor(cell / N) + 0.5);
      shell(cx, cz, 2, 15, 200, 10); setTimeout(() => alive && shell(cx - 4, cz + 2, 2, 12, 120, 8), 280); setTimeout(() => alive && shell(cx + 4, cz - 2, 2, 13, 120, 8), 520);
      const sp = signs[cell]; if (sp) { const s0 = sp.scale.x; void tween(700, k => { const s = 1 + Math.sin(k * Math.PI) * 0.35; sp.scale.set(s0 * s, s0 * s * 0.375, 1); }); }
      kick();
    },
    /** small sparkle burst at a road corner (Quiz Rally: right answer) */
    cheer(p: Pos, d?: number) { const x = d == null ? wx(p.x) : wx(p.x + 0.42 * DX[d]), z = d == null ? wz(p.y) : wz(p.y + 0.42 * DY[d]); burst(x, 4.2, z, 70, undefined, 4.5, 0.4); },
    /** a sky full of fireworks over the town (finale) */
    fireworks(count = 5) { for (let k = 0; k < count; k++) setTimeout(() => { if (!alive) return; const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 18; shell(Math.cos(a) * r, Math.sin(a) * r - 6, 0, 22 + Math.random() * 12, 220, 12 + Math.random() * 4); }, k * 380); },
    showStar(cell: number | null) { star.visible = cell != null; if (cell != null) star.position.set(wx(cell % N + 0.5), 12, wz(Math.floor(cell / N) + 0.5)); kick(); },
    setCam(m: 'chase' | 'bird' | 'rocket') { camMode = m; if (m !== 'rocket') userCam = m; kick(); },
    /** answer signs over the roads leaving a corner: opts = [{ d: absolute direction 0–3, label }] */
    choices(p: Pos, opts: { d: number; label: string }[]) {
      api.clearChoices();
      const cols = ['#3fa9f5', '#ff8a1f', '#a77bff'];
      opts.forEach((o, i) => {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const x = cv.getContext('2d')!;
        x.fillStyle = '#ffffff'; x.strokeStyle = cols[i % 3]; x.lineWidth = 14;
        const r = 36; x.beginPath(); x.moveTo(r, 8); x.arcTo(504, 8, 504, 192, r); x.arcTo(504, 192, 8, 192, r); x.arcTo(8, 192, 8, 8, r); x.arcTo(8, 8, 504, 8, r); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#16203f'; x.textAlign = 'center'; x.textBaseline = 'middle';
        let fs = 78; x.font = 'bold ' + fs + 'px "Nunito","Fredoka",sans-serif'; while (x.measureText(o.label).width > 460 && fs > 30) { fs -= 4; x.font = 'bold ' + fs + 'px "Nunito","Fredoka",sans-serif'; }
        x.fillText(o.label, 256, 104, 470);
        const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
        const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false })); sp.renderOrder = 10;
        sp.scale.set(7.2, 2.8, 1); sp.position.set(wx(p.x + 0.42 * DX[o.d]), 3.6, wz(p.y + 0.42 * DY[o.d]));
        scene.add(sp); choiceSprites.push({ sp, d: o.d, cv, tex });
      });
      kick();
    },
    /** mark one road's sign: right (green) or wrong (red, fades) */
    markChoice(d: number, ok: boolean) {
      const c = choiceSprites.find(q => q.d === d); if (!c) return;
      const x = c.cv.getContext('2d'); x.fillStyle = ok ? 'rgba(46,204,113,.55)' : 'rgba(229,57,53,.55)'; x.fillRect(0, 0, 512, 200);
      x.fillStyle = '#fff'; x.font = 'bold 120px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ok ? '✓' : '✗', 256, 104);
      c.tex.needsUpdate = true; if (!ok) c.sp.material.opacity = 0.6; kick();
    },
    clearChoices() { choiceSprites.splice(0).forEach(c => { scene.remove(c.sp); c.tex.dispose(); c.sp.material.dispose(); }); kick(); },
    /** 🚀 the Space Center rocket lifts off */
    async launch() {
      if (!rocketG) return;
      camMode = 'rocket';
      const n = opts.low ? 120 : 260; const geo = new T.BufferGeometry(); const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3 + 1] = -100; const k = Math.random(); col.set(k < 0.5 ? [1, 0.55, 0.1] : k < 0.8 ? [1, 0.85, 0.2] : [0.9, 0.9, 0.9], i * 3); }
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
      const m = sparkMat(3.2, true); const pts = new T.Points(geo, m); flameGlow = halo(0xff9a3c, 10, rocketG.position.x, rocketG.position.y, rocketG.position.z, 0.95); pts.frustumCulled = false; /* particles move every frame: never skip drawing them */ scene.add(pts);
      flame = { geo, mat: m, pts, n, v: new Float32Array(n * 3), life: new Float32Array(n).map(() => Math.random() * 0.5) };
      const pad = rocketG.userData.pad; /* the launch pad stays on the ground */
      if (pad) { const wp = new T.Vector3(); pad.getWorldPosition(wp); rocketG.remove(pad); pad.position.copy(wp); pad.scale.setScalar(BS); scene.add(pad); }
      shake = 0.35; kick();
      await tween(900, () => { shake = Math.max(shake, 0.2); });
      const y0 = rocketG.position.y;
      let fired = 0;
      await tween(3200, k => { rocketG.position.y = y0 + Math.pow(k, 2.2) * 70; rocketG.rotation.y += 0.01;
        if (k > 0.55 + fired * 0.12 && fired < 4) { fired++; const p = rocketG.position, a = Math.random() * Math.PI * 2; burst(p.x + Math.cos(a) * 14, p.y + 4 + Math.random() * 8, p.z + Math.sin(a) * 14, 240, undefined, 14); } });
      scene.remove(pts); geo.dispose(); m.dispose(); flame = null; if (flameGlow) { scene.remove(flameGlow); flameGlow.material.dispose(); flameGlow = null; } kick();
    },
    resize,
    debug: () => ({ x: heading.x, z: heading.z, ry: heading.ry, cam: camMode, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    dispose() {
      alive = false; if (raf) cancelAnimationFrame(raf);
      bursts.forEach(p => { p.geo.dispose(); p.mat.dispose(); }); bursts = []; shells = []; glowTex.dispose();
      geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); sprites.forEach(s => { if (s.map) s.map.dispose(); s.dispose(); });
      scene.traverse((o: any) => { if (o.material && o.material.dispose && !mats.has(o.material)) o.material.dispose(); });
      renderer.dispose(); try { renderer.forceContextLoss(); } catch { /* ignore */ }
      renderer.domElement.remove();
    },
  };
  api.reset(START); resize();
  return api;
}

/* ================= mini map (2D) ================= */
function MiniMap({ town, pos, star, path }: { town: Record<number, Place>; pos: Pos; star: number | null; path: Pos[] | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const x = cv.getContext('2d'); if (!x) return;
    const S = 132, m = 12, u = (S - 2 * m) / N; cv.width = S; cv.height = S;
    const px = (gx: number) => m + gx * u, py = (gy: number) => S - m - gy * u;
    x.clearRect(0, 0, S, S); x.fillStyle = 'rgba(143,209,139,.92)'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#5a5f66'; x.lineWidth = 6;
    for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(px(i), py(0)); x.lineTo(px(i), py(N)); x.stroke(); x.beginPath(); x.moveTo(px(0), py(i)); x.lineTo(px(N), py(i)); x.stroke(); }
    x.font = '15px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    Object.keys(town).forEach(k => { const c = +k; const pl = town[c]; x.fillText(c === star ? '⭐' : pl.p, px(c % N + 0.5), py(Math.floor(c / N) + 0.5)); });
    if (path && path.length > 1) { x.strokeStyle = '#ffcc00'; x.lineWidth = 3; x.beginPath(); path.forEach((p, i) => (i ? x.lineTo(px(p.x), py(p.y)) : x.moveTo(px(p.x), py(p.y)))); x.stroke(); }
    x.save(); x.translate(px(pos.x), py(pos.y)); x.rotate(pos.d * Math.PI / 2); x.fillStyle = '#e53935'; x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 6); x.lineTo(0, 3); x.lineTo(-6, 6); x.closePath(); x.fill(); x.restore();
  }, [town, pos, star, path]);
  return <canvas ref={ref} className="rd-mini" aria-label="Map" />;
}

/* ================= the game ================= */
type Mode = 'do' | 'route' | 'tell';
export function Ride3D({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const pv = useStudentPreview();
  const isTeacher = !!(L?.teacher && !pv);
  const { profile } = useRidePlaces();
  const [editOpen, setEditOpen] = useState(false);

  const unitSrc = ctx.all && ctx.all.length ? ctx.all : ctx.pool;
  const places = useMemo(() => townPlaces(unitSrc, profile), [unitSrc, profile]);
  const [mode, setMode] = useState<Mode>(ctx.grade <= 4 ? 'do' : 'route');
  const [night, setNight] = useState(false);
  const [words, setWords] = useState(true);
  const [started, setStarted] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [sceneId, setSceneId] = useState(0); /* +1 every time a town is built: starts the round (even when three.js is already loaded) */
  const ROUNDS = ctx.tv ? 4 : 5;
  const [round, setRound] = useState(0);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const rnd = useMemo(() => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }, [seed]);
  const used = useRef<Set<number>>(new Set());
  const town = useMemo(() => { used.current = new Set(); return buildTown(places, rnd, profile); }, [places, seed, profile]);
  const targets = useMemo(() => targetsOf(town), [town]);
  const [route, setRoute] = useState<Route | null>(null);
  const [goal, setGoal] = useState<number | null>(null); /* Tell mode target cell */
  const [pos, setPos] = useState<Pos>(START);
  const [acts, setActs] = useState<Act[]>([]);
  const [step, setStep] = useState(0); /* Listen & Do: which command */
  const [mistakes, setMistakes] = useState(0);
  const [phase, setPhase] = useState<'ride' | 'side' | 'done'>('ride');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [cam, setCam] = useState<'chase' | 'bird'>('chase');
  const [stars, setStars] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const sc = useRef<any>(null);
  const alive = useRef(true);
  const posRef = useRef<Pos>(START); posRef.current = pos;

  const qTok = useRef(0);
  const queue = (lines: string[], done?: () => void) => {
    const my = ++qTok.current; let i = 0;
    const next = () => {
      if (!alive.current || my !== qTok.current) return;
      if (i >= lines.length) { if (done) done(); return; }
      const l = lines[i++]; let ended = false;
      const go = () => { if (ended) return; ended = true; clearTimeout(guard); setTimeout(next, 280); };
      /* some tablet voices never send "end": move on anyway */
      const guard = setTimeout(go, 4000 + l.length * 90);
      speakLine(l, 1.0, { onEnd: go });
    };
    next();
  };
  const goalPlace = route ? town[route.cell] : goal != null ? town[goal] : null;

  /* build / rebuild the 3D town */
  useEffect(() => {
    if (!started) return; let off = false; setLoading(true); setErr('');
    loadThree().then(T => {
      if (off) return;
      if (!host.current) { setLoading(false); return; }
      try { sc.current && sc.current.dispose(); sc.current = makeScene(T, host.current, town, { night, words, low: lowEnd() }); (window as any).__ride = sc.current; setSceneId(n => n + 1); } catch (e) { setErr('3D could not start on this device (WebGL).'); }
      setLoading(false);
    }).catch(() => { if (!off) { setLoading(false); setErr('The 3D part could not load. Check the internet and try again.'); } });
    return () => { off = true; };
  }, [started, town, night, words]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeech(); if (sc.current) { sc.current.dispose(); sc.current = null; } }; }, []);
  useEffect(() => {
    const el = host.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => { if (sc.current) sc.current.resize(); }); ro.observe(el); return () => ro.disconnect();
  }, [started]);
  useEffect(() => { if (sc.current) sc.current.setCam(cam); }, [cam]);

  /* a new destination */
  const newRound = () => {
    setPos(START); setActs([]); setStep(0); setMistakes(0); setPhase('ride'); setTries(0); setStars(0); setMsg('');
    if (sc.current) sc.current.reset(START);
    if (mode === 'tell') {
      const all = Object.keys(targets).map(Number); const fresh = all.filter(k => !used.current.has(k)); const keys = fresh.length ? fresh : all; const g = keys[Math.floor(rnd() * keys.length)]; used.current.add(g);
      setRoute(null); setGoal(g); if (sc.current) sc.current.showStar(g);
      setMsg('🗣️ Friends: tell the rider the way to the ⭐!');
      return;
    }
    setGoal(null); if (sc.current) sc.current.showStar(null);
    const r = makeRoute(targets, rnd, ctx.grade >= 6 && rnd() < 0.5 ? 2 : 1, ctx.grade <= 3 ? 1 : 2, used.current);
    setRoute(r); if (r) used.current.add(r.cell);
    if (!r) { setMsg('No route found. Tap ↻ New town.'); return; }
    const pl = town[r.cell];
    const goSentence = 'Let’s go to ' + placeWithArticle(pl.w) + '.';
    if (mode === 'do') { setBusy(true); queue([goSentence, r.cmds[0].say], () => { if (alive.current) setBusy(false); }); setMsg('👂 Listen and press the button!'); }
    else { setBusy(true); setMsg('👂 Listen to the way…'); queue([goSentence, ...r.lines], () => { if (alive.current) { setBusy(false); setMsg('🚲 Now ride! Then 🛑 Stop.'); } }); }
  };
  useEffect(() => { if (started && sceneId && !err && sc.current) newRound(); }, [round, sceneId, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const award = (n: number) => {
    setStars(n); setScore(s => s + n); setPhase('done'); sfx.win(); setMsg(n === 3 ? '🎉 You made it!' : '🙂 You made it!');
    const cell = route ? route.cell : goal; if (sc.current && cell != null) { const s3 = sc.current; s3.celebrate(cell); void s3.arrive(cell); }
    const pl = cell != null ? town[cell] : null; if (pl) speakLine('This is ' + placeWithArticle(pl.w) + '.');
  };
  const nextRound = () => { if (round + 1 >= ROUNDS) { ctx.finish(score, ROUNDS * 3, { title: 'Great riding!' }); return; } setRound(r => r + 1); };

  const doAct = async (a: Act | 'STOP') => {
    if (busy || phase !== 'ride' || !sc.current) return;
    if (mode === 'do' && route) {
      const want = route.cmds[step]; if (!want) return;
      if (a !== want.want) { setMistakes(m => m + 1); sfx.bad(); setMsg('Listen again! 👂'); setBusy(true); queue([want.say], () => alive.current && setBusy(false)); return; }
    }
    if (a === 'STOP') {
      sfx.pop();
      if (mode === 'do' && route) { setPhase('side'); setBusy(true); setMsg('Which side? 👈 👉'); queue(['It’s on your ' + route.side + '.'], () => alive.current && setBusy(false)); }
      else { setPhase('side'); setMsg('Is it on your left or your right?'); }
      return;
    }
    const p = posRef.current; const q = rideStep(p, a);
    setBusy(true);
    if (!q) { sfx.boing(); setMsg('Oops! No road. 🚧'); await sc.current.bump(); if (alive.current) setBusy(false); return; }
    if (a === 'S') { sfx.flip(); await sc.current.move(p, q); } else await sc.current.turn(q, a === 'R' ? 1 : -1);
    if (!alive.current) return;
    setPos(q); posRef.current = q; setActs(x => [...x, a]);
    if (mode === 'do' && route) {
      const ns = step + 1; setStep(ns); const c = route.cmds[ns];
      if (c) { setMsg('👍'); queue([c.say], () => alive.current && setBusy(false)); return; }
    } else setMsg('');
    setBusy(false);
  };
  const chooseSide = (side: 'left' | 'right') => {
    if (phase !== 'side' || busy) return;
    const p = posRef.current; const cell = sideCell(p, side);
    const want = route ? route.cell : goal;
    if (cell === want && cell != null) {
      if (mode === 'do') award(mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
      else if (mode === 'route' && route) { const exact = acts.join('') === route.acts.join(''); award(tries ? 1 : exact ? 3 : 2); setMsg(exact ? '🌟 Perfect! You followed the way exactly.' : '🙂 You found it! (Your way was different.)'); }
      else award(3);
      ctx.record((town[cell] || { w: '' }).w, true);
      return;
    }
    sfx.bad(); if (goalPlace) ctx.record(goalPlace.w, false);
    if (mode === 'do' && route) { setMistakes(m => m + 1); setMsg('Other side! 👀'); queue(['It’s on your ' + route.side + '.']); return; }
    const t = tries + 1; setTries(t);
    setPhase('ride'); setMsg(t >= 2 && mode === 'route' ? '💡 Follow the yellow line on the map.' : 'Not here. 🔄 Listen again, or ride on!');
  };
  const restart = () => { if (busy) return; setPos(START); setActs([]); setPhase('ride'); if (sc.current) sc.current.reset(START); setMsg(''); };
  const again = () => { if (busy) return; if (mode === 'do' && route && route.cmds[step]) { setBusy(true); queue([phase === 'side' ? 'It’s on your ' + route.side + '.' : route.cmds[step].say], () => alive.current && setBusy(false)); } else if (route) { setBusy(true); queue(['Let’s go to ' + placeWithArticle(town[route.cell].w) + '.', ...route.lines], () => alive.current && setBusy(false)); } };

  useEffect(() => {
    if (!started || editOpen) return;
    const k = (e: KeyboardEvent) => {
      if (e.target && /input|textarea|select/i.test((e.target as HTMLElement).tagName)) return;
      const m: Record<string, () => void> = { ArrowUp: () => doAct('S'), ArrowLeft: () => (phase === 'side' ? chooseSide('left') : doAct('L')), ArrowRight: () => (phase === 'side' ? chooseSide('right') : doAct('R')), ' ': () => doAct('STOP') };
      const f = m[e.key]; if (f) { e.preventDefault(); f(); }
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  const helpPath = useMemo(() => {
    if (!(mode === 'route' && route && tries >= 2)) return null;
    const out: Pos[] = [{ ...START }]; let p: Pos | null = { ...START }; route.acts.forEach(a => { p = p && rideStep(p, a); if (p && a === 'S') out.push(p); }); return out;
  }, [mode, route, tries]);

  const customCount = countProfileCustomizations(profile);
  const spaceDisplay = resolvePlaceName('Space Center', profile);

  if (places.length < 4) return <div className="u-start"><div className="u-big">🚲</div><p>Tsukuba 3D Ride is for town units (Grade 4 Unit 8, Grade 5 Unit 5, Grade 6 Units 3–4).</p></div>;
  if (!started) return (
    <div className="u-start rd-start">
      <div className="u-big">🚲</div>
      <p><b>Tsukuba 3D Ride</b>: ride your bike through a little Tsukuba. Mt. Tsukuba is behind the town, and there is a rocket at {placeWithArticle(spaceDisplay)}!</p>
      <div className="rd-modes">
        {([['do', '👂 Listen & Do', 'One command at a time: “Go straight.” “Turn right.”'], ['route', '🗺️ Listen to the way', 'Hear the whole way, then ride it.'], ['tell', '🗣️ Tell the way', 'A friend sees the ⭐ and gives directions.']] as [Mode, string, string][]).map(([m, t, d]) => (
          <button key={m} className={'rd-mode' + (mode === m ? ' on' : '')} onClick={() => setMode(m)}><b>{t}</b><span>{d}</span></button>
        ))}
      </div>
      <div className="u-row rd-opts">
        <button className={'rd-chip' + (night ? ' on' : '')} onClick={() => setNight(v => !v)}>{night ? '🌙 Night' : '☀️ Day'}</button>
        <button className={'rd-chip' + (words ? ' on' : '')} onClick={() => setWords(v => !v)}>{words ? '🔤 Signs: picture + word' : '🖼️ Signs: picture only'}</button>
        {isTeacher && (
          <button
            type="button"
            className={'rd-chip' + (editOpen || customCount > 0 ? ' on' : '')}
            data-testid="ride-edit-places-btn"
            onClick={() => setEditOpen(v => !v)}
          >
            🏫 Edit Places{profile.id !== 'default' ? ` (${profile.name})` : customCount > 0 ? ` (${customCount})` : ''}
          </button>
        )}
      </div>
      {isTeacher && editOpen && (
        <RidePlacesEditor unitItems={unitSrc} onClose={() => setEditOpen(false)} />
      )}
      <p className="u-small">自転車でつくばの町を走ろう！英語の道案内を聞いて、目的地まで行こう。</p>
      <button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button>
      <p className="u-small rd-credit">3D: three.js (MIT). Our own town and bike.</p>
    </div>
  );

  const side = phase === 'side';
  return (
    <div className={'rd-wrap' + (ctx.tv ? ' rd-tv' : '')}>
      <div className="rd-top">
        <span className="u-small">{mode === 'do' ? '👂 Listen & Do' : mode === 'route' ? '🗺️ Listen to the way' : '🗣️ Tell the way'} · {round + 1} / {ROUNDS} · ⭐ {score}</span>
        {goalPlace && <span className="rd-goal">{goalPlace.p} {goalPlace.w}</span>}
      </div>
      <div className="rd-stage">
        <div ref={host} className="rd-host" />
        {loading && <div className="rd-over">Building the town… 🏗️</div>}
        {err && <div className="rd-over">{err}<br /><button className="u-btn" onClick={() => { setErr(''); setStarted(false); setTimeout(() => setStarted(true), 50); }}>🔄 Try again</button></div>}
        <MiniMap town={town} pos={pos} star={mode === 'tell' ? goal : null} path={helpPath} />
        <div className="rd-cams"><button className="rd-chip" onClick={() => setCam(c => (c === 'chase' ? 'bird' : 'chase'))}>{cam === 'chase' ? '🛩️ Bird view' : '🚲 Bike view'}</button></div>
        {phase === 'done' && <div className="rd-done"><span className="rd-stars" aria-label={stars + ' stars'}>{Array.from({ length: stars }, (_, i) => <i key={i} style={{ animationDelay: i * 0.15 + 's' }}>⭐</i>)}</span><b>{goalPlace ? goalPlace.p + ' ' + goalPlace.w : ''}</b></div>}
      </div>
      <div className="rd-msg">{msg || '\u00a0'}</div>
      {phase === 'done'
        ? <div className="rd-next"><button className="u-btn u-main u-big-btn" onClick={nextRound}>{round + 1 >= ROUNDS ? '🏁 Finish' : '➡️ Next place'}</button></div>
        : side
          ? <div className="rd-pad rd-side"><button className="u-btn rd-b" disabled={busy} onClick={() => chooseSide('left')}>👈<span>On my left</span></button><button className="u-btn rd-b" disabled={busy} onClick={() => chooseSide('right')}>👉<span>On my right</span></button></div>
          : <div className="rd-pad">
              <button className="u-btn rd-b" disabled={busy} onClick={() => doAct('L')}>⬅️<span>Turn left</span></button>
              <button className="u-btn rd-b rd-go" disabled={busy} onClick={() => doAct('S')}>⬆️<span>Go straight</span></button>
              <button className="u-btn rd-b" disabled={busy} onClick={() => doAct('R')}>➡️<span>Turn right</span></button>
              <button className="u-btn rd-b rd-stop" disabled={busy} onClick={() => doAct('STOP')}>🛑<span>Stop</span></button>
            </div>}
      <div className="u-row rd-tools">
        {mode !== 'tell' && <button className="u-btn" disabled={busy || phase === 'done'} onClick={again}>🔊 Again</button>}
        {mode !== 'do' && phase !== 'done' && <button className="u-btn" disabled={busy} onClick={restart}>↩️ Back to start</button>}
        {mode === 'tell' && ['Go straight.', 'Turn left.', 'Turn right.', 'Stop.', 'It’s on your left.', 'It’s on your right.'].map(s => <button key={s} className="rd-chip" onClick={() => speakLine(s)}>🔊 {s}</button>)}
        <button className="u-btn" disabled={busy} onClick={() => { stopSpeech(); setSeed(Math.floor(Math.random() * 1e9)); setRound(r => r); }}>↻ New town</button>
        {isTeacher && (
          <button type="button" className="u-btn" onClick={() => setEditOpen(v => !v)}>
            🏫 Edit Places
          </button>
        )}
      </div>
      {isTeacher && editOpen && (
        <div className="rd-edit-modal" role="dialog" aria-modal="true" aria-label="Edit Tsukuba 3D Ride places">
          <RidePlacesEditor unitItems={unitSrc} onClose={() => setEditOpen(false)} />
        </div>
      )}
    </div>
  );
}

export const RIDE_GAMES = { ride3d: Ride3D };
