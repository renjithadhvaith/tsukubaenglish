// @ts-nocheck -- checked by radar.test.ts (categories, key moments, coach, dashboard); strict index-signature style skipped
/* 📊 Blunder Radar statistics (Nov 2026, Batch B).
   • every mistake gets ONE main category (12): missed check, missed capture, missed tactic, loose piece, removed defender,
     king safety, time pressure, attention, tunnel vision, overcomplication, opening knowledge, strategic
   • key moments: where the game first collapsed, your move before it, your move after it
   • one personalised "Blunder Coach" message per game + a summary sentence across games
   • mistake records (phase, piece, board area, winning/losing, time trouble, missed vs overrated…) for the dashboard */
import { Board, other, val, pieceName, colorOf, sqName, type Color } from './chess';
import { cctl, type Review } from './coach';
import { chances } from './engine';
import { bookMove, book } from './openings';
import { complexMove } from './radarThink';
import { whyMissed, type WhyId } from './radarTrain';
import { shapesOfTypes } from './dangerMap';

export type Cat = 'check' | 'capture' | 'tactic' | 'loose' | 'defender' | 'king' | 'time' | 'attention' | 'tunnel' | 'overcomp' | 'opening' | 'strategic';
export const CATS: Record<Cat, { en: string; ja: string; icon: string; coach: string; habit: string }> = {
  check: { en: 'Missed check', ja: 'チェックの見落とし', icon: '➕', coach: 'You missed a check. Before moving, ask: can my opponent check me after my move?', habit: 'Before every move, find ALL of your opponent’s checks after it.' },
  capture: { en: 'Missed capture', ja: '駒取りの見落とし', icon: '🍽️', coach: 'You missed a capture. Before moving, look at every piece your opponent can take after your move.', habit: 'Before you move, list every capture your opponent will have.' },
  tactic: { en: 'Missed fork, pin, skewer or discovered attack', ja: '戦術の見落とし', icon: '🍴', coach: 'You missed a tactic. Before moving, scan knight, bishop, queen and pawn forks, and the lines to your king and queen.', habit: 'Scan forks and lines (pins, skewers, discovered attacks) before you move.' },
  loose: { en: 'Loose piece', ja: '守られていない駒', icon: '🟡', coach: 'You left a piece loose. Before moving, identify every undefended piece.', habit: 'Before you move, find every undefended piece: yours AND theirs.' },
  defender: { en: 'Removed defender', ja: '守り駒をどかした', icon: '🛡️', coach: 'You moved a defender away. Before moving a piece, ask what it is protecting.', habit: 'Before you move a piece, ask: what is it defending right now?' },
  king: { en: 'King-safety error', ja: 'キングの安全ミス', icon: '👑', coach: 'Your king got exposed. Keep the pawns in front of your king and count the attackers near it.', habit: 'Count the attackers near your king before you open lines.' },
  time: { en: 'Time-pressure error', ja: '時間切れ寸前のミス', icon: '⏰', coach: 'You were in time trouble. Play simple moves that keep your pieces safe and conserve time.', habit: 'Save time early: play simple, safe moves when the clock is low.' },
  attention: { en: 'Attention error (too fast)', ja: '不注意（速すぎ）', icon: '⚡', coach: 'You moved too fast in an important moment. Pause for 5 seconds and run CCT-L before you move.', habit: 'Pause 5 seconds and run CCT-L in every critical moment.' },
  tunnel: { en: 'Tunnel vision', ja: '視野が狭くなった', icon: '🔭', coach: 'You focused on your own attack and missed your opponent’s counterplay. Always identify their threat first.', habit: 'Ask “What is my opponent threatening?” BEFORE you look at your own ideas.' },
  overcomp: { en: 'Overcomplication', ja: '複雑にしすぎ', icon: '🌀', coach: 'You played a complicated move without calculating the reply. Choose the simplest safe move when the position is unclear.', habit: 'If you cannot explain their best reply, choose the simplest safe move.' },
  opening: { en: 'Opening-knowledge error', ja: 'オープニングの知識', icon: '📖', coach: 'You left your opening plan too early. Practise the first moves of your opening in 📖 Openings.', habit: 'Learn the first 6–8 moves of your opening and the reason for each.' },
  strategic: { en: 'Strategic error', ja: '方針のミス', icon: '🧭', coach: 'No big tactic was missed, but your plan drifted. Compare two candidate moves and pick the one that improves your worst piece.', habit: 'Compare two candidate moves and improve your worst piece.' },
};
const SEVERITY: Cat[] = ['king', 'check', 'tactic', 'defender', 'loose', 'capture', 'tunnel', 'overcomp', 'time', 'attention', 'opening', 'strategic'];
export const MOTIFS = ['fork', 'pin/skewer', 'discovered attack', 'back-rank mate', 'mating attack', 'hanging piece', 'check', 'none'];
export type Rec = {
  id: string; gid: string; date: string; color: 'w' | 'b'; opening: string; tc: string; result: 'win' | 'loss' | 'draw' | '?';
  ply: number; moveNo: number; san: string; label: string; cat: Cat; motif: string; piece: string; square: string; area: string;
  phase: 'opening' | 'middlegame' | 'endgame'; situation: 'winning' | 'balanced' | 'losing'; timeTrouble: boolean; kind: 'missed' | 'overrated' | 'other'; lesson: string; capture: boolean;
  fen?: string; best?: string; shape?: string; why?: WhyId; whyText?: string;
};

