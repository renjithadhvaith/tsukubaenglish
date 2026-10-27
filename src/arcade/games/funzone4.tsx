// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 🧱 Block Quest (our own game and drawings, in the spirit of block-building / mining games; nothing copied).
   A small side-view world of blocks. Walk, ⛏️ dig and 🧱 build to finish a short goal:
     ⭐ Climb to the star · 💎 Find 3 gems · 🌉 Cross the gap to the star (the three goals take turns).
   Controls: ⬅️ ➡️ walk (you step up one block by yourself; bump a wall to dig it) · ⬇️ dig down ·
             ⬆️ build up (jump and put a block under you; with a block above you, ⬆️ digs it) · 🧱 build forward (a bridge over a hole, or a step).
   Every block you dig goes into your bag. ❓ chests: right = ⛏️ super pickaxe (1 hit) for 20 s + 4 blocks, wrong = +2 blocks.
   90 seconds per round; finish as many goals as you can. Nobody can get stuck: you can always dig, and digging gives blocks.
   Engine (bqNew / bqAct / bqFall) is pure and tested in Node with a bot on hundreds of worlds. */
import { useEffect, useRef, useState } from 'react';
import { Gate, type Hooks, type Q } from './funzone';
import { sfx } from '../lib/sfx';
import { say } from '../lib/speech';

export const BW = 16, BH = 10, BQ_TIME = 90, SUPER_MS = 20000;
/* tiles: 0 air · 1 grass · 2 dirt · 3 stone · 4 wood · 5 leaves · 6 gem ore · 7 your block · 8 bedrock */
export const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, WOOD = 4, LEAF = 5, GEM = 6, BLOCK = 7, ROCK = 8;
const HITS = [0, 1, 1, 2, 2, 1, 3, 1, 99];
export const GOALS = ['star', 'gems', 'bridge'] as const;
type P = [number, number];
export type BQ = { t: number[][]; hp: number[][]; x: number; y: number; face: number; inv: number; gems: number; need: number;
  goal: string; star: P | null; chests: P[]; level: number; superTil: number; ver: number };

const rnd = (n: number) => Math.floor(Math.random() * n);
export const solid = (s: BQ, x: number, y: number) => x < 0 || x >= BW || y >= BH || (y >= 0 && s.t[y][x] !== AIR);
const empty = (s: BQ, x: number, y: number) => x >= 0 && x < BW && y >= 0 && y < BH && s.t[y][x] === AIR;

