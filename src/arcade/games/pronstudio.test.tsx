// @ts-nocheck
/* 🗣️ Pronunciation Studio + 👻🛂🍣 Katakana Trap games */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { syllables, tokens, splitSentences, parseFix, moraCount, ruleCount } from '../lib/syllables';
import { PronStudio, reportHtml, topWords, WordLookup } from './pronstudio';
import { GhostBusters, ghostTiles, GHOSTS, CUSTOMS, SUSHI, sushiRounds, KatakanaCustoms, SushiTrain } from './katakanatraps';
import { GAME_META } from './meta';
import { SENTENCE_GAMES } from './sentences';

const ctx = (o = {}) => ({ gid: 'g7', grade: 7, pool: [], all: [], sents: ['I played tennis yesterday.', 'It was exciting.'], choice: 'pic', tv: false, relax: false, speech: false, color: '', finish: vi.fn(), record: vi.fn(), ...o });
const split = (w: string) => { const s = syllables(w)!; return s.parts.join('/') + ':' + s.n + ':' + s.stress; };

describe('🔤 syllables', () => {
  it('uses the dictionary, endings and capitals', () => {
    expect(split('beautiful')).toBe('beau/ti/ful:3:0');
    expect(split('tennis')).toBe('ten/nis:2:0');
    expect(syllables('played')!.n).toBe(1);
    expect(syllables('wanted')!.n).toBe(2);
    expect(syllables('watches')!.n).toBe(2);
    expect(syllables('running')!.parts.join('/')).toBe('run/ning');
    expect(syllables('Japanese')!.parts.join('')).toBe('Japanese'); // capitals kept
    expect(syllables("I'm")!.n).toBe(1);
    expect(syllables("didn't")!.n).toBe(2);
  });
  it('spelling rules for unknown words always spell the word', () => {
    for (const w of ['dangerous', 'boxes', 'festival', 'smartphone', 'Tsukuba', 'rhythm', 'strengths', 'chocolate']) {
      const s = syllables(w)!; expect(s.parts.join('')).toBe(w); expect(s.n).toBe(s.parts.length); expect(s.n).toBeGreaterThan(0);
    }
    expect(ruleCount('boxes')).toBe(2); expect(ruleCount('make')).toBe(1);
  });
  it('teacher fixes win', () => {
    expect(parseFix('to.MA.to', 'tomato')!.stress).toBe(1);
    expect(parseFix('tom.ato.x', 'tomato')).toBeNull();
    expect(syllables('tomato', { tomato: 'to.MA.to' })!.src).toBe('teacher');
  });
  it('sentences, tokens, katakana beats', () => {
    expect(splitSentences('Hi, Ken. How are you?\nI like dogs!')).toEqual(['Hi, Ken.', 'How are you?', 'I like dogs!']);
    const t = tokens('"Hello," said Ken.'); expect(t[0].pre).toBe('"'); expect(t[0].word).toBe('Hello'); expect(t[0].post).toBe(',"');
    expect(tokens('the cat')[0].fn).toBe(true);
    expect(moraCount('デスク')).toBe(3); expect(moraCount('チョコレート')).toBe(5);
  });
});

describe('🗣️ Studio', () => {
  it('students can practise the unit sentences with no saved set, and count beats', () => {
    window.location.hash = '#/g7/u3/pron';
    const c = ctx(); render(<PronStudio ctx={c} />);
    expect(screen.getByText(/Pronunciation Studio/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Beat Count/));
    fireEvent.click(screen.getByText(/Fill the rest with 1/));
    fireEvent.click(screen.getByText(/Check all/));
    expect(screen.getByText(/correct beat counts/)).toBeInTheDocument();
    expect(c.record).toHaveBeenCalled();
  });
  it('beat count can count down and reset; peer listen starts with the whole class', () => {
    window.location.hash = '#/g7/u3/pron';
    render(<PronStudio ctx={ctx()} />);
    fireEvent.click(screen.getByText(/Beat Count/));
    const w = document.querySelectorAll('.ps-count')[0];
    fireEvent.click(w); fireEvent.click(w); expect(w.textContent).toContain('2');
    fireEvent.click(screen.getByRole('button', { name: /Count down/ })); fireEvent.click(w); expect(w.textContent).toContain('1');
    fireEvent.click(screen.getByText(/Reset all/)); expect(w.textContent).toContain('?');
    fireEvent.click(screen.getByText(/Peer Listen/));
    expect(screen.getByText(/Whole class/).className).toContain('on');
    expect(screen.getByText(/Start the presentation/)).not.toBeDisabled(); expect(screen.getByText(/Presentation/, { selector: 'button' }).className).toContain('on');
  });
  it('word lookup shows beats and stress and writes a feedback sentence', () => {
    const set = { id: 'a', g: 'g7', u: 'u3', title: 'T', lines: ['We watched beautiful sunsets.'], fix: {}, at: 0 };
    const onAdd = vi.fn(); render(<WordLookup set={set} tally={{}} onAdd={onAdd} />);
    fireEvent.change(screen.getByPlaceholderText(/Type a word/), { target: { value: 'beautiful' } });
    expect(screen.getByText(/strong:/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Add to the wish/));
    expect(onAdd).toHaveBeenCalledWith('wish', expect.stringContaining('BEAU-ti-ful: 3 beats'));
  });
  it('report lists taps and fix-first words', () => {
    const set = { id: 'a', g: 'g7', u: 'u3', title: 'T', lines: ['I played tennis.'], fix: {}, at: 0 };
    const rounds = [{ speaker: 'No. 5', tally: { '0:1': { ends: 2 } }, votes: { '😀': 3 }, stars: 'Clear voice', wish: 'played', names: 'Yui', at: 0 }];
    expect(topWords(set, rounds[0].tally)[0]).toMatchObject({ word: 'played', sum: 2 });
    const h = reportHtml(set, rounds); expect(h).toContain('No. 5'); expect(h).toContain('🔚2'); expect(h).toContain('Clear voice');
  });
});

describe('👻🛂🍣 katakana traps', () => {
  it('ghost letters remove to the real word', () => {
    for (const g of GHOSTS) { const t = ghostTiles(g.g); expect(t.filter(x => !x.ghost).map(x => x.c).join('')).toBe(g.w); expect(t.some(x => x.ghost)).toBe(true); }
  });
  it('data is sound', () => {
    for (const c of CUSTOMS) expect(c.syl.split('.').join('').toLowerCase()).toBe(c.en.toLowerCase());
    for (const ev of SUSHI) for (const p of ev.pairs) expect(p.a).not.toBe(p.b);
    const r = sushiRounds(10); expect(r).toHaveLength(10); r.forEach(x => expect(x.plates.map(p => p.w)).toContain(x.word));
  });
  it('games start and are registered', () => {
    for (const [C, b] of [[GhostBusters, /Start busting/], [KatakanaCustoms, /Open the gate/], [SushiTrain, /Start the train/]] as any) {
      const { unmount } = render(<C ctx={ctx()} />); fireEvent.click(screen.getByText(b)); unmount();
    }
    for (const id of ['pron', 'ghostbust', 'customs', 'sushi']) { expect(GAME_META.find(m => m.id === id)).toBeTruthy(); expect(SENTENCE_GAMES[id]).toBeTruthy(); }
  });
});
