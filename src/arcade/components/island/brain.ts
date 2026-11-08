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

/* 2026-11, Stage 5: errands. Besides stopping where it stands, Tsunagi now sometimes leaves the loop for a short
   walk with a purpose — a bow at the torii, a sleep in the shade of a tree, a climb to the saddle of Mount
   Tsukuba — and walks back. The paths live in island/route.ts; this file only counts distance along them, so it
   stays pure maths. Errands are OPT-IN: a brain built without `trips` behaves exactly as it did before. */
export type TripId = "torii" | "tree" | "peak" | "glide";
export type TripInfo = {
  u: number;
  len: number;
  stay: number;
  /** an errand that does not walk home: where on the loop it ends instead (the paraglider's landing) */
  endU?: number;
  /** how long the flight home takes (ms) */
  flyMs?: number;
};
export type Mode =
  | "stand" | "run" | "look" | "wave" | "admire" | "nap" | "wake" | "greet" | "held"
  | "walk"   /* on the way out to an errand, or back */
  | "pray"   /* two bows at the torii */
  | "rest"   /* a sleep in the shade */
  | "summit" /* up at the saddle, looking out */
  | "launch" /* behind the mountain, unfolding the wing */
  | "fly"; /* 🪂 gliding down to the plain */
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
  /** on an errand: which one, and how far along its path (0 = on the loop, 1 = at the far end) */
  trip: TripId | null;
  tripS: number;
  /** true while walking home again (the path runs the other way) */
  tripBack: boolean;
};

