// 🎙️ Island Tsunagi + Tsunagi's Day: the lines that still need the American voice (Kokoro af_heart, existing pipeline).
// Run:  bun scripts/voice-tsunagi.ts            → writes voice-lines-tsunagi.tsv (not committed: voice-lines-*.tsv is ignored)
//       bun scripts/voice-tsunagi.ts out.tsv    → another file name
// Reads only. Collects every line the island conversation (components/island/talk.ts) and the comic episodes
// (data/tsunagiDays.ts), the koi storybook (data/koiStory.ts) and 🏮 Ibaraki-dōji (games/ibaraki.ts) say, skips lines the voice pack already has (public/voice/index.json, same key as the app),
// and writes the rest as  key ⇥ pack ⇥ visible ⇥ speech  for notebook step 6 (the usual voice-lines format).
// Reused clips are NOT re-recorded here: they play in the comic only after a listening check (listened: true in the data).
import { readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { LINES } from "../src/arcade/components/island/talk";
import { DAYS, FAREWELL } from "../src/arcade/data/tsunagiDays";
import { CLAY_COMICS } from "../src/arcade/data/clayComics";
import { KOI_LINES } from "../src/arcade/data/koiStory";
import { TALE_LINES } from "../src/arcade/data/critterTales";
import { KAKASHI_PAGES } from "../src/arcade/components/kakashi/tale";
import { IB_LINES } from "../src/arcade/games/ibaraki";

const OUT = process.argv[2] || "voice-lines-tsunagi.tsv";
const PACK = "tsunagi-day";
const have = new Set(
  Object.keys(
    (
      JSON.parse(readFileSync("public/voice/index.json", "utf8")) as {
        lines: Record<string, unknown>;
      }
    ).lines,
  ),
);

const texts: string[] = [];
Object.values(LINES).forEach((l) => texts.push(...l.parts));
texts.push(FAREWELL.en);
DAYS.forEach((e) => e.panels.forEach((p) => p.lines.forEach((l) => texts.push(l.en))));
CLAY_COMICS.forEach((e) => e.panels.forEach((p) => p.lines.forEach((l) => texts.push(l.en))));
texts.push(...KOI_LINES); /* 🎏 Tsunagi and the Koi (storybook) */
texts.push(...TALE_LINES); /* 🦊🐇🦝🐦 the island creatures' two-panel tales */
texts.push(...KAKASHI_PAGES.map((p) => p.en)); /* 🧑‍🌾 Kakashi's storybook (the scarecrow's 2nd tap) */
texts.push(...IB_LINES); /* 🏮 Tsunagi and the Legend of Ibaraki-dōji: her cheers and her "Help! Help!" */

const seen = new Set<string>();
const rows: string[] = [];
for (const t of texts) {
  const k = vkey(t);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  if (have.has(k)) continue;
  rows.push(voiceRow(t, PACK));
}
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT}`);
rows.forEach((r) => console.log("  " + r.split("\t")[2]));
