// @ts-nocheck -- checked by Learning Hub tests; UI helper, skip strict type rules for this file
/* 🎟️ Friend pass (9 Dec 2026): share the WHOLE Learning Hub with a friend for a week, a month or a year.
   - Teacher panel → 🎟️ Friend pass: a name + how long → a link <site>/#/pass/<id> (+ QR code). ⛔ Close now ends it.
   - The friend opens the link once: this device remembers the pass (localStorage) and every grade, unit and activity is
     open until the pass ends. Teacher settings (🔑 Teacher, 📈 Statistics, codes) are hidden on that device.
   - The app asks the server again when it starts and every hour, so ⛔ Close now reaches the friend's device too.
   Server: drizzle/migrations/0011_friend_pass.sql (pass_create / pass_list / pass_close / pass_check). */
import { useEffect, useState } from 'react';
import { store } from './core';
import { getClient } from './tracking';
import { go } from './router';
import { QrBox, SHARE_BASE, fmt, left } from './share';

const KEY = 'ua.pass';
export const PASS_SQL = 'drizzle/migrations/0011_friend_pass.sql';
const DB_PROMPT = 'Run the SQL file drizzle/migrations/0011_friend_pass.sql on the database. Database only — do not change any app code.';
export type Pass = { id: string; until: number; label: string };
const isMissing = (e: any) => /pass_|function|schema cache|does not exist|PGRST202|42883/i.test(String(e?.message || e?.code || e || ''));

/** the pass on this device, if it is still running */
export function activePass(now = Date.now()): Pass | null {
  const p = store.get<Pass | null>(KEY, null);
  return p && p.id && p.until > now ? p : null;
}
export const passLink = (id: string) => SHARE_BASE + '#/pass/' + id;
function setPass(p: Pass | null) { store.set(KEY, p); markHtml(); try { window.dispatchEvent(new Event('ua-pass')); } catch { /* ignore */ } }
/** html.ua-pass hides the teacher's buttons (CSS below) */
export function markHtml() { try { document.documentElement.classList.toggle('ua-pass', !!activePass()); } catch { /* ignore */ } }

/** re-check the pass with the server (start + every hour). Offline: keep it until its own end time. */
export async function recheckPass(): Promise<void> {
  const p = store.get<Pass | null>(KEY, null); if (!p) { markHtml(); return; }
  if (p.until <= Date.now()) { setPass(null); return; }
  try {
    const c = await getClient(); if (!c) return;
    const r = await c.rpc('pass_check', { p_id: p.id, p_first: false }); if (r.error) return;
    const row = Array.isArray(r.data) ? r.data[0] : r.data;
    if (row && row.status !== 'ok') setPass(null);
    else if (row && row.open_until) setPass({ ...p, until: new Date(row.open_until).getTime() });
  } catch { /* offline: keep it */ }
}
let started = false;
export function startPassWatch() {
  if (started || typeof window === 'undefined') return; started = true;
  markHtml(); void recheckPass(); setInterval(() => void recheckPass(), 3600000);
}
/** re-render when the pass changes */
export function usePass(): Pass | null {
  const [, tick] = useState(0);
  useEffect(() => { const h = () => tick(x => x + 1); window.addEventListener('ua-pass', h); return () => window.removeEventListener('ua-pass', h); }, []);
  return activePass();
}

