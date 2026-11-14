/* 🖼️ ONE picture resolver for the whole app (Nov 2026). Given a word, its picture text (an emoji, a JHS meaning, "MON" …)
   and the picture mode, it decides EXACTLY what is shown, so the three families never mix:
     😀 emoji → the standard emoji, always (no clay, no drawings, no 3D)
     ✏️ draw  → the word's own drawing → the emoji's drawing → flags as flat flags + their clue drawn → a drawing stand-in
     🧊 3d    → our clay picture (data/vocabEmoji.ts) → Microsoft Fluent 3D → a clay stand-in (never a hand drawing)
   A stand-in is listed in missingPictures() (the teacher gallery's "Missing" tab) until the real picture exists.
   Text pictures (a JHS meaning, "MON", "12") keep their text; the picture goes ABOVE it when the family has one.
   Interface icons (game and unit card icons: opts.icon) never get a stand-in: they keep their emoji.
   Used by components/vocabemoji.tsx (React) and games/drawmode.tsx (the page painter). Results are cached. */
import { DATA, unitContent } from '../lib/core';
import type { PicMode } from '../lib/picmode';
import { drawingFor, ink, COLORS } from './drawings';
import { jhsDrawing, jhsEmoji, jhsCard } from './drawings-jhs';
import { FEELING_DRAWINGS, FEELING_EMOJI } from './drawings-feelings';
import { f3dFor, DRAW_FIRST, hasFlag, flagSvg } from './fluent3d';
import { vocabArtFor, vocabKey } from './vocabEmoji';
import { clayNumber, clayCalendar, CLAY_PLACEHOLDER } from './clayTiles';

export type Family = 'emoji' | 'draw' | '3d';
/** what to show:
    plain = the text as it is · bg = picture(s) instead of the text (1 or 2 urls, e.g. a flag + its clue)
    above = the text stays, a picture sits above it (self: the picture already shows the text, so hide the text)
    clay = our clay picture file (React shows it as <img>) · ph = a stand-in while the picture is missing */
export type Shown =
  | { k: 'plain' }
  | { k: 'bg'; fam: Family; urls: string[]; src: 'clay' | 'fluent' | 'flag' | 'drawing' }
  | { k: 'above'; fam: Family; url: string; self?: boolean; src: 'clay' | 'fluent' | 'card' | 'drawing' }
  | { k: 'clay'; fam: '3d'; url: string; key: string; text: boolean }
  | { k: 'ph'; fam: Family; url: string };
export type PicOpts = { icon?: boolean; text?: boolean };

const PLAIN: Shown = { k: 'plain' };
const dataUri = (svg: string) => 'data:image/svg+xml,' + encodeURIComponent(svg);
const uriCache = new Map<string, string>();
/** an inline SVG as a url (cached: the same drawing is turned into a url once) */
export const svgUrl = (svg: string) => { let u = uriCache.get(svg); if (!u) { u = dataUri(svg); uriCache.set(svg, u); } return u; };

/* ✏️ the drawing stand-in: an empty textbook frame and a pencil, in the drawings' own ink style */
const { art, f, o, r, p } = ink;
export const DRAW_PLACEHOLDER = art(f(COLORS.WHITE, r(16, 12, 88, 76, 12)), o(p('M30 72 L50 46 L62 60 L72 50 L90 72')), f(COLORS.Y, p('M84 20 L98 34 L92 40 L78 26 Z')), f(COLORS.PINK, p('M84 20 L88 16 L102 30 L98 34 Z')));

const bare = (s: string) => (s || '').replace(/️/g, '').trim();
const isTextPic = (p: string) => /^[A-Za-z0-9¥]/.test(p) || /[぀-ヿ㐀-鿿]/.test(p);
let segr: any = null;
function parts(s: string): string[] {
  try { if (!segr) segr = new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }); return Array.from(segr.segment(s), (x: any) => x.segment as string); } catch { return Array.from(s); }
}
const isFlag = (g: string) => { const cs = Array.from(g); return cs.length === 2 && cs.every(c => { const n = c.codePointAt(0)!; return n >= 0x1F1E6 && n <= 0x1F1FF; }); };

/* ---------- 📝 missing pictures (stand-ins shown) ---------- */
export type Missing = { fam: Family; word: string; pic: string };
const missing = new Map<string, Missing>();
const missSubs = new Set<() => void>();
function noteMissing(fam: Family, word: string | undefined, pic: string) {
  const k = fam + '|' + (word || '') + '|' + pic; if (missing.has(k)) return;
  missing.set(k, { fam, word: word || '', pic }); missSubs.forEach(fn => { try { fn(); } catch { /* ignore */ } });
}
/** pictures shown as a stand-in on this device so far (for the teacher gallery) */
export const missingPictures = (): Missing[] => Array.from(missing.values());
export const onMissing = (fn: () => void) => { missSubs.add(fn); return () => { missSubs.delete(fn); }; };

