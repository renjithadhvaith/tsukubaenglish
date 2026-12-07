import { describe, it, expect } from 'vitest';
import { snowballData, surfData, hashFor, stressMarkup } from './pillowData';
import { KEY_SENTENCES } from '../data/keySentences';

describe('pillowData (Snowball / Surf sentences from the Fun Zone)', () => {
  const g8 = Object.keys(KEY_SENTENCES).filter(k => k.startsWith('g8/')).flatMap(k => KEY_SENTENCES[k] ?? []);
  it('builds snowball chunks and surf stress for a grade', () => {
    const sb = snowballData(g8); const sw = surfData(g8);
    expect(sb.length).toBeGreaterThanOrEqual(3);
    sb.forEach(x => { expect(x.chunks.length).toBeGreaterThanOrEqual(2); expect(x.chunks.join(' ').trim()).not.toBe(''); });
    expect(sw.length).toBeGreaterThanOrEqual(3);
    sw.forEach(x => expect(x.stress).toMatch(/[A-Z]{2}/));
    expect(hashFor(sb).startsWith('#s=')).toBe(true);
  });
  it('uses English stress for loan words', () => {
    expect(stressMarkup('I want to go to Kyoto.')).toContain('ky-O-to');
  });
  it('gives no hash when there are too few sentences', () => {
    expect(hashFor(snowballData(['Hello.']))).toBe('');
  });
});
