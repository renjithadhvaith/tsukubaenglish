/* 🧠 Teacher-added quiz questions (🔑 Teacher → 🧠 Quiz questions).
   Kept in Lovable Cloud (table quiz_questions, migration 0005) so every tablet gets them; a copy is cached
   on the device so the games work offline. Rows of kind 'hide' hide one built-in question. */
import { getClient } from './tracking';
import { store } from './core';
import { setCustomQuiz, quizKey, type EsQ } from '../data/esQuiz';

export type QRow = { id: string; kind: 'q' | 'hide'; grade: string; unit: string; question: string; ja: string; answer: string; wrong: string[]; pic: string };
const KEY = 'quiz.custom';
let rows: QRow[] = [];
let loaded = false; let version = 0;
const listeners = new Set<() => void>();

function apply(list: QRow[]) {
  rows = list;
  const qs: EsQ[] = []; const hide: string[] = [];
  list.forEach(r => {
    if (r.kind === 'hide') {
      const k: { g: string; u: string; q: string; pic?: string } = { g: r.grade, u: r.unit, q: r.question };
      if (r.pic) k.pic = r.pic;
      hide.push(quizKey(k)); return;
    }
    const x = (r.wrong || []).filter(Boolean);
    if (!r.question || !r.answer || x.length < 2) return;
    const q: EsQ = { g: r.grade, u: r.unit || '', q: r.question, ja: r.ja || '', a: r.answer, x, id: r.id };
    if (r.pic) q.pic = r.pic;
    qs.push(q);
  });
  setCustomQuiz(qs, hide); version++;
  listeners.forEach(f => { try { f(); } catch { /* ignore */ } });
}
function fromCache() { if (loaded) return; loaded = true; try { const c = store.get<QRow[]>(KEY, []); if (Array.isArray(c) && c.length) apply(c); } catch { /* ignore */ } }
if (typeof window !== 'undefined') fromCache();

export const customVersion = () => version;
export const customRows = () => rows;
export function onCustomChange(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; }

const missing = (e: any) => !!e && (e.code === '42P01' || e.code === 'PGRST205' || /does not exist|could not find the table|schema cache/i.test(e.message || ''));
export type Status = 'ok' | 'missing' | 'offline' | 'nocloud';
let last: Status = 'ok'; export const lastStatus = () => last;
let inflight: Promise<Status> | null = null; let lastAt = 0;

/** fetch the latest teacher questions (at most every 30 s unless forced) */
export function refreshCustom(force = false): Promise<Status> {
  if (typeof window === 'undefined') return Promise.resolve('ok');
  fromCache();
  if (inflight) return inflight;
  if (!force && Date.now() - lastAt < 30000) return Promise.resolve(last);
  inflight = (async (): Promise<Status> => {
    try {
      const c = await getClient(); if (!c) return (last = 'nocloud');
      const { data, error } = await c.from('quiz_questions').select('id,kind,grade,unit,question,ja,answer,wrong,pic').order('created_at', { ascending: true }).limit(5000);
      if (error) return (last = missing(error) ? 'missing' : 'offline');
      const list = (Array.isArray(data) ? data : []) as QRow[];
      store.set(KEY, list); apply(list); lastAt = Date.now(); return (last = 'ok');
    } catch { return (last = 'offline'); } finally { setTimeout(() => { inflight = null; }, 0); }
  })();
  return inflight;
}

/** add questions; returns null when saved, or a message for the teacher */
export async function addCustom(list: Omit<QRow, 'id'>[]): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  for (let i = 0; i < list.length; i += 200) {
    const { error } = await c.from('quiz_questions').insert(list.slice(i, i + 200));
    if (error) return missing(error) ? 'MISSING' : (error.message || 'Could not save.');
  }
  await refreshCustom(true); return null;
}
export async function updateCustom(id: string, patch: Partial<QRow>): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  const { error } = await c.from('quiz_questions').update(patch).eq('id', id);
  if (error) return missing(error) ? 'MISSING' : (error.message || 'Could not save.');
  await refreshCustom(true); return null;
}
export async function deleteCustom(ids: string[]): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  for (const id of ids) {
    const { error } = await c.from('quiz_questions').delete().eq('id', id);
    if (error) return missing(error) ? 'MISSING' : (error.message || 'Could not delete.');
  }
  await refreshCustom(true); return null;
}

/** blunder checks for one question (empty list = fine) */
export function checkQ(q: { q: string; a: string; x: string[]; pic?: string }): string[] {
  const e: string[] = []; const opts = [q.a, ...q.x].map(s => s.trim()); const low = opts.map(s => s.toLowerCase());
  if (!q.q.trim()) e.push('No question.');
  if (!q.a.trim()) e.push('No right answer.');
  if (q.x.filter(s => s.trim()).length < 2) e.push('Needs 2 or 3 wrong answers.');
  if (q.x.length > 3) e.push('Only 3 wrong answers are used.');
  if (new Set(low).size !== low.length) e.push('Two options are the same.');
  if (q.q.length > 300) e.push('Question is too long (300 letters max).');
  if (opts.some(o => o.length > 120)) e.push('An answer is too long (120 letters max).');
  if (q.pic && q.pic.length > 32) e.push('Picture: one emoji only.');
  return e;
}
