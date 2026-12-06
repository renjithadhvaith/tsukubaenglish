// 🏮 Tsunagi's Wobbly Food Stall (Dec 2026): every order sentence (tools/foodstall/src/orders.ts) + the stall's own lines,
// for the American voice (Kokoro af_heart). The page (public/foodstall/) plays them from ../voice/, tablet voice if missing.
// Run:  bun scripts/voice-foodstall.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { ORDERS } from "../tools/foodstall/src/orders";

const OUT = process.argv[2] || "voice-lines-foodstall.tsv";
const lines = [...ORDERS.map(o => o.sentence), "What would you like?", "Thank you!", "Yay! Great job! Thank you for playing!"];
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of lines) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(voiceRow(t, "foodstall"));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Food Stall lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
