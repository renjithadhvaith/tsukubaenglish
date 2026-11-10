// @ts-nocheck -- checked in Chromium by the Blunder Radar harness
/* 📈 Blunder Radar insights (Nov 2026): the eval bar, the game graph and the clickable accuracy panel.
   The whole game is analysed in the background (small steps, so the page never freezes) and kept in a cache. */
import { useEffect, useState } from 'react';
import { Board } from './chess';
import { quickEval, winPct, gameSummary, setSides, LABEL_INFO, type Review } from './coach';
import { MATE, type Label } from './engine';
import { sfActive, sfAnalyse } from './sfEngine';

type Ev = { cp: number; best: string };
const CACHE = new Map<string, Ev[]>();
/** evaluations of every position of a game (white's view), filled step by step. Returns [evals, doneCount]. */
export function useGameEvals(key0: string, fens: string[]): Ev[] {
  const [, tick] = useState(0); const key = (sfActive() ? 'sf|' : '') + key0;
  useEffect(() => {
    let alive = true; const list = CACHE.get(key) || []; CACHE.set(key, list);
    const step = async () => {
      if (!alive) return; const i = list.length; if (i >= fens.length) return;
      let e: Ev | null = null;
      if (sfActive()) { const r = await sfAnalyse(fens[i], 250); if (r) { const sgn = fens[i].split(' ')[1] === 'w' ? 1 : -1; e = { cp: r.best ? sgn * r.cp : (r.cp ? sgn * r.cp : 0), best: r.best }; } }
      if (!alive) return; if (list.length !== i) return; // another runner filled it
      list.push(e || quickEval(fens[i])); tick(t => t + 1);
      setTimeout(step, 25);
    };
    const t = setTimeout(step, 300);
    return () => { alive = false; clearTimeout(t); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return CACHE.get(key) || [];
}
export const fmtBar = (cp: number) => (Math.abs(cp) > MATE - 1000 ? 'M' + Math.ceil((MATE - Math.abs(cp)) / 2) : (Math.abs(cp) / 100).toFixed(1));

/** the bar on the left: white part = white's chances. Hidden (?) while the student is doing the CCT-L check. */
export function EvalBar({ cp, hidden, flip }: { cp: number | null; hidden: boolean; flip: boolean }) {
  const w = cp === null || hidden ? 50 : winPct(cp);
  return (
    <div className={'rb-evalbar' + (flip ? ' flip' : '') + (hidden || cp === null ? ' off' : '')} role="img" aria-label={hidden ? 'Evaluation hidden until you finish the check' : cp === null ? 'Thinking' : `White ${Math.round(w)} percent`}>
      <i style={{ height: w + '%' }} />
      <b className={cp !== null && !hidden && cp < 0 ? 'top' : 'bot'}>{hidden ? '?' : cp === null ? '…' : fmtBar(cp)}</b>
    </div>
  );
}

/** the game graph: white area = white's chances; coloured dots = mistakes (tap to jump) */
export function GameGraph({ evals, labels, you, onDot, mark }: { evals: Ev[]; labels: Label[]; you: 'w' | 'b'; onDot: (ply: number) => void; mark?: number }) {
  const n = Math.max(2, evals.length); const W = 300, H = 80;
  const x = (i: number) => (i / (n - 1)) * W; const y = (i: number) => H - (winPct(evals[i].cp) / 100) * H;
  const pts = evals.map((_, i) => `${x(i).toFixed(1)},${y(i).toFixed(1)}`).join(' ');
  return (
    <svg className="rb-graph" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Game graph">
      <rect x="0" y="0" width={W} height={H} fill="#262a3b" />
      {evals.length > 1 && <polygon points={`0,${H} ${pts} ${x(evals.length - 1)},${H}`} fill="#f4f1e8" />}
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#8a8fa3" strokeWidth="0.6" strokeDasharray="3 3" />
      {mark !== undefined && mark < evals.length && <line x1={x(mark)} x2={x(mark)} y1="0" y2={H} stroke="#3b82f6" strokeWidth="1.2" />}
      {labels.map((L, i) => (L === 'blunder' || L === 'mistake' || L === 'inaccuracy') && evals[i + 1] ? (
        <circle key={i} cx={x(i + 1)} cy={y(i + 1)} r={L === 'blunder' ? 4.2 : 3.4} fill={LABEL_INFO[L].color} stroke={(i % 2 === 0) === (you === 'w') ? '#fff' : '#000'} strokeWidth="1" style={{ cursor: 'pointer' }} onClick={() => onDot(i)}><title>{`${Math.floor(i / 2) + 1}. ${LABEL_INFO[L].en}`}</title></circle>
      ) : null)}
    </svg>
  );
}

const ROWS: Label[] = ['best', 'good', 'inaccuracy', 'mistake', 'blunder'];
/** the accuracy panel (like chess.com). Tap a number: jump to that move. Your moves → redo the CCT-L check; their mistakes → "Punish it!" */
export function AccuracyPanel({ evals, plies, you, names, reviews, onJump }: { evals: Ev[]; plies: { uci: string; fenBefore: string }[]; you: 'w' | 'b'; names: [string, string]; reviews: Record<number, Review>; onJump: (ply: number, kind: 'recheck' | 'punish', label: Label) => void }) {
  const [cyc, setCyc] = useState<Record<string, number>>({});
  setSides(plies.map(p => new Board(p.fenBefore).turn));
  const fix: Record<number, Label> = {}; Object.entries(reviews || {}).forEach(([k, r]) => { fix[+k] = r.label; });
  const S = gameSummary(evals.map(e => e.cp), evals.map(e => e.best), plies.map(p => p.uci), fix);
  const done = evals.length >= plies.length + 1;
  const cols: ['w' | 'b', string][] = you === 'w' ? [['w', names[0]], ['b', names[1]]] : [['b', names[1]], ['w', names[0]]];
  const tap = (side: 'w' | 'b', L: Label) => {
    const list = S[side].plies[L]; if (!list.length) return; const k = side + L; const j = (cyc[k] || 0) % list.length; setCyc(c => ({ ...c, [k]: j + 1 }));
    onJump(list[j], side === you ? 'recheck' : 'punish', L);
  };
  return (
    <div className="rb-acc">
      {!done && <p className="u-small u-center rb-busy">📡 Analysing the whole game… {evals.length}/{plies.length + 1}</p>}
      <div className="rb-acc-head"><span /><b>{cols[0][1]}{cols[0][0] === you ? ' (you)' : ''}</b><b>{cols[1][1]}{cols[1][0] === you ? ' (you)' : ''}</b></div>
      <div className="rb-acc-row big"><span>🎯 Accuracy</span><b className="w">{S[cols[0][0]].acc}%</b><b className="b">{S[cols[1][0]].acc}%</b></div>
      {ROWS.map(L => (
        <div key={L} className="rb-acc-row"><span style={{ color: LABEL_INFO[L].color }}>{LABEL_INFO[L].icon} {LABEL_INFO[L].en}</span>
          {cols.map(([side]) => <button key={side} className={'rb-acc-n' + (S[side].counts[L] ? ' on' : '')} disabled={!S[side].counts[L] || L === 'best' || L === 'good'} onClick={() => tap(side, L)} title={side === you ? 'Go to this move and run the CCT-L check again' : 'Go there: can YOU punish it?'}>{S[side].counts[L]}</button>)}
        </div>
      ))}
      <p className="u-small u-center">Tap a number: <b>your</b> mistakes → do the CCT-L check again. <b>Their</b> mistakes → 😈 Punish it! <span lang="ja">数字をタップするとその場面へ！</span></p>
    </div>
  );
}
export { gameSummary, setSides };
