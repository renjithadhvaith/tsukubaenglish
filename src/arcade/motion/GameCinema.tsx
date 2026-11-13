// @ts-nocheck -- screen over the ts-nocheck chess modules; checked by cinema.test.tsx and in Chromium
/* 🎬 MY GAME CINEMA — the screen inside Blunder Radar (Nov 2026).
   Pick a completed, analysed game of this profile → it opens as a story in seven chapters, a full animated replay, a
   timeline of the moments that mattered, "The two possible games", "Replay without hints", the takeaways, and
   🧠 My Game Insights across games. Everything plays on the Lesson Theatre's ONE clock (MotionPlayer) and board
   (LessonBoard) through ChessLessonPlayer; Tsunagi presents. Profiles: everything goes through K() — the same per-student /
   teacher / shared prefixes as the rest of Blunder Radar. Stockfish is never started here.
   🔍 Guided Discovery (Nov 2026): in ▶ Whole game, the replay STOPS at every verified learning event of the student
   (missed opportunity, blunder, costly decision — guidedDiscovery.ts decides which can be verified). A hold on the
   replay clock keeps it there — Play, Move ⏩, the scrubber, the timeline and Chapter ▶ cannot pass it — until the
   student has explored the position on the board and tapped every glowing clue. Progress is saved per event in the
   cinema log (never in Chess Mastery); exiting is always possible and keeps the clues found so far. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Board } from '../games/chess';
import { RadarBoard } from '../games/RadarBoard';
import { analyseGame } from '../games/radarBatch';
import { archiveAdd, saveRecords, logGame } from '../games/radarMemory';
import { SKILL_BY_ID, CATS } from '../games/radarMastery';
const CATS_AREA = (skill: string) => (SKILL_BY_ID[skill] && CATS[SKILL_BY_ID[skill].cat] ? CATS[SKILL_BY_ID[skill].cat].area : null);
import { loadCoach, AREAS } from '../games/radarHeadCoach';
import { say } from '../lib/speech';
import { ChessLessonPlayer } from './ChessLessonPlayer';
import { TsunagiStill } from './TsunagiPresenter';
import { Prove, LabTool } from './ChessLessonTheatre';
import { usableMistakes } from './personal';
import { cinemaGames, loadCinemaGame, findMoments, prepareDetails, buildChapters, compileChapter, fullGameScript, replayScript, timeline, twoGames, takeaways, tagAt, lastActual, MK, CHAPTERS, CONF_INFO, type CinemaGame, type Moment, type Detail, type Chapter, type ChapterId } from './cinemaStory';
import { gameInsights, patternScript, LEVEL_INFO, markCinemaView, recordChapter, recordReplay, addGameToDeck, nextReview, loadCinemaLog, loadDiscovery, saveDiscovery } from './cinemaInsights';
import { buildDiscoveries, requiredTargets, type GuidedDiscovery } from './guidedDiscovery';
import { useGuidedDiscovery, DiscoveryGateCard } from './GuidedDiscoveryMode';
import './theatre.css';
import './cinema.css';

type Props = { K: (k: string) => string; store: any; owner?: { kind: string; label: string }; gid?: string | null; onGo?: (w: string, arg?: string) => void; onOpening?: (id: string) => void; onPoints?: (n: number) => void; onBack: () => void };
type Data = { G: CinemaGame; M: Moment[]; D: Record<number, Detail>; CH: Chapter[]; GD?: Record<string, GuidedDiscovery> };
type View = 'full' | ChapterId | 'two' | 'replay' | 'prove' | 'lab';
const pts = (res: any[]) => res.filter(r => r.firstTry).length * 5 + res.filter(r => r.ok).length * 2;

export function GameCinema({ K, store, owner, gid = null, onGo, onOpening, onPoints, onBack }: Props) {
  const [sc, setSc] = useState<'list' | 'prep' | 'watch' | 'insights'>(gid ? 'prep' : 'list');
  const [prog, setProg] = useState<{ msg: string; k: number; n: number }>({ msg: '', k: 0, n: 0 }); const [err, setErr] = useState('');
  const [data, setData] = useState<Data | null>(null); const [tick, setTick] = useState(0);
  const alive = useRef(true); useEffect(() => () => { alive.current = false; }, []);
  const games = useMemo(() => cinemaGames(store, K), [tick, sc]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = async (id: string) => {
    setErr(''); setSc('prep'); setProg({ msg: '📼 Reading your game…', k: 0, n: 0 });
    try {
      let G = loadCinemaGame(store, K, id);
      if (!G) {
        const sv = store.get<any[]>(K('games'), []).find((x: any) => x && x.id === id); if (!sv) throw new Error('This game is not in your profile any more.');
        setProg({ msg: '📡 First time: analysing the whole game with the Radar engine…', k: 0, n: 0 });
        const r = await analyseGame(sv.pgn, sv.you, { gid: id, date: sv.date, slow: true, onMove: (k, n) => alive.current && setProg(p => ({ ...p, k, n })) });
        archiveAdd(store, K('archive'), r.arch); saveRecords(store, K('mistakes'), id, r.recs); logGame(store, K('glog'), id, r.arch.gdate);
        G = loadCinemaGame(store, K, id); if (!G) throw new Error('The analysis could not be saved on this device (storage full?).');
      }
      const recs = store.get<any[]>(K('mistakes'), []); const sv = store.get<any[]>(K('games'), []).find((x: any) => x && x.id === id);
      const M = findMoments(G, recs);
      setProg({ msg: '🎬 Preparing the story: checking every key moment…', k: 0, n: M.length });
      const D = await prepareDetails(G, M, (sv && sv.reviews) || {}, (k, n) => alive.current && setProg(p => ({ ...p, k, n })));
      if (!alive.current) return;
      const CH = buildChapters(G, M, D); markCinemaView(store, K, id);
      const GD = buildDiscoveries(G, M, D); /* rules-engine checks only: no engine search */
      setData({ G, M, D, CH, GD }); setSc('watch');
    } catch (e) { if (alive.current) { setErr(String((e && e.message) || e).slice(0, 200)); setSc('list'); } }
  };
  useEffect(() => { if (gid) void open(gid); }, [gid]); // eslint-disable-line react-hooks/exhaustive-deps

  if (sc === 'prep') return <div className="rb-wrap gc-wrap"><div className="rb-card u-center gc-prep"><TsunagiStill r="think" size={96} /><h3>🎬 My Game Cinema</h3><p role="status">{prog.msg}{prog.n ? ` ${prog.k}/${prog.n}` : ''}</p>
    <div className="rm-prog" aria-hidden="true"><span style={{ width: `${prog.n ? Math.round(100 * prog.k / prog.n) : 8}%` }} /></div>
    <p className="u-small">Only the moves of your real game are used. Better moves come from the stored analysis; anything the Radar engine checks now is labelled.</p></div></div>;
  if (sc === 'watch' && data) return <Watch K={K} store={store} data={data} onGo={onGo} onOpening={onOpening} onPoints={onPoints} onExit={() => { setSc('list'); setData(null); setTick(t => t + 1); }} />;
  if (sc === 'insights') return <InsightsView K={K} store={store} onGo={onGo} onOpen={id => void open(id)} onBack={() => setSc('list')} />;

  return (
    <div className="rb-wrap gc-wrap">
      <div className="rb-hero lt-hero gc-hero"><TsunagiStill r="intro" size={104} />
        <div><h2>🎬 My Game Cinema</h2><p className="rb-sub">Your games. Your decisions. Your chess story. <span lang="ja">自分の対局が物語になる</span></p>
          <p className="u-small">Pick a finished game: it plays as an animated story in seven chapters, with Tsunagi as your presenter. Only real moves from your game — every “what if” is clearly marked.{owner && owner.kind === 'student' ? ` Games of ${owner.label}.` : ''}</p></div></div>
      {err && <p className="rb-err" role="alert">⚠️ {err}</p>}
      <div className="u-row"><button className="u-btn u-main" onClick={() => setSc('insights')}>🧠 My Game Insights</button>{onGo && <button className="u-btn" onClick={() => onGo('review')}>📥 Import a new game</button>}</div>
      {!games.length ? <div className="rb-card"><p>No analysed games in this profile yet. Import a game from chess.com or Lichess (or paste a PGN) and review it in Blunder Radar — then it appears here.</p></div> :
        <ul className="gc-list" aria-label="Your games">{games.map(x => { const L = loadCinemaLog(store, K).games[x.gid];
          return <li key={x.gid} className="gc-item"><div><b>{x.title}</b><span className="u-small">{x.date}{x.date ? ' · ' : ''}{x.you === 'w' ? '⚪ you played White' : '⚫ you played Black'} · {x.res || '*'} · {Math.ceil(x.moves / 2)} moves{x.opening && x.opening !== 'Other' ? ` · ${x.opening}` : ''}{x.red ? ` · 🔴 ${x.red}` : ''}{L && L.views ? ' · 👁️ watched' : ''}</span>
            {x.prep && <span className="u-small">Reviewed before the archive existed: it is analysed once (about half a second per move) when you open it.</span>}</div>
            <button className="u-btn u-main" onClick={() => void open(x.gid)} aria-label={`Watch ${x.title}`}>{x.prep ? '📡 Prepare & watch' : '▶ Watch'}</button></li>; })}</ul>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Blunder Radar</button></div>
    </div>
  );
}

