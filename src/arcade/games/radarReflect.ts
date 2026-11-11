// @ts-nocheck -- checked by radarReflect.test.ts; strict index-signature style skipped like the other game files
/* 🪞 THE MIRROR (Blunder Radar 2.0, Batch 1, Nov 2026). No React, no engine search in this file.
   1. gameId / resolveGameId  : a collision-safe id for a game (the old id was title + colour + number of plies, so two
                                games against the same player on the same day with the same length shared one record).
                                Old saved games keep their old id, so nothing that is already stored is lost or doubled.
   2. mirrorSummary           : the FACTS of a game before any engine truth: opening, castling, pawn structure, trades,
                                when the middlegame and endgame began, how it ended, clock data yes/no.
   3. Reflection + store      : the player's own answers, kept per game id (their own key, never trimmed with the game list).
   4. predictionVsReality     : the answers against the analysis. Every verdict names its evidence and how sure the engine
                                is (clear tactic / positional judgement / engine preference; Stockfish or the small engine).
   5. assessmentTrend         : is the self-assessment getting better? Says "not enough data" instead of inventing a score. */
import { Board, val, colorOf, pieceName, sqName, uci, type Color } from './chess';
import { chances, MATE } from './engine';
import { leftBook, book } from './openings';
import { phaseOf } from './radarStats';
import { parsePGN, gameTitle, type Game } from './pgn';

/* ======================== 1. game ids ======================== */
function fnv(s: string): string { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); }
/** the id every OLD record uses (kept so that old games, mistakes and cards are still found) */
export const legacyGameId = (game: Game, you: 'w' | 'b') => gameTitle(game) + you + game.plies.length;
/** new id: players + date + time + site + start position + EVERY move. The same game imported twice gets the same id. */
export function gameId(game: Game, you: 'w' | 'b'): string {
  const H = game.headers || {}; const moves = game.plies.map(p => p.uci).join(' ');
  const meta = [H.White, H.Black, H.UTCDate || H.Date, H.UTCTime || H.StartTime || '', H.Site || H.Link || '', game.startFen].map(x => x || '').join('|');
  return `g2:${fnv(meta + '#' + moves)}${fnv(moves + '#' + meta)}:${you}:${game.plies.length}`;
}
const sameMoves = (pgn: string, game: Game) => { try { const g = parsePGN(pgn)[0]; return !!g && g.plies.length === game.plies.length && g.plies.every((p, i) => p.uci === game.plies[i].uci); } catch { return false; } };
/** which id to use for this game: its new id; or the old one when THIS game (same moves) is already saved under it */
export function resolveGameId(game: Game, you: 'w' | 'b', saved: { id: string; pgn?: string }[] = []): string {
  const id = gameId(game, you); if (saved.some(g => g.id === id)) return id;
  const old = legacyGameId(game, you); const hit = saved.find(g => g.id === old);
  if (hit && (!hit.pgn || sameMoves(hit.pgn, game))) return old;
  return id;
}

/* ======================== 2. the factual summary ======================== */
const mvNo = (i: number, startBlack = false) => { const k = i + (startBlack ? 1 : 0); return `${Math.floor(k / 2) + 1}${k % 2 ? '…' : '.'}`; };
const WHO = { w: 'White', b: 'Black' };
export function fensOf(game: Game): string[] { const out = game.plies.map(p => p.fenBefore); if (!game.plies.length) return [game.startFen]; const L = game.plies[game.plies.length - 1]; const B = new Board(L.fenBefore); B.make(L.move); out.push(B.fen()); return out; }

