// @ts-nocheck -- paper-art SVG builders (like games/paperart.tsx); checked by the Learning Hub tests
/* 🪐 Comic panels for Tsunagi's Planet albums: 400 × 320 paper-cut collage, the same look as 📖 Paper Peek Comics.
   The aliens (Zib, Pip, Blorp) and the Forest School animals (Mr. Fox, Tora, Pan, Kiki, Momo, Cam) are the comics'
   own paper dolls (games/paperart.tsx); Tsunagi is his real clay picture (public/tsunagi/poses), whole, never redrawn. */
import { P, rr, blob, cut, band, C, Alien, Animal, Star } from '../games/paperart';
import { poseById, poseSrc } from '../data/tsunagiPoses';
import { useTsuSrc } from '../lib/tsutint'; /* 🎨 21 Nov 2026: same colour as Home's Tsunagi (🌓 skin) */

export const PW = 400, PH = 320, FLOOR = 302;

/* ---------- Tsunagi: his clay picture, feet on the floor ---------- */
export const MOOD_POSE = {
  wave: '001-wave', talk: '018-wave', smile: '006-happy-cheeks', happy: '107-cheer-excited', think: '013-wondering-question',
  surprised: '057-surprised', point: '085-pointing', cheer: '083-confetti-cheer', sad: '096-wondering-question', sleepy: '008-yawn-zzz',
  spicy: '057-surprised', gift: '061-gift', star: '043-star', read: '005-reading-red-book', wink: '109-wink-sparkle', jump: '112-cheer-jump',
};
export function TsuPic({ x, y, h = 118, pose = '001-wave', flip = false, cls }) {
  const p = poseById(pose) || poseById('001-wave');
  const s = h / (p.foot - p.top);
  const cx = (p.x0 + p.x1) / 2;
  const src = useTsuSrc(poseSrc(p.id));
  return (<g className={cls} transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    <ellipse cx={0} cy={1} rx={h * 0.36} ry={h * 0.05} fill="#3a2410" opacity={0.16} />
    {src && <image href={src} x={-cx * s} y={-p.foot * s} width={p.w * s} height={p.h * s} preserveAspectRatio="xMidYMid meet" />}
  </g>);
}

