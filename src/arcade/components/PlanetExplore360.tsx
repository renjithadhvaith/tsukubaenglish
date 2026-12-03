/* 🌍 360° Rotatable Planet Kizuna Explore Mode (Dec 2026).
   Drag/swipe left or right (or use ‹ › / ← →) to spin a full 360° around Planet Kizuna.
   Mathematically seamless 360° hills/sky (zero wedge), aspect-locked panorama (no stretching),
   clean clickable objects (no blobs over faces), and 9 collectible stars! */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { P, rr, blob, cut, C, Star, Alien } from '../games/paperart';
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
  badgeX: number;
  badgeY: number;
  icon: string;
  name: string;
  label: string;
  en: string;
  ja: string;
  pose?: string;
  sound?: 'coin' | 'win' | 'rocket' | 'boing';
};

export const EXPLORE_SPOTS: ExploreSpot[] = [
  { id: 'tsu', deg: 18, x: 160, y: 585, r: 85, badgeX: 160, badgeY: 488, icon: '👋', name: 'Tsunagi', label: 'Tap Tsunagi', en: 'Hi! Welcome to Planet Kizuna!', ja: 'やあ！きずな星へようこそ！', pose: '001-wave', sound: 'coin' },
  { id: 'door', deg: 48, x: 390, y: 545, r: 95, badgeX: 390, badgeY: 430, icon: '🏠', name: 'Go Inside', label: 'Tap the house door to go inside', en: 'Let’s go inside my house!', ja: 'おうちの中に入ろう！', pose: '112-cheer-jump', sound: 'win' },
  { id: 'crystal', deg: 96, x: 675, y: 600, r: 80, badgeX: 675, badgeY: 505, icon: '💎', name: 'Crystals', label: 'Tap the glowing crystals', en: 'Look at the glowing crystals!', ja: '光るクリスタルを見て！', pose: '043-star', sound: 'coin' },
  { id: 'flower', deg: 138, x: 930, y: 665, r: 78, badgeX: 930, badgeY: 585, icon: '🌸', name: 'Flowers', label: 'Tap the star flowers', en: 'These star flowers shine at night!', ja: '星の花は夜に光るんだよ！', pose: '006-happy-cheeks', sound: 'coin' },
  { id: 'rocket', deg: 180, x: 1200, y: 535, r: 95, badgeX: 1200, badgeY: 410, icon: '🚀', name: 'Rocket', label: 'Tap the Kizuna rocket', en: 'Ready for blastoff? Three, two, one!', ja: '出発の準備はいい？3、2、1！', pose: '107-cheer-excited', sound: 'rocket' },
  { id: 'shroom', deg: 222, x: 1495, y: 590, r: 85, badgeX: 1495, badgeY: 495, icon: '🍄', name: 'Mushrooms', label: 'Tap the giant mushrooms', en: 'Bounce! These mushrooms are huge!', ja: 'ポン！大きな光るキノコだよ！', pose: '112-cheer-jump', sound: 'boing' },
  { id: 'friends', deg: 261, x: 1755, y: 600, r: 90, badgeX: 1755, badgeY: 495, icon: '👽', name: 'Zib & Pip', label: 'Tap Zib and Pip', en: 'Hello! We are Zib and Pip. Nice to meet you!', ja: 'こんにちは！ジブとピップだよ。よろしくね！', pose: '001-wave', sound: 'coin' },
  { id: 'scope', deg: 303, x: 2025, y: 575, r: 80, badgeX: 2025, badgeY: 480, icon: '🔭', name: 'Telescope', label: 'Tap the sky telescope', en: 'Look through the telescope! I see Tsukuba!', ja: '望遠鏡を見て！つくばが見えるよ！', pose: '085-pointing', sound: 'coin' },
  { id: 'earth', deg: 342, x: 2265, y: 165, r: 72, badgeX: 2265, badgeY: 96, icon: '🌍', name: 'Earth', label: 'Tap Earth in the sky', en: 'Look! That’s Earth, far away!', ja: '見て！遠くに地球が見えるよ！', pose: '085-pointing', sound: 'coin' },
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
      cy={r() * 310}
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
      <P d={cut([[-34, -20], [-62, 6], [-28, 4]], 12102, 0.3)} c="#FF6B6B" sh />
      <P d={cut([[34, -20], [62, 6], [28, 4]], 12103, 0.3)} c="#FF6B6B" sh />
      <P d={cut([[-34, -4], [-38, -96], [-22, -158], [0, -196], [22, -158], [38, -96], [34, -4]], 12104, 0.5)} c="#FFFDF6" sh />
      <P d={cut([[-24, -148], [0, -196], [24, -148]], 12105, 0.3)} c="#FF6B6B" />
      <circle cx={0} cy={-98} r={22} fill="#2748D6" stroke="#F6C84C" strokeWidth={5} />
      <circle cx={-6} cy={-105} r={6} fill="#FFFFFF" opacity={0.7} />
      <ellipse cx={0} cy={6} rx={18} ry={8} fill="#FFE89A" className="tp-glowpulse" />
    </g>
  );
}

