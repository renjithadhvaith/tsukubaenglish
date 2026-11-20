/* 🐸 Gama-chan (ガマちゃん) — Reusable Original 2D SVG Character Rig
   Inspired by Mount Tsukuba's local countryside folklore & toad mascot culture.
   - Handcrafted storybook aesthetic (NOT anime, NOT realistic frog, NOT an emoji).
   - Supports 3 consistent views ('front' | 'side' | 'three-quarter') & facing ('right' | 'left').
   - Supports all 10 coordinated animations:
     idle | walk | hop | look | discover | think | point | celebrate | confused | rest
   - Automatically respects prefers-reduced-motion & page visibility pause. */

import React from 'react';

export type GamaAnim =
  | 'idle'
  | 'walk'
  | 'hop'
  | 'look'
  | 'discover'
  | 'think'
  | 'point'
  | 'celebrate'
  | 'confused'
  | 'rest';

export type GamaView = 'front' | 'side' | 'three-quarter';

export interface GamaChanRigProps {
  anim?: GamaAnim;
  view?: GamaView;
  facing?: 'right' | 'left';
  size?: number;
  paused?: boolean;
  label?: string;
  className?: string;
}

export const GAMA_ANIMS: readonly GamaAnim[] = [
  'idle',
  'walk',
  'hop',
  'look',
  'discover',
  'think',
  'point',
  'celebrate',
  'confused',
  'rest',
];

