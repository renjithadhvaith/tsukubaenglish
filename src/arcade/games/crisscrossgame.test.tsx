// @ts-nocheck -- test file
/* ⚔️ Criss Cross Attack screen: setup → question → tap the seat → STOP → a card → Do it → the map moves → next question. */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { CrissCross } from './crisscrossgame';
import { store } from '../lib/core';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {} }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
const wait = (ms: number) => act(() => new Promise(r => setTimeout(r, ms)));
const pool = [{ w: 'park', p: '🌳', j: '公園', group: 'Town' }, { w: 'library', p: '📚', j: '図書館', group: 'Town' }, { w: 'zoo', p: '🦓🦒', j: '動物園', group: 'Town' }];
const ctx = (over = {}) => ({ gid: 'g6', grade: 6, pool, all: pool, sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });

describe('⚔️ Criss Cross Attack', () => {
  it('setup shows how to play, the classroom and the deck; START puts everyone on their feet', async () => {
    store.set('cc.settings', { rows: 3, cols: 4, minutes: 0, off: ['janken', 'pick3', 'people', 'shield', 'reverse', 'corners'] });
    render(<CrissCross ctx={ctx()} />);
    expect(screen.getByText(/How to play/)).toBeInTheDocument(); expect(screen.getByText(/the whole class sits down/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/START/)); await wait(5);
    expect(screen.getAllByRole('button', { name: /standing/ }).length).toBe(12);
    expect(screen.getByText(/What’s this in English/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Show the answer/)); expect(document.querySelector('.cc-ans').textContent).toMatch(/park|library|zoo/);
    /* the student who answered */
    fireEvent.click(screen.getByRole('button', { name: 'Row 2, line 3: standing' })); await wait(5);
    expect(screen.getByText(/Row 2, line 3 answered/)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'p' }); await wait(1300);
    expect(screen.getByText(/Your card is/)).toBeInTheDocument();
    const before = screen.getAllByRole('button', { name: /: standing/ }).length;
    fireEvent.click(screen.getByText(/Do it!/)); await wait(5);
    const after = screen.getAllByRole('button', { name: /: standing/ }).length;
    const standCard = /Stand up/.test(document.querySelector('.cc-pill').textContent);
    if (standCard) expect(after).toBe(before); else expect(after).toBeLessThan(before); /* everyone stands at the start: a sit card seats the beam, a stand card changes nothing */
    fireEvent.keyDown(window, { key: ' ' }); await wait(5);
    expect(screen.getByText(/STOP!/)).toBeInTheDocument(); cleanup(); store.set('cc.settings', null);
  });
  it('bug 13 Nov: STOP before choosing a seat — the seat can still be tapped on the card, round after round', async () => {
    store.set('cc.settings', { rows: 3, cols: 3, minutes: 0, off: ['line', 'cross', 'diag', 'star', 'near', 'corners', 'reverse', 'janken', 'pick3', 'people', 'shield'] }); /* only ROW */
    render(<CrissCross ctx={ctx()} />);
    fireEvent.click(screen.getByText(/START/)); await wait(5);
    for (let round = 1; round <= 3; round++) {
      fireEvent.click(screen.getByLabelText(/STOP! Pick a card/)); await wait(1300);           /* no seat chosen yet */
      expect(screen.getByText(/Tap the seat of the student who answered/)).toBeInTheDocument();
      expect(screen.getByText(/Do it!/).closest('button')).toBeDisabled();
      fireEvent.click(screen.getAllByRole('button', { name: /^Row 2, line 2/ })[0]); await wait(5); /* now tappable on the card */
      expect(screen.getByRole('button', { name: /^Row 2, line 2: .*answered/ })).toBeInTheDocument();
      const pill = document.querySelector('.cc-pill').textContent; fireEvent.click(screen.getByText(/Do it!/)); await wait(5);
      const row2 = [1, 2, 3].map(c => screen.getByRole('button', { name: new RegExp(`^Row 2, line ${c}: (standing|sitting)`) }).getAttribute('aria-label'));
      row2.forEach(l => expect(l).toMatch(/Sit down/.test(pill) ? /sitting/ : /standing/));
      if (screen.queryByText(/Everybody sat down/)) break;
      fireEvent.keyDown(window, { key: ' ' }); await wait(5);
      fireEvent.click(screen.getByRole('button', { name: /^Row 1, line 1/ })); await wait(5);   /* in the question phase it chooses the answerer */
      expect(screen.getByText(/Row 1, line 1 answered/)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^Row 1, line 1/ })); await wait(5);   /* tap again: un-choose */
    }
    cleanup(); store.set('cc.settings', null);
  });
  it('picture questions have 4 choices: the answer + 3 other words with other pictures; wrong is crossed out, right is revealed', async () => {
    const big = [...pool, { w: 'father', p: '👨', j: '父', group: 'Family' }, { w: 'mother', p: '👩', j: '母', group: 'Family' }, { w: 'blue', p: '#1E6FFF', j: '青', group: 'Colors' }, { w: 'fox', p: '🦊', j: 'キツネ', group: 'Animals' }];
    const rec = vi.fn(); store.set('cc.settings', { minutes: 0 });
    render(<CrissCross ctx={ctx({ pool: big, all: big, record: rec })} />);
    fireEvent.click(screen.getByText(/START/)); await wait(5);
    const opts = [...document.querySelectorAll('.cc-opt')]; expect(opts.length).toBe(4);
    const words = opts.map(o => o.textContent.slice(1)); expect(new Set(words).size).toBe(4);
    /* the question shows the answer's picture: an emoji, a clay picture (data-vocab) or a colour swatch */
    const q = document.querySelector('.cc-qpic'); const html = q ? q.outerHTML.toLowerCase() : '';
    const rgb = (h: string) => /^#[0-9a-f]{6}$/i.test(h) ? `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})` : '\u0000';
    const right = q ? big.find(it => words.includes(it.w) && (q.querySelector(`[data-vocab="${it.w}"]`) || q.textContent.includes(it.p) || html.includes(it.p.toLowerCase()) || html.includes(encodeURIComponent(it.p).toLowerCase()) || html.includes(rgb(it.p)))) : null;
    expect(right).toBeTruthy();
    const wrongBtn = opts.find(o => o.textContent.slice(1) !== right.w); fireEvent.click(wrongBtn); await wait(5);
    expect(wrongBtn.className).toMatch(/no/); expect(wrongBtn).toBeDisabled(); expect(document.querySelector('.cc-ans')).toBeNull();
    fireEvent.click(opts.find(o => o.textContent.slice(1) === right.w)); await wait(5);
    expect(document.querySelector('.cc-opt.ok').textContent).toContain(right.w); expect(document.querySelector('.cc-ans').textContent).toContain(right.w);
    expect(rec).toHaveBeenCalledWith(right.w, false); /* one wrong try first */
    cleanup(); store.set('cc.settings', null);
  });
  it('without unit words it is the teacher who asks; the seat map can be turned off', async () => {
    store.set('cc.settings', { map: false, minutes: 0, off: ['janken', 'pick3'] });
    render(<CrissCross ctx={ctx({ pool: [] })} />);
    fireEvent.click(screen.getByText(/START/)); await wait(5);
    expect(screen.getByText(/Teacher asks a question/)).toBeInTheDocument(); expect(screen.queryByRole('grid', { name: 'Seat map' })).toBeNull();
    fireEvent.click(screen.getByLabelText(/STOP! Pick a card/)); await wait(1300);
    expect(screen.getByText(/Next question/)).toBeInTheDocument(); cleanup(); store.set('cc.settings', null);
  });
  it('everyone seated = the class wins', async () => {
    store.set('cc.settings', { rows: 2, cols: 2, minutes: 0, off: ['row', 'line', 'cross', 'diag', 'near', 'corners', 'reverse', 'janken', 'pick3', 'people', 'shield'] }); /* only STAR ATTACK (sit) is left */
    render(<CrissCross ctx={ctx()} />);
    fireEvent.click(screen.getByText(/START/)); await wait(5);
    fireEvent.click(screen.getByRole('button', { name: 'Row 1, line 1: standing' }));
    fireEvent.keyDown(window, { key: 'P' }); await wait(1300);
    expect(screen.getByText('STAR ATTACK!')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Enter' }); await wait(1100);
    expect(screen.getByText(/Everybody sat down/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Finish/)); cleanup(); store.set('cc.settings', null);
  });
});
