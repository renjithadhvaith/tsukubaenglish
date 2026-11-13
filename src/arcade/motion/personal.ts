// @ts-nocheck -- built on the radar memory modules (ts-nocheck); checked in personal.test.ts
/* 🎭 Personal lessons: the theatre turns the student's OWN analysed mistakes into animated lessons.
   Source of truth: the mistake records Blunder Radar already stores for this profile (K('mistakes'), with the position
   before the move, the move played, the better move and the reply found by the analysis) and the archived games
   (K('archive')) for what really happened next. Nothing is invented:
   - a record is used only when its position is valid and its moves are legal in it (otherwise it is skipped);
   - "the reply" is the one the analysis stored; missing → the lesson says so instead of making one up;
   - lines beyond the stored moves are computed now by the Radar engine (the students' engine; the teacher's Stockfish is
     never started from here) and are LABELLED as engine lines;
   - every lesson names its source and how sure the analysis is (clear / likely / possible / engine preference),
     and never calls a move "the only move" or "forced" unless the rules engine shows it is the only legal move. */
import { Board, uci, sqName, pieceName, val } from '../games/chess';
import { cctl } from '../games/coach';
import { analyseCandidate } from '../games/radarThink';
import { KINDS, kindOf, confOf, serious, CONF_INFO, patternStatuses, patternKey, patternName, gameOrder, pgnOf } from '../games/radarMemory';
import { altLines } from '../games/radarRoots';
import { parsePGN } from '../games/pgn';
import { skillsOfRec } from '../games/radarMastery';
import { twoTimelines, practiceScript, LESSONS } from './lessonRegistry';
import { checkFen, type Ev } from './lessonScript';

type Store = { get<T>(k: string, d: T): T };
export type Mistake = { rec: any; fen: string; me: 'w' | 'b'; san: string; best: string; reply: string; date: string; moveNo: string; kind: string; conf: string; source: string; skills: string[]; key: string };

const SRC: Record<string, string> = { sf: 'Stockfish (teacher analysis)', cloud: 'Lichess cloud evaluation', pgn: 'evaluations stored in the game file', radar: 'the Radar engine' };
/** the mistakes of this profile that can be turned into a lesson: serious, with a valid position and legal moves. Newest first. */
export function usableMistakes(store: Store, K: (k: string) => string, max = 30): Mistake[] {
  const recs = store.get<any[]>(K('mistakes'), []); if (!Array.isArray(recs)) return [];
  const out: Mistake[] = []; const seen = new Set<string>();
  for (const r of recs.slice().reverse()) {
    if (!r || !r.fen || !r.san || !serious(r) || seen.has(r.id)) continue; if (checkFen(r.fen)) continue;
    const B = new Board(r.fen); const played = B.parse(r.san); if (!played) continue;
    const bestTxt = r.bestSan || r.best; const best = bestTxt ? B.parse(bestTxt) : null; if (!best || uci(best) === uci(played)) continue;
    const A = new Board(r.fen); A.make(played); const reply = r.replySan ? A.parse(r.replySan) : null;
    seen.add(r.id);
    out.push({ rec: r, fen: r.fen, me: B.turn, san: B.san(played), best: B.san(best), reply: reply ? A.san(reply) : '', date: r.gameDate || r.date || '', moveNo: `${r.moveNo || B.full}${B.turn === 'b' ? '…' : '.'}`, kind: kindOf(r), conf: confOf(r), source: SRC[r.src] || 'the Blunder Radar analysis', skills: skillsOfRec(r), key: patternKey(r) });
    if (out.length >= max) break;
  }
  return out;
}
/** what really happened in the game after the mistake (from the archived game), as SAN moves; [] when not archived */
export function gameContinuation(store: Store, K: (k: string) => string, M: Mistake, n = 5): string[] {
  const arch = store.get<any[]>(K('archive'), []).find((a: any) => a && a.id === M.rec.gid); if (!arch) return [];
  try { const g = parsePGN(pgnOf(arch))[0]; if (!g) return []; const p = g.plies[M.rec.ply]; if (!p || p.fenBefore.split(' ')[0] !== M.fen.split(' ')[0]) return []; return g.plies.slice(M.rec.ply + 1, M.rec.ply + 1 + n).map((x: any) => x.san); } catch { return []; }
}
const head = (M: Mistake) => `Your game${M.date ? ` (${M.date})` : ''}, move ${M.moveNo} You are ${M.me === 'w' ? 'White' : 'Black'}.`;
const sureText = (M: Mistake) => `${CONF_INFO[M.conf] ? CONF_INFO[M.conf].icon + ' ' + CONF_INFO[M.conf].en : ''} · source: ${M.source}.`;
function materialSwing(fen: string, moves: string[]): number { const B = new Board(fen); const me = B.turn; let d = 0; for (const s of moves) { const m = B.parse(s); if (!m) break; if (m.captured) d += (B.turn === me ? 1 : -1) * val(m.captured); B.make(m); } return d; }
/** the Radar engine's line after a move (labelled as an engine line wherever it is shown) */
function engineLine(fen: string, first: string, plies: number): string[] { try { const L = altLines(fen, first, [], first, plies); return L.alt.slice(1).map(s => s.san); } catch { return [first]; } }

