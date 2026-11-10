// @ts-nocheck -- checked by radar.test.ts (why-missed, puzzles, drills, bot, blink); strict index-signature style skipped
/* 🏋️ Blunder Radar training (Nov 2026, v8):
   • 🔍 Why did I miss it?  blind spot (names the exact shape) · time pressure · tunnel vision · overcomplication · opening gap · defender miscount · king safety
   • 🧩 Shape drills       your own missed positions + checked built-in puzzles for each shape
   • ⚔️ Radar Sparring bot 🐣 Chick · 🦊 Fox · 😈 Nemesis (picks, among good moves, the one that sets up the shape YOU miss most)
   • 👁️ Blink test         memory questions about a position you saw for 2–4 seconds */
import { Board, other, val, pieceName, colorOf, sqName, uci, type Move } from './chess';
import { cctl, reviewMove, type Review } from './coach';
import { analyse, scoreMove } from './engine';
import { book } from './openings';
import { complexMove, pinnedPieces, overloaded } from './radarThink';
import { dangerMap, shapesOfTypes, SHAPES, type Shape } from './dangerMap';

const nm = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const swap = (t: string) => t.replace(/\b(your|their|Your|Their)\b/g, w => ({ your: 'their', their: 'your', Your: 'Their', Their: 'Your' } as any)[w]);

/* ======================== 🔍 why did I miss it? ======================== */
export type WhyId = 'blind' | 'time' | 'tunnel' | 'overcomp' | 'opening' | 'miscount' | 'king';
export const WHY: Record<WhyId, { icon: string; en: string; ja: string; fix: string }> = {
  blind: { icon: '🙈', en: 'Visual blind spot', ja: '見えていなかった', fix: 'Train the shape: 🧩 Shape drill and 👁️ Blink.' },
  time: { icon: '⏰', en: 'Time-pressure failure', ja: '時間に追われた', fix: 'Save time early. With little time, play simple safe moves and still ask “their best reply?”.' },
  tunnel: { icon: '🔭', en: 'Tunnel vision', ja: '自分の攻めしか見ていない', fix: 'Before your own idea, ask: what is my opponent threatening?' },
  overcomp: { icon: '🌀', en: 'Overcomplication', ja: '複雑にしすぎ', fix: 'If you cannot see their best reply, choose the simple safe move.' },
  opening: { icon: '📖', en: 'Opening-knowledge gap', ja: 'オープニングの知識不足', fix: 'Learn this opening’s first moves in 📖 Openings.' },
  miscount: { icon: '🧮', en: 'Defender miscount', ja: '守りの数え間違い', fix: 'Count attackers and defenders. A stuck or busy defender does not count!' },
  king: { icon: '🏠', en: 'King-safety failure', ja: 'キングの安全', fix: 'Give your king an escape square and count the attackers near it.' },
};
/** the reason behind one mistake, with the exact visual trigger. `cat` is the main category from radarStats. */
export function whyMissed(rev: Review, fen: string, cat: string, ctx: { clkLeft?: number; spent?: number } = {}): { id: WhyId; text: string; shape: Shape | null } | null {
  if (!['inaccuracy', 'mistake', 'blunder'].includes(rev.label)) return null;
  let shape: Shape | null = shapesOfTypes(rev.types, rev.pattern)[0] || null;
  const A = new Board(fen); const me = A.turn; A.make(rev.played); const after = A.fen();
  /* what the opponent could use after my move = their chances in their own danger map */
  let trigger = '';
  try { const D = dangerMap(after); const g = D.items.filter(i => i.layer === 'green');
    const R = rev.reply;
    const mateIt = rev.types.includes('mate') ? g.find(i => i.shape === 'mate' || i.shape === 'backdoor') : null; const tg = g.filter(i => i.shape !== 'hole');
    const hit = mateIt || (R && (tg.find(i => i.squares.includes(R.to)) || tg.find(i => i.arrows.some(a => a.to === R.to)))) || tg.find(i => shape && i.shape === shape) || (R && tg.find(i => i.arrows.some(a => a.from === R.from))) || null;
    if (hit) { trigger = swap(hit.text).replace(/^\w/, c => c.toLowerCase()); if (hit.shape !== 'free' || !shape) shape = hit.shape; }
  } catch { /* */ }
  if (!trigger && rev.deep?.missed) trigger = String(rev.deep.missed.a).replace(/^(Yes|No)[:,.]\s*/i, '');
  const sname = shape ? `${SHAPES[shape].icon} ${SHAPES[shape].name.toLowerCase()}` : 'reply';
  if (cat === 'time') return { id: 'time', text: `You had ${ctx.clkLeft !== undefined ? Math.round(ctx.clkLeft) + ' seconds' : 'very little time'} and skipped the “their best reply” check${rev.replySan ? ` (${rev.replySan})` : ''}.`, shape };
  if (cat === 'tunnel') return { id: 'tunnel', text: `You focused on your own idea (${rev.playedSan}) and missed their ${sname}${trigger ? `: ${trigger}` : '.'}`, shape };
  if (cat === 'overcomp') return { id: 'overcomp', text: `You chose ${complexMove(fen, rev.played) || 'a complicated move'} instead of a simple safe move${rev.bestSan ? ` like ${rev.bestSan}` : ''}.`, shape };
  if (cat === 'opening') { const bk = (book()!.get(fen.split(' ').slice(0, 4).join(' ')) || [])[0]; let bs = ''; if (bk) { const B = new Board(fen); const m = B.moves().find(x => uci(x) === bk.uci); if (m) bs = B.san(m); } return { id: 'opening', text: `You left the opening plan here${bs ? `: the main-line move was ${bs}` : ''}.`, shape }; }
  /* defender miscount: the piece they win HAD a defender, but it was stuck, busy, or outnumbered */
  const R = rev.reply; if (R && R.captured) {
    const C = new Board(after); const s = R.to; const def = C.attackers(s, me); const att = C.attackers(s, other(me));
    if (def.length) {
      const pin = def.find(d => pinnedPieces(C, me).includes(d)); const busy = def.find(d => overloaded(C, me).some(o => o.s === d));
      if (pin !== undefined) return { id: 'miscount', text: `You thought your ${nm(C, pin)} defended the ${pieceName(C.b[s])} on ${sqName(s)}, but it was stuck (pinned).`, shape: 'stuck' };
      if (busy !== undefined) return { id: 'miscount', text: `Your ${nm(C, busy)} had two jobs, so it could not really defend ${sqName(s)}.`, shape: 'overload' };
      if (att.length > def.length || Math.min(...att.map(a => val(C.b[a]))) < val(C.b[s])) return { id: 'miscount', text: `On ${sqName(s)}: ${att.length} attacker${att.length > 1 ? 's' : ''} against ${def.length} defender${def.length > 1 ? 's' : ''}${att.length <= def.length ? ', and a cheaper piece attacks it' : ''}. Count again!`, shape };
    }
  }
  if (shape === 'backdoor' || shape === 'king' || shape === 'mate' || rev.types.includes('king')) return { id: 'king', text: `Your king ${shape === 'backdoor' ? 'had no escape square on the back rank' : 'was too open'}${trigger ? `: ${trigger}` : '.'}`, shape };
  if (!shape && !trigger) return null;
  const fast = cat === 'attention' ? `You moved fast${ctx.spent !== undefined ? ` (${Math.round(ctx.spent)} s)` : ''} and did not notice: ` : 'You did not notice: ';
  return { id: 'blind', text: fast + (trigger || `their ${sname}`), shape };
}

