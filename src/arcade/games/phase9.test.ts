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

describe('phase 9b: Clay Shape Workshop + friend pass', () => {
  it('the shapes activity is registered for Grade 3–4 with its own page', async () => {
    const { ACT_FIT, fitsGrade } = await import('./actfit');
    expect(ACT_FIT['shapes']).toBeTruthy(); expect(fitsGrade('shapes', 3)).toBe(true); expect(fitsGrade('shapes', 5)).toBe(false);
    expect(existsSync(pub('/shapeshop/index.html'))).toBe(true);
    for (const n of [1, 2, 3]) expect(existsSync(pub(`/clayart/howto/shapes-${n}.webp`))).toBe(true);
  });
  it('a friend pass is active only until its end time', async () => {
    const { activePass } = await import('../lib/pass');
    localStorage.setItem('unitarcade.ua.pass', JSON.stringify({ id: 'abc', until: Date.now() + 60000, label: 'x' }));
    expect(activePass()?.id).toBe('abc');
    localStorage.setItem('unitarcade.ua.pass', JSON.stringify({ id: 'abc', until: Date.now() - 1, label: 'x' }));
    expect(activePass()).toBeNull();
    localStorage.removeItem('unitarcade.ua.pass');
  });
});

describe('phase 9c: Grade 5 Clay Diner + Grade 6 Memory Album', () => {
  it('both are registered for their grades with guides, notes and art', async () => {
    const { ACT_FIT, fitsGrade } = await import('./actfit');
    expect(fitsGrade('claydiner', 5)).toBe(true); expect(fitsGrade('claydiner', 3)).toBe(false);
    expect(fitsGrade('memalbum', 6)).toBe(true); expect(fitsGrade('memalbum', 5)).toBe(false);
    for (const id of ['claydiner', 'memalbum']) { expect(ACT_FIT[id]).toBeTruthy(); expect(GUIDES[id]).toBeTruthy(); expect(EXTRA[id]).toBeTruthy(); }
    for (const f of ['claydiner/index.html', 'claydiner/art/diner.webp', 'claydiner/art/chef.webp', 'claydiner/art/rabbit.webp', 'claydiner/art/fox.webp', 'claydiner/art/panda.webp',
      'memalbum/index.html', 'memalbum/art/kyoto.webp', 'memalbum/art/boy-wave.webp', 'memalbum/art/boy-jump.webp', 'memalbum/art/boy-point.webp']) expect(existsSync(pub('/' + f)), f).toBe(true);
  });
  it('every picture the two pages load exists', async () => {
    const { readFileSync } = await import('node:fs');
    const d = readFileSync(pub('/claydiner/index.html'), 'utf8');
    for (const m of d.matchAll(/id: '([a-z]+)', en:/g)) expect(existsSync(pub(`/claydiner/art/${m[1]}.webp`)), m[1]).toBe(true);
    const a = readFileSync(pub('/memalbum/index.html'), 'utf8');
    for (const m of a.matchAll(/\['([a-z]+)', '(?:We|I) /g)) expect(existsSync(pub(`/memalbum/art/${m[1]}.webp`)), m[1]).toBe(true);
    for (const m of a.matchAll(/bg: '([a-z]+)'/g)) expect(existsSync(pub(`/memalbum/art/${m[1]}.webp`)), m[1]).toBe(true);
  });
});
