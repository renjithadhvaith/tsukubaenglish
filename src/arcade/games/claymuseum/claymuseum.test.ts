// @ts-nocheck -- test file: reads files from public/
/* 🖼️ Night at the Clay Museum: registered in the Fun Zone, keeps its own music box, has its six Flow paintings and
   gallery, and every line it can say is in the Colab voice list. */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { OWN_MUSIC } from '../gamemusic';

const DIR = 'public/claymuseum/';
const html = readFileSync(DIR + 'index.html', 'utf8');
const cut = (a: string, b: string) => { const i = html.indexOf(a), j = html.indexOf(b, i); return html.slice(i, j); };
const ctx: any = {}; vm.createContext(ctx);
vm.runInContext(cut('const PAINTINGS = [', '\nconst store =') + cut('const vkey', '\n') + '\n;globalThis.out = { PAINTINGS, SPOTS, LEVELS, ALL_LINES, vkey };', ctx);
const { PAINTINGS, SPOTS, LEVELS, ALL_LINES, vkey } = ctx.out;

describe('Night at the Clay Museum', () => {
  it('is a Fun Zone game with a teacher card and its own music', () => {
    expect(FUN_GAMES.claymuseum?.name).toBe('Night at the Clay Museum');
    expect(FZ_INFO.claymuseum).toBeTruthy();
    expect(OWN_MUSIC.has('claymuseum')).toBe(true);
  });
  it('has the gallery and a painting for every room, each with a hole on the picture', () => {
    expect(existsSync(DIR + 'art/gallery.webp')).toBe(true);
    for (const p of PAINTINGS) {
      expect(existsSync(DIR + 'art/' + p.id + '.webp')).toBe(true);
      const [x, y, rx, ry] = p.hole; expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(1); expect(rx).toBeGreaterThan(0.03);
    }
  });
  it('every level uses real hiding places and has enough of them for its sacks', () => {
    for (const L of LEVELS) { expect(L.spots.every((s: string) => SPOTS[s])).toBe(true); expect(L.spots.length).toBeGreaterThanOrEqual(L.sacks); }
    for (const [s, v] of Object.entries(SPOTS) as any) expect(s).toContain(v.prep);
  });
  it('the Hub voice list has every line the game can say', () => {
    const tsv = readFileSync('scripts/colab/voice-batches/claymuseum.tsv', 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')[0]);
    for (const line of ALL_LINES()) expect(tsv).toContain(vkey(line));
    expect(html).toMatch(/hubSay\(/);
  });
});
