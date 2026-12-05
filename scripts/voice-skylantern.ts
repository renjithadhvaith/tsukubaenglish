// 🎙️ Sky Lantern Night (Dec 2026): the meeting stories ("The cat chases the mouse!") and Tsunagi's praise, for the
// American voice (Kokoro af_heart, existing pipeline). Read straight from the engine, so new stories are never missed.
// Run:  bun scripts/voice-skylantern.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech for notebook step 6 (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";

const OUT = process.argv[2] || "voice-lines-skylantern.tsv";
const src = readFileSync("src/arcade/games/skylantern/engine.ts", "utf8");
const meet = src.slice(src.indexOf("const MEET = ["), src.indexOf("];", src.indexOf("const MEET = [")));
const praise = src.slice(src.indexOf("const PRAISE = ["), src.indexOf("];", src.indexOf("const PRAISE = [")));
const quoted = (s: string) => Array.from(s.matchAll(/'((?:[^'\\]|\\.)*)'/g), m => m[1]);
const stories = Array.from(meet.matchAll(/\[('[^']*', ){3}'((?:[^'\\]|\\.)*)'\]/g), m => m[2]);
const praises = quoted(praise).filter((_, i) => i % 2 === 1);          // [key, 'Shown text!'] pairs: the text is spoken
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const [t, pack] of [...stories.map(t => [t, "sky-stories"]), ...praises.map(t => [t, "sky-praise"])] as [string, string][]) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, pack));
}
writeFileSync(OUT, rows.join("\n") + "\n");
console.log(`${stories.length} stories, ${praises.length} praise lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
