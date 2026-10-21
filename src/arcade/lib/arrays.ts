/** Read a required game entry, with a clear failure for invalid game data. */
export function requiredAt<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Missing game entry at index ${index}`);
  return item;
}