/* 🎬 Tsunagi's Day: the clay sets for "Two Tsunagis" (pilot, 2026-11). A tiny stop-motion film set built from clay
   shapes (the island's own clay tricks: flat shading, lumpy() dents, soft colours), lit like a tabletop studio: a warm
   low morning key light with real soft shadows, a cool fill from the sky, and distance haze for depth.
   - Pon (tanuki) and Kyu (kappa) are sculpted here, from clay shapes.
   - Tsunagi is ONLY the approved pictures (hero.webp, run/front-1.png), placed on flat cards exactly like on the island
     (island/actor.ts PICS: same scale, own feet line). Never drawn, changed or mirrored here; the badge is untouched.
   - Stop-motion: 12 drawings a second, every character trembles a hair from drawing to drawing (fingerprint "boil").
   makePanel(T, id, pics) returns { scene, camera, tick(t) } for one panel. three.js comes from the CDN at runtime. */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { makeKit, rng, type ClayKit } from "../island/kit";
import { PICS, PX } from "../island/actor";

export type DayPics = { hero: any; run: any }; /* loaded textures */
export type Panel = { scene: any; camera: any; tick: (t: number) => void; dispose: () => void };

const C = {
  grass: 0x93cf7e,
  grassDark: 0x6fb467,
  soil: 0xc99a6b,
  violet: 0x9c86e2,
  violetDeep: 0x8268d3,
  forest: 0x6ec08a,
  torii: 0xe04a3a,
  toriiDark: 0x2b2b3a,
  stone: 0xa9a28f,
  moss: 0x7fb86a,
  wood: 0x9a6a45,
  woodDark: 0x6e4a30,
  door: 0xb9824e,
  paddyA: 0xa8db7e,
  paddyB: 0xf2d46b,
  sky1: "#BFDDF7",
  sky2: "#FCE6C8",
  pon: 0x9b6a45,
  ponDark: 0x4e3424,
  ponBelly: 0xf0ddbb,
  orange: 0xf28a2c,
  orangeShade: 0xd9731d,
  cheek: 0xf5a3a0,
  kyu: 0x63be8e,
  kyuDark: 0x3e8e6a,
  beak: 0xf4c44e,
  plate: 0xe9f1dc,
  cucumber: 0x3f8f3f,
  cucumberLight: 0x8ccb6a,
  leaf: 0x58b45a,
  leafVein: 0x3a8a3e,
  eyeWhite: 0xffffff,
  black: 0x1c1c24,
  lilac: 0xb79be8,
  iris: 0x7a55c9,
};

function skyTexture(T: any) {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 256;
  const g = cv.getContext("2d");
  if (g) {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, C.sky1);
    gr.addColorStop(0.75, C.sky2);
    gr.addColorStop(1, "#F8D9B2");
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
  }
  const t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function blob(T: any) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  if (g) {
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(30,26,40,.5)");
    rg.addColorStop(0.6, "rgba(30,26,40,.2)");
    rg.addColorStop(1, "rgba(30,26,40,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
  }
  return new T.CanvasTexture(cv);
}

