/* Hash routing (audit A6) */
import { describe, expect, it } from "vitest";
import { parseHash, safeDecode } from "./router";

describe("parseHash", () => {
  it("splits the address into grade, unit and game", () => {
    expect(parseHash("#/g7/u1/quiz")).toEqual(["g7", "u1", "quiz"]);
    expect(parseHash("#/daily/g7")).toEqual(["daily", "g7"]);
    expect(parseHash("#g7")).toEqual(["g7"]);
  });
  it("Home for an empty or slash-only address", () => {
    expect(parseHash("")).toEqual([]);
    expect(parseHash("#")).toEqual([]);
    expect(parseHash("#/")).toEqual([]);
    expect(parseHash("#//g7//")).toEqual(["g7"]);
  });
  it("decodes Japanese and spaces", () => {
    expect(parseHash("#/g7/%E3%81%82")).toEqual(["g7", "あ"]);
    expect(safeDecode("a%20b")).toBe("a b");
  });
  it("strips hash query parameters such as ?view=projector", () => {
    expect(parseHash("#/g5/u8/zombie?view=projector")).toEqual(["g5", "u8", "zombie"]);
    expect(parseHash("#/g5/u8/zombie/?zombieView=projector")).toEqual(["g5", "u8", "zombie"]);
  });
  it("a broken % does not throw (it used to crash the app)", () => {
    expect(() => parseHash("#/%")).not.toThrow();
    expect(parseHash("#/%")).toEqual(["%"]);
    expect(parseHash("#/g7/%E0%A4%A")).toEqual(["g7", "%E0%A4%A"]);
  });
});
