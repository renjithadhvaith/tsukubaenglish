// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Picture style: emoji or hand-inked drawings (data/drawings.ts).
   Works without touching Lovable's files: it watches the page and swaps any picture
   whose emoji has a drawing. React keeps the emoji text; we only hide it and paint the drawing. */
import { useState } from 'react';
import { store } from '../lib/core';
import { DRAWING_COUNT } from '../data/drawings';
import { JHS_NEW_COUNT } from '../data/drawings-jhs';
import { f3dFor, F3D_COUNT, f3dAnim, F3D_ANIM_COUNT, f3dMotion, DRAW_FIRST } from '../data/fluent3d';
import { getLook, setLook, type Look } from '../lib/look';
import { resolvePicture } from '../data/pictures';
import { getPicMode as getPicModeValue, setPicModeValue, onPicMode, PIC_MODE_LABEL as PIC_LABEL, type PicMode } from '../lib/picmode';
import { PictureGallery, GalleryPic } from '../components/picgallery';
import { getClickStyle, setClickStyle, type ClickStyle } from '../lib/tactile';
import { getSoundStyle, setSoundStyle, getQuiet, setQuiet, sfx, type SoundStyle } from '../lib/sfx'; /* 🔔 Classic / ✨ Premium, 🤫 quiet (Nov 2026) */
import { useSettings } from '../lib/settings';

/* 🖼️ Nov 2026: what a picture shows is decided by ONE resolver (data/pictures.ts) from the word (data-w, set by
   components/vocabemoji.tsx), the picture text and the picture mode (lib/picmode.ts). This file only PAINTS that decision
   on elements React does not paint itself, so 😀 / ✏️ / 🧊 never mix: no hand drawing in 3D mode, no 3D in drawings mode,
   no clay or drawings in emoji mode. A missing picture shows its family's stand-in (see the teacher gallery → Missing). */
export type { PicMode } from '../lib/picmode';
const SEL = '.u-pic, .la-pic, .la-fl, .snd-twin-pic, .u-ge, .u-t-emoji, .qr-pic, .fz-emo'; // .fz-emo = Fun Zone game icons (v32, 3D mode only) // .u-ge / .u-t-emoji = game and unit card icons (3D mode only); .qr-pic = Quiz Rally question picture
const ICON = ['u-ge', 'u-t-emoji', 'fz-emo'];
let mode: PicMode = getPicModeValue();
/* 11 Nov 2026: React reuses one picture element from card to card (flashcards, quizzes). Its className is reset, but
   the inline background, the moving-picture data and our "big picture" pointer are not React's, so a text card ("WED")
   used to show the PREVIOUS card's 3D picture behind its letters. Anything a picture branch does not own is cleared here. */
