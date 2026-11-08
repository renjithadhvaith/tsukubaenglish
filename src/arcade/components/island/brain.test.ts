import { describe, expect, it } from "vitest";
import { GREET_MS, makeBrain, NAP_AFTER, type Mode, type Pose } from "./brain";

/* a fixed "random" so every run is the same */
const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length] ?? 0.5;
};
/** run the brain at 12 frames a second from t0 for ms, collecting every pose */
function run(
  b: ReturnType<typeof makeBrain>,
  t0: number,
  ms: number,
  every = 83,
): { t: number; poses: Pose[] } {
  const poses: Pose[] = [];
  let t = t0;
  for (; t <= t0 + ms; t += every) poses.push(b.tick(t));
  return { t, poses };
}

describe("island Tsunagi brain", () => {
  it("stands still until begin(), then runs forward along the loop", () => {
    const b = makeBrain({ loopLen: 20, u0: 0.3, rand: seq([0.5]) });
    const still = run(b, 0, 1000).poses;
    expect(still.every((p) => p.mode === "stand" && p.u === 0.3 && p.lift === 0)).toBe(true);
    expect(b.busy(1000)).toBe(false);
    b.begin(1000);
    const moving = run(b, 1000, 3000).poses;
    expect(moving.at(-1)!.u).toBeGreaterThan(0.3);
    expect(moving.some((p) => p.landed)).toBe(true);
    expect(b.busy(4000)).toBe(true);
  });

  it("never goes below the ground and wraps around the loop", () => {
    const b = makeBrain({ loopLen: 2, u0: 0.9, rand: seq([0.05, 0.9, 0.3, 0.7]) });
    b.begin(0);
    const { poses } = run(b, 0, 30000);
    expect(poses.every((p) => p.lift >= 0 && p.u >= 0 && p.u < 1)).toBe(true);
    expect(poses.some((p) => p.u < 0.5)).toBe(true); /* went past 1 and wrapped */
  });

  it("stops for look, wave and admire, always on the ground, and comes back to running", () => {
    let s = 12345;
    const lcg = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    }; /* seeded */
    const b = makeBrain({ loopLen: 20, u0: 0, rand: lcg });
    b.begin(0);
    const seen = new Set<Mode>();
    let t = 0;
    let admireCues = 0;
    let prev: Pose | null = null;
    for (; t < 180000; t += 83) {
      const q = b.tick(t);
      /* a stop only starts from the ground (the step before it had landed) */
      if (prev && prev.mode === "run" && q.mode !== "run" && q.mode !== "nap")
        expect(q.landed).toBe(true);
      prev = q;
      seen.add(q.mode);
      if (q.cue === "admire") admireCues++;
      if (t % 10000 < 83) b.poke(t); /* someone stays near, so no nap */
    }
    expect(seen.has("look") && seen.has("wave") && seen.has("admire") && seen.has("run")).toBe(
      true,
    );
    expect(seen.has("nap")).toBe(false);
    expect(admireCues).toBeGreaterThan(0);
  });

  it("naps after a while with nobody near, then stops moving", () => {
    const b = makeBrain({ loopLen: 20, u0: 0, rand: seq([0.5]) });
    b.begin(0);
    const { t } = run(b, 0, NAP_AFTER + 6000);
    expect(b.mode()).toBe("nap");
    expect(b.busy(t)).toBe(false);
    const p = b.tick(t);
    expect(p.sleep).toBe(1);
  });

  it("wakes with a hop when poked during a nap, then runs again", () => {
    const b = makeBrain({ loopLen: 20, u0: 0, rand: seq([0.5]) });
    b.begin(0);
    let { t } = run(b, 0, NAP_AFTER + 6000);
    b.poke(t);
    expect(b.mode()).toBe("wake");
    const wake = run(b, t, 600);
    t = wake.t;
    expect(wake.poses.some((p) => p.lift > 1)).toBe(true);
    expect(b.mode()).toBe("run");
    expect(b.busy(t)).toBe(true);
  });

  it("running frames go 0 → 1 → 2 → 3 → 0 in order, never skipping, and a step ends only as a foot lands", () => {
    const b = makeBrain({ loopLen: 50, u0: 0, rand: seq([0.5]), napAfter: 1e9 });
    b.begin(0);
    const { poses } = run(b, 0, 4500); /* before the first stop (5 s or more) */
    const frames = poses.filter((p) => p.mode === "run").map((p) => p.frame);
    expect(frames.every((f) => f >= 0 && f <= 3)).toBe(true);
    for (let i = 1; i < frames.length; i++) {
      const d = (frames[i]! - frames[i - 1]! + 4) % 4;
      expect(d === 0 || d === 1).toBe(true);
    }
    expect(new Set(frames).size).toBe(4);
    /* step boundaries (landed) happen exactly when the cycle passes from a landing frame (1 or 3) to the next step */
    poses.forEach((p, i) => {
      if (p.landed && p.mode === "run" && i > 0) expect([1, 3]).toContain(poses[i - 1]!.frame);
    });
  });

  it("frames follow distance, not time: half speed shows the same frame after the same distance", () => {
    const frameAfter = (speed: number, dist: number) => {
      const b = makeBrain({ loopLen: 1000, u0: 0, rand: seq([0.5]), napAfter: 1e9, speed });
      b.begin(0);
      b.tick(0);
      let t = 0,
        p = b.tick(0);
      const ms = (dist / speed) * 1000 + 400 * 0.5; /* + the gentle 0.4 s start (half distance) */
      for (t = 0; t <= ms; t += 20) p = b.tick(t);
      return { frame: p.frame, u: p.u };
    };
    const slow = frameAfter(0.4, 1.0),
      fast = frameAfter(0.8, 1.0);
    expect(Math.abs(slow.u - fast.u) * 1000).toBeLessThan(0.05); /* same distance travelled */
    expect(slow.frame).toBe(fast.frame);
  });

  it("a tap stops Tsunagi at once, holds the greeting, then runs on", () => {
    const b = makeBrain({ loopLen: 20, u0: 0, rand: seq([0.5]) });
    b.begin(0);
    let { t } = run(b, 0, 2000);
    b.greet(t);
    const hold = run(b, t, GREET_MS - 200);
    t = hold.t;
    expect(hold.poses.every((p) => p.mode === "greet" && p.lift === 0 && p.roll === 0)).toBe(true);
    expect(new Set(hold.poses.map((p) => p.u)).size).toBe(1); /* not moving along the loop */
    run(b, t, 400);
    expect(b.mode()).toBe("run");
  });

  it("does not jump ahead after a long pause (hidden tab)", () => {
    const b = makeBrain({ loopLen: 20, u0: 0, rand: seq([0.5]) });
    b.begin(0);
    const a = b.tick(500).u;
    const c = b.tick(500 + 120000).u; /* two minutes later */
    expect(c - a).toBeLessThan(0.01);
  });
});