/* ---------- small clay helpers ---------- */
type Kit = ClayKit & {
  T: any;
  ball: (
    r: number,
    c: number,
    x: number,
    y: number,
    z: number,
    p: any,
    sx?: number,
    sy?: number,
    sz?: number,
    lump?: number,
  ) => any;
};
function clay(T: any, scene: any): Kit {
  const kit = makeKit(T, scene) as Kit;
  kit.T = T;
  let seed = 100;
  kit.ball = (r, c, x, y, z, p, sx = 1, sy = 1, sz = 1, lump = 0.06) => {
    const m = kit.mesh(
      kit.lumpy(new T.IcosahedronGeometry(r, 2), r * lump, seed++, false),
      kit.M(c),
      x,
      y,
      z,
      p,
    );
    m.scale.set(sx, sy, sz);
    return m;
  };
  return kit;
}
const grp = (T: any, p: any, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};
/* a clay sausage (arm, leg, finger) from a to b */
function sausage(
  k: Kit,
  p: any,
  r: number,
  c: number,
  a: [number, number, number],
  b: [number, number, number],
) {
  const T = k.T;
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b);
  const len = A.distanceTo(B);
  const m = k.mesh(
    k.lumpy(new T.CapsuleGeometry(r, Math.max(0.001, len), 4, 10), r * 0.08, 7, false),
    k.M(c),
    0,
    0,
    0,
    p,
  );
  m.position.copy(A.clone().add(B).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

/* ---------- the world: ground, peaks, paddies, torii, Tsunagi's house, trees, camera on a tripod ---------- */
function ground(k: Kit, scene: any) {
  const T = k.T;
  k.mesh(
    k.lumpy(new T.CylinderGeometry(16, 16.4, 0.6, 40, 1), 0.18, 3, false),
    k.M(C.grass),
    0,
    -0.3,
    0,
    scene,
  );
  /* gentle hummocks */
  const R = rng(11);
  for (let i = 0; i < 9; i++) {
    const x = (R() - 0.5) * 22,
      z = -2 - R() * 10;
    k.ball(0.8 + R() * 0.9, C.grassDark, x, -0.35, z, scene, 1.6, 0.45, 1.3);
  }
}
function peaks(k: Kit, scene: any, z = -16, s = 1) {
  const T = k.T;
  const g = grp(T, scene, 0, 0, z);
  g.scale.setScalar(s);
  /* forested lower slopes (a wide, low dome), then the violet ridge (紫峰): the island's own profile, west → east */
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
  k.mesh(
    k.lumpy(
      new T.LatheGeometry(
        DOME.map(([a, b]) => new T.Vector2(a! * 6.5, b! * 1.5)),
        16,
      ),
      0.3,
      11,
    ),
    k.M(C.forest),
    0,
    0,
    0,
    g,
  ).scale.set(1.25, 1, 0.55);
  const PROFILE = [
    [-1, 0],
    [-0.74, 0.32],
    [-0.5, 0.58],
    [-0.36, 0.72],
    [-0.26, 0.78],
    [-0.16, 0.74],
    [-0.1, 0.72],
    [0.04, 0.85],
    [0.16, 0.97],
    [0.2, 1],
    [0.25, 0.93],
    [0.32, 0.8],
    [0.53, 0.58],
    [0.79, 0.3],
    [1, 0],
  ];
  const L = 6.4,
    DZ = 2.4,
    HMAX = 3.6,
    NZ = 8,
    STEPS = 3;
  const cr = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t * t * t);
  const P = (i: number) => PROFILE[Math.max(0, Math.min(PROFILE.length - 1, i))]!;
  const cols: number[][] = [];
  for (let q = 0; q < PROFILE.length - 1; q++)
    for (let st = 0; st < STEPS; st++) {
      const t = st / STEPS;
      cols.push([
        cr(P(q - 1)[0]!, P(q)[0]!, P(q + 1)[0]!, P(q + 2)[0]!, t),
        Math.max(0, cr(P(q - 1)[1]!, P(q)[1]!, P(q + 1)[1]!, P(q + 2)[1]!, t)),
      ]);
    }
  cols.push(PROFILE[PROFILE.length - 1]!);
  const west = new T.Color(C.violet),
    east = new T.Color(C.violetDeep);
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  cols.forEach(([u, h]) => {
    const c = west.clone().lerp(east, (u! + 1) / 2);
    for (let j = 0; j <= NZ; j++) {
      const t = (j / NZ) * 2 - 1;
      pos.push(u! * L, HMAX * h! * Math.pow(Math.max(0, 1 - t * t), 0.6), t * DZ);
      col.push(c.r, c.g, c.b);
    }
  });
  for (let a = 0; a < cols.length - 1; a++)
    for (let j = 0; j < NZ; j++) {
      const i0 = a * (NZ + 1) + j,
        i1 = i0 + NZ + 1;
      idx.push(i0, i0 + 1, i1, i1, i0 + 1, i1 + 1);
    }
  const ridge = new T.BufferGeometry();
  ridge.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  ridge.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  ridge.setIndex(idx);
  k.mesh(
    k.lumpy(ridge, 0.08, 12),
    k.keep(
      new T.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 1,
        metalness: 0,
      }),
    ),
    0,
    0.4,
    0,
    g,
  );
  return g;
}
function paddies(k: Kit, scene: any, z0: number, rows = 2, cols = 6) {
  const R = rng(5);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      k.mesh(
        new k.T.BoxGeometry(1.25, 0.06, 0.95),
        k.M(R() > 0.5 ? C.paddyA : C.paddyB),
        -3.4 + c * 1.36 + (r % 2) * 0.3,
        0.02,
        z0 + r * 1.05,
        scene,
      );
}
function torii(k: Kit, scene: any, x: number, z: number, s = 1, ry = 0) {
  const T = k.T;
  const g = grp(T, scene, x, 0, z);
  g.scale.setScalar(s);
  g.rotation.y = ry;
  const red = k.M(C.torii);
  for (const sx of [-0.55, 0.55])
    k.mesh(
      k.lumpy(new T.CylinderGeometry(0.08, 0.1, 1.35, 10, 3), 0.01, 9, true),
      red,
      sx,
      0.67,
      0,
      g,
    );
  k.mesh(k.lumpy(new T.BoxGeometry(1.6, 0.13, 0.2, 6, 1, 1), 0.012, 4, false), red, 0, 1.4, 0, g);
  k.mesh(new T.BoxGeometry(1.25, 0.08, 0.12), k.M(C.toriiDark), 0, 1.13, 0, g);
  return g;
}
function house(k: Kit, scene: any, x: number, z: number) {
  const T = k.T;
  const g = grp(T, scene, x, 0, z);
  k.ball(1.5, C.stone, 0, 0.9, 0, g, 1.15, 0.95, 1, 0.1);
  k.ball(1.25, C.moss, 0.05, 1.75, -0.05, g, 1.2, 0.45, 1.05, 0.12); /* moss cap */
  const door = k.mesh(new T.CylinderGeometry(0.4, 0.4, 0.12, 22), k.M(C.door), 0.55, 0.5, 1.42, g);
  door.rotation.x = Math.PI / 2;
  door.scale.set(1, 1, 1.15);
  for (const dx of [-0.16, 0, 0.16])
    k.mesh(
      new T.BoxGeometry(0.02, 0.7, 0.02),
      k.M(C.woodDark),
      0.55 + dx,
      0.5,
      1.5,
      g,
    ); /* planks */
  k.ball(0.045, 0xe8c55a, 0.82, 0.5, 1.5, g); /* brass knob */
  k.mesh(
    new T.TorusGeometry(0.42, 0.05, 6, 22, Math.PI),
    k.M(C.woodDark),
    0.55,
    0.5,
    1.47,
    g,
  ); /* arch */
  return g;
}
function tree(k: Kit, scene: any, x: number, z: number, s = 1, col = 0x5db57e) {
  const T = k.T;
  const g = grp(T, scene, x, 0, z);
  g.scale.setScalar(s);
  k.mesh(new T.CylinderGeometry(0.1, 0.14, 0.7, 7), k.M(C.wood), 0, 0.35, 0, g);
  k.ball(0.62, col, 0, 1.1, 0, g, 1, 1.05, 1, 0.12);
  return g;
}
function tripodCamera(k: Kit, scene: any, x: number, z: number, ry = 0) {
  const T = k.T;
  const g = grp(T, scene, x, 0, z);
  g.rotation.y = ry;
  for (const a of [0, 2.1, 4.2])
    sausage(k, g, 0.025, C.wood, [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], [0, 0.78, 0]);
  k.mesh(
    k.lumpy(new T.BoxGeometry(0.42, 0.3, 0.26, 2, 2, 2), 0.02, 3, false),
    k.M(C.woodDark),
    0,
    0.92,
    0,
    g,
  );
  const lens = k.mesh(new T.CylinderGeometry(0.09, 0.1, 0.16, 14), k.M(C.black), 0, 0.92, 0.19, g);
  lens.rotation.x = Math.PI / 2;
  k.ball(0.04, 0xe04a3a, 0.15, 1.1, 0.02, g); /* red shutter button */
  return g;
}

