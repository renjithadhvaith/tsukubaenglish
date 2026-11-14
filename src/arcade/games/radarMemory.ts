// @ts-nocheck -- checked by radarMemory.test.ts; strict index-signature style skipped like the other game files
/* 🧠 Blunder Radar 2.0, Batch 2: the memory and the Honest Coach. No React in this file.
   1. buildRecords     : mistake records with the extra fields the brief asks for (game date, position after, evaluation
                         source + depth, clock yes/no, Honest-Coach kind + context + how sure). Old records stay valid.
   2. honestKind       : WHAT went wrong, in chess terms only (no guesses about feelings). Every kind carries evidence and
                         a confidence: clear (forced loss) · likely · possible · preference (a small engine difference).
   3. honestExplain    : the 8 points for one mistake (played · demanded · overlooked · why · their reply · alternative ·
                         thinking process · rule).
   4. recurring        : does a new mistake repeat an old one? same SHAPE (surface) + same KIND (cause) in other games.
                         Never a "pattern" from one earlier event. Also: look-alike with a different cause, improving, corrected.
   5. honestVerdict    : one frank sentence across the recent games, with the numbers behind it.
   6. game log, archive, safe storage, backup export / merge-import (nothing is ever deleted by an import). */
import { Board, val, other, pieceName, sqName, uci, type Move } from './chess';
import { cctl, type Review } from './coach';
import { chances, MATE } from './engine';
import { gameRecords, type Rec } from './radarStats';
import { complexMove } from './radarThink';
import { SHAPES } from './dangerMap';
import { gameTitle, parsePGN, type Game } from './pgn';

export const MAX_RECS = 800;      // mistake records kept per profile (was 400)
export const MAX_ARCHIVE = 300;   // compact analysed games kept per profile (about 0.5 KB each)
export const MAX_LOG = 2000;      // one tiny line per analysed game

