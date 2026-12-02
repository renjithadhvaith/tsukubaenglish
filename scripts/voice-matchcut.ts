// 🎙️ Match-Cut (Dec 2026): the lines the Word of the Day screen and Match-Cut Mystery say, for the American voice
// (Kokoro af_heart, same pipeline as scripts/voice-dec2026.ts).
// Run:  bun scripts/voice-matchcut.ts  → voice-lines-matchcut.tsv (key ⇥ pack ⇥ visible ⇥ speech, notebook step 6).
// Skips lines the voice pack already has (public/voice/index.json).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { MATCH_SETS } from "../src/arcade/data/matchcut";
import { aN, thereAre } from "../src/arcade/games/matchcut";

const OUT = process.argv[2] || "voice-lines-matchcut.tsv";
const INDEX = "public/voice/index.json";
const have = new Set(existsSync(INDEX) ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const lines: string[] = [];
for (const { w } of MATCH_SETS) lines.push(w, `It’s ${aN(w)}!`, `That was ${aN(w)}!`, ...[1, 2, 3, 4, 5].map(n => thereAre(w, n)));
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of lines) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, "match-cut")); }
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT} (${skipped} already in the pack)`);
