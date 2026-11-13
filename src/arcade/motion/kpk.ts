/* 🎭 An exact solver for king + pawn against king (Nov 2026).
   Used to PROVE the endgame lesson's claims instead of trusting a shallow search: "the king is outside the square, the
   pawn promotes", "the king is inside the square, it is caught", "Kd6 keeps the win", and to choose the practice position.
   It explores every position reachable from the start (the pawn only moves forward, so the set is small) and solves
   it backwards: the stronger side wins if SOME move wins; the defender loses if EVERY move loses. Anything not proven a
   win is a draw (repetition, stalemate, the pawn taken, or a new queen taken at once).
   A promotion counts as a win unless the defending king can take the new queen at once or is stalemated — in every
   other king + queen against king position the queen wins. */

type St = { w: number; b: number; p: number; wtm: boolean };
const F = (s: number) => s & 7, R = (s: number) => s >> 3;
const near = (a: number, b: number) => a !== b && Math.abs(F(a) - F(b)) <= 1 && Math.abs(R(a) - R(b)) <= 1;
const KING: number[][] = Array.from({ length: 64 }, (_, s) => { const o: number[] = []; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { if (!df && !dr) continue; const f = F(s) + df, r = R(s) + dr; if (f >= 0 && f < 8 && r >= 0 && r < 8) o.push(r * 8 + f); } return o; });
const pawnHits = (p: number) => { const o: number[] = []; if (R(p) < 7) { if (F(p) > 0) o.push(p + 7); if (F(p) < 7) o.push(p + 9); } return o; };
const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const kingOf = (s: number): number[] => KING[s] ?? [];
const key = (s: St) => (s.w << 13) | (s.b << 7) | (s.p << 1) | (s.wtm ? 1 : 0);
const sq = (n: string) => (n.charCodeAt(1) - 49) * 8 + (n.charCodeAt(0) - 97);

/** queen on q (white king on w) against the black king on b, black to move: 'win' | 'draw' */
function afterPromotion(q: number, w: number, b: number): 'win' | 'draw' {
  if (near(b, q) && !near(w, q)) return 'draw'; /* the new queen is taken */
  const attacked = (s: number) => {
    if (near(w, s)) return true;
    for (const [df, dr] of DIRS) {
      let f = F(q) + df, r = R(q) + dr;
      while (f >= 0 && f < 8 && r >= 0 && r < 8) { const x = r * 8 + f; if (x === s) return true; if (x === w) break; f += df; r += dr; } /* the black king does not block its own escape line */
    }
    return false;
  };
  const inCheck = attacked(b); const moves = kingOf(b).filter(s => s !== w && (s === q ? !near(w, q) : !attacked(s)));
  if (!moves.length && !inCheck) return 'draw'; /* stalemate */
  return 'win';
}
function children(s: St): (St | 'win' | 'draw')[] {
  const out: (St | 'win' | 'draw')[] = [];
  if (s.wtm) {
    for (const t of kingOf(s.w)) if (t !== s.p && !near(t, s.b) && t !== s.b) out.push({ w: t, b: s.b, p: s.p, wtm: false });
    const one = s.p + 8;
    if (one !== s.w && one !== s.b) {
      if (R(one) === 7) out.push(afterPromotion(one, s.w, s.b)); else out.push({ w: s.w, b: s.b, p: one, wtm: false });
      const two = s.p + 16; if (R(s.p) === 1 && two !== s.w && two !== s.b) out.push({ w: s.w, b: s.b, p: two, wtm: false });
    }
  } else {
    const hit = pawnHits(s.p);
    for (const t of kingOf(s.b)) {
      if (near(t, s.w) || t === s.w || hit.includes(t)) continue;
      if (t === s.p) { out.push('draw'); continue; } /* the pawn is undefended (the square is not next to the white king) and taken */
      out.push({ w: s.w, b: t, p: s.p, wtm: true });
    }
  }
  return out;
}
/** the value of a K+P v K position for the side with the pawn: 'win' or 'draw'. Throws if the FEN is not K+P v K. */
export function kpk(fen: string): 'win' | 'draw' {
  const [board, turn] = fen.split(' ');
  let w = -1, b = -1, p = -1, black = false; const rows = (board || '').split('/');
  rows.forEach((row, i) => { let f = 0; for (const ch of row) { if (/\d/.test(ch)) { f += +ch; continue; } const s = (7 - i) * 8 + f; if (ch === 'K') w = s; else if (ch === 'k') b = s; else if (ch === 'P') p = s; else if (ch === 'p') { p = s; black = true; } else throw new Error('not K+P v K'); f++; } });
  if (w < 0 || b < 0 || p < 0) throw new Error('not K+P v K');
  let wtm = turn === 'w';
  if (black) { const flip = (s: number) => (7 - R(s)) * 8 + F(s); const nw = flip(b), nb = flip(w); w = nw; b = nb; p = flip(p); wtm = !wtm; }
  const root: St = { w, b, p, wtm };
  /* every reachable position */
  const all = new Map<number, { s: St; kids: (St | 'win' | 'draw')[] }>(); const queue: St[] = [root];
  while (queue.length) { const s = queue.pop()!; const k = key(s); if (all.has(k)) continue; const kids = children(s); all.set(k, { s, kids }); for (const c of kids) if (typeof c !== 'string' && !all.has(key(c))) queue.push(c); }
  /* solve backwards until nothing changes */
  const win = new Set<number>(); let changed = true;
  while (changed) {
    changed = false;
    for (const [k, n] of all) {
      if (win.has(k)) continue;
      const v = (c: St | 'win' | 'draw') => (c === 'win' ? true : c === 'draw' ? false : win.has(key(c)));
      const ok = n.s.wtm ? n.kids.some(v) : n.kids.length > 0 && n.kids.every(v);
      if (ok) { win.add(k); changed = true; }
    }
  }
  return win.has(key(root)) ? 'win' : 'draw';
}
/** the winning moves (UCI) for the side to move with the pawn, or [] */
export function kpkWinningMoves(fen: string, legalAfter: { uci: string; fen: string }[]): string[] {
  return legalAfter.filter(m => kpk(m.fen) === 'win').map(m => m.uci);
}
export { sq };
