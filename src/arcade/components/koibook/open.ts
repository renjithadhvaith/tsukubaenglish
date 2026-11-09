/* 🎏 Opens "Tsunagi and the Koi" over the page. Loaded only the first time (import()), so the home page does not get
   heavier. Like 📖 Tsunagi's Day, it sends the 'tsu-day' event so the 3D island stops drawing while the book is open
   (one busy canvas at a time: kinder to iPads). */
import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";

let open: { root: Root; host: HTMLElement } | null = null;
const tell = (on: boolean) => {
  try {
    window.dispatchEvent(new CustomEvent("tsu-day", { detail: { open: on } }));
  } catch {
    /* ignore */
  }
};

export async function openKoiBook(onClose?: () => void, story?: unknown): Promise<void> {
  if (typeof document === "undefined") return;
  if (open && !open.host.isConnected) {
    try {
      open.root.unmount();
    } catch {
      /* ignore */
    }
    open = null;
    tell(false);
  }
  if (open) return;
  const host = document.createElement("div");
  host.className = "kb-host";
  document.body.appendChild(host);
  const root = createRoot(host);
  open = { root, host };
  tell(true);
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    root.unmount();
    host.remove();
    open = null;
    tell(false);
    onClose?.();
  };
  const watchdog = window.setTimeout(() => {
    if (!host.firstChild) close();
  }, 12000);
  try {
    const { default: KoiBook } = await import("./KoiBook");
    if (done) return;
    root.render(createElement(KoiBook, { onClose: close, story }));
  } catch {
    close();
  } finally {
    clearTimeout(watchdog);
  }
}