/* ---------- small paper props ---------- */
const L = (d, c, w = 2) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
export function MiniCard({ x, y, s = 1, rot = -8, c = C.orange, seed = 9100 }) {
  return (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d={rr(-17, -22, 34, 44, 4, seed, 0.4)} c="#FFFDF6" sh />
    <P d={rr(-17, -22, 34, 10, 3, seed + 1, 0.3)} c={c} />
    <P d={blob(-6, -2, 6, 6, seed + 2)} c={C.yellow} />
    {L('M2 -4h10M2 2h10M-12 10h24M-12 15h18', C.grey, 1.4)}
  </g>);
}
const PROPS = {
  card: (s) => <MiniCard x={0} y={0} s={s} />,
  cake: () => <g><P d={rr(-26, -26, 52, 26, 6, 9201)} c="#F7C9C4" sh /><P d={rr(-26, -30, 52, 9, 4, 9202)} c="#FFFFFF" /><P d={blob(-12, -32, 4, 4, 9203)} c={C.red} /><P d={blob(10, -32, 4, 4, 9204)} c={C.red} />{L('M0 -30v-12', '#E8C27A', 3)}<P d={blob(0, -46, 3, 5, 9205)} c={C.yellow} cls="pc-twinkle" /><P d={rr(-34, -2, 68, 5, 2, 9206)} c="#E9E4DA" /></g>,
  gift: () => <g><P d={rr(-16, -30, 32, 30, 3, 9211)} c={C.red} sh /><P d={rr(-3, -30, 6, 30, 1, 9212)} c={C.yellow} /><P d={rr(-18, -34, 36, 8, 2, 9213)} c={C.red2} /><P d={blob(-7, -38, 7, 5, 9214)} c={C.yellow} /><P d={blob(7, -38, 7, 5, 9215)} c={C.yellow} /></g>,
  cap: () => <g><P d={cut([[-18, 0], [-16, -14], [-6, -22], [8, -22], [17, -12], [18, 0]], 9221, 0.4)} c={C.red} sh /><P d={rr(14, -4, 18, 6, 3, 9222)} c={C.red2} /><circle cx={0} cy={-22} r={2.5} fill={C.yellow} /></g>,
  shuttle: () => <g><P d={cut([[-8, -16], [8, -16], [3, 0], [-3, 0]], 9231, 0.3)} c="#FFFFFF" sh /><P d={blob(0, 2, 4, 4, 9232)} c={C.red} /></g>,
  ball: () => <g className="pc-pop"><P d={blob(0, 0, 15, 15, 9241)} c={C.red} sh />{L('M-14 -2q14 6 28 0', '#FFFFFF', 2)}</g>,
  eel: () => <g><P d={blob(0, 0, 30, 9, 9251)} c="#FFFFFF" sh /><P d={rr(-20, -7, 40, 9, 4, 9252)} c="#B5652E" />{L('M-16 -3h32', '#7A3E19', 1.4)}</g>,
  curry: () => <g><P d={blob(0, 0, 34, 10, 9261)} c="#FFFFFF" sh /><P d={blob(-8, -3, 16, 6, 9262)} c="#FFF8E7" /><P d={blob(10, -3, 18, 6, 9263)} c="#C8771F" /><g className="pc-smoke"><P d={blob(-6, -22, 5, 4, 9264)} c="#fff" op={0.8} /><P d={blob(8, -30, 6, 5, 9265)} c="#fff" op={0.7} /></g></g>,
  tea: () => <g><P d={rr(-9, -16, 18, 16, 4, 9271)} c="#8FBF6A" sh /></g>,
  coin: () => <g><P d={blob(0, 0, 9, 9, 9281)} c={C.yellow} sh /><text x={0} y={3.5} fontSize={9} fontWeight={800} textAnchor="middle" fill="#8A5A00">¥</text></g>,
  photo: () => <g transform="rotate(-6)"><P d={rr(-20, -24, 40, 46, 2, 9291)} c="#FFFFFF" sh /><P d={rr(-16, -20, 32, 30, 1, 9292)} c={C.sky} /><P d={blob(0, -2, 8, 9, 9293)} c="#F29A7A" /><circle cx={-3} cy={-5} r={1.6} fill="#231915" /><circle cx={3} cy={-5} r={1.6} fill="#231915" /></g>,
  badge: () => <g><P d={blob(0, 0, 13, 13, 9301)} c="#F2E2B8" sh /><P d={blob(0, 0, 9, 9, 9302)} c="#E7C878" /><Star x={0} y={0} r={5} seed={9303} /></g>,
  pillow: () => <g><P d={rr(-24, -14, 48, 26, 10, 9311)} c="#FFFFFF" sh /><P d={blob(-6, -2, 3, 3, 9312)} c={C.sky2} /><P d={blob(8, 3, 3, 3, 9313)} c={C.sky2} /></g>,
  bamboo: () => <g>{[-6, 4].map((dx, i) => <g key={i}><P d={rr(dx - 3, -46, 6, 48, 2, 9321 + i)} c="#7DB868" sh />{L(`M${dx - 3} -30h6M${dx - 3} -14h6`, '#4E8A3E', 1.4)}</g>)}<P d={blob(12, -44, 9, 3.5, 9325)} c="#5E9E52" /></g>,
  dog: () => <g className="pc-bob"><P d={blob(0, -12, 18, 11, 9331)} c="#D9A066" sh /><P d={blob(16, -24, 10, 9, 9332)} c="#D9A066" sh /><P d={blob(12, -28, 4, 7, 9333)} c="#9A6A3A" /><circle cx={19} cy={-26} r={1.6} fill="#231915" /><P d={blob(25, -22, 2.4, 2, 9334)} c="#231915" />{[-12, -4, 6, 12].map((lx, i) => <P key={i} d={rr(lx - 2, -6, 4, 7, 1, 9335 + i)} c="#C48A50" />)}<path d="M-17 -16q-10 -6 -6 -14" stroke="#C48A50" strokeWidth={4} fill="none" strokeLinecap="round" className="pc-sway" /></g>,
  tshirt: () => <g><P d={cut([[-18, -26], [-8, -30], [-4, -26], [4, -26], [8, -30], [18, -26], [24, -16], [16, -12], [14, 6], [-14, 6], [-16, -12], [-24, -16]], 9341, 0.4)} c={C.orange} sh /></g>,
  turtle: () => <g className="pc-bob"><P d={blob(0, -10, 26, 13, 9351)} c="#4E9E60" sh /><P d={blob(0, -12, 18, 9, 9352)} c="#7DB868" /><P d={blob(30, -8, 8, 6, 9353)} c="#9BC48A" /><circle cx={33} cy={-10} r={1.5} fill="#231915" />{[[-20, 2], [18, 2]].map(([fx, fy], i) => <P key={i} d={blob(fx, fy, 8, 4, 9354 + i)} c="#9BC48A" />)}</g>,
  bag: () => <g className="pc-sway"><P d={cut([[-14, -20], [-10, -30], [-6, -20], [6, -20], [10, -30], [14, -20], [16, 4], [-16, 4]], 9361, 0.6)} c="#EEF3F7" sh op={0.9} /></g>,
  ecobag: () => <g><P d={rr(-15, -20, 30, 26, 3, 9371)} c="#C9DDA0" sh />{L('M-8 -20q8 -14 16 0', '#7A8F4A', 2.4)}<text x={0} y={-3} fontSize={8} fontWeight={800} textAnchor="middle" fill="#4E6A2A">ECO</text></g>,
  deer: () => <g className="pc-bob"><P d={blob(0, -26, 22, 12, 9381)} c="#C9925A" sh />{[-14, -6, 8, 15].map((lx, i) => <P key={i} d={rr(lx - 2, -18, 4, 18, 1, 9382 + i)} c="#B07C47" />)}<P d={rr(16, -46, 9, 20, 4, 9386)} c="#C9925A" /><P d={blob(24, -48, 10, 7, 9387)} c="#C9925A" sh /><circle cx={27} cy={-50} r={1.5} fill="#231915" />{L('M20 -54l-4 -10M20 -58l-6 -2M26 -54l2 -10', '#8A5A30', 1.8)}{[-6, 2, 10].map((sx, i) => <circle key={i} cx={sx} cy={-28 + (i % 2) * 4} r={1.8} fill="#FFF3E0" />)}<P d={rr(28, -44, 8, 6, 1, 9388)} c="#FFFFFF" /></g>,
  map: () => <g transform="rotate(-4)"><P d={rr(-30, -22, 60, 44, 3, 9391)} c="#FBF6EC" sh />{L('M-24 8h18v-16h22', C.red, 2.6)}<P d={blob(16, -8, 5, 5, 9392)} c={C.green} />{L('M-24 -14h48M-24 14h48M-4 -18v36', '#D9CBB0', 1)}</g>,
  clock: () => <g><P d={blob(0, 0, 18, 18, 9401)} c="#FFFFFF" sh /><circle cx={0} cy={0} r={15} fill="none" stroke={C.navy} strokeWidth={2} />{L('M0 0v-10M0 0l7 4', C.navy, 2.2)}</g>,
  heart: () => <g className="pc-pop"><path d="M0 12C-22 -2 -14 -18 0 -8C14 -18 22 -2 0 12Z" fill={C.pink2} stroke="#FFFBF2" strokeWidth={1.3} /></g>,
  star: () => <g className="pc-twinkle"><Star x={0} y={0} r={14} seed={9411} /></g>,
  'sign-park': () => <g><P d={rr(-3, -40, 6, 40, 1, 9421)} c={C.wood2} /><P d={rr(-26, -56, 52, 18, 3, 9422)} c={C.green} sh /><text x={0} y={-43} fontSize={10} fontWeight={800} textAnchor="middle" fill="#fff">PARK</text></g>,
  'sign-ufo': () => <g><P d={rr(-3, -40, 6, 40, 1, 9431)} c="#6E6A9E" /><P d={rr(-30, -58, 60, 20, 3, 9432)} c="#8A66BE" sh /><text x={0} y={-44} fontSize={9} fontWeight={800} textAnchor="middle" fill="#fff">UFO STOP</text></g>,
  snow: () => <g className="pc-twinkle">{[[-20, 0], [0, -14], [18, 4], [-6, 16], [26, -18]].map(([sx, sy], i) => <g key={i} transform={`translate(${sx} ${sy})`}>{L('M-5 0h10M0 -5v10M-3.5 -3.5l7 7M3.5 -3.5l-7 7', '#FFFFFF', 1.8)}</g>)}</g>,
};
export function PropAt({ k, x, y, s = 1 }) {
  const f = PROPS[k]; if (!f) return null;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{f(1)}</g>;
}

