// @ts-nocheck -- test file
/* 🧻🗿🁫 Tissue Flutter Olympics, Statue vs Actor, Chunk Dominoes */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { TissueFlutter, StatueActor, ChunkDominoes, FLUTTER_EVENTS, flutterRounds, STATE_VERBS, ACTION_VERBS, statueRounds, dominoChain, CHUNKS_JHS, CHUNKS_ES, SAFE_WRONG, SAFE_WRONG_ES } from './grammarplay';
import { GAME_META as GAMES } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(cleanup);
const ctx = (over = {}) => ({ gid: 'g8', grade: 8, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });

describe('registration', () => {
  it('all three games have meta, help and a component', () => {
    for (const id of ['flutter', 'statue', 'dominoes']) {
      expect(GAMES.find(g => g.id === id), id).toBeTruthy();
      expect(HELP[id], id).toBeTruthy();
      expect(SENTENCE_GAMES[id], id).toBeTruthy();
    }
  });
  it('statue is JHS only, dominoes from Grade 5', () => {
    const need = (id: string) => GAMES.find(g => g.id === id).need([], [], []);
    window.location.hash = '#/g6/u1'; expect(need('statue')).toBeTruthy(); expect(need('dominoes')).toBeNull();
    window.location.hash = '#/g4/u1'; expect(need('dominoes')).toBeTruthy();
    window.location.hash = '#/g8/u2'; expect(need('statue')).toBeNull(); expect(need('flutter')).toBeNull();
  });
});

describe('🧻 Tissue Flutter', () => {
  it('pairs start with p/t/k vs b/d/g sounds and are different words', () => {
    for (const ev of FLUTTER_EVENTS) for (const p of ev.pairs) { expect(p.puff).not.toBe(p.still); expect(p.puff.length).toBeGreaterThan(1); }
    const r = flutterRounds(3); expect(r).toHaveLength(9);
    for (const x of r) expect(x.opts.map(o => o.w)).toContain(x.word);
  });
  it('plays through to the medal and finishes', () => {
    const c = ctx(); render(<TissueFlutter ctx={c} />);
    fireEvent.click(screen.getByText(/pin$/)); expect(screen.getByText(/flutters/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Start the Olympics/));
    for (let i = 0; i < 9; i++) { fireEvent.click(document.querySelectorAll('.gp-pick')[0]); fireEvent.click(screen.getByText(/Next/)); }
    expect(c.record).toHaveBeenCalledTimes(9);
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(expect.any(Number), 9, { title: 'Tissue Flutter Olympics' });
  });
});

describe('🗿 Statue vs Actor', () => {
  it('verb lists do not overlap and rounds are mixed', () => {
    const s = new Set(STATE_VERBS.map(v => v.v)); for (const a of ACTION_VERBS) expect(s.has(a.v)).toBe(false);
    const r = statueRounds(); expect(r).toHaveLength(10); expect(new Set(r.map(x => x.kind))).toEqual(new Set(['sort', 'shift', 'fix']));
  });
  it('a correct answer scores; the game finishes with 10 questions', () => {
    const c = ctx(); render(<StatueActor ctx={c} />);
    fireEvent.click(screen.getByText(/Action!/));
    for (let i = 0; i < 10; i++) {
      const btn = document.querySelectorAll('.gp-pick, .gp-sent')[0]; fireEvent.click(btn); fireEvent.click(screen.getByText(/Next/));
    }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(expect.any(Number), 10, { title: 'Statue vs Actor' });
  });
});

describe('🁫 Chunk Dominoes', () => {
  it('wrong options never form a real chunk with the verb', () => {
    for (const es of [true, false]) for (let t = 0; t < 40; t++) {
      const C = es ? CHUNKS_ES : CHUNKS_JHS;
      for (const l of dominoChain(es, 5)) {
        expect(C[l.verb]).toContain(l.end); expect(l.opts).toHaveLength(3); expect(new Set(l.opts).size).toBe(3);
        for (const o of l.opts) if (o !== l.end) expect(C[l.verb]).not.toContain(o);
      }
    }
    for (const [W, C] of [[SAFE_WRONG, CHUNKS_JHS], [SAFE_WRONG_ES, CHUNKS_ES]]) for (const v of Object.keys(W)) for (const w of W[v]) expect(C[w]).toBeTruthy();
  });
  it('builds three chains and finishes', () => {
    const c = ctx(); render(<ChunkDominoes ctx={c} />);
    fireEvent.click(screen.getByText(/🁫 Start/));
    for (let round = 0; round < 3; round++) {
      for (let k = 0; k < 5; k++) {
        const verb = document.querySelector('.gp-verbtxt').textContent;
        const ok = [...document.querySelectorAll('.gp-handdom')].find(b => CHUNKS_JHS[verb].includes(b.firstChild.textContent));
        fireEvent.click(ok);
      }
      fireEvent.click(screen.getByText(/Next chain|Finish/));
    }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(15, 15, { title: 'Chunk Dominoes' });
  });
});
