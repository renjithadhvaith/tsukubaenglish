/* 🗺️ Tsukuba English World Gateway (Nov 2026) — the entrance of the Learning Universe (#/universe).
   A paper pop-up diorama of the Tsukuba countryside, made with the papercraft skill's 2D Canvas method (./paper/):
   Mount Tsukuba's twin peaks along the far edge, a blue river winding down through rice paddies, and six small village
   scenes on its banks, one for each learning place that already exists. Footpaths join them and cross the river on
   stepping stones; Gama-chan (the Learning Rivers' guide) walks those paths to the place you choose and reacts there.
   - The places, their links and their locks come from gatewayDestinations.ts (existing routes and switches only).
   - Every signboard hangs just above its own building: worldLayout.ts LANDMARKS is the one source of truth that the
     scene draws the buildings from and the signs are projected from, so labels never drift at any size.
   - One entrance: a paper "pop-up book" loading scene of the same size stands in until the renderer says the whole
     world is printed and standing; then the title, the map, the signs and Gama-chan appear together (no blank map).
   - Gama-chan walks the printed paths: his back when he walks away, his front toward you, his side across (mirrored).
   - Life (Effects on, no reduce motion): drifting river ripples, birds that now and then fly over, irises in the wind.
   - Sound (./gatewaySound.ts): tap the river for flowing water; the paper sound panel adds the koto piece, a volume
     and a mute. Nothing plays until the visitor asks.
   - Signboards are real HTML buttons over the picture (keyboard, touch, screen readers): ← → ↑ ↓ move, Esc closes.
   - Reduce motion or 🎛️ Effects off: the world holds still; Gama-chan moves without walking; no birds or ripples.
   - Layouts: wide (desktop, tablet, projector: 📺 TV mode or ?view=projector) and tall (phones). Dark theme = dusk light.
   - No canvas (tests, very old browsers): the signboards and the board still work over a plain paper sheet. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DATA, lockIdFor, store, unitsOf } from '../lib/core';
import { useLocks } from '../lib/locks';
import { go } from '../lib/router';
import { prefetchRoute } from '../lib/prefetch';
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
import {
  LAYOUTS, fracOf, gamaSpot, gamaViewFor, layoutFor, nodeAt, pathLines, riverLine, routeBetween, signAnchor, worldAt,
  type LayoutName, type Pt, type WorldLayout,
} from './worldLayout';
import { GatewaySound, type SoundState } from './gatewaySound';
import './worldGateway.css';

const KIND: Record<'river' | 'path', { icon: string; t: Bi }> = {
  river: { icon: '〰️', t: { en: 'River', ja: '川' } },
  path: { icon: '👣', t: { en: 'Footpath', ja: '小道' } },
};
const HELLO: Bi = { en: 'Where shall we go?', ja: 'どこへ行こうか？' };
const CLOSED: Bi = { en: 'Not open yet. Ask your teacher!', ja: 'まだしまっているよ。先生にきいてね！' };
const WALK_SPEED = 6.5;   // world units per second along the paths (at full stride)

/* 25 Nov 2026: Pop-up book intro timeline (~5.25 s total on first visit per session; skipped on tap or reduced motion) */
export const INTRO_SEEN_KEY = 'wg.introSeen';
export const INTRO_DANCE_START = 2.15;     // s: mountains → river/paddies → buildings → trees → props finish popping up
export const INTRO_TOGETHER_START = 3.80;  // s: Gama-chan reaches Home along the footpath; synchronized hops begin
export const INTRO_WORDS_START = 4.35;     // s: hops land; title, signboards (one by one) & greeting bubble appear
export const INTRO_TOTAL = 5.25;           // s: full intro settled
export type IntroPhase = 'world' | 'words' | 'done';

function sessionSeen(): boolean {
  try { return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(INTRO_SEEN_KEY) === '1'; } catch { return false; }
}
function markSessionSeen(): void {
  try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(INTRO_SEEN_KEY, '1'); } catch { /* ignore */ }
}
function isCalmMotion(): boolean {
  if (still()) return true;
  if (typeof document !== 'undefined' && document.getElementById('ua-juice-css') && !document.documentElement.classList.contains('ua-juice')) return true;
  return false;
}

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

/** is a tap on the frame (fractions) on the river or Gama-chan's pond? */
export function tapOnRiver(L: WorldLayout, fx: number, fy: number): boolean {
  const [x, z] = worldAt(L, fx, fy), [px, pz] = L.at.rivers;
  return riverLine(L).dist(x, z) < 2.6 || Math.hypot((x - px) / 5.4, (z - pz) / 3.4) < 1;
}

/** Explicit readiness gate for the atomic papercraft reveal (no fixed reveal timer). */
export type GatewayReadiness = {
  imageReady: boolean;
  cardsCompleted: number;
  cardsTotal: number;
  signboardsReady: boolean;
  rendererReady: boolean;
};

export function isGatewayReady(r: GatewayReadiness): boolean {
  return r.imageReady && r.cardsTotal > 0 && r.cardsCompleted >= r.cardsTotal && r.signboardsReady && r.rendererReady;
}

/** Load and decode an essential scene image using real browser readiness signals (onload + decode()). */
export function loadImageReady(src: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    let settled = false;
    const finish = async () => {
      if (settled) return;
      settled = true;
      try {
        if (typeof img.decode === 'function') await img.decode();
        if (img.naturalWidth > 0 && img.naturalHeight > 0) resolve(img);
        else reject(new Error(`Image decoded with zero dimensions: ${src}`));
      } catch (err) {
        reject(err instanceof Error ? err : new Error(`Image decode failed: ${src}`));
      }
    };
    img.onload = () => { void finish(); };
    img.onerror = () => {
      if (settled) return;
      settled = true;
      reject(new Error(`Image failed to load: ${src}`));
    };
    img.src = src;
    if (img.complete && img.naturalWidth > 0) void finish();
  });
}

type Stage = any; // the canvas stage (./paper/stage2d.ts) and world (./tsukubaWorld.ts) are untyped drawing code
type Walk = { pts: Pt[]; i: number; to: DestId; done: number; total: number };
type IntroState = { active: boolean; phase: IntroPhase; t: number };
type Scene = {
  S: Stage; gama: any; tsunagi: any; lanterns: number[][]; walk: Walk | null;
  intro: IntroState; skipIntro: () => void;
  kick: () => void; draw: () => void; taps: { x: number; z: number; t: number }[]; dead: boolean;
};