/* ---------------- the header: who, when, how it ended ---------------- */
function GameHeader({ G, onExit }: { G: CinemaGame; onExit?: () => void }) {
  const me = (c: 'w' | 'b') => (G.you === c ? ' (you)' : '');
  return <div className="rb-card gc-head">
    <div className="gc-head-top">{onExit && <button className="u-btn lt-x" onClick={onExit} aria-label="Back to my games">⬅</button>}<h3>🎬 {G.title}</h3></div>
    <p className="gc-players"><span>⚪ <b>{G.white}</b>{G.welo ? ` (${G.welo})` : ''}{me('w')}</span><span>⚫ <b>{G.black}</b>{G.belo ? ` (${G.belo})` : ''}{me('b')}</span></p>
    <p className="u-small">{G.date && <>📅 {G.date} · </>}{G.tc && <>⏱️ {G.tc} · </>}🏁 {G.resultText}{G.yourResult !== '?' ? ` — you ${G.yourResult === 'win' ? 'won' : G.yourResult === 'loss' ? 'lost' : 'drew'}` : ''} · 📖 {G.opening.name || 'no certain opening name'}</p>
    <p className="u-small gc-src">📡 Evaluations: {G.evalOk ? G.engName : 'none stored for this game'}. Engine numbers are a guide, not the absolute truth — especially in quiet, strategic positions.{G.error ? ` ⚠️ ${G.error}` : ''}</p>
  </div>;
}

