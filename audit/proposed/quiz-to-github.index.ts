// 🧠 → 📦 quiz-to-github: copies every teacher question (table quiz_questions) into the GitHub repo as
// src/arcade/data/teacherQuiz.ts, so the questions are part of the code (Lovable preview, ZIP downloads, backups).
// Called by the app after each add / edit / delete in 🔑 Teacher → 🧠 Quiz questions (and by "Save to GitHub now").
// Only the owner (is_owner() = the teacher account) may run it. Needs the secret GITHUB_TOKEN: a fine-grained
// GitHub token for this one repo with "Contents: Read and write". Optional secrets: GITHUB_REPO, GITHUB_BRANCH.
import { createClient } from 'npm:@supabase/supabase-js@2';

// UTF-8 safe base64 (GitHub sends and wants file contents in base64)
function encodeBase64(u8: Uint8Array): string { let b = ''; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(b); }
function decodeBase64(s: string): Uint8Array { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const PATH = 'src/arcade/data/teacherQuiz.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const auth = req.headers.get('Authorization') || '';
    const asCaller = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: owner, error: oe } = await asCaller.rpc('is_owner');
    if (oe) return json({ ok: false, reason: 'owner-check', detail: oe.message }, 403);
    if (owner !== true) return json({ ok: false, reason: 'not-owner' }, 403);
    const token = Deno.env.get('GITHUB_TOKEN');
    if (!token) return json({ ok: false, reason: 'no-token' });
    const repo = Deno.env.get('GITHUB_REPO') || 'renjithadhvaith/tsukubaenglish';
    const branch = Deno.env.get('GITHUB_BRANCH') || 'main';

    /* audit A3: the API gives at most 1,000 rows per request, so read in pages.
       audit C6: everyone may read quiz_questions, so the caller's own client is enough (no service-role key). */
    const rows: any[] = [];
    for (let from = 0; from < 20000; from += 1000) {
      const { data, error } = await asCaller.from('quiz_questions').select('id,kind,grade,unit,question,ja,answer,wrong,pic')
        .order('created_at', { ascending: true }).order('id', { ascending: true }).range(from, from + 999);
      if (error) return json({ ok: false, reason: 'db', detail: error.message }, 500);
      rows.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    const list = (rows || []).map((r: any) => ({ id: r.id, kind: r.kind, grade: r.grade, unit: r.unit || '', question: r.question || '', ja: r.ja || '', answer: r.answer || '', wrong: r.wrong || [], pic: r.pic || '' }));
    const body = '// @ts-nocheck -- written automatically by the Lovable Cloud function quiz-to-github. Do not edit by hand:\n'
      + '// add, change or delete questions in the app (🔑 Teacher → 🧠 Quiz questions); this file is rewritten after each change.\n'
      + `// ${list.length} rows (kind "q" = a question, "hide" = hides one built-in question).\n`
      + 'export const TEACHER_QUIZ = ' + JSON.stringify(list, null, 1) + ';\n';

    const api = `${Deno.env.get('GITHUB_API') || 'https://api.github.com'}/repos/${repo}/contents/${PATH}`;
    const gh = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'learning-hub-quiz-to-github' };
    let sha: string | undefined;
    const cur = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers: gh });
    if (cur.ok) {
      const j = await cur.json(); sha = j.sha;
      const old = new TextDecoder().decode(decodeBase64(String(j.content || '').replace(/\n/g, '')));
      if (old === body) return json({ ok: true, unchanged: true, count: list.length });
      // 🛟 never wipe the copy by mistake (e.g. a call from the empty test database): shrinking by more than half needs { force: true }
      const before = (old.match(/"id":/g) || []).length; let force = false; try { force = !!(await req.clone().json())?.force; } catch { /* no body */ }
      if (!force && before > 10 && list.length < before / 2) return json({ ok: false, reason: 'shrink-guard', before, now: list.length });
    } else if (cur.status !== 404) return json({ ok: false, reason: 'github-read', status: cur.status, detail: (await cur.text()).slice(0, 300) }, 502);
    const put = await fetch(api, { method: 'PUT', headers: { ...gh, 'Content-Type': 'application/json' }, body: JSON.stringify({
      message: `🧠 Teacher questions: ${list.length} (saved from the app)`, content: encodeBase64(new TextEncoder().encode(body)), branch, ...(sha ? { sha } : {}) }) });
    if (!put.ok) return json({ ok: false, reason: 'github-write', status: put.status, detail: (await put.text()).slice(0, 300) }, 502);
    const pj = await put.json();
    return json({ ok: true, count: list.length, commit: pj?.commit?.html_url || '' });
  } catch (e) {
    return json({ ok: false, reason: 'error', detail: String((e as Error)?.message || e) }, 500);
  }
});
