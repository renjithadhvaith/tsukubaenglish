/* 🌍 360° Rotatable Planet Kizuna Explore Mode (Dec 2026).
   Drag/swipe left or right (or use ‹ › / ← →) to spin a full 360° around Planet Kizuna.
   Mathematically seamless 360° hills/sky, rock-solid clickable tags, lively landmark reactions,
   rotatable Sky Telescope to spot Earth & fly home to Tsukuba Island, and 9 collectible stars! */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { P, rr, blob, cut, C, Star, Alien } from '../games/paperart';
import { House } from './planetArt';
import { poseById, poseSrc } from '../data/tsunagiPoses';
import { useTsuSrc } from '../lib/tsutint';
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
  { id: 'tsu', deg: 18, x: 160, y: 600, r: 75, badgeX: 160, badgeY: 515, icon: '👋', name: 'Tsunagi', label: 'Tap Tsunagi', en: 'Hi! Welcome to Planet Kizuna!', ja: 'やあ！きずな星へようこそ！', pose: '001-wave', sound: 'coin' },
  { id: 'door', deg: 48, x: 390, y: 545, r: 95, badgeX: 390, badgeY: 430, icon: '🏠', name: 'Go Inside', label: 'Tap the house door to go inside', en: 'Let’s go inside my house!', ja: 'おうちの中に入ろう！', pose: '112-cheer-jump', sound: 'win' },
  { id: 'crystal', deg: 96, x: 675, y: 600, r: 80, badgeX: 675, badgeY: 505, icon: '💎', name: 'Crystals', label: 'Tap the glowing crystals', en: 'Look at the glowing crystals!', ja: '光るクリスタルを見て！', pose: '043-star', sound: 'coin' },
  { id: 'flower', deg: 138, x: 930, y: 665, r: 78, badgeX: 930, badgeY: 585, icon: '🌸', name: 'Flowers', label: 'Tap the star flowers', en: 'These star flowers shine at night!', ja: '星の花は夜に光るんだよ！', pose: '006-happy-cheeks', sound: 'coin' },
  { id: 'rocket', deg: 180, x: 1200, y: 535, r: 95, badgeX: 1200, badgeY: 410, icon: '🚀', name: 'Rocket', label: 'Tap the Kizuna rocket', en: 'Ready for blastoff? Three, two, one!', ja: '出発の準備はいい？3、2、1！', pose: '107-cheer-excited', sound: 'rocket' },
  { id: 'shroom', deg: 222, x: 1495, y: 590, r: 85, badgeX: 1495, badgeY: 495, icon: '🍄', name: 'Mushrooms', label: 'Tap the giant mushrooms', en: 'Bounce! These mushrooms are huge!', ja: 'ポン！大きな光るキノコだよ！', pose: '112-cheer-jump', sound: 'boing' },
  { id: 'friends', deg: 261, x: 1755, y: 600, r: 90, badgeX: 1755, badgeY: 495, icon: '👽', name: 'Zib & Pip', label: 'Tap Zib and Pip', en: 'Hello! We are Zib and Pip. Nice to meet you!', ja: 'こんにちは！ジブとピップだよ。よろしくね！', pose: '001-wave', sound: 'coin' },
  { id: 'scope', deg: 303, x: 2025, y: 575, r: 80, badgeX: 2025, badgeY: 480, icon: '🔭', name: 'Telescope', label: 'Tap the sky telescope', en: 'Turn the telescope to find Earth!', ja: '望遠鏡を回して地球を見つけよう！', pose: '085-pointing', sound: 'coin' },
  { id: 'earth', deg: 342, x: 2265, y: 165, r: 72, badgeX: 2265, badgeY: 96, icon: '🌍', name: 'Earth', label: 'Tap Earth in the sky', en: 'Flying home to Tsukuba Island!', ja: '地球のつくばアイランドへ帰ろう！', pose: '112-cheer-jump', sound: 'rocket' },
];

type SkyTarget = {
  id: 'moons' | 'comet' | 'rings' | 'earth';
  deg: number;
  icon: string;
  title: string;
  en: string;
  ja: string;
};