/** A. 🎬 Blunder Replay: your move → the reply → what it cost → rewind → your try → the better move and its line */
export function blunderReplay(M: Mistake, cont: string[] = [], others: Mistake[] = []): Ev[] {
  const B = new Board(M.fen); const played = B.parse(M.san); const best = B.parse(M.best); const K = KINDS[M.kind] || KINDS.positional;
  const ev: Ev[] = [{ t: 'scene', fen: M.fen } as Ev, { t: 'say', text: `${head(M)} Let’s replay your mistake.`, tsu: 'intro' } as Ev,
    { t: 'hi', sq: [sqName(played.from)], c: 'yellow' } as Ev, { t: 'say', text: `You played ${M.san}.`, tsu: 'look' } as Ev, { t: 'clear' } as Ev, { t: 'move', m: M.san, key: true } as Ev];
  if (M.reply) {
    const A = new Board(M.fen); A.make(played); const r = A.parse(M.reply); const cap = r.captured ? pieceName(r.captured) : '';
    ev.push({ t: 'say', text: `The strongest reply the analysis found: ${M.reply}.`, tsu: 'warn' } as Ev, { t: 'move', m: M.reply, key: true } as Ev);
    A.make(r); const sw = materialSwing(M.fen, [M.san, M.reply]);
    ev.push({ t: 'hi', sq: [sqName(r.to)], c: 'red' } as Ev, { t: 'say', text: A.isMate() ? 'Checkmate.' : cap ? `It takes your ${cap}${sw < 0 ? ` — you are ${Math.round(-sw / 100)} point${sw === -100 ? "" : "s"} down in this exchange` : ''}.` : A.inCheck() ? 'Check — and the position falls apart from here.' : `The analysis rates the position after it as clearly worse for you.`, tsu: 'surprised' } as Ev);
  } else ev.push({ t: 'say', text: 'No reply was stored for this mistake, so we only look at the better move.', tsu: 'think' } as Ev);
  if (cont.length && cont[0] !== M.reply) ev.push({ t: 'say', text: `(In your game the opponent actually played ${cont[0]}.)`, tsu: 'look' } as Ev);
  ev.push({ t: 'say', text: 'Rewind. Same position, second chance.', tsu: 'think' } as Ev, { t: 'scene', fen: M.fen, label: 'Rewind' } as Ev,
    { t: 'ask', ask: { id: 'br-try', kind: 'move', q: `${M.me === 'w' ? 'White' : 'Black'} to move. Find a better move than ${M.san}.`, sol: [uci(best)], grade: 'engine', hints: [K.rule, ...K.think.slice(0, 1), `Look at your ${pieceName(B.b[best.from])} on ${sqName(best.from)}.`], hintSq: [sqName(best.from)], skill: M.skills[0] } } as Ev,
    { t: 'move', m: M.best, key: true } as Ev);
  const line = engineLine(M.fen, uci(best), 4).slice(1, 4); if (line.length) { ev.push({ t: 'say', text: `A likely continuation (Radar engine line): ${line.join(' ')}.`, tsu: 'explain' } as Ev); line.forEach(s => ev.push({ t: 'move', m: s } as Ev)); }
  ev.push({ t: 'say', text: `${M.best} instead of ${M.san}. ${sureText(M)}`, tsu: 'explain' } as Ev);
  ev.push(kindQuestion(M), { t: 'say', text: `Rule for next time: ${K.rule}`, tsu: 'trophy' } as Ev);
  return ev.concat(practiceAfter(M, others));
}
/** "which describes your mistake?" — the right answer is the analysis's own classification of THIS record */
function kindQuestion(M: Mistake): Ev {
  const right = KINDS[M.kind] || KINDS.positional; const others = ['threats', 'hanging', 'blind', 'miscalc', 'king', 'positional'].filter(k => k !== M.kind).slice(0, 2);
  const choices = [{ label: right.en, ok: true, why: `${right.en}. ${right.rule}${M.conf === 'possible' || M.conf === 'preference' ? ' (The analysis is not certain about this one.)' : ''}` }, ...others.map(k => ({ label: KINDS[k].en, ok: false, why: `Not this time. ${KINDS[k].en} is a different mistake — look again at what the reply did.` }))];
  const rot = (M.rec.ply || 0) % 3; const ordered = choices.slice(rot).concat(choices.slice(0, rot));
  return { t: 'ask', ask: { id: 'br-kind', kind: 'choice', q: 'What was the difference? Which describes your mistake best?', choices: ordered, hints: ['Think about what the reply did to you.'], skill: M.skills[0] } } as Ev;
}
/** PRACTISE after a personal lesson: a DIFFERENT position testing the same weakness — first another of the student's own
    mistakes with the same pattern (or the same skill), else the theatre's curated practice for that skill. Never the same board. */
