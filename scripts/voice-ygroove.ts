// 🎵 Y Groove (Dec 2026): every line the game says, for the American voice (Kokoro af_heart, existing pipeline).
// Read from src/arcade/games/ygroove.tsx: the 3 song lines, the 24 Three Jobs words and the Mouth Lab words.
// Run:  bun scripts/voice-ygroove.ts [out.tsv]  → key ⇥ pack ⇥ visible ⇥ speech (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { SONG, WORDS, MOUTH } from "../src/arcade/games/ygroove";

const OUT = process.argv[2] || "scripts/colab/voice-batches/ygroove.tsv";
const lines = [...SONG.map(s => s.line), ...Object.values(WORDS).flat(), ...Object.values(MOUTH).map(m => m.word)];
/* "ee" is the sound, not letters: give Kokoro the phoneme (one word stays one word, so highlighting still fits) */
const fix = (row: string) => { const c = row.split("\t"); c[3] = c[3].replace(/\bee\b/, "[ee](/ˈi/)"); return c.join("\t"); };
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of lines) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(fix(voiceRow(t, "ygroove")));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Y Groove lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
