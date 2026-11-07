// @ts-nocheck -- checked by Learning Hub tests; injects one <style> and sets a class on <html>
/* 🎨 Look: "clay" (default from 2026-11-07) = Bubbly + soft clay depth, springy presses and the 3D Mount Tsukuba
   greeting (lib/clay.ts, components/tsukubastage.tsx). Old devices that chose a look keep their choice.
   "bubbly" (default 2026-10-28 → 11-06) = big rounded cards with soft colour gradients, soft shadows,
   a rounded font for English (Fredoka / Nunito) AND Japanese (M PLUS Rounded 1c), bigger 3D icons.
   "classic" = the old ink-outline look. Saved per device (store "look"), or ?look=classic|bubbly once. */
import { store } from './core';
/* 🧸 clay tokens + skin (only active with html.ua-clay). Imported by name and injected in start() below:
   package.json has "sideEffects": false, so a bare `import './clay'` is dropped from the production build. */
import { CLAY_CSS } from './clay';
export type Look = 'clay' | 'bubbly' | 'classic';
let look: Look = 'clay';
export const getLook = () => look;
export function setLook(v: Look) { look = v; store.set('look', v); apply(); }
function apply() {
  try {
    const r = document.documentElement;
    r.classList.toggle('ua-bubbly', look === 'bubbly' || look === 'clay'); /* clay is built on bubbly */
    r.classList.toggle('ua-clay', look === 'clay');
    window.dispatchEvent(new Event('ua-look'));
  } catch { /* ignore */ }
}
const CSS = `
html.ua-bubbly{ --u-display:Fredoka,"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Trebuchet MS",sans-serif; --u-body:Nunito,"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Yu Gothic",Meiryo,system-ui,sans-serif; }
html.ua-bubbly .u-tiles{ gap:1.3rem; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); }
html.ua-bubbly .u-games{ gap:1.3rem; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); }
html.ua-bubbly .u-tile, html.ua-bubbly .u-game{
  --k:var(--c, #3FA7FF);
  border:2px solid rgba(255,255,255,.75)!important; border-radius:28px!important;
  background:var(--u-card)!important;
  background:linear-gradient(145deg, color-mix(in srgb, var(--k) 42%, var(--u-card)) 0%, color-mix(in srgb, var(--k) 14%, var(--u-card)) 60%, var(--u-card) 100%)!important;
  box-shadow:0 10px 24px rgba(22,32,63,.14), 0 2px 0 rgba(22,32,63,.08), inset 0 1px 0 rgba(255,255,255,.6)!important;
  transition:transform .15s ease, box-shadow .15s ease; }
html.ua-bubbly .u-tile{ min-height:11rem; padding:1.1rem 1.15rem; }
html.ua-bubbly .u-game{ padding:1.1rem 1.15rem; grid-template-columns:5rem 1fr; }
html.ua-bubbly .u-tile:hover, html.ua-bubbly .u-game:hover{ transform:translateY(-3px); box-shadow:0 16px 30px rgba(22,32,63,.18)!important; }
html.ua-bubbly .u-tile:active, html.ua-bubbly .u-game:active{ transform:translateY(1px) scale(.99); box-shadow:0 6px 14px rgba(22,32,63,.14)!important; }
/* a different soft colour for each card, like a sticker book */
html.ua-bubbly .u-games > .u-game:nth-child(6n+1){ --k:#FF8FB1; } html.ua-bubbly .u-games > .u-game:nth-child(6n+2){ --k:#FFB86B; }
html.ua-bubbly .u-games > .u-game:nth-child(6n+3){ --k:#7ADBA8; } html.ua-bubbly .u-games > .u-game:nth-child(6n+4){ --k:#6EC1FF; }
html.ua-bubbly .u-games > .u-game:nth-child(6n+5){ --k:#B79CFF; } html.ua-bubbly .u-games > .u-game:nth-child(6n){ --k:#FFD95C; }
html.ua-bubbly .u-ge{ width:5rem!important; height:5rem!important; font-size:3rem; border:0!important; border-radius:22px!important;
  background-color:rgba(255,255,255,.7)!important; box-shadow:inset 0 -3px 0 rgba(22,32,63,.08), 0 4px 10px rgba(22,32,63,.10); }
html.ua-bubbly .u-ge.ua-drawn{ display:grid!important; background-size:78% auto!important; background-position:center!important; text-indent:200%; }
html.ua-bubbly .u-t-emoji{ font-size:3rem; right:.8rem; top:.6rem; }
html.ua-bubbly .u-t-emoji.ua-drawn{ width:4rem!important; height:4rem!important; }
html.ua-bubbly .u-badge{ border:0!important; box-shadow:0 3px 8px rgba(22,32,63,.15); background:linear-gradient(145deg,#fff, color-mix(in srgb, var(--k, var(--c)) 55%, #fff))!important; }
html.ua-bubbly .u-t-title{ font-size:1.45rem; } html.ua-bubbly .u-game h3{ font-size:1.45rem; }
html.ua-bubbly .u-game p, html.ua-bubbly .u-t-sub{ color:color-mix(in srgb, var(--u-ink) 70%, transparent); }
html.ua-bubbly .u-new{ border-radius:999px!important; }
html.ua-bubbly .u-new{ border:0!important; box-shadow:0 4px 10px rgba(229,56,75,.35)!important; }
html.ua-bubbly .u-game .u-pill{ border:0!important; background:rgba(255,255,255,.75)!important; box-shadow:0 2px 6px rgba(22,32,63,.10); }
html.ua-bubbly .u-tiles > .u-tile:nth-child(6n+2){ --k:color-mix(in srgb, var(--c) 60%, #FF8FB1); } html.ua-bubbly .u-tiles > .u-tile:nth-child(6n+3){ --k:color-mix(in srgb, var(--c) 60%, #6EC1FF); }
html.ua-bubbly .u-tiles > .u-tile:nth-child(6n+4){ --k:color-mix(in srgb, var(--c) 60%, #7ADBA8); } html.ua-bubbly .u-tiles > .u-tile:nth-child(6n+5){ --k:color-mix(in srgb, var(--c) 60%, #B79CFF); }
html.ua-bubbly .u-tiles > .u-tile:nth-child(6n){ --k:color-mix(in srgb, var(--c) 60%, #FFB86B); }
html.ua-bubbly .u-pv{ border:0!important; border-radius:999px!important; box-shadow:0 3px 10px rgba(22,32,63,.10); padding:.2rem .8rem .2rem .4rem; }
html.ua-bubbly .u-tab{ border-radius:18px 18px 0 0!important; }
html.ua-bubbly .st-card{ border-radius:24px!important; }
@media (prefers-reduced-motion:reduce){ html.ua-bubbly .u-tile, html.ua-bubbly .u-game{ transition:none; } }
`;
(function start() {
  if (typeof document === 'undefined') return;
  try { const q = new URLSearchParams(window.location.search).get('look'); if (q === 'classic' || q === 'bubbly' || q === 'clay') store.set('look', q); } catch { /* ignore */ }
  look = store.get<Look>('look', 'clay'); if (look !== 'bubbly' && look !== 'classic') look = 'clay';
  const ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = 'https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;700;800&display=swap'; document.head.appendChild(ln);
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  /* same id as clay.ts uses, so the clay skin is never added twice */
  if (!document.getElementById('ua-clay-css')) { const cs = document.createElement('style'); cs.id = 'ua-clay-css'; cs.textContent = CLAY_CSS; document.head.appendChild(cs); }
  apply();
})();
