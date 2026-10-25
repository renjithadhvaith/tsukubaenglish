import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

describe('probe', () => {
  it('prints cartridge state', () => {
    render(<Arcade />);
    const carts = document.querySelectorAll('button.u-cart');
    console.log('CARTS=' + carts.length);
    const names = screen.getAllByRole('button').map(b => (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim());
    console.log('NAMES=' + JSON.stringify(names, null, 1));
    expect(true).toBe(true);
  });
});
