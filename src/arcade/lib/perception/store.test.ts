// @vitest-environment jsdom
/* 💾 The phase order is decided from each student's own history: baseline first, practice only after it,
   post after enough practice, retention 14 days after the post. Records stay per student on the device. */
import { describe, it, expect, beforeEach } from 'vitest';
import { planFor, saveRecords, loadRecords, practiceBefore, PRACTICE_MIN } from './store';
import type { Phase, TrialRecord } from './engine';

const r = (phase: Phase, session: string, at = '2026-12-01T09:00:00Z', scored = true): TrialRecord => ({ session, phase, student: 's', grade: 5, klass: 1, trial: 0, stim: 'R-x', source: 'kokoro', voice: 'v', target: 'R', response: 'R', correct: true, rt_onset: 800, rt_offset: 300, replays: 0, condition: { output: 'speaker', channel: 'clean' }, attempt: 1, answer_pos: 0, scored, at, prior_teach: 0 });
const many = (phase: Phase, session: string, n: number, at?: string) => Array.from({ length: n }, () => r(phase, session, at));

describe('phase order', () => {
  it('starts with the baseline, and practice is locked until it is done', () => {
    expect(planFor([])).toMatchObject({ next: 'baseline', practiceOpen: false });
    expect(planFor(many('baseline', 'b1', 16))).toMatchObject({ next: 'teach', practiceOpen: true });
  });
  it('opens the post-test only after enough practice', () => {
    const rs = [...many('baseline', 'b1', 16), ...many('teach', 't1', PRACTICE_MIN - 1)];
    expect(planFor(rs).next).toBe('teach');
    expect(planFor([...rs, r('teach', 't2')]).next).toBe('post');
  });
  it('retention comes 14 days after the first post-test, not before', () => {
    const rs = [...many('baseline', 'b1', 16), ...many('teach', 't1', PRACTICE_MIN), ...many('post', 'p1', 16, '2026-12-01T09:00:00Z')];
    expect(planFor(rs, new Date('2026-12-14T09:00:00Z')).next).toBe('teach');
    const p = planFor(rs, new Date('2026-12-15T09:00:00Z')); expect(p.next).toBe('retention'); expect(p.retentionAt).toBe('2026-12-15T09:00:00.000Z');
    expect(planFor([...rs, ...many('retention', 'r1', 16, '2026-12-15T10:00:00Z')], new Date('2026-12-20T09:00:00Z')).next).toBe('teach');
  });
  it('keeps each student\'s records apart and counts their earlier practice', () => {
    localStorage.clear();
    saveRecords('a', many('teach', 't', 3)); saveRecords('b', many('baseline', 'b', 2));
    expect(loadRecords('a').length).toBe(3); expect(loadRecords('b').length).toBe(2); expect(loadRecords('c')).toEqual([]);
    expect(practiceBefore(loadRecords('a'))).toBe(3);
  });
});
