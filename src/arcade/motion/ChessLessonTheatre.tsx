// @ts-nocheck -- screen over the ts-nocheck chess modules; checked by theatre.test.tsx and in Chromium
/* 🎭 CHESS LESSON THEATRE — "Learn chess by watching it happen." (Nov 2026)
   The screen inside Blunder Radar: the lesson library (15 lessons), the personal lessons made from this profile's own
   analysed games, and three interactive tools (🔀 Two Timelines, 🚨 Danger Vision, 🧪 Wrong Move Laboratory).
   Every lesson plays on the shared motion engine (lessonScript.ts + motionEngine.ts); every result goes to the existing
   Chess Mastery System through theatreProgress.ts. Profiles: everything is read and written through K() — the same
   per-student / teacher / shared prefixes as the rest of Blunder Radar. */
import { useEffect, useMemo, useState } from 'react';
import { Board, uci, sqName } from '../games/chess';
import { RadarBoard } from '../games/RadarBoard';
import { LABEL_INFO } from '../games/coach';
import { analyseCandidate } from '../games/radarThink';
import { TaskPlayer } from '../games/RadarHeadCoach.tsx'; /* 25 Nov 2026: explicit .tsx for Windows case-insensitive fs */
import { SKILL_BY_ID, STATUS_INFO, assess, loadBook } from '../games/radarMastery';
import { say } from '../lib/speech';
import { compile, type Compiled } from './lessonScript';
import { LESSONS, lessonById, compiledLesson, minutesOf, lessonsForSkill } from './lessonRegistry';
import { DANGER_POS, LAB_POS } from './lessonData';
import { ChessLessonPlayer, type AskResult } from './ChessLessonPlayer';
import { LessonBoard } from './ChessLessonBoard';
import { MotionPlayer } from './motionEngine';
import { TsunagiStill } from './TsunagiPresenter';
import { dangerVision, type DvLayer } from './dangerVision';
import { usableMistakes, gameContinuation, blunderReplay, whatDidIMiss, shouldHavePlayed, myTimelines, recurringPattern, type Mistake } from './personal';
import { loadLog, markViewed, markDone, proofTasks, saveProof } from './theatreProgress';
import './theatre.css';

type Props = { K: (k: string) => string; store: any; owner?: { kind: string; label: string }; skill?: string | null; onGo?: (w: string) => void; onPoints?: (n: number) => void; onBack: () => void };
type Personal = { kind: 'replay' | 'miss' | 'should' | 'timelines' | 'recurring'; C: Compiled; title: string; icon: string; skills: string[]; fens: string[]; flip: boolean; id: string; titles?: string[] };
type Screen = { s: 'home' } | { s: 'lesson'; id: string } | { s: 'personal'; P: Personal } | { s: 'danger' } | { s: 'lab' } | { s: 'prove'; skills: string[]; fens: string[]; from: string };
const LEVEL: Record<string, string> = { beginner: '🌱 Beginner', intermediate: '🌿 Intermediate', advanced: '🌳 Advanced' };
const PK: Record<Personal['kind'], { icon: string; en: string }> = { replay: { icon: '🎬', en: 'Blunder Replay' }, miss: { icon: '🔍', en: 'What did I miss?' }, should: { icon: '✅', en: 'The move I should have played' }, timelines: { icon: '🔀', en: 'Two Timelines' }, recurring: { icon: '🔁', en: 'My recurring mistake' } };

