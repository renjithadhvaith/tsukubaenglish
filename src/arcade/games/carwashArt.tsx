// @ts-nocheck -- hand-drawn SVG art, checked by Learning Hub tests; skip strict type rules for this file
/* 🚗 Colour Car Wash: the toy cars (carwash.tsx is the game).
   Look (Nov 2026 brief): flat 2D vector, strict side profile, painted wooden-toy cut-outs. A thick white outline
   around every vehicle (a sticker), bright pastel/primary colours, chunky rounded bodies with BIG windows,
   wooden-brown wheels with a red centre and wood-grain lines. NO faces on the vehicles — a small cartoon human
   driver sits in the cab. All ORIGINAL vehicles drawn here in code (no files, nothing copied).
   A subtle paper texture is baked in ONCE as a static <pattern> (no live filters: school tablets). */

/* the body paint: a CSS variable, so washing a car is one cheap colour transition */
export const PAINT = 'var(--cw-paint, #9AA0A6)';
const INK = '#2A2440'; /* soft ink for small details */
const WOOD = '#8B5A2B', WOOD_D = '#6F4320', HUB = '#E5383B', HUB_D = '#B3272B';
const SKIN = ['#FFD9B3', '#F2B98A', '#C68B59']; /* the little drivers are different people */
const SHIRT = ['#3FA7FF', '#2DB35D', '#FF8FB8', '#FFD23F', '#8E5BD6'];
const HAIR = ['#3B2B20', '#1B1B1B', '#B55A2B', '#6B6B6B', '#E0A62E'];

/* ---------- the static paper grain (drawn once, tiled by the browser: no filters at play time) ---------- */
export function PaperDefs() {
  /* sparse fibre flecks on a 64x64 tile, like sugar paper. Fixed numbers (no Math.random): the same picture every time */
  const flecks = [[6, 9], [23, 4], [41, 14], [57, 7], [12, 26], [33, 31], [52, 28], [3, 44], [19, 52], [38, 47], [59, 55], [28, 60], [48, 40], [9, 58], [61, 21], [17, 17], [44, 58], [54, 46]];
  return (
    <defs>
      <pattern id="cwPaper" width="64" height="64" patternUnits="userSpaceOnUse">
        {flecks.map(([x, y], i) => <rect key={i} x={x} y={y} width={i % 3 ? 2.2 : 1.4} height={i % 2 ? 1 : 1.6} rx={0.5} fill={i % 4 ? '#FFFFFF' : '#2A2440'} opacity={i % 4 ? 0.5 : 0.18} transform={`rotate(${(i * 37) % 180} ${x} ${y})`} />)}
      </pattern>
    </defs>
  );
}
/** lay the grain over a box (one static rect, ~4% visible) */
export const Paper = ({ x = 0, y = 0, w = 800, h = 450, o = 0.5 }) => <rect x={x} y={y} width={w} height={h} fill="url(#cwPaper)" opacity={o} pointerEvents="none" />;

/* ---------- a wooden toy wheel ---------- */
export function Wheel({ x, y, r = 30 }) {
  const g = r / 30; /* scale the grain with the wheel */
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 3.5} fill="#FFFFFF" />
      {/* the wheel itself spins (cw-wheelspin targets .cw-spin) */}
      <g className="cw-spin">
        <circle r={r} fill={WOOD} />
        {/* wood-grain: part-circles that make the spin visible */}
        <path d={`M${-r * 0.73} 0a${r * 0.73} ${r * 0.73} 0 0 1 ${r * 0.73} ${-r * 0.73}`} fill="none" stroke={WOOD_D} strokeWidth={3 * g} strokeLinecap="round" />
        <path d={`M${r * 0.55} ${r * 0.28}a${r * 0.62} ${r * 0.62} 0 0 1 ${-r * 0.7} ${r * 0.3}`} fill="none" stroke={WOOD_D} strokeWidth={3 * g} strokeLinecap="round" />
        <path d={`M${-r * 0.3} ${r * 0.62}a${r * 0.7} ${r * 0.7} 0 0 1 ${-r * 0.32} ${-r * 0.55}`} fill="none" stroke="#A4713B" strokeWidth={2.4 * g} strokeLinecap="round" />
        <circle r={r * 0.38} fill={HUB} />
        <circle r={r * 0.38} fill="none" stroke={HUB_D} strokeWidth={2.4 * g} />
        <circle cx={0} cy={-r * 0.2} r={r * 0.08} fill="#FFFFFF" opacity={0.85} />
      </g>
    </g>
  );
}