export function WorldGateway({ universeStats = null }: { universeStats?: GatewayFacts['universe'] }) {
  const L = useLocks(); const pv = useStudentPreview();
  const tv = useHtmlState(() => document.documentElement.classList.contains('ua-tv'));
  const dark = useHtmlState(isDark);
  const calmNow = useHtmlState(isCalmMotion);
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

  /* ---------- selection, Gama-chan */
  const [sel, setSel] = useState<DestId | null>(null);
  const [hover, setHover] = useState<DestId | null>(null);
  const [gamaAt, setGamaAt] = useState<DestId>('home');
  const [line, setLine] = useState<Bi>(HELLO);
  const [walking, setWalking] = useState(false);
  const [gamaPos, setGamaPos] = useState<Pt>(() => gamaSpot(LY, 'home'));
  const [ready, setReady] = useState(false);
  const [assetError, setAssetError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [noCanvas, setNoCanvas] = useState(false);
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => (isCalmMotion() || sessionSeen() ? 'done' : 'world'));
  const [introSkipped, setIntroSkipped] = useState(false);
  const [introAnimated, setIntroAnimated] = useState(() => !(isCalmMotion() || sessionSeen()));
  const btnRefs = useRef<Partial<Record<DestId, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);
  const focusId = sel ?? hover;

  /* ---------- sound: made on the first tap that asks for it; nothing plays by itself */
  const soundRef = useRef<GatewaySound | null>(null);
  if (!soundRef.current && typeof window !== 'undefined') soundRef.current = new GatewaySound();
  const [sound, setSound] = useState<SoundState>(() => soundRef.current?.state ?? { river: false, music: false, volume: 0.6, muted: false, unlocked: false });
  useEffect(() => { const s = soundRef.current; if (!s) return undefined; const off = s.on(setSound); return () => { off(); s.dispose(); }; }, []);
  const soundOk = !!soundRef.current?.supported;

  /* the live scene, kept outside React state (it is drawn every frame) */
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const highlightRef = useRef<{ routes: Pt[][]; ring: Pt | null }>({ routes: [], ring: null });
  const calmRef = useRef(true);
  calmRef.current = calmNow;

  useEffect(() => { setGamaPos(gamaSpot(LY, gamaAt)); }, [LY]); // eslint-disable-line react-hooks/exhaustive-deps

  const lockedKeyRef = useRef(lockedKey);
  lockedKeyRef.current = lockedKey;
  const walkWatchdogRef = useRef<number | null>(null);
  const navGuardRef = useRef<number>(0);

  /* ---------- build the paper world (again only when the layout, light, or explicit retry changes; lock updates apply in-place!) */
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return undefined;
    let dead = false; let revealed = false; let raf = 0; let readyRaf = 0; let to = 0;
    setReady(false);
    setAssetError(false);

    const allSignboardsMounted = () => DEST_IDS.every(id => {
      const el = btnRefs.current[id];
      return !!el && (el.textContent?.trim().length ?? 0) > 0;
    });

    const readiness: GatewayReadiness = {
      imageReady: false,
      cardsCompleted: 0,
      cardsTotal: 0,
      signboardsReady: false,
      rendererReady: false,
    };

    const start = async () => {
      /* Load stage/world modules AND start fetching/decoding Tsunagi's cut-out in parallel (no arbitrary delay or timeout) */
      const [{ createStage }, { buildWorld, poseGama, PALETTE, TSUNAGI_POSE }] = await Promise.all([import('./paper/stage2d'), import('./tsukubaWorld')]);
      if (dead) return;
      const mood = dark ? 'dusk' : 'day', M = PALETTE[mood];
      const sharpDpr = () => Math.min(1.5, window.devicePixelRatio || 1);
      const wantIntro = !calmRef.current && !sessionSeen();
      const initialDpr = wantIntro ? 1 : sharpDpr();
      /* no tilt-shift blur (maxBlur 0): a sharp map that reads on a phone; DPR 1 during the intro for 60 fps on school iPads */
      const S = createStage({ canvas: cv, aspect: LY.aspect, cssW: Math.max(280, rootRef.current?.clientWidth || width), dpr: initialDpr,
        view: { across: LY.across, maxBlur: 0 }, ground: M.ground, shadow: M.shadow, grade: M.grade, kraft: '#c9a77c' });
      if (!S) {
        setNoCanvas(true);
        setIntroPhase('done');
        if (!dead && !revealed) { revealed = true; setReady(true); }
        return;
      }

      /* Wait for Tsunagi's illustration to load AND decode. A failed/missing image must NOT trigger an incomplete reveal. */
      let tsunagi: HTMLImageElement;
      try {
        tsunagi = await loadImageReady(TSUNAGI_POSE);
      } catch {
        if (!dead) setAssetError(true);
        return;
      }
      if (dead) return;
      readiness.imageReady = true;

      const curLocked = lockedKeyRef.current;
      const locked = Object.fromEntries(DEST_IDS.map(id => [id, curLocked.split(',').includes(id)]));
      const W = buildWorld(S, LY, { mood, locked, tsunagi: tsunagi as any });
      readiness.cardsTotal = W.tasks.length;
      if (readiness.cardsTotal === 0) {
        if (!dead) setAssetError(true);
        return;
      }

      /* build in small slices so the page never freezes (each step prints a few cards) */
      await new Promise<void>((res) => {
        let i = 0;
        const slice = () => {
          if (dead) return res();
          const t0 = performance.now();
          while (i < W.tasks.length && performance.now() - t0 < 14) {
            W.tasks[i++]();
            readiness.cardsCompleted = i;
          }
          if (i < W.tasks.length) to = window.setTimeout(slice, 0);
          else res();
        };
        slice();
      });
      if (dead) return;

      const introRoute = buildIntroRoute(LY);
      const tsuBase: Pt = [LY.at.home[0] + 1.0, LY.at.home[1] + 0.6];
      const [gx, gz] = gamaSpot(LY, gamaAt);
      Object.assign(W.gama, { x: gx, z: gz, hopY: 0, want: 'front', view: 'front' });
      poseGama(W.gama, 0);

      /* a place that is not open lies folded flat: it has not popped up yet */
      const getLockedIds = () => new Set(lockedKeyRef.current.split(',').filter(Boolean));
      const hold = () => {
        const lockedIds = getLockedIds();
        for (const p of S.pieces) {
          if (lockedIds.has(p.group)) { p.pending = false; p.spring.reset(0); }
          if (p.rider) p.spring.p = p.rider.spring.p;
        }
      };

      const playIntroNow = !calmRef.current && !sessionSeen();
      const introState: IntroState = { active: playIntroNow, phase: playIntroNow ? 'world' : 'done', t: playIntroNow ? 0 : INTRO_TOTAL };
      let sharpReady = !playIntroNow;

      const scene: Scene = {
        S, gama: W.gama, tsunagi: W.tsunagi ?? null, lanterns: W.lanterns, walk: null,
        intro: introState, skipIntro: () => {},
        kick: () => {}, draw: () => {}, taps: [], dead: false,
      };
      sceneRef.current = scene;
      S.under = (g: CanvasRenderingContext2D) => drawGround(S, g, highlightRef.current);
      S.live = (g: CanvasRenderingContext2D, t: number) => {
        if (!calmRef.current) { drawRipples(S, g, t, LY); drawBirds(S, g, t, LY); }
        drawTaps(S, g, t, scene);
      };
      S.over = (g: CanvasRenderingContext2D) => { if (mood === 'dusk') drawGlow(S, g, scene.lanterns); };

      const resetHeroesHome = () => {
        const [hx, hz] = gamaSpot(LY, gamaAt);
        Object.assign(scene.gama, { x: hx, z: hz, hopY: 0, gait: 0, want: 'front', view: 'front', face: 1 });
        poseGama(scene.gama, 0);
        if (scene.tsunagi) {
          scene.tsunagi.x = tsuBase[0]; scene.tsunagi.z = tsuBase[1]; scene.tsunagi.y = 0;
          scene.tsunagi.yaw = 0.1; scene.tsunagi.cy = Math.cos(0.1);
        }
      };

      let curDpr = initialDpr;
      const syncFoldDpr = (foldingNow: boolean) => {
        if (foldingNow && curDpr > 1.01) {
          curDpr = 1;
          sharpReady = false;
          S.resize(Math.max(280, rootRef.current?.clientWidth || width), 1);
        }
      };
      const draw = () => { const f = S.folding(); syncFoldDpr(f); if (f) S.render(); else S.renderLive(); };
      scene.draw = draw;

      scene.skipIntro = () => {
        if (!introState.active && introState.phase === 'done') return;
        introState.active = false;
        introState.phase = 'done';
        introState.t = INTRO_TOTAL;
        markSessionSeen();
        S.setOpen(true, { instant: true }); hold();
        resetHeroesHome();
        setGamaPos(gamaSpot(LY, gamaAt));
        setIntroAnimated(false);
        setIntroSkipped(true);
        setIntroPhase('done');
        S.invalidate();
        draw();
        scene.kick();
      };

      const beginIntroFromStart = () => {
        introState.active = true;
        introState.phase = 'world';
        introState.t = 0;
        sharpReady = false;
        if (curDpr > 1.01) {
          curDpr = 1;
          S.resize(Math.max(280, rootRef.current?.clientWidth || width), 1);
        }
        setIntroAnimated(true);
        setIntroSkipped(false);
        setIntroPhase('world');
        S.setOpen(false, { instant: true });
        S.setOpen(true, { layered: true });
        hold();
        stepIntroDance(scene, introRoute, tsuBase, 0);
        poseGama(scene.gama, 0);
        S.initFoldBase?.();
      };

      if (playIntroNow) {
        markSessionSeen();
        beginIntroFromStart();
        draw();
      } else {
        setIntroAnimated(false);
        setIntroPhase('done');
        S.setOpen(true, { instant: true }); hold();
        S.renderBase(); draw();
      }

      S.sway = !calmRef.current;
      let last = performance.now(), lastDraw = 0, visible = true;
      const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => { visible = es.some(e => e.isIntersecting); if (visible) scene.kick(); }) : null;
      io?.observe(cv);

      const advanceIntro = (dt: number) => {
        if (!introState.active) return;
        if (calmRef.current) { scene.skipIntro(); return; }
        introState.t += dt;
        stepIntroDance(scene, introRoute, tsuBase, introState.t);
        if (introState.t >= INTRO_WORDS_START && introState.phase === 'world') {
          introState.phase = 'words';
          setGamaPos(gamaSpot(LY, 'home'));
          setIntroPhase('words');
        }
        if (introState.t >= INTRO_TOTAL) {
          introState.active = false;
          introState.phase = 'done';
          resetHeroesHome();
          setIntroPhase('done');
        }
      };

      const frame = (now: number) => {
        raf = 0; if (dead) return;
        const dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); /* springs sub-step at 240 Hz: a slow device plays in real time */
        S.sway = !calmRef.current && !introState.active;
        const moving = introState.active || S.folding() || !!scene.walk || scene.taps.length > 0;
        /* while things move: every frame; when only the river and the birds drift: ~30 fps is plenty */
        if (moving || !sharpReady || now - lastDraw > 33) {
          last = now; lastDraw = now;
          if (introState.active) {
            advanceIntro(dt);
          } else {
            stepWalk(scene, dt, (id) => arrive(id));
          }
          poseGama(scene.gama, dt);
          S.update(dt);
          draw();
          if (!moving && !sharpReady) {
            const want = sharpDpr();
            if (want <= 1.01 || !S.stepSharpUpgrade) { sharpReady = true; curDpr = want; }
            else if (S.stepSharpUpgrade(Math.max(280, rootRef.current?.clientWidth || width), want)) { sharpReady = true; curDpr = want; }
          }
        }
        const busy = introState.active || !S.settled() || !sharpReady || !!scene.walk || scene.taps.length > 0;
        if (!document.hidden && visible && (busy || !calmRef.current)) raf = requestAnimationFrame(frame);
      };
      scene.kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      document.addEventListener('visibilitychange', scene.kick);

      /* Explicit renderer readiness signal: commit reveal once the first frame is painted AND every signboard is mounted */
      const confirmReady = () => {
        readyRaf = 0;
        if (dead || revealed) return;
        readiness.signboardsReady = allSignboardsMounted();
        readiness.rendererReady = true;
        if (isGatewayReady(readiness)) {
          revealed = true;
          setReady(true);
          scene.kick();
        } else {
          readyRaf = requestAnimationFrame(confirmReady);
        }
      };
      readyRaf = requestAnimationFrame(confirmReady);

      /* papercraft capture hook (process.md §5): restart() / playIntro(); step(T) gives the same frame every time */
      (window as any).__papercraft = {
        ready: true, pieces: S.pieces.length, buildMs: S.buildMs(), stage: S, scene,
        restart: () => { S.setOpen(false, { instant: true }); S.setOpen(true, { layered: true }); hold(); S.initFoldBase?.(); },
        playIntro: () => { beginIntroFromStart(); draw(); scene.kick(); },
        profileFold: () => { beginIntroFromStart(); scene.kick(); },
        skipIntro: () => scene.skipIntro(),
        step: (sec: number) => {
          const steps = Math.round(sec * 60);
          for (let i = 0; i < steps; i++) {
            const h = 1 / 60;
            if (introState.active) advanceIntro(h);
            else stepWalk(scene, h, (id) => arrive(id));
            poseGama(scene.gama, h);
            S.update(h);
          }
          draw();
          return S.t;
        },
        resume: () => scene.kick(),
      };
      cleanupExtra = () => { io?.disconnect(); document.removeEventListener('visibilitychange', scene.kick); };
    };
    let cleanupExtra = () => {};
    start().catch(() => { if (!dead) setAssetError(true); });
    return () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      if (readyRaf) cancelAnimationFrame(readyRaf);
      window.clearTimeout(to);
      if (walkWatchdogRef.current) window.clearTimeout(walkWatchdogRef.current);
      cleanupExtra();
      if (sceneRef.current) sceneRef.current.dead = true;
      sceneRef.current = null;
    };
  }, [layoutName, dark, retryTick]); // eslint-disable-line react-hooks/exhaustive-deps

  /* If reduced-motion or Effects off activates mid-intro, skip immediately to the calm standing world */
  useEffect(() => {
    if (calmNow && introPhase !== 'done') {
      sceneRef.current?.skipIntro();
      setIntroSkipped(true);
      setIntroPhase('done');
    }
  }, [calmNow, introPhase]);

  /* Apply classroom lock changes in-place without tearing down & rebuilding the entire paper canvas */
  useEffect(() => {
    const sc = sceneRef.current; if (!sc) return;
    const lockedIds = new Set(lockedKey.split(',').filter(Boolean));
    for (const p of sc.S.pieces) {
      if (!p.group || p.group === 'stones') continue;
      if (lockedIds.has(p.group)) { p.pending = false; p.spring.reset(0); }
      else if (!sc.intro.active && p.spring.target === 0) { p.spring.reset(1); }
    }
    sc.S.invalidate(); sc.draw(); sc.kick();
  }, [lockedKey]);

  /* keep the canvas sharp when the width changes within one layout (prints rescale, nothing is rebuilt) */
  useEffect(() => {
    const sc = sceneRef.current; if (!sc) return;
    const dpr = sc.intro.active || sc.S.folding() ? 1 : Math.min(1.5, window.devicePixelRatio || 1);
    sc.S.resize(Math.max(280, width), dpr); sc.draw(); sc.kick();
  }, [width]);

  /* the highlighted ways: every route from the chosen (or hovered) place to the places it connects with */
  useEffect(() => {
    highlightRef.current = focusId
      ? { routes: connectionsOf(focusId).map(c => routeBetween(LY, c.from, c.to)).filter(r => r.length > 1), ring: nodeAt(LY, focusId) }
      : { routes: [], ring: null };
    const sc = sceneRef.current; if (sc) { sc.S.invalidate(); sc.draw(); sc.kick(); }
  }, [focusId, LY]);

  function arrive(id: DestId) {
    if (walkWatchdogRef.current) { window.clearTimeout(walkWatchdogRef.current); walkWatchdogRef.current = null; }
    const d = byIdRef.current[id];
    setWalking(false); setGamaAt(id); setGamaPos(gamaSpot(LY, id));
    setLine(d?.locked ? CLOSED : destMeta(id).gama);
    const sc = sceneRef.current;
    if (sc) {
      sc.walk = null;
      const [x, z] = gamaSpot(LY, id);
      Object.assign(sc.gama, { x, z, want: 'front', view: 'front' });
      if (!calmRef.current && !d?.locked) { sc.S.pop(id); sc.S.pop('stones', { depth: 0.12 }); }
      sc.draw(); sc.kick();
    }
  }
  const byIdRef = useRef(byId); byIdRef.current = byId;

  const prefetchDest = useCallback((id: DestId) => {
    const dest = byIdRef.current[id];
    if (!dest || dest.locked) return;
    for (const k of dest.links) {
      if (k.action.kind === 'route') prefetchRoute(k.action.route);
    }
  }, []);

  const skipWalk = useCallback(() => {
    const target = sel ?? gamaAt;
    arrive(target);
  }, [sel, gamaAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = useCallback((id: DestId) => {
    setSel(id);
    prefetchDest(id);
    if (walkWatchdogRef.current) { window.clearTimeout(walkWatchdogRef.current); walkWatchdogRef.current = null; }
    const sc = sceneRef.current;
    if (id === gamaAt && !walking) { arrive(id); return; }
    const route = routeBetween(LY, gamaAt, id);
    if (!sc || calmRef.current || route.length < 2) {
      if (sc) { const [x, z] = gamaSpot(LY, id); Object.assign(sc.gama, { x, z, face: 1, want: 'front', view: 'front' }); sc.draw(); sc.kick(); }
      arrive(id); return;
    }
    const pts: Pt[] = [[sc.gama.x, sc.gama.z], ...route, gamaSpot(LY, id)];
    sc.walk = { pts, i: 0, to: id, done: 0, total: pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - (pts[i - 1] as Pt)[0], p[1] - (pts[i - 1] as Pt)[1]) : 0), 0) };
    setWalking(true); setLine({ en: '', ja: '' });
    sc.kick();
    /* Watchdog: Gama-chan can NEVER stay stuck walking if RAF is paused/backgrounded */
    walkWatchdogRef.current = window.setTimeout(() => { arrive(id); }, 2200);
    if (layoutName === 'tall') window.setTimeout(() => { try { panelRef.current?.scrollIntoView({ behavior: calmRef.current ? 'auto' : 'smooth', block: 'nearest' }); } catch { /* ignore */ } }, 60);
  }, [LY, gamaAt, walking, layoutName, prefetchDest]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: React.KeyboardEvent, id: DestId) => {
    const i = DEST_IDS.indexOf(id); let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % DEST_IDS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + DEST_IDS.length) % DEST_IDS.length;
    else if (e.key === 'Escape') { setSel(null); setLine(HELLO); return; }
    if (n < 0) return;
    e.preventDefault(); btnRefs.current[DEST_IDS[n] as DestId]?.focus();
  };

  const run = (a: GatewayAction) => {
    /* Deduplicate rapid double-taps while keeping navigation instantaneous */
    const now = performance.now();
    if (now - navGuardRef.current < 300) return;
    navGuardRef.current = now;
    if (walkWatchdogRef.current) { window.clearTimeout(walkWatchdogRef.current); walkWatchdogRef.current = null; }
    if (sceneRef.current) sceneRef.current.walk = null;
    setWalking(false);
    if (a.kind === 'route') { go(a.route); return; }
    if (a.kind === 'funzone') { requestFunZone(); go(''); return; }
    if (a.which === 'day') void openTsunagiDay(); else void openTsunagiPlanet();
  };

  /* tap the river: flowing water on / off (with a small ink ripple where the finger touched) */
  const frameFrac = (e: React.PointerEvent): Pt | null => {
    const r = canvasRef.current?.getBoundingClientRect(); if (!r || !r.width) return null;
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const onMapTap = (e: React.PointerEvent) => {
    if (sceneRef.current?.intro.active || introPhase !== 'done') {
      sceneRef.current?.skipIntro();
      setIntroSkipped(true);
      setIntroPhase('done');
      return;
    }
    const f = frameFrac(e); if (!f || !tapOnRiver(LY, f[0], f[1])) return;
    soundRef.current?.toggleRiver();
    const sc = sceneRef.current; if (sc) { const [x, z] = worldAt(LY, f[0], f[1]); sc.taps.push({ x, z, t: sc.S.t }); sc.kick(); }
  };
  const onMapMove = (e: React.PointerEvent) => {
    const f = frameFrac(e); if (!f || !canvasRef.current) return;
    canvasRef.current.style.cursor = introPhase !== 'done' || tapOnRiver(LY, f[0], f[1]) ? 'pointer' : '';
  };

  /* Any tap or key press during the intro skips straight to the finished standing world with signs & bubble shown */
  const onRootClickCapture = (e: React.MouseEvent) => {
    if (!ready || introPhase === 'done') return;
    const wasWorld = introPhase === 'world';
    sceneRef.current?.skipIntro();
    setIntroSkipped(true);
    setIntroPhase('done');
    if (wasWorld) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onRootKeyCapture = (e: React.KeyboardEvent) => {
    if (!ready || introPhase === 'done') return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      const wasWorld = introPhase === 'world';
      sceneRef.current?.skipIntro();
      setIntroSkipped(true);
      setIntroPhase('done');
      if (wasWorld) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  };

  const D = sel ? byId[sel] : null;
  const bubbleAt = fracOf(LY, gamaPos[0], 3.3, gamaPos[1]);
  const bubbleSide = bubbleAt[0] < 0.22 ? ' is-left' : bubbleAt[0] > 0.78 ? ' is-right' : '';
  /* signs, then the bubble: each slides along its post (or lifts on a longer one) until it covers nothing placed
     before it; the post's foot never leaves its building, and Gama-chan's tail never leaves him */
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const placeLabels = useRef(() => {});
  placeLabels.current = () => {
    const map = canvasRef.current?.parentElement; if (!map) return;
    const m = map.getBoundingClientRect(); if (!m.width) return;
    const placeSigns = (placed: Box[]) => {
      for (const id of DEST_IDS) {
        const e = btnRefs.current[id]; if (!e) continue;
        e.style.removeProperty('--wg-sx'); e.style.removeProperty('--wg-post'); e.style.removeProperty('--wg-sy');
        const [fx, fy] = signAnchor(LY, id), ax = fx * m.width, ay = fy * m.height, w = e.offsetWidth, h = e.offsetHeight;
        const at = clearSpot(ax, ay, w, h, m.width, placed, 0.5, 0, [0, 8, 16, 26, 38, 50]) ?? { p: 0.5, dy: 0 };
        if (at.p !== 0.5 || at.dy) { e.style.setProperty('--wg-sx', `${-at.p * 100}%`); e.style.setProperty('--wg-post', `${at.p * 100}%`); e.style.setProperty('--wg-sy', `${at.dy}px`); }
        placed.push({ l: ax - at.p * w, r: ax - at.p * w + w, t: ay - at.dy - h, b: ay - at.dy });
      }
      return placed;
    };
    const signs = placeSigns([]);
    const b = bubbleRef.current; if (!b) return;
    for (const k of ['--wg-bx', '--wg-tail', '--wg-by', '--wg-ty']) b.style.removeProperty(k);
    delete b.dataset['below'];
    const ax = bubbleAt[0] * m.width, ay = bubbleAt[1] * m.height, w = b.offsetWidth, h = b.offsetHeight;
    const def = bubbleSide ? (bubbleSide === ' is-left' ? 0.12 : 0.88) : 0.5;
    const set = (p: number) => { b.style.setProperty('--wg-bx', `${-p * 100}%`); b.style.setProperty('--wg-tail', `${p * 100}%`); };
    const up = clearSpot(ax, ay, w, h, m.width, signs, def, 6, [0, 8, 16, 26, 40]);
    if (up) { set(up.p); b.style.setProperty('--wg-by', `${up.dy}px`); return; }
    if (!overlapsAny({ l: ax - def * w, r: ax - def * w + w, t: ay - h - 6, b: ay }, signs)) return;
    /* nowhere free above him (he stands right under a sign): hang the bubble below his feet, tail up */
    const foot = fracOf(LY, gamaPos[0], 0, gamaPos[1])[1] * m.height + 8;
    for (const q of [def, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9]) {
      const l = ax - q * w, box = { l, r: l + w, t: foot, b: foot + h + 6 };
      if (l >= 2 && box.r <= m.width - 2 && box.b <= m.height - 2 && !overlapsAny(box, signs)) {
        set(q); b.dataset['below'] = '1'; b.style.setProperty('--wg-ty', `${foot - ay + 6}px`); return;
      }
    }
  };
  useLayoutEffect(() => { placeLabels.current(); });
  useEffect(() => {                                                      // again whenever the map, a sign or the bubble changes size (fonts, resize)
    const map = canvasRef.current?.parentElement;
    if (!map || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => placeLabels.current());
    [map, ...map.querySelectorAll('.wg-sign, .wg-bubble')].forEach(e => ro.observe(e));
    return () => ro.disconnect();
  }, [ready, introPhase, line.en, walking, layoutName]);
  const S_ = sound;
  const wordsHidden = introPhase === 'world';

  return (
    <section
      ref={rootRef}
      className={`wg-root wg-${layoutName}${projector ? ' wg-projector' : ''}${dark ? ' wg-dusk' : ''}${focusId ? ' has-focus' : ''}`}
      data-testid="world-gateway" data-layout={layoutName} data-ready={ready ? '1' : '0'} data-intro={introPhase} data-intro-animated={introAnimated ? '1' : '0'} data-intro-skipped={introSkipped ? '1' : '0'} data-asset-error={assetError ? '1' : '0'} aria-labelledby="wg-title" aria-busy={!ready && !assetError}
      onClickCapture={onRootClickCapture} onKeyDownCapture={onRootKeyCapture}
    >
      {/* Papercraft closed-book loading scene: conceals the entire Gateway (exact final dimensions, zero layout shift)
          until Tsunagi is decoded, every card is printed, all signboards are mounted, and the first frame is painted. */}
      {!ready && (
        <div className="wg-loading" role="status" data-testid="wg-loading" data-state={assetError ? 'error' : 'loading'}>
          <div className="wg-loading-book" aria-hidden="true">
            <span className="wg-loading-cover"><span className="wg-loading-peaks" /><span className="wg-loading-river" /></span>
          </div>
          {!assetError ? (
            <p className="wg-loading-text"><Bil t={{ en: 'Opening the pop-up book…', ja: 'しかけ絵本をひらいています…' }} /></p>
          ) : (
            <div className="wg-loading-error" data-testid="wg-asset-error">
              <p className="wg-loading-text"><Bil t={{ en: 'Could not load the map illustration.', ja: '地図のイラストを読み込めませんでした。' }} /></p>
              <button type="button" className="u-btn wg-retry" data-testid="wg-retry" onClick={() => setRetryTick(t => t + 1)}>
                🔄 <Bil t={{ en: 'Try again', ja: 'もう一度ためす' }} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="wg-scene" data-testid="wg-scene" aria-hidden={!ready}>
        <header className="wg-head">
          <p className="wg-eyebrow"><span lang="en">🗺️ Tsukuba English World</span> <span lang="ja">つくばイングリッシュ・ワールド</span></p>
          <h2 id="wg-title" className="wg-title"><span lang="en">Where shall we explore?</span> <span lang="ja" className="wg-ja">どこをたんけんする？</span></h2>
          <p className="wg-lead"><Bil t={{ en: 'A pop-up map of every place in Tsukuba English. Follow the river and the paths to see how they connect, then step inside.', ja: '川と小道をたどって、つながりを見てみよう。' }} /></p>
        </header>

        <div className="wg-book">
          <div className={'wg-map' + (noCanvas ? ' is-plain' : '')} style={{ aspectRatio: `1 / ${LY.aspect}` }}>
            <canvas ref={canvasRef} className="wg-canvas" aria-hidden="true" onPointerUp={onMapTap} onPointerMove={onMapMove} />

            <div className="wg-hits" role="group" aria-label="Places in the Tsukuba English World" aria-hidden={wordsHidden}>
              {DEST_IDS.map((id, idx) => {
                const d = byId[id]; const [fx, fy] = signAnchor(LY, id);
                return (
                  <button
                    key={id} type="button" ref={el => { btnRefs.current[id] = el; }}
                    tabIndex={wordsHidden ? -1 : 0}
                    className={`wg-sign wg-sign-${id}${d.locked ? ' is-locked' : ''}${sel === id ? ' is-sel' : ''}`}
                    style={{ left: pct(fx), top: pct(fy), ['--wg-sign-i' as any]: idx }}
                    aria-pressed={sel === id} aria-controls="wg-board"
                    aria-label={`${d.en} (${d.ja})${d.locked ? ': not open yet, your teacher can open it' : ''}`}
                    data-testid={'wg-isle-' + id}
                    onClick={() => choose(id)} onKeyDown={e => onKey(e, id)}
                    onPointerEnter={() => { setHover(id); prefetchDest(id); }} onPointerLeave={() => setHover(null)} onFocus={() => { setHover(id); prefetchDest(id); }} onBlur={() => setHover(null)}
                  >
                    <span className="wg-sign-board" aria-hidden="true">
                      <span className="wg-sign-em">{d.locked ? '🔒' : d.emoji}</span>
                      <span className="wg-sign-txt"><b lang="en">{d.en}</b><span lang="ja">{d.ja}</span></span>
                    </span>
                  </button>
                );
              })}
            </div>

            {line.en && !walking && (
              <div ref={bubbleRef} className={'wg-bubble' + bubbleSide} style={{ left: pct(bubbleAt[0]), top: pct(bubbleAt[1]) }} data-testid="wg-gama" data-at={gamaAt} aria-hidden={wordsHidden}>
                <span className="wg-bubble-who" aria-hidden="true">🐸</span> <span role="status" aria-live="polite"><Bil t={line} /></span>
              </div>
            )}
            {(walking || !line.en) && <span className="wg-sr" data-testid="wg-gama" data-at={gamaAt} data-walking={walking ? '1' : '0'} />}
          </div>

          {/* the paper sound panel: river and music on their own switches, one volume, one mute */}
          {soundOk && (
            <div className="wg-sound" role="group" aria-label="Sound" data-testid="wg-sound" aria-hidden={wordsHidden}>
              <button type="button" tabIndex={wordsHidden ? -1 : 0} className={'wg-snd' + (S_.river ? ' is-on' : '')} aria-pressed={S_.river} data-testid="wg-snd-river" onClick={() => soundRef.current?.toggleRiver()}>
                <span aria-hidden="true">🌊</span> <Bil t={{ en: 'River', ja: '川の音' }} />
              </button>
              <button type="button" tabIndex={wordsHidden ? -1 : 0} className={'wg-snd' + (S_.music ? ' is-on' : '')} aria-pressed={S_.music} data-testid="wg-snd-music" onClick={() => soundRef.current?.toggleMusic()}>
                <span aria-hidden="true">🎐</span> <Bil t={{ en: 'Koto music', ja: '琴の音楽' }} />
              </button>
              <label className="wg-vol">
                <span className="wg-sr">Volume</span><span aria-hidden="true">🔉</span>
                <input type="range" tabIndex={wordsHidden ? -1 : 0} min={0} max={100} step={5} value={Math.round(S_.volume * 100)} data-testid="wg-snd-volume"
                  onChange={e => soundRef.current?.setVolume(Number(e.target.value) / 100)} aria-label="Volume" />
              </label>
              <button type="button" tabIndex={wordsHidden ? -1 : 0} className={'wg-snd wg-mute' + (S_.muted ? ' is-on' : '')} aria-pressed={S_.muted} data-testid="wg-snd-mute" onClick={() => soundRef.current?.setMuted(!S_.muted)}>
                <span aria-hidden="true">{S_.muted ? '🔇' : '🔈'}</span> <Bil t={{ en: 'Mute all', ja: 'ぜんぶ消す' }} />
              </button>
              <span className="wg-snd-hint" aria-hidden="true"><Bil t={{ en: 'Tip: tap the river to hear it.', ja: '川をタップすると音がするよ。' }} /></span>
            </div>
          )}
        </div>

        {studentsSeeMist && (
          <p className="wg-teachernote" data-testid="wg-teacher-note">🔒 <Bil t={{ en: 'Students cannot open Learning Rivers, the Discovery Hut or the Explorer’s Lookout yet. Open them on the Teacher page → 🌌 Tsukuba Learning Universe.', ja: '生徒はまだ3つの場所を開けません。先生ページの 🌌 で開けられます。' }} /></p>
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
                <span className="wg-board-em" aria-hidden="true">{D.locked ? '🔒' : D.emoji}</span>
                <div>
                  <h3 className="wg-board-title"><span lang="en">{D.en}</span> <span lang="ja" className="wg-ja">{D.ja}</span></h3>
                  <p className="wg-board-tag"><Bil t={D.tagline} /></p>
                </div>
                {walking && (
                  <button type="button" className="u-btn wg-skip" data-testid="wg-skip-walk" onClick={skipWalk}>
                    ⏩ <span lang="en">Skip walk</span>
                  </button>
                )}
                <button type="button" className="u-btn wg-close" onClick={() => { setSel(null); setLine(HELLO); btnRefs.current[D.id]?.focus(); }} aria-label="Close the signboard">✕</button>
              </div>
              {D.locked && D.lockNote && <p className="wg-mistnote" data-testid="wg-mist-note">🔒 <Bil t={D.lockNote} /></p>}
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
                          <button type="button" className="wg-conn-go" onClick={() => { choose(other); btnRefs.current[other]?.focus(); }}>{o.locked ? '🔒' : o.emoji} {o.en}</button>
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
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------------------------------- per-frame drawing */
/**
 * Gama-chan walks his route: he eases in from a standstill and eases out before he stops (never a sudden slide), his
 * stride follows the distance actually walked (so his feet never moonwalk), and the side of him you see follows the way
 * he goes (back when he walks away, front toward you, side across, mirrored for left).
 */
export type Box = { l: number; t: number; r: number; b: number };
export const overlapsAny = (m: Box, boxes: Box[]) => boxes.some(s => m.l < s.r && s.l < m.r && m.t < s.b && s.t < m.b);
/** where to put a label (a signboard or the speech bubble) that stands on a post or tail at (ax, ay), so it covers
 *  none of the boxes already placed and stays inside the map: p = where along its width the post sits (0..1),
 *  dy = how far it lifts on a longer post (px). null keeps the default. Small moves first: slides, then lifts. */
export function clearSpot(ax: number, ay: number, w: number, h: number, mapW: number, boxes: Box[], def = 0.5, gap = 0,
  lifts: number[] = [0, 8, 16, 26]): { p: number; dy: number } | null {
  const box = (p: number, dy: number): Box => { const l = ax - p * w; return { l, r: l + w, t: ay - dy - h - gap, b: ay - dy }; };
  const hits = (p: number, dy: number) => overlapsAny(box(p, dy), boxes);
  const fits = (p: number, dy: number) => { const m = box(p, dy); return m.l >= 2 && m.r <= mapW - 2 && m.t >= 2; };
  if (!hits(def, 0)) return null;
  for (const dy of lifts) for (const p of [def, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9]) if (fits(p, dy) && !hits(p, dy)) return { p, dy };
  return null;
}

export function stepWalk(sc: Pick<Scene, 'gama' | 'walk'>, dt: number, done: (id: DestId) => void) {
  const g = sc.gama, w = sc.walk;
  if (!w) { g.gait += (0 - g.gait) * (1 - Math.exp(-dt * 8)); return; }
  const ease = Math.max(0.28, Math.min(1, (w.done + 0.35) / 1.6, (w.total - w.done + 0.25) / 1.4));
  let left = WALK_SPEED * ease * dt;
  while (left > 0 && w.i < w.pts.length - 1) {
    const [tx, tz] = w.pts[w.i + 1] as Pt, dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz);
    if (d > 1e-6) { g.want = gamaViewFor(dx, dz); if (Math.abs(dx) > 0.05) g.face = dx > 0 ? 1 : -1; }
    if (d <= left) { g.x = tx; g.z = tz; left -= d; g.walked += d; w.done += d; w.i++; continue; }
    g.x += dx / d * left; g.z += dz / d * left; g.walked += left; w.done += left;
    left = 0;
  }
  g.gait += (ease - g.gait) * (1 - Math.exp(-dt * 8));
  if (w.i >= w.pts.length - 1) { sc.walk = null; done(w.to); }
}

/* 25 Nov 2026: Intro footpath route & happy frog-hop / Tsunagi-bounce dance between world pop-up and signboard reveal */
export type IntroRoute = { pts: Pt[]; cum: number[]; total: number };
export function buildIntroRoute(L: WorldLayout): IntroRoute {
  const seg = pathLines(L).find(p => (p.a === 'home' && p.b === 'x0') || (p.a === 'x0' && p.b === 'home'));
  const base = seg ? (seg.a === 'x0' ? seg.pts : [...seg.pts].reverse()) : [nodeAt(L, 'x0'), nodeAt(L, 'home')];
  const pts: Pt[] = [...base, gamaSpot(L, 'home')];
  const cum: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as Pt, b = pts[i] as Pt;
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
    cum.push(total);
  }
  return { pts, cum, total: Math.max(0.01, total) };
}

function sampleIntroRoute(r: IntroRoute, dist: number): { x: number; z: number; dx: number; dz: number } {
  const d = Math.max(0, Math.min(r.total, dist));
  let i = 0;
  while (i < r.cum.length - 2 && (r.cum[i + 1] ?? 0) < d) i++;
  const a = r.pts[i] as Pt, b = r.pts[Math.min(r.pts.length - 1, i + 1)] as Pt;
  const c0 = r.cum[i] ?? 0, c1 = r.cum[i + 1] ?? c0;
  const f = c1 > c0 ? (d - c0) / (c1 - c0) : 0;
  return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, dx: b[0] - a[0], dz: b[1] - a[1] };
}

export function stepIntroDance(sc: Pick<Scene, 'gama' | 'tsunagi'>, route: IntroRoute, tsuBase: Pt, introT: number): void {
  const g = sc.gama, tsu = sc.tsunagi;
  if (introT < INTRO_DANCE_START) {
    const s = sampleIntroRoute(route, 0);
    g.x = s.x; g.z = s.z; g.hopY = 0; g.gait = 0;
    if (Math.hypot(s.dx, s.dz) > 1e-6) {
      g.want = gamaViewFor(s.dx, s.dz);
      g.view = g.want;
      if (Math.abs(s.dx) > 0.05) g.face = s.dx > 0 ? 1 : -1;
    }
    if (tsu) { tsu.x = tsuBase[0]; tsu.z = tsuBase[1]; tsu.y = 0; tsu.yaw = 0.1; tsu.cy = Math.cos(0.1); }
    return;
  }
  if (introT < INTRO_TOGETHER_START) {
    const u = Math.max(0, Math.min(1, (introT - INTRO_DANCE_START) / (INTRO_TOGETHER_START - INTRO_DANCE_START)));
    // Gama-chan: 6 springy frog hops from the river stepping stones along the footpath to Home
    const hops = 6, hp = u * hops, hIdx = Math.min(hops - 1, Math.floor(hp)), hf = hp - hIdx;
    const uHop = (hIdx + 0.5 - 0.5 * Math.cos(hf * Math.PI)) / hops;
    const s = sampleIntroRoute(route, uHop * route.total);
    g.x = s.x; g.z = s.z;
    g.hopY = Math.sin(hf * Math.PI) * 0.72;
    g.walked = uHop * route.total;
    g.gait = 1;
    if (Math.hypot(s.dx, s.dz) > 1e-6) {
      g.want = gamaViewFor(s.dx, s.dz);
      if (Math.abs(s.dx) > 0.05) g.face = s.dx > 0 ? 1 : -1;
    }
    // Tsunagi: 5 happy skips & bounces beside her thatched farmhouse
    if (tsu) {
      const tp = u * 5, tf = tp - Math.floor(tp);
      tsu.x = tsuBase[0] + Math.sin(u * Math.PI * 2) * 0.52;
      tsu.z = tsuBase[1];
      tsu.y = Math.sin(tf * Math.PI) * 0.62;
      tsu.yaw = 0.1 + Math.sin(u * Math.PI * 4) * 0.14;
      tsu.cy = Math.cos(tsu.yaw);
    }
    return;
  }
  if (introT < INTRO_WORDS_START) {
    // Two synchronized happy hops together at Home Village facing the viewer!
    const v = Math.max(0, Math.min(1, (introT - INTRO_TOGETHER_START) / (INTRO_WORDS_START - INTRO_TOGETHER_START)));
    const hp = v * 2, hf = hp - Math.min(1, Math.floor(hp));
    const syncY = Math.sin(hf * Math.PI) * 0.76 * (1 - 0.18 * v);
    const endPt = route.pts[route.pts.length - 1] as Pt;
    g.x = endPt[0]; g.z = endPt[1]; g.hopY = syncY;
    g.want = 'front'; g.view = 'front'; g.face = 1; g.gait = 0.45; g.walked += 0.04;
    if (tsu) {
      tsu.x = tsuBase[0]; tsu.z = tsuBase[1]; tsu.y = syncY;
      tsu.yaw = 0.1; tsu.cy = Math.cos(0.1);
    }
    return;
  }
  const endPt = route.pts[route.pts.length - 1] as Pt;
  g.x = endPt[0]; g.z = endPt[1]; g.hopY = 0; g.gait = 0; g.want = 'front'; g.view = 'front'; g.face = 1;
  if (tsu) { tsu.x = tsuBase[0]; tsu.z = tsuBase[1]; tsu.y = 0; tsu.yaw = 0.1; tsu.cy = Math.cos(0.1); }
}

/** the live layer: cream ripple slivers drifting down the river (drawn over the cached world, ~30 fps) */
function drawRipples(S: any, g: CanvasRenderingContext2D, t: number, LY: any) {
  const P = (x: number, z: number) => S.proj(x, 0.02, z);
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

/**
 * Birds: now and then (one flock about every 14 s, for ~6 s) two or three paper swallows cross the sky above the
 * fields, flapping by one crease (never a scale), with a faint shadow far below them on the page. Pure function of t:
 * cheap, deterministic, nothing kept between frames.
 */
export function birdFlock(t: number, LY: { across: number }): { x: number; y: number; z: number; flap: number; dir: number }[] {
  const period = 14, cycle = Math.floor(t / period), u = (t - cycle * period) / 6;   // 6 s of flight in each 14 s
  if (u < 0 || u > 1) return [];
  const r = (n: number) => { const s = Math.sin(cycle * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); };
  const dir = r(1) < 0.5 ? 1 : -1, half = LY.across * 0.62, zBase = -6 - r(2) * 10, n = 2 + Math.floor(r(3) * 2);
  return Array.from({ length: n }, (_, i) => ({
    x: dir * (-half + u * 2 * half) - dir * i * 1.4,
    y: 7 + r(4 + i) * 2.2 + Math.sin(u * 6 + i) * 0.3,
    z: zBase + i * 0.9,
    flap: Math.sin(t * 9 + i * 1.7),
    dir,
  }));
}
function drawBirds(S: any, g: CanvasRenderingContext2D, t: number, LY: any) {
  const unit = S.canvas.width / S.view.across;
  for (const b of birdFlock(t, LY)) {
    const [gx, gy, gk] = S.proj(b.x + 1.2, 0, b.z + 2.6);                 // the shadow on the page (light from the upper left)
    g.fillStyle = 'rgba(94,44,16,0.12)'; g.beginPath(); g.ellipse(gx, gy, unit * gk * 0.5, unit * gk * 0.16, 0, 0, 7); g.fill();
    const [sx, sy, k] = S.proj(b.x, b.y, b.z), s = unit * k * 0.55, wing = 0.55 + 0.45 * b.flap;
    g.save(); g.translate(sx, sy); g.scale(b.dir, 1);
    g.fillStyle = '#3a3346'; g.strokeStyle = '#1f1a26'; g.lineWidth = Math.max(1, s * 0.06); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-s * 0.9, -s * wing * 0.7); g.quadraticCurveTo(-s * 0.35, -s * 0.05, 0, 0); g.quadraticCurveTo(s * 0.35, -s * 0.05, s * 0.9, -s * wing * 0.7);
    g.quadraticCurveTo(s * 0.4, s * 0.08, 0, s * 0.22); g.quadraticCurveTo(-s * 0.4, s * 0.08, -s * 0.9, -s * wing * 0.7); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f6ecd4'; g.beginPath(); g.ellipse(s * 0.12, s * 0.1, s * 0.16, s * 0.08, 0, 0, 7); g.fill();   // pale breast
    g.restore();
  }
}

/** a little ink ripple where the river was tapped (0.9 s) */
function drawTaps(S: any, g: CanvasRenderingContext2D, t: number, sc: Pick<Scene, 'taps'>) {
  sc.taps = sc.taps.filter((p) => t - p.t < 0.9);
  const unit = S.canvas.width / S.view.across;
  for (const p of sc.taps) {
    const a = (t - p.t) / 0.9, [sx, sy, k] = S.proj(p.x, 0.02, p.z);
    g.strokeStyle = `rgba(246,238,216,${0.85 * (1 - a)})`; g.lineWidth = Math.max(1.5, unit * k * 0.1);
    for (const ring of [1, 0.6]) { g.beginPath(); g.ellipse(sx, sy, unit * k * (0.4 + 1.4 * a) * ring, unit * k * (0.25 + 0.9 * a) * ring * 0.64, 0, 0, 7); g.stroke(); }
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

/** at dusk the lanterns glow: a soft warm pool added over their panes ('lighter', cached once on a 64x64 sprite) */
let glowSprite: HTMLCanvasElement | null = null;
function getGlowSprite(): HTMLCanvasElement {
  if (glowSprite) return glowSprite;
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d');
  if (x) {
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,196,90,0.45)'); gr.addColorStop(1, 'rgba(255,196,90,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  }
  glowSprite = c;
  return c;
}
function drawGlow(S: any, g: CanvasRenderingContext2D, lanterns: number[][]) {
  const spr = getGlowSprite();
  g.globalCompositeOperation = 'lighter';
  const unit = S.canvas.width / S.view.across;
  for (const [x, y, z] of lanterns) {
    const [sx, sy, k] = S.proj(x, y, z), r = unit * k * 1.1;
    g.drawImage(spr, sx - r, sy - r, 2 * r, 2 * r);
  }
  g.globalCompositeOperation = 'source-over';
}

export default WorldGateway;
