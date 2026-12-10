/* 🔍 Picture zoom (10 Dec 2026, asked by Renjith: "the pictures are too small for my eyes").
   1. Tap any question picture (one that is not part of an answer button) → it opens big in the middle of the screen.
      Tap anywhere (or press Esc) → back to the game. Pictures inside answer buttons are left alone, so tapping an
      answer still answers.
   2. 🎛️ Knobs → 🖼️ Pictures: Normal / Big / Bigger makes every picture in the games bigger (saved on this device).
   Started once from Arcade.tsx. */
import { store } from './core';

const PICS = '.u-pic, .mk-qpic, .fz-gpic, .lq-pic, .qr-pic, .sh-big-pic, .sh-med-pic, .th-pic';
const NOT = 'button, a, [role="button"], [role="radio"], [role="option"], [role="tab"], input, label, select, textarea, summary, .pz-ov';
export const PIC_SIZES: [number, string][] = [[1, 'Normal'], [1.35, 'Big'], [1.7, 'Bigger']];

export function applyPicSize(v = store.get<number>('picZoom', 1)) {
  try { document.documentElement.style.setProperty('--picz', String(v || 1)); document.documentElement.classList.toggle('ua-picz', (v || 1) > 1); } catch { /* ignore */ }
}

const CSS = `
:is(${PICS}):not(:is(${NOT}) *){cursor:zoom-in}
html.ua-picz .u-pic:not(.mk-qpic .u-pic){zoom:var(--picz,1)}
html.ua-picz :is(.fz-gpic,.lq-pic,.qr-pic,.sh-big-pic,.sh-med-pic,.th-pic){zoom:var(--picz,1)}
.pz-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(15,22,40,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);cursor:zoom-out;animation:pzIn .16s ease-out}
.pz-card{display:grid;place-items:center;width:min(78vmin,560px);aspect-ratio:1;border-radius:36px;background:#fffdf7;box-shadow:0 10px 0 rgba(20,30,60,.25),0 30px 60px rgba(0,0,0,.35);animation:pzPop .22s cubic-bezier(.2,1.5,.4,1)}
.pz-card img{width:82%;height:82%;object-fit:contain;image-rendering:auto}
.pz-card span{font-size:min(52vmin,380px);line-height:1}
.pz-tip{position:fixed;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:#fff;font-weight:800;font-size:1.05rem;text-shadow:0 2px 6px rgba(0,0,0,.5)}
@keyframes pzIn{from{opacity:0}}
@keyframes pzPop{from{transform:scale(.6)}}
@media (prefers-reduced-motion:reduce){.pz-ov,.pz-card{animation:none}}
`;

function bgUrl(el: Element | null): string {
  if (!el) return '';
  const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(el).backgroundImage || ''); return m ? (m[1] ?? '') : '';
}
function open(src: Element) {
  // the Hub's pictures are a span with a 3D/clay/drawing background image, an <img>, or a plain emoji
  const withBg = [src, ...Array.from(src.querySelectorAll('*'))].find(e => bgUrl(e));
  const img = (src.tagName === 'IMG' ? src : src.querySelector('img')) as HTMLImageElement | null;
  const url = (withBg && bgUrl(withBg)) || (img && (img.currentSrc || img.src)) || '';
  const ov = document.createElement('div'); ov.className = 'pz-ov'; ov.setAttribute('data-no3d', '1'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Big picture. Tap to go back.');
  const card = document.createElement('div'); card.className = 'pz-card';
  if (url) { const b = document.createElement('img'); b.src = url; b.alt = ''; card.appendChild(b); }
  else { const t = ((src as HTMLElement).dataset?.['uaPic'] || src.textContent || '').trim(); if (!t) return; const sp = document.createElement('span'); sp.textContent = t; card.appendChild(sp); }
  const tip = document.createElement('div'); tip.className = 'pz-tip'; tip.innerHTML = 'Tap to go back · <span lang="ja">タップでもどる</span>';
  ov.append(card, tip);
  const close = () => { ov.remove(); window.removeEventListener('keydown', esc, true); };
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); close(); } };
  ov.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  window.addEventListener('keydown', esc, true);
  document.body.appendChild(ov);
}

let started = false;
export function startPicZoom() {
  if (started || typeof document === 'undefined') return; started = true;
  const st = document.createElement('style'); st.id = 'ua-piczoom-css'; st.textContent = CSS; document.head.appendChild(st);
  applyPicSize();
  document.addEventListener('click', (e) => {
    const t = e.target as Element | null; if (!t || !t.closest) return;
    if (t.closest(NOT)) return; // a picture inside an answer button: the tap answers, as before
    const pic = t.closest(PICS); if (!pic) return;
    if (pic.closest('.u-swatch')) return;
    // a picture inside something tappable (a card that flips, a tile that answers) keeps doing that job
    for (let el: Element | null = pic.parentElement, i = 0; el && el !== document.body && i < 8; el = el.parentElement, i++) {
      if (el.hasAttribute('tabindex') || el.hasAttribute('onclick') || getComputedStyle(el).cursor === 'pointer') return;
    }
    open(pic);
  });
}
