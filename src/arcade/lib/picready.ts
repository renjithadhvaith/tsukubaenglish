/* 🖼️ "Is this picture ready to show?" (Nov 2026: Renjith, "speech bubble and Tsunagi come together everywhere").
   A speech bubble must never appear before the Tsunagi it belongs to. picReady() downloads AND decodes a picture once
   (shared by every screen, so a second visit is instant); usePicsReady() tells a component when all its pictures are in.
   - never stuck: after `max` ms it says yes anyway (a very slow network still gets the scene, just later)
   - tests (jsdom) never load pictures, so there everything counts as ready at once */
import { useEffect, useState, type ReactNode } from 'react';

const done = new Set<string>();
const pending = new Map<string, Promise<void>>();
const noLoad = () => typeof window === 'undefined' || typeof Image === 'undefined' || /jsdom/i.test(typeof navigator !== 'undefined' ? navigator.userAgent : '');

export const isPicReady = (src: string | null | undefined): boolean => !src || done.has(src) || noLoad();

/** resolves when the picture is downloaded and decoded (or failed, or `max` ms passed) */
export function picReady(src: string | null | undefined, max = 5000): Promise<void> {
  if (isPicReady(src)) return Promise.resolve();
  const s = src as string;
  let p = pending.get(s);
  if (!p) {
    p = new Promise<void>(res => {
      const im = new Image(); im.decoding = 'async';
      const ok = () => { done.add(s); pending.delete(s); res(); };
      im.onload = () => { const d = (im as any).decode; (d ? im.decode().catch(() => undefined) : Promise.resolve()).then(ok, ok); };
      im.onerror = ok;
      im.src = s;
    });
    pending.set(s, p);
  }
  return Promise.race([p, new Promise<void>(r => window.setTimeout(r, max))]);
}

/** true once every picture in `srcs` is ready to show (empty entries are ignored) */
export function usePicsReady(srcs: (string | null | undefined)[], max = 5000): boolean {
  const list = srcs.filter(Boolean) as string[]; const key = list.join('|');
  const [ok, setOk] = useState(() => list.every(isPicReady));
  useEffect(() => {
    if (list.every(isPicReady)) { setOk(true); return; }
    setOk(false); let on = true;
    void Promise.all(list.map(s => picReady(s, max))).then(() => { if (on) setOk(true); });
    return () => { on = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return ok;
}

/** shows its children only once the pictures are ready (for lists, where a hook cannot be called per item) */
export function WhenPicsReady({ srcs, children }: { srcs: (string | null | undefined)[]; children: ReactNode }) {
  return usePicsReady(srcs) ? children : null;
}
