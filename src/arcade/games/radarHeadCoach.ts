// @ts-nocheck -- checked by radarHeadCoach.test.ts; strict index-signature style skipped like the other game files
/* ♟️ Blunder Radar — THE PERSONAL HEAD COACH (Nov 2026). Pure functions, no React, no browser storage access of its own.
   The coach's intelligence comes from the data the other modules already keep: mistake records (K('mistakes')), the game log
   (K('glog')), the archive (K('archive')), the Fix-my-blunders deck and the coach's own training log. Nothing here invents
   a rating or guesses what a student felt.
   1. radarPrefix      : WHOSE data. Teacher → radar.t. · signed-in student seat → radar.s.<seat>. · legacy shared device → radar.
   2. buildProfile     : nine skill areas, each with a status (strong / developing / needs attention / not enough evidence),
                         the evidence behind it, a trend, a confidence and the next thing to work on. Never from one mistake:
                         a weakness needs the same kind of mistake in two or more games.
   3. pickPriority     : the single biggest improvement opportunity, with the numbers and example positions behind it, and an
                         honest certainty (confirmed tactical errors · likely · uncertain judgements).
   4. buildProgramme   : five training days (15–20 min each) that depend on that priority and on the student's mastery level.
   5. buildSession     : today's interactive lesson: real positions (the student's own mistakes first, then checked built-in
                         positions), each with three progressive hints and a solution.
   6. updateSkill      : mastery (new → learning → improving → ready for testing → mastered, or needs revision) from repeated
                         independent success, retention over time and, when there are games, evidence in real games. Spaced
                         repetition intervals 1 · 2 · 4 · 7 · 14 · 30 days.
   7. weeklyReview     : after the week, did the mistakes of that kind really drop in the games played since?
   8. storage helpers  : validated loading (a corrupted record never breaks the screen), legacy-data claim, backup keys. */
import { Board, uci, sqName, pieceName, other, colorOf, type Move } from './chess';
import { cctl, reviewMove, bestFor } from './coach';
import { weaknesses } from './radarThink';
import { SHAPES, type Shape } from './dangerMap';
import { PUZZLES, DRILL_SHAPES, drillPool, drillOk, topShape, type DrillItem } from './radarTrain';
import { threatExercise, gradeTaps } from './radarSkills';
import { kindOf, confOf, serious, gameOrder, exportBackup, planImport, applyImport, safeSet, KINDS, type Kind, type LogLine } from './radarMemory';
import { seatOfEmail, studentId, seatLabel } from '../lib/studentId';

const DAY = 86400000;
export const COACH_KEYS = ['coach.prog', 'coach.skills', 'coach.log', 'coach.legacy'];

/* ======================== 1. whose data ======================== */
/** The storage prefix of the current chess profile.
    - the teacher's own games: 'radar.t.' (only in teacher mode)
    - a student signed in by seat (g7-1-12@class.invalid): 'radar.s.g7-1-12.' — the seat never changes, the nickname is not used
    - a teacher previewing the student screens, or nobody signed in: the legacy shared 'radar.' (old behaviour, nothing moves) */
export function radarPrefix(o: { teacherMode?: boolean; teacher?: boolean; email?: string }): string {
  if (o.teacherMode) return 'radar.t.';
  if (o.teacher) return 'radar.'; /* a teacher is never treated as an individual student */
  const seat = seatOfEmail(o.email || ''); if (!seat) return 'radar.';
  /* the seat id is the sign-in name itself (g7-1-12, or sakura-g7-1-12). It is rebuilt without studentId() so a
     student of a school that was later removed from data/schools.ts still reaches the same history. */
  let id = ''; try { id = studentId(seat); } catch { id = String(o.email).toLowerCase().split('@')[0]; }
  return `radar.s.${id}.`;
}
/** who the profile belongs to, for the screen (never the e-mail-shaped sign-in name) */
export function profileOwner(o: { teacherMode?: boolean; teacher?: boolean; email?: string }): { kind: 'teacher' | 'student' | 'shared'; label: string } {
  if (o.teacherMode) return { kind: 'teacher', label: 'your own games (teacher)' };
  const seat = !o.teacher ? seatOfEmail(o.email || '') : null;
  return seat ? { kind: 'student', label: seatLabel(seat) } : { kind: 'shared', label: 'everyone on this device' };
}