export function phaseOf(fen: string): Rec['phase'] {
  const B = new Board(fen); let np = 0, queens = 0; for (const p of B.b) { if (!p) continue; const t = p.toLowerCase(); if ('nbrq'.includes(t)) np += val(p) / 100; if (t === 'q') queens++; }
  if (B.full <= 10 && np >= 48) return 'opening';
  if (np <= 26 || (!queens && np <= 32)) return 'endgame';
  return 'middlegame';
}
export function tcBucket(tc: string): string { const [a, b] = String(tc || '').split('+').map(Number); if (!a) return 'unknown'; const t = a + 40 * (b || 0); return t < 180 ? 'bullet' : t < 600 ? 'blitz' : t < 1800 ? 'rapid' : 'classical'; }
export function resultFor(res: string, you: 'w' | 'b'): Rec['result'] { if (res === '1/2-1/2') return 'draw'; if (res === '1-0') return you === 'w' ? 'win' : 'loss'; if (res === '0-1') return you === 'b' ? 'win' : 'loss'; return '?'; }
const inBook = (fen: string) => (book()!.get(fen.split(' ').slice(0, 4).join(' ')) || []).length > 0;

/** the main category of one mistake (and the details the dashboard needs) */
export function categorize(rev: Review, ctx: { fen: string; ply: number; clkLeft?: number; base?: number; spent?: number }): Omit<Rec, 'id' | 'gid' | 'date' | 'color' | 'opening' | 'tc' | 'result' | 'lesson'> {
  const B = new Board(ctx.fen); const me = B.turn as Color; const m = rev.played; const types = rev.types;
  const timeTrouble = ctx.clkLeft !== undefined && (ctx.clkLeft < 30 || (!!ctx.base && ctx.clkLeft < ctx.base * 0.1));
  const aggressive = !!m.captured || /\+|#/.test(rev.playedSan) || !!complexMove(ctx.fen, m);
  const F = cctl(ctx.fen);
  const exploited = !!rev.reply && (F.weak.includes(rev.reply.to) || F.threats.some(t => t.worth >= 300 && t.arrows.some(a => a.to === rev.reply!.to || a.from === rev.reply!.from)));
  const tacticalType = types.find(t => ['mate', 'check', 'capture', 'fork', 'pin', 'discovered', 'loose', 'defender', 'king'].includes(t));
  let cat: Cat;
  if (timeTrouble) cat = 'time';
  else if (ctx.spent !== undefined && ctx.spent < 3 && (rev.label === 'mistake' || rev.label === 'blunder')) cat = 'attention';
  else if (ctx.ply < 24 && inBook(ctx.fen) && !bookMove(ctx.fen, uciOf(m)) && !tacticalType) cat = 'opening';
  else if (aggressive && exploited && (F.weak.length || F.threats.some(t => t.worth >= 300))) cat = 'tunnel';
  else if (complexMove(ctx.fen, m) && (rev.label === 'mistake' || rev.label === 'blunder') && rev.best && !complexMove(ctx.fen, rev.best)) cat = 'overcomp';
  else if (types.includes('mate')) cat = types.includes('king') ? 'king' : 'check';
  else if (types.includes('check')) cat = 'check';
  else if (types.includes('fork') || types.includes('pin') || types.includes('discovered')) cat = 'tactic';
  else if (types.includes('defender')) cat = 'defender';
  else if (types.includes('loose')) cat = 'loose';
  else if (types.includes('capture')) cat = 'capture';
  else if (types.includes('king')) cat = 'king';
  else cat = 'strategic';
  const motif = types.includes('fork') ? 'fork' : types.includes('pin') ? 'pin/skewer' : types.includes('discovered') ? 'discovered attack' : types.includes('mate') ? (/back-rank/.test(rev.pattern) ? 'back-rank mate' : 'mating attack') : (types.includes('loose') || types.includes('capture') || types.includes('defender')) ? 'hanging piece' : types.includes('check') ? 'check' : 'none';
  const lostSq = rev.reply && rev.reply.captured ? rev.reply.to : m.to;
  const A = new Board(ctx.fen); A.make(m); const lostPiece = rev.reply && rev.reply.captured ? rev.reply.captured : m.piece;
  const forkPiece = types.includes('fork') && rev.reply ? pieceName(rev.reply.piece) : '';
  const f = lostSq & 7, r0 = lostSq >> 3, r = me === 'w' ? r0 : 7 - r0;
  const area = `${f <= 2 ? 'queenside' : f <= 4 ? 'center' : 'kingside'} · ${r <= 2 ? 'your side' : r <= 4 ? 'middle' : 'their side'}`;
  const situation = rev.bestScore > 150 ? 'winning' : rev.bestScore < -150 ? 'losing' : 'balanced';
  const kind = tacticalType && !aggressive ? 'missed' : aggressive ? 'overrated' : 'other';
  return { ply: ctx.ply, moveNo: B.full, san: rev.playedSan, label: rev.label, cat, motif: forkPiece && motif === 'fork' ? `${forkPiece} fork` : motif, piece: pieceName(lostPiece), square: sqName(lostSq), area, phase: phaseOf(ctx.fen), situation, timeTrouble, kind, capture: !!m.captured };
}
const uciOf = (m: any) => 'abcdefgh'[m.from & 7] + ((m.from >> 3) + 1) + 'abcdefgh'[m.to & 7] + ((m.to >> 3) + 1) + (m.promo ? m.promo.toLowerCase() : '');

