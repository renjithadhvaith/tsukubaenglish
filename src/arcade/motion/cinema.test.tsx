// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎬 My Game Cinema screen: open a real analysed game, move through the chapters, answer the board questions in the
   blunder chapter (recorded for THIS student only, as guided practice), jump from the timeline to the exact position,
   pause / replay a section, the two possible games, the takeaways (deck), insights, and profile isolation. */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { GameCinema } from './GameCinema';
import { analyseGame } from '../games/radarBatch';
import { Board, sqName } from '../games/chess';
import { loadBook, independent } from '../games/radarMastery';
import { cinemaFromArch, findMoments, prepareDetails, buildChapters, MK } from './cinemaStory';
import { buildDiscoveries } from './guidedDiscovery';
import { loadCinemaLog } from './cinemaInsights';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {} }));
vi.mock('../lib/sfx', () => ({ sfx: { good: () => {}, bad: () => {}, tick: () => {}, win: () => {} } }));
const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const K = k => 'radar.s.g7-1-12.' + k; const KB = k => 'radar.s.g7-1-13.' + k; const owner = { kind: 'student', label: '中1-1 12番' };
const wait = (ms: number) => act(() => new Promise(r => setTimeout(r, ms)));
const sq = (s: string) => document.querySelector(`[data-sq="${s}"]`) as HTMLElement;
const TRAP = '[Event "Club game"]\n[Date "2026.11.02"]\n[White "Renji"]\n[Black "Trap Master"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1';
let A; beforeAll(async () => { A = await analyseGame(TRAP, 'w', { gid: 'trap', date: '2026.11.02' }); }, 60000);
const seeded = () => { const S = mem(); S.set(K('archive'), [A.arch]); S.set(K('mistakes'), A.recs); S.set(K('glog'), [{ gid: 'trap', d: '2026.11.02', at: 1 }]); return S; };
const openGame = async (S, extra = {}) => {
  render(<GameCinema K={K} store={S} owner={owner} onBack={() => {}} {...extra} />);
  fireEvent.click(screen.getByLabelText(/^Watch Renji vs Trap Master/));
  await screen.findByRole('navigation', { name: 'Chapters' }, { timeout: 20000 });
};

