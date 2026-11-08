import { describe, expect, it } from "vitest";
import { GAP_MS, LINES, makeTalk, WAIT_MS, type Effect } from "./talk";

/** a tiny driver: taps at given times, finishes each line `speakMs` after it starts (null = never), ticks every 20 ms;
    the comic is "read" for readMs, then closed */
function drive(script: {
  taps: number[];
  until: number;
  speakMs?: number | null;
  resetAt?: number[];
  readMs?: number;
}) {
  let closeAt = -1;
  const readMs = script.readMs ?? 3000;
  const talk = makeTalk();
  const log: { t: number; state: string; fx: Effect[] }[] = [];
  const results: string[] = [];
  const pending: { at: number; token: number }[] = [];
  const speakMs = script.speakMs === undefined ? 600 : script.speakMs;
  const handle = (t: number, fx: Effect[]) => {
    if (fx.length) log.push({ t, state: talk.state(), fx });
    fx.forEach((e) => {
      if (e.do === "say" && speakMs !== null) pending.push({ at: t + speakMs, token: e.token });
      if (e.do === "comic") closeAt = t + readMs;
    });
  };
  for (let t = 0; t <= script.until; t += 20) {
    pending.filter((p) => p.at <= t).forEach((p) => talk.spoken(p.token));
    pending.splice(0, pending.length, ...pending.filter((p) => p.at > t));
    if (t === closeAt) {
      closeAt = -1;
      talk.tick(t);
      handle(t, talk.comicClosed());
    }
    if (script.resetAt?.includes(t)) handle(t, talk.reset());
    if (script.taps.includes(t)) {
      const r = talk.tap(t);
      results.push(r.result);
      handle(t, r.effects);
    }
    handle(t, talk.tick(t));
  }
  return { talk, log, results };
}
const states = (log: { state: string }[]) => log.map((l) => l.state);

