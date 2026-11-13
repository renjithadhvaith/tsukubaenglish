// @ts-nocheck -- checked by radarMastery.test.ts; strict index-signature style skipped like the other game files
/* ♟️ CHESS MASTERY SYSTEM (Nov 2026). Pure functions, no React. The learning infrastructure under Blunder Radar:
   1. SKILLS          : the taxonomy (stable ids like tactical.fork), each mapped onto the existing mistake kinds, motifs and
                        shapes, with a Discover lesson, and a flag saying whether real-game evidence can be measured for it.
   2. attempts        : every exercise attempt is recorded (skill, exercise id, date, stage, right/wrong, hints, tries, time).
   3. assess          : the trustworthy status — not started · learning · practising · ready · mastered in training ·
                        demonstrated in games · needs revision — with its own confidence, from the eligible attempts only
                        (one attempt per position per day; distinct positions; no hints for "independent").
   4. schedule        : spaced retrieval 1 · 3 · 7 · 14 · 30 days; a fail or a heavily assisted answer brings it back sooner;
                        a recurring game mistake caps the interval. Deterministic.
   5. transfer        : real-game evidence from the archived games analysed AFTER the skill was first practised: genuine
                        opportunities found with the same cctl threat facts the replay uses, and whether the student took
                        them (their move's label from the existing analysis). "Unavailable" where it cannot be measured.
   6. queue           : what to practise today: overdue reviews → recently forgotten → recurring game weaknesses →
                        ready for testing → a mixed challenge → one new concept. About 15–20 minutes, no duplicates.
   7. exercises       : built on the Head Coach task builders, the shape drills and curated puzzles (nothing new is invented).
   8. storage         : versioned book, validated loading, Head Coach bridge. */
import { Board, uci, sqName, pieceName, other, colorOf, type Move } from './chess';
import { cctl } from './coach';
import { SHAPES, type Shape } from './dangerMap';
import { PUZZLES, drillPool, type DrillItem } from './radarTrain';
import { kindOf, serious, confOf, safeSet, KINDS, type Kind, type LogLine, type Arch } from './radarMemory';
import { threatTask, looseTask, replyTask, moveTask, shapeTask, dedupeRecs, fenKey, BUILTIN, type Task, type TaskKind, type Area, type SessionItem } from './radarHeadCoach';

export const DAY = 86400000;
export const MASTERY_KEY = 'mastery';
export const MASTERY_V = 1;

/* ======================== 1. the taxonomy ======================== */
export type SkillCat = 'tactical' | 'safety' | 'calculation' | 'defence' | 'opening' | 'positional' | 'endgame' | 'time';
export const CATS: Record<SkillCat, { icon: string; en: string; ja: string; area: Area }> = {
  tactical: { icon: '🍴', en: 'Tactical vision', ja: '戦術の目', area: 'tactics' }, safety: { icon: '🛡️', en: 'Blunder prevention', ja: 'ブランダー防止', area: 'safety' },
  calculation: { icon: '🧮', en: 'Calculation', ja: '読み', area: 'calc' }, defence: { icon: '🏰', en: 'Defensive understanding', ja: '守りの理解', area: 'king' },
  opening: { icon: '📖', en: 'Opening understanding', ja: 'オープニング', area: 'opening' }, positional: { icon: '🧭', en: 'Positional understanding', ja: '形勢判断', area: 'positional' },
  endgame: { icon: '🏁', en: 'Endgame technique', ja: '終盤の技術', area: 'endgame' }, time: { icon: '⏱️', en: 'Time management', ja: '時間の使い方', area: 'time' },
};
export type SkillId = string;
/** how real-game evidence is measured for a skill: 'chance' = the student could have played the motif (did they?),
    'danger' = the danger was on the board (did they avoid the mistake?), 'mistakes' = only contrary evidence (the mistake records),
    'none' = cannot be measured from the stored analysis */
export type Transfer = 'chance' | 'danger' | 'mistakes' | 'none';
export type SkillDef = { id: SkillId; cat: SkillCat; en: string; ja: string; what: string; why: string; when: string; use: string; lesson: { fen: string; san: string; note: string } | null;
  kinds: Kind[]; motif?: RegExp; shapes: Shape[]; threatKinds: string[]; tasks: TaskKind[]; transfer: Transfer; clock?: boolean; links: string[] };
