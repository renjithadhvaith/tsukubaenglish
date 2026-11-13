/* 🪐 Opens Tsunagi's Planet over the page (tap the SUN on the home island). Loaded only the first time (import()),
   like the house and the storybook, and it sends the 'tsu-day' event so the 3D island stops drawing meanwhile. */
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

export async function openTsunagiPlanet(onClose?: () => void): Promise<void> {
  if (typeof document === "undefined") return;
  if (open && !open.host.isConnected) {
    try { open.root.unmount(); } catch { /* ignore */ }
    open = null;
    tell(false);
  }
  if (open) return;
  const host = document.createElement("div");
  host.className = "tp-host";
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
  const watchdog = window.setTimeout(() => { if (!host.firstChild) close(); }, 12000);
  try {
    const { default: TsunagiPlanet } = await import("./TsunagiPlanet");
    if (done) return;
    root.render(createElement(TsunagiPlanet, { onClose: close }));
  } catch {
    close();
  } finally {
    clearTimeout(watchdog);
  }
}
