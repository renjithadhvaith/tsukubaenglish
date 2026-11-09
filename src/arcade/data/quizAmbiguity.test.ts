/* 🧐 "Only ONE option is right" (2026-11-10). Every quiz question (built-in + teacher's, after quizFix) is checked
   for the ways a second option can sneak in. When this test fails, fix the question in data/quizFix.ts (FIXES, by id)
   or in the built-in data file, so that only one option fits. Never weaken a rule to make a question pass. */
import { describe, expect, it } from 'vitest';
import { fixQuiz } from './quizFix';
import { builtinQuiz, type EsQ } from './esQuiz';
import { TEACHER_QUIZ } from './teacherQuiz';

const teacher: EsQ[] = (TEACHER_QUIZ as any[]).filter((r) => r.kind === 'q').map((r) => ({
  g: r.grade, u: r.unit, q: r.question, ja: r.ja, a: r.answer, x: r.wrong, id: r.id, ...(r.pic ? { pic: r.pic } : {}),
}));
const all = [...builtinQuiz(), ...teacher].map(fixQuiz);
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/[.!?。]+$/g, '').replace(/^i'm |^it's |^i /, '').trim();
const label = (q: EsQ) => `${q.g} ${q.u} ${q.id || 'built-in'}: "${q.q}" → ${q.a} / ${q.x.join(', ')}`;

/** 1. words that mean the same thing: never the answer + a wrong option together */
export const SAME_MEANING: string[][] = [
  ['gift', 'present'], ['cup', 'mug'], ['hello', 'hi'], ['goodbye', 'see you', 'bye'], ['fall', 'autumn'],
  ['movie', 'film'], ['soccer', 'football'], ['mother', 'mom'], ['father', 'dad'], ['shop', 'store'],
  ['sick', 'ill'], ['big', 'large'], ['little', 'small'], ['taxi', 'cab'], ['pancake', 'hot cake'],
  ['fine', 'good', 'great'], ['happy', 'glad'], ['scared', 'afraid'], ['tired', 'sleepy'],
  ['pants', 'jeans'], ['bike', 'bicycle'], ['tv', 'television'], ['eraser', 'rubber'],
];
/** 2. things whose pictures look alike: a PICTURE question never offers two of them */
export const LOOK_ALIKE: string[][] = [
  ['book', 'notebook', 'textbook', 'dictionary', 'comic book'], ['cup', 'mug', 'glass'], ['gift', 'present'],
  ['pen', 'marker'], ['cap', 'hat'], ['cake', 'pancake'], ['hot dog', 'sausage'], ['calculator', 'abacus'],
  ['paper clip', 'stapler'], ['cabbage', 'lettuce'], ['potato', 'potato chips'], ['diamond', 'gem'],
  ['hungry', 'delicious'], ['clock', 'watch'], ['bag', 'pencil case'],
];
/** 3. questions with many right answers: they need a picture (or a clue) that picks ONE */
const OPEN = /^what do you (usually )?do (after school|on (the )?weekends?|on sundays?|in your free time)\?$/i;

const groupHit = (groups: string[][], words: string[]) =>
  groups.find((g) => words.filter((w) => g.includes(w)).length >= 2);

