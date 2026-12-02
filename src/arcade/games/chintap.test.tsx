// @ts-nocheck
/* 🚀 Chin-Tap Rocket */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { pickWords, judge, ChinTap, TRAP_WORDS } from './chintap';
import { syllables } from '../lib/syllables';
import { GAME_META } from './meta';
import { SENTENCE_GAMES } from './sentences';

describe('🚀 Chin-Tap Rocket', () => {
  it('one tap per beat', () => { expect(judge(1, 1)).toBe('ok'); expect(judge(2, 1)).toBe('over'); expect(judge(1, 2)).toBe('under'); });
  it('picks 8 words with clear beats, unit words first, mostly katakana traps', () => {
    const w = pickWords([{ w: 'desk' }, { w: 'pencil' }, { w: 'eraser' }, { w: 'go straight' }]);
    expect(w).toHaveLength(8); expect(w.every(x => x.n >= 1 && x.n <= 3)).toBe(true);
    expect(w.some(x => x.w === 'desk')).toBe(true); expect(w.filter(x => x.trap).length).toBeGreaterThanOrEqual(4);
    expect(w.some(x => x.w === 'go straight')).toBe(false);
    for (const t of TRAP_WORDS) expect(syllables(t)).toBeTruthy();
  });
  it('a clean tap launches, a double tap overloads', () => {
    vi.useFakeTimers();
    const c = { pool: [{ w: 'cat' }], all: [], tv: false, finish: vi.fn(), record: vi.fn() };
    render(<ChinTap ctx={c} />); fireEvent.click(screen.getByText(/Start the countdown/));
    const word = document.querySelector('.ct-word b').textContent; const n = syllables(word).n;
    const btn = screen.getByLabelText('Launch button');
    for (let k = 0; k < n + 1; k++) { fireEvent.pointerDown(btn); fireEvent.pointerUp(btn); act(() => { vi.advanceTimersByTime(200); }); }
    act(() => { vi.advanceTimersByTime(1200); });
    expect(screen.getByText(/SYSTEM OVERLOAD/)).toBeInTheDocument();
    expect(c.record).toHaveBeenCalledWith(word.toLowerCase(), false);
    vi.useRealTimers();
  });
  it('is registered for every grade', () => { const m = GAME_META.find(g => g.id === 'chintap'); expect(m.need()).toBeNull(); expect(SENTENCE_GAMES.chintap).toBeTruthy(); });
});
