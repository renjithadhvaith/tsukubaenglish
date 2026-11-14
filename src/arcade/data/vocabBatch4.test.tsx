// @ts-nocheck -- test file
/* 🧸 Batch 4 (13 Nov 2026): the pictures that were unclear or wrong now show their own clay picture.
   - past-tense rows (ate|eat …): the base verb's picture ABOVE the base verb text (have/had was a pair of open palms);
   - north / south / east / west (text N, S, E, W) are compasses — no longer the alphabet's nose, sun, elephant, whale;
   - police station / fire station show the building, not the car / truck; temple is a Japanese temple. */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { vocabArtFor, PAST_FORMS, VOCAB_ART } from './vocabEmoji';
import { DATA } from './units';
import { Pic } from '../components/ui';

const rows = DATA.flatMap(g => g.units.flatMap(u => u.text.split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split('|'))));

describe('past-tense rows show the verb, clearly', () => {
  it('every past-tense row in the units gets its base verb’s clay picture above the base verb', () => {
    const past = rows.filter(([w, p]) => PAST_FORMS[(w || '').toLowerCase()] === (p || '').trim().toLowerCase());
    expect(past.length).toBeGreaterThanOrEqual(8);
    for (const [w, p] of past) { const a = vocabArtFor(w, p); expect(a, `${w}|${p}`).not.toBeNull(); expect(a.text).toBe(true); expect(a.file).toMatch(/^act-/); }
    expect(vocabArtFor('had', 'have').file).toBe('act-have'); expect(vocabArtFor('ate', 'eat').file).toBe('act-eat');
  });
  it('only the base verb text: a past form with any other picture text stays as it was', () => {
    expect(vocabArtFor('had', '持っていた')).toBeNull(); expect(vocabArtFor('went', 'come')).toBeNull(); expect(vocabArtFor('walked', 'walk')).toBeNull();
  });
  it('renders: the clay picture class with the base verb kept as visible text', () => {
    const { container } = render(<Pic p="have" w="had" />); const el = container.querySelector('[data-vocab]');
    expect(el.getAttribute('data-vocab')).toBe('have'); expect(el.className).toMatch(/ua-vocab-txt/); expect(el.textContent).toBe('have');
  });
});

describe('words whose emoji showed something else', () => {
  it('N / S / E / W as directions are compasses (the alphabet letters keep their own pictures)', () => {
    for (const [w, L] of [['north', 'N'], ['south', 'S'], ['east', 'E'], ['west', 'W']]) { const a = vocabArtFor(w, L); expect(a.file).toBe('pos-' + w); expect(a.text).toBe(true); }
    expect(vocabArtFor('n', 'N')).toBeNull(); expect(vocabArtFor('s', 'S')).toBeNull();
  });
  it('town buildings, a Japanese temple, and the foods left “for later” in the audit', () => {
    const want = { 'police station': ['🚓', 'place-police-station'], 'police box': ['🚓', 'place-police-box'], 'fire station': ['🚒', 'place-fire-station'], temple: ['🛕', 'place-temple'],
      'fried noodles': ['🥡', 'obj-fried-noodles'], salmon: ['🍣', 'obj-salmon'], 'grilled fish': ['🐟', 'obj-grilled-fish'], desk: ['📝🪑', 'obj-desk'], play: ['🎲', 'act-play'], watch: ['👀📺', 'act-watch'] };
    for (const [w, [e, f]] of Object.entries(want)) expect(vocabArtFor(w, e).file, w).toBe(f);
    expect(vocabArtFor('watch', '⌚')?.src).toBe('/vocab/obj-watch.svg'); /* the wristwatch gets the clay wristwatch (Batch 10), not the watch-TV picture */
    expect(vocabArtFor('fish', '🐟')).toBeNull();    /* plain “fish” keeps its fish */
  });
  it('every new entry is a real unit row', () => {
    for (const k of ['eat', 'see', 'enjoy', 'play', 'watch', 'police station', 'police box', 'fire station', 'temple', 'fried noodles', 'salmon', 'grilled fish', 'desk', 'north', 'south', 'east', 'west'])
      expect(VOCAB_ART[k], k).toBeTruthy();
  });
});
