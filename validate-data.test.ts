/* The data validator (scripts/validate-data.ts) finds real problems and the shipped data has none. */
import { describe, expect, it } from "vitest";
import {
  checkQuestion,
  unitIndex,
  validateData,
  type Issue,
} from "../../scripts/validate-data";

const units = unitIndex();
const codes = (q: Parameters<typeof checkQuestion>[0]) => {
  const out: Issue[] = [];
  checkQuestion(q, "test", units, out);
  return out.filter((i) => i.level === "error").map((i) => i.code);
};
const ok = {
  grade: "g7",
  unit: "u1",
  question: "I ___ Mika.",
  ja: "わたしは ミカです。",
  answer: "am",
  wrong: ["is", "are", "do"],
};

describe("validate-data", () => {
  it("the shipped quiz, sentence, word and phonics data has no errors", () => {
    const errors = validateData().filter((i) => i.level === "error");
    expect(errors.map((e) => `[${e.code}] ${e.where}: ${e.msg}`)).toEqual([]);
  });
  it("accepts a good question", () => {
    expect(codes(ok)).toEqual([]);
  });
  it("catches the right answer listed as a wrong answer", () => {
    expect(codes({ ...ok, wrong: ["is", "Am", "do"] })).toContain(
      "q-answer-in-wrong",
    );
  });
  it("catches an empty answer, too few wrong answers and repeated wrong answers", () => {
    expect(codes({ ...ok, answer: " " })).toContain("q-noanswer");
    expect(codes({ ...ok, wrong: ["is"] })).toContain("q-fewwrong");
    expect(codes({ ...ok, wrong: ["is", "is", "do"] })).toContain(
      "q-dup-wrong",
    );
  });
  it("catches a grade or unit that does not exist", () => {
    expect(codes({ ...ok, grade: "g2" })).toContain("q-grade");
    expect(codes({ ...ok, unit: "u99" })).toContain("q-unit");
  });
});
