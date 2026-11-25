// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radarMastery.test.ts (logic) + RadarMastery.test.tsx
/* ♟️ CHESS MASTERY (Nov 2026): the student-facing screen of the Mastery System. All the thinking is in radarMastery.ts.
   MasteryTab   : today's queue · the learning journey · the skill map · mastered · to revisit · learning history.
   SkillPage    : one skill: Discover lesson, status and confidence, training numbers, real-game evidence, history.
   Session      : runs a queue item on the board with the shared TaskPlayer (hints for guided work, none for tests). */
import { useMemo, useState } from 'react';
import { Board } from './chess';
import { RadarBoard } from './RadarBoard';
/* 25 Nov 2026: explicit .tsx so Windows (case-insensitive) does not pick radarHeadCoach.ts first */
import { TaskPlayer } from './RadarHeadCoach.tsx';
import { type SessionItem, type LinkKind, type Area } from './radarHeadCoach';
import { SKILLS, SKILL_BY_ID, CATS, STATUS_INFO, CRITERIA, INTERVALS, skillsOfCat, loadBook, saveBook, evidenceFor, regressOnGames, overview, buildQueue, tasksFor, applyItems, exercisesFor, assess, eligible, independent, weaknessScores, DAY, type Book, type QueueItem, type SkillId, type Assessment, type GameEvidence } from './radarMastery';
import { say } from '../lib/speech';
import { lessonsForSkill } from '../motion/lessonRegistry';

const LINKS: Record<string, string> = { theatre: '🎭 Lesson Theatre', deck: '🔁 Fix my blunders', lab: '🧪 Candidate Lab', itd: '👁️ Threat Detector', drill: '🧩 Shape drill', openings: '📖 Openings', spar: '⚔️ Sparring', review: '📥 Review a game', nemesis: '👿 Nemesis' };
const TR: Record<string, { icon: string; en: string; cls: string }> = { unavailable: { icon: '—', en: 'not measurable yet', cls: 'na' }, none: { icon: '·', en: 'no situation yet', cls: 'na' }, applied: { icon: '🎖️', en: 'demonstrated', cls: 'ok' }, promising: { icon: '🌱', en: 'promising, unverified', cls: 'mid' }, mixed: { icon: '↔️', en: 'mixed in games', cls: 'mid' }, recurring: { icon: '⚠️', en: 'weak in games', cls: 'bad' } };
const dateOf = (t: number) => (t ? new Date(t).toLocaleDateString() : '—');
function Mini({ fen, san, ok }: { fen: string; san?: string; ok?: boolean }) { let B: Board; try { B = new Board(fen); } catch { return null; } const a: any[] = []; try { const m = san ? B.parse(san) : null; if (m) a.push({ from: m.from, to: m.to, color: ok === false ? 'red' : 'green' }); } catch { /* */ } return <div className="rh-mini"><RadarBoard board={B.b} flip={B.turn === 'b'} small arrows={a} label="Position" /></div>; }

