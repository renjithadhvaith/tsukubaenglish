// @ts-nocheck -- registry over lessonData (ts-nocheck); checked in lessons.test.ts
/* 🎭 Chess Lesson Theatre: lesson lookup, compiled-lesson cache, the Two Timelines builder, and the bridge to the Chess
   Mastery skills (which theatre lessons teach a skill). */
import { LESSONS, FEN, TRAP_MOVES, TRAP_BAD, TRAP_GOOD } from './lessonData';
import { compile, type Compiled, type Ev, type Lesson } from './lessonScript';

export { LESSONS };
export const lessonById = (id: string): Lesson | undefined => LESSONS.find(l => l.id === id);
const cache = new Map<string, Compiled>();
/** a lesson compiled once (compiling plays every move through the rules engine) */
export function compiledLesson(id: string): Compiled {
  const hit = cache.get(id); if (hit) return hit;
  const L = lessonById(id); if (!L) throw new Error(`no lesson "${id}"`);
  const C = compile(id, L.id === 'timelines' ? timelinesScript() : [...L.script, ...practiceScript(L)]); cache.set(id, C); return C;
}
/** PRACTISE: after the demonstration, a NEW position with the same idea, solved with hints (guided practice) */
export function practiceScript(L: Lesson): Ev[] {
  const out: Ev[] = [];
  (L.practice || []).forEach((p, i) => {
    out.push({ t: 'phase', p: 'practise' } as Ev, { t: 'scene', fen: p.fen, label: 'Practice' } as Ev,
      { t: 'say', text: i === 0 ? 'Now you. A NEW position with the same idea — the board is different, the pattern is the same.' : 'One more new position.', tsu: 'encourage' } as Ev,
      { t: 'ask', ask: { id: `pr-${L.id}-${i}`, kind: 'move', q: p.q, sol: p.sol, grade: p.grade, hints: p.hints, hintSq: p.hintSq, wrong: p.wrong, nope: p.nope, skill: L.skills[0] } } as Ev,
      { t: 'move', m: p.sol[0], key: true, expect: p.expect } as Ev);
    (p.then || []).forEach(m => out.push({ t: 'move', m } as Ev));
    if (p.finish) out.push({ t: 'ask', ask: { id: `pr-${L.id}-${i}-b`, kind: 'move', q: p.finish.q, sol: p.finish.sol, hints: p.finish.hints, nope: 'Check every check first: which one leaves the king no square at all?', skill: L.skills[0] } } as Ev, { t: 'move', m: p.finish.sol[0], key: true } as Ev);
    out.push({ t: 'say', text: p.explain, tsu: 'trophy' } as Ev);
  });
  return out;
}
/** theatre lessons that teach a Chess Mastery skill (for the 🏆 skill page) */
export const lessonsForSkill = (skill: string): Lesson[] => LESSONS.filter(l => l.skills.includes(skill));
/** rough watching time in minutes (the compiled timeline at 1×, plus thinking time for each question) */
export function minutesOf(id: string): number {
  const L = lessonById(id); if (!L || L.mode === 'tool') return 5;
  const C = compiledLesson(id); return Math.max(3, Math.round((C.dur + C.asks.length * 25000) / 60000));
}

export type TimelineSpec = {
  fen: string; setup?: string[]; left: string[]; right: string[];
  leftTitle: string; rightTitle: string; intro: string; notes?: { ply: number; left?: string; right?: string }[]; outro: string;
  ask?: { afterPly: number; q: string; choices: { label: string; ok: boolean; why: string }[]; hints: string[] };
};
/** two boards that start from the same position and play two real lines side by side, one move pair at a time */
export function twoTimelines(S: TimelineSpec): Ev[] {
  const ev: Ev[] = [
    { t: 'scene', fen: S.fen, moves: S.setup, board: 0 } as Ev, { t: 'scene', fen: S.fen, moves: S.setup, board: 1, par: true } as Ev,
    { t: 'say', text: S.intro, tsu: 'intro' } as Ev,
  ];
  const n = Math.max(S.left.length, S.right.length);
  for (let i = 0; i < n; i++) {
    const L = S.left[i], R = S.right[i];
    if (L) ev.push({ t: 'move', m: L, board: 0, key: i === 0 } as Ev);
    if (R) ev.push({ t: 'move', m: R, board: 1, key: i === 0, par: !!L } as Ev);
    const note = (S.notes || []).find(x => x.ply === i);
    if (note && note.left) ev.push({ t: 'say', text: `◀ ${note.left}`, tsu: 'point' } as Ev);
    if (note && note.right) ev.push({ t: 'say', text: `▶ ${note.right}`, tsu: 'explain' } as Ev);
    if (S.ask && S.ask.afterPly === i) ev.push({ t: 'ask', ask: { id: 'tl-ask', kind: 'choice', q: S.ask.q, choices: S.ask.choices, hints: S.ask.hints } } as Ev);
  }
  ev.push({ t: 'say', text: S.outro, tsu: 'trophy' } as Ev);
  return ev;
}
/** the default Two Timelines lesson: the Blackburne–Shilling trap (a real, well-known opening line) */
export function timelinesScript(): Ev[] {
  return twoTimelines({
    fen: FEN.start, setup: TRAP_MOVES, left: TRAP_BAD, right: TRAP_GOOD, leftTitle: '❌ The greedy move: 4.Nxe5?', rightTitle: '✅ The better move: 4.Nxd4',
    intro: 'Same position on both boards: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4. On the left White grabs a pawn; on the right White trades knights.',
    notes: [
      { ply: 0, left: 'Left: 4.Nxe5 takes a pawn…', right: 'Right: 4.Nxd4 removes Black’s active knight.' },
      { ply: 1, left: 'Left: ...Qg5! attacks the knight AND the g2 pawn.', right: 'Right: Black takes back. Nothing is hanging.' },
      { ply: 3, left: 'Left: the queen crashes into g2 and the rook is attacked.' },
      { ply: 7, left: 'Left: ...Nf3 is checkmate.', right: 'Right: a normal game, both sides developing.' },
    ],
    ask: { afterPly: 1, q: 'Left board: what is Black’s queen attacking now?', hints: ['Follow the queen’s lines from g5.'],
      choices: [{ label: 'The knight on e5 and the pawn on g2', ok: true, why: 'Yes — two targets, and g2 opens the way to the rook.' }, { label: 'Nothing, it is just developing', ok: false, why: 'Look again: g5–e5 along the rank, g5–g2 down the file.' }] },
    outro: 'Same start, two futures: one greedy pawn grab ended in checkmate. Always look at their best reply before you take.',
  });
}
