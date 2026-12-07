import type { SentenceEntry, SyllableToken } from './types';

/**
 * Easy-to-edit English stress-rhythm sentence list.
 * - `text`: Natural English sentence spoken by the cosmic creature.
 * - `stress`: Marks STRESSED syllables in CAPITALS and splits words into syllables with "-".
 *
 * External override:
 * Append `#s=<url-encoded JSON array of {text, stress}>` to the page URL to use custom sentences.
 */
export const DEFAULT_SENTENCES: SentenceEntry[] = [
  { text: 'I want to go to Kyoto.', stress: 'I WANT to GO to ky-O-to.' },
  { text: 'This is my favorite song.', stress: 'THIS is my FA-vo-rite SONG.' },
  { text: 'We play soccer after school.', stress: 'we PLAY SOC-cer AF-ter SCHOOL.' },
  { text: 'Can you see the moon?', stress: 'can you SEE the MOON?' },
  { text: 'My sister likes music.', stress: 'my SIS-ter LIKES MU-sic.' },
  { text: "Let's sing together!", stress: "let's SING to-GE-ther!" },
  { text: 'The stars are beautiful tonight.', stress: 'the STARS are BEAU-ti-ful to-NIGHT.' },
  { text: 'I can play the guitar.', stress: 'I can PLAY the gui-TAR.' },
];

/**
 * Reads sentences from URL hash `#s=<url-encoded JSON>` if present and valid;
 * otherwise returns DEFAULT_SENTENCES.
 */
export function loadSentences(): SentenceEntry[] {
  try {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash && hash.startsWith('#s=')) {
      const encoded = hash.slice(3);
      const decoded = decodeURIComponent(encoded);
      const parsed: unknown = JSON.parse(decoded);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const valid: SentenceEntry[] = [];
        for (const item of parsed) {
          if (
            item &&
            typeof item === 'object' &&
            typeof (item as SentenceEntry).text === 'string' &&
            typeof (item as SentenceEntry).stress === 'string' &&
            (item as SentenceEntry).text.trim().length > 0 &&
            (item as SentenceEntry).stress.trim().length > 0
          ) {
            valid.push({
              text: (item as SentenceEntry).text.trim(),
              stress: (item as SentenceEntry).stress.trim(),
            });
          }
        }
        if (valid.length > 0) {
          return valid;
        }
      }
    }
  } catch {
    // Fallback to defaults if hash is malformed
  }
  return DEFAULT_SENTENCES.map((s) => ({ ...s }));
}

/**
 * Parses a stress-marked string like "I WANT to GO to ky-O-to." into timed SyllableTokens.
 * Syllables with uppercase letters (e.g. WANT, GO, O) are stressed; lowercase are weak.
 * Note: Standalone "I" immediately followed by a stressed syllable (like "I WANT")
 * is treated as weak so students feel the natural English stress rhythm ("i WANT to GO").
 */
export function parseStressSyllables(stressStr: string): SyllableToken[] {
  const words = stressStr.trim().split(/\s+/).filter(Boolean);
  const rawTokens: { display: string; raw: string; wordIndex: number; stressed: boolean }[] = [];

  words.forEach((word, wordIndex) => {
    const parts = word.split('-').filter(Boolean);
    parts.forEach((part) => {
      const letters = part.replace(/[^a-zA-Z]/g, '');
      const hasUpper = /[A-Z]/.test(letters);
      const allUpper = letters.length > 0 && letters === letters.toUpperCase() && hasUpper;
      rawTokens.push({
        display: part,
        raw: part,
        wordIndex,
        stressed: allUpper,
      });
    });
  });

  // Natural English rhythm adjustment: if the very first token is standalone "I"
  // and the next token is stressed (e.g., "I WANT"), treat "I" as weak unstressed pickup.
  if (
    rawTokens.length >= 2 &&
    rawTokens[0].display === 'I' &&
    rawTokens[1].stressed
  ) {
    rawTokens[0].stressed = false;
  }

  // Ensure at least one stressed syllable exists even in custom malformed input
  if (rawTokens.length > 0 && !rawTokens.some((t) => t.stressed)) {
    rawTokens[Math.floor(rawTokens.length / 2)].stressed = true;
  }

  // Build musical beat timeline (96 BPM feel -> 0.625s per main beat)
  const leadInSec = 0.55;
  const stressedDur = 0.58;
  const weakDur = 0.34;
  let cursor = leadInSec;

  const tokens: SyllableToken[] = rawTokens.map((t) => {
    const durationSec = t.stressed ? stressedDur : weakDur;
    const token: SyllableToken = {
      display: t.display,
      raw: t.raw,
      wordIndex: t.wordIndex,
      stressed: t.stressed,
      timeSec: cursor,
      durationSec,
      state: 'pending',
    };
    cursor += durationSec;
    return token;
  });

  return tokens;
}

export function getPhraseTotalDuration(tokens: SyllableToken[]): number {
  if (tokens.length === 0) return 2.0;
  const last = tokens[tokens.length - 1];
  return last.timeSec + last.durationSec + 0.45;
}
