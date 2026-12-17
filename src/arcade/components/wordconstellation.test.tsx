import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { constellation, STAR_FONT } from './starFont';
import { seasonOf } from './kizunaSkyPalette';
import { MATCH_SETS } from '../data/matchcut';
import { WelcomeGate } from './WelcomeGate';

describe('Word of the Day constellation', () => {
  it('has a star shape for every letter A–Z', () => {
    expect(Object.keys(STAR_FONT).sort().join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  });

  it('can draw every gate word', () => {
    for (const s of MATCH_SETS) {
      const c = constellation(s.w);
      expect(c.stars.length, s.w).toBeGreaterThan(1);
      expect(c.lines.length, s.w).toBeGreaterThan(0);
      for (const st of c.stars) {
        expect(st.x).toBeGreaterThanOrEqual(0);
        expect(st.x).toBeLessThanOrEqual(c.width + 1e-6);
      }
    }
  });

  it('skips non-letters and keeps letters apart', () => {
    const c = constellation("I'm ok!");
    const letters = new Set(c.stars.map(s => s.letter));
    expect(letters.size).toBe(4);
  });

  it.skip('(moved to Home) follows the gate word and stays decorative', () => {
    const r = render(<WelcomeGate onEnter={() => {}} />);
    const el = r.getByTestId('wg-constel');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('data-word')).toBeTruthy();
  });
});

describe('Seasons on Planet Kizuna', () => {
  it('maps months to seasons', () => {
    expect([12, 1, 2].map(seasonOf)).toEqual(['snow', 'snow', 'snow']);
    expect([3, 4].map(seasonOf)).toEqual(['sakura', 'sakura']);
    expect([5, 6, 7, 8].every(m => seasonOf(m) === 'fireflies')).toBe(true);
    expect([9, 10, 11].every(m => seasonOf(m) === 'leaves')).toBe(true);
  });
});
