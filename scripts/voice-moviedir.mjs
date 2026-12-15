// 🎬 Memory Movie Director: write the Kokoro line list for every line public/moviedir/lines.js can say that the Hub doesn't have yet.
// Run: node scripts/voice-moviedir.mjs  → scripts/colab/voice-batches/moviedir.tsv
import fs from 'fs'; import vm from 'vm';
const ctx = {}; vm.runInNewContext(fs.readFileSync('public/moviedir/lines.js', 'utf8').replace('(this)', '(globalThis)'), ctx);
const M = ctx.MD;
const vkey = t => { t = String(t || '').trim(); return t.replace(/[‘’ʼ`]/g, "'").replace(/[“”"]/g, '').toLowerCase().replace(/[^a-z0-9'?]+/g, ' ').replace(/\s+\?/g, '?').replace(/\s+/g, ' ').trim(); };
const I = JSON.parse(fs.readFileSync('public/voice/index.json', 'utf8'));
const rows = ['key\tpack\ttext\tspeech']; let have = 0;
// REDO='curry' node scripts/voice-moviedir.mjs → also remakes the lines that match (15 Dec 2026: “curry and rice” said as one dish, with a pause after it)
const REDO = process.env.REDO ? new RegExp(process.env.REDO, 'i') : null;
const say = t => t.replace('Mt. ', 'Mount ').replace('…', '...'); // “curry and rice” is said as written: the commas keep the dish together (a hyphen made Kokoro rush it)
for (const t of M.allLines()) { const k = vkey(t); if (I.lines[k] && !(REDO && REDO.test(t))) { have++; continue; } rows.push([k, 'moviedir', t, say(t)].join('\t')); }
fs.writeFileSync('scripts/colab/voice-batches/moviedir.tsv', rows.join('\n') + '\n');
console.log(M.allLines().length, 'lines,', have, 'already in the Hub,', rows.length - 1, 'to make');
