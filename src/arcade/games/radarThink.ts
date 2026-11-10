// @ts-nocheck -- checked by radar.test.ts (thinking tools); strict index-signature style skipped like the other game files
/* 🧠 Blunder Radar thinking tools (Nov 2026, Batch A):
   • "What changed?" — 7 answers, each with its own colour layer (opened lines blue, removed defenders orange,
     newly attacked pieces red, loose pieces yellow, king-safety risks purple)
   • "What is my opponent trying to do?"   • pinned and overloaded pieces (the richer L step)
   • free-piece warning (does my intended move give them a tactical resource?)   • simple-move reminder + simple safe moves
   • Deep Think: automatic triggers, both sides' weaknesses, 2–3 candidate moves analysed */
import { Board, other, val, sqName, pieceName, colorOf, uci, type Color, type Move } from './chess';
import { cctl, hanging, loosePieces, linesOf, reviewMove, type Facts, type Hi, type Arrow, type HiColor, type Review } from './coach';
import { analyse } from './engine';

const add = (h: Hi, s: number, c: HiColor) => { (h[s] = h[s] || []).includes(c) || h[s].push(c); };
const isMine = (B: Board, s: number, me: Color) => !!B.b[s] && colorOf(B.b[s]) === me;
const nm = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const defendersOf = (B: Board, s: number) => B.attackers(s, colorOf(B.b[s]) as Color);

/* ======================== "What changed?" ======================== */
export type ChangeId = 'line' | 'defender' | 'loose' | 'king' | 'attack' | 'motif' | 'nothing';
export const CHANGE_CHOICES: { id: ChangeId; label: string; ja: string; color: HiColor }[] = [
  { id: 'line', label: '📏 A new line opened', ja: '線が開いた', color: 'blue' },
  { id: 'defender', label: '🛡️ A defender moved away', ja: '守り駒がいなくなった', color: 'orange' },
  { id: 'loose', label: '🟡 A piece became loose', ja: '守られていない駒ができた', color: 'yellow' },
  { id: 'king', label: '👑 My king became more exposed', ja: 'キングが危なくなった', color: 'purple' },
  { id: 'attack', label: '⚔️ A new attack appeared', ja: '新しい攻撃', color: 'red' },
  { id: 'motif', label: '🍴 A tactic became possible', ja: '戦術がねらえる', color: 'purple' },
  { id: 'nothing', label: '🙂 Nothing obvious changed', ja: '特に変化なし', color: 'green' },
];
export type Change = { truth: ChangeId[]; text: Record<ChangeId, string[]>; layer: Record<ChangeId, { hi: Hi; arrows: Arrow[] }> };

function kingZone(k: number): number[] { const out = [k]; const f = k & 7, r = k >> 3; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const ff = f + df, rr = r + dr; if ((df || dr) && ff >= 0 && ff < 8 && rr >= 0 && rr < 8) out.push(rr * 8 + ff); } return out; }

