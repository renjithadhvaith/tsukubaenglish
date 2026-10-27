// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this page
/* Booklet codes: students sign in with ONE code from their booklet (no email address).
   Code = grade + class + number + key, e.g. 5115-K7MP = Grade 5, Class 1, No.15.
   Behind the scenes the app makes a normal Lovable Cloud account with a made-up address
   (nobody's real email), so results are saved exactly like email accounts.
   The key comes from the teacher's secret phrase + date, so nobody can guess another student's code. */
import { useEffect, useState } from 'react';
import { getClient, forgetWho } from '../lib/tracking';
import { store } from '../lib/core';
import { useLocks } from '../lib/locks';
import { sfx } from '../lib/sfx';
import '../games/activities.css';
import './booklet.css';
import { codesAllowed } from '../lib/share';

const DOMAIN = 'booklet.unit-arcade.app';
const ABC = 'ACDEFGHJKMNPQRTUVWXY3479';
export type SignStyle = 'both' | 'booklet' | 'email';
/** Sign-in style for this device. A link with ?signin=booklet (or email / both) sets it on any tablet. */
export function signStyle(): SignStyle {
  try { const q = new URLSearchParams(window.location.search).get('signin'); if (q === 'study' || q === 'booklet') store.set('signinStyle', 'booklet'); else if (q === 'email' || q === 'both') store.set('signinStyle', q); } catch { /* ignore */ }
  return store.get<SignStyle>('signinStyle', 'both');
}
async function keyFor(secret: string, g: number, c: number, n: number, date: string): Promise<string> {
  const data = new TextEncoder().encode(`unit-arcade-booklet|${secret.trim()}|${g}|${c}|${n}|${date}`);
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  const k3 = Array.from(b.slice(0, 3)).map(x => ABC[x % ABC.length]).join('');
  return k3 + checkChar(g, c, n, k3);
}
/** 4th character is a check letter, so a typo is caught instead of making a new account. */
function checkChar(g: number, c: number, n: number, k3: string): string {
  let t = g * 7 + c * 3 + n * 11;
  for (let i = 0; i < k3.length; i++) t += (ABC.indexOf(k3[i]) + 1) * (i + 5);
  return ABC[t % ABC.length];
}
export const fmt = (g: number, c: number, n: number, key: string) => `${g}${c}${String(n).padStart(2, '0')}-${key}`;
export function parseCode(raw: string): { g: number; c: number; n: number; key: string; code: string } | null {
  const s = (raw || '').toUpperCase().replace(/[\s_.]/g, '').replace(/[ー－‐]/g, '-');
  const m = s.match(/^([3-9])([1-9])(\d{2})-?([A-Z0-9]{4})$/); if (!m) return null;
  const [, g, c, n, key] = m; if (+n < 1) return null;
  if (key.split('').some(ch => !ABC.includes(ch)) || checkChar(+g, +c, +n, key.slice(0, 3)) !== key[3]) return null;
  return { g: +g, c: +c, n: +n, key, code: `${g}${c}${n}-${key}` };
}
const emailOf = (p: ReturnType<typeof parseCode>) => `b${p.code.replace('-', '').toLowerCase()}@${DOMAIN}`;
const pwOf = (p: ReturnType<typeof parseCode>) => `ua-booklet-${p.code}`;
const gradeLabel = (g: number) => (g >= 7 ? `中${g - 6}` : `Grade ${g}`);
export const isBookletEmail = (e?: string) => !!e && e.endsWith('@' + DOMAIN);

/** Student card on the Home page: type the booklet code to sign in. */
export function BookletCard() {
  const L = useLocks(); const [c, setC] = useState<any>(undefined); const [sess, setSess] = useState<any>(null); const [code, setCode] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [who, setWho] = useState('');
  const style = signStyle();
  const load = async (cl: any) => { try { const { data } = await cl.auth.getSession(); const s = data?.session || null; setSess(s); if (s && isBookletEmail(s.user.email)) { const p = await cl.from('students').select('nickname,class_name').eq('user_id', s.user.id).maybeSingle(); setWho(p.data ? `${p.data.class_name} ${p.data.nickname}` : ''); } } catch { /* ignore */ } };
  useEffect(() => { void getClient().then(cl => { setC(cl); if (cl) void load(cl); }); }, []);
  if (style === 'email' || L.teacher || !c) return null;
  if (!sess && !codesAllowed()) return null; // only on devices that opened a teacher link (study-code link, class link, share link)
  if (sess && !isBookletEmail(sess.user.email)) return null; // signed in with email: nothing to show
  if (sess) return (
    <div className="bk-card on"><span>🎒 <b>{who || 'Signed in'}</b>: your scores are saved. <span lang="ja">記録されています。</span></span>
      <button className="u-btn" onClick={async () => { await c.auth.signOut(); forgetWho(); setSess(null); setCode(''); }}>Sign out</button></div>
  );
  const go = async () => {
    const p = parseCode(code); if (!p) { setMsg('That code is not right. Check each letter carefully! コードをもう一度確認してね。'); sfx.bad(); return; }
    setBusy(true); setMsg('');
    const email = emailOf(p); const password = pwOf(p);
    let r = await c.auth.signInWithPassword({ email, password });
    if (r.error) {
      const up = await c.auth.signUp({ email, password });
      if (up.error) { setBusy(false); setMsg('Could not sign in: ' + up.error.message + ' (Ask your teacher.)'); return; }
      if (!up.data.session) { setBusy(false); setMsg('The app needs one setting from your teacher: Lovable Cloud → Authentication → turn OFF “Confirm email”.'); return; }
      await c.from('students').upsert({ user_id: up.data.session.user.id, nickname: 'No.' + p.n, class_name: `${p.g}-${p.c}`, grade: p.g });
      r = { error: null };
    }
    forgetWho(); setBusy(false); sfx.good(); void load(c);
  };
  return (
    <div className="bk-card">
      <label className="bk-label">🎒 My study code <span lang="ja">（学習コード）</span>
        <input className="bk-input" value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="5115-K7MP" maxLength={10} autoCapitalize="characters" autoComplete="off" spellCheck={false} onKeyDown={e => { if (e.key === 'Enter') void go(); }} /></label>
      <button className="u-btn u-main" disabled={busy || code.length < 8} onClick={go}>{busy ? '…' : 'Start'}</button>
      {msg && <p className="u-msg">{msg}</p>}
      <p className="u-small">No email needed. On a shared tablet, press Sign out when you finish.</p>
    </div>
  );
}

