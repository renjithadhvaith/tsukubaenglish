/* 💾 Perception results on this device (offline first). One list per student id ("guest" when nobody is signed in).
   The cloud copy comes later (perception_trials table, only after Renjith approves the SQL). The order of phases
   is decided HERE, from the student's own history, so a child can never take the post-test before the baseline
   or practise before the baseline:
     no baseline yet                        → baseline (Practice is locked)
     baseline done, < PRACTICE_MIN practice  → practice (teach)
     enough practice, no post yet           → post (Practice still open)
     post done                              → retention once RETENTION_DAYS have passed, otherwise practice */
import { retentionReady, type Phase, type TrialRecord } from './engine';

export const KEY = 'perception.records.v1';
export const PRACTICE_MIN = 16; // scored practice taps before the post-test opens

type Box = Record<string, TrialRecord[]>;
const read = (): Box => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const write = (b: Box) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* storage full or blocked: the session still runs */ } };

export function loadRecords(student: string): TrialRecord[] { return read()[student] || []; }
export function allRecords(): TrialRecord[] { return Object.values(read()).flat(); }
export function saveRecords(student: string, rs: TrialRecord[]) { if (!rs.length) return; const b = read(); b[student] = [...(b[student] || []), ...rs]; write(b); }

export type Plan = { next: Phase; practiceOpen: boolean; retentionAt: string | null; done: Record<Phase, number>; practiced: number };
/** what this student should do next, from their own records */
export function planFor(rs: TrialRecord[], now: Date = new Date()): Plan {
  const sess = (p: Phase) => new Set(rs.filter(r => r.phase === p).map(r => r.session)).size;
  const done = { baseline: sess('baseline'), teach: sess('teach'), post: sess('post'), retention: sess('retention') };
  const practiced = rs.filter(r => r.phase === 'teach' && r.scored).length;
  const posts = rs.filter(r => r.phase === 'post').map(r => r.at).sort();
  const firstPost = posts[0] || null;
  const retentionAt = firstPost ? new Date(new Date(firstPost).getTime() + 14 * 864e5).toISOString() : null;
  let next: Phase;
  if (!done.baseline) next = 'baseline';
  else if (!done.post) next = practiced >= PRACTICE_MIN ? 'post' : 'teach';
  else if (!done.retention && firstPost && retentionReady(firstPost, now)) next = 'retention';
  else next = 'teach';
  return { next, practiceOpen: done.baseline > 0, retentionAt, done, practiced };
}
/** practice taps the student made before this moment (kept on each test record, so a baseline taken after practice can be spotted) */
export const practiceBefore = (rs: TrialRecord[]) => rs.filter(r => r.phase === 'teach').length;