export function ChessLessonTheatre({ K, store, owner, skill = null, onGo, onPoints, onBack }: Props) {
  const [sc, setSc] = useState<Screen>({ s: 'home' }); const [tick, setTick] = useState(0); const [busy, setBusy] = useState(''); const [err, setErr] = useState('');
  const mine = useMemo(() => usableMistakes(store, K, 30), [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const recurring = useMemo(() => { try { return recurringPattern(store, K); } catch { return null; } }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const log = useMemo(() => loadLog(store, K), [tick, sc]); // eslint-disable-line react-hooks/exhaustive-deps
  const book = useMemo(() => loadBook(store, K), [tick, sc]); // eslint-disable-line react-hooks/exhaustive-deps
  const home = () => { setSc({ s: 'home' }); setTick(t => t + 1); };
  const points = (res: AskResult[]) => { if (onPoints) onPoints(res.filter(r => r.firstTry).length * 5 + res.filter(r => r.ok).length * 2); };

  const openLesson = (id: string) => { const L = lessonById(id); if (!L) return; markViewed(store, K, id, L.skills); setErr('');
    if (L.mode === 'tool' && L.tool === 'danger') setSc({ s: 'danger' }); else if (L.mode === 'tool' && L.tool === 'lab') setSc({ s: 'lab' }); else setSc({ s: 'lesson', id }); };
  const openPersonal = (kind: Personal['kind'], M: Mistake | null) => {
    setBusy(kind); setErr('');
    setTimeout(() => {
      try {
        let P: Personal;
        if (kind === 'recurring') { const R = recurring; if (!R) throw new Error('no recurring pattern'); P = { kind, C: compile('recurring', R.script), title: R.name, icon: '🔁', skills: R.examples[0].skills, fens: R.examples.map(m => m.fen), flip: R.examples[0].me === 'b', id: 'rec:' + R.key, titles: R.examples.map((m, i) => `Game ${i + 1}${m.date ? ' · ' + m.date : ''}`) }; }
        else {
          const cont = gameContinuation(store, K, M!); const id = `${kind}:${M!.rec.id}`;
          const others = usableMistakes(store, K, 200); const script = kind === 'replay' ? blunderReplay(M!, cont, others) : kind === 'miss' ? whatDidIMiss(M!, others) : kind === 'should' ? shouldHavePlayed(M!).script : myTimelines(M!, cont);
          P = { kind, C: compile(id, script), title: `${PK[kind].en} · ${M!.moveNo} ${M!.san}`, icon: PK[kind].icon, skills: M!.skills, fens: [M!.fen], flip: M!.me === 'b', id, titles: kind === 'timelines' ? ['❌ Your game', '✅ Better move'] : undefined };
        }
        P.fens = Array.from(new Set([...P.fens, ...P.C.fens])); /* the independent test never reuses a board the student just saw */
        markViewed(store, K, P.id, P.skills, Date.now(), true); setSc({ s: 'personal', P });
      } catch (e) { setErr(`This one could not be turned into a lesson (${String((e && e.message) || e).slice(0, 160)}). Nothing was changed.`); }
      setBusy('');
    }, 30);
  };

  if (sc.s === 'lesson') {
    const L = lessonById(sc.id)!; const C = compiledLesson(L.id);
    return <ChessLessonPlayer key={L.id} C={C} title={`${L.n}. ${L.title}`} icon={L.icon} sub={L.ja} mode={L.mode === 'build' ? 'build' : 'watch'} boardTitles={L.id === 'timelines' ? ['❌ The greedy move: 4.Nxe5?', '✅ The better move: 4.Nxd4'] : []}
      onComplete={res => { markDone(store, K, L.id, L.skills, res); points(res); }} onProve={() => setSc({ s: 'prove', skills: L.skills, fens: C.fens, from: L.id })} onExit={home}
      extraEnd={L.id === 'opening' && onGo ? <div className="u-row"><button className="u-btn" onClick={() => onGo('openings')}>📖 Practise openings</button></div> : null} />;
  }
  if (sc.s === 'personal') {
    const P = sc.P;
    return <ChessLessonPlayer key={P.id} C={P.C} title={P.title} icon={P.icon} sub="from your own game" flip={P.flip} boardTitles={P.titles || []} speed={1}
      endNote="This lesson came from your own game. The real test: a NEW position with the same idea, without hints."
      onComplete={res => { markDone(store, K, P.id, P.skills, res, Date.now(), true); points(res); }} onProve={() => setSc({ s: 'prove', skills: P.skills, fens: P.fens, from: P.id })} onExit={home} exitLabel="⬅ Theatre" />;
  }
  if (sc.s === 'danger') return <DangerTool mine={mine} onExit={home} />;
  if (sc.s === 'lab') return <LabTool mine={mine} onExit={home} />;
  if (sc.s === 'prove') return <Prove store={store} K={K} skills={sc.skills} fens={sc.fens} onPoints={onPoints} onMastery={onGo ? () => onGo('mastery') : undefined} onExit={home} />;

  const focus = skill ? lessonsForSkill(skill).map(l => l.id) : [];
  const statusOf = (s: string) => { const A = assess(book.skills[s], Date.now(), null); return STATUS_INFO[A.status]; };
  return (
    <div className="rb-wrap lt-home">
      <div className="rb-hero lt-hero">
        <TsunagiStill r="intro" size={104} />
        <div><h2>🎭 Chess Lesson Theatre</h2><p className="rb-sub">Learn chess by watching it happen <span lang="ja">見て学ぶチェス</span></p>
          <p className="u-small">Animated lessons with real positions and legal moves. Pause, rewind, predict — then prove it on a new position.{owner && owner.kind === 'student' ? ` Progress of ${owner.label}.` : ''}</p></div>
      </div>
      {err && <p className="rb-err" role="alert">⚠️ {err}</p>}
      <section className="rb-card lt-sec"><h3 className="rb-h">🎯 From your games <span lang="ja" className="u-small">自分の対局から</span></h3>
        {onGo && <p className="u-small">🎬 Want to watch a WHOLE game of yours as a story? <button className="u-btn hc-tiny" onClick={() => onGo('cinema')}>🎬 My Game Cinema</button></p>}
        {!mine.length ? <p className="u-small">No analysed mistakes in this profile yet. Review a game in Blunder Radar first — the theatre only uses your real games, never made-up ones.</p> : <>
          {recurring && <div className="lt-rec"><p><b>🔁 My recurring mistake:</b> {recurring.name} <span className="u-small">· {recurring.text}</span></p><button className="u-btn u-main" disabled={!!busy} onClick={() => openPersonal('recurring', null)}>{busy === 'recurring' ? '⏳ Preparing…' : `▶ Watch ${recurring.examples.length} games side by side`}</button></div>}
          <div className="lt-mlist">{mine.slice(0, 6).map(M => { const v = log.personal[`replay:${M.rec.id}`];
            return <div key={M.rec.id} className="lt-mcard">
              <div className="lt-mini"><RadarBoard board={new Board(M.fen).b} flip={M.me === 'b'} small label={`Position before ${M.san}`} /></div>
              <div><p><b>{M.moveNo} {M.san}</b> <span className="u-small">{M.date} · better: {M.best}{v && v.done ? ' · ✅ replayed' : ''}</span></p>
                <div className="lt-mbtns">{(['replay', 'miss', 'should', 'timelines'] as const).map(k => <button key={k} className="u-btn hc-tiny" disabled={!!busy} onClick={() => openPersonal(k, M)}>{busy === k ? '⏳' : PK[k].icon} {PK[k].en}</button>)}</div></div>
            </div>; })}</div></>}
      </section>
      <section className="lt-sec"><h3 className="rb-h">📚 Lesson library <span lang="ja" className="u-small">レッスン</span></h3>
        {skill && SKILL_BY_ID[skill] && <p className="u-small">🏆 From Chess Mastery: lessons for <b>{SKILL_BY_ID[skill].en}</b> are marked ⭐.</p>}
        <div className="lt-grid">{LESSONS.map(L => { const lg = log.lessons[L.id]; const st = statusOf(L.skills[0]);
          return <button key={L.id} className={'lt-card' + (focus.includes(L.id) ? ' star' : '')} onClick={() => openLesson(L.id)}>
            <span className="lt-cicon" aria-hidden="true">{L.icon}</span>
            <span className="lt-ctext"><b>{focus.includes(L.id) ? '⭐ ' : ''}{L.n}. {L.title}</b><span lang="ja" className="u-small">{L.ja}</span><span className="u-small">{L.blurb}</span>
              <span className="lt-tags"><i>{LEVEL[L.level]}</i><i>⏱️ ~{minutesOf(L.id)} min</i>{L.mode === 'tool' && <i>🛠️ interactive</i>}{L.mode === 'build' && <i>🧱 you play</i>}{st.cls !== 'ns' && <i title="Chess Mastery status">{st.icon} {st.short}</i>}</span>
              <span className="u-small lt-prog">{lg && lg.done ? `✅ completed ${lg.done}×${lg.asks ? ` · ${lg.first}/${lg.asks} right first time` : ''}` : lg && lg.views ? '👁️ started' : '○ new'}</span></span>
          </button>; })}</div>
      </section>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Blunder Radar</button></div>
    </div>
  );
}

/* ---------------- 🚨 Danger Vision ---------------- */
const LAYER_UI: Record<DvLayer, { icon: string; en: string; ja: string }> = { red: { icon: '🔴', en: 'Threats against you', ja: '相手のねらい' }, blue: { icon: '🔵', en: 'Your chances', ja: '自分のチャンス' }, yellow: { icon: '🟡', en: 'Undefended pieces', ja: '守られていない駒' }, green: { icon: '🟢', en: 'Safe squares & defenders', ja: '安全なマス・守り' } };
function DangerTool({ mine, onExit }: { mine: Mistake[]; onExit: () => void }) {
  const list = useMemo(() => [...mine.slice(0, 4).map(M => ({ fen: M.fen, title: `Your game · ${M.moveNo} (before ${M.san})`, note: `${M.date}` })), ...DANGER_POS], [mine]);
  const [i, setI] = useState(0); const P = list[i] || DANGER_POS[0];
  const D = useMemo(() => dangerVision(P.fen), [P.fen]);
  const [on, setOn] = useState<Record<DvLayer, boolean>>({ red: true, blue: true, yellow: true, green: true });
  const [test, setTest] = useState(false); const [taps, setTaps] = useState<number[]>([]); const [shown, setShown] = useState(false); const [pick, setPick] = useState<number | null>(null);
  useEffect(() => { setTaps([]); setShown(false); setPick(null); }, [i, test]);
  const truth = D.pieces.filter(p => p.mine && p.status === 'hanging').map(p => p.sq);
  const visible = !test || shown;
  const hi: Record<number, string[]> = {}; const arrows: any[] = []; const marks: Record<number, string> = {};
  if (visible) for (const it of D.items) if (on[it.layer]) { it.squares.forEach(s => { (hi[s] = hi[s] || []).includes(it.layer) || hi[s].push(it.layer); }); arrows.push(...it.arrows); }
  if (test) { taps.forEach(s => { marks[s] = shown ? (truth.includes(s) ? '✅' : '✖') : '❓'; }); if (shown) truth.filter(s => !taps.includes(s)).forEach(s => { marks[s] = '❗'; }); }
  const B = new Board(P.fen); const status = pick !== null ? D.pieces.find(p => p.sq === pick) : null;
  const tap = (s: number) => { if (test && !shown) { if (B.b[s]) setTaps(t => (t.includes(s) ? t.filter(x => x !== s) : [...t, s])); return; } setPick(B.b[s] ? s : null); };
  const okTest = shown && truth.every(s => taps.includes(s)) && taps.every(s => truth.includes(s));
  return (
    <div className="rb-wrap lt-tool">
      <div className="lt-head"><button className="u-btn lt-x" onClick={onExit} aria-label="Back">⬅</button><h3>🚨 Danger Vision</h3><span className="u-small">{B.turn === 'w' ? 'White' : 'Black'} to move — “you”</span></div>
      <div className="lt-pick"><select value={i} onChange={e => setI(+e.target.value)} aria-label="Position">{list.map((p, k) => <option key={k} value={k}>{p.title}</option>)}</select><span className="u-small">{P.note}</span></div>
      <div className="lt-stage">
        <div className="lt-boards"><RadarBoard board={B.b} flip={B.turn === 'b'} hi={hi} arrows={arrows} marks={marks} onTap={tap} sel={pick} label="Danger Vision board" /></div>
        <aside className="lt-side">
          <TsunagiStill r={test && !shown ? 'ask' : D.items.some(x => x.layer === 'red') ? 'warn' : 'look'} size={90} line={test && !shown ? 'Test yourself first: tap every one of YOUR pieces that can be won right now. Tap none if nothing is in danger.' : D.summary} />
          <div className="lt-toggles">{(Object.keys(LAYER_UI) as DvLayer[]).map(l => <button key={l} className={'rb-tab' + (on[l] ? ' on' : '')} aria-pressed={on[l]} onClick={() => setOn(o => ({ ...o, [l]: !o[l] }))}>{LAYER_UI[l].icon} {LAYER_UI[l].en}</button>)}</div>
          <div className="u-row"><button className={'u-btn' + (test ? ' u-main' : '')} onClick={() => setTest(t => !t)}>{test ? '👁️ Show the layers' : '🙈 Test me first'}</button>{test && !shown && <button className="u-btn u-main" onClick={() => setShown(true)}>✔ Check ({taps.length})</button>}</div>
          {test && shown && <p className={'lt-why ' + (okTest ? 'ok' : 'no')}>{okTest ? '✅ Exactly right.' : `${truth.length ? `Pieces that can be won: ${truth.map(sqName).join(', ')}.` : 'Nothing of yours could be won right now.'} ❗ = missed · ✖ = actually safe.`}</p>}
          {status && <p className="lt-why">{status.text}</p>}
          {visible && <ul className="lt-items">{D.items.filter(x => on[x.layer]).slice(0, 10).map((x, k) => <li key={k}><span aria-hidden="true">{LAYER_UI[x.layer].icon}</span> {x.text}</li>)}</ul>}
          <details className="u-small"><summary>What do the words mean?</summary><p><b>Attacked</b>: an enemy piece hits it. <b>Defended</b>: one of your pieces guards it. <b>Hanging</b>: attacked and not defended enough (or attacked by a cheaper piece) — it can be won. <b>Loose</b>: no defender, but nobody attacks it yet — not lost, one tactic away. <b>Immediate threat</b>: what the opponent could do on their very next move. Tap any piece for its status.</p></details>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- 🧪 Wrong Move Laboratory ---------------- */
type Tried = { u: string; san: string; label: string; reply: string; why: string; score: number };
export function LabTool({ mine, onExit, extra = [] }: { mine: Mistake[]; onExit: () => void; extra?: { fen: string; title: string; note: string }[] }) {
  const list = useMemo(() => [...extra, ...mine.slice(0, 4).map(M => ({ fen: M.fen, title: `Your game · ${M.moveNo} (you played ${M.san})`, note: `${M.date}` })), ...LAB_POS], [mine, extra]);
  const [i, setI] = useState(0); const P = list[i] || LAB_POS[0];
  const base = useMemo(() => compile('lab-base', [{ t: 'scene', fen: P.fen }]), [P.fen]);
  const [exp, setExp] = useState<{ C: Compiled; r: Tried } | null>(null); const [tried, setTried] = useState<Tried[]>([]); const [sel, setSel] = useState<number | null>(null); const [busy, setBusy] = useState(false);
  const player = useMemo(() => new MotionPlayer(exp ? exp.C : base), [exp, base]);
  useEffect(() => { if (exp) { const t = setTimeout(() => player.play(), 200); return () => { clearTimeout(t); player.destroy(); }; } return () => player.destroy(); }, [player]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setExp(null); setTried([]); setSel(null); }, [i]);
  const B = new Board(P.fen); const legal = B.moves(); const me = B.turn;
  const run = (m: any) => {
    setBusy(true); setSel(null);
    setTimeout(() => {
      const c = analyseCandidate(P.fen, m); const r = c.rev; const ev: any[] = [{ t: 'scene', fen: P.fen }, { t: 'move', m: uci(m), key: true }];
      const A = new Board(P.fen); A.make(m); if (r.reply && !A.isMate()) ev.push({ t: 'say', text: `Their strongest reply (Radar engine): ${r.replySan}.`, tsu: 'warn' }, { t: 'move', m: uci(r.reply), key: true });
      ev.push({ t: 'say', text: c.why, tsu: r.label === 'best' || r.label === 'good' ? 'celebrate' : 'explain' });
      const t: Tried = { u: uci(m), san: c.san, label: r.label, reply: r.replySan || '—', why: c.why, score: c.score };
      setTried(x => [...x.filter(y => y.u !== t.u), t]); setExp({ C: compile('lab', ev), r: t }); setBusy(false);
    }, 30);
  };
  const tap = (s: number) => { if (exp || busy) return; if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { run(m); return; } } setSel(legal.some(m => m.from === s) ? s : null); };
  const dots = sel !== null && !exp ? legal.filter(m => m.from === sel).map(m => m.to) : [];
  const L = exp ? LABEL_INFO[exp.r.label] : null;
  return (
    <div className="rb-wrap lt-tool">
      <div className="lt-head"><button className="u-btn lt-x" onClick={onExit} aria-label="Back">⬅</button><h3>🧪 The Wrong Move Laboratory</h3><span className="u-small">{me === 'w' ? 'White' : 'Black'} to move · nothing here costs points</span></div>
      <div className="lt-pick"><select value={i} onChange={e => setI(+e.target.value)} aria-label="Position">{list.map((p, k) => <option key={k} value={k}>{p.title}</option>)}</select><span className="u-small">{P.note}</span></div>
      <div className="lt-stage">
        <div className="lt-boards"><LessonBoard key={exp ? exp.r.u + tried.length : 'base' + i} player={player} flip={me === 'b'} onTap={exp ? undefined : tap} sel={sel} dots={dots} label="Laboratory board" /></div>
        <aside className="lt-side">
          <TsunagiStill r={busy ? 'think' : exp ? (exp.r.label === 'best' || exp.r.label === 'good' ? 'celebrate' : 'explain') : 'ask'} size={90} line={busy ? 'Let me look at the replies…' : exp ? `${L.icon} ${exp.r.san}: ${L.en}. ${exp.r.why}` : 'Choose ANY legal move — even a bad one. Tap a piece, then a square. We will see what happens, then rewind.'} />
          {exp && <div className="u-row"><button className="u-btn u-main" onClick={() => setExp(null)}>⏪ Rewind & try another</button><button className="u-btn" onClick={() => { player.restart(); player.play(); }}>🔁 Watch again</button><button className="rb-say" onClick={() => say(exp.r.why)} aria-label="Listen">🔊</button></div>}
          {tried.length > 0 && <table className="lt-table"><caption>Your experiments (best first)</caption><thead><tr><th>Move</th><th>Verdict</th><th>Their reply</th><th>Score</th></tr></thead>
            <tbody>{tried.slice().sort((a, b) => b.score - a.score).map(t => <tr key={t.u}><td><b>{t.san}</b></td><td>{LABEL_INFO[t.label].icon} {LABEL_INFO[t.label].en}</td><td>{t.reply}</td><td>{(t.score / 100 >= 0 ? '+' : '') + (t.score / 100).toFixed(1)}</td></tr>)}</tbody></table>}
          <p className="u-small">Replies and scores come from the Radar engine (about half a second of thinking, scores from your side). It sees tactics a few moves deep; it can miss very deep ideas.</p>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- 🧪 Have I really learned it? ---------------- */
export function Prove({ store, K, skills, fens, onPoints, onMastery, onExit, backLabel = '⬅ Theatre' }: { store: any; K: any; skills: string[]; fens: string[]; onPoints?: (n: number) => void; onMastery?: () => void; onExit: () => void; backLabel?: string }) {
  const valid = skills.filter(s => SKILL_BY_ID[s]); const [skill, setSkill] = useState(valid[0] || '');
  const [run, setRun] = useState<{ it: any; tasks: any[] } | null>(null); const [after, setAfter] = useState<any>(null);
  useEffect(() => { if (skill) setRun(proofTasks(store, K, skill, fens, 3)); }, [skill]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!skill) return <div className="rb-wrap"><p>No Chess Mastery skill is linked to this lesson.</p><button className="u-btn" onClick={onExit}>⬅ Back</button></div>;
  if (after) { const S = STATUS_INFO[after.status]; return <div className="rb-wrap"><div className="rb-card u-center lt-end"><TsunagiStill r={after.recentOk ? 'trophy' : 'encourage'} size={96} /><h3>🧪 {SKILL_BY_ID[skill].en}</h3><p className="hc-headline">{S.icon} {S.en} <span lang="ja" className="u-small">{S.ja}</span></p><p className="rh-verdict">{after.text}</p><p className="u-small">Recorded as an independent test in 🏆 Chess Mastery: new positions, no hints. Mastery needs repeated success on different days — and then in your real games.</p><div className="u-row">{onMastery && <button className="u-btn u-main" onClick={onMastery}>🏆 Open Chess Mastery</button>}<button className="u-btn" onClick={onExit}>{backLabel}</button></div></div></div>; }
  if (!run) return <div className="rb-wrap"><p>⏳ Preparing new positions…</p></div>;
  if (!run.tasks.length) return <div className="rb-wrap"><div className="rb-card"><h3>🧪 {SKILL_BY_ID[skill].en}</h3><p>There is no NEW position for this skill right now (the ones you just watched do not count). Practise it in 🏆 Chess Mastery, where new positions come from your games and the puzzle sets.</p>{valid.length > 1 && <div className="u-row">{valid.map(s => <button key={s} className={'rb-tab' + (s === skill ? ' on' : '')} onClick={() => setSkill(s)}>{SKILL_BY_ID[s].en}</button>)}</div>}<div className="u-row">{onMastery && <button className="u-btn u-main" onClick={onMastery}>🏆 Chess Mastery</button>}<button className="u-btn" onClick={onExit}>⬅ Back</button></div></div></div>;
  return <div>
    {valid.length > 1 && <div className="u-row lt-skillpick">{valid.map(s => <button key={s} className={'rb-tab' + (s === skill ? ' on' : '')} onClick={() => setSkill(s)}>{SKILL_BY_ID[s].en}</button>)}</div>}
    <TaskPlayer key={skill} tasks={run.tasks} title={`🧪 Have I really learned it? · ${SKILL_BY_ID[skill].en}`} allowHints={false} doneTitle="🏁 Independent test done" doneNote="New positions, no hints. Counted in 🏆 Chess Mastery as an independent test." backLabel="See my result ▶"
      onDone={items => { const A = saveProof(store, K, run.it, items); if (onPoints) onPoints(items.filter((x: any) => x.ok).length * 10); setAfter(A); }} onQuit={() => onExit()} />
  </div>;
}
