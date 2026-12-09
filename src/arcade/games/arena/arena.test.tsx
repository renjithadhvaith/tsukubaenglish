import { requiredAt } from '../../lib/arrays';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
vi.mock('../../lib/speech', async (orig) => ({ ...(await orig<any>()), say: vi.fn() }));
import {
  damageFor, makeQuestion, availableModes, gapCandidates, newDeck, drawTarget, missed, newSide, onCorrect, onWrong, onSpecial,
  canSpecial, cpuPlan, keyToAction, SPECIAL_DAMAGE, WRONG_HEAL,
} from './engine';
import { Arena } from './Arena';
import { FIGHTERS } from './fighters';

afterEach(cleanup);
const it6 = ['cat', 'dog', 'bird', 'fish', 'lion', 'bear'].map((w, i) => ({ w, p: requiredAt(Array.from('🐱🐶🐦🐟🦁🐻'), i), j: requiredAt(['ねこ', 'いぬ', 'とり', 'さかな', 'ライオン', 'くま'], i), group: 'a' }));
const seq = (...v: number[]) => { let i = 0; return () => requiredAt(v, i++ % v.length); };

describe('Arena rules', () => {
  it('streak damage 100 → 150 → 220', () => { expect([1, 2, 3, 4].map(damageFor)).toEqual([100, 150, 220, 220]); });
  it('questions have 4 different choices including the answer', () => {
    for (let k = 0; k < 30; k++) {
      const q = makeQuestion(it6, 'pic2word', requiredAt(it6, k % 6));
      expect(q.choices).toHaveLength(4); expect(new Set(q.choices.map(c => c.w)).size).toBe(4); expect(q.choices[q.answer]).toBe(requiredAt(it6, k % 6));
    }
    expect(makeQuestion(it6, 'ja2en', requiredAt(it6, 0)).prompt).toEqual({ kind: 'ja', text: 'ねこ' });
    const two = makeQuestion(it6, 'pic2word', requiredAt(it6, 2), Math.random, undefined, 2);
    expect(two.choices).toHaveLength(2); expect(two.choices[two.answer]).toBe(requiredAt(it6, 2));
  });
  it('gap mode only when the unit has sentences with its words', () => {
    expect(availableModes(it6, [])).not.toContain('gap');
    const s = ['I have a cat.', 'Do you like dogs?', 'The bird is blue.', 'I can see a lion.'];
    expect(availableModes(it6, s)).toContain('gap');
    expect(requiredAt(gapCandidates(it6, s), 0).text).toBe('I have a _____.');
  });
  it('a missed word comes back after a few questions', () => {
    let d = newDeck(it6, seq(0.1, 0.5, 0.9)); const first = drawTarget(d, it6); d = missed(first.deck, first.it, () => 0);
    const seen: string[] = []; for (let k = 0; k < 4; k++) { const r = drawTarget(d, it6); d = r.deck; seen.push(r.it.w); }
    expect(seen).toContain(first.it.w);
  });
  it('wrong answers never hurt the player; heal only with the drama rule', () => {
    const a = { ...newSide(1000), streak: 2 }, b = { ...newSide(1000), hp: 500 };
    const r = onWrong(a, b); expect(r.me.hp).toBe(1000); expect(r.me.streak).toBe(0); expect(r.them.hp).toBe(500);
    expect(onWrong(a, b, true).them.hp).toBe(500 + WRONG_HEAL);
  });
  it('3 correct in a row charges the special', () => {
    let a = newSide(1000), b = newSide(1000);
    for (let k = 0; k < 3; k++) ({ me: a, them: b } = onCorrect(a, b));
    expect(b.hp).toBe(1000 - 100 - 150 - 220); expect(canSpecial(a)).toBe(true);
    const s = onSpecial(a, b); expect(s.dmg).toBe(SPECIAL_DAMAGE); expect(s.me.charge).toBe(0);
    expect(onSpecial(s.me, s.them).dmg).toBe(0);
  });
  it('computer accuracy and keys', () => {
    const q = makeQuestion(it6, 'listen', requiredAt(it6, 0));
    expect(cpuPlan('hard', q, seq(0.5, 0.1)).pick).toBe(q.answer);
    expect(cpuPlan('easy', q, seq(0.5, 0.95, 0)).pick).not.toBe(q.answer);
    expect(keyToAction('A')).toEqual({ side: 0, choice: 0 }); expect(keyToAction(';')).toEqual({ side: 1, choice: 3 });
    expect(keyToAction('h')).toEqual({ side: 1, special: true }); expect(keyToAction('x')).toBeNull();
  });
  it('has 8 fighters with unique ids', () => { expect(new Set(FIGHTERS.map(f => f.id)).size).toBe(8); });
});

