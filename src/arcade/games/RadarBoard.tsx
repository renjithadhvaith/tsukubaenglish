// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style is skipped like the other game files
/* ♟️ The Blunder Radar board: big, tap-to-move, coloured squares and arrows.
   Colours (same everywhere): red = danger / blunder, orange = capture, blue = check, yellow = loose piece,
   green = safe move / better move, purple = tactic (fork, pin, skewer, discovered attack). */
import { sqName } from './chess';

const GLY: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
export const HI_HEX: Record<string, string> = { red: '#e5484d', orange: '#f08a24', blue: '#3b82f6', yellow: '#f5c518', green: '#22b573', purple: '#9b5de5' };

export type BoardProps = {
  board: string[]; flip?: boolean; size?: string;
  hi?: Record<number, string[]>; arrows?: { from: number; to: number; color: string; dash?: boolean }[];
  last?: { from: number; to: number } | null; sel?: number | null; dots?: number[]; picked?: number[];
  onTap?: (s: number) => void; small?: boolean; label?: string;
};

export function RadarBoard({ board, flip = false, hi = {}, arrows = [], last = null, sel = null, dots = [], picked = [], onTap, small = false, label = 'Chess board' }: BoardProps) {
  const order: number[] = [];
  for (let ri = 0; ri < 8; ri++) for (let fi = 0; fi < 8; fi++) { const r = flip ? ri : 7 - ri, f = flip ? 7 - fi : fi; order.push(r * 8 + f); }
  const xy = (s: number) => { const f = s & 7, r = s >> 3; return flip ? { x: 7 - f + 0.5, y: r + 0.5 } : { x: f + 0.5, y: 7 - r + 0.5 }; };
  return (
    <div className={'rb-board' + (small ? ' small' : '')} role="grid" aria-label={label}>
      {order.map((s, i) => {
        const p = board[s]; const light = ((s & 7) + (s >> 3)) % 2 === 1; const cols = hi[s] || [];
        const ring = cols.length ? cols.map((c, k) => `inset 0 0 0 ${small ? 2 + k * 2 : 4 + k * 4}px ${HI_HEX[c]}`).join(',') : undefined;
        const fill = cols.length ? HI_HEX[cols[0]] + '55' : undefined;
        const isLast = last && (last.from === s || last.to === s);
        return (
          <button key={s} type="button" className={'rb-sq ' + (light ? 'l' : 'd') + (isLast ? ' last' : '') + (sel === s ? ' sel' : '') + (picked.includes(s) ? ' picked' : '')}
            style={{ boxShadow: ring, backgroundImage: fill ? `linear-gradient(${fill},${fill})` : undefined }}
            onClick={onTap ? () => onTap(s) : undefined} tabIndex={onTap ? 0 : -1} aria-label={sqName(s) + (p ? ' ' + (p === p.toUpperCase() ? 'white ' : 'black ') + p.toLowerCase() : '')}>
            {p && <span className={'rb-pc ' + (p === p.toUpperCase() ? 'w' : 'b')}>{GLY[p.toLowerCase()]}{'︎'}</span>}
            {dots.includes(s) && <i className={'rb-dot' + (p ? ' cap' : '')} />}
            {!small && (i % 8 === 0) && <em className="rb-rk">{(s >> 3) + 1}</em>}
            {!small && (i >= 56) && <em className="rb-fl">{'abcdefgh'[s & 7]}</em>}
          </button>
        );
      })}
      {arrows.length > 0 && (
        <svg className="rb-arrows" viewBox="0 0 8 8" aria-hidden="true">
          <defs>{Object.entries(HI_HEX).map(([k, c]) => <marker key={k} id={'rbh-' + k} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={c} /></marker>)}</defs>
          {arrows.map((a, k) => { const A = xy(a.from), B = xy(a.to); const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1; const ex = B.x - dx / L * 0.32, ey = B.y - dy / L * 0.32;
            return <line key={k} x1={A.x} y1={A.y} x2={ex} y2={ey} stroke={HI_HEX[a.color] || a.color} strokeWidth={small ? 0.16 : 0.14} strokeLinecap="round" strokeDasharray={a.dash ? '0.25 0.18' : undefined} opacity={0.88} markerEnd={`url(#rbh-${a.color})`} />; })}
        </svg>
      )}
    </div>
  );
}
