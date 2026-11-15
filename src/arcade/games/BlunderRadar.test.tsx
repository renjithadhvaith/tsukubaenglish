// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🛡️ Blunder Radar opens: the home screen must render for a student and for a signed-in teacher.
   15 Nov 2026: a sync check read `screen` before its useState line, so the page crashed on every device
   ("This page didn't load"). This test renders the real component, so a crash like that fails here first. */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('../lib/speech', () => ({ say: () => {}, stopSpeech: () => {}, speak: () => Promise.resolve() }));
const locks = { teacher: false };
vi.mock('../lib/locks', async (orig) => ({ ...(await orig()), useLocks: () => ({ teacher: locks.teacher, ready: true, online: false, rows: {}, isOpen: () => true, auth: { email: '' } }) }));
import BlunderRadar from './BlunderRadar';

const hooks = { ask: () => null, record: () => {}, done: () => {}, gid: 'g7', uid: 'u1', items: [] };

describe('🛡️ Blunder Radar', () => {
  it('opens its home screen for a student', () => {
    locks.teacher = false;
    render(<BlunderRadar hooks={hooks} />);
    expect(screen.getAllByText(/Blunder Radar/).length).toBeGreaterThan(0);
    cleanup();
  });
  it('opens its home screen for a signed-in teacher (the sync check runs)', () => {
    locks.teacher = true;
    render(<BlunderRadar hooks={hooks} />);
    expect(screen.getAllByText(/Blunder Radar/).length).toBeGreaterThan(0);
    cleanup();
  });
});
