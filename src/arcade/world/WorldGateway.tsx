/* 🗺️ Tsukuba English World Gateway (Nov 2026) — the entrance of the Learning Universe (#/universe).
   A paper pop-up diorama of the Tsukuba countryside, made with the papercraft skill's 2D Canvas method (./paper/):
   Mount Tsukuba's twin peaks along the far edge, a blue river winding down through rice paddies, and six small village
   scenes on its banks, one for each learning place that already exists. Footpaths join them and cross the river on
   stepping stones; Gama-chan (the Learning Rivers' guide) walks those paths to the place you choose and reacts there.
   - The places, their links and their locks come from gatewayDestinations.ts (existing routes and switches only).
   - A place that is not open is folded flat under paper mist, with a bilingual note and no links.
   - Signboards are real HTML buttons over the picture (keyboard, touch, screen readers): ← → ↑ ↓ move, Esc closes.
   - Reduce motion or 🎛️ Effects off: the world stands up at once and holds still; Gama-chan moves without walking.
   - Layouts: wide (desktop, tablet, projector: 📺 TV mode or ?view=projector) and tall (phones). Dark theme = dusk light.
   - No canvas (tests, very old browsers): the signboards and the board still work over a plain paper sheet. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DATA, lockIdFor, store, unitsOf } from '../lib/core';
import { useLocks } from '../lib/locks';
import { go } from '../lib/router';
import { streakNow } from '../lib/rewards';
import { universeForStudents, universeVisible } from '../lib/universeVis';
import { useStudentPreview, visibleTo } from '../lib/view';
import { still } from '../components/island/kit';
import { openTsunagiDay } from '../components/tsunagiday/open';
import { openTsunagiPlanet } from '../components/open';
import { FUN_GAME_COUNT, funZoneGrades, requestFunZone } from '../games/homecards';
import {
  DEST_IDS, MIST_NOTE_TEACHER, buildGateway, connectionsOf, destMeta,
  type Bi, type DestId, type Destination, type GatewayAction, type GatewayFacts,
} from './gatewayDestinations';
import { LAYOUTS, fracOf, gamaSpot, layoutFor, nodeAt, riverLine, routeBetween, type LayoutName, type Pt } from './worldLayout';
import './worldGateway.css';

const KIND: Record<'river' | 'path', { icon: string; t: Bi }> = {
  river: { icon: '〰️', t: { en: 'River', ja: '川' } },
  path: { icon: '👣', t: { en: 'Footpath', ja: '小道' } },
};
const HELLO: Bi = { en: 'Where shall we go?', ja: 'どこへ行こうか？' };
const MISTY: Bi = { en: "It's misty! Ask your teacher.", ja: 'きりだね。先生にきいてみよう。' };
const WALK_SPEED = 7.5;   // world units per second along the paths

/** 🔢 units with at least one star recorded on this device (real records only) */
function unitsWithStars(): number {
  const m = store.get<Record<string, number>>('stars', {});
  const seen = new Set<string>();
  for (const k of Object.keys(m)) { if ((m[k] ?? 0) > 0) { const [g, u] = k.split('/'); if (g && u) seen.add(g + '/' + u); } }
  return seen.size;
}
function useHtmlState(read: () => boolean): boolean {
  const [on, setOn] = useState(read);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const mo = new MutationObserver(() => setOn(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    let mq: MediaQueryList | null = null; const f = () => setOn(read());
    try { mq = window.matchMedia('(prefers-color-scheme: dark)'); mq.addEventListener?.('change', f); } catch { /* ignore */ }
    return () => { mo.disconnect(); try { mq?.removeEventListener?.('change', f); } catch { /* ignore */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}
const isDark = () => {
  if (typeof document === 'undefined') return false;
  const t = document.documentElement.getAttribute('data-theme');
  if (t === 'dark') return true; if (t === 'light') return false;
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch { return false; }
};
const projectorHash = () => (typeof location !== 'undefined' && /[?&]view=projector\b/.test(location.hash));
const pct = (f: number) => (f * 100).toFixed(3) + '%';

function Bil({ t }: { t: Bi }) {
  return <><span lang="en">{t.en}</span> <span lang="ja" className="wg-ja">{t.ja}</span></>;
}

type Stage = any; // the canvas stage (./paper/stage2d.ts) and world (./tsukubaWorld.ts) are untyped drawing code

export function WorldGateway({ universeStats = null }: { universeStats?: GatewayFacts['universe'] }) {
  const L = useLocks(); const pv = useStudentPreview();
  const tv = useHtmlState(() => document.documentElement.classList.contains('ua-tv'));
  const dark = useHtmlState(isDark);
  const juice = useHtmlState(() => document.documentElement.classList.contains('ua-juice'));
  const projector = tv || projectorHash();
  const teacherView = !!L.teacher && !pv;

  /* ---------- real facts → destinations */
  const universeOpen = universeVisible(L, pv);
  const lockSig = JSON.stringify(L.rows ?? {}) + (L.teacher ? 'T' : '') + (L.ready ? 'R' : '');
  const dests = useMemo<Destination[]>(() => {
    const grades = (DATA as any[]).filter(G => visibleTo(L, G.id, pv)).map(G => ({ id: G.id as string, grade: G.grade as number }));
    const facts: GatewayFacts = {
      universeOpen, teacher: teacherView, previewing: pv, grades,
      firstUnit: gid => unitsOf(gid).find((u: any) => !u.review && u.id !== 'mix' && u.n !== 'Talk' && visibleTo(L, lockIdFor(gid, u.id), pv))?.id ?? null,
      lastGrade: store.get<string>('lastGrade', ''),
      funGrades: funZoneGrades(L).length, funGameCount: FUN_GAME_COUNT,
      unitsWithStars: unitsWithStars(), streak: streakNow(), universe: universeStats,
    };
    return buildGateway(facts);
  }, [lockSig, pv, universeOpen, teacherView, universeStats]); // eslint-disable-line react-hooks/exhaustive-deps
  const byId = useMemo(() => Object.fromEntries(dests.map(d => [d.id, d])) as Record<DestId, Destination>, [dests]);
  const lockedKey = dests.filter(d => d.locked).map(d => d.id).join(',');
  const studentsSeeMist = teacherView && !universeForStudents(L);

  /* ---------- size and layout follow the map's own width */
  const rootRef = useRef<HTMLElement | null>(null);
  const [width, setWidth] = useState(960);
  useEffect(() => {
    const el = rootRef.current; if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth || 960);
    measure();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }
    const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, []);
  const layoutName: LayoutName = layoutFor(width, projector);
  const LY = LAYOUTS[layoutName];
  const signAt = useCallback((id: DestId): Pt => { const [x, z] = nodeAt(LY, id); return fracOf(LY, x, 0, id === 'rivers' ? z + 2.4 : z + 0.6); }, [LY]);

  /* ---------- selection, Gama-chan */
  const [sel, setSel] = useState<DestId | null>(null);
  const [hover, setHover] = useState<DestId | null>(null);
  const [gamaAt, setGamaAt] = useState<DestId>('home');
  const [line, setLine] = useState<Bi>(HELLO);
  const [walking, setWalking] = useState(false);
  const [gamaPos, setGamaPos] = useState<Pt>(() => gamaSpot(LY, 'home'));
  const [ready, setReady] = useState(false);
  const [noCanvas, setNoCanvas] = useState(false);
  const btnRefs = useRef<Partial<Record<DestId, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);
  const focusId = sel ?? hover;

  /* the live scene, kept outside React state (it is drawn every frame) */
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<{ S: Stage; gama: any; lanterns: number[][]; walk: null | { pts: Pt[]; i: number; to: DestId }; kick: () => void; draw: () => void; dead: boolean } | null>(null);
  const highlightRef = useRef<{ routes: Pt[][]; ring: Pt | null }>({ routes: [], ring: null });
  const calmRef = useRef(true);
  calmRef.current = still() || !juice;

  useEffect(() => { setGamaPos(gamaSpot(LY, gamaAt)); }, [LY]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- build the paper world (again only when the layout, the light or the locks change) */
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return undefined;
    let dead = false; let raf = 0; let to = 0;
    setReady(false);
    const start = async () => {
      const [{ createStage }, { buildWorld, poseGama, PALETTE }] = await Promise.all([import('./paper/stage2d'), import('./tsukubaWorld')]);
      if (dead) return;
      const mood = dark ? 'dusk' : 'day', M = PALETTE[mood];
      const S = createStage({ canvas: cv, aspect: LY.aspect, cssW: Math.max(280, rootRef.current?.clientWidth || width), dpr: Math.min(1.5, window.devicePixelRatio || 1),
        view: { across: LY.across, maxBlur: 6 }, ground: M.ground, shadow: M.shadow, grade: M.grade, kraft: '#c9a77c' });
      if (!S) { setNoCanvas(true); return; }
      const tsunagi = await new Promise<HTMLImageElement | null>((res) => {
        const img = new Image(); const t = window.setTimeout(() => res(null), 2500);
        img.onload = () => { window.clearTimeout(t); res(img); }; img.onerror = () => { window.clearTimeout(t); res(null); };
        img.src = '/tsunagi/hero.webp';
      });
      if (dead) return;
      const locked = Object.fromEntries(DEST_IDS.map(id => [id, lockedKey.split(',').includes(id)]));
      const W = buildWorld(S, LY, { mood, locked, tsunagi: tsunagi as any });
      /* build in small slices so the page never freezes (each step prints a few cards) */
      await new Promise<void>((res) => {
        let i = 0;
        const slice = () => { if (dead) return res(); const t0 = performance.now(); while (i < W.tasks.length && performance.now() - t0 < 14) W.tasks[i++](); if (i < W.tasks.length) to = window.setTimeout(slice, 0); else res(); };
        slice();
      });
      if (dead) return;
      const [gx, gz] = gamaSpot(LY, gamaAt); Object.assign(W.gama, { x: gx, z: gz });
      poseGama(W.gama, 0);
      /* folded places stay flat under their mist: they have not popped up yet */
      const lockedIds = new Set(lockedKey.split(',').filter(Boolean));
      const scene = { S, gama: W.gama, lanterns: W.lanterns, walk: null as null | { pts: Pt[]; i: number; to: DestId }, kick: () => {}, draw: () => {}, dead: false };
      sceneRef.current = scene;
      S.under = (g: CanvasRenderingContext2D) => drawGround(S, g, highlightRef.current);
      S.live = (g: CanvasRenderingContext2D, t: number) => { if (!calmRef.current) drawRipples(S, g, t, LY); };
      S.over = (g: CanvasRenderingContext2D) => { if (mood === 'dusk') drawGlow(S, g, scene.lanterns); };
      const hold = () => { for (const p of S.pieces) if (lockedIds.has(p.group)) { p.pending = false; p.spring.reset(0); } };
      if (calmRef.current) { S.setOpen(true, { instant: true }); hold(); }
      else { S.setOpen(true); for (const p of S.pieces) if (lockedIds.has(p.group)) p.pending = false; }
      S.sway = !calmRef.current;
      let last = performance.now(), lastDraw = 0, visible = true;
      const draw = () => { if (S.folding()) S.render(); else S.renderLive(); };
      scene.draw = draw;
      const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => { visible = es.some(e => e.isIntersecting); if (visible) scene.kick(); }) : null;
      io?.observe(cv);
      const frame = (now: number) => {
        raf = 0; if (dead) return;
        const dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); /* springs sub-step at 240 Hz: a slow device plays the rise in real time */
        S.sway = !calmRef.current;
        const moving = S.folding() || !!scene.walk;
        /* while things move: every frame; when only the river ripples drift: ~30 fps is plenty */
        if (moving || now - lastDraw > 33) {
          last = now; lastDraw = now;
          stepWalk(scene, dt, LY, (id) => arrive(id));
          poseGama(scene.gama, dt);
          S.update(dt); draw();
        }
        const busy = !S.settled() || !!scene.walk;
        if (!document.hidden && visible && (busy || !calmRef.current)) raf = requestAnimationFrame(frame);
      };
      scene.kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      document.addEventListener('visibilitychange', scene.kick);
      draw(); scene.kick();
      setReady(true);
      /* papercraft capture hook (process.md §5): restart(); step(T) gives the same frame every time */
      (window as any).__papercraft = {
        ready: true, pieces: S.pieces.length, buildMs: S.buildMs(), stage: S,
        restart: () => { S.setOpen(false, { instant: true }); S.setOpen(true); hold(); },
        step: (sec: number) => { for (let i = 0; i < Math.round(sec * 60); i++) { stepWalk(scene, 1 / 60, LY, () => {}); poseGama(scene.gama, 1 / 60); S.update(1 / 60); } S.invalidate(); S.render(); return S.t; },
        resume: () => scene.kick(),
      };
      cleanupExtra = () => { io?.disconnect(); document.removeEventListener('visibilitychange', scene.kick); };
    };
    let cleanupExtra = () => {};
    start().catch(() => setNoCanvas(true));
    return () => { dead = true; if (raf) cancelAnimationFrame(raf); window.clearTimeout(to); cleanupExtra(); if (sceneRef.current) sceneRef.current.dead = true; sceneRef.current = null; };
  }, [layoutName, dark, lockedKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* keep the canvas sharp when the width changes within one layout (prints rescale, nothing is rebuilt) */
  useEffect(() => {
    const sc = sceneRef.current; if (!sc) return;
    sc.S.resize(Math.max(280, width), Math.min(1.5, window.devicePixelRatio || 1)); sc.draw(); sc.kick();
  }, [width]);

  /* the highlighted ways: every route from the chosen (or hovered) place to the places it connects with */
  useEffect(() => {
    highlightRef.current = focusId
      ? { routes: connectionsOf(focusId).map(c => routeBetween(LY, c.from, c.to)).filter(r => r.length > 1), ring: nodeAt(LY, focusId) }
      : { routes: [], ring: null };
    const sc = sceneRef.current; if (sc) { sc.S.invalidate(); sc.draw(); sc.kick(); }
  }, [focusId, LY]);

  function arrive(id: DestId) {
    const d = byIdRef.current[id];
    setWalking(false); setGamaAt(id); setGamaPos(gamaSpot(LY, id));
    setLine(d?.locked ? MISTY : destMeta(id).gama);
    const sc = sceneRef.current;
    if (sc && !calmRef.current && !d?.locked) { sc.S.pop(id); sc.S.pop('stones', { depth: 0.12 }); sc.kick(); }
  }
  const byIdRef = useRef(byId); byIdRef.current = byId;

  const choose = useCallback((id: DestId) => {
    setSel(id);
    const sc = sceneRef.current;
    if (id === gamaAt && !walking) { arrive(id); return; }
    const route = routeBetween(LY, gamaAt, id);
    if (!sc || calmRef.current || route.length < 2) {
      if (sc) { const [x, z] = gamaSpot(LY, id); Object.assign(sc.gama, { x, z, face: x >= sc.gama.x ? 1 : -1 }); sc.S.render(); sc.kick(); }
      arrive(id); return;
    }
    const [sx, sz] = [sc.gama.x, sc.gama.z];
    sc.walk = { pts: [[sx, sz], ...route, gamaSpot(LY, id)], i: 0, to: id };
    setWalking(true); setLine({ en: '', ja: '' });
    sc.kick();
    if (layoutName === 'tall') window.setTimeout(() => { try { panelRef.current?.scrollIntoView({ behavior: calmRef.current ? 'auto' : 'smooth', block: 'nearest' }); } catch { /* ignore */ } }, 60);
  }, [LY, gamaAt, walking, layoutName]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: React.KeyboardEvent, id: DestId) => {
    const i = DEST_IDS.indexOf(id); let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % DEST_IDS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + DEST_IDS.length) % DEST_IDS.length;
    else if (e.key === 'Escape') { setSel(null); setLine(HELLO); return; }
    if (n < 0) return;
    e.preventDefault(); btnRefs.current[DEST_IDS[n] as DestId]?.focus();
  };

  const run = (a: GatewayAction) => {
    if (a.kind === 'route') { go(a.route); return; }
    if (a.kind === 'funzone') { requestFunZone(); go(''); return; }
    if (a.which === 'day') void openTsunagiDay(); else void openTsunagiPlanet();
  };

  const D = sel ? byId[sel] : null;
  const bubbleAt = fracOf(LY, gamaPos[0], 3.4, gamaPos[1]);
  const bubbleSide = bubbleAt[0] < 0.22 ? ' is-left' : bubbleAt[0] > 0.78 ? ' is-right' : '';

  return (
    <section
      ref={rootRef}
      className={`wg-root wg-${layoutName}${projector ? ' wg-projector' : ''}${dark ? ' wg-dusk' : ''}${focusId ? ' has-focus' : ''}`}
      data-testid="world-gateway" data-layout={layoutName} data-ready={ready ? '1' : '0'} aria-labelledby="wg-title"
    >
      <header className="wg-head">
        <p className="wg-eyebrow"><span lang="en">🗺️ Tsukuba English World</span> <span lang="ja">つくばイングリッシュ・ワールド</span></p>
        <h2 id="wg-title" className="wg-title"><span lang="en">Where shall we explore?</span> <span lang="ja" className="wg-ja">どこをたんけんする？</span></h2>
        <p className="wg-lead"><Bil t={{ en: 'A pop-up map of every place in Tsukuba English. Follow the river and the paths to see how they connect, then step inside.', ja: '川と小道をたどって、つながりを見てみよう。' }} /></p>
      </header>

      <div className="wg-book">
        <div className={'wg-map' + (noCanvas ? ' is-plain' : '')} style={{ aspectRatio: `1 / ${LY.aspect}` }}>
          <canvas ref={canvasRef} className="wg-canvas" aria-hidden="true" />
          {!ready && !noCanvas && <p className="wg-unfold" role="status"><Bil t={{ en: 'Unfolding the paper world…', ja: '紙の世界をひらいています…' }} /></p>}

          <div className="wg-hits" role="group" aria-label="Places in the Tsukuba English World">
            {DEST_IDS.map(id => {
              const d = byId[id]; const [fx, fy] = signAt(id);
              return (
                <button
                  key={id} type="button" ref={el => { btnRefs.current[id] = el; }}
                  className={`wg-sign wg-sign-${id}${d.locked ? ' is-locked' : ''}${sel === id ? ' is-sel' : ''}`}
                  style={{ left: pct(fx), top: pct(fy) }}
                  aria-pressed={sel === id} aria-controls="wg-board"
                  aria-label={`${d.en} (${d.ja})${d.locked ? ': in the mist, your teacher can open it' : ''}`}
                  data-testid={'wg-isle-' + id}
                  onClick={() => choose(id)} onKeyDown={e => onKey(e, id)}
                  onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(id)} onBlur={() => setHover(null)}
                >
                  <span className="wg-sign-board" aria-hidden="true">
                    <span className="wg-sign-em">{d.locked ? '🌫️' : d.emoji}</span>
                    <span className="wg-sign-txt"><b lang="en">{d.en}</b><span lang="ja">{d.ja}</span></span>
                  </span>
                </button>
              );
            })}
          </div>

          {line.en && !walking && (
            <div className={'wg-bubble' + bubbleSide} style={{ left: pct(bubbleAt[0]), top: pct(bubbleAt[1]) }} data-testid="wg-gama" data-at={gamaAt}>
              <span className="wg-bubble-who" aria-hidden="true">🐸</span> <span role="status" aria-live="polite"><Bil t={line} /></span>
            </div>
          )}
          {(walking || !line.en) && <span className="wg-sr" data-testid="wg-gama" data-at={gamaAt} data-walking={walking ? '1' : '0'} />}
        </div>
      </div>

      {studentsSeeMist && (
        <p className="wg-teachernote" data-testid="wg-teacher-note">🌫️ <Bil t={{ en: 'Students see Learning Rivers, the Discovery Hut and the Explorer’s Lookout in the mist. Open them on the Teacher page → 🌌 Tsukuba Learning Universe.', ja: '生徒には3つの場所がきりの中に見えます。先生ページの 🌌 で開けられます。' }} /></p>
      )}

      <div id="wg-board" ref={panelRef} className={'wg-board' + (D ? ' wg-board-' + D.id : '')} data-testid="wg-board" aria-live="polite">
        {!D && (
          <div className="wg-board-intro">
            <p className="wg-board-hint"><Bil t={{ en: 'Tap a signboard. Gama-chan will walk you there.', ja: 'かんばんをタップしてね。ガマちゃんが案内するよ。' }} /></p>
            <ul className="wg-legend" aria-label="Map key">
              <li className="wg-legend-river"><span className="wg-legend-sw" aria-hidden="true" /> <Bil t={{ en: 'River: places on the same water', ja: '川：同じ水でつながる' }} /></li>
              <li className="wg-legend-path"><span className="wg-legend-sw" aria-hidden="true" /> <Bil t={{ en: 'Footpath: places that lead to each other', ja: '小道：おたがいにつながる' }} /></li>
              <li className="wg-legend-stones"><span className="wg-legend-sw" aria-hidden="true" /> <Bil t={{ en: 'Stepping stones: where a path crosses the river', ja: 'とび石：小道が川をわたるところ' }} /></li>
            </ul>
          </div>
        )}
        {D && (
          <div className="wg-board-in" data-testid={'wg-board-' + D.id}>
            <div className="wg-board-head">
              <span className="wg-board-em" aria-hidden="true">{D.locked ? '🌫️' : D.emoji}</span>
              <div>
                <h3 className="wg-board-title"><span lang="en">{D.en}</span> <span lang="ja" className="wg-ja">{D.ja}</span></h3>
                <p className="wg-board-tag"><Bil t={D.tagline} /></p>
              </div>
              <button type="button" className="u-btn wg-close" onClick={() => { setSel(null); setLine(HELLO); btnRefs.current[D.id]?.focus(); }} aria-label="Close the signboard">✕</button>
            </div>
            {D.locked && D.lockNote && <p className="wg-mistnote" data-testid="wg-mist-note">☁️ <Bil t={D.lockNote} /></p>}
            {!D.locked && D.universe && studentsSeeMist && <p className="wg-mistnote is-teacher">👀 <Bil t={MIST_NOTE_TEACHER} /></p>}
            {D.status && <p className="wg-status" data-testid="wg-status"><Bil t={D.status} /></p>}
            {D.links.length > 0 && (
              <div className="wg-links">
                {D.links.map((k, i) => (
                  <button key={k.id} type="button" className={'u-btn wg-link' + (i === 0 ? ' u-main' : '')} data-testid={'wg-link-' + k.id} onClick={() => run(k.action)}>
                    <span aria-hidden="true">{k.emoji}</span> <span lang="en">{k.en}</span> <span lang="ja" className="wg-ja">{k.ja}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="wg-conns">
              <h4><span lang="en">How it connects</span> <span lang="ja" className="wg-ja">つながり</span></h4>
              <ul>
                {connectionsOf(D.id).map(c => {
                  const other = c.from === D.id ? c.to : c.from; const o = byId[other];
                  return (
                    <li key={c.from + c.to} className={'wg-conn-li is-' + c.kind}>
                      <span className="wg-conn-ic" aria-hidden="true">{KIND[c.kind].icon}</span>
                      <span className="wg-conn-txt">
                        <span className="wg-conn-kind"><span lang="en">{KIND[c.kind].t.en}</span> {c.from === D.id ? '→' : '←'} </span>
                        <button type="button" className="wg-conn-go" onClick={() => { choose(other); btnRefs.current[other]?.focus(); }}>{o.locked ? '🌫️' : o.emoji} {o.en}</button>
                        <span className="wg-conn-why"><Bil t={c} /></span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------------------------- per-frame drawing */
/** Gama-chan walks his route at a steady pace; the stride follows the distance walked */
function stepWalk(sc: any, dt: number, LY: any, done: (id: DestId) => void) {
  const g = sc.gama, w = sc.walk;
  if (!w) { g.gait += (0 - g.gait) * (1 - Math.exp(-dt * 10)); return; }
  let left = WALK_SPEED * dt;
  while (left > 0 && w.i < w.pts.length - 1) {
    const [tx, tz] = w.pts[w.i + 1], dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz);
    if (d <= left) { g.x = tx; g.z = tz; left -= d; g.walked += d; w.i++; continue; }
    g.x += dx / d * left; g.z += dz / d * left; g.walked += left;
    if (Math.abs(dx) > 0.05) g.face = dx > 0 ? 1 : -1;
    left = 0;
  }
  g.gait += (1 - g.gait) * (1 - Math.exp(-dt * 10));
  if (w.i >= w.pts.length - 1) { sc.walk = null; done(w.to); }
  void LY;
}

/** on the printed ground: drifting river ripples, then the chosen place's ways inked by hand, and a ring at its yard */
/** the live layer: cream ripple slivers drifting down the river (drawn over the cached world, ~30 fps) */
function drawRipples(S: any, g: CanvasRenderingContext2D, t: number, LY: any) {
  const P = (x: number, z: number) => S.proj(x, 0.02, z);
  {
    const pts: Pt[] = (S._river ||= riverLine(LY).pts);
    g.lineCap = 'round';
    for (let k = 0; k < 46; k++) {
      const u = ((k * 0.618 + t * 0.035) % 1), i = Math.floor(u * (pts.length - 2)), [x, z] = pts[i] as Pt, [x2, z2] = pts[i + 1] as Pt;
      const side = ((k * 37) % 7 - 3) * 0.42, [sx, sy, kk] = P(x + side, z), len = 0.55 * kk * S.canvas.width / S.view.across;
      const a = Math.atan2((z2 - z) * 0.64, x2 - x), fade = Math.sin(u * Math.PI * 9 + k) * 0.5 + 0.5;
      g.strokeStyle = `rgba(246,238,216,${0.25 + 0.35 * fade})`; g.lineWidth = Math.max(1, kk * S.canvas.width / S.view.across * 0.09);
      g.beginPath(); g.moveTo(sx - Math.cos(a) * len / 2, sy - Math.sin(a) * len / 2); g.quadraticCurveTo(sx, sy - len * 0.12, sx + Math.cos(a) * len / 2, sy + Math.sin(a) * len / 2); g.stroke();
    }
  }
}

/** on the printed ground (part of the cached world): the chosen place's ways inked by hand, and a ring at its yard */
function drawGround(S: any, g: CanvasRenderingContext2D, hl: { routes: Pt[][]; ring: Pt | null }) {
  const P = (x: number, z: number) => S.proj(x, 0.02, z);
  if (hl.routes.length) {
    const unit = S.canvas.width / S.view.across;
    g.lineCap = 'round'; g.strokeStyle = 'rgba(176,58,36,0.78)'; g.lineWidth = Math.max(2, unit * 0.16);
    g.setLineDash([unit * 0.55, unit * 0.45]); g.lineDashOffset = 0;
    for (const r of hl.routes) { g.beginPath(); r.forEach(([x, z], i) => { const [sx, sy] = P(x, z); if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy); }); g.stroke(); }
    g.setLineDash([]);
  }
  if (hl.ring) {
    const [cx, cz] = hl.ring, unit = S.canvas.width / S.view.across;
    g.strokeStyle = 'rgba(176,58,36,0.7)'; g.lineWidth = Math.max(2, unit * 0.14);
    for (let k = 0; k < 9; k++) {
      const a0 = k / 9 * Math.PI * 2 + 0.2, a1 = a0 + Math.PI * 2 / 9 * 0.6;
      g.beginPath();
      for (let s = 0; s <= 6; s++) { const a = a0 + (a1 - a0) * s / 6, rr = 2.4 * (1 + 0.02 * Math.sin(a * 5)); const [sx, sy] = P(cx + Math.cos(a) * rr * 1.25, cz + Math.sin(a) * rr * 0.8); if (s) g.lineTo(sx, sy); else g.moveTo(sx, sy); }
      g.stroke();
    }
  }
}

/** at dusk the lanterns glow: a soft warm pool added over their panes ('lighter', as the 2D recipe says) */
function drawGlow(S: any, g: CanvasRenderingContext2D, lanterns: number[][]) {
  g.globalCompositeOperation = 'lighter';
  const unit = S.canvas.width / S.view.across;
  for (const [x, y, z] of lanterns) {
    const [sx, sy, k] = S.proj(x, y, z), r = unit * k * 1.1;
    const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, 'rgba(255,196,90,0.45)'); gr.addColorStop(1, 'rgba(255,196,90,0)');
    g.fillStyle = gr; g.fillRect(sx - r, sy - r, 2 * r, 2 * r);
  }
  g.globalCompositeOperation = 'source-over';
}

export default WorldGateway;
