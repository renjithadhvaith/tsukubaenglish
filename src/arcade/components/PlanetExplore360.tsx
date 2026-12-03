/* 🌍 360° Rotatable Planet Kizuna Explore Mode (Dec 2026).
   Drag/swipe left or right (or use ‹ › / ← →) to spin a full 360° around Planet Kizuna.
   Automatically uses a Colab-generated 360° panorama (/tsunagi/kizuna/planet-360.webp) if present,
   with a rich seamless 360° paper-cut SVG world as the built-in default. */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { P, rr, blob, cut, band, C, Star, Alien } from '../games/paperart';
import { House } from './planetArt';
import { TsuPic } from './comicArt';
import { speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { playCritter } from '../lib/critters';

const PANO_URL = '/tsunagi/kizuna/planet-360.webp';
const PANO_W = 2400;
const PANO_H = 750;

export type ExploreSpot = {
  id: string;
  deg: number;
  x: number;
  y: number;
  r: number;
  icon: string;
  label: string;
  en: string;
  ja: string;
  pose?: string;
  sound?: 'coin' | 'win' | 'rocket' | 'boing';
};

export const EXPLORE_SPOTS: ExploreSpot[] = [
  { id: 'tsu', deg: 18, x: 120, y: 585, r: 74, icon: '👋', label: 'Tap Tsunagi', en: 'Hi! Welcome to Planet Kizuna!', ja: 'やあ！きずな星へようこそ！', pose: '001-wave', sound: 'coin' },
  { id: 'door', deg: 48, x: 320, y: 555, r: 66, icon: '🏠', label: 'Tap the house door to go inside', en: 'Let’s go inside my house!', ja: 'おうちの中に入ろう！', pose: '112-cheer-jump', sound: 'win' },
  { id: 'crystal', deg: 93, x: 620, y: 595, r: 62, icon: '💎', label: 'Tap the glowing crystals', en: 'Look at the glowing crystals!', ja: '光るクリスタルを見て！', pose: '043-star', sound: 'coin' },
  { id: 'flower', deg: 135, x: 900, y: 665, r: 58, icon: '🌸', label: 'Tap the star flowers', en: 'These star flowers shine at night!', ja: '星の花は夜に光るんだよ！', pose: '006-happy-cheeks', sound: 'coin' },
  { id: 'rocket', deg: 177, x: 1180, y: 525, r: 76, icon: '🚀', label: 'Tap the Kizuna rocket', en: 'Ready for blastoff? Three, two, one!', ja: '出発の準備はいい？3、2、1！', pose: '107-cheer-excited', sound: 'rocket' },
  { id: 'shroom', deg: 222, x: 1480, y: 580, r: 64, icon: '🍄', label: 'Tap the giant mushrooms', en: 'Bounce! These mushrooms are huge!', ja: 'ポン！大きな光るキノコだよ！', pose: '112-cheer-jump', sound: 'boing' },
  { id: 'friends', deg: 261, x: 1740, y: 600, r: 72, icon: '👽', label: 'Tap Zib and Pip', en: 'Hello! We are Zib and Pip. Nice to meet you!', ja: 'こんにちは！ジブとピップだよ。よろしくね！', pose: '001-wave', sound: 'coin' },
  { id: 'scope', deg: 303, x: 2020, y: 560, r: 64, icon: '🔭', label: 'Tap the sky telescope', en: 'Look through the telescope! I see Tsukuba!', ja: '望遠鏡を見て！つくばが見えるよ！', pose: '085-pointing', sound: 'coin' },
  { id: 'earth', deg: 342, x: 2280, y: 155, r: 62, icon: '🌍', label: 'Tap Earth in the sky', en: 'Look! That’s Earth, far away!', ja: '見て！遠くに地球が見えるよ！', pose: '085-pointing', sound: 'coin' },
];

function wrapDeg(d: number): number {
  return ((d % 360) + 360) % 360;
}

function panoStars(n: number, seed: number) {
  let s = seed;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: n }, (_, i) => (
    <circle
      key={i}
      cx={r() * PANO_W}
      cy={r() * 320}
      r={0.9 + r() * 2}
      fill="#FFFFFF"
      opacity={0.45 + r() * 0.55}
      className={i % 5 === 0 ? 'pc-twinkle' : i % 7 === 0 ? 'pc-twinkle2' : undefined}
    />
  ));
}

function PanoCrystal({ x, y, s = 1, c = '#B9F0FF', seed }: { x: number; y: number; s?: number; c?: string; seed: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <P d={cut([[-12, 0], [-16, -38], [-4, -64], [6, -36], [0, 0]], seed, 0.4)} c={c} sh />
      <P d={cut([[3, 0], [8, -26], [18, -44], [20, -16], [12, 0]], seed + 1, 0.4)} c={c} sh />
      <path d="M-8 -38l4 -16" stroke="#FFFFFF" strokeWidth={2.2} opacity={0.75} strokeLinecap="round" />
    </g>
  );
}

