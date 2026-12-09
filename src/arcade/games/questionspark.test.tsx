import { requiredAt } from '../lib/arrays';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
afterEach(cleanup);

const locks = { teacher: true };
let preview = false;
vi.mock('../lib/locks', async (orig) => ({ ...(await orig<any>()), useLocks: () => ({ teacher: locks.teacher, ready: true, online: false, rows: {}, isOpen: () => true, auth: { email: '' } }) }));
vi.mock('../lib/view', async (orig) => ({ ...(await orig<any>()), useStudentPreview: () => preview }));

import { QuestionSpark } from './questionspark';
import { QUESTIONS, QS_THEMES, buildQuestionPrompt, searchLinks } from '../data/questionSpark';

beforeEach(() => { locks.teacher = true; preview = false; try { localStorage.clear(); } catch { /* */ } });

describe('Question Spark data', () => {
  it('is well-formed with unique ids and every theme used', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(QUESTIONS.map(q => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(QS_THEMES[q.theme], q.id).toBeTruthy();
      expect(q.examples.length, q.id).toBeGreaterThanOrEqual(2);
      if (q.read) expect(q.read.url, q.id).toMatch(/^https:\/\//);
    }
    for (const t of Object.keys(QS_THEMES)) expect(QUESTIONS.some(q => q.theme === t), t).toBe(true);
  });
  it('search links are encoded searches, not invented threads', () => {
    for (const l of searchLinks(requiredAt(QUESTIONS, 0))) expect(l.url).toMatch(/\/search\/?\?q=/);
  });
  it('prompt asks for HS level, semantics/pragmatics, examples, sources', () => {
    const s = buildQuestionPrompt(requiredAt(QUESTIONS, 0));
    for (const bit of [requiredAt(QUESTIONS, 0).q, 'high-school', 'semantics', 'pragmatics', 'example sentences', 'Sources', 'never invent']) expect(s).toContain(bit);
  });
});

describe('<QuestionSpark />', () => {
  it('shows nothing to students or in student preview', () => {
    locks.teacher = false; const a = render(<QuestionSpark />); expect(a.container.innerHTML).toBe(''); a.unmount();
    locks.teacher = true; preview = true; const b = render(<QuestionSpark />); expect(b.container.innerHTML).toBe('');
  });
  it('spins a question and copies its prompt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<QuestionSpark />);
    fireEvent.click(screen.getByText(/Question Spark/));
    fireEvent.click(screen.getByText('🎲 Spin'));
    const q = QUESTIONS.find(x => screen.queryByText(x.q))!;
    expect(q).toBeTruthy();
    fireEvent.click(screen.getByText('📋 Copy prompt'));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(buildQuestionPrompt(q)));
  });
  it('falls back to a text box when copying is blocked', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    render(<QuestionSpark />);
    fireEvent.click(screen.getByText(/Question Spark/));
    fireEvent.click(screen.getByText('🎲 Spin'));
    fireEvent.click(screen.getByText('📋 Copy prompt'));
    await waitFor(() => expect(screen.getByLabelText('Prompt for Claude')).toBeTruthy());
  });
});

import { parseItems, decodeEntities, apiUrl, loadLive, buildLivePrompt, _clearLiveCache } from '../data/liveQuestions';

const fakeApi = { items: [
  { question_id: 11, title: 'Why &quot;some&quot; means &#39;not all&#39;?', link: 'https://ell.stackexchange.com/q/11', score: 12, answer_count: 3, tags: ['meaning', 'pragmatics'] },
  { question_id: 12, title: 'Closed one', link: 'https://ell.stackexchange.com/q/12', score: 5, answer_count: 1, closed_date: 1 },
  { question_id: 13, title: 'No answers', link: 'https://ell.stackexchange.com/q/13', score: 5, answer_count: 0 },
] };

describe('Live questions (Stack Exchange API)', () => {
  beforeEach(() => _clearLiveCache());
  it('decodes titles and drops closed / unanswered questions', () => {
    expect(decodeEntities('&quot;a&quot; &amp; &#39;b&#39;')).toBe('"a" & \'b\'');
    const got = parseItems(fakeApi, 'ell');
    expect(got.map(x => x.id)).toEqual(['ell-11']);
    expect(requiredAt(got, 0).q).toBe('Why "some" means \'not all\'?');
  });
  it('asks only for recent, top-voted questions of one site', () => {
    const u = apiUrl('english', Date.UTC(2026, 11, 6));
    expect(u).toMatch(/^https:\/\/api\.stackexchange\.com\/2\.3\/questions\?/);
    expect(u).toContain('site=english'); expect(u).toContain('sort=votes'); expect(u).toMatch(/fromdate=\d+/);
  });
  it('caches per site and explains failures', async () => {
    const ok = vi.fn().mockResolvedValue({ ok: true, json: async () => fakeApi });
    await loadLive('ell', ok as any); await loadLive('ell', ok as any);
    expect(ok).toHaveBeenCalledTimes(1);
    const down = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(loadLive('english', down as any)).rejects.toThrow(/Could not reach/);
    const quota = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error_id: 502, error_message: 'too many requests' }) });
    await expect(loadLive('english', quota as any)).rejects.toThrow(/too many requests/);
  });
  it('live prompt points Claude at the real thread', () => {
    const x = requiredAt(parseItems(fakeApi, 'ell'), 0); const s = buildLivePrompt(x);
    for (const bit of [x.q, x.url, 'read the thread', 'semantics', 'pragmatics', 'never invent']) expect(s).toContain(bit);
  });
  it('card: Live spin shows a real thread, and a friendly message when offline', async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => fakeApi }) as any;
    const a = render(<QuestionSpark />);
    fireEvent.click(screen.getByText(/Question Spark/));
    fireEvent.click(screen.getByRole('button', { name: '🌐 Live' }));
    fireEvent.change(screen.getByLabelText(/Site/), { target: { value: 'ell' } });
    fireEvent.click(screen.getByText('🎲 Spin'));
    await waitFor(() => expect(screen.getByText('Why "some" means \'not all\'?')).toBeTruthy());
    expect((screen.getByText('Open the thread') as HTMLAnchorElement).href).toBe('https://ell.stackexchange.com/q/11');
    a.unmount(); _clearLiveCache();
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch')) as any;
    render(<QuestionSpark />);
    fireEvent.click(screen.getByText(/Question Spark/));
    fireEvent.click(screen.getByText('🎲 Spin')); // mode remembered as live
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Could not reach.*Curated/));
    globalThis.fetch = orig;
  });
});
