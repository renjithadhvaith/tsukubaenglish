import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { allLockIds, store } from './core';
import { go } from './router';

/* The app uses its own Supabase client. If it is missing,
   the app still runs and keeps locks on this device only ("local mode"). */
const found = import.meta.glob('/src/lib/appSupabase.ts');
async function bounded<T>(work: PromiseLike<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(work),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Cloud connection timed out')), 5000); }),
    ]);
  } finally { if (timer !== undefined) clearTimeout(timer); }
}
/** The cloud client file exists but could not be downloaded (slow or blocked Wi-Fi). NOT the same as "no cloud". */
export const CLOUD_AWAY = Symbol('cloud-away');
/** true when the error means "the file did not arrive", not "the file is broken or not configured" */
export function isDownloadError(e: unknown): boolean {
  const m = String((e as any)?.message || e || '');
  return /timed out|dynamically imported module|Importing a module script failed|Failed to fetch|Load failed|NetworkError|ChunkLoadError/i.test(m);
}
/** null = this project has no cloud (local mode). CLOUD_AWAY = cloud project, client not reachable right now.
    Audit A2: a slow download must never turn a classroom tablet into local mode, where every code is 0000. */
export async function loadClient(loaders: Record<string, () => Promise<unknown>> = found, hadCloud: () => boolean = () => Object.keys(store.get('lock.cache', {})).length > 0): Promise<any> {
  const k = Object.keys(loaders)[0];
  if (!k) return null;
  const loader = loaders[k];
  if (!loader) return null;
  try {
    const m: any = await bounded(loader());
    const client = m.supabase || m.default || null;
    // Access the lazy client's API now so missing configuration also enters local mode.
    if (!client?.auth || typeof client.rpc !== 'function') return null;
    return client;
  } catch (e) {
    /* a device that has used cloud locks before never falls back to default local codes */
    return isDownloadError(e) || hadCloud() ? CLOUD_AWAY : null;
  }
}

/** Result of the last code check (read by the lock screen). server=true when the server counted the try. */
export const lastTry = { server: false, waitUntil: 0, left: -1 };
const isMissingFn = (e: any) => !!e && (e.code === 'PGRST202' || e.code === '42883' || /could not find the function|does not exist/i.test(e.message || ''));
function deviceId(): string {
  let d = store.get<string>('device.id', '');
  if (!d || d.length < 8) { d = 'd' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); store.set('device.id', d); }
  return d;
}
let sharedClient: any = null;
/** Teacher: clear the server's wrong-code counters for these locks (and their units). 'missing' = SQL 0003 not run yet. */
export async function teacherClearTries(ids: string[]): Promise<'ok' | 'missing' | string> {
  const c = sharedClient; if (!c) return 'missing';
  try { const { error } = await c.rpc('teacher_clear_tries', { lock_ids: ids }); if (!error) return 'ok'; return isMissingFn(error) ? 'missing' : (error.message || 'error'); } catch { return 'offline'; }
}

/** 🏠 Tsunagi's world locks (Nov 2026, SQL 0008): the TV in his house and the Grade 5 / Grade 6 albums in his chest.
    4-number codes, set by the teacher. Until SQL 0008 is run there is no row, so they stay open (isOpen: no row = open). */
export const EXTRA_LOCKS: { id: string; label: string }[] = [
  { id: 'xtra.tv', label: '📺 Renji’s English Show (the TV in Tsunagi’s house)' },
  { id: 'xtra.album5', label: '🟧 Grade 5 album (Planet Kizuna, in the treasure chest)' },
  { id: 'xtra.album6', label: '🟦 Grade 6 album (Earth Album, in the treasure chest)' },
];
/** 🎟️ friend pass on this device (lib/pass.tsx saves it; read here without importing it, to avoid an import loop) */
const passOn = (): boolean => { const p = store.get<{ until?: number } | null>('ua.pass', null); return !!p && (p.until || 0) > Date.now(); };
export const isExtraLock = (id: string): boolean => id.startsWith('xtra.');
export type LockRow = { id: string; enabled: boolean; version: number; open_until: string | null; is_default: boolean };
type LocalRow = LockRow & { hash: string | null };

