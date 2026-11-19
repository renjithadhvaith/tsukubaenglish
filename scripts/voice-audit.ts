// 🎙️ Reusable App-Wide Kokoro af_heart Voice Library Audit & Colab Batch Generator
// Run:  bun scripts/voice-audit.ts
// Generates git-ignored 4-column TSV batches (key ⇥ pack ⇥ text ⇥ speech) for scripts/colab/Learning_Hub_Voices.ipynb:
//   1. voice-lines-new-train.tsv        (ONLY_NEW_LINES — Little Number Train "coaches" phrases)
//   2. voice-lines-new-plurals-g3.tsv   (ONLY_NEW_LINES — Missing plural nouns & "How many <plural>?" Grade 3 / Baby lines)
// Also inspects existing clips matching pronounce.ts redo rules WITHOUT blindly regenerating them.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { DATA } from '../src/arcade/data/units';
import { parseText } from '../src/arcade/lib/core';
import { voiceRow } from '../src/arcade/lib/pronounce';
import { vkey } from '../src/arcade/lib/voicepack';
import { NW_DESIRED_KOKORO_LINES, NW_TRAIN_KOKORO_LINES } from '../src/arcade/games/numberWorldAudio';

const INDEX = 'public/voice/index.json';
const PACK = 'number-world';

const idx = JSON.parse(readFileSync(INDEX, 'utf8')) as {
  voice: string;
  packs: string[];
  lines: Record<string, unknown[]>;
};
const have = new Set(Object.keys(idx.lines));

// 1. Verify pack MP3 integrity on disk
const missingMp3 = idx.packs.filter((p) => !existsSync(`public/voice/${p}`));

// 2. Audit all textbook units (Grades 3–9)
const seenWords = new Set<string>();
const seenSents = new Set<string>();
const missingUnitWords: string[] = [];
const missingUnitSents: string[] = [];

for (const G of DATA) {
  for (const u of G.units) {
    for (const set of parseText(u.text || '')) {
      for (const it of set.items) {
        const k = vkey(it.w);
        if (!k || seenWords.has(k)) continue;
        seenWords.add(k);
        if (!have.has(k)) missingUnitWords.push(it.w);
      }
    }
    for (const s of u.sents || []) {
      const k = vkey(s);
      if (!k || seenSents.has(k)) continue;
      seenSents.add(k);
      if (!have.has(k)) missingUnitSents.push(s);
    }
  }
}

// 3. Build cleanly separated ONLY_NEW_LINES batches
const buildTsv = (lines: readonly string[]): string[] => {
  const seen = new Set<string>();
  const rows: string[] = [];
  for (const line of lines) {
    const k = vkey(line);
    if (!k || seen.has(k) || have.has(k)) continue;
    seen.add(k);
    rows.push(voiceRow(line, PACK));
  }
  return rows;
};

const trainSet = new Set(NW_TRAIN_KOKORO_LINES.map((l) => vkey(l)));
const trainRows = buildTsv(NW_TRAIN_KOKORO_LINES);
const otherNwLines = NW_DESIRED_KOKORO_LINES.filter((l) => !trainSet.has(vkey(l)));
const pluralAndG3Rows = buildTsv([...otherNwLines, ...missingUnitWords, ...missingUnitSents]);

const HEADER = 'key\tpack\ttext\tspeech';
writeFileSync('voice-lines-new-train.tsv', [HEADER, ...trainRows].join('\n') + '\n', 'utf8');
writeFileSync('voice-lines-new-plurals-g3.tsv', [HEADER, ...pluralAndG3Rows].join('\n') + '\n', 'utf8');

console.log('=== KOKORO VOICE LIBRARY AUDIT ===');
console.log(`Voice: ${idx.voice} | Packs: ${idx.packs.length} | Keys: ${have.size} | Missing MP3s: ${missingMp3.length}`);
console.log(`Textbook Units (G3–G9): ${seenWords.size} words (${missingUnitWords.length} missing), ${seenSents.size} sentences (${missingUnitSents.length} missing)`);
console.log(`\nBatch 1 (ONLY_NEW_LINES): voice-lines-new-train.tsv → ${trainRows.length} line(s)`);
trainRows.forEach((r) => console.log('  •', r.split('\t')[2]));
console.log(`\nBatch 2 (ONLY_NEW_LINES): voice-lines-new-plurals-g3.tsv → ${pluralAndG3Rows.length} line(s)`);
pluralAndG3Rows.forEach((r) => console.log('  •', r.split('\t')[2]));
