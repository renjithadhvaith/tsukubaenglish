// @vitest-environment jsdom
/* 🔤 Letter listening tab: shows observed numbers for the chosen test, mix-ups, classes and test 1 → 2 per student,
   leaves out a Test 1 taken after practice (switchable), and never counts filler letters. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import type { Phase, TrialRecord } from '../lib/perception/engine';

let DATA: TrialRecord[] = [];
vi.mock('../lib/perception/cloud', () => ({ fetchAllTrials: async () => DATA }));
import { PerceptionStats, prepare, groupRows } from './perceptionstats';

const r = (student: string, phase: Phase, target: string, response: string, prior = 0, scored = true, grade = 5): TrialRecord => ({ session: student + phase, phase, student, grade, klass: null, trial: 0, stim: 'x', source: 'kokoro', voice: 'v', target, response, correct: target === response, rt_onset: 900, rt_offset: 400, replays: 0, condition: { output: 'speaker', channel: 'clean' }, attempt: 1, answer_pos: 0, scored, at: '2026-12-18T00:00:00Z', prior_teach: prior });
const STU = [{ user_id: 'a', nickname: 'Aki', class_name: '5-1' }, { user_id: 'b', nickname: 'Ben', class_name: '5-2' }];
afterEach(() => cleanup());

describe('Letter listening tab', () => {
  it('drops a Test 1 taken after practice only when asked, and adds the class', () => {
    const rs = [r('a', 'baseline', 'R', 'O'), r('b', 'baseline', 'R', 'R', 5)];
    expect(prepare(rs, STU, { cleanBaseline: true })).toHaveLength(1);
    expect(prepare(rs, STU, { cleanBaseline: false })).toHaveLength(2);
    expect(prepare(rs, STU, { cleanBaseline: false })[0]!.cls).toBe('5-1');
  });
  it('groups by grade and class with each test', () => {
    const g = groupRows(prepare([r('a', 'baseline', 'R', 'O'), r('a', 'post', 'R', 'R'), r('b', 'baseline', 'O', 'O')], STU, { cleanBaseline: true }));
    expect(g.map(x => x.cls)).toEqual(['5-1', '5-2']); expect(g[0]!.baseline.rate).toBe(0); expect(g[0]!.post.rate).toBe(1);
  });
  it('renders the numbers and the test 1 → 2 table, and ignores fillers', async () => {
    DATA = [r('a', 'baseline', 'R', 'O'), r('a', 'baseline', 'O', 'O'), r('a', 'post', 'R', 'R'), r('a', 'post', 'O', 'O'), r('b', 'baseline', 'R', 'O'), r('b', 'baseline', 'O', 'R'), r('b', 'post', 'R', 'R'), r('b', 'post', 'O', 'R'), r('a', 'baseline', 'A', 'K', 0, false)];
    render(<PerceptionStats c={{}} students={STU} />); await act(async () => { await Promise.resolve(); });
    expect(screen.getByText('picked the right letter').previousSibling!.textContent).toBe('25%');
    expect(screen.getByText('R heard as O').previousSibling!.textContent).toBe('100%');
    expect(screen.getByText(/students did both/).textContent).toContain('+50 pts');
    expect(screen.getByText('Aki')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'post' } });
    expect(screen.getByText('picked the right letter').previousSibling!.textContent).toBe('75%');
  });
  it('says what to do when there are no results', async () => {
    DATA = []; render(<PerceptionStats c={{}} students={[]} />); await act(async () => { await Promise.resolve(); });
    expect(screen.getByText(/No results yet/)).toBeTruthy();
  });
});
