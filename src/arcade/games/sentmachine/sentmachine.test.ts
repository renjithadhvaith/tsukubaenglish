// @ts-nocheck -- test file: reads files from public/
/* 🔧 Sentence Machine Workshop: registered in the Fun Zone, keeps its own music box, reads the Hub's Snowball chunks
   from #s=, and its painted workshop is in the Hub. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { OWN_MUSIC } from '../gamemusic';
import { snowballData } from '../../lib/pillowData';

const DIR = 'public/sentmachine/';
describe('Sentence Machine Workshop', () => {
  it('is a Fun Zone game with a teacher card and its own music', () => {
    expect(FUN_GAMES.sentmachine?.name).toBe('Sentence Machine Workshop');
    expect(FZ_INFO.sentmachine).toBeTruthy();
    expect(OWN_MUSIC.has('sentmachine')).toBe(true);
  });
  it('reads chunked sentences from #s= and has its workshop painting', () => {
    const html = readFileSync(DIR + 'index.html', 'utf8');
    expect(html).toMatch(/\[#&\]s=/);
    expect(html).toMatch(/x\.chunks/);
    expect(existsSync(DIR + 'art/workshop.webp')).toBe(true);
  });
  it('the Hub sends chunks the machine can hold (2–6 parts)', () => {
    const d = snowballData(['I want to go to Kyoto.', 'She can play the piano.', 'What do you want to be?']);
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) { expect(x.chunks.length).toBeGreaterThanOrEqual(2); expect(x.chunks.length).toBeLessThanOrEqual(6); }
  });
});