function clearPic(el: HTMLElement) {
  clearTimeout((el as any).__uaT);
  if (el.dataset.uaMv) { el.classList.remove('ua-mv', 'ua-mv-' + el.dataset.uaMv); delete el.dataset.uaMv; }
  delete el.dataset.uaAnim; delete el.dataset.uaStatic; delete el.dataset.uaSig; delete el.dataset.uaSrc;
  el.classList.remove('ua-drawn', 'ua-3d', 'ua-3d2', 'ua-ph', 'ua-fam-draw', 'ua-fam-3d');
  if (el.style.backgroundImage) el.style.backgroundImage = '';
  if (big === el) big = null;
}
function clearTxt(el: HTMLElement) {
  if (el.classList.contains('ua-drawn-txt') || el.classList.contains('ua-drawn-self') || el.style.getPropertyValue('--ua-img')) { el.classList.remove('ua-drawn-txt', 'ua-drawn-self'); el.style.removeProperty('--ua-img'); }
}
function apply(el: HTMLElement) {
  if (el.hasAttribute('data-vocab')) { /* 🧸 a word's own clay picture (components/vocabemoji.tsx): never swapped; clear what an earlier picture left */
    if (el.classList.contains('ua-drawn') || el.classList.contains('ua-drawn-txt') || el.style.backgroundImage) { clearPic(el); clearTxt(el); el.removeAttribute('data-ua-pic'); }
    return;
  }
  const t = el.textContent || '';
  const text = el.classList.contains('u-txt') || el.classList.contains('txt');
  const icon = ICON.some(c => el.classList.contains(c));
  const sh = resolvePicture(el.dataset.w || undefined, t, mode, { text, icon });
  const sig = mode + '|' + (el.dataset.w || '') + '|' + t;
  if (sh.k === 'above' || (sh.k === 'clay' && sh.text)) {
    clearPic(el);
    if (el.getAttribute('data-ua-pic') !== sig || !el.classList.contains('ua-drawn-txt')) { el.classList.add('ua-drawn-txt'); el.style.setProperty('--ua-img', 'url("' + sh.url + '")'); el.setAttribute('data-ua-pic', sig); }
    el.classList.toggle('ua-drawn-self', sh.k === 'above' && !!sh.self);
    return;
  }
  clearTxt(el);
  if (sh.k === 'plain') { if (el.classList.contains('ua-drawn') || el.dataset.uaAnim || el.dataset.uaMv) clearPic(el); el.removeAttribute('data-ua-pic'); return; }
  const urls = sh.k === 'bg' ? sh.urls : [sh.url];
  const three = sh.fam === '3d';
  if (el.getAttribute('data-ua-pic') === t && el.dataset.uaSig === sig && el.classList.contains('ua-drawn')) return;
  clearPic(el);
  el.classList.add('ua-drawn', three ? 'ua-fam-3d' : 'ua-fam-draw');
  /* .ua-3d = a real 3D picture: it can move (moving pictures) and gets the 3D shadow */
  if (three && (sh.k === 'bg' || sh.k === 'clay')) el.classList.add('ua-3d');
  if (sh.k === 'ph') el.classList.add('ua-ph');
  el.classList.toggle('ua-3d2', urls.length > 1);
  el.style.backgroundImage = urls.map(u => 'url("' + u + '")').join(',');
  el.setAttribute('data-ua-pic', t); el.dataset.uaSig = sig; el.dataset.uaSrc = sh.k === 'bg' ? sh.src : sh.k;
}
export function rescan() { try { document.querySelectorAll(SEL).forEach(x => apply(x as HTMLElement)); bigSoon(); } catch { /* ignore */ } }
/* v30 speed: after the first full scan, only the parts of the page that changed are checked (a tap used to
   re-check every picture on the page, many times a second). Our own effects layers are ignored. */
const OURS = '#ua-juice, #ua-playbar, #ua-install';
const dirty = new Set<Element>();
function rescanPart() {
  try {
    const seen: Element[] = [];
    dirty.forEach(n => { if (n.isConnected) seen.push(n); }); dirty.clear();
    let any = false;
    for (const n of seen) {
      const own = n.closest ? n.closest(SEL) : null; if (own) { apply(own as HTMLElement); any = true; }
      if (n.querySelectorAll) n.querySelectorAll(SEL).forEach(x => { apply(x as HTMLElement); any = true; });
    }
    if (any) bigSoon();
  } catch { /* ignore */ }
}

/* 🧊 3D everywhere (v33): in 3D mode, emoji inside ordinary text (buttons, titles, cards, notes) become little Fluent 3D
   pictures too. React keeps its own text node: we only shorten it and put our pieces just before it (marked as ours).
   When React changes or removes that text, the pieces are rebuilt or swept away. Teacher switch: 🖼️ Pictures & look. */
