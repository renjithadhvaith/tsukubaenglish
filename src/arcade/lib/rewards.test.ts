/* Daily Challenge memory (Leitner boxes) and the streak with one freeze per week. */
import { beforeEach, describe, expect, it } from "vitest";
import { store, today, type Item } from "./core";
import {
  getStreak,
  srsPick,
  srsRecord,
  streakDone,
  streakNow,
} from "./rewards";

const item = (w: string): Item => ({ w, p: "pic-" + w, j: "", group: "" });
const srs = () =>
  store.get<Record<string, { b: number; due: number }>>("srs.g7", {});

beforeEach(() => {
  localStorage.clear();
});

describe("srsRecord", () => {
  it("a right answer moves the word up one box and further away", () => {
    srsRecord("g7", "cat", true);
    expect(srs()["cat"]).toEqual({ b: 2, due: today() + 2 });
    srsRecord("g7", "cat", true);
    expect(srs()["cat"]).toEqual({ b: 3, due: today() + 4 });
  });
  it("a wrong answer sends the word back to box 1, due tomorrow", () => {
    srsRecord("g7", "cat", true);
    srsRecord("g7", "cat", true);
    srsRecord("g7", "cat", false);
    expect(srs()["cat"]).toEqual({ b: 1, due: today() + 1 });
  });
  it("stops at box 5 (every 14 days)", () => {
    for (let i = 0; i < 9; i++) srsRecord("g7", "cat", true);
    expect(srs()["cat"]).toEqual({ b: 5, due: today() + 14 });
  });
  it("grades do not share memory", () => {
    srsRecord("g7", "cat", true);
    expect(store.get("srs.g8", {})).toEqual({});
  });
});

describe("srsPick", () => {
  it("due words first (weakest box first), then new words, then words not due yet", () => {
    store.set("srs.g7", {
      due5: { b: 5, due: today() },
      due1: { b: 1, due: today() - 1 },
      later: { b: 2, due: today() + 3 },
    });
    const got = srsPick(
      "g7",
      ["later", "new1", "due5", "due1"].map(item),
      4,
    ).map((i) => i.w);
    expect(got).toEqual(["due1", "due5", "new1", "later"]);
  });
  it("never gives the same word or the same picture twice", () => {
    const items = [
      item("a"),
      item("a"),
      { ...item("b"), p: "pic-a" },
      item("c"),
    ];
    const got = srsPick("g7", items, 4);
    expect(got).toHaveLength(
      2,
    ); /* "a" twice and "b" share one picture: only one of them, plus "c" */
    expect(got.map((i) => i.w)).toContain("c");
    expect(new Set(got.map((i) => i.p)).size).toBe(2);
  });
  it("gives at most n", () => {
    expect(srsPick("g7", ["a", "b", "c", "d", "e"].map(item), 3)).toHaveLength(
      3,
    );
  });
});

describe("streak", () => {
  it("first day is 1, the same day twice is still 1", () => {
    expect(streakNow()).toBe(0);
    expect(streakDone()).toBe(1);
    expect(streakDone()).toBe(1);
    expect(streakNow()).toBe(1);
  });
  it("yesterday + today grows the streak", () => {
    store.set("streak", { last: today() - 1, count: 4, freezeWeek: -1 });
    expect(streakNow()).toBe(4);
    expect(streakDone()).toBe(5);
  });
  it("one missed day is forgiven once a week", () => {
    const wk = Math.floor(today() / 7);
    store.set("streak", { last: today() - 2, count: 4, freezeWeek: -1 });
    expect(streakNow()).toBe(4);
    expect(streakDone()).toBe(5);
    expect(getStreak().freezeWeek).toBe(wk);
    store.set("streak", { last: today() - 2, count: 4, freezeWeek: wk });
    expect(streakNow()).toBe(0);
    expect(streakDone()).toBe(1);
  });
  it("two missed days start again", () => {
    store.set("streak", { last: today() - 3, count: 9, freezeWeek: -1 });
    expect(streakNow()).toBe(0);
    expect(streakDone()).toBe(1);
  });
});
