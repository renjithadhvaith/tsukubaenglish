// @ts-nocheck -- paper-art SVG builders; checked by the Learning Hub tests
/* 🪐 The trip to Planet Kizuna (きずな星), Tsunagi's home planet — three big paper-cut pictures, 1200 × 750:
   1. Space: from the island's sun we shoot through the stars; the planet grows (rings, two moons)
   2. The planet: lilac sky, Earth far away, crystal trees, and Tsunagi's house — shaped like Tsunagi himself (two
      peaks, round "eye" windows, the badge over the round door) — the camera flies in through its window
   3. His room: porthole window, cloud bed, star lamp, shelf, and the treasure chest (its lid opens on cue) */
import { P, rr, blob, cut, band, C, Star } from '../games/paperart';
import { TsuPic } from './comicArt';

const L = (d, c, w = 2, cls) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={cls} />;
function stars(n, seed, w = 1200, h = 750, big = 2.2) {
  let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: n }, (_, i) => <circle key={i} cx={r() * w} cy={r() * h} r={0.8 + r() * big} fill="#FFFFFF" opacity={0.45 + r() * 0.55} className={i % 5 === 0 ? 'pc-twinkle' : i % 7 === 0 ? 'pc-twinkle2' : undefined} />);
}
export const TSU_BLUE = '#2453D6', TSU_BLUE2 = '#1B3FB0', TSU_BLUE3 = '#4B78F0';

/* ---------- 1. space ---------- */
export function Planet({ x, y, r }) {
  return (<g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={0} rx={r * 1.75} ry={r * 0.42} fill="none" stroke="#F6C84C" strokeWidth={r * 0.09} opacity={0.9} transform="rotate(-14)" strokeDasharray={`${r * 5.6} ${r * 9}`} strokeDashoffset={r * -1.2} />
    <P d={blob(0, 0, r, r, 11001, 0.015, 24)} c="#8F7CE0" />
    <P d={blob(-r * 0.3, -r * 0.25, r * 0.42, r * 0.3, 11002, 0.12)} c="#8ED8C6" />
    <P d={blob(r * 0.35, r * 0.25, r * 0.36, r * 0.24, 11003, 0.14)} c="#9EE0A0" />
    <P d={blob(r * 0.1, -r * 0.62, r * 0.22, r * 0.12, 11004, 0.12)} c="#F29BC9" />
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.18} fill="#FFFFFF" opacity={0.25} />
    <ellipse cx={0} cy={0} rx={r * 1.75} ry={r * 0.42} fill="none" stroke="#F6C84C" strokeWidth={r * 0.09} opacity={0.9} transform="rotate(-14)" strokeDasharray={`${r * 4.2} ${r * 10.4}`} strokeDashoffset={r * 5.3} />
  </g>);
}
export function SpaceArt() {
  return (<svg viewBox="0 0 1200 750" className="tp-svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="tpSpace" cx="50%" cy="50%" r="75%"><stop offset="0%" stopColor="#3A2E8F" /><stop offset="60%" stopColor="#1A1650" /><stop offset="100%" stopColor="#0B0A2A" /></radialGradient>
      <radialGradient id="tpNebA" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#F29BC9" stopOpacity=".5" /><stop offset="60%" stopColor="#8F7CE0" stopOpacity=".28" /><stop offset="100%" stopColor="#8F7CE0" stopOpacity="0" /></radialGradient>
      <radialGradient id="tpNebB" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#5CC3A6" stopOpacity=".4" /><stop offset="60%" stopColor="#2E7FB8" stopOpacity=".24" /><stop offset="100%" stopColor="#2E7FB8" stopOpacity="0" /></radialGradient>
      <radialGradient id="tpGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#FFF3C4" stopOpacity=".65" /><stop offset="55%" stopColor="#F6C84C" stopOpacity=".22" /><stop offset="100%" stopColor="#F6C84C" stopOpacity="0" /></radialGradient>
      <linearGradient id="tpTail" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={1200} height={750} fill="url(#tpSpace)" />
    {/* 💫 nebulas: two soft paper clouds of colour, breathing slowly */}
    <g className="tp-nebula"><ellipse cx={240} cy={170} rx={300} ry={150} fill="url(#tpNebA)" /></g>
    <g className="tp-nebula2"><ellipse cx={980} cy={560} rx={340} ry={170} fill="url(#tpNebB)" /></g>
    <g className="tp-stars-far">{stars(120, 11010)}</g>
    {/* 🌠 three shooting stars, one after another */}
    {[0, 1, 2].map(i => <g key={i} className="tp-shoot" style={{ animationDelay: (1.1 + i * 1.3) + 's' }} transform={`translate(${220 + i * 330} ${70 + (i % 2) * 90})`}>
      <line x1={0} y1={0} x2={120} y2={-44} stroke="url(#tpTail)" strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={0} r={6} fill="#FFFFFF" /></g>)}
    <g className="tp-warp">{Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * Math.PI * 2 + (i % 3) * 0.05; const r0 = 70 + (i % 5) * 26; const r1 = r0 + 90 + (i % 4) * 40; return <line key={i} x1={600 + Math.cos(a) * r0} y1={375 + Math.sin(a) * r0} x2={600 + Math.cos(a) * r1} y2={375 + Math.sin(a) * r1} stroke={i % 6 === 0 ? '#F6C84C' : '#CFE2FF'} strokeWidth={i % 4 === 0 ? 3 : 1.6} strokeLinecap="round" opacity={0.75} />; })}</g>
    <g className="tp-planet-grow">
      {/* a warm halo behind the planet, and a slow ring of little stars around it */}
      <circle className="tp-glowpulse" cx={600} cy={375} r={290} fill="url(#tpGlow)" />
      <Planet x={600} y={375} r={150} />
      <g className="tp-orbit">{[0, 60, 120, 180, 240, 300].map((a, i) => <g key={a} transform={`rotate(${a} 600 375) translate(600 135)`}><Star x={0} y={0} r={i % 2 ? 7 : 10} seed={11601 + i} /></g>)}</g>
      {/* ☄️ a comet sails past while we fly */}
      <g className="tp-comet"><path d="M0 0 L190 26 Q210 34 190 42 L0 68 Q-30 34 0 0Z" fill="url(#tpTail)" opacity={0.75} transform="rotate(188) translate(-30 -34)" /><P d={blob(0, 0, 20, 20, 11610)} c="#CFF3FF" /><circle cx={-6} cy={-5} r={7} fill="#FFFFFF" /></g>
      <g transform="translate(860 230)"><P d={blob(0, 0, 26, 26, 11020)} c="#FFF3C4" /><circle cx={-6} cy={-5} r={5} fill="#E9D9A0" /></g>
      <g transform="translate(340 560)"><P d={blob(0, 0, 16, 16, 11021)} c="#FFD6E8" /></g>
    </g>
  </svg>);
}

