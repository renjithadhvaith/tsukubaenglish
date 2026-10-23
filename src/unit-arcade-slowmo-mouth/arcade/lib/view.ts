/* Student view: students only see grades and units that are open to them.
   "Student preview" lets the teacher see exactly that on their own device. */
import { useEffect, useState } from 'react';
import { store } from './core';
import type { LockRow } from './locks';

type LocksLike = { ready: boolean; teacher: boolean; rows: Record<string, LockRow>; isOpen: (id: string) => boolean };
const KEY = 'studentPreview';
const listeners = new Set<(v: boolean) => void>();
let preview = store.get<boolean>(KEY, false);

export function setStudentPreview(v: boolean) { preview = v; store.set(KEY, v); listeners.forEach(f => f(v)); }
export function useStudentPreview(): boolean {
  const [v, setV] = useState(preview);
  useEffect(() => { listeners.add(setV); return () => { listeners.delete(setV); }; }, []);
  return v;
}
/** Open for everyone right now (teacher switch or "Open for lesson"), ignoring teacher status. */
function openForClass(L: LocksLike, id: string): boolean {
  const r = L.rows[id];
  if (!r) return L.ready;
  if (!r.enabled) return true;
  return !!r.open_until && new Date(r.open_until).getTime() > Date.now();
}
/** Should this grade/unit be shown? Teacher: always (unless previewing). Student: only when open. */
export function visibleTo(L: LocksLike, id: string, previewing: boolean): boolean {
  if (L.teacher) return previewing ? openForClass(L, id) : true;
  return L.isOpen(id);
}
