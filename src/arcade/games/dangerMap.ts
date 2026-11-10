// @ts-nocheck -- checked by radar.test.ts (shapes, holes, danger map, x-ray, one question); strict index-signature style skipped
/* 🗺️ Blunder Radar Danger Map (Nov 2026, v7).
   Shapes instead of names: 🍴 Double hit, 🧷 Stuck piece, 🎯 Lined up, 🚪 Hidden line, 🏠 Back door, 🕳️ Hole …
   Four layers for the side to move:  🔴 danger now · 🟠 one move away · 🟡 my weaknesses · 🟢 my chances.
   👓 X-ray: every enemy line that runs through pieces to something valuable of mine.
   ❓ one question: the single most important thing to look at before moving. */
import { Board, other, val, pieceName, colorOf, sqName, RAYS, type Color } from './chess';
import { cctl, landSafe, loosePieces, linesOf, type Facts, type Threat } from './coach';
import { pinnedPieces, overloaded, theirSide } from './radarThink';

export type Shape = 'double' | 'stuck' | 'lined' | 'hidden' | 'backdoor' | 'hole' | 'loose' | 'free' | 'mate' | 'check' | 'overload' | 'king';
export const SHAPES: Record<Shape, { icon: string; name: string; real: string; ja: string; look: string }> = {
  double: { icon: '🍴', name: 'Double hit', real: 'fork', ja: '両取り', look: 'One piece attacks two of yours at the same time.' },
  stuck: { icon: '🧷', name: 'Stuck piece', real: 'pin', ja: 'ピン（動けない駒）', look: 'Your piece cannot move: something more valuable stands behind it on the same line.' },
  lined: { icon: '🎯', name: 'Lined up', real: 'skewer / x-ray', ja: '一直線（串刺し）', look: 'Two of your pieces stand on one line. One rook, bishop or queen can hit both.' },
  hidden: { icon: '🚪', name: 'Hidden line', real: 'discovered attack', ja: 'かくれた線（ディスカバード）', look: 'A piece steps aside and the line behind it opens.' },
  backdoor: { icon: '🏠', name: 'Back door', real: 'back-rank weakness', ja: 'バックランク', look: 'Your king has no escape square on the back rank.' },
  hole: { icon: '🕳️', name: 'Hole', real: 'weak square / outpost', ja: '穴（弱いマス）', look: 'A square your pawns can never guard again. Enemy pieces love to sit there.' },
  loose: { icon: '🟡', name: 'Loose piece', real: 'undefended piece', ja: '浮き駒', look: 'A piece or pawn with no defender.' },
  free: { icon: '🎁', name: 'Free piece', real: 'hanging piece', ja: 'タダで取られる駒', look: 'A piece that can be taken and won right now.' },
  mate: { icon: '☠️', name: 'Mate danger', real: 'mate threat', ja: 'メイトの危険', look: 'A move that would be checkmate.' },
  check: { icon: '➕', name: 'Check', real: 'check', ja: 'チェック', look: 'Your king is attacked.' },
  overload: { icon: '🏋️', name: 'Overworked guard', real: 'overloaded defender', ja: '働きすぎの守り駒', look: 'One piece is the only guard of two things. It cannot do both jobs.' },
  king: { icon: '👑', name: 'Open king', real: 'king safety', ja: 'キングが危ない', look: 'Few pawns in front of the king: lines to it are open.' },
};
export type Layer = 'red' | 'orange' | 'yellow' | 'green';
export const LAYERS: Record<Layer, { icon: string; en: string; ja: string }> = {
  red: { icon: '🔴', en: 'Danger now', ja: '今の危険' },
  orange: { icon: '🟠', en: 'One move away', ja: '1手先の危険' },
  yellow: { icon: '🟡', en: 'My weaknesses', ja: '自分の弱点' },
  green: { icon: '🟢', en: 'My chances', ja: '自分のチャンス' },
};
export type Item = { layer: Layer; shape: Shape; squares: number[]; arrows: { from: number; to: number; color: string; dash?: boolean }[]; text: string; q: string; pri: number };
export type DangerMap = { me: Color; items: Item[]; rating: 'low' | 'medium' | 'high' | 'critical'; top: Item | null; question: string; shape: Shape | null };

