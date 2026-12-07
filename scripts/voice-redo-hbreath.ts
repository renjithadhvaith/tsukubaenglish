// 🎙️ Dec 7 2026 repair list (h-breath): short lines (1–3 words) that start with an h sound. Made after "Next." Kokoro
// joined the t of Next to the h ("hall" sounded like "t-hall"); the notebook now says them after "Oh," (american_h).
// Run:  bun scripts/voice-redo-hbreath.ts [out.tsv]  → every short h-line in the pack (the batch remakes them all).
import { readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
const OUT = process.argv[2] || "voice-lines-redo-hbreath.tsv";
const lines = (JSON.parse(readFileSync("public/voice/index.json", "utf8")) as { lines: Record<string, unknown> }).lines;
const silent = /^(hour|honest|honou?r|heir|herb)/;
const keys = Object.keys(lines).filter(k => !k.startsWith("letter:") && k.split(" ").length <= 3 && /^(h|who)/.test(k) && !silent.test(k)).sort();
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...keys.map(k => voiceRow(k, "redo-hbreath"))].join("\n") + "\n");
console.log(`${keys.length} short h-line(s) to remake → ${OUT}`);
