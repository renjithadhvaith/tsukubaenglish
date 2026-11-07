/* 📖 Opens Tsunagi's Day (the clay comic) over the page. The reader is loaded only the first time (import()), so the
   home page does not get heavier. While it is open, a 'tsu-day' event tells the island to stop drawing (one WebGL scene
   at a time: kinder to iPads). onClose runs once when the reader closes. */
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { episodeFor } from "../../data/tsunagiDays";

let open: { root: Root; host: HTMLElement } | null = null;
export const dayOpen = () => !!open;
const say = (on: boolean) => {
  try {
    window.dispatchEvent(new CustomEvent("tsu-day", { detail: { open: on } }));
  } catch {
    /* ignore */
  }
};

export async function openTsunagiDay(onClose?: () => void): Promise<void> {
  if (open || typeof document === "undefined") return;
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
  try {
    const { default: TsunagiDay } = await import("./TsunagiDay");
    if (done) return;
    root.render(createElement(TsunagiDay, { episode: episodeFor(), onClose: close }));
  } catch {
    close();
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