export const getAll3d = () => store.get<boolean>('pics3dAll', true);
export function setAll3d(v: boolean) { store.set('pics3dAll', v); if (!v) e3dUndo(); else e3dScan(document.body); }
const E3D_SKIP = 'script,style,textarea,input,select,option,code,pre,svg,canvas,title,noscript,[contenteditable],[data-no3d],#ua-juice,.ua-drawn,.ua-gal,' + SEL;
const owners = new Set<Text>();
const isEmo = (g: string) => /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]/u.test(g) && !/^[0-9#*©®™]$/.test(g);
let segr: any = null;
function graphemes(t: string): string[] {
  try { if (!segr) segr = new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }); return Array.from(segr.segment(t), (x: any) => x.segment); } catch { return Array.from(t); }
}
function e3dRestore(tn: Text) {
  const own: Node[] = (tn as any).__uaOwn || [];
  own.forEach(n => { try { n.parentNode && n.parentNode.removeChild(n); } catch { /* ignore */ } });
  if ((tn as any).__uaOrig != null && tn.nodeValue === (tn as any).__uaSet) tn.nodeValue = (tn as any).__uaOrig;
  delete (tn as any).__uaOwn; delete (tn as any).__uaOrig; delete (tn as any).__uaSet; owners.delete(tn);
}
function e3dUndo() { Array.from(owners).forEach(e3dRestore); }
/** remove pieces whose text node React has removed or moved */
function e3dSweep() {
  owners.forEach(tn => {
    const own: Node[] = (tn as any).__uaOwn || [];
    const last = own[own.length - 1];
    if (!tn.isConnected) { own.forEach(n => { try { n.parentNode && n.parentNode.removeChild(n); } catch { /* ignore */ } }); owners.delete(tn); return; }
    if (!last || last.nextSibling !== tn || own.some(n => n.parentNode !== tn.parentNode)) { /* React put something in between: move our pieces back in front of the text */
      const par = tn.parentNode; if (par) own.forEach(n => { try { par.insertBefore(n, tn); } catch { /* ignore */ } }); }
  });
}
function e3dText(tn: Text) {
  const v = tn.nodeValue || '';
  if ((tn as any).__uaSet != null) { if (v === (tn as any).__uaSet) return; /* React wrote a new text: rebuild */
    ((tn as any).__uaOwn || []).forEach((n: Node) => { try { n.parentNode && n.parentNode.removeChild(n); } catch { /* ignore */ } }); delete (tn as any).__uaOwn; delete (tn as any).__uaSet; delete (tn as any).__uaOrig; owners.delete(tn); }
  if (!/[\u2190-\u2BFF\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}]/u.test(v)) return;
  const par = tn.parentElement; if (!par || par.closest(E3D_SKIP)) return;
  const gs = graphemes(v); let any = false; const parts: (string | { e: string; u: string })[] = []; let buf = '';
  for (const g of gs) {
    const u = isEmo(g) && !DRAW_FIRST.has(g.replace(/\uFE0F/g, '')) ? f3dFor(g) : null;
    if (u && u.length === 1) { if (buf) parts.push(buf); buf = ''; parts.push({ e: g, u: u[0] }); any = true; } else buf += g;
  }
  if (!any) return;
  if (buf) parts.push(buf);
  const own: Node[] = [];
  parts.forEach(x => {
    if (typeof x === 'string') { const tx = document.createTextNode(x); (tx as any).__uaMine = 1; own.push(tx); }
    else { const im = document.createElement('img'); im.className = 'ua-e3d'; im.src = x.u; im.alt = x.e; im.draggable = false; im.decoding = 'async'; im.setAttribute('aria-label', x.e); im.onerror = () => { try { const fb = document.createTextNode(x.e); (fb as any).__uaMine = 1; im.replaceWith(fb); } catch { /* ignore */ } }; own.push(im); }
  });
  /* the last text piece stays in React's own node; everything before it is ours */
  let tail = '';
  if (own.length && own[own.length - 1].nodeType === 3) tail = (own.pop() as Text).nodeValue || '';
  own.forEach(n => par.insertBefore(n, tn));
  (tn as any).__uaOrig = v; (tn as any).__uaSet = tail; (tn as any).__uaOwn = own; tn.nodeValue = tail; owners.add(tn);
}
export function e3dScan(root: Node) {
  if (mode !== '3d' || !getAll3d() || !root) return;
  try {
    if (root.nodeType === 3) { e3dText(root as Text); return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list: Text[] = []; let n: Node | null;
    while ((n = w.nextNode())) list.push(n as Text);
    list.forEach(e3dText);
  } catch { /* ignore */ }
}
/** the text of an element with the 3D pictures read back as emoji (for code that reads button labels) */
export function fullText(el: Node | null): string {
  if (!el) return ''; let s = '';
  el.childNodes.forEach((n: any) => { s += n.nodeType === 3 ? (n.nodeValue || '') : n.tagName === 'IMG' && n.classList.contains('ua-e3d') ? n.alt : fullText(n); });
  return s;
}

/* 🎞️ moving pictures (3D mode): a tapped / hovered picture moves for 4 s; with "on", the one biggest picture on the
   screen (a flashcard, a big card) keeps moving. Moving files load only then, so 30 tablets don't download them all. */
export type AnimMode = 'on' | 'tap' | 'off';
/* 🎬 CSS motions for pictures without a moving file. Only transform (cheap for old tablets); bottom-centre pivot. */
const MOTION_CSS = '.ua-mv{transform-origin:50% 90%;animation-duration:1.1s;animation-iteration-count:infinite;animation-timing-function:ease-in-out;will-change:transform}'
  + '.ua-mv-hop{animation-name:uaHop}@keyframes uaHop{0%,100%{transform:translateY(0) scale(1,1)}10%{transform:translateY(0) scale(1.1,.9)}40%{transform:translateY(-22%) scale(.95,1.06)}70%{transform:translateY(0) scale(1.06,.94)}}'
  + '.ua-mv-jump{animation-name:uaJump}@keyframes uaJump{0%,100%{transform:translateY(0)}35%{transform:translateY(-18%) rotate(-4deg)}55%{transform:translateY(0) rotate(3deg)}70%{transform:translateY(-6%)}}'
  + '.ua-mv-bounce{animation-name:uaBounce}@keyframes uaBounce{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-14%) scale(1.05)}60%{transform:translateY(0) scale(.97,1.03)}}'
  + '.ua-mv-sway{animation-name:uaSway;animation-duration:1.8s}@keyframes uaSway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}'
  + '.ua-mv-wobble{animation-name:uaWob}@keyframes uaWob{0%,100%{transform:scale(1,1)}25%{transform:scale(1.1,.9)}50%{transform:scale(.92,1.08)}75%{transform:scale(1.04,.96)}}'
  + '.ua-mv-drive{animation-name:uaDrive;animation-duration:1.4s}@keyframes uaDrive{0%,100%{transform:translateX(-10%) rotate(0)}25%{transform:translateX(0) translateY(-3%) rotate(-2deg)}50%{transform:translateX(10%)}75%{transform:translateX(0) translateY(-3%) rotate(2deg)}}'
  + '.ua-mv-fly{animation-name:uaFly;animation-duration:2s}@keyframes uaFly{0%,100%{transform:translate(-8%,4%) rotate(-6deg)}50%{transform:translate(8%,-10%) rotate(6deg)}}'
  + '.ua-mv-float{animation-name:uaFloat;animation-duration:2.2s;transform-origin:50% 50%}@keyframes uaFloat{0%,100%{transform:translateY(4%) rotate(-3deg)}50%{transform:translateY(-10%) rotate(3deg)}}'
  + '.ua-mv-spin{animation-name:uaSpin;animation-duration:1.6s;animation-timing-function:linear;transform-origin:50% 50%}@keyframes uaSpin{to{transform:rotate(360deg)}}'
  + '.ua-mv-ring{animation-name:uaRing;animation-duration:.9s;transform-origin:50% 20%}@keyframes uaRing{0%,60%,100%{transform:rotate(0)}10%,30%,50%{transform:rotate(14deg)}20%,40%{transform:rotate(-14deg)}}'
  + '.ua-mv-music{animation-name:uaMusic}@keyframes uaMusic{0%,100%{transform:rotate(-8deg) translateY(0)}50%{transform:rotate(8deg) translateY(-8%)}}'
  + '.ua-mv-breathe{animation-name:uaBreathe;animation-duration:1.6s}@keyframes uaBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.07,1.1)}}'
  + '.ua-mv-wiggle{animation-name:uaWiggle}@keyframes uaWiggle{0%,100%{transform:rotate(0)}20%{transform:rotate(-10deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(3deg)}}'
  + '.ua-mv-pulse{animation-name:uaPulse;transform-origin:50% 50%}@keyframes uaPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}'
  + '.ua-mv-wave{animation-name:uaSway}'
  + '@media (prefers-reduced-motion:reduce){.ua-mv{animation:none!important}}';
let anim: AnimMode = 'on';
export const getAnimMode = () => anim;
export function setAnimMode(v: AnimMode) { anim = v; store.set('anim', v); if (v === 'off') document.querySelectorAll('[data-ua-anim],[data-ua-mv]').forEach(e => stop(e as HTMLElement)); else bigOne(); }
function play(el: HTMLElement, ms: number) {
  if (anim === 'off' || mode !== '3d') return;
  const pic = el.getAttribute('data-ua-pic') || '';
  /* Microsoft's moving file only for a Fluent picture (a clay picture or a flag gets a CSS motion instead: no family mix) */
  const u = el.classList.contains('ua-3d2') || (el.dataset.uaSrc && el.dataset.uaSrc !== 'fluent') ? null : f3dAnim(pic);
  if (!u) { // 🎬 no moving file: a CSS motion that suits the picture
    const mv = f3dMotion(pic) || (el.classList.contains('ua-3d2') ? 'bounce' : ''); if (!mv) return;
    if (el.dataset.uaMv !== mv) { if (el.dataset.uaMv) el.classList.remove('ua-mv-' + el.dataset.uaMv); el.classList.add('ua-mv', 'ua-mv-' + mv); el.dataset.uaMv = mv; }
    clearTimeout((el as any).__uaT); if (ms) (el as any).__uaT = setTimeout(() => { if (el !== big) stop(el); }, ms);
    return;
  }
  if (el.dataset.uaAnim !== '1') { el.dataset.uaStatic = el.style.backgroundImage; el.style.backgroundImage = 'url("' + u + '")'; el.dataset.uaAnim = '1'; }
  clearTimeout((el as any).__uaT); if (ms) (el as any).__uaT = setTimeout(() => { if (el !== big) stop(el); }, ms);
}
function stop(el: HTMLElement) { clearTimeout((el as any).__uaT);
  if (el.dataset.uaMv) { el.classList.remove('ua-mv', 'ua-mv-' + el.dataset.uaMv); delete el.dataset.uaMv; } if (el.dataset.uaAnim === '1') { el.style.backgroundImage = el.dataset.uaStatic || el.style.backgroundImage; delete el.dataset.uaAnim; } }
let big: HTMLElement | null = null; let bigT = 0 as any, bigAt = 0;
/** at most every 400 ms (it measures the page; games change the page many times a second) */
function bigSoon() { if (bigT) return; const wait = Math.max(0, 400 - (Date.now() - bigAt)); bigT = setTimeout(() => { bigT = 0; bigAt = Date.now(); bigOne(); }, wait); }
function bigOne() {
  if (anim !== 'on' || mode !== '3d') { if (big) { stop(big); big = null; } return; }
  // ≥ 64 px wide = a big picture (card icons only move when touched)
  let best: HTMLElement | null = null, bw = 63; const vh = window.innerHeight, vw = window.innerWidth;
  document.querySelectorAll('.ua-3d:not(.ua-3d2):not(.u-ge):not(.u-t-emoji):not(.fz-emo)').forEach(n => { const el = n as HTMLElement; const r = el.getBoundingClientRect();
    if (r.width > bw && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw) { best = el; bw = r.width; } });
  if (best !== big) { if (big) stop(big); big = best; }
  if (big && big.dataset.uaAnim !== '1' && !big.dataset.uaMv) play(big, 0);
}
function onPoint(e: PointerEvent) {
  if (anim === 'off' || mode !== '3d') return; if (e.type === 'pointerover' && e.pointerType !== 'mouse') return;
  const t = e.target as HTMLElement | null; if (!t || !t.closest) return;
  const card = t.closest('.u-game, .u-tile, .fz-pick') as HTMLElement | null;
  const el = (t.closest('.ua-3d') as HTMLElement | null) || (card ? card.querySelector('.ua-3d') as HTMLElement | null : null);
  if (el) play(el, 4000);
}
export function setPicMode(m: PicMode) { setPicModeValue(m); }
/* every mode change (teacher buttons, gallery, another tab of the app) repaints the page once */
function modeChanged() { const m = getPicModeValue(); if (m === mode) return; mode = m; rescan(); if (m === '3d') e3dScan(document.body); else e3dUndo(); bigOne(); }
export const getPicMode = () => mode;

(function start() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  mode = getPicModeValue(); onPicMode(modeChanged);
  const reduce = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } })();
  try { const q = new URLSearchParams(window.location.search).get('anim'); if (q === 'on' || q === 'tap' || q === 'off') store.set('anim', q); } catch { /* ignore */ }
  anim = store.get<AnimMode>('anim', reduce ? 'off' : 'on');
  document.addEventListener('pointerover', onPoint as any, { passive: true }); document.addEventListener('pointerdown', onPoint as any, { passive: true });
  let st2 = 0; const later = () => { clearTimeout(st2); st2 = setTimeout(bigSoon, 250) as any; };
  window.addEventListener('scroll', later, { passive: true, capture: true }); window.addEventListener('resize', later);
  const st = document.createElement('style');
  st.textContent = '.ua-drawn{display:inline-block!important;width:1.2em;height:1em;background-position:center;background-size:contain;background-repeat:no-repeat;text-indent:200%;overflow:hidden;white-space:nowrap;vertical-align:middle;line-height:1}'
    + MOTION_CSS
    + '.ua-e3d{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.22em;object-fit:contain;pointer-events:none;margin:0 .03em;filter:drop-shadow(0 .04em .04em rgba(22,32,63,.16))}'
    + '.ua-3d{width:1.15em;height:1.15em;filter:drop-shadow(0 .05em .05em rgba(22,32,63,.18))}.ua-3d2{width:2.1em;background-size:50% auto;background-position:left center,right center}'
    + '.ua-drawn-txt::before{content:"";display:block;width:2.6em;height:2.1em;margin:0 auto .15em;background:var(--ua-img) center/contain no-repeat}'
    /* the drawing already says the word (calendar MON, number card 12): picture only, no second copy of the text */
    + '.ua-drawn-txt.ua-drawn-self{display:inline-block!important;height:2.1em;overflow:hidden;color:transparent!important;text-shadow:none!important;-webkit-text-fill-color:transparent;vertical-align:middle;line-height:1}'
    + '.ua-drawn-txt.ua-drawn-self::before{margin:0 auto}'
    /* ✏️ / 🧊 stand-ins while a picture is missing: a little lighter, so the class sees it is not the real picture */
    + '.ua-ph{opacity:.72}';
  document.head.appendChild(st);
  let raf = 0;
  const kick = () => { if (raf) return; raf = (window.requestAnimationFrame || ((f: any) => setTimeout(f, 16)))(() => { raf = 0; rescanPart(); }); };
  let sweep = false; const tdirty = new Set<Node>(); let raf2 = 0;
  const kick2 = () => { if (raf2) return; raf2 = (window.requestAnimationFrame || ((f: any) => setTimeout(f, 16)))(() => { raf2 = 0;
    if (sweep) { sweep = false; e3dSweep(); } const ns = Array.from(tdirty); tdirty.clear(); ns.forEach(n => { if (n.isConnected) e3dScan(n); }); }); };
  new MutationObserver(ms => {
    let add = false; let t3 = false;
    for (const m of ms) {
      if (m.removedNodes.length) { sweep = true; t3 = true; }
      const t = (m.type === 'characterData' ? m.target.parentElement : m.target) as Element | null;
      if (!t) continue;
      if (m.type === 'characterData') { const tn = m.target as Text; if ((tn as any).__uaSet !== tn.nodeValue) { tdirty.add(tn); t3 = true; } }
      else m.addedNodes.forEach(n => { if (!(n as any).__uaMine && !(n.nodeType === 1 && (n as Element).classList.contains('ua-e3d'))) { tdirty.add(n); t3 = true; } });
      if (t.closest && t.closest(OURS)) continue;
      if (m.type === 'characterData') { dirty.add(t); add = true; continue; }
      if (m.addedNodes.length) { dirty.add(t); add = true; }
    }
    if (add) kick();
    if (t3 && mode === '3d' && getAll3d()) kick2();
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  rescan(); setTimeout(() => e3dScan(document.body), 0);
})();