/* ---------- the driver: a small cartoon person, sitting in the cab ---------- */
export function Driver({ x, y, s = 1, n = 0 }) {
  const skin = SKIN[n % SKIN.length], shirt = SHIRT[n % SHIRT.length], hair = HAIR[n % HAIR.length];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="cw-driver">
      {/* shoulders + arm toward the wheel */}
      <path d="M-16 24c0-12 8-19 16-19s16 7 16 19Z" fill={shirt} />
      <path d="M8 12q14 4 16 14" fill="none" stroke={shirt} strokeWidth={8} strokeLinecap="round" />
      {/* head */}
      <circle cx={0} cy={-6} r={13} fill={skin} />
      {/* hair: a simple cap of hair, different for each driver */}
      {n % 2 === 0
        ? <path d="M-13 -8a13 13 0 0 1 26 0l-4 -3-5 3-4-4-5 3Z" fill={hair} />
        : <path d="M-13 -7a13 13 0 0 1 26 1c-2-8-6-10-13-10s-11 3-13 9Z" fill={hair} />}
      {/* one eye + smile (side view, facing right) */}
      <circle cx={6} cy={-7} r={1.9} fill={INK} />
      <path d="M4 -1q4 2 7 -1" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      <circle cx={10.5} cy={-3} r={2.6} fill="#F79BB0" opacity={0.65} />
    </g>
  );
}

