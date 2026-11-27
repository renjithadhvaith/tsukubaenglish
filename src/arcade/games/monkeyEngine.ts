/* 🐵 Monkey Escape — Pure Gameplay, Pendulum Vine Physics & 60fps Rig Kinematics Engine
   Kept free of React/DOM so unit tests can verify level speed, combo streaks, power-ups,
   pendulum physics, and boss chase transitions deterministically. */

export type MonkeyState = 'run' | 'anticipate' | 'jump' | 'swing' | 'stumble' | 'victory';
export type PowerUpKind = 'shield' | 'slow';

export interface LevelSpec {
  level: 1 | 2 | 3;
  name: string;
  ja: string;
  speed: number;         // world px/sec
  checkpoints: number;   // questions before boss chase
  bossSteps: number;     // rapid escape questions during boss chase
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mtFar: string;
  canopyMid: string;
  sunBeam: string;
}

export const MONKEY_LEVELS: readonly LevelSpec[] = [
  {
    level: 1,
    name: 'Morning Canopy',
    ja: '朝のつくばジャングル',
    speed: 195,
    checkpoints: 3,
    bossSteps: 2,
    skyTop: '#38BDF8',
    skyMid: '#7DD3FC',
    skyHorizon: '#FEF08A',
    mtFar: '#3B6E8C',
    canopyMid: '#15803D',
    sunBeam: 'rgba(254, 249, 195, 0.28)',
  },
  {
    level: 2,
    name: 'Sunlit Bamboo Gorge',
    ja: 'ひだまりの竹林渓谷',
    speed: 255,
    checkpoints: 4,
    bossSteps: 3,
    skyTop: '#0284C7',
    skyMid: '#FBBF24',
    skyHorizon: '#FDE68A',
    mtFar: '#4C5178',
    canopyMid: '#166534',
    sunBeam: 'rgba(253, 224, 71, 0.30)',
  },
  {
    level: 3,
    name: 'Sunset Mt. Tsukuba Ridge',
    ja: '夕焼けの筑波山リッジ',
    speed: 320,
    checkpoints: 4,
    bossSteps: 3,
    skyTop: '#311042',
    skyMid: '#C2410C',
    skyHorizon: '#FDBA74',
    mtFar: '#3B1D5E',
    canopyMid: '#14532D',
    sunBeam: 'rgba(251, 146, 60, 0.30)',
  },
] as const;

export interface PendulumState {
  angle: number;      // radians (-0.75..0.75)
  omega: number;      // angular velocity rad/s
  length: number;     // vine length in world units
}

/** Step damped pendulum: theta'' = -(g/L)*sin(theta) - damping*omega */
export function stepPendulum(p: PendulumState, dt: number, gravity = 28, damping = 0.35): PendulumState {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  const alpha = -(gravity / Math.max(40, p.length)) * Math.sin(p.angle) - damping * p.omega;
  const omega = p.omega + alpha * clampedDt;
  const angle = Math.max(-0.95, Math.min(0.95, p.angle + omega * clampedDt));
  return { ...p, angle, omega };
}

export interface RigPose {
  yOffset: number;       // vertical lift in px (negative = up)
  squashX: number;
  squashY: number;
  bodyTilt: number;      // deg
  armFrontDeg: number;
  armBackDeg: number;
  legFrontDeg: number;
  legBackDeg: number;
  tailWaveDeg: number;
  tailTipDeg: number;
  blinkScaleY: number;   // 1 = open, 0.08 = blink
  pupilDx: number;       // look-ahead shift
}

