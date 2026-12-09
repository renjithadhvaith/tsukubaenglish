// @ts-nocheck -- checked by Learning Hub tests; canvas game, skip strict type rules for this file
/* 🐍 Word Snake v2 (Nov 2026)
   Eat the letters in order to spell the word.
   - Drawn on a canvas: smooth gliding snake with eyes, blinks and a tongue, glossy letter bubbles,
     sparkles, confetti and a garden board. The snake carries the letters it has eaten on its back.
   - The board fills the space: tall on a phone held upright, wide on a phone held sideways, a laptop or the TV.
   - ⛶ Big screen: the game covers the whole screen (students can use it too).
   - 🧑‍🏫 Snake options (teacher only): quick set per grade, speed, square size, walls, wrong letters,
     hearts and a glow on the next letter. Saved on this device, separately for each grade.
     With no choice saved, Grade 3–4 start slow with big squares; Grade 5–6 and JHS start at normal speed. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pic } from '../components/ui';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { juiceOn } from '../lib/juice';
import './snake.css';

const rnd = (n) => Math.floor(Math.random() * n);
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const uniqBy = (arr, f) => { const s = new Set(); return arr.filter(x => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };
const meaning = (it) => it.j || (it.p && it.p !== it.w && !it.p.startsWith('#') ? it.p : '');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const snakeWords = (pool) => uniqBy(pool.filter(i => /^[a-z]{3,7}$/i.test(i.w)), i => i.w.toLowerCase());

const ROUNDS = 6;
const DV = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const OPP = { u: 'd', d: 'u', l: 'r', r: 'l' };
/* ms per step; "ramp" = a little faster each word (not in 😌 Relax) */
const SPEED = {
  snail: { ms: 560, ramp: 0, min: 560 },
  slow: { ms: 420, ramp: 0, min: 420 },
  normal: { ms: 300, ramp: 15, min: 190 },
  fast: { ms: 215, ramp: 12, min: 135 },
};
/* squares across the short side of the board */
const SQUARES = { big: 8, medium: 11, small: 14 };
const PRESET = {
  3: { speed: 'snail', board: 'big', wrap: true, hint: true, hearts: 5, decoys: 2 },
  4: { speed: 'slow', board: 'big', wrap: true, hint: false, hearts: 5, decoys: 2 },
  5: { speed: 'normal', board: 'medium', wrap: false, hint: false, hearts: 3, decoys: 3 },
  6: { speed: 'normal', board: 'medium', wrap: false, hint: false, hearts: 3, decoys: 3 },
  7: { speed: 'normal', board: 'small', wrap: false, hint: false, hearts: 3, decoys: 4 },
};
const presetOf = (grade) => (grade >= 7 ? 7 : grade <= 3 ? 3 : grade);
const PAL = [
  ['#22B573', '#9BE564'], ['#2F80ED', '#7DD3FC'], ['#9B51E0', '#F0ABFC'],
  ['#F2780C', '#FFD43B'], ['#E64980', '#FFA8C5'], ['#0CA678', '#96F2D7'],
];
/* 🌷 10 Dec 2026: the snake visits a real Ibaraki garden for each word (the Google Flow photos from Ibaraki Flower Park).
   The photo frames a clay lawn bed; the lawn keeps the letters easy to read. */
const GARDENS = [
  { id: 'nemophila', name: '💙 Nemophila Hills', pet: ['#8EC5F0', '#FFFFFF'] }, { id: 'tulip', name: '🌷 Tulip Fields', pet: ['#F05A5A', '#FFD34D', '#FF8FB1'] }, { id: 'sunflower', name: '🌻 Sunflower Field', pet: ['#FFD23F'] },
  { id: 'rose', name: '🌹 Rose Garden', pet: ['#E8456B', '#F58FA8'] }, { id: 'plum', name: '🌸 Plum Garden', pet: ['#FFC2D4', '#FFFFFF'] }, { id: 'kochia', name: '❤️ Kochia Hills', pet: ['#FF7FB6', '#FFFFFF'] },
];
const GIMG = {};
const gardenImg = (i, onload) => {
  const gd = GARDENS[i % GARDENS.length]; if (typeof Image === 'undefined') return null;
  if (!GIMG[gd.id]) { const im = new Image(); im.decoding = 'async'; im.src = ((import.meta as any).env?.BASE_URL || '/') + 'flowerpark/art/' + gd.id + '.webp'; GIMG[gd.id] = im; }
  const im = GIMG[gd.id]; if (onload && !im.complete) im.addEventListener('load', onload, { once: true });
  return im;
};
/* the Flow clay snake (public/snake/): a matching matte clay green for the body */
const SN = { head: null, happy: null };
const clayHead = (happy) => {
  if (typeof Image === 'undefined') return null;
  if (!SN.head) { const base = ((import.meta as any).env?.BASE_URL || '/') + 'snake/'; SN.head = new Image(); SN.head.src = base + 'head.webp'; SN.happy = new Image(); SN.happy.src = base + 'head-happy.webp'; }
  const im = happy && SN.happy.complete && SN.happy.naturalWidth ? SN.happy : SN.head;
  return im.complete && im.naturalWidth ? im : null;
};
const CLAY = ['#7FB46A', '#A9D88C'];
const CONF = ['#FF6B6B', '#FFD43B', '#51CF66', '#4DABF7', '#CC5DE8', '#FF922B'];

