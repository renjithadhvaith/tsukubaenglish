// @ts-nocheck
/* 🎭 Oops! Theater */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SETS, OopsTheater } from './oopstheater';
import { GAME_META } from './meta';
describe('🎭 Oops! Theater', () => {
  it('every pair differs only around the target sound and has scenes', () => {
    for (const s of SETS) for (const p of s.pairs) {
      expect(p.a.w).not.toBe(p.b.w);
      expect(p.a.line.toLowerCase()).toContain(p.a.w.toLowerCase()); expect(p.b.line.toLowerCase()).toContain(p.b.w.toLowerCase());
      expect(p.a.scene.length).toBeGreaterThan(0); expect(p.b.scene.length).toBeGreaterThan(0);
      for (const l of [...p.a.scene, ...p.b.scene]) expect(l.split(' ')[1]).toMatch(/^(rise|fall|zoom|shake|float|spin|run|splash|grow|wobble|fly|sink)$/);
    }
  });
  it('listen mode: picking a scene gives feedback and records', () => {
    const c = { finish: vi.fn(), record: vi.fn() };
    render(<OopsTheater ctx={c} />); fireEvent.click(screen.getByText('Who said what?'));
    fireEvent.click(document.querySelectorAll('.ot-choice')[0]);
    expect(screen.getByText(/They said/)).toBeInTheDocument(); expect(c.record).toHaveBeenCalled();
  });
  it('duel mode hides the secret until asked', () => {
    render(<OopsTheater ctx={{ finish: vi.fn(), record: vi.fn() }} />); fireEvent.click(screen.getByText('Telepathy Duel'));
    expect(screen.getByText(/Show my secret line/)).toBeInTheDocument(); fireEvent.click(screen.getByText(/Show my secret line/));
    fireEvent.click(screen.getByText(/Hide it & pass/)); expect(screen.getByText(/which scene did your partner say/)).toBeInTheDocument();
  });
  it('is registered', () => { expect(GAME_META.find(g => g.id === 'oops')).toBeTruthy(); });
});