describe('🎬 My Game Cinema screen', () => {
  it('without analysed games: an honest empty list; another profile never sees this student’s games', () => {
    render(<GameCinema K={KB} store={seeded()} owner={owner} onBack={() => {}} />);
    expect(screen.getByText(/No analysed games in this profile yet/)).toBeInTheDocument(); expect(screen.queryByLabelText(/^Watch /)).toBeNull(); cleanup();
  });
  it('opens a real game: header facts, seven chapters, the board with an “actual game” badge, chapter navigation', async () => {
    const S = seeded(); await openGame(S);
    expect(screen.getByText(/Renji/, { selector: 'b' })).toBeInTheDocument(); expect(screen.getByText(/Black won — you lost/)).toBeInTheDocument();
    expect(document.querySelectorAll('.gc-chapters .rb-tab').length).toBe(10); /* whole game + 7 chapters + two games + replay */
    expect(screen.getByText(/1\. The Battle Begins/)).toBeInTheDocument(); expect(screen.getByRole('grid', { name: 'Lesson board' })).toBeInTheDocument();
    expect(screen.getAllByText(/The actual game/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByLabelText('Next chapter')); await wait(5);
    expect(screen.getByText(/ended during the opening/)).toBeInTheDocument(); /* an honest chapter note instead of invented plans */
    fireEvent.click(screen.getByText(/Next chapter ▶/)); await wait(5); expect(screen.getByText(/3\. The Moments That Mattered/)).toBeInTheDocument();
    expect(loadCinemaLog(S, K).games.trap.views).toBe(1); cleanup();
  }, 30000);
  it('blunder chapter: spot the threat on the board, find the better move, recorded as guided practice for this student only', async () => {
    const S = seeded(); const G = cinemaFromArch(A.arch); const M = findMoments(G, A.recs); const D = await prepareDetails(G, M, {});
    const ch = buildChapters(G, M, D).find(c => c.id === 'blunder'); const d = D[ch.moments[0]]; const p = G.plies[ch.moments[0]];
    const rm = new Board(p.fenAfter).parse(d.reply); const bm = new Board(p.fenBefore).parse(d.best);
    const pts: number[] = []; await openGame(S, { onPoints: n => pts.push(n) });
    fireEvent.click(screen.getByText(/4\. 💥 The blunder moment/)); await wait(5);
    expect(screen.getByText(/4\. What Went Wrong\?/)).toBeInTheDocument();
    for (let i = 0; i < 20 && !document.querySelector('.lt-ask'); i++) { fireEvent.click(screen.getByLabelText('Next step')); await wait(3); }
    expect(screen.getByText(/Spot the threat/)).toBeInTheDocument(); expect(document.querySelector('.lt-bubble').textContent).not.toContain(d.reply); /* the answer is not on screen while the question is open */
    fireEvent.click(sq(sqName(rm.to))); await wait(3); expect(document.querySelector('.lt-why.ok')).toBeTruthy();
    fireEvent.click(screen.getByText(/Continue ▶/)); await wait(3);
    for (let i = 0; i < 30 && !screen.queryByText(/Find a better move/); i++) { fireEvent.click(screen.getByLabelText('Next step')); await wait(3); }
    expect(document.querySelector('.gc-badge')).toBeTruthy(); expect(document.querySelector('.lt-ask').textContent).toMatch(/Play the move/);
    fireEvent.click(sq(sqName(bm.from))); await wait(3); fireEvent.click(sq(sqName(bm.to))); await wait(3);
    expect(document.querySelector('.lt-why.ok')).toBeTruthy(); expect(document.querySelector('.gc-badge').textContent).toMatch(/actual game/); /* still the real position */
    fireEvent.click(screen.getByText(/Continue ▶/)); await wait(150);
    expect(screen.getAllByText(/Hypothetical — not played in the game/).length).toBeGreaterThan(0); /* the better move is labelled, never shown as the game */
    for (let i = 0; i < 60 && !screen.queryByText(/Lesson complete/); i++) { const go = screen.queryByText(/Continue ▶/); if (go) { fireEvent.click(go); await wait(2); continue; } fireEvent.click(screen.getByLabelText('Next step')); await wait(2); }
    expect(screen.getByText(/Lesson complete/)).toBeInTheDocument(); expect(screen.getByText(/never as mastery/)).toBeInTheDocument();
    const L = loadCinemaLog(S, K).games.trap.chapters.blunder; expect(L).toMatchObject({ done: 1, asks: 2, ok: 2, first: 2 }); expect(pts).toEqual([14]);
    const att = Object.values(loadBook(S, K).skills).flatMap((s: any) => s.attempts); expect(att.length).toBe(2); expect(att.every(a => a.stage === 'guided' && !independent(a))).toBe(true);
    expect(Object.keys(S.m).every(k => k.startsWith('radar.s.g7-1-12.'))).toBe(true); cleanup();
  }, 40000);
  it('timeline: a learning-event marker opens the whole game AT that move and its discovery; the event card replays the section', async () => {
    const S = seeded(); const G = cinemaFromArch(A.arch); const M = findMoments(G, A.recs); const D = await prepareDetails(G, M, {}); const GD = buildDiscoveries(G, M, D);
    const m = M.filter(x => GD[x.id])[0]; const p = G.plies[m.ply];
    await openGame(S);
    const mark = screen.getAllByLabelText(new RegExp(`${p.san.replace(/[+#]/g, '.')}: ${MK[m.kind].en}`))[0]; fireEvent.click(mark); await wait(30);
    expect(screen.getByText(/The whole game/)).toBeInTheDocument(); expect(screen.getByRole('complementary', { name: 'Guided discovery' })).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Exit discovery/)); await wait(5);
    expect(screen.getByRole('region', { name: 'Learning event' })).toBeInTheDocument();
    const pc = new Board(p.fenBefore); const from = sqName(pc.parse(p.san).from);
    expect(sq(from).getAttribute('aria-label')).toMatch(/white/); /* the replay waits on the position BEFORE the move */
    expect(screen.getByLabelText(/Play \(locked/)).toBeDisabled();
    fireEvent.click(screen.getByText(/Replay this section/)); await wait(5); expect(screen.getByLabelText('Pause')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Pause')); await wait(5); expect(document.querySelector('.lt-play').getAttribute('aria-label')).toMatch(/^Play/);
    fireEvent.click(screen.getByLabelText('Previous move')); await wait(5);
    expect(document.querySelector('.gc-head-line')).toBeTruthy(); cleanup();
  }, 30000);
  it('two possible games side by side, the comparison table; takeaways add the game to Fix my blunders', async () => {
    const S = seeded(); await openGame(S);
    fireEvent.click(screen.getByText(/🔀 Two possible games/, { selector: '.gc-chapters button' })); await wait(10);
    expect(screen.getByRole('grid', { name: /What actually happened/ })).toBeInTheDocument(); expect(screen.getByRole('grid', { name: /What could have happened/ })).toBeInTheDocument();
    expect(screen.getByText(/At the end of both lines/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/7\. 🧠 Your chess takeaways/)); await wait(5);
    expect(screen.getByText(/What Will You Remember/)).toBeInTheDocument(); expect(screen.getByText(/Your biggest mistake/)).toBeInTheDocument(); expect(screen.getByText(/One lesson to practise next/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Add to 🔁 Fix my blunders/)); await wait(3);
    expect(screen.getByText(/added to 🔁 Fix my blunders/)).toBeInTheDocument(); expect(S.get(K('deck'), []).length).toBeGreaterThan(0); expect(S.get(KB('deck'), null)).toBeNull();
    fireEvent.click(screen.getByText(/🧪 Replay without hints/)); await wait(10); expect(screen.queryByText(/💡 Hint/)).toBeNull(); cleanup();
  }, 30000);
  it('🧠 My Game Insights: counts from the stored records, evidence levels explained', async () => {
    render(<GameCinema K={K} store={seeded()} owner={owner} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/My Game Insights/)); await wait(5);
    expect(screen.getByText(/Patterns across your games/)).toBeInTheDocument(); expect(screen.getByText(/From 1 analysed game and/)).toBeInTheDocument();
    expect(screen.getAllByText(/Possible tendency/).length).toBeGreaterThan(0); expect(screen.getAllByText(/One example is not a pattern/).length).toBeGreaterThan(0);
    document.querySelectorAll('.gc-pat').forEach(el => expect(el.textContent).toMatch(/in 1 game/)); cleanup();
  });
});
