// @ts-nocheck -- checked by radar.test.ts (perft, PGN, coach); strict index-signature style is skipped like the other game files
/* 🛡️ Blunder Radar coach (2026-11): everything the CCT-L checklist needs, worked out from the position.
   C checks · C captures · T threats (mate, fork, pin, skewer, discovered attack, free piece) · L loose pieces.
   Then the review of a move: label, the opponent's best reply, the pattern that was missed, one-line lesson,
   simple English + a little Japanese. Also: "You often …" patterns across games and the 🔁 Fix-my-blunders deck. */
import { Board, RAYS, other, val, sqName, sqIndex, pieceName, colorOf, uci, type Color, type Move } from './chess';
import { analyse, scoreMove, labelFor, chances, MATE, type Label, type Result } from './engine';
import { bookMove } from './openings';

export type HiColor = 'red' | 'orange' | 'blue' | 'yellow' | 'green' | 'purple';
export type Hi = Record<number, HiColor[]>;
export type Arrow = { from: number; to: number; color: HiColor; dash?: boolean };
export type ThreatKind = 'mate' | 'backrank' | 'fork' | 'pawnfork' | 'pin' | 'skewer' | 'discovered' | 'hanging';
export type Threat = { kind: ThreatKind; text: string; arrows: Arrow[]; squares: number[]; worth: number };
export type OppMove = { m: Move; san: string };
export type Facts = {
  me: Color; opp: Color; inCheck: boolean;
  changed: string[]; changedArrows: Arrow[]; changedSq: number[];
  checks: OppMove[]; captures: (OppMove & { gain: number })[];
  threats: Threat[]; loose: number[]; weak: number[];
};

const add = (h: Hi, s: number, c: HiColor) => { (h[s] = h[s] || []).includes(c) || h[s].push(c); };
const mine = (B: Board, s: number, me: Color) => !!B.b[s] && colorOf(B.b[s]) === me;
const nameAt = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const defended = (B: Board, s: number) => B.attackers(s, colorOf(B.b[s]) as Color).length > 0;

/** pieces of `me` that the other side attacks and could win (no defender, or attacked by a cheaper piece) */
export function hanging(B: Board, me: Color): number[] {
  const out: number[] = []; const opp = other(me);
  for (let s = 0; s < 64; s++) {
    const p = B.b[s]; if (!p || colorOf(p) !== me || p.toLowerCase() === 'k') continue;
    const at = B.attackers(s, opp); if (!at.length) continue;
    if (!defended(B, s) || Math.min(...at.map(a => val(B.b[a]))) < val(p)) out.push(s);
  }
  return out;
}
/** after the opponent moved a piece to `sq`: can `me` simply win it there? (no attackers → safe; only my king → safe if defended;
    otherwise safe only if it is defended AND my cheapest attacker is worth at least as much) */
export function landSafe(B: Board, sq: number, me: Color): boolean {
  const mover = B.b[sq]; const my = B.attackers(sq, me); if (!my.length) return true;
  const defenders = B.attackers(sq, other(me)).length; const nonKing = my.filter(a => B.b[a].toLowerCase() !== 'k');
  if (!nonKing.length) return defenders > 0;
  return defenders > 0 && Math.min(...nonKing.map(a => val(B.b[a]))) >= val(mover);
}
/** pieces and pawns of `me` with no defender at all (the "L" of CCT-L) */
export function loosePieces(B: Board, me: Color): number[] {
  const out: number[] = [];
  for (let s = 0; s < 64; s++) { const p = B.b[s]; if (p && colorOf(p) === me && p.toLowerCase() !== 'k' && !defended(B, s)) out.push(s); }
  return out;
}

/** pins and skewers by `by` sliders right now (optionally only from one square) */
export function linesOf(B: Board, by: Color, only?: number): Threat[] {
  const out: Threat[] = []; const me = other(by);
  for (let s = 0; s < 64; s++) {
    if (only !== undefined && s !== only) continue;
    const p = B.b[s]; if (!p || colorOf(p) !== by) continue; const t = p.toLowerCase(); if (!'rbq'.includes(t)) continue;
    const dirs = t === 'r' ? [0, 1, 2, 3] : t === 'b' ? [4, 5, 6, 7] : [0, 1, 2, 3, 4, 5, 6, 7];
    for (const d of dirs) {
      const ray = DIR_RAY(s, d); let first = -1;
      for (const x of ray) {
        if (!B.b[x]) continue;
        if (colorOf(B.b[x]) !== me) break;
        if (first < 0) { first = x; continue; }
        const A = B.b[first], Bk = B.b[x]; const aK = A.toLowerCase() === 'k', bK = Bk.toLowerCase() === 'k';
        if (A.toLowerCase() === 'p') break; // a pinned pawn is rarely a real problem: keep the list short
        if (bK || (val(Bk) > val(A) && val(Bk) > val(p))) out.push({ kind: 'pin', text: `Your ${nameAt(B, first)} is pinned to your ${bK ? 'king' : nameAt(B, x)} by the ${nameAt(B, s)}.`, arrows: [{ from: s, to: x, color: 'purple' }], squares: [first, x], worth: bK ? 300 : val(Bk) - val(A) });
        else if ((aK || val(A) > val(Bk)) && val(Bk) >= 300 && !defended(B, x)) out.push({ kind: 'skewer', text: `Skewer: the ${nameAt(B, s)} hits your ${aK ? 'king' : nameAt(B, first)}, and your ${nameAt(B, x)} is behind it.`, arrows: [{ from: s, to: x, color: 'purple' }], squares: [first, x], worth: val(Bk) });
        break;
      }
    }
  }
  return out;
}
const DIR_RAY = (s: number, d: number) => RAYS[s][d];

