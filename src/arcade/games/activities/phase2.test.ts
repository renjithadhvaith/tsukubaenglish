// @ts-nocheck -- 🧊 Where's Mewo 3D + 📜 Haunted House papercraft (Activities phase 2, 8 Dec 2026)
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { spotFor, SLOTS } from '../mewo3d';

const top = readFileSync('src/arcade/games/topacts.tsx', 'utf8');
describe('Activities phase 2', () => {
  it('Mewo has a visible spot for every piece and preposition', () => {
    for (const k of ['bed', 'desk', 'box', 'sofa', 'piano', 'bag', 'tree', 'car', 'cup']) for (const p of ['in', 'on', 'under', 'by']) {
      const [x, y, z, s] = spotFor(k, p);
      expect(s).toBeGreaterThan(0.5); expect(y).toBeGreaterThanOrEqual(0);
      if (p === 'by') expect(x).toBeGreaterThan(0.5);
      if (p === 'under') expect(z).toBeGreaterThan(0.1); /* peeks out from the front edge */
    }
    expect(SLOTS.length).toBe(6);
  });
  it('the 3D room loads lazily and the classic view stays', () => {
    expect(top).toMatch(/lazy\(\(\) => import\('\.\/mewo3d'\)\)/);
    expect(top).toMatch(/Classic view/);
  });
  it('every Haunted House scene has a paper diorama', () => {
    const ids = [...top.slice(top.indexOf('const HOUSE'), top.indexOf('/* 📜')).matchAll(/^\s+(\w+): \{ e:/gm)].map(m => m[1]);
    expect(ids.length).toBeGreaterThan(10);
    const paper = top.slice(top.indexOf('const PAPER'), top.indexOf('function PaperScene'));
    for (const id of ids) expect(paper).toContain(id + ': {');
  });
});

import { notePos } from '../escape3d';
describe('Escape Room 3D', () => {
  it('notes never overlap on the cork board', () => {
    for (let n = 2; n <= 9; n++) { const p = Array.from({ length: n }, (_, i) => notePos(i, n));
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) expect(Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])).toBeGreaterThan(1.1); }
  });
  it('the 3D room loads lazily in Escape Room with a classic view', () => {
    const f = readFileSync('src/arcade/games/funacts.tsx', 'utf8');
    expect(f).toMatch(/lazy\(\(\) => import\('\.\/escape3d'\)\)/); expect(f).toMatch(/Classic view/);
  });
});
