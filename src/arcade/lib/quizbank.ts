/* 🧠 Teacher-added quiz questions (🔑 Teacher → 🧠 Quiz questions).
   Kept in Lovable Cloud (table quiz_questions, migration 0005) so every tablet gets them; a copy is cached
   on the device so the games work offline. Rows of kind 'hide' hide one built-in question.
   📦 GitHub copy: after each change the app (published site only) calls the Lovable Cloud function quiz-to-github,
   which rewrites data/teacherQuiz.ts in GitHub. When the database has no rows (Lovable preview = empty test
   database, or a fresh copy of the code) the app uses that file instead, so the questions are always there. */
import { getClient } from './tracking';
import { store } from './core';
import { setCustomQuiz, quizKey, type EsQ } from '../data/esQuiz';
import { TEACHER_QUIZ } from '../data/teacherQuiz';

export type QRow = { id: string; kind: 'q' | 'hide'; grade: string; unit: string; question: string; ja: string; answer: string; wrong: string[]; pic: string };
const KEY = 'quiz.custom';
let rows: QRow[] = [];
let loaded = false; let version = 0;
const listeners = new Set<() => void>();

function apply(list: QRow[]) {
  if (!list.length && Array.isArray(TEACHER_QUIZ) && TEACHER_QUIZ.length) list = TEACHER_QUIZ as QRow[]; // 📦 the GitHub copy
  rows = list;
  const qs: EsQ[] = []; const hide: string[] = [];
  list.forEach(r => {
    if (r.unit === '__diary' || r.unit === '__cfg' || r.unit === '__pron') return;
    if (r.kind === 'hide') { hide.push(quizKey({ g: r.grade, u: r.unit, q: r.question, ...(r.pic ? { pic: r.pic } : {}) })); return; }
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
if (typeof window !== 'undefined') { fromCache(); if (!loaded || !rows.length) apply([]); }

export const customVersion = () => version;
export const customRows = () => rows;
export function onCustomChange(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; }

const missing = (e: any) => !!e && (e.code === '42P01' || e.code === 'PGRST205' || /does not exist|could not find the table|schema cache/i.test(e.message || ''));
export type Status = 'ok' | 'missing' | 'offline' | 'nocloud';
let last: Status = 'ok'; export const lastStatus = () => last;
let inflight: Promise<Status> | null = null; let lastAt = 0;

/** Reads every teacher question, 1,000 at a time. The cloud returns at most 1,000 rows per request whatever
    .limit() says, so one request silently lost every question after the 1,000th (audit A3). */
export async function fetchQuizRows(c: any, page = 1000, max = 20000): Promise<{ rows: unknown[]; error: any }> {
  const rows: unknown[] = [];
  for (let from = 0; from < max; from += page) {
    const { data, error } = await c.from('quiz_questions').select('id,kind,grade,unit,question,ja,answer,wrong,pic')
      .order('created_at', { ascending: true }).order('id', { ascending: true }).range(from, from + page - 1);
    if (error) return { rows: [], error };
    const part = Array.isArray(data) ? data : [];
    rows.push(...part);
    if (part.length < page) break;
  }
  return { rows, error: null };
}
/** fetch the latest teacher questions (at most every 30 s unless forced) */
export function refreshCustom(force = false): Promise<Status> {
  if (typeof window === 'undefined') return Promise.resolve('ok');
  fromCache();
  if (inflight) return inflight;
  if (!force && Date.now() - lastAt < 30000) return Promise.resolve(last);
  inflight = (async (): Promise<Status> => {
    try {
      const c = await getClient(); if (!c) return (last = 'nocloud');
      const { rows, error } = await fetchQuizRows(c);
      if (error) return (last = missing(error) ? 'missing' : 'offline');
      const list = rows as QRow[];
      store.set(KEY, list); apply(list); lastAt = Date.now(); return (last = 'ok');
    } catch { return (last = 'offline'); } finally { setTimeout(() => { inflight = null; }, 0); }
  })();
  return inflight;
}

/* 📦 GitHub copy (see the top of this file) */
export type GhState = { s: 'idle' | 'saving' | 'ok' | 'unchanged' | 'no-token' | 'preview' | 'error' | 'guard'; at?: number; msg?: string; count?: number; link?: string };
let gh: GhState = { s: 'idle' }; const ghL = new Set<() => void>();
export const ghState = () => gh; export function onGh(f: () => void) { ghL.add(f); return () => { ghL.delete(f); }; }
const setGh = (v: GhState) => { gh = v; ghL.forEach(f => { try { f(); } catch { /* ignore */ } }); };
/** the Lovable preview uses a separate, empty test database: never sync from there */
export const isPreviewSite = () => { try { const h = location.hostname; return /lovableproject\.com$|^id-preview--|^preview--|localhost|127\.0\.0\.1/.test(h); } catch { return true; } };
let ghT: any = 0;
/** copy all teacher questions into GitHub now (force = allow the copy to get much smaller) */
export async function saveToGitHub(force = false): Promise<GhState> {
  if (isPreviewSite() && !force) { setGh({ s: 'preview' }); return gh; }
  const c: any = await getClient(); if (!c || !c.functions) { setGh({ s: 'error', msg: 'Lovable Cloud is not connected.' }); return gh; }
  setGh({ s: 'saving' });
  try {
    const { data, error } = await c.functions.invoke('quiz-to-github', { body: { force } });
    if (error) { setGh({ s: 'error', msg: /not found|404|failed to send/i.test(String(error.message || '')) ? 'The function quiz-to-github is not set up yet.' : String(error.message || error) }); return gh; }
    if (data?.ok) setGh({ s: data.unchanged ? 'unchanged' : 'ok', at: Date.now(), count: data.count, link: data.commit || '' });
    else if (data?.reason === 'no-token') setGh({ s: 'no-token' });
    else if (data?.reason === 'shrink-guard') setGh({ s: 'guard', msg: `GitHub has ${data.before} rows, the database only ${data.now}.` });
    else setGh({ s: 'error', msg: String(data?.reason || 'unknown') + (data?.detail ? ': ' + data.detail : '') });
  } catch (e: any) { setGh({ s: 'error', msg: String(e?.message || e) }); }
  return gh;
}
/** after a change: wait 4 s (more changes may follow), then copy once */
function syncSoon() { if (isPreviewSite()) return; clearTimeout(ghT); ghT = setTimeout(() => { saveToGitHub(); }, 4000); }

/** same question? (capitals, extra spaces and curly quotes don't count; the database uses the same rule) */
export const normQ = (q: string) => String(q || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').trim().replace(/\s+/g, ' ').toLowerCase();
let added = 0; /** how many rows the last addCustom really added (repeats are skipped by the database) */
export const lastAdded = () => added;
/** add questions; returns null when saved, or a message for the teacher. The same question is never saved twice. */
export async function addCustom(list: Omit<QRow, 'id'>[]): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  added = 0;
  // never send the same question twice, and skip the ones already saved
  const have = new Set(rows.map(r => r.kind + '|' + r.grade + '|' + r.unit + '|' + normQ(r.question) + '|' + (r.pic || '')));
  const send = list.filter(r => { const k = r.kind + '|' + r.grade + '|' + r.unit + '|' + normQ(r.question) + '|' + (r.pic || ''); if (have.has(k)) return false; have.add(k); return true; });
  for (let i = 0; i < send.length; i += 200) {
    const part = send.slice(i, i + 200);
    let { data, error } = await c.from('quiz_questions').upsert(part, { onConflict: 'qkey', ignoreDuplicates: true }).select('id');
    // before migration 0006 there is no qkey rule yet: add normally (the app's own repeat check above still applies)
    if (error && (error.code === '42P10' || error.code === '42703' || /qkey|on conflict|unique or exclusion/i.test(error.message || ''))) {
      ({ data, error } = await c.from('quiz_questions').insert(part).select('id'));
    }
    if (error) return missing(error) ? 'MISSING' : (error.message || 'Could not save.');
    added += Array.isArray(data) ? data.length : part.length;
  }
  await refreshCustom(true); if (added) syncSoon(); return null;
}
export async function updateCustom(id: string, patch: Partial<QRow>): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  const { error } = await c.from('quiz_questions').update(patch).eq('id', id);
  if (error) return missing(error) ? 'MISSING' : (error.message || 'Could not save.');
  await refreshCustom(true); syncSoon(); return null;
}
/** 🖼️ give many saved questions a picture in one go (one refresh + one GitHub copy at the end).
    A row that would become a copy of another saved question (same words + picture) is skipped, see lastPicSkipped(). */
let picSkipped = 0; export const lastPicSkipped = () => picSkipped;
export async function setPics(list: { id: string; pic: string }[]): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  picSkipped = 0;
  for (const x of list) {
    const { error } = await c.from('quiz_questions').update({ pic: x.pic }).eq('id', x.id);
    if (error) { if ((error as any).code === '23505') { picSkipped++; continue; } return missing(error) ? 'MISSING' : (error.message || 'Could not save.'); }
  }
  await refreshCustom(true); syncSoon(); return null;
}
export async function deleteCustom(ids: string[]): Promise<string | null> {
  const c = await getClient(); if (!c) return 'Lovable Cloud is not connected.';
  for (const id of ids) {
    const { error } = await c.from('quiz_questions').delete().eq('id', id);
    if (error) return missing(error) ? 'MISSING' : (error.message || 'Could not delete.');
  }
  await refreshCustom(true); syncSoon(); return null;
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
