// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style skipped like the other game files
/* 🧩 Shape drills (Nov 2026, v8): one shape at a time. Your own missed positions first, then checked built-in puzzles.
   💡 hint shows the shape on the board; after the move: ✅ + the shape explained, or ❌ + their best reply and the right move. */
import { useMemo, useState } from 'react';
import { Board, uci, type Move } from './chess';
import { LABEL_INFO } from './coach';
import { RadarBoard } from './RadarBoard';
import { SHAPES, dangerMap, mapMarks, xrayLines, type Shape } from './dangerMap';
import { drillPool, drillOk, topShape, DRILL_SHAPES, PUZZLES, type DrillItem } from './radarTrain';
import { store } from '../lib/core';
import { sfx } from '../lib/sfx';

export function DrillTab({ K, start, onPoints, onBack }: { K: (k: string) => string; start?: Shape | null; onPoints: (n: number) => void; onBack: () => void }) {
  const recs = useMemo(() => store.get<any[]>(K('mistakes'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const mine = topShape(recs);
  const [shape, setShape] = useState<Shape | null>(start || null);
  const [stats, setStats] = useState<Record<string, { ok: number; all: number }>>(() => store.get(K('drills'), {}));
  const own = (s: Shape) => drillPool(recs, s, 99).filter(x => x.own).length;
  if (!shape) return (
    <div className="rb-wrap rb-drill">
      <h3 className="u-center">🧩 Shape drills <span lang="ja" className="u-small">形のトレーニング</span></h3>
      <p className="u-center">Train your eyes for one shape at a time. Your own missed positions come first.</p>
      {mine && <p className="rb-coach-sum">🎯 You miss <b>{SHAPES[mine].icon} {SHAPES[mine].name}</b> most. Start there!</p>}
      <div className="rb-shapegrid">{DRILL_SHAPES.map(s => { const st = stats[s];
        return <button key={s} className={'rb-shapecard' + (s === mine ? ' hot' : '')} onClick={() => setShape(s)}>
          <span className="rb-shapeicon">{SHAPES[s].icon}</span><b>{SHAPES[s].name}</b><span className="u-small">{SHAPES[s].real} · <span lang="ja">{SHAPES[s].ja}</span></span>
          <span className="u-small">{own(s) ? `📌 ${own(s)} from your games · ` : ''}{PUZZLES.filter(p => p.shape === s).length} puzzles</span>{st ? <span className="u-small">✅ {st.ok}/{st.all}</span> : null}</button>; })}</div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
  return <Session K={K} shape={shape} recs={recs} onPoints={onPoints} onDone={(ok, all) => { const st = { ...stats, [shape]: { ok: (stats[shape]?.ok || 0) + ok, all: (stats[shape]?.all || 0) + all } }; setStats(st); store.set(K('drills'), st); }} onBack={() => setShape(null)} />;
}

function Session({ shape, recs, onPoints, onDone, onBack }: { K: any; shape: Shape; recs: any[]; onPoints: (n: number) => void; onDone: (ok: number, all: number) => void; onBack: () => void }) {
  const items = useMemo(() => drillPool(recs, shape, 6), [shape]); // eslint-disable-line react-hooks/exhaustive-deps
  const [k, setK] = useState(0); const [sel, setSel] = useState<number | null>(null); const [res, setRes] = useState<any>(null); const [hint, setHint] = useState(false); const [xr, setXr] = useState(false);
  const [score, setScore] = useState({ ok: 0, all: 0 }); const [tries, setTries] = useState(0); const [done, setDone] = useState(false);
  const it: DrillItem | undefined = items[k]; const S = SHAPES[shape];
  const D = useMemo(() => (it ? dangerMap(it.fen) : null), [it ? it.fen : '']); // eslint-disable-line react-hooks/exhaustive-deps
  if (!it || done) return (
    <div className="rb-wrap rb-drill">
      <h3 className="u-center">{S.icon} {S.name}: {score.ok}/{score.all}</h3>
      <p className="u-center">{score.ok === score.all && score.all ? '🏆 Perfect! Your eyes know this shape.' : score.ok * 2 >= score.all ? '👍 Good. Do it again tomorrow to make it automatic.' : '🔁 This shape needs more practice. Try again!'}</p>
      <p className="rb-shapeline">{S.icon} <b>{S.name}</b> ({S.real}): {S.look}</p>
      <div className="u-row"><button className="u-btn u-main" onClick={() => { setK(0); setScore({ ok: 0, all: 0 }); setDone(false); setRes(null); }}>🔁 Again</button><button className="u-btn" onClick={onBack}>🧩 Other shapes</button></div>
    </div>
  );
  const B = new Board(it.fen); const legal = B.moves(); const flip = B.turn === 'b';
  const green = D!.items.filter(i => i.layer === 'green' && (i.shape === shape || (shape === 'loose' && (i.shape === 'free' || i.shape === 'loose')) || (shape === 'backdoor' && i.shape === 'mate')));
  let hi: any = {}; let arrows: any[] = []; let marks: any; let board = B.b; let last: Move | null = null;
  if (hint && !res) { const M = mapMarks(green.slice(0, 2).map(g => ({ ...g, arrows: [] }))); hi = M.hi; marks = M.marks; }
  if (xr && !res) { const X = xrayLines(it.fen); arrows = X.arrows; }
  if (res) { const A = new Board(it.fen); A.make(res.m); board = A.b; last = res.m; arrows = res.ok ? [{ from: res.m.from, to: res.m.to, color: 'green' }] : [{ from: res.m.from, to: res.m.to, color: 'red' }, ...(res.rev.reply ? [{ from: res.rev.reply.from, to: res.rev.reply.to, color: 'orange', dash: true }] : []), ...(res.rev.best ? [] : [])]; hi = res.ok ? {} : res.rev.hi; }
  const dots = sel !== null && !res ? legal.filter(m => m.from === sel).map(m => m.to) : [];
  const tap = (s: number) => {
    if (res) return;
    if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { setSel(null); const R = drillOk(it, m); setRes({ ...R, m }); setScore(x => ({ ok: x.ok + (R.ok ? 1 : 0), all: x.all + (tries ? 0 : 1) })); if (R.ok) { sfx.good(); onPoints(hint ? 5 : 10); } else sfx.bad(); return; } }
    setSel(legal.some(m => m.from === s) ? s : null);
  };
  const nextIt = () => { if (k + 1 >= items.length) { onDone(score.ok, score.all); setDone(true); return; } setK(k + 1); setRes(null); setHint(false); setXr(false); setTries(0); };
  const bestSan = res && !res.ok ? (() => { const m = legal.find(x => it.sol.includes(uci(x))) || res.rev.best; return m ? B.san(m) : ''; })() : '';
  return (
    <div className="rb-wrap rb-drill">
      <div className="rb-hud"><span>{S.icon} {S.name}</span><span>{k + 1}/{items.length}</span><span>✅ {score.ok}</span></div>
      <p className="rb-banner">{it.own ? '📌 ' : '🧩 '}<b>{it.title}</b>{it.from ? <span className="u-small"> · {it.from}</span> : null}<br />You are {B.turn === 'w' ? '⚪ White' : '⚫ Black'}. Find the move that uses the shape: <b>{S.icon} {S.name}</b>.</p>
      <RadarBoard board={board} flip={flip} hi={hi} arrows={arrows} marks={marks} last={last} sel={sel} dots={dots} onTap={tap} label="Drill board" />
      {!res && <div className="u-row"><button className={'u-btn' + (hint ? ' on' : '')} onClick={() => setHint(h => !h)}>💡 Hint</button><button className={'u-btn rb-layer xray' + (xr ? ' on' : '')} onClick={() => setXr(x => !x)}>👓 X-ray</button><button className="u-btn" onClick={nextIt}>⏭️ Skip</button></div>}
      {hint && !res && <p className="rb-shapeline">💡 {it.hint}</p>}
      {res && <div className={'rb-step ' + (res.ok ? 'ok' : 'no')}>
        <p className={'rb-res ' + (res.ok ? 'ok' : 'no')}>{res.ok ? `✅ Yes! ${res.rev.playedSan} ${LABEL_INFO[res.rev.label].icon}` : `❌ ${res.rev.playedSan}: ${LABEL_INFO[res.rev.label].en}`}</p>
        {res.ok ? <p>{S.icon} <b>{S.name}</b>: {S.look}{green[0] ? <><br /><span className="u-small">{green[0].text}</span></> : null}</p>
          : <><p>{res.rev.replySan ? <>⚠️ Their best reply: <b className="c-red">{res.rev.replySan}</b>. </> : null}{res.rev.lesson}</p>{bestSan && <p>✅ The {S.name.toLowerCase()} move: <b className="c-green">{bestSan}</b></p>}</>}
        <div className="u-row">{!res.ok && <button className="u-btn" onClick={() => { setRes(null); setTries(t => t + 1); }}>🔁 Try again</button>}<button className="u-btn u-main rb-snext" onClick={nextIt}>Next ▶</button></div>
      </div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Shapes</button></div>
    </div>
  );
}