/** Compute 60fps articulated limb angles with secondary overlap & follow-through. */
export function computeMonkeyRig(
  state: MonkeyState,
  tSec: number,
  stateElapsed: number,
  pendulumAngle: number,
  calm = false,
): RigPose {
  // Natural eye blink every ~3.4 seconds for 120ms
  const blinkPhase = tSec % 3.4;
  const blinkScaleY = blinkPhase > 3.26 && blinkPhase < 3.38 ? 0.08 : 1;

  if (calm) {
    const gentle = Math.sin(tSec * 4) * 6;
    return {
      yOffset: state === 'jump' || state === 'swing' ? -36 : 0,
      squashX: 1,
      squashY: 1,
      bodyTilt: state === 'swing' ? (-pendulumAngle * 180) / Math.PI * 0.4 : 4,
      armFrontDeg: state === 'victory' ? -135 + gentle : gentle,
      armBackDeg: state === 'victory' ? -125 - gentle : -gentle,
      legFrontDeg: gentle,
      legBackDeg: -gentle,
      tailWaveDeg: gentle * 0.8,
      tailTipDeg: gentle * 1.1,
      blinkScaleY,
      pupilDx: 2.2,
    };
  }

  switch (state) {
    case 'anticipate': {
      // Quick crouch coiled before take-off (~0.14s)
      const k = Math.min(1, stateElapsed / 0.14);
      return {
        yOffset: 8 * k,
        squashX: 1 + 0.18 * k,
        squashY: 1 - 0.2 * k,
        bodyTilt: 16 * k,
        armFrontDeg: 42 * k,
        armBackDeg: 55 * k,
        legFrontDeg: -36 * k,
        legBackDeg: 32 * k,
        tailWaveDeg: -24 * k,
        tailTipDeg: -35 * k,
        blinkScaleY,
        pupilDx: 3.2,
      };
    }
    case 'jump': {
      // Parabolic jump arc over 0.62s with launch stretch -> apex tuck -> landing squash
      const p = Math.min(1, stateElapsed / 0.62);
      const arc = 4 * p * (1 - p); // 0 -> 1 -> 0
      const isLaunch = p < 0.22;
      const isLand = p > 0.82;
      const squashX = isLaunch ? 0.84 : isLand ? 1.2 : 0.96;
      const squashY = isLaunch ? 1.2 : isLand ? 0.82 : 1.04;
      // Overlapping follow-through: arms & tail lag vertical velocity
      const vel = 1 - 2 * p;
      return {
        yOffset: -84 * arc + (isLand ? 5 : 0),
        squashX,
        squashY,
        bodyTilt: -14 * vel,
        armFrontDeg: -115 + 35 * p,
        armBackDeg: -85 + 45 * p,
        legFrontDeg: -28 * arc,
        legBackDeg: 34 * arc,
        tailWaveDeg: 28 * vel,
        tailTipDeg: 44 * Math.sin((p - 0.12) * Math.PI * 2),
        blinkScaleY,
        pupilDx: 3.4,
      };
    }
    case 'swing': {
      // Pendulum vine swing with secondary lag on legs & tail
      const deg = (pendulumAngle * 180) / Math.PI;
      const lag = Math.cos(tSec * 5.5) * 18;
      return {
        yOffset: -64 + Math.cos(pendulumAngle) * 14,
        squashX: 0.96,
        squashY: 1.05,
        bodyTilt: -deg * 0.65,
        armFrontDeg: -158, // gripping overhead vine!
        armBackDeg: -35 + lag * 0.8,
        legFrontDeg: deg * 0.55 + lag * 0.5,
        legBackDeg: deg * 0.4 - lag * 0.4,
        tailWaveDeg: deg * 0.75 + lag,
        tailTipDeg: deg * 0.95 + lag * 1.3,
        blinkScaleY,
        pupilDx: 3.0,
      };
    }
    case 'stumble': {
      const wobble = Math.sin(stateElapsed * 26) * Math.exp(-stateElapsed * 2.5);
      return {
        yOffset: -Math.abs(wobble) * 12,
        squashX: 1.08,
        squashY: 0.92,
        bodyTilt: wobble * 26,
        armFrontDeg: -75 + wobble * 55,
        armBackDeg: 45 - wobble * 55,
        legFrontDeg: 35 * wobble,
        legBackDeg: -35 * wobble,
        tailWaveDeg: wobble * 42,
        tailTipDeg: -wobble * 50,
        blinkScaleY: 0.25,
        pupilDx: 0,
      };
    }
    case 'victory': {
      const hop = Math.abs(Math.sin(tSec * 7.5));
      const wave = Math.sin(tSec * 7.5);
      return {
        yOffset: -34 * hop,
        squashX: hop < 0.15 ? 1.14 : 0.94,
        squashY: hop < 0.15 ? 0.88 : 1.08,
        bodyTilt: wave * 10,
        armFrontDeg: -145 + wave * 28,
        armBackDeg: -145 - wave * 28,
        legFrontDeg: -22 * hop,
        legBackDeg: 22 * hop,
        tailWaveDeg: wave * 34,
        tailTipDeg: Math.sin(tSec * 7.5 - 0.7) * 46,
        blinkScaleY,
        pupilDx: 0,
      };
    }
    case 'run':
    default: {
      const w = tSec * 12.5;
      const s = Math.sin(w);
      const c = Math.cos(w);
      // Secondary overlap: forearm/tail lag main cycle by ~0.55 rad
      const tailS = Math.sin(w - 0.65);
      const tailTip = Math.sin(w - 1.25);
      const bounce = Math.abs(s);
      return {
        yOffset: -13 * bounce,
        squashX: bounce < 0.18 ? 1.07 : 0.97,
        squashY: bounce < 0.18 ? 0.93 : 1.03,
        bodyTilt: 11 + c * 3.5,
        armFrontDeg: s * 48 - 12,
        armBackDeg: -s * 48 - 8,
        legFrontDeg: -s * 46,
        legBackDeg: s * 46,
        tailWaveDeg: tailS * 24,
        tailTipDeg: tailTip * 36,
        blinkScaleY,
        pupilDx: 2.8,
      };
    }
  }
}