/* ---------------- the cinematic timeline ---------------- */
function Timeline({ G, M, ply, onPick, onSeek }: { G: CinemaGame; M: Moment[]; ply: number | null; onPick: (m: Moment) => void; onSeek?: (ply: number) => void }) {
  const T = useMemo(() => timeline(G, M), [G, M]); const n = Math.max(1, T.n);
  const bar = useRef<HTMLDivElement | null>(null);
  /* markers closer than ~6% of the bar go to a second row, so none hides another (a 2 rem button on a phone) */
  const rows = useMemo(() => { const r: number[] = []; T.markers.forEach((m, i) => { const prev = i > 0 ? T.markers[i - 1] : null; r.push(prev && m.x - prev.x < 0.06 && !r[i - 1] ? 1 : 0); }); return r; }, [T]);
  const click = (e: any) => { if (!onSeek || !bar.current) return; const r = bar.current.getBoundingClientRect(); if (!r.width) return; onSeek(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n)))); };
  return <div className="gc-tl" aria-label="Game timeline">
    <div className="gc-tl-bar" ref={bar} onClick={click} role="presentation">
      {T.segments.map((s, i) => <span key={i} className={'gc-seg ' + s.phase} style={{ left: `${100 * s.from / n}%`, width: `${100 * (s.to - s.from) / n}%` }} title={s.label}>{(s.to - s.from) / n > 0.16 ? s.label : ''}</span>)}
      {ply !== null && ply >= 0 && <i className="gc-head-line" style={{ left: `${100 * (ply + 1) / n}%` }} aria-hidden="true" />}
    </div>
    <div className={'gc-tl-marks' + (rows.some(r => r) ? ' two' : '')}>{T.markers.map((m, i) => <button key={m.id} className={'gc-mark k-' + m.kind + (rows[i] ? ' low' : '')} style={{ left: `${100 * m.x}%`, ['--c' as any]: MK[m.kind].color }} onClick={e => { e.stopPropagation(); onPick(m); }} aria-label={m.label} title={m.label}>{MK[m.kind].icon}</button>)}</div>
    <p className="gc-legend u-small">{(['strong', 'mistake', 'blunder', 'missed', 'combo', 'turn'] as const).filter(k => M.some(m => m.kind === k)).map(k => <span key={k}>{MK[k].icon} {MK[k].en}</span>)}{!M.length && <span>{G.evalOk ? 'No single moment changed this game.' : 'No evaluations stored: no markers.'}</span>}</p>
  </div>;
}

