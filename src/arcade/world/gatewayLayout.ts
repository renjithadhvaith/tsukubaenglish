/* 🗺️ World Gateway layout maths (pure, tested). Two hand-placed layouts of the same six islands:
   - wide (desktop, tablet landscape, classroom projector): Mount Tsukuba across the top, the river spreading out below
   - tall (phones and narrow tablets): one river winding down the screen, islands left and right of it
   Every path on the map is computed from CONNECTIONS (gatewayDestinations.ts), so the drawing always shows the real
   links in the registry — add a link there and it appears here. */
import { CONNECTIONS, type Connection, type DestId } from './gatewayDestinations';

export type LayoutName = 'wide' | 'tall';
export type Pt = { x: number; y: number };

export interface MapLayout {
  name: LayoutName;
  w: number;
  h: number;
  /** island centres */
  at: Record<DestId, Pt>;
  /** island size (half width of the grass top) */
  r: number;
  /** Mount Tsukuba: centre of the saddle and the size of the range */
  peaks: { x: number; y: number; s: number };
  /** where Gama-chan stands next to each island (relative to the island centre) */
  dock: Pt;
}

export const LAYOUTS: Record<LayoutName, MapLayout> = {
  wide: {
    name: 'wide', w: 1200, h: 720, r: 92,
    peaks: { x: 600, y: 150, s: 1 },
    dock: { x: -96, y: 14 },
    at: {
      home: { x: 600, y: 268 },
      library: { x: 290, y: 370 },
      arcade: { x: 910, y: 370 },
      rivers: { x: 600, y: 560 },
      map: { x: 190, y: 600 },
      discovery: { x: 1010, y: 600 },
    },
  },
  tall: {
    name: 'tall', w: 600, h: 1240, r: 96,
    peaks: { x: 300, y: 150, s: 0.62 },
    dock: { x: -92, y: 12 },
    at: {
      home: { x: 300, y: 300 },
      library: { x: 150, y: 520 },
      arcade: { x: 450, y: 520 },
      rivers: { x: 300, y: 770 },
      map: { x: 150, y: 1030 },
      discovery: { x: 450, y: 1030 },
    },
  },
};

/** how much each link bows to the side (fraction of its length; + = to the right when walking from → to) */
const BEND: Record<string, number> = {
  'home>library': -0.16,
  'home>arcade': 0.16,
  'library>arcade': 0.2,
  'library>rivers': -0.14,
  'rivers>discovery': -0.18,
  'rivers>map': 0.18,
  'discovery>library': -0.12,
  'map>library': 0.1,
  'map>discovery': 0.16,
};
export const connKey = (c: Pick<Connection, 'from' | 'to'>) => c.from + '>' + c.to;

export interface ConnPath {
  conn: Connection;
  key: string;
  d: string;
  /** the middle of the curve (a bridge or a sign sits here) */
  mid: Pt;
  /** direction of the curve at the middle, in degrees */
  angle: number;
}

/** a gentle quadratic curve from island to island, starting and ending at the island's rim (not its centre) */
export function connPath(L: MapLayout, c: Connection): ConnPath {
  const a = L.at[c.from], b = L.at[c.to];
  const dx = b.x - a.x, dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  /* leave each island from its rim (an ellipse, flatter than it is wide) */
  const rim = (u: number, v: number) => L.r * 0.92 / Math.sqrt(u * u + (v * v) / 0.3);
  const ra = rim(ux, uy), rb = rim(ux, uy);
  const p0 = { x: a.x + ux * ra, y: a.y + uy * ra * 0.55 };
  const p2 = { x: b.x - ux * rb, y: b.y - uy * rb * 0.55 };
  const bend = BEND[connKey(c)] ?? 0;
  /* the side to the right of the walking direction is (-uy, ux) in screen coordinates */
  const cx = (p0.x + p2.x) / 2 + -uy * bend * len, cy = (p0.y + p2.y) / 2 + ux * bend * len;
  const mid = { x: 0.25 * p0.x + 0.5 * cx + 0.25 * p2.x, y: 0.25 * p0.y + 0.5 * cy + 0.25 * p2.y };
  const tx = p2.x - p0.x, ty = p2.y - p0.y; /* tangent of a quadratic at t = .5 is P2 − P0 */
  const r1 = (n: number) => Math.round(n * 10) / 10;
  return {
    conn: c, key: connKey(c),
    d: `M${r1(p0.x)} ${r1(p0.y)} Q${r1(cx)} ${r1(cy)} ${r1(p2.x)} ${r1(p2.y)}`,
    mid: { x: r1(mid.x), y: r1(mid.y) },
    angle: r1((Math.atan2(ty, tx) * 180) / Math.PI),
  };
}

export const connPaths = (L: MapLayout): ConnPath[] => CONNECTIONS.map(c => connPath(L, c));

/** the stream from the saddle of Mount Tsukuba down to Home, and on to Gama-chan's pond (geography, not a link) */
export function sourceStream(L: MapLayout): string {
  const p = L.peaks, h = L.at.home, r = L.at.rivers;
  const k = p.s;
  return `M${p.x} ${p.y + 6 * k} C${p.x - 14 * k} ${p.y + 50 * k} ${h.x + 22} ${h.y - 70} ${h.x + 6} ${h.y - 30}`
    + ` M${h.x - 4} ${h.y + 34} C${h.x - 30} ${(h.y + r.y) / 2 - 30} ${r.x + 30} ${(h.y + r.y) / 2 + 30} ${r.x} ${r.y - 40}`;
}

/** where Gama-chan stands for an island (inside the map, in viewBox units) */
export function dockAt(L: MapLayout, id: DestId): Pt {
  const p = L.at[id];
  /* islands near the left edge: stand on the right instead, so he never leaves the map */
  const side = p.x + L.dock.x < 50 ? -1 : 1;
  return { x: p.x + L.dock.x * side, y: p.y + L.dock.y };
}

/** pick the layout for a width in CSS pixels (projector always gets the wide one) */
export const layoutFor = (width: number, projector: boolean): LayoutName => (projector || width >= 640 ? 'wide' : 'tall');
