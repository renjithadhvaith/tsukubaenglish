/* 🚪 Grade and unit entrance (Nov 2026 tactile pass).
   enterGo() changes the page FIRST (the same go() as before, so routes, Back and history never change and nobody waits),
   then the new page's title settles in (html.ua-entering). The colour bloom (card colour growing to the whole screen) was removed on 10 Dec 2026: it read as ghosting.
   - only opacity and clip-path move: one flat layer, light enough for old classroom tablets (shorter there)
   - skipped on game screens, with 🎛️ Effects off, and with "reduce motion" (then the new page just appears)
   - html.ua-entering is set for 700 ms so the new page's title can settle in once (lib/clay.ts)
   - ✨ Premium sound style: the grade's own two-note chime (lib/sfx.ts); 🎻 Classic stays silent, as before */
import { go } from './router';
import { juiceOn } from './juice';
import { sfx } from './sfx';

let lastEl: HTMLElement | null = null; let lastT = 0; let clsT = 0;
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', e => { const t = e.target as Element | null; lastEl = (t && t.closest ? t.closest('button, [role="button"], .gc-card, a') : null) as HTMLElement | null; lastT = Date.now(); }, { passive: true, capture: true });
  document.addEventListener('keydown', () => { const a = document.activeElement as HTMLElement | null; if (a && a !== document.body) { lastEl = a; lastT = Date.now(); } }, { capture: true });
}
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const lowEnd = () => { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };

/** open a grade or unit page with the colour bloom. color: a CSS colour (e.g. var(--u-g5)); chime: the grade id for ✨ Premium */
export function enterGo(path: string, color: string, chime?: string) {
  let rect: DOMRect | null = null;
  try {
    const from = lastEl && lastEl.isConnected && Date.now() - lastT < 1500 ? lastEl : (document.activeElement as HTMLElement | null);
    if (from && from !== document.body) { const card = (from.closest('.gc-card, .u-cart, .u-tile, button') as HTMLElement | null) || from; rect = card.getBoundingClientRect(); }
  } catch { rect = null; }
  go(path);
  if (chime) sfx.enter(chime);
  try {
    const root = document.documentElement;
    if (root.classList.contains('ua-play') || !juiceOn()) return;
    root.classList.add('ua-entering'); window.clearTimeout(clsT); clsT = window.setTimeout(() => root.classList.remove('ua-entering'), 700);
    /* 10 Dec 2026: no colour bloom any more. Renjith saw it as "ghosting / colour leaking out of the card" on his phone
       (a tinted copy of the card growing over the new page). The new page now simply appears, with its title settling in. */
    void rect; void color; void reduced; void bloom;
  } catch { /* the page has already changed: an effect must never stop navigation */ }
}

function bloom(r: DOMRect, color: string) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const el = document.createElement('div'); el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;inset:0;z-index:2147482000;pointer-events:none;'
    + 'background:linear-gradient(160deg, color-mix(in srgb, ' + color + ' 40%, #FFFFFF), ' + color + ' 55%);';
  const t = Math.max(0, r.top), l = Math.max(0, r.left), b = Math.max(0, vh - r.bottom), rr = Math.max(0, vw - r.right);
  const from = 'inset(' + t + 'px ' + rr + 'px ' + b + 'px ' + l + 'px round 28px)';
  document.body.appendChild(el);
  const kill = () => { try { el.remove(); } catch { /* gone */ } };
  try {
    const an = el.animate([
      { clipPath: from, opacity: 0.42, offset: 0, easing: 'cubic-bezier(.22,1,.36,1)' },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 0.16, offset: 0.55, easing: 'ease-out' },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 0, offset: 1 },
    ], { duration: lowEnd() ? 200 : 260, fill: 'forwards' });
    an.onfinish = kill;
  } catch { kill(); return; }
  window.setTimeout(kill, 500);
}
