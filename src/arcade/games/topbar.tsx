// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Screen mode: ONE button cycles 📱 Tablet → 💻 Laptop → 📺 TV → 📱 …
   We reuse Lovable's own mode button (no new elements in its header, so nothing is wiped on page load):
   a click listener decides the next step, and CSS swaps the icon to 💻 in laptop mode.
   Also: LangToggle (あ / A) for Japanese help on/off. */
import { useEffect, useState } from 'react';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useStudentPreview } from '../lib/view';
import { fullText } from './drawmode';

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
    + '.ua-brand{display:inline-flex;flex-direction:column;align-items:flex-start;line-height:1.05;text-align:left;max-width:100%}.ua-bname{white-space:nowrap}.ua-btag{font-family:var(--u-body);font-weight:700;font-size:.68rem;opacity:.85;letter-spacing:.2px;white-space:nowrap;margin-top:.12rem}'
    + '.ua-howto-body ol{margin:.4rem 0 .4rem 1.6rem;padding:0;list-style:decimal;font-weight:600}.ua-howto-body li{margin:.3rem 0;padding-left:.2rem}.ua-howto-body li::marker{font-weight:800}.ua-howto-body p{margin:.4rem 0}.ua-problem{margin-top:.7rem;padding:.6rem .8rem;border:3px dashed #E03131;border-radius:12px}.ua-problem pre{white-space:pre-wrap;font-size:.8rem;max-height:9rem;overflow:auto;margin:.3rem 0}'
    + '.ua-detinfo summary{cursor:pointer}.ua-detinfo ul{margin:.4rem 0 .4rem 1.4rem;padding:0;list-style:disc;font-weight:600}.ua-detinfo li{margin:.3rem 0}.ua-detinfo p{margin:.4rem 0}'
    + '@media (max-width:899px){.ua-btag{display:none}}@media (max-width:519px){.ua-bwho{display:none}.ua-brand{font-size:1.2rem!important}}'
    + 'html.ua-laptop .u-tools button[title="My Tablet mode"]{font-size:0!important;position:relative}'
    + 'html.ua-laptop .u-tools button[title="My Tablet mode"]::after{content:"💻";position:absolute;inset:0;display:grid;place-items:center;font-size:1.25rem;line-height:1;font-family:var(--u-emoji)}'
    + 'html.ua-laptop{font-size:112.5%}html.ua-laptop .mm{max-width:1000px}'
    + '.ua-langbar{display:flex;justify-content:flex-end;margin:0 0 .4rem}'
    + 'html:not(.ua-teacher) [data-ua-stats]{display:none!important}'
    + '.u-wod.u-card{background:var(--u-card)!important;border:3px solid var(--u-line)!important;border-radius:20px!important;box-shadow:0 6px 0 var(--u-shade)!important;padding:1rem 1.1rem!important;justify-content:center;color:var(--u-ink)!important;cursor:pointer;transition:transform .12s}.u-wod.u-card:hover{transform:translateY(-2px)}.u-wod.u-card:active{transform:translateY(2px);box-shadow:0 3px 0 var(--u-shade)!important}.u-wod .ua-wodtitle{font-family:var(--u-display);font-weight:700;font-size:1.45rem;color:var(--u-ink);line-height:1.1}'
    + '.u-today>*{min-width:0}.u-wod{min-width:0;max-width:100%;overflow:hidden}.u-wod .u-pic.ua-wod-ja{font-family:var(--u-body)!important;font-weight:800;font-size:clamp(1.15rem,5vw,1.8rem)!important;white-space:normal!important;overflow-wrap:anywhere;word-break:normal;line-break:strict;max-width:100%;line-height:1.3;text-align:center}'
    + 'html.ua-tv .u-wod .u-pic.ua-wod-ja{font-size:2.2rem!important}'
    + '.ua-pw{width:8rem;font:inherit;font-size:1.1rem;letter-spacing:.15em;text-align:center;border:3px solid var(--u-line);border-radius:10px;padding:.25rem .4rem;background:var(--u-card);color:var(--u-ink)}.ua-pwshow{letter-spacing:.12em;font-size:1.4em}'
    + '.ua-active{margin-top:.8rem;padding:.6rem .8rem;border:3px dashed var(--u-line);border-radius:14px}.ua-activerow{margin-top:.4rem;justify-content:space-between}.ua-kill{background:#FFE3E3!important;color:#8A1C1C!important}'
    + '.u-wod{min-width:0;overflow:hidden}.u-wod .u-pic.u-txt{font-size:clamp(1rem,3.2vw,1.6rem)!important;white-space:normal;overflow-wrap:anywhere;max-width:100%;line-height:1.25}.u-wod b{overflow-wrap:anywhere}';
  /* v30 speed: only new parts of the page are checked, and our effects layers (sparkles, game bar) are ignored */
  let pend = 0; const fresh = new Set<Element>();
  new MutationObserver(ms => {
    for (const m of ms) { const t = m.target as Element; if (!m.addedNodes.length || !t.closest || t.closest('#ua-juice, #ua-playbar, #ua-install')) continue; fresh.add(t); }
    if (pend || !fresh.size) return; pend = 1;
    setTimeout(() => { pend = 0; const ns = Array.from(fresh); fresh.clear(); ns.forEach(n => { if (n.isConnected) markStats(n); }); }, 120);
  }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  document.head.appendChild(st);
  /* Newer emoji (🪙 🪑 🪢 …) are missing on Windows 10, which shows ☒ boxes. Load Google's Noto Color Emoji
     as a fallback: iPhone/Mac keep Apple emoji, Windows keeps Segoe for the emoji it has, and only the
     missing ones come from Noto (Google sends just the small pieces that are needed). */
  /* Remember the last error (shown on the Teacher page), and reload once if the site was just
     published and this tab still runs the old version (its old code files are gone). */
  const keep = (msg, where) => { try { store.set('lastProblem', { msg: String(msg || 'Unknown error').slice(0, 400), where: String(where || '').slice(0, 600), hash: location.hash || '#/', t: Date.now() }); } catch { /* ignore */ } };
  const stale = (m) => /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk .* failed/i.test(String(m || ''));
  const reloadOnce = () => { try { const t = +(sessionStorage.getItem('ua.reloaded') || 0); if (Date.now() - t > 60000) { sessionStorage.setItem('ua.reloaded', String(Date.now())); location.reload(); } } catch { /* ignore */ } };
  window.addEventListener('error', e => { keep(e.message, (e.error && e.error.stack) || (e.filename + ':' + e.lineno)); if (stale(e.message)) reloadOnce(); });
  window.addEventListener('unhandledrejection', e => { const r = e.reason; const m = (r && r.message) || r; if (stale(m)) { keep(m, 'old version after publishing; reloaded'); reloadOnce(); } });
  const ce = console.error.bind(console);
  console.error = (...a) => { try { const er = a.find(x => x instanceof Error); if (er) { keep(er.message, (er.stack || '').split('\n').slice(0, 4).join('\n')); if (stale(er.message)) reloadOnce(); } } catch { /* ignore */ } ce(...a); };
  if (!document.getElementById('ua-emoji-font')) {
    const ln = document.createElement('link'); ln.id = 'ua-emoji-font'; ln.rel = 'stylesheet';
    ln.href = 'https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap'; document.head.appendChild(ln);
    const ef = document.createElement('style'); ef.id = 'ua-emoji-vars';
    ef.textContent = ':root:root{--u-emoji:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;'
      + '--u-body:Nunito,"Hiragino Maru Gothic ProN","Yu Gothic",Meiryo,system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;'
      /* 14 Nov 2026: system-ui BEFORE the emoji fonts. While Fredoka is still loading (or blocked), a device without
         Trebuchet took the SPACE from the emoji font, whose space is very wide: "Pick   your   grade" on the iPad. */
      + '--u-display:Fredoka,"Trebuchet MS","Hiragino Maru Gothic ProN","Yu Gothic",Meiryo,system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}';
    document.head.appendChild(ef);
  }
})();