/** the CCT-L facts for the side to move (the student). `prevFen` = the position before the opponent's last move. */
export function cctl(fen: string, prevFen?: string, last?: Move): Facts {
  const B = new Board(fen); const me = B.turn; const opp = other(me);
  const F: Facts = { me, opp, inCheck: B.inCheck(), changed: [], changedArrows: [], changedSq: [], checks: [], captures: [], threats: [], loose: loosePieces(B, me), weak: hanging(B, me) };
  /* what changed after the opponent's move */
  if (last) {
    F.changedArrows.push({ from: last.from, to: last.to, color: 'red', dash: true });
    const P = prevFen ? new Board(prevFen) : null;
    F.changed.push(`They played ${pieceName(last.piece)} ${sqName(last.from)} → ${sqName(last.to)}${last.captured ? ` and took your ${pieceName(last.captured)}` : ''}.`);
    if (F.inCheck) F.changed.push('You are in CHECK! You must answer the check.');
    if (P) {
      for (let s = 0; s < 64; s++) {
        if (!mine(B, s, me) || B.b[s].toLowerCase() === 'k') continue;
        const now = B.attackers(s, opp), before = P.attackers(s, opp);
        const fresh = now.filter(a => !before.includes(a) || a === last.to);
        if (!fresh.length) continue;
        F.changedSq.push(s);
        for (const a of fresh) {
          F.changedArrows.push({ from: a, to: s, color: 'red' });
          F.changed.push(a === last.to ? `Their ${nameAt(B, a)} now attacks your ${nameAt(B, s)}.` : `A line opened: their ${nameAt(B, a)} now sees your ${nameAt(B, s)}.`);
        }
      }
      for (const s of F.loose) if (P.b[s] === B.b[s] && !loosePieces(P, me).includes(s)) F.changed.push(`Your ${nameAt(B, s)} lost its defender.`);
    }
    if (F.changed.length === 1 && !F.inCheck) F.changed.push('Nothing new attacks your pieces. Still check what they want next!');
  }
  /* C, C, T: what could the opponent do if it were their move? */
  if (!F.inCheck) {
    B.makeNull();
    const oppMoves = B.moves(); const myBig = (s: number) => mine(B, s, me) && B.b[s].toLowerCase() !== 'p';
    for (const m of oppMoves) {
      const san = B.san(m);
      const gain = m.captured ? val(m.captured) - (B.attackers(m.to, me).length ? val(m.piece) : 0) : 0;
      if (m.captured) F.captures.push({ m, san, gain });
      const before = new Set<number>(); for (let s = 0; s < 64; s++) if (myBig(s) && B.attackers(s, opp).some(a => a !== m.from)) before.add(s);
      B.make(m);
      const chk = B.inCheck(me);
      if (chk) {
        F.checks.push({ m, san });
        if (!B.moves().length) { const k = B.kingSq(me); const back = (k >> 3) === (me === 'w' ? 0 : 7) && 'rq'.includes(m.piece.toLowerCase()) && (m.to >> 3) === (k >> 3);
          F.threats.push({ kind: back ? 'backrank' : 'mate', text: back ? `Back-rank mate threat: ${san} would be checkmate! Your king has no escape square.` : `Mate threat: ${san} would be checkmate!`, arrows: [{ from: m.from, to: m.to, color: 'red' }], squares: [k], worth: 5000 }); }
      }
      const safeLanding = landSafe(B, m.to, me); // a threat only counts if the piece is not simply taken there (e.g. Bb4?? axb4)
      const hits = B.attacksFrom(m.to).filter(s => mine(B, s, me) && (B.b[s].toLowerCase() === 'k' || (B.b[s].toLowerCase() !== 'p' && (val(B.b[s]) > val(m.piece) || !defended(B, s)))));
      if (safeLanding && hits.length >= 2) {
        const pawn = m.piece.toLowerCase() === 'p'; const what = hits.map(s => B.b[s].toLowerCase() === 'k' ? 'king' : nameAt(B, s)).join(' and your ');
        F.threats.push({ kind: pawn ? 'pawnfork' : 'fork', text: `${pawn ? 'Pawn fork' : pieceName(m.piece)[0].toUpperCase() + pieceName(m.piece).slice(1) + ' fork'}: ${san} would attack your ${what} at the same time.`, arrows: [{ from: m.from, to: m.to, color: 'purple' }, ...hits.map(s => ({ from: m.to, to: s, color: 'purple' as HiColor, dash: true }))], squares: hits, worth: Math.min(...hits.map(s => val(B.b[s]) || 900)) });
      }
      for (const s of new Set<number>(Array.from({ length: 64 }, (_, i) => i).filter(myBig))) {
        if (before.has(s)) continue; const by = B.attackers(s, opp).filter(a => a !== m.to);
        if (by.length && (B.b[s].toLowerCase() === 'k' || !defended(B, s) || val(B.b[by[0]]) < val(B.b[s]))) {
          F.threats.push({ kind: 'discovered', text: `Discovered attack: if their ${pieceName(m.piece)} moves (${san}), their ${nameAt(B, by[0])} hits your ${B.b[s].toLowerCase() === 'k' ? 'king' : nameAt(B, s)}.`, arrows: [{ from: m.from, to: m.to, color: 'purple' }, { from: by[0], to: s, color: 'purple', dash: true }], squares: [s], worth: val(B.b[s]) || 500 });
          break;
        }
      }
      if (safeLanding && 'rbq'.includes(m.piece.toLowerCase())) for (const t of linesOf(B, opp, m.to)) if (t.kind === 'pin' ? t.worth >= 150 : true) F.threats.push({ ...t, text: `${san} would ${t.kind === 'pin' ? 'pin' : 'skewer'}: ${t.text}`, worth: t.worth / 2 });
      B.unmake();
    }
    B.unmakeNull();
  } else {
    const k = B.kingSq(me); for (const a of B.attackers(k, opp)) F.checks.push({ m: { from: a, to: k, piece: B.b[a], captured: '', promo: '', flag: '' }, san: 'check' });
  }
  for (const t of linesOf(B, opp)) F.threats.push(t);
  for (const s of F.weak) F.threats.push({ kind: 'hanging', text: `Your ${nameAt(B, s)} is attacked and can be won${defended(B, s) ? ' (a cheaper piece attacks it)' : ' (no defender)'}.`, arrows: B.attackers(s, opp).map(a => ({ from: a, to: s, color: 'red' as HiColor })), squares: [s], worth: val(B.b[s]) });
  F.captures.sort((a, b) => b.gain - a.gain);
  const seen = new Set<string>(); F.threats = F.threats.filter(t => { const k = t.kind + t.squares.join(','); if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => b.worth - a.worth);
  return F;
}

/** the colours on the board for one checklist step */
export function stepMarks(F: Facts, step: 'changed' | 'checks' | 'captures' | 'threats' | 'loose'): { hi: Hi; arrows: Arrow[] } {
  const hi: Hi = {}; const arrows: Arrow[] = [];
  if (step === 'changed') { F.changedSq.forEach(s => add(hi, s, 'red')); arrows.push(...F.changedArrows); }
  if (step === 'checks') F.checks.forEach(c => { add(hi, c.m.to, 'blue'); arrows.push({ from: c.m.from, to: c.m.to, color: 'blue' }); });
  if (step === 'captures') F.captures.forEach(c => { add(hi, c.m.to, c.gain > 0 ? 'red' : 'orange'); arrows.push({ from: c.m.from, to: c.m.to, color: c.gain > 0 ? 'red' : 'orange' }); });
  if (step === 'threats') F.threats.slice(0, 3).forEach(t => { t.squares.forEach(s => add(hi, s, t.kind === 'hanging' || t.kind === 'mate' || t.kind === 'backrank' ? 'red' : 'purple')); arrows.push(...t.arrows); });
  if (step === 'loose') { F.loose.forEach(s => add(hi, s, 'yellow')); F.weak.forEach(s => add(hi, s, 'red')); }
  return { hi, arrows };
}
/** the student's answer to "What is the strongest threat?" */
export const THREAT_CHOICES: { id: string; label: string; ja: string; kinds: ThreatKind[] }[] = [
  { id: 'mate', label: '☠️ Mate danger / 🏠 back door', ja: 'メイトの狙い', kinds: ['mate', 'backrank'] },
  { id: 'fork', label: '🍴 Double hit (fork)', ja: '両取り', kinds: ['fork', 'pawnfork'] },
  { id: 'pin', label: '🧷 Stuck piece / 🎯 lined up (pin, skewer)', ja: 'ピン・串刺し', kinds: ['pin', 'skewer'] },
  { id: 'disc', label: '🚪 Hidden line (discovered attack)', ja: 'ディスカバードアタック', kinds: ['discovered'] },
  { id: 'free', label: '🎁 Free piece', ja: 'タダで取られる駒', kinds: ['hanging'] },
  { id: 'none', label: '🙂 Nothing big', ja: '大きな狙いなし', kinds: [] },
];
export function threatAnswerOk(F: Facts, choice: string): boolean {
  const top = F.threats.filter(t => t.worth >= 100); const c = THREAT_CHOICES.find(x => x.id === choice); if (!c) return false;
  if (choice === 'none') return !top.length;
  return top.slice(0, 2).some(t => c.kinds.includes(t.kind));
}

/* ======================== reviewing a move ======================== */
export type ErrType = 'check' | 'capture' | 'fork' | 'pin' | 'discovered' | 'loose' | 'defender' | 'king' | 'fast' | 'candidates' | 'mate';
export const ERR_NAME: Record<ErrType, { en: string; ja: string; often: string }> = {
  check: { en: 'Missed check', ja: 'チェックの見落とし', often: 'You often miss your opponent’s checks.' },
  capture: { en: 'Missed capture', ja: '駒取りの見落とし', often: 'You often leave pieces where they can be captured.' },
  fork: { en: 'Missed fork', ja: '両取りの見落とし', often: 'You often miss forks (one piece attacking two).' },
  pin: { en: 'Missed pin / skewer', ja: 'ピン・串刺しの見落とし', often: 'You often miss pins and skewers.' },
  discovered: { en: 'Missed discovered attack', ja: 'ディスカバードアタックの見落とし', often: 'You often miss discovered attacks.' },
  loose: { en: 'Loose piece', ja: '守られていない駒', often: 'You often leave pieces undefended.' },
  defender: { en: 'Removed defender', ja: '守り駒をどかした', often: 'You often move a piece that was defending another one.' },
  king: { en: 'King-safety issue', ja: 'キングの安全', often: 'You often weaken your king.' },
  mate: { en: 'Missed mate threat', ja: 'メイトの見落とし', often: 'You often miss mate threats (watch the back rank!).' },
  fast: { en: 'Played too quickly', ja: '指すのが速すぎた', often: 'You often play important moves too quickly.' },
  candidates: { en: 'Did not compare candidate moves', ja: '候補手を比べなかった', often: 'You often play the first move you see. Compare two moves!' },
};
export type Review = {
  label: Label; played: Move; playedSan: string; best: Move | null; bestSan: string; bestScore: number; playedScore: number;
  reply: Move | null; replySan: string; types: ErrType[]; pattern: string; lesson: string; explain: string[]; arrows: Arrow[]; hi: Hi; spent?: number; source: 'radar' | 'pgn' | 'cloud' | 'sf'; depth?: number;
  deep: Deep;
};
/** the full picture of a move: why it looked good, what went wrong (played out), which CCT-L step catches it, why the better move works */
export type Line = { san: string[]; moves: Move[]; fens: string[]; who: ('you' | 'them')[]; notes: string[]; mat: string; mate: boolean; net: number };
export type Deep = { tempt: string[]; trap: string; missed: { tag: string; step: string; q: string; a: string } | null; line: Line | null; better: (Line & { why: string[] }) | null; habit: string; ja: string };
const cache = new Map<string, Result>();
export function bestFor(fen: string): Result { const k = fen.split(' ').slice(0, 4).join(' '); let r = cache.get(k); if (!r) { r = analyse(fen); cache.set(k, r); if (cache.size > 400) cache.delete(cache.keys().next().value as string); } return r; }

/** review one move of the side to move. `ext` = a stronger outside evaluation (Lichess cloud or the PGN's %eval), white's view:
    before = the position before the move, after = after it, best = its best move (uci) */
export type Ext = { before: number; after: number; best?: string; from: 'cloud' | 'pgn' | 'sf' };
export function reviewMove(fen: string, played: Move, opt: { spent?: number; ext?: Ext } = {}): Review {
  const B = new Board(fen); const me = B.turn; const opp = other(me);
  const res = bestFor(fen); let best = res.best;
  if (opt.ext && opt.ext.best) { const eb = B.parse(opt.ext.best); if (eb) best = eb; }
  const playedSan = B.san(played); const bestSan = best ? B.san(best) : '';
  const isBest = !!best && uci(best) === uci(played);
  const sm = scoreMove(fen, played);
  let bestScore = res.score, playedScore = isBest ? Math.max(sm.score, res.score) : Math.min(sm.score, res.score);
  let source: Review['source'] = 'radar';
  if (opt.ext) { const sgn = me === 'w' ? 1 : -1; const a = opt.ext.after * sgn, b0 = opt.ext.before * sgn; playedScore = a; bestScore = Math.max(b0, a); source = opt.ext.from; }
  let label = labelFor(bestScore, playedScore, isBest);
  /* 📖 known opening theory: our small engine is too shallow to judge it (it once called 2.c4 an inaccuracy) */
  const bk = bookMove(fen, uci(played)); if (bk && (label === 'inaccuracy' || label === 'mistake')) label = 'good';
  const A = new Board(fen); A.make(played);
  const reply = sm.reply; const replySan = reply ? A.san(reply) : '';
  const types: ErrType[] = []; const explain: string[] = []; let pattern = ''; let lesson = '';
  const hi: Hi = {}; const arrows: Arrow[] = [{ from: played.from, to: played.to, color: label === 'best' || label === 'good' ? 'green' : 'red' }];
  if (best && !isBest && label !== 'best') arrows.push({ from: best.from, to: best.to, color: 'green', dash: true });
  if (reply) arrows.push({ from: reply.from, to: reply.to, color: 'red', dash: true });
  const bad = label === 'inaccuracy' || label === 'mistake' || label === 'blunder';
  if (bad && reply) {
    const R = new Board(A.fen()); R.make(reply); const replyName = pieceName(reply.piece);
    const mated = sm.score < -MATE + 1000;
    const forkHits = R.attacksFrom(reply.to).filter(s => R.b[s] && colorOf(R.b[s]) === me && (R.b[s].toLowerCase() === 'k' || (R.b[s].toLowerCase() !== 'p' && (val(R.b[s]) > val(reply.piece) || !defended(R, s)))));
    const pins = 'rbq'.includes(reply.piece.toLowerCase()) ? linesOf(R, opp, reply.to) : [];
    const discovered = (() => { for (let s = 0; s < 64; s++) { if (!R.b[s] || colorOf(R.b[s]) !== me || R.b[s].toLowerCase() === 'p') continue; const by = R.attackers(s, opp).filter(a => a !== reply.to); const was = A.attackers(s, opp); if (by.some(a => !was.includes(a))) return s; } return -1; })();
    if (mated) {
      const now = R.isMate(); const k = R.kingSq(me);
      const back = now && (k >> 3) === (me === 'w' ? 0 : 7) && 'rq'.includes(reply.piece.toLowerCase()) && (reply.to >> 3) === (k >> 3);
      types.push('mate'); if (played.piece.toLowerCase() === 'k' || isShieldPawn(B, played, me)) types.push('king');
      pattern = back ? 'back-rank mate' : now ? 'mate in one' : 'mating attack';
      lesson = now ? `After ${playedSan}, ${replySan} is CHECKMATE. Check every check your opponent has!` : `After ${playedSan}, your opponent has a forced mate starting with ${replySan}. Check every check first!`;
      explain.push(`Your move ${playedSan} lets your opponent attack your king.`, back ? `${replySan} is checkmate on your back rank: your king is stuck behind its own pawns.` : now ? `${replySan} is checkmate: your king has no safe square.` : `${replySan} starts a checkmate attack.`);
    } else if (reply.captured) {
      const was = A.attackers(reply.to, opp).length ? (new Board(fen)).attackers(reply.to, opp).length : 0;
      const wasDefendedByMover = new Board(fen).attackers(reply.to, me).includes(played.from) && !A.attackers(reply.to, me).length;
      if (reply.to === played.to) { types.push('loose'); pattern = 'loose piece'; lesson = `Your ${pieceName(played.promo || played.piece)} on ${sqName(played.to)} can be taken by ${replySan}. Is the square safe before you move?`; explain.push(`You moved your ${pieceName(played.piece)} to ${sqName(played.to)}.`, `But their ${replyName} can take it there (${replySan}), and you cannot win enough back.`); }
      else if (wasDefendedByMover) { types.push('defender'); pattern = 'removed defender'; lesson = `Your move removed the defender of ${sqName(reply.to)}.`; explain.push(`Before your move, your ${pieceName(played.piece)} on ${sqName(played.from)} protected your ${pieceName(reply.captured)} on ${sqName(reply.to)}.`, `It moved away, so ${replySan} wins that ${pieceName(reply.captured)}.`); }
      else if (was) { types.push('capture'); pattern = 'piece under attack'; lesson = `Your ${pieceName(reply.captured)} on ${sqName(reply.to)} was already under attack. Look at captures first!`; explain.push(`Their ${replyName} was already attacking your ${pieceName(reply.captured)} on ${sqName(reply.to)}.`, `Your move did not save it, so ${replySan} wins material.`); }
      else { types.push('loose'); pattern = 'loose piece'; lesson = `Your ${pieceName(reply.captured)} on ${sqName(reply.to)} became loose after ${playedSan}.`; explain.push(`After ${playedSan}, a line opened or a guard left.`, `Now ${replySan} can win your ${pieceName(reply.captured)}.`); }
      if (R.inCheck(me)) { types.push('check'); lesson = `You missed ${replySan}: it takes your ${pieceName(reply.captured)} WITH CHECK. Look at checks and captures first!`; }
      const more = R.attacksFrom(reply.to).filter(s => R.b[s] && colorOf(R.b[s]) === me && R.b[s].toLowerCase() !== 'p' && R.b[s].toLowerCase() !== 'k' && (!defended(R, s) || val(R.b[s]) > val(reply.piece)));
      if (more.length) { explain.push(`Then their ${replyName} also attacks your ${more.map(s => nameAt(R, s)).join(' and your ')}.`); more.forEach(s => add(hi, s, 'purple')); }
    } else if (forkHits.length >= 2) {
      types.push('fork'); pattern = `${replyName} fork`; const what = forkHits.map(s => R.b[s].toLowerCase() === 'k' ? 'king' : `${pieceName(R.b[s])} on ${sqName(s)}`).join(' and ');
      lesson = `You missed the ${replyName} fork after ${replySan}.`; explain.push(`After your move, ${replySan} attacks your ${what} at the same time.`, 'You can only save one of them.');
      forkHits.forEach(s => add(hi, s, 'purple')); arrows.push(...forkHits.map(s => ({ from: reply.to, to: s, color: 'purple' as HiColor, dash: true })));
      if (R.inCheck(me)) types.push('check');
    } else if (pins.length) {
      types.push('pin'); pattern = pins[0].kind; lesson = `${replySan} ${pins[0].kind === 'pin' ? 'pins' : 'skewers'} your pieces. Watch the lines to your king and queen!`; explain.push(pins[0].text);
      pins[0].squares.forEach(s => add(hi, s, 'purple'));
    } else if (discovered >= 0) {
      types.push('discovered'); pattern = 'discovered attack'; lesson = `You missed a discovered attack: when their ${replyName} moved, another piece hit your ${pieceName(R.b[discovered])}.`; explain.push(`${replySan} opens a line.`, `Now your ${pieceName(R.b[discovered])} on ${sqName(discovered)} is attacked.`); add(hi, discovered, 'purple');
    } else if (R.inCheck(me)) {
      types.push('check'); pattern = 'check'; lesson = `You missed the check ${replySan}. Look at every check your opponent has!`; explain.push(`After your move, ${replySan} is check and it wins something or attacks your king.`);
    }
    if (!types.length && (played.piece.toLowerCase() === 'k' || isShieldPawn(B, played, me))) { types.push('king'); pattern = 'king safety'; lesson = 'This move weakened your king. Keep the pawns in front of your king.'; explain.push(`${playedSan} opens lines to your king.`); }
  }
  if (bad && best && !types.length) {
    types.push('candidates'); pattern = '';
    const Bb = new Board(fen); const bc = best.captured ? ` It wins your opponent’s ${pieceName(best.captured)}.` : Bb.san(best).includes('+') ? ' It is a check.' : '';
    lesson = `You played the first move you saw; compare at least two candidate moves. ${bestSan} was better.`; explain.push(`${bestSan} was stronger.${bc}`, 'Before you move, find two candidate moves and compare them.');
  }
  if (bad && opt.spent !== undefined && opt.spent < 4 && (label === 'mistake' || label === 'blunder')) { types.push('fast'); explain.push(`You used only ${opt.spent} seconds on this move. Important moves need a CCT-L check!`); }
  if (!bad && bk) { lesson = `📖 Opening theory (book move): ${bk.why}`; explain.push('This move is in the opening book.'); }
  else if (!bad) { lesson = label === 'best' ? (isBest ? 'Great! That was the best move.' : 'Great move! As good as the best one.') : `Good move. ${bestSan} was a little better.`; explain.push(label === 'best' ? 'Your move keeps everything safe.' : `${bestSan} was a little stronger, but your move is safe.`); }
  if (reply && bad) add(hi, reply.to, 'red');
  if (best && bad) add(hi, best.to, 'green');
  const deep = deepen(fen, played, best, reply, label, types, pattern, replySan, bestSan, opt.spent);
  return { label, played, playedSan, best, bestSan, bestScore, playedScore, reply, replySan, types, pattern, lesson, explain, arrows, hi, spent: opt.spent, source, depth: source === 'radar' ? res.depth : undefined, deep };
}
function isShieldPawn(B: Board, m: Move, me: Color): boolean {
  if (m.piece.toLowerCase() !== 'p') return false; const k = B.kingSq(me); if (k < 0) return false;
  const kr = k >> 3; const home = me === 'w' ? kr <= 1 : kr >= 6;
  return home && Math.abs((m.from & 7) - (k & 7)) <= 1 && Math.abs((m.from >> 3) - kr) <= 2;
}

/* ---------- the deep "why" ---------- */
/** "It takes a pawn." → "They take a pawn." / "You take a pawn." */
const VERB: Record<string, string> = { takes: 'take', gives: 'give', attacks: 'attack', saves: 'save', protects: 'protect', castles: 'castle', develops: 'develop' };
function speak(t: string, who: 'you' | 'them'): string {
  const m = /^It (\w+)(.*)$/.exec(t); if (!m || !VERB[m[1]]) return t;
  let rest = m[2]; if (who === 'them') rest = rest.replace(/\byour\b/g, 'their');
  return (who === 'you' ? 'You ' : 'They ') + VERB[m[1]] + rest;
}
const MAT = (B: Board, c: Color) => B.b.reduce((a, p) => a + (p && colorOf(p) === c && p.toLowerCase() !== 'k' ? val(p) : 0), 0);
const count = (B: Board, c: Color) => { const n: Record<string, number> = {}; B.b.forEach(p => { if (p && colorOf(p) === c && p.toLowerCase() !== 'k') { const t = p.toLowerCase(); n[t] = (n[t] || 0) + 1; } }); return n; };
const plural = (t: string, n: number) => (n === 1 ? `a ${pieceName(t)}` : `${n} ${pieceName(t)}s`).replace('a a', 'an a');
function matDiff(start: Board, end: Board, me: Color): string {
  const opp = other(me); const lost: string[] = [], won: string[] = [];
  const a = count(start, me), b = count(end, me), c = count(start, opp), d = count(end, opp);
  for (const t of ['q', 'r', 'b', 'n', 'p']) { const l = (a[t] || 0) - (b[t] || 0); if (l > 0) lost.push(plural(t, l)); const w = (c[t] || 0) - (d[t] || 0); if (w > 0) won.push(plural(t, w)); }
  const net = Math.round(((MAT(end, me) - MAT(end, opp)) - (MAT(start, me) - MAT(start, opp))) / 100);
  if (!lost.length && !won.length) return 'No pieces are lost yet, but your position gets worse.';
  return `${lost.length ? 'You lose ' + lost.join(' and ') : 'You lose nothing'}${won.length ? ', you win ' + won.join(' and ') : ''}. Net: ${net > 0 ? '+' : ''}${net} ${Math.abs(net) === 1 ? 'point' : 'points'}.`;
}
/** what a move does, in simple words (used for "why it looked good" and "why the better move works") */
export function moveFeatures(fen: string, m: Move): string[] {
  const B = new Board(fen); const me = B.turn; const opp = other(me); const out: string[] = [];
  const wasHit = B.attackers(m.from, opp).length > 0 && (!defended(B, m.from) || Math.min(...B.attackers(m.from, opp).map(a => val(B.b[a]))) < val(m.piece));
  const weakBefore = hanging(B, me).filter(s => s !== m.from);
  const before = new Set(B.attacksFrom(m.from));
  const A = new Board(fen); A.make(m);
  if (m.flag === 'k' || m.flag === 'q') out.push('It castles: your king goes to safety and your rook joins the game.');
  if (m.captured) out.push(`It takes ${plural(m.captured.toLowerCase(), 1)}${!A.attackers(m.to, opp).length ? ' for free' : ''}.`);
  if (A.inCheck(opp)) out.push(A.moves().length ? 'It gives check.' : 'It is CHECKMATE!');
  if (m.promo) out.push(`The pawn becomes a ${pieceName(m.promo)}!`);
  const hits = A.attacksFrom(m.to).filter(s => A.b[s] && colorOf(A.b[s]) === opp && A.b[s].toLowerCase() !== 'k' && (val(A.b[s]) >= 300 || !defended(A, s)) && (!before.has(s) || m.from !== m.to));
  if (hits.length) out.push(`It attacks ${hits.slice(0, 3).map(s => `the ${nameAt(A, s)}`).join(' and ')}.`);
  if (wasHit && !(A.attackers(m.to, opp).length && (!defended(A, m.to) || Math.min(...A.attackers(m.to, opp).map(a => val(A.b[a]))) < val(m.piece)))) out.push(`It saves your ${pieceName(m.piece)}, which was under attack.`);
  const saved = weakBefore.filter(s => A.b[s] && !hanging(A, me).includes(s)); if (saved.length) out.push(`It protects your ${nameAt(A, saved[0])}.`);
  const t = m.piece.toLowerCase(); const backRank = me === 'w' ? 0 : 7;
  if ((t === 'n' || t === 'b') && (m.from >> 3) === backRank && B.full <= 15 && !m.captured) out.push('It develops a piece (brings it into the game).');
  if (t === 'p' && [27, 28, 35, 36].includes(m.to) && !m.captured) out.push('It takes space in the center.');
  return out;
}
function playLine(fen: string, first: Move[], extra: number, me: Color): Line {
  const B = new Board(fen); const L: Line = { san: [], moves: [], fens: [fen], who: [], notes: [], mat: '', mate: false, net: 0 };
  const push = (m: Move) => { const who = B.turn === me ? 'you' : 'them'; const f = moveFeatures(B.fen(), m); L.san.push(B.san(m)); L.moves.push(m); L.who.push(who); B.make(m); L.fens.push(B.fen());
    L.notes.push(f[0] ? speak(f[0], who) : who === 'you' ? (L.san.length === 1 ? 'Your move.' : 'Your best answer.') : 'Their best move.'); };
  for (const m of first) { if (!m) break; push(m); }
  for (let i = 0; i < extra; i++) { if (!B.moves().length) break; const r = analyse(B.fen(), { maxDepth: 3, ms: 120 }); if (!r.best) break; push(r.best); }
  { const st = new Board(fen); L.net = B.isMate() ? (B.turn === me ? -99 : 99) : Math.round(((MAT(B, me) - MAT(B, other(me))) - (MAT(st, me) - MAT(st, other(me)))) / 100); }
  L.mate = B.isMate(); L.mat = L.mate ? (B.turn === me ? 'It ends in CHECKMATE against you.' : 'It ends in checkmate for you!') : matDiff(new Board(fen), B, me);
  return L;
}
const HABIT: Record<ErrType, [string, string]> = {
  mate: ['Before every move, find ALL your opponent’s checks after it. Checks first, always!', 'チェックを見落とすとメイトされる。相手のチェックを全部さがそう。'],
  check: ['Before every move, find ALL your opponent’s checks after it.', '相手のチェックを見落とした。指す前にチェックを全部さがそう。'],
  capture: ['Before you move, look at every piece your opponent is attacking.', '取られる駒を見落とした。相手がねらっている駒を確認しよう。'],
  loose: ['Ask: “Is the square safe? Who attacks it? Who defends it?”', '守られていないマスに駒を動かした。「そのマスは安全？」と聞こう。'],
  defender: ['Before you move a piece, ask: “What is this piece defending right now?”', '守り駒を動かしてしまった。その駒が何を守っているか確認しよう。'],
  fork: ['Look for squares where ONE enemy piece can hit TWO of yours (knights love this!).', '両取りを見落とした。1つの駒で2つをねらうマスをさがそう。'],
  pin: ['Do not line up your king or queen with an enemy rook, bishop or queen.', 'ピン・串刺しを見落とした。キングやクイーンを一直線に並べないで。'],
  discovered: ['When an enemy piece moves, look at what is BEHIND it.', 'ディスカバードアタック：動いた駒の後ろを見よう。'],
  king: ['Keep the pawns in front of your castled king. Move them only with a good reason.', 'キングの守りが弱くなった。キングの前のポーンは大切に。'],
  candidates: ['Find TWO candidate moves, then compare their answers before you choose.', '候補手を2つ見つけて、比べてから指そう。'],
  fast: ['In sharp moments, sit on your hands for 5 seconds and run CCT-L.', '速く指しすぎ。大事な場面は5秒止まってCCT-L。'],
};
function deepen(fen: string, played: Move, best: Move | null, reply: Move | null, label: Label, types: ErrType[], pattern: string, replySan: string, bestSan: string, spent?: number): Deep {
  const B = new Board(fen); const me = B.turn; const bad = label === 'inaccuracy' || label === 'mistake' || label === 'blunder';
  const tempt = moveFeatures(fen, played);
  if (!bad) return { tempt: tempt.length ? tempt : ['A calm, safe move.'], trap: '', missed: null, line: null, better: null, habit: '', ja: label === 'best' ? '最善手！' : '好手。' };
  if (!tempt.length) tempt.push('It looked like a normal, quiet move.');
  const main = types.find(t => t !== 'fast') || 'candidates';
  const trap = spent !== undefined && spent < 4 ? `You moved in only ${spent} seconds: you saw YOUR idea, but not your opponent’s answer.`
    : main === 'candidates' ? 'Your move was not terrible, but you stopped at the first idea instead of comparing it with a stronger one.'
    : 'You thought about YOUR plan, but you did not ask: “What can my opponent do after this move?”';
  const rp = reply ? (() => { const A = new Board(fen); A.make(played); return A; })() : null;
  const capName = reply && reply.captured ? pieceName(reply.captured) : '';
  const missed = main === 'mate' || main === 'check' ? { tag: 'C', step: 'Checks', q: 'Can my opponent check me after my move?', a: `Yes: ${replySan}${main === 'mate' ? ' — and it leads to checkmate.' : '.'}` }
    : main === 'capture' ? { tag: 'C', step: 'Captures', q: 'What can my opponent capture after my move?', a: `${replySan} takes your ${capName}.` }
    : main === 'loose' ? { tag: 'L', step: 'Loose pieces', q: 'Is my piece safe on its new square? Is it defended?', a: `No: ${replySan} takes it${capName ? ` (your ${capName})` : ''}.` }
    : main === 'defender' ? { tag: 'L', step: 'Loose pieces', q: 'Does my move remove a defender?', a: `Yes: then ${replySan} wins your ${capName || 'piece'}.` }
    : main === 'fork' || main === 'pin' || main === 'discovered' || main === 'king' ? { tag: 'T', step: 'Threats', q: 'What is my opponent’s strongest threat after my move?', a: `${replySan}${pattern ? ` (${pattern})` : ''}.` }
    : { tag: '2', step: 'Compare two moves', q: 'Did I compare at least two candidate moves?', a: bestSan ? `${bestSan} was stronger.` : 'There was a stronger move.' };
  void rp;
  const line = reply ? playLine(fen, [played, reply], 4, me) : playLine(fen, [played], 4, me);
  if (!line.mate && line.net >= 0 && label !== 'inaccuracy') line.mat += ' But the trouble is not over: the opponent’s pieces become very active.';
  let better: Deep['better'] = null;
  if (best && uci(best) !== uci(played)) {
    const bl = playLine(fen, [best], 2, me); const why = moveFeatures(fen, best);
    if (reply && reply.captured) { const A = new Board(fen); A.make(best); if (A.b[reply.to] && colorOf(A.b[reply.to]) === me && !A.attackers(reply.to, other(me)).length) why.push(`Your ${pieceName(A.b[reply.to])} on ${sqName(reply.to)} stays safe.`); }
    if (!why.length) why.push('It keeps all your pieces safe and gives your opponent no strong reply.');
    if (bl.net <= -3 && !bl.mate) why.push('Your position was already difficult here. Even the best move loses something: the real mistake came a move or two earlier.');
    better = { ...bl, why };
  }
  const [habit, ja] = HABIT[main];
  return { tempt, trap, missed, line, better, habit: types.includes('fast') && main !== 'fast' ? habit + ' ' + HABIT.fast[0] : habit, ja };
}

/** check the student's OWN intended move in a position (it may differ from the game move) */
export function checkIntended(fen: string, m: Move) { return reviewMove(fen, m); }

/** high-risk moments for Critical-Moment Mode (decided before the student sees the answer) */
export function isCritical(fen: string, played: Move, last?: Move, rev?: Review): boolean {
  const B = new Board(fen); const me = B.turn;
  if (B.inCheck()) return true;
  if (last && (last.captured || new Board(fen).inCheck())) return true;
  if (played.captured || /[+#]/.test(B.san(played))) return true;
  const t = played.piece.toLowerCase(); if (t === 'q' || t === 'k') return true;
  if (t === 'p') { const A = new Board(fen); A.make(played); if (A.attacksFrom(played.to).some(s => A.b[s] && A.b[s].toLowerCase() === 'p' && colorOf(A.b[s]) !== me)) return true; } // pawn break
  if (hanging(B, me).length) return true;
  if (rev && rev.label !== 'best' && rev.label !== 'good') return true; // large evaluation change
  return false;
}

/* ======================== patterns across games (this device) ======================== */
export type Stats = { games: number; moves: number; types: Partial<Record<ErrType, number>>; saves: number; labels: Partial<Record<Label, number>>; stepsOk?: number; stepsAll?: number };
export const emptyStats = (): Stats => ({ games: 0, moves: 0, types: {}, saves: 0, labels: {} });
export function addGame(S: Stats, reviews: Review[], saves: number, steps?: { ok: number; all: number }): Stats {
  const n: Stats = { games: S.games + 1, moves: S.moves + reviews.length, types: { ...S.types }, saves: S.saves + saves, labels: { ...S.labels }, stepsOk: (S.stepsOk || 0) + (steps ? steps.ok : 0), stepsAll: (S.stepsAll || 0) + (steps ? steps.all : 0) };
  reviews.forEach(r => { n.labels[r.label] = (n.labels[r.label] || 0) + 1; r.types.forEach(t => { n.types[t] = (n.types[t] || 0) + 1; }); });
  return n;
}
/** "You often …" lines: types seen at least twice, most common first */
export function patternLines(S: Stats): { type: ErrType; n: number; text: string; ja: string }[] {
  return (Object.entries(S.types) as [ErrType, number][]).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([type, n]) => ({ type, n, text: ERR_NAME[type].often, ja: ERR_NAME[type].ja }));
}

/* ======================== 🔁 Fix-my-blunders deck (spaced repetition) ======================== */
export type Card = { id: string; fen: string; bad: string; best: string; lesson: string; box: number; due: number; game: string; reps?: number; last?: number; ease?: number };
const DAY = 86400000; export const GAPS = [0, 1, 3, 7, 14, 30]; // Blunder Radar 2.0: the brief's schedule, scaled per card by `ease`
export function addCards(deck: Card[], fen0: string[], reviews: Review[], game: string, now = Date.now()): Card[] {
  const out = deck.slice();
  reviews.forEach((r, i) => {
    if (!(r.label === 'mistake' || r.label === 'blunder') || !r.best) return;
    const fen = fen0[i]; const id = fen.split(' ').slice(0, 4).join(' ');
    if (out.some(c => c.id === id)) return;
    out.push({ id, fen, bad: uci(r.played), best: uci(r.best), lesson: r.lesson, box: 0, due: now + 10 * 60000, game });
  });
  return out.slice(-80);
}
export const dueCards = (deck: Card[], now = Date.now()) => deck.filter(c => c.due <= now).sort((a, b) => a.due - b.due);
export function gradeCard(deck: Card[], id: string, ok: boolean, now = Date.now()): Card[] {
  return deck.map(c => { if (c.id !== id) return c; const e0 = c.ease || 1;
    if (ok) { const ease = Math.min(1.3, Math.round((e0 + 0.05) * 100) / 100); const box = Math.min(5, c.box + 1); return { ...c, box, ease, due: now + Math.max(1, Math.round(GAPS[box] * ease)) * DAY, reps: (c.reps || 0) + 1, last: now }; }
    const ease = Math.max(0.5, Math.round((e0 - 0.2) * 100) / 100); return { ...c, box: 0, ease, due: now + 5 * 60000, reps: (c.reps || 0) + 1, last: now }; });
}
/** is the student's move in a deck position safe? (no worse than "good" compared with the best) */
export function deckMoveOk(fen: string, m: Move): { ok: boolean; rev: Review } { const rev = reviewMove(fen, m); return { ok: rev.label === 'best' || rev.label === 'good', rev }; }

/** tiny glossary: English chess words with Japanese (shown under explanations) */
export const GLOSS: Record<string, string> = { check: 'チェック（王手）', capture: '駒を取る', threat: '狙い・おどし', fork: '両取り', pin: 'ピン（動けない）', skewer: '串刺し', loose: '守られていない', defender: '守り駒', 'back rank': '一番後ろの段', blunder: '大悪手', mistake: '悪手', inaccuracy: '疑問手', candidate: '候補手' };
export const LABEL_INFO: Record<Label, { icon: string; en: string; ja: string; color: string }> = {
  best: { icon: '✅', en: 'Best', ja: '最善', color: '#2fb36b' }, good: { icon: '👍', en: 'Good', ja: '好手', color: '#5aa9e6' },
  inaccuracy: { icon: '🟡', en: 'Inaccuracy', ja: '疑問手', color: '#e8b923' }, mistake: { icon: '🟠', en: 'Mistake', ja: '悪手', color: '#f08a24' },
  blunder: { icon: '🔴', en: 'Blunder', ja: '大悪手', color: '#e5484d' },
};
export { sqIndex };

/* ======================== whole-game numbers: eval bar, graph, accuracy (Nov 2026) ======================== */
/** quick evaluation of a position, WHITE's view in centipawns, plus the engine's best move there */
export function quickEval(fen: string): { cp: number; best: string } {
  const B = new Board(fen); const sgn = B.turn === 'w' ? 1 : -1;
  if (!B.moves().length) return { cp: B.inCheck() ? -sgn * MATE : 0, best: '' };
  const r = analyse(fen, { maxDepth: 4, ms: 150, nodes: 60000 });
  return { cp: sgn * r.score, best: r.best ? uci(r.best) : '' };
}
/** white's winning chances 0…100 (for the bar and the graph) */
export const winPct = (cpWhite: number) => 50 + 50 * chances(cpWhite);
/** accuracy of one move 0…100 from the mover's win% before and after (Lichess's published formula) */
export const moveAcc = (wBefore: number, wAfter: number) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, wBefore - wAfter)) - 3.1669));
export type Side = { acc: number; n: number; counts: Record<Label, number>; plies: Record<Label, number[]> };
/** per-move labels + accuracy for both sides. evals[i] = white cp BEFORE ply i (length = plies + 1) */
export function gameSummary(evals: number[], bests: string[], played: string[], fix: Record<number, Label> = {}): { w: Side; b: Side; labels: Label[]; turn: number } {
  const mk = (): Side => ({ acc: 0, n: 0, counts: { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 }, plies: { best: [], good: [], inaccuracy: [], mistake: [], blunder: [] } });
  const S = { w: mk(), b: mk() }; const labels: Label[] = []; let turn = -1, swing = 0;
  for (let i = 0; i < played.length; i++) {
    if (evals[i] === undefined || evals[i + 1] === undefined) break;
    const side = (sideAt[i] ?? (i % 2 === 0 ? 'w' : 'b')) as 'w' | 'b'; const sgn = side === 'w' ? 1 : -1;
    const before = evals[i] * sgn, after = evals[i + 1] * sgn;
    const L = fix[i] || labelFor(before, after, bests[i] === played[i]);
    labels.push(L); const X = S[side]; X.counts[L]++; X.plies[L].push(i);
    const wb = 50 + 50 * chances(before), wa = 50 + 50 * chances(after); X.acc += moveAcc(wb, wa); X.n++;
    const sw = Math.abs(winPct(evals[i + 1]) - winPct(evals[i])); if (sw > swing) { swing = sw; turn = i; }
  }
  S.w.acc = S.w.n ? Math.round(10 * S.w.acc / S.w.n) / 10 : 0; S.b.acc = S.b.n ? Math.round(10 * S.b.acc / S.b.n) / 10 : 0;
  return { ...S, labels, turn };
}
let sideAt: ('w' | 'b')[] = [];
/** tell gameSummary who moved at each ply (games can start with Black to move) */
export function setSides(s: ('w' | 'b')[]) { sideAt = s; }

