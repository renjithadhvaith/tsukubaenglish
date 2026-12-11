/* 📖 Clay Grammar Comics data checks (Dec 12 2026, with "The Wish That Couldn't"). */
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CLAY_COMICS, clayComic } from "./clayComics";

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
});