/* ======================== 2. Honest-Coach kinds ======================== */
export type Kind = 'threats' | 'blind' | 'hanging' | 'miscalc' | 'candidates' | 'positional' | 'premature' | 'passive' | 'exchange' | 'king' | 'opening' | 'endgame';
export type Ctx = 'time' | 'convert' | 'defend';
export type Conf = 'clear' | 'likely' | 'possible' | 'preference';
export const CONF_INFO: Record<Conf, { icon: string; en: string }> = {
  clear: { icon: '🎯', en: 'clear: material or mate is lost by force' },
  likely: { icon: '🔎', en: 'likely: the engine’s line supports it' },
  possible: { icon: '🧭', en: 'possible: a judgement, not a proof' },
  preference: { icon: '🤏', en: 'engine preference: a small difference, not a mistake' },
};
type KindInfo = { icon: string; en: string; ja: string; short: string; priority: string; rule: string; think: string[]; tips: string[]; drill: 'shapes' | 'openings' | 'deck' | 'spar' };
export const KINDS: Record<Kind, KindInfo> = {
  threats: { icon: '⚠️', en: 'Did not answer the opponent’s threat', ja: '相手のねらいに対応しなかった', short: 'missed their threat', priority: 'threat recognition',
    rule: 'Before your own idea, name their threat.',
    think: ['What did their last move attack or aim at?', 'If I “pass”, what is their best check, capture or attack?', 'Does my move stop it? If not, choose a move that does.'],
    tips: ['Start every move with one question: “What does my opponent want?” Say the answer before you look at your own plans.', 'After each opponent move, list its new targets: which of my pieces does it attack now, and which line did it open?', 'Use ⚔️ Sparring: tap one danger before each move. It trains exactly this habit.', 'When you find a strong idea for yourself, check their threat AGAIN before you play it. Strong ideas hide threats.'], drill: 'spar' },
  blind: { icon: '🍴', en: 'Tactical blindness', ja: '戦術の見落とし', short: 'missed a tactic', priority: 'tactical pattern recognition',
    rule: 'Checks, captures, threats — for BOTH sides, every move.',
    think: ['List every check and capture for them after my move.', 'Look for two targets on one square (fork) and pieces on one line (pin, skewer).', 'Then list the same for me: is there a check or capture that wins something?'],
    tips: ['Do 10 minutes of 🧩 Shape drills a day on your weakest shape. Short and daily beats long and rare.', 'Before each move, look at the knight squares next to your king and queen: a fork usually lands there.', 'When your king and queen (or two rooks) stand on one line, stop: that line is a pin or skewer waiting.', 'When you miss your OWN tactic, it is the same skill. Scan their loose pieces every move.'], drill: 'shapes' },
  hanging: { icon: '🟡', en: 'Left a piece unprotected', ja: '駒を守らずに置いた', short: 'left a piece loose', priority: 'loose-piece safety',
    rule: 'After your move, is every piece defended or out of reach?',
    think: ['Where does my piece land, and who attacks that square?', 'Which of my pieces was this piece protecting?', 'Count attackers and defenders on every square I just changed.'],
    tips: ['Use the “Loose Pieces Drop Off” rule: before you let go of a piece, name every undefended piece you have.', 'Count attackers and defenders on the landing square. Count, do not guess.', 'Be extra careful after a capture: the recapture often leaves something else loose.', '👁️ Blink Test trains the quick look for loose pieces.'], drill: 'shapes' },
  miscalc: { icon: '🧮', en: 'Miscalculation', ja: '読み違い', short: 'calculated wrongly', priority: 'checking the reply to forcing moves',
    rule: 'A forcing move is finished only when you have seen their best reply.',
    think: ['Write the line in your head: my move, their reply, my answer.', 'For their reply, check ALL checks and captures, not only the one you expect.', 'Count the material at the end of the line. If you are not sure, choose the safe move.'],
    tips: ['When you capture or give check, ask: “What is their best reply, and what do I have after it?” before you move.', 'Play your sacrifices only when you can see where you win the material back.', 'After a long calculation, do a 5-second blunder check on the final move you chose.', 'In 🧠 Deep Think, compare your forcing move with one quiet move. The quiet move is often enough.'], drill: 'deck' },
  candidates: { icon: '⚖️', en: 'Chose the first move seen', ja: '最初に見た手を指した', short: 'did not compare candidates', priority: 'comparing candidate moves',
    rule: 'Find two candidates, then choose.',
    think: ['Find a second candidate move before you choose.', 'Prefer checks, captures and threats as candidates.', 'Compare: which move leaves fewer weaknesses and more threats?'],
    tips: ['Never play your first idea without finding a second one. Even 10 seconds for a second candidate helps.', 'Use 🧠 Deep Think on critical moves: it makes you compare 2–3 candidates.', 'Look at forcing moves first: a check or capture that wins material is easy to miss when you plan quietly.'], drill: 'deck' },
  positional: { icon: '🧭', en: 'Positional judgement', ja: '形勢判断', short: 'positional choice', priority: 'positional plans',
    rule: 'Improve your worst piece.',
    think: ['Which of my pieces does the least?', 'Where is the weakest point in their camp?', 'Which candidate improves a piece without creating a new weakness?'],
    tips: ['These are opinions of the engine, not forced losses. Study them after your tactics are clean.', 'Ask “Which piece is my worst?” and improve it. It is a plan that almost never fails.', 'Do not push pawns in front of your king without a reason: pawns cannot move back.'], drill: 'openings' },
  premature: { icon: '🏹', en: 'Attack before you were ready', ja: '準備前の攻撃', short: 'attacked too early', priority: 'development before attack',
    rule: 'Develop and castle before you attack.',
    think: ['How many of my pieces are still at home?', 'Is my king safe if the attack fails?', 'Will the attack still be there after one more developing move?'],
    tips: ['Count your developed pieces before you push wing pawns or sacrifice. Fewer than three? Develop first.', 'An attack with one or two pieces rarely works against a defended king.', 'If the attack can wait one move, play the developing move first.'], drill: 'openings' },
  passive: { icon: '🐢', en: 'Passive move', ja: '消極的な手', short: 'played passively', priority: 'active moves',
    rule: 'If you have a forcing move, look at it first.',
    think: ['Do I have a check, capture or threat here?', 'Does my move retreat without a reason?', 'Which move makes my opponent answer me?'],
    tips: ['When nothing is attacked, look for a move that creates a threat instead of a retreat.', 'Before a retreat, ask: is my piece really in danger there?', 'Active pieces defend better too: a centralised piece covers more squares.'], drill: 'spar' },
  exchange: { icon: '🔁', en: 'Unnecessary trade', ja: '不要な交換', short: 'traded without reason', priority: 'trade decisions',
    rule: 'Trade when it helps you: when ahead, or to remove their best piece.',
    think: ['Am I ahead in material? Then trades help me.', 'Is their piece better than mine? Then the trade helps me.', 'Does the trade open a line or bring their piece forward with tempo?'],
    tips: ['Ahead in material: trade pieces, not pawns. Behind: avoid trades.', 'Do not trade your active piece for their passive one.', 'Before a capture, picture the position after the recapture: who is better?'], drill: 'deck' },
  king: { icon: '👑', en: 'King safety', ja: 'キングの安全', short: 'weakened the king', priority: 'king safety',
    rule: 'Keep the pawns in front of your king.',
    think: ['Which lines to my king does this move open?', 'How many of their pieces can reach my king in two moves?', 'Can I castle or bring a defender first?'],
    tips: ['Castle early, usually before move 10.', 'Do not move the pawns in front of your castled king without a clear reason.', 'Count attackers and defenders around your king before you open the position.'], drill: 'spar' },
  opening: { icon: '📖', en: 'Opening knowledge', ja: 'オープニングの知識', short: 'left the opening plan', priority: 'opening principles',
    rule: 'Centre, develop, castle — then plan.',
    think: ['Does this move develop a piece or fight for the centre?', 'Am I moving the same piece twice without a reason?', 'Is my king ready to castle?'],
    tips: ['Learn the first 6–8 moves of ONE opening per colour with the reason for each move (📖 Openings).', 'Do not move the queen out early to grab a pawn.', 'If you do not know the theory, follow the principles: centre, develop, castle.'], drill: 'openings' },
  endgame: { icon: '🏁', en: 'Endgame technique', ja: '終盤の技術', short: 'endgame technique', priority: 'endgame technique',
    rule: 'In the endgame, the king is a fighting piece.',
    think: ['Is my king as active as it can be?', 'Which pawn can become a queen?', 'Rook behind the passed pawn — mine or theirs?'],
    tips: ['Bring your king to the centre as soon as the queens are gone.', 'Passed pawns must be pushed; put the rook behind them.', 'Learn the basic king-and-pawn endings: opposition and the square of the pawn.'], drill: 'spar' },
};
export const CTX_INFO: Record<Ctx, { icon: string; en: string }> = { time: { icon: '⏰', en: 'with little time on the clock' }, convert: { icon: '🏆', en: 'in a winning position' }, defend: { icon: '🛡️', en: 'in a difficult position' } };