/** #/pass/<id>: the friend opens the link */
export function PassPage({ id }: { id: string }) {
  const [st, setSt] = useState<'busy' | 'ok' | 'closed' | 'expired' | 'missing' | 'offline' | 'nodb'>('busy');
  const [p, setP] = useState<Pass | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const c = await getClient(); if (!c) { if (alive) setSt('offline'); return; }
      const r = await c.rpc('pass_check', { p_id: id, p_first: true });
      if (!alive) return;
      if (r.error) { setSt(isMissing(r.error) ? 'nodb' : 'offline'); return; }
      const row = Array.isArray(r.data) ? r.data[0] : r.data;
      if (!row || row.status !== 'ok') { setSt(row?.status || 'missing'); return; }
      const np = { id, until: new Date(row.open_until).getTime(), label: row.label || '' }; setPass(np); setP(np); setSt('ok');
    })();
    return () => { alive = false; };
  }, [id]);
  return (
    <section className="u-lock pass-page"><style>{CSS}</style>
      <div className="u-lock-ic" aria-hidden="true">{st === 'ok' ? '🎟️' : st === 'busy' ? '⏳' : '🙇'}</div>
      {st === 'busy' && <h1>Checking your pass…</h1>}
      {st === 'ok' && p && <>
        <h1>Welcome{p.label ? `, ${p.label}` : ''}! 🎉</h1>
        <p className="u-lead">Every grade and activity is open on this device until <b>{fmt(p.until)}</b> ({left(p.until)} left).<br />
          <span lang="ja">このパスで {fmt(p.until)} まで、ぜんぶの 学年と アクティビティが ひらいています。</span></p>
        <p className="u-small">Tip: add this page to your home screen to open it like an app. <span lang="ja">ホーム画面に追加すると、アプリのように開けます。</span></p>
        <button className="u-btn u-main" onClick={() => go('')}>▶ Start learning</button>
      </>}
      {(st === 'closed' || st === 'expired') && <><h1>This pass has ended.</h1><p className="u-lead">Please ask your friend for a new link.<br /><span lang="ja">このパスは おわりました。新しいリンクを もらってください。</span></p></>}
      {st === 'missing' && <><h1>This link doesn’t work.</h1><p className="u-lead">Please check the link and try again.<br /><span lang="ja">リンクを確かめてください。</span></p></>}
      {st === 'offline' && <><h1>No connection.</h1><p className="u-lead">Please try again when you are online.<br /><span lang="ja">インターネットにつながってから、もう一度ためしてね。</span></p></>}
      {st === 'nodb' && <><h1>Not ready yet.</h1><p className="u-lead">The teacher still needs to switch friend passes on.<br /><span lang="ja">先生の準備がまだです。</span></p></>}
    </section>
  );
}

