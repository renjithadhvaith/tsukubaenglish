/* 📖 Clay Grammar Comics data checks (Dec 12 2026, with "The Wish That Couldn't"). */
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CLAY_COMICS, clayComic } from "./clayComics";
import { TL_NOW } from "./tsunagiDays";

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
/* a word table ("A Cup of the Sea?"): a word passes the cup test (a little of it is still the same thing) exactly when
   it is not one big place, and only one big place takes the */
const WORDS = { cup: "cup test", place: "one big place", say: "say it" };
/* a made-of word table ("One Plastic?"): each row is one word, as stuff (no a) and as one thing (a / an) */
const KIND = { stuff: "stuff: no a", one: "one thing: a" };
/* a last-word table ("The Kanto?"): a place takes the exactly when its last word is a boss word (a category word like
   area, ocean, river), and Mt. / Lake come first, so "Mt. Tsukuba" ends with its name and takes no the */
const BOSS = { end: "boss word at the end", say: "say it" };
const BOSS_WORDS = ["area", "region", "ocean", "river", "desert", "sea", "plain", "peninsula", "mountains", "islands"];
/* a to / on table ("Which Left?"): to … left and turn left say where to look (a direction); on … left says where it is */
const POINT = { look: "where to look", is: "where it is" };
const TO_LEFT = /\bto (your|my|the) left\b|\bturn left\b/i,
  ON_LEFT = /\bon (your|my|the) left\b/i;
/* a bring / take table ("Bring or Take?"): bring says the thing comes toward me or you, take says it goes away */
const MOVE = { toward: "toward me / you", away: "away to another place" };
const BRING = /\b(bring|brings|bringing|brought)\b/i,
  TAKE = /\b(take|takes|taking|took|taken)\b/i;
/* a hyphen table ("Five-Year-Old Shiba"): sentence | before the noun? | hyphens?. "before the noun?" is ○ exactly when the
   sentence has no is / are / was / were (the describing words stand before the noun); "hyphens?" is ○ exactly when a word
   has a hyphen. A hyphen only comes before the noun; no part of a hyphenated word ends in s ("five-year-old", never
   "five-years-old") or in -ly. A × row before the noun has one describing word, or an -ly word and one more. */
const COMPOUND = { before: "before the noun?", hyphen: "hyphens?" };
/* "Who Ate the Cake?" camera table: "camera: now" is ○ exactly when the sentence has have / has (present perfect),
   "camera: then" exactly when it doesn't. A then row never has now / just / yet; a now row never has yesterday / ago /
   last / o'clock. */
/* "Some of Them" ladder table: "people hear" is exactly "not " + the stronger word, and the example uses the word you
   say (as a whole word). */
const LADDER = { say: "you say", stronger: "a stronger word", hear: "people hear", example: "example" };
/* "The Question You Can't Ask" climber table: the question starts with the climber; the last column is
   "Do you know " + climber + … with nothing jumped (no do / does / did, and is / are never right after the climber unless
   the climber is the subject's own words, as in how much the ticket is); the statement is a plain sentence. */
/* "The Walking Tree" -ing table: the job is one of three; the example uses the -ing word whole; a tense example has
   am / is / are / was / were right before it, and an "adds an action" example has a comma right before its phrase. */
const PARTICIPLE = { word: "-ing word", job: "job", example: "example" };
const PARTICIPLE_JOBS = ["part of a tense", "describes a noun", "adds an action"];
const INDIRECT = { climber: "climber", statement: "statement", question: "question", inside: "Do you know …?" };
/* "Who Ate the Cake?" time-words table: an A row's example uses the simple past (no have / has), a B row's example the
   present perfect (have / has), and every example uses one of its row's time words (… marks a slot, as in for …). */