/* ---------- 2. on the planet: Tsunagi's house ---------- */
function Crystal({ x, y, s = 1, c = '#B9F0FF', seed }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={cut([[-10, 0], [-14, -30], [-4, -52], [4, -30], [0, 0]], seed, 0.4)} c={c} sh />
    <P d={cut([[2, 0], [6, -22], [14, -36], [16, -14], [10, 0]], seed + 1, 0.4)} c={c} sh />
    <path d="M-8 -32l4 -14" stroke="#FFFFFF" strokeWidth={2} opacity={0.7} strokeLinecap="round" />
  </g>);
}
function Shroom({ x, y, s = 1, c = '#F29BC9', seed }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d={rr(-7, -60, 14, 62, 6, seed)} c="#F4E4C9" sh />
    <P d={blob(0, -68, 46, 26, seed + 1, 0.06)} c={c} sh />
    {[[-20, -72], [6, -80], [22, -66]].map(([dx, dy], i) => <P key={i} d={blob(dx, dy, 6, 4, seed + 2 + i)} c="#FFFFFF" op={0.85} />)}
  </g>);
}
function GlowFlower({ x, y, c = C.yellow, seed }) {
  return (<g transform={`translate(${x} ${y})`}>{L('M0 0v-20', '#5CC3A6', 2.4)}<g className="pc-twinkle2"><P d={blob(0, -24, 7, 7, seed)} c={c} /><circle cx={0} cy={-24} r={3} fill="#FFFFFF" opacity={0.8} /></g></g>);
}
/** Tsunagi's house: a dome shaped like Tsunagi (two peaks), round window "eyes", the badge over a round door */
export function House({ x, y, s = 1, lit = true }) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={190} ry={20} fill="#3a2410" opacity={0.15} />
    {/* antenna */}
    {L('M70 -300v-60', '#8A7FB8', 5)}<g className="tp-blink"><P d={blob(70, -366, 10, 10, 11101)} c="#FF7AA8" /></g>
    {/* body: a Tsunagi-shaped dome */}
    <P d={cut([[-170, 0], [-178, -150], [-150, -250], [-118, -330], [-84, -268], [-30, -262], [30, -262], [84, -268], [118, -330], [150, -250], [178, -150], [170, 0]], 11102, 0.9, 22)} c={TSU_BLUE} sh o={0.25} />
    <P d={cut([[-150, -40], [-158, -150], [-136, -232], [-118, -296], [-96, -250], [-120, -150], [-118, -40]], 11103, 0.6)} c={TSU_BLUE3} op={0.55} />
    {/* window eyes (the camera flies in through the left one) */}
    {[-62, 62].map((ex, i) => <g key={i}>
      <P d={blob(ex, -168, 38, 40, 11104 + i, 0.02)} c="#1A2B6B" sh />
      <circle cx={ex} cy={-168} r={30} fill={lit ? '#FFE9A8' : '#7B88C9'} />
      <circle cx={ex - 10} cy={-180} r={8} fill="#FFFFFF" opacity={0.75} />
      {L(`M${ex - 30} -168h60M${ex} -198v60`, '#C9A86B', 3)}
    </g>)}
    {/* rosy cheeks */}
    <P d={blob(-112, -118, 18, 11, 11106)} c="#F29BB8" op={0.75} /><P d={blob(112, -118, 18, 11, 11107)} c="#F29BB8" op={0.75} />
    {/* badge sign + round door */}
    <P d={blob(0, -118, 30, 30, 11108, 0.02)} c="#F2E2B8" sh /><P d={blob(0, -118, 22, 22, 11109, 0.02)} c="#E7C878" /><Star x={0} y={-118} r={11} seed={11110} />
    <P d={cut([[-44, 0], [-44, -44], [-30, -72], [0, -82], [30, -72], [44, -44], [44, 0]], 11111, 0.3)} c="#C98B55" sh />
    {L('M0 -80V0', '#A86C3A', 3)}<circle cx={22} cy={-36} r={4} fill={C.yellow} />
    {/* doorstep */}
    <P d={rr(-60, -4, 120, 12, 5, 11112)} c="#E7DFF8" />
  </g>);
}
/** on a tall (portrait) phone the wide pictures are framed tighter, so the house / the chest stay in view */
export const CROP = { surface: '330 180 640 570', room: '400 200 700 550' };
export function SurfaceArt({ tsuPose = '001-wave', tsuOn = true, tall = false, onTap = null }) {
  const spot = (id, label, x, y, r) => onTap ? (
    <g
      key={id}
      className="tp-spot"
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => onTap(id)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(id); } }}
    >
      <circle cx={x} cy={y} r={r} fill="transparent" />
      <circle cx={x} cy={y} r={14} className="tp-spot-dot" />
    </g>
  ) : null;
  return (<svg viewBox={tall ? CROP.surface : '0 0 1200 750'} className="tp-svg" aria-hidden={!onTap} focusable={onTap ? undefined : 'false'} preserveAspectRatio={tall ? 'xMidYMid meet' : 'xMidYMid slice'}>
    <defs>
      <linearGradient id="tpSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6F5BD0" /><stop offset="55%" stopColor="#B49BEA" /><stop offset="100%" stopColor="#FFC9C2" /></linearGradient>
      <linearGradient id="tpAurA" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#8ED8C6" stopOpacity="0" /><stop offset="35%" stopColor="#8EF2C9" stopOpacity=".5" /><stop offset="70%" stopColor="#9BE3F2" stopOpacity=".42" /><stop offset="100%" stopColor="#9BE3F2" stopOpacity="0" /></linearGradient>
      <linearGradient id="tpAurB" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#F29BC9" stopOpacity="0" /><stop offset="40%" stopColor="#F2B8E0" stopOpacity=".38" /><stop offset="100%" stopColor="#C9B8F0" stopOpacity="0" /></linearGradient>
      <linearGradient id="tpTailS" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={1200} height={750} fill="url(#tpSky)" />
    {/* 🌈 aurora ribbons over Planet Kizuna */}
    <g className="tp-aurora"><path d="M-80 150 Q150 60 380 130 T840 110 T1300 150 L1300 230 Q1050 160 820 210 T380 220 T-80 240 Z" fill="url(#tpAurA)" /></g>
    <g className="tp-aurora2"><path d="M-80 90 Q200 20 460 80 T980 60 T1320 100 L1320 160 Q1050 100 800 140 T360 150 T-80 170 Z" fill="url(#tpAurB)" /></g>
    <g opacity={0.8}>{stars(40, 11201, 1200, 280, 1.6)}</g>
    <g className="tp-shoot" style={{ animationDelay: '2.2s' }} transform="translate(520 90)"><line x1={0} y1={0} x2={110} y2={-36} stroke="url(#tpTailS)" strokeWidth={4.5} strokeLinecap="round" /><circle r={5} fill="#FFFFFF" /></g>
    {/* Earth, far away, and the two moons */}
    <g transform="translate(1010 120)"><circle r={34} fill="#4FA3D1" /><P d={blob(-8, -6, 14, 10, 11202, 0.2)} c="#7DCB7A" /><P d={blob(12, 12, 8, 6, 11203, 0.2)} c="#7DCB7A" /><circle r={34} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
      <text x={0} y={58} fontSize={20} fontWeight={800} textAnchor="middle" fill="#FFFFFF" opacity={0.9}>Earth</text></g>
    <P d={blob(180, 110, 44, 44, 11204)} c="#FFF3C4" /><circle cx={166} cy={98} r={9} fill="#EADBA0" /><circle cx={196} cy={124} r={6} fill="#EADBA0" />
    <P d={blob(300, 70, 18, 18, 11205)} c="#FFD6E8" />
    {/* far crystal mountains */}
    <P d={cut([[-20, 470], [80, 330], [150, 380], [250, 290], [360, 400], [470, 320], [560, 430], [-20, 470]], 11206, 1.4)} c="#A99BEA" />
    <P d={cut([[640, 470], [760, 300], [840, 360], [930, 270], [1050, 380], [1150, 310], [1220, 470]], 11207, 1.4)} c="#9C8BE0" />
    {/* hills */}
    <P d={band(-20, 1220, 470, 22, 3, 760, 11208)} c="#8ED8C6" />
    <P d={band(-20, 1220, 540, 16, 4, 760, 11209, 1.2)} c="#6FCDB2" />
    {/* the path to the door */}
    <P d={cut([[560, 760], [600, 640], [640, 600], [700, 590], [740, 600], [790, 640], [860, 760]], 11210, 1.2)} c="#F3E3B5" />
    <Shroom x={180} y={600} s={1.3} seed={11220} /><Shroom x={1080} y={620} s={1.1} c="#9BE3F2" seed={11225} />
    <Crystal x={330} y={640} s={1.4} seed={11230} /><Crystal x={960} y={600} s={1.1} c="#FFD6F2" seed={11232} /><Crystal x={100} y={700} s={1.2} c="#C8F7D9" seed={11234} />
    {[[420, 690, C.yellow], [470, 720, C.pink2], [880, 700, '#9BE3F2'], [1140, 700, C.yellow], [250, 720, '#C8F7D9']].map(([fx, fy, fc], i) => <GlowFlower key={i} x={fx} y={fy} c={fc} seed={11240 + i} />)}
    {/* warm light spilling from the window eyes */}
    <g className="tp-beam"><path d="M602 438 L540 560 L700 560 Z" fill="#FFE9A8" opacity={0.3} /><path d="M726 438 L664 560 L824 560 Z" fill="#FFE9A8" opacity={0.3} /></g>
    <House x={720} y={600} s={1} />
    {/* ✨ star-flies (little glowing wanderers) and sparks rising from the glow flowers */}
    {[[320, 560, 1], [900, 520, 2], [560, 500, 3], [1060, 660, 4]].map(([fx, fy, k]) => <g key={k} className={'tp-fly tp-fly' + k} transform={`translate(${fx} ${fy})`}><circle r={10} fill="#FFF3C4" opacity={0.25} /><circle r={4} fill="#FFF7D6" /><circle cx={-1.4} cy={-1.4} r={1.5} fill="#FFFFFF" /></g>)}
    {[[425, 680, 0], [885, 690, 1], [255, 710, 2], [1145, 690, 3], [475, 710, 4]].map(([mx, my, i]) => <circle key={i} className="tp-mote" style={{ animationDelay: (i * 1.1) + 's' }} cx={mx} cy={my} r={3.4} fill="#FFF7D6" opacity={0.9} />)}
    {tsuOn && <TsuPic x={480} y={650} h={114} pose={tsuPose} cls="tp-hop" />}
    {/* ✨ interactive planet surface hotspots (active in Explore mode) */}
    {spot('tsu', 'Tap Tsunagi', 480, 595, 66)}
    {spot('door', 'Tap the house door to go inside', 720, 560, 62)}
    {spot('crystal', 'Tap the glowing crystals', 955, 575, 58)}
    {spot('flower', 'Tap the star flowers', 445, 695, 54)}
    {!tall && spot('earth', 'Tap Earth in the sky', 1010, 120, 54)}
  </svg>);
}

