// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radar.test.ts; strict index-signature style is skipped like the other game files
/* 🛡️ Blunder Radar (2026-11, JHS chess trainer, stage 1 of the chess module).
   Answer English questions → unlock a review of YOUR game (chess.com, Lichess, paste, .pgn file or a sample).
   The game replays and STOPS on every one of your moves: press the glowing "PAUSE — RUN CCT-L CHECK" button and work
   through C checks · C captures · T threats · L loose pieces · your intended move · their best reply. Only then the real
   move, the evaluation and the lesson appear. Every one of your moves gets a badge (✅ 👍 🟡 🟠 🔴); DOUBLE-TAP it for the why.
   After the game: Blunder Report (unlocked by 2 more questions), "You often …" patterns, and 🔁 Fix-my-blunders cards.
   Modes: 🧭 Guided (full check every move) · ⚡ Rapid (3-second check) · 🎯 Critical moments (stops only when it matters).
   Engine: our own small one (engine.ts, not GPL) + Lichess cloud evaluation when online (opening positions). */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Board, sqName, uci, sanWords, pieceName, type Move } from './chess';
import { parsePGN, gameTitle, type Game } from './pgn';
import { cctl, stepMarks, threatAnswerOk, THREAT_CHOICES, reviewMove, bestFor, isCritical, addGame, emptyStats, patternLines, addCards, dueCards, gradeCard, deckMoveOk, rankOf, ERR_NAME, LABEL_INFO, GLOSS, type Facts, type Review, type Stats, type Card, type Ext } from './coach';
import { useGameEvals, EvalBar, GameGraph, AccuracyPanel, gameSummary, setSides } from './RadarInsights';
import { winPct } from './coach';
import { useLocks } from '../lib/locks';
import { OpeningsTab } from './RadarOpenings';
import { bookMove, leftBook, OPENINGS } from './openings';
import { fmtScore, MATE } from './engine';
import { chessComGames, chessComByUrl, lichessGames, splitRefs, friendlyError, cloudEval, SAMPLES, type GameRef } from './importers';
import { RadarBoard, THEMES, readTheme, saveTheme } from './RadarBoard';
import { StepCard, GUIDED_STEPS, RAPID_STEPS, DEEP_STEPS, type Step } from './RadarCheck';
import { dangerMap, circleTruth, shapesOfTypes, mapMarks, motifShape, SHAPES, type DangerMap, type Layer } from './dangerMap';
import { CoachQ, MapBar, MapList, ShapesGuide, overlay } from './RadarMap';
import { whatChanged, gradeChange, oppIdea, pinnedPieces, overloaded, complexMove, simpleMoves, givesResource, deepTriggers, weaknesses, analyseCandidate, type Change, type CandResult } from './radarThink';
import { sfActive, sfPair, sfEnable, sfStatus, sfOnStatus, sfSetTeacher, sfWanted, sfWhere, sfWhy } from './sfEngine';
import { Piece } from './RadarPieces';
import { gameRecords, keyMoments, coachMessage, summarySentence, phaseOf, CATS, type Rec } from './radarStats';
import { RadarDash } from './RadarDash';
import { BlinkTab } from './RadarBlink';
import { DrillTab } from './RadarDrill';
import { SparTab } from './RadarSpar';
import { WHY, topShape, DRILL_SHAPES } from './radarTrain';
import type { Shape } from './dangerMap';
import { MirrorStage, MirrorReport, StageBar } from './RadarMirror';
import { HonestPanel, BatchTab, CoachView, BackupTab } from './RadarHonest';
import { FamilyTree, RepeatNote } from './RadarTree';
import { LabTab, ThreatTab, NemesisTab, ProgressTab } from './RadarGrow';
import { syncSoon, syncOn, onSync } from './radarSync';
import { buildRecords, saveRecords, logGame, archiveAdd, compactGame, pgnOf, today as todayStr } from './radarMemory';
/* 25 Nov 2026: explicit .tsx so Windows (case-insensitive) does not pick radarHeadCoach.ts / radarMastery.ts first */
import { HeadCoachTab } from './RadarHeadCoach.tsx';
import { MasteryTab } from './RadarMastery.tsx';
import { loadCoach } from './radarHeadCoach';
import { radarPrefix, profileOwner, COACH_KEYS, type LinkKind } from './radarHeadCoach';
import { labelFor as labelOf } from './engine';
import { resolveGameId, openingFacts } from './radarReflect';
import { Gate, type Hooks, type Q } from './funzone';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './radar.css';
import { CuteLoader } from '../components/CuteLoader';
/* 🎭 the Chess Lesson Theatre (src/arcade/motion) is loaded only when it is opened */
const ChessLessonTheatre = lazy(() => import('../motion/ChessLessonTheatre').then(m => ({ default: m.ChessLessonTheatre })));
/* 🎬 My Game Cinema (src/arcade/motion/GameCinema.tsx): a finished game as an animated story — also loaded only when opened */
const GameCinema = lazy(() => import('../motion/GameCinema').then(m => ({ default: m.GameCinema })));

type Mode = 'guided' | 'rapid' | 'critical';
const MODES: Record<Mode, { icon: string; name: string; ja: string; desc: string; cost: number }> = {
  guided: { icon: '🧭', name: 'Guided', ja: 'ガイド', desc: 'Full CCT-L check before every move. Best for your first 10–20 games.', cost: 3 },
  rapid: { icon: '⚡', name: 'Rapid', ja: 'ラピッド', desc: '10-second habit: King · Lines · Loose → their best forcing reply → safe?', cost: 3 },
  critical: { icon: '🎯', name: 'Critical moments', ja: '大事な場面', desc: 'Stops only on captures, checks, queen and king moves, pawn breaks, loose pieces and big swings.', cost: 5 },
};
const REPORT_COST = 2; const OPENING_COST = 4; const SPAR_COST = 4; const BLINK_COST = 2; const DRILL_COST = 2;

/* 👤 profiles: 👨‍🏫 the teacher's own (radar.t., only in teacher mode) · 🎒 a student signed in by seat (radar.s.<seat>., their own
   history on any device) · 👥 the legacy shared profile of this device (radar., nobody signed in, or a teacher previewing).
   The prefix is set once per render of BlunderRadar (see radarPrefix); every screen reads and writes through K(). */