/* colour helpers */
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
const shade = (a, k) => { const A = hex(a); return 'rgb(' + A.map(v => Math.round(clamp(v * k, 0, 255))).join(',') + ')'; };
const easeBack = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function rr(x, ctx, X, Y, W, H, R) {
  const r = Math.min(R, W / 2, H / 2);
  ctx.beginPath(); ctx.moveTo(X + r, Y); ctx.arcTo(X + W, Y, X + W, Y + H, r); ctx.arcTo(X + W, Y + H, X, Y + H, r);
  ctx.arcTo(X, Y + H, X, Y, r); ctx.arcTo(X, Y, X + W, Y, r); ctx.closePath();
}
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const lowEnd = () => { try { const n = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };

function Pad({ onDir }) {
  return (
    <div className="sn-pad" aria-label="Direction buttons">
      <button className="u-btn" onPointerDown={(e) => { e.preventDefault(); onDir('u'); }} aria-label="Up">▲</button>
      <button className="u-btn" onPointerDown={(e) => { e.preventDefault(); onDir('l'); }} aria-label="Left">◀</button>
      <button className="u-btn" onPointerDown={(e) => { e.preventDefault(); onDir('d'); }} aria-label="Down">▼</button>
      <button className="u-btn" onPointerDown={(e) => { e.preventDefault(); onDir('r'); }} aria-label="Right">▶</button>
    </div>
  );
}
function ORow({ label, ja, opts, value, onPick }) {
  return (
    <div className="sn-orow" role="group" aria-label={label}>
      <div className="sn-olab"><b>{label}</b> <small lang="ja">{ja}</small></div>
      <div className="sn-oopts">{opts.map(([v, t]) => <button key={String(v)} className={'u-chip' + (v === value ? ' on' : '')} aria-pressed={v === value} onClick={() => onPick(v)}>{t}</button>)}</div>
    </div>
  );
}

export function WordSnake({ ctx }) {
  const L = useLocks();
  const words = useMemo(() => shuffle(snakeWords(ctx.pool.length >= 3 ? ctx.pool : ctx.all)).slice(0, ROUNDS), [ctx]);
  const pk = presetOf(ctx.grade || 5);
  const cfgKey = 'snake.cfg.' + (ctx.grade || 0);
  const [cfg, setCfgS] = useState(() => { const s = store.get(cfgKey, null); return s && typeof s === 'object' ? { ...PRESET[pk], ...s } : { ...PRESET[pk], preset: 'auto' }; });
  const [wi, setWi] = useState(0); const [got, setGot] = useState(0);
  const [lives, setLives] = useState(cfg.hearts); const [score, setScore] = useState(0);
  const [run, setRun] = useState(false); const [msg, setMsg] = useState('Press ▶ Start, tap the board, or swipe to go.');
  const [full, setFull] = useState(false); const [opts, setOpts] = useState(false);
  const boxRef = useRef(null); const cvRef = useRef(null);
  const item = words[wi]; const word = item ? item.w.toLowerCase() : '';
  const done = wi >= words.length || lives <= 0;
  const G = useRef(null);
  if (!G.current) G.current = { cols: 0, rows: 0, cell: 0, ox: 0, oy: 0, W: 0, H: 0, dpr: 1, bg: null, snake: [], oldTail: null, dir: 'r', q: [], food: [], got: 0, word: '', lives: cfg.hearts, run: false, moving: false, lastStep: 0, tickMs: 300, resetAt: 0, nextAt: 0, hurtUntil: 0, happyUntil: 0, shakeUntil: 0, flashUntil: 0, parts: [], pops: [], ang: 0, pal: 0, font: 'Fredoka, "Trebuchet MS", sans-serif', fx: true, lite: false, banner: '', bannerAt: 0 };
  const R = useRef({}); R.current = { ctx, cfg, wi, words, item, done };
  if (import.meta.env && import.meta.env.DEV && typeof window !== 'undefined') window.__wsnake = G.current; /* dev tests only */

  const setCfg = (patch) => {
    let next;
    if (patch.preset === 'auto') { next = { ...PRESET[pk], preset: 'auto' }; store.del(cfgKey); }
    else if (patch.preset) { next = { ...PRESET[patch.preset], preset: patch.preset }; store.set(cfgKey, next); }
    else { next = { ...cfg, ...patch, preset: 'custom' }; store.set(cfgKey, next); }
    if (next.hearts !== cfg.hearts && !R.current.done) { G.current.lives = next.hearts; setLives(next.hearts); }
    setCfgS(next);
  };

  /* ---------- game helpers (all state lives in G so the animation loop never goes stale) ---------- */
  const layoutSnake = (len) => {
    const g = G.current; const hx = clamp(Math.floor(g.cols / 2), 2, g.cols - 1); let x = hx, y = Math.floor(g.rows / 2), dx = -1; const out = [];
    for (let i = 0; i < len; i++) { out.push([x, y]); const nx = x + dx; if (nx < 0 || nx >= g.cols) { y = y + 1 < g.rows ? y + 1 : y - 1; dx = -dx; } else x = nx; }
    g.snake = out; g.oldTail = null; g.dir = 'r'; g.q = []; g.moving = false;
  };
  const placeFood = () => {
    const g = G.current; const w = g.word;
    if (!w || g.got >= w.length || !g.cols) { g.food = []; return; }
    const need = w[g.got]; const n = clamp(R.current.cfg.decoys | 0, 1, 5);
    const letters = [need, ...shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter(c => c !== need)).slice(0, n)];
    const taken = new Set(g.snake.map(([x, y]) => x + ',' + y)); const [hx, hy] = g.snake[0] || [0, 0]; const out = []; const now = performance.now();
    letters.forEach((l, i) => {
      let x = 0, y = 0, tries = 0;
      do { x = rnd(g.cols); y = rnd(g.rows); tries++; } while ((taken.has(x + ',' + y) || Math.abs(x - hx) + Math.abs(y - hy) < 3) && tries < 300);
      taken.add(x + ',' + y); out.push({ x, y, l, born: now + i * 90, ph: Math.random() * 6.28, h: (l.charCodeAt(0) * 47) % 360, bad: 0 });
    });
    g.food = shuffle(out);
  };
  const burst = (cx, cy, col, n, kind = 'dot', spd = 1) => {
    const g = G.current; if (!g.fx) return; const k = g.lite ? 0.45 : 1;
    for (let i = 0; i < Math.round(n * k); i++) {
      const a = Math.random() * 6.283; const v = (0.08 + Math.random() * 0.22) * spd;
      g.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05, life: 0, max: 600 + Math.random() * 500, col: Array.isArray(col) ? col[rnd(col.length)] : col, sz: g.cell * (0.07 + Math.random() * 0.09), kind, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.02, gr: kind === 'conf' ? 0.0004 : 0.00025 });
    }
  };
  const confetti = () => {
    const g = G.current; if (!g.fx) return; const n = g.lite ? 40 : 90;
    for (let i = 0; i < n; i++) g.parts.push({ x: Math.random() * g.W, y: -10 - Math.random() * g.H * 0.3, vx: (Math.random() - 0.5) * 0.08, vy: 0.05 + Math.random() * 0.12, life: 0, max: 1800 + Math.random() * 900, col: CONF[rnd(CONF.length)], sz: g.cell * (0.1 + Math.random() * 0.1), kind: 'conf', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.02, gr: 0.00012 });
  };
  const centre = (x, y) => { const g = G.current; return [g.ox + (x + 0.5) * g.cell, g.oy + (y + 0.5) * g.cell]; };
  const hurt = (now, why, cx, cy) => {
    const g = G.current; sfx.bad();
    const inf = R.current.cfg.hearts >= 99; const nl = inf ? g.lives : g.lives - 1;
    g.lives = nl; setLives(nl); g.run = false; setRun(false); g.q = [];
    g.hurtUntil = now + 750; g.shakeUntil = now + 380; g.flashUntil = now + 260; g.resetAt = nl > 0 ? now + 750 : 0;
    const [px, py] = centre(cx, cy); burst(px, py, ['#FF6B6B', '#FFA8A8', '#FFFFFF'], 16, 'dot', 1.1);
    setMsg(why + (nl > 0 ? ' Press a direction to go again.' : ''));
    R.current.ctx.record(g.word, false);
  };
  const step = (now) => {
    const g = G.current; const c = R.current.cfg;
    let d = g.dir; if (g.q.length) { d = g.q.shift(); g.dir = d; }
    const [hx, hy] = g.snake[0]; let nx = hx + DV[d][0], ny = hy + DV[d][1];
    if (nx < 0 || ny < 0 || nx >= g.cols || ny >= g.rows) {
      if (c.wrap) { nx = (nx + g.cols) % g.cols; ny = (ny + g.rows) % g.rows; }
      else { hurt(now, '💥 Bump! The wall.', hx, hy); return; }
    }
    const f = g.food.find(q => q.x === nx && q.y === ny && now >= q.born);
    if (f && f.l !== g.word[g.got]) { f.bad = now; hurt(now, '❌ “' + f.l + '” is not next. The word needs “' + g.word[g.got] + '”.', nx, ny); return; }
    const body = f ? g.snake : g.snake.slice(0, -1);
    if (body.some(([x, y]) => x === nx && y === ny)) { hurt(now, '💥 Ouch! You bit your tail.', nx, ny); return; }
    if (f) { g.oldTail = null; g.snake = [[nx, ny], ...g.snake]; }
    else { g.oldTail = g.snake[g.snake.length - 1]; g.snake = [[nx, ny], ...g.snake.slice(0, -1)]; }
    g.lastStep = now; g.moving = true;
    if (!f) return;
    /* ✅ right letter */
    sfx.tick(); g.got += 1; setGot(g.got);
    const [px, py] = centre(nx, ny); const col = 'hsl(' + f.h + ',85%,60%)';
    burst(px, py, [col, '#FFFFFF', '#FFD43B'], 18, 'star');
    g.pops.push({ x: px, y: py, t: f.l, born: now, col });
    g.food = g.food.filter(q => q !== f);
    if (g.got >= g.word.length) {
      const w = g.word; sfx.good(); say(w); R.current.ctx.record(w, true);
      setScore(s => s + 10 * w.length); g.run = false; setRun(false); setMsg('🎉 ' + w + '!');
      g.food = []; g.happyUntil = now + 1500; g.banner = w; g.bannerAt = now; confetti();
      g.nextAt = now + 1500;
    } else placeFood();
  };
  const nextWord = () => {
    const { wi: w, words: ws } = R.current;
    if (w + 1 >= ws.length) setWi(ws.length); else { setWi(w + 1); setMsg('Next word! Press a direction.'); }
  };
  const turn = (d) => {
    const g = G.current; if (!g.cols || R.current.done || !R.current.item) return;
    if (!g.run) {
      if (g.lives <= 0 || g.resetAt || g.nextAt) return;
      g.q = []; if (d !== g.dir && d !== OPP[g.dir]) g.q.push(d);
      g.run = true; g.moving = false; g.lastStep = performance.now() - g.tickMs + 90; setRun(true); setMsg('');
      return;
    }
    const last = g.q.length ? g.q[g.q.length - 1] : g.dir;
    if (d !== last && d !== OPP[last] && g.q.length < 3) g.q.push(d);
  };
  const pause = () => { const g = G.current; if (!g.run) return; g.run = false; setRun(false); setMsg('⏸ Paused. Press a direction to go on.'); };
  const F = useRef({}); F.current = { step, nextWord, turn, placeFood, layoutSnake, pause };

  /* ---------- board size: fill the box with square cells ---------- */
  const layout = () => {
    const g = G.current; const box = boxRef.current; const cv = cvRef.current; if (!box || !cv) return;
    const W = Math.floor(box.clientWidth), H = Math.floor(box.clientHeight); if (W < 40 || H < 40) return;
    const minor = SQUARES[R.current.cfg.board] || 11; const pad = Math.round(clamp(Math.min(W, H) * 0.085, 14, 64)); /* a frame of real garden photo around the lawn */
    let S = Math.min(W - pad * 2, H - pad * 2) / minor;
    let cols = Math.max(minor, Math.floor((W - pad * 2) / S)), rows = Math.max(minor, Math.floor((H - pad * 2) / S));
    cols = Math.min(cols, Math.round(minor * 2.4)); rows = Math.min(rows, Math.round(minor * 2.4));
    S = Math.min((W - pad * 2) / cols, (H - pad * 2) / rows);
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const changed = cols !== g.cols || rows !== g.rows;
    Object.assign(g, { W, H, cell: S, cols, rows, dpr, ox: (W - cols * S) / 2, oy: (H - rows * S) / 2 });
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.bg = buildBg(g, () => { G.current.bg = buildBg(G.current); });
    if (changed && R.current.item && !R.current.done) {
      const wasRun = g.run; g.run = false; setRun(false); g.resetAt = 0;
      F.current.layoutSnake(Math.max(3, g.got + 1)); F.current.placeFood();
      if (wasRun) setMsg('The board changed size. Press a direction to go on.');
    }
  };
  const layoutR = useRef(layout); layoutR.current = layout;

  /* new word: fresh snake, food, voice */
  useEffect(() => {
    const g = G.current; g.word = word; g.got = 0; setGot(0); g.food = []; g.run = false; g.resetAt = 0; g.pal = wi % PAL.length;
    g.garden = wi % GARDENS.length; g.gardenAt = performance.now(); gardenImg(g.garden + 1); if (g.cols) g.bg = buildBg(g, () => { if (G.current.garden === g.garden) G.current.bg = buildBg(G.current); });
    if (!item) return;
    if (g.cols) { layoutSnake(3); placeFood(); }
    say(item.w);
  }, [wi, item]); // eslint-disable-line react-hooks/exhaustive-deps

  /* watch the box size (rotate, Big screen, window resize) */
  useEffect(() => {
    const box = boxRef.current; if (!box) return undefined;
    const go = () => { const g = G.current; const first = !g.cols; layoutR.current(); if (first && g.cols && R.current.item) { F.current.layoutSnake(3); F.current.placeFood(); } };
    go(); let ro = null;
    if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => go()); ro.observe(box); }
    window.addEventListener('resize', go);
    return () => { if (ro) ro.disconnect(); window.removeEventListener('resize', go); };
  }, [full]);
  useEffect(() => { layoutR.current(); }, [cfg.board]);

  /* keyboard + swipe (continuous swipe: the snake turns as soon as the finger moves) */
  useEffect(() => {
    const key = (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const m = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r' }[e.key];
      if (m) { e.preventDefault(); F.current.turn(m); }
      else if (e.key === 'p' || e.key === 'P') F.current.pause();
      else if (e.key === 'Escape') setFull(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    const box = boxRef.current; if (!box) return undefined;
    let sx = 0, sy = 0, on = false, moved = false;
    const down = (e) => { on = true; moved = false; sx = e.clientX; sy = e.clientY; };
    const move = (e) => {
      if (!on) return; const dx = e.clientX - sx, dy = e.clientY - sy; const g = G.current;
      const th = Math.max(18, Math.min(34, (g.cell || 30) * 0.6));
      if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
      moved = true; F.current.turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); sx = e.clientX; sy = e.clientY;
    };
    const up = () => { if (on && !moved && !G.current.run) F.current.turn(G.current.dir); on = false; };
    box.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { box.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, [full]);

  /* Big screen: lock page scroll; try real fullscreen where the browser allows it */
  useEffect(() => {
    if (!full) return undefined;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [full]);
  const toggleFull = () => {
    const nf = !full; setFull(nf); if (nf) setOpts(false);
    try {
      if (nf && !document.fullscreenElement && document.documentElement.requestFullscreen && window.matchMedia('(pointer: coarse)').matches) document.documentElement.requestFullscreen().catch(() => {});
      if (!nf && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* not supported (iPhone): the CSS big screen still works */ }
  };

  /* ---------- the animation loop ---------- */
  useEffect(() => {
    const g = G.current;
    try { const f = getComputedStyle(document.documentElement).getPropertyValue('--u-display').trim(); if (f) g.font = f; } catch { /* default font */ }
    g.lite = lowEnd(); let raf = 0; let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(50, now - last); last = now;
      const c = R.current.cfg; const sp = SPEED[c.speed] || SPEED.normal;
      g.tickMs = R.current.ctx.relax ? Math.max(sp.ms, 330) : Math.max(sp.min, sp.ms - sp.ramp * R.current.wi);
      g.fx = juiceOn() && !reduced();
      if (g.resetAt && now >= g.resetAt) { g.resetAt = 0; F.current.layoutSnake(Math.max(3, g.got + 1)); F.current.placeFood(); }
      if (g.nextAt && now >= g.nextAt) { g.nextAt = 0; F.current.nextWord(); }
      if (g.run && g.cols && now - g.lastStep >= g.tickMs) F.current.step(now);
      try { draw(g, cvRef.current, now, dt, R.current.cfg, !!R.current.done); } catch { /* never break the game on a drawing hiccup */ }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => { if (done && words.length) { const t = setTimeout(() => ctx.finish(Math.min(wi, words.length), words.length, { title: '🐍 Word Snake: ' + score + ' points' }), lives <= 0 ? 1500 : 600); return () => clearTimeout(t); } return undefined; }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!words.length) return <p className="u-msg">This game needs at least 3 single words (3 to 7 letters).</p>;
  const inf = cfg.hearts >= 99;
  const hearts = inf ? '❤️ ∞' : '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, cfg.hearts - lives));
  const m = item ? meaning(item) : '';
  const g = ctx.grade || 0;
  const content = (
    <>
      <div className="sn-top">
        <div className="sn-hud"><span className="sn-pill">📖 {Math.min(wi + 1, words.length)}/{words.length}</span><span className="sn-pill">⭐ {score}</span><span className="sn-pill sn-hearts" aria-label={inf ? 'Hearts: unlimited' : lives + ' hearts'}>{hearts}</span></div>
        {item && !done && <div className="sn-target">
          <Pic p={item.p} w={item.w} className="sn-tpic" />
          <div className="sn-tw">
            {m && m !== item.p ? <span className="sn-tj">{m}</span> : null}
            <span className="sn-spell" aria-label={'Letters so far: ' + word.slice(0, got)}>{word.split('').map((c, i) => <b key={wi + '-' + i} className={i < got ? 'on' : i === got ? 'next' : ''}>{i < got ? c : ''}</b>)}</span>
          </div>
          <button className="u-btn sn-say" onClick={() => say(item.w)} aria-label="Hear the word">🔊</button>
        </div>}
      </div>
      <div ref={boxRef} className={'sn-box' + (cfg.wrap ? ' wrap' : '')}><canvas ref={cvRef} role="img" aria-label={'Snake board. Spell the word with ' + word.length + ' letters.'} /></div>
      <p className="sn-msg" aria-live="polite">{msg}</p>
      <div className="sn-ctrl">
        <div className="sn-bar">
          {!run && !done && <button className="u-btn u-main sn-go" onClick={() => turn(G.current.dir)}>▶ Start</button>}
          {run && <button className="u-btn" onClick={pause}>⏸ Pause</button>}
          <button className="u-btn" onClick={toggleFull} aria-pressed={full}>{full ? '✕ Small' : '⛶ Big screen'}</button>
          {L.teacher && !full && <button className={'u-btn' + (opts ? ' sn-on' : '')} onClick={() => setOpts(o => !o)} aria-expanded={opts}>🧑‍🏫 Snake options</button>}
        </div>
        <Pad onDir={turn} />
      </div>
      {L.teacher && opts && !full && (
        <div className="sn-opts" role="group" aria-label="Snake options for the teacher">
          <ORow label="✨ Quick set" ja="学年で一発設定" value={cfg.preset} onPick={v => setCfg({ preset: v })}
            opts={[['auto', 'Auto (Grade ' + g + ')'], [3, 'Gr 3'], [4, 'Gr 4'], [5, 'Gr 5'], [6, 'Gr 6'], [7, 'JHS']]} />
          <ORow label="🏃 Speed" ja="速さ" value={cfg.speed} onPick={v => setCfg({ speed: v })}
            opts={[['snail', '🐌 Very slow'], ['slow', '🐢 Slow'], ['normal', '🐇 Normal'], ['fast', '🚀 Fast']]} />
          <ORow label="🔲 Squares" ja="マスの大きさ" value={cfg.board} onPick={v => setCfg({ board: v })}
            opts={[['big', '🟩 Big'], ['medium', 'Medium'], ['small', 'Small (more)']]} />
          <ORow label="🧱 Walls" ja="かべ" value={cfg.wrap} onPick={v => setCfg({ wrap: v })}
            opts={[[false, '💥 Bump = lose ❤️'], [true, '🌀 Go through']]} />
          <ORow label="🍎 Wrong letters" ja="まちがい文字の数" value={cfg.decoys} onPick={v => setCfg({ decoys: v })}
            opts={[[1, '1'], [2, '2'], [3, '3'], [4, '4']]} />
          <ORow label="❤️ Hearts" ja="ハート" value={cfg.hearts} onPick={v => setCfg({ hearts: v })}
            opts={[[3, '3'], [5, '5'], [99, '∞']]} />
          <ORow label="💡 Glow on the next letter" ja="次の文字を光らせる" value={cfg.hint} onPick={v => setCfg({ hint: v })}
            opts={[[false, 'Off'], [true, '💡 On']]} />
          <p className="u-small sn-onote">Saved on this device for Grade {g}. Normal and Fast get a little quicker each word (not in 😌 Relax). Squares and hearts change at once; speed changes on the next step.</p>
        </div>
      )}
      {!full && <p className="u-small u-center sn-rule">Eat the letters in order to spell the word. Wrong letter{cfg.wrap ? '' : ', wall'} or tail = lose a heart. <span lang="ja">正しい順に文字を食べて単語を作ろう！</span></p>}
    </>
  );
  if (full && typeof document !== 'undefined') return createPortal(<div className="sn-wrap sn-full" style={{ ['--c']: ctx.color }} role="dialog" aria-label="Word Snake, big screen">{content}</div>, document.body);
  return <div className="sn-wrap" style={{ ['--c']: ctx.color }}>{content}</div>;
}

/* =====================================================================
   Drawing
   ===================================================================== */
function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function buildBg(g, onload) {
  const c = document.createElement('canvas'); c.width = Math.round(g.W * g.dpr); c.height = Math.round(g.H * g.dpr);
  const x = c.getContext('2d'); if (!x) return c; x.scale(g.dpr, g.dpr);
  const S = g.cell; const BW = g.cols * S, BH = g.rows * S;
  /* the real garden photo, covering the whole box */
  const im = gardenImg(g.garden || 0, onload);
  let gr = x.createLinearGradient(0, 0, 0, g.H); gr.addColorStop(0, '#6CC26A'); gr.addColorStop(1, '#4E9F55'); x.fillStyle = gr; x.fillRect(0, 0, g.W, g.H);
  if (im && im.complete && im.naturalWidth) {
    const k = Math.max(g.W / im.naturalWidth, g.H / im.naturalHeight); const w = im.naturalWidth * k, h = im.naturalHeight * k;
    x.drawImage(im, (g.W - w) / 2, (g.H - h) / 2, w, h);
    x.fillStyle = 'rgba(20,40,20,0.12)'; x.fillRect(0, 0, g.W, g.H);
  }
  /* the clay lawn bed: a soft shadow, a rounded clay rim, then the squares */
  x.save(); x.shadowColor = 'rgba(20,40,10,0.45)'; x.shadowBlur = S * 0.6; x.shadowOffsetY = S * 0.18;
  rr(0, x, g.ox - S * 0.12, g.oy - S * 0.12, BW + S * 0.24, BH + S * 0.24, S * 0.42); x.fillStyle = '#E9DCC0'; x.fill(); x.restore();
  rr(0, x, g.ox - S * 0.12, g.oy - S * 0.12, BW + S * 0.24, BH + S * 0.24, S * 0.42);
  gr = x.createLinearGradient(0, g.oy, 0, g.oy + BH); gr.addColorStop(0, '#F6ECD6'); gr.addColorStop(1, '#D9C7A2'); x.fillStyle = gr; x.fill();
  x.lineWidth = Math.max(1.5, S * 0.05); x.strokeStyle = 'rgba(120,90,50,0.35)'; x.stroke();
  rr(0, x, g.ox, g.oy, BW, BH, S * 0.3); x.fillStyle = '#5DAF55'; x.fill();
  for (let yy = 0; yy < g.rows; yy++) for (let xx = 0; xx < g.cols; xx++) {
    const px = g.ox + xx * S, py = g.oy + yy * S; const a = (xx + yy) % 2 === 0;
    rr(0, x, px + 1, py + 1, S - 2, S - 2, S * 0.2);
    const tg = x.createLinearGradient(px, py, px, py + S); tg.addColorStop(0, a ? '#C6F3A8' : '#B2EA92'); tg.addColorStop(1, a ? '#B4EA94' : '#9FDF7E');
    x.fillStyle = tg; x.fill();
  }
  /* little clay flowers on the rim, in the colours of this garden */
  { const pet = GARDENS[(g.garden || 0) % GARDENS.length].pet; const step = S * 1.6; const r0 = S * 0.15; let k = 0;
    const bloom = (fx, fy) => { const pc = pet[k++ % pet.length]; for (let q = 0; q < 5; q++) { const a = q * 1.2566 + k; x.beginPath(); x.arc(fx + Math.cos(a) * r0, fy + Math.sin(a) * r0, r0 * 0.9, 0, 6.283); x.fillStyle = pc; x.fill(); x.lineWidth = 0.8; x.strokeStyle = 'rgba(0,0,0,0.12)'; x.stroke(); } x.beginPath(); x.arc(fx, fy, r0 * 0.6, 0, 6.283); x.fillStyle = '#F2B51F'; x.fill(); };
    for (let fx = g.ox + S * 0.4; fx < g.ox + BW - S * 0.2; fx += step) { bloom(fx, g.oy - S * 0.06); bloom(fx + step / 2, g.oy + BH + S * 0.06); }
    for (let fy = g.oy + S * 0.9; fy < g.oy + BH - S * 0.4; fy += step) { bloom(g.ox - S * 0.06, fy); bloom(g.ox + BW + S * 0.06, fy + step / 2); } }
  /* inner shade along the rim so the lawn sits inside the bed */
  x.save(); rr(0, x, g.ox, g.oy, BW, BH, S * 0.3); x.clip(); x.lineWidth = S * 0.35; x.strokeStyle = 'rgba(40,80,30,0.18)'; rr(0, x, g.ox - S * 0.1, g.oy - S * 0.1, BW + S * 0.2, BH + S * 0.2, S * 0.36); x.stroke(); x.restore();
  /* little flowers and grass */
  const R = seeded(g.cols * 131 + g.rows * 17 + 7); const pet = ['#FFFFFF', '#FFC9DE', '#FFF3BF', '#D0EBFF'];
  for (let yy = 0; yy < g.rows; yy++) for (let xx = 0; xx < g.cols; xx++) {
    const r = R(); if (r > 0.12) continue;
    const cx = g.ox + (xx + 0.2 + R() * 0.6) * S, cy = g.oy + (yy + 0.2 + R() * 0.6) * S;
    x.globalAlpha = 0.6;
    if (r < 0.05) {
      const pc = pet[Math.floor(R() * pet.length)]; const pr = S * 0.055;
      for (let k = 0; k < 5; k++) { const a = k * 1.2566; x.beginPath(); x.arc(cx + Math.cos(a) * pr * 1.3, cy + Math.sin(a) * pr * 1.3, pr, 0, 6.283); x.fillStyle = pc; x.fill(); }
      x.beginPath(); x.arc(cx, cy, pr * 0.8, 0, 6.283); x.fillStyle = '#FCC419'; x.fill();
    } else {
      x.strokeStyle = '#5DAE4F'; x.lineWidth = Math.max(1, S * 0.035); x.lineCap = 'round';
      for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(cx + k * S * 0.06, cy + S * 0.08); x.quadraticCurveTo(cx + k * S * 0.08, cy - S * 0.02, cx + k * S * 0.12, cy - S * 0.1); x.stroke(); }
    }
    x.globalAlpha = 1;
  }
  /* soft light from the top left + vignette */
  gr = x.createRadialGradient(g.W * 0.25, g.H * 0.15, 0, g.W * 0.25, g.H * 0.15, Math.max(g.W, g.H) * 0.8);
  gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, g.W, g.H);
  gr = x.createRadialGradient(g.W / 2, g.H / 2, Math.min(g.W, g.H) * 0.35, g.W / 2, g.H / 2, Math.max(g.W, g.H) * 0.75);
  gr.addColorStop(0, 'rgba(0,40,0,0)'); gr.addColorStop(1, 'rgba(0,40,0,0.22)'); x.fillStyle = gr; x.fillRect(0, 0, g.W, g.H);
  return c;
}

function draw(g, cv, now, dt, cfg, done) {
  if (!cv || !g.cols || !g.snake.length) return;
  const x = cv.getContext('2d'); if (!x) return;
  const S = g.cell; const C = (cx, cy) => [g.ox + (cx + 0.5) * S, g.oy + (cy + 0.5) * S];
  x.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); x.clearRect(0, 0, g.W, g.H);
  let sx = 0, sy = 0;
  if (g.fx && now < g.shakeUntil) { const k = (g.shakeUntil - now) / 380; sx = (Math.random() - 0.5) * S * 0.3 * k; sy = (Math.random() - 0.5) * S * 0.3 * k; }
  x.save(); x.translate(sx, sy);
  if (g.bg) x.drawImage(g.bg, 0, 0, g.W, g.H);
  /* 🌀 walls you can go through: a moving dashed glow on the edge */
  if (cfg.wrap) {
    x.save(); x.setLineDash([S * 0.32, S * 0.22]); x.lineDashOffset = -now / 35; x.lineWidth = Math.max(2, S * 0.07);
    x.strokeStyle = 'rgba(132,94,247,0.75)'; x.shadowColor = 'rgba(132,94,247,0.9)'; x.shadowBlur = 8;
    rr(0, x, g.ox + 1, g.oy + 1, g.cols * S - 2, g.rows * S - 2, S * 0.3); x.stroke(); x.restore();
  }
  const need = g.word[g.got];
  /* 🍎 letter bubbles */
  for (const f of g.food) {
    const age = now - f.born; if (age < 0) continue;
    const sc = age < 420 ? easeBack(age / 420) : 1; const bob = Math.sin(now / 380 + f.ph) * S * 0.05;
    const [cx0, cy] = C(f.x, f.y); const cx = cx0 + (f.bad && now - f.bad < 450 ? Math.sin((now - f.bad) / 25) * S * 0.08 : 0);
    const r = S * 0.43 * sc;
    x.beginPath(); x.ellipse(cx, cy + S * 0.36, r * 0.75, r * 0.22, 0, 0, 6.283); x.fillStyle = 'rgba(0,50,0,0.18)'; x.fill();
    if (cfg.hint && f.l === need) {
      const p = 0.5 + 0.5 * Math.sin(now / 220); const gr = x.createRadialGradient(cx, cy + bob, r * 0.6, cx, cy + bob, r * (1.55 + p * 0.25));
      gr.addColorStop(0, 'rgba(255,212,59,0.95)'); gr.addColorStop(1, 'rgba(255,212,59,0)'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy + bob, r * 1.8, 0, 6.283); x.fill();
    }
    const gb = x.createRadialGradient(cx - r * 0.35, cy + bob - r * 0.4, r * 0.1, cx, cy + bob, r);
    gb.addColorStop(0, 'hsl(' + f.h + ',95%,90%)'); gb.addColorStop(0.55, 'hsl(' + f.h + ',85%,68%)'); gb.addColorStop(1, 'hsl(' + f.h + ',70%,50%)');
    x.beginPath(); x.arc(cx, cy + bob, r, 0, 6.283); x.fillStyle = f.bad && now - f.bad < 450 ? '#FF8787' : gb; x.fill();
    x.lineWidth = Math.max(1.5, S * 0.04); x.strokeStyle = 'rgba(30,30,60,0.35)'; x.stroke();
    x.beginPath(); x.ellipse(cx - r * 0.32, cy + bob - r * 0.45, r * 0.32, r * 0.16, -0.5, 0, 6.283); x.fillStyle = 'rgba(255,255,255,0.7)'; x.fill();
    if (sc > 0.35) {
      x.font = '700 ' + Math.round(S * 0.6 * sc) + 'px ' + g.font; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = Math.max(2, S * 0.08); x.strokeStyle = 'rgba(255,255,255,0.85)'; x.strokeText(f.l, cx, cy + bob + S * 0.03);
      x.fillStyle = '#1B1F3B'; x.fillText(f.l, cx, cy + bob + S * 0.03);
    }
  }
  /* 🐍 the snake */
  const n = g.snake.length; const e = g.moving ? clamp((now - g.lastStep) / g.tickMs, 0, 1) : 1;
  const wrapD = (a, b) => { let dx = b[0] - a[0], dy = b[1] - a[1]; if (dx > 1) dx -= g.cols; if (dx < -1) dx += g.cols; if (dy > 1) dy -= g.rows; if (dy < -1) dy += g.rows; return [dx, dy]; };
  const lerpC = (a, b, t) => { const [dx, dy] = wrapD(a, b); return [b[0] - dx * (1 - t), b[1] - dy * (1 - t)]; };
  const H = n > 1 && g.moving ? lerpC(g.snake[1], g.snake[0], e) : g.snake[0];
  const T = g.moving && g.oldTail ? lerpC(g.oldTail, g.snake[n - 1], e) : null;
  /* polylines in cell units; a break where the snake goes through a wall */
  const lines = []; let cur = [H];
  for (let i = 1; i < n; i++) {
    const a = g.snake[i - 1], b = g.snake[i];
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1) { const [dx, dy] = wrapD(b, a); cur.push([a[0] - dx * 0.55, a[1] - dy * 0.55]); lines.push(cur); cur = [[b[0] + dx * 0.55, b[1] + dy * 0.55], b]; }
    else cur.push(b);
  }
  if (T) {
    const b = g.snake[n - 1];
    if (Math.abs(T[0] - b[0]) + Math.abs(T[1] - b[1]) > 1.01) { const [dx, dy] = wrapD(g.oldTail, b); cur.push([b[0] - dx * 0.55, b[1] - dy * 0.55]); lines.push(cur); cur = [[g.oldTail[0] + dx * 0.55, g.oldTail[1] + dy * 0.55], T]; }
    else cur.push(T);
  }
  lines.push(cur);
  const total = Math.max(1, n - 1 + (T ? 1 - e : 0));
  const [c1, c2] = clayHead(false) ? CLAY : PAL[g.pal % PAL.length];
  const happy = now < g.happyUntil; const sore = now < g.hurtUntil;
  x.save(); rr(0, x, g.ox, g.oy, g.cols * S, g.rows * S, S * 0.3); x.clip();
  x.lineCap = 'round'; x.lineJoin = 'round';
  const pass = (kind) => {
    let dist = 0;
    for (const ln of lines) {
      for (let i = 1; i < ln.length; i++) {
        const [ax, ay] = C(ln[i - 1][0], ln[i - 1][1]); const [bx, by] = C(ln[i][0], ln[i][1]);
        const segL = Math.hypot(ln[i][0] - ln[i - 1][0], ln[i][1] - ln[i - 1][1]); const fr = clamp((dist + segL / 2) / total, 0, 1); dist += segL;
        const w = S * (0.74 - 0.24 * fr);
        const oy2 = kind === 'shadow' ? S * 0.13 : 0; x.beginPath(); x.moveTo(ax, ay + oy2); x.lineTo(bx, by + oy2);
        if (kind === 'shadow') { x.strokeStyle = 'rgba(0,40,0,0.2)'; x.lineWidth = w; x.stroke(); }
        else if (kind === 'edge') { x.strokeStyle = shade(c1, 0.62); x.lineWidth = w + Math.max(2, S * 0.07); x.stroke(); }
        else if (kind === 'body') { x.strokeStyle = happy && !clayHead(false) ? 'hsl(' + ((now / 4 + fr * 300) % 360) + ',85%,60%)' : mix(c1, c2, fr); x.lineWidth = w; x.stroke(); }
      }
    }
  };
  pass('shadow'); pass('edge'); pass('body');
  /* one glossy line along the back */
  x.save(); x.translate(-S * 0.05, -S * 0.13); x.strokeStyle = clayHead(false) ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.33)'; x.lineWidth = S * 0.13;
  for (const ln of lines) { x.beginPath(); ln.forEach((pt, i) => { const [px, py] = C(pt[0], pt[1]); if (i) x.lineTo(px, py); else x.moveTo(px, py); }); x.stroke(); }
  x.restore();
  /* segment spots, and the letters it has eaten riding on its back */
  for (let i = n - 1; i >= 1; i--) {
    const from = i + 1 < n ? g.snake[i + 1] : g.oldTail; const P = g.moving && from ? lerpC(from, g.snake[i], e) : g.snake[i];
    const [px, py] = C(P[0], P[1]); const fr = i / total;
    if (i <= g.got) {
      const ch = g.word[g.got - i]; const r = S * 0.29;
      x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fillStyle = '#FFFFFF'; x.fill(); x.lineWidth = Math.max(1.5, S * 0.05); x.strokeStyle = shade(c1, 0.7); x.stroke();
      x.font = '700 ' + Math.round(S * 0.42) + 'px ' + g.font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = shade(c1, 0.55); x.fillText(ch, px, py + S * 0.02);
    } else if (i % 2 === 0) {
      x.beginPath(); x.arc(px, py, S * (0.11 - 0.04 * fr), 0, 6.283); x.fillStyle = clayHead(false) ? 'rgba(214,240,110,0.85)' : 'rgba(255,255,255,0.45)'; x.fill();
    }
  }
  /* head */
  let ta; if (g.moving && n > 1) { const [dx, dy] = wrapD(g.snake[1], g.snake[0]); ta = Math.atan2(dy, dx); } else ta = Math.atan2(DV[g.dir][1], DV[g.dir][0]);
  let da = ta - g.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; g.ang += da * Math.min(1, dt / 70);
  const [hx, hy] = C(H[0], H[1]);
  x.save(); x.translate(hx, hy + S * 0.1); x.rotate(g.ang); x.beginPath(); x.ellipse(S * 0.06, 0, S * 0.5, S * 0.44, 0, 0, 6.283); x.fillStyle = 'rgba(0,40,0,0.22)'; x.fill(); x.restore();
  x.save(); x.translate(hx, hy); x.rotate(g.ang);
  if (g.run && !sore && (now % 1900) < 280) {
    const k = Math.sin(((now % 1900) / 280) * Math.PI); x.strokeStyle = '#E03131'; x.lineWidth = Math.max(1.5, S * 0.06); x.lineCap = 'round';
    x.beginPath(); x.moveTo(S * 0.45, 0); x.lineTo(S * (0.45 + 0.3 * k), 0); x.lineTo(S * (0.45 + 0.4 * k), -S * 0.08 * k); x.moveTo(S * (0.45 + 0.3 * k), 0); x.lineTo(S * (0.45 + 0.4 * k), S * 0.08 * k); x.stroke();
  }
  const hImg = clayHead(happy);
  if (hImg) {
    /* 🟢 10 Dec 2026: the clay head painted in Google Flow (seen from above, facing right). Happy = smiling closed eyes. */
    x.save(); if (sore) x.filter = 'saturate(.5) brightness(1.1)';
    x.drawImage(hImg, -S * 0.56, -S * 0.48, S * 1.25, S * 0.96); x.restore();
    if (sore) { x.strokeStyle = 'rgba(224,49,49,.75)'; x.lineWidth = Math.max(2, S * 0.06); x.beginPath(); x.ellipse(S * 0.06, 0, S * 0.6, S * 0.5, 0, 0, 6.283); x.stroke(); }
  } else {
  const hg = x.createRadialGradient(S * 0.1, -S * 0.15, S * 0.05, 0, 0, S * 0.55);
  hg.addColorStop(0, happy ? '#FFF3BF' : mix(c1, '#FFFFFF', 0.35)); hg.addColorStop(1, c1);
  x.beginPath(); x.ellipse(S * 0.06, 0, S * 0.5, S * 0.44, 0, 0, 6.283); x.fillStyle = hg; x.fill();
  x.lineWidth = Math.max(2, S * 0.06); x.strokeStyle = shade(c1, 0.62); x.stroke();
  x.fillStyle = 'rgba(255,135,170,0.55)'; for (const s of [-1, 1]) { x.beginPath(); x.arc(-S * 0.05, s * S * 0.3, S * 0.075, 0, 6.283); x.fill(); }
  x.fillStyle = shade(c1, 0.5); for (const s of [-1, 1]) { x.beginPath(); x.arc(S * 0.44, s * S * 0.07, S * 0.025, 0, 6.283); x.fill(); }
  const blink = (now % 3300) < 130;
  for (const s of [-1, 1]) {
    const ex = S * 0.14, ey = s * S * 0.19;
    if (sore) { x.strokeStyle = '#1B1F3B'; x.lineWidth = Math.max(1.5, S * 0.05); const k = S * 0.07; x.beginPath(); x.moveTo(ex - k, ey - k); x.lineTo(ex + k, ey + k); x.moveTo(ex + k, ey - k); x.lineTo(ex - k, ey + k); x.stroke(); }
    else if (happy) { x.strokeStyle = '#1B1F3B'; x.lineWidth = Math.max(1.5, S * 0.05); x.beginPath(); x.arc(ex, ey + S * 0.03, S * 0.08, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
    else if (blink) { x.strokeStyle = '#1B1F3B'; x.lineWidth = Math.max(1.5, S * 0.045); x.beginPath(); x.moveTo(ex, ey - S * 0.09); x.lineTo(ex, ey + S * 0.09); x.stroke(); }
    else {
      x.beginPath(); x.arc(ex, ey, S * 0.135, 0, 6.283); x.fillStyle = '#FFFFFF'; x.fill(); x.lineWidth = Math.max(1, S * 0.03); x.strokeStyle = 'rgba(0,0,0,0.25)'; x.stroke();
      x.beginPath(); x.arc(ex + S * 0.045, ey, S * 0.07, 0, 6.283); x.fillStyle = '#1B1F3B'; x.fill();
      x.beginPath(); x.arc(ex + S * 0.065, ey - S * 0.03, S * 0.025, 0, 6.283); x.fillStyle = '#FFFFFF'; x.fill();
    }
  }
  if (happy) { x.strokeStyle = '#1B1F3B'; x.lineWidth = Math.max(1.5, S * 0.045); x.beginPath(); x.arc(S * 0.28, 0, S * 0.12, -1.1, 1.1); x.stroke(); }
  }
  x.restore();
  /* ghost arrow: which way the snake will go */
  if (!g.run && !done && !g.resetAt && !g.nextAt && g.lives > 0) {
    const p = 0.5 + 0.5 * Math.sin(now / 260); const [dx, dy] = DV[g.dir]; const [ax, ay] = C(g.snake[0][0] + dx * (0.95 + p * 0.25), g.snake[0][1] + dy * (0.95 + p * 0.25));
    x.save(); x.translate(ax, ay); x.rotate(Math.atan2(dy, dx)); x.globalAlpha = 0.45 + 0.35 * p; x.fillStyle = '#FFFFFF';
    x.beginPath(); x.moveTo(S * 0.22, 0); x.lineTo(-S * 0.12, -S * 0.2); x.lineTo(-S * 0.04, 0); x.lineTo(-S * 0.12, S * 0.2); x.closePath(); x.fill(); x.restore();
  }
  x.restore(); /* clip */
  /* sparkles, stars, confetti */
  const ps = g.parts; for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; p.life += dt; if (p.life >= p.max) { ps.splice(i, 1); continue; }
    p.vx *= 0.985; p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const a = 1 - p.life / p.max; x.globalAlpha = Math.min(1, a * 1.4); x.fillStyle = p.col;
    if (p.kind === 'conf') { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillRect(-p.sz, -p.sz * 0.45, p.sz * 2, p.sz * 0.9); x.restore(); }
    else if (p.kind === 'star') { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.beginPath(); for (let k = 0; k < 10; k++) { const rr2 = k % 2 ? p.sz * 0.45 : p.sz * 1.1; x.lineTo(Math.cos(k * 0.6283) * rr2, Math.sin(k * 0.6283) * rr2); } x.closePath(); x.fill(); x.restore(); }
    else { x.beginPath(); x.arc(p.x, p.y, p.sz, 0, 6.283); x.fill(); }
  }
  x.globalAlpha = 1;
  /* the eaten letter floats up */
  for (let i = g.pops.length - 1; i >= 0; i--) {
    const p = g.pops[i]; const age = now - p.born; if (age > 900) { g.pops.splice(i, 1); continue; }
    const t = age / 900; const sc = t < 0.25 ? easeBack(t / 0.25) : 1;
    x.globalAlpha = 1 - Math.max(0, (t - 0.55) / 0.45); x.font = '700 ' + Math.round(S * 0.8 * sc) + 'px ' + g.font; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = Math.max(3, S * 0.12); x.strokeStyle = '#FFFFFF'; x.strokeText(p.t, p.x, p.y - t * S * 1.3); x.fillStyle = p.col; x.fillText(p.t, p.x, p.y - t * S * 1.3);
  }
  x.globalAlpha = 1;
  /* 🎉 the finished word, big */
  if (g.gardenAt && now - g.gardenAt < 3200) {
    const t = (now - g.gardenAt) / 3200; const al = t < 0.1 ? t / 0.1 : t > 0.8 ? (1 - t) / 0.2 : 1; const nm = GARDENS[(g.garden || 0) % GARDENS.length].name;
    const fs = clamp(S * 0.42, 12, 22); x.font = '700 ' + fs + 'px ' + g.font; x.textAlign = 'left'; x.textBaseline = 'middle';
    const tw = x.measureText(nm).width; x.globalAlpha = al * 0.95; rr(0, x, g.ox + S * 0.25, g.oy + S * 0.25, tw + fs * 1.2, fs * 1.7, fs * 0.85); x.fillStyle = 'rgba(255,250,240,0.92)'; x.fill();
    x.fillStyle = '#2f4a22'; x.fillText(nm, g.ox + S * 0.25 + fs * 0.6, g.oy + S * 0.25 + fs * 0.88); x.globalAlpha = 1;
  }
  if (g.banner && now - g.bannerAt < 1500) {
    const t = (now - g.bannerAt) / 1500; const sc = t < 0.2 ? easeBack(t / 0.2) : 1; const fs = Math.min(g.W / (g.banner.length * 0.75 + 1.5), S * 2.2) * sc;
    x.globalAlpha = 1 - Math.max(0, (t - 0.8) / 0.2); x.font = '700 ' + Math.round(fs) + 'px ' + g.font; x.textAlign = 'center'; x.textBaseline = 'middle';
    const tw = x.measureText(g.banner).width; rr(0, x, g.W / 2 - tw / 2 - fs * 0.5, g.H / 2 - fs * 0.75, tw + fs, fs * 1.5, fs * 0.75);
    x.fillStyle = 'rgba(255,255,255,0.92)'; x.fill(); x.lineWidth = Math.max(3, fs * 0.08); x.strokeStyle = PAL[g.pal % PAL.length][0]; x.stroke();
    x.fillStyle = PAL[g.pal % PAL.length][0]; x.fillText(g.banner, g.W / 2, g.H / 2 + fs * 0.04); x.globalAlpha = 1;
  }
  if (now < g.flashUntil) { x.fillStyle = 'rgba(255,60,60,' + (0.28 * (g.flashUntil - now) / 260) + ')'; x.fillRect(-20, -20, g.W + 40, g.H + 40); }
  x.restore(); /* shake */
}
