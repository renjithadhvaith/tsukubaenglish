// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* ⚔️ Tsunagi Arena — pure game rules (Dec 2026). No React, no timers: easy to test.
   Two sides answer their OWN questions at their own pace (no waiting, no fighting over one button).
   Correct = hit the other side (streak 100 → 150 → 220). 3 in a row charges a ⚡ Special (300).
   Wrong = your streak resets and that word comes back later (Tsunagi never punishes; the old "wrong heals the
   opponent" rule is only a teacher option). Listen mode is the exception: both sides hear the SAME word each round. */
import type { Item } from '../../lib/core';

export type Mode = 'listen' | 'pic2word' | 'word2pic' | 'ja2en' | 'gap';
export const MODES: { id: Mode; label: string; ja: string }[] = [
  { id: 'listen', label: '👂 Listen → picture', ja: '聞いて絵を選ぶ' },
  { id: 'pic2word', label: '🖼️ Picture → word', ja: '絵を見て単語' },
  { id: 'word2pic', label: '🔤 Word → picture', ja: '単語を見て絵' },
  { id: 'ja2en', label: '🗾 Japanese → English', ja: '日本語から英語' },
  { id: 'gap', label: '🧩 Sentence gap', ja: '文の穴うめ' },
];

export const LENGTHS = { short: 700, standard: 1000, long: 1500 } as const;
export type Length = keyof typeof LENGTHS;
export const SPECIAL_DAMAGE = 300;
export const CHARGE_FULL = 3;
export const WRONG_HEAL = 100;

/** Damage for the Nth correct answer in a row (1-based). */
export function damageFor(streak: number): number { return streak <= 1 ? 100 : streak === 2 ? 150 : 220; }

export type Question = { target: Item; choices: Item[]; answer: number; prompt: { kind: 'audio' | 'pic' | 'word' | 'ja' | 'sentence'; text: string } };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z']/g, '');

/** Sentences from the unit that contain a pool word, as {item, sentence-with-gap}. */
export function gapCandidates(pool: Item[], sents: string[]): { it: Item; text: string }[] {
  const out: { it: Item; text: string }[] = [];
  for (const s of sents || []) {
    const words = s.split(/\s+/);
    for (const it of pool) {
      if (!/^[A-Za-z' -]+$/.test(it.w) || it.w.includes(' ')) continue;
      const k = words.findIndex(w => norm(w) === norm(it.w));
      if (k >= 0) { const ws = words.slice(); ws[k] = '_____' + ws[k].replace(/^[A-Za-z']+/, ''); out.push({ it, text: ws.join(' ') }); break; }
    }
  }
  return out;
}

/** Which modes can this word pool really play? (needs ≥4 distinct words; ja needs Japanese; gap needs sentences) */
export function availableModes(pool: Item[], sents: string[]): Mode[] {
  const ok: Mode[] = ['listen', 'pic2word', 'word2pic'];
  if (pool.filter(x => x.j && x.j.trim()).length >= 4) ok.push('ja2en');
  if (gapCandidates(pool, sents).length >= 3) ok.push('gap');
  return ok;
}

function shuffleWith<T>(a: T[], rnd: () => number): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

/** Build one question with n (2 or 4) distinct choices (by word AND picture) including the target. */
/** n = how many choices (2 or 4; default 4). */
export function makeQuestion(pool: Item[], mode: Mode, target: Item, rnd: () => number = Math.random, gaps?: { it: Item; text: string }[], n = 4): Question {
  const seenW = new Set([norm(target.w)]); const seenP = new Set([target.p]);
  const others: Item[] = [];
  for (const x of shuffleWith(pool, rnd)) {
    if (others.length >= Math.max(1, n - 1)) break;
    if (seenW.has(norm(x.w)) || seenP.has(x.p)) continue;
    seenW.add(norm(x.w)); seenP.add(x.p); others.push(x);
  }
  const choices = shuffleWith([target, ...others], rnd);
  const answer = choices.indexOf(target);
  let prompt: Question['prompt'];
  if (mode === 'listen') prompt = { kind: 'audio', text: target.w };
  else if (mode === 'pic2word') prompt = { kind: 'pic', text: target.w };
  else if (mode === 'word2pic') prompt = { kind: 'word', text: target.w };
  else if (mode === 'ja2en') prompt = { kind: 'ja', text: target.j || target.w };
  else { const g = (gaps || []).filter(c => c.it === target); prompt = { kind: 'sentence', text: g.length ? g[Math.floor(rnd() * g.length)].text : '_____ (' + (target.j || target.w) + ')' }; }
  return { target, choices, answer, prompt };
}

/** A side's word stream: a shuffled deck; missed words come back after 2–4 other questions. */
export type Deck = { order: Item[]; i: number; retry: { it: Item; due: number }[]; n: number };
export function newDeck(pool: Item[], rnd: () => number = Math.random): Deck { return { order: shuffleWith(pool, rnd), i: 0, retry: [], n: 0 }; }
export function drawTarget(d: Deck, pool: Item[], rnd: () => number = Math.random, avoid?: Item): { it: Item; deck: Deck } {
  const n = d.n + 1;
  const due = d.retry.findIndex(r => r.due <= n && r.it !== avoid);
  if (due >= 0) { const it = d.retry[due].it; return { it, deck: { ...d, n, retry: d.retry.filter((_, k) => k !== due) } }; }
  let order = d.order, i = d.i;
  if (i >= order.length) { order = shuffleWith(pool, rnd); i = 0; }
  let it = order[i]; i++;
  if (it === avoid && order.length > 1) { if (i >= order.length) { order = shuffleWith(pool, rnd); i = 0; } it = order[i]; i++; }
  return { it, deck: { order, i, retry: d.retry, n } };
}
export function missed(d: Deck, it: Item, rnd: () => number = Math.random): Deck {
  if (d.retry.some(r => r.it === it)) return d;
  return { ...d, retry: [...d.retry, { it, due: d.n + 2 + Math.floor(rnd() * 3) }] };
}

/** Fighter state during a match. */
export type Side = { hp: number; max: number; streak: number; charge: number; right: number; wrong: number; best: number };
export const newSide = (max: number): Side => ({ hp: max, max, streak: 0, charge: 0, right: 0, wrong: 0, best: 0 });

/** Apply a correct answer by `me`: returns new [me, them] and the damage dealt. */
export function onCorrect(me: Side, them: Side, bonus = 0): { me: Side; them: Side; dmg: number } {
  const streak = me.streak + 1; const dmg = damageFor(streak) + bonus;
  return { me: { ...me, streak, best: Math.max(me.best, streak), right: me.right + 1, charge: Math.min(CHARGE_FULL, me.charge + 1) }, them: { ...them, hp: Math.max(0, them.hp - dmg) }, dmg };
}
/** Apply a wrong answer (or timeout) by `me`. With `heal`, the other side gets WRONG_HEAL back (teacher option). */
export function onWrong(me: Side, them: Side, heal = false): { me: Side; them: Side } {
  return { me: { ...me, streak: 0, wrong: me.wrong + 1 }, them: heal ? { ...them, hp: Math.min(them.max, them.hp + WRONG_HEAL) } : them };
}
export function canSpecial(s: Side) { return s.charge >= CHARGE_FULL; }
export function onSpecial(me: Side, them: Side): { me: Side; them: Side; dmg: number } {
  if (!canSpecial(me)) return { me, them, dmg: 0 };
  return { me: { ...me, charge: 0 }, them: { ...them, hp: Math.max(0, them.hp - SPECIAL_DAMAGE) }, dmg: SPECIAL_DAMAGE };
}

/** Computer opponent: how long it "thinks" and whether it gets it right. */
export const CPU = { easy: { acc: 0.6, min: 3200, max: 5600 }, normal: { acc: 0.75, min: 2400, max: 4400 }, hard: { acc: 0.9, min: 1500, max: 3000 } } as const;
export type CpuLevel = keyof typeof CPU;
export function cpuPlan(level: CpuLevel, q: Question, rnd: () => number = Math.random): { delay: number; pick: number } {
  const c = CPU[level]; const delay = Math.round(c.min + rnd() * (c.max - c.min));
  if (rnd() < c.acc) return { delay, pick: q.answer };
  const wrong = q.choices.map((_, i) => i).filter(i => i !== q.answer);
  return { delay, pick: wrong[Math.floor(rnd() * wrong.length)] ?? q.answer };
}

/** Keyboard: left side A S D F (special G), right side J K L ; (special H). */
export const KEYS: [string[], string[]] = [['a', 's', 'd', 'f'], ['j', 'k', 'l', ';']];
export const SPECIAL_KEYS = ['g', 'h'];
export function keyToAction(key: string): { side: 0 | 1; choice?: number; special?: boolean } | null {
  const k = key.toLowerCase();
  for (const s of [0, 1] as const) { const i = KEYS[s].indexOf(k); if (i >= 0) return { side: s, choice: i }; }
  const sp = SPECIAL_KEYS.indexOf(k); if (sp >= 0) return { side: sp as 0 | 1, special: true };
  return null;
}
