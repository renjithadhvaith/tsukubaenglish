// @vitest-environment jsdom
/* 📡 The Alphabet Transmission Rescue (game 3, id 'transmission'): locked before baseline, open after it;
   3 balanced waves via schedule() (ES 18 radio; JHS 24: 18 scored R/O + 6 unscored A/K, waves 1–2 radio, wave 3 noise);
   every tap records phase: 'teach', honest channel, rt_onset; feedback after every tap; unlocks Test 2 in game 1. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, fireEvent, act, cleanup, screen } from '@testing-library/react';

let mockTeacher = false;
vi.mock('../components/ui', () => ({ confetti: () => {} }));
vi.mock('../lib/locks', () => ({ useLocks: () => ({ teacher: mockTeacher, isOpen: () => true }) }));
vi.mock('../lib/tracking', () => ({ whoAmI: async () => ({ id: 'kid-1', owner: false }), getClient: async () => null }));

import { TransmissionRescue, TRANS_GAME_ID, transmissionSessionFor } from './transmission';
import { loadRecords, saveRecords, planFor } from '../lib/perception/store';
import { recordTap, schedule } from '../lib/perception/engine';
import { resetAudioCache, STIMULI } from '../lib/perception/audio';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SOUND_GAMES } from './sounds';
import { OWN_MUSIC } from './gamemusic';

let filterCalls = 0;
let shaperCalls = 0;
class FakeAC {
  currentTime = 0;
  outputLatency = 0;
  sampleRate = 44100;
  destination = {};
  decodeAudioData = async () => ({ duration: 0.4 });
  createBuffer(_ch: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return { buffer: null, playbackRate: { value: 1 }, connect() {}, start() {}, stop() {} }; }
  createBiquadFilter() { filterCalls++; return { type: 'bandpass', frequency: { value: 1000 }, Q: { value: 1 }, connect() {} }; }
  createWaveShaper() { shaperCalls++; return { curve: null, oversample: 'none', connect() {} }; }
  createGain() { return { gain: { value: 1 }, connect() {} }; }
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
  filterCalls = 0;
  shaperCalls = 0;
  resetAudioCache();
  (window as any).AudioContext = FakeAC;
  (globalThis as any).fetch = async () => ({ arrayBuffer: async () => new ArrayBuffer(8) });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const ctx = (grade = 5) => ({ grade, finish: vi.fn(), record: vi.fn() } as any);
const flush = async () => { await act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); }); };

function seedBaseline(student = 'kid-1') {
  const trials = schedule({ stimuli: STIMULI, perTarget: 4, seed: 2 });
  const byId = Object.fromEntries(STIMULI.map(s => [s.id, s]));
  const recs = trials.map(tr => recordTap({
    session: 'base-1', phase: 'baseline', student, grade: 5, klass: null, trial: tr, stim: byId[tr.stim]!,
    response: 'O', startedAt: 0, endedAt: 400, tappedAt: 520, replays: 0,
    condition: { output: 'speaker', channel: 'clean' }, attempt: 1, priorTeach: 0,
  }));
  saveRecords(student, recs);
}

async function playMission(answer: (i: number) => string, after: () => void = () => {}) {
  await flush();
  fireEvent.click(screen.getByText(/Launch Rescue Mission/));
  await flush();
  for (let i = 0; screen.queryByText(/Mission complete/) == null && i < 35; i++) {
    await act(async () => { vi.advanceTimersByTime(950); });
    const btns = [...document.querySelectorAll<HTMLButtonElement>('.tr-btn')];
    const want = answer(i);
    fireEvent.click(btns.find(b => b.textContent === want) || btns[0]!);
    after();
    const nxt = screen.queryByText('Next ➜');
    if (nxt) fireEvent.click(nxt);
  }
}

describe('The Alphabet Transmission Rescue (game 3)', () => {
  it('is registered in SOUND_GAMES, GAME_META (Sounds), HELP and OWN_MUSIC', () => {
    expect(GAME_META.find(g => g.id === TRANS_GAME_ID)?.tab).toBe('Sounds');
    expect(HELP[TRANS_GAME_ID]).toBeTruthy();
    expect(HELP[TRANS_GAME_ID]!.ja).toBeTruthy();
    expect(SOUND_GAMES[TRANS_GAME_ID]).toBeTruthy();
    expect(OWN_MUSIC.has(TRANS_GAME_ID)).toBe(true);
  });

  it('ES = 3x6 balanced radio trials; JHS = 3x8 trials (18 scored R/O + 6 unscored fillers; wave 3 noise)', () => {
    const es = transmissionSessionFor(5, 7);
    expect(es).toHaveLength(18);
    expect(es.every(t => t.scored && t.channel === 'radio')).toBe(true);
    for (const w of [1, 2, 3]) {
      const wt = es.filter(t => t.wave === w);
      expect(wt.filter(t => t.target === 'R')).toHaveLength(3);
      expect(wt.filter(t => t.target === 'O')).toHaveLength(3);
    }

    const jhs = transmissionSessionFor(8, 7);
    expect(jhs).toHaveLength(24);
    expect(jhs.filter(t => t.scored)).toHaveLength(18);
    expect(jhs.filter(t => !t.scored)).toHaveLength(6);
    expect(jhs.filter(t => t.wave <= 2).every(t => t.channel === 'radio')).toBe(true);
    expect(jhs.filter(t => t.wave === 3).every(t => t.channel === 'noise')).toBe(true);
    for (const w of [1, 2, 3]) {
      const wt = jhs.filter(t => t.wave === w && t.scored);
      expect(wt.filter(t => t.target === 'R')).toHaveLength(3);
      expect(wt.filter(t => t.target === 'O')).toHaveLength(3);
    }
  });

  it('is locked before baseline and opens after baseline (teacher bypasses lock)', async () => {
    render(<TransmissionRescue ctx={ctx(5)} />);
    await flush();
    expect(screen.getByText(/Locked until Detective Test 1 is done/)).toBeTruthy();
    expect(screen.queryByText(/Launch Rescue Mission/)).toBeNull();
    cleanup();

    mockTeacher = true;
    render(<TransmissionRescue ctx={ctx(5)} />);
    await flush();
    expect(screen.getByText(/Launch Rescue Mission/)).toBeTruthy();
    cleanup();
    mockTeacher = false;

    seedBaseline('kid-1');
    render(<TransmissionRescue ctx={ctx(5)} />);
    await flush();
    expect(screen.getByText(/Launch Rescue Mission/)).toBeTruthy();
  });

  it('ES mission uses radio channel, shows feedback on every tap, records phase=teach + rt_onset, and opens Test 2 in game 1', async () => {
    vi.useFakeTimers();
    seedBaseline('kid-1');
    const c = ctx(5);
    render(<TransmissionRescue ctx={c} />);
    let fbCount = 0;
    await playMission(() => 'R', () => {
      if (document.querySelector('.tr-fb')) fbCount++;
    });
    expect(fbCount).toBe(18);
    expect(filterCalls).toBeGreaterThan(0);
    expect(shaperCalls).toBeGreaterThan(0);

    const teachRecs = loadRecords('kid-1').filter(r => r.phase === 'teach');
    expect(teachRecs).toHaveLength(18);
    expect(teachRecs.every(r => r.phase === 'teach' && r.condition.channel === 'radio' && r.rt_onset != null)).toBe(true);
    expect(c.finish).toHaveBeenCalledWith(9, 18, expect.anything());
    // 18 scored practice taps >= PRACTICE_MIN (16) -> opens Test 2 ('post') in game 1!
    expect(planFor(loadRecords('kid-1')).next).toBe('post');
  });

  it('JHS mission records radio for waves 1-2 and noise for wave 3, with fillers unscored', async () => {
    vi.useFakeTimers();
    seedBaseline('kid-1');
    const c = ctx(8);
    render(<TransmissionRescue ctx={c} />);
    await playMission(() => 'O');
    const teachRecs = loadRecords('kid-1').filter(r => r.phase === 'teach');
    expect(teachRecs).toHaveLength(24);
    expect(teachRecs.filter(r => r.scored)).toHaveLength(18);
    expect(teachRecs.filter(r => !r.scored)).toHaveLength(6);
    expect(teachRecs.filter(r => r.condition.channel === 'radio')).toHaveLength(16);
    expect(teachRecs.filter(r => r.condition.channel === 'noise')).toHaveLength(8);
    expect(teachRecs.every(r => r.phase === 'teach' && r.rt_onset != null)).toBe(true);
  });
});
