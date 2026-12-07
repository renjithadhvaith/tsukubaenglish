import type { RoundSpec, SoundCategory, WordPair } from '../types';

/**
 * Easy-to-edit English minimal pair list for Firefly Rice Fields.
 *
 * To add or modify a pair:
 * - `word`: the spoken & displayed English word
 * - `highlightStart` / `highlightEnd`: character range of the tricky sound letters
 *   softly highlighted in warm gold for learners.
 */
export const WORD_PAIRS: WordPair[] = [
  // L / R pairs
  {
    id: 'light-right',
    category: 'L/R',
    left: { word: 'light', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'right', highlightStart: 0, highlightEnd: 1 },
  },
  {
    id: 'glass-grass',
    category: 'L/R',
    left: { word: 'glass', highlightStart: 1, highlightEnd: 2 },
    right: { word: 'grass', highlightStart: 1, highlightEnd: 2 },
  },
  {
    id: 'lock-rock',
    category: 'L/R',
    left: { word: 'lock', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'rock', highlightStart: 0, highlightEnd: 1 },
  },
  {
    id: 'long-wrong',
    category: 'L/R',
    left: { word: 'long', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'wrong', highlightStart: 0, highlightEnd: 2 },
  },
  {
    id: 'play-pray',
    category: 'L/R',
    left: { word: 'play', highlightStart: 1, highlightEnd: 2 },
    right: { word: 'pray', highlightStart: 1, highlightEnd: 2 },
  },
  {
    id: 'collect-correct',
    category: 'L/R',
    left: { word: 'collect', highlightStart: 2, highlightEnd: 4 },
    right: { word: 'correct', highlightStart: 2, highlightEnd: 4 },
  },

  // B / V pairs
  {
    id: 'best-vest',
    category: 'B/V',
    left: { word: 'best', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'vest', highlightStart: 0, highlightEnd: 1 },
  },
  {
    id: 'boat-vote',
    category: 'B/V',
    left: { word: 'boat', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'vote', highlightStart: 0, highlightEnd: 1 },
  },
  {
    id: 'berry-very',
    category: 'B/V',
    left: { word: 'berry', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'very', highlightStart: 0, highlightEnd: 1 },
  },

  // S / TH pairs
  {
    id: 'sink-think',
    category: 'S/TH',
    left: { word: 'sink', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'think', highlightStart: 0, highlightEnd: 2 },
  },
  {
    id: 'sank-thank',
    category: 'S/TH',
    left: { word: 'sank', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'thank', highlightStart: 0, highlightEnd: 2 },
  },
  {
    id: 'mouse-mouth',
    category: 'S/TH',
    left: { word: 'mouse', highlightStart: 3, highlightEnd: 5 },
    right: { word: 'mouth', highlightStart: 3, highlightEnd: 5 },
  },

  // SI / SHI pairs
  {
    id: 'see-she',
    category: 'SI/SHI',
    left: { word: 'see', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'she', highlightStart: 0, highlightEnd: 2 },
  },
  {
    id: 'sea-she',
    category: 'SI/SHI',
    left: { word: 'sea', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'she', highlightStart: 0, highlightEnd: 2 },
  },
  {
    id: 'sip-ship',
    category: 'SI/SHI',
    left: { word: 'sip', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'ship', highlightStart: 0, highlightEnd: 2 },
  },

  // F / H pairs
  {
    id: 'fall-hall',
    category: 'F/H',
    left: { word: 'fall', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'hall', highlightStart: 0, highlightEnd: 1 },
  },
  {
    id: 'fit-hit',
    category: 'F/H',
    left: { word: 'fit', highlightStart: 0, highlightEnd: 1 },
    right: { word: 'hit', highlightStart: 0, highlightEnd: 1 },
  },
];

export const TOTAL_ROUNDS = 10;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds a balanced 10-round deck that ensures every sound category
 * (L/R, B/V, S/TH, SI/SHI, F/H) appears in each game, then fills the
 * remaining rounds with a shuffled mix of the rest.
 */
export function buildRoundDeck(totalRounds: number = TOTAL_ROUNDS): RoundSpec[] {
  const categories: SoundCategory[] = ['L/R', 'B/V', 'S/TH', 'SI/SHI', 'F/H'];
  const chosen: WordPair[] = [];
  const usedIds = new Set<string>();

  // Guarantee at least one pair from every category
  for (const cat of categories) {
    const catPairs = shuffleArray(WORD_PAIRS.filter((p) => p.category === cat));
    if (catPairs.length > 0 && chosen.length < totalRounds) {
      chosen.push(catPairs[0]);
      usedIds.add(catPairs[0].id);
    }
  }

  // Fill remaining slots with shuffled unused pairs
  const remaining = shuffleArray(WORD_PAIRS.filter((p) => !usedIds.has(p.id)));
  for (const pair of remaining) {
    if (chosen.length >= totalRounds) break;
    chosen.push(pair);
  }

  // Final shuffle so categories appear in natural mixed order
  const orderedPairs = shuffleArray(chosen);

  return orderedPairs.map((pair) => {
    const targetSide: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right';
    const swapDisplay = Math.random() < 0.5;
    const displayLeft = swapDisplay ? pair.right : pair.left;
    const displayRight = swapDisplay ? pair.left : pair.right;
    const targetWord = targetSide === 'left' ? pair.left.word : pair.right.word;
    const correctSlot: 0 | 1 = displayLeft.word === targetWord ? 0 : 1;

    return {
      pair,
      targetSide,
      targetWord,
      displayLeft,
      displayRight,
      correctSlot,
    };
  });
}
