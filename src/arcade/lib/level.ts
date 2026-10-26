/* 💡 Level hints for quiz questions: words the grade has probably not met yet, and sentences that are long
   for the grade. Hints only (the teacher decides); built from data/levelWords.ts. */
import { BASE_WORDS, GRADE_WORDS } from '../data/levelWords';

const CHAIN = ['g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9'];
/** most words in a question that still feels simple or medium for that grade */
export const LEVEL_MAX: Record<string, number> = { g3: 8, g4: 9, g5: 11, g6: 12, g7: 13, g8: 15, g9: 17 };
const IRR: Record<string, string> = {
  went: 'go', gone: 'go', ate: 'eat', eaten: 'eat', saw: 'see', seen: 'see', had: 'have', made: 'make', took: 'take', taken: 'take',
  came: 'come', got: 'get', gave: 'give', given: 'give', did: 'do', done: 'do', said: 'say', told: 'tell', knew: 'know', known: 'know',
  thought: 'think', bought: 'buy', brought: 'bring', caught: 'catch', taught: 'teach', found: 'find', felt: 'feel', left: 'leave',
  met: 'meet', ran: 'run', sang: 'sing', sung: 'sing', swam: 'swim', wrote: 'write', written: 'write', read: 'read', spoke: 'speak',
  spoken: 'speak', sat: 'sit', stood: 'stand', slept: 'sleep', drank: 'drink', drew: 'draw', drawn: 'draw', flew: 'fly', grew: 'grow',
  grown: 'grow', began: 'begin', begun: 'begin', became: 'become', broke: 'break', broken: 'break', chose: 'choose', forgot: 'forget',
  heard: 'hear', held: 'hold', kept: 'keep', lost: 'lose', paid: 'pay', put: 'put', rode: 'ride', sold: 'sell', sent: 'send', spent: 'spend',
  threw: 'throw', understood: 'understand', won: 'win', wore: 'wear', woke: 'wake', fell: 'fall', fed: 'feed', built: 'build', lent: 'lend',
  children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', people: 'person', fish: 'fish',
  better: 'good', best: 'good', worse: 'bad', worst: 'bad', bigger: 'big', biggest: 'big', hotter: 'hot', hottest: 'hot',
  im: 'i', isnt: 'is', arent: 'are', dont: 'do', doesnt: 'do', didnt: 'do', cant: 'can', wont: 'will', wasnt: 'was', werent: 'were',
  havent: 'have', hasnt: 'have', couldnt: 'could', shouldnt: 'should', wouldnt: 'would', mustnt: 'must', lets: 'let', whats: 'what',
  wheres: 'where', whos: 'who', hows: 'how', thats: 'that', theres: 'there', its: 'it', youre: 'you', theyre: 'they', were_: 'we',
};
const cache: Record<string, Set<string>> = {};
function known(gid: string): Set<string> {
  if (cache[gid]) return cache[gid];
  const i = CHAIN.indexOf(gid); const set = new Set(BASE_WORDS.split(/\s+/));
  CHAIN.slice(0, i < 0 ? CHAIN.length : i + 1).forEach(g => (GRADE_WORDS[g] || '').split(/\s+/).forEach(w => { if (w) set.add(w); }));
  cache[gid] = set; return set;
}
function isKnown(w: string, set: Set<string>): boolean {
  const x = w.replace(/'(s|m|re|ll|ve|d)$/, '');
  const c: string[] = [w, IRR[w] || '', x, w.replace(/n't$/, '')];
  {
    c.push(x.replace(/ies$/, 'y'), x.replace(/es$/, ''), x.replace(/s$/, ''), x.replace(/ied$/, 'y'), x.replace(/ed$/, ''), x.replace(/d$/, ''),
      x.replace(/ing$/, ''), x.replace(/ing$/, 'e'), x.replace(/(.)\1(ing|ed)$/, '$1'), x.replace(/ier$/, 'y'), x.replace(/iest$/, 'y'),
      x.replace(/er$/, ''), x.replace(/est$/, ''), x.replace(/r$/, ''), x.replace(/st$/, ''), x.replace(/(.)\1(er|est)$/, '$1'), x.replace(/ly$/, ''), x.replace(/ily$/, 'y'));
  }
  return c.some(x => !!x && (set.has(x) || set.has(x.replace(/'/g, ''))));
}
/** English words in the text that the grade has probably not met (names and Japanese are skipped) */
export function unknownWords(text: string, gid: string): string[] {
  const set = known(gid); const out: string[] = [];
  const t = String(text || '').replace(/[’‘]/g, "'");
  const re = /[A-Za-z]+(?:'[A-Za-z]+)?/g; let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const raw = m[0]; const before = t.slice(0, m.index).trimEnd();
    const sentenceStart = !before || /[.?!“"(]$/.test(before);
    if (/^[A-Z]/.test(raw) && !sentenceStart && raw !== 'I') continue; // a name or a place: Ken, Kyoto
    if (raw.length === 1 && !/^[aI]$/i.test(raw)) continue; // letters in alphabet questions
    const w = raw.toLowerCase(); if (!isKnown(w, set) && !out.includes(w)) out.push(w);
  }
  return out;
}
/** hints for one question: [] = looks fine for the grade */
export function levelHints(q: { q: string; a: string; x: string[] }, gid: string): string[] {
  const h: string[] = [];
  const words = q.q.replace(/_{2,}/g, ' X ').split(/\s+/).filter(w => /[A-Za-z]/.test(w)).length;
  const max = LEVEL_MAX[gid] || 15;
  if (words > max) h.push(`Long for this grade (${words} words; ${max} or fewer is easier).`);
  const unk = unknownWords([q.q, q.a, ...q.x].join(' . '), gid);
  if (unk.length) h.push('Words they may not know yet: ' + unk.slice(0, 6).join(', ') + (unk.length > 6 ? '…' : '') + '.');
  return h;
}
