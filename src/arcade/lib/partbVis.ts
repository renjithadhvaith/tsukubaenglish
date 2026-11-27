/* 🌟 Part B Classroom Features — Teacher ON/OFF Switchboard & Visibility Guard
   - All 7 Part B features default to ON so teachers & classes can enjoy them immediately,
     and the teacher can turn any individual feature OFF/ON from the 🔑 Teacher page.
   - Synced in localStorage ("partb.flags") AND across classroom tablets via a sentinel row
     in public.quiz_questions (kind='hide', grade='g5', unit='__cfg', question='__partb_flags'),
     which is readable by anon + authenticated and writable by the teacher (is_owner()) with zero DB migrations. */

import { useEffect, useState } from 'react';
import { store } from './core';
import { getClient } from './tracking';

export type PartBId =
  | 'voicemirror'
  | 'teachtsunagi'
  | 'treasurejar'
  | 'silentenglish'
  | 'liedetector'
  | 'tomo'
  | 'diary';

export interface PartBMeta {
  id: PartBId;
  emoji: string;
  name: string;
  ja: string;
  desc: string;
}

export const PARTB_LIST: readonly PartBMeta[] = [
  { id: 'voicemirror', emoji: '🎙️', name: 'Voice Mirror', ja: '声のミラー', desc: 'Waveform race against the American voice + slow-motion stress replay (device-only audio).' },
  { id: 'teachtsunagi', emoji: '🧑‍🏫', name: 'Students Teach Tsunagi', ja: 'ツナギに教えよう', desc: 'Tsunagi says a unit sentence with 1 mistake; the class shouts the fix and teaches her!' },
  { id: 'treasurejar', emoji: '💎', name: 'Wrong Answers Are Treasure', ja: 'まちがいは宝もの', desc: 'Wrong answers drop gems into a class jar + Teacher Friday Reveal mystery & retry game.' },
  { id: 'silentenglish', emoji: '🤫', name: 'Silent English', ja: 'サイレント英語', desc: 'Pictures, gestures & Tsunagi poses only — students say the English before the card reveals.' },
  { id: 'liedetector', emoji: '🤥', name: 'Lie Detector', ja: 'うそ発見器', desc: '1 picture + 3 Tsunagi sentences (1 lie). Spot the lie, say the truth, or write a lie for classmates.' },
  { id: 'tomo', emoji: '👻', name: 'The Invisible Student (Tomo)', ja: '見えない生徒トモ', desc: 'Empty desk on TV: reading together brings Tomo into view to reply! Includes mic & tap modes.' },
  { id: 'diary', emoji: '📔', name: 'Tsunagi’s Diary', ja: 'ツナギのにっき', desc: '1 diary page per unit with 2–3 hidden mistakes to fix, collected into each class’s Supabase storybook.' },
] as const;

export type PartBFlags = Record<PartBId, boolean>;

const STORE_KEY = 'partb.flags';
const DEFAULT_FLAGS: PartBFlags = {
  voicemirror: true,
  teachtsunagi: true,
  treasurejar: true,
  silentenglish: true,
  liedetector: true,
  tomo: true,
  diary: true,
};

let currentFlags: PartBFlags = { ...DEFAULT_FLAGS, ...store.get<Partial<PartBFlags>>(STORE_KEY, {}) };
let cloudLoaded = false;
const subs = new Set<() => void>();

function notify() {
  subs.forEach(fn => {
    try { fn(); } catch { /* ignore */ }
  });
}

export function isPartBId(id: string): id is PartBId {
  return Object.prototype.hasOwnProperty.call(DEFAULT_FLAGS, id);
}

export function getPartBFlags(): PartBFlags {
  currentFlags = { ...DEFAULT_FLAGS, ...store.get<Partial<PartBFlags>>(STORE_KEY, {}) };
  return currentFlags;
}

export function partbEnabled(id: string): boolean {
  if (!isPartBId(id)) return true;
  return getPartBFlags()[id] !== false;
}

/** True if this person can see/open the Part B feature right now (teachers always unless in Student Preview; students only when ON). */
export function partbVisible(
  id: string,
  L: { teacher?: boolean } | null | undefined,
  previewing = false,
): boolean {
  if (!isPartBId(id)) return true;
  if (L?.teacher && !previewing) return true;
  return partbEnabled(id);
}

/** Pull teacher Part B toggles from Supabase sentinel row once per session. */
export async function refreshPartBFlags(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const c = await getClient();
    if (!c) return;
    const { data, error } = await c
      .from('quiz_questions')
      .select('wrong')
      .eq('kind', 'hide')
      .eq('unit', '__cfg')
      .eq('question', '__partb_flags')
      .maybeSingle();
    if (error || !data || !Array.isArray(data.wrong) || !data.wrong[0]) return;
    const parsed = JSON.parse(String(data.wrong[0])) as Partial<PartBFlags>;
    if (parsed && typeof parsed === 'object') {
      currentFlags = { ...DEFAULT_FLAGS, ...parsed };
      store.set(STORE_KEY, currentFlags);
      notify();
    }
  } catch {
    /* offline or no cloud */
  }
}

/** Save a Part B feature toggle locally and sync to Supabase when the teacher is signed in. */
export async function setPartBFlag(id: PartBId, on: boolean): Promise<void> {
  const next: PartBFlags = { ...getPartBFlags(), [id]: !!on };
  currentFlags = next;
  store.set(STORE_KEY, next);
  notify();

  try {
    const c = await getClient();
    if (!c) return;
    const payload = [JSON.stringify(next)];
    const existing = await c
      .from('quiz_questions')
      .select('id')
      .eq('kind', 'hide')
      .eq('unit', '__cfg')
      .eq('question', '__partb_flags')
      .maybeSingle();
    if (existing.data?.id) {
      await c.from('quiz_questions').update({ wrong: payload }).eq('id', existing.data.id);
    } else {
      await c.from('quiz_questions').insert({
        kind: 'hide',
        grade: 'g5',
        unit: '__cfg',
        question: '__partb_flags',
        ja: '',
        answer: '',
        wrong: payload,
        pic: '',
      });
    }
  } catch {
    /* local toggle still works immediately */
  }
}

export function usePartBFlags(): PartBFlags {
  const [flags, setFlags] = useState<PartBFlags>(() => getPartBFlags());
  useEffect(() => {
    if (!cloudLoaded) {
      cloudLoaded = true;
      void refreshPartBFlags();
    }
    const fn = () => setFlags({ ...getPartBFlags() });
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  }, []);
  return flags;
}
