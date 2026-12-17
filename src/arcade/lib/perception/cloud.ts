/* ☁️ Perception results → Lovable Cloud (tables perception_sessions / perception_trials, 18 Dec 2026).
   Only signed-in STUDENTS are sent (guests and the teacher stay on the device, like lib/tracking.ts). Sessions wait in a
   small queue on the device and go up when online; a repeat send is harmless (session id and session+trial are unique,
   and both inserts ignore duplicates). Students can add and read only their own rows; only the teacher reads all. */
import { getClient } from '../tracking';
import type { Condition, Phase, TrialRecord } from './engine';

export const QKEY = 'perception.cloud.q.v1';
export type SessionRow = { id: string; user_id: string; phase: Phase; game: string; grade: number | null; klass: number | null; output: Condition['output']; channel: Condition['channel']; trials: number; prior_teach: number; started_at: string };
type Item = { s: SessionRow; t: TrialRecord[] };
const readQ = (): Item[] => { try { const v = JSON.parse(localStorage.getItem(QKEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const writeQ = (q: Item[]) => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-200))); } catch { /* full: oldest go first */ } };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** the cloud rows for one finished session (null = not a signed-in student) */
export function rowsFor(rs: TrialRecord[], game = 'rodetect'): Item | null {
  const f = rs[0]; if (!f || !f.student || !UUID.test(f.student) || !UUID.test(f.session)) return null;
  return {
    s: { id: f.session, user_id: f.student, phase: f.phase, game, grade: f.grade, klass: f.klass, output: f.condition.output, channel: f.condition.channel, trials: rs.length, prior_teach: f.prior_teach, started_at: f.at },
    t: rs,
  };
}
const trialRow = (r: TrialRecord) => ({
  session: r.session, user_id: r.student, phase: r.phase, grade: r.grade, klass: r.klass, trial: r.trial, stim: r.stim, source: r.source, voice: r.voice,
  target: r.target, response: r.response, correct: r.correct, rt_onset: r.rt_onset, rt_offset: r.rt_offset, replays: r.replays,
  output: r.condition.output, channel: r.condition.channel, attempt: r.attempt, answer_pos: r.answer_pos, scored: r.scored, prior_teach: r.prior_teach, at: r.at,
});
export function queueSession(rs: TrialRecord[], game?: string) { const it = rowsFor(rs, game); if (!it) return false; writeQ([...readQ(), it]); void flush(); return true; }

/** send what is waiting; keeps anything that fails for the next try. Calls queue up one after another, so two sends
    started together never race (the second waits, then sends whatever is still left). */
let chain: Promise<number> = Promise.resolve(0);
export function flush(): Promise<number> { chain = chain.then(send, send); return chain; }
async function send(): Promise<number> {
  let sent = 0;
  {
    const c = await getClient(); if (!c) return 0;
    const q = readQ(); const left: Item[] = [];
    for (const it of q) {
      try {
        const a = await c.from('perception_sessions').upsert(it.s, { onConflict: 'id', ignoreDuplicates: true }); if (a.error) throw a.error;
        const b = await c.from('perception_trials').upsert(it.t.map(trialRow), { onConflict: 'session,trial', ignoreDuplicates: true }); if (b.error) throw b.error;
        sent++;
      } catch { left.push(it); }
    }
    /* items added while sending stay */
    const now = readQ(); writeQ([...left, ...now.slice(q.length)]);
  }
  return sent;
}
/** every trial the signed-in user may read (a student: their own; the teacher: all), paged */
export async function fetchAllTrials(mine?: string): Promise<TrialRecord[]> {
  const c = await getClient(); if (!c) return [];
  const out: TrialRecord[] = [];
  for (let from = 0; from < 200000; from += 1000) {
    let qy = c.from('perception_trials').select('*'); if (mine) qy = qy.eq('user_id', mine);
    const { data, error } = await qy.order('id').range(from, from + 999);
    if (error || !data) break;
    data.forEach((d: any) => out.push({ session: d.session, phase: d.phase, student: d.user_id, grade: d.grade, klass: d.klass, trial: d.trial, stim: d.stim, source: d.source, voice: d.voice,
      target: d.target, response: d.response, correct: d.correct, rt_onset: d.rt_onset, rt_offset: d.rt_offset, replays: d.replays, condition: { output: d.output, channel: d.channel },
      attempt: d.attempt, answer_pos: d.answer_pos, scored: d.scored, at: d.at, prior_teach: d.prior_teach }));
    if (data.length < 1000) break;
  }
  return out;
}
/** a student's records from this tablet and from the cloud together (other tablets), each tap once */
export function mergeRecords(local: TrialRecord[], cloud: TrialRecord[]): TrialRecord[] {
  const seen = new Set(local.map(r => r.session + '#' + r.trial));
  return [...local, ...cloud.filter(r => !seen.has(r.session + '#' + r.trial))];
}
