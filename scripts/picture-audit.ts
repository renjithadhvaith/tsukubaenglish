/* 🖼️ Picture audit: checks the real picture files against the registries and writes audit/PICTURE-AUDIT.md.
   Run:  bun scripts/picture-audit.ts
   It reads public/f3d (Fluent 3D), public/vocab (our clay), the drawings, and resolves every unit word in all three
   picture styles with the app's own resolver (src/arcade/data/pictures.ts). Re-run after every new batch. */
import { readdirSync, readFileSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');
const PUB = join(ROOT, 'public');
const pics = await import('../src/arcade/data/pictures.ts');
const { VOCAB_ART } = await import('../src/arcade/data/vocabEmoji.ts');
const { DRAWING_COUNT } = await import('../src/arcade/data/drawings.ts');
const { JHS_NEW_COUNT } = await import('../src/arcade/data/drawings-jhs.ts');
const { FEELINGS } = await import('../src/arcade/data/drawings-feelings.ts');

/* ---- 1. Fluent 3D files vs data/fluent3d.ts ---- */
const reg = readFileSync(join(ROOT, 'src/arcade/data/fluent3d.ts'), 'utf8');
const grab = (n: string) => (reg.match(new RegExp(n + ' = new Set<string>\\(\\[(.*?)\\]\\)', 's'))?.[1] || '').split(',').map(x => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
const HAVE = grab('HAVE'), ANIM = grab('ANIM');
const flags = (reg.match(/FLAGS = new Set<string>\(\[(.*?)\]\)/s)?.[1].match(/'(\w\w)'/g) || []).map(x => x.slice(1, 3));
const webp = (dir: string) => existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5)) : [];
const files = new Set(webp(join(PUB, 'f3d'))), afiles = new Set(webp(join(PUB, 'f3d/a')));
const isWebp = (p: string) => { const b = readFileSync(p).subarray(0, 12); return b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP'; };
const badWebp = [...files].filter(f => !isWebp(join(PUB, 'f3d', f + '.webp'))).concat([...afiles].filter(f => !isWebp(join(PUB, 'f3d/a', f + '.webp'))).map(f => 'a/' + f));
const missing = HAVE.filter(h => !files.has(h)), extra = [...files].filter(f => !HAVE.includes(f));
const amiss = ANIM.filter(h => !afiles.has(h)), fmiss = flags.filter(f => !existsSync(join(PUB, 'f3d', f + '.svg')));
let f3dBytes = 0; for (const f of readdirSync(join(PUB, 'f3d'), { recursive: true }) as string[]) { try { const s = statSync(join(PUB, 'f3d', f)); if (s.isFile()) f3dBytes += s.size; } catch { /* ignore */ } }

/* ---- 2. clay files vs data/vocabEmoji.ts ---- */
const clayFiles = readdirSync(join(PUB, 'vocab')).filter(f => f.endsWith('.svg'));
const used = new Set(Object.values(VOCAB_ART).map((a: any) => a.file + '.svg'));
const clayMissing = [...used].filter(f => !clayFiles.includes(f)), clayUnused = clayFiles.filter(f => !used.has(f));

/* ---- 3. every unit word, all three styles ---- */
const rows = pics.pictureCoverage(); const sum = pics.coverageSummary(rows);
const fam = (s: any) => (s.k === 'plain' ? 'plain' : s.fam);
const wrongDraw = rows.filter((r: any) => !['plain', 'draw'].includes(fam(r.draw)));
const wrong3d = rows.filter((r: any) => !['plain', '3d'].includes(fam(r.d3)));
const wrongEmoji = rows.filter((r: any) => r.emoji.k !== 'plain');
const src = (sel: (r: any) => any) => { const m: Record<string, number> = {}; rows.forEach((r: any) => { const s = sel(r); const k = s.k === 'plain' ? 'text only' : s.k === 'ph' ? 'stand-in' : s.k === 'clay' ? 'our clay' : s.k === 'above' ? (s.src === 'card' ? 'clay card above text' : s.src + ' above text') : s.src; m[k] = (m[k] || 0) + 1; }); return m; };
/* 3D batches that mix our clay with Fluent 3D (both 3D, but two artists): the queue for the clay set */
const groups: Record<string, { clay: string[]; fluent: string[] }> = {};
for (const r of rows as any[]) {
  const k = 'Grade ' + r.grade + ' · ' + r.set; const g = (groups[k] ||= { clay: [], fluent: [] });
  if (r.d3.k === 'clay' || (r.d3.k === 'above' && r.d3.src === 'card')) g.clay.push(r.w); else if (r.d3.k === 'bg' || r.d3.k === 'above') g.fluent.push(r.w);
}
const mixed = Object.entries(groups).filter(([, g]) => g.clay.length && g.fluent.length).sort((a, b) => b[1].clay.length - a[1].clay.length);

const tbl = (m: Record<string, number>) => Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`).join('\n');
const list = (a: string[], n = 40) => (a.length ? a.slice(0, n).join(', ') + (a.length > n ? ` … (+${a.length - n})` : '') : 'none');
const md = `# 🖼️ Picture audit (written by \`bun scripts/picture-audit.ts\`, ${new Date().toISOString().slice(0, 10)})

Checked against the files in this repository (\`public/f3d\`, \`public/vocab\`) and the registries in \`src/arcade/data\`.
Every unit word is resolved with the app's own resolver (\`data/pictures.ts\`), so this is what students see.

## 1. 🧊 Microsoft Fluent 3D (\`public/f3d\`, \`data/fluent3d.ts\`)
| | Registry | Files | Missing | Extra |
|---|---|---|---|---|
| Still pictures (\`f3d/*.webp\`) | ${HAVE.length} | ${files.size} | ${missing.length} | ${extra.length} |
| Moving pictures (\`f3d/a/*.webp\`) | ${ANIM.length} | ${afiles.size} | ${amiss.length} | ${[...afiles].filter(f => !ANIM.includes(f)).length} |
| Flat flags (\`f3d/<iso>.svg\`) | ${flags.length} | ${flags.length - fmiss.length} | ${fmiss.length} | – |

Total size ${(f3dBytes / 1048576).toFixed(1)} MB. Files that are not real WebP: ${list(badWebp)}.
Registry entries with no file: ${list(missing)}${missing.every(m => m.includes('_')) && missing.length ? ' (duplicate flag codes written with "_"; the app never asks for them, and the "-" versions exist)' : ''}.

## 2. 🧸 Our clay pictures (\`public/vocab\`, \`data/vocabEmoji.ts\`, made by \`scripts/vocab-art.py\`)
${clayFiles.length} SVG files, ${used.size} linked to words. Linked but missing: ${list(clayMissing)}.
On disk but not linked (kept, not shown): ${list(clayUnused)}.

## 3. ✏️ Drawings (\`data/drawings*.ts\`)
${DRAWING_COUNT} emoji drawings + ${JHS_NEW_COUNT} JHS drawings + ${FEELINGS.length} feelings-set drawings (word-level).

## 4. Every unit word in every picture style (${rows.length} word + picture rows)
Wrong family shown: 😀 emoji mode ${wrongEmoji.length} · ✏️ drawings mode ${wrongDraw.length} · 🧊 3D mode ${wrong3d.length}.
Stand-ins (picture still missing): ✏️ ${sum.draw.standIns} · 🧊 ${sum.d3.standIns}.

**✏️ Drawings mode**
| Shown | Rows |
|---|---|
${tbl(src(r => r.draw))}

**🧊 3D mode**
| Shown | Rows |
|---|---|
${tbl(src(r => r.d3))}

"Text only" = the picture is text (a JHS meaning, "MON", "12") and that style has no picture for it yet: the text is
shown alone, exactly as in 😀 mode. It is never filled with another style's picture.

## 5. 🧊 3D queue: word groups that mix our clay with Fluent 3D
Both are 3D, but they are two artists. To make a group look like one set, draw the rest of the group in clay
(scripts/vocab-art.py, one batch per group, contact sheet first) and link it in data/vocabEmoji.ts.
${mixed.length} of ${Object.keys(groups).length} groups mix them:

| Group | Our clay | Fluent 3D |
|---|---|---|
${mixed.map(([k, g]) => `| ${k} | ${g.clay.length}: ${list(g.clay, 6)} | ${g.fluent.length}: ${list(g.fluent, 6)} |`).join('\n')}
`;
writeFileSync(join(ROOT, 'audit/PICTURE-AUDIT.md'), md);
console.log(`wrote audit/PICTURE-AUDIT.md · f3d ${files.size}/${HAVE.length}, anim ${afiles.size}/${ANIM.length}, clay ${used.size} linked, wrong family ${wrongEmoji.length + wrongDraw.length + wrong3d.length}, stand-ins ${sum.draw.standIns + sum.d3.standIns}`);
