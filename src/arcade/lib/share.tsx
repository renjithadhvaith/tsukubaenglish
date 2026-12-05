// @ts-nocheck -- checked by Learning Hub tests; UI helper, skip strict type rules for this file
/* 🔗 Share links: the teacher shares ONE game or activity for a set time, with a password
   (letters, numbers and symbols; capital letters don't matter). ⛔ Close now stops it at once.
   Server: drizzle/migrations/0007_share_links.sql (share_create / share_close / share_list / share_status / share_open).
   Student link: <site>/?s=<id>#/<grade>/<unit>/<game>. The student types the password once (this tab only);
   the page checks every 20 s whether the link is still open, so Close now reaches every tablet quickly.
   Opening any teacher link on a device also shows the study-code box and the 🔑 I have a code button there.
   v2 (Dec 2026, drizzle/migrations/0010_share_links_v2.sql): links can stay open up to 120 days (1 day, 1 week,
   end of term) so other teachers can use one game; each link has a name ("who is it for"), an open count and a QR
   code. Links always point to the Lovable address, so other schools' traffic never uses the Netlify credits. */
import { useEffect, useState } from 'react';
import { store } from './core';
import { getClient } from './tracking';
import { useLocks } from './locks';
import { go } from './router';

const DB_PROMPT = 'Run the SQL files drizzle/migrations/0007_share_links.sql and then 0010_share_links_v2.sql on the database. Database only — do not change any app code.';
/** share links always open on the Lovable address (free hosting for visitors), never on Netlify */
export const SHARE_BASE = 'https://tsukubaenglish.lovable.app/';
const SKEY = 'ua.share';
const WORDS = ['Cat', 'Dog', 'Frog', 'Bear', 'Fox', 'Lion', 'Duck', 'Owl', 'Star', 'Moon', 'Sun', 'Kiwi', 'Lemon', 'Panda', 'Tiger', 'Rocket', 'Robot', 'Apple', 'Cake', 'Ship'];
const SYMS = '!?#$%&*+=@';
/** an easy-to-read password like "Frog-47!" (no 0/O or 1/l) */
export function makePw(): string {
  const r = (n: number) => Math.floor(Math.random() * n);
  return WORDS[r(WORDS.length)] + '-' + (2 + r(8)) + (2 + r(8)) + SYMS[r(SYMS.length)];
}
const isMissing = (e: any) => /share_|function|schema cache|does not exist|PGRST202|42883/i.test(String(e?.message || e?.code || e || ''));
function deviceId(): string { // the same device id the locks use
  let d = store.get<string>('device.id', '');
  if (!d || d.length < 8) { d = 'd' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); store.set('device.id', d); }
  return d;
}
/** "14:30" today, "Dec 12, 14:30" on another day */
export const fmt = (t: number) => {
  const d = new Date(t); const hm = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString() ? hm : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + hm;
};
export const left = (t: number) => {
  const m = Math.max(0, Math.round((t - Date.now()) / 60000));
  if (m >= 2880) return `${Math.round(m / 1440)} days`;
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};
/** Japanese school terms end around Jul 20, Dec 24 and Mar 24. Returns the next end (23:59 local time). */
export function termEnd(now: Date = new Date()): Date {
  const y = now.getFullYear();
  const ends = [new Date(y, 2, 24, 23, 59), new Date(y, 6, 20, 23, 59), new Date(y, 11, 24, 23, 59), new Date(y + 1, 2, 24, 23, 59)];
  return ends.find(e => e.getTime() > now.getTime()) as Date;
}
const TERM = -1; /* the "until the end of term" choice */
/** minutes for a choice (TERM → minutes until the end of term; at least 1 day, at most 120 days) */
export function choiceMinutes(v: number, now: Date = new Date()): number {
  if (v !== TERM) return v;
  return Math.min(172800, Math.max(1440, Math.ceil((termEnd(now).getTime() - now.getTime()) / 60000)));
}
const CHOICES: [number, string][] = [[10, '10 minutes'], [15, '15 minutes'], [20, '20 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 hour'],
  [90, '1.5 hours'], [120, '2 hours'], [180, '3 hours'], [240, '4 hours'], [1440, '1 day'], [4320, '3 days'], [10080, '1 week'], [20160, '2 weeks'], [TERM, 'Until the end of term']];

