// @ts-nocheck -- checked by Learning Hub tests; three.js comes from the CDN at runtime (loadThree), so it has no types here
/* eslint-disable @typescript-eslint/no-explicit-any */
/* 🏝️ The island's scenery for the ⛰️ Tsukuba Stage (moved out of tsukubastage.tsx unchanged, 2026-11).
   A floating island with Mount Tsukuba's twin peaks (Nantai west, Nyotai east) in 紫峰 violet, rice paddies,
   round trees, a little red torii, clouds and the sun (moon in dark mode), plus the two lights.
   Built in the same order as before, so the seeded random (paddy colours, tree sizes) gives the same island.
   Returns the parts that move (peaks for the rise and the hop, trees for the ripple) and theme() for day / night. */
import { isNight, rng, type ClayKit } from "./kit";

/* forested lower slopes of Mount Tsukuba: a wide, low dome (lathe profile: [radius, height] as shares), centred at (0, -1.4) */
const DOME = [
  [1, 0],
  [0.86, 0.16],
  [0.68, 0.36],
  [0.5, 0.56],
  [0.34, 0.74],
  [0.2, 0.88],
  [0.09, 0.97],
  [0, 1],
];
const DOME_R = 5.8,
  DOME_H = 1.3,
  DOME_Z = -1.4;
/** height of the ground at (x, z) on the island top (the dome's smooth profile, before the clay dents); 0 on the flat plain */
export function groundY(x: number, z: number): number {
  const r = Math.hypot(x, z - DOME_Z) / DOME_R;
  if (r >= 1) return 0;
  for (let i = 0; i < DOME.length - 1; i++) {
    const [r0, h0] = DOME[i],
      [r1, h1] = DOME[i + 1];
    if (r <= r0 && r >= r1) return DOME_H * (h1 + (h0 - h1) * ((r - r1) / (r0 - r1)));
  }
  return DOME_H;
}

/** where the round trees stand (x, z); their crowns are 0.42 … 0.64 wide (radius), the trunks 0.12 */
export const TREE_SPOTS: [number, number][] = [
  [-5.2, 0.6],
  [-4.4, -1.8],
  [-3.6, 1.4],
  [4.6, 0.4],
  [5.3, -1.4],
  [3.7, 1.3],
  [-2.9, -3.6],
  [3.1, -3.5],
  [-5.6, -0.7],
  [5.8, 1.1],
  [0.2, 1.4],
  [-1.4, 1.7],
];
/** the torii: centre, turn, and half its width (the top beam is 1.25 long) */
export const TORII = { x: -2.9, z: 2.2, turn: 0.35, half: 0.63 };
/** the mountain's ridge stands on x −5.2 … 5.2, z −3.9 … 1.1 (its foot); the island top is a circle of radius 7.4 */
export const RIDGE = { x: 5.2, zFront: 1.1 },
  ISLAND_R = 7.4;

export type TreeState = { o: any; d: number; v: number; s: number; at: number };
export type Scenery = {
  island: any;
  sky: any;
  peaks: any[];
  trees: TreeState[];
  torii: any;
  theme: () => void;
};