/** a fresh world for level n (goal type takes turns) */
export function bqNew(level: number, goal?: string): BQ {
  const g = goal || GOALS[level % 3];
  const t = Array.from({ length: BH }, () => Array(BW).fill(AIR));
  const top: number[] = []; let h = 6;
  for (let x = 0; x < BW; x++) { if (x > 2 && Math.random() < 0.45) h = Math.max(5, Math.min(7, h + (Math.random() < 0.5 ? -1 : 1))); top.push(h); }
  if (g === 'star') for (let x = 12; x < BW; x++) top[x] = 2 + (x === 12 ? 1 : 0); // a tall cliff on the right
  if (g === 'bridge') { const a = 5 + rnd(2); for (let x = a; x < a + 4; x++) top[x] = 9; } // a deep gap
  for (let x = 0; x < BW; x++) for (let y = top[x]; y < BH; y++) t[y][x] = y === BH - 1 ? ROCK : y === top[x] ? GRASS : y <= top[x] + 1 ? DIRT : STONE;
  // trees on flat grass (not at the start, not on the cliff)
  for (let k = 0, n = 0; k < 20 && n < 2; k++) {
    const x = 3 + rnd(8), y = top[x] - 1; if (top[x] >= 9 || y < 3 || t[y][x] !== AIR) continue;
    t[y][x] = WOOD; t[y - 1][x] = WOOD; [[x - 1, y - 2], [x, y - 2], [x + 1, y - 2], [x, y - 3]].forEach(([a, b]) => { if (a >= 0 && a < BW && b >= 0 && t[b][a] === AIR) t[b][a] = LEAF; }); n++;
  }
  const hp = Array.from({ length: BH }, () => Array(BW).fill(0));
  const s: BQ = { t, hp, x: 1, y: top[1] - 1, face: 1, inv: 3, gems: 0, need: g === 'gems' ? 3 : 0, goal: g, star: null, chests: [], level, superTil: 0, ver: 1 };
  if (g === 'gems') { // 3 gems deep in the stone, apart from each other
    let n = 0; for (let k = 0; k < 200 && n < 3; k++) { const x = 3 + rnd(BW - 4), y = 7 + rnd(2); if (t[y][x] === STONE && ![-1, 0, 1].some(d => t[y][x + d] === GEM)) { t[y][x] = GEM; n++; } }
    s.need = n;
  } else { const sx = BW - 2; s.star = [sx, top[sx] - 1]; }
  // 2 ❓ chests standing on the grass
  for (let k = 0; k < 60 && s.chests.length < 2; k++) {
    const x = 3 + rnd(BW - 5); const y = top[x] - 1;
    if (top[x] >= 9 || y < 0 || t[y][x] !== AIR || (s.star && s.star[0] === x) || s.chests.some(c => Math.abs(c[0] - x) < 3)) continue;
    s.chests.push([x, y]);
  }
  return s;
}
function hit(s: BQ, x: number, y: number, now: number): string {
  if (x < 0 || x >= BW || y < 0 || y >= BH) return '';
  const v = s.t[y][x]; if (v === AIR) return ''; if (v === ROCK) return 'rock';
  s.hp[y][x]++; if (now >= s.superTil && s.hp[y][x] < HITS[v]) { s.ver++; return 'hit'; }
  s.t[y][x] = AIR; s.hp[y][x] = 0; s.ver++;
  if (v === GEM) { s.gems++; return 'gem'; }
  s.inv = Math.min(99, s.inv + 1); return 'dig';
}
/** one action: L R (walk / step up / dig the wall), D dig down, U build up, B build forward. Returns what happened. */
export function bqAct(s: BQ, a: string, now = 0): string {
  const { x, y } = s;
  if (a === 'L' || a === 'R') {
    const d = a === 'L' ? -1 : 1; s.face = d; const nx = x + d;
    if (nx < 0 || nx >= BW) return '';
    if (!solid(s, nx, y)) { s.x = nx; return 'walk'; }
    if (!solid(s, nx, y - 1) && !solid(s, x, y - 1) && y - 1 >= 0) { s.x = nx; s.y = y - 1; return 'step'; }
    if (solid(s, nx, y - 1) && y - 1 >= 0 && !solid(s, x, y - 1)) return hit(s, nx, y - 1, now) || 'bump'; // head-height block first
    return hit(s, nx, y, now) || 'bump';
  }
  if (a === 'D') return hit(s, x, y + 1, now);
  if (a === 'Dig') { // dig in front (foot level, then head level)
    const nx = x + s.face; if (solid(s, nx, y) && nx >= 0 && nx < BW) return hit(s, nx, y, now); if (y > 0 && solid(s, nx, y - 1) && nx >= 0 && nx < BW) return hit(s, nx, y - 1, now); return '';
  }
  if (a === 'U') {
    if (y - 1 >= 0 && solid(s, x, y - 1)) return hit(s, x, y - 1, now); // a ceiling: ⬆️ digs it
    if (s.inv <= 0) return 'nobag'; if (!solid(s, x, y + 1) || y - 1 < 0) return '';
    s.t[y][x] = BLOCK; s.y = y - 1; s.inv--; s.ver++; return 'build';
  }
  if (a === 'B') {
    if (s.inv <= 0) return 'nobag'; const nx = x + s.face; if (nx < 0 || nx >= BW) return '';
    const onChest = (cx: number, cy: number) => s.chests.some(c => c[0] === cx && c[1] === cy) || (s.star && s.star[0] === cx && s.star[1] === cy);
    let ty = -1; if (!solid(s, nx, y) && !solid(s, nx, y + 1) && y + 1 < BH) ty = y + 1; else if (!solid(s, nx, y)) ty = y;
    if (ty < 0 || onChest(nx, ty)) return '';
    s.t[ty][nx] = BLOCK; s.inv--; s.ver++; return 'build';
  }
  return '';
}
/** gravity: one tile per call. true = fell */
export function bqFall(s: BQ): boolean { if (!solid(s, s.x, s.y + 1)) { s.y++; return true; } return false; }
export function bqDone(s: BQ): boolean { return s.goal === 'gems' ? s.gems >= s.need : !!s.star && s.x === s.star[0] && s.y === s.star[1]; }
export const BQ_TXT: Record<string, [string, string]> = {
  star: ['⭐ Climb to the star!', '⭐ ほしまでのぼろう！'], gems: ['💎 Find 3 gems in the stone!', '💎 石の中の宝石を3つさがそう！'], bridge: ['🌉 Cross the gap to the star!', '🌉 あなをこえてほしへ！'],
};

