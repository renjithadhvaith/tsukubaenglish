/* ↩️ 27 Nov 2026: "come back to where I opened it from".
   A page that opens a game from outside its grade/unit (e.g. 🌳 Grammar Roots from the Learning Universe)
   calls openWithReturn(); the game's ✕ Exit and the results "Back" then return there instead of the unit page. */
const KEY = 'ua.returnTo';
type Ret = { game: string; back: string };
const curHash = () => (typeof location === 'undefined' ? '' : (location.hash || '').replace(/^#\/?/, ''));

export function openWithReturn(gamePath: string, backPath = curHash()): void {
  try { sessionStorage.setItem(KEY, JSON.stringify({ game: gamePath, back: backPath } as Ret)); } catch { /* ignore */ }
  location.hash = '#/' + gamePath;
}

/** The place to go back to if the game now on screen was opened with openWithReturn (and clears it). */
export function takeReturn(): string | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(KEY) || 'null') as Ret | null;
    if (!r || r.game !== curHash()) return null;
    sessionStorage.removeItem(KEY);
    return r.back;
  } catch { return null; }
}
