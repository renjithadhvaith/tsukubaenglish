// @ts-nocheck -- checked by Puzzle Dojo tests; the rules live in logic.ts (strict)
/* 🥷 Puzzle Dojo boards: one small component per puzzle. Each gets { d (0 easy · 1 medium · 2 hard), seed, hint, items,
   onWin(stars), onMove() }. `hint` is a counter: when it goes up, the board shows one honest hint.
   Every board is plain DOM / SVG, sized from the screen, and works with a finger, a mouse or the school TV. */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as P from './logic';
import { sfx } from '../../lib/sfx';
import { say } from '../../lib/speech';
import { VocabularyEmoji } from '../../components/vocabemoji';
import { explainClue } from './rules';

export type BoardProps = { d: number; seed: number; hint: number; items?: { w: string; p: string }[]; onWin: (stars: number, note?: string) => void; onMove?: () => void; onLose?: (note: string) => void };
const useHint = (hint: number, fn: () => void) => { const first = useRef(hint); useEffect(() => { if (hint !== first.current) fn(); }, [hint]); }; // eslint-disable-line react-hooks/exhaustive-deps
const useOnce = () => { const won = useRef(false); return (f: () => void) => { if (!won.current) { won.current = true; f(); } }; };

/* paint colors with their English names (said aloud when chosen) */
export const PAINT = [
  { w: 'red', c: '#ef4444' }, { w: 'blue', c: '#3b82f6' }, { w: 'yellow', c: '#facc15' }, { w: 'green', c: '#22c55e' },
  { w: 'orange', c: '#fb923c' }, { w: 'purple', c: '#a855f7' }, { w: 'pink', c: '#f472b6' }, { w: 'brown', c: '#a16207' },
];