describe('<Arena /> play-through', () => {
  beforeEach(() => { vi.useFakeTimers(); try { localStorage.clear(); } catch { /* */ } });
  afterEach(() => vi.useRealTimers());
  const ctx = (over = {}) => ({ gid: 'g5', grade: 5, pool: it6, all: it6, sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over }) as any;

  it('setup → pick → countdown → right answers knock the other side out', () => {
    const c = ctx();
    render(<Arena ctx={c} />);
    fireEvent.click(screen.getByText('🔤 Word → picture'));
    fireEvent.click(screen.getByText('⚡ Short'));
    fireEvent.click(screen.getByText('∞'));
    fireEvent.click(screen.getByText('Choose fighters ➜'));
    fireEvent.click(screen.getByText('FIGHT! ⚔️'));
    act(() => { vi.advanceTimersByTime(2600); });
    // answer side 0 correctly with the keyboard until K.O. (700 HP: 100+150+220+220 = 690, then +220)
    for (let k = 0; k < 8 && !screen.queryByText('K.O.!'); k++) {
      const panel = document.querySelector('.ar-panel.ar-s0')!;
      const word = panel.querySelector('.ar-pword')!.textContent;
      const right = (Array.from(panel.querySelectorAll('.ar-choice')) as HTMLButtonElement[]).find(b => b.getAttribute('aria-label') === word)!;
      fireEvent.click(right);
      act(() => { vi.advanceTimersByTime(1200); });
    }
    act(() => { vi.advanceTimersByTime(2000); });
    expect(screen.getByText('K.O.!')).toBeTruthy();
    expect(c.record).toHaveBeenCalledWith(expect.any(String), true);
    fireEvent.click(screen.getByText('Finish'));
    expect(c.finish).toHaveBeenCalled();
  });

  it('a wrong tap freezes only that side and never lowers its HP', () => {
    render(<Arena ctx={ctx()} />);
    fireEvent.click(screen.getByText('🔤 Word → picture'));
    fireEvent.click(screen.getByText('Choose fighters ➜'));
    fireEvent.click(screen.getByText('FIGHT! ⚔️'));
    act(() => { vi.advanceTimersByTime(2600); });
    const panel = document.querySelector('.ar-panel.ar-s1')!;
    const word = panel.querySelector('.ar-pword')!.textContent;
    const wrong = (Array.from(panel.querySelectorAll('.ar-choice')) as HTMLButtonElement[]).find(b => b.getAttribute('aria-label') !== word)!;
    fireEvent.click(wrong);
    expect(document.querySelector('.ar-panel.ar-s1')!.className).toContain('frozen');
    expect(document.querySelector('.ar-panel.ar-s0')!.className).not.toContain('frozen');
    expect(screen.getAllByText('1000 / 1000')).toHaveLength(2);
  });
});

import { TUNES, OWN_MUSIC, tuneFor } from '../gamemusic';
describe('Arena soundtrack', () => {
  it('has its own three tunes and plays them itself', () => {
    for (const id of ['arenaMenu', 'arena', 'arenaFinal']) expect(typeof (TUNES as any)[id]?.play).toBe('function');
    expect(OWN_MUSIC.has('arena')).toBe(true);
    expect(tuneFor('arena', 'Fun')).toBeNull(); // the top-bar player steps aside: the game plays its own tunes
  });
  it('every step of every arena bar runs without errors', () => {
    const V = { tone: vi.fn(), tick: vi.fn(), kick: vi.fn(), snare: vi.fn(), hat: vi.fn() };
    for (const id of ['arenaMenu', 'arena', 'arenaFinal']) for (let bar = 0; bar < 8; bar++) for (let st = 0; st < 8; st++) (TUNES as any)[id].play(st, bar, 1, 0.2, V);
    expect(V.tone).toHaveBeenCalled(); expect(V.kick).toHaveBeenCalled();
  });
});
