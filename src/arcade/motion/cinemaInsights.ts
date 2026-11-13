// @ts-nocheck -- built on the ts-nocheck radar memory / mastery modules; checked in cinemaStory.test.ts
/* 🎬 My Game Cinema: 🧠 MY GAME INSIGHTS (patterns across games) and the cinema's own small log + its bridges.
   Insights are read from what Blunder Radar already stores for THIS profile — the mistake records (K('mistakes')), the
   game log (K('glog')) and the archive (K('archive')) — through the existing pattern engine (radarMemory.patternStatuses).
   Rules (from the brief): never claim a pattern from one example; always show how many positions and games support a
   conclusion; separate "observed" (1 game), "possible tendency" (2 games) and "confirmed recurring weakness" (3+ games and
   still happening). No statistics are made up: every number below is a count of stored records.

   The cinema log K('cinema') only says what was watched and how the questions went. Mastery is NOT kept here:
   board questions go to the Chess Mastery System as GUIDED attempts (theatreProgress.guidedToMastery — watching or
   re-solving a position you have just seen never counts as independent), and "Remember this position" uses the
   Mastery System's own independent test on NEW positions. */
import { sqName } from '../games/chess';
import { cctl } from '../games/coach';
import { chances } from '../games/engine';
import { KINDS, patternStatuses, patternName, patternKey, gameOrder, kindOf, safeSet, feedDeck, labOf, type Arch } from '../games/radarMemory';
import { skillsOfRec, SKILL_BY_ID, loadBook } from '../games/radarMastery';
import { usableMistakes, gameContinuation, type Mistake } from './personal';
import { guidedToMastery } from './theatreProgress';
import { lessonsForSkill } from './lessonRegistry';
import type { Ev } from './lessonScript';
import type { AskResult } from './ChessLessonPlayer';

type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void };
type KF = (k: string) => string;

/* ======================== 🧠 My Game Insights ======================== */
export type Level = 'observed' | 'possible' | 'confirmed' | 'improving';
export const LEVEL_INFO: Record<Level, { icon: string; en: string; ja: string; note: string }> = {
  observed: { icon: '👁️', en: 'Observed', ja: '1回見られた', note: 'Seen in one game. One example is not a pattern.' },
  possible: { icon: '🧭', en: 'Possible tendency', ja: '傾向かも', note: 'Seen in two games. Worth watching, not yet proven.' },
  confirmed: { icon: '🎯', en: 'Confirmed recurring weakness', ja: '確かなくせ', note: 'Seen in three or more games and still happening.' },
  improving: { icon: '📈', en: 'Improving', ja: '改善中', note: 'It used to happen more often than it does now.' },
};
export type PatternInsight = { key: string; name: string; kind: string; icon: string; rule: string; think: string; n: number; games: number; status: string; statusText: string; level: Level; examples: Mistake[]; skills: string[]; lesson: { id: string; title: string } | null };
export type Insights = { games: number; positions: number; patterns: PatternInsight[]; phases: { rows: { phase: string; moves: number; serious: number; per10: number }[]; text: string; games: number } | null; gifts: { gifts: number; taken: number; games: number; text: string } | null };

export function levelOf(p: { games: number; status: string }): Level {
  if (p.status === 'improving' || p.status === 'corrected') return 'improving';
  if (p.games >= 3 && (p.status === 'active' || p.status === 'returned')) return 'confirmed';
  return p.games >= 2 ? 'possible' : 'observed';
}
const myPlies = (a: Arch) => { const startB = a.h && a.h.FEN && a.h.SetUp === '1' ? a.h.FEN.split(' ')[1] === 'b' : false; const n = a.san ? a.san.split(' ').length : 0; const out: number[] = []; for (let i = 0; i < n; i++) if (((i % 2 === 0) !== startB ? 'w' : 'b') === a.you) out.push(i); return out; };

