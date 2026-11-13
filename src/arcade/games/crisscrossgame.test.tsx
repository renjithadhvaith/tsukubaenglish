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
    fireEvent.click(screen.getByText('👀 Answer')); expect(document.querySelector('.cc-ans').textContent).toMatch(/park|library|zoo/);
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
