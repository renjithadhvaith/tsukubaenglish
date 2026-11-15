// @ts-nocheck -- checked by Learning Hub tests; DOM helper, skip strict type rules for this file
/* ✨ Juice Pack: game feel for EVERY game without touching each game.
   Games already call sfx.good() / sfx.bad() / sfx.win(). We listen to those calls:
   - right: the button or tile you just tapped pops, and little stars fly out
   - wrong: it shakes with a soft red glow
   - 3, 5, 10, 15, 20 right in a row: a "🔥 5 in a row!" banner
   - results screen: the title drops in, the stars land one by one, the score counts up
   Started once by startJuice() (from games/sentences.tsx, next to startAppMode()).
   Uses the browser's own animation engine (Web Animations), so nothing extra is downloaded.
   Off with the 🎛️ Knobs "✨ Effects" switch; smaller with "reduce motion" or on low-end tablets. */
import { sfx } from './sfx';
import { store } from './core';
import { setRateScale } from './speech';

let started = false;
let lastEl: HTMLElement | null = null; let lastT = 0; let lastXY: [number, number] = [0, 0];
let streak = 0;
const STREAK_AT = [3, 5, 10, 15, 20, 30];
const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const low = () => { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };
export const juiceOn = () => store.get<boolean>('juiceOn', true);
/** in a game? (unit game page, daily challenge, Fun Zone game) */
const inGame = (el: Element | null) => !!el && document.documentElement.classList.contains('ua-play') && !!el.closest('.u-stage, .fz-zone, .u-main');

