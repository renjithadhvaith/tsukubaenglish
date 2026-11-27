/* 📔 Tsunagi's Diary — Per-Class Storybook Cloud Persistence (Zero-Migration Supabase + Local Mirror)
   - Stores each class's unlocked & fixed diary pages (e.g. "5-1", "5-2", "7-1") in localStorage ("tsu.diary")
     AND syncs with Supabase:
       1. Primary store (readable by ALL devices including anon tablets, writable by teacher):
          public.quiz_questions row with kind='hide', unit='__diary', question='__diary:<classKey>', wrong=[json].
       2. Student completion log fallback (writable by signed-in students):
          public.answers row with game='__diary', word='<gid>/<uid>', correct=true (filtered out of Teacher Stats). */

import { store } from './core';
import { getClient } from './tracking';
import { SCHOOLS } from '../data/schools';

export interface ClassDiaryProgress {
  /** unitKey ("g5/u5") -> sorted list of fixed mistake indices */
  fixedByUnit: Record<string, number[]>;
  /** unitKey ("g5/u5") -> ISO date completed */
  completedUnits: Record<string, string>;
}

export type DiaryStoreMap = Record<string, ClassDiaryProgress>;

const DIARY_KEY = 'tsu.diary';
const CLASS_KEY = 'tsu.diary.class';

function emptyProgress(): ClassDiaryProgress {
  return { fixedByUnit: {}, completedUnits: {} };
}

export function getActiveDiaryClass(): string {
  return store.get<string>(CLASS_KEY, '5-1') || '5-1';
}

export function setActiveDiaryClass(classKey: string): void {
  const clean = String(classKey || '').trim() || '5-1';
  store.set(CLASS_KEY, clean);
}

export function getLocalDiaryForClass(classKey: string): ClassDiaryProgress {
  const all = store.get<DiaryStoreMap>(DIARY_KEY, {});
  return all[classKey] || emptyProgress();
}

function saveLocalDiaryForClass(classKey: string, prog: ClassDiaryProgress): void {
  const all = store.get<DiaryStoreMap>(DIARY_KEY, {});
  all[classKey] = prog;
  store.set(DIARY_KEY, all);
}

function mergeProgress(a: ClassDiaryProgress, b: ClassDiaryProgress): ClassDiaryProgress {
  const fixedByUnit: Record<string, number[]> = { ...a.fixedByUnit };
  for (const [uk, arr] of Object.entries(b.fixedByUnit || {})) {
    const merged = Array.from(new Set([...(fixedByUnit[uk] || []), ...arr])).sort((x, y) => x - y);
    fixedByUnit[uk] = merged;
  }
  const completedUnits: Record<string, string> = {
    ...a.completedUnits,
    ...b.completedUnits,
  };
  return { fixedByUnit, completedUnits };
}

function gradeForClassKey(classKey: string): string {
  const m = /([3-9])\s*[-組]/.exec(classKey);
  return m ? `g${m[1]}` : 'g5';
}

/** Default list of classes + any discovered in Supabase students / diary rows. */
export async function loadDiaryClasses(gidHint = 'g5'): Promise<string[]> {
  const gNum = Number(gidHint.replace(/\D/g, '')) || 5;
  const tag = SCHOOLS[0]?.short ? `${SCHOOLS[0].short} ` : '';
  const defaults = [1, 2, 3, 4].map(c => `${tag}${gNum}-${c}`);
  const localKeys = Object.keys(store.get<DiaryStoreMap>(DIARY_KEY, {}));
  const set = new Set<string>([getActiveDiaryClass(), ...defaults, ...localKeys]);

  try {
    const c = await getClient();
    if (c) {
      const [qRes, stuRes] = await Promise.all([
        c.from('quiz_questions').select('question').eq('kind', 'hide').eq('unit', '__diary'),
        c.from('students').select('class_name').limit(500),
      ]);
      if (Array.isArray(qRes.data)) {
        for (const r of qRes.data) {
          const q = String(r.question || '');
          if (q.startsWith('__diary:')) {
            const ck = q.slice('__diary:'.length).trim();
            if (ck) set.add(ck);
          }
        }
      }
      if (Array.isArray(stuRes.data)) {
        for (const s of stuRes.data) {
          const ck = String((s as { class_name?: string }).class_name || '').trim();
          if (ck) set.add(ck);
        }
      }
    }
  } catch {
    /* offline */
  }
  return Array.from(set).filter(Boolean).sort();
}

