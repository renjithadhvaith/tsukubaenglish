// @ts-nocheck -- checked by Puzzle Dojo tests; the rules live in logic2.ts (strict)
/* 🥷 Puzzle Dojo boards · 🕵️ Detective Grid · 🚢 Sea Battle · 🌉 Island Bridges · 🍱 Picture Sudoku (17 Dec 2026).
   Same contract as boards.tsx: { d, seed, hint, onWin(stars, note), onMove }. Plain DOM / SVG, finger, mouse or TV. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { rng } from './logic';
import * as Q from './logic2';
import { sfx } from '../../lib/sfx';
import { say } from '../../lib/speech';
import type { BoardProps } from './boards';
import './puzzledojo2.css';

const useHint = (hint: number, fn: () => void) => { const first = useRef(hint); useEffect(() => { if (hint !== first.current) fn(); }, [hint]); }; // eslint-disable-line react-hooks/exhaustive-deps
const useOnce = () => { const won = useRef(false); return (f: () => void) => { if (!won.current) { won.current = true; f(); } }; };

/* =================== 🕵️ Detective Grid =================== */
export function DetectiveBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const p = useMemo(() => Q.makeDetective(d, rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const empty = () => p.cats.map(() => [...Array(p.n)].map(() => new Array(p.n).fill(0)));
  const [m, setM] = useState<number[][][]>(empty);
  const [used, setUsed] = useState<boolean[]>(() => p.clues.map(() => false));
  const [glow, setGlow] = useState<string>('');
  const once = useOnce(); const hints = useRef(0);
  const tap = (c: number, q: number, a: number) => {
    const o = m.map(t => t.map(r => r.slice()));
    const v = (o[c][q][a] + 1) % 3;
    o[c][q][a] = v;
    if (v === 2) { // ✓: nobody else has it, and this person has nothing else (✗ the rest, only empty squares)
      for (let k = 0; k < p.n; k++) { if (k !== a && o[c][q][k] === 0) o[c][q][k] = 1; if (k !== q && o[c][k][a] === 0) o[c][k][a] = 1; }
      say(`${p.people[q]}: ${p.cats[c].items[a].w}`);
    }
    setM(o); setGlow(''); sfx.tick(); onMove?.();
    if (Q.detectiveWon(p, o)) once(() => { sfx.win(); onWin(Math.max(1, 3 - hints.current), 'Case closed! 🕵️'); });
  };
  useHint(hint, () => {
    hints.current++;
    for (let c = 0; c < p.cats.length; c++) for (let q = 0; q < p.n; q++) for (let a = 0; a < p.n; a++) {
      const v = m[c][q][a], right = p.sol[c][q] === a;
      if ((v === 2 && !right) || (v === 1 && right)) { setGlow(`${c}.${q}.${a}`); return; } // a wrong mark first
    }
    for (let c = 0; c < p.cats.length; c++) for (let q = 0; q < p.n; q++) { const a = p.sol[c][q]; if (m[c][q][a] !== 2) { setGlow(`${c}.${q}.${a}`); return; } }
  });
  return <div className="pd-wrap pd2-det">
    <p className="pd-stat">🕵️ Read the clues. Tap a square: ✗ no → ✓ yes → empty</p>
    <ol className="pd2-clues">{p.clues.map((k, i) => <li key={i}><button className={'pd2-clue' + (used[i] ? ' used' : '')} onClick={() => { say(k.text); setUsed(u => { const o = u.slice(); o[i] = !o[i]; return o; }); }} aria-pressed={used[i]}>🔊 {k.text}</button></li>)}</ol>
    <div className="pd2-tables">{p.cats.map((cat, c) => <table key={c} className="pd2-tab"><thead><tr><th>{cat.label}</th>{cat.items.map((it, a) => <th key={a}><span className="pd2-emo">{it.e}</span><small>{it.w}</small></th>)}</tr></thead>
      <tbody>{p.people.map((name, q) => <tr key={q}><th>{name}</th>{cat.items.map((it, a) => { const v = m[c][q][a]; return <td key={a}><button className={'pd2-mark' + (v === 1 ? ' no' : v === 2 ? ' yes' : '') + (glow === `${c}.${q}.${a}` ? ' pd-glow' : '')} onClick={() => tap(c, q, a)} aria-label={`${name} and ${it.w}: ${v === 2 ? 'yes' : v === 1 ? 'no' : 'not sure'}`}>{v === 1 ? '✗' : v === 2 ? '✓' : ''}</button></td>; })}</tr>)}</tbody></table>)}</div>
    <p className="u-small pd2-tipline">💡 Tap a clue to hear it and tick it off. ✓ puts ✗ in the rest of its row and column for you.</p>
  </div>;
}

/* =================== 🚢 Sea Battle =================== */
export function SeaBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const p = useMemo(() => Q.makeSea(d, rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = p.n;
  const [c, setC] = useState<number[]>(() => p.given.map(g => (g === 2 ? 1 : g === 1 ? 2 : 0)));
  const [voice, setVoice] = useState(true); const [glow, setGlow] = useState(-1); const once = useOnce(); const hints = useRef(0);
  const tap = (i: number) => {
    if (p.given[i]) { sfx.bad(); return; }
    const o = c.slice(); o[i] = (o[i] + 1) % 3; setC(o); setGlow(-1); sfx.tick(); onMove?.();
    if (voice) say(Q.coord(n, i).split('').join(' '));
    if (Q.seaWon(p, o)) once(() => { sfx.win(); onWin(Math.max(1, 3 - hints.current), 'Every ship found! 🚢'); });
  };
  useHint(hint, () => { hints.current++; const w = c.findIndex((v, i) => (v === 1) !== p.ship[i] && v !== 0); setGlow(w >= 0 ? w : p.ship.findIndex((s, i) => s && c[i] !== 1)); });
  const rc = (y: number) => c.slice(y * n, y * n + n).filter(v => v === 1).length, cc = (x: number) => [...Array(n).keys()].filter(y => c[y * n + x] === 1).length;
  const cls = (have: number, want: number) => (have === want ? 'ok' : have > want ? 'over' : '');
  const fleet = p.fleet.slice().sort((a, b) => b - a);
  return <div className="pd-wrap">
    <p className="pd-stat">🚢 Find the ships · Tap: 🚢 ship → 🌊 water → empty <button className="u-btn pd-mini" onClick={() => setVoice(v => !v)} aria-pressed={voice}>{voice ? '🔊 Say squares' : '🔇 Quiet'}</button></p>
    <div className="pd2-fleet" aria-label="Ships to find">{fleet.map((L, i) => <span key={i} className="pd2-ship">{[...Array(L)].map((_, k) => <i key={k} />)}</span>)}</div>
    <div className="pd2-sea" style={{ '--n': n }}>
      <span />
      <div className="pd2-letters">{[...Array(n)].map((_, x) => <span key={x}>{'ABCDEFGH'[x]}</span>)}</div>
      <span />
      <div className="pd2-nums">{[...Array(n)].map((_, y) => <span key={y}>{y + 1}</span>)}</div>
      <div className="pd-grid pd2-water" style={{ '--n': n }}>{c.map((v, i) => <button key={i} className={'pd-cell pd2-sq' + (v === 1 ? ' ship' : v === 2 ? ' wave' : '') + (p.given[i] ? ' given' : '') + (glow === i ? ' pd-glow' : '')} onClick={() => tap(i)} aria-label={`${Q.coord(n, i)} ${v === 1 ? 'ship' : v === 2 ? 'water' : 'empty'}`}>{v === 2 ? '🌊' : ''}</button>)}</div>
      <div className="pd-rclue pd2-rc" style={{ '--n': n }}>{p.rowN.map((w, y) => <span key={y} className={cls(rc(y), w)}>{w}</span>)}</div>
      <span />
      <div className="pd-cclue pd2-cc" style={{ '--n': n }}>{p.colN.map((w, x) => <span key={x} className={cls(cc(x), w)}>{w}</span>)}</div>
    </div>
  </div>;
}

/* =================== 🌉 Island Bridges =================== */
export function BridgesBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const p = useMemo(() => Q.makeHashi(d, rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [b, setB] = useState<number[]>(() => p.edges.map(() => 0));
  const [sel, setSel] = useState(-1); const [glow, setGlow] = useState(-1); const [bad, setBad] = useState(-1);
  const once = useOnce(); const hints = useRef(0);
  const have = p.isl.map(() => 0); p.edges.forEach((e, i) => { have[e.a] += b[i]; have[e.b] += b[i]; });
  const bump = (k: number) => {
    const o = b.slice(); const v = (o[k] + 1) % 3;
    if (v > 0 && p.edges.some((f, j) => j !== k && o[j] && Q.crosses(p.isl, p.edges[k], f))) { sfx.bad(); setBad(k); setTimeout(() => setBad(-1), 600); return; }
    o[k] = v; setB(o); setGlow(-1); sfx.tick(); onMove?.();
    if (Q.hashiWon(p, o)) once(() => { sfx.win(); onWin(Math.max(1, 3 - hints.current), 'All islands are joined! 🌉'); });
  };
  const tapIsland = (i: number) => {
    if (sel < 0 || sel === i) { setSel(sel === i ? -1 : i); sfx.tick(); return; }
    const k = p.edges.findIndex(e => (e.a === sel && e.b === i) || (e.a === i && e.b === sel));
    if (k < 0) { setSel(i); sfx.tick(); return; } // not in a straight line: choose this island instead
    bump(k); setSel(-1);
  };
  useHint(hint, () => { hints.current++; const k = p.edges.findIndex((_, i) => b[i] !== p.sol[i]); setGlow(k); });
  const N = p.n, R = 0.38;
  const pt = (i: number) => ({ x: p.isl[i].x + 0.5, y: p.isl[i].y + 0.5 });
  return <div className="pd-wrap">
    <p className="pd-stat">🌉 Tap an island, then another in a straight line: 1 bridge → 2 → none. The number = bridges it needs.</p>
    <svg className="pd2-bridges" viewBox={`-0.15 -0.15 ${N + 0.3} ${N + 0.3}`} role="img" aria-label="Islands and bridges">
      <rect x="-0.15" y="-0.15" width={N + 0.3} height={N + 0.3} rx=".45" className="pd2-seab" />
      {p.edges.map((e, k) => {
        const A = pt(e.a), B = pt(e.b), h = A.y === B.y, off = 0.09, v = b[k];
        const line = (o: number) => <line x1={A.x + (h ? 0 : o)} y1={A.y + (h ? o : 0)} x2={B.x + (h ? 0 : o)} y2={B.y + (h ? o : 0)} />;
        return <g key={k} className={'pd2-edge' + (glow === k ? ' glow' : '') + (bad === k ? ' bad' : '')} onClick={() => bump(k)}>
          <line className="pd2-hit" x1={A.x} y1={A.y} x2={B.x} y2={B.y} />
          {v === 1 && <g className="pd2-br">{line(0)}</g>}
          {v === 2 && <g className="pd2-br">{line(-off)}{line(off)}</g>}
          {glow === k && <g className="pd2-ghost">{p.sol[k] === 2 ? <>{line(-off)}{line(off)}</> : p.sol[k] === 1 ? line(0) : null}</g>}
        </g>;
      })}
      {p.isl.map((s, i) => <g key={i} className={'pd2-isl' + (have[i] === s.need ? ' done' : have[i] > s.need ? ' over' : '') + (sel === i ? ' sel' : '')} onClick={() => tapIsland(i)} role="button" aria-label={`island ${s.need}, has ${have[i]}`}>
        <circle cx={s.x + 0.5} cy={s.y + 0.5} r={R} />
        <text x={s.x + 0.5} y={s.y + 0.5} dy=".36em">{s.need}</text>
      </g>)}
    </svg>
    <p className="u-small pd2-tipline">Bridges go straight, never cross, and at most 2 join the same islands. All islands must be joined together.</p>
  </div>;
}

/* =================== 🍱 Picture Sudoku =================== */
export function SudokuBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const p = useMemo(() => Q.makeSudoku(d, rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const pics = Q.SUDOKU_PICS.slice(0, p.n);
  const [g, setG] = useState<number[]>(() => p.sol.map((v, i) => (p.given[i] ? v : -1)));
  const [pen, setPen] = useState(0); const [glow, setGlow] = useState(-1); const once = useOnce(); const hints = useRef(0);
  const clash = Q.sudokuClash(p, g);
  const tap = (i: number) => {
    if (p.given[i]) { say(pics[g[i]].w); return; }
    const o = g.slice(); o[i] = o[i] === pen ? -1 : pen; setG(o); setGlow(-1); sfx.tick(); onMove?.();
    if (o[i] >= 0) say(pics[pen].w);
    if (Q.sudokuWon(p, o)) once(() => { sfx.win(); onWin(Math.max(1, 3 - hints.current), 'Every row, column and box is perfect! 🍱'); });
  };
  useHint(hint, () => { hints.current++; const w = g.findIndex((v, i) => v >= 0 && v !== p.sol[i]); const k = w >= 0 ? w : g.findIndex(v => v < 0); setGlow(k); if (k >= 0) setPen(p.sol[k]); });
  const count = (v: number) => g.filter(x => x === v).length;
  const left = g.filter(v => v < 0).length;
  return <div className="pd-wrap">
    <p className="pd-stat">🍱 Choose a fruit, then tap squares. Each row, column and box has every fruit once. <b className="pd2-left">{left} empty</b></p>
    <div className="pd2-pens" role="radiogroup" aria-label="Fruit">{pics.map((x, v) => <button key={v} role="radio" aria-checked={pen === v} className={'pd2-pen' + (pen === v ? ' on' : '') + (count(v) === p.n ? ' full' : '')} onClick={() => { setPen(v); say(x.w); sfx.tick(); }}><span className="pd2-emo">{x.e}</span><small>{x.w}</small></button>)}</div>
    <div className="pd2-sud" style={{ '--bx': p.n / p.bw, '--by': p.n / p.bh, '--bw': p.bw, '--bh': p.bh }} role="grid" aria-label={`${p.n} by ${p.n} picture sudoku`}>
      {[...Array(p.n)].map((_, bi) => {
        const bxN = p.n / p.bw, ox = (bi % bxN) * p.bw, oy = Math.floor(bi / bxN) * p.bh;
        return <div key={bi} className="pd2-box">{[...Array(p.bw * p.bh)].map((_, k) => {
          const i = (oy + Math.floor(k / p.bw)) * p.n + ox + (k % p.bw), v = g[i];
          return <button key={i} className={'pd2-sc' + (p.given[i] ? ' given' : '') + (clash.has(i) ? ' bad' : '') + (glow === i ? ' pd-glow' : '') + (v < 0 && pen >= 0 ? ' open' : '')}
            onClick={() => tap(i)} aria-label={`${'ABCDEF'[i % p.n]}${Math.floor(i / p.n) + 1} ${v >= 0 ? pics[v].w : 'empty'}${p.given[i] ? ' (given)' : ''}`}>{v >= 0 ? <span className="pd2-emo">{pics[v].e}</span> : ''}</button>;
        })}</div>;
      })}
    </div>
  </div>;
}