/** what the opponent's last move changed (P = before their move, B = now, `me` to move) */
export function whatChanged(prevFen: string, fen: string, last: Move, F?: Facts): Change {
  const P = new Board(prevFen), B = new Board(fen); const me = B.turn, opp = other(me);
  const text: any = {}; const layer: any = {}; CHANGE_CHOICES.forEach(c => { text[c.id] = []; layer[c.id] = { hi: {}, arrows: [] }; });
  const facts = F || cctl(fen, prevFen, last);
  /* 📏 opened lines: a slider (either side, not the moved piece) now sees past the square the piece left */
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p || s === last.to || !'rbq'.includes(p.toLowerCase())) continue;
    const before = new Set(P.attacksFrom(s)); const now = B.attacksFrom(s).filter(x => !before.has(x));
    if (now.length && now.length >= 1 && P.b[s] === p) {
      const far = now.reduce((a, x) => (Math.abs((x & 7) - (s & 7)) + Math.abs((x >> 3) - (s >> 3)) > Math.abs((a & 7) - (s & 7)) + Math.abs((a >> 3) - (s >> 3)) ? x : a), now[0]);
      layer.line.arrows.push({ from: s, to: far, color: 'blue', dash: true }); now.forEach(x => add(layer.line.hi, x, 'blue'));
      const hitsMine = now.filter(x => isMine(B, x, colorOf(p) === me ? opp : me));
      text.line.push(`The ${colorOf(p) === me ? 'line of your' : 'line of their'} ${nm(B, s)} opened (it left ${sqName(last.from)} free)${hitsMine.length ? ` and now hits the ${nm(B, hitsMine[0])}` : ''}.`);
    }
  }
  /* 🛡️ removed defenders: yours captured, or THEIR moved piece stopped guarding something (a target for you!) */
  for (let s = 0; s < 64; s++) {
    if (!B.b[s] || B.b[s].toLowerCase() === 'k' || P.b[s] !== B.b[s]) continue;
    const dP = defendersOf(P, s), dB = defendersOf(B, s);
    const lost = dP.filter(d => !dB.includes(d) && (d === last.to || d === last.from));
    if (!lost.length) continue;
    const whose = colorOf(B.b[s]) === me ? 'your' : 'their';
    const relevant = whose === 'your' ? B.attackers(s, opp).length > 0 || !dB.length : !dB.length || B.attackers(s, me).length > 0;
    if (!relevant) continue; // only pieces that are now loose or attacked matter
    add(layer.defender.hi, s, 'orange'); lost.forEach(d => add(layer.defender.hi, d, 'orange'));
    if (whose === 'your' && last.captured && lost.includes(last.to)) text.defender.push(`Their capture on ${sqName(last.to)} removed a defender of your ${nm(B, s)}.`);
    else if (whose === 'their') text.defender.push(`Their ${pieceName(last.piece)} left ${sqName(last.from)}: it no longer defends their ${nm(B, s)}${dB.length ? '' : ' — it is LOOSE now (a target!)'}.`);
  }
  /* 🟡 newly loose pieces (yours = danger, theirs = target) */
  const looseNow = (c: Color) => loosePieces(B, c).filter(s => !loosePieces(P, c).includes(s) && P.b[s] === B.b[s]);
  for (const s of looseNow(me)) { add(layer.loose.hi, s, 'yellow'); text.loose.push(`Your ${nm(B, s)} has no defender now.`); }
  for (const s of looseNow(opp)) { add(layer.loose.hi, s, 'yellow'); text.loose.push(`Their ${nm(B, s)} has no defender now (a possible target).`); }
  /* 👑 king safety: more squares around your king are attacked, or check */
  const k = B.kingSq(me); const zone = kingZone(k);
  const zP = zone.filter(s => P.attacked(s, opp)).length, zB = zone.filter(s => B.attacked(s, opp));
  if (B.inCheck() || (zB.length >= zP + 2) || (zB.length >= 3 && zB.length > zP)) { zB.forEach(s => add(layer.king.hi, s, 'purple')); text.king.push(B.inCheck() ? 'Your king is in CHECK.' : `${zB.length} squares around your king are attacked now (before: ${zP}).`); }
  /* ⚔️ new attacks on your pieces */
  for (const s of facts.changedSq) { add(layer.attack.hi, s, 'red'); }
  layer.attack.arrows = facts.changedArrows.filter(a => !a.dash); text.attack = facts.changed.filter(t => /attacks|sees/.test(t) && !/^Nothing/.test(t));
  /* 🍴 a tactic is now possible against you */
  const big = facts.threats.filter(t => t.worth >= 150 && t.kind !== 'hanging');
  if (big.length) { big.slice(0, 2).forEach(t => { t.squares.forEach(s => add(layer.motif.hi, s, 'purple')); layer.motif.arrows.push(...t.arrows); text.motif.push(t.text); }); }
  const truth = (['line', 'defender', 'loose', 'king', 'attack', 'motif'] as ChangeId[]).filter(id => text[id].length);
  if (!truth.length) { truth.push('nothing'); text.nothing.push('Their move did not create anything new against you. Still check what they want next!'); }
  return { truth, text, layer };
}
/** grade the student's ticks: right ones, missed ones, wrong ones */
export function gradeChange(C: Change, picked: ChangeId[]) {
  const right = picked.filter(p => C.truth.includes(p)), wrong = picked.filter(p => !C.truth.includes(p)), missed = C.truth.filter(t => !picked.includes(t));
  const ok = right.length > 0 && wrong.length <= 1 && missed.length <= 1;
  return { ok, right, wrong, missed };
}

