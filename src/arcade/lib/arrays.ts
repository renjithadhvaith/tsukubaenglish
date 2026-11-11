/** Read a required game entry, with a clear failure for invalid game data. */
export function requiredAt<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Missing game entry at index ${index}`);
  return item;
}
/** Sentence Builder: are the tapped words the sentence? Extra spaces in the saved sentence do not count
    (audit A7: a sentence typed with two spaces could never be marked right). */
export function sameSentence(words: readonly string[], sentence: string): boolean {
  return words.join(' ').trim().replace(/\s+/g, ' ') === String(sentence || '').trim().replace(/\s+/g, ' ');
}
