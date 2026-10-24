// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Screen mode: ONE button cycles 📱 Tablet → 💻 Laptop → 📺 TV → 📱 …
   We reuse Lovable's own mode button (no new elements in its header, so nothing is wiped on page load):
   a click listener decides the next step, and CSS swaps the icon to 💻 in laptop mode.
   Also: LangToggle (あ / A) for Japanese help on/off. */
import { useEffect, useState } from 'react';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useStudentPreview } from '../lib/view';

const root = () => (typeof document !== 'undefined' ? document.documentElement : null);
const isModeBtn = (el: any) => !!el && el.matches && el.matches('.u-tools button') && /TV mode|tablet mode/i.test(el.getAttribute('aria-label') || '');
function setLaptop(on: boolean) { const r = root(); if (!r) return; r.classList.toggle('ua-laptop', on); store.set('laptop', on); }
function applyLang() { const r = root(); if (r) r.classList.toggle('ua-en-only', store.get<string>('lang', 'both') === 'en'); }
(function start() {
  if (typeof document === 'undefined') return;
  applyLang(); if (store.get<boolean>('laptop', false)) setLaptop(true);
  window.addEventListener('click', e => {
    const b = (e.target as any)?.closest?.('button'); if (!isModeBtn(b)) return;
    const r = root(); const tv = r.classList.contains('ua-tv'); const lap = r.classList.contains('ua-laptop');
    if (!tv && !lap) { e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation(); setLaptop(true); return; } // 📱 → 💻 (stay in tablet layout)
    if (!tv && lap) { setLaptop(false); return; } // 💻 → 📺 (Lovable switches to TV)
    // 📺 → 📱 : Lovable switches back to tablet
  }, true);
  const st = document.createElement('style');
  st.textContent = 'html.ua-en-only [lang="ja"]{display:none!important}'
    + 'html.ua-laptop .u-tools button[title="My Tablet mode"]{font-size:0!important}'
    + 'html.ua-laptop .u-tools button[title="My Tablet mode"]::after{content:"💻";font-size:1.5rem;line-height:1}'
    + 'html.ua-laptop{font-size:112.5%}html.ua-laptop .mm{max-width:1000px}'
    + '.ua-langbar{display:flex;justify-content:flex-end;margin:0 0 .4rem}'
    + 'html:not(.ua-teacher) [data-ua-stats]{display:none!important}'
    + '.u-wod{min-width:0;overflow:hidden}.u-wod .u-pic.u-txt{font-size:clamp(1rem,3.2vw,1.6rem)!important;white-space:normal;overflow-wrap:anywhere;max-width:100%;line-height:1.25}.u-wod b{overflow-wrap:anywhere}';
  let pend = 0; new MutationObserver(() => { if (pend) return; pend = 1; setTimeout(() => { pend = 0; markStats(); }, 80); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  document.head.appendChild(st);
})();

/** hide the footer Statistics button unless a teacher is signed in (CSS below) */
function markStats() { try { document.querySelectorAll('button').forEach(b => { if (/📈\s*Statistics/.test(b.textContent || '') && !b.closest('.st-card')) b.setAttribute('data-ua-stats', '1'); }); } catch { /* ignore */ } }
/** あ / A button: Japanese help on, or English only. */
export function LangToggle() {
  const L = useLocks(); const pv = useStudentPreview();
  useEffect(() => { const r = root(); if (r) r.classList.toggle('ua-teacher', !!L.teacher && !pv); markStats(); }, [L.teacher, pv]);
  const [en, setEn] = useState(() => store.get<string>('lang', 'both') === 'en');
  useEffect(() => { applyLang(); }, [en]);
  return <button className="u-btn ua-lang" aria-pressed={!en} title={en ? 'English only' : '日本語の説明 ON'} onClick={() => { const n = !en; store.set('lang', n ? 'en' : 'both'); setEn(n); applyLang(); }}>{en ? 'A English only' : 'あ 日本語 ON'}</button>;
}
export const SCREEN_HELP = 'Screen button (top right): 📱 tablet → 💻 laptop → 📺 TV';
