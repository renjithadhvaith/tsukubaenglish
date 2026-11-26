// @ts-nocheck -- test file
/* 🌸 Build-a-Tree: grow "I like cats." piece by piece up to a JHS 3 sentence */
import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { BuildTree, SEEDS, sentOf, nextOf, flowersOf, canGrowTo, stepWhy, PIECE, reach, loadForest } from './buildtree';
import { NODE } from './grammarroots';
import { store } from '../lib/core';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(cleanup);
beforeEach(() => store.set('buildtree.flowers', []));
const ctx = (over = {}) => ({ gid: 'g9', grade: 9, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });

describe('🌸 the growing graph', () => {
  it('starts from “I like cats.” and can reach 9 JHS 3 flowers', () => {
    expect(sentOf(2)).toBe('I like cats.');
    expect(flowersOf(2).length).toBe(9);
    for (const f of flowersOf(2)) expect(NODE.get(f).grade).toBe(9);
  });
  it('every step grows upward, has a piece label and a reason, and never stops at the see–saw–seen form', () => {
    const all = new Set(SEEDS.flatMap(s => [s, ...reach(s)]));
    expect(all.has(22)).toBe(false);
    for (const a of all) for (const b of nextOf(a)) {
      expect(NODE.get(b).grade, `${a}>${b}`).toBeGreaterThanOrEqual(NODE.get(a).grade);
      expect(PIECE[b], String(b)).toBeTruthy();
      expect(stepWhy(a, b), `${a}>${b}`).not.toBe('');
      expect(sentOf(b)).toMatch(/[.!?]$/);
    }
  });
  it('the past tense branches straight on to have + seen, is … by and the -ing describer', () => {
    expect(nextOf(16)).toEqual(expect.arrayContaining([34, 35, 40]));
    expect(canGrowTo(2, 39)).toBe(true); expect(canGrowTo(3, 39)).toBe(false);
  });
  it('is registered', () => { expect(GAME_META.find(g => g.id === 'buildtree')).toBeTruthy(); expect(HELP.buildtree).toBeTruthy(); expect(SENTENCE_GAMES.buildtree).toBeTruthy(); });
});

describe('🌸 growing a branch', () => {
  it('free grow: + past → + have + seen → + have been … -ing flowers at JHS 3 and joins the forest', () => {
    const c = ctx(); render(<BuildTree ctx={c} />);
    expect(screen.getAllByText('I like cats.').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText('+ past (saw)'));
    expect(screen.getByLabelText('I saw a cat.')).toBeInTheDocument();
    expect(screen.getByText(/Why it can grow/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('+ have + seen'));
    fireEvent.click(screen.getByText('+ have been … -ing'));
    expect(screen.getByText(/A JHS 3 sentence!/)).toBeInTheDocument();
    expect(loadForest()).toEqual([35, 36]); /* “I have seen the cat.” is already JHS 3 */
    expect(c.record).toHaveBeenCalledTimes(3);
    fireEvent.click(screen.getByText('↩ Back a step'));
    expect(screen.queryByText(/A JHS 3 sentence!/)).toBeNull();
    fireEvent.click(screen.getByText('Finish 🏁'));
    expect(c.finish).toHaveBeenCalledWith(3, 3, { title: 'Build-a-Tree' });
  });
  it('a branch that stops below JHS 3 says so', () => {
    render(<BuildTree ctx={ctx()} />);
    fireEvent.click(screen.getByText('+ want'));
    fireEvent.click(screen.getByText('+ would like'));
    expect(screen.getByText(/fully grown at Grade 5/)).toBeInTheDocument();
  });
  it('🎯 target: a piece that cannot reach the goal shakes and gives a hint', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0); /* first flower from “I like cats.”: 35 → “I have seen the cat.” */
    render(<BuildTree ctx={ctx()} />);
    fireEvent.click(screen.getByText('🎯 Grow to target'));
    const goal = flowersOf(2)[0];
    expect(screen.getByText(sentOf(goal))).toBeInTheDocument();
    fireEvent.click(screen.getByText('+ want'));
    expect(screen.getByText(/grows a different branch/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('+ have'));
    fireEvent.click(screen.getByText('+ have + seen'));
    expect(screen.getByText(/Target reached/)).toBeInTheDocument();
    vi.restoreAllMocks();
  });
  it('other seeds work too', () => {
    render(<BuildTree ctx={ctx()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Do you like cats?' }));
    fireEvent.click(screen.getByText('+ Do you know where'));
    expect(screen.getByText(/A JHS 3 sentence!/)).toBeInTheDocument();
  });
});