const TACT = ['mate', 'check', 'capture', 'fork', 'pin', 'discovered', 'loose', 'defender'];
const undeveloped = (B: Board, me: 'w' | 'b') => { const r = me === 'w' ? 0 : 7; let n = 0; for (let f = 0; f < 8; f++) { const p = B.b[r * 8 + f]; if (p && 'nb'.includes(p.toLowerCase()) && (p === p.toUpperCase()) === (me === 'w')) n++; } return n; };
const forcing = (san: string) => /x|\+|#/.test(san || '');
export type HK = { kind: Kind; ctx: Ctx[]; conf: Conf; evidence: string[] };
/** what went wrong, in chess terms, with evidence. rec gives phase / situation / clock facts when known. */
export function honestKind(rev: Review, fen: string, rec: Partial<Rec> = {}): HK {
  const B = new Board(fen); const me = B.turn as 'w' | 'b'; const m = rev.played; const types = rev.types || []; const ev: string[] = [];
  const tactical = types.some(t => TACT.includes(t)); const label = rev.label;
  let F: any = null; try { F = cctl(fen); } catch { /* broken position */ }
  const rp = rev.reply; const aggressive = !!m.captured || /\+|#/.test(rev.playedSan) || !!complexMove(fen, m);
  const existing = !!rp && !!F && (F.weak.includes(rp.to) || F.threats.some((t: any) => t.worth >= 300 && t.arrows.some((a: any) => a.to === rp.to || a.from === rp.from)));
  const phase = rec.phase || 'middlegame'; let kind: Kind; let conf: Conf = 'likely';
  if (rec.cat === 'opening') { kind = 'opening'; conf = 'possible'; ev.push('You left the opening book line and the engine dislikes the new move.'); }
  else if (types.includes('king') || rec.cat === 'king') { kind = 'king'; conf = types.includes('mate') ? 'clear' : 'likely'; ev.push(`${rev.playedSan} opened lines to your own king.`); }
  else if (existing) { kind = 'threats'; conf = 'clear'; const t = F.threats.find((x: any) => x.worth >= 300); ev.push(`Before your move the threat was already there${t ? `: ${t.text}` : ` (${rev.replySan} wins material).`}`); if (aggressive) ev.push(`You played an attacking move (${rev.playedSan}) instead of answering it.`); }
  else if (types.includes('mate') || types.includes('check')) { kind = 'threats'; conf = 'clear'; ev.push(`After your move they had ${rev.replySan}${types.includes('mate') ? ', a mating attack' : ', a check that wins something'}.`); }
  else if (types.includes('fork') || types.includes('pin') || types.includes('discovered')) {
    if (aggressive) { kind = 'miscalc'; ev.push(`You played a forcing move (${rev.playedSan}) and missed the reply ${rev.replySan} (${rev.pattern || 'a tactic'}).`); }
    else { kind = 'blind'; conf = 'clear'; ev.push(`Your move allowed ${rev.pattern || 'a tactic'}: ${rev.replySan}.`); }
  } else if (types.includes('loose') || types.includes('defender') || types.includes('capture')) {
    if (aggressive && m.captured && rp && rp.to !== m.to) { kind = 'miscalc'; ev.push(`You captured on ${sqName(m.to)}, but after ${rev.replySan} you lose more than you won.`); }
    else if (m.captured && rp && rp.to === m.to) { kind = 'hanging'; conf = 'clear'; ev.push(`You captured on ${sqName(m.to)}, but the square was defended: ${rev.replySan} takes your ${pieceName(m.piece)}.`); }
    else { kind = 'hanging'; conf = 'clear'; ev.push(rev.lesson || rev.explain[0] || `After your move ${rev.replySan} wins material.`); }
  } else if (types.includes('candidates') && rev.best && forcing(rev.bestSan)) { kind = 'blind'; ev.push(`You missed your own chance: ${rev.bestSan} (${rev.best.captured ? 'it wins material' : 'a forcing move'}).`); }
  else {
    const A = new Board(fen); const t = m.piece.toLowerCase(); const fromR = m.from >> 3, toR = m.to >> 3; const back = me === 'w' ? toR < fromR : toR > fromR;
    const oppK = B.kingSq(other(me)); const nearK = oppK >= 0 && Math.abs((m.to & 7) - (oppK & 7)) <= 2;
    if (aggressive && phase !== 'endgame' && undeveloped(A, me) >= 2 && (complexMove(fen, m) || (t === 'p' && nearK))) { kind = 'premature'; conf = 'possible'; ev.push(`${undeveloped(A, me)} of your knights and bishops were still at home when you played ${rev.playedSan}.`); }
    else if (m.captured && Math.abs(val(m.captured) - val(m.piece)) <= 60 && t !== 'p' && rev.best && !rev.best.captured) { kind = 'exchange'; conf = 'possible'; ev.push(`${rev.playedSan} trades ${pieceName(m.piece)} for ${pieceName(m.captured)}; the engine preferred to keep the pieces (${rev.bestSan}).`); }
    else if (!m.captured && back && rev.best && (forcing(rev.bestSan) || (me === 'w' ? (rev.best.to >> 3) > (rev.best.from >> 3) : (rev.best.to >> 3) < (rev.best.from >> 3)))) { kind = 'passive'; conf = 'possible'; ev.push(`${rev.playedSan} goes backwards; ${rev.bestSan} was more active.`); }
    else if (phase === 'endgame') { kind = 'endgame'; conf = 'possible'; ev.push(`An endgame move the engine dislikes (it prefers ${rev.bestSan}).`); }
    else { kind = types.includes('candidates') ? 'candidates' : 'positional'; conf = 'possible'; ev.push(`No tactic was found against your move; the engine just prefers ${rev.bestSan}.`); }
  }
  if (label === 'inaccuracy' && !tactical) conf = 'preference';
  const ctx: Ctx[] = [];
  if (rec.timeTrouble) ctx.push('time');
  if (rev.bestScore >= 150 && rev.playedScore < rev.bestScore - 150 && rev.playedScore < 150) ctx.push('convert');
  else if (rev.bestScore <= -150 && label === 'blunder') ctx.push('defend');
  return { kind, ctx, conf, evidence: ev };
}
/** the kind of an OLD record (made before Batch 2): from its category and shape, always marked "possible" */
const CAT_KIND: Record<string, Kind> = { check: 'threats', capture: 'hanging', tactic: 'blind', loose: 'hanging', defender: 'hanging', king: 'king', tunnel: 'threats', overcomp: 'miscalc', opening: 'opening' };
export function kindOf(r: any): Kind {
  if (r.hk && KINDS[r.hk]) return r.hk;
  if (CAT_KIND[r.cat]) return CAT_KIND[r.cat];
  if (r.cat === 'time' || r.cat === 'attention') return r.motif && r.motif !== 'none' ? (r.motif === 'hanging piece' ? 'hanging' : r.motif === 'check' || /mate/.test(r.motif) ? 'threats' : 'blind') : 'positional';
  return r.phase === 'endgame' ? 'endgame' : 'positional';
}
export const confOf = (r: any): Conf => (r.hconf || (r.label === 'inaccuracy' && ['strategic', 'opening'].includes(r.cat) ? 'preference' : r.hk ? 'likely' : 'possible'));
/** counts for the coach: mistakes and blunders, and inaccuracies only when a tactic was involved */
export const serious = (r: any) => confOf(r) !== 'preference' && (r.label === 'mistake' || r.label === 'blunder' || (r.label === 'inaccuracy' && !['strategic', 'opening'].includes(r.cat)));
const W = (r: any) => (r.label === 'blunder' ? 3 : r.label === 'mistake' ? 2 : 1);

