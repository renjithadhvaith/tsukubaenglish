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
  LAYOUTS, fallsZ, fracOf, gamaSpot, gamaViewFor, landmarkAt, layoutFor, nodeAt, pathLines, riverLine, routeBetween, signAnchor, worldAt,
  type LayoutName, type Pt, type WorldLayout,
} from './worldLayout';
import { GatewaySound, type SoundState } from './gatewaySound';
import {
  activeMoverCount, canTapVillageSpot, createVillageLife, drawVillageLife,
  resetVillageLife, stepVillageLife, tapVillageWorld, tsunagiTapPoseState,
  type TapOutcome, type VillageLifeState,
} from './villageLife';
import './worldGateway.css';

const KIND: Record<'river' | 'path', { icon: string; t: Bi }> = {
  river: { icon: '〰️', t: { en: 'River', ja: '川' } },
  path: { icon: '👣', t: { en: 'Footpath', ja: '小道' } },
};
const CLOSED: Bi = { en: 'Not open yet. Ask your teacher!', ja: 'まだしまっているよ。先生にきいてね！' };
const WALK_SPEED = 6.5;   // world units per second along the paths (at full stride)

/* 25 Nov 2026: Four seasons (spring → summer → autumn → winter → spring…) + pop-up intro on every open & tab return */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonMode = 'auto' | Season;
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_STORAGE_KEY = 'unitarcade.gatewaySeason';
export const SEASON_MODE_KEY = 'unitarcade.gatewaySeasonMode';

export const SEASON_META: Record<Season, { emoji: string; t: Bi; hello: Bi }> = {
  spring: { emoji: '🌸', t: { en: 'Spring', ja: '春' }, hello: { en: "It's spring! Where shall we go?", ja: '春だね！どこへ行こうか？' } },
  summer: { emoji: '☀️', t: { en: 'Summer', ja: '夏' }, hello: { en: "It's summer! Where shall we go?", ja: '夏だね！どこへ行こうか？' } },
  autumn: { emoji: '🍁', t: { en: 'Autumn', ja: '秋' }, hello: { en: "It's autumn! Where shall we go?", ja: '秋だね！どこへ行こうか？' } },
  winter: { emoji: '⛄', t: { en: 'Winter', ja: '冬' }, hello: { en: "It's winter! Where shall we go?", ja: '冬だね！どこへ行こうか？' } },
};

export function isSeason(v: unknown): v is Season {
  return typeof v === 'string' && (SEASONS as readonly string[]).includes(v);
}

/** Real meteorological season for `d` in Japan (Asia/Tokyo: Mar–May spring, Jun–Aug summer, Sep–Nov autumn, Dec–Feb winter). */
export function seasonForDate(d: Date = new Date()): Season {
  let month = d.getMonth() + 1;
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', month: 'numeric' }).formatToParts(d);
    const mp = parts.find(p => p.type === 'month')?.value;
    if (mp) month = Number(mp);
  } catch { /* fallback to local month */ }
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

/** Pick today's Japan season on the very first visit ever, then cycle spring → summer → autumn → winter on every subsequent intro. */
export function advanceSeason(now: Date = new Date()): Season {
  let next: Season;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SEASON_STORAGE_KEY) : null;
    if (isSeason(raw)) {
      next = SEASONS[(SEASONS.indexOf(raw) + 1) % SEASONS.length] as Season;
    } else {
      next = seasonForDate(now);
    }
    if (typeof localStorage !== 'undefined') localStorage.setItem(SEASON_STORAGE_KEY, next);
  } catch {
    next = seasonForDate(now);
  }
  return next;
}

function readSeasonMode(): SeasonMode {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SEASON_MODE_KEY) : null;
    if (raw === 'auto' || isSeason(raw)) return raw;
  } catch { /* ignore */ }
  return 'auto';
}

export const INTRO_DANCE_START = 2.15;     // s: mountains → river/paddies → buildings → trees → props finish popping up
export const INTRO_TOGETHER_START = 3.80;  // s: Gama-chan reaches Home along the footpath; synchronized hops begin
export const INTRO_WORDS_START = 4.35;     // s: hops land; title, signboards (one by one) & greeting bubble appear
export const INTRO_TOTAL = 5.25;           // s: full intro settled
export type IntroPhase = 'world' | 'words' | 'done';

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
type Walk = { pts: Pt[]; i: number; to: DestId; done: number; total: number; t: number; T: number };
type IntroState = { active: boolean; phase: IntroPhase; t: number };
type Scene = {
  S: Stage; gama: any; tsunagi: any; lanterns: number[][]; walk: Walk | null; life: VillageLifeState;
  intro: IntroState; skipIntro: () => void; playIntro: () => void; foldFlat: () => void;
  tapAt: (fx: number, fy: number) => TapOutcome | null; canTapAt: (fx: number, fy: number) => boolean;
  kick: () => void; draw: () => void; taps: { x: number; z: number; t: number }[]; dead: boolean;
};

