/* 🧰 Island kit: the small helpers the ⛰️ Tsukuba Stage is built from (moved out of tsukubastage.tsx unchanged, 2026-11).
   three.js comes from the CDN at runtime (loadThree in games/ride3d.tsx), so its objects are typed `any` here.
   - motion: the same curves as our motion tokens (backOut = --ua-bounce feel, smoothOut = --ua-smooth feel) and one spring step
   - settings: still() = 🎛️ Effects off or "reduce motion"; isNight() = dark theme (set by the app, else the device)
   - clay: makeKit(T) gives flat-shaded clay materials, a mesh helper and lumpy() (hand-made dents), and remembers
     every geometry and material it made so dispose() can free them all */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { juiceOn } from "../../lib/juice";

export const still = () => {
  try {
    return !juiceOn() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
};
export const isNight = () => {
  const t = document.documentElement.getAttribute("data-theme");
  if (t === "dark") return true;
  if (t === "light") return false;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
};
/** deterministic random so the island looks the same every visit */
export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
export const backOut = (t: number) => {
  const c = 1.7;
  t -= 1;
  return 1 + (c + 1) * t * t * t + c * t * t;
}; /* = --ua-bounce feel */
export const smoothOut = (t: number) => 1 - Math.pow(1 - t, 4); /* = --ua-smooth feel */
/** one step of a damped spring toward t: returns [new x, new velocity] */
export const spring = (x: number, v: number, t: number, k: number, d: number): [number, number] => {
  v = (v + (t - x) * k) * d;
  return [x + v, v];
};

export type ClayKit = {
  /** flat-shaded clay material (colour, optional glow) */
  M: (c: number, em?: number) => any;
  /** a mesh at (x, y, z) added to parent (the scene by default) */
  mesh: (g: any, m: any, x: number, y: number, z: number, parent?: any) => any;
  /** soft, hand-made clay: nudge every vertex a little (same nudge for duplicated seam vertices, so no cracks) */
  lumpy: (g: any, amt: number, seed: number, keepBottom?: boolean) => any;
  /** remember a material made outside M() so dispose() frees it too */
  keep: (m: any) => any;
  dispose: () => void;
};

export function makeKit(T: any, scene: any): ClayKit {
  const geos: any[] = [];
  const mats: any[] = [];
  const M = (c: number, em = 0) => {
    const m = new T.MeshStandardMaterial({
      color: c,
      flatShading: true,
      roughness: 1,
      metalness: 0,
      emissive: em,
    });
    mats.push(m);
    return m;
  };
  const mesh = (g: any, m: any, x: number, y: number, z: number, parent: any = scene) => {
    geos.push(g);
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const lumpy = (g: any, amt: number, seed: number, keepBottom = true) => {
    const p = g.attributes.position;
    let minY = Infinity;
    for (let i = 0; i < p.count; i++) minY = Math.min(minY, p.getY(i));
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      if (keepBottom && Math.abs(y - minY) < 1e-4) continue;
      const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453;
      const r = h - Math.floor(h);
      const h2 = Math.sin(x * 93.989 + y * 67.345 + z * 12.123 + seed) * 24634.6345;
      const r2 = h2 - Math.floor(h2);
      p.setX(i, x + (r - 0.5) * amt);
      p.setZ(i, z + (r2 - 0.5) * amt);
      p.setY(i, y + (r - r2) * amt * 0.4);
    }
    g.computeVertexNormals();
    return g;
  };
  const keep = (m: any) => {
    mats.push(m);
    return m;
  };
  const dispose = () => {
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  };
  return { M, mesh, lumpy, keep, dispose };
}