/* ======================== 1. records ======================== */
const pgnDate = (H: Record<string, string>) => { const d = (H.UTCDate || H.Date || '').replace(/\?\?/g, '').replace(/\.$/, ''); return /^\d{4}\.\d\d\.\d\d$/.test(d) ? d : /^\d{4}/.test(d) ? d : ''; };
export const today = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
/** mistake records of one game, with the Batch 2 fields. Same ids as before (gid:ply), so a re-review replaces them. */
export function buildRecords(game: Game, you: 'w' | 'b', reviews: Record<number, Review>, gid: string, opening: string, date = today()): Rec[] {
  const recs = gameRecords(game, you, reviews, gid, opening, date); const hasClock = game.plies.some(p => p.clk !== undefined); const gd = pgnDate(game.headers || {});
  return recs.map((r: any) => {
    const rev = reviews[r.ply]; const p = game.plies[r.ply]; let fenAfter = '';
    try { const B = new Board(p.fenBefore); B.make(p.move); fenAfter = B.fen(); } catch { /* */ }
    const out: any = { ...r, gameDate: gd || undefined, fenAfter, src: rev.source, depth: rev.depth, hasClock, spent: p.spent, bestSan: rev.bestSan, replySan: rev.replySan };
    if (hasClock) { const prevMine = game.plies[r.ply - 2]; out.clkLeft = prevMine?.clk ?? (p.clk !== undefined ? p.clk + (p.spent || 0) : undefined); }
    try { const H = honestKind(rev, p.fenBefore, r); out.hk = H.kind; out.hctx = H.ctx; out.hconf = H.conf; out.hev = H.evidence[0]; } catch { /* keep the old fields */ }
    return out;
  });
}

