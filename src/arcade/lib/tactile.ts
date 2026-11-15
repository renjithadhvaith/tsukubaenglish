/* 🔈 Tactile button sound (Nov 2026, teacher switch in 🖼️ Pictures & look; OFF by default).
   A very short, soft "tok" when a page button is pressed down, like a real key. Rules:
   - only after a real press (pointerdown), never on its own; browsers allow sound only after a tap anyway
   - pages only: game screens (html.ua-play) keep their own sounds
   - never while the app is talking (pronunciation and the American voice come first)
   - follows the app's sound volume (lib/sfx.ts), one shared audio engine
   ✋ Instant press (Nov 2026 tactile pass): the pressed button or card gets class "ua-down" the moment a finger lands,
   so the clay press shows at once (the browser's own :active waits a moment on touch screens, and on iPad it often
   never shows). It is dropped as soon as the finger moves 10 px (a swipe or a scroll is not a press) and stays at
   least 80 ms after a very quick tap, so the press is always visible. Pages only, like the sound. */
import { store } from './core';
import { sfx } from './sfx';

let on = store.get<boolean>('ui.clicks', false);
export const getClicks = () => on;
export function setClicks(v: boolean) { on = v; store.set('ui.clicks', v); if (v) sfx.press(); }

const PRESSABLE = 'button, [role="button"], a.u-btn, .u-cart, .u-tile, .u-game';
/** what can look pressed: the buttons above, plus the middle card of the 🎠 carousel (a div you tap to flip it open) */
const DOWNABLE = PRESSABLE + ', .gc-card.gc-cur';
let last = 0;
let down: { el: HTMLElement; x: number; y: number; t: number } | null = null;
function release(now: boolean) {
  const d = down; if (!d) return; down = null;
  const wait = now ? 0 : Math.max(0, 80 - (Date.now() - d.t));
  if (wait) window.setTimeout(() => d.el.classList.remove('ua-down'), wait); else d.el.classList.remove('ua-down');
}
function onDown(e: PointerEvent) {
  if (e.button > 0) return;
  const t = e.target as Element | null; if (!t || !t.closest) return;
  if (document.documentElement.classList.contains('ua-play')) return;
  release(true);
  const p = t.closest(DOWNABLE) as HTMLElement | null;
  if (p && !(p as HTMLButtonElement).disabled) { p.classList.add('ua-down'); down = { el: p, x: e.clientX, y: e.clientY, t: Date.now() }; }
  if (!on) return;
  const b = t.closest(PRESSABLE) as HTMLElement | null; if (!b || (b as HTMLButtonElement).disabled) return;
  try { if (window.speechSynthesis && window.speechSynthesis.speaking) return; } catch { /* no speech engine */ }
  const now = Date.now(); if (now - last < 60) return; last = now;
  sfx.press();
}
function onMove(e: PointerEvent) { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) release(true); }
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', onDown, { passive: true, capture: true });
  document.addEventListener('pointermove', onMove, { passive: true, capture: true });
  document.addEventListener('pointerup', () => release(false), { passive: true, capture: true });
  document.addEventListener('pointercancel', () => release(true), { passive: true, capture: true });
  document.addEventListener('scroll', () => release(true), { passive: true, capture: true });
  window.addEventListener('blur', () => release(true));
  /* iPad / iPhone Safari only shows :active presses when a touch listener exists (an empty passive one is enough) */
  document.addEventListener('touchstart', () => { /* enables :active on iOS */ }, { passive: true });
}
