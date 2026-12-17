// @vitest-environment jsdom
/* ☁️ Only signed-in students go to the cloud; a lost connection keeps the session for later; a resend never doubles a
   tap; and a student's own taps from another tablet merge in once each. */
import { describe, it, expect, vi, beforeEach } from 'vitest';
let client: any = null;
vi.mock('../tracking', () => ({ getClient: async () => client }));
import { rowsFor, queueSession, flush, mergeRecords, QKEY } from './cloud';
import type { TrialRecord } from './engine';

const U = '11111111-2222-3333-4444-555555555555', S = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
const rec = (trial: number, student: string | null = U, session = S): TrialRecord => ({ session, phase: 'baseline', student, grade: 5, klass: null, trial, stim: 'R-af_heart-1.0', source: 'kokoro', voice: 'af_heart', target: 'R', response: 'O', correct: false, rt_onset: 900, rt_offset: 400, replays: 0, condition: { output: 'speaker', channel: 'clean' }, attempt: 1, answer_pos: 1, scored: true, at: '2026-12-18T00:00:00Z', prior_teach: 0 });
function fakeClient(fail = false) {
  const calls: any[] = [];
  return { calls, from: (t: string) => ({ upsert: async (rows: any, opts: any) => { calls.push({ t, rows, opts }); return { error: fail ? { message: 'offline' } : null }; } }) };
}
beforeEach(() => { localStorage.clear(); client = null; });

describe('perception cloud', () => {
  it('guests, the teacher and made-up ids are never sent', () => {
    expect(rowsFor([rec(0, null)])).toBeNull(); expect(rowsFor([rec(0, 'teacher')])).toBeNull(); expect(rowsFor([rec(0, U, 'not-a-uuid')])).toBeNull();
    expect(rowsFor([rec(0), rec(1)])!.s).toMatchObject({ id: S, user_id: U, phase: 'baseline', trials: 2, output: 'speaker' });
  });
  it('sends the session, then its trials, ignoring duplicates', async () => {
    client = fakeClient(); queueSession([rec(0), rec(1)]); await flush(); await flush();
    const s = client.calls.find((c: any) => c.t === 'perception_sessions'), t = client.calls.find((c: any) => c.t === 'perception_trials');
    expect(s.opts).toEqual({ onConflict: 'id', ignoreDuplicates: true }); expect(t.opts).toEqual({ onConflict: 'session,trial', ignoreDuplicates: true });
    expect(t.rows).toHaveLength(2); expect(t.rows[0]).toMatchObject({ session: S, user_id: U, target: 'R', response: 'O', output: 'speaker', channel: 'clean' });
    expect(JSON.parse(localStorage.getItem(QKEY)!)).toHaveLength(0);
  });
  it('keeps the session when the send fails, and sends it later', async () => {
    client = fakeClient(true); queueSession([rec(0)]); await flush();
    expect(JSON.parse(localStorage.getItem(QKEY)!)).toHaveLength(1);
    client = fakeClient(); expect(await flush()).toBe(1); expect(JSON.parse(localStorage.getItem(QKEY)!)).toHaveLength(0);
  });
  it('merges taps from another tablet once each', () => {
    const other = 'ffffffff-bbbb-cccc-dddd-eeeeeeeeeeee';
    expect(mergeRecords([rec(0), rec(1)], [rec(1), rec(0, U, other)])).toHaveLength(3);
  });
});
