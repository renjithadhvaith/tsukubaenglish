// 🌊 Sound Wave Surf (Dec 2026): every sentence the game reads (tools/surf/src/sentences.ts),
// for the American voice (Kokoro af_heart). The page (public/surf/) plays them from ../voice/, tablet voice if missing.
// Run:  bun scripts/voice-surf.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { SENTENCES } from "../tools/surf/src/sentences";

const OUT = process.argv[2] || "voice-lines-surf.tsv";
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of SENTENCES.map(s => s.text)) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(t, "surf"));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Sound Wave Surf lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