const nm = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const isK = (B: Board, s: number) => !!B.b[s] && B.b[s].toLowerCase() === 'k';
const of = (B: Board, s: number, c: Color) => !!B.b[s] && colorOf(B.b[s]) === c;
const big = (B: Board, s: number) => isK(B, s) || val(B.b[s]) >= 500;
const LINE_NAME = (a: number, b: number) => ((a & 7) === (b & 7) ? `the ${'abcdefgh'[a & 7]}-file` : (a >> 3) === (b >> 3) ? `rank ${(a >> 3) + 1}` : 'a diagonal');
const dirOf = (a: number, b: number) => RAYS[a].findIndex(r => r.includes(b));

const KTH = (t: string): Shape => (t === 'fork' || t === 'pawnfork' ? 'double' : t === 'pin' ? 'stuck' : t === 'skewer' ? 'lined' : t === 'discovered' ? 'hidden' : t === 'backrank' ? 'backdoor' : t === 'mate' ? 'mate' : 'free');

/* ======================== holes ======================== */
/** squares on `side`'s 3rd–4th rank (and the 5th in the center) that no pawn of `side` can ever attack again */
export function holes(B: Board, side: Color): number[] {
  const out: number[] = []; const P = side === 'w' ? 'P' : 'p'; const rel = (s: number) => (side === 'w' ? s >> 3 : 7 - (s >> 3));
  const pawns: number[] = []; for (let s = 0; s < 64; s++) if (B.b[s] === P) pawns.push(s);
  if (pawns.length < 5) return out; // endgames: "holes" mean little
  for (let s = 0; s < 64; s++) {
    const r = rel(s), f = s & 7; if (r < 2 || r > 4 || (r === 4 && (f < 2 || f > 5))) continue;
    if (B.b[s] === P) continue;
    const guard = pawns.some(p => Math.abs((p & 7) - f) === 1 && rel(p) < r);
    if (!guard) out.push(s);
  }
  return out;
}
const KN_STEPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const kn = (s: number) => KN_STEPS.map(([df, dr]) => [(s & 7) + df, (s >> 3) + dr]).filter(([f, r]) => f >= 0 && f < 8 && r >= 0 && r < 8).map(([f, r]) => r * 8 + f);
/** can a piece of `by` get to `sq` soon? (knight in ≤2 jumps, bishop/queen in 1 move along a clear diagonal) */
function reachers(B: Board, sq: number, by: Color): number[] {
  const out: number[] = [];
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p || colorOf(p) !== by) continue; const t = p.toLowerCase();
    if (t === 'n' && (kn(s).includes(sq) || kn(s).some(x => !of(B, x, by) && kn(x).includes(sq)))) out.push(s);
    if (t === 'b' && B.attacksFrom(s).includes(sq)) out.push(s);
  }
  return out;
}
/** the holes that matter: central or next to the king, and an enemy piece can get there */
export function usefulHoles(B: Board, side: Color): { sq: number; by: number[] }[] {
  const opp = other(side); const k = B.kingSq(side);
  return holes(B, side).filter(s => !of(B, s, side)).map(s => ({ sq: s, by: reachers(B, s, opp) })).filter(h => {
    if (!h.by.length) return false; const f = h.sq & 7; const nearK = k >= 0 && Math.abs((k & 7) - f) <= 1 && Math.abs((k >> 3) - (h.sq >> 3)) <= 2;
    return nearK || (f >= 2 && f <= 5);
  }).slice(0, 3);
}