function PanoRocket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={12} rx={72} ry={14} fill="#3a2410" opacity={0.2} />
      <P d={rr(-58, -4, 116, 16, 6, 12101)} c="#D8D2E8" sh />
      {/* fins */}
      <P d={cut([[-34, -20], [-62, 6], [-28, 4]], 12102, 0.3)} c="#FF6B6B" sh />
      <P d={cut([[34, -20], [62, 6], [28, 4]], 12103, 0.3)} c="#FF6B6B" sh />
      {/* body */}
      <P d={cut([[-34, -4], [-38, -96], [-22, -158], [0, -196], [22, -158], [38, -96], [34, -4]], 12104, 0.5)} c="#FFFDF6" sh />
      {/* nose cone */}
      <P d={cut([[-24, -148], [0, -196], [24, -148]], 12105, 0.3)} c="#FF6B6B" />
      {/* porthole */}
      <circle cx={0} cy={-98} r={22} fill="#2748D6" stroke="#F6C84C" strokeWidth={5} />
      <circle cx={-6} cy={-105} r={6} fill="#FFFFFF" opacity={0.7} />
      {/* warm engine glow */}
      <ellipse cx={0} cy={6} rx={18} ry={8} fill="#FFE89A" className="tp-glowpulse" />
    </g>
  );
}

function PanoTelescope({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={8} rx={48} ry={10} fill="#3a2410" opacity={0.18} />
      {/* tripod */}
      <path d="M0 -56 L-34 6 M0 -56 L0 8 M0 -56 L34 6" stroke="#6D5446" strokeWidth={7} strokeLinecap="round" />
      {/* tube */}
      <g transform="translate(0 -66) rotate(-28)">
        <P d={rr(-48, -14, 108, 28, 12, 12201)} c="#F6C84C" sh />
        <P d={rr(46, -18, 22, 36, 6, 12202)} c="#4F7BFF" sh />
        <circle cx={64} cy={0} r={10} fill="#CFE8FF" />
      </g>
    </g>
  );
}

