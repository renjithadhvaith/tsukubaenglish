/* 🔬 Alphabet perception engine: balanced, reproducible schedules; phases that never leak feedback into tests;
   honest records; and dashboard numbers that only describe what was observed. */
import { describe, it, expect } from 'vitest';
import { schedule, longestRun, rules, recordTap, retentionReady, type Stimulus, type TrialRecord, type Phase } from './engine';
import { accuracy, byLetter, confusion, crossRates, rtStats, paired, groups, rawCsv, summaryCsv, csv, RAW_HEAD } from './analysis';

const voices = ['af_heart', 'af_bella', 'am_michael', 'am_fenrir'];
const STIM: Stimulus[] = ['R', 'O', 'A', 'K'].flatMap(l => voices.flatMap(v => [0.92, 1, 1.08].map(sp => ({
  id: `${l}-${v}-${sp}`, letter: l, voice: v, source: 'kokoro' as const, accent: 'us' as const, speed: sp, src: `/perception/${l}-${v}-${sp}.mp3`, dur: 600 }))));

describe('schedule', () => {
  it('gives R and O the same number of scored trials, no long runs, and is the same for the same seed', () => {
    for (const seed of [1, 2, 3, 42, 999]) {
      const t = schedule({ stimuli: STIM, perTarget: 12, seed });
      expect(t.filter(x => x.target === 'R').length).toBe(12);
      expect(t.filter(x => x.target === 'O').length).toBe(12);
      expect(longestRun(t.map(x => x.target))).toBeLessThanOrEqual(3);
      expect(schedule({ stimuli: STIM, perTarget: 12, seed })).toEqual(t);
    }
    expect(schedule({ stimuli: STIM, perTarget: 12, seed: 1 })).not.toEqual(schedule({ stimuli: STIM, perTarget: 12, seed: 2 }));
  });
  it('uses every recording of a letter about equally (controlled repetition)', () => {
    const t = schedule({ stimuli: STIM, perTarget: 16, seed: 7 });
    for (const l of ['R', 'O']) {
      const uses: Record<string, number> = {}; t.filter(x => x.target === l).forEach(x => { uses[x.stim] = (uses[x.stim] || 0) + 1; });
      const n = Object.values(uses); expect(Object.keys(uses).length).toBe(12); expect(Math.max(...n) - Math.min(...n)).toBeLessThanOrEqual(1);
    }
  });
  it('balances where the right answer sits, for each letter', () => {
    const t = schedule({ stimuli: STIM, perTarget: 12, seed: 5 });
    for (const l of ['R', 'O']) { const first = t.filter(x => x.target === l && x.options[0] === l).length; expect(Math.abs(first - 6)).toBeLessThanOrEqual(1); }
    t.forEach(x => { expect(x.options).toContain(x.target); expect(new Set(x.options).size).toBe(x.options.length); });
  });
  it('JHS fillers are extra, unscored, and never change the R/O balance', () => {
    const t = schedule({ stimuli: STIM, perTarget: 10, fillers: ['A', 'K'], fillerCount: 5, seed: 3 });
    expect(t.filter(x => !x.scored).length).toBe(5);
    expect(t.filter(x => x.scored && x.target === 'R').length).toBe(10);
    expect(t.filter(x => x.scored && x.target === 'O').length).toBe(10);
    expect(t.filter(x => !x.scored).every(x => ['A', 'K'].includes(x.target))).toBe(true);
    expect(t[0]!.options.length).toBe(4);
  });
});

describe('phases', () => {
  it('only the teaching phase gives feedback, hints or the song', () => {
    expect(rules('baseline')).toEqual({ feedback: false, hints: false, song: false, test: true });
    expect(rules('post').feedback).toBe(false); expect(rules('retention').hints).toBe(false);
    expect(rules('teach')).toEqual({ feedback: true, hints: true, song: true, test: false });
  });
  it('retention opens 14 days after that student\'s post-test, not before', () => {
    expect(retentionReady('2026-12-01T09:00:00Z', new Date('2026-12-14T09:00:00Z'))).toBe(false);
    expect(retentionReady('2026-12-01T09:00:00Z', new Date('2026-12-15T09:00:00Z'))).toBe(true);
  });
});

