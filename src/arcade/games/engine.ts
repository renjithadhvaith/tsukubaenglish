// @ts-nocheck -- checked by radar.test.ts (perft, PGN, coach); strict index-signature style is skipped like the other game files
/* 🧠 Blunder Radar's small engine (2026-11): alpha-beta + captures-only search, material + simple piece squares.
   It is NOT Stockfish (Stockfish is GPL). It is strong enough to see what Blunder Radar teaches: hanging pieces,
   forks, pins, mates in 1–2 and lost material 2–3 moves deep. Scores are centipawns for the side to move. */
import { Board, val, uci, type Move } from './chess';

export const MATE = 100000;
/* piece-square bonuses (white's view, a1 = index 0) */
const PST: Record<string, number[]> = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, -20, -20, 10, 10, 5, 5, -5, -10, 0, 0, -10, -5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, 5, 10, 25, 25, 10, 5, 5, 10, 10, 20, 30, 30, 20, 10, 10, 50, 50, 50, 50, 50, 50, 50, 50, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 5, 5, 0, -20, -40, -30, 5, 10, 15, 15, 10, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 10, 15, 15, 10, 0, -30, -40, -20, 0, 0, 0, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 5, 0, 0, 0, 0, 5, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 5, 5, 0, 0, 0, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 5, 10, 10, 10, 10, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 5, 0, 0, 0, 0, -10, -10, 5, 5, 5, 5, 5, 0, -10, 0, 0, 5, 5, 5, 5, 0, -5, -5, 0, 5, 5, 5, 5, 0, -5, -10, 0, 5, 5, 5, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [20, 30, 10, 0, 0, 10, 30, 20, 20, 20, 0, 0, 0, 0, 20, 20, -10, -20, -20, -20, -20, -20, -20, -10, -20, -30, -30, -40, -40, -30, -30, -20, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30],
  ke: [-50, -30, -30, -30, -30, -30, -30, -50, -30, -30, 0, 0, 0, 0, -30, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -20, -10, 0, 0, -10, -20, -30, -50, -40, -30, -20, -20, -30, -40, -50],
};

/** static score for the side to move */
export function evaluate(B: Board): number {
  let s = 0, mat = 0; const b = B.b;
  for (let i = 0; i < 64; i++) { const p = b[i]; if (p && p.toLowerCase() !== 'k' && p.toLowerCase() !== 'p') mat += val(p); }
  const endgame = mat <= 2600;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue; const w = p === p.toUpperCase(); const t = p.toLowerCase();
    const idx = w ? i : (7 - (i >> 3)) * 8 + (i & 7);
    const v = val(p) + (t === 'k' && endgame ? PST.ke[idx] : PST[t][idx]);
    s += w ? v : -v;
  }
  return B.turn === 'w' ? s : -s;
}

type Ctx = { nodes: number; limit: number; stop: boolean; until: number };
const order = (ms: Move[], first?: string) => ms.map(m => ({ m, k: (first && uci(m) === first ? 1e6 : 0) + (m.captured ? 10 * val(m.captured) - val(m.piece) / 10 + 1000 : 0) + (m.promo ? 800 : 0) })).sort((a, b) => b.k - a.k).map(x => x.m);
const tick = (C: Ctx) => { C.nodes++; if (C.nodes > C.limit || ((C.nodes & 1023) === 0 && Date.now() > C.until)) C.stop = true; };

