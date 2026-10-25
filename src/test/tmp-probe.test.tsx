import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

describe('probe', () => {
  it('drives the code dialog', async () => {
    const user = userEvent.setup();
    render(<Arcade />);
    await waitFor(() => expect(localStorage.getItem('unitarcade.local.locks')).not.toBeNull());
    await user.click(screen.getByRole('button', { name: /I have a code/ }));
    const inputs = Array.from(document.querySelectorAll('input')).map(i => `${i.type}|${i.placeholder || ''}|${i.getAttribute('aria-label') || ''}`);
    console.log('INPUTS=' + JSON.stringify(inputs));
    const btns = screen.getAllByRole('button').map(b => (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim());
    console.log('BTNS=' + JSON.stringify(btns));
    expect(true).toBe(true);
  });
});
