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

/* The ridge line of Mount Tsukuba, west → east: [position −1 … 1, height as a share of Nyotai].
   Kept at module scope (2026-11) so terrainY() below can read exactly the same curve the mesh is built from —
   that is what lets the island's Tsunagi walk up the mountain and stand on the saddle between the two peaks.
   BLENDER/comic.py has the identical table (MT_PROFILE): change both together. */
const PROFILE: number[][] = [
  [-1, 0], [-0.74, 0.32], [-0.5, 0.58], [-0.36, 0.72], [-0.26, 0.78], [-0.16, 0.74], [-0.1, 0.72],
  [0.04, 0.85], [0.16, 0.97], [0.2, 1], [0.25, 0.93], [0.32, 0.8], [0.53, 0.58], [0.79, 0.3], [1, 0],
];
const RIDGE_L = 5.2, RIDGE_DZ = 2.5, RIDGE_H = 2.6, RIDGE_Z = -1.4, NZ = 8, STEPS = 2;
const cr = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const P = (i: number) => PROFILE[Math.max(0, Math.min(PROFILE.length - 1, i))]!;
/** the smooth ridge line, sampled evenly: [position −1 … 1, height 0 … 1] */
const COLS: number[][] = (() => {
  const out: number[][] = [];
  for (let k = 0; k < PROFILE.length - 1; k++)
    for (let s = 0; s < STEPS; s++) {
      const t = s / STEPS;
      out.push([
        cr(P(k - 1)[0]!, P(k)[0]!, P(k + 1)[0]!, P(k + 2)[0]!, t),
        Math.max(0, cr(P(k - 1)[1]!, P(k)[1]!, P(k + 1)[1]!, P(k + 2)[1]!, t)),
      ]);
    }
  out.push(PROFILE[PROFILE.length - 1]!);
  return out;
})();
/** height of the violet ridge at (x, z); 0 off the ridge. Same formula as the mesh's vertices. */
export function ridgeY(x: number, z: number): number {
  const u = x / RIDGE_L, t = (z - RIDGE_Z) / RIDGE_DZ;
  if (Math.abs(u) >= 1 || Math.abs(t) >= 1) return 0;
  let h = 0;
  for (let i = 0; i < COLS.length - 1; i++) {
    const [u0, h0] = COLS[i] as [number, number], [u1, h1] = COLS[i + 1] as [number, number];
    if (u >= u0 && u <= u1) { h = h0 + (h1 - h0) * ((u - u0) / Math.max(1e-6, u1 - u0)); break; }
  }
  return RIDGE_H * h * Math.pow(Math.max(0, 1 - t * t), 0.6);
}
/** how high the island is at (x, z): the forested dome, or the violet ridge where that is higher.
    This is what Tsunagi's feet stand on, so it can walk off the plain and up the mountain. */
export function terrainY(x: number, z: number): number {
  return Math.max(groundY(x, z), ridgeY(x, z));
}

export type TreeState = { o: any; d: number; v: number; s: number; at: number };
/** 🐉 the little clay dragons that cross the sky above the peaks now and then */
export type Dragons = {
  /** Move them on; true while at least one is in the air, so the stage keeps drawing. Pass awake=false once
      Tsunagi has settled into its nap: a dragon already in the air finishes its crossing, but no new one sets
      off, so the stage can stop drawing exactly as it did before (the nap is the battery saver). */
  update: (now: number, awake?: boolean) => boolean;
  theme: (night: boolean) => void;
};
/** 🦊 the island's little residents: they bob and twitch, but never keep the stage drawing on their own */
/** one tappable creature: its group in the scene, which tale it tells, and a small reaction when it is tapped */
export type CritterActor = { key: string; root: any; greet: (now: number) => void };
export type Critters = {
  update: (now: number) => void;
  theme: (night: boolean) => void;
  /** every creature's group, for the stage's tap test (tsukubastage.tsx) */
  actors: CritterActor[];
};
export type Scenery = {
  island: any;
  sky: any;
  peaks: any[];
  trees: TreeState[];
  torii: any;
  dragons: Dragons;
  critters: Critters;
  theme: () => void;
};

/* 🐉 Dragons over Mount Tsukuba (2026-11). The same sleepy lilac dragon family as Murasaki in 📖 Tsunagi's Day,
   so the island and the comic share one world. Each one crosses the sky on its own schedule, every 14–30 s, and
   takes about nine seconds to cross; in between, nothing of theirs moves and the stage can stop drawing. They are
   deliberately far away and small, behind the peaks, so they never pull attention from Tsunagi.
   Like Tsunagi they move in stop motion: the stage hands them the quantised 12-a-second clock. */
