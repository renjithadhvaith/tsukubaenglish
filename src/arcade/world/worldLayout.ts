/* 🗺️ World Gateway layout (pure, tested in worldLayout.test.ts). World units on the paper page: x to the right,
   z toward the viewer, the camera pitched 40° down (papercraft 2D harness). Two hand-composed dioramas of ONE geography:
   - wide (desktop, tablet, classroom projector): Mount Tsukuba across the top, the river winding down the middle,
     the six places on both banks;
   - tall (phones): the same world rearranged down one long winding river.
   The places are joined by a FOOTPATH NETWORK (the paths printed on the page). Where a path meets the river it
   crosses on stepping stones (no bridges). Gama-chan walks these same paths, so what he walks is what is printed. */
import { pathLine } from './paper/paperkit-2d.js';
import { DEST_IDS, type DestId } from './gatewayDestinations';

export type LayoutName = 'wide' | 'tall';
export type Pt = [number, number];

export interface WorldLayout {
  name: LayoutName;
  /** world units across the frame, and the frame's height / width */
  across: number;
  aspect: number;
  /** Mount Tsukuba: the saddle between the two peaks (far edge) and a scale for the whole range */
  peaks: { x: number; z: number; s: number };
  /** the river's control points, from the saddle down to the near edge */
  riverCtrl: Pt[];
  /** where each place's landmark group stands; the river place sits ON the river (computed) */
  at: Record<DestId, Pt>;
  /** the stepping-stone crossings, as heights (z) where a path meets the river */
  crossZ: number[];
  /** footpaths: [a, b, via...] where a and b are place ids or crossing ids 'x0', 'x1' */
  paths: { a: string; b: string; via: Pt[] }[];
}

const WIDE: Omit<WorldLayout, 'at'> & { at: Record<Exclude<DestId, 'rivers'>, Pt> & { riversZ: number } } = {
  name: 'wide', across: 54, aspect: 0.68,
  peaks: { x: 0, z: -18, s: 1 },
  riverCtrl: [[0.2, -17], [1.4, -12], [-2.2, -7], [-0.6, -1.5], [2.4, 3.5], [0.8, 8.5], [-2.6, 13], [1.2, 18], [4.6, 25]],
  at: { home: [8.8, -10.5], library: [-14.5, -3], arcade: [15.5, -1.5], map: [-14.5, 13.5], discovery: [14.5, 14], riversZ: 8.5 },
  crossZ: [-7, 17.5],
  paths: [
    { a: 'home', b: 'x0', via: [[3.6, -8.6]] },
    { a: 'x0', b: 'library', via: [[-8, -5.2]] },
    { a: 'library', b: 'map', via: [[-17.5, 5.5]] },
    { a: 'map', b: 'x1', via: [[-6.5, 17.5]] },
    { a: 'x1', b: 'discovery', via: [[8, 18.8]] },
    { a: 'discovery', b: 'arcade', via: [[18.5, 6.5]] },
    { a: 'arcade', b: 'home', via: [[13.5, -6.5]] },
    { a: 'library', b: 'rivers', via: [[-6.5, 4.5]] },
    { a: 'rivers', b: 'discovery', via: [[8.5, 11.5]] },
  ],
};

const TALL: typeof WIDE = {
  name: 'tall', across: 30, aspect: 1.32,
  peaks: { x: 0, z: -24, s: 0.6 },
  riverCtrl: [[0.1, -23], [1.2, -19.5], [-1.6, -14], [0.6, -8], [-1.1, -2], [1.3, 4], [0, 9], [-1.6, 13.5], [0.7, 18.5], [2.4, 26]],
  at: { home: [5.2, -17.5], library: [-6, -9.5], arcade: [6.2, -1.5], map: [-6, 13], discovery: [6, 18], riversZ: 6.5 },
  crossZ: [-14, 20.5],
  paths: [
    { a: 'home', b: 'x0', via: [[2.4, -15.8]] },
    { a: 'x0', b: 'library', via: [[-3.4, -12]] },
    { a: 'library', b: 'map', via: [[-8.2, 2]] },
    { a: 'map', b: 'x1', via: [[-3, 19.5]] },
    { a: 'x1', b: 'discovery', via: [[4.2, 21]] },
    { a: 'discovery', b: 'arcade', via: [[8.4, 8]] },
    { a: 'arcade', b: 'home', via: [[7.6, -10]] },
    { a: 'library', b: 'rivers', via: [[-3.4, 0]] },
    { a: 'rivers', b: 'discovery', via: [[4, 12.5]] },
  ],
};

