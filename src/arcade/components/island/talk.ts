/* 💬 The island Tsunagi's three-tap conversation (Stage 4A, 2026-11). Pure logic: no three.js, no DOM, no audio.
   The stage calls tap() / tick() / spoken() / reset() and carries out the returned effects (move, caption, speak).

   idle ──tap──▶ hello ──(line done, ≥ MIN_MS)──▶ waitHello ──tap──▶ invite ──(done)──▶ waitInvite ──tap──▶ open
     ▲                                              │ 12 s                                  │ 12 s                    │ (done)
     │                                              ▼                                       ▼                         ▼
     └──────────── (done, wave) ◀──────────────── bye ◀───────────────────────────────────────            comic (📖 Tsunagi's Day is open)
     └──────────────────────────── (done, ≈1.5 s) ◀── farewell ("See you tomorrow!") ◀── comicClosed() ──────┘
   - Taps count only in idle / waitHello / waitInvite, and only GAP_MS after the last accepted tap. Every other tap is
     absorbed (no state change, nothing queued), so rapid triple-taps can never skip a step.
   - A busy state (hello, invite, open, farewell, bye) ends only when its line has been spoken (or its reading time has
     passed when there is no clip) AND it has lasted at least its minimum time.
   - Stage 4B adds only physical effects (the timing above is unchanged): tap 2 = hop + wobble, the clay book pops up
     beside Tsunagi and Tsunagi points to it (turns and leans toward it); tap 3 = a happy spin; the book goes away on
     timeout, reset, or when the conversation is over.
   - Pilot (2026-11): after "Let's read together!" the book is put away and the comic opens (effect 'comic'); nothing
     times out while it is open. When it closes, Tsunagi says "See you tomorrow!" and runs again about 1.5 s later.
   - reset() from any state: stop speaking, clear the caption, put the book away, and let Tsunagi run again. While the
     comic is open, a reset waits (a tab switch should not close what the student is reading), unless forced. Used when the island is hidden,
     the tab is hidden, the page is left, or the zoom view opens or closes mid-conversation. */

export type TalkState =
  "idle" | "hello" | "waitHello" | "invite" | "waitInvite" | "open" | "comic" | "farewell" | "bye";
export type Line = { en: string; ja: string };
/** what the stage should do now, in order */
export type Effect =
  | { do: "hold" } /* stop running, face the learner (V-sign stance), subtle idle sway */
  | { do: "dip" } /* small whole-character dip and rise (no squash) */
  | { do: "hop" } /* small straight-up hop */
  | { do: "wobble" } /* playful side-to-side wobble of the whole character (no squash) */
  | {
      do: "spin";
    } /* happy spin: front picture, back picture, front picture (never a mirrored picture) */
  | {
      do: "point";
      on: boolean;
    } /* turn and lean toward the book (Tsunagi has no pointing arm picture) */
  | { do: "book"; show: boolean; delay?: number } /* the clay book beside Tsunagi */
  | { do: "comic" } /* open 📖 Tsunagi's Day; the stage calls comicClosed() when it closes */
  | {
      do: "say";
      token: number;
      parts: string[];
      line: Line;
    } /* speak these parts one after another; show the caption */
  | { do: "hush" } /* stop speaking now */
  | { do: "caption"; line: Line | null }
  | {
      do: "release";
      wave: boolean;
    }; /* hand Tsunagi back to running (after a wave when saying goodbye) */
export type TapResult = { result: "accepted" | "absorbed"; effects: Effect[] };

export const WAIT_MS = 12000; /* how long Tsunagi waits for the next tap */
export const GAP_MS = 900; /* minimum time between two accepted taps */
/* minimum time each busy state lasts, even when its line is short or silent */
const MIN_MS: Record<"hello" | "invite" | "open" | "farewell" | "bye", number> = {
  hello: 900,
  invite: 900,
  open: 900,
  farewell: 1500,
  bye: 1500,
};

/* Lines. Each "part" is spoken on its own, so a part that already has a Kokoro clip is heard even when the next part
   does not have one yet (that part is shown as text only). Existing clips today: "Hello!", "Wow!", "Let's read together!", "See you!". */
