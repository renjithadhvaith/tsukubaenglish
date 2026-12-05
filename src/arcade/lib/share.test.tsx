import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup, waitFor } from '@testing-library/react';
import { shareLink, SHARE_BASE, termEnd, choiceMinutes, opensText, left, QrBox } from './share';

afterEach(cleanup);

describe('share links v2 (Dec 2026)', () => {
  it('always point to the Lovable address, never Netlify', () => {
    expect(SHARE_BASE).toBe('https://tsukubaenglish.lovable.app/');
    expect(shareLink('abc234defg', 'g5', 'u3', 'quiz')).toBe('https://tsukubaenglish.lovable.app/?s=abc234defg#/g5/u3/quiz');
  });

  it('finds the next end of term (Jul 20, Dec 24, Mar 24)', () => {
    expect(termEnd(new Date(2026, 11, 5, 20, 0)).toDateString()).toBe(new Date(2026, 11, 24).toDateString());
    expect(termEnd(new Date(2026, 11, 25, 9, 0)).toDateString()).toBe(new Date(2027, 2, 24).toDateString());
    expect(termEnd(new Date(2027, 3, 8, 9, 0)).toDateString()).toBe(new Date(2027, 6, 20).toDateString());
  });

  it('turns "until the end of term" into minutes the database accepts (1 to 120 days)', () => {
    const m = choiceMinutes(-1, new Date(2026, 11, 5, 20, 0));
    expect(m).toBeGreaterThan(18 * 1440);
    expect(m).toBeLessThan(20 * 1440);
    expect(choiceMinutes(-1, new Date(2026, 11, 24, 23, 0))).toBe(1440); /* the last evening still gives a full day */
    expect(choiceMinutes(-1, new Date(2027, 2, 25, 9, 0))).toBeLessThanOrEqual(172800);
    expect(choiceMinutes(10080)).toBe(10080);
  });

  it('shows the open count only when the database has it', () => {
    expect(opensText({})).toBe('');
    expect(opensText({ opens: 0 })).toBe('👀 not opened yet');
    expect(opensText({ opens: 1 })).toBe('👀 1 open');
    expect(opensText({ opens: 12 })).toBe('👀 12 opens');
  });

  it('says days for long links', () => {
    expect(left(Date.now() + 7 * 86400000)).toBe('7 days');
    expect(left(Date.now() + 90 * 60000)).toMatch(/^1 h (29|30) min$/);
  });

  it('draws a QR code for the link', async () => {
    const { container } = render(<QrBox text={shareLink('abc234defg', 'g5', 'u3', 'quiz')} />);
    await waitFor(() => expect(container.querySelector('.sh-qr svg')).not.toBeNull());
    expect(container.querySelectorAll('.sh-qr svg rect, .sh-qr svg path').length).toBeGreaterThan(0);
  });
});