/** hide the footer Statistics button unless a teacher is signed in (CSS below) */
function markStats(root: ParentNode = document) { try { const bs: Element[] = Array.from(root.querySelectorAll('button')); if ((root as Element).tagName === 'BUTTON') bs.push(root as Element); bs.forEach(b => { if (/📈\s*Statistics/.test(fullText(b)) && !b.closest('.st-card')) b.setAttribute('data-ua-stats', '1'); }); } catch { /* ignore */ } }
/** あ / A button: Japanese help on, or English only. */
export function LangToggle() {
  const L = useLocks(); const pv = useStudentPreview();
  useEffect(() => { const r = root(); if (r) r.classList.toggle('ua-teacher', !!L.teacher && !pv); markStats(); }, [L.teacher, pv]);
  const [en, setEn] = useState(() => store.get<string>('lang', 'both') === 'en');
  useEffect(() => { applyLang(); }, [en]);
  return <button className="u-btn ua-lang" aria-pressed={!en} title={en ? 'English only' : '日本語の説明 ON'} onClick={() => { const n = !en; store.set('lang', n ? 'en' : 'both'); setEn(n); applyLang(); }}>{en ? 'A English only' : 'あ 日本語 ON'}</button>;
}
export const SCREEN_HELP = 'Screen button (top right): 📱 tablet → 💻 laptop → 📺 TV';
