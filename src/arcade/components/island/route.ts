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

/* ───────────────────────────────────────────────────────────────────────────────────────────────────────────
   🥾 Side trips (2026-11). The loop above is unchanged — it is tested to stay off the mountain and clear of the
   trees, and it still carries all the ordinary running. These are short errands Tsunagi leaves the loop for and
   comes back from: a bow at the torii, a sleep in the shade of a tree, and a climb up to the saddle between
   Nantai and Nyotai. Each path starts at the nearest point of the loop, so Tsunagi never teleports.
   The climb is routed up the east side of the plain, through the gap between the trees at (0.2, 1.4) and
   (3.7, 1.3), and onto the ridge: island/actor.ts puts its feet on terrainY(), which knows the mountain.   */

export type TripId = "torii" | "tree" | "peak" | "glide";

/** the loop position nearest a point (so a trip leaves from where Tsunagi already runs) */
function nearestU(p: P2): number {
  let bu = 0,
    bd = Infinity;
  for (let i = 0; i < 720; i++) {
    const u = i / 720,
      q = pointAt(u);
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) {
      bd = d;
      bu = u;
    }
  }
  return bu;
}

export type Trip = {
  id: TripId;
  /** where on the loop it leaves and rejoins */
  u: number;
  /** how long the walk is, one way (world units) */
  len: number;
  /** how long Tsunagi stays at the far end (ms) */
  stay: number;
  pts: P2[];
  cum: number[];
};

function makeTrip(id: TripId, targets: P2[], stay: number): Trip {
  const u = nearestU(targets[0]!);
  const w = [pointAt(u), ...targets];
  const n = w.length;
  const pts: P2[] = [];
  const per = 40;
  for (let i = 0; i < n - 1; i++)
    for (let s = 0; s < per; s++)
      pts.push(
        cr(
          w[Math.max(0, i - 1)]!,
          w[i]!,
          w[i + 1]!,
          w[Math.min(n - 1, i + 2)]!,
          s / per,
        ),
      );
  pts.push(w[n - 1]!);
  const cum = [0];
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  return { id, u, len: cum[cum.length - 1]!, stay, pts, cum };
}

export const TRIPS: Record<TripId, Trip> = {
  /* 🛐 a bow at the little red torii: stand in front of the gate, facing it */
  torii: makeTrip("torii", [[-2.95, 3.0], [-2.9, 2.95]], 3600),
  /* 😴 a sleep in the shade of the tree at (0.2, 1.4) */
  tree: makeTrip("tree", [[0.45, 2.3], [0.35, 2.02]], 7200),
  /* ⛰️ up to the saddle between Nantai and Nyotai, through the gap in the trees */
  peak: makeTrip(
    "peak",
    [
      [1.85, 2.45],
      [1.72, 1.5],
      [1.4, 0.6],
      [1.0, -0.3],
      [0.3, -1.0],
      [-0.5, -1.35],
    ],
    4200,
  ),
  /* 🪂 the same climb, but carried on over the crest and out of sight behind the mountain — where the wing is
     unfolded. From there Tsunagi does not walk back: it flies (see GLIDE). */
  glide: makeTrip(
    "glide",
    [
      [1.85, 2.45],
      [1.72, 1.5],
      [1.4, 0.6],
      [1.0, -0.3],
      [0.3, -1.0],
      [-0.55, -1.6],
      [-1.0, -2.3],
      [-1.2, -2.95],
    ].map(([a, b]) => [a, b] as P2),
    1900,
  ),
};

/* 🪂 The flight home. A 3-D path: up from behind the ridge, over the crest into view, then a long easy descent
   across the plain to the front of the island, where Tsunagi touches down back on the running loop.
   Points are [x, height, z]; the height is absolute, not above the ground, because for these few seconds
   Tsunagi is not standing on anything. */
export type P3 = [number, number, number];
const GLIDE_PTS: P3[] = [
  [-1.2, 1.5, -2.95],
  [-1.25, 2.55, -2.5],
  [-1.0, 3.25, -1.5],
  [-0.2, 3.35, -0.1],
  [0.9, 2.85, 1.3],
  [1.9, 2.0, 2.2],
  [2.6, 1.1, 2.7],
  [3.0, 0.0, 2.9],
];
const glideCum = (() => {
  const c = [0];
  for (let i = 1; i < GLIDE_PTS.length; i++) {
    const a = GLIDE_PTS[i - 1]!,
      b = GLIDE_PTS[i]!;
    c.push(c[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  return c;
})();
/** where the glide ends, as a position on the running loop, so Tsunagi lands and runs straight on */
export const GLIDE_END_U = nearestU([GLIDE_PTS[GLIDE_PTS.length - 1]![0], GLIDE_PTS[GLIDE_PTS.length - 1]![2]]);
/** the point at share s (0 = stepping off, 1 = touching down) of the flight */
export function glideAt(s: number): P3 {
  const total = glideCum[glideCum.length - 1]!;
  const d = Math.min(1, Math.max(0, s)) * total;
  let lo = 0;
  while (lo < glideCum.length - 2 && glideCum[lo + 1]! <= d) lo++;
  const a = GLIDE_PTS[lo]!,
    b = GLIDE_PTS[lo + 1]!,
    k = (d - glideCum[lo]!) / Math.max(1e-6, glideCum[lo + 1]! - glideCum[lo]!);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** the point at share s (0 = on the loop, 1 = at the far end) of a trip */
export function tripAt(t: Trip, s: number): P2 {
  const d = Math.min(1, Math.max(0, s)) * t.len;
  let lo = 0,
    hi = t.cum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (t.cum[m]! <= d) lo = m;
    else hi = m;
  }
  const a = t.pts[lo]!,
    b = t.pts[hi]!,
    k = (d - t.cum[lo]!) / Math.max(1e-6, t.cum[hi]! - t.cum[lo]!);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
/** unit direction of travel on a trip; back = walking home */
export function tripTangentAt(t: Trip, s: number, back = false): P2 {
  const e = 0.01,
    a = tripAt(t, s - e),
    b = tripAt(t, s + e);
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz) || 1;
  const k = back ? -1 : 1;
  return [(k * dx) / l, (k * dz) / l];
}

/* 🦊 Keeping out of Tsunagi's way (2026-11-09). Every point Tsunagi's feet can ever be on — the loop, the four
   errands, and the low end of the glide where it touches down — so the island's creatures can choose their spots
   away from it (scenery.ts) instead of being run through. */
const ALL_FEET: P2[] = (() => {
  const out: P2[] = [];
  for (let i = 0; i < 600; i++) out.push(pointAt(i / 600));
  (Object.keys(TRIPS) as TripId[]).forEach((id) => TRIPS[id].pts.forEach((p) => out.push(p)));
  for (let i = 0; i <= 80; i++) { const [x, y, z] = glideAt(i / 80); if (y < 0.9) out.push([x, z]); }
  return out;
})();
/** how far (x, z) is from anywhere Tsunagi can walk or land */
export function pathClearance(x: number, z: number): number {
  let best = Infinity;
  for (const p of ALL_FEET) { const d = (p[0] - x) * (p[0] - x) + (p[1] - z) * (p[1] - z); if (d < best) best = d; }
  return Math.sqrt(best);
}