/* ======================== 2. the skill profile ======================== */
export type Area = 'tactics' | 'threats' | 'safety' | 'calc' | 'positional' | 'opening' | 'king' | 'endgame' | 'time';
export type Status = 'strong' | 'developing' | 'attention' | 'unknown';
export type Trend = 'improving' | 'steady' | 'worse' | null;
export type Confidence = 'high' | 'medium' | 'low' | 'none';
type AreaInfo = { icon: string; en: string; ja: string; short: string; kinds: Kind[]; rank: number; judgement: boolean; shapes: Shape[]; next: Record<'attention' | 'developing' | 'strong' | 'unknown', string>; looks: string; drill: 'deck' | 'itd' | 'lab' | 'drill' | 'openings' | 'spar' };
export const AREAS: Record<Area, AreaInfo> = {
  threats: { icon: '👁️', en: 'Recognising opponent threats', ja: '相手のねらいに気づく', short: 'threat recognition', kinds: ['threats'], rank: 0, judgement: false, shapes: [], drill: 'itd', looks: 'In your next games, almost every move answers the question “What does my opponent want?” first.',
    next: { attention: 'Before EVERY move: name their threat out loud, then choose your move.', developing: 'Keep asking “What does their last move want?” — make it automatic.', strong: 'You see their threats. Next: see their threats two moves ahead (after your move).', unknown: 'Play and review a few games so the coach can see how you handle their threats.' } },
  safety: { icon: '🟡', en: 'Piece safety', ja: '駒の安全', short: 'piece safety', kinds: ['hanging'], rank: 1, judgement: false, shapes: ['loose'], drill: 'deck', looks: 'Fewer pieces left without a defender: the coach counts loose-piece mistakes per game.',
    next: { attention: 'After your move, check: is every piece of mine defended or out of reach?', developing: 'Count attackers and defenders on the square you move to.', strong: 'Your pieces stay safe. Next: use the SAME check on their loose pieces to win material.', unknown: 'A few reviewed games will show whether your pieces stay protected.' } },
  tactics: { icon: '🍴', en: 'Tactical awareness', ja: '戦術の目', short: 'tactical pattern recognition', kinds: ['blind'], rank: 2, judgement: false, shapes: ['double', 'hidden', 'lined', 'stuck'], drill: 'drill', looks: 'The same shape (fork, pin, discovered attack) stops catching you: fewer tactic mistakes, and more of your own tactics found.',
    next: { attention: 'Learn ONE shape at a time: forks first, then pins and lines.', developing: 'Scan for forks and lines on every move, for BOTH sides.', strong: 'Tactics are a strength. Next: look for your OWN tactics before every move.', unknown: 'A few games will show which tactical shapes you see and which you miss.' } },
  calc: { icon: '🧮', en: 'Calculation and candidate moves', ja: '読みと候補手', short: 'calculation', kinds: ['miscalc', 'candidates'], rank: 3, judgement: false, shapes: [], drill: 'lab', looks: 'Your forcing moves work out: fewer captures and checks that lose material after the reply.',
    next: { attention: 'A forcing move is finished only when you have seen their best reply.', developing: 'Find two candidates, check their reply to each, then choose.', strong: 'Your calculation holds. Next: calculate one move deeper on critical moves.', unknown: 'Review a few games to see how your calculated lines work out.' } },
  king: { icon: '👑', en: 'King safety', ja: 'キングの安全', short: 'king safety', kinds: ['king'], rank: 4, judgement: false, shapes: ['backdoor'], drill: 'drill', looks: 'No more opened lines to your own king and no back-rank surprises.',
    next: { attention: 'Castle early and keep the pawns in front of your king.', developing: 'Count attackers near your king before you open lines.', strong: 'Your king stays safe. Next: attack THEIR king with the same ideas.', unknown: 'More games will show whether your king stays safe.' } },
  opening: { icon: '📖', en: 'Opening understanding', ja: 'オープニング', short: 'opening principles', kinds: ['opening', 'premature'], rank: 5, judgement: true, shapes: [], drill: 'openings', looks: 'Fewer early slips: your first 10 moves follow centre, development, castling.',
    next: { attention: 'Learn the first 6–8 moves of ONE opening per colour, with the reason for each.', developing: 'Centre, develop, castle — then plan.', strong: 'Your openings are solid. Next: learn the typical middlegame plan of your opening.', unknown: 'Review a few games to see how your openings go.' } },
  positional: { icon: '🧭', en: 'Positional understanding', ja: '形勢判断', short: 'positional plans', kinds: ['positional', 'passive', 'exchange'], rank: 7, judgement: true, shapes: [], drill: 'lab', looks: 'This is a judgement area: the coach only says “better” when tactics are clean AND the engine’s preferences drop.',
    next: { attention: 'Improve your worst piece. Trade only when it helps you.', developing: 'Ask “Which of my pieces does the least?” and improve it.', strong: 'Good judgement. Next: plans against a weak square.', unknown: 'Positional judgement needs many games and a strong engine; the coach stays careful here.' } },
  endgame: { icon: '🏁', en: 'Endgame technique', ja: '終盤の技術', short: 'endgame technique', kinds: ['endgame'], rank: 6, judgement: true, shapes: [], drill: 'spar', looks: 'Your king joins the fight and passed pawns get pushed: fewer endgame mistakes.',
    next: { attention: 'In the endgame, the king is a fighting piece — bring it to the centre.', developing: 'Push passed pawns; rook behind them.', strong: 'Endgames are fine. Next: king-and-pawn opposition.', unknown: 'Endgames need games that reach them; nothing to judge yet.' } },
  time: { icon: '⏱️', en: 'Time management', ja: '時間の使い方', short: 'time management', kinds: [], rank: 8, judgement: false, shapes: [], drill: 'spar', looks: 'Fewer mistakes with the clock low, and fewer instant moves in critical moments.',
    next: { attention: 'Play the opening faster and spend your time on the critical moments.', developing: 'Save time early; with little time, play simple safe moves.', strong: 'Your clock use is fine.', unknown: 'Only games with clock data can say anything about time: nothing is claimed without it.' } },
};
export const AREA_LIST = Object.keys(AREAS) as Area[];
const KIND_AREA: Record<string, Area> = {}; AREA_LIST.forEach(a => AREAS[a].kinds.forEach(k => { KIND_AREA[k] = a; }));
/** the skill area of one mistake record. Time counts only with real clock data. */
export function areaOf(r: any): Area {
  if (r.timeTrouble && r.hasClock) return 'time';
  return KIND_AREA[kindOf(r)] || 'positional';
}
export type Evidence = { id: string; gid: string; ply: number; fen: string; san: string; moveNo: number; color: 'w' | 'b'; label: string; date: string; best: string; conf: string; text: string };
export type Assessment = {
  area: Area; status: Status; statusText: string; n: number; games: number; gamesTotal: number; weight: number;
  trend: Trend; trendText: string; conf: Confidence; confText: string; evidence: Evidence[]; next: string;
  clear: number; judged: number; mastery: SkillRec | null; transfer: boolean; transferText: string; since: number;
};
export type Profile = { games: number; areas: Assessment[]; byArea: Record<Area, Assessment>; engines: string[]; clockGames: number; order: string[]; latest: string };
export const STATUS_INFO: Record<Status, { icon: string; en: string; ja: string; cls: string }> = {
  strong: { icon: '💪', en: 'Strong', ja: '得意', cls: 'strong' }, developing: { icon: '🌱', en: 'Developing', ja: '成長中', cls: 'dev' },
  attention: { icon: '🎯', en: 'Needs attention', ja: '要注意', cls: 'attn' }, unknown: { icon: '❔', en: 'Not enough evidence yet', ja: 'まだ分からない', cls: 'unk' },
};
const W = (r: any) => (r.label === 'blunder' ? 3 : r.label === 'mistake' ? 2 : 1);
const fenKey = (fen: string) => String(fen || '').split(' ').slice(0, 4).join(' ');
/** one record per id, and never the same position twice (a game analysed twice must not count double) */
export function dedupeRecs(recs: any[]): any[] {
  const seen = new Set<string>(); const out: any[] = [];
  for (const r of Array.isArray(recs) ? recs : []) { if (!r || !r.id) continue; const k = r.id + '|' + fenKey(r.fen || ''); if (seen.has(k)) continue; seen.add(k); out.push(r); }
  return out;
}
const ev = (r: any): Evidence => ({ id: r.id, gid: r.gid, ply: r.ply, fen: r.fen || '', san: r.san, moveNo: r.moveNo, color: r.color, label: r.label, date: r.gameDate || r.date || '', best: r.bestSan || '', conf: confOf(r), text: r.hev || r.lesson || '' });
/** the skill profile. recs = mistake records, log = game log lines, archive = compact analysed games (optional), skills = mastery book */
export function buildProfile(S: { recs: any[]; log?: LogLine[]; archive?: any[]; skills?: SkillBook | null; coachLog?: Session[] }): Profile {
  const recs = dedupeRecs(S.recs).filter(serious); const log = Array.isArray(S.log) ? S.log.filter(l => l && l.gid) : [];
  const order = gameOrder(log, recs); const N = order.length; const idx = new Map(order.map((g, i) => [g, i]));
  const arch = Array.isArray(S.archive) ? S.archive : [];
  const clockGames = new Set([...arch.filter(a => a && a.clk && a.clk.some((x: any) => x !== null)).map(a => a.id), ...recs.filter(r => r.hasClock).map(r => r.gid)]).size;
  const engines = [...new Set([...arch.map(a => a && a.eng), ...recs.map(r => r.src)].filter(Boolean))];
  const half = Math.floor(N / 2);
  const areas = AREA_LIST.map(area => {
    const L = recs.filter(r => areaOf(r) === area); const gset = new Set(L.map(r => r.gid)); const games = gset.size; const n = L.length;
    const lastIdx = Math.max(-1, ...L.map(r => idx.get(r.gid) ?? -1)); const since = lastIdx < 0 ? N : N - 1 - lastIdx;
    const weight = L.reduce((a, r) => a + W(r), 0); const clear = L.filter(r => confOf(r) === 'clear').length; const judged = L.filter(r => confOf(r) === 'possible').length;
    const info = AREAS[area]; const skill = S.skills && S.skills[area] ? S.skills[area] : null;
    let status: Status = 'unknown'; let statusText = '';
    if (area === 'time' && clockGames < 3) { status = 'unknown'; statusText = clockGames ? `Only ${clockGames} game${clockGames === 1 ? ' has' : 's have'} clock data (3 needed).` : 'No clock data in your games, so nothing is claimed about time.'; }
    else if (N === 0) statusText = 'No analysed games yet.';
    else if (N < 3) statusText = `Only ${N} analysed game${N === 1 ? '' : 's'}: ${n ? `${n} case${n === 1 ? '' : 's'} seen, but one game is not a pattern.` : 'nothing seen yet.'} After 3 games the coach can judge.`;
    else if (games >= 2 && (games / N >= 0.34 || n >= 4)) { status = 'attention'; statusText = `${n} case${n === 1 ? '' : 's'} in ${games} of your ${N} games.`; }
    else if (games === 0 && N >= 5) { status = 'strong'; statusText = `No serious mistake of this kind in ${N} games.`; }
    else if (games <= 1 && N >= 10) { status = 'strong'; statusText = `Only ${n} case in ${N} games.`; }
    else { status = 'developing'; statusText = games ? `${n} case${n === 1 ? '' : 's'} in ${games} game${games === 1 ? '' : 's'} of ${N} — not a pattern yet.` : `Nothing seen in ${N} games; a few more games will confirm it.`; }
    /* trend: older half vs newer half of the analysed games */
    let trend: Trend = null; let trendText = N < 6 ? 'A trend needs 6 analysed games.' : '';
    if (N >= 6) {
      const gi = [...gset].map(g => idx.get(g)).filter(x => x !== undefined) as number[]; const old = gi.filter(i => i < half).length, recent = gi.filter(i => i >= half).length;
      if (old >= 2 && recent * 2 <= old) { trend = 'improving'; trendText = `Fewer: ${old} of your older ${half} games, ${recent} of the newer ${N - half}.`; }
      else if (recent >= 2 && old * 2 <= recent) { trend = 'worse'; trendText = `More often lately: ${old} of your older ${half} games, ${recent} of the newer ${N - half}.`; }
      else { trend = 'steady'; trendText = games ? `About the same: ${old} older, ${recent} newer games.` : 'Steady: none seen.'; }
    }
    /* confidence from the amount and the clarity of the evidence */
    let conf: Confidence = N === 0 ? 'none' : N < 3 ? 'low' : 'medium';
    if (N >= 8 && (status === 'strong' || (n >= 3 && clear * 2 >= n))) conf = 'high';
    if (n && clear === 0 && L.every(r => confOf(r) === 'possible')) conf = conf === 'high' ? 'medium' : 'low';
    if (info.judgement && conf === 'high') conf = 'medium';
    if (area === 'time' && status === 'unknown') conf = 'none';
    const confText = conf === 'high' ? `high: ${N} games, ${clear ? clear + ' clear tactical errors' : 'consistent'}` : conf === 'medium' ? `medium: ${N} games${info.judgement ? ', judgements by the engine' : ''}` : conf === 'low' ? 'low: too little or too uncertain evidence' : 'none';
    /* examples: worst first, one per position */
    const seen = new Set<string>(); const evidence: Evidence[] = [];
    for (const r of L.slice().sort((a, b) => W(b) - W(a))) { const k = fenKey(r.fen || r.id); if (seen.has(k)) continue; seen.add(k); evidence.push(ev(r)); if (evidence.length >= 4) break; }
    /* training transfer: solved in training, still happening in games analysed since training began */
    const sessions = (S.coachLog || []).filter(s => s && s.area === area); const trainedAt = sessions.length ? Math.min(...sessions.map(s => s.at)) : 0;
    const trainRate = sessions.length ? sessions.reduce((a, s) => a + s.correct, 0) / Math.max(1, sessions.reduce((a, s) => a + s.n, 0)) : 0;
    const gamesSince = trainedAt ? log.filter(l => l.at >= trainedAt).map(l => l.gid) : []; const badSince = new Set(L.filter(r => gamesSince.includes(r.gid)).map(r => r.gid)).size;
    const transfer = sessions.length >= 2 && trainRate >= 0.7 && gamesSince.length >= 2 && badSince >= 2;
    const transferText = transfer ? `In training you get ${Math.round(trainRate * 100)}% right, but the same mistake still appeared in ${badSince} of the ${gamesSince.length} games since. The knowledge is there; the HABIT in games is missing — use the CCT-L checklist on every move.` : '';
    return { area, status, statusText, n, games, gamesTotal: N, weight, trend, trendText, conf, confText, evidence, next: info.next[status], clear, judged, mastery: skill, transfer, transferText, since };
  });
  const byArea = Object.fromEntries(areas.map(a => [a.area, a])) as Record<Area, Assessment>;
  return { games: N, areas, byArea, engines, clockGames, order, latest: order[N - 1] || '' };
}

