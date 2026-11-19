// 🎙️ Little Number World: extract missing American English (Kokoro af_heart) lines for Google Colab.
// Follows the exact existing pipeline (scripts/voice-planet.ts + scripts/colab/Learning_Hub_Voices.ipynb + scripts/voice-merge.mjs).
// Run:  bun scripts/voice-numberworld.ts            → voice-lines-numberworld.tsv (only lines missing from public/voice/index.json)
//       bun scripts/voice-numberworld.ts --train    → voice-lines-numberworld-train.tsv (only missing Little Number Train lines)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { NW_DESIRED_KOKORO_LINES, NW_TRAIN_KOKORO_LINES } from "../src/arcade/games/numberWorldAudio";

const TRAIN_ONLY = process.argv.includes("--train");
const OUT =
  process.argv.slice(2).find((a) => !a.startsWith("--")) ||
  (TRAIN_ONLY ? "voice-lines-numberworld-train.tsv" : "voice-lines-numberworld.tsv");
const PACK = "number-world";
const INDEX = "public/voice/index.json";

const have = new Set(
  existsSync(INDEX)
    ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines)
    : [],
);

const source = TRAIN_ONLY ? NW_TRAIN_KOKORO_LINES : NW_DESIRED_KOKORO_LINES;
const seen = new Set<string>();
const rows: string[] = [];
let skipped = 0;

for (const line of source) {
  const k = vkey(line);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  if (have.has(k)) {
    skipped++;
    continue;
  }
  rows.push(voiceRow(line, PACK));
}

writeFileSync(OUT, rows.join("\n") + "\n");
console.log(
  `${rows.length} missing Kokoro af_heart line(s) → ${OUT}` +
    (have.size ? ` (${skipped} already in public/voice/index.json)` : " (no voice index found)"),
);