let PT = false; let PREFIX = 'radar.'; const K = (k: string) => PREFIX + k; const LEGACY_K = (k: string) => 'radar.' + k;
const loadStats = (): Stats => store.get<Stats>(K('stats'), emptyStats());
const loadDeck = (): Card[] => store.get<Card[]>(K('deck'), []);
type Saved = { id: string; title: string; date: string; you: 'w' | 'b'; pgn: string; mode: string; reviews: Record<number, Review>; saves: number; steps: { ok: number; all: number }; points: number; checked?: Record<number, boolean>; deep?: number };
const loadGames = (): Saved[] => store.get<Saved[]>(K('games'), []);
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/* ---------------- unlock with English questions ---------------- */
function Unlock({ hooks, need, title, ja, onOpen, onAnswer }: { hooks: Hooks; need: number; title: string; ja: string; onOpen: () => void; onAnswer: (ok: boolean) => void }) {
  const [got, setGot] = useState(0); const [q, setQ] = useState<Q | null>(() => hooks.ask());
  useEffect(() => { if (!q) onOpen(); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!q) return null;
  const done = (ok: boolean) => { hooks.record(q.word, ok); onAnswer(ok); if (ok && got + 1 >= need) { sfx.win(); onOpen(); return; } if (ok) setGot(g => g + 1); setQ(hooks.ask()); };
  return (
    <div className="rb-unlock">
      <p className="rb-tix" aria-label={`${got} of ${need} tickets`}>{Array.from({ length: need }, (_, i) => <span key={i} className={i < got ? 'on' : ''}>🎟️</span>)}</p>
      <Gate q={q} title={`${title} (${got}/${need})`} ja={ja} onDone={done} />
    </div>
  );
}

/* 🔄 one line on the home screen: is this device in sync with the others? */
function SyncLine({ onBackup }: { onBackup: () => void }) {
  const st = store.get<any>(K('sync.state'), null);
  const hm = (iso: string) => { try { return new Date(iso).toLocaleString([], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return iso.slice(0, 16); } };
  if (!syncOn(store, K)) return <p className="rb-sync u-small">☁️ This device only. <button className="rb-linkbtn" onClick={onBackup}>Set a passphrase in 💾 Backup</button> to see the same games on your laptop, phone and iPad.</p>;
  if (st && st.busy) return <p className="rb-sync u-small" role="status">🔄 Syncing with your other devices…</p>;
  if (st && st.error) return <p className="rb-sync u-small rb-sync-bad" role="status">⚠️ Sync: {st.error} <button className="rb-linkbtn" onClick={onBackup}>💾 Backup</button></p>;
  return <p className="rb-sync u-small" role="status">☁️ In sync with your other devices{st && st.at ? ' · ' + hm(st.at) : ''}{st && st.got ? ` · ${st.got} new from another device` : ''}</p>;
}

/* ---------------- main ---------------- */
type Result = { reviews: Record<number, Review>; saves: number; steps: { ok: number; all: number }; checked?: Record<number, boolean>; deep?: number };
export default function BlunderRadar({ hooks }: { hooks: Hooks }) {
  const L = useLocks();
  const [prof, setProf] = useState<'s' | 't'>(() => (store.get<string>('radar.profile', 's') === 't' ? 't' : 's'));
  const teacherMode = !!(L && L.teacher) && prof === 't'; PT = teacherMode;
  const who = { teacherMode, teacher: !!(L && L.teacher), email: (L && L.auth && L.auth.email) || '' }; PREFIX = radarPrefix(who); const owner = profileOwner(who);
  sfSetTeacher(teacherMode);
  const [sf, setSf] = useState(sfStatus()); useEffect(() => sfOnStatus(setSf), []);
  /* 🔄 14 Nov 2026: devices sync by themselves once a passphrase is set in 💾 Backup (radarSync.ts) */
  const syncProfile = teacherMode ? 'teacher' : 'students'; const [, syncTick] = useState(0);
  useEffect(() => onSync(() => syncTick(t => t + 1)), []);
  useEffect(() => {
    if (!(L && L.teacher)) return;
    const hide = () => { if (document.visibilityState === 'hidden') void syncSoon(store, K, syncProfile, 5000); };
    document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide);
  }, [teacherMode, prof, L && L.teacher]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (teacherMode && sfWanted() && sfStatus() === 'off') void sfEnable(true); }, [teacherMode]);
  const [deckAll, setDeckAll] = useState(false);
  const [screen, setScreen] = useState<'home' | 'unlock' | 'load' | 'color' | 'mirror' | 'auto' | 'play' | 'unlockReport' | 'report' | 'deck' | 'patterns' | 'single' | 'games' | 'unlockOpen' | 'openings' | 'unlockSpar' | 'spar' | 'unlockBlink' | 'blink' | 'unlockDrill' | 'drill' | 'batch' | 'coach' | 'backup' | 'tree' | 'lab' | 'itd' | 'nemesis' | 'progress' | 'headcoach' | 'mastery' | 'theatre' | 'cinema'>('home');
  /* 🔄 sync when the home screen shows (moved below `screen`: above it, it read `screen` before it existed and the page crashed) */
  useEffect(() => { if (screen === 'home' && L && L.teacher) void syncSoon(store, K, syncProfile); }, [screen, teacherMode, prof, L && L.teacher]); // eslint-disable-line react-hooks/exhaustive-deps
  const [theatreSkill, setTheatreSkill] = useState<string | null>(null);
  const [cinema, setCinema] = useState<{ gid: string | null; from: 'home' | 'report' | 'headcoach' | 'games' | 'theatre' }>({ gid: null, from: 'home' });
  const toCinema = (gid: string | null, from: 'home' | 'report' | 'headcoach' | 'games' | 'theatre') => { setCinema({ gid, from }); setScreen('cinema'); };
  const [openOK, setOpenOK] = useState(false); const [openStart, setOpenStart] = useState<string | null>(null);
  const [sparOK, setSparOK] = useState(false); const [blinkOK, setBlinkOK] = useState(false); const [drillOK, setDrillOK] = useState(false); const [drillStart, setDrillStart] = useState<Shape | null>(null);
  const toDrill = (sh: Shape | null) => { setDrillStart(sh); setScreen(drillOK || teacherMode ? 'drill' : 'unlockDrill'); };
  const [mode, setMode] = useState<Mode>(() => store.get<Mode>('radar.mode', 'guided'));
  const [eng, setEng] = useState({ c: 0, a: 0 }); const english = (ok: boolean) => setEng(e => ({ c: e.c + (ok ? 1 : 0), a: e.a + 1 }));
  const [ref, setRef] = useState<GameRef | null>(null); const [game, setGame] = useState<Game | null>(null); const [you, setYou] = useState<'w' | 'b' | null>(null);
  const [points, setPoints] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [single, setSingle] = useState<{ start: number; banner: string; kind: 'recheck' | 'punish' } | null>(null);
  const [mirrorNext, setMirrorNext] = useState<'play' | 'unlockReport'>('play'); // 🪞 where the Mirror leads: the replay (loaded game) or the report (sparring game)
  const deckN = dueCards(loadDeck()).length; const allDeck = loadDeck().length;
  const finish = () => hooks.done(points, eng.c, eng.a);
  const S = loadStats(); const R = rankOf(S); const nGames = loadGames().length; const nArch = store.get<any[]>(K('archive'), []).length;
  const cost = (n: number) => (teacherMode ? 0 : n); // the teacher's own reviews need no questions
  const jump = (ply: number, kind: 'recheck' | 'punish', label: string) => {
    if (!game || !you) return;
    if (kind === 'punish') { const nxt = ply + 1; if (nxt >= game.plies.length) return; setSingle({ start: nxt, kind, banner: `😈 Your opponent just played ${game.plies[ply].san} (${label}). Can you PUNISH it? Run CCT-L and find the strongest move!` }); }
    else setSingle({ start: ply, kind, banner: `🔁 Move ${Math.floor(ply / 2) + 1}${ply % 2 ? '…' : '.'}: you played a ${label} here. Run the CCT-L check again. Can you find a safe move this time?` });
    setScreen('single');
  };

  if (screen === 'unlock') return cost(1) ? <Unlock hooks={hooks} need={MODES[mode].cost} title="🛡️ Answer to unlock a chess review" ja="英語に答えてチェスのふりかえりを開こう！" onAnswer={english} onOpen={() => setScreen('load')} /> : <AutoGo go={() => setScreen('load')} />;
  if (screen === 'load') return <Loader onBack={() => setScreen('home')} onPick={(r, g) => { setRef(r); setGame(g); setYou(null); setScreen('color'); }} />;
  if (screen === 'color' && game) return <ColorPick game={game} hint={ref?.you} onPick={c => { setYou(c); setResult(null); setMirrorNext('play'); setScreen('mirror'); }} onBack={() => setScreen('load')} />;
  /* 🪞 stage 1: the player's own view of the game, before any engine truth */
  if (screen === 'mirror' && game && you) return <MirrorStage K={K} store={store} game={game} you={you} gid={resolveGameId(game, you, loadGames())} fast={teacherMode && mirrorNext === 'play'} onBack={() => setScreen(mirrorNext === 'play' ? 'color' : 'home')} onDone={(_r, quick) => setScreen(quick ? 'auto' : mirrorNext)} />;
  if (screen === 'auto' && game && you) return <AutoReview game={game} you={you} onBack={() => setScreen('home')} onEnd={r => { setResult(r); setScreen('unlockReport'); }} />;
  if (screen === 'play' && game && you) return <Play game={game} you={you} mode={mode} onPoints={n => setPoints(p => p + n)} points={points} onEnd={r => { setResult(r); setScreen('unlockReport'); }} onQuit={() => setScreen('home')} />;
  if (screen === 'single' && game && you && single && result) return <Play key={single.start + single.kind} game={game} you={you} mode="guided" single={single} initReviews={result.reviews} onPoints={n => setPoints(p => p + n)} points={points} onEnd={() => setScreen('report')} onQuit={() => setScreen('report')} />;
  if (screen === 'unlockReport') return cost(1) ? <Unlock hooks={hooks} need={REPORT_COST} title="📊 Answer to open your Blunder Report" ja="英語に答えてレポートを開こう！" onAnswer={english} onOpen={() => setScreen('report')} /> : <AutoGo go={() => setScreen('report')} />;
  if (screen === 'report' && game && you && result) return <Report game={game} you={you} result={result} points={points} mode={mode} onCinema={(gid: string) => toCinema(gid, 'report')} onPractice={(id: string) => { setOpenStart(id); setScreen(openOK || teacherMode ? 'openings' : 'unlockOpen'); }} onJump={jump} onDeck={() => { setDeckAll(true); setScreen('deck'); }} onFinish={finish} onAgain={() => setScreen('home')} onDash={() => setScreen('patterns')} onDrill={toDrill} />;
  if (screen === 'deck') return <Deck all={deckAll} onBack={() => { setDeckAll(false); setScreen('home'); }} onPoints={n => setPoints(p => p + n)} />;
  if (screen === 'patterns') return <RadarDash K={K} store={store} stats={loadStats()} onDrill={toDrill} onBack={() => setScreen(game && result ? 'report' : 'home')} onReset={() => { store.del(K('stats')); store.del(K('deck')); store.del(K('games')); store.del(K('mistakes')); store.del(K('streak')); store.del(K('archive')); store.del(K('glog')); store.del(K('mirror')); store.del(K('batch.q')); COACH_KEYS.forEach(k => store.del(K(k))); store.del(K('mastery')); store.del(K('mastery.today')); store.del(K('theatre')); store.del(K('cinema')); setScreen('home'); }} />;
  if (screen === 'unlockOpen') return cost(1) && !openOK ? <Unlock hooks={hooks} need={OPENING_COST} title="📖 Answer to unlock an opening lesson" ja="英語に答えてオープニング練習を開こう！" onAnswer={english} onOpen={() => { setOpenOK(true); setScreen('openings'); }} /> : <AutoGo go={() => setScreen('openings')} />;
  if (screen === 'openings') return <OpeningsTab K={K} start={openStart} onPoints={n => setPoints(p => p + n)} onBack={() => { setOpenStart(null); setScreen(game && result ? 'report' : 'home'); }} />;
  if (screen === 'unlockSpar') return cost(1) && !sparOK ? <Unlock hooks={hooks} need={SPAR_COST} title="⚔️ Answer to unlock a sparring game" ja="英語に答えて実戦トレーニングを開こう！" onAnswer={english} onOpen={() => { setSparOK(true); setScreen('spar'); }} /> : <AutoGo go={() => setScreen('spar')} />;
  if (screen === 'spar') return <SparTab K={K} onPoints={n => setPoints(p => p + n)} onBack={() => setScreen('home')} onEnd={(g, y, r) => { setGame(g); setYou(y); setResult(r); setSparOK(false); setMirrorNext('unlockReport'); setScreen('mirror'); }} />;
  if (screen === 'unlockBlink') return cost(1) && !blinkOK ? <Unlock hooks={hooks} need={BLINK_COST} title="👁️ Answer to unlock the Blink Test" ja="英語に答えてまばたきテストを開こう！" onAnswer={english} onOpen={() => { setBlinkOK(true); setScreen('blink'); }} /> : <AutoGo go={() => setScreen('blink')} />;
  if (screen === 'blink') return <BlinkTab K={K} onPoints={n => setPoints(p => p + n)} onBack={() => setScreen('home')} />;
  if (screen === 'unlockDrill') return cost(1) && !drillOK ? <Unlock hooks={hooks} need={DRILL_COST} title="🧩 Answer to unlock Shape drills" ja="英語に答えて形のトレーニングを開こう！" onAnswer={english} onOpen={() => { setDrillOK(true); setScreen('drill'); }} /> : <AutoGo go={() => setScreen('drill')} />;
  if (screen === 'drill') return <DrillTab K={K} start={drillStart} onPoints={n => setPoints(p => p + n)} onBack={() => { setDrillStart(null); setScreen(game && result ? 'report' : 'home'); }} />;
  /* 🗂️ 🗣️ 💾 Batch 2 (the teacher's own games) */
  const openGame = (pgn: string, y: 'w' | 'b') => { const g = parsePGN(pgn)[0]; if (!g) return; setGame(g); setYou(y); setResult(null); setScreen('auto'); };
  const trainDrill = (d: string) => { if (d === 'shapes') toDrill(null); else if (d === 'openings') setScreen(openOK || teacherMode ? 'openings' : 'unlockOpen'); else if (d === 'deck') { setDeckAll(true); setScreen('deck'); } else setScreen('unlockSpar'); };
  if (screen === 'batch' && teacherMode) return <BatchTab K={K} store={store} onReport={() => setScreen('coach')} onBack={() => setScreen('home')} />;
  if (screen === 'coach' && teacherMode) return <CoachView K={K} store={store} onOpenGame={openGame} onDrill={trainDrill} onTree={() => setScreen('tree')} onBack={() => setScreen('home')} />;
  if (screen === 'tree') return <FamilyTree K={K} store={store} onBack={() => setScreen(teacherMode ? 'coach' : 'home')} />;
  if (screen === 'lab') return <LabTab K={K} store={store} onPoints={(n: number) => setPoints(p => p + n)} onBack={() => setScreen('home')} />;
  if (screen === 'itd') return <ThreatTab K={K} store={store} onPoints={(n: number) => setPoints(p => p + n)} onBack={() => setScreen('home')} />;
  if (screen === 'nemesis') return <NemesisTab K={K} store={store} onPoints={(n: number) => setPoints(p => p + n)} onBack={() => setScreen('home')} />;
  if (screen === 'progress') return <ProgressTab K={K} store={store} stats={loadStats()} onOpenGame={(gid: string) => { const a = store.get<any[]>(K('archive'), []).find((x: any) => x.id === gid); if (a) openGame(pgnOf(a), a.you); }} onBack={() => setScreen('home')} />;
  /* ♟️ the Personal Head Coach: this profile's games, mistakes and training, one screen */
  const goFrom = (w: LinkKind | 'cinema', shape?: string) => { if (w === 'cinema') { toCinema(shape || null, 'home'); return; } if (w === 'theatre') { setTheatreSkill(shape || null); setScreen('theatre'); return; } if (w === 'deck') { setDeckAll(true); setScreen('deck'); } else if (w === 'drill') toDrill((shape as Shape) || null); else if (w === 'lab' || w === 'itd' || w === 'nemesis') { if (drillOK || teacherMode) setScreen(w); else toDrill(null); } else if (w === 'openings') setScreen(openOK || teacherMode ? 'openings' : 'unlockOpen'); else if (w === 'spar') setScreen('unlockSpar'); else setScreen('unlock'); };
  const openArch = (gid: string) => { const a = store.get<any[]>(K('archive'), []).find((x: any) => x.id === gid); if (a) openGame(pgnOf(a), a.you); };
  if (screen === 'headcoach') return <HeadCoachTab K={K} legacyK={LEGACY_K} store={store} owner={owner} onPoints={(n: number) => setPoints(p => p + n)} onGo={goFrom} onMastery={() => setScreen('mastery')} onOpenGame={openArch} onCinema={(gid: string) => toCinema(gid, 'headcoach')} onBack={() => setScreen('home')} />;
  /* ♟️ the Chess Mastery System: learn · practise · remember · prove it in games (the Head Coach's focus counts double) */
  if (screen === 'mastery') return <MasteryTab K={K} store={store} owner={owner} headCoach={(loadCoach(store, K).prog || { area: null }).area} onPoints={(n: number) => setPoints(p => p + n)} onGo={goFrom} onOpenGame={openArch} onBack={() => setScreen('home')} />;
  /* 🎭 the Chess Lesson Theatre: animated lessons + the student's own games as lessons (results go to the Mastery System) */
  if (screen === 'theatre') return <Suspense fallback={<div className="rb-wrap"><CuteLoader icon="theatre" emoji="🎭" label="Opening the Lesson Theatre…" ja="" /></div>}><ChessLessonTheatre K={K} store={store} owner={owner} skill={theatreSkill} onPoints={(n: number) => setPoints(p => p + n)} onGo={(w: string) => { if (w === 'mastery') setScreen('mastery'); else if (w === 'cinema') toCinema(null, 'theatre'); else goFrom(w as LinkKind); }} onBack={() => { setTheatreSkill(null); setScreen('home'); }} /></Suspense>;
  /* 🎬 My Game Cinema: one finished game as an animated story in seven chapters + 🧠 insights across games (results go to the Mastery System) */
  if (screen === 'cinema') return <Suspense fallback={<div className="rb-wrap"><CuteLoader icon="cinema" emoji="🎬" label="Opening My Game Cinema…" ja="" /></div>}><GameCinema key={cinema.gid || 'list'} K={K} store={store} owner={owner} gid={cinema.gid} onPoints={(n: number) => setPoints(p => p + n)}
    onGo={(w: string, arg?: string) => { if (w === 'mastery') setScreen('mastery'); else if (w === 'headcoach') setScreen('headcoach'); else goFrom(w as LinkKind, arg); }}
    onOpening={(id: string) => { setOpenStart(id); setScreen(openOK || teacherMode ? 'openings' : 'unlockOpen'); }}
    onBack={() => setScreen(cinema.from === 'report' && game && result ? 'report' : cinema.from === 'headcoach' ? 'headcoach' : cinema.from === 'theatre' ? 'theatre' : 'home')} /></Suspense>;
  if (screen === 'backup' && L && L.teacher) return <BackupTab K={K} store={store} profile={teacherMode ? 'teacher' : 'students'} onBack={() => setScreen('home')} />;
  if (screen === 'games') return <Games onBack={() => setScreen('home')} onCinema={(gid: string) => toCinema(gid, 'games')} onOpen={g => { const pg = parsePGN(g.pgn)[0]; if (!pg) return; setGame(pg); setYou(g.you); setResult({ reviews: g.reviews, saves: g.saves, steps: g.steps, checked: g.checked || {}, deep: g.deep || 0 }); setScreen('report'); }} />;

  return (
    <div className="rb-wrap">
      <div className="rb-hero">
        <h2>🛡️ Blunder Radar</h2>
        <p className="rb-sub">Play Chess: Train Your Blunder Radar <span lang="ja">ブランダー（大悪手）レーダーをきたえよう</span></p>
        <p className="rb-habit">“What did my opponent change? What are the <b className="c-blue">checks</b>, <b className="c-orange">captures</b>, <b className="c-purple">threats</b> and <b className="c-yellow">loose pieces</b>? What is their best reply after my move?”</p>
      </div>
      <div className="rb-maintabs" role="tablist"><button role="tab" aria-selected="true" className="rb-tab on">🛡️ Blunder Radar</button><button role="tab" aria-selected="false" className="rb-tab" onClick={() => setScreen('unlockSpar')}>⚔️ Sparring {teacherMode || sparOK ? '' : `🎟️${SPAR_COST}`}</button><button role="tab" aria-selected="false" className="rb-tab" onClick={() => setScreen('unlockBlink')}>👁️ Blink {teacherMode || blinkOK ? '' : `🎟️${BLINK_COST}`}</button><button role="tab" aria-selected="false" className="rb-tab" onClick={() => setScreen('unlockOpen')}>📖 Openings {teacherMode || openOK ? '' : `🎟️${OPENING_COST}`}</button></div>
      {L && L.teacher && <div className="rb-prof" role="radiogroup" aria-label="Whose games">
        <button role="radio" aria-checked={prof === 's'} className={'rb-tab' + (prof === 's' ? ' on' : '')} onClick={() => { setProf('s'); store.set('radar.profile', 's'); }}>👥 Students on this device</button>
        <button role="radio" aria-checked={prof === 't'} className={'rb-tab' + (prof === 't' ? ' on' : '')} onClick={() => { setProf('t'); store.set('radar.profile', 't'); }}>👨‍🏫 My own games</button>
        {teacherMode && <p className="u-small">🔒 Only in teacher mode. Your games, stats and cards are kept apart from the students’. No questions needed.</p>}
        {teacherMode && <div className="rb-sfbox"><button className={'rb-tab' + (sf === 'ready' ? ' on' : '')} onClick={() => void sfEnable(sf === 'off' || sf === 'failed')}>🐟 Stockfish: {sf === 'ready' ? `ON (${sfWhere()})` : sf === 'loading' ? 'loading… (first time can take 10–30 s)' : sf === 'failed' ? 'could not load — tap to retry' : 'OFF'}</button>
          <p className="u-small">Teacher only: Stockfish checks your game moves, the graph and accuracy (stronger than the Radar engine). Students always use the Radar engine.{sf === 'failed' && sfWhy() ? <><br />⚠️ {sfWhy()}</> : null}{sf === 'failed' ? ' To make it work offline and reliably, put stockfish-18-lite-single.js and stockfish-18-lite-single.wasm in the app’s public folder (see NEXT-CHAT-PROMPT-ADD.md).' : ''}</p></div>}
      {L && L.teacher && <SyncLine onBackup={() => setScreen('backup')} />}
      </div>}
      <p className="rb-rank">{R.rank.icon} <b>{R.rank.name}</b> <span lang="ja" className="u-small">{R.rank.ja}</span>{S.stepsAll ? <span className="u-small"> · CCT-L {R.pct}% · {S.games} game{S.games === 1 ? "" : "s"}</span> : null}{R.next && <span className="u-small rb-next-rank"> → next: {R.next.icon} {R.next.need}</span>}</p>
      <div className="rb-modes" role="radiogroup" aria-label="Mode">
        {(Object.keys(MODES) as Mode[]).map(m => (
          <button key={m} role="radio" aria-checked={mode === m} className={'rb-mode' + (mode === m ? ' on' : '')} onClick={() => { setMode(m); store.set('radar.mode', m); }}>
            <span className="rb-mi">{MODES[m].icon}</span><b>{MODES[m].name}</b> <span lang="ja" className="u-small">{MODES[m].ja}</span><span className="u-small">{MODES[m].desc}</span><span className="u-small">{teacherMode ? '👨‍🏫 no questions' : `🎟️ ${MODES[m].cost} questions`}</span>
          </button>
        ))}
      </div>
      <div className="u-row">
        <button className="u-btn u-main rb-big" onClick={() => setScreen('unlock')}>📥 Review {teacherMode ? 'one of my games' : 'my game'} ▶</button>
        <button className="u-btn rb-big hc-homebtn" onClick={() => setScreen('headcoach')}>♟️ My Head Coach <span lang="ja" className="u-small">コーチ</span></button>
        <button className="u-btn rb-big hc-homebtn ms-homebtn" onClick={() => setScreen('mastery')}>🏆 Chess Mastery <span lang="ja" className="u-small">マスタリー</span></button>
        <button className="u-btn rb-big hc-homebtn lt-homebtn" onClick={() => { setTheatreSkill(null); setScreen('theatre'); }}>🎭 Lesson Theatre <span lang="ja" className="u-small">見て学ぶ</span></button>
        <button className="u-btn rb-big hc-homebtn lt-homebtn gc-homebtn" onClick={() => toCinema(null, 'home')}>🎬 My Game Cinema <span lang="ja" className="u-small">対局シネマ</span></button>
      </div>
      {owner.kind === 'student' && <p className="u-small u-center">🎒 Signed in as <b>{owner.label}</b>: your games, mistakes and coaching are your own on every device you sign in on.</p>}
      <div className="u-row">
        <button className="u-btn" onClick={() => setScreen('games')} disabled={!nGames}>📚 My games {nGames ? `(${nGames})` : ''}</button>
        <button className="u-btn" onClick={() => setScreen('deck')} disabled={!allDeck}>🔁 Fix my blunders {allDeck ? `(${deckN} due)` : ''}</button>
        <button className="u-btn" onClick={() => setScreen('patterns')}>📈 My mistake dashboard</button>
        {teacherMode && <button className="u-btn" onClick={() => setScreen('batch')}>🗂️ Analyse my last games</button>}
        {teacherMode && <button className="u-btn" onClick={() => setScreen('coach')}>🗣️ Honest Coach report{nArch ? ` (${nArch})` : ''}</button>}
        {store.get<any[]>(K('mistakes'), []).length > 0 && <button className="u-btn" onClick={() => setScreen('tree')}>🌳 Mistake family tree</button>}
        {store.get<any[]>(K('mistakes'), []).length > 0 && <>
          <button className="u-btn" onClick={() => (drillOK || teacherMode) ? setScreen('lab') : toDrill(null)}>🧪 Candidate Lab</button>
          <button className="u-btn" onClick={() => (drillOK || teacherMode) ? setScreen('itd') : toDrill(null)}>👁️ Threat Detector</button>
          <button className="u-btn" onClick={() => (drillOK || teacherMode) ? setScreen('nemesis') : toDrill(null)}>👿 Nemesis</button>
          <button className="u-btn" onClick={() => setScreen('progress')}>📈 Progress Report</button></>}
        {L && L.teacher && <button className="u-btn" onClick={() => setScreen('backup')}>💾 Backup</button>}
        <button className="u-btn" onClick={() => toDrill(null)}>🧩 Shape drills {teacherMode || drillOK ? '' : `🎟️${DRILL_COST}`}</button>
        {points > 0 && <button className="u-btn" onClick={finish}>🏁 Finish ({points} pts)</button>}
      </div>
      <p className="u-small u-center">Games from <b>chess.com</b> or <b>Lichess</b> (your username), a pasted PGN, a .pgn file, or a sample game. <span lang="ja">chess.com・Lichessの名前、PGN、サンプルで練習できるよ。</span></p>
    </div>
  );
}
function AutoGo({ go }: { go: () => void }) { useEffect(() => { go(); }, []); return null; } // eslint-disable-line react-hooks/exhaustive-deps