function qs(B: Board, alpha: number, beta: number, ply: number, C: Ctx): number {
  tick(C);
  const stand = evaluate(B); if (stand >= beta) return stand; if (stand > alpha) alpha = stand;
  if (ply > 8 || C.stop) return alpha;
  const me = B.turn;
  for (const m of order(B.pseudo(true))) {
    if (stand + val(m.captured) + 200 < alpha && !m.promo) continue; // delta pruning
    B.make(m); if (B.inCheck(me)) { B.unmake(); continue; }
    const sc = -qs(B, -beta, -alpha, ply + 1, C); B.unmake();
    if (sc >= beta) return sc; if (sc > alpha) alpha = sc;
  }
  return alpha;
}
function ab(B: Board, depth: number, alpha: number, beta: number, ply: number, C: Ctx, pv: string[]): number {
  if (B.half >= 100) return 0;
  const me = B.turn; const check = B.inCheck(me);
  if (depth <= 0 && !check) return qs(B, alpha, beta, 0, C);
  if (depth <= 0) depth = 1; // check extension at the horizon
  tick(C);
  let best = -Infinity, legal = 0;
  for (const m of order(B.pseudo(), pv[ply])) {
    B.make(m); if (B.inCheck(me)) { B.unmake(); continue; } legal++;
    const sc = -ab(B, depth - 1, -beta, -alpha, ply + 1, C, pv); B.unmake();
    if (sc > best) { best = sc; if (sc > alpha) { alpha = sc; pv[ply] = uci(m); } }
    if (alpha >= beta || C.stop) break;
  }
  if (!legal) return check ? -MATE + ply : 0;
  return best;
}

export type Result = { best: Move | null; score: number; pv: string[]; depth: number };

/** best move and score for the side to move (iterative deepening until the depth, node or time budget runs out) */
export function analyse(fen: string, opts: { maxDepth?: number; nodes?: number; ms?: number } = {}): Result {
  const B = new Board(fen); const maxDepth = opts.maxDepth ?? 5;
  const C: Ctx = { nodes: 0, limit: opts.nodes ?? 150000, stop: false, until: Date.now() + (opts.ms ?? 450) };
  const root = B.moves();
  if (!root.length) return { best: null, score: B.inCheck() ? -MATE : 0, pv: [], depth: 0 };
  let res: Result = { best: root[0], score: evaluate(B), pv: [], depth: 0 };
  let pv: string[] = [];
  for (let d = 1; d <= maxDepth; d++) {
    let alpha = -MATE - 1; let top: Move | null = null; let npv = pv; let done = 0;
    for (const m of order(root, pv[0])) {
      const sub = pv.slice(); sub[0] = uci(m);
      B.make(m); const sc = -ab(B, d - 1, -MATE - 1, -alpha, 1, C, sub); B.unmake();
      if (C.stop && d > 1) break;
      done++; if (sc > alpha) { alpha = sc; top = m; npv = sub; }
    }
    if (C.stop && d > 1) break; // keep the last finished depth
    if (top) res = { best: top, score: alpha, pv: npv.slice(), depth: d }; pv = npv;
    if (Math.abs(res.score) > MATE - 100 || C.stop || done < root.length) break;
  }
  return res;
}
/** the score of one move for the side to move (the opponent's best answer, searched from their side) */
export function scoreMove(fen: string, m: Move, opts: { maxDepth?: number; ms?: number } = {}): { score: number; reply: Move | null; replyPv: string[] } {
  const B = new Board(fen); B.make(m);
  const r = analyse(B.fen(), { maxDepth: opts.maxDepth ?? 4, ms: opts.ms ?? 400 });
  return { score: -r.score, reply: r.best, replyPv: r.pv };
}

/** winning chances −1…1 (Lichess's formula), so the same lost pawn matters less when you are already +9 */
export const chances = (cp: number) => (Math.abs(cp) > MATE - 1000 ? Math.sign(cp) : 2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
export type Label = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';
export function labelFor(bestCp: number, playedCp: number, isBest: boolean): Label {
  if (!isBest && playedCp < -MATE + 1000 && bestCp > -MATE + 1000) return 'blunder'; // walked into a forced mate
  const drop = chances(bestCp) - chances(playedCp);
  if (isBest || drop < 0.02) return 'best';
  if (drop < 0.1) return 'good';
  if (drop < 0.2) return 'inaccuracy';
  if (drop < 0.3) return 'mistake';
  return 'blunder';
}
export const fmtScore = (cp: number) => (Math.abs(cp) > MATE - 1000 ? (cp > 0 ? '#' : '-#') + Math.ceil((MATE - Math.abs(cp)) / 2) : (cp >= 0 ? '+' : '') + (cp / 100).toFixed(1));
