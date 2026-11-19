// @ts-nocheck -- test file
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { GlassCarousel, type GcItem } from './glasscarousel';
import { store } from '../lib/core';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  store.del('gc.k.test-grades');
});

function makeGradeItems(onUnitClick: (route: string) => void, onGradeClick: (gid: string) => void): GcItem[] {
  const grades = [3, 4, 5, 6, 7, 8, 9];
  return grades.map(g => ({
    key: `g${g}`,
    label: `Grade ${g}`,
    sub: `${g + 4} units`,
    color: '#22c55e',
    go: () => onGradeClick(`g${g}`),
    goLabel: `Open Grade ${g}`,
    front: (
      <>
        <span className="gc-num">{g}</span>
        <span className="gc-title">Grade {g}</span>
      </>
    ),
    back: (
      <>
        <h3>Grade {g} Units</h3>
        <ul className="gc-ulist">
          <li>
            <button
              type="button"
              className="gc-ubtn"
              data-unit-route={`g${g}/u1`}
              onClick={e => {
                e.stopPropagation();
                onUnitClick(`g${g}/u1`);
              }}
            >
              <b>1</b>
              <span className="gc-ulist-title">Grade {g} Unit 1</span>
            </button>
          </li>
        </ul>
      </>
    ),
  }));
}

describe('🎠 GlassCarousel — Flip Isolation & Wrong-Grade Flash Regression', () => {
  it('REGRESSION: off-screen Grade 9 is fully hidden (display: none) and never flashes when flipping Grade 3, 4, or 5', () => {
    vi.useFakeTimers();
    const onUnit = vi.fn();
    const onGrade = vi.fn();

    for (const [startIdx, expectedGrade] of [
      [0, 3],
      [1, 4],
      [2, 5],
    ] as const) {
      store.del('gc.k.test-grades');
      const { container, unmount } = render(
        <GlassCarousel
          id="test-grades"
          items={makeGradeItems(onUnit, onGrade)}
          start={startIdx}
          label="Pick your grade"
        />
      );

      const cards = container.querySelectorAll('.gc-card') as NodeListOf<HTMLElement>;
      const activeCard = cards[startIdx]!;
      const grade9Card = cards[6]!;

      // Grade 9 is off-screen (distance >= 4 > 3.6) and MUST be display: none
      expect(grade9Card.style.display).toBe('none');
      expect(grade9Card.style.visibility).toBe('hidden');
      expect(grade9Card.style.opacity).toBe('0');

      // Active card is visible and matches expected grade on both front and back
      expect(activeCard.style.display).toBe('');
      expect(activeCard.querySelector('.gc-front')?.textContent).toContain(`Grade ${expectedGrade}`);
      expect(activeCard.querySelector('.gc-back')?.textContent).toContain(`Grade ${expectedGrade} Units`);

      // Flip active card open
      fireEvent.click(screen.getByLabelText(`Show units for Grade ${expectedGrade}`));
      expect(activeCard.classList.contains('gc-open')).toBe(true);
      expect(grade9Card.classList.contains('gc-open')).toBe(false);
      // Grade 9 stays display: none during the flip
      expect(grade9Card.style.display).toBe('none');

      // Settle flip
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(activeCard.classList.contains('gc-flat')).toBe(true);
      expect(grade9Card.style.display).toBe('none');

      // Flip back to front
      fireEvent.click(activeCard.querySelector('.gc-flip-back')!);
      expect(activeCard.classList.contains('gc-open')).toBe(false);
      expect(grade9Card.style.display).toBe('none');

      unmount();
    }
  });

  it('allows clicking unit buttons on the reverse side, switching to Grade 9, and rapid interactions without misrouting', () => {
    vi.useFakeTimers();
    const onUnit = vi.fn();
    const onGrade = vi.fn();

    const { container } = render(
      <GlassCarousel
        id="test-grades"
        items={makeGradeItems(onUnit, onGrade)}
        start={2} // Grade 5
        label="Pick your grade"
      />
    );

    const cards = container.querySelectorAll('.gc-card') as NodeListOf<HTMLElement>;

    // Flip Grade 5 open and settle
    fireEvent.click(screen.getByLabelText('Show units for Grade 5'));
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Click Unit 1 on Grade 5 back -> navigates directly to g5/u1
    const g5UnitBtn = cards[2]!.querySelector('[data-unit-route="g5/u1"]')!;
    fireEvent.click(g5UnitBtn);
    expect(onUnit).toHaveBeenCalledWith('g5/u1');
    expect(onGrade).not.toHaveBeenCalled();

    // Flip back, then switch to Grade 9 via its tab dot
    fireEvent.click(cards[2]!.querySelector('.gc-flip-back')!);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Grade 9' }));
    act(() => {
      vi.advanceTimersByTime(1200);
    });

    // Now Grade 9 is active & visible, while Grade 3 (index 0) is culled with display: none
    expect(cards[6]!.style.display).toBe('');
    expect(cards[0]!.style.display).toBe('none');

    // Flip Grade 9 open, settle, and click its Unit 1
    fireEvent.click(screen.getByLabelText('Show units for Grade 9'));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.click(cards[6]!.querySelector('[data-unit-route="g9/u1"]')!);
    expect(onUnit).toHaveBeenCalledWith('g9/u1');
  });
});
