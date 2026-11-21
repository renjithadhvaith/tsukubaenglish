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
