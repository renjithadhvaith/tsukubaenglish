// @ts-nocheck
/* 🏃 Echo Runner */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { classify, track, kanaize, levelSentences, EchoRunner } from './echorunner';
import { GAME_META } from './meta';

describe('🏃 Echo Runner', () => {
  it('colours the right words', () => {
    expect(classify('desk').kind).toBe('red'); expect(classify('cat').kind).toBe('red');
    expect(classify('street').kind).toBe('green'); expect(classify('play').kind).toBe('green');
    expect(classify('park').kind).toBe('blue'); expect(classify('pencil').kind).toBe('blue');
    expect(classify('the').kind).toBeNull(); expect(classify('on').kind).toBeNull();
    const t = track('Put your red cap on the desk.'); expect(t.filter(w => w.kind).length).toBeLessThanOrEqual(3); expect(t.at(-1).post).toBe('.');
  });
  it('katakana-izes for the boss and replay', () => {
    expect(kanaize('milk').join('-')).toBe('mi-ru-ku'); expect(kanaize('desk').join('-')).toBe('de-su-ku'); expect(kanaize('bed').join('-')).toBe('be-do');
  });
  it('builds unit levels and lower-grade boss levels', () => {
    const l = levelSentences('g6', 'u5', ['I went to the park by bus.', 'Where is the post office?'], [{ w: 'cat' }]);
    expect(l.unit.length).toBeGreaterThan(0); expect(l.boss.length).toBeGreaterThan(0);
  });
  it('a clean tap clears a red word; a double tap is a SPLAT', () => {
    vi.useFakeTimers();
    const c = { gid: 'g5', pool: [], all: [], sents: ['I like the desk.'], tv: false, finish: vi.fn(), record: vi.fn() };
    render(<EchoRunner ctx={c} />);
    fireEvent.click(screen.getByText(/Tap each beat/)); fireEvent.click(screen.getByText(/Scout the track/));
    fireEvent.click(screen.getByText(/Run!/));
    act(() => { vi.advanceTimersByTime(4000); });
    const tap = screen.getByText(/Tap once per beat/).closest('button');
    fireEvent.pointerDown(tap); act(() => { vi.advanceTimersByTime(200); }); fireEvent.pointerDown(tap); act(() => { vi.advanceTimersByTime(1200); });
    expect(screen.getByText(/SPLAT!/, { selector: 'p' })).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Try again/)); fireEvent.pointerDown(screen.getByText(/Tap once per beat/).closest('button')); act(() => { vi.advanceTimersByTime(1200); });
    expect(c.record).toHaveBeenLastCalledWith(expect.any(String), true);
    vi.useRealTimers();
  });
  it('is registered', () => { expect(GAME_META.find(g => g.id === 'echorunner')).toBeTruthy(); });
});
