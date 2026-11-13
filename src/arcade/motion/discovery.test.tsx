// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🔍 Guided Discovery on the My Game Cinema screen — the acceptance flow on an analysed game with a verified missed
   opportunity (11.Nb4?, missing the bishop fork 11.Bxc6+):
   replay → automatic stop → event card → explore → demonstration on the same board → actual position → glowing clues →
   wrong tap (does not count) → exit keeps the clues and keeps the lock → come back, progress restored → all clues →
   understanding check → Continue → the replay goes on with the REAL moves; the PGN and Chess Mastery are untouched.
   Plus: the flipped board for Black (glows on the right squares), and revisiting a finished discovery. */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { GameCinema } from './GameCinema';
import { analyseGame } from '../games/radarBatch';
import { loadBook } from '../games/radarMastery';
import { loadDiscovery } from './cinemaInsights';
import { cinemaFromArch, findMoments, prepareDetails } from './cinemaStory';
import { buildDiscoveries, requiredTargets } from './guidedDiscovery';
import { FORKGAME, TRAP } from './discoveryFixtures';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {} }));
vi.mock('../lib/sfx', () => ({ sfx: { good: () => {}, bad: () => {}, tick: () => {}, win: () => {} } }));
const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const K = k => 'radar.s.g7-1-12.' + k;
const wait = (ms: number) => act(() => new Promise(r => setTimeout(r, ms)));
const sq = (s: string) => document.querySelector(`[data-sq="${s}"]`) as HTMLElement;
const count = () => document.querySelector('.gd-count')?.textContent;
let FW, TB;
beforeAll(async () => { FW = await analyseGame(FORKGAME, 'w', { gid: 'fork', date: '2026.11.10' }); TB = await analyseGame(TRAP, 'b', { gid: 'trapb', date: '2026.11.02' }); }, 90000);
const seeded = (A, gid) => { const S = mem(); S.set(K('archive'), [A.arch]); S.set(K('mistakes'), A.recs); S.set(K('glog'), [{ gid, d: '2026.11.10', at: 1 }]); return S; };
const openWhole = async (S, title: RegExp) => {
  render(<GameCinema K={K} store={S} owner={{ kind: 'student', label: '中1-1 12番' }} onBack={() => {}} />);
  fireEvent.click(screen.getByLabelText(title)); await screen.findByRole('navigation', { name: 'Chapters' }, { timeout: 20000 });
  fireEvent.click(screen.getByRole('button', { name: /Whole game/ })); await wait(10);
};
/* the replay plays on, step by step, until it stops by itself */
const playToStop = async () => { for (let i = 0; i < 120 && !document.querySelector('.gd-gate'); i++) { const n = screen.getByLabelText('Next step'); if (n.disabled) break; fireEvent.click(n); await wait(1); } };

