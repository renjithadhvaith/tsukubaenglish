/* Section (tab) locks: one lock per grade per tab, id "g5#fun".
   Row missing (SQL 0004 not run yet) → the section is open, so nothing changes before then.
   enabled=false → open for everyone. enabled=true → closed, unless open_until is in the future.
   Section locks have secret random codes, so students can never type them open. */
import type { LockRow } from './locks';
import { TABS } from '../games/meta';
import type { Tab } from '../games/meta';

export const TAB_SLUG: Record<Tab, string> = {
  'Warm up': 'warmup', Listen: 'listen', Sounds: 'sounds', Speak: 'speak', 'Read & Write': 'readwrite',
  Sentences: 'sentences', 'Think!': 'think', Team: 'team', Activities: 'activities', Fun: 'fun',
};
export const tabLockId = (gid: string, tab: Tab): string => gid + '#' + TAB_SLUG[tab];
export const isTabLock = (id: string): boolean => id.includes('#');

type LocksLike = { ready: boolean; teacher: boolean; rows: Record<string, LockRow> };
/** Is this section open for the class right now? (ignores teacher status) */
export function sectionOpenForClass(L: LocksLike, gid: string, tab: Tab): boolean {
  const r = L.rows[tabLockId(gid, tab)];
  if (!r) return true;
  if (!r.enabled) return true;
  return !!r.open_until && new Date(r.open_until).getTime() > Date.now();
}
/** Teacher sees every section (unless previewing as a student). */
export function sectionVisible(L: LocksLike, gid: string, tab: Tab, previewing: boolean): boolean {
  if (L.teacher && !previewing) return true;
  return sectionOpenForClass(L, gid, tab);
}
/** latest open_until (ms) among the open-with-timer sections of a grade, 0 if none */
export function sectionTimer(L: LocksLike, gid: string, tab: Tab): number {
  const r = L.rows[tabLockId(gid, tab)];
  if (!r || !r.enabled || !r.open_until) return 0;
  const t = new Date(r.open_until).getTime();
  return t > Date.now() ? t : 0;
}
export const hasSectionLocks = (L: LocksLike, gid: string): boolean => TABS.some(t => !!L.rows[tabLockId(gid, t)]);
