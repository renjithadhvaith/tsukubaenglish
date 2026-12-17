/* 🎤 Karaoke timings (18 Dec 2026): every sung song's song.json comes from Demucs vocals + stable-ts align() of the exact
   lyrics, so its words ARE the shown lyric pieces. Each line must get a start time, in order, and almost every word
   its own sung time (not a guess). */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const G: [string, string][] = [['schwa', 'song'], ['seashe', 'song'], ['bigbeat', 'song'], ['mountain', 'song'], ['squeeze', 'song'], ['tonguezoo', 'song'], ['riddimdrum', 'song1'], ['riddimdrum', 'song2'], ['dubphonics', 'song'], ['ygroove', 'song']];
describe('aligned karaoke timings', () => {
  for (const [g, f] of G) it(`${g}/${f}`, async () => {
    const m: any = await import(`./${g}.tsx`);
    const words = JSON.parse(readFileSync(`public/${g}/${f}.json`, 'utf8'));
    expect(words.every((w: any) => typeof w.w === 'string' && w.e >= w.s)).toBe(true);
    const song = m.SONGS?.find((s: any) => s.words === `/${g}/${f}.json`);
    const { toks, lineStart } = song ? m.buildToks(words, song.sung, song.at) : m.buildToks(words);
    const lines = new Set(toks.map((t: any) => t.line)).size;
    for (let i = 0; i < lines; i++) expect(lineStart[i], `line ${i}`).toBeTypeOf('number');
    for (let i = 1; i < lines; i++) expect(lineStart[i]).toBeGreaterThanOrEqual(lineStart[i - 1]);
    const S = new Set(words.map((w: any) => w.s));
    expect(toks.filter((t: any) => S.has(t.s)).length / toks.length).toBeGreaterThan(.85);
  });
});
