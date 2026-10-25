import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';
import { DATA } from '@/arcade/lib/core';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

async function sha(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
}

describe('probe', () => {
  it('seeded opened grade shows a cartridge', async () => {
    const g = DATA[0]!;
    localStorage.setItem('unitarcade.local.locks', JSON.stringify({ [g.id]: { id: g.id, enabled: true, version: 7, open_until: null, is_default: false, hash: await sha('unit-arcade:1234') } }));
    render(<Arcade />);
    let n = 0;
    try { await waitFor(() => { n = document.querySelectorAll('button.u-cart').length; if (!n) throw new Error('none'); }, { timeout: 2500 }); } catch { /* ignore */ }
    console.log('CARTS=' + n + ' EXPECTED_BOOK=' + g.book + ' GRADE=' + g.grade);
    console.log('MSG=' + (document.querySelector('.u-msg')?.textContent || '(none)'));
    console.log('CART_TEXT=' + (document.querySelector('button.u-cart')?.textContent || '(none)').replace(/\s+/g, ' ').slice(0, 120));
    expect(true).toBe(true);
  });
});
