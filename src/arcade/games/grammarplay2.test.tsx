// @ts-nocheck -- test file
/* 🕵️🚂🎚️🔍📦 Grammar Detective, Tense Time Machine, Polite-o-Meter, Mystery Doer, Classroom Courier */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { GrammarDetective, TenseTimeMachine, PoliteMeter, MysteryDoer, ClassroomCourier, detectiveCases, timeRounds, STOPS, TIME_SENTS, LADDERS, LISTENERS, DOER_CASES, courierRounds } from './grammarplay2';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(cleanup);
const ctx = (over = {}) => ({ gid: 'g8', grade: 8, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });
const IDS = ['detective', 'timetrain', 'politemeter', 'doer', 'courier'];

describe('registration', () => {
  it('every game has meta, help and a component', () => {
    for (const id of IDS) { expect(GAME_META.find(g => g.id === id), id).toBeTruthy(); expect(HELP[id], id).toBeTruthy(); expect(SENTENCE_GAMES[id], id).toBeTruthy(); }
  });
  it('grade limits', () => {
    const need = (id: string) => GAME_META.find(g => g.id === id).need([], [], []);
    window.location.hash = '#/g6/u1';
    expect(need('detective')).toBeTruthy(); expect(need('timetrain')).toBeTruthy(); expect(need('doer')).toBeTruthy();
    expect(need('politemeter')).toBeNull(); expect(need('courier')).toBeNull();
    window.location.hash = '#/g4/u1'; expect(need('courier')).toBeTruthy();
    window.location.hash = '#/g9/u2'; for (const id of IDS) expect(need(id)).toBeNull();
  });
});

describe('data', () => {
  it('detective puts this unit’s cases first', () => {
    window.location.hash = '#/g9/u2';
    const c = detectiveCases(4); expect(c).toHaveLength(4);
    expect(c[0].relatedUnits.some(u => u.gid === 'g9' && u.uid === 'u2')).toBe(true);
    for (const d of c) { expect(d.thinkOptions.filter(o => o.isBest)).toHaveLength(1); expect(d.transferOptions.filter(o => o.isBest)).toHaveLength(1); }
  });
  it('time train uses every stop', () => {
    const r = timeRounds(8); expect(r).toHaveLength(8);
    for (const st of STOPS) expect(r.some(x => x.stop === st.id)).toBe(true);
    expect(new Set(TIME_SENTS.map(t => t.s)).size).toBe(TIME_SENTS.length);
  });
  it('polite data: ladders unique, listeners include their best answer', () => {
    for (const L of LADDERS) expect(new Set(L.steps).size).toBe(L.steps.length);
    for (const L of LISTENERS) expect(L.opts).toContain(L.best);
  });
  it('mystery doer: clues clear everyone except the doer', () => {
    for (const c of DOER_CASES) {
      const out = new Set(c.clues.map(x => x.out).filter(Boolean));
      expect(c.suspects.map(s => s[0]).filter(n => !out.has(n))).toEqual([c.doer]);
      expect(c.solved).toContain(c.doer);
    }
  });
  it('courier: bring when the parcel comes to the speaker, take when it leaves', () => {
    for (let t = 0; t < 20; t++) for (const r of courierRounds(8)) {
      expect(r.from.id).not.toBe(r.dest.id);
      if (r.verb === 'bring') expect(r.speaker.id).toBe(r.dest.id); else expect(r.speaker.id).toBe(r.from.id);
      expect(r.s).toMatch(new RegExp('^Please ' + r.verb + ' '));
    }
  });
});

describe('play-through', () => {
  it('🕵️ detective', () => {
    window.location.hash = '#/g9/u1';
    const c = ctx(); render(<GrammarDetective ctx={c} />);
    fireEvent.click(screen.getByText(/Open case 1/));
    for (let k = 0; k < 8; k++) { fireEvent.click(document.querySelectorAll('.gp-sent')[0]); fireEvent.click(screen.getByText(/New case|Next case|Finish/)); }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(expect.any(Number), 8, { title: 'Grammar Detective' });
  });
  it('🚂 time train', () => {
    const c = ctx(); render(<TenseTimeMachine ctx={c} />);
    fireEvent.click(screen.getByText(/All aboard/));
    for (let k = 0; k < 8; k++) {
      const s = document.querySelector('.gp-ticket').textContent.replace(/^🎫 | 🔊$/g, '');
      const stop = TIME_SENTS.find(t => t.s === s).stop;
      fireEvent.click(document.querySelectorAll('.gp-stop')[STOPS.findIndex(x => x.id === stop)]); fireEvent.click(screen.getByText(/Next/));
    }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(8, 8, { title: 'Tense Time Machine' });
  });
  it('🎚️ polite-o-meter', () => {
    const c = ctx(); render(<PoliteMeter ctx={c} />);
    fireEvent.click(screen.getByText(/🎚️ Start/));
    for (let k = 0; k < 2; k++) {
      const L = LADDERS.find(l => document.body.textContent.includes(l.want));
      for (const s of L.steps) fireEvent.click(screen.getByText(s, { exact: false, selector: 'button' }));
      fireEvent.click(screen.getByText(/Next/));
    }
    for (let k = 0; k < 3; k++) {
      const L = LISTENERS.find(l => document.body.textContent.includes(l.to));
      fireEvent.click(screen.getByText(L.best)); fireEvent.click(screen.getByText(/Next/));
    }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(5, 5, { title: 'Polite-o-Meter' });
  });
  it('🔍 mystery doer', () => {
    const c = ctx(); render(<MysteryDoer ctx={c} />);
    fireEvent.click(screen.getByText(/Start the case/));
    for (let k = 0; k < 3; k++) {
      while (screen.queryByText(/Next clue/)) fireEvent.click(screen.getByText(/Next clue/));
      const cs = DOER_CASES.find(x => document.body.textContent.includes(x.crime));
      fireEvent.click(screen.getByText(cs.doer, { selector: 'b' }).closest('button')); fireEvent.click(screen.getByText(/Next ➜/));
    }
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(3, 3, { title: 'Mystery Doer' });
  });
  it('📦 courier', () => {
    const c = ctx(); render(<ClassroomCourier ctx={c} />);
    fireEvent.click(screen.getByText(/Start delivering/));
    for (let k = 0; k < 8; k++) { fireEvent.click(document.querySelectorAll('.gp-pick')[0]); fireEvent.click(screen.getByText(/Next/)); }
    expect(c.record).toHaveBeenCalledTimes(8);
    fireEvent.click(screen.getByText(/See my score/)); expect(c.finish).toHaveBeenCalledWith(expect.any(Number), 8, { title: 'Classroom Courier' });
  });
});