/** mistake records of one reviewed game */
export function gameRecords(game: any, you: 'w' | 'b', reviews: Record<number, Review>, gid: string, opening: string, date: string): Rec[] {
  const base = +(String(game.headers.TimeControl || '').split('+')[0] || 0) || undefined;
  return Object.keys(reviews).map(Number).sort((a, b) => a - b).filter(i => ['inaccuracy', 'mistake', 'blunder'].includes(reviews[i].label)).map(i => {
    const p = game.plies[i]; const prevMine = game.plies[i - 2]; const clkLeft = prevMine?.clk ?? (p.clk !== undefined ? p.clk + (p.spent || 0) : undefined);
    const c = categorize(reviews[i], { fen: p.fenBefore, ply: i, clkLeft, base, spent: p.spent });
    const r = reviews[i]; let W: any = null; try { W = whyMissed(r, p.fenBefore, c.cat, { clkLeft, spent: p.spent }); } catch { /* */ }
    const bestU = r.best ? 'abcdefgh'[r.best.from & 7] + ((r.best.from >> 3) + 1) + 'abcdefgh'[r.best.to & 7] + ((r.best.to >> 3) + 1) + (r.best.promo ? r.best.promo.toLowerCase() : '') : undefined;
    return { ...c, id: gid + ':' + i, gid, date, color: you, opening, tc: tcBucket(game.headers.TimeControl), result: resultFor(game.result, you), lesson: r.lesson,
      fen: p.fenBefore, best: bestU, shape: (W && W.shape) || shapesOfTypes(r.types, r.pattern)[0], why: W ? W.id : undefined, whyText: W ? W.text : undefined };
  });
}

