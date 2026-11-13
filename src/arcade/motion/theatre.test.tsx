// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎭 The Lesson Theatre screen: the library, a full lesson with a move question answered on the board, the record in
   the student's own profile, a personal lesson from a real game, and the interactive tools. */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { ChessLessonTheatre } from './ChessLessonTheatre';
import { loadLog } from './theatreProgress';
import { loadBook } from '../games/radarMastery';
import { Board } from '../games/chess';

vi.mock('../lib/speech', () => ({ say: () => {}, speakLine: () => {}, stopSpeech: () => {} }));
vi.mock('../lib/sfx', () => ({ sfx: { good: () => {}, bad: () => {}, tick: () => {}, win: () => {} } }));
const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const K = k => 'radar.s.g7-1-12.' + k; const owner = { kind: 'student', label: '中1-1 12番' };
const wait = (ms: number) => act(() => new Promise(r => setTimeout(r, ms)));
const sq = (s: string) => document.querySelector(`[data-sq="${s}"]`) as HTMLElement;
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4'];
const fen6 = () => { const B = new Board(); MOVES.forEach(m => B.make(B.parse(m))); return B.fen(); };

describe('🎭 Chess Lesson Theatre screen', () => {
  it('shows the 15-lesson library and a note when the profile has no analysed games', () => {
    render(<ChessLessonTheatre K={K} store={mem()} owner={owner} onBack={() => {}} />);
    expect(screen.getByText(/Chess Lesson Theatre/)).toBeInTheDocument(); expect(document.querySelectorAll('.lt-card').length).toBe(15);
    expect(screen.getByText(/never made-up ones/)).toBeInTheDocument(); cleanup();
  });
  it('plays the fork lesson: the clock stops at the question, the move is played on the board, the result is recorded for this student', async () => {
    const S = mem(); const pts: number[] = [];
    render(<ChessLessonTheatre K={K} store={S} owner={owner} onPoints={n => pts.push(n)} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/1\. The Fork in Action/));
    expect(screen.getByRole('grid', { name: 'Lesson board' })).toBeInTheDocument();
    expect(document.querySelectorAll('.lt-pc').length).toBeGreaterThan(20);
    for (let i = 0; i < 12 && !document.querySelector('.lt-ask'); i++) { fireEvent.click(screen.getByLabelText('Next step')); await wait(5); }
    expect(screen.getByText(/Find a knight move that attacks TWO/)).toBeInTheDocument();
    fireEvent.click(sq('d5')); await wait(5); fireEvent.click(sq('b6')); await wait(5); /* a legal but wrong move: the Radar engine shows why */
    expect(document.querySelector('.lt-why.no').textContent).toMatch(/TWO targets/); expect(screen.getByText(/Try again/)).toBeInTheDocument();
    expect(document.querySelectorAll('.lt-hints li').length).toBe(1); /* a wrong try reveals the next hint, not the answer */
    expect(document.querySelector('.lt-phases li.on').textContent).toMatch(/Predict/);
    fireEvent.click(sq('d5')); await wait(5); fireEvent.click(sq('c7')); await wait(5);
    expect(screen.getByText(/Nc7\+ hits the king and the rook/)).toBeInTheDocument();
    /* go through the rest: show-me answers, then continue */
    for (let guard = 0; guard < 250 && !screen.queryByText(/Lesson complete/); guard++) {
      const go = screen.queryByText(/Continue ▶/); if (go) { fireEvent.click(go); await wait(2); continue; }
      const show = screen.queryByText(/👀 Show me/); if (show && !(show as HTMLButtonElement).disabled) { fireEvent.click(show); await wait(2); continue; }
      if (show) { expect(document.querySelector('.lt-hints li, .lt-ask')).toBeTruthy(); fireEvent.click(screen.getByText(/💡 Hint/)); await wait(2); continue; } /* the answer is never shown before a try or all hints */
      fireEvent.click(screen.getByLabelText('Next step')); await wait(2);
    }
    expect(screen.getByText(/Lesson complete/)).toBeInTheDocument(); expect(screen.getByText(/Have I really learned it/)).toBeInTheDocument();
    const L = loadLog(S, K).lessons.fork; expect(L.views).toBe(1); expect(L.done).toBe(1); expect(L.asks).toBeGreaterThanOrEqual(3);
    const st = loadBook(S, K).skills['tactical.fork']; expect(st.discoveredAt).toBeGreaterThan(0); expect(st.attempts.some(a => a.stage === 'guided')).toBe(true);
    expect(S.get('radar.theatre', null)).toBeNull(); expect(S.get('radar.t.theatre', null)).toBeNull(); expect(pts.length).toBe(1);
    fireEvent.click(screen.getByText(/Have I really learned it/)); await wait(10);
    expect(screen.getByText(/no hints: independent test/)).toBeInTheDocument();
    cleanup();
  });
  it('turns a real analysed mistake into a Blunder Replay; the controls pause, rewind and change speed', async () => {
    const S = mem(); S.set(K('mistakes'), [{ id: 'g1:6', gid: 'g1', ply: 6, moveNo: 4, san: 'Nxe5', color: 'w', label: 'mistake', cat: 'tactic', motif: 'queen fork', shape: 'double', phase: 'opening', hk: 'threats', hconf: 'likely', fen: fen6(), bestSan: 'Nxd4', replySan: 'Qg5', gameDate: '2026.11.01', src: 'radar' }]);
    render(<ChessLessonTheatre K={K} store={S} owner={owner} onBack={() => {}} />);
    expect(screen.getByText(/4\. Nxe5/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/🎬 Blunder Replay/)); await wait(60);
    expect(screen.getByText(/from your own game/)).toBeInTheDocument(); expect(screen.getByText(/Let’s replay your mistake/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Speed'), { target: { value: '0.5' } }); expect((screen.getByLabelText('Speed') as HTMLSelectElement).value).toBe('0.5');
    fireEvent.click(screen.getByLabelText('Next step')); await wait(5); fireEvent.click(screen.getByLabelText('Next step')); await wait(5);
    fireEvent.click(screen.getByLabelText('Previous step')); await wait(5); fireEvent.click(screen.getByLabelText('Restart')); await wait(5);
    expect(screen.getByText(/Step 1\//)).toBeInTheDocument();
    expect(loadLog(S, K).personal['replay:g1:6'].views).toBe(1); cleanup();
  });
  it('Danger Vision: layers from the real position, and a self-test before the answer', async () => {
    render(<ChessLessonTheatre K={K} store={mem()} owner={owner} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/7\. Danger Vision/)); expect(screen.getByRole('grid', { name: 'Danger Vision board' })).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Test me first/)); expect(screen.getByText(/tap every one of YOUR pieces/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/✔ Check/)); expect(document.querySelector('.lt-why')).toBeTruthy(); cleanup();
  });
  it('Wrong Move Laboratory: any legal move is tried, answered by the engine, and listed for comparison', async () => {
    render(<ChessLessonTheatre K={K} store={mem()} owner={owner} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/14\. The Wrong Move Laboratory/));
    fireEvent.click(sq('e6')); await wait(5); fireEvent.click(sq('d4')); await wait(1200);
    expect(screen.getByText(/Your experiments/)).toBeInTheDocument(); expect(screen.getByText(/Rewind & try another/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Rewind & try another/)); await wait(5); fireEvent.click(sq('h7')); await wait(5); fireEvent.click(sq('h6')); await wait(1200);
    expect(document.querySelectorAll('.lt-table tbody tr').length).toBe(2); cleanup();
  }, 20000);
});
