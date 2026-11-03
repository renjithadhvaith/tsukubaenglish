// @ts-nocheck -- art file (SVG builders); checked by the Learning Hub tests (build + Chromium)
/* ✂️ Paper art for 📖 Paper Peek Comics (v36, 2026-11). Our own drawings, made in code:
   every shape is "cut" with slightly wobbly scissors (seeded, so it never changes), has a pale cut edge,
   sits on its own depth layer (z: -1 back … +1 front) and gets a soft paper shadow.
   Look: paper cut-out / collage, flat colourful paper tones, handmade texture, gentle stop-motion (steps()).
   A scene = { w, h, layers: [{ z, node }] }. The viewer (papercomic.tsx) moves each layer by its z when you tilt. */
import type { ReactNode } from 'react';

/* ---------- seeded scissors ---------- */
function rng(seed: number) { let s = (seed * 9301 + 49297) >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
type Pt = [number, number];
const f = (n: number) => Math.round(n * 10) / 10;
/** smooth closed shape through points (Catmull-Rom → Bézier) */
function smooth(p: Pt[]): string {
  const n = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
/** organic blob (ellipse cut by hand) */
export function blob(cx: number, cy: number, rx: number, ry: number, seed = 1, amt = 0.06, n = 12): string {
  const r = rng(seed); const p: Pt[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const k = 1 + (r() - 0.5) * 2 * amt; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  return smooth(p);
}
/** straight scissor cuts: each edge split into short snips with a small wobble */
export function cut(pts: Pt[], seed = 1, amt = 1.1, seg = 16, closed = true): string {
  const r = rng(seed); let d = '';
  const n = pts.length; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = pts[i], b = pts[(i + 1) % n]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.max(1, Math.round(len / seg));
    const nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
    for (let j = 0; j < k; j++) {
      const t = j / k; const w = j === 0 ? 0 : (r() - 0.5) * 2 * amt;
      const x = a[0] + (b[0] - a[0]) * t + nx * w, y = a[1] + (b[1] - a[1]) * t + ny * w;
      d += (d ? 'L' : 'M') + f(x) + ' ' + f(y);
    }
  }
  if (!closed) d += 'L' + f(pts[n - 1][0]) + ' ' + f(pts[n - 1][1]);
  return d + (closed ? 'Z' : '');
}
/** rounded rectangle, scissor-cut */
export function rr(x: number, y: number, w: number, h: number, rad = 6, seed = 1, amt = 0.9): string {
  const p: Pt[] = []; const c = Math.min(rad, w / 2, h / 2); const st = 4;
  const arc = (cx: number, cy: number, a0: number) => { for (let i = 0; i <= st; i++) { const a = a0 + (i / st) * Math.PI / 2; p.push([cx + Math.cos(a) * c, cy + Math.sin(a) * c]); } };
  arc(x + w - c, y + c, -Math.PI / 2); arc(x + w - c, y + h - c, 0); arc(x + c, y + h - c, Math.PI / 2); arc(x + c, y + c, Math.PI);
  return cut(p, seed, amt, 18);
}
/** wavy band (sea, hills): top edge is a wave, bottom is the panel floor */
export function band(x0: number, x1: number, y: number, amp: number, waves: number, bottom: number, seed = 1, phase = 0): string {
  const r = rng(seed); const p: Pt[] = [];
  const steps = Math.max(8, waves * 6);
  for (let i = 0; i <= steps; i++) { const t = i / steps; const x = x0 + (x1 - x0) * t; p.push([x, y + Math.sin(t * waves * Math.PI * 2 + phase) * amp + (r() - 0.5) * amp * 0.25]); }
  let d = 'M' + f(x0) + ' ' + f(bottom) + 'L' + f(p[0][0]) + ' ' + f(p[0][1]);
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; }
  return d + 'L' + f(x1) + ' ' + f(bottom) + 'Z';
}

/* ---------- a piece of paper ---------- */
const EDGE = '#FFFBF2';
/** paper piece: fill + pale cut edge; sh = a small cast shadow under it (collage depth) */
export function P({ d, c, sh = false, o, cls, op }: { d: string; c: string; sh?: boolean; o?: number; cls?: string; op?: number }) {
  return (<g className={cls} opacity={op}>
    {sh && <path d={d} fill="#3a2410" opacity={o ?? 0.16} transform="translate(1.6 2.4)" />}
    <path d={d} fill={c} stroke={EDGE} strokeOpacity={0.75} strokeWidth={1.3} strokeLinejoin="round" />
  </g>);
}
const L = (d: string, c: string, w = 2) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

/* ---------- colours: flat paper tones ---------- */
export const C = {
  cream: '#F4E4C9', paper: '#FBF6EC', sky: '#BFE3F5', sky2: '#A6D3EE', blue: '#3E6FB0', tsukuba: '#7F7BBE', tsukuba2: '#9A97CF',
  wood: '#C98B55', wood2: '#A86C3A', wood3: '#E0AE74', red: '#D9443B', red2: '#B23129', navy: '#2E3F73', navy2: '#24345F',
  green: '#6DBE7C', green2: '#4E9E60', leaf: '#5E9E52', leaf2: '#7DB868', grass: '#8CC66D', sand: '#E6C98F', tan: '#D9B77E', olive: '#A7B86A',
  sea: '#4FA3D1', sea2: '#3B86BF', sea3: '#2E6EA6', foam: '#F2FAFF', yellow: '#F6C84C', orange: '#F29A4A', pink: '#F7C9C4', pink2: '#F29B9B',
  skinM: '#F4C9A8', skinS: '#E8B48B', skinL: '#B97A56', hair: '#2B2320', hairL: '#3A2A22', white: '#FFFFFF', grey: '#9AA3B5', dark: '#2B2F3A', board: '#2F5E4E',
};

/* ---------- a paper doll (full body). Feet at (x, y), about h tall. ---------- */
type Who = 'mei' | 'sora' | 'lina' | 'mom' | 'kid1' | 'kid2';
type PersonP = { x: number; y: number; h?: number; who: Who; flip?: boolean; armL?: number; armR?: number; animL?: string; animR?: string; mouth?: 'smile' | 'open' | 'o' | 'flat' | 'sad'; look?: number; boil?: boolean; sit?: boolean; seed?: number; holdR?: ReactNode; holdL?: ReactNode };
const LOOKS: Record<Who, { skin: string; hair: string; top: string; top2: string; bottom: string; legs: string; shoe: string; style: 'bob' | 'short' | 'braids' | 'pony' | 'curly'; dress?: boolean; collar?: boolean; hood?: boolean }> = {
  mei: { skin: C.skinM, hair: C.hair, top: C.navy, top2: C.white, bottom: C.navy2, legs: C.skinM, shoe: '#5B3A29', style: 'bob', collar: true },
  sora: { skin: C.skinS, hair: C.hairL, top: C.green, top2: C.green2, bottom: '#56627E', legs: '#56627E', shoe: '#E9E4DA', style: 'short', hood: true },
  lina: { skin: C.skinL, hair: '#1E1612', top: C.yellow, top2: C.orange, bottom: C.yellow, legs: C.skinL, shoe: '#8A4B2A', style: 'braids', dress: true },
  mom: { skin: C.skinL, hair: '#1E1612', top: '#8E6BB8', top2: '#6E4F99', bottom: '#8E6BB8', legs: C.skinL, shoe: '#5B3A29', style: 'pony', dress: true },
  kid1: { skin: '#C58B63', hair: '#1E1612', top: '#E8857A', top2: '#C8665C', bottom: '#5C6B8A', legs: '#5C6B8A', shoe: '#6B4A33', style: 'short' },
  kid2: { skin: '#A86F4C', hair: '#1E1612', top: '#7FB6E0', top2: '#5E97C5', bottom: '#7FB6E0', legs: '#A86F4C', shoe: '#6B4A33', style: 'pony', dress: true },
};
function Arm({ sx, sy, ang, len, col, skin, anim, sd }: { sx: number; sy: number; ang: number; len: number; col: string; skin: string; anim?: string; sd: number }) {
  return (<g transform={`translate(${sx} ${sy}) rotate(${ang})`}>
    <g className={anim}>
      <P d={rr(-4, -3, 8.5, len * 0.62, 4, sd)} c={col} sh />
      <P d={rr(-3.2, len * 0.5, 6.6, len * 0.42, 3.2, sd + 1)} c={skin} />
      <P d={blob(0.2, len * 0.95, 4.6, 4.4, sd + 2)} c={skin} />
    </g>
  </g>);
}
export function Person(pp: PersonP) {
  const { x, y, h = 140, who, flip = false, armL = 12, armR = -12, animL, animR, mouth = 'smile', look = 0, boil = true, sit = false, seed = 3 } = pp;
  const K = LOOKS[who]; const s = h / 125; const sd = seed * 31;
  const legH = sit ? 0 : 40;
  const hipY = -legH - 2;
  const bodyTop = hipY - 36;
  const headY = bodyTop - 17;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={boil ? 'pc-boil' : undefined} style={{ animationDelay: (-(seed % 5) * 0.11) + 's' }}>
        {/* shadow on the floor */}
        {!sit && <ellipse cx={0} cy={1} rx={22} ry={3.6} fill="#3a2410" opacity={0.14} />}
        {/* legs + shoes */}
        {!sit && <>
          <P d={rr(-10, hipY + 2, 8, legH, 3, sd + 3)} c={K.legs} sh />
          <P d={rr(2, hipY + 2, 8, legH, 3, sd + 4)} c={K.legs} sh />
          <P d={blob(-6.5, -2, 8, 4.2, sd + 5)} c={K.shoe} />
          <P d={blob(6.8, -2, 8, 4.2, sd + 6)} c={K.shoe} />
        </>}
        {/* back arm */}
        <Arm sx={11} sy={bodyTop + 6} ang={armR} len={34} col={K.top} skin={K.skin} anim={animR} sd={sd + 7} />
        {/* skirt / trousers / dress */}
        {K.dress
          ? <P d={cut([[-13, bodyTop + 4], [13, bodyTop + 4], [19, hipY + 10], [-19, hipY + 10]], sd + 8, 0.8)} c={K.bottom} sh />
          : K.collar
            ? <P d={cut([[-15, hipY - 6], [15, hipY - 6], [20, hipY + 13], [-20, hipY + 13]], sd + 8, 0.8)} c={K.bottom} sh />
            : <P d={rr(-13, hipY - 6, 26, 12, 3, sd + 8)} c={K.bottom} sh />}
        {K.dress && <P d={cut([[-18, hipY + 6], [18, hipY + 6], [19, hipY + 10], [-19, hipY + 10]], sd + 9, 0.5)} c={K.top2} />}
        {K.collar && <>{[-12, -5, 2, 9].map((px, i) => <path key={i} d={`M${px} ${hipY - 4}L${px - 1.5} ${hipY + 11}`} stroke="#1B2850" strokeWidth={0.9} opacity={0.6} />)}</>}
        {/* body */}
        <P d={rr(-14, bodyTop, 28, hipY - bodyTop + (K.dress ? 2 : 0), 7, sd + 10)} c={K.top} sh />
        {K.collar && <>
          <P d={cut([[-13, bodyTop + 1], [13, bodyTop + 1], [6, bodyTop + 13], [0, bodyTop + 9], [-6, bodyTop + 13]], sd + 11, 0.6)} c={K.top2} />
          <P d={cut([[-4, bodyTop + 9], [4, bodyTop + 9], [6, bodyTop + 18], [0, bodyTop + 14], [-6, bodyTop + 18]], sd + 12, 0.4)} c={C.red} />
        </>}
        {K.hood && <>
          <P d={blob(0, bodyTop + 2, 13, 5, sd + 13)} c={K.top2} />
          <P d={rr(-9, hipY - 15, 18, 8, 3, sd + 14)} c={K.top2} />
          <path d={`M-3 ${bodyTop + 5}l-1 8M3 ${bodyTop + 5}l1 8`} stroke={C.white} strokeWidth={1.2} strokeLinecap="round" />
        </>}
        {/* neck + head */}
        <P d={rr(-3.5, bodyTop - 5, 7, 7, 2, sd + 15)} c={K.skin} />
        {(K.style === 'bob') && <P d={cut([[-17, headY - 6], [17, headY - 6], [18, headY + 14], [-18, headY + 14]], sd + 16, 0.7)} c={K.hair} sh />}
        {K.style === 'braids' && <>
          <P d={rr(-19, headY - 2, 6, 30, 3, sd + 17)} c={K.hair} sh /><P d={rr(13, headY - 2, 6, 30, 3, sd + 18)} c={K.hair} sh />
          <P d={blob(-16, headY + 29, 3.6, 3, sd + 19)} c={C.red} /><P d={blob(16, headY + 29, 3.6, 3, sd + 20)} c={C.red} />
        </>}
        {K.style === 'pony' && <P d={blob(15, headY + 4, 6, 9, sd + 21)} c={K.hair} sh />}
        <g transform={`rotate(${look} 0 ${headY + 10})`}>
          <P d={blob(0, headY, 15.5, 16.5, sd + 22, 0.035)} c={K.skin} sh />
          {/* hair on top */}
          {K.style === 'bob' && <P d={cut([[-17, headY + 2], [-15, headY - 13], [-6, headY - 18], [8, headY - 18], [16, headY - 11], [17, headY + 2], [9, headY - 6], [-2, headY - 7], [-9, headY - 3]], sd + 23, 0.6)} c={K.hair} />}
          {K.style === 'short' && <P d={cut([[-16, headY - 1], [-14, headY - 14], [-4, headY - 19], [9, headY - 18], [16, headY - 9], [16, headY - 2], [10, headY - 8], [2, headY - 6], [-6, headY - 9], [-11, headY - 5]], sd + 24, 0.7)} c={K.hair} />}
          {(K.style === 'braids' || K.style === 'pony') && <P d={cut([[-16, headY], [-13, headY - 13], [-3, headY - 18], [9, headY - 17], [16, headY - 6], [15, headY], [8, headY - 7], [-1, headY - 9], [-10, headY - 6]], sd + 25, 0.6)} c={K.hair} />}
          {/* face */}
          <g className="pc-blink" style={{ animationDelay: (-(seed % 7) * 0.7) + 's' }}>
            <ellipse cx={-5.6} cy={headY + 2} rx={1.8} ry={2.3} fill="#231915" />
            <ellipse cx={5.6} cy={headY + 2} rx={1.8} ry={2.3} fill="#231915" />
          </g>
          <circle cx={-9.5} cy={headY + 7.5} r={2.8} fill={C.pink2} opacity={0.75} />
          <circle cx={9.5} cy={headY + 7.5} r={2.8} fill={C.pink2} opacity={0.75} />
          {mouth === 'smile' && L(`M-3.6 ${headY + 8.5}Q0 ${headY + 12} 3.6 ${headY + 8.5}`, '#6B2E26', 1.5)}
          {mouth === 'flat' && L(`M-3 ${headY + 10}L3 ${headY + 10}`, '#6B2E26', 1.5)}
          {mouth === 'sad' && L(`M-3.4 ${headY + 11}Q0 ${headY + 8.6} 3.4 ${headY + 11}`, '#6B2E26', 1.5)}
          {mouth === 'open' && <path d={`M-4 ${headY + 8.2}Q0 ${headY + 15.5} 4 ${headY + 8.2}Z`} fill="#7A2C2A" />}
          {mouth === 'o' && <ellipse cx={0} cy={headY + 10} rx={2.2} ry={2.8} fill="#7A2C2A" />}
        </g>
        {/* front arm (+ what it holds) */}
        <Arm sx={-11} sy={bodyTop + 6} ang={armL} len={34} col={K.top} skin={K.skin} anim={animL} sd={sd + 26} />
        {pp.holdL}{pp.holdR}
      </g>
    </g>
  );
}