/* ---------- drawing (our own pixel art) ---------- */
const COL: Record<number, [string, string]> = { 1: ['#6CC24A', '#8B5A2B'], 2: ['#9A6A3A', '#7D522A'], 3: ['#9CA3AF', '#7C8391'], 4: ['#A0703F', '#7A522A'], 5: ['#3FA34D', '#2E7D3A'], 6: ['#9CA3AF', '#7C8391'], 7: ['#E7C07A', '#B8904C'], 8: ['#4B4F5C', '#33363F'] };
function tileArt(x: CanvasRenderingContext2D, v: number, px: number, py: number, t: number) {
  const [a, b] = COL[v]; x.fillStyle = v === GRASS ? b : a; x.fillRect(px, py, t, t);
  const u = t / 8;
  if (v === GRASS) { x.fillStyle = a; x.fillRect(px, py, t, u * 3); x.fillRect(px + u, py + u * 3, u, u); x.fillRect(px + u * 5, py + u * 3, u, u); x.fillStyle = '#7D522A'; x.fillRect(px + u * 3, py + u * 5, u, u); }
  else if (v === DIRT) { x.fillStyle = b; [[1, 1], [5, 2], [2, 5], [6, 6]].forEach(([i, j]) => x.fillRect(px + i * u, py + j * u, u, u)); }
  else if (v === STONE || v === GEM || v === ROCK) { x.fillStyle = b; [[0, 3, 4], [4, 6, 4], [5, 1, 3]].forEach(([i, j, w]) => x.fillRect(px + i * u, py + j * u, w * u, u)); if (v === GEM) { x.fillStyle = '#3EE0D0'; [[2, 2], [5, 4], [2, 5], [3, 3]].forEach(([i, j]) => x.fillRect(px + i * u, py + j * u, u * 1.4, u * 1.4)); x.fillStyle = '#fff'; x.fillRect(px + 2 * u, py + 2 * u, u * 0.6, u * 0.6); } }
  else if (v === WOOD) { x.fillStyle = b; x.fillRect(px + u * 2, py, u, t); x.fillRect(px + u * 5, py, u, t); }
  else if (v === LEAF) { x.fillStyle = b; [[1, 1], [4, 2], [6, 5], [2, 5]].forEach(([i, j]) => x.fillRect(px + i * u, py + j * u, u * 1.5, u * 1.5)); }
  else if (v === BLOCK) { x.fillStyle = b; x.fillRect(px, py + u * 3.5, t, u); x.fillRect(px + u * 3.5, py, u, u * 3.5); x.fillRect(px + u * 1.5, py + u * 4.5, u, u * 3.5); x.fillRect(px + u * 5.5, py + u * 4.5, u, u * 3.5); }
  x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 1; x.strokeRect(px + .5, py + .5, t - 1, t - 1);
}
function drawHero(x: CanvasRenderingContext2D, cx: number, cy: number, t: number, face: number, now: number, sup: boolean, walking: boolean) {
  const u = t / 10; const bob = walking ? Math.abs(Math.sin(now / 80)) * u : 0; const top = cy - t / 2 - bob;
  x.fillStyle = '#2B6CB0'; x.fillRect(cx - u * 2.5, top + u * 6.5, u * 2, u * 3.5); x.fillRect(cx + u * 0.5, top + u * 6.5, u * 2, u * 3.5); // legs
  x.fillStyle = '#F2994A'; x.fillRect(cx - u * 3, top + u * 4, u * 6, u * 3); // shirt
  x.fillStyle = '#F6D2A8'; x.fillRect(cx - u * 2.5, top + u * 0.8, u * 5, u * 3.4); // face
  x.fillStyle = '#FFD23F'; x.fillRect(cx - u * 3, top, u * 6, u * 1.4); x.fillRect(cx + face * u * 2, top + u * 0.2, u * 1.6 * face, u * 0.8); // yellow hard hat
  x.fillStyle = '#16203F'; x.fillRect(cx + face * u * 0.8 - u * 0.5, top + u * 2, u, u); x.fillRect(cx + face * u * 2 - u * 0.4, top + u * 2, u * 0.8, u); // eyes
  // pickaxe in hand
  const hx = cx + face * u * 3.4, hy = top + u * 4.4; x.fillStyle = '#8B5A2B'; x.fillRect(hx - u * 0.4, hy - u * 2, u * 0.8, u * 3.6);
  x.fillStyle = sup ? '#3EE0D0' : '#B8BFC9'; x.fillRect(hx - u * 2, hy - u * 2.6, u * 4, u * 1);
  if (sup) { x.font = `${Math.floor(t * 0.4)}px sans-serif`; x.textAlign = 'center'; x.fillText('✨', cx, top - u); }
}
function fitTile(box: HTMLElement): number {
  const play = box.parentElement as HTMLElement | null; const side = play ? play.querySelector('.bq-side') as HTMLElement | null : null;
  const pcs = play ? getComputedStyle(play) : null; const row = !!pcs && pcs.display === 'flex' && pcs.flexDirection === 'row';
  const zone = box.closest('.fz-zone') as HTMLElement | null; const fixed = !!zone && getComputedStyle(zone).position === 'fixed';
  const top = box.getBoundingClientRect().top + (fixed && zone ? zone.scrollTop : window.scrollY);
  const availW = (row && play ? play.clientWidth - (side ? side.offsetWidth : 0) - 40 : (play ? play.clientWidth : box.clientWidth)) - 10;
  const availH = Math.max(200, window.innerHeight - top - (row ? 18 : (side ? side.offsetHeight : 170) + 24)) - 10;
  return Math.max(16, Math.min(54, Math.floor(Math.min(availW / BW, availH / BH))));
}