/* ---------- the cast ---------- */
const ALIENS = { zib: 1, pip: 1, blorp: 1 };
const ANIMALS = { fox: 'fox', tora: 'tiger', pan: 'panda', kiki: 'koala', momo: 'rabbit', cam: 'camel' };
function arms(mood) {
  switch (mood) {
    case 'wave': return { armL: 160, animL: 'pc-wave', armR: -20 };
    case 'cheer': return { armL: 150, armR: -150, animL: 'pc-cheer', animR: 'pc-cheer' };
    case 'happy': return { armL: 120, armR: -40 };
    case 'point': return { armL: 95, animL: 'pc-point', armR: -15 };
    case 'think': return { armL: 20, armR: -140 };
    case 'surprised': return { armL: 130, armR: -130 };
    case 'talk': return { armL: 60, armR: -15 };
    default: return { armL: 12, armR: -12 };
  }
}
const mouthOf = (mood) => (mood === 'talk' || mood === 'cheer' || mood === 'spicy' ? 'open' : mood === 'surprised' ? 'o' : mood === 'sad' ? 'sad' : mood === 'think' || mood === 'sleepy' ? 'flat' : 'smile');
const capHat = <g transform="translate(0 -16)"><P d={cut([[-18, 0], [-16, -12], [-6, -19], [8, -19], [17, -10], [18, 0]], 9501, 0.4)} c={C.red} sh /><P d={rr(14, -4, 18, 6, 3, 9502)} c={C.red2} /></g>;
const foxHat = null;

