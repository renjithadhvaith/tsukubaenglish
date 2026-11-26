// @ts-nocheck -- test file
/* 🐽 Bug Hunt: sniff your own writing, the right jars light up, fixed bugs fly away */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { BugHunt, EXAMPLES } from './bughunt';
import { BugZoo } from './bugzoo';
import { sniff } from './bugsniff';
import { GAME_META } from './meta';
import { HELP } from './help';
import { SENTENCE_GAMES } from './sentences';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {}, sayPackOnly: (_t, end) => { end(); return () => {}; } }));
vi.mock('../lib/sfx', () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));
afterEach(() => { cleanup(); vi.useRealTimers(); });
const ctx = (over = {}) => ({ gid: 'g8', grade: 8, pool: [], all: [], sents: [], choice: 'pic', tv: true, relax: false, speech: false, color: '#f00', finish: vi.fn(), record: vi.fn(), ...over });
const type = (t: string) => fireEvent.change(screen.getByLabelText(/My writing/), { target: { value: t } });
const sniffNow = () => { fireEvent.click(screen.getByText('👃 Sniff it!')); act(() => { vi.advanceTimersByTime(1200); }); };

describe('🐽 Bug Hunt', () => {
  it('is registered and reachable from the Bug Zoo', () => {
    expect(GAME_META.find(g => g.id === 'bughunt')).toBeTruthy(); expect(HELP.bughunt).toBeTruthy(); expect(SENTENCE_GAMES.bughunt).toBeTruthy();
    render(<BugZoo ctx={ctx()} />);
    fireEvent.click(screen.getByText('🐽 Check my own writing'));
    expect(screen.getByText('🐽 Bug Hunt')).toBeInTheDocument();
    fireEvent.click(screen.getByText('🫙 Back to the zoo'));
    expect(screen.getByText('🐛 Bug Zoo')).toBeInTheDocument();
  });
  it('every example except the clean one has a bug to find', () => {
    expect(EXAMPLES.filter(e => sniff(e).length === 0)).toEqual(['Yesterday I visited my grandmother. We cooked curry together.']);
  });
  it('lights up the right jars, marks the words, and the fixed bug flies away', () => {
    vi.useFakeTimers();
    const c = ctx(); render(<BugHunt ctx={c} />);
    expect(document.querySelectorAll('.bz-jar').length).toBe(20);
    type('My sister like cats. She have three cat.');
    sniffNow();
    const lit = [...document.querySelectorAll('.bz-jar.is-lit')].map(j => j.getAttribute('aria-label'));
    expect(lit.some(l => /Buzzless Bee/.test(l))).toBe(true);
    expect(lit.some(l => /Missing-S Snake/.test(l))).toBe(true);
    expect([...document.querySelectorAll('.bh-mark')].map(m => m.textContent)).toEqual(['like🐝', 'have🐝', 'cat🐍']);
    expect(screen.getAllByText(/Maybe try/).length).toBe(2);
    type('My sister likes cats. She has three cats.');
    sniffNow();
    expect(screen.getByText(/No bugs sniffed/)).toBeInTheDocument();
    expect(screen.getByText(/2 bugs flew away/)).toBeInTheDocument();
    expect(document.querySelectorAll('.bz-jar.is-lit').length).toBe(0);
    expect(c.record).toHaveBeenCalledWith('bug hunt', true);
  });
  it('“Practise this bug” opens its Bug Zoo case', () => {
    vi.useFakeTimers();
    render(<BugHunt ctx={ctx()} />);
    type('Did you went to Tokyo?'); sniffNow();
    fireEvent.click(screen.getByText('🫙 Practise this bug'));
    expect(screen.getByText(/Tap the word where the bug is hiding/)).toBeInTheDocument();
  });
  it('an example chip fills the box', () => {
    render(<BugHunt ctx={ctx()} />);
    fireEvent.click(screen.getByText(EXAMPLES[1]));
    expect(screen.getByLabelText(/My writing/).value).toBe(EXAMPLES[1]);
  });
});
