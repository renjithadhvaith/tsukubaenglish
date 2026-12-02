// @ts-nocheck
/* 🆘 Help me + 🩺 Sound Check */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { trapOf, HelpMe, JudgeBar } from './HelpMe';
import { SoundCheck, weakSets, checkItems } from '../games/soundcheck';
import { store } from '../lib/core';
import { GAME_META } from '../games/meta';

describe('🆘 Help me', () => {
  it('finds the trap in a word', () => {
    expect(trapOf('friends').id).toBe('cluster'); expect(trapOf('desk').id).toBe('ghost'); expect(trapOf('three').id).toBe('th');
    expect(trapOf('right').id).toBe('r'); expect(trapOf('light').id).toBe('l'); expect(trapOf('sea').id).toBe('s'); expect(trapOf('she').id).toBe('sh');
    expect(trapOf('very').id).toBe('r'); expect(trapOf('vest').id).toBe('v'); expect(trapOf('banana').id).toBe('stress'); expect(trapOf('cat', 'ghost').id).toBe('ghost');
  });
  it('runs sound → two judged practice words → back to the word', () => {
    const done = vi.fn(); render(<HelpMe word="desk" onClose={done} />);
    expect(screen.getByText(/No extra vowel/)).toBeInTheDocument(); fireEvent.click(screen.getByText(/Practise ➜/));
    screen.getAllByText(/Said it right/).forEach(b => fireEvent.click(b));
    fireEvent.click(screen.getByText(/Back to “desk”/)); fireEvent.click(screen.getByText(/I’m ready/)); expect(done).toHaveBeenCalledWith(true);
  });
  it('judge bar reports', () => { const j = vi.fn(); render(<JudgeBar onJudge={j} />); fireEvent.click(screen.getByText(/Not yet/)); expect(j).toHaveBeenCalledWith(false); });
});
describe('🩺 Sound Check', () => {
  beforeEach(() => { try { localStorage.clear(); } catch { /* ignore */ } });
  it('12 items, 2 per set; weak sets under 75%', () => {
    const it = checkItems(); expect(it).toHaveLength(12);
    expect(weakSets({ at: 0, by: { ssh: [1, 2], lr: [2, 2] } })).toEqual(['ssh']);
  });
  it('saves a sound map for the grade', () => {
    render(<SoundCheck ctx={{ gid: 'g5', finish: vi.fn(), record: vi.fn() }} />); fireEvent.click(screen.getByText(/Start/));
    for (let k = 0; k < 12; k++) fireEvent.click(document.querySelectorAll('.sc-choice')[0]);
    expect(screen.getByText(/Your sound map/)).toBeInTheDocument();
    const r = store.get('soundcheck.g5', null); expect(Object.keys(r.by)).toHaveLength(6);
    expect(GAME_META.find(g => g.id === 'soundcheck')).toBeTruthy();
  });
});