function buildDragons(T: any, scene: any, kit: ClayKit, rnd: () => number): Dragons {
  const { M, mesh, lumpy } = kit;
  const skin = M(0x8f72d8);
  const belly = M(0xc3aef0);
  const wingM = M(0xa78ce4);
  const sky = new T.Group();
  scene.add(sky);

  const one = (size: number) => {
    const g = new T.Group();
    g.visible = false;
    sky.add(g);
    /* nose at −Z. Body, a neck that lifts the head, a snout, two horns, and a tail of shrinking lumps. */
    mesh(lumpy(new T.IcosahedronGeometry(0.3, 1), 0.03, 31), skin, 0, 0, 0.12, g).scale.set(1, 0.8, 1.9);
    mesh(new T.IcosahedronGeometry(0.2, 1), belly, 0, -0.13, 0.12, g).scale.set(0.78, 0.5, 1.55);
    mesh(new T.IcosahedronGeometry(0.15, 1), skin, 0, 0.1, -0.4, g).scale.set(0.9, 0.9, 1.5);  /* neck */
    mesh(lumpy(new T.IcosahedronGeometry(0.2, 1), 0.025, 32), skin, 0, 0.21, -0.66, g);         /* head */
    mesh(new T.IcosahedronGeometry(0.11, 1), skin, 0, 0.17, -0.86, g).scale.set(0.9, 0.7, 1.4); /* snout */
    [-1, 1].forEach((sx) => {
      const h = mesh(new T.ConeGeometry(0.045, 0.22, 5), skin, sx * 0.1, 0.35, -0.6, g);
      h.rotation.set(-0.45, 0, -sx * 0.35);
    });
    for (let i = 0; i < 5; i++)
      mesh(new T.IcosahedronGeometry(0.16 - i * 0.028, 0), skin, 0, 0.03 + i * 0.035, 0.5 + i * 0.25, g);
    /* a flat clay wing each side, hinged at the shoulder. ConeGeometry with three segments and almost no height
       is a thin triangular blade lying flat; turned a quarter turn it points straight out from the body. */
    const wings = [-1, 1].map((sx) => {
      const w = new T.Group();
      w.position.set(sx * 0.14, 0.14, 0.02);
      g.add(w);
      const blade = mesh(new T.ConeGeometry(0.52, 0.07, 3), wingM, sx * 0.44, 0, 0.06, w);
      blade.rotation.y = -sx * Math.PI * 0.5;
      blade.scale.set(1, 1, 1.15);
      return w;
    });
    return { g, wings, size };
  };

  const fleet = [one(1.0), one(0.78), one(0.62)].map((d, i) => ({
    ...d,
    at: -1,
    next: 2600 + i * 5200 + rnd() * 5000,
    dur: 0,
    from: [0, 0, 0] as number[],
    to: [0, 0, 0] as number[],
    bob: 0,
    beat: 0,
  }));

  const launch = (d: (typeof fleet)[number], now: number) => {
    const east = rnd() < 0.5;                       /* which way across the sky */
    const y = 5.4 + rnd() * 2.6;
    const z = -7.5 + rnd() * 3.4;                   /* always behind the peaks */
    const far = 15 + rnd() * 3;
    d.from = [east ? -far : far, y, z];
    d.to = [east ? far : -far, y + (rnd() - 0.5) * 1.2, z + (rnd() - 0.5) * 2];
    d.dur = 8000 + rnd() * 5000;
    d.bob = 0.3 + rnd() * 0.45;
    d.beat = 2.1 + rnd() * 1.1;                     /* wing beats a second */
    d.at = now;
    d.g.visible = true;
    d.g.scale.setScalar(d.size * (0.5 + rnd() * 0.25));
  };

  const update = (now: number, awake = true) => {
    let flying = false;
    fleet.forEach((d) => {
      if (d.at < 0) {
        if (awake && now >= d.next) launch(d, now);
        else return;
      }
      const k = (now - d.at) / d.dur;
      if (k >= 1) {
        d.at = -1;
        d.g.visible = false;
        d.next = now + 14000 + rnd() * 16000;
        return;
      }
      flying = true;
      const x = d.from[0]! + (d.to[0]! - d.from[0]!) * k;
      const y = d.from[1]! + (d.to[1]! - d.from[1]!) * k + Math.sin(k * Math.PI * 3) * d.bob;
      const z = d.from[2]! + (d.to[2]! - d.from[2]!) * k;
      d.g.position.set(x, y, z);
      /* nose into the direction of travel, and bank a little as it bobs */
      const dx = d.to[0]! - d.from[0]!;
      d.g.rotation.set(Math.cos(k * Math.PI * 3) * -0.18, dx > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
      const flap = Math.sin((now - d.at) / 1000 * d.beat * Math.PI * 2);
      /* index 0 is the left wing (−X): a positive turn about Z would push it DOWN, so it takes the minus */
      d.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.32 + flap * 0.62)));
    });
    return flying;
  };
  const theme = (night: boolean) => {
    skin.color.set(night ? 0x5b4b94 : 0x8f72d8);
    belly.color.set(night ? 0x8277b8 : 0xc3aef0);
    wingM.color.set(night ? 0x6d5aa8 : 0xa78ce4);
  };
  return { update, theme };
}

