// Lists every line 🍔 Clay Kitchen can say (orders of every food pair, hints, prices), from the game's own code,
// and writes scripts/colab/voice-batches/clayk.tsv (key ⇥ pack ⇥ text ⇥ speech). Run: node scripts/voice-clayk.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync('public/clayk/index.html', 'utf8');
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return html.slice(i, j); };
const code = cut('const FOODS = [', '/* ---------- read #s=') + cut('const NUM_WORD', 'function orderTotal') + cut('const vkey', '\n') +
  '\n;globalThis.out = { FOODS, FOOD_BY_ID, phraseForItem, orderSentence, checkTray, vkey };';
const ctx = { location: { hash: '' } }; vm.createContext(ctx); vm.runInContext(code, ctx);
const { FOODS, phraseForItem, orderSentence, checkTray, vkey } = ctx.out;
const lines = new Map(); const add = t => { const k = vkey(t); if (k && !lines.has(k)) lines.set(k, t); };
['Thank you!', 'How much is it?', 'Try again!'].forEach(add);
for (let y = 100; y <= 1500; y += 50) add(`It's ${y} yen.`);
const orders = [];
for (const a of FOODS) {
  add(a.label);
  for (let q = 1; q <= 3; q++) orders.push([{ id: a.id, qty: q }]);
  for (const b of FOODS) if (b.id !== a.id) { orders.push([{ id: a.id, qty: 1 }, { id: b.id, qty: 1 }]); orders.push([{ id: a.id, qty: 1 }, { id: b.id, qty: 2 }]); }
}
for (const o of orders) for (let s = 0; s < 3; s++) add(orderSentence(o, s));
/* every hint checkTray can give: missing, too few, too many, not ordered */
for (const f of FOODS) for (let w = 0; w <= 3; w++) for (let g = 0; g <= 6; g++) {
  const r = checkTray(w ? [{ id: f.id, qty: w }] : [], Array(g).fill(f.id)); if (!r.ok) add(r.hint);
}
const rows = ['key\tpack\ttext\tspeech', ...[...lines].map(([k, t]) => `${k}\tclayk\t${t}\t${t.replace(/…/g, '...')}`)];
writeFileSync('scripts/colab/voice-batches/clayk.tsv', rows.join('\n') + '\n');
console.log(lines.size, 'lines');
