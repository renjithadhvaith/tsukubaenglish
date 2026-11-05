// @ts-nocheck -- UI file; checked by the Learning Hub tests (build + Chromium route bot)
/* 📖 Paper Peek Comics (v36, 2026-11). A comic made of paper cut-out layers you can look around.
   Idea from "Tilt to Peek" (monoradio102.github.io/tilt-to-peek): tilt your phone and each manga panel turns.
   That page turns AI orbit videos; ours is real depth instead: every panel is 4–7 paper layers (paperart.tsx),
   and tilting moves each layer by its depth, so you can PEEK behind the box / table / bush. A gold star hides
   behind something in every panel: tap it to collect a unit word.
   Tilt: 📱 phone/tablet sensor (iPad asks permission on the button), 🖱️ mouse on a computer, ✋ drag a panel (turns only that one).
   Then: 🔊 Read to me (words light up), あ Japanese, 💬 bubbles on/off, ⚫ B&W, 🎯 recenter → quiz (5) → your turn (speaking frames).
   Score = quiz right + peek stars found.
   v50 LIGHT MODE (iPad crash fix): a panel is 6–8 paper layers; in the full look every layer is its own GPU surface (≈ 220 MB on an iPad,
   +60 MB for the reader, and the page behind the reader kept all of it), and iPad Safari closed the tab. Light mode (default on iPad/iPhone/slow
   tablets, 🪶 button, ?lite=1 / ?lite=0 in the address) draws each panel as ONE picture whose layers are moved with SVG transforms, draws only the
   panels near the screen, frees the page while the full-screen reader is open and skips the native full-screen call on Apple devices. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GameCtx } from './types';
import { speakLine, stopSpeech, say } from '../lib/speech';
import { vpWarm } from '../lib/voicepack';
import { store } from '../lib/core';
import { comicsFor, comicLines } from '../data/comics';
import type { Comic, ComicLine } from '../data/comics';
import { scenesFor } from './paperart';
import './papercomic.css';

/* SVG arrows (◀ ▶ characters would become 3D pictures in 🧊 3D-everywhere) */
const Chev = ({ d }: { d: 'l' | 'r' }) => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={d === 'l' ? 'M15 5 8 12l7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const WHO: Record<string, string> = { mei: 'Mei', sora: 'Sora', lina: 'Lina', mom: 'Lina’s mom', mmom: 'Mei’s mom', renji: 'Mr. Renji', tora: 'Tora', pan: 'Pan', kiki: 'Kiki', momo: 'Momo', cam: 'Cam', fox: 'Mr. Fox', zib: 'Zib', pip: 'Pip', blorp: 'Blorp', nar: '' };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const shuffle = <T,>(a: T[]): T[] => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function reduced() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } }
function lowEnd() { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } }
function appleTouch() { try { const n: any = navigator; return /iPad|iPhone|iPod/.test(String(n.userAgent || '')) || (n.platform === 'MacIntel' && (n.maxTouchPoints || 0) > 1); } catch { return false; } }
/** v50: light mode default. Address ?lite=1 / ?lite=0 wins (testing), then the 🪶 choice saved on this device, else iPad/iPhone/slow tablets */
function liteDefault(): boolean {
  try { const q = new URLSearchParams(location.search).get('lite'); if (q === '1') return true; if (q === '0') return false; } catch { /* ignore */ }
  const s = store.get<string>('pc.lite', ''); if (s === '1') return true; if (s === '0') return false;
  return appleTouch() || lowEnd();
}
/** v50 crash note: the reader writes 'pc.run' while it is open and removes it when it closes normally. If it is still there at the next start, the page
    was killed while reading (iPad: out of memory). Then light mode is switched on for good and the child is told. Read once, then removed. */