/** Load and merge class diary progress from local cache + Supabase cloud. */
export async function fetchClassDiary(classKey: string): Promise<ClassDiaryProgress> {
  let local = getLocalDiaryForClass(classKey);
  try {
    const c = await getClient();
    if (!c) return local;
    const qTag = `__diary:${classKey}`;
    const { data } = await c
      .from('quiz_questions')
      .select('wrong')
      .eq('kind', 'hide')
      .eq('unit', '__diary')
      .eq('question', qTag)
      .maybeSingle();
    if (data && Array.isArray(data.wrong) && data.wrong[0]) {
      const remote = JSON.parse(String(data.wrong[0])) as ClassDiaryProgress;
      if (remote && typeof remote === 'object') {
        local = mergeProgress(local, remote);
        saveLocalDiaryForClass(classKey, local);
      }
    }
  } catch {
    /* offline fallback */
  }
  return local;
}

/** Record fixed mistake(s) on a unit diary page for a class and sync to Supabase. */
export async function recordDiaryFix(params: {
  classKey: string;
  unitKey: string;
  mistakeIdx: number;
  totalMistakes: number;
}): Promise<ClassDiaryProgress> {
  const { classKey, unitKey, mistakeIdx, totalMistakes } = params;
  const cur = getLocalDiaryForClass(classKey);
  const prevFixed = cur.fixedByUnit[unitKey] || [];
  const nextFixed = Array.from(new Set([...prevFixed, mistakeIdx])).sort((a, b) => a - b);
  const completed = nextFixed.length >= totalMistakes;
  const next: ClassDiaryProgress = {
    fixedByUnit: { ...cur.fixedByUnit, [unitKey]: nextFixed },
    completedUnits: completed
      ? { ...cur.completedUnits, [unitKey]: cur.completedUnits[unitKey] || new Date().toISOString().slice(0, 10) }
      : { ...cur.completedUnits },
  };
  saveLocalDiaryForClass(classKey, next);

  try {
    const c = await getClient();
    if (!c) return next;
    const qTag = `__diary:${classKey}`;
    const payload = [JSON.stringify(next)];
    const grade = gradeForClassKey(classKey);

    const existing = await c
      .from('quiz_questions')
      .select('id,wrong')
      .eq('kind', 'hide')
      .eq('unit', '__diary')
      .eq('question', qTag)
      .maybeSingle();

    if (existing.data?.id) {
      let merged = next;
      if (Array.isArray(existing.data.wrong) && existing.data.wrong[0]) {
        try {
          merged = mergeProgress(JSON.parse(String(existing.data.wrong[0])) as ClassDiaryProgress, next);
          saveLocalDiaryForClass(classKey, merged);
        } catch { /* keep next */ }
      }
      const { error } = await c.from('quiz_questions').update({ wrong: [JSON.stringify(merged)] }).eq('id', existing.data.id);
      if (!error) return merged;
    } else {
      const { error } = await c.from('quiz_questions').insert({
        kind: 'hide',
        grade,
        unit: '__diary',
        question: qTag,
        ja: '',
        answer: '',
        wrong: payload,
        pic: '',
      });
      if (!error) return next;
    }

    /* Signed-in student fallback when not teacher owner: log completion to answers (filtered from stats) */
    if (completed) {
      const { data: sData } = await c.auth.getSession();
      const uid = sData?.session?.user?.id;
      if (uid) {
        const [g = 'g5', u = 'u1'] = unitKey.split('/');
        await c.from('answers').insert({
          user_id: uid,
          grade: g,
          unit: u,
          game: '__diary',
          word: `${classKey}:${unitKey}`,
          correct: true,
        });
      }
    }
  } catch {
    /* local progress preserved */
  }
  return next;
}
