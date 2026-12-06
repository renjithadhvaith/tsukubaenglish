/**
 * Easy-to-edit sentence list for Snowball Sentence!
 * Each item has:
 *   - chunks: English word chunks in the correct order
 *   - ja:     Japanese meaning shown as a hint at the top of the screen
 *
 * Add, remove, or edit sentences here — a round plays through all entries in this list.
 */
export interface SentenceItem {
  chunks: string[];
  ja: string;
}

export const SENTENCES: SentenceItem[] = [
  { chunks: ['I', 'want to', 'go to', 'Kyoto'], ja: '京都に行きたい' },
  { chunks: ['I', 'can', 'play', 'the piano'], ja: 'ピアノをひくことができる' },
  { chunks: ['What', 'do you', 'want', 'for your birthday?'], ja: '誕生日に何がほしい?' },
  { chunks: ['My hero', 'is', 'my grandmother'], ja: 'わたしのヒーローはおばあちゃん' },
  { chunks: ['I', 'went to', 'the zoo', 'last Sunday'], ja: 'この前の日曜日に動物園に行った' },
  { chunks: ['She', 'is', 'good at', 'swimming'], ja: '彼女は水泳が得意' },
];

/** Join chunks into a clean English sentence for display and speech synthesis. */
export function formatSentence(chunks: string[]): string {
  const joined = chunks.join(' ').trim();
  if (!joined) return '';
  if (/[.!?]$/.test(joined)) return joined;
  return `${joined}.`;
}