/* ======================== lines (lined up, hidden lines, x-ray) ======================== */
/** two valuable pieces of `side` on one open line, and the enemy has a rook/bishop/queen that fits that line */
function linedPairs(B: Board, side: Color): { a: number; b: number; d: number; reach: { from: number; to: number }[] }[] {
  const opp = other(side); const out: any[] = []; const seen = new Set<string>();
  const sliders = (orth: boolean) => { const r: number[] = []; for (let s = 0; s < 64; s++) { const p = B.b[s]; if (p && colorOf(p) === opp && (p.toLowerCase() === 'q' || p.toLowerCase() === (orth ? 'r' : 'b'))) r.push(s); } return r; };
  for (let a = 0; a < 64; a++) {
    if (!of(B, a, side) || !(big(B, a) || val(B.b[a]) >= 300)) continue;
    for (let d = 0; d < 8; d++) {
      const ray = RAYS[a][d]; const hit = ray.find(x => B.b[x]); if (hit === undefined || !of(B, hit, side)) continue;
      const b = hit; if (!(big(B, a) || big(B, b))) continue; // at least one king, queen or rook
      if (val(B.b[a]) < 300 && !isK(B, a)) continue; if (val(B.b[b]) < 300 && !isK(B, b)) continue;
      const key = [Math.min(a, b), Math.max(a, b)].join('-'); if (seen.has(key)) continue; seen.add(key);
      const orth = d < 4; const sl = sliders(orth); if (!sl.length) continue;
      /* squares on the line beyond each end */
      const ends: number[] = []; for (const [s, dd] of [[a, (d ^ 1)], [b, d]] as [number, number][]) for (const x of RAYS[s][dd]) { if (B.b[x] && !of(B, x, opp)) break; ends.push(x); if (B.b[x]) break; }
      const reach: { from: number; to: number }[] = [];
      for (const s of sl) for (const t of B.attacksFrom(s)) if (ends.includes(t) && (!B.b[t] || !of(B, t, opp))) {
        const C = new Board(B.fen()); if (C.turn !== opp) C.makeNull(); const m = C.moves().find(x => x.from === s && x.to === t); if (!m) continue;
        C.make(m); if (landSafe(C, t, side)) reach.push({ from: s, to: t });
      }
      if (reach.length) out.push({ a, b, d, reach });
    }
  }
  return out;
}
/** enemy slider → enemy blocker → my valuable piece: if the blocker moves, the line opens */
function hiddenLines(B: Board, side: Color): { slider: number; blocker: number; target: number }[] {
  const opp = other(side); const out: any[] = [];
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p || colorOf(p) !== opp) continue; const t = p.toLowerCase(); if (!'rbq'.includes(t)) continue;
    const dirs = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const d of dirs) { let blocker = -1;
      for (const x of RAYS[s][d]) { if (!B.b[x]) continue;
        if (blocker < 0) { if (of(B, x, opp)) { blocker = x; continue; } break; }
        if (of(B, x, side) && (big(B, x) || (val(B.b[x]) >= 300 && !B.attackers(x, side).length)) && val(B.b[x]) + (isK(B, x) ? 2000 : 0) > val(p) - 100) out.push({ slider: s, blocker, target: x });
        break; }
    }
  }
  return out;
}
/** 👓 x-ray: every enemy rook/bishop/queen line that reaches (through at most 2 pieces) my king, queen, rook or a loose piece */
export function xrayLines(fen: string): { arrows: { from: number; to: number; color: string; dash?: boolean }[]; through: number[]; text: string[] } {
  const B = new Board(fen); const me = B.turn; const opp = other(me); const arrows: any[] = []; const through: number[] = []; const text: string[] = [];
  const loose = new Set(loosePieces(B, me));
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p || colorOf(p) !== opp) continue; const t = p.toLowerCase(); if (!'rbq'.includes(t)) continue;
    const dirs = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const d of dirs) { const pass: number[] = [];
      for (const x of RAYS[s][d]) { if (!B.b[x]) continue;
        const valuable = of(B, x, me) && (big(B, x) || (loose.has(x) && val(B.b[x]) >= 300));
        if (valuable && pass.length) { arrows.push({ from: s, to: x, color: 'xray' }); through.push(...pass); text.push(`Their ${nm(B, s)} looks through ${pass.map(q => (of(B, q, me) ? 'your ' : 'their ') + nm(B, q)).join(' and ')} at your ${isK(B, x) ? 'king' : nm(B, x)}.`); break; }
        if (valuable && !pass.length) { arrows.push({ from: s, to: x, color: 'xray', dash: true }); text.push(`Their ${nm(B, s)} already sees your ${isK(B, x) ? 'king' : nm(B, x)}.`); break; }
        pass.push(x); if (pass.length > 2 || pass.filter(q => B.b[q].toLowerCase() === 'p').length > 1) break; }
    }
  }
  return { arrows, through: Array.from(new Set(through)), text };
}