/* ======================== "What is my opponent trying to do?" ======================== */
export const IDEA_CHOICES = [
  { id: 'kingatk', label: '⚔️ Attack my king', ja: 'キングを攻撃' }, { id: 'material', label: '💰 Win material', ja: '駒得をねらう' },
  { id: 'tactic', label: '🍴 Set up a tactic', ja: '戦術の準備' }, { id: 'develop', label: '🐴 Develop / improve a piece', ja: '駒を活用' },
  { id: 'defend', label: '🛡️ Defend / save a piece', ja: '守る・逃げる' }, { id: 'trade', label: '🔁 Trade pieces', ja: '駒の交換' },
  { id: 'castle', label: '🏰 Make their king safe', ja: 'キングの安全' },
];
export function oppIdea(prevFen: string, fen: string, last: Move, F?: Facts): { truth: string[]; why: string[] } {
  const P = new Board(prevFen), B = new Board(fen); const me = B.turn, opp = other(me); const facts = F || cctl(fen, prevFen, last);
  const truth = new Set<string>(); const why: string[] = []; const t = last.piece.toLowerCase();
  if (last.flag === 'k' || last.flag === 'q') { truth.add('castle'); why.push('They castled: king safety and a rook to the center.'); }
  if (B.inCheck()) { truth.add('kingatk'); why.push(`It is check: they attack your king.`); }
  const k = B.kingSq(me); if (kingZone(k).filter(s => B.attacksFrom(last.to).includes(s)).length >= 2 && !B.inCheck()) { truth.add('kingatk'); why.push(`Their ${pieceName(last.piece)} on ${sqName(last.to)} now aims at squares next to your king.`); }
  if (last.captured) {
    const recapture = P.attackers(last.to, me).length > 0 || B.attackers(last.to, me).length > 0;
    if (recapture && Math.abs(val(last.captured) - val(last.piece)) <= 30) { truth.add('trade'); why.push(`They took your ${pieceName(last.captured)}: you can take back (a trade).`); }
    else { truth.add('material'); why.push(`They captured your ${pieceName(last.captured)}.`); }
  }
  if (facts.captures.some(c => c.gain > 0) || facts.weak.length) { truth.add('material'); if (facts.weak.length) why.push(`They threaten to win your ${nm(B, facts.weak[0])}.`); }
  if (facts.threats.some(x => ['fork', 'pawnfork', 'pin', 'skewer', 'discovered', 'mate', 'backrank'].includes(x.kind) && x.worth >= 150)) { truth.add('tactic'); why.push(facts.threats.find(x => x.kind !== 'hanging')!.text); }
  const wasAttacked = P.attackers(last.from, me).length > 0 && (!defendersOf(P, last.from).length || Math.min(...P.attackers(last.from, me).map(a => val(P.b[a]))) < val(last.piece));
  if (wasAttacked) { truth.add('defend'); why.push(`Their ${pieceName(last.piece)} on ${sqName(last.from)} was under attack, so it moved away.`); }
  const helped = hanging(P, opp).filter(s => !hanging(B, opp).includes(s) && s !== last.from);
  if (helped.length) { truth.add('defend'); why.push(`Their move protects their ${nm(B, helped[0])}.`); }
  const backRank = opp === 'w' ? 0 : 7;
  if ((t === 'n' || t === 'b') && (last.from >> 3) === backRank) { truth.add('develop'); why.push(`They developed a ${pieceName(last.piece)}.`); }
  if (!truth.size) { truth.add('develop'); why.push(t === 'p' && [27, 28, 35, 36].includes(last.to) ? 'They take space in the center.' : `A quiet move: their ${pieceName(last.piece)} goes to a better square.`); }
  return { truth: [...truth], why };
}

/* ======================== the richer L step: pinned + overloaded ======================== */
export function pinnedPieces(B: Board, me: Color): number[] { return linesOf(B, other(me)).filter(t => t.kind === 'pin').map(t => t.squares[0]); }
/** a defender that is the ONLY guard of two attacked pieces (it cannot do both jobs) */
export function overloaded(B: Board, me: Color): { s: number; guards: number[] }[] {
  const opp = other(me); const jobs: Record<number, number[]> = {};
  for (let s = 0; s < 64; s++) {
    if (!isMine(B, s, me) || B.b[s].toLowerCase() === 'k' || !B.attackers(s, opp).length) continue;
    const d = defendersOf(B, s); if (d.length === 1) (jobs[d[0]] = jobs[d[0]] || []).push(s);
  }
  return Object.entries(jobs).filter(([, g]) => g.length >= 2).map(([s, g]) => ({ s: +s, guards: g }));
}

