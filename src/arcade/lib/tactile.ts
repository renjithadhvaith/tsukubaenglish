/* 🔈 Tactile button sound (Nov 2026, teacher switch in 🖼️ Pictures & look; OFF by default).
   A very short, soft "tok" when a page button is pressed down, like a real key. Rules:
   - only after a real press (pointerdown), never on its own; browsers allow sound only after a tap anyway
   - pages only: game screens (html.ua-play) keep their own sounds
   - never while the app is talking (pronunciation and the American voice come first)
   - follows the app's sound volume (lib/sfx.ts), one shared audio engine */
import { store } from './core';
import { sfx } from './sfx';

let on = store.get<boolean>('ui.clicks', false);
export const getClicks = () => on;
export function setClicks(v: boolean) { on = v; store.set('ui.clicks', v); if (v) sfx.press(); }

const PRESSABLE = 'button, [role="button"], a.u-btn, .u-cart, .u-tile, .u-game';
let last = 0;
function onDown(e: PointerEvent) {
  if (!on || e.button > 0) return;
  const t = e.target as Element | null; if (!t || !t.closest) return;
  if (document.documentElement.classList.contains('ua-play')) return;
  const b = t.closest(PRESSABLE) as HTMLElement | null; if (!b || (b as HTMLButtonElement).disabled) return;
  try { if (window.speechSynthesis && window.speechSynthesis.speaking) return; } catch { /* no speech engine */ }
  const now = Date.now(); if (now - last < 60) return; last = now;
  sfx.press();
}
if (typeof document !== 'undefined') document.addEventListener('pointerdown', onDown, { passive: true, capture: true });