/* ---------------- one game: chapters, full replay, two games, replay without hints, takeaways ---------------- */
function Watch({ K, store, data, onGo, onOpening, onPoints, onExit }: { K: any; store: any; data: Data; onGo?: any; onOpening?: any; onPoints?: any; onExit: () => void }) {
  const { G, M, D, CH } = data; const GD = useMemo(() => data.GD || {}, [data]);
  const [view, setView] = useState<View>('opening'); const [sel, setSel] = useState<Moment | null>(null); const [two, setTwo] = useState<number | null>(null);
  const [toast, setToast] = useState('');
  const player = useRef<any>(null); const pending = useRef<number | null>(null); const stopAt = useRef(0); const pendingDisc = useRef<string | null>(null);
  /* 🔍 Guided Discovery: the open event, its saved progress, and the hold the replay is resting on */
  const [disc, setDisc] = useState<string | null>(null); const [held, setHeld] = useState<string | null>(null);
  const [dlog, setDlog] = useState(() => loadDiscovery(store, K, G.gid)); const dref = useRef(dlog); dref.current = dlog;
  const gated = useMemo(() => M.filter(m => GD[m.id]), [M, GD]);
  const tk = useGuidedDiscovery({
    gd: disc && view === 'full' ? GD[disc] || null : null,
    saved: disc && dlog[disc] ? { found: dlog[disc].found, done: !!dlog[disc].done, q: dlog[disc].q } : null,
    onSave: pr => { if (!disc) return; const r = saveDiscovery(store, K, G.gid, disc, pr); setDlog(d => ({ ...d, [disc]: r })); if (r.done && player.current) player.current.release(disc); },
    onExit: () => setDisc(null),
    onContinue: () => { const id = disc; setDisc(null); const p = player.current; if (p && id) { p.release(id); setTimeout(() => p.play(), 0); } },
  });
  const order: View[] = ['full', ...CHAPTERS.map(c => c.id)];
  const chapter = CH.find(c => c.id === view) || null;
  const go = (v: View) => { setView(v); setToast(''); if (v !== 'full') { setSel(null); setDisc(null); setHeld(null); } };
  const step = (d: number) => { const i = order.indexOf(view); const j = Math.max(0, Math.min(order.length - 1, (i < 0 ? 1 : i) + d)); go(order[j]); };
  const fullC = useMemo(() => compileChapter('cinema-full-' + G.gid, fullGameScript(G, M)), [G, M]);
  const chapC = useMemo(() => (chapter && chapter.script ? compileChapter(`cinema-${G.gid}-${chapter.id}`, chapter.script) : null), [chapter, G.gid]);
  const twoS = useMemo(() => { if (two === null) return null; const m = M.find(x => x.ply === two); const T = m ? twoGames(G, m, D[m.ply]) : null; if (!T) return null; return { ...T, comp: compileChapter(`cinema-two-${G.gid}-${two}`, T.script) }; }, [two]); // eslint-disable-line react-hooks/exhaustive-deps
  const repC = useMemo(() => (view === 'replay' ? compileChapter('cinema-replay-' + G.gid, replayScript(G, M, D)) : null), [view]); // eslint-disable-line react-hooks/exhaustive-deps
  const TK = useMemo(() => takeaways(G, M, D), [G, M, D]);
  const twoable = M.filter(m => m.side === G.you && ['blunder', 'mistake', 'missed'].includes(m.kind) && D[m.ply] && D[m.ply].best && D[m.ply].best !== G.plies[m.ply].san);
  const allFens = useMemo(() => G.plies.map(p => p.fenBefore).concat([G.finalFen]), [G]);
  const gameSkills = useMemo(() => [...new Set(M.filter(m => m.side === G.you && ['blunder', 'mistake', 'missed'].includes(m.kind)).flatMap(m => (D[m.ply] ? D[m.ply].skills : [])))], [M, D]); // eslint-disable-line react-hooks/exhaustive-deps

  /* the full replay: jump to a ply / replay a section */
  const movesOf = (p: any) => (p ? p.C.moves.filter((m: any) => m.board === 0) : []);
  const seekPly = (ply: number) => { const p = player.current; const mv = movesOf(p)[ply]; if (!p || !mv) return; stopAt.current = 0; p.pause(); p.seek(mv.t0); };
  const replaySection = (ply: number) => { const p = player.current; const mv = movesOf(p); if (!p || !mv.length) return; const a = mv[Math.max(0, ply - 3)], z = mv[Math.min(mv.length - 1, ply + 2)]; p.pause(); p.seek(a.t0); stopAt.current = z.t1 + 300; p.play(); };
  const onPlayer = (p: any) => {
    player.current = p; p.onFrame((fr: any) => { if (stopAt.current && fr.t >= stopAt.current) { stopAt.current = 0; p.pause(); } });
    if (pending.current !== null) { const ply = pending.current; const pd = pendingDisc.current; pending.current = null; pendingDisc.current = null; setTimeout(() => { seekPly(ply); const m = pd ? M.find(x => x.id === pd) : null; if (m) enterAt(m); }, 0); }
  };
  /* the whole game: a hold before every learning event that is not discovered yet (the replay stops there by itself) */
  const onFullPlayer = (p: any) => {
    const mv = movesOf(p); gated.forEach(m => { if (!(dref.current[m.id] && dref.current[m.id].done) && mv[m.ply]) p.hold(m.id, mv[m.ply].t0); });
    p.onBeat((b: any) => setHeld(b.held || null)); onPlayer(p);
  };
  /** open the discovery of m on the board — only when the replay can really stand there (an earlier unfinished event comes first) */
  const enterAt = (m: Moment) => {
    const p = player.current; if (!p) return; seekPly(m.ply); const mv = movesOf(p)[m.ply];
    if (mv && Math.abs(p.t - mv.t0) < 0.5) { setSel(null); setToast(''); p.pause(); setDisc(m.id); return; }
    const hm = M.find(x => x.id === p.heldAt()); if (hm) setToast(`🔒 First explore ${G.plies[hm.ply].no} ${G.plies[hm.ply].san} — the replay is waiting there.`);
  };
  const pick = (m: Moment) => {
    if (GD[m.id]) { if (view !== 'full') { pending.current = m.ply; pendingDisc.current = m.id; setSel(null); setView('full'); } else enterAt(m); return; }
    setSel(m); if (view !== 'full') { pending.current = m.ply; setView('full'); return; } seekPly(m.ply);
    const p = player.current; const hm = p ? M.find(x => x.id === p.heldAt()) : null; if (hm && hm.ply < m.ply) setToast(`🔒 First explore ${G.plies[hm.ply].no} ${G.plies[hm.ply].san} — the replay is waiting there.`);
  };
  const plyAt = (p: any, t: number) => { const mv = movesOf(p); let k = -1; mv.forEach((m: any, i: number) => { if (m.t1 <= t + 0.5) k = i; }); return k; };
  const chapterOf = (m: Moment): ChapterId | null => { const c = CH.find(x => x.moments.includes(m.ply) && (x.id === 'blunder' || x.id === 'missed')) || CH.find(x => x.moments.includes(m.ply)); return c ? c.id : null; };

  const controls = (C: any, tags: any) => (p: any, beat: any) => {
    const mv = movesOf(p); const nextMv = mv.find((m: any) => m.t0 > beat.t + 0.5); const prevMv = [...mv].reverse().find((m: any) => m.t1 < beat.t - 0.5);
    const hypo = tags && tagAt(C, tags, 0, beat.t) === 'h'; const back = tags ? lastActual(C, tags, beat.t) : null;
    const nextMoment = M.find(m => m.ply > plyAt(p, beat.t)) || M[0];
    return <div className="gc-ctl" role="toolbar" aria-label="Cinema controls">
      <button className="u-btn" onClick={() => { if (prevMv) { p.pause(); p.seek(prevMv.t0); } }} disabled={!prevMv || !!beat.waiting} aria-label="Previous move">⏪ Move</button>
      <button className="u-btn" onClick={() => { if (nextMv) { p.pause(); p.seek(nextMv.t1); } }} disabled={!nextMv || !!beat.waiting || !!beat.held} aria-label="Next move">Move ⏩</button>
      <button className="u-btn" onClick={() => step(-1)} disabled={order.indexOf(view) <= 0} aria-label="Previous chapter">◀ Chapter</button>
      <button className="u-btn" onClick={() => step(1)} disabled={order.indexOf(view) >= order.length - 1 || !!beat.held} aria-label="Next chapter" title={beat.held ? 'Finish the discovery first' : ''}>Chapter ▶</button>
      {M.length > 0 && <button className="u-btn" onClick={() => (view === 'full' && !GD[nextMoment.id] ? (setSel(nextMoment), seekPly(nextMoment.ply)) : pick(nextMoment))} aria-label="Jump to critical moment">🎯 Critical moment</button>}
      {hypo && back !== null && <button className="u-btn u-main" onClick={() => { p.pause(); p.seek(back); }} aria-label="Return to the original position">↩ Back to the game</button>}
    </div>;
  };
  const badge = (C: any, tags: any) => (b: number, t: number) => { const tg = tagAt(C, tags, b, t); return <p className={'gc-badge ' + tg} aria-live="off">{tg === 'h' ? '💭 Hypothetical — not played in the game' : '🎬 The actual game'}</p>; };
  const nextBtn = <div className="u-row">{order.indexOf(view) < order.length - 1 && <button className="u-btn u-main" onClick={() => step(1)}>Next chapter ▶</button>}</div>;
  const footer = (withPly: boolean) => (p: any, beat: any) => <>
    <div className={disc ? 'gd-inert' : ''} aria-hidden={disc ? true : undefined}><Timeline G={G} M={M} ply={withPly ? plyAt(p, beat.t) : null} onPick={pick} onSeek={withPly ? (ply: number) => { setSel(null); seekPly(ply); } : undefined} /></div>
    {sel && !disc && <EventCard G={G} m={sel} d={D[sel.ply]} onReplay={() => replaySection(sel.ply)} onChapter={chapterOf(sel) ? () => go(chapterOf(sel)!) : undefined} onTwo={twoable.includes(sel) ? () => { setTwo(sel.ply); go('two'); } : undefined} onClose={() => setSel(null)} />}
  </>;
  /* "Tsunagi has spotted something!" — in the presenter area while the replay rests on an unfinished event */
  const gate = (p: any, beat: any) => { const m = beat.held ? M.find(x => x.id === beat.held) : null; const gd = m ? GD[m.id] : null; if (!m || !gd) return null; const L = dlog[m.id]; const req = requiredTargets(gd);
    return <DiscoveryGateCard gd={gd} icon={MK[m.kind].icon} en={MK[m.kind].en} color={MK[m.kind].color} no={G.plies[m.ply].no} san={G.plies[m.ply].san} n={L ? req.filter(t => L.found.includes(t.id)).length : 0} N={req.length} done={!!(L && L.done)} onExplore={() => enterAt(m)} onReplay={() => replaySection(m.ply)} />; };
  const lockStrip = view === 'full' && !!held;
  const strip = <nav className="gc-chapters" aria-label="Chapters">
    <button className={'rb-tab' + (view === 'full' ? ' on' : '')} aria-current={view === 'full' ? 'page' : undefined} onClick={() => go('full')}>▶ Whole game</button>
    {CH.map(c => <button key={c.id} className={'rb-tab' + (view === c.id ? ' on' : '') + (c.script || c.id === 'takeaways' ? '' : ' empty')} aria-current={view === c.id ? 'page' : undefined} onClick={() => go(c.id)} title={lockStrip ? '🔒 Finish the discovery in the replay first' : c.title} disabled={lockStrip}>{c.n}. {c.icon} {c.sub}</button>)}
    <button className={'rb-tab' + (view === 'two' ? ' on' : '')} onClick={() => { if (two === null && twoable[0]) setTwo(twoable[0].ply); go('two'); }} disabled={!twoable.length || lockStrip}>🔀 Two possible games</button>
    <button className={'rb-tab' + (view === 'replay' ? ' on' : '')} onClick={() => go('replay')} disabled={lockStrip}>🧪 Replay without hints</button>
  </nav>;
  const wrap = (body: any) => <div className="rb-wrap gc-wrap gc-watch"><GameHeader G={G} onExit={onExit} />{strip}{toast && <p className="gc-toast" role="status">{toast}</p>}{body}</div>;
  const errCard = (e: string) => <div className="rb-card"><p className="rb-err" role="alert">⚠️ This part could not be built from the stored game: {e.slice(0, 200)}</p>{nextBtn}</div>;

  if (view === 'prove') return wrap(<Prove store={store} K={K} skills={gameSkills.length ? gameSkills : ['awareness.opponent_threats']} fens={allFens} onPoints={onPoints} onMastery={onGo ? () => onGo('mastery') : undefined} onExit={() => go('takeaways')} backLabel="⬅ Game Cinema" />);
  if (view === 'lab') { const W = TK.worst || TK.missed; const p = W ? G.plies[W.ply!] : null; return wrap(<LabTool mine={usableMistakes(store, K, 30)} extra={p ? [{ fen: p.fenBefore, title: `This game · ${p.no} (you played ${p.san})`, note: G.date }] : []} onExit={() => go('takeaways')} />); }
  if (view === 'full') return wrap(fullC.C ? <ChessLessonPlayer key={'full' + G.gid} C={fullC.C} title="The whole game" icon="▶" sub={`${G.plies.length} half-moves · every move from your PGN`} flip={G.you === 'b'} showPhases={false} autoplay={pending.current === null}
    boardBadge={badge(fullC.C, fullC.tags)} controlsExtra={controls(fullC.C, fullC.tags)} footer={footer(true)} onPlayer={onFullPlayer} sideExtra={gate} discovery={tk} onExit={onExit} exitLabel="⬅ My games" endNote="That was the whole game. Now watch its story chapter by chapter." extraEnd={nextBtn} /> : errCard(fullC.error));
  if (view === 'two') {
    return wrap(<>
      <div className="rb-card gc-twopick"><p><b>🔀 The two possible games.</b> Left: what actually happened. Right: what could have happened — a <b>hypothetical</b> line (the better move, then the Radar engine’s choices). Only the left board was played.</p>
        <div className="u-row">{twoable.map(m => <button key={m.ply} className={'rb-tab' + (two === m.ply ? ' on' : '')} onClick={() => setTwo(m.ply)}>{MK[m.kind].icon} {G.plies[m.ply].no} {G.plies[m.ply].san}</button>)}</div></div>
      {twoS && twoS.comp.C ? <ChessLessonPlayer key={'two' + two} C={twoS.comp.C} title="Two possible games" icon="🔀" sub={`from move ${G.plies[two!].no}`} flip={G.you === 'b'} boardTitles={['🎬 What actually happened', '💭 What could have happened']} showPhases={false}
        boardBadge={badge(twoS.comp.C, twoS.tags)} footer={() => <CompareTable rows={twoS.compare} />} onExit={onExit} exitLabel="⬅ My games" endNote="Same position, two futures. Both lines are legal; only the left one is your real game." extraEnd={nextBtn} />
        : twoS ? errCard(twoS.comp.error) : <div className="rb-card"><p>Choose a moment above.</p></div>}
    </>);
  }
  if (view === 'replay') {
    return wrap(repC && repC.C && repC.C.asks.length ? <ChessLessonPlayer key="replay" C={repC.C} title="Replay without hints" icon="🧪" sub="the decisions of this game, no hints" flip={G.you === 'b'} showPhases={false} allowHints={false} boardBadge={badge(repC.C, repC.tags)}
      onComplete={res => { const r = recordReplay(store, K, G.gid, gameSkills, res); if (onPoints) onPoints(pts(res)); setToast(`🧪 ${r.ok}/${r.n} solved without hints (${r.first} at the first try). These positions are from this game, so they count as practice — the real test is a NEW position.`); }}
      onExit={onExit} exitLabel="⬅ My games" endNote="Solving positions you have just watched is practice, not mastery. The real test: NEW positions with the same idea." onProve={() => go('prove')} proveLabel="🧪 Remember this: test me on NEW positions" />
      : repC && repC.error ? errCard(repC.error) : <div className="rb-card"><TsunagiStill r="look" size={84} line="This game has no decision points with a verified answer to solve again." />{nextBtn}</div>);
  }
  if (view === 'takeaways') return wrap(<><TakeawaysCard K={K} store={store} G={G} TK={TK} D={D} onWatch={(ply: number) => { const m = M.find(x => x.ply === ply); if (m) pick(m); }} onGo={onGo} onOpening={onOpening}
    onProve={() => go('prove')} onLab={() => go('lab')} onDeck={() => { const n = addGameToDeck(store, K, G.gid); setToast(n ? `➕ ${n} position${n === 1 ? '' : 's'} from this game added to 🔁 Fix my blunders (spaced repetition).` : 'Nothing new to add: these positions are already in 🔁 Fix my blunders, or the deck is full.'); }} />
    <Timeline G={G} M={M} ply={null} onPick={pick} /></>);
  if (chapter && !chapter.script) return wrap(<><div className="rb-card gc-note"><TsunagiStill r="look" size={90} line={chapter.note} /><h3>{chapter.n}. {chapter.icon} {chapter.title}</h3>{nextBtn}</div><Timeline G={G} M={M} ply={null} onPick={pick} /></>);
  if (chapter && chapC) return wrap(chapC.C ? <ChessLessonPlayer key={chapter.id} C={chapC.C} title={`${chapter.n}. ${chapter.title}`} icon={chapter.icon} sub={chapter.sub} flip={G.you === 'b'} showPhases={false}
    boardBadge={badge(chapC.C, chapC.tags)} controlsExtra={controls(chapC.C, chapC.tags)} footer={footer(false)} onPlayer={onPlayer}
    onComplete={res => { recordChapter(store, K, G.gid, chapter.id, chapter.skills, res); if (onPoints) onPoints(pts(res)); }} onExit={onExit} exitLabel="⬅ My games"
    endNote={chapter.id === 'final' ? 'Next: your takeaways — what to remember from this game.' : 'Watching is the first step. Board questions here count as guided practice in 🏆 Chess Mastery, never as mastery.'} extraEnd={nextBtn} /> : errCard(chapC.error));
  return wrap(errCard('unknown chapter'));
}

