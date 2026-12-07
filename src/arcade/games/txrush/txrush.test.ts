// @ts-nocheck -- test file: reads files from public/
/* 🚆 Tsukuba Express Rush: registered in the Fun Zone, keeps its own sounds, the frame lets it use the microphone,
   and everything the page loads from the Hub exists. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { OWN_MUSIC } from '../gamemusic';

const DIR = 'public/txrush/';
describe('Tsukuba Express Rush', () => {
  it('is a Fun Zone game with a teacher card and its own sounds', () => {
    expect(FUN_GAMES.txrush?.name).toBe('Tsukuba Express Rush');
    expect(FZ_INFO.txrush).toBeTruthy();
    expect(OWN_MUSIC.has('txrush')).toBe(true);
  });
  it('the game frame may use the microphone', () => {
    expect(readFileSync('src/arcade/games/funzone.tsx', 'utf8')).toMatch(/allow="autoplay; fullscreen; microphone"/);
  });
  it('reads the Hub words from #s= and only loads art that exists', () => {
    const html = readFileSync(DIR + 'index.html', 'utf8');
    expect(html).toMatch(/\[#&\]s=/);
    const have = (html.match(/const ART_HAVE = \[([^\]]*)\]/) || [])[1] || '';
    const slots = Object.fromEntries([...html.matchAll(/(\w+): '([\w-]+\.webp)'/g)].map(m => [m[1], m[2]]));
    for (const k of have.match(/\w+/g) || []) expect(existsSync(DIR + 'art/' + slots[k]), k).toBe(true);
  });
});