export function practiceAfter(M: Mistake, others: Mistake[]): Ev[] {
  const board = (f: string) => f.split(' ')[0];
  const pool = others.filter(o => o.rec.id !== M.rec.id && o.me === M.me && board(o.fen) !== board(M.fen)); /* same colour: the board is not turned round mid-lesson */
  const twin = pool.find(o => o.key === M.key) || pool.find(o => o.skills.some(s => M.skills.includes(s)));
  if (twin) {
    const B = new Board(twin.fen); const best = B.parse(twin.best); const K = KINDS[twin.kind] || KINDS.positional;
    return [{ t: 'phase', p: 'practise' } as Ev, { t: 'scene', fen: twin.fen, label: 'Practice' } as Ev,
      { t: 'say', text: `Practice: the same weakness in ANOTHER of your games${twin.date ? ` (${twin.date})` : ''}. This time, find the better move.`, tsu: 'encourage' } as Ev,
      { t: 'ask', ask: { id: 'pr-own', kind: 'move', q: `${twin.me === 'w' ? 'White' : 'Black'} to move. In the game you played ${twin.san}. What is better?`, sol: [uci(best)], grade: 'engine', hints: [K.rule, `Look at your ${pieceName(B.b[best.from])} on ${sqName(best.from)}.`], hintSq: [sqName(best.from)], skill: twin.skills[0], wrong: { [uci(B.parse(twin.san))]: `That is the move you played in the game — the analysis found ${twin.reply ? `${twin.reply} against it` : 'a problem with it'}.` }, nope: K.think[0] } } as Ev,
      { t: 'move', m: twin.best, key: true } as Ev, { t: 'say', text: `${twin.best}. ${sureText(twin)}`, tsu: 'trophy' } as Ev];
  }
  const L = M.me === 'w' ? LESSONS.find(l => l.practice && l.practice.length && l.practice[0].fen.split(' ')[1] === 'w' && l.skills.some(s => M.skills.includes(s))) : undefined;
  return L ? practiceScript({ ...L, practice: L.practice!.slice(0, 1) }) : [];
}
/** C. 🔍 What did I miss? your move → the threat you missed (from the position's facts) → their chance → the better defence → your turn */
export function whatDidIMiss(M: Mistake, others: Mistake[] = []): Ev[] {
  const B = new Board(M.fen); const played = B.parse(M.san); const best = B.parse(M.best); const F = cctl(M.fen);
  const ev: Ev[] = [{ t: 'scene', fen: M.fen } as Ev, { t: 'say', text: `${head(M)} What did you miss here?`, tsu: 'detective' } as Ev];
  const t = (F.threats || []).find(x => x.worth >= 100);
  if (t) { ev.push({ t: 'hi', sq: t.squares.map(sqName), c: 'red' } as Ev); t.arrows.slice(0, 2).forEach(a => ev.push({ t: 'arrow', from: sqName(a.from), to: sqName(a.to), c: 'red', dash: true } as Ev)); ev.push({ t: 'say', text: `Before your move, the danger was already on the board: ${t.text}`, tsu: 'warn' } as Ev, { t: 'clear' } as Ev); }
  else ev.push({ t: 'say', text: 'Before your move nothing was attacked — the danger came from your own move.', tsu: 'look' } as Ev);
  ev.push({ t: 'move', m: M.san, key: true } as Ev);
  if (M.reply) { const A = new Board(M.fen); A.make(played); const r = A.parse(M.reply); ev.push({ t: 'arrow', from: sqName(r.from), to: sqName(r.to), c: 'orange' } as Ev, { t: 'say', text: `Their chance: ${M.reply}.`, tsu: 'surprised' } as Ev, { t: 'move', m: M.reply, key: true } as Ev); }
  ev.push({ t: 'say', text: 'Back to the position. This time, you find it.', tsu: 'think' } as Ev, { t: 'scene', fen: M.fen, label: 'Try again' } as Ev,
    { t: 'ask', ask: { id: 'miss-try', kind: 'move', q: 'Your move — the answer is hidden. What do you play?', sol: [uci(best)], grade: 'engine', hints: [t ? 'Answer the danger first.' : 'Check every capture and check for your opponent after your move.', `The piece to move is on ${sqName(best.from)}.`], hintSq: [sqName(best.from)], skill: M.skills[0] } } as Ev,
    { t: 'move', m: M.best, key: true } as Ev, { t: 'say', text: `${M.best} — ${sureText(M)}`, tsu: 'trophy' } as Ev);
  return ev.concat(practiceAfter(M, others));
}
/** D. ✅ The move I should have played: what the better move does, what it prevents, and why yours was worse — measured now */
export function shouldHavePlayed(M: Mistake): { script: Ev[]; facts: { better: any; mine: any; close: boolean } } {
  const B = new Board(M.fen); const played = B.parse(M.san); const best = B.parse(M.best);
  const better = analyseCandidate(M.fen, best); const mine = analyseCandidate(M.fen, played);
  const gap = better.score - mine.score; const agree = gap >= 60; const close = Math.abs(gap) < 60;
  const stored = M.rec.hev || (M.rec.lesson ? String(M.rec.lesson) : '');
  const ev: Ev[] = [{ t: 'scene', fen: M.fen } as Ev, { t: 'say', text: `${head(M)} The move you should have played.`, tsu: 'intro' } as Ev,
    { t: 'arrow', from: sqName(played.from), to: sqName(played.to), c: 'red', dash: true } as Ev, { t: 'mark', sq: sqName(played.to), icon: '✖' } as Ev,
    { t: 'arrow', from: sqName(best.from), to: sqName(best.to), c: 'green' } as Ev,
    { t: 'say', text: `You played ${M.san}. The analysis of your game preferred ${M.best}.`, tsu: 'point' } as Ev, { t: 'clear' } as Ev,
    { t: 'move', m: M.best, key: true } as Ev,
    { t: 'say', text: `What it does: ${better.threat === 'No new threat.' ? 'it keeps everything safe.' : better.threat}`, tsu: 'explain' } as Ev,
    { t: 'say', text: `What it prevents: ${better.solveText}`, tsu: 'explain' } as Ev];
  ev.push({ t: 'scene', fen: M.fen, label: 'Your move' } as Ev, { t: 'move', m: M.san } as Ev);
  if (M.reply) ev.push({ t: 'say', text: `The reply your game’s analysis found: ${M.reply}.`, tsu: 'warn' } as Ev, { t: 'move', m: M.reply, key: true } as Ev);
  ev.push({ t: 'say', text: `Why yours was worse: ${stored || (agree ? mine.why : `the analysis rated it a ${M.rec.label}.`)}`, tsu: 'warn' } as Ev,
    { t: 'say', text: agree ? `Re-checked by the Radar engine just now: ${(better.score / 100).toFixed(1)} vs ${(mine.score / 100).toFixed(1)} from your side. Other good moves may exist; this is the one the analysis found.`
      : `Honest note: a quick re-check by the Radar engine sees ${close ? 'only a small difference' : 'no advantage for the better move'} here. The original analysis (${M.source}) looked deeper — ${CONF_INFO[M.conf] ? CONF_INFO[M.conf].en : 'treat it with care'}.`, tsu: 'trophy' } as Ev);
  return { script: ev, facts: { better, mine, close, agree } };
}
/** 🔀 Two Timelines from your game: left = what you played and what really happened next; right = the better move and the Radar engine line */
export function myTimelines(M: Mistake, cont: string[]): Ev[] {
  const B = new Board(M.fen); const best = B.parse(M.best);
  const right = engineLine(M.fen, uci(best), 6).map((s, i) => (i === 0 ? M.best : s));
  const left = [M.san, ...(cont.length ? cont : M.reply ? [M.reply] : [])].slice(0, 6);
  /* keep only the legal prefix of each line (an archived game always is; this is a guard) */
  const legalPrefix = (moves: string[]) => { const X = new Board(M.fen); const out: string[] = []; for (const s of moves) { const m = X.parse(s); if (!m) break; out.push(X.san(m)); X.make(m); } return out; };
  return twoTimelines({ fen: M.fen, left: legalPrefix(left), right: legalPrefix(right), leftTitle: '❌ Your game', rightTitle: '✅ Better move',
    intro: `${head(M)} Left: what you played${cont.length ? ' and what really happened' : ''}. Right: ${M.best} and the Radar engine’s line.`,
    notes: [{ ply: 0, left: `Left: ${M.san}.`, right: `Right: ${M.best}.` }], outro: `Same position, two futures. ${sureText(M)}` });
}
/** B. 🔁 My recurring mistake: the same shape + cause in 2–3 different games, side by side */
export function recurringPattern(store: Store, K: (k: string) => string): { key: string; name: string; text: string; examples: Mistake[]; script: Ev[] } | null {
  const recs = store.get<any[]>(K('mistakes'), []); const log = store.get<any[]>(K('glog'), []);
  const P = patternStatuses(recs, gameOrder(log, recs)).filter(p => (p.status === 'active' || p.status === 'returned') && p.games >= 2);
  const all = usableMistakes(store, K, 200);
  for (const p of P) {
    const ex: Mistake[] = []; const games = new Set<string>();
    for (const m of all) if (m.key === p.key && !games.has(m.rec.gid)) { games.add(m.rec.gid); ex.push(m); if (ex.length >= 3) break; }
    if (ex.length < 2) continue;
    const kind = KINDS[ex[0].kind] || KINDS.positional; const ev: Ev[] = [];
    ex.forEach((m, b) => ev.push({ t: 'scene', fen: m.fen, board: b, par: b > 0 } as Ev));
    ev.push({ t: 'say', text: `The same mistake in ${ex.length} different games: ${patternName(p.key)}.`, tsu: 'detective' } as Ev);
    ex.forEach((m, b) => {
      ev.push({ t: 'say', text: `Game ${b + 1}${m.date ? ` (${m.date})` : ''}: you played ${m.san}${m.reply ? `, they answered ${m.reply}` : ''}.`, tsu: 'look' } as Ev, { t: 'move', m: m.san, board: b, key: true } as Ev);
      if (m.reply) ev.push({ t: 'move', m: m.reply, board: b, key: true } as Ev);
    });
    /* the warning sign that was on every board before the mistake: loose / attacked pieces, from the real positions */
    ex.forEach((m, b) => { const F = cctl(m.fen); const sq = [...new Set([...(F.weak || []), ...(F.loose || [])])].slice(0, 4).map(sqName); ev.push({ t: 'scene', fen: m.fen, board: b, par: b > 0, label: 'Before' } as Ev); if (sq.length) ev.push({ t: 'hi', sq, c: 'yellow', board: b, par: true } as Ev); });
    ev.push({ t: 'say', text: `What these positions share: ${kind.en.toLowerCase()}. Yellow = your pieces that were loose or attacked BEFORE you moved.`, tsu: 'explain' } as Ev,
      { t: 'say', text: `How to recognise it: ${kind.think[0]}`, tsu: 'idea' } as Ev, { t: 'say', text: `Rule: ${kind.rule}`, tsu: 'trophy' } as Ev);
    return { key: p.key, name: patternName(p.key), text: p.text, examples: ex, script: ev };
  }
  return null;
}