/* ---------- word-level drawings (the feelings set …) ---------- */
function wordDrawing(word: string | undefined, p: string): string | null {
  if (!word) return null; const kw = vocabKey(word); const d = FEELING_DRAWINGS[kw]; const em = FEELING_EMOJI[kw];
  return d && em && em.some(e => bare(e) === bare(p)) ? d : null;
}

/* ---------- text pictures (JHS meanings, MON, 12 …): the elementary word's emoji, by word ---------- */
let esEmoji: Record<string, string> | null = null; let textMap: Record<string, string> | null = null;
function buildMaps() {
  const es: Record<string, string> = {}; const tm: Record<string, string> = {};
  const isEmo = (p: string) => !!p && p[0] !== '#' && !isTextPic(p);
  const items: any[] = [];
  try { DATA.forEach((G: any) => G.units.forEach((u: any) => { try { unitContent(G.id, u).sets.forEach((st: any) => st.items.forEach((it: any) => items.push({ ...it, g: G.grade }))); } catch { /* ignore */ } })); } catch { /* ignore */ }
  items.forEach(it => { if (it.g <= 6 && isEmo(it.p) && (drawingFor(it.p) || f3dFor(it.p))) es[String(it.w).toLowerCase()] = it.p; });
  items.forEach(it => { if (isEmo(it.p) || !it.p || it.p[0] === '#' || tm[it.p]) return; tm[it.p] = it.w; });
  esEmoji = es; textMap = tm;
}
/** the word a text picture belongs to (a JHS meaning → its English word), when the caller does not know it */
const wordOfText = (t: string) => { if (!textMap) buildMaps(); return (textMap as Record<string, string>)[t.trim()] || ''; };
const drawEs = () => { if (!esEmoji) buildMaps(); const out: Record<string, string> = {}; for (const [k, v] of Object.entries(esEmoji as Record<string, string>)) if (drawingFor(v)) out[k] = v; return out; };
let drawEsCache: Record<string, string> | null = null;
/** the words a drawing writes on itself (<text>…</text>): a calendar says "MON", a number card says "12" */
const selfText = new Map<string, string[]>();
function textsIn(svg: string): string[] {
  let t = selfText.get(svg); if (!t) { t = (svg.match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(x => x.replace(/<text[^>]*>/, '').replace('</text>', '').trim()); selfText.set(svg, t); }
  return t;
}

function resolveText(word: string | undefined, p: string, mode: PicMode): Shown {
  if (mode === 'emoji') return PLAIN;
  const w = word || wordOfText(p) || p;
  if (mode === 'draw') {
    if (!drawEsCache) drawEsCache = drawEs();
    const svg = jhsDrawing(w, drawEsCache) || jhsDrawing(p, drawEsCache);
    return svg ? { k: 'above', fam: 'draw', url: svgUrl(svg), self: textsIn(svg).includes(p.trim()), src: 'drawing' } : PLAIN;
  }
  const clay = vocabArtFor(w, p); if (clay) return { k: 'clay', fam: '3d', url: clay.src, key: clay.key, text: true };
  const card = jhsCard(w) || jhsCard(p);
  if (card) { const svg = card.kind === 'num' ? clayNumber(card.n) : clayCalendar(card.top, card.label, card.color); return { k: 'above', fam: '3d', url: svgUrl(svg), self: textsIn(svg).includes(p.trim()), src: 'card' }; }
  if (!esEmoji) buildMaps();
  const em = jhsEmoji(w, esEmoji as Record<string, string>); const u = em && !DRAW_FIRST.has(bare(em)) ? f3dFor(em) : null;
  if (u && u.length === 1) return { k: 'above', fam: '3d', url: u[0] as string, src: 'fluent' };
  /* no 3D picture for this meaning yet: the text alone (as in 😀 mode), never a drawing. Listed as missing when the
     drawing set has one, so the 3D set can catch up. */
  if (drawEsCache === null) drawEsCache = drawEs();
  if (jhsDrawing(w, drawEsCache)) noteMissing('3d', w, p);
  return PLAIN;
}

function resolveEmoji(word: string | undefined, p: string, mode: PicMode, icon: boolean): Shown {
  if (mode === 'emoji') return PLAIN;
  const b = bare(p);
  if (mode === '3d') {
    if (!icon) { const clay = vocabArtFor(word, p); if (clay) return { k: 'clay', fam: '3d', url: clay.src, key: clay.key, text: clay.text }; }
    const u = DRAW_FIRST.has(b) ? null : f3dFor(p);
    if (u) return { k: 'bg', fam: '3d', urls: u, src: hasFlag(p) && u.length === 1 && u[0]!.endsWith('.svg') ? 'flag' : 'fluent' };
    if (icon) return PLAIN;
    noteMissing('3d', word, p); return { k: 'ph', fam: '3d', url: svgUrl(CLAY_PLACEHOLDER) };
  }
  /* ✏️ drawings */
  const own = wordDrawing(word, p); if (own) return { k: 'bg', fam: 'draw', urls: [svgUrl(own)], src: 'drawing' };
  const d = drawingFor(p); if (d) return { k: 'bg', fam: 'draw', urls: [svgUrl(d)], src: 'drawing' };
  /* two pictures in one (🇮🇹🍕, ✂️🎨): a flat flag is allowed with drawings (a flag has no 3D look); every other part
     must have its own drawing. A country whose clue has no drawing shows its flag alone. */
  const ps = parts(p.trim()).filter(x => x.trim());
  if (ps.length >= 2 && ps.length <= 3) {
    const urls: string[] = []; let flag = '';
    for (const g of ps) {
      if (isFlag(g)) { const u = flagSvg(g); if (u) { flag = u; urls.push(u); continue; } }
      const dg = drawingFor(g); if (dg) urls.push(svgUrl(dg));
    }
    if (urls.length === ps.length) return { k: 'bg', fam: 'draw', urls: urls.slice(0, 2), src: flag ? 'flag' : 'drawing' };
    if (flag) return { k: 'bg', fam: 'draw', urls: [flag], src: 'flag' };
  }
  if (ps.length === 1 && isFlag(ps[0] as string)) { const u = flagSvg(ps[0] as string); if (u) return { k: 'bg', fam: 'draw', urls: [u], src: 'flag' }; }
  if (icon) return PLAIN;
  noteMissing('draw', word, p); return { k: 'ph', fam: 'draw', url: svgUrl(DRAW_PLACEHOLDER) };
}

const cache = new Map<string, Shown>();
/** THE picture decision. word = the English word when known (enables the word's own picture);
    p = the picture text from units.ts; opts.text = the picture is a text picture (JHS meaning, "MON");
    opts.icon = an interface icon (game / unit card) that keeps its emoji when its family has no picture. */
export function resolvePicture(word: string | undefined, p: string, mode: PicMode, opts: PicOpts = {}): Shown {
  const pic = (p || '').trim();
  if (!pic || pic[0] === '#') return PLAIN;
  const text = !!opts.text;
  const key = mode + (opts.icon ? 'i' : '') + (text ? 't' : '') + '|' + (word || '') + '|' + pic;
  let s = cache.get(key);
  if (!s) {
    if (text) s = resolveText(word, pic, mode);
    else if (isTextPic(pic)) { /* words or a JHS meaning in an ordinary picture box: only the word's clay picture (above the text, 🧊 only) */
      const clay = mode === '3d' && !opts.icon ? vocabArtFor(word, pic) : null;
      s = clay ? { k: 'clay', fam: '3d', url: clay.src, key: clay.key, text: true } : PLAIN;
    } else s = resolveEmoji(word, pic, mode, !!opts.icon);
    cache.set(key, s);
  }
  return s;
}
/** the family a mode shows */
export const familyOf = (mode: PicMode): Family => mode;

/* ---------- 📊 coverage (teacher gallery, tests, docs/PICTURE-AUDIT.md) ---------- */
export type CoverageRow = { w: string; p: string; j: string; grade: number; unit: string; set: string; text: boolean; emoji: Shown; draw: Shown; d3: Shown };
let covCache: CoverageRow[] | null = null;
/** every vocabulary picture in data/units.ts (one row per word + picture), resolved in all three families */
export function pictureCoverage(): CoverageRow[] {
  if (covCache) return covCache;
  const seen = new Set<string>(); const out: CoverageRow[] = [];
  DATA.forEach((G: any) => G.units.forEach((u: any) => {
    if (u.review) return;
    let sets: any[] = []; try { sets = unitContent(G.id, u).sets; } catch { /* ignore */ }
    sets.forEach((st: any) => st.items.forEach((it: any) => {
      const p = String(it.p || '').trim(); if (!p || p[0] === '#') return;
      const k = String(it.w).toLowerCase() + '|' + p; if (seen.has(k)) return; seen.add(k);
      const text = /^[A-Za-z0-9¥]/.test(p);
      out.push({ w: it.w, p, j: it.j || '', grade: G.grade, unit: u.title, set: st.name, text,
        emoji: resolvePicture(it.w, p, 'emoji', { text }), draw: resolvePicture(it.w, p, 'draw', { text }), d3: resolvePicture(it.w, p, '3d', { text }) });
    }));
  }));
  return (covCache = out);
}
/** counts per family: real pictures, stand-ins, text only */
export function coverageSummary(rows = pictureCoverage()) {
  const sum = (sel: (r: CoverageRow) => Shown) => {
    const c = { pictures: 0, standIns: 0, textOnly: 0 };
    rows.forEach(r => { const s = sel(r); if (s.k === 'ph') c.standIns++; else if (s.k === 'plain') c.textOnly++; else c.pictures++; });
    return c;
  };
  return { rows: rows.length, draw: sum(r => r.draw), d3: sum(r => r.d3) };
}
