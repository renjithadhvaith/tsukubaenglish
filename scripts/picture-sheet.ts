/* 🧾 Contact sheet: one batch of words in all three picture styles, side by side, for the quality check that every
   new batch must pass BEFORE it is linked (docs/PICTURE-STYLE-GUIDE.md, step 4).
   Run:  bun scripts/picture-sheet.ts Feelings              (a word group, as in data/units.ts "# Feelings")
         bun scripts/picture-sheet.ts happy sad angry        (words)
   Writes audit/sheets/<name>.html: open it in a browser. Check that each row looks like ONE set: same character,
   same size in the frame, same light, same line weight. Fix the batch, run again, then link it. */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');
const pics = await import('../src/arcade/data/pictures.ts');
const args = process.argv.slice(2);
if (!args.length) { console.log('usage: bun scripts/picture-sheet.ts <word group> | <word> <word> …'); process.exit(1); }
const rows = pics.pictureCoverage();
const groupRows = rows.filter((r: any) => r.set.toLowerCase() === args.join(' ').toLowerCase());
const picked = groupRows.length ? groupRows : rows.filter((r: any) => args.some(a => r.w.toLowerCase() === a.toLowerCase()));
const seen = new Set<string>(); const list = picked.filter((r: any) => !seen.has(r.w.toLowerCase()) && seen.add(r.w.toLowerCase()));
/* public files are inlined, so the sheet works when opened straight from the disk */
const inline = (u: string) => {
  if (!u.startsWith('/')) return u; const f = join(ROOT, 'public', u); if (!existsSync(f)) return '';
  return u.endsWith('.svg') ? 'data:image/svg+xml,' + encodeURIComponent(readFileSync(f, 'utf8')) : 'data:image/webp;base64,' + readFileSync(f).toString('base64');
};
const cell = (s: any, p: string) => s.k === 'plain' ? `<div class="pic txt">${p}</div>`
  : `<div class="pic${s.k === 'ph' ? ' ph' : ''}${s.k === 'bg' && s.urls.length > 1 ? ' two' : ''}">${(s.k === 'bg' ? s.urls : [s.url]).map((u: string) => `<img src="${inline(u)}">`).join('')}</div>`;
const name = (groupRows.length ? args.join('-') : args.slice(0, 3).join('-')).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
const html = `<!doctype html><meta charset="utf-8"><title>Contact sheet · ${args.join(' ')}</title>
<style>body{font-family:system-ui,sans-serif;margin:24px;background:#F4F7FF;color:#1d1b2e}h1{font-size:20px}
.row{display:grid;grid-template-columns:110px repeat(${list.length},1fr);gap:8px;align-items:center;margin:8px 0}
.row b{font-size:13px}.pic{background:#fff;border-radius:14px;height:110px;display:flex;align-items:center;justify-content:center;gap:4px;box-shadow:0 6px 14px -10px #2a3a80}
.pic img{max-width:92%;max-height:92%}.pic.two img{max-width:46%}.pic.txt{font-size:42px}.ph{outline:3px dashed #E8454B}.w{font-size:12px;text-align:center;font-weight:700}</style>
<h1>Contact sheet · ${args.join(' ')} · ${list.length} words</h1>
<div class="row"><b></b>${list.map((r: any) => `<div class="w">${r.w}</div>`).join('')}</div>
${(['emoji', 'draw', 'd3'] as const).map(f => `<div class="row"><b>${f === 'emoji' ? '😀 Emoji' : f === 'draw' ? '✏️ Drawings' : '🧊 3D'}</b>${list.map((r: any) => cell(r[f], r.p)).join('')}</div>`).join('\n')}
<p>Red dashed = a stand-in: that picture is still missing.</p>`;
mkdirSync(join(ROOT, 'audit/sheets'), { recursive: true });
writeFileSync(join(ROOT, 'audit/sheets', name + '.html'), html);
console.log(`audit/sheets/${name}.html · ${list.length} words`);