type PawnFacts = { islands: number; doubled: string[]; isolated: string[]; passed: string[] };
/** pawn facts of one side: islands, doubled files, isolated pawns, passed pawns (no enemy pawn in front on the same or a neighbour file) */
export function pawnFacts(B: Board, side: Color): PawnFacts {
  const mine: number[][] = Array.from({ length: 8 }, () => []); const theirs: number[][] = Array.from({ length: 8 }, () => []);
  for (let s = 0; s < 64; s++) { const p = B.b[s]; if (!p || p.toLowerCase() !== 'p') continue; (colorOf(p) === side ? mine : theirs)[s & 7].push(s >> 3); }
  const F = 'abcdefgh'; let islands = 0; const doubled: string[] = [], isolated: string[] = [], passed: string[] = [];
  for (let f = 0; f < 8; f++) {
    if (!mine[f].length) continue;
    if (f === 0 || !mine[f - 1].length) islands++;
    if (mine[f].length > 1) doubled.push(F[f]);
    if (!(f > 0 && mine[f - 1].length) && !(f < 7 && mine[f + 1].length)) isolated.push(F[f]);
    for (const r of mine[f]) {
      const ahead = (er: number) => (side === 'w' ? er > r : er < r);
      const blocked = [f - 1, f, f + 1].some(g => g >= 0 && g < 8 && theirs[g].some(ahead));
      if (!blocked) passed.push(F[f] + (r + 1));
    }
  }
  return { islands, doubled, isolated, passed };
}
/** files with no pawns at all (open) and with pawns of one side only (half-open) */
export function fileFacts(B: Board): { open: string[]; half: string[] } {
  const w = Array(8).fill(0), b = Array(8).fill(0);
  for (let s = 0; s < 64; s++) { const p = B.b[s]; if (p === 'P') w[s & 7]++; else if (p === 'p') b[s & 7]++; }
  const F = 'abcdefgh'; const open: string[] = [], half: string[] = [];
  for (let f = 0; f < 8; f++) { if (!w[f] && !b[f]) open.push(F[f]); else if (!w[f] || !b[f]) half.push(F[f]); }
  return { open, half };
}
const centre = (B: Board): string => {
  /* a file is blocked when a white pawn stands directly below a black pawn on it */
  const blocked = (f: number) => { for (let r = 1; r < 6; r++) if (B.b[r * 8 + f] === 'P' && B.b[(r + 1) * 8 + f] === 'p') return true; return false; };
  let n = 0; for (let r = 0; r < 8; r++) for (const f of [3, 4]) { const p = B.b[r * 8 + f]; if (p === 'P' || p === 'p') n++; }
  const d = blocked(3), e = blocked(4);
  if (!n) return 'The centre is open: no d- or e-pawns are left.';
  if (d && e) return 'The centre is closed: the d- and e-pawns block each other.';
  if (d || e) return `The ${d ? 'd' : 'e'}-pawns are fixed: they stand face to face and cannot move.`;
  if (n <= 2) return 'The centre is half-open: few d- and e-pawns are left.';
  return 'The centre pawns can still move or trade (nothing is fixed yet).';
};
const matLine = (B: Board, c: Color) => { const n: Record<string, number> = {}; B.b.forEach(p => { if (p && colorOf(p) === c && p.toLowerCase() !== 'k') n[p.toLowerCase()] = (n[p.toLowerCase()] || 0) + 1; }); const L = { q: 'Q', r: 'R', b: 'B', n: 'N' }; const parts = ['q', 'r', 'b', 'n'].filter(t => n[t]).map(t => (n[t] > 1 ? n[t] : '') + L[t]); parts.push(`${n.p || 0} pawn${n.p === 1 ? '' : 's'}`); return parts.join(' + '); };

export type MirrorSummary = {
  moves: number; startBlack: boolean;
  opening: { name: string; from: 'book' | 'pgn' | 'none'; leftAt: number | null; text: string };
  castling: string[]; structure: { at: number; lines: string[] } | null; exchanges: { ply: number; text: string }[];
  phases: { middlegame: number | null; endgame: number | null; lines: string[] }; ending: string[]; clock: { has: boolean; text: string };
};
/** The opening of a game, named only when the name is certain.
    PGN header first (the website knows the exact line). Else the app's book, but only if the last book move the game
    followed belongs to ONE opening: 1.e4 e5 2.Nf3 d6 follows the book for three plies and is still not an "Italian Game". */