/* ======================== 3. the 8 points ======================== */
export type Explain = { played: string; demanded: string; overlooked: string; why: string; opp: string; alt: string; think: string[]; rule: string; hk: HK };
const mvNo = (fen: string) => { const B = new Board(fen); return `${B.full}${B.turn === 'w' ? '.' : '…'}`; };
export function honestExplain(rev: Review, fen: string, rec: Partial<Rec> = {}): Explain {
  const H = honestKind(rev, fen, rec); const K = KINDS[H.kind]; const B = new Board(fen); let F: any = null; try { F = cctl(fen); } catch { /* */ }
  const d = rev.deep || ({} as any); const no = mvNo(fen);
  let demanded: string;
  if (F && F.inCheck) demanded = 'You were in check: the position demanded the safest way out of check.';
  else if (H.kind === 'threats' && F && F.threats.length) demanded = `Defence. ${F.threats[0].text}`;
  else if (F && F.weak.length) demanded = `Saving your ${pieceName(B.b[F.weak[0]])} on ${sqName(F.weak[0])}: it was attacked.`;
  else if (rev.best && forcing(rev.bestSan) && (rev.best.captured || /\+|#/.test(rev.bestSan))) demanded = `Taking your chance: ${rev.bestSan} was a forcing move.`;
  else if (H.kind === 'endgame') demanded = 'Endgame technique: an active king and pushing the right pawn.';
  else demanded = 'No emergency: a safe move that improves a piece.';
  const overlooked = d.missed ? `${d.missed.q} → ${d.missed.a}` : rev.reply ? `Their reply ${rev.replySan}${rev.pattern ? ` (${rev.pattern})` : ''}.` : 'A better move: ' + (rev.bestSan || '?');
  const why = [rev.explain.slice(0, 2).join(' '), d.line && d.line.mat ? d.line.mat : ''].filter(Boolean).join(' ');
  const line = d.line && d.line.san ? (d.line.san[0] === rev.playedSan ? d.line.san.slice(1) : d.line.san) : [];
  const opp = line.length ? `${line.slice(0, 4).join(' ')}${d.line.mate ? ' — checkmate.' : ''}` : rev.replySan ? `${rev.replySan}.` : 'Nothing forced: the engine only prefers another plan.';
  let alt = rev.bestSan ? `${rev.bestSan}${d.better && d.better.why && d.better.why[0] ? `: ${d.better.why[0]}` : ''}` : 'No better move was found.';
  const cm = rev.best ? complexMove(fen, rev.best) : null; if (cm) alt += ` Note: it is ${cm}. If you cannot calculate it to the end, a simple safe move is better than a guess.`;
  return { played: `${no} ${rev.playedSan}`, demanded, overlooked, why: why || rev.lesson, opp, alt, think: K.think, rule: d.habit && H.kind !== 'positional' ? `${K.rule} (${d.habit})` : K.rule, hk: H };
}

/* ======================== 4. recurring mistakes ======================== */
const MOTIF_SHAPE: Record<string, string> = { fork: 'double', 'pin/skewer': 'stuck', 'discovered attack': 'hidden', 'back-rank mate': 'backdoor', 'mating attack': 'mate', 'hanging piece': 'loose', check: 'check' };
export const shapeOf = (r: any): string => (r.shape && SHAPES[r.shape] ? r.shape : /fork/.test(r.motif || '') ? 'double' : MOTIF_SHAPE[r.motif] || 'none');
export const patternKey = (r: any) => `${shapeOf(r)}|${kindOf(r)}`;
export function patternName(key: string): string { const [s, k] = key.split('|'); const S = SHAPES[s]; return `${S ? S.icon + ' ' + S.name : 'No tactic'} · ${KINDS[k as Kind] ? KINDS[k as Kind].short : k}`; }
export type LogLine = { gid: string; d: string; at: number };
/** the order of analysed games, oldest first (game date, then the time it was analysed) */
export function gameOrder(log: LogLine[], recs: any[] = []): string[] {
  const seen = new Map<string, LogLine>(); log.forEach(l => { if (l && l.gid && !seen.has(l.gid)) seen.set(l.gid, l); });
  recs.forEach(r => { if (!seen.has(r.gid)) seen.set(r.gid, { gid: r.gid, d: r.gameDate || r.date || '', at: 0 }); });
  return [...seen.values()].sort((a, b) => (a.d || '').localeCompare(b.d || '') || a.at - b.at).map(l => l.gid);
}
export type Recur = { status: 'repeated' | 'once' | 'lookalike' | 'new'; key: string; prior: any[]; lookalike: any[]; games: number; text: string };
/** does this mistake repeat an earlier one? (history = records of OTHER games) */
export function recurring(r: any, history: any[]): Recur {
  const key = patternKey(r); const sh = shapeOf(r); const k = kindOf(r); const H = history.filter(h => h.gid !== r.gid && serious(h));
  const prior = sh === 'none' ? H.filter(h => kindOf(h) === k && k !== 'positional' && k !== 'candidates' && shapeOf(h) === 'none') : H.filter(h => shapeOf(h) === sh && kindOf(h) === k);
  const look = sh === 'none' ? [] : H.filter(h => shapeOf(h) === sh && kindOf(h) !== k);
  const games = new Set(prior.map(h => h.gid)).size;
  if (games >= 2) return { status: 'repeated', key, prior, lookalike: look, games, text: `${patternName(key)}: this happened before in ${games} other game${games === 1 ? '' : 's'}.` };
  if (games === 1) return { status: 'once', key, prior, lookalike: look, games, text: `${patternName(key)}: seen once before. One earlier case is not yet a pattern.` };
  if (look.length) return { status: 'lookalike', key, prior, lookalike: look, games: 0, text: `The same shape (${SHAPES[sh] ? SHAPES[sh].name : sh}) appeared before, but with a different cause (${[...new Set(look.map(kindOf))].map(x => KINDS[x].short).join(', ')}). Similar-looking, not the same weakness.` };
  return { status: 'new', key, prior: [], lookalike: [], games: 0, text: 'Not seen in your earlier games.' };
}
export type PStatus = { key: string; n: number; games: number; status: 'active' | 'improving' | 'corrected' | 'returned' | 'single'; text: string; last: number; since: number };
/** the state of every pattern across all analysed games (order = gameOrder, oldest first) */
export function patternStatuses(recs: any[], order: string[]): PStatus[] {
  const idx = new Map(order.map((g, i) => [g, i])); const by = new Map<string, any[]>();
  recs.filter(serious).forEach(r => { const k = patternKey(r); if (k.startsWith('none|positional') || k.startsWith('none|candidates')) return; (by.get(k) || by.set(k, []).get(k)!).push(r); });
  const N = order.length; const out: PStatus[] = [];
  by.forEach((list, key) => {
    const gi = [...new Set(list.map(r => idx.get(r.gid)).filter(x => x !== undefined) as number[])].sort((a, b) => a - b); const games = gi.length; const n = list.length;
    if (!games) return; const last = gi[gi.length - 1]; const since = N - 1 - last;
    let status: PStatus['status'] = 'active'; let text = '';
    if (games < 2) { status = 'single'; text = `Only in 1 game so far — not a pattern yet.`; }
    else if (since >= 8 && games >= 3) { status = 'corrected'; text = `Not seen in your last ${since} games (before that: ${games} games). Looks corrected — keep checking.`; }
    else {
      const half = Math.floor(N / 2); const old = gi.filter(i => i < half).length, recent = gi.filter(i => i >= half).length;
      const gap = gi.length >= 2 ? gi[gi.length - 1] - gi[gi.length - 2] - 1 : 0;
      if (N >= 8 && old >= 3 && recent * 2 <= old && recent < old) { status = 'improving'; text = `${old} games in your older ${half}, ${recent} in your newer ${N - half}. Fewer than before.`; }
      else if (gap >= 6) { status = 'returned'; text = `Came back after ${gap} clean games.`; }
      else text = `${games} games, last one ${since === 0 ? 'in your newest game' : since + ' game' + (since === 1 ? '' : 's') + ' ago'}.`;
    }
    out.push({ key, n, games, status, text, last, since });
  });
  const rank = { active: 0, returned: 1, improving: 2, corrected: 3, single: 4 };
  return out.sort((a, b) => rank[a.status] - rank[b.status] || b.games - a.games || b.n - a.n);
}

/* ======================== 5. one frank sentence across the recent games ======================== */
export type Verdict = { kind: Kind | null; text: string; evidence: string[]; tone: 'warn' | 'watch' | 'better' | 'none' };
export function honestVerdict(recs: any[], order: string[], window = 5): Verdict {
  const recent = order.slice(-window); const before = order.slice(-2 * window, -window);
  if (recent.length < 3) return { kind: null, tone: 'none', evidence: [], text: `Only ${recent.length} analysed game${recent.length === 1 ? '' : 's'}. After 3 games the coach can compare them.` };
  const S = recs.filter(serious); const gamesWith = (k: Kind, gs: string[]) => gs.filter(g => S.some(r => r.gid === g && kindOf(r) === k));
  const score: Record<string, number> = {}; S.filter(r => recent.includes(r.gid)).forEach(r => { score[kindOf(r)] = (score[kindOf(r)] || 0) + W(r); });
  const top = (Object.keys(score) as Kind[]).sort((a, b) => score[b] - score[a])[0];
  /* improvement: a kind that was frequent before and is (nearly) gone now */
  const imp = (Object.keys(KINDS) as Kind[]).map(k => ({ k, b: gamesWith(k, before).length, r: gamesWith(k, recent).length })).filter(x => before.length >= 3 && x.b >= 3 && x.r <= 1).sort((a, b) => b.b - a.b)[0];
  const better = imp ? ` Real progress: “${KINDS[imp.k].short}” was in ${imp.b} of the ${before.length} games before, and in ${imp.r} of the last ${recent.length}.` : '';
  if (!top) return { kind: null, tone: imp ? 'better' : 'none', evidence: [], text: `No serious mistake in your last ${recent.length} analysed games.${better}` };
  const g = gamesWith(top, recent); const K = KINDS[top]; const ex = S.filter(r => recent.includes(r.gid) && kindOf(r) === top).slice(0, 3).map(r => `${r.gameDate || r.date} · ${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san} (${r.label})`);
  const nth = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][g.length] || `${g.length}th`;
  const why: Record<string, string> = { threats: 'Their threat was already on the board, or appeared with check, and your move did not answer it.', blind: 'A tactic (fork, pin, hidden line) was on the board and your move allowed it or missed it.', hanging: 'A piece was left without protection.', miscalc: 'You played a forcing move and missed the reply.', king: 'Your move opened lines to your own king.' };
  if (g.length >= 3) return { kind: top, tone: 'warn', evidence: ex, text: `${why[top] || K.en + '.'} This is the ${nth} time in your last ${recent.length} games. Your immediate priority is ${K.priority}${top !== 'opening' ? ', not learning another opening' : ''}.${better}` };
  if (g.length === 2) return { kind: top, tone: 'watch', evidence: ex, text: `${why[top] || K.en + '.'} It happened in 2 of your last ${recent.length} games. Twice is a warning, not yet a pattern: watch it in the next games.${better}` };
  return { kind: top, tone: imp ? 'better' : 'watch', evidence: ex, text: `No mistake type repeats in your last ${recent.length} games; the biggest single one was “${K.short}”.${better}` };
}

/* ======================== 6. game log, archive, storage, backup ======================== */
type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void; del?(k: string): void };
/** write and read back. On failure (device storage full) `trim` may shrink the value and we try again. */
export function safeSet(store: Store, key: string, value: any, trim?: (v: any) => any): { ok: boolean; trimmed: number } {
  let v = value; let trimmed = 0;
  for (let i = 0; i < 4; i++) {
    store.set(key, v); let back: any = null; try { back = store.get(key, null); } catch { /* */ }
    if (back !== null && JSON.stringify(back).length === JSON.stringify(v).length) return { ok: true, trimmed };
    if (!trim) break; const t = trim(v); if (!Array.isArray(t) || t.length >= v.length) break; trimmed += v.length - t.length; v = t;
  }
  return { ok: false, trimmed };
}
export function logGame(store: Store, key: string, gid: string, gameDate: string): void {
  const L = store.get<LogLine[]>(key, []); const list = Array.isArray(L) ? L : [];
  if (list.some(l => l.gid === gid)) return;
  safeSet(store, key, [...list, { gid, d: gameDate || today(), at: Date.now() }].slice(-MAX_LOG), v => v.slice(Math.ceil(v.length / 5)));
}
/** shorten a newest-first list to `cap`: the oldest small slips go first, serious mistakes are kept longest (the memory) */
export function keepSerious(list: any[], cap: number): any[] {
  if (list.length <= cap) return list; let drop = list.length - cap; const out: any[] = [];
  for (let i = list.length - 1; i >= 0; i--) { if (drop > 0 && !serious(list[i])) { drop--; continue; } out.push(list[i]); }
  out.reverse(); return out.length > cap ? out.slice(0, cap) : out;
}
/** add records of one game: replaces that game's old records, keeps the newest MAX_RECS */
export function saveRecords(store: Store, key: string, gid: string, recs: any[]): { ok: boolean; trimmed: number } {
  const old = store.get<any[]>(key, []); const list = Array.isArray(old) ? old : [];
  return safeSet(store, key, keepSerious([...recs, ...list.filter(r => r.gid !== gid)], MAX_RECS), v => keepSerious(v, Math.floor(v.length * 0.8)));
}

