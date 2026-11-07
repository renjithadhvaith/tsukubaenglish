import { render, screen, waitFor, cleanup, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';
import App from '@/App';
import { LocksProvider, useLocks } from '@/arcade/lib/locks';
import { DATA } from '@/arcade/lib/core';

vi.mock('@/integrations/supabase/client', () => {
  throw new Error('Cloud configuration unavailable');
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