export function BlockQuest({ hooks }: { hooks: Hooks }) {
  const S = useRef<BQ>(bqNew(0)); const cv = useRef<HTMLCanvasElement | null>(null); const wrap = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start'); const [q, setQ] = useState<Q | null>(null);
  const [, force] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [msg, setMsg] = useState('');
  const G = useRef({ left: BQ_TIME * 1000, last: 0, running: false, score: 0, done: 0, queue: [] as string[], fallAt: 0, actAt: 0, walkAt: 0, fx: [] as { x: number; y: number; t: number; c: string }[], holdT: 0 as any });
  const touch = useRef<[number, number, number] | null>(null);
  const low = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2400); return () => clearTimeout(t); }, [msg]);
  const goalMsg = (s: BQ) => setMsg(BQ_TXT[s.goal][0]);
  const start = () => { const s = bqNew(0); S.current = s; G.current = { ...G.current, left: BQ_TIME * 1000, last: 0, running: true, score: 0, done: 0, queue: [], fx: [] }; setStats({ c: 0, a: 0 }); setPhase('play'); goalMsg(s); say(BQ_TXT[s.goal][0].replace(/^\S+ /, '')); sfx.flip(); };
  const finish = () => { const g = G.current; g.running = false; setPhase('over'); g.score > 0 ? sfx.win() : sfx.good(); };
  const act = (a: string) => { const g = G.current; if (g.running && g.queue.length < 3) g.queue.push(a); };
  const gateDone = (ok: boolean) => {
    const s = S.current; const g = G.current; hooks.record(q!.word, ok); setStats(t => ({ c: t.c + (ok ? 1 : 0), a: t.a + 1 })); setQ(null);
    if (ok) { s.superTil = Date.now() + SUPER_MS; s.inv += 4; g.score += 100; setMsg('⛏️ Super pickaxe for 20 s! +4 blocks'); sfx.win(); }
    else { s.inv += 2; setMsg('+2 blocks. Keep going!'); }
    g.last = 0; g.running = true;
  };
  /* keys */
  useEffect(() => {
    const K: Record<string, string> = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowDown: 'D', s: 'D', S: 'D', ArrowUp: 'U', w: 'U', W: 'U', ' ': 'B', b: 'B', B: 'B', x: 'Dig', X: 'Dig', Enter: 'Dig' };
    const f = (e: KeyboardEvent) => { const a = K[e.key]; if (a && phase === 'play' && !q) { e.preventDefault(); act(a); } };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [phase, q]);
  /* game loop: actions every 110 ms, falling every 90 ms, drawing ~30 fps */
  useEffect(() => {
    let raf = 0; let alive = true; let lastDraw = 0; let hudAt = 0; let fitT = 0; let fitN = 0; let bg: HTMLCanvasElement | null = null; let bgVer = -1; let bgT = 0;
    const loop = (ts: number) => {
      if (!alive) return; raf = requestAnimationFrame(loop);
      const g = G.current; const now = Date.now(); let s = S.current;
      if (g.running && !document.hidden) {
        const dt = g.last ? Math.min(100, now - g.last) : 0; g.last = now; g.left -= dt;
        if (now - g.fallAt > 90) { g.fallAt = now; bqFall(s); }
        if (g.queue.length && now - g.actAt > 110) {
          g.actAt = now; const a = g.queue.shift()!; const r = bqAct(s, a, now);
          if (r === 'walk' || r === 'step') g.walkAt = now;
          if (r === 'dig' || r === 'gem' || r === 'hit') { (r === 'gem' ? sfx.coin : r === 'dig' ? sfx.pop : sfx.tick)(); if (!low) { const fx = a === 'D' ? s.x : s.x + s.face; g.fx.push({ x: fx, y: a === 'D' ? s.y + 1 : s.y, t: now, c: r === 'gem' ? '#3EE0D0' : '#9A6A3A' }); } }
          if (r === 'gem') { g.score += 50; setMsg(`💎 ${s.gems} / ${s.need}`); }
          if (r === 'build') sfx.roll(); if (r === 'nobag') setMsg('🎒 No blocks! Dig ⛏️ to get more.'); if (r === 'rock') setMsg('That rock is too hard!');
        }
        const ci = s.chests.findIndex(c => c[0] === s.x && c[1] === s.y);
        if (ci >= 0) { s.chests.splice(ci, 1); s.ver++; sfx.coin(); const nq = hooks.ask(); if (nq) { g.running = false; g.queue = []; setQ(nq); } else { s.inv += 2; } }
        if (bqDone(s)) {
          g.done++; g.score += 300 + Math.ceil(g.left / 1000) * 2; sfx.win(); say('Great job!');
          s = bqNew(s.level + 1); s.superTil = S.current.superTil; S.current = s; g.queue = []; goalMsg(s);
        }
        if (g.left <= 0) { g.left = 0; finish(); }
        if (ts - hudAt > 250) { hudAt = ts; force(z => z + 1); }
      } else g.last = 0;
      if (ts - lastDraw < 32) return; lastDraw = ts;
      const c = cv.current, box = wrap.current; if (!c || !box) return;
      if (!fitT || ++fitN % 15 === 0) fitT = fitTile(box); const t = fitT;
      const cw = t * BW, ch = t * BH; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== cw * dpr || c.height !== ch * dpr) { c.width = cw * dpr; c.height = ch * dpr; c.style.width = cw + 'px'; c.style.height = ch + 'px'; }
      (c as any).__bq = s; (c as any).__bqg = g; // lets the kit's browser test read the world
      // static world is drawn once into a hidden canvas, again only when it changes
      if (!bg || bgVer !== s.ver || bgT !== t || bg.width !== cw * dpr) {
        bg = bg || document.createElement('canvas'); bg.width = cw * dpr; bg.height = ch * dpr; bgVer = s.ver; bgT = t;
        const b = bg.getContext('2d')!; b.setTransform(dpr, 0, 0, dpr, 0, 0);
        const sky = b.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, '#8FD3FF'); sky.addColorStop(1, '#D9F1FF'); b.fillStyle = sky; b.fillRect(0, 0, cw, ch);
        b.fillStyle = 'rgba(255,255,255,.85)'; [[2, 1], [9, 0.6]].forEach(([i, j]) => { b.fillRect(i * t, j * t, t * 2.2, t * 0.5); b.fillRect(i * t + t * 0.4, j * t - t * 0.3, t * 1.2, t * 0.4); });
        for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) { const v = s.t[yy][xx]; if (v) tileArt(b, v, xx * t, yy * t, t); }
      }
      const x = c.getContext('2d'); if (!x) return; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bg, 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      // cracks on blocks being dug
      for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) if (s.hp[yy][xx] > 0) { x.strokeStyle = '#16203F'; x.lineWidth = 2; x.beginPath(); x.moveTo(xx * t + t * .2, yy * t + t * .3); x.lineTo(xx * t + t * .5, yy * t + t * .55); x.lineTo(xx * t + t * .8, yy * t + t * .4); if (s.hp[yy][xx] > 1) { x.moveTo(xx * t + t * .5, yy * t + t * .55); x.lineTo(xx * t + t * .45, yy * t + t * .85); } x.stroke(); }
      const bob = Math.sin(now / 240) * t * 0.06;
      s.chests.forEach(([cx, cy]) => { const px = cx * t, py = cy * t + bob; x.fillStyle = '#B8742E'; x.fillRect(px + t * .12, py + t * .3, t * .76, t * .6); x.fillStyle = '#8B5A2B'; x.fillRect(px + t * .12, py + t * .3, t * .76, t * .14); x.fillStyle = '#FFD23F'; x.fillRect(px + t * .42, py + t * .4, t * .16, t * .2); x.fillStyle = '#16203F'; x.font = `bold ${Math.floor(t * .42)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', px + t / 2, py + t * .1); });
      if (s.star) { const [sx, sy] = s.star; x.font = `${Math.floor(t * 0.8)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⭐', (sx + .5) * t, (sy + .5) * t + bob); }
      g.fx = g.fx.filter(p => now - p.t < 450);
      g.fx.forEach(p => { const k = (now - p.t) / 450; x.fillStyle = p.c; for (let i = 0; i < 5; i++) { const ang = i * 1.3; x.fillRect((p.x + .5) * t + Math.cos(ang) * t * .6 * k, (p.y + .5) * t + Math.sin(ang) * t * .5 * k + k * k * t * .4, t * .14, t * .14); } });
      drawHero(x, (s.x + .5) * t, (s.y + .5) * t, t, s.face, now, now < s.superTil, now - g.walkAt < 200);
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const s = S.current; const g = G.current; const sup = Date.now() < s.superTil;
  const goal = s.goal === 'gems' ? `💎 ${s.gems}/${s.need}` : s.goal === 'star' ? '⭐ Climb!' : '🌉 Cross!';
  /* hold a button = keep doing it */
  const hold = (a: string) => ({
    onPointerDown: (e: any) => { e.preventDefault(); act(a); clearInterval(G.current.holdT); G.current.holdT = setInterval(() => act(a), 170); },
    onPointerUp: () => clearInterval(G.current.holdT), onPointerLeave: () => clearInterval(G.current.holdT), onPointerCancel: () => clearInterval(G.current.holdT),
  });
  useEffect(() => () => clearInterval(G.current.holdT), []);
  return (
    <div className="fz-game fz-block">
      <style>{CSS}</style>
      <div className="fz-hud"><span>⏱️ {Math.ceil(g.left / 1000)}</span><span>🎯 {goal}</span><span>🎒 {s.inv}</span><span>🏁 {g.done}</span><span>⭐ {g.score}</span>{sup && <span>⛏️✨</span>}</div>
      <p className="u-center u-small bq-help">⬅️➡️ walk · ⬇️ dig down · ⬆️ build up · 🧱 bridge. Open ❓ chests for a super pickaxe! <span lang="ja">あるく・ほる・つむ！❓で正解するとスーパーつるはし！</span></p>
      <div className="bq-play">
        <div className="bq-wrap" ref={wrap}
          onTouchStart={e => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY, Date.now()]; }}
          onTouchEnd={e => { const s0 = touch.current; touch.current = null; if (!s0 || phase !== 'play') return; const t = e.changedTouches[0]; const dx = t.clientX - s0[0], dy = t.clientY - s0[1];
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) { act('B'); return; }
            act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }}>
          <canvas ref={cv} className="bq-canvas" aria-label="Block world" />
          {msg && phase === 'play' && <p className="fz-msg bq-msg" aria-live="polite">{msg}</p>}
          {phase === 'start' && <div className="bq-over"><p className="bq-big">🧱 Block Quest</p>
            <p>Walk, dig and build to finish each goal: ⭐ climb, 💎 find gems, 🌉 cross the gap.</p>
            <p>Bump a wall to dig it. Every block you dig goes in your 🎒 bag.</p>
            <p lang="ja" className="u-small">あるいて、ほって、ブロックをつもう！ほったブロックはバッグに入るよ。</p>
            <button className="u-btn u-main" onClick={start}>▶ Start</button></div>}
          {phase === 'over' && <div className="bq-over">
            <p className="bq-big">{g.done ? '🏆 Great building!' : '⏱️ Time’s up!'}</p>
            <p>🏁 Goals done: <b>{g.done}</b> · 💎 gems: <b>{s.gems}</b></p>
            <p><b>⭐ {g.score}</b> points</p>
            <div className="u-row"><button className="u-btn u-main" onClick={start}>🔁 Play again</button><button className="u-btn" onClick={() => hooks.done(g.score, stats.c, stats.a)}>🏁 Finish</button></div>
          </div>}
        </div>
        {phase === 'play' && <div className="bq-side">
          <div className="fz-swpad">
            <span /><button className="u-btn" {...hold('U')} aria-label="Build up">⬆️</button><span />
            <button className="u-btn" {...hold('L')} aria-label="Left">⬅️</button><span /><button className="u-btn" {...hold('R')} aria-label="Right">➡️</button>
            <span /><button className="u-btn" {...hold('D')} aria-label="Dig down">⬇️</button><span />
          </div>
          <div className="u-row"><button className="u-btn bq-act" {...hold('Dig')}>⛏️ Dig</button><button className="u-btn bq-act build" {...hold('B')}>🧱 Build</button></div>
          <div className="u-row"><button className="u-btn" onClick={() => { const n = bqNew(S.current.level, S.current.goal); n.superTil = S.current.superTil; n.inv = Math.max(3, S.current.inv); n.gems = 0; S.current = n; goalMsg(n); }}>🔄 New world</button><button className="u-btn" onClick={finish}>🏁 Finish</button></div>
        </div>}
      </div>
      {q && <Gate q={q} title="❓ Answer for a super pickaxe!" ja="正解するとスーパーつるはし！" onDone={gateDone} />}
    </div>
  );
}

