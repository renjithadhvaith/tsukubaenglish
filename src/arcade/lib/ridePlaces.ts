/* 🚲 Tsukuba 3D Ride — Editable School & Town Places (Teacher-Configurable + Per-School Presets + Supabase Sync)
   Allows the teacher to customize town place names per school (e.g. "elementary school" -> "Midorino Elementary School",
   "station" -> "Midorino Station", "park" -> "Doho Park"), toggle places on/off, add local spots, and switch school presets.
   Synced via localStorage ("ride3d.places") AND Supabase sentinel row in public.quiz_questions
   (kind='hide', grade='g5', unit='__cfg', question='__ride3d_places') so every student tablet rides through the same town! */

import { useEffect, useState } from 'react';
import { store, type Item } from './core';
import { getClient } from './tracking';

export interface CustomAddedPlace {
  id: string;
  w: string;
  p: string;
}

export interface RideTownProfile {
  id: string;
  name: string;
  renames: Record<string, string>; // lowercased base word -> custom display/spoken name
  hidden: string[];                // lowercased base words hidden by teacher
  added: CustomAddedPlace[];       // extra local spots added by teacher
}

export interface RidePlacesState {
  activeId: string;
  profiles: Record<string, RideTownProfile>;
}

export const CANONICAL_TOWN_PLACES: readonly { w: string; p: string; ja: string; landmark?: boolean }[] = [
  { w: 'elementary school', p: '🏫', ja: '小学校' },
  { w: 'junior high school', p: '🏢', ja: '中学校' },
  { w: 'park', p: '🌳', ja: '公園' },
  { w: 'station', p: '🚉', ja: '駅' },
  { w: 'library', p: '📚', ja: '図書館' },
  { w: 'museum', p: '🏛️', ja: '博物館・美術館' },
  { w: 'hospital', p: '🏥', ja: '病院' },
  { w: 'post office', p: '🏤', ja: '郵便局' },
  { w: 'police station', p: '🚓', ja: '警察署' },
  { w: 'fire station', p: '🚒', ja: '消防署' },
  { w: 'supermarket', p: '🛒', ja: 'スーパーマーケット' },
  { w: 'convenience store', p: '🏪', ja: 'コンビニ' },
  { w: 'bookstore', p: '📖', ja: '本屋・書店' },
  { w: 'restaurant', p: '🍴', ja: 'レストラン' },
  { w: 'bakery', p: '🥖', ja: 'パン屋' },
  { w: 'flower shop', p: '💐', ja: '花屋' },
  { w: 'shrine', p: '⛩️', ja: '神社' },
  { w: 'temple', p: '🛕', ja: 'お寺' },
  { w: 'castle', p: '🏯', ja: 'お城' },
  { w: 'church', p: '⛪', ja: '教会' },
  { w: 'aquarium', p: '🐠', ja: '水族館' },
  { w: 'stadium', p: '🏟️', ja: 'スタジアム' },
  { w: 'zoo', p: '🦓', ja: '動物園' },
  { w: 'amusement park', p: '🎢', ja: '遊園地' },
  { w: 'Space Center', p: '🚀', ja: '宇宙センター（ランドマーク）', landmark: true },
  { w: 'Expo Center', p: '🔭', ja: 'エキスポセンター（ランドマーク）', landmark: true },
] as const;

const STORE_KEY = 'ride3d.places';
const CLOUD_UNIT = '__cfg';
const CLOUD_Q = '__ride3d_places';

function emptyProfile(id: string, name: string): RideTownProfile {
  return { id, name, renames: {}, hidden: [], added: [] };
}

const DEFAULT_STATE: RidePlacesState = {
  activeId: 'default',
  profiles: {
    default: emptyProfile('default', 'Default Town'),
  },
};

