// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Extra buttons in the top bar (added without touching Lovable's header):
   💻 Laptop mode (sits between 📱 tablet and 📺 TV) and あ / A (Japanese help ON / English only). */
import { store } from '../lib/core';

const root = () => document.documentElement;
function applyLang() { root().classList.toggle('ua-en-only', store.get<string>('lang', 'both') === 'en'); }
function applyLaptop(on: boolean) { root().classList.toggle('ua-laptop', on); store.set('laptop', on); }
function modeBtn(tools: Element): HTMLButtonElement | null { return Array.from(tools.querySelectorAll('button')).find(b => !b.classList.contains('ua-tb') && /TV mode|tablet mode/i.test(b.getAttribute('aria-label') || '')) as any || null; }
function mk(tools: Element) {
  if (tools.querySelector('.ua-tb')) return;
  const lap = document.createElement('button'); lap.className = 'u-icon ua-tb ua-tb-lap'; lap.type = 'button'; lap.textContent = '💻';
  const lang = document.createElement('button'); lang.className = 'u-icon ua-tb ua-tb-lang'; lang.type = 'button';
  const sync = () => {
    const on = root().classList.contains('ua-laptop'); lap.classList.toggle('on', on); lap.setAttribute('aria-pressed', String(on)); lap.title = on ? 'Laptop mode (on)' : 'Laptop mode'; lap.setAttribute('aria-label', on ? 'Laptop mode is on. Tap to turn off' : 'Laptop mode');
    const en = store.get<string>('lang', 'both') === 'en'; lang.textContent = en ? 'A' : 'あ'; lang.classList.toggle('on', !en); lang.title = en ? 'English only (tap for Japanese help)' : '日本語の説明 ON (tap for English only)'; lang.setAttribute('aria-label', lang.title);
  };
  lap.onclick = () => { const on = !root().classList.contains('ua-laptop'); if (on && root().classList.contains('ua-tv')) { const mb = modeBtn(tools); if (mb) mb.click(); } applyLaptop(on); sync(); };
  lang.onclick = () => { store.set('lang', store.get<string>('lang', 'both') === 'en' ? 'both' : 'en'); applyLang(); sync(); };
  tools.insertBefore(lang, tools.firstChild); tools.insertBefore(lap, tools.firstChild); sync();
}
(function start() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  applyLang(); if (store.get<boolean>('laptop', false)) applyLaptop(true);
  const st = document.createElement('style');
  st.textContent = 'html.ua-en-only [lang="ja"]{display:none!important}'
    + 'html.ua-laptop{font-size:112.5%}html.ua-laptop .fz-board{width:min(70vh,44rem)}html.ua-laptop .mm{max-width:1000px}html.ua-laptop .mm-views{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}';
  document.head.appendChild(st);
  const check = () => {
    const t = document.querySelector('.u-tools'); if (t) mk(t);
    if (root().classList.contains('ua-tv') && root().classList.contains('ua-laptop')) { applyLaptop(false); const b = document.querySelector('.ua-tb-lap'); if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } }
  };
  let pend = 0; const kick = () => { if (pend) return; pend = 1; setTimeout(() => { pend = 0; check(); }, 50); };
  new MutationObserver(kick).observe(document.body || document.documentElement, { childList: true, subtree: true });
  new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  check();
})();
export {};
