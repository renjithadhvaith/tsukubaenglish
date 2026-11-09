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
type Who = 'mei' | 'sora' | 'lina' | 'mom' | 'mmom' | 'kid1' | 'kid2' | 'renji' | 'kate';
type PersonP = { x: number; y: number; h?: number; who: Who; flip?: boolean; armL?: number; armR?: number; animL?: string; animR?: string; mouth?: 'smile' | 'open' | 'o' | 'flat' | 'sad'; look?: number; boil?: boolean; sit?: boolean; seed?: number; holdR?: ReactNode; holdL?: ReactNode };
const LOOKS: Record<Who, { skin: string; hair: string; top: string; top2: string; bottom: string; legs: string; shoe: string; style: 'bob' | 'short' | 'braids' | 'pony' | 'curly'; dress?: boolean; collar?: boolean; hood?: boolean; apron?: boolean; tie?: boolean }> = {
  mei: { skin: C.skinM, hair: C.hair, top: C.navy, top2: C.white, bottom: C.navy2, legs: C.skinM, shoe: '#5B3A29', style: 'bob', collar: true },
  sora: { skin: C.skinS, hair: C.hairL, top: C.green, top2: C.green2, bottom: '#56627E', legs: '#56627E', shoe: '#E9E4DA', style: 'short', hood: true },
  lina: { skin: C.skinL, hair: '#1E1612', top: C.yellow, top2: C.orange, bottom: C.yellow, legs: C.skinL, shoe: '#8A4B2A', style: 'braids', dress: true },
  mom: { skin: C.skinL, hair: '#1E1612', top: '#8E6BB8', top2: '#6E4F99', bottom: '#8E6BB8', legs: C.skinL, shoe: '#5B3A29', style: 'pony', dress: true },
  mmom: { skin: C.skinM, hair: '#6B3038', top: '#F6E7D4', top2: '#E07A8A', bottom: '#C96B78', legs: C.skinM, shoe: '#5B3A29', style: 'pony', dress: true, apron: true },
  renji: { skin: '#A8693F', hair: '#17110E', top: '#4F86B5', top2: '#B23129', bottom: '#3B4258', legs: '#3B4258', shoe: '#2B2320', style: 'short', tie: true },
  kate: { skin: '#F6D5BE', hair: '#9C4A22', top: '#2F7F86', top2: '#F6E7D4', bottom: '#2F7F86', legs: '#F6D5BE', shoe: '#5B3A29', style: 'pony', dress: true, collar: true },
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
/** The back arm is drawn BEHIND the body (and the head). An angle that swings it inward (0 … 55°) or up over the head
    (120 … 180°) hides it completely, and the character looks one-armed (Mr. Renji in G7 Unit 2, and 250+ other panels).
    So a back arm always swings OUT: a hanging arm hangs just outside the body, a raised arm goes up on its own side.
    Angles that already show the arm (outward, sideways, crossed in front at 60 … 110°) are kept as they are. */
export const backArm = (a: number): number => {
  /* 56 … 115° swings it BEHIND the body to the other shoulder, where only a twisted hand pokes out (Mr. Renji at the
     table tennis): it goes out on its own side instead, at the same height */
  const r = a > -15 && a <= 55 ? -16 - Math.max(0, a) * 0.3 : a > 55 && a <= 180 ? -a : a;
  return r <= -160 || r >= 170 ? -152 : r; /* straight up would sit on the edge of the head: lean it out a little */
};
/** 🙋 Natural arms (2026-11-09). The FRONT arm hangs from the left shoulder and is drawn ON TOP of the body, so an angle
    that swings it across (−10 … −140°) lays it over the chest — through Mr. Renji's name tag — or leaves the hand on the
    tummy, which looked odd in many panels. So:
    - pointing or reaching ACROSS the body → the arm on that side (the back arm) does it, outward, and the front arm
      hangs at the side. Not when the back arm is already busy (raised, waving, both arms hugging something) or the
      front hand is holding a prop that was placed for it (holdL): those poses are left exactly as drawn.
    - a hand resting in front of the body or the face → it hangs (or is raised) on its own side instead. */
export function natArms(armL: number, armR: number, animL?: string, animR?: string, holdL?: unknown) {
  const fx = (a: number) => -11 - Math.sin((a * Math.PI) / 180) * 32, fy = (a: number) => Math.cos((a * Math.PI) / 180) * 32;
  const across = (a: number) => fx(a) > -12 && fy(a) > -30; /* the front hand ends over the chest, tummy or past the body */
  const overFace = (a: number) => Math.hypot(fx(a), fy(a) + 23) < 20; /* … or over the face */
  const r = backArm(armR);
  const backFree = !animR && r <= -10 && r >= -40; /* the back arm is only hanging */
  if (holdL) return { l: armL, r, al: animL, ar: animR };
  if (across(armL) && fy(armL) < 26 && backFree) return { l: 16, r: backArm(armL), al: undefined, ar: animL }; /* point / reach with the near arm */
  if (across(armL) || overFace(armL)) {
    if (overFace(armL) || fy(armL) < 0) return { l: 150, r, al: animL, ar: animR }; /* raised: up on its own side */
    return { l: 16, r, al: animL, ar: animR };                                    /* resting on the tummy: hang at the side */
  }
  return { l: armL, r, al: animL, ar: animR };
}
export function Person(pp: PersonP) {
  const { x, y, h = 140, who, flip = false, armL = 12, armR = -12, animL, animR, mouth = 'smile', look = 0, boil = true, sit = false, seed = 3 } = pp;
  const K = LOOKS[who]; const s = h / 125; const sd = seed * 31;
  const A = natArms(armL, armR, animL, animR, pp.holdL);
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
        <Arm sx={11} sy={bodyTop + 6} ang={A.r} len={34} col={K.top} skin={K.skin} anim={A.ar} sd={sd + 7} />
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
        {K.tie && <>
          <P d={cut([[-9, bodyTop + 1], [9, bodyTop + 1], [3, bodyTop + 8], [0, bodyTop + 5], [-3, bodyTop + 8]], sd + 41, 0.4)} c={C.white} />
          <P d={cut([[-2.4, bodyTop + 6], [2.4, bodyTop + 6], [3.4, bodyTop + 14], [0, bodyTop + 27], [-3.4, bodyTop + 14]], sd + 42, 0.3)} c={K.top2} />
        </>}
        {K.apron && <P d={cut([[-12, bodyTop + 10], [12, bodyTop + 10], [14, hipY + 4], [0, hipY + 8], [-14, hipY + 4]], sd + 40, 0.45)} c={K.top2} />}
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
        <Arm sx={-11} sy={bodyTop + 6} ang={A.l} len={34} col={K.top} skin={K.skin} anim={A.al} sd={sd + 26} />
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

/* ---------- paper animals (v38): Tora (tiger), Pan (panda), Kiki (koala), Momo (rabbit), Cam (camel), Mr. Fox ---------- */
export type Kind = 'tiger' | 'panda' | 'koala' | 'rabbit' | 'camel' | 'fox';
const AN: Record<Kind, { fur: string; fur2: string; belly: string; arm: string; paw: string; leg: string; foot: string }> = {
  tiger: { fur: '#F2A23C', fur2: '#4A2A12', belly: '#FFF0D2', arm: '#F2A23C', paw: '#FFE6B8', leg: '#F2A23C', foot: '#FFE6B8' },
  panda: { fur: '#FBF8F2', fur2: '#26211F', belly: '#FFFFFF', arm: '#2B2623', paw: '#2B2623', leg: '#2B2623', foot: '#2B2623' },
  koala: { fur: '#A9B0BB', fur2: '#8A919D', belly: '#E4E7EC', arm: '#A9B0BB', paw: '#8A919D', leg: '#A9B0BB', foot: '#8A919D' },
  rabbit: { fur: '#F3EEF2', fur2: '#F4A6B0', belly: '#FFFFFF', arm: '#F3EEF2', paw: '#F9D0D6', leg: '#F3EEF2', foot: '#F9D0D6' },
  camel: { fur: '#D9AA5F', fur2: '#B98640', belly: '#F0D9A8', arm: '#D9AA5F', paw: '#B98640', leg: '#D9AA5F', foot: '#B98640' },
  fox: { fur: '#E9763A', fur2: '#2B2623', belly: '#FFF3E6', arm: '#E9763A', paw: '#2B2623', leg: '#2B2623', foot: '#2B2623' },
};
type AnimalP = { x: number; y: number; h?: number; kind: Kind; flip?: boolean; armL?: number; armR?: number; animL?: string; animR?: string; mouth?: 'smile' | 'open' | 'o' | 'flat' | 'sad'; look?: number; boil?: boolean; seed?: number; holdL?: ReactNode; holdR?: ReactNode; glasses?: boolean; hat?: ReactNode; sleep?: boolean; scarf?: string };
export function Animal(pp: AnimalP) {
  const { x, y, h = 140, kind, flip = false, armL = 12, armR = -12, animL, animR, mouth = 'smile', look = 0, boil = true, seed = 3, glasses = false, sleep = false, scarf } = pp;
  const NA = natArms(armL, armR, animL, animR, pp.holdL);
  const K = AN[kind]; const s = h / 125; const sd = seed * 31;
  const legH = 34, hipY = -legH - 2, bodyTop = hipY - 36, headY = bodyTop - 18;
  const eyeY = headY + ({ tiger: -1, panda: 0, koala: -3, rabbit: 0, camel: -4, fox: -1 } as Record<Kind, number>)[kind];
  const m0 = headY + ({ tiger: 11, panda: 11, koala: 15, rabbit: 10, camel: 18, fox: 16 } as Record<Kind, number>)[kind];
  const [hrx, hry] = ({ tiger: [19, 17], panda: [19.5, 16.5], koala: [18.5, 16.5], rabbit: [15.5, 17], camel: [13.5, 20.5], fox: [18.5, 15.5] } as Record<Kind, number[]>)[kind];
  const dark = '#231915';
  const ears = () => {
    if (kind === 'tiger') return <><P d={blob(-14, headY - 14, 7.5, 7.5, sd + 30)} c={K.fur} sh /><P d={blob(14, headY - 14, 7.5, 7.5, sd + 31)} c={K.fur} sh /><P d={blob(-14, headY - 13, 3.8, 3.8, sd + 32)} c={K.belly} /><P d={blob(14, headY - 13, 3.8, 3.8, sd + 33)} c={K.belly} /></>;
    if (kind === 'panda') return <><P d={blob(-15, headY - 14, 8, 8, sd + 30)} c={K.fur2} sh /><P d={blob(15, headY - 14, 8, 8, sd + 31)} c={K.fur2} sh /></>;
    if (kind === 'koala') return <><P d={blob(-19, headY - 9, 11.5, 11.5, sd + 30, 0.08)} c={K.fur} sh /><P d={blob(19, headY - 9, 11.5, 11.5, sd + 31, 0.08)} c={K.fur} sh /><P d={blob(-19, headY - 9, 6.5, 6.5, sd + 32, 0.1)} c={K.belly} /><P d={blob(19, headY - 9, 6.5, 6.5, sd + 33, 0.1)} c={K.belly} /></>;
    if (kind === 'rabbit') return <><g transform={`rotate(-10 -7 ${headY - 8})`}><P d={blob(-7, headY - 28, 5.6, 19, sd + 30)} c={K.fur} sh /><P d={blob(-7, headY - 27, 2.8, 14, sd + 32)} c={K.fur2} /></g><g transform={`rotate(10 7 ${headY - 8})`}><P d={blob(7, headY - 28, 5.6, 19, sd + 31)} c={K.fur} sh /><P d={blob(7, headY - 27, 2.8, 14, sd + 33)} c={K.fur2} /></g></>;
    if (kind === 'camel') return <><P d={blob(-15, headY - 8, 4.5, 6.5, sd + 30)} c={K.fur} sh /><P d={blob(15, headY - 8, 4.5, 6.5, sd + 31)} c={K.fur} sh /></>;
    return <><P d={cut([[-17, headY - 2], [-13, headY - 29], [-3, headY - 12]], sd + 30, 0.4)} c={K.fur} sh /><P d={cut([[17, headY - 2], [13, headY - 29], [3, headY - 12]], sd + 31, 0.4)} c={K.fur} sh /><P d={cut([[-14, headY - 8], [-12, headY - 22], [-6, headY - 12]], sd + 32, 0.2)} c={K.fur2} /><P d={cut([[14, headY - 8], [12, headY - 22], [6, headY - 12]], sd + 33, 0.2)} c={K.fur2} /></>;
  };
  const face = () => {
    const bl = <><circle cx={-11} cy={headY + 6} r={2.8} fill={C.pink2} opacity={0.7} /><circle cx={11} cy={headY + 6} r={2.8} fill={C.pink2} opacity={0.7} /></>;
    const eyes = sleep
      ? <>{L(`M-8.5 ${eyeY + 1}q3 3.4 6 0M2.5 ${eyeY + 1}q3 3.4 6 0`, dark, 1.6)}</>
      : kind === 'panda'
        ? <g className="pc-blink"><ellipse cx={-7} cy={eyeY} rx={2.3} ry={2.8} fill="#fff" /><ellipse cx={7} cy={eyeY} rx={2.3} ry={2.8} fill="#fff" /><circle cx={-7} cy={eyeY + 0.4} r={1.3} fill={dark} /><circle cx={7} cy={eyeY + 0.4} r={1.3} fill={dark} /></g>
        : <g className="pc-blink" style={{ animationDelay: (-(seed % 7) * 0.7) + 's' }}><ellipse cx={-6.4} cy={eyeY} rx={1.9} ry={kind === 'koala' ? 1.7 : 2.4} fill={dark} /><ellipse cx={6.4} cy={eyeY} rx={1.9} ry={kind === 'koala' ? 1.7 : 2.4} fill={dark} /></g>;
    const gl = glasses ? <g fill="#FFFFFF" fillOpacity={0.35} stroke="#3A2A22" strokeWidth={1.5}><circle cx={-6.4} cy={eyeY} r={5.4} /><circle cx={6.4} cy={eyeY} r={5.4} /><path d={`M-1 ${eyeY}h2`} fill="none" /></g> : null;
    let upper: ReactNode = null;
    if (kind === 'tiger') upper = <>
      <path d={`M-3.4 ${headY - 15}l1 6M0 ${headY - 16}v7M3.4 ${headY - 15}l-1 6M-19 ${headY + 1}l6 1.4M-19 ${headY + 6}l6 -.6M19 ${headY + 1}l-6 1.4M19 ${headY + 6}l-6 -.6`} stroke={K.fur2} strokeWidth={2.3} strokeLinecap="round" fill="none" />
      <P d={blob(0, m0 - 3, 10, 7, sd + 40)} c={K.belly} />{bl}
      <P d={cut([[-3.2, m0 - 8], [3.2, m0 - 8], [0, m0 - 4.5]], sd + 41, 0.2)} c="#E56F7A" /></>;
    if (kind === 'panda') upper = <>
      <g transform={`rotate(24 -7 ${eyeY})`}><P d={blob(-7, eyeY, 5.4, 7.4, sd + 40)} c={K.fur2} /></g><g transform={`rotate(-24 7 ${eyeY})`}><P d={blob(7, eyeY, 5.4, 7.4, sd + 41)} c={K.fur2} /></g>
      <P d={blob(0, m0 - 3, 9, 7, sd + 42)} c="#FFFFFF" /><P d={blob(0, m0 - 6, 3.6, 2.6, sd + 43)} c={K.fur2} /></>;
    if (kind === 'koala') upper = <><P d={blob(0, headY + 6, 5.4, 7.6, sd + 40)} c="#3B3F4A" sh /><circle cx={-1.6} cy={headY + 3} r={1.3} fill="#fff" opacity={0.5} />{bl}</>;
    if (kind === 'rabbit') upper = <>{bl}<P d={cut([[-2.8, m0 - 6.4], [2.8, m0 - 6.4], [0, m0 - 3.6]], sd + 40, 0.15)} c="#F08A9A" />{L(`M0 ${m0 - 3.4}v2.4`, '#B96F7B', 1)}</>;
    if (kind === 'camel') upper = <><P d={blob(0, headY + 11, 11, 10.5, sd + 40)} c={K.belly} /><circle cx={-3.2} cy={headY + 9} r={1.1} fill="#7A5A30" /><circle cx={3.2} cy={headY + 9} r={1.1} fill="#7A5A30" />{L(`M-9.4 ${eyeY - 3.8}l-1.8 -2.2M-6.4 ${eyeY - 4.6}v-2.8M-3.4 ${eyeY - 3.8}l1.6 -2.2M9.4 ${eyeY - 3.8}l1.8 -2.2M6.4 ${eyeY - 4.6}v-2.8M3.4 ${eyeY - 3.8}l-1.6 -2.2`, dark, 1.1)}</>;
    if (kind === 'fox') upper = <>
      <P d={blob(-11.5, headY + 8, 8, 6, sd + 40)} c="#fff" /><P d={blob(11.5, headY + 8, 8, 6, sd + 41)} c="#fff" />
      <P d={cut([[-11, headY + 2], [11, headY + 2], [2, headY + 17], [-2, headY + 17]], sd + 42, 0.3)} c="#fff" /><P d={blob(0, headY + 16.4, 3, 2.3, sd + 43)} c={K.fur2} /></>;
    const mouthN = mouth === 'smile' ? L(`M-3.6 ${m0}Q0 ${m0 + 3.5} 3.6 ${m0}`, '#6B2E26', 1.5)
      : mouth === 'flat' ? L(`M-3 ${m0 + 1.5}L3 ${m0 + 1.5}`, '#6B2E26', 1.5)
      : mouth === 'sad' ? L(`M-3.4 ${m0 + 2.6}Q0 ${m0} 3.4 ${m0 + 2.6}`, '#6B2E26', 1.5)
      : mouth === 'open' ? <path d={`M-4 ${m0 - 0.5}Q0 ${m0 + 7.5} 4 ${m0 - 0.5}Z`} fill="#7A2C2A" />
      : <ellipse cx={0} cy={m0 + 1.6} rx={2.2} ry={2.8} fill="#7A2C2A" />;
    const teeth = kind === 'rabbit' && (mouth === 'smile' || mouth === 'flat') ? <P d={rr(-2.2, m0 + 1, 4.4, 4, 1, sd + 44, 0.2)} c="#fff" /> : null;
    return <>{upper}{eyes}{gl}{teeth}{mouthN}</>;
  };
  const tail = () => {
    if (kind === 'tiger') return <g className="pc-sway"><path d={`M12 ${hipY + 3}C38 ${hipY + 6} 42 ${hipY - 18} 31 ${hipY - 30}`} fill="none" stroke={K.fur} strokeWidth={8} strokeLinecap="round" /><path d={`M12 ${hipY + 3}C38 ${hipY + 6} 42 ${hipY - 18} 31 ${hipY - 30}`} fill="none" stroke={K.fur2} strokeWidth={8} strokeLinecap="round" strokeDasharray="3 9" /></g>;
    if (kind === 'rabbit') return <P d={blob(17, hipY + 5, 6.5, 6.5, sd + 50)} c="#fff" sh />;
    if (kind === 'fox') return <g transform={`translate(24 ${hipY - 2}) rotate(30)`}><g className="pc-sway"><P d={blob(0, -13, 10.5, 21, sd + 50, 0.06)} c={K.fur} sh /><P d={blob(0, -28, 7.6, 9, sd + 51)} c="#fff" /></g></g>;
    if (kind === 'camel') return <path d={`M12 ${hipY + 2}q16 4 12 -12`} fill="none" stroke={K.fur2} strokeWidth={3} strokeLinecap="round" />;
    return null;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={boil ? 'pc-boil' : undefined} style={{ animationDelay: (-(seed % 5) * 0.11) + 's' }}>
        <ellipse cx={0} cy={1} rx={23} ry={3.6} fill="#3a2410" opacity={0.14} />
        {tail()}
        <P d={rr(-10, hipY + 2, 8.5, legH, 3, sd + 3)} c={K.leg} sh /><P d={rr(1.5, hipY + 2, 8.5, legH, 3, sd + 4)} c={K.leg} sh />
        <P d={blob(-6.5, -2, 8.6, 4.4, sd + 5)} c={K.foot} /><P d={blob(6.8, -2, 8.6, 4.4, sd + 6)} c={K.foot} />
        <Arm sx={11} sy={bodyTop + 6} ang={NA.r} len={34} col={AN[kind].arm} skin={K.paw} anim={NA.ar} sd={sd + 7} />
        <P d={rr(-15, bodyTop, 30, hipY - bodyTop + 3, 9, sd + 10)} c={K.fur} sh />
        {kind === 'panda' && <P d={rr(-15, bodyTop, 30, 11, 6, sd + 12)} c={K.fur2} />}
        <P d={blob(0, (bodyTop + hipY) / 2 + 3, kind === 'fox' ? 8 : 9.5, 14, sd + 11)} c={K.belly} />
        {kind === 'tiger' && <path d={`M-15 ${bodyTop + 10}l7 3M-15 ${bodyTop + 19}l7 2M15 ${bodyTop + 10}l-7 3M15 ${bodyTop + 19}l-7 2M-15 ${bodyTop + 28}l6 1M15 ${bodyTop + 28}l-6 1`} stroke={K.fur2} strokeWidth={2.6} strokeLinecap="round" fill="none" />}
        {scarf && <P d={rr(-10, bodyTop - 4, 20, 8, 3.5, sd + 13)} c={scarf} sh />}
        <g transform={`rotate(${look} 0 ${headY + 10})`}>
          {ears()}
          <P d={blob(0, headY, hrx, hry, sd + 22, 0.03)} c={K.fur} sh />
          {face()}
          {pp.hat && <g transform={`translate(0 ${headY})`}>{pp.hat}</g>}
        </g>
        <Arm sx={-11} sy={bodyTop + 6} ang={NA.l} len={34} col={AN[kind].arm} skin={K.paw} anim={NA.al} sd={sd + 26} />
        {pp.holdL}{pp.holdR}
      </g>
    </g>
  );
}

/* ---------- props for comics 5–7 (v38: the animal comics) ---------- */
function starsBg(w: number, h: number, seed: number, n = 10) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => <Star key={i} x={8 + r() * (w - 16)} y={8 + r() * h * 0.5} r={3 + r() * 3} seed={seed + i} cls={i % 2 ? 'pc-twinkle' : 'pc-twinkle2'} />);
}
function Burst({ x, y, r = 30, c = C.yellow, t, ts = 12, tc = C.red2, seed = 1, cls = 'pc-pop' }: { x: number; y: number; r?: number; c?: string; t?: string; ts?: number; tc?: string; seed?: number; cls?: string }) {
  const p: Pt[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const k = i % 2 ? 0.62 : 1; p.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.8]); }
  return <g transform={`translate(${x} ${y})`}><g className={cls}><P d={cut(p, seed, 0.6, 30)} c={c} sh />{t && <Txt x={0} y={ts * 0.35} s={ts} t={t} c={tc} />}</g></g>;
}
function Pine({ x, y, s = 1, c = '#2F6B52', c2 = '#3C8062', seed = 700, cls }: { x: number; y: number; s?: number; c?: string; c2?: string; seed?: number; cls?: string }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}>
    <P d={rr(-4, -10, 8, 12, 1, seed)} c={C.wood2} />
    <P d={cut([[-23, -8], [23, -8], [0, -48]], seed + 1, 0.7)} c={c} sh />
    <P d={cut([[-18, -34], [18, -34], [0, -70]], seed + 2, 0.7)} c={c2} sh />
    <P d={cut([[-13, -58], [13, -58], [0, -94]], seed + 3, 0.6)} c={c} sh />
  </g></g>);
}
function Sun({ x, y, r = 28, seed = 710 }: { x: number; y: number; r?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y})`}><g className="pc-spin-slow">
    {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`rotate(${i * 36})`}><P d={cut([[-4, -r - 6], [4, -r - 6], [0, -r - 20]], seed + i, 0.3)} c={C.orange} /></g>)}
    <P d={blob(0, 0, r, r, seed + 20, 0.03, 16)} c={C.yellow} sh />
  </g></g>;
}
function Moon({ x, y, r = 26, seed = 720 }: { x: number; y: number; r?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}><g className="pc-glow"><circle r={r * 1.5} fill="#FFF6C9" opacity={0.2} /></g>
    <P d={blob(0, 0, r, r, seed, 0.02, 16)} c="#FFF3C4" sh />
    <P d={blob(-r * 0.3, -r * 0.2, r * 0.2, r * 0.18, seed + 1)} c="#F1E2A3" /><P d={blob(r * 0.3, r * 0.25, r * 0.25, r * 0.2, seed + 2)} c="#F1E2A3" /><P d={blob(r * 0.1, -r * 0.5, r * 0.1, r * 0.09, seed + 3)} c="#F1E2A3" />
  </g>);
}
function Cactus({ x, y, s = 1, seed = 730 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-7, -58, 14, 58, 6, seed)} c={C.leaf} sh />
    <P d={rr(-24, -42, 8, 24, 4, seed + 1)} c={C.leaf} /><P d={rr(-24, -26, 18, 8, 4, seed + 2)} c={C.leaf} />
    <P d={rr(16, -48, 8, 26, 4, seed + 3)} c={C.leaf} /><P d={rr(6, -28, 18, 8, 4, seed + 4)} c={C.leaf} />
    <P d={blob(0, -60, 5, 4, seed + 5)} c={C.pink2} /><path d="M0 -52v48M-20 -38v12M20 -44v14" stroke="#3F7A3A" strokeWidth={1.2} opacity={0.6} />
  </g>);
}
function Stump({ x, y, s = 1, seed = 740 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-17, 0], [17, 0], [13, -22], [-13, -22]], seed, 0.8)} c={C.wood2} sh />
    <P d={blob(0, -22, 14, 5, seed + 1)} c={C.wood3} /><path d="M-7 -22q7 -4 14 0M-3 -22q3 -2 6 0" fill="none" stroke={C.wood} strokeWidth={1.2} />
  </g>);
}
function Log({ x, y, w, seed = 750 }: { x: number; y: number; w: number; seed?: number }) {
  return (<g><P d={rr(x, y - 22, w, 22, 9, seed)} c={C.wood2} sh /><path d={`M${x + 12} ${y - 15}h${w - 40}M${x + 24} ${y - 8}h${w - 60}`} stroke={C.wood} strokeWidth={1.4} opacity={0.7} /><P d={blob(x + w - 2, y - 11, 8, 11, seed + 1)} c={C.wood3} /></g>);
}
function Lantern({ x, y, s = 1, seed = 760 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><g className="pc-glow"><circle cy={-12} r={26} fill="#FFF2A8" opacity={0.28} /></g>
    <P d={rr(-9, -26, 18, 5, 2, seed)} c={C.dark} /><P d={rr(-10, -22, 20, 24, 5, seed + 1)} c="#E8A33C" sh /><P d={rr(-6, -18, 12, 16, 3, seed + 2)} c="#FFF2A8" /><P d={rr(-9, 2, 18, 4, 2, seed + 3)} c={C.dark} /></g>);
}
function Firefly({ x, y, r = 3, cls = 'pc-twinkle' }: { x: number; y: number; r?: number; cls?: string }) {
  return <g className={cls}><circle cx={x} cy={y} r={r * 3} fill="#FFF6A0" opacity={0.28} /><circle cx={x} cy={y} r={r} fill="#FFE45A" /></g>;
}
function Bottle({ x, y, s = 1, rot = 0, seed = 770 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-8, -34, 16, 40, 6, seed)} c="#CFEAF7" sh o={0.2} /><P d={rr(-3.5, -42, 7, 10, 2, seed + 1)} c="#CFEAF7" /><P d={rr(-4.6, -46, 9.2, 5, 2, seed + 2)} c={C.blue} />
    <P d={rr(-8, -20, 16, 10, 1, seed + 3)} c={C.green} /><path d="M-4.5 -30v8" stroke="#fff" strokeWidth={1.8} opacity={0.85} />
  </g>);
}
function PlasticBag({ x, y, s = 1, rot = 0, seed = 780 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-8 -26q0 -14 -3 -17M8 -26q0 -14 3 -17" stroke="#C9D3DD" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <P d={cut([[-14, -26], [14, -26], [19, 0], [-19, 0]], seed, 0.8)} c="#F2F6FA" sh o={0.2} /><path d="M-12 -12q12 7 24 0" stroke="#D3DCE5" strokeWidth={1.4} fill="none" />
  </g>);
}
function NoSign({ x, y, s = 1, seed = 790 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-1.8, -14, 3.6, 58, 1, seed)} c={C.wood2} />
    <g transform="translate(0 -14)"><P d={blob(0, 0, 21, 21, seed + 1, 0.02, 16)} c="#fff" sh /><PlasticBag x={0} y={11} s={0.7} seed={seed + 2} />
      <circle r={17.5} fill="none" stroke={C.red} strokeWidth={4} /><path d="M-12.4 -12.4L12.4 12.4" stroke={C.red} strokeWidth={4} /></g>
  </g>);
}
function EcoBag({ x, y, s = 1, seed = 800 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 -26q0 -18 10 -18q10 0 10 18" fill="none" stroke={C.green2} strokeWidth={3} strokeLinecap="round" />
    <P d={rr(-17, -28, 34, 34, 4, seed)} c={C.leaf2} sh /><P d={blob(0, -12, 8, 8, seed + 1)} c="#fff" /><path d="M0 -6q-6 -4 -2 -12q6 2 2 12" fill={C.green2} />
  </g>);
}
function Bin({ x, y, s = 1, c = '#4E9E60', label = 'RECYCLE', seed = 810 }: { x: number; y: number; s?: number; c?: string; label?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-25, -54], [25, -54], [21, 0], [-21, 0]], seed, 0.6)} c={c} sh o={0.25} /><P d={rr(-28, -62, 56, 10, 3, seed + 1)} c={C.green2} />
    <Txt x={0} y={-26} s={8} t={label} c="#fff" /><path d="M-13 -46v36M13 -46v36" stroke="#000" strokeOpacity={0.12} strokeWidth={1.5} />
  </g>);
}
function Board4R({ x, y, s = 1, seed = 820 }: { x: number; y: number; s?: number; seed?: number }) {
  const cards: [string, string, number, number][] = [['REFUSE', C.red, -34, -92], ['REDUCE', C.orange, 34, -92], ['REUSE', C.green, -34, -64], ['RECYCLE', C.sea, 34, -64]];
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-52, -30], [-46, -30], [-60, 6], [-66, 6]], seed, 0.4)} c={C.wood2} /><P d={cut([[52, -30], [46, -30], [60, 6], [66, 6]], seed + 1, 0.4)} c={C.wood2} />
    <P d={rr(-68, -124, 136, 98, 4, seed + 2)} c="#FFFDF6" sh /><Txt x={0} y={-110} s={10} t="THE 4Rs" c={C.navy} />
    {cards.map(([t, c, cx, cy], i) => <g key={i}><P d={rr(cx - 29, cy - 11, 58, 24, 3, seed + 3 + i)} c={c} /><Txt x={cx} y={cy + 4} s={8.4} t={t} c="#fff" /></g>)}
  </g>);
}
function EndSign({ x, y, s = 1, seed = 830 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-4, -52, 8, 56, 2, seed)} c={C.wood2} sh /><P d={rr(-46, -92, 92, 46, 5, seed + 1)} c="#FFF8E9" sh />
    <P d={cut([[-11, -88], [11, -88], [0, -65]], seed + 2, 0.3)} c={C.yellow} /><Txt x={0} y={-71} s={9} t="!" c={C.red2} />
    <Txt x={0} y={-53} s={9.4} t="ENDANGERED" c={C.red2} />
  </g>);
}
function Flower({ x, y, s = 1, c = C.pink2, seed = 840 }: { x: number; y: number; s?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0V-16" stroke={C.green2} strokeWidth={2} /><P d={blob(0, -19, 6.5, 6.5, seed)} c={c} /><circle cy={-19} r={2.6} fill={C.yellow} /></g>);
}
function Butterfly({ x, y, s = 1, c = C.orange, cls = 'pc-flap', seed = 850 }: { x: number; y: number; s?: number; c?: string; cls?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}><P d={blob(-7, -3, 7, 6, seed)} c={c} /><P d={blob(7, -3, 7, 6, seed + 1)} c={c} /><P d={blob(-5, 5, 4.4, 4, seed + 2)} c={C.yellow} /><P d={blob(5, 5, 4.4, 4, seed + 3)} c={C.yellow} /></g><path d="M0 -6V8" stroke={C.dark} strokeWidth={1.8} strokeLinecap="round" /></g>);
}
/* --- comic 6 (field trip) --- */
function Bus({ x, y, s = 1, seed = 860 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-122, -104, 244, 84, 14, seed)} c="#F6C84C" sh o={0.22} /><P d={rr(-122, -40, 244, 8, 2, seed + 1)} c={C.red} />
    {[0, 1, 2, 3].map(i => <P key={i} d={rr(-110 + i * 38, -92, 31, 30, 4, seed + 2 + i)} c={C.sky2} />)}
    <P d={rr(44, -94, 34, 62, 4, seed + 8)} c={C.sky} /><path d="M61 -94v62" stroke="#E8B53A" strokeWidth={2} />
    <P d={rr(84, -92, 30, 30, 4, seed + 9)} c={C.sky2} /><Txt x={-44} y={-24} s={10} t="FIELD TRIP" c={C.navy} />
    <P d={rr(110, -36, 16, 8, 2, seed + 10)} c="#C9C9C9" /><P d={blob(116, -50, 5, 6, seed + 11)} c="#FFF2A8" />
    {[-72, 70].map((wx, i) => <g key={i}><circle cx={wx} cy={-18} r={17} fill={C.dark} /><circle cx={wx} cy={-18} r={7} fill="#CFCFCF" /></g>)}
  </g>);
}
function Binoculars({ x, y, s = 1, seed = 870 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-13, -9, 11, 18, 4, seed)} c={C.dark} sh /><P d={rr(2, -9, 11, 18, 4, seed + 1)} c={C.dark} sh /><P d={rr(-4, -3, 8, 6, 2, seed + 2)} c={C.grey} /><P d={blob(-7.5, 9, 6, 2.6, seed + 3)} c={C.blue} /><P d={blob(7.5, 9, 6, 2.6, seed + 4)} c={C.blue} /></g>;
}
function Bento({ x, y, s = 1, c = '#E8554E', empty = false, seed = 880 }: { x: number; y: number; s?: number; c?: string; empty?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-24, -18, 48, 18, 4, seed)} c={c} sh /><P d={rr(-20, -22, 40, 8, 3, seed + 1)} c={empty ? '#F6E7D0' : '#FFF8E9'} />
    {!empty && <><P d={blob(-9, -22, 8, 4, seed + 2)} c="#fff" /><P d={blob(7, -22, 6, 3.6, seed + 3)} c={C.yellow} /><P d={blob(16, -23, 3.4, 3, seed + 4)} c={C.red} /></>}
  </g>);
}
function Camera({ x, y, s = 1, seed = 890 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-18, -13, 36, 25, 5, seed)} c={C.dark} sh /><P d={rr(8, -18, 9, 6, 2, seed + 1)} c={C.yellow} /><circle r={9} fill="#6A7488" /><circle r={5.6} fill="#BFE3F5" /><circle cx={-2} cy={-2} r={1.6} fill="#fff" /></g>;
}
function Flag({ x, y, s = 1, seed = 900 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-1.6, -48, 3.2, 62, 1, seed)} c={C.wood2} /><g className="pc-sway"><P d={cut([[1.5, -48], [34, -40], [1.5, -30]], seed + 1, 0.4)} c={C.red} sh /></g></g>;
}
function Mat({ x, y, w, seed = 910 }: { x: number; y: number; w: number; seed?: number }) {
  const cols = Math.floor(w / 24);
  return (<g><P d={cut([[x + 14, y], [x + w - 14, y], [x + w + 24, y + 48], [x - 24, y + 48]], seed, 0.8)} c="#F5D9D5" sh />
    {Array.from({ length: cols }, (_, i) => i % 2 ? null : <path key={i} d={`M${x + 14 + i * ((w - 28) / cols)} ${y}h${(w - 28) / cols}l${(48 * (w - 28) / cols) * 0 + 8} 48h${-((w - 28) / cols)}z`} fill="#E8554E" opacity={0.55} />)}</g>);
}
function SchoolBldg({ x, y, s = 1, seed = 920 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-34, -30, 68, 30, 2, seed)} c="#F3E9D6" sh /><P d={rr(-38, -34, 76, 6, 2, seed + 1)} c="#C97858" /><P d={rr(-6, -22, 12, 22, 1, seed + 2)} c="#8A5A3B" />
    {[-24, -14, 10, 20].map((wx, i) => <P key={i} d={rr(wx - 3, -24, 7, 8, 1, seed + 3 + i)} c={C.sky2} />)}<P d={blob(0, -44, 6, 6, seed + 8, 0.02)} c="#fff" /><path d="M0 -44V-40M0 -44h3" stroke={C.dark} strokeWidth={1} />
  </g>);
}
/* --- comic 7 (dream day) --- */
function Rocket({ x, y, s = 1, flame = false, seed = 930 }: { x: number; y: number; s?: number; flame?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {flame && <g className="pc-pop"><P d={blob(0, 14, 11, 22, seed, 0.1)} c={C.orange} /><P d={blob(0, 10, 6, 14, seed + 1, 0.1)} c={C.yellow} /></g>}
    <P d={cut([[-20, -30], [-40, 0], [-18, 0]], seed + 2, 0.5)} c={C.red} sh /><P d={cut([[20, -30], [40, 0], [18, 0]], seed + 3, 0.5)} c={C.red} sh />
    <P d={rr(-20, -118, 40, 118, 18, seed + 4)} c="#C8975E" sh /><P d={cut([[-18, -102], [18, -102], [0, -148]], seed + 5, 0.6)} c="#DDE3EC" sh />
    <circle cy={-76} r={13} fill="#EEF4F9" stroke="#8A97AA" strokeWidth={3} /><circle cy={-76} r={9} fill="#7FB6E0" /><circle cx={-3} cy={-79} r={2.4} fill="#fff" opacity={0.8} />
    <path d="M-20 -40H20M-20 -30H20" stroke="#A97C46" strokeWidth={2} /><Txt x={0} y={-46} s={8} t="MOON" c="#fff" />
  </g>);
}
function Mic({ x, y, s = 1, seed = 940 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-1.8, -58, 3.6, 60, 1, seed)} c={C.grey} /><P d={blob(0, 2, 12, 3.6, seed + 1)} c={C.dark} /><P d={blob(0, -66, 7.6, 10, seed + 2)} c="#5A5F6E" sh /><P d={blob(0, -70, 6, 6.4, seed + 3)} c="#C9CED9" /></g>;
}
function Note({ x, y, s = 1, c = C.blue, cls = 'pc-pop', seed = 950 }: { x: number; y: number; s?: number; c?: string; cls?: string; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}><P d={blob(0, 0, 7.4, 5.4, seed, 0.05)} c={c} sh /><P d={rr(5, -26, 3, 27, 1, seed + 1)} c={c} /><P d={cut([[8, -26], [18, -19], [8, -15]], seed + 2, 0.3)} c={c} /></g></g>;
}
function Loaf({ x, y, s = 1, seed = 960 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={blob(0, 0, 17, 9, seed, 0.05)} c="#A6CF7E" sh /><path d="M-8 -5l4 5M0 -7l4 6M8 -5l4 5" stroke="#6E9A4C" strokeWidth={1.6} strokeLinecap="round" /></g>;
}
function Tray({ x, y, s = 1, seed = 970, children }: { x: number; y: number; s?: number; seed?: number; children?: ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{children}<P d={rr(-30, -3, 60, 7, 3, seed)} c="#C9CED9" sh /><P d={rr(-35, -4, 8, 4, 2, seed + 1)} c={C.grey} /><P d={rr(27, -4, 8, 4, 2, seed + 2)} c={C.grey} /></g>;
}
function Desk({ x, y, w, seed = 980 }: { x: number; y: number; w: number; seed?: number }) {
  return <><P d={rr(x, y, w, 90, 3, seed)} c={C.wood3} sh /><P d={rr(x - 5, y - 7, w + 10, 12, 3, seed + 1)} c={C.wood} /></>;
}
function ChefHat({ seed = 990 }: { seed?: number }) {
  return <g><P d={rr(-11, -29, 22, 13, 2, seed)} c="#fff" sh /><P d={blob(-8, -32, 7.6, 6.6, seed + 1)} c="#fff" sh /><P d={blob(0, -36, 8.6, 7.6, seed + 2)} c="#fff" sh /><P d={blob(8, -32, 7.6, 6.6, seed + 3)} c="#fff" sh /></g>;
}
function PilotCap({ seed = 1000 }: { seed?: number }) {
  return <g><P d={blob(0, -15, 19.5, 10.5, seed)} c={C.navy} sh /><P d={rr(-17, -13, 34, 6, 2, seed + 1)} c="#1B2850" /><P d={rr(-9, -10, 18, 4, 2, seed + 2)} c="#10193A" /><P d={blob(0, -20, 5.6, 4.6, seed + 3)} c={C.yellow} /></g>;
}
function Helmet({ seed = 1010 }: { seed?: number }) {
  return <g><circle cx={0} cy={-1} r={24} fill="#CDE9FF" fillOpacity={0.34} stroke="#fff" strokeWidth={4} /><path d="M-14 -14q8 -9 18 -6" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.9} /><P d={rr(-18, 17, 36, 7, 3, seed)} c="#DDE3EC" /></g>;
}

/* ---------- funny paper aliens (v39): Zib (green, one eye), Pip (purple, three eyes), Blorp (orange, eyes on stalks) ---------- */
export type AlienKind = 'zib' | 'pip' | 'blorp';
const AL: Record<AlienKind, { body: string; body2: string; belly: string; boot: string }> = {
  zib: { body: '#7CCB5E', body2: '#5DAE45', belly: '#C3EBA8', boot: '#5A5F6E' },
  pip: { body: '#A884D8', body2: '#8A66BE', belly: '#DCCDF3', boot: '#3E6FB0' },
  blorp: { body: '#F29A7A', body2: '#D97B5C', belly: '#FFD9C9', boot: '#2E3F73' },
};
type AlienP = { x: number; y: number; h?: number; kind: AlienKind; flip?: boolean; armL?: number; armR?: number; animL?: string; animR?: string; mouth?: 'smile' | 'open' | 'o' | 'flat' | 'sad'; look?: number; boil?: boolean; seed?: number; holdL?: ReactNode; holdR?: ReactNode; hat?: ReactNode; spicy?: boolean; bow?: string };
export function Alien(pp: AlienP) {
  const { x, y, h = 130, kind, flip = false, armL = 12, armR = -12, animL, animR, mouth = 'smile', look = 0, boil = true, seed = 3, spicy = false, bow } = pp;
  const NA = natArms(armL, armR, animL, animR, pp.holdL);
  const K = AL[kind]; const body = spicy ? '#E5483B' : K.body; const s = h / 125; const sd = seed * 37;
  const legH = 30, hipY = -legH - 2, bodyTop = hipY - 34, headY = bodyTop - 22;
  const dark = '#231915';
  const m0 = headY + (kind === 'zib' ? 11 : kind === 'pip' ? 10 : 8);
  const mouthN = mouth === 'smile' ? L(`M-6 ${m0}Q0 ${m0 + 5} 6 ${m0}`, '#6B2E26', 1.8)
    : mouth === 'flat' ? L(`M-4 ${m0 + 1.5}L4 ${m0 + 1.5}`, '#6B2E26', 1.8)
    : mouth === 'sad' ? L(`M-4.5 ${m0 + 3}Q0 ${m0} 4.5 ${m0 + 3}`, '#6B2E26', 1.8)
    : mouth === 'open' ? <path d={`M-7 ${m0 - 1}Q0 ${m0 + 11} 7 ${m0 - 1}Z`} fill="#7A2C2A" />
    : <ellipse cx={0} cy={m0 + 2} rx={3} ry={3.8} fill="#7A2C2A" />;
  const eye = (ex: number, ey: number, r: number, k: number) => <g key={k}><circle cx={ex} cy={ey} r={r} fill="#fff" stroke={K.body2} strokeWidth={1.2} /><circle cx={ex + r * 0.12} cy={ey + r * 0.1} r={r * 0.48} fill={dark} /><circle cx={ex - r * 0.12} cy={ey - r * 0.22} r={r * 0.16} fill="#fff" /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={boil ? 'pc-boil' : undefined} style={{ animationDelay: (-(seed % 5) * 0.11) + 's' }}>
        <ellipse cx={0} cy={1} rx={22} ry={3.6} fill="#3a2410" opacity={0.14} />
        <P d={rr(-10, hipY + 2, 8.5, legH, 3, sd + 3)} c={K.body2} sh /><P d={rr(1.5, hipY + 2, 8.5, legH, 3, sd + 4)} c={K.body2} sh />
        <P d={blob(-6.5, -3, 9, 5.4, sd + 5)} c={K.boot} /><P d={blob(6.8, -3, 9, 5.4, sd + 6)} c={K.boot} />
        <Arm sx={12} sy={bodyTop + 7} ang={NA.r} len={32} col={body} skin={K.body2} anim={NA.ar} sd={sd + 7} />
        <P d={rr(-16, bodyTop, 32, hipY - bodyTop + 4, 13, sd + 10)} c={body} sh />
        <P d={blob(0, (bodyTop + hipY) / 2 + 4, 10, 12, sd + 11)} c={K.belly} />
        <P d={rr(-16, hipY - 6, 32, 5, 2, sd + 12)} c={C.yellow} />
        {bow && <><P d={cut([[0, bodyTop + 1], [-9, bodyTop - 4], [-9, bodyTop + 6]], sd + 13, 0.3)} c={bow} /><P d={cut([[0, bodyTop + 1], [9, bodyTop - 4], [9, bodyTop + 6]], sd + 14, 0.3)} c={bow} /><circle cx={0} cy={bodyTop + 1} r={2.4} fill={bow} /></>}
        <g transform={`rotate(${look} 0 ${headY + 12})`}>
          {kind === 'zib' && <g className="pc-sway">{L(`M-7 ${headY - 16}L-13 ${headY - 36}M7 ${headY - 16}L13 ${headY - 36}`, K.body2, 2.6)}<P d={blob(-13, headY - 38, 4.4, 4.4, sd + 20)} c={C.yellow} sh /><P d={blob(13, headY - 38, 4.4, 4.4, sd + 21)} c={C.pink2} sh /></g>}
          {kind === 'pip' && <><P d={cut([[-17, headY - 10], [-15, headY - 28], [-7, headY - 16]], sd + 20, 0.3)} c={C.pink} sh /><P d={cut([[17, headY - 10], [15, headY - 28], [7, headY - 16]], sd + 21, 0.3)} c={C.pink} sh /></>}
          {kind === 'blorp' && <g className="pc-sway">{L(`M-7 ${headY - 12}Q-10 ${headY - 24} -12 ${headY - 32}M7 ${headY - 12}Q10 ${headY - 24} 12 ${headY - 32}`, body, 3.4)}</g>}
          <P d={blob(0, headY, kind === 'pip' ? 21 : 22, kind === 'blorp' ? 17 : 19, sd + 22, 0.05)} c={body} sh />
          {kind === 'pip' && <><circle cx={-12} cy={headY + 7} r={2.6} fill={K.belly} opacity={0.8} /><circle cx={13} cy={headY - 9} r={2} fill={K.belly} opacity={0.8} /><circle cx={14} cy={headY + 8} r={1.6} fill={K.belly} opacity={0.8} /></>}
          <g className="pc-blink" style={{ animationDelay: (-(seed % 7) * 0.7) + 's' }}>
            {kind === 'zib' && eye(0, headY - 2, 9, 0)}
            {kind === 'pip' && [eye(-8, headY - 1, 4.8, 0), eye(8, headY - 1, 4.8, 1), eye(0, headY - 10, 4.2, 2)]}
            {kind === 'blorp' && <g className="pc-sway">{[eye(-12, headY - 34, 6, 0), eye(12, headY - 34, 6, 1)]}</g>}
          </g>
          {kind !== 'zib' && <><circle cx={-13} cy={headY + 6} r={3} fill={C.pink2} opacity={0.6} /><circle cx={13} cy={headY + 6} r={3} fill={C.pink2} opacity={0.6} /></>}
          {mouthN}
          {spicy && <g className="pc-smoke"><P d={blob(-14, headY - 48, 6, 5, sd + 30)} c="#fff" op={0.9} /><P d={blob(14, headY - 52, 7, 6, sd + 31)} c="#fff" op={0.8} /><P d={blob(0, headY - 62, 5, 4, sd + 32)} c="#fff" op={0.7} /></g>}
          {pp.hat && <g transform={`translate(0 ${headY})`}>{pp.hat}</g>}
        </g>
        <Arm sx={-12} sy={bodyTop + 7} ang={NA.l} len={32} col={body} skin={K.body2} anim={NA.al} sd={sd + 26} />
        {pp.holdL}{pp.holdR}
      </g>
    </g>
  );
}

/* ---------- props for comics 8–9 (v39: the alien comics) ---------- */
function UFO({ x, y, s = 1, beam = false, seed = 1700 }: { x: number; y: number; s?: number; beam?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {beam && <path d="M-30 8L-90 170H90L30 8Z" fill="#FFF6A0" opacity={0.3} />}
    <P d={cut([[-26, -6], [-22, -26], [-10, -36], [10, -36], [22, -26], [26, -6]], seed, 0.4)} c="#BFE9F5" sh />
    <path d="M-12 -28q6 -5 14 -4" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <P d={blob(0, 0, 64, 14, seed + 1, 0.02, 18)} c="#B9C3D3" sh /><P d={blob(0, 6, 40, 7, seed + 2, 0.02, 14)} c="#8A97AA" />
    {[-46, -23, 0, 23, 46].map((lx, i) => <g key={i} className={i % 2 ? 'pc-twinkle' : 'pc-twinkle2'}><circle cx={lx} cy={1} r={3.6} fill={[C.yellow, C.pink2, C.green, C.sky2, C.yellow][i]} /></g>)}
  </g>);
}
function FireStation({ x, y, s = 1, seed = 1710 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(36, -128, 30, 128, 2, seed)} c="#C9473D" sh /><P d={rr(32, -134, 38, 8, 2, seed + 1)} c="#9E2F27" />
    <P d={rr(-74, -96, 120, 96, 3, seed + 2)} c={C.red} sh /><P d={rr(-78, -102, 128, 10, 2, seed + 3)} c={C.red2} />
    <P d={rr(-64, -60, 92, 60, 2, seed + 4)} c="#D8DDE5" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-64 ${-50 + i * 11}h92`} stroke="#AEB6C4" strokeWidth={1.6} />)}
    <P d={rr(-56, -24, 70, 24, 4, seed + 5)} c={C.red} sh /><path d="M-52 -20h56M-52 -14h56" stroke="#F4E4C9" strokeWidth={1.6} /><circle cx={-42} cy={0} r={6} fill={C.dark} /><circle cx={4} cy={0} r={6} fill={C.dark} />
    <Txt x={-14} y={-72} s={10} t="FIRE STATION" c="#fff" />
  </g>);
}
function ZooGate({ x, y, s = 1, seed = 1720 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-70, -100, 18, 100, 3, seed)} c={C.wood} sh /><P d={rr(52, -100, 18, 100, 3, seed + 1)} c={C.wood} sh />
    <P d={rr(-80, -124, 160, 32, 8, seed + 2)} c={C.green} sh /><Txt x={0} y={-101} s={18} t="ZOO" c="#fff" />
    <P d={blob(-62, -128, 10, 8, seed + 3)} c={C.yellow} /><P d={blob(62, -128, 10, 8, seed + 4)} c={C.grey} />
  </g>);
}
function Elephant({ x, y, s = 1, flip = false, seed = 1730 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  const g = '#A9B0BB';
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-30, -12, 10, 26].map((lx, i) => <P key={i} d={rr(lx, -30, 12, 30, 3, seed + i)} c={i % 2 ? '#8A919D' : g} sh />)}
    <P d={blob(0, -46, 44, 28, seed + 5, 0.04)} c={g} sh />
    <g className="pc-sway"><path d="M46 -48C66 -40 62 -14 70 -8" fill="none" stroke={g} strokeWidth={10} strokeLinecap="round" /></g>
    <P d={blob(44, -58, 20, 18, seed + 6)} c={g} sh /><P d={blob(32, -58, 13, 17, seed + 7)} c="#C3C8D0" />
    <circle cx={52} cy={-62} r={2.4} fill="#231915" /><path d="M52 -46q8 4 12 0" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>);
}
function Giraffe({ x, y, s = 1, flip = false, seed = 1740 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  const yel = '#F2C35C', sp = '#B9772F';
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {[-24, -10, 10, 22].map((lx, i) => <P key={i} d={rr(lx, -46, 7, 46, 2, seed + i)} c={yel} sh />)}
    <P d={blob(0, -54, 32, 18, seed + 5, 0.04)} c={yel} sh />
    <g transform="rotate(14 22 -60)"><P d={rr(16, -140, 13, 90, 5, seed + 6)} c={yel} sh /></g>
    <P d={blob(42, -142, 15, 10, seed + 7)} c={yel} sh /><P d={rr(34, -160, 3, 12, 1, seed + 8)} c={sp} /><P d={rr(42, -162, 3, 12, 1, seed + 9)} c={sp} />
    <circle cx={44} cy={-146} r={2.2} fill="#231915" />
    {[[-14, -58], [4, -50], [16, -62], [-4, -64], [26, -92], [30, -118]].map(([a, b], i) => <P key={i} d={blob(a, b, 5, 4, seed + 10 + i, 0.15)} c={sp} />)}
  </g>);
}
function PaperMap({ x, y, s = 1, seed = 1750 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-22, -16, 44, 32, 2, seed)} c="#FFFDF6" sh /><path d="M-7 -16v32M7 -16v32" stroke="#E2D6BE" strokeWidth={1} />
    <path d="M-18 4H18M-2 -12V12" stroke={C.grey} strokeWidth={2.4} /><circle cx={-12} cy={4} r={2.6} fill={C.blue} /><Star x={12} y={-8} r={5} seed={seed + 1} />
  </g>);
}
function Signpost({ x, y, s = 1, t = 'ZOO', seed = 1760 }: { x: number; y: number; s?: number; t?: string; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-3, -90, 6, 92, 2, seed)} c={C.wood2} sh /><P d={cut([[-6, -86], [44, -86], [56, -76], [44, -66], [-6, -66]], seed + 1, 0.4)} c={C.green} sh /><Txt x={20} y={-72} s={10} t={t} c="#fff" /></g>;
}
function Parfait({ x, y, s = 1, seed = 1770 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-6, -6, 12, 6, 2, seed)} c="#DDEFF7" /><P d={blob(0, 0, 18, 4, seed + 1)} c="#DDEFF7" />
    <P d={cut([[-24, -70], [24, -70], [10, -6], [-10, -6]], seed + 2, 0.4)} c="#EAF6FB" sh />
    <P d={cut([[-21, -60], [21, -60], [17, -42], [-17, -42]], seed + 3, 0.3)} c={C.pink2} /><P d={cut([[-17, -42], [17, -42], [13, -24], [-13, -24]], seed + 4, 0.3)} c="#FFF3D6" /><P d={cut([[-13, -24], [13, -24], [10, -8], [-10, -8]], seed + 5, 0.3)} c="#8A5A3B" />
    <P d={blob(0, -78, 26, 14, seed + 6, 0.12)} c="#fff" sh /><P d={blob(0, -94, 16, 12, seed + 7, 0.12)} c="#fff" sh />
    <P d={blob(0, -108, 7, 7, seed + 8)} c={C.red} sh /><path d="M0 -114q4 -8 9 -9" stroke={C.green2} strokeWidth={1.6} fill="none" />
    <g className="pc-twinkle"><Star x={-18} y={-104} r={7} seed={seed + 9} /></g><P d={rr(14, -122, 4, 40, 2, seed + 10)} c={C.orange} />
  </g>);
}
function CurryPlate({ x, y, s = 1, seed = 1780 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={blob(0, 0, 30, 9, seed, 0.03, 16)} c="#fff" sh /><P d={blob(-8, -4, 14, 6, seed + 1)} c="#FFFDF6" /><P d={blob(9, -3, 15, 6, seed + 2)} c="#B9772F" /><P d={blob(12, -6, 3, 2, seed + 3)} c={C.orange} /><P d={blob(5, -5, 2.6, 2, seed + 4)} c={C.green} /></g>;
}
function Steam({ x, y, s = 1, seed = 1790 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className="pc-smoke"><P d={blob(-6, -10, 6, 5, seed)} c="#fff" op={0.9} /><P d={blob(5, -22, 7, 6, seed + 1)} c="#fff" op={0.8} /><P d={blob(-3, -34, 5, 4, seed + 2)} c="#fff" op={0.7} /></g></g>;
}
function Pot({ x, y, s = 1, seed = 1800 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-26, -30, 52, 30, 6, seed)} c="#5A5F6E" sh /><P d={blob(0, -30, 26, 5, seed + 1)} c="#B9772F" /><P d={rr(-34, -26, 9, 5, 2, seed + 2)} c={C.dark} /><P d={rr(25, -26, 9, 5, 2, seed + 3)} c={C.dark} /><Steam x={0} y={-34} s={1} seed={seed + 4} /></g>;
}
function MenuBoard({ x, y, s = 1, seed = 1810, title = 'MENU', items = [['CURRY', '490'], ['PARFAIT', '320'], ['PIZZA', '500'], ['JUICE', '200']] }: { x: number; y: number; s?: number; seed?: number; title?: string; items?: [string, string][] }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-48, -40, 96, 80, 4, seed)} c={C.wood} sh /><P d={rr(-42, -34, 84, 68, 2, seed + 1)} c={C.board} />
    <Txt x={0} y={-20} s={9} t={title} c={C.yellow} />{items.map(([a, b], i) => <g key={i}><Txt x={-36} y={-6 + i * 11} s={7} t={a} c="#F4F1E6" anchor="start" w={500} /><Txt x={36} y={-6 + i * 11} s={7} t={b} c="#F4F1E6" anchor="end" w={500} /></g>)}</g>);
}
function Bill({ x, y, s = 1, rot = 0, seed = 1820 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><P d={rr(-18, -9, 36, 18, 2, seed)} c="#D8E8C9" sh /><circle cx={-8} cy={0} r={5} fill="#B5CFA0" /><Txt x={7} y={3} s={7} t="1000" c="#4E7A3A" /></g>;
}
function Coin({ x, y, r = 5, seed = 1830 }: { x: number; y: number; r?: number; seed?: number }) {
  return <><P d={blob(x, y, r, r, seed, 0.02)} c="#E2C15A" sh /><circle cx={x} cy={y} r={r * 0.55} fill="none" stroke="#B9962F" strokeWidth={1} /></>;
}
function WaterGlass({ x, y, s = 1, seed = 1840 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={cut([[-10, -28], [10, -28], [8, 0], [-8, 0]], seed, 0.3)} c="#E7F5FB" sh /><P d={cut([[-9, -18], [9, -18], [8, 0], [-8, 0]], seed + 1, 0.3)} c={C.sky} /></g>;
}
function Register({ x, y, s = 1, seed = 1850 }: { x: number; y: number; s?: number; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-28, -26, 56, 26, 4, seed)} c="#5A5F6E" sh /><P d={rr(-18, -44, 36, 18, 3, seed + 1)} c={C.dark} /><Txt x={0} y={-31} s={9} t="980" c={C.green} />{[0, 1, 2].map(i => <P key={i} d={rr(-20 + i * 14, -20, 10, 6, 2, seed + 2 + i)} c="#C9CED9" />)}</g>;
}

/* ---------- the scenes of comic 1 ---------- */
function Umbrella({ x, y, s = 1, c = C.red, seed = 1 }: { x: number; y: number; s?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[0, -2], [-40, 12], [-18, 6], [0, 8], [18, 6], [40, 12]], seed, 0.7)} c={c} sh />
    <path d="M0 6V40" stroke={C.navy} strokeWidth={2.2} strokeLinecap="round" />
    <P d={blob(0, 42, 4.2, 3.2, seed + 1)} c={c} />
  </g>);
}
function Laptop({ x, y, s = 1, seed = 1, children }: { x: number; y: number; s?: number; seed?: number; children?: ReactNode }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-48, 10], [48, 10], [40, 20], [-40, 20]], seed, 0.45)} c="#C5CDD6" sh />
    <P d={rr(-42, -34, 84, 46, 4, seed + 1)} c={C.dark} sh />
    <P d={rr(-37, -29, 74, 36, 2, seed + 2)} c="#EAF6FF" />
    {children}
  </g>);
}
function ShoeProp({ x, y, s = 1, c = '#F7F1E6', rot = 0, seed = 1, star = false }: { x: number; y: number; s?: number; c?: string; rot?: number; seed?: number; star?: boolean }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={cut([[-20, -4], [8, -8], [24, -1], [22, 8], [-18, 9]], seed, 0.55)} c={c} sh />
    <P d={cut([[-16, -4], [-4, -16], [8, -13], [6, -4]], seed + 1, 0.4)} c={c} />
    {star && <Star x={2} y={-2} r={5} seed={seed + 3} />}
    <P d={rr(-8, 2, 10, 3, 1, seed + 2)} c={C.navy} />
  </g>);
}
function Fridge({ x, y, seed = 1 }: { x: number; y: number; seed?: number }) {
  return (<g>
    <P d={rr(x, y, 78, 132, 6, seed)} c="#E7F2F4" sh />
    <path d={`M${x + 8} ${y + 86}H${x + 70}`} stroke="#C5D5D8" strokeWidth={3} />
    <P d={rr(x + 66, y + 36, 5, 18, 1, seed + 1)} c={C.grey} />
    <P d={rr(x + 66, y + 100, 5, 14, 1, seed + 2)} c={C.grey} />
  </g>);
}
function Rain({ seed = 1, x = 0, y = 0 }: { seed?: number; x?: number; y?: number }) {
  const drops = [[24, 8], [70, 28], [120, 6], [180, 34], [240, 14], [310, 30], [380, 8], [450, 26], [520, 12], [90, 58], [200, 64], [360, 60], [500, 52]];
  return <g>{drops.map(([dx, dy], i) => <path key={i} d={`M${x + dx} ${y + dy}l-5 16`} stroke="#7FA9C9" strokeWidth={2.1} strokeLinecap="round" opacity={0.75} />)}<P d={blob(x, y, 0.1, 0.1, seed)} c="#7FA9C9" op={0} /></g>;
}

export type Layer = { z: number; node: ReactNode; peek?: boolean };
export type Scene = { w: number; h: number; layers: Layer[] };

/* ---------- props for comic 10 (v40: Zib's Family Cards) ---------- */
function BlorpEyes({ x, y, s = 1, seed = 2200 }: { x: number; y: number; s?: number; seed?: number }) {
  const eye = (ex: number, k: number) => <g key={k}><circle cx={ex} cy={-17} r={5.4} fill="#fff" stroke="#D97B5C" strokeWidth={1.2} /><circle cx={ex - 1.4} cy={-16.5} r={2.6} fill="#231915" /><circle cx={ex - 2} cy={-18} r={0.9} fill="#fff" /></g>;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {L('M-6 0Q-8 -8 -9 -14M6 0Q8 -8 9 -14', '#F29A7A', 3.2)}
    <g className="pc-sway" style={{ animationDelay: (-(seed % 5) * 0.2) + 's' }}>{[eye(-9, 0), eye(9, 1)]}</g>
  </g>);
}
function FamCard({ x, y, w, h, rot = 0, mat = '#BFE3F5', label, eyes = true, seed = 2220, children }: { x: number; y: number; w: number; h: number; rot?: number; mat?: string; label?: string; eyes?: boolean; seed?: number; children?: ReactNode }) {
  const mw = w - 12, mh = h - 28, my = -h / 2 + 6;
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <P d={rr(-w / 2, -h / 2, w, h, 4, seed)} c="#FFFDF6" sh />
    <P d={rr(-mw / 2, my, mw, mh, 3, seed + 1)} c={mat} />
    <g transform={`translate(0 ${my + mh / 2})`}>{children}</g>
    {eyes && <BlorpEyes x={mw / 2 - 13 * Math.min(1, w / 90)} y={my + mh} s={Math.min(1, w / 90)} seed={seed + 2} />}
    {label && <Txt x={0} y={h / 2 - 8} s={9} t={label} c={C.navy} />}
  </g>);
}
function Easel({ x, y, w, h, floor = 296, seed = 2260, children }: { x: number; y: number; w: number; h: number; floor?: number; seed?: number; children?: ReactNode }) {
  const yt = y + h / 2 - 14, fl = floor - yt, xl = x - w * 0.28, xr = x + w * 0.28;
  return (<g>
    <P d={cut([[xl, yt], [xl + 6, yt], [xl - 4, yt + fl], [xl - 10, yt + fl]], seed, 0.5)} c={C.wood2} />
    <P d={cut([[xr - 6, yt], [xr, yt], [xr + 10, yt + fl], [xr + 4, yt + fl]], seed + 1, 0.5)} c={C.wood2} />
    <P d={rr(x - w / 2 - 4, y + h / 2 - 12, w + 8, 8, 2, seed + 2)} c={C.wood} sh />
    {children}
  </g>);
}
function GrandpaFace({ seed = 2270 }: { seed?: number }) {
  const eyes = [0, 1, 2, 3, 4, 5, 6].map(i => { const ex = (i - 3) * 8.6, ey = -10 - (3 - Math.abs(i - 3)) * 2.6; return <g key={i}><circle cx={ex} cy={ey} r={3.9} fill="#fff" stroke="#5DAE45" strokeWidth={1} /><circle cx={ex} cy={ey + 0.5} r={1.9} fill="#231915" /></g>; });
  return (<g>
    <P d={rr(-22, 24, 44, 22, 8, seed)} c="#34496E" sh />
    {L('M-9 -24L-13 -36M9 -24L13 -36', '#5DAE45', 2.2)}<circle cx={-13} cy={-37} r={3} fill="#fff" /><circle cx={13} cy={-37} r={3} fill="#fff" />
    <P d={blob(0, 2, 31, 28, seed + 1, 0.05)} c="#7CCB5E" sh />
    <g className="pc-blink">{eyes}</g>
    <P d={blob(-9, 13, 10, 4.6, seed + 2)} c="#fff" /><P d={blob(9, 13, 10, 4.6, seed + 3)} c="#fff" />
    {L('M-7 19Q0 25 7 19', '#6B2E26', 1.8)}
    <P d={cut([[0, 27], [-10, 22], [-10, 33]], seed + 4, 0.3)} c={C.red} /><P d={cut([[0, 27], [10, 22], [10, 33]], seed + 5, 0.3)} c={C.red} /><circle cx={0} cy={27} r={2.6} fill={C.red2} />
    <g transform="translate(-30 10) rotate(-20)"><Mic x={0} y={0} s={0.5} seed={seed + 6} /></g>
  </g>);
}
function parkBg(w: number, sky: string, seed: number, mtn: [number, number], cloudX = 0.2): Layer[] {
  return [
    { z: -1, node: <><rect x={-40} y={-40} width={w + 80} height={380} fill={sky} /><Cloud x={w * cloudX} y={64} s={0.7} seed={seed} cls="pc-drift" /></> },
    { z: -0.8, node: <><Tsukuba x0={mtn[0]} x1={mtn[1]} y={214} h={72} c={C.tsukuba2} seed={seed + 1} /><P d={band(-40, w + 40, 206, 6, 2, 340, seed + 2)} c="#B8DDA0" /></> },
    { z: -0.55, node: <><P d={band(-40, w + 40, 238, 4, 3, 340, seed + 3)} c={C.grass} />{[0.3, 0.62].map((fx, i) => <Flower key={i} x={w * fx} y={272 + i * 6} s={1} c={[C.pink2, C.yellow][i]} seed={seed + 4 + i} />)}</> },
  ];
}
const bushFg = (w: number, seed: number): Layer => ({ z: 0.9, node: <><P d={blob(18, 324, 62, 24, seed, 0.1)} c={C.leaf} sh /><P d={blob(w - 26, 328, 54, 20, seed + 1, 0.1)} c={C.green2} sh /></> });


/* ---------- props for comic 11 (v41: Welcome to Japan, Zib!) ---------- */
/** the giant Ushiku Buddha (about 262 tall at s=1; feet at (x,y)) */
function UshikuBuddha({ x, y, s = 1, seed = 2500 }: { x: number; y: number; s?: number; seed?: number }) {
  const bronze = '#86B7A0', dk = '#5F9580';
  const petals = [-44, -26, -8, 10, 28, 46].map((px, i) => <P key={i} d={cut([[px - 11, -6], [px, -26], [px + 11, -6]], seed + i, 0.4)} c={i % 2 ? '#FBD3DC' : '#F8B9C7'} sh />);
  const curls = [-14, -7, 0, 7, 14].map((cx, i) => <circle key={i} cx={cx} cy={-246 - (i === 2 ? 3 : 0)} r={3.2} fill={dk} />);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -2, 62, 10, seed + 10, 0.04)} c="#CDBB9A" sh />
    {petals}
    <P d={cut([[-36, -16], [36, -16], [28, -120], [18, -204], [-18, -204], [-28, -120]], seed + 20, 0.5)} c={bronze} sh />
    {L('M-14 -22L-10 -120M0 -22L0 -130M14 -22L10 -120', dk, 2)}
    <P d={blob(-30, -92, 9, 14, seed + 21, 0.1)} c={bronze} sh /><P d={blob(31, -150, 8, 14, seed + 22, 0.1)} c={bronze} sh />
    <P d={rr(-12, -214, 24, 14, 5, seed + 23)} c={bronze} />
    <P d={blob(0, -232, 22, 24, seed + 24, 0.05)} c={bronze} sh />
    <P d={blob(0, -255, 11, 8, seed + 25, 0.1)} c={bronze} sh />
    {curls}
    <P d={rr(-28, -234, 6, 24, 3, seed + 26)} c={bronze} /><P d={rr(22, -234, 6, 24, 3, seed + 27)} c={bronze} />
    {L('M-12 -236Q-7 -233 -3 -236M3 -236Q7 -233 12 -236', '#2F4A3F', 1.8)}
    <circle cx={0} cy={-244} r={1.6} fill="#E9C46A" />
    {L('M-5 -222Q0 -218 5 -222', '#2F4A3F', 1.6)}
  </g>);
}
/** an H-II style rocket for JAXA (base at (x,y), about 210 tall at s=1) */
function JaxaRocket({ x, y, s = 1, seed = 2520 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-26, -50], [-52, 0], [-22, 0]], seed, 0.5)} c={C.red} sh /><P d={cut([[26, -50], [52, 0], [22, 0]], seed + 1, 0.5)} c={C.red} sh />
    <P d={rr(-34, -150, 14, 150, 6, seed + 2)} c="#F4F7FA" sh /><P d={rr(20, -150, 14, 150, 6, seed + 3)} c="#F4F7FA" sh />
    <P d={rr(-20, -200, 40, 200, 14, seed + 4)} c="#FFFFFF" sh />
    <P d={cut([[-18, -184], [18, -184], [0, -226]], seed + 5, 0.6)} c={C.red} sh />
    <rect x={-20} y={-60} width={40} height={10} fill={C.red} /><rect x={-20} y={-130} width={40} height={6} fill={C.blue} />
    <circle cy={-100} r={9} fill="#EEF4F9" stroke="#8A97AA" strokeWidth={2.6} /><circle cy={-100} r={5.6} fill="#7FB6E0" />
    <Txt x={0} y={-72} s={9} t="JAXA" c={C.blue} />
  </g>);
}
function JapanFlag({ x, y, s = 1, seed = 2540 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-2, -92, 4, 92, 1.5, seed)} c={C.wood2} />
    <g className="pc-sway"><P d={rr(2, -92, 52, 34, 2, seed + 1)} c="#FFFFFF" sh /><circle cx={28} cy={-75} r={9} fill={C.red} /></g>
  </g>);
}
/** a little sweets stall: awning + counter (counter drawn in front, z > characters) */
function StallAwning({ x, y, w, seed = 2550 }: { x: number; y: number; w: number; seed?: number }) {
  const n = 6, sw = w / n;
  return (<g>
    <P d={rr(x + 4, y, 5, 130, 1.5, seed)} c={C.wood2} /><P d={rr(x + w - 9, y, 5, 130, 1.5, seed + 1)} c={C.wood2} />
    {Array.from({ length: n }, (_, i) => <P key={i} d={cut([[x + i * sw, y - 8], [x + (i + 1) * sw, y - 8], [x + (i + 1) * sw - 3, y + 24], [x + i * sw + 3, y + 24]], seed + 2 + i, 0.4)} c={i % 2 ? '#FFFFFF' : C.red} sh />)}
  </g>);
}

const WIDE = { w: 600, h: 300 }; const SQ = { w: 300, h: 300 };
const peek = (x: number, y: number, z = -0.6): Layer => ({ z, peek: true, node: <PeekStar x={x} y={y} /> });

function room(w: number, h: number, wall: string, seed: number) {
  const stripes = []; for (let x = 16; x < w; x += 46) stripes.push(<P key={x} d={rr(x, -4, 18, h + 8, 0, seed + x, 0.5)} c="#FFFFFF" op={0.22} />);
  return <><rect x={-40} y={-40} width={w + 80} height={h + 80} fill={wall} />{stripes}</>;
}

/* ---------- props for comic 14 (v43): the classroom of "Who Is Your Hero?" ---------- */
function WhiteBoard({ x, y, w, h, t, t2, seed = 2700 }: { x: number; y: number; w: number; h: number; t: string; t2?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 4, seed)} c="#B9C3D3" sh />
    <P d={rr(-w / 2, -h / 2, w, h, 3, seed + 1)} c="#FFFDF6" />
    <Txt x={0} y={t2 ? -3 : 5} s={t2 ? 15 : 17} t={t} c={C.navy} />
    {t2 && <Txt x={0} y={17} s={10} t={t2} c={C.red2} />}
  </g>);
}
function Heart({ x, y, s = 1, c = '#F27C9B', cls }: { x: number; y: number; s?: number; c?: string; cls?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}><path d="M0 8C-14 -2 -8 -14 0 -6C8 -14 14 -2 0 8Z" fill={c} stroke="#FFFBF2" strokeWidth={1.6} /></g></g>;
}
function schoolBg(w: number, h: number, wall: string, seed: number, win?: [number, number]) {
  return <>{room(w, h, wall, seed)}<P d={rr(-40, h - 40, w + 80, 90, 0, seed + 1)} c="#E9D3A8" />
    {win && <Window x={win[0]} y={win[1]} w={70} h={52} seed={seed + 2}><rect x={win[0]} y={win[1]} width={70} height={52} fill="#CDEBF8" /><Tsukuba x0={win[0] - 10} x1={win[0] + 80} y={win[1] + 56} h={34} seed={seed + 3} /></Window>}</>;
}

/* ---------- props for comic 15 (v44): the gym of "Can Blorp Play Dodgeball?" ---------- */
function DBall({ x, y, r = 14, seed = 2800, cls }: { x: number; y: number; r?: number; seed?: number; cls?: string }) {
  return <g transform={`translate(${x} ${y})`}><g className={cls}><P d={blob(0, 0, r, r, seed, 0.03)} c="#E8523F" sh />
    <path d={`M${-r * 0.92} ${-r * 0.1}Q0 ${-r * 0.7} ${r * 0.92} ${-r * 0.1}`} stroke="#FFFBF2" strokeWidth={Math.max(1.6, r * 0.14)} fill="none" strokeLinecap="round" />
    <path d={`M${-r * 0.55} ${-r * 0.6}Q${-r * 0.3} ${-r * 0.85} ${-r * 0.05} ${-r * 0.8}`} stroke="#fff" strokeWidth={Math.max(1.4, r * 0.12)} fill="none" strokeLinecap="round" opacity={0.7} /></g></g>;
}
function Whoosh({ x, y, len = 26, rot = 0 }: { x: number; y: number; len?: number; rot?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d={`M0 -6h${-len}M${-4} 0h${-len * 0.8}M0 6h${-len * 0.9}`} stroke="#FFFBF2" strokeWidth={2.6} strokeLinecap="round" opacity={0.9} /></g>;
}
function Hoop({ x, y, s = 1, seed = 2810 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-28, -38, 56, 38, 3, seed)} c="#FFFDF6" sh /><P d={rr(-11, -22, 22, 15, 2, seed + 1)} c={C.red2} op={0.75} />
    <path d="M-14 8L-9 28M-5 9L-3 29M5 9L3 29M14 8L9 28" stroke="#fff" strokeWidth={1.6} /><P d={blob(0, 5, 16, 4.5, seed + 2)} c={C.orange} />
  </g>);
}
function gymBg(w: number, h: number, seed: number, win?: [number, number]) {
  const boards = []; for (let x = -30; x < w + 40; x += 38) boards.push(<path key={x} d={`M${x} 214V${h + 40}`} stroke="#D9AE6E" strokeWidth={2.2} />);
  return <><rect x={-40} y={-40} width={w + 80} height={h + 80} fill="#E4EEF8" />
    <P d={rr(-40, 150, w + 80, 26, 0, seed)} c="#CFE0F0" />
    <P d={rr(-40, 206, w + 80, h + 90, 0, seed + 1)} c="#EBCB92" />{boards}
    <P d={rr(-40, 250, w + 80, 5, 0, seed + 2)} c="#FFFBF2" op={0.85} />
    {win && <Window x={win[0]} y={win[1]} w={90} h={56} seed={seed + 3}><rect x={win[0]} y={win[1]} width={90} height={56} fill="#CDEBF8" /><Tsukuba x0={win[0] - 10} x1={win[0] + 100} y={win[1] + 60} h={34} seed={seed + 4} /></Window>}</>;
}
function ballPile(x: number, y: number, seed: number) {
  return <><DBall x={x} y={y} r={15} seed={seed} /><DBall x={x + 28} y={y + 4} r={14} seed={seed + 1} /><DBall x={x + 13} y={y - 20} r={13} seed={seed + 2} /></>;
}

/* ---------- props for comics 16–17 (v45): Peru, Bolivia and Kerala for ES Grade 6 Units 4–5 ---------- */
const LL = { fur: '#F1E2C4', fur2: '#D9C3A0', face: '#F6EBD6', hoof: '#8A6A4A' };
/** llama head (faces right; chew = open mouth; antenna = a green antenna with a yellow ball in its mouth) */
function LlamaHead({ x, y, s = 1, flip = false, chew = false, antenna = false, wide = false, seed = 3100 }: { x: number; y: number; s?: number; flip?: boolean; chew?: boolean; antenna?: boolean; wide?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <P d={blob(-6, -17, 3.4, 9, seed + 1, 0.04)} c={LL.fur2} sh /><P d={blob(5, -17, 3.4, 9, seed + 2, 0.04)} c={LL.fur2} sh />
    <P d={blob(-6, -17, 1.4, 6, seed + 5, 0.03)} c={C.pink} /><P d={blob(5, -17, 1.4, 6, seed + 6, 0.03)} c={C.pink} />
    <P d={blob(0, -9, 10, 6, seed + 7, 0.08)} c={LL.fur} />
    <P d={blob(2, 0, 14, 11, seed + 3)} c={LL.fur} sh />
    <P d={blob(14, 4, 8.5, 6.5, seed + 4)} c={LL.face} />
    {wide ? <><circle cx={5} cy={-2} r={4.2} fill="#fff" stroke={LL.fur2} strokeWidth={1} /><circle cx={6} cy={-2} r={1.9} fill="#231915" /></>
      : <><circle cx={5} cy={-2} r={2.4} fill="#231915" /><circle cx={4.4} cy={-2.8} r={0.8} fill="#fff" /></>}
    <circle cx={20} cy={2} r={0.9} fill="#7A5A44" />
    {chew ? <ellipse cx={15} cy={8} rx={4.4} ry={2.6} fill="#7A2C2A" /> : L('M11 8Q16 10 21 6', '#7A5A44', 1.4)}
    {antenna && <g className="pc-sway">{L('M15 8L30 -2', '#5DAE45', 2.6)}<circle cx={31} cy={-3} r={4} fill={C.yellow} stroke="#FFFBF2" strokeWidth={1} /></g>}
  </g>);
}
/** llama neck for a head that peeks over something (drawn behind LlamaHead, same x/y/s/flip; it runs down and back, the thing in front hides its foot) */
function LlamaNeck({ x, y, s = 1, flip = false, seed = 3100 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <P d={cut([[-24, 64], [-2, 64], [10, 6], [-12, 0]], seed + 40, 0.6)} c={LL.fur} sh />
    <P d={blob(-4, 22, 5, 9, seed + 41, 0.1)} c={LL.fur2} op={0.45} />
  </g>);
}
/** a paper llama (faces right, about 150 tall at s=1; feet at (x,y)) */
function Llama({ x, y, s = 1, flip = false, chew = false, antenna = false, blanket = true, seed = 3110 }: { x: number; y: number; s?: number; flip?: boolean; chew?: boolean; antenna?: boolean; blanket?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={1} rx={34} ry={4} fill="#3a2410" opacity={0.14} />
    {[-26, -14, 10, 22].map((lx, i) => <g key={i}><P d={rr(lx - 3.5, -48, 7, 46, 3, seed + i)} c={LL.fur2} sh /><P d={blob(lx, -2, 5.2, 3, seed + 9 + i)} c={LL.hoof} /></g>)}
    <P d={blob(-36, -68, 6.5, 5, seed + 20)} c={LL.fur} />
    <P d={cut([[16, -72], [30, -72], [40, -118], [26, -122]], seed + 21, 0.6)} c={LL.fur} sh />
    <P d={blob(24, -88, 10, 8, seed + 22, 0.12)} c={LL.fur} /><P d={blob(30, -104, 9, 7, seed + 23, 0.12)} c={LL.fur} />
    <P d={blob(0, -58, 35, 23, seed + 24, 0.1, 14)} c={LL.fur} sh />
    {blanket && <g><P d={rr(-18, -80, 36, 17, 3, seed + 25)} c={C.red} /><P d={rr(-18, -74, 36, 3.2, 1, seed + 26)} c={C.yellow} /><P d={rr(-18, -69, 36, 2.6, 1, seed + 27)} c={C.blue} /><circle cx={-18} cy={-62} r={1.8} fill={C.yellow} /><circle cx={-10} cy={-62} r={1.8} fill={C.yellow} /><circle cx={-2} cy={-62} r={1.8} fill={C.yellow} /><circle cx={6} cy={-62} r={1.8} fill={C.yellow} /><circle cx={14} cy={-62} r={1.8} fill={C.yellow} /></g>}
    <LlamaHead x={36} y={-126} s={1} chew={chew} antenna={antenna} seed={seed + 30} />
  </g>);
}
/** Machu Picchu: green peak, side mountains and stone terraces (about 150 tall, 300 wide at s=1; base centre at (x,y)) */
function MachuPicchu({ x, y, s = 1, seed = 3300 }: { x: number; y: number; s?: number; seed?: number }) {
  const hut = (hx: number, hy: number, w: number, k: number) => <g key={k}><P d={rr(hx, hy - 12, w, 12, 1, seed + 40 + k, 0.4)} c="#CFC6B4" sh /><P d={cut([[hx - 2, hy - 12], [hx + w / 2, hy - 22], [hx + w + 2, hy - 12]], seed + 50 + k, 0.3)} c="#D9B77E" /></g>;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-170, 0], [-120, -78], [-80, -50], [-50, 0]], seed, 0.8)} c="#8FB57A" sh />
    <P d={cut([[60, 0], [110, -90], [150, -60], [190, 0]], seed + 1, 0.8)} c="#7FA86C" sh />
    <P d={cut([[-34, 0], [-12, -118], [2, -152], [16, -120], [46, 0]], seed + 2, 0.8)} c="#4E8A4A" sh />
    <P d={cut([[2, -152], [16, -120], [26, -60], [8, -92]], seed + 3, 0.6)} c="#6FAA5F" />
    <g className="pc-drift"><P d={blob(-6, -138, 26, 8, seed + 4)} c="#FFFFFF" op={0.85} /></g>
    <P d={cut([[-120, 0], [-100, -22], [100, -22], [130, 0]], seed + 5, 0.9)} c="#9CCB7A" />
    <P d={cut([[-140, 0], [-118, -10], [118, -10], [150, 0]], seed + 6, 0.9)} c="#8CC66D" />
    {[[-70, -22, 20], [-30, -22, 24], [14, -22, 18], [52, -22, 22]].map(([hx, hy, w], i) => hut(hx, hy, w, i))}
    {[[-90, -10, 36], [-12, -10, 30], [60, -10, 34]].map(([hx, hy, w], i) => <P key={i} d={rr(hx, hy - 6, w, 6, 1, seed + 60 + i, 0.4)} c="#CFC6B4" />)}
  </g>);
}
/** a poster map on legs: South America with Peru (red) and Bolivia (yellow) */
function SAMap({ x, y, s = 1, seed = 3400 }: { x: number; y: number; s?: number; seed?: number }) {
  const poly = (pts: [number, number][]) => cut(pts.map(([a, b]) => [a - 50, b - 62] as [number, number]), seed + 3, 0.5, 10);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {L('M-34 70L-44 150M34 70L44 150', C.wood2, 4)}
    <P d={rr(-66, -84, 132, 160, 5, seed)} c={C.wood} sh /><P d={rr(-60, -78, 120, 148, 3, seed + 1)} c="#CDE9F6" />
    <P d={poly([[28, 8], [45, 0], [62, 6], [82, 16], [98, 32], [98, 46], [86, 60], [70, 78], [58, 96], [48, 118], [40, 130], [34, 112], [32, 90], [26, 70], [14, 52], [12, 36], [8, 24], [18, 14]])} c="#9CCB7A" />
    <P d={poly([[10, 30], [24, 24], [42, 34], [46, 44], [34, 56], [28, 60], [12, 44]])} c={C.red} />
    <P d={poly([[46, 44], [60, 48], [62, 62], [52, 74], [40, 72], [34, 58]])} c={C.yellow} />
    <Txt x={-27} y={-14} s={7} t="PERU" c="#fff" /><Txt x={4} y={22} s={6.5} t="BOLIVIA" c={C.navy} />
  </g>);
}
/** poster map of India with a red pin on Kerala (south-west coast) */
function IndiaMap({ x, y, s = 1, seed = 3500 }: { x: number; y: number; s?: number; seed?: number }) {
  const poly = (pts: [number, number][]) => cut(pts.map(([a, b]) => [a - 40, b - 56] as [number, number]), seed + 3, 0.5, 10);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-52, -72, 104, 138, 5, seed)} c={C.paper} sh /><P d={rr(-47, -67, 94, 128, 3, seed + 1)} c="#CDE9F6" />
    <P d={poly([[20, 0], [42, 6], [60, 4], [74, 16], [66, 28], [80, 38], [70, 54], [58, 66], [52, 92], [44, 110], [36, 92], [28, 70], [14, 52], [18, 38], [6, 28], [14, 14]])} c="#F2C46B" />
    <g className="pc-pop"><circle cx={-6} cy={34} r={5} fill={C.red} stroke="#fff" strokeWidth={1.4} /></g>
    <Txt x={-2} y={-52} s={9} t="INDIA" c={C.navy} /><Txt x={-14} y={52} s={6.5} t="KERALA" c={C.red2} />
  </g>);
}
/** miniature wooden Kerala houseboat with an arched thatch roof (about 90 wide; base centre at (x,y)) */
function Houseboat({ x, y, s = 1, rot = 0, seed = 3600 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={1} rx={46} ry={3} fill="#3a2410" opacity={0.16} />
    <P d={cut([[-48, -20], [-42, -2], [42, -2], [48, -20]], seed, 0.5)} c={C.wood2} sh />
    <P d={rr(-44, -22, 88, 4, 1, seed + 1, 0.3)} c={C.yellow} />
    <P d={rr(-32, -36, 64, 15, 2, seed + 2, 0.4)} c={C.wood3} />
    {[-22, -8, 6, 20].map((wx, i) => <rect key={i} x={wx} y={-33} width={8} height={8} rx={1.5} fill="#FFF6D0" stroke={C.wood2} strokeWidth={1} />)}
    <P d="M-38 -36Q0 -68 38 -36Z" c="#E0C07A" sh />
    {[-24, -12, 0, 12, 24].map((rx, i) => <path key={i} d={`M${rx} -38Q${rx * 0.9} -52 ${rx * 0.7} -58`} stroke="#B89348" strokeWidth={1.3} fill="none" opacity={0.8} />)}
  </g>);
}
/** miniature carved snake boat: long hull, raised snake-head prow, little rowers (about 150 long; centre of the hull at (x,y)) */
function SnakeBoat({ x, y, s = 1, rot = 0, flip = false, seed = 3700 }: { x: number; y: number; s?: number; rot?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={2} rx={66} ry={3} fill="#3a2410" opacity={0.16} />
    <P d={cut([[-70, -30], [-78, -14], [-60, 0], [60, 0], [70, -10], [66, -24], [88, -52]], seed, 0.5)} c={C.wood2} sh />
    <P d={cut([[-62, -10], [-60, 0], [60, 0], [64, -10]], seed + 1, 0.4)} c={C.red} />
    <P d={rr(-60, -9, 120, 3, 1, seed + 2, 0.3)} c={C.yellow} />
    <P d={cut([[62, -12], [72, -26], [82, -46], [92, -50], [96, -42], [86, -26], [74, -4]], seed + 3, 0.4)} c={C.red} sh />
    <P d={blob(92, -50, 8, 6, seed + 4)} c={C.yellow} sh /><circle cx={94} cy={-52} r={1.4} fill="#231915" />
    {[-52, -38, -24, -10, 4, 18, 32, 46].map((rx, i) => <g key={i}>{L(`M${rx} -12L${rx - 8} 8`, C.wood3, 1.6)}<P d={rr(rx - 3, -20, 6, 9, 2, seed + 10 + i, 0.3)} c={i % 2 ? C.white : C.yellow} /><circle cx={rx} cy={-23} r={3.2} fill={C.skinS} /></g>)}
  </g>);
}
/** Peruvian wool hat (chullo) for Zib: drawn on the head (hat node, origin = head centre); his antennas poke out of the top */
function Chullo({ seed = 3200 }: { seed?: number }) {
  return (<g>
    <P d={rr(-25, -14, 9, 26, 3, seed)} c="#E8554E" sh /><P d={rr(16, -14, 9, 26, 3, seed + 1)} c="#E8554E" sh />
    <rect x={-25} y={-4} width={9} height={3} fill={C.yellow} /><rect x={16} y={-4} width={9} height={3} fill={C.yellow} /><rect x={-25} y={3} width={9} height={3} fill={C.blue} /><rect x={16} y={3} width={9} height={3} fill={C.blue} />
    <circle cx={-21} cy={15} r={2.6} fill={C.yellow} /><circle cx={21} cy={15} r={2.6} fill={C.yellow} />
    <P d={blob(0, -19, 22, 8.5, seed + 2, 0.03)} c="#E8554E" sh />
    <P d={rr(-21, -17, 42, 5, 1, seed + 3, 0.3)} c={C.yellow} />{L('M-20 -14L-15 -17L-10 -14L-5 -17L0 -14L5 -17L10 -14L15 -17L20 -14', C.blue, 1.5)}
    {L('M-7 -22L-13 -36M7 -22L13 -36', '#5DAE45', 2.6)}<P d={blob(-13, -38, 4.4, 4.4, seed + 4)} c={C.yellow} sh /><P d={blob(13, -38, 4.4, 4.4, seed + 5)} c={C.pink2} sh />
    <P d={blob(0, -29, 5, 5, seed + 6)} c={C.blue} sh />
  </g>);
}

/* ---------- props for comics 18–19 (v46): Kiki's Daily Schedule + Pan's Big Weekend (ES Grade 6 Units 2–3) ---------- */
/** wall clock; h = hour (1–12), m = minutes (0–59). Shows the time of the story (6:00, 10:00 …). */
function WallClock({ x, y, r = 22, h = 6, m = 0, seed = 5000 }: { x: number; y: number; r?: number; h?: number; m?: number; seed?: number }) {
  const ha = (h % 12) * 30 + m * 0.5, ma = m * 6;
  return (<g transform={`translate(${x} ${y})`}>
    <P d={blob(0, 0, r + 4, r + 4, seed, 0.02, 18)} c={C.red} sh />
    <P d={blob(0, 0, r, r, seed + 1, 0.015, 18)} c="#FFFDF6" />
    {Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return <line key={i} x1={Math.sin(a) * (r - 3)} y1={-Math.cos(a) * (r - 3)} x2={Math.sin(a) * (r - 6.5)} y2={-Math.cos(a) * (r - 6.5)} stroke={C.navy} strokeWidth={1.6} strokeLinecap="round" />; })}
    <g transform={`rotate(${ha})`}><rect x={-1.7} y={-r * 0.5} width={3.4} height={r * 0.5 + 2} rx={1.4} fill={C.navy} /></g>
    <g transform={`rotate(${ma})`}><rect x={-1.2} y={-r * 0.78} width={2.4} height={r * 0.78 + 2} rx={1.1} fill={C.red2} /></g>
    <circle r={2.6} fill={C.navy} />
  </g>);
}
/** alarm clock (two bells), shows 6:00; (x,y) = the feet */
function AlarmClock({ x, y, s = 1, seed = 5010 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(-15, -50, 9, 7, seed, 0.05)} c={C.yellow} sh /><P d={blob(15, -50, 9, 7, seed + 1, 0.05)} c={C.yellow} sh />
    <P d={cut([[-16, -4], [-24, 4], [-15, 3]], seed + 2, 0.3)} c={C.dark} /><P d={cut([[16, -4], [24, 4], [15, 3]], seed + 3, 0.3)} c={C.dark} />
    <WallClock x={0} y={-26} r={21} h={6} m={0} seed={seed + 4} />
  </g>);
}
function Pillow({ x, y, w = 70, seed = 5020 }: { x: number; y: number; w?: number; seed?: number }) {
  return <g><P d={rr(x - w / 2, y - 14, w, 28, 12, seed)} c="#FFFDF6" sh /><P d={rr(x - w / 2 + 6, y - 8, w - 12, 5, 3, seed + 1, 0.4)} c="#E8EEF5" /></g>;
}
function Blanket({ x, y, w, h, c = '#7FB7E6', seed = 5030 }: { x: number; y: number; w: number; h: number; c?: string; seed?: number }) {
  return (<g><P d={rr(x, y, w, h, 10, seed)} c={c} sh /><P d={rr(x, y, w, 12, 8, seed + 1)} c="#FFFDF6" />
    {[0.3, 0.55, 0.8].map((t, i) => <path key={i} d={`M${x + 8} ${y + 12 + t * (h - 16)}H${x + w - 8}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} strokeDasharray="10 8" />)}</g>);
}
function Bedframe({ x, y, w, h, seed = 5040 }: { x: number; y: number; w: number; h: number; seed?: number }) {
  return <P d={rr(x, y, w, h, 8, seed)} c={C.wood2} sh />;
}
/** a thought/dream cloud; children are drawn inside around (0,0) (cloud is about 100 wide, 80 tall) */
function DreamCloud({ x, y, s = 1, seed = 5050, children }: { x: number; y: number; s?: number; seed?: number; children?: ReactNode }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 0, 44, 36, seed, 0.07, 14)} c="#FFFFFF" sh />
    <P d={blob(-34, -4, 20, 18, seed + 1)} c="#FFFFFF" /><P d={blob(32, -6, 22, 20, seed + 2)} c="#FFFFFF" /><P d={blob(0, -26, 24, 16, seed + 3)} c="#FFFFFF" />
    {children}
    <P d={blob(-6, 50, 8, 6.5, seed + 4)} c="#FFFFFF" sh /><P d={blob(-2, 64, 5, 4.2, seed + 5)} c="#FFFFFF" sh />
  </g>);
}
function MiniFish({ x, y, s = 1, c = C.orange, flip = false, seed = 5100 }: { x: number; y: number; s?: number; c?: string; flip?: boolean; seed?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><g className="pc-bob"><P d={blob(0, 0, 11, 6.5, seed, 0.05)} c={c} sh /><P d={cut([[9, 0], [18, -6], [18, 6]], seed + 1, 0.3)} c={c} /><circle cx={-5} cy={-1.5} r={1.5} fill={C.dark} /></g></g>;
}
function Jelly({ x, y, s = 1, seed = 5110 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><g className="pc-bob">
    {[-8, -3, 3, 8].map((tx, i) => <path key={i} d={`M${tx} 4q-4 8 0 14t0 12`} fill="none" stroke="#F2B6D9" strokeWidth={2} strokeLinecap="round" />)}
    <P d={blob(0, 0, 15, 11, seed, 0.06)} c="#F7C6E3" sh /><P d={blob(-4, -3, 6, 3, seed + 1)} c="#FDE6F2" />
  </g></g>);
}
/** a big paper shark, mouth open at the LEFT (flip = mouth at the right); about 170 wide at s=1 */
function Shark({ x, y, s = 1, flip = false, seed = 5120 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><g className="pc-bob">
    <P d={cut([[60, 0], [96, -28], [88, 0], [98, 26]], seed, 0.5)} c="#6F8AA3" sh />
    <P d={cut([[-6, -22], [10, -50], [26, -20]], seed + 1, 0.5)} c="#6F8AA3" sh />
    <P d={blob(0, 0, 72, 26, seed + 2, 0.04, 16)} c="#7F9BB4" sh />
    <P d={blob(-4, 12, 60, 13, seed + 3, 0.04, 14)} c="#E9F0F6" />
    <P d={cut([[-14, 14], [10, 14], [-2, 34]], seed + 4, 0.4)} c="#6F8AA3" />
    <P d={cut([[-72, 4], [-34, 8], [-50, 24]], seed + 5, 0.4)} c="#8A2F3E" />
    {[-66, -56, -46].map((tx, i) => <P key={i} d={cut([[tx, 4.5], [tx + 5, 5.5], [tx + 2.5, 12]], seed + 6 + i, 0.1)} c="#FFFFFF" />)}
    <circle cx={-46} cy={-8} r={3.4} fill="#fff" /><circle cx={-46.5} cy={-8} r={1.8} fill={C.dark} />
    <path d="M-20 -4q4 6 0 12M-12 -4q4 6 0 12" stroke="#5E7890" strokeWidth={1.4} fill="none" />
  </g></g>);
}
/** the glass wall of a tank (water, waves, sand, seaweed, bubbles); fish go in as children */
function Aquarium({ x, y, w, h, seed = 5200, children }: { x: number; y: number; w: number; h: number; seed?: number; children?: ReactNode }) {
  return (<g>
    <P d={rr(x - 9, y - 9, w + 18, h + 18, 9, seed)} c={C.navy2} sh />
    <P d={rr(x, y, w, h, 5, seed + 1)} c="#6CC1E6" />
    <P d={band(x, x + w, y + h * 0.18, 4, 2, y + h, seed + 2)} c="#58B0DB" />
    <P d={band(x, x + w, y + h * 0.5, 5, 3, y + h, seed + 3, 1)} c="#469FCF" />
    <P d={band(x, x + w, y + h - 16, 3, 3, y + h, seed + 4)} c={C.sand} />
    {[0.12, 0.3, 0.86].map((t, i) => <path key={i} d={`M${x + w * t} ${y + h - 14}q-8 -16 0 -30t0 -26`} fill="none" stroke={C.leaf2} strokeWidth={4} strokeLinecap="round" />)}
    {[[0.2, 0.34, 3], [0.24, 0.4, 2], [0.72, 0.3, 3], [0.78, 0.22, 2]].map(([tx, ty, r], i) => <circle key={i} cx={x + w * tx} cy={y + h * ty} r={r} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={1.2} />)}
    {children}
  </g>);
}
function ShavedIce({ x, y, s = 1, seed = 5300 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-13, -24], [13, -24], [9, 0], [-9, 0]], seed, 0.4)} c="#EAF3FA" sh /><P d={rr(-9, -16, 18, 4, 1, seed + 1, 0.3)} c={C.sea} />
    <P d={blob(0, -30, 17, 13, seed + 2, 0.1)} c="#FFFFFF" sh />
    <P d={blob(-5, -33, 11, 8, seed + 3, 0.1)} c="#F29B9B" /><P d={blob(7, -31, 8, 6, seed + 4, 0.1)} c="#8CCBEE" /><P d={blob(0, -39, 5, 4, seed + 5)} c={C.yellow} />
    <P d={rr(9, -54, 3, 24, 1.5, seed + 6, 0.3)} c={C.red} />
  </g>);
}
function CreamPuff({ x, y, s = 1, seed = 5320 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -9, 13, 10, seed, 0.1)} c="#E3B066" sh /><P d={blob(0, -14, 9, 4, seed + 1, 0.1)} c="#FFFDF6" />
    <circle cx={-5} cy={-7} r={1.1} fill="#C98E45" /><circle cx={4} cy={-5} r={1.1} fill="#C98E45" />
  </g>);
}
/** ten cream puffs in a pyramid (4-3-2-1), base line at y */
function PuffPile({ x, y, s = 1, seed = 5340 }: { x: number; y: number; s?: number; seed?: number }) {
  const pts: [number, number][] = [[-36, 0], [-12, 0], [12, 0], [36, 0], [-24, -17], [0, -17], [24, -17], [-12, -34], [12, -34], [0, -51]];
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{pts.map(([px, py], i) => <CreamPuff key={i} x={px} y={py} s={1.1} seed={seed + i * 3} />)}</g>;
}
function Burger({ x, y, s = 1, seed = 5360 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-18, -8, 36, 8, 4, seed)} c="#E3B066" sh /><P d={rr(-19, -14, 38, 6, 3, seed + 1)} c="#8A5A3B" /><P d={rr(-20, -18, 40, 5, 2.5, seed + 2, 0.5)} c="#7DB868" /><P d={rr(-17, -21, 34, 4, 2, seed + 3, 0.4)} c={C.red} />
    <P d={blob(0, -30, 20, 12, seed + 4, 0.06)} c="#E3B066" sh />{[-8, 0, 8].map((sx, i) => <ellipse key={i} cx={sx} cy={-33 + (i % 2) * 3} rx={1.5} ry={0.9} fill="#FFF3D6" />)}
  </g>);
}
function Drumstick({ x, y, s = 1, rot = 0, seed = 5380 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(6, -4, 18, 7, 3, seed, 0.3)} c="#FFFDF6" sh /><P d={blob(24, -1, 4, 5, seed + 1)} c="#FFFDF6" /><P d={blob(-4, 0, 15, 11, seed + 2, 0.1)} c="#C9833D" sh /><P d={blob(-6, -3, 8, 5, seed + 3, 0.1)} c="#DFA05A" />
  </g>);
}
function Goal({ x, y, s = 1, seed = 5400 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: 6 }, (_, i) => <path key={'v' + i} d={`M${-40 + i * 16} -64V0`} stroke="#E8EEF5" strokeWidth={1} />)}
    {Array.from({ length: 5 }, (_, i) => <path key={'h' + i} d={`M-40 ${-12 - i * 12}H40`} stroke="#E8EEF5" strokeWidth={1} />)}
    <P d={rr(-44, -68, 6, 70, 2, seed, 0.3)} c="#FFFFFF" sh /><P d={rr(38, -68, 6, 70, 2, seed + 1, 0.3)} c="#FFFFFF" sh /><P d={rr(-44, -70, 88, 6, 2, seed + 2, 0.3)} c="#FFFFFF" sh />
  </g>);
}
function Soccer({ x, y, r = 12, seed = 5420, cls }: { x: number; y: number; r?: number; seed?: number; cls?: string }) {
  return (<g transform={`translate(${x} ${y})`}><g className={cls}>
    <P d={blob(0, 0, r, r, seed, 0.02, 14)} c="#FFFFFF" sh />
    <P d={cut([[-r * 0.3, -r * 0.1], [0, -r * 0.45], [r * 0.3, -r * 0.1], [r * 0.18, r * 0.3], [-r * 0.18, r * 0.3]], seed + 1, 0.1)} c={C.dark} />
    <P d={blob(-r * 0.7, r * 0.45, r * 0.2, r * 0.17, seed + 2)} c={C.dark} /><P d={blob(r * 0.7, r * 0.42, r * 0.2, r * 0.17, seed + 3)} c={C.dark} /><P d={blob(0, -r * 0.88, r * 0.2, r * 0.12, seed + 4)} c={C.dark} />
  </g></g>);
}

/* ---------- props for comics 22–23 (v48: G5 Unit 1 "Hello from Planet Zog!" and Unit 2 "Zib's Birthday Present") ---------- */
function Sakura({ x, y, s = 1, seed = 6000 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-7, 0], [7, 0], [4, -52], [-4, -52]], seed, 0.8)} c={C.wood2} sh />
    <P d={blob(0, -72, 42, 30, seed + 1, 0.08)} c="#F6B9C9" sh />
    <P d={blob(-24, -58, 20, 15, seed + 2)} c="#F9CFDA" /><P d={blob(22, -84, 20, 15, seed + 3)} c="#F9CFDA" /><P d={blob(6, -92, 15, 10, seed + 4)} c="#F29BB4" /><P d={blob(-10, -70, 12, 9, seed + 5)} c="#F29BB4" />
  </g>);
}
function Petals({ w = 600, h = 300, n = 12, seed = 6010 }: { w?: number; h?: number; n?: number; seed?: number }) {
  const r = rng(seed); const out = [];
  for (let i = 0; i < n; i++) { const px = 20 + r() * (w - 40), py = 30 + r() * (h - 60); out.push(<g key={i} className={i % 2 ? 'pc-drift' : 'pc-drift2'}><P d={blob(px, py, 3.6, 2.3, seed + i + 1)} c={i % 3 ? '#F9CFDA' : '#F29BB4'} /></g>); }
  return <g>{out}</g>;
}
function Calendar({ x, y, w = 104, h = 96, month = 'JUNE', mark = 19, seed = 6030 }: { x: number; y: number; w?: number; h?: number; month?: string; mark?: number; seed?: number }) {
  const cw = (w - 10) / 7, ch = (h - 30) / 5; const cx = (d: number) => -w / 2 + 5 + ((d + 1) % 7) * cw + cw / 2; const cy = (d: number) => -h / 2 + 24 + Math.floor((d + 1) / 7) * ch + ch / 2 + 2;
  const cells = []; for (let d = 1; d <= 30; d++) cells.push(<Txt key={d} x={cx(d)} y={cy(d) + 2.6} s={7.4} w={600} t={String(d)} c={d === mark ? C.red2 : C.navy} />);
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2, -h / 2, w, h, 4, seed)} c="#FFFDF6" sh />
    <P d={rr(-w / 2, -h / 2, w, 20, 4, seed + 1)} c={C.red} />
    <Txt x={0} y={-h / 2 + 15} s={13} t={month} c="#fff" />
    {cells}
    <g className="pc-twinkle"><ellipse cx={cx(mark)} cy={cy(mark)} rx={cw * 0.56} ry={ch * 0.52} fill="none" stroke={C.red} strokeWidth={1.8} /></g>
  </g>);
}
function Balloon({ x, y, c = C.red, seed = 6040 }: { x: number; y: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}><g className="pc-bob">
    <path d="M0 18Q-5 38 2 58" stroke={C.grey} strokeWidth={1.2} fill="none" />
    <P d={blob(0, 0, 14, 17, seed, 0.05)} c={c} sh /><P d={cut([[0, 16], [-3.4, 22], [3.4, 22]], seed + 1, 0.2)} c={c} />
    <path d="M-7 -8q2 -6 7 -7" stroke="#fff" strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" fill="none" />
  </g></g>);
}
function Pizza({ x, y, s = 1, seed = 6050 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 0, 34, 10, seed, 0.03, 16)} c="#FFFFFF" sh />
    <P d={blob(0, -3, 30, 8.5, seed + 1, 0.04, 16)} c="#E2B26A" /><P d={blob(0, -3.5, 25, 6.8, seed + 2, 0.04, 16)} c={C.yellow} />
    {[[-14, -4], [-4, -6.5], [9, -4.5], [17, -3], [0, -1.5]].map(([px, py], i) => <P key={i} d={blob(px, py, 4.4, 2.4, seed + 3 + i)} c={C.red} />)}
    <P d={blob(-9, -2, 2.6, 1.6, seed + 9)} c={C.leaf2} /><P d={blob(8, -1, 2.4, 1.5, seed + 10)} c={C.leaf2} />
  </g>);
}
function PresentCard({ x, y, w, h, rot = 0, seed = 6060, children }: { x: number; y: number; w: number; h: number; rot?: number; seed?: number; children?: ReactNode }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <P d={rr(-w / 2, -h / 2, w, h, 3, seed)} c="#FFFDF6" sh />
    <P d={rr(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 2, seed + 1)} c="#FFF0B8" />
    <g>{children}</g>
    <P d={cut([[w / 2 - 4, -h / 2 + 4], [w / 2 + 5, -h / 2 - 3], [w / 2 + 6, -h / 2 + 7]], seed + 2, 0.2)} c={C.pink2} />
    <P d={cut([[w / 2 - 4, -h / 2 + 4], [w / 2 - 12, -h / 2 - 4], [w / 2 - 14, -h / 2 + 6]], seed + 3, 0.2)} c={C.pink2} />
    <circle cx={w / 2 - 4} cy={-h / 2 + 4} r={3.2} fill={C.red2} />
  </g>);
}
function PencilCase({ x, y, s = 1, seed = 6070 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Pencil x={-9} y={-20} len={28} rot={-12} c={C.yellow} seed={seed} /><Pencil x={5} y={-22} len={28} rot={9} c={C.green} seed={seed + 3} />
    <P d={rr(-26, -12, 52, 24, 9, seed + 6)} c={C.blue} sh />
    <path d="M-19 -1H19" stroke="#fff" strokeOpacity={0.75} strokeWidth={1.6} strokeDasharray="3 2.5" />
    <circle cx={21} cy={-1} r={2.6} fill={C.yellow} />
  </g>);
}
function UfoSticker({ x, y, r = 22, rot = 0, seed = 6080 }: { x: number; y: number; r?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <P d={blob(0, 0, r, r, seed, 0.03, 16)} c="#FFFFFF" sh /><P d={blob(0, 0, r - 3, r - 3, seed + 1, 0.03, 16)} c={C.navy} />
    <circle cx={-r * 0.5} cy={-r * 0.45} r={1.5} fill={C.yellow} /><circle cx={r * 0.55} cy={-r * 0.35} r={1.2} fill="#fff" /><circle cx={r * 0.3} cy={r * 0.55} r={1.2} fill={C.yellow} />
    <UFO x={0} y={r * 0.05} s={(r * 0.78) / 64} seed={seed + 2} />
  </g>);
}
function NameBoard({ x, y, w, h, t, s = 28, seed = 6090 }: { x: number; y: number; w: number; h: number; t: string; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 4, seed)} c="#B9C3D3" sh />
    <P d={rr(-w / 2, -h / 2, w, h, 3, seed + 1)} c="#FFFDF6" />
    <Txt x={0} y={s * 0.36} s={s} t={t} c={C.navy} />
  </g>);
}
function SubjectPoster({ x, y, kind, seed = 6100 }: { x: number; y: number; kind: 'science' | 'math'; seed?: number }) {
  return (<Poster x={x} y={y} w={58} h={74} c="#FFFDF6" seed={seed}>
    {kind === 'science' ? <>
      <P d={cut([[-6, -12], [6, -12], [6, -2], [15, 18], [-15, 18], [-6, -2]], seed + 1, 0.3)} c="#EAF6FB" sh />
      <P d={cut([[-11, 8], [11, 8], [15, 18], [-15, 18]], seed + 2, 0.3)} c={C.green} />
      <circle cx={-3} cy={12} r={1.8} fill="#fff" /><circle cx={4} cy={14} r={1.4} fill="#fff" />
      <Txt x={0} y={-22} s={9.5} t="SCIENCE" c={C.navy} />
    </> : <>
      <Txt x={0} y={4} s={17} t="1+2" c={C.red2} /><Txt x={0} y={22} s={15} t="=3" c={C.blue} />
      <Txt x={0} y={-22} s={11} t="MATH" c={C.navy} />
    </>}
  </Poster>);
}
function Confetti({ w = 600, h = 300, n = 16, seed = 6110 }: { w?: number; h?: number; n?: number; seed?: number }) {
  const r = rng(seed); const cols = [C.red, C.yellow, C.sky2, C.green, C.pink2, C.orange]; const out = [];
  for (let i = 0; i < n; i++) { const px = 16 + r() * (w - 32), py = 20 + r() * (h - 80); out.push(<g key={i} className={i % 2 ? 'pc-twinkle' : 'pc-twinkle2'}><P d={rr(px, py, 7, 4, 1, seed + i)} c={cols[i % 6]} /></g>); }
  return <g>{out}</g>;
}

/* ---------- props for comic 24 (v51): World Heritage sites (G8 U7) ---------- */
function TajMahal({ x, y, s = 1, seed = 7000 }: { x: number; y: number; s?: number; seed?: number }) {
  const W = '#FFFDF6', W2 = '#EEEAE0';
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-90, -2, 180, 11, 5, seed)} c="#7FBCE0" />
    {[-1, 1].map((sg, i) => <g key={i}>
      <P d={rr(sg < 0 ? -86 : 44, -34, 42, 34, 2, seed + 1 + i)} c={W2} sh />
      <P d={blob(sg * 65, -37, 10, 9, seed + 3 + i, 0.04)} c={W} sh />
      <P d={rr(sg * 98 - 4, -78, 8, 78, 2, seed + 5 + i)} c={W} sh />
      <P d={blob(sg * 98, -80, 7, 6, seed + 7 + i, 0.04)} c={W} sh />
      <path d={`M${sg * 65 - 6} 0V-17Q${sg * 65} -26 ${sg * 65 + 6} -17V0Z`} fill="#9DB3CF" />
    </g>)}
    <P d={rr(-31, -64, 62, 64, 2, seed + 9)} c={W} sh />
    <P d={blob(0, -84, 24, 28, seed + 10, 0.03)} c={W} sh />
    {L('M0 -112V-124', C.yellow, 2.4)}<P d={blob(0, -126, 3, 3.6, seed + 11)} c={C.yellow} />
    <path d="M-11 0V-32Q0 -52 11 -32V0Z" fill="#8FA8C9" /><path d="M-5 0V-26Q0 -36 5 -26V0Z" fill="#6F8AB0" />
  </g>);
}
function MelonBread({ x, y, s = 1, bite = false, seed = 7050 }: { x: number; y: number; s?: number; bite?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -13, 21, 15, seed, 0.04)} c="#EFC26A" sh />
    <path d="M-15 -22l22 18M-4 -26l22 18M-19 -12l20 16M7 -27l-22 18M17 -24l-24 20M19 -14l-20 16" stroke="#C98B3A" strokeWidth={1.3} strokeLinecap="round" opacity={0.75} />
    {bite && <><P d={blob(14, -22, 8, 7, seed + 1, 0.05)} c="#FBEBC4" /><P d={blob(11, -18, 4.4, 3.6, seed + 2)} c="#FFF6DC" /></>}
  </g>);
}
function Fuji({ x0, x1, y, h, seed = 7060 }: { x0: number; x1: number; y: number; h: number; seed?: number }) {
  const w = x1 - x0, ax = x0 + w * 0.5, ty = y - h;
  return (<g>
    <P d={cut([[x0, y], [x0 + w * 0.2, y - h * 0.3], [ax - w * 0.08, ty + 4], [ax + w * 0.08, ty + 4], [x0 + w * 0.8, y - h * 0.3], [x1, y]], seed, 0.8, 12)} c="#7E8FC4" />
    <P d={cut([[ax - w * 0.1, ty + h * 0.2], [ax - w * 0.08, ty + 4], [ax + w * 0.08, ty + 4], [ax + w * 0.1, ty + h * 0.2], [ax + w * 0.05, ty + h * 0.15], [ax + w * 0.02, ty + h * 0.27], [ax - w * 0.03, ty + h * 0.16], [ax - w * 0.06, ty + h * 0.26]], seed + 1, 0.5, 6)} c="#FFFDF6" />
  </g>);
}
function trailBg(w: number, seed: number): Layer[] {
  return [
    { z: -1, node: <><rect x={-40} y={-40} width={w + 80} height={380} fill="#CFE9F7" /><Cloud x={w * 0.8} y={56} s={0.7} seed={seed} cls="pc-drift" /></> },
    { z: -0.8, node: <><Fuji x0={w * 0.12} x1={w * 1.04} y={232} h={150} seed={seed + 1} /><P d={band(-40, w + 40, 224, 6, 2, 340, seed + 2)} c="#B8DDA0" /></> },
    { z: -0.55, node: <><P d={band(-40, w + 40, 246, 5, 3, 340, seed + 3)} c={C.leaf2} /><P d={band(-40, w + 40, 268, 4, 2, 340, seed + 4)} c={C.tan} />
      <Pine x={w * 0.07} y={262} s={0.95} seed={seed + 5} /><Pine x={w * 0.93} y={258} s={0.8} seed={seed + 6} /></> },
  ];
}

/* ---------- props for comics 25-26 (v52): letters, tennis, snacks ---------- */
/** a paper letter card (ch = the letter); `cookie` = a letter cookie with a bite out of it */
function LetterCard({ x, y, s = 1, ch, c = '#FFFDF6', tc = C.navy, rot = 0, w = 26, h = 32, cookie = false, seed = 7300 }: { x: number; y: number; s?: number; ch: string; c?: string; tc?: string; rot?: number; w?: number; h?: number; cookie?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {cookie ? <>
      <P d={cut([[-w / 2, -h / 2], [w / 2 - 12, -h / 2], [w / 2 - 8, -h / 2 + 5], [w / 2 - 14, -h / 2 + 9], [w / 2 - 4, -h / 2 + 14], [w / 2, -h / 2 + 18], [w / 2, h / 2], [-w / 2, h / 2]], seed, 0.4)} c="#D9A15B" sh />
      <Txt x={0} y={h * 0.22} s={h * 0.8} t={ch} c="#8A5A2B" />
      <circle cx={w / 2 + 3} cy={h / 2 + 5} r={1.8} fill="#D9A15B" /><circle cx={w / 2 + 8} cy={h / 2 + 8} r={1.4} fill="#D9A15B" /><circle cx={w / 2 - 2} cy={h / 2 + 9} r={1.2} fill="#B98040" />
    </> : <>
      <P d={rr(-w / 2, -h / 2, w, h, 3, seed)} c={c} sh />
      <Txt x={0} y={h * 0.22} s={h * 0.8} t={ch} c={tc} />
    </>}
  </g>);
}
/** a framed board with one or two rows of letters (the alphabet); `mirror` draws the first letter row flipped (a mistake) */
function AlphaBoard({ x, y, w, h, rows, s = 14, seed = 7310, c2 = C.navy }: { x: number; y: number; w: number; h: number; rows: string[]; s?: number; seed?: number; c2?: string }) {
  const n = rows.length, gap = h / (n + 1);
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 4, seed)} c="#B9C3D3" sh />
    <P d={rr(-w / 2, -h / 2, w, h, 3, seed + 1)} c="#FFFDF6" />
    {rows.map((r, i) => { const tk = r.split(' ').filter(Boolean), step = Math.min(s * 1.5, (w - 20) / tk.length);
      return <g key={i}>{tk.map((t, j) => <Txt key={j} x={(j - (tk.length - 1) / 2) * step} y={-h / 2 + gap * (i + 1) + s * 0.36} s={s} t={t} c={t === '?' ? C.red2 : c2} />)}</g>; })}
  </g>);
}
/** a board that shows a C written the wrong way round, with a red cross */
function BackwardsC({ x, y, w = 96, h = 78, seed = 7320 }: { x: number; y: number; w?: number; h?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, 4, seed)} c="#B9C3D3" sh />
    <P d={rr(-w / 2, -h / 2, w, h, 3, seed + 1)} c="#FFFDF6" />
    <g transform="scale(-1 1)"><Txt x={0} y={h * 0.34} s={h * 0.95} t="C" c={C.navy} /></g>
    <path d={`M${w * 0.22} ${-h * 0.4}l${w * 0.18} ${h * 0.3}M${w * 0.4} ${-h * 0.4}l${-w * 0.18} ${h * 0.3}`} stroke={C.red2} strokeWidth={3.4} strokeLinecap="round" />
  </g>);
}
function Racket({ x, y, s = 1, rot = 0, c = C.red2, seed = 7330 }: { x: number; y: number; s?: number; rot?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-2.6, 8, 5.2, 24, 2, seed)} c="#8A5A2B" />
    <P d={blob(0, -8, 13, 17, seed + 1, 0.03)} c={c} sh />
    <P d={blob(0, -8, 9.4, 13.4, seed + 2, 0.03)} c="#FFFDF6" />
    <path d="M-8 -8h16M-7 -14h14M-7 -2h14M0 -20v24M-4 -19v22M4 -19v22" stroke="#C9D3E0" strokeWidth={0.9} />
  </g>);
}
function Tomato({ x, y, s = 1, seed = 7340 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -9, 11, 9.5, seed, 0.05)} c="#E5483B" sh />
    <P d={cut([[-7, -17], [-2, -15], [0, -20], [2, -15], [7, -17], [3, -13], [-3, -13]], seed + 1, 0.2)} c={C.leaf2} />
    <path d="M-6 -12q-2 3 0 6" stroke="#FF9A8E" strokeWidth={1.4} fill="none" strokeLinecap="round" />
  </g>);
}
function CakeSlice({ x, y, s = 1, seed = 7350 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-17, 0], [17, 0], [17, -17], [-17, -17]], seed, 0.4)} c="#F6D9A8" sh />
    <P d={cut([[-17, -9], [17, -9], [17, -12], [-17, -12]], seed + 1, 0.3)} c="#F2A0B5" />
    <P d={cut([[-18, -17], [18, -17], [15, -23], [-15, -23]], seed + 2, 0.3)} c="#FFFDF6" />
    <circle cx={0} cy={-27} r={4.2} fill="#D9443B" stroke="#FFFBF2" strokeWidth={1.2} />
  </g>);
}


/* ---------- props for comic 27 (v53): G8 Unit 2 "Mom's Ramen Shop" (ramen bowls, noren, soy sauce, Napolitan, Japan map) ---------- */
const BROTH: Record<string, string> = { tonkotsu: '#F3E2C2', miso: '#D9A05B', shoyu: '#8A5A33', shio: '#F2E9A8' };
/** a paper ramen bowl. soup: tonkotsu | miso | shoyu | shio. top = letters: e egg, n nori, c naruto, b butter, k corn, g green onion, p pork slice. base centre (x, y) */
function RamenBowl({ x, y, s = 1, soup = 'tonkotsu', top = '', steam = true, seed = 8100 }: { x: number; y: number; s?: number; soup?: string; top?: string; steam?: boolean; seed?: number }) {
  const has = (k: string) => top.includes(k);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-32, -24], [32, -24], [26, -3], [15, 3], [-15, 3], [-26, -3]], seed, 0.5, 10)} c={C.red} sh />
    <P d={rr(-15, 1, 30, 5, 2, seed + 1)} c={C.red2} />
    <path d="M-24 -13q24 5 48 0" fill="none" stroke="#FFFDF6" strokeWidth={2.4} strokeLinecap="round" />
    <P d={blob(0, -24, 32, 9.5, seed + 2, 0.03, 14)} c="#FFFDF6" />
    <P d={blob(0, -24, 28, 7.6, seed + 3, 0.03, 14)} c={BROTH[soup] || BROTH.tonkotsu} />
    <path d="M-20 -24q4 -5 8 0q4 5 8 0q4 -5 8 0q4 5 8 0q4 -5 8 0" fill="none" stroke="#EBC45A" strokeWidth={1.6} strokeLinecap="round" opacity={0.9} />
    {has('p') && <P d={blob(-12, -26, 8, 4.4, seed + 4)} c="#C98A6B" />}
    {has('c') && <><P d={blob(2, -27, 5.2, 3.6, seed + 5)} c="#fff" /><path d="M0 -27q2 -2 4 0" fill="none" stroke={C.pink2} strokeWidth={1.2} /></>}
    {has('e') && <><P d={blob(-3, -22.5, 8, 4.4, seed + 6)} c="#fff" /><P d={blob(-3, -22.5, 3.2, 2.2, seed + 7)} c={C.yellow} /></>}
    {has('k') && [[10, -22], [14, -25], [8, -26], [17, -22], [12, -20]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={1.9} fill={C.yellow} stroke="#E0AE3E" strokeWidth={0.5} />)}
    {has('g') && [[-20, -25], [-17, -21], [-8, -27], [20, -26]].map(([a, b], i) => <rect key={i} x={a} y={b} width={4.5} height={1.7} rx={0.8} fill={C.green2} transform={`rotate(${i * 40} ${a} ${b})`} />)}
    {has('b') && <P d={rr(-6, -34, 9, 7, 1.6, seed + 8)} c="#FFE27A" sh />}
    {has('n') && <P d={cut([[17, -23], [26, -26], [28, -42], [19, -40]], seed + 9, 0.4)} c="#2F4A3A" sh />}
    {steam && <Steam x={0} y={-28} s={1.1} seed={seed + 10} />}
  </g>);
}
/** a stack of empty bowls (base centre (x, y)) */
function BowlStack({ x, y, s = 1, n = 5, seed = 8150 }: { x: number; y: number; s?: number; n?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(i % 2 ? 1.5 : -1.5)} ${-i * 12})`}>
      <P d={cut([[-30, -20], [30, -20], [24, -2], [14, 3], [-14, 3], [-24, -2]], seed + i, 0.5, 10)} c={C.red} sh />
      <path d="M-22 -11q22 5 44 0" fill="none" stroke="#FFFDF6" strokeWidth={2.2} strokeLinecap="round" />
    </g>)}
  </g>);
}
/** a short shop curtain (noren) with a bar; w = total width, h = how long it hangs */
function Noren({ x, y, w, h = 42, t = 'RAMEN', seed = 8200 }: { x: number; y: number; w: number; h?: number; t?: string; seed?: number }) {
  return (<g>
    <P d={rr(x - 5, y - 9, w + 10, 8, 2, seed)} c={C.wood2} sh />
    <g className="pc-sway">
      <P d={cut([[x + 2, y - 2], [x + w - 2, y - 2], [x + w - 3, y + h], [x + 3, y + h]], seed + 1, 0.5)} c={C.red} sh />
      <path d={`M${x + w / 3} ${y + h * 0.5}V${y + h}M${x + (2 * w) / 3} ${y + h * 0.5}V${y + h}`} stroke={C.red2} strokeWidth={2} />
      <Txt x={x + w / 2} y={y + h * 0.36} s={11} t={t} c="#fff" />
    </g>
  </g>);
}
/** a bottle of soy sauce (base centre (x, y); rot tips it) */
function SoyBottle({ x, y, s = 1, rot = 0, seed = 8300 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-9, -34, 18, 34, 5, seed)} c={C.dark} sh />
    <P d={rr(-9, -24, 18, 13, 2, seed + 1)} c="#FBF6EC" /><Txt x={0} y={-14.5} s={6.4} t="SOY" c={C.red2} />
    <P d={rr(-4, -45, 8, 12, 2, seed + 2)} c={C.dark} /><P d={rr(-5.5, -49, 11, 5, 2, seed + 3)} c={C.red} />
  </g>);
}
/** four little topping cups: butter, corn, egg, nori (centre (x, y) on a table) */
function ToppingCups({ x, y, s = 1, seed = 8400 }: { x: number; y: number; s?: number; seed?: number }) {
  const cups: [number, string][] = [[-45, 'butter'], [-15, 'corn'], [15, 'egg'], [45, 'nori']];
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {cups.map(([cx, k], i) => <g key={k} transform={`translate(${cx} 0)`}>
      {k === 'butter' && <><P d={rr(-8, -20, 8, 7, 1.5, seed + i)} c="#FFE27A" sh /><P d={rr(0, -17, 8, 6, 1.5, seed + 10 + i)} c="#FFE27A" /></>}
      {k === 'corn' && [[-6, -15], [0, -18], [6, -15], [-2, -13], [3, -13]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r={2.6} fill={C.yellow} stroke="#E0AE3E" strokeWidth={0.6} />)}
      {k === 'egg' && <><P d={blob(-3, -15, 7, 5, seed + 20 + i)} c="#fff" sh /><P d={blob(-3, -15, 3, 2.6, seed + 30 + i)} c={C.yellow} /><P d={blob(6, -14, 6, 4.6, seed + 40 + i)} c="#fff" /></>}
      {k === 'nori' && <><P d={rr(-9, -22, 11, 10, 1, seed + 50 + i)} c="#2F4A3A" sh /><P d={rr(0, -19, 10, 9, 1, seed + 60 + i)} c="#38573F" /></>}
      <P d={cut([[-12, -12], [12, -12], [9, 0], [-9, 0]], seed + 70 + i, 0.4)} c="#FFFDF6" sh />
      <Txt x={0} y={-4} s={4.6} t={k.toUpperCase()} c={C.navy} />
    </g>)}
  </g>);
}
/** red Napolitan spaghetti on a plate (base centre (x, y)) */
function Napolitan({ x, y, s = 1, seed = 8500 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 0, 38, 11, seed, 0.03, 16)} c="#FFFFFF" sh /><ellipse cx={0} cy={-1} rx={26} ry={6.4} fill="#E8EEF5" />
    <P d={blob(0, -9, 26, 10, seed + 1, 0.08)} c="#E8603C" sh />
    <path d="M-18 -9q6 -8 12 0q6 8 12 0q6 -8 12 0M-14 -14q8 -5 16 0q6 4 12 0" fill="none" stroke="#C9441F" strokeWidth={1.5} strokeLinecap="round" />
    {[[-10, -16], [4, -18], [14, -12]].map(([a, b], i) => <P key={i} d={blob(a, b, 5, 3.4, seed + 2 + i)} c="#F2A09A" />)}
    <P d={blob(-18, -12, 3, 2.2, seed + 6)} c={C.leaf2} /><P d={blob(8, -9, 3, 2.2, seed + 7)} c={C.leaf2} />
  </g>);
}
/** a thermometer showing a cold number */
function Thermo({ x, y, s = 1, t = '-5°', seed = 8600 }: { x: number; y: number; s?: number; t?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-6, -46, 12, 46, 6, seed)} c="#FFFDF6" sh /><P d={rr(-2, -22, 4, 22, 2, seed + 1)} c={C.red} /><P d={blob(0, 2, 8, 8, seed + 2)} c={C.red} />
    <Txt x={20} y={-24} s={9} t={t} c={C.blue} anchor="start" />
  </g>);
}
/** a six-armed snow flake */
function Flake({ x, y, s = 1, cls }: { x: number; y: number; s?: number; cls?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}><path d="M-6 0H6M0 -6V6M-4.2 -4.2L4.2 4.2M-4.2 4.2L4.2 -4.2" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" /></g></g>;
}
/** a paper map board of Japan with three ramen pins (about 100 wide, 140 tall; centre (x, y)) */
function RamenMap({ x, y, s = 1, seed = 8700 }: { x: number; y: number; s?: number; seed?: number }) {
  const poly = (pts: [number, number][], sd: number) => cut(pts.map(([a, b]) => [a - 50, b - 70] as [number, number]), seed + sd, 0.5, 10);
  const pin = (px: number, py: number, label: string, tx: number, anchor: string) => <g key={label}><g className="pc-pop"><circle cx={px - 50} cy={py - 70} r={4.6} fill={C.red} stroke="#fff" strokeWidth={1.4} /></g><Txt x={tx - 50} y={py - 67} s={6.6} t={label} c={C.red2} anchor={anchor} /></g>;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-56, -76, 112, 152, 5, seed)} c={C.paper} sh /><P d={rr(-51, -71, 102, 142, 3, seed + 1)} c="#CDE9F6" />
    <Txt x={0} y={-58} s={8} t="RAMEN MAP" c={C.navy} />
    <P d={poly([[60, 22], [76, 18], [88, 28], [80, 40], [66, 42], [56, 34]], 2)} c="#F2C46B" />
    <P d={poly([[70, 52], [80, 62], [68, 76], [54, 86], [38, 96], [24, 102], [18, 96], [32, 88], [46, 76], [58, 62]], 3)} c="#F2C46B" />
    <P d={poly([[8, 108], [20, 104], [26, 114], [18, 124], [8, 118]], 4)} c="#F2C46B" />
    {pin(70, 30, 'SAPPORO', 50, 'end')}{pin(66, 68, 'TOKYO', 50, 'end')}{pin(15, 112, 'HAKATA', 40, 'start')}
  </g>);
}
function ramenBg(w: number, h: number, seed: number, wall = '#F8EBD4') {
  return <>{room(w, h, wall, seed)}<P d={rr(-40, h - 44, w + 80, 100, 0, seed + 1)} c="#E3C99A" /></>;
}
/** Mom's chef hat, for a Person's holdR (local coordinates, sits on the head) */
const chefCap = (seed: number) => <g transform="translate(0 -90) scale(1.08)"><ChefHat seed={seed} /></g>;

/* ---------- props for comic 28 (v54): the nursery school of "A Day at the Nursery School" ---------- */
/** name tag on a string: for a Person's holdR / holdL (doll coordinates, hangs on the chest) */
const nameTag = (seed: number, c = '#FFE27A') => <g transform="translate(0 -62)"><path d="M-7 -16L0 -3L7 -16" fill="none" stroke="#6B4A33" strokeWidth={1.4} /><P d={rr(-10, -3, 20, 13, 2, seed, 0.4)} c={c} sh /><path d="M-6 2.5H6M-6 6.5H3" stroke="#5C4630" strokeWidth={1.3} strokeLinecap="round" /></g>;
/** a tiny paper caterpillar (head on the left) */
function Caterpillar({ x, y, s = 1, n = 5, flip = false, seed = 9000 }: { x: number; y: number; s?: number; n?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {Array.from({ length: n }, (_, i) => <P key={i} d={blob(8 + i * 11, -Math.sin(i * 1.2) * 3, 7.5, 7.5, seed + i, 0.05, 10)} c={i % 2 ? C.green : C.leaf2} sh />)}
    <P d={blob(-3, -3, 9.5, 9.5, seed + 20, 0.04, 12)} c={C.green2} sh />
    <circle cx={-6.5} cy={-5} r={1.5} fill="#2B2320" /><circle cx={0} cy={-5} r={1.5} fill="#2B2320" /><path d="M-6.5 0Q-3 3.5 0.5 0" fill="none" stroke="#2B2320" strokeWidth={1.2} strokeLinecap="round" />
    <path d="M-6 -11L-9 -17M-1 -11L1 -17" stroke="#2B2320" strokeWidth={1.1} strokeLinecap="round" />
  </g>);
}
/** the picture book: open = two pages (caterpillar + pear/plum, and lines of text); closed = green cover */
function PicBook({ x, y, s = 1, rot = 0, open = true, seed = 9100 }: { x: number; y: number; s?: number; rot?: number; open?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {open ? <>
      <P d={rr(-33, -22, 33, 44, 3, seed, 0.5)} c="#FFFDF6" sh /><P d={rr(0, -22, 33, 44, 3, seed + 1, 0.5)} c="#FFFDF6" />
      <path d="M0 -22V22" stroke="#D8CBB0" strokeWidth={1.4} />
      <Caterpillar x={-27} y={4} s={0.58} n={4} seed={seed + 10} />
      <P d={blob(-14, -10, 5.5, 6.5, seed + 30, 0.05, 9)} c="#C9D86A" /><P d={blob(-24, -11, 4.5, 4.5, seed + 31, 0.05, 9)} c="#8E5FA8" />
      <path d="M7 -12H27M7 -6H25M7 0H27M7 6H22M7 12H26" stroke="#9AA3B5" strokeWidth={1.7} strokeLinecap="round" />
    </> : <>
      <P d={rr(-19, -26, 38, 52, 3, seed + 2, 0.5)} c={C.sky2} sh /><P d={rr(-19, -26, 5, 52, 2, seed + 3, 0.4)} c={C.blue} />
      <Caterpillar x={-8} y={4} s={0.62} n={3} seed={seed + 10} />
      <path d="M-8 -17H14M-8 -11H10" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </>}
  </g>);
}
/** a round nursery rug */
function Rug({ x, y, w, h = 44, seed = 9200 }: { x: number; y: number; w: number; h?: number; seed?: number }) {
  return (<g><P d={blob(x, y, w / 2, h / 2, seed, 0.03, 20)} c="#F29B9B" sh /><P d={blob(x, y, w / 2 - 9, h / 2 - 6, seed + 1, 0.03, 20)} c="#FBD9A8" /><P d={blob(x, y, w / 2 - 22, h / 2 - 12, seed + 2, 0.03, 18)} c="#8FD0E6" /></g>);
}
/** three alphabet blocks */
function ToyBlocks({ x, y, s = 1, seed = 9300 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-22, -18, 18, 18, 2, seed, 0.5)} c={C.red} sh /><Txt x={-13} y={-5} s={12} t="A" c="#fff" />
    <P d={rr(-2, -18, 18, 18, 2, seed + 1, 0.5)} c={C.blue} sh /><Txt x={7} y={-5} s={12} t="B" c="#fff" />
    <P d={rr(-12, -36, 18, 18, 2, seed + 2, 0.5)} c={C.yellow} sh /><Txt x={-3} y={-23} s={12} t="C" c={C.navy} />
  </g>);
}
/** paper bunting between two points */
function Garland({ x, y, w, seed = 9400 }: { x: number; y: number; w: number; seed?: number }) {
  const n = Math.max(3, Math.floor(w / 24)); const cols = [C.red, C.yellow, C.sky2, C.green, C.pink2, C.orange];
  return (<g><path d={`M${x} ${y}Q${x + w / 2} ${y + 18} ${x + w} ${y}`} fill="none" stroke="#8A6A4A" strokeWidth={1.6} />
    {Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; const px = x + w * t; const py = y + 2 * t * (1 - t) * 18; return <P key={i} d={cut([[px - 8, py], [px + 8, py], [px, py + 17]], seed + i, 0.4)} c={cols[i % cols.length]} sh />; })}</g>);
}
/** warm nursery classroom: wall + floor */
function nurseryBg(w: number, h: number, seed: number, wall = '#FFF1CF') {
  return <>{room(w, h, wall, seed)}<P d={rr(-40, h - 44, w + 80, 100, 0, seed + 1)} c="#EBCB92" /></>;
}

/* ---------- props for comic 29 (v55): Lina's Holiday in Singapore (G8 U1) ---------- */
/** a paper passenger plane, side view, nose to the right (about 130 wide at s=1; centre at (x, y)) */
function Plane({ x, y, s = 1, flip = false, seed = 10900 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <P d={cut([[-48, -6], [-70, -42], [-50, -42], [-16, -6]], seed, 0.5)} c={C.blue} sh />
    <P d={cut([[-6, 8], [-42, 36], [-20, 36], [28, 8]], seed + 1, 0.5)} c="#C9D3E3" sh />
    <P d={blob(0, 0, 64, 15, seed + 2, 0.03, 16)} c="#FFFFFF" sh />
    <P d={blob(50, 3, 16, 10, seed + 3, 0.04)} c="#DDE7F2" />
    <path d="M-52 5H56" stroke={C.red} strokeWidth={2.4} strokeLinecap="round" />
    {[-30, -16, -2, 12, 26].map((wx, i) => <circle key={i} cx={wx} cy={-3} r={3} fill={C.sky2} stroke="#8A97AA" strokeWidth={1} />)}
  </g>);
}
/** the Merlion statue (about 150 tall at s=1; base centre at (x, y)); the water jet goes to the right */
function Merlion({ x, y, s = 1, seed = 10910 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-40, -12, 80, 12, 3, seed)} c="#B8B2A6" sh />
    <P d={cut([[-18, -20], [-30, -40], [-6, -28], [0, -46], [8, -28], [32, -40], [20, -20]], seed + 1, 0.5)} c="#DDE5EB" sh />
    <P d={blob(0, -62, 22, 40, seed + 2, 0.04, 14)} c="#EEF3F6" sh />
    {[[-8, -44], [6, -44], [-14, -58], [0, -58], [14, -58], [-8, -72], [6, -72]].map(([a, b], i) => <path key={i} d={`M${a - 4} ${b}q4 6 8 0`} fill="none" stroke="#B9C6D2" strokeWidth={1.6} strokeLinecap="round" />)}
    {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <P key={i} d={blob(Math.cos(a) * 25, -118 + Math.sin(a) * 23, 9, 9, seed + 10 + i, 0.05)} c="#DDE5EB" />; })}
    <P d={blob(0, -118, 21, 20, seed + 3, 0.03, 14)} c="#F6F8FA" sh />
    <circle cx={-8} cy={-124} r={2.8} fill={C.dark} /><circle cx={8} cy={-124} r={2.8} fill={C.dark} />
    <P d={blob(0, -117, 4.5, 3.4, seed + 4)} c={C.dark} />
    <P d={blob(0, -108, 8, 5, seed + 5)} c={C.red2} />
    <path d="M6 -108Q30 -122 40 -96" fill="none" stroke={C.sea} strokeWidth={4.5} strokeLinecap="round" opacity={0.9} />
    {[[44, -86], [38, -80], [47, -76]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={2.6} fill={C.sea} />)}
  </g>);
}
/** a mosque with a golden dome and two minarets (about 130 tall at s=1; base centre at (x, y)) */
function Mosque({ x, y, s = 1, seed = 10950 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-66, 54].map((mx, i) => <g key={i}>
      <P d={rr(mx, -104, 12, 104, 2, seed + i)} c="#FFF8E9" sh />
      <P d={blob(mx + 6, -108, 9, 10, seed + 3 + i, 0.04)} c="#E2B85C" />
      <P d={rr(mx + 3, -80, 6, 12, 2, seed + 6 + i)} c="#8A97AA" /><P d={rr(mx + 3, -50, 6, 12, 2, seed + 8 + i)} c="#8A97AA" />
    </g>)}
    <P d={rr(-1.5, -112, 3, 20, 1, seed + 10)} c="#C99A3A" />
    <P d={blob(0, -62, 32, 32, seed + 11, 0.03, 16)} c="#E2B85C" sh />
    <P d={rr(-52, -44, 104, 44, 3, seed + 12)} c="#F3E6CC" sh />
    <P d={rr(-56, -48, 112, 8, 2, seed + 13)} c="#D8C29C" />
    <P d={cut([[-11, 0], [-11, -22], [-6, -32], [0, -35], [6, -32], [11, -22], [11, 0]], seed + 14, 0.5)} c="#5E7FA8" />
    {[-36, 36].map((wx, i) => <P key={i} d={cut([[wx - 6, -8], [wx - 6, -24], [wx, -31], [wx + 6, -24], [wx + 6, -8]], seed + 16 + i, 0.5)} c="#8FB5D6" />)}
  </g>);
}
/** a row of colourful narrow shophouses (Little India): x0..x1 at the ground y, about h tall */
function Shophouses({ x0, x1, y, h, seed = 10970 }: { x0: number; x1: number; y: number; h: number; seed?: number }) {
  const cols = ['#F2A6A0', '#9ED6F2', '#F6D66A', '#9CCF9A', '#E8A2D2', '#F7B97A'];
  const n = 6, w = (x1 - x0) / n;
  return (<g>
    {Array.from({ length: n }, (_, i) => {
      const hh = h * (0.82 + ((i * 37) % 5) * 0.045), bx = x0 + i * w;
      return (<g key={i}>
        <P d={rr(bx, y - hh, w - 2, hh, 2, seed + i * 7)} c={cols[i % cols.length]} sh />
        <P d={rr(bx - 2, y - hh - 6, w + 2, 8, 2, seed + i * 7 + 1)} c={C.paper} />
        {[0, 1].map(r => <P key={r} d={rr(bx + w * 0.22, y - hh + 16 + r * 36, w * 0.5, 22, 2, seed + i * 7 + 2 + r)} c={C.sky2} />)}
        <P d={rr(bx + w * 0.3, y - 34, w * 0.34, 34, 2, seed + i * 7 + 5)} c={C.wood2} />
      </g>);
    })}
  </g>);
}
/** a painted wall picture (mural): centre (x, y), w × h */
function Mural({ x, y, w, h, seed = 10990 }: { x: number; y: number; w: number; h: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 4, seed)} c={C.wood2} sh />
    <P d={rr(-w / 2, -h / 2, w, h, 3, seed + 1)} c="#FFE9B8" />
    <P d={blob(w * 0.22, -h * 0.18, h * 0.2, h * 0.2, seed + 2, 0.03, 14)} c={C.orange} />
    <P d={band(-w / 2 + 3, w / 2 - 3, h * 0.16, 4, 2, h / 2 - 3, seed + 3)} c={C.green} />
    <P d={band(-w / 2 + 3, w / 2 - 3, h * 0.3, 3, 3, h / 2 - 3, seed + 4)} c={C.sea} />
    {[-0.3, -0.08].map((fx, i) => <g key={i}><P d={blob(w * fx, -h * 0.02, 7, 7, seed + 5 + i, 0.08)} c={[C.pink2, C.red][i]} /><circle cx={w * fx} cy={-h * 0.02} r={2.4} fill={C.yellow} /></g>)}
  </g>);
}
/** a palm tree (about 150 tall at s=1; base at (x, y)) */
function Palm({ x, y, s = 1, seed = 10995 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-5, 0], [5, 0], [9, -80], [14, -128], [8, -128], [0, -80]], seed, 0.5)} c="#B98A55" sh />
    {[-70, -35, 0, 35, 70].map((a, i) => <g key={i} transform={`translate(11 -128) rotate(${a})`}><P d={blob(0, -22, 9, 26, seed + 1 + i, 0.05)} c={i % 2 ? C.leaf2 : C.leaf} sh /></g>)}
    <P d={blob(9, -124, 5, 5, seed + 9)} c="#8A5A3B" />
  </g>);
}
/** airport hall: wall + floor + a big window with a plane outside */
function airportBg(w: number, h: number, seed: number) {
  return <>{room(w, h, '#DCE8F2', seed)}<P d={rr(-40, h - 40, w + 80, 90, 0, seed + 1)} c="#C9CFD9" />
    <Window x={w * 0.3} y={92} w={Math.min(150, w * 0.5)} h={78} seed={seed + 2}>
      <rect x={w * 0.3} y={92} width={Math.min(150, w * 0.5)} height={78} fill="#CDEBF8" />
      <Cloud x={w * 0.3 + 30} y={112} s={0.5} seed={seed + 3} /><P d={rr(w * 0.3 - 4, 156, 170, 20, 0, seed + 4)} c="#9AA3B5" />
      <Plane x={w * 0.3 + 78} y={138} s={0.42} seed={seed + 5} />
    </Window></>;
}
/** Singapore street: sky, sun, soft ground (returns layers) */
function sgBg(w: number, seed: number, sky = '#CFEAF8'): Layer[] {
  return [
    { z: -1, node: <><rect x={-40} y={-40} width={w + 80} height={380} fill={sky} /><Cloud x={w * 0.78} y={58} s={0.7} seed={seed} cls="pc-drift" /><Cloud x={w * 0.14} y={74} s={0.55} seed={seed + 1} cls="pc-drift" /></> },
    { z: -0.55, node: <><P d={band(-40, w + 40, 250, 4, 3, 340, seed + 2)} c="#E6D2B0" /><P d={band(-40, w + 40, 276, 3, 2, 340, seed + 3)} c="#D9BE92" /></> },
  ];
}

/* ---------- props for comic 30 (v56): Design for Everyone (G8 U5) ---------- */
/** a wheelchair seen from the front. part "back" = backrest + push handles (draw BEHIND the doll), part "front" = legs, footrest, seat, wheels (draw in FRONT). Floor line at (x, y); the seated doll (Person sit) goes at y − 46 */
function Wheelchair({ x, y, s = 1, part = 'front', legs = '#56627E', shoe = '#E9E4DA', seed = 11100 }: { x: number; y: number; s?: number; part?: 'back' | 'front'; legs?: string; shoe?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {part === 'back' && <>
      <P d={rr(-24, -96, 48, 52, 7, seed)} c="#3E4A63" sh />
      <P d={rr(-31, -103, 11, 8, 3, seed + 1)} c={C.dark} /><P d={rr(20, -103, 11, 8, 3, seed + 2)} c={C.dark} />
    </>}
    {part === 'front' && <>
      <P d={rr(-18, -42, 11, 36, 4, seed + 3)} c={legs} sh /><P d={rr(7, -42, 11, 36, 4, seed + 4)} c={legs} sh />
      <P d={rr(-24, -9, 48, 6, 2, seed + 5)} c={C.grey} />
      <P d={blob(-11, -6, 8.5, 4.4, seed + 6)} c={shoe} /><P d={blob(11, -6, 8.5, 4.4, seed + 7)} c={shoe} />
      <P d={rr(-28, -48, 56, 9, 4, seed + 8)} c="#4A5A7A" sh />
      {[-36, 36].map((cx, i) => <g key={i}>
        <P d={blob(cx, -25, 10, 25, seed + 10 + i, 0.02)} c="#2F3442" sh />
        <P d={blob(cx, -25, 5.5, 19, seed + 12 + i, 0.02)} c={C.grey} />
        <path d={`M${cx} -42V-8`} stroke="#2F3442" strokeWidth={1.2} />
        <P d={blob(cx, -25, 3, 3, seed + 14 + i)} c={C.dark} />
      </g>)}
      <P d={blob(-21, -3, 5, 5, seed + 16)} c={C.dark} /><P d={blob(21, -3, 5, 5, seed + 17)} c={C.dark} />
    </>}
  </g>);
}
/** a ramp seen from the side: a solid wedge from (x0, y0) on the floor up to (x1, y1); grip marks on top, yellow hand rail */
function Ramp({ x0, y0, x1, y1, seed = 11200 }: { x0: number; y0: number; x1: number; y1: number; seed?: number }) {
  const dx = x1 - x0, dy = y1 - y0;
  return (<g>
    <P d={cut([[x0, y0], [x1, y1], [x1, 340], [x0, 340]], seed, 0.8, 18)} c="#C2AC88" sh />
    <P d={cut([[x0, y0], [x1, y1], [x1, y1 + 7], [x0, y0 + 7]], seed + 1, 0.5, 18)} c="#B7A27F" />
    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => { const t = i / 9; return <path key={i} d={`M${x0 + dx * t} ${y0 + dy * t + 12}v8`} stroke="#B7A27F" strokeWidth={2} strokeLinecap="round" />; })}
    {[0.1, 0.28, 0.46, 0.64, 0.82, 0.96].map((t, i) => <P key={i} d={rr(x0 + dx * t - 1.8, y0 + dy * t - 44, 3.6, 44, 1, seed + 3 + i, 0.2)} c={C.yellow} />)}
    <path d={`M${x0 + dx * 0.1} ${y0 + dy * 0.1 - 44}L${x0 + dx * 0.96} ${y0 + dy * 0.96 - 44}`} stroke={C.yellow} strokeWidth={4} strokeLinecap="round" />
  </g>);
}
/** steps going up to the right (n steps, each sw wide and sh high); floor line at (x, y) */
function Stairs({ x, y, n = 3, sw = 32, sh = 22, seed = 11250 }: { x: number; y: number; n?: number; sw?: number; sh?: number; seed?: number }) {
  return (<g>
    {Array.from({ length: n }, (_, i) => <g key={i}>
      <P d={rr(x + i * sw, y - (i + 1) * sh, 360, (i + 1) * sh + 60, 2, seed + i * 3)} c="#BCA783" sh />
      <P d={rr(x + i * sw, y - (i + 1) * sh, 360, 6, 2, seed + i * 3 + 1)} c="#E9DCC0" />
    </g>)}
  </g>);
}
/** an automatic sliding door with a sensor and a sign; open = 0 (shut) .. 1 (wide open); (x, y) = centre of the floor line */
function AutoDoor({ x, y, w = 100, h = 134, open = 0.4, seed = 11300 }: { x: number; y: number; w?: number; h?: number; open?: number; seed?: number }) {
  const gw = (w / 2) * (1 - open);
  return (<g>
    <P d={rr(x - w / 2 - 6, y - h - 8, w + 12, h + 8, 3, seed)} c="#5A6478" sh />
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#FFF3D6" />
    <P d={rr(x - w / 2, y - h, gw, h, 1, seed + 1, 0.3)} c="#CDEBF8" />
    <P d={rr(x + w / 2 - gw, y - h, gw, h, 1, seed + 2, 0.3)} c="#CDEBF8" />
    {gw > 14 && <><path d={`M${x - w / 2 + 6} ${y - h + 16}l10 -0M${x - w / 2 + 6} ${y - h + 28}l6 0`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} /><path d={`M${x + w / 2 - gw + 6} ${y - h + 16}l10 0M${x + w / 2 - gw + 6} ${y - h + 28}l6 0`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} /></>}
    <P d={rr(x - 36, y - h - 26, 72, 15, 3, seed + 3)} c={C.white} sh />
    <Txt x={x} y={y - h - 15} s={9} t="AUTOMATIC" c={C.navy} />
    <P d={rr(x - 9, y - h - 8, 18, 6, 2, seed + 4)} c={C.dark} /><circle cx={x} cy={y - h - 5} r={1.8} fill={C.red} />
  </g>);
}
/** a wall sign with a picture: kind toilet | exit; centre (x, y), about 60 wide at s=1 */
function PictoSign({ x, y, s = 1, kind = 'toilet', seed = 11400 }: { x: number; y: number; s?: number; kind?: 'toilet' | 'exit'; seed?: number }) {
  const col = kind === 'exit' ? '#3E9E60' : C.blue;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-18 -30L-14 -48M18 -30L14 -48" stroke={C.grey} strokeWidth={1.6} />
    <P d={rr(-30, -30, 60, 60, 6, seed)} c={col} sh />
    {kind === 'toilet' && <g fill="#fff">
      <circle cx={-12} cy={-16} r={4.6} /><rect x={-18} y={-10} width={12} height={15} rx={3} /><rect x={-17} y={4} width={4.5} height={12} rx={1.5} /><rect x={-10.5} y={4} width={4.5} height={12} rx={1.5} />
      <circle cx={12} cy={-16} r={4.6} /><path d="M12 -10L20 9L4 9Z" /><rect x={7.5} y={9} width={3.5} height={8} rx={1.5} /><rect x={13} y={9} width={3.5} height={8} rx={1.5} />
      <path d="M0 -22V22" stroke="#fff" strokeWidth={1.2} opacity={0.8} fill="none" />
    </g>}
    {kind === 'exit' && <g fill="#fff" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
      <circle cx={-2} cy={-17} r={4.6} stroke="none" />
      <path d="M-2 -10L2 3M-1 -8L-12 -3M0 -8L11 -13M2 3L-7 16M2 3L12 10L13 18" strokeWidth={3.6} fill="none" />
    </g>}
  </g>);
}
/** a pair of scissors standing on its handles (about 82 tall at s=1; floor line at (x, y)); flip mirrors it (left-handed) */
function Scissors({ x, y, s = 1, flip = false, rot = 0, seed = 11500 }: { x: number; y: number; s?: number; flip?: boolean; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <P d={cut([[-9, -18], [-5, -18], [8, -76], [4.5, -76]], seed, 0.3, 10)} c="#C9D0DC" sh />
    <P d={cut([[9, -18], [5, -18], [-8, -76], [-4.5, -76]], seed + 1, 0.3, 10)} c="#AEB8C8" />
    <circle cx={0} cy={-34} r={2} fill={C.dark} />
    <path d={blob(-9, -9, 7, 9, seed + 2)} fill="none" stroke={C.orange} strokeWidth={4} />
    <path d={blob(9, -9, 7, 9, seed + 3)} fill="none" stroke={C.blue} strokeWidth={4} />
  </g>);
}
/** a shampoo bottle with ridges on the left side (so you can find it by touch); base centre (x, y) */
function ShampooBottle({ x, y, s = 1, seed = 11600 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-9, -36, 18, 42, 6, seed)} c="#D9C9F0" sh o={0.2} />
    <P d={rr(-4, -44, 8, 10, 2, seed + 1)} c="#BBA6E0" /><P d={rr(-5.5, -48, 11, 5, 2, seed + 2)} c="#8F77C4" />
    <P d={rr(-9, -20, 18, 12, 1, seed + 3)} c="#FFFDF6" /><Txt x={0} y={-11} s={9} t="S" c="#6E4F99" />
    {[-34, -31, -28, -25, -22].map((yy, i) => <path key={i} d={`M-9 ${yy}h5`} stroke="#8F77C4" strokeWidth={1.7} strokeLinecap="round" />)}
  </g>);
}
/** bright exhibition hall: wall + floor */
function fairBg(w: number, h: number, seed: number, wall = '#E6F1F5') {
  return <>{room(w, h, wall, seed)}<P d={rr(-40, h - 44, w + 80, 100, 0, seed + 1)} c="#DCCDB1" /></>;
}

/* ---------- props for comic 31 (v57): G8 U6 "Sora’s Big Presentation" ---------- */
/** a pull-down projector screen: centre (x, y), w × h; children (the slide) are drawn around (0,0) in screen coordinates */
function SlideScreen({ x, y, w, h, seed = 12900, children }: { x: number; y: number; w: number; h: number; seed?: number; children?: ReactNode }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2 - 6, -h / 2 - 13, w + 12, 9, 3, seed)} c={C.grey} sh />
    <P d={rr(-w / 2, -h / 2 - 5, w, h + 5, 2, seed + 1)} c="#FFFDF6" sh />
    {children}
  </g>);
}
/** a bar graph for a slide (screen coordinates around (0,0)); bars = [{ t: label, v: value, c: colour, top?: text above the bar }] */
function SurveyGraph({ w, h, bars, max = 8, title, seed = 12910 }: { w: number; h: number; bars: { t: string; v: number; c: string; top?: string }[]; max?: number; title?: string; seed?: number }) {
  const n = bars.length; const slot = (w - 12) / n; const bw = slot * 0.62;
  const base = h / 2 - 13; const top = -h / 2 + (title ? 24 : 14); const bh = base - top;
  return (<g>
    {title && <Txt x={0} y={-h / 2 + 12} s={Math.min(12, h * 0.12)} t={title} c={C.navy} />}
    <path d={`M${-w / 2 + 5} ${base}H${w / 2 - 5}`} stroke={C.navy} strokeWidth={1.6} strokeLinecap="round" />
    {bars.map((b, i) => {
      const cx = -w / 2 + 6 + slot * (i + 0.5); const bhh = Math.max(4, bh * b.v / max);
      return (<g key={i}>
        <P d={rr(cx - bw / 2, base - bhh, bw, bhh, 1.5, seed + i, 0.3)} c={b.c} />
        <Txt x={cx} y={base - bhh - 3} s={Math.min(11, slot * 0.3)} t={b.top ?? String(b.v)} c={C.navy2} />
        <Txt x={cx} y={base + 9} s={Math.min(8, slot * 0.22)} w={600} t={b.t} c={C.navy2} />
      </g>);
    })}
  </g>);
}
/** a basketball (centre (x, y), radius r) */
function BasketBall({ x, y, r = 21, seed = 12920 }: { x: number; y: number; r?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={blob(0, 0, r, r, seed, 0.02)} c="#E98A3C" sh />
    <path d={`M${-r * 0.97} 0H${r * 0.97}M0 ${-r * 0.97}V${r * 0.97}`} stroke={C.dark} strokeWidth={1.6} opacity={0.8} />
    <path d={`M${-r * 0.68} ${-r * 0.68}Q${-r * 0.2} 0 ${-r * 0.68} ${r * 0.68}M${r * 0.68} ${-r * 0.68}Q${r * 0.2} 0 ${r * 0.68} ${r * 0.68}`} stroke={C.dark} strokeWidth={1.6} fill="none" opacity={0.8} />
  </g>);
}
/** a volleyball (centre (x, y), radius r): white with blue and yellow panels */
function VolleyBall({ x, y, r = 16, seed = 12930 }: { x: number; y: number; r?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={blob(0, 0, r, r, seed, 0.02)} c="#FFFFFF" sh />
    <path d={`M${-r * 0.78} ${-r * 0.3}Q0 ${-r * 0.85} ${r * 0.78} ${-r * 0.3}`} stroke="#4E8FD0" strokeWidth={r * 0.26} fill="none" strokeLinecap="round" />
    <path d={`M${-r * 0.72} ${r * 0.42}Q0 ${-r * 0.05} ${r * 0.72} ${r * 0.42}`} stroke="#F6C84C" strokeWidth={r * 0.26} fill="none" strokeLinecap="round" />
    <path d={`M${-r * 0.3} ${r * 0.9}Q${-r * 0.1} ${r * 0.4} ${r * 0.35} ${r * 0.1}`} stroke="#4E8FD0" strokeWidth={r * 0.2} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>);
}
/** tiny unreadable lines of text on a slide (screen coordinates): n lines from (x0, y0), each len long */
function TinyText({ x0, y0, len = 60, n = 6, seed = 12940 }: { x0: number; y0: number; len?: number; n?: number; seed?: number }) {
  return (<g>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x0} ${y0 + i * 5.5}h${len - ((seed + i * 7) % 5) * 6}`} stroke={C.grey} strokeWidth={1.5} strokeLinecap="round" />)}</g>);
}
/** a curling stone (base centre (x, y), about 30 tall at s=1) */
function CurlingStone({ x, y, s = 1, seed = 12950 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -10, 24, 10.5, seed, 0.03)} c="#8C93A3" sh />
    <P d={blob(0, -19, 22, 9, seed + 1, 0.03)} c="#B7BDCA" />
    <P d={rr(-6, -34, 12, 8, 2, seed + 2)} c={C.red2} />
    <P d={rr(-13, -28, 26, 5, 2, seed + 3)} c={C.red} />
  </g>);
}

/* ---------- props for comic 32 (v58): "Sora’s Ramen Vacation" (G8 U0) ---------- */
/** an instant noodle cup (side view, base centre (x, y), about 34 tall at s=1): open = peeled lid + noodles + steam; empty = open and empty */
function InstantCup({ x, y, s = 1, open = false, empty = false, seed = 13900 }: { x: number; y: number; s?: number; open?: boolean; empty?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-15, -34], [15, -34], [11, 0], [-11, 0]], seed, 0.6)} c={C.red} sh />
    <P d={cut([[-13.4, -25], [13.4, -25], [12.4, -11], [-12.4, -11]], seed + 1, 0.4)} c="#FFFDF6" />
    <Txt x={0} y={-15} s={7} t="NOODLE" c={C.red2} />
    <path d="M-9 -21H9" stroke={C.yellow} strokeWidth={2.4} strokeLinecap="round" />
    {!open && !empty && <P d={rr(-16.5, -38, 33, 5, 2, seed + 2)} c="#F4E7C8" />}
    {(open || empty) && <P d={blob(0, -35, 15.5, 3.6, seed + 3, 0.03, 14)} c="#FFFDF6" />}
    {open && <>
      <P d={blob(0, -38, 12, 4.6, seed + 4, 0.05, 14)} c="#F2CF73" />
      <path d="M-8 -38q3 -3 6 0q3 3 6 0q3 -3 6 0" fill="none" stroke="#D9A93E" strokeWidth={1.3} strokeLinecap="round" />
      <P d={cut([[10, -37], [18, -39], [21, -54], [13, -52]], seed + 5, 0.4)} c="#F4E7C8" sh />
      <Steam x={-2} y={-40} s={0.8} seed={seed + 6} /></>}
    {empty && <P d={blob(0, -35, 11, 2.2, seed + 7, 0.03, 12)} c="#CDB78A" />}
  </g>);
}
/** a tall tower of empty instant noodle cups (base centre (x, y)) */
function CupTower({ x, y, s = 1, seed = 13910 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <InstantCup x={-17} y={0} s={0.9} empty seed={seed} /><InstantCup x={17} y={0} s={0.9} empty seed={seed + 10} />
    <InstantCup x={0} y={-31} s={0.9} empty seed={seed + 20} />
  </g>);
}
/** a steel kettle with a red handle (base centre (x, y), about 38 tall at s=1); steam comes out of the spout (right) */
function Kettle({ x, y, s = 1, steam = true, seed = 13950 }: { x: number; y: number; s?: number; steam?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-17 -27C-36 -30 -36 -7 -17 -8" fill="none" stroke={C.red2} strokeWidth={4.2} strokeLinecap="round" />
    <P d={cut([[15, -21], [30, -34], [34, -30], [19, -13]], seed + 1, 0.4)} c="#B3BECB" sh />
    <P d={blob(0, -16, 20, 16, seed, 0.05, 16)} c="#C9D2DD" sh />
    <P d={rr(-14, -3, 28, 5, 2, seed + 2)} c="#9AA6B5" />
    <P d={rr(-10, -34, 20, 5, 2, seed + 3)} c="#B3BECB" /><P d={blob(0, -36, 4.6, 3.2, seed + 4)} c={C.red} />
    {steam && <Steam x={33} y={-34} s={0.9} seed={seed + 5} />}
  </g>);
}

/* ---------- props for comic 33 (v59: G7 U1 "Club Day for the Aliens!") ---------- */
/** a rugby ball (centre (x, y), about 42 wide at s=1, tilted by rot) */
function RugbyBall({ x, y, s = 1, rot = -18, seed = 14900 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={blob(0, 0, 21, 13, seed, 0.03, 16)} c="#B5683A" sh />
    <path d="M-10 -9Q-13 0 -10 9M10 -9Q13 0 10 9" stroke="#FFFBF2" strokeWidth={2.2} fill="none" strokeLinecap="round" />
    <path d="M-5 0H5M-3 -4V4M0 -4V4M3 -4V4" stroke="#FFFBF2" strokeWidth={1.4} strokeLinecap="round" />
  </g>);
}
/** a sports bib with a number, for a doll's holdR/holdL (flip = true when the doll is flipped, so the text is not mirrored) */
function numBib(t: string, seed = 14910, flip = false) {
  return (<g transform={`translate(0 -50) scale(${flip ? -1 : 1} 1)`}>
    <P d={rr(-14, -10, 28, 20, 3, seed)} c="#FFFFFF" sh /><P d={rr(-14, -10, 28, 4, 2, seed + 1)} c={C.red} />
    <Txt x={0} y={7} s={12} t={t} c={C.red2} />
  </g>);
}
/** a red-and-white swim ring around a doll's waist, for holdR/holdL */
function swimRing() {
  return (<g transform="translate(0 -46)">
    <ellipse rx={27} ry={10} fill="none" stroke="#F0584E" strokeWidth={9} />
    <ellipse rx={27} ry={10} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeDasharray="20 22" />
    <ellipse rx={31} ry={14} fill="none" stroke={EDGE} strokeOpacity={0.35} strokeWidth={1} />
  </g>);
}

/* ---------- props for new-teacher-renji (v60): sushi, cricket, a blocky game, table tennis ---------- */
/** a wooden tray of sushi: two nigiri and two maki (base centre (x, y) on a table) */
function SushiPlate({ x, y, s = 1, seed = 14500 }: { x: number; y: number; s?: number; seed?: number }) {
  const nigiri = (cx: number, fish: string, sd: number, stripes = false) => (<g transform={`translate(${cx} 0)`}>
    <P d={blob(0, -11, 9, 5.2, sd, 0.04)} c="#FFFDF6" sh />
    <P d={blob(0, -15.5, 10, 4.2, sd + 1, 0.04)} c={fish} />
    {stripes && <path d="M-6 -16.5q2 -2 4 0M-1 -16.5q2 -2 4 0M4 -16.5q1.5 -1.6 3 0" fill="none" stroke="#FFE3D6" strokeWidth={1} strokeLinecap="round" />}
  </g>);
  const maki = (cx: number, sd: number) => (<g transform={`translate(${cx} 0)`}>
    <P d={blob(0, -9, 6.6, 7.2, sd, 0.04)} c="#2F4A3A" sh />
    <P d={blob(0, -9, 4.6, 5.2, sd + 1, 0.04)} c="#FFFDF6" />
    <circle cx={0} cy={-9} r={1.8} fill={C.orange} /><circle cx={1.6} cy={-8} r={1} fill={C.green2} />
  </g>);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-36, -7, 72, 8, 3, seed)} c={C.wood2} sh />
    <P d={rr(-33, -9, 66, 4, 2, seed + 1)} c={C.wood3} />
    {nigiri(-22, '#F28B6B', seed + 2, true)}{nigiri(-3, C.yellow, seed + 4)}{maki(15, seed + 6)}{maki(28, seed + 8)}
    <path d="M-30 -20L-12 -6" stroke="#8A5A2B" strokeWidth={1.4} strokeLinecap="round" /><path d="M-27 -21L-9 -7" stroke="#8A5A2B" strokeWidth={1.4} strokeLinecap="round" />
  </g>);
}
/** a cricket bat (pivot at the bottom of the blade; about 70 tall at s=1) */
function CricketBat({ x, y, s = 1, rot = 0, seed = 14510 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-2.6, -72, 5.2, 28, 2, seed)} c="#7A4B2A" />
    <P d={rr(-2.8, -64, 5.6, 6, 2, seed + 1)} c={C.red} />
    <P d={rr(-8.5, -46, 17, 46, 3, seed + 2)} c={C.wood3} sh />
    <path d="M0 -44V-2" stroke="#C98B55" strokeWidth={1.2} /><path d="M-8 -12H8" stroke="#C98B55" strokeWidth={1} />
  </g>);
}
/** three cricket stumps with two bails (base centre (x, y); about 34 tall at s=1) */
function Stumps({ x, y, s = 1, seed = 14520 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-7, 0, 7].map((px, i) => <P key={i} d={rr(px - 1.7, -34, 3.4, 34, 1.4, seed + i)} c={C.wood3} sh />)}
    <P d={rr(-8, -37, 7, 2.6, 1, seed + 5)} c={C.sand} /><P d={rr(1, -37, 7, 2.6, 1, seed + 6)} c={C.sand} />
  </g>);
}
/** a red cricket ball: centre (x, y) */
function CricketBall({ x, y, r = 8, seed = 14530 }: { x: number; y: number; r?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y})`}>
    <P d={blob(0, 0, r, r, seed, 0.03)} c="#C93A32" sh />
    <path d={`M${-r * 0.7} ${-r * 0.6}Q${r * 0.2} 0 ${-r * 0.7} ${r * 0.6}`} fill="none" stroke="#FFFBF2" strokeWidth={Math.max(1, r * 0.12)} strokeDasharray="2 2" />
  </g>);
}
/** a blocky game chicken (pixel bird): base centre (x, y); about 46 tall at s=1 */
function PixelChicken({ x, y, s = 1, seed = 14540 }: { x: number; y: number; s?: number; seed?: number }) {
  const R = (a: number, b: number, w: number, h: number, c: string, k: number) => <P d={cut([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], seed + k, 0.25, 40)} c={c} />;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {R(-8, -8, 4, 8, '#F29A4A', 1)}{R(4, -8, 4, 8, '#F29A4A', 2)}
    {R(-13, -30, 26, 24, '#FFFDF6', 3)}
    {R(-17, -28, 5, 14, '#E4E8EE', 4)}{R(12, -28, 5, 14, '#E4E8EE', 5)}
    {R(-8, -44, 16, 15, '#FFFDF6', 6)}
    {R(-3, -36, 6, 4, '#F29A4A', 7)}{R(-1.5, -32, 3, 5, '#D9443B', 8)}
    <rect x={-6} y={-40} width={3} height={3} fill="#231915" /><rect x={3} y={-40} width={3} height={3} fill="#231915" />
  </g>);
}
/** a blocky grass-and-dirt cube: base centre (x, y); about 48 tall at s=1 */
function GrassBlock({ x, y, s = 1, seed = 14550 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-26, -36], [0, -24], [0, 0], [-26, -12]], seed, 0.4)} c="#8A5A3A" sh />
    <P d={cut([[0, -24], [26, -36], [26, -12], [0, 0]], seed + 1, 0.4)} c="#6F4528" sh />
    <P d={cut([[-26, -36], [0, -24], [0, -17], [-26, -29]], seed + 2, 0.3)} c={C.green2} />
    <P d={cut([[0, -24], [26, -36], [26, -29], [0, -17]], seed + 3, 0.3)} c={C.leaf} />
    <P d={cut([[0, -48], [26, -36], [0, -24], [-26, -36]], seed + 4, 0.4)} c={C.grass} />
  </g>);
}
/** a table tennis table seen from the side: top-left of the far edge at (x, y), w wide, about 76 tall */
function PingTable({ x, y, w, seed = 14560 }: { x: number; y: number; w: number; seed?: number }) {
  const cx = x + w / 2;
  return (<g>
    <P d={rr(x + 14, y + 52, 8, 26, 2, seed)} c={C.grey} sh /><P d={rr(x + w - 22, y + 52, 8, 26, 2, seed + 1)} c={C.grey} sh />
    <P d={cut([[x + 16, y], [x + w - 16, y], [x + w, y + 26], [x, y + 26]], seed + 2, 0.5)} c={C.sea2} sh />
    <path d={`M${x + 22} ${y + 13}H${x + w - 22}M${cx} ${y + 2}V${y + 25}`} stroke="#FFFDF6" strokeWidth={1.4} opacity={0.85} />
    <P d={rr(x + 2, y + 26, w - 4, 26, 3, seed + 3)} c={C.sea3} sh />
    <P d={rr(cx - 1.6, y - 16, 3.2, 20, 1.2, seed + 4)} c="#FFFDF6" />
    <path d={`M${cx - 8} ${y - 12}h16M${cx - 8} ${y - 6}h16M${cx - 8} ${y}h16`} stroke="#FFFDF6" strokeWidth={0.8} opacity={0.7} />
  </g>);
}

/* ---------- v62 alien-nz-trip: New Zealand ---------- */
/** a sheep: fluffy white wool, dark face and legs; feet centre (x, y), about 50 wide and 40 tall at s=1; faces right (flip = left) */
function Sheep({ x, y, s = 1, flip = false, seed = 16000 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <P d={rr(-17, -12, 5, 12, 1.6, seed)} c="#4A4650" /><P d={rr(-7, -12, 5, 12, 1.6, seed + 1)} c="#5A5662" />
    <P d={rr(7, -12, 5, 12, 1.6, seed + 2)} c="#4A4650" /><P d={rr(16, -12, 5, 12, 1.6, seed + 3)} c="#5A5662" />
    <P d={blob(26, -27, 9, 10, seed + 4, 0.05)} c="#4A4650" sh />
    <P d={blob(19, -34, 5, 2.6, seed + 5)} c="#3A3640" />
    <circle cx={29} cy={-29} r={1.8} fill="#FFFDF6" /><circle cx={29.5} cy={-29} r={0.9} fill={C.dark} />
    <P d={blob(0, -26, 25, 17, seed + 6, 0.05)} c="#FFFDF6" sh />
    <P d={blob(-13, -30, 13, 11, seed + 7, 0.07)} c="#F6F1E6" />
    <P d={blob(10, -33, 13, 10, seed + 8, 0.07)} c="#FFFDF6" />
    <P d={blob(-2, -38, 14, 8, seed + 9, 0.07)} c="#F6F1E6" />
    <P d={blob(20, -37, 7, 5, seed + 10, 0.07)} c="#FFFDF6" />
  </g>);
}
/** a puppy sitting: tan fur, floppy ears, wagging tail; feet centre (x, y), about 40 tall at s=1; faces front (flip mirrors the tail) */
function Puppy({ x, y, s = 1, flip = false, seed = 16100 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <g className="pc-sway"><path d="M12 -6C22 -8 24 -18 22 -24" fill="none" stroke="#B8793F" strokeWidth={5} strokeLinecap="round" /></g>
    <P d={blob(0, -14, 14, 15, seed, 0.05)} c="#D9A066" sh />
    <P d={blob(0, -10, 8, 10, seed + 1, 0.06)} c="#F4E4C9" />
    <P d={blob(-6, -2, 5, 3, seed + 2)} c="#F4E4C9" /><P d={blob(6, -2, 5, 3, seed + 3)} c="#F4E4C9" />
    <P d={blob(-12, -35, 5, 9, seed + 4, 0.06)} c="#9C6535" /><P d={blob(12, -35, 5, 9, seed + 5, 0.06)} c="#9C6535" />
    <P d={blob(0, -34, 13, 12, seed + 6, 0.04)} c="#D9A066" sh />
    <P d={blob(0, -30, 7, 5, seed + 7, 0.05)} c="#F4E4C9" />
    <g className="pc-blink"><circle cx={-5} cy={-37} r={2} fill="#231915" /><circle cx={5} cy={-37} r={2} fill="#231915" /></g>
    <P d={blob(0, -33, 2.8, 2.1, seed + 8)} c="#2B2320" />
    <P d={blob(0, -24.5, 2.6, 3.2, seed + 9)} c="#E8737A" />
  </g>);
}
/** a kiwi bird: round brown fluffy body, long thin beak; feet centre (x, y), about 44 tall at s=1; faces right (flip = left) */
function Kiwi({ x, y, s = 1, flip = false, seed = 16200 }: { x: number; y: number; s?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {L('M-5 -8V-1M-8 0h8M7 -8V-1M4 0h8', '#C98B55', 2.2)}
    <P d={blob(0, -22, 23, 19, seed, 0.05)} c="#8B6B4A" sh />
    <P d={blob(-4, -19, 14, 11, seed + 1, 0.07)} c="#A5845E" />
    {L('M-16 -26l5 3M-8 -33l3 4M2 -35l1 5M-14 -16l6 1M-2 -12l4 2', '#6B5038', 1.6)}
    <P d={blob(20, -30, 9, 8, seed + 2, 0.05)} c="#8B6B4A" sh />
    <circle cx={23} cy={-32} r={1.9} fill="#FFFDF6" /><circle cx={23.5} cy={-32} r={1} fill={C.dark} />
    {L('M27 -29L54 -22', '#E8C27A', 3.2)}
  </g>);
}
/** New Zealand hills: sky, snowy mountains, two green hills (returns layers; spread it) */
function nzBg(w: number, seed: number, sky = '#CDEBF8'): Layer[] {
  const m = w * 0.56;
  return [
    { z: -1, node: <><rect x={-40} y={-40} width={w + 80} height={380} fill={sky} /><Cloud x={w * 0.2} y={62} s={0.7} seed={seed} cls="pc-drift" /><Cloud x={w * 0.84} y={50} s={0.55} seed={seed + 1} cls="pc-drift2" /></> },
    { z: -0.8, node: <>
      <P d={cut([[-10, 226], [w * 0.14, 170], [w * 0.36, 226]], seed + 2, 0.8)} c="#A5B8D6" />
      <P d={cut([[w * 0.38, 226], [m, 140], [w * 0.76, 226]], seed + 3, 0.8)} c="#8FA6C9" />
      <P d={cut([[m - 18, 166], [m, 140], [m + 18, 166], [m + 8, 161], [m, 170], [m - 8, 160]], seed + 4, 0.3)} c="#FFFFFF" />
      <P d={band(-40, w + 40, 216, 6, 2, 340, seed + 5)} c="#A9D98C" /></> },
    { z: -0.55, node: <P d={band(-40, w + 40, 242, 5, 2.5, 340, seed + 6)} c={C.grass} /> },
  ];
}

/* ---------- props for alien-hawaii-trip (v63: G7 U5 My Brother in Hawaii) ---------- */
/** a paper dolphin, jumping: body centre (x, y), about 84 wide at s=1; faces right (flip = left); rot tilts it along its jump */
function Dolphin({ x, y, s = 1, rot = 0, flip = false, seed = 17100 }: { x: number; y: number; s?: number; rot?: number; flip?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${flip ? -rot : rot}) scale(${flip ? -s : s} ${s})`}><g className="pc-bob">
    <P d={cut([[-28, -1], [-45, -13], [-40, 0], [-45, 13]], seed, 0.3)} c="#6F8FB0" sh />
    <P d={blob(-6, 0, 29, 10.5, seed + 1, 0.05)} c="#7F9BB8" sh />
    <P d={blob(-2, 4.5, 21, 5, seed + 2, 0.05)} c="#E6EEF5" />
    <P d={cut([[-10, -8], [3, -8], [-7, -23]], seed + 3, 0.3)} c="#6F8FB0" />
    <P d={blob(27, 1.5, 9, 4.2, seed + 4, 0.05)} c="#7F9BB8" />
    <P d={cut([[4, 7], [-6, 7], [-12, 18]], seed + 5, 0.3)} c="#6F8FB0" />
    <circle cx={16} cy={-3} r={2} fill="#231915" /><circle cx={16.6} cy={-3.4} r={0.7} fill="#fff" />
    {L('M22 4Q27 6 32 3', '#4E6E8E', 1.2)}
  </g></g>);
}
/** a surfboard seen from the side, centre (x, y), about 72 long at s=1 */
function SurfBoard({ x, y, s = 1, rot = 0, c = C.orange, seed = 17110 }: { x: number; y: number; s?: number; rot?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={blob(0, 0, 36, 5.5, seed, 0.04)} c={c} sh />
    <path d="M-26 0H26" stroke="#FFFDF6" strokeWidth={2.2} strokeLinecap="round" />
  </g>);
}
/** one fried egg seen from the side-top: white blob with a yolk; centre (x, y), about 32 wide at s=1 */
function FriedEgg({ x, y, s = 1, seed = 17115 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, 0, 16, 5, seed, 0.08)} c="#FFFDF6" sh /><ellipse cx={2} cy={-1} rx={4.6} ry={2.8} fill="#F6B93B" />
  </g>);
}
/** a patty (bun, lettuce, meat) with `eggs` fried eggs piled on top; base centre (x, y); 10 eggs are about 92 tall at s=1 */
function EggBurger({ x, y, s = 1, eggs = 1, seed = 17120 }: { x: number; y: number; s?: number; eggs?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-22, -10, 44, 10, 5, seed)} c="#E3B066" sh />
    <P d={rr(-24, -18, 48, 8, 3, seed + 1, 0.5)} c="#7A4A2E" sh />
    <P d={rr(-25, -21, 50, 4, 2, seed + 2, 0.5)} c="#7DB868" />
    {Array.from({ length: eggs }, (_, i) => <g key={i}>
      <P d={blob((i % 2 ? 1 : -1) * 1.5, -24 - i * 7, 17 + (i % 3) * 1.6, 5.2, seed + 3 + i, 0.16)} c="#FFFDF6" sh /><ellipse cx={(i % 3 - 1) * 5} cy={-25 - i * 7} rx={5} ry={3.4} fill="#F6B93B" /><ellipse cx={(i % 3 - 1) * 5 - 1.4} cy={-26.2 - i * 7} rx={1.5} ry={0.9} fill="#FFE9A8" />
    </g>)}
  </g>);
}
/** a small cafe front on the ground: red/white awning, sign "CAFE", window and door; base centre (x, y), w wide, about 140 tall */
function CafeFront({ x, y, w = 110, seed = 17130 }: { x: number; y: number; w?: number; seed?: number }) {
  const n = 6, sw = (w + 8) / n;
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2, -108, w, 108, 3, seed)} c="#F6E3C0" sh />
    <P d={rr(-w / 2 + 8, -78, 40, 42, 3, seed + 1)} c="#CDEBF8" /><path d={`M${-w / 2 + 28} -78V-36M${-w / 2 + 8} -57H${-w / 2 + 48}`} stroke="#fff" strokeWidth={2} />
    <P d={rr(w / 2 - 40, -80, 30, 80, 3, seed + 2)} c={C.wood} sh /><circle cx={w / 2 - 15} cy={-40} r={2.2} fill={C.yellow} />
    {Array.from({ length: n }, (_, i) => <P key={i} d={rr(-w / 2 - 4 + i * sw, -112, sw, 24, 3, seed + 3 + i, 0.3)} c={i % 2 ? '#FFFDF6' : C.red} sh />)}
    <P d={rr(-30, -142, 60, 26, 5, seed + 12)} c={C.wood2} sh /><Txt x={0} y={-123} s={16} t="CAFE" c="#fff" />
  </g>);
}
/** what a blog page looks like on a Laptop screen (children of Laptop; screen is about x −37..37, y −29..7) */
function BlogPage({ seed = 17140 }: { seed?: number }) {
  return (<g>
    <rect x={-37} y={-29} width={74} height={9} fill={C.blue} /><Txt x={0} y={-21.5} s={7} t="BLOG" c="#fff" />
    <P d={rr(-33, -17, 28, 20, 2, seed)} c={C.sea} /><P d={blob(-19, -4, 12, 4, seed + 1)} c="#EAF6FF" />
    <path d="M-1 -14H32M-1 -9H32M-1 -4H26M-1 1H30" stroke="#9AA3B5" strokeWidth={2} strokeLinecap="round" />
  </g>);
}
/** a red tour-guide cap for an alien's `hat` */
function TourCap({ seed = 17150 }: { seed?: number }) {
  return <g><P d={blob(0, -15, 19.5, 10.5, seed)} c={C.red} sh /><P d={rr(-17, -13, 34, 6, 2, seed + 1)} c="#B23129" /><P d={rr(-9, -10, 18, 4, 2, seed + 2)} c="#8F2620" /><P d={blob(0, -20, 5.6, 4.6, seed + 3)} c={C.yellow} /></g>;
}
/** Hawaii beach: sky, a green volcano hill, two bands of sea, a foam line and sand (returns layers; spread it, then add a z −0.45 layer for palms and props). Characters stand on the sand (feet y 296–306). */
function hawaiiBg(w: number, seed: number, sky = '#CDEBF8'): Layer[] {
  return [
    { z: -1, node: <><rect x={-40} y={-40} width={w + 80} height={380} fill={sky} /><Cloud x={w * 0.2} y={60} s={0.7} seed={seed} cls="pc-drift" /><Cloud x={w * 0.84} y={50} s={0.55} seed={seed + 1} cls="pc-drift2" /></> },
    { z: -0.8, node: <>
      <P d={cut([[w * 0.5, 200], [w * 0.64, 150], [w * 0.72, 146], [w * 0.92, 200]], seed + 2, 0.8)} c="#7FA58A" />
      <P d={band(-40, w + 40, 196, 3, 3, 340, seed + 3)} c={C.sea} />
      <P d={band(-40, w + 40, 214, 3, 2.5, 340, seed + 4, 1)} c={C.sea2} /></> },
    { z: -0.55, node: <>
      <P d={band(-40, w + 40, 236, 4, 2, 340, seed + 5)} c="#EAF6FF" />
      <P d={band(-40, w + 40, 246, 4, 2, 340, seed + 6, 1)} c={C.sand} /></> },
  ];
}

/* ---------- props for comic 38 (v64): a rakugo show from the U.K. (G7 U6) ---------- */
/** a zabuton (flat floor cushion); base centre (x, y); about 64 wide, 17 tall at s=1 */
function Zabuton({ x, y, s = 1, c = '#8A4FA0', seed = 18000 }: { x: number; y: number; s?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-32, -17, 64, 17, 7, seed, 0.6)} c={c} sh />
    <P d={rr(-28, -19, 56, 9, 5, seed + 1, 0.5)} c="#A96BBE" />
    <path d="M-20 -12h40" stroke="#E9D5F2" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.8} />
    <circle cx={-30} cy={-3} r={2.4} fill={C.yellow} /><circle cx={30} cy={-3} r={2.4} fill={C.yellow} />
  </g>);
}
/** a folding fan (sensu), open; pivot at the bottom (x, y); about 44 tall at s=1 */
function SensuFan({ x, y, s = 1, rot = 0, seed = 18010 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  const R = 44, a = (d: number): [number, number] => [Math.sin(d * Math.PI / 180) * R, -Math.cos(d * Math.PI / 180) * R];
  const [x1, y1] = a(-62), [x2, y2] = a(62);
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={`M0 0L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z`} c="#FFF3D6" sh />
    {[-48, -32, -16, 0, 16, 32, 48].map((d, i) => { const [ex, ey] = a(d); return <path key={i} d={`M0 0L${ex * 0.97} ${ey * 0.97}`} stroke="#C9A36B" strokeWidth={1} />; })}
    <circle cx={0} cy={-27} r={9} fill={C.red} />
    <P d={rr(-2.6, -3, 5.2, 12, 2, seed)} c={C.wood2} />
  </g>);
}
/** a tenugui (thin towel), folded; centre (x, y); 52 wide at s=1 */
function Tenugui({ x, y, s = 1, rot = 0, seed = 18020 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-26, -14, 52, 28, 3, seed, 0.5)} c={C.blue} sh />
    <path d="M-21 -6q5 -5 10 0t10 0t10 0t10 0M-21 5q5 -5 10 0t10 0t10 0t10 0" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" opacity={0.9} />
    <path d="M-26 0H26" stroke="#2E5A94" strokeWidth={1} opacity={0.5} />
  </g>);
}
/** a show ticket; centre (x, y); 60 wide at s=1 */
function Ticket({ x, y, s = 1, rot = 0, seed = 18030 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-30, -15, 60, 30, 3, seed, 0.5)} c="#FFE27A" sh />
    <path d="M-14 -13V13" stroke="#C9A33A" strokeWidth={1.2} strokeDasharray="2 2.5" />
    <Txt x={9} y={4} s={11} c={C.red2} t="SHOW" />
    <circle cx={-22} cy={0} r={4.5} fill={C.red} opacity={0.85} />
  </g>);
}
/** a yose (rakugo hall) stage: red wall, gold folding screen, raised wooden stage, tatami floor in front */
function yoseBg(w: number, h: number, seed: number) {
  const n = Math.max(2, Math.floor((w - 40) / 84)), x0 = (w - n * 84) / 2;
  const sc = [];
  for (let i = 0; i < n; i++) {
    const px = x0 + i * 84;
    sc.push(<g key={i}>
      <P d={rr(px + 1, 28, 82, 184, 2, seed + 10 + i, 0.5)} c={i % 2 ? '#E9C873' : '#F0D285'} sh />
      <path d={`M${px + 10} 196q16 -22 32 -6t30 -10`} fill="none" stroke="#B88A3C" strokeWidth={2} strokeLinecap="round" />
      <path d={`M${px + 14} 66q10 -10 20 0M${px + 44} 90q10 -10 20 0`} fill="none" stroke="#B88A3C" strokeWidth={1.6} strokeLinecap="round" />
    </g>);
  }
  sc.push(<circle key="sun" cx={x0 + Math.floor(n / 2) * 84 + 2} cy={74} r={17} fill={C.red} opacity={0.9} />);
  return <>{room(w, h, '#B5493E', seed)}{sc}
    <P d={rr(-40, 226, w + 80, 38, 0, seed + 50)} c="#C98B55" sh /><P d={rr(-40, 262, w + 80, 24, 0, seed + 51)} c="#8F5A2E" />
    <P d={rr(-40, 284, w + 80, 40, 0, seed + 52)} c="#C9C581" />
    <path d={`M-40 296H${w + 40}M${Math.round(w * 0.3)} 284V330M${Math.round(w * 0.7)} 284V330`} stroke="#A9A462" strokeWidth={1.6} /></>;
}

/* ---------- props for alien-think-globally (v65: G7 U8) ---------- */
/** a round village hut with a roof (base centre; ~44 tall at s=1) */
function Hut({ x, y, s = 1, seed = 19000 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-18, -26, 36, 26, 2, seed)} c="#D9A66B" sh /><P d={cut([[-25, -24], [0, -46], [25, -24]], seed + 1, 0.5)} c="#B88A4A" sh /><P d={rr(-5, -16, 10, 16, 2, seed + 2)} c="#6B4A2E" />
  </g>);
}
/** a village well: stone ring, two posts, red roof, rope and bucket (base centre; ~62 tall at s=1) */
function Well({ x, y, s = 1, seed = 19010 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-17, -48, 4, 28, 1, seed)} c={C.wood2} /><P d={rr(13, -48, 4, 28, 1, seed + 1)} c={C.wood2} />
    <P d={cut([[-26, -46], [0, -64], [26, -46]], seed + 2, 0.5)} c={C.red} sh />
    <path d="M0 -50v14" stroke="#6B4A2E" strokeWidth={1.6} /><P d={rr(-5, -38, 10, 9, 2, seed + 3)} c={C.blue} />
    <P d={rr(-20, -24, 40, 24, 4, seed + 4)} c="#B9B2A5" sh /><P d={blob(0, -24, 18, 4, seed + 5)} c="#4F8FBF" />
  </g>);
}
/** a photo of a village (a Poster): huts, a far river, three children; done = the well is built */
function VillagePhoto({ x, y, w = 96, h = 72, done = false, seed = 19020 }: { x: number; y: number; w?: number; h?: number; done?: boolean; seed?: number }) {
  const l = -w / 2 + 4, t = -h / 2 + 4, iw = w - 8, ih = h - 8, gy = h * 0.06;
  const kid = (kx: number, ky: number, c: string, i: number) => <g key={i}><circle cx={kx} cy={ky - 9} r={3.2} fill={C.skinL} /><rect x={kx - 3.2} y={ky - 6} width={6.4} height={9} rx={2} fill={c} /></g>;
  return (<Poster x={x} y={y} w={w} h={h} c="#FFFDF6" seed={seed}>
    <rect x={l} y={t} width={iw} height={ih} rx={2} fill="#CDEBF8" />
    <circle cx={l + iw - 12} cy={t + 11} r={6} fill={C.yellow} />
    <rect x={l} y={gy} width={iw} height={t + ih - gy} fill="#D9B77E" />
    {!done && <P d={blob(l + 12, t + 10 + ih * 0.3, 11, 3, seed + 1)} c={C.sea} />}
    <Hut x={l + iw * 0.28} y={gy + 8} s={0.5} seed={seed + 2} /><Hut x={l + iw * 0.76} y={gy + 6} s={0.42} seed={seed + 3} />
    {done && <Well x={l + iw * 0.5} y={gy + 24} s={0.4} seed={seed + 4} />}
    {[kid(l + iw * 0.2, gy + 28, C.red, 0), kid(l + iw * 0.35, gy + 30, C.yellow, 1), kid(l + iw * 0.72, gy + 29, C.green2, 2)]}
  </Poster>);
}
/** a cup with a straw: paper = striped red, plastic = clear (base centre; ~44 tall at s=1) */
function DrinkCup({ x, y, s = 1, paper = true, seed = 19040 }: { x: number; y: number; s?: number; paper?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M3 -22L9 -44" stroke={paper ? C.red : '#CFEAF7'} strokeWidth={3.4} strokeLinecap="round" />{paper && <path d="M4.2 -26L5.4 -30M6 -32L7.2 -36M7.8 -38L8.6 -41" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />}
    <P d={cut([[-10, -22], [10, -22], [8, 0], [-8, 0]], seed, 0.5)} c="#FFF3C9" sh /><P d={rr(-9, -14, 18, 6, 1, seed + 1)} c={C.orange} />
  </g>);
}
/** a heap of plastic waste: bottles and bags (base centre; ~46 tall at s=1) */
function WastePile({ x, y, s = 1, seed = 19050 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <PlasticBag x={-22} y={0} s={1.1} rot={-8} seed={seed} /><Bottle x={-8} y={2} s={1} rot={-70} seed={seed + 3} /><Bottle x={10} y={0} s={1} rot={12} seed={seed + 6} />
    <PlasticBag x={28} y={2} s={0.95} rot={10} seed={seed + 9} /><Bottle x={2} y={-18} s={0.9} rot={50} seed={seed + 12} /><Bottle x={-14} y={-14} s={0.9} rot={-25} seed={seed + 15} />
  </g>);
}

/* ---------- props for alien-winter-vacation (v66: G7 U9 Winter Vacation) ---------- */
/** a snowboard seen from the side, centre (x, y), about 80 long at s=1; rot tilts it (90 = standing up in the snow) */
function SnowBoard({ x, y, s = 1, rot = 0, c = C.orange, seed = 20010 }: { x: number; y: number; s?: number; rot?: number; c?: string; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={blob(0, 0, 40, 6.5, seed, 0.04)} c={c} sh />
    <path d="M-30 0H30" stroke="#FFFDF6" strokeWidth={2.4} strokeLinecap="round" />
    <P d={rr(-14, -5, 9, 6, 2, seed + 1)} c={C.navy} /><P d={rr(6, -5, 9, 6, 2, seed + 2)} c={C.navy} />
  </g>);
}
/** one round rice cake (mochi), base centre (x, y), about 30 wide at s=1 */
function RiceCake({ x, y, s = 1, seed = 20020 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -7, 15, 8.5, seed, 0.05)} c="#F4EEDF" sh />
    <P d={blob(-2, -10, 11, 5, seed + 1, 0.05)} c="#FFFFFF" />
  </g>);
}
/** a pile of rice cakes on a plate (15 cakes in a pyramid), base centre (x, y), about 110 wide, 85 tall at s=1 */
function MochiPile({ x, y, s = 1, seed = 20030 }: { x: number; y: number; s?: number; seed?: number }) {
  const rows = [5, 4, 3, 2, 1]; let k = 0;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={blob(0, -3, 62, 6, seed, 0.03)} c="#FFFDF6" sh />
    {rows.map((n, r) => Array.from({ length: n }, (_, i) => { k++; return <RiceCake key={`${r}-${i}`} x={(i - (n - 1) / 2) * 22} y={-4 - r * 13} s={0.78} seed={seed + 5 + k} />; }))}
  </g>);
}
/** kagami mochi (New Year rice cakes: big one, small one, an orange on top) on a stand; base centre (x, y), about 66 tall at s=1 */
function Kagami({ x, y, s = 1, seed = 20040 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-26, -7, 52, 7, 2, seed)} c={C.wood2} sh />
    <P d={blob(0, -20, 22, 13, seed + 1, 0.04)} c="#F4EEDF" sh />
    <P d={blob(0, -39, 15, 9, seed + 2, 0.04)} c="#FFFFFF" sh />
    <P d={blob(0, -53, 9.5, 8.5, seed + 3, 0.04)} c={C.orange} sh />
    <P d={cut([[1, -60], [11, -66], [9, -58]], seed + 4, 0.2)} c={C.green2} />
  </g>);
}
/** a fortune slip (omikuji): a long paper strip with 大吉 in red; centre (x, y), about 22 wide, 74 tall at s=1 */
function FortuneSlip({ x, y, s = 1, rot = 0, seed = 20050 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-11, -37, 22, 74, 1.5, seed)} c="#FFFDF6" sh />
    <P d={rr(-11, -37, 22, 9, 1, seed + 1)} c={C.red} />
    <Txt x={0} y={-12} s={13} t="大" c={C.red} /><Txt x={0} y={4} s={13} t="吉" c={C.red} />
    {L('M-5 16H5M-5 22H5M-5 28H3', '#C9BFA8', 1.2)}
  </g>);
}
/** an ema (wooden wish plate) with a red string; centre (x, y), about 56 wide, 60 tall at s=1 */
function Ema({ x, y, s = 1, rot = 0, seed = 20060 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={cut([[-28, -12], [0, -32], [28, -12], [28, 28], [-28, 28]], seed, 0.7)} c={C.wood3} sh />
    <P d={cut([[-23, -9], [0, -26], [23, -9], [23, 23], [-23, 23]], seed + 1, 0.5)} c="#F1CF9B" />
    <Txt x={0} y={9} s={13} t="WISH" c={C.red} />
    <Star x={0} y={-8} r={6} seed={seed + 2} />
    {L('M-7 -24Q0 -40 7 -24', C.red, 1.8)}
  </g>);
}
/** a wish stand: two posts and a cross bar with one ema hanging from it; base centre (x, y), about 80 wide, 114 tall at s=1 */
function EmaStand({ x, y, s = 1, seed = 20070 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-36, -112, 7, 112, 1.5, seed)} c={C.wood2} sh /><P d={rr(29, -112, 7, 112, 1.5, seed + 1)} c={C.wood2} sh />
    <P d={rr(-42, -118, 84, 8, 2, seed + 2)} c={C.wood} sh />
    {L('M-10 -110L-7 -84M10 -110L7 -84', C.red, 1.6)}
    <Ema x={0} y={-62} s={1.05} seed={seed + 3} />
  </g>);
}
/** a red torii gate; base centre (x, y), about 120 wide, 118 tall at s=1 */
function Torii({ x, y, s = 1, seed = 20080 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-40, -104, 10, 104, 1.5, seed)} c={C.red} sh /><P d={rr(30, -104, 10, 104, 1.5, seed + 1)} c={C.red} sh />
    <P d={rr(-44, 0, 18, 7, 2, seed + 2)} c={C.grey} /><P d={rr(26, 0, 18, 7, 2, seed + 3)} c={C.grey} />
    <P d={rr(-46, -86, 92, 8, 1.5, seed + 4)} c={C.red2} />
    <P d={cut([[-64, -120], [64, -120], [54, -104], [-54, -104]], seed + 5, 0.6)} c={C.dark} sh />
    <P d={cut([[-62, -124], [62, -124], [60, -118], [-60, -118]], seed + 6, 0.4)} c={C.red} />
  </g>);
}
/** a house with a snow cap on its roof (House + white cap); (x, y) = bottom left, like House */
function SnowHouse({ x, y, w, h, seed = 20090 }: { x: number; y: number; w: number; h: number; seed?: number }) {
  return (<g>
    <House x={x} y={y} w={w} h={h} seed={seed} />
    <P d={blob(x + w / 2, y - h - 7, w / 2 + 6, 7, seed + 8, 0.08)} c="#FFFFFF" sh />
  </g>);
}
/** winter hills: pale sky, snowy mountains, white ground with pines and snow flakes (returns layers; spread it) */
function snowBg(w: number, seed: number, sky = '#D3E6F4'): Layer[] {
  const r = rng(seed); const m = w * 0.6;
  const flakes = Array.from({ length: Math.round(w / 26) }, (_, i) => ({ x: r() * w, y: 20 + r() * 200, s: 0.6 + r() * 0.7 }));
  return [
    { z: -1, node: <><rect x={-40} y={-40} width={w + 80} height={380} fill={sky} /><Cloud x={w * 0.22} y={62} s={0.7} seed={seed} cls="pc-drift" />{flakes.map((q, i) => <Flake key={i} x={q.x} y={q.y} s={q.s} />)}</> },
    { z: -0.8, node: <>
      <P d={cut([[-10, 226], [w * 0.16, 168], [w * 0.4, 226]], seed + 2, 0.8)} c="#B3C3DE" />
      <P d={cut([[w * 0.38, 226], [m, 136], [w * 0.8, 226]], seed + 3, 0.8)} c="#9DB0D2" />
      <P d={cut([[m - 20, 166], [m, 136], [m + 20, 166], [m + 9, 160], [m, 170], [m - 9, 159]], seed + 4, 0.3)} c="#FFFFFF" />
      <P d={band(-40, w + 40, 214, 6, 2, 340, seed + 5)} c="#E6EFF8" /></> },
    { z: -0.55, node: <>
      {[0.1, 0.46, 0.9].map((fx, i) => <Pine key={i} x={w * fx} y={234 + i * 3} s={0.55 + i * 0.05} seed={seed + 20 + i * 4} />)}
      <P d={band(-40, w + 40, 242, 5, 2.5, 340, seed + 6)} c="#F8FBFE" /></> },
  ];
}

/* ---------- props for alien-memory-album (v67, G7 U10): Tent, Campfire, HotSpring, OnsenTowel, Album, ChorusPhoto ---------- */
/** a camping tent (base centre (x, y), about 104 wide and 64 tall at s=1); stage 'frame' = only the two poles and a heap of cloth on the ground (right side) */
function Tent({ x, y, s = 1, c = '#F29A4A', seed = 21000, stage = 'up' }: { x: number; y: number; s?: number; c?: string; seed?: number; stage?: 'up' | 'frame' }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {stage === 'up' ? <>
      <P d={cut([[-52, 0], [0, -64], [52, 0]], seed, 0.8)} c={c} sh />
      <P d={cut([[0, -64], [52, 0], [12, 0]], seed + 1, 0.6)} c="#D9783A" />
      <P d={cut([[-14, 0], [0, -38], [14, 0]], seed + 2, 0.5)} c="#3B2A20" />
      <P d={cut([[-14, 0], [0, -38], [-3, 0]], seed + 3, 0.4)} c={c} />
      <P d={rr(-1.5, -76, 3, 14, 1, seed + 4)} c={C.wood2} /><P d={cut([[1.5, -76], [13, -71], [1.5, -66]], seed + 5, 0.3)} c={C.red} />
    </> : <>
      <P d={blob(66, -6, 30, 9, seed + 6, 0.12, 12)} c={c} sh /><P d={blob(60, -11, 17, 6, seed + 7, 0.12, 10)} c="#D9783A" />
      {L('M-40 0L0 -60L40 0', C.wood2, 3.6)}{L('M-14 -34L14 -34', C.wood2, 3)}{L('M0 -60L0 -70', C.wood2, 3)}
    </>}
  </g>);
}
/** a campfire (base centre (x, y), about 50 tall at s=1); pot = a tripod with a pot of curry and steam (about 90 tall) */
function Campfire({ x, y, s = 1, seed = 21050, pot = false }: { x: number; y: number; s?: number; seed?: number; pot?: boolean }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="pc-glow"><circle cy={-18} r={50} fill="#FFD36B" opacity={0.2} /></g>
    {pot && <>{L('M-34 2L0 -84', C.wood2, 3.4)}{L('M34 2L0 -84', C.wood2, 3.4)}{L('M0 2L0 -84', C.wood3, 2.4)}</>}
    <g className="pc-sway">
      <P d={cut([[0, -52], [14, -26], [11, -6], [-11, -6], [-14, -26]], seed, 0.7)} c={C.orange} sh />
      <P d={cut([[0, -34], [7, -18], [5, -6], [-5, -6], [-7, -18]], seed + 1, 0.5)} c={C.yellow} />
    </g>
    {pot && <><Pot x={0} y={-38} s={0.8} seed={seed + 20} /><Steam x={0} y={-68} s={0.9} seed={seed + 21} /></>}
    <g transform="rotate(-12 0 -4)"><P d={rr(-30, -9, 60, 10, 4, seed + 2)} c={C.wood2} sh /></g>
    <g transform="rotate(12 0 -4)"><P d={rr(-30, -9, 60, 10, 4, seed + 3)} c={C.wood} sh /></g>
    <P d={blob(-34, 0, 7, 5, seed + 4)} c="#9A9187" /><P d={blob(34, 0, 7, 5, seed + 5)} c="#9A9187" />
  </g>);
}
/** a hot spring: part 'back' = the water and the rocks behind a bather, part 'front' = the water in front (hides the bather's lower body) and the front rocks. Water surface centre (x, y), w wide. */
function HotSpring({ x, y, w = 190, part = 'back', seed = 21100 }: { x: number; y: number; w?: number; part?: 'back' | 'front'; seed?: number }) {
  const a = w / 2, b = 17;
  if (part === 'back') return (<>
    {[-0.82, -0.52, -0.2, 0.15, 0.5, 0.8].map((k, i) => <Rock key={i} x={x + k * a} y={y - b * 0.7 - (i % 2) * 4} rx={17 + (i % 3) * 3} ry={11 + (i % 2) * 2} seed={seed + i * 3} />)}
    <P d={blob(x, y, a, b, seed + 30, 0.03, 18)} c="#9ADCEB" sh /><P d={blob(x - a * 0.35, y - 3, a * 0.3, 4, seed + 31)} c="#C9EEF6" />
  </>);
  const pts = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];
  return (<>
    <P d={`M${x - a} ${y}A${a} ${b} 0 0 0 ${x + a} ${y}V${y + 80}H${x - a}Z`} c="#86CFE3" />
    {pts.map((k, i) => <Rock key={i} x={x + k * a} y={y + b * Math.sqrt(1 - k * k) + 2} rx={15 + (i % 2) * 3} ry={10} seed={seed + 50 + i * 3} />)}
  </>);
}
/** a small white towel folded on an alien's head (for `hat`) */
function OnsenTowel({ seed = 21150 }: { seed?: number }) {
  return <g><P d={rr(-14, -27, 28, 11, 3, seed)} c="#FFFFFF" sh /><path d="M-9 -22H9" stroke="#D5DCE8" strokeWidth={1.4} /></g>;
}
/** a memory album (base centre (x, y)). closed = red cover with a label and a heart (about 64 wide, 46 tall at s=1); open = two pages with photos on the left and an empty page on the right (about 124 wide, 42 tall) */
function Album({ x, y, s = 1, open = false, seed = 21200 }: { x: number; y: number; s?: number; open?: boolean; seed?: number }) {
  const photo = (px: number, py: number, w: number, h: number, c: string, sd: number) => (<g key={sd}><P d={rr(px, py, w, h, 1, sd)} c="#FFFFFF" sh /><P d={rr(px + 2.5, py + 2.5, w - 5, h - 5, 1, sd + 1)} c={c} />{h > 18 && <P d={cut([[px + w * 0.3, py + h - 2.5], [px + w * 0.5, py + h * 0.4], [px + w * 0.7, py + h - 2.5]], sd + 2, 0.3)} c="#F29A4A" />}</g>);
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {open ? <>
      <P d={rr(-63, -44, 62, 44, 3, seed)} c="#FFFDF6" sh /><P d={rr(1, -44, 62, 44, 3, seed + 1)} c="#FFFDF6" />
      <path d="M0 -44V0" stroke="#D8CBB0" strokeWidth={1.4} />
      {photo(-57, -39, 26, 18, '#BFE3F5', seed + 10)}{photo(-28, -39, 24, 18, '#CFE9C0', seed + 12)}{photo(-57, -18, 24, 15, '#F7C9C4', seed + 14)}{photo(-30, -18, 26, 15, '#F6E3A0', seed + 16)}
      <rect x={9} y={-35} width={46} height={28} rx={3} fill="none" stroke="#C9BFA6" strokeWidth={1.6} strokeDasharray="4 3" /><Txt x={32} y={-14} s={18} t="?" c="#B7AC92" />
    </> : <>
      <P d={rr(-32, -46, 64, 46, 3, seed + 20)} c={C.red} sh /><P d={rr(-32, -46, 9, 46, 2, seed + 21)} c={C.red2} />
      <P d={rr(-17, -37, 43, 20, 2, seed + 22)} c={C.cream} /><Txt x={4.5} y={-24} s={6.6} t="MEMORIES" c={C.navy} />
      <path d="M4 -4C-3 -9 -4 -14 0 -14C2 -14 4 -12 4 -11C4 -12 6 -14 8 -14C12 -14 11 -9 4 -4Z" fill={C.pink2} />
    </>}
  </g>);
}
/** a photo of a chorus on a stage (a Poster; children are drawn around (0,0), the photo is about 92 x 70) */
function ChorusPhoto({ x, y, w = 92, h = 70, seed = 21300 }: { x: number; y: number; w?: number; h?: number; seed?: number }) {
  const cols = [C.navy, C.yellow, C.green, C.pink2, C.blue];
  return (<Poster x={x} y={y} w={w} h={h} seed={seed}>
    <P d={rr(-w / 2 + 5, -h / 2 + 11, w - 10, h - 20, 2, seed + 1)} c="#F8D9A8" /><P d={rr(-w / 2 + 5, h / 2 - 22, w - 10, 12, 1, seed + 2)} c={C.wood3} />
    {cols.map((c, i) => { const px = -30 + i * 15; return (<g key={i}><P d={rr(px - 5, 0, 10, 20, 3, seed + 10 + i)} c={c} /><P d={blob(px, -7, 6, 6.4, seed + 20 + i, 0.05, 10)} c={C.skinM} /><ellipse cx={px} cy={-5} rx={1.8} ry={2.2} fill="#6B2E26" /></g>); })}
    <Note x={-36} y={-18} s={0.55} c={C.blue} cls="pc-pop" seed={seed + 40} /><Note x={34} y={-20} s={0.5} c={C.red} cls="pc-pop" seed={seed + 41} />
  </Poster>);
}

/* ---------- v68 alien-pop-culture props ---------- */
function AnimeBand({ seed = 22900 }: { seed?: number }) {
  return (<g>
    <P d={rr(-19, -9, 38, 7, 3, seed)} c={C.red} />
    <Star x={0} y={-5.5} r={5} seed={seed + 1} />
  </g>);
}
function PaperSword({ seed = 22910 }: { seed?: number }) {
  return (<g transform="translate(27 -50) rotate(18)">
    <P d={rr(-3.5, -50, 7, 48, 2, seed)} c="#E4E7EC" sh />
    <P d={rr(-10, -3, 20, 5, 2, seed + 1)} c={C.red} />
    <P d={rr(-2.5, 2, 5, 11, 2, seed + 2)} c={C.wood} />
  </g>);
}
function LongScroll({ x0, x1, y, seed = 22920 }: { x0: number; x1: number; y: number; seed?: number }) {
  const n = Math.floor((x1 - x0) / 70);
  return (<g>
    <P d={rr(x0, y - 15, x1 - x0, 15, 2, seed)} c="#F6EBCB" sh />
    {Array.from({ length: n }, (_, i) => { const cx = x0 + 40 + i * 70; return <g key={i}>
      <P d={blob(cx, y - 8, 9, 5, seed + 3 + i)} c="#9CC9E8" />
      <path d={`M${cx - 18} ${y - 4}q6 -8 12 0t12 0`} stroke={C.red2} strokeWidth={1.6} fill="none" />
    </g>; })}
    <P d={rr(x0 - 8, y - 20, 12, 25, 5, seed + 20)} c="#C9A06A" sh />
    <P d={rr(x1 - 4, y - 20, 12, 25, 5, seed + 21)} c="#C9A06A" sh />
  </g>);
}
function Drawings({ x, y, s = 1, seed = 22930 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-30, -8, 60, 8, 2, seed)} c="#F2F2EC" sh />
    <P d={rr(-28, -15, 56, 8, 2, seed + 1)} c="#FFFFFF" />
    <P d={rr(-31, -22, 60, 8, 2, seed + 2)} c="#F2F2EC" />
    <g transform="rotate(-6 0 -34)"><P d={rr(-26, -48, 52, 28, 2, seed + 3)} c="#FFFFFF" sh />
      <circle cx={0} cy={-34} r={9} fill="#FFE3B0" stroke={C.navy} strokeWidth={1.2} />
      <circle cx={-3} cy={-36} r={1.3} fill={C.navy} /><circle cx={3} cy={-36} r={1.3} fill={C.navy} />
      <path d="M-3 -31q3 3 6 0" stroke={C.red2} strokeWidth={1.2} fill="none" /></g>
  </g>);
}

/* ---------- v69 alien-fashion-show props ---------- */
/** a T-shirt / sweater for an alien's holdR (alien coordinates; body is x −16..16, y −66..−30). knit = zigzag wool + roll neck */
function AlienShirt({ c = C.red, c2 = '#FFFFFF', stripe = false, knit = false, seed = 23000 }: { c?: string; c2?: string; stripe?: boolean; knit?: boolean; seed?: number }) {
  return (<g>
    <P d={rr(-16.5, -66, 33, 35, 11, seed)} c={c} sh />
    {stripe && <P d={rr(-16, -54, 32, 6, 1, seed + 1)} c={c2} />}
    {knit && <path d="M-14 -54l4 -4l4 4l4 -4l4 4l4 -4l4 4l4 -4l4 4l4 -4M-14 -43l4 -4l4 4l4 -4l4 4l4 -4l4 4l4 -4l4 4l4 -4" stroke={c2} strokeWidth={2} fill="none" strokeLinejoin="round" />}
    <P d={rr(-9, -70, 18, 8, 4, seed + 2)} c={knit ? c : c2} />
  </g>);
}
/** Pip's recycled-bottle jacket (holdR of an alien) */
function BottleJacket({ seed = 23010 }: { seed?: number }) {
  return (<g>
    <P d={rr(-17, -67, 34, 38, 9, seed)} c="#3E8FB8" sh />
    <path d="M0 -64V-30" stroke="#FFFBF2" strokeWidth={1.6} />
    <P d={cut([[-1, -67], [-10, -71], [-15, -62], [-5, -58]], seed + 1, 0.3)} c="#2E6EA6" />
    <P d={cut([[1, -67], [10, -71], [15, -62], [5, -58]], seed + 2, 0.3)} c="#2E6EA6" />
    <g transform="translate(-9 -40) rotate(-8) scale(0.36)"><Bottle x={0} y={0} seed={seed + 3} /></g>
    <g transform="translate(9 -40) rotate(10) scale(0.36)"><Bottle x={0} y={0} seed={seed + 4} /></g>
    <circle cx={-9} cy={-31} r={1.8} fill={C.yellow} /><circle cx={9} cy={-31} r={1.8} fill={C.yellow} />
  </g>);
}
/** Zib's vegan-leather jacket (holdR of an alien) */
function LeatherJacket({ seed = 23020 }: { seed?: number }) {
  return (<g>
    <P d={rr(-17, -67, 34, 38, 9, seed)} c="#34343F" sh />
    <path d="M-10 -60q3 -4 8 -3M6 -48q4 -3 8 -1" stroke="#6A6A7C" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <path d="M0 -64V-30" stroke={C.yellow} strokeWidth={2} strokeDasharray="2 1.6" />
    <P d={cut([[-1, -67], [-11, -72], [-16, -61], [-5, -57]], seed + 1, 0.3)} c="#4A4A58" />
    <P d={cut([[1, -67], [11, -72], [16, -61], [5, -57]], seed + 2, 0.3)} c="#4A4A58" />
    <P d={rr(-14, -42, 9, 7, 1.5, seed + 3)} c="#4A4A58" /><P d={rr(5, -42, 9, 7, 1.5, seed + 4)} c="#4A4A58" />
  </g>);
}
/** a tower of hats for an alien's `hat` (origin = head centre; n = how many) */
function HatStack({ n = 10, seed = 23030 }: { n?: number; seed?: number }) {
  const cols = [C.red, C.blue, C.yellow, C.green, C.pink2, C.orange, C.navy, C.sky2];
  return (<g>{Array.from({ length: n }, (_, i) => { const y = -14 - i * 5.6; const ox = n > 1 ? (i % 2 ? 1.3 : -1.3) : 0; const c = cols[i % cols.length];
    return (<g key={i} transform={`translate(${ox} 0)`}>
      <P d={rr(-7.5, y - 1.5, 15, 3, 1.4, seed + i * 3)} c={c} sh />
      <P d={rr(-5, y - 7, 10, 6, 2, seed + i * 3 + 1)} c={c} />
      <P d={rr(-5, y - 3.6, 10, 1.6, 0, seed + i * 3 + 2)} c="#FFFFFF" op={0.8} />
    </g>); })}</g>);
}
/** a clothes rack with hanging jackets (floor line at (x, y), about 90 tall; w = width) */
function ClothesRack({ x, y, w = 120, seed = 23050 }: { x: number; y: number; w?: number; seed?: number }) {
  const cols = ['#E8857A', '#7FB6E0', '#34343F', '#6DBE7C', '#F6C84C', '#A884D8'];
  const n = Math.max(3, Math.floor(w / 26));
  return (<g transform={`translate(${x} ${y})`}>
    <P d={rr(-w / 2, -86, 5, 86, 2, seed + 1)} c="#B9C3D3" /><P d={rr(w / 2 - 5, -86, 5, 86, 2, seed + 2)} c="#B9C3D3" />
    <P d={rr(-w / 2 - 8, -4, 21, 5, 2, seed + 3)} c="#9AA3B5" /><P d={rr(w / 2 - 13, -4, 21, 5, 2, seed + 4)} c="#9AA3B5" />
    {Array.from({ length: n }, (_, i) => { const px = -w / 2 + 16 + i * ((w - 32) / (n - 1)); const c = cols[i % cols.length]; const len = i % 3 === 1 ? 40 : 32;
      return (<g key={i}>
        <path d={`M${px} -86v-5q3 -3 5 0`} stroke="#8A919D" strokeWidth={1.6} fill="none" />
        <P d={cut([[px - 11, -82], [px - 3, -85], [px + 3, -85], [px + 11, -82], [px + 12, -82 + len], [px - 12, -82 + len]], seed + 10 + i, 0.4)} c={c} sh />
        <path d={`M${px} -84V${-82 + len - 2}`} stroke="#FFFBF2" strokeWidth={1} opacity={0.7} />
      </g>); })}
    <P d={rr(-w / 2 - 3, -88, w + 6, 5, 2, seed)} c="#B9C3D3" sh />
  </g>);
}
/** a clothes label on a string: ECO / FAIR (centre (x, y), about 84 tall at s=1) */
function CareLabel({ x, y, s = 1, rot = 0, seed = 23070 }: { x: number; y: number; s?: number; rot?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -42Q-16 -62 -4 -76" stroke={C.red2} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <P d={cut([[-26, -38], [-18, -46], [18, -46], [26, -38], [26, 38], [-26, 38]], seed, 0.4)} c="#FFFDF6" sh />
    <circle cx={0} cy={-38} r={3.2} fill="#C9CFDA" />
    <Txt x={0} y={-12} s={16} t="ECO" c={C.green2} />
    <Txt x={0} y={8} s={16} t="FAIR" c={C.navy} />
    <Heart x={0} y={26} s={0.7} c={C.green} />
  </g>);
}
/** a low pink fashion-show stage (top at y; w wide) */
function Runway({ y = 270, w = 640, seed = 23080 }: { y?: number; w?: number; seed?: number }) {
  return (<g>
    <P d={rr(-20, y, w, 70, 3, seed)} c="#E9A9C0" />
    <P d={rr(-20, y, w, 6, 0, seed + 1)} c="#FFFBF2" op={0.9} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={10 + i * 68} cy={y + 20} r={2.4} fill="#FFFBF2" opacity={0.8} />)}
  </g>);
}

/* ---------- v70 alien-disaster-drill props ---------- */
/** a yellow safety helmet for an alien's `hat` (origin = head centre); for a Person use holdR={<g transform="translate(0 -95)"><SafetyHat s={0.8} /></g>} */
function SafetyHat({ s = 1, seed = 24000 }: { s?: number; seed?: number }) {
  return (<g transform={`scale(${s})`}>
    <P d={blob(0, -19, 16, 9, seed, 0.03)} c={C.yellow} sh />
    <P d={rr(-3, -28, 6, 12, 2, seed + 1)} c={C.orange} />
    <P d={rr(-19, -14, 38, 4, 2, seed + 2)} c={C.orange} />
  </g>);
}
/** a red fire extinguisher (base centre (x, y); about 56 tall at s=1) */
function Extinguisher({ x, y, s = 1, seed = 24010 }: { x: number; y: number; s?: number; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-9, -42, 18, 42, 6, seed)} c={C.red} sh />
    <P d={rr(-4, -50, 8, 10, 2, seed + 1)} c="#3A3A46" />
    <P d={rr(-9, -54, 17, 5, 2, seed + 2)} c="#3A3A46" />
    <path d="M4 -48Q18 -46 16 -30" stroke="#3A3A46" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <P d={rr(-6, -30, 12, 14, 2, seed + 3)} c="#FFFDF6" />
    <circle cx={0} cy={-38} r={2.6} fill={C.yellow} />
  </g>);
}
/** an emergency kit box (base centre (x, y); ~34 tall, 46 wide at s=1); empty = open lid, nothing inside, crumbs */
function EmergencyKit({ x, y, s = 1, empty = false, seed = 24020 }: { x: number; y: number; s?: number; empty?: boolean; seed?: number }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-23, -26, 46, 26, 4, seed)} c={empty ? '#C9473D' : C.red} sh />
    {empty ? <>
      <P d={rr(-19, -23, 38, 8, 2, seed + 1)} c="#6B2E26" />
      <g transform="translate(-23 -26) rotate(-52)"><P d={rr(0, -22, 46, 22, 4, seed + 2)} c={C.red} sh /><P d={rr(18, -17, 10, 12, 1, seed + 3)} c="#FFFDF6" /></g>
      {[[-12, 6], [-2, 3], [10, 5], [18, 8]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={1.6} fill="#E0B070" />)}
    </> : <>
      <P d={rr(-23, -34, 46, 10, 4, seed + 1)} c={C.red2} />
      <P d={rr(-5, -22, 10, 18, 1, seed + 2)} c="#FFFDF6" /><P d={rr(-10, -17, 20, 8, 1, seed + 3)} c="#FFFDF6" />
      <P d={rr(-9, -40, 18, 7, 3, seed + 4)} c="#3A3A46" />
    </>}
  </g>);
}
/** a photo of Blorp in a yellow safety hat (a Poster; children at 0,0) */
function BlorpPhoto({ x, y, w = 92, h = 72, seed = 24030 }: { x: number; y: number; w?: number; h?: number; seed?: number }) {
  return (<Poster x={x} y={y} w={w} h={h} seed={seed}>
    <P d={rr(-w / 2 + 8, -h / 2 + 12, w - 16, h - 20, 2, seed + 1)} c="#CDEBF8" />
    <path d="M-10 -8L-14 -26M10 -8L14 -26" stroke="#F29A7A" strokeWidth={3} fill="none" strokeLinecap="round" />
    <circle cx={-14} cy={-27} r={4.4} fill="#fff" stroke="#D97B5C" strokeWidth={1} /><circle cx={14} cy={-27} r={4.4} fill="#fff" stroke="#D97B5C" strokeWidth={1} />
    <circle cx={-14} cy={-27} r={1.8} fill="#231915" /><circle cx={14} cy={-27} r={1.8} fill="#231915" />
    <P d={blob(0, 4, 22, 18, seed + 2, 0.05)} c="#F29A7A" />
    <g transform="translate(0 -1) scale(0.7)"><P d={blob(0, -19, 16, 9, seed + 3, 0.03)} c={C.yellow} /><P d={rr(-19, -14, 38, 4, 2, seed + 4)} c={C.orange} /></g>
    <path d="M-6 8q6 5 12 0" stroke="#6B2E26" strokeWidth={1.8} fill="none" strokeLinecap="round" />
  </Poster>);
}

/* ---------- v71 alien-good-leader props ---------- */
/** Captain Zog's face: a teal alien with a navy captain cap (centre = face centre, about 44 wide at s=1) */
function CaptainFace({ s = 1, seed = 25000 }: { s?: number; seed?: number }) {
  return (<g transform={`scale(${s})`}>
    <P d={blob(0, 0, 22, 20, seed, 0.04)} c="#7EC8D9" sh />
    <circle cx={-8} cy={-1} r={5} fill="#fff" /><circle cx={8} cy={-1} r={5} fill="#fff" />
    <circle cx={-8} cy={-0.5} r={2.2} fill="#231915" /><circle cx={8} cy={-0.5} r={2.2} fill="#231915" />
    <path d="M-7 9q7 6 14 0" stroke="#6B2E26" strokeWidth={2} fill="none" strokeLinecap="round" />
    <P d={blob(0, -15, 19, 9, seed + 1, 0.03)} c={C.navy} sh />
    <P d={rr(-21, -10, 42, 5, 2, seed + 2)} c="#1B2850" />
    <Star x={0} y={-16} r={5} seed={seed + 3} />
  </g>);
}
/** a photo of Captain Zog (a Poster; w × h) */
function CaptainPhoto({ x, y, w = 92, h = 72, seed = 25010 }: { x: number; y: number; w?: number; h?: number; seed?: number }) {
  return (<Poster x={x} y={y} w={w} h={h} seed={seed}>
    <P d={rr(-w / 2 + 8, -h / 2 + 12, w - 16, h - 20, 2, seed + 1)} c="#CDEBF8" />
    <g transform="translate(0 6)"><CaptainFace s={1} seed={seed + 2} /></g>
  </Poster>);
}
/** a poster with a crowd of small aliens (the followers) */
function AlienCrowd({ x, y, w = 112, h = 70, seed = 25020 }: { x: number; y: number; w?: number; h?: number; seed?: number }) {
  const ks = ['zib', 'pip', 'blorp', 'pip', 'zib'] as const;
  return (<Poster x={x} y={y} w={w} h={h} seed={seed}>
    <P d={rr(-w / 2 + 6, -h / 2 + 12, w - 12, h - 18, 2, seed + 1)} c="#DDF1D8" />
    {ks.map((k, i) => <Alien key={i} x={-40 + i * 20} y={h / 2 - 8} h={34} kind={k} boil={false} armL={-20} armR={20} mouth="smile" seed={seed + 10 + i} />)}
  </Poster>);
}
/** a bag of snacks for an alien's holdR (alien coordinates) */
function SnackBag({ seed = 25030 }: { seed?: number }) {
  return (<g transform="translate(28 -42)">
    <P d={rr(-9, -18, 18, 24, 3, seed)} c={C.yellow} sh />
    <P d={cut([[-9, -18], [-6, -22], [-3, -18], [0, -22], [3, -18], [6, -22], [9, -18]], seed + 1, 0.3)} c={C.orange} />
    <Star x={0} y={-6} r={5} seed={seed + 2} />
  </g>);
}
/** a paper crown for an alien's `hat` (origin = head centre) */
function PaperCrown({ seed = 25040 }: { seed?: number }) {
  return (<g>
    <P d={cut([[-13, -14], [-13, -28], [-7, -21], [0, -31], [7, -21], [13, -28], [13, -14]], seed, 0.3)} c={C.yellow} sh />
    <circle cx={0} cy={-22} r={1.8} fill={C.red} />
  </g>);
}
/** a hand-written note with lines (a Poster) */
function NoteSheet({ x, y, w = 70, h = 84, rot = 0, seed = 25050 }: { x: number; y: number; w?: number; h?: number; rot?: number; seed?: number }) {
  return (<Poster x={x} y={y} w={w} h={h} rot={rot} seed={seed}>
    <Txt x={0} y={-h / 2 + 22} s={12} t="MY NOTE" c={C.red} />
    {[0, 1, 2, 3].map(i => <path key={i} d={`M${-w / 2 + 10} ${-6 + i * 11}h${w - 20 - (i === 3 ? 18 : 0)}`} stroke={C.navy} strokeWidth={1.6} opacity={0.6} strokeLinecap="round" />)}
  </Poster>);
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
  /* ===== Comic 5 · NH6 Unit 6 "The Great Animal Meeting" ===== */
  'animal-meeting': [
    /* 1 · night meeting; Tora's ROAR makes Momo jump */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#2A3A6B" />{starsBg(600, 300, 1200, 14)}<Moon x={520} y={72} r={30} seed={1201} /><P d={band(-40, 640, 196, 9, 2, 340, 1202)} c="#2F5B6B" /></> },
      { z: -0.7, node: <>{[30, 100, 170, 240, 360, 430, 500, 570].map((px, i) => <Pine key={i} x={px} y={240 + (i % 2) * 6} s={1.15 + (i % 3) * 0.12} c="#2A5E4B" c2="#34705A" seed={1210 + i * 4} cls={i % 2 ? 'pc-sway' : undefined} />)}</> },
      { z: -0.5, node: <><P d={band(-40, 640, 238, 4, 3, 340, 1203)} c="#3E7A52" /><Lantern x={36} y={290} s={1} seed={1204} /><Lantern x={566} y={292} s={1} seed={1205} />
        <Firefly x={150} y={150} /><Firefly x={260} y={110} cls="pc-twinkle2" /><Firefly x={410} y={190} /><Firefly x={540} y={140} cls="pc-twinkle2" /></> },
      peek(326, 262),
      { z: 0, node: <>
        <Animal x={78} y={292} h={150} kind="panda" armL={-20} armR={15} mouth="smile" seed={21} />
        <Animal x={190} y={294} h={176} kind="camel" scarf="#D9443B" armL={-24} armR={20} mouth="smile" seed={22} />
        <g className="pc-pop"><Animal x={330} y={284} h={140} kind="rabbit" look={-8} armL={150} armR={-150} mouth="o" seed={23} /></g>
        <Animal x={492} y={294} h={190} kind="tiger" flip armL={150} animL="pc-cheer" armR={-30} mouth="open" seed={24} />
        <Burst x={408} y={156} r={34} t="ROAR!" ts={13} seed={1206} />
      </> },
      { z: 0.9, node: <><Log x={-14} y={316} w={190} seed={1207} /><Log x={430} y={318} w={190} seed={1208} /><P d={blob(300, 322, 50, 22, 1209, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 2 · desert camel (left) and forest panda (right) */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#F9D9A0" />
        <path d={cut([[150, -40], [340, -40], [340, 340], [124, 340]], 1220, 1.6, 22)} fill="#BFE3A8" stroke={EDGE} strokeWidth={1.4} />
        <Sun x={58} y={66} r={22} seed={1221} /><Cloud x={242} y={58} s={0.7} seed={1222} cls="pc-drift" /></> },
      { z: -0.7, node: <><P d={band(-40, 128, 200, 6, 1.5, 340, 1223)} c={C.sand} /><Pine x={196} y={238} s={1.2} c="#4E9E60" c2="#6DBE7C" seed={1224} /><Pine x={266} y={246} s={1.4} c="#4E9E60" c2="#6DBE7C" seed={1225} /></> },
      { z: -0.45, node: <><Cactus x={34} y={250} s={1.15} seed={1226} /><P d={band(-40, 132, 254, 4, 2, 340, 1227)} c={C.tan} /></> },
      peek(194, 256),
      { z: 0, node: <>
        <Animal x={80} y={304} h={190} kind="camel" scarf="#D9443B" armL={-30} armR={-100} animR="pc-point" mouth="open" seed={25} />
        <Animal x={226} y={304} h={174} kind="panda" armL={20} armR={-20} mouth="smile" seed={26} />
      </> },
      { z: 0.9, node: <><P d={blob(22, 318, 62, 26, 1228, 0.1)} c={C.sand} sh /><P d={blob(298, 316, 46, 26, 1229, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 3 · forest loss: stumps everywhere */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#DFE8D2" /><Cloud x={220} y={60} s={0.7} seed={1230} cls="pc-drift2" /></> },
      { z: -0.7, node: <><P d={band(-40, 340, 190, 7, 2, 340, 1231)} c="#C3D1A6" /><Pine x={262} y={214} s={0.9} c="#7FA58E" c2="#97BAA5" seed={1232} /><Pine x={36} y={216} s={0.8} c="#7FA58E" c2="#97BAA5" seed={1233} /></> },
      { z: -0.45, node: <><P d={band(-40, 340, 246, 4, 2, 340, 1234)} c="#B7C79A" /><Stump x={150} y={252} s={1.1} seed={1235} /><Stump x={206} y={262} s={1.3} seed={1236} /><Stump x={262} y={252} s={1.05} seed={1237} /><Log x={96} y={274} w={90} seed={1238} /></> },
      peek(98, 286),
      { z: 0, node: <>
        <Animal x={86} y={304} h={190} kind="tiger" armL={14} armR={-105} animR="pc-point" mouth="sad" look={-5} seed={27} />
        <Animal x={226} y={306} h={160} kind="panda" flip armL={10} armR={-10} mouth="sad" seed={28} />
      </> },
      { z: 0.9, node: <><Stump x={30} y={322} s={1.6} seed={1239} /><Stump x={292} y={324} s={1.4} seed={1240} /><Plant x={168} y={324} s={0.55} seed={1241} /></> },
    ] },
    /* 4 · many tigers are endangered: Tora is sad, Momo asks why */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#4C4A7D" />{starsBg(300, 300, 1250, 9)}<Moon x={248} y={62} r={24} seed={1251} /></> },
      { z: -0.7, node: <><P d={band(-40, 340, 196, 8, 2, 340, 1252)} c="#3D5E6E" /><Pine x={30} y={226} s={1.2} c="#2A5E4B" c2="#34705A" seed={1253} /><Pine x={286} y={230} s={1.3} c="#2A5E4B" c2="#34705A" seed={1254} /></> },
      { z: -0.4, node: <><P d={band(-40, 340, 250, 4, 2, 340, 1255)} c="#3E7A52" /><EndSign x={170} y={270} s={1} seed={1256} /></> },
      peek(80, 286),
      { z: 0, node: <>
        <Animal x={70} y={306} h={186} kind="tiger" armL={14} armR={-14} mouth="sad" look={-6} seed={29} />
        <Animal x={236} y={306} h={122} kind="rabbit" flip armL={-45} armR={20} mouth="o" seed={30} />
      </> },
      { z: 0.9, node: <><P d={blob(150, 326, 70, 24, 1257, 0.1)} c={C.leaf} sh /><P d={blob(300, 320, 40, 22, 1258, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 5 · we can start from the 4Rs */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CDEBF8" /><Cloud x={80} y={52} s={0.6} seed={1260} cls="pc-drift" /><Cloud x={240} y={72} s={0.5} seed={1261} cls="pc-drift2" /></> },
      { z: -0.7, node: <><P d={band(-40, 340, 200, 7, 2, 340, 1262)} c="#B8DDA0" /><Pine x={286} y={226} s={1.1} c="#4E9E60" c2="#6DBE7C" seed={1263} /></> },
      { z: -0.4, node: <><P d={band(-40, 340, 250, 4, 2, 340, 1264)} c={C.grass} /><Board4R x={146} y={284} s={0.86} seed={1265} /></> },
      peek(50, 286),
      { z: 0, node: <>
        <Animal x={56} y={304} h={186} kind="camel" scarf="#D9443B" armL={-24} armR={-100} animR="pc-point" mouth="open" seed={31} />
        <Animal x={232} y={306} h={152} kind="panda" armL={14} armR={-45} mouth="open" seed={32} holdR={<NoSign x={36} y={-48} s={0.9} seed={1266} />} />
      </> },
      { z: 0.9, node: <><PlasticBag x={248} y={326} s={1.1} rot={-8} seed={1267} /><Bottle x={22} y={330} s={1} rot={72} seed={1268} /><P d={blob(150, 330, 60, 20, 1269, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 6 · next morning: clean forest, Tora reuses a bottle as a hat */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#FDE6B8" /><Sun x={534} y={74} r={30} seed={1270} /><Cloud x={420} y={60} s={0.8} seed={1271} cls="pc-drift" /><Cloud x={110} y={118} s={0.6} seed={1272} cls="pc-drift2" /></> },
      { z: -0.75, node: <><P d={band(-40, 640, 194, 9, 2, 340, 1273)} c="#B8DDA0" />{[40, 120, 220, 410, 520, 580].map((px, i) => <Pine key={i} x={px} y={236} s={1.1 + (i % 3) * 0.14} c="#4E9E60" c2="#6DBE7C" seed={1274 + i * 4} cls={i % 2 ? 'pc-sway' : undefined} />)}</> },
      { z: -0.5, node: <><P d={band(-40, 640, 240, 4, 3, 340, 1280)} c={C.grass} />{[60, 150, 280, 390, 560].map((fx, i) => <Flower key={i} x={fx} y={262 + (i % 2) * 8} s={1.1} c={[C.pink2, C.yellow, C.sky2, C.pink2, C.orange][i]} seed={1281 + i} />)}</> },
      peek(206, 256),
      { z: 0, node: <>
        <Animal x={70} y={294} h={148} kind="panda" armL={-30} armR={14} mouth="smile" seed={33} holdL={<EcoBag x={4} y={-34} s={1} seed={1286} />} />
        <Animal x={190} y={296} h={172} kind="camel" scarf="#D9443B" armL={-40} armR={20} mouth="smile" seed={34} holdL={<TrashBag x={2} y={-30} s={1.1} seed={1287} />} />
        <Animal x={330} y={296} h={186} kind="tiger" armL={165} animL="pc-wave" armR={-20} mouth="open" seed={35} hat={<Bottle x={0} y={-14} s={0.62} seed={1288} />} />
        <Animal x={462} y={292} h={128} kind="rabbit" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={36} />
      </> },
      { z: 0.5, node: <Bin x={548} y={306} s={1.25} seed={1289} /> },
      { z: 0.3, node: <><Butterfly x={220} y={150} s={1.1} seed={1290} /><Butterfly x={402} y={118} s={0.9} c={C.sky2} cls="pc-flap2" seed={1291} /></> },
      { z: 0.9, node: <><P d={blob(20, 324, 60, 24, 1292, 0.1)} c={C.leaf} sh /><P d={blob(600, 322, 50, 24, 1293, 0.1)} c={C.green2} sh /></> },
    ] },
  ],

  /* ===== Comic 6 · NH6 Unit 7 "Kiki's Best Memory" ===== */
  'kiki-memory': [
    /* 1 · field trip morning: the bus, Mr. Fox with a flag, sleepy Kiki */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#CFE9F7" /><Sun x={70} y={76} r={26} seed={1300} /><Cloud x={300} y={60} s={0.8} seed={1301} cls="pc-drift" /><Cloud x={500} y={104} s={0.6} seed={1302} cls="pc-drift2" /></> },
      { z: -0.8, node: <><Tsukuba x0={160} x1={420} y={212} h={96} c={C.tsukuba2} seed={1303} /><P d={band(-40, 640, 204, 7, 2, 340, 1304)} c="#B8DDA0" /></> },
      { z: -0.5, node: <><P d={band(-40, 640, 244, 3, 2, 340, 1305)} c="#CFC4B4" /><P d={rr(-40, 262, 680, 90, 0, 1306)} c="#D9D2C6" /><path d="M0 284H600" stroke="#fff" strokeWidth={4} strokeDasharray="22 16" opacity={0.7} /></> },
      { z: -0.2, node: <Bus x={452} y={262} s={1.25} seed={1307} /> },
      peek(68, 250),
      { z: 0, node: <>
        <Animal x={84} y={296} h={146} kind="panda" armL={-30} armR={14} mouth="smile" seed={37} holdL={<Bento x={4} y={-34} s={1} seed={1308} />} />
        <Animal x={176} y={296} h={176} kind="tiger" armL={-10} armR={12} mouth="smile" seed={38} />
        <Animal x={262} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={150} animL="pc-wave" armR={-14} mouth="open" seed={39} holdL={<Flag x={-28} y={-101} s={1.2} seed={1309} />} />
        <Animal x={372} y={296} h={122} kind="rabbit" flip armL={-30} armR={20} mouth="smile" seed={40} />
        <Animal x={486} y={298} h={150} kind="koala" sleep look={10} armL={-20} armR={12} mouth="flat" seed={41} />
        <g className="pc-pop"><Txt x={520} y={150} s={16} t="Z" c="#fff" /><Txt x={536} y={134} s={12} t="z" c="#fff" /></g>
      </> },
      { z: 0.9, node: <><P d={blob(24, 324, 64, 24, 1310, 0.1)} c={C.leaf} sh /><P d={blob(590, 324, 54, 24, 1311, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · on the mountain: we saw our school! */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#BFE3F5" /><Cloud x={70} y={50} s={0.7} seed={1320} cls="pc-drift" /><Cloud x={240} y={84} s={0.5} seed={1321} cls="pc-drift2" /></> },
      { z: -0.8, node: <><P d={band(-40, 340, 170, 8, 2, 340, 1322)} c="#A9CF93" /><P d={band(-40, 340, 196, 6, 3, 340, 1323)} c="#8CC66D" />
        <SchoolBldg x={226} y={198} s={0.9} seed={1324} /><House x={60} y={198} w={26} h={18} seed={1325} /><House x={96} y={202} w={22} h={15} c="#F0D9B5" seed={1326} /><House x={154} y={200} w={24} h={16} seed={1327} /></> },
      { z: -0.45, node: <><Rock x={150} y={284} rx={170} ry={46} c="#B8A58F" seed={1328} /></> },
      peek(38, 280),
      { z: 0, node: <>
        <Animal x={94} y={290} h={192} kind="tiger" armL={110} armR={-110} mouth="open" seed={42} />
        <Animal x={226} y={292} h={116} kind="rabbit" flip armL={-60} armR={20} mouth="open" seed={43} holdL={<Binoculars x={14} y={-60} s={1.1} seed={1329} />} />
      </> },
      { z: 0.9, node: <><Rock x={288} y={322} rx={46} ry={26} seed={1330} /><Flag x={20} y={326} s={1.2} seed={1331} /></> },
    ] },
    /* 3 · Pan ate Momo's lunch */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE9F7" /><Cloud x={220} y={56} s={0.7} seed={1340} cls="pc-drift" /></> },
      { z: -0.75, node: <><P d={band(-40, 340, 176, 8, 2, 340, 1341)} c="#A9CF93" /><Pine x={36} y={210} s={0.9} c="#4E9E60" c2="#6DBE7C" seed={1342} /><Pine x={274} y={214} s={1} c="#4E9E60" c2="#6DBE7C" seed={1343} /></> },
      { z: -0.45, node: <><P d={band(-40, 340, 236, 4, 2, 340, 1344)} c={C.grass} /><Mat x={42} y={262} w={216} seed={1345} /></> },
      peek(248, 256),
      { z: 0, node: <>
        <Animal x={78} y={300} h={124} kind="rabbit" armL={-40} armR={40} mouth="o" look={-6} seed={44} holdL={<Bento x={2} y={-38} s={1.05} empty seed={1346} />} />
        <Animal x={222} y={304} h={166} kind="panda" armL={14} armR={-14} mouth="smile" seed={45} />
        <Burst x={128} y={176} r={20} c="#FFF2A8" t="?" ts={16} tc={C.red2} seed={1347} />
      </> },
      { z: 0.9, node: <><Bento x={140} y={324} s={1.3} c="#4E8FC9" empty seed={1348} /><Bento x={196} y={326} s={1.3} c="#6DBE7C" empty seed={1349} /><Bento x={252} y={322} s={1.3} empty seed={1350} /><P d={blob(20, 326, 40, 22, 1351, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 4 · Kiki sleeps on a warm rock; Tora tries to wake her */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#BFE3F5" /><Sun x={240} y={64} r={30} seed={1360} /><Cloud x={80} y={60} s={0.6} seed={1361} cls="pc-drift" /></> },
      { z: -0.75, node: <><P d={band(-40, 340, 184, 8, 2, 340, 1362)} c="#A9CF93" /></> },
      { z: -0.5, node: <><P d={band(-40, 340, 236, 4, 2, 340, 1363)} c={C.grass} />{[40, 106, 280].map((fx, i) => <Flower key={i} x={fx} y={262} s={1.2} c={[C.pink2, C.yellow, C.sky2][i]} seed={1364 + i} />)}<Rock x={150} y={286} rx={106} ry={44} c="#CDAF8F" seed={1367} /></> },
      peek(104, 262),
      { z: 0, node: <>
        <g transform="translate(250 238) rotate(-90)"><Animal x={0} y={0} h={170} kind="koala" sleep armL={-30} armR={14} mouth="smile" boil={false} seed={46} /></g>
        <g className="pc-pop"><Txt x={92} y={150} s={20} t="Z" c="#fff" /><Txt x={112} y={126} s={15} t="z" c="#fff" /><Txt x={126} y={106} s={11} t="z" c="#fff" /></g>
        <Animal x={252} y={306} h={136} kind="tiger" flip armL={160} armR={-110} animR="pc-point" mouth="open" seed={47} />
      </> },
      { z: 0.4, node: <Butterfly x={60} y={170} s={1.1} c={C.sky2} seed={1368} /> },
      { z: 0.9, node: <><P d={blob(24, 326, 56, 22, 1369, 0.1)} c={C.leaf} sh /><Rock x={166} y={334} rx={40} ry={18} seed={1370} /></> },
    ] },
    /* 5 · on the bus home: What's your best memory? */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F6E3C4', 1380)}<Window x={190} y={44} w={92} h={70} seed={1381}><rect x={190} y={44} width={92} height={70} fill="#F8B77A" /><Tsukuba x0={178} x1={296} y={120} h={44} c="#7F6AA8" seed={1382} /></Window></> },
      { z: -0.5, node: <><P d={rr(-20, 252, 340, 80, 0, 1383)} c="#8A6E58" /><P d={rr(-20, 246, 340, 10, 2, 1384)} c="#B5967A" /></> },
      peek(50, 232),
      { z: 0, node: <>
        <Animal x={70} y={306} h={190} kind="fox" glasses scarf="#D9443B" armL={-40} armR={50} mouth="open" seed={48} holdL={<Camera x={8} y={-60} s={0.9} seed={1385} />} />
        <Animal x={216} y={286} h={170} kind="tiger" flip armL={20} armR={-20} mouth="smile" seed={49} />
        <Animal x={274} y={300} h={96} kind="koala" sleep flip armL={-20} armR={14} mouth="flat" seed={50} />
      </> },
      { z: 0.9, node: <><P d={rr(150, 240, 150, 100, 12, 1386)} c="#D2643F" sh /><P d={rr(160, 250, 130, 14, 6, 1387)} c="#E58A5E" /><g className="pc-pop"><Txt x={278} y={206} s={14} t="Z" c="#fff" /></g></> },
    ] },
    /* 6 · back at school: a group photo, Kiki's best memory */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#F9C58A" /><Sun x={520} y={96} r={34} seed={1390} /><Cloud x={300} y={66} s={0.9} seed={1391} cls="pc-drift" /></> },
      { z: -0.75, node: <><SchoolBldg x={150} y={236} s={2.4} seed={1392} /><P d={band(-40, 640, 238, 4, 3, 340, 1393)} c="#B8DDA0" /></> },
      { z: -0.4, node: <><P d={band(-40, 640, 250, 3, 3, 340, 1394)} c={C.grass} /><P d={rr(-20, 270, 640, 70, 0, 1395)} c="#D9D2C6" /></> },
      peek(578, 268),
      { z: 0, node: <>
        <Animal x={56} y={298} h={180} kind="tiger" armL={150} animL="pc-cheer" armR={-14} mouth="open" seed={51} />
        <Animal x={150} y={298} h={150} kind="koala" look={6} armL={-30} armR={14} mouth="o" seed={52} />
        <Animal x={250} y={298} h={166} kind="panda" armL={-20} armR={20} mouth="smile" seed={53} />
        <Animal x={340} y={298} h={178} kind="fox" glasses scarf="#D9443B" armL={-20} armR={20} mouth="smile" seed={54} />
        <Animal x={434} y={298} h={128} kind="rabbit" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={55} />
      </> },
      { z: 0.35, node: <><g transform="translate(546 214)"><P d={rr(-40, -34, 80, 92, 3, 1396)} c="#FFFDF6" sh /><P d={rr(-33, -27, 66, 62, 2, 1397)} c={C.sky2} /><Tsukuba x0={-33} x1={33} y={32} h={36} seed={1398} /><P d={blob(-14, -14, 8, 8, 1399)} c={C.yellow} /></g>
        <Burst x={500} y={168} r={14} c="#fff" cls="pc-twinkle" seed={1400} /></> },
      { z: 0.9, node: <><P d={blob(20, 326, 60, 24, 1401, 0.1)} c={C.leaf} sh /><P d={blob(596, 322, 46, 24, 1402, 0.1)} c={C.green2} sh /></> },
    ] },
  ],

  /* ===== Comic 7 · NH6 Unit 8 "Dream Day in the Forest" ===== */
  'dream-day': [
    /* 1 · Dream Day: Momo wants to be an astronaut */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#E3F0D8', 1500)}
        <g transform="translate(300 112)"><P d={rr(-150, -17, 300, 34, 4, 1501)} c="#FFFDF6" sh /><Txt x={0} y={9} s={22} t="DREAM DAY" c={C.red2} /></g>
        <Window x={20} y={92} w={86} h={66} seed={1502}><rect x={20} y={92} width={86} height={66} fill="#CDEBF8" /><Tsukuba x0={10} x1={116} y={164} h={42} seed={1503} /></Window></> },
      { z: -0.55, node: <><P d={rr(-20, 252, 640, 80, 0, 1504)} c={C.wood3} />{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${-20 + i * 120} 256L${10 + i * 120} 300`} stroke={C.wood} strokeWidth={1.4} opacity={0.6} />)}</> },
      { z: -0.25, node: <Rocket x={560} y={274} s={1.0} seed={1505} /> },
      peek(290, 244),
      { z: 0, node: <>
        <Animal x={248} y={292} h={178} kind="fox" glasses scarf="#D9443B" armL={-20} armR={-100} animR="pc-point" mouth="open" seed={56} />
        <Animal x={474} y={294} h={134} kind="rabbit" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={57} hat={<Helmet seed={1506} />} />
      </> },
      { z: 0.9, node: <><Desk x={14} y={248} w={120} seed={1507} /><Desk x={346} y={262} w={110} seed={1508} /><g transform="translate(60 246)"><Pencil x={0} y={0} rot={84} seed={1509} /></g></> },
      { z: 0.4, node: <><Animal x={70} y={262} h={150} kind="tiger" armL={-20} armR={20} mouth="smile" seed={58} /><Animal x={176} y={262} h={140} kind="panda" armL={-20} armR={20} mouth="smile" seed={59} /></> },
    ] },
    /* 2 · Tora sings (ROAR), Momo covers her ears */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#5A3A5E" /><path d={cut([[-40, -40], [110, -40], [30, 340], [-40, 340]], 1510, 1.4, 20)} fill="#C0394B" stroke={EDGE} strokeWidth={1.4} /><path d={cut([[340, -40], [200, -40], [270, 340], [340, 340]], 1511, 1.4, 20)} fill="#C0394B" stroke={EDGE} strokeWidth={1.4} />
        <path d="M100 -20L40 340H260L200 -20Z" fill="#FFF2A8" opacity={0.18} /></> },
      { z: -0.55, node: <><P d={rr(-20, 252, 340, 90, 0, 1512)} c={C.wood} /><Mic x={150} y={268} s={1.1} seed={1513} /></> },
      peek(98, 286),
      { z: 0, node: <>
        <Animal x={106} y={300} h={196} kind="tiger" armL={165} armR={-60} mouth="open" seed={60} />
        <Animal x={236} y={304} h={124} kind="rabbit" flip armL={165} armR={-165} mouth="o" look={6} seed={61} />
        <Note x={172} y={140} s={1.3} c={C.blue} seed={1514} /><Note x={206} y={114} s={1.1} c={C.pink2} seed={1515} /><Note x={78} y={110} s={1.2} c={C.yellow} seed={1516} />
      </> },
      { z: 0.9, node: <><P d={blob(20, 328, 64, 24, 1517, 0.08)} c="#7A2C3A" sh /><P d={blob(298, 330, 50, 24, 1518, 0.08)} c="#7A2C3A" sh /></> },
    ] },
    /* 3 · Pan the baker: bamboo bread */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#FBE9CF" />{[0, 1, 2, 3].map(i => <path key={i} d={`M-40 ${i * 80 + 20}H340`} stroke="#F1D8B1" strokeWidth={3} />)}</> },
      { z: -0.6, node: <><Shelf x={190} y={36} w={110} h={104} seed={1520} />
        <g transform="translate(250 262)"><P d={rr(-44, -96, 88, 96, 8, 1521)} c="#8A7F78" sh /><P d={rr(-32, -80, 64, 48, 5, 1522)} c="#FFB347" /><g className="pc-glow"><P d={rr(-26, -74, 52, 36, 4, 1523)} c="#FFE38A" /></g><Loaf x={0} y={-52} s={0.9} seed={1524} /></g></> },
      peek(74, 214),
      { z: 0, node: <>
        <Animal x={118} y={304} h={196} kind="panda" armL={-40} armR={40} mouth="open" seed={62} hat={<ChefHat seed={1525} />} holdL={<Tray x={4} y={-58} s={1.1} seed={1526}><Loaf x={-12} y={-8} s={0.8} seed={1527} /><Loaf x={12} y={-8} s={0.8} seed={1528} /></Tray>} />
      </> },
      { z: 0.9, node: <><P d={rr(-20, 262, 340, 90, 3, 1529)} c={C.wood} sh /><P d={rr(-24, 256, 348, 12, 3, 1530)} c={C.wood3} /><g transform="translate(250 256)"><P d={cut([[-18, -26], [18, -26], [15, 0], [-15, 0]], 1531, 0.6)} c="#fff" sh /><Txt x={0} y={-8} s={7} t="FLOUR" c={C.navy} /></g><g transform="translate(60 254) rotate(-5)"><P d={rr(-30, -5, 60, 9, 4, 1532)} c={C.wood3} sh /></g></> },
    ] },
    /* 4 · Kiki is asleep in her pilot cap */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E3F0D8', 1540)}
        <g transform="translate(222 82)"><P d={rr(-44, -32, 88, 64, 3, 1541)} c="#FFFDF6" sh /><P d={rr(-38, -26, 76, 52, 2, 1542)} c={C.sky} /><Cloud x={-12} y={-8} s={0.5} seed={1543} cls="pc-drift" /><g transform="translate(10 6) rotate(-16)"><P d={cut([[-18, 0], [16, -6], [-6, 8]], 1544, 0.3)} c="#fff" sh /><P d={cut([[-6, 8], [16, -6], [-2, 1]], 1545, 0.3)} c="#E9EEF8" /></g></g></> },
      { z: -0.55, node: <P d={rr(-20, 252, 340, 80, 0, 1546)} c={C.wood3} /> },
      peek(56, 280),
      { z: 0, node: <>
        <Animal x={66} y={304} h={190} kind="fox" glasses scarf="#D9443B" armL={-20} armR={-100} animR="pc-point" mouth="open" seed={63} />
        <Animal x={222} y={300} h={168} kind="koala" flip sleep look={-8} armL={-20} armR={20} mouth="smile" seed={64} hat={<PilotCap seed={1547} />} />
        <g className="pc-pop"><Txt x={262} y={150} s={18} t="Z" c="#fff" /><Txt x={278} y={130} s={13} t="z" c="#fff" /></g>
      </> },
      { z: 0.9, node: <><Desk x={146} y={252} w={140} seed={1548} /><g transform="translate(206 248) rotate(-8)"><P d={cut([[-16, 0], [14, -6], [-5, 7]], 1549, 0.3)} c="#fff" sh /></g><Pencil x={160} y={244} rot={86} seed={1550} /></> },
    ] },
    /* 5 · Kiki's dream: she flies a cardboard plane */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#BFE3F5" /><Cloud x={70} y={70} s={0.9} seed={1560} cls="pc-drift" /><Cloud x={240} y={106} s={0.7} seed={1561} cls="pc-drift2" /><Sun x={250} y={52} r={22} seed={1562} /></> },
      { z: -0.6, node: <><P d={band(-40, 340, 216, 8, 2, 340, 1563)} c="#B8DDA0" /></> },
      peek(242, 280),
      { z: 0, node: <>
        <Animal x={92} y={290} h={170} kind="koala" armL={96} armR={-96} mouth="open" seed={65} hat={<PilotCap seed={1564} />} />
        <Animal x={236} y={306} h={176} kind="fox" glasses scarf="#D9443B" flip armL={-30} armR={-20} mouth="open" seed={66} />
      </> },
      { z: 0.6, node: <><g transform="translate(92 262)"><P d={rr(-40, -4, 80, 58, 4, 1565)} c="#C8975E" sh /><path d="M-40 18H40" stroke="#A97C46" strokeWidth={2} /><Txt x={0} y={36} s={10} t="KIKI AIR" c="#fff" /></g>
        <g transform="translate(92 214)"><g className="pc-spin"><P d={blob(0, 0, 4, 30, 1566)} c="#8A97AA" sh /></g></g></> },
      { z: 0.95, node: <><P d={blob(20, 332, 60, 24, 1567, 0.1)} c={C.leaf} sh /><P d={blob(296, 330, 50, 24, 1568, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 6 · everyone together: moon, rocket, microphone, bread, plane */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#2A3A6B" />{starsBg(600, 300, 1580, 16)}<Moon x={500} y={118} r={58} seed={1581} /></> },
      { z: -0.55, node: <><P d={rr(-20, 252, 640, 80, 0, 1582)} c="#5B4B86" /><path d="M-20 252H620" stroke="#8A7BB8" strokeWidth={4} /></> },
      { z: -0.3, node: <Rocket x={184} y={278} s={1.1} flame seed={1583} /> },
      peek(560, 256),
      { z: 0, node: <>
        <Animal x={92} y={296} h={140} kind="rabbit" armL={165} armR={-20} mouth="open" seed={67} hat={<Helmet seed={1584} />} />
        <Animal x={302} y={296} h={186} kind="tiger" armL={-50} armR={20} mouth="open" seed={68} holdL={<Mic x={14} y={-70} s={0.7} seed={1585} />} />
        <Animal x={438} y={298} h={160} kind="koala" armL={96} armR={-96} mouth="open" seed={69} hat={<PilotCap seed={1586} />} />
        <Animal x={548} y={298} h={158} kind="panda" armL={-40} armR={40} mouth="smile" seed={70} hat={<ChefHat seed={1587} />} holdL={<Tray x={4} y={-56} s={1} seed={1588}><Loaf x={-10} y={-8} s={0.8} seed={1589} /><Loaf x={12} y={-8} s={0.8} seed={1590} /></Tray>} />
        <Note x={344} y={120} s={1.2} c={C.yellow} seed={1591} /><Note x={256} y={96} s={1} c={C.pink2} seed={1592} />
      </> },
      { z: 0.9, node: <><P d={blob(20, 328, 62, 22, 1593, 0.08)} c="#4B3C76" sh /><P d={blob(380, 332, 56, 20, 1594, 0.08)} c="#4B3C76" sh /></> },
    ] },
  ],
  /* ===== Comic 8 · NH5 Unit 5 "The Aliens Go to the Zoo" ===== */
  'alien-zoo': [
    /* 1 · a UFO comes to a park in Tsukuba */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#CFE9F7" /><Cloud x={90} y={84} s={0.8} seed={2000} cls="pc-drift" /><Cloud x={520} y={110} s={0.6} seed={2001} cls="pc-drift2" /></> },
      { z: -0.8, node: <><Tsukuba x0={20} x1={200} y={214} h={70} c={C.tsukuba2} seed={2002} /><P d={band(-40, 640, 208, 6, 2, 340, 2003)} c="#B8DDA0" /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 240, 4, 3, 340, 2004)} c={C.grass} /><Tree x={70} y={252} s={1} seed={2005} cls="pc-sway" />{[150, 470].map((fx, i) => <Flower key={i} x={fx} y={268} s={1.1} c={[C.pink2, C.yellow][i]} seed={2006 + i} />)}</> },
      { z: -0.35, node: <UFO x={340} y={118} s={1.25} beam seed={2008} /> },
      peek(248, 286),
      { z: 0, node: <>
        <Alien x={256} y={292} h={130} kind="zib" armL={160} animL="pc-wave" armR={-20} mouth="open" seed={71} />
        <g className="pc-pop"><Alien x={342} y={276} h={116} kind="blorp" armL={60} armR={-60} mouth="smile" seed={72} /></g>
        <Alien x={428} y={292} h={124} kind="pip" flip armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={73} />
        <Person x={548} y={292} h={160} who="sora" flip armL={-150} armR={10} mouth="o" seed={74} />
      </> },
      { z: 0.9, node: <><Tree x={596} y={312} s={1.3} seed={2009} /><P d={blob(20, 322, 64, 24, 2010, 0.1)} c={C.leaf} sh /><P d={blob(330, 326, 50, 18, 2011, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · "Where is the zoo?" Mei reads the map */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE9F7" /><Cloud x={210} y={56} s={0.6} seed={2020} cls="pc-drift" /></> },
      { z: -0.7, node: <><House x={-20} y={208} w={90} h={66} seed={2021} /><House x={210} y={208} w={100} h={70} c="#F0D9B5" seed={2022} /><P d={cut([[110, 206], [190, 206], [300, 340], [0, 340]], 2023, 0.8)} c="#CFC4B4" /><path d="M150 214V340" stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={0.8} /></> },
      { z: -0.45, node: <><P d={band(-40, 120, 236, 3, 2, 340, 2024)} c={C.grass} /><P d={band(190, 340, 236, 3, 2, 340, 2025)} c={C.grass} /></> },
      peek(158, 250),
      { z: 0, node: <>
        <Alien x={70} y={300} h={140} kind="zib" armL={-40} armR={20} mouth="o" look={-6} seed={75} />
        <Person x={206} y={304} h={186} who="mei" flip armL={-40} armR={-150} animR="pc-point" mouth="open" seed={76} holdL={<PaperMap x={10} y={-50} s={1.1} seed={2026} />} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 324, 50, 22, 2027, 0.1)} c={C.leaf} sh /><P d={blob(296, 324, 46, 22, 2028, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 3 · Blorp turns left: the fire station! */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#D9ECF6" /><Cloud x={70} y={50} s={0.6} seed={2030} cls="pc-drift2" /></> },
      { z: -0.6, node: <><P d={rr(-40, 236, 380, 120, 0, 2031)} c="#CFC4B4" /><FireStation x={140} y={240} s={1.15} seed={2032} /></> },
      peek(74, 286),
      { z: 0, node: <>
        <Alien x={76} y={300} h={124} kind="blorp" armL={95} armR={-30} mouth="open" look={-10} seed={77} />
        <Alien x={208} y={302} h={130} kind="pip" flip armL={-150} armR={20} mouth="o" seed={78} />
        <Burst x={252} y={150} r={20} c="#fff" t="!" ts={18} seed={2033} />
      </> },
      { z: 0.9, node: <><P d={rr(250, 230, 12, 100, 3, 2034)} c={C.red} sh /><P d={blob(256, 226, 12, 8, 2035)} c={C.red2} /><P d={blob(14, 326, 44, 20, 2036, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 4 · "Pardon?" Sora: turn right at the corner */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE9F7" /><Cloud x={230} y={60} s={0.6} seed={2040} cls="pc-drift" /></> },
      { z: -0.7, node: <><House x={176} y={210} w={110} h={72} c="#EBC9A6" seed={2041} /><P d={rr(-40, 228, 380, 120, 0, 2042)} c="#CFC4B4" /><P d={rr(-40, 226, 160, 10, 2, 2043)} c="#E6DFD3" /></> },
      { z: -0.45, node: <Signpost x={136} y={262} s={1.1} t="ZOO" seed={2044} /> },
      peek(272, 286),
      { z: 0, node: <>
        <Alien x={66} y={300} h={140} kind="zib" armL={-40} armR={20} mouth="flat" look={-8} seed={79} />
        <Person x={208} y={304} h={186} who="sora" armL={-20} armR={-100} animR="pc-point" mouth="open" seed={80} />
      </> },
      { z: 0.9, node: <><P d={rr(250, 238, 70, 90, 6, 2045)} c="#9AA3B5" sh /><Txt x={285} y={262} s={8} t="BUS" c="#fff" /><P d={blob(20, 326, 46, 20, 2046, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 5 · inside the zoo: "What do you have in your town?" */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE9F7" /><Sun x={250} y={58} r={20} seed={2050} /></> },
      { z: -0.7, node: <><P d={band(-40, 340, 214, 6, 2, 340, 2051)} c="#B8DDA0" /><Giraffe x={128} y={233} s={0.66} seed={2052} /><Elephant x={250} y={236} s={0.6} flip seed={2053} /></> },
      { z: -0.45, node: <P d={band(-40, 340, 244, 3, 2, 340, 2054)} c={C.grass} /> },
      peek(170, 244),
      { z: 0, node: <>
        <Person x={70} y={304} h={180} who="mei" armL={-30} armR={14} mouth="open" seed={81} />
        <Alien x={214} y={300} h={140} kind="zib" flip armL={-90} armR={20} mouth="smile" seed={82}
          holdL={<g transform="translate(26 -64) rotate(6)"><P d={rr(-22, -16, 44, 32, 3, 2055)} c="#fff" sh /><P d={rr(-18, -12, 36, 24, 2, 2056)} c="#F7B6D2" /><P d={band(-18, 18, 2, 2, 3, 12, 2057)} c="#E87FB0" /><P d={blob(0, -2, 4, 4, 2058)} c="#7CCB5E" /></g>} />
      </> },
      { z: 0.9, node: <><P d={rr(-30, 268, 360, 12, 3, 2059)} c={C.wood} sh /><P d={blob(150, 330, 70, 22, 2060, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 6 · the zoo: "Three new animals!" "We are aliens!" */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#CFE9F7" /><Cloud x={260} y={96} s={0.8} seed={2070} cls="pc-drift" /><Sun x={570} y={110} r={22} seed={2071} /></> },
      { z: -0.7, node: <><P d={band(-40, 640, 210, 6, 2, 340, 2072)} c="#B8DDA0" /><ZooGate x={86} y={246} s={0.8} seed={2073} /><Pine x={560} y={236} s={1.1} c="#4E9E60" c2="#6DBE7C" seed={2074} /></> },
      { z: -0.5, node: <P d={band(-40, 640, 240, 3, 3, 340, 2075)} c={C.grass} /> },
      peek(560, 286),
      { z: 0, node: <>
        <Person x={60} y={296} h={170} who="sora" armL={-20} armR={-100} animR="pc-point" mouth="open" seed={83} />
        <Person x={136} y={296} h={164} who="mei" armL={160} animL="pc-wave" armR={14} mouth="smile" seed={84} />
        <Alien x={246} y={290} h={128} kind="zib" armL={160} armR={-160} mouth="open" seed={85} />
        <Alien x={322} y={290} h={118} kind="pip" armL={-40} armR={40} mouth="flat" seed={86} />
        <Alien x={390} y={290} h={112} kind="blorp" armL={60} armR={-60} mouth="o" seed={87} />
        <Animal x={500} y={292} h={150} kind="panda" flip armL={160} animL="pc-wave" armR={-20} mouth="open" seed={88} />
      </> },
      { z: 0.9, node: <>
        {[190, 312, 434, 556].map((px, i) => <P key={i} d={rr(px, 220, 8, 110, 2, 2076 + i)} c={C.wood2} sh />)}
        <P d={rr(186, 238, 420, 9, 3, 2081)} c={C.wood} sh /><P d={rr(186, 266, 420, 9, 3, 2082)} c={C.wood} sh />
        <g transform="translate(316 258)"><P d={rr(-46, -15, 92, 28, 3, 2083)} c="#FFFDF6" sh /><Txt x={0} y={4} s={11} t="NEW ANIMALS?" c={C.red2} /></g>
      </> },
    ] },
  ],

  /* ===== Comic 9 · NH5 Unit 6 "Restaurant Zog" ===== */
  'alien-restaurant': [
    /* 1 · the UFO restaurant */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#F9D9A0" /><Tsukuba x0={430} x1={620} y={210} h={70} c={C.tsukuba2} seed={2100} /><Cloud x={100} y={110} s={0.7} seed={2101} cls="pc-drift" /></> },
      { z: -0.6, node: <><P d={rr(-40, 228, 680, 120, 0, 2102)} c="#D9D2C6" />
        <P d={rr(150, 150, 8, 80, 2, 2103)} c="#8A97AA" /><P d={rr(330, 150, 8, 80, 2, 2104)} c="#8A97AA" /><UFO x={244} y={150} s={1.9} seed={2105} />
        <P d={rr(214, 160, 46, 70, 6, 2106)} c="#5A5F6E" /><P d={rr(220, 166, 34, 58, 4, 2107)} c={C.yellow} op={0.6} />
        <g transform="translate(244 118)"><P d={rr(-62, -12, 124, 22, 4, 2108)} c="#FFFDF6" sh /><Txt x={0} y={4} s={11} t="RESTAURANT ZOG" c={C.red2} /></g></> },
      peek(62, 286),
      { z: 0, node: <>
        <Alien x={252} y={290} h={132} kind="zib" armL={160} animL="pc-wave" armR={-20} mouth="open" bow={C.red} seed={89} />
        <Alien x={346} y={294} h={122} kind="blorp" armL={160} animL="pc-wave" armR={-20} mouth="smile" seed={105} />
        <Person x={452} y={294} h={170} who="mei" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={90} />
        <Person x={536} y={294} h={176} who="sora" flip armL={-20} armR={14} mouth="smile" seed={91} />
      </> },
      { z: 0.9, node: <><Plant x={46} y={314} s={1.3} seed={2109} /><Plant x={604} y={316} s={1.2} seed={2110} /></> },
    ] },
    /* 2 · "What would you like?" */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E8E0F4', 2120)}<MenuBoard x={124} y={100} s={0.9} seed={2121} /></> },
      peek(62, 232),
      { z: 0, node: <>
        <Alien x={72} y={302} h={146} kind="zib" armL={-40} armR={30} mouth="open" bow={C.red} seed={92} holdL={<g transform="translate(8 -48)"><P d={rr(-10, -13, 20, 26, 2, 2122)} c="#FFFDF6" sh /><path d="M-6 -6h12M-6 0h12M-6 6h8" stroke={C.grey} strokeWidth={1.4} /></g>} />
        <Person x={176} y={330} h={190} who="sora" flip armL={-40} armR={10} mouth="open" seed={93} />
        <Alien x={254} y={304} h={128} kind="blorp" armL={-30} armR={20} mouth="open" seed={106} />
      </> },
      { z: 0.9, node: <><Table x={120} y={244} w={220} seed={2123} /><WaterGlass x={150} y={244} s={1} seed={2124} /></> },
    ] },
    /* 3 · the kitchen: very spicy! */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#FBE9CF" />{[0, 1, 2, 3].map(i => <path key={i} d={`M-40 ${i * 80 + 20}H340`} stroke="#F1D8B1" strokeWidth={3} />)}</> },
      { z: -0.5, node: <><P d={rr(90, 196, 120, 130, 4, 2130)} c="#8A7F78" sh /><P d={rr(84, 190, 132, 12, 3, 2131)} c={C.dark} /><Pot x={150} y={190} s={1.2} seed={2132} /></> },
      peek(56, 256),
      { z: 0, node: <>
        <Alien x={70} y={302} h={140} kind="pip" armL={-80} armR={30} mouth="open" seed={94} hat={<ChefHat seed={2133} />} holdL={<P d={rr(18, -110, 4, 48, 2, 2134)} c={C.wood2} />} />
        <Alien x={226} y={302} h={132} kind="blorp" spicy flip armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={95} />
        <Burst x={262} y={150} r={18} c={C.orange} t="HOT!" ts={8} tc="#fff" seed={2135} />
      </> },
      { z: 0.9, node: <><P d={rr(-30, 268, 360, 70, 3, 2136)} c={C.wood} sh /><P d={rr(-34, 262, 368, 10, 3, 2137)} c={C.wood3} /><CurryPlate x={226} y={268} s={1.1} seed={2138} /></> },
    ] },
    /* 4 · Mei's giant parfait */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E8E0F4', 2140)}</> },
      peek(248, 232),
      { z: 0, node: <>
        <Person x={70} y={334} h={190} who="mei" armL={160} animL="pc-cheer" armR={-14} mouth="o" seed={96} />
        <Alien x={240} y={302} h={140} kind="zib" flip armL={-60} armR={20} mouth="open" bow={C.red} seed={97} />
      </> },
      { z: 0.6, node: <Parfait x={160} y={248} s={1.25} seed={2141} /> },
      { z: 0.9, node: <><Table x={-20} y={248} w={340} seed={2142} /></> },
    ] },
    /* 5 · paying: 980 yen, change 20 yen */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E8E0F4', 2150)}<g transform="translate(220 70)"><P d={rr(-40, -22, 80, 44, 3, 2151)} c="#FFFDF6" sh /><Txt x={0} y={-4} s={9} t="THANK YOU!" c={C.red2} /><Txt x={0} y={10} s={7} t="RESTAURANT ZOG" c={C.navy} /></g></> },
      peek(62, 238),
      { z: 0, node: <>
        <Person x={76} y={304} h={186} who="sora" armL={-80} armR={14} mouth="open" seed={98} holdL={<Bill x={26} y={-62} s={1.1} rot={-8} seed={2152} />} />
        <Alien x={226} y={300} h={136} kind="zib" flip armL={-70} armR={20} mouth="smile" bow={C.red} seed={99} holdL={<><Coin x={34} y={-60} r={5} seed={2153} /><Coin x={42} y={-56} r={5} seed={2154} /></>} />
      </> },
      { z: 0.6, node: <Register x={162} y={252} s={1.1} seed={2155} /> },
      { z: 0.9, node: <><P d={rr(-30, 252, 360, 80, 3, 2156)} c={C.wood} sh /><P d={rr(-34, 246, 368, 10, 3, 2157)} c={C.wood3} /></> },
    ] },
    /* 6 · everyone eats; Blorp needs water */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#E8E0F4', 2160)}<MenuBoard x={520} y={96} s={0.9} seed={2161} /><Window x={300} y={70} w={100} h={70} seed={2162}><rect x={300} y={70} width={100} height={70} fill="#CDEBF8" /><Tsukuba x0={290} x1={410} y={146} h={44} seed={2163} /></Window></> },
      peek(56, 238),
      { z: 0, node: <>
        <Person x={70} y={324} h={180} who="mei" armL={-60} armR={10} mouth="open" seed={100} holdL={<P d={rr(20, -78, 4, 24, 2, 2164)} c={C.grey} />} />
        <Person x={160} y={326} h={176} who="sora" armL={-30} armR={14} mouth="smile" seed={101} />
        <Alien x={256} y={300} h={130} kind="blorp" spicy armL={130} armR={-30} mouth="open" seed={102} holdL={<><WaterGlass x={-35.3} y={-67} s={1.1} seed={2165} /><P d={blob(-35.3, -78.5, 5.4, 5, 2170)} c="#D97B5C" /><P d={blob(-30.5, -82, 2.8, 2.4, 2171)} c="#D97B5C" /><P d={blob(-30.5, -75, 2.8, 2.4, 2172)} c="#D97B5C" /></>} />
        <Alien x={426} y={294} h={134} kind="zib" armL={160} animL="pc-wave" armR={-20} mouth="open" bow={C.red} seed={103} />
        <Alien x={526} y={294} h={130} kind="pip" flip armL={160} animL="pc-wave" armR={-20} mouth="smile" seed={104} hat={<ChefHat seed={2166} />} />
      </> },
      { z: 0.9, node: <><Table x={-20} y={250} w={300} seed={2167} /><Parfait x={110} y={252} s={0.7} seed={2168} /><CurryPlate x={196} y={254} s={1} seed={2169} /></> },
    ] },
  ],

  /* ===== Comic 10 · NH5 Unit 4 "Zib's Family Cards" (Blorp is shy: his eyes peek out of every card) ===== */
  'alien-family': [
    /* 1 · Zib shows a card */
    { ...WIDE, layers: [
      ...parkBg(600, '#CFE9F7', 2300, [330, 590]),
      { z: -0.35, node: <UFO x={104} y={158} s={1.1} seed={2305} /> },
      peek(170, 208),
      { z: 0, node: <>
        <Alien x={236} y={292} h={134} kind="zib" armL={120} armR={-20} mouth="open" seed={111} holdL={<g transform="translate(-48 -106) rotate(-10)"><FamCard x={0} y={0} w={46} h={60} seed={2306}><P d={blob(0, 2, 14, 13, 2307)} c="#7CCB5E" /><circle cx={0} cy={0} r={6} fill="#fff" /><circle cx={1} cy={0.5} r={3} fill="#231915" /></FamCard></g>} />
        <Person x={470} y={294} h={170} who="mei" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={112} />
        <Person x={550} y={294} h={176} who="sora" flip armL={-20} armR={14} mouth="smile" seed={113} />
      </> },
      bushFg(600, 2308),
    ] },
    /* 2 · mother, the pilot */
    { ...SQ, layers: [
      ...parkBg(300, '#CFE9F7', 2310, [150, 320]),
      peek(56, 280),
      { z: 0, node: <>
        <Alien x={58} y={296} h={146} kind="zib" armR={-100} mouth="open" seed={114} />
        <Person x={252} y={300} h={172} who="sora" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={115} />
      </> },
      { z: 0.3, node: <Easel x={156} y={192} w={88} h={112} seed={2320}><FamCard x={156} y={192} w={88} h={112} label="MOTHER" mat="#BFE3F5" seed={2321}><Alien x={-9} y={38} h={72} kind="zib" hat={<PilotCap seed={2322} />} bow={C.pink2} armL={160} armR={-160} mouth="smile" boil={false} seed={116} /></FamCard></Easel> },
      bushFg(300, 2312),
    ] },
    /* 3 · grandfather, the comedian (7 eyes) */
    { ...SQ, layers: [
      ...parkBg(300, '#F9E3B4', 2330, [10, 170], 0.7),
      peek(260, 286),
      { z: 0, node: <>
        <Alien x={58} y={296} h={146} kind="zib" armR={-100} mouth="open" seed={117} />
        <Person x={252} y={300} h={172} who="sora" flip armL={-60} armR={-10} mouth="open" look={8} seed={118} />
      </> },
      { z: 0.3, node: <Easel x={156} y={192} w={88} h={112} seed={2340}><FamCard x={156} y={192} w={88} h={112} label="GRANDFATHER" mat="#E8D7F5" seed={2341}><GrandpaFace seed={2342} /></FamCard></Easel> },
      bushFg(300, 2332),
    ] },
    /* 4 · sister Pip, the cook */
    { ...SQ, layers: [
      ...parkBg(300, '#D9EEC9', 2350, [160, 330]),
      peek(44, 286),
      { z: 0, node: <>
        <Person x={50} y={304} h={178} who="mei" armL={-40} armR={14} mouth="open" seed={119} />
        <Alien x={252} y={296} h={146} kind="zib" flip armR={-100} mouth="open" seed={120} />
      </> },
      { z: 0.3, node: <Easel x={150} y={192} w={88} h={112} seed={2360}><FamCard x={150} y={192} w={88} h={112} label="SISTER" mat="#FFE9B8" seed={2361}><Alien x={-9} y={38} h={72} kind="pip" hat={<ChefHat seed={2362} />} armL={160} armR={-60} mouth="open" boil={false} seed={121} holdR={<P d={rr(-30, -62, 4, 26, 2, 2363)} c={C.wood2} />} /></FamCard></Easel> },
      bushFg(300, 2352),
    ] },
    /* 5 · Blorp is shy: he hides behind his own card */
    { ...SQ, layers: [
      ...parkBg(300, '#FBD9D0', 2370, [10, 180], 0.75),
      peek(128, 286),
      { z: 0, node: <>
        <Person x={52} y={304} h={178} who="sora" armL={-30} armR={14} mouth="open" seed={122} />
        <Alien x={252} y={296} h={146} kind="zib" flip armR={-100} mouth="smile" seed={123} />
      </> },
      { z: 0.05, node: <Alien x={156} y={296} h={118} kind="blorp" armL={-60} armR={60} mouth="smile" seed={124} /> },
      { z: 0.3, node: <Easel x={156} y={236} w={84} h={100} seed={2380}><FamCard x={156} y={236} w={84} h={100} label="FRIEND" mat="#FFDCC9" eyes={false} seed={2381}><Alien x={0} y={32} h={62} kind="blorp" look={-14} armL={-70} armR={70} mouth="smile" boil={false} seed={125} /></FamCard></Easel> },
      bushFg(300, 2372),
    ] },
    /* 6 · a new card of Mei (and Blorp's eyes again) */
    { ...WIDE, layers: [
      ...parkBg(600, '#CFE9F7', 2390, [330, 560]),
      peek(44, 262),
      { z: 0, node: <>
        <Alien x={64} y={296} h={140} kind="zib" armR={-100} mouth="open" seed={126} />
        <Person x={338} y={300} h={174} who="sora" flip armL={-20} armR={14} mouth="open" seed={127} />
        <Person x={420} y={302} h={168} who="mei" flip armL={160} animL="pc-cheer" armR={-14} mouth="smile" seed={128} />
        <Alien x={512} y={298} h={124} kind="blorp" armL={-70} armR={70} mouth="smile" seed={129} />
      </> },
      { z: 0.3, node: <Easel x={204} y={176} w={110} h={140} seed={2400}><FamCard x={204} y={176} w={110} h={140} label="FRIEND" mat="#D8F0D0" seed={2401}><Person x={0} y={56} h={104} who="mei" armL={60} armR={-60} mouth="open" boil={false} seed={130} /></FamCard></Easel> },
      { z: 0.9, node: <><P d={blob(18, 324, 62, 24, 2392, 0.1)} c={C.leaf} sh /><P d={blob(512, 300, 64, 36, 2393, 0.1)} c={C.green2} sh /><P d={blob(566, 326, 40, 22, 2394, 0.1)} c={C.leaf} sh /></> },
    ] },
  ],

  /* ===== Comic 11 · NH5 Unit 7 "Welcome to Japan, Zib!" (Mount Tsukuba, Ushiku Buddha, JAXA) ===== */
  'alien-japan': [
    /* 1 · welcome */
    { ...WIDE, layers: [
      ...parkBg(600, '#CFE9F7', 2600, [330, 590]),
      { z: -0.35, node: <UFO x={92} y={150} s={1.1} beam seed={2605} /> },
      peek(188, 256),
      { z: 0, node: <>
        <Alien x={200} y={294} h={132} kind="zib" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={211} />
        <Alien x={268} y={294} h={118} kind="pip" armL={-30} armR={30} mouth="smile" seed={212} />
        <Alien x={332} y={294} h={110} kind="blorp" armL={-30} armR={30} mouth="smile" seed={213} />
        <JapanFlag x={410} y={282} s={1.15} seed={2606} />
        <Person x={470} y={296} h={170} who="mei" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={214} />
        <Person x={548} y={296} h={176} who="sora" flip armL={-20} armR={14} mouth="open" seed={215} />
      </> },
      bushFg(600, 2607),
    ] },
    /* 2 · Mount Tsukuba */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE9F7" /><Cloud x={250} y={60} s={0.7} seed={2610} cls="pc-drift" /></> },
      { z: -0.8, node: <>
        <Tsukuba x0={-10} x1={300} y={252} h={112} c={C.tsukuba} seed={2611} />
        {L('M148 248L125 150', '#6A6A7A', 1.6)}
        <g transform="translate(137 198)"><P d={rr(-11, 2, 22, 14, 3, 2612)} c={C.red} sh /><rect x={-7} y={6} width={6} height={5} fill="#FFF6D0" /><rect x={2} y={6} width={6} height={5} fill="#FFF6D0" />{L('M0 -2V2', '#6A6A7A', 1.5)}</g>
        <P d={band(-40, 340, 236, 5, 3, 340, 2613)} c="#B8DDA0" />
      </> },
      { z: -0.55, node: <><P d={band(-40, 340, 252, 4, 3, 340, 2614)} c={C.grass} /><Flower x={150} y={282} s={1} c={C.pink2} seed={2615} /></> },
      peek(86, 256),
      { z: 0, node: <>
        <Person x={64} y={300} h={176} who="mei" armL={-30} armR={14} mouth="open" seed={216} />
        <Alien x={236} y={298} h={146} kind="zib" flip armR={-100} mouth="open" seed={217} />
      </> },
      bushFg(300, 2616),
    ] },
    /* 3 · Ushiku Buddha */
    { ...SQ, layers: [
      ...parkBg(300, '#DDEEF7', 2620, [-60, 120]),
      { z: -0.3, node: <UshikuBuddha x={228} y={300} s={0.8} seed={2625} /> },
      peek(122, 286),
      { z: 0, node: <>
        <Person x={50} y={300} h={166} who="sora" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={218} />
        <Alien x={118} y={298} h={112} kind="pip" armL={-30} armR={30} mouth="open" seed={219} />
      </> },
      bushFg(300, 2626),
    ] },
    /* 4 · JAXA */
    { ...SQ, layers: [
      ...parkBg(300, '#CFE9F7', 2630, [10, 160], 0.75),
      { z: -0.5, node: <><P d={rr(-10, 190, 150, 70, 3, 2635)} c="#F4F1EA" sh /><P d={rr(10, 168, 110, 24, 3, 2636)} c="#E4E8EF" sh /><rect x={24} y={206} width={22} height={18} fill="#BFE3F5" /><rect x={58} y={206} width={22} height={18} fill="#BFE3F5" /><rect x={92} y={206} width={22} height={18} fill="#BFE3F5" /></> },
      peek(122, 286),
      { z: 0, node: <>
        <Person x={52} y={300} h={166} who="sora" armL={-30} armR={14} mouth="open" seed={220} />
        <Alien x={118} y={298} h={112} kind="pip" armL={160} animL="pc-cheer" armR={-160} mouth="open" seed={221} />
        <JaxaRocket x={232} y={298} s={0.92} seed={2637} />
      </> },
      bushFg(300, 2638),
    ] },
    /* 5 · Blorp at the sweets stall */
    { ...SQ, layers: [
      ...parkBg(300, '#FBE3CF', 2640, [10, 180], 0.8),
      peek(128, 286),
      { z: 0, node: <>
        <Person x={54} y={304} h={176} who="mei" armL={-30} armR={14} mouth="open" seed={222} />
        <Alien x={206} y={296} h={112} kind="blorp" armL={-60} armR={60} mouth="open" seed={223} />
      </> },
      { z: 0.1, node: <StallAwning x={112} y={150} w={188} seed={2645} /> },
      { z: 0.4, node: <><P d={rr(112, 248, 188, 60, 4, 2650)} c={C.wood} sh /><P d={rr(108, 242, 196, 12, 3, 2651)} c={C.wood3} /><Parfait x={262} y={244} s={0.58} seed={2652} /><Parfait x={140} y={244} s={0.5} seed={2653} /></> },
      bushFg(300, 2641),
    ] },
    /* 6 · goodbye */
    { ...WIDE, layers: [
      ...parkBg(600, '#CFE9F7', 2660, [330, 590], 0.5),
      { z: -0.35, node: <UFO x={150} y={150} s={1.2} beam seed={2665} /> },
      peek(92, 286),
      { z: 0, node: <>
        <Alien x={100} y={294} h={132} kind="zib" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={224} />
        <Alien x={168} y={294} h={118} kind="pip" armL={160} animL="pc-cheer" armR={-14} mouth="smile" seed={225} />
        <Person x={300} y={298} h={170} who="mei" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={226} />
        <Person x={376} y={300} h={176} who="sora" flip armL={-20} armR={14} mouth="smile" seed={227} />
        <Alien x={492} y={296} h={118} kind="blorp" flip armL={100} armR={-20} mouth="open" seed={228} holdL={<g transform="translate(-44 -62)"><Parfait x={0} y={0} s={0.42} seed={2667} /></g>} />
      </> },
      bushFg(600, 2668),
    ] },
  ],

  /* ===== Comic 14 · NH5 Unit 8 "Who Is Your Hero?" (family cards come back; shy Blorp's hero is Pip) ===== */
  'alien-hero': [
    /* 1 · class talk */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F9E8C8', 2700)}<P d={rr(-40, 262, 680, 100, 0, 2701)} c="#E9D3A8" />
        <WhiteBoard x={300} y={122} w={190} h={74} t="MY HERO" t2="Who is your hero?" seed={2702} />
        <Window x={36} y={78} w={96} h={68} seed={2703}><rect x={36} y={78} width={96} height={68} fill="#CDEBF8" /><Tsukuba x0={26} x1={146} y={150} h={40} seed={2704} /></Window></> },
      peek(320, 256),
      { z: 0, node: <>
        <Person x={76} y={296} h={176} who="sora" armL={-20} armR={14} mouth="smile" seed={130} />
        <Person x={238} y={294} h={170} who="mei" armL={-60} armR={14} mouth="open" seed={131} />
        <Alien x={330} y={292} h={118} kind="pip" hat={<ChefHat seed={2705} />} armL={-20} armR={20} mouth="smile" seed={132} />
        <Alien x={432} y={292} h={130} kind="zib" flip armL={160} animL="pc-wave" armR={-20} mouth="open" bow={C.red} seed={133} />
        <Alien x={536} y={292} h={116} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={134} />
      </> },
      { z: 0.9, node: <><Desk x={-14} y={252} w={130} seed={2706} /><Desk x={474} y={256} w={150} seed={2707} /></> },
    ] },
    /* 2 · mother, the pilot */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F6E7C8', 2710, [214, 96]) },
      peek(272, 262),
      { z: 0, node: <>
        <Alien x={58} y={298} h={146} kind="zib" armR={-100} mouth="open" bow={C.red} seed={135} />
        <Person x={254} y={304} h={160} who="mei" flip armL={-40} armR={14} mouth="smile" seed={136} />
      </> },
      { z: 0.3, node: <Easel x={156} y={214} w={88} h={112} floor={300} seed={2720}><FamCard x={156} y={214} w={88} h={112} label="MOTHER" mat="#BFE3F5" seed={2721}><Alien x={-9} y={38} h={72} kind="zib" hat={<PilotCap seed={2722} />} bow={C.pink2} armL={160} armR={-160} mouth="smile" boil={false} seed={137} /></FamCard></Easel> },
      { z: 0.9, node: <Desk x={-20} y={284} w={340} seed={2723} /> },
    ] },
    /* 3 · Pip's grandfather, the comedian */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F3E3F7', 2730)}<Poster x={150} y={196} w={92} h={104} c="#FFFDF6" seed={2735}><g transform="translate(0 8) scale(0.62)"><GrandpaFace seed={2736} /></g></Poster></> },
      peek(254, 268),
      { z: 0, node: <>
        <Person x={62} y={304} h={178} who="sora" armL={-40} armR={14} mouth="open" seed={138} />
        <Alien x={238} y={300} h={130} kind="pip" flip hat={<ChefHat seed={2737} />} armL={12} armR={-100} mouth="open" seed={139} />
      </> },
      { z: 0.9, node: <Desk x={-20} y={288} w={340} seed={2738} /> },
    ] },
    /* 4 · "Can he see me?" seven eyes */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#FBE4D8', 2740, [214, 100]) },
      peek(44, 274),
      { z: 0, node: <>
        <Person x={54} y={304} h={178} who="sora" armL={-40} armR={14} mouth="o" look={-8} seed={140} />
        <Alien x={256} y={300} h={130} kind="pip" flip hat={<ChefHat seed={2741} />} armL={160} animL="pc-wave" armR={-20} mouth="open" seed={141} />
      </> },
      { z: 0.3, node: <Easel x={156} y={214} w={88} h={112} floor={300} seed={2745}><FamCard x={156} y={214} w={88} h={112} label="GRANDFATHER" mat="#E8D7F5" seed={2746}><GrandpaFace seed={2747} /></FamCard></Easel> },
      { z: 0.9, node: <Desk x={-20} y={288} w={340} seed={2748} /> },
    ] },
    /* 5 · shy Blorp hides behind his desk */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#DDF0DD', 2750, [214, 70]) },
      peek(260, 268),
      { z: 0, node: <>
        <Alien x={50} y={296} h={146} kind="zib" armR={-100} mouth="open" bow={C.red} seed={142} />
        <Alien x={156} y={300} h={124} kind="blorp" look={-6} armL={-70} armR={70} mouth="smile" seed={143} />
        <Alien x={256} y={296} h={126} kind="pip" flip hat={<ChefHat seed={2751} />} armL={-20} armR={20} mouth="o" seed={144} />
        <Heart x={188} y={150} s={0.9} cls="pc-twinkle" /><Heart x={130} y={140} s={0.7} cls="pc-twinkle2" c="#F7A1B6" />
      </> },
      { z: 0.9, node: <Desk x={92} y={242} w={128} seed={2752} /> },
    ] },
    /* 6 · why? a kind cook */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F9E8C8', 2760)}<P d={rr(-40, 262, 680, 100, 0, 2761)} c="#E9D3A8" />
        <WhiteBoard x={330} y={132} w={180} h={64} t="HEROES!" seed={2762} />
        <Window x={36} y={84} w={90} h={64} seed={2763}><rect x={36} y={84} width={90} height={64} fill="#CDEBF8" /><Tsukuba x0={26} x1={140} y={152} h={38} seed={2764} /></Window></> },
      peek(38, 274),
      { z: 0, node: <>
        <Person x={76} y={296} h={176} who="mei" armL={-60} armR={14} mouth="open" seed={145} />
        <Person x={148} y={298} h={172} who="sora" armL={-20} armR={14} mouth="smile" seed={146} />
        <Alien x={254} y={294} h={120} kind="blorp" armL={-60} armR={20} mouth="open" seed={147} />
        <Heart x={238} y={150} s={0.9} cls="pc-twinkle" /><Heart x={274} y={160} s={0.65} cls="pc-twinkle2" c="#F7A1B6" />
        <Alien x={400} y={294} h={124} kind="pip" flip hat={<ChefHat seed={2765} />} armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={148} />
        <Alien x={506} y={294} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" bow={C.red} seed={149} />
      </> },
      { z: 0.9, node: <><Plant x={34} y={316} s={1.3} seed={2766} /><Plant x={580} y={318} s={1.2} seed={2767} /></> },
    ] },
  ],

  /* ===== Comic 15 · NH5 Unit 3 "Can Blorp Play Dodgeball?" (Zib can't catch, Pip can't run, Blorp sees every ball) ===== */
  'alien-dodgeball': [
    /* 1 · arriving in the gym */
    { ...WIDE, layers: [
      { z: -1, node: gymBg(600, 300, 2800, [300, 84]) },
      peek(14, 268),
      { z: 0, node: <>
        <Person x={104} y={298} h={170} who="mei" armL={-20} armR={14} mouth="smile" seed={150} />
        <Person x={228} y={300} h={176} who="sora" armL={-40} armR={14} mouth="open" seed={151} holdL={<DBall x={2} y={-42} r={13} seed={2820} />} />
        <Alien x={414} y={296} h={130} kind="zib" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" bow={C.red} seed={152} />
        <Alien x={494} y={296} h={118} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={153} />
        <Alien x={564} y={296} h={112} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={154} />
      </> },
      { z: 0.9, node: ballPile(-4, 292, 2830) },
    ] },
    /* 2 · Zib can't catch: BONK */
    { ...SQ, layers: [
      { z: -1, node: <>{gymBg(300, 300, 2840)}<Hoop x={120} y={132} s={0.95} seed={2845} /></> },
      peek(254, 268),
      { z: 0, node: <>
        <Person x={58} y={300} h={172} who="mei" armL={-80} armR={14} mouth="open" seed={155} />
        <Alien x={226} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="o" look={10} bow={C.red} seed={156} />
        <DBall x={196} y={176} r={13} seed={2846} /><Burst x={176} y={156} r={17} c={C.yellow} t="BONK!" ts={7} seed={2847} />
      </> },
      { z: 0.9, node: ballPile(236, 292, 2848) },
    ] },
    /* 3 · Pip catches well, can't run */
    { ...SQ, layers: [
      { z: -1, node: <>{gymBg(300, 300, 2850)}<Poster x={146} y={176} w={64} h={38} c="#FFFDF6" seed={2855}><Txt x={0} y={5} s={13} t="PE" c={C.navy} /></Poster></> },
      peek(50, 256),
      { z: 0, node: <>
        <Person x={56} y={302} h={176} who="sora" armL={-30} armR={14} mouth="open" seed={157} />
        <Alien x={226} y={300} h={142} kind="pip" flip armL={-70} armR={70} mouth="open" seed={158} holdL={<DBall x={0} y={-48} r={12} seed={2856} />} />
      </> },
      { z: 0.9, node: ballPile(-6, 294, 2858) },
    ] },
    /* 4 · Blorp can't play */
    { ...SQ, layers: [
      { z: -1, node: <>{gymBg(300, 300, 2860)}<Hoop x={54} y={116} s={1} seed={2865} /></> },
      peek(254, 274),
      { z: 0, node: <>
        <Person x={58} y={302} h={174} who="mei" armL={-60} armR={14} mouth="open" seed={159} />
        <Alien x={228} y={298} h={120} kind="blorp" flip armL={14} armR={-14} mouth="sad" seed={160} />
        <DBall x={150} y={288} r={12} seed={2866} />
      </> },
      { z: 0.9, node: ballPile(236, 296, 2868) },
    ] },
    /* 5 · balls everywhere: Blorp sees them all */
    { ...SQ, layers: [
      { z: -1, node: <>{gymBg(300, 300, 2870)}</> },
      peek(254, 262),
      { z: 0, node: <>
        <Alien x={40} y={300} h={124} kind="zib" armL={14} armR={-14} mouth="o" bow={C.red} seed={161} />
        <Alien x={264} y={298} h={118} kind="pip" flip armL={14} armR={-14} mouth="o" seed={162} />
        <Alien x={150} y={300} h={126} kind="blorp" look={-8} armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={163} />
        <Whoosh x={96} y={196} len={22} rot={-10} /><DBall x={104} y={196} r={13} seed={2871} />
        <Whoosh x={238} y={152} len={22} rot={8} /><DBall x={214} y={152} r={13} seed={2872} />
        <DBall x={72} y={262} r={12} seed={2873} />
      </> },
      { z: 0.9, node: ballPile(-2, 296, 2874) },
    ] },
    /* 6 · Blorp is a star */
    { ...WIDE, layers: [
      { z: -1, node: gymBg(600, 300, 2880, [250, 84]) },
      peek(566, 268),
      { z: 0, node: <>
        <Person x={72} y={298} h={176} who="sora" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={164} />
        <Person x={150} y={300} h={170} who="mei" armL={-20} armR={14} mouth="smile" seed={165} />
        <Alien x={304} y={298} h={126} kind="blorp" armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={166} />
        <Heart x={268} y={156} s={0.9} cls="pc-twinkle" /><Heart x={340} y={162} s={0.7} cls="pc-twinkle2" c="#F7A1B6" />
        <Alien x={430} y={296} h={118} kind="pip" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={167} />
        <Alien x={512} y={296} h={130} kind="zib" flip armL={-60} armR={14} mouth="open" bow={C.red} seed={168} holdL={<DBall x={2} y={-44} r={12} seed={2886} />} />
        <DBall x={378} y={288} r={13} seed={2887} />
      </> },
      { z: 0.9, node: <>{ballPile(556, 292, 2888)}</> },
    ] },
  ],
  'alien-peru': [
    /* 1 · inside the UFO, over South America */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#4A5A82', 3000)}<P d={rr(-40, 262, 680, 100, 0, 3001)} c="#33415F" /></> },
      { z: -0.8, node: <Window x={150} y={34} w={320} h={142} seed={3002}>
        <rect x={150} y={34} width={320} height={142} fill="#BFE3F5" />
        <Tsukuba x0={140} x1={480} y={176} h={74} c="#9A97CF" seed={3003} />
        <g className="pc-drift"><Cloud x={220} y={70} s={0.8} seed={3004} /></g><g className="pc-drift2"><Cloud x={400} y={92} s={0.6} seed={3005} /></g>
        <P d={band(140, 480, 160, 5, 3, 200, 3006)} c="#7DB868" /></Window> },
      { z: -0.55, node: <SAMap x={70} y={160} s={0.62} seed={3007} /> },
      peek(548, 250),
      { z: 0, node: <>
        <Alien x={290} y={298} h={118} kind="pip" armL={-30} armR={30} mouth="open" seed={301} />
        <Alien x={462} y={298} h={132} kind="zib" flip armR={-100} mouth="open" bow={C.red} seed={302} />
        <Alien x={556} y={298} h={108} kind="blorp" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={303} />
      </> },
      { z: 0.9, node: <><P d={rr(-30, 272, 400, 50, 8, 3008)} c="#3B4A70" sh />{[20, 60, 100, 140].map((lx, i) => <g key={i} className={i % 2 ? 'pc-twinkle' : 'pc-twinkle2'}><circle cx={lx} cy={288} r={4.5} fill={[C.yellow, C.pink2, C.green, C.sky2][i]} /></g>)}</> },
    ] },
    /* 2 · Machu Picchu */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CFE9F7" /><Cloud x={80} y={70} s={0.7} seed={3010} cls="pc-drift" /></> },
      { z: -0.8, node: <MachuPicchu x={198} y={262} s={0.78} seed={3011} /> },
      { z: -0.55, node: <P d={band(-40, 340, 252, 4, 3, 340, 3012)} c={C.grass} /> },
      peek(140, 262),
      { z: 0, node: <>
        <Alien x={52} y={298} h={138} kind="zib" armL={-30} armR={30} mouth="open" seed={304} />
        <Alien x={128} y={298} h={110} kind="pip" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={305} />
      </> },
      bushFg(300, 3013),
    ] },
    /* 3 · the llama chews Zib's antenna */
    { ...SQ, layers: [
      ...parkBg(300, '#DDEEF7', 3020, [-60, 140]),
      peek(200, 286),
      { z: 0, node: <>
        <Alien x={44} y={298} h={106} kind="blorp" armL={-30} armR={30} mouth="o" seed={306} />
        <Alien x={196} y={298} h={126} kind="zib" mouth="o" armL={-60} armR={60} seed={307} />
        <Llama x={126} y={298} s={1} chew seed={3021} />
        <Burst x={262} y={214} r={26} t="CHOMP!" ts={10} seed={3022} />
      </> },
      bushFg(300, 3023),
    ] },
    /* 4 · Bolivia is next to Peru */
    { ...WIDE, layers: [
      ...parkBg(600, '#F9E3C0', 3030, [330, 590]),
      { z: -0.4, node: <UFO x={70} y={206} s={0.8} seed={3031} /> },
      { z: -0.35, node: <SAMap x={300} y={148} s={0.78} seed={3032} /> },
      { z: 0.48, node: <LlamaNeck x={566} y={238} s={1} flip seed={3033} /> },
      { z: 0.5, node: <LlamaHead x={566} y={238} s={1} flip wide seed={3033} /> },
      peek(464, 268),
      { z: 0, node: <>
        <Alien x={226} y={296} h={112} kind="pip" armL={-30} armR={30} mouth="open" seed={308} />
        <Alien x={382} y={296} h={130} kind="zib" flip armR={-100} mouth="open" bow={C.red} seed={309} />
        <Alien x={470} y={296} h={106} kind="blorp" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={310} />
      </> },
      { z: 0.9, node: <><Rock x={566} y={296} rx={52} ry={38} seed={3034} /><P d={blob(-6, 322, 70, 26, 3035, 0.1)} c={C.leaf} sh /></> },
    ] },
    /* 5 · Uyuni: the sky in the water */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={196} fill="#BFE3F5" /><g className="pc-drift"><Cloud x={60} y={64} s={0.6} seed={3040} /></g>
        <rect x={-40} y={156} width={380} height={200} fill="#B6DDF1" />
        <g transform="translate(0 312) scale(1 -1)" opacity={0.5}><Cloud x={60} y={64} s={0.6} seed={3040} /></g></> },
      { z: -0.8, node: <>
        <Tsukuba x0={-30} x1={330} y={156} h={34} c="#9A97CF" seed={3041} />
        <g transform="translate(0 312) scale(1 -1)" opacity={0.4}><Tsukuba x0={-30} x1={330} y={156} h={34} c="#9A97CF" seed={3041} /></g>
        <rect x={-40} y={155} width={380} height={2} fill="#fff" opacity={0.9} /></> },
      { z: -0.55, node: <g className="pc-waves">{[[60, 246, 44], [180, 262, 56], [250, 238, 36], [110, 282, 50]].map(([wx, wy, ww], i) => <path key={i} d={`M${wx - ww / 2} ${wy}Q${wx} ${wy - 3} ${wx + ww / 2} ${wy}`} stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.8} />)}</g> },
      peek(230, 256),
      { z: 0, node: <>
        <g transform="translate(0 444) scale(1 -1)" opacity={0.5}>
          <Alien x={74} y={222} h={84} kind="zib" mouth="open" bow={C.red} armL={-30} armR={30} seed={311} />
          <Alien x={142} y={222} h={74} kind="pip" mouth="smile" armL={-30} armR={30} seed={312} />
          <Alien x={222} y={222} h={80} kind="blorp" mouth="open" armL={160} armR={-14} seed={313} />
        </g>
        <Alien x={74} y={222} h={84} kind="zib" mouth="open" bow={C.red} armL={-30} armR={30} seed={311} />
        <Alien x={142} y={222} h={74} kind="pip" mouth="smile" armL={-30} armR={30} seed={312} />
        <Alien x={222} y={222} h={80} kind="blorp" mouth="open" armL={160} animL="pc-wave" armR={-14} seed={313} />
      </> },
      { z: 0.9, node: <><P d={blob(20, 318, 60, 22, 3042, 0.12)} c="#FFFFFF" sh /><P d={blob(292, 322, 56, 20, 3043, 0.12)} c="#F2FAFF" sh /></> },
    ] },
    /* 6 · home: the llama is in the UFO */
    { ...WIDE, layers: [
      ...parkBg(600, '#F9D9B0', 3050, [10, 250], 0.55),
      { z: -0.3, node: <UFO x={512} y={168} s={1.3} seed={3051} /> },
      { z: -0.25, node: <LlamaHead x={512} y={134} s={0.62} wide antenna chew seed={3052} /> },
      peek(236, 256),
      { z: 0, node: <>
        <Alien x={76} y={296} h={118} kind="pip" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={314} />
        <Alien x={222} y={296} h={132} kind="zib" mouth="smile" bow={C.red} armL={-30} armR={30} seed={315} />
        <Alien x={448} y={296} h={112} kind="blorp" armR={-130} armL={-14} mouth="o" seed={316} />
      </> },
      bushFg(600, 3053),
    ] },
  ],
  'alien-kerala': [
    /* 1 · the houseboat */
    { ...WIDE, layers: [
      { z: -1, node: schoolBg(600, 300, '#F6E7C8', 3100, [470, 88]) },
      peek(512, 244),
      { z: 0, node: <>
        <Alien x={80} y={294} h={130} kind="zib" mouth="open" bow={C.red} armL={-30} armR={30} seed={321} />
        <Alien x={156} y={294} h={110} kind="pip" mouth="smile" armL={-20} armR={20} seed={322} />
        <Person x={310} y={292} h={170} who="mei" armL={-20} armR={14} mouth="open" seed={323} />
        <Person x={500} y={296} h={172} who="sora" flip armR={-14} armL={-20} mouth="smile" seed={324} />
      </> },
      { z: 0.9, node: <Desk x={218} y={256} w={190} seed={3101} /> },
      { z: 0.95, node: <Houseboat x={312} y={250} s={1.1} seed={3102} /> },
    ] },
    /* 2 · Kerala is in south India */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F6E7C8', 3110, [214, 40]) },
      { z: -0.55, node: <IndiaMap x={146} y={216} s={0.9} seed={3111} /> },
      peek(44, 250),
      { z: 0, node: <>
        <Alien x={50} y={298} h={118} kind="pip" mouth="open" armL={-30} armR={30} seed={325} />
        <Person x={246} y={304} h={158} who="mei" flip armR={-100} armL={-20} mouth="open" seed={326} />
      </> },
      { z: 0.9, node: <Desk x={-20} y={286} w={340} seed={3112} /> },
    ] },
    /* 3 · snake boats! */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F6E7C8', 3120, [214, 40]) },
      peek(152, 244),
      { z: 0, node: <>
        <Alien x={56} y={296} h={124} kind="blorp" armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="o" seed={327} />
        <Person x={246} y={304} h={160} who="mei" flip armR={-100} armL={-20} mouth="smile" seed={328} />
      </> },
      { z: 0.9, node: <Desk x={-20} y={264} w={340} seed={3121} /> },
      { z: 0.95, node: <><SnakeBoat x={170} y={258} s={0.62} seed={3122} /><SnakeBoat x={170} y={284} s={0.5} rot={0} seed={3123} /></> },
    ] },
    /* 4 · the Peru hat */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F6E7C8', 3130, [30, 36]) },
      { z: -0.55, node: <><Shelf x={96} y={178} w={104} h={6} seed={3131} /><Houseboat x={150} y={176} s={0.5} seed={3132} /></> },
      peek(236, 262),
      { z: 0, node: <>
        <Alien x={58} y={298} h={116} kind="pip" mouth="open" armL={-30} armR={30} seed={329} />
        <Alien x={224} y={298} h={134} kind="zib" hat={<Chullo seed={3133} />} mouth="open" armL={-30} armR={30} seed={330} />
      </> },
      { z: 0.9, node: <P d={blob(150, 330, 90, 26, 3134, 0.1)} c={C.leaf} sh /> },
    ] },
    /* 5 · a present for Blorp */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F6E7C8', 3140, [214, 40]) },
      peek(92, 244),
      { z: 0, node: <>
        <Alien x={70} y={298} h={122} kind="blorp" armL={-40} armR={14} mouth="open" seed={331} holdL={<SnakeBoat x={4} y={-46} s={0.3} seed={3141} />} />
        <Person x={238} y={304} h={162} who="mei" flip armR={-100} armL={-20} mouth="smile" seed={332} />
        <Heart x={142} y={196} s={0.9} cls="pc-twinkle" /><Heart x={176} y={206} s={0.65} cls="pc-twinkle2" c="#F7A1B6" />
      </> },
      { z: 0.9, node: <Desk x={-20} y={288} w={340} seed={3142} /> },
    ] },
    /* 6 · goodbye, UFO */
    { ...WIDE, layers: [
      ...parkBg(600, '#CFE9F7', 3150, [330, 590]),
      { z: -0.35, node: <UFO x={380} y={134} s={1.0} beam seed={3151} /> },
      peek(464, 262),
      { z: 0, node: <>
        <Person x={90} y={296} h={172} who="mei" armL={160} animL="pc-wave" armR={-14} mouth="open" seed={333} />
        <Alien x={290} y={296} h={130} kind="zib" mouth="open" bow={C.red} hat={<Chullo seed={3152} />} armL={-40} armR={14} seed={334} holdL={<Houseboat x={2} y={-38} s={0.38} seed={3153} />} />
        <Alien x={370} y={296} h={112} kind="pip" mouth="smile" armL={-40} armR={14} seed={335} holdL={<SnakeBoat x={2} y={-44} s={0.3} seed={3154} />} />
        <Alien x={452} y={296} h={112} kind="blorp" mouth="open" armL={130} animL="pc-cheer" armR={-14} seed={336} holdL={<SnakeBoat x={-42} y={-86} s={0.3} rot={-30} seed={3155} />} />
      </> },
      bushFg(600, 3156),
    ] },
  ],
  /* ===== comic 18 (v46): Kiki's Daily Schedule (ES Grade 6 Unit 2) ===== */
  'kiki-schedule': [
    /* 1 · Monday morning: Mr. Fox's class, Kiki sleeps at her desk */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 6000, [26, 66])}
        <WhiteBoard x={332} y={100} w={168} h={56} t="DAILY SCHEDULE" t2="Monday" seed={6004} />
        <WallClock x={560} y={52} r={22} h={8} m={30} seed={6005} /></> },
      peek(284, 262),
      { z: 0, node: <>
        <Animal x={44} y={296} h={118} kind="rabbit" armL={-20} armR={14} mouth="smile" seed={201} />
        <Animal x={186} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={202} />
        <Animal x={290} y={296} h={170} kind="tiger" armL={-20} armR={14} mouth="smile" seed={203} />
        <Animal x={376} y={296} h={146} kind="panda" armL={-20} armR={14} mouth="smile" seed={204} />
        <Animal x={500} y={300} h={150} kind="koala" sleep look={22} armL={-20} armR={12} mouth="flat" seed={205} />
        <g className="pc-pop"><Txt x={546} y={150} s={16} t="Z" c="#6A67B5" /><Txt x={562} y={134} s={12} t="z" c="#6A67B5" /></g>
      </> },
      { z: 0.9, node: <Desk x={436} y={240} w={150} seed={6006} /> },
    ] },
    /* 2 · sunrise: Tora stretches (six), Pan yawns (seven), alarm clock on a stump */
    { ...SQ, layers: [
      ...parkBg(300, '#FFE9C4', 6020, [90, 270]),
      { z: -0.95, node: <Sun x={240} y={172} r={22} seed={6024} /> },
      peek(152, 262),
      { z: 0, node: <>
        <Animal x={72} y={298} h={176} kind="tiger" armL={160} armR={-160} mouth="open" seed={210} />
        <Animal x={232} y={298} h={128} kind="panda" armL={-30} armR={14} mouth="o" look={6} seed={211} />
      </> },
      { z: 0.3, node: <><Stump x={150} y={300} s={1.2} seed={6025} /><AlarmClock x={150} y={272} s={0.85} seed={6026} /></> },
      bushFg(300, 6027),
    ] },
    /* 3 · ten o'clock: Pan eats lunch at his desk */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 6040, [196, 50])}<WallClock x={104} y={112} r={24} h={10} m={0} seed={6045} /></> },
      peek(56, 262),
      { z: 0, node: <>
        <Animal x={64} y={298} h={118} kind="rabbit" armL={-20} armR={-160} animR="pc-point" mouth="o" seed={220} />
        <Animal x={228} y={300} h={150} kind="panda" armL={-40} armR={40} mouth="smile" seed={221} />
      </> },
      { z: 0.9, node: <Desk x={150} y={252} w={190} seed={6047} /> },
      { z: 0.95, node: <Bento x={218} y={248} s={1.7} seed={6048} /> },
    ] },
    /* 4 · Cam: homework at five, dishes at six */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 6060, [214, 22])}</> },
      peek(104, 250),
      { z: 0, node: <>
        <Animal x={62} y={298} h={176} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={230} />
        <Animal x={238} y={298} h={162} kind="camel" scarf="#D9443B" armL={-20} armR={14} mouth="smile" seed={231} />
      </> },
      { z: 0.9, node: <Desk x={150} y={266} w={190} seed={6061} /> },
      { z: 0.95, node: <><Plate x={196} y={262} s={0.8} seed={6062} /><Plate x={196} y={256} s={0.8} seed={6063} /><Plate x={196} y={250} s={0.8} seed={6064} /><Book x={262} y={252} w={34} h={14} c={C.blue} seed={6065} /></> },
    ] },
    /* 5 · Kiki goes to bed in the morning */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#DCEBF7', 6080)}<P d={rr(-40, 256, 380, 90, 0, 6081)} c="#D9B98C" />
        <Window x={186} y={22} w={74} h={62} seed={6082}><rect x={186} y={22} width={74} height={62} fill="#CFEAFB" /><Sun x={236} y={44} r={14} seed={6083} /><Tsukuba x0={176} x1={270} y={90} h={30} seed={6084} /></Window>
        <WallClock x={112} y={98} r={20} h={8} m={0} seed={6085} /></> },
      peek(38, 250),
      { z: -0.1, node: <><Bedframe x={160} y={160} w={136} h={110} seed={6082} /><Pillow x={232} y={216} w={66} seed={6086} /></> },
      { z: 0, node: <>
        <Animal x={62} y={298} h={176} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={240} />
        <Animal x={232} y={300} h={118} kind="koala" sleep look={-8} armL={-20} armR={12} mouth="smile" seed={241} />
        <g className="pc-pop"><Txt x={270} y={180} s={15} t="Z" c="#6A67B5" /><Txt x={284} y={164} s={11} t="z" c="#6A67B5" /></g>
      </> },
      { z: 0.4, node: <Blanket x={152} y={238} w={150} h={64} seed={6087} /> },
      { z: 0.9, node: <Bedframe x={146} y={268} w={160} h={44} seed={6088} /> },
    ] },
    /* 6 · 8 p.m.: night, Kiki wakes up ("Good morning!") */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#1F2A4D" />{starsBg(600, 300, 6100, 16)}<Moon x={534} y={62} r={26} seed={6101} /></> },
      { z: -0.8, node: <><Tsukuba x0={140} x1={420} y={214} h={90} c="#3A4A7A" seed={6102} /><P d={band(-40, 640, 206, 7, 2, 340, 6103)} c="#2E5B4E" /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 244, 4, 3, 340, 6104)} c="#3F7A5C" /><Pine x={34} y={250} s={1.1} seed={6105} /><Pine x={572} y={254} s={1.2} seed={6106} /></> },
      peek(434, 238),
      { z: 0.3, node: <><Firefly x={120} y={170} r={3} /><Firefly x={340} y={200} r={2.6} cls="pc-twinkle2" /><Firefly x={430} y={160} r={3} /><Firefly x={200} y={232} r={2.4} cls="pc-twinkle2" /></> },
      { z: 0, node: <>
        <Animal x={64} y={298} h={116} kind="rabbit" armL={-40} armR={14} mouth="smile" seed={250} holdL={<Lantern x={2} y={-40} s={0.9} seed={6110} />} />
        <Animal x={150} y={298} h={140} kind="panda" armL={-20} armR={14} mouth="o" seed={251} />
        <Animal x={282} y={298} h={160} kind="koala" armL={160} armR={-160} mouth="open" seed={252} />
        <Animal x={480} y={298} h={158} kind="tiger" flip armL={150} animL="pc-wave" armR={-14} mouth="open" seed={253} holdR={<Lantern x={-2} y={-40} s={0.9} seed={6111} />} />
      </> },
      { z: 0.9, node: <Log x={206} y={314} w={150} seed={6112} /> },
    ] },
  ],
  /* ===== comic 19 (v46): Pan's Big Weekend (ES Grade 6 Unit 3) ===== */
  'pan-weekend': [
    /* 1 · Monday: "How was your weekend?" */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 6200, [270, 20])}<P d={rr(384, 84, 128, 24, 4, 6205)} c={C.yellow} sh /><Txt x={448} y={101} s={13} t="MY WEEKEND" c={C.navy} /></> },
      peek(290, 250),
      { z: 0, node: <>
        <Animal x={86} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={14} armR={-14} mouth="open" seed={260} />
        <Animal x={250} y={296} h={152} kind="tiger" armL={110} armR={-110} mouth="open" seed={261} />
        <Animal x={352} y={298} h={118} kind="rabbit" armL={-20} armR={14} mouth="smile" seed={262} />
        <Animal x={440} y={296} h={146} kind="panda" armL={-40} armR={40} mouth="smile" seed={263} />
        <Animal x={546} y={300} h={140} kind="koala" sleep look={20} armL={-20} armR={12} mouth="flat" seed={264} />
      </> },
      { z: 0.9, node: <><Desk x={486} y={246} w={130} seed={6206} /><Desk x={-16} y={260} w={70} seed={6207} /></> },
    ] },
    /* 2 · the aquarium: a big shark */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#27375E" />
        <Aquarium x={8} y={36} w={284} h={206} seed={6220}><Jelly x={150} y={84} s={1.1} seed={6221} /><MiniFish x={58} y={206} s={0.9} c={C.orange} seed={6222} /><MiniFish x={262} y={214} s={0.8} c={C.yellow} flip seed={6223} /></Aquarium></> },
      { z: -0.5, node: <><P d={rr(-40, 244, 380, 100, 0, 6224)} c="#3A4260" /></> },
      { z: -0.3, node: <Shark x={150} y={170} s={1.0} seed={6225} /> },
      peek(248, 256),
      { z: 0, node: <>
        <Animal x={56} y={298} h={168} kind="tiger" armL={14} armR={-100} animR="pc-point" mouth="o" seed={270} />
        <Animal x={252} y={300} h={104} kind="rabbit" flip armL={150} armR={-150} mouth="open" seed={271} />
      </> },
      { z: 0.9, node: <><P d={rr(-10, 262, 320, 7, 2, 6226)} c="#C9CED9" sh />{[10, 80, 150, 220, 290].map(px => <P key={px} d={rr(px - 3, 262, 6, 38, 2, 6227 + px)} c="#B3BAC8" />)}</> },
    ] },
    /* 3 · the park: shaved ice and tag */
    { ...SQ, layers: [
      ...parkBg(300, '#CFE9F7', 6240, [100, 270]),
      { z: -0.95, node: <Sun x={254} y={60} r={22} seed={6244} /> },
      { z: -0.45, node: <Tree x={150} y={252} s={0.6} seed={6245} /> },
      peek(224, 274),
      { z: 0, node: <>
        <Animal x={70} y={298} h={158} kind="camel" scarf="#D9443B" armL={-40} armR={14} mouth="open" seed={280} holdL={<ShavedIce x={2} y={-38} s={1.1} seed={6246} />} />
        <Animal x={238} y={300} h={108} kind="rabbit" flip armL={150} armR={-150} mouth="open" seed={281} />
        <Whoosh x={290} y={262} len={26} rot={0} />
      </> },
      bushFg(300, 6247),
    ] },
    /* 4 · Pan's feast: chicken, a hamburger and ten cream puffs */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#FBE6D0', 6260)}<P d={rr(-40, 258, 380, 90, 0, 6261)} c="#D9B98C" /></> },
      peek(20, 262),
      { z: 0, node: <>
        <Animal x={64} y={300} h={160} kind="tiger" armL={110} armR={-110} mouth="o" seed={290} />
        <Animal x={226} y={300} h={150} kind="panda" armL={-40} armR={40} mouth="smile" seed={291} />
      </> },
      { z: 0.9, node: <Table x={-10} y={246} w={320} seed={6262} /> },
      { z: 0.95, node: <>
        <Plate x={60} y={250} s={1.1} seed={6263} /><Burger x={60} y={248} s={0.95} seed={6264} />
        <Plate x={150} y={250} s={1.7} seed={6265} /><PuffPile x={150} y={246} s={0.9} seed={6266} />
        <Plate x={250} y={250} s={1.1} seed={6267} /><Drumstick x={238} y={240} s={0.95} rot={-20} seed={6268} /><Drumstick x={260} y={242} s={0.95} rot={12} seed={6269} />
      </> },
    ] },
    /* 5 · Kiki's bed: a dream parfait */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#DCEBF7', 6280)}<P d={rr(-40, 256, 380, 90, 0, 6281)} c="#D9B98C" /></> },
      peek(56, 262),
      { z: -0.1, node: <><Bedframe x={160} y={160} w={136} h={110} seed={6282} /><Pillow x={232} y={216} w={66} seed={6283} /></> },
      { z: 0, node: <>
        <Animal x={232} y={300} h={118} kind="koala" sleep look={-8} armL={-20} armR={12} mouth="smile" seed={300} />
        <Animal x={62} y={298} h={124} kind="panda" armL={-40} armR={40} mouth="o" seed={301} />
      </> },
      { z: 0.1, node: <DreamCloud x={236} y={104} s={1} seed={6284}><Parfait x={0} y={30} s={0.5} seed={6285} /></DreamCloud> },
      { z: 0.4, node: <Blanket x={152} y={238} w={150} h={64} seed={6286} /> },
      { z: 0.9, node: <Bedframe x={146} y={268} w={160} h={44} seed={6287} /> },
    ] },
    /* 6 · the schoolyard: "I played with my food" + soccer next weekend */
    { ...WIDE, layers: [
      ...parkBg(600, '#CFE9F7', 6300, [330, 590]),
      { z: -0.4, node: <Goal x={548} y={262} s={1.1} seed={6304} /> },
      peek(230, 286),
      { z: 0, node: <>
        <Animal x={80} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={310} />
        <g transform="translate(232 290) rotate(-90)"><Animal x={0} y={0} h={110} kind="koala" sleep armL={-20} armR={12} mouth="smile" seed={311} /></g>
        <Animal x={290} y={298} h={146} kind="panda" armL={-30} armR={30} mouth="smile" seed={312} hat={<PuffPile x={0} y={-14} s={0.5} seed={6305} />} />
        <Animal x={392} y={298} h={116} kind="rabbit" flip armL={150} armR={-150} mouth="open" seed={313} />
        <Animal x={470} y={298} h={172} kind="tiger" flip armL={-40} armR={14} mouth="open" seed={314} holdL={<Soccer x={2} y={-42} r={13} seed={6306} />} />
      </> },
      bushFg(600, 6307),
    ] },
  ],

  /* Grade 7 Unit 7 — present continuous. "It Is Raining on Our Tour" */
  'rain-tour': [
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#E7F3FA', 10)}
        <Window x={400} y={36} w={160} h={120} seed={11}>
          <rect x={400} y={36} width={160} height={120} fill="#B7D4E4" />
          <Rain seed={12} x={408} y={42} />
          <Tsukuba x0={390} x1={570} y={150} h={62} />
        </Window>
        <g transform="translate(70 70)"><P d={rr(-28, -22, 56, 44, 3, 13)} c={C.paper} sh /><Txt x={0} y={-6} s={8} t="SAT" c={C.red} /><Txt x={0} y={12} s={14} t="Online" /></g>
      </> },
      { z: -0.5, node: <>
        <P d={rr(-30, 236, 660, 90, 0, 14)} c={C.wood3} />
        <P d={rr(40, 168, 250, 16, 3, 15)} c={C.wood} sh />
        <P d={rr(70, 184, 12, 70, 2, 16)} c={C.wood2} /><P d={rr(250, 184, 12, 70, 2, 17)} c={C.wood2} />
      </> },
      peek(554, 280),
      { z: 0, node: <>
        <Person x={108} y={286} h={168} who="mei" armL={-36} armR={16} mouth="open" seed={1} />
        <Person x={360} y={288} h={164} who="sora" flip armL={158} animL="pc-wave" armR={12} mouth="open" seed={2} />
        <Laptop x={230} y={178} s={0.62} seed={18}>
          <P d={blob(0, -12, 10, 8, 19)} c={C.sea} /><Txt x={0} y={2} s={7} t="LIVE" c={C.red} />
        </Laptop>
      </> },
      { z: 0.95, node: <Plant x={560} y={308} s={1.35} seed={20} /> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={380} height={380} fill="#C5DFF0" />
        <Rain seed={21} />
        <Tsukuba x0={-20} x1={340} y={210} h={90} seed={22} />
        <Cloud x={70} y={48} s={0.7} seed={23} cls="pc-drift" />
      </> },
      peek(50, 166),
      { z: 0, node: <>
        <Person x={118} y={300} h={186} who="mei" armL={-130} armR={20} mouth="open" look={6} seed={3}
          holdL={<g transform="translate(-8 -108)"><P d={rr(-10, -8, 22, 16, 3, 24)} c={C.dark} sh /><P d={blob(2, -1, 5, 5, 25)} c={C.sky} /></g>} />
        <Person x={230} y={304} h={176} who="sora" flip armL={40} armR={-20} mouth="smile" seed={4} />
      </> },
      { z: 1, node: <>
        <P d={cut([[-30, -10], [78, -10], [86, 340], [-40, 340]], 26, 1)} c="#F4EFE4" sh o={0.2} />
        <P d={rr(-8, 40, 18, 70, 2, 27)} c={C.wood3} />
      </> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: room(300, 300, C.cream, 30) },
      { z: -0.35, node: <>
        <Laptop x={150} y={168} s={1.35} seed={31}>
          <rect x={-34} y={-28} width={68} height={34} fill="#F6E7D4" />
          <Person x={-8} y={4} h={28} who="mmom" armL={-20} armR={30} mouth="smile" boil={false} seed={5} />
          <P d={blob(16, -6, 6, 5, 32)} c={C.orange} />
          <Txt x={0} y={-22} s={6} t="MOM" c={C.red} />
        </Laptop>
      </> },
      peek(260, 280),
      { z: 0.15, node: <>
        <Person x={78} y={300} h={170} who="mei" armL={-20} armR={24} mouth="open" look={8} seed={6} />
        <Person x={200} y={302} h={150} who="sora" flip armL={20} mouth="o" seed={7} />
      </> },
      { z: 0.95, node: <g transform="translate(268 292)"><P d={cut([[-22, -16], [22, -16], [16, 18], [-16, 18]], 33, 0.6)} c={C.navy} sh /><P d={blob(0, -4, 10, 12, 34)} c={C.sky2} /></g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={200} fill="#C5DCEA" /><Rain seed={40} /><Cloud x={80} y={40} s={0.8} seed={41} cls="pc-drift" /><Cloud x={360} y={28} s={0.55} seed={42} cls="pc-drift2" /></> },
      { z: -0.72, node: <><Tsukuba x0={20} x1={220} y={150} h={70} seed={43} /><P d={band(-40, 660, 150, 6, 3, 200, 44)} c={C.olive} /></> },
      { z: -0.4, node: <>
        <House x={250} y={188} w={70} h={52} seed={45} /><House x={340} y={184} w={54} h={44} c="#F0D9B5" seed={46} />
        <P d={rr(430, 120, 130, 70, 3, 47)} c="#E8C9A0" sh /><P d={cut([[430, 120], [560, 120], [548, 108], [442, 108]], 48, 0.5)} c={C.red2} />
        <Txt x={495} y={150} s={11} t="MARKET" c={C.navy} />
        <P d={band(-40, 660, 196, 3, 2, 340, 49)} c="#D9C2A0" />
      </> },
      peek(488, 238),
      { z: 0.05, node: <>
        <g transform="translate(155 188)"><Umbrella x={0} y={0} s={0.8} seed={50} /></g>
        <g transform="translate(78 168)"><Umbrella x={0} y={0} s={0.5} c={C.yellow} seed={51} /></g>
        <Person x={155} y={292} h={150} who="mei" armL={150} animL="pc-cheer" mouth="open" seed={8} />
        <Person x={250} y={294} h={146} who="sora" flip armL={16} mouth="o" seed={9} />
        <Person x={78} y={268} h={100} who="kid1" armL={150} animL="pc-cheer" mouth="open" seed={10} />
        <g transform="translate(372 150)"><Umbrella x={0} y={0} s={0.55} c={C.blue} seed={53} /></g>
        <Person x={372} y={268} h={98} who="kid2" flip armL={-30} mouth="open" seed={13} />
        <g transform="translate(560 156)"><Umbrella x={0} y={0} s={0.5} c={C.pink2} seed={54} /></g>
        <Person x={560} y={270} h={94} who="kid1" armL={-30} mouth="open" seed={14} />
      </> },
      { z: 1, node: <g transform="translate(500 300)"><P d={cut([[-46, -70], [50, -70], [58, 8], [-54, 8]], 52, 1)} c="#C8975E" sh /><Txt x={0} y={-28} s={9} t="BOX" c="#8A6235" /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F6E7C8', 60)}
        <P d={rr(36, 36, 150, 110, 4, 61)} c={C.sky2} sh />
        <Randoseru x={78} y={90} s={0.42} seed={62} />
        <Book x={130} y={78} c={C.green} rot={-8} seed={63} />
        <P d={rr(150, 70, 22, 28, 2, 64)} c={C.green} sh />
      </> },
      { z: -0.45, node: <P d={rr(40, 150, 150, 130, 3, 65)} c="#8A5A3B" sh /> },
      peek(158, 238),
      { z: 0, node: <>
        <Person x={70} y={300} h={168} who="mei" armL={-30} mouth="flat" look={6} seed={11} />
        <Person x={230} y={302} h={164} who="sora" flip armL={150} animL="pc-point" mouth="open" seed={12} />
      </> },
      { z: 0.95, node: <g transform="translate(168 230) rotate(-6)"><P d={rr(-46, -28, 92, 40, 3, 66)} c={C.red} sh /><Txt x={0} y={-2} s={12} t="CLOSED" c="#fff" /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: room(300, 300, '#E7F3FA', 70) },
      { z: -0.4, node: <Laptop x={210} y={200} s={0.9} seed={71}><Person x={0} y={2} h={26} who="lina" armL={150} armR={-150} mouth="open" boil={false} seed={13} /></Laptop> },
      peek(176, 244),
      { z: 0, node: <>
        <Person x={96} y={300} h={176} who="mei" armL={-40} armR={20} mouth="open" seed={14} />
        <Person x={250} y={304} h={160} who="sora" flip armL={20} mouth="smile" seed={15} />
      </> },
      { z: 0.85, node: <g transform="translate(150 228)"><P d={cut([[-8, 20], [70, 8], [78, 28], [2, 40]], 74, 0.7)} c={C.paper} sh /><Tsukuba x0={4} x1={64} y={30} h={22} seed={75} /></g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, C.cream, 80)}
        <Window x={430} y={40} w={130} h={90} seed={81}><rect x={430} y={40} width={130} height={90} fill="#FBD3A8" /><g transform="translate(500 78)"><g className="pc-spin-slow"><P d={blob(0, 0, 12, 12, 82, 0.03, 14)} c={C.orange} /></g></g></Window>
      </> },
      { z: -0.45, node: <g transform="translate(250 150)">
        <P d={rr(-120, -70, 240, 150, 6, 83)} c={C.paper} sh />
        <P d={rr(-108, -58, 216, 126, 4, 84)} c="#FFF6D8" />
        <g transform="translate(-40 -10)"><g className="pc-spin-slow"><P d={blob(0, 0, 16, 16, 85, 0.03, 14)} c={C.yellow} /></g></g>
        <Tsukuba x0={20} x1={100} y={40} h={36} seed={86} />
        <Txt x={0} y={-40} s={16} t="TOMORROW" c={C.red} />
        <Txt x={10} y={58} s={11} t="sunny tour" c={C.navy} />
      </g> },
      peek(392, 286),
      { z: 0, node: <>
        <Person x={130} y={292} h={160} who="mei" armL={155} animL="pc-point" mouth="smile" seed={16} />
        <Person x={470} y={294} h={156} who="sora" flip armL={150} animL="pc-cheer" mouth="open" seed={17} />
      </> },
      { z: 1, node: <g transform="translate(430 300)"><P d={rr(-70, -36, 140, 40, 4, 87)} c={C.wood} sh /><Pencil x={-30} y={-48} rot={-20} seed={88} /><Pencil x={10} y={-52} rot={8} c={C.pink2} seed={89} /><Book x={40} y={-46} c={C.blue} rot={12} seed={90} /></g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={680} height={380} fill="#D7EEF8" />
        <g transform="translate(520 64)"><g className="pc-spin-slow"><P d={blob(0, 0, 22, 22, 91, 0.03, 14)} c={C.yellow} sh /></g></g>
        <path d="M80 90 Q 200 20, 320 90 Q 440 150, 560 70" fill="none" stroke="#F29B9B" strokeWidth={10} strokeLinecap="round" opacity={0.85} />
        <path d="M80 104 Q 200 36, 320 104 Q 440 162, 560 84" fill="none" stroke="#F6C84C" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
        <Cloud x={120} y={50} s={0.6} seed={92} cls="pc-drift" />
      </> },
      { z: -0.7, node: <><Tsukuba x0={300} x1={560} y={190} h={80} seed={93} /><P d={band(-40, 660, 186, 5, 3, 230, 94)} c={C.grass} /></> },
      peek(74, 250),
      { z: 0, node: <>
        <Person x={180} y={292} h={160} who="mei" armL={160} animL="pc-wave" mouth="open" seed={18} />
        <Person x={300} y={294} h={156} who="sora" armL={158} animL="pc-wave" mouth="open" seed={19} />
        <Laptop x={430} y={210} s={0.7} seed={95}><Txt x={0} y={-8} s={8} t="Hi!" c={C.blue} /></Laptop>
      </> },
      { z: 0.95, node: <><P d={blob(70, 268, 36, 28, 96, 0.12)} c={C.leaf} sh /><P d={blob(48, 252, 16, 14, 97)} c={C.leaf2} /></> },
    ] },
  ],

  /* Grade 8 Unit 4 — have to / must. "Shoes by the Door" */
  'shoes-off': [
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={360} height={380} fill="#E7D3B4" />
        <rect x={300} y={-40} width={380} height={380} fill="#F6EFE2" />
        <P d={rr(250, 40, 16, 230, 2, 300)} c={C.wood2} sh />
        <Window x={430} y={36} w={120} h={80} seed={301}><rect x={430} y={36} width={120} height={80} fill="#CDEBF8" /><Tsukuba x0={420} x1={560} y={112} h={48} /></Window>
      </> },
      { z: -0.5, node: <>
        <P d={rr(-20, 230, 340, 90, 0, 302)} c="#CDB892" />
        <P d={rr(300, 236, 340, 90, 0, 303)} c={C.wood3} />
        <P d={rr(40, 70, 150, 90, 4, 304)} c="#E8C9A0" sh />
      </> },
      peek(98, 244),
      { z: 0, node: <>
        <Person x={400} y={286} h={162} who="mmom" armL={-40} armR={20} mouth="open" seed={20} />
        <Person x={250} y={300} h={156} who="mei" armL={150} animL="pc-wave" mouth="smile" seed={21} />
        <Person x={520} y={292} h={150} who="lina" flip armL={-30} mouth="o" look={-4} seed={22} />
      </> },
      { z: 0.95, node: <g transform="translate(120 250)">
        <ShoeProp x={-20} y={0} rot={-20} seed={305} s={1.1} />
        <ShoeProp x={16} y={6} rot={12} c={C.red} seed={306} s={1.05} />
        <ShoeProp x={46} y={-2} rot={-8} c={C.navy} seed={307} />
      </g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: room(300, 300, '#F3E6D4', 310) },
      { z: -0.4, node: <>
        <Fridge x={150} y={40} seed={311} />
        {[[8, 16, 'Shoes'], [8, 40, 'Plates'], [8, 64, '9:00']].map(([x, y, t], i) => <g key={i} transform={`translate(${168 + Number(x)} ${58 + Number(y)}) rotate(${i - 1})`}><P d={rr(-16, -8, 36, 16, 2, 312 + i)} c={i === 1 ? C.yellow : C.paper} sh /><Txt x={2} y={3} s={6} t={String(t)} /></g>)}
      </> },
      peek(50, 256),
      { z: 0, node: <>
        <Person x={78} y={300} h={176} who="mei" armL={155} animL="pc-point" mouth="open" seed={23} />
        <Person x={230} y={304} h={170} who="lina" flip armL={-40} mouth="o" look={8} seed={24} />
      </> },
      { z: 0.95, node: <g transform="translate(78 268)"><P d={rr(-40, -18, 90, 28, 3, 316)} c={C.wood} sh /><P d={blob(8, -8, 10, 8, 317)} c={C.orange} /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F7E3D4', 320)}
        <P d={rr(150, 150, 130, 50, 8, 321)} c="#E7B89A" sh /><P d={rr(166, 138, 100, 22, 6, 322)} c="#F2C7AE" />
      </> },
      { z: -0.2, node: <Cat x={214} y={158} s={1.45} seed={323} /> },
      peek(68, 280),
      { z: 0, node: <>
        <Person x={100} y={300} h={176} who="lina" armL={-70} armR={10} mouth="smile" look={12} seed={25} />
        <Person x={250} y={302} h={168} who="mei" flip armL={158} animL="pc-wave" mouth="open" seed={26} />
      </> },
      { z: 1, node: <g transform="translate(40 290)"><P d={cut([[-28, -50], [36, -50], [40, 12], [-32, 12]], 324, 0.8)} c={C.wood3} sh /><P d={blob(4, -16, 16, 10, 325)} c={C.green2} /></g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: room(600, 300, '#F8EBD4', 330) },
      { z: -0.45, node: <>
        <P d={rr(40, 90, 250, 18, 3, 331)} c={C.wood} sh />
        <P d={rr(70, 108, 14, 80, 2, 332)} c={C.wood2} /><P d={rr(250, 108, 14, 80, 2, 333)} c={C.wood2} />
        <P d={rr(300, 40, 90, 70, 4, 334)} c="#D7EEF8" sh />
        <P d={band(300, 390, 70, 3, 2, 110, 335)} c={C.sea2} />
      </> },
      peek(182, 208),
      { z: 0, node: <>
        <Person x={120} y={286} h={160} who="mmom" armL={-50} mouth="smile" seed={27} />
        <Person x={230} y={292} h={156} who="mei" armL={20} mouth="open" seed={28} />
        <Person x={340} y={294} h={154} who="lina" flip armL={-80} mouth="smile" seed={29}
          holdL={<g transform="translate(8 -70)"><P d={blob(0, 0, 14, 6, 336)} c={C.white} sh /></g>} />
      </> },
      { z: 0.55, node: <>
        <P d={rr(80, 198, 28, 8, 2, 337)} c={C.white} sh /><P d={rr(120, 192, 28, 8, 2, 338)} c="#F7C9C4" sh /><P d={rr(160, 202, 28, 8, 2, 339)} c={C.sky2} sh />
      </> },
      { z: 1, node: <g transform="translate(490 230)"><P d={blob(0, 0, 36, 28, 340, 0.08)} c={C.orange} sh /><P d={blob(0, -8, 18, 14, 341)} c={C.yellow} /><Txt x={0} y={8} s={8} t="POT" c="#7A3A10" /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={380} height={380} fill="#D5E7EA" />
        {Array.from({ length: 20 }, (_, i) => <P key={i} d={rr((i % 5) * 62 - 10, Math.floor(i / 5) * 78 - 10, 58, 72, 4, 350 + i)} c="#E7F4F6" op={0.7} />)}
      </> },
      { z: -0.4, node: <>
        <P d={rr(150, 40, 120, 200, 6, 370)} c="#BFD8DE" sh />
        <P d={rr(162, 54, 96, 150, 4, 371)} c="#E8F6FA" />
        <path d="M210 54 V204" stroke="#fff" strokeWidth={4} />
      </> },
      peek(44, 280),
      { z: 0, node: <>
        <Person x={90} y={300} h={172} who="mei" armL={150} animL="pc-point" mouth="open" seed={30} />
        <Person x={250} y={304} h={160} who="lina" flip armL={-20} mouth="o" seed={31}
          holdL={<g transform="translate(28 -48)"><P d={rr(-16, -10, 32, 22, 3, 372)} c={C.yellow} sh /></g>} />
      </> },
      { z: 1, node: <g transform="translate(64 268)"><P d={cut([[-30, -36], [34, -36], [30, 20], [-34, 20]], 373, 0.8)} c="#E7C9A0" sh /><P d={blob(0, -8, 12, 10, 374)} c={C.white} /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: room(300, 300, '#F7EFE4', 380) },
      { z: -0.5, node: <P d={rr(20, 200, 260, 40, 8, 381)} c="#E7B89A" sh /> },
      peek(122, 244),
      { z: 0, node: <>
        <Person x={70} y={292} h={168} who="lina" armL={-24} mouth="flat" look={-4} seed={32} />
        <Person x={160} y={294} h={170} who="mei" armL={18} mouth="smile" seed={33} />
        <Person x={250} y={296} h={156} who="sora" flip armL={16} mouth="open" seed={34} />
      </> },
      { z: 0.95, node: <g transform="translate(150 268)">
        <P d={rr(-70, -16, 140, 22, 4, 382)} c={C.wood} sh />
        <P d={blob(-30, -22, 10, 8, 383)} c={C.white} sh /><P d={blob(10, -24, 10, 8, 384)} c="#F7C9C4" sh /><P d={blob(40, -20, 9, 7, 385)} c={C.sky2} />
      </g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={680} height={380} fill="#2C3A66" />
        {[[60, 40], [140, 70], [220, 36], [500, 48], [80, 110]].map(([x, y], i) => <Star key={i} x={x} y={y} r={3 + (i % 2)} seed={390 + i} cls={i % 2 ? 'pc-twinkle' : 'pc-twinkle2'} />)}
        <Window x={400} y={36} w={140} h={90} seed={395}><rect x={400} y={36} width={140} height={90} fill="#1C2748" /><P d={blob(470, 70, 10, 10, 396)} c="#F6E7B2" /></Window>
      </> },
      { z: -0.5, node: <>
        <P d={rr(60, 168, 280, 90, 8, 397)} c={C.navy} sh /><P d={rr(70, 150, 260, 28, 6, 398)} c="#EFE6D4" />
        <P d={rr(-20, 240, 660, 80, 0, 399)} c="#6B4A33" />
      </> },
      peek(494, 232),
      { z: 0, node: <>
        <Person x={150} y={286} h={150} who="mmom" armL={-16} mouth="smile" seed={35} />
        <Person x={270} y={292} h={146} who="mei" mouth="smile" seed={36} />
        <Person x={390} y={294} h={142} who="lina" flip mouth="open" seed={37} />
      </> },
      { z: 1, node: <g transform="translate(520 270)"><P d={rr(-36, -50, 80, 70, 4, 400)} c={C.wood} sh /><P d={rr(-28, -40, 64, 16, 2, 401)} c={C.paper} /><Txt x={4} y={-28} s={8} t="10:00" /></g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={680} height={380} fill="#F6EFE2" />
        <Window x={40} y={36} w={140} h={90} seed={410}><rect x={40} y={36} width={140} height={90} fill="#FBD3A8" /><Tsukuba x0={30} x1={190} y={120} h={50} /></Window>
        <P d={rr(-20, 230, 660, 100, 0, 411)} c={C.wood3} />
      </> },
      peek(524, 262),
      { z: 0, node: <>
        <Person x={200} y={286} h={158} who="lina" armL={-30} mouth="smile" seed={38} />
        <Person x={340} y={288} h={156} who="mei" flip armL={150} animL="pc-wave" mouth="open" seed={39} />
      </> },
      { z: 0.95, node: <g transform="translate(480 260)">
        <ShoeProp x={-30} y={10} rot={-16} seed={413} />
        <ShoeProp x={8} y={4} rot={10} c="#F2C7AE" seed={414} />
        <ShoeProp x={42} y={12} rot={-6} c={C.white} seed={415} star />
      </g> },
    ] },
  ],

  /* Grade 9 review — present perfect, wish, relatives. "The Shoe with No Name" */
  'lost-shoe': [
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F3EBD8', 500)}
        <Window x={420} y={30} w={140} h={90} seed={501}><rect x={420} y={30} width={140} height={90} fill="#CDEBF8" /><Tsukuba x0={410} x1={570} y={116} h={52} /></Window>
        <Txt x={80} y={48} s={13} t="SHOES" c={C.navy} />
      </> },
      { z: -0.5, node: <>
        <P d={rr(30, 70, 280, 150, 4, 502)} c="#E8C9A0" sh />
        {[0, 1, 2, 3].map(i => <g key={i}><P d={rr(44 + (i % 4) * 64, 86, 52, 36, 3, 503 + i)} c={C.wood3} /><ShoeProp x={70 + i * 64} y={108} s={0.55} rot={-8 + i * 4} seed={510 + i} c={i === 2 ? '#F7C9C4' : C.white} /></g>)}
        <P d={rr(44 + 64, 128, 52, 36, 3, 514)} c={C.wood3} />
        <P d={rr(-20, 240, 660, 80, 0, 515)} c="#D9C7A4" />
      </> },
      peek(200, 214),
      { z: 0, node: <>
        <Person x={360} y={290} h={164} who="mei" armL={-40} mouth="sad" look={-8} seed={40} />
        <Person x={490} y={292} h={160} who="sora" flip armL={150} animL="pc-point" mouth="o" seed={41} />
      </> },
      { z: 1, node: <g transform="translate(188 250)"><P d={cut([[-28, -70], [30, -78], [40, 20], [-36, 24]], 516, 0.9)} c={C.wood2} sh /><Txt x={0} y={-20} s={8} t="?" c={C.red} /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: room(300, 300, '#E7E2D4', 520) },
      { z: -0.35, node: <P d={rr(-10, 108, 320, 16, 3, 521)} c={C.wood} sh /> },
      peek(188, 250),
      { z: 0, node: <>
        <Person x={90} y={300} h={150} who="mei" armL={40} armR={-10} mouth="flat" look={14} seed={42} />
        <Person x={210} y={302} h={154} who="sora" flip armL={50} mouth="open" look={10} seed={43} />
      </> },
      { z: 0.9, node: <g transform="translate(150 300)"><P d={cut([[-110, -36], [110, -36], [120, 10], [-120, 10]], 522, 0.8)} c="#C9A27A" sh /><P d={rr(-90, -30, 180, 10, 2, 523)} c={C.wood3} /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: room(300, 300, '#EAF3DE', 530) },
      { z: -0.45, node: <g transform="translate(210 120)"><P d={rr(-50, -40, 100, 70, 3, 531)} c={C.board} sh /><path d="M-36 -22h60M-36 -8h40M-36 6h50" stroke="#fff" strokeWidth={2} opacity={0.75} /><Txt x={0} y={-28} s={8} t="NAME" c="#D9F5E4" /></g> },
      peek(38, 238),
      { z: 0, node: <>
        <Person x={100} y={300} h={176} who="sora" armL={155} animL="pc-point" mouth="open" seed={44} />
        <Person x={220} y={302} h={172} who="mei" flip armL={-90} mouth="sad" seed={45}
          holdL={<ShoeProp x={18} y={-70} s={0.7} rot={20} seed={532} star />} />
      </> },
      { z: 1, node: <g transform="translate(40 280)"><P d={rr(-28, -24, 56, 30, 3, 533)} c={C.wood} sh /><Book x={0} y={-36} c={C.red} seed={534} /></g> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>
        <rect x={-40} y={-40} width={680} height={380} fill="#E7F0E4" />
        <P d={rr(40, 30, 160, 40, 4, 540)} c={C.paper} sh /><Txt x={120} y={56} s={14} t="GYM" c={C.navy} />
        {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-20 ${180 + i * 16}H640`} stroke="#fff" strokeWidth={2} opacity={0.45} />)}
      </> },
      { z: -0.4, node: <>
        <g transform="translate(180 200)"><P d={cut([[-40, -30], [40, -30], [48, 20], [-48, 20]], 541, 0.7)} c="#C8975E" sh /><Txt x={0} y={-4} s={8} t="LOST" c="#8A6235" /></g>
        <g transform="translate(300 190)"><P d={cut([[-36, -24], [36, -24], [42, 18], [-42, 18]], 542, 0.7)} c="#D9AE78" sh /></g>
        <Person x={80} y={230} h={70} who="kid2" sit mouth="smile" seed={46} />
      </> },
      peek(536, 256),
      { z: 0.05, node: <>
        <Person x={360} y={286} h={156} who="lina" armL={150} animL="pc-wave" mouth="open" seed={47} />
        <Person x={460} y={290} h={152} who="mei" flip armL={-20} mouth="open" seed={48} />
        <Person x={230} y={292} h={150} who="sora" armL={16} mouth="smile" seed={49} />
      </> },
      { z: 1, node: <g transform="translate(555 286)"><P d={cut([[-50, -64], [46, -64], [54, 16], [-58, 16]], 543, 1)} c="#C8975E" sh /><Txt x={0} y={-20} s={10} t="BOX" c="#fff" /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: <rect x={-40} y={-40} width={380} height={380} fill="#F6E7C8" /> },
      { z: -0.35, node: <>
        <Book x={70} y={150} c={C.blue} rot={-20} seed={550} /><Book x={120} y={140} c={C.green} rot={12} seed={551} />
        <Pencil x={180} y={150} rot={30} seed={552} /><Umbrella x={230} y={120} s={0.4} c={C.yellow} seed={553} />
        <P d={rr(90, 170, 40, 28, 2, 554)} c={C.pink} sh />
      </> },
      peek(176, 214),
      { z: 0, node: <>
        <Person x={70} y={300} h={160} who="sora" armL={155} animL="pc-point" mouth="open" seed={50} />
        <Person x={230} y={304} h={164} who="mei" flip armL={-30} mouth="flat" seed={51} />
      </> },
      { z: 0.95, node: <g transform="translate(150 250)"><P d={cut([[-70, -20], [70, -28], [78, 30], [-78, 36]], 555, 0.9)} c="#B98B57" sh /><P d={cut([[-60, -20], [50, -46], [62, -18]], 556, 0.6)} c="#D9AE78" /></g> },
    ] },
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, C.cream, 560)}
        <P d={rr(180, 50, 90, 140, 4, 561)} c="#8A5A3B" sh /><P d={rr(196, 66, 28, 36, 2, 562)} c={C.sky} />
      </> },
      peek(44, 232),
      { z: 0, node: <>
        <Person x={120} y={300} h={180} who="mei" armL={-20} mouth="open" look={6} seed={52} />
        <Person x={230} y={304} h={172} who="lina" flip armL={-120} mouth="smile" seed={53}
          holdL={<ShoeProp x={20} y={-78} s={0.85} rot={-16} seed={563} star />} />
      </> },
      { z: 1, node: <P d={cut([[-20, 40], [70, 20], [78, 340], [-30, 340]], 564, 1)} c={C.wood2} sh /> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F7F1E4', 570)}
        <Window x={400} y={36} w={150} h={100} seed={571}><rect x={400} y={36} width={150} height={100} fill="#CDEBF8" /><Tsukuba x0={390} x1={560} y={130} h={58} /></Window>
        <P d={rr(40, 50, 120, 70, 4, 572)} c={C.board} sh /><Txt x={100} y={80} s={11} t="Write it!" c="#D9F5E4" /><path d="M58 96h70" stroke="#fff" strokeWidth={2} opacity={0.6} />
      </> },
      { z: -0.45, node: <P d={rr(80, 180, 200, 16, 3, 573)} c={C.wood} sh /> },
      peek(542, 256),
      { z: 0, node: <>
        <Person x={160} y={292} h={160} who="mei" armL={-110} mouth="smile" look={8} seed={54}
          holdL={<g transform="translate(6 -78)"><ShoeProp x={0} y={8} s={0.7} seed={574} /><Pencil x={18} y={-16} len={20} rot={40} seed={575} /></g>} />
        <Person x={300} y={294} h={156} who="lina" armL={20} mouth="open" seed={55} />
        <Person x={430} y={296} h={152} who="sora" flip armL={150} animL="pc-cheer" mouth="open" seed={56} />
      </> },
      { z: 1, node: <Plant x={560} y={308} s={1.2} seed={576} /> },
    ] },
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, C.cream, 580)}
        <g transform="translate(300 90)"><P d={rr(-70, -36, 140, 70, 4, 581)} c={C.paper} sh /><Txt x={0} y={-8} s={12} t="NAMED" c={C.red} /><Txt x={0} y={14} s={9} t="every shoe" c={C.navy} /></g>
        <Window x={40} y={36} w={110} h={70} seed={582}><rect x={40} y={36} width={110} height={70} fill="#FBD3A8" /><Tsukuba x0={30} x1={160} y={100} h={40} /></Window>
      </> },
      { z: -0.4, node: <P d={rr(-20, 220, 660, 100, 0, 583)} c={C.wood3} /> },
      peek(302, 250),
      { z: 0, node: <>
        <Person x={140} y={286} h={158} who="mei" armL={160} animL="pc-wave" mouth="open" seed={57} />
        <Person x={250} y={288} h={156} who="lina" armL={-16} mouth="smile" seed={58} />
        <Person x={450} y={290} h={154} who="sora" flip armL={158} animL="pc-wave" mouth="open" seed={59} />
      </> },
      { z: 0.95, node: <g transform="translate(300 268)">
        <P d={rr(-90, -8, 180, 18, 3, 584)} c={C.wood} sh />
        <ShoeProp x={-50} y={-8} s={0.7} rot={-12} seed={585} />
        <ShoeProp x={0} y={-12} s={0.75} seed={586} star />
        <ShoeProp x={52} y={-6} s={0.7} rot={10} c="#F2C7AE" seed={587} />
      </g> },
    ] },
  ],
  /* ---------- comic 22 (v48): G5 U1 "Hello from Planet Zog!" ---------- */
  'alien-hello': [
    /* 1 · the UFO lands at the school gate (spring) */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill={C.sky} /><Cloud x={130} y={70} s={0.8} seed={6101} cls="pc-drift" /><Cloud x={470} y={56} s={0.6} seed={6102} cls="pc-drift2" /></> },
      { z: -0.8, node: <><Tsukuba x0={330} x1={600} y={214} h={72} c={C.tsukuba2} seed={6103} /><P d={band(-40, 640, 206, 6, 2, 340, 6104)} c="#B8DDA0" /><SchoolBldg x={140} y={208} s={1.45} seed={6105} /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 238, 4, 3, 340, 6106)} c={C.grass} /><Sakura x={212} y={262} s={1.15} seed={6110} /><Sakura x={560} y={260} s={1.05} seed={6120} /></> },
      { z: -0.3, node: <UFO x={372} y={206} s={0.95} seed={6130} /> },
      peek(554, 286),
      { z: 0, node: <>
        <Person x={64} y={296} h={172} who="sora" armL={-20} armR={14} mouth="smile" seed={310} />
        <Person x={270} y={298} h={176} who="mei" armL={160} animL="pc-wave" armR={14} mouth="open" seed={311} />
        <Alien x={438} y={294} h={132} kind="zib" flip armL={160} animL="pc-wave" armR={-20} mouth="open" seed={312} />
        <Alien x={508} y={296} h={118} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={313} />
        <Alien x={566} y={296} h={112} kind="blorp" flip look={6} armL={-20} armR={20} mouth="flat" seed={314} />
      </> },
      { z: 0.4, node: <Petals w={600} h={300} n={14} seed={6140} /> },
      { z: 0.9, node: <><P d={blob(24, 314, 70, 36, 6150, 0.1)} c={C.leaf} sh /><P d={blob(584, 316, 62, 36, 6151, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · How do you spell your name? Z-I-B */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 6200)}<NameBoard x={150} y={168} w={150} h={64} t="Z-I-B" s={30} seed={6205} /></> },
      peek(104, 274),
      { z: 0, node: <>
        <Person x={62} y={304} h={176} who="mei" armL={-20} armR={-100} mouth="open" seed={315} />
        <Alien x={240} y={300} h={130} kind="zib" flip armL={12} armR={-100} mouth="open" seed={316} />
      </> },
      { z: 0.9, node: <Desk x={96} y={266} w={108} seed={6206} /> },
    ] },
    /* 3 · Pip and shy Blorp: a long name */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F3E3F7', 6210)}<NameBoard x={150} y={170} w={226} h={66} t="B-L-O-R-P" s={30} seed={6215} /></> },
      peek(170, 256),
      { z: 0, node: <>
        <Alien x={58} y={298} h={134} kind="pip" armL={12} armR={-100} mouth="smile" seed={317} />
        <Alien x={238} y={300} h={122} kind="blorp" flip look={-6} armL={-70} armR={70} mouth="flat" seed={318} />
      </> },
      { z: 0.9, node: <Desk x={170} y={252} w={130} seed={6216} /> },
    ] },
    /* 4 · What subject do you like? science, math */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#DDF0DD', 6220)}<SubjectPoster x={118} y={194} kind="science" seed={6225} /><SubjectPoster x={184} y={200} kind="math" seed={6230} /></> },
      peek(104, 274),
      { z: 0, node: <>
        <Person x={50} y={304} h={176} who="mei" armL={-20} armR={14} mouth="open" seed={319} />
        <Alien x={250} y={300} h={132} kind="zib" flip armL={160} animL="pc-wave" armR={-20} mouth="open" seed={320} />
      </> },
      { z: 0.9, node: <Desk x={96} y={268} w={108} seed={6235} /> },
    ] },
    /* 5 · lunch: no curry (spicy), but pizza! */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#FBE4D8', 6240, [118, 40]) },
      peek(116, 220),
      { z: 0, node: <>
        <Person x={58} y={300} h={176} who="sora" armL={-20} armR={-100} mouth="open" seed={321} />
        <Alien x={240} y={296} h={124} kind="blorp" flip armL={-20} armR={20} mouth="open" seed={322} />
      </> },
      { z: 0.9, node: <><Table x={62} y={252} w={176} seed={6245} />
        <CurryPlate x={112} y={262} s={1.1} seed={6250} /><Steam x={112} y={240} s={1} seed={6255} />
        <Pizza x={192} y={264} s={1.1} seed={6260} /></> },
    ] },
    /* 6 · under the cherry blossoms: I like friends! */
    { ...WIDE, layers: [
      ...parkBg(600, '#CDEBF8', 6300, [380, 590]),
      { z: -0.45, node: <><Sakura x={46} y={268} s={1.3} seed={6310} /><Sakura x={574} y={268} s={1.45} seed={6320} /></> },
      peek(572, 274),
      { z: 0, node: <>
        <Person x={92} y={296} h={172} who="sora" armL={-20} armR={14} mouth="smile" seed={323} />
        <Person x={196} y={298} h={174} who="mei" armL={-20} armR={14} mouth="smile" seed={324} />
        <Alien x={300} y={294} h={134} kind="zib" armL={160} armR={-160} animL="pc-wave" mouth="open" seed={325} />
        <Alien x={392} y={296} h={118} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={326} />
        <Alien x={482} y={296} h={118} kind="blorp" flip look={-6} armL={-70} armR={70} mouth="smile" seed={327} />
      </> },
      { z: 0.4, node: <Petals w={600} h={300} n={14} seed={6330} /> },
      { z: 0.9, node: <><P d={blob(482, 316, 50, 36, 6340, 0.1)} c={C.leaf} sh /><P d={blob(440, 322, 28, 22, 6341, 0.1)} c={C.green2} /><P d={rr(-30, 248, 104, 70, 16, 6342, 1.4)} c={C.green2} sh /><P d={rr(560, 248, 100, 70, 16, 6343, 1.4)} c={C.leaf} sh /><P d={blob(24, 250, 40, 13, 6344)} c={C.leaf2} /><P d={blob(604, 250, 44, 13, 6345)} c={C.leaf2} /></> },
    ] },
  ],

  /* ---------- comic 23 (v48): G5 U2 "Zib's Birthday Present" ---------- */
  'alien-birthday': [
    /* 1 · When is your birthday? June 19th (today!) */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 6400, [470, 96])}<Calendar x={300} y={118} w={112} h={92} month="JUNE" mark={19} seed={6405} /></> },
      peek(560, 268),
      { z: 0, node: <>
        <Person x={96} y={298} h={176} who="mei" armL={-20} armR={14} mouth="open" seed={330} />
        <Alien x={300} y={296} h={130} kind="zib" armL={12} armR={-100} mouth="open" seed={331} />
        <Person x={500} y={298} h={172} who="sora" flip armL={160} animL="pc-wave" armR={-100} mouth="open" seed={332} />
      </> },
      { z: 0.9, node: <><Desk x={-24} y={266} w={130} seed={6406} /><Desk x={556} y={266} w={90} seed={6407} /></> },
    ] },
    /* 2 · What do you want? a new UFO */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F3E3F7', 6410) },
      peek(98, 268),
      { z: -0.2, node: <DreamCloud x={162} y={176} s={0.9} seed={6415}><UFO x={0} y={4} s={0.5} seed={6416} /></DreamCloud> },
      { z: 0, node: <>
        <Person x={58} y={304} h={176} who="sora" armL={-20} armR={14} mouth="open" seed={333} />
        <Alien x={244} y={300} h={130} kind="zib" flip armL={160} armR={-160} animL="pc-wave" mouth="open" seed={334} />
      </> },
      { z: 0.9, node: <Desk x={-10} y={262} w={118} seed={6417} /> },
    ] },
    /* 3 · Mei's present card: a pencil case */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#DDF0DD', 6420, [214, 78]) },
      peek(182, 268),
      { z: 0, node: <>
        <Person x={58} y={304} h={176} who="mei" armL={-20} armR={-100} mouth="smile" seed={335}
          holdR={<g transform="translate(52 -80) rotate(-6)"><PresentCard x={0} y={0} w={44} h={34} seed={6425}><PencilCase x={0} y={4} s={0.6} seed={6426} /></PresentCard></g>} />
        <Alien x={240} y={300} h={130} kind="zib" flip look={-8} armL={160} animL="pc-wave" armR={-20} mouth="open" seed={336} />
      </> },
      { z: 0.9, node: <Desk x={104} y={262} w={86} seed={6430} /> },
    ] },
    /* 4 · Pip's card: a big UFO (a picture!) */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#FBE4D8', 6440) },
      peek(122, 274),
      { z: 0, node: <>
        <Alien x={56} y={298} h={134} kind="pip" armL={12} armR={-100} mouth="open" seed={337}
          holdR={<g transform="translate(56 -68) rotate(-5)"><PresentCard x={0} y={0} w={62} h={46} seed={6445}><UFO x={0} y={5} s={0.42} seed={6446} /></PresentCard></g>} />
        <Alien x={240} y={300} h={132} kind="zib" flip look={-6} armL={12} armR={-20} mouth="o" seed={338} />
      </> },
      { z: 0.9, node: <Desk x={112} y={268} w={80} seed={6450} /> },
    ] },
    /* 5 · Blorp (shy) gives a UFO sticker */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F6E7C8', 6460, [214, 72]) },
      peek(110, 262),
      { z: 0, node: <>
        <Alien x={62} y={298} h={124} kind="blorp" look={4} armL={12} armR={-100} mouth="smile" seed={339}
          holdR={<g transform="translate(54 -66)"><UfoSticker x={0} y={0} r={17} rot={-8} seed={6465} /></g>} />
        <Alien x={240} y={300} h={132} kind="zib" flip armL={160} armR={-160} animL="pc-wave" mouth="open" seed={340} />
      </> },
      { z: 0.9, node: <Desk x={-6} y={262} w={118} seed={6470} /> },
    ] },
    /* 6 · Now it's my turn: a UFO ticket for Mei */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#FBE4D8', 6480)}<NameBoard x={300} y={104} w={214} h={38} t="HAPPY BIRTHDAY!" s={20} seed={6485} /><Confetti w={600} h={300} n={18} seed={6486} /></> },
      { z: -0.3, node: <><Balloon x={36} y={116} c={C.red} seed={6490} /><Balloon x={60} y={96} c={C.sky2} seed={6491} /><Balloon x={548} y={104} c={C.yellow} seed={6492} /><Balloon x={574} y={124} c={C.green} seed={6493} /></> },
      peek(554, 274),
      { z: 0, node: <>
        <Alien x={104} y={296} h={132} kind="zib" armL={12} armR={-100} mouth="open" seed={341}
          holdR={<g transform="translate(56 -68) rotate(-5)"><PresentCard x={0} y={0} w={58} h={42} seed={6495}><UFO x={0} y={-2} s={0.34} seed={6496} /><Txt x={0} y={14} s={8} t="TICKET" c={C.red2} /></PresentCard></g>} />
        <Alien x={236} y={298} h={110} kind="pip" armL={160} armR={-160} animL="pc-wave" mouth="smile" seed={342} />
        <Person x={318} y={300} h={174} who="mei" flip armL={-20} armR={14} mouth="open" seed={343} />
        <Alien x={408} y={298} h={110} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={344} />
        <Person x={500} y={300} h={172} who="sora" flip armL={-20} armR={160} animR="pc-wave" mouth="open" seed={345} />
      </> },
      { z: 0.9, node: <><Desk x={-24} y={272} w={72} seed={6497} /><Desk x={552} y={272} w={90} seed={6498} /></> },
    ] },
  ],
  /* ===== comic 24 (v50): Hello! This Is Me! (ES Grade 6 Unit 1, the talking animals) ===== */
  'animal-hello': [
    /* 1 · first day: Mr. Fox, loud Tora, tiny Momo hides behind a desk */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 7000, [520, 34])}<WhiteBoard x={150} y={150} w={118} h={48} t="HELLO!" seed={7004} /></> },
      peek(440, 244),
      { z: 0, node: <>
        <Animal x={64} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={701} />
        <Animal x={262} y={298} h={170} kind="tiger" armL={150} animL="pc-wave" armR={-14} mouth="open" seed={702} />
        <Animal x={512} y={298} h={116} kind="rabbit" armL={-20} armR={14} mouth="o" look={-8} seed={703} />
      </> },
      { z: 0.9, node: <Desk x={440} y={240} w={150} seed={7005} /> },
    ] },
    /* 2 · Pan: name and "good at eating" (bento on the desk) */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 7020, [200, 30])}</> },
      peek(134, 262),
      { z: 0, node: <>
        <Animal x={62} y={298} h={176} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={711} />
        <Animal x={232} y={300} h={146} kind="panda" armL={-40} armR={40} mouth="open" seed={712} />
      </> },
      { z: 0.9, node: <Desk x={130} y={252} w={190} seed={7025} /> },
      { z: 0.95, node: <Bento x={218} y={248} s={1.7} seed={7026} /> },
    ] },
    /* 3 · schoolyard: Pan asks Tora, Tora asks Cam, Cam has a ball */
    { ...WIDE, layers: [
      ...parkBg(600, '#CDEBF8', 7040, [160, 430]),
      peek(566, 286),
      { z: -0.3, node: <Goal x={530} y={244} s={1.25} seed={7046} /> },
      { z: 0, node: <>
        <Animal x={70} y={298} h={146} kind="panda" armL={-20} armR={14} mouth="smile" seed={721} />
        <Animal x={262} y={298} h={170} kind="tiger" armL={-20} armR={14} mouth="open" seed={722} />
        <Animal x={470} y={298} h={162} kind="camel" flip armL={-40} armR={14} mouth="smile" seed={723} holdL={<Soccer x={2} y={-42} r={12} seed={7047} />} />
      </> },
      { z: 0.9, node: <><P d={rr(-30, 262, 80, 70, 16, 7048, 1.4)} c={C.leaf} sh /><P d={rr(562, 266, 80, 70, 16, 7049, 1.4)} c={C.green2} sh /></> },
    ] },
    /* 4 · treasures: Tora's soccer shoes, Momo's umbrella, Kiki still asleep at her desk */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 7080, [520, 36])}</> },
      peek(236, 250),
      { z: 0, node: <>
        <Animal x={64} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={731} />
        <Animal x={176} y={300} h={124} kind="koala" sleep look={22} armL={-20} armR={12} mouth="flat" seed={732} />
        <g className="pc-pop"><Txt x={214} y={160} s={16} t="Z" c="#6A67B5" /><Txt x={230} y={144} s={12} t="z" c="#6A67B5" /></g>
        <Animal x={300} y={298} h={170} kind="tiger" armL={-40} armR={14} mouth="smile" seed={733} holdL={<Shoes x={2} y={-44} s={1.7} c="#E8554E" seed={7084} />} />
        <Animal x={500} y={298} h={116} kind="rabbit" armL={-40} armR={14} mouth="smile" seed={734} holdL={<Umbrella x={4} y={-60} s={0.85} c={C.blue} seed={7085} />} />
      </> },
      { z: 0.9, node: <Desk x={110} y={246} w={130} seed={7086} /> },
    ] },
    /* 5 · Momo dances */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 7100, [200, 26])}</> },
      peek(116, 220),
      { z: 0.3, node: <><Note x={112} y={216} s={1} c={C.pink2} seed={7104} /><Note x={240} y={200} s={0.9} c={C.blue} cls="pc-pop" seed={7105} /></> },
      { z: 0, node: <>
        <Animal x={62} y={298} h={170} kind="tiger" armL={14} armR={-100} animR="pc-point" mouth="open" seed={741} />
        <Animal x={172} y={300} h={118} kind="rabbit" armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={742} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={212} w={112} seed={7106} /><Desk x={254} y={218} w={100} seed={7107} /></> },
    ] },
    /* 6 · Kiki wakes up in her bed in the classroom */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 7120)}</> },
      peek(236, 268),
      { z: -0.1, node: <><Bedframe x={236} y={150} w={150} h={130} seed={7122} /><Pillow x={312} y={214} w={72} seed={7123} /></> },
      { z: 0, node: <>
        <Animal x={84} y={298} h={140} kind="panda" armL={-20} armR={-100} animR="pc-point" mouth="o" seed={751} />
        <Animal x={312} y={300} h={150} kind="koala" armL={160} armR={-160} mouth="open" seed={752} />
        <Animal x={520} y={298} h={184} kind="fox" flip glasses scarf="#D9443B" armL={14} armR={-14} mouth="smile" seed={753} />
      </> },
      { z: 0.4, node: <Blanket x={234} y={238} w={154} h={60} seed={7124} /> },
      { z: 0.9, node: <Bedframe x={226} y={266} w={174} h={40} seed={7125} /> },
    ] },
  ],

  'heritage-sora': [
    /* 1 · World Heritage class */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F3E6D4', 7100)}<P d={rr(-40, 262, 680, 100, 0, 7101)} c="#E9D3A8" />
        <Poster x={100} y={160} w={132} h={122} c="#BFE3F5" seed={7102}><Txt x={0} y={-47} s={9} t="WORLD HERITAGE" c={C.navy} /><TajMahal x={0} y={38} s={0.5} seed={7103} /></Poster></> },
      peek(92, 262),
      { z: 0, node: <>
        <Person x={250} y={296} h={170} who="mei" flip armL={-20} armR={-100} mouth="open" seed={7110} />
        <Person x={470} y={296} h={166} who="sora" armL={-20} armR={14} mouth="o" look={-4} seed={7111} />
      </> },
      { z: 0.9, node: <><Desk x={-16} y={252} w={120} seed={7120} /><Desk x={412} y={248} w={150} seed={7121} /><g transform="translate(470 244)"><MelonBread x={0} y={0} s={0.9} seed={7122} /></g></> },
    ] },
    /* 2 · the Taj Mahal story */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#F3E6D4', 7130)}<P d={rr(-40, 270, 380, 80, 0, 7131)} c="#E9D3A8" />
        <P d={rr(36, 92, 228, 150, 6, 7132)} c="#FFFDF6" sh /><P d={rr(44, 100, 212, 134, 4, 7133)} c="#BFE3F5" /><TajMahal x={150} y={224} s={0.95} seed={7134} /></> },
      peek(56, 268),
      { z: 0, node: <>
        <Person x={92} y={304} h={172} who="mei" armL={-30} armR={14} mouth="open" seed={7135} />
        <Person x={212} y={304} h={166} who="lina" flip armL={-20} armR={14} mouth="smile" seed={7136} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={262} w={96} seed={7137} /><Desk x={248} y={264} w={100} seed={7138} /></> },
    ] },
    /* 3 · Sora Special */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#FBEFC8', 7140)}<P d={rr(-40, 270, 380, 80, 0, 7141)} c="#E9D3A8" /></> },
      { z: -0.2, node: <g transform="translate(150 276)"><P d={rr(-30, -92, 60, 92, 3, 7142)} c={C.wood3} sh /><P d={rr(-36, -100, 72, 12, 3, 7143)} c={C.wood} /><Txt x={0} y={-52} s={7} t="WORLD" c={C.red2} /><Txt x={0} y={-42} s={7} t="HERITAGE" c={C.red2} /><MelonBread x={0} y={-98} s={1.7} seed={7144} /></g> },
      peek(20, 262),
      { z: 0, node: <>
        <Person x={62} y={304} h={174} who="sora" armL={-20} armR={-100} mouth="open" seed={7145} />
        <Person x={246} y={304} h={166} who="lina" flip armL={-20} armR={14} mouth="flat" look={6} seed={7146} />
      </> },
      { z: 0.9, node: <><P d={rr(-40, 206, 66, 130, 3, 7147, 0.5)} c={C.tan} sh /><P d={rr(-40, 206, 66, 14, 3, 7149, 0.5)} c="#C9A66C" /><P d={rr(276, 200, 70, 136, 3, 7148, 0.5)} c={C.tan} sh /><P d={rr(276, 200, 70, 14, 3, 7150, 0.5)} c="#C9A66C" /></> },
    ] },
    /* 4 · Mt. Tsukuba trail */
    { ...WIDE, layers: [
      ...trailBg(600, 7150),
      peek(50, 262),
      { z: 0.2, node: <>
        <Bottle x={352} y={286} s={0.9} rot={72} seed={7151} /><PlasticBag x={402} y={284} s={0.9} rot={8} seed={7152} /><Bottle x={446} y={288} s={0.8} rot={-60} seed={7153} />
        <P d={blob(376, 292, 6, 5, 7154)} c={C.paper} /><P d={blob(424, 294, 5, 4, 7155)} c={C.pink} />
      </> },
      { z: 0, node: <>
        <Person x={104} y={296} h={168} who="mei" armL={-30} armR={14} mouth="smile" seed={7156} />
        <Person x={290} y={296} h={170} who="sora" armL={-20} armR={-65} mouth="o" look={4} seed={7157} />
        <Person x={510} y={296} h={164} who="lina" flip armL={-20} armR={14} mouth="flat" look={-4} seed={7158} />
      </> },
      { z: 0.9, node: <><P d={rr(-24, 252, 84, 70, 16, 7159, 1.4)} c={C.leaf} sh /><P d={rr(540, 250, 84, 72, 16, 7160, 1.4)} c={C.green2} sh /></> },
    ] },
    /* 5 · cleanup campaign */
    { ...SQ, layers: [
      ...trailBg(300, 7170),
      peek(260, 280),
      { z: -0.1, node: <Bin x={274} y={272} s={0.9} label="TRASH" seed={7171} /> },
      { z: 0, node: <>
        <Person x={62} y={300} h={170} who="mei" armL={-40} armR={14} mouth="open" seed={7172}
          holdL={<TrashBag x={2} y={-36} s={0.6} seed={7173} />} />
        <Person x={142} y={302} h={150} who="sora" armL={-40} armR={14} mouth="smile" seed={7174}
          holdL={<Bottle x={2} y={-34} s={0.6} rot={0} seed={7175} />} />
        <Person x={218} y={300} h={162} who="lina" flip armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={7176} />
      </> },
      { z: 0.9, node: <><P d={rr(-24, 262, 74, 64, 16, 7177, 1.4)} c={C.leaf} sh /><P d={rr(250, 266, 80, 64, 16, 7178, 1.4)} c={C.green2} sh /></> },
    ] },
    /* 6 · sunrise */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill="#FFD9A8" /><rect x={-40} y={-40} width={680} height={110} fill="#FDE6B8" /><Sun x={330} y={196} r={52} seed={7180} /></> },
      { z: -0.7, node: <><P d={band(-40, 640, 214, 8, 4, 340, 7181)} c="#FFF4E2" /><Cloud x={110} y={170} s={0.8} seed={7182} cls="pc-drift" /><Cloud x={500} y={150} s={0.7} seed={7183} cls="pc-drift2" /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 252, 6, 3, 340, 7184)} c={C.leaf2} /><P d={band(-40, 640, 276, 4, 2, 340, 7185)} c={C.tan} /></> },
      peek(44, 262),
      { z: 0, node: <>
        <Person x={116} y={298} h={168} who="mei" armL={-30} armR={14} mouth="smile" seed={7186} />
        <Person x={298} y={298} h={164} who="lina" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={7187} />
        <Person x={496} y={298} h={166} who="sora" flip armL={-40} armR={14} mouth="open" seed={7188}
          holdL={<MelonBread x={2} y={-42} s={0.8} bite seed={7189} />} />
      </> },
      { z: 0.9, node: <><P d={rr(-24, 254, 84, 72, 16, 7190, 1.4)} c={C.leaf} sh /><P d={rr(542, 252, 84, 74, 16, 7191, 1.4)} c={C.green2} sh /></> },
    ] },
  ],
  'phonics-hello': [
    /* 1 · school gate, April morning: Good morning! I am … */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill={C.sky} /><Cloud x={130} y={70} s={0.8} seed={7401} cls="pc-drift" /><Cloud x={470} y={56} s={0.6} seed={7402} cls="pc-drift2" /></> },
      { z: -0.8, node: <><Tsukuba x0={330} x1={600} y={214} h={72} c={C.tsukuba2} seed={7403} /><P d={band(-40, 640, 206, 6, 2, 340, 7404)} c="#B8DDA0" /><SchoolBldg x={250} y={208} s={1.45} seed={7405} /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 238, 4, 3, 340, 7406)} c={C.grass} /><Sakura x={90} y={262} s={1.15} seed={7410} /><Sakura x={560} y={260} s={1.05} seed={7420} /></> },
      peek(572, 274),
      { z: 0, node: <>
        <Person x={116} y={296} h={172} who="mei" armL={160} animL="pc-wave" armR={14} mouth="open" seed={801} />
        <Person x={296} y={298} h={176} who="sora" armL={-20} armR={14} mouth="open" seed={802} />
        <Person x={478} y={298} h={170} who="lina" flip armL={160} animL="pc-wave" armR={-20} mouth="smile" seed={803} />
      </> },
      { z: 0.4, node: <Petals w={600} h={300} n={14} seed={7430} /> },
      { z: 0.9, node: <><P d={rr(-30, 248, 84, 70, 16, 7442, 1.4)} c={C.green2} sh /><P d={rr(560, 248, 100, 70, 16, 7443, 1.4)} c={C.leaf} sh /><P d={blob(24, 250, 40, 13, 7444)} c={C.leaf2} /><P d={blob(604, 250, 44, 13, 7445)} c={C.leaf2} /></> },
    ] },
    /* 2 · Do you like tennis? Yes, I do! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 7450, [200, 26])}<Poster x={150} y={196} w={58} h={74} c="#FFFDF6" seed={7454}><Racket x={0} y={0} s={1.25} rot={22} seed={7455} /><Txt x={0} y={-26} s={10} t="TENNIS" c={C.navy} /></Poster></> },
      peek(104, 274),
      { z: 0, node: <>
        <Person x={58} y={304} h={176} who="mei" armL={-20} armR={-100} mouth="open" seed={804} />
        <Person x={242} y={300} h={170} who="lina" flip armL={-40} armR={14} mouth="open" seed={805} holdL={<Racket x={4} y={-40} s={1.0} rot={-12} seed={7456} />} />
      </> },
      { z: 0.9, node: <Desk x={96} y={266} w={108} seed={7457} /> },
    ] },
    /* 3 · Do you like tomatoes? No, I don't. I like cake. */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#FBE4D8', 7460, [118, 30]) },
      peek(110, 238),
      { z: 0, node: <>
        <Person x={58} y={300} h={176} who="sora" armL={-20} armR={-100} mouth="open" seed={806} />
        <Person x={242} y={300} h={170} who="lina" flip look={-6} armL={-20} armR={14} mouth="flat" seed={807} />
      </> },
      { z: 0.9, node: <><Table x={62} y={252} w={176} seed={7465} />
        <Plate x={110} y={262} s={1.1} seed={7466} /><Tomato x={98} y={258} s={1} seed={7467} /><Tomato x={116} y={259} s={1} seed={7468} /><Tomato x={107} y={247} s={0.95} seed={7469} />
        <Plate x={192} y={262} s={1.1} seed={7470} /><CakeSlice x={192} y={260} s={0.85} seed={7471} /></> },
    ] },
    /* 4 · sound game: C-A-T, and a cat tail behind the desk */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#DDF0DD', 7480)}<NameBoard x={150} y={158} w={136} h={60} t="" seed={7484} /><LetterCard x={108} y={158} s={1.3} ch="C" c="#FFE9A8" seed={7485} /><LetterCard x={150} y={158} s={1.3} ch="A" c="#CFE8FF" seed={7486} /><LetterCard x={192} y={158} s={1.3} ch="T" c="#FFD3D3" seed={7487} /></> },
      peek(20, 268),
      { z: 0.3, node: <Cat x={150} y={246} s={0.95} pose="peek" seed={7490} /> },
      { z: 0, node: <>
        <Person x={58} y={304} h={176} who="mei" armL={-20} armR={-100} mouth="open" seed={808} />
        <Person x={246} y={300} h={166} who="lina" flip armL={-20} armR={14} mouth="open" seed={809} />
      </> },
      { z: 0.9, node: <><Desk x={96} y={266} w={108} seed={7491} /><Desk x={-38} y={242} w={66} seed={7492} /></> },
    ] },
    /* 5 · name sounds: M, S, L */
    { ...SQ, layers: [
      { z: -1, node: schoolBg(300, 300, '#F3E3F7', 7500, [200, 24]) },
      peek(26, 262),
      { z: 0, node: <>
        <Person x={66} y={300} h={150} who="mei" armL={-40} armR={14} mouth="open" seed={810} holdL={<LetterCard x={2} y={-46} ch="M" s={1.3} c="#FFE9A8" seed={7501} />} />
        <Person x={150} y={300} h={150} who="sora" armL={-40} armR={14} mouth="open" seed={811} holdL={<LetterCard x={2} y={-46} ch="S" s={1.3} c="#CFE8FF" seed={7502} />} />
        <Person x={234} y={300} h={150} who="lina" flip armL={-40} armR={14} mouth="open" seed={812} holdL={<g transform="scale(-1 1)"><LetterCard x={0} y={-46} ch="L" s={1.3} c="#FFD3D3" seed={7503} /></g>} />
      </> },
      { z: 0.9, node: <><Desk x={-24} y={238} w={60} seed={7504} /><Desk x={270} y={238} w={60} seed={7505} /></> },
    ] },
    /* 6 · Lina's cat jumps out of her bag */
    { ...WIDE, layers: [
      { z: -1, node: schoolBg(600, 300, '#F9E8C8', 7520, [470, 30]) },
      peek(566, 268),
      { z: 0, node: <>
        <Person x={90} y={298} h={172} who="lina" armL={160} armR={-160} mouth="o" seed={813} />
        <Person x={300} y={298} h={174} who="sora" armL={-20} armR={-100} mouth="open" seed={814} />
        <Person x={480} y={298} h={172} who="mei" flip armL={160} animL="pc-wave" armR={-14} mouth="smile" seed={815} />
      </> },
      { z: 0.3, node: <Basket x={196} y={292} s={1.3} seed={7530}><g className="pc-pop"><Cat x={0} y={-30} s={1.15} pose="peek" seed={7531} /></g></Basket> },
      { z: 0.35, node: <Burst x={236} y={170} r={26} t="MEOW!" ts={10} seed={7532} /> },
      { z: 0.9, node: <><Desk x={-44} y={244} w={72} seed={7533} /><Desk x={552} y={242} w={110} seed={7534} /></> },
    ] },
  ],
  'alphabet-b': [
    /* 1 · the board says A ? C D E F G: where is B? Pan hides behind a desk */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 7600)}<AlphaBoard x={300} y={106} w={236} h={44} rows={['A ? C D E F G']} s={22} seed={7604} /></> },
      peek(518, 268),
      { z: 0, node: <>
        <Animal x={64} y={296} h={184} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={901} />
        <Animal x={262} y={298} h={170} kind="tiger" armL={150} animL="pc-wave" armR={-14} mouth="open" seed={902} />
        <Animal x={452} y={298} h={116} kind="rabbit" look={-8} armL={-20} armR={14} mouth="o" seed={903} />
        <Animal x={556} y={300} h={132} kind="panda" armL={-40} armR={40} mouth="smile" seed={904} />
      </> },
      { z: 0.9, node: <><Desk x={508} y={236} w={110} seed={7605} /><P d={blob(534, 238, 3, 2, 7606)} c="#D9A15B" /><P d={blob(548, 236, 2.4, 1.8, 7607)} c="#D9A15B" /><P d={blob(566, 238, 3, 2, 7608)} c="#B98040" /></> },
    ] },
    /* 2 · big A, small a */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 7620, [200, 24])}<AlphaBoard x={150} y={176} w={104} h={46} rows={['A a']} s={32} seed={7624} /></> },
      peek(26, 274),
      { z: 0, node: <>
        <Animal x={62} y={300} h={118} kind="rabbit" armL={-40} armR={14} mouth="open" seed={911} holdL={<LetterCard x={2} y={-48} ch="A" s={1.7} c="#FFE9A8" seed={7625} />} />
        <Animal x={238} y={300} h={160} kind="camel" flip armL={-40} armR={14} mouth="smile" seed={912} holdL={<g transform="scale(-1 1)"><LetterCard x={0} y={-46} ch="a" s={0.95} c="#CFE8FF" seed={7626} /></g>} />
      </> },
      { z: 0.9, node: <><Desk x={-36} y={238} w={66} seed={7627} /><Desk x={272} y={238} w={66} seed={7628} /></> },
    ] },
    /* 3 · Say the letter B. Pan holds a half-eaten B cookie */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F3E3F7', 7640)}<AlphaBoard x={166} y={216} w={104} h={38} rows={['A ? C']} s={20} seed={7644} /></> },
      peek(182, 268),
      { z: 0, node: <>
        <Animal x={58} y={298} h={176} kind="fox" glasses scarf="#D9443B" armL={14} armR={-100} animR="pc-point" mouth="open" seed={921} />
        <Animal x={238} y={300} h={146} kind="panda" flip armL={-40} armR={14} mouth="sad" seed={922} holdL={<g transform="scale(-1 1)"><LetterCard x={0} y={-44} ch="B" s={1.4} cookie seed={7645} /></g>} />
      </> },
      { z: 0.9, node: <><Desk x={104} y={252} w={86} seed={7646} /></> },
    ] },
    /* 4 · Write the letter B: Pan writes it */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#DDF0DD', 7660)}<AlphaBoard x={152} y={200} w={116} h={64} rows={['B b']} s={38} seed={7664} /></> },
      peek(182, 274),
      { z: 0, node: <>
        <Animal x={54} y={298} h={176} kind="fox" glasses scarf="#D9443B" armL={14} armR={14} mouth="smile" seed={931} />
        <Animal x={246} y={300} h={146} kind="panda" flip armL={-20} armR={-100} animR="pc-point" mouth="open" seed={932} />
      </> },
      { z: 0.9, node: <><Desk x={-34} y={246} w={60} seed={7665} /><Desk x={106} y={262} w={84} seed={7666} /></> },
    ] },
    /* 5 · Write the letter C: Cam's C faces the wrong way */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#FBE4D8', 7680)}<BackwardsC x={206} y={60} w={70} h={52} seed={7684} /></> },
      peek(20, 274),
      { z: 0, node: <>
        <Animal x={84} y={298} h={176} kind="fox" glasses scarf="#D9443B" armL={14} armR={14} mouth="open" seed={941} />
        <Animal x={170} y={300} h={150} kind="camel" armL={-20} armR={-120} mouth="smile" seed={942} />
        <Animal x={252} y={300} h={116} kind="rabbit" flip look={-6} armL={-20} armR={14} mouth="o" seed={943} />
      </> },
      { z: 0.9, node: <><Desk x={-34} y={240} w={62} seed={7685} /><Desk x={274} y={240} w={62} seed={7686} /></> },
    ] },
    /* 6 · the whole alphabet; Kiki sleeps: Z-z-z */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F9E8C8', 7700, [520, 40])}<AlphaBoard x={285} y={98} w={190} h={54} rows={['A B C D E F G H I J K L M', 'N O P Q R S T U V W X Y Z']} s={13} seed={7704} /></> },
      peek(578, 268),
      { z: 0, node: <>
        <Animal x={80} y={298} h={170} kind="tiger" armL={160} animL="pc-cheer" armR={-160} animR="pc-cheer2" mouth="open" seed={951} />
        <Animal x={296} y={300} h={104} kind="koala" sleep look={16} armL={-20} armR={12} mouth="flat" seed={952} />
        <g className="pc-pop"><Txt x={336} y={236} s={16} t="Z" c="#6A67B5" /><Txt x={352} y={220} s={12} t="z" c="#6A67B5" /></g>
        <Animal x={420} y={298} h={140} kind="panda" armL={160} animL="pc-cheer" armR={-14} mouth="open" seed={953} />
        <Animal x={510} y={298} h={184} kind="fox" flip glasses scarf="#D9443B" armL={14} armR={-14} mouth="smile" seed={954} />
      </> },
      { z: 0.9, node: <><Desk x={238} y={244} w={120} seed={7705} /><Desk x={-44} y={244} w={70} seed={7706} /><Desk x={566} y={240} w={80} seed={7707} /></> },
    ] },
  ],

  /* Grade 8 Unit 2 — When, if (first conditional), why/because, I think that. "Mom's Ramen Shop" */
  'moms-ramen': [
    /* 1 · the shop opens */
    { ...WIDE, layers: [
      { z: -1, node: <>{ramenBg(600, 300, 8000)}
        <Noren x={30} y={100} w={96} seed={8001} />
        <MenuBoard x={332} y={134} s={1} seed={8002} title="MENU" items={[['TONKOTSU', '800'], ['MISO', '850'], ['SHOYU', '750'], ['SHIO', '750']]} /></> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={252} y={304} h={166} who="mmom" armL={150} animL="pc-wave" armR={-20} mouth="open" seed={8010} holdR={chefCap(8011)} />
        <Person x={398} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={8012} />
        <Person x={478} y={300} h={160} who="sora" armL={150} animL="pc-wave" armR={-14} mouth="open" seed={8013} />
        <Person x={556} y={302} h={150} who="lina" flip armL={-20} armR={14} mouth="smile" seed={8014} />
      </> },
      { z: 0.9, node: <>
        <Desk x={150} y={246} w={150} seed={8020} /><Pot x={226} y={244} s={1.1} seed={8021} />
        <Desk x={340} y={248} w={290} seed={8022} /><g transform="translate(420 248)"><P d={rr(-9, -16, 18, 16, 3, 8023)} c={C.wood3} sh /><path d="M-4 -16L-6 -30M2 -16L4 -31" stroke={C.wood2} strokeWidth={2.2} strokeLinecap="round" /></g>
      </> },
    ] },
    /* 2 · Sapporo ramen: thick soup */
    { ...SQ, layers: [
      { z: -1, node: <>{ramenBg(300, 300, 8100 + 100)}
        <Poster x={156} y={178} w={84} h={72} c="#CDE9F6" seed={8201}><Txt x={0} y={-22} s={9} t="SAPPORO" c={C.navy} /><Flake x={-24} y={-4} s={1.1} /><Flake x={24} y={-8} s={0.9} /><RamenBowl x={2} y={26} s={0.5} soup="miso" top="bk" steam={false} seed={8202} /></Poster></> },
      peek(40, 262),
      { z: 0, node: <>
        <Person x={84} y={304} h={168} who="mei" armL={-100} armR={14} mouth="open" seed={8210} />
        <Person x={228} y={306} h={160} who="lina" flip armL={-20} armR={14} mouth="o" look={6} seed={8211} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={258} w={360} seed={8220} /><RamenBowl x={150} y={256} s={1.5} soup="miso" top="bkpg" seed={8221} /></> },
    ] },
    /* 3 · cold climate */
    { ...SQ, layers: [
      { z: -1, node: <>{ramenBg(300, 300, 8300)}
        <Window x={118} y={118} w={64} h={58} seed={8301}><rect x={118} y={118} width={64} height={58} fill="#E4F1FA" /><P d={band(118, 182, 164, 2, 3, 180, 8302)} c="#fff" />
          {[[130, 130], [152, 142], [172, 128], [140, 156], [166, 154]].map(([a, b], i) => <Flake key={i} x={a} y={b} s={0.9 + (i % 2) * 0.3} cls="pc-sway" />)}</Window>
        <Thermo x={24} y={206} s={1} t="-5°" seed={8303} /></> },
      peek(262, 270),
      { z: 0, node: <>
        <Person x={96} y={304} h={168} who="mei" armL={150} animL="pc-point" armR={14} mouth="open" seed={8310} />
        <Person x={234} y={314} h={166} who="mmom" flip armL={-20} armR={14} mouth="smile" seed={8311} holdR={chefCap(8312)} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={262} w={360} seed={8320} /><Pot x={150} y={262} s={1.2} seed={8321} /></> },
    ] },
    /* 4 · toppings */
    { ...WIDE, layers: [
      { z: -1, node: <>{ramenBg(600, 300, 8400)}<Noren x={410} y={84} w={96} seed={8401} /></> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={96} y={306} h={168} who="mmom" armL={-60} armR={14} mouth="open" seed={8410} holdR={chefCap(8411)} />
        <Person x={268} y={300} h={160} who="sora" armL={-30} armR={150} animR="pc-wave" mouth="open" seed={8412} />
        <Person x={382} y={300} h={152} who="mei" armL={-20} armR={14} mouth="smile" seed={8413} />
        <Person x={500} y={302} h={156} who="lina" flip armL={-20} armR={14} mouth="smile" seed={8414} />
      </> },
      { z: 0.9, node: <>
        <Desk x={-20} y={248} w={650} seed={8420} />
        <RamenBowl x={168} y={248} s={1.35} soup="miso" top="n" seed={8421} />
        <ToppingCups x={440} y={246} s={1.15} seed={8422} />
      </> },
    ] },
    /* 5 · too much soy sauce */
    { ...SQ, layers: [
      { z: -1, node: ramenBg(300, 300, 8500) },
      peek(268, 268),
      { z: 0, node: <>
        <Person x={86} y={304} h={174} who="sora" armL={-120} armR={14} mouth="open" seed={8510} />
        <Person x={232} y={312} h={150} who="mei" flip armL={-20} armR={14} mouth="o" look={6} seed={8511} />
      </> },
      { z: 0.2, node: <>
        <SoyBottle x={124} y={170} s={1.15} rot={118} seed={8520} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={258} w={360} seed={8530} /><RamenBowl x={176} y={256} s={1.4} soup="shoyu" top="eng" seed={8531} />
        <path d="M175 198Q179 210 178 226" fill="none" stroke="#3A2418" strokeWidth={3.2} strokeLinecap="round" className="pc-pop" />
        <P d={blob(178, 228, 7, 2.6, 8532)} c="#3A2418" /></> },
    ] },
    /* 6 · Napolitan */
    { ...SQ, layers: [
      { z: -1, node: <>{ramenBg(300, 300, 8600)}
        <Poster x={152} y={158} w={78} h={70} c="#FFFDF6" rot={-2} seed={8601}><rect x={-27} y={-16} width={18} height={34} fill="#5FAF6C" /><rect x={-9} y={-16} width={18} height={34} fill="#fff" stroke="#E2D6BE" strokeWidth={0.6} /><rect x={9} y={-16} width={18} height={34} fill={C.red} /><Txt x={0} y={-22} s={8.5} t="NAPOLI" c={C.navy} /></Poster></> },
      peek(36, 266),
      { z: 0, node: <>
        <Person x={80} y={304} h={170} who="lina" armL={-100} armR={14} mouth="o" look={-4} seed={8610} />
        <Person x={230} y={316} h={166} who="mmom" flip armL={-20} armR={14} mouth="smile" seed={8611} holdR={chefCap(8612)} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={260} w={360} seed={8620} /><Napolitan x={150} y={258} s={1.45} seed={8621} /></> },
    ] },
    /* 7 · food travels */
    { ...WIDE, layers: [
      { z: -1, node: <>{ramenBg(600, 300, 8700)}<RamenMap x={368} y={166} s={1.05} seed={8701} /></> },
      peek(40, 268),
      { z: 0, node: <>
        <Person x={64} y={302} h={166} who="lina" armL={-100} armR={14} mouth="open" seed={8710} />
        <Person x={266} y={300} h={158} who="mei" flip armL={-20} armR={-100} mouth="smile" seed={8711} />
        <Person x={530} y={302} h={160} who="sora" flip armL={-20} armR={14} mouth="open" seed={8712} />
      </> },
      { z: 0.9, node: <>
        <Desk x={-20} y={250} w={210} seed={8720} /><Globe x={140} y={198} r={24} seed={8721} />
        <Desk x={450} y={252} w={170} seed={8722} />
        <RamenBowl x={494} y={252} s={0.95} soup="shoyu" top="ecn" seed={8723} /><RamenBowl x={570} y={252} s={0.95} soup="tonkotsu" top="pgn" seed={8724} />
      </> },
    ] },
    /* 8 · one more bowl */
    { ...WIDE, layers: [
      { z: -1, node: <>{ramenBg(600, 300, 8800, '#FBE9CF')}
        <Poster x={92} y={120} w={96} h={86} c="#CDE9F6" seed={8801}><Txt x={0} y={-28} s={9} t="SAPPORO" c={C.navy} /><Flake x={-20} y={-6} s={1.2} /><Flake x={22} y={-10} s={1} /><RamenBowl x={4} y={32} s={0.52} soup="miso" top="bk" steam={false} seed={8802} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={170} y={302} h={164} who="lina" armL={-20} armR={14} mouth="smile" look={-4} seed={8810} />
        <Person x={320} y={300} h={158} who="mei" flip armL={-20} armR={-100} mouth="open" seed={8811} />
        <Person x={500} y={302} h={162} who="sora" flip armL={150} animL="pc-cheer" armR={-14} mouth="open" seed={8812} />
      </> },
      { z: 0.9, node: <>
        <Desk x={-20} y={250} w={650} seed={8820} />
        <BowlStack x={420} y={248} s={1.1} n={6} seed={8821} />
      </> },
    ] },
  ],
  /* Grade 8 Unit 3 — to-infinitive (adverbial / adjectival), It is … to …. "A Day at the Nursery School" */
  'nursery-day': [
    /* 1 · arriving at the nursery school */
    { ...WIDE, layers: [
      { z: -1, node: <>{nurseryBg(600, 300, 9000)}
        <Poster x={338} y={128} w={92} h={52} c="#FFFDF6" seed={9001}><Txt x={0} y={-4} s={13} t="NURSERY" c={C.red2} /><Txt x={0} y={14} s={13} t="SCHOOL" c={C.blue} /></Poster>
        <Garland x={360} y={96} w={130} seed={9002} /></> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={9010} />
        <Person x={150} y={300} h={162} who="sora" armL={150} animL="pc-wave" armR={-14} mouth="open" seed={9011} />
        <Person x={238} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={9012} />
        <Person x={450} y={304} h={166} who="mom" flip armL={150} animL="pc-wave" armR={-20} mouth="open" seed={9013} holdR={nameTag(9014)} />
        <Person x={540} y={298} h={100} who="kid2" flip armL={150} animL="pc-wave" armR={14} mouth="open" seed={9015} />
      </> },
      { z: 0.9, node: <>
        <Desk x={510} y={250} w={100} seed={9020} /><ToyBlocks x={590} y={248} s={1} seed={9021} />
        <ToyBlocks x={338} y={304} s={0.9} seed={9022} />
      </> },
    ] },
    /* 2 · name tags */
    { ...SQ, layers: [
      { z: -1, node: <>{nurseryBg(300, 300, 9100)}
        <Poster x={150} y={176} w={64} h={66} c="#FFFDF6" seed={9101}><Caterpillar x={-26} y={8} s={0.8} n={4} seed={9102} /><Txt x={0} y={-18} s={10} t="HELLO" c={C.blue} /></Poster></> },
      peek(270, 268),
      { z: 0, node: <>
        <Person x={76} y={306} h={168} who="mom" armL={-100} armR={14} mouth="open" seed={9110} holdR={nameTag(9111)} />
        <Person x={222} y={304} h={158} who="lina" flip armL={-20} armR={14} mouth="smile" seed={9112} holdR={nameTag(9113, '#9ED6F2')} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={260} w={360} seed={9120} />
        {[[40, 256, '#FFE27A', 9121], [92, 258, '#9ED6F2', 9122], [236, 256, '#F7A8A8', 9123]].map(([a, b, c, sd]) => <P key={sd as number} d={rr((a as number) - 12, (b as number) - 5, 24, 14, 2, sd as number, 0.4)} c={c as string} sh />)}</> },
    ] },
    /* 3 · why picture books */
    { ...SQ, layers: [
      { z: -1, node: <>{nurseryBg(300, 300, 9200)}
        <Shelf x={104} y={118} w={96} h={104} seed={9201} /></> },
      peek(36, 268),
      { z: 0, node: <>
        <Person x={64} y={304} h={160} who="mei" armL={-20} armR={14} mouth="o" look={-4} seed={9210} />
        <Person x={228} y={306} h={168} who="mom" flip armL={-20} armR={14} mouth="open" seed={9211} holdR={nameTag(9212)} holdL={<g transform="translate(-22 -48)"><PicBook x={0} y={0} s={0.9} open={false} seed={9213} /></g>} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={9220} /><ToyBlocks x={150} y={264} s={0.9} seed={9221} /></> },
    ] },
    /* 4 · "I have a story to read" */
    { ...WIDE, layers: [
      { z: -1, node: <>{nurseryBg(600, 300, 9300)}
        <Shelf x={236} y={106} w={104} h={104} seed={9301} />
        <Poster x={380} y={140} w={70} h={64} c="#FFFDF6" seed={9302}><Caterpillar x={-28} y={10} s={0.85} n={4} seed={9303} /><Txt x={0} y={-16} s={9} t="STORY" c={C.blue} /></Poster></> },
      { z: -0.3, node: <Rug x={300} y={292} w={230} h={48} seed={9310} /> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={90} y={302} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={9320} holdR={<g transform="translate(26 -66)"><PicBook x={0} y={0} s={1.15} rot={-6} seed={9321} /></g>} />
        <Person x={232} y={298} h={104} who="kid1" flip sit armL={150} animL="pc-cheer" mouth="open" seed={9322} />
        <Person x={300} y={300} h={100} who="kid2" flip sit armL={-30} mouth="smile" seed={9323} />
        <Person x={368} y={298} h={104} who="kid1" flip sit armL={-30} mouth="open" seed={9324} />
        <Person x={440} y={304} h={158} who="mei" flip armL={-20} armR={14} mouth="smile" seed={9325} />
        <Person x={536} y={304} h={166} who="lina" flip armL={-20} armR={150} animR="pc-wave" mouth="smile" seed={9326} />
      </> },
      { z: 0.9, node: <><Desk x={540} y={256} w={90} seed={9330} /><ToyBlocks x={578} y={254} s={0.9} seed={9331} /></> },
    ] },
    /* 5 · too fast */
    { ...WIDE, layers: [
      { z: -1, node: <>{nurseryBg(600, 300, 9400)}
        <Shelf x={84} y={112} w={90} h={104} seed={9401} /></> },
      { z: -0.3, node: <Rug x={510} y={292} w={190} h={46} seed={9410} /> },
      peek(30, 268),
      { z: 0, node: <>
        <Person x={52} y={304} h={158} who="mei" armL={-100} armR={14} mouth="o" seed={9420} />
        <Person x={238} y={302} h={164} who="sora" flip armL={-20} armR={-110} mouth="open" look={-8} seed={9421} holdR={<g transform="translate(24 -70)"><PicBook x={0} y={0} s={1.2} rot={4} seed={9422} /></g>} />
        <Person x={454} y={304} h={166} who="lina" flip armL={-100} armR={14} mouth="o" seed={9423} />
        <Person x={496} y={298} h={100} who="kid2" flip sit armL={-30} mouth="o" look={6} seed={9424} />
        <Person x={566} y={298} h={98} who="kid1" flip sit armL={-30} mouth="o" look={-6} seed={9425} />
      </> },
      { z: 0.4, node: <><Whoosh x={178} y={176} len={34} rot={0} /><Whoosh x={176} y={196} len={28} rot={0} />
        <Txt x={500} y={196} s={20} t="?" c={C.red2} /><Txt x={560} y={206} s={16} t="?" c={C.blue} /></> },
      { z: 0.9, node: <><Desk x={-30} y={262} w={90} seed={9430} /></> },
    ] },
    /* 6 · slowly, clapping */
    { ...SQ, layers: [
      { z: -1, node: <>{nurseryBg(300, 300, 9500)}
        <Window x={116} y={110} w={64} h={52} seed={9501}><rect x={116} y={110} width={64} height={52} fill="#CDEBF8" /><Sun x={150} y={128} r={11} seed={9502} /></Window></> },
      { z: -0.3, node: <Rug x={206} y={290} w={190} h={46} seed={9510} /> },
      peek(288, 270),
      { z: 0, node: <>
        <Person x={70} y={304} h={166} who="sora" armL={-20} armR={-100} mouth="smile" seed={9520} holdR={<g transform="translate(26 -66)"><PicBook x={0} y={0} s={1.1} rot={-4} seed={9521} /></g>} />
        <Person x={156} y={296} h={106} who="kid1" flip sit armL={150} animL="pc-cheer" mouth="open" seed={9522} />
        <Person x={206} y={298} h={102} who="kid2" flip sit armL={150} animL="pc-cheer2" mouth="open" seed={9523} />
        <Person x={254} y={296} h={106} who="kid1" flip sit armL={150} animL="pc-cheer" mouth="smile" seed={9524} />
      </> },
      { z: 0.5, node: <><Heart x={188} y={190} s={1} cls="pc-twinkle" /><Heart x={250} y={196} s={0.8} cls="pc-twinkle2" c="#F7A1B6" /><Heart x={120} y={176} s={0.7} cls="pc-twinkle" /></> },
      { z: 0.9, node: <ToyBlocks x={290} y={306} s={1.2} seed={9530} /> },
    ] },
    /* 7 · thank you card */
    { ...SQ, layers: [
      { z: -1, node: <>{nurseryBg(300, 300, 9600)}
        <Poster x={146} y={216} w={72} h={64} c="#FFFDF6" rot={-3} seed={9601}><Txt x={0} y={-18} s={9} t="THANK YOU" c={C.red2} /><Heart x={-16} y={-3} s={0.9} /><Caterpillar x={-6} y={18} s={0.6} n={3} seed={9602} /><P d={blob(16, 2, 9, 9, 9603)} c={C.yellow} /></Poster></> },
      peek(270, 270),
      { z: 0, node: <>
        <Person x={64} y={306} h={168} who="mom" armL={-20} armR={14} mouth="smile" seed={9610} holdR={nameTag(9611)} />
        <Person x={228} y={304} h={160} who="sora" flip armL={150} animL="pc-cheer" armR={-14} mouth="open" seed={9612} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={262} w={360} seed={9620} /><ToyBlocks x={150} y={260} s={0.9} seed={9621} /></> },
    ] },
    /* 8 · what kind of job? */
    { ...WIDE, layers: [
      { z: -1, node: <>{nurseryBg(600, 300, 9700, '#FFEBC4')}
        <Window x={196} y={110} w={64} h={52} seed={9701}><rect x={196} y={110} width={64} height={52} fill="#FBD9A8" /><Sun x={230} y={140} r={12} seed={9702} /></Window>
        <Garland x={300} y={100} w={160} seed={9703} /></> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={66} y={304} h={160} who="lina" armL={-20} armR={14} mouth="open" seed={9710} />
        <Person x={160} y={302} h={168} who="mom" armL={-20} armR={150} animR="pc-wave" mouth="smile" seed={9711} holdR={nameTag(9712)} />
        <Person x={266} y={302} h={162} who="sora" armL={150} animL="pc-cheer" armR={-14} mouth="open" seed={9713} />
        <Person x={440} y={302} h={156} who="mei" flip armL={-20} armR={14} mouth="smile" seed={9714} />
        <Person x={522} y={298} h={100} who="kid1" flip armL={150} animL="pc-wave" armR={14} mouth="open" seed={9715} />
        <Person x={578} y={300} h={98} who="kid2" flip armL={150} animL="pc-wave" armR={14} mouth="open" seed={9716} />
      </> },
      { z: 0.9, node: <><Desk x={350} y={252} w={60} seed={9720} /><ToyBlocks x={380} y={250} s={0.9} seed={9721} /></> },
    ] },
  ],
  'singapore-trip': [
    /* 1 · the day before the holiday */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F6E6C8', 10000, [430, 96])}
        <Poster x={338} y={186} w={74} h={56} c="#FFFDF6" seed={10005}><Plane x={0} y={-8} s={0.4} seed={10006} /><Txt x={0} y={18} s={8} t="SINGAPORE" c={C.blue} /></Poster></> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={96} y={302} h={158} who="sora" armL={-20} armR={14} mouth="smile" seed={10010} />
        <Person x={244} y={300} h={156} who="mei" armL={-20} armR={-100} mouth="open" seed={10011} />
        <Suitcase x={398} y={302} s={0.9} seed={10012} />
        <Person x={454} y={304} h={164} who="lina" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={10013} />
      </> },
      { z: 0.9, node: <Desk x={510} y={250} w={100} seed={10020} /> },
    ] },
    /* 2 · bus or flight? */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F6E6C8', 10100)}
        <Poster x={150} y={186} w={62} h={48} c="#FFFDF6" seed={10105}><Plane x={0} y={0} s={0.34} seed={10106} /></Poster></> },
      peek(20, 268),
      { z: 0, node: <>
        <Person x={76} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="o" look={-4} seed={10110} />
        <Person x={222} y={304} h={160} who="lina" flip armL={-20} armR={14} mouth="smile" seed={10111} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={262} w={360} seed={10120} /> },
    ] },
    /* 3 · at the airport */
    { ...SQ, layers: [
      { z: -1, node: <>{airportBg(300, 300, 10200)}</> },
      peek(20, 268),
      { z: 0, node: <>
        <Person x={72} y={304} h={168} who="mom" armL={-100} armR={14} mouth="open" seed={10210} />
        <Person x={222} y={304} h={158} who="lina" flip armL={-20} armR={-20} mouth="smile" seed={10211} holdR={<g transform="translate(22 -62)"><Phone x={0} y={0} s={1.5} rot={-10} seed={10212} /></g>} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={10220} /><Suitcase x={140} y={308} s={0.9} seed={10221} /><Suitcase x={272} y={310} s={0.75} seed={10222} /></> },
    ] },
    /* 4 · the Merlion */
    { ...WIDE, layers: [
      ...sgBg(600, 10300),
      { z: -0.4, node: <><Palm x={70} y={296} s={1.05} seed={10310} /><Palm x={566} y={292} s={0.9} seed={10311} /></> },
      { z: -0.3, node: <Merlion x={328} y={292} s={1.2} seed={10320} /> },
      peek(500, 280),
      { z: 0, node: <>
        <Person x={215} y={302} h={160} who="lina" armL={-20} armR={-100} mouth="open" seed={10330} />
        <Person x={440} y={304} h={168} who="mom" flip armL={-20} armR={-100} mouth="smile" seed={10331} />
      </> },
      { z: 0.9, node: <><P d={blob(500, 296, 56, 32, 10390, 0.1)} c={C.leaf} sh /><P d={blob(556, 304, 40, 24, 10391, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 5 · Little India */
    { ...WIDE, layers: [
      ...sgBg(600, 10400, '#D8EEF8'),
      { z: -0.9, node: <Shophouses x0={-10} x1={610} y={254} h={170} seed={10410} /> },
      { z: -0.4, node: <Mural x={346} y={192} w={112} h={72} seed={10420} /> },
      peek(566, 278),
      { z: 0, node: <>
        <Person x={241} y={302} h={168} who="mom" armL={-20} armR={-100} mouth="open" seed={10430} />
        <Person x={451} y={304} h={160} who="lina" flip armL={-20} armR={-100} mouth="o" seed={10431} />
      </> },
      { z: 0.9, node: <><P d={rr(528, 266, 72, 36, 4, 10440)} c={C.wood2} sh /><Flower x={546} y={266} s={1.1} c={C.pink2} seed={10441} /><Flower x={570} y={266} s={1.2} c={C.yellow} seed={10442} /><Flower x={592} y={266} s={1} c={C.orange} seed={10443} /></> },
    ] },
    /* 6 · the golden dome */
    { ...SQ, layers: [
      ...sgBg(300, 10500),
      peek(128, 248),
      { z: -0.4, node: <Mosque x={158} y={262} s={1.05} seed={10510} /> },
      { z: 0, node: <>
        <Person x={66} y={306} h={160} who="lina" armL={-20} armR={-100} mouth="open" seed={10520} holdL={<g transform="translate(-20 -54)"><Camera x={0} y={0} s={1.2} seed={10521} /></g>} />
        <Person x={246} y={304} h={168} who="mom" flip armL={-20} armR={-100} mouth="smile" seed={10522} />
      </> },
      { z: 0.9, node: <><P d={blob(150, 310, 150, 40, 10590, 0.06)} c={C.leaf2} sh /></> },
    ] },
    /* 7 · many languages */
    { ...SQ, layers: [
      ...sgBg(300, 10600, '#D8EEF8'),
      peek(150, 242),
      { z: -0.4, node: <Stall x={96} y={262} w={110} h={112} c={C.red} seed={10610}><Poster x={150} y={196} w={44} h={26} c="#FFFDF6" seed={10612}><Txt x={0} y={6} s={15} t="$3" c={C.red2} /></Poster></Stall> },
      { z: 0, node: <>
        <Person x={50} y={306} h={160} who="lina" armL={-20} armR={-100} mouth="open" seed={10620} />
        <Person x={252} y={304} h={168} who="mom" flip armL={-20} armR={-100} mouth="smile" seed={10621} />
      </> },
      { z: 0.9, node: <><Coin x={120} y={252} r={6} seed={10630} /><Coin x={134} y={254} r={6} seed={10631} /></> },
    ] },
    /* 8 · after the holiday */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F6E6C8', 10700, [436, 96])}
        <Poster x={352} y={190} w={64} h={50} c="#FFFDF6" rot={-2} seed={10705}><Merlion x={0} y={20} s={0.28} seed={10706} /></Poster></> },
      peek(586, 266),
      { z: 0, node: <>
        <Person x={64} y={302} h={156} who="mei" armL={-20} armR={14} mouth="open" seed={10710} />
        <Person x={256} y={304} h={164} who="lina" armL={-20} armR={-100} mouth="smile" seed={10711} holdL={<g transform="translate(-22 -54)"><Camera x={0} y={0} s={1.2} seed={10712} /></g>} />
        <Person x={446} y={302} h={162} who="sora" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={10713} />
      </> },
      { z: 0.9, node: <Desk x={520} y={250} w={100} seed={10720} /> },
    ] },
  ],
  'design-fair': [
    /* 1 · the Universal Design Fair at City Hall */
    { ...WIDE, layers: [
      { z: -1, node: <>{fairBg(600, 300, 11000)}
        <Poster x={346} y={170} w={116} h={56} c="#FFFDF6" seed={11001}><Txt x={0} y={-6} s={14} t="DESIGN FAIR" c={C.blue} /><Txt x={0} y={14} s={10} t="for everyone" c={C.red2} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={11010} />
        <Person x={150} y={300} h={162} who="sora" armL={150} animL="pc-wave" armR={-14} mouth="open" seed={11011} />
        <Person x={244} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={11012} />
        <Person x={451} y={304} h={166} who="mom" flip armL={-100} armR={14} mouth="open" seed={11013} holdR={nameTag(11014)} />
      </> },
      { z: 0.9, node: <><Desk x={510} y={250} w={100} seed={11020} /><Bottle x={536} y={246} s={1.1} seed={11021} /><ShampooBottle x={568} y={246} s={1.15} seed={11022} /></> },
    ] },
    /* 2 · the bottle with ridges */
    { ...SQ, layers: [
      { z: -1, node: <>{fairBg(300, 300, 11100)}</> },
      peek(272, 274),
      { z: 0, node: <>
        <Person x={46} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="o" look={-4} seed={11110} />
        <Person x={196} y={304} h={168} who="mom" flip armL={-100} armR={14} mouth="open" seed={11111} holdR={nameTag(11112)} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={11120} /><Bottle x={104} y={262} s={1.6} seed={11121} /><ShampooBottle x={142} y={262} s={1.7} seed={11122} /></> },
    ] },
    /* 3 · Sora in a wheelchair meets the stairs */
    { ...SQ, layers: [
      { z: -1, node: <>{fairBg(300, 300, 11200)}
        <Poster x={244} y={150} w={80} h={36} c="#FFFDF6" seed={11201}><Txt x={0} y={-2} s={10} t="CITY HALL" c={C.blue} /><Txt x={0} y={11} s={9} t="2F" c={C.red2} /></Poster></> },
      peek(286, 264),
      { z: -0.2, node: <Stairs x={186} y={304} n={3} sw={36} sh={26} seed={11210} /> },
      { z: -0.05, node: <Wheelchair x={58} y={302} part="back" seed={11220} /> },
      { z: 0, node: <>
        <Person x={58} y={256} h={150} who="sora" sit armL={20} armR={-20} mouth="sad" seed={11221} />
        <Person x={150} y={306} h={160} who="mei" armL={-20} armR={-100} mouth="o" seed={11222} />
      </> },
      { z: 0.4, node: <Wheelchair x={58} y={302} part="front" seed={11220} /> },
    ] },
    /* 4 · the ramp */
    { ...WIDE, layers: [
      { z: -1, node: <>{fairBg(600, 300, 11300)}
        <Poster x={540} y={150} w={96} h={40} c="#FFFDF6" seed={11301}><Txt x={0} y={5} s={13} t="CITY HALL" c={C.blue} /></Poster></> },
      peek(570, 284),
      { z: -0.3, node: <><Ramp x0={150} y0={300} x1={490} y1={248} seed={11310} /><P d={rr(488, 248, 140, 110, 0, 11311)} c="#C2AC88" /></> },
      { z: -0.05, node: <g transform="rotate(-8.7 260 283)"><Wheelchair x={260} y={283} part="back" seed={11320} /></g> },
      { z: 0, node: <>
        <Person x={62} y={304} h={166} who="mom" armL={-20} armR={-100} mouth="open" seed={11321} holdR={nameTag(11322)} />
        <g transform="rotate(-8.7 260 283)"><Person x={260} y={237} h={150} who="sora" sit armL={150} animL="pc-cheer" armR={-120} animR="pc-cheer2" mouth="open" seed={11323} /></g>
        <Person x={460} y={253} h={150} who="mei" armL={-20} armR={14} mouth="smile" seed={11324} />
      </> },
      { z: 0.4, node: <g transform="rotate(-8.7 260 283)"><Wheelchair x={260} y={283} part="front" seed={11320} /></g> },
      { z: 0.9, node: <Plant x={570} y={312} s={1.5} seed={11330} /> },
    ] },
    /* 5 · the picture signs */
    { ...WIDE, layers: [
      { z: -1, node: <>{fairBg(600, 300, 11400)}
        <PictoSign x={150} y={196} s={1.4} kind="exit" seed={11401} />
        <PictoSign x={366} y={196} s={1.5} kind="toilet" seed={11402} /></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={56} y={302} h={160} who="sora" armL={-20} armR={14} mouth="o" look={-4} seed={11410} />
        <Person x={235} y={304} h={158} who="lina" armL={-20} armR={-100} mouth="open" seed={11411} />
        <Person x={451} y={304} h={166} who="mom" flip armL={-20} armR={14} mouth="smile" seed={11412} holdR={nameTag(11413)} />
      </> },
      { z: 0.9, node: <Desk x={520} y={250} w={100} seed={11420} /> },
    ] },
    /* 6 · scissors for left-handed and right-handed people */
    { ...SQ, layers: [
      { z: -1, node: <>{fairBg(300, 300, 11500)}</> },
      peek(272, 276),
      { z: 0, node: <>
        <Person x={46} y={306} h={166} who="mom" armL={-20} armR={-100} mouth="open" seed={11510} holdR={nameTag(11511)} />
        <Person x={200} y={304} h={160} who="mei" flip armL={150} animL="pc-cheer" armR={14} mouth="smile" seed={11512} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={11520} />
        <Scissors x={104} y={262} s={1.1} seed={11521} /><Scissors x={146} y={262} s={1.1} flip seed={11522} />
        <Txt x={104} y={292} s={14} t="R" c={C.navy} /><Txt x={146} y={292} s={14} t="L" c={C.navy} /></> },
    ] },
    /* 7 · the automatic door (Sora pulls, but it opens by itself) */
    { ...SQ, layers: [
      { z: -1, node: <>{fairBg(300, 300, 11600)}</> },
      peek(272, 274),
      { z: -0.4, node: <AutoDoor x={146} y={264} w={100} h={134} open={0.45} seed={11610} /> },
      { z: 0, node: <>
        <Person x={40} y={306} h={160} who="sora" armL={-100} armR={-100} mouth="o" look={-6} seed={11620} />
        <Person x={238} y={304} h={156} who="lina" flip armL={-20} armR={-100} mouth="smile" seed={11621} />
      </> },
      { z: 0.9, node: <Plant x={272} y={310} s={1.5} seed={11630} /> },
    ] },
    /* 8 · design for everyone */
    { ...WIDE, layers: [
      { z: -1, node: <>{fairBg(600, 300, 11700)}
        <Poster x={178} y={186} w={100} h={52} c="#FFFDF6" seed={11701}><Txt x={0} y={-4} s={14} t="DESIGN" c={C.blue} /><Txt x={0} y={14} s={14} t="FOR ALL" c={C.red2} /></Poster></> },
      peek(22, 272),
      { z: -0.4, node: <AutoDoor x={528} y={264} w={96} h={134} open={0.5} seed={11710} /> },
      { z: 0, node: <>
        <Person x={62} y={304} h={160} who="lina" armL={-20} armR={14} mouth="open" seed={11720} />
        <Person x={265} y={304} h={156} who="mei" armL={-20} armR={14} mouth="smile" seed={11721} />
        <Person x={446} y={300} h={164} who="sora" armL={150} animL="pc-cheer" armR={-120} animR="pc-cheer2" mouth="open" seed={11722} />
      </> },
      { z: 0.9, node: <Desk x={-20} y={252} w={110} seed={11730} /> },
    ] },
  ],
  'sora-presentation': [
    /* 1 · presentation day */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 12000)}
        <SlideScreen x={332} y={192} w={118} h={74} seed={12001}><Txt x={0} y={-5} s={13} t="SPORTS" c={C.blue} /><Txt x={0} y={14} s={13} t="SURVEY" c={C.red2} /></SlideScreen></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={12010} />
        <Person x={232} y={300} h={154} who="mei" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={12011} />
        <Person x={440} y={300} h={162} who="sora" armL={-20} armR={14} mouth="open" seed={12012} />
      </> },
      { z: 0.9, node: <Desk x={516} y={250} w={100} seed={12020} /> },
    ] },
    /* 2 · trivia quiz: three balls */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 12100)}</> },
      peek(272, 274),
      { z: 0, node: <>
        <Person x={40} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={12110} />
        <Person x={208} y={304} h={168} who="mei" armL={-20} armR={14} mouth="smile" seed={12111} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={12120} />
        <VolleyBall x={84} y={243} r={16} seed={12121} /><Soccer x={120} y={241} r={18} seed={12122} /><BasketBall x={158} y={238} r={21} seed={12123} /></> },
    ] },
    /* 3 · the first try: tiny slide, Sora looks at the screen */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 12200)}
        <SlideScreen x={125} y={206} w={84} h={62} seed={12201}><Txt x={0} y={-17} s={8} t="SPORTS" c={C.blue} /><TinyText x0={-32} y0={-8} len={64} n={7} seed={12202} /></SlideScreen></> },
      peek(272, 274),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="o" look={-12} seed={12210} />
        <Person x={204} y={304} h={166} who="lina" armL={-20} armR={14} mouth="open" seed={12211} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={12220} /> },
    ] },
    /* 4 · feedback */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 12300)}
        <Poster x={362} y={190} w={100} h={50} c="#FFFDF6" seed={12301}><Txt x={0} y={-3} s={14} t="EYE" c={C.blue} /><Txt x={0} y={15} s={12} t="CONTACT" c={C.red2} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={62} y={302} h={158} who="lina" armL={-20} armR={14} mouth="open" seed={12310} />
        <Person x={264} y={300} h={156} who="mei" armL={-20} armR={-100} mouth="open" seed={12311} />
        <Person x={462} y={300} h={162} who="sora" armL={-20} armR={14} mouth="sad" look={6} seed={12312} />
      </> },
      { z: 0.9, node: <Desk x={518} y={250} w={100} seed={12320} /> },
    ] },
    /* 5 · the second try: a big graph */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 12400)}
        <SlideScreen x={96} y={198} w={162} h={116} seed={12401}>
          <SurveyGraph w={162} h={116} title="FAVORITE SPORT" max={8} seed={12402} bars={[
            { t: 'BASKET', v: 3, c: C.orange }, { t: 'VOLLEY', v: 3, c: C.sea }, { t: 'TENNIS', v: 7, c: C.green2 }, { t: 'SOCCER', v: 7, c: C.red }]} />
        </SlideScreen></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={222} y={300} h={164} who="sora" flip armL={-20} armR={-100} mouth="open" seed={12410} />
        <Person x={352} y={302} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={12411} />
        <Person x={462} y={302} h={158} who="lina" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={12412} />
      </> },
      { z: 0.9, node: <Desk x={518} y={250} w={100} seed={12420} /> },
    ] },
    /* 6 · tennis and soccer: 35% each */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 12500)}
        <SlideScreen x={125} y={206} w={92} h={70} seed={12501}>
          <SurveyGraph w={92} h={70} max={8} seed={12502} bars={[{ t: 'TENNIS', v: 7, c: C.green2, top: '35%' }, { t: 'SOCCER', v: 7, c: C.red, top: '35%' }]} />
        </SlideScreen></> },
      peek(272, 274),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={12510} />
        <Person x={206} y={304} h={168} who="mei" armL={150} animL="pc-cheer" armR={14} mouth="smile" seed={12511} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={12520} /> },
    ] },
    /* 7 · the conclusion nobody expected: curling */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 12600)}
        <SlideScreen x={125} y={206} w={92} h={70} seed={12601}>
          <Txt x={0} y={-25} s={8} t="CONCLUSION" c={C.blue} /><Txt x={0} y={-12} s={11} t="CURLING" c={C.red2} /><CurlingStone x={0} y={30} s={1.1} seed={12602} />
        </SlideScreen></> },
      peek(272, 274),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={12610} />
        <Person x={206} y={304} h={168} who="mei" flip armL={-20} armR={-100} mouth="o" look={-4} seed={12611} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={12620} /> },
    ] },
    /* 8 · better delivery; Sora still loves curling */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 12700)}
        <Poster x={362} y={190} w={100} h={50} c="#FFFDF6" seed={12701}><Txt x={0} y={-3} s={14} t="GOOD" c={C.blue} /><Txt x={0} y={15} s={11} t="DELIVERY" c={C.red2} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={62} y={302} h={158} who="lina" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={12710} />
        <Person x={264} y={300} h={156} who="mei" armL={-20} armR={14} mouth="smile" seed={12711} />
        <Person x={462} y={300} h={164} who="sora" armL={150} animL="pc-cheer" armR={-120} animR="pc-cheer2" mouth="open" seed={12712} />
      </> },
      { z: 0.9, node: <><Desk x={518} y={250} w={100} seed={12720} /><CurlingStone x={572} y={244} s={1} seed={12721} /></> },
    ] },
  ],
  'ramen-vacation': [
    /* 1 · first day after spring vacation (sakura outside) */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 13000)}
        <Window x={296} y={104} w={88} h={64} seed={13001}><rect x={296} y={104} width={88} height={64} fill="#CDEBF8" /><Sakura x={322} y={176} s={0.62} seed={13002} /><Sakura x={364} y={180} s={0.5} seed={13003} /></Window></> },
      peek(586, 268),
      { z: -0.3, node: <Petals w={600} h={300} n={10} seed={13005} /> },
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={13010} />
        <Person x={232} y={300} h={154} who="mei" armL={-20} armR={14} mouth="open" seed={13011} />
        <Person x={428} y={300} h={162} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={13012} />
      </> },
      { z: 0.9, node: <Desk x={516} y={250} w={100} seed={13020} /> },
    ] },
    /* 2 · Sora dreams of ramen */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 13100)}</> },
      peek(272, 280),
      { z: -0.2, node: <DreamCloud x={125} y={196} s={0.85} seed={13101}><RamenBowl x={0} y={14} s={0.62} soup="tonkotsu" top="cepg" steam={false} seed={13102} /></DreamCloud> },
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={13110} />
        <Person x={208} y={304} h={168} who="lina" flip armL={-20} armR={14} mouth="o" seed={13111} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={13120} /> },
    ] },
    /* 3 · the truth: an instant noodle cup */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 13200)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="lina" armL={-20} armR={14} mouth="open" seed={13210} />
        <Person x={208} y={304} h={168} who="sora" flip armL={-20} armR={14} mouth="smile" look={8} seed={13211} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={13220} /><InstantCup x={125} y={265} s={1.6} open seed={13221} /></> },
    ] },
    /* 4 · flashback: Sora's kitchen, kettle, timer, a tower of empty cups */
    { ...WIDE, layers: [
      { z: -1, node: <>{ramenBg(600, 300, 13300, '#F6E3C0')}
        <Window x={62} y={112} w={82} h={58} seed={13301}><rect x={62} y={112} width={82} height={58} fill="#CDEBF8" /><Sakura x={100} y={178} s={0.6} seed={13302} /></Window>
        <Fridge x={508} y={128} seed={13303} /></> },
      peek(470, 264),
      { z: 0, node: <>
        <Person x={266} y={300} h={160} who="sora" armL={-20} armR={14} mouth="open" look={-4} seed={13310} />
      </> },
      { z: 0.9, node: <>
        <Table x={110} y={246} w={380} seed={13320} />
        <Kettle x={166} y={243} s={1.15} seed={13321} />
        <InstantCup x={352} y={243} s={1.15} open seed={13322} />
        <Timer x={398} y={228} s={1.1} seed={13323} />
        <CupTower x={448} y={243} s={0.8} seed={13324} />
      </> },
    ] },
    /* 5 · "By the way": Mei and Lina ate at the same shop (two identical bowls) */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 13400)}</> },
      peek(272, 280),
      { z: -0.2, node: <DreamCloud x={125} y={196} s={0.85} seed={13401}>
        <RamenBowl x={-17} y={16} s={0.4} soup="miso" top="bkpg" steam={false} seed={13402} />
        <RamenBowl x={17} y={16} s={0.4} soup="miso" top="bkpg" steam={false} seed={13402} /></DreamCloud> },
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={13410} />
        <Person x={208} y={304} h={168} who="mei" flip armL={-20} armR={14} mouth="smile" seed={13411} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={13420} /> },
    ] },
    /* 6 · Mei's mom's ramen shop: the real thing */
    { ...SQ, layers: [
      { z: -1, node: <>{ramenBg(300, 300, 13500)}
        <Noren x={84} y={150} w={84} h={36} seed={13501} /></> },
      peek(272, 276),
      { z: 0, node: <>
        <Person x={44} y={312} h={156} who="mmom" armL={150} animL="pc-wave" armR={-20} mouth="open" seed={13511} holdR={chefCap(13512)} />
        <Person x={208} y={312} h={162} who="sora" flip armL={-20} armR={14} mouth="open" look={-6} seed={13514} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={262} w={360} seed={13520} /><RamenBowl x={125} y={260} s={1.4} soup="tonkotsu" top="cepg" seed={13523} /></> },
    ] },
  ],
  /* ---------- comic 33 (v59): G7 U1 "Club Day for the Aliens!" ---------- */
  'alien-club-day': [
    /* 1 · Club Day: three new students arrive (spring) */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill={C.sky} /><Cloud x={130} y={70} s={0.8} seed={14001} cls="pc-drift" /><Cloud x={480} y={56} s={0.6} seed={14002} cls="pc-drift2" /></> },
      { z: -0.8, node: <><Tsukuba x0={330} x1={600} y={214} h={72} c={C.tsukuba2} seed={14003} /><P d={band(-40, 640, 206, 6, 2, 340, 14004)} c="#B8DDA0" /><SchoolBldg x={150} y={208} s={1.45} seed={14005} /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 238, 4, 3, 340, 14006)} c={C.grass} /><Sakura x={160} y={262} s={1.1} seed={14010} /><Sakura x={560} y={260} s={1.05} seed={14020} /></> },
      { z: -0.3, node: <Signpost x={338} y={266} s={0.95} t="CLUB" seed={14030} /> },
      peek(554, 286),
      { z: 0, node: <>
        <Person x={64} y={298} h={168} who="mei" armL={-20} armR={14} mouth="smile" seed={14040} />
        <Person x={234} y={298} h={172} who="sora" armL={150} animL="pc-wave" armR={14} mouth="open" seed={14041} />
        <Alien x={430} y={294} h={132} kind="zib" flip armL={160} animL="pc-wave" armR={-20} mouth="open" seed={14042} />
        <Alien x={504} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={14043} />
        <Alien x={566} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="flat" seed={14044} />
      </> },
      { z: 0.4, node: <Petals w={600} h={300} n={14} seed={14050} /> },
      { z: 0.9, node: <><P d={blob(24, 314, 70, 36, 14060, 0.1)} c={C.leaf} sh /><P d={blob(584, 316, 62, 36, 14061, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · Are you Japanese? No, I am not (Zog) */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F9E8C8', 14100)}<JapanFlag x={125} y={262} s={1} seed={14101} /></> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="lina" armL={-20} armR={14} mouth="open" seed={14110} />
        <Alien x={208} y={300} h={134} kind="pip" flip armL={-70} armR={70} mouth="smile" seed={14111} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={14120} /> },
    ] },
    /* 3 · Blorp is a big fan of rugby */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#DDF0DD', 14200)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={14210} />
        <Alien x={208} y={300} h={128} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={14211} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={14220} /><RugbyBall x={125} y={250} s={1.5} seed={14221} /></> },
    ] },
    /* 4 · anime or comics? (club posters on the wall) */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F3E3F7', 14300)}
        <Poster x={162} y={178} w={62} h={80} c="#FFFDF6" seed={14301}><Txt x={0} y={-16} s={11} t="ANIME" c={C.red2} /><P d={blob(0, 12, 15, 15, 14302)} c={C.pink} /><circle cx={-5} cy={10} r={2} fill={C.dark} /><circle cx={5} cy={10} r={2} fill={C.dark} /></Poster>
        <Poster x={366} y={182} w={62} h={80} c="#FFF6C9" seed={14303}><Txt x={0} y={-16} s={11} t="COMIC" c={C.blue} /><Burst x={0} y={12} r={19} t="POW" ts={9} seed={14304} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Alien x={58} y={300} h={132} kind="zib" armL={-20} armR={-100} mouth="open" seed={14310} />
        <Alien x={266} y={300} h={124} kind="pip" armL={-70} armR={70} mouth="smile" seed={14311} />
        <Person x={460} y={300} h={164} who="mei" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={14312} />
      </> },
      { z: 0.9, node: <><Desk x={516} y={250} w={100} seed={14320} /><Book x={545} y={234} w={30} h={22} c={C.red} rot={-5} seed={14321} /><Book x={550} y={215} w={26} h={20} c={C.blue} rot={4} seed={14322} /><Book x={592} y={236} w={24} h={18} c={C.green2} rot={3} seed={14323} /></> },
    ] },
    /* 5 · the art club: Zib wants to draw UFOs */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#FBE4D8', 14400)}
        <Poster x={362} y={178} w={96} h={72} c="#FFFDF6" seed={14401}><UFO x={0} y={8} s={0.55} seed={14402} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={61} y={300} h={164} who="mei" armL={-20} armR={14} mouth="open" seed={14410} />
        <Alien x={262} y={300} h={134} kind="zib" armL={-20} armR={-100} mouth="open" seed={14411} />
        <Person x={462} y={300} h={162} who="lina" flip armL={150} animL="pc-cheer" armR={14} mouth="smile" seed={14412} />
      </> },
      { z: 0.9, node: <><Desk x={516} y={250} w={100} seed={14420} /><PaintCup x={546} y={246} c={C.blue} seed={14421} /><PaintCup x={572} y={247} c={C.red} seed={14422} /><Pencil x={600} y={238} len={34} rot={70} seed={14423} /></> },
    ] },
    /* 6 · Are you number one? No: number one hundred */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#E6F0FA', 14500)}<NameBoard x={125} y={198} w={80} h={46} t="No.1" s={24} seed={14501} /></> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={14510} />
        <Alien x={208} y={300} h={130} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="smile" seed={14511} holdR={numBib('100', 14512, true)} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={14520} /> },
    ] },
    /* 7 · Zib does not like swimming ("I am not a fish!") */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#CFE8F7', 14600)}<NameBoard x={125} y={198} w={92} h={46} t="SWIM" s={22} seed={14601} /></> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="lina" armL={-20} armR={14} mouth="open" seed={14610} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={-70} armR={70} mouth="open" seed={14611} holdR={swimRing()} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={14620} /> },
    ] },
    /* 8 · friends now: Hello, everyone! */
    { ...WIDE, layers: [
      ...parkBg(600, '#CDEBF8', 14700, [380, 590]),
      { z: -0.45, node: <><Sakura x={46} y={268} s={1.3} seed={14710} /><Sakura x={574} y={268} s={1.45} seed={14720} /></> },
      peek(572, 274),
      { z: 0, node: <>
        <Person x={58} y={298} h={166} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={14730} />
        <Person x={150} y={298} h={160} who="lina" armL={-20} armR={14} mouth="smile" seed={14731} />
        <Person x={240} y={298} h={168} who="mei" armL={150} animL="pc-wave" armR={14} mouth="open" seed={14732} />
        <Alien x={345} y={296} h={120} kind="pip" armL={150} animL="pc-cheer" armR={-150} animR="pc-cheer2" mouth="smile" seed={14733} />
        <Alien x={445} y={294} h={132} kind="zib" flip armL={160} armR={-160} animL="pc-wave" mouth="open" seed={14734} />
        <Alien x={530} y={296} h={116} kind="blorp" flip look={-6} armL={-70} armR={70} mouth="smile" seed={14735} />
      </> },
      { z: 0.4, node: <Petals w={600} h={300} n={14} seed={14740} /> },
      { z: 0.9, node: <><P d={blob(482, 316, 50, 36, 14750, 0.1)} c={C.leaf} sh /><P d={blob(440, 322, 28, 22, 14751, 0.1)} c={C.green2} /><P d={rr(-30, 248, 104, 70, 16, 14752, 1.4)} c={C.green2} sh /><P d={rr(560, 248, 100, 70, 16, 14753, 1.4)} c={C.leaf} sh /><P d={blob(24, 250, 40, 13, 14754)} c={C.leaf2} /><P d={blob(604, 250, 44, 13, 14755)} c={C.leaf2} /></> },
    ] },
  ],
  'new-teacher-renji': [
    /* 1 · a new teacher is coming */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 14000)}
        <Poster x={330} y={190} w={92} h={58} c="#FFFDF6" seed={14001}><Txt x={0} y={-4} s={15} t="NEW" c={C.blue} /><Txt x={0} y={14} s={11} t="TEACHER" c={C.red2} /></Poster></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={80} y={302} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={14010} />
        <Person x={232} y={300} h={156} who="sora" armL={-20} armR={14} mouth="o" look={-4} seed={14011} />
        <Person x={428} y={300} h={154} who="mei" armL={-20} armR={-100} mouth="open" seed={14012} />
      </> },
      { z: 0.9, node: <Desk x={516} y={250} w={100} seed={14020} /> },
    ] },
    /* 2 · Mr. Renji says hello; Is she Lina? Yes, she is. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 14100)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={40} y={306} h={172} who="renji" armL={-100} armR={14} mouth="open" seed={14110} holdR={nameTag(14111)} />
        <Person x={122} y={306} h={150} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={14112} />
        <Person x={204} y={304} h={154} who="mei" armL={-20} armR={14} mouth="open" seed={14113} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={14120} /> },
    ] },
    /* 3 · Excuse me. Is she Lina? (it is Mei!) */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 14200)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={40} y={306} h={168} who="renji" armL={-100} armR={14} mouth="o" seed={14210} holdR={nameTag(14211)} />
        <Person x={126} y={306} h={148} who="mei" armL={-20} armR={14} mouth="flat" seed={14212} />
        <Person x={214} y={304} h={154} who="sora" armL={-20} armR={150} animR="pc-wave" mouth="open" seed={14213} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={14220} /> },
    ] },
    /* 4 · Kerala is in India, not China */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 14300)}<IndiaMap x={349} y={190} s={1} seed={14301} /></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={100} y={302} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={14310} />
        <Person x={247} y={302} h={156} who="lina" armL={-100} armR={14} mouth="o" look={-4} seed={14311} />
        <Person x={451} y={304} h={172} who="renji" flip armL={-100} armR={14} mouth="open" seed={14312} holdR={nameTag(14313)} />
      </> },
      { z: 0.9, node: <Desk x={516} y={250} w={100} seed={14320} /> },
    ] },
    /* 5 · cricket: a team sport */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 14400)}<Stumps x={348} y={300} s={1.7} seed={14401} /></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={105} y={302} h={154} who="mei" armL={150} animL="pc-cheer" armR={14} mouth="smile" seed={14410} />
        <Person x={247} y={302} h={156} who="sora" armL={-20} armR={-100} mouth="open" seed={14411} />
        <CricketBat x={402} y={300} s={1.15} rot={12} seed={14412} />
        <Person x={451} y={304} h={172} who="renji" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={14413} holdR={nameTag(14414)} />
      </> },
      { z: 0.9, node: <><Desk x={516} y={250} w={100} seed={14420} /><CricketBall x={556} y={235} r={8} seed={14421} /></> },
    ] },
    /* 6 · Can you make sushi? No, I cannot. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 14500)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={40} y={306} h={156} who="lina" armL={-20} armR={-100} mouth="open" seed={14510} />
        <Person x={206} y={304} h={172} who="renji" armL={-20} armR={14} mouth="smile" look={-6} seed={14511} holdR={nameTag(14512)} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={14520} /><SushiPlate x={125} y={260} s={1.3} seed={14521} /></> },
    ] },
    /* 7 · Is it a bird? It is in Minecraft. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 14600)}
        <SlideScreen x={125} y={206} w={92} h={70} seed={14601}>
          <P d={rr(-42, -36, 84, 50, 2, 14602)} c={C.sky} /><P d={rr(-42, 12, 84, 22, 2, 14603)} c={C.grass} />
          <Txt x={0} y={-25} s={7} t="MINECRAFT" c={C.navy} />
          <GrassBlock x={-17} y={20} s={0.5} seed={14604} /><PixelChicken x={19} y={22} s={0.68} seed={14605} />
        </SlideScreen></> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={40} y={306} h={156} who="sora" armL={-20} armR={-100} mouth="o" seed={14610} />
        <Person x={206} y={304} h={172} who="renji" flip armL={-100} armR={14} mouth="open" seed={14611} holdR={nameTag(14612)} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={14620} /> },
    ] },
    /* 8 · Here you are! Thank you! Table tennis */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 14700)}</> },
      peek(520, 254),
      { z: 0, node: <>
        <Person x={76} y={302} h={154} who="mei" armL={-100} armR={14} mouth="smile" seed={14710} holdL={<Racket x={46} y={-78} s={1} rot={90} c={C.red2} seed={14711} />} />
        <Person x={372} y={302} h={156} who="lina" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={14712} />
        <Person x={240} y={304} h={172} who="renji" armL={-20} armR={100} mouth="open" seed={14713} holdR={nameTag(14714)} />
        <Person x={469} y={300} h={156} who="sora" armL={-20} armR={150} animR="pc-cheer" mouth="open" seed={14715} />
      </> },
      { z: 0.9, node: <><PingTable x={330} y={222} w={230} seed={14720} /><circle cx={400} cy={217} r={4} fill="#FFFDF6" stroke="#D9C9A8" strokeWidth={0.8} /></> },
    ] },
  ],
  'alien-school-tour': [
    /* 1 · the school gate: What is this? — our school symbol (Mt. Tsukuba) */
    { ...WIDE, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={680} height={380} fill={C.sky} /><Cloud x={140} y={64} s={0.8} seed={15001} cls="pc-drift" /><Cloud x={500} y={52} s={0.6} seed={15002} cls="pc-drift2" /></> },
      { z: -0.8, node: <><Tsukuba x0={390} x1={620} y={214} h={66} c={C.tsukuba2} seed={15003} /><P d={band(-40, 640, 206, 6, 2, 340, 15004)} c="#B8DDA0" /><SchoolBldg x={120} y={208} s={1.45} seed={15005} /></> },
      { z: -0.55, node: <><P d={band(-40, 640, 238, 4, 3, 340, 15006)} c={C.grass} /><Tree x={18} y={268} s={1.05} c="#E8A04C" seed={15010} /><Tree x={158} y={262} s={0.95} c="#D9703A" seed={15011} /></> },
      { z: -0.3, node: <>
        <P d={rr(308, 228, 7, 44, 2, 15020)} c={C.wood2} /><P d={rr(346, 228, 7, 44, 2, 15021)} c={C.wood2} />
        <Poster x={330} y={196} w={100} h={76} c="#FFFDF6" seed={15022}>
          <Txt x={0} y={-22} s={10} t="OUR SCHOOL" c={C.navy} />
          <Tsukuba x0={-34} x1={34} y={26} h={38} c={C.tsukuba2} seed={15023} />
        </Poster>
      </> },
      peek(566, 288),
      { z: 0, node: <>
        <Person x={64} y={298} h={166} who="mei" armL={-20} armR={14} mouth="smile" seed={15040} />
        <Alien x={232} y={296} h={132} kind="zib" armL={-20} armR={-100} mouth="open" seed={15041} />
        <Person x={427} y={298} h={160} who="lina" flip armL={-20} armR={-100} mouth="open" seed={15042} />
        <Alien x={505} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={15043} />
        <Alien x={566} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={15044} />
      </> },
      { z: 0.9, node: <><P d={blob(24, 314, 70, 36, 15060, 0.1)} c={C.leaf} sh /><P d={blob(584, 316, 62, 36, 15061, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · the hallway: "What is this long room?" — a WALK sign */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 15100)}
        <P d={rr(252, 150, 58, 112, 3, 15101)} c="#B98A58" sh /><P d={rr(260, 160, 42, 60, 2, 15102)} c="#D8B98A" /><circle cx={265} cy={218} r={2.5} fill={C.dark} />
        <NameBoard x={125} y={198} w={92} h={46} t="WALK" s={22} seed={15103} /></> },
      peek(272, 280),
      { z: 0, node: <>
        <Alien x={42} y={300} h={128} kind="pip" armL={-20} armR={-100} mouth="open" seed={15110} />
        <Person x={208} y={306} h={166} who="mei" flip armL={-20} armR={14} mouth="smile" seed={15111} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={15120} /> },
    ] },
    /* 3 · Who is your favorite character? — the school cat */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#FBEFD2', 15200)}
        <Poster x={125} y={190} w={86} h={74} c="#FFF6C9" seed={15201}>
          <Txt x={0} y={-24} s={9} t="SCHOOL CAT" c={C.red2} />
          <Cat x={0} y={28} s={0.52} seed={15202} />
        </Poster></> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={15210} />
        <Alien x={208} y={300} h={128} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={15211} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={15220} /> },
    ] },
    /* 4 · What is the date today? — November 6 on the class calendar */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#E4F1E4', 15300)}<Calendar x={326} y={178} w={104} h={96} month="NOVEMBER" mark={6} seed={15301} /></> },
      peek(586, 268),
      { z: 0, node: <>
        <Alien x={62} y={300} h={132} kind="zib" armL={150} animL="pc-wave" armR={-20} mouth="smile" seed={15310} />
        <Alien x={228} y={300} h={124} kind="pip" armL={-20} armR={-100} mouth="open" seed={15311} />
        <Person x={456} y={300} h={164} who="mei" flip armL={-20} armR={-100} mouth="open" seed={15312} />
      </> },
      { z: 0.9, node: <><Desk x={516} y={250} w={100} seed={15320} /><Book x={545} y={234} w={30} h={22} c={C.blue} rot={-5} seed={15321} /><Book x={550} y={215} w={26} h={20} c={C.red} rot={4} seed={15322} /><Book x={592} y={236} w={26} h={18} c={C.green2} rot={3} seed={15323} /></> },
    ] },
    /* 5 · How do you come to school? — I walk / I come by bus */
    { ...WIDE, layers: [
      ...parkBg(600, '#CDEBF8', 15400, [380, 590]),
      { z: -0.45, node: <><Bus x={352} y={266} s={0.42} seed={15410} /><Tree x={24} y={268} s={1.1} c="#E8A04C" seed={15411} /></> },
      peek(584, 276),
      { z: 0, node: <>
        <Person x={61} y={298} h={170} who="sora" armL={-20} armR={-100} mouth="open" seed={15420} />
        <Person x={256} y={298} h={164} who="mei" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={15421} />
        <Person x={451} y={298} h={158} who="lina" flip armL={-20} armR={-100} mouth="open" seed={15422} />
        <Alien x={536} y={296} h={116} kind="blorp" flip look={-6} armL={-20} armR={20} mouth="smile" seed={15423} />
      </> },
      { z: 0.9, node: <><P d={rr(560, 248, 100, 70, 16, 15430, 1.4)} c={C.leaf} sh /><P d={blob(604, 250, 44, 13, 15431)} c={C.leaf2} /><P d={blob(24, 316, 56, 28, 15432, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 6 · "I come to school by UFO!" */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#CDEBF8" /><Cloud x={225} y={70} s={0.55} seed={15500} cls="pc-drift" /></> },
      { z: -0.8, node: <><Tsukuba x0={140} x1={340} y={232} h={60} c={C.tsukuba2} seed={15501} /><P d={band(-40, 340, 224, 6, 2, 340, 15502)} c="#B8DDA0" /><SchoolBldg x={274} y={228} s={0.78} seed={15503} /></> },
      { z: -0.55, node: <P d={band(-40, 340, 250, 4, 3, 340, 15504)} c={C.grass} /> },
      { z: -0.3, node: <UFO x={125} y={188} s={0.6} beam seed={15510} /> },
      peek(208, 270),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="lina" armL={-20} armR={-100} mouth="open" seed={15520} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={15521} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 15530, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 15531, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 7 · practice after school — a rugby ball and a GAME sign in the gym */
    { ...SQ, layers: [
      { z: -1, node: <>{gymBg(300, 300, 15600)}<NameBoard x={125} y={186} w={86} h={44} t="GAME" s={22} seed={15601} /></> },
      peek(150, 288),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={15610} />
        <Alien x={208} y={300} h={128} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={15611} />
      </> },
      { z: 0.9, node: <><Mat x={-10} y={262} w={320} seed={15620} /><RugbyBall x={125} y={246} s={1.5} seed={15621} /></> },
    ] },
    /* 8 · Good luck! — everyone at the school yard */
    { ...WIDE, layers: [
      ...parkBg(600, '#CDEBF8', 15700, [380, 590]),
      { z: -0.45, node: <><Tree x={30} y={268} s={1.3} c="#E8A04C" seed={15710} /><Tree x={575} y={266} s={1.4} c="#D9703A" seed={15711} /></> },
      peek(586, 276),
      { z: 0, node: <>
        <Person x={60} y={298} h={164} who="mei" armL={-20} armR={14} mouth="smile" seed={15720} />
        <Person x={142} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={15721} />
        <Person x={226} y={298} h={170} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={15722} />
        <Alien x={336} y={296} h={120} kind="pip" armL={150} animL="pc-cheer" armR={-150} animR="pc-cheer2" mouth="smile" seed={15723} />
        <Alien x={450} y={296} h={118} kind="blorp" flip look={-4} armL={-20} armR={20} mouth="open" seed={15724} />
        <Alien x={532} y={296} h={132} kind="zib" flip armL={160} armR={-160} animL="pc-wave" mouth="open" seed={15725} />
      </> },
      { z: 0.9, node: <><P d={rr(560, 248, 100, 70, 16, 15730, 1.4)} c={C.leaf} sh /><P d={blob(604, 250, 44, 13, 15731)} c={C.leaf2} /></> },
    ] },
  ],
  'alien-nz-trip': [
    /* 1 · New Zealand hills: Look at the sheep! — Wow! So many sheep! */
    { ...WIDE, layers: [
      ...nzBg(600, 16300),
      { z: -0.45, node: <>
        <Sheep x={318} y={270} s={1.15} seed={16310} /><Sheep x={376} y={284} s={0.95} flip seed={16311} /><Sheep x={296} y={292} s={0.8} seed={16312} />
        <UFO x={330} y={118} s={0.5} seed={16313} />
      </> },
      peek(568, 272),
      { z: 0, node: <>
        <Person x={60} y={298} h={168} who="sora" armL={-20} armR={14} mouth="open" seed={16320} />
        <Person x={146} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={16321} />
        <Person x={238} y={298} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={16322} />
        <Alien x={440} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={16323} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={16324} />
        <Alien x={568} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={16325} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 310, 44, 20, 16330, 0.1)} c={C.leaf} sh /><P d={blob(590, 312, 40, 18, 16331, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · How many puppies do you have? — three puppies */
    { ...SQ, layers: [
      ...nzBg(300, 16400),
      peek(206, 252),
      { z: -0.2, node: <>
        <Puppy x={92} y={288} s={0.95} seed={16410} /><Puppy x={127} y={292} s={1.05} flip seed={16411} /><Puppy x={162} y={288} s={0.95} seed={16412} />
      </> },
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={16420} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={16421} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 16430, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 16431, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 3 · How many sheep do you have? — a lot of sheep! */
    { ...SQ, layers: [
      ...nzBg(300, 16500),
      { z: -0.4, node: <>
        <Sheep x={96} y={262} s={0.8} seed={16510} /><Sheep x={150} y={258} s={0.75} flip seed={16511} />
        <Sheep x={74} y={288} s={0.95} flip seed={16512} /><Sheep x={176} y={286} s={1} seed={16513} /><Sheep x={124} y={296} s={1.1} seed={16514} />
      </> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="lina" armL={-20} armR={-100} mouth="open" seed={16520} />
        <Alien x={208} y={300} h={128} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={16521} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 16530, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 16531, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 4 · What time is it? — twelve o’clock, noon */
    { ...WIDE, layers: [
      ...nzBg(600, 16600, '#BFE3F5'),
      { z: -0.4, node: <>
        <P d={rr(331, 196, 8, 78, 2, 16610)} c={C.wood2} />
        <WallClock x={335} y={170} r={30} h={12} m={0} seed={16611} />
        <Sun x={540} y={92} r={22} seed={16612} />
      </> },
      peek(586, 276),
      { z: 0, node: <>
        <Alien x={62} y={298} h={132} kind="zib" armL={150} animL="pc-wave" armR={-20} mouth="smile" seed={16620} />
        <Alien x={229} y={298} h={122} kind="pip" armL={-20} armR={-100} mouth="open" seed={16621} />
        <Person x={442} y={298} h={164} who="mei" flip armL={-20} armR={-100} mouth="open" seed={16622} />
        <Alien x={530} y={296} h={114} kind="blorp" flip look={-4} armL={-20} armR={20} mouth="smile" seed={16623} />
      </> },
      { z: 0.9, node: <><P d={rr(560, 248, 100, 70, 16, 16630, 1.4)} c={C.leaf} sh /><P d={blob(604, 250, 44, 13, 16631)} c={C.leaf2} /></> },
    ] },
    /* 5 · What sports do you play? — basketball, soccer and rugby */
    { ...WIDE, layers: [
      ...nzBg(600, 16700),
      { z: -0.3, node: <>
        <BasketBall x={344} y={268} r={19} seed={16710} /><Soccer x={384} y={274} r={13} seed={16711} /><RugbyBall x={506} y={272} s={1.15} rot={-14} seed={16712} />
      </> },
      peek(586, 276),
      { z: 0, node: <>
        <Alien x={61} y={298} h={132} kind="zib" armL={-20} armR={-100} mouth="open" seed={16720} />
        <Person x={150} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={16721} />
        <Person x={259} y={298} h={168} who="sora" armL={-20} armR={-100} mouth="open" seed={16722} />
        <Alien x={451} y={296} h={124} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={16723} />
      </> },
      { z: 0.9, node: <><P d={rr(560, 248, 100, 70, 16, 16730, 1.4)} c={C.leaf} sh /><P d={blob(604, 250, 44, 13, 16731)} c={C.leaf2} /></> },
    ] },
    /* 6 · Look at the front! Please turn right! — the UFO beam lifts a sheep */
    { ...SQ, layers: [
      ...nzBg(300, 16800),
      { z: -0.4, node: <>
        <UFO x={125} y={168} s={0.6} beam seed={16810} />
        <Sheep x={118} y={238} s={0.7} seed={16811} />
      </> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="mei" armL={-20} armR={-100} mouth="open" seed={16820} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={-20} mouth="smile" seed={16821} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 16830, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 16831, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 7 · A kiwi! — I am nervous. Do not worry. */
    { ...SQ, layers: [
      ...nzBg(300, 16900),
      { z: -0.2, node: <Kiwi x={104} y={288} s={1.25} seed={16910} /> },
      peek(208, 232),
      { z: 0, node: <>
        <Alien x={42} y={300} h={122} kind="pip" armL={-20} armR={-100} mouth="o" seed={16920} />
        <Person x={208} y={306} h={166} who="sora" flip armL={-20} armR={14} mouth="smile" seed={16921} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 16930, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 16931, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 8 · five p.m. — sunset, everyone waves goodbye at the UFO */
    { ...WIDE, layers: [
      ...nzBg(600, 17000, '#F8D5A8'),
      { z: -0.4, node: <UFO x={372} y={206} s={0.85} seed={17010} /> },
      peek(586, 276),
      { z: 0, node: <>
        <Person x={56} y={298} h={168} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={17020} />
        <Person x={132} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={17021} />
        <Alien x={227} y={296} h={132} kind="zib" armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={17022} />
        <Alien x={304} y={296} h={118} kind="pip" armL={150} animL="pc-cheer" armR={-150} animR="pc-cheer2" mouth="smile" seed={17023} />
        <Person x={442} y={298} h={164} who="mei" flip armL={-20} armR={-100} mouth="open" seed={17024} />
        <Alien x={526} y={296} h={116} kind="blorp" flip look={-4} armL={-20} armR={20} mouth="smile" seed={17025} />
      </> },
      { z: 0.9, node: <><P d={rr(560, 248, 100, 70, 16, 17030, 1.4)} c={C.leaf} sh /><P d={blob(604, 250, 44, 13, 17031)} c={C.leaf2} /></> },
    ] },
  ],
  'alien-hawaii-trip': [
    /* 1 · Hawaii beach: Zib, how old is your brother? — He is three hundred years old! */
    { ...WIDE, layers: [
      ...hawaiiBg(600, 17200),
      { z: -0.45, node: <>
        <Palm x={338} y={254} s={0.95} seed={17210} /><Palm x={384} y={258} s={0.7} seed={17211} />
        <UFO x={452} y={128} s={0.46} seed={17212} />
      </> },
      peek(568, 272),
      { z: 0, node: <>
        <Person x={60} y={298} h={168} who="sora" armL={-20} armR={14} mouth="open" seed={17220} />
        <Person x={146} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={17221} />
        <Person x={238} y={298} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={17222} />
        <Alien x={440} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={17223} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={17224} />
        <Alien x={568} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={17225} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 310, 44, 20, 17230, 0.1)} c={C.leaf} sh /><P d={blob(590, 312, 40, 18, 17231, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 2 · Does he work here? — Yes, he does. He is a tour guide! */
    { ...SQ, layers: [
      ...hawaiiBg(300, 17300),
      { z: -0.3, node: <>
        <Palm x={92} y={262} s={0.7} seed={17310} />
        <Signpost x={138} y={264} s={1.25} t="TOUR" seed={17311} />
      </> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={17320} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={17321} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 17330, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 17331, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 3 · Does he write a blog? — Yes, he does. He writes about nature. */
    { ...SQ, layers: [
      ...hawaiiBg(300, 17400),
      { z: -0.2, node: <Laptop x={124} y={238} s={1.05} seed={17410}><BlogPage seed={17411} /></Laptop> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="lina" armL={-20} armR={-100} mouth="open" seed={17420} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={17421} />
      </> },
      { z: 0.9, node: <><Table x={68} y={262} w={112} seed={17430} /><P d={blob(16, 306, 52, 22, 17431, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 17432, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 4 · Look! He is in the sea! — Does he surf? Yes, he does. He surfs on the weekend! */
    { ...WIDE, layers: [
      ...hawaiiBg(600, 17500),
      { z: -0.45, node: <>
        <P d={blob(334, 232, 52, 10, 17510, 0.08)} c="#F2FAFF" sh /><P d={blob(318, 226, 30, 8, 17511, 0.1)} c={C.sea2} />
        <SurfBoard x={334} y={226} s={0.9} rot={-6} c={C.orange} seed={17512} />
        <Alien x={334} y={224} h={66} kind="zib" hat={<TourCap seed={17513} />} armL={80} armR={-80} mouth="open" boil={false} seed={17514} />
      </> },
      peek(586, 284),
      { z: 0, node: <>
        <Person x={60} y={298} h={168} who="sora" armL={-20} armR={-100} mouth="smile" seed={17520} />
        <Person x={140} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={17521} />
        <Person x={223} y={298} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={17522} />
        <Alien x={424} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={17523} />
        <Alien x={484} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={17524} />
        <Alien x={534} y={296} h={114} kind="blorp" flip look={-4} armL={-20} armR={20} mouth="smile" seed={17525} />
      </> },
      { z: 0.9, node: <><P d={rr(562, 250, 100, 70, 16, 17530, 1.4)} c={C.leaf} sh /><P d={blob(606, 252, 44, 13, 17531)} c={C.leaf2} /></> },
    ] },
    /* 5 · Does he swim with dolphins? — No, he does not. He surfs with them! */
    { ...WIDE, layers: [
      ...hawaiiBg(600, 17600),
      { z: -0.45, node: <>
        <Dolphin x={316} y={168} s={0.85} rot={-28} seed={17610} />
        <Dolphin x={414} y={176} s={0.75} rot={24} flip seed={17611} />
        <P d={blob(362, 232, 50, 10, 17612, 0.08)} c="#F2FAFF" sh /><P d={blob(348, 226, 28, 8, 17613, 0.1)} c={C.sea2} />
        <SurfBoard x={362} y={226} s={0.9} rot={4} c={C.yellow} seed={17614} />
        <Alien x={362} y={224} h={66} kind="zib" hat={<TourCap seed={17615} />} armL={150} animL="pc-cheer" armR={-80} mouth="open" boil={false} seed={17616} />
      </> },
      peek(586, 284),
      { z: 0, node: <>
        <Alien x={62} y={298} h={122} kind="pip" armL={-20} armR={-100} mouth="open" seed={17620} />
        <Person x={152} y={298} h={164} who="mei" armL={-20} armR={14} mouth="smile" seed={17621} />
        <Alien x={260} y={296} h={132} kind="zib" armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={17622} />
        <Alien x={460} y={296} h={116} kind="blorp" flip look={-4} armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={17623} />
      </> },
      { z: 0.9, node: <><P d={rr(562, 250, 100, 70, 16, 17630, 1.4)} c={C.leaf} sh /><P d={blob(606, 252, 44, 13, 17631)} c={C.leaf2} /></> },
    ] },
    /* 6 · Does he know a popular cafe? — Yes, he does. The owner is his friend! */
    { ...SQ, layers: [
      ...hawaiiBg(300, 17700),
      { z: -0.3, node: <CafeFront x={125} y={266} w={104} seed={17710} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={17720} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={-20} mouth="smile" seed={17721} />
      </> },
      { z: 0.9, node: <><P d={blob(16, 306, 52, 22, 17730, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 17731, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 7 · Does Blorp like fried eggs? — Yes, I do! Ten eggs on top of the patty! */
    { ...SQ, layers: [
      ...hawaiiBg(300, 17800),
      { z: -0.2, node: <EggBurger x={125} y={264} s={1.2} eggs={10} seed={17810} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Alien x={42} y={300} h={122} kind="pip" armL={-20} armR={-100} mouth="o" seed={17820} />
        <Alien x={208} y={300} h={128} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={17821} />
      </> },
      { z: 0.9, node: <><Table x={70} y={264} w={108} seed={17830} /><P d={blob(16, 306, 52, 22, 17831, 0.1)} c={C.leaf} sh /><P d={blob(286, 308, 44, 20, 17832, 0.1)} c={C.green2} sh /></> },
    ] },
    /* 8 · evening — He does not miss Zog. He enjoys surfing! — What a wonderful life! */
    { ...WIDE, layers: [
      ...hawaiiBg(600, 17900, '#F8D5A8'),
      { z: -0.9, node: <Sun x={372} y={176} r={30} seed={17910} /> },
      { z: -0.45, node: <>
        <Palm x={592} y={258} s={0.8} seed={17911} />
        <P d={blob(372, 234, 40, 9, 17912, 0.08)} c="#F2FAFF" sh />
        <SurfBoard x={372} y={230} s={0.8} rot={-4} c={C.orange} seed={17913} />
        <Alien x={372} y={228} h={58} kind="zib" hat={<TourCap seed={17914} />} armL={150} animL="pc-wave" armR={-80} mouth="smile" boil={false} seed={17915} />
      </> },
      peek(586, 284),
      { z: 0, node: <>
        <Person x={56} y={298} h={168} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={17920} />
        <Person x={132} y={298} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={17921} />
        <Alien x={227} y={296} h={132} kind="zib" armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={17922} />
        <Alien x={304} y={296} h={118} kind="pip" armL={150} animL="pc-cheer" armR={-150} animR="pc-cheer2" mouth="smile" seed={17923} />
        <Person x={442} y={298} h={164} who="mei" flip armL={-20} armR={-100} mouth="open" seed={17924} />
        <Alien x={526} y={296} h={116} kind="blorp" flip look={-4} armL={-20} armR={20} mouth="smile" seed={17925} />
      </> },
      { z: 0.9, node: <><P d={rr(562, 250, 100, 70, 16, 17930, 1.4)} c={C.leaf} sh /><P d={blob(606, 252, 44, 13, 17931)} c={C.leaf2} /></> },
    ] },
  ],
  'alien-rakugo-show': [
    /* 1 · the rakugo hall: Do you know her, Mei? — Yes, I do. */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F1DFC0', 18100)}<Noren x={262} y={118} w={112} h={44} t="RAKUGO" seed={18101} /></> },
      peek(586, 268),
      { z: 0, node: <>
        <Person x={70} y={300} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={18110} />
        <Person x={232} y={300} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={18111} />
        <Alien x={338} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={18112} />
        <Person x={440} y={300} h={162} who="mei" flip armL={-20} armR={14} mouth="smile" seed={18113} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={18114} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={18115} />
      </> },
      { z: 0.9, node: <><Desk x={540} y={250} w={70} seed={18120} /><Ticket x={575} y={238} s={0.8} rot={-8} seed={18121} /></> },
    ] },
    /* 2 · Whose ticket is this? — It is mine. Thank you, Pip! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F1DFC0', 18200)}</> },
      { z: -0.2, node: <Ticket x={125} y={204} s={1.5} rot={-6} seed={18210} /> },
      peek(272, 274),
      { z: 0, node: <>
        <Alien x={42} y={304} h={126} kind="pip" armL={-20} armR={-100} mouth="open" seed={18220} />
        <Person x={208} y={304} h={162} who="lina" flip armL={150} animL="pc-wave" armR={14} mouth="smile" seed={18221} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={18230} /> },
    ] },
    /* 3 · Whose cushion is this, Blorp? — It is mine! */
    { ...SQ, layers: [
      { z: -1, node: <>{yoseBg(300, 300, 18300)}</> },
      { z: -0.2, node: <Zabuton x={125} y={254} s={1.3} seed={18310} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={18320} />
        <Alien x={208} y={300} h={118} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={18321} />
      </> },
    ] },
    /* 4 · One minute to the show! Blorp is on the cushion! */
    { ...WIDE, layers: [
      { z: -1, node: <>{yoseBg(600, 300, 18400)}</> },
      peek(568, 252),
      { z: 0, node: <>
        <Person x={60} y={300} h={166} who="sora" armL={-20} armR={14} mouth="open" seed={18410} />
        <Person x={140} y={300} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={18411} />
        <Alien x={232} y={296} h={132} kind="zib" armL={-20} armR={-100} mouth="open" seed={18412} />
        <Person x={338} y={262} h={140} who="kate" armL={14} armR={-100} mouth="o" seed={18413} />
        <Alien x={440} y={234} h={114} kind="blorp" flip look={-6} armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={18414} />
        <Alien x={568} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={18415} />
      </> },
      { z: 0.2, node: <Zabuton x={440} y={252} s={1.4} seed={18420} /> },
    ] },
    /* 5 · She uses a fan as a prop. The fan is a cup now! She drinks tea with it! */
    { ...WIDE, layers: [
      { z: -1, node: <>{yoseBg(600, 300, 18500)}</> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={70} y={300} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={18510} />
        <Person x={232} y={300} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={18511} />
        <Person x={336} y={240} h={124} who="kate" sit armL={14} armR={-70} mouth="open" seed={18512} />
        <Person x={440} y={300} h={162} who="mei" flip armL={-20} armR={14} mouth="smile" seed={18513} />
        <Alien x={512} y={296} h={132} kind="zib" flip armL={-20} armR={20} mouth="smile" seed={18514} />
        <Alien x={570} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="o" seed={18515} />
      </> },
      { z: 0.4, node: <Zabuton x={336} y={256} s={1.25} seed={18520} /> },
      { z: 0.5, node: <>
        <SensuFan x={364} y={190} s={0.62} rot={62} seed={18521} />
        <path d="M388 160q-4 -6 0 -12t0 -12" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      </> },
    ] },
    /* 6 · Which do you like, the fan or the towel? — I like the towel! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#F1DFC0', 18600)}</> },
      peek(125, 278),
      { z: 0, node: <>
        <Alien x={42} y={304} h={134} kind="zib" armL={-20} armR={-100} mouth="open" seed={18610} />
        <Alien x={208} y={304} h={124} kind="pip" flip armL={150} animL="pc-cheer" armR={-20} mouth="smile" seed={18611} />
      </> },
      { z: 0.9, node: <><Table x={62} y={262} w={126} seed={18620} /><SensuFan x={92} y={258} s={0.85} rot={-14} seed={18621} /><Tenugui x={152} y={248} s={0.9} rot={4} seed={18622} /></> },
    ] },
    /* 7 · Look at him! Do you know him, Lina? — Yes, I do. It is a samurai role! */
    { ...SQ, layers: [
      { z: -1, node: <>{yoseBg(300, 300, 18700)}</> },
      peek(208, 232),
      { z: 0, node: <>
        <Person x={125} y={238} h={112} who="kate" sit armL={14} armR={-130} mouth="open" look={-4} seed={18710} />
      </> },
      { z: 0.3, node: <><Zabuton x={125} y={256} s={1.1} seed={18720} /><SensuFan x={160} y={176} s={0.7} rot={28} seed={18721} /></> },
      { z: 0.5, node: <>
        <Alien x={42} y={304} h={126} kind="pip" armL={-20} armR={-100} mouth="open" seed={18730} />
        <Person x={208} y={306} h={160} who="lina" flip armL={150} animL="pc-wave" armR={14} mouth="smile" seed={18731} />
      </> },
    ] },
    /* 8 · The show is over. Rakugo has a long history. She likes us, and we like her! */
    { ...WIDE, layers: [
      { z: -1, node: <>{yoseBg(600, 300, 18800)}</> },
      peek(568, 252),
      { z: 0, node: <>
        <Person x={60} y={300} h={166} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={18810} />
        <Person x={140} y={300} h={158} who="lina" armL={150} animL="pc-cheer2" armR={14} mouth="open" seed={18811} />
        <Person x={228} y={300} h={164} who="mei" armL={150} animL="pc-cheer" armR={-20} mouth="smile" seed={18812} />
        <Person x={336} y={262} h={140} who="kate" look={14} armL={14} armR={-14} mouth="smile" seed={18813} />
        <Alien x={442} y={296} h={114} kind="blorp" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={18814} />
        <Alien x={512} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer2" armR={-20} mouth="open" seed={18815} />
        <Alien x={568} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={18816} />
      </> },
    ] },
  ],
  'alien-think-globally': [
    /* 1 · Mei has a photo from Kenya: My cousin is a volunteer in Kenya, Africa. — Wow! We want to see Kenya! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 19100)}</> },
      { z: -0.4, node: <VillagePhoto x={332} y={160} w={104} h={80} seed={19110} /> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={62} y={300} h={158} who="lina" armL={150} animL="pc-wave" armR={14} mouth="smile" seed={19120} />
        <Person x={146} y={300} h={166} who="sora" armL={-20} armR={14} mouth="open" seed={19121} />
        <Person x={232} y={300} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={19122} />
        <Alien x={440} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={19123} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={19124} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={19125} />
      </> },
    ] },
    /* 2 · The children are happy! — But the river is far from the village. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 19200)}</> },
      { z: -0.2, node: <VillagePhoto x={125} y={200} w={92} h={70} seed={19210} /> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={304} h={160} who="lina" armL={-20} armR={-100} mouth="smile" seed={19220} />
        <Person x={208} y={304} h={162} who="mei" flip armL={150} animL="pc-wave" armR={14} mouth="flat" seed={19221} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={19230} /> },
    ] },
    /* 3 · What do the children need? — They need a well to get water. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 19300)}</> },
      { z: -0.2, node: <><Well x={125} y={262} s={1.2} seed={19310} /><Coin x={92} y={252} r={6} seed={19311} /><Coin x={104} y={256} r={6} seed={19312} /><Coin x={160} y={254} r={6} seed={19313} /></> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={304} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={19320} />
        <Person x={208} y={304} h={162} who="mei" flip armL={150} animL="pc-wave" armR={14} mouth="smile" seed={19321} />
      </> },
      { z: 0.9, node: <Desk x={-30} y={266} w={360} seed={19330} /> },
    ] },
    /* 4 · Kenya is far, but we act locally. What do you want to do, Mei? — I want to reduce plastic waste! */
    { ...WIDE, layers: [
      ...parkBg(600, C.sky, 19400, [380, 540]),
      { z: -0.45, node: <WastePile x={336} y={280} s={1.15} seed={19410} /> },
      peek(570, 252),
      { z: 0, node: <>
        <Alien x={62} y={296} h={132} kind="zib" armL={-20} armR={20} mouth="smile" seed={19420} />
        <Person x={146} y={300} h={166} who="sora" armL={-20} armR={14} mouth="open" seed={19421} />
        <Person x={232} y={300} h={158} who="lina" armL={-20} armR={-100} mouth="open" seed={19422} />
        <Person x={440} y={300} h={164} who="mei" flip armL={150} animL="pc-wave" armR={14} mouth="open" seed={19423} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="o" seed={19424} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={19425} />
      </> },
    ] },
    /* 5 · I use a reusable bag. Try a paper straw! — A paper straw? I want to try it! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 19500)}</> },
      peek(355, 278),
      { z: 0, node: <>
        <Person x={62} y={300} h={166} who="sora" armL={-20} armR={14} mouth="smile" seed={19510} />
        <Person x={146} y={300} h={164} who="mei" armL={-20} armR={14} mouth="smile" seed={19511} />
        <Person x={232} y={300} h={158} who="lina" armL={-20} armR={-100} mouth="open" seed={19512} />
        <Alien x={440} y={296} h={122} kind="pip" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={19513} />
        <Alien x={512} y={296} h={132} kind="zib" flip armL={-20} armR={20} mouth="smile" seed={19514} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={19515} />
      </> },
      { z: 0.9, node: <><Table x={288} y={262} w={134} seed={19520} /><EcoBag x={318} y={260} s={1.5} seed={19521} /><DrinkCup x={382} y={260} s={1.3} seed={19522} /></> },
    ] },
    /* 6 · We collect plastic bottles. — Of course! We do our best! */
    { ...SQ, layers: [
      ...parkBg(300, C.sky, 19600, [150, 280]),
      { z: -0.45, node: <><Bin x={125} y={266} s={1.3} seed={19610} /><Bottle x={78} y={272} s={1.1} rot={-80} seed={19611} /><Bottle x={172} y={274} s={1.1} rot={70} seed={19612} /></> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={304} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={19620} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={19621} />
      </> },
    ] },
    /* 7 · What do you want to do, Blorp? — I eat the curry. No waste! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 19700)}</> },
      peek(150, 280),
      { z: 0, node: <>
        <Person x={42} y={304} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={19720} />
        <Alien x={208} y={304} h={122} kind="blorp" flip armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={19721} />
      </> },
      { z: 0.9, node: <><Table x={50} y={264} w={200} seed={19730} /><Pot x={125} y={262} s={1.1} seed={19731} /><CurryPlate x={78} y={260} s={1} seed={19732} /><CurryPlate x={176} y={260} s={1} seed={19733} /></> },
    ] },
    /* 8 · A new photo from Kenya! The children look happy now! — We want to help for a long time! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 19800)}</> },
      { z: -0.4, node: <VillagePhoto x={336} y={160} w={104} h={80} done seed={19810} /> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={62} y={300} h={166} who="sora" armL={150} animL="pc-cheer" armR={14} mouth="open" seed={19820} />
        <Person x={146} y={300} h={158} who="lina" armL={150} animL="pc-cheer2" armR={14} mouth="open" seed={19821} />
        <Person x={232} y={300} h={164} who="mei" armL={150} animL="pc-cheer" armR={-20} mouth="smile" seed={19822} />
        <Alien x={440} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer2" armR={-20} mouth="open" seed={19823} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={19824} />
        <Alien x={570} y={296} h={114} kind="blorp" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={19825} />
      </> },
    ] },
  ],
  'alien-winter-vacation': [
    /* 1 · School starts again! Sora, did you have a good vacation? — Yes, I did. I went to the mountains! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 20100)}</> },
      { z: -0.4, node: <Poster x={336} y={160} w={110} h={52} seed={20110}><Txt x={0} y={5} s={13} t="HAPPY NEW YEAR" c={C.red} /></Poster> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={62} y={300} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={20120} />
        <Alien x={146} y={296} h={132} kind="zib" armL={-20} armR={20} mouth="smile" seed={20121} />
        <Person x={232} y={300} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={20122} />
        <Person x={440} y={300} h={166} who="sora" flip armL={150} animL="pc-wave" armR={14} mouth="open" seed={20123} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={20124} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={20125} />
      </> },
    ] },
    /* 2 · Did you go snowboarding? — Yes, I did. I had a great time! */
    { ...SQ, layers: [
      ...snowBg(300, 20200),
      { z: -0.2, node: <SnowBoard x={125} y={236} s={1.3} rot={80} seed={20210} /> },
      peek(208, 232),
      { z: 0, node: <>
        <Person x={42} y={304} h={160} who="lina" armL={-20} armR={-100} mouth="open" seed={20220} />
        <Person x={208} y={304} h={164} who="sora" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={20221} />
      </> },
    ] },
    /* 3 · Lina, did you stay at home? — No, I did not. I stayed with my grandparents. */
    { ...SQ, layers: [
      ...snowBg(300, 20300),
      { z: -0.45, node: <SnowHouse x={90} y={262} w={70} h={56} seed={20310} /> },
      peek(208, 232),
      { z: 0, node: <>
        <Person x={42} y={304} h={164} who="sora" armL={-20} armR={14} mouth="open" seed={20320} />
        <Person x={208} y={304} h={162} who="lina" flip armL={150} animL="pc-wave" armR={14} mouth="smile" seed={20321} />
      </> },
    ] },
    /* 4 · New Year’s Day. Lina, did you eat special food? — Yes, I did. We ate traditional food! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#F3E3C3', 20400)}</> },
      peek(355, 278),
      { z: 0, node: <>
        <Alien x={62} y={296} h={132} kind="zib" armL={-20} armR={20} mouth="smile" seed={20410} />
        <Alien x={146} y={296} h={122} kind="pip" armL={-20} armR={20} mouth="o" seed={20411} />
        <Person x={232} y={300} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={20412} />
        <Person x={440} y={300} h={160} who="lina" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={20413} />
        <Alien x={540} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="open" seed={20414} />
      </> },
      { z: 0.9, node: <><Table x={288} y={262} w={134} seed={20420} /><Kagami x={326} y={258} s={1.15} seed={20421} /><RiceCake x={382} y={256} s={1.2} seed={20422} /><RiceCake x={398} y={258} s={1.1} seed={20423} /></> },
    ] },
    /* 5 · On New Year’s Day, Mei went to a shrine. Mei, did you get a fortune slip? — Yes, I did! It was a good one! */
    { ...WIDE, layers: [
      ...snowBg(600, 20500),
      { z: -0.45, node: <Torii x={310} y={262} s={0.95} seed={20510} /> },
      { z: -0.2, node: <FortuneSlip x={372} y={184} s={1.25} rot={4} seed={20520} /> },
      peek(570, 252),
      { z: 0, node: <>
        <Alien x={62} y={296} h={122} kind="pip" armL={-20} armR={20} mouth="smile" seed={20530} />
        <Alien x={146} y={296} h={132} kind="zib" armL={-20} armR={20} mouth="smile" seed={20531} />
        <Person x={232} y={300} h={166} who="sora" armL={-20} armR={14} mouth="open" seed={20532} />
        <Person x={440} y={300} h={164} who="mei" flip armL={-20} armR={-100} mouth="open" seed={20533} />
        <Person x={512} y={300} h={158} who="lina" flip armL={150} animL="pc-cheer2" armR={14} mouth="open" seed={20534} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={20535} />
      </> },
    ] },
    /* 6 · Pip, did you eat rice cake? — No, I did not. Blorp ate fifty! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 20600)}</> },
      { z: -0.2, node: <Alien x={125} y={300} h={112} kind="blorp" armL={-20} armR={20} mouth="open" seed={20610} /> },
      peek(272, 284),
      { z: 0, node: <>
        <Person x={42} y={304} h={162} who="sora" armL={-20} armR={-100} mouth="open" seed={20620} />
        <Alien x={208} y={304} h={122} kind="pip" flip armL={150} animL="pc-wave" armR={-20} mouth="flat" seed={20621} />
      </> },
      { z: 0.9, node: <><Table x={-30} y={266} w={360} seed={20630} /><MochiPile x={125} y={262} s={0.85} seed={20631} /></> },
    ] },
    /* 7 · Zib, did you write a wish? — Yes, I did. I wrote it on a wooden plate! */
    { ...SQ, layers: [
      ...snowBg(300, 20700),
      { z: -0.45, node: <EmaStand x={125} y={266} s={1} seed={20710} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={304} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={20720} />
        <Alien x={208} y={300} h={134} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={20721} />
      </> },
    ] },
    /* 8 · Did you all have a good time? — Yes, we did! A new year starts! — How nice! Our future is bright! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 20800)}</> },
      { z: -0.4, node: <Poster x={336} y={160} w={110} h={52} seed={20810}><Txt x={0} y={5} s={13} t="HAPPY NEW YEAR" c={C.red} /></Poster> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={300} h={164} who="mei" armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={20820} />
        <Person x={134} y={300} h={166} who="sora" armL={150} animL="pc-cheer2" armR={14} mouth="open" seed={20821} />
        <Alien x={242} y={296} h={132} kind="zib" armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={20822} />
        <Person x={440} y={300} h={158} who="lina" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={20823} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={160} animL="pc-cheer2" armR={-20} mouth="open" seed={20824} />
        <Alien x={570} y={296} h={114} kind="blorp" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={20825} />
      </> },
    ] },
  ],
  'alien-memory-album': [
    /* 1 · It is December. Look! This is our memory album. — Hey, let’s look at our best memories! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 21400)}</> },
      { z: -0.4, node: <Poster x={336} y={138} w={112} h={50} seed={21410}><Txt x={0} y={-3} s={11} t="THIS YEAR’S" c={C.red} /><Txt x={0} y={12} s={12} t="MEMORIES" c={C.navy} /></Poster> },
      peek(355, 278),
      { z: 0, node: <>
        <Person x={62} y={300} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={21420} />
        <Alien x={146} y={296} h={132} kind="zib" armL={-20} armR={20} mouth="smile" seed={21421} />
        <Person x={232} y={300} h={164} who="mei" armL={-20} armR={-100} mouth="open" seed={21422} />
        <Person x={440} y={300} h={166} who="sora" flip armL={150} animL="pc-wave" armR={14} mouth="open" seed={21423} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={21424} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={21425} />
      </> },
      { z: 0.9, node: <><Table x={288} y={262} w={134} seed={21430} /><Album x={355} y={258} s={1.15} seed={21431} /></> },
    ] },
    /* 2 · Sora, were you nervous at the chorus contest? — Yes, I was. I made a mistake at first! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 21500)}</> },
      { z: -0.4, node: <ChorusPhoto x={125} y={206} seed={21510} /> },
      peek(208, 232),
      { z: 0, node: <>
        <Person x={42} y={304} h={160} who="mei" armL={-20} armR={-100} mouth="open" seed={21520} />
        <Person x={208} y={304} h={164} who="sora" flip armL={150} animL="pc-pop" armR={14} mouth="o" seed={21521} />
      </> },
    ] },
    /* 3 · Blorp, were you at the contest? — No, I was not. I was eating ramen! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 21600)}</> },
      { z: -0.4, node: <Poster x={116} y={176} w={74} h={44} seed={21610}><Txt x={0} y={-3} s={9} t="CHORUS" c={C.red} /><Txt x={0} y={10} s={9} t="CONTEST" c={C.navy} /></Poster> },
      { z: -0.2, node: <Alien x={192} y={300} h={124} kind="blorp" armL={-20} armR={20} mouth="open" seed={21620} /> },
      peek(272, 284),
      { z: 0, node: <Person x={42} y={304} h={162} who="lina" armL={-20} armR={-100} mouth="open" seed={21630} /> },
      { z: 0.9, node: <><Table x={-30} y={266} w={360} seed={21640} /><RamenBowl x={252} y={262} s={0.95} soup="shoyu" top="enk" seed={21641} /></> },
    ] },
    /* 4 · Page two: our camping trip. There are three tents. Zib, is there a UFO near here? — No, there is not! Look at the tents! */
    { ...WIDE, layers: [
      ...parkBg(600, C.sky, 21700, [380, 540]),
      { z: -0.7, node: <UFO x={500} y={120} s={0.55} seed={21710} /> },
      { z: -0.45, node: <><Tent x={50} y={270} s={0.95} c="#F29A4A" seed={21720} /><Tent x={168} y={254} s={0.72} c="#6FA8DC" seed={21721} /><Tent x={356} y={272} s={1.2} c="#6DBE7C" seed={21722} /><Pine x={28} y={262} s={1.1} seed={21723} /></> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={116} y={300} h={158} who="mei" armL={-20} armR={14} mouth="smile" seed={21730} />
        <Person x={232} y={300} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={21731} />
        <Alien x={440} y={296} h={132} kind="zib" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={21732} />
        <Alien x={512} y={296} h={120} kind="pip" flip armL={-20} armR={20} mouth="o" seed={21733} />
        <Alien x={570} y={296} h={114} kind="blorp" flip look={6} armL={-20} armR={20} mouth="smile" seed={21734} />
      </> },
    ] },
    /* 5 · At the campground, everyone set up the tents. Sora, were you setting up the tent? — Yes, I was! Zib was helping me. */
    { ...WIDE, layers: [
      ...parkBg(600, C.sky, 21800, [380, 540]),
      { z: -0.45, node: <><Tent x={520} y={268} s={1.0} c="#F29A4A" seed={21801} /><Pine x={30} y={262} s={1.1} seed={21802} /></> },
      { z: -0.3, node: <Alien x={352} y={298} h={118} kind="zib" armL={150} armR={-130} mouth="open" seed={21810} /> },
      { z: -0.2, node: <Tent x={355} y={270} s={1.3} stage="frame" seed={21820} /> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={96} y={300} h={160} who="mei" armL={-20} armR={14} mouth="smile" seed={21829} />
        <Person x={232} y={300} h={158} who="lina" armL={-20} armR={-100} mouth="open" seed={21830} />
        <Person x={440} y={300} h={166} who="sora" flip armL={150} animL="pc-pop" armR={14} mouth="open" seed={21831} />
        <Alien x={570} y={296} h={114} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={21832} />
      </> },
    ] },
    /* 6 · Blorp, were you cooking at the campfire? — Yes, I was! I was cooking hot curry! */
    { ...SQ, layers: [
      { z: -1, node: <><rect x={-40} y={-40} width={380} height={380} fill="#46508F" />{starsBg(300, 300, 21900, 12)}<Moon x={258} y={112} r={19} seed={21901} /></> },
      { z: -0.7, node: <><P d={band(-40, 340, 232, 5, 3, 340, 21910)} c="#2F5E4E" /><Pine x={22} y={250} s={1.15} c="#1F4A3E" c2="#2A5C4A" seed={21911} /><Pine x={284} y={248} s={1.0} c="#1F4A3E" c2="#2A5C4A" seed={21912} /></> },
      { z: -0.5, node: <P d={band(-40, 340, 264, 4, 2, 340, 21913)} c="#3C7A58" /> },
      { z: -0.2, node: <Campfire x={125} y={274} s={1.05} pot seed={21920} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={304} h={160} who="mei" armL={-20} armR={-100} mouth="open" seed={21930} />
        <Alien x={208} y={300} h={130} kind="blorp" flip spicy armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={21931} />
      </> },
    ] },
    /* 7 · Pip, were you bored at the campground? — No, I was not! There is a hot spring! */
    { ...SQ, layers: [
      ...parkBg(300, C.sky, 22000, [150, 290]),
      { z: -0.4, node: <HotSpring x={190} y={252} w={190} part="back" seed={22010} /> },
      { z: 0, node: <>
        <Person x={42} y={304} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={22020} />
        <Alien x={206} y={304} h={122} kind="pip" flip armL={150} animL="pc-wave" armR={-20} mouth="open" hat={<OnsenTowel seed={22021} />} seed={22022} />
      </> },
      peek(208, 280),
      { z: 0.9, node: <HotSpring x={190} y={252} w={190} part="front" seed={22030} /> },
      { z: 0.5, node: <><Steam x={150} y={230} s={1.3} seed={22040} /><Steam x={250} y={226} s={1.1} seed={22041} /></> },
    ] },
    /* 8 · These are our best memories! — Hey, is there a page for next year? — Yes, there is! Let’s make new memories! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 22100)}</> },
      { z: -0.4, node: <Poster x={336} y={138} w={112} h={50} seed={22110}><Txt x={0} y={-3} s={12} t="NEW" c={C.red} /><Txt x={0} y={12} s={12} t="MEMORIES" c={C.navy} /></Poster> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={300} h={164} who="mei" armL={150} animL="pc-cheer" armR={-20} mouth="open" seed={22120} />
        <Alien x={146} y={296} h={132} kind="zib" armL={160} animL="pc-cheer2" armR={-20} mouth="open" seed={22121} />
        <Alien x={248} y={296} h={122} kind="pip" armL={-20} armR={-100} mouth="open" seed={22122} />
        <Person x={440} y={300} h={158} who="lina" flip armL={150} animL="pc-cheer" armR={14} mouth="open" seed={22123} />
        <Person x={512} y={300} h={166} who="sora" flip armL={150} animL="pc-cheer2" armR={14} mouth="open" seed={22124} />
        <Alien x={570} y={296} h={114} kind="blorp" flip armL={160} animL="pc-cheer" armR={-20} mouth="open" seed={22125} />
      </> },
      { z: 0.9, node: <><Table x={288} y={262} w={134} seed={22130} /><Album x={355} y={258} s={1.05} open seed={22131} /></> },
    ] },
  ],
  'alien-pop-culture': [
    /* 1 · Culture Day. Zib, have you ever watched Japanese anime? — Yes, I have. I have watched it twice! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 22000)}
        <SlideScreen x={355} y={178} w={104} h={70} seed={22001}><Txt x={0} y={-6} s={15} t="ANIME" c={C.red} /><Heart x={-24} y={16} s={0.6} /><Star x={22} y={17} r={9} seed={22002} /></SlideScreen></> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={22010} />
        <Person x={150} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={22011} />
        <Person x={251} y={300} h={162} who="sora" armL={-20} armR={-100} mouth="open" seed={22012} />
        <Alien x={460} y={298} h={134} kind="zib" flip armL={150} animL="pc-wave" armR={20} mouth="open" seed={22013} />
        <Alien x={525} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={22014} />
        <Alien x={578} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={22015} />
      </> },
    ] },
    /* 2 · Pip, have you ever watched anime? — No, I have not. I have never watched it. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 22100)}</> },
      { z: -0.4, node: <Poster x={134} y={190} w={92} h={50} seed={22110}><Txt x={0} y={-4} s={12} t="POP" c={C.red} /><Txt x={0} y={13} s={11} t="CULTURE" c={C.navy} /></Poster> },
      peek(200, 252),
      { z: 0, node: <>
        <Person x={40} y={304} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={22120} />
        <Alien x={202} y={304} h={128} kind="pip" flip armL={-20} armR={20} mouth="flat" look={-6} seed={22121} />
      </> },
    ] },
    /* 3 · Zib, have you ever been to an anime event? — No, I have not. It is an adventure! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 22200)}</> },
      { z: -0.4, node: <Poster x={125} y={190} w={84} h={54} seed={22210}><Txt x={0} y={-4} s={12} t="ANIME" c={C.red} /><Txt x={0} y={14} s={12} t="EVENT" c={C.navy} /></Poster> },
      peek(204, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={166} who="sora" armL={-20} armR={-100} mouth="open" seed={22220} />
        <Alien x={204} y={304} h={134} kind="zib" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={22221} />
      </> },
    ] },
    /* 4 · An anime event! — Look! There are many genres here! — I have been to three events! Look at my fashion! */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F6DDE6', 22300)}</> },
      { z: -0.4, node: <Poster x={320} y={178} w={96} h={58} seed={22310}><Txt x={0} y={-4} s={14} t="ANIME" c={C.red} /><Txt x={0} y={15} s={14} t="EVENT" c={C.navy} /></Poster> },
      peek(566, 252),
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={22320} />
        <Person x={140} y={302} h={160} who="sora" armL={-20} armR={14} mouth="open" seed={22321} />
        <Person x={208} y={300} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={22322} />
        <Alien x={433} y={298} h={118} kind="blorp" flip armL={150} animL="pc-cheer" armR={20} mouth="open" bow="#E0447A" hat={<AnimeBand seed={22330} />} holdR={<PaperSword seed={22331} />} seed={22323} />
        <Alien x={510} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="smile" seed={22324} />
        <Alien x={566} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="o" seed={22325} />
      </> },
    ] },
    /* 5 · At the museum. It is said that the roots of anime are old picture scrolls. — Wow! This scroll is so long! */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#EDE4D3', 22400)}</> },
      peek(300, 282),
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={22410} />
        <Person x={132} y={302} h={160} who="sora" armL={-20} armR={14} mouth="open" seed={22411} />
        <Person x={202} y={300} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={22412} />
        <Alien x={451} y={298} h={128} kind="pip" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={22413} />
        <Alien x={520} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="o" seed={22414} />
        <Alien x={575} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="o" seed={22415} />
      </> },
      { z: 0.9, node: <><Desk x={-10} y={268} w={620} seed={22420} /><LongScroll x0={30} x1={570} y={262} seed={22421} /></> },
    ] },
    /* 6 · Animation is made from many drawings. — I have drawn one hundred pictures! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 22500)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={42} y={306} h={162} who="lina" armL={-20} armR={-100} mouth="open" seed={22510} />
        <Alien x={202} y={304} h={128} kind="pip" flip armL={150} animL="pc-wave" armR={20} mouth="open" seed={22511} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={22520} /><Drawings x={125} y={262} s={1.15} seed={22521} /></> },
    ] },
    /* 7 · What makes you happy, Blorp? — Anime songs make me happy! */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E6DAF4', 22600)}</> },
      { z: -0.4, node: <><Note x={104} y={168} s={0.9} c={C.red} seed={22610} /><Note x={146} y={190} s={0.8} c={C.blue} seed={22611} /><Heart x={124} y={218} s={0.6} /></> },
      peek(204, 252),
      { z: 0, node: <>
        <Person x={40} y={306} h={162} who="mei" armL={-20} armR={14} mouth="open" seed={22620} />
        <Alien x={204} y={304} h={124} kind="blorp" flip armL={-100} armR={20} mouth="open" seed={22621} />
      </> },
      { z: 0.9, node: <Mic x={122} y={274} s={1.25} seed={22630} /> },
    ] },
    /* 8 · What did you learn from the story? — Japanese pop culture is special. It is global! — Zog needs anime, too! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 22700)}
        <Window x={330} y={116} w={80} h={70} seed={22701}><UFO x={370} y={158} s={0.5} seed={22702} /></Window></> },
      peek(540, 252),
      { z: 0, node: <>
        <Person x={56} y={302} h={158} who="lina" armL={-20} armR={14} mouth="open" seed={22710} />
        <Person x={118} y={302} h={160} who="sora" armL={-20} armR={14} mouth="smile" seed={22711} />
        <Person x={188} y={300} h={156} who="mei" armL={-20} armR={14} mouth="smile" seed={22712} />
        <Alien x={263} y={298} h={134} kind="zib" armL={150} animL="pc-wave" armR={20} mouth="open" seed={22713} />
        <Alien x={469} y={298} h={116} kind="blorp" flip armL={-20} armR={-100} mouth="open" seed={22714} />
        <Alien x={540} y={298} h={122} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={22715} />
      </> },
    ] },
  ],
  'alien-fashion-show': [
    /* 1 · Fashion show tomorrow! Zib, have you chosen your clothes yet? — No, not yet. I have just come from the UFO! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 23100)}</> },
      { z: -0.4, node: <Poster x={366} y={176} w={104} h={62} seed={23101}><Txt x={0} y={-5} s={14} t="FASHION" c={C.red} /><Txt x={0} y={15} s={16} t="SHOW" c={C.navy} /></Poster> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={302} h={160} who="sora" armL={-20} armR={14} mouth="smile" seed={23110} />
        <Person x={150} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={23111} />
        <Person x={251} y={300} h={162} who="lina" armL={-20} armR={-100} mouth="open" seed={23112} />
        <Alien x={460} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="o" look={-6} seed={23113} />
        <Alien x={525} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={23114} />
        <Alien x={578} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={23115} />
      </> },
    ] },
    /* 2 · Pip, have you chosen yours yet? — Yes, I have. I have already made a jacket! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 23200)}</> },
      { z: -0.4, node: <ClothesRack x={122} y={268} w={74} seed={23210} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={40} y={304} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={23220} />
        <Alien x={204} y={304} h={128} kind="pip" flip armL={150} animL="pc-pop" armR={20} mouth="open" holdR={<BottleJacket seed={23221} />} seed={23222} />
      </> },
    ] },
    /* 3 · Your jacket is eco-friendly! — Yes! I have just recycled ten bottles. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 23300)}</> },
      { z: -0.4, node: <>
        <Bottle x={98} y={266} s={0.95} seed={23310} /><Bottle x={122} y={266} s={0.95} seed={23311} /><Bottle x={146} y={266} s={0.95} seed={23312} />
        <Bottle x={110} y={228} s={0.95} seed={23313} /><Bottle x={134} y={228} s={0.95} seed={23314} /><Bottle x={122} y={190} s={0.95} seed={23315} />
      </> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={164} who="lina" armL={-20} armR={14} mouth="smile" seed={23320} />
        <Alien x={204} y={304} h={128} kind="pip" flip armL={-100} armR={20} mouth="smile" holdR={<BottleJacket seed={23321} />} seed={23322} />
      </> },
    ] },
    /* 4 · At the clothes shop. Look! This is vegan leather. No animals! — Cool! I have just found my jacket! */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F6E8D4', 23400)}</> },
      { z: -0.4, node: <>
        <Poster x={330} y={134} w={96} h={44} seed={23410}><Txt x={0} y={-5} s={12} t="VEGAN" c={C.green2} /><Txt x={0} y={13} s={12} t="LEATHER" c={C.navy} /></Poster>
        <ClothesRack x={330} y={262} w={132} seed={23411} />
      </> },
      peek(566, 252),
      { z: 0, node: <>
        <Person x={70} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={23420} />
        <Person x={140} y={302} h={160} who="sora" armL={-20} armR={14} mouth="open" seed={23421} />
        <Person x={208} y={300} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={23422} />
        <Alien x={450} y={298} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={20} mouth="open" holdR={<LeatherJacket seed={23423} />} seed={23424} />
        <Alien x={510} y={298} h={116} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={23425} />
        <Alien x={566} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" holdR={<BottleJacket seed={23426} />} seed={23427} />
      </> },
    ] },
    /* 5 · Blorp, have you chosen your accessories yet? — Not yet! I have already tried ten hats! — That is too many hats! */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#F4E1EC', 23500)}</> },
      peek(540, 232),
      { z: 0, node: <>
        <Person x={62} y={302} h={160} who="sora" armL={-20} armR={-100} mouth="open" seed={23510} />
        <Alien x={150} y={298} h={120} kind="pip" armL={-20} armR={20} mouth="o" seed={23511} />
        <Alien x={258} y={298} h={118} kind="blorp" flip armL={-100} armR={20} mouth="open" hat={<HatStack n={10} seed={23512} />} seed={23513} />
        <Alien x={360} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="smile" seed={23514} />
        <Person x={460} y={300} h={158} who="lina" flip armL={-20} armR={14} mouth="o" seed={23515} />
        <Person x={540} y={300} h={156} who="mei" flip armL={-20} armR={14} mouth="smile" seed={23516} />
      </> },
    ] },
    /* 6 · How long have you worn that sweater? — For three days! Since Monday! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 23600)}</> },
      { z: -0.4, node: <Sheep x={122} y={268} s={1.3} seed={23610} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={40} y={306} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={23620} />
        <Alien x={204} y={304} h={134} kind="zib" flip armL={150} animL="pc-pop" armR={20} mouth="open" holdR={<AlienShirt c="#F2E6D0" c2={C.orange} knit seed={23621} />} seed={23622} />
      </> },
    ] },
    /* 7 · How do you choose your clothes, Mei? — I check the label. Is it fair to workers? */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E6F4EA', 23700)}</> },
      { z: -0.4, node: <CareLabel x={125} y={190} s={1.1} rot={-4} seed={23710} /> },
      peek(204, 232),
      { z: 0, node: <>
        <Alien x={40} y={304} h={124} kind="pip" armL={-20} armR={20} mouth="open" look={6} seed={23720} />
        <Person x={204} y={306} h={160} who="mei" flip armL={-20} armR={-100} mouth="open" seed={23721} />
      </> },
    ] },
    /* 8 · Have you all chosen your clothes yet? — Yes, we have! Good clothes help our planet. — I have just chosen one hat! */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#EFD9F4', 23800)}</> },
      { z: -0.4, node: <Poster x={366} y={176} w={92} h={44} seed={23810}><Txt x={0} y={-4} s={12} t="FASHION" c={C.red} /><Txt x={0} y={13} s={13} t="SHOW" c={C.navy} /></Poster> },
      { z: -0.2, node: <Runway y={268} seed={23820} /> },
      peek(540, 252),
      { z: 0, node: <>
        <Person x={56} y={302} h={158} who="lina" armL={-20} armR={14} mouth="open" seed={23830} />
        <Person x={118} y={302} h={160} who="sora" armL={-20} armR={14} mouth="smile" seed={23831} />
        <Person x={188} y={300} h={156} who="mei" armL={-20} armR={14} mouth="smile" seed={23832} />
        <Alien x={263} y={298} h={134} kind="zib" armL={150} animL="pc-wave" armR={20} mouth="open" holdR={<LeatherJacket seed={23833} />} seed={23834} />
        <Alien x={469} y={298} h={116} kind="blorp" flip armL={-20} armR={-100} mouth="open" hat={<HatStack n={1} seed={23835} />} seed={23836} />
        <Alien x={540} y={298} h={122} kind="pip" flip armL={-20} armR={20} mouth="smile" holdR={<BottleJacket seed={23837} />} seed={23838} />
      </> },
    ] },
  ],
  'alien-disaster-drill': [
    /* 1 · Disaster drill day! Zib, do you know where the local shelter is? — No, I do not know where it is. */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 24100)}</> },
      { z: -0.4, node: <Poster x={340} y={176} w={104} h={62} seed={24101}><Txt x={0} y={-5} s={12} t="DISASTER" c={C.red} /><Txt x={0} y={15} s={15} t="DRILL" c={C.navy} /></Poster> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={24110} />
        <Person x={130} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={24111} />
        <Person x={211} y={300} h={162} who="sora" armL={-20} armR={-100} mouth="open" seed={24112} />
        <Alien x={450} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="o" look={-6} seed={24113} />
        <Alien x={518} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={24114} />
        <Alien x={575} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={24115} />
      </> },
    ] },
    /* 2 · I was wondering if you knew where it is. — I know where the local shelter is! */
    { ...SQ, layers: [
      { z: -1, node: <>{gymBg(300, 300, 24200)}</> },
      { z: -0.4, node: <Poster x={125} y={186} w={84} h={50} seed={24210}><Txt x={0} y={-4} s={12} t="SHELTER" c={C.green2} /><Txt x={0} y={13} s={11} t="GYM →" c={C.navy} /></Poster> },
      peek(204, 232),
      { z: 0, node: <>
        <Alien x={40} y={304} h={134} kind="zib" armL={-20} armR={20} mouth="o" look={6} seed={24220} />
        <Person x={204} y={306} h={162} who="mei" flip armL={-20} armR={-100} mouth="open" seed={24221} />
      </> },
    ] },
    /* 3 · Do you know where the fire extinguisher is? — I know where it is! It is in the corner! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 24300)}</> },
      { z: -0.4, node: <Extinguisher x={125} y={268} s={1.7} seed={24310} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={164} who="lina" armL={-20} armR={-100} mouth="open" seed={24320} />
        <Alien x={204} y={304} h={124} kind="blorp" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={24321} />
      </> },
    ] },
    /* 4 · In case of an earthquake, prepare an emergency kit. Tell me what you have prepared, Pip. — water, food and a light */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 24400)}</> },
      peek(300, 282),
      { z: 0, node: <>
        <Person x={58} y={302} h={158} who="sora" armL={-20} armR={14} mouth="smile" seed={24410} />
        <Person x={130} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={24411} />
        <Person x={252} y={300} h={162} who="lina" armL={-20} armR={-100} mouth="open" seed={24412} />
        <Alien x={460} y={298} h={122} kind="pip" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={24413} />
        <Alien x={522} y={298} h={134} kind="zib" flip armL={-20} armR={20} mouth="smile" seed={24414} />
        <Alien x={575} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={24415} />
      </> },
      { z: 0.9, node: <><Desk x={-10} y={268} w={620} seed={24420} />
        <EmergencyKit x={336} y={262} s={1.5} seed={24421} /><Bottle x={278} y={262} s={1.1} seed={24422} /><Bottle x={396} y={262} s={1.1} seed={24423} /></> },
    ] },
    /* 5 · An earthquake drill! Do you know what we do first? — I know what we do. We protect our heads! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 24500)}</> },
      { z: -0.4, node: <path d="M326 150l10 -10l-6 20l12 -12M300 190l-12 -6M368 188l12 -6" stroke={C.red2} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /> },
      peek(300, 282),
      { z: 0, node: <>
        <Person x={58} y={302} h={158} who="mei" armL={150} armR={-140} mouth="o" holdR={<g transform="translate(0 -95)"><SafetyHat s={0.8} seed={24510} /></g>} seed={24511} />
        <Person x={130} y={300} h={154} who="sora" armL={150} armR={-140} mouth="o" holdR={<g transform="translate(0 -95)"><SafetyHat s={0.8} seed={24512} /></g>} seed={24513} />
        <Person x={208} y={300} h={160} who="lina" armL={-20} armR={14} mouth="open" holdR={<g transform="translate(0 -95)"><SafetyHat s={0.8} seed={24514} /></g>} seed={24515} />
        <Alien x={450} y={298} h={134} kind="zib" flip armL={150} armR={-140} mouth="open" hat={<SafetyHat seed={24516} />} seed={24517} />
        <Alien x={518} y={298} h={120} kind="pip" flip armL={150} armR={-140} mouth="o" hat={<SafetyHat seed={24518} />} seed={24519} />
        <Alien x={575} y={298} h={114} kind="blorp" flip armL={150} armR={-140} mouth="o" hat={<SafetyHat seed={24520} />} seed={24521} />
      </> },
      { z: 0.9, node: <Desk x={-10} y={268} w={620} seed={24522} /> },
    ] },
    /* 6 · Who is this alien in the picture? — The alien wearing a yellow hat is Blorp. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 24600)}</> },
      { z: -0.4, node: <BlorpPhoto x={134} y={190} w={92} h={72} seed={24610} /> },
      peek(204, 232),
      { z: 0, node: <>
        <Person x={42} y={306} h={164} who="lina" armL={-20} armR={14} mouth="open" seed={24620} />
        <Person x={206} y={306} h={166} who="sora" flip armL={-20} armR={-100} mouth="open" seed={24621} />
      </> },
    ] },
    /* 7 · Can you recommend a book about disasters? — There is a book called Safe Together. */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E6DAF4', 24700)}</> },
      { z: -0.4, node: <Poster x={125} y={196} w={64} h={84} rot={-4} c="#CDEBF8" seed={24710}><Txt x={0} y={-12} s={12} t="SAFE" c={C.red} /><Txt x={0} y={4} s={9} t="TOGETHER" c={C.navy} /><Heart x={0} y={26} s={0.8} /></Poster> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={40} y={306} h={162} who="mei" armL={-20} armR={14} mouth="open" seed={24720} />
        <Alien x={204} y={304} h={134} kind="zib" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={24721} />
      </> },
    ] },
    /* 8 · Tell me what you have learned today. — We have learned to help each other! — Do you know where my snacks are? */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 24800)}</> },
      peek(540, 252),
      { z: 0, node: <>
        <Person x={56} y={302} h={158} who="lina" armL={-20} armR={14} mouth="open" seed={24810} />
        <Person x={118} y={302} h={160} who="sora" armL={-20} armR={14} mouth="smile" seed={24811} />
        <Person x={188} y={300} h={156} who="mei" armL={-20} armR={14} mouth="smile" seed={24812} />
        <Alien x={263} y={298} h={134} kind="zib" armL={150} animL="pc-wave" armR={20} mouth="open" seed={24813} />
        <Alien x={469} y={298} h={116} kind="blorp" flip armL={-100} armR={20} mouth="o" seed={24814} />
        <Alien x={540} y={298} h={122} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={24815} />
      </> },
      { z: 0.4, node: <EmergencyKit x={400} y={304} s={1.3} empty seed={24816} /> },
    ] },
  ],
  'alien-good-leader': [
    /* 1 · Class topic: What makes a good leader? Zib, where did you find this picture? — I found it on the internet! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 25100)}</> },
      { z: -0.4, node: <Poster x={346} y={176} w={110} h={58} seed={25101}><Txt x={0} y={-4} s={13} t="LEADER" c={C.red} /><Txt x={0} y={16} s={18} t="?" c={C.navy} /></Poster> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={25110} />
        <Person x={130} y={300} h={160} who="sora" armL={-20} armR={14} mouth="smile" seed={25111} />
        <Person x={252} y={300} h={156} who="mei" armL={-20} armR={-100} mouth="open" seed={25112} />
        <Alien x={460} y={298} h={134} kind="zib" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={25113} />
        <Alien x={522} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={25114} />
        <Alien x={575} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={25115} />
      </> },
    ] },
    /* 2 · What is this? — This is a picture that I found on the internet. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 25200)}</> },
      peek(272, 280),
      { z: 0, node: <>
        <Person x={40} y={306} h={164} who="sora" armL={-20} armR={-100} mouth="open" seed={25210} />
        <Alien x={206} y={304} h={134} kind="zib" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={25211} />
      </> },
      { z: 0.9, node: <><Desk x={-30} y={266} w={360} seed={25220} /><Laptop x={125} y={246} s={1.3} seed={25221}><g transform="translate(0 -12)"><CaptainFace s={0.5} seed={25222} /></g></Laptop></> },
    ] },
    /* 3 · Who is this person? — He is Captain Zog. He is our leader! */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 25300)}</> },
      { z: -0.4, node: <CaptainPhoto x={134} y={196} w={92} h={72} seed={25310} /> },
      peek(204, 252),
      { z: 0, node: <>
        <Person x={42} y={306} h={164} who="lina" armL={-20} armR={14} mouth="open" seed={25320} />
        <Alien x={206} y={304} h={122} kind="pip" flip armL={-100} armR={20} mouth="smile" seed={25321} />
      </> },
    ] },
    /* 4 · Thousands of aliens follow him. Who is a person that has influenced many people? — Captain Zog is a leader who has influenced a lot of people! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 25400)}</> },
      { z: -0.4, node: <AlienCrowd x={336} y={176} w={112} h={70} seed={25410} /> },
      peek(570, 252),
      { z: 0, node: <>
        <Person x={58} y={302} h={158} who="lina" armL={-20} armR={14} mouth="smile" seed={25420} />
        <Person x={130} y={300} h={154} who="mei" armL={-20} armR={14} mouth="smile" seed={25421} />
        <Person x={198} y={300} h={162} who="sora" armL={-20} armR={-100} mouth="open" seed={25422} />
        <Alien x={442} y={298} h={134} kind="zib" flip armL={150} animL="pc-cheer" armR={20} mouth="open" seed={25423} />
        <Alien x={512} y={298} h={120} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={25424} />
        <Alien x={575} y={298} h={114} kind="blorp" flip armL={-20} armR={20} mouth="smile" seed={25425} />
      </> },
    ] },
    /* 5 · What kind of movie is this? — This is a movie that makes people happy! — What is this movie like? */
    { ...WIDE, layers: [
      { z: -1, node: <>{room(600, 300, '#EDE4F6', 25500)}</> },
      { z: -0.4, node: <Poster x={366} y={180} w={94} h={84} seed={25510}><Txt x={0} y={-30} s={11} t="MOVIE" c={C.red} /><g transform="translate(0 4)"><CaptainFace s={0.8} seed={25511} /></g><Heart x={0} y={32} s={0.7} /></Poster> },
      peek(540, 232),
      { z: 0, node: <>
        <Alien x={62} y={298} h={122} kind="pip" armL={-20} armR={20} mouth="o" seed={25520} />
        <Person x={150} y={300} h={158} who="sora" armL={-20} armR={14} mouth="smile" seed={25521} />
        <Alien x={258} y={298} h={118} kind="blorp" flip armL={150} animL="pc-cheer" armR={20} mouth="open" seed={25522} />
        <Person x={469} y={300} h={160} who="lina" flip armL={-20} armR={14} mouth="o" seed={25523} />
        <Person x={540} y={300} h={156} who="mei" flip armL={-20} armR={14} mouth="smile" seed={25524} />
      </> },
    ] },
    /* 6 · A good leader is peaceful and fair. — Yes! A leader that helps others is great. */
    { ...SQ, layers: [
      { z: -1, node: <>{room(300, 300, '#E6F4EA', 25600)}</> },
      { z: -0.4, node: <><Heart x={112} y={196} s={1.8} /><Heart x={152} y={222} s={1.1} c="#F29B9B" /><Star x={134} y={168} r={9} seed={25610} /></> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={40} y={306} h={162} who="mei" armL={-20} armR={14} mouth="smile" seed={25620} />
        <Alien x={206} y={304} h={134} kind="zib" flip armL={150} animL="pc-wave" armR={20} mouth="smile" seed={25621} />
      </> },
    ] },
    /* 7 · This is a note I wrote about good leaders. — A good leader is a person who listens. */
    { ...SQ, layers: [
      { z: -1, node: <>{schoolBg(300, 300, '#EFE7D2', 25700)}</> },
      { z: -0.4, node: <NoteSheet x={140} y={196} w={66} h={84} rot={-3} seed={25710} /> },
      peek(206, 252),
      { z: 0, node: <>
        <Person x={40} y={306} h={162} who="mei" armL={-20} armR={-100} mouth="open" seed={25720} />
        <Alien x={206} y={304} h={124} kind="blorp" flip armL={150} animL="pc-pop" armR={20} mouth="open" seed={25721} />
      </> },
    ] },
    /* 8 · What makes a good leader? — A leader who listens and helps people! — A leader who shares snacks! */
    { ...WIDE, layers: [
      { z: -1, node: <>{schoolBg(600, 300, '#EFE7D2', 25800)}</> },
      peek(540, 252),
      { z: 0, node: <>
        <Person x={56} y={302} h={158} who="lina" armL={-20} armR={14} mouth="open" seed={25810} />
        <Person x={118} y={302} h={160} who="sora" armL={-20} armR={14} mouth="smile" seed={25811} />
        <Person x={188} y={300} h={156} who="mei" armL={-20} armR={14} mouth="smile" seed={25812} />
        <Alien x={263} y={298} h={134} kind="zib" armL={150} animL="pc-wave" armR={20} mouth="open" seed={25813} />
        <Alien x={469} y={298} h={116} kind="blorp" flip armL={-100} armR={20} mouth="open" hat={<PaperCrown seed={25814} />} holdR={<SnackBag seed={25815} />} seed={25816} />
        <Alien x={540} y={298} h={122} kind="pip" flip armL={-20} armR={20} mouth="smile" seed={25817} />
      </> },
    ] },
  ],

};
export function scenesFor(comicId: string): Scene[] { return SCENES[comicId] || []; }
