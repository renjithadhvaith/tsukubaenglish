import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, act, cleanup } from '@testing-library/react';
import { WelcomeGate, shouldShowGate } from './WelcomeGate';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('welcome gate', () => {
  it('shows a word, changes it with arrows, keyboard, and swipe, and enters once', () => {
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

    // Touch swipe right returns to w1
    const frame = r.container.querySelector('.wg-frame');
    expect(frame).toBeTruthy();
    fireEvent.touchStart(frame!, { touches: [{ clientX: 80, clientY: 200 }] });
    fireEvent.touchEnd(frame!, { changedTouches: [{ clientX: 200, clientY: 205 }] });
    expect(heading()).toBe(w1);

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

  it('alternates Tsunagi speech bubble automatically and immediately when Tsunagi is tapped', () => {
    vi.useFakeTimers();
    const r = render(<WelcomeGate onEnter={vi.fn()} />);
    expect(r.container.textContent).toContain('Every picture is a');

    // Tap Tsunagi to immediately switch to the pronunciation tip
    fireEvent.click(r.getByLabelText(/Tap Tsunagi/i));
    expect(r.container.textContent).not.toContain('Every picture is a');

    // Auto-cycle switches back after 6 s
    act(() => {
      vi.advanceTimersByTime(6100);
    });
    expect(r.container.textContent).toContain('Every picture is a');
  });

  it('falls back to the still Tsunagi pose when the Phase 2 motion video fails to load', () => {
    const spy = vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('probably');
    try {
      const r = render(<WelcomeGate onEnter={vi.fn()} />);
      const video = r.container.querySelector('video.wg-tsu-img');
      expect(video).toBeTruthy();
      fireEvent.error(video!);
      expect(r.container.querySelector('video.wg-tsu-img')).toBeNull();
      const img = r.container.querySelector('img.wg-tsu-img');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('src')).toBe('/tsunagi/poses/082-teacher-pointer.webp');
    } finally {
      spy.mockRestore();
    }
  });
});