/** the instructive moments: where the evaluation first collapsed, plus your move before and after */
export function keyMoments(plies: any[], you: 'w' | 'b', reviews: Record<number, Review>, evals: { cp: number }[]): { collapse: number; before: number; after: number } | null {
  const mineIdx = Object.keys(reviews).map(Number).sort((a, b) => a - b);
  const sgn = (i: number) => (new Board(plies[i].fenBefore).turn === 'w' ? 1 : -1);
  let collapse = -1;
  for (const i of mineIdx) {
    const r = reviews[i]; const e0 = evals[i], e1 = evals[i + 1];
    const drop = e0 && e1 ? (chances(e0.cp * sgn(i)) - chances(e1.cp * sgn(i))) * 50 : 0;
    if (r.label === 'blunder' || r.label === 'mistake' || drop >= 15) { collapse = i; break; }
  }
  if (collapse < 0) return null;
  const k = mineIdx.indexOf(collapse);
  return { collapse, before: k > 0 ? mineIdx[k - 1] : -1, after: k + 1 < mineIdx.length ? mineIdx[k + 1] : -1 };
}

/** one coaching message for this game */
export function coachMessage(recs: Rec[]): { cat: Cat | null; en: string; ja: string } {
  if (!recs.length) return { cat: null, en: 'Clean game! You kept your pieces safe. Keep pausing before every move.', ja: 'ミスなし！この調子で毎回チェックしよう。' };
  const count: Record<string, number> = {}; recs.forEach(r => { count[r.cat] = (count[r.cat] || 0) + (r.label === 'blunder' ? 3 : r.label === 'mistake' ? 2 : 1); });
  const top = (Object.keys(count) as Cat[]).sort((a, b) => count[b] - count[a] || SEVERITY.indexOf(a) - SEVERITY.indexOf(b))[0];
  const forks = recs.filter(r => /fork/.test(r.motif)).length;
  if (top === 'tactic' && forks >= 2) return { cat: top, en: 'You repeatedly missed forks. Before moving, scan knight, bishop, queen and pawn forks.', ja: '両取りを何度も見落とした。指す前にフォークをさがそう。' };
  return { cat: top, en: CATS[top].coach, ja: CATS[top].ja };
}

/** a personalised sentence across many games: “You repeatedly miss knight forks and leave pieces undefended after captures. …” */
export function summarySentence(recs: Rec[]): string {
  if (recs.length < 2) return '';
  const phrase = (k: string): string => {
    const [type, val2] = k.split('=');
    if (type === 'motif') return val2.includes('fork') ? `miss ${val2}s` : val2 === 'pin/skewer' ? 'miss pins and skewers' : val2 === 'discovered attack' ? 'miss discovered attacks' : val2 === 'back-rank mate' ? 'miss back-rank mate threats' : val2 === 'mating attack' ? 'miss mating attacks' : 'leave pieces hanging';
    const capCtx = recs.filter(r => r.cat === val2 && r.capture).length >= 2 ? ' after captures' : '';
    const m: Record<string, string> = { check: 'miss your opponent’s checks', capture: 'miss your opponent’s captures', tactic: 'miss tactics', loose: `leave pieces undefended${capCtx}`, defender: 'move pieces that were defending something', king: 'weaken your king', time: 'blunder in time trouble', attention: 'move too fast in critical moments', tunnel: 'focus on your own attack and miss their threats', overcomp: 'play complicated moves without checking the reply', opening: 'leave your opening plan too early', strategic: 'drift without a clear plan' };
    return m[val2] || val2;
  };
  const tally: Record<string, number> = {};
  recs.forEach(r => { tally['cat=' + r.cat] = (tally['cat=' + r.cat] || 0) + 1; if (r.motif !== 'none' && r.motif !== 'check') tally['motif=' + r.motif] = (tally['motif=' + r.motif] || 0) + 1; });
  let keys = Object.keys(tally).filter(k => tally[k] >= 2);
  /* say the specific thing once: "knight forks" instead of "tactics", "pieces undefended" instead of "hanging pieces" */
  if (keys.some(k => /^motif=(.*fork|pin|discovered|back-rank|mating)/.test(k))) keys = keys.filter(k => k !== 'cat=tactic');
  if (keys.some(k => /^cat=(loose|capture|defender)$/.test(k))) keys = keys.filter(k => k !== 'motif=hanging piece');
  keys.sort((a, b) => tally[b] - tally[a] || (a.startsWith('motif=') ? -1 : 1));
  const picked: string[] = []; for (const k of keys) { const p = phrase(k); if (!picked.some(x => phrase(x) === p)) picked.push(k); if (picked.length === 2) break; }
  if (!picked.length) return '';
  const firstCat = (picked.find(k => k.startsWith('cat=')) || 'cat=' + recs[0].cat).split('=')[1] as Cat;
  const capAdvice = picked.some(k => phrase(k).includes('after captures')) ? ' Before capturing, check whether the recapture exposes your king or leaves another piece loose.' : ' ' + CATS[firstCat].habit;
  return `You repeatedly ${picked.map(phrase).join(' and ')}.${capAdvice}`;
}