/* ======================== 🏅 Radar rank ======================== */
export const RANKS = [
  { id: 'cadet', icon: '🥉', name: 'Radar Cadet', ja: 'レーダー見習い', need: 'Everyone starts here.' },
  { id: 'scout', icon: '🥈', name: 'Radar Scout', ja: 'レーダー隊員', need: 'Review 3 games with 50% of CCT-L answers right.' },
  { id: 'captain', icon: '🥇', name: 'Radar Captain', ja: 'レーダー隊長', need: 'Review 8 games with 65% right.' },
  { id: 'admiral', icon: '🏅', name: 'Radar Admiral', ja: 'レーダー提督', need: 'Review 15 games with 80% right and 5 radar saves.' },
];
export function rankOf(S: Stats & { stepsOk?: number; stepsAll?: number }): { rank: typeof RANKS[number]; next: typeof RANKS[number] | null; pct: number } {
  const pct = S.stepsAll ? Math.round(100 * (S.stepsOk || 0) / S.stepsAll) : 0;
  let i = 0; if (S.games >= 3 && pct >= 50) i = 1; if (S.games >= 8 && pct >= 65) i = 2; if (S.games >= 15 && pct >= 80 && S.saves >= 5) i = 3;
  return { rank: RANKS[i], next: RANKS[i + 1] || null, pct };
}