/* ======================== 3. the biggest improvement opportunity ======================== */
export type Certainty = 'confirmed' | 'likely' | 'uncertain';
export type Priority = { kind: 'insufficient' | 'none' | 'focus'; area: Area | null; A: Assessment | null; headline: string; message: string; ja: string; why: string; looks: string; certainty: Certainty; certaintyText: string; games: number; n: number; evidence: Evidence[]; runnerUp: Area | null };
const CERT: Record<Certainty, string> = { confirmed: 'confirmed: mostly clear tactical errors (material or mate was lost by force)', likely: 'likely: the engine’s lines support it, not every case is a proof', uncertain: 'uncertain: judgements by the engine, not proven errors — treated with care' };
export function pickPriority(P: Profile): Priority {
  const none = (kind: 'insufficient' | 'none', headline: string, message: string, ja: string): Priority => ({ kind, area: null, A: null, headline, message, ja, why: '', looks: '', certainty: 'uncertain', certaintyText: '', games: P.games, n: 0, evidence: [], runnerUp: null });
  if (P.games === 0) return none('insufficient', 'No games yet', 'I have not seen you play yet, so I will not pretend to know your chess. Review one of your games (📥) or play a sparring game, and I will start building your profile. Until then, here is a short diagnostic session so we can begin.', 'まだ対局を見ていないので、プロフィールは作れません。まずゲームをふりかえろう。');
  if (P.games < 3) return none('insufficient', `Only ${P.games} analysed game${P.games === 1 ? '' : 's'}`, `I have seen ${P.games === 1 ? 'one game' : 'two games'}. One mistake is not a pattern, and I will not diagnose a weakness from it. ${P.areas.filter(a => a.n).length ? 'I noticed ' + P.areas.filter(a => a.n).map(a => `${a.n} “${AREAS[a.area].short}” case${a.n === 1 ? '' : 's'}`).join(', ') + ', and I will watch for them. ' : ''}Review ${3 - P.games} more game${3 - P.games === 1 ? '' : 's'} and I can tell you what really repeats. Meanwhile: a diagnostic session.`, `まだ${P.games}局だけ。あと${3 - P.games}局ふりかえると、くり返すミスが分かります。`);
  const cand = P.areas.filter(a => (a.status === 'attention' || (a.status === 'developing' && a.games >= 2)) && !(a.trend === 'improving' && a.since >= 6));
  const confMul = (a: Assessment) => (a.clear * 2 >= a.n && a.n ? 1 : a.judged === a.n ? 0.45 : 0.75);
  const score = (a: Assessment) => a.weight * confMul(a) * (1 - AREAS[a.area].rank * 0.03) * (a.transfer ? 1.1 : 1);
  const ranked = cand.slice().sort((a, b) => score(b) - score(a) || AREAS[a.area].rank - AREAS[b.area].rank);
  const top = ranked[0];
  if (!top) { const imp = P.areas.filter(a => a.trend === 'improving' && a.games >= 2); return { ...none('none', 'No repeating weakness', `In your ${P.games} analysed games no mistake type repeats across games — that is a good sign. ${imp.length ? `Real progress: ${imp.map(a => AREAS[a.area].short).join(', ')} happen${imp.length === 1 ? 's' : ''} less than before. ` : ''}We keep the radar sharp with mixed training, and I check every new game you review.`, '同じミスのくり返しはありません。いい調子！'), evidence: [] }; }
  const A = top; const info = AREAS[A.area]; const cert: Certainty = A.n && A.clear * 2 >= A.n ? 'confirmed' : A.judged === A.n ? 'uncertain' : 'likely';
  const K2 = KINDS[info.kinds[0]];
  const nth = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][A.games] || String(A.games);
  const because: Record<Area, string> = {
    threats: 'you made a move without checking what your opponent was threatening', safety: 'you left a piece without protection and it was taken', tactics: 'a fork, pin or hidden line was on the board and your move allowed it', calc: 'you played a forcing move and the reply was stronger than you expected', king: 'your move opened lines to your own king', opening: 'you left the opening plan early and the position got worse', positional: 'the engine preferred another plan (a judgement, not a forced loss)', endgame: 'an endgame move let the result slip', time: 'the mistake came with very little time on the clock',
  };
  const notOpening = A.area !== 'opening' ? ' I do not want you to memorise another opening this week.' : '';
  const message = `I have reviewed your last ${P.games} games. In ${nth} different game${A.games === 1 ? '' : 's'}, ${because[A.area]} (${A.n} case${A.n === 1 ? '' : 's'}). ${A.games >= 3 ? 'This is a pattern, not bad luck.' : 'Twice is a warning; a third time would make it a pattern.'}${A.trend === 'improving' ? ' It is already happening less than before — we finish the job.' : A.trend === 'worse' ? ' It has become more frequent in your newer games.' : ''}${notOpening} This week we improve your ${info.short}.${A.transfer ? ' ' + A.transferText : ''}`;
  const why = `${info.short} first because it costs you the most (${A.weight} points of weight across ${A.games} games${ranked[1] ? `, against ${ranked[1].weight} for ${AREAS[ranked[1].area].short}` : ''}). ${cert === 'confirmed' ? 'These are confirmed tactical errors, not engine taste.' : cert === 'likely' ? 'Most cases are supported by the engine’s line.' : 'These are engine judgements; I keep the claim small.'} Rule to remember: ${K2 ? K2.rule : info.next.attention}`;
  return { kind: 'focus', area: A.area, A, headline: `Your biggest challenge: ${info.en}`, message, ja: `いちばんの課題：${info.ja}。${A.games}局で${A.n}回くり返しています。今週はここを練習しよう。`, why, looks: info.looks, certainty: cert, certaintyText: CERT[cert], games: A.games, n: A.n, evidence: A.evidence, runnerUp: ranked[1] ? ranked[1].area : null };
}

/* ======================== 6. mastery and spaced repetition ======================== */
export type Mastery = 'new' | 'learning' | 'improving' | 'ready' | 'mastered' | 'revision';
export const MASTERY_INFO: Record<Mastery, { icon: string; en: string; ja: string }> = {
  new: { icon: '🆕', en: 'New skill', ja: '新しいスキル' }, learning: { icon: '📘', en: 'Learning', ja: '学習中' }, improving: { icon: '📈', en: 'Improving', ja: '上達中' },
  ready: { icon: '🧪', en: 'Ready for testing', ja: 'テスト準備OK' }, mastered: { icon: '🏆', en: 'Mastered', ja: 'マスター' }, revision: { icon: '🔁', en: 'Needs revision', ja: '復習が必要' },
};
export type SessionSummary = { at: number; n: number; correct: number; independent: number; hints: number; ms: number };
export type SkillRec = { area: Area; status: Mastery; level: 1 | 2 | 3; sessions: SessionSummary[]; attempts: number; correct: number; independent: number; hints: number; passes: number; lastAt: number; due: number; interval: number; readyAt: number | null; masteredAt: number | null; retention: number };
export type SkillBook = Partial<Record<Area, SkillRec>>;
export const INTERVALS = [1, 2, 4, 7, 14, 30];
export const emptySkill = (area: Area): SkillRec => ({ area, status: 'new', level: 1, sessions: [], attempts: 0, correct: 0, independent: 0, hints: 0, passes: 0, lastAt: 0, due: 0, interval: 0, readyAt: null, masteredAt: null, retention: 0 });
const rate = (s: SessionSummary) => (s.n ? s.correct / s.n : 0);
const indep = (s: SessionSummary) => (s.n ? s.independent / s.n : 0);
export const passed = (s: SessionSummary) => s.n >= 3 && rate(s) >= 0.7;
/** evidence from real games analysed after `since`: how many games, and in how many of them this area's mistake appeared */
export function gameEvidence(area: Area, recs: any[], log: LogLine[], since: number): { games: number; bad: number } {
  const gids = (Array.isArray(log) ? log : []).filter(l => l && l.gid && l.at >= since).map(l => l.gid);
  const bad = new Set(dedupeRecs(recs).filter(r => serious(r) && areaOf(r) === area && gids.includes(r.gid)).map(r => r.gid)).size;
  return { games: gids.length, bad };
}
/** update one skill after a session. games = real-game evidence since the skill became ready (optional) */
export function updateSkill(prev: SkillRec | undefined | null, area: Area, s: SessionSummary, games: { games: number; bad: number } = { games: 0, bad: 0 }): SkillRec {
  const o: SkillRec = { ...emptySkill(area), ...(prev && prev.area === area ? prev : {}) };
  const sessions = [...(o.sessions || []), s].slice(-12); const pass = passed(s);
  const passes = pass ? (o.passes || 0) + 1 : 0;
  const wasHigh = o.status === 'ready' || o.status === 'mastered';
  const last2 = sessions.slice(-2), last3 = sessions.slice(-3);
  let status: Mastery = o.status === 'new' ? 'learning' : o.status; let readyAt = o.readyAt; let masteredAt = o.masteredAt; let retention = o.retention || 0;
  if (!pass) { status = wasHigh || o.status === 'revision' ? 'revision' : 'learning'; if (wasHigh) { readyAt = null; retention = 0; } }
  else if (wasHigh) {
    const gap = sessions.length >= 2 ? s.at - sessions[sessions.length - 2].at : 0;
    if (games.games >= 1 && games.bad >= 1) { status = 'revision'; readyAt = null; retention = 0; }
    else if (o.status === 'mastered') status = 'mastered';
    else { if (gap >= 5 * DAY && indep(s) >= 0.8) retention += 1;
      const gameOk = games.games >= 3 ? games.bad === 0 : retention >= 2;
      if (retention >= 1 && gameOk) { status = 'mastered'; masteredAt = s.at; } else status = 'ready'; }
  } else if (sessions.length >= 3 && last3.every(passed) && last2.every(x => indep(x) >= 0.75) && s.at - last3[0].at >= 2 * DAY) { status = 'ready'; readyAt = s.at; retention = 0; }
  else if (sessions.length >= 2 && last2.every(passed) && (rate(s) >= rate(last2[0]) || rate(s) >= 0.8)) status = 'improving';
  else status = o.status === 'revision' ? 'revision' : 'learning';
  if (status === 'revision' && pass && !wasHigh && passes >= 2) status = 'improving';
  const level: 1 | 2 | 3 = status === 'mastered' ? 3 : status === 'ready' || status === 'improving' ? 2 : 1;
  const interval = status === 'mastered' ? 30 : pass ? INTERVALS[Math.min(passes - 1, INTERVALS.length - 1)] : 1;
  return { ...o, status, level, sessions, attempts: (o.attempts || 0) + s.n, correct: (o.correct || 0) + s.correct, independent: (o.independent || 0) + s.independent, hints: (o.hints || 0) + s.hints, passes, lastAt: s.at, due: s.at + interval * DAY, interval, readyAt, masteredAt, retention };
}
/** skills whose spaced-repetition date has come (never a brand-new skill) */
export function dueSkills(book: SkillBook | null | undefined, now = Date.now()): Area[] {
  return AREA_LIST.filter(a => book && book[a] && book[a].sessions && book[a].sessions.length && book[a].due && book[a].due <= now).sort((a, b) => book[a].due - book[b].due);
}
/** the improvement story of one skill in training: first, second, third… session success rates */
export function trainingTrend(rec: SkillRec | null | undefined): { rates: number[]; text: string; improving: boolean } {
  const rates = ((rec && rec.sessions) || []).map(s => Math.round(100 * rate(s)));
  if (rates.length < 2) return { rates, text: rates.length ? `First session: ${rates[0]}%.` : 'No training yet.', improving: false };
  const last = rates[rates.length - 1], first = rates[0]; const improving = last >= first + 15 || (last >= 80 && first < 80);
  return { rates, text: `${rates.slice(-4).map((r, i, a) => (i === a.length - 1 ? `${r}%` : `${r}% →`)).join(' ')}${improving ? ' — clear improvement.' : last >= 80 ? ' — solid.' : ' — keep going.'}`, improving };
}