function takeCrash(): string {
  try {
    const r = store.get<any>('pc.run', null); store.del('pc.run');
    if (!r || !r.t || Date.now() - r.t > 6 * 3600 * 1000) return '';
    store.set('pc.lite', '1');
    return 'The app closed last time while you were reading panel ' + ((+r.p || 0) + 1) + '. Light mode is on now. 前回、読んでいる途中でアプリが止まりました。軽いモードにしました。';
  } catch { return ''; }
}
/** light mode: a layer's shift in picture units (same maths as the CSS percentages of the full look: 26 units sideways, 16 up/down per unit of depth) */
const layerShift = (z: number, x: number, y: number) => `translate(${(-x * z * 26).toFixed(2)} ${(-y * z * 16).toFixed(2)})`;
/** light mode: move the paper layers of one panel with SVG transforms; the speech bubbles keep their own small shift */
function moveLite(el: HTMLElement, x: number, y: number) {
  const qx = Math.round(x * 100) / 100, qy = Math.round(y * 100) / 100; const key = qx + ',' + qy;
  if (el.dataset.lt === key) return; el.dataset.lt = key;
  el.querySelectorAll('.pc-lyr').forEach(g => { const z = +((g as SVGElement).dataset.z || 0); (g as SVGElement).setAttribute('transform', layerShift(z, qx, qy)); });
  const b = el.querySelector('.pc-bubs') as HTMLElement | null; if (b) { b.style.setProperty('--tx', String(qx)); b.style.setProperty('--ty', String(qy)); }
}
function finePointer() { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch { return false; } }
function routeIds() { const p = (typeof location === 'undefined' ? '' : location.hash).replace(/^#\/?/, '').split('/'); return { gid: p[0] || '', uid: p[1] || '' }; }
/** for GAME_META.need: is there a comic for this unit? */
export function comicNeed(): string | null { const r = routeIds(); return comicsFor(r.gid, r.uid).length ? null : 'No Paper Peek Comic is available in this unit yet.'; }
/** which comic to show when a unit has more than one: the saved pick, else the one made for exactly this unit, else the first */
function chooseComic(list: Comic[], uid: string, which: string): Comic | undefined {
  if (!list.length) return undefined;
  const saved = which ? list.find(c => c.id === which) : undefined;
  if (saved) return saved;
  if (uid && uid !== 'mix') {
    const mine = list.filter(c => c.units.includes(uid)).sort((a, b) => a.units.length - b.units.length);
    if (mine[0]) return mine[0];
  }
  return list[0];
}
export function comicLabel(c: Comic): string {
  const g = /^g\d$/.test(c.gid) ? `Grade ${c.gid.slice(1)}` : c.gid;
  const units = c.units.filter(u => /^u\d+$/.test(u));
  if (units.length === 1) return `${g} · Unit ${units[0].slice(1)}`;
  if (units.length > 1) return `${g} · Units ${units[0].slice(1)}–${units[units.length - 1].slice(1)} review`;
  return g;
}

/* one paper-grain texture for every panel (made once in a canvas) */
let grainUrl = '';
function grain(): string {
  if (grainUrl || typeof document === 'undefined') return grainUrl;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); const im = g.createImageData(160, 160);
    /* brown specks with a little alpha (no blend mode: blend modes are slow on tablets) */
    for (let i = 0; i < im.data.length; i += 4) { const fibre = Math.random() < 0.012; im.data[i] = 90; im.data[i + 1] = 70; im.data[i + 2] = 45; im.data[i + 3] = fibre ? 34 : Math.random() * 16; }
    g.putImageData(im, 0, 0); grainUrl = c.toDataURL('image/png');
  } catch { grainUrl = ''; }
  return grainUrl;
}

type Mode = 'tilt' | 'pointer' | 'drag' | 'off';

function Bubble({ l, on, ja, word, speak }: { l: ComicLine; on: boolean; ja: boolean; word: number; speak: () => void }) {
  const words = l.en.split(/(\s+)/);
  let wi = -1;
  return (
    <button type="button" className={'pc-bub pc-' + l.who + (l.who === 'nar' ? ' pc-nar' : '') + (l.letter ? ' pc-letter' : '') + ' pc-tail-' + (l.tail || 'n') + (on ? ' pc-on' : '')}
      style={{ left: l.x + '%', top: l.y + '%', width: (l.w || 40) + '%' }} onClick={e => { e.stopPropagation(); speak(); }} aria-label={(WHO[l.who] ? WHO[l.who] + ': ' : '') + l.en}>
      {WHO[l.who] && !l.letter && <span className="pc-who">{WHO[l.who]}</span>}
      <span className="pc-en">{words.map((w, i) => { if (/^\s+$/.test(w)) return w; wi++; return <span key={i} className={on && wi === word ? 'pc-w pc-hot' : 'pc-w'}>{w}</span>; })}</span>
      {ja && <span className="pc-ja" lang="ja">{l.ja}</span>}
    </button>
  );
}

