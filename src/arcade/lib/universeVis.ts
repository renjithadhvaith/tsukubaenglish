/* 🌌 Who sees the Tsukuba Learning Universe card (21 Nov 2026).
   Teacher-only by default. The teacher can switch it on for everyone (Teacher page → 🌌 Tsukuba Learning Universe).
   Stored as a section-style lock row "home#universe" (SQL 0009), so the switch works on every device:
     no row (SQL 0009 not run yet) → teacher only
     enabled = true                → teacher only
     enabled = false               → everyone
   Like the section locks, the row has a secret random code, so students can never type it open. */
import type { LockRow } from './locks';
/* a friend pass is saved as ua.pass in localStorage (lib/pass.tsx); read it directly so this file stays light */
const passOn = (): boolean => { try { const p = JSON.parse(localStorage.getItem('unitarcade.ua.pass') || 'null'); return !!p && p.until > Date.now(); } catch { return false; } };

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
  if (passOn()) return true; /* 🎟️ friend pass: everything open */
  return universeForStudents(L);
}

/** 🗺️ World Gateway (Nov 2026): the Learning Universe opens at its entrance, the paper World Gateway, and every
   other view keeps a direct link:
     #/universe          → 🗺️ World Gateway (the entrance; also where the Home card's "Explore" goes)
     #/universe/explore  → 🌌 the grade islands overview (what #/universe showed before), with the rivers below it
     #/universe/rivers   → the same overview, scrolled to the 🐸 Living Learning Rivers
     #/universe/map      → 🗺️ Curriculum Map
     #/universe/network  → 🕸️ Skill Network
   Any unknown sub-path falls back to the entrance. #/microscope[/id] (🔬 Hidden English) is unchanged. */
export type UniverseLanding = { view: 'world' | 'universe' | 'network' | 'map'; focus: 'rivers' | null };
export const UNIVERSE_SUBROUTES = ['explore', 'rivers', 'map', 'network'] as const;
export function universeLanding(sub?: string | null): UniverseLanding {
  if (sub === 'explore') return { view: 'universe', focus: null };
  if (sub === 'map') return { view: 'map', focus: null };
  if (sub === 'network') return { view: 'network', focus: null };
  if (sub === 'rivers') return { view: 'universe', focus: 'rivers' };
  return { view: 'world', focus: null };
}
