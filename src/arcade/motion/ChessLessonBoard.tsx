// @ts-nocheck -- DOM-driven board (refs + styles); checked by theatre.test.tsx and in Chromium (motion checks)
/* 🎭 The Lesson Theatre board: the Blunder Radar board (same frame, squares, colours, themes and drawn pieces) with an
   animation layer on top.
   - React draws the squares, the pieces (one element per piece for the whole lesson) and every overlay ONCE;
   - each tick of the lesson clock calls apply(frame), which only sets transform / opacity on those elements.
   No React re-render happens while pieces glide, so a phone keeps 60 fps and nothing can get out of sync.
   - layers: squares (tap targets, hint rings, legal-move dots) · fx under the pieces (highlights, last move, check,
     the focus dimmer) · 🔍 discovery glows (soft halos and square glows, Guided Discovery) · pieces · top (arrows,
     threat rings, marks, checkmate badge) · static extras from the player (hints, Danger Vision, X-ray) drawn by React.
   - a glowing PIECE also gets a luminous outline on the piece itself (data-glow, set by the painter on the piece that
     stands on that square). Glows never take pointer events: the square buttons underneath stay the tap targets. */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { sqName } from '../games/chess';
import { Piece, PieceDefs } from '../games/RadarPieces';
import { THEMES, HI_HEX, readTheme } from '../games/RadarBoard';
import { GD_HEX } from './guidedDiscovery';
import type { MotionPlayer } from './motionEngine';
import type { Frame, Overlay } from './lessonScript';

let uidN = 0;
const NAMES: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
/** glow: Guided Discovery clues — kind piece (halo + outline on the piece) or square; state on (pulsing) · found (green, kept) · miss (a soft grey answer to a wrong tap) */
export type Glow = { sq: number; kind: 'piece' | 'square'; c: string; state: 'on' | 'found' | 'miss' };
export type Extra = { hi?: Record<number, string[]>; arrows?: { from: number; to: number; color: string; dash?: boolean; anim?: boolean }[]; marks?: Record<number, string>; ghost?: number[]; glow?: Glow[] };
type Props = { player: MotionPlayer; board?: number; flip?: boolean; onTap?: (s: number) => void; sel?: number | null; dots?: number[]; extra?: Extra; label?: string; annotations?: boolean; small?: boolean; title?: string };

