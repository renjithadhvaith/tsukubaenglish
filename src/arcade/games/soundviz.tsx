// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this visual helper file
/* Learning Hub · 🔊 Sounds tab visuals (v14), our own versions of ideas from Renjith's sites:
   The Sound Garden: Tongue Studio (whole-tongue shapes), the Rooms (front room / back room, the water bottles), Kuu's Mochi Forge.
   The Sound Forge: Battle Zones (breeze lanes: pop, hiss, nose, glide), articulation cards.
   Pure visuals: imports only React, sfx and speech (no import from sounds.tsx, so no import cycle). */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { sfx } from '../lib/sfx';
import { say } from '../lib/speech';

export type VShape = { x: number; y: number; pts: number[][]; jaw: number; round: number; spread: number; focus: string; habit: string; fix: string;
  /* consonants only (11 Nov 2026), all 0..1: lips pressed shut · top teeth on the bottom lip · the door to the nose open */
  close?: number; bite?: number; nose?: number };
const REDUCE = () => { try { return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/* x = front→back, y = high→low (the places of the blooms on The Sound Garden chart);
   pts = tip, blade, front, dorsum, root of the side-view tongue from its Tongue Studio. */
export const VMAP: Record<string, VShape> = {
  'iː': { x: 12, y: 10, pts: [[100, 186], [135, 150], [180, 118], [235, 128], [284, 205]], jaw: .2, round: 0, spread: 1, focus: 'Keep the tip low; lift the front of the tongue high and forward.', habit: 'Lifting the tip', fix: 'Rest the tip behind the lower teeth and raise the front of the tongue instead.' },
  'ɪ': { x: 26, y: 24, pts: [[100, 188], [135, 156], [180, 128], [235, 136], [288, 206]], jaw: .28, round: 0, spread: .6, focus: 'Relax and keep it short: just below “ee”, lips only lightly spread.', habit: 'Drifting up to a tense “ee”', fix: 'Let the front of the tongue sink a touch and relax the lips; keep it short.' },
  'e': { x: 24, y: 54, pts: [[100, 188], [135, 160], [180, 135], [235, 145], [292, 208]], jaw: .4, round: 0, spread: .6, focus: 'A little lower than “ee”; let the jaw open slightly.', habit: 'Pointing the tip up', fix: 'Keep the tip down and raise only the front of the tongue, a little.' },
  'æ': { x: 30, y: 80, pts: [[100, 196], [135, 184], [180, 172], [238, 186], [308, 218]], jaw: .85, round: 0, spread: .8, focus: 'Drop the jaw and keep the tongue forward and low. Not あ (too far back), not え (too high).', habit: 'Sliding back to “ah”', fix: 'Keep the tongue forward and spread the lips; do not pull back.' },
  'ʌ': { x: 56, y: 66, pts: [[100, 194], [135, 186], [180, 176], [238, 174], [304, 216]], jaw: .6, round: 0, spread: .3, focus: 'Short and relaxed: jaw half open, tongue low in the middle, not far back.', habit: 'Too far back, too wide and long', fix: 'Keep it short and in the middle: open the jaw less.' },
  'ɑː': { x: 72, y: 86, pts: [[100, 200], [135, 200], [180, 205], [240, 210], [318, 225]], jaw: 1, round: 0, spread: .2, focus: 'Let the whole tongue sink; open the jaw. Long, low and back.', habit: 'Pulling the tip back', fix: 'Open the jaw and let the whole tongue sink; leave the tip where it is.' },
  'ɔː': { x: 81, y: 54, pts: [[100, 197], [135, 190], [182, 180], [252, 150], [312, 215]], jaw: .7, round: .6, spread: 0, focus: 'Open the jaw more than for “oh”, round the lips, and hold it long.', habit: 'Not rounding enough (オ)', fix: 'Open the jaw and round the lips; keep it long.' },
  'ʊ': { x: 70, y: 26, pts: [[100, 194], [135, 188], [180, 170], [252, 122], [300, 200]], jaw: .3, round: .55, spread: 0, focus: 'Short and relaxed: back of the tongue up, lips only lightly round.', habit: 'Tensing into a long “oo”', fix: 'Relax the lips and let the back of the tongue drop a little; keep it short.' },
  'uː': { x: 84, y: 12, pts: [[100, 195], [135, 190], [180, 172], [255, 112], [302, 198]], jaw: .2, round: 1, spread: 0, focus: 'Lift the BACK of the tongue and push the lips forward. Do not curl the tip.', habit: 'Curling the tip', fix: 'Keep the tip low and flat; raise the back of the tongue and push the lips forward.' },
  'ɜː': { x: 44, y: 42, pts: [[100, 190], [135, 176], [180, 156], [240, 152], [298, 208]], jaw: .4, round: 0, spread: .2, focus: 'Tongue in the middle, jaw half open, lips relaxed. In US “bird” the tongue bunches a little.', habit: 'Opening to a full “ah” (アー)', fix: 'Stay half open with the tongue in the middle, not low and back.' },
};
/* extra shapes used only as start points of the gliding vowels */
const EXTRA: Record<string, VShape> = {
  o: { x: 76, y: 40, pts: [[100, 195], [135, 185], [180, 170], [250, 128], [308, 205]], jaw: .45, round: .8, spread: 0, focus: '', habit: '', fix: '' },
  a: { x: 50, y: 88, pts: [[100, 199], [135, 196], [180, 196], [238, 200], [312, 222]], jaw: .95, round: 0, spread: .3, focus: '', habit: '', fix: '' },
};
export const REST: VShape = { x: 50, y: 50, pts: [[100, 200], [135, 198], [180, 194], [235, 194], [300, 222]], jaw: .05, round: 0, spread: .3, focus: '', habit: '', fix: '' };
/* gliding vowels (diphthongs): start shape → end shape */
export const GLIDE: Record<string, [string, string, string]> = {
  'eɪ': ['e', 'ɪ', 'え → い'], 'aɪ': ['a', 'ɪ', 'あ → い'], 'oʊ': ['o', 'ʊ', 'お → う'], 'aʊ': ['a', 'ʊ', 'あ → う'], 'ɔɪ': ['ɔː', 'ɪ', 'お → い'],
};
export const shapeOf = (k: string): VShape | null => VMAP[k] || EXTRA[k] || null;
/* bright, distinct colours for the map spots (readable on the dark chart) */
export const SPOT: Record<string, string> = { 'iː': '#ff6b6b', 'ɪ': '#ffa94d', 'e': '#ffd43b', 'æ': '#a9e34b', 'ʌ': '#38d9a9', 'ɑː': '#4dabf7', 'ɔː': '#9775fa', 'ʊ': '#e599f7', 'uː': '#f783ac', 'ɜː': '#f8f0e3', o: '#9775fa', a: '#4dabf7' };
/* The Rooms: the FRONT room (between the lips and the tongue hump) rings the front note (F2).
   high = tongue fills the front → tiny room → high note; low = round lips / tongue back → big front room → low note. */
export type Room = 'high' | 'mid' | 'low';
export const ROOM: Record<string, Room> = { 'iː': 'high', 'ɪ': 'high', 'e': 'high', 'æ': 'mid', 'ɜː': 'mid', 'ʌ': 'mid', 'ɑː': 'low', 'ɔː': 'low', 'ʊ': 'low', 'uː': 'low' };
export const ROOM_INFO: Record<Room, { fill: number; hz: number; who: string; name: string; ja: string; why: string }> = {
  high: { fill: .72, hz: 587, who: '🐭', name: 'High note', ja: '高い音', why: 'Your tongue fills the FRONT of your mouth, like water in a bottle. Tiny front room → fast air → HIGH note.' },
  mid: { fill: .42, hz: 330, who: '🐸', name: 'Middle note', ja: 'まん中の音', why: 'Your tongue sits in the middle. A medium front room → a MIDDLE note.' },
  low: { fill: 0, hz: 196, who: '🦉', name: 'Low note', ja: '低い音', why: 'Your tongue goes back (and the lips round or the jaw opens). A BIG front room → slow air → LOW note.' },
};

/* ---------- tongue drawing ---------- */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
export function mixShape(a: VShape, b: VShape, t: number): VShape {
  return { ...b, pts: a.pts.map((p, i) => [lerp(p[0], b.pts[i][0], t), lerp(p[1], b.pts[i][1], t)]), jaw: lerp(a.jaw, b.jaw, t), round: lerp(a.round, b.round, t), spread: lerp(a.spread, b.spread, t),
    close: lerp(a.close || 0, b.close || 0, t), bite: lerp(a.bite || 0, b.bite || 0, t), nose: lerp(a.nose || 0, b.nose || 0, t) };
}

/* ---------- consonant mouth shapes (11 Nov 2026) ----------
   The same side-view tongue as the vowels, so a consonant pair can morph exactly like “pen ↔ pan”.
   pts = tip, blade, front, dorsum, root (before the jaw drop). Roof points used for contact:
   ridge ≈ (110,131), hard palate ≈ (150,110), soft palate ≈ (245,100). Upper teeth end at y 152. */
const C0 = { x: 50, y: 50, focus: '', habit: '', fix: '' };
const TOUCH_RIDGE = [[110, 130], [140, 150], [185, 160], [238, 166], [296, 216]];
const NEAR_RIDGE = [[111, 141], [140, 153], [185, 161], [238, 166], [296, 216]];
const BACK_UP = [[100, 196], [135, 186], [185, 150], [245, 98], [296, 212]];
const LOW = [[100, 200], [135, 198], [180, 194], [235, 194], [300, 222]];
export const CSHAPE: Record<string, VShape> = {
  p: { ...C0, pts: LOW, jaw: .05, round: 0, spread: .2, close: 1 },
  b: { ...C0, pts: LOW, jaw: .05, round: 0, spread: .2, close: 1 },
  m: { ...C0, pts: LOW, jaw: .05, round: 0, spread: .2, close: 1, nose: 1 },
  f: { ...C0, pts: LOW, jaw: .12, round: 0, spread: .3, bite: 1 },
  v: { ...C0, pts: LOW, jaw: .12, round: 0, spread: .3, bite: 1 },
  'θ': { ...C0, pts: [[86, 152], [120, 160], [175, 164], [235, 170], [296, 218]], jaw: .2, round: 0, spread: .3 },
  'ð': { ...C0, pts: [[86, 152], [120, 160], [175, 164], [235, 170], [296, 218]], jaw: .2, round: 0, spread: .3 },
  t: { ...C0, pts: TOUCH_RIDGE, jaw: .12, round: 0, spread: .3 },
  d: { ...C0, pts: TOUCH_RIDGE, jaw: .12, round: 0, spread: .3 },
  n: { ...C0, pts: TOUCH_RIDGE, jaw: .12, round: 0, spread: .3, nose: 1 },
  l: { ...C0, pts: TOUCH_RIDGE, jaw: .15, round: 0, spread: .3 },
  s: { ...C0, pts: NEAR_RIDGE, jaw: .1, round: 0, spread: .5 },
  z: { ...C0, pts: NEAR_RIDGE, jaw: .1, round: 0, spread: .5 },
  'ʃ': { ...C0, pts: [[112, 144], [132, 126], [180, 140], [238, 162], [296, 216]], jaw: .12, round: .75, spread: 0 },
  'ʒ': { ...C0, pts: [[112, 144], [132, 126], [180, 140], [238, 162], [296, 216]], jaw: .12, round: .75, spread: 0 },
  'tʃ': { ...C0, pts: [[112, 138], [132, 117], [180, 138], [238, 162], [296, 216]], jaw: .1, round: .6, spread: 0 },
  'dʒ': { ...C0, pts: [[112, 138], [132, 117], [180, 138], [238, 162], [296, 216]], jaw: .1, round: .6, spread: 0 },
  k: { ...C0, pts: BACK_UP, jaw: .1, round: 0, spread: .3 },
  g: { ...C0, pts: BACK_UP, jaw: .1, round: 0, spread: .3 },
  'ŋ': { ...C0, pts: BACK_UP, jaw: .1, round: 0, spread: .3, nose: 1 },
  r: { ...C0, pts: [[118, 150], [142, 142], [186, 144], [238, 152], [294, 212]], jaw: .2, round: .45, spread: 0 },
  w: { ...C0, pts: [[100, 195], [135, 190], [180, 172], [255, 112], [302, 198]], jaw: .12, round: 1, spread: 0 },
  j: { ...C0, pts: [[100, 186], [135, 150], [182, 108], [235, 124], [284, 205]], jaw: .12, round: 0, spread: .8 },
  h: { ...C0, pts: LOW, jaw: .4, round: 0, spread: .3 },
};
/** plain words for what touches what, used under the consonant morph */
export const CTOUCH: Record<string, string> = {
  p: 'both lips press shut', b: 'both lips press shut', m: 'both lips press shut, air goes out of the nose',
  f: 'top teeth rest on the bottom lip', v: 'top teeth rest on the bottom lip',
  'θ': 'the tongue tip peeks out between the teeth', 'ð': 'the tongue tip peeks out between the teeth',
  t: 'the tongue tip presses the ridge', d: 'the tongue tip presses the ridge', n: 'the tongue tip presses the ridge, air goes out of the nose',
  l: 'the tongue tip touches the ridge, air flows round its sides',
  s: 'the tongue tip comes very close to the ridge but does NOT touch', z: 'the tongue tip comes very close to the ridge but does NOT touch',
  'ʃ': 'the tongue lifts a little further back, the lips push out', 'ʒ': 'the tongue lifts a little further back, the lips push out',
  'tʃ': 'the tongue presses behind the ridge, then lets go into “sh”', 'dʒ': 'the tongue presses behind the ridge, then lets go into “zh”',
  k: 'the back of the tongue presses the soft roof', g: 'the back of the tongue presses the soft roof', 'ŋ': 'the back of the tongue presses the soft roof, air goes out of the nose',
  r: 'the tongue lifts and pulls back but touches NOTHING, the lips round a little',
  w: 'the lips make a small round tunnel, nothing touches', j: 'the middle of the tongue rises towards the hard roof',
  h: 'nothing touches at all: just a breath from the throat',
};
function curve(p: number[][]) { let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; d += i === 1 ? ` L${mx.toFixed(1)} ${my.toFixed(1)}` : ` Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; } const l = p[p.length - 1]; return d + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`; }
/* the roof of the mouth: the same cubic as the drawn path M92 150 C130 98 230 86 300 112 */
function roof(t: number) { const u = 1 - t; return [u * u * u * 92 + 3 * u * u * t * 130 + 3 * u * t * t * 230 + t * t * t * 300, u * u * u * 150 + 3 * u * u * t * 98 + 3 * u * t * t * 86 + t * t * t * 112]; }
const ROOF = Array.from({ length: 25 }, (_, i) => roof(i / 24));
const ROOF_FINE = Array.from({ length: 121 }, (_, i) => roof(i / 120));
function placed(v: VShape) { return v.pts.map(([x, y]) => [x, y + v.jaw * 18]); }
/** where the tongue meets the roof (or the lips meet), for the ✳ “touch!” mark on consonants */
function contactOf(v: VShape, pts: number[][]): { x: number; y: number; what: string } | null {
  if ((v.close || 0) > .8) return { x: 78 - v.round * 18, y: 150, what: 'lips' };
  if ((v.bite || 0) > .8) return { x: 93, y: 155, what: 'teeth + lip' };
  let best: { x: number; y: number; d: number } | null = null;
  for (let i = 0; i < 4; i++) for (const r of ROOF_FINE) { const d = Math.hypot(pts[i][0] - r[0], pts[i][1] - r[1]); if (!best || d < best.d) best = { x: r[0], y: r[1], d }; }
  return best && best.d < 4.5 ? { x: best.x, y: best.y, what: 'tongue + roof' } : null;
}
export function TongueSVG({ v, small = false, ghost = null, rooms = false, hump = true, touch = false }: { v: VShape; small?: boolean; ghost?: VShape | null; rooms?: boolean; hump?: boolean; touch?: boolean }) {
  const close = v.close || 0, bite = v.bite || 0, nose = v.nose || 0;
  const lipX = 78 - v.round * 18; const lipGap = (6 + v.jaw * 30) * (1 - Math.max(close, bite)); const lipT = 7 - v.spread * 3 + v.round * 2; const rx = 11 - v.spread * 2 + v.round * 3;
  const jawY = 175 + v.jaw * 40; const pts = placed(v);
  const top = curve(pts); const tongue = top + ` L330 ${jawY + 60} L100 ${jawY + 60} Z`;
  /* the hump = the highest point of blade/front/dorsum */
  const hi = [1, 2, 3].reduce((m, i) => pts[i][1] < pts[m][1] ? i : m, 2); const hx = pts[hi][0], hy = pts[hi][1];
  let front = '', back = '';
  if (rooms) {
    const f = [[lipX + 6, 150], ...ROOF.filter(p => p[0] > lipX + 6 && p[0] <= hx), [hx, hy], ...pts.filter(p => p[0] < hx).reverse()];
    front = 'M' + f.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
    const b = [[hx, hy], ...ROOF.filter(p => p[0] > hx), [334, 150], [334, 250], [pts[4][0], pts[4][1]], ...pts.filter(p => p[0] > hx && p[0] < pts[4][0]).reverse()];
    back = 'M' + b.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
  }
  return (
    <svg viewBox="40 60 320 230" className={'sd-tng' + (small ? ' small' : '')} role="img" aria-label="Side view of the mouth and tongue">
      {rooms && <path d={front} className="sd-room-front" />}
      {rooms && <path d={back} className="sd-room-back" />}
      <path d="M92 150 C130 98 230 86 300 112 C322 122 334 150 334 190 L334 290" className="sd-tng-roof" />
      <rect x="90" y="140" width="9" height="12" rx="2" className="sd-tooth" />
      <rect x="90" y={jawY - 12} width="9" height="11" rx="2" className="sd-tooth" />
      <path d={`M92 ${jawY} L100 ${jawY + 8} L100 ${jawY + 60}`} className="sd-tng-roof" />
      <path d={tongue} className="sd-tng-body" />
      <path d={top} className="sd-tng-line" />
      {ghost && <path d={curve(placed(ghost))} className="sd-tng-ghost" />}
      {hump && !small && <g><circle cx={hx} cy={hy} r="8" className="sd-hump" /><text x={hx} y={hy + 24} className="sd-hump-t">hump</text></g>}
      <ellipse cx={lipX} cy={150 - lipGap / 2 - lipT / 2} rx={rx} ry={lipT} className="sd-tng-lip" />
      {/* the bottom lip: drops with the jaw; slides up under the top teeth for f/v; meets the top lip for p/b/m */}
      <ellipse cx={lipX + bite * 12} cy={150 + lipGap / 2 + lipT / 2 + v.jaw * 10 * (1 - Math.max(close, bite)) + bite * 4} rx={rx} ry={lipT} className="sd-tng-lip" />
      {nose > .05 && <g className="sd-nosego" opacity={nose}><path d="M296 112 C302 90 300 72 286 62" /><path d="M280 58 l6 4 l-2 7" /><text x="300" y="70">nose 👃</text></g>}
      {touch && (() => { const c = contactOf(v, pts); return c ? <g className="sd-touch"><circle cx={c.x} cy={c.y} r="7" /><text x={c.x} y={c.y - 11}>touch!</text></g> : null; })()}
      {!small && <g className="sd-lbl"><text x="52" y="118">lips</text><text x="190" y="82">roof</text><text x="300" y="282">throat</text>{rooms && <><text x={Math.max(110, (lipX + hx) / 2 - 18)} y="136" className="sd-room-t f">front room</text><text x="286" y="168" className="sd-room-t b">back room</text></>}</g>}
    </svg>
  );
}
/** Animated tongue: moves from `from` to `to` (once), or back and forth when `loop`. `k` restarts it. */
export function MorphTongue({ from, to, loop = false, k = 0, ghost = false, rooms = false, touch = false, hump = true }: { from: VShape; to: VShape; loop?: boolean; k?: number; ghost?: boolean; rooms?: boolean; touch?: boolean; hump?: boolean }) {
  const [t, setT] = useState(REDUCE() ? 1 : 0);
  useEffect(() => {
    if (REDUCE()) { setT(1); return undefined; }
    let raf = 0; const start = performance.now(); const D = 1000, H = 650;
    const step = (now: number) => {
      const e = now - start; let x: number;
      if (!loop) x = Math.min(1, e / D);
      else { const c = e % (2 * D + 2 * H); x = c < H ? 0 : c < H + D ? (c - H) / D : c < 2 * H + D ? 1 : 1 - (c - 2 * H - D) / D; }
      setT(ease(x)); if (loop || x < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [from, to, loop, k]);
  return <TongueSVG v={mixShape(from, to, t)} ghost={ghost ? to : null} rooms={rooms} touch={touch} hump={hump} />;
}

/* ---------- vowel map (the Sound Garden chart) ---------- */
export const MAP_VB = { x: -10, y: -8, w: 120, h: 104 };
export const spotXY = (k: string) => { const s = shapeOf(k); return s ? [s.x, s.y * 0.9] : [50, 45]; };
function Pill({ x, y, text, color = '#f8f0e3', big = false }: { x: number; y: number; text: string; color?: string; big?: boolean }) {
  const fs = big ? 5.6 : 4.4; const w = text.length * fs * 0.56 + 4; const h = fs + 3;
  return <g className="sd-pill" pointerEvents="none"><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill="#0b0805" opacity=".86" stroke={color} strokeWidth={big ? .7 : .4} /><text x={x} y={y + fs * 0.36} fontSize={fs} fill={big ? '#ffd36b' : '#fff'} textAnchor="middle" fontWeight="800">{text}</text></g>;
}
/** The vowel chart. spots: which vowels to draw; names: key word per vowel (labels shown when `labels`); hi: highlighted vowel(s); glide: draw an arrow from→to. */
export function VowelMapSVG({ spots, names, labels = true, hi = [], glide = null, svgRef = null, handlers = {}, children = null, jp = false, hot = '' }: any) {
  const vb = MAP_VB;
  return (
    <svg ref={svgRef} className="sd-map" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} preserveAspectRatio="none" {...handlers} role="img" aria-label="Vowel map: front to back, high to low">
      <defs><marker id="sd-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffd36b" /></marker></defs>
      <polygon points="8,5 92,5 74,84 26,84" className="sd-bed" />
      <line x1="50" y1="5" x2="50" y2="84" className="sd-grid" /><line x1="17" y1="44" x2="83" y2="44" className="sd-grid" />
      {jp && [['い', 21, 13], ['え', 31, 44], ['あ', 50, 80], ['お', 79, 41], ['う', 62, 10]].map(([k, x, y]) => <text key={k} x={x} y={y} className="sd-jph" lang="ja">{k}</text>)}
      {glide && (() => { const [x1, y1] = spotXY(glide[0]); const [x2, y2] = spotXY(glide[1]); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffd36b" strokeWidth="1.4" strokeDasharray="2 1.5" markerEnd="url(#sd-arrow)" className="sd-glide" />; })()}
      {spots.map((k: string) => { const [x, y] = spotXY(k); const on = hi.includes(k); const h = hot === k; return <circle key={k} cx={x} cy={y} r={on ? 4.6 : h ? 4.4 : 3.4} fill={SPOT[k] || '#ccc'} stroke={on || h ? '#fff' : '#0b0805'} strokeWidth={on || h ? 1 : .6} className={'sd-spot' + (on ? ' on' : '')} />; })}
      {(labels === true ? spots : (labels || [])).map((k: string) => { const [x, y] = spotXY(k); const on = hi.includes(k); const n = names && names[k] ? names[k] : k; return <Pill key={'l' + k} x={x} y={y + (y > 72 ? -8 : 8)} text={n} color={SPOT[k]} big={on} />; })}
      {children}
    </svg>
  );
}

/* ---------- bottles (the Rooms: water-bottle band) ---------- */
export function blow(hz: number) { try { (sfx as any).bottle ? (sfx as any).bottle(hz) : sfx.good(); } catch { /* ignore */ } }
export function Bottle({ fill, on = false, color = '#4dabf7', label = '' }: { fill: number; on?: boolean; color?: string; label?: string }) {
  const top = 42, bot = 116; const wy = bot - (bot - top) * fill;
  const body = 'M22 8 h16 v18 q0 8 10 16 q8 6 8 18 v46 q0 10 -10 10 h-32 q-10 0 -10 -10 v-46 q0 -12 8 -18 q10 -8 10 -16 z';
  const id = 'sdb' + Math.round(fill * 100) + color.replace('#', '');
  return (
    <svg viewBox="0 -14 60 140" className={'sd-bottle' + (on ? ' on' : '')} role="img" aria-label={label || 'Bottle'}>
      <defs><clipPath id={id}><path d={body} /></clipPath></defs>
      <path d={body} className="sd-glass" />
      {fill > 0 && <rect x="0" y={wy} width="60" height={bot - wy + 10} fill={color} opacity=".75" clipPath={`url(#${id})`} className="sd-water" />}
      <path d={body} fill="none" className="sd-glass-line" />
      <g className="sd-blow"><path d="M8 -4 q8 -6 16 0 q8 6 16 0" /><path d="M12 -10 q6 -4 12 0 q6 4 12 0" /></g>
      {on && <text x="50" y="0" className="sd-note">♪</text>}
    </svg>
  );
}
/** One bottle for a vowel's front room, with a play button. */
export function RoomBottle({ v }: { v: string }) {
  const r = ROOM[v]; const [on, setOn] = useState(false); const tm = useRef<any>(null);
  useEffect(() => () => clearTimeout(tm.current), []);
  if (!r) return null; const I = ROOM_INFO[r];
  const play = () => { blow(I.hz); setOn(true); clearTimeout(tm.current); tm.current = setTimeout(() => setOn(false), 1100); };
  return (
    <div className="sd-roombox">
      <button className="sd-vbtn sd-bottlebtn" onClick={play} aria-label={'Play the ' + I.name}><Bottle fill={I.fill} on={on} /><span>{I.who} {I.name} ▶</span></button>
      <p><b>🍶 Front room:</b> {I.why} <span lang="ja">{I.ja}</span></p>
    </div>
  );
}

/* ---------- zoom (like the Zoom on The Sound Forge chart) ---------- */
const ZL = [1, 1.5, 2, 3];
export function Zoomable({ children, title = 'Zoom' }: { children: any; title?: string }) {
  const [open, setOpen] = useState(false); const [i, setI] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 700 ? 0 : 1));
  useEffect(() => {
    if (!open) return undefined;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } else if (e.key === '+' || e.key === '=') setI(n => Math.min(ZL.length - 1, n + 1)); else if (e.key === '-') setI(n => Math.max(0, n - 1)); };
    window.addEventListener('keydown', f, true); return () => window.removeEventListener('keydown', f, true);
  }, [open]);
  const canPortal = typeof document !== 'undefined' && !!document.body;
  return (
    <div className="sd-zoomable">
      <button className="sd-vbtn sd-zoombtn" onClick={() => setOpen(true)} aria-label="Zoom in">🔍 Zoom</button>
      {children}
      {open && canPortal && createPortal(
        <div className="sd-zover" role="dialog" aria-label={title} onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="sd-zbar"><b>{title}</b><button onClick={() => setI(n => Math.max(0, n - 1))} disabled={i === 0} aria-label="Zoom out">−</button><output>{ZL[i]}×</output><button onClick={() => setI(n => Math.min(ZL.length - 1, n + 1))} disabled={i === ZL.length - 1} aria-label="Zoom in">+</button><button className="sd-zx" onClick={() => setOpen(false)}>✕ Close</button></div>
          <div className="sd-zscroll"><div className="sd-zinner" style={{ zoom: ZL[i] }}>{children}</div></div>
        </div>, document.body)}
    </div>
  );
}

/* ---------- the big vowel explanation (after an answer) ---------- */
type VInfo = Record<string, { key: string; pic: string; ja: string; tip: string }>;
const MAPKEYS = Object.keys(VMAP);
export function VowelPanel({ v, V, word = '' }: { v: string; V: VInfo; word?: string }) {
  const [k, setK] = useState(0);
  const g = GLIDE[v]; const S = VMAP[v]; const from = g ? shapeOf(g[0]) : REST; const to = g ? shapeOf(g[1]) : S;
  if (!to || !from) return null;
  const names: Record<string, string> = {}; MAPKEYS.forEach(x => { names[x] = V[x] ? V[x].key : x; });
  const info = V[v];
  return (
    <Zoomable title={`/${v}/ as in ${info ? info.key : ''}`}>
      <div className="sd-vpanel">
        <div className="sd-vhead"><span className="sd-vsym">/{v}/</span><span>{info && <>as in <b>{info.key}</b> {info.pic}</>}{word && info && word.toLowerCase() !== info.key ? <> and <b>{word}</b></> : null}</span>
          <button className="sd-vbtn" onClick={() => { setK(x => x + 1); say(info ? info.key : word, 0.7); }}>▶ Play</button>
          {word && <button className="sd-vbtn" onClick={() => say(word, 0.7)}>🔊 {word}</button>}
        </div>
        <div className="sd-vgrid">
          <div className="sd-vcol">
            <MorphTongue from={from} to={to} k={k} loop rooms={!g} />
            <p className="sd-vcap">{g ? <>A <b>gliding vowel</b>: the tongue slides {g[2]}. <span lang="ja">舌がすべって動く母音。</span></> : <>The <b>whole tongue</b> moves: watch the hump. <span lang="ja">舌全体が動くよ。</span></>}</p>
          </div>
          <div className="sd-vcol">
            <div className="sd-mapbox small"><VowelMapSVG spots={g ? [g[0], g[1]] : MAPKEYS} names={g ? { [g[0]]: g[2].split(' → ')[0], [g[1]]: g[2].split(' → ')[1] } : names} hi={g ? [g[1]] : [v]} glide={g ? [g[0], g[1]] : null} /></div>
            {!g && <RoomBottle v={v} />}
          </div>
        </div>
        {S && <div className="sd-vtext"><p>👅 {S.focus}</p><p>⚠️ <b>Watch out:</b> {S.habit}. ✅ {S.fix}</p></div>}
        {g && <div className="sd-vtext"><p>👅 Start at the first shape and glide to the second. Don’t stop in the middle! <span lang="ja">止まらずにすべらせよう。</span></p></div>}
        {info && <p className="sd-vtext" lang="ja">{info.ja}</p>}
      </div>
    </Zoomable>
  );
}

/** Two vowels side by side (Ship or Sheep). The tongue moves back and forth between them. */
export function VowelCompare({ a, b, wa, wb, V }: { a: string; b: string; wa: string; wb: string; V: VInfo }) {
  const A = shapeOf(GLIDE[a] ? GLIDE[a][0] : a), B = shapeOf(GLIDE[b] ? GLIDE[b][0] : b);
  const [k, setK] = useState(0);
  if (!A || !B) return null;
  const diffs: string[] = [];
  const len = (x: string) => /ː/.test(x) ? 'long' : GLIDE[x] ? 'gliding' : 'short';
  if (len(a) !== len(b)) diffs.push(`Length: “${wa}” is ${len(a)}, “${wb}” is ${len(b)}.`);
  if (Math.abs(A.jaw - B.jaw) > .15) diffs.push(`Jaw: opens more for “${A.jaw > B.jaw ? wa : wb}”.`);
  if (Math.abs(A.y - B.y) > 10) diffs.push(`Tongue height: higher for “${A.y < B.y ? wa : wb}”.`);
  if (Math.abs(A.x - B.x) > 10) diffs.push(`Front or back: “${A.x < B.x ? wa : wb}” is more to the front.`);
  if (Math.abs(A.round - B.round) > .3) diffs.push(`Lips: rounder for “${A.round > B.round ? wa : wb}”.`);
  if (GLIDE[a] || GLIDE[b]) diffs.push(`“${GLIDE[a] ? wa : wb}” slides (${(GLIDE[a] || GLIDE[b])[2]}); the other one stays still.`);
  const spots = [GLIDE[a] ? GLIDE[a][0] : a, GLIDE[b] ? GLIDE[b][0] : b];
  const names: Record<string, string> = { [spots[0]]: wa, [spots[1]]: wb };
  return (
    <Zoomable title={`${wa} / ${wb}`}>
      <div className="sd-vpanel">
        <div className="sd-vhead"><span className="sd-vsym">/{a}/ ↔ /{b}/</span><button className="sd-vbtn" onClick={() => say(wa, 0.7)}>🔊 {wa}</button><button className="sd-vbtn" onClick={() => say(wb, 0.7)}>🔊 {wb}</button><button className="sd-vbtn" onClick={() => setK(x => x + 1)}>↺ Replay</button></div>
        <div className="sd-vgrid">
          <div className="sd-vcol"><MorphTongue from={A} to={B} loop k={k} ghost /><p className="sd-vcap">Pink = “{wa}” moving to “{wb}” · dashed line = “{wb}”. <span lang="ja">舌の動きをくらべよう。</span></p></div>
          <div className="sd-vcol"><div className="sd-mapbox small"><VowelMapSVG spots={spots} names={names} hi={spots} glide={GLIDE[b] ? GLIDE[b].slice(0, 2) : GLIDE[a] ? GLIDE[a].slice(0, 2) : null} /></div></div>
        </div>
        <ul className="sd-vdiff">{diffs.map((d, i) => <li key={i}>{d}</li>)}</ul>
        {V[a] && V[b] && <p className="sd-vtext"><b>{V[a].key}</b>: {V[a].tip} · <b>{V[b].key}</b>: {V[b].tip}</p>}
      </div>
    </Zoomable>
  );
}

/* ---------- breeze lanes (The Sound Forge · Battle Zones) ----------
   mode: stop (trapped, then POP) · fric (squeezed: wavy) · fricw (wider gap, big waves) · nasal (out of the nose) · side (around a stone) · float (glides, nothing touches) · breath (just air) · affr (pop then hiss) */
export type Lane = { ipa: string; word: string; mode: string; buzz: boolean; title: string };
export const BREEZE: Record<string, { mode: string; buzz: boolean; title: string }> = {
  p: { mode: 'stop', buzz: false, title: 'Lip door slams… POP!' }, b: { mode: 'stop', buzz: true, title: 'Lip door slams… POP, with buzz' },
  t: { mode: 'stop', buzz: false, title: 'Tongue taps the ridge… POP!' }, d: { mode: 'stop', buzz: true, title: 'Tongue taps… POP, with buzz' },
  k: { mode: 'stop', buzz: false, title: 'Back of the tongue blocks… POP!' }, g: { mode: 'stop', buzz: true, title: 'Back of the tongue blocks… POP, with buzz' },
  f: { mode: 'fric', buzz: false, title: 'Teeth on lip: air squeezes out' }, v: { mode: 'fric', buzz: true, title: 'Teeth on lip: buzzing air squeezes out' },
  'θ': { mode: 'fricw', buzz: false, title: 'Tongue peeks out: soft air slides by' }, 'ð': { mode: 'fricw', buzz: true, title: 'Tongue peeks out, with buzz' },
  s: { mode: 'fric', buzz: false, title: 'Snake: a pin-hole hiss' }, z: { mode: 'fric', buzz: true, title: 'Bee: a pin-hole buzz' },
  'ʃ': { mode: 'fricw', buzz: false, title: 'Hushing giant: wide gap, round lips' }, 'ʒ': { mode: 'fricw', buzz: true, title: 'Hush with a buzz' },
  'tʃ': { mode: 'affr', buzz: false, title: 'Slam, then hush: quiet snow' }, 'dʒ': { mode: 'affr', buzz: true, title: 'Slam, then hush: rumbling thunder' },
  h: { mode: 'breath', buzz: false, title: 'Just a breath: nothing squeezes' },
  m: { mode: 'nasal', buzz: true, title: 'Lips shut: air hums out of the nose' }, n: { mode: 'nasal', buzz: true, title: 'Tongue up: air hums out of the nose' }, 'ŋ': { mode: 'nasal', buzz: true, title: 'Back of the tongue up: nose hum' },
  l: { mode: 'side', buzz: true, title: 'A stone in the river: air flows around the sides' }, r: { mode: 'float', buzz: true, title: 'A floating leaf: nothing touches' },
  w: { mode: 'float', buzz: true, title: 'Round lip tunnel: a smooth glide' }, j: { mode: 'float', buzz: true, title: 'A smooth glide into the vowel' },
};
export const laneFor = (ipa: string, word: string): Lane | null => { const b = BREEZE[ipa]; return b ? { ipa, word, ...b } : null; };
/* 11 Nov 2026: every part of the air-road picture now carries a number badge (①②③…) and the
   same number appears in <LaneKey/> below, so a child can match picture → words. `marks={false}`
   draws the plain picture (used by the little key icons so they stay clean). */
export const LANE_PART = { road: 1, voice: 2, air: 3, block: 4, pop: 5, nose: 6 } as const;
function Badge({ x, y, n, on = false }: { x: number; y: number; n: number; on?: boolean }) {
  return <g className={'sd-bz-badge' + (on ? ' on' : '')} pointerEvents="none"><circle cx={x} cy={y} r="7.4" /><text x={x} y={y + 3.4} textAnchor="middle">{n}</text></g>;
}
/** One air road. `mode`: stop · fric · fricw · affr · nasal · side · float · breath · open (vowels).
 *  `gap` (0–3) overrides how wide the doorway is, for the Gap Slider. `hi` lights one numbered part. */
export function LaneSVG({ l, marks = true, hi = 0, gap = -1 }: { l: Lane; marks?: boolean; hi?: number; gap?: number }) {
  const m = l.mode; const dots = Array.from({ length: 7 }, (_, i) => i);
  const cls = m === 'side' ? (i: number) => 'sd-bz-dot sd-bz-side' + (i % 2 ? 'u' : 'd') : () => 'sd-bz-dot sd-bz-' + (m === 'open' ? 'float' : m);
  const P = LANE_PART; const blocky = m === 'stop' || m === 'affr' || m === 'fric' || m === 'fricw' || m === 'nasal' || m === 'side';
  /* gap slider: 0 = shut, 1 = pin-hole, 2 = wide, 3 = open road */
  const gh = gap < 0 ? null : [17, 14, 9, 0][gap];
  return (
    <svg viewBox="0 0 320 76" className={'sd-lane' + (m === 'open' ? ' open' : '')} role="img" aria-label={l.title}>
      <rect x="40" y="18" width="270" height="34" rx="17" className={'sd-bz-tube' + (hi === P.road ? ' hi' : '')} />
      {m === 'open' && <path d="M40 24 Q175 12 308 22 M40 46 Q175 58 308 48" className="sd-bz-free" />}
      {m === 'nasal' && <path d="M140 18 L140 8 L310 8" className={'sd-bz-nose' + (hi === P.nose ? ' hi' : '')} />}
      {gh !== null
        ? gh > 0 && <g className={'sd-bz-wall' + (hi === P.block ? ' hi' : '')}><rect x="166" y="18" width="8" height={gh} /><rect x="166" y={52 - gh} width="8" height={gh} /></g>
        : <>
          {(m === 'stop' || m === 'affr') && <rect x="166" y="18" width="8" height="34" rx="2" className={'sd-bz-door' + (hi === P.block ? ' hi' : '')} />}
          {(m === 'fric' || m === 'affr') && <g className={'sd-bz-wall' + (hi === P.block ? ' hi' : '')}><rect x="166" y="18" width="8" height="14" /><rect x="166" y="38" width="8" height="14" /></g>}
          {m === 'fricw' && <g className={'sd-bz-wall' + (hi === P.block ? ' hi' : '')}><rect x="166" y="18" width="8" height="10" /><rect x="166" y="42" width="8" height="10" /></g>}
          {m === 'nasal' && <rect x="166" y="18" width="8" height="34" rx="2" className={'sd-bz-wall-r' + (hi === P.block ? ' hi' : '')} />}
          {m === 'side' && <circle cx="170" cy="35" r="9" className={'sd-bz-stone' + (hi === P.block ? ' hi' : '')} />}
        </>}
      {(m === 'stop' || m === 'affr') && <text x="186" y="26" className="sd-bz-boom">💥</text>}
      <g className={'sd-bz-throat' + (l.buzz ? ' buzz' : '') + (hi === P.voice ? ' hi' : '')}><circle cx="20" cy="35" r="13" /><path d="M11 35 q3 -6 6 0 q3 6 6 0 q3 -6 6 0" /></g>
      {dots.map(i => <circle key={i} cx="44" cy="35" r="4" className={cls(i) + (l.buzz ? ' buzz' : '') + (hi === P.air ? ' hi' : '')} style={{ animationDelay: (i * 0.37).toFixed(2) + 's' }} />)}
      {marks && <>
        <Badge x={20} y={9} n={P.voice} on={hi === P.voice} />
        <Badge x={56} y={66} n={P.air} on={hi === P.air} />
        <Badge x={290} y={66} n={P.road} on={hi === P.road} />
        {(blocky || (gh !== null && gh > 0)) && <Badge x={170} y={66} n={P.block} on={hi === P.block} />}
        {(m === 'stop' || m === 'affr') && <Badge x={206} y={14} n={P.pop} on={hi === P.pop} />}
        {m === 'nasal' && <Badge x={262} y={20} n={P.nose} on={hi === P.nose} />}
      </>}
    </svg>
  );
}
/* ---------- the picture key: what every mark on the air road means ----------
   Asked for on 11 Nov 2026: a child must be able to read the diagram on their own. */
type KeyPart = { n: number; icon: string; en: string; ja: string; feel?: string };
export const LANE_KEY: KeyPart[] = [
  { n: LANE_PART.road, icon: 'road', en: 'The air road. Your breath starts at the throat (left) and leaves at the lips (right). Every sound is a trip down this road.', ja: '息（いき）の道。左が のど、右が くちびる。' },
  { n: LANE_PART.voice, icon: 'voice', en: 'Your voice box, down in your throat. The squiggle is two little rubber bands shaking. GOLD and shaking = the buzz is ON (b, v, z, m and every vowel). GREY and still = no buzz (p, f, s, sh).', ja: '声（こえ）のはこ。金色でふるえていたら「ブーン」がON。灰色なら息だけ。', feel: 'Put two fingers on your throat. Say “sss”… then “zzz”. Only zzz tickles!  のどに指をあてて、スー→ズーと言ってみよう。' },
  { n: LANE_PART.air, icon: 'air', en: 'Puffs of air, moving left to right. Blue puffs are quiet breath; gold puffs are buzzing voice. Watch what they do in the middle — that is the whole secret of the sound.', ja: '息のつぶ。青＝息だけ、金＝声つき。' },
  { n: LANE_PART.block, icon: 'block', en: 'The roadblock. Something in your mouth — your lips, your teeth or your tongue — pushes into the road. The space left between the two brown blocks is the doorway: a hair-thin doorway makes a sharp hiss (s), a wider one makes soft air (th), and no doorway at all traps the air completely (p, t, k).', ja: 'じゃまをするもの（くちびる・歯・舌）。すきまが小さい＝するどい「スー」、大きい＝やわらかい息、ゼロ＝息が止まる。', feel: 'Hold your hand in front of your mouth. “sss” feels like a thin cold jet. “th” feels wide and warm.  手を口の前に。スーは細くつめたい、THは広くあたたかい。' },
  { n: LANE_PART.pop, icon: 'pop', en: 'The pop. The door was shut, the air piled up behind it — and now it bursts open. That little explosion is the whole sound of p, b, t, d, k and g.', ja: 'ポン！ とじたドアが開いて、たまった息がはじける。', feel: 'Hold a small piece of tissue in front of your lips and say “pen”. It should jump.  ティッシュを口の前に。「pen」でゆれたら成功！' },
  { n: LANE_PART.nose, icon: 'nose', en: 'The nose road. The mouth is completely shut, so the air turns upward and leaves through your nose instead. That is m, n and ng.', ja: '鼻（はな）の道。口はとじて、息は鼻からでる。', feel: 'Hum “mmm”, then pinch your nose. The sound stops — proof the air was going that way!  「ンー」と言いながら鼻をつまむと止まる。' },
];
const KEY_ICON: Record<string, any> = {
  road: <svg viewBox="0 0 60 30" className="sd-kicon"><rect x="4" y="8" width="52" height="14" rx="7" className="sd-bz-tube" /></svg>,
  voice: <svg viewBox="0 0 60 30" className="sd-kicon"><g className="sd-bz-throat buzz"><circle cx="30" cy="15" r="11" /><path d="M22 15 q2.7 -5 5.3 0 q2.7 5 5.3 0 q2.7 -5 5.3 0" /></g></svg>,
  air: <svg viewBox="0 0 60 30" className="sd-kicon">{[0, 1, 2].map(i => <circle key={i} cx={14 + i * 16} cy="15" r="4.5" className="sd-kdot" />)}</svg>,
  block: <svg viewBox="0 0 60 30" className="sd-kicon"><rect x="4" y="8" width="52" height="14" rx="7" className="sd-bz-tube" /><g className="sd-bz-wall"><rect x="27" y="8" width="7" height="5" /><rect x="27" y="17" width="7" height="5" /></g></svg>,
  pop: <svg viewBox="0 0 60 30" className="sd-kicon"><rect x="4" y="8" width="52" height="14" rx="7" className="sd-bz-tube" /><rect x="20" y="8" width="7" height="14" rx="2" className="sd-bz-door" style={{ animation: 'none' }} /><text x="36" y="21" fontSize="13">💥</text></svg>,
  nose: <svg viewBox="0 0 60 30" className="sd-kicon"><rect x="4" y="12" width="52" height="12" rx="6" className="sd-bz-tube" /><path d="M26 12 L26 5 L56 5" className="sd-bz-nose" /></svg>,
};
/** “What is this picture?” — the decoder for the air road. Closed by default; one tap opens it. */
export function LaneKey({ show = [] as number[], startOpen = false }: { show?: number[]; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const parts = LANE_KEY.filter(p => !show.length || show.includes(p.n));
  return (
    <div className="sd-key">
      <button className="sd-keybtn" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        🔎 What is this picture? <span lang="ja">この絵（え）のいみは？</span> <span className="sd-keyarrow">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="sd-keybody">
        <p className="sd-keylead">This is your mouth, drawn flat — like a road seen from the side. <b>Air drives down the road from your throat to your lips.</b> Every number below is one thing on the road. <span lang="ja">口の中を横から見た「息の道」だよ。番号を見てみよう。</span></p>
        <ul className="sd-keylist">
          {parts.map(p => (
            <li key={p.n}>
              <span className="sd-kn">{p.n}</span>
              {KEY_ICON[p.icon]}
              <span className="sd-ktext"><b>{p.en}</b><br /><span lang="ja">{p.ja}</span>{p.feel && <><br /><span className="sd-kfeel">✋ Try it: {p.feel}</span></>}</span>
            </li>
          ))}
        </ul>
        <p className="sd-keyfoot">🌸 <b>Vowels</b> (a, e, i, o, u) have an <b>empty road</b> — nothing blocks them, so the air flows free and the buzz is always on. 🔥 <b>Consonants</b> put something in the road. That is the whole difference! <span lang="ja">母音＝道はカラッポ。子音＝道に何かおく。</span></p>
      </div>}
    </div>
  );
}
export function BreezeLanes({ lanes, note = '', showKey = true }: { lanes: Lane[]; note?: string; showKey?: boolean }) {
  return (
    <div className="sd-lanes">
      {lanes.map((l, i) => (
        <div key={i} className="sd-lanerow">
          <button className="sd-vbtn sd-lanebtn" onClick={() => say(l.word, 0.7)}><b>/{l.ipa}/</b> {l.word} 🔊</button>
          <LaneSVG l={l} />
          <span className="sd-lanecap">{l.title} · {l.buzz ? '🐝 buzz' : '🤫 no buzz'}</span>
        </div>
      ))}
      {note && <p className="sd-vtext">{note}</p>}
      {showKey && <LaneKey show={keyPartsFor(lanes)} />}
    </div>
  );
}
/** Only explain the marks that are actually on screen. */
export function keyPartsFor(lanes: Lane[]): number[] {
  const P = LANE_PART; const out = new Set<number>([P.road, P.voice, P.air]);
  lanes.forEach(l => {
    if (['stop', 'affr', 'fric', 'fricw', 'nasal', 'side'].includes(l.mode)) out.add(P.block);
    if (l.mode === 'stop' || l.mode === 'affr') out.add(P.pop);
    if (l.mode === 'nasal') out.add(P.nose);
  });
  return [...out];
}