export function openingFacts(game: Game, fens: string[] = fensOf(game)): MirrorSummary['opening'] {
  const P = game.plies; const H = game.headers || {}; const startBlack = new Board(fens[0]).turn === 'b'; const at = (i: number) => mvNo(i, startBlack).replace(/\.$/, '');
  let left = ''; let leftAt: number | null = null; let bookName = '';
  try {
    const LB = leftBook(fens, P.map(p => p.uci)); const j = LB.ply - 1;
    if (j >= 0) {
      const ids = new Set((book()!.get(fens[j].split(' ').slice(0, 4).join(' ')) || []).filter(x => x.san === P[j].san).map(x => x.id));
      if (ids.size === 1 && LB.opening && ids.has(LB.opening.id)) bookName = LB.opening.name;
      if (LB.ply < P.length) { leftAt = LB.ply; left = ` The game followed the app’s opening book until move ${at(LB.ply)} ${P[LB.ply].san} (${WHO[new Board(fens[LB.ply]).turn]} left the book line first).`; }
      else left = ' The whole game stayed inside the app’s opening book.';
    }
  } catch { /* the book is optional */ }
  if (H.Opening && H.Opening !== '?') return { name: H.Opening, from: 'pgn', leftAt, text: `${H.Opening}${H.ECO ? ` (${H.ECO})` : ''}: the name comes from the PGN file.${left}` };
  if (bookName) return { name: bookName, from: 'book', leftAt, text: `${bookName}.${left}` };
  if (H.ECO && H.ECO !== '?') return { name: 'ECO ' + H.ECO, from: 'pgn', leftAt, text: `ECO code ${H.ECO} (from the PGN file).${left}` };
  const first = P.slice(0, 4).map((p, i) => (new Board(fens[i]).turn === 'w' || i === 0 ? mvNo(i, startBlack) + ' ' : '') + p.san).join(' ');
  return { name: '', from: 'none', leftAt, text: `No certain opening name. The game began ${first}.${left}` };
}
/** the facts of the game. Nothing here comes from an engine: no evaluations, no best moves, no mistakes. */
export function mirrorSummary(game: Game, you: 'w' | 'b'): MirrorSummary {
  const P = game.plies; const fens = fensOf(game); const H = game.headers || {}; const startBlack = new Board(fens[0]).turn === 'b'; const no = (i: number) => mvNo(i, startBlack).replace(/\.$/, '');
  /* opening */
  const opening = openingFacts(game, fens);
  /* castling */
  const cast: Record<Color, string> = { w: '', b: '' };
  P.forEach((p, i) => { if (p.move.flag === 'k' || p.move.flag === 'q') { const c = new Board(p.fenBefore).turn as Color; cast[c] = `${WHO[c]} castled ${p.move.flag === 'k' ? 'kingside' : 'queenside'} (move ${no(i)})`; } });
  const castling = (['w', 'b'] as Color[]).map(c => cast[c] || `${WHO[c]} did not castle`);
  if (cast.w && cast.b && /kingside/.test(cast.w) !== /kingside/.test(cast.b)) castling.push('The kings castled on opposite sides.');
  /* phases (material only: the same rule the dashboard uses) */
  let mid: number | null = null, end: number | null = null;
  for (let i = 0; i < fens.length; i++) { const ph = phaseOf(fens[i]); if (mid === null && ph !== 'opening') mid = i; if (end === null && ph === 'endgame') { end = i; break; } }
  const phaseLines: string[] = [];
  if (mid !== null && mid < P.length && mid > 0) phaseLines.push(`The middlegame began around move ${no(mid)}.`);
  if (end !== null && end < P.length) { const B = new Board(fens[end]); phaseLines.push(`The endgame began at move ${no(end)}: White ${matLine(B, 'w')}; Black ${matLine(B, 'b')}.`); }
  else if (P.length) phaseLines.push('The game ended before an endgame was reached.');
  /* trades of big pieces: both sides lose a piece of the same kind within four plies */
  const exchanges: { ply: number; text: string }[] = []; const caps = P.map((p, i) => (p.move.captured ? { i, t: p.move.captured.toLowerCase(), by: new Board(p.fenBefore).turn as Color, sq: p.move.to } : null)).filter(Boolean) as any[];
  const used = new Set<number>(); const NAMES: Record<string, string> = { q: 'Queens', r: 'Rooks', b: 'Bishops', n: 'Knights' };
  const minor = (t: string) => t === 'b' || t === 'n';
  caps.forEach((c, k) => {
    if (used.has(k) || c.t === 'p') return;
    const j = caps.findIndex((d, kk) => kk > k && !used.has(kk) && d.by !== c.by && d.i - c.i <= 3 && (d.t === c.t || (minor(d.t) && minor(c.t))));
    if (j >= 0) { used.add(k); used.add(j); const d = caps[j]; exchanges.push({ ply: c.i, text: c.t === d.t ? `${NAMES[c.t]} were traded (move ${no(c.i)}, on ${sqName(c.sq)}${d.sq !== c.sq ? ' and ' + sqName(d.sq) : ''}).` : `A ${pieceName(c.t)} was traded for a ${pieceName(d.t)} (move ${no(c.i)}).` }); }
  });
  const pawnCaps = caps.filter(c => c.t === 'p').length; const pieceCaps = caps.length - pawnCaps;
  /* pawn structure once the opening is over (or at the end of a short game) */
  let structure: MirrorSummary['structure'] = null;
  if (P.length >= 8) {
    const at = Math.min(fens.length - 1, Math.max(mid ?? 0, Math.min(24, fens.length - 1))); const B = new Board(fens[at]); const lines: string[] = [centre(B)];
    for (const c of ['w', 'b'] as Color[]) {
      const f = pawnFacts(B, c); const bits: string[] = [`${f.islands} pawn island${f.islands === 1 ? '' : 's'}`];
      if (f.doubled.length) bits.push(`doubled pawns on the ${f.doubled.join('- and ')}-file`);
      if (f.isolated.length) bits.push(`isolated pawn${f.isolated.length === 1 ? '' : 's'} on the ${f.isolated.join('- and ')}-file`);
      if (f.passed.length) bits.push(`passed pawn${f.passed.length === 1 ? '' : 's'} on ${f.passed.join(', ')}`);
      lines.push(`${WHO[c]}${c === you ? ' (you)' : ''}: ${bits.join(', ')}.`);
    }
    const ff = fileFacts(B); if (ff.open.length) lines.push(`Open file${ff.open.length === 1 ? '' : 's'}: ${ff.open.join(', ')}.`); if (ff.half.length) lines.push(`Half-open file${ff.half.length === 1 ? '' : 's'}: ${ff.half.join(', ')}.`);
    structure = { at, lines };
  }
  /* the end */
  const ending: string[] = []; const lastB = new Board(fens[fens.length - 1]); const moves = Math.ceil((P.length + (startBlack ? 1 : 0)) / 2);
  const res = game.result === '1-0' ? 'White won' : game.result === '0-1' ? 'Black won' : game.result === '1/2-1/2' ? 'Draw' : 'No result in the PGN';
  const yours = game.result === '1/2-1/2' || game.result === '*' ? '' : (game.result === '1-0') === (you === 'w') ? ' (you won)' : ' (you lost)';
  let how = '';
  if (P.length && lastB.isMate()) how = 'by checkmate'; else if (P.length && lastB.isStalemate()) how = 'by stalemate';
  else if (H.Termination && !/^(normal|unterminated)$/i.test(H.Termination)) how = `— “${H.Termination}”`;
  ending.push(`${res}${yours} ${how}`.trim() + ` after ${moves} move${moves === 1 ? '' : 's'}.`);
  if (!how && (game.result === '1-0' || game.result === '0-1')) ending.push('There is no checkmate on the board: the game ended by resignation or on time, or the PGN stops here.');
  if (P.length) ending.push(`Last position: White ${matLine(lastB, 'w')}; Black ${matLine(lastB, 'b')}.`);
  if (caps.length) ending.push(`${pieceCaps} piece${pieceCaps === 1 ? '' : 's'} and ${pawnCaps} pawn${pawnCaps === 1 ? '' : 's'} were captured in the game.`);
  if (game.error) ending.push(`⚠️ The PGN could not be read to the end: ${game.error} Only the moves before that are shown.`);
  const has = P.some(p => p.clk !== undefined);
  return { moves, startBlack, opening, castling, structure, exchanges, phases: { middlegame: mid, endgame: end !== null && end < P.length ? end : null, lines: phaseLines }, ending, clock: { has, text: has ? 'Clock times are in this PGN.' : 'No clock times in this PGN, so nothing will be said about time.' } };
}

