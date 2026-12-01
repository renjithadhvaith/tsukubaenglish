import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

const URL = 'https://evtzpttsqccfazdgwyhu.supabase.co';
const KEY = 'sb_publishable_gvAXLZKs4fppTb4rQEEZfg_ymCU2xWD';

function createAppClient() {
  return createClient<Database>(URL, KEY, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
        );
        new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
        // Publishable keys are opaque, not bearer JWTs. Keep actual user tokens.
        if (headers.get('Authorization') === `Bearer ${KEY}`) headers.delete('Authorization');
        headers.set('apikey', KEY);
        return fetch(input, { ...init, headers });
      },
    },
    auth: {
      ...(typeof window !== 'undefined' ? { storage: window.localStorage } : {}),
      storageKey: 'sb-evtzpttsqccfazdgwyhu-auth-token',
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

// Initialize only on use so importing the app during SSR does not touch storage.
let client: ReturnType<typeof createAppClient> | undefined;
export const supabase = new Proxy({} as ReturnType<typeof createAppClient>, {
  get(_, property) {
    client ??= createAppClient();
    return Reflect.get(client, property, client);
  },
});