"""🎬 Movie Director voices as one small file per line (16 Dec 2026).
The Hub's packs hold ~1 MB each and the film's 900+ lines are spread over ~150 of them, so the page used to fetch
30+ MB before the doors opened. This cuts each line (with its trim) out of its pack into public/moviedir/voice/<id>.mp3
(mono, 48 kb/s, ~10–20 KB) and writes public/moviedir/voice/index.json {key: [file, source]}. Re-run after new lines:
  node scripts/voice-moviedir.mjs  (makes any missing)  →  merge  →  python3 scripts/moviedir-voice-split.py
Only lines whose source changed are cut again."""
import json, hashlib, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(ROOT, 'public/voice'); OUT = os.path.join(ROOT, 'public/moviedir/voice')
idx = json.load(open(os.path.join(V, 'index.json'))); trims = {}
try: trims = json.load(open(os.path.join(V, 'trims.json'))).get('trims', {})
except Exception: pass
keys = json.loads(subprocess.check_output(['node', '-e', """
const fs = require('fs'), vm = require('vm'); const ctx = {}; vm.runInNewContext(fs.readFileSync(process.argv[1], 'utf8').replace('(this)', '(globalThis)'), ctx); const M = ctx.MD; const vkey = t => { t = String(t || '').trim(); if (/^[A-Za-z][.!]?$/.test(t)) return 'letter:' + t[0].toUpperCase(); return t.replace(/[‘’ʼ`]/g, "'").replace(/[“”"]/g, '').toLowerCase().replace(/[^a-z0-9'?]+/g, ' ').replace(/\\s+\\?/g, '?').replace(/\\s+/g, ' ').trim(); };
const L = [...M.allLines(), ...[...fs.readFileSync(process.argv[2], 'utf8').matchAll(/speak\\('([^']+)'\\)/g)].map(m => m[1])]; // + the page's own fixed lines
console.log(JSON.stringify([...new Set(L.map(vkey))]));
""", os.path.join(ROOT, 'public/moviedir/lines.js'), os.path.join(ROOT, 'public/moviedir/index.html')]))
os.makedirs(OUT, exist_ok=True)
old = {}
try: old = json.load(open(os.path.join(OUT, 'index.json')))
except Exception: pass
new, jobs, missing = {}, [], []
for k in keys:
    L = idx['lines'].get(k)
    if not L: missing.append(k); continue
    tr = trims.get(k); cut = tr[2] if tr and tr[0] == L[0] and tr[1] == L[1] else 0
    start = (L[1] + cut) / 1000 if cut else max(0, (L[1] - 80) / 1000); dur = (L[2] - cut + 200) / 1000 if cut else (L[2] + 200) / 1000
    src = f"{idx['packs'][L[0]]}@{start:.3f}+{dur:.3f}"; f = hashlib.sha1(k.encode()).hexdigest()[:10] + '.mp3'
    new[k] = [f, src]
    if old.get(k) != [f, src] or not os.path.exists(os.path.join(OUT, f)): jobs.append((os.path.join(V, idx['packs'][L[0]]), start, dur, os.path.join(OUT, f)))
def cut1(j):
    p, s, d, o = j
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{s:.3f}', '-t', f'{d:.3f}', '-i', p, '-ac', '1', '-ar', '24000', '-b:a', '48k', o], check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(cut1, jobs))
keep = {v[0] for v in new.values()}
for f in os.listdir(OUT):
    if f.endswith('.mp3') and f not in keep: os.remove(os.path.join(OUT, f))
json.dump(new, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
tot = sum(os.path.getsize(os.path.join(OUT, v[0])) for v in new.values())
print(f'{len(new)} lines, {len(jobs)} cut now, {len(missing)} missing, {tot/1e6:.1f} MB in all, {tot/max(1,len(new))/1e3:.0f} KB each')
if missing: print('missing (make them first):', missing[:5])
