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
import { chunkSentence } from "../src/arcade/lib/pillowData";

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
const BUILTIN = grab("public/sentmachine/index.html", "BUILTIN") as { chunks: string[]; swap?: { i: number; opts: string[] } }[];
for (const b of BUILTIN) {
  add("sentmachine", ...b.chunks, sentenceOf(b.chunks));
  if (b.swap) for (const o of b.swap.opts) { const c = b.chunks.slice(); c[b.swap.i] = o; add("sentmachine", o, sentenceOf(c)); }
}
// what the Fun Zone sends: grade sentences (key sentences + unit sentences), filtered like gameSentences, chunked like Snowball
const fit = (s: string) => { s = String(s || "").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim(); const n = s.split(" ").length;
  return s && !/_{2,}|\(|\)|\//.test(s) && /^[A-Za-z]/.test(s) && n >= 3 && n <= 9 && (s.match(/[.!?](\s|$)/g) || []).length <= 1 ? s : ""; };
for (const G of DATA as any[]) {
  const sents: string[] = Object.keys(KEY_SENTENCES).filter(k => k.startsWith(G.id + "/")).flatMap(k => (KEY_SENTENCES as any)[k]);
  for (const u of unitsOf(G.id) as any[]) { if (u.id === "mix" || u.review) continue; try { sents.push(...(unitContent(G.id, u).sents || [])); } catch { /* ignore */ } }
  for (const s0 of sents) { const s = fit(s0); if (!s) continue; const ch = chunkSentence(s); if (ch.length < 2 || ch.length > 6) continue; add("sentmachine-hub", ...ch, sentenceOf(ch)); }
}

const seen = new Set<string>(); const rows: string[] = []; let skipped = 0; const per: Record<string, number> = {};
for (const [t, pack] of lines) { const k = vkey(t); if (!k || seen.has(k)) continue; seen.add(k); if (have.has(k)) { skipped++; continue; } rows.push(voiceRow(t, pack)); per[pack] = (per[pack] || 0) + 1; }
writeFileSync(OUT, ["key\tpack\ttext\tspeech", ...rows].join("\n") + "\n");
console.log(`${seen.size} lines: ${rows.length} to record → ${OUT} (${skipped} already in the pack)`, per);
