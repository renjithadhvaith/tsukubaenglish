const memoryStore = new Map<string, string>();

export async function saveSetting(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(`moonlight_encore_${key}`, value);
  } catch {
    // Sandboxed iframe fallback uses memoryStore
  }
}

export async function loadSetting(key: string, fallback: string): Promise<string> {
  try {
    const localVal = window.localStorage.getItem(`moonlight_encore_${key}`);
    if (localVal !== null) {
      memoryStore.set(key, localVal);
      return localVal;
    }
  } catch {
    // Ignore SecurityError
  }
  return memoryStore.get(key) ?? fallback;
}
