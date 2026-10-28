// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Picture style: emoji or hand-inked drawings (data/drawings.ts).
   Works without touching Lovable's files: it watches the page and swaps any picture
   whose emoji has a drawing. React keeps the emoji text; we only hide it and paint the drawing. */
import { useState } from 'react';
import { store } from '../lib/core';
import { DRAWINGS, drawingFor, DRAWING_COUNT } from '../data/drawings';
import { jhsDrawing, JHS_NEW_COUNT } from '../data/drawings-jhs';
import { f3dFor, F3D_COUNT } from '../data/fluent3d';
import { getLook, setLook, type Look } from '../lib/look';
import { DATA, unitContent } from '../lib/core';

/* text pictures (JHS Japanese meanings, elementary MON / 1 …): drawing shown above the text */
let textMap: Record<string, string> | null = null;
export let TEXT_DRAWN = 0;
function buildTextMap() {
  const m: Record<string, string> = {}; const es: Record<string, string> = {};
  const isEmo = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
  const items: any[] = [];
  try { DATA.forEach((G: any) => G.units.forEach((u: any) => { try { unitContent(G.id, u).sets.forEach((st: any) => st.items.forEach((it: any) => items.push({ ...it, g: G.grade }))); } catch { /* ignore */ } })); } catch { /* ignore */ }
  items.forEach(it => { if (it.g <= 6 && isEmo(it.p) && drawingFor(it.p)) es[it.w.toLowerCase()] = it.p; });
  items.forEach(it => { if (isEmo(it.p) || !it.p || it.p[0] === '#') return; if (m[it.p]) return; const d = jhsDrawing(it.w, es); if (d) m[it.p] = d; });
  TEXT_DRAWN = Object.keys(m).length; return m;
}
const textDrawing = (t: string) => { if (!textMap) textMap = buildTextMap(); return textMap[(t || '').trim()] || null; };

export type PicMode = 'draw' | 'emoji' | '3d';
const SEL = '.u-pic, .la-pic, .la-fl, .snd-twin-pic, .u-ge, .u-t-emoji'; // .u-ge / .u-t-emoji = game and unit card icons (3D mode only)
function readMode(): PicMode {
  try { const q = new URLSearchParams(window.location.search).get('pics'); if (q === 'emoji' || q === 'draw' || q === '3d') store.set('pics', q); } catch { /* ignore */ }
  return store.get<PicMode>('pics', '3d'); // 🧊 3D is the default from 2026-10-28
}
let mode: PicMode = 'draw';
const uriCache: Record<string, string> = {};
const uri = (svg: string) => (uriCache[svg] = uriCache[svg] || 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
function apply(el: HTMLElement) {
  const t = el.textContent || '';
  if (el.classList.contains('u-txt') || el.classList.contains('txt')) {
    const svg = mode !== 'emoji' ? textDrawing(t) : null; // text pictures: hand drawings in 3D mode too
    if (svg) { if (el.getAttribute('data-ua-pic') !== t) { el.classList.add('ua-drawn-txt'); el.style.setProperty('--ua-img', uri(svg)); el.setAttribute('data-ua-pic', t); } }
    else if (el.classList.contains('ua-drawn-txt')) { el.classList.remove('ua-drawn-txt'); el.style.removeProperty('--ua-img'); el.removeAttribute('data-ua-pic'); }
    return;
  }
  const icon = el.classList.contains('u-ge') || el.classList.contains('u-t-emoji');
  const f3 = mode === '3d' ? f3dFor(t) : null;
  if (icon && !f3) { if (el.classList.contains('ua-drawn')) { el.classList.remove('ua-drawn', 'ua-3d', 'ua-3d2'); el.style.backgroundImage = ''; el.removeAttribute('data-ua-pic'); } return; }
  if (f3) {
    const bg = f3.map(u => 'url("' + u + '")').join(',');
    if (el.getAttribute('data-ua-pic') !== t || !el.classList.contains('ua-3d')) { el.classList.add('ua-drawn', 'ua-3d'); el.classList.toggle('ua-3d2', f3.length > 1); el.style.backgroundImage = bg; el.setAttribute('data-ua-pic', t); }
    return;
  }
  if (el.classList.contains('ua-3d')) { el.classList.remove('ua-3d', 'ua-3d2'); el.removeAttribute('data-ua-pic'); }
  const svg = mode !== 'emoji' && !el.classList.contains('u-txt') ? drawingFor(t) : null; // 3D mode: a hand drawing when there is no 3D picture
  if (svg) { if (el.getAttribute('data-ua-pic') !== t || !el.classList.contains('ua-drawn')) { el.classList.add('ua-drawn'); el.style.backgroundImage = uri(svg); el.setAttribute('data-ua-pic', t); } }
  else if (el.classList.contains('ua-drawn')) { el.classList.remove('ua-drawn'); el.style.backgroundImage = ''; el.removeAttribute('data-ua-pic'); }
}
export function rescan() { try { document.querySelectorAll(SEL).forEach(x => apply(x as HTMLElement)); } catch { /* ignore */ } }
export function setPicMode(m: PicMode) { mode = m; store.set('pics', m); rescan(); }
export const getPicMode = () => mode;

(function start() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  mode = readMode();
  const st = document.createElement('style');
  st.textContent = '.ua-drawn{display:inline-block!important;width:1.2em;height:1em;background-position:center;background-size:contain;background-repeat:no-repeat;text-indent:200%;overflow:hidden;white-space:nowrap;vertical-align:middle;line-height:1}'
    + '.ua-3d{width:1.15em;height:1.15em;filter:drop-shadow(0 .05em .05em rgba(22,32,63,.18))}.ua-3d2{width:2.1em;background-size:50% auto;background-position:left center,right center}'
    + '.ua-drawn-txt::before{content:"";display:block;width:2.6em;height:2.1em;margin:0 auto .15em;background:var(--ua-img) center/contain no-repeat}'
    + '.ua-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(5.2rem,1fr));gap:.4rem;margin-top:.6rem}.ua-gal div{background:var(--u-card,#fff);border:2px solid var(--u-line,#1d1b2e);border-radius:12px;padding:.3rem;text-align:center;font-size:.75rem}.ua-gal img{width:100%;height:auto;display:block}';
  document.head.appendChild(st);
  let raf = 0;
  const kick = () => { if (raf) return; raf = (window.requestAnimationFrame || ((f: any) => setTimeout(f, 16)))(() => { raf = 0; rescan(); }); };
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  kick();
})();

