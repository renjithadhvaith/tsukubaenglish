import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

describe('probe', () => {
  it('waits then prints cartridge state', async () => {
    render(<Arcade />);
    let n = -1;
    try {
      await waitFor(() => { n = document.querySelectorAll('button.u-cart').length; if (!n) throw new Error('none yet'); }, { timeout: 3000 });
    } catch { /* fall through */ }
    console.log('CARTS_AFTER_WAIT=' + n);
    const msg = document.querySelector('.u-msg')?.textContent || '(no u-msg)';
    console.log('MSG=' + msg);
    console.log('LOCAL=' + String(localStorage.getItem('unitarcade.local.locks')).slice(0, 160));
    expect(true).toBe(true);
  });
});