const CSS = `
#ua-juice{position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden}
#ua-juice .ua-spark{position:absolute;left:0;top:0;font-size:18px;line-height:1;will-change:transform,opacity}
#ua-juice .ua-tsupeek{position:absolute;right:max(8px,env(safe-area-inset-right));bottom:22%;height:auto;filter:drop-shadow(0 10px 12px rgba(20,30,90,.28));will-change:transform,opacity}
#ua-juice .ua-streak{position:absolute;left:50%;top:70px;transform:translateX(-50%);padding:8px 18px;border-radius:999px;font:800 clamp(18px,3.4vw,30px)/1.2 Nunito,Fredoka,system-ui,sans-serif;color:#3a1d00;background:linear-gradient(180deg,#fff3a6,#ffc93c);box-shadow:0 6px 0 #c98a00,0 10px 22px rgba(0,0,0,.18);white-space:nowrap}
html.ua-juice .u-results.ua-j h2{animation:ua-j-drop .55s cubic-bezier(.2,1.4,.4,1) both}
html.ua-juice .u-results.ua-j .u-stars span{display:inline-block;animation:ua-j-star .5s cubic-bezier(.2,1.7,.4,1) both}
html.ua-juice .u-results.ua-j .u-stars span:nth-child(1){animation-delay:.3s}
html.ua-juice .u-results.ua-j .u-stars span:nth-child(2){animation-delay:.6s}
html.ua-juice .u-results.ua-j .u-stars span:nth-child(3){animation-delay:.9s}
html.ua-juice .u-results.ua-j .u-stars span.on{text-shadow:0 0 14px rgba(255,200,40,.85)}
html.ua-juice .u-results.ua-j .u-score{animation:ua-j-fade .4s 1.1s both}
@keyframes ua-j-drop{0%{transform:translateY(-40px) scale(.7);opacity:0}100%{transform:none;opacity:1}}
@keyframes ua-j-star{0%{transform:scale(0) rotate(-120deg);opacity:0}100%{transform:none;opacity:1}}
@keyframes ua-j-fade{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){html.ua-juice .u-results.ua-j *{animation:none!important}}
`;
let layer: HTMLElement | null = null;
function getLayer(): HTMLElement {
  if (layer && document.body.contains(layer)) return layer;
  layer = document.createElement('div'); layer.id = 'ua-juice'; layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer); return layer;
}
function fresh(): HTMLElement | null {
  if (!lastEl || !lastEl.isConnected || Date.now() - lastT > 1600) return null;
  return lastEl;
}
/** pop or shake the element; composite "add" keeps the game's own transform (moving tiles etc.) */
function animateEl(el: HTMLElement, frames: Keyframe[], dur: number) {
  try {
    const r = el.getBoundingClientRect();
    if (r.width * r.height > window.innerWidth * window.innerHeight * 0.35) return; /* not the whole game area */
    if (el.tagName === 'CANVAS' || el.closest('canvas')) return;
    const hasT = getComputedStyle(el).transform !== 'none';
    el.animate(frames, { duration: dur, easing: 'ease-out', composite: hasT ? 'add' : 'replace' });
  } catch { /* old browser: no effect */ }
}
function centre(el: HTMLElement | null): [number, number] {
  if (el) { const r = el.getBoundingClientRect(); if (r.width) return [r.left + r.width / 2, r.top + r.height / 2]; }
  return lastXY;
}
const SPARKS = ['⭐', '✨', '💫', '🌟'];
const COLORS = ['#ff5c8a', '#ffd400', '#3fc1ff', '#5ad15a', '#a77bff'];
function sparkle(x: number, y: number) {
  if (reduced()) return;
  const L = getLayer(); const n = low() ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'ua-spark';
    const dot = i % 3 === 2; s.textContent = dot ? '●' : SPARKS[i % SPARKS.length];
    if (dot) { s.style.color = COLORS[i % COLORS.length]; s.style.fontSize = '12px'; }
    L.appendChild(s);
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5; const d = 40 + Math.random() * 50;
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 20;
    const an = s.animate([
      { transform: `translate(${x - 9}px, ${y - 9}px) scale(.4)`, opacity: 1 },
      { transform: `translate(${x - 9 + dx}px, ${y - 9 + dy}px) scale(1.1)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${x - 9 + dx * 1.15}px, ${y - 9 + dy + 26}px) scale(.6)`, opacity: 0 },
    ], { duration: 700 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)' });
    an.onfinish = () => s.remove(); setTimeout(() => s.remove(), 1200);
  }
}
function banner(text: string) {
  const L = getLayer(); const b = document.createElement('div'); b.className = 'ua-streak'; b.textContent = text; L.appendChild(b);
  const an = b.animate(reduced()
    ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
    : [{ transform: 'translate(-50%,-60px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.08)', opacity: 1, offset: 0.18 },
       { transform: 'translate(-50%,0) scale(1)', opacity: 1, offset: 0.3 }, { transform: 'translate(-50%,0) scale(1)', opacity: 1, offset: 0.8 },
       { transform: 'translate(-50%,-30px) scale(.9)', opacity: 0 }], { duration: 1500, easing: 'ease-out' });
  an.onfinish = () => b.remove(); setTimeout(() => b.remove(), 2000);
}
/* 🐻 Tsunagi cheers (Nov 2026): success only, never after a mistake. 3 in a row → thumbs up, 5 → pom-poms (a little bigger),
   10 → confetti. Her own approved poses (public/tsunagi/poses), recoloured for the town skin like everywhere else.
   At most once every 8 s, no voice (so she never talks over pronunciation), off with 🙈 Hide Tsunagi and ✨ Effects. */
