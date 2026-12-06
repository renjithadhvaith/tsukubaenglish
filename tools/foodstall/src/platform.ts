/* Learning Hub (Dec 2026): settings live in this browser (localStorage, memory if blocked); no Pillowfort storage. */
const memStore = new Map<string, string>();

export async function loadSetting(key: string): Promise<string | null> {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memStore.get(key) ?? null;
  }
}

export async function saveSetting(key: string, value: string): Promise<void> {
  memStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // In-memory fallback already saved
  }
}
