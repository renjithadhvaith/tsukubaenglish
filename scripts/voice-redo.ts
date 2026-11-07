// 🗣️ Lines to REMAKE with the new pronunciation rules (src/arcade/lib/pronounce.ts).
// Run:  bun scripts/voice-redo.ts            → writes voice-lines-redo.tsv (not committed; see .gitignore)
//       bun scripts/voice-redo.ts out.tsv    → another file name
// Reads only. It finds every line the American voice already has (public/voice/index.json) whose Kokoro text would
// now be different, and writes them as  key ⇥ pack ⇥ visible ⇥ speech  for notebook step 6 (tick REDO_UPLOADED).
// The key stays vkey(visible), so the remade clip replaces the old one for the same line; nothing else changes.
// Where the visible text comes from: every comic's comicLines() (exact), plus every quoted string in src/arcade.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { toSpeech, voiceRow } from '../src/arcade/lib/pronounce';
import { vkey } from '../src/arcade/lib/voicepack';
import { COMICS, comicLines } from '../src/arcade/data/comics';

const OUT = process.argv[2] || 'voice-lines-redo.tsv';
const PACK = 'redo';
const index = JSON.parse(readFileSync('public/voice/index.json', 'utf8')) as { lines: Record<string, unknown> };
const have = new Set(Object.keys(index.lines));

/* visible texts, exact ones first */
const texts: string[] = [];
COMICS.forEach(c => texts.push(...comicLines(c)));
const files = (d: string): string[] => readdirSync(d).flatMap(f => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) && !/\.test\./.test(f) ? [p] : [];
});
/* two separate passes, so a long `…` table can never swallow the '…' strings near it */
const LITS = [/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g, /`((?:[^`\\$]|\\.)*)`/g];
const unescape = (s: string) => s.replace(/\\u([0-9a-fA-F]{4})/g, (_m, h: string) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1');
for (const f of files('src/arcade')) {
  const src = readFileSync(f, 'utf8');
  for (const LIT of LITS) for (let m = LIT.exec(src); m; m = LIT.exec(src)) {
    const s = unescape(m[1] ?? m[2] ?? '').trim();
    if (/[|;\n]/.test(s)) texts.push(...s.split(/[|;\n]/).map(x => x.trim()).filter(x => x.length <= 220 && /[A-Za-z]/.test(x))); /* quiz rows: q|ja|answer|wrong;wrong */
    if (s.length < 2 || s.length > 220 || !/[A-Za-z]/.test(s)) continue;
    texts.push(s, s.replace(/\s+—\s+Lina$/, ''));
  }
}

const redo = new Map<string, string>(); /* key → visible */
for (const t of texts) {
  if (toSpeech(t) === t.trim()) continue;
  const k = vkey(t);
  if (have.has(k) && !redo.has(k)) redo.set(k, t);
}
const rows = Array.from(redo.values()).sort((a, b) => vkey(a).localeCompare(vkey(b))).map(t => voiceRow(t, PACK));
writeFileSync(OUT, ['key\tpack\ttext\tspeech', ...rows].join('\n') + '\n', 'utf8');
console.log(`✅ ${OUT}: ${rows.length} line(s) to remake`);
rows.forEach(r => { const p = r.split('\t'); console.log(`  ${p[2]}\n     → ${p[3]}`); });

/* lines in the pack that look affected but whose visible text was not found (made from parts at run time) */
const SUSPECT = /\b(mt|mmm+|sss+|lll+|zzz+|cuh|tuh|hmm+|brr+|shh+)\b/;
const left = Object.keys(index.lines).filter(k => SUSPECT.test(k) && !redo.has(k));
if (left.length) {
  console.log(`\n⚠️ ${left.length} key(s) in the pack look affected but their text was not found in the code (built at run time).`);
  console.log('   They keep their old audio. Add them by hand (key ⇥ redo ⇥ visible text ⇥ speech) if they matter:');
  left.forEach(k => console.log('  ' + k));
}
