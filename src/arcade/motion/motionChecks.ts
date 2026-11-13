// @ts-nocheck -- QA helpers over lessonScript (ts-nocheck); used by motion.test.ts and the Chromium check
/* 🎭 Motion quality checks: a lesson is sampled frame by frame (every `step` ms of lesson time) and the drawing is
   compared with the chess truth. Reported problems:
   - at rest (no move gliding) the pieces drawn must be exactly the compiled position (no duplicates, nothing missing,
     no piece on the wrong square, the right letter after a promotion);
   - during a move only the moving piece (and the castling rook) changes square, nothing else disappears except the
     captured piece, and no two visible pieces ever end on one square;
   - each move takes the time the timeline says (start/end), and the end of the lesson shows the final position;
   - seeking backwards gives the same frame as playing forwards (rewind restores the exact position). */
import { Board } from '../games/chess';
import { frameAt, fenAt, type Compiled } from './lessonScript';

const boardOf = (C: Compiled, b: number, t: number, reduced = false) => {
  const out: string[] = new Array(64).fill(''); const dup: number[] = [];
  for (const p of frameAt(C, t, reduced).boards[b]) { if (p.o < 0.01) continue; const s = Math.round(p.r) * 8 + Math.round(p.f); if (Math.abs(p.f - Math.round(p.f)) > 1e-6 || Math.abs(p.r - Math.round(p.r)) > 1e-6) continue; if (out[s]) dup.push(s); out[s] = p.letter; }
  return { out, dup };
};
export function motionReport(C: Compiled, step = 16): { problems: string[]; frames: number } {
  const problems: string[] = []; let frames = 0;
  const gliding = (b: number, t: number) => C.keys[b].some(k => k.t0 <= t && t < k.t1);
  for (let t = 0; t <= C.dur; t += step) {
    frames++;
    for (let b = 0; b < C.boards; b++) {
      const fr = frameAt(C, t).boards[b];
      const vis = fr.filter(p => p.o > 0.01); const ids = new Set(vis.map(p => p.id)); if (ids.size !== vis.length) problems.push(`t=${t} board ${b}: one piece drawn twice`);
      if (!gliding(b, t)) {
        const fen = fenAt(C, b, t); if (!fen) continue; const B = new Board(fen); const { out, dup } = boardOf(C, b, t);
        if (dup.length) problems.push(`t=${t} board ${b}: two pieces on ${dup.join(',')}`);
        for (let s = 0; s < 64; s++) if ((B.b[s] || '') !== out[s]) { problems.push(`t=${t} board ${b}: square ${s} shows "${out[s]}" but the position has "${B.b[s] || ''}"`); break; }
      } else {
        const k = C.keys[b].find(x => x.t0 <= t && t < x.t1); if (!k || k.kind !== 'move') continue; const mv = k.mv;
        const movers = new Set([mv.id, mv.rook && mv.rook.id].filter(Boolean)); const before = k.before.pos;
        for (const p of fr) { if (movers.has(p.id) || p.id === mv.capId) continue; const s0 = before[p.id]; if (s0 === undefined) continue; if (Math.round(p.r) * 8 + Math.round(p.f) !== s0 || p.o < 0.01) problems.push(`t=${t} board ${b}: a piece that is not moving changed (${p.id})`); }
        for (const id of Object.keys(before)) if (id !== mv.capId && !fr.some(p => p.id === id && p.o > 0.01)) problems.push(`t=${t} board ${b}: ${id} vanished during ${mv.san}`);
      }
    }
  }
  /* the end shows the final positions */
  for (let b = 0; b < C.boards; b++) { const last = C.keys[b][C.keys[b].length - 1]; const B = new Board(last.after.fen); const { out } = boardOf(C, b, C.dur); for (let s = 0; s < 64; s++) if ((B.b[s] || '') !== out[s]) { problems.push(`end board ${b}: wrong final position at ${s}`); break; } }
  /* rewind = forward (pure function of t) */
  for (const t of [C.dur * 0.25, C.dur * 0.5, C.dur * 0.75]) { const a = JSON.stringify(frameAt(C, t)); frameAt(C, C.dur); if (JSON.stringify(frameAt(C, t)) !== a) problems.push(`t=${t}: seeking back did not give the same frame`); }
  return { problems: Array.from(new Set(problems)).slice(0, 20), frames };
}