/* ======================== 🧩 shape drills ======================== */
export type Puzzle = { id: string; shape: Shape; fen: string; sol: string[]; title: string; hint: string };
/** built-in puzzles (each checked by the engine in radar.test.ts: the solution wins at least 2.5 pawns or mates) */
export const PUZZLES: Puzzle[] = [
  { id: 'd1', shape: 'double', fen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1', sol: ['d5e7'], title: 'Knight jump', hint: 'Which square does your knight hit the king AND the queen from?' },
  { id: 'd2', shape: 'double', fen: '4k3/8/2n1b3/8/3P4/8/8/3QK3 w - - 0 1', sol: ['d4d5'], title: 'Pawn fork', hint: 'A pawn attacks two squares diagonally. Find two pieces side by side.' },
  { id: 'd3', shape: 'double', fen: '6k1/3q1p1p/6p1/8/4N3/8/5PPP/6K1 w - - 0 1', sol: ['e4f6'], title: 'Knight jump 2', hint: 'Find ONE knight square that checks the king and attacks the queen.' },
  { id: 's1', shape: 'stuck', fen: '4k3/8/4n3/8/3P4/8/8/4RK2 w - - 0 1', sol: ['d4d5'], title: 'Attack the stuck piece', hint: 'The knight cannot move (your rook sees the king behind it). Attack it with something small.' },
  { id: 's2', shape: 'stuck', fen: '4k3/1p6/2n5/1B6/3P4/8/8/4K3 w - - 0 1', sol: ['d4d5'], title: 'Pile up on the pin', hint: 'The knight is stuck in front of the king. Hit it with a pawn.' },
  { id: 's3', shape: 'stuck', fen: '4k3/8/8/4q3/8/8/5KPP/R7 w - - 0 1', sol: ['a1e1'], title: 'Make the queen stuck', hint: 'Put a rook on the line where the queen stands in front of the king.' },
  { id: 'l1', shape: 'lined', fen: '4k2q/8/8/8/8/8/5PP1/R5K1 w - - 0 1', sol: ['a1a8'], title: 'Rook through the line', hint: 'King and queen on the same rank. Check the king, and the queen behind it falls.' },
  { id: 'l2', shape: 'lined', fen: 'q7/8/2k5/8/8/3B4/8/4K3 w - - 0 1', sol: ['d3e4'], title: 'Bishop through the line', hint: 'King and queen on one diagonal. Check from the other end!' },
  { id: 'l3', shape: 'lined', fen: '3q4/8/8/8/3k4/8/8/R3K3 w - - 0 1', sol: ['a1d1'], title: 'Up the file', hint: 'King in front, queen behind, same file.' },
  { id: 'h1', shape: 'hidden', fen: '4k3/8/8/1q6/4N3/8/8/4R1K1 w - - 0 1', sol: ['e4c3', 'e4d6'], title: 'Knight steps aside', hint: 'Your rook looks at the king through your knight. Move the knight with a second threat.' },
  { id: 'h2', shape: 'hidden', fen: '7q/8/4k3/8/3P4/8/8/B3K3 w - - 0 1', sol: ['d4d5'], title: 'Pawn steps forward', hint: 'Your bishop looks at the queen through your own pawn. Move the pawn WITH CHECK.' },
  { id: 'h3', shape: 'hidden', fen: 'q3k3/8/8/8/4B3/8/8/4R1K1 w - - 0 1', sol: ['e4a8'], title: 'Bishop steps aside', hint: 'Your bishop blocks your rook’s line to the king. Where can the bishop go with a capture?' },
  { id: 'b1', shape: 'backdoor', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: ['d1d8'], title: 'Back door 1', hint: 'The king has no escape square.' },
  { id: 'b2', shape: 'backdoor', fen: '6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1', sol: ['e1e8'], title: 'Back door 2', hint: 'Can your queen reach the back rank?' },
  { id: 'b3', shape: 'backdoor', fen: '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1', sol: ['d1d8'], title: 'Back door 3', hint: 'Take the only guard of the back rank.' },
  { id: 'f1', shape: 'loose', fen: '4k3/8/8/8/1b6/8/8/3Q1K2 w - - 0 1', sol: ['d1a4'], title: 'Loose pieces drop off', hint: 'Check the king AND attack the piece with no defender.' },
  { id: 'f2', shape: 'loose', fen: '6k1/6pp/8/n7/8/8/6PP/3Q2K1 w - - 0 1', sol: ['d1d5'], title: 'Check + loose knight', hint: 'A queen check that also looks at the loose knight.' },
  { id: 'f3', shape: 'loose', fen: 'k7/7n/8/8/8/8/4Q3/6K1 w - - 0 1', sol: ['e2e4'], title: 'Diagonal double', hint: 'One diagonal to the king, another to the loose knight.' },
];
export const DRILL_SHAPES: Shape[] = ['double', 'stuck', 'lined', 'hidden', 'backdoor', 'loose'];
const motifToShape = (m: string): Shape | null => (/fork/.test(m) ? 'double' : m === 'pin/skewer' ? 'stuck' : m === 'discovered attack' ? 'hidden' : m === 'back-rank mate' ? 'backdoor' : m === 'hanging piece' ? 'loose' : null);
/** the shape YOU miss most (from the mistake records), for the report button and the Nemesis bot */
export function topShape(recs: any[]): Shape | null {
  const c: Record<string, number> = {}; for (const r of recs) { const s = (r.shape as Shape) || motifToShape(r.motif || ''); if (s && DRILL_SHAPES.includes(s)) c[s] = (c[s] || 0) + 1; }
  const k = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; return (k as Shape) || null;
}
export type DrillItem = { fen: string; shape: Shape; title: string; hint: string; sol: string[]; own: boolean; from?: string };
/** your own missed positions for this shape first, then built-in puzzles (max n) */
export function drillPool(recs: any[], shape: Shape, n = 6): DrillItem[] {
  const own: DrillItem[] = []; const seen = new Set<string>();
  for (const r of recs) { const s = (r.shape as Shape) || motifToShape(r.motif || ''); if (s !== shape || !r.fen || !r.best) continue; const k = r.fen.split(' ').slice(0, 4).join(' '); if (seen.has(k)) continue; seen.add(k);
    own.push({ fen: r.fen, shape, title: `From your game (move ${r.moveNo})`, hint: r.lesson || SHAPES[shape].look, sol: [r.best], own: true, from: r.opening }); }
  const built = PUZZLES.filter(p => p.shape === shape).map(p => ({ fen: p.fen, shape, title: p.title, hint: p.hint, sol: p.sol, own: false }));
  return [...own.slice(0, Math.max(2, n - built.length)), ...built].slice(0, n);
}
/** is the drill move right? (the listed solution, or any move the engine rates as good as it) */
export function drillOk(it: DrillItem, m: Move): { ok: boolean; rev: Review } {
  const rev = reviewMove(it.fen, m); const exact = it.sol.includes(uci(m));
  return { ok: exact || (!it.own && rev.label === 'best') || (it.own && (rev.label === 'best' || rev.label === 'good')), rev };
}

/* ======================== ⚔️ sparring bots ======================== */
export type Bot = 'chick' | 'fox' | 'nemesis';
export const BOTS: Record<Bot, { icon: string; name: string; ja: string; desc: string }> = {
  chick: { icon: '🐣', name: 'Chick', ja: 'ひよこ', desc: 'Makes mistakes. Good for the first games.' },
  fox: { icon: '🦊', name: 'Fox', ja: 'きつね', desc: 'Plays solid moves and takes free pieces.' },
  nemesis: { icon: '😈', name: 'Nemesis', ja: 'ネメシス', desc: 'Studies YOUR mistakes and sets up the shape you miss most.' },
};
const rnd = (n: number, seed?: () => number) => Math.floor((seed ? seed() : Math.random()) * n);
/** the bot's move. Nemesis: among moves close to the best, prefer the one that leaves the student facing `target`. */
export function botMove(fen: string, bot: Bot, target: Shape | null = null, seed?: () => number): { m: Move | null; taunt: string } {
  const B = new Board(fen); const legal = B.moves(); if (!legal.length) return { m: null, taunt: '' };
  if (bot === 'chick') {
    const scored = legal.map(m => ({ m, s: scoreMove(fen, m, { maxDepth: 1, ms: 15 }).score })).sort((a, b) => b.s - a.s);
    const pool = scored.filter(x => x.s >= scored[0].s - 220); const pick = rnd(3, seed) === 0 ? pool[rnd(pool.length, seed)] : scored[Math.min(scored.length - 1, rnd(Math.min(3, scored.length), seed))];
    return { m: pick.m, taunt: '' };
  }
  if (bot === 'fox') {
    const top = analyse(fen, { maxDepth: 3, ms: 350 }); const cands = legal.map(m => ({ m, s: scoreMove(fen, m, { maxDepth: 2, ms: 25 }).score })).sort((a, b) => b.s - a.s);
    const pool = cands.filter(x => x.s >= cands[0].s - 35); const pick = rnd(4, seed) === 0 && pool.length > 1 ? pool[rnd(pool.length, seed)].m : top.best || cands[0].m;
    return { m: pick, taunt: '' };
  }
  const top = analyse(fen, { maxDepth: 4, ms: 500 });
  const cands = legal.map(m => ({ m, s: scoreMove(fen, m, { maxDepth: 2, ms: 25 }).score })).sort((a, b) => b.s - a.s).slice(0, 6);
  if (top.best && !cands.some(c => uci(c.m) === uci(top.best!))) cands.unshift({ m: top.best, s: cands[0] ? cands[0].s : 0 });
  const bestS = Math.max(...cands.map(c => c.s));
  let pick = top.best || cands[0].m; let pressure = 0;
  if (target) for (const c of cands.filter(c => c.s >= bestS - 60)) {
    const A = new Board(fen); A.make(c.m); let n = 0;
    try { n = dangerMap(A.fen()).items.filter(i => (i.layer === 'red' || i.layer === 'orange') && (i.shape === target || (target === 'loose' && i.shape === 'free'))).length; } catch { /* */ }
    if (n > pressure) { pressure = n; pick = c.m; }
  }
  const T = target ? SHAPES[target] : null;
  return { m: pick, taunt: pressure && T ? `😈 Nemesis: I know you miss ${T.icon} ${T.name}s… look closely!` : '' };
}
/** PGN for a sparring game (so the normal Blunder Report can open it) */
export function sparPGN(sans: string[], you: 'w' | 'b', bot: Bot, result: string, startFen?: string): string {
  const d = new Date(); const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  const name = `${BOTS[bot].icon} ${BOTS[bot].name}`; const H: Record<string, string> = { Event: 'Radar Sparring', Site: 'Blunder Radar', Date: date, White: you === 'w' ? 'You' : name, Black: you === 'b' ? 'You' : name, Result: result };
  if (startFen) { H.SetUp = '1'; H.FEN = startFen; }
  const B = new Board(startFen); let txt = '';
  sans.forEach((s, i) => { if (B.turn === 'w') txt += `${B.full}. `; else if (i === 0) txt += `${B.full}... `; txt += s + ' '; const m = B.parse(s); if (m) B.make(m); });
  return Object.entries(H).map(([k, v]) => `[${k} "${v}"]`).join('\n') + '\n\n' + txt + result;
}
/** game over? */
export function gameOver(fen: string, plies: number): { over: boolean; result: string; why: string } {
  const B = new Board(fen); const n = B.moves().length;
  if (!n && B.inCheck()) return { over: true, result: B.turn === 'w' ? '0-1' : '1-0', why: 'Checkmate!' };
  if (!n) return { over: true, result: '1/2-1/2', why: 'Stalemate.' };
  const pieces = B.b.filter(Boolean).map(p => p.toLowerCase()).sort().join('');
  if (['kk', 'bkk', 'kkn'].includes(pieces)) return { over: true, result: '1/2-1/2', why: 'Not enough pieces to mate.' };
  if (B.half >= 100) return { over: true, result: '1/2-1/2', why: '50-move rule.' };
  if (plies >= 160) return { over: true, result: '1/2-1/2', why: 'Long game: we stop here.' };
  return { over: false, result: '*', why: '' };
}
/** ⚔️ the scan before each move: one danger and one chance */
export function scanCheck(fen: string, danger: number | 'none', chance: number | 'none') {
  const D = dangerMap(fen); const bad = D.items.filter(i => i.layer !== 'green'); const good = D.items.filter(i => i.layer === 'green');
  const big = bad.filter(i => i.layer === 'red' || i.layer === 'orange');
  const dItem = danger === 'none' ? null : bad.find(i => i.squares.includes(danger) || i.arrows.some(a => a.from === danger || a.to === danger));
  const cItem = chance === 'none' ? null : good.find(i => i.squares.includes(chance) || i.arrows.some(a => a.from === chance || a.to === chance));
  return { D, dangerOk: danger === 'none' ? !big.length : !!dItem, chanceOk: chance === 'none' ? !good.length : !!cItem, dItem: dItem || big[0] || bad[0] || null, cItem: cItem || good[0] || null };
}

/* ======================== 👁️ blink test ======================== */
export type BlinkQ = { kind: 'loose' | 'free' | 'double' | 'stuck' | 'checks' | 'count' | 'where'; q: string; ja: string; multi: boolean; answer: number[]; num?: number; options?: number[]; shape?: Shape; explain: string };
/** one question about this position (side to move = "you"); null when nothing fits */
export function blinkQuestion(fen: string, level: 'easy' | 'normal' | 'hard', seed?: () => number): BlinkQ | null {
  const B = new Board(fen); const me = B.turn; const opp = other(me); const F = cctl(fen); let D: any = null; try { D = dangerMap(fen, F); } catch { return null; }
  const qs: BlinkQ[] = [];
  /* loose pieces that matter: the ones one enemy move can attack (the Danger Map's 🟡), not rooks still sleeping in the corner */
  const loose = Array.from(new Set(D.items.filter((i: any) => i.shape === 'loose' && i.layer !== 'green').map((i: any) => i.squares[0]))).filter((s: number) => B.b[s] && B.b[s].toLowerCase() !== 'p') as number[];
  if (loose.length >= 1 && loose.length <= 3) qs.push({ kind: 'loose', q: `Tap ALL of your pieces with no defender that one enemy move could attack (not pawns). There ${loose.length === 1 ? 'was 1' : `were ${loose.length}`}.`, ja: '守られていない自分の駒をぜんぶタップ！', multi: true, answer: loose, shape: 'loose', explain: `🟡 Loose: your ${loose.map(s => nm(B, s)).join(', ')}.` });
  const free = F.weak.filter(s => !isNaN(s)); if (free.length >= 1 && free.length <= 2) qs.push({ kind: 'free', q: 'Which of your pieces could they take and WIN? Tap it.', ja: 'タダで取られそうな駒は？', multi: free.length > 1, answer: free, shape: 'free', explain: `🎁 Free: your ${free.map(s => nm(B, s)).join(', ')}.` });
  const dbl = D.items.find((i: any) => i.layer === 'red' && i.shape === 'double'); if (dbl && dbl.arrows[0]) qs.push({ kind: 'double', q: 'Their piece can jump to ONE square and hit two of yours. Tap that square.', ja: '相手が両取りできるマスは？', multi: false, answer: [dbl.arrows[0].to], shape: 'double', explain: `🍴 ${dbl.text}` });
  const stuck = D.items.find((i: any) => i.shape === 'stuck' && i.layer !== 'green'); if (stuck) qs.push({ kind: 'stuck', q: 'One of your pieces is STUCK in front of a bigger piece. Tap it.', ja: '動けない（ピンされた）駒は？', multi: false, answer: [stuck.squares[0]], shape: 'stuck', explain: `🧷 ${stuck.text}` });
  if (!F.inCheck && level !== 'easy') { const n = Math.min(3, F.checks.length); qs.push({ kind: 'checks', q: 'How many checks did your opponent have?', ja: '相手のチェックはいくつ？', multi: false, answer: [], num: n, options: [0, 1, 2, 3], shape: 'check', explain: F.checks.length ? `➕ Their checks: ${F.checks.map(c => c.san).join(', ')}.` : '➕ No checks.' }); }
  const theirs = B.b.map((p, s) => (p && colorOf(p) === opp && p.toLowerCase() !== 'p' && p.toLowerCase() !== 'k' ? s : -1)).filter(s => s >= 0);
  if (theirs.length >= 2 && theirs.length <= 7) qs.push({ kind: 'count', q: `How many ${opp === 'w' ? 'white' : 'black'} pieces were there (not pawns, not the king)?`, ja: '相手の駒（ポーン・キング以外）はいくつ？', multi: false, answer: [], num: theirs.length, options: [theirs.length - 2, theirs.length - 1, theirs.length, theirs.length + 1].filter(x => x >= 0), explain: `🔢 They had ${theirs.length}: ${theirs.map(s => pieceName(B.b[s])).join(', ')}.` });
  const q = B.b.findIndex(p => p === (opp === 'w' ? 'Q' : 'q')); if (q >= 0) qs.push({ kind: 'where', q: 'Where was their QUEEN? Tap the square.', ja: '相手のクイーンはどこ？', multi: false, answer: [q], explain: `👑 Their queen was on ${sqName(q)}.` });
  if (!qs.length) return null;
  /* tactical questions are worth more: prefer them, but keep some easy memory questions for fun */
  const tactical = qs.filter(x => ['loose', 'free', 'double', 'stuck'].includes(x.kind));
  const pool = tactical.length && rnd(level === 'easy' ? 2 : 4, seed) !== 0 ? tactical : qs;
  return pool[rnd(pool.length, seed)];
}
/** grade a blink answer (multi: all and only the right squares) */
export function blinkGrade(Q: BlinkQ, taps: number[], num?: number): { ok: boolean; right: number[]; missed: number[]; wrong: number[] } {
  if (Q.num !== undefined) return { ok: num === Q.num, right: [], missed: [], wrong: [] };
  const right = taps.filter(s => Q.answer.includes(s)); const wrong = taps.filter(s => !Q.answer.includes(s)); const missed = Q.answer.filter(s => !taps.includes(s));
  return { ok: !wrong.length && !missed.length, right, missed, wrong };
}
export const BLINK_LEVELS = { easy: { icon: '🐣', name: 'Easy', secs: 4, ghost: true }, normal: { icon: '🦉', name: 'Normal', secs: 3, ghost: false }, hard: { icon: '🦅', name: 'Hard', secs: 2, ghost: false } };
export const BLINK_RANKS = [{ min: 0, icon: '😴', name: 'Sleepy Owl', ja: 'ねむいフクロウ' }, { min: 400, icon: '🐱', name: 'Cat Eyes', ja: 'ネコの目' }, { min: 900, icon: '🦅', name: 'Hawk Eye', ja: 'タカの目' }, { min: 1500, icon: '🥷', name: 'Radar Ninja', ja: 'レーダー忍者' }];
export const blinkRank = (score: number) => BLINK_RANKS.filter(r => score >= r.min).pop()!;