/** the river as a smooth line ({ pts, dist }) */
export const riverLine = (L: Pick<WorldLayout, 'riverCtrl'>) => pathLine(L.riverCtrl, { step: 0.4 });
/** 💧 where the waterfall stands (26 Nov 2026): just in front of the near hills (peaks.z + 2.4 and + 3.8), on the river line. The river is born here. */
export const fallsZ = (L: Pick<WorldLayout, 'peaks'>) => L.peaks.z + 4.3;

/** the river's x at depth z (its points run down the page, so z rises along it) */
export function riverXAt(L: Pick<WorldLayout, 'riverCtrl'>, z: number): number {
  const pts = riverLine(L).pts;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] as Pt, b = pts[i + 1] as Pt;
    if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]);
  }
  return (pts[pts.length - 1] as Pt)[0];
}

function build(src: typeof WIDE): WorldLayout {
  const { riversZ, ...rest } = src.at;
  const at = { ...rest, rivers: [riverXAt(src, riversZ), riversZ] as Pt } as Record<DestId, Pt>;
  return { ...src, at };
}
export const LAYOUTS: Record<LayoutName, WorldLayout> = { wide: build(WIDE), tall: build(TALL) };

/** where a node of the path network is: a place's front yard (in front of its landmarks) or a crossing */
export const YARD = 2.6;
export function nodeAt(L: WorldLayout, id: string): Pt {
  if (id.startsWith('x')) { const z = L.crossZ[Number(id.slice(1))] as number; return [riverXAt(L, z), z]; }
  const p = L.at[id as DestId];
  return id === 'rivers' ? [p[0], p[1]] : [p[0], p[1] + YARD];
}

/** every footpath as a smooth line of points */
export function pathLines(L: WorldLayout): { a: string; b: string; pts: Pt[] }[] {
  return L.paths.map(e => ({ a: e.a, b: e.b, pts: pathLine([nodeAt(L, e.a), ...e.via, nodeAt(L, e.b)], { step: 0.4 }).pts as Pt[] }));
}

const lenOf = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - (pts[i - 1] as Pt)[0], p[1] - (pts[i - 1] as Pt)[1]) : 0), 0);

/** the walk from one place to another along the printed paths (shortest), as points; [] if none */
export function routeBetween(L: WorldLayout, from: DestId, to: DestId): Pt[] {
  if (from === to) return [nodeAt(L, from)];
  const lines = pathLines(L);
  const nodes = new Set<string>(); lines.forEach(l => { nodes.add(l.a); nodes.add(l.b); });
  const dist = new Map<string, number>(), prev = new Map<string, { n: string; pts: Pt[] }>();
  nodes.forEach(n => dist.set(n, Infinity)); dist.set(from, 0);
  const todo = new Set(nodes);
  while (todo.size) {
    let u = ''; let best = Infinity;
    todo.forEach(n => { const d = dist.get(n) ?? Infinity; if (d < best) { best = d; u = n; } });
    if (!u || best === Infinity) break;
    todo.delete(u);
    if (u === to) break;
    for (const l of lines) {
      if (l.a !== u && l.b !== u) continue;
      const v = l.a === u ? l.b : l.a, pts = l.a === u ? l.pts : [...l.pts].reverse();
      const nd = best + lenOf(pts);
      if (nd < (dist.get(v) ?? Infinity)) { dist.set(v, nd); prev.set(v, { n: u, pts }); }
    }
  }
  if (!prev.has(to)) return [];
  const out: Pt[][] = []; let n: string = to;
  while (n !== from) { const s = prev.get(n); if (!s) return []; out.unshift(s.pts); n = s.n; }
  return out.flat();
}

/** where Gama-chan stands at a place: beside its front yard (on the stones in the pond for the river place) */
/** where Gama-chan stands at a place, from its building: front-right by default; at Home left of Tsunagi, at the
    Festival Arcade at its right side (the pond's willow stands tall in front of it) */
const DOOR: Partial<Record<DestId, Pt>> = { home: [-0.2, 1.9], arcade: [2.6, 0.8] };
export function gamaSpot(L: WorldLayout, id: DestId): Pt {
  const [x, z] = nodeAt(L, id);
  if (id === 'rivers') return [x - 0.4, z + 0.3];
  const [lx, lz] = landmarkAt(L, id);            // in front of the building, by its door (not off in the field)
  const [ox, oz] = DOOR[id] ?? [1.5, 1.5];
  return [lx + ox, lz + oz];
}

/** how tall a card standing at depth z may be so that its top lands at frame fraction `top` (just inside the edge):
 *  the far mountain is sized from the camera, so its two summits are always in the picture */
export function heightToTop(L: Pick<WorldLayout, 'across' | 'aspect'>, z: number, top = 0.035): number {
  const p = 40 * Math.PI / 180, k = 70 / (70 - z * Math.cos(p));
  return (((0.5 - top) * L.across * L.aspect) / k + z * Math.sin(p)) / Math.cos(p);
}