/* ======================== free-piece warning + simple moves ======================== */
const TACTICAL = ['check', 'capture', 'fork', 'pin', 'discovered', 'loose', 'defender', 'mate', 'king'];
/** does the intended move give the opponent an easy check, capture, fork, discovered attack, back-rank mate or free piece? */
export function givesResource(r: Review): { yes: boolean; what: string } {
  const bad = r.label === 'mistake' || r.label === 'blunder' || (r.label === 'inaccuracy' && r.types.some(t => TACTICAL.includes(t)));
  if (!bad) return { yes: false, what: '' };
  const t = r.types.find(x => TACTICAL.includes(x));
  const what = r.types.includes('mate') ? 'a mating attack' : t === 'fork' ? 'a fork' : t === 'pin' ? 'a pin' : t === 'discovered' ? 'a discovered attack' : t === 'check' ? 'a strong check' : t === 'loose' || t === 'capture' || t === 'defender' ? (r.reply && r.reply.captured ? `a free ${pieceName(r.reply.captured)}` : 'a free piece') : 'a strong reply';
  return { yes: true, what };
}
/** a move that deserves the "simple move" reminder: sacrifice, queen move, king move, pawn break */
export function complexMove(fen: string, m: Move): string | null {
  const B = new Board(fen); const me = B.turn; const t = m.piece.toLowerCase(); const A = new Board(fen); A.make(m);
  const att = A.attackers(m.to, other(me)); const sac = att.length && m.flag !== 'k' && m.flag !== 'q' && (val(m.captured) + 50 < val(m.piece)) && (!defendersOf(A, m.to).length || Math.min(...att.map(a => val(A.b[a]))) < val(m.piece));
  if (sac) return `a sacrifice (your ${pieceName(m.piece)} can be taken on ${sqName(m.to)})`;
  if (t === 'q') return 'a queen move';
  if (t === 'k' && m.flag !== 'k' && m.flag !== 'q') return 'a king move';
  if (t === 'p' && A.attacksFrom(m.to).some(s => A.b[s] && A.b[s].toLowerCase() === 'p' && colorOf(A.b[s]) !== me)) return 'a pawn break';
  return null;
}
/** up to `n` simple, safe, improving moves (quiet, nothing left hanging, engine says OK) */
export function simpleMoves(fen: string, n = 2): { m: Move; san: string; why: string }[] {
  const B = new Board(fen); const me = B.turn; const out: { m: Move; san: string; why: string; sc: number }[] = [];
  const base = hanging(B, me).length; const backRank = me === 'w' ? 0 : 7;
  const cands = B.moves().filter(m => !m.captured && !m.promo && m.piece.toLowerCase() !== 'q' && !(m.piece.toLowerCase() === 'k' && m.flag !== 'k' && m.flag !== 'q')).map(m => {
    const A = new Board(fen); A.make(m); let pri = 0; let why = '';
    if (m.flag === 'k' || m.flag === 'q') { pri = 5; why = 'castles: king safe, rook active'; }
    else if ('nb'.includes(m.piece.toLowerCase()) && (m.from >> 3) === backRank) { pri = 4; why = 'develops a piece'; }
    else if (hanging(A, me).length < base) { pri = 4.5; why = 'protects a piece that was in danger'; }
    else if (m.piece.toLowerCase() === 'r' && !B.attacksFrom(m.from).some(s => B.b[s] === '' && (s & 7) === (m.to & 7))) { pri = 2; why = 'brings a rook to a better file'; }
    else { pri = 1; why = 'improves a piece quietly'; }
    if (hanging(A, me).length > base || A.attackers(m.to, other(me)).length && !defendersOf(A, m.to).length) pri = -1;
    return { m, pri, why };
  }).filter(x => x.pri > 0).sort((a, b) => b.pri - a.pri).slice(0, 6);
  for (const c of cands) {
    const A = new Board(fen); A.make(c.m); const r = analyse(A.fen(), { maxDepth: 2, ms: 60 });
    out.push({ m: c.m, san: B.san(c.m), why: c.why, sc: -r.score + c.pri * 8 });
  }
  return out.sort((a, b) => b.sc - a.sc).slice(0, n).map(({ m, san, why }) => ({ m, san, why }));
}

