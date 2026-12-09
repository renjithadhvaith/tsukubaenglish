// 🎙️ 9 Dec 2026: every line the Clay Shape Workshop (public/shapeshop/index.html) speaks, for Kokoro af_heart.
// Run: bun scripts/voice-shapeshop.ts scripts/colab/voice-batches/shapeshop.tsv
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
const OUT = process.argv[2] || "scripts/colab/voice-batches/shapeshop.tsv";
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const cols = ["red", "blue", "yellow", "green", "pink", "orange"], shapes = ["circle", "triangle", "square", "rectangle", "star", "heart", "diamond"];
const nums = ["one", "two", "three", "four", "five", "six"];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1); const art = (w: string) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
const L: string[] = [];
for (const c of cols) L.push(cap(c) + "!");
for (const c of cols) for (const k of shapes) { L.push(cap(art(c)) + " " + k + "."); L.push(cap(art(c)) + " " + k + ", please."); }
for (const k of shapes) { L.push("How many " + k + "s?"); nums.forEach((n, i) => L.push(cap(n) + " " + (i ? k + "s" : k) + "!")); }
L.push("It’s a house!", "It’s a rocket!", "It’s a cat!", "It’s a robot!", "It’s an ice cream!", "It’s a boat!", "It’s Mount Tsukuba!",
  "Make this!", "Choose a color.", "Listen again!", "Hmm. Not in this picture!", "Count again!", "Make your own picture!", "Make a picture first!", "This is for you!", "Thank you!", "Here you are!");
const seen = new Set<string>(); const rows: string[] = []; let skip = 0;
for (const t of L) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skip++; continue; } rows.push(voiceRow(t, "shapes")); }
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} lines: ${rows.length} to record (${skip} already in the pack) → ${OUT}`);