/** Teacher: make and print booklet codes (on the Statistics page). */
export function BookletMaker() {
  const [secret, setSecret] = useState(() => store.get<string>('booklet.secret', ''));
  const [g, setG] = useState(5); const [cl, setCl] = useState(1); const [from, setFrom] = useState(1); const [to, setTo] = useState(35);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10)); const [rows, setRows] = useState<{ n: number; code: string }[]>([]); const [style, setStyle] = useState<SignStyle>(signStyle()); const [open, setOpen] = useState(false);
  const make = async () => { store.set('booklet.secret', secret); const out = []; for (let n = Math.max(1, from); n <= Math.min(99, to); n++) out.push({ n, code: fmt(g, cl, n, await keyFor(secret, g, cl, n, date)) }); setRows(out); sfx.coin(); };
  const csv = () => {
    const body = 'grade,class,number,date,code\n' + rows.map(r => `${g},${cl},${r.n},${date},${r.code}`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/csv' })); a.download = `study-codes-${g}-${cl}-${date}.csv`; a.click();
  };
  const link = (s: SignStyle) => { const q = s === 'booklet' ? 'study' : s; try { return window.location.origin + window.location.pathname + '?signin=' + q; } catch { return '?signin=' + q; } };
  return (
    <div className="st-card bk-maker">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '🎒 Study codes: students sign in without email'}</button>
      {open && <>
        <p className="u-small">Each student gets one code (e.g. <b>5115-K7MP</b> = Grade 5, Class 1, No.15). Scores and answers are saved like email accounts and appear here as “5-1 No.15”. No real email address is used or stored.</p>
        <h3>1. Student sign-in on tablets</h3>
        <div className="la-chips">{(['both', 'booklet', 'email'] as SignStyle[]).map(s => <button key={s} className={'u-chip' + (style === s ? ' on' : '')} onClick={() => { store.set('signinStyle', s); setStyle(s); }}>{s === 'both' ? 'Study code + email' : s === 'booklet' ? 'Study code only' : 'Email only'}</button>)}</div>
        <p className="u-small">This changes this device. To set every tablet, open this link once on each one (or turn it into a QR code): <code>{link(style)}</code></p>
        <h3>2. Make codes</h3>
        <label>Secret phrase (only you know it; keep it the same to reprint the same codes) <input type="password" value={secret} onChange={e => setSecret(e.target.value)} placeholder="e.g. a long phrase only you know" /></label>
        <div className="u-row left">
          <label className="u-sel">Grade <select value={g} onChange={e => setG(+e.target.value)}>{[3, 4, 5, 6, 7, 8, 9].map(x => <option key={x} value={x}>{gradeLabel(x)}</option>)}</select></label>
          <label className="u-sel">Class <select value={cl} onChange={e => setCl(+e.target.value)}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="u-sel">No. <input type="number" min={1} max={99} value={from} onChange={e => setFrom(+e.target.value || 1)} /> to <input type="number" min={1} max={99} value={to} onChange={e => setTo(+e.target.value || 1)} /></label>
          <label className="u-sel">Date <input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
        </div>
        <p className="u-small">A new date makes a fresh set of codes (new accounts), e.g. for a new school year. The same phrase + date always gives the same codes.</p>
        <div className="u-row left"><button className="u-btn u-main" disabled={secret.trim().length < 6} onClick={make}>Make codes</button>{rows.length > 0 && <><button className="u-btn" onClick={() => window.print()}>🖨️ Print cards</button><button className="u-btn" onClick={csv}>⬇️ CSV</button></>}</div>
        {secret.trim().length < 6 && <p className="u-small">The secret phrase needs at least 6 characters.</p>}
        {rows.length > 0 && <div className="bk-print">{rows.map(r => <div key={r.n} className="bk-slip"><span>{gradeLabel(g)} · Class {cl} · No.{r.n}</span><b>{r.code}</b><small>Renjith’s Learning Hub · {date}</small></div>)}</div>}
      </>}
    </div>
  );
}
