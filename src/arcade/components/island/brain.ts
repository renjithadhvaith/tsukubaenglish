/* 🧠 What the island's Tsunagi is doing (Stage 3, 2026-11). Pure maths, no three.js and no DOM, so it can be tested.
   tick() is called with the time (ms) and returns a Pose; island/actor.ts turns the pose into movement on the island.
   Modes:
   - stand  before the arrival has finished (and always when motion is off: the actor never calls begin())
   - run    along the loop, drawn with the real running frames (4 per cycle = 2 steps). The frame moves on with the
            DISTANCE travelled (STRIDE per step), not with a timer, so the feet stay planted at any speed (also while
            speeding up after a stop). A step ends when the feet land: that is where stops and direction changes happen.
   - look   stops and looks left and right          ┐ one of these every 5–9 s of running,
   - wave   two happy little hops with a wiggle      │ always starting when the feet are on the ground
   - admire stops, looks up at the mountain (the    │
            peaks answer with a tiny hop: cue)       ┘
   - nap    after NAP_AFTER ms with nobody near (no pointer, no tap): bows the head, three "z"s float up,
            then everything stands still and the stage stops drawing (battery-friendly)
   - wake   poke() during a nap: a surprised hop, then back to running
   - held   hold(): the island conversation (island/talk.ts) has Tsunagi: it stands facing the learner with a subtle
            idle sway, does not nap, until release() (straight to running, or a goodbye wave first).
   - greet  greet(): the student tapped Tsunagi. Stops at once, turns to the student and holds the V-sign pose
            (GREET_MS), then runs on. (The three-tap talk comes in a later stage.)
   Nothing here mirrors, stretches or squashes the picture: the pose only moves, lifts, sways (roll), turns (turn)
   or bows (bow) the whole card. */

export type Mode = "stand" | "run" | "look" | "wave" | "admire" | "nap" | "wake" | "greet" | "held";
export type Pose = {
  mode: Mode;
  /** where on the loop, 0 … 1 (wraps) */
  u: number;
  /** running frame 0 … 3 (two per step: 0 raise, 1 land, 2 raise, 3 land), −1 when not running */
  frame: number;
  /** height above the ground, in hop heights (1 = a normal hop) */
  lift: number;
  /** side-to-side sway of the whole card, radians (+ = toward the left) */
  roll: number;
  /** extra turn (look left / right), radians */
  turn: number;
  /** head bow, radians (+ = toward the student, − = looking up) */
  bow: number;
  /** nap "z"s: −1 = none, 0 … 1 = floating up, 1 = done (one small z stays) */
  sleep: number;
  /** true on the frame a step ends (the foot lands): dust puff, and the only moment the view may switch front ↔ back */
  landed: boolean;
  /** 'admire' on the one frame the peaks should answer */
  cue: "admire" | null;
};

export const SPEED = 0.75; /* world units per second (a small resident: about 1¼ of its own heights a second) */
export const STRIDE = 0.24; /* world units per step (a quarter of Tsunagi's height): 2 frames per step */
export const NAP_AFTER = 40000; /* ms with nobody near before a nap */
export const GREET_MS = 2400;
const DUR = { look: 1800, wave: 1300, admire: 2400, wake: 520, greet: GREET_MS } as const;
const NAP_ZS = 3200; /* ms for the three z's */

export type Brain = {
  /** start running (after the arrival) */
  begin: (t: number) => void;
  /** someone is near (pointer, tap, zoom, the island scrolled back into view): no nap for a while, and wake up */
  poke: (t: number) => void;
  /** the student tapped Tsunagi: stop, face them, hold the V-sign */
  greet: (t: number) => void;
  /** the conversation takes Tsunagi: stop, face the learner, stay (no nap) */
  hold: (t: number) => void;
  /** the conversation is over: run again (wave = wave goodbye first) */
  release: (t: number, wave?: boolean) => void;
  tick: (t: number) => Pose;
  /** still moving? false while standing or once the nap has settled */
  busy: (t: number) => boolean;
  mode: () => Mode;
};

