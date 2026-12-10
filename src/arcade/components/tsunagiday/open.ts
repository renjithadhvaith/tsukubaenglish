/* 📖 Opens Tsunagi's Day (the clay comic) over the page. The reader is loaded only the first time (import()), so the
   home page does not get heavier. While it is open, a 'tsu-day' event tells the island to stop drawing (one WebGL scene
   at a time: kinder to iPads). onClose runs once when the reader closes. */
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { episodeFor } from "../../data/tsunagiDays";
import { clayComic } from "../../data/clayComics";

let open: { root: Root; host: HTMLElement } | null = null;
export const dayOpen = () => !!open;
const say = (on: boolean) => {
  try {
    window.dispatchEvent(new CustomEvent("tsu-day", { detail: { open: on } }));
  } catch {
    /* ignore */
  }
};

/** episodeId: a clay grammar comic (data/clayComics.ts); left out = today's Tsunagi's Day episode */
export async function openTsunagiDay(onClose?: () => void, episodeId?: string): Promise<void> {
  if (typeof document === "undefined") return;
  /* `open` is what stops a second copy of the comic. If an earlier attempt ever left it set — the host was taken off
     the page by something else, or the import() below never came back on a bad connection — every later 📖 press
     did nothing at all for the rest of the visit. Clear a stale one instead of giving up. (Nov 2026) */
  if (open && !open.host.isConnected) {
    try {
      open.root.unmount();
    } catch {
      /* ignore */
    }
    open = null;
    say(false);
  }
  if (open) return;
  const host = document.createElement("div");
  host.className = "tdy-host";
  document.body.appendChild(host);
  const root = createRoot(host);
  open = { root, host };
  say(true);
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    root.unmount();
    host.remove();
    open = null;
    say(false);
    onClose?.();
  };
  /* if the reader has not appeared within 12 s (the chunk is stuck or blocked), give up cleanly so 📖 works again */
  const watchdog = window.setTimeout(() => {
    if (!host.firstChild) close();
  }, 12000);
  try {
    const { default: TsunagiDay } = await import("./TsunagiDay");
    if (done) return;
    root.render(createElement(TsunagiDay, { episode: (episodeId && clayComic(episodeId)) || episodeFor(), onClose: close }));
  } catch {
    close();
  } finally {
    clearTimeout(watchdog);
  }
}
/** close it from outside (e.g. the island conversation was reset) */
export function closeTsunagiDay() {
  if (open) {
    const { root, host } = open;
    root.unmount();
    host.remove();
    open = null;
    say(false);
  }
}
