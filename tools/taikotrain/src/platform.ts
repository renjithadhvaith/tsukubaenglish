const memoryStore = new Map<string, string>();

export function vibratePulse(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported or blocked haptics
  }
}

export async function loadSavedValue(key: string): Promise<string | null> {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

export async function saveValue(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Kept in memoryStore
  }
}
