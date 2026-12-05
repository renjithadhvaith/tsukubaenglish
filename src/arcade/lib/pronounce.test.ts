import { describe, expect, it } from 'vitest';
import { toSpeech, toPlainSpeech, voiceRow, needsRedo, PHONICS, SUSTAINED, INTERJECTIONS, lettersSpoken } from './pronounce';
import { vkey } from './voicepack';

const words = (s: string) => s.trim().split(/\s+/).length;

describe('toSpeech (text sent to Kokoro)', () => {
  it('expands Mt. before a name to Mount, and only there', () => {
    expect(toSpeech('It is our school symbol. It is Mt. Tsukuba!')).toBe('It is our school symbol. It is Mount Tsukuba!');
    expect(toSpeech('Mt. Fuji is higher than Mt. Tsukuba.')).toBe('Mount Fuji is higher than Mount Tsukuba.');
    expect(toSpeech('Have you ever climbed Mt. Tsukuba?')).toBe('Have you ever climbed Mount Tsukuba?');
    expect(toSpeech('Mt.')).toBe('Mt.');
    expect(toSpeech('the mt. bike')).toBe('the mt. bike');
  });

  it('holds the sound of a stretched consonant (phonics onset)', () => {
    expect(toSpeech('Mmm… Mei!')).toBe(`[Mmm](/${SUSTAINED['m']}/)… Mei!`);
    expect(toSpeech('Sss… Sora!')).toBe(`[Sss](/${SUSTAINED['s']}/)… Sora!`);
    expect(toSpeech('Lll… Lina!')).toBe(`[Lll](/${SUSTAINED['l']}/)… Lina!`);
    expect(toSpeech('Mmm... Mei!')).toBe(`[Mmm](/${SUSTAINED['m']}/)... Mei!`);
    expect(toSpeech('sss')).toBe(`[sss](/${SUSTAINED['s']}/)`);
  });

  it('leaves two-letter runs and real words alone', () => {
    expect(toSpeech('All good, Mr. Lee.')).toBe('All good, Mr. Lee.');
    expect(toSpeech('Zzz… sleepy.')).toBe(`[Zzz](/${SUSTAINED['z']}/)… sleepy.`);
    expect(toSpeech('Ill? No, I am fine.')).toBe('Ill? No, I am fine.');
    expect(toSpeech('Bookkeeper Mississippi')).toBe('Bookkeeper Mississippi');
    expect(toSpeech('Duh! I know.')).toBe('Duh! I know.');
  });

  it('reads a phonics blending sequence as sounds, with a short a (not the article)', () => {
    expect(toSpeech('A sound game! Cuh… a… tuh…'))
      .toBe(`A sound game! [Cuh](/${PHONICS['cuh']}/)… [a](/${PHONICS['a']}/)… [tuh](/${PHONICS['tuh']}/)…`);
  });

  it('leaves the article a alone outside a sound sequence', () => {
    expect(toSpeech('I have a cat.')).toBe('I have a cat.');
    expect(toSpeech('A cat! Do you like cats, Mei?')).toBe('A cat! Do you like cats, Mei?');
    expect(toSpeech('Wait… a cat?')).toBe('Wait… a cat?');
  });

  it('gives interjections a natural sound', () => {
    expect(toSpeech('Hmm… yes, many people do.')).toBe(`[Hmm](/${INTERJECTIONS['hmm']}/)… yes, many people do.`);
    expect(toSpeech('Brrr! Shiver!')).toBe(`[Brrr](/${INTERJECTIONS['brrr']}/)! Shiver!`);
    expect(toSpeech('Sleep… Shhh…')).toBe(`Sleep… [Shhh](/${INTERJECTIONS['shhh']}/)…`);
    expect(toSpeech('shh!')).toBe(`[shh](/${INTERJECTIONS['shhh']}/)!`);
  });

  it('evens out sound words written in capitals (MEOW! → Meow!), but leaves acronyms', () => {
    expect(toSpeech('MEOW!')).toBe('Meow!');
    expect(toSpeech("I'm a cat. MEOW!")).toBe("I'm a cat. Meow!");
    expect(toSpeech('WOOF WOOF!')).toBe('Woof woof!');
    expect(toSpeech('I like the USA.')).toBe('I like the USA.');
  });

  it('does not change ordinary lines', () => {
    for (const t of ['Hello! I am Lina. Nice to meet you!', 'Cat!', 'Do you like tennis?','Let’s go!', 'B', 'S-O-P-H-I-A. Sophia.']) {
      expect(toSpeech(t)).toBe(t.trim());
    }
  });

  it('keeps the number of space-separated words (the word highlighting depends on it)', () => {
    for (const t of ['Mmm… Mei!', 'Sss… Sora!', 'A sound game! Cuh… a… tuh…', 'Mt. Fuji is higher than Mt. Tsukuba.', 'Hmm… Team 3!', 'Brrr! Shiver!', 'MEOW!']) {
      expect(words(toSpeech(t))).toBe(words(t));
    }
  });
});

