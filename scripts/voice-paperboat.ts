// ⛵ Paper Boat River (Dec 2026): every line the game says, for the American voice (Kokoro af_heart, existing pipeline).
// The game page (public/paperboat/index.html) plays these from ../voice/ and falls back to the tablet voice.
// Run:  bun scripts/voice-paperboat.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech for notebook step 6 (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";

const OUT = process.argv[2] || "voice-lines-paperboat.tsv";
export const PAPERBOAT_LINES = [
  "Go under the bridge.", "Go through the torii gate.", "Stop next to the frog.", "Go between the two rocks.",
  "Go around the island.", "Go to the lantern.", "Follow the koi.", "Go home to the dock.",
  "Then stop next to the frog.", "Then go under the bridge.", "Then go through the torii gate.", "Then go between the two rocks.",
  "Then go around the island.", "Then go to the lantern.", "Then follow the koi.",
  "Go straight.", "Turn left.", "Turn right.", "Then go straight.", "Then turn left.", "Then turn right.",
  "Great job!", "Well done!", "Nice sailing!", "You did it!",
];
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of PAPERBOAT_LINES) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(t, "paperboat"));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Paper Boat River lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