function PanoStrip({
  copyIdx,
  tsuPose,
  found,
  hasPhotoPano,
  onSpot,
}: {
  copyIdx: number;
  tsuPose: string;
  found: Set<string>;
  hasPhotoPano: boolean;
  onSpot: (sp: ExploreSpot) => void;
}) {
  return (
    <svg
      viewBox={`0 0 ${PANO_W} ${PANO_H}`}
      className="tp-pano-svg"
      preserveAspectRatio="none"
      aria-hidden={copyIdx > 0}
    >
      {!hasPhotoPano && (
        <>
          <defs>
            <linearGradient id={`tpSky360-${copyIdx}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2B8C" />
              <stop offset="48%" stopColor="#8F78DF" />
              <stop offset="80%" stopColor="#F4B7C2" />
              <stop offset="100%" stopColor="#6FCDB2" />
            </linearGradient>
            <linearGradient id={`tpAur360-${copyIdx}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8EF2C9" stopOpacity="0.1" />
              <stop offset="25%" stopColor="#8EF2C9" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#F2B8E0" stopOpacity="0.42" />
              <stop offset="75%" stopColor="#9BE3F2" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#8EF2C9" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={PANO_W} height={PANO_H} fill={`url(#tpSky360-${copyIdx})`} />
          {/* Seamless 360 aurora wave (same Y at x=0 and x=2400) */}
          <path
            d="M0 150 Q300 70 600 140 T1200 130 T1800 145 T2400 150 L2400 225 Q2100 185 1800 220 T1200 210 T600 215 T0 225 Z"
            fill={`url(#tpAur360-${copyIdx})`}
          />
          <g opacity={0.85}>{panoStars(75, 13001 + copyIdx)}</g>
          {/* Twin moons */}
          <P d={blob(520, 120, 40, 40, 13020)} c="#FFF3C4" />
          <P d={blob(1620, 100, 22, 22, 13021)} c="#FFD6E8" />
          {/* Seamless mountain ridge */}
          <path
            d="M0 470 L180 330 L340 410 L540 295 L740 420 L940 310 L1140 435 L1360 300 L1580 415 L1780 315 L1980 425 L2180 325 L2400 470 L2400 750 L0 750 Z"
            fill="#9C8BE0"
          />
          {/* Seamless hills */}
          <P d={band(0, PANO_W, 480, 18, 6, 760, 13030)} c="#8ED8C6" />
          <P d={band(0, PANO_W, 545, 14, 8, 760, 13031, 1.2)} c="#6FCDB2" />
          {/* Path to Tsunagi's house */}
          <P d={cut([[220, 760], [260, 640], [300, 595], [350, 595], [395, 640], [445, 760]], 13040, 1.2)} c="#F3E3B5" />
        </>
      )}

      {/* Interactive landmarks placed around the 360° horizon */}
      <House x={320} y={605} s={0.92} />
      <TsuPic x={120} y={655} h={136} pose={tsuPose} cls="tp-hop" />

      {/* Crystal Grove (~93°) */}
      <PanoCrystal x={590} y={645} s={1.45} c="#B9F0FF" seed={13101} />
      <PanoCrystal x={655} y={635} s={1.15} c="#FFD6F2" seed={13103} />
      <PanoCrystal x={545} y={670} s={0.95} c="#C8F7D9" seed={13105} />

      {/* Star-Flower Meadow (~135°) */}
      {[[840, 685, C.yellow], [895, 705, C.pink2], [950, 680, '#9BE3F2'], [1000, 700, '#C8F7D9']].map(([fx, fy, fc], i) => (
        <g key={i} transform={`translate(${fx} ${fy})`}>
          <path d="M0 0v-26" stroke="#3FA88B" strokeWidth={3} strokeLinecap="round" />
          <g className="pc-twinkle2">
            <P d={blob(0, -32, 10, 10, 13120 + i)} c={fc as string} />
            <circle cx={0} cy={-32} r={4} fill="#FFFFFF" opacity={0.85} />
          </g>
        </g>
      ))}

      {/* Rocket Pad (~177°) */}
      <PanoRocket x={1180} y={635} />

      {/* Giant Mushrooms (~222°) */}
      <g transform="translate(1450 650) scale(1.25)">
        <P d={rr(-8, -68, 16, 70, 6, 13140)} c="#F4E4C9" sh />
        <P d={blob(0, -76, 52, 28, 13141, 0.06)} c="#F29BC9" sh />
        <circle cx={-18} cy={-80} r={6} fill="#FFFFFF" opacity={0.85} />
        <circle cx={14} cy={-74} r={5} fill="#FFFFFF" opacity={0.85} />
      </g>
      <g transform="translate(1535 660) scale(0.95)">
        <P d={rr(-8, -62, 16, 64, 6, 13142)} c="#F4E4C9" sh />
        <P d={blob(0, -68, 46, 25, 13143, 0.06)} c="#9BE3F2" sh />
      </g>

      {/* Zib & Pip's Camp (~261°) */}
      <g transform="translate(1740 650)">
        <ellipse cx={0} cy={6} rx={78} ry={14} fill="#3a2410" opacity={0.16} />
        <Alien x={-34} y={0} h={118} kind="zib" armL={-24} armR={18} mouth="smile" seed={13150} />
        <Alien x={38} y={4} h={108} kind="pip" armL={18} armR={-24} mouth="smile" seed={13151} />
      </g>

      {/* Sky Observatory Telescope (~303°) */}
      <PanoTelescope x={2020} y={635} />

      {/* Earth in the Sky (~342°) */}
      <g transform="translate(2280 155)">
        <circle r={42} fill="#4FA3D1" />
        <P d={blob(-10, -8, 16, 12, 13160, 0.2)} c="#7DCB7A" />
        <P d={blob(14, 14, 10, 8, 13161, 0.2)} c="#7DCB7A" />
        <circle r={42} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.6} />
        <text x={0} y={66} fontSize={22} fontWeight={800} textAnchor="middle" fill="#FFFFFF" opacity={0.95}>
          Earth
        </text>
      </g>

      {/* Clickable glowing hotspots */}
      {EXPLORE_SPOTS.map((sp) => {
        const seen = found.has(sp.id);
        return (
          <g
            key={sp.id}
            className={'tp-spot' + (seen ? ' is-seen' : '')}
            role={copyIdx === 0 ? 'button' : undefined}
            tabIndex={copyIdx === 0 ? 0 : -1}
            aria-label={sp.label}
            onClick={(e) => {
              e.stopPropagation();
              onSpot(sp);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSpot(sp);
              }
            }}
          >
            <circle cx={sp.x} cy={sp.y} r={sp.r} fill="transparent" />
            <circle cx={sp.x} cy={sp.y} r={16} className="tp-spot-dot" />
            {seen && <Star x={sp.x + 18} y={sp.y - 18} r={9} seed={13200} />}
          </g>
        );
      })}
    </svg>
  );
}