describe('only one option is right', () => {
  it('never offers a word that means the same as the answer', () => {
    const bad = all.filter((q) => { const a = norm(q.a); return q.x.some((w) => SAME_MEANING.some((g) => g.includes(a) && g.includes(norm(w)))); });
    expect(bad.map(label)).toEqual([]);
  });

  it('never offers two look-alike things under a picture', () => {
    const bad = all.filter((q) => q.pic && groupHit(LOOK_ALIKE, [q.a, ...q.x].map(norm)));
    expect(bad.map(label)).toEqual([]);
  });

  it('gives open questions ("What do you do after school?") a picture', () => {
    const bad = all.filter((q) => OPEN.test(q.q.trim()) && !q.pic);
    expect(bad.map(label)).toEqual([]);
  });

  it('answers "meet someone (for the first time)" with "Nice to meet you"', () => {
    const bad = all.filter((q) => /\bmeet (someone|a new|somebody)\b/i.test(q.q) && !/friend|teacher|morning/i.test(q.q) && !/^nice to meet you/i.test(q.a.trim()));
    expect(bad.map(label)).toEqual([]);
  });

  it('never lets "now" and "then" both fit: I/We/You/They ___ needs a time word', () => {
    const bad = all.filter((q) => tenseClash(q));
    expect(bad.map(label)).toEqual([]);
  });

  it('never offers "I take a bath" as wrong for a time of day (some children bathe in the morning)', () => {
    const bad = all.filter((q) => /^(what do you do\b.*\b(morning|after school|after breakfast|before breakfast|after you get up|evening|at night)|(in the morning|in the evening|at night|after school|after breakfast),? I\b)/i.test(q.q.trim())
      && q.x.some((w) => /take a bath/i.test(w)));
    expect(bad.map(label)).toEqual([]);
  });
});

/* ---------- present ↔ past ---------- */
const IRREG: Record<string, string> = {
  go: 'went', have: 'had', eat: 'ate', see: 'saw', make: 'made', do: 'did', take: 'took', get: 'got', come: 'came',
  buy: 'bought', write: 'wrote', swim: 'swam', sing: 'sang', run: 'ran', meet: 'met', win: 'won', give: 'gave',
  spend: 'spent', find: 'found', leave: 'left', say: 'said', tell: 'told', sleep: 'slept', ride: 'rode', teach: 'taught',
  catch: 'caught', bring: 'brought', think: 'thought', drink: 'drank', wear: 'wore', sit: 'sat', speak: 'spoke',
  know: 'knew', become: 'became', fly: 'flew', draw: 'drew', hear: 'heard', feel: 'felt', send: 'sent', build: 'built',
};
function isPastOf(past: string, base: string): boolean {
  const p = past.toLowerCase(), b = base.toLowerCase();
  if (IRREG[b] === p) return true;
  if (p === b + 'ed' || p === b + 'd') return true;
  if (b.endsWith('y') && p === b.slice(0, -1) + 'ied') return true;
  return p.length > 3 && p === b + b[b.length - 1] + 'ed';
}
const TIME = /\b(every|usually|always|often|sometimes|never|now|today|tonight|tomorrow|yesterday|last|ago|this morning|then|on (mon|tues|wednes|thurs|fri|satur|sun)days|on school days|on weekends|most days|in (19|20)\d\d|when I was|before|already|just|yet)\b/i;
/** "I ___ soccer." with both "play" and "played" among the options and no word that says when */
export function tenseClash(q: Pick<EsQ, 'q' | 'a' | 'x'>): boolean {
  const m = q.q.match(/(^|[.!?]\s*)(I|We|You|They)\s+_{2,}/);
  if (!m || TIME.test(q.q)) return false;
  const opts = [q.a, ...q.x].map((s) => s.trim().split(/\s+/)[0]!.toLowerCase());
  const a = opts[0]!;
  return opts.slice(1).some((w) => isPastOf(w, a) || isPastOf(a, w));
}

it('the tense rule catches the known case and lets the fixed one pass', () => {
  expect(tenseClash({ q: 'I ___ to bed at nine.', a: 'go', x: ['goes', 'going', 'went'] })).toBe(true);
  expect(tenseClash({ q: 'I ___ to bed at nine every night.', a: 'go', x: ['goes', 'going', 'went'] })).toBe(false);
  expect(tenseClash({ q: 'I ___ a cake with my family.', a: 'made', x: ['make', 'makes', 'making'] })).toBe(true);
  expect(tenseClash({ q: 'She ___ tennis.', a: 'plays', x: ['play', 'played'] })).toBe(false);
});
