// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* ♟️ Head Coach screen: it renders for a brand-new student, a lesson can be played on the board with hints, and the
   session is recorded in the student's own namespace. Also: a student with recurring mistakes sees the honest assessment. */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';
import { HeadCoachTab } from './RadarHeadCoach.tsx'; /* 25 Nov 2026: explicit .tsx for Windows case-insensitive fs */
import { loadCoach } from './radarHeadCoach';

vi.mock('../lib/speech', () => ({ say: () => {} }));
vi.mock('../lib/sfx', () => ({ sfx: { good: () => {}, bad: () => {}, tick: () => {}, win: () => {} } }));

const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const K = k => 'radar.s.g7-1-12.' + k; const LK = k => 'radar.' + k;
const owner = { kind: 'student', label: '中1-1 12番' };
const rec = (gid: string, hk: string, ply: number) => ({ id: `${gid}:${ply}`, gid, ply, moveNo: 11, san: 'Bg5', color: 'w', label: 'mistake', cat: 'loose', motif: 'hanging piece', phase: 'middlegame', hk, hconf: 'clear', fen: '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', bestSan: 'Ke2', lesson: 'A piece was left without protection.', date: '2026.10.01', gameDate: '2026.10.01', src: 'radar' });
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

describe('♟️ My Head Coach screen', () => {
  it('a new student: honest "no games", a diagnostic programme, and a full lesson recorded in their own namespace', async () => {
    const S = mem(); const points: number[] = []; const go: string[] = [];
    render(<HeadCoachTab K={K} legacyK={LK} store={S} owner={owner} onGo={w => go.push(w)} onPoints={n => points.push(n)} onBack={() => {}} />);
    expect(screen.getByText(/My Head Coach/)).toBeInTheDocument();
    expect(screen.getByText(/No games yet/)).toBeInTheDocument(); expect(screen.getAllByText(/Not enough evidence yet/).length).toBeGreaterThan(9); /* the assessment and all nine profile cards */
    expect(S.get(K('coach.prog'), null)).not.toBeNull(); /* the diagnostic week was created and saved for this seat */
    expect(S.get(LK('coach.prog'), null)).toBeNull(); /* and nothing landed in the shared namespace */
    expect(screen.getAllByText(/Diagnostic session/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText(/START TODAY/)); await wait(120);
    const board = screen.getByRole('grid', { name: 'Lesson board' }); expect(board).toBeInTheDocument();
    /* task 1 is a threat task on a built-in position: use all three hints, then tap the right piece */
    expect(screen.getByText(/what is your opponent threatening/i)).toBeInTheDocument();
    const hint = () => screen.getByText(/💡 Hint/); fireEvent.click(hint()); expect(screen.getByText(/every enemy piece/)).toBeInTheDocument(); fireEvent.click(hint()); fireEvent.click(hint()); expect(hint()).toBeDisabled();
    const h3 = screen.getByText(/Look at your .* on [a-h][1-8]|It is about your king/); const sq = /on ([a-h][1-8])/.exec(h3.textContent) ? /on ([a-h][1-8])/.exec(h3.textContent)[1] : 'g1';
    fireEvent.click(within(board).getByRole('button', { name: new RegExp('^' + sq + ' ') })); expect(screen.getByText(/Exactly — that is the piece in danger/)).toBeInTheDocument(); expect(screen.getByText(/Solution:/)).toBeInTheDocument(); expect(screen.getByText(/next time, try to find it before the hint/)).toBeInTheDocument();
    /* the rest: "Show me" through every task so the session ends */
    let guard = 0; while (!screen.queryByText(/Session done/) && guard++ < 30) { const nxt = screen.queryByText(/Next ▶|🏁 Finish/); if (nxt) fireEvent.click(nxt); else { const show = screen.queryByText(/👀 Show me/); if (show) fireEvent.click(show); } await wait(5); }
    expect(screen.getByText(/Session done/)).toBeInTheDocument(); expect(screen.getByText(/recorded this session/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Back to my coach/));
    const C = loadCoach(S, K); expect(C.log.length).toBe(1); expect(C.log[0].n).toBeGreaterThanOrEqual(5); expect(C.log[0].correct).toBe(1); expect(C.log[0].hints).toBeGreaterThanOrEqual(3); expect(C.log[0].items[0].ok).toBe(true);
    expect(C.book.threats).toBeDefined(); expect(C.book.threats.status).toBe('learning'); expect(C.prog.days[0].done.n).toBe(C.log[0].n);
    expect(screen.getByText(/Day 2\/5/)).toBeInTheDocument(); expect(points.length).toBe(1);
    expect(S.get(LK('coach.log'), [])).toEqual([]); /* the shared device profile stays untouched */
    cleanup();
  });
  it('a student with recurring mistakes sees the assessment with the numbers and their own positions; legacy data is only offered', () => {
    const S = mem(); const recs = []; for (let i = 1; i <= 8; i++) if (i % 2 === 0) recs.push(rec('g' + i, 'threats', 20 + i));
    S.set(K('mistakes'), recs); S.set(K('glog'), Array.from({ length: 8 }, (_, i) => ({ gid: 'g' + (i + 1), d: '2026.10.0' + (i + 1), at: 1000 + i })));
    S.set(LK('mistakes'), [rec('g99', 'hanging', 30)]); /* somebody's old shared data: must be offered, not taken, and here the student already has data so it is not even offered */
    render(<HeadCoachTab K={K} legacyK={LK} store={S} owner={owner} onGo={() => {}} onPoints={() => {}} onBack={() => {}} />);
    expect(screen.getByText(/Your biggest challenge: Recognising opponent threats/)).toBeInTheDocument();
    expect(screen.getByText(/I have reviewed your last 8 games/)).toBeInTheDocument(); expect(screen.getByText(/four different games/)).toBeInTheDocument();
    expect(screen.getByText('games analysed').previousSibling.textContent).toBe('8'); expect(screen.getByText('relevant mistakes').previousSibling.textContent).toBe('4');
    expect(screen.getAllByRole('grid', { name: 'Position' }).length).toBeGreaterThan(0); /* example positions from the games */
    expect(screen.getAllByText(/Seeing their threats/).length).toBeGreaterThan(0); /* the threats programme, day 1 */
    expect(screen.queryByText(/Games from before you signed in/)).toBeNull(); expect(S.get(K('mistakes'), []).length).toBe(4);
    cleanup();
  });
  it('a fresh student on a device with legacy data is asked, and "no" keeps both histories apart', () => {
    const S = mem(); S.set(LK('mistakes'), [rec('g99', 'hanging', 30)]); S.set(LK('archive'), [{ id: 'g99', eng: 'radar' }]);
    render(<HeadCoachTab K={K} legacyK={LK} store={S} owner={owner} onGo={() => {}} onPoints={() => {}} onBack={() => {}} />);
    expect(screen.getByText(/Games from before you signed in/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/No, start fresh/)); expect(screen.queryByText(/Games from before you signed in/)).toBeNull();
    expect(S.get(K('coach.legacy'), null)).toBe('declined'); expect(S.get(K('mistakes'), []).length).toBe(0); expect(S.get(LK('mistakes'), []).length).toBe(1);
    cleanup();
  });
});
