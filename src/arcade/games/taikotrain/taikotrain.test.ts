// @ts-nocheck -- test file: reads files from public/
/* Taiko Festival Train: registered in the Fun Zone, keeps its own music, and the page is self-contained
   (no Pillowfort or CDN scripts, every picture and sound it loads is in public/taikotrain/). */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { OWN_MUSIC } from '../gamemusic';

const DIR = 'public/taikotrain/';
describe('Taiko Festival Train', () => {
  it('is a Fun Zone game with a teacher card and its own music', () => {
    expect(FUN_GAMES.taikotrain?.name).toBe('Taiko Festival Train');
    expect(FZ_INFO.taikotrain).toBeTruthy();
    expect(OWN_MUSIC.has('taikotrain')).toBe(true);
  });
  it('loads nothing from outside the Hub', () => {
    const html = readFileSync(DIR + 'index.html', 'utf8');
    expect(html).not.toMatch(/https?:\/\//);
    for (const m of html.matchAll(/src="([^"]+)"/g)) expect(existsSync(DIR + m[1])).toBe(true);
  });
  it('has every picture and sound the bundle asks for', () => {
    const js = readFileSync(DIR + 'game.js', 'utf8');
    const files = [...js.matchAll(/assets\/[a-z_/]+?[a-z0-9_]+\.(?:webp|mp3|ttf)/g)].map(m => m[0]);
    expect(files.length).toBeGreaterThan(2);
    for (const f of files) expect(existsSync(DIR + f), f).toBe(true);
    expect(js).not.toMatch(/assets\/[a-z_/]+\.(?:png|wav)\b|pillowfort\.storage/);
  });
});