/** Teacher control (Home page): choose emoji or drawings; see all drawings. */
export function PicToggle() {
  const [m, setM] = useState<PicMode>(mode); const [gal, setGal] = useState(false); const [lk, setLk] = useState<Look>(getLook());
  const link = (x: PicMode) => { try { return window.location.origin + window.location.pathname + '?pics=' + x; } catch { return '?pics=' + x; } };
  return (
    <div className="st-card ua-pics">
      <div className="u-row left">
        <b>🎨 Pictures:</b>
        <button className={'u-chip' + (m === 'emoji' ? ' on' : '')} aria-pressed={m === 'emoji'} onClick={() => { setPicMode('emoji'); setM('emoji'); }}>😀 Emoji</button>
        <button className={'u-chip' + (m === 'draw' ? ' on' : '')} aria-pressed={m === 'draw'} onClick={() => { setPicMode('draw'); setM('draw'); }}>✏️ Drawings</button>
        <button className={'u-chip' + (m === '3d' ? ' on' : '')} aria-pressed={m === '3d'} onClick={() => { setPicMode('3d'); setM('3d'); }}>🧊 3D</button>
        <b style={{ marginLeft: '.6rem' }}>Look:</b>
        <button className={'u-chip' + (lk === 'bubbly' ? ' on' : '')} aria-pressed={lk === 'bubbly'} onClick={() => { setLook('bubbly'); setLk('bubbly'); }}>🫧 Bubbly</button>
        <button className={'u-chip' + (lk === 'classic' ? ' on' : '')} aria-pressed={lk === 'classic'} onClick={() => { setLook('classic'); setLk('classic'); }}>🖍️ Classic</button>
        <button className="u-btn" onClick={() => setGal(g => !g)}>{gal ? '✕ Close' : `👀 See all ${DRAWING_COUNT + JHS_NEW_COUNT} drawings`}</button>
      </div>
      <p className="u-small" style={{ marginTop: ".9rem", lineHeight: 1.5 }}>Build 2026-10-25 · Screen button (top right): 📱 tablet → 💻 laptop → 📺 TV. Words without a drawing yet keep their emoji. 🧊 3D: {F3D_COUNT} pictures from <a href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noreferrer">Microsoft Fluent Emoji</a> (MIT licence, © Microsoft); the rest use the drawings. This changes this device; to set a tablet, open this link on it once: <code>{link(m)}</code></p>
      {gal && <div className="ua-gal">{Object.entries(DRAWINGS).map(([emo, svg]) => <div key={emo}><img alt="" src={'data:image/svg+xml,' + encodeURIComponent(svg)} /><span>{emo}</span></div>)}</div>}
    </div>
  );
}
