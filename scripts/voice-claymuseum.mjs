// Lists every line 🖼️ Night at the Clay Museum can say, from the game's own code, and writes
// scripts/colab/voice-batches/claymuseum.tsv (key ⇥ pack ⇥ text ⇥ speech). Run: node scripts/voice-claymuseum.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync('public/claymuseum/index.html', 'utf8');
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return html.slice(i, j); };
const code = cut('const PAINTINGS = [', '\nconst store =') + cut('const vkey', '\n') + '\n;globalThis.out = { lines: ALL_LINES(), vkey };';
const ctx = {}; vm.createContext(ctx); vm.runInContext(code, ctx);
const { lines, vkey } = ctx.out; const seen = new Map(); lines.forEach(t => { const k = vkey(t); if (!seen.has(k)) seen.set(k, t); });
writeFileSync('scripts/colab/voice-batches/claymuseum.tsv', ['key\tpack\ttext\tspeech', ...[...seen].map(([k, t]) => `${k}\tclaymuseum\t${t}\t${t}`)].join('\n') + '\n');
console.log(seen.size, 'lines');
