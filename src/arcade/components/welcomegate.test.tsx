// @ts-nocheck
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, act } from '@testing-library/react';
import { WelcomeGate, gateSeen } from './WelcomeGate';
describe('welcome gate', () => {
  it('shows a word, switches words, and enters once', () => {
    vi.useFakeTimers(); sessionStorage.clear(); const onEnter = vi.fn();
    const r = render(<WelcomeGate onEnter={onEnter} />);
    const w1 = r.container.querySelector('h1').textContent;
    fireEvent.click(r.getByLabelText('Next word'));
    expect(r.container.querySelector('h1').textContent).not.toBe(w1);
    fireEvent.click(r.getByText(/Let’s go/)); act(() => { vi.advanceTimersByTime(600); });
    expect(onEnter).toHaveBeenCalledTimes(1); expect(gateSeen()).toBe(true); vi.useRealTimers();
  });
});