export function PaperComic({ ctx }: { ctx: GameCtx }) {
  const { gid, uid } = routeIds();
  const list = useMemo(() => comicsFor(gid || ctx.gid, uid), [gid, uid, ctx.gid]);
  const pickKey = `pc.which.${gid || ctx.gid}.${uid}`;
  const [which, setWhich] = useState(() => store.get(pickKey, ''));
  const comic: Comic | undefined = useMemo(() => chooseComic(list, uid, which), [list, uid, which]);
  const scenes = useMemo(() => (comic ? scenesFor(comic.id) : []), [comic]);
  const [mode, setMode] = useState<Mode>('drag');
  const [bubbles, setBubbles] = useState(true);
  const [ja, setJa] = useState<boolean>(() => store.get('pc.ja', false));
  const [bw, setBw] = useState(false);
  const [sens, setSens] = useState<number>(() => store.get('pc.sens', 22));
  const [found, setFound] = useState<string[]>([]);
  const [tag, setTag] = useState<string>('');            // panel id showing its peek word
  const [hot, setHot] = useState<{ p: number; l: number; w: number } | null>(null);
  const [rd, setRd] = useState<'off' | 'play' | 'pause'>('off');   // 🔊 read-aloud state
  const [readerI, setReaderI] = useState<number | null>(null);       // ⛶ full-screen reader: which panel
  const crash = useRef<string | null>(null); if (crash.current === null) crash.current = takeCrash();
  const [lite, setLite] = useState<boolean>(() => liteDefault());     // v50 🪶 light mode (one picture per panel)
  const [near, setNear] = useState<Set<number>>(() => new Set([0, 1, 2, 3])); // light mode: panels close enough to the screen to be drawn
  const [hint, setHint] = useState(true); const [flash, setFlash] = useState('');
  const readerRef = useRef<HTMLDivElement>(null); const readerPanel = useRef<HTMLDivElement>(null);
  const tapR = useRef({ x: 0, y: 0, t: 0, last: 0, timer: 0 as any, down: false });
  const [phase, setPhase] = useState<'read' | 'quiz' | 'talk'>('read');
  const [msg, setMsg] = useState(() => crash.current || '');
  const root = useRef<HTMLDivElement>(null);
  const panelsEl = useRef<(HTMLDivElement | null)[]>([]);
  const T = useRef({ gx: 0, gy: 0, cx: 0, cy: 0, last: 0, live: new Set<number>(), drag: null as null | { i: number; x: number; y: number; ox: number; oy: number }, own: {} as Record<number, { x: number; y: number; t: number }>, base: null as null | [number, number], raf: 0, mode: 'drag' as Mode, sens: 22, low: false, lite: false, pv: {} as Record<string, [number, number]>, lastApply: 0, stopRead: false, tok: 0, cur: { pi: 0, li: 0 }, reader: null as null | number, quiz: 0, lastInput: 0, t0: 0 });
  T.current.mode = mode; T.current.sens = sens; T.current.lite = lite;
  T.current.low = lite || lowEnd() || reduced();   // v50: light mode also drops the shadow copies and the busiest stop-motion loops

  useEffect(() => {
    setFound([]); setTag(''); setPhase('read'); setRd('off'); setReaderI(null); setHot(null); T.current.reader = null;
    setMode(finePointer() ? 'pointer' : 'drag'); setNear(new Set([0, 1, 2, 3])); T.current.pv = {}; if (comic) vpWarm(comicLines(comic));
    return () => { T.current.tok++; stopSpeech(); };
  }, [comic]);
  useEffect(() => { store.set('pc.ja', ja); }, [ja]);
  /* v50: breadcrumb for a page that gets killed while the reader is open (see takeCrash) */
  useEffect(() => { if (readerI !== null && comic) store.set('pc.run', { c: comic.id, p: readerI, t: Date.now() }); else store.del('pc.run'); }, [readerI, comic]);
  useEffect(() => { const h = () => store.del('pc.run'); window.addEventListener('pagehide', h); return () => { window.removeEventListener('pagehide', h); store.del('pc.run'); }; }, []);
  useEffect(() => { store.set('pc.sens', sens); }, [sens]);

  /* which panels are on screen: only those animate and move */
  useEffect(() => {
    if (phase !== 'read') return undefined;
    let io: IntersectionObserver | null = null; let io2: IntersectionObserver | null = null;
    try {
      io = new IntersectionObserver(es => es.forEach(e => { const i = +(e.target as HTMLElement).dataset.i; if (e.isIntersecting) { T.current.live.add(i); e.target.classList.add('pc-live'); } else { T.current.live.delete(i); e.target.classList.remove('pc-live'); } }), { rootMargin: '80px' });
      panelsEl.current.forEach(el => el && io.observe(el));
    } catch { panelsEl.current.forEach((el, i) => { if (el) { el.classList.add('pc-live'); T.current.live.add(i); } }); }
    /* v50 light mode: only panels within about half a screen are drawn; the others are empty paper of the same size (saves memory on iPad) */
    if (lite) {
      try {
        io2 = new IntersectionObserver(es => setNear(prev => {
          const nx = new Set(prev); let ch = false;
          es.forEach(e => { const i = +(e.target as HTMLElement).dataset.i; if (e.isIntersecting) { if (!nx.has(i)) { nx.add(i); ch = true; } } else if (nx.delete(i)) ch = true; });
          return ch ? nx : prev;
        }), { rootMargin: '60% 0px 60% 0px' });
        panelsEl.current.forEach(el => el && io2.observe(el));
      } catch { setNear(new Set(scenes.map((_s, i) => i))); }
    }
    return () => { if (io) io.disconnect(); if (io2) io2.disconnect(); };
  }, [phase, scenes.length, lite]);

  /* the motion loop: smooth the tilt, write --tx/--ty on each live panel */
  useEffect(() => {
    if (phase !== 'read') return undefined;
    const S = T.current;
    const tick = (t: number) => {
      const dt = Math.min(0.05, S.last ? (t - S.last) / 1000 : 0.016); S.last = t;
      let gx = S.gx, gy = S.gy;
      const idle = performance.now() - (S.lastInput || 0) > 3500;
      if (S.mode === 'off') { gx = 0; gy = 0; }
      else if (S.reader !== null && idle && S.mode !== 'tilt' && !reduced()) { const k = t / 1000; gx = Math.sin(k * 0.55) * 0.9; gy = Math.sin(k * 0.4) * 0.2; } // reader: a slow look-around, so the ⭐ peeks out now and then
      else if (idle && !S.low && S.mode !== 'tilt' && t - (S.t0 || (S.t0 = t)) < 9000) { const k = t / 1000; gx = Math.sin(k * 0.9) * 0.42; gy = Math.sin(k * 0.6) * 0.15; } // gentle "look around" hint
      const a = 1 - Math.pow(0.0009, dt);
      S.cx += (gx - S.cx) * a; S.cy += (gy - S.cy) * a;
      /* light mode repaints a whole picture per move: at most 30 times a second (10 while it only looks around by itself, like stop-motion) */
      const lt = S.lite; const apply = !lt || t - S.lastApply >= (idle ? 100 : 33); if (lt && apply) S.lastApply = t;
      const rp = readerPanel.current;
      if (S.reader !== null && rp) { S.pv.r = [S.cx, S.cy]; if (lt) { if (apply) moveLite(rp, S.cx, S.cy); } else { rp.style.setProperty('--tx', S.cx.toFixed(3)); rp.style.setProperty('--ty', S.cy.toFixed(3)); } }
      S.live.forEach(i => {
        const el = panelsEl.current[i]; if (!el) return;
        let x = S.cx, y = S.cy; const own = S.own[i];
        if (own) { const age = performance.now() - own.t; const w = S.drag && S.drag.i === i ? 1 : clamp(1 - (age - 4000) / 1200, 0, 1); x = x * (1 - w) + own.x * w; y = y * (1 - w) + own.y * w; if (w <= 0) delete S.own[i]; }
        if (lt) { S.pv[i] = [x, y]; if (apply) moveLite(el, x, y); return; }
        const px = +(el.dataset.tx || 9), py = +(el.dataset.ty || 9);
        if (Math.abs(px - x) > 0.002 || Math.abs(py - y) > 0.002) { el.dataset.tx = x.toFixed(3); el.dataset.ty = y.toFixed(3); el.style.setProperty('--tx', x.toFixed(3)); el.style.setProperty('--ty', y.toFixed(3)); }
      });
      S.raf = requestAnimationFrame(tick);
    };
    S.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(S.raf);
  }, [phase]);

  /* 🖱️ pointer anywhere on the page (computer) */
  useEffect(() => {
    if (mode !== 'pointer') return undefined;
    const h = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const S = T.current; S.gx = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1); S.gy = clamp((e.clientY / innerHeight) * 2 - 1, -1, 1) * 0.7; S.lastInput = performance.now(); };
    window.addEventListener('pointermove', h);
    return () => window.removeEventListener('pointermove', h);
  }, [mode]);

  /* 📱 tilt sensor */
  useEffect(() => {
    if (mode !== 'tilt') return undefined;
    const h = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const ang = (screen.orientation && screen.orientation.angle) || (window as any).orientation || 0;
      let x = e.gamma, y = e.beta;
      if (ang === 90) { x = e.beta; y = -e.gamma; } else if (ang === -90 || ang === 270) { x = -e.beta; y = e.gamma; } else if (ang === 180) { x = -e.gamma; y = -e.beta; }
      const S = T.current; if (!S.base) S.base = [x, y];
      S.gx = clamp((x - S.base[0]) / S.sens, -1, 1); S.gy = clamp((y - S.base[1]) / S.sens, -1, 1) * 0.7; S.lastInput = performance.now();
    };
    window.addEventListener('deviceorientation', h);
    return () => window.removeEventListener('deviceorientation', h);
  }, [mode]);
  const askTilt = async () => {
    try {
      const D: any = (window as any).DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') { const r = await D.requestPermission(); if (r !== 'granted') { setMsg('Tilt is blocked. Drag a panel instead. 傾きが使えません。パネルをドラッグしてね。'); return; } }
      if (!D) { setMsg('This device has no tilt sensor. Drag a panel instead.'); return; }
      T.current.base = null; setMode('tilt'); setMsg('Tilt your tablet left and right to look around! 左右に傾けてのぞいてみよう！');
    } catch { setMsg('Tilt is not available here. Drag a panel instead.'); }
  };
  const recenter = () => { const S = T.current; S.base = null; S.gx = 0; S.gy = 0; S.own = {}; };
  const toggleLite = () => { const n = !lite; store.set('pc.lite', n ? '1' : '0'); panelsEl.current.forEach(el => { if (el) { delete el.dataset.lt; el.dataset.tx = ''; } }); setLite(n); };

  /* ✋ drag one panel; tap = peek star or nothing */
  const down = (i: number) => (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.pc-bub,.pc-tag')) return;
    const S = T.current; const cur = S.own[i] || { x: S.cx, y: S.cy };
    S.drag = { i, x: e.clientX, y: e.clientY, ox: cur.x, oy: cur.y, moved: false };
  };
  const move = (i: number) => (e: React.PointerEvent) => {
    const S = T.current; const D = S.drag; if (!D || D.i !== i) return;
    const el = panelsEl.current[i]; const w = el ? el.clientWidth : 300;
    const dx = e.clientX - D.x, dy = e.clientY - D.y;
    if (!D.moved && Math.hypot(dx, dy) < 6) return;
    if (!D.moved) { if (Math.abs(dy) > Math.abs(dx) * 1.3 && e.pointerType !== 'mouse') { S.drag = null; return; } D.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* */ } }
    S.own[i] = { x: clamp(D.ox + dx / (w * 0.35), -1, 1), y: clamp(D.oy + dy / (w * 0.5), -1, 1) * 1, t: performance.now() };
    S.lastInput = performance.now();
  };
  const up = (i: number, pid: string) => (e: React.PointerEvent) => {
    const S = T.current; const D = S.drag; S.drag = null;
    if (D && D.moved) { if (S.own[i]) S.own[i].t = performance.now(); return; }
    const star = (e.target as Element).closest && (e.target as Element).closest('[data-peek]');
    if (star) collect(pid);
  };
  const collect = (pid: string) => {
    if (!comic) return; const p = comic.panels.find(x => x.id === pid); if (!p) return;
    setTag(pid); say(p.peek.en);
    if (!found.includes(pid)) { setFound(f => [...f, pid]); ctx.record && ctx.record(p.peek.en, true); }
    setTimeout(() => setTag(t => (t === pid ? '' : t)), 4200);
  };

  /* 🔊 speak one bubble with the words lighting up */
  const speakOne = (pi: number, li: number) => new Promise<void>(res => {
    const l = comic.panels[pi].lines[li]; const text = l.en.replace(/\s+—\s+Lina$/, '');
    setHot({ p: pi, l: li, w: -1 });
    let done = false; const end = () => { if (done) return; done = true; setHot(h => (h && h.p === pi && h.l === li ? null : h)); res(); };
    try { speakLine(text, 0.85, { onWord: w => setHot({ p: pi, l: li, w }), onEnd: end }); } catch { end(); }
    setTimeout(end, 1500 + text.length * 110); // watchdog
  });
  const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
  /* read from panel pi, line li to the end; a newer play/pause/stop cancels it (token) */
  const play = async (pi0: number, li0: number) => {
    const S = T.current; const tok = ++S.tok; stopSpeech(); setRd('play'); setBubbles(true);
    for (let pi = pi0; pi < comic.panels.length; pi++) {
      if (S.reader !== null) { if (S.reader !== pi) { S.reader = pi; setReaderI(pi); await wait(500); } }
      else { const el = panelsEl.current[pi]; if (el && pi !== pi0) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); await wait(pi === pi0 ? 150 : 500); }
      for (let li = pi === pi0 ? li0 : 0; li < comic.panels[pi].lines.length; li++) {
        if (tok !== S.tok) return;
        S.cur = { pi, li };
        await speakOne(pi, li);
        if (tok !== S.tok) return;
        await wait(380);
      }
    }
    if (tok === S.tok) { setRd('off'); S.cur = { pi: 0, li: 0 }; }
  };
  const pause = () => { T.current.tok++; stopSpeech(); setHot(null); setRd('pause'); };
  const resume = () => { const c = T.current.cur; play(c.pi, c.li); };
  const stopAll = () => { T.current.tok++; stopSpeech(); setHot(null); setRd('off'); T.current.cur = { pi: 0, li: 0 }; };
  const toggle = () => { if (rd === 'play') { pause(); setFlash('⏸️'); } else { if (rd === 'pause') resume(); else play(T.current.reader ?? 0, 0); setFlash('▶️'); } setTimeout(() => setFlash(''), 650); };
  const tapLine = (pi: number, li: number) => { T.current.tok++; stopSpeech(); setRd(r => (r === 'off' ? 'off' : 'pause')); T.current.cur = { pi, li }; speakOne(pi, li); };

  /* ⛶ full-screen reader: one big panel; tap middle = pause/play, tap sides or swipe = ◀ ▶, double-tap = exit */
  const openReader = (pi: number) => {
    T.current.reader = pi; setReaderI(pi); setHint(true); setTimeout(() => setHint(false), 4500);
    setTimeout(() => { const el: any = readerRef.current; try { if (el && el.requestFullscreen && !document.fullscreenElement && !appleTouch()) el.requestFullscreen().catch(() => {}); }  /* v50: not on iPad/iPhone (a second full-size surface; the reader already fills the window) */ catch { /* not allowed: still a full-window reader */ } }, 0);
    play(pi, 0);
  };
  const closeReader = () => {
    const at = T.current.reader; T.current.reader = null; setReaderI(null); stopAll();
    try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* */ }
    if (at !== null) setTimeout(() => { const el = panelsEl.current[at]; if (el) el.scrollIntoView({ block: 'center' }); }, 60);
  };
  const goPanel = (i: number) => {
    if (!comic) return; const n = clamp(i, 0, comic.panels.length - 1); if (n === T.current.reader) return;
    const wasPlaying = rd === 'play'; T.current.tok++; stopSpeech(); setHot(null);
    T.current.reader = n; setReaderI(n); T.current.cur = { pi: n, li: 0 };
    if (wasPlaying) setTimeout(() => play(n, 0), 350); else setRd(r => (r === 'off' ? 'off' : 'pause'));
  };
  useEffect(() => {
    if (readerI === null) return undefined;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeReader(); }
      else if (e.key === 'ArrowRight') goPanel((T.current.reader ?? 0) + 1);
      else if (e.key === 'ArrowLeft') goPanel((T.current.reader ?? 0) - 1);
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }); // re-bound every render (uses the latest state)
  const rDown = (e: React.PointerEvent) => { const R = tapR.current; R.x = e.clientX; R.y = e.clientY; R.t = performance.now(); R.down = true; };
  const rUp = (e: React.PointerEvent) => {
    const R = tapR.current; if (!R.down) return; R.down = false;
    const tgt = e.target as Element;
    if (tgt.closest && tgt.closest('.pc-hud,.pc-bub,.pc-tag,button')) return;
    const dx = e.clientX - R.x, dy = e.clientY - R.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) { goPanel((T.current.reader ?? 0) + (dx < 0 ? 1 : -1)); return; }
    if (Math.hypot(dx, dy) > 14) return;
    const star = tgt.closest && tgt.closest('[data-peek]');
    if (star && T.current.reader !== null) { collect(comic.panels[T.current.reader].id); return; }
    const now = performance.now();
    if (now - R.last < 320) { clearTimeout(R.timer); R.last = 0; closeReader(); return; }   // double-tap = exit
    R.last = now; const x = e.clientX / (window.innerWidth || 1);
    R.timer = setTimeout(() => { if (x < 0.22) goPanel((T.current.reader ?? 0) - 1); else if (x > 0.78) goPanel((T.current.reader ?? 0) + 1); else toggle(); setHint(false); }, 330);
  };

  if (!comic || !scenes.length) return <p className="u-msg">{comicNeed() || 'No comic for this unit yet.'}</p>;

  if (phase === 'quiz') return <ComicQuiz comic={comic} ja={ja} onDone={(r: number) => { T.current.quiz = r; setPhase('talk'); }} />;
  if (phase === 'talk') return <ComicTalk comic={comic} ja={ja} onDone={() => { ctx.finish((T.current.quiz || 0) + found.length, comic.quiz.length + comic.panels.length, { title: '📖 ' + comic.title }); }} />;

  const g = grain();
  /* one panel (the page grid and the reader use the same drawing) */
  const panel = (pi: number, inReader: boolean) => {
    const p = comic.panels[pi]; const sc = scenes[pi]; if (!sc) return null;
    const kp = (26 / sc.w) * 100, kpy = (16 / sc.h) * 100;
    const isFound = found.includes(p.id);
    const heavy = inReader || !lite || (readerI === null && near.has(pi));   // light mode: far panels and the page behind the reader are empty paper
    return (
      <div key={(inReader ? 'r' : '') + p.id} className={'pc-panel pc-' + p.size + (inReader ? ' pc-live pc-rpanel' : '')} data-i={pi}
        ref={inReader ? readerPanel : (el => { panelsEl.current[pi] = el; })}
        style={{ ['--kp' as any]: kp, ['--kpy' as any]: kpy, ['--ar' as any]: `${sc.w} / ${sc.h}`, ['--arn' as any]: sc.w / sc.h }}>
        {!inReader && <span className="pc-no" aria-hidden="true">{pi + 1}</span>}
        {!inReader && <button type="button" className="pc-open" onClick={() => openReader(pi)} aria-label={'Open panel ' + (pi + 1) + ' full screen'}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
        <div className="pc-stage" {...(inReader ? {} : { onPointerDown: down(pi), onPointerMove: move(pi), onPointerUp: up(pi, p.id), onPointerCancel: () => { T.current.drag = null; } })}>
          {!heavy ? <div className="pc-ghost" aria-hidden="true" /> : <div className="pc-tilt">
            {lite
              ? <svg className="pc-flatsvg" viewBox={`0 0 ${sc.w} ${sc.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
                {sc.layers.map((L, li) => (
                  <g key={li} className={'pc-lyr' + (L.peek ? ' pc-peeklayer' + (isFound ? ' pc-found' : '') : '')} data-z={L.z}
                    ref={(el: SVGGElement | null) => { if (el) { const v = T.current.pv[inReader ? 'r' : pi] || [0, 0]; const sh = layerShift(L.z, v[0], v[1]); if (el.getAttribute('transform') !== sh) el.setAttribute('transform', sh); } }}>{L.node}</g>
                ))}
              </svg>
              : sc.layers.map((L, li) => (
                <div key={li} className={'pc-layer' + (L.peek ? ' pc-peeklayer' + (isFound ? ' pc-found' : '') : '') + (L.z <= -1 ? ' pc-back' : '')} style={{ ['--z' as any]: L.z, zIndex: li }}>
                  <svg viewBox={`0 0 ${sc.w} ${sc.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">{L.z > -1 && !L.peek && !T.current.low && <g className="pc-shcopy" aria-hidden="true">{L.node}</g>}{L.node}</svg>
                </div>
              ))}
            <div className="pc-grain" aria-hidden="true" />
            {bubbles && <div className="pc-bubs" style={{ zIndex: 50 }}>
              {p.lines.map((l, li) => <Bubble key={li} l={l} ja={ja} on={!!hot && hot.p === pi && hot.l === li} word={hot && hot.p === pi && hot.l === li ? hot.w : -1} speak={() => tapLine(pi, li)} />)}
            </div>}
            {tag === p.id && <button type="button" className="pc-tag" style={{ zIndex: 60 }} onClick={() => say(p.peek.en)}><span>⭐ Peek word</span><b>{p.peek.en}</b><i lang="ja">{p.peek.ja}</i></button>}
          </div>}
        </div>
        {!bubbles && !inReader && <p className="pc-cap">{p.lines.map(l => (WHO[l.who] ? WHO[l.who] + ': ' : '') + l.en).join('  ')}</p>}
      </div>
    );
  };
  const nP = comic.panels.length;
  const ri = readerI ?? 0;
  const wideOnPortrait = readerI !== null && comic.panels[ri].size === 'wide' && typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.15;
  return (
    <div className={'pc' + (bw ? ' pc-bw' : '') + (T.current.low ? ' pc-low' : '') + (lite ? ' pc-lite' : '')} ref={root} style={{ ['--pc-grain' as any]: g ? `url(${g})` : 'none' }}>
      <header className="pc-head">
        <div className="pc-title"><span className="pc-kicker">📖 Paper Peek · {comicLabel(comic)}</span><h2>{comic.title}</h2>{ja && <p lang="ja">{comic.titleJa}</p>}</div>
        {list.length > 1 && <div className="pc-pick" role="tablist" aria-label="Choose a comic">
          {list.map(c => <button key={c.id} type="button" role="tab" aria-selected={c.id === comic.id} className={c.id === comic.id ? 'on' : ''} onClick={() => { store.set(pickKey, c.id); setWhich(c.id); }}>{c.title}</button>)}
        </div>}
        <button type="button" className="pc-bigread" onClick={() => openReader(0)}>⛶ Full-screen reader <small>tap the middle to pause · double-tap to exit</small></button>
        <div className="pc-bar" role="toolbar" aria-label="Comic tools">
          <div className="pc-seg" role="radiogroup" aria-label="How to look around">
            <button type="button" aria-pressed={mode === 'tilt'} className={mode === 'tilt' ? 'on' : ''} onClick={askTilt}>📱 Tilt</button>
            <button type="button" aria-pressed={mode === 'pointer'} className={mode === 'pointer' ? 'on' : ''} onClick={() => setMode('pointer')}>🖱️ Mouse</button>
            <button type="button" aria-pressed={mode === 'drag'} className={mode === 'drag' ? 'on' : ''} onClick={() => setMode('drag')}>✋ Drag</button>
            <button type="button" aria-pressed={mode === 'off'} className={mode === 'off' ? 'on' : ''} onClick={() => setMode('off')}>⏸️ Still</button>
          </div>
          {rd === 'off' && <button type="button" className="pc-tb" onClick={() => play(0, 0)}>🔊 Read to me</button>}
          {rd === 'play' && <button type="button" className="pc-tb on" onClick={pause}>⏸️ Pause</button>}
          {rd === 'pause' && <button type="button" className="pc-tb on" onClick={resume}>▶️ Resume</button>}
          {rd !== 'off' && <button type="button" className="pc-tb" onClick={stopAll}>⏹️ Stop</button>}
          <button type="button" className={'pc-tb' + (bubbles ? ' on' : '')} onClick={() => setBubbles(b => !b)} aria-pressed={bubbles}>💬 Bubbles</button>
          <button type="button" className={'pc-tb' + (ja ? ' on' : '')} onClick={() => setJa(v => !v)} aria-pressed={ja}>あ 日本語</button>
          <button type="button" className={'pc-tb' + (bw ? ' on' : '')} onClick={() => setBw(v => !v)} aria-pressed={bw}>⚫ B&amp;W</button>
          <button type="button" className="pc-tb" onClick={recenter}>🎯 Recenter</button>
          <button type="button" className={'pc-tb' + (lite ? ' on' : '')} onClick={toggleLite} aria-pressed={lite} title="Light pictures for iPads and slow tablets. 軽いモード">🪶 Light</button>
          {mode === 'tilt' && <label className="pc-sens">Sensitivity <input type="range" min={10} max={45} step={1} value={sens} onChange={e => setSens(+e.target.value)} /> ±{sens}°</label>}
          <span className="pc-count" aria-live="polite">⭐ {found.length}/{nP}</span>
        </div>
        <p className="pc-help">{mode === 'tilt' ? 'Tilt to look around.' : mode === 'pointer' ? 'Move the mouse to look around, or drag a panel.' : mode === 'drag' ? 'Drag a panel to look around it.' : 'Pictures are still.'} A gold ⭐ hides in every panel: peek behind things and tap it! Tap a bubble to hear it. <span lang="ja">ななめから見ると、かくれた⭐が見つかるよ。</span></p>
        {msg && <p className="pc-msg" role="status">{msg}</p>}
      </header>
      {/* shadow between paper layers = a dark copy of the layer, nudged down (no blur filters: those redraw every frame and were 30× slower) */}
      <div className="pc-page">
        {comic.panels.map((_p, pi) => panel(pi, false))}
      </div>
      <div className="pc-end">
        <p>{found.length < nP ? `You found ${found.length} of ${nP} peek stars. Look again, or go on!` : 'You found every peek star! 🌟'}</p>
        <button type="button" className="u-btn u-main u-big-btn" onClick={() => { stopAll(); setPhase('quiz'); try { window.scrollTo({ top: 0 }); } catch { /* */ } }}>✅ I finished reading → Quiz</button>
      </div>
      <p className="u-small pc-credit">Story and paper art: Renji Resources (our own). “Tilt to Peek” idea: monoradio102.</p>
      {readerI !== null && typeof document !== 'undefined' && createPortal(
        /* in a portal on <body>: above the game bar, and not shrunk by 🔎 Fit's zoom */
        <div className={'pc pc-reader' + (bw ? ' pc-bw' : '') + (T.current.low ? ' pc-low' : '') + (lite ? ' pc-lite' : '')} ref={readerRef} style={{ ['--pc-grain' as any]: g ? `url(${g})` : 'none' }} role="dialog" aria-modal="true" aria-label={'Comic reader, panel ' + (ri + 1) + ' of ' + nP}
          onPointerDown={rDown} onPointerUp={rUp} onPointerCancel={() => { tapR.current.down = false; }}>
          <div className="pc-hud pc-hud-top">
            <button type="button" className="pc-hb" onClick={closeReader} aria-label="Exit full screen">✕</button>
            <span className="pc-hpos">{ri + 1} / {nP}</span>
            <span className="pc-count">⭐ {found.length}/{nP}</span>
          </div>
          <div className="pc-rwrap">{panel(ri, true)}</div>
          {wideOnPortrait && <p className="pc-rot">🔄 Turn your phone sideways for a bigger picture. 横にすると大きくなるよ。</p>}
          <div className="pc-hud pc-hud-bot">
            <button type="button" className="pc-hb" onClick={() => goPanel(ri - 1)} disabled={ri <= 0} aria-label="Previous panel"><Chev d="l" /></button>
            <button type="button" className="pc-hb pc-hplay" onClick={toggle} aria-label={rd === 'play' ? 'Pause' : 'Play'}>{rd === 'play' ? '⏸️' : '▶️'}</button>
            {ri < nP - 1 ? <button type="button" className="pc-hb" onClick={() => goPanel(ri + 1)} aria-label="Next panel"><Chev d="r" /></button>
              : <button type="button" className="pc-hb pc-hquiz" onClick={() => { closeReader(); setPhase('quiz'); }}>✅ Quiz</button>}
          </div>
          {(hint || rd === 'pause') && <p className="pc-rhint">{rd === 'pause' ? '⏸️ Paused. Tap the middle to go on.' : 'Tap the middle: pause / play · Tap the sides or swipe: next / back · Double-tap: exit'} <span lang="ja">{rd === 'pause' ? 'まん中をタップで再開' : 'まん中タップで一時停止・左右でページ・2回タップで終了'}</span></p>}
          {flash && <div className="pc-flash" aria-hidden="true">{flash}</div>}
        </div>, document.body)}
    </div>
  );
}

