// @ts-nocheck -- browser + Lovable Cloud glue; the merge itself is plain and tested in radarSync.test.ts
/* 🔄 Blunder Radar: keep every device in sync (14 Nov 2026).
   Renjith analysed games on the laptop and the phone showed none of it: everything lived in each browser, and the
   cloud backup only moved when he pressed a button (and "Load from cloud" could not read what it got back).
   Now, once a passphrase is set in 💾 Backup, Blunder Radar syncs by itself: when it opens, when you come back to
   its home screen, and when the tab is hidden. It uses the SAME cloud row and the SAME backup JSON as before.

   How two copies are merged (a three-way merge per part, so nothing is lost and old values do not come back):
   - the device remembers a fingerprint of each part as it was at the last sync (`sync.h`);
   - only this device changed a part → this device's copy; only the other side changed it → the cloud copy;
   - both changed → lists (games, mistakes, cards, analysed games …) are COMBINED by id, this device's entry wins
     when both have the same one; a single value (stats, skill book …) keeps this device's copy;
   - first sync on a device (no fingerprints yet) → lists combined; a single value comes from the side with more
     analysed games (so a new phone takes the laptop's skill book instead of keeping its own empty start). */
import { BACKUP_KEYS, exportBackup, safeSet, ID_OF, CAP } from './radarMemory';
import { cloudLoad, cloudSave } from './radarCloud';

/** a short fingerprint of a value (FNV-1a over its JSON) */
export function fp(v: any): string {
  const s = v === undefined ? 'u' : JSON.stringify(v); let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36) + ':' + s.length.toString(36);
}
const isEmpty = (v: any) => v === undefined || v === null || v === '' || (Array.isArray(v) ? v.length === 0 : typeof v === 'object' && !Object.keys(v).length);

/** combine two lists by id: every entry of `first`, then the entries of `second` it does not have */
export function unionById(first: any[], second: any[], idk: string, cap: number): any[] {
  const a = Array.isArray(first) ? first : []; const b = Array.isArray(second) ? second : [];
  const have = new Set(a.map(x => x && x[idk]));
  const out = [...a, ...b.filter(x => x && x[idk] !== undefined && !have.has(x[idk]))];
  return out.slice(0, Math.max(cap, a.length));
}

export type SyncPart = { key: string; from: 'same' | 'device' | 'cloud' | 'both'; added: number };
/** the merged data for every part, and where each part came from */
export function mergeSync(local: Record<string, any>, cloud: Record<string, any>, base: Record<string, string> | null): { data: Record<string, any>; parts: SyncPart[] } {
  const data: Record<string, any> = {}; const parts: SyncPart[] = [];
  const count = (d: Record<string, any>) => (Array.isArray(d.archive) ? d.archive.length : 0) + (Array.isArray(d.games) ? d.games.length : 0);
  const cloudRicher = count(cloud) > count(local);
  for (const k of BACKUP_KEYS) {
    const L = local[k]; const C = cloud[k]; const idk = ID_OF[k]; const cap = CAP[k] || 500;
    const hl = fp(L), hc = fp(C), b = base ? base[k] : undefined;
    let v: any; let from: SyncPart['from'];
    if (hl === hc) { v = L; from = 'same'; }
    else if (isEmpty(C)) { v = L; from = 'device'; }
    else if (isEmpty(L)) { v = C; from = 'cloud'; }
    else if (b !== undefined && hl === b) { v = C; from = 'cloud'; }      /* only the other device changed it */
    else if (b !== undefined && hc === b) { v = L; from = 'device'; }     /* only this device changed it */
    else if (idk) { v = unionById(L, C, idk, cap); from = 'both'; }       /* both changed (or first sync): combine */
    else { v = b === undefined && cloudRicher ? C : L; from = v === C ? 'cloud' : 'device'; }
    if (v !== undefined) data[k] = v;
    const added = idk ? Math.max(0, (Array.isArray(v) ? v.length : 0) - (Array.isArray(L) ? L.length : 0)) : (from === 'cloud' ? 1 : 0);
    parts.push({ key: k, from, added });
  }
  return { data, parts };
}

/* ---------------- the device side ---------------- */
type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void; del?(k: string): void };
export const syncOn = (store: Store, K: (k: string) => string) => !!String(store.get(K('cloud.pp'), '') || '').trim() && store.get(K('cloud.auto'), true) !== false;
export type SyncResult = { ok: true; at: string; got: number; sent: boolean; parts: SyncPart[] } | { ok: false; error: string };
const running = new Map<string, Promise<SyncResult>>();
const listeners = new Set<() => void>();
export const onSync = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const tell = () => listeners.forEach(f => { try { f(); } catch { /* */ } });

/** pull the cloud copy, merge it in, push the merged copy back. Safe to call often: one run at a time per profile. */
export function syncRadar(store: Store, K: (k: string) => string, profile: string): Promise<SyncResult> {
  const id = K(''); const now = running.get(id); if (now) return now;
  const p = (async (): Promise<SyncResult> => {
    const pp = String(store.get(K('cloud.pp'), '') || '').trim();
    if (pp.length < 8) return { ok: false, error: 'No passphrase yet: set one in 💾 Backup.' };
    store.set(K('sync.state'), { busy: true, at: store.get(K('sync.state'), {} as any).at || '' }); tell();
    try {
      const r = await cloudLoad(pp);
      if (!r.ok) throw new Error(r.error);
      const local = exportBackup(store, K, profile).data;
      const cloud = r.backup && r.backup.app === 'blunder-radar' && r.backup.data ? r.backup.data : {};
      const base = store.get<Record<string, string> | null>(K('sync.h'), null);
      const M = mergeSync(local, cloud, base);
      let got = 0;
      for (const k of BACKUP_KEYS) {
        if (fp(M.data[k]) === fp(local[k])) continue;
        if (!safeSet(store, K(k), M.data[k]).ok) throw new Error('This device is out of storage space (' + k + ').');
        const part = M.parts.find(x => x.key === k); got += part ? part.added : 0;
      }
      const merged = { app: 'blunder-radar', v: 2, at: new Date().toISOString(), profile, data: M.data };
      const cloudSame = BACKUP_KEYS.every(k => fp(M.data[k]) === fp(cloud[k]));
      if (!cloudSame) { const w = await cloudSave(pp, merged); if (!w.ok) throw new Error(w.error); }
      const h: Record<string, string> = {}; BACKUP_KEYS.forEach(k => { h[k] = fp(M.data[k]); });
      store.set(K('sync.h'), h);
      const at = new Date().toISOString();
      store.set(K('sync.state'), { busy: false, at, got, error: '' });
      return { ok: true, at, got, sent: !cloudSame, parts: M.parts };
    } catch (e: any) {
      const error = String((e && e.message) || e || 'Sync failed.');
      store.set(K('sync.state'), { busy: false, at: store.get(K('sync.state'), {} as any).at || '', error });
      return { ok: false, error };
    } finally { running.delete(id); tell(); }
  })();
  running.set(id, p); return p;
}

/** a sync only when it is switched on, and not more often than every `gapMs` (the home screen calls this a lot) */
export function syncSoon(store: Store, K: (k: string) => string, profile: string, gapMs = 20000): Promise<SyncResult> | null {
  if (!syncOn(store, K)) return null;
  const last = Number(store.get(K('sync.try'), 0)) || 0; if (Date.now() - last < gapMs) return null;
  store.set(K('sync.try'), Date.now());
  return syncRadar(store, K, profile);
}