export type Arch = { id: string; you: 'w' | 'b'; title: string; gdate: string; res: string; opening: string; tc: string; h: Record<string, string>; san: string; clk?: (number | null)[]; ev: number[]; lab: string; ph: string; eng: string; src: 'batch' | 'review'; at: number; acc: number | null; err?: string };
const KEEP_H = ['Event', 'Site', 'Link', 'Date', 'UTCDate', 'UTCTime', 'StartTime', 'White', 'Black', 'Result', 'WhiteElo', 'BlackElo', 'TimeControl', 'Termination', 'Opening', 'ECO', 'SetUp', 'FEN'];
const LAB: Record<string, string> = { best: 'B', good: 'G', inaccuracy: 'I', mistake: 'M', blunder: 'X' };
export const labOf = (c: string) => ({ B: 'best', G: 'good', I: 'inaccuracy', M: 'mistake', X: 'blunder' } as Record<string, string>)[c] || '';
export function compactGame(game: Game, you: 'w' | 'b', id: string, a: { evals: number[]; labels: string[]; phases: string; eng: string; opening: string; acc: number | null; src?: 'batch' | 'review' }): Arch {
  const H: Record<string, string> = {}; KEEP_H.forEach(k => { if (game.headers[k] !== undefined) H[k] = game.headers[k]; });
  const hasClk = game.plies.some(p => p.clk !== undefined);
  return { id, you, title: gameTitle(game), gdate: pgnDate(game.headers) || today(), res: game.result, opening: a.opening, tc: game.headers.TimeControl || '', h: H, san: game.plies.map(p => p.san).join(' '),
    clk: hasClk ? game.plies.map(p => (p.clk === undefined ? null : Math.round(p.clk * 10) / 10)) : undefined, ev: a.evals.map(x => Math.max(-MATE, Math.min(MATE, Math.round(x)))), lab: a.labels.map(l => LAB[l] || '-').join(''), ph: a.phases, eng: a.eng, src: a.src || 'batch', at: Date.now(), acc: a.acc, err: game.error };
}
/** the PGN of an archived game (clock comments included, so time data survives) */
export function pgnOf(e: Arch): string {
  const head = Object.entries(e.h).map(([k, v]) => `[${k} "${String(v).replace(/"/g, "'")}"]`).join('\n');
  const B = new Board(e.h.FEN && e.h.SetUp === '1' ? e.h.FEN : undefined); const sans = e.san ? e.san.split(' ') : []; let txt = '';
  sans.forEach((s, i) => { if (B.turn === 'w') txt += `${B.full}. `; else if (i === 0) txt += `${B.full}... `; txt += s + ' '; const c = e.clk && e.clk[i]; if (c !== null && c !== undefined) { const t = Math.max(0, c); txt += `{[%clk ${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${(t % 60).toFixed(1).padStart(4, '0')}]} `; } const m = B.parse(s); if (m) B.make(m); });
  return head + '\n\n' + txt + (e.res || '*');
}
export function archiveAdd(store: Store, key: string, e: Arch): { ok: boolean; trimmed: number } {
  const old = store.get<Arch[]>(key, []); const list = Array.isArray(old) ? old : [];
  return safeSet(store, key, [e, ...list.filter(x => x.id !== e.id)].slice(0, MAX_ARCHIVE), v => v.slice(0, Math.floor(v.length * 0.8)));
}
/** training state of a mistake, read from the Fix-my-blunders deck (card id = the position) */
/** 🔁 Batch 5: feed the deck from batch-analysed games WITHOUT flooding it.
    Rules: deck cap 80; at most `perBatch` new cards per batch and 2 per game; blunders first; never a position
    already in the deck. Returns only the cards it added. */
