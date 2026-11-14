import { describe, expect, it } from 'vitest';
import { shortLines, shortFixTsv, textForKey, SHORT_WORDS } from './shortfix';
import { toSpeech, needsRedo } from './pronounce';

describe('🗣️ short-word fix list', () => {
  const rows = new Map(shortLines(['really?', 'letter:Q', 'i like dogs and cats very much']));
  it('has every unit word of 1–3 words, ES and JHS, and every letter', () => {
    for (const k of ['green', 'peach', 'beef bowl', 'calendar', 'tokyo', 'sixth', 'letter:H', 'letter:Z', 'p e', 'you', 'she']) expect(rows.has(k), k).toBe(true);
    expect(rows.get('p e')).toBe('P.E.');
    expect(Array.from(rows.values()).every(t => t.trim().split(/\s+/).length <= SHORT_WORDS)).toBe(true);
  });
  it('adds short lines that only the voice list has, and skips long ones', () => {
    expect(rows.get('really?')).toBe('Really?');
    expect(rows.has('i like dogs and cats very much')).toBe(false);
    expect(textForKey('letter:Q')).toBe('Q'); expect(textForKey('i')).toBe('I');
  });
  it('writes the 4-column file the notebook reads', () => {
    const { tsv, count } = shortFixTsv([]);
    const lines = tsv.trim().split('\n');
    expect(lines[0]).toBe('key\tpack\ttext\tspeech');
    expect(lines.length - 1).toBe(count);
    expect(lines.slice(1).every(l => l.split('\t').length === 4 && l.split('\t')[1] === 'shortfix')).toBe(true);
  });
  it('reads the verb “live” and “read” (present) when the line is only that word', () => {
    expect(toSpeech('live')).toBe('[live](/lˈɪv/)');
    expect(toSpeech('Read')).toBe('[Read](/ɹˈid/)');
    expect(toSpeech('I live in Tsukuba.')).toBe('I live in Tsukuba.');
    expect(needsRedo('live')).toBe(true);
  });
});
