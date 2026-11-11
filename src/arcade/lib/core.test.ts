/* Core paths: stars (scoring), saved progress, word parsing, lock ids. */
import { beforeEach, describe, expect, it } from "vitest";
import {
  DATA,
  allLockIds,
  bestStars,
  lockIdFor,
  parseText,
  pickDistinct,
  resolveUnit,
  saveStars,
  starsFor,
  store,
  unitsOf,
  type Item,
} from "./core";

beforeEach(() => {
  localStorage.clear();
});

describe("starsFor", () => {
  it("3 stars for all right, 2 from 80%, 1 from 60%", () => {
    expect(starsFor(10, 10)).toBe(3);
    expect(starsFor(9, 10)).toBe(2);
    expect(starsFor(8, 10)).toBe(2);
    expect(starsFor(7, 10)).toBe(1);
    expect(starsFor(6, 10)).toBe(1);
    expect(starsFor(5, 10)).toBe(0);
    expect(starsFor(0, 10)).toBe(0);
  });
  it("no stars for a game with no questions", () => {
    expect(starsFor(0, 0)).toBe(0);
    expect(starsFor(3, 0)).toBe(0);
  });
});

describe("saved progress", () => {
  it("keeps the best stars and never lowers them", () => {
    expect(bestStars("g7/u1/quiz")).toBe(0);
    saveStars("g7/u1/quiz", 2);
    saveStars("g7/u1/quiz", 1);
    expect(bestStars("g7/u1/quiz")).toBe(2);
    saveStars("g7/u1/quiz", 3);
    expect(bestStars("g7/u1/quiz")).toBe(3);
    expect(bestStars("g7/u1/memory")).toBe(0);
  });
  it("store survives broken saved data", () => {
    localStorage.setItem("unitarcade.stars", "{not json");
    expect(bestStars("g7/u1/quiz")).toBe(0);
    expect(store.get("stars", { a: 1 })).toEqual({ a: 1 });
    store.set("n", 5);
    expect(store.get("n", 0)).toBe(5);
  });
});

describe("units and locks", () => {
  it("every grade resolves every unit to words or sentences", () => {
    for (const G of DATA)
      for (const u of unitsOf(G.id)) {
        const R = resolveUnit(G.id, u.id);
        expect(R, G.id + "/" + u.id).toBeTruthy();
        expect(
          R!.sets.flatMap((s) => s.items).length + R!.sents.length,
          G.id + "/" + u.id,
        ).toBeGreaterThan(0);
      }
  });
  it("an unknown grade or unit gives null, not a crash", () => {
    expect(resolveUnit("g99", "u1")).toBeNull();
    expect(resolveUnit("g7", "nope")).toBeNull();
  });
  it("lock ids are unique and cover every grade and unit", () => {
    const ids = allLockIds();
    expect(new Set(ids).size).toBe(ids.length);
    for (const G of DATA) {
      expect(ids).toContain(G.id);
      for (const u of G.units) expect(ids).toContain(lockIdFor(G.id, u.id));
    }
  });
});

describe("word lists", () => {
  it("parses word | picture | Japanese lines and skips comments", () => {
    const sets = parseText(
      "# Animals\ncat|🐱|ねこ\ndog|🐶|いぬ\n\n# Food\napple|🍎|りんご",
    );
    const items = sets.flatMap((s) => s.items);
    expect(items.map((i) => i.w)).toEqual(["cat", "dog", "apple"]);
    expect(items[0]).toMatchObject({ w: "cat", p: "🐱", j: "ねこ" });
  });
  it("pickDistinct always includes the answer and never repeats a word", () => {
    const items: Item[] = ["a", "b", "c", "d", "e", "f"].map((w) => ({
      w,
      p: w + "!",
      j: "",
      group: "",
    }));
    for (let k = 0; k < 30; k++) {
      const got = pickDistinct(items, 4, items[2]);
      expect(got).toHaveLength(4);
      expect(got).toContain(items[2]);
      expect(new Set(got.map((i) => i.w)).size).toBe(4);
    }
  });
});