function PanoTelescope({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={8} rx={48} ry={10} fill="#3a2410" opacity={0.18} />
      <path d="M0 -56 L-34 6 M0 -56 L0 8 M0 -56 L34 6" stroke="#6D5446" strokeWidth={7} strokeLinecap="round" />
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
      preserveAspectRatio="xMidYMid slice"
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
              <stop offset="0%" stopColor="#8EF2C9" stopOpacity="0.16" />
              <stop offset="25%" stopColor="#8EF2C9" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#F2B8E0" stopOpacity="0.42" />
              <stop offset="75%" stopColor="#9BE3F2" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#8EF2C9" stopOpacity="0.16" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={PANO_W} height={PANO_H} fill={`url(#tpSky360-${copyIdx})`} />
          {/* Mathematically periodic 360° aurora wave (identical Y & slope at x=0 and x=2400) */}
          <path
            d="M0 150 C300 95 500 205 800 150 C1100 95 1300 205 1600 150 C1900 95 2100 205 2400 150 L2400 225 C2100 275 1900 175 1600 225 C1300 275 1100 175 800 225 C500 275 300 175 0 225 Z"
            fill={`url(#tpAur360-${copyIdx})`}
          />
          <g opacity={0.85}>{panoStars(75, 13001)}</g>
          {/* Twin moons */}
          <P d={blob(580, 120, 38, 38, 13020)} c="#FFF3C4" />
          <P d={blob(1620, 100, 22, 22, 13021)} c="#FFD6E8" />
          {/* Seamless 360° crystal mountain ridge (exact y=470 at x=0 and x=2400) */}
          <path
            d="M0 470 L180 345 L340 415 L540 305 L740 420 L940 315 L1140 430 L1360 305 L1580 415 L1780 320 L1980 425 L2180 335 L2400 470 L2400 750 L0 750 Z"
            fill="#9C8BE0"
          />
          {/* Mathematically seamless 360° back & front rolling hills (exact same Y at x=0 and x=2400 — ZERO wedge!) */}
          <path
            d="M0 485 C300 455 500 515 800 485 C1100 455 1300 515 1600 485 C1900 455 2100 515 2400 485 L2400 750 L0 750 Z"
            fill="#8ED8C6"
          />
          <path
            d="M0 555 C300 530 500 580 800 555 C1100 530 1300 580 1600 555 C1900 530 2100 580 2400 555 L2400 750 L0 750 Z"
            fill="#6FCDB2"
          />
          {/* Path to Tsunagi's house */}
          <P d={cut([[290, 760], [330, 640], [365, 595], [415, 595], [455, 640], [505, 760]], 13040, 1.2)} c="#F3E3B5" />
        </>
      )}

      {/* Interactive landmarks placed cleanly around the 360° horizon */}
      <House x={390} y={605} s={0.92} />
      <TsuPic x={160} y={655} h={136} pose={tsuPose} cls="tp-hop" />

      {/* Crystal Grove (~96°) */}
      <PanoCrystal x={655} y={645} s={1.45} c="#B9F0FF" seed={13101} />
      <PanoCrystal x={720} y={635} s={1.15} c="#FFD6F2" seed={13103} />
      <PanoCrystal x={610} y={670} s={0.95} c="#C8F7D9" seed={13105} />

      {/* Star-Flower Meadow (~138°) */}
      {[[865, 685, C.yellow], [920, 705, C.pink2], [975, 680, '#9BE3F2'], [1025, 700, '#C8F7D9']].map(([fx, fy, fc], i) => (
        <g key={i} transform={`translate(${fx} ${fy})`}>
          <path d="M0 0v-26" stroke="#3FA88B" strokeWidth={3} strokeLinecap="round" />
          <g className="pc-twinkle2">
            <P d={blob(0, -32, 10, 10, 13120 + i)} c={fc as string} />
            <circle cx={0} cy={-32} r={4} fill="#FFFFFF" opacity={0.85} />
          </g>
        </g>
      ))}

      {/* Rocket Pad (~180°) */}
      <PanoRocket x={1200} y={635} />

      {/* Giant Mushrooms (~222°) */}
      <g transform="translate(1465 650) scale(1.25)">
        <P d={rr(-8, -68, 16, 70, 6, 13140)} c="#F4E4C9" sh />
        <P d={blob(0, -76, 52, 28, 13141, 0.06)} c="#F29BC9" sh />
        <circle cx={-18} cy={-80} r={6} fill="#FFFFFF" opacity={0.85} />
        <circle cx={14} cy={-74} r={5} fill="#FFFFFF" opacity={0.85} />
      </g>
      <g transform="translate(1550 660) scale(0.95)">
        <P d={rr(-8, -62, 16, 64, 6, 13142)} c="#F4E4C9" sh />
        <P d={blob(0, -68, 46, 25, 13143, 0.06)} c="#9BE3F2" sh />
      </g>

      {/* Zib & Pip's Camp (~261°) */}
      <g transform="translate(1755 650)">
        <ellipse cx={0} cy={6} rx={78} ry={14} fill="#3a2410" opacity={0.16} />
        <Alien x={-34} y={0} h={118} kind="zib" armL={-24} armR={18} mouth="smile" seed={13150} />
        <Alien x={38} y={4} h={108} kind="pip" armL={18} armR={-24} mouth="smile" seed={13151} />
      </g>

      {/* Sky Observatory Telescope (~303°) */}
      <PanoTelescope x={2025} y={635} />

      {/* Earth in the Sky (~342°) */}
      <g transform="translate(2265 165)">
        <circle r={42} fill="#4FA3D1" />
        <P d={blob(-10, -8, 16, 12, 13160, 0.2)} c="#7DCB7A" />
        <P d={blob(14, 14, 10, 8, 13161, 0.2)} c="#7DCB7A" />
        <circle r={42} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.6} />
        <text x={0} y={66} fontSize={22} fontWeight={800} textAnchor="middle" fill="#FFFFFF" opacity={0.95}>
          Earth
        </text>
      </g>

      {/* Clean clickable hit areas + small floating badge ABOVE each landmark (never covering faces!) */}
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
            {/* Generous invisible hit circle over the actual object */}
            <circle cx={sp.x} cy={sp.y} r={sp.r} fill="transparent" />
            {/* Small tasteful star/pill tag floating ABOVE the object so you immediately know it's tappable */}
            <g transform={`translate(${sp.badgeX} ${sp.badgeY})`} className="tp-spot-tag">
              <rect x={-52} y={-16} width={104} height={32} rx={16} fill={seen ? '#DCFCE7' : 'rgba(255,253,246,0.92)'} stroke={seen ? '#16A34A' : '#4F46E5'} strokeWidth={2.5} />
              <text x={0} y={6} textAnchor="middle" fontSize={14} fontWeight={800} fill="#16203F">
                {seen ? '⭐ ' : '✨ '}{sp.name}
              </text>
            </g>
            {seen && <Star x={sp.badgeX + 46} y={sp.badgeY - 14} r={8} seed={13200} />}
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
  const justDragged = useRef(false);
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

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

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
    justDragged.current = false;
    lastX.current = e.clientX;
    vel.current = 0;
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = 0; }
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    if (Math.abs(dx) > 4) justDragged.current = true;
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
    // Always clear justDragged right after pointer release so tapping objects NEVER gets stuck!
    window.setTimeout(() => { justDragged.current = false; }, 50);
  };

  const handleSpot = useCallback(
    (sp: ExploreSpot) => {
      if (justDragged.current) return;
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

  const shiftPct = -(yaw / 360) * 50;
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
      {/* Seamless 2-tile cylindrical panorama track (aspect-locked to viewport height — zero stretching!) */}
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
          {active ? `${active.icon} ${active.en}` : '🌍 Drag left or right — tap all 9 ✨ spots on Planet Kizuna!'}
        </b>
        <span lang="ja">
          {active ? active.ja : '左右にドラッグして、9つの✨スポットを見つけてタップしよう！'}
        </span>
      </div>
    </div>
  );
}