export default function PlanetExplore360({
  onEnterHouse,
}: {
  onEnterHouse: () => void;
}) {
  const [yaw, setYaw] = useState(20); // starts facing Tsunagi + House
  const [active, setActive] = useState<ExploreSpot | null>(null);
  const [found, setFound] = useState<Set<string>>(() => new Set());
  const [hasPhotoPano, setHasPhotoPano] = useState(false);

  const dragging = useRef(false);
  const moved = useRef(false);
  const lastX = useRef(0);
  const vel = useRef(0);
  const raf = useRef(0);

  // Detect optional Colab-generated 360° equirectangular panorama (/tsunagi/kizuna/planet-360.webp)
  useEffect(() => {
    let live = true;
    const im = new Image();
    im.onload = () => { if (live) setHasPhotoPano(true); };
    im.onerror = () => { if (live) setHasPhotoPano(false); };
    im.src = PANO_URL;
    return () => { live = false; };
  }, []);

  // Gentle inertia decay after pointer release
  useEffect(() => {
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  const coast = useCallback(() => {
    if (Math.abs(vel.current) < 0.08) {
      vel.current = 0;
      raf.current = 0;
      return;
    }
    setYaw((y) => wrapDeg(y + vel.current));
    vel.current *= 0.92;
    raf.current = requestAnimationFrame(coast);
  }, []);

  // Keyboard arrow rotation while exploring
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setYaw((y) => wrapDeg(y + 24));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setYaw((y) => wrapDeg(y - 24));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement)?.closest?.('button, .tp-spot')) return;
    dragging.current = true;
    moved.current = false;
    lastX.current = e.clientX;
    vel.current = 0;
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = 0; }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    if (Math.abs(dx) > 3) moved.current = true;
    const deltaDeg = -dx * 0.22;
    vel.current = deltaDeg;
    setYaw((y) => wrapDeg(y + deltaDeg));
  };

  const onUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (Math.abs(vel.current) > 0.2) {
      raf.current = requestAnimationFrame(coast);
    }
  };

  const handleSpot = useCallback(
    (sp: ExploreSpot) => {
      if (moved.current) return;
      stopSpeech();
      setActive(sp);
      setFound((prev) => {
        const next = new Set(prev);
        next.add(sp.id);
        return next;
      });
      if (sp.sound === 'rocket') {
        void playCritter('rocket').then((ok) => { if (!ok) sfx.whoosh(); });
      } else if (sp.sound === 'boing') {
        sfx.boing();
      } else if (sp.sound === 'win') {
        sfx.win();
      } else {
        sfx.coin();
      }
      speakLine(sp.en, 0.9);
      if (sp.id === 'door') {
        window.setTimeout(() => onEnterHouse(), 850);
      }
    },
    [onEnterHouse],
  );

  // Convert yaw (0..360) to horizontal percentage offset across one full panorama tile
  const shiftPct = -(yaw / 360) * 50; // track holds 2 identical 360° tiles (total width = 200% of one 360° loop)
  const headingDeg = Math.round(yaw);

  return (
    <div
      className="tp-360"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="region"
      aria-label="360 degree Planet Kizuna surface"
    >
      {/* Seamless 2-tile cylindrical panorama track */}
      <div
        className="tp-360-track"
        style={{
          transform: `translate3d(${shiftPct}%, 0, 0)`,
          backgroundImage: hasPhotoPano ? `url("${PANO_URL}")` : undefined,
        }}
      >
        <div className="tp-360-tile">
          <PanoStrip copyIdx={0} tsuPose={active?.pose || '001-wave'} found={found} hasPhotoPano={hasPhotoPano} onSpot={handleSpot} />
        </div>
        <div className="tp-360-tile">
          <PanoStrip copyIdx={1} tsuPose={active?.pose || '001-wave'} found={found} hasPhotoPano={hasPhotoPano} onSpot={handleSpot} />
        </div>
      </div>

      {/* Compass + discovery counter HUD */}
      <div className="tp-360-hud" aria-live="polite">
        <span className="tp-360-pill">🧭 {headingDeg}°</span>
        <span className="tp-360-pill">⭐ {found.size} / {EXPLORE_SPOTS.length} found</span>
      </div>

      {/* Left / Right 360° turn buttons */}
      <button
        type="button"
        className="tp-360-turn tp-360-l"
        onClick={() => setYaw((y) => wrapDeg(y - 40))}
        aria-label="Turn left 360"
      >
        ‹
      </button>
      <button
        type="button"
        className="tp-360-turn tp-360-r"
        onClick={() => setYaw((y) => wrapDeg(y + 40))}
        aria-label="Turn right 360"
      >
        ›
      </button>

      {/* Bilingual caption bar */}
      <div className="tp-cap" role="status" aria-live="polite" key={active ? active.id : 'intro'}>
        <b>
          {active ? `${active.icon} ${active.en}` : '🌍 Drag left or right to look 360° around Planet Kizuna!'}
        </b>
        <span lang="ja">
          {active ? active.ja : '左右にドラッグしてきずな星を360°見てみよう！光る点をタップ！'}
        </span>
      </div>
    </div>
  );
}
