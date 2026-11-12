// @ts-nocheck -- browser + Lovable Cloud glue; checked by radarSkills.test.ts (key derivation) and in Chromium
/* ☁️ Blunder Radar cloud backup (Lovable Cloud / Supabase). One row per passphrase-derived key in `radar_backups`.
   The passphrase never leaves the device: only its SHA-256 hash is used as the row key, so the row is reachable only
   by someone who knows the passphrase (a capability key, like an unguessable link). The row holds the SAME JSON as the
   downloadable backup file, so cloud ⇄ file ⇄ GitHub ⇄ Claude all speak one format.
   Needs the table from radar-backup.sql (run once in Lovable). No table / no cloud → clear error, nothing invented. */
const found = import.meta.glob('/src/integrations/supabase/client.ts');

export async function backupKey(passphrase: string): Promise<string> {
  const data = new TextEncoder().encode('blunder-radar:' + passphrase.normalize('NFKC').trim());
  const h = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function client(): Promise<any> {
  const path = '/src/integrations/supabase/client.ts';
  if (!found[path]) throw new Error('This build has no Lovable Cloud connection.');
  const mod: any = await found[path]();
  const c = mod.supabase || mod.default; if (!c) throw new Error('The cloud client could not be loaded.');
  return c;
}
const explain = (e: any): string => {
  const m = String((e && (e.message || e.error_description)) || e || '');
  if (/relation .*radar_backups|does not exist|PGRST205|schema cache/i.test(m)) return 'The radar_backups table does not exist yet. Run radar-backup.sql once in Lovable (Cloud → Database → SQL).';
  if (/Failed to fetch|NetworkError|timed out/i.test(m)) return 'The cloud could not be reached (offline, or blocked on this network).';
  return m || 'Unknown cloud error.';
};
/** save the backup JSON (the exportBackup object) under the passphrase. Returns the stored size. */
export async function cloudSave(passphrase: string, backup: any): Promise<{ ok: true; kb: number } | { ok: false; error: string }> {
  try {
    const key = await backupKey(passphrase); const c = await client();
    const { error } = await c.from('radar_backups').upsert({ key, profile: backup.profile || 'teacher', data: backup, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) return { ok: false, error: explain(error) };
    return { ok: true, kb: Math.round(JSON.stringify(backup).length / 1024) };
  } catch (e) { return { ok: false, error: explain(e) }; }
}
/** load the backup JSON stored under the passphrase (null when none exists) */
export async function cloudLoad(passphrase: string): Promise<{ ok: true; backup: any | null; at: string } | { ok: false; error: string }> {
  try {
    const key = await backupKey(passphrase); const c = await client();
    const { data, error } = await c.from('radar_backups').select('data, updated_at').eq('key', key).maybeSingle();
    if (error) return { ok: false, error: explain(error) };
    return { ok: true, backup: data ? data.data : null, at: data ? String(data.updated_at || '').slice(0, 16).replace('T', ' ') : '' };
  } catch (e) { return { ok: false, error: explain(e) }; }
}