/** the Tsunagi pictures a panel draws (PlanetComic waits for them before showing the speech bubbles) */
export function panelPics(panel) {
  return (panel.cast || []).filter((c) => c.who === 'tsu').map((c) => {
    const pose = c.hold === 'gift' ? MOOD_POSE.gift : MOOD_POSE[c.mood || 'smile'] || MOOD_POSE.smile;
    return poseSrc((poseById(pose) || poseById('001-wave')).id);
  });
}
export function Actor({ c, i }) {
  const dir = c.flip ? -1 : 1;
  const holdAt = { x: c.x + dir * (c.who === 'tsu' ? 42 : 36), y: FLOOR - (c.who === 'tsu' ? 50 : 74) };
  const held = c.hold ? <PropAt k={c.hold} x={holdAt.x} y={holdAt.y} s={c.hold === 'card' ? 1.05 : 0.95} /> : null;
  if (c.who === 'tsu') {
    const pose = c.hold === 'gift' ? MOOD_POSE.gift : MOOD_POSE[c.mood || 'smile'] || MOOD_POSE.smile;
    return (<g>
      <TsuPic x={c.x} y={FLOOR} h={104} pose={pose} flip={!!c.flip && pose === MOOD_POSE.point} cls={'pc-bob'} />
      {c.cap && <g transform={`translate(${c.x} ${FLOOR - 108})`}>{capHat}</g>}
      {c.hold !== 'gift' && held}
    </g>);
  }
  const A = arms(c.mood); const mouth = mouthOf(c.mood); const seed = 40 + i * 7 + c.x;
  if (ALIENS[c.who]) {
    return (<g>
      <Alien x={c.x} y={FLOOR} h={124} kind={c.who} flip={!!c.flip} {...A} mouth={mouth} spicy={c.mood === 'spicy'} look={c.mood === 'think' ? -8 : 0} seed={seed} hat={c.cap ? capHat : undefined} />
      {held}
    </g>);
  }
  const kind = ANIMALS[c.who];
  if (kind) {
    return (<g>
      <Animal x={c.x} y={FLOOR} h={c.who === 'fox' ? 140 : 128} kind={kind} flip={!!c.flip} {...A} mouth={mouth} sleep={c.mood === 'sleepy'} glasses={c.who === 'fox'} look={c.mood === 'think' ? -8 : 0} seed={seed}
        scarf={c.who === 'pan' ? C.red : c.who === 'momo' ? C.pink2 : c.who === 'cam' ? C.sky2 : undefined} hat={foxHat} />
      {held}
    </g>);
  }
  return null;
}

