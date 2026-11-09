import { describe, expect, it } from "vitest";
import { LOOP_LEN, pointAt, tangentAt } from "./route";
import { ISLAND_R, RIDGE, TORII, TORII_POSTS, TREE_SPOTS, FRONT_PADDIES } from "./scenery";
import { TRIPS } from "./route";

const BODY = 0.3; /* half of Tsunagi's running width, plus a little air (figure ≈ 0.55 wide at height 1) */
const CROWN = 0.64; /* the widest tree crown */
const samples = Array.from({ length: 2000 }, (_, i) => pointAt(i / 2000));
/* distance from a point to the torii's top beam (a line segment, turned like the gate) */
function toriiDist([x, z]: [number, number]) {
  const c = Math.cos(TORII.turn),
    s = Math.sin(TORII.turn);
  const ax = TORII.x - c * TORII.half,
    az = TORII.z + s * TORII.half,
    bx = TORII.x + c * TORII.half,
    bz = TORII.z - s * TORII.half;
  const vx = bx - ax,
    vz = bz - az,
    k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(x - (ax + vx * k), z - (az + vz * k));
}

describe("island Tsunagi route", () => {
  it("is a closed loop of a sensible length", () => {
    expect(LOOP_LEN).toBeGreaterThan(15);
    expect(LOOP_LEN).toBeLessThan(40);
    const a = pointAt(0),
      b = pointAt(1);
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(1e-6);
  });
  it("never runs through a tree", () => {
    const closest = Math.min(
      ...samples.flatMap((p) => TREE_SPOTS.map(([x, z]) => Math.hypot(p[0] - x, p[1] - z))),
    );
    expect(closest).toBeGreaterThan(CROWN + BODY);
  });
  it("never runs through the torii", () => {
    expect(Math.min(...samples.map(toriiDist))).toBeGreaterThan(BODY + 0.25);
  });
  it("never climbs onto the mountain and stays inside the island edge", () => {
    for (const [x, z] of samples) {
      if (Math.abs(x) < RIDGE.x + BODY) expect(z).toBeGreaterThan(RIDGE.zFront + 0.6);
      expect(Math.hypot(x, z)).toBeLessThan(ISLAND_R - 1.0);
    }
  });
  it("turns smoothly (no sharp corners)", () => {
    let worst = 0;
    for (let i = 0; i < 400; i++) {
      const a = tangentAt(i / 400),
        b = tangentAt((i + 1) / 400);
      worst = Math.max(worst, Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))));
    }
    expect(worst).toBeLessThan(0.25); /* radians between steps of 1/400 of the loop */
  });
  it("never runs into the (taller, wider) torii pillars on its errands either", () => {
    (Object.keys(TRIPS) as (keyof typeof TRIPS)[]).forEach((id) =>
      TRIPS[id].pts.forEach(([x, z]) => TORII_POSTS.forEach(([a, b]) => expect(Math.hypot(x - a, z - b)).toBeGreaterThan(BODY + 0.08))),
    );
  });
  it("keeps the paddy grid it always had", () => {
    expect(FRONT_PADDIES.length).toBeGreaterThan(15);
    FRONT_PADDIES.forEach(([x, z]) => expect(Math.hypot(x, z)).toBeLessThanOrEqual(6.3));
  });
});
