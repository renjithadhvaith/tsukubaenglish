// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radar.test.ts
/* 📖 Opening Learning Trainer (Nov 2026, chess module stage 2). Understand → Memorize → Play → Review.
   Not just move orders: every move has a "why", wrong moves get "Why is this move wrong?" first,
   missed positions come back (spaced repetition), and Play mode brings deviations and traps.
   Repertoire tracker per profile: ★ saved, Learning / Needs review / Mastered, progress, weak positions. */
import { useEffect, useMemo, useState } from 'react';
import { Board, uci, sanWords, sqName, pieceName, type Move } from './chess';
import { OPENINGS, type Opening } from './openings';
import { reviewMove, cctl, stepMarks, LABEL_INFO, type Review } from './coach';
import { analyse } from './engine';
import { parsePGN } from './pgn';
import { openClass, OPEN_CLASS, type OpenClass } from './radarStats';
import { oppIdea } from './radarThink';
import { RadarBoard } from './RadarBoard';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';

type Rep = { saved?: boolean; status?: 'learning' | 'review' | 'mastered'; seen: number; right: number; miss: Record<string, number>; clean: number; devFail: number; trapsSeen: number };
type Level = 'beginner' | 'intermediate' | 'advanced';
type Study = 'understand' | 'memorize' | 'play' | 'review';
const LEN: Record<Level, number> = { beginner: 10, intermediate: 14, advanced: 99 };
const STATUS = { learning: { icon: '🌱', en: 'Learning', ja: '練習中' }, review: { icon: '🔁', en: 'Needs review', ja: '要復習' }, mastered: { icon: '🏆', en: 'Mastered', ja: 'マスター' } };
const emptyRep = (): Rep => ({ seen: 0, right: 0, miss: {}, clean: 0, devFail: 0, trapsSeen: 0 });

