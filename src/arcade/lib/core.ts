import { requiredAt } from './arrays';
import { DATA } from '../data/units';
import { picQuestion } from '../data/quizFix';
export { DATA };

export type Item = { w: string; p: string; j: string; price?: number; group: string };
export type WordSet = { name: string; items: Item[] };
export type Resolved = { G: any; u: any; sets: WordSet[]; sents: string[]; mix: boolean; text: string; edited: boolean };

const PREFIX = 'unitarcade.';
export const store = {
  get<T>(k: string, d: T): T {
    try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : (JSON.parse(v) as T); } catch { return d; }
  },
  set(k: string, v: any) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  del(k: string) { try { localStorage.removeItem(PREFIX + k); } catch { /* ignore */ } },
};

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = requiredAt(r, i); r[i] = requiredAt(r, j); r[j] = t; }
  return r;
}
export const rand = <T,>(a: T[]): T => requiredAt(a, Math.floor(Math.random() * a.length));
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

export function parseText(text: string): WordSet[] {
  const sets: WordSet[] = [];
  let cur: WordSet | null = null;
  String(text || '').split(/\r?\n/).forEach(raw => {
    const line = raw.trim();
    if (!line) return;
    if (line[0] === '#') { cur = { name: line.replace(/^#+\s*/, '') || 'Words', items: [] }; sets.push(cur); return; }
    let parts = line.indexOf('\t') >= 0 ? line.split('\t') : line.indexOf('|') >= 0 ? line.split('|') : line.split(',');
    parts = parts.map(s => s.trim());
    if (!parts[0]) return;
    if (!cur) { cur = { name: 'Words', items: [] }; sets.push(cur); }
    const price = parts[3] !== undefined && parts[3] !== '' && !isNaN(Number(parts[3])) ? Number(parts[3]) : undefined;
    cur.items.push({ w: parts[0], p: parts[1] || parts[0], j: parts[2] || '', ...(price === undefined ? {} : { price }), group: cur.name });
  });
  return sets.filter(s => s.items.length);
}

export const gradeOf = (gid: string) => DATA.find(g => g.id === gid);

export function unitContent(gid: string, u: any) {
  const o: any = store.get('edit.' + gid + '.' + u.id, null);
  const text = o && typeof o.text === 'string' ? o.text : u.text;
  const sents: string[] = o && Array.isArray(o.sents) ? o.sents : u.sents;
  return { text, sents, sets: parseText(text), edited: !!o };
}

export const unitLabel = (u: any) => (u.n === 'Talk' ? 'Talk Tools' : u.id === 'mix' ? 'Grade Mix' : 'Unit ' + u.n);
export const lockIdFor = (gid: string, uid: string) => gid + '/' + uid;
export const MIX = { id: 'mix', n: '★', title: 'Grade Mix', emoji: '🌈', goal: 'Words and sentences from every unit in this book.' };

export function unitsOf(gid: string): any[] {
  const G = gradeOf(gid); if (!G) return [];
  const list: any[] = G.units.slice();
  if (!list.some((u: any) => u.review)) list.push(MIX);
  return list;
}

export function resolveUnit(gid: string, uid: string): Resolved | null {
  const G = gradeOf(gid); if (!G) return null;
  let u: any = G.units.find((x: any) => x.id === uid);
  const isMix = uid === 'mix' || (u && u.review);
  if (isMix) {
    const sets: WordSet[] = []; const sents: string[] = [];
    G.units.forEach((x: any) => {
      if (x.review) return;
      const c = unitContent(gid, x);
      const items = c.sets.flatMap(s => s.items);
      if (items.length) sets.push({ name: unitLabel(x) + ': ' + x.title, items });
      sents.push(...c.sents);
    });
    if (!u) u = MIX;
    return { G, u, sets, sents, mix: true, text: '', edited: false };
  }
  if (!u) return null;
  const c = unitContent(gid, u);
  return { G, u, sets: c.sets, sents: c.sents, mix: false, text: c.text, edited: c.edited };
}

export function dedupeWords(items: Item[]): Item[] {
  const seen = new Set<string>();
  return items.filter(it => { const k = it.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
}
export function poolFrom(R: Resolved, setIdx: number): Item[] {
  const src = setIdx < 0 || !R.sets[setIdx] ? R.sets.flatMap(s => s.items) : R.sets[setIdx].items;
  return dedupeWords(src);
}
/** Pick up to n items with all-different pictures. `include` (if given) is always first in the result list before shuffling. */
/* kinds of items, so a question and its wrong answers match: 🎨 colours (picture "#9AA0A6"), 🔤 letters (S | ☀️ | sun), words */
export const isColorItem = (it?: Item | null) => !!it && typeof it.p === 'string' && it.p.startsWith('#');
export const isLetterItem = (it?: Item | null) => !!it && /^[A-Za-z]$/.test(it.w || '') && /^[A-Za-z][A-Za-z \-]+$/.test(it.j || '');
export const itemKind = (it?: Item | null) => (isColorItem(it) ? 'color' : isLetterItem(it) ? 'letter' : 'word');
/** the question under a picture: "Who is this?" for a person, "What color is this?" for a colour … (data/quizFix.ts) */
export const whatQ = (it?: Item | null) => picQuestion(it);
const PW = new WeakMap<Item, Item>();
/** an alphabet item (S | ☀️ | sun) as its picture word ("sun"), for picture → word questions; other items unchanged */
export function picWord(it: Item): Item {
  if (!isLetterItem(it)) return it;
  let v = PW.get(it); if (!v) { v = { ...it, w: it.j, j: '' }; PW.set(it, v); } return v;
}
export function pickDistinct(items: Item[], n: number, include?: Item): Item[] {
  const out: Item[] = []; const pics = new Set<string>();
  if (include) { out.push(include); pics.add(include.p); }
  const k = include ? itemKind(include) : '';
  const pool = shuffle(items); // same kind first (colours with colours, letters with letters), then anything
  for (const pass of [0, 1]) for (const it of pool) {
    if (out.length >= n) break;
    if (pass === 0 && k && itemKind(it) !== k) continue;
    if (it === include || pics.has(it.p) || (include && it.w.toLowerCase() === include.w.toLowerCase())) continue;
    pics.add(it.p); out.push(it);
  }
  return out;
}
export const distinctPicCount = (items: Item[]) => new Set(items.map(i => i.p)).size;
export const isSimpleWord = (w: string) => /^[A-Za-z]{3,}$/.test(w);

export function allItemsEverywhere(): Item[] {
  const out: Item[] = [];
  DATA.forEach((G: any) => G.units.forEach((u: any) => { if (!u.review) unitContent(G.id, u).sets.forEach(s => out.push(...s.items)); }));
  return out;
}
export function allLockIds(): string[] {
  const ids: string[] = [];
  DATA.forEach((G: any) => { ids.push(G.id); unitsOf(G.id).forEach(u => ids.push(lockIdFor(G.id, u.id))); });
  return ids;
}

export function starsFor(score: number, total: number): number {
  if (!total) return 0;
  const p = score / total;
  return p >= 1 ? 3 : p >= 0.8 ? 2 : p >= 0.6 ? 1 : 0;
}
export function bestStars(key: string): number { return (store.get<Record<string, number>>('stars', {}))[key] || 0; }
export function saveStars(key: string, n: number) {
  const m = store.get<Record<string, number>>('stars', {});
  if ((m[key] || 0) < n) { m[key] = n; store.set('stars', m); }
}
export function unitStars(gid: string, uid: string): number {
  const m = store.get<Record<string, number>>('stars', {});
  const pre = gid + '/' + uid + '/';
  return Object.keys(m).filter(k => k.startsWith(pre)).reduce((a, k) => a + (m[k] ?? 0), 0);
}
