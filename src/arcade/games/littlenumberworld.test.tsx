import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Grade3CountingActivity, LittleNumberWorld } from './littlenumberworld';
import { GAME_META } from './meta';
import { SENTENCE_GAMES } from './sentences';
import { HELP } from './help';

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = '';
});

describe('🌱 Little Number World (Baby-Only) & 🎒 Grade 3 Relocated Unit Activities', () => {
  it('registers all 8 relocated Grade 3 activities ONCE with accurate Let’s Try 1 unit scoping (and keeps Little Number World separate)', () => {
    const g3Ids = [
      'g3howmany',
      'g3listenfind',
      'g3train',
      'g3missingnum',
      'g3qa',
      'g3fruitmarket',
      'g3shapes',
      'g3treasure',
    ];
    for (const id of g3Ids) {
      expect(GAME_META.filter((g) => g.id === id)).toHaveLength(1);
      expect(SENTENCE_GAMES[id]).toBeDefined();
      expect(HELP[id]).toBeDefined();
    }
    // Generic numberworld is removed from unit GAME_META (Baby-only at #/numbers)
    expect(GAME_META.some((g) => g.id === 'numberworld')).toBe(false);

    // Verify exact unit scoping via need()
    const needOf = (id: string) => GAME_META.find((g) => g.id === id)!.need([], [], []);

    window.location.hash = '#/g3/u3';
    expect(needOf('g3howmany')).toBeNull();
    expect(needOf('g3listenfind')).toBeNull();
    expect(needOf('g3train')).toBeNull();
    expect(needOf('g3missingnum')).toBeNull();
    expect(needOf('g3qa')).toBeNull();
    expect(needOf('g3fruitmarket')).not.toBeNull();
    expect(needOf('g3shapes')).not.toBeNull();
    expect(needOf('g3treasure')).not.toBeNull();

    window.location.hash = '#/g3/u5';
    expect(needOf('g3fruitmarket')).toBeNull();
    expect(needOf('g3listenfind')).toBeNull();
    expect(needOf('g3qa')).toBeNull();
    expect(needOf('g3howmany')).not.toBeNull();

    window.location.hash = '#/g3/u7';
    expect(needOf('g3shapes')).toBeNull();
    expect(needOf('g3listenfind')).toBeNull();
    expect(needOf('g3qa')).not.toBeNull();

    window.location.hash = '#/g3/u8';
    expect(needOf('g3treasure')).toBeNull();
    expect(needOf('g3listenfind')).toBeNull();
    expect(needOf('g3qa')).toBeNull();

    window.location.hash = '#/g3/u9';
    expect(needOf('g3listenfind')).toBeNull();
    expect(needOf('g3qa')).toBeNull();

    // Units 1, 2, 4, 6 remain untouched
    for (const untouched of ['u1', 'u2', 'u4', 'u6']) {
      window.location.hash = `#/g3/${untouched}`;
      for (const id of g3Ids) {
        expect(needOf(id)).not.toBeNull();
      }
    }
  });

  it('opens Little Number World directly in Baby-only mode (zero Grade 3 UI) and supports all 6 Baby activities', () => {
    render(<LittleNumberWorld force2D />);

    // Directly in Baby Explorer — NO Grade 3 mode card or Teacher Controls
    expect(screen.getByTestId('nw-world')).toHaveAttribute('data-mode', 'baby');
    expect(screen.queryByTestId('nw-enter-grade3')).toBeNull();
    expect(screen.queryByTestId('nw-teacher-controls')).toBeNull();
    expect(screen.getByTestId('nw-stage-2d')).toBeInTheDocument();

    // Count Together: tap first item twice -> count must stay 1 (never double-count!)
    const firstItem = screen.getByTestId('nw-item-item-0');
    fireEvent.click(firstItem);
    expect(screen.getByTestId('nw-counted-badge').textContent).toContain('1');
    fireEvent.click(firstItem);
    expect(screen.getByTestId('nw-counted-badge').textContent).toContain('1');

    // Feed the Animal -> gentle encouragement on empty basket
    fireEvent.click(screen.getByTestId('nw-act-feed_animal'));
    fireEvent.click(screen.getByTestId('nw-feed-check-btn'));
    expect(screen.getByTestId('nw-feedback').textContent).toContain('count together');

    // Pop & Count -> balloon pops cleanly
    fireEvent.click(screen.getByTestId('nw-act-pop_count'));
    fireEvent.click(screen.getByTestId('nw-item-balloon-0'));
    expect(screen.getByTestId('nw-counted-badge').textContent).toContain('1');

    // Little Number Train: 1-3 -> 1-10 with 10 distinct colourful coaches
    fireEvent.click(screen.getByTestId('nw-act-baby_train'));
    expect(screen.getByTestId('nw-train-2d')).toBeInTheDocument();
    expect(screen.getByTestId('nw-train-locomotive')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^nw-train-slot-/)).toHaveLength(3);

    fireEvent.click(screen.getByTestId('nw-baby-train-len-10'));
    fireEvent.click(screen.getByTestId('nw-baby-train-tap-mode'));
    const all10 = screen.getAllByTestId(/^nw-train-slot-/);
    expect(all10).toHaveLength(10);
    expect(new Set(all10.map((el) => el.getAttribute('data-coach-color'))).size).toBe(10);

    // Parent Settings modal with SFX volume slider & progress reset
    fireEvent.click(screen.getByTestId('nw-open-settings-btn'));
    expect(screen.getByTestId('nw-settings-modal')).toBeInTheDocument();
    expect(screen.getByTestId('nw-sfx-volume')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nw-reset-baby-progress'));
  });

  it('launches relocated Grade 3 activities with unit-appropriate default category, Classroom TV mode, and up to 20 options', () => {
    // Unit 8 Classroom Treasure Hunt -> classroom category & 20 selectable objects
    window.location.hash = '#/g3/u8/g3treasure';
    const { unmount } = render(<Grade3CountingActivity activity="treasure_hunt" force2D />);
    expect(screen.getByTestId('nw-world')).toHaveAttribute('data-mode', 'grade3');
    expect(screen.getByTestId('nw-teacher-controls')).toBeInTheDocument();
    expect((screen.getByTestId('nw-category-select') as HTMLSelectElement).value).toBe('classroom');

    fireEvent.click(screen.getByTestId('nw-classroom-toggle'));
    expect(screen.getByTestId('nw-world').className).toContain('nw-classroom');

    fireEvent.change(screen.getByTestId('nw-g3-options'), { target: { value: '20' } });
    expect(screen.getAllByTestId(/^nw-item-th-/)).toHaveLength(20);
    unmount();

    // Unit 5 Fruit Market -> fruit category & Shopkeeper/Customer role swap
    window.location.hash = '#/g3/u5/g3fruitmarket';
    const fm = render(<Grade3CountingActivity activity="fruit_market" force2D />);
    expect((screen.getByTestId('nw-category-select') as HTMLSelectElement).value).toBe('fruit');
    expect(screen.getByTestId('nw-fruit-market').textContent).toContain('Student A = Shopkeeper');
    fireEvent.click(screen.getByTestId('nw-swap-roles-btn'));
    expect(screen.getByTestId('nw-fruit-market').textContent).toContain('Student B = Shopkeeper');
    fm.unmount();

    // Unit 7 Shape Counter -> shapes category (stars remain a legitimate shape vocabulary item!)
    window.location.hash = '#/g3/u7/g3shapes';
    const sc = render(<Grade3CountingActivity activity="shape_counter" force2D />);
    expect((screen.getByTestId('nw-category-select') as HTMLSelectElement).value).toBe('shapes');
    sc.unmount();
  });
});