/** the stage's camera (papercraft 2D harness defaults): pitch 40°, perspective distance 70 */
export const CAMERA = { pitch: 40, dist: 70 } as const;
/** where a world point lands on the frame, as fractions 0..1 of its width and height (the same maths as the stage) */
export function fracOf(L: Pick<WorldLayout, 'across' | 'aspect'>, x: number, y: number, z: number): Pt {
  const p = CAMERA.pitch * Math.PI / 180, k = CAMERA.dist / (CAMERA.dist - z * Math.cos(p));
  return [0.5 + (x * k) / L.across, 0.5 + ((z * Math.sin(p) - y * Math.cos(p)) * k) / (L.across * L.aspect)];
}

/** the reverse of fracOf on the page (y = 0): which ground point is under a tap at frame fractions (fx, fy) */
export function worldAt(L: Pick<WorldLayout, 'across' | 'aspect'>, fx: number, fy: number): Pt {
  const p = CAMERA.pitch * Math.PI / 180, v = (fy - 0.5) * L.across * L.aspect;
  const z = (v * CAMERA.dist) / (Math.sin(p) * CAMERA.dist + v * Math.cos(p));
  const k = CAMERA.dist / (CAMERA.dist - z * Math.cos(p));
  return [((fx - 0.5) * L.across) / k, z];
}

/**
 * 📍 THE LANDMARKS — the one source of truth for where each place's main building stands (Nov 2026 polish).
 * The scene (tsukubaWorld.ts) draws the farmhouse, the library storehouse, the festival stall, the observatory hut and
 * the lookout tower exactly here, and the signboards hang from the same point, just above each roof, so a label can
 * never drift away from its building at any size. dx / dz: offset from the place's centre; h: the building's height
 * (the card's top). The river place has no building: its label floats over the pond itself.
 */
export const LANDMARKS: Record<DestId, { dx: number; dz: number; h: number; name: string }> = {
  home: { dx: -1.6, dz: -1.4, h: 4.4, name: 'farmhouse' },
  library: { dx: -0.4, dz: -1.4, h: 4.5, name: 'kura library' },
  arcade: { dx: -0.6, dz: -1.5, h: 3.7, name: 'yatai stall' },
  rivers: { dx: 0, dz: 0, h: 0.9, name: 'pond' },
  discovery: { dx: -0.4, dz: -1.6, h: 3.7, name: 'observatory hut' },
  map: { dx: -1.2, dz: -1.8, h: 6.3, name: 'yagura lookout' },
};
/** where a place's main building stands: [x, z, height] */
export function landmarkAt(L: WorldLayout, id: DestId): [number, number, number] {
  const [x, z] = L.at[id], m = LANDMARKS[id];
  return [x + m.dx, z + m.dz, m.h];
}
/** where a place's signboard hangs: the frame point just above its building (the board's bottom edge sits here) */
export function signAnchor(L: WorldLayout, id: DestId): Pt {
  const [x, z, h] = landmarkAt(L, id);
  return fracOf(L, x, h + 0.25, z);
}

/** pick the layout for a width in CSS pixels (the projector always gets the wide one) */
export const layoutFor = (width: number, projector: boolean): LayoutName => (projector || width >= 700 ? 'wide' : 'tall');

/** keep-out for decoration: away from the river, the paths and every place's group */
const memo = new WeakMap<WorldLayout, { river: { dist: (x: number, z: number) => number }; paths: { pts: Pt[] }[] }>();
const geo = (L: WorldLayout) => { let m = memo.get(L); if (!m) { m = { river: riverLine(L), paths: pathLines(L) }; memo.set(L, m); } return m; };
export function freeSpot(L: WorldLayout, x: number, z: number, margin = 0): boolean {
  const G = geo(L);
  if (G.river.dist(x, z) < 3.2 + margin) return false;
  for (const l of G.paths) for (let i = 0; i < l.pts.length; i += 2) { const p = l.pts[i] as Pt; if (Math.hypot(p[0] - x, p[1] - z) < 1.7 + margin) return false; }
  for (const id of DEST_IDS) { const p = L.at[id]; if (Math.hypot(p[0] - x, (p[1] - z) * 1.2) < (id === 'rivers' ? 5.2 : 6.4) + margin) return false; }
  return true;
}

/** which side of Gama-chan the viewer should see for a walking direction (dx right, dz toward the viewer):
 *  walking away = his back, toward = his front, mostly across = his side (mirrored when he walks left) */
export function gamaViewFor(dx: number, dz: number): 'front' | 'back' | 'side' {
  if (Math.abs(dx) > Math.abs(dz) * 1.15) return 'side';
  return dz < 0 ? 'back' : 'front';
}