/* ---------- which devices see the code boxes ---------- */
/** true on a device that opened a teacher link (study-code link, class link, share link) */
export function codesAllowed(): boolean {
  if (typeof window === 'undefined') return false;
  try { const q = new URLSearchParams(window.location.search); if (q.get('s') || q.get('k') || q.get('signin')) store.set('codeOk', true); } catch { /* ignore */ }
  return !!store.get<boolean>('codeOk', false);
}

/* ---------- link id in the address ---------- */
export function linkIdInUrl(): string {
  if (typeof window === 'undefined') return '';
  try { const id = new URLSearchParams(window.location.search).get('s') || ''; return /^[a-z0-9]{6,16}$/.test(id) ? id : ''; } catch { return ''; }
}
type Active = { id: string; g: string; u: string; game: string; title: string; until: number };
export function activeShare(): Active | null {
  if (typeof window === 'undefined') return null;
  try { const a = JSON.parse(window.sessionStorage.getItem(SKEY) || 'null'); return a && a.until > Date.now() ? a : null; } catch { return null; }
}
function saveShare(a: Active | null) { try { a ? window.sessionStorage.setItem(SKEY, JSON.stringify(a)) : window.sessionStorage.removeItem(SKEY); } catch { /* ignore */ } }
const routeOf = (a: Active) => `${a.g}/${a.u}/${a.game}`;
const GR: Record<string, string> = { g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: '中1', g8: '中2', g9: '中3' };
const where = (g: string, u: string) => (GR[g] || g) + ' · ' + (u === 'mix' ? 'Grade Mix' : u === 'talk' ? 'Talk Tools' : u.replace(/^u(\d+)$/, 'Unit $1'));

