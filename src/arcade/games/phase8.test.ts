// Activities phase 8 (9 Dec 2026): picture guides + sample rounds for the last 13 activities:
// Spot the Difference, Secret Sentence, Escape Room, Advice Hotline, Psychology Test, Haunted House,
// Magic Stick, Record → Replay → Revise, Alibi, Fortunately / Unfortunately, Find Someone Who, Opinion Line and Hot Seat.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GUIDES } from './howto';

const pub = (url: string) => resolve(__dirname, '../../../public', url.replace(/^\//, ''));
const src = (f: string) => readFileSync(resolve(__dirname, f), 'utf8');
const IDS = ['spotdiff', 'builder', 'escape', 'hotline', 'psych', 'haunted', 'magicstick', 'recrev', 'alibi', 'fortunately', 'fsw', 'opinion', 'hotseat'];

describe('phase 8 picture guides', () => {
  it('has a guide for each of the 13 activity ids', () => { for (const id of IDS) expect(GUIDES[id], id).toBeTruthy(); });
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
  it('HowTo is wired into all 13 activities', () => {
    const all = src('jhsacts.tsx') + src('langacts.tsx') + src('funacts.tsx') + src('altacts.tsx') + src('topacts.tsx') + src('activities.tsx');
    for (const id of IDS) expect(all, id).toContain(`<HowTo id="${id}"`);
  });
});
