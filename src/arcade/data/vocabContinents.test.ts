/* 🌍 Continents show a real continent map, not just an animal (Nov 2026 fix). */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { VOCAB_ART, vocabArtFor } from './vocabEmoji';
import { emojiForWord } from './wordEmoji';

const CONTINENTS = ['africa', 'asia', 'europe', 'oceania', 'north america', 'south america'];
/* antarctica is not a unit word, so it has no registry line yet — but its map is drawn and ready */
const EXTRA_FILES = ['place-antarctica'];

describe('continent pictures', () => {
  it('every continent has its own place- art file on disk', () => {
    CONTINENTS.forEach(c => {
      const a = VOCAB_ART[c]!;
      expect(a, c).toBeTruthy();
      expect(a.file.startsWith('place-')).toBe(true);
      const path = 'public/vocab/' + a.file + '.svg';
      expect(existsSync(path), path).toBe(true);
      const svg = readFileSync(path, 'utf8');
      expect(svg).toContain('<svg');
      expect(svg.length).toBeGreaterThan(1500); /* a real map, not a placeholder */
    });
  });
  it('swaps in for the emoji each continent uses in wordEmoji (old saved quizzes included)', () => {
    CONTINENTS.forEach(c => {
      const e = emojiForWord(c)!;
      expect(e, c + ' has an emoji').toBeTruthy();
      const art = vocabArtFor(c, e);
      expect(art, c + ' art for ' + e).toBeTruthy();
      expect(art!.src).toContain(VOCAB_ART[c]!.file);
    });
  });
  it('ships the extra continent maps for later', () => {
    EXTRA_FILES.forEach(f => expect(existsSync('public/vocab/' + f + '.svg'), f).toBe(true));
  });
  it('oceania keeps the kangaroo IN the picture', () => {
    const svg = readFileSync('public/vocab/place-oceania.svg', 'utf8');
    expect(svg.toLowerCase()).toContain('kga'); /* the kangaroo clay gradient */
  });
  it('does not steal the plain animal words', () => {
    /* 'kangaroo' itself (and 'jump' 🦘) must not get the Oceania map */
    const roo = vocabArtFor('kangaroo', '🦘');
    if (roo) expect(roo.src).not.toContain('place-oceania');
    const jump = vocabArtFor('jump', '🦘');
    if (jump) expect(jump.src).not.toContain('place-oceania');
  });
});
