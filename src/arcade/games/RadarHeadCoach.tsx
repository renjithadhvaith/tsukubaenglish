// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radarHeadCoach.test.ts (logic)
/* ♟️ MY HEAD COACH (Nov 2026): the student's private coaching session. All the thinking is in radarHeadCoach.ts.
   HeadCoachTab : the screen — coach's message · today's training · the honest assessment · your chess profile ·
                  the weekly programme · skills you are improving · mastered skills · the weekly check.
   Lesson       : today's interactive lesson on the board: questions, three progressive hints, then the solution.
                  The coach never shows the answer first, and never scolds. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Board, uci, sqName, pieceName, type Move } from './chess';
import { RadarBoard } from './RadarBoard';
import { LABEL_INFO } from './coach';
import { SHAPES } from './dangerMap';
import { gameOrder, KINDS } from './radarMemory';
import { AREAS, AREA_LIST, STATUS_INFO, MASTERY_INFO, TASK_INFO, buildProfile, pickPriority, buildProgramme, programmeStale, todayOf, buildSession, finishSession, applySession, checkGames, saveSession, loadCoach, legacyOffer, claimLegacy, declineLegacy, gradeTask, trainingTrend, weeklyReview, coachLine, dueSkills, type Task, type Day, type Programme, type Session, type SessionItem, type Assessment, type LinkKind } from './radarHeadCoach';
import { loadBook, evidenceFor, masteryForArea, SKILL_BY_ID, STATUS_INFO as M_STATUS } from './radarMastery';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';

const mv = (e: any) => `${e.moveNo}${e.color === 'b' ? '…' : '.'} ${e.san}`;
const LBL: Record<string, string> = { blunder: '🔴', mistake: '🟠', inaccuracy: '🟡' };
function Mini({ fen, san, best }: { fen: string; san?: string; best?: string }) {
  let B: Board; try { B = new Board(fen); } catch { return null; }
  const a: any[] = []; try { const m = san ? B.parse(san) : null; if (m) a.push({ from: m.from, to: m.to, color: 'red' }); const b = best ? B.parse(best) : null; if (b) a.push({ from: b.from, to: b.to, color: 'green', dash: true }); } catch { /* */ }
  return <div className="rh-mini"><RadarBoard board={B.b} flip={B.turn === 'b'} small arrows={a} label="Position" /></div>;
}
const TREND: Record<string, string> = { improving: '📈 improving', steady: '➡️ steady', worse: '📉 more often' };
const CONF: Record<string, string> = { high: '●●●', medium: '●●○', low: '●○○', none: '○○○' };
const LINKS: Record<LinkKind, string> = { deck: '🔁 Fix my blunders', lab: '🧪 Candidate Lab', itd: '👁️ Threat Detector', drill: '🧩 Shape drill', openings: '📖 Openings', spar: '⚔️ Sparring', review: '📥 Review a game', nemesis: '👿 Nemesis' };

