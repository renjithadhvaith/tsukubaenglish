/* 🧹 Question wording: people are "Who", colours are "What color", names are written, not "meant". */
import { describe, expect, it } from 'vitest';
import { FIXES, evenEndings, fixQuiz, isName, meaningQuestion, picQuestion, MATCH_Q } from './quizFix';
import { builtinQuiz, type EsQ } from './esQuiz';
import { TEACHER_QUIZ } from './teacherQuiz';

const teacher: EsQ[] = (TEACHER_QUIZ as any[]).filter((r) => r.kind === 'q').map((r) => ({
  g: r.grade, u: r.unit, q: r.question, ja: r.ja, a: r.answer, x: r.wrong, id: r.id, ...(r.pic ? { pic: r.pic } : {}),
}));
const all = [...builtinQuiz(), ...teacher].map(fixQuiz);

describe('picture questions', () => {
  it('asks "Who is this?" for a person', () => {
    expect(picQuestion({ w: 'pilot', p: '👨‍✈️', group: 'Jobs' })).toBe('Who is this?');
    expect(picQuestion({ w: 'grandmother', p: '👵', group: 'Family' })).toBe('Who is this?');
    expect(picQuestion({ w: 'baby', p: '👶', group: 'People' })).toBe('Who is this?');
  });
  it('asks "What color is this?" for a colour', () => {
    expect(picQuestion({ w: 'red', p: '#E53935', group: 'Colors' })).toBe('What color is this?');
  });
  it('fits the kind of word', () => {
    expect(picQuestion({ w: 'soccer', p: '⚽', group: 'Sports' })).toBe('What sport is this?');
    expect(picQuestion({ w: 'dance', p: '💃', group: 'Action words' })).toBe(MATCH_Q);
    expect(picQuestion({ w: 'she', p: '👩', group: 'People' })).toBe(MATCH_Q);
    expect(picQuestion({ w: 'cup', p: '☕', group: 'Objects' })).toBe('What is this?');
  });
});

describe('meaning questions', () => {
  it('asks how a name is written, not what it means', () => {
    expect(meaningQuestion({ w: 'Okinawa', group: 'Japan places (extra)' })).toBe('How do you write “Okinawa” in Japanese?');
    expect(meaningQuestion({ w: 'Canada', group: 'Countries' })).toBe('How do you write “Canada” in Japanese?');
    expect(meaningQuestion({ w: 'Gandhi', group: 'Nouns' })).toBe('How do you write “Gandhi” in Japanese?');
  });
  it('keeps "mean" for ordinary words, days and months', () => {
    expect(meaningQuestion({ w: 'lawyer', group: 'Nouns' })).toBe('What does “lawyer” mean?');
    expect(isName({ w: 'Monday', group: 'Days' })).toBe(false);
    expect(isName({ w: 'I', group: 'People' })).toBe(false);
  });
});

describe('every quiz question, as the app asks it', () => {
  it('fixes only questions that really exist', () => {
    const ids = new Set(teacher.map((q) => q.id));
    Object.keys(FIXES).forEach((id) => expect(ids.has(id), id).toBe(true));
  });
  it('never asks "What is this?" when the answer is a sport, shape, feeling, flag, game or person', () => {
    const notThing = /^(soccer|baseball|basketball|tennis|swimming|circle|triangle|square|star|heart|diamond|happy|sad|angry|sleepy|hungry|thirsty|hot|cold|japan|america|canada|australia|china|brazil|france|italy|cards|pilot|doctor|nurse|teacher|mother|father|baby)$/i;
    all.filter((q) => q.pic && /^what is this\?$/i.test(q.q)).forEach((q) => expect(notThing.test(q.a), q.a).toBe(false));
  });
  it('has its right answer only once, never among the wrong ones', () => {
    all.forEach((q) => expect(q.x.map((w) => w.toLowerCase()), q.q).not.toContain(q.a.toLowerCase()));
  });
  it('has no broken English left in the questions', () => {
    all.forEach((q) => {
      expect(q.q, q.q).not.toMatch(/\bfeel not\b|\bwho born\b|\bWhat colors is\b/);
      expect(q.x.join(' '), q.q).not.toMatch(/\beat my dog\b/);
    });
  });
  it('keeps the hot face (🥵) for "hot", not "thirsty"', () => {
    all.filter((q) => q.pic === '🥵').forEach((q) => expect(q.a).toBe('hot'));
  });
});