/* ============================== teacher ============================== */
export function shareLink(id: string, g: string, u: string, game: string): string {
  return `${SHARE_BASE}?s=${id}#/${g}/${u}/${game}`;
}
/** ▦ QR code for a link (the QR maker loads only when a QR is shown) */
export function QrBox({ text, size = 180 }: { text: string; size?: number }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    void import('./vendor/qrcode-generator').then(m => {
      const q = m.default(0, 'M'); q.addData(text); q.make();
      const cell = Math.max(2, Math.floor(size / (q.getModuleCount() + 8)));
      if (alive) setSvg(q.createSvgTag(cell, cell * 4));
    });
    return () => { alive = false; };
  }, [text, size]);
  return <div className="sh-qr" aria-label="QR code for the link" dangerouslySetInnerHTML={{ __html: svg }} />;
}
async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
  try { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch { return false; }
}
function useShareList(open: boolean) {
  const [rows, setRows] = useState<any[] | null>(null); const [err, setErr] = useState('');
  const load = async () => {
    const c = await getClient(); if (!c) { setErr('Lovable Cloud is not connected.'); return; }
    const r = await c.rpc('share_list'); if (r.error) { setErr(isMissing(r.error) ? 'missing' : r.error.message); setRows([]); return; }
    setErr(''); setRows(r.data || []);
  };
  useEffect(() => { if (!open) return undefined; void load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return { rows, err, load };
}
function MissingBox() {
  return <div className="u-msg sh-missing">⚠️ Share links need one database step first. In Lovable, send this one prompt (database only):<br /><code>{DB_PROMPT}</code> <button className="u-btn" onClick={() => void copy(DB_PROMPT)}>📋 Copy prompt</button></div>;
}
/** 👀 "12 opens · last Dec 12, 14:30" (only when the database has the open count) */
export function opensText(r: { opens?: number | null; last_open?: string | null }): string {
  if (typeof r.opens !== 'number') return '';
  if (!r.opens) return '👀 not opened yet';
  return `👀 ${r.opens} open${r.opens === 1 ? '' : 's'}` + (r.last_open ? ` · last ${fmt(new Date(r.last_open).getTime())}` : '');
}
function ShareRows({ rows, onClose, only }: { rows: any[]; onClose: (id: string) => void; only?: string }) {
  const [qr, setQr] = useState('');
  const live = rows.filter(r => !r.closed && new Date(r.open_until).getTime() > Date.now() && (!only || only === `${r.grade}/${r.unit}/${r.game}`));
  if (!live.length) return <p className="u-small">No open links{only ? ' for this game' : ''} right now.</p>;
  return <ul className="sh-rows">{live.map(r => { const t = new Date(r.open_until).getTime(); const link = shareLink(r.id, r.grade, r.unit, r.game); return (
    <li key={r.id}><span>{r.label ? <><b className="sh-who">👤 {r.label}</b> · </> : null}<b>{r.title || r.game}</b> · {where(r.grade, r.unit)} · ⏱️ until {fmt(t)} ({left(t)} left){opensText(r) ? <> · <span className="sh-opens">{opensText(r)}</span></> : null}</span>
      <span className="sh-rowbtns"><button className="u-btn" onClick={() => void copy(link)}>📋 Link</button><button className="u-btn" aria-pressed={qr === r.id} onClick={() => setQr(q => (q === r.id ? '' : r.id))}>▦ QR</button><button className="u-btn sh-stop" onClick={() => onClose(r.id)}>⛔ Close now</button></span>
      {qr === r.id && <QrBox text={link} />}</li>); })}</ul>;
}
async function closeLink(id: string, load: () => void) {
  const c = await getClient(); if (!c) return;
  const r = await c.rpc('share_close', { p_id: id }); if (r.error) window.alert('Could not close: ' + r.error.message); load();
}
/** 🔗 Share button (teacher only) + its dialog */
export function ShareButton({ gid, uid, game, title }: { gid: string; uid: string; game: string; title: string }) {
  const L = useLocks(); const [open, setOpen] = useState(false);
  if (!L.teacher) return null;
  return <><button className="u-btn u-sharebtn" onClick={() => setOpen(true)} title="Share this game with students for a short time">🔗 Share</button>
    {open && <ShareDialog gid={gid} uid={uid} game={game} title={title} onClose={() => setOpen(false)} />}</>;
}
function ShareDialog({ gid, uid, game, title, onClose }: { gid: string; uid: string; game: string; title: string; onClose: () => void }) {
  const [mins, setMins] = useState(() => store.get<number>('share.mins', 30)); const [pw, setPw] = useState(makePw);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [made, setMade] = useState<{ link: string; pw: string; until: number; label: string } | null>(null); const [copied, setCopied] = useState('');
  const { rows, err: lerr, load } = useShareList(true);
  const pwOk = pw.trim().length >= 4 && pw.trim().length <= 24;
  const create = async () => {
    setErr(''); if (!pwOk) { setErr('The password needs 4 to 24 characters.'); return; }
    const c = await getClient(); if (!c) { setErr('Lovable Cloud is not connected.'); return; }
    setBusy(true); store.set('share.mins', mins);
    const m = choiceMinutes(mins); const who = label.trim().slice(0, 60);
    let r = await c.rpc('share_create', { p_grade: gid, p_unit: uid, p_game: game, p_title: title, p_code: pw.trim(), p_minutes: m, p_label: who });
    if (r.error && isMissing(r.error) && m <= 240) /* database still on 0007: make a short link without the name */
      r = await c.rpc('share_create', { p_grade: gid, p_unit: uid, p_game: game, p_title: title, p_code: pw.trim(), p_minutes: m });
    setBusy(false);
    if (r.error) { setErr(isMissing(r.error) ? (m > 240 ? 'Links longer than 4 hours need the database update 0010_share_links_v2.sql.' : 'missing') : r.error.message); return; }
    setMade({ link: shareLink(String(r.data), gid, uid, game), pw: pw.trim(), until: Date.now() + m * 60000, label: who }); setLabel(''); void load();
  };
  const cp = async (what: string, text: string) => { if (await copy(text)) { setCopied(what); setTimeout(() => setCopied(''), 1800); } };
  return (
    <div className="u-veil sh-veil" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="u-dlg sh-dlg" role="dialog" aria-label="Share this game">
        <style>{CSS}</style>
        <h2>🔗 Share “{title}”</h2>
        <p className="u-small">Students (or another teacher’s class) open the link, type the password, and can play <b>only this game</b> until the time is up or you press ⛔ Close now. Nothing else in the Learning Hub opens.</p>
        {(err === 'missing' || lerr === 'missing') ? <MissingBox /> : <>
          {!made && <>
            <label className="u-sel">⏱️ Open for <select value={mins} onChange={e => setMins(+e.target.value)}>{CHOICES.map(([v, t]) => <option key={v} value={v}>{v === TERM ? `${t} (${fmt(termEnd().getTime())})` : t}</option>)}</select></label>
            <label className="u-sel sh-label">👤 Who is it for? <input value={label} maxLength={60} onChange={e => setLabel(e.target.value)} placeholder="optional · e.g. Tanaka-sensei, Higashi ES" spellCheck={false} /></label>
            <label className="u-sel sh-pw">🔑 Password <input value={pw} maxLength={24} onChange={e => setPw(e.target.value)} spellCheck={false} autoComplete="off" /><button className="u-btn" onClick={() => setPw(makePw())} title="Make a new password">🔄</button></label>
            <p className="u-small">Letters, numbers and symbols are all fine (4–24). Capital letters don’t matter. <span lang="ja">大文字・小文字はどちらでもOK。</span></p>
            <div className="u-row"><button className="u-btn u-main" disabled={busy || !pwOk} onClick={create}>{busy ? '…' : '🔗 Make the link'}</button><button className="u-btn" onClick={onClose}>Cancel</button></div>
          </>}
          {made && <div className="sh-made">
            <p><b>✅ Link ready</b>{made.label ? <> for <b>{made.label}</b></> : null} · open until <b>{fmt(made.until)}</b></p>
            <QrBox text={made.link} />
            <div className="sh-box"><code className="sh-link">{made.link}</code><button className="u-btn" onClick={() => cp('link', made.link)}>{copied === 'link' ? '✅ Copied' : '📋 Copy link'}</button></div>
            <div className="sh-box"><span>Password: <b className="sh-pwshow">{made.pw}</b></span><button className="u-btn" onClick={() => cp('both', `${title}\n${made.link}\nPassword: ${made.pw}\nOpen until: ${fmt(made.until)}`)}>{copied === 'both' ? '✅ Copied' : '📋 Copy link + password'}</button></div>
            <div className="u-row"><button className="u-btn" onClick={() => { setMade(null); setPw(makePw()); }}>➕ Another link</button><button className="u-btn u-main" onClick={onClose}>Done</button></div>
          </div>}
          {err && err !== 'missing' && <p className="u-msg">⚠️ {err}</p>}
          <h3>Open links</h3>
          {rows === null ? <p className="u-small">Loading…</p> : <ShareRows rows={rows} onClose={id => void closeLink(id, load)} />}
        </>}
      </div>
    </div>
  );
}
/** Home page (teacher): every open share link with ⛔ Close now */
export function ShareList() {
  const L = useLocks(); const [open, setOpen] = useState(false); const { rows, err, load } = useShareList(L.teacher);
  if (!L.teacher) return null;
  const live = (rows || []).filter(r => !r.closed && new Date(r.open_until).getTime() > Date.now());
  if (err === 'missing' || (!live.length && !open)) return null;
  return (
    <div className="u-card sh-home"><style>{CSS}</style>
      <div className="u-row left"><b>🔗 Shared games: {live.length} open</b><button className="u-btn" onClick={() => setOpen(o => !o)}>{open ? '✕ Hide' : 'Show'}</button>
        {live.length > 1 && <button className="u-btn sh-stop" onClick={async () => { if (!window.confirm('Close all shared links now?')) return; for (const r of live) await closeLink(r.id, () => {}); load(); }}>⛔ Close all</button>}</div>
      {open && <ShareRows rows={rows || []} onClose={id => void closeLink(id, load)} />}
    </div>
  );
}

/* ============================== student ============================== */
/** Wraps a game page. With a valid share for exactly this game the locks are skipped; otherwise the normal page shows. */
export function ShareGate({ gid, uid, game, children, normal }: { gid: string; uid: string; game: string; children: any; normal: any }) {
  const L = useLocks();
  const urlId = linkIdInUrl();
  const [act, setAct] = useState<Active | null>(() => { const a = activeShare(); return a && routeOf(a) === `${gid}/${uid}/${game}` ? a : null; });
  const [ended, setEnded] = useState<'' | 'closed' | 'expired' | 'missing'>('');
  const [pw, setPw] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  codesAllowed();
  /* keep checking: Close now / time up reach the tablet within ~20 s */
  useEffect(() => {
    if (!act) return undefined; let stop = false;
    const check = async () => {
      if (act.until <= Date.now()) { saveShare(null); setAct(null); setEnded('expired'); return; }
      const c = await getClient(); if (!c || stop) return;
      const r = await c.rpc('share_status', { p_id: act.id }); if (r.error || stop) return; // offline: keep playing until the time is up
      const st = Array.isArray(r.data) ? r.data[0] : r.data;
      if (st && st.status !== 'open') { saveShare(null); setAct(null); setEnded(st.status); }
    };
    const t = setInterval(check, 20000); void check();
    return () => { stop = true; clearInterval(t); };
  }, [act?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (L.teacher) return normal; // the teacher sees the normal page
  if (act) return <><ShareBar a={act} />{children}</>;
  if (ended) return <div className="u-card sh-end"><style>{CSS}</style><p className="sh-big">{ended === 'closed' ? '⛔' : '⏱️'}</p>
    <h2>{ended === 'closed' ? 'Your teacher closed this game.' : ended === 'expired' ? 'Time is up!' : 'This link does not work.'}</h2>
    <p lang="ja">{ended === 'closed' ? '先生がゲームをとじました。' : ended === 'expired' ? '時間になりました。' : 'このリンクは使えません。'}</p><p>Thank you for playing! 🎉</p></div>;
  if (!urlId) return normal;
  const open = async () => {
    if (pw.trim().length < 4) { setMsg('Type the password from your teacher. 先生のパスワードを入れてね。'); return; }
    const c = await getClient(); if (!c) { setMsg('No connection. Check the Wi-Fi and try again. ネットにつながっていません。'); return; }
    setBusy(true); setMsg('');
    const r = await c.rpc('share_open', { p_id: urlId, p_code: pw.trim(), p_device: deviceId() }); setBusy(false);
    if (r.error) { setMsg(isMissing(r.error) ? 'Share links are not ready yet. Ask your teacher.' : 'Something went wrong: ' + r.error.message); return; }
    const x = Array.isArray(r.data) ? r.data[0] : r.data; if (!x) { setMsg('Something went wrong. Try again.'); return; }
    if (x.status === 'ok') {
      const a: Active = { id: urlId, g: x.grade, u: x.unit, game: x.game, title: x.title || '', until: new Date(x.open_until).getTime() };
      saveShare(a);
      if (routeOf(a) !== `${gid}/${uid}/${game}`) { go(routeOf(a)); return; } // the link's own game
      setAct(a); return;
    }
    if (x.status === 'wrong') setMsg(`That password is not right. ${x.tries_left} tries left. パスワードがちがいます。`);
    else if (x.status === 'wait') setMsg(`Too many tries. Wait until ${fmt(new Date(x.wait_until).getTime())}, or ask your teacher. まってからもう一度。`);
    else setEnded(x.status);
  };
  return (
    <div className="u-card sh-join"><style>{CSS}</style>
      <p className="sh-big">🔗</p><h2>Your teacher shared a game!</h2><p lang="ja">先生がゲームをシェアしました！</p>
      <label className="sh-pwin">🔑 Password <span lang="ja" className="u-small">パスワード</span>
        <input value={pw} onChange={e => setPw(e.target.value)} maxLength={24} autoComplete="off" autoCapitalize="off" spellCheck={false} onKeyDown={e => { if (e.key === 'Enter') void open(); }} placeholder="type it here · ここに入力" /></label>
      <button className="u-btn u-main sh-go" disabled={busy} onClick={open}>{busy ? '…' : '▶ Play'}</button>
      {msg && <p className="u-msg">{msg}</p>}
      <p className="u-small">Capital letters don’t matter. 大文字・小文字はどちらでもOK。</p>
    </div>
  );
}
function ShareBar({ a }: { a: Active }) {
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(t); }, []);
  return <p className="u-small u-center sh-bar">🔗 Shared game · ⏱️ until {fmt(a.until)} ({left(a.until)} left)</p>;
}
/** a "back to your game" button for a student who left the shared game (shown on locked pages and Home) */
export function ShareBack() {
  const a = activeShare(); const [, f] = useState(0);
  if (!a || (typeof location !== 'undefined' && location.hash.replace(/^#\/?/, '') === routeOf(a))) return null;
  return <div className="u-row sh-back"><button className="u-btn u-main" onClick={() => { go(routeOf(a)); f(x => x + 1); }}>🔗 Back to your game: {a.title || a.game}</button></div>;
}

const CSS = `
.sh-dlg{ max-width:min(640px,94vw); max-height:88vh; overflow:auto; text-align:left; } .sh-dlg h2{ margin:.2rem 0 .4rem; text-align:left; word-spacing:normal; } .sh-dlg h3{ margin:.8rem 0 .3rem; font-size:1rem; }
.sh-dlg .u-sel{ display:flex; gap:.5rem; align-items:center; flex-wrap:wrap; margin:.35rem 0; }
.sh-pw input{ font:inherit; font-size:1.15rem; font-weight:800; letter-spacing:.04em; padding:.3rem .5rem; border:2px solid var(--u-line); border-radius:10px; min-width:10rem; color:var(--u-ink); background:var(--u-card); }
.sh-box{ display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; justify-content:space-between; border:2px dashed var(--u-line); border-radius:12px; padding:.4rem .6rem; margin:.35rem 0; }
.sh-link{ word-break:break-all; font-size:.85rem; flex:1 1 16rem; }
.sh-pwshow{ font-size:1.4rem; letter-spacing:.06em; }
.sh-rows{ list-style:none; padding:0; margin:.2rem 0; display:flex; flex-direction:column; gap:.35rem; }
.sh-rows li{ display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; justify-content:space-between; border:2px solid var(--u-line); border-radius:12px; padding:.35rem .55rem; }
.sh-rowbtns{ display:flex; gap:.35rem; } .sh-rows .u-btn, .sh-home .u-btn, .sh-dlg .u-btn{ color:var(--u-ink); }
.sh-stop{ background:#FFE1E1!important; border-color:#B42318!important; color:#7A1A12!important; }
.sh-missing code{ display:block; margin:.3rem 0; padding:.3rem; background:var(--u-soft); border-radius:8px; white-space:normal; }
.sh-join, .sh-end{ max-width:520px; margin:1rem auto; text-align:center; display:flex; flex-direction:column; gap:.4rem; align-items:center; }
.sh-big{ font-size:3rem; margin:0!important; }
.sh-join h2, .sh-end h2{ text-align:center; word-spacing:normal; text-align-last:auto; margin:.2rem 0; }
.sh-pwin input::placeholder{ font-size:1rem; letter-spacing:0; }
.sh-pwin{ display:flex; flex-direction:column; gap:.3rem; font-weight:800; width:100%; }
.sh-pwin input{ font:inherit; font-size:1.6rem; text-align:center; letter-spacing:.06em; padding:.45rem; border:3px solid var(--u-line); border-radius:14px; color:var(--u-ink); background:var(--u-card); }
.sh-go{ font-size:1.3rem; padding:.55rem 1.6rem; }
.sh-bar{ margin:.1rem 0!important; } .sh-home{ margin:.5rem 0; }
.sh-label input{ font:inherit; padding:.3rem .5rem; border:2px solid var(--u-line); border-radius:10px; min-width:min(18rem,70vw); color:var(--u-ink); background:var(--u-card); }
.sh-qr{ display:flex; justify-content:center; margin:.4rem auto; width:100%; } .sh-qr svg{ background:#fff; border-radius:10px; max-width:220px; height:auto; }
.sh-rows li .sh-qr{ flex-basis:100%; } .sh-opens{ font-weight:700; } .sh-who{ color:var(--u-ink); }
`;