/* ======================== the map ======================== */
const swap = (t: string) => t.replace(/\b(your|their|Your|Their)\b/g, w => ({ your: 'their', their: 'your', Your: 'Their', Their: 'Your' } as any)[w]);
function threatItem(B: Board, t: Threat, layer: Layer, mineSide: boolean): Item {
  const shape = KTH(t.kind); const sq = t.squares.map(s => (isK(B, s) ? 'king' : nm(B, s)));
  const san = (/(\S+) would/.exec(t.text) || [])[1] || ''; const mv = t.arrows[0];
  const mover = mv && B.b[mv.from] ? pieceName(B.b[mv.from]) : 'piece';
  const text = layer === 'red' ? t.text : swap(t.text); let q = '';
  if (layer === 'red') {
    if (shape === 'double') q = `Their ${mover} can hit two of your pieces with ${san || 'one move'}. How do you stop it?`;
    else if (shape === 'stuck') q = san ? `After ${san}, your ${sq[0]} would be stuck in front of your ${sq[1] || 'king'}. Can you stop it?` : `Your ${sq[0]} is stuck in front of your ${sq[1] || 'king'}. What happens if it moves, and can they attack it again?`;
    else if (shape === 'lined') q = `Your ${sq[0]} and ${sq[1] || 'piece'} are on one line${san ? ` and ${san} hits both` : ''}. Which one moves first?`;
    else if (shape === 'hidden') q = `If their ${mover} on ${mv ? sqName(mv.from) : '?'} moves${san ? ` (${san})` : ''}, what does the line behind it hit?`;
    else if (shape === 'backdoor' || shape === 'mate') q = `${shape === 'backdoor' ? 'Your king has no escape square. ' : ''}They threaten mate${san ? ` with ${san}` : ''}! What stops it?`;
    else q = `Your ${sq[0]} is under attack. What defends it, or where can it go?`;
  } else {
    if (shape === 'double') q = `Can you hit two pieces at once with ${san || 'one move'}? Is it safe?`;
    else if (shape === 'stuck') q = san ? `Can ${san} make their ${sq[0]} stuck? Then attack it again!` : `Their ${sq[0]} cannot move. Can you attack it with one more piece?`;
    else if (shape === 'lined') q = `Their pieces are lined up${san ? `: what about ${san}` : ''}?`;
    else if (shape === 'hidden') q = `If your ${mover} moves with a threat, what does the line behind it hit?`;
    else if (shape === 'backdoor' || shape === 'mate') q = `Is there a checkmate${san ? ` (${san})` : ''}? Check every check!`;
    else q = `Their ${sq[0]} looks free. Is it really, or is it a trap?`;
  }
  return { layer, shape, squares: t.squares, arrows: t.arrows.map(a => ({ ...a, color: layer })), text, q, pri: (layer === 'red' ? 10000 : 1500) + t.worth };
}
/** my pieces that are attacked now, or could be attacked by one enemy move */
function soonAttacked(B: Board, me: Color, squares: number[]): Set<number> {
  const opp = other(me); const out = new Set<number>(squares.filter(s => B.attackers(s, opp).length));
  if (B.inCheck(me)) return out; const C = new Board(B.fen()); C.makeNull();
  for (const m of C.moves()) { C.make(m); for (const s of squares) if (!out.has(s) && C.b[s] && colorOf(C.b[s]) === me && C.attackers(s, opp).length) out.add(s); C.unmake(); }
  return out;
}

