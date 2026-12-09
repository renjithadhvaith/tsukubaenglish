// 🎙️ 8 Dec 2026: every spoken line in the clay picture guides' sample rounds (GUIDES in howto.tsx),
// for the American voice (Kokoro af_heart, existing pipeline, see docs/HUB-RECORD.md §3.2).
// Run:  bun scripts/voice-howto.ts scripts/colab/voice-batches/howto-dec2026.tsv
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { GUIDES } from "../src/arcade/games/howto";
import { extraLines } from "../src/arcade/games/howto-extra";

const OUT = process.argv[2] || "scripts/colab/voice-batches/howto-dec2026.tsv";
const INDEX = "public/voice/index.json";
const have = new Set(existsSync(INDEX) ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);

const seen = new Set<string>();
const rows: string[] = [];
let skipped = 0;

for (const g of Object.values(GUIDES)) {
  for (const f of g.demo) {
    const raw = (f.say || f.en).replace(/^\([^)]*\)\s*/, "").trim();
    const k = vkey(raw);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    if (have.has(k)) { skipped++; continue; }
    rows.push(voiceRow(raw, "howto"));
  }
}

// 💬 useful-English buttons in the teacher notes (phase 9)
for (const raw0 of extraLines()) {
  const raw = raw0.trim(); const k = vkey(raw);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(raw, "howto"));
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} sample-round lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