async function sha(s: string): Promise<string> {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('unit-arcade:' + s));
    return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  } catch { return 'plain:' + s; }
}
export const LOCAL_TEACHER_DEFAULT = '000000';
export const LOCAL_TEACHER_DIGITS = 6;
export const validTeacherCode = (code: string): boolean => /^[0-9]{6}$/.test(code);
type TeacherCode = { digits: 6; hash: string };
async function localTeacherHash(): Promise<string> {
  const saved = store.get<unknown>('local.teacher', null);
  if (saved && typeof saved === 'object' && 'digits' in saved && saved.digits === 6 &&
      'hash' in saved && typeof saved.hash === 'string' &&
      (/^[a-f0-9]{64}$/.test(saved.hash) || /^plain:[0-9]{6}$/.test(saved.hash))) return saved.hash;
  // Legacy hashes cannot establish the code's length. Reset those and invalid values.
  const code = typeof saved === 'string' && validTeacherCode(saved) ? saved : LOCAL_TEACHER_DEFAULT;
  const hash = await sha(code);
  store.set('local.teacher', { digits: LOCAL_TEACHER_DIGITS, hash } satisfies TeacherCode);
  sessionStorage.removeItem('ua.localTeacher');
  return hash;
}
function localRows(): Record<string, LocalRow> {
  const m = store.get<Record<string, LocalRow>>('local.locks', {});
  let changed = false;
  [...allLockIds(), 'home#universe'].forEach(id => { if (!m[id]) { m[id] = { id, enabled: true, version: 1, open_until: null, is_default: true, hash: null }; changed = true; } });
  if (changed) store.set('local.locks', m);
  return m;
}
async function localCheck(row: LocalRow | undefined, code: string) {
  if (!row) return false;
  if (row.hash === null) return code === '0000';
  return row.hash === (await sha(code));
}

type Upd = { code?: string; enabled?: boolean; openMinutes?: number; relock?: boolean };
type LocksApi = {
  ready: boolean; cloud: boolean; online: boolean; teacher: boolean; rows: Record<string, LockRow>;
  isOpen: (id: string) => boolean;
  unlock: (id: string, code: string) => Promise<'ok' | 'bad' | 'offline'>;
  refresh: () => Promise<void>;
  teacherUpdate: (ids: string[], u: Upd) => Promise<string | null>;
  auth: {
    session: boolean; email: string;
    hasOwner: () => Promise<boolean>;
    signIn: (e: string, p: string) => Promise<string | null>;
    signUp: (e: string, p: string) => Promise<string | null>;
    signOut: () => Promise<void>;
    /** sends the "reset your password" email; the link comes back to this app (see RECOVERY below) */
    resetPassword: (e: string) => Promise<string | null>;
    /** true after the teacher opened the reset link: the Teacher page then asks for a new password */
    recovery: boolean;
    setNewPassword: (p: string) => Promise<string | null>;
    /** after "New password saved": go on to the Teacher panel */
    endRecovery: () => void;
    localTeacher: (code: string) => Promise<boolean>;
    setLocalTeacherCode: (code: string) => Promise<void>;
    endLocalTeacher: () => void;
  };
};
const Ctx = createContext<LocksApi>(null as any);

/* 🔑 Forgot password (11 Nov 2026). The reset email links back to this app with ?reset=1, and the cloud
   adds its own sign-in token (#access_token=…&type=recovery, or ?code=…). The cloud client reads that
   token itself; we only have to remember that this visit is a password reset, before anything clears it,
   and then send the teacher to the Teacher page to choose a new password. */
const RECOVERY_KEY = 'ua.recovery';
function noteRecovery(): boolean {
  try {
    if (typeof location === 'undefined') return false;
    /* the marker alone is not enough: the link must also carry the cloud's own reset token */
    const hit = /type=recovery/.test(location.hash) || (/(^|[?&])reset=1(&|$)/.test(location.search) && /(^|[?&])code=[^&]+/.test(location.search));
    if (hit) sessionStorage.setItem(RECOVERY_KEY, '1');
    return sessionStorage.getItem(RECOVERY_KEY) === '1';
  } catch { return false; }
}
const RECOVERY_AT_LOAD = noteRecovery();
/** where the reset email sends the teacher back to: this page, with no #route and a marker */
export function resetRedirect(): string {
  try { return location.origin + location.pathname + '?reset=1'; } catch { return ''; }
}
/* 🌉 Tsunagi's house and planet are drawn in their own React root (components/open.ts), outside LocksProvider.
   The provider shares its latest value here, so useLocks() works there too and updates when the locks change (Nov 2026). */
