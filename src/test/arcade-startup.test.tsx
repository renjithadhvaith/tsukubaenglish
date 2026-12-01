import { render, screen, waitFor, cleanup, act, fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';
import App from '@/App';
import { LocksProvider, useLocks } from '@/arcade/lib/locks';
import { DATA } from '@/arcade/lib/core';
import { Keypad } from '@/arcade/components/ui';

vi.mock('@/lib/appSupabase', () => {
  throw new Error('Cloud configuration unavailable');
});

async function localAuth() {
  let api: ReturnType<typeof useLocks> | undefined;
  function Probe() { api = useLocks(); return <span>{api.ready ? 'ready' : 'waiting'}</span>; }
  render(<LocksProvider><Probe /></LocksProvider>);
  await screen.findByText('ready');
  if (!api) throw new Error('Local locks did not initialize');
  return api.auth;
}

describe('six-digit local teacher codes', () => {
  it('uses 000000 for first-time sign-in and refuses 0000', async () => {
    const auth = await localAuth();
    expect(await auth.localTeacher('0000')).toBe(false);
    await act(async () => { expect(await auth.localTeacher('000000')).toBe(true); });
  });

  it.each(['0000', '12345', '1234567', 'abcdef', 'a'.repeat(64)])('resets incompatible stored code %s to 000000', async saved => {
    localStorage.setItem('unitarcade.local.teacher', JSON.stringify(saved));
    const auth = await localAuth();
    await act(async () => { expect(await auth.localTeacher('000000')).toBe(true); });
    expect(JSON.parse(localStorage.getItem('unitarcade.local.teacher') || '{}').digits).toBe(6);
  });

  it('preserves a saved six-digit code and rejects invalid replacements', async () => {
    localStorage.setItem('unitarcade.local.teacher', JSON.stringify('123456'));
    const auth = await localAuth();
    expect(await auth.localTeacher('000000')).toBe(false);
    await act(async () => { expect(await auth.localTeacher('123456')).toBe(true); });
    const saved = localStorage.getItem('unitarcade.local.teacher');
    await auth.setLocalTeacherCode('1234');
    expect(localStorage.getItem('unitarcade.local.teacher')).toBe(saved);
    await auth.setLocalTeacherCode('654321');
    await act(async () => { expect(await auth.localTeacher('654321')).toBe(true); });
    cleanup();
    const reloaded = await localAuth();
    await act(async () => { expect(await reloaded.localTeacher('654321')).toBe(true); });
  });

  it('submits the teacher keypad only after exactly six digits, including Enter', () => {
    const onOk = vi.fn();
    const onChange = vi.fn();
    const view = render(<Keypad value="0000" onChange={onChange} onOk={onOk} shake={false} len={6} requireComplete />);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onOk).not.toHaveBeenCalled();
    view.rerender(<Keypad value="000000" onChange={onChange} onOk={onOk} shake={false} len={6} requireComplete />);
    fireEvent.keyDown(window, { key: '7' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /^OK$/ }));
    expect(onOk).toHaveBeenCalledTimes(1);
    view.rerender(<Keypad value="0000000" onChange={onChange} onOk={onOk} shake={false} len={6} requireComplete />);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onOk).toHaveBeenCalledTimes(1);
  });
});

afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); });

const LOCAL_KEY = 'unitarcade.local.locks';

describe('Arcade startup', () => {
  it('keeps App wired to the default Arcade export', () => {
    expect(App().type).toBe(Arcade);
  });

  it('covers seven grades and shows only the locally opened one when the cloud client is unavailable', async () => {
    expect(DATA.map(g => g.id)).toEqual(['g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9']);
    const opened = DATA[1];
    if (!opened) throw new Error('Missing grade');
    const until = new Date(Date.now() + 30 * 60000).toISOString();
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ [opened.id]: {
      id: opened.id, enabled: true, version: 7, open_until: until, is_default: false, hash: null,
    } }));
    render(<Arcade />);
    // Home shows grades in the carousel by default (since 2026-11-03); each shown grade is one .gc-card.
    await waitFor(() => expect(document.querySelectorAll('.gc-card')).toHaveLength(1));
    const card = document.querySelector('.gc-card');
    expect(card?.textContent).toContain(opened.book);
    expect(card?.textContent).toContain(`Grade ${opened.grade}`);
    // the other six grades stay locked, so none of them is shown
    for (const g of DATA.filter(g => g.id !== opened.id)) {
      expect(card?.textContent).not.toContain(`Grade ${g.grade}`);
    }
    expect(document.body.textContent).not.toContain('Nothing is open right now');
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') as Record<string, unknown>;
      expect(Object.keys(stored)).toEqual(expect.arrayContaining(DATA.map(g => g.id)));
    });
  });

  it('settles into local mode and unlocks a grade using its existing local code', async () => {
    const grade = DATA[0];
    if (!grade) throw new Error('Missing grade');
    const hash = crypto.subtle
      ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('unit-arcade:1234')))).map(x => x.toString(16).padStart(2, '0')).join('')
      : 'plain:1234';
    localStorage.setItem('unitarcade.local.locks', JSON.stringify({ [grade.id]: {
      id: grade.id, enabled: true, version: 7, open_until: null, is_default: false, hash,
    } }));
    let api: ReturnType<typeof useLocks> | undefined;
    function Probe() { api = useLocks(); return <span>{api.ready ? (api.cloud ? 'cloud' : 'local') : 'waiting'}</span>; }
    render(<LocksProvider><Probe /></LocksProvider>);
    await screen.findByText('local');
    expect(api?.rows[grade.id]?.version).toBe(7);
    expect(await api?.unlock(grade.id, '0000')).toBe('bad');
    await act(async () => { expect(await api?.unlock(grade.id, '1234')).toBe('ok'); });
  });
});
