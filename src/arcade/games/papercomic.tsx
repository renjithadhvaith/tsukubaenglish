// @ts-nocheck -- UI file; checked by the Learning Hub tests (build + Chromium route bot)
/* 📖 Paper Peek Comics (v36, 2026-11). A comic made of paper cut-out layers you can look around.
   Idea from "Tilt to Peek" (monoradio102.github.io/tilt-to-peek): tilt your phone and each manga panel turns.
   That page turns AI orbit videos; ours is real depth instead: every panel is 4–7 paper layers (paperart.tsx),
   and tilting moves each layer by its depth, so you can PEEK behind the box / table / bush. A gold star hides
   behind something in every panel: tap it to collect a unit word.
   Tilt: 📱 phone/tablet sensor (iPad asks permission on the button), 🖱️ mouse on a computer, ✋ drag a panel (turns only that one).
   Then: 🔊 Read to me (words light up), あ Japanese, 💬 bubbles on/off, ⚫ B&W, 🎯 recenter → quiz (5) → your turn (speaking frames).
   Score = quiz right + peek stars found. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { speakLine, stopSpeech, say } from '../lib/speech';
import { vpWarm } from '../lib/voicepack';
import { store } from '../lib/core';
import { comicsFor, comicLines } from '../data/comics';
import type { Comic, ComicLine } from '../data/comics';
import { scenesFor } from './paperart';
import './papercomic.css';

const WHO: Record<string, string> = { mei: 'Mei', sora: 'Sora', lina: 'Lina', nar: '' };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const shuffle = <T,>(a: T[]): T[] => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function reduced() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } }
function lowEnd() { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } }
function finePointer() { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch { return false; } }
function routeIds() { const p = (typeof location === 'undefined' ? '' : location.hash).replace(/^#\/?/, '').split('/'); return { gid: p[0] || '', uid: p[1] || '' }; }
/** for GAME_META.need: is there a comic for this unit? */
export function comicNeed(): string | null { const r = routeIds(); return comicsFor(r.gid, r.uid).length ? null : 'Paper comics so far: Grade 9 Unit 6 (more coming).'; }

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
  const comic: Comic | undefined = useMemo(() => comicsFor(gid || ctx.gid, uid)[0], [gid, uid, ctx.gid]);
  const scenes = useMemo(() => (comic ? scenesFor(comic.id) : []), [comic]);
  const [mode, setMode] = useState<Mode>('drag');
  const [bubbles, setBubbles] = useState(true);
  const [ja, setJa] = useState<boolean>(() => store.get('pc.ja', false));
  const [bw, setBw] = useState(false);
  const [sens, setSens] = useState<number>(() => store.get('pc.sens', 22));
  const [found, setFound] = useState<string[]>([]);
  const [tag, setTag] = useState<string>('');            // panel id showing its peek word
  const [hot, setHot] = useState<{ p: number; l: number; w: number } | null>(null);
  const [reading, setReading] = useState(false);
  const [phase, setPhase] = useState<'read' | 'quiz' | 'talk'>('read');
  const [msg, setMsg] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const panelsEl = useRef<(HTMLDivElement | null)[]>([]);
  const T = useRef({ gx: 0, gy: 0, cx: 0, cy: 0, last: 0, live: new Set<number>(), drag: null as null | { i: number; x: number; y: number; ox: number; oy: number }, own: {} as Record<number, { x: number; y: number; t: number }>, base: null as null | [number, number], raf: 0, mode: 'drag' as Mode, sens: 22, low: false, stopRead: false });
  T.current.mode = mode; T.current.sens = sens;

  useEffect(() => { setMode(finePointer() ? 'pointer' : 'drag'); T.current.low = lowEnd() || reduced(); if (comic) vpWarm(comicLines(comic)); return () => { T.current.stopRead = true; stopSpeech(); }; }, [comic]);
  useEffect(() => { store.set('pc.ja', ja); }, [ja]);
  useEffect(() => { store.set('pc.sens', sens); }, [sens]);

  /* which panels are on screen: only those animate and move */
  useEffect(() => {
    if (phase !== 'read') return undefined;
    let io: IntersectionObserver | null = null;
    try {
      io = new IntersectionObserver(es => es.forEach(e => { const i = +(e.target as HTMLElement).dataset.i; if (e.isIntersecting) { T.current.live.add(i); e.target.classList.add('pc-live'); } else { T.current.live.delete(i); e.target.classList.remove('pc-live'); } }), { rootMargin: '80px' });
      panelsEl.current.forEach(el => el && io.observe(el));
    } catch { panelsEl.current.forEach((el, i) => { if (el) { el.classList.add('pc-live'); T.current.live.add(i); } }); }
    return () => { if (io) io.disconnect(); };
  }, [phase, scenes.length]);

  /* the motion loop: smooth the tilt, write --tx/--ty on each live panel */
  useEffect(() => {
    if (phase !== 'read') return undefined;
    const S = T.current;
    const tick = (t: number) => {
      const dt = Math.min(0.05, S.last ? (t - S.last) / 1000 : 0.016); S.last = t;
      let gx = S.gx, gy = S.gy;
      const idle = performance.now() - (S.lastInput || 0) > 3500;
      if (S.mode === 'off') { gx = 0; gy = 0; }
      else if (idle && !S.low && S.mode !== 'tilt' && t - (S.t0 || (S.t0 = t)) < 9000) { const k = t / 1000; gx = Math.sin(k * 0.9) * 0.42; gy = Math.sin(k * 0.6) * 0.15; } // gentle "look around" hint
      const a = 1 - Math.pow(0.0009, dt);
      S.cx += (gx - S.cx) * a; S.cy += (gy - S.cy) * a;
      S.live.forEach(i => {
        const el = panelsEl.current[i]; if (!el) return;
        let x = S.cx, y = S.cy; const own = S.own[i];
        if (own) { const age = performance.now() - own.t; const w = S.drag && S.drag.i === i ? 1 : clamp(1 - (age - 4000) / 1200, 0, 1); x = x * (1 - w) + own.x * w; y = y * (1 - w) + own.y * w; if (w <= 0) delete S.own[i]; }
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
  const readAll = async () => {
    if (reading) { T.current.stopRead = true; stopSpeech(); setReading(false); setHot(null); return; }
    T.current.stopRead = false; setReading(true); setBubbles(true);
    for (let pi = 0; pi < comic.panels.length; pi++) {
      const el = panelsEl.current[pi]; if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
      await new Promise(r => setTimeout(r, 500));
      for (let li = 0; li < comic.panels[pi].lines.length; li++) { if (T.current.stopRead) { setReading(false); return; } await speakOne(pi, li); await new Promise(r => setTimeout(r, 380)); }
    }
    setReading(false);
  };

  if (!comic || !scenes.length) return <p className="u-msg">{comicNeed() || 'No comic for this unit yet.'}</p>;

  if (phase === 'quiz') return <ComicQuiz comic={comic} ja={ja} onDone={(r: number) => { T.current.quiz = r; setPhase('talk'); }} />;
  if (phase === 'talk') return <ComicTalk comic={comic} ja={ja} onDone={() => { ctx.finish((T.current.quiz || 0) + found.length, comic.quiz.length + comic.panels.length, { title: '📖 ' + comic.title }); }} />;

  const g = grain();
  return (
    <div className={'pc' + (bw ? ' pc-bw' : '') + (T.current.low ? ' pc-low' : '')} ref={root} style={{ ['--pc-grain' as any]: g ? `url(${g})` : 'none' }}>
      <header className="pc-head">
        <div className="pc-title"><span className="pc-kicker">📖 Paper Peek Comic · Unit 6</span><h2>{comic.title}</h2>{ja && <p lang="ja">{comic.titleJa}</p>}</div>
        <div className="pc-bar" role="toolbar" aria-label="Comic tools">
          <div className="pc-seg" role="radiogroup" aria-label="How to look around">
            <button type="button" aria-pressed={mode === 'tilt'} className={mode === 'tilt' ? 'on' : ''} onClick={askTilt}>📱 Tilt</button>
            <button type="button" aria-pressed={mode === 'pointer'} className={mode === 'pointer' ? 'on' : ''} onClick={() => setMode('pointer')}>🖱️ Mouse</button>
            <button type="button" aria-pressed={mode === 'drag'} className={mode === 'drag' ? 'on' : ''} onClick={() => setMode('drag')}>✋ Drag</button>
            <button type="button" aria-pressed={mode === 'off'} className={mode === 'off' ? 'on' : ''} onClick={() => setMode('off')}>⏸️ Still</button>
          </div>
          <button type="button" className={'pc-tb' + (reading ? ' on' : '')} onClick={readAll}>{reading ? '⏹️ Stop' : '🔊 Read to me'}</button>
          <button type="button" className={'pc-tb' + (bubbles ? ' on' : '')} onClick={() => setBubbles(b => !b)} aria-pressed={bubbles}>💬 Bubbles</button>
          <button type="button" className={'pc-tb' + (ja ? ' on' : '')} onClick={() => setJa(v => !v)} aria-pressed={ja}>あ 日本語</button>
          <button type="button" className={'pc-tb' + (bw ? ' on' : '')} onClick={() => setBw(v => !v)} aria-pressed={bw}>⚫ B&amp;W</button>
          <button type="button" className="pc-tb" onClick={recenter}>🎯 Recenter</button>
          {mode === 'tilt' && <label className="pc-sens">Sensitivity <input type="range" min={10} max={45} step={1} value={sens} onChange={e => setSens(+e.target.value)} /> ±{sens}°</label>}
          <span className="pc-count" aria-live="polite">⭐ {found.length}/{comic.panels.length}</span>
        </div>
        <p className="pc-help">{mode === 'tilt' ? 'Tilt to look around.' : mode === 'pointer' ? 'Move the mouse to look around, or drag a panel.' : mode === 'drag' ? 'Drag a panel to look around it.' : 'Pictures are still.'} A gold ⭐ hides in every panel: peek behind things and tap it! Tap a bubble to hear it. <span lang="ja">ななめから見ると、かくれた⭐が見つかるよ。</span></p>
        {msg && <p className="pc-msg" role="status">{msg}</p>}
      </header>
      {/* shadow between paper layers = a dark copy of the layer, nudged down (no blur filters: those redraw every frame and were 30× slower) */}
      <div className="pc-page">
        {comic.panels.map((p, pi) => {
          const sc = scenes[pi]; if (!sc) return null;
          const kp = (26 / sc.w) * 100, kpy = (16 / sc.h) * 100;
          const isFound = found.includes(p.id);
          return (
            <div key={p.id} className={'pc-panel pc-' + p.size} data-i={pi} ref={el => { panelsEl.current[pi] = el; }}
              style={{ ['--kp' as any]: kp, ['--kpy' as any]: kpy, ['--ar' as any]: `${sc.w} / ${sc.h}` }}>
              <span className="pc-no" aria-hidden="true">{pi + 1}</span>
              <div className="pc-stage" onPointerDown={down(pi)} onPointerMove={move(pi)} onPointerUp={up(pi, p.id)} onPointerCancel={() => { T.current.drag = null; }}>
                <div className="pc-tilt">
                  {sc.layers.map((L, li) => (
                    <div key={li} className={'pc-layer' + (L.peek ? ' pc-peeklayer' + (isFound ? ' pc-found' : '') : '') + (L.z <= -1 ? ' pc-back' : '')} style={{ ['--z' as any]: L.z, zIndex: li }}>
                      <svg viewBox={`0 0 ${sc.w} ${sc.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">{L.z > -1 && !L.peek && !T.current.low && <g className="pc-shcopy" aria-hidden="true">{L.node}</g>}{L.node}</svg>
                    </div>
                  ))}
                  <div className="pc-grain" aria-hidden="true" />
                  {bubbles && <div className="pc-bubs" style={{ zIndex: 50 }}>
                    {p.lines.map((l, li) => <Bubble key={li} l={l} ja={ja} on={!!hot && hot.p === pi && hot.l === li} word={hot && hot.p === pi && hot.l === li ? hot.w : -1} speak={() => { stopSpeech(); T.current.stopRead = true; setReading(false); speakOne(pi, li); }} />)}
                  </div>}
                  {tag === p.id && <button type="button" className="pc-tag" style={{ zIndex: 60 }} onClick={() => say(p.peek.en)}><span>⭐ Peek word</span><b>{p.peek.en}</b><i lang="ja">{p.peek.ja}</i></button>}
                </div>
              </div>
              {!bubbles && <p className="pc-cap">{p.lines.map(l => (WHO[l.who] ? WHO[l.who] + ': ' : '') + l.en).join('  ')}</p>}
            </div>
          );
        })}
      </div>
      <div className="pc-end">
        <p>{found.length < comic.panels.length ? `You found ${found.length} of ${comic.panels.length} peek stars. Look again, or go on!` : 'You found every peek star! 🌟'}</p>
        <button type="button" className="u-btn u-main u-big-btn" onClick={() => { T.current.stopRead = true; stopSpeech(); setPhase('quiz'); try { window.scrollTo({ top: 0 }); } catch { /* */ } }}>✅ I finished reading → Quiz</button>
      </div>
      <p className="u-small pc-credit">Story and paper art: Renji Resources (our own). “Tilt to Peek” idea: monoradio102.</p>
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
