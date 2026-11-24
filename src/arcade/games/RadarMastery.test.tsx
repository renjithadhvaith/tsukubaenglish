// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🏆 Chess Mastery screen: a new student sees the journey and today's queue, plays the Discover lesson and its guided
   positions, and the attempts land in the student's own mastery book; a student with recurring mistakes sees them as
   personal weaknesses; the skill page shows history and honest game evidence. */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MasteryTab } from './RadarMastery.tsx'; /* 25 Nov 2026: explicit .tsx for Windows case-insensitive fs */
import { loadBook, assess } from './radarMastery';

vi.mock('../lib/speech', () => ({ say: () => {} }));
vi.mock('../lib/sfx', () => ({ sfx: { good: () => {}, bad: () => {}, tick: () => {}, win: () => {} } }));
const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const K = k => 'radar.s.g7-1-12.' + k; const owner = { kind: 'student', label: '中1-1 12番' };
const rec = (gid: string, ply: number) => ({ id: `${gid}:${ply}`, gid, ply, moveNo: 11, san: 'Bg5', color: 'w', label: 'mistake', cat: 'tactic', motif: 'knight fork', shape: 'double', phase: 'middlegame', hk: 'blind', hconf: 'clear', fen: '2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1', bestSan: 'Ne7+', lesson: 'x', date: '2026.10.01', gameDate: '2026.10.01' });
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

describe('🏆 Chess Mastery screen', () => {
  it('new student: Discover → guided practice, recorded in their own book only', async () => {
    const S = mem(); const pts: number[] = [];
    render(<MasteryTab K={K} store={S} owner={owner} onGo={() => {}} onPoints={n => pts.push(n)} onBack={() => {}} />);
    expect(screen.getByText(/Chess Mastery/)).toBeInTheDocument(); expect(screen.getByText(/✨ New: Forks/)).toBeInTheDocument();
    expect(document.querySelector('.ms-tile.ns b').textContent).toMatch(/^\d+$/);
    fireEvent.click(screen.getByText(/START TODAY/)); await wait(80);
    expect(screen.getByText(/Why it matters:/)).toBeInTheDocument(); fireEvent.click(screen.getByText(/Show the idea/)); expect(screen.getByText(/Ne7\+/)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Got it — guided practice/)); await wait(20);
    expect(screen.getByRole('grid', { name: 'Lesson board' })).toBeInTheDocument(); expect(screen.getByText(/💡 Hint/)).toBeInTheDocument();
    let guard = 0; while (!screen.queryByText(/Guided practice is recorded/) && guard++ < 20) { const nxt = screen.queryByText(/Next ▶|🏁 Finish/); if (nxt) fireEvent.click(nxt); else { const show = screen.queryByText(/👀 Show me/); if (show) fireEvent.click(show); } await wait(5); }
    fireEvent.click(screen.getByText(/Back to Chess Mastery|Next activity/)); await wait(40);
    const b = loadBook(S, K); expect(b.skills['tactical.fork']).toBeDefined(); expect(b.skills['tactical.fork'].attempts.length).toBe(2); expect(b.skills['tactical.fork'].discoveredAt).toBeGreaterThan(0);
    expect(assess(b.skills['tactical.fork']).status).toBe('learning'); expect(S.get('radar.mastery', null)).toBeNull(); expect(S.get('radar.t.mastery', null)).toBeNull();
    expect(screen.queryByText(/New: Forks/)).toBeNull(); /* never forced to repeat today's lesson: the queue moves on */
    cleanup();
  });
  it('recurring fork mistakes become a personal weakness; the skill page shows history and honest evidence', () => {
    const S = mem(); S.set(K('mistakes'), [rec('g1', 21), rec('g2', 22), rec('g3', 23)]); S.set(K('glog'), [1, 2, 3].map(i => ({ gid: 'g' + i, d: '', at: 1000 + i })));
    render(<MasteryTab K={K} store={S} owner={owner} onGo={() => {}} onPoints={() => {}} onBack={() => {}} />);
    expect(screen.getByText(/Discover: Forks/)).toBeInTheDocument(); expect(screen.getByText(/From your games: 3 mistakes in 3 games/)).toBeInTheDocument();
    expect(screen.getAllByText(/🎯 3 games/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText('Forks (knight, pawn, queen)', { selector: 'b' }));
    expect(screen.getByText(/The idea/)).toBeInTheDocument(); expect(screen.getByText(/No attempts yet/)).toBeInTheDocument(); expect(screen.getByText(/No analysed games since you started this skill|cannot be measured/)).toBeInTheDocument();
    expect(screen.getByText(/In your games: 3 related mistakes in 3 games/)).toBeInTheDocument(); expect(screen.getByText(/Discover this skill/)).toBeInTheDocument();
    cleanup();
  });
});