/* dirt: grey-brown blotches that fade away in the wash (class cw-dirt → opacity transition) */
const Dirt = ({ spots }) => (
  <g className="cw-dirt">
    {spots.map(([x, y, rx, ry, rot = 0], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${rot} ${x} ${y})`} fill={i % 3 ? '#6E655B' : '#5B534A'} opacity={i % 2 ? 0.5 : 0.38} />)}
  </g>
);

/* window glass + a soft shine stripe */
const Glass = ({ d }) => (<g><path d={d} fill="#CDEFFF" stroke={INK} strokeWidth={3} /><path d={d} fill="#FFFFFF" opacity={0.28} style={{ clipPath: 'none' }} transform="translate(-4 -4)" /></g>);

/* every body: thick white sticker line OUTSIDE, thin soft ink line inside */
const Body = ({ d }) => (<>
  <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
  <path d={d} fill={PAINT} stroke={INK} strokeWidth={3} strokeLinejoin="round" className="cw-body-paint" />
</>);

/* ---------- the vehicles (all original; drawn on a 320 x 200 board, wheels on y=168) ---------- */
/* 1. Poppu — a chunky little hatchback */
function Poppu({ dirty }) {
  return (<g>
    <Body d="M24 160 c-8 -34 6 -62 34 -70 l28 -8 c10 -26 34 -40 64 -40 s54 14 64 40 l38 10 c24 8 38 34 30 68 q-2 8 -12 8 h-234 q-10 0 -12 -8 Z" />
    {/* one BIG window */}
    <Glass d="M106 56 c10 -16 26 -24 44 -24 s34 8 44 24 l6 26 h-100 Z" />
    <Driver x={160} y={62} s={1.05} n={0} />
    {/* bumper + lights */}
    <rect x={18} y={146} width={30} height={14} rx={7} fill="#FFE9B8" stroke={INK} strokeWidth={3} />
    <rect x={272} y={146} width={28} height={14} rx={7} fill="#FFB3A0" stroke={INK} strokeWidth={3} />
    <path d="M96 98 h128" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
    <circle cx={238} cy={120} r={7} fill="#FFFFFF" opacity={0.5} />
    {dirty && <Dirt spots={[[80, 128, 16, 9, -12], [150, 140, 20, 10, 6], [232, 124, 13, 8, 18], [196, 104, 10, 6, -20], [58, 108, 9, 6, 8]]} />}
    <Wheel x={84} y={168} r={30} /><Wheel x={238} y={168} r={30} />
  </g>);
}
/* 2. Bonbon — a round little bubble car */
function Bonbon({ dirty }) {
  return (<g>
    <Body d="M48 160 c-18 -20 -16 -66 10 -92 c26 -26 82 -34 122 -18 c36 14 58 44 58 78 q0 24 -16 32 h-158 q-10 0 -16 0 Z" />
    <Glass d="M118 52 c22 -12 52 -10 70 4 l16 34 h-96 Z" />
    <Driver x={168} y={64} s={1} n={1} />
    <path d="M70 120 q90 16 160 0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.4} />
    <rect x={226} y={142} width={26} height={13} rx={6.5} fill="#FFE9B8" stroke={INK} strokeWidth={3} />
    <circle cx={92} cy={132} r={6} fill="#FFFFFF" opacity={0.5} />
    {dirty && <Dirt spots={[[104, 132, 15, 9, 10], [180, 140, 18, 9, -8], [226, 110, 11, 7, 16], [142, 108, 9, 6, -14]]} />}
    <Wheel x={100} y={168} r={28} /><Wheel x={216} y={168} r={28} />
  </g>);
}
/* 3. Yūbin — a little delivery van */
function Yubin({ dirty }) {
  return (<g>
    <Body d="M26 160 v-96 q0 -12 12 -12 h150 q50 0 84 44 q14 18 14 42 v14 q0 8 -10 8 h-240 q-10 0 -10 0 Z" />
    {/* the van's windscreen + a big side window */}
    <Glass d="M196 62 h16 q34 2 56 40 h-72 Z" />
    <Glass d="M50 66 h120 v44 h-120 Z" />
    <Driver x={226} y={74} s={1} n={2} />
    <path d="M38 128 h244" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
    {/* a painted parcel sign on the side */}
    <rect x={84} y={128} width={44} height={26} rx={6} fill="#FFF4D6" stroke={INK} strokeWidth={3} />
    <path d="M84 138 h44 M106 128 v26" stroke={INK} strokeWidth={2.4} opacity={0.6} />
    <rect x={276} y={142} width={22} height={13} rx={6} fill="#FFE9B8" stroke={INK} strokeWidth={3} />
    {dirty && <Dirt spots={[[70, 142, 16, 8, -8], [160, 146, 20, 8, 5], [238, 128, 13, 8, 14], [204, 110, 9, 6, -16]]} />}
    <Wheel x={86} y={168} r={29} /><Wheel x={234} y={168} r={29} />
  </g>);
}
/* 4. Mikan — a little pickup truck */
function Mikan({ dirty }) {
  return (<g>
    <Body d="M24 160 v-52 q0 -10 10 -10 h110 v-50 q0 -10 10 -10 h58 q12 0 20 10 l22 28 q28 4 36 30 v46 q0 8 -10 8 h-246 q-10 0 -10 0 Z" />
    <Glass d="M168 52 h40 q6 0 10 5 l20 25 h-70 Z" />
    <Driver x={196} y={60} s={0.98} n={3} />
    {/* the open bed with three painted crates */}
    <path d="M34 100 h108" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
    <rect x={44} y={74} width={26} height={26} rx={5} fill="#FFD23F" stroke={INK} strokeWidth={3} />
    <rect x={74} y={74} width={26} height={26} rx={5} fill="#8ED8C6" stroke={INK} strokeWidth={3} />
    <rect x={60} y={48} width={26} height={26} rx={5} fill="#FF8FB8" stroke={INK} strokeWidth={3} />
    <path d="M36 130 h224" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
    <rect x={272} y={140} width={24} height={13} rx={6} fill="#FFE9B8" stroke={INK} strokeWidth={3} />
    {dirty && <Dirt spots={[[120, 142, 18, 9, -6], [206, 144, 16, 8, 10], [252, 120, 11, 7, 18]]} />}
    <Wheel x={82} y={168} r={29} /><Wheel x={240} y={168} r={29} />
  </g>);
}
/* 5. Nikoniko — a mini school bus */
function Niko({ dirty }) {
  return (<g>
    <Body d="M20 160 v-88 q0 -26 26 -26 h210 q26 0 26 26 v74 q0 14 -14 14 h-234 q-14 0 -14 0 Z" />
    {/* THREE big windows: driver + two friends could sit here */}
    <Glass d="M232 62 h30 q10 0 10 10 v30 h-40 Z" />
    <Glass d="M138 62 h74 v40 h-74 Z" />
    <Glass d="M44 62 h74 v40 h-74 Z" />
    <Driver x={250} y={72} s={0.95} n={4} />
    <path d="M30 122 h242" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
    <path d="M30 122 h242" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.35} />
    {/* a painted star badge (its own little sign, nothing copied) */}
    <circle cx={64} cy={140} r={13} fill="#FFF4D6" stroke={INK} strokeWidth={3} />
    <path d="M64 132l2.6 5.4 6 .6-4.5 4 1.3 5.8-5.4-3-5.4 3 1.3-5.8-4.5-4 6-.6Z" fill="#FFB52E" />
    <rect x={262} y={140} width={22} height={13} rx={6} fill="#FFE9B8" stroke={INK} strokeWidth={3} />
    {dirty && <Dirt spots={[[110, 144, 20, 9, 6], [196, 142, 16, 8, -10], [52, 112, 10, 6, 12], [242, 120, 10, 6, -14]]} />}
    <Wheel x={78} y={168} r={28} /><Wheel x={222} y={168} r={28} />
  </g>);
}

export const VEHICLES = [
  { id: 'poppu', name: 'Poppu', C: Poppu },
  { id: 'bonbon', name: 'Bonbon', C: Bonbon },
  { id: 'yubin', name: 'Yūbin', C: Yubin },
  { id: 'mikan', name: 'Mikan', C: Mikan },
  { id: 'niko', name: 'Niko', C: Niko },
];
export function Vehicle({ kind, dirty }) {
  const V = (VEHICLES.find(v => v.id === kind) || VEHICLES[0]).C;
  return <V dirty={dirty} />;
}

/* ---------- a paint bucket (the answer buttons) ---------- */
export function BucketArt({ hex, light }) {
  const edge = light ? '#B9B2A6' : INK; /* white paint needs a darker rim to be seen */
  return (
    <svg viewBox="0 0 90 96" className="cw-bucket-svg" aria-hidden="true" focusable="false">
      {/* handle */}
      <path d="M14 38 a31 26 0 0 1 62 0" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
      <path d="M14 38 a31 26 0 0 1 62 0" fill="none" stroke={WOOD} strokeWidth={5.5} strokeLinecap="round" />
      {/* the bucket: white sticker line, then the tin */}
      <path d="M12 36 h66 l-7 52 q-1 6 -8 6 h-36 q-7 0 -8 -6 Z" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinejoin="round" />
      <path d="M12 36 h66 l-7 52 q-1 6 -8 6 h-36 q-7 0 -8 -6 Z" fill="#E8E2D4" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* the paint fills most of the bucket (the colour IS the answer), with a drip over the rim */}
      <path d="M15 40 h60 l-5.5 42 h-49 Z" fill={hex} stroke={edge} strokeWidth={2.5} />
      <path d="M20 44 q5 18 2 28 q-6 2 -7 -5 q-1 -6 2 -23 Z" fill={hex} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={55} cy={47} rx={10} ry={3.6} fill="#FFFFFF" opacity={light ? 0.95 : 0.45} />
    </svg>
  );
}

/* ---------- the sponge that does the washing ---------- */
export function SpongeArt() {
  return (
    <g className="cw-sponge-art">
      <rect x={-34} y={-24} width={68} height={48} rx={16} fill="none" stroke="#FFFFFF" strokeWidth={10} />
      <rect x={-34} y={-24} width={68} height={48} rx={16} fill="#FFD23F" stroke={INK} strokeWidth={3} />
      <rect x={-34} y={6} width={68} height={18} rx={9} fill="#FF8FB8" stroke={INK} strokeWidth={3} />
      {[[-18, -10], [2, -14], [18, -6], [-6, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill="#E0AF1F" />)}
    </g>
  );
}

/* ---------- the background: a soft toy town with parallax bands ---------- */
export function SkyBits() {
  return (<g>
    {/* the sun: plain and friendly (no face) */}
    <circle cx={700} cy={64} r={34} fill="#FFD23F" stroke="#FFFFFF" strokeWidth={7} />
    {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1={700 + Math.cos(a * Math.PI / 180) * 44} y1={64 + Math.sin(a * Math.PI / 180) * 44} x2={700 + Math.cos(a * Math.PI / 180) * 54} y2={64 + Math.sin(a * Math.PI / 180) * 54} stroke="#FFD23F" strokeWidth={6} strokeLinecap="round" />)}
  </g>);
}
/** one 800-wide strip of far hills (drawn twice side by side for the loop) */
export function Hills() {
  const d = 'M0 118 q60 -54 130 -26 q50 -46 120 -18 q40 -40 110 -16 q60 -40 130 -8 q50 -30 110 -10 q60 -26 130 0 q40 -14 70 -6 v100 h-800 Z';
  return (<g>
    <path d={d} fill="#BFE6C9" />
    <path d="M60 96 a20 20 0 1 1 1 0 M180 82 a16 16 0 1 1 1 0" fill="#A8DBB5" />
    {/* clouds live on the hills strip so they drift with it */}
    {[[90, 30, 1], [330, 18, 0.8], [560, 36, 1.15], [700, 20, 0.7]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 18 a14 14 0 0 1 14 -14 a16 16 0 0 1 30 2 a12 12 0 0 1 10 12 q0 8 -10 8 h-36 q-8 0 -8 -8 Z" fill="#FFFFFF" opacity={0.9} />
      </g>))}
  </g>);
}
/** one 800-wide strip of near bushes + fence */
export function Bushes() {
  return (<g>
    <rect x={0} y={34} width={800} height={10} rx={5} fill="#E8D5B5" />
    {[20, 120, 220, 320, 420, 520, 620, 720].map(x => <rect key={x} x={x} y={22} width={12} height={30} rx={6} fill="#D9C19A" />)}
    {[[60, 0, '#7FCF95'], [260, 1, '#67C287'], [480, 0, '#8ED8C6'], [660, 1, '#7FCF95']].map(([x, k, c], i) => (
      <g key={i} transform={`translate(${x} 30)`}>
        <path d={k ? 'M-34 22 a20 20 0 0 1 20 -20 a22 22 0 0 1 36 4 a16 16 0 0 1 12 16 Z' : 'M-30 22 a26 18 0 0 1 60 0 Z'} fill={c} />
      </g>))}
  </g>);
}