/* ======================== 🧠 Deep Think ======================== */
/** my targets: what could I do if it were my move again? (their weaknesses) */
export function theirSide(fen: string): Facts | null { const B = new Board(fen); if (B.inCheck()) return null; B.makeNull(); try { return cctl(B.fen()); } catch { return null; } }
export type DeepReason = { id: string; text: string };
/** should this position switch on Deep Think? evalSwing = |change| in cp (from the hidden background analysis); clock = seconds left */
export function deepTriggers(fen: string, F: Facts, opt: { evalSwing?: number; clockLeft?: number; base?: number } = {}): DeepReason[] {
  const B = new Board(fen); const me = B.turn; const opp = other(me); const out: DeepReason[] = [];
  const attacked = []; for (let s = 0; s < 64; s++) if (isMine(B, s, me) && !'pk'.includes(B.b[s].toLowerCase()) && B.attackers(s, opp).length) attacked.push(s);
  if (attacked.length >= 2 && F.weak.length) out.push({ id: 'two', text: `${attacked.length} of your pieces are attacked.` });
  const k = B.kingSq(me); const zone = kingZone(k).filter(s => B.attacked(s, opp)).length;
  if (F.inCheck || zone >= 3) out.push({ id: 'king', text: F.inCheck ? 'Your king is in check.' : 'Your king is exposed.' });
  const major = [...F.loose, ...F.weak].find(s => 'qr'.includes((B.b[s] || '').toLowerCase()) && B.attackers(s, opp).length);
  if (major !== undefined) out.push({ id: 'major', text: `Your ${nm(B, major)} is loose and attacked.` });
  if (F.threats.some(t => t.worth >= 300 && t.kind !== 'hanging')) out.push({ id: 'theirtactic', text: 'Your opponent has a tactic.' });
  const T = theirSide(fen);
  if (T && (T.threats.some(t => ['fork', 'pawnfork', 'pin', 'skewer', 'discovered', 'mate', 'backrank'].includes(t.kind) && t.worth >= 200) || T.checks.some(c => /#$/.test(c.san)))) out.push({ id: 'mytactic', text: 'YOU may have a tactic (fork, pin or mating attack).' });
  if ((opt.evalSwing || 0) >= 200) out.push({ id: 'swing', text: 'The position just changed a lot.' });
  if (opt.clockLeft !== undefined && opt.base && (opt.clockLeft < 30 || opt.clockLeft < opt.base * 0.1) && out.length) out.push({ id: 'time', text: `Only ${Math.round(opt.clockLeft)} s left, and the position is critical.` });
  return out;
}
/** weaknesses: hanging, loose (not pawns, except hanging ones), pinned, overloaded */
export function weaknesses(fen: string, side: 'me' | 'them'): { hanging: number[]; loose: number[]; pinned: number[]; over: number[]; all: number[] } {
  const B = new Board(fen); const c = side === 'me' ? B.turn : other(B.turn);
  const h = hanging(B, c); const l = loosePieces(B, c).filter(s => B.b[s].toLowerCase() !== 'p' && !h.includes(s));
  const pin = pinnedPieces(B, c); const ov = overloaded(B, c).map(x => x.s);
  return { hanging: h, loose: l, pinned: pin, over: ov, all: Array.from(new Set([...h, ...l, ...pin, ...ov])) };
}
export type CandResult = { m: Move; san: string; rev: Review; solves: boolean | null; solveText: string; threat: string; resource: string; why: string; score: number };
/** analyse one candidate move for Deep Think */
export function analyseCandidate(fen: string, m: Move): CandResult {
  const B = new Board(fen); const me = B.turn; const san = B.san(m); const rev = reviewMove(fen, m);
  const before = hanging(B, me).filter(s => s !== m.from).concat(hanging(B, me).includes(m.from) ? [m.to] : []);
  const A = new Board(fen); A.make(m); const after = hanging(A, me);
  const solves = before.length ? after.filter(s => before.includes(s) || s === m.to).length < before.length : null;
  const solveText = solves === null ? 'You had no hanging piece to save.' : solves ? 'Yes: your weak piece is safe after this move.' : `No: after it, your ${after.map(s => nm(A, s)).join(' and ')} ${after.length === 1 ? 'is' : 'are'} in danger.`;
  const T = cctl(A.fen()); // facts for THEM: what could I do next?
  const myNext = (() => { if (A.isMate()) return 'It is CHECKMATE!'; if (A.inCheck()) return 'It gives check.'; const win = T.captures.find(c => c.gain > 0); if (win) return `It threatens ${win.san}.`; const t = T.threats.find(x => x.worth >= 150); if (t) return t.text.replace(/^Your /, 'Their ').replace(/your /g, 'their '); return ''; })();
  const res = givesResource(rev);
  const why = res.yes ? `${san} fails: after ${rev.replySan} your opponent gets ${res.what}.` : solves === false ? `${san} is not a tactic for them, but it leaves your weak piece in danger.` : myNext ? `${san} works: it keeps you safe AND creates a threat.` : `${san} is safe but passive: look for a move that also creates a threat.`;
  return { m, san, rev, solves, solveText, threat: myNext || 'No new threat.', resource: res.yes ? `Yes: ${res.what} (${rev.replySan}).` : 'No.', why, score: rev.playedScore };
}
export { uci };