/* ======================== 5. training tasks ======================== */
export type TaskKind = 'threat' | 'loose' | 'reply' | 'safe' | 'best' | 'shape';
export type LinkKind = 'deck' | 'lab' | 'itd' | 'drill' | 'openings' | 'spar' | 'review' | 'nemesis' | 'theatre';
export type Task = {
  id: string; kind: TaskKind; area: Area; fen: string; title: string; own: boolean; question: string; ja: string;
  hints: [string, string, string]; hintSquares: [number[], number[], number[]]; truth: number[]; sol: string[]; choices: { san: string; ok: boolean }[];
  explain: string; bestSan: string; level: number; rec?: string; shape?: Shape; revision?: boolean; exact?: boolean; skillId?: string;
};
export const TASK_INFO: Record<TaskKind, { icon: string; en: string; ja: string; how: 'tap' | 'taps' | 'move' | 'choice' }> = {
  threat: { icon: '👁️', en: 'Spot the threat', ja: '相手のねらい', how: 'tap' }, loose: { icon: '🟡', en: 'Find the loose pieces', ja: '浮き駒をさがせ', how: 'taps' },
  reply: { icon: '😈', en: 'Their strongest reply', ja: '相手の最強の手', how: 'choice' }, safe: { icon: '🛡️', en: 'Find a safe move', ja: '安全な手', how: 'move' },
  best: { icon: '⭐', en: 'Find the strongest move', ja: '最善手', how: 'move' }, shape: { icon: '🧩', en: 'Use the shape', ja: '形を使う', how: 'move' },
};
/** built-in positions checked by the tests (so a brand-new student also has real work to do). White to move in all of them. */
export const BUILTIN: { id: string; kind: TaskKind; area: Area; fen: string; title: string }[] = [
  { id: 't1', kind: 'threat', area: 'threats', fen: '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', title: 'The rook looks down the file' },
  { id: 't2', kind: 'threat', area: 'threats', fen: 'r5k1/5ppp/8/8/8/4n3/5PPP/3R2K1 w - - 0 1', title: 'A knight in your camp' },
  { id: 't3', kind: 'threat', area: 'king', fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1', title: 'The back rank' },
  { id: 't4', kind: 'threat', area: 'threats', fen: '4k3/8/8/4b3/8/8/8/R3K3 w - - 0 1', title: 'A bishop on the long diagonal' },
  { id: 'l1', kind: 'loose', area: 'safety', fen: '4k3/8/8/2n5/8/8/2B5/4K3 w - - 0 1', title: 'Who guards the bishop?' },
  { id: 'l2', kind: 'loose', area: 'safety', fen: '4k3/8/8/8/8/1N6/8/4K2R w - - 0 1', title: 'Two pieces, who guards them?' },
  { id: 'l3', kind: 'loose', area: 'safety', fen: '6k1/5ppp/8/8/2B5/8/5PPP/6K1 w - - 0 1', title: 'A lonely bishop' },
  { id: 'r1', kind: 'reply', area: 'calc', fen: '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', title: 'If you pass…' },
  { id: 'r2', kind: 'reply', area: 'calc', fen: 'r5k1/5ppp/8/8/8/4n3/5PPP/3R2K1 w - - 0 1', title: 'If you pass…' },
  { id: 's1', kind: 'safe', area: 'safety', fen: '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', title: 'Save the bishop' },
  { id: 's2', kind: 'safe', area: 'threats', fen: '4k3/8/8/4b3/8/8/8/R3K3 w - - 0 1', title: 'Answer the threat' },
];
const nm = (B: Board, s: number) => `${pieceName(B.b[s])} on ${sqName(s)}`;
const side = (B: Board, s: number) => ((s & 7) <= 3 ? 'queenside' : 'kingside');
const sanOf = (fen: string, u: string): string => { try { const B = new Board(fen); const m = B.moves().find(x => uci(x) === u); return m ? B.san(m) : u; } catch { return u; } };
/** a 👁️ threat task: tap the piece of yours that their threat is aimed at */
export function threatTask(fen: string, o: { id: string; title: string; own: boolean; area?: Area; level?: number; rec?: any } ): Task | null {
  let F: any; try { F = cctl(fen); } catch { return null; }
  const B = new Board(fen); const me = B.turn;
  const threats = F.threats.slice().sort((a: any, b: any) => b.worth - a.worth); const t = threats[0]; if (!t) return null;
  const truth = [...new Set([...t.squares, ...t.arrows.map((a: any) => a.to)].filter((s: number) => s >= 0 && s < 64 && B.b[s] && colorOf(B.b[s]) === me))];
  if (!truth.length) return null;
  const attackers = [...new Set(t.arrows.map((a: any) => a.from).filter((s: number) => B.b[s] && colorOf(B.b[s]) !== me))];
  const target = truth[0]; const isKing = B.b[target].toLowerCase() === 'k';
  const best = bestFor(fen); const bestSan = best.best ? B.san(best.best) : '';
  const h3 = isKing ? `It is about your king on ${sqName(target)}: ${t.text}` : `Look at your ${nm(B, target)}. ${attackers.length ? `Their ${nm(B, attackers[0])} is aiming at it.` : 'Can it be won?'}`;
  return { id: o.id, kind: 'threat', area: o.area || (isKing ? 'king' : 'threats'), fen, title: o.title, own: o.own, question: `Before you choose a move: what is your opponent threatening? Tap the piece of yours that is in danger.`, ja: '相手は何をねらっている？危ない自分の駒をタップ。',
    hints: ['Look at every enemy piece and follow its lines: checks first, then captures, then attacks. Which of your pieces can they hit?', `Follow the lines from the marked enemy piece${attackers.length === 1 ? '' : 's'}.`, h3],
    hintSquares: [[], attackers, [target]], truth, sol: bestSan ? [uci(best.best)] : [], choices: [], explain: `${t.text} ${bestSan ? `A good answer is ${bestSan}.` : ''}`.trim(), bestSan, level: o.level || 1, rec: o.rec ? o.rec.id : undefined };
}
/** a 🟡 loose-pieces task: tap every piece of yours without a defender */
export function looseTask(fen: string, o: { id: string; title: string; own: boolean; level?: number; rec?: any }): Task | null {
  let Wk: any; try { Wk = weaknesses(fen, 'me'); } catch { return null; }
  const B = new Board(fen); const truth = [...new Set([...Wk.hanging, ...Wk.loose])]; if (!truth.length) return null;
  const first = truth[0];
  return { id: o.id, kind: 'loose', area: 'safety', fen, title: o.title, own: o.own, question: `Tap EVERY piece of yours that has no defender (loose or hanging). Then press Check.`, ja: '守られていない自分の駒を全部タップ。',
    hints: ['A loose piece has no friend guarding its square. Go through your pieces one by one: who defends this one?', `There ${truth.length === 1 ? 'is 1 loose piece' : `are ${truth.length} loose pieces`}; one is on the ${side(B, first)}.`, `Look at your ${nm(B, first)}${truth.length > 1 ? ' — and there is more' : ''}.`],
    hintSquares: [[], [], [first]], truth, sol: [], choices: [], explain: `Loose: ${truth.map(s => nm(B, s)).join(', ')}. Loose pieces drop off: before you move, name every piece of yours without a defender.`, bestSan: '', level: o.level || 1, rec: o.rec ? o.rec.id : undefined };
}
/** a 😈 reply task: if you pass, what is their strongest forcing reply? (multiple choice, built on the Threat Detector) */
export function replyTask(fen: string, o: { id: string; title: string; own: boolean; level?: number; rec?: any }): Task | null {
  const e = threatExercise(fen, o.id, o.title); if (!e || !e.replies.length) return null;
  const right = e.replies.find(r => r.ok); if (!right) return null;
  const B = new Board(fen); B.makeNull(); const m = B.parse(right.san); const from = m ? m.from : -1;
  return { id: o.id, kind: 'reply', area: 'calc', fen, title: o.title, own: o.own, question: `Imagine you pass (play nothing). What is your opponent’s strongest reply?`, ja: '自分がパスしたら、相手の最強の手は？',
    hints: ['Checks first, then captures, then threats. Which of their moves forces you to answer?', from >= 0 ? `Their strongest idea starts with the ${nm(B, from)}.` : 'Look at their most active piece.', `It is ${/\+|#/.test(right.san) ? 'a check' : /x/.test(right.san) ? 'a capture' : 'a threat'}, and the move ends on ${m ? sqName(m.to) : '…'}.`],
    hintSquares: [[], from >= 0 ? [from] : [], m ? [m.to] : []], truth: [], sol: [], choices: e.replies, explain: e.replyWhy, bestSan: right.san, level: Math.max(o.level || 1, e.level), rec: o.rec ? o.rec.id : undefined };
}
/** a 🛡️ safe-move task (any move the engine calls good) or a ⭐ best-move task (the engine's best, or the record's best move) */
export function moveTask(kind: 'safe' | 'best', fen: string, o: { id: string; title: string; own: boolean; area?: Area; level?: number; rec?: any; bad?: string }): Task | null {
  let B: Board; try { B = new Board(fen); if (!B.moves().length) return null; } catch { return null; }
  const best = bestFor(fen); if (!best.best) return null; const bestSan = B.san(best.best);
  let F: any = null; try { F = cctl(fen); } catch { /* */ }
  const t = F && F.threats.slice().sort((a: any, b: any) => b.worth - a.worth)[0];
  const rec = o.rec; const bad = o.bad || (rec && rec.san ? rec.san : '');
  const lesson = rec ? rec.hev || rec.lesson || '' : '';
  const area: Area = o.area || (rec ? areaOf(rec) : 'calc');
  const q = kind === 'safe' ? `Find a SAFE move: after it, your opponent has no check, capture or threat that wins something.` : `Find the strongest move. Run CCT-L in your head first: checks, captures, threats, loose pieces.`;
  return { id: o.id, kind, area, fen, title: o.title, own: o.own, question: q + (bad ? ` (In the game you played ${bad}.)` : ''), ja: kind === 'safe' ? '安全な手を見つけよう。' : '最善手を見つけよう。',
    hints: [t ? `First, their threat: ${t.text} Your move must deal with it.` : 'First ask: what are they threatening? Then look at your checks, captures and threats.', `The move is with your ${nm(B, best.best.from)}.`, `Think about the square ${sqName(best.best.to)}.`],
    hintSquares: [[], [best.best.from], [best.best.from, best.best.to]], truth: [], sol: [uci(best.best), ...(rec && rec.best ? [rec.best] : [])], choices: [], explain: `${bestSan}${lesson ? ` — ${lesson}` : '.'}${t ? ` It answers the threat: ${t.text}` : ''}`, bestSan, level: o.level || 1, rec: rec ? rec.id : undefined };
}
/** a 🧩 shape task from a drill item (own position or built-in puzzle) */
export function shapeTask(it: DrillItem, o: { id: string; level?: number }): Task {
  const S = SHAPES[it.shape]; const B = new Board(it.fen); const sol = it.sol[0]; const m = B.moves().find(x => uci(x) === sol);
  return { id: o.id, kind: 'shape', area: it.shape === 'loose' ? 'safety' : it.shape === 'backdoor' ? 'king' : 'tactics', fen: it.fen, title: it.title, own: it.own, question: `Find the move that uses the shape: ${S.icon} ${S.name} (${S.real}).`, ja: `形を使う手を見つけよう：${S.ja}`,
    hints: [S.look, it.hint, m ? `The move is with your ${nm(B, m.from)}, towards ${sqName(m.to)}.` : it.hint], hintSquares: [[], [], m ? [m.from, m.to] : []], truth: [], sol: it.sol, choices: [], explain: `${S.icon} ${S.name}: ${S.look}`, bestSan: m ? B.san(m) : sanOf(it.fen, sol), level: o.level || 1, shape: it.shape };
}
const SHAPE_BY_AREA: Record<string, Shape[]> = { tactics: ['double', 'hidden', 'lined', 'stuck'], safety: ['loose'], king: ['backdoor'] };
/** is a tap / move / choice right? Returns the verdict and, for moves, the engine's review of the move played. */
export function gradeTask(T: Task, answer: { squares?: number[]; move?: Move; choice?: number }): { ok: boolean; text: string; rev?: any } {
  if (T.kind === 'threat') { const ok = (answer.squares || []).some(s => T.truth.includes(s)); return { ok, text: ok ? 'Exactly — that is the piece in danger.' : 'Not that one. Their threat is somewhere else.' }; }
  if (T.kind === 'loose') { const g = gradeTaps(T.truth, answer.squares || []); return { ok: g.ok, text: g.ok ? 'All of them — well seen.' : `${g.missed.length ? `${g.missed.length} missed` : ''}${g.missed.length && g.wrong.length ? ', ' : ''}${g.wrong.length ? `${g.wrong.length} marked that have a defender` : ''}.` }; }
  if (T.kind === 'reply') { const c = T.choices[answer.choice ?? -1]; const ok = !!c && c.ok; return { ok, text: ok ? 'Yes — that is their strongest idea.' : 'That is not their strongest move.' }; }
  if (!answer.move) return { ok: false, text: 'No move.' };
  const rev = reviewMove(T.fen, answer.move); const u = uci(answer.move);
  if (T.kind === 'shape') { const it: DrillItem = { fen: T.fen, shape: T.shape!, title: T.title, hint: '', sol: T.sol, own: T.own }; const r = drillOk(it, answer.move); return { ok: r.ok, text: r.ok ? `${r.rev.playedSan} — the shape works.` : `${r.rev.playedSan} does not use the shape.`, rev: r.rev }; }
  if (T.kind === 'safe') { const ok = rev.label === 'best' || rev.label === 'good'; return { ok, text: ok ? `${rev.playedSan} is safe.` : `${rev.playedSan} is not safe${rev.replySan ? `: they reply ${rev.replySan}` : ''}.`, rev }; }
  const ok = T.sol.includes(u) || (!T.exact && rev.label === 'best'); return { ok, text: ok ? `${rev.playedSan} — the strongest move.` : `${rev.playedSan}: ${rev.label}${rev.replySan ? `, they reply ${rev.replySan}` : ''}.`, rev };
}

/* ======================== 4. the weekly programme ======================== */
export type Block = { min: number; title: string; task: TaskKind | LinkKind; area: Area; n: number; hints: boolean; shape?: Shape };
export type Day = { day: number; title: string; ja: string; focus: Area; blocks: Block[]; done?: { at: number; correct: number; n: number; hints: number; independent: number; ms: number }; opened?: Record<string, number> };
export type Programme = { v: 1; id: string; start: number; area: Area | null; level: 1 | 2 | 3; message: string; ja: string; days: Day[]; basis: { games: number; n: number; priority: string } };
const B = (min: number, title: string, task: Block['task'], area: Area, n = 3, hints = true, shape?: Shape): Block => ({ min, title, task, area, n, hints, shape });
/** the 5-day programme for a priority. It changes with the area, the mastery level and whether the student has own positions. */
export function buildProgramme(P: Profile, pr: Priority, book: SkillBook | null | undefined, now = Date.now()): Programme {
  const area = pr.area; const sk = area && book && book[area]; const level: 1 | 2 | 3 = sk ? sk.level : 1; const hints = level < 3; const n = level === 1 ? 3 : level === 2 ? 4 : 5;
  const shape: Shape = area && SHAPE_BY_AREA[area] ? SHAPE_BY_AREA[area][0] : 'double';
  const own = (a: Area) => (a ? B(5, 'Positions from your own games', 'safe', a, n, hints) : B(5, 'Safe moves', 'safe', 'safety', n, hints));
  let days: Day[] = [];
  const test = (focus: Area): Day => ({ day: 5, title: 'Independent test', ja: '自力テスト', focus, blocks: [B(8, 'Mixed test — no hints', focus === 'tactics' ? 'shape' : focus === 'safety' ? 'loose' : focus === 'calc' ? 'reply' : 'threat', focus, n + 1, false, shape), B(4, 'Find the strongest move — no hints', 'best', focus, 2, false), B(8, 'Play a sparring game and apply it', 'spar', focus, 1, false)] });
  if (pr.kind === 'insufficient') {
    days = [
      { day: 1, title: 'Diagnostic session', ja: '診断セッション', focus: 'threats', blocks: [B(5, 'Spot the threat', 'threat', 'threats', 2, true), B(5, 'Find the loose pieces', 'loose', 'safety', 2, true), B(5, 'Use the shape', 'shape', 'tactics', 2, true, 'double'), B(5, 'Their strongest reply', 'reply', 'calc', 2, true)] },
      { day: 2, title: 'Review one of your games', ja: '自分の対局をふりかえる', focus: 'threats', blocks: [B(15, 'Review a game with the CCT-L check (📥)', 'review', 'threats', 1, true), B(5, 'Back door and loose shapes', 'shape', 'king', 2, true, 'backdoor')] },
      { day: 3, title: 'Threats and safe moves', ja: 'ねらいと安全な手', focus: 'safety', blocks: [B(6, 'Spot the threat', 'threat', 'threats', 3, true), B(6, 'Find a safe move', 'safe', 'safety', 3, true), B(5, 'Sparring game', 'spar', 'threats', 1, true)] },
      { day: 4, title: 'Review another game', ja: 'もう一局ふりかえる', focus: 'calc', blocks: [B(15, 'Review a game (📥)', 'review', 'calc', 1, true), B(5, 'Their strongest reply', 'reply', 'calc', 3, true)] },
      { day: 5, title: 'Mixed check', ja: 'ミックス', focus: 'tactics', blocks: [B(8, 'Mixed — fewer hints', 'threat', 'threats', 3, false), B(6, 'Use the shape', 'shape', 'tactics', 3, false, 'double'), B(6, 'Sparring game', 'spar', 'tactics', 1, false)] },
    ];
  } else if (pr.kind === 'none' || !area) {
    const tops = P.areas.filter(a => a.n).sort((a, b) => b.weight - a.weight); const a1: Area = tops[0] ? tops[0].area : 'threats'; const a2: Area = tops[1] ? tops[1].area : 'safety';
    days = [
      { day: 1, title: 'Keep the radar sharp', ja: 'レーダーを鋭く', focus: 'threats', blocks: [B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Find the loose pieces', 'loose', 'safety', n, hints), B(5, 'Fix my blunders deck', 'deck', 'safety', 1, true), B(5, 'Use the shape', 'shape', 'tactics', 2, hints, shape)] },
      { day: 2, title: `A closer look: ${AREAS[a1].short}`, ja: AREAS[a1].ja, focus: a1, blocks: [own(a1), B(5, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Threat Detector', 'itd', a1, 1, true)] },
      { day: 3, title: 'Calculation', ja: '読み', focus: 'calc', blocks: [B(5, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Find the strongest move', 'best', 'calc', n, hints), B(7, 'Candidate Lab', 'lab', 'calc', 1, true)] },
      { day: 4, title: `A closer look: ${AREAS[a2].short}`, ja: AREAS[a2].ja, focus: a2, blocks: [own(a2), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Use the shape', 'shape', 'tactics', 2, hints, 'hidden')] },
      test('threats'),
    ];
  } else {
    const base: Record<Area, Day[]> = {
      threats: [
        { day: 1, title: 'Seeing their threats', ja: '相手のねらいを見る', focus: 'threats', blocks: [B(6, 'Spot the threat', 'threat', 'threats', n, hints), B(4, 'Find the loose pieces', 'loose', 'safety', 2, hints), B(5, 'Their strongest reply', 'reply', 'calc', 2, hints), B(5, 'Replay your own mistakes (Fix my blunders)', 'deck', 'threats', 1, true)] },
        { day: 2, title: 'Their best reply', ja: '相手の最善手', focus: 'calc', blocks: [B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(6, 'Threat Detector', 'itd', 'threats', 1, true)] },
        { day: 3, title: 'Answer the threat', ja: 'ねらいに答える', focus: 'safety', blocks: [B(6, 'Find a safe move', 'safe', 'threats', n, hints), B(5, 'Find the strongest move', 'best', 'calc', 2, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'threats', blocks: [B(7, 'The threats you missed in your games', 'threat', 'threats', n + 1, hints), own('threats'), B(4, 'Use the shape', 'shape', 'tactics', 2, hints, shape)] },
        test('threats')],
      safety: [
        { day: 1, title: 'Loose pieces drop off', ja: '浮き駒は取られる', focus: 'safety', blocks: [B(6, 'Find the loose pieces', 'loose', 'safety', n, hints), B(5, 'Find a safe move', 'safe', 'safety', n, hints), B(4, 'Loose-piece shape', 'shape', 'safety', 2, hints, 'loose'), B(5, 'Fix my blunders deck', 'deck', 'safety', 1, true)] },
        { day: 2, title: 'Who attacks the square?', ja: 'どの駒が狙っている？', focus: 'threats', blocks: [B(6, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Find the loose pieces', 'loose', 'safety', n, hints), B(6, 'Threat Detector', 'itd', 'safety', 1, true)] },
        { day: 3, title: 'Count before you capture', ja: '取る前に数える', focus: 'calc', blocks: [B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Find the strongest move', 'best', 'calc', n, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'safety', blocks: [own('safety'), B(6, 'Loose pieces in your games', 'loose', 'safety', n + 1, hints), B(4, 'Loose-piece shape', 'shape', 'safety', 2, hints, 'loose')] },
        test('safety')],
      tactics: [
        { day: 1, title: `One shape: ${SHAPES[shape].name}`, ja: SHAPES[shape].ja, focus: 'tactics', blocks: [B(7, `Use the shape: ${SHAPES[shape].name}`, 'shape', 'tactics', n + 1, hints, shape), B(4, 'Find the strongest move', 'best', 'tactics', 2, hints), B(6, `Shape drill: ${SHAPES[shape].name}`, 'drill', 'tactics', 1, true, shape)] },
        { day: 2, title: 'Their tactics against you', ja: '相手の戦術', focus: 'threats', blocks: [B(6, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Use the shape (new shapes)', 'shape', 'tactics', n, hints, SHAPE_BY_AREA.tactics[1]), B(5, 'Their strongest reply', 'reply', 'calc', 2, hints)] },
        { day: 3, title: 'Calculate the tactic', ja: '戦術を読む', focus: 'calc', blocks: [B(6, 'Find the strongest move', 'best', 'tactics', n, hints), B(5, 'Their strongest reply', 'reply', 'calc', n, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'tactics', blocks: [own('tactics'), B(6, 'The shapes from your games', 'shape', 'tactics', n + 1, hints, shape), B(5, 'Nemesis', 'nemesis', 'tactics', 1, true)] },
        test('tactics')],
      calc: [
        { day: 1, title: 'See the reply first', ja: 'まず相手の応手', focus: 'calc', blocks: [B(7, 'Their strongest reply', 'reply', 'calc', n + 1, hints), B(5, 'Find the strongest move', 'best', 'calc', 2, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        { day: 2, title: 'Safe or sorry', ja: '安全第一', focus: 'safety', blocks: [B(6, 'Find a safe move', 'safe', 'calc', n, hints), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Fix my blunders deck', 'deck', 'calc', 1, true)] },
        { day: 3, title: 'Forcing moves, both sides', ja: '強制手', focus: 'calc', blocks: [B(7, 'Find the strongest move', 'best', 'calc', n + 1, hints), B(5, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Use the shape', 'shape', 'tactics', 2, hints, shape)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'calc', blocks: [own('calc'), B(6, 'Their strongest reply (your games)', 'reply', 'calc', n + 1, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        test('calc')],
      king: [
        { day: 1, title: 'The king first', ja: 'キングが先', focus: 'king', blocks: [B(6, 'Back-door shape', 'shape', 'king', n, hints, 'backdoor'), B(5, 'Spot the threat', 'threat', 'king', n, hints), B(6, 'Shape drill: Back door', 'drill', 'king', 1, true, 'backdoor')] },
        { day: 2, title: 'Their checks', ja: '相手のチェック', focus: 'threats', blocks: [B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Threat Detector', 'itd', 'king', 1, true)] },
        { day: 3, title: 'Safe moves near the king', ja: 'キング周りの安全', focus: 'safety', blocks: [B(6, 'Find a safe move', 'safe', 'king', n, hints), B(5, 'Find the strongest move', 'best', 'calc', 2, hints), B(5, 'Fix my blunders deck', 'deck', 'king', 1, true)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'king', blocks: [own('king'), B(6, 'Threats against your king (your games)', 'threat', 'king', n + 1, hints), B(4, 'Back-door shape', 'shape', 'king', 2, hints, 'backdoor')] },
        test('king')],
      opening: [
        { day: 1, title: 'Your opening, with reasons', ja: 'オープニングの理由', focus: 'opening', blocks: [B(10, 'Openings: the first 8 moves', 'openings', 'opening', 1, true), B(5, 'Find the strongest move (your openings)', 'best', 'opening', n, hints), B(4, 'Spot the threat', 'threat', 'threats', 2, hints)] },
        { day: 2, title: 'Centre, develop, castle', ja: '中央・展開・キャスリング', focus: 'opening', blocks: [B(8, 'Openings practice', 'openings', 'opening', 1, true), B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Find a safe move', 'safe', 'opening', 2, hints)] },
        { day: 3, title: 'Tactics in the opening', ja: '序盤の戦術', focus: 'tactics', blocks: [B(6, 'Use the shape', 'shape', 'tactics', n, hints, shape), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'opening', blocks: [own('opening'), B(8, 'Openings: the line you left', 'openings', 'opening', 1, true), B(4, 'Find the loose pieces', 'loose', 'safety', 2, hints)] },
        test('opening')],
      positional: [
        { day: 1, title: 'Tactics clean first', ja: 'まず戦術をきれいに', focus: 'threats', blocks: [B(6, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Find a safe move', 'safe', 'positional', n, hints), B(7, 'Candidate Lab: compare two plans', 'lab', 'positional', 1, true)] },
        { day: 2, title: 'Improve your worst piece', ja: '一番働いていない駒', focus: 'positional', blocks: [own('positional'), B(6, 'Find the strongest move', 'best', 'positional', n, hints), B(5, 'Fix my blunders deck', 'deck', 'positional', 1, true)] },
        { day: 3, title: 'Calculation check', ja: '読みの確認', focus: 'calc', blocks: [B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Find the strongest move', 'best', 'calc', n, hints), B(5, 'Use the shape', 'shape', 'tactics', 2, hints, shape)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'positional', blocks: [own('positional'), B(7, 'Candidate Lab', 'lab', 'positional', 1, true), B(4, 'Spot the threat', 'threat', 'threats', 2, hints)] },
        test('positional')],
      endgame: [
        { day: 1, title: 'The king is a piece', ja: 'キングも戦う', focus: 'endgame', blocks: [own('endgame'), B(6, 'Find the strongest move (endgames)', 'best', 'endgame', n, hints), B(6, 'Sparring: play an endgame out', 'spar', 'endgame', 1, true)] },
        { day: 2, title: 'Loose pieces in the endgame', ja: '終盤の浮き駒', focus: 'safety', blocks: [B(6, 'Find the loose pieces', 'loose', 'safety', n, hints), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(5, 'Fix my blunders deck', 'deck', 'endgame', 1, true)] },
        { day: 3, title: 'Calculate to the end', ja: '最後まで読む', focus: 'calc', blocks: [B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Find the strongest move', 'best', 'calc', n, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true)] },
        { day: 4, title: 'Your own endgames', ja: '自分の終盤', focus: 'endgame', blocks: [own('endgame'), B(6, 'Find the strongest move (your endgames)', 'best', 'endgame', n + 1, hints), B(5, 'Use the shape', 'shape', 'tactics', 2, hints, 'lined')] },
        test('endgame')],
      time: [
        { day: 1, title: 'Fast and safe', ja: '速く、安全に', focus: 'safety', blocks: [B(6, 'Find a safe move', 'safe', 'time', n, hints), B(5, 'Spot the threat', 'threat', 'threats', n, hints), B(6, 'Sparring: play simple moves fast when low on time', 'spar', 'time', 1, true)] },
        { day: 2, title: 'The 10-second check', ja: '10秒チェック', focus: 'threats', blocks: [B(6, 'Their strongest reply', 'reply', 'calc', n, hints), B(5, 'Find the loose pieces', 'loose', 'safety', n, hints), B(5, 'Threat Detector', 'itd', 'time', 1, true)] },
        { day: 3, title: 'Decide between two', ja: '二つから選ぶ', focus: 'calc', blocks: [B(6, 'Find the strongest move', 'best', 'calc', n, hints), B(6, 'Candidate Lab', 'lab', 'calc', 1, true), B(5, 'Use the shape', 'shape', 'tactics', 2, hints, shape)] },
        { day: 4, title: 'Your own positions', ja: '自分の対局から', focus: 'time', blocks: [own('time'), B(6, 'Spot the threat (your games)', 'threat', 'threats', n + 1, hints), B(5, 'Fix my blunders deck', 'deck', 'time', 1, true)] },
        test('threats')],
    };
    days = base[area];
  }
  const msg = pr.kind === 'focus' && area ? `I have studied your recent games. We are going to work on one weakness this week: ${AREAS[area].en.toLowerCase()}. ${level >= 2 ? `You already made progress in training (level ${level}), so the positions are harder and there are fewer hints.` : 'Your goal: ' + AREAS[area].next.attention}` : pr.kind === 'none' ? 'No weakness repeats in your games, so this week keeps everything sharp and looks closer at the two kinds of mistake you make most.' : 'We start with a diagnostic week: short sessions to see your chess, and two of your own games reviewed with the checklist.';
  return { v: 1, id: `p${now.toString(36)}`, start: now, area, level, message: msg, ja: pr.kind === 'focus' && area ? `今週は「${AREAS[area].ja}」を練習します。` : '今週は診断とミックス練習。', days: days.map(d => ({ ...d, blocks: d.blocks.map(b => ({ ...b })) })), basis: { games: P.games, n: pr.n, priority: pr.kind + (area ? ':' + area : '') } };
}
/** which day is "today"? the first day not done; the week ends after 7 days or when all 5 are done */
export function todayOf(prog: Programme | null | undefined, now = Date.now()): { day: Day | null; index: number; weekOver: boolean; daysIn: number } {
  if (!prog || !Array.isArray(prog.days)) return { day: null, index: -1, weekOver: true, daysIn: 0 };
  const daysIn = Math.floor((now - prog.start) / DAY); const i = prog.days.findIndex(d => !d.done);
  const weekOver = i < 0 || daysIn >= 7;
  return { day: i >= 0 ? prog.days[i] : null, index: i, weekOver, daysIn };
}
/** the programme no longer fits: the week is over, or new games changed the priority before any session was done */
export function programmeStale(prog: Programme | null | undefined, pr: Priority, now = Date.now()): 'none' | 'week-over' | 'priority-changed' {
  if (!prog) return 'none';
  const T = todayOf(prog, now); if (T.weekOver) return 'week-over';
  const key = pr.kind + (pr.area ? ':' + pr.area : '');
  if (key !== prog.basis.priority && !prog.days.some(d => d.done) && pr.kind === 'focus') return 'priority-changed';
  return 'none';
}

/* ======================== 5. today's session ======================== */
export type SessionItem = { id: string; kind: TaskKind; area: Area; fen: string; own: boolean; ok: boolean; hints: number; tries: number; ms: number; revision?: boolean; skillId?: string };
export type Session = { id: string; at: number; date: string; progId: string; day: number; area: Area; n: number; correct: number; independent: number; hints: number; ms: number; items: SessionItem[] };
/** own positions of an area (serious mistakes with a position), newest first, not used in the last sessions first */
function ownPositions(recs: any[], area: Area | null, used: Set<string>): any[] {
  const L = dedupeRecs(recs).filter(r => serious(r) && r.fen && (!area || areaOf(r) === area));
  const seen = new Set<string>(); const out: any[] = [];
  for (const r of L) { const k = fenKey(r.fen); if (seen.has(k)) continue; seen.add(k); out.push(r); }
  return [...out.filter(r => !used.has(fenKey(r.fen))), ...out.filter(r => used.has(fenKey(r.fen)))];
}
/** build the interactive tasks of one day. The student's own positions come first; checked built-ins fill the rest.
    Due skills (spaced repetition) add one revision task each at the end. */
export function buildSession(day: Day, S: { recs: any[]; book?: SkillBook | null; coachLog?: Session[]; now?: number; max?: number }): Task[] {
  const now = S.now || Date.now(); const out: Task[] = []; const usedFen = new Set<string>();
  const recent = new Set<string>((S.coachLog || []).slice(0, 6).flatMap(s => (s.items || []).map(i => fenKey(i.fen))));
  const level = (a: Area) => (S.book && S.book[a] ? S.book[a].level : 1);
  const add = (t: Task | null) => { if (!t || usedFen.has(fenKey(t.fen) + t.kind)) return false; usedFen.add(fenKey(t.fen) + t.kind); out.push(t); return true; };
  const make = (kind: TaskKind, area: Area, i: number, shape?: Shape, revision = false): boolean => {
    const lv = level(area); const own = ownPositions(S.recs, kind === 'shape' || kind === 'reply' || kind === 'loose' ? null : area, recent);
    const id = `${kind}-${i}-${now.toString(36)}`;
    if (kind === 'shape') {
      const sh = shape || (topShape(S.recs) as Shape) || 'double'; const pool = drillPool(S.recs, sh, 8).filter(it => !usedFen.has(fenKey(it.fen) + 'shape'));
      const ownP = pool.filter(p => p.own && !recent.has(fenKey(p.fen))), rest = pool.filter(p => !ownP.includes(p));
      const it = ownP[0] || (lv >= 2 ? rest[rest.length - 1 - (i % Math.max(1, rest.length))] : rest[i % Math.max(1, rest.length)]);
      return it ? add({ ...shapeTask(it, { id, level: lv }), revision }) : false;
    }
    const tryOwn = (r: any): Task | null => {
      const o = { id, title: `From your game: ${r.gameDate || r.date || ''} · before ${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`, own: true, level: lv, rec: r };
      if (kind === 'threat') return threatTask(r.fen, { ...o, area }); if (kind === 'loose') return looseTask(r.fen, o); if (kind === 'reply') return replyTask(r.fen, o);
      return moveTask(kind, r.fen, { ...o, area, bad: r.san });
    };
    for (const r of own.slice(0, 12)) { if (usedFen.has(fenKey(r.fen) + kind)) continue; const t = tryOwn(r); if (t && add({ ...t, revision })) return true; }
    const builtins = BUILTIN.filter(b => b.kind === kind && !usedFen.has(fenKey(b.fen) + kind));
    const b = builtins.length ? builtins[(i + (lv >= 2 ? 1 : 0)) % builtins.length] : null;
    if (b) { const o = { id, title: b.title, own: false, level: lv };
      const t = kind === 'threat' ? threatTask(b.fen, { ...o, area: b.area }) : kind === 'loose' ? looseTask(b.fen, o) : kind === 'reply' ? replyTask(b.fen, o) : moveTask(kind, b.fen, { ...o, area: b.area });
      if (t && add({ ...t, revision })) return true; }
    /* last resort: a built-in puzzle of the area's shape as a move task */
    const sh = (SHAPE_BY_AREA[area] || ['double'])[0]; const p = PUZZLES.filter(x => x.shape === sh && !usedFen.has(fenKey(x.fen) + 'shape'))[0];
    return p ? add({ ...shapeTask({ ...p, own: false }, { id, level: lv }), revision }) : false;
  };
  const max = S.max || 10;
  for (const bl of day.blocks) { if (!(bl.task in TASK_INFO)) continue; for (let i = 0; i < bl.n && out.length < max; i++) make(bl.task as TaskKind, bl.area, out.length, bl.shape); }
  for (const a of dueSkills(S.book, now).filter(a => a !== day.focus).slice(0, 2)) { if (out.length >= max + 2) break; const k: TaskKind = a === 'safety' ? 'loose' : a === 'calc' ? 'reply' : a === 'tactics' || a === 'king' ? 'shape' : 'threat'; make(k, a, out.length, undefined, true); }
  return out;
}
/** summarise the answers of a session into the record that is stored and feeds the mastery book */
export function finishSession(prog: Programme | null, day: Day, items: SessionItem[], at = Date.now()): Session {
  const d = new Date(at); const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  const main = items.filter(i => !i.revision);
  return { id: `s${at.toString(36)}`, at, date, progId: prog ? prog.id : '', day: day.day, area: day.focus, n: main.length, correct: main.filter(i => i.ok).length, independent: main.filter(i => i.ok && i.hints === 0 && i.tries <= 1).length, hints: main.reduce((a, i) => a + i.hints, 0), ms: items.reduce((a, i) => a + (i.ms || 0), 0), items };
}
/** apply a finished session to the mastery book: the day's focus skill, plus every revision task's skill separately */
export function applySession(book: SkillBook | null | undefined, s: Session, recs: any[], log: LogLine[]): SkillBook {
  const next: SkillBook = { ...(book || {}) };
  const upd = (area: Area, items: SessionItem[]) => {
    if (!items.length) return; const prev = next[area];
    const sum: SessionSummary = { at: s.at, n: items.length, correct: items.filter(i => i.ok).length, independent: items.filter(i => i.ok && i.hints === 0 && i.tries <= 1).length, hints: items.reduce((a, i) => a + i.hints, 0), ms: items.reduce((a, i) => a + (i.ms || 0), 0) };
    const since = prev && prev.readyAt ? prev.readyAt : 0;
    next[area] = updateSkill(prev, area, sum, since ? gameEvidence(area, recs, log, since) : { games: 0, bad: 0 });
  };
  upd(s.area, s.items.filter(i => !i.revision));
  const byArea: Record<string, SessionItem[]> = {}; s.items.filter(i => i.revision).forEach(i => { (byArea[i.area] = byArea[i.area] || []).push(i); });
  Object.entries(byArea).forEach(([a, items]) => { if (a !== s.area) upd(a as Area, items); });
  return next;
}
/** a new game was analysed: a ready/mastered skill whose mistake reappears drops to "needs revision" (edge case: puzzles right, games wrong) */
export function checkGames(book: SkillBook | null | undefined, recs: any[], log: LogLine[], now = Date.now()): SkillBook {
  const next: SkillBook = { ...(book || {}) }; let changed = false;
  AREA_LIST.forEach(a => { const s = next[a]; if (!s || !(s.status === 'ready' || s.status === 'mastered') || !s.readyAt) return;
    const g = gameEvidence(a, recs, log, s.readyAt); if (g.bad >= 1) { next[a] = { ...s, status: 'revision', level: Math.max(1, s.level - 1) as 1 | 2 | 3, readyAt: null, retention: 0, passes: 0, due: now, interval: 1 }; changed = true; } });
  return changed ? next : (book || {});
}

/* ======================== 7. the weekly review ======================== */
export type Review = { enough: boolean; sessions: number; before: { games: number; bad: number }; after: { games: number; bad: number }; improved: boolean | null; text: string };
export function weeklyReview(prog: Programme | null | undefined, recs: any[], log: LogLine[], coachLog: Session[]): Review {
  const sessions = prog ? (coachLog || []).filter(s => s.progId === prog.id).length : 0;
  if (!prog || !prog.area) return { enough: false, sessions, before: { games: 0, bad: 0 }, after: { games: 0, bad: 0 }, improved: null, text: sessions ? `${sessions} session${sessions === 1 ? '' : 's'} done this week.` : 'No session done yet this week.' };
  const L = (Array.isArray(log) ? log : []).filter(l => l && l.gid).slice().sort((a, b) => a.at - b.at);
  const beforeG = L.filter(l => l.at < prog.start).slice(-10).map(l => l.gid); const afterG = L.filter(l => l.at >= prog.start).map(l => l.gid);
  const R = dedupeRecs(recs).filter(r => serious(r) && areaOf(r) === prog.area);
  const cnt = (gs: string[]) => new Set(R.filter(r => gs.includes(r.gid)).map(r => r.gid)).size;
  const before = { games: beforeG.length, bad: cnt(beforeG) }, after = { games: afterG.length, bad: cnt(afterG) };
  const A = AREAS[prog.area];
  if (after.games < 3) return { enough: false, sessions, before, after, improved: null, text: `${sessions} session${sessions === 1 ? '' : 's'} done. To check whether your ${A.short} really improved I need 3 games played and analysed since the week began (so far ${after.games}). Training results alone do not count as improvement.` };
  const rb = before.games ? before.bad / before.games : 0, ra = after.bad / after.games;
  const improved = ra <= rb / 2 || (after.bad === 0 && before.bad >= 2);
  const worse = after.bad >= 2 && ra >= rb * 0.8;
  return { enough: true, sessions, before, after, improved: improved ? true : worse ? false : null, text: improved ? `Real improvement: “${A.short}” mistakes appeared in ${before.bad} of your ${before.games} games before the week, and in ${after.bad} of the ${after.games} games since. That is evidence from games, not just puzzles.` : worse ? `Not yet: “${A.short}” mistakes appeared in ${after.bad} of the ${after.games} games since the week began (before: ${before.bad} of ${before.games}). The habit is not in your games yet — we keep this focus and use the checklist on every move.` : `About the same so far: ${after.bad} of ${after.games} games since the week began, ${before.bad} of ${before.games} before. Keep going; a few more games will show the direction.` };
}
/** the coach's message for the top of the screen */
export function coachLine(P: Profile, pr: Priority, prog: Programme | null, book: SkillBook | null, coachLog: Session[], now = Date.now()): { en: string; ja: string } {
  const last = (coachLog || [])[0]; const away = last ? Math.floor((now - last.at) / DAY) : null;
  if (P.games === 0 && !last) return { en: 'Welcome. I am your head coach. I do not guess: I learn your chess from your games. Review one game, or start the diagnostic session, and we begin.', ja: 'ようこそ。コーチです。まず一局ふりかえろう。' };
  if (away !== null && away >= 3) return { en: `Welcome back — it has been ${away} days. Skills fade without practice, so today starts with a short revision before the new work.${pr.area ? ` Our focus is still ${AREAS[pr.area].short}.` : ''}`, ja: `おかえり！${away}日ぶりです。まず少し復習から。` };
  const mastered = AREA_LIST.filter(a => book && book[a] && book[a].status === 'mastered');
  if (mastered.length) return { en: `${mastered.map(a => AREAS[a].short).join(', ')}: mastered — proven in training AND in your games. ${pr.area ? `Now we work on ${AREAS[pr.area].short}.` : 'Keep playing; I check every new game.'}`, ja: 'マスターしたスキルがあります。次の課題へ。' };
  if (prog) { const T = todayOf(prog, now); if (T.day) return { en: `Day ${T.day.day} of 5: ${T.day.title}. About ${T.day.blocks.reduce((a, b) => a + b.min, 0)} minutes. ${pr.area ? AREAS[pr.area].next.attention : ''}`, ja: `今日は${T.day.day}日目：${T.day.ja}。` }; }
  return { en: pr.message, ja: pr.ja };
}

/* ======================== 8. storage ======================== */
type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void; del?(k: string): void };
const isNum = (x: any) => typeof x === 'number' && Number.isFinite(x);
/** validated loading: a corrupted or half-written record never breaks the screen */
export function loadCoach(store: Store, K: (k: string) => string): { prog: Programme | null; book: SkillBook; log: Session[] } {
  let prog: any = null; try { prog = store.get(K('coach.prog'), null); } catch { prog = null; }
  if (!prog || prog.v !== 1 || !isNum(prog.start) || !Array.isArray(prog.days) || prog.days.length !== 5 || !prog.days.every((d: any) => d && isNum(d.day) && Array.isArray(d.blocks) && AREAS[d.focus]) || !prog.basis) prog = null;
  let book: any = null; try { book = store.get(K('coach.skills'), {}); } catch { book = {}; }
  const clean: SkillBook = {};
  if (book && typeof book === 'object') AREA_LIST.forEach(a => { const s = book[a]; if (s && s.area === a && MASTERY_INFO[s.status] && Array.isArray(s.sessions) && isNum(s.attempts)) clean[a] = { ...emptySkill(a), ...s, sessions: s.sessions.filter((x: any) => x && isNum(x.at) && isNum(x.n)) }; });
  let log: any = []; try { log = store.get(K('coach.log'), []); } catch { log = []; }
  const L: Session[] = Array.isArray(log) ? log.filter((s: any) => s && typeof s.id === 'string' && isNum(s.at) && isNum(s.n) && AREAS[s.area] && Array.isArray(s.items)) : [];
  return { prog, book: clean, log: L };
}
export function saveSession(store: Store, K: (k: string) => string, s: Session): boolean {
  const L = store.get<Session[]>(K('coach.log'), []); const list = Array.isArray(L) ? L.filter(x => x && x.id !== s.id) : [];
  return safeSet(store, K('coach.log'), [s, ...list].slice(0, 200), v => v.slice(0, Math.floor(v.length * 0.8))).ok;
}
/** legacy shared-device data (radar.*) when a student signs in for the first time: offer, never assign silently */
export function legacyOffer(store: Store, K: (k: string) => string, legacyK: (k: string) => string): { offer: boolean; games: number; mistakes: number } {
  if (K('x') === legacyK('x')) return { offer: false, games: 0, mistakes: 0 };
  const decided = store.get(K('coach.legacy'), null); if (decided) return { offer: false, games: 0, mistakes: 0 };
  const mine = ['games', 'mistakes', 'archive'].some(k => { const v = store.get(K(k), []); return Array.isArray(v) && v.length > 0; });
  const games = new Set([...(store.get(legacyK('archive'), []) || []).map((a: any) => a && a.id), ...(store.get(legacyK('games'), []) || []).map((g: any) => g && g.id)].filter(Boolean)).size;
  const mistakes = (store.get(legacyK('mistakes'), []) || []).length;
  return { offer: !mine && (games > 0 || mistakes > 0), games, mistakes };
}
export function claimLegacy(store: Store, K: (k: string) => string, legacyK: (k: string) => string): { ok: boolean; added: number } {
  const bk = exportBackup(store, legacyK, 'students'); const plan = planImport(store, K, JSON.stringify(bk));
  if (!plan.ok) return { ok: false, added: 0 }; const r = applyImport(store, K, plan); store.set(K('coach.legacy'), 'claimed');
  return { ok: r.ok, added: plan.changes.reduce((a, c) => a + c.add, 0) };
}
export const declineLegacy = (store: Store, K: (k: string) => string) => store.set(K('coach.legacy'), 'declined');
export { fenKey, DAY, other };