type Props = { K: (k: string) => string; store: any; owner: { kind: string; label: string }; headCoach?: Area | null; onGo: (where: LinkKind, shape?: string) => void; onOpenGame?: (gid: string) => void; onPoints: (n: number) => void; onBack: () => void };
export function MasteryTab({ K, store, owner, headCoach = null, onGo, onOpenGame, onPoints, onBack }: Props) {
  const [tick, setTick] = useState(0); const refresh = () => setTick(t => t + 1);
  const D = useMemo(() => {
    const recs = store.get(K('mistakes'), []); const glog = store.get(K('glog'), []); const archive = store.get(K('archive'), []);
    const book0 = loadBook(store, K); const now = Date.now();
    const E = evidenceFor(book0, archive, recs, now); const book = regressOnGames(E.book, archive, recs, now);
    if (book !== book0) saveBook(store, K, book); /* a new evidence cache, or a skill sent back to revision by new games */
    const clockGames = new Set([...archive.filter((a: any) => a && a.clk && a.clk.some((x: any) => x !== null)).map((a: any) => a.id)]).size;
    const O = overview(book, E.ev, now); const Q = buildQueue(book, { recs, log: glog, archive, ev: E.ev, headCoach, now, clockGames });
    const today = store.get(K('mastery.today'), null); const doneToday = today && today.date === new Date(now).toDateString() ? today.done : [];
    return { recs, glog, archive, book, ev: E.ev, O, Q, doneToday, W: weaknessScores(recs, glog) };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const [screen, setScreen] = useState<'home' | 'skill' | 'session'>('home'); const [skill, setSkill] = useState<SkillId | null>(null);
  const [run, setRun] = useState<{ items: QueueItem[]; i: number; tasks: any[]; discover: boolean } | null>(null); const [prep, setPrep] = useState(false);
  const start = (items: QueueItem[], i = 0) => {
    if (i >= items.length) { setRun(null); setScreen('home'); refresh(); return; }
    const it = items[i]; setPrep(true);
    setTimeout(() => { const tasks = tasksFor(it, { recs: D.recs, book: D.book, now: Date.now() }); setRun({ items, i, tasks, discover: it.stage === 'discover' }); setPrep(false); setScreen('session'); }, 30);
  };
  const finishItem = (items: SessionItem[]) => {
    if (!run) return; const it = run.items[run.i]; const at = Date.now();
    let book = loadBook(store, K); book = applyItems(book, it, items, at, { recurring: id => !!(D.ev[id] && D.ev[id].status === 'recurring') }); saveBook(store, K, book);
    const today = store.get(K('mastery.today'), null); const date = new Date(at).toDateString(); const done = today && today.date === date ? today.done : []; store.set(K('mastery.today'), { date, done: [...new Set([...done, it.id])] });
    onPoints(items.filter(x => x.ok).length * 10 + items.filter(x => x.ok && x.hints === 0 && x.tries <= 1).length * 5);
    start(run.items, run.i + 1);
  };
  if (screen === 'session' && run) {
    const it = run.items[run.i]; const def = SKILL_BY_ID[it.skill]; const title = `${it.label} · ${run.i + 1}/${run.items.length}`;
    if (run.discover && def) return <Discover def={def} onGo={() => setRun({ ...run, discover: false })} onBack={() => { setRun(null); setScreen('home'); }} />;
    if (!run.tasks.length) return <div className="rb-wrap"><div className="rb-card"><h3>{it.label}</h3><p>No board position is available for this skill yet{def && def.links.length ? `: train it in ${def.links.map(l => LINKS[l]).join(' / ')}.` : '.'}</p><div className="u-row">{def && def.links[0] && <button className="u-btn u-main" onClick={() => onGo(def.links[0] as LinkKind, def.shapes[0])}>{LINKS[def.links[0]]} ▶</button>}<button className="u-btn" onClick={() => start(run.items, run.i + 1)}>Skip ▶</button></div></div></div>;
    return <TaskPlayer key={it.id} tasks={run.tasks} title={title} allowHints={it.hints} hideKind={!!it.hide} doneTitle={`🏁 ${it.label}`} doneNote={it.stage === 'review' || it.stage === 'independent' ? 'Counted as an independent test: no hints, new positions. The next review date moves with the result.' : it.stage === 'mixed' ? 'A mixed challenge: each skill’s result is recorded on its own.' : 'Guided practice is recorded, but only hint-free successes count towards mastery.'} backLabel={run.i + 1 < run.items.length ? 'Next activity ▶' : '♟️ Back to Chess Mastery'} onDone={finishItem} onQuit={items => (items.length ? finishItem(items) : (setRun(null), setScreen('home')))} />;
  }
  if (screen === 'skill' && skill) return <SkillPage id={skill} D={D} onGo={onGo} onOpenGame={onOpenGame} onPractice={(stage: 'discover' | 'guided' | 'independent') => { const def = SKILL_BY_ID[skill]; const it: QueueItem = { id: `${stage}-${skill}`, kind: stage === 'discover' ? 'discover' : stage === 'guided' ? 'guided' : 'test', skill, stage, n: 3, min: 6, why: '', label: `${stage === 'discover' ? '✨ Discover' : stage === 'guided' ? '📘 Guided practice' : '🧪 Independent test'}: ${def.en}`, hints: stage !== 'independent', priority: 0 }; start([it]); }} onBack={() => { setSkill(null); setScreen('home'); refresh(); }} />;

  const { O, Q, ev, book } = D; const C = O.counts; const left = Q.items.filter(i => !D.doneToday.includes(i.id));
  return (
    <div className="rb-wrap hc-wrap ms-wrap">
      <div className="rb-hero hc-hero"><h2>♟️ Chess Mastery</h2><p className="rb-sub">Learn it · practise it · remember it · prove it in games <span lang="ja">学ぶ・練習する・覚える・実戦で証明する</span></p>
        <p className="u-small">Mastery history of <b>{owner.kind === 'student' ? owner.label : owner.kind === 'teacher' ? 'the teacher’s own games' : 'everyone on this device (shared)'}</b></p></div>

      {/* ---- today ---- */}
      <div className="rb-card hc-today"><h3>📅 What should I practise today? <span lang="ja" className="u-small">今日の練習</span></h3>
        <p className="hc-headline">{Q.target}</p>
        {Q.empty ? <p className="u-small">Review one of your games and the first concepts appear here. Or open any skill in the map below and start with its Discover lesson.</p> : <>
          <ul className="hc-blocks">{Q.items.map(it => <li key={it.id} className={D.doneToday.includes(it.id) ? 'done' : 'in'}><span className="hc-min">{Math.round(it.min)}’</span><span>{D.doneToday.includes(it.id) ? '✅ ' : ''}<b>{it.label}</b><br /><span className="u-small">{it.why}</span></span></li>)}</ul>
          <p className="u-small">About {Q.minutes} minutes. {D.doneToday.length ? `${D.doneToday.length} of ${Q.items.length} done today — continue where you left off.` : ''}</p>
          <div className="u-row"><button className="rb-glow hc-start" disabled={prep || !left.length} onClick={() => start(left)}>{prep ? '📡 Preparing positions…' : left.length === Q.items.length ? '▶ START TODAY’S SESSION' : left.length ? `▶ CONTINUE (${left.length} left)` : '✅ ALL DONE TODAY'}</button></div></>}
        {headCoach && <p className="u-small u-center">Your Head Coach’s focus ({headCoach}) counts double in today’s choice.</p>}
      </div>

      {/* ---- journey ---- */}
      <div className="rb-card"><h3>🗺️ Your learning journey <span lang="ja" className="u-small">学びの道のり</span></h3>
        <div className="ms-journey">{(['not_started', 'learning', 'practising', 'ready', 'mastered', 'demonstrated', 'revision'] as const).map(s => <div key={s} className={'ms-tile ' + STATUS_INFO[s].cls}><b>{C[s]}</b><span>{STATUS_INFO[s].icon} {STATUS_INFO[s].en}</span></div>)}<div className="ms-tile due"><b>{O.due}</b><span>🔔 Due for review</span></div></div>
        <p className="u-small">{SKILLS.length} skills in 8 categories. These are separate counts on purpose: puzzle performance, independent understanding, retention over time and real-game application are never mixed into one score.</p></div>

      {/* ---- skill map ---- */}
      <div className="rb-card"><h3>🧩 My skill map <span lang="ja" className="u-small">スキルマップ</span></h3>
        <p className="u-small">Tap a skill for its lesson, history and real-game evidence. Training status on the left, game application on the right.</p>
        {(Object.keys(CATS) as any[]).map(cat => <div key={cat} className="ms-cat"><h4 className="rb-h">{CATS[cat].icon} {CATS[cat].en} <span lang="ja" className="u-small">{CATS[cat].ja}</span></h4>
          <div className="ms-grid">{skillsOfCat(cat).map(d => { const A = O.assessed[d.id]; const S = STATUS_INFO[A.status]; const e = ev[d.id]; const t = TR[e ? e.status : 'unavailable']; const w = D.W[d.id];
            return <button key={d.id} className={'ms-skill ' + S.cls} onClick={() => { setSkill(d.id); setScreen('skill'); }}>
              <span className="ms-skillh"><b>{d.en}</b>{w && w.games >= 2 ? <span className="ms-weak" title="recurring in your games">🎯 {w.games} games</span> : null}</span>
              <span className="ms-row"><span className={'ms-st ' + S.cls}>{S.icon} {S.en}</span><span className={'ms-tr ' + t.cls}>{t.icon} {t.en}</span></span>
              {A.status !== 'not_started' && <span className="ms-bar" aria-label={`${A.recentOk} of ${CRITERIA.window} recent independent`}><i style={{ width: `${Math.round(100 * Math.min(1, A.recentOk / CRITERIA.needOk))}%` }} /></span>}
              <span className="u-small">{A.status === 'not_started' ? d.what : `${A.recentOk}/${A.recentN || 0} independent in the last ${CRITERIA.window} · sure: ${A.conf}${book.skills[d.id] && book.skills[d.id].due ? ` · review ${book.skills[d.id].due <= Date.now() ? 'due' : dateOf(book.skills[d.id].due)}` : ''}`}</span>
            </button>; })}</div></div>)}</div>

      {/* ---- mastered ---- */}
      {O.mastered.length > 0 && <div className="rb-card"><h3>🏆 Mastered skills <span lang="ja" className="u-small">マスターしたスキル</span></h3>
        <ul className="hc-skills">{O.mastered.map(id => { const st = book.skills[id]; const A = O.assessed[id]; const e = ev[id]; const lastInd = eligible(st.attempts).filter(independent).slice(-1)[0];
          return <li key={id}><b>{SKILL_BY_ID[id].en}</b> <span className={'hc-m ' + (A.status === 'demonstrated' ? 'mastered' : 'ready')}>{STATUS_INFO[A.status].icon} {STATUS_INFO[A.status].en}</span><br />
            <span className="u-small">First learned {dateOf(st.firstAt)} · mastered {dateOf(st.masteredAt || 0)} · {A.reviewsOk} successful spaced review{A.reviewsOk === 1 ? '' : 's'} · last independent test {lastInd ? dateOf(lastInd.at) : '—'} · retention: {st.due ? (st.due <= Date.now() ? 'review due now' : `next check ${dateOf(st.due)} (${st.interval}-day interval)`) : '—'}</span><br />
            <span className="u-small">🎮 {e ? e.text : 'no game evidence yet'}</span></li>; })}</ul></div>}

      {/* ---- revisit ---- */}
      {O.revisit.length > 0 && <div className="rb-card"><h3>🔁 Skills to revisit <span lang="ja" className="u-small">もう一度見直すスキル</span></h3>
        <p className="u-small">Forgetting is normal. A little more practice will help these stick — that is why they came back.</p>
        <ul className="hc-skills">{O.revisit.map(id => <li key={id}><b>{SKILL_BY_ID[id].en}</b> <span className="hc-m revision">🔁 revision</span><br /><span className="u-small">Why: {book.skills[id].revisionWhy || O.assessed[id].text}</span></li>)}</ul></div>}

      {/* ---- history ---- */}
      {O.timeline.length > 0 && <div className="rb-card"><h3>📈 Learning history <span lang="ja" className="u-small">学びの記録</span></h3>
        <ul className="ms-timeline">{O.timeline.map(w => <li key={w.week}><span className="ms-week">{w.week}</span><span className="ms-tl"><i style={{ width: `${Math.min(100, w.attempts * 4)}%` }} /><b style={{ width: `${Math.min(100, w.independent * 4)}%` }} /></span><span className="u-small">{w.attempts} attempts · {w.independent} independent · {w.skills} skill{w.skills === 1 ? '' : 's'}</span></li>)}</ul>
        <p className="u-small">Dark = answers without hints. Volume is not the goal; independent answers that hold up weeks later are.</p></div>}

      <div className="rb-card"><h3>ℹ️ How mastery is judged</h3><ul className="rb-facts u-small"><li>Only the first attempt of a position on a day counts, and “independent” means no hint and first try. Mastered in training needs {CRITERIA.needOk} of the last {CRITERIA.window} eligible attempts, {CRITERIA.sessions}+ sessions, {CRITERIA.days}+ days, {CRITERIA.positions}+ different positions and {CRITERIA.reviews}+ spaced reviews.</li><li>Reviews return after {INTERVALS.join(' · ')} days; a miss or a heavily assisted answer brings a skill back sooner.</li><li>“Demonstrated in games” needs real situations in {CRITERIA.transferGames}+ analysed games. Where the stored analysis cannot find the situation, the evidence is marked unavailable — never assumed.</li></ul></div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- Stage 1: Discover ---------------- */
function Discover({ def, onGo, onBack }: { def: any; onGo: () => void; onBack: () => void }) {
  const L = def.lesson; let B: Board | null = null; let m: any = null; const [shown, setShown] = useState(false);
  if (L) { try { B = new Board(L.fen); m = B.parse(L.san); } catch { B = null; } }
  const after = () => { if (!B || !m) return null; const A = new Board(L.fen); A.make(m); return A.b; };
  return (
    <div className="rb-wrap hc-wrap">
      <div className="rb-hero"><h2>✨ {def.en}</h2><p className="rb-sub">Discover <span lang="ja">{def.ja}</span></p></div>
      <div className="rb-coach hc-bubble"><p className="rb-coach-h">🗣️ Coach</p><p className="rb-coach-msg">{def.what} <button className="rb-say" onClick={() => say(`${def.what} ${def.why}`)} aria-label="Listen">🔊</button></p></div>
      <div className="rb-card"><p><b>Why it matters:</b> {def.why}</p><p><b>When it appears:</b> {def.when}</p><p className="rb-lesson">💡 <b>How to use it:</b> {def.use}</p></div>
      {B && <div className="rb-card"><p><b>Example</b> — {B.turn === 'w' ? 'White' : 'Black'} to move.{shown ? '' : ' Look first: what would you play?'}</p>
        <RadarBoard board={shown && m ? after() : B.b} flip={B.turn === 'b'} arrows={shown && m ? [{ from: m.from, to: m.to, color: 'green' }] : []} last={shown ? m : null} label="Example board" />
        {shown ? <p><b>{L.san}</b> — {L.note}</p> : <div className="u-row"><button className="u-btn" onClick={() => setShown(true)}>👀 Show the idea</button></div>}</div>}
      <div className="u-row"><button className="u-btn u-main rb-big" onClick={onGo}>Got it — guided practice ▶</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- one skill ---------------- */
function SkillPage({ id, D, onGo, onOpenGame, onPractice, onBack }: { id: SkillId; D: any; onGo: any; onOpenGame?: (g: string) => void; onPractice: (s: 'discover' | 'guided' | 'independent') => void; onBack: () => void }) {
  const def = SKILL_BY_ID[id]; const st = D.book.skills[id]; const A: Assessment = assess(st, Date.now(), D.ev[id] || null); const e: GameEvidence | undefined = D.ev[id]; const S = STATUS_INFO[A.status]; const w = D.W[id];
  const E = st ? eligible(st.attempts) : []; const recent = st ? st.attempts.slice(-12).reverse() : [];
  const canOpen = (gid: string) => !!onOpenGame && D.archive.some((a: any) => a && a.id === gid);
  return (
    <div className="rb-wrap hc-wrap">
      <div className="rb-hero"><h2>{CATS[def.cat].icon} {def.en}</h2><p className="rb-sub">{CATS[def.cat].en} <span lang="ja">{def.ja}</span></p></div>
      <div className={'rb-card ms-status ' + S.cls}><p className="hc-headline">{S.icon} {S.en} <span lang="ja" className="u-small">{S.ja}</span></p><p className="rh-verdict">{A.text}</p><p className="u-small">Confidence {A.confText}.</p>
        {A.status === 'mastered' && <p className="u-small">🎮 Game transfer unverified: {A.transferText}</p>}
        <div className="u-row">{A.status === 'not_started' ? <button className="u-btn u-main" onClick={() => onPractice('discover')}>✨ Discover this skill ▶</button> : <><button className="u-btn u-main" onClick={() => onPractice('guided')}>📘 Practise with hints</button><button className="u-btn" onClick={() => onPractice('independent')}>🧪 Independent test (no hints)</button></>}
          {def.links.map(l => <button key={l} className="u-btn" onClick={() => onGo(l, def.shapes[0])}>{LINKS[l]}</button>)}
          {lessonsForSkill(id).length > 0 && <button className="u-btn" onClick={() => onGo('theatre', id)}>🎭 Watch it in the Lesson Theatre ({lessonsForSkill(id).length})</button>}</div></div>
      <div className="rb-card"><h4 className="rb-h">📖 The idea</h4><p>{def.what}</p><p className="u-small"><b>Why:</b> {def.why} <b>When:</b> {def.when}</p><p className="rb-lesson">💡 {def.use}</p>
        {def.lesson && <div className="rh-prior"><Mini fen={def.lesson.fen} san={def.lesson.san} /><p className="u-small">{def.lesson.san}: {def.lesson.note}</p></div>}</div>
      <div className="rb-card"><h4 className="rb-h">🏋️ Training</h4>
        {!st ? <p className="u-small">No attempts yet.</p> : <><div className="rh-stats hc-stats"><div><b>{st.attempts.length}</b><span>attempts</span></div><div><b>{E.filter(independent).length}</b><span>independent ✓</span></div><div><b>{A.sessions}</b><span>sessions</span></div><div><b>{A.positions}</b><span>positions (recent)</span></div><div><b>{A.reviewsOk}/{A.reviewsOk + A.reviewsFail}</b><span>spaced reviews</span></div></div>
          <p className="u-small">Next review: {st.due ? (st.due <= Date.now() ? 'due now' : `${dateOf(st.due)} (${st.interval}-day interval)`) : 'after your first independent success'} · first practised {dateOf(st.firstAt)} · last {dateOf(st.lastAt)}{st.lapses ? ` · ${st.lapses} lapse${st.lapses === 1 ? '' : 's'}` : ''}</p></>}
        {w && <p className="u-small">🎯 In your games: {w.n} related mistake{w.n === 1 ? '' : 's'} in {w.games} game{w.games === 1 ? '' : 's'}.</p>}</div>
      <div className="rb-card"><h4 className="rb-h">🎮 Real games</h4>
        <p className={'rh-verdict ' + (e && e.status === 'applied' ? 'better' : e && e.status === 'recurring' ? 'warn' : '')}>{A.transferText}</p>
        {e && e.status !== 'unavailable' && (e.chances > 0 || e.recurring > 0) && <div className="rh-stats hc-stats"><div><b>{e.games}</b><span>games since</span></div>{e.kind !== 'mistakes' && <div><b>{e.chances}</b><span>{e.kind === 'chance' ? 'opportunities' : 'dangers'}</span></div>}{e.kind !== 'mistakes' && <div><b>{e.taken}</b><span>handled well</span></div>}{e.kind !== 'mistakes' && <div><b>{e.missed}</b><span>missed</span></div>}<div><b>{e.recurring}</b><span>related mistakes</span></div></div>}
        {e && e.examples.length > 0 && <div className="rh-prior">{e.examples.slice(0, 4).map(x => <div key={x.gid + ':' + x.ply} className="rh-pcase"><Mini fen={x.fen} san={x.san} ok={x.ok} /><p className="u-small">{x.date} · {x.title} · {x.ok ? '✅ found it' : '❌ missed'}</p>{canOpen(x.gid) && <button className="u-btn hc-tiny" onClick={() => onOpenGame!(x.gid)}>📂 Open</button>}</div>)}</div>}
        <p className="u-small">{def.transfer === 'chance' ? 'Opportunities = positions in your analysed games where this motif was available to you (found with the same threat facts the replay uses); “handled well” = you played it.' : def.transfer === 'danger' ? 'Dangers = positions where this threat was on the board against you; “handled well” = the analysis rated your move good or best.' : def.transfer === 'mistakes' ? 'Only the mistakes can be measured for this skill; a quiet game is not proof.' : 'Not measurable from the stored analysis.'}</p></div>
      {recent.length > 0 && <div className="rb-card"><h4 className="rb-h">🕒 History</h4><ul className="ms-hist">{recent.map(a => <li key={a.id}><span>{dateOf(a.at)}</span><span>{a.stage}</span><span className={a.ok ? 'c-green' : 'c-red'}>{a.ok ? (independent(a) ? '✅ independent' : '✅ with help') : '❌'}</span><span className="u-small">{a.hints ? `${a.hints} hint${a.hints === 1 ? '' : 's'}` : ''}{a.tries > 1 ? ` · ${a.tries} tries` : ''}{a.own ? ' · 📌 own game' : ''}</span></li>)}</ul>
        {st && st.reviews.length > 0 && <p className="u-small">Spaced reviews: {st.reviews.slice(-6).map(r => `${dateOf(r.at)} ${r.ok ? '✅' : '❌'}→${r.interval}d`).join(' · ')}</p>}</div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}