/** scratch layer for the masked river water (one per page) */
let waterCv: HTMLCanvasElement | null = null;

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

  /* ⛶ 26 Nov 2026: full screen. The browser's full screen where it exists (tablets, laptops, the classroom TV);
     iPhones have no full screen for a page part, so there the map fills the window instead. Esc or ✕ closes it. */
  const fsRef = useRef<HTMLDivElement | null>(null);
  const [fs, setFs] = useState<'off' | 'real' | 'fake'>('off');
  useEffect(() => {
    const onChange = () => { const d: any = document; if (!(d.fullscreenElement || d.webkitFullscreenElement)) setFs(f => (f === 'real' ? 'off' : f)); };
    document.addEventListener('fullscreenchange', onChange); document.addEventListener('webkitfullscreenchange', onChange as any);
    return () => { document.removeEventListener('fullscreenchange', onChange); document.removeEventListener('webkitfullscreenchange', onChange as any); };
  }, []);
  useEffect(() => {
    if (fs !== 'fake') return undefined;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setFs('off'); };
    window.addEventListener('keydown', k); document.documentElement.classList.add('wg-fs-lock');
    return () => { window.removeEventListener('keydown', k); document.documentElement.classList.remove('wg-fs-lock'); };
  }, [fs]);
  const toggleFs = () => {
    const el: any = fsRef.current, d: any = document;
    if (fs === 'real') { try { (d.exitFullscreen || d.webkitExitFullscreen)?.call(d); } catch { /* ignore */ } setFs('off'); return; }
    if (fs === 'fake') { setFs('off'); return; }
    const req = el && (el.requestFullscreen || el.webkitRequestFullscreen);
    if (req) {
      try { const p = req.call(el); setFs('real'); if (p && p.catch) p.catch(() => setFs('fake')); } catch { setFs('fake'); }
    } else setFs('fake');
  };

  /* ---------- season cycling & selection, Gama-chan */
  const initSeasonRef = useRef<{ season: Season; mode: SeasonMode } | null>(null);
  if (!initSeasonRef.current) {
    const mode = readSeasonMode();
    const initial = teacherView && mode !== 'auto' ? mode : advanceSeason();
    initSeasonRef.current = { season: initial, mode };
  }
  const [seasonMode, setSeasonMode] = useState<SeasonMode>(initSeasonRef.current.mode);
  const [season, setSeason] = useState<Season>(initSeasonRef.current.season);
  const seasonHello = SEASON_META[season].hello;

  const [sel, setSel] = useState<DestId | null>(null);
  /* 💬 26 Nov 2026: Gama-chan's bubble is quiet until he has something to say: tap him (it fades in, then away after
     ~8 s), or he talks about a place you chose. No flip pop. */
  const [talk, setTalk] = useState(false);
  const talkTimer = useRef<number | null>(null);
  const sayNow = (ms = 0) => { setTalk(true); if (talkTimer.current) window.clearTimeout(talkTimer.current); talkTimer.current = ms ? window.setTimeout(() => setTalk(false), ms) : null; };
  useEffect(() => () => { if (talkTimer.current) window.clearTimeout(talkTimer.current); }, []);
  const [hover, setHover] = useState<DestId | null>(null);
  const [gamaAt, setGamaAt] = useState<DestId>('home');
  const [line, setLine] = useState<Bi>(() => SEASON_META[initSeasonRef.current!.season].hello);
  const [walking, setWalking] = useState(false);
  const [gamaPos, setGamaPos] = useState<Pt>(() => gamaSpot(LY, 'home'));
  const [ready, setReady] = useState(false);
  const [assetError, setAssetError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [noCanvas, setNoCanvas] = useState(false);
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => (isCalmMotion() ? 'done' : 'world'));
  const [introSkipped, setIntroSkipped] = useState(false);
  const [introAnimated, setIntroAnimated] = useState(() => !isCalmMotion());
  const btnRefs = useRef<Partial<Record<DestId, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement | null>(null);
  const focusId = sel ?? hover;

  /* ---------- sound: made on the first tap that asks for it; nothing plays by itself */
  const soundRef = useRef<GatewaySound | null>(null);
  if (!soundRef.current && typeof window !== 'undefined') {
    soundRef.current = new GatewaySound();
    soundRef.current.setSeason(season);
  }
  const [sound, setSound] = useState<SoundState>(() => soundRef.current?.state ?? { river: false, music: false, volume: 0.6, muted: false, unlocked: false });
  useEffect(() => { const s = soundRef.current; if (!s) return undefined; const off = s.on(setSound); return () => { off(); s.dispose(); }; }, []);
  useEffect(() => { soundRef.current?.setSeason(season); }, [season]);
  const soundOk = !!soundRef.current?.supported;

  /* the live scene, kept outside React state (it is drawn every frame) */
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const tsunagiImgRef = useRef<HTMLImageElement | null>(null);
  const tsuAltImgsRef = useRef<Partial<Record<number, HTMLImageElement>>>({});
  const hasRevealedOnceRef = useRef(false);
  const playIntroNextRef = useRef(!isCalmMotion());
  const wasHiddenRef = useRef(false);
  const highlightRef = useRef<{ routes: Pt[][]; ring: Pt | null }>({ routes: [], ring: null });
  const calmRef = useRef(true);
  calmRef.current = calmNow;
  const teacherViewRef = useRef(teacherView); teacherViewRef.current = teacherView;
  const seasonModeRef = useRef(seasonMode); seasonModeRef.current = seasonMode;
  const seasonRef = useRef(season); seasonRef.current = season;
  const LYRef = useRef(LY); LYRef.current = LY;
  const gamaAtRef = useRef(gamaAt); gamaAtRef.current = gamaAt;
  const selRef = useRef(sel); selRef.current = sel;
  const walkingRef = useRef(walking); walkingRef.current = walking;

  useEffect(() => { setGamaPos(gamaSpot(LY, gamaAt)); }, [LY]); // eslint-disable-line react-hooks/exhaustive-deps

  const lockedKeyRef = useRef(lockedKey);
  lockedKeyRef.current = lockedKey;
  const walkWatchdogRef = useRef<number | null>(null);
  const navGuardRef = useRef<number>(0);

  /* Tab return: fold flat while the tab is hidden, then advance to the next season & replay the pop-up intro on return */
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVis = () => {
      if (document.hidden) {
        wasHiddenRef.current = true;
        if (walkWatchdogRef.current) { window.clearTimeout(walkWatchdogRef.current); walkWatchdogRef.current = null; }
        if (sceneRef.current) sceneRef.current.walk = null;
        setWalking(false);
        setSel(null);
        if (!calmRef.current) {
          sceneRef.current?.foldFlat();
          setIntroSkipped(false);
          setIntroPhase('world');
        }
        return;
      }
      if (!wasHiddenRef.current) return;
      wasHiddenRef.current = false;
      const mode = teacherViewRef.current ? seasonModeRef.current : 'auto';
      const nextSeason = mode !== 'auto' ? mode : advanceSeason();
      setSel(null);
      setWalking(false);
      setGamaAt('home');
      setGamaPos(gamaSpot(LYRef.current, 'home'));
      setLine(SEASON_META[nextSeason].hello);
      if (!calmRef.current) {
        playIntroNextRef.current = true;
        setIntroAnimated(true);
        setIntroSkipped(false);
        setIntroPhase('world');
        if (nextSeason !== seasonRef.current) {
          setSeason(nextSeason);
        } else {
          playIntroNextRef.current = false;
          sceneRef.current?.playIntro();
        }
      } else {
        playIntroNextRef.current = false;
        setIntroAnimated(false);
        setIntroPhase('done');
        if (nextSeason !== seasonRef.current) setSeason(nextSeason);
        else sceneRef.current?.skipIntro();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  /* Teacher-only season picker handler: switches season in-place without restarting the 5s intro or freezing the page */
  const chooseSeasonMode = useCallback((mode: SeasonMode) => {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(SEASON_MODE_KEY, mode); } catch { /* ignore */ }
    setSeasonMode(mode);
    if (mode !== 'auto') {
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(SEASON_STORAGE_KEY, mode); } catch { /* ignore */ }
      playIntroNextRef.current = false;
      setSeason(mode);
      if (!selRef.current && !walkingRef.current) {
        setLine(SEASON_META[mode].hello);
      }
    }
  }, []);

  /* ---------- build the paper world (when layout, light, season, or explicit retry changes; lock updates apply in-place!) */
  useEffect(() => {
    const cv = canvasRef.current; if (!cv) return undefined;
    let dead = false; let revealed = hasRevealedOnceRef.current; let raf = 0; let readyRaf = 0; let to = 0;
    const isInitialLoad = !hasRevealedOnceRef.current;
    if (isInitialLoad) setReady(false);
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
      const [{ createStage }, worldMod] = await Promise.all([import('./paper/stage2d'), import('./tsukubaWorld')]);
      if (dead) return;
      const { buildWorld, poseGama, PALETTE, TSUNAGI_POSE } = worldMod as any;
      const TSUNAGI_TAP_POSES = 'TSUNAGI_TAP_POSES' in (worldMod as any) ? (worldMod as any).TSUNAGI_TAP_POSES : [];
      const buildTsunagiPosePiece = 'buildTsunagiPosePiece' in (worldMod as any) ? (worldMod as any).buildTsunagiPosePiece : null;
      const mood = dark ? 'dusk' : 'day';
      const M = 'paletteFor' in (worldMod as any) && typeof (worldMod as any).paletteFor === 'function' ? (worldMod as any).paletteFor(season, mood) : PALETTE[mood];
      /* Cap sharp backing canvas at <= 1.0M pixels (< 4 MB RGBA) so school iPads & phones get crisp Retina lines
         while large viewports stay inside L3/tile cache with zero > 33 ms frames even at 4x CPU slowdown. */
      const sharpDprFor = (cssW: number) => {
        const maxByArea = Math.sqrt(2_400_000 / Math.max(1, cssW * cssW * LY.aspect));
        if (maxByArea < 1.12) return 1;
        return Math.min(2, window.devicePixelRatio || 1, maxByArea);
      };
      const sharpDpr = () => sharpDprFor(Math.max(280, rootRef.current?.clientWidth || width));
      const wantIntro = !calmRef.current && playIntroNextRef.current;
      playIntroNextRef.current = false;
      const initialDpr = 1;
      /* no tilt-shift blur (maxBlur 0): a sharp map that reads on a phone; build & fold at DPR 1 for 60 fps on school iPads,
         then sharpen to `sharpDpr()` across tiny background slices via `stepSharpUpgrade`! */
      const S = createStage({ canvas: cv, aspect: LY.aspect, cssW: Math.max(280, rootRef.current?.clientWidth || width), dpr: initialDpr,
        deferResize: !isInitialLoad,
        view: { across: LY.across, maxBlur: 0 }, ground: M.ground, shadow: M.shadow, grade: M.grade, kraft: '#c9a77c' } as any);
      if (!S) {
        setNoCanvas(true);
        setIntroPhase('done');
        hasRevealedOnceRef.current = true;
        if (!dead && !revealed) { revealed = true; setReady(true); }
        return;
      }

      /* Wait for Tsunagi's illustration to load AND decode (cached across in-place season/theme rebuilds). */
      let tsunagi: HTMLImageElement;
      if (tsunagiImgRef.current) {
        tsunagi = tsunagiImgRef.current;
      } else {
        try {
          tsunagi = await loadImageReady(TSUNAGI_POSE);
          tsunagiImgRef.current = tsunagi;
        } catch {
          if (!dead) setAssetError(true);
          return;
        }
      }
      if (dead) return;
      readiness.imageReady = true;

      const curLocked = lockedKeyRef.current;
      const locked = Object.fromEntries(DEST_IDS.map(id => [id, curLocked.split(',').includes(id)]));
      const W = buildWorld(S, LY, { mood, season, locked, tsunagi: tsunagi as any });
      readiness.cardsTotal = W.tasks.length;
      if (readiness.cardsTotal === 0) {
        if (!dead) setAssetError(true);
        return;
      }

      /* build in small slices (~6 ms budget) so switching seasons or opening the page never freezes a frame */
      await new Promise<void>((res) => {
        let i = 0;
        const slice = () => {
          if (dead) return res();
          const t0 = performance.now();
          while (i < W.tasks.length && performance.now() - t0 < 6) {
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
      const curGamaAt = wantIntro ? 'home' : gamaAtRef.current;
      const [gx, gz] = gamaSpot(LY, curGamaAt);
      Object.assign(W.gama, { x: gx, z: gz, hopY: 0, want: 'front', view: 'front' });
      poseGama(W.gama, 0);
      /* a little life now and then: one small plant, well away from the places, gives a gentle hop. They are drawn
         on the cheap live layer, so a hop never makes the whole map repaint. */
      const hoppers = pickHoppers(LY, S.pieces, W.hopCands ?? []);
      for (const p of hoppers) p.live = true;
      let nextHop = 6 + Math.random() * 4, lastHop: any = null;
      /* a place that is not open lies folded flat: it has not popped up yet */
      const getLockedIds = () => new Set(lockedKeyRef.current.split(',').filter(Boolean));
      const hold = () => {
        const lockedIds = getLockedIds();
        for (const p of S.pieces) {
          if (lockedIds.has(p.group)) { p.pending = false; p.spring.reset(0); }
          if (p.rider) p.spring.p = p.rider.spring.p;
        }
      };

      const playIntroNow = wantIntro && !calmRef.current;
      const introState: IntroState = { active: playIntroNow, phase: playIntroNow ? 'world' : 'done', t: playIntroNow ? 0 : INTRO_TOTAL };
      let sharpReady = sharpDpr() <= 1.01;
      const life = createVillageLife();
      const tsuAltPieces: Partial<Record<number, any>> = {};
      const stageZBot = S.zBot ?? 22;
      const stageHalfAt = (z: number) => (S.halfAt ? S.halfAt(z) : LY.across / 2);

      const scene: Scene = {
        S, gama: W.gama, tsunagi: W.tsunagi ?? null, lanterns: W.lanterns, walk: null, life,
        intro: introState, skipIntro: () => {}, playIntro: () => {}, foldFlat: () => {},
        tapAt: () => null, canTapAt: () => false,
        kick: () => {}, draw: () => {}, taps: [], dead: false,
      };
      sceneRef.current = scene;

      /* 25 Nov 2026: Tsunagi tap pose swap — switches to an existing clay pose with a springy paper bounce, then back
         (nothing drawn over her picture; alternate poses are loaded lazily on first tap so mount image count stays 1). */
      const hideTsuAlt = () => {
        for (const p of Object.values(tsuAltPieces)) if (p) p.hidden = true;
        if (scene.tsunagi) scene.tsunagi.hidden = false;
      };
      const syncTsunagiTapPose = () => {
        if (!scene.tsunagi) return;
        const { poseIdx, bounceY } = tsunagiTapPoseState(scene.life);
        const altImg = poseIdx >= 0 ? tsuAltImgsRef.current[poseIdx] : undefined;
        const meta = poseIdx >= 0 && Array.isArray(TSUNAGI_TAP_POSES) ? TSUNAGI_TAP_POSES[poseIdx] : undefined;
        if (poseIdx >= 0 && altImg && meta && typeof buildTsunagiPosePiece === 'function') {
          let alt = tsuAltPieces[poseIdx];
          if (!alt) {
            alt = buildTsunagiPosePiece(S, LY, altImg, meta.footRatio, 56 + poseIdx);
            alt.rider = scene.tsunagi;
            tsuAltPieces[poseIdx] = alt;
          }
          alt.spring.p = scene.tsunagi.spring.p;
          scene.tsunagi.hidden = true;
          for (const [k, p] of Object.entries(tsuAltPieces)) {
            if (!p) continue;
            if (Number(k) === poseIdx) {
              p.hidden = false;
              p.x = tsuBase[0]; p.z = tsuBase[1]; p.y = bounceY;
              p.yaw = 0.1; p.cy = Math.cos(0.1);
            } else {
              p.hidden = true;
            }
          }
        } else {
          hideTsuAlt();
          scene.tsunagi.x = tsuBase[0]; scene.tsunagi.z = tsuBase[1];
          scene.tsunagi.y = bounceY;
          scene.tsunagi.yaw = 0.1; scene.tsunagi.cy = Math.cos(0.1);
        }
      };

      S.under = (g: CanvasRenderingContext2D) => drawGround(S, g, highlightRef.current);
      S.live = (g: CanvasRenderingContext2D, t: number) => {
        if (!calmRef.current && !S.folding()) {
          /* water (ripples, the koi) is drawn on a scratch layer and cut out wherever a house, tree or stone stands,
             so it never shows through things in front of the river (26 Nov 2026) */
          const mask = S.pieceMask ? S.pieceMask() : null;
          if (mask) {
            const sc2: HTMLCanvasElement = (waterCv ||= document.createElement('canvas'));
            if (sc2.width !== g.canvas.width || sc2.height !== g.canvas.height) { sc2.width = g.canvas.width; sc2.height = g.canvas.height; }
            const wg = sc2.getContext('2d')!; wg.setTransform(1, 0, 0, 1, 0, 0); wg.globalCompositeOperation = 'source-over'; wg.clearRect(0, 0, sc2.width, sc2.height);
            drawRipples(S, wg, t, LY); drawKoi(S, wg, t, LY, season);
            wg.globalCompositeOperation = 'destination-out'; wg.drawImage(mask, 0, 0); wg.globalCompositeOperation = 'source-over';
            g.drawImage(sc2, 0, 0);
          } else { drawRipples(S, g, t, LY); drawKoi(S, g, t, LY, season); }
          if (season !== 'winter') drawBirds(S, g, t, LY);
          drawSeasonLife(S, g, t, LY, season, mood);
          drawShootingStar(S, g, t, mood);
          drawVillageLife(S, g, LY, scene.life, mood);
        }
        drawTaps(S, g, t, scene);
      };
      S.over = (g: CanvasRenderingContext2D) => { if (mood === 'dusk') drawGlow(S, g, scene.lanterns); };

      const resetHeroesHome = () => {
        const targetAt = gamaAtRef.current;
        const [hx, hz] = gamaSpot(LY, targetAt);
        Object.assign(scene.gama, { x: hx, z: hz, hopY: 0, gait: 0, want: 'front', view: 'front', face: 1 });
        poseGama(scene.gama, 0);
        hideTsuAlt();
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

      scene.tapAt = (fx: number, fy: number) => {
        const out = tapVillageWorld(scene.life, {
          calm: calmRef.current,
          introActive: introState.active,
          L: LY,
          zBot: stageZBot,
          halfAt: stageHalfAt,
          fx,
          fy,
          lockedIds: getLockedIds(),
          poseCount: Array.isArray(TSUNAGI_TAP_POSES) ? TSUNAGI_TAP_POSES.length : 0,
        });
        if (!out) return null;
        if (out.triggered === 'tsunagi' && scene.life.tsunagi) {
          const idx = scene.life.tsunagi.poseIdx;
          const meta = Array.isArray(TSUNAGI_TAP_POSES) ? TSUNAGI_TAP_POSES[idx] : undefined;
          if (meta && !tsuAltImgsRef.current[idx]) {
            void loadImageReady(meta.src).then((img) => {
              tsuAltImgsRef.current[idx] = img;
              if (!scene.dead) { syncTsunagiTapPose(); scene.draw(); scene.kick(); }
            }).catch(() => { /* keep default pose bounce if decode fails */ });
          }
          syncTsunagiTapPose();
        }
        soundRef.current?.playTapEffect(out.sound);
        scene.draw();
        scene.kick();
        return out;
      };
      scene.canTapAt = (fx: number, fy: number) => {
        if (calmRef.current || introState.active) return false;
        return canTapVillageSpot(scene.life, LY, stageZBot, stageHalfAt, fx, fy, getLockedIds());
      };

      scene.foldFlat = () => {
        introState.active = false;
        introState.phase = 'world';
        introState.t = 0;
        resetVillageLife(scene.life);
        hideTsuAlt();
        const cssW = Math.max(280, rootRef.current?.clientWidth || width);
        if (curDpr > 1.01 || (S.canvas && S.canvas.width > Math.round(cssW) + 2)) {
          curDpr = 1;
          sharpReady = false;
          S.resize(cssW, 1);
        }
        S.setOpen(false, { instant: true });
        hold();
        S.initFoldBase?.();
        S.render();
      };

      scene.skipIntro = () => {
        if (!introState.active && introState.phase === 'done') return;
        introState.active = false;
        introState.phase = 'done';
        introState.t = INTRO_TOTAL;
        S.setOpen(true, { instant: true }); hold();
        resetHeroesHome();
        setGamaPos(gamaSpot(LY, gamaAtRef.current));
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
        resetVillageLife(scene.life);
        hideTsuAlt();
        const cssW = Math.max(280, rootRef.current?.clientWidth || width);
        if (curDpr > 1.01 || (S.canvas && S.canvas.width > Math.round(cssW) + 2)) {
          curDpr = 1;
          S.resize(cssW, 1);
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
      scene.playIntro = () => { beginIntroFromStart(); draw(); scene.kick(); };

      if (playIntroNow) {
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

      const stepLife = (dt: number) => {
        stepVillageLife(scene.life, dt, {
          calm: calmRef.current,
          introActive: introState.active,
          L: LY,
          zBot: stageZBot,
          halfAt: stageHalfAt,
          season,
          mood,
        });
        if (!introState.active) syncTsunagiTapPose();
      };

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
        const real = Math.max(0, (now - last) / 1000);
        const dt = Math.min(0.25, real); /* springs sub-step at 240 Hz: a slow device plays in real time */
        S.sway = !calmRef.current && !introState.active;
        const lifeMoving = !calmRef.current && !introState.active && activeMoverCount(scene.life) > 0;
        const moving = introState.active || S.folding() || !!scene.walk || scene.taps.length > 0 || lifeMoving;
        /* while things move: every frame; when only the river and the birds drift: ~30 fps is plenty */
        if (moving || !sharpReady || now - lastDraw > 33) {
          last = now; lastDraw = now;
          if (introState.active) {
            advanceIntro(dt);
          } else {
            stepWalk(scene, Math.min(1, real), (id) => arrive(id));   // the walk keeps to the clock, even after a slow frame
            stepLife(dt);
            if (!calmRef.current && !scene.walk && activeMoverCount(scene.life) < 2 && hoppers.length && S.t >= nextHop) {
              const pool = hoppers.filter(h => h !== lastHop), h = pool[Math.floor(Math.random() * pool.length)] ?? hoppers[0];
              h.spring.reset(0.84); h.spring.set(1); lastHop = h;              // a small dip and a springy hop back up
              nextHop = S.t + 9 + Math.random() * 6;
            }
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
        const busy = introState.active || !S.settled() || !sharpReady || !!scene.walk || scene.taps.length > 0 || lifeMoving;
        if (!document.hidden && visible && (busy || !calmRef.current)) raf = requestAnimationFrame(frame);
      };
      scene.kick = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      document.addEventListener('visibilitychange', scene.kick);

      /* Explicit renderer readiness signal: commit reveal once the first frame is painted AND every signboard is mounted */
      const confirmReady = () => {
        readyRaf = 0;
        if (dead) return;
        if (revealed) { scene.kick(); return; }
        readiness.signboardsReady = allSignboardsMounted();
        readiness.rendererReady = true;
        if (isGatewayReady(readiness)) {
          revealed = true;
          hasRevealedOnceRef.current = true;
          setReady(true);
          scene.kick();
        } else {
          readyRaf = requestAnimationFrame(confirmReady);
        }
      };
      if (revealed) scene.kick();
      else readyRaf = requestAnimationFrame(confirmReady);

      /* papercraft capture hook (process.md §5): restart() / playIntro() / setSeason(); step(T) gives the same frame every time */
      (window as any).__papercraft = {
        ready: true, season, mood, pieces: S.pieces.length, buildMs: S.buildMs(), stage: S, scene, life: scene.life,
        restart: () => { S.setOpen(false, { instant: true }); S.setOpen(true, { layered: true }); hold(); S.initFoldBase?.(); },
        playIntro: () => scene.playIntro(),
        profileFold: () => { beginIntroFromStart(); scene.kick(); },
        skipIntro: () => scene.skipIntro(),
        setSeason: (s: Season) => chooseSeasonMode(s),
        tapAt: (fx: number, fy: number) => scene.tapAt(fx, fy),
        step: (sec: number) => {
          const steps = Math.round(sec * 60);
          for (let i = 0; i < steps; i++) {
            const h = 1 / 60;
            if (introState.active) advanceIntro(h);
            else {
              stepWalk(scene, h, (id) => arrive(id));
              stepLife(h);
            }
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
  }, [layoutName, dark, season, retryTick]); // eslint-disable-line react-hooks/exhaustive-deps

  /* If reduced-motion or Effects off activates mid-intro or during a surprise, settle immediately */
  useEffect(() => {
    if (calmNow) {
      if (introPhase !== 'done') {
        sceneRef.current?.skipIntro();
        setIntroSkipped(true);
        setIntroPhase('done');
      }
      if (sceneRef.current) {
        resetVillageLife(sceneRef.current.life);
        sceneRef.current.taps.length = 0;
        sceneRef.current.draw();
      }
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
    const cssW = Math.max(280, width);
    const maxByArea = Math.sqrt(2_400_000 / Math.max(1, cssW * cssW * LY.aspect));
    const targetDpr = maxByArea < 1.12 ? 1 : Math.min(2, window.devicePixelRatio || 1, maxByArea);
    const dpr = sc.intro.active || sc.S.folding() ? 1 : targetDpr;
    sc.S.resize(cssW, dpr); sc.draw(); sc.kick();
  }, [width, LY.aspect]);

  /* the highlighted ways: every route from the chosen (or hovered) place to the places it connects with */
  useEffect(() => {
    highlightRef.current = focusId
      ? { routes: connectionsOf(focusId).map(c => routeBetween(LY, c.from, c.to)).filter(r => r.length > 1), ring: nodeAt(LY, focusId) }
      : { routes: [], ring: null };
    const sc = sceneRef.current; if (sc) { sc.S.invalidate(); sc.draw(); sc.kick(); }
  }, [focusId, LY]);

  function arrive(id: DestId) {
    if (walkWatchdogRef.current) { window.clearTimeout(walkWatchdogRef.current); walkWatchdogRef.current = null; }
    arrivedRef.current = true;
    const d = byIdRef.current[id];
    setWalking(false); setGamaAt(id); setGamaPos(gamaSpot(LY, id));
    setLine(d?.locked ? CLOSED : destMeta(id).gama); sayNow();
    const sc = sceneRef.current;
    if (sc) {
      sc.walk = null;
      const [x, z] = gamaSpot(LY, id);
      Object.assign(sc.gama, { x, z, want: 'front', view: 'front' });
      sc.draw(); sc.kick();                                              // no pop on arrival: the map stays still and quick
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

  const lastTapRef = useRef<{ id: DestId | null; t: number }>({ id: null, t: 0 });
  const choose = useCallback((id: DestId) => {
    const sc = sceneRef.current, now = performance.now();
    /* one tap, one trip: tapping the sign he is already walking to (or a quick double tap) never restarts the walk */
    if (sc?.walk?.to === id) return;
    if (lastTapRef.current.id === id && now - lastTapRef.current.t < 350) return;
    lastTapRef.current = { id, t: now };
    setSel(id);
    prefetchDest(id);                                                    // the destination's screens load while he walks
    if (walkWatchdogRef.current) { window.clearTimeout(walkWatchdogRef.current); walkWatchdogRef.current = null; }
    if (id === gamaAt && !sc?.walk) { arrive(id); return; }
    /* a new sign mid-walk: he turns from where he stands (from the place he was heading to once he is past half way) */
    const from = sc?.walk && sc.walk.done > sc.walk.total / 2 ? sc.walk.to : gamaAt;
    const route = routeBetween(LY, from, id);
    if (!sc || calmRef.current || route.length < 2) {
      if (sc) { const [x, z] = gamaSpot(LY, id); sc.walk = null; Object.assign(sc.gama, { x, z, face: 1, want: 'front', view: 'front' }); sc.draw(); sc.kick(); }
      arrive(id); return;
    }
    const pts: Pt[] = [[sc.gama.x, sc.gama.z], ...route, gamaSpot(LY, id)];
    const total = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - (pts[i - 1] as Pt)[0], p[1] - (pts[i - 1] as Pt)[1]) : 0), 0);
    const T = walkDuration(total);
    sc.walk = { pts, i: 0, to: id, done: 0, total, t: 0, T };
    setWalking(true); setLine({ en: '', ja: '' });
    sc.kick();
    /* only if the page stops drawing (a hidden tab, the map scrolled away): he still gets there, on time */
    walkWatchdogRef.current = window.setTimeout(() => { if (sceneRef.current?.walk?.to === id) arrive(id); }, (T + 0.8) * 1000);
  }, [LY, gamaAt, prefetchDest]); // eslint-disable-line react-hooks/exhaustive-deps

  /* the moment he arrives the board opens: its buttons are brought into view (only as far as needed) */
  const arrivedRef = useRef(false);
  useEffect(() => {
    if (walking || !arrivedRef.current) return;
    arrivedRef.current = false;
    const el = panelRef.current?.querySelector<HTMLElement>('.wg-links') ?? panelRef.current?.querySelector<HTMLElement>('.wg-board-head');
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) return;
    try { el.scrollIntoView({ behavior: calmRef.current ? 'auto' : 'smooth', block: 'nearest' }); } catch { /* ignore */ }
  }, [walking, gamaAt, sel]);

  const onKey = (e: React.KeyboardEvent, id: DestId) => {
    const i = DEST_IDS.indexOf(id); let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % DEST_IDS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + DEST_IDS.length) % DEST_IDS.length;
    else if (e.key === 'Escape') { setSel(null); setLine(seasonHello); setTalk(false); return; }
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
    if (a.which === 'day') void openTsunagiDay();
    else if (a.which === 'planet') void openTsunagiPlanet();
    else if (a.which === 'house') void import('../components/tsunagihouse/open').then(m => m.openTsunagiHouse());
    else if (a.which === 'koi') void import('../components/koibook/open').then(m => m.openKoiBook());
    else if (a.which === 'kakashi') void import('../components/kakashi/open').then(m => m.openKakashiFilm());
  };

  /* 25 Nov 2026: Tap spots on the paper world for surprises (house smoke, paddy frog, torii bell, river carp,
     mountain ropeway, Tsunagi pose bounce, or passing traveller). Never starts sound while sound switches are off! */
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
    if (calmRef.current) return;
    const f = frameFrac(e); if (!f) return;
    const sc = sceneRef.current; if (!sc) return;
    {
      const gp = sc.gama ? [sc.gama.x, sc.gama.z] : gamaPos, at = fracOf(LY, gp[0], 1.1, gp[1]);
      if (Math.abs(f[0] - at[0]) < 0.045 && Math.abs(f[1] - at[1]) < 0.075) { setLine(sel ? line : seasonHello); sayNow(8000); return; }
    }
    const out = sc.tapAt(f[0], f[1]);
    if (out?.triggered === 'river') {
      const [x, z] = worldAt(LY, f[0], f[1]);
      sc.taps.push({ x, z, t: sc.S.t });
      sc.kick();
    }
  };
  const onMapMove = (e: React.PointerEvent) => {
    const f = frameFrac(e); if (!f || !canvasRef.current) return;
    const sc = sceneRef.current;
    const tappable = introPhase !== 'done' || (!!sc && sc.canTapAt(f[0], f[1]));
    canvasRef.current.style.cursor = tappable ? 'pointer' : '';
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
    const foot = fracOf(LY, gamaPos[0], 0, gamaPos[1])[1] * m.height;
    /* the bubble keeps clear of what you see of each sign (its board), not of its whole tap area */
    const boards = [...map.querySelectorAll('.wg-sign-board')].map(e => { const r = e.getBoundingClientRect(); return { l: r.left - m.left - 3, t: r.top - m.top - 3, r: r.right - m.left + 3, b: r.bottom - m.top + 3 }; });
    const at = bubbleSpot(ax, ay, foot, w, h, m.width, m.height, boards.length ? boards : signs, def);
    if (at.p === def && at.below === false && at.d === 0) return;
    set(at.p);
    if (at.below) { b.dataset['below'] = '1'; b.style.setProperty('--wg-ty', `${foot + 8 + at.d - ay + 6}px`); }
    else b.style.setProperty('--wg-by', `${at.d}px`);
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
    <div ref={fsRef} className={'wg-fs' + (fs !== 'off' ? ' is-full' : '') + (fs === 'fake' ? ' is-fake' : '')} data-testid="wg-fs"
      style={{ ['--wg-aspect' as any]: String(LY.aspect) }}>
    <section
      ref={rootRef}
      className={`wg-root wg-${layoutName} wg-season-${season}${projector ? ' wg-projector' : ''}${dark ? ' wg-dusk' : ''}${focusId ? ' has-focus' : ''}`}
      data-testid="world-gateway" data-layout={layoutName} data-season={season} data-season-mode={teacherView ? seasonMode : 'auto'} data-ready={ready ? '1' : '0'} data-intro={introPhase} data-intro-animated={introAnimated ? '1' : '0'} data-intro-skipped={introSkipped ? '1' : '0'} data-asset-error={assetError ? '1' : '0'} aria-labelledby="wg-title" aria-busy={!ready && !assetError}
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
          <button type="button" className="wg-fsbtn" data-testid="wg-fullscreen" onClick={toggleFs} aria-pressed={fs !== 'off'}
            aria-label={fs !== 'off' ? 'Close full screen' : 'Full screen'} title={fs !== 'off' ? 'Close full screen (Esc)' : 'Full screen'}>
            <span aria-hidden="true">{fs !== 'off' ? '✕' : '⛶'}</span> <span className="wg-fsbtn-t">{fs !== 'off' ? <Bil t={{ en: 'Close', ja: 'もどる' }} /> : <Bil t={{ en: 'Full screen', ja: '全画面' }} />}</span>
          </button>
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
              <div ref={bubbleRef} className={'wg-bubble' + bubbleSide + (talk ? ' is-talking' : ' is-quiet')} style={{ left: pct(bubbleAt[0]), top: pct(bubbleAt[1]) }} data-testid="wg-gama" data-at={gamaAt} aria-hidden={wordsHidden || !talk}>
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
              <span className="wg-snd-hint" aria-hidden="true"><Bil t={{ en: 'Tip: tap the village, river or mountain for surprises.', ja: '村や川・山をタップすると小さな発見があるよ。' }} /></span>
            </div>
          )}

          {/* 25 Nov 2026: Teacher-only season picker (hidden from students & student preview) for lessons on seasons */}
          {teacherView && (
            <div className="wg-seasons" role="group" aria-label="Season" data-testid="wg-season-picker" aria-hidden={wordsHidden}>
              <span className="wg-seasons-lbl" aria-hidden="true">👩‍🏫 <Bil t={{ en: 'Season:', ja: '季節：' }} /></span>
              <button
                type="button" tabIndex={wordsHidden ? -1 : 0}
                className={'wg-snd wg-season-btn' + (seasonMode === 'auto' ? ' is-on' : '')}
                aria-pressed={seasonMode === 'auto'} data-testid="wg-season-auto"
                onClick={() => chooseSeasonMode('auto')}
              >
                <span aria-hidden="true">🔄</span> <Bil t={{ en: 'Auto', ja: '自動' }} />
              </button>
              {SEASONS.map((s) => {
                const m = SEASON_META[s];
                const active = seasonMode === s || (seasonMode === 'auto' && season === s);
                return (
                  <button
                    key={s} type="button" tabIndex={wordsHidden ? -1 : 0}
                    className={'wg-snd wg-season-btn' + (seasonMode === s ? ' is-on' : '') + (active ? ' is-cur' : '')}
                    aria-pressed={seasonMode === s} data-testid={'wg-season-' + s}
                    onClick={() => chooseSeasonMode(s)}
                  >
                    <span aria-hidden="true">{m.emoji}</span> <Bil t={m.t} />
                  </button>
                );
              })}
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
                <button type="button" className="u-btn wg-close" onClick={() => { setSel(null); setLine(seasonHello); setTalk(false); btnRefs.current[D.id]?.focus(); }} aria-label="Close the signboard">✕</button>
              </div>
              {walking && (
                <p className="wg-onway" data-testid="wg-on-the-way" role="status">
                  <span aria-hidden="true">🐸</span> <Bil t={{ en: `Gama-chan is on his way to ${D.en}…`, ja: `ガマちゃんが${D.ja}へむかっているよ…` }} />
                </p>
              )}
              {!walking && (<>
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
              </>)}
            </div>
          )}
        </div>
      </div>
    </section>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- per-frame drawing */
/**
 * Gama-chan walks his route: he eases in from a standstill and eases out before he stops (never a sudden slide), his
 * stride follows the distance actually walked (so his feet never moonwalk), and the side of him you see follows the way
 * he goes (back when he walks away, front toward you, side across, mirrored for left).
 */
export type Box = { l: number; t: number; r: number; b: number };
/** the small plants that may hop: up to six, spread out, well clear of every place and of Gama-chan's stops, with
 *  nothing standing just in front of them (they are drawn on the live layer, over the rest of the map) */
export function pickHoppers(L: WorldLayout, pieces: any[], cands: any[], max = 6): any[] {
  const keep: any[] = [];
  const w = (p: any) => (p.box ? p.box.x1 - p.box.x0 : 3);
  const busy: Pt[] = DEST_IDS.flatMap(id => [landmarkAt(L, id).slice(0, 2) as Pt, gamaSpot(L, id)]);
  for (const c of cands) {
    if (keep.length >= max) break;
    const [fx, fy] = fracOf(L, c.x, 0, c.z);
    if (fx < 0.06 || fx > 0.94 || fy < 0.12 || fy > 0.95) continue;     // inside the picture, where it can be seen
    if (busy.some(([x, z]) => Math.hypot(c.x - x, c.z - z) < 6)) continue;
    if (keep.some(k => Math.hypot(c.x - k.x, c.z - k.z) < 8)) continue;
    /* seen from 40° above, a card in front reaches up over this one only if it is taller than ~0.83 × the gap */
    const hidden = pieces.some(o => o !== c && !o.live && !o.rider && o.z > c.z && Math.abs(o.x - c.x) < (w(o) + w(c)) / 2
      && (o.box ? o.box.y1 - o.box.y0 : 2) > 0.83 * (o.z - c.z));
    if (!hidden) keep.push(c);
  }
  return keep;
}
/** where Gama-chan's speech bubble goes: above his head (raised by d px) or hung below his feet (lowered by d px), its
 *  tail at p (0..1) along it. It must stay inside the map; it should cover no signboard. Small moves first; if every
 *  spot covers a sign, the spot covering the least sign area. */
export function bubbleSpot(ax: number, head: number, foot: number, w: number, h: number, mapW: number, mapH: number,
  signs: Box[], def = 0.5): { p: number; below: boolean; d: number } {
  const ps = [def, ...Array.from({ length: 19 }, (_, i) => 0.05 + i * 0.05).sort((a, b) => Math.abs(a - def) - Math.abs(b - def))];
  const area = (m: Box) => signs.reduce((s, q) => s + Math.max(0, Math.min(m.r, q.r) - Math.max(m.l, q.l)) * Math.max(0, Math.min(m.b, q.b) - Math.max(m.t, q.t)), 0);
  let best: { p: number; below: boolean; d: number } | null = null, bestCost = Infinity;
  const tries: [boolean, number][] = [[false, 0], [false, 8], [true, 0], [false, 16], [true, 10], [false, 26], [true, 22], [false, 40], [true, 36]];
  for (const [below, d] of tries) for (const p of ps) {
    const l = ax - p * w, m: Box = below ? { l, r: l + w, t: foot + 8 + d, b: foot + 8 + d + h + 6 } : { l, r: l + w, t: head - d - h - 6, b: head - d };
    if (m.l < 4 || m.r > mapW - 4 || m.t < 2 || m.b > mapH - 2) continue;
    const cost = area(m);
    if (cost === 0) return { p, below, d };
    const c = cost + Math.abs(p - def) * 10 + d;
    if (c < bestCost) { bestCost = c; best = { p, below, d }; }
  }
  return best ?? { p: bubbleTail(ax, w, mapW, def), below: false, d: 0 };
}
/** where along a w-wide bubble its tail (at x = ax) can sit so the bubble stays 4 px inside a mapW-wide map */
export function bubbleTail(ax: number, w: number, mapW: number, def = 0.5): number {
  const lo = (ax + w - (mapW - 4)) / w, hi = (ax - 4) / w;               // l >= 4 and r <= mapW - 4
  return Math.min(0.92, Math.max(0.08, Math.min(hi, Math.max(lo, def))));
}
export const overlapsAny = (m: Box, boxes: Box[]) => boxes.some(s => m.l < s.r && s.l < m.r && m.t < s.b && s.t < m.b);
/** where to put a label (a signboard or the speech bubble) that stands on a post or tail at (ax, ay), so it covers
 *  none of the boxes already placed and stays inside the map: p = where along its width the post sits (0..1),
 *  dy = how far it lifts on a longer post (px). null keeps the default. Small moves first: slides, then lifts. */
export function clearSpot(ax: number, ay: number, w: number, h: number, mapW: number, boxes: Box[], def = 0.5, gap = 0,
  lifts: number[] = [0, 8, 16, 26]): { p: number; dy: number } | null {
  const box = (p: number, dy: number): Box => { const l = ax - p * w; return { l, r: l + w, t: ay - dy - h - gap, b: ay - dy }; };
  const hits = (p: number, dy: number) => overlapsAny(box(p, dy), boxes);
  const fits = (p: number, dy: number) => { const m = box(p, dy); return m.l >= 2 && m.r <= mapW - 2 && m.t >= 2; };
  if (fits(def, 0) && !hits(def, 0)) return null;
  const slid = Math.min(0.96, Math.max(0.04, Math.min((ax - 2) / w, Math.max((ax + w - (mapW - 2)) / w, def))));   // just inside the edge
  for (const dy of lifts) for (const p of [def, slid, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9]) if (fits(p, dy) && !hits(p, dy)) return { p, dy };
  return null;
}

/** how long a walk of `total` world units takes (s): short hops stay unhurried, long trips never drag on */
export const walkDuration = (total: number) => Math.min(2.4, Math.max(0.9, 0.6 + total / 14));
const ACC = 0.22;   // the first and last 22 % of the time: speeding up from a standstill and slowing to a stop
/** distance fraction walked after time fraction u (a trapezoid speed profile: ease in, cruise, ease out) */
export function walkProfile(u: number): { s: number; v: number } {
  const k = 1 / (1 - ACC);
  if (u <= 0) return { s: 0, v: 0 };
  if (u >= 1) return { s: 1, v: 0 };
  if (u < ACC) return { s: (u * u) / (2 * ACC) * k, v: (u / ACC) * k };
  if (u > 1 - ACC) { const r = 1 - u; return { s: 1 - (r * r) / (2 * ACC) * k, v: (r / ACC) * k }; }
  return { s: (u - ACC / 2) * k, v: k };
}

/** one step of the walk, driven by the clock (a dropped frame never slows him down or makes him jump) */
export function stepWalk(sc: Pick<Scene, 'gama' | 'walk'>, dt: number, done: (id: DestId) => void) {
  const g = sc.gama, w = sc.walk;
  if (!w) { g.gait += (0 - g.gait) * (1 - Math.exp(-dt * 8)); return; }
  if (w.t === 0) {                                                       // a longer stride when he hurries
    const cruise = w.total / (w.T * (1 - ACC));
    g.step = 0.55 * Math.min(1.8, Math.sqrt(Math.max(1, cruise / WALK_SPEED)));
  }
  w.t = Math.min(w.T, w.t + dt);
  const { s, v } = walkProfile(w.t / w.T);
  let left = s * w.total - w.done;
  while (left > 1e-9 && w.i < w.pts.length - 1) {
    const [tx, tz] = w.pts[w.i + 1] as Pt, dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz);
    if (d > 1e-6) { g.want = gamaViewFor(dx, dz); if (Math.abs(dx) > 0.05) g.face = dx > 0 ? 1 : -1; }
    if (d <= left) { g.x = tx; g.z = tz; left -= d; g.walked += d; w.done += d; w.i++; continue; }
    g.x += dx / d * left; g.z += dz / d * left; g.walked += left; w.done += left;
    left = 0;
  }
  g.gait += (Math.max(0.3, Math.min(1, v * (1 - ACC))) - g.gait) * (1 - Math.exp(-dt * 10));
  if (w.t >= w.T) {
    const end = w.pts[w.pts.length - 1] as Pt; g.x = end[0]; g.z = end[1];
    sc.walk = null; g.step = 0.55; done(w.to);
  }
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

/** the live layer: cream ripple slivers drifting down the river (batched into 3 alpha passes over the cached world, ~30 fps) */
const RIPPLE_STYLES = ['rgba(246,238,216,0.30)', 'rgba(246,238,216,0.44)', 'rgba(246,238,216,0.57)'] as const;
function drawRipples(S: any, g: CanvasRenderingContext2D, t: number, LY: any) {
  /* 26 Nov 2026: ripples only below the waterfall, where the river is born (nothing flows on the hill above it) */
  const pts: Pt[] = (S._river ||= riverLine(LY).pts.filter((p: Pt) => p[1] >= fallsZ(LY) + 0.6));
  const unit = S.canvas.width / S.view.across;
  g.lineCap = 'round';
  g.lineWidth = Math.max(1, unit * 0.09);
  for (let b = 0; b < 3; b++) {
    g.strokeStyle = RIPPLE_STYLES[b]!;
    g.beginPath();
    for (let k = b; k < 46; k += 3) {
      const u = ((k * 0.618 + t * 0.035) % 1), i = Math.floor(u * (pts.length - 2));
      const [x, z] = pts[i] as Pt, [x2, z2] = pts[i + 1] as Pt;
      const side = ((k * 37) % 7 - 3) * 0.42, [sx, sy, kk] = S.proj(x + side, 0.02, z), len = 0.55 * kk * unit;
      const a = Math.atan2((z2 - z) * 0.64, x2 - x), dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
      g.moveTo(sx - dx, sy - dy);
      g.quadraticCurveTo(sx, sy - len * 0.12, sx + dx, sy + dy);
    }
    g.stroke();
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

/* 25 Nov 2026: Deterministic, zero-allocation live seasonal atmosphere:
   - Spring 🌸: pink sakura petals drifting on a gentle breeze
   - Summer ☀️: warm golden-green fireflies pulsing at dusk; two white butterflies fluttering by day
   - Autumn 🍁: red & golden maple/ginkgo leaves tumbling gently
   - Winter ⛄: soft paper snowflakes drifting down */
let fireflySprite: HTMLCanvasElement | null = null;
function getFireflySprite(): HTMLCanvasElement {
  if (fireflySprite) return fireflySprite;
  const c = document.createElement('canvas'); c.width = 32; c.height = 32;
  const x = c.getContext('2d');
  if (x) {
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(225,255,120,0.95)');
    gr.addColorStop(0.32, 'rgba(186,242,72,0.55)');
    gr.addColorStop(1, 'rgba(186,242,72,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  }
  fireflySprite = c;
  return c;
}

function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** 🐟 26 Nov 2026: now and then a koi leaps out of the pond at Learning Rivers with a splash (not in winter: the pond is
 * icy). Pure function of t. Drawn on the water layer, so houses and stones in front hide it. */
function drawKoi(S: any, g: CanvasRenderingContext2D, t: number, LY: any, season: Season) {
  const unit = S.canvas.width / S.view.across;
  /* a koi leaps out of the pond (one jump about every 17 s, 1.3 s long) */
  if (season !== 'winter') {
    const period = 17, c = Math.floor(t / period), u = (t - c * period) / 1.3;
    const r = (n: number) => hash01(c * 7 + n + 400);
    const [px, pz] = LY.at.rivers, cx = px + (r(1) - 0.5) * 3, cz = pz + (r(2) - 0.5) * 1.4, dir = r(3) < 0.5 ? 1 : -1;
    const ring = (rx: number, a: number) => { const [sx, sy, k] = S.proj(rx, 0.02, cz); g.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.lineWidth = Math.max(1, unit * 0.06); g.beginPath(); g.ellipse(sx, sy, unit * k * (0.3 + (1 - a) * 0.9), unit * k * (0.12 + (1 - a) * 0.35), 0, 0, Math.PI * 2); g.stroke(); };
    if (u >= 0 && u <= 1) {
      const x = cx + (-0.9 + 1.8 * u) * dir, y = Math.sin(Math.PI * u) * 1.5, [sx, sy, k] = S.proj(x, y, cz);
      const ang = Math.atan2(-Math.cos(Math.PI * u) * 1.5 * Math.PI, 1.8 * dir) * (dir > 0 ? 1 : 1), len = unit * k * 0.55;
      g.save(); g.translate(sx, sy); g.rotate(dir > 0 ? ang : Math.PI - ang); g.scale(dir > 0 ? 1 : 1, dir > 0 ? 1 : -1);
      g.fillStyle = '#f26b2c'; g.beginPath(); g.ellipse(0, 0, len, len * 0.38, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff4e6'; g.beginPath(); g.ellipse(len * 0.25, -len * 0.08, len * 0.32, len * 0.16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f26b2c'; g.beginPath(); g.moveTo(-len * 0.85, 0); g.lineTo(-len * 1.35, -len * 0.38); g.lineTo(-len * 1.35, len * 0.38); g.closePath(); g.fill();
      g.restore();
      if (u < 0.35) ring(cx - 0.9 * dir, 1 - u / 0.35);
    } else if (u > 1 && u < 1.6) ring(cx + 0.9 * dir, 1 - (u - 1) / 0.6);
  }
}

/** 🌠 26 Nov 2026: at dusk a shooting star sometimes crosses the sky (about every 23 s, 0.9 s long). */
function drawShootingStar(S: any, g: CanvasRenderingContext2D, t: number, mood: string) {
  const W = S.canvas.width, H = S.canvas.height, unit = W / S.view.across;
  /* a shooting star at dusk (about every 23 s, 0.9 s long) */
  if (mood === 'dusk') {
    const period = 23, c = Math.floor(t / period), u = (t - c * period) / 0.9;
    if (u >= 0 && u <= 1) {
      const a = hash01(c + 500) * 0.6 + 0.1, x0 = W * a, y0 = H * (0.03 + hash01(c + 510) * 0.06), x1 = x0 + W * 0.22, y1 = y0 + H * 0.08;
      const hx = x0 + (x1 - x0) * u, hy = y0 + (y1 - y0) * u, tx = x0 + (x1 - x0) * Math.max(0, u - 0.35), ty = y0 + (y1 - y0) * Math.max(0, u - 0.35);
      const gr = g.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(255,250,220,${(1 - u * 0.6).toFixed(3)})`);
      g.strokeStyle = gr; g.lineWidth = Math.max(1.5, unit * 0.1); g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
    }
  }
}

function drawSeasonLife(S: any, g: CanvasRenderingContext2D, t: number, LY: any, season: Season, mood: string) {
  const W = S.canvas.width, H = S.canvas.height;
  const unit = W / S.view.across;

  if (season === 'spring') {
    for (const [rem, col] of [[0, '#fde0ea'], [1, '#f4abc2']] as const) {
      g.fillStyle = col;
      g.beginPath();
      for (let i = 0; i < 18; i++) {
        if ((i % 3 === 0 ? 0 : 1) !== rem) continue;
        const sp = 0.045 + hash01(i + 1) * 0.03;
        const v = (hash01(i + 20) + t * sp) % 1;
        const u = (hash01(i + 40) + t * (0.025 + hash01(i + 60) * 0.02) + Math.sin(t * 1.4 + i) * 0.025) % 1;
        const sx = ((u + 1) % 1) * W, sy = v * H;
        const r = Math.max(2.5, unit * (0.16 + hash01(i + 80) * 0.08));
        const ang = t * 1.9 + i * 1.3, tilt = 0.45 + 0.55 * Math.abs(Math.cos(t * 2.4 + i));
        g.moveTo(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
        g.ellipse(sx, sy, r, r * 0.62 * tilt, ang, 0, Math.PI * 2);
      }
      g.fill();
    }
    return;
  }

  if (season === 'summer') {
    if (mood === 'dusk') {
      const spr = getFireflySprite();
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 18; i++) {
        const bx = (hash01(i + 5) * 2 - 1) * LY.across * 0.44;
        const bz = -8 + hash01(i + 25) * 24;
        const wx = bx + Math.sin(t * 0.85 + i * 2.1) * 1.8;
        const wy = 0.8 + hash01(i + 45) * 2.2 + Math.sin(t * 1.3 + i) * 0.45;
        const wz = bz + Math.cos(t * 0.7 + i * 1.7) * 1.3;
        const [sx, sy, k] = S.proj(wx, wy, wz);
        const pulse = Math.max(0.08, 0.5 + 0.5 * Math.sin(t * (2.1 + (i % 4) * 0.35) + i * 1.9));
        const r = unit * k * (0.55 + 0.4 * pulse);
        g.globalAlpha = 0.35 + 0.65 * pulse;
        g.drawImage(spr, sx - r, sy - r, 2 * r, 2 * r);
      }
      g.restore();
    } else {
      // Daytime summer: two tiny white cabbage butterflies fluttering over the sunny fields
      for (let i = 0; i < 3; i++) {
        const bx = (hash01(i + 9) * 2 - 1) * LY.across * 0.36 + Math.sin(t * 0.7 + i * 2.4) * 3.5;
        const bz = -4 + hash01(i + 19) * 18 + Math.cos(t * 0.55 + i * 1.8) * 2.4;
        const [sx, sy, k] = S.proj(bx, 1.8 + Math.sin(t * 2.6 + i) * 0.35, bz);
        const s = Math.max(2.5, unit * k * 0.24), wing = 0.35 + 0.65 * Math.abs(Math.sin(t * 11 + i));
        g.save(); g.translate(sx, sy);
        g.fillStyle = '#fffdf5'; g.strokeStyle = 'rgba(74,56,36,0.45)'; g.lineWidth = 1;
        g.beginPath(); g.ellipse(-s * 0.55 * wing, 0, s * 0.6 * wing, s * 0.45, -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(s * 0.55 * wing, 0, s * 0.6 * wing, s * 0.45, 0.3, 0, Math.PI * 2); g.fill(); g.stroke();
        g.restore();
      }
    }
    return;
  }

  if (season === 'autumn') {
    const cols = ['#df4c30', '#eb842c', '#f0be34', '#c93b28'];
    for (let i = 0; i < 16; i++) {
      const sp = 0.05 + hash01(i + 3) * 0.032;
      const v = (hash01(i + 30) + t * sp) % 1;
      const u = (hash01(i + 50) - t * 0.02 + Math.sin(t * 1.2 + i * 1.5) * 0.035) % 1;
      const sx = ((u + 1) % 1) * W, sy = v * H;
      const r = Math.max(3, unit * (0.19 + hash01(i + 70) * 0.09));
      const ang = t * 1.6 + i * 2.1, tilt = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.1 + i));
      g.save(); g.translate(sx, sy); g.rotate(ang); g.scale(1, tilt);
      g.fillStyle = cols[i % cols.length] as string;
      g.beginPath();
      g.moveTo(0, -r); g.lineTo(r * 0.75, -r * 0.15); g.lineTo(r * 0.35, r * 0.85);
      g.lineTo(-r * 0.35, r * 0.85); g.lineTo(-r * 0.75, -r * 0.15); g.closePath();
      g.fill();
      g.restore();
    }
    return;
  }

  // Winter: gently falling paper snowflakes batched into a single path for 60 fps on school iPads
  g.fillStyle = '#ffffff';
  g.strokeStyle = mood === 'dusk' ? 'rgba(180,198,238,0.45)' : 'rgba(68,84,122,0.38)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const sp = 0.042 + hash01(i + 7) * 0.028;
    const v = (hash01(i + 33) + t * sp) % 1;
    const u = (hash01(i + 55) + Math.sin(t * 0.9 + i * 1.7) * 0.022) % 1;
    const sx = ((u + 1) % 1) * W, sy = v * H;
    const r = Math.max(2.2, unit * (0.13 + hash01(i + 77) * 0.09));
    g.moveTo(sx + r, sy);
    g.arc(sx, sy, r, 0, Math.PI * 2);
  }
  g.fill();
  g.stroke();
}

export default WorldGateway;
