/* 🌌 Who sees the Tsukuba Learning Universe card (21 Nov 2026).
   Teacher-only by default. The teacher can switch it on for everyone (Teacher page → 🌌 Tsukuba Learning Universe).
   Stored as a section-style lock row "home#universe" (SQL 0009), so the switch works on every device:
     no row (SQL 0009 not run yet) → teacher only
     enabled = true                → teacher only
     enabled = false               → everyone
   Like the section locks, the row has a secret random code, so students can never type it open. */
import type { LockRow } from './locks';

export const UNIVERSE_LOCK = 'home#universe';
type LocksLike = { teacher: boolean; rows: Record<string, LockRow> } | null | undefined;

/** Is the Learning Universe open for students (ignores teacher status)? */
export function universeForStudents(L: LocksLike): boolean {
  if (!L) return false;
  const r = L.rows[UNIVERSE_LOCK];
  if (!r) return false;
  if (!r.enabled) return true;
  return !!r.open_until && new Date(r.open_until).getTime() > Date.now();
}
/** Teacher always sees it (unless previewing as a student); students only when the teacher switched it on. */
export function universeVisible(L: LocksLike, previewing: boolean): boolean {
  if (L && L.teacher && !previewing) return true;
  return universeForStudents(L);
}

/** 🗺️ World Gateway (Nov 2026): direct links into one view of the Learning Universe. Additive only:
     #/universe          → the universe view, as before (and any unknown sub-path falls back to it)
     #/universe/rivers   → the universe view, scrolled to the 🐸 Living Learning Rivers
     #/universe/map      → 🗺️ Curriculum Map
     #/universe/network  → 🕸️ Skill Network
   (#/microscope[/id] is unchanged.) */
export type UniverseLanding = { view: 'universe' | 'network' | 'map'; focus: 'rivers' | null };
export const UNIVERSE_SUBROUTES = ['rivers', 'map', 'network'] as const;
export function universeLanding(sub?: string | null): UniverseLanding {
  if (sub === 'map') return { view: 'map', focus: null };
  if (sub === 'network') return { view: 'network', focus: null };
  if (sub === 'rivers') return { view: 'universe', focus: 'rivers' };
  return { view: 'universe', focus: null };
}
