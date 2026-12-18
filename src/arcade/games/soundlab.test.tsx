// @vitest-environment jsdom
/* 🧪 The Alphabet Sound Lab (game 2, id 'rolab'): locked before baseline, open after it;
   Explore & Compare bench with 0.75x slow-mo; scored Test Tube challenge (phase: 'teach', channel: 'clean'),
   balanced R/O trials, unscored JHS fillers, feedback after every tap, unlocks Test 2 in game 1. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, fireEvent, act, cleanup, screen } from '@testing-library/react';

let mockTeacher = false;
vi.mock('../components/ui', () => ({ confetti: () => {} }));
vi.mock('../lib/locks', () => ({ useLocks: () => ({ teacher: mockTeacher, isOpen: () => true }) }));
vi.mock('../lib/tracking', () => ({ whoAmI: async () => ({ id: 'kid-1', owner: false }), getClient: async () => null }));

import { AlphabetSoundLab, LAB_GAME_ID, labSessionFor } from './soundlab';
import { loadRecords, saveRecords, planFor } from '../lib/perception/store';
import { recordTap, schedule } from '../lib/perception/engine';
import { resetAudioCache, STIMULI } from '../lib/perception/audio';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SOUND_GAMES } from './sounds';
import { OWN_MUSIC } from './gamemusic';

const playedRates: number[] = [];
class FakeAC {
  currentTime = 0;
  outputLatency = 0;
  sampleRate = 44100;
  destination = {};
  decodeAudioData = async () => ({ duration: 0.4 });
  createBufferSource() {
    const node = {
      buffer: null,
      playbackRate: { value: 1 },
      connect() {},
      start() { playedRates.push(node.playbackRate.value); },
      stop() {},
    };
    return node;
  }
}

function ensureStorage() {
  if (typeof globalThis.localStorage?.clear !== 'function') {
    const m = new Map<string, string>();
    const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, String(v)); }, removeItem: (k: string) => { m.delete(k); }, clear: () => m.clear(), key: (i: number) => [...m.keys()][i] ?? null, get length() { return m.size; } };
    Object.defineProperty(globalThis, 'localStorage', { value: s, configurable: true, writable: true });
    Object.defineProperty(window, 'localStorage', { value: s, configurable: true, writable: true });
  }
}

beforeEach(() => {
  ensureStorage();
  localStorage.clear();
  mockTeacher = false;
  playedRates.length = 0;
  resetAudioCache();
  (window as any).AudioContext = FakeAC;
  (globalThis as any).fetch = async () => ({ arrayBuffer: async () => new ArrayBuffer(8) });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const ctx = (grade = 5) => ({ grade, finish: vi.fn(), record: vi.fn() } as any);
const flush = async () => { await act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); }); };

function seedBaseline(student = 'kid-1') {
  const trials = schedule({ stimuli: STIMULI, perTarget: 4, seed: 1 });
  const byId = Object.fromEntries(STIMULI.map(s => [s.id, s]));
  const recs = trials.map(tr => recordTap({
    session: 'base-1', phase: 'baseline', student, grade: 5, klass: null, trial: tr, stim: byId[tr.stim]!,
    response: 'R', startedAt: 0, endedAt: 400, tappedAt: 500, replays: 0,
    condition: { output: 'speaker', channel: 'clean' }, attempt: 1, priorTeach: 0,
  }));
  saveRecords(student, recs);
}

async function playTubeChallenge(answer: (i: number) => string, after: () => void = () => {}) {
  await flush();
  fireEvent.click(screen.getByText(/Test Tube Challenge/));
  await flush();
  for (let i = 0; screen.queryByText(/great lab listening/) == null && i < 30; i++) {
    await act(async () => { vi.advanceTimersByTime(900); });
    const tubes = [...document.querySelectorAll<HTMLButtonElement>('.sl-tube')];
    const want = answer(i);
    fireEvent.click(tubes.find(b => b.querySelector('.sl-tube-let')?.textContent === want) || tubes[0]!);
    after();
    const nxt = screen.queryByText('Next ➜');
    if (nxt) fireEvent.click(nxt);
  }
}

describe('The Alphabet Sound Lab (game 2)', () => {
  it('is registered in SOUND_GAMES, GAME_META (Sounds), HELP and OWN_MUSIC', () => {
    expect(GAME_META.find(g => g.id === LAB_GAME_ID)?.tab).toBe('Sounds');
    expect(HELP[LAB_GAME_ID]).toBeTruthy();
    expect(HELP[LAB_GAME_ID]!.ja).toBeTruthy();
    expect(SOUND_GAMES[LAB_GAME_ID]).toBeTruthy();
    expect(OWN_MUSIC.has(LAB_GAME_ID)).toBe(true);
  });

  it('ES = 12 balanced R/O trials (2 tubes); JHS = 16 trials (12 scored R/O + 4 unscored fillers, 4 tubes)', () => {
    const es = labSessionFor(5, 42);
    expect(es).toHaveLength(12);
    expect(es.filter(t => t.scored && t.target === 'R')).toHaveLength(6);
    expect(es.filter(t => t.scored && t.target === 'O')).toHaveLength(6);
    expect(es[0]!.options).toHaveLength(2);

    const jhs = labSessionFor(8, 42);
    expect(jhs).toHaveLength(16);
    expect(jhs.filter(t => t.scored)).toHaveLength(12);
    expect(jhs.filter(t => !t.scored)).toHaveLength(4);
    expect(jhs.filter(t => t.scored && t.target === 'R')).toHaveLength(6);
    expect(jhs.filter(t => t.scored && t.target === 'O')).toHaveLength(6);
    expect(jhs[0]!.options).toHaveLength(4);
  });

  it('is locked before baseline and opens after baseline (teacher bypasses lock)', async () => {
    render(<AlphabetSoundLab ctx={ctx(5)} />);
    await flush();
    expect(screen.getByText(/Locked until Detective Test 1 is done/)).toBeTruthy();
    expect(screen.queryByText(/Test Tube Challenge/)).toBeNull();
    cleanup();

    // Teacher bypasses baseline lock
    mockTeacher = true;
    render(<AlphabetSoundLab ctx={ctx(5)} />);
    await flush();
    expect(screen.getByText(/Test Tube Challenge/)).toBeTruthy();
    cleanup();
    mockTeacher = false;

    // Student opens after baseline
    seedBaseline('kid-1');
    render(<AlphabetSoundLab ctx={ctx(5)} />);
    await flush();
    expect(screen.getByText(/Explore & Compare/)).toBeTruthy();
    expect(screen.getByText(/Test Tube Challenge/)).toBeTruthy();
  });

  it('Explore & Compare bench plays R/O, supports 0.75x slow-mo, and writes no test records', async () => {
    vi.useFakeTimers();
    seedBaseline('kid-1');
    render(<AlphabetSoundLab ctx={ctx(4)} />);
    await flush();
    fireEvent.click(screen.getByText(/Explore & Compare/));
    await flush();
    fireEvent.click(screen.getByLabelText('Explore R'));
    expect(playedRates[playedRates.length - 1]).toBe(1);
    fireEvent.click(screen.getByText(/Slow 0.75×/));
    fireEvent.click(screen.getByText(/Compare R → O/));
    expect(playedRates[playedRates.length - 1]).toBe(0.75);
    await act(async () => { vi.advanceTimersByTime(1500); });
    expect(playedRates.filter(r => r === 0.75).length).toBeGreaterThanOrEqual(2);
    // Explore never writes teach or baseline records
    expect(loadRecords('kid-1').filter(r => r.phase === 'teach')).toHaveLength(0);
  });

  it('Test Tube Challenge records phase=teach, channel=clean, rt_onset, shows feedback on every tap, and helps unlock Test 2', async () => {
    vi.useFakeTimers();
    seedBaseline('kid-1');
    const c = ctx(8); // JHS: 16 trials (12 scored + 4 unscored fillers)
    render(<AlphabetSoundLab ctx={c} />);
    let fbCount = 0;
    await playTubeChallenge(() => 'R', () => {
      if (document.querySelector('.sl-fb-msg')) fbCount++;
    });
    expect(fbCount).toBe(16);
    const teachRecs = loadRecords('kid-1').filter(r => r.phase === 'teach');
    expect(teachRecs).toHaveLength(16);
    expect(teachRecs.every(r => r.phase === 'teach' && r.condition.channel === 'clean' && r.rt_onset != null)).toBe(true);
    expect(teachRecs.filter(r => r.scored)).toHaveLength(12);
    expect(teachRecs.filter(r => !r.scored)).toHaveLength(4);
    expect(c.finish).toHaveBeenCalledWith(6, 12, expect.anything());

    // A second quick practice round puts practiced >= 16 and opens Test 2 ('post') in game 1!
    fireEvent.click(screen.getByText(/Play again/));
    await flush();
    for (let i = 0; screen.queryByText(/great lab listening/) == null && i < 30; i++) {
      await act(async () => { vi.advanceTimersByTime(900); });
      const tubes = [...document.querySelectorAll<HTMLButtonElement>('.sl-tube')];
      fireEvent.click(tubes[0]!);
      const nxt = screen.queryByText('Next ➜');
      if (nxt) fireEvent.click(nxt);
    }
    expect(planFor(loadRecords('kid-1')).next).toBe('post');
  });
});