/* 🦊🐇🐦 The island's residents (2026-11). Small clay creatures from Japanese folklore, set around the island
   where a child's eye will find them: a fox at the torii (the shrine's messenger), two moon rabbits on the
   slope, a tanuki peeping from the trees, and a pair of sparrows. They breathe and twitch — a slow bob, an ear
   flick, a tail sway — but they NEVER report themselves as busy, so they cost nothing: they move while the
   stage is already drawing for Tsunagi and freeze with it during the nap. */
function buildCritters(T: any, scene: any, island: any, kit: ClayKit): Critters {
  const { M, mesh, lumpy } = kit;
  const fox = M(0xe08a3c), foxPale = M(0xfbe6cf), ink = M(0x2a2336);
  const bun = M(0xf4f1ff), bunIn = M(0xf2a6b8);
  const tanu = M(0x8a5a36), tanuDk = M(0x3b2a20), tanuPale = M(0xe7cfa6);
  const bird = M(0x6d7fa8), birdPale = M(0xf2e6c8);
  const parts: { o: any; k: number; r: number }[] = []; /* k = how fast it bobs, r = how far */

  const eyes = (g: any, y: number, z: number, dx: number, r = 0.035) =>
    [-1, 1].forEach((sx) => mesh(new T.SphereGeometry(r, 8, 6), ink, sx * dx, y, z, g));
  /** a little clay smile (half a ring of ink) on the front of a face; the models face −Z */
  const smile = (g: any, y: number, z: number, r = 0.022) => {
    const m = mesh(new T.TorusGeometry(r, r * 0.3, 5, 10, Math.PI), ink, 0, y, z, g);
    m.rotation.z = Math.PI; /* the lower half of the ring: a smile */
    return m;
  };
  /** a small rounded paw or foot */
  const paw = (g: any, mat: any, x: number, y: number, z: number, r: number, long = 1.4) =>
    mesh(new T.SphereGeometry(r, 7, 6), mat, x, y, z, g).scale.set(1, 0.6, long);

  /* 🦊 the shrine fox: sitting, tall ears, a big brush of a tail */
  const kitsune = (x: number, z: number, turn: number) => {
    const g = new T.Group();
    g.position.set(x, terrainY(x, z), z);  /* sitting on the slope, not sunk into it */
    g.rotation.y = turn;
    island.add(g);
    mesh(lumpy(new T.SphereGeometry(0.17, 10, 8), 0.02, 41), fox, 0, 0.17, 0, g).scale.set(1, 1.25, 0.9);
    mesh(new T.SphereGeometry(0.12, 10, 8), fox, 0, 0.4, -0.02, g);
    mesh(new T.SphereGeometry(0.07, 8, 6), foxPale, 0, 0.37, -0.11, g).scale.set(1, 0.8, 1.2);
    eyes(g, 0.42, -0.1, 0.05);
    mesh(new T.SphereGeometry(0.018, 7, 6), ink, 0, 0.385, -0.17, g); /* nose */
    smile(g, 0.35, -0.165, 0.024);
    [-1, 1].forEach((sx) => paw(g, fox, sx * 0.065, 0.03, -0.12, 0.045));
    [-1, 1].forEach((sx) => {
      const e = mesh(new T.ConeGeometry(0.055, 0.14, 4), fox, sx * 0.08, 0.52, 0.01, g);
      e.rotation.z = -sx * 0.25;
    });
    const tail = new T.Group();
    tail.position.set(0, 0.16, 0.14);
    g.add(tail);
    mesh(lumpy(new T.SphereGeometry(0.1, 10, 8), 0.02, 42), fox, 0, 0.06, 0.12, tail).scale.set(1, 1.1, 1.8);
    mesh(new T.SphereGeometry(0.07, 8, 6), foxPale, 0, 0.1, 0.27, tail);
    parts.push({ o: tail, k: 0.0016, r: 0.3 });
    return g;
  };
  /* 🐇 moon rabbits */
  const rabbit = (x: number, z: number, turn: number) => {
    const g = new T.Group();
    g.position.set(x, terrainY(x, z), z);  /* sitting on the slope, not sunk into it */
    g.rotation.y = turn;
    island.add(g);
    mesh(lumpy(new T.SphereGeometry(0.13, 10, 8), 0.015, 43), bun, 0, 0.13, 0, g).scale.set(1, 1.1, 1.2);
    mesh(new T.SphereGeometry(0.09, 10, 8), bun, 0, 0.29, -0.06, g);
    eyes(g, 0.3, -0.13, 0.04, 0.028);
    mesh(new T.SphereGeometry(0.013, 6, 5), bunIn, 0, 0.275, -0.15, g); /* pink nose */
    smile(g, 0.255, -0.142, 0.018);
    [-1, 1].forEach((sx) => paw(g, bun, sx * 0.075, 0.025, -0.02, 0.05, 1.9)); /* long hind feet */
    [-1, 1].forEach((sx) => paw(g, bun, sx * 0.042, 0.03, -0.13, 0.03, 1.2));  /* little front paws */
    const ears = new T.Group();
    ears.position.set(0, 0.34, -0.04);
    g.add(ears);
    [-1, 1].forEach((sx) => {
      const e = mesh(new T.SphereGeometry(0.035, 7, 6), bun, sx * 0.05, 0.09, 0, ears);
      e.scale.set(1, 2.6, 0.7);
      e.rotation.z = -sx * 0.2;
      const i = mesh(new T.SphereGeometry(0.02, 6, 5), bunIn, sx * 0.05, 0.1, -0.02, ears);
      i.scale.set(1, 2.2, 0.6);
      i.rotation.z = -sx * 0.2;
    });
    mesh(new T.SphereGeometry(0.05, 7, 6), bun, 0, 0.12, 0.13, g);
    parts.push({ o: ears, k: 0.0022, r: 0.22 });
    parts.push({ o: g, k: 0.0011, r: 0.07 });
    return g;
  };
  /* 🦝 a tanuki peeping out, a leaf on its head like Pon's */
  const tanuki = (x: number, z: number, turn: number) => {
    const g = new T.Group();
    g.position.set(x, terrainY(x, z), z);  /* sitting on the slope, not sunk into it */
    g.rotation.y = turn;
    island.add(g);
    mesh(lumpy(new T.SphereGeometry(0.17, 10, 8), 0.02, 44), tanu, 0, 0.16, 0, g).scale.set(1, 1.05, 0.95);
    mesh(new T.SphereGeometry(0.11, 8, 6), tanuPale, 0, 0.14, -0.1, g).scale.set(0.8, 0.9, 0.8);
    mesh(lumpy(new T.SphereGeometry(0.14, 10, 8), 0.015, 45), tanu, 0, 0.36, -0.03, g);
    [-1, 1].forEach((sx) => {
      mesh(new T.SphereGeometry(0.07, 8, 6), tanuDk, sx * 0.06, 0.38, -0.11, g).scale.set(1.1, 0.8, 0.6);
      mesh(new T.SphereGeometry(0.03, 7, 6), ink, sx * 0.06, 0.38, -0.14, g);
      mesh(new T.SphereGeometry(0.05, 7, 6), tanuDk, sx * 0.12, 0.48, 0.0, g);
    });
    mesh(new T.SphereGeometry(0.07, 8, 6), tanuPale, 0, 0.31, -0.13, g).scale.set(1, 0.7, 0.8);
    mesh(new T.SphereGeometry(0.02, 7, 6), ink, 0, 0.325, -0.185, g); /* nose */
    smile(g, 0.29, -0.18, 0.026);
    [-1, 1].forEach((sx) => paw(g, tanuDk, sx * 0.07, 0.03, -0.13, 0.045));
    const leaf = mesh(new T.SphereGeometry(0.06, 7, 6), M(0x4fb47a), 0.02, 0.52, -0.02, g);
    leaf.scale.set(1.3, 0.25, 0.9);
    const tail = new T.Group();
    tail.position.set(0.02, 0.14, 0.16);
    g.add(tail);
    for (let i = 0; i < 3; i++)
      mesh(new T.SphereGeometry(0.06 - i * 0.01, 7, 6), i % 2 ? tanuDk : tanu, 0, i * 0.04, 0.07 + i * 0.09, tail);
    parts.push({ o: tail, k: 0.0019, r: 0.35 });
    return g;
  };
  /* 🐦 sparrows */
  const sparrow = (x: number, y: number, z: number, turn: number) => {
    const g = new T.Group();
    g.position.set(x, terrainY(x, z) + y, z);
    g.rotation.y = turn;
    island.add(g);
    mesh(new T.SphereGeometry(0.075, 8, 6), bird, 0, 0.075, 0, g).scale.set(1, 1, 1.35);
    mesh(new T.SphereGeometry(0.045, 8, 6), birdPale, 0, 0.06, -0.06, g);
    mesh(new T.SphereGeometry(0.055, 8, 6), bird, 0, 0.14, -0.04, g);
    eyes(g, 0.155, -0.08, 0.03, 0.018);
    mesh(new T.ConeGeometry(0.018, 0.05, 4), M(0xe8b24a), 0, 0.135, -0.1, g).rotation.x = -Math.PI / 2;
    mesh(new T.SphereGeometry(0.05, 7, 6), bird, 0, 0.08, 0.1, g).scale.set(0.5, 0.4, 1.6);
    parts.push({ o: g, k: 0.0038, r: 0.1 });
    return g;
  };

  /* A shade under half Tsunagi's height, so a child can see what each one is without them stealing the scene.
     Each one is built facing −Z, and the student is at +Z, so every turn is about half a circle: the creatures
     look out at the class rather than showing it their tails. */
  type Wanderer = { key: string; g: any; hx: number; hz: number; r: number; speed: number; hop: number; air: number; home: number;
    x: number; z: number; tx: number; tz: number; turn: number; t0: number; dur: number; rest: number; face: number; greetT: number };
  const walkers: Wanderer[] = [];
  const add = (key: string, g: any, r: number, speed: number, hop: number, air: number) => {
    const w: Wanderer = { key, g, hx: g.position.x, hz: g.position.z, r, speed, hop, air, home: g.rotation.y,
      x: g.position.x, z: g.position.z, tx: g.position.x, tz: g.position.z, turn: g.rotation.y, t0: 0, dur: 0, rest: 1200 + Math.random() * 4000, face: g.rotation.y, greetT: 0 };
    walkers.push(w); return w;
  };
  const pickSpot = (w: Wanderer, now: number) => {
    const a = Math.random() * 6.2832, d = w.r * (0.35 + Math.random() * 0.65);
    w.tx = w.hx + Math.cos(a) * d; w.tz = w.hz + Math.sin(a) * d;
    const dist = Math.hypot(w.tx - w.x, w.tz - w.z);
    w.dur = Math.max(420, (dist / w.speed) * 1000); w.t0 = now;
    w.turn = Math.atan2(w.tx - w.x, w.tz - w.z) + Math.PI; /* the models are built facing −Z */
  };
  const actors: CritterActor[] = [];

  /** turn to the class and bob: the creature's answer to a tap */
  const greetOf = (w: Wanderer) => (now: number) => { w.greetT = now; w.rest = Math.max(w.rest, 1); w.dur = 0; w.tx = w.x; w.tz = w.z; };

  const F = Math.PI;
  const place = (key: string, g: any, scale: number, r: number, speed: number, hop: number, air: number) => {
    g.scale.setScalar(scale); g.userData.sy = g.scale.y; g.userData.critter = key;
    actors.push({ key, root: g, greet: greetOf(add(key, g, r, speed, hop, air)) });
  };
  place('fox', kitsune(-2.05, 2.5, F - 0.55), 1.45, 0.75, 0.5, 0, 0);
  place('rabbit', rabbit(2.4, 1.3, F + 0.3), 1.5, 0.85, 0.8, 0.12, 0);
  place('rabbit', rabbit(2.9, 1.0, F - 0.25), 1.35, 0.8, 0.75, 0.1, 0);
  place('tanuki', tanuki(-4.35, 1.15, F - 0.75), 1.45, 0.7, 0.45, 0, 0);
  place('sparrow', sparrow(4.4, 0, 2.3, F + 0.8), 1.5, 1.0, 1.1, 0, 0.35);
  place('sparrow', sparrow(-0.95, 0, 6.1, F - 0.5), 1.5, 0.9, 1.0, 0, 0.3);

  parts.forEach((p) => (p.o.userData.y0 = p.o.position.y));

  /* 🚶 Going about their day (2026-11). Each creature wanders inside a small circle around the spot it was
     built on, in the same stop-motion clock as Tsunagi: a rabbit hops (a real arc, ears laid back), a fox and a
     tanuki pad along the ground, a sparrow flutters low and lands. Between walks they rest for a few seconds and
     just breathe. Nothing here ever reports itself as busy, so the island still goes quiet during the nap.
     A tap makes the one you touched turn to the class and do a little greeting hop. */
  const update = (now: number) => {
    parts.forEach((p, i) => {
      const a = Math.sin(now * p.k + i * 1.7);
      p.o.rotation.x = a * p.r * 0.5;                      /* a slow nod, an ear flick, a tail sway */
      p.o.position.y = p.o.userData.y0 + Math.abs(a) * p.r * 0.02;
    });
    walkers.forEach((w) => {
      const greet = now - w.greetT; const greeting = w.greetT > 0 && greet < 1400;
      w.g.rotation.y = ((w.g.rotation.y % 6.2832) + 6.2832) % 6.2832; /* keep the turn in one lap, so a tap always takes the short way round */
      if (greeting) {
        /* face the class (+Z), hop twice, then go back to wandering */
        const want = Math.PI; let d = want - w.g.rotation.y;
        while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832;
        w.g.rotation.y += d * 0.25;
        const b = Math.max(0, Math.sin((greet / 1400) * Math.PI * 2));
        w.g.position.y = terrainY(w.x, w.z) + b * (w.hop > 0 ? w.hop * 1.3 : 0.06);
        w.g.scale.y = w.g.userData.sy * (1 + b * 0.08); /* a small squash-and-stretch, like Tsunagi's hop */
        return;
      }
      if (w.g.scale.y !== w.g.userData.sy) w.g.scale.y = w.g.userData.sy;
      if (!w.dur) { /* resting */
        w.rest -= 83;
        if (w.rest <= 0) { pickSpot(w, now); w.rest = 2200 + Math.random() * 6000; }
        w.g.position.y = terrainY(w.x, w.z);
        return;
      }
      const f = Math.min(1, (now - w.t0) / w.dur);
      const px = w.x + (w.tx - w.x) * f, pz = w.z + (w.tz - w.z) * f;
      let y = terrainY(px, pz);
      if (w.hop > 0) { /* a rabbit: four hops along the way, up and down */
        const k = (f * 4) % 1; y += Math.sin(k * Math.PI) * w.hop;
      } else if (w.air > 0) { /* a sparrow: up, across, down */
        y += Math.sin(f * Math.PI) * w.air + Math.abs(Math.sin(f * 14)) * 0.012;
      } else { /* padding feet: a tiny up-and-down bob */
        y += Math.abs(Math.sin(f * 9)) * 0.012;
      }
      w.g.position.set(px, y, pz);
      let d = w.turn - w.g.rotation.y; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832;
      w.g.rotation.y += d * 0.2;
      if (f >= 1) { w.x = w.tx; w.z = w.tz; w.dur = 0; w.turn = w.home + (Math.random() - 0.5) * 1.2; }
    });
  };
  const theme = (night: boolean) => {
    fox.color.set(night ? 0x9a6334 : 0xe08a3c);
    bun.color.set(night ? 0xc8c6e8 : 0xf4f1ff);
    tanu.color.set(night ? 0x604029 : 0x8a5a36);
    bird.color.set(night ? 0x4d5a7a : 0x6d7fa8);
  };
  return { update, theme, actors };
}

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
  /* the ridge line comes from PROFILE / COLS at the top of this file, so the mesh and terrainY() agree exactly */
  const L = RIDGE_L,
    DZ = RIDGE_DZ,
    HMAX = RIDGE_H;
  const cols = COLS;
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
    g.position.set(x, terrainY(x, z), z);  /* sitting on the slope, not sunk into it */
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
  const dragons = buildDragons(T, scene, kit, rng(23));
  const critters = buildCritters(T, scene, island, kit);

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
    dragons.theme(n);
    critters.theme(n);
  };
  theme();

  return { island, sky, peaks, trees, torii, dragons, critters, theme };
}