/* =================== 🏮 Lantern Flip =================== */
export function FlipBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const n = [3, 4, 5][d]!, par = [3, 5, 8][d]!;
  const start = useMemo(() => P.makeFlip(n, par, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [on, setOn] = useState(start.on); const [taps, setTaps] = useState<boolean[]>(() => new Array(n * n).fill(false)); const [count, setCount] = useState(0); const [glow, setGlow] = useState(-1); const once = useOnce();
  const press = (i: number) => { const o = P.flipPress(on, n, i); setOn(o); setTaps(t => { const c = t.slice(); c[i] = !c[i]; return c; }); setCount(c => c + 1); setGlow(-1); sfx.flip(); onMove?.(); if (P.flipSolved(o)) once(() => onWin(count + 1 <= par ? 3 : count + 1 <= par * 2 ? 2 : 1, `${count + 1} taps (best ${par})`)); };
  useHint(hint, () => { const need = start.sol.map((v, i) => v !== taps[i]); const k = need.findIndex(Boolean); setGlow(k); });
  return <div className="pd-wrap"><p className="pd-stat">🏮 Taps: <b>{count}</b> · Best possible: <b>{par}</b></p>
    <div className="pd-grid pd-flip" style={{ '--n': n }}>{on.map((v, i) => <button key={i} className={'pd-cell pd-lan' + (v ? ' on' : '') + (glow === i ? ' pd-glow' : '')} onClick={() => press(i)} aria-label={v ? 'lit lantern' : 'dark lantern'}><span>🏮</span></button>)}</div></div>;
}

/* =================== 🔤 Word Slide =================== */
const FALLBACK_WORDS = ['cat', 'dog', 'apple', 'happy', 'tsukuba', 'school', 'pizza', 'rabbit', 'baseball', 'teacher', 'birthday', 'elephant'];
export function SlideBoard({ d, seed, hint, items = [], onWin, onMove }: BoardProps) {
  const n = d === 2 ? 4 : 3; const r = P.rng(seed);
  const pick = useMemo(() => {
    const ok = (w: string) => /^[a-z]+$/i.test(w) && (d === 0 ? w.length >= 3 && w.length <= 5 : d === 1 ? w.length >= 6 && w.length <= 8 : w.length >= 6 && w.length <= 15);
    const fromUnit = items.filter(it => ok(it.w)); const pool = fromUnit.length ? fromUnit : FALLBACK_WORDS.filter(ok).map(w => ({ w, p: '' }));
    return (pool.length ? pool : FALLBACK_WORDS.map(w => ({ w, p: '' })))[P.ri(r, pool.length || FALLBACK_WORDS.length)]!;
  }, [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = useMemo(() => P.makeSlide(pick.w, n, [40, 90, 160][d]!, P.rng(seed + 7)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [t, setT] = useState(start.tiles); const [moves, setMoves] = useState(0); const [glow, setGlow] = useState(-1); const once = useOnce();
  const tap = (i: number) => { const o = P.slideTap(t, n, i); if (!o) { sfx.bad(); return; } setT(o); setMoves(m => m + 1); setGlow(-1); sfx.tick(); onMove?.(); if (P.slideSolved(o, start.target)) once(() => { say(pick.w); onWin(moves + 1 <= [25, 60, 150][d]! ? 3 : moves + 1 <= [60, 140, 320][d]! ? 2 : 1, `${pick.w.toUpperCase()} in ${moves + 1} moves`); }); };
  useHint(hint, () => { const k = t.findIndex((v, i) => v !== start.target[i] && start.target[i] !== ''); if (k >= 0) setGlow(start.target[k] ? t.findIndex((v, j) => v === start.target[k] && t[j] !== start.target[j]) : -1); });
  return <div className="pd-wrap">
    <div className="pd-target">{pick.p ? <span className="pd-tpic"><VocabularyEmoji word={pick.w} p={pick.p} /></span> : null}<span>Make: </span>{start.target.slice(0, -1).map((c, i) => <b key={i} className={c === '⭐' ? 'pd-star' : ''}>{c}</b>)}<button className="u-btn pd-mini" onClick={() => say(pick.w)} aria-label="Hear the word">🔊</button></div>
    <p className="pd-stat">Moves: <b>{moves}</b></p>
    <div className="pd-grid pd-slide" style={{ '--n': n }}>{t.map((v, i) => <button key={i} className={'pd-cell pd-tile' + (v === '' ? ' blank' : '') + (v && v === start.target[i] ? ' home' : '') + (glow === i ? ' pd-glow' : '')} onClick={() => tap(i)} aria-label={v || 'empty'}>{v}</button>)}</div></div>;
}

/* =================== 🍬 Candy Pop =================== */
const CANDY = ['🍓', '🍋', '🫐', '🍏', '🍇'];
export function PopBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const [cols, rows, k] = [[8, 6, 3], [10, 8, 4], [12, 9, 5]][d]!;
  const [g, setG] = useState(() => P.makePop(cols, rows, k, P.rng(seed))); const [score, setScore] = useState(0); const [hl, setHl] = useState<Set<string>>(new Set()); const [pop, setPop] = useState<{ t: string; x: number; y: number; id: number } | null>(null); const once = useOnce();
  const tap = (c: number, rIdx: number) => {
    const grp = P.popGroup(g, c, rIdx); if (grp.length < 2) { sfx.bad(); return; }
    const g2 = P.popRemove(g, grp); const pts = P.popScore(grp.length); setG(g2); setScore(s => s + pts); setHl(new Set()); sfx.pop(); onMove?.();
    setPop({ t: '+' + pts, x: c, y: rIdx, id: Math.random() });
    if (!P.popHasMove(g2)) { const left = P.popLeft(g2); once(() => onWin(left === 0 ? 3 : left <= 5 ? 2 : 1, left === 0 ? `All clear! ${score + pts} points` : `${left} candies left · ${score + pts} points`)); }
  };
  useHint(hint, () => { let best: [number, number][] = []; g.forEach((col, a) => col.forEach((v, b) => { if (v >= 0) { const gr = P.popGroup(g, a, b); if (gr.length > best.length) best = gr; } })); setHl(new Set(best.map(([a, b]) => a + ',' + b))); });
  return <div className="pd-wrap"><p className="pd-stat">🍬 Score: <b>{score}</b> · Left: <b>{P.popLeft(g)}</b></p>
    <div className="pd-grid pd-pop" style={{ '--n': cols, '--rows': rows, aspectRatio: `${cols} / ${rows}` }}>
      {[...Array(rows).keys()].reverse().map(rIdx => g.map((col, c) => { const v = col[rIdx]!; return <button key={c + ',' + rIdx} className={'pd-cell pd-candy' + (v < 0 ? ' gone' : '') + (hl.has(c + ',' + rIdx) ? ' pd-glow' : '')} onClick={() => v >= 0 && tap(c, rIdx)} aria-label={v < 0 ? 'empty' : 'candy'} style={{ '--k': v }}>{v >= 0 ? CANDY[v] : ''}</button>; }))}
      {pop && <span key={pop.id} className="pd-float" style={{ left: `${(pop.x + 0.5) / cols * 100}%`, top: `${(rows - pop.y - 0.5) / rows * 100}%` }}>{pop.t}</span>}
    </div></div>;
}

/* =================== 🥷 Ninja Mines =================== */
export function MinesBoard({ d, seed, hint, onWin, onMove, onLose }: BoardProps) {
  const [w, mines] = [[8, 8], [10, 15], [12, 26]][d]!; const h = w;
  const [m, setM] = useState<P.Mines | null>(null); const [open, setOpen] = useState<boolean[]>(() => new Array(w * h).fill(false)); const [flag, setFlag] = useState<boolean[]>(() => new Array(w * h).fill(false));
  const [flagMode, setFlagMode] = useState(false); const [boom, setBoom] = useState(-1); const [glow, setGlow] = useState(-1); const once = useOnce(); const press = useRef<any>(null); const longDone = useRef(false);
  const toggleFlag = (i: number) => { if (open[i] || boom >= 0) return; setFlag(f => { const c = f.slice(); c[i] = !c[i]; return c; }); sfx.flip(); };
  const dig = (i: number) => {
    if (boom >= 0 || flag[i] || open[i]) return; let mm = m; if (!mm) { mm = P.makeMines(w, h, mines, i, P.rng(seed)); setM(mm); }
    onMove?.(); setGlow(-1);
    if (mm.mine[i]) { setBoom(i); sfx.boom(); onLose?.('💥 Boom! The ninja stepped on a trap. ワナをふんじゃった！'); return; }
    const o = P.minesOpen(mm, open, i); setOpen(o); sfx.tick(); if (P.minesWon(mm, o)) once(() => onWin(3, `${mines} traps found`));
  };
  const tap = (i: number) => { if (longDone.current) { longDone.current = false; return; } flagMode ? toggleFlag(i) : dig(i); };
  useHint(hint, () => { if (!m) { setGlow(((h / 2) | 0) * w + ((w / 2) | 0)); return; } const near = open.map((v, i) => !v && !m.mine[i] && !flag[i] && [-1, 1, -w, w].some(k => open[i + k])); const k = near.findIndex(Boolean); setGlow(k >= 0 ? k : m.mine.findIndex((v, i) => !v && !open[i])); });
  const flags = flag.filter(Boolean).length; const NUMC = ['', '#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#b45309', '#0891b2', '#111', '#555'];
  return <div className="pd-wrap"><div className="pd-stat">🚩 {flags} / {mines} <button className={'u-btn pd-mini' + (flagMode ? ' u-main' : '')} onClick={() => setFlagMode(v => !v)} aria-pressed={flagMode}>{flagMode ? '🚩 Flag mode ON' : '⛏️ Dig mode'}</button><span className="u-small">long-press = flag</span></div>
    <div className={'pd-grid pd-mines' + (boom >= 0 ? ' lost' : '')} style={{ '--n': w }} onContextMenu={e => e.preventDefault()}>
      {open.map((v, i) => { const showMine = boom >= 0 && m?.mine[i]; return <button key={i} className={'pd-cell pd-mine' + (v ? ' open' : '') + (glow === i ? ' pd-glow' : '') + (i === boom ? ' boom' : '')}
        onClick={() => tap(i)} onContextMenu={e => { e.preventDefault(); toggleFlag(i); }}
        onPointerDown={() => { clearTimeout(press.current); press.current = setTimeout(() => { longDone.current = true; toggleFlag(i); try { navigator.vibrate?.(30); } catch { /* ignore */ } }, 450); }}
        onPointerUp={() => clearTimeout(press.current)} onPointerLeave={() => clearTimeout(press.current)}
        style={v && m ? { color: NUMC[m.num[i]] } : undefined} aria-label={v ? String(m?.num[i] || 'empty') : flag[i] ? 'flag' : 'hidden'}>
        {showMine ? '💣' : v ? (m && m.num[i] ? m.num[i] : '') : flag[i] ? '🚩' : ''}</button>; })}
    </div></div>;
}

/* =================== 🎨 Paint Flood =================== */
export function FloodBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const [n, k, slack] = [[8, 4, 4], [11, 5, 3], [14, 6, 2]][d]!;
  const start = useMemo(() => P.makeFlood(n, k, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const par = useMemo(() => P.floodPar(start, n, k), [start]); const limit = par + slack; // eslint-disable-line react-hooks/exhaustive-deps
  const [g, setG] = useState(start); const [moves, setMoves] = useState(0); const [glow, setGlow] = useState(-1); const once = useOnce();
  const pick = (c: number) => { say(PAINT[c]!.w); if (c === g[0]) return; const g2 = P.floodFill(g, n, c); setG(g2); setMoves(m => m + 1); setGlow(-1); sfx.splash?.(); onMove?.(); if (P.floodDone(g2)) once(() => onWin(moves + 1 <= par ? 3 : moves + 1 <= limit ? 2 : 1, `${moves + 1} moves (limit ${limit})`)); };
  useHint(hint, () => setGlow(P.floodBest(g, n, k)));
  const reg = P.floodRegion(g, n);
  return <div className="pd-wrap"><p className="pd-stat">🎨 Moves: <b className={moves > limit ? 'pd-red' : ''}>{moves}</b> / {limit} <span className="u-small">(start in the top-left corner)</span></p>
    <div className="pd-grid pd-flood" style={{ '--n': n }}>{g.map((v, i) => <span key={i} className={'pd-paint' + (reg.has(i) ? ' mine' : '')} style={{ background: PAINT[v]!.c }} />)}</div>
    <div className="pd-palette">{PAINT.slice(0, k).map((p, c) => <button key={p.w} className={'pd-pbtn' + (glow === c ? ' pd-glow' : '')} style={{ '--pc': p.c }} onClick={() => pick(c)}><i />{p.w}</button>)}</div></div>;
}

/* =================== 🧶 Yarn Untangle =================== */
export function UntangleBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const n = [7, 11, 16][d]!;
  const start = useMemo(() => P.makeTangle(n, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [pts, setPts] = useState(start.pts); const [drag, setDrag] = useState(-1); const [glow, setGlow] = useState(-1); const [moves, setMoves] = useState(0); const svg = useRef<SVGSVGElement>(null); const once = useOnce();
  const bad = P.crossings(pts, start.edges);
  const at = (e: any) => { const r = svg.current!.getBoundingClientRect(); return { x: Math.max(0.03, Math.min(0.97, (e.clientX - r.left) / r.width)), y: Math.max(0.03, Math.min(0.97, (e.clientY - r.top) / r.height)) }; };
  const up = () => { if (drag < 0) return; setDrag(-1); setMoves(m => m + 1); onMove?.(); sfx.tick(); if (P.crossings(pts, start.edges).size === 0) once(() => { sfx.win(); onWin(moves + 1 <= n ? 3 : moves + 1 <= n * 2 ? 2 : 1, `${moves + 1} moves`); }); };
  useHint(hint, () => { const cnt = new Array(n).fill(0); start.edges.forEach(([a, b], i) => { if (bad.has(i)) { cnt[a]++; cnt[b]++; } }); setGlow(cnt.indexOf(Math.max(...cnt))); });
  return <div className="pd-wrap"><p className="pd-stat">🧶 Crossings: <b>{bad.size}</b> · Moves: <b>{moves}</b></p>
    <svg ref={svg} className="pd-yarn" viewBox="0 0 100 100" onPointerMove={e => { if (drag < 0) return; const p = at(e); setPts(ps => ps.map((q, i) => (i === drag ? p : q))); }} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
      {start.edges.map(([a, b], i) => <line key={i} x1={pts[a]!.x * 100} y1={pts[a]!.y * 100} x2={pts[b]!.x * 100} y2={pts[b]!.y * 100} className={bad.has(i) ? 'x' : 'ok'} />)}
      {pts.map((p, i) => <g key={i} onPointerDown={e => { (e.target as any).setPointerCapture?.(e.pointerId); setDrag(i); setGlow(-1); }} style={{ cursor: 'grab' }}>
        <circle cx={p.x * 100} cy={p.y * 100} r={d === 2 ? 3.6 : 4.3} className={'knot' + (glow === i ? ' glow' : '') + (drag === i ? ' held' : '')} />
        <circle cx={p.x * 100 - 1} cy={p.y * 100 - 1.2} r={1.1} className="shine" pointerEvents="none" /></g>)}
    </svg></div>;
}

/* =================== ⚡ Power Town =================== */
export function NetBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const n = [4, 6, 8][d]!;
  const start = useMemo(() => P.makeNet(n, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [turns, setTurns] = useState<number[]>(() => new Array(n * n).fill(0)); const [moves, setMoves] = useState(0); const [glow, setGlow] = useState(-1); const once = useOnce();
  const cur = start.tiles.map((m, i) => { let t = m; for (let k = 0; k < (turns[i]! % 4); k++) t = P.rot(t); return t; });
  const lit = P.netLit(n, cur, start.src);
  const turn = (i: number) => { const tt = turns.slice(); tt[i]!++; setTurns(tt); setMoves(m => m + 1); setGlow(-1); sfx.flip(); onMove?.(); const c2 = start.tiles.map((m, j) => { let t = m; for (let k = 0; k < (tt[j]! % 4); k++) t = P.rot(t); return t; }); if (P.netWon(n, c2)) once(() => { sfx.win(); onWin(moves + 1 <= n * n ? 3 : moves + 1 <= n * n * 2 ? 2 : 1, `${moves + 1} turns`); }); };
  useHint(hint, () => { const k = cur.findIndex((m, i) => m !== start.sol[i]); setGlow(k); });
  const deg = (m: number) => [1, 2, 4, 8].filter(b => m & b).length;
  return <div className="pd-wrap"><p className="pd-stat">⚡ Houses with power: <b>{start.sol.filter((m, i) => deg(m) === 1 && i !== start.src && lit.has(i)).length}</b> / {start.sol.filter((m, i) => deg(m) === 1 && i !== start.src).length}</p>
    <div className="pd-grid pd-net" style={{ '--n': n }}>{start.tiles.map((m, i) => { const on = lit.has(i); const leaf = deg(m) === 1 && i !== start.src; return <button key={i} className={'pd-cell pd-wire' + (on ? ' on' : '') + (glow === i ? ' pd-glow' : '')} onClick={() => turn(i)} aria-label="turn tile">
      <svg viewBox="0 0 40 40" style={{ transform: `rotate(${turns[i]! * 90}deg)` }}>
        {m & 1 ? <line x1="20" y1="20" x2="20" y2="0" /> : null}{m & 2 ? <line x1="20" y1="20" x2="40" y2="20" /> : null}{m & 4 ? <line x1="20" y1="20" x2="20" y2="40" /> : null}{m & 8 ? <line x1="20" y1="20" x2="0" y2="20" /> : null}
        <circle cx="20" cy="20" r={i === start.src ? 9 : leaf ? 7 : 3.5} />
      </svg>{i === start.src ? <span className="pd-wicon">⚡</span> : leaf ? <span className="pd-wicon">{on ? '🏠' : '🏚️'}</span> : null}</button>; })}</div></div>;
}

/* =================== 🪵 Peg Jump =================== */
export function PegBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const choices = d === 0 ? ['cross', 'plus'] : d === 1 ? ['fire', 'pyramid'] : ['full']; const bd = P.PEG_BOARDS.find(b => b.id === choices[seed % choices.length])!;
  const [hist, setHist] = useState<P.Pegs[]>(() => [P.pegsFrom(bd.rows)]); const b = hist[hist.length - 1]!; const [sel, setSel] = useState(-1); const [glow, setGlow] = useState<[number, number] | null>(null); const [msg, setMsg] = useState(''); const once = useOnce(); const undos = useRef(0);
  const targets = sel >= 0 ? P.pegMovesFrom(b, sel) : [];
  const tap = (i: number) => {
    if (b[i] === 1) { setSel(i === sel ? -1 : i); sfx.tick(); return; }
    if (sel >= 0 && b[i] === 0) { const o = P.pegJump(b, sel, i); if (!o) { sfx.bad(); return; } setHist(h => [...h, o]); setSel(P.pegMovesFrom(o, i).length ? i : -1); setGlow(null); setMsg(''); sfx.pop(); onMove?.();
      if (P.pegCount(o) === 1) once(() => onWin(undos.current === 0 ? 3 : undos.current <= 3 ? 2 : 1, `${bd.name}: one peg left!`)); else if (!P.pegAnyMove(o)) setMsg(`No more jumps with ${P.pegCount(o)} pegs. Undo and try another way! もどして、べつの道をさがそう。`); }
  };
  useHint(hint, () => { const h = P.pegHint(b, d === 2 ? 150000 : 80000); if (h) { setGlow(h); setSel(h[0]); setMsg(''); } else setMsg('This board cannot finish with one peg any more. Tap ↩️ Undo! ↩️でもどろう。'); });
  return <div className="pd-wrap"><div className="pd-stat">🪵 {bd.name} · Pegs: <b>{P.pegCount(b)}</b> <button className="u-btn pd-mini" disabled={hist.length < 2} onClick={() => { undos.current++; setHist(h => h.slice(0, -1)); setSel(-1); setMsg(''); sfx.whoosh(); }}>↩️ Undo</button></div>
    <div className="pd-grid pd-pegs" style={{ '--n': 7 }}>{b.map((v, i) => v < 0 ? <span key={i} /> : <button key={i} className={'pd-cell pd-hole' + (v === 1 ? ' peg' : '') + (sel === i ? ' sel' : '') + (targets.includes(i) ? ' to' : '') + (glow && (glow[0] === i || glow[1] === i) ? ' pd-glow' : '')} onClick={() => tap(i)} aria-label={v ? 'peg' : 'hole'} />)}</div>
    {msg && <p className="pd-note">{msg}</p>}</div>;
}

/* =================== 🔮 Color Code =================== */
export function CodeBoard({ d, seed, hint, onWin, onMove, onLose }: BoardProps) {
  const [slots, k, rep, rows] = [[3, 4, false, 8], [4, 6, false, 10], [5, 7, true, 12]][d]!;
  const code = useMemo(() => P.makeCode(slots, k, rep, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [past, setPast] = useState<{ g: number[]; s: [number, number] }[]>([]); const [cur, setCur] = useState<(number | null)[]>(() => new Array(slots).fill(null)); const [known, setKnown] = useState<number[]>([]); const [over, setOver] = useState(false); const once = useOnce();
  const put = (c: number) => { const i = cur.findIndex((v, j) => v == null && !known.includes(j)); if (i < 0) return; say(PAINT[c]!.w); const o = cur.slice(); o[i] = c; setCur(o); sfx.tick(); };
  const check = () => {
    if (cur.some(v => v == null) || over) return; const g = cur as number[]; const s = P.codeScore(code, g); const np = [...past, { g, s }]; setPast(np); onMove?.();
    if (s[0] === slots) { sfx.win(); once(() => onWin(np.length <= rows / 2 ? 3 : np.length <= rows * 0.75 ? 2 : 1, `cracked in ${np.length} tries`)); setOver(true); return; }
    sfx.flip(); if (np.length >= rows) { setOver(true); onLose?.('🔒 Out of tries! The code was: ' + code.map(c => PAINT[c]!.w).join(', ')); return; }
    setCur(cur.map((v, i) => (known.includes(i) ? code[i]! : null)));
  };
  useHint(hint, () => { const i = [...Array(slots).keys()].find(j => !known.includes(j)); if (i == null) return; setKnown(kn => [...kn, i]); setCur(c => { const o = c.slice(); o[i] = code[i]!; return o; }); say(PAINT[code[i]!]!.w); });
  const Dot = ({ c, onClick, lock }: { c: number | null; onClick?: () => void; lock?: boolean }) => <button className={'pd-dot' + (c == null ? ' empty' : '') + (lock ? ' lock' : '')} style={c == null ? undefined : { background: PAINT[c]!.c }} onClick={onClick} aria-label={c == null ? 'empty' : PAINT[c]!.w}>{lock ? '🔒' : ''}</button>;
  return <div className="pd-wrap"><p className="pd-stat">🔮 Find the secret {slots} colors · Tries: <b>{past.length}</b> / {rows}{rep ? ' · colors can repeat!' : ''}</p>
    <div className="pd-code">
      {past.map((p, r) => <div key={r} className="pd-crow"><span className="pd-cn">{r + 1}</span>{p.g.map((c, i) => <Dot key={i} c={c} />)}<span className="pd-pegsx">{[...Array(p.s[0])].map((_, i) => <i key={'b' + i} className="b" />)}{[...Array(p.s[1])].map((_, i) => <i key={'w' + i} className="w" />)}</span></div>)}
      {!over && <div className="pd-crow now"><span className="pd-cn">{past.length + 1}</span>{cur.map((c, i) => <Dot key={i} c={c} lock={known.includes(i)} onClick={() => { if (known.includes(i)) return; const o = cur.slice(); o[i] = null; setCur(o); }} />)}<button className="u-btn u-main pd-mini" disabled={cur.some(v => v == null)} onClick={check}>✔ Check</button></div>}
    </div>
    <p className="u-small pd-legend"><i className="b" /> right color, right place 　<i className="w" /> right color, wrong place　<span lang="ja">●=場所も色も正解　○=色だけ正解</span></p>
    {!over && <div className="pd-palette">{PAINT.slice(0, k).map((p, c) => <button key={p.w} className="pd-pbtn" style={{ '--pc': p.c }} onClick={() => put(c)}><i />{p.w}</button>)}</div>}</div>;
}

/* =================== 🖼️ Picture Logic =================== */
export function PictureBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const pics = P.PICTURES.filter(p => (d === 0 ? p.rows.length === 5 : p.rows.length === 10)); const pic = (d === 2 ? pics.slice(3) : d === 1 ? pics.slice(0, 3) : pics)[seed % (d === 0 ? pics.length : 3)]!;
  const n = pic.rows.length; const clues = useMemo(() => P.picClues(pic.rows), [pic]); const truth = pic.rows.join('').split('').map(c => c === '#');
  const [cell, setCell] = useState<number[]>(() => new Array(n * n).fill(0)); const [mode, setMode] = useState<1 | 2>(1); const [done, setDone] = useState(false); const paint = useRef<number | null>(null); const once = useOnce(); const hints = useRef(0);
  const cref = useRef(cell); cref.current = cell;
  /* 👆 a tapped clue: its line lights up and the clue is explained (starts on the first column with 2+ numbers, to teach it) */
  const [foc, setFoc] = useState<{ k: 'row' | 'col'; i: number } | null>(() => { const x = clues.cols.findIndex(c => c.length > 1); if (x >= 0) return { k: 'col', i: x }; const y = clues.rows.findIndex(c => c.length > 1); return y >= 0 ? { k: 'row', i: y } : null; });
  const fx = foc ? explainClue(foc.k === 'row' ? clues.rows[foc.i]! : clues.cols[foc.i]!, foc.k, n) : null;
  const inFoc = (i: number) => !!foc && (foc.k === 'row' ? ((i / n) | 0) === foc.i : i % n === foc.i);
  const apply = (i: number, v: number) => {
    const c = cref.current; if (c[i] === v || done) return; const o = c.slice(); o[i] = v; cref.current = o; setCell(o);
    if (P.picWon(o.map(x => x === 1), n, n, clues)) { setDone(true); once(() => { say(pic.word); sfx.win(); onWin(hints.current ? Math.max(1, 3 - hints.current) : 3, `It's a ${pic.word}! ${pic.emoji}`); }); }
  };
  const down = (i: number) => { if (done) return; const v = cell[i] === mode ? 0 : mode; paint.current = v; apply(i, v); sfx.tick(); onMove?.(); };
  const move = (e: any) => { if (paint.current == null) return; const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null; const i = el?.dataset?.pi; if (i != null) apply(+i, paint.current); };
  useEffect(() => { const u = () => { paint.current = null; }; window.addEventListener('pointerup', u); return () => window.removeEventListener('pointerup', u); }, []);
  useHint(hint, () => { hints.current++; const k = truth.findIndex((t, i) => (t ? cell[i] !== 1 : cell[i] === 1)); if (k >= 0) apply(k, truth[k] ? 1 : 2); });
  const rowOk = (y: number) => P.runs(cell.slice(y * n, y * n + n).map(x => x === 1)).join(',') === clues.rows[y]!.join(','); const colOk = (x: number) => P.runs([...Array(n).keys()].map(y => cell[y * n + x] === 1)).join(',') === clues.cols[x]!.join(',');
  return <div className="pd-wrap"><div className="pd-stat">🖼️ What is it? <button className={'u-btn pd-mini' + (mode === 1 ? ' u-main' : '')} onClick={() => setMode(1)}>■ Fill</button><button className={'u-btn pd-mini' + (mode === 2 ? ' u-main' : '')} onClick={() => setMode(2)}>✖ Mark empty</button></div>
    <div className={'pd-nono' + (done ? ' done' : '')} style={{ '--n': n }}>
      <span className="pd-corner">{done ? pic.emoji : '❓'}</span>
      <div className="pd-colclues" aria-label="Column clues, read top to bottom">{clues.cols.map((c, x) => <button type="button" key={x} className={'pd-clu' + (colOk(x) ? ' ok' : '') + (foc?.k === 'col' && foc.i === x ? ' on' : '')} onClick={() => setFoc({ k: 'col', i: x })} aria-label={'Column ' + (x + 1) + ': ' + c.join(' then ')}>{c.map((v, j) => <b key={j}>{v}</b>)}</button>)}</div>
      <div className="pd-rowclues" aria-label="Row clues, read left to right">{clues.rows.map((c, y) => <button type="button" key={y} className={'pd-clu' + (rowOk(y) ? ' ok' : '') + (foc?.k === 'row' && foc.i === y ? ' on' : '')} onClick={() => setFoc({ k: 'row', i: y })} aria-label={'Row ' + (y + 1) + ': ' + c.join(' then ')}>{c.map((v, j) => <b key={j}>{v}</b>)}</button>)}</div>
      <div className="pd-grid pd-pic" style={{ '--n': n }} onPointerMove={move}>{cell.map((v, i) => <span key={i} data-pi={i} className={'pd-px' + (v === 1 ? ' f' : v === 2 ? ' x' : '') + (inFoc(i) ? ' hl' : '') + ((i % n) % 5 === 4 && i % n !== n - 1 ? ' vr' : '') + (((i / n) | 0) % 5 === 4 && ((i / n) | 0) !== n - 1 ? ' hr' : '')} onPointerDown={e => { e.preventDefault(); down(i); }} />)}</div>
    </div>
    {!done && <div className="pd-clue" role="status" aria-live="polite">{fx
      ? <><span className="pd-cluepic" aria-hidden>{fx.pic}</span><p><b>{foc!.k === 'row' ? `Row ${foc!.i + 1}` : `Column ${foc!.i + 1}`} {foc!.k === 'row' ? '→' : '↓'}</b> {fx.en}</p><p lang="ja">{fx.ja}</p><p className="u-small">👆 Tap any number to see what it means. 数字をタップすると意味が出るよ。</p></>
      : <p>👆 Tap any number to see what it means. 数字をタップすると意味が出るよ。</p>}</div>}
    {done && <p className="pd-reveal">{pic.emoji} It’s a <b>{pic.word}</b>! <span lang="ja">（{pic.ja}）</span> <button className="u-btn pd-mini" onClick={() => say(pic.word)}>🔊</button></p>}</div>;
}

/* =================== ⛺ Camp Tsukuba =================== */
export function TentsBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const n = [6, 8, 10][d]!;
  const p = useMemo(() => P.makeTents(n, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [c, setC] = useState<number[]>(() => new Array(n * n).fill(0)); const [glow, setGlow] = useState(-1); const once = useOnce(); const hints = useRef(0);
  const tent = c.map(v => v === 1); const touch = P.tentsTouching(n, tent);
  const tap = (i: number) => { if (p.tree[i]) { sfx.bad(); return; } const o = c.slice(); o[i] = (o[i]! + 1) % 3; setC(o); setGlow(-1); sfx.tick(); onMove?.(); if (P.tentsWon(p, o.map(v => v === 1))) once(() => { sfx.win(); onWin(Math.max(1, 3 - hints.current), `${p.sol.filter(Boolean).length} tents up`); }); };
  useHint(hint, () => { hints.current++; const k = p.sol.findIndex((v, i) => v && c[i] !== 1); const w = c.findIndex((v, i) => v === 1 && !p.sol[i]); setGlow(w >= 0 ? w : k); });
  const rc = (y: number) => tent.slice(y * n, y * n + n).filter(Boolean).length, cc = (x: number) => [...Array(n).keys()].filter(y => tent[y * n + x]).length;
  const cls = (have: number, want: number) => (have === want ? 'ok' : have > want ? 'over' : '');
  return <div className="pd-wrap"><p className="pd-stat">⛺ Put one tent next to each tree 🌳 · Tap: ⛺ → 🌱 → empty</p>
    <div className="pd-tents" style={{ '--n': n }}>
      <div className="pd-grid pd-camp" style={{ '--n': n }}>{c.map((v, i) => <button key={i} className={'pd-cell pd-grass' + (p.tree[i] ? ' tree' : '') + (touch.has(i) ? ' bad' : '') + (glow === i ? ' pd-glow' : '')} onClick={() => tap(i)} aria-label={p.tree[i] ? 'tree' : v === 1 ? 'tent' : v === 2 ? 'grass' : 'empty'}>{p.tree[i] ? '🌳' : v === 1 ? '⛺' : v === 2 ? <small>🌱</small> : ''}</button>)}</div>
      <div className="pd-rclue">{p.rowN.map((w, y) => <span key={y} className={cls(rc(y), w)}>{w}</span>)}</div>
      <div className="pd-cclue">{p.colN.map((w, x) => <span key={x} className={cls(cc(x), w)}>{w}</span>)}</div>
    </div></div>;
}

/* =================== 💡 Lantern House =================== */
export function AkariBoard({ d, seed, hint, onWin, onMove }: BoardProps) {
  const n = [6, 7, 9][d]!;
  const p = useMemo(() => P.makeAkari(n, P.rng(seed)), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [c, setC] = useState<number[]>(() => new Array(n * n).fill(0)); const [glow, setGlow] = useState(-1); const once = useOnce(); const hints = useRef(0);
  const bulb = c.map(v => v === 1); const { lit, clash } = P.akariLit(n, p.wall, bulb);
  const tap = (i: number) => { if (p.wall[i] !== -1) return; const o = c.slice(); o[i] = (o[i]! + 1) % 3; setC(o); setGlow(-1); sfx.tick(); onMove?.(); if (P.akariWon(p, o.map(v => v === 1))) once(() => { sfx.win(); onWin(Math.max(1, 3 - hints.current), 'every room is bright'); }); };
  useHint(hint, () => { hints.current++; const w = c.findIndex((v, i) => v === 1 && !p.sol[i]); setGlow(w >= 0 ? w : p.sol.findIndex((v, i) => v && c[i] !== 1)); });
  const around = (i: number) => { const x = i % n, y = (i / n) | 0; return [[0, -1], [1, 0], [0, 1], [-1, 0]].filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < n && b < n && bulb[b * n + a]; }).length; };
  return <div className="pd-wrap"><p className="pd-stat">💡 Light every room. Lanterns must not see each other. Tap: 🏮 → · → empty</p>
    <div className="pd-grid pd-akari" style={{ '--n': n }}>{p.wall.map((w, i) => w !== -1
      ? <span key={i} className={'pd-wall' + (w > 0 ? (around(i) === w ? ' ok' : around(i) > w ? ' over' : '') : '')}>{w >= 0 ? w : ''}</span>
      : <button key={i} className={'pd-cell pd-room' + (lit[i] ? ' lit' : '') + (clash.has(i) ? ' bad' : '') + (glow === i ? ' pd-glow' : '')} onClick={() => tap(i)} aria-label={c[i] === 1 ? 'lantern' : 'room'}>{c[i] === 1 ? '🏮' : c[i] === 2 ? '·' : ''}</button>)}</div></div>;
}