export function feedDeck(deck: any[], recs: any[], gids: string[], perBatch = 6): any[] {
  const have = new Set(deck.map((c: any) => c.id)); const room = Math.max(0, 80 - deck.length);
  const cand = recs.filter((r: any) => gids.includes(r.gid) && serious(r) && r.fen).sort((a: any, b: any) => (b.label === 'blunder' ? 1 : 0) - (a.label === 'blunder' ? 1 : 0));
  const perGame: Record<string, number> = {}; const out: any[] = []; const now = Date.now();
  for (const r of cand) {
    if (out.length >= Math.min(perBatch, room)) break;
    const id = r.fen.split(' ').slice(0, 4).join(' '); if (have.has(id)) continue; if ((perGame[r.gid] || 0) >= 2) continue;
    let bad = ''; try { const B = new Board(r.fen); const m = B.parse(r.san); if (m) bad = uci(m); } catch { /* */ }
    have.add(id); perGame[r.gid] = (perGame[r.gid] || 0) + 1;
    out.push({ id, fen: r.fen, bad, best: r.bestSan || '', lesson: (r.hev || r.lesson || '').slice(0, 120) || KINDS[kindOf(r)].short, box: 0, due: now, game: r.gid, ease: 1 });
  }
  return out;
}
export function trainingOf(r: any, deck: any[]): { status: 'not in deck' | 'learning' | 'reviewing' | 'mastered'; reps: number; last: number | null; due: number | null } {
  if (!r.fen) return { status: 'not in deck', reps: 0, last: null, due: null };
  const id = r.fen.split(' ').slice(0, 4).join(' '); const c = (deck || []).find(x => x.id === id);
  if (!c) return { status: 'not in deck', reps: 0, last: null, due: null };
  return { status: c.box >= 5 ? 'mastered' : c.box >= 2 ? 'reviewing' : 'learning', reps: c.reps || c.box || 0, last: c.last || null, due: c.due || null };
}

