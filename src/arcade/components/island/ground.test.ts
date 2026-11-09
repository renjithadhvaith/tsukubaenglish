/* 🦶 Tsunagi's feet stand on what is really drawn (2026-11-09): the lumpy clay and the paddies on top of it. */
import { describe, expect, it } from "vitest";
import { __hf, footY, terrainY } from "./scenery";
import { BACK, FRONT, PICS } from "./actor";

/** a tiny indexed "geometry" holding real triangles */
const tri = (v: number[][]) => {
  const flat = v.flat();
  return { attributes: { position: { count: v.length, getX: (i: number) => flat[i * 3]!, getY: (i: number) => flat[i * 3 + 1]!, getZ: (i: number) => flat[i * 3 + 2]! } }, index: null };
};

describe("the ground under Tsunagi's feet", () => {
  it("follows a lump in the clay, not only the smooth curve", () => {
    __hf.reset();
    /* a flat square at y = 0.15 over (4…6, 4…6): a lump the smooth formula knows nothing about */
    __hf.mesh(tri([[4, 0.15, 4], [6, 0.15, 4], [6, 0.15, 6], [4, 0.15, 4], [6, 0.15, 6], [4, 0.15, 6]]));
    expect(terrainY(5, 5)).toBeCloseTo(0.15, 3);
  });
  it("stands on top of a paddy, and the whole picture's width clears its edge", () => {
    __hf.reset();
    __hf.mesh(tri([[-7, 0, -7], [7, 0, -7], [7, 0, 7], [-7, 0, -7], [7, 0, 7], [-7, 0, 7]]));
    __hf.rect(1, 1, 0.9, 0.8, 0.12);
    expect(terrainY(1, 1)).toBeCloseTo(0.12, 3);
    expect(terrainY(3, 3)).toBeCloseTo(0, 3);
    /* standing just beside the paddy: the centre is on bare ground, but the picture overlaps the paddy's corner */
    expect(terrainY(1.6, 1)).toBeLessThan(0.05);
    expect(footY(1.6, 1, 1, 0)).toBeGreaterThan(0.1);
  });
});

describe("the running frames", () => {
  it("still has all eight measured pictures", () => {
    expect(Object.keys(PICS).sort()).toEqual(["b1", "b2", "b3", "f1", "f2", "f3", "f4", "hero"]);
  });
  it("lifts the same leg in the front and the back views at every step (so a turn never swaps the legs)", () => {
    /* front-1 right knee up, front-3 left foot up; back-3 right foot up, back-1 left foot up (run/README.md) */
    expect(FRONT[0]).toBe("f1"); expect(BACK[0]).toBe("b3");
    expect(FRONT[2]).toBe("f3"); expect(BACK[2]).toBe("b1");
    expect(BACK[1]).toBe("b2"); expect(BACK[3]).toBe("b2");
  });
});
