// 🎸 Moonlight Encore (Dec 2026): the built-in sentences (tools/moonlight/src/sentences.ts), American voice (Kokoro af_heart).
// In the Fun Zone the game gets the picked grade / unit sentences (all already voiced). Run: bun scripts/voice-moonlight.ts [out.tsv]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { DEFAULT_SENTENCES } from "../tools/moonlight/src/sentences";
const OUT = process.argv[2] || "voice-lines-moonlight.tsv";
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const rows: string[] = []; let skipped = 0; const seen = new Set<string>();
for (const t of DEFAULT_SENTENCES.map(s => s.text)) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, "moonlight")); }
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Moonlight Encore lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
