// @ts-nocheck -- built on chess.ts / coach.ts (ts-nocheck); checked in dangerVision.test.ts
/* 🎭 Danger Vision and X-ray: layers calculated from the REAL position (no guessing, no stored answers).
   Danger Vision, from the point of view of the side to move ("you"):
     🔴 red    — immediate enemy threats: your pieces the opponent could win now (attacked and undefended, or attacked by a
                 cheaper piece), checks and captures they would have if it were their move, and their tactics (forks,
                 pins, skewers, mate threats) found by the same CCT-L facts the replay uses;
     🔵 blue   — your tactical opportunities: captures that win material, checks, and the forks/pins you could play;
     🟡 yellow — undefended pieces (yours and theirs) that are NOT attacked yet: "loose", not lost;
     🟢 green  — safe squares for your threatened pieces, and defenders that already guard an attacked piece.
   Every piece also gets an honest status: attacked & defended · hanging · loose · safe — an undefended piece is never
   called lost unless it is actually attacked and cannot be held. */
import { Board, other, colorOf, val, sqName, pieceName, RAYS, uci } from '../games/chess';
import { cctl, hanging, loosePieces, linesOf, landSafe } from '../games/coach';

export type DvLayer = 'red' | 'blue' | 'yellow' | 'green';
export type DvItem = { layer: DvLayer; squares: number[]; arrows: { from: number; to: number; color: string; dash?: boolean }[]; text: string };
export type PieceStatus = { sq: number; mine: boolean; status: 'hanging' | 'attacked-defended' | 'loose' | 'safe'; attackers: number[]; defenders: number[]; text: string };
export type DangerVision = { me: 'w' | 'b'; items: DvItem[]; pieces: PieceStatus[]; summary: string };

const swap = (t: string) => t.replace(/\b(your|their|Your|Their)\b/g, w => ({ your: 'their', their: 'your', Your: 'Their', Their: 'Your' } as any)[w]);
const nm = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const cheapest = (B: Board, sqs: number[]) => (sqs.length ? Math.min(...sqs.map(a => (B.b[a].toLowerCase() === 'k' ? 2000 : val(B.b[a])))) : Infinity);

export function pieceStatuses(B: Board): PieceStatus[] {
  const out: PieceStatus[] = []; const me = B.turn;
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p || p.toLowerCase() === 'k') continue; const c = colorOf(p); const mine = c === me;
    const attackers = B.attackers(s, other(c)); const defenders = B.attackers(s, c);
    let status: PieceStatus['status']; let text: string;
    if (attackers.length && (!defenders.length || cheapest(B, attackers) < val(p))) { status = 'hanging'; text = `${mine ? 'Your' : 'Their'} ${nm(B, s)} is attacked and ${defenders.length ? 'by a cheaper piece — defending it is not enough' : 'not defended'}: it can be won.`; }
    else if (attackers.length) { status = 'attacked-defended'; text = `${mine ? 'Your' : 'Their'} ${nm(B, s)} is attacked ${attackers.length}× and defended ${defenders.length}×: not lost now — count again after every move.`; }
    else if (!defenders.length) { status = 'loose'; text = `${mine ? 'Your' : 'Their'} ${nm(B, s)} has no defender. Not attacked yet — loose, not lost.`; }
    else { status = 'safe'; text = `${mine ? 'Your' : 'Their'} ${nm(B, s)} is defended and not attacked.`; }
    out.push({ sq: s, mine, status, attackers, defenders, text });
  }
  return out;
}

