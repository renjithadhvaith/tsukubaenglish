import { describe, expect, it, vi } from 'vitest';
import { getClient } from '@/arcade/lib/tracking';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: new Proxy({}, { get() { throw new Error('Cloud configuration unavailable'); } }),
}));

describe('probe', () => {
  it('inspects what getClient resolves to', async () => {
    const seen: string[] = [];
    const h = (r: unknown) => seen.push((r as Error)?.stack || String(r));
    process.on('unhandledRejection', h);
    const c = await getClient();
    console.log('RESOLVED_TYPE=' + typeof c + ' TRUTHY=' + !!c);
    let probe = 'n/a';
    try { probe = 'auth=' + typeof (c as any)?.auth; } catch (e) { probe = 'THREW: ' + (e as Error).message; }
    console.log('PROBE=' + probe);
    await new Promise(r => setTimeout(r, 200));
    process.off('unhandledRejection', h);
    console.log('SEEN=' + JSON.stringify(seen, null, 1));
    expect(true).toBe(true);
  });
});
