// 🥁 Taiko Festival Train (Dec 2026): every phrase the game reads (tools/taikotrain/src/data/phrases.ts), American voice
// (Kokoro af_heart). Run:  bun scripts/voice-taikotrain.ts [out.tsv]   (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { ALL_PHRASES } from "../tools/taikotrain/src/data/phrases";

const OUT = process.argv[2] || "voice-lines-taikotrain.tsv";
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of ALL_PHRASES.map(p => p.spokenText)) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(t, "taikotrain"));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Taiko Festival Train lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