describe('toPlainSpeech (tablet voice fallback: no Kokoro markup)', () => {
  it('expands abbreviations and calms shouted sound words, but never adds markup', () => {
    expect(toPlainSpeech('It is Mt. Tsukuba!')).toBe('It is Mount Tsukuba!');
    expect(toPlainSpeech('MEOW!')).toBe('Meow!');
    expect(toPlainSpeech('Mmm… Mei!')).toBe('Mmm… Mei!');
    expect(toPlainSpeech('A sound game! Cuh… a… tuh…')).not.toContain('](/');
  });
});

describe('needsRedo (which lines the pack already has are worth remaking)', () => {
  it('is true when Kokoro would read different sounds', () => {
    expect(needsRedo('It is Mt. Tsukuba!')).toBe(true);
    expect(needsRedo('Mmm… Mei!')).toBe(true);
    expect(needsRedo('A sound game! Cuh… a… tuh…')).toBe(true);
  });

  it('is false for capitals only and for unchanged lines', () => {
    for (const t of ['MEOW!', 'POP', 'ROAR! I live in the forest!', 'I want to be a singer. La la… ROAR!', 'Hello!']) {
      expect(needsRedo(t)).toBe(false);
    }
  });
});

describe('voice notebook rows', () => {
  it('keeps the key from the visible text, so existing audio still matches', () => {
    const t = 'It is our school symbol. It is Mt. Tsukuba!';
    expect(voiceRow(t, 'redo')).toBe([vkey(t), 'redo', t, 'It is our school symbol. It is Mount Tsukuba!'].join('\t'));
    expect(voiceRow('Mmm… Mei!', 'extra')).toBe(['mmm mei', 'extra', 'Mmm… Mei!', `[Mmm](/${SUSTAINED['m']}/)… Mei!`].join('\t'));
  });

  it('removes tabs and line breaks that would break the TSV', () => {
    expect(voiceRow('Hi\tthere\nKen', 'extra')).toBe(['hi there ken', 'extra', 'Hi there Ken', 'Hi there Ken'].join('\t'));
  });
});

describe('letters read one by one (P.E. was read as “pea”)', () => {
  it('reads P.E. as two letter names, stress on the last', () => {
    expect(lettersSpoken('PE')).toBe('pˌi ˈi');
    expect(toSpeech('I like P.E.')).toBe('I like [P.E.](/pˌi ˈi/).');
    expect(toSpeech('I like P.E. very much.')).toBe('I like [P.E.](/pˌi ˈi/) very much.');
    expect(toSpeech('You run and jump in P.E. class.')).toBe('You run and jump in [P.E.](/pˌi ˈi/) class.');
    expect(toSpeech('I like P.E. I like science, too.')).toBe('I like [P.E.](/pˌi ˈi/). I like science, too.');
  });
  it('keeps one word per word, so the highlighting still lines up', () => {
    for (const t of ['I like P.E.', 'Music, math and P.E.!', 'It is 7 a.m. now.', 'My ALT is from the U.S.A.', 'We have two ALTs.']) {
      /* misaki counts a [word](/phonemes/) as ONE word, even with spaces inside the phonemes */
      expect(toSpeech(t).replace(/\]\(\/[^)]*\/\)/g, ']').split(/\s+/).length).toBe(t.split(/\s+/).length);
    }
  });
  it('spells the listed capital words, and only those', () => {
    expect(toSpeech('My ALT is kind.')).toBe('My [ALT](/ˌA ˌɛl tˈi/) is kind.');
    expect(toSpeech('We have two ALTs.')).toBe('We have two [ALTs](/ˌA ˌɛl tˈiz/).');
    expect(toSpeech('Watch TV.')).toBe('Watch [TV](/tˌi vˈi/).');
    for (const t of ['I am OK.', 'Come with US!', 'IT is fun.', 'I like Pete.']) expect(toSpeech(t)).toBe(t);
  });
  it('marks P.E. lines for remaking, and leaves the tablet voice alone', () => {
    expect(needsRedo('I like P.E.')).toBe(true);
    expect(toPlainSpeech('I like P.E.')).toBe('I like P.E.');
  });
});

describe('button words in capitals (Dec 2026 Whisper check)', () => {
  it('says GO as a word, not the letters G. O.', () => {
    expect(toSpeech('Help the Dump Truck get home! Tap GO!')).toBe('Help the Dump Truck get home! Tap go!');
    expect(toSpeech('GO!')).toBe('Go!');
    expect(toSpeech('Tap STOP!')).toBe('Tap stop!');
  });
});
