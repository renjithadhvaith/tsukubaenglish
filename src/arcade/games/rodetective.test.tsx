// @vitest-environment jsdom
/* 🕵️ R or O? The Sound Detective, played for real: the first visit is the baseline (no feedback, no pictures, no score,
   practice locked); then practice gives feedback and the mouth pictures; every tap is saved with what was played. */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, fireEvent, act, cleanup, screen } from '@testing-library/react';

vi.mock('../components/ui', () => ({ confetti: () => {} }));
vi.mock('../lib/locks', () => ({ useLocks: () => ({ teacher: false, isOpen: () => true }) }));
vi.mock('../lib/tracking', () => ({ whoAmI: async () => ({ id: 'kid-1', owner: false }), getClient: async () => null }));
import { RoDetective, sessionFor } from './rodetective';
import { loadRecords } from '../lib/perception/store';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SOUND_GAMES } from './sounds';
import { OWN_MUSIC } from './gamemusic';

class FakeAC { currentTime = 0; outputLatency = 0; destination = {}; decodeAudioData = async () => ({ duration: .4 }); createBufferSource() { return { buffer: null, connect() {}, start() {} }; } }
beforeEach(() => { localStorage.clear(); (window as any).AudioContext = FakeAC; (globalThis as any).fetch = async () => ({ arrayBuffer: async () => new ArrayBuffer(8) }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const ctx = (grade = 5) => ({ grade, finish: vi.fn(), record: vi.fn() } as any);
const flush = async () => { await act(async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); }); };

async function playSession(c: any, answer: (i: number) => string, after: () => void = () => {}) {
  await flush();
  fireEvent.click(screen.getAllByRole('button').find(b => b.className.includes('rd-big'))!);
  await flush();
  for (let i = 0; screen.queryByText(/Case closed|great listening/) == null && i < 40; i++) {
    await act(async () => { vi.advanceTimersByTime(1000); });
    const cards = [...document.querySelectorAll<HTMLButtonElement>('.rd-card')];
    const want = answer(i); fireEvent.click(cards.find(b => b.textContent === want) || cards[0]!);
    after();
    const nxt = screen.queryByText('Next ➜'); if (nxt) fireEvent.click(nxt);
  }
}

describe('R or O? The Sound Detective', () => {
  it('is a Sounds game with help, a component and no background music over the test', () => {
    expect(GAME_META.find(g => g.id === 'rodetect')?.tab).toBe('Sounds');
    expect(HELP.rodetect).toBeTruthy(); expect(SOUND_GAMES.rodetect).toBeTruthy(); expect(OWN_MUSIC.has('rodetect')).toBe(true);
  });
  it('ES = 16 R/O trials with 2 cards; JHS = 24 trials with 6 cards and 20 scored', () => {
    expect(sessionFor(5, 1)).toHaveLength(16); expect(sessionFor(5, 1)[0]!.options).toHaveLength(2);
    const j = sessionFor(8, 1); expect(j).toHaveLength(24); expect(j.filter(t => t.scored)).toHaveLength(20); expect(j[0]!.options).toHaveLength(6);
  });
  it('first visit: baseline only, practice locked, no feedback or score, every tap saved', async () => {
    vi.useFakeTimers();
    const c = ctx(); render(<RoDetective ctx={c} />); await flush();
    expect(screen.getByText(/Practice opens after your first Detective test/)).toBeTruthy();
    expect(screen.queryByText('🎓 Practice first')).toBeNull();
    let sawFeedback = false;
    await playSession(c, () => 'R', () => { if (document.querySelector('.rd-fb,.rd-pic')) sawFeedback = true; });
    expect(sawFeedback).toBe(false);
    expect(screen.getByText(/Case closed/)).toBeTruthy(); expect(screen.queryByText(/\d+ \/ 16/)).toBeNull();
    const rs = loadRecords('kid-1'); expect(rs).toHaveLength(16);
    expect(rs.every(r => r.phase === 'baseline' && r.prior_teach === 0 && r.rt_onset != null && r.condition.output === 'speaker')).toBe(true);
    expect(rs.filter(r => r.target === 'R')).toHaveLength(8); expect(c.finish).not.toHaveBeenCalled();
  });
  it('after the baseline, practice shows right/wrong and the mouth picture, and gives stars', async () => {
    vi.useFakeTimers();
    const c = ctx(); render(<RoDetective ctx={c} />);
    await playSession(c, () => 'R');
    fireEvent.click(screen.getByText('↩ Back')); await flush();
    expect(screen.getByText(/🎓 Practice/)).toBeTruthy();
    let fb = 0, pic = 0;
    await playSession(c, () => 'O', () => { if (document.querySelector('.rd-fb')) fb++; if (document.querySelector('.rd-pic img')) pic++; });
    expect(fb).toBe(16); expect(pic).toBe(16);
    const rs = loadRecords('kid-1'); expect(rs.filter(r => r.phase === 'teach')).toHaveLength(16);
    expect(c.finish).toHaveBeenCalledWith(8, 16, expect.anything());
  });
});
