// @ts-nocheck -- test file
/* 🎨 Living Art Gallery: every picture has its files and words, rounds are fair, both modes play, Fun Zone lists it */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { render, screen, fireEvent } from '@testing-library/react';
import { LivingArtFZ } from './index';
import { ADJ_JA, ART, CATS, allLines, itIs, makeRound, starsFor } from './data';
import { FUN_GAMES, FZ_INFO } from '../funzone';
import { HELP } from '../help';
import { FUN_GAME_COUNT } from '../fzinfo';

const hooks = (log: any[] = []) => ({ ask: () => null, record: (w: string, ok: boolean) => log.push([w, ok]), done: (s: number, c: number, a: number) => log.push(['done', s, c, a]) });

describe('🎨 Living Art data', () => {
  it('has 31 pictures, each with a shader, a thumbnail and Japanese for its words', () => {
    expect(ART.length).toBe(31);
    expect(new Set(ART.map(a => a.id)).size).toBe(31);
    for (const a of ART) {
      const src = `public/livingart/shaders/${a.id}.glsl`;
      expect(existsSync(src), a.id).toBe(true);
      expect(readFileSync(src, 'utf8').startsWith('#version 300 es'), a.id).toBe(true);
      expect(existsSync(`public/livingart/thumbs/${a.id}.webp`), a.id).toBe(true);
      expect(a.ja.length, a.id).toBeGreaterThan(0);
      expect(new Set(a.adj).size, a.id).toBe(3);
      for (const w of a.adj) expect(ADJ_JA[w], w).toBeTruthy();
      expect(CATS.some(c => c.id === a.cat), a.id).toBe(true);
    }
  });
  it('keeps the MIT licence and notices with the pictures', () => {
    expect(readFileSync('public/livingart/LICENSE.txt', 'utf8')).toMatch(/MIT License[\s\S]*Gökay Aydoğan/);
    expect(existsSync('public/livingart/THIRD_PARTY_NOTICES.md')).toBe(true);
  });
  it('uses a / an / nothing correctly', () => {
    const by = (w: string) => ART.find(a => a.w === w)!;
    expect(itIs(by('comet'))).toBe("It's a comet!");
    expect(itIs(by('icicle'))).toBe("It's an icicle!");
    expect(itIs(by('honey'))).toBe("It's honey!");
  });
  it('makes fair rounds: no repeats, 3 different names with the right one inside', () => {
    for (const seed of [1, 7, 42, 999]) {
      const r = makeRound(8, seed);
      expect(r.length).toBe(8);
      expect(new Set(r.map(x => x.art.id)).size).toBe(8);
      for (const x of r) {
        expect(new Set(x.options.map(o => o.id)).size).toBe(3);
        expect(x.options.some(o => o.id === x.art.id)).toBe(true);
      }
    }
  });
  it('gives more stars for an early first guess', () => {
    expect(starsFor(0.2, true)).toBe(3);
    expect(starsFor(0.6, true)).toBe(2);
    expect(starsFor(0.95, true)).toBe(1);
    expect(starsFor(0.2, false)).toBe(0);
  });
  it('lists every voice line', () => {
    const l = allLines();
    expect(l).toContain("It's bright and fast.");
    expect(l).toContain('What is it?');
    expect(l.length).toBeGreaterThan(200);
  });
});

describe('🎨 Living Art game', () => {
  it('is in the Fun Zone with help, Japanese and teacher facts, and the count is right', () => {
    expect(FUN_GAMES.livingart).toBeTruthy();
    expect(FZ_INFO.livingart).toBeTruthy();
    expect(HELP.livingart.tips.length).toBeGreaterThan(1);
    expect(Object.keys(FUN_GAMES).length).toBe(FUN_GAME_COUNT);
  });
  it('Look & Say: open a picture, choose 2 words, say it for +20 once', () => {
    const log: any[] = [];
    render(<LivingArtFZ hooks={hooks(log)} />);
    fireEvent.click(screen.getByText('Look & Say').closest('button'));
    expect(document.querySelectorAll('.la-tile').length).toBe(31);
    fireEvent.click(screen.getByLabelText('Comet'));
    const said = screen.getByText(/I said it!/).closest('button');
    expect(said.disabled).toBe(true);
    fireEvent.click(screen.getByText('bright').closest('button'));
    fireEvent.click(screen.getByText('fast').closest('button'));
    expect(screen.getByText(/It's bright and fast\./)).toBeTruthy();
    fireEvent.click(said);
    expect(log).toContainEqual(['comet', true]);
    expect(screen.getByText(/20/, { selector: 'b' })).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Next picture'));
    expect(screen.getByText(/It's a moon!/)).toBeTruthy();
  });
  it('What is it?: a right answer gives stars and goes on; Finish reports the score', () => {
    const log: any[] = [];
    render(<LivingArtFZ hooks={hooks(log)} />);
    fireEvent.click(screen.getByText('What is it?').closest('button'));
    expect(screen.getByText(/Picture 1 \/ 8/)).toBeTruthy();
    const opts = [...document.querySelectorAll('.la-opt')];
    expect(opts.length).toBe(3);
    // try each name until the right one (wrong ones get crossed out)
    for (const o of opts) { if (document.querySelector('.la-got')) break; fireEvent.click(o); }
    expect(document.querySelector('.la-got')).toBeTruthy();
    fireEvent.click(screen.getByText(/Next picture/));
    expect(screen.getByText(/Picture 2 \/ 8/)).toBeTruthy();
    fireEvent.click(screen.getAllByText(/Finish/)[0].closest('button'));
    const done = log.find(x => x[0] === 'done');
    expect(done[3]).toBe(1);
  });
});
