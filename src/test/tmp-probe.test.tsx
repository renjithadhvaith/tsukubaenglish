import { render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Arcade from '@/arcade/Arcade';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

describe('probe', () => {
  it('prints the unhandled rejection stack', async () => {
    const seen: string[] = [];
    const h = (r: unknown) => seen.push((r as Error)?.stack || String(r));
    process.on('unhandledRejection', h);
    render(<Arcade />);
    await waitFor(() => expect(localStorage.getItem('unitarcade.local.locks')).not.toBeNull());
    await new Promise(r => setTimeout(r, 300));
    process.off('unhandledRejection', h);
    console.log('SEEN=' + JSON.stringify(seen, null, 1));
    expect(true).toBe(true);
  });
});
