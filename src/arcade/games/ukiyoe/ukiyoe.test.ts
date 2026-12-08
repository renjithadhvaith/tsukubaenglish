// @ts-nocheck -- test file: reads files from public/
/* 🚂 Ukiyo-e Express: registered in the Fun Zone with its own music, five clay ukiyo-e views, reads the class words
   (#s= [{w, p, g}] and &g= grade), and every fixed line it says has a recorded voice. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { FUN_GAMES, FZ_INFO, itemsForScope } from '../funzone';
import { OWN_MUSIC } from '../gamemusic';

const DIR = 'public/ukiyoe/';
const html = readFileSync(DIR + 'index.html', 'utf8');
const vkey = (t: string) => t.replace(/[‘’ʼ`]/g, "'").replace(/[“”"]/g, '').toLowerCase().replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim();

describe('Ukiyo-e Express', () => {
  it('is a Fun Zone game with a teacher card and its own music', () => {
    expect(FUN_GAMES.ukiyoe?.name).toBe('Ukiyo-e Express');
    expect(FZ_INFO.ukiyoe).toBeTruthy();
    expect(OWN_MUSIC.has('ukiyoe')).toBe(true);
  });
  it('has a painted view for every station scene', () => {
    const ids = [...html.matchAll(/\{ id: '([a-z]+)', name: '[^']+', ja:/g)].map(m => m[1]);
    expect(ids.length).toBe(5);
    for (const id of ids) expect(existsSync(DIR + 'art/' + id + '.webp')).toBe(true);
  });
  it('reads the class words and the grade from the hash', () => {
    expect(html).toMatch(/\[#&\]s=/); expect(html).toMatch(/\[#&\]g=/); expect(html).toMatch(/hubSay\(/);
  });
  it('every grade has enough short words with a picture or a Japanese meaning', () => {
    for (const g of ['g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9']) {
      const ok = itemsForScope(g, 'grade').filter(i => /^[A-Za-z]/.test(i.w) && i.w.length <= 22 && i.w.split(' ').length <= 3 && (i.p || i.j));
      expect(ok.length).toBeGreaterThanOrEqual(6);
    }
  });
  it('the fixed lines are in the Hub voice', () => {
    const L = JSON.parse(readFileSync('public/voice/index.json', 'utf8')).lines;
    const lines = ['All aboard!', 'Next stop!', 'Thank you!', 'Try again!', 'Welcome to the Ukiyo-e Express!', 'Journey complete!', 'Next stop, Mt. Tsukuba!', 'Next stop, Red Fuji!'];
    for (const t of lines) expect(L[vkey(t)], t).toBeTruthy();
  });
});