export function GamaChanRig({
  anim = 'idle',
  view = 'three-quarter',
  facing = 'right',
  size = 86,
  paused = false,
  label = 'Gama-chan the Tsukuba toad explorer',
  className = '',
}: GamaChanRigProps) {
  const isSide = view === 'side';
  const isFront = view === 'front';
  const flipX = facing === 'left' ? -1 : 1;

  // Eye & mouth expressions driven by animation state
  const isSurprised = anim === 'discover' || anim === 'celebrate';
  const isConfused = anim === 'confused';
  const isThinking = anim === 'think';
  const isResting = anim === 'rest';

  return (
    <div
      className={`gc-rig gc-anim-${anim}${paused ? ' is-paused' : ''} ${className}`.trim()}
      data-testid="gama-chan-rig"
      data-anim={anim}
      data-view={view}
      data-facing={facing}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="gc-svg"
        style={{ transform: `scaleX(${flipX})` }}
      >
        <defs>
          <radialGradient id="gcBodyGrad" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#86bd68" />
            <stop offset="68%" stopColor="#5f994a" />
            <stop offset="100%" stopColor="#467537" />
          </radialGradient>
          <radialGradient id="gcBellyGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#faf4de" />
            <stop offset="100%" stopColor="#e5d7b0" />
          </radialGradient>
          <linearGradient id="gcLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94cc62" />
            <stop offset="100%" stopColor="#4d8b3e" />
          </linearGradient>
        </defs>

        {/* Ground contact shadow (scales inversely during hop) */}
        <ellipse cx="60" cy="105" rx="30" ry="7" fill="rgba(30, 52, 34, 0.22)" className="gc-shadow" />

        {/* Celebration / Discovery / Confused secondary storybook markers */}
        {anim === 'celebrate' && (
          <g className="gc-particles" aria-hidden="true">
            <circle cx="24" cy="24" r="4" fill="#f59e0b" />
            <circle cx="96" cy="22" r="3.5" fill="#fb7185" />
            <path d="M58 10 L61 17 L68 18 L62 22 L64 29 L58 25 L52 29 L54 22 L48 18 L55 17 Z" fill="#facc15" />
          </g>
        )}
        {anim === 'discover' && (
          <g className="gc-spark" aria-hidden="true">
            <path d="M94 18 L97 25 L104 28 L97 31 L94 38 L91 31 L84 28 L91 25 Z" fill="#facc15" />
          </g>
        )}
        {isConfused && (
          <text x="94" y="28" fontSize="20" fontWeight="900" fill="#d97706" className="gc-mark">
            ?
          </text>
        )}
        {isThinking && (
          <g className="gc-thought" aria-hidden="true">
            <circle cx="92" cy="34" r="2.8" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
            <circle cx="99" cy="25" r="4.2" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
          </g>
        )}

        {/* Main articulated body group (drives squash, stretch, bounce, rest posture) */}
        <g className="gc-body-group">
          {/* Back leg */}
          <g className="gc-leg-back">
            <ellipse
              cx={isSide ? 45 : 37}
              cy={isResting ? 94 : 93}
              rx="12"
              ry="8"
              fill="#467537"
              stroke="#2f5224"
              strokeWidth="2"
            />
            <ellipse cx={isSide ? 39 : 31} cy={isResting ? 98 : 98} rx="8" ry="4.5" fill="#528640" />
          </g>

          {/* Front leg */}
          <g className="gc-leg-front">
            <ellipse
              cx={isSide ? 70 : 83}
              cy={isResting ? 94 : 93}
              rx="12"
              ry="8"
              fill="#558d42"
              stroke="#2f5224"
              strokeWidth="2"
            />
            <ellipse cx={isSide ? 78 : 89} cy={isResting ? 98 : 98} rx="8" ry="4.5" fill="#68a354" />
          </g>

          {/* Rounded Tsukuba toad torso */}
          <ellipse
            cx="60"
            cy={isResting ? 72 : 68}
            rx={isSide ? 30 : 34}
            ry={isResting ? 26 : 28}
            fill="url(#gcBodyGrad)"
            stroke="#2f5224"
            strokeWidth="2.4"
          />

          {/* Soft cream belly with subtle storybook speckles */}
          <ellipse
            cx={isSide ? 68 : 60}
            cy={isResting ? 78 : 74}
            rx={isSide ? 18 : 23}
            ry="18"
            fill="url(#gcBellyGrad)"
          />
          <circle cx={isSide ? 64 : 52} cy="76" r="2.2" fill="#d4c08f" opacity="0.7" />
          <circle cx={isSide ? 72 : 68} cy="79" r="2.5" fill="#d4c08f" opacity="0.7" />
          <circle cx={isSide ? 68 : 60} cy="84" r="1.8" fill="#d4c08f" opacity="0.7" />

          {/* Tiny explorer satchel strap & pouch */}
          <path
            d={isSide ? 'M46 54 Q60 72 74 82' : 'M38 56 Q58 72 80 80'}
            fill="none"
            stroke="#8b5a2b"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x={isSide ? 40 : 72}
            y="72"
            width="14"
            height="12"
            rx="4"
            fill="#b7793e"
            stroke="#6b4220"
            strokeWidth="1.8"
          />
          <circle cx={isSide ? 47 : 79} cy="77" r="1.6" fill="#fde68a" />

          {/* Left / back arm */}
          <g className="gc-arm-left">
            <ellipse cx={isSide ? 54 : 33} cy="73" rx="7" ry="10" transform="rotate(24 33 73)" fill="#5f994a" stroke="#2f5224" strokeWidth="2" />
          </g>

          {/* Right / front arm (points outward during 'point' animation) */}
          <g className="gc-arm-right">
            <ellipse
              cx={anim === 'point' ? 96 : isSide ? 76 : 87}
              cy={anim === 'point' ? 63 : 73}
              rx={anim === 'point' ? 11 : 7}
              ry={anim === 'point' ? 6 : 10}
              transform={anim === 'point' ? 'rotate(-18 96 63)' : 'rotate(-24 87 73)'}
              fill="#6ea858"
              stroke="#2f5224"
              strokeWidth="2"
            />
          </g>

          {/* Head group (tilts for think/confused, glances for look) */}
          <g className="gc-head-group">
            {/* Toad head crown */}
            <ellipse
              cx={isSide ? 64 : 60}
              cy="47"
              rx={isSide ? 25 : 29}
              ry="19"
              fill="url(#gcBodyGrad)"
              stroke="#2f5224"
              strokeWidth="2.4"
            />

            {/* Small Tsukuba forest leaf accessory */}
            <g className="gc-leaf">
              <path
                d="M52 29 Q60 15 74 23 Q66 34 52 29 Z"
                fill="url(#gcLeafGrad)"
                stroke="#2f5224"
                strokeWidth="1.8"
              />
              <path d="M54 28 Q62 24 70 24" fill="none" stroke="#d9f99d" strokeWidth="1.3" strokeLinecap="round" />
            </g>

            {/* Warm rosy cheeks */}
            <ellipse cx={isSide ? 74 : 40} cy="54" rx="5" ry="3" fill="#f59e8b" opacity="0.55" />
            {!isSide && <ellipse cx="80" cy="54" rx="5" ry="3" fill="#f59e8b" opacity="0.55" />}

            {/* Distinctive large expressive toad eyes */}
            {!isSide && (
              <g className="gc-eye-left">
                <circle cx={isFront ? 44 : 46} cy="37" r={isSurprised ? 11 : 10} fill="#fef9c3" stroke="#2f5224" strokeWidth="2.2" />
                <circle
                  cx={isFront ? 45 : 48}
                  cy={isConfused ? 35 : 37}
                  r={isSurprised ? 5.6 : 4.8}
                  fill="#1f2937"
                  className="gc-pupil"
                />
                <circle cx={isFront ? 43 : 46} cy="34.5" r="2" fill="#ffffff" />
                <ellipse cx={isFront ? 44 : 46} cy="37" rx="10" ry="10" fill="#5f994a" opacity="0" className="gc-eyelid" />
              </g>
            )}

            <g className="gc-eye-right">
              <circle cx={isSide ? 73 : isFront ? 76 : 74} cy="37" r={isSurprised ? 11 : 10} fill="#fef9c3" stroke="#2f5224" strokeWidth="2.2" />
              <circle
                cx={isSide ? 76 : isFront ? 75 : 77}
                cy={isConfused ? 39 : 37}
                r={isSurprised ? 5.6 : 4.8}
                fill="#1f2937"
                className="gc-pupil"
              />
              <circle cx={isSide ? 74 : isFront ? 73 : 75} cy="34.5" r="2" fill="#ffffff" />
              <ellipse cx={isSide ? 73 : isFront ? 76 : 74} cy="37" rx="10" ry="10" fill="#5f994a" opacity="0" className="gc-eyelid" />
            </g>

            {/* Expressive storybook mouth */}
            {isSurprised ? (
              <ellipse cx={isSide ? 77 : 61} cy="55" rx="6" ry="5" fill="#d97757" stroke="#2f5224" strokeWidth="2" />
            ) : isConfused ? (
              <path d="M52 56 Q58 52 64 56 Q69 59 73 55" fill="none" stroke="#2f5224" strokeWidth="2.2" strokeLinecap="round" />
            ) : isThinking ? (
              <path d="M54 55 Q61 54 68 55" fill="none" stroke="#2f5224" strokeWidth="2.2" strokeLinecap="round" />
            ) : (
              <path
                d={isSide ? 'M70 55 Q77 58 83 53' : 'M48 53 Q60 61 73 53'}
                fill="none"
                stroke="#2f5224"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}

export default GamaChanRig;