export const SPEED = 0.75; /* world units per second (a small resident: about 1¼ of its own heights a second) */
export const STRIDE = 0.24; /* world units per step (a quarter of Tsunagi's height): 2 frames per step */
export const NAP_AFTER = 40000; /* ms with nobody near before a nap */
export const GREET_MS = 2400;
const DUR = { look: 1800, wave: 1300, admire: 2400, wake: 520, greet: GREET_MS } as const;
/** how often a stop is an errand rather than a look / wave / admire */
export const TRIP_CHANCE = 0.45;
const ACT: Record<TripId, Mode> = { torii: "pray", tree: "rest", peak: "summit", glide: "launch" };
export const FLY_MS = 7400;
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
  /** leave this out and Tsunagi never goes on an errand (the behaviour before Stage 5) */
  trips?: Partial<Record<TripId, TripInfo>>;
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
  const trips = o.trips && Object.keys(o.trips).length ? o.trips : null;
  const tripIds = trips ? (Object.keys(trips) as TripId[]) : [];
  let trip: TripId | null = null,
    tripS = 0,
    back = false,
    waiting: TripId | null = null, /* chosen, walking round the loop to where its path starts */
    armed = false, /* the path's start has gone by: leave the loop at the next step that lands */
    lastTrip: TripId | null = null; /* so the same errand is not repeated straight away */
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
  const pick = (): Mode | null => {
    if (tripIds.length && rand() < TRIP_CHANCE) {
      /* Two candidates, and take whichever one's path starts sooner, so an errand begins in a few seconds
         instead of after most of a lap. A trip Tsunagi has just come back from is standing right on its own
         starting point, which would otherwise make it win every single time — count that as a whole lap away,
         and never do the same errand twice running. */
      const ahead = (id: TripId) => {
        const g = (((trips![id]!.u - u) % 1) + 1) % 1;
        return g < 0.04 || id === lastTrip ? g + 1 : g;
      };
      const roll = () => tripIds[Math.min(tripIds.length - 1, Math.floor(rand() * tripIds.length))]!;
      let a = roll(),
        b = roll();
      if (tripIds.length > 1 && a === lastTrip && b === lastTrip) {
        while (a === lastTrip) a = roll();
      }
      waiting = ahead(a) <= ahead(b) ? a : b;
      return null; /* keep running until that starting point comes round */
    }
    const r = rand();
    return r < 0.4 ? "look" : r < 0.65 ? "wave" : "admire";
  };
  /** has the loop just passed `target` on the way from a to b? (u wraps at 1) */
  const crossed = (a: number, b: number, target: number) =>
    b >= a ? target > a && target <= b : target > a || target <= b;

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
    else if (mode === "rest") {
      back = true;
      go("walk", t);
    } /* someone came near: get up and head back */
  };
  const greet = (t: number) => {
    if (mode === "stand") return;
    lastPoke = t;
    waiting = null;
    armed = false;
    trip = null;
    tripS = 0;
    back = false; /* a tap always wins: drop the errand and come back to the loop */
    go("greet", t);
  };
  const hold = (t: number) => {
    if (mode === "stand") return;
    lastPoke = t;
    waiting = null;
    armed = false;
    trip = null;
    tripS = 0;
    back = false;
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
      trip,
      tripS,
      tripBack: back,
    };
    const k = (ms: number) => Math.min(1, Math.max(0, (t - since) / ms));
    switch (mode) {
      case "stand":
        break;
      case "run": {
        const acc = k(400); /* get going gently after a stop */
        const dist = speed * acc * dt;
        const u0now = u;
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
        /* the start of the path may go by in the middle of a step, so remember it and leave the loop as soon as
           the next foot lands — Tsunagi never changes direction in mid-stride */
        if (waiting && trips && crossed(u0now, u, trips[waiting]!.u)) armed = true;
        if (armed && waiting && trips && p.landed) {
          armed = false;
          trip = waiting;
          waiting = null;
          u = trips[trip]!.u; /* start the walk exactly where the path leaves the loop */
          tripS = 0;
          back = false;
          go("walk", t);
          return { ...p, mode: "walk", u, trip, tripS: 0, tripBack: false };
        }
        if (!pending && !waiting && t - lastPoke >= napAfter) pending = "nap";
        else if (!pending && !waiting && t >= next) pending = pick();
        p.frame = Math.floor(phase / (Math.PI / 2)) % 4;
        break;
      }
      /* ── errands (Stage 5) ───────────────────────────────────────────────────────────────────────── */
      case "walk": {
        const inf = trips && trip ? trips[trip]! : null;
        if (!inf) {
          go("run", t);
          break;
        }
        const acc = k(300);
        const dist = speed * acc * dt;
        const before = Math.floor(phase / Math.PI);
        phase += (Math.PI * dist) / STRIDE;
        if (Math.floor(phase / Math.PI) !== before) p.landed = true;
        tripS += ((back ? -1 : 1) * dist) / inf.len;
        if (!back && tripS >= 1) {
          tripS = 1;
          go(ACT[trip!], t);
        } else if (back && tripS <= 0) {
          tripS = 0;
          lastTrip = trip;
          trip = null;
          go("run", t);
        }
        p.frame = Math.floor(phase / (Math.PI / 2)) % 4;
        p.trip = trip;
        p.tripS = Math.min(1, Math.max(0, tripS));
        p.tripBack = back;
        break;
      }
      case "pray": {
        /* 二礼: a deep bow, up, and a second one */
        const q = k(trips && trip ? trips[trip]!.stay : 3600);
        const b1 = Math.sin(Math.PI * Math.min(1, Math.max(0, (q - 0.08) / 0.3)));
        const b2 = Math.sin(Math.PI * Math.min(1, Math.max(0, (q - 0.46) / 0.3)));
        p.bow = 0.44 * Math.max(0, Math.max(b1, b2));
        if (q >= 1) {
          back = true;
          go("walk", t);
        }
        break;
      }
      case "rest": {
        const q = k(trips && trip ? trips[trip]!.stay : 7200);
        p.bow = 0.13 * Math.min(1, (t - since) / 500);
        p.sleep = Math.min(1, (t - since) / NAP_ZS);
        if (q >= 1) {
          back = true;
          go("walk", t);
        }
        break;
      }
      /* 🪂 out of sight behind the crest: shake the wing out, then step off */
      case "launch": {
        if (k(trips && trip ? trips[trip]!.stay : 1900) >= 1) go("fly", t);
        break;
      }
      case "fly": {
        const inf = trips && trip ? trips[trip]! : null;
        const q = k(inf?.flyMs ?? FLY_MS);
        tripS = q; /* the shared value, not just the pose: the block after this switch reads it back */
        p.tripS = q;
        p.trip = trip;
        p.bow = 0.1 * Math.sin(Math.PI * q); /* leaning into the air */
        p.roll = 0.09 * Math.sin(2 * Math.PI * 1.5 * q);
        if (q >= 1) {
          if (inf?.endU != null) u = inf.endU;
          lastTrip = trip;
          trip = null;
          tripS = 0;
          back = false;
          go("run", t);
        }
        break;
      }
      case "summit": {
        const q = k(trips && trip ? trips[trip]!.stay : 4200);
        p.bow = -0.17 * Math.sin(Math.PI * q); /* look out over the plain */
        p.turn = 0.3 * Math.sin(2 * Math.PI * q);
        if (!cued && q >= 0.2) {
          cued = true;
          p.cue = "admire";
        }
        if (q >= 1) {
          back = true;
          go("walk", t);
        }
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
    if (trip) {
      p.trip = trip;
      p.tripS = Math.min(1, Math.max(0, tripS));
      p.tripBack = back;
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