/** Streak milestones where Tsunagi cheers (success only — never on mistakes!). */
export function tsunagiMilestoneForStreak(streak: number): { poseId: string; cheer: string; ja: string } | null {
  if (streak === 3) {
    return { poseId: '017-thumbs-up', cheer: '3 Streak! Go, Monkey, go!', ja: '3れんぞく！いいぞ！' };
  }
  if (streak === 5) {
    return { poseId: '034-pom-poms', cheer: '5 Streak! Super Vine Combo!', ja: '5れんぞく！スーパーコンボ！' };
  }
  if (streak >= 10 && streak % 5 === 0) {
    return { poseId: '083-confetti-cheer', cheer: `${streak} Streak! Unstoppable Jungle Legend!`, ja: `${streak}れんぞく！無敵のジャングルマスター！` };
  }
  return null;
}

export interface RunOutcome {
  combo: number;
  maxCombo: number;
  scoreGain: number;
  shieldUsed: boolean;
  shieldLeft: number;
  awardPowerUp: PowerUpKind | null;
  perfect: boolean;
}

/** Pure answer resolution for unit questions & boss chase sprints. */
export function resolveMonkeyAnswer(params: {
  ok: boolean;
  combo: number;
  maxCombo: number;
  shields: number;
  answerMs: number;
  inBoss: boolean;
  level: 1 | 2 | 3;
}): RunOutcome {
  const { ok, combo, maxCombo, shields, answerMs, inBoss, level } = params;
  if (ok) {
    const nextCombo = combo + 1;
    const nextMax = Math.max(maxCombo, nextCombo);
    const perfect = answerMs <= 2800;
    const mult = nextCombo >= 10 ? 3 : nextCombo >= 5 ? 2 : nextCombo >= 3 ? 1.5 : 1;
    const base = (inBoss ? 160 : 100) + (level - 1) * 25 + (perfect ? 40 : 0);
    const scoreGain = Math.round(base * mult);
    const awardPowerUp: PowerUpKind | null =
      nextCombo === 2 ? 'shield' : nextCombo === 4 ? 'slow' : nextCombo > 4 && nextCombo % 3 === 0 ? (nextCombo % 6 === 0 ? 'shield' : 'slow') : null;
    return {
      combo: nextCombo,
      maxCombo: nextMax,
      scoreGain,
      shieldUsed: false,
      shieldLeft: shields + (awardPowerUp === 'shield' ? 1 : 0),
      awardPowerUp,
      perfect,
    };
  }
  if (shields > 0) {
    return {
      combo, // Banana Shield protects the combo streak!
      maxCombo,
      scoreGain: 0,
      shieldUsed: true,
      shieldLeft: shields - 1,
      awardPowerUp: null,
      perfect: false,
    };
  }
  return {
    combo: 0,
    maxCombo,
    scoreGain: 0,
    shieldUsed: false,
    shieldLeft: 0,
    awardPowerUp: null,
    perfect: false,
  };
}