export const LINES = {
  hello: { parts: ["Hello!"], line: { en: "Hello!", ja: "こんにちは！" } },
  invite: {
    parts: ["Wow!", "Do you want to hear about my day?"],
    line: {
      en: "Wow! Do you want to hear about my day?",
      ja: "わあ！ツナギの一日のおはなし、聞きたい？",
    },
  },
  open: {
    parts: ["Let's read together!"],
    line: { en: "Let's read together!", ja: "いっしょに読もう！" },
  },
  farewell: { parts: ["See you tomorrow!"], line: { en: "See you tomorrow!", ja: "また明日ね！" } },
  bye: { parts: ["See you!"], line: { en: "See you!", ja: "またね！" } },
} as const;

export type Talk = {
  state: () => TalkState;
  /** is a conversation going on (Tsunagi is held, not running)? */
  active: () => boolean;
  tap: (t: number) => TapResult;
  /** the stage finished speaking the line with this token (or its reading time passed) */
  spoken: (token: number) => void;
  /** advance timers; returns effects when a state ends */
  tick: (t: number) => Effect[];
  /** the comic was closed */
  comicClosed: () => Effect[];
  /** end the conversation now (while the comic is open only when forced) */
  reset: (force?: boolean) => Effect[];
  /** for tests and diagnostics */
  stats: () => { accepted: number; absorbed: number };
};

export function makeTalk(): Talk {
  let st: TalkState = "idle",
    since = 0,
    lastAccept = -Infinity,
    token = 0,
    spokenOk = true;
  let accepted = 0,
    absorbed = 0,
    lastT = 0;
  const now = () => lastT;
  const say = (k: keyof typeof LINES): Effect => {
    token++;
    spokenOk = false;
    const L = LINES[k];
    return { do: "say", token, parts: [...L.parts], line: L.line };
  };
  const enter = (s: TalkState, t: number) => {
    st = s;
    since = t;
  };

  const tap = (t: number): TapResult => {
    lastT = t;
    const open = st === "idle" || st === "waitHello" || st === "waitInvite";
    if (!open || t - lastAccept < GAP_MS) {
      absorbed++;
      return { result: "absorbed", effects: [] };
    }
    lastAccept = t;
    accepted++;
    if (st === "idle") {
      enter("hello", t);
      return { result: "accepted", effects: [{ do: "hold" }, { do: "dip" }, say("hello")] };
    }
    if (st === "waitHello") {
      enter("invite", t);
      return {
        result: "accepted",
        effects: [
          { do: "hop" },
          { do: "wobble" },
          say("invite"),
          { do: "book", show: true, delay: 650 },
          { do: "point", on: true },
        ],
      };
    }
    enter("open", t);
    return {
      result: "accepted",
      effects: [{ do: "point", on: false }, { do: "spin" }, say("open")],
    };
  };

  const spoken = (tk: number) => {
    if (tk === token) spokenOk = true;
  };

  const tick = (t: number): Effect[] => {
    lastT = t;
    const age = t - since;
    switch (st) {
      case "idle":
      case "comic":
        return [];
      case "waitHello":
      case "waitInvite":
        if (age >= WAIT_MS) {
          enter("bye", t);
          return [
            { do: "book", show: false },
            { do: "point", on: false },
            { do: "release", wave: true },
            say("bye"),
          ];
        }
        return [];
      default: {
        const busy = st as keyof typeof MIN_MS;
        if (!spokenOk || age < MIN_MS[busy]) return [];
        if (st === "hello") {
          enter("waitHello", t);
          return [];
        }
        if (st === "invite") {
          enter("waitInvite", t);
          return [];
        }
        if (st === "open") {
          enter("comic", t);
          return [{ do: "book", show: false }, { do: "caption", line: null }, { do: "comic" }];
        }
        /* farewell or bye finished: back to running */
        const wasFarewell = st === "farewell";
        enter("idle", t);
        return [
          { do: "caption", line: null },
          ...(wasFarewell ? [{ do: "release", wave: false } as Effect] : []),
        ];
      }
    }
  };

  const comicClosed = (): Effect[] => {
    if (st !== "comic") return [];
    enter("farewell", now());
    return [say("farewell")];
  };
  const reset = (force = false): Effect[] => {
    if (st === "idle" || (st === "comic" && !force)) return [];
    token++;
    spokenOk = true;
    enter("idle", since);
    return [
      { do: "hush" },
      { do: "caption", line: null },
      { do: "book", show: false },
      { do: "point", on: false },
      { do: "release", wave: false },
    ];
  };

  return {
    state: () => st,
    active: () => st !== "idle",
    tap,
    spoken,
    tick,
    comicClosed,
    reset,
    stats: () => ({ accepted, absorbed }),
  };
}
