// @ts-nocheck -- bridges the ts-nocheck mastery modules; checked in theatreProgress.test.ts
/* 🎭 The theatre's memory and its bridge to the Chess Mastery System.
   - K('theatre') is a small per-profile log (which lessons were watched / completed, prediction results). It lives under
     the same profile prefix as every other Blunder Radar key, so students on one device never see each other's data,
     it is included in the 💾 backup, and the 📈 dashboard reset clears it. It is NOT a second mastery system.
   - Mastery goes through radarMastery.ts only:
       opening a lesson      → a 'discover' attempt (ignored by mastery: watching is not proof);
       board questions in a lesson (find the move / tap the square) → 'guided' attempts via applyItems (recorded, but
                               never "independent", and they schedule the first independent test for tomorrow);
       "Have I really learned it?" → the Mastery System's own independent test on NEW positions (TaskPlayer, no hints),
                               scored by applyItems exactly like a test started from 🏆 Chess Mastery.
   Choice questions ("what do these forks have in common?") stay in the theatre log only. */
import { loadBook, saveBook, recordAttempt, applyItems, tasksFor, SKILL_BY_ID, CATS, DAY, fenKey, assess, type QueueItem } from '../games/radarMastery';
import { safeSet } from '../games/radarMemory';
import type { AskResult } from './ChessLessonPlayer';

type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void };
export const THEATRE_KEY = 'theatre';
export type LessonLog = { views: number; done: number; asks: number; ok: number; first: number; hints: number; last: number };
export type TheatreLog = { v: 1; lessons: Record<string, LessonLog>; personal: Record<string, { views: number; done: number; last: number }>; proofs: { at: number; skill: string; n: number; ok: number }[] };
const empty = (): TheatreLog => ({ v: 1, lessons: {}, personal: {}, proofs: [] });
const num = (x: any) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
export function loadLog(store: Store, K: (k: string) => string): TheatreLog {
  const v: any = store.get(K(THEATRE_KEY), null); if (!v || typeof v !== 'object') return empty();
  const lessons: Record<string, LessonLog> = {}; for (const [k, l] of Object.entries<any>(v.lessons || {})) if (l && typeof l === 'object') lessons[k] = { views: num(l.views), done: num(l.done), asks: num(l.asks), ok: num(l.ok), first: num(l.first), hints: num(l.hints), last: num(l.last) };
  const personal: TheatreLog['personal'] = {}; for (const [k, l] of Object.entries<any>(v.personal || {})) if (l && typeof l === 'object') personal[k] = { views: num(l.views), done: num(l.done), last: num(l.last) };
  const proofs = Array.isArray(v.proofs) ? v.proofs.filter((p: any) => p && SKILL_BY_ID[p.skill]).slice(-60) : [];
  return { v: 1, lessons, personal, proofs };
}
const save = (store: Store, K: (k: string) => string, L: TheatreLog) => safeSet(store, K(THEATRE_KEY), L, (x: any) => ({ ...x, proofs: x.proofs.slice(-20), personal: Object.fromEntries(Object.entries(x.personal).slice(-100)) })).ok;
const blank = (): LessonLog => ({ views: 0, done: 0, asks: 0, ok: 0, first: 0, hints: 0, last: 0 });