export const SKY_TARGETS: SkyTarget[] = [
  { id: 'moons', deg: 0, icon: '🌙', title: 'Twin Moons', en: 'Two silly moons! Big Mochi is laughing, and little Pico is winking!', ja: 'ふたつの月！大きいモチは笑っていて、小さいピコはウインクしてるよ！' },
  { id: 'comet', deg: 90, icon: '☄️', title: 'Shooting Comet', en: 'Make a wish! A sparkling comet!', ja: '流れ星だ！お願いごとをしよう！' },
  { id: 'rings', deg: 180, icon: '🪐', title: 'Golden Star Rings', en: 'Look at the shimmering star rings!', ja: 'きらきら光る星のリングだよ！' },
  { id: 'earth', deg: 270, icon: '🌍', title: 'Earth (Tsukuba!)', en: 'There’s Earth! Tap Earth to fly home to the island!', ja: '地球が見えたよ！タップしてお家に帰ろう！' },
];

function wrapDeg(d: number): number {
  return ((d % 360) + 360) % 360;
}

function nearestTarget(deg: number): SkyTarget {
  const norm = wrapDeg(deg);
  let best = SKY_TARGETS[0]!;
  let bestDist = 999;
  for (const t of SKY_TARGETS) {
    const raw = Math.abs(norm - t.deg);
    const dist = Math.min(raw, 360 - raw);
    if (dist < bestDist) {
      bestDist = dist;
      best = t;
    }
  }
  return best;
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

function PanoRocket({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={12} rx={72} ry={14} fill="#3a2410" opacity={0.2} />
      <P d={rr(-58, -4, 116, 16, 6, 12101)} c="#D8D2E8" sh />
      {/* Inner group has NO SVG transform attr so CSS blastoff animation stays anchored at (x, y) */}
      <g className={active ? 'tp-act-blast' : undefined}>
        <P d={cut([[-34, -20], [-62, 6], [-28, 4]], 12102, 0.3)} c="#FF6B6B" sh />
        <P d={cut([[34, -20], [62, 6], [28, 4]], 12103, 0.3)} c="#FF6B6B" sh />
        <P d={cut([[-34, -4], [-38, -96], [-22, -158], [0, -196], [22, -158], [38, -96], [34, -4]], 12104, 0.5)} c="#FFFDF6" sh />
        <P d={cut([[-24, -148], [0, -196], [24, -148]], 12105, 0.3)} c="#FF6B6B" />
        <circle cx={0} cy={-98} r={22} fill="#2748D6" stroke="#F6C84C" strokeWidth={5} />
        <circle cx={-6} cy={-105} r={6} fill="#FFFFFF" opacity={0.7} />
        <ellipse cx={0} cy={6} rx={active ? 28 : 18} ry={active ? 18 : 8} fill="#FFE89A" className="tp-glowpulse" />
      </g>
    </g>
  );
}

function PanoTelescope({ x, y, tiltDeg, active }: { x: number; y: number; tiltDeg: number; active: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={8} rx={48} ry={10} fill="#3a2410" opacity={0.18} />
      <path d="M0 -56 L-34 6 M0 -56 L0 8 M0 -56 L34 6" stroke="#6D5446" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(0 -66) rotate(${tiltDeg})`}>
        <g className={active ? 'tp-act-sparkle' : undefined}>
          <P d={rr(-48, -14, 108, 28, 12, 12201)} c="#F6C84C" sh />
          <P d={rr(46, -18, 22, 36, 6, 12202)} c="#4F7BFF" sh />
          <circle cx={64} cy={0} r={10} fill="#CFE8FF" />
        </g>
      </g>
    </g>
  );
}

/** 🧸 Tsunagi on the 360° planet (Dec 5 2026). She used to be an SVG <image> inside the huge panorama, which the
    browser paints in low-resolution tiles first (and again on every hop), so she looked grainy right after
    arriving. Now she is her own HTML picture on her own layer, placed exactly where the SVG put her (same
    2400 × 750 "slice" box), so she is sharp from the first frame and her hop costs nothing to repaint. */
function PanoTsu({ pose }: { pose: string }) {
  const p = poseById(pose) ?? poseById('001-wave');
  const src = useTsuSrc(poseSrc(p?.id ?? '001-wave'));
  if (!p) return null;
  const X = 160;
  const Y = 655;
  const H = 112; /* Dec 5 2026: a little smaller (was 136) — clearer and cuter */
  const s = H / (p.foot - p.top);
  const cx = (p.x0 + p.x1) / 2;
  const style = {
    left: `${((X - cx * s) / PANO_W) * 100}%`,
    top: `${((Y - p.foot * s) / PANO_H) * 100}%`,
    width: `${((p.w * s) / PANO_W) * 100}%`,
    height: `${((p.h * s) / PANO_H) * 100}%`,
  };
  return (
    <div className="tp-360-art" aria-hidden="true">
      {src && <img key={p.id} className="tp-360-tsu tp-hop" src={src} alt="" style={style} draggable={false} decoding="async" />}
    </div>
  );
}

function PanoStrip({
  copyIdx,
  tsuPose,
  found,
  hasPhotoPano,
  reactSpot,
  scopeTilt,
  onSpot,
}: {
  copyIdx: number;
  tsuPose: string;
  found: Set<string>;
  hasPhotoPano: boolean;
  reactSpot: string | null;
  scopeTilt: number;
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
          <path
            d="M0 150 C300 95 500 205 800 150 C1100 95 1300 205 1600 150 C1900 95 2100 205 2400 150 L2400 225 C2100 275 1900 175 1600 225 C1300 275 1100 175 800 225 C500 275 300 175 0 225 Z"
            fill={`url(#tpAur360-${copyIdx})`}
          />
          <g opacity={0.85}>{panoStars(75, 13001)}</g>
          {/* Shooting stars celebration when all 9 spots are discovered */}
          {found.size === EXPLORE_SPOTS.length && [0, 1, 2].map((i) => (
            <g key={i} className="tp-shoot" style={{ animationDelay: `${i * 0.9}s` }} transform={`translate(${420 + i * 720} ${95 + i * 25})`}>
              <line x1={0} y1={0} x2={120} y2={-40} stroke="#FFF7D6" strokeWidth={5} strokeLinecap="round" />
              <circle r={6} fill="#FFFFFF" />
            </g>
          ))}
          <P d={blob(580, 120, 38, 38, 13020)} c="#FFF3C4" />
          <P d={blob(1620, 100, 22, 22, 13021)} c="#FFD6E8" />
          <path
            d="M0 470 L180 345 L340 415 L540 305 L740 420 L940 315 L1140 430 L1360 305 L1580 415 L1780 320 L1980 425 L2180 335 L2400 470 L2400 750 L0 750 Z"
            fill="#9C8BE0"
          />
          <path
            d="M0 485 C300 455 500 515 800 485 C1100 455 1300 515 1600 485 C1900 455 2100 515 2400 485 L2400 750 L0 750 Z"
            fill="#8ED8C6"
          />
          <path
            d="M0 555 C300 530 500 580 800 555 C1100 530 1300 580 1600 555 C1900 530 2100 580 2400 555 L2400 750 L0 750 Z"
            fill="#6FCDB2"
          />
          <P d={cut([[290, 760], [330, 640], [365, 595], [415, 595], [455, 640], [505, 760]], 13040, 1.2)} c="#F3E3B5" />
        </>
      )}

      {/* Interactive landmarks placed cleanly around the 360° horizon */}
      <House x={390} y={605} s={0.92} />
      {/* Tsunagi herself is drawn as a sharp HTML picture on top (PanoTsu); her ground shadow stays here */}
      <ellipse cx={160} cy={656} rx={40} ry={6} fill="#3a2410" opacity={0.16} />

      {/* Crystal Grove (~96°) */}
      <g className={reactSpot === 'crystal' ? 'tp-act-sparkle' : undefined}>
        <PanoCrystal x={655} y={645} s={1.45} c="#B9F0FF" seed={13101} />
        <PanoCrystal x={720} y={635} s={1.15} c="#FFD6F2" seed={13103} />
        <PanoCrystal x={610} y={670} s={0.95} c="#C8F7D9" seed={13105} />
      </g>

      {/* Star-Flower Meadow (~138°) */}
      <g className={reactSpot === 'flower' ? 'tp-act-boing' : undefined}>
        {[[865, 685, C.yellow], [920, 705, C.pink2], [975, 680, '#9BE3F2'], [1025, 700, '#C8F7D9']].map(([fx, fy, fc], i) => (
          <g key={i} transform={`translate(${fx} ${fy})`}>
            <path d="M0 0v-26" stroke="#3FA88B" strokeWidth={3} strokeLinecap="round" />
            <g className="pc-twinkle2">
              <P d={blob(0, -32, 10, 10, 13120 + i)} c={fc as string} />
              <circle cx={0} cy={-32} r={4} fill="#FFFFFF" opacity={0.85} />
            </g>
          </g>
        ))}
      </g>

      {/* Rocket Pad (~180°) */}
      <PanoRocket x={1200} y={635} active={reactSpot === 'rocket'} />

      {/* Giant Mushrooms (~222°) */}
      <g className={reactSpot === 'shroom' ? 'tp-act-boing' : undefined}>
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
      </g>

      {/* Zib & Pip's Camp (~261°) */}
      <g transform="translate(1755 650)">
        <ellipse cx={0} cy={6} rx={78} ry={14} fill="#3a2410" opacity={0.16} />
        <g className={reactSpot === 'friends' ? 'tp-act-boing' : undefined}>
          <Alien x={-34} y={0} h={118} kind="zib" armL={-24} armR={18} mouth="smile" seed={13150} />
          <Alien x={38} y={4} h={108} kind="pip" armL={18} armR={-24} mouth="smile" seed={13151} />
        </g>
      </g>

      {/* Sky Observatory Telescope (~303°) — tube visibly tilts as user aims */}
      <PanoTelescope x={2025} y={635} tiltDeg={scopeTilt} active={reactSpot === 'scope'} />

      {/* Earth in the Sky (~342°) */}
      <g transform="translate(2265 165)">
        <g className={reactSpot === 'earth' ? 'tp-act-sparkle' : undefined}>
          <circle r={42} fill="#4FA3D1" />
          <P d={blob(-10, -8, 16, 12, 13160, 0.2)} c="#7DCB7A" />
          <P d={blob(14, 14, 10, 8, 13161, 0.2)} c="#7DCB7A" />
          <circle r={42} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.6} />
          <text x={0} y={66} fontSize={22} fontWeight={800} textAnchor="middle" fill="#FFFFFF" opacity={0.95}>
            Earth
          </text>
        </g>
      </g>

      {/* Clean clickable hit areas + rock-solid floating tags (inner .tp-spot-pill keeps CSS hover separate from SVG translate!) */}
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
            <g transform={`translate(${sp.badgeX} ${sp.badgeY})`}>
              <g className="tp-spot-pill">
                <rect
                  x={-54}
                  y={-16}
                  width={108}
                  height={32}
                  rx={16}
                  fill={seen ? '#DCFCE7' : 'rgba(255,253,246,0.94)'}
                  stroke={seen ? '#16A34A' : '#4F46E5'}
                  strokeWidth={2.5}
                />
                <text x={0} y={6} textAnchor="middle" fontSize={14} fontWeight={800} fill="#16203F">
                  {seen ? '⭐ ' : '✨ '}{sp.name}
                </text>
                {seen && <Star x={46} y={-14} r={8} seed={13200} />}
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** 🌕🌙 The Twin Moons in the telescope (Dec 5 2026): a big sleepy-happy full moon "Mochi" and a small
    pink crescent "Pico" who winks and sticks her tongue out — they bob up and down like they're giggling. */
function TwinMoons() {
  return (
    <svg className="tp-twin" viewBox="0 0 220 150" aria-hidden="true">
      <g className="tp-twin-a">
        <circle cx={78} cy={80} r={52} fill="#FFE89A" />
        <circle cx={78} cy={80} r={52} fill="none" stroke="#F6C84C" strokeWidth={4} />
        <circle cx={58} cy={58} r={9} fill="#F6D774" />
        <circle cx={102} cy={104} r={7} fill="#F6D774" />
        <circle cx={96} cy={52} r={5} fill="#F6D774" />
        {/* happy closed eyes ^ ^ */}
        <path d="M54 80 q8 -10 16 0" stroke="#5B3A1A" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M86 80 q8 -10 16 0" stroke="#5B3A1A" strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={50} cy={94} rx={8} ry={5} fill="#FFB3B3" opacity={0.8} />
        <ellipse cx={106} cy={94} rx={8} ry={5} fill="#FFB3B3" opacity={0.8} />
        <path d="M66 96 q12 14 24 0 z" fill="#7A2E2E" />
        <path d="M71 101 q7 6 14 0" fill="#FF8FA3" />
      </g>
      <g className="tp-twin-b">
        {/* crescent: a pink circle with a bite taken out */}
        <path d="M176 30 a34 34 0 1 0 22 60 a28 28 0 1 1 -22 -60 z" fill="#FFC1DC" stroke="#F072A8" strokeWidth={3.5} strokeLinejoin="round" />
        <circle cx={166} cy={58} r={4.5} fill="#5B1A3A" />
        <path d="M158 72 q6 3 12 -1" stroke="#5B1A3A" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* wink */}
        <path d="M160 49 l8 4" stroke="#5B1A3A" strokeWidth={3} strokeLinecap="round" />
        <path d="M164 74 q3 8 7 1" fill="#FF5C8A" />
        <circle cx={155} cy={66} r={4} fill="#FF8FB8" opacity={0.8} />
        <path d="M196 26 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFF7D6" className="tp-twin-spark" />
      </g>
    </svg>
  );
}