const S = (id: SkillId, cat: SkillCat, en: string, ja: string, o: Partial<SkillDef>): SkillDef => ({ id, cat, en, ja, what: '', why: '', when: '', use: '', lesson: null, kinds: [], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: [], ...o });
export const SKILLS: SkillDef[] = [
  S('tactical.fork', 'tactical', 'Forks (knight, pawn, queen)', 'フォーク（両取り）', { what: 'One piece attacks two things at once. The opponent can only save one.', why: 'The most common way material is won and lost at every level.', when: 'A knight near the enemy king and queen; a pawn next to two pieces; a queen check that also hits a loose piece.', use: 'Before every move, ask: can one of my pieces hit two targets? And can one of theirs?', lesson: { fen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1', san: 'Ne7+', note: 'The knight checks the king AND attacks the queen. The king must move, and the queen is lost.' }, kinds: ['blind'], motif: /fork/, shapes: ['double'], threatKinds: ['fork', 'pawnfork'], tasks: ['shape', 'best'], transfer: 'chance', links: ['drill'] }),
  S('tactical.pin', 'tactical', 'Pins and skewers', 'ピンとスキュア', { what: 'Two enemy pieces on one line. A pin: the front piece cannot move. A skewer: the front piece must move and the back one falls.', why: 'A pinned piece is a frozen piece — it can be attacked again and again.', when: 'King and queen on one line; a knight in front of the king on a diagonal.', use: 'Look along every line through their king and queen. Then look along the lines through yours.', lesson: { fen: '4k2q/8/8/8/8/8/5PP1/R5K1 w - - 0 1', san: 'Ra8+', note: 'Check! The king must step off the line, and the queen behind it is captured.' }, kinds: ['blind'], motif: /pin|skewer/, shapes: ['stuck', 'lined'], threatKinds: ['pin', 'skewer'], tasks: ['shape', 'best'], transfer: 'chance', links: ['drill'] }),
  S('tactical.discovered', 'tactical', 'Discovered attacks', 'ディスカバードアタック', { what: 'A piece steps aside and the line behind it opens onto a target.', why: 'Two threats appear with one move: the piece that moves AND the piece that is uncovered.', when: 'Your rook or bishop is behind one of your own pieces, aimed at their king or queen.', use: 'Ask: is one of my pieces blocking my own line? Where can it move WITH a threat?', lesson: { fen: '4k3/8/8/1q6/4N3/8/8/4R1K1 w - - 0 1', san: 'Nc3', note: 'The knight moves away with an attack on the queen, and the rook behind it gives check. Two threats, one answer.' }, kinds: ['blind'], motif: /discovered/, shapes: ['hidden'], threatKinds: ['discovered'], tasks: ['shape', 'best'], transfer: 'chance', links: ['drill'] }),
  S('tactical.back_rank', 'tactical', 'Back-rank patterns', 'バックランクメイト', { what: 'A king on the back rank with no escape square: one rook or queen check is mate.', why: 'It decides many games between improving players — in both directions.', when: 'Castled king, pawns still on f, g, h; the back rank guarded by only one rook.', use: 'Count the guards of the back rank. Make an escape square (luft) in time.', lesson: { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', san: 'Rd8#', note: 'The king cannot move: its own pawns block it. Checkmate on the back rank.' }, kinds: ['threats', 'king'], motif: /back-rank/, shapes: ['backdoor'], threatKinds: ['backrank'], tasks: ['shape', 'threat'], transfer: 'chance', links: ['drill'] }),
  S('tactical.mate', 'tactical', 'Mating patterns', 'メイトの形', { what: 'Positions where a forced checkmate is available.', why: 'Seeing the mate wins the game at once; missing their mate loses it at once.', when: 'Open king, your heavy pieces near it, few defenders.', use: 'Every move: do I have a check? Does the check lead to mate? Do THEY?', lesson: { fen: '6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1', san: 'Qe8#', note: 'The queen gives check on the back rank; no piece can block or capture it.' }, kinds: ['threats', 'king'], motif: /mating attack/, shapes: ['mate'], threatKinds: ['mate'], tasks: ['best', 'threat'], transfer: 'chance', links: [] }),
  S('safety.hanging_pieces', 'safety', 'Hanging pieces', 'タダ取りされる駒', { what: 'A piece that can be captured for free right now.', why: 'Most lost games at this level are lost by leaving a piece hanging.', when: 'After a capture or a recapture; when a defender moves away; when a piece moves to a square the opponent attacks.', use: 'After choosing your move, before you play it: which of my pieces can they take for free?', lesson: { fen: '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', san: 'Ke2', note: 'The bishop on d1 is attacked by the rook and has no defender. It must move or be defended — Ke2 defends it.' }, kinds: ['hanging'], motif: /hanging piece/, shapes: ['free', 'loose'], threatKinds: ['hanging'], tasks: ['safe', 'threat'], transfer: 'danger', links: ['deck'] }),
  S('safety.loose_pieces', 'safety', 'Undefended pieces', '守られていない駒', { what: 'A piece with no defender. Not lost yet — but one tactic away from it.', why: '“Loose pieces drop off”: forks, checks and double attacks all feed on undefended pieces.', when: 'Every position. Especially pieces far from your king and on the edge.', use: 'Scan your pieces: who guards each one? A loose piece needs a plan.', lesson: { fen: '4k3/8/8/8/8/1N6/8/4K2R w - - 0 1', san: 'Rh3', note: 'The knight on b3 and the rook on h1 are both loose. Rh3 defends the knight and keeps the rook safe.' }, kinds: ['hanging'], shapes: ['loose'], threatKinds: [], tasks: ['loose'], transfer: 'mistakes', links: ['itd'] }),
  S('awareness.opponent_threats', 'safety', 'Opponent threats', '相手のねらい', { what: 'What their last move wants to do next.', why: 'A move that ignores their threat loses, however good it looks.', when: 'Every single move, before your own plan.', use: 'Say their threat out loud. Then choose a move that answers it.', lesson: { fen: 'r5k1/5ppp/8/8/8/4n3/5PPP/3R2K1 w - - 0 1', san: 'fxe3', note: 'Their knight attacks the rook on d1. Seeing the threat first shows the answer: the knight can simply be taken.' }, kinds: ['threats'], shapes: [], threatKinds: [], tasks: ['threat', 'reply'], transfer: 'danger', links: ['itd', 'spar'] }),
  S('awareness.cct', 'safety', 'Checks, captures, threats', 'チェック・駒取り・ねらい', { what: 'The three kinds of forcing moves, for both sides.', why: 'Forcing moves decide positions; listing them is the fastest way to see what matters.', when: 'Before every move: their checks, captures, threats after my move.', use: 'Ask “if I pass, what is their strongest forcing move?”', lesson: { fen: '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', san: 'Ke2', note: 'If White passes, Black plays Rxd1+: a capture with check. Listing their captures finds it at once.' }, kinds: ['threats', 'miscalc'], shapes: [], threatKinds: [], tasks: ['reply'], transfer: 'danger', links: ['itd'] }),
  S('calculation.candidate_moves', 'calculation', 'Candidate moves', '候補手', { what: 'Finding two or three possible moves before choosing one.', why: 'The first move you see is rarely the best; a comparison finds the better one.', when: 'Every critical moment: captures, checks, threats on the board.', use: 'Name two candidates. Forcing moves first.', lesson: null, kinds: ['candidates'], shapes: [], threatKinds: [], tasks: ['best', 'reply'], transfer: 'mistakes', links: ['lab'] }),
  S('calculation.forcing_lines', 'calculation', 'Forcing variations', '強制手の読み', { what: 'Calculating a line of checks and captures to its end.', why: 'A forcing move that is not calculated to the end is a guess.', when: 'Before every capture, check or sacrifice.', use: 'My move, their best reply, my answer — until the position is quiet. Count the material there.', lesson: { fen: '4k3/8/8/4b3/8/8/8/R3K3 w - - 0 1', san: 'Ra7', note: 'Black threatens Bc3+, a fork of king and rook. The rook must leave the a1–h8 diagonal before the check comes.' }, kinds: ['miscalc'], shapes: [], threatKinds: [], tasks: ['reply', 'best'], transfer: 'mistakes', links: ['lab'] }),
  S('calculation.opponent_replies', 'calculation', 'Calculating opponent replies', '相手の応手を読む', { what: 'Seeing their best answer to your intended move before you play it.', why: 'Most blunders are moves whose reply was never looked at.', when: 'After choosing your move, before playing it.', use: 'Ask: after my move, what is their strongest check, capture or threat?', lesson: null, kinds: ['miscalc', 'threats'], shapes: [], threatKinds: [], tasks: ['reply'], transfer: 'danger', links: ['lab', 'itd'] }),
  S('defence.king_safety', 'defence', 'King safety', 'キングの安全', { what: 'Keeping lines to your own king closed and defenders nearby.', why: 'An open king turns small mistakes into lost games.', when: 'Before pushing the pawns in front of your king, before opening the centre.', use: 'Castle early. Count attackers near your king before opening lines.', lesson: { fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1', san: 'Kf1', note: 'Rd1 would be mate. The king needs an escape square or must step towards the open file now.' }, kinds: ['king'], shapes: ['king', 'backdoor'], threatKinds: ['mate', 'backrank'], tasks: ['threat', 'safe'], transfer: 'danger', links: ['spar'] }),
  S('defence.exchanges', 'defence', 'Avoiding unnecessary exchanges', '不要な交換をさける', { what: 'Trading only when the trade helps you.', why: 'Trading your active piece for their passive one gives the position away.', when: 'Every capture that can be recaptured.', use: 'Ahead in material: trade pieces. Behind: keep them. Never trade your best piece for their worst.', lesson: null, kinds: ['exchange'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: ['lab'] }),
  S('defence.under_pressure', 'defence', 'Responding under pressure', '苦しい局面での対応', { what: 'Finding the most resistant move in a difficult position.', why: 'Games are saved by the move that makes the opponent’s task hardest.', when: 'When you are worse: their threats first, then the move that makes their life hardest.', use: 'Find their threat; then the defensive resource: block, move, defend, counter-attack.', lesson: null, kinds: [], motif: undefined, shapes: [], threatKinds: [], tasks: ['safe', 'threat'], transfer: 'mistakes', links: ['spar'] }),
  S('opening.principles', 'opening', 'Opening principles', 'オープニングの原則', { what: 'Centre, development, castling — the plan for the first ten moves.', why: 'Following the principles gives a playable position in any opening.', when: 'The first 10–12 moves of every game.', use: 'Does my move develop a piece, control the centre or make castling possible?', lesson: null, kinds: ['opening'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: ['openings'] }),
  S('opening.development', 'opening', 'Piece development', '駒の展開', { what: 'Bringing knights and bishops out before attacking.', why: 'An attack with two pieces fails against a developed defence.', when: 'When you want to attack and your pieces are still at home.', use: 'Count your developed pieces. Fewer than three? Develop first.', lesson: null, kinds: ['premature'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: ['openings'] }),
  S('opening.traps', 'opening', 'Recognising opening traps', 'オープニングの罠', { what: 'Early tactics that win material for the player who sees them.', why: 'A trap missed on move 6 can cost the game.', when: 'Queens out early, pawns grabbed, pieces on the same diagonal as the king.', use: 'In the opening, still run checks, captures and threats on every move.', lesson: null, kinds: ['opening', 'blind'], shapes: ['double', 'stuck'], threatKinds: ['fork', 'pin'], tasks: ['threat', 'best'], transfer: 'mistakes', links: ['openings'] }),
  S('positional.piece_activity', 'positional', 'Piece activity', '駒の働き', { what: 'Pieces that control many squares and do a job.', why: 'Active pieces attack and defend better; passive ones wait to be attacked.', when: 'Quiet positions with no tactic on the board.', use: 'Which of my pieces does the least? Improve it.', lesson: null, kinds: ['passive', 'positional'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: ['lab'] }),
  S('positional.weak_squares', 'positional', 'Weak squares and outposts', '弱いマスと前進基地', { what: 'A square your pawns can never guard again — a home for an enemy knight.', why: 'A knight on an outpost dominates the position for the rest of the game.', when: 'After pawn moves that leave holes, especially near the king.', use: 'Before a pawn move, ask which squares it stops guarding forever.', lesson: null, kinds: ['positional'], shapes: ['hole'], threatKinds: [], tasks: ['best'], transfer: 'none', links: [] }),
  S('positional.worst_piece', 'positional', 'Improving the worst piece', '一番働いていない駒を改善', { what: 'A plan that almost never fails: find your worst piece and give it a better square.', why: 'A plan when nothing is forced; it keeps you from drifting.', when: 'Quiet middlegames.', use: 'Name your worst-placed piece, then its best square, then the route.', lesson: null, kinds: ['positional', 'candidates'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'none', links: ['lab'] }),
  S('endgame.king_activity', 'endgame', 'King activity', 'キングの活動', { what: 'In the endgame the king is a fighting piece.', why: 'An active king wins pawns and supports its own.', when: 'As soon as the queens are gone.', use: 'Bring the king to the centre before anything else.', lesson: { fen: '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1', san: 'Ke4', note: 'The king steps forward in front of its pawn. The king leads; the pawn follows.' }, kinds: ['endgame'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: ['spar'] }),
  S('endgame.promotion', 'endgame', 'Pawn promotion', 'ポーンの昇格', { what: 'Getting a pawn to the last rank, or stopping theirs.', why: 'The passed pawn decides most endgames.', when: 'Whenever a pawn has no enemy pawn in front of it.', use: 'Passed pawns must be pushed — after checking the opponent’s king can’t catch them.', lesson: { fen: '8/8/8/8/8/8/k6P/7K w - - 0 1', san: 'h4', note: 'The black king is far away: it cannot reach the pawn before it promotes. Push!' }, kinds: ['endgame'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'mistakes', links: ['spar'] }),
  S('endgame.opposition', 'endgame', 'The opposition', 'オポジション', { what: 'Kings facing each other with one square between: the side NOT to move has the opposition.', why: 'It decides every king-and-pawn ending.', when: 'King and pawn against king.', use: 'Put your king in front of the pawn; take the opposition; the pawn promotes.', lesson: { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', san: 'Kd6', note: 'White steps aside, keeps the opposition and escorts the pawn home.' }, kinds: ['endgame'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'none', links: [] }),
  S('endgame.mating_technique', 'endgame', 'Basic mating technique', '基本のメイト', { what: 'Checkmating with a queen or a rook against a lone king.', why: 'Winning material is pointless if the mate never comes.', when: 'Every won endgame.', use: 'Push the king to the edge with the rook or queen; bring your king up; mate.', lesson: { fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', san: 'Ra8#', note: 'The king takes the escape squares away (g7, h7); the rook gives mate on the edge.' }, kinds: ['endgame'], shapes: [], threatKinds: [], tasks: ['best'], transfer: 'none', links: [] }),
  S('time.pressure', 'time', 'Decisions under time pressure', '時間切迫での判断', { what: 'Playing simple, safe moves fast when the clock is low.', why: 'Most time-trouble blunders are complicated moves played in two seconds.', when: 'Under 30 seconds, or under a tenth of your starting time.', use: 'Low on time: simple safe move, their best reply, play.', lesson: null, kinds: [], shapes: [], threatKinds: [], tasks: ['safe'], transfer: 'mistakes', clock: true, links: ['spar'] }),
  S('time.rushed', 'time', 'Avoiding rushed moves', '急ぎすぎない', { what: 'Using the time you have on the moves that matter.', why: 'A critical move played in three seconds with ten minutes left is a wasted resource.', when: 'Captures, checks, threats on the board — with time on the clock.', use: 'In a critical moment, take ten seconds for a blunder check.', lesson: null, kinds: [], shapes: [], threatKinds: [], tasks: ['safe'], transfer: 'mistakes', clock: true, links: ['spar'] }),
];
export const SKILL_BY_ID: Record<SkillId, SkillDef> = Object.fromEntries(SKILLS.map(s => [s.id, s]));
export const skillsOfCat = (c: SkillCat) => SKILLS.filter(s => s.cat === c);
/** the skills one mistake record is evidence for (a record can speak to more than one: a missed knight fork is
    tactical.fork; a hanging piece is safety.hanging_pieces; a time-trouble mistake is also time.pressure) */
export function skillsOfRec(r: any): SkillId[] {
  const k: Kind = kindOf(r); const motif = String(r.motif || ''); const shape = String(r.shape || ''); const out: SkillId[] = [];
  for (const s of SKILLS) {
    if (s.clock) { if (!r.hasClock) continue; if (s.id === 'time.pressure' && r.timeTrouble) out.push(s.id); if (s.id === 'time.rushed' && !r.timeTrouble && r.spent !== undefined && r.spent < 3 && (r.label === 'mistake' || r.label === 'blunder')) out.push(s.id); continue; }
    if (s.id === 'defence.under_pressure') { if ((r.hctx || []).includes('defend') && serious(r)) out.push(s.id); continue; }
    if (!s.kinds.includes(k)) continue;
    if (s.motif) { if (s.motif.test(motif) || (s.shapes.length && s.shapes.includes(shape))) out.push(s.id); continue; }
    if (s.id === 'opening.traps') { if (r.phase === 'opening' && (shape === 'double' || shape === 'stuck' || /fork|pin/.test(motif))) out.push(s.id); continue; }
    if (s.id === 'safety.loose_pieces') { if (r.cat === 'loose' || r.cat === 'defender') out.push(s.id); continue; }
    if (s.id === 'calculation.opponent_replies') { if (k === 'miscalc') out.push(s.id); continue; }
    if (s.id === 'awareness.cct') { if (k === 'miscalc' || r.cat === 'check' || r.cat === 'capture') out.push(s.id); continue; }
    if (s.id === 'positional.worst_piece') { if (k === 'candidates') out.push(s.id); continue; }
    if (s.id === 'positional.weak_squares') { if (shape === 'hole') out.push(s.id); continue; }
    out.push(s.id);
  }
  return [...new Set(out)];
}

/* ======================== 2. attempts and the book ======================== */
export type Stage = 'discover' | 'guided' | 'independent' | 'review' | 'mixed' | 'test';
export type Attempt = { id: string; skill: SkillId; ex: string; at: number; stage: Stage; ok: boolean; hints: number; tries: number; ms: number; own: boolean };
export type Review = { at: number; ok: boolean; hints: number; tries: number; step: number; interval: number };
export type Status = 'not_started' | 'learning' | 'practising' | 'ready' | 'mastered' | 'demonstrated' | 'revision';
export const STATUS_INFO: Record<Status, { icon: string; en: string; ja: string; short: string; cls: string }> = {
  not_started: { icon: '○', en: 'Not started', ja: '未開始', short: 'new', cls: 'ns' }, learning: { icon: '📘', en: 'Learning', ja: '学習中', short: 'learning', cls: 'learn' },
  practising: { icon: '🏋️', en: 'Practising', ja: '練習中', short: 'practising', cls: 'prac' }, ready: { icon: '🧪', en: 'Ready for testing', ja: 'テスト準備OK', short: 'ready', cls: 'ready' },
  mastered: { icon: '🏆', en: 'Mastered in training', ja: '練習でマスター', short: 'mastered', cls: 'mast' }, demonstrated: { icon: '🎖️', en: 'Demonstrated in games', ja: '実戦で実証', short: 'demonstrated', cls: 'demo' },
  revision: { icon: '🔁', en: 'Needs revision', ja: '復習が必要', short: 'revision', cls: 'rev' },
};
export type Confidence = 'low' | 'developing' | 'high';
export type GameEvidence = { kind: Transfer; status: 'unavailable' | 'none' | 'applied' | 'promising' | 'recurring' | 'mixed'; games: number; chances: number; taken: number; missed: number; recurring: number; recurringGames: number; since: number; computedAt: number; examples: { gid: string; ply: number; fen: string; san: string; ok: boolean; title: string; date: string }[]; text: string };
export type SkillState = { id: SkillId; attempts: Attempt[]; reviews: Review[]; step: number; due: number; interval: number; lapses: number; firstAt: number; lastAt: number; discoveredAt: number; masteredAt: number | null; revisionAt: number | null; revisionWhy: string; evidence?: GameEvidence };
export type Book = { v: number; skills: Record<SkillId, SkillState>; cache?: Record<string, GameEvidence> };
export const emptyBook = (): Book => ({ v: MASTERY_V, skills: {} });
export const emptyState = (id: SkillId): SkillState => ({ id, attempts: [], reviews: [], step: 0, due: 0, interval: 0, lapses: 0, firstAt: 0, lastAt: 0, discoveredAt: 0, masteredAt: null, revisionAt: null, revisionWhy: '' });
export const MAX_ATTEMPTS = 80;
const dayOf = (t: number) => Math.floor(t / DAY);
export const independent = (a: Attempt) => a.ok && a.hints === 0 && a.tries <= 1 && a.stage !== 'guided' && a.stage !== 'discover';
/** eligible attempts: the FIRST attempt of each position on each day (repeating one puzzle never inflates mastery) */
export function eligible(attempts: Attempt[]): Attempt[] {
  const seen = new Set<string>(); const out: Attempt[] = [];
  for (const a of attempts.slice().sort((x, y) => x.at - y.at)) { if (a.stage === 'discover') continue; const k = a.ex + '|' + dayOf(a.at); if (seen.has(k)) continue; seen.add(k); out.push(a); }
  return out;
}
/** record one attempt (a session item from the TaskPlayer) */
export function recordAttempt(book: Book, a: Attempt): Book {
  const s = { ...(book.skills[a.skill] || emptyState(a.skill)) };
  s.attempts = [...s.attempts.filter(x => x.id !== a.id), a].slice(-MAX_ATTEMPTS); s.firstAt = s.firstAt || a.at; s.lastAt = Math.max(s.lastAt, a.at);
  if (a.stage === 'discover') s.discoveredAt = s.discoveredAt || a.at;
  return { ...book, skills: { ...book.skills, [a.skill]: s } };
}

/* ======================== 3. the trustworthy status ======================== */
export const CRITERIA = { window: 10, needOk: 8, sessions: 3, days: 2, positions: 5, reviews: 2, readyOk: 5, readyWindow: 8, transferGames: 2, transferChances: 2 };
export type Assessment = { id: SkillId; status: Status; conf: Confidence; confText: string; text: string; ja: string; attempts: number; eligible: number; recentOk: number; recentN: number; independentRate: number; sessions: number; days: number; positions: number; reviewsOk: number; reviewsFail: number; due: number; overdue: number; evidence: GameEvidence | null; recurringAfter: number; transferText: string };
/** sessions = distinct 90-minute clusters of attempts */
export function sessionsOf(attempts: Attempt[]): number { let n = 0, last = -Infinity; for (const a of attempts.slice().sort((x, y) => x.at - y.at)) { if (a.at - last > 90 * 60000) n++; last = a.at; } return n; }
export function assess(st: SkillState | undefined, now = Date.now(), ev: GameEvidence | null = null): Assessment {
  const def = SKILL_BY_ID[st ? st.id : '']; const s = st || emptyState(def ? def.id : 'x');
  const E = eligible(s.attempts); const recent = E.slice(-CRITERIA.window); const recentOk = recent.filter(independent).length;
  const indep = E.filter(independent).length; const rate = E.length ? indep / E.length : 0;
  const sessions = sessionsOf(E); const days = new Set(E.map(a => dayOf(a.at))).size; const positions = new Set(recent.map(a => a.ex)).size;
  const rOk = s.reviews.filter(r => r.ok && r.hints === 0).length, rFail = s.reviews.filter(r => !r.ok).length;
  const lastR = s.reviews[s.reviews.length - 1];
  const recurringAfter = ev && ev.kind !== 'none' && ev.kind !== 'unavailable' ? ev.recurring : 0;
  let status: Status;
  if (!s.attempts.length) status = 'not_started';
  else if (s.revisionAt) status = 'revision'; /* stays until a clean independent session clears it */
  else {
    const masteredNow = recent.length >= CRITERIA.window && recentOk >= CRITERIA.needOk && sessions >= CRITERIA.sessions && days >= CRITERIA.days && positions >= CRITERIA.positions && rOk >= CRITERIA.reviews;
    const readyNow = E.slice(-CRITERIA.readyWindow).filter(independent).length >= CRITERIA.readyOk && sessions >= 2;
    if (masteredNow && ev && ev.status === 'applied') status = 'demonstrated';
    else if (masteredNow) status = 'mastered';
    else if (readyNow) status = 'ready';
    else if (E.length >= 4) status = 'practising';
    else status = 'learning';
    if ((status === 'mastered' || status === 'demonstrated') && lastR && !lastR.ok) status = 'revision';
    if ((status === 'mastered' || status === 'demonstrated' || status === 'ready') && recurringAfter >= 1) status = 'revision';
  }
  /* confidence: quantity, variety, recency, quality */
  let pts = 0; pts += Math.min(3, Math.floor(E.length / 4)); pts += Math.min(2, Math.floor(positions / 3)); pts += Math.min(2, Math.floor(sessions / 2)); pts += rOk >= 2 ? 1 : 0;
  if (s.lastAt && now - s.lastAt > 30 * DAY) pts -= 2; else if (s.lastAt && now - s.lastAt > 14 * DAY) pts -= 1;
  if (ev && (ev.status === 'applied' || ev.status === 'recurring')) pts += 1;
  const conf: Confidence = status === 'not_started' ? 'low' : pts >= 6 ? 'high' : pts >= 3 ? 'developing' : 'low';
  const confText = status === 'not_started' ? 'no evidence yet' : `${conf}: ${E.length} eligible attempt${E.length === 1 ? '' : 's'}, ${positions} position${positions === 1 ? '' : 's'}, ${sessions} session${sessions === 1 ? '' : 's'}${rOk ? `, ${rOk} spaced review${rOk === 1 ? '' : 's'} passed` : ''}${s.lastAt && now - s.lastAt > 14 * DAY ? ', but the last practice was over two weeks ago' : ''}`;
  const name = def ? def.en : s.id;
  const T: Record<Status, string> = {
    not_started: `${name}: not started. A short Discover lesson introduces it.`, learning: `${name}: learning. ${E.length} attempt${E.length === 1 ? '' : 's'} so far — keep practising with hints, then without.`,
    practising: `${name}: practising. ${recentOk} of your last ${recent.length} eligible attempts were independent successes; ${CRITERIA.needOk} of ${CRITERIA.window} across ${CRITERIA.sessions} sessions are needed.`,
    ready: `${name}: ready for testing. Independent successes are coming; now spaced reviews and new positions decide it.`,
    mastered: `${name}: mastered in training (${recentOk}/${recent.length} independent, ${sessions} sessions, ${days} days, ${positions} positions, ${rOk} spaced reviews).`,
    demonstrated: `${name}: demonstrated in games as well as in training.`, revision: `${name}: needs revision. ${s.revisionWhy || (lastR && !lastR.ok ? 'The last spaced review was missed.' : recurringAfter ? 'The mistake came back in a real game.' : 'A little more practice will help it stick.')}`,
  };
  const JA: Record<Status, string> = { not_started: '未開始', learning: '学習中', practising: '練習中', ready: 'テスト準備OK', mastered: '練習でマスター', demonstrated: '実戦でも実証', revision: '復習しよう' };
  const transferText = !ev || ev.status === 'unavailable' ? (def && def.transfer === 'none' ? 'Real-game evidence for this skill cannot be measured from the stored analysis.' : 'No analysed games since you started this skill — nothing to measure yet.') : ev.text;
  return { id: s.id, status, conf, confText, text: T[status], ja: JA[status], attempts: s.attempts.length, eligible: E.length, recentOk, recentN: recent.length, independentRate: Math.round(100 * rate), sessions, days, positions, reviewsOk: rOk, reviewsFail: rFail, due: s.due, overdue: s.due ? Math.floor((now - s.due) / DAY) : -1, evidence: ev, recurringAfter, transferText };
}

/* ======================== 4. spaced retrieval ======================== */
export const INTERVALS = [1, 3, 7, 14, 30];
export type ReviewResult = { at: number; ok: boolean; hints: number; tries: number };
/** the next review after a result. independent success → next step; assisted → 1–2 days, step kept; fail → 1 day, step back two.
    Modifiers: a skill that is hard for this student (independent rate < 50%) or declining shrinks the interval; a recurring
    real-game mistake caps it at 3 days. Due dates are whole days from now (never in the past, never beyond 30 days). */
export function schedule(st: SkillState, r: ReviewResult, o: { hard?: boolean; declining?: boolean; recurring?: boolean } = {}): SkillState {
  let step = st.step || 0; let days: number;
  if (!r.ok) { step = Math.max(0, step - 2); days = 1; }
  else if (r.hints >= 2 || r.tries > 1) { days = r.hints >= 3 ? 1 : 2; }
  else { step = Math.min(INTERVALS.length, step + 1); days = INTERVALS[step - 1]; }
  if (r.ok && (o.hard || o.declining)) days = Math.max(1, Math.round(days * 0.7));
  if (r.ok && o.recurring) days = Math.min(days, 3);
  days = Math.max(1, Math.min(30, days));
  const review: Review = { at: r.at, ok: r.ok, hints: r.hints, tries: r.tries, step, interval: days };
  return { ...st, step, interval: days, due: r.at + days * DAY, lapses: st.lapses + (r.ok ? 0 : 1), reviews: [...st.reviews, review].slice(-40), lastAt: Math.max(st.lastAt, r.at) };
}
/** declining = the last 3 eligible attempts are worse than the 3 before them */
export function declining(st: SkillState): boolean { const E = eligible(st.attempts); if (E.length < 6) return false; const a = E.slice(-6, -3).filter(independent).length, b = E.slice(-3).filter(independent).length; return b < a; }
export const hardFor = (st: SkillState) => { const E = eligible(st.attempts); return E.length >= 6 && E.filter(independent).length / E.length < 0.5; };
/** a forgotten skill goes back to revision (retention regression) */
export function markRevision(st: SkillState, at: number, why: string): SkillState { return { ...st, revisionAt: at, revisionWhy: why, step: Math.max(0, (st.step || 0) - 2), due: at, interval: 1 }; }

/* ======================== 5. real-game transfer ======================== */
const myPlies = (e: Arch): { ply: number; fen: string; san: string; lab: string }[] => {
  const out: any[] = []; try { const B = new Board(e.h && e.h.FEN && e.h.SetUp === '1' ? e.h.FEN : undefined); const sans = e.san ? e.san.split(' ') : [];
    for (let i = 0; i < sans.length; i++) { const fen = B.fen(); const m = B.parse(sans[i]); if (!m) break; if (B.turn === e.you) out.push({ ply: i, fen, san: sans[i], lab: (e.lab || '')[i] || '-', m }); B.make(m); } } catch { /* a broken game is skipped */ }
  return out;
};
const good = (lab: string) => lab === 'B' || lab === 'G';
const bad = (lab: string) => lab === 'I' || lab === 'M' || lab === 'X';
/** real-game evidence for one skill from the archived games analysed after `since` (newest 40). Deterministic; cacheable. */
export function transferEvidence(def: SkillDef, archive: Arch[], recs: any[], since: number, now = Date.now()): GameEvidence {
  const games = (Array.isArray(archive) ? archive : []).filter(a => a && a.id && a.at >= since).sort((a, b) => a.at - b.at).slice(-40);
  const R = dedupeRecs(recs).filter(r => serious(r) && skillsOfRec(r).includes(def.id) && games.some(g => g.id === r.gid));
  const recurringGames = new Set(R.map(r => r.gid)).size; const examples: GameEvidence['examples'] = [];
  const base: GameEvidence = { kind: def.transfer, status: 'unavailable', games: games.length, chances: 0, taken: 0, missed: 0, recurring: R.length, recurringGames, since, computedAt: now, examples, text: '' };
  if (!games.length) return { ...base, text: 'No analysed games since you started this skill — nothing to measure yet.' };
  if (def.transfer === 'none') return { ...base, text: `Real-game evidence for this skill cannot be measured from the stored analysis${R.length ? `, but ${R.length} related mistake${R.length === 1 ? '' : 's'} appeared in ${recurringGames} game${recurringGames === 1 ? '' : 's'}` : ''}.` };
  R.slice(0, 3).forEach(r => examples.push({ gid: r.gid, ply: r.ply, fen: r.fen || '', san: r.san, ok: false, title: `${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`, date: r.gameDate || r.date || '' }));
  let chances = 0, taken = 0, missed = 0; const chanceGames = new Set<string>();
  if (def.transfer === 'chance' || def.transfer === 'danger') {
    for (const g of games) for (const p of myPlies(g)) {
      try {
        if (def.transfer === 'chance') {
          const B = new Board(p.fen); B.makeNull(); const F = cctl(B.fen()); /* my forcing chances, seen from their side */
          const t = F.threats.filter(x => def.threatKinds.includes(x.kind) && x.worth >= 300).sort((a, b) => b.worth - a.worth)[0]; if (!t) continue;
          const mv = t.arrows[0]; if (!mv) continue; const B0 = new Board(p.fen); const played = B0.parse(p.san); if (!played) continue;
          const took = played.from === mv.from && played.to === mv.to;
          if (!took && good(p.lab)) continue; /* the engine liked the played move at least as much: not a missed chance */
          chances++; chanceGames.add(g.id); if (took) taken++; else missed++;
          if (examples.length < 4) examples.push({ gid: g.id, ply: p.ply, fen: p.fen, san: p.san, ok: took, title: `${Math.floor(p.ply / 2) + 1}${p.ply % 2 ? '…' : '.'} ${p.san}`, date: g.gdate || '' });
        } else {
          const F = cctl(p.fen); const danger = def.threatKinds.length ? F.threats.some(x => def.threatKinds.includes(x.kind)) : F.weak.length > 0 || F.threats.some(x => x.worth >= 300);
          if (!danger) continue; chances++; chanceGames.add(g.id);
          if (good(p.lab)) taken++; else if (bad(p.lab)) { missed++; if (examples.length < 4 && !examples.some(e => e.gid === g.id && e.ply === p.ply)) examples.push({ gid: g.id, ply: p.ply, fen: p.fen, san: p.san, ok: false, title: `${Math.floor(p.ply / 2) + 1}${p.ply % 2 ? '…' : '.'} ${p.san}`, date: g.gdate || '' }); }
        }
      } catch { /* skip the position */ }
    }
  }
  const enough = chanceGames.size >= CRITERIA.transferGames && chances >= CRITERIA.transferChances;
  let status: GameEvidence['status']; let text: string; const name = def.en.toLowerCase();
  const what = def.transfer === 'chance' ? 'opportunit' : 'danger';
  const sit = (n: number) => (def.transfer === 'chance' ? `${n} ${what}${n === 1 ? 'y' : 'ies'}` : `${n} position${n === 1 ? '' : 's'} with the danger on the board`);
  if (def.transfer === 'mistakes') { status = R.length >= 2 ? 'recurring' : R.length === 1 ? 'mixed' : 'none'; text = R.length ? `${R.length} related mistake${R.length === 1 ? '' : 's'} in ${recurringGames} of the ${games.length} games since training began. Positive opportunities cannot be measured for this skill, only the mistakes.` : `No related mistake in the ${games.length} games since training began. Whether the situation came up cannot be measured for this skill, so this is not proof of mastery.`; }
  else if (!chances) { status = R.length >= 2 ? 'recurring' : 'none'; text = `${games.length} game${games.length === 1 ? '' : 's'} analysed since training began, but the situation did not come up${R.length ? `; still, ${R.length} related mistake${R.length === 1 ? '' : 's'} appeared` : ''}. No situation means no evidence — not mastery.`; }
  else if (!enough) { status = missed >= 2 ? 'recurring' : taken > missed ? 'promising' : 'mixed'; text = `${sit(chances)} in ${chanceGames.size} game${chanceGames.size === 1 ? '' : 's'}: ${taken} handled well, ${missed} missed. Promising but unconfirmed: ${CRITERIA.transferGames} games with ${CRITERIA.transferChances}+ situations are needed.`; }
  else if (missed === 0 || (taken >= 2 && taken >= 3 * missed && recurringGames <= 1)) { status = 'applied'; text = `${sit(chances)} across ${chanceGames.size} games: ${taken} handled well, ${missed} missed. You are applying ${name} in real games.`; }
  else if (taken > missed) { status = 'mixed'; text = `${sit(chances)} across ${chanceGames.size} games: ${taken} handled well, ${missed} missed. Good in games too, with room for consistency.`; }
  else { status = 'recurring'; text = `${sit(chances)} across ${chanceGames.size} games: only ${taken} handled well, ${missed} missed. The skill is not transferring to your games yet.`; }
  return { ...base, status, chances, taken, missed, text };
}
/** evidence for every started skill, cached by the archive's shape so nothing is recomputed on every render */
export function evidenceFor(book: Book, archive: Arch[], recs: any[], now = Date.now()): { book: Book; ev: Record<SkillId, GameEvidence> } {
  const key = `${(archive || []).length}:${Math.max(0, ...(archive || []).map(a => a && a.at ? a.at : 0))}:${(recs || []).length}`;
  const cache = { ...(book.cache || {}) }; const ev: Record<SkillId, GameEvidence> = {}; let changed = false;
  for (const id of Object.keys(book.skills)) { const st = book.skills[id]; const def = SKILL_BY_ID[id]; if (!def || !st.firstAt) continue;
    const ck = `${id}|${st.firstAt}|${key}`; let e = cache[ck];
    if (!e) { e = transferEvidence(def, archive, recs, st.firstAt, now); Object.keys(cache).forEach(k => { if (k.startsWith(id + '|')) delete cache[k]; }); cache[ck] = e; changed = true; }
    ev[id] = e; }
  return { book: changed ? { ...book, cache } : book, ev };
}
/** new games came in: a mastered/ready skill whose mistake returned in a game analysed AFTER it became strong, or whose
    chances were mostly missed since then, goes back to revision (retention regression from real games) */
export function regressOnGames(book: Book, archive: Arch[], recs: any[], now = Date.now()): Book {
  let b = book; for (const id of Object.keys(book.skills)) { const st = book.skills[id]; const def = SKILL_BY_ID[id]; if (!def || def.transfer === 'none') continue;
    const A = assess(st, now, null); if (!['mastered', 'demonstrated', 'ready'].includes(A.status)) continue;
    const E = eligible(st.attempts); const strongAt = st.masteredAt || (E.filter(independent).slice(-CRITERIA.readyOk)[0] || { at: st.lastAt }).at;
    const e = transferEvidence(def, archive, recs, strongAt, now);
    const newRec = e.recurring >= 1; const newMiss = e.kind === 'chance' && e.missed >= 2 && e.taken <= e.missed;
    if (newRec || newMiss) b = { ...b, skills: { ...b.skills, [id]: markRevision(st, now, newRec ? 'The same mistake came back in a real game.' : 'Opportunities were missed in your recent games.') } }; }
  return b;
}

/* ======================== 6. the daily queue ======================== */
export type QueueItem = { id: string; kind: 'review' | 'forgotten' | 'weakness' | 'test' | 'mixed' | 'discover' | 'guided'; skill: SkillId; skills?: SkillId[]; stage: Stage; n: number; min: number; why: string; label: string; hints: boolean; hide?: boolean; priority: number };
export type Queue = { items: QueueItem[]; minutes: number; target: string; empty: boolean };
const WEIGHT = (r: any) => (r.label === 'blunder' ? 3 : r.label === 'mistake' ? 2 : 1);
/** the importance of each skill from the student's own games: weighted recurring mistakes, newest games counting more */
export function weaknessScores(recs: any[], log: LogLine[]): Record<SkillId, { score: number; games: number; n: number }> {
  const order = (Array.isArray(log) ? log : []).filter(l => l && l.gid).slice().sort((a, b) => a.at - b.at).map(l => l.gid); const N = order.length;
  const out: Record<string, { score: number; games: Set<string>; n: number }> = {};
  for (const r of dedupeRecs(recs).filter(serious)) { const idx = order.indexOf(r.gid); const recency = N ? 0.5 + 0.5 * ((idx < 0 ? 0 : idx + 1) / N) : 1;
    for (const id of skillsOfRec(r)) { const o = out[id] || (out[id] = { score: 0, games: new Set(), n: 0 }); o.score += WEIGHT(r) * recency; o.games.add(r.gid); o.n++; } }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { score: Math.round(v.score * 10) / 10, games: v.games.size, n: v.n }]));
}
export const MINUTES = { discover: 3, guided: 2.5, independent: 2, review: 2, mixed: 1.5, test: 2 };
/** what to practise today. headCoach = the Head Coach's priority area (its skills count double). Deterministic for a given input. */
export function buildQueue(book: Book, S: { recs: any[]; log: LogLine[]; archive?: Arch[]; ev?: Record<SkillId, GameEvidence>; headCoach?: Area | null; now?: number; clockGames?: number; budget?: number }): Queue {
  const now = S.now || Date.now(); const budget = S.budget || 18; const ev = S.ev || {}; const W = weaknessScores(S.recs, S.log);
  const A: Record<SkillId, Assessment> = {}; SKILLS.forEach(d => { A[d.id] = assess(book.skills[d.id], now, ev[d.id] || null); });
  const boost = (id: SkillId) => (S.headCoach && SKILL_BY_ID[id].cat && CATS[SKILL_BY_ID[id].cat].area === S.headCoach ? 2 : 1);
  const importance = (id: SkillId) => ((W[id] ? W[id].score : 0) + (ev[id] && ev[id].status === 'recurring' ? 2 : 0)) * boost(id);
  const items: QueueItem[] = []; const used = new Set<SkillId>(); let min = 0;
  const add = (it: QueueItem) => { if (used.has(it.skill) && it.kind !== 'mixed') return; if (min + it.min > budget + 2) return; items.push(it); used.add(it.skill); min += it.min; };
  /* a skill already practised today is not offered again (no forced repeats) unless its review is due */
  const today = (id: SkillId) => !!(book.skills[id] && book.skills[id].lastAt && dayOf(book.skills[id].lastAt) === dayOf(now));
  const usable = (id: SkillId) => { const d = SKILL_BY_ID[id]; return !(d.clock && (S.clockGames || 0) < 3) && !today(id); };
  /* 1. overdue reviews (most overdue and most important first; at most 4 a day) */
  const due = SKILLS.filter(d => !(d.clock && (S.clockGames || 0) < 3) && book.skills[d.id] && book.skills[d.id].due && book.skills[d.id].due <= now && A[d.id].status !== 'revision' && A[d.id].status !== 'not_started')
    .map(d => ({ id: d.id, p: Math.min(10, (now - book.skills[d.id].due) / DAY) + importance(d.id) })).sort((a, b) => b.p - a.p).slice(0, 4);
  due.forEach(x => add({ id: 'rv-' + x.id, kind: 'review', skill: x.id, stage: 'review', n: 2, min: 2 * MINUTES.review, why: `Spaced review: due ${Math.max(0, Math.floor((now - book.skills[x.id].due) / DAY))} day${Math.floor((now - book.skills[x.id].due) / DAY) === 1 ? '' : 's'} ago. New positions, no hints.`, label: `🔁 Review: ${SKILL_BY_ID[x.id].en}`, hints: false, priority: x.p }));
  /* 2. recently forgotten */
  SKILLS.filter(d => usable(d.id) && A[d.id].status === 'revision').sort((a, b) => importance(b.id) - importance(a.id)).slice(0, 2)
    .forEach(d => add({ id: 'fg-' + d.id, kind: 'forgotten', skill: d.id, stage: 'guided', n: 3, min: 3 * MINUTES.guided, why: `Let’s revisit this skill. ${book.skills[d.id].revisionWhy || 'A little more practice will help it stick.'}`, label: `🔁 Revisit: ${SKILL_BY_ID[d.id].en}`, hints: true, priority: 8 + importance(d.id) }));
  /* 3. important recurring weaknesses from real games */
  Object.keys(W).filter(id => SKILL_BY_ID[id] && usable(id) && W[id].games >= 2 && !['mastered', 'demonstrated'].includes(A[id].status)).sort((a, b) => importance(b) - importance(a)).slice(0, 2)
    .forEach(id => { const st = A[id].status; add({ id: 'wk-' + id, kind: st === 'not_started' ? 'discover' : 'weakness', skill: id, stage: st === 'not_started' ? 'discover' : st === 'learning' ? 'guided' : 'independent', n: st === 'not_started' ? 1 : 3, min: st === 'not_started' ? MINUTES.discover : 3 * (st === 'learning' ? MINUTES.guided : MINUTES.independent), why: `From your games: ${W[id].n} mistake${W[id].n === 1 ? '' : 's'} in ${W[id].games} games.${S.headCoach && boost(id) > 1 ? ' Your Head Coach’s focus this week.' : ''}`, label: `🎯 ${st === 'not_started' ? 'Discover' : 'Personal weakness'}: ${SKILL_BY_ID[id].en}`, hints: st === 'learning' || st === 'not_started', priority: 6 + importance(id) }); });
  /* 4. ready for independent testing */
  SKILLS.filter(d => usable(d.id) && (A[d.id].status === 'ready' || A[d.id].status === 'practising') && !used.has(d.id)).sort((a, b) => (A[b.id].status === 'ready' ? 1 : 0) - (A[a.id].status === 'ready' ? 1 : 0) || importance(b.id) - importance(a.id)).slice(0, 2)
    .forEach(d => add({ id: 'ts-' + d.id, kind: 'test', skill: d.id, stage: 'independent', n: 3, min: 3 * MINUTES.independent, why: A[d.id].status === 'ready' ? 'Ready for testing: new positions, no hints.' : 'Independent practice: new positions, no hints — the way mastery is counted.', label: `🧪 Independent test: ${SKILL_BY_ID[d.id].en}`, hints: false, priority: 4 + importance(d.id) }));
  /* 5. a mixed challenge from skills past the learning stage (the student must recognise the idea) */
  const mixable = SKILLS.filter(d => d.tasks.includes('shape') || d.tasks.includes('threat') || d.tasks.includes('safe')).filter(d => ['practising', 'ready', 'mastered', 'demonstrated'].includes(A[d.id].status)).map(d => d.id);
  if (mixable.length >= 2) add({ id: 'mx', kind: 'mixed', skill: 'mixed', skills: mixable.slice(0, 4), stage: 'mixed', n: Math.min(4, mixable.length + 1), min: Math.min(4, mixable.length + 1) * MINUTES.mixed, why: `Which idea is it? ${mixable.length} skills mixed together, no labels, no hints.`, label: '🎲 Mixed challenge', hints: false, hide: true, priority: 3 });
  /* 6. one new concept (most important first, then the taxonomy order) */
  const fresh = SKILLS.filter(d => usable(d.id) && A[d.id].status === 'not_started' && !used.has(d.id)).sort((a, b) => importance(b.id) - importance(a.id))[0];
  if (fresh && min + MINUTES.discover + 2 * MINUTES.guided <= budget + 2) add({ id: 'nw-' + fresh.id, kind: 'discover', skill: fresh.id, stage: 'discover', n: 1, min: MINUTES.discover + 2 * MINUTES.guided, why: 'A new concept: a short lesson, then two guided positions.', label: `✨ New: ${SKILL_BY_ID[fresh.id].en}`, hints: true, priority: 1 });
  /* fill a short day with guided practice of the most important started skill */
  if (min < 10) { const d = SKILLS.filter(x => usable(x.id) && ['learning', 'practising'].includes(A[x.id].status) && !used.has(x.id)).sort((a, b) => importance(b.id) - importance(a.id))[0]; if (d) add({ id: 'gd-' + d.id, kind: 'guided', skill: d.id, stage: 'guided', n: 3, min: 3 * MINUTES.guided, why: 'Guided practice with hints.', label: `📘 Practise: ${d.en}`, hints: true, priority: 2 }); }
  const top = items[0];
  const target = !items.length ? 'Nothing to practise yet: review a game, and the first concepts appear here.' : top.kind === 'review' ? `Today’s target: remember ${SKILL_BY_ID[top.skill].en.toLowerCase()} after ${book.skills[top.skill].interval} day${book.skills[top.skill].interval === 1 ? '' : 's'}.` : top.kind === 'forgotten' ? `Today’s target: get ${SKILL_BY_ID[top.skill].en.toLowerCase()} back.` : top.kind === 'weakness' || top.kind === 'discover' ? `Today’s target: ${SKILL_BY_ID[top.skill].en.toLowerCase()} — it costs you games.` : top.kind === 'test' ? `Today’s target: prove ${SKILL_BY_ID[top.skill].en.toLowerCase()} without hints.` : 'Today’s target: recognise the idea before you move.';
  return { items, minutes: Math.round(min), target, empty: !items.length };
}

/* ======================== 7. exercises ======================== */
export type Rnd = () => number;
/** deterministic randomness for tests (mulberry32) */
export function seeded(seed: number): Rnd { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const exId = (fen: string, kind: string) => kind + ':' + fenKey(fen);
/** curated concept positions (checked in the tests: every solution is legal, and the engine agrees or the move is listed) */
export const CONCEPT_EX: { skill: SkillId; fen: string; sol: string[]; title: string; hint: string }[] = [
  { skill: 'endgame.opposition', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', sol: ['e6d6', 'e6f6'], title: 'Keep the opposition', hint: 'Step diagonally forward: the pawn is protected and the black king is pushed away from its front.' },
  { skill: 'endgame.opposition', fen: '8/8/2k5/8/1K6/8/2P5/8 w - - 0 1', sol: ['b4c4'], title: 'Not the pawn first', hint: 'If the pawn runs now, the black king blocks it and it is a draw. Put your king in FRONT of the pawn first: Kc4 (checked with an exact endgame solver: the only winning move).' },
  { skill: 'endgame.king_activity', fen: '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1', sol: ['e3e4', 'e3d4', 'e3f4'], title: 'The king leads', hint: 'Bring the king forward in front of its pawn.' },
  { skill: 'endgame.promotion', fen: '8/8/8/8/8/8/k6P/7K w - - 0 1', sol: ['h2h4'], title: 'Count the squares', hint: 'The black king is too far away: run.' },
  { skill: 'endgame.promotion', fen: '8/8/8/8/k7/8/6P1/K7 w - - 0 1', sol: ['g2g4'], title: 'Outrun the king', hint: 'Draw the square of the pawn after the double step: the black king cannot get inside it. Run — g4 is the only winning move.' },
  { skill: 'endgame.mating_technique', fen: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', sol: ['a1a8'], title: 'Rook mate on the edge', hint: 'Your king already covers g7 and h7. Which rook check takes away the last square? (Rg8+ would just be taken.)' },
  { skill: 'endgame.mating_technique', fen: '6k1/8/5K2/8/8/8/8/3Q4 w - - 0 1', sol: ['d1d8'], title: 'Queen mate on the edge', hint: 'A queen check on the back rank, protected from the king.' },
  { skill: 'opening.principles', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: ['f1b5', 'f1c4', 'b1c3', 'd2d4'], title: 'Move 3 for White', hint: 'Develop a piece towards the centre, or fight for the centre with a pawn.' },
  { skill: 'opening.development', fen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: ['b1c3', 'f1c4', 'd2d4', 'f3e5'], title: 'Develop, do not attack yet', hint: 'Which move brings a new piece out?' },
  { skill: 'positional.piece_activity', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', sol: ['a1a7', 'a1a8'], title: 'The active rook', hint: 'A rook on the 7th rank, or a check: activity first.' },
  { skill: 'tactical.mate', fen: '6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1', sol: ['e1e8'], title: 'Queen to the back rank', hint: 'Which check cannot be answered? The king’s own pawns are in the way.' },
  { skill: 'tactical.mate', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: ['d1d8'], title: 'Rook to the back rank', hint: 'One rook check on the last rank — no escape square, no block.' },
  { skill: 'tactical.mate', fen: '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1', sol: ['d1d8'], title: 'Remove the guard', hint: 'Capture the only guard of the back rank; the recapture walks into mate.' },
  { skill: 'defence.exchanges', fen: '3q2k1/5ppp/8/8/8/8/5PPP/3Q1RK1 w - - 0 1', sol: ['d1d8'], title: 'Ahead in material: trade', hint: 'You are a rook up. Trade the queens and the extra rook decides the endgame.' },
  { skill: 'positional.worst_piece', fen: '4k3/8/8/8/8/8/8/RN2K3 w - - 0 1', sol: ['b1c3', 'b1d2'], title: 'The piece that does nothing', hint: 'The knight on b1 controls nothing. Give it a square.' },
  { skill: 'positional.weak_squares', fen: '4k3/8/2p1p3/3p4/8/1N6/8/4K3 w - - 0 1', sol: ['b3d4', 'b3c5'], title: 'Into the hole', hint: 'd4 can never be attacked by a black pawn again. A knight belongs there.' },
  { skill: 'calculation.candidate_moves', fen: '4k3/8/8/4b3/8/8/8/R3K3 w - - 0 1', sol: ['a1a7', 'a1a8'], title: 'Two candidates', hint: 'Compare: move the rook off the diagonal quietly, or move it WITH a threat (check or the 7th rank).' },
];
/** exercises for a skill: the student's own positions first (newest, not recently seen), then curated and built-in ones.
    stage decides hints; revision/test need positions the student has not solved before when any exist. */
export function exercisesFor(id: SkillId, n: number, S: { recs: any[]; book?: Book; rnd?: Rnd; now?: number; fresh?: boolean; stage?: Stage }): Task[] {
  const def = SKILL_BY_ID[id]; if (!def) return []; const rnd = S.rnd || Math.random; const now = S.now || Date.now(); const st = S.book && S.book.skills[id];
  const solved = new Set((st ? st.attempts : []).filter(a => a.ok).map(a => a.ex)); const recent = new Set((st ? st.attempts : []).filter(a => now - a.at < 3 * DAY).map(a => a.ex));
  const out: Task[] = []; const have = new Set<string>();
  const push = (t: Task | null) => { if (!t) return false; const k = exId(t.fen, t.kind); if (have.has(k) || recent.has(k) || (S.fresh && solved.has(k))) return false; have.add(k); out.push({ ...t, id: `${id}-${out.length}-${now.toString(36)}`, skillId: id } as any); return true; };
  const own = dedupeRecs(S.recs).filter(r => serious(r) && r.fen && skillsOfRec(r).includes(id));
  const mk = (kind: TaskKind, fen: string, o: any): Task | null => kind === 'threat' ? threatTask(fen, o) : kind === 'loose' ? looseTask(fen, o) : kind === 'reply' ? replyTask(fen, o) : kind === 'shape' ? null : moveTask(kind, fen, o);
  for (const r of own) { if (out.length >= n) break; const kind = def.tasks[0]; const o = { id: 'x', title: `From your game: ${r.gameDate || r.date || ''} · before ${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`, own: true, rec: r, bad: r.san, area: CATS[def.cat].area };
    if (kind === 'shape') { const sh = def.shapes[0]; const it = drillPool([r], sh, 1).find(x => x.own); if (it) push(shapeTask(it, { id: 'x' })); } else push(mk(kind, r.fen, o)); }
  if (def.shapes.length) { const pool: DrillItem[] = def.shapes.flatMap(sh => PUZZLES.filter(p => p.shape === sh).map(p => ({ ...p, own: false }))).sort(() => rnd() - 0.5); for (const it of pool) { if (out.length >= n) break; push(shapeTask(it, { id: 'x' })); } }
  for (const c of CONCEPT_EX.filter(c => c.skill === id)) { if (out.length >= n) break; const B = new Board(c.fen); const m = B.moves().find(x => uci(x) === c.sol[0]); push({ id: 'x', kind: 'best', area: CATS[def.cat].area, fen: c.fen, title: c.title, own: false, question: `${def.en}: find the right move.`, ja: def.ja, hints: [def.use, c.hint, m ? `The move is with your ${pieceName(B.b[m.from])} on ${sqName(m.from)}.` : c.hint], hintSquares: [[], [], m ? [m.from, m.to] : []], truth: [], sol: c.sol, choices: [], explain: `${m ? B.san(m) : c.sol[0]} — ${c.hint}`, bestSan: m ? B.san(m) : '', level: 1, exact: true }); }
  for (const kind of def.tasks) { if (out.length >= n) break; for (const b of BUILTIN.filter(b => b.kind === kind).sort(() => rnd() - 0.5)) { if (out.length >= n) break; push(mk(kind, b.fen, { id: 'x', title: b.title, own: false, area: b.area })); } }
  /* a last resort so a review is never empty: any puzzle of a related shape already solved */
  if (!out.length && def.shapes.length) for (const sh of def.shapes) for (const p of PUZZLES.filter(p => p.shape === sh)) { if (out.length >= n) break; const t = shapeTask({ ...p, own: false }, { id: 'x' }); const k = exId(t.fen, t.kind); if (!have.has(k)) { have.add(k); out.push({ ...t, id: `${id}-${out.length}-${now.toString(36)}`, skillId: id } as any); } }
  return out.slice(0, n);
}
/** the tasks of one queue item; mixed items interleave several skills (seeded order) */
export function tasksFor(it: QueueItem, S: { recs: any[]; book?: Book; rnd?: Rnd; now?: number }): Task[] {
  const rnd = S.rnd || Math.random;
  if (it.kind === 'mixed') { const per = (it.skills || []).map(id => exercisesFor(id, 2, { ...S, fresh: true, stage: 'mixed' })); const all = per.flat().sort(() => rnd() - 0.5); const seen = new Set<string>(); return all.filter(t => { const k = exId(t.fen, t.kind); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, it.n); }
  if (it.kind === 'discover') return exercisesFor(it.skill, 2, { ...S, stage: 'guided' });
  return exercisesFor(it.skill, it.n, { ...S, fresh: it.stage === 'review' || it.stage === 'independent', stage: it.stage });
}
/** turn finished session items into attempts and reviews, and update the book */
export function applyItems(book: Book, it: QueueItem, items: SessionItem[], at: number, o: { recurring?: (id: SkillId) => boolean } = {}): Book {
  let b = book; const byItem = (x: SessionItem) => (x as any).skillId || it.skill;
  for (const x of items) { const skill = byItem(x); if (!SKILL_BY_ID[skill]) continue; b = recordAttempt(b, { id: `${at.toString(36)}-${x.id}`, skill, ex: exId(x.fen, x.kind), at, stage: it.stage === 'discover' ? 'guided' : it.stage, ok: x.ok, hints: x.hints, tries: x.tries, ms: x.ms || 0, own: x.own }); if (it.stage === 'discover' && b.skills[skill] && !b.skills[skill].discoveredAt) b = { ...b, skills: { ...b.skills, [skill]: { ...b.skills[skill], discoveredAt: at } } }; }
  const touched = [...new Set(items.map(byItem).filter(s => SKILL_BY_ID[s]))];
  for (const skill of touched) {
    const st = b.skills[skill]; const mine = items.filter(x => byItem(x) === skill);
    const okN = mine.filter(x => x.ok).length; const maxH = Math.max(0, ...mine.map(x => x.hints)); const maxT = Math.max(1, ...mine.map(x => x.tries));
    const isReview = it.stage === 'review' || it.stage === 'independent' || it.stage === 'mixed' || it.stage === 'test';
    let next = st;
    if (isReview && mine.length) next = schedule(st, { at, ok: okN * 2 >= mine.length && okN > 0, hints: maxH, tries: maxT }, { hard: hardFor(st), declining: declining(st), recurring: o.recurring ? o.recurring(skill) : false });
    else if (!st.due || st.due < at) next = { ...st, due: at + DAY, interval: 1 }; /* guided work: come back tomorrow for the first independent try */
    if (next.revisionAt && isReview && okN === mine.length && mine.length && maxH === 0) next = { ...next, revisionAt: null, revisionWhy: '' };
    b = { ...b, skills: { ...b.skills, [skill]: next } };
    const A = assess(b.skills[skill], at, null); if ((A.status === 'mastered' || A.status === 'demonstrated') && !b.skills[skill].masteredAt) b = { ...b, skills: { ...b.skills, [skill]: { ...b.skills[skill], masteredAt: at } } };
  }
  return b;
}

/* ======================== 8. storage, overview, the Head Coach bridge ======================== */
type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void };
const isNum = (x: any) => typeof x === 'number' && Number.isFinite(x);
export function loadBook(store: Store, K: (k: string) => string): Book {
  let b: any = null; try { b = store.get(K(MASTERY_KEY), null); } catch { b = null; }
  if (!b || typeof b !== 'object' || !b.skills || typeof b.skills !== 'object') return emptyBook();
  const skills: Record<SkillId, SkillState> = {};
  for (const [id, s] of Object.entries<any>(b.skills)) { if (!SKILL_BY_ID[id] || !s || typeof s !== 'object') continue;
    const attempts = Array.isArray(s.attempts) ? s.attempts.filter((a: any) => a && typeof a.ex === 'string' && isNum(a.at) && typeof a.ok === 'boolean') : [];
    const reviews = Array.isArray(s.reviews) ? s.reviews.filter((r: any) => r && isNum(r.at) && typeof r.ok === 'boolean') : [];
    skills[id] = { ...emptyState(id), ...s, id, attempts, reviews, step: isNum(s.step) ? s.step : 0, due: isNum(s.due) ? s.due : 0, interval: isNum(s.interval) ? s.interval : 0, lapses: isNum(s.lapses) ? s.lapses : 0, firstAt: isNum(s.firstAt) ? s.firstAt : (attempts[0] ? attempts[0].at : 0), lastAt: isNum(s.lastAt) ? s.lastAt : 0 }; }
  return { v: MASTERY_V, skills, cache: b.cache && typeof b.cache === 'object' ? b.cache : {} };
}
export function saveBook(store: Store, K: (k: string) => string, b: Book): boolean { return safeSet(store, K(MASTERY_KEY), b, (v: any) => ({ ...v, cache: {}, skills: Object.fromEntries(Object.entries(v.skills).map(([k, s]: any) => [k, { ...s, attempts: s.attempts.slice(-30) }])) })).ok; }
export type Overview = { counts: Record<Status, number>; due: number; assessed: Record<SkillId, Assessment>; mastered: SkillId[]; revisit: SkillId[]; timeline: { week: string; attempts: number; independent: number; skills: number }[] };
export function overview(book: Book, ev: Record<SkillId, GameEvidence>, now = Date.now()): Overview {
  const counts: Record<Status, number> = { not_started: 0, learning: 0, practising: 0, ready: 0, mastered: 0, demonstrated: 0, revision: 0 }; const assessed: Record<SkillId, Assessment> = {}; let due = 0;
  SKILLS.forEach(d => { const A = assess(book.skills[d.id], now, ev[d.id] || null); assessed[d.id] = A; counts[A.status]++; if (book.skills[d.id] && book.skills[d.id].due && book.skills[d.id].due <= now && A.status !== 'not_started') due++; });
  const mastered = SKILLS.filter(d => ['mastered', 'demonstrated'].includes(assessed[d.id].status)).map(d => d.id);
  const revisit = SKILLS.filter(d => assessed[d.id].status === 'revision').map(d => d.id);
  const byWeek: Record<string, { attempts: number; independent: number; skills: Set<string> }> = {};
  Object.values(book.skills).forEach(s => s.attempts.forEach(a => { const w = new Date(a.at); const key = `${w.getFullYear()}-W${String(Math.ceil(((w.getTime() - new Date(w.getFullYear(), 0, 1).getTime()) / DAY + 1) / 7)).padStart(2, '0')}`; const o = byWeek[key] || (byWeek[key] = { attempts: 0, independent: 0, skills: new Set() }); o.attempts++; if (independent(a)) o.independent++; o.skills.add(a.skill); }));
  const timeline = Object.keys(byWeek).sort().slice(-12).map(k => ({ week: k, attempts: byWeek[k].attempts, independent: byWeek[k].independent, skills: byWeek[k].skills.size }));
  return { counts, due, assessed, mastered, revisit, timeline };
}
/** what the Head Coach reads: per area, the mastery picture of its skills */
export function masteryForArea(book: Book, ev: Record<SkillId, GameEvidence>, area: Area, now = Date.now()): { skills: { id: SkillId; en: string; status: Status; transfer: GameEvidence['status'] | 'unavailable' }[]; due: number; text: string } {
  const list = SKILLS.filter(d => CATS[d.cat].area === area).map(d => { const A = assess(book.skills[d.id], now, ev[d.id] || null); return { id: d.id, en: d.en, status: A.status, transfer: ev[d.id] ? ev[d.id].status : 'unavailable' as const }; });
  const due = list.filter(x => book.skills[x.id] && book.skills[x.id].due && book.skills[x.id].due <= now && x.status !== 'not_started').length;
  const started = list.filter(x => x.status !== 'not_started'); const m = list.filter(x => x.status === 'mastered' || x.status === 'demonstrated');
  const text = !started.length ? 'No Mastery skill started in this area yet.' : `${started.length} of ${list.length} skills started · ${m.length} mastered${due ? ` · ${due} due for review` : ''}${list.some(x => x.status === 'revision') ? ' · one needs revision' : ''}.`;
  return { skills: list, due, text };
}
export { fenKey, other, colorOf, confOf, KINDS, SHAPES };
