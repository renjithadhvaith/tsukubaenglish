// Activities phase 9 (9 Dec 2026): Flow clay pictures for the phase-8 guides, and 📘 teacher notes + 💬 useful English
// for every activity guide.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { GUIDES } from './howto';
import { EXTRA } from './howto-extra';

const pub = (url: string) => resolve(__dirname, '../../../public', url.replace(/^\//, ''));
const NEW = ['spotdiff', 'builder', 'escape', 'hotline', 'psych', 'magicstick', 'recrev', 'alibi', 'fortunately', 'fsw', 'opinion', 'hotseat'];

describe('phase 9: pictures made for each activity', () => {
  it('the 12 phase-8 guides use their own Flow pictures (no shared guide/ pictures in the steps)', () => {
    for (const id of NEW) {
      const steps = GUIDES[id]!.steps.map(s => s[0]);
      expect(steps.some(u => u.includes(`/howto/${id}-`)), id).toBe(true);
      expect(steps.filter(u => u.includes('/guide/')), id).toEqual([]);
    }
  });
  it('every picture exists', () => {
    for (const g of Object.values(GUIDES)) for (const u of [...g.steps.map(s => s[0]), ...g.demo.map(f => f.img)]) expect(existsSync(pub(u)), u).toBe(true);
  });
});

describe('phase 9: teacher notes + useful English', () => {
  it('every guide has notes', () => { for (const id of Object.keys(GUIDES)) expect(EXTRA[id], id).toBeTruthy(); });
  it('notes are complete and bilingual', () => {
    for (const [id, x] of Object.entries(EXTRA)) {
      expect(x.time && x.size, id).toBeTruthy();
      expect(x.flow.length, id).toBeGreaterThanOrEqual(3);
      expect(x.say.length, id).toBeGreaterThanOrEqual(4);
      expect(x.help.length, id).toBeGreaterThanOrEqual(2);
      for (const [en, ja] of [x.prep, x.up, ...x.flow, ...x.say, ...x.help]) { expect(en.length, id).toBeGreaterThan(2); expect(ja.length, id).toBeGreaterThan(1); expect(/[ぁ-んァ-ン一-龯]/.test(ja), `${id}: ${ja}`).toBe(true); }
    }
  });
});
