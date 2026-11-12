/* 🏮 Ibaraki-dōji round rules: the 60 % escape threshold, exactly one oni, one turn per card,
   a won round that ignores the rest, and a restart that hides him somewhere new. */
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import { DATA, parseText, type Item } from "../lib/core";
import {
  IB_DEFAULT_CARDS,
  ibCardCount,
  ibCardPool,
  ibEscapeNeed,
  ibLeft,
  ibNeedMsg,
  ibProgress,
  ibReveal,
  ibRevealed,
  ibStart,
  type IbRound,
} from "./ibaraki";

/** make n test cards, each with its own word and picture */
const items = (n: number): Item[] =>
  Array.from({ length: n }, (_, i) => ({ w: "w" + i, p: "p" + i, j: "", group: "Words" }));

/** the real words of a unit, exactly as a game receives them */
const unitItems = (gid: string, uid: string): Item[] => {
  const g = DATA.find((x) => x.id === gid);
  const u = g?.units.find((x) => x.id === uid);
  return u ? parseText(u.text).flatMap((s) => s.items) : [];
};

/** turn cards over, skipping Ibaraki's, until the round ends */
const walkSafely = (start: IbRound): IbRound => {
  let r = start;
  for (let i = 0; i < r.cards.length; i++) {
    if (i === r.oniAt) continue;
    r = ibReveal(r, i).round;
    if (r.phase !== "play") break;
  }
  return r;
};

describe("no two game files share a name", () => {
  /* 12 Nov 2026: ibaraki.ts (rules) and ibaraki.tsx (screen) sat side by side. `import('./ibaraki')` is then
     ambiguous and the bundler takes the .ts, so the game opened with no component and the app showed
     "This page didn't load". The screen is ibarakiforest.tsx now; this keeps it from happening to any game. */
  it("every .ts / .tsx in games/ has its own name", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const seen = new Map<string, string[]>();
    for (const f of readdirSync(here)) {
      const m = /^(.+)\.(ts|tsx)$/.exec(f);
      if (!m) continue;
      const stem = m[1] as string;
      seen.set(stem, [...(seen.get(stem) ?? []), f]);
    }
    const clashes = [...seen.values()].filter((v) => v.length > 1);
    expect(clashes).toEqual([]);
  });
});

describe("ibEscapeNeed (the 60 % rule)", () => {
  it("10 → 6, 15 → 9, 20 → 12", () => {
    expect(ibEscapeNeed(10)).toBe(6);
    expect(ibEscapeNeed(15)).toBe(9);
    expect(ibEscapeNeed(20)).toBe(12);
  });
  it("a short unit rounds up: 7 → 5, 8 → 5, 4 → 3", () => {
    expect(ibEscapeNeed(7)).toBe(5);
    expect(ibEscapeNeed(8)).toBe(5);
    expect(ibEscapeNeed(4)).toBe(3);
  });
});

describe("how many cards a round gets", () => {
  it("10 by default, and every picture when the unit has fewer than 10", () => {
    expect(ibCardCount(25, IB_DEFAULT_CARDS)).toBe(10);
    expect(ibCardCount(7, IB_DEFAULT_CARDS)).toBe(7);
    expect(ibStart(items(25)).cards).toHaveLength(10);
    expect(ibStart(items(7)).cards).toHaveLength(7);
  });
  it("a teacher asking for 20 gets 20, or all the unit has", () => {
    expect(ibStart(items(30), 20).cards).toHaveLength(20);
    expect(ibStart(items(14), 20).cards).toHaveLength(14);
  });
  it("two cards never share a picture or a word", () => {
    const pool: Item[] = [
      { w: "cat", p: "🐱", j: "", group: "A" },
      { w: "Cat", p: "🐈", j: "", group: "B" },
      { w: "kitten", p: "🐱", j: "", group: "B" },
      { w: "dog", p: "🐶", j: "", group: "A" },
    ];
    const cards = ibCardPool(pool);
    expect(cards.map((c) => c.w)).toEqual(["cat", "dog"]);
  });
  it("a word list that is too small says so", () => {
    expect(ibNeedMsg(items(10))).toBeNull();
    expect(ibNeedMsg(items(4))).toBeNull();
    expect(ibNeedMsg(items(3))).toContain("4 different pictures");
  });
});

describe("exactly one Ibaraki-dōji", () => {
  it("one card hides him and the others are all safe", () => {
    const r = ibStart(items(20), 20);
    let oni = 0;
    for (let i = 0; i < r.cards.length; i++) oni += ibReveal(r, i).turn === "oni" ? 1 : 0;
    expect(oni).toBe(1);
  });
  it("he is always on a card that is really there", () => {
    for (let k = 0; k < 200; k++) {
      const r = ibStart(items(12));
      expect(r.oniAt).toBeGreaterThanOrEqual(0);
      expect(r.oniAt).toBeLessThan(r.cards.length);
    }
  });
  it("a restart deals a new arrangement and hides him somewhere else", () => {
    const first = ibStart(items(20), 20);
    const spots = new Set<number>();
    const decks = new Set<string>();
    for (let k = 0; k < 60; k++) {
      const r = ibStart(items(20), 20);
      spots.add(r.oniAt);
      decks.add(r.cards.map((c) => c.w).join(","));
    }
    expect(spots.size).toBeGreaterThan(1);
    expect(decks.size).toBeGreaterThan(1);
    expect(first.order).toEqual([]);
  });
});