/* ---------- backgrounds ---------- */
function starField(n, seed, w = PW, h = 120) {
  let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: n }, (_, i) => <circle key={i} cx={r() * w} cy={r() * h} r={0.8 + r() * 1.6} fill="#FFFFFF" opacity={0.5 + r() * 0.5} className={i % 4 === 0 ? 'pc-twinkle' : undefined} />);
}
function Porthole({ x, y, r, seed }) {
  return (<g>
    <P d={blob(x, y, r + 8, r + 8, seed, 0.02)} c="#8A7FB8" sh />
    <circle cx={x} cy={y} r={r} fill="#1E1A4A" />
    <g clipPath={`url(#ph${seed})`}>{starField(14, seed, PW, PH).map((st, i) => <g key={i} transform={`translate(${x - r} ${y - r}) scale(${(2 * r) / PW})`}>{st}</g>)}
      <circle cx={x + r * 0.35} cy={y + r * 0.2} r={r * 0.32} fill="#5FA8E8" /><path d={`M${x + r * 0.2} ${y + r * 0.1}q${r * 0.12} -${r * 0.1} ${r * 0.24} 0q-${r * 0.05} ${r * 0.14} -${r * 0.2} ${r * 0.12}Z`} fill="#7DCB7A" />
    </g>
    <clipPath id={`ph${seed}`}><circle cx={x} cy={y} r={r} /></clipPath>
    <circle cx={x} cy={y} r={r} fill="none" stroke="#C9C2EA" strokeWidth={3} />
  </g>);
}
function KizunaRoomWall({ tint = '#D9CCF5', seed }) {
  return (<g>
    <rect x={0} y={0} width={PW} height={PH} fill={tint} />
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 71) % PW} cy={14 + ((i * 53) % 200)} r={1.6} fill="#FFFFFF" opacity={0.55} />)}
    <P d={rr(-6, 240, PW + 12, 90, 0, seed, 0.3)} c="#8ED8C6" />
    <P d={band(-6, PW + 6, 244, 3, 6, 260, seed + 1)} c="#79C9B6" />
  </g>);
}
function MountTsukuba({ x0, x1, y, h, c = C.tsukuba }) {
  const w = x1 - x0;
  return <P d={cut([[x0, y], [x0 + w * 0.3, y - h * 0.9], [x0 + w * 0.42, y - h], [x0 + w * 0.5, y - h * 0.82], [x0 + w * 0.6, y - h * 0.95], [x0 + w * 0.68, y - h * 0.86], [x1, y]], 9601, 0.6)} c={c} />;
}
function Tree({ x, y, s = 1, seed }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-5, -40, 10, 42, 3, seed)} c={C.wood2} /><P d={blob(0, -58, 28, 26, seed + 1, 0.08)} c={C.leaf} sh /><P d={blob(-10, -66, 14, 12, seed + 2)} c={C.leaf2} /></g>);
}
function CrystalTree({ x, y, s = 1, c = '#F29BC9', seed }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}><P d={rr(-4, -46, 8, 48, 3, seed)} c="#B48AD6" /><P d={blob(0, -62, 26, 18, seed + 1, 0.1)} c={c} sh /><P d={blob(-8, -66, 9, 6, seed + 2)} c="#FFFFFF" op={0.5} /></g>);
}
function Desk({ x, w = 90, seed }) {
  return <g><P d={rr(x, 262, w, 12, 3, seed)} c={C.wood3} sh /><P d={rr(x + 6, 274, 6, 30, 2, seed + 1)} c={C.wood2} /><P d={rr(x + w - 12, 274, 6, 30, 2, seed + 2)} c={C.wood2} /></g>;
}