function sanitizeState(raw: unknown): RidePlacesState {
  if (!raw || typeof raw !== 'object') return structuredCloneFallback(DEFAULT_STATE);
  const obj = raw as Partial<RidePlacesState>;
  const profiles: Record<string, RideTownProfile> = {};
  if (obj.profiles && typeof obj.profiles === 'object') {
    for (const [k, v] of Object.entries(obj.profiles)) {
      if (!v || typeof v !== 'object') continue;
      const renames: Record<string, string> = {};
      if (v.renames && typeof v.renames === 'object') {
        for (const [rk, rv] of Object.entries(v.renames)) {
          const clean = String(rv ?? '').trim().slice(0, 48);
          if (clean) renames[rk.toLowerCase()] = clean;
        }
      }
      const hidden = Array.isArray(v.hidden)
        ? v.hidden.map(x => String(x).toLowerCase().trim()).filter(Boolean)
        : [];
      const added: CustomAddedPlace[] = Array.isArray(v.added)
        ? v.added
            .filter(a => a && typeof a.w === 'string' && a.w.trim().length > 0)
            .map(a => ({
              id: String(a.id || Math.random().toString(36).slice(2, 9)),
              w: String(a.w).trim().slice(0, 48),
              p: String(a.p || '🏫').trim() || '🏫',
            }))
        : [];
      profiles[k] = {
        id: k,
        name: String(v.name || k).trim().slice(0, 40) || 'School Town',
        renames,
        hidden,
        added,
      };
    }
  }
  if (!profiles['default']) {
    profiles['default'] = emptyProfile('default', 'Default Town');
  }
  const activeId = obj.activeId && profiles[obj.activeId] ? obj.activeId : 'default';
  return { activeId, profiles };
}

function structuredCloneFallback<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

let currentState: RidePlacesState = sanitizeState(store.get<unknown>(STORE_KEY, null));
let cloudLoaded = false;
const subs = new Set<() => void>();

function notify() {
  subs.forEach(fn => {
    try { fn(); } catch { /* ignore */ }
  });
}

/* 🛠️ 27 Nov 2026 fix: return the SAME object until the saved data really changes. A fresh object on every
   render made Tsukuba 3D Ride think the town had changed, rebuild it, re-render, and freeze after Start. */
let lastRaw: string | null = null;
export function getRidePlacesState(): RidePlacesState {
  const raw = store.get<unknown>(STORE_KEY, currentState);
  let key: string; try { key = JSON.stringify(raw); } catch { key = ''; }
  if (key && key === lastRaw) return currentState;
  currentState = sanitizeState(raw);
  lastRaw = key || null;
  return currentState;
}

export function getActiveRideProfile(): RideTownProfile {
  const s = getRidePlacesState();
  return s.profiles[s.activeId] || s.profiles['default'] || emptyProfile('default', 'Default Town');
}

export function countProfileCustomizations(p: RideTownProfile | null | undefined): number {
  if (!p) return 0;
  return Object.keys(p.renames).length + p.added.length + p.hidden.length;
}

/** Resolve the customized name for a base textbook place word (e.g. "elementary school" -> "Midorino Elementary School"). */
export function resolvePlaceName(baseWord: string, profile: RideTownProfile | null | undefined): string {
  if (!profile) return baseWord;
  const key = baseWord.toLowerCase().trim();
  const direct = profile.renames[key]?.trim();
  if (direct) return direct;
  // If fallback DEFAULT_PLACES uses "school" and teacher renamed "elementary school", apply it seamlessly
  if (key === 'school' && profile.renames['elementary school']?.trim()) {
    return profile.renames['elementary school']!.trim();
  }
  return baseWord;
}

/** Natural English article helper:
    - Unedited lowercase textbook words ("elementary school", "park", "station") keep "the " so 100% of pre-recorded
      American Kokoro clips ("Let's go to the elementary school.") match byte-for-byte!
    - Capitalized proper names of schools, parks, stations, shrines, temples, castles, churches & shops
      ("Midorino Elementary School", "Midorino Station", "Doho Park") omit "the" for natural English! */