/* ======================== 3. the reflection ======================== */
export const FEELS = [{ id: 'great', icon: '😀', en: 'I played well', ja: 'よく指せた' }, { id: 'ok', icon: '🙂', en: 'It was OK', ja: 'まあまあ' }, { id: 'shaky', icon: '😕', en: 'Shaky', ja: 'あやしかった' }, { id: 'bad', icon: '😣', en: 'I played badly', ja: 'よくなかった' }];
export const STRATEGIES = [{ id: 'attack', icon: '⚔️', en: 'Attack the king', ja: 'キングを攻める' }, { id: 'material', icon: '🍽️', en: 'Win material', ja: '駒を取る' }, { id: 'solid', icon: '🧱', en: 'Stay solid, wait for a mistake', ja: 'かたく守る' }, { id: 'trade', icon: '🔁', en: 'Trade pieces, reach an endgame', ja: '交換して終盤へ' }, { id: 'opening', icon: '📖', en: 'Follow my opening plan', ja: 'オープニングの計画' }, { id: 'none', icon: '🤷', en: 'I had no clear plan', ja: '計画なし' }];
export const CONF = ['', 'Just guessing', 'Not sure', 'Fairly sure', 'Sure', 'Very sure'];
export type Reflection = {
  v: 1; gid: string; title: string; you: 'w' | 'b'; at: number; skipped?: boolean;
  feel: string;
  mistakePly: number | null; mistakeAns: 'ply' | 'none' | 'unknown' | '';   // what do I think was my biggest mistake?
  proudPly: number | null;                                                  // the move I am most proud of
  threats: 'yes' | 'no' | 'unsure' | ''; threatPlies: number[];             // did I overlook opponent threats? (position after the opponent's move at that ply)
  confusedPly: number | null;                                               // the position that confused me most
  strategy: string; notes: { mistake?: string; strategy?: string; game?: string };
  confidence: number;                                                       // 1…5, 0 = not answered
  reality?: RealitySnap;                                                    // filled in once the analysis is complete
};
export const emptyReflection = (gid: string, title: string, you: 'w' | 'b'): Reflection => ({ v: 1, gid, title, you, at: Date.now(), feel: '', mistakePly: null, mistakeAns: '', proudPly: null, threats: '', threatPlies: [], confusedPly: null, strategy: '', notes: {}, confidence: 0 });
/** what is still missing before the reflection can be handed in (the four short, required answers) */
export function reflectionMissing(r: Reflection): string[] {
  const m: string[] = [];
  if (!r.feel) m.push('how the game felt');
  if (!r.mistakeAns || (r.mistakeAns === 'ply' && r.mistakePly === null)) m.push('your biggest mistake (tap a move, or choose “none” / “I don’t know”)');
  if (!r.threats) m.push('whether you overlooked a threat');
  if (!r.confidence) m.push('how sure you are');
  return m;
}
const MAX_REFLECTIONS = 500; // each is a few hundred bytes; old game records are trimmed long before these are
type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void };
export const loadReflections = (store: Store, key: string): Reflection[] => { const a = store.get<Reflection[]>(key, []); return Array.isArray(a) ? a.filter(r => r && r.gid) : []; };
export const findReflection = (store: Store, key: string, gid: string): Reflection | null => loadReflections(store, key).find(r => r.gid === gid) || null;
/** save (or replace) the reflection of one game. Returns false when the device refused to store it. */
export function saveReflection(store: Store, key: string, r: Reflection): boolean {
  const next = [r, ...loadReflections(store, key).filter(x => x.gid !== r.gid)].slice(0, MAX_REFLECTIONS);
  store.set(key, next); const back = loadReflections(store, key)[0];
  return !!back && back.gid === r.gid && back.at === r.at;
}