/* ---------------- 📚 my games (this profile, this device) ---------------- */
function Games({ onBack, onOpen, onCinema }: { onBack: () => void; onOpen: (g: Saved) => void; onCinema?: (gid: string) => void }) {
  const [list, setList] = useState<Saved[]>(loadGames);
  return (
    <div className="rb-wrap">
      <h3 className="u-center">📚 My games <span lang="ja" className="u-small">自分の対局</span></h3>
      {!list.length && <p className="u-center">No games yet.</p>}
      <div className="rb-list">{list.map(g => { const idx = Object.keys(g.reviews).map(Number); const c = (l: string) => idx.filter(i => g.reviews[i].label === l).length;
        return <div key={g.id} className="rb-gitem"><button className="rb-item-btn" onClick={() => onOpen(g)}><b>{g.you === 'w' ? '⚪' : '⚫'} {g.title}</b><span className="u-small">{g.date} · 🔴 {c('blunder')} 🟠 {c('mistake')} 🟡 {c('inaccuracy')} · CCT-L {g.steps.all ? Math.round(100 * g.steps.ok / g.steps.all) : 0}%</span></button>
          {onCinema && <button className="u-btn" aria-label={`Watch ${g.title} in My Game Cinema`} title="🎬 My Game Cinema" onClick={() => onCinema(g.id)}>🎬</button>}
          <button className="u-btn rb-del" aria-label="Delete" onClick={() => { const n = list.filter(x => x.id !== g.id); setList(n); store.set(K('games'), n); }}>🗑️</button></div>; })}</div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- load a game ---------------- */
function Loader({ onPick, onBack }: { onPick: (r: GameRef, g: Game) => void; onBack: () => void }) {
  const [tab, setTab] = useState<'chesscom' | 'lichess' | 'paste' | 'file' | 'sample'>(() => store.get('radar.tab', 'chesscom'));
  const [name, setName] = useState(() => store.get(K('cc'), '')); const [li, setLi] = useState(() => store.get(K('li'), ''));
  const [link, setLink] = useState(''); const [text, setText] = useState('');
  const [list, setList] = useState<GameRef[] | null>(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const go = (t: typeof tab) => { setTab(t); store.set('radar.tab', t); setList(null); setErr(''); };
  const pick = (r: GameRef) => { const g = parsePGN(r.pgn)[0]; if (!g) { setErr('No moves found in this game.'); return; } if (g.error) { setErr(g.error); return; } if (g.plies.length < 2) { setErr('This game is too short.'); return; } onPick(r, g); };
  const run = async (f: () => Promise<GameRef[]>, site: string) => { setBusy(true); setErr(''); setList(null); try { const l = await f(); if (!l.length) setErr(`No games found on ${site}.`); setList(l); } catch (e) { setErr(friendlyError(e, site)); } setBusy(false); };
  const fromText = (t: string) => { const l = splitRefs(t, 'paste'); if (!l.length) { setErr('Paste a PGN first. PGNをはりつけてね。'); return; } if (l.length === 1) pick(l[0]); else setList(l); };
  return (
    <div className="rb-wrap">
      <div className="rb-tabs" role="tablist">
        {[['chesscom', '♟️ chess.com'], ['lichess', '🐴 Lichess'], ['paste', '📋 Paste PGN'], ['file', '📁 .pgn file'], ['sample', '📚 Samples']].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={'rb-tab' + (tab === k ? ' on' : '')} onClick={() => go(k as any)}>{l}</button>)}
      </div>
      {tab === 'chesscom' && <form className="rb-form" onSubmit={e => { e.preventDefault(); store.set(K('cc'), name); void run(async () => link.trim() ? [await chessComByUrl(link, name)].filter(Boolean) as GameRef[] : chessComGames(name), 'chess.com'); }}>
        <label>chess.com username <span lang="ja" className="u-small">ユーザー名</span><input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. renji_tsukuba" autoCapitalize="off" autoCorrect="off" spellCheck={false} /></label>
        <label className="u-small">Game link (optional) <input value={link} onChange={e => setLink(e.target.value)} placeholder="https://www.chess.com/game/live/…" /></label>
        <button className="u-btn u-main" disabled={busy || !name.trim()}>{busy ? '⏳ Looking…' : '🔍 Find my games'}</button>
        <p className="u-small">Your newest games (this month and last month). Today’s very newest game can take a little time to appear; if it is missing, use chess.com → Share → PGN → Copy, then 📋 Paste.</p>
      </form>}
      {tab === 'lichess' && <form className="rb-form" onSubmit={e => { e.preventDefault(); store.set(K('li'), li); void run(() => lichessGames(li), 'Lichess'); }}>
        <label>Lichess username or game link <input value={li} onChange={e => setLi(e.target.value)} placeholder="username or https://lichess.org/abcd1234" autoCapitalize="off" autoCorrect="off" spellCheck={false} /></label>
        <button className="u-btn u-main" disabled={busy || !li.trim()}>{busy ? '⏳ Looking…' : '🔍 Find games'}</button>
      </form>}
      {tab === 'paste' && <div className="rb-form"><textarea value={text} onChange={e => setText(e.target.value)} rows={7} placeholder={'[Event "Live Chess"]\n…\n1. e4 e5 2. Nf3 Nc6 …'} /><button className="u-btn u-main" onClick={() => fromText(text)}>✅ Load</button></div>}
      {tab === 'file' && <div className="rb-form"><input type="file" accept=".pgn,.txt,application/x-chess-pgn,text/plain" onChange={async e => { const f = e.target.files && e.target.files[0]; if (!f) return; if (f.size > 3e6) { setErr('This file is too big (3 MB max).'); return; } fromText(await f.text()); }} /></div>}
      {tab === 'sample' && <div className="rb-list">{SAMPLES.map((s, i) => <button key={i} className="rb-item" onClick={() => pick(s)}><b>{/Event "([^"]+)"/.exec(s.pgn)?.[1] || 'Sample'}</b><span className="u-small">You play {s.you === 'w' ? '⚪ White' : '⚫ Black'}</span></button>)}</div>}
      {err && <p className="rb-err" role="alert">{err}</p>}
      {list && list.length > 0 && <div className="rb-list">{list.map((r, i) => <button key={i} className="rb-item" onClick={() => pick(r)}><b>{r.you === 'w' ? '⚪' : r.you === 'b' ? '⚫' : '♟️'} {r.white} vs {r.black}</b><span className="u-small">{r.result} {r.speed ? '· ' + r.speed : ''} {r.when ? '· ' + r.when : ''}</span></button>)}</div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

function ColorPick({ game, hint, onPick, onBack }: { game: Game; hint?: 'w' | 'b'; onPick: (c: 'w' | 'b') => void; onBack: () => void }) {
  const H = game.headers;
  return (
    <div className="rb-wrap rb-color">
      <p className="u-small u-center">{gameTitle(game)}</p>
      <h3 className="u-center">Which color did you play? <span lang="ja">あなたはどっちの色？</span></h3>
      <div className="rb-cbtns">
        <button className={'rb-cbtn w' + (hint === 'w' ? ' hint' : '')} onClick={() => onPick('w')}><span className="rb-cpiece"><Piece p="K" /></span>White<small>{H.White || ''}</small></button>
        <button className={'rb-cbtn b' + (hint === 'b' ? ' hint' : '')} onClick={() => onPick('b')}><span className="rb-cpiece"><Piece p="k" /></span>Black<small>{H.Black || ''}</small></button>
      </div>
      {hint && <p className="u-small u-center">The site says you were {hint === 'w' ? 'White' : 'Black'}. Tap your color to start.</p>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- double tap helper (touch + mouse) ---------------- */
function useDoubleTap(onSingle: (k: number) => void, onDouble: (k: number) => void) {
  const last = useRef<{ k: number; t: number } | null>(null); const timer = useRef<any>(0);
  return (k: number) => {
    const now = Date.now(); const L = last.current;
    if (L && L.k === k && now - L.t < 380) { clearTimeout(timer.current); last.current = null; onDouble(k); return; }
    last.current = { k, t: now }; clearTimeout(timer.current); timer.current = setTimeout(() => onSingle(k), 260);
  };
}

/* review of one real game move (Stockfish for the teacher, else PGN %eval, else Lichess cloud, else the Radar engine).
   Shared by the replay, the teacher's quick analysis and the 🪞 Mirror report. */
async function reviewPly(game: Game, fens: string[], i: number): Promise<Review> {
  const P = game.plies[i]; let ext: Ext | undefined;
  const prev = game.plies[i - 1];
  const toCp = (p: any) => p.mate !== undefined ? Math.sign(p.mate) * (MATE - Math.abs(p.mate) * 2) : p.eval;
  const sf = sfActive() ? await sfPair(fens[i], fens[i + 1]) : null;
  if (sf) ext = sf;
  else if (prev && (prev.eval !== undefined || prev.mate !== undefined) && (P.eval !== undefined || P.mate !== undefined)) ext = { before: toCp(prev), after: toCp(P), from: 'pgn' };
  else if (i < 30 && typeof navigator !== 'undefined' && navigator.onLine !== false) {
    const [a, b] = await Promise.all([cloudEval(fens[i]), cloudEval(fens[i + 1])]);
    if (a && b) ext = { before: a.cp, after: b.cp, best: a.best, from: 'cloud' };
  }
  await wait(30); // let the "scanning" message paint before the engine works
  return reviewMove(fens[i], P.move, { spent: P.spent, ext });
}

/* ---------------- the replay with CCT-L stops ---------------- */
type Phase = 'auto' | 'scan' | 'pause' | 'check' | 'reveal' | 'end';
type PlayResult = { reviews: Record<number, Review>; saves: number; steps: { ok: number; all: number }; checked: Record<number, boolean>; deep: number };
const bumpStreak = (done: boolean) => { const S = store.get<{ cur: number; best: number }>(K('streak'), { cur: 0, best: 0 }); const cur = done ? S.cur + 1 : 0; store.set(K('streak'), { cur, best: Math.max(S.best, cur) }); };
function Play({ game, you, mode, onPoints, points, onEnd, onQuit, single, initReviews }: { game: Game; you: 'w' | 'b'; mode: Mode; single?: { start: number; banner: string; kind: 'recheck' | 'punish' } | null; initReviews?: Record<number, Review>; onPoints: (n: number) => void; points: number; onEnd: (r: PlayResult) => void; onQuit: () => void }) {
  const fens = useMemo(() => { const out = game.plies.map(p => p.fenBefore); const B = new Board(game.plies[game.plies.length - 1].fenBefore); B.make(game.plies[game.plies.length - 1].move); out.push(B.fen()); return out; }, [game]);
  const mine = (i: number) => new Board(fens[i]).turn === you;
  const [ply, setPly] = useState(single ? single.start : 0); const [phase, setPhase] = useState<Phase>('auto');
  const [gidNow] = useState(() => resolveGameId(game, you, store.get<any[]>(K('games'), []))); // 🔁 for "you made this mistake before"
  const [reviews, setReviews] = useState<Record<number, Review>>(() => initReviews || {}); const [checked, setChecked] = useState<Record<number, boolean>>(() => { const c: Record<number, boolean> = {}; if (single && initReviews) Object.keys(initReviews).forEach(k => { if (+k < single.start) c[+k] = false; }); return c; });
  const evals = useGameEvals(fens[0] + '|' + game.plies.map(p => p.uci).join(' '), fens);
  const [view, setView] = useState<number | null>(null); const [why, setWhy] = useState<number | null>(null);
  const [saves, setSaves] = useState(0); const [steps, setSteps] = useState({ ok: 0, all: 0 }); const [deepN, setDeepN] = useState(0);
  const [speed, setSpeed] = useState<number>(() => store.get('radar.speed', 700));
  const [paused, setPaused] = useState(false);
  const [theme, setTheme] = useState<string>(readTheme); const nextTheme = () => { const ks = Object.keys(THEMES); const t = ks[(ks.indexOf(theme) + 1) % ks.length]; setTheme(t); saveTheme(t); };
  /* checklist state */
  const [flow, setFlow] = useState<'normal' | 'deep'>('normal'); const [si, setSi] = useState(0);
  const [F, setF] = useState<Facts | null>(null); const [ans, setAns] = useState<any>(null); const [picked, setPicked] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null); const [intent, setIntent] = useState<Move | null>(null); const [guess, setGuess] = useState<Move | 'none' | null>(null); const [intRev, setIntRev] = useState<Review | null>(null);
  const [change, setChange] = useState<Change | null>(null); const [idea, setIdea] = useState<any>(null); const [simple, setSimple] = useState<any>(null);
  const [resource, setResource] = useState<{ yes: boolean; what: string } | null>(null); const [showLine, setShowLine] = useState(false);
  const [deepMine, setDeepMine] = useState<any>(null); const [deepTheirs, setDeepTheirs] = useState<any>(null); const [cands, setCands] = useState<{ m: Move; san: string }[]>([]); const [results, setResults] = useState<CandResult[] | null>(null);
  const [reasons, setReasons] = useState<{ id: string; text: string }[]>([]); const [rapidStart, setRapidStart] = useState(0);
  const [busy, setBusy] = useState('');
  /* 🗺️ Danger Map (v7) */
  const [DM, setDM] = useState<DangerMap | null>(null); const [layers, setLayers] = useState<Layer[]>([]); const [xray, setXray] = useState(false); const [focus, setFocus] = useState(false);
  const clearMap = () => { setLayers([]); setXray(false); setFocus(false); };
  const base0: Step[] = flow === 'deep' ? DEEP_STEPS : mode === 'rapid' ? RAPID_STEPS : GUIDED_STEPS;
  const STEPS: Step[] = ply === 0 ? base0.filter(x => x !== 'changed' && x !== 'idea') : base0; /* move 1: nothing has changed yet */
  const step: Step = STEPS[si];
  const H = game.headers; const baseClock = +(String(H.TimeControl || '').split('+')[0] || 0) || undefined;

  /* review of the real game move (Stockfish for the teacher, else PGN %eval, else Lichess cloud, else the Radar engine) */
  const reviewGame = async (i: number): Promise<Review> => {
    if (reviews[i]) return reviews[i];
    const r = await reviewPly(game, fens, i);
    setReviews(x => ({ ...x, [i]: r })); return r;
  };

  /* the pause: decide between the normal check and 🧠 Deep Think */
  const enterPause = () => {
    const i = ply; const facts = cctl(fens[i], i > 0 ? fens[i - 1] : undefined, i > 0 ? game.plies[i - 1].move : undefined); setF(facts);
    try { setDM(dangerMap(fens[i], facts)); } catch { setDM(null); } clearMap();
    const myLast = game.plies[i - 2]; const sw = evals[i] && evals[i - 1] ? Math.abs(evals[i].cp - evals[i - 1].cp) : 0;
    setReasons(mode === 'rapid' ? [] : deepTriggers(fens[i], facts, { evalSwing: Math.min(sw, 2000), clockLeft: myLast?.clk, base: baseClock }));
    setPhase('pause');
  };
  /* auto replay */
  const live = useRef(true); useEffect(() => () => { live.current = false; }, []);
  useEffect(() => {
    if (phase !== 'auto' || paused || view !== null) return undefined;
    if (ply >= game.plies.length) { setPhase('end'); sfx.win(); return undefined; }
    if (!mine(ply)) { const t = setTimeout(() => { setPly(p => p + 1); sfx.tick(); }, speed); return () => clearTimeout(t); }
    if (mode !== 'critical' || single) { enterPause(); return undefined; }
    setPhase('scan'); setBusy('📡 Radar scanning…'); const at = ply;
    void (async () => {
      const r = await reviewGame(at); if (!live.current) return; setBusy('');
      if (isCritical(fens[at], game.plies[at].move, game.plies[at - 1]?.move, r)) { enterPause(); return; }
      setChecked(c => ({ ...c, [at]: false })); if (r.label === 'best' || r.label === 'good') onPoints(2);
      setTimeout(() => { if (live.current) { setPly(at + 1); setPhase('auto'); } }, speed);
    })();
    return undefined;
  }, [phase, ply, paused, view]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetCheck = () => { setAns(null); setPicked([]); setSel(null); setIntent(null); setGuess(null); setIntRev(null); setSimple(null); setResource(null); setShowLine(false); setCands([]); setResults(null); };
  const startCheck = (kind: 'normal' | 'deep') => {
    const i = ply; const facts = F || cctl(fens[i], i > 0 ? fens[i - 1] : undefined, i > 0 ? game.plies[i - 1].move : undefined);
    setF(facts); setFlow(kind); setSi(0); resetCheck(); clearMap(); if (!DM) { try { setDM(dangerMap(fens[i], facts)); } catch { /* */ } }
    if (i > 0) { const last = game.plies[i - 1].move; setChange(whatChanged(fens[i - 1], fens[i], last, facts)); setIdea(oppIdea(fens[i - 1], fens[i], last, facts)); } else { setChange(null); setIdea(null); }
    if (kind === 'deep') { setDeepMine(weaknesses(fens[i], 'me')); setDeepTheirs(weaknesses(fens[i], 'them')); setDeepN(n => n + 1); }
    setRapidStart(mode === 'rapid' && kind === 'normal' ? Date.now() : 0);
    setPhase('check'); sfx.good();
  };
  const scoreStep = (ok: boolean) => { setSteps(s => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 })); if (ok) { onPoints(10); sfx.good(); } else sfx.bad(); };
  const nextStep = () => { setAns(null); setSel(null); setPicked([]); /* tapped pieces belong to one step only */ if (si + 1 < STEPS.length) setSi(si + 1); else void reveal(); };
  const goStep = (name: Step) => { const k = STEPS.indexOf(name); if (k >= 0) { setAns(null); setSel(null); setPicked([]); setSi(k); } };
  const reveal = async (line = false) => {
    setShowLine(line); setBusy('📡 Radar scanning…'); setPhase('scan');
    const r = await reviewGame(ply); setBusy('');
    setChecked(c => ({ ...c, [ply]: true })); if (!single) bumpStreak(true);
    const myMove = intRev; // the radar move (or the best Deep Think candidate)
    if (myMove && (myMove.label === 'best' || myMove.label === 'good') && (r.label === 'mistake' || r.label === 'blunder')) { setSaves(s => s + 1); onPoints(30); }
    if (r.label === 'best' || r.label === 'good') onPoints(5);
    setPhase('reveal'); r.label === 'blunder' ? sfx.bad() : sfx.good();
  };
  const cont = () => { if (single) { onQuit(); return; } setF(null); setDM(null); clearMap(); resetCheck(); setFlow('normal'); setPly(p => p + 1); setPhase('auto'); };
  const skip = async () => { setBusy('📡 Radar scanning…'); setPhase('scan'); await reviewGame(ply); setBusy(''); setChecked(c => ({ ...c, [ply]: false })); if (!single) bumpStreak(false); cont(); };
  /* your intended move chosen → check it, then the simple-move reminder if it is complicated */
  const chooseIntent = (m: Move) => {
    setIntent(m); setSel(null); sfx.tick(); setBusy('📡 Checking your move…');
    setTimeout(() => { const R = reviewMove(fens[ply], m); setIntRev(R); setBusy(''); const why = complexMove(fens[ply], m); if (why) setSimple({ reason: why, list: null }); else { setSimple(null); nextStep(); } }, 30);
  };
  const answerReply = (g: Move | 'none') => {
    const R = intRev!; const safe = R.label === 'best' || R.label === 'good';
    const ok = g === 'none' ? safe : !!R.reply && (uci(g) === uci(R.reply) || g.to === R.reply.to);
    setAns({ ok }); scoreStep(ok);
  };

  /* board for the current moment */
  const showPly = view ?? ply; const B0 = new Board(fens[Math.min(ply, fens.length - 1)]);
  let boardFen = fens[Math.min(showPly, fens.length - 1)]; let hi: any = {}; let arrows: any[] = []; let dots: number[] = []; let last = showPly > 0 ? game.plies[showPly - 1].move : null; let onTap: ((s: number) => void) | undefined;
  const tapMove = (fen: string, done: (m: Move) => void) => { const B = new Board(fen); const legal = B.moves(); if (sel !== null) dots = legal.filter(m => m.from === sel).map(m => m.to);
    return (s: number) => { if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { setSel(null); done(m); return; } } setSel(legal.some(m => m.from === s) ? s : null); }; };
  const tapPick = (side: 'me' | 'them') => (s: number) => { const p = B0.b[s]; if (!p || p.toLowerCase() === 'k') return; const isMe = (p === p.toUpperCase()) === (you === 'w'); if ((side === 'me') !== isMe) return; setPicked(x => x.includes(s) ? x.filter(y => y !== s) : [...x, s]); };
  const mergeHi = (...hs: any[]) => { const o: any = {}; hs.forEach(h => Object.entries(h || {}).forEach(([k, v]: any) => { o[k] = [...(o[k] || []), ...v]; })); return o; };
  const weakHi = (W: any) => { const h: any = {}; W.hanging.forEach((s: number) => { h[s] = ['red']; }); W.loose.forEach((s: number) => { h[s] = [...(h[s] || []), 'yellow']; }); W.pinned.forEach((s: number) => { h[s] = [...(h[s] || []), 'purple']; }); W.over.forEach((s: number) => { h[s] = [...(h[s] || []), 'orange']; }); return h; };
  if (view === null && phase === 'check' && F) {
    if (step === 'changed' && ans && change) { const lays = change.truth.map(id => change.layer[id]); hi = mergeHi(...lays.map(l => l.hi)); arrows = lays.flatMap(l => l.arrows); }
    if (step === 'idea' && ans && last) { arrows = [{ from: last.from, to: last.to, color: 'red' }, ...F.threats.slice(0, 1).flatMap(t => t.arrows)]; }
    if (['checks', 'captures', 'threats'].includes(step) && ans !== null) ({ hi, arrows } = stepMarks(F, step as any));
    if (step === 'loose') { if (ans === null) onTap = tapPick('me'); else { const m = stepMarks(F, 'loose'); const pin = pinnedPieces(B0, you); const ov = overloaded(B0, you); hi = mergeHi(m.hi, Object.fromEntries(pin.map(s => [s, ['purple']])), Object.fromEntries(ov.map(o => [o.s, ['orange']]))); } }
    if (step === 'dmine') { if (ans === null) onTap = tapPick('me'); else hi = weakHi(deepMine); }
    if (step === 'dtheirs') { if (ans === null) onTap = tapPick('them'); else hi = weakHi(deepTheirs); }
    if (step === 'dcands') { onTap = cands.length < 3 ? tapMove(fens[ply], m => { if (!cands.some(c => uci(c.m) === uci(m))) setCands(c => [...c, { m, san: B0.san(m) }]); sfx.tick(); }) : undefined; arrows = cands.map(c => ({ from: c.m.from, to: c.m.to, color: 'green' })); }
    if (step === 'dresults' && results) arrows = results.flatMap(c => [{ from: c.m.from, to: c.m.to, color: ['best', 'good'].includes(c.rev.label) ? 'green' : 'red' }, ...(c.rev.reply ? [{ from: c.rev.reply.from, to: c.rev.reply.to, color: 'orange', dash: true }] : [])]);
    if (step === 'intent' && !intent) onTap = tapMove(fens[ply], chooseIntent);
    if (step === 'intent' && intent) arrows = [{ from: intent.from, to: intent.to, color: simple ? 'orange' : 'green' }];
    if ((step === 'reply' || step === 'confirm') && intent) { const B = new Board(fens[ply]); B.make(intent); boardFen = B.fen(); last = intent; arrows = [{ from: intent.from, to: intent.to, color: 'green' }];
      if (step === 'reply' && ans === null) onTap = tapMove(boardFen, m => { setGuess(m); answerReply(m); });
      if ((step === 'reply' && ans !== null) || (step === 'confirm' && ans)) { arrows = [{ from: intent.from, to: intent.to, color: intRev && ['best', 'good'].includes(intRev.label) ? 'green' : 'red' }]; if (intRev?.reply) arrows.push({ from: intRev.reply.from, to: intRev.reply.to, color: 'red', dash: true }); if (guess && guess !== 'none' && step === 'reply') arrows.push({ from: guess.from, to: guess.to, color: 'blue', dash: true }); } }
  }
  const showRev = view === null && phase === 'reveal' ? reviews[ply] : null;
  if (showRev) { arrows = showRev.arrows; hi = showRev.hi; boardFen = fens[ply]; }
  if (view !== null && reviews[view] && checked[view] !== undefined) { arrows = reviews[view].arrows; hi = reviews[view].hi; }
  /* ⚡ King · Lines · Loose: show what was in each answered look */
  let marks: Record<number, string> | undefined;
  if (view === null && phase === 'check' && step === 'circles' && DM && F && ans) { const M = mapMarks((['king', 'lines', 'loose'] as const).filter(c => ans[c]).flatMap(c => circleTruth(DM, F, c).items)); hi = M.hi; arrows = M.arrows; marks = M.marks; }
  /* 🗺️ the map is a coach, not an answer key: only before the checklist, while choosing a move, and after the reveal */
  const mapOK = !!DM && view === null && ply < game.plies.length && mine(ply) && (phase === 'pause' || phase === 'reveal' || (phase === 'check' && ((step === 'intent' && !intent) || (step === 'circles' && ans && Object.keys(ans).length === 3) || step === 'dresults')));
  if (mapOK && (layers.length || xray || focus)) { const M = overlay(DM!, layers, xray, focus ? DM!.top : null, fens[ply]); hi = M.hi; arrows = M.arrows; marks = M.marks; boardFen = fens[ply]; last = ply > 0 ? game.plies[ply - 1].move : null; }
  const tapChip = useDoubleTap(k => { if (k < ply || (k === ply && phase === 'reveal')) setView(v => v === k + 1 ? null : k + 1); }, k => { if (reviews[k] && checked[k] !== undefined) { setWhy(k); setView(k); say(reviews[k].lesson); } });

  const pct = Math.round(100 * ply / game.plies.length);
  const oppName = you === 'w' ? H.Black : H.White;
  const result = (): PlayResult => ({ reviews, saves, steps, checked, deep: deepN });
  const names = (s: number) => `${pieceName(B0.b[s])} ${sqName(s)}`;
  return (
    <div className="rb-wrap rb-play">
      <div className="rb-hud"><span>{MODES[mode].icon} {MODES[mode].name}</span><span>vs {oppName || 'opponent'}</span><span>⭐ {points}</span><span className="rb-prog" aria-label={`${pct}%`}><i style={{ width: pct + '%' }} /></span><button className="u-btn rb-theme" onClick={nextTheme} aria-label="Board colours">🎨 {THEMES[theme].name}</button>{sfActive() && <span className="rb-sf" title="Stockfish checks the game moves">🐟</span>}</div>
      {single && <p className="rb-banner">{single.banner}</p>}
      <div className="rb-boardrow">
        <EvalBar flip={you === 'b'} hidden={view === null && mine(Math.min(ply, game.plies.length - 1)) && ply < game.plies.length && (phase === 'pause' || phase === 'check' || phase === 'scan')} cp={(() => { const idx = view !== null ? view : phase === 'reveal' ? ply + 1 : ply; const e = evals[idx]; return e ? e.cp : null; })()} />
        <RadarBoard theme={theme} board={new Board(boardFen).b} flip={you === 'b'} hi={hi} arrows={arrows} last={last} sel={sel} dots={dots} picked={phase === 'check' && ['loose', 'dmine', 'dtheirs'].includes(step) ? picked : []} onTap={onTap} marks={marks} />
      </div>
      {view === null && phase === 'pause' && DM && <CoachQ D={DM} focus={focus} onFocus={() => setFocus(f => !f)} />}
      {mapOK && DM && <MapBar D={DM} on={layers} setOn={setLayers} xray={xray} setXray={setXray} />}
      {mapOK && DM && <MapList D={DM} on={layers} xray={xray} fen={fens[ply]} />}
      {sel !== null && view === null && <p className="rb-selname" aria-live="polite">👆 {(() => { const P = new Board(boardFen).b[sel]; return P ? `${P === P.toUpperCase() ? 'White' : 'Black'} ${pieceName(P)} on ${sqName(sel)}` : ''; })()} <span className="u-small">→ tap a green dot</span></p>}
      {view !== null && <div className="rb-viewbar"><span>👀 Looking at move {Math.ceil(view / 2)}{view % 2 ? '' : '…'}</span><button className="u-btn" onClick={() => { setView(null); setWhy(null); }}>▶ Back to the game</button></div>}

      {view === null && <div className="rb-panel" aria-live="polite">
        {busy && <p className="rb-busy">{busy}</p>}
        {phase === 'auto' && !busy && <div className="u-row"><span className="u-small">Replaying…</span><button className="u-btn" onClick={() => setPaused(p => !p)}>{paused ? '▶ Play' : '⏸ Pause'}</button><button className="u-btn" onClick={() => { const s = speed > 500 ? 350 : 900; setSpeed(s); store.set('radar.speed', s); }}>{speed > 500 ? '🐇 Faster' : '🐢 Slower'}</button></div>}
        {phase === 'pause' && <div className="rb-pause">
          <p className="u-center"><b>Your move!</b> Stop. Scan the board first. <span lang="ja">あなたの番！指す前にチェック！</span></p>
          {reasons.length > 0 ? <>
            <button className="rb-glow deep" onClick={() => startCheck('deep')}>🧠 DEEP THINK — FIND WEAKNESSES AND TARGETS</button>
            <ul className="rb-reasons">{reasons.map(r => <li key={r.id}>{r.text}</li>)}</ul>
            <div className="u-row"><button className="u-btn rb-skip" onClick={() => startCheck('normal')}>Use the normal CCT-L check</button><button className="u-btn rb-skip" onClick={() => void skip()}>⏭️ Skip this move</button></div>
          </> : <>
            <button className="rb-glow" onClick={() => startCheck('normal')}>{mode === 'rapid' ? <>⚡ King? Lines? Loose?<br />Their best forcing reply?</> : <>PAUSE — What changed?<br />CCT-L — Opponent’s best reply?</>}</button>
            <div className="u-row"><button className="u-btn rb-skip" onClick={() => void skip()}>⏭️ Skip this move</button></div>
          </>}
          <p className="u-small u-center rb-routine">{mode === 'rapid' ? 'King · Lines · Loose → Your move → Their best check, capture or threat → Safe?' : 'Pause → What changed? → Their idea? → CCT-L → Weaknesses → Simple candidates → Their best reply → Move'}</p>
          <ShapesGuide />
        </div>}
        {phase === 'check' && F && <StepCard step={step} n={si} total={STEPS.length} F={F} ans={ans} picked={picked} intRev={intRev} intent={intent} deep={flow === 'deep'}
          rapidStart={rapidStart || undefined} dmap={DM} change={change} idea={idea} simple={step === 'intent' ? simple : null} resource={resource} names={names}
          deepMine={deepMine} deepTheirs={deepTheirs} cands={cands} results={results} legalN={B0.moves().length} bestSan={step === 'dresults' && results ? (() => { const r = bestFor(fens[ply]); return r.best ? B0.san(r.best) : ''; })() : ''}
          extraL={step === 'loose' && ans ? (() => { const pin = pinnedPieces(B0, you); const ov = overloaded(B0, you); return { pinned: pin, over: ov.map(o => o.s), pinnedText: pin.map(s => `🟣 Your ${names(s)} is pinned: if it moves, something bigger behind it is lost.`), overText: ov.map(o => `🟠 Your ${names(o.s)} is the ONLY guard of ${o.guards.map(names).join(' and ')}: it is overloaded.`) }; })() : null}
          onChanged={(ids: string[]) => { const g = gradeChange(change!, ids as any); setAns({ ...g, picked: ids }); scoreStep(g.ok); }}
          onCircle={(id: string, v: boolean) => { if (!DM || !F || (ans && ans[id])) return; const T = circleTruth(DM, F, id as any); const ok = v === T.yes; setAns((a: any) => ({ ...(a || {}), [id]: { v, ok } })); scoreStep(ok); }}
          onIdea={(id: string) => { const ok = idea.truth.includes(id); setAns({ ok, id }); scoreStep(ok); }}
          onYesNo={(v: boolean) => { const truth = step === 'checks' ? F.checks.length > 0 : F.captures.length > 0; const ok = v === truth; setAns({ v, ok }); scoreStep(ok); }}
          onThreat={(c: string) => { const ok = threatAnswerOk(F, c); setAns({ c, ok }); scoreStep(ok); }}
          onPicked={() => { let ok = false; if (step === 'loose') { ok = F.loose.length === picked.length && F.loose.every(s => picked.includes(s)); } else { const W = step === 'dmine' ? deepMine : deepTheirs; const must = W.hanging; const wrong = picked.filter((s: number) => !W.all.includes(s)); ok = must.every((s: number) => picked.includes(s)) && wrong.length <= 1 && (W.all.length ? picked.some((s: number) => W.all.includes(s)) : picked.length === 0); } setAns({ ok }); scoreStep(ok); }}
          onSimpleYes={() => { setSimple(null); nextStep(); }} onSimpleOther={() => { setSimple(null); setIntent(null); setIntRev(null); }}
          onSimpleShow={() => { setBusy('📡 Finding simple safe moves…'); setTimeout(() => { setSimple((x: any) => ({ ...x, list: simpleMoves(fens[ply]) })); setBusy(''); }, 30); }}
          onSimplePick={(m: Move) => { setSimple(null); setIntent(m); setBusy('📡 Checking your move…'); setTimeout(() => { setIntRev(reviewMove(fens[ply], m)); setBusy(''); nextStep(); }, 30); }}
          onNoDanger={() => { setGuess('none'); answerReply('none'); }}
          onConfirmQ={(v: boolean) => { const R = givesResource(intRev!); setResource(R); const ok = v === R.yes; setAns({ ok }); scoreStep(ok); }}
          onChangeMove={() => { setIntent(null); setIntRev(null); setGuess(null); setResource(null); setSimple(null); goStep('intent'); }}
          onConfirm={() => void reveal(false)} onConfirmLine={() => void reveal(true)}
          onCandRemove={(i: number) => setCands(c => c.filter((_, j) => j !== i))}
          onAnalyse={() => { setSi(si + 1); setAns(null); setResults(null); setBusy('📡 Analysing your candidates…'); setTimeout(() => { const res = cands.map(c => analyseCandidate(fens[ply], c.m)); setResults(res); const top = res.slice().sort((a, b) => b.score - a.score)[0]; if (top) { setIntRev(top.rev); setIntent(top.m); } const good = res.filter(r => ['best', 'good'].includes(r.rev.label)).length; onPoints(good * 10); setBusy(''); }, 40); }}
          onNext={nextStep} />}
        {phase === 'reveal' && showLine && intRev && intRev.deep?.line && <div className="rb-card"><h4 className="rb-h">🎬 The tactical line after your move {intRev.playedSan}</h4><LineStepper line={intRev.deep.line} flip={you === 'b'} /></div>}
        {phase === 'reveal' && reviews[ply] && single && single.kind === 'punish' && <p className={'rb-res ' + (['best', 'good'].includes(reviews[ply].label) ? 'ok' : 'no')}>{['best', 'good'].includes(reviews[ply].label) ? '😈✅ In the game you punished it!' : `😈 In the game you missed the punishment. Best: ${reviews[ply].bestSan}`}{intRev ? ` · Your radar move now: ${intRev.playedSan} ${LABEL_INFO[intRev.label].icon}` : ''}</p>}
        {phase === 'reveal' && reviews[ply] && single && single.kind === 'recheck' && intRev && <p className={'rb-res ' + (['best', 'good'].includes(intRev.label) ? 'ok' : 'no')}>{['best', 'good'].includes(intRev.label) ? `🛡️ This time you chose ${intRev.playedSan}: safe! ${LABEL_INFO[intRev.label].icon}` : `This time: ${intRev.playedSan} ${LABEL_INFO[intRev.label].icon}. Look at the better move below.`}</p>}
        {phase === 'reveal' && reviews[ply] && <RepeatNote K={K} store={store} game={game} ply={ply} rev={reviews[ply]} you={you} gid={gidNow} />}
        {phase === 'reveal' && reviews[ply] && <WhyCard r={reviews[ply]} n={ply} intent={intent} intRev={intRev} you={you} onNext={cont} nextLabel={single ? '⬅ Back to the report' : 'Next ▶'} />}
        {phase === 'end' && <div className="rb-pause"><p className="u-center"><b>🏁 Game over: {game.result}</b></p><button className="rb-glow" onClick={() => onEnd(result())}>📊 Open my Blunder Report</button></div>}
      </div>}
      {why !== null && reviews[why] && <div className="rb-why" role="dialog" aria-label="Why"><WhyCard r={reviews[why]} n={why} you={you} onNext={() => { setWhy(null); setView(null); }} nextLabel="✖ Close" /></div>}

      <div className="rb-moves" aria-label="Moves. Double-tap your move to see why.">
        {game.plies.map((p, k) => { if (k > ply || (k === ply && phase !== 'reveal' && phase !== 'end')) return null; const r = reviews[k]; const isMine = mine(k); const L = r && checked[k] !== undefined ? LABEL_INFO[r.label] : null;
          return <button key={k} className={'rb-mv' + (isMine ? ' mine' : '') + (view === k + 1 ? ' on' : '')} onClick={() => tapChip(k)} title={isMine ? 'Double-tap: why?' : ''}>
            {k % 2 === 0 || k === 0 ? <i>{Math.floor(k / 2) + 1}{k % 2 ? '…' : '.'}</i> : null}{p.san}{bookMove(fens[k], p.uci) ? <span className="rb-book" title="Opening theory (book move)">📖</span> : null}{L && <span className="rb-badge" style={{ background: L.color }}>{checked[k] ? 'CCT-L ' : ''}{L.icon}</span>}</button>; })}
      </div>
      <p className="u-small u-center">Tap a move to look at it. <b>Double-tap your move</b> to see why. <span lang="ja">自分の手をダブルタップで理由が見られるよ。</span></p>
      <div className="u-row"><button className="u-btn" onClick={onQuit}>⬅ Quit</button>{phase !== 'end' && <button className="u-btn" onClick={() => onEnd(result())}>📊 Stop and see report</button>}</div>
    </div>
  );
}

/** 🎬 a small board that plays a line move by move (◀ ▶, or ▶▶ to watch) */
function LineStepper({ line, flip, good = false }: { line: any; flip: boolean; good?: boolean }) {
  const [i, setI] = useState(0); const [auto, setAuto] = useState(false); const n = line.moves.length;
  useEffect(() => { setI(0); setAuto(false); }, [line]);
  useEffect(() => { if (!auto) return undefined; if (i >= n) { setAuto(false); return undefined; } const t = setTimeout(() => setI(x => x + 1), 1100); return () => clearTimeout(t); }, [auto, i, n]);
  const m = i > 0 ? line.moves[i - 1] : null; const who = i > 0 ? line.who[i - 1] : null;
  const color = !m ? 'green' : who === 'you' ? (i === 1 && !good ? 'red' : 'blue') : (good ? 'orange' : 'red');
  return (
    <div className="rb-stepper">
      <RadarBoard small board={new Board(line.fens[i]).b} flip={flip} last={m} arrows={m ? [{ from: m.from, to: m.to, color }] : []} label="Line board" />
      <div className="rb-scap">
        <p className="u-small"><b>{i}/{n}</b> {i === 0 ? 'Start position. Press ▶' : <><b>{who === 'you' ? '🙂 You' : '😈 Them'}: {line.san[i - 1]}</b> <button className="rb-say" onClick={() => say(sanWords(line.san[i - 1]))} aria-label="Say the move">🔊</button> <i className="u-small">{sanWords(line.san[i - 1])}</i> — {line.notes[i - 1]}</>}</p>
        <div className="rb-sbtns"><button className="u-btn" onClick={() => { setAuto(false); setI(0); }} disabled={!i} aria-label="Start">⏮</button><button className="u-btn" onClick={() => { setAuto(false); setI(x => Math.max(0, x - 1)); }} disabled={!i} aria-label="Back">◀</button><button className="u-btn u-main" onClick={() => { setAuto(false); setI(x => Math.min(n, x + 1)); }} disabled={i >= n} aria-label="Next move">▶</button><button className="u-btn" onClick={() => { if (i >= n) setI(0); setAuto(a => !a); }} aria-label="Play all">{auto ? '⏸' : '▶▶'}</button></div>
        {i >= n && <p className={'rb-mat' + (line.net < 0 || (line.mate && !good) ? ' bad' : ' ok')}>{line.mat}</p>}
      </div>
    </div>
  );
}

function WhyCard({ r, n, intent, intRev, you, onNext, nextLabel = 'Next ▶' }: { r: Review; n: number; intent?: Move | null; intRev?: Review | null; you: 'w' | 'b'; onNext?: () => void; nextLabel?: string }) {
  const L = LABEL_INFO[r.label]; const mv = `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'}`;
  const bad = r.label === 'inaccuracy' || r.label === 'mistake' || r.label === 'blunder';
  const D = r.deep || ({} as any);
  const [tab, setTab] = useState<'mine' | 'better'>('mine');
  const words = Object.keys(GLOSS).filter(w => (r.explain.join(' ') + ' ' + r.lesson + ' ' + r.pattern + ' ' + L.en + ' ' + (D.habit || '')).toLowerCase().includes(w));
  const saved = intRev && intent && uci(intent) !== uci(r.played) && (intRev.label === 'best' || intRev.label === 'good') && bad;
  const lineShown = tab === 'better' && D.better ? D.better : D.line;
  return (
    <div className="rb-card">
      <p className="rb-label" style={{ borderColor: L.color }}><span style={{ background: L.color }}>{L.icon} {L.en}</span> <span lang="ja" className="u-small">{L.ja}</span></p>
      <p><b>You played {mv} {r.playedSan}</b> <button className="rb-say" onClick={() => say('You played: ' + sanWords(r.playedSan))} aria-label="Say the move">🔊</button> <span className="u-small">{sanWords(r.playedSan)}</span>{r.spent !== undefined ? <span className="u-small"> · ⏱️ {r.spent}s</span> : null}</p>
      <p className="u-small">Evaluation (your view): {fmtScore(r.bestScore)} → {fmtScore(r.playedScore)} {r.source === 'sf' ? '· 🐟 Stockfish' : r.source === 'cloud' ? '· Lichess cloud' : r.source === 'pgn' ? '· from the game file' : '· Radar engine'}</p>
      {saved && <p className="rb-save">🛡️ Radar save! Your checked move {intRev!.playedSan} was safe. +30</p>}
      {intRev && intent && uci(intent) !== uci(r.played) && !saved && <p className="u-small">Your radar move was <b>{intRev.playedSan}</b>: {LABEL_INFO[intRev.label].icon} {LABEL_INFO[intRev.label].en}{intRev.replySan ? ` (their best reply: ${intRev.replySan})` : ''}.</p>}

      <h4 className="rb-h">🤔 {bad ? 'Why did it look good?' : 'Why is it good?'} <span lang="ja">{bad ? 'なぜ良さそうに見えた？' : 'なぜ良い手？'}</span></h4>
      <ul className="rb-facts">{(D.tempt || []).map((t: string, i: number) => <li key={i}>{t}</li>)}</ul>
      {bad && D.trap && <p className="rb-trap">🧠 {D.trap}</p>}

      {bad && <>
        <h4 className="rb-h">😱 What went wrong? <span lang="ja">何がまずかった？</span></h4>
        {r.types.length > 0 && <p className="rb-types">{r.types.map(t => <span key={t} className="rb-type">{ERR_NAME[t].en} <span lang="ja">{ERR_NAME[t].ja}</span></span>)}</p>}
        {shapesOfTypes(r.types, r.pattern).length > 0 && <p className="rb-shapeline">🧩 Shape to remember: {shapesOfTypes(r.types, r.pattern).map(sh => <span key={sh} className="rb-shape" title={SHAPES[sh].real}>{SHAPES[sh].icon} {SHAPES[sh].name} <span className="u-small">({SHAPES[sh].real})</span></span>)}<br /><span className="u-small">{SHAPES[shapesOfTypes(r.types, r.pattern)[0]].look}</span></p>}
        <ul className="rb-facts">{r.explain.map((t, i) => <li key={i}>{t}</li>)}</ul>
        {r.replySan && <p>⚠️ Opponent’s strongest reply: <b className="c-red">{r.replySan}</b></p>}
      </>}

      {bad && D.line && <>
        <h4 className="rb-h">🎬 Watch what happens <span lang="ja">その後どうなる？</span></h4>
        {D.better && <div className="rb-ltabs"><button className={'rb-tab' + (tab === 'mine' ? ' on' : '')} onClick={() => setTab('mine')}>❌ After {r.playedSan}</button><button className={'rb-tab' + (tab === 'better' ? ' on' : '')} onClick={() => setTab('better')}>✅ After {r.bestSan}</button></div>}
        <LineStepper line={lineShown} flip={you === 'b'} good={tab === 'better'} />
      </>}

      {bad && D.missed && <>
        <h4 className="rb-h">🛡️ Which check would catch it? <span lang="ja">どのチェックで防げた？</span></h4>
        <div className="rb-missed"><span className="rb-tag">{D.missed.tag}</span><div><b>{D.missed.step}</b><p>❓ “{D.missed.q}”</p><p>➡️ {D.missed.a}</p></div></div>
      </>}

      {bad && r.bestSan && D.better && <>
        <h4 className="rb-h">✅ Better: <span className="c-green">{r.bestSan}</span> <span lang="ja">もっと良い手</span></h4>
        <ul className="rb-facts">{D.better.why.map((t: string, i: number) => <li key={i}>{t}</li>)}</ul>
      </>}

      <p className="rb-lesson">💡 {r.lesson} <button className="rb-say" onClick={() => say(r.lesson)} aria-label="Listen">🔊</button></p>
      {bad && D.habit && <p className="rb-habit2">🔁 <b>Next time:</b> {D.habit}</p>}
      {D.ja && <p className="rb-ja" lang="ja">🇯🇵 {D.ja}</p>}
      {words.length > 0 && <p className="rb-gloss">{words.map(w => <span key={w}><b>{w}</b> = <span lang="ja">{GLOSS[w]}</span></span>)}</p>}
      {onNext && <div className="u-row"><button className="u-btn u-main rb-next" onClick={onNext}>{nextLabel}</button></div>}
    </div>
  );
}

/* ---------------- ⚡ teacher's quick analysis: every one of my moves reviewed without the replay ---------------- */
function AutoReview({ game, you, onEnd, onBack }: { game: Game; you: 'w' | 'b'; onEnd: (r: PlayResult) => void; onBack: () => void }) {
  const fens = useMemo(() => { const out = game.plies.map(p => p.fenBefore); const B = new Board(game.plies[game.plies.length - 1].fenBefore); B.make(game.plies[game.plies.length - 1].move); out.push(B.fen()); return out; }, [game]);
  const mine = useMemo(() => game.plies.map((_, i) => i).filter(i => fens[i].split(' ')[1] === you), [game, you, fens]);
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true; const reviews: Record<number, Review> = {};
    (async () => {
      for (let k = 0; k < mine.length; k++) { if (!alive) return; reviews[mine[k]] = await reviewPly(game, fens, mine[k]); if (!alive) return; setN(k + 1); }
      if (alive) onEnd({ reviews, saves: 0, steps: { ok: 0, all: 0 }, checked: {}, deep: 0 });
    })();
    return () => { alive = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rb-wrap"><StageBar at={1} />
      <div className="rb-card u-center"><h3>🔍 The Truth</h3><p role="status">📡 Analysing your moves… {n}/{mine.length}</p>
        <div className="rm-prog" aria-hidden="true"><span style={{ width: `${mine.length ? Math.round(100 * n / mine.length) : 0}%` }} /></div>
        <p className="u-small">{sfActive() ? '🐟 Stockfish is checking each move.' : 'The small Radar engine is checking each move (about half a second per move).'}</p></div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Cancel</button></div></div>
  );
}

/* ---------------- report ---------------- */
const mvNo = (i: number) => `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'}`;
const loadRecs = (): Rec[] => store.get<Rec[]>(K('mistakes'), []);
function Report({ game, you, result, points, mode, onJump, onDeck, onFinish, onAgain, onPractice, onDash, onDrill, onCinema }: any) {
  const { reviews, saves, steps } = result as Result; const checked: Record<number, boolean> = result.checked || {};
  const idx = Object.keys(reviews).map(Number).sort((a, b) => a - b);
  const count = (l: string) => idx.filter(i => reviews[i].label === l).length;
  const [open, setOpen] = useState<number | null>(null); const [copied, setCopied] = useState(false); const [all, setAll] = useState(false);
  const fens = useMemo(() => { const out = game.plies.map((p: any) => p.fenBefore); const B = new Board(game.plies[game.plies.length - 1].fenBefore); B.make(game.plies[game.plies.length - 1].move); out.push(B.fen()); return out; }, [game]);
  const evals = useGameEvals(fens[0] + '|' + game.plies.map((p: any) => p.uci).join(' '), fens);
  const LB = useMemo(() => leftBook(fens, game.plies.map((p: any) => p.uci)), [game]); // eslint-disable-line react-hooks/exhaustive-deps
  /* 2.0: the opening is named only when the name is certain (1.e4 e5 2.Nf3 d6 used to be filed under "Italian Game") */
  const opening = useMemo(() => openingFacts(game, fens).name || 'Other', [game]); // eslint-disable-line react-hooks/exhaustive-deps
  /* 2.0: a collision-safe id (every move is part of it). A game already saved under the old id keeps the old id. */
  const [key] = useState(() => resolveGameId(game, you, loadGames()));
  /* 2.0 Batch 2: records with game date, position after, engine source + depth, clock yes/no and the Honest-Coach kind */
  const recs = useMemo(() => buildRecords(game, you, reviews, key, opening, todayStr()), [game, reviews]); // eslint-disable-line react-hooks/exhaustive-deps
  const [stats] = useState<Stats>(() => {
    let S = loadStats(); const list = loadGames();
    const inArchive = store.get<any[]>(K('archive'), []).some((a: any) => a.id === key); // a batch-analysed game opened later: its stats and cards are not counted twice
    if (!list.some(g => g.id === key) && idx.length) {
      if (!inArchive) { S = addGame(S, idx.map(i => reviews[i]), saves, steps); store.set(K('stats'), S); }
      if (!inArchive) store.set(K('deck'), addCards(loadDeck(), idx.map(i => game.plies[i].fenBefore), idx.map(i => reviews[i]), gameTitle(game)));
      const d = new Date(); const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
      const pgn = Object.entries(game.headers).map(([k, v]) => `[${k} "${String(v).replace(/"/g, "'")}"]`).join('\n') + '\n\n' + game.plies.map((p: any, i: number) => (new Board(p.fenBefore).turn === 'w' ? `${new Board(p.fenBefore).full}. ` : i === 0 ? `${new Board(p.fenBefore).full}... ` : '') + p.san).join(' ') + ' ' + game.result;
      store.set(K('games'), [{ id: key, title: gameTitle(game), date, you, pgn, mode, reviews, saves, steps, points, checked, deep: result.deep || 0 }, ...list].slice(0, 12));
    } else if (list.some(g => g.id === key)) { store.set(K('games'), list.map(g => g.id === key ? { ...g, reviews, saves, steps, checked: { ...(g.checked || {}), ...checked } } : g)); }
    /* mistake records for the dashboard: replace this game's records (keeps the newest MAX_RECS = 800) */
    if (idx.length) { saveRecords(store, K('mistakes'), key, recs); logGame(store, K('glog'), key, recs[0]?.gameDate || todayStr()); }
    return S; });
  /* 🗂️ once the whole-game evaluations are complete, keep a compact copy for the Honest-Coach report across games */
  const archived = useRef(false);
  useEffect(() => {
    if (archived.current || evals.length < fens.length || !idx.length) return; archived.current = true;
    try {
      const ev = evals.map((e: any) => e.cp); const labels = game.plies.map((p: any, i: number) => reviews[i] ? reviews[i].label : labelOf(ev[i] * (fens[i].split(' ')[1] === 'w' ? 1 : -1), ev[i + 1] * (fens[i].split(' ')[1] === 'w' ? 1 : -1), evals[i].best === p.uci));
      const srcs = new Set(idx.map(i => reviews[i].source)); const eng = srcs.has('sf') ? 'sf' : srcs.has('pgn') ? 'pgn' : srcs.has('cloud') ? 'cloud' : 'radar';
      archiveAdd(store, K('archive'), compactGame(game, you, key, { evals: ev, labels, phases: fens.slice(0, game.plies.length).map((f: string) => phaseOf(f)[0]).join(''), eng, opening, acc: sum[you].acc || null, src: 'review' }));
      logGame(store, K('glog'), key, recs[0]?.gameDate || todayStr());
    } catch { /* the report works without it */ }
  }, [evals.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = idx.filter(i => ['inaccuracy', 'mistake', 'blunder'].includes(reviews[i].label));
  setSides(game.plies.map((p: any) => new Board(p.fenBefore).turn));
  const fix: Record<number, any> = {}; idx.forEach(i => { fix[i] = reviews[i].label; });
  const sum = gameSummary(evals.map((e: any) => e.cp), evals.map((e: any) => e.best), game.plies.map((p: any) => p.uci), fix);
  const KM = keyMoments(game.plies, you, reviews, evals);
  const coach = coachMessage(recs); const allRecs = loadRecs(); const nGames = new Set(allRecs.map(r => r.gid)).size; const summary = nGames >= 2 ? summarySentence(allRecs) : '';
  const R = rankOf(stats); const streak = store.get<{ cur: number; best: number }>(K('streak'), { cur: 0, best: 0 });
  const nChecked = Object.values(checked).filter(Boolean).length; const nMine = idx.length;
  const H = game.headers; const names: [string, string] = [H.White || 'White', H.Black || 'Black'];
  const recOf = (i: number) => recs.find(r => r.ply === i);
  const copy = () => { const txt = `🛡️ Blunder Radar — ${gameTitle(game)} (${you === 'w' ? 'White' : 'Black'})\nAccuracy ${sum[you].acc}% · 🔴 ${count('blunder')} 🟠 ${count('mistake')} 🟡 ${count('inaccuracy')} · CCT-L ${steps.all ? Math.round(100 * steps.ok / steps.all) : 0}% · radar saves ${saves}\n🗣️ ${coach.en}\n` + bad.map(i => `${mvNo(i)} ${reviews[i].playedSan} (${reviews[i].label}, ${CATS[recOf(i)?.cat || 'strategic'].en}): ${reviews[i].lesson}`).join('\n');
    try { void navigator.clipboard.writeText(txt).then(() => setCopied(true)); } catch { /* old browser */ } };
  return (
    <div className="rb-wrap rb-report">
      <h3 className="u-center">📊 Blunder Report <span lang="ja" className="u-small">ふりかえりレポート</span></h3>
      <p className="u-small u-center">{gameTitle(game)} · you: {you === 'w' ? '⚪ White' : '⚫ Black'} · 📖 {opening}</p>
      <StageBar at={1} />
      <MirrorReport K={K} store={store} game={game} you={you} gid={key} evals={evals} fens={fens} reviews={reviews} reviewPly={(i: number) => reviewPly(game, fens, i)} strong={sfActive() || (game.plies.length > 0 && game.plies.every((p: any) => p.eval !== undefined || p.mate !== undefined))} onJump={onJump} />
      <HonestPanel K={K} store={store} recs={recs} reviews={reviews} game={game} you={you} open={PT} onJump={onJump} />
      <div className="rb-coach" role="note">
        <p className="rb-coach-h">🗣️ Blunder Coach {coach.cat && <span className="rb-type">{CATS[coach.cat].icon} {CATS[coach.cat].en}</span>}</p>
        <p className="rb-coach-msg">{coach.en} <button className="rb-say" onClick={() => say(coach.en)} aria-label="Listen">🔊</button></p>
        <p className="u-small" lang="ja">🇯🇵 {coach.ja}</p>
        {summary && <p className="rb-coach-sum">🔎 <b>Across your games:</b> {summary}</p>}
        {(() => { const sh = topShape(recs) || topShape(allRecs); return sh && onDrill ? <button className="u-btn rb-drillbtn" onClick={() => onDrill(sh)}>🧩 Drill this shape: {SHAPES[sh].icon} {SHAPES[sh].name} ▶</button> : null; })()}
      </div>
      {KM ? <div className="rb-keys">
        <h4 className="rb-h">⭐ The instructive moments <span lang="ja" className="u-small">大事な場面</span></h4>
        <p className="u-small">Most of the game was fine. These moves decided it: where it first went wrong, your move before it, and your move after it.</p>
        {([['before', '⏪ The move before', KM.before], ['collapse', '💥 Where it went wrong', KM.collapse], ['after', '⏩ The move after', KM.after]] as [string, string, number][]).filter(x => x[2] >= 0 && reviews[x[2]]).map(([k, title, i]) => <KeyMoment key={k} kind={k} title={title} i={i} r={reviews[i]} rec={recOf(i)} fen={fens[i]} you={you} onJump={onJump} onDrill={onDrill} />)}
      </div> : bad.length === 0 ? <p className="rb-save u-center">No mistakes found. Great radar! 🎉</p> : null}
      <GameGraph evals={evals} labels={sum.labels} you={you} onDot={(i: number) => onJump(i, new Board(game.plies[i].fenBefore).turn === you ? 'recheck' : 'punish', sum.labels[i])} mark={KM ? KM.collapse + 1 : undefined} />
      <OpeningCheck game={game} fens={fens} you={you} reviews={reviews} onPractice={onPractice} />
      <AccuracyPanel evals={evals} plies={game.plies} you={you} names={names} reviews={reviews} onJump={onJump} />
      <p className="u-center">✅ Checklist used: <b>{nChecked}/{nMine}</b> of your moves{result.deep ? <> · 🧠 Deep Think ×{result.deep}</> : null} · CCT-L answers <b>{steps.all ? Math.round(100 * steps.ok / steps.all) : 0}%</b> · 🛡️ saves <b>{saves}</b> · ⭐ {points}</p>
      <p className="u-small u-center">🔥 Checklist streak: <b>{streak.cur}</b> moves in a row (best {streak.best})</p>
      <p className="rb-rank u-center">{R.rank.icon} <b>{R.rank.name}</b> <span lang="ja" className="u-small">{R.rank.ja}</span>{R.next && <span className="u-small"> → next: {R.next.icon} {R.next.need}</span>}</p>
      {bad.length > 0 && <div className="rb-allmis">
        <button className="u-btn" aria-expanded={all} onClick={() => setAll(a => !a)}>{all ? '▲' : '▼'} All my mistakes ({bad.length}) <span className="u-small">🔴 {count('blunder')} 🟠 {count('mistake')} 🟡 {count('inaccuracy')}</span></button>
        {all && bad.map(i => { const r = reviews[i]; const L = LABEL_INFO[r.label]; const c = recOf(i);
          return <div key={i} className="rb-row" style={{ borderLeftColor: L.color }}>
            <p><b>Move {mvNo(i)} {r.playedSan}</b> <span className="rb-badge" style={{ background: L.color }}>{L.icon} {L.en}</span>{c && <span className="rb-type">{CATS[c.cat].icon} {CATS[c.cat].en}</span>}</p>
            <p>💡 {r.lesson}</p>
            {c && c.why && WHY[c.why] && <p className="u-small">🧠 {WHY[c.why].icon} {WHY[c.why].en}: {c.whyText}</p>}
            <p className="u-small">Opponent’s strongest reply: <b>{r.replySan || '—'}</b> · Better: <b>{r.bestSan || '—'}</b></p>
            <div className="u-row left"><button className="u-btn" onClick={() => setOpen(open === i ? null : i)}>{open === i ? '▲ Hide' : '👀 Show me why'}</button><button className="u-btn" onClick={() => onJump(i, 'recheck', r.label)}>🔁 CCT-L again here</button></div>
            {open === i && <WhyCard r={r} n={i} you={you} />}
          </div>; })}
      </div>}
      <div className="u-row"><button className="u-btn" onClick={onDash}>📈 My mistake dashboard</button>{onCinema && <button className="u-btn u-main" onClick={() => onCinema(key)} disabled={evals.length < fens.length} title={evals.length < fens.length ? 'Ready when the whole-game analysis has finished' : ''}>🎬 Watch this game as a story{evals.length < fens.length ? ` (📡 ${evals.length}/${fens.length})` : ''}</button>}</div>
      <div className="u-row">{bad.length > 0 && <button className="u-btn u-main" onClick={onDeck}>🔁 Fix these blunders now</button>}<button className="u-btn" onClick={copy}>{copied ? '✅ Copied' : '📋 Copy summary'}</button><button className="u-btn" onClick={onAgain}>📥 Another game</button><button className="u-btn" onClick={onFinish}>🏁 Finish</button></div>
    </div>
  );
}
/** ⭐ one instructive moment: before/after boards, your move, their best reply, the better move, what was missed, the lesson */
function KeyMoment({ kind, title, i, r, rec, fen, you, onJump, onDrill }: { kind: string; title: string; i: number; r: Review; rec?: Rec; fen: string; you: 'w' | 'b'; onJump: any; onDrill?: (s: Shape) => void }) {
  const L = LABEL_INFO[r.label]; const bad = ['inaccuracy', 'mistake', 'blunder'].includes(r.label); const D = r.deep || ({} as any);
  const after = new Board(fen); after.make(r.played); if (r.reply) after.make(r.reply);
  const [why, setWhy] = useState(false); const [map, setMap] = useState(false);
  const DMk = useMemo(() => (map ? dangerMap(fen) : null), [map, fen]);
  const MK = DMk ? mapMarks(DMk.items.filter(i => i.layer !== 'green').slice(0, 4)) : null;
  return (
    <div className={'rb-key ' + kind} style={{ borderColor: L.color }}>
      <p className="rb-key-h"><b>{title}</b> · move {mvNo(i)} <span className="rb-badge" style={{ background: L.color }}>{L.icon} {L.en}</span></p>
      <div className="rb-key-boards">
        <figure><RadarBoard small board={new Board(fen).b} flip={you === 'b'} hi={MK ? MK.hi : {}} marks={MK ? MK.marks : undefined} arrows={MK ? [...MK.arrows, { from: r.played.from, to: r.played.to, color: 'blue' }] : [{ from: r.played.from, to: r.played.to, color: bad ? 'red' : 'green' }, ...(bad && r.best ? [{ from: r.best.from, to: r.best.to, color: 'green', dash: true }] : [])]} label="Before your move" /><figcaption>Before: you played <b>{r.playedSan}</b>{bad && r.bestSan ? <> (better <b className="c-green">{r.bestSan}</b>)</> : null}</figcaption></figure>
        <figure><RadarBoard small board={after.b} flip={you === 'b'} last={r.reply || r.played} hi={bad ? r.hi : {}} label="After their best reply" /><figcaption>After {r.replySan ? <>their best reply <b className={bad ? 'c-red' : ''}>{r.replySan}</b></> : 'your move'}</figcaption></figure>
      </div>
      {bad ? <ul className="rb-facts">
        {rec && <li>🏷️ <b>Error type:</b> {CATS[rec.cat].icon} {CATS[rec.cat].en} <span lang="ja" className="u-small">{CATS[rec.cat].ja}</span>{rec.motif !== 'none' ? <span className="u-small"> · {motifShape(rec.motif)}</span> : null}</li>}
        {D.missed && <li>🔍 <b>What you missed ({D.missed.step}):</b> {D.missed.a}</li>}
        {rec && rec.why && WHY[rec.why] && <li className="rb-whyline">🧠 <b>Why did I miss it?</b> {WHY[rec.why].icon} <b>{WHY[rec.why].en}</b> <span lang="ja" className="u-small">{WHY[rec.why].ja}</span><br />{rec.whyText}<br /><span className="u-small">➡️ {WHY[rec.why].fix}</span></li>}
        {r.bestSan && <li>✅ <b>Better:</b> {r.bestSan}</li>}
      </ul> : <p className="u-small">{r.label === 'best' ? 'The best move. ' : 'A good, safe move. '}{(D.tempt || [])[0] || ''}</p>}
      <p className="rb-lesson">💡 {r.lesson}</p>
      <div className="u-row left">{bad && <button className="u-btn" onClick={() => setWhy(w => !w)}>{why ? '▲ Hide' : '👀 Show me why'}</button>}{bad && rec && rec.shape && DRILL_SHAPES.includes(rec.shape as Shape) && onDrill && <button className="u-btn" onClick={() => onDrill(rec.shape as Shape)}>🧩 Drill {SHAPES[rec.shape as Shape].icon}</button>}<button className="u-btn" onClick={() => setMap(m => !m)}>{map ? '🙈 Hide map' : '🗺️ What was on the board?'}</button><button className="u-btn" onClick={() => onJump(i, 'recheck', r.label)}>🔁 CCT-L again here</button></div>
      {DMk && <div className="rb-maplist"><p><b>❓ The question to ask here:</b> {DMk.question}</p><ul>{DMk.items.filter(x => x.layer !== 'green').slice(0, 4).map((x, k) => <li key={k}><span className="rb-shape">{SHAPES[x.shape].icon} {SHAPES[x.shape].name}</span> {x.text}</li>)}{!DMk.items.some(x => x.layer !== 'green') && <li>No danger shape before this move.</li>}</ul></div>}
      {why && <WhyCard r={r} n={i} you={you} />}
    </div>
  );
}
/** 📖 did the game follow opening theory? where did it leave the book, and was that good? */
function OpeningCheck({ game, fens, you, reviews, onPractice }: any) {
  const L = useMemo(() => leftBook(fens, game.plies.map((p: any) => p.uci)), [game]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!L.opening || L.ply < 2) return null;
  const o = L.opening; const i = L.ply; const n = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'}`; const who = i < game.plies.length ? (new Board(game.plies[i].fenBefore).turn === you ? 'you' : 'them') : null;
  const books = Array.from(new Set((L.book || []).map((b: any) => b.san))); const bw = (L.book || [])[0];
  const r = who === 'you' ? reviews[i] : null;
  return (
    <div className="rb-card rb-opencheck">
      <p>📖 <b>Opening: {o.name}</b> <span lang="ja" className="u-small">{o.ja}</span></p>
      {who === null ? <p>You followed opening theory for the whole game! 🎉</p> : <>
        <p>Theory until {i > 0 ? `${Math.floor((i - 1) / 2) + 1}${(i - 1) % 2 ? '…' : '.'}${game.plies[i - 1].san}` : 'the start'}. Then {who === 'you' ? <b>you</b> : 'your opponent'} played <b>{n} {game.plies[i].san}</b>{books.length ? <> (book: <b className="c-green">{books.join(' / ')}</b>)</> : null}.</p>
        {who === 'you' && r && <p>{LABEL_INFO[r.label].icon} Your move was {['best', 'good'].includes(r.label) ? <b>playable</b> : <b>{LABEL_INFO[r.label].en.toLowerCase()}</b>}{['best', 'good'].includes(r.label) ? ': fine, but now you are on your own.' : `: ${r.lesson}`}</p>}
        {who === 'you' && bw && <p className="u-small">🎯 Why {bw.san}: {bw.why}</p>}
        {who === 'them' && <p className="u-small">😮 Your opponent left the book first. Good players punish early deviations: check the review of your next move.</p>}
      </>}
      <div className="u-row"><button className="u-btn" onClick={() => onPractice(o.id)}>📖 Practise the {o.name} ▶</button></div>
    </div>
  );
}
/* ---------------- 🔁 fix-my-blunders deck ---------------- */
function Deck({ onBack, onPoints, all = false }: { onBack: () => void; onPoints: (n: number) => void; all?: boolean }) {
  const [deck, setDeck] = useState<Card[]>(loadDeck);
  /* the cards for this session are fixed when it starts (grading moves due dates; the result must stay on screen) */
  const sorted = (d: Card[]) => d.slice().sort((a, b) => a.box - b.box || a.due - b.due).map(c => c.id);
  const [ids, setIds] = useState<string[]>(() => { const d = loadDeck(); const due0 = dueCards(d); return all ? sorted(d) : due0.map(c => c.id); });
  const list = ids.map(id => deck.find(c => c.id === id)).filter(Boolean) as Card[];
  const setPracticeAll = () => setIds(sorted(deck));
  const [k, setK] = useState(0); const [sel, setSel] = useState<number | null>(null); const [res, setRes] = useState<{ ok: boolean; rev: Review } | null>(null);
  /* 🔁 Batch 5: a safe move alone is half the card — name the threat you dodged, or the card is not learned */
  const [why, setWhy] = useState<{ right: string; opts: string[]; picked?: boolean } | null>(null);
  const makeWhy = (c: Card) => { const right = c.lesson || 'A piece was left without protection.'; const pool = ['A piece was left without protection.', 'A fork attacked two targets at once.', 'A check came first and won material.', 'A pinned piece could not really defend.', 'The back rank was open to a mate.', 'A capture lost the exchange.'].filter(x => x !== right); return { right, opts: [right, ...pool.sort(() => 0.5 - Math.random()).slice(0, 2)].sort(() => 0.5 - Math.random()) }; };
  const answerWhy = (opt: string) => { if (!why || why.picked !== undefined) return; const ok = opt === why.right; setWhy({ ...why, picked: ok }); const nd = gradeCard(deck, C.id, ok); setDeck(nd); store.set(K('deck'), nd); if (ok) onPoints(15); else sfx.bad(); };
  const C = list[k % Math.max(1, list.length)];
  if (!deck.length) return <div className="rb-wrap"><p className="u-center">No cards yet. Review a game first! <span lang="ja">まずゲームをふりかえろう。</span></p><div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  if (!C) return <div className="rb-wrap"><p className="u-center">🎉 No cards due now. Come back later!</p><div className="u-row"><button className="u-btn" onClick={setPracticeAll}>Practice anyway</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  const B = new Board(C.fen); const legal = B.moves(); const you = B.turn;
  const bad = legal.find(m => uci(m) === C.bad);
  const tap = (s: number) => {
    if (res) return;
    if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { const r = deckMoveOk(C.fen, m); setRes(r); setSel(null); if (r.ok) { setWhy(makeWhy(C)); sfx.good(); } else { const nd = gradeCard(deck, C.id, false); setDeck(nd); store.set(K('deck'), nd); sfx.bad(); } return; } }
    setSel(legal.some(m => m.from === s) ? s : null);
  };
  const next = () => { setRes(null); setSel(null); setWhy(null); setK(x => x + 1); };
  return (
    <div className="rb-wrap rb-play">
      <div className="rb-hud"><span>🔁 Fix my blunders</span><span>{list.length} card{list.length === 1 ? '' : 's'}</span><span>📦 box {C.box}/5</span></div>
      <p className="u-center"><b>{you === 'w' ? 'White' : 'Black'} to move.</b> Find a SAFE move. Run CCT-L in your head! <span lang="ja">安全な手を見つけよう。</span></p>
      {bad && <p className="u-small u-center">Last time you played ❌ <b>{B.san(bad)}</b>.</p>}
      <RadarBoard board={(() => { if (res) { const A = new Board(C.fen); A.make(res.rev.played); return A.b; } return B.b; })()} flip={you === 'b'} sel={sel} dots={sel !== null ? legal.filter(m => m.from === sel).map(m => m.to) : []} onTap={res ? undefined : tap} arrows={res ? res.rev.arrows : bad ? [{ from: bad.from, to: bad.to, color: 'red', dash: true }] : []} last={res ? res.rev.played : null} />
      {res && <div className="rb-card"><p className={'rb-res ' + (res.ok ? 'ok' : 'no')}>{res.ok ? `✅ ${res.rev.playedSan} is safe! +15` : `❌ ${res.rev.playedSan} is not safe.`}</p>{!res.ok && res.rev.bestSan && <p>✅ Try: <b>{res.rev.bestSan}</b></p>}<div className="u-row"><button className="u-btn u-main rb-next" onClick={next}>Next card ▶</button></div></div>}
      {res && !res.ok && <WhyCard r={res.rev} n={(B.full - 1) * 2 + (you === 'b' ? 1 : 0)} you={you} />}
      {res && res.ok && why && <div className="rb-card"><p><b>Last step: what was the danger here?</b> <span className="u-small">(a safe move alone is not “learned”)</span></p>
        <div className="rb-chips">{why.opts.map(o => <button key={o} className={'u-btn' + (why.picked !== undefined && o === why.right ? ' rm-on' : '')} disabled={why.picked !== undefined} onClick={() => answerWhy(o)}>{o}</button>)}</div>
        {why.picked !== undefined && <p className={why.picked ? 'c-green' : 'c-red'}>{why.picked ? '✅ Move + reason: the card moves up.' : `❌ The danger was: “${why.right}”. The card stays in box 0 — knowing the move without the reason does not transfer to games.`}</p>}</div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}
