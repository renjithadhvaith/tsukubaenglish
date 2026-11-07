/* 🔌 Runs the island conversation (island/talk.ts) for one Tsunagi (Stage 4C, 2026-11). Shared by the 3D island and the
   flat fallback, so there is exactly one conversation system:
   - the state machine is talk.ts (taps, timing, resets, what to do);
   - this driver carries out the effects: speaks with the voice pack only (sayPackOnly: a missing clip = caption only,
     never the tablet voice), shows the caption, runs the conversation's own small clock (10 a second, only while a
     conversation is going on), and hands the movement effects to the Tsunagi it drives (`body`).
   Moved here unchanged from tsukubastage.tsx (Stage 4A/4B); only the target of the movement effects is now a parameter. */

import { sayPackOnly } from "../../lib/speech";
import { makeTalk, type Effect, type Line } from "./talk";

/** what a Tsunagi can do; a flat Tsunagi leaves out what it cannot show safely */
export type TalkBody = {
  hold?: () => void;
  release?: (wave: boolean) => void;
  dip?: () => void;
  hop?: () => void;
  wobble?: () => void;
  spin?: () => void;
  point?: (on: boolean) => void;
  book?: (show: boolean, delay?: number) => void;
  /** open the comic; call closed() when it closes */
  comic?: (closed: () => void) => void;
  caption: (line: Line | null) => void;
  /** something changed: draw again if needed */
  kick?: () => void;
};
export type TalkDriver = {
  tap: () => void;
  reset: (why: string) => void;
  active: () => boolean;
  dispose: () => void;
};

export function makeTalkDriver(body: TalkBody, devTag = "3d"): TalkDriver {
  const talk = makeTalk();
  let cancelSay: (() => void) | null = null,
    clock = 0,
    alive = true;
  const dev = (ev: string, extra?: unknown) => {
    if (import.meta.env.DEV) {
      const w = window as unknown as { __tsuTalk?: unknown[] };
      (w.__tsuTalk ||= []).push({
        t: Math.round(performance.now()),
        ev,
        state: talk.state(),
        src: devTag,
        ...(extra !== undefined ? { extra } : {}),
      });
    }
  };
  const speak = (parts: string[], token: number) => {
    let i = 0;
    const next = () => {
      if (!alive) return;
      if (i >= parts.length) {
        cancelSay = null;
        talk.spoken(token);
        dev("spoken", token);
        return;
      }
      const p = parts[i++]!;
      dev("part", p);
      cancelSay = sayPackOnly(p, next);
    };
    next();
  };
  const hush = () => {
    if (cancelSay) {
      cancelSay();
      cancelSay = null;
    }
  };
  const run = (fx: Effect[]) => {
    fx.forEach((e) => {
      dev(
        e.do,
        e.do === "say"
          ? e.line.en
          : e.do === "release"
            ? { wave: e.wave }
            : e.do === "book"
              ? { show: e.show }
              : e.do === "point"
                ? { on: e.on }
                : undefined,
      );
      if (e.do === "hold") body.hold?.();
      else if (e.do === "dip") body.dip?.();
      else if (e.do === "hop") body.hop?.();
      else if (e.do === "wobble") body.wobble?.();
      else if (e.do === "spin") body.spin?.();
      else if (e.do === "point") body.point?.(e.on);
      else if (e.do === "book") body.book?.(e.show, e.delay);
      else if (e.do === "comic") {
        const closed = () => {
          if (alive) run(talk.comicClosed());
        };
        if (body.comic) body.comic(closed);
        else closed();
      } else if (e.do === "say") {
        hush();
        body.caption(e.line);
        speak(e.parts, e.token);
      } else if (e.do === "hush") hush();
      else if (e.do === "caption") body.caption(e.line);
      else if (e.do === "release") body.release?.(e.wave);
    });
    if (fx.length) body.kick?.();
    if (talk.active() && !clock && alive)
      clock = window.setInterval(() => {
        run(talk.tick(performance.now()));
        if (!talk.active()) {
          clearInterval(clock);
          clock = 0;
        }
      }, 100);
  };
  const tap = () => {
    if (!alive) return;
    const r = talk.tap(performance.now());
    dev("tap:" + r.result);
    run(r.effects);
    body.kick?.();
  };
  const reset = (why: string) => {
    if (talk.active()) {
      dev("reset", why);
      run(talk.reset());
    }
  };
  const dispose = () => {
    if (talk.active()) {
      dev("reset", "page left");
      run(talk.reset(true));
    }
    alive = false;
    hush();
    if (clock) {
      clearInterval(clock);
      clock = 0;
    }
  };
  return { tap, reset, active: talk.active, dispose };
}