function EventCard({ G, m, d, onReplay, onChapter, onTwo, onClose }: { G: CinemaGame; m: Moment; d?: Detail; onReplay: () => void; onChapter?: () => void; onTwo?: () => void; onClose: () => void }) {
  const p = G.plies[m.ply]; const I = MK[m.kind];
  return <div className="rb-card gc-event" style={{ ['--c' as any]: I.color }} role="region" aria-label="Moment">
    <p className="gc-ev-h"><b>{I.icon} {I.en}</b> <span lang="ja" className="u-small">{I.ja}</span> · {p.no} {p.san} <button className="u-btn hc-tiny" onClick={onClose} aria-label="Close">✕</button></p>
    <p>{m.why}</p>
    {d && d.lesson && m.kind !== 'turn' && <p className="u-small">💡 {d.lesson}</p>}
    {d && d.best && d.best !== p.san && <p className="u-small">✅ Better: <b>{d.best}</b> ({d.bestSrc === 'stored' ? G.engName : 'Radar engine, checked now'}){d.reply ? ` · their strongest reply to ${p.san}: ${d.reply}${d.replyActual ? ' (played in the game)' : ' (not played)'}` : ''}</p>}
    {m.conf && CONF_INFO[m.conf] && <p className="u-small">How sure: {CONF_INFO[m.conf].icon} {CONF_INFO[m.conf].en}</p>}
    <div className="u-row"><button className="u-btn u-main" onClick={onReplay}>▶ Replay this section</button>{onChapter && <button className="u-btn" onClick={onChapter}>🎬 Its chapter</button>}{onTwo && <button className="u-btn" onClick={onTwo}>🔀 Two possible games</button>}<button className="rb-say" onClick={() => say(m.why)} aria-label="Listen">🔊</button></div>
  </div>;
}

