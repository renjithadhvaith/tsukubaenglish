// @ts-nocheck -- test file
/* 🕵️ Mystery on Tom's Street: alibis, clues, the truth (have been -ing) and catching the liar */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { TomStreet, TOM_CASES, truthOptions } from './tomcase';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(cleanup);
const ctx = (over = {}) => ({ gid: 'g9', grade: 9, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });

describe('🕵️ the cases', () => {
  it('each case has 4 suspects, exactly one liar, and every alibi and truth uses have been + -ing', () => {
    for (const c of TOM_CASES) {
      expect(c.suspects).toHaveLength(4); expect(c.suspects.filter(s => s.liar)).toHaveLength(1);
      for (const s of c.suspects) { expect(s.alibi).toMatch(/^I’ve been \w+ing/); expect(s.truth).toMatch(/^(He|She)’s been \w+ing/); }
    }
  });
  it('options: three different choices including the truth; the liar also gets their own alibi as a trap', () => {
    for (let t = 0; t < 30; t++) for (const c of TOM_CASES) for (const s of c.suspects) {
      const o = truthOptions(c, s); expect(o).toHaveLength(3); expect(new Set(o).size).toBe(3); expect(o).toContain(s.truth);
      if (s.liar) expect(o.some(x => x.includes(s.alibi.replace(/^I’ve been /, '').split(' ')[0]))).toBe(true);
      expect(o.join(' ')).not.toMatch(/\bmy\b/);
    }
  });
  it('is registered (junior high only)', () => {
    const m = GAME_META.find(g => g.id === 'tomstreet'); expect(m).toBeTruthy(); expect(HELP.tomstreet).toBeTruthy(); expect(SENTENCE_GAMES.tomstreet).toBeTruthy();
    window.location.hash = '#/g6/u1'; expect(m.need([], [], [])).toBeTruthy(); window.location.hash = '#/g9/u2'; expect(m.need([], [], [])).toBeNull();
  });
});

describe('🕵️ playing', () => {
  it('solves all three cases with a perfect score', () => {
    const c = ctx(); render(<TomStreet ctx={c} />);
    fireEvent.click(screen.getByText(/Start the investigation/));
    for (let k = 0; k < 3; k++) {
      const cs = TOM_CASES.find(x => document.body.textContent.includes(x.title));
      cs.suspects.forEach(s => {
        fireEvent.click(screen.getByLabelText('Visit ' + s.who));
        fireEvent.click(screen.getByText(/Look closer/));
        fireEvent.click(screen.getByText(s.truth, { selector: 'button' }));
      });
      const liar = cs.suspects.find(s => s.liar);
      fireEvent.click(screen.getAllByText(liar.who, { selector: 'button.tc-sus, button.tc-sus *' }).map(e => e.closest('button'))[0]);
      expect(screen.getByText(/You caught them/)).toBeInTheDocument();
      fireEvent.click(screen.getByText(/Next case|Finish/));
    }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(15, 15, { title: 'Mystery on Tom’s Street' });
  });
});