const CHOICES: [number, string][] = [[7, '1 week'], [30, '1 month'], [91, '3 months'], [365, '1 year']];
async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
  try { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch { return false; }
}
/** 🔑 Teacher panel: make and manage friend passes */
export function FriendPasses() {
  const [rows, setRows] = useState<any[] | null>(null); const [err, setErr] = useState('');
  const [days, setDays] = useState(30); const [label, setLabel] = useState(''); const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<{ link: string; until: number; label: string } | null>(null); const [qr, setQr] = useState(''); const [copied, setCopied] = useState('');
  const load = async () => {
    const c = await getClient(); if (!c) { setErr('Lovable Cloud is not connected.'); return; }
    const r = await c.rpc('pass_list'); if (r.error) { setErr(isMissing(r.error) ? 'missing' : r.error.message); setRows([]); return; }
    setErr(''); setRows(r.data || []);
  };
  useEffect(() => { void load(); }, []);
  const create = async () => {
    const c = await getClient(); if (!c) return; setBusy(true);
    const r = await c.rpc('pass_create', { p_label: label.trim().slice(0, 60), p_days: days }); setBusy(false);
    if (r.error) { setErr(isMissing(r.error) ? 'missing' : r.error.message); return; }
    setMade({ link: passLink(String(r.data)), until: Date.now() + days * 86400000, label: label.trim() }); setLabel(''); void load();
  };
  const close = async (id: string) => { if (!window.confirm('End this friend pass now? Everything locks again on their device.')) return; const c = await getClient(); if (!c) return; const r = await c.rpc('pass_close', { p_id: id }); if (r.error) window.alert('Could not close: ' + r.error.message); void load(); };
  const cp = async (k: string, t: string) => { if (await copy(t)) { setCopied(k); setTimeout(() => setCopied(''), 1800); } };
  const live = (rows || []).filter(r => !r.closed && new Date(r.open_until).getTime() > Date.now());
  return (
    <section className="u-card u-gap pass-card"><style>{CSS}</style>
      <h2>🎟️ Friend pass — share the whole Learning Hub</h2>
      <p className="u-small">A friend (or a family) opens the link once, and <b>every grade, unit and activity</b> is open on their device until the pass ends. They never see the teacher settings, codes or statistics. ⛔ Close now ends it on their device within an hour (straight away when they open the app).</p>
      {err === 'missing' ? <div className="u-msg">⚠️ Friend passes need one database step first. In Lovable, send this one prompt (database only):<br /><code>{DB_PROMPT}</code> <button className="u-btn" onClick={() => void cp('sql', DB_PROMPT)}>{copied === 'sql' ? '✅ Copied' : '📋 Copy'}</button></div> : <>
        {!made && <div className="pass-make">
          <label className="u-sel">⏱️ Open for <select value={days} onChange={e => setDays(+e.target.value)}>{CHOICES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          <label className="u-sel">👤 Who is it for? <input value={label} maxLength={60} onChange={e => setLabel(e.target.value)} placeholder="e.g. Aiko’s family" spellCheck={false} /></label>
          <button className="u-btn u-main" disabled={busy} onClick={create}>{busy ? '…' : '🎟️ Make a pass'}</button>
        </div>}
        {made && <div className="pass-made">
          <p><b>✅ Pass ready</b>{made.label ? <> for <b>{made.label}</b></> : null} · open until <b>{fmt(made.until)}</b></p>
          <QrBox text={made.link} />
          <div className="pass-box"><code>{made.link}</code><button className="u-btn" onClick={() => void cp('link', made.link)}>{copied === 'link' ? '✅ Copied' : '📋 Copy link'}</button>
            <button className="u-btn" onClick={() => void cp('msg', `Renjith’s Learning Hub 🎟️\nOpen this link to use all the English games and activities until ${fmt(made.until)}:\n${made.link}`)}>{copied === 'msg' ? '✅ Copied' : '✉️ Copy a message'}</button></div>
          <button className="u-btn" onClick={() => setMade(null)}>➕ Another pass</button>
        </div>}
        {err && <p className="u-msg">⚠️ {err}</p>}
        <h3>Open passes</h3>
        {rows === null ? <p className="u-small">Loading…</p> : !live.length ? <p className="u-small">No open passes.</p> :
          <ul className="pass-rows">{live.map(r => { const t = new Date(r.open_until).getTime(); const link = passLink(r.id); return (
            <li key={r.id}><span>{r.label ? <b>👤 {r.label}</b> : <b>🎟️ Pass</b>} · until {fmt(t)} ({left(t)} left) · 👀 {r.opens ? `${r.opens} open${r.opens === 1 ? '' : 's'}` : 'not opened yet'}</span>
              <span className="pass-btns"><button className="u-btn" onClick={() => void cp(r.id, link)}>{copied === r.id ? '✅' : '📋 Link'}</button><button className="u-btn" aria-pressed={qr === r.id} onClick={() => setQr(q => (q === r.id ? '' : r.id))}>▦ QR</button><button className="u-btn pass-stop" onClick={() => void close(r.id)}>⛔ Close now</button></span>
              {qr === r.id && <QrBox text={link} />}</li>); })}</ul>}
      </>}
    </section>
  );
}
/** shown on 🔑 Teacher / 📈 Statistics when this device has a friend pass */
export function PassNoTeacher() {
  const p = activePass();
  return (
    <section className="u-lock"><div className="u-lock-ic" aria-hidden="true">🎟️</div><h1>Friend pass</h1>
      <p className="u-lead">This device has a friend pass{p ? ` until ${fmt(p.until)}` : ''}, so every game is open. Teacher settings are not part of the pass.<br />
        <span lang="ja">このパスでは、ぜんぶの ゲームが ひらいています。先生の設定は ありません。</span></p>
      <button className="u-btn u-main" onClick={() => go('')}>🏠 Home</button>
    </section>
  );
}
const CSS = `
.pass-page .u-btn.u-main{ font-size:1.15rem; }
.pass-make{ display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; }
.pass-made{ display:grid; gap:.5rem; justify-items:start; margin:.4rem 0; }
.pass-box{ display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; } .pass-box code{ word-break:break-all; background:var(--u-soft); padding:.3rem .5rem; border-radius:8px; }
.pass-card code{ word-break:break-all; overflow-wrap:anywhere; white-space:normal; }
.pass-rows{ list-style:none; padding:0; display:grid; gap:.5rem; } .pass-rows li{ display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; justify-content:space-between; border-bottom:1px dashed var(--u-line); padding-bottom:.4rem; }
.pass-btns{ display:flex; gap:.3rem; flex-wrap:wrap; } .pass-stop{ color:#b3261e; }
`;
