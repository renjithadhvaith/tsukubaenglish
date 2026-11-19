import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LittleNumberWorld } from './littlenumberworld';
import { GAME_META } from './meta';
import { SENTENCE_GAMES } from './sentences';
import { HELP } from './help';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('🌱 Little Number World — UI, Baby Explorer & Grade 3 Classroom Flow', () => {
  it('registers Little Number World in GAME_META, SENTENCE_GAMES, and HELP', () => {
    expect(GAME_META.some((g) => g.id === 'numberworld')).toBe(true);
    expect(SENTENCE_GAMES['numberworld']).toBeDefined();
    expect(HELP['numberworld']).toBeDefined();
  });

  it('shows two large entry cards (Baby Explorer and Grade 3 English Explorer) on open', () => {
    render(<LittleNumberWorld force2D />);
    expect(screen.getByTestId('nw-entry-screen')).toBeInTheDocument();
    expect(screen.getByTestId('nw-enter-baby')).toBeInTheDocument();
    expect(screen.getByTestId('nw-enter-grade3')).toBeInTheDocument();
  });

  it('runs Baby Explorer: Count Together (no duplicate counting), Feed Animal, Pop & Count, Train, and Parent Settings', () => {
    render(<LittleNumberWorld force2D />);
    fireEvent.click(screen.getByTestId('nw-enter-baby'));

    expect(screen.getByTestId('nw-world')).toHaveAttribute('data-mode', 'baby');
    expect(screen.getByTestId('nw-stage-2d')).toBeInTheDocument();

    // Count Together: tap first item twice -> count must stay 1 (never double-count!)
    const firstItem = screen.getByTestId('nw-item-item-0');
    fireEvent.click(firstItem);
    expect(screen.getByTestId('nw-counted-badge').textContent).toContain('1');
    fireEvent.click(firstItem);
    expect(screen.getByTestId('nw-counted-badge').textContent).toContain('1');

    // Switch to Feed the Animal -> check empty basket triggers gentle encouragement, never failure
    fireEvent.click(screen.getByTestId('nw-act-feed_animal'));
    fireEvent.click(screen.getByTestId('nw-feed-check-btn'));
    expect(screen.getByTestId('nw-feedback')).toBeInTheDocument();
    expect(screen.getByTestId('nw-feedback').textContent).toContain('count together');

    // Switch to Pop & Count -> balloons appear and pop on tap
    fireEvent.click(screen.getByTestId('nw-act-pop_count'));
    const balloon0 = screen.getByTestId('nw-item-balloon-0');
    fireEvent.click(balloon0);
    expect(screen.getByTestId('nw-counted-badge').textContent).toContain('1');

    // Switch to Little Number Train: starts at 1-3, scales to 1-5 and 1-10 with 10 distinct colourful coaches
    fireEvent.click(screen.getByTestId('nw-act-baby_train'));
    expect(screen.getByTestId('nw-train-wrap')).toBeInTheDocument();
    expect(screen.getByTestId('nw-train-2d')).toBeInTheDocument();
    expect(screen.getByTestId('nw-train-locomotive')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^nw-train-slot-/)).toHaveLength(3);

    // Switch to 1-10 + Tap & Count -> all 10 numbered coaches visible with 10 distinct colours
    fireEvent.click(screen.getByTestId('nw-baby-train-len-10'));
    fireEvent.click(screen.getByTestId('nw-baby-train-tap-mode'));
    const all10 = screen.getAllByTestId(/^nw-train-slot-/);
    expect(all10).toHaveLength(10);
    const colors = new Set(all10.map((el) => el.getAttribute('data-coach-color')));
    expect(colors.size).toBe(10);
    // Tap coach 7 to bounce & speak
    fireEvent.click(screen.getByTestId('nw-train-slot-7'));

    // Open Parent Settings modal & reset progress
    fireEvent.click(screen.getByTestId('nw-open-settings-btn'));
    expect(screen.getByTestId('nw-settings-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nw-reset-baby-progress'));
  });

  it('runs Grade 3 English Explorer: Classroom Mode, 20-option Treasure Hunt, Fruit Market role swap, Missing Number, Shape Counter & Q&A', () => {
    render(<LittleNumberWorld force2D />);
    fireEvent.click(screen.getByTestId('nw-enter-grade3'));

    expect(screen.getByTestId('nw-world')).toHaveAttribute('data-mode', 'grade3');
    expect(screen.getByTestId('nw-teacher-controls')).toBeInTheDocument();

    // Toggle Classroom TV mode
    fireEvent.click(screen.getByTestId('nw-classroom-toggle'));
    expect(screen.getByTestId('nw-world').className).toContain('nw-classroom');

    // Reveal Answer in How Many?
    fireEvent.click(screen.getByTestId('nw-reveal-btn'));
    expect(screen.getByTestId('nw-feedback')).toBeInTheDocument();

    // Set 20 options and open Classroom Treasure Hunt -> renders 20 selectable objects
    fireEvent.change(screen.getByTestId('nw-g3-options'), { target: { value: '20' } });
    fireEvent.click(screen.getByTestId('nw-act-treasure_hunt'));
    const treasureItems = screen.getAllByTestId(/^nw-item-th-/);
    expect(treasureItems).toHaveLength(20);

    // Fruit Market: role swap A <-> B works
    fireEvent.click(screen.getByTestId('nw-act-fruit_market'));
    expect(screen.getByTestId('nw-fruit-market').textContent).toContain('Student A = Shopkeeper');
    fireEvent.click(screen.getByTestId('nw-swap-roles-btn'));
    expect(screen.getByTestId('nw-fruit-market').textContent).toContain('Student B = Shopkeeper');

    // Missing Number
    fireEvent.click(screen.getByTestId('nw-act-missing_number'));
    expect(screen.getByTestId('nw-sequence-row')).toBeInTheDocument();
    expect(screen.getByTestId('nw-seq-blank')).toBeInTheDocument();

    // Shape Counter with 20 mixed shapes
    fireEvent.click(screen.getByTestId('nw-act-shape_counter'));
    expect(screen.getAllByTestId(/^nw-item-sh-/)).toHaveLength(20);

    // Q&A Challenge
    fireEvent.click(screen.getByTestId('nw-act-qa_challenge'));
    expect(screen.getByTestId('nw-qa-panel')).toBeInTheDocument();
  });
});
