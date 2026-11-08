/* 🗺️ The island Tsunagi's running route (Stage 3 correction, 2026-11). Pure maths, tested in route.test.ts.
   A closed, smooth loop on the walkable plain in front of the mountain, laid out around the real obstacles
   (scenery.ts: TREE_SPOTS, TORII, RIDGE): it passes in front of the trees and the torii, never between the torii and
   its neighbouring tree (too narrow), never onto the ridge, and stays well inside the island's edge.
   pointAt(u) / tangentAt(u) use even spacing along the path (arc length), so the speed is steady. */

/* waypoints (x, z), clockwise seen from above; the first is where Tsunagi first appears (front right) */
export const WAYPOINTS: [number, number][] = [
  [3.0, 2.9],
  [1.4, 2.75],
  [-0.4, 2.95],
  [-1.9, 3.35],
  [-3.3, 3.75],
  [-4.15, 3.95],
  [-4.35, 4.5],
  [-3.85, 4.95],
  [-3.0, 5.3],
  [-1.0, 5.45],
  [1.6, 5.35],
  [3.6, 4.6],
  [4.4, 3.6],
];

const N = 480; /* samples along the loop */
type P2 = [number, number];
/* centripetal Catmull-Rom between p1 and p2 (no loops or overshoot at sharp corners) */
function cr(p0: P2, p1: P2, p2: P2, p3: P2, t: number): P2 {
  const d = (a: P2, b: P2) => Math.max(1e-4, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
  const t0 = 0,
    t1 = t0 + d(p0, p1),
    t2 = t1 + d(p1, p2),
    t3 = t2 + d(p2, p3);
  const tt = t1 + (t2 - t1) * t;
  const L = (a: P2, b: P2, ta: number, tb: number): P2 => {
    const k = (tt - ta) / (tb - ta);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  };
  const a1 = L(p0, p1, t0, t1),
    a2 = L(p1, p2, t1, t2),
    a3 = L(p2, p3, t2, t3);
  const b1 = L(a1, a2, t0, t2),
    b2 = L(a2, a3, t1, t3);
  return L(b1, b2, t1, t2);
}

const pts: P2[] = [];
const cum: number[] = [0];
(() => {
  const W = WAYPOINTS,
    n = W.length,
    per = Math.ceil(N / n);
  for (let i = 0; i < n; i++)
    for (let s = 0; s < per; s++)
      pts.push(cr(W[(i - 1 + n) % n]!, W[i]!, W[(i + 1) % n]!, W[(i + 2) % n]!, s / per));
  pts.push(pts[0]!);
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
})();
/** length of the loop (world units) */
export const LOOP_LEN = cum[cum.length - 1]!;

/** the point at share u (0 … 1, wraps) of the way round */
export function pointAt(u: number): P2 {
  const s = (((u % 1) + 1) % 1) * LOOP_LEN;
  let lo = 0,
    hi = cum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (cum[m]! <= s) lo = m;
    else hi = m;
  }
  const a = pts[lo]!,
    b = pts[hi]!,
    k = (s - cum[lo]!) / Math.max(1e-6, cum[hi]! - cum[lo]!);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
/** unit direction of travel at u */
export function tangentAt(u: number): P2 {
  const e = 0.002,
    a = pointAt(u - e),
    b = pointAt(u + e);
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz) || 1;
  return [dx / l, dz / l];
}