export function OpeningsTab({ K, onPoints, start, onBack }: { K: (k: string) => string; onPoints: (n: number) => void; start?: string | null; onBack: () => void }) {
  const [rep, setRepS] = useState<Record<string, Rep>>(() => store.get(K('rep'), {}));
  const setRep = (id: string, f: (r: Rep) => Rep) => setRepS(all => { const n = { ...all, [id]: f(all[id] || emptyRep()) }; store.set(K('rep'), n); return n; });
  const [q, setQ] = useState(''); const [open, setOpen] = useState<Opening | null>(() => (start ? OPENINGS.find(o => o.id === start) || null : null));
  const [weakAll, setWeakAll] = useState(false);
  if (weakAll) return <ReviewDrill items={allWeak(rep)} onDone={() => setWeakAll(false)} setRep={setRep} onPoints={onPoints} />;
  if (open) return <OpeningPage o={open} rep={rep[open.id] || emptyRep()} setRep={f => setRep(open.id, f)} onPoints={onPoints} onBack={() => setOpen(null)} />;
  const list = OPENINGS.filter(o => (o.name + ' ' + o.ja + ' ' + o.eco).toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(!!rep[b.id]?.saved) - Number(!!rep[a.id]?.saved));
  const weakN = allWeak(rep).length;
  return (
    <div className="rb-wrap">
      <h3 className="u-center">📖 Openings <span lang="ja" className="u-small">オープニング</span></h3>
      <p className="rb-habit u-center">“Why is this move played, what does it prepare, and what should I do if my opponent deviates?”</p>
      <input className="rb-search" value={q} onChange={e => setQ(e.target.value)} placeholder="🔍 Search: Italian, Sicilian, London…" aria-label="Search openings" />
      {weakN > 0 && <div className="u-row"><button className="u-btn u-main" onClick={() => setWeakAll(true)}>🎯 Practise my weak positions ({weakN})</button></div>}
      <div className="rb-olist">{list.map(o => { const r = rep[o.id]; const st = r && r.status ? STATUS[r.status] : null; const pct = r && r.seen ? Math.round(100 * r.right / r.seen) : 0; const weak = r ? Object.values(r.miss).filter(n => n > 0).length : 0;
        return <div key={o.id} className="rb-ocard">
          <button className="rb-ostar" aria-label={r?.saved ? 'Remove from my repertoire' : 'Save to my repertoire'} onClick={() => setRep(o.id, x => ({ ...x, saved: !x.saved, status: x.status || 'learning' }))}>{r?.saved ? '★' : '☆'}</button>
          <button className="rb-obtn" onClick={() => setOpen(o)}>
            <b>{o.name}</b> <span lang="ja" className="u-small">{o.ja}</span>
            <span className="u-small">{o.side === 'w' ? '⚪ for White' : '⚫ for Black'} · {o.eco} · {o.level}</span>
            {r && r.seen > 0 && <span className="rb-oprog"><i style={{ width: pct + '%' }} /></span>}
            <span className="u-small">{st ? `${st.icon} ${st.en}` : ''}{r && r.seen ? ` · ${pct}% right` : ''}{weak ? ` · 🎯 ${weak} weak` : ''}</span>
          </button>
        </div>; })}</div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}
function allWeak(rep: Record<string, Rep>) {
  const out: { o: Opening; line: number; ply: number }[] = [];
  for (const o of OPENINGS) { const r = rep[o.id]; if (!r) continue; for (const [k, n] of Object.entries(r.miss)) if (n > 0) { const [l, p] = k.split(':').map(Number); if (o.lines[l] && o.lines[l].moves[p]) out.push({ o, line: l, ply: p }); } }
  return out;
}
/** positions of a line: fens[i] = before move i */
function lineFens(o: Opening, li: number) { const B = new Board(); const fens = [B.fen()]; const moves: Move[] = []; for (const [san] of o.lines[li].moves) { const m = B.parse(san); if (!m) break; moves.push(m); B.make(m); fens.push(B.fen()); } return { fens, moves }; }

function OpeningPage({ o, rep, setRep, onPoints, onBack }: { o: Opening; rep: Rep; setRep: (f: (r: Rep) => Rep) => void; onPoints: (n: number) => void; onBack: () => void }) {
  const [color, setColor] = useState<'w' | 'b'>(o.side); const [li, setLi] = useState(0); const [level, setLevel] = useState<Level>(o.level === 'beginner' ? 'beginner' : 'intermediate');
  const [study, setStudy] = useState<Study | null>(null);
  const go = (s: Study) => setStudy(s);
  if (study === 'understand') return <Understand o={o} li={li} color={color} onBack={() => setStudy(null)} />;
  if (study === 'memorize') return <Memorize o={o} li={li} color={color} level={level} setRep={setRep} onPoints={onPoints} onBack={() => setStudy(null)} />;
  if (study === 'play') return <PlayOpening o={o} li={li} color={color} level={level} setRep={setRep} onPoints={onPoints} onBack={() => setStudy(null)} />;
  if (study === 'review') return <ReviewDrill items={Object.entries(rep.miss).filter(([, n]) => n > 0).map(([k]) => { const [l, p] = k.split(':').map(Number); return { o, line: l, ply: p }; }).filter(x => o.lines[x.line]?.moves[x.ply])} setRep={(id, f) => setRep(f)} onPoints={onPoints} onDone={() => setStudy(null)} />;
  const st = rep.status || 'learning'; const weak = Object.values(rep.miss).filter(n => n > 0).length;
  const cycle = () => setRep(r => ({ ...r, saved: true, status: r.status === 'learning' || !r.status ? 'review' : r.status === 'review' ? 'mastered' : 'learning' }));
  return (
    <div className="rb-wrap">
      <h3 className="u-center">{o.name} <span lang="ja" className="u-small">{o.ja}</span></h3>
      <p className="u-center u-small">{o.eco} · {o.side === 'w' ? 'White’s opening' : 'Black’s opening'} · {o.level}</p>
      <div className="rb-ostat"><button className="u-btn" onClick={() => setRep(r => ({ ...r, saved: !r.saved, status: r.status || 'learning' }))}>{rep.saved ? '★ In my repertoire' : '☆ Save to my repertoire'}</button>
        <button className="u-btn" onClick={cycle}>{STATUS[st].icon} {STATUS[st].en} <span lang="ja" className="u-small">{STATUS[st].ja}</span></button></div>
      {rep.seen > 0 && <p className="u-small u-center">✅ {rep.right}/{rep.seen} moves remembered · 🎯 {weak} weak position{weak === 1 ? '' : 's'} · 🧹 clean runs {rep.clean}{rep.devFail ? ` · 😮 deviations missed ${rep.devFail}` : ''}</p>}
      <div className="rb-oset">
        <label>Color <span className="rb-seg">{(['w', 'b'] as const).map(c => <button key={c} className={color === c ? 'on' : ''} onClick={() => setColor(c)}>{c === 'w' ? '⚪ White' : '⚫ Black'}</button>)}</span></label>
        <label>Line <select value={li} onChange={e => setLi(+e.target.value)}>{o.lines.map((L, i) => <option key={i} value={i}>{L.name}</option>)}</select></label>
        <label>Level <span className="rb-seg">{(['beginner', 'intermediate', 'advanced'] as Level[]).map(l => <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{l}</button>)}</span></label>
      </div>
      {color !== o.side && <p className="u-small u-center">You will play the {color === 'w' ? 'White' : 'Black'} side against the {o.name}. 相手側を練習するよ。</p>}
      <div className="rb-studies">
        <button className="rb-study" onClick={() => go('understand')}><span>💡</span><b>Understand</b><small>The ideas, every move explained</small></button>
        <button className="rb-study" onClick={() => go('memorize')}><span>🧠</span><b>Memorize</b><small>Play the line from memory</small></button>
        <button className="rb-study" onClick={() => go('play')}><span>♟️</span><b>Play</b><small>Against the app: deviations and traps</small></button>
        <button className="rb-study" onClick={() => go('review')} disabled={!weak}><span>🎯</span><b>Review</b><small>{weak ? `${weak} weak position${weak === 1 ? '' : 's'}` : 'No weak positions yet'}</small></button>
      </div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ All openings</button></div>
    </div>
  );
}

/* ---------- 💡 Understand ---------- */
function Understand({ o, li, color, onBack }: { o: Opening; li: number; color: 'w' | 'b'; onBack: () => void }) {
  const { fens, moves } = useMemo(() => lineFens(o, li), [o, li]); const L = o.lines[li];
  const [i, setI] = useState(0); const [trap, setTrap] = useState(false);
  const step = i > 0 ? L.moves[i - 1] : null; const m = i > 0 ? moves[i - 1] : null;
  const B = new Board(fens[i]); const mover = i > 0 ? (i % 2 === 1 ? 'White' : 'Black') : '';
  const san = step ? new Board(fens[i - 1]).san(m!) : '';
  if (trap) return <TrapView o={o} color={color} onBack={() => setTrap(false)} />;
  return (
    <div className="rb-wrap">
      <h3 className="u-center">💡 {o.name}: {L.name}</h3>
      <RadarBoard board={B.b} flip={color === 'b'} last={m} arrows={m ? [{ from: m.from, to: m.to, color: 'green' }] : []} />
      <div className="rb-sbtns u-row"><button className="u-btn" onClick={() => setI(0)} disabled={!i}>⏮</button><button className="u-btn" onClick={() => setI(x => Math.max(0, x - 1))} disabled={!i}>◀</button><button className="u-btn u-main" onClick={() => setI(x => Math.min(moves.length, x + 1))} disabled={i >= moves.length}>▶ Next move</button></div>
      {step ? <div className="rb-card rb-movecard">
        <p><b>Move {Math.ceil(i / 2)}{i % 2 ? '.' : '…'}{san}</b> <span className="u-small">({mover})</span> <button className="rb-say" onClick={() => say(sanWords(san) + '. ' + step[1])} aria-label="Listen">🔊</button> <i className="u-small">{sanWords(san)}</i></p>
        <p>🎯 <b>Purpose:</b> {step[1]}</p>
        {step[2] && <p>🗺️ <b>Plan:</b> {step[2]}</p>}
        {step[3] && <p>⚠️ <b>Watch out:</b> {step[3]}</p>}
        <p className="u-small">🔍 It {(() => { const A = new Board(fens[i - 1]); A.make(m!); const hits = A.attacksFrom(m!.to).filter(s => A.b[s] && (A.b[s] === A.b[s].toUpperCase()) !== (m!.piece === m!.piece.toUpperCase())); return hits.length ? `now attacks ${hits.slice(0, 3).map(s => `the ${pieceName(A.b[s])} on ${sqName(s)}`).join(', ')}` : `controls ${A.attacksFrom(m!.to).length} squares from ${sqName(m!.to)}`; })()}.</p>
      </div> : <Overview o={o} />}
      <div className="u-row"><button className="u-btn" onClick={() => setTrap(true)}>🪤 Traps ({o.traps.length})</button>{i > 0 && <button className="u-btn" onClick={() => setI(0)}>📋 The big ideas</button>}<button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}
function Overview({ o }: { o: Opening }) {
  const rows: [string, string | string[]][] = [['🎯 Main idea', o.idea], ['⚪ White wants', o.wants.w], ['⚫ Black wants', o.wants.b], ['👍 Why learn it', o.why], ['🐴 Development', o.develop], ['⬛ Center', o.center], ['👑 King safety', o.king], ['🧱 Pawn structure', o.structure], ['🗺️ Middlegame plans', o.plans], ['⚔️ Tactics and traps', o.tactics], ['🚫 Beginner mistakes', o.mistakes], ['😮 If the opponent plays something unusual', o.unusual]];
  return <div className="rb-card rb-overview">{rows.map(([h, v]) => <div key={h}><b>{h}</b>{Array.isArray(v) ? <ul className="rb-facts">{v.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p>{v}</p>}</div>)}<p className="u-small">Press ▶ to go through the moves. 1手ずつ理由を見よう。</p></div>;
}
function TrapView({ o, color, onBack }: { o: Opening; color: 'w' | 'b'; onBack: () => void }) {
  const [t, setT] = useState(0); const g = useMemo(() => parsePGN(o.traps[t].moves)[0], [o, t]); const [i, setI] = useState(0);
  useEffect(() => setI(0), [t]);
  const fens = g.plies.map(p => p.fenBefore); const B = new Board(fens[0] || undefined); if (i > 0) { const X = new Board(g.plies[i - 1].fenBefore); X.make(g.plies[i - 1].move); B.load(X.fen()); }
  const m = i > 0 ? g.plies[i - 1].move : null;
  return (
    <div className="rb-wrap">
      <h3 className="u-center">🪤 {o.traps[t].name}</h3>
      <RadarBoard board={B.b} flip={color === 'b'} last={m} arrows={m ? [{ from: m.from, to: m.to, color: i === g.plies.length ? 'red' : 'blue' }] : []} />
      <p className="u-center"><b>{i ? `${Math.ceil(i / 2)}${i % 2 ? '.' : '…'}${g.plies[i - 1].san}` : 'Start'}</b> {i ? <i className="u-small">{sanWords(g.plies[i - 1].san)}</i> : null}</p>
      <div className="rb-sbtns u-row"><button className="u-btn" onClick={() => setI(0)}>⏮</button><button className="u-btn" onClick={() => setI(x => Math.max(0, x - 1))}>◀</button><button className="u-btn u-main" onClick={() => setI(x => Math.min(g.plies.length, x + 1))} disabled={i >= g.plies.length}>▶</button></div>
      {i >= g.plies.length && <p className="rb-lesson">💡 {o.traps[t].lesson}</p>}
      <div className="u-row">{o.traps.length > 1 && <button className="u-btn" onClick={() => setT((t + 1) % o.traps.length)}>Next trap</button>}<button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------- shared: tap-to-move on a board ---------- */
function useTapMove(fen: string, enabled: boolean, onMove: (m: Move) => void) {
  const [sel, setSel] = useState<number | null>(null); useEffect(() => setSel(null), [fen]);
  const B = new Board(fen); const legal = enabled ? B.moves() : [];
  const tap = (s: number) => { if (!enabled) return; if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { setSel(null); onMove(m); return; } } setSel(legal.some(m => m.from === s) ? s : null); };
  return { sel, dots: sel !== null ? legal.filter(m => m.from === sel).map(m => m.to) : [], tap };
}
const REASONS = [{ id: 'mat', t: '💰 It loses material' }, { id: 'dev', t: '🐢 It does not develop or fight for the center' }, { id: 'king', t: '👑 It weakens my king' }, { id: 'opp', t: '⚔️ It lets my opponent attack' }, { id: 'idk', t: '🤷 I don’t know' }];

/* ---------- 🧠 Memorize ---------- */
function Memorize({ o, li, color, level, setRep, onPoints, onBack }: any) {
  const { fens, moves } = useMemo(() => lineFens(o, li), [o, li]); const N = Math.min(moves.length, LEN[level as Level]);
  const [i, setI] = useState(0); const [wrong, setWrong] = useState<{ m: Move; rev: Review | null; reason: string | null } | null>(null); const [errs, setErrs] = useState(0);
  const [again, setAgain] = useState<number[]>([]); const [phase, setPhase] = useState<'line' | 'again' | 'done'>('line'); const [ai, setAi] = useState(0);
  const myTurn = (k: number) => (k % 2 === 0 ? 'w' : 'b') === color;
  const cur = phase === 'again' ? again[ai] : i;
  useEffect(() => { if (phase !== 'line' || wrong) return undefined; if (i >= N) { if (again.length) { setPhase('again'); setAi(0); } else setPhase('done'); return undefined; } if (!myTurn(i)) { const t = setTimeout(() => setI(x => x + 1), 650); return () => clearTimeout(t); } return undefined; }, [i, wrong, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (phase === 'done') { setRep((r: Rep) => ({ ...r, clean: r.clean + (errs ? 0 : 1), status: !errs && r.clean >= 1 && r.status !== 'mastered' ? 'mastered' : errs ? (r.status === 'mastered' ? 'review' : r.status || 'learning') : r.status || 'learning' })); sfx.win(); } }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const key = (k: number) => `${li}:${k}`;
  const onMove = (m: Move) => {
    const want = moves[cur];
    if (uci(m) === uci(want)) { sfx.good(); onPoints(5); setRep((r: Rep) => ({ ...r, seen: r.seen + 1, right: r.right + 1 })); /* a weak position is cleared only by a later 🎯 Review, not by the retry right after the mistake */
      if (phase === 'again') { if (ai + 1 < again.length) setAi(ai + 1); else setPhase('done'); } else setI(cur + 1); return; }
    sfx.bad(); setErrs(e => e + 1); setRep((r: Rep) => ({ ...r, seen: r.seen + 1, miss: { ...r.miss, [key(cur)]: (r.miss[key(cur)] || 0) + 1 } }));
    if (phase === 'line' && !again.includes(cur)) setAgain(a => [...a, cur]);
    setWrong({ m, rev: null, reason: null });
    setTimeout(() => setWrong(w => (w ? { ...w, rev: reviewMove(fens[cur], m) } : w)), 30);
  };
  const enabled = phase !== 'done' && !wrong && myTurn(cur) && (phase === 'again' || i < N);
  const T = useTapMove(fens[cur] || fens[0], enabled, onMove);
  const step = o.lines[li].moves[cur]; const bookSan = moves[cur] ? new Board(fens[cur]).san(moves[cur]) : '';
  const last = cur > 0 ? moves[cur - 1] : null;
  return (
    <div className="rb-wrap">
      <h3 className="u-center">🧠 Memorize: {o.lines[li].name}</h3>
      <p className="u-center u-small">{phase === 'again' ? `🔁 Again: the positions you missed (${ai + 1}/${again.length})` : phase === 'done' ? '' : `Move ${Math.min(N, i) + 1}/${N} · mistakes ${errs}`}</p>
      <RadarBoard board={new Board(fens[cur] || fens[N]).b} flip={color === 'b'} last={last} sel={T.sel} dots={T.dots} onTap={enabled ? T.tap : undefined}
        arrows={wrong && wrong.reason ? [{ from: wrong.m.from, to: wrong.m.to, color: 'red' }, { from: moves[cur].from, to: moves[cur].to, color: 'green' }] : wrong ? [{ from: wrong.m.from, to: wrong.m.to, color: 'red' }] : []} />
      {phase !== 'done' && !wrong && myTurn(cur) && <p className="u-center"><b>Your move.</b> Play the {o.name} move. <span lang="ja" className="u-small">次の手は？</span></p>}
      {wrong && !wrong.reason && <div className="rb-card"><p className="rb-res no">❌ Not the main line.</p><p><b>🤔 Why is this move wrong?</b> Think first! <span lang="ja" className="u-small">なぜダメ？まず考えよう。</span></p><div className="rb-chips">{REASONS.map(r => <button key={r.id} className="u-btn" onClick={() => setWrong({ ...wrong, reason: r.id })}>{r.t}</button>)}</div></div>}
      {wrong && wrong.reason && <div className="rb-card">
        <p>✅ Main line: <b className="c-green">{bookSan}</b> <i className="u-small">{sanWords(bookSan)}</i></p>
        <p>🎯 <b>Why {bookSan}:</b> {step[1]}{step[2] ? ` Plan: ${step[2]}` : ''}</p>
        {wrong.rev ? <>
          <p>Your move <b>{wrong.rev.playedSan}</b>: {LABEL_INFO[wrong.rev.label].icon} {['best', 'good'].includes(wrong.rev.label) ? 'playable, but it is not this opening’s plan.' : LABEL_INFO[wrong.rev.label].en + '.'}</p>
          {!['best', 'good'].includes(wrong.rev.label) && <p>⚠️ After it, your opponent can play <b>{wrong.rev.replySan}</b>. {wrong.rev.lesson}</p>}
          {['best', 'good'].includes(wrong.rev.label) && <p className="u-small">Your guess: {REASONS.find(r => r.id === wrong.reason)?.t}. It is not a bad move: the main line is just more useful here.</p>}
        </> : <p className="rb-busy">📡 Checking your move…</p>}
        {step[3] && <p>⚠️ <b>Watch out:</b> {step[3]}</p>}
        <div className="u-row"><button className="u-btn u-main rb-next" onClick={() => setWrong(null)}>↩ Try again</button></div>
      </div>}
      {phase === 'done' && <div className="rb-card"><p className="rb-save">🎉 Line complete! {errs ? `${errs} mistake${errs === 1 ? '' : 's'}: those positions will come back in 🎯 Review.` : 'No mistakes: clean run! 🧹'}</p><div className="u-row"><button className="u-btn u-main" onClick={() => { setI(0); setErrs(0); setAgain([]); setPhase('line'); }}>🔁 Again</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>}
      {phase !== 'done' && <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>}
    </div>
  );
}

/* ---------- ♟️ Play the opening (deviations, traps, CCT-L) ---------- */
function PlayOpening({ o, li, color, level, setRep, onPoints, onBack }: any) {
  const { moves: lineMoves } = useMemo(() => lineFens(o, li), [o, li]); const N = Math.min(lineMoves.length, LEN[level as Level]);
  const [fen, setFen] = useState(new Board().fen()); const [hist, setHist] = useState<{ san: string; m: Move; book: boolean; mine: boolean; label?: string; cls?: OpenClass | null }[]>([]);
  const [prev, setPrev] = useState<string | null>(null); const [usedCct, setUsedCct] = useState(false);
  const [inBook, setInBook] = useState(true); const [fb, setFb] = useState<any>(null); const [cct, setCct] = useState<any>(null); const [dev, setDev] = useState<string>(''); const [extra, setExtra] = useState(0);
  const k = hist.length; const B = new Board(fen); const myTurn = B.turn === color; const over = (inBook && k >= N) || (!inBook && extra >= 6) || !B.moves().length;
  const devChance = level === 'advanced' ? 0.5 : level === 'intermediate' ? 0.35 : 0;
  const push = (m: Move, book: boolean, mine: boolean, label?: string, cls?: OpenClass | null) => { const b = new Board(fen); const san = b.san(m); b.make(m); setPrev(fen); setFen(b.fen()); setHist(h => [...h, { san, m, book, mine, label, cls }]); if (!inBook) setExtra(x => x + 1); };
  /* the app's moves */
  useEffect(() => {
    if (over || myTurn || fb) return undefined;
    const t = setTimeout(() => {
      const b = new Board(fen); let m: Move | null = null; let book = false;
      if (inBook && lineMoves[k]) {
        const other = o.lines.map((L, j) => j !== li ? L : null).filter(Boolean).map((L: any) => { const X = new Board(); let ok = true; for (let j = 0; j < k; j++) { const mm = X.parse(L.moves[j]?.[0] || ''); if (!mm || uci(mm) !== uci(lineMoves[j])) { ok = false; break; } X.make(mm); } return ok && L.moves[k] ? X.parse(L.moves[k][0]) : null; }).find(Boolean);
        if (k >= 4 && Math.random() < devChance) {
          /* realistic deviations first: a known TRAP move, then the other line, then (advanced only) an engine move */
          const sans = hist.map(h => h.san.replace(/[+#]/g, ''));
          const trap = o.traps.map(t => parsePGN(t.moves)[0]).find(g => g && !g.error && g.plies.length > k && g.plies.slice(0, k).every((pl, j) => pl.san.replace(/[+#]/g, '') === sans[j]) && g.plies[k].uci !== uci(lineMoves[k]));
          const trapMove = trap ? b.parse(trap.plies[k].uci) : null;
          const alt = trapMove || other || (level === 'advanced' ? (() => { const r = analyse(fen, { maxDepth: 3, ms: 200 }); return r.best && uci(r.best) !== uci(lineMoves[k]) ? r.best : null; })() : null);
          if (alt) { m = alt; setInBook(false); setDev(`😮 Your opponent left the main line with ${b.san(alt)}!${trapMove ? ' ⚠️ This is a famous TRAP position.' : ''} Book was ${b.san(lineMoves[k])}. Run CCT-L and find a good answer.`); if (trapMove) setRep((r: Rep) => ({ ...r, trapsSeen: r.trapsSeen + 1 })); }
        }
        if (!m) { m = lineMoves[k]; book = true; }
      } else { const r = analyse(fen, { maxDepth: 3, ms: 250 }); m = r.best; }
      if (m) push(m, book, false);
    }, 700);
    return () => clearTimeout(t);
  }, [fen, fb, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const onMove = (m: Move) => {
    setCct(null); const b = new Board(fen); const san = b.san(m); const checked = usedCct; setUsedCct(false);
    if (inBook && lineMoves[k] && uci(m) === uci(lineMoves[k])) { sfx.good(); onPoints(5); push(m, true, true, 'book'); setFb({ ok: true, san, why: o.lines[li].moves[k][1] }); return; }
    const rev = reviewMove(fen, m); const wasBook = inBook && lineMoves[k];
    if (!inBook && dev && ['mistake', 'blunder'].includes(rev.label)) setRep((r: Rep) => ({ ...r, devFail: r.devFail + 1 }));
    const cls = openClass(rev, { wasBook: !!wasBook, usedCct: checked });
    push(m, false, true, rev.label, cls); setFb({ ok: ['best', 'good'].includes(rev.label), san, rev, cls, book: wasBook ? new Board(fen).san(lineMoves[k]) : '', bookWhy: wasBook ? o.lines[li].moves[k][1] : '', bookPlan: wasBook ? o.lines[li].moves[k][2] : '' });
    if (wasBook) setInBook(false);
    ['best', 'good'].includes(rev.label) ? sfx.good() : sfx.bad();
  };
  const T = useTapMove(fen, myTurn && !over && !fb, onMove);
  const marks = cct ? (() => { const hi: any = {}; const ar: any[] = []; for (const s of ['checks', 'captures', 'threats'] as const) { const x = stepMarks(cct, s); Object.entries(x.hi).forEach(([q, c]: any) => { hi[q] = [...(hi[q] || []), ...c]; }); ar.push(...x.arrows); } return { hi, ar }; })() : null;
  const last = hist.length ? hist[hist.length - 1].m : null;
  return (
    <div className="rb-wrap">
      <h3 className="u-center">♟️ Play: {o.name} <span className="u-small">({level})</span></h3>
      {dev && <p className="rb-banner">{dev}</p>}
      <RadarBoard board={B.b} flip={color === 'b'} last={last} sel={T.sel} dots={T.dots} onTap={myTurn && !over && !fb ? T.tap : undefined} hi={marks ? marks.hi : {}} arrows={marks ? marks.ar : fb && fb.rev && !fb.ok && fb.rev.reply ? [{ from: fb.rev.reply.from, to: fb.rev.reply.to, color: 'red', dash: true }] : []} />
      {myTurn && !over && !fb && <div className="u-row"><button className="rb-glow rb-glow-sm" onClick={() => { if (!cct) setUsedCct(true); setCct(cct ? null : cctl(fen, prev || undefined, last || undefined)); }}>{cct ? 'Hide CCT-L' : dev && !inBook ? '⚠️ They left the book — run CCT-L!' : '⚡ Run CCT-L check'}</button></div>}
      {cct && <div className="rb-card"><p>🔵 Checks: {cct.checks.length ? cct.checks.map((c: any) => c.san).join(', ') : 'none'} · 🟠 Captures: {cct.captures.length ? cct.captures.map((c: any) => c.san).join(', ') : 'none'}</p><p>🟣 Threat: {cct.threats[0] ? cct.threats[0].text : 'nothing big 🙂'}</p>{cct.weak.length > 0 && <p>🟡 Attacked and not safe: {cct.weak.map((s: number) => `${pieceName(B.b[s])} ${sqName(s)}`).join(', ')}</p>}{cct.loose.length > 0 && <p>🟡 Your loose (undefended) pieces: {cct.loose.map((s: number) => `${pieceName(B.b[s])} ${sqName(s)}`).join(', ')}</p>}{prev && last && <p>🧭 Their idea: {oppIdea(prev, fen, last, cct).why[0]}</p>}<p className="u-small">Before you move: what is their best reply to YOUR move?</p></div>}
      {fb && <div className="rb-card">
        {fb.ok && !fb.rev && <><p className="rb-res ok">✅ {fb.san}: main line! +5</p><p>🎯 {fb.why}</p></>}
        {fb.rev && <>
          <p className={'rb-res ' + (fb.ok ? 'ok' : 'no')}>{LABEL_INFO[fb.rev.label].icon} You played {fb.san}: {fb.ok ? (fb.book ? 'a valid alternative' : 'good') : LABEL_INFO[fb.rev.label].en.toLowerCase()}.</p>
          {fb.book && <p>📖 The main line is <b className="c-green">{fb.book}</b>: {fb.bookWhy}{fb.bookPlan ? ` Plan: ${fb.bookPlan}` : ''}</p>}
          {!fb.ok && fb.rev.replySan && <p>⚠️ Now your opponent can play <b>{fb.rev.replySan}</b>. {fb.rev.lesson}</p>}
          {!fb.ok && fb.rev.bestSan && <p>✅ Better: <b>{fb.rev.bestSan}</b></p>}
          {fb.cls && <p className="rb-type">{OPEN_CLASS[fb.cls].icon} {OPEN_CLASS[fb.cls].en} <span lang="ja" className="u-small">{OPEN_CLASS[fb.cls].ja}</span></p>}
          {fb.cls && <p className="u-small">💡 {OPEN_CLASS[fb.cls].tip}</p>}
        </>}
        <div className="u-row"><button className="u-btn u-main rb-next" onClick={() => setFb(null)}>▶ Continue</button></div>
      </div>}
      {over && !fb && <div className="rb-card"><p className="rb-save">🏁 {inBook ? 'You played the whole line! 🎉' : 'Opening phase finished.'}</p><p className="u-small">{hist.filter(h => h.mine && h.book).length} main-line moves · {hist.filter(h => h.mine && h.label && ['mistake', 'blunder'].includes(h.label)).length} mistakes</p>
        {hist.some(h => h.cls) && <ul className="rb-facts rb-oclass">{(Object.keys(OPEN_CLASS) as OpenClass[]).map(c => { const n = hist.filter(h => h.cls === c).length; return n ? <li key={c}>{OPEN_CLASS[c].icon} <b>{OPEN_CLASS[c].en}</b> ×{n} <span className="u-small">— {OPEN_CLASS[c].tip}</span></li> : null; })}</ul>}
        <div className="u-row"><button className="u-btn u-main" onClick={() => { setFen(new Board().fen()); setHist([]); setInBook(true); setDev(''); setExtra(0); setPrev(null); setUsedCct(false); }}>🔁 Play again</button><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>}
      <div className="rb-moves">{hist.map((h, j) => <span key={j} className={'rb-mv' + (h.mine ? ' mine' : '')}>{j % 2 === 0 ? <i>{j / 2 + 1}.</i> : null}{h.san}{h.book ? ' 📖' : h.label ? ' ' + (LABEL_INFO[h.label]?.icon || '') : ''}</span>)}</div>
      {!over && <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>}
    </div>
  );
}

/* ---------- 🎯 Review weak positions (spaced repetition) ---------- */
function ReviewDrill({ items, setRep, onPoints, onDone }: { items: { o: Opening; line: number; ply: number }[]; setRep: (id: string, f: (r: Rep) => Rep) => void; onPoints: (n: number) => void; onDone: () => void }) {
  const [list] = useState(() => items.slice().sort(() => Math.random() - 0.5).slice(0, 12)); const [k, setK] = useState(0); const [res, setRes] = useState<any>(null);
  const it = list[k];
  const data = useMemo(() => (it ? lineFens(it.o, it.line) : null), [it]);
  const T = useTapMove(data ? data.fens[it.ply] : new Board().fen(), !!it && !res, m => { const want = data!.moves[it.ply]; const ok = uci(m) === uci(want); const key = `${it.line}:${it.ply}`;
    setRep(it.o.id, r => ({ ...r, seen: r.seen + 1, right: r.right + (ok ? 1 : 0), miss: { ...r.miss, [key]: ok ? Math.max(0, (r.miss[key] || 0) - 1) : (r.miss[key] || 0) + 1 } }));
    if (ok) { onPoints(5); sfx.good(); } else sfx.bad(); setRes({ ok, m, san: new Board(data!.fens[it.ply]).san(m), book: new Board(data!.fens[it.ply]).san(want) }); });
  if (!it) return <div className="rb-wrap"><p className="u-center">🎉 No weak positions. Great memory!</p><div className="u-row"><button className="u-btn" onClick={onDone}>⬅ Back</button></div></div>;
  if (k >= list.length) return <div className="rb-wrap"><p className="u-center">🎉 Review finished!</p><div className="u-row"><button className="u-btn" onClick={onDone}>⬅ Back</button></div></div>;
  const color = it.ply % 2 === 0 ? 'w' : 'b'; const step = it.o.lines[it.line].moves[it.ply];
  return (
    <div className="rb-wrap">
      <h3 className="u-center">🎯 Review {k + 1}/{list.length}</h3>
      <p className="u-center"><b>{it.o.name}</b> · {it.o.lines[it.line].name} · {color === 'w' ? 'White' : 'Black'} to move</p>
      <RadarBoard board={new Board(data!.fens[it.ply]).b} flip={color === 'b'} last={it.ply ? data!.moves[it.ply - 1] : null} sel={T.sel} dots={T.dots} onTap={res ? undefined : T.tap} arrows={res ? [{ from: data!.moves[it.ply].from, to: data!.moves[it.ply].to, color: 'green' }] : []} />
      {res && <div className="rb-card"><p className={'rb-res ' + (res.ok ? 'ok' : 'no')}>{res.ok ? `✅ ${res.san}: correct! +5` : `❌ ${res.san}. The main line is ${res.book}.`}</p><p>🎯 {step[1]}</p><div className="u-row"><button className="u-btn u-main rb-next" onClick={() => { setRes(null); setK(k + 1); }}>Next ▶</button></div></div>}
      <div className="u-row"><button className="u-btn" onClick={onDone}>⬅ Back</button></div>
    </div>
  );
}
