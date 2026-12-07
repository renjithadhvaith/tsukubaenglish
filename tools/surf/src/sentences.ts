import { ParsedSentence, ParsedSyllable, SentenceConfig } from './types';

// ============================================================================
// EASY-TO-EDIT SENTENCE LIST
// Use ALL-CAPS for stressed syllables and hyphens (-) inside multi-syllable
// words. Example: { text: "I want to go to Kyoto.", stress: "I WANT to GO to ky-O-to." }
// English stress (dictionary), not Japanese: ky-O-to, pi-A-no, ta-ko-YA-ki. A capital "I" alone is the pronoun (weak).
// ============================================================================
const BUILT_IN: SentenceConfig[] = [
  { text: "I want to go to Kyoto.", stress: "I WANT to GO to ky-O-to." },
  { text: "What do you want for your birthday?", stress: "WHAT do you WANT for your BIRTH-day?" },
  { text: "I can play the piano.", stress: "I can PLAY the pi-A-no." },
  { text: "My hero is my grandmother.", stress: "My HE-ro is my GRAND-moth-er." },
  { text: "I went to the zoo last Sunday.", stress: "I WENT to the ZOO last SUN-day." },
  { text: "She is good at swimming.", stress: "She is GOOD at SWIM-ming." },
  { text: "Where is the station?", stress: "WHERE is the STA-tion?" },
  { text: "I'd like some takoyaki, please.", stress: "I'd LIKE some ta-ko-YA-ki, PLEASE." },
];

/** Learning Hub (Dec 2026): the Fun Zone sends the grade's / unit's sentences in the page hash (#s=[{text, stress}, …]),
    stress marked by the Hub (dictionary stress, little words weak). Too few → the built-in list above. */
function fromHub(): SentenceConfig[] | null {
  try {
    const m = /[#&]s=([^&]+)/.exec(window.location.hash);
    if (!m) return null;
    const a = JSON.parse(decodeURIComponent(m[1]!));
    if (!Array.isArray(a)) return null;
    const ok = a.filter((x: any) => x && typeof x.text === 'string' && typeof x.stress === 'string' && x.stress.trim())
      .map((x: any) => ({ text: x.text as string, stress: x.stress as string }));
    return ok.length >= 3 ? ok.slice(0, 8) : null;
  } catch {
    return null;
  }
}
export const SENTENCES: SentenceConfig[] = fromHub() ?? BUILT_IN;

export const LEAD_IN_BEATS = 2.0;
export const LEAD_OUT_BEATS = 1.6;

/**
 * Determines whether a syllable token is stressed.
 * Stressed syllables are written in ALL-CAPS with at least 2 letters
 * (e.g. WANT, GO, KYO, PI, HE, TA, YA, PLEASE).
 * Single-letter pronouns/articles like "I" or "I'd" remain unstressed.
 */
function isSyllableStressed(token: string): boolean {
  const letters = token.replace(/[^A-Za-z]/g, '');
  if (!letters) return false;
  // the pronoun I / I'd / I'm is written with a capital but is weak; any other all-capital syllable is stressed (ky-O-to)
  if (/^I('|$)/.test(token.replace(/[^A-Za-z']/g, ''))) return false;
  return letters === letters.toUpperCase() && /[A-Z]/.test(letters);
}

/**
 * Parses a SentenceConfig into individual syllable waves with beat coordinates.
 */
export function parseSentence(config: SentenceConfig): ParsedSentence {
  const words = config.stress.trim().split(/\s+/).filter(Boolean);
  const syllables: ParsedSyllable[] = [];
  let idx = 0;

  words.forEach((word, wordIndex) => {
    const parts = word.split('-').filter(Boolean);
    parts.forEach((part, partIdx) => {
      // the article "A" written alone at the start of a sentence is weak, like the pronoun I
      const stressed = isSyllableStressed(part) && !(parts.length === 1 && part.replace(/[^A-Za-z]/g, '') === 'A');
      const isWordStart = partIdx === 0;
      const isWordEnd = partIdx === parts.length - 1;

      // Show a subtle hyphen cue on waves for multi-syllable words
      let display = part;
      if (parts.length > 1) {
        if (!isWordEnd) {
          display = `${part}-`;
        }
      }

      syllables.push({
        index: idx,
        raw: part,
        display,
        cleanText: part,
        stressed,
        wordIndex,
        isWordStart,
        isWordEnd,
        beatPos: LEAD_IN_BEATS + idx,
        hitState: 'pending',
        glowPulse: 0,
      });
      idx += 1;
    });
  });

  const stressedCount = syllables.filter((s) => s.stressed).length;
  const totalBeats = LEAD_IN_BEATS + Math.max(1, syllables.length - 1) + LEAD_OUT_BEATS;

  return {
    config,
    syllables,
    stressedCount,
    totalBeats,
  };
}

/**
 * Comfortable, encouraging tempo progression across the 8 sentences.
 * Starts slow (~90 BPM) and gently warms up (~107 BPM) by sentence 8.
 */
export function getBeatDurationForSentence(sentenceIndex: number): number {
  const t = Math.min(1, Math.max(0, sentenceIndex / Math.max(1, SENTENCES.length - 1)));
  return 0.66 - t * 0.10; // 0.66s -> 0.56s per syllable beat
}