function ComicQuiz({ comic, ja, onDone }: { comic: Comic; ja: boolean; onDone: (right: number) => void }) {
  const qs = useMemo(() => comic.quiz.map(q => ({ ...q, opts: shuffle([q.right, ...q.wrong]) })), [comic]);
  const [i, setI] = useState(0); const [pick, setPick] = useState(''); const [right, setRight] = useState(0);
  const q = qs[i];
  const answer = (o: string) => { if (pick) return; setPick(o); const ok = o === q.right; if (ok) setRight(r => r + 1); say(q.q.includes('___') ? q.q.replace('___', q.right) : q.right); };
  const next = () => { if (i + 1 >= qs.length) onDone(right); else { setI(i + 1); setPick(''); } };
  return (
    <div className="pc pc-quiz">
      <p className="pc-kicker">📖 {comic.title} · Quiz {i + 1}/{qs.length}</p>
      <div className="pc-qcard">
        <h3>{q.q}</h3>{ja && <p className="pc-ja" lang="ja">{q.ja}</p>}
        <div className="pc-opts">{q.opts.map(o => <button key={o} type="button" className={'pc-opt' + (pick ? (o === q.right ? ' ok' : o === pick ? ' no' : '') : '')} onClick={() => answer(o)} disabled={!!pick && o !== pick && o !== q.right}>{o}</button>)}</div>
        {pick && <p className="pc-fb" role="status">{pick === q.right ? '⭕ Right!' : '❌ The answer is “' + q.right + '”.'}</p>}
        {pick && <button type="button" className="u-btn u-main" onClick={next}>{i + 1 >= qs.length ? 'Next: Your turn →' : 'Next →'}</button>}
      </div>
    </div>
  );
}

function ComicTalk({ comic, ja, onDone }: { comic: Comic; ja: boolean; onDone: () => void }) {
  return (
    <div className="pc pc-talkpage">
      <p className="pc-kicker">🗣️ Your turn! Talk with your partner.</p>
      {comic.talk.map((t, i) => (
        <div key={i} className="pc-talk">
          <b>{t.frame}</b>{ja && <span lang="ja">{t.ja}</span>}
          <button type="button" className="u-btn" onClick={() => say(t.ex)}>🔊 Example: {t.ex}</button>
        </div>
      ))}
      <p className="u-small">Janken: the winner asks first. Then change partners! じゃんけんで勝った人から質問しよう。</p>
      <button type="button" className="u-btn u-main u-big-btn" onClick={onDone}>🏁 Finish</button>
    </div>
  );
}

export const PC_GAMES = { papercomic: PaperComic };