const PAL: Record<string, string> = { ...HI_HEX, ...GD_HEX };
const col = (c: string) => PAL[c] || c;
export function LessonBoard({ player, board = 0, flip = false, onTap, sel = null, dots = [], extra = {}, label = 'Lesson board', annotations = true, small = false, title }: Props) {
  const uid = useMemo(() => 'lt' + ++uidN, []);
  const T = THEMES[readTheme()] || THEMES.gold;
  const root = useRef<HTMLDivElement | null>(null);
  const glowKey = (extra.glow || []).map(g => `${g.sq}${g.kind[0]}${g.state}${g.c}`).join(',');
  const C = player.C;
  const pcs = useMemo(() => C.pieces.filter(p => p.board === board), [C, board]);
  const ovs = useMemo(() => C.overlays.filter(o => o.board === board), [C, board]);
  const xy = (s: number) => { const f = s & 7, r = s >> 3; return flip ? { x: 7 - f, y: r } : { x: f, y: 7 - r }; };
  const order: number[] = []; for (let ri = 0; ri < 8; ri++) for (let fi = 0; fi < 8; fi++) { const r = flip ? ri : 7 - ri, f = flip ? 7 - fi : fi; order.push(r * 8 + f); }

  /* the per-frame painter */
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const pieceEl = new Map<string, HTMLElement>(); el.querySelectorAll<HTMLElement>('[data-pc]').forEach(n => pieceEl.set(n.dataset.pc!, n));
    const ovEl = new Map<number, Element[]>(); el.querySelectorAll<Element>('[data-ov]').forEach(n => { const k = +n.getAttribute('data-ov')!; (ovEl.get(k) || ovEl.set(k, []).get(k)!).push(n); });
    const ghostSet = new Set(extra.ghost || []);
    const glowPc = new Map<number, { c: string; state: string }>(); (extra.glow || []).forEach(g => { if (g.kind === 'piece') glowPc.set(g.sq, { c: col(g.c), state: g.state }); });
    const draw = new Map<Element, SVGLineElement>(); el.querySelectorAll<SVGLineElement>('line[data-draw]').forEach(l => { l.dataset.m = l.getAttribute('marker-end') || ''; if (l.parentElement) draw.set(l.parentElement, l); });
    const sqEl = new Map<number, HTMLElement>(); el.querySelectorAll<HTMLElement>('[data-sq]').forEach(n => { const s = n.dataset.sq!; sqEl.set((s.charCodeAt(1) - 49) * 8 + s.charCodeAt(0) - 97, n); });
    let lastLabel = -1;
    const apply = (fr: Frame) => {
      const seen = new Set<string>();
      for (const p of fr.boards[board] || []) {
        const n = pieceEl.get(p.id); if (!n) continue; seen.add(p.id);
        const x = (flip ? 7 - p.f : p.f) + p.dx, y = flip ? p.r : 7 - p.r;
        const sq = Math.round(p.r) * 8 + Math.round(p.f); const o = p.o * (ghostSet.has(sq) && p.o > 0.99 ? 0.3 : 1);
        n.style.transform = `translate(${(x * 100).toFixed(2)}%, ${(y * 100).toFixed(2)}%)${p.s !== 1 ? ` scale(${p.s.toFixed(3)})` : ''}`;
        n.style.opacity = o.toFixed(3); n.style.visibility = o > 0.01 ? 'visible' : 'hidden'; n.style.zIndex = String(p.z);
        const gw = Math.abs(p.f - Math.round(p.f)) < 1e-6 && Math.abs(p.r - Math.round(p.r)) < 1e-6 ? glowPc.get(sq) : undefined;
        if (gw) { if (n.dataset.glow !== gw.state) n.dataset.glow = gw.state; n.style.setProperty('--gc', gw.c); } else if (n.dataset.glow) { delete n.dataset.glow; }
        if (n.dataset.l !== p.letter) { n.dataset.l = p.letter; n.querySelectorAll<HTMLElement>('[data-g]').forEach(g => { g.style.display = g.dataset.g === p.letter ? 'block' : 'none'; }); n.setAttribute('aria-label', `${p.letter === p.letter.toUpperCase() ? 'white' : 'black'} ${p.letter.toLowerCase()}`); }
      }
      pieceEl.forEach((n, id) => { if (!seen.has(id)) { n.style.visibility = 'hidden'; n.style.opacity = '0'; } });
      for (const o of ovs) {
        const v = fr.ov[o.id] || 0;
        for (const n of ovEl.get(o.id) || []) {
          const el = n as HTMLElement; const line = draw.get(n);
          if (line) { /* a solid arrow draws itself from its start square; the head appears as the line arrives */
            const grow = o.t0 <= fr.t && fr.t < o.tEnd ? v : 1; el.style.opacity = (o.t0 <= fr.t && fr.t < o.tEnd ? Math.min(1, v * 4) : v).toFixed(3);
            line.style.strokeDashoffset = (1 - grow).toFixed(3); if (grow > 0.92) line.setAttribute('marker-end', line.dataset.m!); else line.removeAttribute('marker-end');
          } else el.style.opacity = v.toFixed(3);
          el.style.visibility = v > 0.01 ? 'visible' : 'hidden';
        }
      }
      /* screen readers: each square names the piece standing on it once the board is at rest */
      if (fr.t !== lastLabel) { lastLabel = fr.t; const rest = (fr.boards[board] || []).every(p => Math.abs(p.f - Math.round(p.f)) < 1e-6 && Math.abs(p.r - Math.round(p.r)) < 1e-6);
        if (rest) { const at: Record<number, string> = {}; for (const p of fr.boards[board] || []) if (p.o > 0.5) at[Math.round(p.r) * 8 + Math.round(p.f)] = p.letter;
          sqEl.forEach((n, sqi) => { const L = at[sqi]; const lab = L ? `${n.dataset.sq} ${L === L.toUpperCase() ? 'white' : 'black'} ${NAMES[L.toLowerCase()]}` : n.dataset.sq!; if (n.getAttribute('aria-label') !== lab) n.setAttribute('aria-label', lab); }); } }
    };
    return player.onFrame(apply);
  }, [player, board, flip, pcs, ovs, extra.ghost, glowKey]); // eslint-disable-line react-hooks/exhaustive-deps -- glowKey stands for extra.glow

  const sqRect = (s: number, inset = 0) => { const p = xy(s); return { x: p.x + inset, y: p.y + inset, width: 1 - 2 * inset, height: 1 - 2 * inset }; };
  const under = ovs.filter(o => o.kind === 'hi' || o.kind === 'last' || o.kind === 'check' || o.kind === 'focus' || o.kind === 'mate');
  const over = ovs.filter(o => o.kind === 'arrow' || o.kind === 'ring' || o.kind === 'mark' || o.kind === 'mate');
  const arrowLine = (from: number, to: number, c: string, dash: boolean | undefined, key: any, attrs: any = {}) => {
    const A = xy(from), B = xy(to); const ax = A.x + 0.5, ay = A.y + 0.5, bx = B.x + 0.5, by = B.y + 0.5; const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    return <line key={key} x1={ax} y1={ay} x2={bx - dx / L * 0.32} y2={by - dy / L * 0.32} stroke={col(c)} strokeWidth={small ? 0.17 : 0.14} strokeLinecap="round" strokeDasharray={dash ? '0.25 0.18' : undefined} opacity={0.9} markerEnd={`url(#${uid}-${c in PAL ? c : 'red'})`} {...attrs} />;
  };
  const drawUnder = (o: Overlay) => {
    const common = { 'data-ov': o.id, className: 'k-' + o.kind, style: { opacity: 0, visibility: 'hidden' } };
    if (o.kind === 'focus') { const holes = o.sq.map(s => { const p = xy(s); return `M${p.x},${p.y}h1v1h-1z`; }).join(''); return <path key={o.id} {...common} d={`M0,0H8V8H0Z${holes}`} fillRule="evenodd" fill="rgba(10,14,30,.55)" />; }
    if (o.kind === 'check' || o.kind === 'mate') return <g key={o.id} {...common}>{o.sq.map(s => { const p = xy(s); return <circle key={s} cx={p.x + 0.5} cy={p.y + 0.5} r={0.62} fill={`url(#${uid}-chk)`} />; })}</g>;
    const fill = o.kind === 'last' ? 'rgba(255,226,40,.42)' : col(o.c) + '66'; const stroke = o.kind === 'last' ? 'none' : col(o.c);
    return <g key={o.id} {...common}>{o.sq.map(s => <rect key={s} {...sqRect(s, 0.035)} fill={fill} stroke={stroke} strokeWidth={0.07} rx={0.06} />)}</g>;
  };
  const drawOver = (o: Overlay) => {
    const common = { 'data-ov': o.id, className: 'k-' + o.kind, style: { opacity: 0, visibility: 'hidden' } };
    if (o.kind === 'arrow') return <g key={o.id} {...common}>{arrowLine(o.from!, o.to!, o.c, o.dash, 'a', o.dash ? {} : { pathLength: 1, strokeDasharray: '1 1', 'data-draw': '1' })}</g>;
    if (o.kind === 'ring') return <g key={o.id} {...common}>{o.sq.map(s => { const p = xy(s); return <circle key={s} cx={p.x + 0.5} cy={p.y + 0.5} r={0.44} fill="none" stroke={HI_HEX.red} strokeWidth={0.08} strokeDasharray="0.18 0.1" />; })}</g>;
    if (o.kind === 'mark') { const p = xy(o.sq[0]); return <text key={o.id} {...common} x={p.x + 0.82} y={p.y + 0.3} fontSize={0.36} textAnchor="middle" className="lt-mark">{o.icon}</text>; }
    if (o.kind === 'mate') { const p = xy(o.sq[0]); return <g key={'m' + o.id} {...common}><circle cx={p.x + 0.82} cy={p.y + 0.18} r={0.2} fill={HI_HEX.red} /><text x={p.x + 0.82} y={p.y + 0.27} fontSize={0.26} textAnchor="middle" fill="#fff" fontWeight="900">#</text></g>; }
    return null;
  };
  const ex = extra; const hiX = ex.hi || {};
  return (
    <div className={'rb-frame lt-frame' + (small ? ' small' : '') + (annotations ? '' : ' lt-noann')} style={{ ['--rb-l' as any]: T.l, ['--rb-d' as any]: T.d }} ref={root}>
      <PieceDefs />
      {!small && <div className="rb-ranks" aria-hidden="true">{(flip ? '12345678' : '87654321').split('').map(r => <span key={r}>{r}</span>)}</div>}
      <div className={'rb-board lt-board' + (small ? ' small' : '')} role="grid" aria-label={label}>
        {order.map(s => {
          const light = ((s & 7) + (s >> 3)) % 2 === 1; const cols = hiX[s] || [];
          const ring = cols.length ? cols.map((c, k) => `inset 0 0 0 ${small ? 2 + k * 2 : 4 + k * 4}px ${col(c)}`).join(',') : undefined; const fill = cols.length ? col(cols[0]) + '55' : undefined;
          return <button key={s} type="button" className={'rb-sq ' + (light ? 'l' : 'd') + (sel === s ? ' sel' : '')} style={{ boxShadow: ring, backgroundImage: fill ? `linear-gradient(${fill},${fill})` : undefined }}
            onClick={onTap ? () => onTap(s) : undefined} tabIndex={onTap ? 0 : -1} aria-label={sqName(s)} data-sq={sqName(s)}>
            {dots.includes(s) && <i className="rb-dot lt-dot" />}
            {ex.marks && ex.marks[s] && <span className="rb-mark" aria-hidden="true">{ex.marks[s]}</span>}
          </button>;
        })}
        <svg className="lt-fx" viewBox="0 0 8 8" aria-hidden="true">
          <defs><radialGradient id={`${uid}-chk`}><stop offset="0" stopColor="#ff2d2d" stopOpacity=".95" /><stop offset=".55" stopColor="#ff2d2d" stopOpacity=".55" /><stop offset="1" stopColor="#ff2d2d" stopOpacity="0" /></radialGradient></defs>
          {under.map(drawUnder)}
        </svg>
        {(ex.glow || []).length > 0 && <div className="gd-glows" aria-hidden="true">{(ex.glow || []).map(g => { const p = xy(g.sq); return <i key={`${g.sq}-${g.kind}`} className={`gd-g gd-${g.kind} gd-${g.state}`} data-glow-sq={sqName(g.sq)} style={{ left: `${p.x * 12.5}%`, top: `${p.y * 12.5}%`, ['--gc' as any]: col(g.c) }} />; })}</div>}
        <div className="lt-pieces" aria-hidden="true">
          {pcs.map(p => <div key={p.id} className="lt-pc" data-pc={p.id} data-l={p.letters[0]} role="img" aria-label={`${p.letters[0] === p.letters[0].toUpperCase() ? 'white' : 'black'} ${p.letters[0].toLowerCase()}`} style={{ visibility: 'hidden', opacity: 0 }}>
            {p.letters.map((l, i) => <span key={l} data-g={l} style={{ display: i === 0 ? 'block' : 'none' }}><Piece p={l} /></span>)}
          </div>)}
        </div>
        <svg className="lt-top" viewBox="0 0 8 8" aria-hidden="true">
          <defs>{Object.entries(PAL).map(([k, c]) => <marker key={k} id={`${uid}-${k}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={c} /></marker>)}</defs>
          {over.map(drawOver)}
          {(ex.arrows || []).map((a, k) => (a.anim ? <g key={'x' + k} className="gd-arrow">{arrowLine(a.from, a.to, a.color, a.dash, 'l')}</g> : arrowLine(a.from, a.to, a.color, a.dash, 'x' + k)))}
        </svg>
      </div>
      {!small && <div className="rb-files" aria-hidden="true">{(flip ? 'hgfedcba' : 'abcdefgh').split('').map(f => <span key={f}>{f}</span>)}</div>}
    </div>
  );
}