export function buildScenery(T: any, scene: any, kit: ClayKit): Scenery {
  const { M, mesh, lumpy, keep } = kit;
  const hemi = new T.HemisphereLight(0xffffff, 0x9fd3b0, 1.25);
  scene.add(hemi);
  const sunL = new T.DirectionalLight(0xfff1dc, 1.7);
  sunL.position.set(-7, 11, 9);
  scene.add(sunL);

  const island = new T.Group();
  scene.add(island);
  /* the floating island: green top, clay-coloured earth underneath */
  mesh(
    lumpy(new T.CylinderGeometry(7.4, 6.9, 1.0, 16, 1), 0.35, 1, false),
    M(0x9edc9a),
    0,
    -0.5,
    0,
    island,
  );
  mesh(
    lumpy(new T.CylinderGeometry(6.9, 3.6, 2.2, 14, 2), 0.5, 2, false),
    M(0xe7b98c),
    0,
    -2.1,
    0,
    island,
  );
  mesh(
    lumpy(new T.CylinderGeometry(3.6, 0.6, 1.8, 10, 1), 0.4, 3, false),
    M(0xd9a273),
    0,
    -4.1,
    0,
    island,
  );

  /* Mount Tsukuba (紫峰 = "the purple peak"), as seen from Tsukuba city in the south: a long, low violet ridge on
     forested lower slopes. West (left) Nantai-san 871 m: a rounded hump. A shallow saddle (Miyukigahara) just east of it.
     East (right) Nyotai-san 877 m: the higher, sharper top, with a steep east face and a long tail down to the plain.
     Both pieces stand on their own base at y=0, so the rise and the hop (which scale peaks[] upward) keep working. */
  const peaks: any[] = [];
  peaks.push(
    mesh(
      lumpy(
        new T.LatheGeometry(
          DOME.map(([a, b]) => new T.Vector2(a * DOME_R, b * DOME_H)),
          13,
        ),
        0.4,
        11,
      ),
      M(0x7fcb98),
      0,
      0,
      DOME_Z,
      island,
    ),
  );
  /* the ridge line, west → east: [position −1…1, height as a share of Nyotai] */
  const PROFILE = [
    [-1, 0],
    [-0.74, 0.32],
    [-0.5, 0.58],
    [-0.36, 0.72],
    [-0.26, 0.78],
    [-0.16, 0.74],
    [-0.1, 0.72] /* Nantai, saddle */,
    [0.04, 0.85],
    [0.16, 0.97],
    [0.2, 1],
    [0.25, 0.93],
    [0.32, 0.8],
    [0.53, 0.58],
    [0.79, 0.3],
    [1, 0],
  ]; /* Nyotai, steep east face, long tail */
  const L = 5.2,
    DZ = 2.5,
    HMAX = 2.6,
    NZ = 8,
    STEPS = 2; /* about 4 : 1, long and low like the real mountain; coarse facets = clay */
  const cr = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t * t * t);
  const P = (i: number) => PROFILE[Math.max(0, Math.min(PROFILE.length - 1, i))];
  const cols: number[][] = []; /* smooth (Catmull-Rom) ridge through the profile points */
  for (let k = 0; k < PROFILE.length - 1; k++)
    for (let s = 0; s < STEPS; s++) {
      const t = s / STEPS;
      cols.push([
        cr(P(k - 1)[0], P(k)[0], P(k + 1)[0], P(k + 2)[0], t),
        Math.max(0, cr(P(k - 1)[1], P(k)[1], P(k + 1)[1], P(k + 2)[1], t)),
      ]);
    }
  cols.push(PROFILE[PROFILE.length - 1]);
  const west = new T.Color(0xa28de8),
    east = new T.Color(0x8f79dd); /* Nantai a little lighter, Nyotai a little deeper */
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  cols.forEach(([u, h]) => {
    const c = west.clone().lerp(east, (u + 1) / 2);
    for (let j = 0; j <= NZ; j++) {
      const t = (j / NZ) * 2 - 1; /* rounded north–south cross-section, 0 at the foot */
      pos.push(u * L, HMAX * h * Math.pow(Math.max(0, 1 - t * t), 0.6), t * DZ);
      col.push(c.r, c.g, c.b);
    }
  });
  for (let i = 0; i < cols.length - 1; i++)
    for (let j = 0; j < NZ; j++) {
      const a = i * (NZ + 1) + j,
        b = a + NZ + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1); /* faces point up */
    }
  const ridge = new T.BufferGeometry();
  ridge.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  ridge.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  ridge.setIndex(idx);
  const ridgeM = keep(
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 1,
      metalness: 0,
    }),
  );
  peaks.push(mesh(lumpy(ridge, 0.06, 12), ridgeM, 0, 0, -1.4, island));

  /* rice paddies on the Tsukuba plain, in front of the mountain */
  const padC = [0x9adb7e, 0xc6e98c, 0xf2d46b, 0xb2e27f];
  const R = rng(7);
  for (let gx = -4; gx <= 4; gx++)
    for (let gz = 0; gz < 3; gz++) {
      const x = gx * 1.05 + (gz % 2) * 0.3,
        z = 2.4 + gz * 1.0;
      if (Math.hypot(x, z) > 6.3) continue;
      mesh(
        new T.BoxGeometry(0.92, 0.08, 0.84),
        M(padC[Math.floor(R() * padC.length)]),
        x,
        0.04,
        z,
        island,
      );
    }
  /* round clay trees that hop after the peaks */
  const trees: TreeState[] = [];
  const treeC = [0x4fb47a, 0x63c38a, 0x3fa56e, 0x7bd08f];
  TREE_SPOTS.forEach(([x, z], i) => {
    const g = new T.Group();
    g.position.set(x, 0, z);
    island.add(g);
    mesh(new T.CylinderGeometry(0.09, 0.12, 0.45, 6), M(0x9a6a45), 0, 0.22, 0, g);
    const s = 0.42 + R() * 0.22;
    mesh(new T.IcosahedronGeometry(s, 0), M(treeC[i % treeC.length]), 0, 0.45 + s * 0.85, 0, g);
    trees.push({ o: g, d: Math.hypot(x, z + 1.4), v: 0, s: 1, at: 0 });
  });
  /* a little red torii, like the gate on the way up to Tsukubasan Shrine */
  const torii = new T.Group();
  torii.position.set(TORII.x, 0, TORII.z);
  torii.rotation.y = TORII.turn;
  island.add(torii);
  const red = M(0xe8473b);
  mesh(new T.CylinderGeometry(0.07, 0.08, 1.0, 8), red, -0.42, 0.5, 0, torii);
  mesh(new T.CylinderGeometry(0.07, 0.08, 1.0, 8), red, 0.42, 0.5, 0, torii);
  mesh(new T.BoxGeometry(1.25, 0.11, 0.16), red, 0, 1.04, 0, torii);
  mesh(new T.BoxGeometry(1.0, 0.07, 0.1), M(0x2b2b3a), 0, 0.82, 0, torii);

  /* clouds and the sun / moon */
  const sky = new T.Group();
  scene.add(sky);
  const cloudM = M(0xffffff, 0x2a2f40);
  const cloud = (x: number, y: number, z: number, s: number) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    sky.add(g);
    [
      [0, 0, 0, 0.7],
      [0.65, -0.1, 0.1, 0.5],
      [-0.6, -0.12, 0, 0.48],
      [0.2, 0.25, -0.1, 0.45],
    ].forEach(([a, b, c, r]) => mesh(new T.IcosahedronGeometry(r, 1), cloudM, a, b, c, g));
    return g;
  };
  cloud(-5.8, 5.6, -2, 1.1);
  cloud(4.2, 5.0, -3.5, 0.9);
  cloud(-1.4, 6.6, -5, 0.8);
  const sunM = M(0xffd45c, 0xffb800);
  mesh(new T.IcosahedronGeometry(0.75, 1), sunM, 5.4, 6.6, -4.5, sky);

  const theme = () => {
    const n = isNight();
    hemi.color.set(n ? 0x9aa6ff : 0xffffff);
    hemi.groundColor.set(n ? 0x1d2a55 : 0x9fd3b0);
    hemi.intensity = n ? 0.75 : 1.25;
    sunL.color.set(n ? 0xb9c4ff : 0xfff1dc);
    sunL.intensity = n ? 0.7 : 1.7;
    sunM.color.set(n ? 0xf2f0ff : 0xffd45c);
    sunM.emissive.set(n ? 0xc9ccff : 0xffb800);
    cloudM.color.set(n ? 0xc9d0f2 : 0xffffff);
    cloudM.emissive.set(n ? 0x101530 : 0x2a2f40);
  };
  theme();

  return { island, sky, peaks, trees, torii, theme };
}
