import { describe, expect, it } from 'vitest';
import { DEST_IDS } from './gatewayDestinations';
import { LAYOUTS, fracOf, freeSpot, gamaSpot, heightToTop, layoutFor, nodeAt, pathLines, riverLine, riverXAt, routeBetween, type Pt } from './worldLayout';

const layouts = Object.values(LAYOUTS);

describe('🗺️ World Gateway geography', () => {
  it('every place, its signboard and Gama-chan sit inside the picture in both layouts', () => {
    for (const L of layouts) for (const id of DEST_IDS) {
      const [x, z] = nodeAt(L, id);
      for (const [fx, fy] of [fracOf(L, x, 0, z), fracOf(L, ...gamaSpot(L, id).flatMap((v, i) => (i ? [3, v] : [v])) as [number, number, number])]) {
        expect(fx, `${L.name} ${id}`).toBeGreaterThan(0.05); expect(fx).toBeLessThan(0.95);
        expect(fy, `${L.name} ${id}`).toBeGreaterThan(0.05); expect(fy).toBeLessThan(0.97);
      }
    }
  });

  it('Mount Tsukuba is sized from the camera: both summits land just inside the top edge, never cut off', () => {
    for (const L of layouts) {
      const z = L.peaks.z - 1.2, h = heightToTop(L, z, 0.03);
      expect(h, L.name).toBeGreaterThan(6);                           /* a real mountain, not a strip */
      expect(fracOf(L, 0, h, z)[1]).toBeCloseTo(0.03, 3);             /* its top at 3 % of the frame */
      for (const id of DEST_IDS) expect(nodeAt(L, id)[1]).toBeGreaterThan(L.peaks.z + 4);   /* every place in front of it */
    }
  });

  it('the river runs from the saddle between the peaks down past the near edge, through Gama-chan\'s pond', () => {
    for (const L of layouts) {
      const first = L.riverCtrl[0] as Pt, last = L.riverCtrl[L.riverCtrl.length - 1] as Pt;
      expect(Math.abs(first[0] - L.peaks.x)).toBeLessThan(1);
      expect(fracOf(L, last[0], 0, last[1])[1]).toBeGreaterThan(1);
      const [rx, rz] = L.at.rivers;
      expect(Math.abs(riverXAt(L, rz) - rx)).toBeLessThan(0.01);
    }
  });

  it('paths cross the river only at the stepping-stone crossings and at the pond (no bridges)', () => {
    for (const L of layouts) {
      const river = riverLine(L);
      const crossings = [...L.crossZ.map((_, i) => nodeAt(L, 'x' + i)), nodeAt(L, 'rivers')];
      for (const p of pathLines(L)) for (const [x, z] of p.pts) {
        if (river.dist(x, z) > 1.6) continue;                         /* on dry ground */
        expect(crossings.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 4.8), `${L.name} ${p.a}-${p.b} at ${x.toFixed(1)},${z.toFixed(1)}`).toBe(true);
      }
    }
  });

  it('every place can be walked to from every other along the printed paths', () => {
    for (const L of layouts) for (const a of DEST_IDS) for (const b of DEST_IDS) {
      const r = routeBetween(L, a, b);
      expect(r.length, `${L.name} ${a}->${b}`).toBeGreaterThan(0);
      const [ex, ez] = r[r.length - 1] as Pt, [bx, bz] = nodeAt(L, b);
      expect(Math.hypot(ex - bx, ez - bz)).toBeLessThan(0.01);
    }
  });

  it('places do not crowd each other, and the fill keeps off rivers, paths and places', () => {
    for (const L of layouts) {
      for (const a of DEST_IDS) for (const b of DEST_IDS) if (a < b) {
        const [ax, az] = L.at[a], [bx, bz] = L.at[b];
        expect(Math.hypot(ax - bx, az - bz), `${L.name} ${a}/${b}`).toBeGreaterThan(8);
      }
      const [px, pz] = pathLines(L)[0]!.pts[5]!;
      expect(freeSpot(L, px, pz)).toBe(false);
      expect(freeSpot(L, ...L.at.library)).toBe(false);
      expect(freeSpot(L, riverXAt(L, 0), 0)).toBe(false);
    }
  });

  it('phones get the tall layout, everything else (and the projector) the wide one', () => {
    expect(layoutFor(375, false)).toBe('tall');
    expect(layoutFor(768, false)).toBe('wide');
    expect(layoutFor(1400, false)).toBe('wide');
    expect(layoutFor(375, true)).toBe('wide');
  });
});