/* ---------- Tsunagi: the approved picture on a flat card (feet on the ground, faces the camera) ---------- */
function tsunagiCard(
  T: any,
  scene: any,
  tex: any,
  id: "hero" | "f1",
  x: number,
  z: number,
  bag: any[],
) {
  const P = PICS[id],
    k = PX(id);
  const root = grp(T, scene, x, 0, z);
  const geo = new T.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  bag.push(geo);
  const mat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.04,
    toneMapped: false,
  });
  bag.push(mat);
  const m = new T.Mesh(geo, mat);
  m.scale.set(P.w * k, P.h * k, 1);
  m.position.set((P.w / 2 - (P.x0 + P.x1) / 2) * k, -(P.h - 1 - P.foot) * k, 0);
  root.add(m);
  const shTex = blob(T);
  bag.push(shTex);
  const sh = new T.Mesh(
    new T.CircleGeometry(0.42, 20),
    new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }),
  );
  bag.push(sh.geometry, sh.material);
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.012;
  sh.scale.set(1.5, 0.75, 1);
  root.add(sh);
  return {
    root,
    face: (cam: any) => {
      root.rotation.y = Math.atan2(
        cam.position.x - root.position.x,
        cam.position.z - root.position.z,
      );
    },
  };
}

/* ---------- Pon (tanuki) ---------- */
type PonOpts = {
  disguise: boolean;
  ears?: boolean;
  leafOnHead?: boolean;
  leafFalling?: boolean;
  vSign?: boolean;
  sweat?: boolean;
  peek?: boolean;
};
function pon(k: Kit, p: any, o: PonOpts) {
  const T = k.T;
  const g = grp(T, p);
  const eyes = (y: number, z: number, spread: number, big = 1) => {
    for (const s of [-1, 1]) {
      k.ball(0.075 * big, C.eyeWhite, s * spread, y, z, g, 1, 1.1, 0.6);
      k.ball(0.045 * big, C.black, s * spread + 0.01, y - 0.005, z + 0.04, g);
      k.ball(0.014 * big, C.eyeWhite, s * spread + 0.03, y + 0.025, z + 0.07, g);
    }
  };
  const tail = (x: number, y: number, z: number, dir: number) => {
    /* the striped tail that always shows */
    for (let i = 0; i < 6; i++)
      k.ball(
        0.13 - i * 0.008,
        i % 2 ? C.ponDark : C.pon,
        x + dir * i * 0.11,
        y + Math.sin(i * 0.6) * 0.08 + i * 0.035,
        z - i * 0.02,
        g,
        1,
        1,
        1,
        0.1,
      );
  };
  const leaf = (x: number, y: number, z: number, rz: number, s = 1) => {
    const lg = grp(T, g, x, y, z);
    lg.rotation.set(0.2, 0, rz);
    lg.scale.setScalar(s);
    k.ball(0.17, C.leaf, 0, 0, 0, lg, 0.62, 1.15, 0.18, 0.04);
    sausage(k, lg, 0.008, C.leafVein, [0, -0.17, 0.03], [0, 0.17, 0.03]);
    sausage(k, lg, 0.012, C.leafVein, [0, -0.17, 0], [0, -0.27, 0]);
    return lg;
  };
  if (!o.disguise) {
    /* round tanuki: brown body, cream belly, dark eye mask, little ears */
    k.ball(0.42, C.pon, 0, 0.42, 0, g, 1, 1.02, 0.95, 0.08);
    k.ball(0.27, C.ponBelly, 0, 0.36, 0.25, g, 1, 1.05, 0.6);
    k.ball(0.33, C.pon, 0, 1.0, 0.02, g, 1.08, 0.95, 1, 0.08); /* head */
    for (const s of [-1, 1]) {
      k.ball(0.11, C.ponDark, s * 0.13, 1.03, 0.25, g, 1.3, 0.85, 0.55);
      k.ball(0.09, C.pon, s * 0.24, 1.3, 0, g, 1, 1.2, 0.7);
    }
    k.ball(0.12, C.ponBelly, 0, 0.92, 0.28, g, 1.3, 0.8, 0.7);
    k.ball(0.04, C.black, 0, 0.96, 0.37, g);
    eyes(1.05, 0.3, 0.13, 1.35); /* big shining eyes */
    if (o.peek)
      sausage(
        k,
        g,
        0.07,
        C.pon,
        [0.32, 0.75, 0.15],
        [0.52, 0.98, 0.2],
      ); /* little hand on the pillar */
    if (o.leafOnHead) leaf(0.05, 1.38, 0.02, 0.3);
    tail(0.38, 0.3, -0.2, 1);
    return g;
  }
  /* the disguise: an orange, lumpy "Tsunagi" with two peaks, a leaf for a badge, and the tail sticking out */
  const body = k.mesh(
    k.lumpy(
      new T.LatheGeometry(
        [
          [0.0, 0],
          [0.5, 0.02],
          [0.52, 0.2],
          [0.46, 0.55],
          [0.36, 0.85],
          [0.24, 1.0],
          [0.0, 1.04],
        ].map(([a, b]) => new T.Vector2(a, b)),
        14,
      ),
      0.05,
      31,
      false,
    ),
    k.M(C.orange),
    0,
    0,
    0,
    g,
  );
  body.scale.set(1, 1, 0.8);
  for (const [px, h, rz] of [
    [-0.17, 0.36, 0.18],
    [0.17, 0.3, -0.22],
  ] as [number, number, number][]) {
    /* two pointed, slightly uneven "peaks" */
    const pk = k.mesh(
      k.lumpy(new T.ConeGeometry(0.17, h, 9, 2), 0.02, 33 + px * 10, true),
      k.M(C.orange),
      px,
      0.94 + h / 2,
      0,
      g,
    );
    pk.rotation.z = rz;
    pk.scale.z = 0.8;
  }
  if (o.ears)
    for (const s of [-1, 1]) {
      k.ball(0.09, C.pon, s * 0.36, 0.98, 0.02, g, 1, 1.25, 0.7);
      k.ball(0.05, C.ponDark, s * 0.36, 0.99, 0.07, g, 1, 1.2, 0.5);
    } /* real tanuki ears popping out */
  eyes(0.74, 0.3, 0.12, 1.1);
  k.ball(0.055, C.orangeShade, 0, 0.66, 0.36, g, 1, 1.3, 0.8); /* nose */
  for (const s of [-1, 1]) k.ball(0.06, C.cheek, s * 0.24, 0.62, 0.3, g, 1, 0.8, 0.4);
  const mouth = k.mesh(
    new T.TorusGeometry(0.075, 0.018, 6, 12, Math.PI),
    k.M(C.black),
    0,
    0.57,
    0.36,
    g,
  );
  mouth.rotation.z = Math.PI;
  if (o.leafFalling) leaf(0.45, 0.62, 0.45, -0.9, 0.9);
  else leaf(0, 0.34, 0.39, 0.15, 0.85); /* the "badge" */
  /* arms: one down, one up in a V-sign on the WRONG hand (Tsunagi's V is on the left of the picture; Pon's on the right) */
  sausage(k, g, 0.07, C.orange, [-0.4, 0.45, 0.02], [-0.58, 0.25, 0.12]);
  if (o.vSign) {
    sausage(k, g, 0.07, C.orange, [0.4, 0.5, 0.02], [0.62, 0.92, 0.1]);
    sausage(k, g, 0.026, C.orange, [0.63, 0.95, 0.12], [0.6, 1.15, 0.14]);
    sausage(k, g, 0.026, C.orange, [0.65, 0.95, 0.12], [0.75, 1.13, 0.14]);
  } else sausage(k, g, 0.07, C.orange, [0.4, 0.45, 0.02], [0.58, 0.25, 0.12]);
  tail(0.42, 0.18, -0.15, 1);
  if (o.sweat)
    for (let i = 0; i < 3; i++)
      k.ball(0.035, 0x9fd3f5, -0.42 + i * 0.05, 0.98 - i * 0.12, 0.2, g, 0.8, 1.3, 0.8);
  return g;
}