export function dangerMap(fen: string, F0?: Facts): DangerMap {
  const B = new Board(fen); const me = B.turn as Color; const opp = other(me);
  const F = F0 || cctl(fen); const items: Item[] = [];
  /* 🔴 danger now */
  if (F.inCheck) items.push({ layer: 'red', shape: 'check', squares: [B.kingSq(me)], arrows: B.attackers(B.kingSq(me), opp).map(a => ({ from: a, to: B.kingSq(me), color: 'red' })), text: 'You are in check.', q: 'You are in check. Which answer is safest: move the king, block, or capture?', pri: 20000 });
  /* pins and skewers that exist NOW: red if the stuck piece can be won, otherwise a yellow weakness */
  const nowLines = linesOf(B, opp); const nowKey = new Set(nowLines.map(t => t.squares.join(',')));
  for (const t of nowLines) { const s0 = t.squares[0]; const at = B.attackers(s0, opp).length, df = B.attackers(s0, me).length;
    const danger = t.kind === 'skewer' || F.weak.includes(s0) || at > df;
    const it = threatItem(B, t, 'red', false); if (!danger) { it.layer = 'yellow'; it.arrows = it.arrows.map(a => ({ ...a, color: 'yellow' })); it.pri = 1300; }
    it.text = t.kind === 'pin' ? `Your ${nm(B, s0)} is stuck in front of your ${isK(B, t.squares[1]) ? 'king' : nm(B, t.squares[1])}.` : t.text;
    it.q = t.kind === 'pin' ? `Your ${nm(B, s0)} is stuck in front of your ${isK(B, t.squares[1]) ? 'king' : nm(B, t.squares[1])}. What happens if it moves, and can they attack it again?` : it.q;
    items.push(it); }
  for (const t of F.threats) if (t.worth >= 100 && !((t.kind === 'pin' || t.kind === 'skewer') && nowKey.has(t.squares.join(',')))) items.push(threatItem(B, t, 'red', false));
  const redKey = new Set(items.map(i => i.shape + i.squares.slice().sort().join(',')));
  /* 🟠 one move away */
  for (const L of linedPairs(B, me)) {
    const key = 'lined' + [L.a, L.b].sort().join(','); const stuckKey = 'stuck' + [L.a, L.b].sort().join(',');
    if (redKey.has(key) || redKey.has(stuckKey) || items.some(i => i.layer === 'red' && i.squares.includes(L.a) && i.squares.includes(L.b))) continue;
    const A = isK(B, L.a) ? 'king' : nm(B, L.a), C = isK(B, L.b) ? 'king' : nm(B, L.b); const r0 = L.reach[0];
    items.push({ layer: 'orange', shape: 'lined', squares: [L.a, L.b], arrows: [{ from: L.a, to: L.b, color: 'orange', dash: true }, ...(r0 ? [{ from: r0.from, to: r0.to, color: 'orange' }] : [])],
      text: `Your ${A} and your ${C} are lined up on ${LINE_NAME(L.a, L.b)}.${r0 ? ` Their ${pieceName(B.b[r0.from])} can reach ${sqName(r0.to)} next move!` : ''}`,
      q: `Your ${A} and ${C} are on one line. ${r0 ? `What if their ${pieceName(B.b[r0.from])} comes to ${sqName(r0.to)}?` : 'Can a rook, bishop or queen hit them both?'}`, pri: 3000 + (r0 ? 2500 : 0) + (isK(B, L.a) || isK(B, L.b) ? 400 : 0) });
  }
  for (const H of hiddenLines(B, me)) {
    if (items.some(i => i.layer === 'red' && i.shape === 'hidden' && i.squares.includes(H.target))) continue;
    const T = isK(B, H.target) ? 'king' : nm(B, H.target);
    items.push({ layer: 'orange', shape: 'hidden', squares: [H.target, H.blocker], arrows: [{ from: H.slider, to: H.target, color: 'orange', dash: true }],
      text: `Hidden line: their ${nm(B, H.slider)} points at your ${T}, behind their ${nm(B, H.blocker)}.`, q: `If their ${pieceName(B.b[H.blocker])} on ${sqName(H.blocker)} moves, their ${pieceName(B.b[H.slider])} hits your ${T}. What can that ${pieceName(B.b[H.blocker])} attack when it moves?`, pri: 2800 + (isK(B, H.target) ? 500 : 0) });
  }
  /* back door (no escape square on the back rank), when not already a mate threat */
  const k = B.kingSq(me); const backRank = me === 'w' ? 0 : 7;
  if (k >= 0 && (k >> 3) === backRank && !items.some(i => i.shape === 'backdoor' || i.shape === 'mate')) {
    const fwd = me === 'w' ? 8 : -8; const front = [k + fwd - 1, k + fwd, k + fwd + 1].filter(s => s >= 0 && s < 64 && Math.abs((s & 7) - (k & 7)) <= 1);
    const escape = front.some(s => !of(B, s, me) && !B.attacked(s, opp));
    let heavy = false; for (let s = 0; s < 64; s++) if (of(B, s, opp) && 'rq'.includes(B.b[s].toLowerCase())) heavy = true;
    let guards = 0; for (let s = backRank * 8; s < backRank * 8 + 8; s++) if (of(B, s, me) && 'rq'.includes(B.b[s].toLowerCase())) guards++;
    const castled = (k & 7) <= 2 || (k & 7) >= 5 || B.full > 20;
    if (castled && (!guards || B.full >= 15) && !escape && heavy && front.filter(s => B.b[s] && colorOf(B.b[s]) === me && B.b[s].toLowerCase() === 'p').length >= 2)
      items.push({ layer: guards ? 'yellow' : 'orange', shape: 'backdoor', squares: [k, ...front], arrows: [], text: `Back door: your king on ${sqName(k)} has no escape square${guards ? '' : ' and no rook guards the back rank'}.`, q: `Your king has no escape square. Can their rook or queen reach your back rank? (A pawn move like ${me === 'w' ? 'h3' : 'h6'} makes a door.)`, pri: guards ? 900 : 2600 });
  }
  /* knight jumps: two moves to a double hit */
  for (let s = 0; s < 64; s++) {
    if (B.b[s] !== (opp === 'w' ? 'N' : 'n')) continue;
    for (const s1 of kn(s)) { if (of(B, s1, opp) || B.attackers(s1, me).some(a => B.b[a].toLowerCase() === 'p')) continue;
      for (const s2 of kn(s1)) { if (of(B, s2, opp) || s2 === s) continue;
        const hits = kn(s2).filter(x => of(B, x, me) && (isK(B, x) || val(B.b[x]) >= 500 || (val(B.b[x]) >= 300 && !B.attackers(x, me).length)));
        if (hits.length < 2 || B.attackers(s2, me).length) continue;
        if (items.some(i => i.shape === 'double' && i.squares.every(x => hits.includes(x)))) continue;
        items.push({ layer: 'orange', shape: 'double', squares: hits, arrows: [{ from: s, to: s1, color: 'orange' }, { from: s1, to: s2, color: 'orange' }, ...hits.map(h => ({ from: s2, to: h, color: 'orange', dash: true }))],
          text: `Knight jump: their knight on ${sqName(s)} can reach ${sqName(s2)} in two jumps and hit your ${hits.map(h => (isK(B, h) ? 'king' : nm(B, h))).join(' and your ')}.`, q: `Their knight can jump to ${sqName(s2)} in two moves. Which of your pieces would it hit there?`, pri: 2400 });
        break; }
    }
  }
  /* 🟡 my weaknesses */
  const redSq = new Set(items.filter(i => i.layer === 'red').flatMap(i => i.squares));
  const soon = soonAttacked(B, me, F.loose);
  for (const s of F.loose) if (!redSq.has(s) && B.b[s].toLowerCase() !== 'p' && soon.has(s)) items.push({ layer: 'yellow', shape: 'loose', squares: [s], arrows: [], text: `Your ${nm(B, s)} has no defender${B.attackers(s, opp).length ? ' and it is attacked' : ', and one enemy move can attack it'}.`, q: `Your ${nm(B, s)} is loose. What defends it?`, pri: 600 + val(B.b[s]) });
  for (const s of F.loose) if (!redSq.has(s) && B.b[s].toLowerCase() === 'p' && B.attackers(s, opp).length) items.push({ layer: 'yellow', shape: 'loose', squares: [s], arrows: [], text: `Your pawn on ${sqName(s)} has no defender.`, q: `Your pawn on ${sqName(s)} is loose. Is it attacked?`, pri: 300 });
  for (const s of pinnedPieces(B, me)) if (!items.some(i => (i.shape === 'stuck' || i.shape === 'lined') && i.squares[0] === s)) items.push({ layer: 'yellow', shape: 'stuck', squares: [s], arrows: [], text: `Your ${nm(B, s)} is stuck: something bigger stands behind it.`, q: `Your ${nm(B, s)} is stuck in front of a bigger piece. Is it really defending what you think?`, pri: 1200 });
  for (const o of overloaded(B, me)) items.push({ layer: 'yellow', shape: 'overload', squares: [o.s, ...o.guards], arrows: o.guards.map(g => ({ from: o.s, to: g, color: 'yellow', dash: true })), text: `Your ${nm(B, o.s)} is the only guard of ${o.guards.map(g => nm(B, g)).join(' and ')}.`, q: `Your ${nm(B, o.s)} guards two things. What if one of them is attacked?`, pri: 1100 });
  for (const h of usefulHoles(B, me)) items.push({ layer: 'yellow', shape: 'hole', squares: [h.sq], arrows: h.by.slice(0, 1).map(f => ({ from: f, to: h.sq, color: 'yellow', dash: true })), text: `${sqName(h.sq)} is a hole: no pawn of yours can ever guard it. Their ${pieceName(B.b[h.by[0]])} could go there.`, q: `${sqName(h.sq)} can never be guarded by your pawns. Can their ${pieceName(B.b[h.by[0]])} use it?`, pri: 500 });
  if (k >= 0) { const fwd = me === 'w' ? 8 : -8; const shield = [k + fwd - 1, k + fwd, k + fwd + 1, k + 2 * fwd].filter(s => s >= 0 && s < 64 && Math.abs((s & 7) - (k & 7)) <= 1 && B.b[s] === (me === 'w' ? 'P' : 'p')).length;
    let q = false; for (let s = 0; s < 64; s++) if (B.b[s] === (opp === 'w' ? 'Q' : 'q')) q = true;
    if (q && shield <= 1 && B.full > 8) items.push({ layer: 'yellow', shape: 'king', squares: [k], arrows: [], text: `Your king on ${sqName(k)} has ${shield ? 'only one pawn' : 'no pawns'} in front.`, q: 'Your king is open. Which lines lead to it?', pri: 1000 }); }
  /* 🟢 my chances */
  const G = theirSide(fen);
  if (G) {
    for (const t of G.threats) if (t.worth >= 100) items.push(threatItem(B, t, 'green', true));
    const Bo = new Board(fen); Bo.makeNull(); const soonT = soonAttacked(Bo, opp, G.loose);
    for (const s of G.loose) if (B.b[s].toLowerCase() !== 'p' && soonT.has(s) && !items.some(i => i.layer === 'green' && i.squares.includes(s))) items.push({ layer: 'green', shape: 'loose', squares: [s], arrows: [], text: `Their ${nm(B, s)} has no defender.`, q: `Their ${nm(B, s)} is loose. Can you attack it?`, pri: 400 + val(B.b[s]) / 2 });
  }
  for (const h of usefulHoles(B, opp)) { const mineBy = h.by; items.push({ layer: 'green', shape: 'hole', squares: [h.sq], arrows: mineBy.slice(0, 1).map(f => ({ from: f, to: h.sq, color: 'green', dash: true })), text: `${sqName(h.sq)} is a hole in their camp: your ${pieceName(B.b[mineBy[0]])} could sit there.`, q: `${sqName(h.sq)} is a hole in their camp. Can your ${pieceName(B.b[mineBy[0]])} get there safely?`, pri: 350 }); }
  for (const L of linedPairs(B, opp)) if (L.reach.length) { const r0 = L.reach[0]; if (items.some(i => i.layer === 'green' && i.squares.includes(L.a) && i.squares.includes(L.b))) continue;
    items.push({ layer: 'green', shape: 'lined', squares: [L.a, L.b], arrows: [{ from: r0.from, to: r0.to, color: 'green' }, { from: L.a, to: L.b, color: 'green', dash: true }], text: `Their ${isK(B, L.a) ? 'king' : nm(B, L.a)} and ${isK(B, L.b) ? 'king' : nm(B, L.b)} are lined up: your ${pieceName(B.b[r0.from])} can come to ${sqName(r0.to)}.`, q: `Their pieces are lined up. Is ${pieceName(B.b[r0.from])} to ${sqName(r0.to)} safe?`, pri: 1400 }); }
  items.sort((a, b) => b.pri - a.pri);
  const reds = items.filter(i => i.layer === 'red'); const worst = reds.length ? reds[0].pri - 10000 : 0;
  const rating = F.inCheck || reds.some(i => i.shape === 'mate' || i.shape === 'backdoor') || worst >= 500 ? 'critical' : worst >= 300 ? 'high' : reds.length || items.some(i => i.layer === 'orange' && i.pri >= 5000) ? 'medium' : items.some(i => i.layer === 'orange') ? 'medium' : 'low';
  const danger = items.find(i => i.layer !== 'green') || null; const chance = items.find(i => i.layer === 'green') || null;
  const top = danger && (danger.layer !== 'yellow' || !chance || chance.pri < 1500) ? danger : chance || danger;
  const question = top ? top.q : 'No danger right now. What is your worst piece, and how can you improve it?';
  return { me, items, rating, top, question, shape: top ? top.shape : null };
}
export const RATING: Record<DangerMap['rating'], { icon: string; en: string; ja: string }> = {
  low: { icon: '🟢', en: 'Low danger', ja: '危険は少ない' }, medium: { icon: '🟡', en: 'Medium danger', ja: '注意' }, high: { icon: '🟠', en: 'High danger', ja: '危険' }, critical: { icon: '🔴', en: 'Critical!', ja: '大ピンチ！' },
};
/** board marks for a set of items: coloured squares, arrows, and a shape icon on the main square */
export function mapMarks(items: Item[]): { hi: Record<number, string[]>; arrows: any[]; marks: Record<number, string> } {
  const hi: Record<number, string[]> = {}; const arrows: any[] = []; const marks: Record<number, string> = {};
  for (const i of items) { i.squares.forEach((s, k) => { if (k > 1 && i.shape === 'backdoor') return; (hi[s] = hi[s] || []).includes(i.layer) || hi[s].push(i.layer); }); arrows.push(...i.arrows); if (i.squares.length && !marks[i.squares[0]]) marks[i.squares[0]] = SHAPES[i.shape].icon; }
  return { hi, arrows, marks };
}

