// 🎙️ Dec 2026 games: every fixed line the new games say, for the American voice (Kokoro af_heart, existing pipeline).
// Run:  bun scripts/voice-dec2026.ts             → voice-lines-dec2026.tsv (not committed: voice-lines-*.tsv is ignored)
// Covers 🛂 Katakana Customs, 👻 Ghost Vowel Busters, 🍣 Sushi Sound Train and 🧭 Monkey Directions
// (directions, "It's the …", "Tell me the way to the …", "Please take … to the …").
// Skips lines the voice pack already has (public/voice/index.json, same key as the app) and writes the rest as
// key ⇥ pack ⇥ visible ⇥ speech  for notebook step 6.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { CUSTOMS, GHOSTS, SUSHI } from "../src/arcade/games/katakanatraps";
import { DEF_PLACES, PLACE_RE, PARCELS, sayCmd } from "../src/arcade/games/monkeydirections";

const OUT = process.argv[2] || "voice-lines-dec2026.tsv";
const INDEX = "public/voice/index.json";
const have = new Set(existsSync(INDEX) ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const lines: [string, string][] = [];
const add = (pack: string, ...t: string[]) => t.forEach(x => lines.push([x, pack]));

add("katakana-games", ...CUSTOMS.map(c => c.en), ...GHOSTS.map(g => g.w), ...SUSHI.flatMap(e => e.pairs.flatMap(p => [p.a, p.b])), "desk", "sea", "she");
const places = Array.from(new Set([...DEF_PLACES.map(p => p.w), ...String(PLACE_RE.source).replace(/^\^\(|\)\$$/g, "").split("|")]));
add("monkey-directions",
  ...["Go straight 1", "Go straight 2", "Go straight 3", "Turn left", "Turn right", "see left", "see right"].map(sayCmd),
  "Go straight.", "Stop. Where are you?", "Stop. You can see it on your left.", "Stop. You can see it on your right.",
  "Oops! Not here.", "Stop! You escaped!",
  ...places.flatMap(w => [`It’s the ${w}.`, `Tell me the way to the ${w}.`]),
  ...DEF_PLACES.flatMap(p => PARCELS.map(pc => `Please take ${pc.w} to the ${p.w}.`)));

const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const [t, pack] of lines) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, pack)); }
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${rows.length} line(s) to record → ${OUT}` + (have.size ? ` (${skipped} already in the pack)` : " (no voice index found: every line listed)"));
