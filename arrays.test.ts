/* Sentence Builder answer check (audit A7) and the grade list at sign-up (audit A8) */
import { describe, expect, it } from "vitest";
import { requiredAt, sameSentence } from "./arrays";
import { GRADES, gradeLabel } from "./grades";

describe("sameSentence", () => {
  it("right order is right, wrong order is wrong", () => {
    expect(sameSentence(["I", "like", "dogs."], "I like dogs.")).toBe(true);
    expect(sameSentence(["like", "I", "dogs."], "I like dogs.")).toBe(false);
    expect(sameSentence(["I", "like"], "I like dogs.")).toBe(false);
  });
  it("extra spaces in the saved sentence do not make it impossible", () => {
    expect(sameSentence(["I", "like", "dogs."], "I  like dogs. ")).toBe(true);
    expect(sameSentence(["I", "like", "dogs."], " I like\tdogs.")).toBe(true);
  });
  it("capital letters and punctuation still count", () => {
    expect(sameSentence(["i", "like", "dogs."], "I like dogs.")).toBe(false);
    expect(sameSentence(["I", "like", "dogs"], "I like dogs.")).toBe(false);
  });
});

describe("requiredAt", () => {
  it("gives the entry or a clear error", () => {
    expect(requiredAt(["a", "b"], 1)).toBe("b");
    expect(() => requiredAt([], 0)).toThrow("Missing game entry");
  });
});

describe("sign-up grades", () => {
  it("has elementary 3–6 and junior high 7–9", () => {
    expect(GRADES).toEqual(["3", "4", "5", "6", "7", "8", "9"]);
  });
  it("shows 中1–中3 for junior high", () => {
    expect(gradeLabel("6")).toBe("6");
    expect(gradeLabel("7")).toBe("7 (中1)");
    expect(gradeLabel("9")).toBe("9 (中3)");
  });
});
