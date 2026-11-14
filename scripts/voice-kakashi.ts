// 🎙️ Kakashi's storybook only: the 4 page lines for the American voice (Kokoro af_heart, the usual Colab notebook).
// Run:  bun scripts/voice-kakashi.ts          → writes voice-lines-kakashi.tsv
// Same format as voice-tsunagi.ts (key ⇥ pack ⇥ visible ⇥ speech, notebook step 6); lines the pack already has are skipped.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { KAKASHI_PAGES } from "../src/arcade/components/kakashi/tale";

const OUT = process.argv[2] || "voice-lines-kakashi.tsv";
const IDX = "public/voice/index.json"; /* no index (e.g. a code-only zip): nothing is skipped */
const have = new Set(existsSync(IDX) ? Object.keys((JSON.parse(readFileSync(IDX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const rows = KAKASHI_PAGES.map((p) => p.en).filter((t) => !have.has(vkey(t))).map((t) => voiceRow(t, "tsunagi-day"));
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT}`);
rows.forEach((r) => console.log("  " + r.split("\t")[2]));