describe('🔍 Guided Discovery in My Game Cinema', () => {
  it('acceptance: stop, explore, demonstrate, tap every clue, check, continue the real game', async () => {
    const S = seeded(FW, 'fork'); const archBefore = JSON.stringify(S.get(K('archive'), []));
    await openWhole(S, /^Watch Renji vs Haruto/);
    await playToStop();
    /* 3–4: the replay stopped by itself at the missed opportunity, on the position BEFORE 11.Nb4 */
    const gate = screen.getByRole('region', { name: 'Learning event' }); expect(gate.textContent).toMatch(/Tsunagi has spotted something!/); expect(gate.textContent).toMatch(/11\. Nb4 — Missed opportunity/);
    expect(sq('d5').getAttribute('aria-label')).toBe('d5 white knight'); expect(sq('b4').getAttribute('aria-label')).toBe('b4');
    /* 🔒 nothing can pass it: play, next step, next move, next chapter, the chapter strip, a later timeline marker */
    expect(screen.getByLabelText(/Play \(locked/)).toBeDisabled(); expect(screen.getByLabelText('Next step')).toBeDisabled(); expect(screen.getByLabelText('Next move')).toBeDisabled(); expect(screen.getByLabelText('Next chapter')).toBeDisabled();
    expect(screen.getByText(/1\. 🎬 The opening/).closest('button')).toBeDisabled();
    fireEvent.click(screen.getAllByLabelText(/Nxc6: Tactical combination/)[0]); await wait(5);
    expect(screen.getByText(/First explore 11\. Nb4/)).toBeInTheDocument(); expect(sq('b4').getAttribute('aria-label')).toBe('b4');
    /* 5–7: explore → the same board becomes the teaching surface; Tsunagi introduces the idea */
    fireEvent.click(screen.getByRole('button', { name: /Explore this position/ })); await wait(5);
    expect(screen.getByRole('complementary', { name: 'Guided discovery' })).toBeInTheDocument(); expect(screen.getByRole('grid', { name: 'Discovery board' })).toBeInTheDocument();
    expect(document.querySelector('.lt-bubble').textContent).toMatch(/Wait! There was something important/);
    expect(document.querySelector('.lt-wrap.gd-on')).toBeTruthy();
    /* 8–9: the demonstration (its own clock) — skip to the end of it: the board is back on the actual position */
    fireEvent.click(screen.getByRole('button', { name: /Skip to the clues/ })); await wait(5);
    expect(document.querySelector('.gd-badge').textContent).toMatch(/ACTUAL GAME · before 11\. Nb4/);
    expect(sq('a4').getAttribute('aria-label')).toBe('a4 white bishop'); expect(sq('c6').getAttribute('aria-label')).toBe('c6 black knight');
    /* 10: the key piece glows (a halo on its square + the outline on the piece itself) */
    expect([...document.querySelectorAll('.gd-g.gd-on')].map(e => e.getAttribute('data-glow-sq'))).toEqual(['a4']);
    expect(document.querySelector('.lt-pc[data-glow="on"]')).toBeTruthy();
    expect(screen.getByText(/Your turn!/)).toBeInTheDocument(); expect(count()).toBe('0 / 4');
    /* a wrong tap never counts; a clue of a later stage does not count yet */
    fireEvent.click(sq('h3')); await wait(2); expect(document.querySelector('.lt-bubble').textContent).toMatch(/Not quite\. Look at the glowing pieces again/); expect(count()).toBe('0 / 4');
    expect(document.querySelector('.gd-g.gd-miss')).toBeTruthy();
    fireEvent.click(sq('e8')); await wait(2); expect(count()).toBe('0 / 4');
    /* 11–12: the first clue */
    fireEvent.click(sq('a4')); await wait(2); expect(count()).toBe('1 / 4'); expect(document.querySelector('.lt-bubble').textContent).toMatch(/Exactly! This bishop is the key/);
    expect(document.querySelector('.gd-g.gd-found').getAttribute('data-glow-sq')).toBe('a4'); expect(document.querySelector('.gd-g.gd-on').getAttribute('data-glow-sq')).toBe('e8');
    /* safe exit: the clue is kept, the event is NOT done, the replay stays locked */
    fireEvent.click(screen.getByRole('button', { name: /Exit discovery/ })); await wait(5);
    expect(screen.queryByRole('complementary', { name: 'Guided discovery' })).toBeNull(); expect(screen.getByRole('region', { name: 'Learning event' }).textContent).toMatch(/1\/4 clues found/);
    expect(loadDiscovery(S, K, 'fork')['missed-20']).toMatchObject({ done: 0 }); expect(loadDiscovery(S, K, 'fork')['missed-20'].found.length).toBe(1);
    expect(screen.getByLabelText(/Play \(locked/)).toBeDisabled(); expect(sq('b4').getAttribute('aria-label')).toBe('b4');
    /* back: the progress is restored (no demo again), straight to the next clue */
    fireEvent.click(screen.getByRole('button', { name: /Keep exploring/ })); await wait(5);
    expect(count()).toBe('1 / 4'); expect(document.querySelector('.gd-instr').textContent).toMatch(/first valuable piece/);
    /* 13–14: the remaining clues, with the attack lines of the fork drawn on the board */
    fireEvent.click(sq('e8')); await wait(2); expect(document.querySelectorAll('.gd-arrow').length).toBeGreaterThan(0);
    fireEvent.click(sq('a8')); await wait(2); expect(document.querySelector('.gd-instr').textContent).toMatch(/where the bishop needs to land/);
    expect(screen.queryByRole('button', { name: /Continue the game/ })).toBeNull(); /* not before every clue */
    fireEvent.click(sq('c6')); await wait(5); expect(count()).toBe('4 / 4');
    /* 15: completion + the optional understanding check */
    expect(screen.getAllByText(/Excellent! You discovered all the clues!/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'The king on e8 and the queen on d8' })); await wait(2); expect(screen.getByText(/not attacked by the bishop/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'The king on e8 and the rook on a8' })); await wait(5);
    expect(loadDiscovery(S, K, 'fork')['missed-20']).toMatchObject({ done: 1, q: 'try' });
    /* 16–18: continue → the replay goes on from 11.Nb4, the REAL move */
    fireEvent.click(screen.getByRole('button', { name: /Continue the game/ })); await wait(10);
    expect(screen.queryByRole('complementary', { name: 'Guided discovery' })).toBeNull(); expect(screen.queryByRole('region', { name: 'Learning event' })).toBeNull();
    fireEvent.click(screen.getByLabelText(/^(Pause|Play)$/)); await wait(2); if (screen.queryByLabelText('Pause')) { fireEvent.click(screen.getByLabelText('Pause')); await wait(2); }
    for (let i = 0; i < 6 && !/Nb4/.test(document.querySelector('.lt-moves')?.textContent || ''); i++) { fireEvent.click(screen.getByLabelText('Next step')); await wait(2); }
    expect(document.querySelector('.lt-moves').textContent).toMatch(/b3 · Nb4/); expect(document.querySelector('.lt-moves').textContent).not.toMatch(/Bxc6/);
    expect(sq('b4').getAttribute('aria-label')).toBe('b4 white knight'); expect(sq('a4').getAttribute('aria-label')).toBe('a4 white bishop');
    expect(JSON.stringify(S.get(K('archive'), []))).toBe(archBefore); /* the stored game (PGN) is untouched */
    expect(Object.values(loadBook(S, K).skills || {}).flatMap((s: any) => s.attempts || []).length).toBe(0); /* exploring is not mastery */
    /* revisiting a finished discovery from its marker: open, all clues found, no lock */
    fireEvent.click(screen.getAllByLabelText(/Nb4: Missed opportunity/)[0]); await wait(10);
    expect(count()).toBe('4 / 4'); expect(screen.getByRole('button', { name: /Continue the game/ })).toBeInTheDocument();
    cleanup();
  }, 60000);

  it('Black: the board is flipped and every glow sits on its real square; taps count on the right squares', async () => {
    const S = seeded(TB, 'trapb'); const G = cinemaFromArch(TB.arch); const M = findMoments(G, TB.recs); const D = await prepareDetails(G, M, {}); const GD = buildDiscoveries(G, M, D);
    const first = M.filter(m => GD[m.id])[0]; expect(first).toBeTruthy(); const gd = GD[first.id];
    await openWhole(S, /^Watch Renji vs Trap Master/); await playToStop();
    expect(screen.getByRole('region', { name: 'Learning event' }).textContent).toMatch(new RegExp(G.plies[first.ply].san.replace(/[+#]/g, '.')));
    fireEvent.click(screen.getByRole('button', { name: /Explore this position/ })); await wait(5); fireEvent.click(screen.getByRole('button', { name: /Skip to the clues/ })); await wait(5);
    const t = gd.stages[0].targets[0]; const g = document.querySelector('.gd-g.gd-on') as HTMLElement; expect(g.getAttribute('data-glow-sq')).toBe(t.square);
    const f = t.square.charCodeAt(0) - 97, r = +t.square[1] - 1; /* flipped: files run h→a, ranks 1→8 from the top */
    expect(g.style.left).toBe(`${(7 - f) * 12.5}%`); expect(g.style.top).toBe(`${r * 12.5}%`);
    fireEvent.click(sq(t.square)); await wait(2); expect(count()).toBe(`1 / ${requiredTargets(gd).length}`);
    cleanup();
  }, 60000);
});