/* ======================== ⚡ Rapid: King · Lines · Loose ======================== */
export type Circle = 'king' | 'lines' | 'loose';
export const CIRCLES: { id: Circle; icon: string; en: string; q: string; ja: string; shapes: Shape[] }[] = [
  { id: 'king', icon: '👑', en: 'King', q: 'Can they check me, mate me, or open a line to my king?', ja: 'キングはだいじょうぶ？', shapes: ['check', 'mate', 'backdoor', 'king'] },
  { id: 'lines', icon: '📏', en: 'Lines', q: 'Are my pieces lined up, stuck, or behind a hidden line?', ja: '一直線・動けない駒・かくれた線は？', shapes: ['lined', 'stuck', 'hidden'] },
  { id: 'loose', icon: '🟡', en: 'Loose', q: 'Is any piece of mine undefended or attacked? Can one piece hit two of mine?', ja: '浮き駒・両取りは？', shapes: ['loose', 'free', 'double', 'overload'] },
];
export function circleTruth(D: DangerMap, F: Facts, c: Circle): { yes: boolean; items: Item[] } {
  const C = CIRCLES.find(x => x.id === c)!; const items = D.items.filter(i => i.layer !== 'green' && C.shapes.includes(i.shape));
  if (c === 'king') return { yes: F.inCheck || F.checks.length > 0 || items.some(i => i.layer === 'red' || i.layer === 'orange'), items };
  if (c === 'lines') return { yes: items.some(i => i.layer === 'red' || i.layer === 'orange' || i.shape === 'stuck'), items };
  return { yes: F.weak.length > 0 || items.length > 0, items };
}
/** shapes involved in a reviewed mistake (for the why card and the report) */
export function shapesOfTypes(types: string[], pattern = ''): Shape[] {
  const out: Shape[] = [];
  if (types.includes('fork')) out.push('double');
  if (types.includes('pin')) out.push(/skewer/i.test(pattern) ? 'lined' : 'stuck');
  if (types.includes('discovered')) out.push('hidden');
  if (types.includes('mate')) out.push(/back-rank/i.test(pattern) ? 'backdoor' : 'mate');
  if (types.includes('defender')) out.push('overload');
  if (types.includes('loose') || types.includes('capture')) out.push('free');
  if (types.includes('king') && !out.includes('backdoor')) out.push('king');
  return Array.from(new Set(out));
}
export const motifShape = (m: string): string => (/fork/.test(m) ? `🍴 Double hit (${m})` : m === 'pin/skewer' ? '🧷 Stuck / 🎯 lined up (pin/skewer)' : m === 'discovered attack' ? '🚪 Hidden line (discovered attack)' : m === 'back-rank mate' ? '🏠 Back door (back-rank mate)' : m === 'mating attack' ? '☠️ Mate danger' : m === 'hanging piece' ? '🎁 Free / 🟡 loose piece' : m === 'check' ? '➕ Check' : m);