/** a lesson (or a personal lesson) was opened: log it; for curated lessons, a Discover attempt per skill (once a day) */
export function markViewed(store: Store, K: (k: string) => string, id: string, skills: string[], now = Date.now(), personal = false) {
  const L = loadLog(store, K);
  if (personal) { const p = L.personal[id] || { views: 0, done: 0, last: 0 }; L.personal[id] = { ...p, views: p.views + 1, last: now }; }
  else { const l = L.lessons[id] || blank(); L.lessons[id] = { ...l, views: l.views + 1, last: now }; }
  save(store, K, L);
  let book = loadBook(store, K); const day = Math.floor(now / DAY);
  for (const s of skills) if (SKILL_BY_ID[s]) book = recordAttempt(book, { id: `th-${id}-${s}-${day}`, skill: s, ex: `theatre:${id}`, at: now, stage: 'discover', ok: true, hints: 0, tries: 1, ms: 0, own: personal });
  saveBook(store, K, book);
}
/** a lesson was completed: log the predictions; board questions become guided Mastery attempts (never independent) */
export function markDone(store: Store, K: (k: string) => string, id: string, skills: string[], res: AskResult[], now = Date.now(), personal = false): { guided: number } {
  const L = loadLog(store, K);
  if (personal) { const p = L.personal[id] || { views: 0, done: 0, last: 0 }; L.personal[id] = { ...p, done: p.done + 1, last: now }; }
  else { const l = L.lessons[id] || blank(); L.lessons[id] = { ...l, done: l.done + 1, last: now, asks: l.asks + res.length, ok: l.ok + res.filter(r => r.ok).length, first: l.first + res.filter(r => r.firstTry).length, hints: l.hints + res.reduce((n, r) => n + r.hints, 0) }; }
  save(store, K, L);
  return guidedToMastery(store, K, id, skills, res, now, personal);
}
/** board questions (find the move / tap the square) → GUIDED attempts in the Chess Mastery System (never independent:
    the student has just watched the idea). Shared by the theatre and 🎬 My Game Cinema. Choice questions are not sent. */
export function guidedToMastery(store: Store, K: (k: string) => string, id: string, skills: string[], res: AskResult[], now = Date.now(), own = false, label = '🎭 Lesson Theatre'): { guided: number } {
  const board = res.filter(r => (r.kind === 'move' || r.kind === 'square') && r.fen);
  const bySkill = new Map<string, AskResult[]>(); for (const r of board) { const s = r.skill && SKILL_BY_ID[r.skill] ? r.skill : skills.find(x => SKILL_BY_ID[x]); if (!s) continue; (bySkill.get(s) || bySkill.set(s, []).get(s)!).push(r); }
  let book = loadBook(store, K); let n = 0;
  bySkill.forEach((list, skill) => {
    const area = CATS[SKILL_BY_ID[skill].cat].area;
    const it: QueueItem = { id: `theatre-${id}-${skill}`, kind: 'guided', skill, stage: 'guided', n: list.length, min: 0, why: label.replace(/^\S+\s/, ''), label, hints: true, priority: 0 };
    const items = list.map(r => ({ id: `${id}-${r.id}`, kind: r.kind === 'move' ? 'best' : 'threat', area, fen: r.fen, own, ok: r.ok && !r.shown, hints: r.hints, tries: r.tries, ms: r.ms, skillId: skill }));
    book = applyItems(book, it, items as any, now); n += items.length;
  });
  if (n) saveBook(store, K, book);
  return { guided: n };
}
/** the independent test for "Have I really learned it?": the Mastery System's own exercises for the skill, without any
    position the student just watched (compared by position key) */
export function proofTasks(store: Store, K: (k: string) => string, skill: string, avoidFens: string[], n = 3, now = Date.now()) {
  const recs = store.get<any[]>(K('mistakes'), []); const book = loadBook(store, K);
  const it: QueueItem = { id: `theatre-test-${skill}`, kind: 'test', skill, stage: 'independent', n: n + 3, min: 6, why: 'Have I really learned it?', label: `🧪 ${SKILL_BY_ID[skill] ? SKILL_BY_ID[skill].en : skill}`, hints: false, priority: 0 };
  const avoid = new Set(avoidFens.map(f => { try { return fenKey(f); } catch { return f; } }));
  const tasks = tasksFor(it, { recs, book, now }).filter(t => !avoid.has(fenKey(t.fen))).slice(0, n);
  return { it: { ...it, n: tasks.length }, tasks };
}
export function saveProof(store: Store, K: (k: string) => string, it: QueueItem, items: any[], now = Date.now()) {
  let book = loadBook(store, K); book = applyItems(book, it, items, now); saveBook(store, K, book);
  const L = loadLog(store, K); L.proofs.push({ at: now, skill: it.skill, n: items.length, ok: items.filter((x: any) => x.ok && x.hints === 0).length }); save(store, K, L);
  return assess(book.skills[it.skill], now, null);
}