/** 🔭 Rotatable Sky Telescope Eyepiece Dialog */
function TelescopeModal({
  aim,
  onTurn,
  onFlyHome,
  onClose,
}: {
  aim: number;
  onTurn: (nextAim: number) => void;
  onFlyHome: () => void;
  onClose: () => void;
}) {
  const target = nearestTarget(aim);
  const dragging = useRef(false);
  const lastX = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement)?.closest?.('button')) return;
    dragging.current = true;
    lastX.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    onTurn(wrapDeg(aim - dx * 0.45));
  };

  const onUp = () => {
    dragging.current = false;
  };

  const rotateTo = (nextDeg: number) => {
    const wrapped = wrapDeg(nextDeg);
    onTurn(wrapped);
    const t = nearestTarget(wrapped);
    sfx.pop();
    speakLine(t.en, 0.92);
  };

  return (
    <div className="tp-scope-back" role="dialog" aria-modal="true" aria-label="Sky Telescope">
      <div className="tp-scope-card">
        <div className="tp-scope-top">
          <b>🔭 Sky Telescope · {Math.round(wrapDeg(aim))}°</b>
          <button type="button" className="u-btn tp-scope-x" onClick={onClose} aria-label="Close telescope">
            ✕ Close
          </button>
        </div>

        {/* Circular starry lens (drag left/right to aim!) */}
        <div
          className="tp-scope-lens"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <div className="tp-scope-cross" aria-hidden="true" />
          {target.id === 'earth' ? (
            <button
              type="button"
              className="tp-scope-earth-btn"
              onClick={onFlyHome}
              aria-label="Fly home to Earth Island"
            >
              <span className="tp-scope-earth-orb" aria-hidden="true">🌍</span>
              <b>Tap Earth to fly home!</b>
              <small lang="ja">地球をタップしてお家に帰ろう！</small>
            </button>
          ) : (
            <div className="tp-scope-view">
              {target.id === 'moons' ? <TwinMoons /> : <span className="tp-scope-big" aria-hidden="true">{target.icon}</span>}
              <strong>{target.title}</strong>
            </div>
          )}
        </div>

        <p className="tp-scope-cap">
          <b>{target.en}</b>
          <span lang="ja">{target.ja}</span>
        </p>

        <div className="tp-scope-ctrls">
          <button type="button" className="u-btn" onClick={() => rotateTo(aim - 90)} aria-label="Turn telescope left">
            ◀ Turn Left
          </button>
          <button type="button" className="u-btn tp-scope-earth-jump" onClick={() => rotateTo(270)}>
            🌍 Find Earth
          </button>
          <button type="button" className="u-btn" onClick={() => rotateTo(aim + 90)} aria-label="Turn telescope right">
            Turn Right ▶
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PlanetExplore360({
  onEnterHouse,
  onGoHome,
}: {
  onEnterHouse: () => void;
  onGoHome?: () => void;
}) {
  const [yaw, setYaw] = useState(20); // starts facing Tsunagi + House
  const [active, setActive] = useState<ExploreSpot | null>(null);
  const [found, setFound] = useState<Set<string>>(() => new Set());
  const [hasPhotoPano, setHasPhotoPano] = useState(false);
  const [reactSpot, setReactSpot] = useState<string | null>(null);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [scopeAim, setScopeAim] = useState(0);

  const dragging = useRef(false);
  const justDragged = useRef(false);
  const lastX = useRef(0);
  const vel = useRef(0);
  const raf = useRef(0);
  const reactTimer = useRef<number | null>(null);
  const navTimer = useRef<number | null>(null);

  useEffect(() => {
    let live = true;
    const im = new Image();
    im.onload = () => { if (live) setHasPhotoPano(true); };
    im.onerror = () => { if (live) setHasPhotoPano(false); };
    im.src = PANO_URL;
    return () => { live = false; };
  }, []);

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    if (reactTimer.current !== null) window.clearTimeout(reactTimer.current);
    if (navTimer.current !== null) window.clearTimeout(navTimer.current);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (scopeOpen) return;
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
  }, [scopeOpen]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (scopeOpen) return;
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
    window.setTimeout(() => { justDragged.current = false; }, 50);
  };

  const flyHomeToIsland = useCallback(() => {
    setScopeOpen(false);
    stopSpeech();
    const earthSpot = EXPLORE_SPOTS.find((s) => s.id === 'earth')!;
    setActive(earthSpot);
    setFound((prev) => new Set(prev).add('earth'));
    setReactSpot('earth');
    void playCritter('rocket').then((ok) => { if (!ok) sfx.whoosh(); });
    speakLine(earthSpot.en, 0.92);
    if (navTimer.current !== null) window.clearTimeout(navTimer.current);
    navTimer.current = window.setTimeout(() => {
      onGoHome?.();
    }, 850);
  }, [onGoHome]);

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
      setReactSpot(sp.id);
      if (reactTimer.current !== null) window.clearTimeout(reactTimer.current);
      reactTimer.current = window.setTimeout(() => setReactSpot(null), 1150);

      if (sp.id === 'earth') {
        flyHomeToIsland();
        return;
      }
      if (sp.id === 'scope') {
        sfx.coin();
        speakLine(sp.en, 0.92);
        setScopeOpen(true);
        return;
      }

      if (sp.sound === 'rocket') {
        void playCritter('rocket').then((ok) => { if (!ok) sfx.whoosh(); });
      } else if (sp.sound === 'boing') {
        sfx.boing();
      } else if (sp.sound === 'win') {
        sfx.win();
      } else {
        sfx.coin();
      }
      speakLine(sp.en, 0.92);
      if (sp.id === 'door') {
        if (navTimer.current !== null) window.clearTimeout(navTimer.current);
        navTimer.current = window.setTimeout(() => onEnterHouse(), 850);
      }
    },
    [flyHomeToIsland, onEnterHouse],
  );

  const shiftPct = -(yaw / 360) * 50;
  const headingDeg = Math.round(yaw);
  // Subtle visual tilt (-18° to -62°) on the telescope tube when user aims
  const scopeTilt = -22 - Math.round((scopeAim / 360) * 40);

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
          <PanoStrip
            copyIdx={0}
            tsuPose={active?.pose || '001-wave'}
            found={found}
            hasPhotoPano={hasPhotoPano}
            reactSpot={reactSpot}
            scopeTilt={scopeTilt}
            onSpot={handleSpot}
          />
          <PanoTsu pose={active?.pose || '001-wave'} />
        </div>
        <div className="tp-360-tile">
          <PanoStrip
            copyIdx={1}
            tsuPose={active?.pose || '001-wave'}
            found={found}
            hasPhotoPano={hasPhotoPano}
            reactSpot={reactSpot}
            scopeTilt={scopeTilt}
            onSpot={handleSpot}
          />
          <PanoTsu pose={active?.pose || '001-wave'} />
        </div>
      </div>

      {/* Compass + discovery counter HUD */}
      <div className="tp-360-hud" aria-live="polite">
        <span className="tp-360-pill">🧭 {headingDeg}°</span>
        <span className={'tp-360-pill' + (found.size === EXPLORE_SPOTS.length ? ' is-all' : '')}>
          {found.size === EXPLORE_SPOTS.length ? '🎉 All 9 / 9 found!' : `⭐ ${found.size} / ${EXPLORE_SPOTS.length} found`}
        </span>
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

      {/* 🔭 Rotatable Sky Telescope Eyepiece */}
      {scopeOpen && (
        <TelescopeModal
          aim={scopeAim}
          onTurn={setScopeAim}
          onFlyHome={flyHomeToIsland}
          onClose={() => setScopeOpen(false)}
        />
      )}
    </div>
  );
}
