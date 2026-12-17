// 🎙️ 17 Dec 2026: every line 🎨 Tsunagi's Living Art Gallery can say (picture names, "It's a comet!",
// "It's bright.", "It's bright and fast." …), for the American voice (Kokoro af_heart, docs/HUB-RECORD.md §3.2).
// Run:  bun scripts/voice-livingart.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { allLines } from "../src/arcade/games/livingart/data";

const OUT = process.argv[2] || "scripts/colab/voice-batches/livingart.tsv";
const INDEX = "public/voice/index.json";
const have = new Set(existsSync(INDEX) ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const rows: string[] = [];
const seen = new Set<string>();
let skipped = 0;
for (const t of allLines()) {
  const k = vkey(t);
  if (!k || seen.has(k)) continue;
  seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(t, "livingart"));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${rows.length} to record, ${skipped} already in the pack → ${OUT}`);
