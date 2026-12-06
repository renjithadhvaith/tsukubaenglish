import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { SparkRefresh } from './sparkrefresh';
import { buildRefreshPrompt } from '../data/sparkRefresh';
import { PAPERS } from '../data/researchSpark';
import { QUESTIONS } from '../data/questionSpark';
afterEach(cleanup);

describe('Spark refresh prompt', () => {
  it('papers prompt names the repo, file, count and the safety rules', () => {
    const s = buildRefreshPrompt('papers', new Date('2026-12-06T00:00:00Z'));
    for (const bit of ['renjithadhvaith/tsukubaenglish', 'researchSpark.ts', `${PAPERS.length} papers`, '2026-12-06', 'Never guess or invent', 'before you edit', 'npx vitest run', 'Publish → Update', 'Do not deploy to Netlify', 'never force-push']) expect(s).toContain(bit);
  });
  it('questions prompt points at the question file and forbids invented threads', () => {
    const s = buildRefreshPrompt('questions');
    for (const bit of ['questionSpark.ts', `${QUESTIONS.length} questions`, 'Never invent Stack Exchange or Reddit thread URLs']) expect(s).toContain(bit);
  });
  it('button shows the prompt in a box and copies it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<SparkRefresh what="papers" />);
    fireEvent.click(screen.getByText(/Get refresh prompt/));
    const box = screen.getByLabelText('Refresh prompt') as HTMLTextAreaElement;
    expect(box.value).toContain('Research Spark');
    fireEvent.click(screen.getByText('📋 Copy refresh prompt'));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(box.value));
  });
});
