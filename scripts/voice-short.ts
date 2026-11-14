// 🗣️ Short-word fix list: every unit word (ES + JHS), every letter, and every short line in public/voice/index.json
// (when that file is here). Kokoro says lines of 1–3 words badly ("a green", "Zai"); the notebook now says them in a
// carrier sentence (SHORT_LINE_FIX), and these lines are remade with it.
// Run:  bun scripts/voice-short.ts            → voice-lines-short.tsv
// Same list as 🎤 Read Along → 🎙️ Voice → ⬇️ Short-word fix list (that one also sees the live site's voice list).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { shortFixTsv } from '../src/arcade/lib/shortfix';

const OUT = process.argv[2] || 'voice-lines-short.tsv';
let keys: string[] = [];
for (const p of ['public/voice/index.json', 'public/index.json']) {
  if (!existsSync(p)) continue;
  try { const j = JSON.parse(readFileSync(p, 'utf8')); if (j && j.lines) keys = keys.concat(Object.keys(j.lines)); } catch { /* not a voice list */ }
}
const { tsv, count } = shortFixTsv(Array.from(new Set(keys)));
writeFileSync(OUT, tsv, 'utf8');
console.log(`✅ ${OUT}: ${count} short lines`);
