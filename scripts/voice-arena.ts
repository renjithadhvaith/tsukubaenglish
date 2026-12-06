// 🎙️ Tsunagi Arena: fighter names, "Fight!", "K.O.!" and the 8 win lines for the American voice
// (Kokoro af_heart, scripts/colab/Learning_Hub_Voices.ipynb step 6).
// Run:  bun scripts/voice-arena.ts      → writes voice-lines-arena.tsv (key ⇥ pack ⇥ visible ⇥ speech); lines already in the pack are skipped.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { FIGHTERS } from "../src/arcade/games/arena/fighters";

const OUT = process.argv[2] || "voice-lines-arena.tsv";
const IDX = "public/voice/index.json";
const have = new Set(existsSync(IDX) ? Object.keys((JSON.parse(readFileSync(IDX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const lines = ["Fight!", "K.O.!", ...FIGHTERS.map((f) => f.name + "!"), ...FIGHTERS.map((f) => f.win)];
const rows = [...new Set(lines)].filter((t) => !have.has(vkey(t))).map((t) => voiceRow(t, "arena"));
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT}`);
rows.forEach((r) => console.log("  " + r.split("\t")[2]));
