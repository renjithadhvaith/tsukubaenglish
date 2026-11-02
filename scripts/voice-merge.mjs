// 🎙️ Voice index repair (run by .github/workflows/voice-merge.yml; plain Node, no packages).
// Problem it fixes: a voice upload from the Colab notebook (ONLY_NEW_LINES) can bring an index.json that
// lists ONLY the new lines. Uploading it replaces the full list, so every older line falls back to the
// robotic tablet voice (Nov 2026: 4,000+ lines became 704).
// What it does:
//   1. Reads EVERY version of the voice index.json in the git history (public/voice/index.json, and the
//      wrong places it sometimes lands: public/index.json, public/voice/voice/index.json, index.json, voice/index.json).
//   2. Moves .mp3 voice packs that were uploaded to a wrong folder into public/voice/.
//   3. Merges all versions, oldest first, newest wins, keeping only lines whose .mp3 pack really exists.
//   4. Writes public/voice/index.json and removes the stray copies of index.json.
//   5. Tidy: 3D pictures (*.webp) uploaded to the repo's top level go to public/f3d/ (or are removed if
//      public/f3d/ already has the very same file).
// Safe to run any number of times: lines are only ever added, never lost.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
const VOICE = 'public/voice';
const TARGET = VOICE + '/index.json';
const STRAY = ['public/index.json', 'public/voice/voice/index.json', 'index.json', 'voice/index.json', 'public/voice-me/index.json'];
const ALL_PATHS = [TARGET, ...STRAY.filter(p => p !== 'public/voice-me/index.json')]; /* voice-me = the old "my voice": never merged in */
const PACK_DIRS = [VOICE, 'public', 'public/voice/voice', '.', 'voice'];
const isIndex = j => j && typeof j === 'object' && j.lines && typeof j.lines === 'object' && Array.isArray(j.packs);
const log = (...a) => console.log(...a);

/* 1. every version, oldest first (order = the commit order on this branch) */
const versions = [];
const rank = new Map(git('rev-list', '--reverse', 'HEAD').trim().split('\n').map((h, i) => [h, i]));
for (const p of ALL_PATHS) {
  let shas = [];
  try { shas = git('log', '--format=%H', '--', p).trim().split('\n').filter(Boolean); } catch { /* path never existed */ }
  for (const sha of shas) {
    try { const j = JSON.parse(git('show', sha + ':' + p)); if (isIndex(j)) versions.push({ t: rank.get(sha) ?? 0, sha: sha.slice(0, 7), p, j }); } catch { /* deleted in that commit / not JSON */ }
  }
}
for (const p of ALL_PATHS) { /* the working tree (an upload not yet committed: local runs) */
  if (!existsSync(p)) continue;
  try { const j = JSON.parse(readFileSync(p, 'utf8')); if (isIndex(j)) versions.push({ t: 1e9, sha: 'now', p, j }); } catch { /* ignore */ }
}
versions.sort((a, b) => a.t - b.t);
if (!versions.length) { log('No voice index.json found anywhere. Nothing to do.'); process.exit(0); }
log('Voice index versions found: ' + versions.length);
versions.forEach(v => log('  ' + v.sha + '  ' + v.p + '  ' + Object.keys(v.j.lines).length + ' lines, ' + v.j.packs.length + ' packs'));

/* 2. packs in a wrong folder → public/voice/ */
mkdirSync(VOICE, { recursive: true });
const wanted = new Set(versions.flatMap(v => v.j.packs));
let moved = 0;
for (const name of wanted) {
  if (existsSync(join(VOICE, name))) continue;
  for (const d of PACK_DIRS.slice(1)) {
    const from = join(d, name);
    if (existsSync(from) && statSync(from).isFile()) { git('mv', from, join(VOICE, name)); moved++; log('  moved ' + from + ' → ' + VOICE + '/'); break; }
  }
}
const have = name => existsSync(join(VOICE, name));

/* 3. merge: newest wins, only lines whose pack exists */
const merged = {}; let newest = versions[versions.length - 1].j;
for (const v of versions) {
  for (const [key, L] of Object.entries(v.j.lines)) {
    if (!Array.isArray(L) || L.length < 3) continue;
    const name = v.j.packs[L[0]];
    if (!name || !have(name)) continue;
    merged[key] = [name, ...L.slice(1)];
  }
}
const packs = []; const pi = new Map();
const lines = {};
for (const key of Object.keys(merged).sort()) {
  const [name, ...rest] = merged[key];
  if (!pi.has(name)) { pi.set(name, packs.length); packs.push(name); }
  lines[key] = [pi.get(name), ...rest];
}
const missing = [...wanted].filter(n => !have(n));
if (missing.length) log('⚠️ ' + missing.length + ' pack file(s) are not in the repo, so their lines stay on the tablet voice: ' + missing.slice(0, 10).join(', ') + (missing.length > 10 ? ' …' : ''));
const out = { v: 1, voice: newest.voice || 'kokoro-af_heart', ...(newest.name ? { name: newest.name } : {}), made: newest.made || '', packs, lines };
const text = JSON.stringify(out);
const before = existsSync(TARGET) ? readFileSync(TARGET, 'utf8') : '';
let oldCount = 0; try { oldCount = Object.keys(JSON.parse(before).lines).length; } catch { /* ignore */ }
if (Object.keys(lines).length < oldCount) { log('Merged list (' + Object.keys(lines).length + ') is smaller than the current one (' + oldCount + '). Not writing.'); }
else if (before !== text) { writeFileSync(TARGET, text); log('✅ ' + TARGET + ': ' + oldCount + ' → ' + Object.keys(lines).length + ' lines in ' + packs.length + ' packs'); }
else log('✅ ' + TARGET + ' already complete: ' + Object.keys(lines).length + ' lines');

/* 4. stray copies of the index */
for (const p of STRAY) {
  if (p === 'public/voice-me/index.json' || !existsSync(p)) continue;
  try { const j = JSON.parse(readFileSync(p, 'utf8')); if (isIndex(j)) { git('rm', '-q', p); log('  removed stray ' + p); } } catch { /* not a voice index: leave it */ }
}

/* 5. tidy: top-level 3D pictures → public/f3d/ */
let tidied = 0;
for (const f of readdirSync('.')) {
  if (!/^[0-9a-f]{4,6}(-[0-9a-f]{2,6})*\.webp$/.test(f)) continue;
  const dest = join('public/f3d', f);
  if (!existsSync(dest)) { mkdirSync(dirname(dest), { recursive: true }); git('mv', f, dest); tidied++; }
  else if (readFileSync(dest).equals(readFileSync(f))) { git('rm', '-q', f); tidied++; }
}
if (tidied) log('  tidied ' + tidied + ' top-level .webp picture(s) into public/f3d/');
if (moved) log('  moved ' + moved + ' voice pack(s) into public/voice/');
