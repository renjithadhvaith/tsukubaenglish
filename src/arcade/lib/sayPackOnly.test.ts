import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sayPackOnly } from "./speech";

/* No voice pack is loaded in the test browser, so every line is "missing": text only, ended by its reading time. */
describe("sayPackOnly (island Tsunagi speech)", () => {
  let speak: ReturnType<typeof vi.fn>;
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
    vi.useRealTimers();
  });

  it("a missing clip ends after the reading time (1.2 s + 0.35 s per word), exactly once", () => {
    const end = vi.fn();
    sayPackOnly("Do you want to hear about my day?", end); /* 8 words → 4.0 s */
    vi.advanceTimersByTime(3990);
    expect(end).not.toHaveBeenCalled();
    vi.advanceTimersByTime(20);
    expect(end).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(20000);
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("never asks the browser (tablet) voice to speak", () => {
    sayPackOnly("Our story is coming soon!", () => {});
    vi.advanceTimersByTime(10000);
    expect(speak).not.toHaveBeenCalled();
  });

  it("cancel() stops it and onEnd never comes", () => {
    const end = vi.fn();
    const cancel = sayPackOnly("Hello there!", end);
    vi.advanceTimersByTime(500);
    cancel();
    vi.advanceTimersByTime(20000);
    expect(end).not.toHaveBeenCalled();
  });
});
