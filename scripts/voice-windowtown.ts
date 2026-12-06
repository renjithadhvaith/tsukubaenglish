// 🪟 Window Town (Dec 2026): every line the game says, for the American voice (Kokoro af_heart, existing pipeline).
// Read straight from the game's data (public/windowtown/index.html, <script id="wt-data">), so nothing is missed:
// "What is he doing?", every "Is Tama sleeping?" the guess chips can make, "Yes, she is!" / "No, he isn't.",
// the 9 answer sentences, "Good night, Grandpa!" and Tsunagi's lines.
// Run:  bun scripts/voice-windowtown.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech for notebook step 6 (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";

type Win = { who: string; sub: string; name: string; v: string; full: string };
const OUT = process.argv[2] || "voice-lines-windowtown.tsv";
const html = readFileSync("public/windowtown/index.html", "utf8");
const m = html.match(/<script type="application\/json" id="wt-data">([\s\S]*?)<\/script>/);
if (!m) throw new Error("wt-data not found in public/windowtown/index.html");
const D = JSON.parse(m[1]) as { windows: Win[]; tsunagi: string[] };
const W = D.windows;

export function windowTownLines(): string[] {
  const out: string[] = [];
  const whos = [...new Set(W.map(w => w.who))], subs = [...new Set(W.map(w => w.sub))];
  for (const who of whos) out.push(`What is ${who} doing?`);
  for (const who of whos) for (const w of W) out.push(`Is ${who} ${w.v}?`);   // every chip the game can offer
  for (const s of subs) out.push(`Yes, ${s} is!`, `No, ${s} isn't.`);
  for (const w of W) out.push(w.full, `Good night, ${w.name}!`);
  out.push(...D.tsunagi);
  return out;
}

/* Japanese names read with Japanese vowels (misaki phonemes; one word stays one word, so the highlighting still fits) */
const NAMES: Record<string, string> = { Yui: "jˈui", Sota: "sˈOtə", Tama: "tˈɑmə", Gama: "ɡˈɑmə", Pochi: "pˈOʧi", Pon: "pˈɔn" };
const named = (row: string) => { const c = row.split("\t"); c[3] = c[3].replace(/\b(Yui|Sota|Tama|Gama|Pochi|Pon)\b/g, n => `[${n}](/${NAMES[n]}/)`); return c.join("\t"); };
const have = new Set(existsSync("public/voice/index.json") ? Object.keys(JSON.parse(readFileSync("public/voice/index.json", "utf8")).lines) : []);
const seen = new Set<string>(); const rows: string[] = []; let skipped = 0;
for (const t of windowTownLines()) {
  const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k);
  if (have.has(k)) { skipped++; continue; }
  rows.push(named(voiceRow(t, "windowtown")));
}
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} Window Town lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`);
