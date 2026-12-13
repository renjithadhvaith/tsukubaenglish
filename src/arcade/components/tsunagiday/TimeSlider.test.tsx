import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clayComic } from "../../data/clayComics";
import { TimeSlider, cameraAtNow, markSentence, tenseOf } from "./TimeSlider";

const say = vi.hoisted(() => ({ said: [] as string[] }));
vi.mock("../../lib/speech", () => ({
  sayPackOnly: (t: string, done: () => void) => {
    say.said.push(t);
    done();
    return () => undefined;
  },
}));

const page = () => {
  const c = clayComic("truth-time")!;
  return [c.intro!, ...(c.intro!.more ?? [])].find((pg) => pg.timeline)!;
};

describe("🕰️ TimeSlider (Who Ate the Cake? page 5)", () => {
  afterEach(() => {
    cleanup();
    say.said = [];
  });

  it("moving the slider changes the time word above and the sentence and tense below", () => {
    const stops = page().timeline!;
    render(<TimeSlider stops={stops} jaKeyOf={(n) => "ja test tl " + n} />);
    const range = screen.getByRole("slider");
    expect(document.querySelector(".tdy-tl-word b")!.textContent).toBe(stops[0]!.word);
    const sent = () => document.querySelector(".tdy-tl-sent")!.textContent;
    expect(sent()).toBe(stops[0]!.en);
    expect(screen.getByText("simple past")).toBeTruthy();
    const b = stops.findIndex((s) => s.group === "B");
    fireEvent.change(range, { target: { value: String(b) } });
    expect(document.querySelector(".tdy-tl-word b")!.textContent).toBe(stops[b]!.word);
    expect(sent()).toBe(stops[b]!.en);
    expect(screen.getByText("present perfect")).toBeTruthy();
    expect(range.getAttribute("aria-valuetext")).toBe(stops[b]!.word);
  });

  it("the camera goes back for finished times and stays at NOW for times that reach now", () => {
    for (const s of page().timeline!) {
      expect(cameraAtNow(s), s.word).toBe(s.group === "B" || (s.group === "C" && s.to > 80));
      expect(tenseOf(s).en, s.word).toBe(s.r != null ? "past perfect" : cameraAtNow(s) ? "present perfect" : "simple past");
    }
  });

  it("the tense words (have / has / had + the verb form) are marked, and the time word is underlined", () => {
    const stops = page().timeline!;
    const by = (w: string) => stops.find((s) => s.word === w)!;
    const marks = (w: string, k: string) =>
      markSentence(by(w))
        .filter((p) => p.k === k)
        .map((p) => p.t);
    expect(marks("yesterday", "tense")).toEqual(["ate"]);
    expect(marks("yesterday", "time")).toEqual(["yesterday"]);
    expect(marks("already / yet", "tense")).toEqual(["has", "eaten"]);
    expect(marks("already / yet", "time")).toEqual(["already"]);
    expect(marks("by three o'clock", "tense")).toEqual(["had", "eaten"]);
    expect(marks("ever / never", "tense")).toEqual(["Have", "eaten"]);
    for (const s of stops) expect(markSentence(s).map((p) => p.t).join(""), s.word).toBe(s.en);
    const pp = stops.findIndex((s) => s.r != null);
    render(<TimeSlider stops={stops} jaKeyOf={(n) => "k" + n} />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: String(pp) } });
    expect(screen.getByText("past perfect")).toBeTruthy();
    expect([...document.querySelectorAll("mark")].map((m) => m.textContent)).toEqual(["had", "eaten"]);
  });

  it("🔊 plays the sentence, then its Japanese line", () => {
    const stops = page().timeline!;
    render(<TimeSlider stops={stops} jaKeyOf={(n) => "ja test tl " + n} />);
    fireEvent.click(screen.getByRole("button", { name: /Listen/ }));
    expect(say.said).toEqual([stops[0]!.en, "ja test tl 0"]);
  });

  it("the slider keeps its arrow keys and drags (the reader turns panels with them)", () => {
    const outer = vi.fn();
    render(
      <div onKeyDown={outer} onPointerDown={outer}>
        <TimeSlider stops={page().timeline!} jaKeyOf={(n) => "k" + n} />
      </div>,
    );
    const range = screen.getByRole("slider");
    fireEvent.keyDown(range, { key: "ArrowRight" });
    fireEvent.pointerDown(range);
    expect(outer).not.toHaveBeenCalled();
  });
});
