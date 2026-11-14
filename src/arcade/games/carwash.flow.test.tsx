// @vitest-environment jsdom
/* 🚗 Colour Car Wash, played for real: a new car must arrive GREY — never showing its answer colour (Nov 14 bug). */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, act, cleanup } from '@testing-library/react';

vi.mock('../components/ui', () => ({ confetti: () => {} }));
vi.mock('../lib/speech', () => ({ say: () => {}, stopSpeech: () => {} }));
import { CarWash, cwPlan } from './carwash';

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('Colour Car Wash round change', () => {
  it('every new car is grey from its very first frame to the moment it is washed', () => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const plan = cwPlan(() => 0);
    const finish = vi.fn();
    const ctx = { record: vi.fn(), finish, tv: false } as any;
    const { container } = render(<CarWash ctx={ctx} />);
    /* record EVERY committed frame: a browser paints a bad first frame even when an effect fixes it a moment
       later, so look at the attribute history (oldValue), not only at the DOM now. A car is never washed back to
       grey, so "was a colour, now grey" can only mean a NEW car arrived painted. */
    let tapped = 0; const bad: string[] = [];
    const scan = (recs: MutationRecord[]) => recs.forEach((m) => {
      const el = m.target as HTMLElement;
      if (m.type !== 'attributes' || !el.classList?.contains('cw-bounce')) return;
      const was = /--cw-paint:\s*([^;]+)/.exec(m.oldValue || '')?.[1]?.trim().toUpperCase();
      if (was && was !== '#9AA0A6' && /#9AA0A6/i.test(el.getAttribute('style') || '')) bad.push('a car showed ' + was + ' before turning grey');
    });
    const mo = new MutationObserver(scan);
    const step = (ms: number) => { act(() => { vi.advanceTimersByTime(ms); }); scan(mo.takeRecords()); };
    mo.observe(container, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['style'] });
    for (let r = 0; r < 3; r++) {
      step(1200);
      expect((container.querySelector('.cw-scene') as HTMLElement).className).toContain('cw-ask');
      expect((container.querySelector('.cw-bounce') as HTMLElement).style.getPropertyValue('--cw-paint').toUpperCase()).toBe('#9AA0A6');
      const btn = container.querySelector(`button[aria-label="${plan[r]!.colour.w}"]`) as HTMLButtonElement;
      tapped = r + 1; void tapped; act(() => { fireEvent.click(btn); }); scan(mo.takeRecords());
      /* step through the wash, the drive-out and the next car's arrival 50 ms at a time */
      for (let ms = 0; ms < 2700; ms += 50) {
        step(50);
      }
    }
    mo.disconnect();
    expect(bad).toEqual([]);
  });
});