/* ---- backup ---- */
/* ♟️ Head Coach (Nov 2026): coach.log = training sessions, coach.skills = mastery book, coach.prog = this week's programme */
export const BACKUP_KEYS = ['games', 'mistakes', 'deck', 'stats', 'streak', 'mirror', 'archive', 'glog', 'rep', 'drills', 'blink', 'cc', 'li', 'lab', 'itd', 'coach.log', 'coach.skills', 'coach.prog', 'coach.legacy', 'mastery', 'theatre', 'cinema', 'nem', 'weeks', 'week'];
/* 14 Nov 2026: nem / weeks / week (Nemesis results, weekly experiments) now travel too, so a sync carries everything */
export const CAP: Record<string, number> = { mistakes: MAX_RECS, archive: MAX_ARCHIVE, glog: MAX_LOG, games: 12, deck: 80, mirror: 500, 'coach.log': 200, lab: 400, itd: 400 };
export const ID_OF: Record<string, string> = { games: 'id', mistakes: 'id', deck: 'id', archive: 'id', mirror: 'gid', glog: 'gid', 'coach.log': 'id' };
export function exportBackup(store: Store, K: (k: string) => string, profile: string): any {
  const data: Record<string, any> = {}; BACKUP_KEYS.forEach(k => { const v = store.get(K(k), undefined as any); if (v !== undefined && v !== null) data[k] = v; });
  return { app: 'blunder-radar', v: 2, at: new Date().toISOString(), profile, data };
}
export type MergePlan = { ok: boolean; error?: string; profile?: string; at?: string; changes: { key: string; add: number; keep: number; note: string }[]; next: Record<string, any> };
/** what an import would do. Nothing is removed: records already on this device always win. */
export function planImport(store: Store, K: (k: string) => string, text: string): MergePlan {
  let j: any; try { j = JSON.parse(text); } catch { return { ok: false, error: 'This file is not a Blunder Radar backup (it is not JSON).', changes: [], next: {} }; }
  if (!j || j.app !== 'blunder-radar' || typeof j.data !== 'object') return { ok: false, error: 'This file is not a Blunder Radar backup.', changes: [], next: {} };
  const changes: MergePlan['changes'] = []; const next: Record<string, any> = {};
  for (const k of BACKUP_KEYS) {
    if (!(k in j.data)) continue; const inc = j.data[k]; const cur = store.get(K(k), undefined as any);
    if (ID_OF[k]) {
      if (!Array.isArray(inc)) continue; const curL = Array.isArray(cur) ? cur : []; const have = new Set(curL.map((x: any) => x && x[ID_OF[k]]));
      const add = inc.filter((x: any) => x && x[ID_OF[k]] && !have.has(x[ID_OF[k]]));
      const cap = Math.max(CAP[k] || 500, curL.length); const merged = [...curL, ...add]; // device entries first: they are never pushed out
      if (add.length) next[k] = merged.slice(0, cap);
      changes.push({ key: k, add: Math.min(add.length, cap - curL.length), keep: curL.length, note: merged.length > cap ? `${merged.length - cap} older entries from the file do not fit (limit ${cap})` : '' });
    } else {
      const empty = cur === undefined || cur === null || (typeof cur === 'object' && !Object.keys(cur).length) || cur === '';
      if (empty) next[k] = inc; changes.push({ key: k, add: empty ? 1 : 0, keep: empty ? 0 : 1, note: empty ? 'taken from the file' : 'kept the one on this device' });
    }
  }
  return { ok: true, profile: j.profile, at: j.at, changes, next };
}
export function applyImport(store: Store, K: (k: string) => string, plan: MergePlan): { ok: boolean; failed: string[] } {
  const failed: string[] = []; Object.entries(plan.next).forEach(([k, v]) => { if (!safeSet(store, K(k), v).ok) failed.push(k); });
  return { ok: !failed.length, failed };
}
export { uci, chances, parsePGN };
export type { Move };