describe('🧹 closing the screen cancels its delayed voice lines (CI, PR #35)', () => {
  it('leaves no timer behind once unmounted, so nothing runs after the test page is gone', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      /* opening the screen starts a round, whose spoken prompt waits 180 ms (no click here: the app shell's own
         click listeners would add timers that are not this screen's) */
      const { unmount } = render(<LittleNumberWorld force2D />);
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      unmount();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('🚂 Number Train: tap a coach first, then its number (21 Nov 2026)', () => {
  it('the tapped empty coach glows, a wrong number keeps it chosen, the right number fills it', () => {
    render(<LittleNumberWorld force2D />);
    fireEvent.click(screen.getByTestId('nw-act-baby_train'));
    fireEvent.click(screen.getByTestId('nw-baby-train-len-5'));
    fireEvent.click(screen.getByTestId('nw-baby-train-order-mode'));
    const empty = screen.getAllByTestId(/^nw-train-slot-/).filter((el) => el.className.includes('is-empty'));
    expect(empty.length).toBeGreaterThan(0);
    const slot = empty[empty.length - 1]!;
    const n = Number(slot.getAttribute('data-testid')!.replace('nw-train-slot-', ''));
    fireEvent.click(slot);
    expect(slot.className).toContain('is-picked');
    const trayNums = screen.getAllByTestId(/^nw-tray-/).map((el) => Number(el.getAttribute('data-testid')!.replace('nw-tray-', '')));
    const wrong = trayNums.find((x) => x !== n);
    if (wrong !== undefined) {
      fireEvent.click(screen.getByTestId('nw-tray-' + wrong));
      expect(screen.getByTestId('nw-train-slot-' + n).className).toContain('is-picked');
    }
    fireEvent.click(screen.getByTestId('nw-tray-' + n));
    const filled = screen.getByTestId('nw-train-slot-' + n);
    expect(filled.className).toContain('is-filled');
    expect(filled.className).not.toContain('is-picked');
  });
});

describe('🧭 Little Explorer World landing Hub (no auto-open Garage, no entry questions)', () => {
  it('opens on the Activity Hub with zero auto-opened Truck Garage and zero spoken counting timers', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const { unmount } = render(<LittleNumberWorld />);

      expect(screen.getByTestId('nw-explorer-hub')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Tap Dump Truck' })).toBeNull();
      expect(screen.queryByTestId('nw-prompt-card')).toBeNull();
      expect(screen.queryByTestId('nw-repeat-audio-btn')).toBeNull();
      expect(vi.getTimerCount()).toBe(0);

      fireEvent.click(screen.getByTestId('nw-hub-vehicles'));
      expect(screen.getByRole('button', { name: 'Tap Dump Truck' })).toBeInTheDocument();
      expect(screen.queryByTestId('nw-prompt-card')).toBeNull();

      fireEvent.click(screen.getByTestId('nw-back-hub-btn'));
      expect(screen.getByTestId('nw-explorer-hub')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('nw-hub-count_together'));
      expect(screen.getByTestId('nw-prompt-card')).toBeInTheDocument();
      expect(screen.getByTestId('nw-stage-2d')).toBeInTheDocument();

      unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});
