import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { constellation, STAR_FONT } from './starFont';
import { seasonOf } from './kizunaSkyPalette';
import { MATCH_SETS } from '../data/matchcut';
import { WodStars, rowsFor } from './WordConstellation';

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

  it('a long two-word phrase goes on two rows only in a narrow card', () => {
    expect(rowsFor('host family', true)).toEqual(['host', 'family']);
    expect(rowsFor('host family', false)).toEqual(['host family']);
    expect(rowsFor('ice cream', true)).toEqual(['ice', 'cream']);
    expect(rowsFor('lion', true)).toEqual(['lion']);
  });

  it('turns the Home Word of the Day card into a night sky (decorative)', () => {
    const r = render(<button className="u-card u-wod"><WodStars word="host family" /><span className="ua-wodtitle">📖 Word of the Day</span></button>);
    const card = r.container.querySelector('.u-wod')!;
    expect(card.classList.contains('has-sky')).toBe(true);
    expect(['stars', 'pic']).toContain(card.getAttribute('data-phase'));
    const sky = r.getByTestId('wod-stars');
    expect(sky.getAttribute('aria-hidden')).toBe('true');
    expect(sky.querySelectorAll('circle.cl-star').length).toBeGreaterThan(10);
    r.unmount();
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