/* ======================== 4. prediction versus reality ======================== */
export type Certainty = 'clear' | 'judgement' | 'preference' | 'none';
export type MoveTruth = { ply: number; san: string; drop: number; label: string; best: string; types: string[]; lesson: string; certainty: Certainty; reviewed: boolean; source: string };
const TACTICAL = ['mate', 'check', 'capture', 'fork', 'pin', 'discovered', 'loose', 'defender'];
const labelOfDrop = (d: number) => (d < 0.02 ? 'best' : d < 0.1 ? 'good' : d < 0.2 ? 'inaccuracy' : d < 0.3 ? 'mistake' : 'blunder');
export const CERTAINTY: Record<Certainty, { icon: string; en: string; note: string }> = {
  clear: { icon: '🎯', en: 'Clear tactical error', note: 'Material or mate is lost by force. This does not depend on taste.' },
  judgement: { icon: '🧭', en: 'Positional judgement', note: 'No forced loss was found. The engine thinks the position got worse; a strong player might disagree.' },
  preference: { icon: '🤏', en: 'Engine preference', note: 'A small difference. This is not a mistake.' },
  none: { icon: '✅', en: 'No problem found', note: '' },
};
/** the truth about every one of MY moves. reviews[i] (the coach's full review) wins; else the whole-game evaluations. */
export function moveTruths(game: Game, you: 'w' | 'b', evals: { cp: number; best?: string }[], reviews: Record<number, any> = {}): MoveTruth[] {
  const out: MoveTruth[] = [];
  game.plies.forEach((p, i) => {
    const side = new Board(p.fenBefore).turn; if (side !== you) return;
    const r = reviews[i]; const sgn = side === 'w' ? 1 : -1;
    if (r) {
      const mateIn = r.playedScore < -MATE + 1000 && r.bestScore > -MATE + 1000;
      const drop = mateIn ? 2 : Math.max(0, chances(r.bestScore) - chances(r.playedScore));
      const bad = ['inaccuracy', 'mistake', 'blunder'].includes(r.label); const tactical = r.types.some((t: string) => TACTICAL.includes(t));
      const certainty: Certainty = !bad ? 'none' : r.label === 'inaccuracy' && !tactical ? 'preference' : tactical ? 'clear' : 'judgement';
      out.push({ ply: i, san: r.playedSan, drop, label: r.label, best: r.bestSan || '', types: r.types.slice(), lesson: r.lesson || '', certainty, reviewed: true, source: r.source || 'radar' });
    } else if (evals[i] && evals[i + 1]) {
      const drop = Math.max(0, chances(evals[i].cp * sgn) - chances(evals[i + 1].cp * sgn)); const label = evals[i].best === p.uci ? 'best' : labelOfDrop(drop);
      out.push({ ply: i, san: p.san, drop: label === 'best' ? 0 : drop, label, best: '', types: [], lesson: '', certainty: label === 'best' || label === 'good' ? 'none' : label === 'inaccuracy' ? 'preference' : 'judgement', reviewed: false, source: 'graph' });
    }
  });
  return out;
}
/** my moves that still need the coach's full review before the report is honest: big drops and the moves I named */
export function needReviews(game: Game, you: 'w' | 'b', R: Reflection | null, evals: { cp: number; best?: string }[], reviews: Record<number, any>, max = 10): number[] {
  const T = moveTruths(game, you, evals, reviews).filter(t => !t.reviewed); const want = new Set<number>();
  T.filter(t => t.drop >= 0.2).sort((a, b) => b.drop - a.drop).slice(0, max).forEach(t => want.add(t.ply));
  if (R) [R.mistakePly, R.proudPly].forEach(p => { if (p !== null && p !== undefined && !reviews[p] && game.plies[p] && new Board(game.plies[p].fenBefore).turn === you) want.add(p); });
  return [...want].sort((a, b) => a - b);
}

export type Verdict = { id: string; ok: boolean | null; score: number | null; title: string; text: string; evidence: string[]; plies: number[] };
export type RealitySnap = { at: number; engine: string; mistake: string; proud: string; threats: string; score: number | null; scored: number; calibration: 'over' | 'under' | 'good' | 'unknown'; actualPly: number | null; covered: number; mine: number };
export type Reality = { verdicts: Verdict[]; actual: MoveTruth | null; truths: MoveTruth[]; score: number | null; scored: number; calibration: { id: RealitySnap['calibration']; text: string }; engine: { id: string; text: string }; covered: number; mine: number; snap: RealitySnap };
const ENGINE_NOTE: Record<string, string> = {
  sf: '🐟 Stockfish checked these moves. Its tactical verdicts are very reliable; its positional verdicts are strong but still an opinion.',
  pgn: 'The evaluations come from the PGN file (the website’s engine).',
  cloud: 'Some evaluations come from the Lichess cloud engine (deep), the rest from the small Radar engine.',
  radar: 'The small Radar engine checked these moves (it looks about 4–5 half-moves ahead). Trust it for short tactics: a hanging piece, a fork, a mate in two. Do NOT treat its positional opinions as fact.',
  graph: 'These moves have only the quick whole-game scan, not the coach’s full review.',
};
const pct = (d: number) => Math.round(Math.min(1, d) * 50);
const STRONG = ['sf', 'pgn', 'cloud'];
const SHALLOW = 'The small Radar engine looks only 4–5 half-moves ahead, so it cannot rule out a deeper mistake.';
/** The player's reflection against the analysis. Only what was recorded and analysed is judged.
    A shallow engine can PROVE a tactical error, but it cannot prove that a move was fine. So "the engine found nothing" is
    scored only when a strong engine said it (opt.strong: the whole game was checked by Stockfish or by the PGN's evaluations). */
