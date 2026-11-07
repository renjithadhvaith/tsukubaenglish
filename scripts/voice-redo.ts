// 🗣️ Lines to REMAKE with the new pronunciation rules (src/arcade/lib/pronounce.ts).
// Run:  bun scripts/voice-redo.ts            → writes voice-lines-redo.tsv (not committed; see .gitignore)
//       bun scripts/voice-redo.ts out.tsv    → another file name
// Reads only. It finds every line the American voice already has (public/voice/index.json) that Kokoro would now read
// with different sounds (needsRedo: phoneme markup, Mt. → Mount; a change of capitals only is skipped), and writes them
// as  key ⇥ pack ⇥ visible ⇥ speech  for notebook step 6 (tick REDO_UPLOADED).
// The key stays vkey(visible), so the remade clip replaces the old one for the same line; nothing else changes.
// Where the visible text comes from: every comic's comicLines() (exact), plus every quoted string in src/arcade.
// The text is shaped like the one the old clip was made from: when the pack's word timings count one word less and the
// code text ends in " …" (quiz prompts: '“…?” (No) You answer …'), the " …" is dropped, as it was for the first run.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { needsRedo, voiceRow } from '../src/arcade/lib/pronounce';
import { vkey } from '../src/arcade/lib/voicepack';
import { COMICS, comicLines } from '../src/arcade/data/comics';

const OUT = process.argv[2] || 'voice-lines-redo.tsv';
const PACK = 'redo';
const index = JSON.parse(readFileSync('public/voice/index.json', 'utf8')) as { lines: Record<string, unknown[]> };
const have = new Set(Object.keys(index.lines));
const nWords = (t: string) => t.trim().split(/\s+/).length;
/** how many words the old clip has timings for (null = no timings stored) */
const storedWords = (k: string): number | null => { const w = index.lines[k]?.[3]; return Array.isArray(w) ? w.length / 3 : null; };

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
const odd: string[] = [];
for (const t0 of texts) {
  if (!needsRedo(t0)) continue;
  const k = vkey(t0);
  if (!have.has(k) || redo.has(k)) continue;
  let t = t0.trim(); const n = storedWords(k);
  if (n != null && nWords(t) !== n) {
    const cut = t.replace(/\s+(…|\.\.\.)$/, '');
    if (nWords(cut) === n) t = cut; else odd.push(`${t}  (old clip: ${n} word timings)`);
  }
  redo.set(k, t);
}
const rows = Array.from(redo.values()).sort((a, b) => vkey(a).localeCompare(vkey(b))).map(t => voiceRow(t, PACK));
writeFileSync(OUT, ['key\tpack\ttext\tspeech', ...rows].join('\n') + '\n', 'utf8');
console.log(`✅ ${OUT}: ${rows.length} line(s) to remake`);
rows.forEach(r => { const p = r.split('\t'); console.log(`  ${p[2]}\n     → ${p[3]}`); });
if (odd.length) {
  console.log(`\n⚠️ ${odd.length} line(s) have a different word count from their old clip; the app will estimate their word highlighting:`);
  odd.forEach(o => console.log('  ' + o));
}

/* keys in the pack that look affected but whose text is no longer anywhere in the code (old comic or game text) */
const SUSPECT = /\b(mt|mmm+|sss+|lll+|zzz+|cuh|tuh|hmm+|brr+|shh+)\b/;
const left = Object.keys(index.lines).filter(k => SUSPECT.test(k) && !redo.has(k));
if (left.length) {
  console.log(`\nℹ️ ${left.length} key(s) in the pack match the rules but no current text in the app uses them (left over from`);
  console.log('   older versions). Nothing plays them, so they are left as they are:');
  left.forEach(k => console.log('  ' + k));
}