const TIMEWORD = { words: "time words", group: "group", example: "example" };
const VIEW = { then: "camera: then", now: "camera: now" };
const PERFECT = /\b(have|has)\b/i;
const NOW_WORDS = /\b(now|just|yet)\b/i;
const THEN_WORDS = /\b(yesterday|ago|last)\b|o'clock/i;
const LINKING = /\b(is|are|was|were)\b/i;
const HYPHENED = /\b[a-z]+(?:-[a-z]+)+\b/gi;
/* a moving panel's loop must stay small for school tablets (docs/CLAY-COMICS.md "Moving panels") */
const MOTION_MAX_KB = 600;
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

      it("every moving panel has its small muted loop", () => {
        for (const p of c.panels) {
          if (!p.motion) continue;
          const f = pub(`tsunagi/days/${c.id}/${p.id}.mp4`);
          expect(existsSync(f), `${c.id}/${p.id}.mp4 (make it in Flow, or take motion off this panel)`).toBe(true);
          expect(statSync(f).size / 1024, `${c.id}/${p.id}.mp4 is too big: encode it again (FLOW-PROMPTS step 6)`).toBeLessThanOrEqual(MOTION_MAX_KB);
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
          if (!t || t.rowHead) continue; /* a word table (row headings) is checked below */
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

      it("every word table on the card follows its rule (the cup test, stuff / one thing, or the last word)", () => {
        const pages = c.intro ? [c.intro, ...(c.intro.more ?? [])] : [];
        for (const pg of pages) {
          const t = pg.table;
          if (!t?.rowHead) continue;
          const col = (name: string) => t.head.findIndex((h) => h.en === name);
          if (col(MOVE.toward) > 0 || col(MOVE.away) > 0) {
            /* bring = toward me / you (○ ×); take = away to another place (× ○); never both */
            const [toward, away] = [col(MOVE.toward), col(MOVE.away)];
            expect(Math.min(toward, away), `${pg.point}: needs the columns ${Object.values(MOVE).join(", ")}`).toBeGreaterThan(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const at = `${pg.point} "${r[0]}"`;
              expect(r.length, at).toBe(t.head.length);
              expect([r[toward], r[away]].sort(), at).toEqual(["○", "×"].sort());
              expect(BRING.test(r[0]!) !== TAKE.test(r[0]!), `${at}: one of bring / take`).toBe(true);
              expect(r[toward] === "○", `${at}: a bring sentence?`).toBe(BRING.test(r[0]!));
              expect(r[away] === "○", `${at}: a take sentence?`).toBe(TAKE.test(r[0]!));
            }
            continue;
          }
          if (col(PARTICIPLE.word) >= 0 && col(PARTICIPLE.job) > 0) {
            const [w, j, ex] = [col(PARTICIPLE.word), col(PARTICIPLE.job), col(PARTICIPLE.example)];
            expect(ex, pg.point).toBeGreaterThan(0);
            for (const r of t.rows) {
              const at = `${pg.point} "${r[ex]}"`;
              expect(r[w], at).toMatch(/^[a-z]+ing$/);
              expect(PARTICIPLE_JOBS, at).toContain(r[j]);
              expect(r[ex], at).toMatch(new RegExp(`\\b${r[w]}\\b`));
              if (r[j] === "part of a tense") expect(r[ex], at).toMatch(new RegExp(`\\b(am|is|are|was|were) ${r[w]}\\b`));
              if (r[j] === "adds an action") expect(r[ex], at).toMatch(new RegExp(`, ${r[w]}\\b`));
              if (r[j] === "describes a noun") expect(r[ex], at).not.toMatch(new RegExp(`\\b(am|is|are|was|were) ${r[w]}\\b|, ${r[w]}\\b`));
            }
            continue;
          }
          if (col(INDIRECT.inside) > 0) {
            const [cl, st, q, ins] = [col(INDIRECT.climber), col(INDIRECT.statement), col(INDIRECT.question), col(INDIRECT.inside)];
            expect(Math.min(st, q), `${pg.point}: needs the columns ${Object.values(INDIRECT).join(", ")}`).toBeGreaterThan(0);
            expect(cl, pg.point).toBe(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const w = r[cl]!;
              const at = `${pg.point} "${r[q]}"`;
              expect(r.length, at).toBe(t.head.length);
              expect(r[st], at).toMatch(/^[A-Z][^?]*\.$/);
              expect(r[st]!.toLowerCase(), `${at}: the statement has no climber`).not.toMatch(new RegExp(`\\b${w}\\b`));
              expect(r[q], at).toMatch(new RegExp(`^${w[0]!.toUpperCase() + w.slice(1)} .+\\?$`));
              expect(r[ins], at).toMatch(new RegExp(`^Do you know ${w} .+\\?$`));
              const inside = r[ins]!.slice(`Do you know ${w} `.length);
              expect(inside, `${at}: nothing jumps inside`).not.toMatch(/\b(do|does|did)\b/);
              expect(inside, `${at}: is / are stays after the subject`).not.toMatch(/^(is|are|was|were)\b/);
            }
            continue;
          }
          if (col(LADDER.hear) > 0) {
            const [say, strong, hear, ex] = [col(LADDER.say), col(LADDER.stronger), col(LADDER.hear), col(LADDER.example)];
            expect(Math.min(say, strong, ex), `${pg.point}: needs the columns ${Object.values(LADDER).join(", ")}`).toBeGreaterThanOrEqual(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const at = `${pg.point} "${r[say]}"`;
              expect(r.length, at).toBe(t.head.length);
              expect(r[hear], at).toBe("not " + r[strong]);
              expect(r[ex], `${at}: the example uses the word`).toMatch(new RegExp(`\\b${r[say]}\\b`, "i"));
              expect(r[strong], at).not.toBe(r[say]);
            }
            continue;
          }
          if (col(TIMEWORD.group) > 0) {
            const [group, example] = [col(TIMEWORD.group), col(TIMEWORD.example)];
            expect(Math.min(group, example), `${pg.point}: needs the columns ${Object.values(TIMEWORD).join(", ")}`).toBeGreaterThan(0);
            expect(col(TIMEWORD.words), pg.point).toBe(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const ex = r[example]!;
              const at = `${pg.point} "${ex}"`;
              expect(r.length, at).toBe(t.head.length);
              expect(r[group], at).toMatch(/^[ABC] · /);
              if (r[group]!.startsWith("A")) expect(ex, `${at}: A is the simple past`).not.toMatch(PERFECT);
              if (r[group]!.startsWith("B")) expect(ex, `${at}: B is the present perfect`).toMatch(PERFECT);
              const words = r[0]!.split("/").map((w) => w.replace("…", "").trim().toLowerCase());
              expect(words.some((w) => ex.toLowerCase().includes(w)), `${at}: uses one of ${r[0]}`).toBe(true);
            }
            continue;
          }
          if (col(VIEW.then) > 0 || col(VIEW.now) > 0) {
            const [then, now] = [col(VIEW.then), col(VIEW.now)];
            expect(Math.min(then, now), `${pg.point}: needs the columns ${Object.values(VIEW).join(", ")}`).toBeGreaterThan(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const s = r[0]!;
              const at = `${pg.point} "${s}"`;
              expect(r.length, at).toBe(t.head.length);
              expect([r[then], r[now]].sort(), at).toEqual(["○", "×"].sort());
              expect(r[now] === "○", `${at}: have / has puts the camera now`).toBe(PERFECT.test(s));
              if (r[now] === "○") expect(s, `${at}: no then-words with the present perfect`).not.toMatch(THEN_WORDS);
              else expect(s, `${at}: no now-words with the camera back then`).not.toMatch(NOW_WORDS);
            }
            continue;
          }
          if (col(COMPOUND.before) > 0 || col(COMPOUND.hyphen) > 0) {
            const [before, hyphen] = [col(COMPOUND.before), col(COMPOUND.hyphen)];
            expect(Math.min(before, hyphen), `${pg.point}: needs the columns ${Object.values(COMPOUND).join(", ")}`).toBeGreaterThan(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const s = r[0]!;
              const at = `${pg.point} "${s}"`;
              const words = s.match(HYPHENED) ?? [];
              expect(r.length, at).toBe(t.head.length);
              expect(["○", "×"], at).toContain(r[before]);
              expect(["○", "×"], at).toContain(r[hyphen]);
              expect(r[before] === "○", `${at}: before the noun? (no is / are)`).toBe(!LINKING.test(s));
              expect(r[hyphen] === "○", `${at}: hyphens?`).toBe(words.length > 0);
              if (words.length) expect(r[before], `${at}: a hyphen only comes before the noun`).toBe("○");
              for (const w of words)
                for (const part of w.split("-")) {
                  expect(part, `${at}: "${w}" (year, not years)`).not.toMatch(/s$/i);
                  expect(part, `${at}: "${w}" (no hyphen after -ly)`).not.toMatch(/ly$/i);
                }
              if (r[before] === "○" && !words.length)
                expect(s, `${at}: one describing word, or an -ly word and one more`).toMatch(/^(a|an|the) ([a-z]+ly )?[a-z]+ [a-z]+$/i);
            }
            continue;
          }
          if (col(POINT.look) > 0 || col(POINT.is) > 0) {
            /* to … left / turn left = where to look (○ ×); on … left = where it is (× ○); never both */
            const [look, is] = [col(POINT.look), col(POINT.is)];
            expect(Math.min(look, is), `${pg.point}: needs the columns ${Object.values(POINT).join(", ")}`).toBeGreaterThan(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const at = `${pg.point} "${r[0]}"`;
              expect(r.length, at).toBe(t.head.length);
              expect([r[look], r[is]].sort(), at).toEqual(["○", "×"].sort());
              expect(r[look] === "○", `${at}: a to / turn left sentence?`).toBe(TO_LEFT.test(r[0]!));
              expect(r[is] === "○", `${at}: an on … left sentence?`).toBe(ON_LEFT.test(r[0]!));
            }
            continue;
          }
          if (col(BOSS.end) > 0) {
            /* the last-word test: ○ ⇔ the last word is a boss word ⇔ say it = "the " + the place */
            const [end, say] = [col(BOSS.end), col(BOSS.say)];
            expect(Math.min(end, say), `${pg.point}: needs the columns ${Object.values(BOSS).join(", ")}`).toBeGreaterThan(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const at = `${pg.point} "${r[0]}"`;
              const last = r[0]!.split(" ").at(-1)!.toLowerCase();
              expect(r.length, at).toBe(t.head.length);
              expect(["○", "×"], at).toContain(r[end]);
              expect(r[end] === "○", `${at}: is "${last}" a boss word? (BOSS_WORDS)`).toBe(BOSS_WORDS.includes(last));
              expect(r[say], at).toBe(r[end] === "○" ? "the " + r[0] : r[0]);
            }
            continue;
          }
          if (col(KIND.stuff) > 0 || col(KIND.one) > 0) {
            /* the same word as the stuff (no a: "glass") and as one thing ("a glass", "a plastic bottle") */
            const [stuff, one] = [col(KIND.stuff), col(KIND.one)];
            expect(Math.min(stuff, one), `${pg.point}: needs the columns ${Object.values(KIND).join(", ")}`).toBeGreaterThan(0);
            for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
            for (const r of t.rows) {
              const at = `${pg.point} "${r[0]}"`;
              const word = new RegExp(`\\b${r[0]}\\b`);
              expect(r.length, at).toBe(t.head.length);
              expect(r[stuff], at).toMatch(word);
              expect(r[one], at).toMatch(word);
              expect(r[stuff], at).not.toMatch(/^(a|an|the) /i);
              expect(r[one], at).toMatch(/^(a|an) /);
            }
            continue;
          }
          const [cup, place, say] = [col(WORDS.cup), col(WORDS.place), col(WORDS.say)];
          expect(Math.min(cup, place, say), `${pg.point}: needs the columns ${Object.values(WORDS).join(", ")}`).toBeGreaterThan(0);
          for (const h of t.head) expect(h.en.trim() && h.ja.trim()).toBeTruthy();
          for (const r of t.rows) {
            const at = `${pg.point} "${r[0]}"`;
            expect(r.length, at).toBe(t.head.length);
            expect(["○", "×"], at).toContain(r[cup]);
            expect(["○", "×"], at).toContain(r[place]);
            expect(r[cup] === "○", at).toBe(r[place] === "×");
            expect(r[say], at).toBe(r[place] === "○" ? "the " + r[0] : r[0]);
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

  it("One Plastic?: Grade 6 (Save the animals), plastic takes no a, and the wrong poster is never read aloud", () => {
    const c = clayComic("one-plastic")!;
    expect(c.grade).toBe("g6");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune's first poster (p2) is wrong on purpose: "A plastic is a big problem!" */
    const WRONG = /\b(a|the) plastic (is|was)\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const card = pages.flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(/\ba plastic (is|was)\b|ア プラスチック イズ/i);
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    /* the story says it right: the textbook sentence, a + one thing, and the extra angles */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "A plastic bag in the sea!",
      "Sea turtles eat jellyfish.",
      "What are they all made of?",
      "They're all made of plastic!",
      "A bottle is one thing. Plastic is the stuff.",
      "This bottle is made of glass.",
      "A glass is a cup!",
      "I like chicken!",
      "A chicken is a bird!",
      "Trash is a big problem. Global warming is a big problem, too.",
      "We can count problems",
      "My new poster: \"Plastic is a big problem!\"",
      "We can use eco-friendly bags!",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["Plastic is a big problem.", "a plastic bottle", "What is it made of?", "Time is money.", "Cut test", "The plastic in this bag"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });

  it("The Kanto?: Grade 6 (My Best Memory), Kanto takes no the, and the wrong speech is never read aloud", () => {
    const c = clayComic("kanto-area")!;
    expect(c.grade).toBe("g6");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune's first speech (p2) is wrong on purpose: "We went to the Kanto!" (the + a name with no boss word) */
    const WRONG = /\bthe Kanto\b(?! (area|region|plain)\b)/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const card = pages.flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(WRONG);
    for (const t of card) expect(t).not.toMatch(/ザ カントー(?! (エリア|リージョン|プレーン))|ザ・関東/);
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    for (const l of lines) expect(l.ja).not.toMatch(/ザ・関東|ザ 関東/);
    /* the story says it right: the textbook's best-memory sentences, the last-word test and the extra angles */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "What's your best memory?",
      "My best memory is our school trip!",
      "This is the Kanto area.",
      "What is the last word in \"the Kanto area\"?",
      "Area is a boss word, so we say the!",
      "Kanto is just a name, like Tokyo or Tsukuba. No the!",
      "We live in Kanto. We live in the Kanto area, too!",
      "We saw the Pacific Ocean!",
      "pacific means \"peaceful\"",
      "This is the Tone River.",
      "is hiding, but the stays!",
      "Mt. Tsukuba ends with a name, so no the!",
      "Lake Kasumigaura, too!",
      "We saw the Kanto area from Mt. Tsukuba. It was fantastic!",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["I live in Kanto.", "the Kanto area", "Last-word test", "the Pacific (Ocean)", "the Kanto Area", "the Italian peninsula", "east of the checkpoints", "Bando Taro"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });

  it("Bring or Take?: Grade 8 (homestay), bring = toward me or you, take = away, and the wrong request is never read aloud", () => {
    const c = clayComic("bring-take")!;
    expect(c.grade).toBe("g8");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune's request (p2) is wrong on purpose: "Take that box here, please!" (the box comes toward her: bring) */
    const WRONG = /\btake\b[^.!?。！？]*\bhere\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const card = pages.flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(WRONG);
    for (const t of card) expect(t).not.toMatch(/テイク[^。！？]*ヒア/);
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    /* the story says it right: toward me, away, the same letter from two places, bring toward the listener, take home */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "Please bring your favorite food!",
      "What can I bring?",
      "Is the box coming toward you, or going away from you?",
      "Then it's bring. I'll bring it to you!",
      "Bring is carry and come. Take is carry and go.",
      "please take this letter to Mayor Kame.",
      "It goes away from here, so it's take!",
      "You brought me a letter!",
      "Bring and take look from the speaker's place.",
      "I'll bring cookies to your party!",
      "I'm coming!",
      "Everyone brought food!",
      "Shiba brought the ball back!",
      "Please take some cake home to your family.",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["Come or go test", "toward the listener", "I'm coming!", "ima ikimasu", "where the teacher will be", "motte kuru", "Malayalam", "kondu varuka", "Kondu pokuka", "take it home", "Fetch"])
      expect(cardEn).toContain(s);
    /* the table shows the surprise: English bring where Japanese says 持っていく (toward the listener) */
    const table = pages.find((pg) => pg.table?.rowHead)!.table!;
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    expect(table.rows.some((r) => BRING.test(r[0]!) && /持っていく/.test(r.at(-1)!))).toBe(true);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });

  it("Five-Year-Old Shiba: Grade 9, a five-year-old child / the child is five years old, and the wrong card is never read aloud", () => {
    const c = clayComic("five-year-old")!;
    expect(c.grade).toBe("g9");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune reads her card as "a five-years-old dog" (p2): wrong on purpose. No other line has years inside a hyphen
       word, a hyphen after -ly, or "one-bited". */
    const WRONG = /\b[a-z]+-years-[a-z]+\b|\b[a-z]+ly-[a-z]+\b|\bone-bited\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const card = pages.flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(WRONG);
    for (const t of card) expect(t).not.toMatch(/イヤーズ オールド ドッグ|イヤーズ オールド チャイルド/);
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    /* after is, it is always the long way: no "is five-year-old" anywhere */
    for (const t of [...lines.map((l) => l.en), ...pages.flatMap((pg) => pg.en)]) expect(t).not.toMatch(/\b(is|are|was|were) [a-z]+-year-old\b/i);
    /* the story says it right */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "He is five years old!",
      "five years old, or five-year-old?",
      "the words hold hands with hyphens: a five-year-old dog.",
      "so year has no s.",
      "Shiba is five years old.",
      "No hyphens, and years has an s!",
      "they're one-bite cookies!",
      "A two-hour party, a three-day trip",
      "Red is one word.",
      "A word with -ly already shows its job, so it needs no hyphen.",
      "A beautifully made cake for Shiba!",
      "gosai no inu",
      "Happy birthday to our five-year-old friend!",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["year, not years", "years has an s", "a red car, the car is red", "a highly anticipated event", "small-animal doctor", "bite-sized", "You can't hear a hyphen", "what a word is", "what a word does", "The plan is long-term", "gosai no inu"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[぀-ヿ一-鿿]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });

  it("The Walking Tree: Grade 9 present participles, doing at the same time, falling vs fallen, who is walking", () => {
    const c = clayComic("walking-tree")!;
    expect(c.grade).toBe("g9");
    expect(c.grammar).toContain("Help each other in a disaster?");
    const lines = c.panels.flatMap((p) => p.lines);
    const en = lines.map((l) => l.en).join(" ");
    for (const s of [
      "Usagi is walking home, dragging her bag.",
      "The -ing means doing.",
      "At the same time, she was dragging her bag.",
      "A falling leaf is still falling. A fallen leaf has finished.",
      "Who is the girl dragging that big bag?",
      "The girl dragging the bag is Usagi.",
      "Only one verb tells the time: walked.",
      "The rain is beginning to fall.",
      "The tree was walking?!",
      "Walking down the street, I saw a fallen tree!",
    ])
      expect(en).toContain(s);
    /* the dangling sentence is shown once, never read aloud */
    const wrong = lines.filter((l) => l.en === "Walking down the street, the tree fell!");
    expect(wrong.length).toBe(1);
    expect(wrong[0]!.mute).toBe(true);
    expect(lines.filter((l) => l.mute).length).toBe(1);
    expect(wrong[0]!.ja).not.toMatch(/[A-Za-z]/);
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["She walked home, dragging her bag", "a fallen leaf is already on the ground", "Walking down the street, I saw a fallen tree.", "nagara"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const pg of pages) expect(pg.ja.length, pg.point).toBe(pg.en.length);
    for (const pg of pages) expect(pg.jaSay?.length, pg.point).toBe(pg.en.length);
    for (const pg of pages) for (const t of pg.jaSay ?? []) expect(t, pg.point).not.toMatch(/[A-Za-z]/);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[぀-ヿ一-鿿]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });
  it("The Question You Can't Ask: Grade 9, question words climb, Do you know where she lives?, and makes an island", () => {
    const c = clayComic("islands")!;
    expect(c.grade).toBe("g9");
    expect(c.grammar).toContain("A Rakugo Performer from the UK");
    const lines = c.panels.flatMap((p) => p.lines);
    const en = lines.map((l) => l.en).join(" ");
    for (const s of [
      "Kitsune, what are you eating?",
      "Dango and what?",
      "Question words are climbers.",
      "What is Kitsune eating?",
      "But and makes an island.",
      "What else are you eating?",
      "Do you know where my mochi is?",
      "Do you know where she lives?",
      "Not where does she live.",
      "do you know who ate my mochi?",
      "Islands stop question words, not mayors.",
      "the question you can't ask!",
    ])
      expect(en).toContain(s);
    /* the impossible question is shown once, never read aloud */
    const wrong = lines.filter((l) => /^What are you eating dango and\?$/.test(l.en));
    expect(wrong.length).toBe(1);
    expect(wrong[0]!.mute).toBe(true);
    expect(lines.filter((l) => l.mute).length).toBe(1);
    expect(wrong[0]!.ja).not.toMatch(/[A-Za-z]/);
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["What is Kitsune eating? Where does she live?", "Do you know where she lives?", "John Ross", "is impossible", "Can you tell me where the station is?"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const pg of pages) expect(pg.ja.length, pg.point).toBe(pg.en.length);
    for (const pg of pages) expect(pg.jaSay?.length, pg.point).toBe(pg.en.length);
    for (const pg of pages) for (const t of pg.jaSay ?? []) expect(t, pg.point).not.toMatch(/[A-Za-z]/);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[぀-ヿ一-鿿]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });
  it("Some of Them: Grade 8, some hints not all, good hints not the best, and the court says say all when it's all", () => {
    const c = clayComic("some-of-them")!;
    expect(c.grade).toBe("g8");
    expect(c.grammar).toContain("How can we make a good presentation?");
    const lines = c.panels.flatMap((p) => p.lines);
    const en = lines.map((l) => l.en).join(" ");
    for (const s of [
      "I ate some of them.",
      "Only some? Phew!",
      "the basket is empty!",
      "you said some!",
      "And some is true!",
      "Some, most, all. It's a ladder, and all is at the top.",
      "If you ate all ten, you also ate some.",
      "But when you say some, we hear not all. That's a hint, not a promise.",
      "Only good? Not the best?!",
      "good, better, the best.",
      "you told the truth, but not the whole truth.",
      "Say all when it's all!",
      "That's more than ten!",
      "But say all when you mean all!",
      "this picnic is the best!",
    ])
      expect(en).toContain(s);
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["some → most → all", "good → better → the best", "In fact, I ate all of them!", "Paul Grice", "In fact, I ate some of them. That sounds wrong.", "Most students walk to school. So some students don't."])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const pg of pages) expect(pg.ja.length, pg.point).toBe(pg.en.length);
    for (const pg of pages) expect(pg.jaSay?.length, pg.point).toBe(pg.en.length);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[぀-ヿ一-鿿]/);
    expect(lines.some((l) => l.mute)).toBe(false);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });

  it("Who Ate the Cake?: Grade 9, I ate it yesterday / I have eaten it, and the wrong confession is never read aloud", () => {
    const c = clayComic("truth-time")!;
    expect(c.grade).toBe("g9");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune's "I have eaten the cake yesterday!" (p2) is wrong on purpose: the only sentence with have / has + a past
       participle and a then-word. */
    const WRONG = /\b(have|has) [a-z]+(en|ed) (the|it)\b[^.!?]*\b(yesterday|ago|last)\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    for (const l of lines) expect(l.ja).not.toMatch(/have eaten[^。！？]*yesterday[^ を]/i);
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    /* the card names the wrong sentence once, as a mention ("That is why I have eaten it yesterday sounds wrong") */
    expect(pages.flatMap((pg) => pg.en).filter((t) => WRONG.test(t))).toEqual([expect.stringContaining("sounds wrong")]);
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "have eaten and yesterday together?",
      "Every sentence has a speaking time.",
      "And an event time.",
      "your viewpoint.",
      "I ate the cake yesterday. The camera goes back to the eating.",
      "So yesterday goes with ate!",
      "I have eaten the cake. The camera stays now and looks back.",
      "So have eaten goes with now and just.",
      "Look at the replay! Yesterday: I ate it.",
      "I can't stand on both chairs!",
      "So, looking back from now: I have eaten it.",
      "Just, already, yet → I have eaten it.",
      "Kitsune had eaten the cake!",
      "The eating, then three o'clock, then now.",
      "Have you made a new one yet?",
      "I have just made a new one!",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["speaking time", "event time", "viewpoint", "Reichenbach", "R is the viewpoint", "E and R are together, before S", "R is with S", "E, then R, then S", "Hanako was a third-grade student is true", "Hanako was a fifth-grade student is false", "will be a fifth-grade student is true now", "kinou tabeta and mou tabeta", "another world"])
      expect(cardEn).toContain(s);
    /* page 5: the timeline slider. A ends before NOW (simple past), B ends at NOW (present perfect), an open C crosses NOW
       (present perfect), a closed C ends before NOW (simple past); every sentence uses one of its time words */
    const tl = pages.flatMap((pg) => pg.timeline ?? []);
    expect(tl.length).toBeGreaterThanOrEqual(9);
    for (const st of tl) {
      const at = `${st.word}: "${st.en}"`;
      expect(st.from, at).toBeLessThan(st.to);
      expect(st.from >= 0 && st.to <= 100, at).toBe(true);
      if (st.group === "A") expect(st.to, at).toBeLessThan(TL_NOW);
      if (st.group === "B") expect(st.to, at).toBe(TL_NOW);
      if (st.group === "C") expect(st.to !== TL_NOW, at).toBe(true);
      const perfectNow = st.group === "B" || (st.group === "C" && st.to > TL_NOW);
      if (perfectNow) expect(st.en, `${at}: reaches now → present perfect`).toMatch(PERFECT);
      else expect(st.en, `${at}: finished → simple past`).not.toMatch(PERFECT);
      const words = st.word.split("/").map((w) => w.replace(/\(.*\)/, "").trim().toLowerCase());
      expect(words.some((w) => st.en.toLowerCase().includes(w)), `${at}: uses its time word`).toBe(true);
      expect(st.en + st.word).not.toMatch(/[぀-ヿ一-鿿]/);
      expect(st.ja && st.wordJa, at).toBeTruthy();
      expect(st.en, `${at}: shows its verb form`).toMatch(new RegExp(`\\b${st.verb}\\b`));
      /* past perfect: had + the event before a past moment (r) the camera stands at */
      if (st.r != null) {
        expect(st.group, at).toBe("A");
        expect(st.to, at).toBeLessThan(st.r);
        expect(st.r, at).toBeLessThan(TL_NOW);
        expect(st.en, at).toMatch(/\bhad\b/);
      } else expect(st.en, at).not.toMatch(/\bhad\b/);
    }
    expect(new Set(tl.map((st) => st.group))).toEqual(new Set(["A", "B", "C"]));
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(2);
    for (const s of ["yesterday, last night, last week", "already, just, yet, ever, never, so far, up to now, recently", "is that time still going?", "the week is still going", "This morning is the tricky one"])
      expect(cardEn).toContain(s);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[぀-ヿ一-鿿]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });

  it("Which Left?: Grade 5 (Let's go to the zoo.), to your left / on your left / on the left, and the wrong directions are never read aloud", () => {
    const c = clayComic("which-left")!;
    expect(c.grade).toBe("g5");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune's first directions (p2) are wrong on purpose: "You can see it in your left!" (in your left HAND is fine) */
    const WRONG = /\bin (your|my) left\b(?! hand)/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const card = pages.flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(WRONG);
    for (const t of card) expect(t).not.toMatch(/イン ユア レフト(?! ハンド)/);
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    /* the story says it right: the textbook directions, to vs on, the turn-around test and the extra angles */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "Where is the panda?",
      "In my left hand? I have a carrot!",
      "In is inside.",
      "For places, we say on your left.",
      "You can see it on your left!",
      "Look to your left!",
      "The panda is on my left!",
      "To your left tells you where to look. On your left tells you where it is!",
      "I turned around.",
      "Now the panda is on your right!",
      "Your left turns with you!",
      "In my photo, the panda is on the left.",
      "A photo has its own left.",
      "Go straight. Turn left. You can see it on your left!",
      "Shiba is on the left of the stage!",
      "In Japan, cars drive on the left.",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["Look to your left!", "You can see it on your left.", "in your left hand", "Turn-around test", "whose left?", "towards", "makes a real L", "on Tsunagi's left", "Stage left", "kamite"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
    /* the first comic with moving panels: most panels move (Dec 13: a panel whose loop goes wrong may stay a still,
       with motion taken off and no mp4; the per-panel test above checks every moving panel has its small loop) */
    expect(c.panels.filter((p) => p.motion).length).toBeGreaterThanOrEqual(9);
    for (const p of c.panels.filter((q) => !q.motion))
      expect(existsSync(pub(`tsunagi/days/${c.id}/${p.id}.mp4`)), `${p.id}.mp4 left behind`).toBe(false);
  });

  it("A Cup of the Sea?: Grade 6 (Save the animals), the sea needs the, and the wrong report is never read aloud", () => {
    const c = clayComic("cup-of-sea")!;
    expect(c.grade).toBe("g6");
    const lines = c.panels.flatMap((p) => p.lines);
    /* Kitsune's first report (p2) is wrong on purpose: "Sea turtles live in sea. Birds fly in sky." */
    const WRONG = /\b(in|live in|fly in) (sea|sky|ground)\b/i;
    expect(lines.filter((l) => WRONG.test(l.en)).length).toBe(1);
    for (const l of lines) expect(!!l.mute, l.en).toBe(WRONG.test(l.en));
    const pages = [c.intro!, ...(c.intro!.more ?? [])];
    const card = pages.flatMap((pg) => [...pg.en, ...pg.ja, ...(pg.jaSay ?? [])]);
    for (const t of card) expect(t).not.toMatch(WRONG);
    for (const l of lines) expect(l.ja).not.toMatch(WRONG);
    /* the story says it right, and keeps the set phrases with no the */
    const en = lines.filter((l) => !l.mute).map((l) => l.en).join(" ");
    for (const s of [
      "A sea turtle in the water!",
      "Fish live in water.",
      "Is the sea in my cup now?",
      "That's just seawater!",
      "A cup of water is still water.",
      "Birds fly in the sky. Plants grow in the ground.",
      "Sea turtles live in the sea!",
      "I live on land!",
      "\"at sea\"",
      "\"by sea\"",
      "Sea turtles lay their eggs on land.",
      "Go home to the sea!",
    ])
      expect(en).toContain(s);
    const cardEn = pages.flatMap((pg) => pg.en).join(" ");
    for (const s of ["Water is important.", "Sea turtles live in the sea.", "Seawater is salty.", "Knowledge is power.", "The ship was lost at sea.", "tortoise"])
      expect(cardEn).toContain(s);
    expect(pages.filter((pg) => pg.table?.rowHead).length).toBe(1);
    for (const t of [...pages.flatMap((pg) => pg.en), ...lines.map((l) => l.en)]) expect(t).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    expect(c.panels.map((p) => p.id)).toEqual(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"]);
  });
});