describe('records', () => {
  const tr = schedule({ stimuli: STIM, perTarget: 2, seed: 1 })[0]!, stim = STIM.find(s => s.id === tr.stim)!;
  it('stores what was played, what was tapped, both response times, replays and the condition', () => {
    const wrong = tr.target === 'R' ? 'O' : 'R';
    const r = recordTap({ session: 's1', phase: 'baseline', student: 'g5-2-14', grade: 5, klass: 2, trial: tr, stim, response: wrong, startedAt: 1000, endedAt: 1600, tappedAt: 2350, replays: 1, condition: { output: 'speaker', channel: 'clean' }, attempt: 1, at: new Date('2026-12-18T00:00:00Z') });
    expect(r).toMatchObject({ target: tr.target, response: wrong, correct: false, rt_onset: 1350, rt_offset: 750, replays: 1, source: 'kokoro', voice: stim.voice, scored: true });
    expect(r.answer_pos).toBe(tr.options.indexOf(tr.target));
  });
  it('a timeout is wrong and has no response time', () => {
    const r = recordTap({ session: 's', phase: 'post', trial: tr, stim, response: null, startedAt: 0, endedAt: 600, tappedAt: null, replays: 0, condition: { output: 'unknown', channel: 'clean' }, attempt: 1 });
    expect(r.correct).toBe(false); expect(r.rt_onset).toBeNull(); expect(r.response).toBeNull();
  });
});

/* a tiny made-up class: two students, baseline then post */
function rec(student: string, phase: Phase, target: string, response: string | null, rt = 900, scored = true, grade = 5, klass = 1): TrialRecord {
  return { session: 'x', phase, student, grade, klass, trial: 0, stim: target + '-a', source: 'kokoro', voice: 'af_heart', target, response, correct: response === target, rt_onset: rt, rt_offset: rt - 600, replays: 0, condition: { output: 'speaker', channel: 'clean' }, attempt: 1, answer_pos: 0, scored, at: '2026-12-18T00:00:00Z', prior_teach: 0 };
}
const DATA: TrialRecord[] = [
  rec('a', 'baseline', 'R', 'O'), rec('a', 'baseline', 'R', 'R', 1200), rec('a', 'baseline', 'O', 'O'), rec('a', 'baseline', 'O', 'O'),
  rec('b', 'baseline', 'R', 'O'), rec('b', 'baseline', 'R', 'O'), rec('b', 'baseline', 'O', 'R'), rec('b', 'baseline', 'O', 'O', 150),
  rec('a', 'post', 'R', 'R'), rec('a', 'post', 'R', 'R'), rec('a', 'post', 'O', 'O'), rec('a', 'post', 'O', 'O'),
  rec('b', 'post', 'R', 'R'), rec('b', 'post', 'R', 'O'), rec('b', 'post', 'O', 'O'), rec('b', 'post', 'O', 'O'),
  rec('a', 'post', 'A', 'K', 900, false), // filler: must not count
];
describe('dashboard numbers', () => {
  it('accuracy, per letter, and fillers ignored', () => {
    expect(accuracy(DATA, { phase: 'baseline' })).toEqual({ n: 8, correct: 4, rate: .5 });
    expect(accuracy(DATA, { phase: 'post' })).toEqual({ n: 8, correct: 7, rate: .875 });
    expect(byLetter(DATA, { phase: 'baseline' }).R).toEqual({ n: 4, correct: 1, rate: .25 });
  });
  it('confusion matrix and R→O / O→R rates', () => {
    expect(confusion(DATA, { phase: 'baseline' })).toEqual({ R: { O: 3, R: 1 }, O: { O: 3, R: 1 } });
    expect(crossRates(DATA, { phase: 'baseline' })).toMatchObject({ RtoO: .75, OtoR: .25, nR: 4, nO: 4 });
  });
  it('response times: correct trials only, too-fast taps left out and counted', () => {
    const s = rtStats(DATA, { phase: 'baseline' });
    expect(s.excluded).toBe(1); expect(s.n).toBe(3); expect(s.median).toBe(900);
  });
  it('pre vs post per student, only students who did both', () => {
    const p = paired(DATA, 'baseline', 'post');
    expect(p.n).toBe(2); expect(p.rows.find(r => r.student === 'a')!.change).toBeCloseTo(.25); expect(p.rows.find(r => r.student === 'b')!.change).toBeCloseTo(.5);
    expect(p.meanChange).toBeCloseTo(.375); expect(p.improved).toBe(2);
    expect(paired(DATA, 'post', 'retention').n).toBe(0);
  });
  it('grade/class groups and CSV files (formula-safe)', () => {
    expect(groups(DATA, 'post')).toEqual([expect.objectContaining({ grade: '5', klass: '1', n: 8, rate: .875 })]);
    const raw = rawCsv(DATA); expect(raw.split('\n')[0]).toBe(RAW_HEAD.map(h => `"${h}"`).join(',')); expect(raw.split('\n').length).toBe(DATA.length + 1);
    expect(summaryCsv(DATA)).toContain('"baseline","5","1","8","50"');
    expect(csv([['=HYPERLINK("x")']])).toBe(`"'=HYPERLINK(""x"")"`);
  });
});