/* ---------- Kyu (kappa) ---------- */
type KyuOpts = { mic?: boolean; bite?: boolean };
function kyu(k: Kit, p: any, o: KyuOpts) {
  const T = k.T;
  const g = grp(T, p);
  k.mesh(
    k.lumpy(new T.CapsuleGeometry(0.33, 0.62, 6, 14), 0.03, 41, false),
    k.M(C.kyu),
    0,
    0.68,
    0,
    g,
  );
  k.ball(0.36, C.kyuDark, 0, 0.66, -0.16, g, 1, 1.25, 0.7); /* shell */
  k.ball(0.24, 0xd9efc6, 0, 0.58, 0.22, g, 1, 1.3, 0.55); /* pale belly */
  /* head: plate with a hair fringe, flat half-closed eyes (deadpan), yellow beak */
  k.mesh(new T.CylinderGeometry(0.2, 0.2, 0.04, 18), k.M(C.plate), 0, 1.36, 0, g);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    k.ball(0.045, C.kyuDark, Math.cos(a) * 0.24, 1.33, Math.sin(a) * 0.24, g, 1, 1.6, 1);
  }
  for (const s of [-1, 1]) {
    k.ball(0.075, C.eyeWhite, s * 0.12, 1.17, 0.27, g, 1, 0.9, 0.6);
    k.ball(0.04, C.black, s * 0.12, 1.15, 0.31, g);
    k.mesh(
      new T.SphereGeometry(0.082, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      k.M(C.kyu),
      s * 0.12,
      1.165,
      0.275,
      g,
    ).scale.set(1, 0.9, 0.7); /* heavy lid */
  }
  const beak = k.mesh(new T.ConeGeometry(0.09, 0.16, 10), k.M(C.beak), 0, 1.02, 0.36, g);
  beak.rotation.x = Math.PI / 2;
  beak.scale.set(1.4, 1, 0.6);
  /* arms + the cucumber */
  sausage(k, g, 0.06, C.kyu, [-0.34, 0.85, 0], [-0.46, 0.5, 0.12]);
  const cuc = grp(T, g);
  const cm = k.mesh(
    k.lumpy(new T.CapsuleGeometry(0.06, o.bite ? 0.32 : 0.42, 4, 10), 0.012, 51, false),
    k.M(C.cucumber),
    0,
    0,
    0,
    cuc,
  );
  for (let i = 0; i < 5; i++) k.ball(0.012, C.cucumberLight, 0.05, -0.15 + i * 0.07, 0.03, cuc);
  if (o.bite) {
    k.mesh(new T.CylinderGeometry(0.058, 0.058, 0.01, 14), k.M(0xddf2b8), 0, 0.22, 0, cuc);
  }
  void cm;
  if (o.mic) {
    sausage(k, g, 0.06, C.kyu, [0.34, 0.85, 0], [0.3, 1.0, 0.32]);
    cuc.position.set(0.28, 1.07, 0.37);
    cuc.rotation.set(0.5, 0, -0.15);
  } else if (o.bite) {
    sausage(k, g, 0.06, C.kyu, [0.34, 0.85, 0], [0.12, 1.0, 0.36]);
    cuc.position.set(0.05, 1.04, 0.42);
    cuc.rotation.set(0, 0, 1.45);
  } else {
    sausage(k, g, 0.06, C.kyu, [0.34, 0.85, 0], [0.46, 0.55, 0.12]);
    cuc.position.set(0.5, 0.52, 0.16);
    cuc.rotation.set(0, 0, 0.2);
  }
  /* stubby feet */
  for (const s of [-1, 1]) k.ball(0.11, C.kyuDark, s * 0.15, 0.06, 0.08, g, 1.2, 0.5, 1.4);
  return g;
}