export function gameInsights(store: Store, K: KF): Insights {
  const recs = store.get<any[]>(K('mistakes'), []); const log = store.get<any[]>(K('glog'), []); const arch = store.get<Arch[]>(K('archive'), []);
  const R = Array.isArray(recs) ? recs : []; const A = Array.isArray(arch) ? arch.filter(a => a && a.san) : [];
  const order = gameOrder(Array.isArray(log) ? log : [], R);
  const usable = usableMistakes(store, K, 400);
  const patterns: PatternInsight[] = patternStatuses(R, order).map(p => {
    const kind = p.key.split('|')[1]; const KI = KINDS[kind] || KINDS.positional;
    const ex: Mistake[] = []; const seen = new Set<string>(); for (const m of usable) if (m.key === p.key && !seen.has(m.rec.gid)) { seen.add(m.rec.gid); ex.push({ ...m, next: (() => { try { return gameContinuation(store, K, m, 1)[0] || ''; } catch { return ''; } })() } as any); if (ex.length >= 3) break; }
    const recOne = ex[0] ? ex[0].rec : R.find(r => r && patternKey(r) === p.key) || null;
    const skills = recOne ? skillsOfRec(recOne).filter(s => SKILL_BY_ID[s]) : [];
    const L = skills.map(s => lessonsForSkill(s)[0]).find(Boolean);
    return { key: p.key, name: patternName(p.key), kind, icon: KI.icon, rule: KI.rule, think: KI.think[0], n: p.n, games: p.games, status: p.status, statusText: p.text, level: levelOf(p), examples: ex, skills, lesson: L ? { id: L.id, title: `${L.icon} ${L.title}` } : null };
  });
  /* the phase profile: serious mistakes per 10 of YOUR moves in each phase (only with 3+ analysed games) */
  let phases: Insights['phases'] = null;
  if (A.length >= 3) {
    const NAME: Record<string, string> = { o: 'Opening', m: 'Middlegame', e: 'Endgame' }; const c: Record<string, { moves: number; serious: number }> = { o: { moves: 0, serious: 0 }, m: { moves: 0, serious: 0 }, e: { moves: 0, serious: 0 } };
    for (const a of A) for (const i of myPlies(a)) { const ph = (a.ph || '')[i]; if (!c[ph]) continue; c[ph].moves++; const L = labOf((a.lab || '')[i] || '-'); if (L === 'mistake' || L === 'blunder') c[ph].serious++; }
    const rows = (['o', 'm', 'e'] as const).map(k => ({ phase: NAME[k], moves: c[k].moves, serious: c[k].serious, per10: c[k].moves ? Math.round(100 * c[k].serious / c[k].moves) / 10 : 0 })).filter(r => r.moves > 0);
    const big = rows.filter(r => r.moves >= 10); const hi = big.slice().sort((a, b) => b.per10 - a.per10)[0]; const lo = big.slice().sort((a, b) => a.per10 - b.per10)[0];
    const text = hi && lo && hi !== lo && hi.serious >= 3 && hi.per10 >= 2 * Math.max(0.1, lo.per10) ? `Possible tendency: more serious mistakes in the ${hi.phase.toLowerCase()} (${hi.per10} per 10 moves) than in the ${lo.phase.toLowerCase()} (${lo.per10}).` : 'No clear difference between the phases yet — the numbers are too close or too small to say.';
    phases = { rows, text, games: A.length };
  }
  /* punishing their mistakes: the same rule as the Honest Coach report (their move drops ≥ 0.3 and ≥ 2 pawns) */
  let gifts: Insights['gifts'] = null; { let gN = 0, tN = 0; const games = new Set<string>();
    for (const a of A) { const mp = new Set(myPlies(a)); const s = a.you === 'w' ? 1 : -1; const N = a.san.split(' ').length; const ev = a.ev || [];
      for (let j = 0; j + 1 < N; j++) { if (mp.has(j) || !mp.has(j + 1)) continue; const b = ev[j], f = ev[j + 1], x = ev[j + 2]; if (b === undefined || f === undefined || x === undefined) continue;
        const drop = chances(b * -s) - chances(f * -s); if (drop < 0.3 || Math.abs(f - b) < 200) continue; gN++; games.add(a.id); if (chances(f * s) - chances(x * s) < 0.15) tN++; } }
    if (gN >= 2) gifts = { gifts: gN, taken: tN, games: games.size, text: `Your opponents made ${gN} big mistakes in ${games.size} game${games.size === 1 ? '' : 's'}. You took the chance ${tN} time${tN === 1 ? '' : 's'} (${Math.round(100 * tN / gN)}%).` }; }
  return { games: order.length, positions: R.length, patterns, phases, gifts };
}

/** the common mistake animated: the same pattern in 1–3 real games, side by side (the actual moves, then the warning
    sign that was on every board BEFORE the mistake — loose or attacked pieces counted from the real position) */
