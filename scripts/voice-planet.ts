// 🎙️ Tsunagi's Planet: every line the comics and card makers say, for the American voice (Kokoro af_heart, existing pipeline).
// Run:  bun scripts/voice-planet.ts                    → voice-lines-planet.tsv: the dialogues (not committed: voice-lines-*.tsv is ignored)
//       bun scripts/voice-planet.ts --words            → voice-lines-planet-words.tsv: the word chips and ▾ options too
//       bun scripts/voice-planet.ts out.tsv            → another file name
// Reads only. Collects the 16 comics' lines, Tsunagi's sample-card sentences, the talk steps (greeting / question /
// closing), every word chip and every ▾ list option (components/ecData.ts → planetVoiceLines), skips lines the voice
// pack already has (public/voice/index.json, same key as the app), and writes the rest as
// key ⇥ pack ⇥ visible ⇥ speech  for notebook step 6 (the usual voice-lines format).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { planetVoiceLines } from "../src/arcade/components/ecData";

const WORDS = process.argv.includes("--words");
const OUT = process.argv.slice(2).find((a) => !a.startsWith("--")) || (WORDS ? "voice-lines-planet-words.tsv" : "voice-lines-planet.tsv");
const PACK = "tsunagi-planet";
const INDEX = "public/voice/index.json";
const have = new Set(
  existsSync(INDEX)
    ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines)
    : [],
);

const seen = new Set<string>();
const rows: string[] = [];
let skipped = 0;
for (const t of planetVoiceLines(WORDS)) {
  const k = vkey(t);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(t, PACK));
}
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT}` + (have.size ? ` (${skipped} already in the pack)` : " (no voice index found: every line listed)"));