describe("island Tsunagi conversation", () => {
  it('three spaced taps go hello → invite → open → the comic → "See you tomorrow!" → back to running', () => {
    const { talk, log, results } = drive({ taps: [0, 2000, 4000], until: 12000 });
    expect(results).toEqual(["accepted", "accepted", "accepted"]);
    expect(states(log)).toEqual(["hello", "invite", "open", "comic", "farewell", "idle"]);
    const said = log
      .flatMap((l) => l.fx)
      .filter((e): e is Extract<Effect, { do: "say" }> => e.do === "say")
      .map((e) => e.line.en);
    expect(said).toEqual([
      LINES.hello.line.en,
      LINES.invite.line.en,
      LINES.open.line.en,
      LINES.farewell.line.en,
    ]);
    expect(log.find((l) => l.state === "comic")!.fx).toEqual([
      { do: "book", show: false },
      { do: "caption", line: null },
      { do: "comic" },
    ]);
    expect(said[1]).toMatch(
      /Do you want to hear about my day\?$/,
    ); /* the second step always ends with the invitation */
    expect(log.at(-1)!.fx).toContainEqual({ do: "release", wave: false });
    expect(talk.active()).toBe(false);
  });

  it("a rapid triple-tap counts once: the other two taps are absorbed", () => {
    const { talk, results } = drive({ taps: [0, 60, 120], until: 1500 });
    expect(results).toEqual(["accepted", "absorbed", "absorbed"]);
    expect(talk.state()).toBe("waitHello");
  });

  it("taps while Tsunagi is still speaking are absorbed, and are not remembered for later", () => {
    const { talk, results } = drive({ taps: [0, 1000, 1500], until: 2200, speakMs: 1800 });
    expect(results).toEqual(["accepted", "absorbed", "absorbed"]);
    expect(talk.state()).toBe("waitHello"); /* the absorbed taps did not move it on afterwards */
  });

  it("needs at least 0.9 s between accepted taps, even when the line was short", () => {
    const t = makeTalk();
    expect(t.tap(0).result).toBe("accepted");
    const say = (fx: Effect[]) => fx.find((e) => e.do === "say") as Extract<Effect, { do: "say" }>;
    t.spoken(1);
    t.tick(GAP_MS);
    expect(t.state()).toBe("waitHello");
    expect(t.tap(GAP_MS - 1).result).toBe("absorbed");
    const r = t.tap(GAP_MS);
    expect(r.result).toBe("accepted");
    expect(say(r.effects).line.en).toMatch(/hear about my day/);
  });

  it("a missing clip never blocks: the step ends as soon as the stage reports its reading time is over", () => {
    const { talk } = drive({ taps: [0], until: 3000, speakMs: 2200 });
    expect(talk.state()).toBe("waitHello");
  });

  it('a line that never reports "spoken" keeps the step busy (the stage always reports: clip end, reading timer or watchdog)', () => {
    const { talk } = drive({ taps: [0], until: 5000, speakMs: null });
    expect(talk.state()).toBe("hello");
  });

  it("times out after 12 s of waiting at the first step: waves, says goodbye, runs again", () => {
    const { log, talk } = drive({ taps: [0], until: 600 + 900 + WAIT_MS + 3000 });
    const bye = log.find((l) => l.state === "bye")!;
    expect(bye.fx).toContainEqual({ do: "release", wave: true });
    expect(bye.t).toBeGreaterThanOrEqual(900 + WAIT_MS);
    expect(talk.state()).toBe("idle");
  });

  it("times out after 12 s of waiting at the invitation too", () => {
    const { log, talk } = drive({ taps: [0, 2000], until: 2000 + 900 + WAIT_MS + 3000 });
    expect(states(log)).toEqual(["hello", "invite", "bye", "idle"]);
    expect(talk.state()).toBe("idle");
  });

  it("after a timeout the next tap starts again from hello", () => {
    const { results, log } = drive({
      taps: [0, 900 + WAIT_MS + 3000],
      until: 900 + WAIT_MS + 5000,
    });
    expect(results).toEqual(["accepted", "accepted"]);
    expect(log.filter((l) => l.state === "hello").length).toBe(2);
  });

  it("reset at any step stops speaking, clears the caption and lets Tsunagi run; then hello starts again", () => {
    for (const at of [300, 2500, 4300]) {
      /* during hello, waiting at invite, during open */
      const { log, talk } = drive({ taps: [0, 2000, 4000], until: 6000, resetAt: [at] });
      const r = log.find((l) => l.t === at && l.fx.some((e) => e.do === "hush"))!;
      expect(r.fx).toEqual([
        { do: "hush" },
        { do: "caption", line: null },
        { do: "book", show: false },
        { do: "point", on: false },
        { do: "release", wave: false },
      ]);
      expect(talk.state()).not.toBe(
        "comic",
      ); /* (a later tap may have started a new conversation) */
    }
    const t = makeTalk();
    expect(t.reset()).toEqual([]); /* nothing to reset when idle */
  });

  it("Stage 4B: tap 2 hops, wobbles, shows the book and points; tap 3 spins; the book goes away when it is over", () => {
    const { log } = drive({ taps: [0, 2000, 4000], until: 12000 });
    const fx = (st: string) =>
      log
        .filter((l) => l.state === st)
        .flatMap((l) => l.fx)
        .map((e) => e.do + ("show" in e ? ":" + e.show : "") + ("on" in e ? ":" + e.on : ""));
    expect(fx("invite")).toEqual(["hop", "wobble", "say", "book:true", "point:true"]);
    expect(fx("open")).toEqual(["point:false", "spin", "say"]);
    expect(fx("comic")).toEqual(["book:false", "caption", "comic"]);
    expect(fx("idle")).toEqual(["caption", "release"]);
  });

  it("Stage 4B: on a timeout at the invitation the book goes away and Tsunagi stops pointing before waving", () => {
    const { log } = drive({ taps: [0, 2000], until: 2000 + 900 + WAIT_MS + 3000 });
    const bye = log.find((l) => l.state === "bye")!;
    expect(bye.fx.slice(0, 3)).toEqual([
      { do: "book", show: false },
      { do: "point", on: false },
      { do: "release", wave: true },
    ]);
  });

  it('while the comic is open nothing times out, a reset waits (unless forced), and closing it says "See you tomorrow!"', () => {
    const { talk, log } = drive({
      taps: [0, 2000, 4000],
      until: 30000,
      readMs: 22000,
      resetAt: [12000],
    });
    expect(log.some((l) => l.t === 12000 && l.fx.some((e) => e.do === "hush"))).toBe(
      false,
    ); /* the reset waited */
    expect(log.some((l) => l.state === "bye")).toBe(false); /* no 12 s timeout while reading */
    const fw = log.find((l) => l.state === "farewell")!;
    expect(fw.fx[0]).toMatchObject({ do: "say", line: { en: "See you tomorrow!" } });
    expect(talk.state()).toBe("idle");
    const t = makeTalk();
    t.tap(0);
    t.spoken(1);
    t.tick(1000);
    t.tap(1000);
    t.spoken(2);
    t.tick(2000);
    t.tap(2000);
    t.spoken(3);
    t.tick(3000);
    expect(t.state()).toBe("comic");
    expect(t.reset()).toEqual([]);
    expect(t.reset(true).length).toBeGreaterThan(0);
    expect(t.state()).toBe("idle");
  });

  it("farewell lasts about 1.5 s before Tsunagi runs again", () => {
    const { log } = drive({ taps: [0, 2000, 4000], until: 14000 });
    const fw = log.find((l) => l.state === "farewell")!,
      back = log.find((l) => l.state === "idle" && l.fx.some((e) => e.do === "release"))!;
    expect(back.t - fw.t).toBeGreaterThanOrEqual(1500);
    expect(back.t - fw.t).toBeLessThan(1700);
  });

  it('a line finishing after a reset is ignored (no stale "spoken" moves a new conversation on)', () => {
    const t = makeTalk();
    const first = t.tap(0).effects.find((e) => e.do === "say") as Extract<Effect, { do: "say" }>;
    t.reset();
    t.tap(1000);
    t.spoken(first.token);
    t.tick(2000);
    expect(t.state()).toBe("hello"); /* still waiting for its own line */
  });
});
