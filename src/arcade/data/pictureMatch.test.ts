/* 🖼️ "The picture shows the word" (2026-11-10). Runs without a browser (no React), so it also runs with `bun test`.
   1. a few emoji look like a DIFFERENT thing (🧮 is an abacus, 💎 a gem, 😋 "yummy" …): they never stand for these words
   2. in one unit, two different words never show the same picture (the games pick options from one unit)
   3. a quiz picture never also fits one of the wrong options
   4. the quiz editor's word → emoji list never picks a rude or wrong picture
   When a test fails: give the word its own picture in data/units.ts (or a clay picture in data/vocabEmoji.ts). */
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DATA } from './units';
import { VOCAB_ART, vocabArtFor, vocabKey } from './vocabEmoji';
import { emojiForWord, pickPic } from './wordEmoji';
import { fixQuiz } from './quizFix';
import { builtinQuiz, type EsQ } from './esQuiz';
import { TEACHER_QUIZ } from './teacherQuiz';

const bare = (s: string) => (s || '').replace(/[︎️]/g, '').trim();
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[　-鿿＀-￯]/.test(p);
/** what the child really sees: the clay picture file, or the emoji */
export const shown = (w: string, p: string) => { const a = vocabArtFor(w, p); return a ? 'clay:' + a.file : 'emoji:' + bare(p); };

type Row = { g: string; u: string; w: string; p: string };
const rows: Row[] = DATA.flatMap((G) => G.units.flatMap((u) => u.text.split('\n')
  .filter((l) => l.trim() && !l.trim().startsWith('#'))
  .map((l) => { const [w = '', p = ''] = l.split('|').map((s) => s.trim()); return { g: G.id, u: u.id, w, p }; })))
  .filter((r) => isEmoji(r.p));

const teacher: EsQ[] = (TEACHER_QUIZ as any[]).filter((r) => r.kind === 'q').map((r) => ({
  g: r.grade, u: r.unit, q: r.question, ja: r.ja, a: r.answer, x: r.wrong, id: r.id, ...(r.pic ? { pic: r.pic } : {}),
}));
const quiz = [...builtinQuiz(), ...teacher].map(fixQuiz);

/** emoji that show something else than these words (unless the word's clay picture replaces them) */
export const WRONG_PICTURE: Record<string, string[]> = {
  calculator: ['🧮'], diamond: ['💎'], hungry: ['😋'], 'pencil case': ['👝'], stapler: ['📎', '📎📄'],
  eraser: ['🧽', '🧽✏️'], harmonica: ['🎼'], dragonfly: ['🪰', '🪰🌿'], tablet: ['📲'], glass: ['🥛'],
  bat: ['🏏'], racket: ['🏸'], 'potato chips': ['🥔'], sausage: ['🌭'], lettuce: ['🥗'], 'grilled eel': ['🍢'],
  'beef bowl': ['🥘'], 'cream puff': ['🧁'], uniform: ['🥼'], soba: ['🥢'], mug: ['☕'], present: ['🎁'],
};

describe('the picture shows the word', () => {
  it('has a file for every clay picture', () => {
    for (const a of Object.values(VOCAB_ART)) expect(existsSync(join(process.cwd(), 'public/vocab', a.file + '.' + (a.ext || 'svg'))), a.file).toBe(true);
  });

  it('never uses a look-alike emoji for these words (unit lists and quiz pictures)', () => {
    const bad: string[] = [];
    const check = (where: string, w: string, p: string) => {
      const wrong = WRONG_PICTURE[vocabKey(w)]; if (!wrong) return;
      if (wrong.map(bare).includes(bare(p)) && !vocabArtFor(w, p)) bad.push(`${where}: ${w} = ${p}`);
    };
    rows.forEach((r) => check(`${r.g} ${r.u}`, r.w, r.p));
    quiz.forEach((q) => q.pic && check(`${q.g} ${q.u} ${q.id || q.q}`, q.a, q.pic));
    expect(bad).toEqual([]);
  });

  it('never shows two words of one unit with the same picture', () => {
    /* same picture on purpose: the words mean the same thing here, or a month and its festival (the games never
       put both in one question, see pickDistinct in lib/core.ts) */
    const SAME_ON_PURPOSE = [
      'pool/swimming pool', "dolls' festival/march", 'april/cherry blossom viewing', "children's day/may",
      'july/star festival', 'halloween/october', 'boy/brother', 'girl/sister', 'i/me', 'jeans/pants',
      'computer/programmer', 'watch tv/tv', 'august/watermelon', 'april/entrance ceremony',
    ];
    const bad: string[] = [];
    const byUnit = new Map<string, Map<string, Set<string>>>();
    for (const r of rows) {
      const k = r.g + '/' + r.u; if (!byUnit.has(k)) byUnit.set(k, new Map());
      const m = byUnit.get(k)!; const s = shown(r.w, r.p); if (!m.has(s)) m.set(s, new Set()); m.get(s)!.add(vocabKey(r.w));
    }
    for (const [unit, m] of byUnit) for (const [pic, ws] of m) if (ws.size > 1) {
      const pair = [...ws].sort().join('/');
      if (!SAME_ON_PURPOSE.includes(pair)) bad.push(`${unit} ${pic}: ${pair}`);
    }
    expect(bad).toEqual([]);
  });

  it('never shows a quiz picture that also fits a wrong option', () => {
    const picOf = new Map<string, Set<string>>();
    rows.forEach((r) => { const k = vocabKey(r.w); if (!picOf.has(k)) picOf.set(k, new Set()); picOf.get(k)!.add(bare(r.p)); });
    const bad = quiz.filter((q) => q.pic && !vocabArtFor(q.a, q.pic) && q.x.some((w) => picOf.get(vocabKey(w))?.has(bare(q.pic!))))
      .map((q) => `${q.g} ${q.u} ${q.id || ''} ${q.pic} ${q.a}: ${q.x.join(', ')}`);
    expect(bad).toEqual([]);
  });

  it('the quiz editor never picks a rude or wrong picture', () => {
    const NEVER = ['🖕', '💋', '🫦', '🎰', '🚾', '🧧', '🧫', '🫯'];
    for (const w of ['finger', 'mark', 'lip', 'machine', 'closet', 'envelope', 'dish', 'cloud', 'room']) {
      const e = emojiForWord(w); if (e) expect(NEVER.some((n) => e.includes(n)), `${w} → ${e}`).toBe(false);
    }
    expect(emojiForWord('calculator')).not.toBe('🧮');
    expect(emojiForWord('diamond')).toBe('🔶');
    expect(emojiForWord('hungry')).not.toBe('😋');
    expect(emojiForWord('car')).toBe('🚗');
    expect(emojiForWord('well')).toBeNull(); // was Japanese text, not an emoji
    expect(pickPic('my finger')).toBe('👆');
  });
});
