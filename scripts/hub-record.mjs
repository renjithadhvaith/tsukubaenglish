// 📒 Refreshes the change log at the bottom of docs/HUB-RECORD.md from the git history (every commit, by date).
// Run: node scripts/hub-record.mjs   (needs the full history: `git fetch --unshallow` or a full clone)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'docs/HUB-RECORD.md';
const START = /<!-- LOG:START[^>]*-->/;
const END = '<!-- LOG:END -->';

if (execFileSync('git', ['rev-parse', '--is-shallow-repository']).toString().trim() === 'true') {
  console.warn('⚠️ shallow clone: only part of the history is listed. Run `git fetch --unshallow` first.');
}
const raw = execFileSync('git', ['log', '--date=short', '--format=%ad%x09%h%x09%s', 'HEAD'], { maxBuffer: 64 << 20 }).toString();
const byDay = new Map();
for (const line of raw.split('\n')) {
  if (!line.trim()) continue;
  const [day, hash, ...rest] = line.split('\t');
  const subject = rest.join('\t').replace(/\|/g, '\\|').trim();
  if (!byDay.has(day)) byDay.set(day, []);
  byDay.get(day).push(`- \`${hash}\` ${subject}`);
}
let total = 0;
const parts = [];
for (const [day, items] of byDay) {
  total += items.length;
  parts.push(`### ${day} (${items.length})\n${items.join('\n')}`);
}
const log = `\n_${total} changes from ${[...byDay.keys()].at(-1)} to ${[...byDay.keys()][0]}. Each line = commit id + its title; ` +
  `\`git show <id>\` shows the full note and the files._\n\n${parts.join('\n\n')}\n`;

const doc = readFileSync(FILE, 'utf8');
const m = doc.match(START);
const e = doc.indexOf(END);
if (!m || e < 0) throw new Error('LOG markers not found in ' + FILE);
const out = doc.slice(0, m.index + m[0].length) + '\n' + log + doc.slice(e);
writeFileSync(FILE, out);
console.log(`📒 ${FILE}: ${total} changes on ${byDay.size} days`);
