/* 🔈 Tactile button sound (Nov 2026, teacher switch in 🖼️ Pictures & look; OFF by default).
   A very short, soft "tok" when a page button is pressed down, like a real key. Rules:
   - only after a real press (pointerdown), never on its own; browsers allow sound only after a tap anyway
   - pages only: game screens (html.ua-play) keep their own sounds
   - never while the app is talking (pronunciation and the American voice come first)
   - follows the app's sound volume (lib/sfx.ts), one shared audio engine
   ✋ Instant press (Nov 2026 tactile pass): the pressed button or card gets class "ua-down" the moment a finger lands,
   so the clay press shows at once (the browser's own :active waits a moment on touch screens, and on iPad it often
   never shows). It is dropped as soon as the finger moves 10 px (a swipe or a scroll is not a press) and stays at
   least 80 ms after a very quick tap, so the press is always visible. Pages only, like the sound.
   💼 Professional (was 🛸 Sci-fi; Nov 2026, the default; the third choice beside Soft click and Off): a soft futuristic sound on a real TAP,
   played when the finger lifts without sliding, so scrolling over unit cards stays silent. Panels (Pictures & look,
   Focus sounds …) slide open / shut, setting chips "select", grades, units, games and the carousel's middle card
   "warp", every other page button blips. Same rules: pages only, the voice first, follows volume and classroom quiet. */
import { store } from './core';
import { sfx, type SciKind } from './sfx';
import { vpBusy } from './voicepack';

export type ClickStyle = 'scifi' | 'soft' | 'off';
/* a device that had chosen 🔈 Soft click keeps it; everyone else starts with 💼 Professional */
let mode: ClickStyle = ((): ClickStyle => { const v = store.get<string>('ui.clickStyle', ''); if (v === 'scifi' || v === 'soft' || v === 'off') return v; return store.get<boolean>('ui.clicks', false) ? 'soft' : 'scifi'; })();
let on = mode === 'soft';
export const getClickStyle = (): ClickStyle => mode;
export function setClickStyle(v: ClickStyle) {
  mode = v; on = v === 'soft'; store.set('ui.clickStyle', v); store.set('ui.clicks', on);
  if (v === 'soft') sfx.press(); else if (v === 'scifi') sfx.sci('unit');
}
export const getClicks = () => on;
export function setClicks(v: boolean) { setClickStyle(v ? 'soft' : 'off'); }

/** which sci-fi sound a tapped element makes */
function sciKind(el: HTMLElement): SciKind {
  if (el.tagName === 'SUMMARY') { const d = el.parentElement as HTMLDetailsElement | null; return d && d.open ? 'close' : 'open'; }
  if (el.matches('.u-tile, .u-cart, .u-game, .gc-card.gc-cur')) return 'unit';
  if (el.matches('.u-chip, [aria-pressed]')) return 'select';
  return 'tap';
}
const SCI_TAPPABLE = 'summary, button, [role="button"], a.u-btn, .u-cart, .u-tile, .u-game, .gc-card';
let tap: { el: HTMLElement; x: number; y: number; t: number } | null = null;
function onUp() {
  const d = tap; tap = null; if (!d || mode !== 'scifi') return;
  if (Date.now() - d.t > 900 || !d.el.isConnected) return; /* a long hold is not a tap */
  sfx.sci(sciKind(d.el));
}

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
  tap = null;
  if (mode === 'scifi') { const s = t.closest(SCI_TAPPABLE) as HTMLElement | null; if (s && !(s as HTMLButtonElement).disabled) tap = { el: s, x: e.clientX, y: e.clientY, t: Date.now() }; return; }
  if (!on) return;
  const b = t.closest(PRESSABLE) as HTMLElement | null; if (!b || (b as HTMLButtonElement).disabled) return;
  try { if (vpBusy() || (window.speechSynthesis && window.speechSynthesis.speaking)) return; } catch { /* no speech engine */ }
  const now = Date.now(); if (now - last < 60) return; last = now;
  sfx.press();
}
function onMove(e: PointerEvent) {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) release(true);
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) tap = null; /* a swipe or a scroll: no sound */
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', onDown, { passive: true, capture: true });
  document.addEventListener('pointermove', onMove, { passive: true, capture: true });
  document.addEventListener('pointerup', () => { release(false); onUp(); }, { passive: true, capture: true });
  document.addEventListener('pointercancel', () => { release(true); tap = null; }, { passive: true, capture: true });
  document.addEventListener('scroll', () => { release(true); tap = null; }, { passive: true, capture: true });
  window.addEventListener('blur', () => { release(true); tap = null; });
  /* iPad / iPhone Safari only shows :active presses when a touch listener exists (an empty passive one is enough) */
  document.addEventListener('touchstart', () => { /* enables :active on iOS */ }, { passive: true });
}