/* ---------- smoke puff, sweat, the photo flash, Murasaki's eye ---------- */
function smoke(k: Kit, p: any) {
  const g = grp(k.T, p);
  const R = rng(77);
  const puffs: any[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + R() * 0.3,
      r = 0.85 + R() * 0.3;
    const b = k.ball(
      0.08 + R() * 0.08,
      0xf7f4ef,
      Math.cos(a) * r,
      0.2 + R() * 1.1,
      Math.sin(a) * r * 0.45 - 0.2,
      g,
      1,
      1,
      1,
      0.2,
    );
    puffs.push({ b, a, r, y: b.position.y });
  }
  return { g, puffs };
}
function murasakiEye(k: Kit, p: any, x: number, y: number, z: number, s: number) {
  const T = k.T;
  const g = grp(T, p, x, y, z);
  g.scale.setScalar(s);
  for (const [cx, cy, cr] of [
    [-1.5, 0, 0.9],
    [-0.6, 0.35, 1.0],
    [0.5, 0.3, 1.05],
    [1.5, -0.05, 0.85],
    [0.0, -0.45, 0.9],
  ] as [number, number, number][])
    k.ball(cr, 0xf7f5fb, cx, cy, -0.4, g, 1.2, 0.8, 0.8, 0.15);
  k.ball(
    0.95,
    C.lilac,
    0,
    0,
    0,
    g,
    1.5,
    0.9,
    0.6,
    0.08,
  ); /* the dragon's lilac clay around the eye */
  k.ball(0.5, C.eyeWhite, 0, -0.05, 0.42, g, 1.35, 0.85, 0.5);
  k.ball(0.28, C.iris, 0.04, -0.12, 0.6, g, 1, 0.9, 0.5);
  k.ball(0.12, C.black, 0.05, -0.13, 0.7, g, 0.6, 1.1, 0.5);
  const lid = k.mesh(
    new T.SphereGeometry(0.56, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    k.M(0xa684df),
    0,
    -0.02,
    0.4,
    g,
  );
  lid.scale.set(1.38, 0.88, 0.62);
  lid.rotation.x = -0.25; /* heavy, sleepy lid */
  return g;
}

/* ---------- the six panels ---------- */
export function makePanel(T: any, id: string, pics: DayPics): Panel {
  const scene = new T.Scene();
  const bag: any[] = [];
  const sky = skyTexture(T);
  bag.push(sky);
  scene.background = sky;
  scene.fog = new T.Fog(0xf3e3cf, 14, 34); /* haze: depth like a real tabletop shot */
  const k = clay(T, scene);
  const hemi = new T.HemisphereLight(0xeaf2ff, 0x9c8a6a, 1.15);
  scene.add(hemi);
  const key = new T.DirectionalLight(0xffe2b8, 2.1);
  key.position.set(-8, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0008;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  scene.add(key);
  const rim = new T.DirectionalLight(0xfff3da, 0.6);
  rim.position.set(6, 5, -8);
  scene.add(rim);
  const cam = new T.PerspectiveCamera(32, 1.6, 0.1, 80);
  const boil: { o: any; base: { x: number; y: number; z: number; ry: number } }[] = [];
  const wobble = (o: any) =>
    boil.push({ o, base: { x: o.position.x, y: o.position.y, z: o.position.z, ry: o.rotation.y } });
  const faces: ((c: any) => void)[] = [];
  let extra: (t: number) => void = () => {};

  ground(k, scene);
  switch (id) {
    case "p1": {
      /* wide establishing shot: house, Tsunagi running toward the camera on its tripod */
      peaks(k, scene, -17, 1.15);
      house(k, scene, -2.6, -1.4);
      tree(k, scene, -4.6, -2.2, 1.2);
      tree(k, scene, 3.8, -3.4, 1.1, 0x4fa874);
      tree(k, scene, 5.0, -2.0, 0.9);
      torii(k, scene, 2.5, -2.4, 1, -0.3);
      paddies(k, scene, 1.8, 2, 7);
      tripodCamera(k, scene, 1.6, 0.2, -0.6);
      const t = tsunagiCard(T, scene, pics.run, "f1", -0.6, 0.1, bag);
      faces.push(t.face);
      wobble(t.root);
      cam.fov = 34;
      cam.position.set(0.4, 2.0, 8.2);
      cam.lookAt(0, 1.2, -1.2);
      extra = (tt) => {
        t.root.position.y = Math.abs(Math.sin(tt / 140)) * 0.05;
      };
      break;
    }
    case "p2": {
      /* from behind the torii: Pon peeks, Tsunagi far away by the camera */
      peaks(k, scene, -18, 1.05);
      paddies(k, scene, -3.5, 1, 6);
      tree(k, scene, 3.2, -6, 1.1);
      torii(k, scene, -0.7, 1.6, 1.9, 0.1); /* big, close: the left pillar frames the shot */
      tripodCamera(k, scene, 1.25, -4.3, -0.3);
      const t = tsunagiCard(T, scene, pics.hero, "hero", 0.35, -4.6, bag);
      faces.push(t.face);
      wobble(t.root);
      /* Pon peeks out from the left of the near pillar, face toward us, eyes on Tsunagi through the gate */
      const P = pon(k, scene, { disguise: false, leafOnHead: true, peek: true });
      P.position.set(-2.25, 0, 1.85);
      P.rotation.y = 0.15;
      P.scale.setScalar(0.95);
      wobble(P);
      cam.fov = 32;
      cam.position.set(-2.7, 1.25, 6.1);
      cam.lookAt(-0.85, 0.95, -0.4);
      extra = (tt) => {
        P.rotation.z = -0.08 + Math.sin(tt / 400) * 0.03;
      }; /* leaning out, a little nervous */
      break;
    }
    case "p3": {
      /* close-up: the smoke clears, orange "Tsunagi" with a leaf badge, wrong-hand V-sign, tail out */
      peaks(k, scene, -16, 0.9);
      tree(k, scene, -2.4, -2.5, 1);
      tree(k, scene, 2.6, -3, 1.1, 0x4fa874);
      const P = pon(k, scene, { disguise: true, vSign: true });
      P.position.set(0, 0, 0);
      P.rotation.y = -0.05;
      wobble(P);
      const sm = smoke(k, scene);
      sm.g.position.set(0, 0, 0.1);
      cam.fov = 30;
      cam.position.set(0.25, 1.0, 3.9);
      cam.lookAt(0.05, 0.66, 0);
      extra = (tt) => {
        const q = (tt % 2400) / 2400;
        sm.puffs.forEach((p) => {
          const r = p.r + q * 0.5;
          p.b.position.set(Math.cos(p.a) * r, p.y + q * 0.25, Math.sin(p.a) * r * 0.5);
          p.b.scale.setScalar(Math.max(0.05, 1 - q * 0.85));
        });
      };
      break;
    }
    case "p4": {
      /* two-shot: sweating orange Pon, deadpan Kyu with the cucumber "microphone" */
      peaks(k, scene, -17, 1);
      paddies(k, scene, -3.2, 1, 6);
      tree(k, scene, -3, -4, 1.1);
      torii(k, scene, 2.6, -4, 1, -0.4);
      const P = pon(k, scene, { disguise: true, sweat: true });
      P.position.set(-0.75, 0, 0);
      P.rotation.y = 0.35;
      wobble(P);
      const K = kyu(k, scene, { mic: true });
      K.position.set(0.85, 0, 0.1);
      K.rotation.y = -0.45;
      wobble(K);
      cam.fov = 30;
      cam.position.set(0, 1.25, 4.6);
      cam.lookAt(0, 0.85, 0);
      extra = (tt) => {
        P.rotation.z = Math.sin(tt / 90) * 0.012;
      };
      break;
    }
    case "p5": {
      /* the mirror: real Tsunagi (left), orange Pon (right, V on the wrong hand), Kyu behind, deadpan */
      peaks(k, scene, -17, 1);
      house(k, scene, -3.4, -3.6);
      tree(k, scene, 3.4, -3.6, 1.1);
      const t = tsunagiCard(T, scene, pics.hero, "hero", -0.62, 0.2, bag);
      faces.push(t.face);
      wobble(t.root);
      const P = pon(k, scene, { disguise: true, vSign: true });
      P.position.set(0.66, 0, 0.2);
      P.rotation.y = -0.3;
      wobble(P);
      const K = kyu(k, scene, {});
      K.position.set(0.02, 0, -1.25);
      K.scale.setScalar(0.95);
      wobble(K);
      cam.fov = 30;
      cam.position.set(0, 1.15, 4.9);
      cam.lookAt(0, 0.8, -0.3);
      extra = (tt) => {
        P.rotation.y = -0.3 + Math.sin((tt - 300) / 500) * 0.06;
      }; /* copies, half a beat late */
      break;
    }
    case "p6": {
      /* the photo: chaos frozen by the self-timer; Murasaki's sleepy eye in the clouds above the peaks */
      peaks(k, scene, -15, 1.05);
      murasakiEye(k, scene, 1.2, 5.6, -13.5, 1.15);
      tree(k, scene, -3.2, -2.6, 1.1);
      torii(k, scene, 3.0, -2.8, 1, -0.4);
      const t = tsunagiCard(T, scene, pics.hero, "hero", -0.95, 0.1, bag);
      faces.push(t.face);
      const P = pon(k, scene, { disguise: true, vSign: true, ears: true, leafFalling: true });
      P.position.set(0.35, 0, 0.25);
      P.rotation.y = -0.2;
      const K = kyu(k, scene, { bite: true });
      K.position.set(1.45, 0, -0.2);
      K.rotation.y = -0.4;
      cam.fov = 36;
      cam.position.set(0.1, 1.5, 5.4);
      cam.lookAt(0.1, 1.4, -1.5);
      break;
    }
  }
  scene.traverse((o: any) => {
    if (o.isMesh && !(o.material && o.material.isMeshBasicMaterial)) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  faces.forEach((f) => f(cam));

  /* stop-motion boil: every drawing, each character sits a hair differently (like a hand moving clay between frames) */
  const tick = (t: number) => {
    const f = Math.floor(t / 83);
    const R = rng(1 + f * 7);
    boil.forEach((b) => {
      b.o.position.x = b.base.x + (R() - 0.5) * 0.008;
      b.o.position.z = b.base.z + (R() - 0.5) * 0.008;
      b.o.rotation.y = b.base.ry + (R() - 0.5) * 0.012;
    });
    extra(f * 83);
  };
  const dispose = () => {
    k.dispose();
    bag.forEach((x) => {
      try {
        x.dispose();
      } catch {
        /* ignore */
      }
    });
  };
  return { scene, camera: cam, tick, dispose };
}
