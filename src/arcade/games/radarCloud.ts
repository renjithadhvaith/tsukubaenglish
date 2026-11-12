// @ts-nocheck -- browser + Lovable Cloud glue; checked by radarSkills.test.ts (key derivation) and in Chromium
/* ☁️ Blunder Radar cloud backup (Lovable Cloud / Supabase). One row per passphrase-derived key in `radar_backups`.
   The passphrase never leaves the device: only its SHA-256 hash is used as the row key, so the row is reachable only
   by someone who knows the passphrase (a capability key, like an unguessable link). The row holds the SAME JSON as the
   downloadable backup file, so cloud ⇄ file ⇄ GitHub ⇄ Claude all speak one format.

   12 Nov 2026 (Lovable security finding): the key is now checked on the SERVER. Before, the table itself was open to
   anyone with the app's public key and only the browser's own `.eq('key', …)` kept rows apart — which means it did not:
   one query read every backup, one update overwrote them all. Nobody reaches the table now; these two functions take
   the key as an argument and touch that one row only (audit/proposed/0011_radar_backup_rpc.sql).
   Needs the table from radar-backup.sql plus 0011 (both run once in Lovable). No table / no cloud → clear error. */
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
  if (/radar_backup_(get|put)|PGRST202|Could not find the function/i.test(m)) return 'The cloud backup functions are not in the database yet. Run audit/proposed/0011_radar_backup_rpc.sql once in Lovable (Cloud → Database → SQL).';
  if (/relation .*radar_backups|does not exist|PGRST205|schema cache/i.test(m)) return 'The radar_backups table does not exist yet. Run radar-backup.sql once in Lovable (Cloud → Database → SQL).';
  if (/permission denied/i.test(m)) return 'The cloud refused that. Run audit/proposed/0011_radar_backup_rpc.sql once in Lovable, then try again.';
  if (/Failed to fetch|NetworkError|timed out/i.test(m)) return 'The cloud could not be reached (offline, or blocked on this network).';
  return m || 'Unknown cloud error.';
};
/** save the backup JSON (the exportBackup object) under the passphrase. Returns the stored size. */
export async function cloudSave(passphrase: string, backup: any): Promise<{ ok: true; kb: number } | { ok: false; error: string }> {
  try {
    const key = await backupKey(passphrase); const c = await client();
    /* the server checks the key and writes that one row (it sets updated_at itself) */
    const { error } = await c.rpc('radar_backup_put', { p_key: key, p_profile: backup.profile || 'teacher', p_data: backup });
    if (error) return { ok: false, error: explain(error) };
    return { ok: true, kb: Math.round(JSON.stringify(backup).length / 1024) };
  } catch (e) { return { ok: false, error: explain(e) }; }
}
/** load the backup JSON stored under the passphrase (null when none exists) */
export async function cloudLoad(passphrase: string): Promise<{ ok: true; backup: any | null; at: string } | { ok: false; error: string }> {
  try {
    const key = await backupKey(passphrase); const c = await client();
    /* the function returns a table, so Supabase hands back an array: no key, no row */
    const { data, error } = await c.rpc('radar_backup_get', { p_key: key });
    if (error) return { ok: false, error: explain(error) };
    const row = Array.isArray(data) ? data[0] : data;
    return { ok: true, backup: row ? row.data : null, at: row ? String(row.updated_at || '').slice(0, 16).replace('T', ' ') : '' };
  } catch (e) { return { ok: false, error: explain(e) }; }
}