const CSS = `
.fz-block .bq-help{ margin:.2rem 0!important; }
.fz-block .bq-play{ display:flex; flex-direction:column; align-items:center; }
.fz-block .bq-wrap{ position:relative; width:min(100%, 880px); display:flex; justify-content:center; touch-action:none; user-select:none; -webkit-user-select:none; margin:.3rem auto; }
.fz-block .bq-canvas{ display:block; border:4px solid var(--u-line); border-radius:14px; box-shadow:0 5px 0 var(--u-shade); background:#8FD3FF; }
.fz-block .bq-msg{ position:absolute; left:50%; top:.5rem; transform:translateX(-50%); margin:0!important; width:max-content; max-width:88%; padding:.2rem .6rem; border-radius:10px; background:rgba(255,255,255,.93); color:#16203F; border:2px solid #16203F; pointer-events:none; font-size:.9rem; }
.fz-block .bq-over{ position:absolute; inset:4px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.25rem; background:rgba(255,255,255,.92); border-radius:12px; text-align:center; padding:.6rem; color:#16203F; overflow:auto; }
.fz-block .bq-over p{ margin:.12rem 0!important; }
.fz-block .bq-big{ font-family:var(--u-display); font-size:clamp(1.6rem,5vw,2.4rem); margin:.2rem 0!important; }
.fz-block .bq-side{ display:flex; flex-direction:column; align-items:center; gap:.3rem; }
.fz-block .bq-side .fz-swpad{ margin:.2rem auto; } .fz-block .bq-side .u-btn{ touch-action:none; -webkit-user-select:none; user-select:none; color:var(--u-ink); }
.fz-block .bq-act{ min-width:6.5rem; font-size:1.1rem; padding:.55rem .8rem; }
.fz-block .bq-act.build{ background:#E7C07A!important; border-color:#B8904C!important; color:#16203F!important; }
@media (max-width:520px){ .fz-block .bq-over{ font-size:.82rem; gap:.1rem; padding:.3rem; } .fz-block .bq-big{ font-size:1.35rem!important; margin:0!important; } .fz-block .bq-over .u-btn{ padding:.35rem .9rem; } }
@media (min-width:700px) and (min-aspect-ratio:5/4){ .fz-block .bq-play{ flex-direction:row; justify-content:center; gap:1.2rem; } .fz-block .bq-wrap{ width:auto; flex:0 1 auto; } }
`;