let shared: LocksApi | null = null; const sharedSubs = new Set<() => void>();
export function useLocks(): LocksApi {
  const c = useContext(Ctx); const [, bump] = useState(0);
  useEffect(() => { if (c) return; const f = () => bump(n => n + 1); sharedSubs.add(f); return () => { sharedSubs.delete(f); }; }, [c]);
  return c ?? (shared as LocksApi); /* null only outside the app (a component test): callers treat that as open */
}

export function LocksProvider({ children }: { children: React.ReactNode }) {
  const [client, setClient] = useState<any>(undefined);
  const [rows, setRows] = useState<Record<string, LockRow>>(() => store.get('lock.cache', {}));
  const [unlocks, setUnlocks] = useState<Record<string, number>>(() => store.get('unlocks', {}));
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  /* 10 Dec 2026: the teacher's own phone showed the Grade 5 lock for a second every time the tab came back (the phone
     had reloaded the page, and "teacher" started as false until the cloud answered). Remember the last confirmed answer,
     but only while this device still holds a signed-in session (or the local teacher flag), so a student device that never
     signed in still starts locked. The cloud's answer always replaces it within a second. */
  const [teacher, setTeacherState] = useState<boolean>(() => {
    try {
      const signedIn = !!localStorage.getItem('sb-evtzpttsqccfazdgwyhu-auth-token') || sessionStorage.getItem('ua.localTeacher') === '1';
      return signedIn && store.get<boolean>('teacher.cache', false) === true;
    } catch { return false; }
  });
  const setTeacher = useCallback((v: boolean) => { setTeacherState(v); try { store.set('teacher.cache', v); } catch { /* ignore */ } }, []);
  const [session, setSession] = useState(false);
  const [email, setEmail] = useState('');
  const [recovery, setRecovery] = useState(RECOVERY_AT_LOAD);
  const [, setTick] = useState(0);
  const clientRef = useRef<any>(undefined);
  /* cloud project, but the client file has not arrived yet (audit A2): saved locks stay, nothing opens with 0000 */
  const [away, setAway] = useState(false);
  const awayRef = useRef(false);

  useEffect(() => {
    let dead = false; let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => {
      void loadClient().then(c => {
        if (dead) return;
        if (c === CLOUD_AWAY) {
          /* keep the saved lock list, show "offline", and try again in a minute (and when the network comes back) */
          awayRef.current = true; setAway(true); setOnline(false); setReady(true);
          timer = setTimeout(load, 60000);
          return;
        }
        awayRef.current = false; setAway(false);
        clientRef.current = c; sharedClient = c; setClient(c);
      });
    };
    const back = () => { if (awayRef.current) { if (timer !== undefined) clearTimeout(timer); load(); } };
    load();
    window.addEventListener('online', back);
    return () => { dead = true; if (timer !== undefined) clearTimeout(timer); window.removeEventListener('online', back); };
  }, []);

  const busy = useRef<Promise<void> | null>(null); const queued = useRef<Promise<void> | null>(null); const lastRefresh = useRef(0);
  const refreshNow = useCallback(async () => {
    const c = clientRef.current;
    if (c === undefined) return;
    if (c === null) {
      await localTeacherHash();
      setRows(localRows()); setOnline(true); setReady(true);
      setTeacher(sessionStorage.getItem('ua.localTeacher') === '1');
      return;
    }
    try {
      const { data, error }: any = await bounded(c.rpc('lock_status'));
      if (error) throw error;
      const m: Record<string, LockRow> = {};
      (data || []).forEach((r: LockRow) => { m[r.id] = r; });
      setRows(m); store.set('lock.cache', m); setOnline(true);
    } catch { setOnline(false); }
    try {
      const { data }: any = await bounded(c.auth.getSession());
      const s = data && data.session;
      setSession(!!s); setEmail(s?.user?.email || '');
      /* a failed owner check (slow Wi-Fi, token refreshing) keeps the last answer instead of flashing the locks */
      if (s) { const r: any = await bounded(c.rpc('is_owner')); if (!r.error) setTeacher(!!r.data); } else setTeacher(false);
    } catch { /* ignore */ }
    setReady(true);
  }, [setTeacher]);
  /** One refresh at a time (audit A10). A call made while one is running waits, then runs once more,
      so the caller always gets data newer than its own change and an old answer never lands on top of a new one. */
  const refresh = useCallback((): Promise<void> => {
    const run = (): Promise<void> => {
      lastRefresh.current = Date.now();
      const p = refreshNow().finally(() => { if (busy.current === p) busy.current = null; });
      busy.current = p; return p;
    };
    if (!busy.current) return run();
    if (!queued.current) queued.current = busy.current.then(() => { queued.current = null; return run(); });
    return queued.current;
  }, [refreshNow]);

  useEffect(() => {
    if (client === undefined) return;
    refresh();
    const t = setInterval(() => { refresh(); setTick(x => x + 1); }, 60000);
    /* page changes: at most one lock check every 4 s (each one is 2–3 requests on school Wi-Fi) */
    const h = () => { if (Date.now() - lastRefresh.current > 4000) refresh(); };
    window.addEventListener('hashchange', h);
    let sub: any;
    try {
      if (client) sub = client.auth.onAuthStateChange((event: string) => {
        if (event === 'PASSWORD_RECOVERY') { try { sessionStorage.setItem(RECOVERY_KEY, '1'); } catch { /* ignore */ } setRecovery(true); go('teacher'); }
        setTimeout(refresh, 0);
      });
    } catch { /* ignore */ }
    /* the reset link was opened: wait until the cloud has read its token from the address, then go to the Teacher page */
    if (client && RECOVERY_AT_LOAD) {
      void Promise.resolve(client.auth.getSession()).then(() => {
        try { if (/(^|[?&])reset=1(&|$)/.test(location.search)) history.replaceState(null, '', location.pathname + '#/teacher'); } catch { /* ignore */ }
        go('teacher');
      }).catch(() => { /* ignore */ });
    }
    return () => { clearInterval(t); window.removeEventListener('hashchange', h); try { sub?.data?.subscription?.unsubscribe(); } catch { /* ignore */ } };
  }, [client, refresh]);

  const isOpen = (id: string) => {
    if (teacher) return true;
    if (passOn()) return true; /* 🎟️ friend pass: the whole app is open on this device until the pass ends (lib/pass.tsx) */
    const r = rows[id];
    /* no saved row: open only when the lock list really loaded (or local mode). A blocked or failed cloud request
       (school network blocking the cloud, 24 Nov 2026) must keep everything closed, never open every grade. */
    if (!r) return ready && !away && online && (client === null || Object.keys(rows).length > 0);
    if (!r.enabled) return true;
    if (r.open_until && new Date(r.open_until).getTime() > Date.now()) return true;
    return unlocks[id] === r.version;
  };

  const unlock = async (id: string, code: string): Promise<'ok' | 'bad' | 'offline'> => {
    const c = clientRef.current;
    let ok = false; let version = rows[id]?.version ?? 1;
    lastTry.server = false; lastTry.waitUntil = 0; lastTry.left = -1;
    if (!c && awayRef.current) return 'offline';
    if (!c) {
      const lr = localRows(); ok = await localCheck(lr[id], code); version = lr[id]?.version ?? 1;
    } else {
      try {
        // Server-side try limit (migration 0003). Falls back to the old check until that SQL has run.
        const t: any = await c.rpc('verify_try', { lock_id: id, code, device: deviceId() });
        if (t.error && !isMissingFn(t.error)) return 'offline';
        if (!t.error) {
          const r = Array.isArray(t.data) ? t.data[0] : t.data;
          ok = !!(r && r.ok); if (r && r.version) version = r.version;
          lastTry.server = true; lastTry.left = r && typeof r.tries_left === 'number' ? r.tries_left : -1;
          lastTry.waitUntil = r && r.wait_until ? new Date(r.wait_until).getTime() : 0;
        } else {
          const { data, error } = await c.rpc('verify_code', { lock_id: id, code });
          if (error) return 'offline';
          const r = Array.isArray(data) ? data[0] : data;
          ok = !!(r && r.ok); if (r && r.version) version = r.version;
        }
      } catch { return 'offline'; }
    }
    if (!ok) return 'bad';
    const u = { ...unlocks, [id]: version }; setUnlocks(u); store.set('unlocks', u);
    setRows(prev => (prev[id] ? { ...prev, [id]: { ...prev[id], version } } : prev));
    return 'ok';
  };

  const teacherUpdate = async (ids: string[], u: Upd): Promise<string | null> => {
    if (u.code !== undefined) {
      const extra = ids.length > 0 && ids.every(isExtraLock); /* 🏠 Tsunagi's world: 4 numbers (SQL 0008) */
      if (extra ? !/^[0-9]{4}$/.test(u.code) : !/^[0-9]{6}$/.test(u.code)) return extra ? 'The code must be 4 numbers.' : 'The code must be 6 numbers.';
    }
    const c = clientRef.current;
    if (!c && awayRef.current) return 'Offline. Try again when the internet is back.';
    if (!c) {
      const m = localRows(); const h = u.code !== undefined ? await sha(u.code) : null;
      ids.forEach(id => {
        const r = m[id]; if (!r) return;
        if (u.code !== undefined) { r.hash = u.code === '0000' ? null : h; r.is_default = u.code === '0000'; r.version += 1; }
        if (u.enabled !== undefined) r.enabled = u.enabled;
        if (u.openMinutes !== undefined) r.open_until = new Date(Date.now() + u.openMinutes * 60000).toISOString();
        if (u.relock) { r.open_until = null; r.version += 1; }
      });
      store.set('local.locks', m); await refresh(); return null;
    }
    const { error } = await c.rpc('teacher_update', {
      lock_ids: ids, new_code: u.code ?? null, new_enabled: u.enabled ?? null,
      open_minutes: u.openMinutes ?? null, relock: !!u.relock,
    });
    await refresh();
    return error ? (error.message || 'Something went wrong.') : null;
  };

  const auth = {
    session, email,
    hasOwner: async () => { const c = clientRef.current; if (!c) return true; try { const r = await c.rpc('has_owner'); if (r.error) return true; /* cloud unreachable: show Sign in, never Create account */ return !!r.data; } catch { return true; } },
    signIn: async (e: string, p: string) => {
      const c = clientRef.current; if (!c) return 'Cloud is not connected.';
      const { error } = await c.auth.signInWithPassword({ email: e, password: p });
      if (error) return error.message;
      await c.rpc('claim_owner'); await refresh(); return null;
    },
    signUp: async (e: string, p: string) => {
      const c = clientRef.current; if (!c) return 'Cloud is not connected.';
      const { data, error } = await c.auth.signUp({ email: e, password: p });
      if (error) return error.message;
      if (!data.session) return 'Check your email to confirm the account, then sign in.';
      await c.rpc('claim_owner'); await refresh(); return null;
    },
    signOut: async () => { const c = clientRef.current; if (c) await c.auth.signOut(); try { sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ } setRecovery(false); await refresh(); },
    resetPassword: async (e: string) => {
      const c = clientRef.current; if (!c) return 'Cloud is not connected.';
      const { error } = await c.auth.resetPasswordForEmail(e.trim(), { redirectTo: resetRedirect() });
      return error ? error.message : null;
    },
    recovery,
    setNewPassword: async (p: string) => {
      const c = clientRef.current; if (!c) return 'Cloud is not connected.';
      if (p.length < 8) return 'Please use at least 8 letters or numbers.';
      const { error } = await c.auth.updateUser({ password: p });
      if (error) return error.message;
      /* the marker goes now (a reload must not ask again); the screen stays until the teacher presses Continue */
      try { sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ }
      await c.rpc('claim_owner'); await refresh(); return null;
    },
    endRecovery: () => { try { sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ } setRecovery(false); },
    localTeacher: async (code: string) => {
      if (awayRef.current || clientRef.current) return false; /* the local teacher code is for local mode only */
      if (!validTeacherCode(code)) return false;
      const saved = await localTeacherHash();
      const ok = saved === (await sha(code));
      if (ok) { sessionStorage.setItem('ua.localTeacher', '1'); setTeacher(true); }
      return ok;
    },
    setLocalTeacherCode: async (code: string) => {
      if (!validTeacherCode(code)) return;
      store.set('local.teacher', { digits: LOCAL_TEACHER_DIGITS, hash: await sha(code) } satisfies TeacherCode);
    },
    endLocalTeacher: () => { sessionStorage.removeItem('ua.localTeacher'); setTeacher(false); },
  };

  const api: LocksApi = { ready, cloud: !!client || away, online, teacher, rows, isOpen, unlock, refresh, teacherUpdate, auth };
  shared = api;
  useEffect(() => { sharedSubs.forEach(f => { try { f(); } catch { /* ignore */ } }); });
  return (
    <Ctx.Provider value={api}>
      {children}
    </Ctx.Provider>
  );
}
