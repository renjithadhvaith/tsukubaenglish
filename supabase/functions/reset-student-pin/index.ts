// 🔑 reset-student-pin: the teacher gives a student a new 4-number PIN (11 Nov 2026).
// Students sign in with school/grade/class/number + PIN (src/arcade/lib/studentId.ts). Their password in the
// cloud is "<PIN>-<seat id>", e.g. "4821-g7-1-12" or "4821-sakura-g7-1-12". Only the server may change another
// person's password, so this runs here with the service key, and only for:
//   • a caller who is the owner (is_owner() = the teacher account), and
//   • a target whose sign-in name is a seat address (…@class.invalid) — never a teacher or other real email.
// Stars, scores and the nickname stay: only the PIN changes.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const SEAT = /^(?:[a-z]{2,12}-)?g\d-\d{1,2}-\d{1,2}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, reason: 'method' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!, service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const asCaller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { data: owner, error: oe } = await asCaller.rpc('is_owner');
    if (oe) return json({ ok: false, reason: 'owner-check', detail: oe.message }, 403);
    if (owner !== true) return json({ ok: false, reason: 'not-owner' }, 403);

    let body: any = {}; try { body = await req.json(); } catch { /* empty */ }
    const target = String(body?.target || ''), pin = String(body?.pin || '');
    if (!/^[0-9a-f-]{36}$/i.test(target)) return json({ ok: false, reason: 'bad-target' }, 400);
    if (!/^[0-9]{4}$/.test(pin)) return json({ ok: false, reason: 'bad-pin' }, 400);

    const admin = createClient(url, service, { auth: { persistSession: false } });
    const { data: u, error: ue } = await admin.auth.admin.getUserById(target);
    if (ue || !u?.user) return json({ ok: false, reason: 'no-user' }, 404);
    const email = String(u.user.email || '').toLowerCase();
    const at = email.indexOf('@');
    const local = at > 0 ? email.slice(0, at) : '';
    if (!email.endsWith('@class.invalid') || !SEAT.test(local)) return json({ ok: false, reason: 'not-a-student-seat' }, 400);

    const { error: pe } = await admin.auth.admin.updateUserById(target, { password: `${pin}-${local}` });
    if (pe) return json({ ok: false, reason: 'update', detail: pe.message }, 500);
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, reason: 'error', detail: String((e as Error)?.message || e) }, 500);
  }
});