function CompareTable({ rows }: { rows: { row: string; left: string; right: string; note: string }[] }) {
  return <table className="lt-table gc-compare"><caption>At the end of both lines (left = actual · right = hypothetical)</caption><thead><tr><th /><th>🎬 Actual</th><th>💭 Hypothetical</th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.row}><th scope="row">{r.row}<span className="u-small"> {r.note}</span></th><td>{r.left}</td><td>{r.right}</td></tr>)}</tbody></table>;
}

/* ---------------- 7 · takeaways ---------------- */
function TakeawaysCard({ K, store, G, TK, D, onWatch, onGo, onOpening, onProve, onLab, onDeck }: any) {
  const row = (x: any) => x && <div className="gc-take"><p><b>{x.icon} {x.title}</b></p><p>{x.text}</p>{x.evidence && <p className="u-small">{x.evidence}</p>}{x.ply !== null && x.ply !== undefined && <button className="u-btn hc-tiny" onClick={() => onWatch(x.ply)}>▶ Watch it</button>}</div>;
  const P = TK.practise; const rev = P ? nextReview(store, K, P.skill) : null;
  const coach = (() => { try { const c = loadCoach(store, K); return c && c.prog && c.prog.area ? c.prog.area : null; } catch { return null; } })();
  return <div className="rb-card gc-takeaways">
    <div className="gc-take-h"><TsunagiStill r="trophy" size={90} line="Every game teaches us something. Let’s remember your most important lesson." /><h3>7. 🧠 What Will You Remember?</h3></div>
    <div className="gc-takes">
      {row(TK.best) || <div className="gc-take"><p><b>🌟 Your best decision</b></p><p className="u-small">No single move stood out by the analysis’ measures — a steady game.</p></div>}
      {row(TK.worst) || <div className="gc-take"><p><b>💥 Your biggest mistake</b></p><p className="u-small">{G.evalOk ? 'No blunder or mistake by you in this game.' : 'No evaluations stored, so mistakes cannot be shown.'}</p></div>}
      {row(TK.missed) || <div className="gc-take"><p><b>🔍 Missed opportunity</b></p><p className="u-small">{G.evalOk ? 'None where the analysis is clear.' : 'Cannot be measured without evaluations.'}</p></div>}
      {row(TK.strength) || <div className="gc-take"><p><b>💪 Strength</b></p><p className="u-small">Not enough evidence in this game to name one honestly.</p></div>}
      {row(TK.weakness) || <div className="gc-take"><p><b>🎯 To improve</b></p><p className="u-small">No serious mistakes to build a weakness on.</p></div>}
    </div>
    {P ? <div className="gc-practise"><p><b>🏋️ One lesson to practise next: {P.en}</b> <span className="u-small">{SKILL_BY_ID[P.skill] ? SKILL_BY_ID[P.skill].ja : ''}</span></p><p className="u-small">{P.why}</p>
      {coach && <p className="u-small">♟️ Your Head Coach’s current focus: {AREAS[coach] ? `${AREAS[coach].icon || ''} ${AREAS[coach].en}` : coach}. This game’s lesson {SKILL_BY_ID[P.skill] && CATS_AREA(P.skill) === coach ? 'is the same area — good, it adds evidence.' : 'is a different area; your coach’s focus stays first.'}</p>}
      {rev && <p className="u-small">📅 Spaced repetition: next check {rev.text}.</p>}
      <div className="u-row">
        {onGo && P.lessons.length > 0 && <button className="u-btn" onClick={() => onGo('theatre', P.skill)} title="Opens the Lesson Theatre with these lessons marked ⭐">🎭 Lesson Theatre ⭐ {P.lessons.slice(0, 2).map((l: any) => l.title).join(' · ')}</button>}
        <button className="u-btn u-main" onClick={onProve}>🧪 Remember this: NEW positions, no hints</button>
        {onGo && <button className="u-btn" onClick={() => onGo('mastery')}>🏆 Chess Mastery</button>}
      </div></div> : <p className="u-small">No mistake in this game points to a skill to practise. Keep playing — and keep reviewing.</p>}
    <div className="u-row">
      <button className="u-btn" onClick={onDeck}>➕ Add to 🔁 Fix my blunders</button>
      {(TK.worst || TK.missed) && <button className="u-btn" onClick={onLab}>🧪 Try other moves here (Wrong Move Lab)</button>}
      {onGo && <button className="u-btn" onClick={() => onGo('lab')}>🧪 Candidate Lab</button>}
      {onGo && <button className="u-btn" onClick={() => onGo('itd')}>👁️ Threat Detector</button>}
      {onGo && <button className="u-btn" onClick={() => onGo('headcoach')}>♟️ My Head Coach</button>}
      {G.opening.id && onOpening && <button className="u-btn" onClick={() => onOpening(G.opening.id)}>📖 Practise this opening</button>}
    </div>
  </div>;
}

