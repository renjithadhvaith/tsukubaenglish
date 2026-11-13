/* 🧑‍🌾 Opens Kakashi's film over the page (tap the scarecrow behind Mount Tsukuba twice, Nov 2026).
   "Kakashi: on watch for 24 hours" is a 12-second 3D film (public/kakashi/index.html): one scarecrow, the light goes
   round a whole day (Morning, Noon, Evening, Night) and a counter runs to 24. It is its own page, shown in a frame,
   so the island's three.js and the film's three.js never share a scene (the page brings its own copy of three.js, in
   the same folder, so it also plays offline). It sends the 'tsu-day' event so the 3D island stops drawing while the film plays (one WebGL
   scene at a time). ✕, Esc or a tap outside closes. */

let open: { host: HTMLElement } | null = null;
const tell = (on: boolean) => {
  try {
    window.dispatchEvent(new CustomEvent("tsu-day", { detail: { open: on } }));
  } catch {
    /* ignore */
  }
};

export const KAKASHI_SRC = "kakashi/index.html?autoplay=1";

export function openKakashiFilm(onClose?: () => void): void {
  if (typeof document === "undefined") return;
  if (open && !open.host.isConnected) { open = null; tell(false); }
  if (open) return;
  const host = document.createElement("div");
  host.className = "kk-host";
  host.setAttribute("role", "dialog");
  host.setAttribute("aria-label", "Kakashi: on watch for 24 hours");
  host.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center";
  const frame = document.createElement("iframe");
  frame.title = "Kakashi: on watch for 24 hours";
  frame.allow = "autoplay; fullscreen";
  frame.src = (import.meta.env?.BASE_URL || "/") + KAKASHI_SRC;
  frame.style.cssText = "border:0;width:100%;height:100%;background:#000";
  const x = document.createElement("button");
  x.type = "button";
  x.textContent = "✕";
  x.setAttribute("aria-label", "Back to the island");
  x.style.cssText = "position:absolute;top:max(10px,env(safe-area-inset-top));right:12px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.5);background:rgba(10,10,12,.7);color:#fff;font:600 20px system-ui,sans-serif;cursor:pointer;z-index:2";
  host.append(frame, x);
  document.body.appendChild(host);
  open = { host };
  tell(true);
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    window.removeEventListener("keydown", onKey, true);
    host.remove();
    open = null;
    tell(false);
    onClose?.();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
  };
  window.addEventListener("keydown", onKey, true);
  x.addEventListener("click", close);
}
