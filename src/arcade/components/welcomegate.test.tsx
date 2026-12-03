import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, act, cleanup } from '@testing-library/react';
import { WelcomeGate, shouldShowGate } from './WelcomeGate';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('welcome gate', () => {
  it('shows a word, changes it with arrows and keyboard, and enters once', () => {
    vi.useFakeTimers();
    const onEnter = vi.fn();
    const r = render(<WelcomeGate onEnter={onEnter} />);

    const heading = () => r.container.querySelector('h1')?.textContent ?? '';
    const w1 = heading();
    expect(w1.length).toBeGreaterThan(0);

    // Next word via › button
    fireEvent.click(r.getByLabelText('Next word'));
    const w2 = heading();
    expect(w2).not.toBe(w1);

    // Previous word via ‹ button returns to w1
    fireEvent.click(r.getByLabelText('Previous word'));
    expect(heading()).toBe(w1);

    // ArrowRight key advances word
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(heading()).toBe(w2);

    // Primary button is focused on load; clicking twice still calls onEnter only once
    const enterBtn = r.getByRole('button', { name: /Let’s go!/i });
    fireEvent.click(enterBtn);
    fireEvent.click(enterBtn);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('shows on every load regardless of sessionStorage, and ?nogate skips it', () => {
    sessionStorage.setItem('hub.gate.seen', '1');
    expect(shouldShowGate('')).toBe(true);
    expect(shouldShowGate('?pics=3d')).toBe(true);
    expect(shouldShowGate('?nogate')).toBe(false);
    expect(shouldShowGate('?nogate=1')).toBe(false);
    expect(shouldShowGate('?pics=3d&nogate')).toBe(false);
    sessionStorage.clear();
  });

  it('alternates Tsunagi speech bubble between the word prompt and tip of the day', () => {
    vi.useFakeTimers();
    const r = render(<WelcomeGate onEnter={vi.fn()} />);
    expect(r.container.textContent).toContain('Every picture is a');

    act(() => {
      vi.advanceTimersByTime(6100);
    });
    expect(r.container.textContent).not.toContain('Every picture is a');
  });
});