/* ---------------- 🧠 My Game Insights ---------------- */
function InsightsView({ K, store, onGo, onOpen, onBack }: { K: any; store: any; onGo?: any; onOpen: (gid: string) => void; onBack: () => void }) {
  const I = useMemo(() => gameInsights(store, K), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [anim, setAnim] = useState<string | null>(null);
  const P = anim ? I.patterns.find(p => p.key === anim) : null;
  const comp = useMemo(() => (P ? compileChapter('pattern-' + P.key, patternScript(P)) : null), [P]);
  if (P && comp && comp.C) return <div className="rb-wrap gc-wrap"><ChessLessonPlayer key={P.key} C={comp.C} title={P.name} icon="🔁" sub={`${P.n} position${P.n === 1 ? '' : 's'} in ${P.games} game${P.games === 1 ? '' : 's'}`} flip={P.examples[0] && P.examples[0].me === 'b'} showPhases={false}
    boardTitles={P.examples.slice(0, 3).map((m, i) => `Game ${i + 1}${m.date ? ' · ' + m.date : ''}`)} onExit={() => setAnim(null)} exitLabel="⬅ Insights" endNote={`${LEVEL_INFO[P.level].icon} ${LEVEL_INFO[P.level].en}: ${LEVEL_INFO[P.level].note}`} /></div>;
  return (
    <div className="rb-wrap gc-wrap">
      <div className="rb-hero lt-hero gc-hero"><TsunagiStill r="detective" size={96} /><div><h2>🧠 My Game Insights</h2><p className="rb-sub">Patterns across your games <span lang="ja">対局をまたいだ傾向</span></p>
        <p className="u-small">From {I.games} analysed game{I.games === 1 ? '' : 's'} and {I.positions} stored mistake position{I.positions === 1 ? '' : 's'} of this profile. One example is never called a pattern.</p></div></div>
      <div className="gc-levels u-small">{(['observed', 'possible', 'confirmed', 'improving'] as const).map(l => <span key={l}>{LEVEL_INFO[l].icon} <b>{LEVEL_INFO[l].en}</b>: {LEVEL_INFO[l].note}</span>)}</div>
      {!I.patterns.length && <div className="rb-card"><p>No mistake patterns stored yet. Analyse a few games in Blunder Radar — patterns need at least two games before they are even called a possible tendency.</p></div>}
      {I.patterns.map(p => <section key={p.key} className={'rb-card gc-pat lv-' + p.level}>
        <p className="gc-pat-h"><b>{p.icon} {p.name}</b> <span className="gc-lv">{LEVEL_INFO[p.level].icon} {LEVEL_INFO[p.level].en}</span></p>
        <p className="u-small">📊 {p.n} position{p.n === 1 ? '' : 's'} in {p.games} game{p.games === 1 ? '' : 's'} · {p.statusText}</p>
        {p.examples.length > 0 && <div className="gc-ex">{p.examples.map(m => <div key={m.rec.id} className="gc-exb"><RadarBoard board={new Board(m.fen).b} flip={m.me === 'b'} small label={`Before ${m.san}`} /><span className="u-small">{m.date} · {m.moveNo} {m.san}{m.best ? ` · better ${m.best}` : ''}</span>{m.rec.gid && <button className="u-btn hc-tiny" onClick={() => onOpen(m.rec.gid)}>🎬 This game</button>}</div>)}</div>}
        <p className="u-small">💡 Rule: {p.rule}</p>
        <div className="u-row">{p.examples.length > 0 && <button className="u-btn u-main" onClick={() => setAnim(p.key)}>▶ Animate the common mistake</button>}
          {onGo && p.lesson && <button className="u-btn" onClick={() => onGo('theatre', p.skills[0])}>🎭 {p.lesson.title}</button>}
          {onGo && p.skills[0] && <button className="u-btn" onClick={() => onGo('mastery')}>🏆 Practise: {SKILL_BY_ID[p.skills[0]].en}</button>}
          {onGo && p.level === 'confirmed' && <button className="u-btn" onClick={() => onGo('nemesis')}>👿 Nemesis drill</button>}</div>
      </section>)}
      {I.phases && <section className="rb-card"><h3 className="rb-h">⏱️ Opening, middlegame, endgame <span className="u-small">({I.phases.games} games)</span></h3>
        <table className="lt-table"><thead><tr><th>Phase</th><th>Your moves</th><th>Serious mistakes</th><th>Per 10 moves</th></tr></thead><tbody>{I.phases.rows.map(r => <tr key={r.phase}><td>{r.phase}</td><td>{r.moves}</td><td>{r.serious}</td><td>{r.per10}</td></tr>)}</tbody></table><p className="u-small">{I.phases.text}</p></section>}
      {I.gifts && <section className="rb-card"><h3 className="rb-h">🎁 Punishing their mistakes</h3><p>{I.gifts.text}</p></section>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Game Cinema</button></div>
    </div>
  );
}
export default GameCinema;
