// 🎙️ Dec 2026 repair list: short lines (1–3 words) that start with a soft, breathy sound (h, wh, f, ph, th, s, sh, ch,
// v, z, j). Before the notebook fix ("carrier2") their first sound could be cut off: "hotel" → "otel".
// Run:  bun scripts/voice-redo-onsets.ts  → voice-lines-redo-onsets.tsv. In the notebook turn ON REDO_UPLOADED (Step 1).
import { readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
const OUT = process.argv[2] || "voice-lines-redo-onsets.tsv";
const lines = (JSON.parse(readFileSync("public/voice/index.json", "utf8")) as { lines: Record<string, unknown> }).lines;
const soft = /^(h|wh|f|ph|th|s|sh|ch|v|z|j)/;
const keys = Object.keys(lines).filter(k => !k.startsWith("letter:") && k.split(" ").length <= 3 && soft.test(k)).sort();
writeFileSync(OUT, keys.map(k => voiceRow(k, "redo-onsets")).join("\n") + "\n");
console.log(`${keys.length} short line(s) to remake → ${OUT}`);
