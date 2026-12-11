/* 📖 Clay Grammar Comics data checks (Dec 12 2026, with "The Wish That Couldn't"). */
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CLAY_COMICS, clayComic } from "./clayComics";

/* what each truth-table column means, in logic (a = I like the first thing, b = I like the second) */
const TRUTH: Record<string, (a: boolean, b: boolean) => boolean> = {
  both: (a, b) => a && b,
  neither: (a, b) => !a && !b,
  "not both": (a, b) => !(a && b),
  "not either": (a, b) => !(a || b),
  "only apples": (a, b) => a && !b,
  "only oranges": (a, b) => !a && b,
  "only one": (a, b) => a !== b,
};
const pub = (p: string) => path.resolve(__dirname, "../../../public", p.replace(/^\//, ""));

describe("📖 clay comics", () => {
  it("ids are unique and every comic has a grade page", () => {
    const ids = CLAY_COMICS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CLAY_COMICS) expect(c.grade).toMatch(/^g[1-9]$/);
  });

  for (const c of CLAY_COMICS) {
    describe(c.id, () => {
      it("every panel has its picture and its light-mode copy", () => {
        const ids = c.panels.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const p of c.panels) {
          expect(existsSync(pub(`tsunagi/days/${c.id}/${p.id}.webp`)), `${c.id}/${p.id}.webp`).toBe(true);
          expect(existsSync(pub(`tsunagi/days/${c.id}/${p.id}-lite.webp`)), `${c.id}/${p.id}-lite.webp`).toBe(true);
        }
      });

      it("every bubble has English and Japanese and stays inside the panel", () => {
        for (const p of c.panels)
          for (const l of p.lines) {
            const at = `${c.id} ${p.id} "${l.en}"`;
            expect(l.en.trim(), at).not.toBe("");
            expect(l.ja.trim(), at).not.toBe("");
            expect(l.x, at).toBeGreaterThanOrEqual(0);
            expect(l.x + l.w, at).toBeLessThanOrEqual(100);
            expect(l.y, at).toBeGreaterThan(0);
            expect(l.y, at).toBeLessThanOrEqual(100);
            if (l.tx !== undefined) {
              expect(l.tx, at).toBeGreaterThanOrEqual(0);
              expect(l.tx, at).toBeLessThanOrEqual(100);
            }
          }
      });

      it("the grammar card pages pair English, Japanese and the Japanese reading", () => {
        const pages = c.intro ? [c.intro, ...(c.intro.more ?? [])] : [];
        expect(pages.length).toBeGreaterThan(0);
        for (const pg of pages) {
          expect(pg.ja.length).toBe(pg.en.length);
          if (pg.jaSay) expect(pg.jaSay.length).toBe(pg.ja.length);
        }
      });

      it("every ○× truth table on the card is complete and true", () => {
        const pages = c.intro ? [c.intro, ...(c.intro.more ?? [])] : [];
        for (const pg of pages) {
          const t = pg.table;
          if (!t) continue;
          /* the first two columns are the two things (🍎, 🍊), and the rows are the four people */
          expect(t.rows.length, pg.point).toBe(4);
          const seen = new Set(t.rows.map((r) => r[0]! + r[1]!));
          expect([...seen].sort(), pg.point).toEqual(["○○", "○×", "×○", "××"].sort());
          for (const r of t.rows) {
            expect(r.length, pg.point).toBe(t.head.length);
            for (const cell of r) expect(["○", "×"], pg.point).toContain(cell);
          }
          for (const [k, h] of t.head.entries()) {
            expect(h.en.trim() && h.ja.trim(), `${pg.point} column ${k}`).toBeTruthy();
            if (k < 2) continue;
            const rule = TRUTH[h.en];
            expect(rule, `no rule to check the column "${h.en}": add it to TRUTH`).toBeDefined();
            for (const r of t.rows) expect(r[k], `${pg.point} "${h.en}" for ${r[0]}${r[1]}`).toBe(rule!(r[0] === "○", r[1] === "○") ? "○" : "×");
          }
        }
      });
    });
  }

  it("The Wish That Couldn't: Grade 9, and the wrong sentences are never read aloud", () => {
    const c = clayComic("wish-could")!;
    expect(c.grade).toBe("g9");
    const lines = c.panels.flatMap((p) => p.lines);
    /* "I wish I can…" (Usagi, p3) and "I hope you a Happy New Year!" (Kitsune, p9) are wrong on purpose */
    const WRONG = /wish I can\b|hope you a\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(2);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    /* the grammar card never says it either */
    const card = [c.intro!, ...(c.intro!.more ?? [])].flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(/wish I can\b|ウィッシュ アイ キャン/i);
    /* the Japanese voice must not say the wrong sentence either */
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    /* the story has the three patterns */
    const en = lines.map((l) => l.en).join(" ");
    expect(en).toContain("I wish I could pass the test.");
    expect(en).toContain("I hope I can pass the test!");
    expect(en).toContain("I wish I had studied more");
    expect(en).toContain("I wish you a Happy New Year!");
    expect(en).toContain("I hope you have good luck!");
    for (const t of card) expect(t).not.toMatch(/hope you a\b/i);
    /* the New Year greeting comes right after Kitsune's fix (p6) and before Kame's "too late" wish (p7) */
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p9", "p10", "p7", "p8"]);
  });

  it("The Empty Plate: Grade 9, the four plates, and the wrong sentence is never read aloud", () => {
    const c = clayComic("empty-plate")!;
    expect(c.grade).toBe("g9");
    const lines = c.panels.flatMap((p) => p.lines);
    /* "I don't like apples too!" (Usagi, p7) is wrong on purpose: after not, too becomes either */
    const WRONG = /don't like apples too\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const card = [c.intro!, ...(c.intro!.more ?? [])].flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(WRONG);
    /* "I don't like both apples and oranges." is correct but unclear English, so it IS read aloud */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "I like both apples and oranges!",
      "I don't like both apples and oranges.",
      "I like oranges, but I don't like apples.",
      "I like neither apples nor oranges.",
      "I don't like apples, and I don't like oranges either.",
      "too changes to either",
      "I don't like apples either!",
      "I don't like either of them.",
      "I do too!",
      "I don't either!",
      "you can have either an apple or an orange.",
      "Either is fine.",
    ])
      expect(en).toContain(s);
    /* the card has both truth tables and the sentences the comic leaves out */
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    expect(pages.filter((pg) => pg.table).length).toBe(2);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["I don't like apples or oranges.", "I don't like apples and oranges.", "I don't like either apples or oranges.", "De Morgan's law"])
      expect(cardEn).toContain(s);
    /* English lines are read by the English voice: no Japanese letters in them */
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });
});
