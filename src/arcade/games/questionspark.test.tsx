import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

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
    for (const l of searchLinks(QUESTIONS[0])) expect(l.url).toMatch(/\/search\/?\?q=/);
  });
  it('prompt asks for HS level, semantics/pragmatics, examples, sources', () => {
    const s = buildQuestionPrompt(QUESTIONS[0]);
    for (const bit of [QUESTIONS[0].q, 'high-school', 'semantics', 'pragmatics', 'example sentences', 'Sources', 'never invent']) expect(s).toContain(bit);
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
