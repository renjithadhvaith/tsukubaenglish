// Activities phase 6: picture guides + sample rounds + clay art for
// Class Feud, Secret Strike, Janken Steal, Desert Island and Survey Reporter.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GUIDES } from './howto';

const pub = (url: string) => resolve(__dirname, '../../../public', url.replace(/^\//, ''));
const src = (f: string) => readFileSync(resolve(__dirname, f), 'utf8');
const IDS = ['feud', 'strike', 'jsteal', 'island', 'survey', 'survey2'];

describe('phase 6 picture guides', () => {
  it('has a guide for each of the 6 activity ids (survey and survey2 share one)', () => {
    for (const id of IDS) expect(GUIDES[id], id).toBeTruthy();
    expect(GUIDES['survey2']).toBe(GUIDES['survey']);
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
  it('HowTo is wired into all 6 activities', () => {
    const all = src('altacts.tsx') + src('funacts.tsx') + src('sentences.tsx') + src('activities.tsx');
    for (const id of IDS) expect(all, id).toContain(`<HowTo id="${id}"`);
  });
});

describe('phase 6 clay art files', () => {
  const need = [
    ...['stage', 'buzzer', 'strike'].map(k => `clayart/feud/${k}.webp`),
    ...['envelope', 'pins'].map(k => `clayart/strike/${k}.webp`),
    ...['rock', 'paper', 'scissors', 'report'].map(k => `clayart/janken/${k}.webp`),
    ...['clipboard', 'chart'].map(k => `clayart/survey/${k}.webp`),
    'clayart/island/island.webp',
    ...['rope', 'pot', 'guitar', 'umbrella', 'smartphone', 'chocolate', 'blanket', 'mirror', 'dictionary', 'frying-pan', 'soccer-ball', 'cat', 'flashlight', 'notebook', 'sunglasses'].map(k => `clayart/island/item-${k}.webp`),
    ...['storm', 'hungry', 'shark', 'dark', 'ship', 'bored', 'cold', 'monkey', 'volcano', 'birthday'].map(k => `clayart/island/twist-${k}.webp`),
  ];
  it.each(need)('%s exists', f => expect(existsSync(pub(f))).toBe(true));
});
