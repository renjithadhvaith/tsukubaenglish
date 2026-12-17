// @ts-nocheck -- test file
/* 🥷 Puzzle Dojo: every puzzle opens at every level, takes a tap, shows a hint after a question, and the Fun Zone lists it */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { PuzzleDojoFZ, PUZZLES, BELTS, beltFor } from './index';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { HELP } from '../help';
import { HOW } from './rules';

const q = { prompt: 'cat?', options: ['cat', 'dog', 'pen', 'cup'], answer: 'cat', word: 'cat' };
const hooks = (log: any[] = []) => ({ ask: () => q, record: (w: string, ok: boolean) => log.push([w, ok]), done: (s: number, c: number, a: number) => log.push(['done', s, c, a]) });

describe('🥷 Puzzle Dojo', () => {
  it('is in the Fun Zone with rules, Japanese and teacher facts', () => {
    expect(FUN_GAMES.puzzledojo).toBeTruthy(); expect(FZ_INFO.puzzledojo).toBeTruthy(); expect(HELP.puzzledojo).toBeTruthy();
    expect(PUZZLES.length).toBe(16); expect(new Set(PUZZLES.map(p => p.id)).size).toBe(16);
    expect(beltFor(0).name).toBe('White Belt'); expect(beltFor(80).name).toBe('Black Belt'); expect(BELTS.at(-1)!.at).toBeLessThanOrEqual(12 * 3 * 3);
  });
  it('every puzzle has full rules in English and Japanese, and the Rules panel switches language', () => {
    for (const p of PUZZLES) { const h = HOW[p.id]; expect(h, p.id).toBeTruthy(); expect(h.steps.length, p.id).toBeGreaterThanOrEqual(4); h.steps.forEach(([en, ja]) => { expect(en.length).toBeGreaterThan(10); expect(ja).toMatch(/[ぁ-んァ-ン一-龯]/); }); expect(h.tip[1]).toMatch(/[ぁ-んァ-ン一-龯]/); }
    expect(HOW.picture.steps.some(([en]) => en.includes('"1\u20031"'))).toBe(true);
    render(<PuzzleDojoFZ hooks={hooks()} />);
    fireEvent.click(screen.getByText('Picture Logic').closest('button'));
    expect(document.querySelectorAll('.pd-steps li').length).toBe(HOW.picture.steps.length);
    fireEvent.click(screen.getByText('🇯🇵 日本語'));
    expect(document.querySelector('.pd-steps li').textContent).toBe(HOW.picture.steps[0][1]);
  });
  for (const d of [0, 1, 2]) it(`opens all 16 puzzles at level ${d + 1}, takes a tap and shows a hint`, async () => {
    const log: any[] = [];
    render(<PuzzleDojoFZ hooks={hooks(log)} items={[{ w: 'baseball', p: '⚾' }, { w: 'cat', p: '🐱' }, { w: 'elephant', p: '🐘' }]} />);
    fireEvent.click(screen.getAllByRole('radio')[d]);
    for (const p of PUZZLES) {
      fireEvent.click(screen.getByText(p.name).closest('button'));
      const stage = document.querySelector('.pd-stage');
      expect(stage, p.id).toBeTruthy();
      const cell = stage.querySelector('button.pd-cell, button.pd-pbtn, circle.knot, span.pd-px, button.pd2-mark, g.pd2-isl, button.pd2-sc');
      expect(cell, p.id).toBeTruthy();
      if (cell.tagName === 'BUTTON' || cell.tagName === 'g') fireEvent.click(cell); else { fireEvent.pointerDown(cell); fireEvent.pointerUp(cell); }
      fireEvent.click(screen.getByText(/Hint/).closest('button'));
      fireEvent.click(within(document.querySelector('.fz-gate')).getByText('cat')); // answer the hint question
      await act(async () => { await new Promise(r => setTimeout(r, 800)); });
      fireEvent.click(screen.getByText('← Dojo'));
    }
    expect(log.filter(x => x[0] === 'cat' && x[1] === true).length).toBe(16);
    fireEvent.click(screen.getByText('🏁 Finish'));
    expect(log.at(-1)).toEqual(['done', 0, 16, 16]);
  }, 60000);
});
