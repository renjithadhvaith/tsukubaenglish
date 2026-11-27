// @ts-nocheck -- test file
/* 🐛 Bug Zoo: 20 bugs from the Misconception Map, spot → name → fix → free */
import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { BugZoo, BUGS, nameOptions, mysteryOf, loadFree } from './bugzoo';
import { NODE } from './grammarroots';
import { store } from '../lib/core';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(cleanup);
beforeEach(() => store.set('bugzoo.free', []));
const ctx = (over = {}) => ({ gid: 'g8', grade: 8, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });

describe('🐛 the bugs', () => {
  it('has MIS-01 to MIS-20, each with a real bug word, a different fix, a Grammar Roots box and (if given) a real mystery', () => {
    expect(BUGS.map(b => b.id)).toEqual(Array.from({ length: 20 }, (_, i) => 'MIS-' + String(i + 1).padStart(2, '0')));
    for (const b of BUGS) {
      const w = b.bad.split(' ');
      for (const i of b.spot) expect(w[i], b.id).toBeTruthy();
      expect(b.good).not.toBe(b.bad); expect(b.wrong).not.toBe(b.good);
      expect(NODE.get(b.box), b.id).toBeTruthy();
      if (b.mystery) expect(mysteryOf(b), b.id).toBeTruthy();
      const o = nameOptions(b); expect(o).toContain(b.kind); expect(new Set(o).size).toBe(3);
    }
  });
  it('is registered', () => { expect(GAME_META.find(g => g.id === 'bugzoo')).toBeTruthy(); expect(HELP.bugzoo).toBeTruthy(); expect(SENTENCE_GAMES.bugzoo).toBeTruthy(); });
});

describe('🐛 freeing a bug', () => {
  it('spot → name → fix sets the bug free and remembers it', () => {
    const c = ctx(); render(<BugZoo ctx={c} />);
    expect(document.querySelectorAll('.bz-jar').length).toBe(15);
    fireEvent.click(screen.getByLabelText(/Backpack Ant/));
    const b = BUGS.find(x => x.id === 'MIS-08');
    fireEvent.click(screen.getByText('to', { selector: 'button' })); // wrong word first: a hint appears
    expect(screen.getByText(/💭/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('went', { selector: 'button' }));
    fireEvent.click(screen.getByText(b.kind));
    fireEvent.click(screen.getByText(b.good));
    expect(screen.getByText(/Remember/)).toBeInTheDocument();
    expect(loadFree()).toContain('MIS-08');
    fireEvent.click(screen.getByText(/Back to the zoo/));
    expect(screen.getByText(/bugs freed/).parentElement.textContent).toMatch(/^1/);
    fireEvent.click(screen.getByText(/Finish 🏁/)); expect(c.finish).toHaveBeenCalledWith(2, 3, { title: 'Bug Zoo' });
  });
  it('elementary shelf for Grades 3–6', () => {
    render(<BugZoo ctx={ctx({ grade: 5 })} />);
    expect(document.querySelectorAll('.bz-jar').length).toBe(6);
  });
});