export function patternScript(P: PatternInsight): Ev[] {
  const ex = P.examples.slice(0, 3); if (!ex.length) return [];
  const ev: Ev[] = [];
  ex.forEach((m, b) => ev.push({ t: 'scene', fen: m.fen, board: b, par: b > 0, tag: 'g' } as Ev));
  ev.push({ t: 'say', text: ex.length > 1 ? `The same mistake in ${ex.length} different games: ${P.name}.` : `One example so far: ${P.name}. One game is not a pattern yet.`, tsu: 'detective' } as Ev);
  ex.forEach((m, b) => {
    const real = !!m.reply && (m as any).next === m.reply; /* the reply really played in that game (from the archive) */
    ev.push({ t: 'say', text: `Game ${b + 1}${m.date ? ` (${m.date})` : ''}: you played ${m.san}${m.reply ? (real ? `, and they answered ${m.reply}` : `; the analysis’ strongest reply is ${m.reply}${(m as any).next ? ` (in the game they played ${(m as any).next})` : ''}`) : ''}.`, tsu: 'look' } as Ev, { t: 'move', m: m.san, board: b, key: true, tag: 'g' } as Ev);
    if (m.reply) ev.push({ t: 'move', m: m.reply, board: b, key: true, tag: real ? 'g' : 'h' } as Ev);
  });
  ex.forEach((m, b) => { let sq: string[] = []; try { const F = cctl(m.fen); sq = [...new Set([...(F.weak || []), ...(F.loose || [])])].slice(0, 4).map(sqName); } catch { sq = []; }
    ev.push({ t: 'scene', fen: m.fen, board: b, par: b > 0, label: 'Before', tag: 'g' } as Ev); if (sq.length) ev.push({ t: 'hi', sq, c: 'yellow', board: b, par: true } as Ev); });
  ev.push({ t: 'say', text: `What these positions share: ${(KINDS[P.kind] || KINDS.positional).en.toLowerCase()}. Yellow = your pieces that were loose or attacked BEFORE you moved.`, tsu: 'explain' } as Ev,
    { t: 'say', text: `How to recognise it: ${P.think}`, tsu: 'idea' } as Ev, { t: 'say', text: `Rule: ${P.rule}`, tsu: 'trophy' } as Ev);
  return ev;
}

/* ======================== the cinema log + bridges ======================== */
export const CINEMA_KEY = 'cinema';
export type ChapterLog = { done: number; asks: number; ok: number; first: number; hints: number; last: number };
/** 🔍 Guided Discovery progress for one learning event: the clues found, done = every required clue tapped, q = the
    optional understanding check ('ok' answered right, 'try' answered after a wrong try, 'skip'). NOT mastery. */