const PEEK: Record<number, [string, number]> = { 3: ['017-thumbs-up', 104], 5: ['034-pom-poms', 124], 10: ['083-confetti-cheer', 150] };
let peekAt = 0;
function tsunagiPeek(n: number) {
  const p = PEEK[n]; if (!p) return;
  const now = Date.now(); if (now - peekAt < 8000) return; peekAt = now;
  if (store.get<boolean>('tsu.off', false)) return;
  const src = '/tsunagi/poses/' + p[0] + '.webp';
  void import('../components/tsunagi').then(m => (m.tsuColor() ? m.tintedSrc(src, m.tsuColor()) : src)).catch(() => src).then(url => {
    const img = new Image(); img.decoding = 'async'; img.alt = ''; img.className = 'ua-tsupeek'; img.width = p[1];
    let shown = false;
    const show = () => {
      if (shown) return; shown = true;
      if (Date.now() - now > 900) return; /* too late: the moment has passed */
      const L = getLayer(); L.appendChild(img);
      const rm = reduced();
      const hop = n >= 5 ? -14 : -6;
      const an = img.animate(rm
        ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }]
        : [{ transform: 'translateX(120%)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1, offset: 0.16 },
           { transform: 'translate(0,' + hop + 'px)', offset: 0.26 }, { transform: 'translateX(0)', offset: 0.36 },
           { transform: 'translateX(0)', opacity: 1, offset: 0.82 }, { transform: 'translateX(120%)', opacity: 0 }],
        { duration: n >= 10 ? 1700 : 1400, easing: 'cubic-bezier(.22,1,.36,1)' });
      an.onfinish = () => img.remove(); setTimeout(() => img.remove(), 2200);
      setTimeout(() => { try { sfx.mascot(); } catch { /* ignore */ } }, 180);
    };
    img.onload = show; img.src = url as string;
    if (img.complete) show();
  });
}
function onGood() {
  if (!juiceOn()) return;
  const el = fresh();
  streak++;
  if (el && inGame(el)) {
    animateEl(el, reduced() ? [{ filter: 'brightness(1)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: 0.35 }, { transform: 'scale(.97)', offset: 0.7 }, { transform: 'scale(1)' }], 380);
    const [x, y] = centre(el); sparkle(x, y);
  }
  if (STREAK_AT.includes(streak)) { banner('🔥 ' + streak + ' in a row!'); try { origCoin && origCoin(); } catch { /* ignore */ } }
  if (el && inGame(el)) tsunagiPeek(streak);
}
function onBad() {
  streak = 0;
  if (!juiceOn()) return;
  const el = fresh(); if (!el || !inGame(el)) return;
  animateEl(el, reduced() ? [{ opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }]
    : [{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], 420);
  try { el.animate([{ boxShadow: '0 0 0 0 rgba(229,57,53,0)' }, { boxShadow: '0 0 0 6px rgba(229,57,53,.45)' }, { boxShadow: '0 0 0 0 rgba(229,57,53,0)' }], { duration: 520 }); } catch { /* ignore */ }
}
/** results screen: stars one by one (with a pop sound each), then the score counts up */
function onWin() {
  if (!juiceOn()) return;
  setTimeout(() => {
    const r = document.querySelector('.u-results:not(.ua-j)') as HTMLElement | null; if (!r) return;
    r.classList.add('ua-j'); streak = 0;
    if (reduced()) return;
    const on = r.querySelectorAll('.u-stars span.on').length;
    for (let i = 0; i < on; i++) setTimeout(() => { try { origPop && origPop(); } catch { /* ignore */ } }, 380 + i * 300);
    const sc = r.querySelector('.u-score') as HTMLElement | null; const m = sc && /^(\d+)\s*\/\s*(\d+)$/.exec((sc.textContent || '').trim());
    if (sc && m) {
      const to = +m[1], tot = m[2]; const t0 = performance.now() + 1100;
      const step = (now: number) => { if (!sc.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / 650)); sc.textContent = Math.round(to * k) + ' / ' + tot; if (k < 1) requestAnimationFrame(step); };
      sc.textContent = '0 / ' + tot; requestAnimationFrame(step);
    }
  }, 30);
}

let origCoin: (() => void) | null = null; let origPop: (() => void) | null = null;
/** apply the saved knobs (voice speed etc.) and switch the juice on */
export function applyKnobs() {
  try { setRateScale(store.get<number>('voiceRate', 1)); } catch { /* ignore */ }
  try { document.documentElement.classList.toggle('ua-juice', juiceOn()); } catch { /* ignore */ }
}
export function startJuice() {
  if (started || typeof window === 'undefined') return; started = true;
  applyKnobs();
  const st = document.createElement('style'); st.id = 'ua-juice-css'; st.textContent = CSS; document.head.appendChild(st);
  window.addEventListener('pointerdown', e => {
    const t = e.target as Element | null; if (!t || !t.closest) return;
    const el = (t.closest('button, [role="button"], a, label, li, .u-card, [class*="tile"], [class*="card"], [class*="opt"]') || t) as HTMLElement;
    lastEl = el; lastT = Date.now(); lastXY = [e.clientX, e.clientY];
  }, true);
  window.addEventListener('keydown', () => { const a = document.activeElement as HTMLElement | null; if (a && a !== document.body) { lastEl = a; lastT = Date.now(); } }, true);
  window.addEventListener('hashchange', () => { streak = 0; });
  const s = sfx as any; origCoin = s.coin; origPop = s.pop;
  const wrap = (k: string, f: () => void) => { const o = s[k]; if (typeof o !== 'function') return; s[k] = function (...a: unknown[]) { const r = o.apply(this, a); try { f(); } catch { /* never break a game */ } return r; }; };
  wrap('good', onGood); wrap('bad', onBad); wrap('win', onWin);
}
/* for tests */
export const __juice = { streak: () => streak };