export function dangerVision(fen: string): DangerVision {
  const B = new Board(fen); const me = B.turn as 'w' | 'b'; const opp = other(me); const items: DvItem[] = [];
  const F = cctl(fen); const pieces = pieceStatuses(B);
  /* 🔴 their threats */
  if (B.inCheck()) items.push({ layer: 'red', squares: [B.kingSq(me)], arrows: B.attackers(B.kingSq(me), opp).map(a => ({ from: a, to: B.kingSq(me), color: 'red' })), text: 'You are in check: deal with it first.' });
  for (const s of hanging(B, me)) items.push({ layer: 'red', squares: [s], arrows: B.attackers(s, opp).map(a => ({ from: a, to: s, color: 'red' })), text: `They can win your ${nm(B, s)} right now.` });
  for (const t of (F.threats || []).filter(x => x.kind !== 'hanging')) items.push({ layer: 'red', squares: t.squares, arrows: t.arrows.map(a => ({ ...a, color: 'red', dash: true })), text: `Their idea: ${t.text}` });
  /* 🔵 your chances (only moves that keep the material: a capture you would lose back is not an opportunity) */
  for (const m of B.moves()) {
    const san = B.san(m); B.make(m); const theirMoves = B.moves(); const mate = !theirMoves.length && B.inCheck(); const safe = landSafe(B, m.to, opp); B.unmake();
    if (mate) { items.push({ layer: 'blue', squares: [m.to], arrows: [{ from: m.from, to: m.to, color: 'blue' }], text: `${san}: checkmate!` }); continue; }
    if (m.captured && (val(m.captured) > val(m.piece) || safe) && val(m.captured) >= 300) items.push({ layer: 'blue', squares: [m.to], arrows: [{ from: m.from, to: m.to, color: 'blue' }], text: `${san} wins the ${pieceName(m.captured)}${safe ? '' : ' (they can take back, but you still gain)'}.` });
  }
  B.makeNull(); let mine: any = null; try { mine = cctl(B.fen()); } catch { mine = null; } B.unmakeNull();
  for (const t of (mine && mine.threats) || []) if (t.worth >= 300 && t.kind !== 'hanging') items.push({ layer: 'blue', squares: t.squares, arrows: t.arrows.map(a => ({ ...a, color: 'blue', dash: true })), text: `Your idea: ${swap(t.text)}` });
  /* 🟡 loose pieces (both sides), not attacked yet */
  /* one line per side, so the list stays readable: loose pieces are a warning, not a loss */
  for (const mine of [true, false]) { const L = pieces.filter(x => x.status === 'loose' && x.mine === mine); if (!L.length) continue;
    items.push({ layer: 'yellow', squares: L.map(x => x.sq), arrows: [], text: `${mine ? 'Your' : 'Their'} undefended piece${L.length === 1 ? '' : 's'} (loose, not attacked yet): ${L.map(x => nm(B, x.sq)).join(', ')}.` }); }
  /* 🟢 safe squares for your attacked pieces, and your defenders of attacked pieces */
  for (const p of pieces.filter(x => x.mine && (x.status === 'hanging' || x.status === 'attacked-defended'))) {
    const runs = B.moves().filter(m => m.from === p.sq && !m.captured).filter(m => { B.make(m); const ok = !B.attackers(m.to, opp).length; B.unmake(); return ok; }).map(m => m.to);
    if (runs.length && p.status === 'hanging') items.push({ layer: 'green', squares: runs.slice(0, 6), arrows: runs.slice(0, 3).map(t => ({ from: p.sq, to: t, color: 'green', dash: true })), text: `Safe squares for your ${nm(B, p.sq)}: ${runs.slice(0, 6).map(sqName).join(', ')}.` });
    if (p.defenders.length) items.push({ layer: 'green', squares: p.defenders, arrows: p.defenders.map(d => ({ from: d, to: p.sq, color: 'green' })), text: `Defenders of your ${nm(B, p.sq)}: ${p.defenders.map(d => nm(B, d)).join(', ')}.` });
  }
  const reds = items.filter(i => i.layer === 'red').length, blues = items.filter(i => i.layer === 'blue').length;
  const summary = B.inCheck() ? 'You are in check.' : reds ? `${reds} danger${reds === 1 ? '' : 's'} for you right now.` : blues ? 'No immediate danger — and you have a chance.' : 'No immediate danger and no tactic: a quiet position. That is useful to know too.';
  return { me, items, pieces, summary };
}

/** X-ray: every rook / bishop / queen line, through the first piece in the way, to what stands behind it.
    Solid = the piece attacks it now; dashed = an attack hidden behind a blocker (the blocker is made transparent). */
export function xrayView(fen: string): { arrows: { from: number; to: number; color: string; dash?: boolean }[]; ghost: number[]; text: string[] } {
  const B = new Board(fen); const arrows: any[] = []; const ghost = new Set<number>(); const text: string[] = [];
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p) continue; const t = p.toLowerCase(); if (!'rbq'.includes(t)) continue; const c = colorOf(p);
    const dirs = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const d of dirs) {
      const hits: number[] = []; for (const x of RAYS[s][d]) { if (B.b[x]) { hits.push(x); if (hits.length === 2) break; } }
      const [first, second] = hits; if (first === undefined) continue;
      if (colorOf(B.b[first]) !== c) arrows.push({ from: s, to: first, color: c === 'w' ? 'blue' : 'red' });
      if (second !== undefined && colorOf(B.b[second]) !== c && (val(B.b[second]) >= 300 || B.b[second].toLowerCase() === 'k')) {
        arrows.push({ from: s, to: second, color: 'xray', dash: true }); ghost.add(first);
        text.push(`${c === 'w' ? 'White' : 'Black'}’s ${nm(B, s)} looks through the ${nm(B, first)} at the ${nm(B, second)}.`);
      }
    }
  }
  return { arrows, ghost: [...ghost], text };
}
export { uci };