/* ---------- 3. Tsunagi's room and the treasure chest ---------- */
export function Chest({ open }) {
  return (<g>
    <ellipse cx={0} cy={6} rx={150} ry={16} fill="#3a2410" opacity={0.18} />
    {/* light from inside */}
    <g className={'tp-rays' + (open ? ' on' : '')}>{[-60, -35, -12, 12, 35, 60].map((a, i) => <path key={i} d={`M0 -120L${Math.sin((a * Math.PI) / 180) * 420} ${-120 - Math.cos((a * Math.PI) / 180) * 420}L${Math.sin(((a + 9) * Math.PI) / 180) * 420} ${-120 - Math.cos(((a + 9) * Math.PI) / 180) * 420}Z`} fill="#FFE89A" opacity={0.42} />)}</g>
    {/* the inside (shows when open) */}
    <P d={rr(-122, -136, 244, 30, 8, 11301, 0.4)} c="#5E3A20" />
    <P d={rr(-130, -120, 260, 122, 14, 11302)} c="#A86C3A" sh />
    {[-80, 80].map((bx, i) => <P key={i} d={rr(bx - 12, -120, 24, 122, 3, 11303 + i)} c="#F6C84C" />)}
    <P d={rr(-130, -78, 260, 10, 3, 11305)} c="#8A5428" />
    {/* lock */}
    <P d={rr(-20, -104, 40, 34, 6, 11306)} c="#F6C84C" sh /><Star x={0} y={-88} r={9} seed={11307} />
    {/* lid: hinged at the back, swings up and back when open */}
    <g className={'tp-lid' + (open ? ' open' : '')}>
      <P d={cut([[-136, -118], [-130, -168], [-90, -196], [0, -206], [90, -196], [130, -168], [136, -118]], 11308, 0.5)} c="#B97A42" sh />
      {[-80, 80].map((bx, i) => <P key={i} d={cut([[bx - 12, -118], [bx - 12, -192], [bx + 12, -194], [bx + 12, -118]], 11309 + i, 0.3)} c="#F6C84C" />)}
      <P d={rr(-18, -132, 36, 16, 4, 11311)} c="#F6C84C" />
    </g>
    {open && <g className="pc-twinkle">{[[-90, -230], [70, -260], [140, -200], [-150, -180], [10, -290]].map(([sx, sy], i) => <Star key={i} x={sx} y={sy} r={9 + (i % 3) * 3} seed={11320 + i} />)}</g>}
  </g>);
}
export function RoomArt({ open, tsuPose = '085-pointing', tall = false }) {
  return (<svg viewBox={tall ? CROP.room : '0 0 1200 750'} className="tp-svg" aria-hidden="true" focusable="false" preserveAspectRatio={tall ? 'xMidYMid meet' : 'xMidYMid slice'}>
    {/* round walls */}
    <rect x={0} y={0} width={1200} height={750} fill="#E3D6FA" />
    {Array.from({ length: 40 }, (_, i) => <g key={i} opacity={0.5}><Star x={(i * 157) % 1200} y={30 + ((i * 97) % 440)} r={4 + (i % 3)} seed={11400 + i} /></g>)}
    <path d="M0 0Q600 90 1200 0V30Q600 120 0 30Z" fill="#C9B8F0" />
    {/* floor */}
    <P d={band(-20, 1220, 500, 14, 2, 760, 11450)} c="#B9A4EA" />
    <P d={blob(640, 640, 420, 80, 11451, 0.03, 24)} c="#F7C9C4" />
    <P d={blob(640, 640, 340, 58, 11452, 0.03, 24)} c="#F9DCD8" />
    {/* porthole window: space, Earth, the moons */}
    <P d={blob(250, 240, 150, 150, 11453, 0.01, 24)} c="#8A7FB8" sh />
    <circle cx={250} cy={240} r={124} fill="#1E1A4A" />
    <g clipPath="url(#tpWin)">{stars(40, 11454, 1200, 750, 2).map((s, i) => <g key={i} transform="translate(126 116) scale(0.21)">{s}</g>)}
      <circle cx={300} cy={280} r={40} fill="#4FA3D1" /><P d={blob(290, 270, 16, 12, 11455, 0.2)} c="#7DCB7A" />
      <P d={blob(190, 190, 22, 22, 11456)} c="#FFF3C4" />
    </g>
    <clipPath id="tpWin"><circle cx={250} cy={240} r={124} /></clipPath>
    {L('M126 240h248M250 116v248', '#C9C2EA', 5)}
    <circle cx={250} cy={240} r={124} fill="none" stroke="#C9C2EA" strokeWidth={6} />
    {/* star lamp */}
    {L('M640 30v90', '#8A7FB8', 3)}
    {/* the star lamp pours a soft cone of light, with dust motes floating up through it */}
    <g className="tp-lampglow"><path d="M640 150 L480 620 L800 620 Z" fill="#FFF3C4" opacity={0.22} /></g>
    {[[585, 560, 0], [665, 600, 1], [625, 580, 2], [700, 540, 3]].map(([mx, my, i]) => <circle key={i} className="tp-mote" style={{ animationDelay: (i * 1.4) + 's' }} cx={mx} cy={my} r={3} fill="#FFF7D6" opacity={0.8} />)}
    <g className="pc-bob"><Star x={640} y={140} r={34} seed={11460} /></g>
    {/* poster: Mount Tsukuba, "I ♥ EARTH" */}
    <g transform="rotate(4 980 190)"><P d={rr(900, 110, 170, 150, 6, 11461)} c="#FBF6EC" sh />
      <P d={cut([[915, 230], [960, 170], [978, 156], [992, 176], [1008, 160], [1024, 180], [1055, 230]], 11462, 0.6)} c={C.tsukuba} />
      <text x={985} y={146} fontSize={22} fontWeight={800} textAnchor="middle" fill={C.red2}>I ♥ EARTH</text></g>
    {/* shelf with crystals and a small rocket */}
    <P d={rr(470, 300, 300, 18, 4, 11463)} c={C.wood} sh />
    <g transform="translate(510 300)"><P d={cut([[-10, 0], [-14, -34], [-4, -56], [4, -34], [0, 0]], 11464, 0.3)} c="#B9F0FF" sh /></g>
    <g transform="translate(590 300)"><P d={rr(-14, -60, 28, 60, 12, 11465)} c="#FFFFFF" sh /><P d={blob(0, -38, 8, 8, 11466)} c={C.sky2} /><P d={cut([[-14, -14], [-24, 0], [-14, 0]], 11467, 0.2)} c={C.red} /><P d={cut([[14, -14], [24, 0], [14, 0]], 11468, 0.2)} c={C.red} /></g>
    <g transform="translate(680 300)"><P d={rr(-30, -30, 60, 30, 4, 11469)} c={C.green} sh /><P d={blob(0, -44, 24, 18, 11470)} c="#7DB868" /></g>
    {/* cloud bed */}
    <g transform="translate(160 560)"><P d={rr(-140, -10, 280, 70, 20, 11471)} c="#A884D8" sh />
      {[[-110, -24, 50], [-50, -40, 64], [20, -36, 58], [90, -22, 50]].map(([bx, by, br], i) => <P key={i} d={blob(bx, by, br, br * 0.62, 11472 + i)} c="#FFFFFF" />)}
      <P d={rr(-120, -6, 220, 50, 16, 11476)} c={TSU_BLUE3} />
      {[-90, -40, 10, 60].map((sx, i) => <Star key={i} x={sx} y={18} r={7} seed={11477 + i} />)}</g>
    {/* the treasure chest */}
    <g transform="translate(830 640)"><Chest open={open} /></g>
    <TsuPic x={575} y={660} h={128} pose={tsuPose} cls="tp-hop" />
  </svg>);
}
