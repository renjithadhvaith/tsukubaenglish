// @ts-nocheck -- test file
/* 🌳 Grammar Roots: the tree data from the Grammar Web, routes down to the Grade 3 roots, the word morph and the modes */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { GrammarRoots, NODE, DOWN, routesFrom, rootsOf, whyOf, wordDiff, LAYOUT, detectiveRounds, growRounds, isRoot } from './grammarroots';
import { ROOT_NODES, ROOT_EDGES } from '../data/grammarRoots';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(cleanup);
const ctx = (over = {}) => ({ gid: 'g9', grade: 9, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });

describe('🌳 the tree', () => {
  it('has the 44 Grammar Web patterns and 59 links, each with a reason', () => {
    expect(ROOT_NODES).toHaveLength(44); expect(ROOT_EDGES).toHaveLength(59);
    for (const [c, p] of ROOT_EDGES) { expect(NODE.get(c)).toBeTruthy(); expect(NODE.get(p)).toBeTruthy(); expect(whyOf(c, p).length).toBeGreaterThan(20); }
  });
  it('only the five Grade 3 patterns are roots, and every route ends at one', () => {
    expect(ROOT_NODES.filter(n => isRoot(n.id)).map(n => n.id).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
    for (const n of ROOT_NODES) for (const r of routesFrom(n.id)) { expect(r[0]).toBe(n.id); expect(r[r.length - 1]).toBeLessThanOrEqual(5); }
    expect(routesFrom(36).length).toBeGreaterThan(1);
    expect(rootsOf(36).sort()).toEqual([1, 2]);
  });
  it('lays every leaf inside the picture, rows by grade', () => {
    for (const n of ROOT_NODES) { const p = LAYOUT[n.id]; expect(p.x).toBeGreaterThan(80); expect(p.x).toBeLessThan(1200); }
    expect(LAYOUT[1].y).toBeGreaterThan(LAYOUT[36].y);
  });
  it('word morph keeps shared words and marks what goes and grows', () => {
    const d = wordDiff('I want to see the cat.', 'Look at the cat!');
    expect(d.filter(t => t.k === 'keep').map(t => t.w)).toEqual(['the', 'cat!']);
    expect(d.filter(t => t.k === 'gone').map(t => t.w)).toContain('want');
    expect(d.filter(t => t.k === 'new').map(t => t.w)).toContain('Look');
  });
  it('quiz rounds: detective roots are real; grow options include exactly one real child', () => {
    for (const r of detectiveRounds(6, 5)) expect(r.roots.length).toBeGreaterThan(0);
    for (const r of growRounds(6)) { expect(r.opts).toContain(r.child); expect(DOWN[r.child]).toContain(r.parent); expect(r.opts.filter(o => (DOWN[o] || []).includes(r.parent))).toHaveLength(1); }
  });
});

describe('🌳 the game', () => {
  it('is registered', () => { expect(GAME_META.find(g => g.id === 'roots')).toBeTruthy(); expect(HELP.roots).toBeTruthy(); expect(SENTENCE_GAMES.roots).toBeTruthy(); });
  it('explore: step a JHS 3 sentence down to its root', () => {
    const c = ctx(); render(<GrammarRoots ctx={c} />);
    fireEvent.click(screen.getByText('Explore the tree'));
    expect(document.querySelectorAll('.gr-node')).toHaveLength(44);
    fireEvent.click(document.querySelector('[data-node="36"]'));
    let guard = 0; while (screen.queryByText(/One step/) && guard++ < 10) fireEvent.click(screen.getByText(/One step/));
    expect(screen.getByText(/Root reached/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Finish 🏁/)); fireEvent.click(screen.getByText(/See my score/));
    expect(c.finish).toHaveBeenCalledWith(1, 1, { title: 'Grammar Roots' });
  });
  it('root detective: 6 questions then a score', () => {
    const c = ctx(); render(<GrammarRoots ctx={c} />);
    fireEvent.click(screen.getByText('Root Detective'));
    for (let k = 0; k < 6; k++) { fireEvent.click(document.querySelectorAll('.gr-opt')[1]); fireEvent.click(screen.getByText(/Next|Finish/)); }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(expect.any(Number), 6, { title: 'Grammar Roots' });
  });
});

describe('🧠 linguist notes', () => {
  it('every pattern has a big idea and a picture, every branch has a note', async () => {
    const { ROOT_IDEA, ROOT_DEEP } = await import('../data/grammarRootsWhy');
    for (const n of ROOT_NODES) { expect(ROOT_IDEA[String(n.id)]?.idea.length, String(n.id)).toBeGreaterThan(60); expect(ROOT_IDEA[String(n.id)]?.pic.length).toBeGreaterThan(20); }
    for (const [c, p] of ROOT_EDGES) expect(ROOT_DEEP[c + '>' + p]?.length, c + '>' + p).toBeGreaterThan(60);
    expect(Object.keys(ROOT_DEEP)).toHaveLength(59);
  });
});