export type DiscLog = { found: string[]; done: number; q: '' | 'ok' | 'try' | 'skip'; at: number };
export type GameLog = { views: number; last: number; chapters: Record<string, ChapterLog>; replays: { at: number; n: number; ok: number; first: number }[]; disc: Record<string, DiscLog> };
export type CinemaLog = { v: 1; games: Record<string, GameLog> };
const num = (x: any) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
export function loadCinemaLog(store: Store, K: KF): CinemaLog {
  const v: any = store.get(K(CINEMA_KEY), null); const games: Record<string, GameLog> = {};
  if (v && typeof v === 'object' && v.games && typeof v.games === 'object') for (const [gid, g] of Object.entries<any>(v.games)) { if (!g || typeof g !== 'object') continue;
    const ch: Record<string, ChapterLog> = {}; for (const [k, c] of Object.entries<any>(g.chapters || {})) if (c && typeof c === 'object') ch[k] = { done: num(c.done), asks: num(c.asks), ok: num(c.ok), first: num(c.first), hints: num(c.hints), last: num(c.last) };
    games[gid] = { views: num(g.views), last: num(g.last), chapters: ch, replays: Array.isArray(g.replays) ? g.replays.filter((r: any) => r && typeof r.at === 'number').slice(-20) : [], disc: readDisc(g.disc) }; }
  return { v: 1, games };
}
const saveLog = (store: Store, K: KF, L: CinemaLog) => safeSet(store, K(CINEMA_KEY), L, (x: any) => ({ ...x, games: Object.fromEntries(Object.entries(x.games).sort((a: any, b: any) => b[1].last - a[1].last).slice(0, 60)) })).ok;
const blankGame = (): GameLog => ({ views: 0, last: 0, chapters: {}, replays: [], disc: {} });
function readDisc(v: any): Record<string, DiscLog> {
  const out: Record<string, DiscLog> = {}; if (!v || typeof v !== 'object') return out;
  for (const [k, d] of Object.entries<any>(v)) if (d && typeof d === 'object') out[k] = { found: Array.isArray(d.found) ? d.found.filter((x: any) => typeof x === 'string').slice(0, 40) : [], done: d.done ? 1 : 0, q: ['ok', 'try', 'skip'].includes(d.q) ? d.q : '', at: num(d.at) };
  return out;
}
/** the stored discovery progress of one game (moment id → progress) */
export function loadDiscovery(store: Store, K: KF, gid: string): Record<string, DiscLog> { const g = loadCinemaLog(store, K).games[gid]; return g ? g.disc : {}; }
/** save one event's progress. A finished discovery stays finished (exploring again never takes it back). */
export function saveDiscovery(store: Store, K: KF, gid: string, id: string, p: { found: string[]; done: boolean; q?: DiscLog['q'] }, now = Date.now()): DiscLog {
  const L = loadCinemaLog(store, K); const g = L.games[gid] || blankGame(); const old = g.disc[id];
  const rec: DiscLog = { found: [...new Set([...(old ? old.found : []), ...p.found])].slice(0, 40), done: p.done || (old && old.done) ? 1 : 0, q: p.q || (old ? old.q : ''), at: now };
  g.disc = { ...g.disc, [id]: rec }; L.games[gid] = { ...g, last: now }; saveLog(store, K, L); return rec;
}
export function markCinemaView(store: Store, K: KF, gid: string, now = Date.now()) { const L = loadCinemaLog(store, K); const g = L.games[gid] || blankGame(); L.games[gid] = { ...g, views: g.views + 1, last: now }; saveLog(store, K, L); }
/** a chapter finished: log its questions; board questions become GUIDED Mastery attempts (own game, seen just now) */
export function recordChapter(store: Store, K: KF, gid: string, chapter: string, skills: string[], res: AskResult[], now = Date.now()): { guided: number } {
  const L = loadCinemaLog(store, K); const g = L.games[gid] || blankGame(); const c = g.chapters[chapter] || { done: 0, asks: 0, ok: 0, first: 0, hints: 0, last: 0 };
  g.chapters[chapter] = { done: c.done + 1, asks: c.asks + res.length, ok: c.ok + res.filter(r => r.ok).length, first: c.first + res.filter(r => r.firstTry).length, hints: c.hints + res.reduce((n, r) => n + r.hints, 0), last: now };
  L.games[gid] = { ...g, last: now }; saveLog(store, K, L);
  return guidedToMastery(store, K, `cinema-${gid}-${chapter}`, skills, res, now, true, '🎬 Game Cinema');
}
/** 🧪 Replay without hints: accuracy on positions from this game (seen before → guided, never independent) */
export function recordReplay(store: Store, K: KF, gid: string, skills: string[], res: AskResult[], now = Date.now()): { n: number; ok: number; first: number } {
  const L = loadCinemaLog(store, K); const g = L.games[gid] || blankGame(); const r = { at: now, n: res.length, ok: res.filter(x => x.ok && !x.shown).length, first: res.filter(x => x.firstTry).length };
  g.replays = [...g.replays, r].slice(-20); L.games[gid] = { ...g, last: now }; saveLog(store, K, L);
  guidedToMastery(store, K, `cinema-replay-${gid}`, skills, res, now, true, '🎬 Game Cinema');
  return r;
}
/** ➕ the game's serious mistakes into 🔁 Fix my blunders (the deck's own rules: cap 80, never a position twice) — at most 2 per game */
export function addGameToDeck(store: Store, K: KF, gid: string): number {
  const deck = store.get<any[]>(K('deck'), []); const recs = store.get<any[]>(K('mistakes'), []);
  const D = Array.isArray(deck) ? deck : []; const room = Math.max(0, 2 - D.filter((c: any) => c && c.game === gid).length); if (!room) return 0;
  const add = feedDeck(D, Array.isArray(recs) ? recs : [], [gid], room); if (add.length) store.set(K('deck'), [...D, ...add]); return add.length;
}
/** when the Mastery System will ask about a skill again (spaced repetition), for the takeaways card */
export function nextReview(store: Store, K: KF, skill: string, now = Date.now()): { due: number; text: string } | null {
  const st = loadBook(store, K).skills[skill]; if (!st || !st.due) return null; const days = Math.round((st.due - now) / 86400000);
  return { due: st.due, text: days <= 0 ? 'due now in 🏆 Chess Mastery' : days === 1 ? 'tomorrow in 🏆 Chess Mastery' : `in ${days} days in 🏆 Chess Mastery` };
}
export { kindOf };
