/* 🌙 the real sky: moon phases on known dates, Polaris over Tsukuba, and "tonight" is 8 pm Japan time */
import { describe, it, expect } from 'vitest';
import { sunMoon, altAz, lst, tonight } from './realsky';

describe('tonight’s real sky', () => {
  it('knows the phase of the Moon', () => {
    expect(sunMoon(new Date('2025-01-13T22:27:00Z')).lit).toBeGreaterThan(0.99);       // full moon
    expect(sunMoon(new Date('2025-01-29T12:36:00Z')).lit).toBeLessThan(0.01);          // new moon
    const q = sunMoon(new Date('2025-02-05T08:02:00Z')); expect(q.lit).toBeCloseTo(0.5, 1); expect(q.waxing).toBe(true);   // first quarter
  });
  it('puts Polaris about 36° above north from Tsukuba', () => {
    const [alt, az] = altAz(37.95, 89.26, lst(new Date('2026-12-06T11:00:00Z')));
    expect(alt).toBeGreaterThan(35); expect(alt).toBeLessThan(38); expect(Math.min(az, 360 - az)).toBeLessThan(2);
  });
  it('means 8 pm in Japan, whatever time it is now', () => {
    expect(tonight(new Date('2026-12-06T00:30:00Z')).toISOString()).toBe('2026-12-06T11:00:00.000Z');   // 9:30 am JST
    expect(tonight(new Date('2026-12-05T16:00:00Z')).toISOString()).toBe('2026-12-06T11:00:00.000Z');   // 1 am JST, the same day
  });
});

describe('raDec', () => {
  it('turns altitude and azimuth back into the same star', async () => {
    const { raDec } = await import('./realsky');
    const L = lst(new Date('2026-12-06T11:00:00Z'));
    for (const [ra, dec] of [[37.95, 89.26], [88.79, 7.41], [279.23, 38.78], [165.93, 61.75]] as [number, number][]) {
      const [alt, az] = altAz(ra, dec, L); const [r2, d2] = raDec(alt, az, L);
      expect(Math.abs(((r2 - ra + 540) % 360) - 180)).toBeLessThan(0.01); expect(d2).toBeCloseTo(dec, 2);
    }
  });
});