export function predictionVsReality(R: Reflection, game: Game, you: 'w' | 'b', evals: { cp: number; best?: string }[], reviews: Record<number, any> = {}, opt: { strong?: boolean } = {}): Reality {
  const startBlack = new Board(game.plies[0]?.fenBefore || game.startFen).turn === 'b'; const no = (i: number) => mvNo(i, startBlack);
  const T = moveTruths(game, you, evals, reviews); const at = (ply: number | null) => (ply === null ? null : T.find(t => t.ply === ply) || null);
  const mine = game.plies.filter(p => new Board(p.fenBefore).turn === you).length;
  const serious = T.filter(t => t.drop >= 0.2 && t.certainty !== 'preference').sort((a, b) => b.drop - a.drop || a.ply - b.ply);
  const actual = serious[0] || null; const V: Verdict[] = [];
  /* can "this move was fine" be trusted? a reviewed move: by its own source; a move with only the whole-game scan: when that scan was strong */
  const strongAt = (t: MoveTruth | null) => (!t ? false : t.reviewed ? STRONG.includes(t.source) : !!opt.strong);
  const strongAll = T.length === mine && T.every(strongAt); // can "nothing was found" be trusted?
  const say = (t: MoveTruth) => `${no(t.ply)} ${t.san}: ${t.label}${t.drop < 2 ? `, about −${pct(t.drop)} winning-chance points` : ', it allows a forced mate'} · ${CERTAINTY[t.certainty].icon} ${CERTAINTY[t.certainty].en}${t.best && t.best !== t.san ? ` · better: ${t.best}` : ''}`;

  /* --- 1. my biggest mistake --- */
  {
    const P = R.mistakeAns === 'ply' ? at(R.mistakePly) : null; let ok: boolean | null = null, score: number | null = null, text = ''; const ev: string[] = []; const plies: number[] = [];
    if (actual) { ev.push('Biggest drop in the analysis → ' + say(actual)); plies.push(actual.ply); }
    if (R.mistakeAns === 'unknown' || !R.mistakeAns) { text = actual ? `You did not know where your biggest mistake was. The analysis points to ${no(actual.ply)} ${actual.san}.` : 'You did not name a mistake, and the analysis found no serious one either.'; }
    else if (R.mistakeAns === 'none') {
      if (!actual && strongAll) { ok = true; score = 1; text = 'You said you made no big mistake. The analysis agrees: no move of yours lost a lot.'; }
      else if (!actual) { text = `You said you made no big mistake. The analysis found none either, but this is not proof. ${SHALLOW}`; }
      else { ok = false; score = 0; text = `You said you made no big mistake, but ${no(actual.ply)} ${actual.san} was a ${actual.label}. You did not see this one.`; }
    } else if (R.mistakeAns === 'ply' && R.mistakePly !== null) {
      plies.push(R.mistakePly);
      if (!P) { text = `You chose ${no(R.mistakePly)} ${game.plies[R.mistakePly]?.san || ''}, but that move has not been analysed yet.`; }
      else {
        ev.push('Your choice → ' + say(P));
        if (actual && P.ply === actual.ply) { ok = true; score = 1; text = `Exactly right. You named ${no(P.ply)} ${P.san}, and it was your most costly move.`; }
        else if (actual && P.drop >= 0.2 && P.certainty !== 'preference') { ok = true; score = 0.6; text = `Partly right. ${no(P.ply)} ${P.san} was a real ${P.label}, but ${no(actual.ply)} ${actual.san} cost more.`; }
        else if (actual && strongAt(P)) { ok = false; score = 0; text = `Not this one. ${no(P.ply)} ${P.san} was ${P.label === 'best' || P.label === 'good' ? 'fine' : 'only a small slip'} for the engine. The move that really cost you was ${no(actual.ply)} ${actual.san}.`; }
        else if (actual) { text = `Not confirmed, and not disproved. The analysis can prove that ${no(actual.ply)} ${actual.san} cost you (${actual.label}). It found nothing wrong with your choice ${no(P.ply)} ${P.san}. ${SHALLOW} Your move may be the deeper cause. Check it with Stockfish before you believe either answer.`; }
        else if (P.drop >= 0.1) { ok = true; score = 0.6; text = `No serious mistake was found in this game. Your choice ${no(P.ply)} ${P.san} was the kind of small slip the engine also noticed.`; }
        else if (strongAt(P) && strongAll) { ok = false; score = 0.3; text = `The engine sees nothing wrong with ${no(P.ply)} ${P.san}, and no serious mistake anywhere. You judged yourself harder than the analysis does.`; }
        else { text = `The analysis found nothing wrong with ${no(P.ply)} ${P.san} and no serious mistake anywhere, but this is not proof. ${SHALLOW}`; }
      }
    }
    if (actual && actual.certainty === 'judgement') ev.push('⚠️ ' + CERTAINTY.judgement.note);
    V.push({ id: 'mistake', ok, score, title: 'Your biggest mistake', text, evidence: ev, plies });
  }
  /* --- 2. the move I am most proud of --- */
  if (R.proudPly !== null && R.proudPly !== undefined) {
    const P = at(R.proudPly); let ok: boolean | null = null, score: number | null = null, text = ''; const ev: string[] = [];
    if (!P) text = `${no(R.proudPly)} ${game.plies[R.proudPly]?.san || ''} has not been analysed yet.`;
    else {
      ev.push('Your choice → ' + say(P));
      if (P.label === 'best') { ok = true; score = 1; text = `Confirmed. ${no(P.ply)} ${P.san} was the engine’s first choice too${strongAt(P) ? '' : ' (the small Radar engine: good evidence for a short tactic, weak evidence for a deep plan)'}.`; }
      else if (P.label === 'good') { ok = true; score = 0.8; text = `A good move. The engine liked ${P.best || 'another move'} a little more, but the difference is small.`; }
      else if (P.certainty === 'preference') { ok = null; score = 0.5; text = `The engine prefers ${P.best || 'another move'}, but only slightly. This may be taste, not a mistake.`; }
      else if (P.certainty === 'judgement') { ok = false; score = 0.2; text = `The engine thinks ${no(P.ply)} ${P.san} made your position worse (${P.label}); it prefers ${P.best || 'another move'}. No forced loss was found, so look at the line yourself before you agree.`; }
      else { ok = false; score = 0; text = `The move you are proud of was a ${P.label}: ${P.lesson || `the engine prefers ${P.best}.`}`; }
    }
    V.push({ id: 'proud', ok, score, title: 'The move you are proud of', text, evidence: ev, plies: [R.proudPly] });
  }
  /* --- 3. opponent threats I overlooked --- */
  {
    const missed = T.filter(t => t.reviewed && (t.label === 'mistake' || t.label === 'blunder') && t.types.some(x => TACTICAL.includes(x)));
    const unreviewed = T.filter(t => !t.reviewed && t.drop >= 0.2).length; let ok: boolean | null = null, score: number | null = null, text = ''; const ev = missed.slice(0, 4).map(say);
    const hit = (R.threatPlies || []).filter(p => missed.some(m => m.ply === p + 1 || m.ply === p)).length;
    if (unreviewed) ev.push(`${unreviewed} more big drop${unreviewed === 1 ? ' has' : 's have'} no full review yet, so ${unreviewed === 1 ? 'it is' : 'they are'} not counted here.`);
    const n = missed.length;
    if (R.threats === 'yes') { if (n) { ok = true; score = 1; text = `Right. You overlooked ${n} threat${n === 1 ? '' : 's'} that cost material or allowed mate.${(R.threatPlies || []).length ? ` You marked ${hit} of them on the timeline.` : ''}`; } else if (strongAll && !unreviewed) { ok = false; score = 0.3; text = 'You thought you overlooked a threat, but the analysis found no move where a threat of your opponent cost you. You worried more than you needed to.'; } else { text = `You thought you overlooked a threat. The analysis found none, but this is not proof. ${SHALLOW}`; } }
    else if (R.threats === 'no') { if (!n && strongAll && !unreviewed) { ok = true; score = 1; text = 'Right. No threat of your opponent cost you material or mate.'; } else if (!n) { text = `You said you overlooked no threats. The analysis found none either, but this is not proof. ${SHALLOW}`; } else { ok = false; score = 0; text = `You said you overlooked no threats, but ${n} of your moves allowed one. This is a blind spot: you did not notice it even after the game.`; } }
    else { text = n ? `You were not sure. In fact ${n} of your moves allowed a threat.` : 'You were not sure. In fact no threat cost you material or mate.'; }
    V.push({ id: 'threats', ok, score, title: 'Threats you overlooked', text, evidence: ev, plies: missed.map(m => m.ply) });
  }
  /* --- 4. the position that confused me (shown, never scored: confusion is not right or wrong) --- */
  if (R.confusedPly !== null && R.confusedPly !== undefined && game.plies[R.confusedPly]) {
    const i = R.confusedPly; const mineHere = new Board(game.plies[i].fenBefore).turn === you; const P = mineHere ? at(i) : at(i + 1);
    V.push({ id: 'confused', ok: null, score: null, title: 'The position that confused you', text: P ? `Around ${no(i)} ${game.plies[i].san}. Your move there (${no(P.ply)} ${P.san}) was ${P.label}${P.best && P.best !== P.san ? `; the engine suggests ${P.best}` : ''}.${P.label === 'best' || P.label === 'good' ? ' You were confused, but you still found a good move.' : ''}` : `Around ${no(i)} ${game.plies[i].san}. Open it in the report to study it.`, evidence: P ? [say(P)] : [], plies: [i] });
  }
  /* --- 5. confidence against the result --- */
  const scoredV = V.filter(v => v.score !== null); const score = scoredV.length ? Math.round(100 * scoredV.reduce((a, v) => a + (v.score as number), 0) / scoredV.length) / 100 : null;
  let cal: Reality['calibration'] = { id: 'unknown', text: 'Not enough scored answers to compare with your confidence.' };
  if (score !== null && scoredV.length >= 2 && R.confidence) {
    const c = R.confidence;
    if (c >= 4 && score < 0.5) cal = { id: 'over', text: `Over-confident. You were “${CONF[c].toLowerCase()}”, but your assessment matched the analysis only ${Math.round(score * 100)}%.` };
    else if (c <= 2 && score >= 0.75) cal = { id: 'under', text: `Under-confident. You were “${CONF[c].toLowerCase()}”, but your assessment matched the analysis ${Math.round(score * 100)}%. Trust your reading of the game more.` };
    else cal = { id: 'good', text: `Well calibrated. You were “${CONF[c].toLowerCase()}” and your assessment matched the analysis ${Math.round(score * 100)}%.` };
  }
  V.push({ id: 'confidence', ok: cal.id === 'good' ? true : cal.id === 'unknown' ? null : false, score: null, title: 'Your confidence', text: cal.text, evidence: scoredV.map(v => `${v.title}: ${Math.round((v.score as number) * 100)}%`), plies: [] });
  /* --- engine honesty --- */
  const srcs = new Set(T.filter(t => t.reviewed).map(t => t.source)); const eid = srcs.has('sf') ? 'sf' : srcs.has('pgn') ? 'pgn' : srcs.has('cloud') ? 'cloud' : srcs.size ? 'radar' : 'graph';
  const covered = T.length;
  const engine = { id: eid, text: ENGINE_NOTE[eid] + (covered < mine ? ` ${covered} of your ${mine} moves are analysed so far.` : '') };
  const g = (id: string) => { const v = V.find(x => x.id === id); return !v ? 'n/a' : v.ok === true ? 'ok' : v.ok === false ? 'off' : 'open'; };
  const snap: RealitySnap = { at: Date.now(), engine: eid, mistake: g('mistake'), proud: g('proud'), threats: g('threats'), score, scored: scoredV.length, calibration: cal.id, actualPly: actual ? actual.ply : null, covered, mine };
  return { verdicts: V, actual, truths: T, score, scored: scoredV.length, calibration: cal, engine, covered, mine, snap };
}

