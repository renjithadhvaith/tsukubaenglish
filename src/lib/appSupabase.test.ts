import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ createClient: vi.fn(() => ({ auth: {} })) }));
vi.mock('@supabase/supabase-js', () => ({ createClient: mocks.createClient }));

describe('app-owned Supabase client', () => {
  beforeEach(() => { vi.resetModules(); mocks.createClient.mockClear(); });

  it('uses the specified external project, independent of environment values', async () => {
    const { supabase } = await import('./appSupabase');
    expect(mocks.createClient).not.toHaveBeenCalled();
    expect(supabase.auth).toEqual({});
    expect(mocks.createClient).toHaveBeenCalledWith(
      'https://evtzpttsqccfazdgwyhu.supabase.co',
      'sb_publishable_gvAXLZKs4fppTb4rQEEZfg_ymCU2xWD',
      expect.objectContaining({ auth: {
        storage: window.localStorage,
        storageKey: 'sb-evtzpttsqccfazdgwyhu-auth-token',
        persistSession: true,
        autoRefreshToken: true,
      } }),
    );
    void supabase.auth;
    expect(mocks.createClient).toHaveBeenCalledTimes(1);
  });
});