/* ---------- props ---------- */
/** the red school backpack (randoseru) */
export function Randoseru({ x, y, s = 1, open = false, seed = 5, rot = 0 }: { x: number; y: number; s?: number; open?: boolean; seed?: number; rot?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-24, -28, 48, 52, 10, seed)} c={C.red} sh o={0.22} />
    {!open && <P d={cut([[-25, -30], [25, -30], [25, 6], [12, 14], [-12, 14], [-25, 6]], seed + 1, 0.6)} c={C.red2} />}
    {!open && <P d={rr(-5, 4, 10, 8, 2, seed + 2)} c="#E9C46A" />}
    {open && <P d={cut([[-25, -30], [25, -30], [27, -52], [-27, -52]], seed + 3, 0.6)} c={C.red2} sh />}
    <path d="M-18 -18H18" stroke="#FFD9D2" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.8} />
  </g>);
}
export function Star({ x, y, r = 11, seed = 2, cls }: { x: number; y: number; r?: number; seed?: number; cls?: string }) {
  const p: Pt[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const k = i % 2 ? 0.46 : 1; p.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); }
  return <P d={cut(p, seed, 0.5, 30)} c={C.yellow} sh o={0.25} cls={cls} />;
}
/** the hidden peek star (tap it!) */
export function PeekStar({ x, y }: { x: number; y: number }) {
  return (<g transform={`translate(${x} ${y})`}><g className="pc-peek" data-peek="1">
    <circle r={17} fill="#FFF6C9" opacity={0.85} className="pc-peek-halo" />
    <Star x={0} y={0} r={12} seed={77} />
    <circle r={20} fill="transparent" />
  </g></g>);
}
function Cloud({ x, y, s = 1, seed = 1, cls }: { x: number; y: number; s?: number; seed?: number; cls?: string }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}>
    <P d={blob(0, 0, 26, 11, seed)} c={C.white} sh o={0.08} /><P d={blob(-12, -7, 13, 10, seed + 1)} c={C.white} /><P d={blob(9, -9, 15, 12, seed + 2)} c={C.white} />
  </g></g>);
}
/** Mount Tsukuba: the twin peaks (Nantai and Nyotai) */
function Tsukuba({ x0, x1, y, h, c = C.tsukuba, seed = 4 }: { x0: number; x1: number; y: number; h: number; c?: string; seed?: number }) {
  const w = x1 - x0;
  const pts: Pt[] = [[x0, y], [x0 + w * 0.22, y - h * 0.45], [x0 + w * 0.36, y - h * 0.92], [x0 + w * 0.42, y - h * 0.98], [x0 + w * 0.5, y - h * 0.78], [x0 + w * 0.58, y - h], [x0 + w * 0.65, y - h * 0.9], [x0 + w * 0.82, y - h * 0.4], [x1, y]];
  return <P d={cut(pts, seed, 1, 14)} c={c} />;
}
function Window({ x, y, w, h, seed = 3, children }: { x: number; y: number; w: number; h: number; seed?: number; children?: ReactNode }) {
  return (<g>
    <P d={rr(x - 7, y - 7, w + 14, h + 14, 5, seed)} c={C.paper} sh />
    <P d={rr(x, y, w, h, 3, seed + 1)} c={C.sky} />
    <svg x={x} y={y} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} overflow="hidden">{children}</svg>
    <path d={`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`} stroke={C.paper} strokeWidth={4} />
  </g>);
}
function Tree({ x, y, s = 1, seed = 1, c = C.leaf, cls }: { x: number; y: number; s?: number; seed?: number; c?: string; cls?: string }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}>
    <P d={cut([[-6, 0], [6, 0], [4, -48], [-4, -48]], seed, 0.8)} c={C.wood2} sh />
    <P d={blob(0, -64, 34, 26, seed + 1, 0.08)} c={c} sh /><P d={blob(-18, -52, 18, 14, seed + 2)} c={C.leaf2} /><P d={blob(16, -74, 18, 14, seed + 3)} c={C.leaf2} />
  </g></g>);
}
function House({ x, y, w, h, c = '#E8C9A0', seed = 1 }: { x: number; y: number; w: number; h: number; c?: string; seed?: number }) {
  return (<g>
    <P d={rr(x, y - h, w, h, 3, seed)} c={c} sh />
    <P d={rr(x - 3, y - h - 5, w + 6, 7, 2, seed + 1)} c="#C99D6B" />
    <P d={rr(x + w * 0.38, y - h * 0.55, w * 0.24, h * 0.55, 2, seed + 2)} c="#8A5A3B" />
    <P d={rr(x + w * 0.1, y - h * 0.8, w * 0.18, h * 0.22, 2, seed + 3)} c="#7FB6E0" />
    <P d={rr(x + w * 0.72, y - h * 0.8, w * 0.18, h * 0.22, 2, seed + 4)} c="#7FB6E0" />
  </g>);
}
function Book({ x, y, w = 14, h = 20, c = C.blue, rot = 0, seed = 1 }: { x: number; y: number; w?: number; h?: number; c?: string; rot?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}><P d={rr(-w / 2, -h / 2, w, h, 2, seed)} c={c} sh /><path d={`M${-w / 2 + 3} ${-h / 2 + 3}V${h / 2 - 3}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} /></g>;
}
function Pencil({ x, y, len = 34, rot = 0, c = C.yellow, seed = 1 }: { x: number; y: number; len?: number; rot?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <P d={rr(-3, -len / 2, 6, len - 7, 1, seed)} c={c} sh />
    <P d={cut([[-3, len / 2 - 7], [3, len / 2 - 7], [0, len / 2]], seed + 1, 0.2)} c={C.wood3} />
    <P d={rr(-3, -len / 2 - 4, 6, 5, 1, seed + 2)} c={C.pink2} />
  </g>);
}
function Globe({ x, y, r = 26, seed = 9, cls }: { x: number; y: number; r?: number; seed?: number; cls?: string }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={cut([[-r * 0.5, r + 22], [r * 0.5, r + 22], [r * 0.3, r + 16], [-r * 0.3, r + 16]], seed, 0.5)} c={C.wood2} sh />
    <P d={rr(-2.5, r - 2, 5, 20, 2, seed + 1)} c={C.wood2} />
    <path d={`M${-r - 5} 0A${r + 5} ${r + 5} 0 0 1 ${r + 5} 0`} fill="none" stroke="#B9934F" strokeWidth={3} transform="rotate(-25)" />
    <g className={cls}>
      <P d={blob(0, 0, r, r, seed + 2, 0.02, 16)} c={C.sea} sh />
      <P d={blob(-r * 0.35, -r * 0.2, r * 0.32, r * 0.42, seed + 3, 0.2)} c={C.grass} />
      <P d={blob(r * 0.38, r * 0.15, r * 0.28, r * 0.36, seed + 4, 0.2)} c={C.grass} />
      <P d={blob(r * 0.05, -r * 0.62, r * 0.25, r * 0.15, seed + 5, 0.2)} c={C.grass} />
    </g>
  </g>);
}
function Plant({ x, y, s = 1, seed = 4 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="pc-sway"><P d={blob(-10, -38, 9, 20, seed, 0.1)} c={C.green2} sh /><P d={blob(8, -42, 9, 22, seed + 1, 0.1)} c={C.leaf} sh /><P d={blob(0, -52, 8, 18, seed + 2, 0.1)} c={C.leaf2} /></g>
    <P d={cut([[-16, -22], [16, -22], [12, 0], [-12, 0]], seed + 3, 0.6)} c={C.orange} sh />
  </g>);
}
const Txt = ({ x, y, s, c = '#1E2A4A', w = 700, t, anchor = 'middle' }: { x: number; y: number; s: number; c?: string; w?: number; t: string; anchor?: string }) =>
  <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={anchor} fontFamily="Fredoka, Nunito, 'Hiragino Maru Gothic ProN', sans-serif">{t}</text>;

/* ---------- props for comics 2–4 (v37: cat tour, perfect guest, sea otter) ---------- */
const CAT = { fur: '#E9A35E', fur2: '#C97B3C', belly: '#FBE3C4' };
/** a ginger paper cat: pose sit (on a step), run (with a fish in its mouth), peek (head + paws over an edge) */
function Cat({ x, y, s = 1, pose = 'sit', flip = false, fish = false, crown = false, seed = 300 }: { x: number; y: number; s?: number; pose?: 'sit' | 'run' | 'peek'; flip?: boolean; fish?: boolean; crown?: boolean; seed?: number }) {
  const face = (hx: number, hy: number) => (<g>
    <P d={cut([[hx - 15, hy - 6], [hx - 12, hy - 22], [hx - 3, hy - 11]], seed + 1, 0.4)} c={CAT.fur} sh />
    <P d={cut([[hx + 15, hy - 6], [hx + 12, hy - 22], [hx + 3, hy - 11]], seed + 2, 0.4)} c={CAT.fur} sh />
    <P d={cut([[hx - 12, hy - 9], [hx - 11, hy - 17], [hx - 6, hy - 11]], seed + 3, 0.2)} c={C.pink2} />
    <P d={cut([[hx + 12, hy - 9], [hx + 11, hy - 17], [hx + 6, hy - 11]], seed + 4, 0.2)} c={C.pink2} />
    <P d={blob(hx, hy, 17, 14.5, seed + 5, 0.04)} c={CAT.fur} sh />
    <P d={blob(hx, hy + 5, 8, 6, seed + 6, 0.06)} c={CAT.belly} />
    <path d={`M${hx - 4} ${hy - 13}l1 5M${hx} ${hy - 14}v5M${hx + 4} ${hy - 13}l-1 5`} stroke={CAT.fur2} strokeWidth={1.6} strokeLinecap="round" />
    <g className="pc-blink" style={{ animationDelay: '-1.3s' }}><ellipse cx={hx - 6} cy={hy - 1} rx={2} ry={2.6} fill="#231915" /><ellipse cx={hx + 6} cy={hy - 1} rx={2} ry={2.6} fill="#231915" /></g>
    <path d={`M${hx - 1.8} ${hy + 3}h3.6l-1.8 2.2z`} fill="#D9706B" />
    {L(`M${hx - 3} ${hy + 7}q1.5 1.6 3 0q1.5 1.6 3 0`, '#6B2E26', 1.1)}
    {L(`M${hx - 9} ${hy + 4}l-10 -2M${hx - 9} ${hy + 6}l-10 2M${hx + 9} ${hy + 4}l10 -2M${hx + 9} ${hy + 6}l10 2`, '#7A4A2A', 0.8)}
    {crown && <P d={cut([[hx - 9, hy - 14], [hx - 10, hy - 26], [hx - 5, hy - 20], [hx, hy - 28], [hx + 5, hy - 20], [hx + 10, hy - 26], [hx + 9, hy - 14]], seed + 7, 0.3)} c={C.yellow} sh />}
  </g>);
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {pose === 'sit' && <>
      <g className="pc-sway"><path d="M14 -6C34 -6 36 -26 26 -36" fill="none" stroke={CAT.fur} strokeWidth={7} strokeLinecap="round" /><path d="M14 -6C34 -6 36 -26 26 -36" fill="none" stroke={CAT.fur2} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 7" /></g>
      <P d={blob(0, -22, 19, 23, seed + 8, 0.05)} c={CAT.fur} sh />
      <P d={blob(0, -18, 9, 15, seed + 9, 0.06)} c={CAT.belly} />
      <path d="M-15 -30l6 2M-16 -22l6 1M15 -30l-6 2M16 -22l-6 1" stroke={CAT.fur2} strokeWidth={2} strokeLinecap="round" />
      <P d={blob(-7, -2, 6, 4, seed + 10)} c={CAT.belly} /><P d={blob(7, -2, 6, 4, seed + 11)} c={CAT.belly} />
      {face(0, -52)}
      {fish && <FishToy x={0} y={-2} s={0.7} rot={-8} />}
    </>}
    {pose === 'run' && <>
      <path d="M-26 -20C-42 -22 -46 -38 -38 -46" fill="none" stroke={CAT.fur} strokeWidth={7} strokeLinecap="round" />
      <P d={rr(-24, -10, 7, 14, 3, seed + 12)} c={CAT.fur2} /><P d={rr(14, -10, 7, 14, 3, seed + 13)} c={CAT.fur2} />
      <g transform="rotate(-25 -16 -6)"><P d={rr(-18, -8, 7, 16, 3, seed + 14)} c={CAT.fur} /></g><g transform="rotate(30 22 -6)"><P d={rr(20, -8, 7, 16, 3, seed + 15)} c={CAT.fur} /></g>
      <P d={blob(0, -20, 28, 13, seed + 16, 0.05)} c={CAT.fur} sh />
      <path d="M-10 -31l3 8M0 -33l1 8M10 -31l-2 8" stroke={CAT.fur2} strokeWidth={2.2} strokeLinecap="round" />
      {face(28, -30)}
      {fish && <FishToy x={38} y={-20} s={0.75} rot={-15} />}
      {L('M-50 -14h-14M-48 -26h-18M-46 -4h-10', '#FFFFFF', 2.4)}
    </>}
    {pose === 'peek' && <>{face(0, 0)}<P d={blob(-11, 14, 6, 4.5, seed + 17)} c={CAT.fur} sh /><P d={blob(11, 14, 6, 4.5, seed + 18)} c={CAT.fur} sh /></>}
  </g>);
}
/** a blue fish key ring (the souvenir) */
function FishToy({ x, y, s = 1, rot = 0, seed = 330 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={cut([[10, 0], [20, -8], [19, 8]], seed, 0.3)} c={C.sea2} sh />
    <P d={blob(0, 0, 13, 8, seed + 1, 0.04)} c="#6FB7E8" sh />
    <circle cx={-6} cy={-1.5} r={1.8} fill="#1E2A4A" /><path d="M2 -6q3 6 0 12" fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.8} />
    <circle cx={-13} cy={-7} r={2.4} fill="none" stroke={C.yellow} strokeWidth={1.4} />
  </g>);
}
/** a phone held up for the online tour */
function Phone({ x, y, s = 1, rot = 0, seed = 340 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><P d={rr(-7, -12, 14, 24, 3, seed)} c={C.dark} sh /><P d={rr(-5.5, -9.5, 11, 18, 1.5, seed + 1)} c="#BFE3F5" /><circle cx={0} cy={-3} r={2.6} fill={C.yellow} /></g>;
}
/** a market stall: striped paper awning, posts, counter */
function Stall({ x, y, w, h = 120, c = C.red, seed = 350, children }: { x: number; y: number; w: number; h?: number; c?: string; seed?: number; children?: ReactNode }) {
  const n = Math.max(3, Math.round(w / 26)); const sw = w / n;
  return (<g>
    <P d={rr(x + 4, y - h, 7, h, 2, seed)} c={C.wood2} sh /><P d={rr(x + w - 11, y - h, 7, h, 2, seed + 1)} c={C.wood2} sh />
    {Array.from({ length: n }, (_, i) => <P key={i} d={cut([[x + i * sw, y - h - 26], [x + (i + 1) * sw, y - h - 26], [x + (i + 1) * sw, y - h], [x + (i + 0.5) * sw, y - h + 9], [x + i * sw, y - h]], seed + 2 + i, 0.4, 10)} c={i % 2 ? C.paper : c} sh={i === 0} />)}
    {children}
    <P d={rr(x - 4, y - 44, w + 8, 44, 3, seed + 20)} c={C.wood3} sh />
    <P d={rr(x - 6, y - 48, w + 12, 8, 2, seed + 21)} c={C.wood} />
  </g>);
}
/** a woven basket */
function Basket({ x, y, s = 1, seed = 370, children }: { x: number; y: number; s?: number; seed?: number; children?: ReactNode }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {children}
    <P d={cut([[-30, -26], [30, -26], [24, 4], [-24, 4]], seed, 0.6)} c="#C8975E" sh o={0.25} />
    {[-18, -6, 6, 18].map((px, i) => <path key={i} d={`M${px} -24L${px * 0.82} 2`} stroke="#9C6B3A" strokeWidth={1.4} opacity={0.7} />)}
    <path d="M-28 -14H28M-26 -4H26" stroke="#9C6B3A" strokeWidth={1.4} opacity={0.7} />
    <P d={rr(-33, -30, 66, 7, 3, seed + 1)} c="#D9AE78" />
  </g>);
}
/** a made-up old palace (no real country): domes, columns, a big gate */
function Palace({ x0, x1, y, h, seed = 380 }: { x0: number; x1: number; y: number; h: number; seed?: number }) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  return (<g>
    <P d={rr(x0 + w * 0.02, y - h * 0.86, w * 0.12, h * 0.86, 2, seed)} c="#EAD9BC" sh /><P d={blob(x0 + w * 0.08, y - h * 0.88, w * 0.07, h * 0.1, seed + 1, 0.05)} c="#7FB0A8" sh />
    <P d={rr(x1 - w * 0.14, y - h * 0.86, w * 0.12, h * 0.86, 2, seed + 2)} c="#EAD9BC" sh /><P d={blob(x1 - w * 0.08, y - h * 0.88, w * 0.07, h * 0.1, seed + 3, 0.05)} c="#7FB0A8" sh />
    <P d={blob(cx, y - h * 0.78, w * 0.16, h * 0.2, seed + 4, 0.03, 16)} c="#E2B85C" sh />
    <P d={rr(cx - 2, y - h * 1.04, 4, h * 0.1, 1, seed + 5)} c="#C99A3A" />
    <P d={rr(x0 + w * 0.1, y - h * 0.62, w * 0.8, h * 0.62, 3, seed + 6)} c="#F3E6CC" sh />
    <P d={rr(x0 + w * 0.08, y - h * 0.66, w * 0.84, h * 0.07, 2, seed + 7)} c="#D8C29C" />
    {Array.from({ length: 8 }, (_, i) => i === 3 || i === 4 ? null : <P key={i} d={rr(x0 + w * (0.15 + i * 0.1), y - h * 0.56, w * 0.035, h * 0.56, 1, seed + 8 + i)} c="#FFF8E9" />)}
    <P d={cut([[cx - w * 0.09, y], [cx - w * 0.09, y - h * 0.32], [cx - w * 0.05, y - h * 0.44], [cx, y - h * 0.47], [cx + w * 0.05, y - h * 0.44], [cx + w * 0.09, y - h * 0.32], [cx + w * 0.09, y]], seed + 20, 0.6)} c="#8A5A3B" />
    <path d={`M${cx} ${y - h * 0.46}V${y}`} stroke="#6E4630" strokeWidth={1.4} />
  </g>);
}
/** a big suitcase with stickers */
function Suitcase({ x, y, s = 1, seed = 400 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 -70V-84H12V-70" fill="none" stroke={C.dark} strokeWidth={4} strokeLinecap="round" />
    <P d={rr(-30, -72, 60, 72, 8, seed)} c="#4FA9A0" sh o={0.22} />
    <path d="M-14 -68V-4M14 -68V-4" stroke="#3B8A82" strokeWidth={2.4} />
    <P d={blob(-16, -46, 9, 9, seed + 1)} c={C.yellow} /><Txt x={-16} y={-43} s={6} t="★" c={C.red} />
    <g transform="translate(13 -24) rotate(8)"><P d={rr(-14, -7, 28, 14, 2, seed + 2)} c={C.paper} /><Txt x={0} y={3} s={5.5} t="TSUKUBA" c={C.tsukuba} /></g>
    <circle cx={-20} cy={3} r={4} fill={C.dark} /><circle cx={20} cy={3} r={4} fill={C.dark} />
  </g>);
}
/** Mei's thick book of homestay rules */
function RuleBook({ x, y, s = 1, rot = 0, seed = 410 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-16, -20, 34, 42, 2, seed)} c="#FFF8E9" sh />
    {[-14, -10, -6, -2, 2, 6, 10, 14].map(py => <path key={py} d={`M15 ${py}h2`} stroke="#C9B88F" strokeWidth={1} />)}
    <P d={rr(-18, -22, 32, 42, 3, seed + 1)} c={C.red} />
    <Txt x={-2} y={-6} s={9} t="100" c="#fff" /><Txt x={-2} y={5} s={6} t="RULES" c="#FFE2B8" />
  </g>);
}
function Shoes({ x, y, s = 1, c = '#5B3A29', seed = 420 }: { x: number; y: number; s?: number; c?: string; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={blob(-8, 0, 9, 4.6, seed)} c={c} sh /><P d={blob(9, 1, 9, 4.6, seed + 1)} c={c} sh /><path d="M-13 -2h7M4 -1h7" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.2} /></g>;
}
/** kitchen timer: 3:00 */
function Timer({ x, y, s = 1, seed = 430 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 0, 15, 15, seed, 0.02, 16)} c={C.orange} sh /><P d={blob(0, 1, 11, 10, seed + 1, 0.02, 16)} c="#fff" />
    <Txt x={0} y={4} s={8} t="3:00" c={C.red2} /><P d={rr(-4, -19, 8, 6, 2, seed + 2)} c={C.red} />
  </g>);
}
/** a table with its front edge (draw it in front of the people) */
function Table({ x, y, w, seed = 440, c = C.wood }: { x: number; y: number; w: number; seed?: number; c?: string }) {
  return <><P d={rr(x, y, w, 120, 4, seed)} c={c} sh /><P d={rr(x - 4, y - 6, w + 8, 12, 3, seed + 1)} c={C.wood3} /></>;
}
/** a plate; food = 0 (clean), 1 (a little), 2 (a big mountain) */
function Plate({ x, y, s = 1, food = 0, seed = 450 }: { x: number; y: number; s?: number; food?: 0 | 1 | 2; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 0, 30, 9, seed, 0.03, 16)} c="#FFFFFF" sh /><ellipse cx={0} cy={-1} rx={19} ry={5} fill="#E8EEF5" />
    {food === 1 && <><P d={blob(-6, -3, 7, 3.5, seed + 1)} c={C.yellow} /><P d={blob(5, -4, 4, 3.6, seed + 2)} c="#A0522D" /></>}
    {food === 2 && <g className="pc-pop">
      <P d={blob(0, -14, 26, 18, seed + 3, 0.1)} c={C.yellow} sh />
      <path d="M-16 -16q8 -8 16 0q8 8 16 0M-14 -8q10 -6 20 0M-8 -24q6 -4 12 0" fill="none" stroke="#E0AE3E" strokeWidth={1.5} />
      <P d={blob(-10, -28, 6, 5.5, seed + 4)} c="#A0522D" /><P d={blob(6, -30, 6, 5.5, seed + 5)} c="#A0522D" /><P d={blob(-1, -38, 5.5, 5, seed + 6)} c="#A0522D" />
      <P d={blob(14, -18, 5, 4, seed + 7)} c={C.leaf2} />
    </g>}
  </g>);
}
function Sofa({ x, y, w, c = '#C97B7B', seed = 460 }: { x: number; y: number; w: number; c?: string; seed?: number }) {
  return (<g>
    <P d={rr(x, y - 70, w, 50, 10, seed)} c={c} sh />
    <P d={rr(x - 10, y - 40, w + 20, 34, 8, seed + 1)} c="#B86767" sh />
    <P d={rr(x - 16, y - 54, 22, 50, 8, seed + 2)} c={c} sh /><P d={rr(x + w - 6, y - 54, 22, 50, 8, seed + 3)} c={c} sh />
    <P d={blob(x + w * 0.25, y - 56, 16, 12, seed + 4)} c={C.yellow} /><P d={blob(x + w * 0.75, y - 56, 16, 12, seed + 5)} c={C.sky2} />
  </g>);
}
/** a tablet with an article on it (children are drawn inside its screen) */
function Tablet({ x, y, w, h, rot = 0, seed = 470, children }: { x: number; y: number; w: number; h: number; rot?: number; seed?: number; children?: ReactNode }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <P d={rr(-w / 2, -h / 2, w, h, 10, seed)} c={C.dark} sh o={0.3} />
    <P d={rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 4, seed + 1)} c="#FFFDF6" />
    {children}
  </g>);
}
/** a bookshelf full of paper books */
function Shelf({ x, y, w, h, seed = 480 }: { x: number; y: number; w: number; h: number; seed?: number }) {
  const rows = Math.max(2, Math.round(h / 52)); const rh = h / rows; const cols = [C.pink2, C.sky2, C.yellow, C.green, C.orange, C.blue, C.tsukuba2, C.red];
  const r = rng(seed); const books: ReactNode[] = [];
  for (let i = 0; i < rows; i++) { let bx = x + 8; let k = 0; while (bx < x + w - 14) { const bw = 7 + r() * 7; const bh = rh * (0.55 + r() * 0.3); books.push(<P key={i + '-' + k} d={rr(bx, y + (i + 1) * rh - 4 - bh, bw, bh, 1, seed + i * 40 + k)} c={cols[(i * 3 + k) % cols.length]} />); bx += bw + 1.5; k++; } }
  return <g><P d={rr(x, y, w, h, 3, seed + 900)} c={C.wood} sh /><P d={rr(x + 5, y + 5, w - 10, h - 10, 2, seed + 901)} c="#7A4A2A" />{books}{Array.from({ length: rows - 1 }, (_, i) => <path key={i} d={`M${x + 5} ${y + (i + 1) * rh}H${x + w - 5}`} stroke={C.wood3} strokeWidth={3} />)}</g>;
}
const OT = { fur: '#8B6A55', fur2: '#6E5242', face: '#E8D4BC' };
/** a soft sea-otter toy (Sora's) */
function Plush({ x, y, s = 1, seed = 500 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 8, 14, 16, seed, 0.06)} c={OT.fur} sh /><P d={blob(0, 10, 8, 10, seed + 1)} c={OT.face} />
    <P d={blob(0, -12, 13, 11, seed + 2, 0.04)} c={OT.fur} sh /><P d={blob(0, -9, 9, 7, seed + 3)} c={OT.face} />
    <circle cx={-4.5} cy={-13} r={1.7} fill="#231915" /><circle cx={4.5} cy={-13} r={1.7} fill="#231915" /><ellipse cx={0} cy={-8.5} rx={2.6} ry={1.8} fill="#231915" />
    <P d={blob(-11, -20, 3.6, 3.2, seed + 4)} c={OT.fur2} /><P d={blob(11, -20, 3.6, 3.2, seed + 5)} c={OT.fur2} />
  </g>);
}
/** a real sea otter floating on its back, holding a shell; one paw waves */
function Otter({ x, y, s = 1, seed = 510 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(34, 2, 12, 6, seed, 0.1)} c={OT.fur2} sh />
    <P d={blob(0, 0, 38, 15, seed + 1, 0.05)} c={OT.fur} sh />
    <P d={blob(-4, -4, 22, 9, seed + 2, 0.06)} c="#A2826B" />
    <P d={blob(-38, -10, 15, 13, seed + 3, 0.04)} c={OT.fur} sh /><P d={blob(-40, -8, 11, 8, seed + 4)} c={OT.face} />
    <circle cx={-45} cy={-12} r={1.8} fill="#231915" /><circle cx={-35} cy={-13} r={1.8} fill="#231915" /><ellipse cx={-40} cy={-7} rx={2.6} ry={1.8} fill="#231915" />
    {L('M-46 -5l-8 -1M-46 -3l-8 2M-34 -5l7 -2M-34 -3l7 1', '#5A4436', 0.7)}
    <P d={cut([[-10, -16], [2, -22], [10, -14], [0, -10]], seed + 5, 0.3)} c="#F2D7C9" sh />
    <P d={blob(-8, -14, 4, 3.4, seed + 6)} c={OT.fur2} /><P d={blob(8, -15, 4, 3.4, seed + 7)} c={OT.fur2} />
    <g transform="translate(-20 -12)"><g className="pc-wave"><P d={rr(-3, -22, 6, 22, 3, seed + 8)} c={OT.fur} /><P d={blob(0, -23, 4.4, 4, seed + 9)} c={OT.fur2} /></g></g>
  </g>);
}
/** a paper poster with a few lines of text */
function Poster({ x, y, w, h, rot = 0, c = C.paper, seed = 520, children }: { x: number; y: number; w: number; h: number; rot?: number; c?: string; seed?: number; children?: ReactNode }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}><P d={rr(-w / 2, -h / 2, w, h, 3, seed)} c={c} sh /><circle cx={-w / 2 + 7} cy={-h / 2 + 7} r={2.6} fill={C.red} /><circle cx={w / 2 - 7} cy={-h / 2 + 7} r={2.6} fill={C.blue} />{children}</g>;
}
function PaintCup({ x, y, c = C.blue, seed = 530 }: { x: number; y: number; c?: string; seed?: number }) {
  return <g transform={`translate(${x} ${y})`}><P d={cut([[-11, -18], [11, -18], [9, 0], [-9, 0]], seed, 0.5)} c="#FFFFFF" sh /><P d={blob(0, -17, 10, 3, seed + 1)} c={c} /><P d={rr(3, -40, 4, 26, 2, seed + 2)} c={C.wood3} /><P d={blob(5, -42, 3, 4, seed + 3)} c={c} /></g>;
}
function TrashBag({ x, y, s = 1, c = '#9BC48A', seed = 540 }: { x: number; y: number; s?: number; c?: string; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={blob(0, -14, 15, 15, seed, 0.12)} c={c} sh /><P d={cut([[-4, -28], [4, -28], [7, -36], [-7, -36]], seed + 1, 0.3)} c={c} /><path d="M-6 -27h12" stroke="#5E8A4E" strokeWidth={2} /></g>;
}
function Rock({ x, y, rx, ry, c = '#9A9187', seed = 550 }: { x: number; y: number; rx: number; ry: number; c?: string; seed?: number }) {
  return <><P d={blob(x, y, rx, ry, seed, 0.12, 10)} c={c} sh /><P d={blob(x - rx * 0.25, y - ry * 0.35, rx * 0.45, ry * 0.3, seed + 1, 0.1)} c="#B4ACA2" /></>;
}
/** a lying-down doll (Sora "sleeping like a sea otter"): the doll is turned on its back */
function Lying({ x, y, ...p }: { x: number; y: number } & Omit<PersonP, 'x' | 'y'>) {
  return <g transform={`translate(${x} ${y}) rotate(-90)`}><Person x={0} y={0} {...p} /></g>;
}

/* ---------- the scenes of comic 1 ---------- */
export type Layer = { z: number; node: ReactNode; peek?: boolean };
export type Scene = { w: number; h: number; layers: Layer[] };
const WIDE = { w: 600, h: 300 }; const SQ = { w: 300, h: 300 };
const peek = (x: number, y: number, z = -0.6): Layer => ({ z, peek: true, node: <PeekStar x={x} y={y} /> });

function room(w: number, h: number, wall: string, seed: number) {
  const stripes = []; for (let x = 16; x < w; x += 46) stripes.push(<P key={x} d={rr(x, -4, 18, h + 8, 0, seed + x, 0.5)} c="#FFFFFF" op={0.22} />);
  return <><rect x={-40} y={-40} width={w + 80} height={h + 80} fill={wall} />{stripes}</>;
}

const SCENES: Record<string, Scene[]> = {
  backpack: [
    /* 1 · Mei's room, Saturday morning: "I have had this backpack for nine years." */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, C.cream, 10)}
        <Window x={392} y={50} w={160} h={112} seed={12}>
          <rect x={392} y={50} width={160} height={112} fill="#CDEBF8" />
          <Cloud x={430} y={78} s={0.6} seed={3} cls="pc-drift" />
          <Tsukuba x0={380} x1={566} y={165} h={70} />
          <P d={band(380, 566, 150, 3, 3, 170, 4)} c={C.grass} />
        </Window>
        <g transform="translate(300 64)"><P d={rr(-26, -20, 52, 40, 3, 30)} c={C.paper} sh /><P d={rr(-22, -8, 44, 24, 2, 31)} c={C.pink} /><Txt x={0} y={-9} s={9} t="SAT" c={C.red} /><Txt x={0} y={12} s={15} t="15" /></g>
      </> },
      { z: -0.55, node: <>
        <P d={rr(-20, 248, 640, 80, 0, 40)} c={C.wood3} />
        {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-20 + i * 120} 252L${10 + i * 120} 300`} stroke={C.wood} strokeWidth={1.4} opacity={0.6} />)}
        <P d={rr(22, 56, 130, 196, 5, 41)} c={C.wood} sh />
        <P d={rr(32, 66, 110, 176, 3, 42)} c="#7A4A2A" />
        <path d="M36 92H138" stroke={C.wood3} strokeWidth={3} />
        {[0, 1, 2].map(i => <g key={i} transform={`translate(${58 + i * 34} 96)`}><P d={cut([[-11, 0], [11, 0], [15, 6], [12, 48], [-12, 48], [-15, 6]], 50 + i, 0.6)} c={[C.pink2, C.sky2, C.yellow][i]} sh /></g>)}
        <P d={cut([[22, 56], [-2, 72], [-2, 248], [22, 252]], 43, 0.8)} c={C.wood2} sh />
        <P d={blob(300, 268, 120, 16, 44, 0.04)} c="#E9A0A0" /><P d={blob(300, 268, 96, 11, 45, 0.04)} c="#F3C1BE" />
      </> },
      peek(296, 244),
      { z: 0, node: <>
        <Person x={232} y={266} h={168} who="mei" armL={-38} armR={38} mouth="open" seed={1}
          holdL={<g className="pc-lift"><Randoseru x={0} y={-50} s={0.82} seed={60} /></g>} />
        <Person x={470} y={270} h={164} who="sora" flip armL={155} animL="pc-wave" armR={18} mouth="open" seed={2} />
      </> },
      { z: 1, node: <>
        <g transform="translate(303 300)"><P d={cut([[-40, -62], [40, -62], [44, 10], [-44, 10]], 70, 1)} c="#C8975E" sh o={0.25} /><P d={cut([[-40, -62], [40, -62], [32, -74], [-32, -74]], 71, 0.7)} c="#D9AE78" /><P d={rr(-8, -62, 16, 70, 1, 72)} c="#E7CFA1" op={0.85} /><Txt x={0} y={-30} s={10} t="BOX" c="#8A6235" /></g>
        <Plant x={584} y={304} s={1.25} seed={73} />
      </> },
    ] },
    /* 2 · "If I were you, I would donate it." */
    { ...SQ, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={380} height={380} fill="#F7D6D0" />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i % 6) * 58 + ((i / 6 | 0) % 2) * 29 - 10} cy={(i / 6 | 0) * 58 + 8} r={6} fill="#fff" opacity={0.45} />)}
        <g transform="translate(236 66)"><P d={blob(0, 0, 26, 26, 80, 0.02, 16)} c={C.paper} sh /><circle r={20} fill="#fff" />
          <g className="pc-tick"><path d="M0 0V-15" stroke={C.dark} strokeWidth={2.4} strokeLinecap="round" /></g><path d="M0 0H10" stroke={C.dark} strokeWidth={2.8} strokeLinecap="round" /><circle r={2.4} fill={C.red} /></g>
      </> },
      peek(152, 212),
      { z: 0, node: <>
        <Person x={84} y={316} h={200} who="mei" armL={-150} armR={-14} mouth="flat" look={-6} seed={3} />
        <Person x={222} y={318} h={200} who="sora" flip armL={176} animL="pc-point" armR={10} mouth="open" seed={4} />
        <g transform="translate(232 70)"><g className="pc-twinkle"><P d={blob(0, 0, 11, 12, 81)} c="#FFF2A8" sh /><P d={rr(-5, 10, 10, 7, 2, 82)} c={C.grey} /><path d="M-18 -10l-6-4M18 -10l6-4M0 -18v-7" stroke={C.yellow} strokeWidth={2.4} strokeLinecap="round" /></g></g>
      </> },
      { z: 0.9, node: <>
        <P d={rr(-20, 238, 340, 90, 4, 83)} c={C.wood} sh />
        <P d={rr(-20, 232, 340, 12, 3, 84)} c={C.wood3} />
        <Randoseru x={152} y={210} s={0.95} seed={85} rot={-4} />
      </> },
    ] },
    /* 3 · "This is a group that sends school supplies overseas." */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#DCEFD6', 20)}
        <g transform="translate(60 54)"><P d={rr(-30, -24, 60, 48, 3, 90)} c={C.paper} sh /><P d={blob(0, 0, 20, 16, 91)} c={C.sky2} /><Tsukuba x0={-22} x1={22} y={14} h={20} seed={92} /></g>
      </> },
      { z: -0.3, node: <>
        <Person x={64} y={288} h={176} who="mei" armL={-40} armR={-20} mouth="open" look={8} seed={5} />
        <Person x={236} y={290} h={176} who="sora" flip armL={-34} armR={20} mouth="smile" look={6} seed={6} />
      </> },
      peek(216, 180),
      { z: 0.6, node: <>
        <P d={rr(-20, 230, 340, 90, 4, 93)} c={C.wood} sh />
        <g transform="translate(150 150)">
          <P d={rr(-74, -58, 148, 108, 10, 94)} c={C.dark} sh o={0.3} />
          <P d={rr(-66, -50, 132, 92, 5, 95)} c="#EAF6FF" />
          <Globe x={-34} y={-4} r={20} seed={96} cls="pc-spin" />
          <Randoseru x={30} y={4} s={0.5} seed={97} />
          <Txt x={0} y={-33} s={10.5} t="Backpacks for the World" c={C.blue} />
          <P d={rr(4, 26, 52, 10, 4, 98)} c={C.red} /><Txt x={30} y={34} s={7} t="DONATE" c="#fff" />
          <P d={cut([[-16, 50], [16, 50], [26, 78], [-26, 78]], 99, 0.6)} c="#5A5F6E" />
        </g>
      </> },
      { z: 0.95, node: <>
        <g transform="translate(272 258)"><P d={cut([[-18, -28], [18, -28], [15, 14], [-15, 14]], 100, 0.6)} c={C.sky2} sh o={0.25} />
          <Pencil x={-7} y={-36} rot={-8} seed={101} /><Pencil x={4} y={-38} rot={6} c={C.pink2} seed={102} /><Pencil x={12} y={-32} rot={14} c={C.green} seed={103} /></g>
        <g transform="translate(150 266) rotate(-6)"><g className="pc-flutter"><P d={rr(-30, -16, 60, 34, 2, 104)} c={C.paper} sh /><path d="M-30 -16L0 4L30 -16" fill="none" stroke="#D8C6A6" strokeWidth={1.4} /><P d={blob(0, 4, 5, 5, 105)} c={C.red} /></g></g>
      </> },
    ] },
    /* 4 · The long trip across the sea */
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={680} height={380} fill="#CFE9F7" />
        <g transform="translate(520 70)"><g className="pc-spin-slow"><P d={blob(0, 0, 30, 30, 110, 0.03, 16)} c={C.yellow} sh />{Array.from({ length: 10 }, (_, i) => <P key={i} d={cut([[-4, -40], [4, -40], [0, -52]], 111 + i, 0.3)} c={C.orange} cls="" op={1} />).map((el, i) => <g key={i} transform={`rotate(${i * 36})`}>{el}</g>)}</g></g>
        <Cloud x={120} y={70} s={1} seed={112} cls="pc-drift" /><Cloud x={330} y={46} s={0.75} seed={113} cls="pc-drift2" />
        <path d="M70 150 C 200 40, 400 40, 560 150" fill="none" stroke="#7FA9C9" strokeWidth={2.4} strokeDasharray="7 7" />
      </> },
      { z: -0.7, node: <>
        <Tsukuba x0={-10} x1={150} y={200} h={62} seed={114} c={C.tsukuba2} />
        <P d={band(-20, 170, 196, 3, 2, 230, 115)} c={C.grass} />
        <P d={cut([[470, 205], [520, 168], [560, 182], [620, 160], [640, 205]], 116, 1.2)} c={C.olive} />
        <P d={band(450, 640, 200, 3, 2, 230, 117)} c={C.sand} />
      </> },
      { z: -0.4, node: <P d={band(-40, 640, 205, 5, 7, 340, 118)} c={C.sea} /> },
      { z: 0, node: <>
        <g transform="translate(300 218)"><g className="pc-bob">
          <P d={cut([[-82, -6], [82, -6], [62, 26], [-66, 26]], 119, 1)} c={C.red} sh o={0.25} />
          <P d={rr(-82, -10, 164, 8, 2, 120)} c={C.paper} />
          <P d={rr(24, -46, 42, 36, 4, 121)} c={C.paper} sh /><P d={rr(32, -38, 10, 10, 2, 122)} c={C.sky2} /><P d={rr(48, -38, 10, 10, 2, 123)} c={C.sky2} />
          <P d={rr(36, -64, 12, 20, 2, 124)} c={C.navy} />
          <g className="pc-smoke"><P d={blob(44, -76, 7, 6, 125)} c="#fff" op={0.9} /><P d={blob(54, -90, 9, 7, 126)} c="#fff" op={0.7} /></g>
          <P d={rr(-62, -44, 52, 36, 2, 127)} c="#C8975E" sh />
          <Randoseru x={-36} y={-25} s={0.36} seed={128} />
          <P d={rr(-6, -34, 24, 26, 2, 129)} c="#D9AE78" sh />
        </g></g>
        <g transform="translate(190 108)"><g className="pc-flap"><path d="M-12 0Q-6 -8 0 0Q6 -8 12 0" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g></g>
        <g transform="translate(420 92)"><g className="pc-flap2"><path d="M-10 0Q-5 -7 0 0Q5 -7 10 0" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g></g>
      </> },
      { z: 0.55, node: <g className="pc-waves"><P d={band(-60, 660, 246, 6, 8, 340, 130, 1)} c={C.sea2} /></g> },
      peek(464, 260),
      { z: 1, node: <g className="pc-waves2">
        <P d={band(-60, 660, 282, 5, 6, 340, 131, 2)} c={C.sea3} />
        <P d={cut([[420, 300], [432, 262], [452, 236], [474, 230], [494, 240], [508, 262], [516, 300]], 132, 1.2)} c={C.sea3} />
        <P d={blob(482, 238, 14, 7, 133)} c={C.foam} />
      </g> },
    ] },
    /* 5 · Lina's town: "I wish I had pens and notebooks." */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#FCE7C2" /><g transform="translate(250 60)"><g className="pc-spin-slow"><P d={blob(0, 0, 20, 20, 140, 0.03, 16)} c={C.yellow} sh /></g></g><Cloud x={70} y={58} s={0.6} seed={141} cls="pc-drift" /></> },
      { z: -0.75, node: <><P d={band(-40, 340, 160, 10, 1.5, 340, 142)} c={C.tan} /><P d={band(-40, 340, 182, 6, 2, 340, 143, 2)} c={C.olive} /></> },
      { z: -0.45, node: <>
        <House x={170} y={196} w={62} h={46} seed={144} /><House x={236} y={192} w={50} h={40} c="#F0D9B5" seed={145} />
        <Tree x={70} y={232} s={1.05} seed={146} cls="pc-sway" />
        <P d={rr(84, 190, 40, 30, 2, 147)} c={C.board} sh /><path d="M90 200h18M90 208h26" stroke="#fff" strokeWidth={1.6} opacity={0.8} />
        <Person x={40} y={240} h={58} who="kid1" sit armL={-60} mouth="smile" seed={7} />
        <Person x={130} y={244} h={60} who="kid2" sit armL={-50} flip mouth="open" seed={8} />
        <P d={band(-40, 340, 236, 3, 2, 340, 148)} c={C.sand} />
      </> },
      peek(80, 284),
      { z: 0, node: <Person x={206} y={300} h={170} who="lina" flip armL={-30} armR={-8} mouth="sad" look={-6} seed={9}
        holdL={<Pencil x={-24} y={-104} len={14} rot={30} seed={149} />} /> },
      { z: 0.85, node: <><P d={blob(82, 292, 32, 30, 150, 0.12)} c={C.leaf} sh /><P d={blob(70, 280, 17, 16, 151)} c={C.leaf2} /><P d={blob(-6, 300, 28, 26, 152, 0.12)} c={C.green2} sh /><P d={blob(306, 302, 26, 24, 153, 0.12)} c={C.leaf} sh /></> },
    ] },
    /* 6 · "A backpack from Japan! Now I'm ready for school!" */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#F0D9B5" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-40 ${30 + i * 60}H340`} stroke="#E2C59A" strokeWidth={3} />)}
        <g transform="translate(225 80)"><P d={rr(-36, -30, 72, 60, 4, 160)} c="#C99D6B" sh /><P d={rr(-28, -22, 56, 44, 2, 161)} c="#BFE3F5" /><Tree x={10} y={30} s={0.4} seed={162} /></g></> },
      { z: -0.55, node: <P d={rr(-30, 250, 360, 80, 0, 163)} c={C.sand} /> },
      peek(32, 268),
      { z: 0, node: <Person x={98} y={300} h={196} who="lina" armL={165} animL="pc-cheer" armR={-165} animR="pc-cheer2" mouth="open" seed={10}
        holdL={<g transform="translate(-26 -112)"><g><P d={rr(-12, -9, 24, 17, 2, 164)} c={C.paper} sh /><path d="M-12 -9L0 1L12 -9" fill="none" stroke="#D8C6A6" strokeWidth={1.2} /><P d={blob(0, 1, 3, 3, 165)} c={C.red} /></g></g>} /> },
      { z: 0.45, node: <g className="pc-pop">
        <Book x={196} y={190} c={C.blue} rot={-18} seed={166} /><Book x={222} y={182} c={C.green} rot={10} seed={167} />
        <Pencil x={178} y={196} rot={-40} seed={168} /><Pencil x={246} y={194} rot={36} c={C.pink2} seed={169} />
        <P d={rr(206, 156, 6, 40, 1, 170)} c="#F2E2A0" sh />
        <Star x={170} y={160} r={7} seed={171} cls="pc-twinkle" /><Star x={262} y={150} r={6} seed={172} cls="pc-twinkle2" />
      </g> },
      { z: 0.65, node: <Randoseru x={214} y={248} s={1.3} open seed={173} /> },
      { z: 0.95, node: <g transform="translate(36 300)"><P d={cut([[-30, -48], [26, -48], [28, 10], [-32, 10]], 174, 1)} c="#B98B57" sh o={0.25} /><path d="M-30 -30H26M-30 -14H26" stroke="#946A3C" strokeWidth={2} /></g> },
    ] },
    /* 7 · Lina's letter flies to Tsukuba */
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={360} height={380} fill="#33406F" />
        {[[40, 40], [120, 70], [210, 30], [260, 90], [80, 120], [180, 140]].map(([x, y], i) => <Star key={i} x={x} y={y} r={4 + (i % 3)} seed={180 + i} cls={i % 2 ? 'pc-twinkle' : 'pc-twinkle2'} />)}
        <path d={cut([[300, -40], [640, -40], [640, 340], [300, 340], [294, 300], [306, 260], [292, 220], [305, 180], [293, 140], [306, 100], [293, 60], [305, 20]], 186, 1.4, 20)} fill={C.cream} stroke={EDGE} strokeWidth={1.4} />
        <path d="M300 -40 L 300 340" stroke="#000" strokeOpacity={0.06} strokeWidth={8} />
      </> },
      { z: -0.5, node: <>
        <g transform="translate(250 196)"><P d={rr(-6, -40, 12, 44, 3, 187)} c="#7A4A2A" sh /><P d={cut([[-20, -38], [20, -38], [12, -62], [-12, -62]], 188, 0.6)} c={C.yellow} sh /></g>
        <P d={rr(-20, 236, 330, 90, 3, 189)} c="#6B4A33" />
        <Window x={430} y={40} w={130} h={92} seed={190}><rect x={430} y={40} width={130} height={92} fill="#CDEBF8" /><Tsukuba x0={420} x1={570} y={136} h={60} /></Window>
        <P d={rr(300, 240, 340, 90, 0, 191)} c={C.wood3} />
      </> },
      { z: 0, node: <>
        <Person x={150} y={276} h={160} who="lina" armL={-50} armR={30} mouth="smile" look={6} seed={11} holdL={<Pencil x={20} y={-50} len={16} rot={40} seed={192} />} />
        <Person x={470} y={280} h={160} who="mei" flip armL={-120} armR={110} mouth="open" seed={12}
          holdL={<g transform="translate(26 -100) rotate(8)"><P d={rr(-14, -18, 28, 34, 2, 193)} c={C.paper} sh /><path d="M-9 -10h18M-9 -4h18M-9 2h14M-9 8h10" stroke="#9FA6BF" strokeWidth={1.4} /></g>} />
      </> },
      { z: 0.35, node: <>
        <Globe x={300} y={168} r={30} seed={194} cls="pc-spin" />
        <path d="M150 110 C 230 40, 370 40, 450 110" fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={2.2} strokeDasharray="6 7" />
        <g className="pc-fly"><g transform="translate(150 110)"><P d={cut([[-14, 0], [16, -6], [-6, 8]], 195, 0.3)} c="#FFFFFF" sh o={0.25} /><P d={cut([[-6, 8], [16, -6], [-2, 1]], 196, 0.3)} c="#E9EEF8" /></g></g>
      </> },
      peek(568, 252),
      { z: 0.95, node: <Plant x={572} y={304} s={1.2} seed={197} /> },
    ] },
    /* 8 · "Many things that we use every day come from overseas." */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, C.cream, 200)}
        <Window x={410} y={36} w={150} h={100} seed={201}><rect x={410} y={36} width={150} height={100} fill="#FBD3A8" /><g transform="translate(500 86)"><g className="pc-spin-slow"><P d={blob(0, 0, 14, 14, 202, 0.03, 16)} c={C.orange} /></g></g><Tsukuba x0={398} x1={572} y={140} h={64} c="#8E7AB8" /></Window>
        <g transform="translate(300 84)"><P d={rr(-70, -46, 140, 92, 4, 203)} c="#C9A27A" sh /><P d={rr(-64, -40, 128, 80, 2, 204)} c="#D8B892" />
          <g transform="translate(-30 2) rotate(-6)"><P d={rr(-22, -26, 44, 50, 2, 205)} c="#fff" sh /><P d={rr(-18, -22, 36, 32, 1, 206)} c="#FCE7C2" /><Person x={0} y={8} h={30} who="lina" armL={160} armR={-160} mouth="open" boil={false} seed={13} /><Txt x={0} y={20} s={6} t="LINA" c="#7A5A3A" /></g>
          <g transform="translate(32 0) rotate(5)"><P d={rr(-26, -22, 52, 40, 2, 207)} c="#EAF6FF" sh /><P d={blob(-8, -2, 9, 11, 208, 0.2)} c={C.grass} /><P d={blob(12, 4, 8, 10, 209, 0.2)} c={C.grass} /><circle cx={-14} cy={-6} r={2.6} fill={C.red} /><circle cx={14} cy={8} r={2.6} fill={C.red} /><path d="M-14 -6Q0 -18 14 8" fill="none" stroke={C.red} strokeWidth={1.2} strokeDasharray="2 2" /></g>
          <circle cx={-58} cy={-38} r={3} fill={C.red} /><circle cx={58} cy={-38} r={3} fill={C.blue} />
        </g>
      </> },
      { z: -0.35, node: <>
        <Person x={150} y={300} h={176} who="mei" armL={-24} armR={-50} mouth="smile" look={4} seed={14} />
        <Person x={455} y={302} h={176} who="sora" flip armL={150} animL="pc-wave" armR={10} mouth="open" seed={15} />
      </> },
      peek(300, 200),
      { z: 0.3, node: <>
        <P d={rr(-20, 238, 640, 90, 3, 210)} c={C.wood} sh />
        <P d={rr(-20, 232, 640, 12, 3, 211)} c={C.wood3} />
        <g transform="translate(200 222) rotate(-4)"><P d={rr(-28, -14, 56, 22, 3, 212)} c={C.sky2} sh /><P d={rr(-6, -8, 22, 10, 1, 213)} c="#fff" /><Txt x={5} y={-1} s={5.5} t="THAILAND" c={C.navy} /></g>
        <g transform="translate(398 206)"><P d={rr(-13, -28, 26, 42, 2, 214)} c={C.orange} sh /><P d={cut([[-13, -28], [13, -28], [6, -38], [-6, -38]], 215, 0.3)} c="#FFE2B8" /><P d={blob(0, -10, 8, 8, 216)} c={C.yellow} /><Txt x={0} y={8} s={6} t="BRAZIL" c="#7A3A10" /></g>
      </> },
      { z: 0.9, node: <Globe x={300} y={190} r={26} seed={217} cls="pc-spin" /> },
    ] },
  ],
  /* ===== Comic 2 · NH1 Unit 7 "The Cat Takes the Tour!" ===== */
  'cat-tour': [
    /* 1 · Mei's classroom in Tsukuba watches Lina's online tour on the TV */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F2E6D0', 600)}
        <g transform="translate(560 150)"><P d={rr(-26, -20, 52, 40, 3, 601)} c={C.paper} sh /><P d={rr(-22, -8, 44, 24, 2, 602)} c={C.sky} /><Txt x={0} y={-9} s={9} t="MON" c={C.blue} /><Txt x={0} y={12} s={15} t="12" /></g>
      </> },
      { z: -0.55, node: <>
        <P d={rr(-20, 250, 640, 80, 0, 603)} c={C.wood3} />
        {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-20 + i * 120} 254L${10 + i * 120} 300`} stroke={C.wood} strokeWidth={1.4} opacity={0.6} />)}
        <P d={rr(268, 200, 10, 52, 2, 604)} c={C.dark} /><P d={rr(322, 200, 10, 52, 2, 605)} c={C.dark} /><P d={rr(240, 244, 120, 8, 3, 606)} c={C.dark} />
        <P d={rr(178, 64, 244, 150, 10, 607)} c={C.dark} sh o={0.3} />
        <svg x={190} y={76} width={220} height={126} viewBox="190 76 220 126" overflow="hidden">
          <rect x={190} y={76} width={220} height={126} fill="#FCEBD0" />
          <Cloud x={232} y={100} s={0.5} seed={608} cls="pc-drift" />
          <Stall x={300} y={214} w={120} h={70} seed={609} />
          <Basket x={390} y={168} s={0.55} seed={610}><g className="pc-sway"><path d="M8 -26C16 -38 10 -48 2 -50" fill="none" stroke={CAT.fur} strokeWidth={6} strokeLinecap="round" /></g></Basket>
          <Person x={262} y={226} h={110} who="lina" armL={160} animL="pc-wave" armR={-20} mouth="open" boil={false} seed={611} />
        </svg>
        <circle cx={300} cy={208} r={2.4} fill={C.red} />
      </> },
      peek(170, 256),
      { z: 0, node: <>
        <Person x={84} y={290} h={172} who="sora" armL={-20} armR={-100} animR="pc-point" mouth="smile" look={6} seed={612} />
        <Person x={500} y={290} h={170} who="mei" flip armL={160} animL="pc-wave" armR={14} mouth="open" seed={613} />
      </> },
      { z: 0.9, node: <>
        <P d={rr(-30, 258, 200, 70, 4, 614)} c={C.wood} sh /><P d={rr(-34, 252, 208, 10, 3, 615)} c={C.wood3} />
        <P d={rr(430, 258, 200, 70, 4, 616)} c={C.wood} sh /><P d={rr(426, 252, 208, 10, 3, 617)} c={C.wood3} />
        <Pencil x={120} y={246} rot={84} seed={618} /><Book x={470} y={244} w={24} h={14} c={C.green} rot={-6} seed={619} />
      </> },
    ] },
    /* 2 · "I come to this market every day. People are buying souvenirs now." */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#FCEBD0" /><g transform="translate(60 60)"><g className="pc-spin-slow"><P d={blob(0, 0, 18, 18, 620, 0.03, 16)} c={C.yellow} sh /></g></g><Cloud x={210} y={60} s={0.6} seed={621} cls="pc-drift" /></> },
      { z: -0.7, node: <><House x={-30} y={210} w={80} h={70} c="#EBC9A6" seed={622} /><House x={60} y={205} w={70} h={56} c="#F2DAB8" seed={623} /><P d={band(-40, 340, 205, 2, 2, 340, 624)} c={C.sand} /></> },
      { z: -0.55, node: <Stall x={150} y={262} w={150} h={120} c={C.blue} seed={625}>
        {[172, 204, 236, 268].map((fx, i) => <g key={i}><path d={`M${fx} 116v14`} stroke="#9C6B3A" strokeWidth={1} /><g transform={`translate(${fx} 136)`}><g className={i % 2 ? 'pc-sway' : undefined}><FishToy x={0} y={0} s={0.6} rot={90} seed={626 + i} /></g></g></g>)}
      </Stall> },
      { z: -0.3, node: <>
        <Person x={196} y={262} h={120} who="kid1" armL={-60} armR={20} mouth="smile" seed={630} holdL={<FishToy x={12} y={-52} s={0.8} seed={631} />} />
        <Person x={262} y={264} h={116} who="kid2" flip armL={-120} armR={-20} mouth="open" seed={632} holdL={<FishToy x={16} y={-88} s={0.8} seed={633} />} />
      </> },
      peek(236, 274),
      { z: 0, node: <Person x={88} y={306} h={192} who="lina" armL={160} armR={-100} animR="pc-point" mouth="open" seed={634}
        holdL={<Phone x={-24} y={-110} s={1} rot={-10} />} /> },
      { z: 0.9, node: <Basket x={262} y={306} s={1.15} seed={635}><FishToy x={-12} y={-30} s={0.9} rot={-20} seed={636} /><FishToy x={10} y={-32} s={0.9} rot={15} seed={637} /></Basket> },
    ] },
    /* 3 · A cat appears behind Lina. "Are you looking at the cat?" */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#FCEBD0" /><Cloud x={80} y={52} s={0.55} seed={640} cls="pc-drift2" /></> },
      { z: -0.55, node: <Stall x={140} y={262} w={160} h={128} c={C.red} seed={641}>
        {[160, 196, 232, 268].map((fx, i) => <g key={i}><path d={`M${fx} 104v14`} stroke="#9C6B3A" strokeWidth={1} /><FishToy x={fx} y={126} s={0.6} rot={90} seed={642 + i} /></g>)}
      </Stall> },
      { z: -0.3, node: <Basket x={238} y={216} s={1} seed={646}><g className="pc-pop"><Cat x={0} y={-36} s={1.05} pose="peek" seed={647} /></g></Basket> },
      peek(38, 280),
      { z: 0, node: <Person x={116} y={306} h={186} who="lina" armL={-130} armR={20} mouth="open" look={-4} seed={648}
        holdL={<Phone x={18} y={-96} s={1} rot={8} />} /> },
      { z: 0.9, node: <><P d={blob(16, 300, 40, 30, 649, 0.12)} c={C.leaf} sh /><P d={blob(-6, 284, 22, 18, 650)} c={C.leaf2} /><P d={blob(296, 304, 30, 26, 651, 0.12)} c={C.green2} sh /></> },
    ] },
    /* 4 · The cat runs off with a souvenir */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#FCEBD0" /><Cloud x={230} y={56} s={0.55} seed={660} cls="pc-drift" /></> },
      { z: -0.55, node: <Stall x={150} y={262} w={150} h={124} c={C.red} seed={661}>
        {[170, 206, 270].map((fx, i) => <g key={i}><path d={`M${fx} 112v14`} stroke="#9C6B3A" strokeWidth={1} /><FishToy x={fx} y={132} s={0.6} rot={90} seed={662 + i} /></g>)}
      </Stall> },
      { z: -0.1, node: <><g transform="translate(206 176)"><g className="pc-pop"><Cat x={0} y={0} s={1.25} pose="run" fish seed={665} /></g></g>
        <g className="pc-twinkle"><FishToy x={168} y={124} s={0.7} rot={-40} seed={666} /></g><g className="pc-twinkle2"><FishToy x={278} y={150} s={0.7} rot={30} seed={667} /></g></> },
      peek(266, 280),
      { z: 0, node: <Person x={82} y={306} h={180} who="lina" armL={160} armR={-160} mouth="o" seed={668} holdL={<Phone x={-24} y={-108} s={1} rot={-14} />} /> },
      { z: 0.9, node: <Basket x={262} y={308} s={1.1} seed={669}><FishToy x={0} y={-30} s={0.9} rot={10} seed={670} /></Basket> },
    ] },
    /* 5 · "What are you doing now?" "I'm running to the old palace!" */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#D9ECF6" /><Cloud x={240} y={48} s={0.6} seed={680} cls="pc-drift" /></> },
      { z: -0.7, node: <Palace x0={-10} x1={310} y={222} h={150} seed={681} /> },
      { z: -0.45, node: <><P d={rr(-40, 218, 380, 120, 0, 682)} c="#D8CFC2" />{[0, 1, 2, 3, 4, 5, 6].map(i => <P key={i} d={rr(-20 + i * 52, 236 + (i % 2) * 14, 40, 10, 3, 683 + i)} c="#C7BCAD" />)}</> },
      peek(266, 250),
      { z: 0, node: <>
        <Person x={102} y={300} h={180} who="lina" armL={60} armR={-60} mouth="open" look={8} seed={690} holdL={<Phone x={-40} y={-50} s={1} rot={40} />} />
        {L('M30 200h-24M34 222h-30M28 244h-20', '#FFFFFF', 3)}
        <g transform="translate(232 290)"><g className="pc-pop"><Cat x={0} y={0} s={1} pose="run" fish seed={691} /></g></g>
      </> },
      { z: 0.9, node: <><P d={rr(282, 150, 8, 160, 2, 692)} c={C.dark} sh /><P d={blob(286, 146, 14, 12, 693)} c="#FFF2A8" sh /><P d={blob(300, 300, 30, 28, 694, 0.12)} c={C.leaf} sh /></> },
    ] },
    /* 6 · At the palace: the cat is the famous tour guide */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#D9ECF6" /><Cloud x={120} y={60} s={0.9} seed={700} cls="pc-drift" /><Cloud x={500} y={50} s={0.7} seed={701} cls="pc-drift2" /></> },
      { z: -0.7, node: <Palace x0={70} x1={530} y={228} h={176} seed={702} /> },
      { z: -0.5, node: <><P d={rr(-40, 224, 680, 120, 0, 703)} c="#D8CFC2" /><P d={rr(150, 214, 300, 14, 3, 704)} c="#E8DCC6" sh /><P d={rr(120, 226, 360, 14, 3, 705)} c="#E2D4BB" sh /></> },
      { z: -0.2, node: <><P d={rr(300, 168, 64, 60, 3, 706)} c="#EFE3CB" sh /><P d={rr(294, 162, 76, 10, 3, 707)} c="#D8C29C" />
        <Cat x={332} y={164} s={1.1} pose="sit" crown fish seed={708} />
        <g className="pc-twinkle"><Star x={290} y={110} r={6} seed={709} /></g><g className="pc-twinkle2"><Star x={378} y={96} r={5} seed={710} /></g></> },
      peek(566, 274),
      { z: 0, node: <>
        <Person x={122} y={292} h={176} who="lina" armL={160} armR={-30} mouth="open" look={6} seed={711} holdL={<Phone x={-24} y={-110} s={1} rot={-10} />} />
        <Person x={462} y={292} h={150} who="kid1" flip armL={160} armR={10} mouth="o" seed={712} holdL={<Phone x={-24} y={-110} s={1.1} rot={-6} />} />
        <Person x={528} y={294} h={144} who="kid2" flip armL={150} armR={-20} mouth="smile" seed={713} holdL={<Phone x={-22} y={-108} s={1.1} rot={-10} />} />
      </> },
      { z: 0.95, node: <><g transform="translate(36 300)"><P d={cut([[-34, -34], [34, -34], [26, 10], [-26, 10]], 714, 0.6)} c={C.orange} sh /><P d={blob(-12, -44, 12, 12, 715)} c={C.pink2} /><P d={blob(10, -46, 13, 12, 716)} c={C.yellow} /><P d={blob(0, -56, 10, 10, 717)} c={C.red} /></g>
        <g transform="translate(590 302)"><P d={cut([[-38, -34], [38, -34], [30, 10], [-30, 10]], 718, 0.6)} c={C.orange} sh /><P d={blob(-14, -44, 13, 12, 719)} c={C.pink2} /><P d={blob(10, -46, 13, 12, 720)} c={C.yellow} /><P d={blob(-2, -56, 11, 10, 721)} c={C.red} /></g></> },
    ] },
  ],

  /* ===== Comic 3 · NH2 Unit 4 "Mei, the Perfect Guest?" ===== */
  'perfect-guest': [
    /* 1 · Mei arrives with a big suitcase and a book of 100 rules */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#CFE9F7" /><Cloud x={110} y={70} s={0.9} seed={800} cls="pc-drift" /><Cloud x={300} y={40} s={0.6} seed={801} cls="pc-drift2" /></> },
      { z: -0.7, node: <><P d={band(-40, 640, 200, 8, 1.5, 340, 802)} c={C.grass} /><Tree x={40} y={210} s={1.1} seed={803} cls="pc-sway" /></> },
      { z: -0.55, node: <>
        <P d={cut([[330, 92], [490, 26], [650, 92]], 804, 1)} c="#C97858" sh />
        <P d={rr(345, 90, 290, 172, 3, 805)} c="#F3DDBF" sh />
        <P d={rr(372, 120, 56, 46, 3, 806)} c={C.sky2} /><path d="M400 120v46M372 143h56" stroke="#F3DDBF" strokeWidth={3} />
        <P d={rr(560, 120, 56, 46, 3, 807)} c={C.sky2} /><path d="M588 120v46M560 143h56" stroke="#F3DDBF" strokeWidth={3} />
        <P d={rr(470, 160, 76, 102, 3, 808)} c="#5B3A29" /><P d={rr(462, 154, 92, 10, 2, 809)} c="#C99D6B" />
        <P d={rr(440, 258, 140, 12, 2, 810)} c="#CFC4B4" sh />
        <P d={rr(-40, 262, 680, 80, 0, 811)} c="#D8CFC2" />
      </> },
      peek(50, 268),
      { z: 0, node: <>
        <Person x={275} y={288} h={176} who="mei" armL={-40} armR={40} mouth="open" seed={812} holdL={<RuleBook x={4} y={-56} s={0.95} seed={813} />} />
        <Person x={472} y={266} h={164} who="lina" flip armL={160} animL="pc-wave" armR={14} mouth="open" seed={814} />
        <Person x={530} y={264} h={194} who="mom" flip armL={-30} armR={20} mouth="smile" seed={815} />
      </> },
      { z: 0.3, node: <Suitcase x={192} y={292} s={1.15} seed={816} /> },
      { z: 0.95, node: <><P d={blob(30, 300, 56, 38, 817, 0.12)} c={C.leaf} sh /><P d={blob(6, 278, 24, 18, 818)} c={C.leaf2} /><P d={blob(54, 276, 7, 7, 819)} c={C.pink2} /><P d={blob(20, 266, 6, 6, 820)} c={C.yellow} /></> },
    ] },
    /* 2 · "You don't have to take off your shoes here." */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F4E4C9', 830)}
        <g transform="translate(150 70)"><P d={rr(-30, -22, 60, 44, 3, 831)} c={C.wood} sh /><P d={rr(-24, -16, 48, 32, 2, 832)} c="#CDEBF8" /><Tsukuba x0={-24} x1={24} y={16} h={16} seed={833} /></g>
        {[40, 260].map((hx, i) => <P key={i} d={blob(hx, 70, 5, 5, 834 + i)} c={C.wood2} />)}
      </> },
      { z: -0.55, node: <><P d={rr(-20, 244, 340, 80, 0, 836)} c={C.wood3} />{[0, 1, 2, 3].map(i => <path key={i} d={`M${-20 + i * 100} 248L${10 + i * 100} 300`} stroke={C.wood} strokeWidth={1.4} opacity={0.6} />)}</> },
      peek(260, 274),
      { z: 0, node: <>
        <Person x={66} y={300} h={180} who="mei" armL={-40} armR={40} mouth="o" seed={837} holdL={<Shoes x={4} y={-50} s={1} />} />
        <Person x={198} y={302} h={200} who="mom" flip armL={120} armR={10} mouth="smile" seed={838} />
      </> },
      { z: 0.9, node: <><P d={rr(20, 290, 150, 26, 4, 839)} c="#C96E5B" sh /><Txt x={95} y={308} s={11} t="WELCOME" c="#FFE2B8" /></> },
      { z: 0.95, node: <g transform="translate(276 304)"><P d={rr(-20, -46, 6, 44, 2, 840)} c={C.blue} /><P d={rr(6, -52, 6, 50, 2, 841)} c={C.red} /><P d={cut([[-24, -30], [24, -30], [20, 4], [-20, 4]], 842, 0.6)} c={C.navy} sh /></g> },
    ] },
    /* 3 · "We must save water." "Three minutes!" */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE6EE" />
        {Array.from({ length: 8 }, (_, i) => <path key={'h' + i} d={`M-40 ${i * 40}H340`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} />)}
        {Array.from({ length: 9 }, (_, i) => <path key={'v' + i} d={`M${i * 40} -40V340`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} />)}
      </> },
      { z: -0.55, node: <>
        <P d={rr(134, -40, 8, 150, 2, 850)} c={C.grey} /><P d={cut([[124, 108], [152, 108], [146, 120], [130, 120]], 851, 0.4)} c={C.grey} sh />
        <g className="pc-twinkle">{[[130, 140], [146, 160], [136, 186], [152, 206]].map(([dx, dy], i) => <P key={i} d={blob(dx, dy, 3, 5, 852 + i)} c={C.sea} />)}</g>
        <g className="pc-twinkle2">{[[140, 132], [128, 170], [150, 182], [134, 214]].map(([dx, dy], i) => <P key={i} d={blob(dx, dy, 3, 5, 860 + i)} c={C.sea2} />)}</g>
        <P d={rr(-20, 246, 340, 80, 0, 870)} c="#E8EEF5" />
      </> },
      peek(230, 244),
      { z: 0, node: <>
        <Person x={70} y={300} h={180} who="mei" armL={160} armR={30} mouth="open" seed={871} holdL={<Timer x={-24} y={-110} s={1.1} />} />
        <g transform="translate(70 300) scale(1.44)"><P d={cut([[2, -80], [14, -80], [16, -46], [6, -44]], 872, 0.5)} c={C.pink2} /></g>
        <Person x={206} y={304} h={196} who="mom" flip armL={165} animL="pc-point" armR={10} mouth="smile" seed={873} />
      </> },
      { z: 0.9, node: <><P d={rr(170, 258, 170, 70, 18, 874)} c="#FFFFFF" sh o={0.22} /><P d={rr(176, 252, 158, 12, 6, 875)} c="#E8EEF5" />
        <g transform="translate(212 252)"><g className="pc-bob"><P d={blob(0, -6, 10, 8, 876)} c={C.yellow} sh /><P d={blob(7, -15, 7, 6, 877)} c={C.yellow} /><P d={cut([[13, -15], [19, -13], [13, -11]], 878, 0.2)} c={C.orange} /><circle cx={8} cy={-17} r={1.2} fill="#231915" /></g></g></> },
    ] },
    /* 4 · Rule 52: finish everything! → "Your plate is clean! Have some more!" */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F7E3C8', 880)}
        <Window x={196} y={46} w={80} h={66} seed={881}><rect x={196} y={46} width={80} height={66} fill="#FBD3A8" /><P d={blob(236, 100, 14, 14, 882)} c={C.orange} /></Window>
      </> },
      { z: 0, node: <>
        <Person x={84} y={330} h={200} who="mei" armL={-60} armR={30} mouth="flat" look={-4} seed={883} holdL={<Pencil x={22} y={-60} len={26} rot={-20} c={C.grey} seed={884} />} />
        <g className="pc-twinkle"><P d={blob(124, 168, 4, 6, 885)} c={C.sea} /></g><g className="pc-twinkle2"><P d={blob(44, 160, 3.4, 5, 886)} c={C.sea} /></g>
        <Person x={222} y={318} h={200} who="mom" flip armL={-78} armR={20} mouth="open" seed={887} holdL={<Plate x={44} y={-56} s={0.8} food={2} seed={888} />} />
      </> },
      peek(278, 214),
      { z: 0.9, node: <><Table x={-20} y={236} w={340} seed={889} /><Plate x={92} y={240} s={1} food={0} seed={890} />
        <g transform="translate(286 238)"><P d={cut([[-12, -38], [12, -38], [14, 0], [-14, 0]], 891, 0.5)} c="#DCEFF7" sh /><P d={cut([[-12, -24], [12, -24], [13, 0], [-13, 0]], 892, 0.5)} c={C.sky2} /></g></> },
    ] },
    /* 5 · Lina's advice: "You don't have to finish it. Leave a little." */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F7E3C8', 900)}
        <Window x={20} y={150} w={60} h={50} seed={901}><rect x={20} y={150} width={60} height={50} fill="#FBD3A8" /></Window>
      </> },
      { z: 0, node: <>
        <Person x={80} y={330} h={200} who="mei" armL={-40} armR={30} mouth="o" seed={902} />
        <g transform="translate(130 128)"><g className="pc-twinkle"><P d={blob(0, 0, 10, 11, 903)} c="#FFF2A8" sh /><P d={rr(-4, 9, 8, 6, 2, 904)} c={C.grey} /><path d="M-15 -8l-5-3M15 -8l5-3M0 -15v-6" stroke={C.yellow} strokeWidth={2.2} strokeLinecap="round" /></g></g>
        <Person x={206} y={328} h={196} who="lina" flip armL={20} armR={-110} animR="pc-point" mouth="open" look={-6} seed={905} />
      </> },
      peek(26, 214),
      { z: 0.9, node: <><Table x={-20} y={236} w={340} seed={906} /><Plate x={92} y={240} s={1} food={1} seed={907} />
        <g transform="translate(18 238)"><P d={cut([[-12, -38], [12, -38], [14, 0], [-14, 0]], 908, 0.5)} c="#DCEFF7" sh /><P d={cut([[-12, -24], [12, -24], [13, 0], [-13, 0]], 909, 0.5)} c={C.sky2} /></g></> },
    ] },
    /* 6 · Talking with the host family is fun */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#E9DCEF', 920)}
        <Window x={250} y={92} w={100} h={64} seed={921}><rect x={250} y={92} width={100} height={64} fill="#33406F" /><P d={blob(330, 112, 9, 9, 922)} c="#FFF2A8" /><Star x={270} y={108} r={4} seed={923} cls="pc-twinkle" /><Star x={296} y={130} r={3} seed={924} cls="pc-twinkle2" /></Window>
        <g transform="translate(36 260)"><P d={rr(-3, -150, 6, 150, 2, 925)} c={C.dark} /><P d={cut([[-22, -150], [22, -150], [14, -184], [-14, -184]], 926, 0.5)} c="#FFE9A8" sh /></g>
      </> },
      { z: -0.55, node: <><P d={rr(-20, 250, 640, 80, 0, 927)} c={C.wood3} /><Sofa x={380} y={262} w={190} seed={928} /></> },
      peek(278, 244),
      { z: 0, node: <>
        <Person x={150} y={290} h={168} who="lina" armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={929} />
        <Person x={300} y={292} h={176} who="mei" armL={-40} armR={40} mouth="open" look={-4} seed={930} />
        <Person x={500} y={290} h={190} who="mom" flip armL={-40} armR={20} mouth="smile" look={4} seed={931} />
      </> },
      { z: 0.3, node: <RuleBook x={396} y={286} s={0.9} rot={70} seed={932} /> },
      { z: 0.9, node: <><P d={rr(170, 266, 260, 60, 4, 933)} c={C.wood} sh /><P d={rr(164, 260, 272, 10, 3, 934)} c={C.wood3} />
        <g transform="translate(236 258)"><P d={rr(-30, -6, 60, 6, 1, 935)} c={C.paper} sh /><P d={rr(-24, -10, 14, 6, 1, 936)} c={C.red} /><P d={rr(4, -10, 14, 6, 1, 937)} c={C.blue} /></g>
        <g transform="translate(360 258)"><P d={cut([[-8, -14], [8, -14], [6, 0], [-6, 0]], 938, 0.3)} c="#FFFFFF" sh /><P d={cut([[16, -14], [32, -14], [30, 0], [18, 0]], 939, 0.3)} c={C.pink} sh /></g></> },
    ] },
  ],

  /* ===== Comic 4 · NH3 Unit 3 "Operation: Sea Otter" ===== */
  'sea-otter': [
    /* 1 · The library: "Sea otters are in danger!" */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#E7EEF5', 1000)}
        <Window x={300} y={80} w={110} h={80} seed={1001}><rect x={300} y={80} width={110} height={80} fill="#CDEBF8" /><Tsukuba x0={290} x1={420} y={166} h={56} seed={1002} /></Window>
      </> },
      { z: -0.55, node: <><P d={rr(-20, 250, 640, 80, 0, 1003)} c="#C9B7A0" /><Shelf x={-14} y={60} w={160} h={194} seed={1004} /><Shelf x={480} y={60} w={150} h={194} seed={1005} /></> },
      peek(218, 250),
      { z: 0, node: <>
        <Person x={238} y={292} h={176} who="mei" armL={-40} armR={40} mouth="open" seed={1006}
          holdL={<Tablet x={4} y={-54} w={36} h={26} seed={1007}><P d={blob(-4, 0, 6, 4, 1008)} c={OT.fur} /><path d="M5 -3h6M5 1h6M5 5h4" stroke={C.grey} strokeWidth={1} /></Tablet>} />
        <Person x={456} y={294} h={180} who="sora" flip armL={-50} armR={50} mouth="o" seed={1009} holdL={<Plush x={6} y={-40} s={0.9} seed={1010} />} />
      </> },
      { z: 0.9, node: <><P d={rr(120, 262, 360, 70, 4, 1011)} c={C.wood} sh /><P d={rr(114, 256, 372, 10, 3, 1012)} c={C.wood3} />
        <Book x={150} y={244} w={34} h={10} c={C.red} seed={1013} /><Book x={152} y={234} w={30} h={10} c={C.sky2} seed={1014} /><Book x={148} y={224} w={32} h={10} c={C.yellow} seed={1015} /></> },
    ] },
    /* 2 · The article: population went down */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E7EEF5', 1020)}<Shelf x={-20} y={30} w={110} h={150} seed={1021} /></> },
      { z: 0.3, node: <Tablet x={168} y={168} w={236} h={160} rot={-3} seed={1022}>
        <Txt x={0} y={-52} s={12} t="SEA OTTERS IN DANGER" c={C.red2} />
        <P d={rr(-100, -40, 92, 64, 3, 1023)} c="#BFE3F5" /><Otter x={-50} y={-2} s={0.62} seed={1024} />
        {[44, 36, 27, 18, 9].map((bh, i) => <P key={i} d={rr(8 + i * 18, 22 - bh * 1.3, 12, bh * 1.3, 1, 1025 + i)} c={C.orange} />)}
        <path d="M10 -32L94 6" stroke={C.red} strokeWidth={2.6} strokeLinecap="round" /><path d="M94 6l-10 -1M94 6l-3 -9" stroke={C.red} strokeWidth={2.6} strokeLinecap="round" />
        <Txt x={54} y={34} s={7} t="POPULATION" c={C.navy} />
        <path d="M-100 34h90M-100 42h70" stroke={C.grey} strokeWidth={2} />
      </Tablet> },
      peek(272, 286),
      { z: 0.5, node: <Person x={44} y={346} h={166} who="sora" armL={-50} armR={50} mouth="sad" look={6} seed={1031} holdL={<Plush x={6} y={-40} s={0.9} seed={1032} />} /> },
      { z: 0.95, node: <g transform="translate(282 306)"><P d={cut([[-18, -28], [18, -28], [15, 14], [-15, 14]], 1033, 0.6)} c={C.sky2} sh o={0.25} /><Pencil x={-7} y={-36} rot={-8} seed={1034} /><Pencil x={4} y={-38} rot={6} c={C.pink2} seed={1035} /><Pencil x={12} y={-32} rot={14} c={C.green} seed={1036} /></g> },
    ] },
    /* 3 · "I want everyone to know about this!" "Then let's make a poster!" */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E7EEF5', 1040)}</> },
      { z: -0.55, node: <><P d={rr(-20, 250, 340, 80, 0, 1041)} c="#C9B7A0" /><Shelf x={166} y={40} w={150} h={210} seed={1042} /></> },
      peek(62, 244),
      { z: 0, node: <>
        <Person x={104} y={305} h={190} who="sora" armL={160} armR={-30} mouth="open" look={-6} seed={1043} holdL={<Plush x={-24} y={-118} s={0.95} seed={1044} />} />
        <Person x={236} y={305} h={180} who="mei" flip armL={165} animL="pc-point" armR={10} mouth="smile" seed={1045} />
        <g transform="translate(268 128)"><g className="pc-twinkle"><P d={blob(0, 0, 9, 10, 1046)} c="#FFF2A8" sh /><P d={rr(-4, 8, 8, 5, 2, 1047)} c={C.grey} /></g></g>
      </> },
      { z: 0.9, node: <><P d={rr(-30, 262, 140, 70, 4, 1048)} c={C.wood} sh /><P d={rr(-34, 256, 148, 10, 3, 1049)} c={C.wood3} /><Book x={70} y={244} w={34} h={10} c={C.green} seed={1050} /><Book x={74} y={234} w={30} h={10} c={C.pink2} seed={1051} /></> },
    ] },
    /* 4 · Friends help them make a poster; Sora sleeps like a sea otter */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F3E7D3', 1060)}
        <g transform="translate(150 64)"><P d={rr(-90, -26, 180, 52, 3, 1061)} c={C.board} sh /><Txt x={0} y={6} s={13} t="Sea Otter Day!" c="#F4F1E6" w={500} /></g>
      </> },
      { z: -0.55, node: <><P d={rr(-20, 246, 340, 80, 0, 1062)} c={C.wood3} />
        <P d={rr(84, 196, 6, 54, 2, 1063)} c={C.dark} /><P d={rr(232, 196, 6, 54, 2, 1064)} c={C.dark} /><P d={rr(60, 186, 200, 14, 3, 1065)} c={C.wood} sh /></> },
      { z: -0.3, node: <Lying x={248} y={180} h={150} who="sora" armL={-60} armR={60} mouth="smile" seed={1066} boil={false} holdL={<Plush x={4} y={-50} s={0.9} seed={1067} />} /> },
      peek(266, 262),
      { z: 0, node: <>
        <Person x={50} y={300} h={146} who="kid1" armL={-70} armR={20} mouth="smile" seed={1068} holdL={<P d={rr(8, -66, 4, 26, 2, 1069)} c={C.wood3} />} />
        <Person x={252} y={300} h={142} who="kid2" flip armL={-70} armR={20} mouth="open" seed={1070} holdL={<P d={rr(8, -66, 4, 26, 2, 1071)} c={C.wood3} />} />
      </> },
      { z: 0.5, node: <Poster x={150} y={270} w={210} h={64} seed={1072} c="#FFFDF6">
        <Txt x={18} y={-8} s={11} t="SAVE ENDANGERED" c={C.red2} /><Txt x={18} y={8} s={11} t="ANIMALS" c={C.red2} />
        <Plush x={-78} y={4} s={0.8} seed={1073} /><P d={blob(60, 22, 20, 5, 1074)} c={C.sea} />
      </Poster> },
      { z: 0.95, node: <><PaintCup x={286} y={304} c={C.blue} seed={1075} /><PaintCup x={14} y={306} c={C.red} seed={1076} /></> },
    ] },
    /* 5 · The school festival: "It is easy for us to take action." */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#FDF0D5', 1080)}
        <path d="M-40 52Q150 92 340 52" fill="none" stroke="#9C6B3A" strokeWidth={1.4} />
        {Array.from({ length: 9 }, (_, i) => { const bx = -10 + i * 38; const by = 52 + Math.sin((i / 8) * Math.PI) * 20; return <P key={i} d={cut([[bx - 10, by - 2], [bx + 10, by], [bx, by + 18]], 1081 + i, 0.3)} c={[C.red, C.yellow, C.sky2, C.green, C.pink2][i % 5]} />; })}
      </> },
      { z: -0.55, node: <><P d={rr(-20, 248, 340, 80, 0, 1090)} c="#D8CFC2" />
        <Poster x={150} y={168} w={150} h={104} seed={1091} c="#FFFDF6">
          <Txt x={0} y={-30} s={10} t="SAVE THE SEA OTTERS!" c={C.red2} />
          <Otter x={-26} y={4} s={0.5} seed={1092} />
          <Txt x={24} y={0} s={7} t="BEACH CLEAN-UP" c={C.navy} /><Txt x={24} y={12} s={7} t="SUNDAY 9:00" c={C.navy} />
          <P d={band(-70, 70, 34, 2, 3, 48, 1093)} c={C.sea} />
        </Poster></> },
      peek(26, 274),
      { z: 0, node: <>
        <Person x={70} y={305} h={182} who="sora" armL={-100} armR={20} mouth="flat" look={6} seed={1094} />
        <Person x={236} y={305} h={178} who="mei" flip armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={1095} />
      </> },
      { z: 0.95, node: <><P d={blob(4, 302, 34, 30, 1096, 0.12)} c={C.leaf} sh /><P d={blob(24, 284, 16, 14, 1097)} c={C.leaf2} /><Plant x={292} y={306} s={1} seed={1098} /></> },
    ] },
    /* 6 · Beach clean-up: the sea otter says thank you */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#CFEAF6" /><Cloud x={120} y={110} s={0.8} seed={1100} cls="pc-drift" /><Cloud x={380} y={120} s={0.6} seed={1101} cls="pc-drift2" />
        <g transform="translate(200 108)"><g className="pc-flap"><path d="M-10 0Q-5 -7 0 0Q5 -7 10 0" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g></g></> },
      { z: -0.75, node: <P d={band(-40, 640, 150, 3, 4, 340, 1102)} c={C.sea2} /> },
      { z: -0.45, node: <g transform="translate(540 178)"><g className="pc-bob"><Otter x={0} y={0} s={1.2} seed={1103} /></g></g> },
      { z: -0.35, node: <g className="pc-waves"><P d={band(-60, 660, 190, 4, 7, 340, 1104, 1)} c={C.sea} /></g> },
      { z: -0.2, node: <><P d={band(-60, 660, 218, 4, 3, 340, 1105)} c={C.sand} /><P d={band(-60, 660, 214, 2, 9, 222, 1106, 2)} c={C.foam} op={0.9} /></> },
      { z: -0.12, node: <><Person x={96} y={258} h={118} who="kid1" armL={20} armR={-20} mouth="smile" seed={1107} holdL={<TrashBag x={-22} y={-26} s={0.8} seed={1108} />} />
        <Person x={150} y={262} h={112} who="kid2" flip armL={40} armR={-10} mouth="open" seed={1109} /></> },
      peek(38, 274),
      { z: 0, node: <>
        <Person x={262} y={292} h={170} who="mei" armL={20} armR={40} mouth="smile" seed={1110} holdL={<TrashBag x={-24} y={-30} s={1} seed={1111} />} />
        <Person x={440} y={294} h={172} who="sora" armL={-20} armR={-110} animR="pc-point" mouth="open" seed={1112} />
      </> },
      { z: 0.95, node: <><Rock x={44} y={298} rx={50} ry={30} seed={1113} /><Rock x={92} y={306} rx={26} ry={16} c="#8B8278" seed={1114} />
        <g transform="translate(590 300)"><P d={cut([[-18, -30], [18, -30], [14, 4], [-14, 4]], 1115, 0.5)} c={C.red} sh /><path d="M-16 -30Q0 -52 16 -30" fill="none" stroke={C.dark} strokeWidth={2} /></g></> },
    ] },
  ],
};
export function scenesFor(comicId: string): Scene[] { return SCENES[comicId] || []; }