/* ======================== 5. is my self-assessment improving? ======================== */
export type Trend = { enough: boolean; n: number; need: number; recent: number | null; earlier: number | null; delta: number | null; text: string; calibration: Record<string, number>; series: { at: number; score: number; title: string }[] };
/** needs at least 3 reflected games with a scored comparison; a direction needs at least 4 (newer half vs older half) */
export function assessmentTrend(list: Reflection[]): Trend {
  const done = list.filter(r => !r.skipped && r.reality && r.reality.score !== null && r.reality.scored >= 2).sort((a, b) => a.at - b.at);
  const series = done.map(r => ({ at: r.at, score: r.reality!.score as number, title: r.title })); const n = series.length; const need = 3;
  const calibration: Record<string, number> = {}; done.forEach(r => { calibration[r.reality!.calibration] = (calibration[r.reality!.calibration] || 0) + 1; });
  const mean = (a: number[]) => Math.round(100 * a.reduce((x, y) => x + y, 0) / a.length);
  if (n < need) return { enough: false, n, need, recent: null, earlier: null, delta: null, calibration, series, text: n ? `${n} reflected game${n === 1 ? '' : 's'} so far. A trend needs at least ${need}; no score is shown before that.` : 'No finished reflections yet.' };
  if (n < 4) { const all = mean(series.map(s => s.score)); return { enough: true, n, need, recent: all, earlier: null, delta: null, calibration, series, text: `Across ${n} games your self-assessment matched the analysis ${all}% on average. One more game is needed before a direction (better or worse) can be shown.` }; }
  const half = Math.min(5, Math.floor(n / 2)); const recent = mean(series.slice(-half).map(s => s.score)); const earlier = mean(series.slice(-2 * half, -half).map(s => s.score)); const delta = recent - earlier;
  const dir = Math.abs(delta) < 10 ? 'about the same as' : delta > 0 ? 'better than' : 'worse than';
  const over = calibration.over || 0;
  return { enough: true, n, need, recent, earlier, delta, calibration, series, text: `Your last ${half} reflections matched the analysis ${recent}%; the ${half} before matched ${earlier}%. That is ${dir} before${Math.abs(delta) < 10 ? ' (a difference under 10 points is noise with so few games)' : ''}.${over >= 2 && over >= n / 2 ? ` You were over-confident in ${over} of ${n} games.` : ''}` };
}
export { mvNo, uci, val };