it('no question has a second right answer among its options', () => {
  const all = [...builtinQuiz(), ...teacher].map(fixQuiz);
  const byId = new Map(all.filter((q) => q.id).map((q) => [q.id, q]));
  const book = byId.get('1deb305d-d9ea-44a1-95fd-20d7f0fd7f68')!;
  expect(book.a).toBe('textbook'); expect(book.x).not.toContain('notebook');
  const camp = byId.get('3252b9c3-c162-42c9-93d4-2e2dce70e0ce')!;
  expect(camp.a).toBe('went'); expect(camp.x).not.toContain('enjoyed');
  expect(byId.get('c138b174-2a48-4fd1-b46d-c34434309351')!.x).not.toContain('left');
  expect(byId.get('aa06b07c-de20-4f79-9396-2b1fedf6473a')!.x).not.toContain('under');
  for (const q of all) expect(q.x.map((s) => s.toLowerCase())).not.toContain(q.a.toLowerCase());
});

/* ✏️ audit G1: the right answer must not be the only choice with (or without) a full stop */
describe('evenEndings', () => {
  it('adds the missing full stops to the wrong answers', () => {
    expect(evenEndings('At the library.', ['At the zoo', 'At the cake', 'At the ice cream'])).toEqual({ a: 'At the library.', x: ['At the zoo.', 'At the cake.', 'At the ice cream.'] });
  });
  it('adds a full stop to the right answer when only it has none', () => {
    expect(evenEndings('I go to bed', ['I get up.', 'I have lunch.'])).toEqual({ a: 'I go to bed.', x: ['I get up.', 'I have lunch.'] });
  });
  it('leaves a mixed or already even set alone', () => {
    expect(evenEndings('Yes, she is.', ['Yes, he is.', 'Yes, I am'])).toEqual({ a: 'Yes, she is.', x: ['Yes, he is.', 'Yes, I am'] });
    expect(evenEndings('cat', ['dog', 'pen', 'cup'])).toEqual({ a: 'cat', x: ['dog', 'pen', 'cup'] });
  });
  it('a short form is not a sentence ending', () => {
    expect(evenEndings('the U.K.', ['France', 'Italy', 'Egypt'])).toEqual({ a: 'the U.K.', x: ['France', 'Italy', 'Egypt'] });
    expect(evenEndings('P.E.', ['math', 'music'])).toEqual({ a: 'P.E.', x: ['math', 'music'] });
  });
  it('does not put a full stop after a question or a shout', () => {
    expect(evenEndings('How are you?', ['I am fine', 'Good night'])).toEqual({ a: 'How are you?', x: ['I am fine', 'Good night'] });
  });
  it('fixQuiz applies it and keeps the saved question untouched', () => {
    const q: EsQ = { g: 'g6', u: 'u3', q: 'Where did you read books?', ja: '', a: 'At the library.', x: ['At the zoo', 'At the cake'] };
    const f = fixQuiz(q);
    expect(f.x).toEqual(['At the zoo.', 'At the cake.']);
    expect(q.x).toEqual(['At the zoo', 'At the cake']);
  });
  it('no built-in or teacher question is left with a full-stop give-away', () => {
    const stop = (t: string) => /\.$/.test(t.trim()) && !/(?:\b[A-Za-z]\.|\betc\.)$/.test(t.trim());
    const left = [...builtinQuiz(), ...teacher].map(fixQuiz).filter((q) => q.x.length >= 2 && stop(q.a) && q.x.every((o) => !/[.?!]$/.test(o.trim())));
    expect(left.map((q) => q.q)).toEqual([]);
  });
});

