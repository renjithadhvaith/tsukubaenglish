// @ts-nocheck -- test file
/* 🃏 Swipe cards (flash cards): a long slide sends the card away in that direction, a short slide springs back,
   a tap is still a tap, and an up/down slide (scrolling) does nothing. */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';

/* jsdom has no PointerEvent: a MouseEvent with a pointer id carries clientX / clientY like the real one */
if (typeof window !== 'undefined' && !window.PointerEvent) {
  window.PointerEvent = class PointerEvent extends MouseEvent { constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; } };
}
vi.mock('../lib/sfx', () => ({ sfx: { sci: () => {} } }));
import { SwipeCard } from './swipecard';

function setup() {
  const onSwipe = vi.fn(); const onTap = vi.fn();
  const r = render(<SwipeCard cardKey="a" onSwipe={onSwipe} onTap={onTap}><b>card</b></SwipeCard>);
  const el = r.container.querySelector('.u-sw-card');
  const slide = (dx, dy = 0) => {
    fireEvent.pointerDown(el, { clientX: 100, clientY: 100, pointerId: 1, button: 0 });
    for (let k = 1; k <= 6; k++) fireEvent.pointerMove(el, { clientX: 100 + dx * k / 6, clientY: 100 + dy * k / 6, pointerId: 1 });
    fireEvent.pointerUp(el, { clientX: 100 + dx, clientY: 100 + dy, pointerId: 1 });
    fireEvent.click(el);
  };
  return { el, onSwipe, onTap, slide };
}
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('🃏 SwipeCard', () => {
  it('a long slide to the right is "got it" (1), to the left is "again" (-1)', () => {
    vi.useFakeTimers();
    const a = setup(); a.slide(200); act(() => { vi.advanceTimersByTime(400); });
    expect(a.onSwipe).toHaveBeenCalledWith(1); expect(a.onTap).not.toHaveBeenCalled(); cleanup();
    const b = setup(); b.slide(-200); act(() => { vi.advanceTimersByTime(400); });
    expect(b.onSwipe).toHaveBeenCalledWith(-1); expect(b.onTap).not.toHaveBeenCalled();
  });
  it('a short slide springs back: no swipe and no tap', () => {
    vi.useFakeTimers();
    const a = setup(); a.slide(40); act(() => { vi.advanceTimersByTime(400); });
    expect(a.onSwipe).not.toHaveBeenCalled(); expect(a.onTap).not.toHaveBeenCalled();
  });
  it('a tap is still a tap, and scrolling up/down is neither', () => {
    vi.useFakeTimers();
    const a = setup(); a.slide(0); expect(a.onTap).toHaveBeenCalledTimes(1);
    const b = setup(); b.slide(5, -150); act(() => { vi.advanceTimersByTime(400); }); expect(b.onSwipe).not.toHaveBeenCalled();
  });
});