/** A <details> box whose open / closed choice is remembered on this device (key = store key, default open). */
export function MiniBox({ id, title, children, cls = '' }: { id: string; title: any; children: any; cls?: string }) {
  const [open, setOpen] = useState<boolean>(() => store.get<boolean>('ui.' + id, true));
  return (
    <details className={'st-card ua-pics ' + cls} open={open} style={{ flexBasis: '100%', width: '100%' }}
      onToggle={e => { const o = (e.currentTarget as HTMLDetailsElement).open; if (o !== open) { setOpen(o); store.set('ui.' + id, o); } }}>
      <summary style={{ cursor: 'pointer', fontWeight: 800 }}>{title}</summary>
      {children}
    </details>
  );
}

/** Teacher control (top of the Home page): which picture family the whole app shows, the look, moving pictures,
    3D icons in text, button sounds and the picture gallery. Redesigned Nov 2026: the three families are shown as
    big cards with a live sample, so the teacher sees at once which one the class sees. */
const FAMILIES: { m: PicMode; title: string; desc: string }[] = [
  { m: 'emoji', title: '😀 Emoji', desc: 'Standard emoji, as on every phone and tablet.' },
  { m: 'draw', title: '✏️ Drawings', desc: 'Our hand-drawn textbook pictures.' },
  { m: '3d', title: '🧊 3D', desc: 'Soft 3D clay pictures. Can move.' },
];
const SAMPLE: [string, string][] = [['happy', '😊'], ['hungry', '🍽️'], ['apple', '🍎'], ['cat', '🐱']];
export function PicToggle() {
  const [a3, setA3] = useState<boolean>(getAll3d());
  const [m, setM] = useState<PicMode>(mode); const [gal, setGal] = useState(false); const [lk, setLk] = useState<Look>(getLook()); const [an, setAn] = useState<AnimMode>(anim);
  const [clk, setClk] = useState<ClickStyle>(getClickStyle()); const [copied, setCopied] = useState(false);
  const [sty, setSty] = useState<SoundStyle>(getSoundStyle()); const [qt, setQt] = useState<boolean>(getQuiet()); const { s: st, update } = useSettings();
  const svol = !st.sound ? 0 : st.volume < 0.5 ? 0.35 : 0.7;
  const link = (x: PicMode) => { try { return window.location.origin + window.location.pathname + '?pics=' + x; } catch { return '?pics=' + x; } };
  const pick = (x: PicMode) => { setPicMode(x); setM(x); };
  return (
    <MiniBox id="picbar" cls="ua-picbar" title={<>🖼️ Pictures &amp; look <span className="u-small">(teacher · this device)</span> <span className="ua-pm-now">Showing: {PIC_LABEL[m]}</span></>}>
      <div className="ua-pm-cards" role="radiogroup" aria-label="Picture style">
        {FAMILIES.map(F => (
          <button key={F.m} role="radio" aria-checked={m === F.m} className={'ua-pm-card' + (m === F.m ? ' on' : '')} onClick={() => pick(F.m)}>
            <span className="ua-pm-sample" aria-hidden="true" data-no3d="1">{SAMPLE.map(([w, p]) => <GalleryPic key={w} s={resolvePicture(w, p, F.m)} p={p} size={50} />)}</span>
            <b>{F.title}</b><span className="u-small">{F.desc}</span>
            {m === F.m && <i className="ua-pm-tick">✓ Showing now</i>}
          </button>
        ))}
      </div>
      <div className="u-row left ua-pm-row">
        <b>Look:</b>
        <button className={'u-chip' + (lk === 'clay' ? ' on' : '')} aria-pressed={lk === 'clay'} onClick={() => { setLook('clay'); setLk('clay'); }}>🧸 Clay</button>
        <button className={'u-chip' + (lk === 'bubbly' ? ' on' : '')} aria-pressed={lk === 'bubbly'} onClick={() => { setLook('bubbly'); setLk('bubbly'); }}>🫧 Bubbly</button>
        <button className={'u-chip' + (lk === 'classic' ? ' on' : '')} aria-pressed={lk === 'classic'} onClick={() => { setLook('classic'); setLk('classic'); }}>🖍️ Classic</button>
        <b className="ua-pm-gap">Button sounds:</b>
        {([['scifi', '💼 Professional'], ['soft', '🔈 Soft click'], ['off', '🔇 Off']] as [ClickStyle, string][]).map(([v, l]) => <button key={v} className={'u-chip' + (clk === v ? ' on' : '')} aria-pressed={clk === v} onClick={() => { setClickStyle(v); setClk(v); }}>{l}</button>)}
      </div>
      <div className="u-row left ua-pm-row">
        <b>Sound style:</b>
        <button className={'u-chip' + (sty === 'classic' ? ' on' : '')} aria-pressed={sty === 'classic'} onClick={() => { setSoundStyle('classic'); setSty('classic'); setTimeout(() => sfx.good(), 60); }}>🎻 Classic</button>
        <button className={'u-chip' + (sty === 'premium' ? ' on' : '')} aria-pressed={sty === 'premium'} onClick={() => { setSoundStyle('premium'); setSty('premium'); setTimeout(() => sfx.good(), 60); }}>✨ Premium</button>
        <b className="ua-pm-gap">Volume:</b>
        {([[0, '🔇 Off'], [0.35, 'Soft'], [0.7, 'Normal']] as [number, string][]).map(([v, l]) => <button key={v} className={'u-chip' + (svol === v ? ' on' : '')} aria-pressed={svol === v} onClick={() => { update({ volume: v, ...(v > 0 ? { sound: true } : {}) }); if (v > 0) setTimeout(() => sfx.good(), 60); }}>{l}</button>)}
        <b className="ua-pm-gap">Classroom quiet:</b>
        <button className={'u-chip' + (qt ? ' on' : '')} aria-pressed={qt} onClick={() => { setQuiet(true); setQt(true); }}>🤫 On</button>
        <button className={'u-chip' + (!qt ? ' on' : '')} aria-pressed={!qt} onClick={() => { setQuiet(false); setQt(false); }}>Off</button>
      </div>
      {m === '3d' && <div className="u-row left ua-pm-row">
        <b>Moving pictures:</b>
        {([['on', '🎞️ On'], ['tap', '👆 Tap only'], ['off', '⏸️ Off']] as [AnimMode, string][]).map(([v, l]) => <button key={v} className={'u-chip' + (an === v ? ' on' : '')} aria-pressed={an === v} onClick={() => { setAnimMode(v); setAn(v); }}>{l}</button>)}
        <b className="ua-pm-gap">3D icons in buttons &amp; titles:</b>
        <button className={'u-chip' + (a3 ? ' on' : '')} aria-pressed={a3} onClick={() => { setAll3d(true); setA3(true); }}>🧊 On</button>
        <button className={'u-chip' + (!a3 ? ' on' : '')} aria-pressed={!a3} onClick={() => { setAll3d(false); setA3(false); }}>Off</button>
      </div>}
      {m === '3d' && <p className="u-small ua-pm-hint">Word pictures always follow the picture style above. “3D icons in buttons &amp; titles” only changes the small emoji inside buttons, titles and notes.</p>}
      <div className="u-row left ua-pm-row">
        <button className="u-btn" onClick={() => setGal(g => !g)} aria-expanded={gal}>{gal ? '✕ Close the gallery' : `🖼️ Picture gallery (${DRAWING_COUNT + JHS_NEW_COUNT} drawings · ${F3D_COUNT} 3D)`}</button>
      </div>
      <p className="u-small ua-pm-link">To set a student tablet, open this link on it once: <code>{link(m)}</code>
        <button className="u-chip" onClick={() => { try { void navigator.clipboard.writeText(link(m)); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* no clipboard */ } }}>{copied ? '✓ Copied' : '📋 Copy'}</button></p>
      {gal && <PictureGallery onClose={() => setGal(false)} />}
    </MiniBox>
  );
}
/** Build info (bottom of every page, v32): closed until you open it. */
export function BuildInfo() {
  const m = mode; const link = (x: PicMode) => { try { return window.location.origin + window.location.pathname + '?pics=' + x; } catch { return '?pics=' + x; } };
  return (
    <details className="st-card ua-pics ua-buildinfo" style={{ flexBasis: '100%', width: '100%' }}>
      <summary style={{ cursor: 'pointer', fontWeight: 800 }}>ℹ️ Build info <span className="u-small">(teacher)</span></summary>
      <p className="u-small" style={{ marginTop: ".9rem", lineHeight: 1.5 }}>Build 2026-11-02 (v32) · Screen button (top right): 📱 tablet → 💻 laptop → 📺 TV. Each picture style shows only its own pictures (a word with no picture yet shows a light stand-in; see 🖼️ Picture gallery → Missing). 🧊 3D: our own clay pictures and {F3D_COUNT} pictures from <a href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noreferrer">Microsoft Fluent Emoji</a> (MIT licence, © Microsoft). 🎞️ {F3D_ANIM_COUNT} of them have Microsoft’s own movement (Fluent Emoji Animated, MIT) and the other {F3D_COUNT - F3D_ANIM_COUNT} get a motion that suits them (animals hop, plants sway, food wobbles…): tap or point at a picture; with “On”, the biggest picture on the screen keeps moving. Use “Tap only” or “Off” on slow Wi-Fi. This changes this device; to set a tablet, open this link on it once: <code>{link(m)}</code></p>
    </details>
  );
}