const BG = {
  'k-class': () => (<g>
    <KizunaRoomWall seed={9700} />
    <Porthole x={80} y={86} r={46} seed={9701} />
    <P d={rr(170, 30, 200, 100, 8, 9702)} c="#3E4A7A" sh />
    <text x={270} y={72} fontSize={18} fontWeight={800} textAnchor="middle" fill="#F6E7FF" opacity={0.95}>STAR SCHOOL</text>
    {L('M190 96h40M240 96h30M280 96h60M190 110h80', '#A8B8F0', 2)}
    <Star x={350} y={50} r={8} seed={9703} />
  </g>),
  'k-party': () => (<g>
    <KizunaRoomWall tint="#F4D4EC" seed={9710} />
    {L('M0 28Q100 60 200 28T400 28', '#8A66BE', 1.6)}
    {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((bx, i) => <P key={i} d={cut([[bx - 9, 30 + Math.sin(i) * 6], [bx + 9, 30 + Math.sin(i) * 6], [bx, 48 + Math.sin(i) * 6]], 9711 + i, 0.2)} c={[C.yellow, C.pink2, C.sky2, C.green][i % 4]} />)}
    {[[40, 110, C.pink2], [360, 100, C.yellow], [330, 130, C.sky2]].map(([bx, by, bc], i) => <g key={i} className="pc-bob"><P d={blob(bx, by, 16, 20, 9720 + i)} c={bc} sh />{L(`M${bx} ${by + 20}q-6 30 4 60`, '#8A7FB8', 1.2)}</g>)}
    <text x={200} y={90} fontSize={22} fontWeight={800} textAnchor="middle" fill={C.red2}>HAPPY BIRTHDAY!</text>
  </g>),
  'k-gym': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#C7D3F7" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}>{L(`M${i * 100} 0Q200 160 ${400 - i * 100} 0`, '#AFC0EE', 2)}</g>)}
    <P d={rr(-6, 236, PW + 12, 90, 0, 9730, 0.3)} c="#E9C98F" />
    {L('M0 270H400M200 236V320', '#FFFFFF', 2)}
    <P d={rr(330, 70, 40, 30, 3, 9731)} c="#FFFFFF" sh /><P d={blob(350, 110, 16, 4, 9732)} c={C.orange} />
  </g>),
  'k-town': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#B9A8EE" />
    <rect x={0} y={0} width={PW} height={140} fill="#9C88E0" />
    <P d={blob(60, 40, 16, 16, 9740)} c="#FFF3C4" /><P d={blob(100, 26, 8, 8, 9741)} c="#FFD6E8" />
    {[[10, 150, 80, 90, '#7FA6E8'], [110, 130, 70, 110, '#F29BC9'], [300, 140, 90, 100, '#8ED8C6']].map(([bx, by, bw, bh, bc], i) => <g key={i}>
      <P d={rr(bx, by, bw, bh, 4, 9742 + i)} c={bc} sh /><P d={blob(bx + bw / 2, by, bw / 2, bh * 0.28, 9746 + i)} c={bc} />
      {[0, 1].map((k) => <P key={k} d={blob(bx + bw * (0.3 + k * 0.4), by + bh * 0.35, 7, 7, 9750 + i * 3 + k)} c="#FFF3C4" />)}
    </g>)}
    <P d={rr(-6, 236, PW + 12, 90, 0, 9760, 0.3)} c="#E7DFF8" />
    {L('M200 250V320M0 286H400', '#C9BDEA', 6)}
  </g>),
  'k-park': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#BFE7F5" />
    <P d={blob(340, 40, 14, 14, 9770)} c="#FFF3C4" />
    <CrystalTree x={60} y={240} s={1.1} seed={9771} /><CrystalTree x={340} y={244} s={0.95} c="#9BE3F2" seed={9774} />
    <P d={rr(-6, 232, PW + 12, 92, 0, 9777, 0.3)} c="#9EE0A0" />
    <P d={blob(300, 280, 46, 10, 9778)} c="#7FC6E8" />
    <PropAt k="sign-park" x={120} y={238} />
  </g>),
  'k-cafe': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#2E2A5E" />
    {starField(20, 9780, PW, 120)}
    <P d={rr(20, 20, 140, 70, 10, 9781)} c="#FBF6EC" sh />
    <text x={90} y={44} fontSize={13} fontWeight={800} textAnchor="middle" fill={C.red2}>UFO CAFÉ</text>
    {L('M36 58h70M36 72h56', C.grey, 2)}
    {[220, 300, 370].map((lx, i) => <g key={i}>{L(`M${lx} 0v34`, '#8A7FB8', 1.6)}<P d={blob(lx, 42, 14, 9, 9782 + i)} c={C.yellow} cls="pc-twinkle" /></g>)}
    <P d={rr(-6, 216, PW + 12, 26, 6, 9786, 0.3)} c="#C98B55" sh />
    <P d={rr(-6, 240, PW + 12, 90, 0, 9787, 0.3)} c="#5E5A9E" />
  </g>),
  'k-stage': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#3B3470" />
    {starField(16, 9790, PW, 80)}
    <P d={rr(90, 22, 220, 116, 8, 9791)} c="#FBF6EC" sh />
    <P d={cut([[150, 120], [170, 70], [196, 52], [214, 62], [238, 40], [262, 64], [250, 98], [228, 120]], 9792, 1.2)} c="#9EE0A0" />
    <circle cx={200} cy={80} r={6} fill={C.red} />
    <P d={rr(-6, 236, PW + 12, 90, 0, 9793, 0.3)} c="#8A66BE" />
    <P d={rr(-6, 232, PW + 12, 10, 3, 9794, 0.3)} c="#A884D8" />
  </g>),
  'f-class': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#E9D4AE" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}>{L(`M${i * 52 + 10} 0V240`, '#D9BF92', 2)}</g>)}
    <P d={rr(150, 26, 220, 110, 6, 9800)} c={C.board} sh />
    {L('M170 60h80M170 80h120M170 100h60', '#DCEBDD', 2.4)}
    <P d={rr(20, 30, 100, 90, 6, 9801)} c="#BFE3F5" sh />
    <MountTsukuba x0={24} x1={116} y={118} h={46} />
    {L('M70 30V120M20 75H120', '#C98B55', 4)}
    <P d={rr(-6, 240, PW + 12, 90, 0, 9802, 0.3)} c="#C98B55" />
    {L('M0 270H400', '#B07A48', 1.4)}
  </g>),
  'f-forest': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#BFE3F5" />
    <MountTsukuba x0={80} x1={330} y={210} h={110} c={C.tsukuba2} />
    <Tree x={40} y={244} s={1.2} seed={9810} /><Tree x={372} y={248} s={1.05} seed={9813} />
    <P d={rr(-6, 232, PW + 12, 92, 0, 9816, 0.3)} c={C.grass} />
    <P d={band(-6, PW + 6, 236, 3, 8, 252, 9817)} c="#7DB868" />
  </g>),
  'f-beach': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#BFE3F5" />
    <P d={blob(60, 46, 18, 18, 9820)} c={C.yellow} />
    <P d={rr(-6, 150, PW + 12, 100, 0, 9821, 0.3)} c={C.sea} />
    <g className="pc-waves"><P d={band(-20, PW + 20, 196, 4, 7, 240, 9822)} c={C.sea2} /></g>
    <P d={rr(-6, 236, PW + 12, 90, 0, 9823, 0.3)} c={C.sand} />
    <P d={band(-6, PW + 6, 236, 3, 9, 246, 9824)} c={C.foam} op={0.85} />
  </g>),
  'f-stage': () => (<g>
    <rect x={0} y={0} width={PW} height={PH} fill="#E9D4AE" />
    <P d={rr(80, 18, 240, 124, 6, 9830)} c="#CFE8F6" sh />
    {[[100, 40, 60, 40], [170, 30, 50, 46], [230, 44, 70, 52], [120, 92, 40, 36], [260, 100, 34, 24]].map(([mx, my, mw, mh], i) => <P key={i} d={blob(mx + mw / 2, my + mh / 2, mw / 2, mh / 2, 9831 + i, 0.15)} c={['#9EE0A0', '#A6D38A', '#F2D38A', '#9EE0A0', '#F2B38A'][i]} />)}
    <P d={rr(-6, 236, PW + 12, 90, 0, 9840, 0.3)} c="#C98B55" />
    <P d={rr(-6, 232, PW + 12, 10, 3, 9841, 0.3)} c="#A86C3A" />
  </g>),
};

/** one comic panel's picture (speech bubbles are HTML on top of it, see PlanetComic.tsx) */
export function PanelArt({ panel, desks = true }) {
  const bg = BG[panel.bg] || BG['k-class'];
  const classroom = desks && (panel.bg === 'k-class' || panel.bg === 'f-class');
  return (<svg viewBox={`0 0 ${PW} ${PH}`} className="tp-panel-svg" aria-hidden="true" focusable="false">
    {bg()}
    {(panel.props || []).map((p, i) => <PropAt key={'p' + i} k={p.k} x={p.x} y={p.y} s={p.s || 1} />)}
    {panel.cast.map((c, i) => <Actor key={c.who + i} c={c} i={i} />)}
    {classroom && <g opacity={0.95}><Desk x={-20} w={70} seed={9850} /><Desk x={350} w={70} seed={9853} /></g>}
  </svg>);
}
