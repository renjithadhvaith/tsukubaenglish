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

const BUILT_IN: SentenceItem[] = [
  { chunks: ['I', 'want to', 'go to', 'Kyoto'], ja: '京都に行きたい' },
  { chunks: ['I', 'can', 'play', 'the piano'], ja: 'ピアノをひくことができる' },
  { chunks: ['What', 'do you', 'want', 'for your birthday?'], ja: '誕生日に何がほしい?' },
  { chunks: ['My hero', 'is', 'my grandmother'], ja: 'わたしのヒーローはおばあちゃん' },
  { chunks: ['I', 'went to', 'the zoo', 'last Sunday'], ja: 'この前の日曜日に動物園に行った' },
  { chunks: ['She', 'is', 'good at', 'swimming'], ja: '彼女は水泳が得意' },
];

/** Learning Hub (Dec 2026): the Fun Zone sends the grade's / unit's sentences in the page hash (#s=[{chunks, ja}, …]).
    ja may be empty: then the hint is "🔊 Listen" and the sentence is read aloud first. */
function fromHub(): SentenceItem[] | null {
  try {
    const m = /[#&]s=([^&]+)/.exec(window.location.hash);
    if (!m) return null;
    const a = JSON.parse(decodeURIComponent(m[1]!));
    if (!Array.isArray(a)) return null;
    const ok = a
      .filter((x: any) => x && Array.isArray(x.chunks) && x.chunks.length >= 2 && x.chunks.every((c: unknown) => typeof c === 'string' && c.trim()))
      .map((x: any) => ({ chunks: (x.chunks as string[]).slice(0, 6).map((c) => c.trim()), ja: typeof x.ja === 'string' ? x.ja : '' }));
    return ok.length >= 2 ? ok.slice(0, 8) : null;
  } catch {
    return null;
  }
}
export const SENTENCES: SentenceItem[] = fromHub() ?? BUILT_IN;

/** Join chunks into a clean English sentence for display and speech synthesis. */
export function formatSentence(chunks: string[]): string {
  const joined = chunks.join(' ').trim();
  if (!joined) return '';
  if (/[.!?]$/.test(joined)) return joined;
  return `${joined}.`;
}
