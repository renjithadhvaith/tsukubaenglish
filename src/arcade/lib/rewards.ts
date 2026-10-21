import { store, today, rand, Item } from './core';

export type Rarity = 'common' | 'rare' | 'legendary';
export const THEMES: { name: string; common: string[]; rare: string[]; legendary: string[] }[] = [
  { name: 'Animals', common: ['🐶', '🐱', '🐰', '🐻', '🐼', '🐸', '🐧', '🐥'], rare: ['🦊', '🦉', '🐙'], legendary: ['🦄'] },
  { name: 'Food', common: ['🍎', '🍌', '🍙', '🍕', '🍩', '🍦', '🍓', '🍪'], rare: ['🍣', '🍜', '🧁'], legendary: ['🎂'] },
  { name: 'Space', common: ['⭐', '🌙', '☀️', '🌍', '☁️', '🌈', '⚡', '❄️'], rare: ['🪐', '☄️', '🛸'], legendary: ['🚀'] },
  { name: 'Sports', common: ['⚽', '⚾', '🏀', '🎾', '🏐', '🏓', '🏸', '⛳'], rare: ['🥇', '🏆', '🎽'], legendary: ['👑'] },
  { name: 'Japan', common: ['🗻', '🎏', '🎋', '🍡', '🏮', '🎎', '🌸', '🍵'], rare: ['⛩️', '🏯', '🎌'], legendary: ['🐉'] },
];
export const ALL_STICKERS = THEMES.flatMap(t => [...t.common, ...t.rare, ...t.legendary]);
export function rarityOf(e: string): Rarity {
  for (const t of THEMES) { if (t.legendary.includes(e)) return 'legendary'; if (t.rare.includes(e)) return 'rare'; }
  return 'common';
}
type Book = { owned: Record<string, number>; coins: number };
export const getBook = (): Book => store.get<Book>('stickers', { owned: {}, coins: 0 });
export function rollSticker(minRare = false): { e: string; rarity: Rarity; dup: boolean } {
  const r = Math.random();
  let rarity: Rarity = r < 0.05 ? 'legendary' : r < 0.3 ? 'rare' : 'common';
  if (minRare && rarity === 'common') rarity = Math.random() < 0.15 ? 'legendary' : 'rare';
  const e = rand(THEMES.flatMap(t => t[rarity]));
  const b = getBook(); const dup = !!b.owned[e];
  b.owned[e] = (b.owned[e] || 0) + 1; if (dup) b.coins += 1;
  store.set('stickers', b);
  return { e, rarity, dup };
}
export function buySticker(e: string): boolean {
  const b = getBook(); if (b.coins < 10 || b.owned[e]) return false;
  b.coins -= 10; b.owned[e] = 1; store.set('stickers', b); return true;
}

/* Leitner boxes: 1 daily, 2 every 2 days, 3 every 4, 4 every 7, 5 every 14 */
const GAP = [0, 1, 2, 4, 7, 14];
type Srs = Record<string, { b: number; due: number }>;
export function srsRecord(gid: string, word: string, correct: boolean) {
  const m = store.get<Srs>('srs.' + gid, {}); const cur = m[word] || { b: 1, due: today() };
  const b = correct ? Math.min(5, cur.b + 1) : 1;
  m[word] = { b, due: today() + GAP[b] }; store.set('srs.' + gid, m);
}
export function srsPick(gid: string, items: Item[], n: number): Item[] {
  const m = store.get<Srs>('srs.' + gid, {}); const t = today();
  const due = items.filter(i => m[i.w] && m[i.w].due <= t).sort((a, b) => m[a.w].b - m[b.w].b);
  const fresh = items.filter(i => !m[i.w]);
  const later = items.filter(i => m[i.w] && m[i.w].due > t);
  const out: Item[] = []; const pics = new Set<string>(); const words = new Set<string>();
  for (const list of [due, shuffleCopy(fresh), shuffleCopy(later)]) {
    for (const it of list) { if (out.length >= n) break; if (pics.has(it.p) || words.has(it.w)) continue; pics.add(it.p); words.add(it.w); out.push(it); }
  }
  return out;
}
function shuffleCopy<T>(a: T[]) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

/* Streak with one automatic freeze per week */
type Streak = { last: number; count: number; freezeWeek: number };
export const getStreak = (): Streak => store.get<Streak>('streak', { last: -99, count: 0, freezeWeek: -1 });
export function streakNow(): number {
  const s = getStreak(); const t = today();
  if (s.last === t || s.last === t - 1) return s.count;
  if (s.last === t - 2 && s.freezeWeek !== Math.floor(t / 7)) return s.count;
  return 0;
}
export function streakDone(): number {
  const s = getStreak(); const t = today(); const wk = Math.floor(t / 7);
  if (s.last === t) return s.count;
  if (s.last === t - 1) s.count += 1;
  else if (s.last === t - 2 && s.freezeWeek !== wk) { s.count += 1; s.freezeWeek = wk; }
  else s.count = 1;
  s.last = t; store.set('streak', s); return s.count;
}
export const dailyDoneToday = () => store.get<number>('daily.done', -1) === today();
export const markDailyDone = () => store.set('daily.done', today());

/* New-game ribbon for 14 days after first seen */
export function isNewGame(id: string): boolean {
  const m = store.get<Record<string, number>>('seen', {});
  if (m[id] === undefined) { m[id] = today(); store.set('seen', m); }
  return today() - m[id] < 14;
}
