import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FlatIsleTsunagi } from "./FlatTsunagi";

/* the comic itself is tested on its own (TsunagiDay.test.tsx); here a stand-in records that it was opened */
const comic = vi.hoisted(() => ({ opened: 0, close: null as null | (() => void) }));
vi.mock("../tsunagiday/open", () => ({
  openTsunagiDay: (closed?: () => void) => {
    comic.opened++;
    comic.close = closed ?? null;
    return Promise.resolve();
  },
}));

/* No voice pack in the test browser: every line is caption-only and ends after its reading time (1.2 s + 0.35 s/word). */
const pic = { hero: "/tsunagi/hero.webp", color: "", tint: (s: string) => Promise.resolve(s) };
let speak: ReturnType<typeof vi.fn>;
function setup() {
  const host = createRef<HTMLDivElement>();
  render(
    <div ref={host}>
      <FlatIsleTsunagi tsu={pic} host={host} />
    </div>,
  );
  const button = screen.getByRole("button", { name: "Tsunagi on the island" });
  const live = () => screen.getByRole("status");
  const tap = () =>
    act(() => {
      fireEvent.click(button);
    });
  const wait = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  return { button, live, tap, wait };
}

describe("flat island Tsunagi (no 3D)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    speak = vi.fn();
    (window as unknown as { speechSynthesis: unknown }).speechSynthesis = {
      speak,
      cancel: vi.fn(),
      resume: vi.fn(),
      getVoices: () => [],
      paused: false,
    };
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("is a keyboard-reachable button with the same three-step conversation, captions in English and Japanese", async () => {
    const { button, live, tap, wait } = setup();
    expect(button.tagName).toBe("BUTTON");
    tap();
    expect(live().textContent).toContain("Hello!");
    expect(live().textContent).toContain("こんにちは");
    wait(2000);
    tap();
    expect(live().textContent).toContain("Do you want to hear about my day?");
    wait(800);
    expect(document.querySelector(".tsu-flat-book")).not.toBeNull(); /* the book, shown at once */
    wait(5000);
    tap();
    expect(live().textContent).toContain("Let's read together!");
    wait(3000);
    expect(comic.opened).toBe(1); /* the comic opens; the book is put away */
    expect(document.querySelector(".tsu-flat-book")).toBeNull();
    expect(live().textContent).toBe("");
    wait(30000);
    expect(comic.opened).toBe(1); /* nothing times out while reading */
    act(() => {
      comic.close!();
    });
    expect(live().textContent).toContain("See you tomorrow!");
    expect(live().textContent).toContain("また明日ね");
    wait(3000);
    expect(live().textContent).toBe("");
    expect(speak).not.toHaveBeenCalled(); /* never the tablet voice */
  });

  it("absorbs a rapid triple-tap", () => {
    const { live, tap, wait } = setup();
    tap();
    tap();
    tap();
    wait(2000);
    expect(live().textContent).toContain("Hello!"); /* still the first step, nothing skipped */
  });

  it("times out after 12 s at the invitation: the book goes and Tsunagi says goodbye", () => {
    const { live, tap, wait } = setup();
    tap();
    wait(2000);
    tap();
    wait(5000);
    expect(document.querySelector(".tsu-flat-book")).not.toBeNull();
    wait(
      13000,
    ); /* the invitation is two caption-only parts (about 5.6 s to read); the 12 s wait starts after them */
    expect(document.querySelector(".tsu-flat-book")).toBeNull();
    expect(live().textContent).toContain("See you!");
  });

  it("resets when the tab is hidden", () => {
    const { live, tap, wait } = setup();
    tap();
    wait(2000);
    tap();
    wait(1000);
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    Object.defineProperty(document, "hidden", { configurable: true, get: () => false });
    expect(live().textContent).toBe("");
    expect(document.querySelector(".tsu-flat-book")).toBeNull();
  });
});