export function makeBrain(o: {
  loopLen: number;
  u0: number;
  rand?: () => number;
  napAfter?: number;
  speed?: number;
}): Brain {
  const speed = o.speed ?? SPEED;
  const rand = o.rand || Math.random;
  const napAfter = o.napAfter ?? NAP_AFTER;
  let mode: Mode = "stand",
    since = 0,
    last = -1,
    lastPoke = 0;
  let u = o.u0,
    phase = 0,
    next = 0;
  let pending: Mode | null = null,
    cued = false;
  const later = (t: number) => t + 5000 + rand() * 4000;
  const go = (m: Mode, t: number) => {
    mode = m;
    since = t;
    cued = false;
    pending = null;
    if (m === "run") {
      next = later(t);
      phase = 0;
    }
  };
  const pick = (): Mode => {
    const r = rand();
    return r < 0.4 ? "look" : r < 0.65 ? "wave" : "admire";
  };

  const begin = (t: number) => {
    if (mode === "stand") {
      lastPoke = t;
      last = t;
      go("run", t);
    }
  };
  const poke = (t: number) => {
    lastPoke = t;
    if (mode === "nap") go("wake", t);
  };
  const greet = (t: number) => {
    if (mode === "stand") return;
    lastPoke = t;
    go("greet", t);
  };
  const hold = (t: number) => {
    if (mode === "stand") return;
    lastPoke = t;
    go("held", t);
  };
  const release = (t: number, wave = false) => {
    if (mode !== "held") return;
    lastPoke = t;
    go(wave ? "wave" : "run", t);
  };

  const tick = (t: number): Pose => {
    const dt =
      last < 0
        ? 0
        : Math.min(0.1, Math.max(0, (t - last) / 1000)); /* a long pause (hidden tab) never jumps */
    last = t;
    const p: Pose = {
      mode,
      u,
      frame: -1,
      lift: 0,
      roll: 0,
      turn: 0,
      bow: 0,
      sleep: -1,
      landed: false,
      cue: null,
    };
    const k = (ms: number) => Math.min(1, Math.max(0, (t - since) / ms));
    switch (mode) {
      case "stand":
        break;
      case "run": {
        const acc = k(400); /* get going gently after a stop */
        const dist = speed * acc * dt;
        u = (u + dist / o.loopLen) % 1;
        const before = Math.floor(phase / Math.PI);
        phase += (Math.PI * dist) / STRIDE; /* one step (π) per STRIDE travelled */
        const landed = Math.floor(phase / Math.PI) !== before;
        if (landed) {
          p.landed = true;
          if (pending) {
            const m = pending;
            go(m, t);
            return { ...p, mode: m, u };
          }
        }
        if (!pending && t - lastPoke >= napAfter) pending = "nap";
        else if (!pending && t >= next) pending = pick();
        p.frame = Math.floor(phase / (Math.PI / 2)) % 4;
        break;
      }
      case "look": {
        const q = k(DUR.look);
        p.turn = 0.35 * Math.sin(2 * Math.PI * q);
        if (q >= 1) go("run", t);
        break;
      }
      case "wave": {
        const q = k(DUR.wave);
        p.roll = 0.12 * Math.sin(2 * Math.PI * 3 * q) * (1 - q);
        p.lift = 0.6 * Math.abs(Math.sin(2 * Math.PI * q));
        if (q >= 1) go("run", t);
        break;
      }
      case "admire": {
        const q = k(DUR.admire);
        p.bow = -0.14 * Math.sin(Math.PI * q); /* look up, then back */
        if (!cued && q >= 0.25) {
          cued = true;
          p.cue = "admire";
        }
        if (q >= 1) go("run", t);
        break;
      }
      case "nap": {
        p.bow = 0.1 * k(600);
        p.sleep = k(NAP_ZS);
        break;
      }
      case "greet": {
        if (k(DUR.greet) >= 1) go("run", t);
        break;
      }
      case "held": {
        p.roll = 0.035 * Math.sin((t - since) / 520);
        break;
      } /* subtle idle sway; waits for release() */
      case "wake": {
        const q = k(DUR.wake);
        p.lift = 2.2 * Math.sin(Math.PI * q);
        if (q >= 1) go("run", t);
        break;
      }
    }
    if (mode === "run" && p.frame < 0)
      p.frame =
        Math.floor(phase / (Math.PI / 2)) %
        4; /* a stop just ended: straight into the first running frame */
    p.mode = mode;
    p.u = u;
    return p;
  };

  const busy = (t: number) => mode !== "stand" && !(mode === "nap" && t - since > NAP_ZS + 200);
  return { begin, poke, greet, hold, release, tick, busy, mode: () => mode };
}
