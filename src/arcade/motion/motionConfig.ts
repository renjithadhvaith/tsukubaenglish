/* 🎭 Chess Lesson Theatre: motion settings (Nov 2026).
   Every duration the theatre uses is here, in milliseconds at speed 1×. The timeline (lessonScript.ts) reads them when a
   lesson is compiled, so one lesson always has one fixed, deterministic schedule: nothing in the theatre runs on its own
   timer. Speed changes only how fast the single clock advances.
   Curves are measured, not "feel": pieces glide on a critically damped spring (damping ratio 1.0, no overshoot, 99 % of
   the way at the end of the move); Tsunagi's small bounce is an under-damped spring (damping ratio 0.8). */

export const MOTION = {
  /** an ordinary piece move */
  move: 450,
  /** the key move of a tactic (marked `key` in the lesson) */
  keyMove: 650,
  /** slow-motion moves are this many times longer (lesson 13 and the 🐢 speed) */
  slow: 2.4,
  /** a square highlight fading in */
  highlight: 300,
  /** an arrow drawing itself */
  arrow: 350,
  /** threatened pieces reacting (a small shake) */
  react: 650,
  /** a new position on the board (cross-fade) */
  scene: 500,
  /** x-ray: blockers becoming transparent */
  ghost: 350,
  /** board emphasis: the rest of the board dims */
  focus: 400,
  /** overlays fading away */
  clear: 180,
  /** reading time of a caption: base + per word, clamped */
  readBase: 1100,
  readPerWord: 240,
  readMin: 1500,
  readMax: 5200,
  /** the pause after a check or a capture so the student can see it */
  afterImpact: 350,
} as const;

/** playback speeds offered to the student (🐢 0.5× … 2×) */
export const SPEEDS = [0.5, 0.75, 1, 1.5, 2] as const;

/** how long a caption stays: a reading-time estimate (words), never shorter than readMin */
export function readMs(text: string): number {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(MOTION.readMin, Math.min(MOTION.readMax, MOTION.readBase + words * MOTION.readPerWord));
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** critically damped spring (damping ratio 1.0), normalised so glide(0) = 0 and glide(1) = 1 exactly. No overshoot. */
const W = 6.6; /* natural frequency in "move lengths": 99 % of the distance is covered at u = 1 before normalising */
const END = 1 - (1 + W) * Math.exp(-W);
export function glide(u: number): number {
  const x = clamp01(u);
  return (1 - (1 + W * x) * Math.exp(-W * x)) / END;
}

/** a spring step response x(τ) with damping ratio ζ and natural frequency ω (rad per second); τ in seconds.
    ζ = 0.8 gives Tsunagi's small bounce (about 1.5 % overshoot), ζ = 1.0 gives no overshoot. */
export function spring(tauSec: number, zeta = 0.8, omega = 14): number {
  const t = Math.max(0, tauSec);
  if (zeta >= 1) return 1 - (1 + omega * t) * Math.exp(-omega * t);
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t));
}

/** a fade from 0 to 1 that starts at t0 and lasts ms (instant when ms is 0) */
export function fadeIn(t: number, t0: number, ms: number): number {
  if (t < t0) return 0;
  return ms <= 0 ? 1 : clamp01((t - t0) / ms);
}

/** does the device ask for less motion? (the theatre then snaps pieces instead of gliding; the timeline stays the same) */
export function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
