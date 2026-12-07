// 🎙️ 8 Dec 2026: every line 🚆 Tsukuba Express Rush and 🔧 Sentence Machine Workshop can say, for the American voice
// (Kokoro af_heart, existing pipeline, see docs/HUB-RECORD.md §3.2).
//  - TX Rush: its built-in word sets, the station announcements, and every grade/unit word the Fun Zone can send it
//    (same filter as TxRushFZ in funzone.tsx).
//  - Sentence Machine: its built-in sentences (every chunk, every swap result) and, for every grade, the chunks and
//    whole sentences the Fun Zone can send it (same gameSentences + chunkSentence as Snowball).
// Run:  bun scripts/voice-dec8-games.ts [out.tsv]   → key ⇥ pack ⇥ visible ⇥ speech for notebook step 6 (lines already in the pack are skipped)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { voiceRow } from "../src/arcade/lib/pronounce";
import { vkey } from "../src/arcade/lib/voicepack";
import { DATA, unitContent, unitsOf } from "../src/arcade/lib/core";
import { KEY_SENTENCES } from "../src/arcade/data/keySentences";
import { chunkSentence, sentMachineAll, type SMItem } from "../src/arcade/lib/pillowData";

const OUT = process.argv[2] || "voice-lines-dec8.tsv";
const INDEX = "public/voice/index.json";
const have = new Set(existsSync(INDEX) ? Object.keys((JSON.parse(readFileSync(INDEX, "utf8")) as { lines: Record<string, unknown> }).lines) : []);
const lines: [string, string][] = [];
const add = (pack: string, ...t: string[]) => t.forEach(x => lines.push([x, pack]));
const grab = (file: string, name: string) => { // the literal after `const NAME = `, by bracket matching
  const s = readFileSync(file, "utf8"), i = s.indexOf(`const ${name} = `); if (i < 0) throw new Error(name + " not found in " + file);
  const st = s.indexOf(`= `, i) + 2; let d = 0, q = "";
  for (let k = st; k < s.length; k++) { const c = s[k]!; if (q) { if (c === "\\") k++; else if (c === q) q = ""; continue; } if (c === "'" || c === '"' || c === "`") q = c; else if (c === "[" || c === "{") d++; else if (c === "]" || c === "}") { d--; if (!d) return Function(`return (${s.slice(st, k + 1)})`)(); } }
  throw new Error("unbalanced " + name); };

/* ---------- 🚆 TX Rush ---------- */
const SETS = grab("public/txrush/index.html", "SETS") as Record<string, string[]>;
add("txrush", ...Object.values(SETS).flat());
add("txrush", "Tsukuba.", "Kenkyu gakuen.", "Moriya.", "Akihabara. This is the last stop.");
const okWord = (w: string) => /^[A-Za-z][A-Za-z' .-]*$/.test(w) && w.length <= 18 && w.split(" ").length <= 3;
for (const G of DATA as any[]) for (const u of G.units) { if (u.id === "mix" || u.review) continue; try { unitContent(G.id, u).sets.forEach((s: any) => s.items.forEach((it: any) => { const w = String(it.w || "").trim(); if (okWord(w)) add("txrush-hub", w); })); } catch { /* ignore */ } }

/* ---------- 🔧 Sentence Machine ---------- */
const sentenceOf = (ch: string[]) => { let s = ch.join(" ").replace(/\s+([?.!,])/g, "$1"); s = s[0]!.toUpperCase() + s.slice(1); return /[?.!]$/.test(s) ? s : s + "."; };
const BUILTIN = grab("public/sentmachine/index.html", "BUILTIN") as SMItem[];
/** every line one machine can say: its chunks, the sentence, each spare part and the sentence with it, and the same for its answer */
const machineLines = (pack: string, b: SMItem) => {
  add(pack, ...b.chunks, sentenceOf(b.chunks));
  if (b.swap) for (const o of b.swap.opts) { const c = b.chunks.slice(); c[b.swap.i] = o; add(pack, o, sentenceOf(c)); }
  if (b.answer) { const a = b.answer; add(pack, ...a.chunks, sentenceOf(a.chunks)); if (a.swap) for (const o of a.swap.opts) { const c = a.chunks.slice(); c[a.swap.i] = o; add(pack, o, sentenceOf(c)); } }
};
for (const b of BUILTIN) machineLines("sentmachine", b);
// what the Fun Zone sends (smSentsFor in funzone.tsx: unit sentences + key sentences in order, for the whole grade and for each unit)
for (const G of DATA as any[]) {
  const us = (unitsOf(G.id) as any[]).filter(u => u.id !== "mix" && !u.review);
  const listOf = (list: any[]) => list.flatMap((u: any) => { let a: string[] = []; try { a = (unitContent(G.id, u).sents || []).slice(); } catch { /* ignore */ } return a.concat((KEY_SENTENCES as any)[G.id + "/" + u.id] || []); });
  for (const list of [listOf(us), ...us.map(u => listOf([u]))]) for (const b of sentMachineAll(list)) machineLines("sentmachine-hub", b);
}

const seen = new Set<string>(); const rows: string[] = []; let skipped = 0; const per: Record<string, number> = {};
for (const [t, pack] of lines) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, pack)); per[pack] = (per[pack] || 0) + 1; }
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`, per);
