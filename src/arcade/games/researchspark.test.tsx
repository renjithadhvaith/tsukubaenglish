import { requiredAt } from '../lib/arrays';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const locks = { teacher: true };
let preview = false;
vi.mock('../lib/locks', async (orig) => ({ ...(await orig<any>()), useLocks: () => ({ teacher: locks.teacher, ready: true, online: false, rows: {}, isOpen: () => true, auth: { email: '' } }) }));
vi.mock('../lib/view', async (orig) => ({ ...(await orig<any>()), useStudentPreview: () => preview }));

import { ResearchSpark, pickNext } from './researchspark';
import { PAPERS, buildPrompt } from '../data/researchSpark';

beforeEach(() => { locks.teacher = true; preview = false; try { localStorage.clear(); } catch { /* */ } });

describe('pickNext', () => {
  it('never repeats until every paper is seen, then starts over', () => {
    const pool = PAPERS.slice(0, 3); let seen: string[] = []; const got: string[] = [];
    for (let i = 0; i < 3; i++) { const r = pickNext(pool, seen); seen = r.seen; got.push(r.p!.id); }
    expect(new Set(got).size).toBe(3);
    const r = pickNext(pool, seen); expect(r.p).toBeTruthy(); expect(r.seen).toEqual([r.p!.id]);
  });
  it('works with a one-paper pool and keeps other topics\' history', () => {
    const one = [requiredAt(PAPERS, 0)]; const other = requiredAt(PAPERS, 5).id;
    const r1 = pickNext(one, [other]); expect(r1.p!.id).toBe(requiredAt(PAPERS, 0).id);
    const r2 = pickNext(one, r1.seen); expect(r2.p!.id).toBe(requiredAt(PAPERS, 0).id); expect(r2.seen).toContain(other);
  });
  it('returns null for an empty pool', () => { expect(pickNext([], []).p).toBeNull(); });
});

describe('<ResearchSpark />', () => {
  it('shows nothing to students or in student preview', () => {
    locks.teacher = false; const a = render(<ResearchSpark />); expect(a.container.innerHTML).toBe(''); a.unmount();
    locks.teacher = true; preview = true; const b = render(<ResearchSpark />); expect(b.container.innerHTML).toBe('');
  });
  it('spins a real paper and copies its prompt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ResearchSpark />);
    fireEvent.click(screen.getByText(/Research Spark/));
    fireEvent.click(screen.getByText('🎲 Spin'));
    const title = PAPERS.find(p => screen.queryByText(p.title))!;
    expect(title).toBeTruthy();
    fireEvent.click(screen.getByText('📋 Copy prompt'));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(buildPrompt(title)));
    expect(screen.getByRole('status').textContent).toMatch(/Copied/);
  });
  it('falls back to a selectable text box when copying is blocked', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
    render(<ResearchSpark />);
    fireEvent.click(screen.getByText(/Research Spark/));
    fireEvent.click(screen.getByText('🎲 Spin'));
    fireEvent.click(screen.getByText('📋 Copy prompt'));
    await waitFor(() => expect(screen.getByLabelText('Prompt for Claude')).toBeTruthy());
    expect((screen.getByLabelText('Prompt for Claude') as HTMLTextAreaElement).value).toContain('Sky Lantern Night');
  });
});
