// Activities phase 5: picture guides + sample rounds + clay art for
// Secret Number, Find Your Twin and Class Spectrum.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GUIDES } from './howto';

const pub = (url: string) => resolve(__dirname, '../../../public', url.replace(/^\//, ''));
const src = (f: string) => readFileSync(resolve(__dirname, f), 'utf8');
const IDS = ['secretnum', 'twin', 'spectrum'];

describe('phase 5 picture guides', () => {
  it('has a guide for each of the 3 activities', () => {
    for (const id of IDS) expect(GUIDES[id], id).toBeTruthy();
  });
  it('every guide has 3 steps in Japanese + English and a 5–7 frame sample round', () => {
    for (const id of IDS) {
      const g = GUIDES[id]!;
      expect(g.steps.length, id).toBe(3);
      for (const [, , ja, en] of g.steps) { expect(ja.length).toBeGreaterThan(5); expect(en.length).toBeGreaterThan(5); }
      expect(g.demo.length, id).toBeGreaterThanOrEqual(5);
      expect(g.demo.length, id).toBeLessThanOrEqual(7);
    }
  });
  it('every picture a guide uses exists in public/', () => {
    for (const id of IDS) {
      const g = GUIDES[id]!;
      for (const u of [...g.steps.map(s => s[0]), ...g.demo.map(f => f.img)]) expect(existsSync(pub(u)), u).toBe(true);
    }
  });
  it('HowTo is wired into all 3 activities', () => {
    const all = src('langacts.tsx') + src('funacts.tsx');
    for (const id of IDS) expect(all, id).toContain(`<HowTo id="${id}"`);
  });
});

describe('phase 5 clay art files', () => {
  const need = [
    ...['secret', 'higher', 'lower', 'bingo'].map(k => `clayart/secretnum/${k}.webp`),
    ...['line', 'love', 'no', 'always', 'never', 'yes', 'can', 'cant', 'sorry'].map(k => `clayart/spectrum/${k}.webp`),
    ...['twins', 'code', 'summer', 'winter', 'cats', 'dogs', 'rice', 'bread', 'dragon', 'robot', 'morning', 'night', 'moon', 'sea-floor'].map(k => `clayart/twin/${k}.webp`),
  ];
  it.each(need)('%s exists', f => expect(existsSync(pub(f))).toBe(true));
});