type Props = { K: (k: string) => string; legacyK: (k: string) => string; store: any; owner: { kind: 'teacher' | 'student' | 'shared'; label: string }; onGo: (where: LinkKind, shape?: string) => void; onOpenGame?: (gid: string) => void; onMastery?: () => void; onPoints: (n: number) => void; onBack: () => void };
export function HeadCoachTab({ K, legacyK, store, owner, onGo, onOpenGame, onMastery, onPoints, onBack, onCinema }: Props & { onCinema?: (gid: string) => void }) {
  const [tick, setTick] = useState(0); const refresh = () => setTick(t => t + 1);
  /* everything the coach knows, read fresh every time the screen opens or a session ends */
  const D = useMemo(() => {
    const recs = store.get(K('mistakes'), []); const glog = store.get(K('glog'), []); const archive = store.get(K('archive'), []);
    let C = loadCoach(store, K);
    const book2 = checkGames(C.book, recs, glog); if (book2 !== C.book) { store.set(K('coach.skills'), book2); C = { ...C, book: book2 }; }
    const P = buildProfile({ recs, log: glog, archive, skills: C.book, coachLog: C.log }); const pr = pickPriority(P);
    return { recs, glog, archive, prog: C.prog, book: C.book, log: C.log, P, pr };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const [prog, setProg] = useState<Programme | null>(D.prog);
  const [stale, setStale] = useState<'none' | 'week-over' | 'priority-changed'>(() => programmeStale(D.prog, D.pr));
  useEffect(() => { setProg(D.prog); setStale(programmeStale(D.prog, D.pr)); }, [D]);
  const newWeek = () => { const p = buildProgramme(D.P, D.pr, D.book); store.set(K('coach.prog'), p); setProg(p); setStale('none'); };
  useEffect(() => { if (!prog || stale === 'priority-changed') newWeek(); }, [prog === null, stale]); // eslint-disable-line react-hooks/exhaustive-deps
  const [screen, setScreen] = useState<'home' | 'lesson'>('home'); const [tasks, setTasks] = useState<Task[] | null>(null); const [lessonDay, setLessonDay] = useState<Day | null>(null); const [preparing, setPreparing] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const legacy = useMemo(() => (owner.kind === 'student' ? legacyOffer(store, K, legacyK) : { offer: false, games: 0, mistakes: 0 }), [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const T = todayOf(prog); const line = coachLine(D.P, D.pr, prog, D.book, D.log);
  const W = useMemo(() => weeklyReview(prog, D.recs, D.glog, D.log), [prog, D]);
  const due = dueSkills(D.book); const order = useMemo(() => gameOrder(D.glog, D.recs), [D]);
  /* the Mastery System's view of the priority area: the Head Coach reads it, the Mastery System owns the pathway */
  const MA = useMemo(() => { if (D.pr.kind !== 'focus' || !D.pr.area) return null; const b = loadBook(store, K); return masteryForArea(b, evidenceFor(b, D.archive, D.recs).ev, D.pr.area); }, [D]); // eslint-disable-line react-hooks/exhaustive-deps
  const startLesson = (day: Day) => {
    setPreparing(true); setLessonDay(day);
    setTimeout(() => { const t = buildSession(day, { recs: D.recs, book: D.book, coachLog: D.log }); setTasks(t); setPreparing(false); setScreen('lesson'); }, 40);
  };
  const endLesson = (items: SessionItem[]) => {
    if (!lessonDay) return;
    const s = finishSession(prog, lessonDay, items); saveSession(store, K, s);
    const book = applySession(D.book, s, D.recs, D.glog); store.set(K('coach.skills'), book);
    if (prog) { const p = { ...prog, days: prog.days.map(d => (d.day === lessonDay.day ? { ...d, done: { at: s.at, correct: s.correct, n: s.n, hints: s.hints, independent: s.independent, ms: s.ms } } : d)) }; store.set(K('coach.prog'), p); setProg(p); }
    onPoints(s.correct * 10 + s.independent * 5);
    setScreen('home'); setTasks(null); refresh();
  };
  const opened = (day: Day, b: LinkKind) => { if (!prog) return; const p = { ...prog, days: prog.days.map(d => (d.day === day.day ? { ...d, opened: { ...(d.opened || {}), [b]: Date.now() } } : d)) }; store.set(K('coach.prog'), p); setProg(p); };
  if (screen === 'lesson' && tasks && lessonDay) return <Lesson tasks={tasks} day={lessonDay} onDone={endLesson} onQuit={items => (items.length >= 3 ? endLesson(items) : (setScreen('home'), setTasks(null)))} />;

  const P = D.P; const pr = D.pr; const A = pr.A;
  const improving = AREA_LIST.filter(a => D.book[a] && ['learning', 'improving', 'ready', 'revision'].includes(D.book[a].status));
  const mastered = AREA_LIST.filter(a => D.book[a] && D.book[a].status === 'mastered');
  const minutes = (d: Day) => d.blocks.reduce((a, b) => a + b.min, 0);
  const canOpen = (gid: string) => !!onOpenGame && D.archive.some((a: any) => a && a.id === gid);
  return (
    <div className="rb-wrap hc-wrap">
      <div className="rb-hero hc-hero"><h2>♟️ My Head Coach</h2><p className="rb-sub">Your personal chess trainer <span lang="ja">あなた専属のチェスコーチ</span></p>
        <p className="u-small">Coaching history of <b>{owner.kind === 'student' ? owner.label : owner.kind === 'teacher' ? 'the teacher’s own games' : 'everyone on this device (shared)'}</b> · {P.games} analysed game{P.games === 1 ? '' : 's'}{owner.kind === 'shared' ? ' · sign in by seat for your own history' : ''}</p></div>
      <div className="rb-coach hc-bubble" role="note"><p className="rb-coach-h">🗣️ Coach</p><p className="rb-coach-msg">{line.en} <button className="rb-say" onClick={() => say(line.en)} aria-label="Listen">🔊</button></p><p className="u-small" lang="ja">🇯🇵 {line.ja}</p></div>

      {legacy.offer && <div className="rb-card hc-legacy"><h3>📦 Games from before you signed in</h3>
        <p>This device has <b>{legacy.games} analysed game{legacy.games === 1 ? '' : 's'}</b> and {legacy.mistakes} mistake record{legacy.mistakes === 1 ? '' : 's'} saved before anyone signed in. Were they yours? If yes, I copy them into your own history (nothing is deleted for anyone else). If not, your history starts fresh.</p>
        <div className="u-row"><button className="u-btn u-main" onClick={() => { claimLegacy(store, K, legacyK); refresh(); }}>✅ Yes, they are mine</button><button className="u-btn" onClick={() => { declineLegacy(store, K); refresh(); }}>No, start fresh</button></div></div>}

      {/* ---- today ---- */}
      <div className="rb-card hc-today">
        <h3>📅 Today’s training <span lang="ja" className="u-small">今日の練習</span></h3>
        {stale === 'week-over' && prog && <><p className="rh-verdict">{W.text}</p><p className="u-small">{prog.days.filter(d => d.done).length} of 5 days done. {W.enough && W.improved ? 'Next week moves on with harder work.' : 'Let’s set up the next week.'}</p><div className="u-row"><button className="u-btn u-main rb-big" onClick={newWeek}>🗓️ Start a new week ▶</button></div></>}
        {stale !== 'week-over' && prog && T.day && <>
          <p className="hc-dayline"><span className="hc-daynum">Day {T.day.day}/5</span> <b>{T.day.title}</b> <span lang="ja" className="u-small">{T.day.ja}</span> · ⏱️ about {minutes(T.day)} min</p>
          <p className="u-small">{prog.message}</p>
          <ul className="hc-blocks">{T.day.blocks.map((b, i) => <li key={i} className={b.task in TASK_INFO ? 'in' : 'link'}><span className="hc-min">{b.min}’</span> <span>{b.task in TASK_INFO ? `${TASK_INFO[b.task].icon} ${b.title} × ${b.n}${b.hints ? '' : ' (no hints)'}` : b.title}</span>{!(b.task in TASK_INFO) && <button className="u-btn hc-linkbtn" onClick={() => { opened(T.day!, b.task as LinkKind); onGo(b.task as LinkKind, b.shape); }}>{T.day!.opened && T.day!.opened[b.task] ? '✅ ' : ''}{LINKS[b.task as LinkKind]} ▶</button>}</li>)}</ul>
          {due.length > 0 && <p className="u-small">🔁 Spaced revision today: {due.map(a => AREAS[a].icon + ' ' + AREAS[a].short).join(', ')} (one position each, at the end).</p>}
          <div className="u-row"><button className="rb-glow hc-start" disabled={preparing} onClick={() => startLesson(T.day!)}>{preparing ? '📡 Preparing your positions…' : '▶ START TODAY’S LESSON'}</button></div>
          <p className="u-small u-center">Why this? {pr.kind === 'focus' && pr.area ? `Because “${AREAS[pr.area].short}” is your biggest opportunity (${pr.n} cases in ${pr.games} games).` : pr.kind === 'none' ? 'No weakness repeats, so we keep every skill sharp.' : 'I need to see your chess before I can target anything.'}</p></>}
        {stale !== 'week-over' && prog && !T.day && <><p className="rh-verdict better">🏁 All five days done. {W.text}</p><div className="u-row"><button className="u-btn u-main" onClick={newWeek}>🗓️ Plan next week ▶</button></div></>}
      </div>

      {/* ---- the honest assessment ---- */}
      <div className={'rb-card hc-assess ' + (pr.kind === 'focus' ? 'focus' : pr.kind)}>
        <h3>🎯 {pr.kind === 'focus' ? 'Your biggest improvement opportunity' : pr.kind === 'none' ? 'The coach’s honest assessment' : 'Not enough evidence yet'} <span lang="ja" className="u-small">コーチの正直な評価</span></h3>
        <p className="hc-headline">{pr.headline}</p>
        <p className="rh-verdict">{pr.message} <button className="rb-say" onClick={() => say(pr.message)} aria-label="Listen">🔊</button></p>
        <p className="u-small" lang="ja">🇯🇵 {pr.ja}</p>
        {pr.kind === 'focus' && A && <>
          <div className="rh-stats hc-stats"><div><b>{P.games}</b><span>games analysed</span></div><div><b>{pr.n}</b><span>relevant mistakes</span></div><div><b>{pr.games}</b><span>games with it</span></div><div><b>{A.trend ? TREND[A.trend].split(' ')[0] : '—'}</b><span>{A.trend ? TREND[A.trend].split(' ').slice(1).join(' ') : 'trend: 6 games needed'}</span></div></div>
          <p><b>How sure:</b> {pr.certainty === 'confirmed' ? '🎯' : pr.certainty === 'likely' ? '🔎' : '🧭'} {pr.certaintyText}.</p>
          <p><b>Why this first:</b> {pr.why}</p>
          <p><b>What improvement looks like:</b> {pr.looks}</p>
          {A.transfer && <p className="rm-warn">🔀 {A.transferText}</p>}
          {pr.evidence.length > 0 && <><p><b>From your own games</b> <span className="u-small">(red = what you played, green = better)</span></p>
            <div className="rh-prior">{pr.evidence.slice(0, 3).map(e => <div key={e.id} className="rh-pcase"><Mini fen={e.fen} san={e.san} best={e.best} /><p className="u-small">{e.date} · {LBL[e.label] || '•'} {mv(e)}{e.best ? ` · better ${e.best}` : ''}<br />{e.text}</p>{canOpen(e.gid) && <div className="rh-pacts"><button className="u-btn hc-tiny" onClick={() => onOpenGame!(e.gid)}>📂 Open this game</button>{onCinema && <button className="u-btn hc-tiny" onClick={() => onCinema(e.gid)}>🎬 Watch the story</button>}</div>}</div>)}</div></>}
        </>}
        {pr.kind === 'insufficient' && <div className="u-row"><button className="u-btn" onClick={() => onGo('review')}>📥 Review a game</button><button className="u-btn" onClick={() => onGo('spar')}>⚔️ Play a sparring game</button></div>}
      </div>

      {/* ---- the profile ---- */}
      <div className="rb-card">
        <h3>🧬 Your chess profile <span lang="ja" className="u-small">あなたのチェスの特徴</span></h3>
        <p className="u-small">Built from {P.games} analysed game{P.games === 1 ? '' : 's'}{P.engines.length ? ` (engine: ${P.engines.map(e => (e === 'sf' ? 'Stockfish' : e === 'radar' ? 'Radar engine' : e === 'pgn' ? 'game file' : e)).join(', ')})` : ''}. No rating is invented: each area shows what the evidence supports and how sure the coach is (●●● = high). Tap an area for the evidence.</p>
        <div className="hc-grid">{P.areas.map(a => <SkillCard key={a.area} A={a} open={open === a.area} onOpen={() => setOpen(open === a.area ? null : a.area)} canOpen={canOpen} onOpenGame={onOpenGame} order={order} />)}</div>
      </div>

      {/* ---- the week ---- */}
      {prog && <div className="rb-card"><h3>🗓️ Your weekly programme <span lang="ja" className="u-small">今週のプログラム</span></h3>
        <p className="u-small">{prog.area ? `Focus: ${AREAS[prog.area].icon} ${AREAS[prog.area].en} · level ${prog.level}` : 'Mixed focus'} · started {new Date(prog.start).toLocaleDateString()} · {prog.days.filter(d => d.done).length}/5 days done</p>
        <ol className="hc-days">{prog.days.map(d => <li key={d.day} className={d.done ? 'done' : T.day && T.day.day === d.day ? 'now' : ''}><span className="hc-daynum">{d.done ? '✅' : T.day && T.day.day === d.day ? '▶' : d.day}</span><div><b>Day {d.day} — {d.title}</b> <span lang="ja" className="u-small">{d.ja}</span><br /><span className="u-small">{AREAS[d.focus].icon} {AREAS[d.focus].short} · {minutes(d)} min · {d.blocks.map(b => b.title).join(' · ')}{d.done ? ` · ${d.done.correct}/${d.done.n} right, ${d.done.independent} without hints` : ''}</span></div>{!d.done && stale !== 'week-over' && (!T.day || T.day.day !== d.day) && <button className="u-btn hc-tiny" onClick={() => startLesson(d)}>Do this day</button>}</li>)}</ol></div>}

      {/* ---- skills ---- */}
      {(improving.length > 0 || mastered.length > 0) && <div className="rb-card"><h3>📈 Skills you are improving <span lang="ja" className="u-small">上達中のスキル</span></h3>
        {improving.length === 0 && <p className="u-small">Nothing in progress right now.</p>}
        <ul className="hc-skills">{improving.map(a => { const s = D.book[a]; const tr = trainingTrend(s); const M = MASTERY_INFO[s.status]; return <li key={a}><b>{AREAS[a].icon} {AREAS[a].en}</b> <span className={'hc-m ' + s.status}>{M.icon} {M.en}</span><br /><span className="u-small">{s.sessions.length} session{s.sessions.length === 1 ? '' : 's'} · {tr.text} · level {s.level}{s.due ? ` · next revision ${s.due <= Date.now() ? 'today' : new Date(s.due).toLocaleDateString()}` : ''}{s.status === 'ready' ? ' · test it in real games: the coach checks your next 3 analysed games' : s.status === 'revision' ? ' · it slipped (in a session or in a game): short revision first' : ''}</span></li>; })}</ul>
        {mastered.length > 0 && <><h4 className="rb-h">🏆 Mastered <span lang="ja" className="u-small">マスター</span></h4><ul className="hc-skills">{mastered.map(a => { const s = D.book[a]; return <li key={a}><b>{AREAS[a].icon} {AREAS[a].en}</b> <span className="hc-m mastered">🏆 Mastered</span><br /><span className="u-small">Repeated independent success, kept over time, and no return of the mistake in your games since. Revisited every 30 days.{s.masteredAt ? ` Since ${new Date(s.masteredAt).toLocaleDateString()}.` : ''}</span></li>; })}</ul></>}</div>}

      {MA && pr.area && <div className="rb-card"><h3>🏆 Chess Mastery for {AREAS[pr.area].short} <span lang="ja" className="u-small">マスタリー</span></h3>
        <p className="u-small">{MA.text}</p>
        <ul className="hc-skills">{MA.skills.map(x => <li key={x.id}><b>{x.en}</b> <span className={'hc-m ' + (x.status === 'mastered' || x.status === 'demonstrated' ? 'mastered' : x.status === 'revision' ? 'revision' : x.status === 'not_started' ? 'new' : 'learning')}>{M_STATUS[x.status].icon} {M_STATUS[x.status].en}</span><span className="u-small"> · games: {x.transfer === 'applied' ? '🎖️ demonstrated' : x.transfer === 'recurring' ? '⚠️ still recurring' : x.transfer === 'promising' || x.transfer === 'mixed' ? '🌱 promising' : 'not verified'}</span><br /><span className="u-small">{SKILL_BY_ID[x.id].use}</span></li>)}</ul>
        {onMastery && <div className="u-row"><button className="u-btn u-main" onClick={onMastery}>🏆 Open Chess Mastery ▶</button></div>}
      </div>}
      {/* ---- weekly check ---- */}
      {prog && D.log.some(s => s.progId === prog.id) && <div className="rb-card"><h3>🔬 Did it work? <span lang="ja" className="u-small">効果チェック</span></h3><p className={'rh-verdict ' + (W.improved === true ? 'better' : W.improved === false ? 'warn' : '')}>{W.text}</p><p className="u-small">Improvement means fewer of these mistakes in your real games — puzzles alone never count. Review or import your new games and the coach re-checks.</p></div>}

      <div className="rb-card"><h3>ℹ️ How the coach thinks</h3><ul className="rb-facts u-small"><li>Every statement comes from your stored games and mistake records. One mistake is never called a weakness: it must repeat in two or more games.</li><li>Confirmed = material or mate lost by force. Likely = the engine’s line supports it. Uncertain = a positional judgement by {P.engines.includes('sf') ? 'the engine' : 'the small Radar engine, which is weak at positional judgement'}; those never become “facts”.</li><li>Mastery needs repeated success without hints, success again days later, and — when you play — no return of the mistake in your games.</li>{P.clockGames < 3 && <li>No claims about time management: {P.clockGames ? `only ${P.clockGames} game${P.clockGames === 1 ? ' has' : 's have'}` : 'no game has'} clock data.</li>}</ul></div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

function SkillCard({ A, open, onOpen, canOpen, onOpenGame, order }: { A: Assessment; open: boolean; onOpen: () => void; canOpen: (g: string) => boolean; onOpenGame?: (g: string) => void; order: string[] }) {
  const I = AREAS[A.area]; const S = STATUS_INFO[A.status]; const m = A.mastery;
  return (
    <div className={'hc-skill ' + S.cls + (open ? ' open' : '')}>
      <button className="hc-skillbtn" aria-expanded={open} onClick={onOpen}>
        <span className="hc-skillh"><span className="hc-icon">{I.icon}</span><b>{I.en}</b></span>
        <span className={'hc-status ' + S.cls}>{S.icon} {S.en} <span lang="ja">{S.ja}</span></span>
        <span className="u-small">{A.statusText}</span>
        <span className="u-small hc-meta">{A.trend ? TREND[A.trend] : ''}{A.trend ? ' · ' : ''}sure: <span className="hc-conf" title={A.confText}>{CONF[A.conf]}</span>{m && m.sessions.length ? ` · ${MASTERY_INFO[m.status].icon} ${MASTERY_INFO[m.status].en}` : ''}</span>
      </button>
      {open && <div className="hc-skillbody">
        <p>👉 <b>Next:</b> {A.next}</p>
        <p className="u-small">Confidence {A.confText}.{A.trend ? ` Trend: ${A.trendText}` : ` ${A.trendText}`}</p>
        {A.transfer && <p className="rm-warn u-small">🔀 {A.transferText}</p>}
        {A.evidence.length > 0 ? <><p className="u-small"><b>Evidence from your games</b> ({A.n} case{A.n === 1 ? '' : 's'} in {A.games} of {A.gamesTotal}; red = played, green = better):</p>
          <div className="rh-prior">{A.evidence.map(e => <div key={e.id} className="rh-pcase"><Mini fen={e.fen} san={e.san} best={e.best} /><p className="u-small">{e.date} · {LBL[e.label] || '•'} {mv(e)} · {e.conf}{order.indexOf(e.gid) >= 0 ? ` · game ${order.indexOf(e.gid) + 1}` : ''}<br />{e.text}</p>{canOpen(e.gid) && <button className="u-btn hc-tiny" onClick={() => onOpenGame!(e.gid)}>📂 Open</button>}</div>)}</div></> : <p className="u-small">No serious mistake of this kind in your analysed games{A.gamesTotal ? '' : ' (none yet)'}.</p>}
        {m && m.sessions.length > 0 && <p className="u-small">🏋️ Training: {trainingTrend(m).text} ({m.sessions.length} session{m.sessions.length === 1 ? '' : 's'}, {m.independent} of {m.attempts} positions solved without hints)</p>}
      </div>}
    </div>
  );
}

/* ---------------- the interactive lesson ---------------- */
function Lesson({ tasks, day, onDone, onQuit }: { tasks: Task[]; day: Day; onDone: (items: SessionItem[]) => void; onQuit: (items: SessionItem[]) => void }) {
  return <TaskPlayer tasks={tasks} title={`♟️ Day ${day.day}: ${day.title}`} doneTitle={`🏁 Session done: Day ${day.day} — ${day.title}`} doneNote="The coach recorded this session (skill, date, positions, hints, time). Your mastery status updates from repeated sessions, not from one." backLabel="♟️ Back to my coach" onDone={onDone} onQuit={onQuit} />;
}
/** The board player used by the Head Coach lessons and the Chess Mastery sessions: questions, three progressive hints,
    a second try, "Show me", then the solution drawn on the board. allowHints=false makes an independent test;
    hideKind=true is the mixed challenge (the student must first recognise which idea the position is about). */
export type PlayerProps = { tasks: Task[]; title: string; allowHints?: boolean; hideKind?: boolean; doneTitle?: string; doneNote?: string; backLabel?: string; onDone: (items: SessionItem[]) => void; onQuit: (items: SessionItem[]) => void };
export function TaskPlayer({ tasks, title, allowHints = true, hideKind = false, doneTitle = '🏁 Session done', doneNote = '', backLabel = '⬅ Back', onDone, onQuit }: PlayerProps) {
  const [k, setK] = useState(0); const T = tasks[k];
  const [hints, setHints] = useState(0); const [tries, setTries] = useState(0); const [taps, setTaps] = useState<number[]>([]); const [sel, setSel] = useState<number | null>(null);
  const [res, setRes] = useState<{ ok: boolean; text: string; rev?: any; move?: Move; final: boolean; shown?: boolean } | null>(null);
  const [items, setItems] = useState<SessionItem[]>([]); const t0 = useRef(Date.now()); const [bubble, setBubble] = useState<string>('');
  const [done, setDone] = useState(false);
  if (done || !T) {
    const n = items.filter(i => !i.revision).length; const c = items.filter(i => !i.revision && i.ok).length; const ind = items.filter(i => !i.revision && i.ok && i.hints === 0 && i.tries <= 1).length; const ms = items.reduce((a, i) => a + i.ms, 0);
    const pct = n ? Math.round(100 * c / n) : 0;
    return <div className="rb-wrap hc-wrap"><div className="rb-card u-center"><h3>{doneTitle}</h3>
      <div className="rh-stats hc-stats"><div><b>{c}/{n}</b><span>right</span></div><div><b>{ind}</b><span>without hints</span></div><div><b>{items.reduce((a, i) => a + i.hints, 0)}</b><span>hints used</span></div><div><b>{Math.round(ms / 60000)}’{String(Math.round(ms / 1000) % 60).padStart(2, '0')}</b><span>time</span></div></div>
      <p className="rh-verdict">{pct >= 80 ? 'Strong session. The real test is your next game: use the same question before every move.' : pct >= 50 ? 'Good work — half or more right, and every wrong answer showed you exactly what to look for. We repeat this skill soon.' : 'That was hard, and that is fine: these positions come from the mistakes that cost you games. We will come back to them with more hints, and it gets easier.'}</p>
      {doneNote && <p className="u-small">{doneNote}</p>}
      <div className="u-row"><button className="u-btn u-main rb-big" onClick={() => onDone(items)}>{backLabel}</button></div></div></div>;
  }
  const B = new Board(T.fen); const legal = B.moves(); const flip = B.turn === 'b'; const info = TASK_INFO[T.kind]; const how = info.how;
  const record = (ok: boolean) => { const it: SessionItem = { id: T.id, kind: T.kind, area: T.area, fen: T.fen, own: T.own, ok, hints, tries: tries + 1, ms: Date.now() - t0.current, revision: T.revision, skillId: (T as any).skillId }; setItems(x => [...x.filter(i => i.id !== T.id), it]); };
  const hintText = (n: number) => T.hints[Math.min(2, n - 1)];
  const useHint = () => { if (!allowHints || hints >= 3 || res) return; const h = hints + 1; setHints(h); setBubble(hintText(h)); sfx.tick(); };
  const finishWrong = (text: string, rev?: any, move?: Move) => {
    const t = tries + 1; setTries(t);
    if (t >= 2 || hints >= 3 || !allowHints) { record(false); setRes({ ok: false, text, rev, move, final: true }); setBubble('Not this time — and that is exactly what training is for. Here is the answer and the thinking behind it.'); sfx.bad(); }
    else { setRes({ ok: false, text, rev, move, final: false }); const h = Math.min(3, hints + 1); setHints(h); setBubble(`${text} Try once more. ${hintText(h)}`); sfx.bad(); }
  };
  const finishRight = (text: string, rev?: any, move?: Move) => { record(true); setRes({ ok: true, text, rev, move, final: true }); setBubble(hints === 0 && tries === 0 ? 'Exactly — and you found it on your own. That is the habit we want in your games.' : 'Yes. Now you have seen it once with help; next time, try to find it before the hint.'); sfx.good(); };
  const giveUp = () => { record(false); setRes({ ok: false, text: 'Here is the answer.', final: true, shown: true }); setBubble('No problem. Look at the answer, then say in your head what you should have noticed first.'); };
  const retry = () => { setRes(null); setTaps([]); setSel(null); };
  const answerTap = (s: number) => {
    if (res && res.final) return;
    if (how === 'tap') { setTaps([s]); const g = gradeTask(T, { squares: [s] }); if (g.ok) finishRight(g.text); else finishWrong(g.text); return; }
    if (how === 'taps') { setTaps(t => (t.includes(s) ? t.filter(x => x !== s) : [...t, s])); return; }
    if (how === 'move') { if (res) setRes(null);
      if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { setSel(null); const g = gradeTask(T, { move: m }); if (g.ok) finishRight(g.text, g.rev, m); else finishWrong(g.text, g.rev, m); return; } }
      setSel(legal.some(m => m.from === s) ? s : null); }
  };
  const checkTaps = () => { const g = gradeTask(T, { squares: taps }); if (g.ok) finishRight(g.text); else finishWrong(g.text); };
  const choose = (i: number) => { if (res && res.final) return; const g = gradeTask(T, { choice: i }); if (g.ok) finishRight(g.text); else finishWrong(g.text); };
  const next = () => { if (k + 1 >= tasks.length) { setDone(true); return; } t0.current = Date.now(); setHints(0); setTries(0); setTaps([]); setSel(null); setRes(null); setBubble(''); setK(k + 1); };
  /* the board: hints light up squares; after the answer the solution is drawn */
  const hi: any = {}; const arrows: any[] = []; let board = B.b; let last: Move | null = null; let marks: any;
  if (hints >= 2 && !(res && res.final)) T.hintSquares.slice(1, hints).flat().forEach(s => { hi[s] = ['blue']; });
  if (res && res.final) {
    T.truth.forEach(s => { hi[s] = [res.ok || T.kind !== 'loose' ? 'green' : 'red']; });
    if (T.kind === 'loose') marks = Object.fromEntries([...T.truth.map(s => [s, taps.includes(s) ? '✅' : '❗']), ...taps.filter(s => !T.truth.includes(s)).map(s => [s, '✖'])]);
    if (res.move) { const A2 = new Board(T.fen); A2.make(res.move); board = A2.b; last = res.move; arrows.push({ from: res.move.from, to: res.move.to, color: res.ok ? 'green' : 'red' }); if (!res.ok && res.rev && res.rev.reply) arrows.push({ from: res.rev.reply.from, to: res.rev.reply.to, color: 'orange', dash: true }); }
    if (!res.ok || !res.move) { const s0 = T.sol[0]; const m = s0 ? legal.find(x => uci(x) === s0) : null; if (m) arrows.push({ from: m.from, to: m.to, color: 'green', dash: !res.move }); }
    if (T.kind === 'reply') { const c = T.choices.find(x => x.ok); if (c) { const Bn = new Board(T.fen); Bn.makeNull(); const m = Bn.parse(c.san); if (m) arrows.push({ from: m.from, to: m.to, color: 'red' }); } }
  }
  const dots = how === 'move' && sel !== null && !(res && res.final) ? legal.filter(m => m.from === sel).map(m => m.to) : [];
  const pct = Math.round(100 * k / tasks.length);
  return (
    <div className="rb-wrap rb-play hc-wrap">
      <div className="rb-hud"><span>{title}</span><span>{k + 1}/{tasks.length}</span><span>✅ {items.filter(i => i.ok).length}</span><span className="rb-prog" aria-label={`${pct}%`}><i style={{ width: pct + '%' }} /></span></div>
      <p className="rb-banner">{hideKind ? <><b>🎲 Mixed challenge</b> <span lang="ja" className="u-small">ミックス</span> <span className="u-small">· which idea is it? Decide first, then play.</span></> : <>{info.icon} <b>{info.en}</b> <span lang="ja" className="u-small">{info.ja}</span></>}{T.revision ? <span className="u-small"> · 🔁 spaced revision ({AREAS[T.area].short})</span> : null}<br /><span className="u-small">{T.own ? '📌 ' : '🧩 '}{T.title} · you are {B.turn === 'w' ? '⚪ White' : '⚫ Black'}{T.level >= 2 ? ` · level ${T.level}` : ''}</span></p>
      <div className="rb-coach hc-bubble" aria-live="polite"><p className="rb-coach-h">🗣️ Coach</p><p className="rb-coach-msg">{bubble || (hideKind ? 'Which idea is in this position? Find the move — no label this time.' : T.question)} <button className="rb-say" onClick={() => say(bubble || T.question)} aria-label="Listen">🔊</button></p>{!bubble && <p className="u-small" lang="ja">🇯🇵 {T.ja}</p>}</div>
      <RadarBoard board={board} flip={flip} hi={hi} arrows={arrows} marks={marks} last={last} sel={sel} dots={dots} picked={how === 'taps' || (how === 'tap' && !(res && res.final)) ? taps : []} onTap={res && res.final ? undefined : answerTap} label="Lesson board" />
      {how === 'choice' && !(res && res.final) && <div className="rb-chips">{T.choices.map((c, i) => <button key={c.san} className="u-btn" onClick={() => choose(i)}>{c.san}</button>)}</div>}
      {!(res && res.final) && <div className="u-row">
        {how === 'taps' && <button className="u-btn u-main" onClick={checkTaps}>✔ Check ({taps.length} marked)</button>}
        {allowHints ? <button className="u-btn" disabled={hints >= 3} onClick={useHint}>💡 Hint {hints}/3</button> : <span className="u-small">🚫 no hints: independent test</span>}
        <button className="u-btn rb-skip" onClick={giveUp}>👀 Show me</button>
      </div>}
      {res && res.final && <div className={'rb-step ' + (res.ok ? 'ok' : 'no')}>
        <p className={'rb-res ' + (res.ok ? 'ok' : res.shown ? '' : 'no')}>{res.ok ? '✅ ' : res.shown ? '👀 ' : '❌ '}{res.text}{res.ok ? ` +${hints === 0 && tries === 0 ? 15 : 10}` : ''}</p>
        <p><b>Solution:</b> {T.explain}</p>
        {res.rev && !res.ok && res.rev.lesson && <p className="rb-lesson">💡 {res.rev.lesson}</p>}
        {res.rev && !res.ok && res.rev.replySan && <p className="u-small">After your {res.rev.playedSan}: {LABEL_INFO[res.rev.label].icon} {LABEL_INFO[res.rev.label].en} · their best reply {res.rev.replySan}.</p>}
        {T.kind === 'threat' && T.truth[0] !== undefined && <p className="u-small">The piece in danger: your {pieceName(B.b[T.truth[0]])} on {sqName(T.truth[0])}.</p>}
        <div className="u-row"><button className="u-btn u-main rb-snext" onClick={next}>{k + 1 >= tasks.length ? '🏁 Finish' : 'Next ▶'}</button></div>
      </div>}
      {res && !res.final && <div className="u-row"><button className="u-btn u-main" onClick={retry}>🔁 Try again</button><button className="u-btn" onClick={giveUp}>👀 Show me</button></div>}
      <div className="u-row"><button className="u-btn" onClick={() => onQuit(items)}>⬅ Stop</button></div>
    </div>
  );
}