export function placeWithArticle(w: string): string {
  const t = String(w || '').trim();
  if (!t) return '';
  if (/^the\s+/i.test(t)) return t;
  if (/^[a-z]/.test(t)) return 'the ' + t;
  if (
    /\b(school|academy|gakuen|high|college|university|kindergarten|park|koen|station|shrine|jingu|temple|castle|church|mall|mart|eleven|lawson|familymart|aeon|iias|costco|starbucks|mcdonald'?s)\b$/i.test(
      t,
    )
  ) {
    return t;
  }
  return 'the ' + t;
}

/** Pull saved Tsukuba 3D Ride place customizations from Supabase once per session. */
export async function refreshRidePlaces(): Promise<RidePlacesState> {
  if (typeof window === 'undefined') return getRidePlacesState();
  try {
    const c = await getClient();
    if (!c) return getRidePlacesState();
    const { data, error } = await c
      .from('quiz_questions')
      .select('wrong')
      .eq('kind', 'hide')
      .eq('unit', CLOUD_UNIT)
      .eq('question', CLOUD_Q)
      .maybeSingle();
    if (!error && data && Array.isArray(data.wrong) && data.wrong[0]) {
      const parsed = sanitizeState(JSON.parse(String(data.wrong[0])));
      currentState = parsed;
      store.set(STORE_KEY, parsed);
      notify();
    }
  } catch {
    /* offline or local mode */
  }
  return currentState;
}

/** Persist Tsukuba 3D Ride place customizations locally and sync to Supabase when teacher is signed in. */
export async function saveRidePlacesState(nextRaw: RidePlacesState): Promise<boolean> {
  const next = sanitizeState(nextRaw);
  currentState = next;
  store.set(STORE_KEY, next);
  notify();

  try {
    const c = await getClient();
    if (!c) return false;
    const payload = [JSON.stringify(next)];
    const existing = await c
      .from('quiz_questions')
      .select('id')
      .eq('kind', 'hide')
      .eq('unit', CLOUD_UNIT)
      .eq('question', CLOUD_Q)
      .maybeSingle();
    if (existing.data?.id) {
      const { error } = await c.from('quiz_questions').update({ wrong: payload }).eq('id', existing.data.id);
      return !error;
    }
    const { error } = await c.from('quiz_questions').insert({
      kind: 'hide',
      grade: 'g5',
      unit: CLOUD_UNIT,
      question: CLOUD_Q,
      ja: '',
      answer: '',
      wrong: payload,
      pic: '',
    });
    return !error;
  } catch {
    return false;
  }
}

export function resetActiveProfilePlaces(): Promise<boolean> {
  const s = structuredCloneFallback(getRidePlacesState());
  const cur = s.profiles[s.activeId];
  if (cur) {
    cur.renames = {};
    cur.hidden = [];
    cur.added = [];
  }
  return saveRidePlacesState(s);
}

/** Merge unit town items with CANONICAL_TOWN_PLACES so the editor shows the current unit's places first! */
export function editablePlaceCatalog(unitItems?: Item[]): Array<{ w: string; p: string; ja: string; landmark?: boolean }> {
  const seen = new Set<string>();
  const out: Array<{ w: string; p: string; ja: string; landmark?: boolean }> = [];
  const skip = /^(house|bus stop|home)$/i;
  const isPic = (p: string) => !!p && !p.startsWith('#') && !/^[A-Za-z]/.test(p);

  if (unitItems && unitItems.length) {
    for (const it of unitItems) {
      if (!/town|places/i.test(it.group || '') || !isPic(it.p) || skip.test(it.w)) continue;
      const k = it.w.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ w: it.w, p: it.p, ja: it.j || '' });
    }
  }

  for (const c of CANONICAL_TOWN_PLACES) {
    const k = c.w.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ ...c });
  }
  return out;
}

export function useRidePlaces(): { state: RidePlacesState; profile: RideTownProfile } {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!cloudLoaded) {
      cloudLoaded = true;
      void refreshRidePlaces();
    }
    const fn = () => setTick(t => t + 1);
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  }, []);
  const state = getRidePlacesState();
  const profile = state.profiles[state.activeId] || state.profiles['default']!;
  return { state, profile };
}