/* ======================== dashboard ======================== */
export type Filters = Partial<Record<'color' | 'opening' | 'tc' | 'result' | 'cat' | 'motif' | 'phase', string>>;
export function applyFilters(recs: Rec[], f: Filters): Rec[] { return recs.filter(r => (Object.entries(f) as [keyof Filters, string][]).every(([k, v]) => !v || String((r as any)[k]) === v)); }
export function countBy(recs: Rec[], key: keyof Rec): [string, number][] { const c: Record<string, number> = {}; recs.forEach(r => { const k = String(r[key]); c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]); }
export function dashboard(recs: Rec[]) {
  const n = recs.length; const pct = (x: number) => (n ? Math.round(100 * x / n) : 0);
  return {
    n, cats: countBy(recs, 'cat'), motifs: countBy(recs.filter(r => r.motif !== 'none'), 'motif'), phases: countBy(recs, 'phase'), pieces: countBy(recs, 'piece'), areas: countBy(recs, 'area'),
    situations: countBy(recs, 'situation'), timeTroublePct: pct(recs.filter(r => r.timeTrouble).length),
    whys: countBy(recs.filter(r => r.why), 'why'),
    missed: recs.filter(r => r.kind === 'missed').length, overrated: recs.filter(r => r.kind === 'overrated').length, summary: summarySentence(recs),
  };
}
export const filterOptions = (recs: Rec[], key: keyof Rec) => Array.from(new Set(recs.map(r => String(r[key])))).sort();
export { other, colorOf };

/* ======================== opening practice: what kind of error was it? ======================== */
export type OpenClass = 'knowledge' | 'blunder' | 'attention' | 'strategic';
export const OPEN_CLASS: Record<OpenClass, { icon: string; en: string; ja: string; tip: string }> = {
  knowledge: { icon: '📖', en: 'Opening-knowledge error', ja: '定跡の知識', tip: 'You did not know the book move. Learn it in 🧠 Memorize.' },
  blunder: { icon: '💥', en: 'Blunder (you checked, but missed it)', ja: '見落とし', tip: 'You ran CCT-L but still missed the tactic. Look at their checks and captures after YOUR move.' },
  attention: { icon: '⚡', en: 'Attention error', ja: '不注意', tip: 'You moved without the CCT-L check. Press ⚡ Run CCT-L check before every move after they leave the book.' },
  strategic: { icon: '🧭', en: 'Strategic error', ja: '方針のミス', tip: 'No tactic was missed, but the plan was weak. Follow the opening plan: develop, castle, fight for the center.' },
};
const TACTICAL = ['mate', 'check', 'capture', 'fork', 'pin', 'discovered', 'loose', 'defender', 'king'];
export function openClass(rev: Review, o: { wasBook: boolean; usedCct: boolean }): OpenClass | null {
  if (rev.label === 'best' || rev.label === 'good') return null;
  const tactical = rev.types.some(t => TACTICAL.includes(t));
  if (rev.label === 'inaccuracy') return o.wasBook ? 'knowledge' : 'strategic';
  if (tactical) return o.usedCct ? 'blunder' : 'attention';
  return o.wasBook ? 'knowledge' : 'strategic';
}
