/* 🐑 Ship or Sheep pictures (2026-11-10). Runs without a browser (no React), so it also runs with `bun test`.
   1. every word in PAIRS and PAIR_BANK has a card in PAIR_PIC with a Japanese meaning (so no card ever shows the 👂 ear)
   2. the two words of a pair never share a picture or a Japanese meaning (students must be able to tell them apart)
   3. rare or wrong partner words never come back (vie, lac, rite, beck, lest … and "lead / red", which is not l / r)
   When a test fails: add the word to PAIR_PIC in data/phonics.ts, or pick a different picture. */
import { describe, expect, it } from 'vitest';
import { PAIRS, PAIR_BANK, PAIR_PIC } from './phonics';

const pairs: [string, string, string][] = [];
for (const [k, v] of Object.entries(PAIRS)) for (const s of v) { const [w = '', lab = ''] = s.split(':'); pairs.push([k, w, lab]); }
for (const r of PAIR_BANK) pairs.push([r[0], r[2], r[4]]);

describe('Ship or Sheep cards', () => {
  it('every pair word has a picture or a Japanese meaning', () => {
    const missing = [...new Set(pairs.flatMap(([a, b]) => [a, b]))].filter(w => !PAIR_PIC[w] || !PAIR_PIC[w][1]);
    expect(missing).toEqual([]);
  });
  it('the two words of a pair look different', () => {
    const same = pairs.filter(([a, b]) => { const A = PAIR_PIC[a], B = PAIR_PIC[b]; return A && B && ((A[0] && A[0] === B[0]) || A[1] === B[1]); }).map(([a, b]) => a + ' / ' + b);
    expect(same).toEqual([]);
  });
  it('no ear picture and no rare partner words', () => {
    expect(Object.values(PAIR_PIC).some(([p]) => p.includes('👂'))).toBe(false);
    const RARE = ['vie', 'lac', 'rite', 'beck', 'lest', 'vat', 'rye', 'legion', 'musk', 'novice', 'lattice', 'latter', 'fatty', 'fat', 'pun', 'per', 'haul', 'flea', 'sheen', 'toll', 'wick', 'min', 'mum', 'gut', 'grad', 'bunk', 'cuff', 'plight', 'pact', 'fest', 'lag', 'dense', 'expansive', 'summon'];
    expect(pairs.filter(([, b]) => RARE.includes(b)).map(([a, b]) => a + ' / ' + b)).toEqual([]);
    expect(pairs.some(([a, b, lab]) => lab === 'l / r' && ((a === 'lead' && b === 'red') || (a === 'red' && b === 'lead')))).toBe(false);
  });
});

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { PAIR_ART } from './phonics';
describe('Ship or Sheep clay pictures', () => {
  it('every PAIR_ART word is a pair word with a file in public/vocab', () => {
    const words = new Set(pairs.flatMap(([a, b]) => [a, b]));
    for (const [w, f] of Object.entries(PAIR_ART)) { expect(words.has(w), w).toBe(true); expect(existsSync(join(process.cwd(), 'public', 'vocab', f + '.svg')), f).toBe(true); }
  });
});