describe("turning cards over", () => {
  it("a safe card is one step, and the step is kept between students", () => {
    const r0 = ibStart(items(10));
    const safe = r0.oniAt === 0 ? 1 : 0;
    const a = ibReveal(r0, safe);
    expect(a.turn).toBe("safe");
    expect(a.round.safe).toBe(1);
    expect(ibLeft(a.round)).toBe(5);
    expect(ibProgress(a.round)).toBeCloseTo(1 / 6);
    expect(ibRevealed(a.round, safe)).toBe(true);
    expect(r0.safe).toBe(0); /* the round before is untouched: the step cannot be lost or doubled */
  });
  it("the same card cannot be turned over twice", () => {
    const r0 = ibStart(items(10));
    const safe = r0.oniAt === 0 ? 1 : 0;
    const once = ibReveal(r0, safe).round;
    const again = ibReveal(once, safe);
    expect(again.turn).toBe("ignored");
    expect(again.round).toBe(once);
    expect(again.round.safe).toBe(1);
  });
  it("a card that is not in the round does nothing", () => {
    const r0 = ibStart(items(10));
    expect(ibReveal(r0, 10).turn).toBe("ignored");
    expect(ibReveal(r0, -1).turn).toBe("ignored");
  });
  it("Ibaraki's card ends the round", () => {
    const r0 = ibStart(items(10));
    const caught = ibReveal(r0, r0.oniAt);
    expect(caught.turn).toBe("oni");
    expect(caught.round.phase).toBe("caught");
    expect(caught.round.safe).toBe(0);
  });
});

describe("reaching the gate", () => {
  it("six safe turns in a ten-card round win it, on the sixth", () => {
    let r = ibStart(items(10));
    const safeCards = r.cards.map((_, i) => i).filter((i) => i !== r.oniAt);
    for (let k = 0; k < 5; k++) {
      const t = ibReveal(r, safeCards[k] as number);
      expect(t.turn).toBe("safe");
      r = t.round;
    }
    expect(r.phase).toBe("play");
    expect(ibLeft(r)).toBe(1);
    const last = ibReveal(r, safeCards[5] as number);
    expect(last.turn).toBe("escape");
    expect(last.round.phase).toBe("escaped");
    expect(last.round.safe).toBe(6);
    expect(ibProgress(last.round)).toBe(1);
  });
  it("a won round ignores every card left, Ibaraki's included", () => {
    const won = walkSafely(ibStart(items(10)));
    expect(won.phase).toBe("escaped");
    const after = ibReveal(won, won.oniAt);
    expect(after.turn).toBe("ignored");
    expect(after.round.phase).toBe("escaped");
    expect(won.order).not.toContain(won.oniAt);
  });
  it("a lost round is over too: no more steps", () => {
    const r0 = ibStart(items(10));
    const caught = ibReveal(r0, r0.oniAt).round;
    const safe = r0.oniAt === 0 ? 1 : 0;
    expect(ibReveal(caught, safe).turn).toBe("ignored");
  });
});

describe("the app's own vocabulary", () => {
  /* one unit per grade, so a change to data/units.ts that empties a word list is caught here */
  const cases: [string, string][] = [
    ["g3", "u2"],
    ["g4", "u6"],
    ["g5", "u6"],
    ["g6", "u2"],
    ["g7", "u1"],
    ["g8", "u1"],
    ["g9", "u1"],
  ];
  it.each(cases)("%s %s plays with its own words", (gid, uid) => {
    const pool = unitItems(gid, uid);
    expect(pool.length).toBeGreaterThan(0);
    expect(ibNeedMsg(pool)).toBeNull();
    const r = ibStart(pool);
    expect(r.cards.length).toBeGreaterThanOrEqual(4);
    expect(r.cards.length).toBeLessThanOrEqual(10);
    expect(r.need).toBe(Math.ceil(r.cards.length * 0.6));
    /* every card carries a real word and a real picture from the unit */
    r.cards.forEach((c) => {
      expect(c.w).toBeTruthy();
      expect(c.p).toBeTruthy();
    });
    expect(walkSafely(r).phase).toBe("escaped");
  });
  it("Grade 8 Unit 0, the smallest word list, plays with all of its cards", () => {
    const pool = unitItems("g8", "u0");
    const r = ibStart(pool);
    expect(r.cards).toHaveLength(ibCardPool(pool).length);
    expect(r.cards.length).toBeLessThan(10);
    expect(r.need).toBe(Math.ceil(r.cards.length * 0.6));
  });
});
