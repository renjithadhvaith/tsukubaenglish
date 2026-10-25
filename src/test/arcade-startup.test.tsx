import { render, screen, waitFor, cleanup, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';
import App from '@/App';
import { LocksProvider, useLocks } from '@/arcade/lib/locks';
import { DATA } from '@/arcade/lib/core';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); });

describe('Arcade startup', () => {
  it('keeps App wired to the default Arcade export', () => {
    expect(App().type).toBe(Arcade);
  });

  it('renders all seven grade cartridges with an unavailable cloud client', async () => {
    render(<Arcade />);
    expect(DATA).toHaveLength(7);
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (const grade of DATA) expect(screen.getByRole('button', { name: new RegExp(`${esc(grade.book)}.*Grade ${grade.grade}`) })).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem('unitarcade.local.locks')).not.toBeNull());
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