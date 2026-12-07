const memoryFallback = new Map<string, string>();
const STORAGE_KEY = 'firefly_rice_fields_save_v1';

export interface SavedPrefs {
  bestScore: number;
  musicEnabled: boolean;
}

const DEFAULT_PREFS: SavedPrefs = {
  bestScore: 0,
  musicEnabled: true,
};

async function rawGet(key: string): Promise<string | null> {
  // Learning Hub: plain browser storage (no Pillowfort cloud saves)
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}

async function rawSet(key: string, value: string): Promise<void> {
  // Learning Hub: plain browser storage (no Pillowfort cloud saves)
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryFallback.set(key, value);
  }
}

export async function loadPrefs(): Promise<SavedPrefs> {
  const raw = await rawGet(STORAGE_KEY);
  if (!raw) return { ...DEFAULT_PREFS };
  try {
    const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs: SavedPrefs): void {
  void rawSet(STORAGE_KEY, JSON.stringify(prefs));
}
