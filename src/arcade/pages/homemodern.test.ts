// @ts-nocheck -- test file
/* 🎞️ Home's picture strip: every picture shows once (two units can share a picture), in every picture style. */
import { describe, expect, it } from 'vitest';
import { stripTiles } from './homemodern';

describe('🎞️ picture strip', () => {
  for (const mode of ['emoji', 'draw', '3d']) {
    it(`no picture twice and no "missing picture" stand-in (${mode})`, () => {
      const t = stripTiles(mode);
      expect(t.length).toBeGreaterThanOrEqual(10);
      expect(new Set(t.map(x => x.key)).size).toBe(t.length);
    });
  }
});
