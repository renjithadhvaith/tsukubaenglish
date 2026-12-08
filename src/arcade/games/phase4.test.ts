// Activities phase 4: picture guides + sample rounds + clay art for
// Say It Like, Mystery Reveal, Flash Count, Gacha Talk and Spyfall.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GUIDES } from './howto';

const pub = (url: string) => resolve(__dirname, '../../../public', url.replace(/^\//, ''));
const src = (f: string) => readFileSync(resolve(__dirname, f), 'utf8');
const IDS = ['sayitlike', 'reveal', 'flashcount', 'gacha', 'spyfall'];

describe('phase 4 picture guides', () => {
  it('has a guide for each of the 5 activities', () => {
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
  it('HowTo is wired into all 5 activities', () => {
    const all = src('topacts.tsx') + src('altacts.tsx') + src('langacts.tsx');
    for (const id of IDS) expect(all, id).toContain(`<HowTo id="${id}"`);
  });
});

describe('phase 4 clay art files', () => {
  const need = [
    ...['angry', 'surprised', 'sad', 'sleepy', 'excited', 'scared', 'very-happy', 'bored'].map(k => `clayart/feel/${k}.webp`),
    ...['sunny', 'rainy', 'cloudy', 'snowy', 'windy'].map(k => `clayart/weather/${k}.webp`),
    ...['gift-closed', 'gift-open'].map(k => `clayart/reveal/${k}.webp`),
    ...['machine', 'common', 'rare', 'legend'].map(k => `clayart/gacha/${k}.webp`),
    'clayart/picnic.webp', 'clayart/spy/spy.webp',
  ];
  it.each(need)('%s exists', f => expect(existsSync(pub(f))).toBe(true));
  it('every Spyfall place has a clay picture', () => {
    const m = src('topacts.tsx').match(/const PLACES[^=]*=\s*(\[.*?\]);/s);
    expect(m).toBeTruthy();
    const places = [...m![1]!.matchAll(/\['([^']+)'/g)].map(x => x[1]!);
    expect(places.length).toBe(16);
    for (const p of places) expect(existsSync(pub(`clayart/spy/${p.replace(/\s+/g, '-')}.webp`)), p).toBe(true);
  });
});
