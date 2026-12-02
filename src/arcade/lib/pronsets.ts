// @ts-nocheck -- checked by pronstudio.test.tsx
/* 🗣️ Pronunciation Studio sets: the teacher's pasted textbook sentences for one grade/unit.
   Zero-migration storage, the same way as Tsunagi's Diary and the Part B switches:
     public.quiz_questions row  kind='hide', grade=<gid>, unit='__pron', question='__pron:<uid>:<set id>', wrong=[json]
   Every tablet can read them (students open the share link), only the teacher account can write.
   A copy is kept on the device (works offline), and the GitHub copy (data/teacherQuiz.ts) carries them too,
   so a fresh copy of the code or the preview still has them. */
import { store } from './core';
import { getClient } from './tracking';
import { customRows, saveToGitHub, isPreviewSite } from './quizbank';

export type PronSet = { id: string; g: string; u: string; title: string; lines: string[]; fix: Record<string, string>; at: number };
const KEY = 'pron.sets';
const UNIT = '__pron';
const tag = (u: string, id: string) => `__pron:${u}:${id}`;

const local = (): PronSet[] => { const l = store.get<PronSet[]>(KEY, []); return Array.isArray(l) ? l : []; };
const saveLocal = (l: PronSet[]) => store.set(KEY, l);
function parseRow(r: any): PronSet | null {
  try { const x = JSON.parse(String(r.wrong?.[0] || '')); if (x && Array.isArray(x.lines)) return { ...x, g: r.grade, fix: x.fix || {} }; } catch { /* ignore */ }
  return null;
}
function merge(a: PronSet[], b: PronSet[]): PronSet[] {
  const m = new Map<string, PronSet>(); [...a, ...b].forEach(s => { const k = s.g + '/' + s.u + '/' + s.id; const o = m.get(k); if (!o || (s.at || 0) >= (o.at || 0)) m.set(k, s); });
  return [...m.values()].sort((x, y) => (x.at || 0) - (y.at || 0));
}
/** sets for this grade + unit (device copy at once; the cloud fills in when it answers) */
export function localSets(g: string, u: string): PronSet[] {
  const fromGit = (customRows() || []).filter((r: any) => r.unit === UNIT).map(parseRow).filter(Boolean) as PronSet[];
  return merge(fromGit, local()).filter(s => s.g === g && s.u === u && !(s as any).gone);
}
export async function fetchSets(g: string, u: string): Promise<PronSet[]> {
  try {
    const c = await getClient(); if (c) {
      const { data, error } = await c.from('quiz_questions').select('grade,question,wrong').eq('kind', 'hide').eq('unit', UNIT).eq('grade', g);
      if (!error && Array.isArray(data)) {
        const cloud = data.map(parseRow).filter(Boolean) as PronSet[];
        const ids = new Set(cloud.map(s => s.u + '/' + s.id));
        // the cloud is the truth for this grade: forget device sets the teacher deleted elsewhere (keep unsaved new ones)
        const keep = local().filter(s => s.g !== g || ids.has(s.u + '/' + s.id) || (s as any).pending);
        saveLocal(merge(keep, cloud));
      }
    }
  } catch { /* offline: device copy */ }
  return localSets(g, u);
}
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/** save (add or replace). Returns null when it reached the cloud, or a message (it is still kept on this device). */
export async function saveSet(s: PronSet): Promise<string | null> {
  const set = { ...s, at: Date.now() };
  saveLocal(merge(local().filter(x => !(x.g === set.g && x.u === set.u && x.id === set.id)), [{ ...set, pending: true } as any]));
  try {
    const c = await getClient(); if (!c) return 'Saved on this device only (no cloud connection).';
    const body = { kind: 'hide', grade: set.g, unit: UNIT, question: tag(set.u, set.id), ja: set.title.slice(0, 80), answer: '', wrong: [JSON.stringify({ id: set.id, u: set.u, title: set.title, lines: set.lines, fix: set.fix, at: set.at })], pic: '' };
    const ex = await c.from('quiz_questions').select('id').eq('kind', 'hide').eq('unit', UNIT).eq('question', body.question).maybeSingle();
    const { error } = ex.data?.id ? await c.from('quiz_questions').update({ wrong: body.wrong, ja: body.ja, grade: body.grade }).eq('id', ex.data.id) : await c.from('quiz_questions').insert(body);
    if (error) return 'Saved on this device only. The cloud said: ' + (error.message || 'no permission (sign in as the teacher)');
    saveLocal(merge(local().filter(x => !(x.g === set.g && x.u === set.u && x.id === set.id)), [set]));
    if (!isPreviewSite()) setTimeout(() => { void saveToGitHub(); }, 3000);
    return null;
  } catch (e: any) { return 'Saved on this device only (' + String(e?.message || e) + ').'; }
}
export async function deleteSet(s: PronSet): Promise<string | null> {
  saveLocal(local().filter(x => !(x.g === s.g && x.u === s.u && x.id === s.id)).concat([{ ...s, gone: true, at: Date.now() } as any]));
  try {
    const c = await getClient(); if (!c) return null;
    const { error } = await c.from('quiz_questions').delete().eq('kind', 'hide').eq('unit', UNIT).eq('question', tag(s.u, s.id));
    if (error) return error.message || 'Could not delete in the cloud.';
    if (!isPreviewSite()) setTimeout(() => { void saveToGitHub(); }, 3000);
  } catch { /* offline */ }
  return null;
}
