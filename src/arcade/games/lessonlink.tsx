// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Class link that expires (+ class password + Close now).
   With a password: the GRADE lock gets a new code (the password) and stays locked, so students must
   type it once on the normal 🔒 keypad. The UNITS open for N hours by the server clock, so they close
   by themselves. "Close now" relocks everything and changes the grade code again, so the old password
   and every student device that already used it stop working at once.
   Without a password: old behaviour (grade + units open to anyone with the link for N hours). */
import { useEffect, useState } from 'react';
import { DATA, unitsOf, lockIdFor, store } from '../lib/core';
import { useLocks, teacherClearTries } from '../lib/locks';
import { TABS } from './meta';
import { tabLockId, hasSectionLocks } from '../lib/sections';

const LBL: Record<string, string> = { g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: '中1', g8: '中2', g9: '中3' };
/** too easy to guess: all the same (111111), straight runs (123456, 654321), or repeated pairs/triples (121212, 123123) */
const weak = (p: string) => /^(\d)\1+$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p) || /^(\d\d)\1\1$/.test(p) || /^(\d{3})\1$/.test(p);
const rnd = (): string => { for (;;) { const p = String(100000 + Math.floor(Math.random() * 900000)); if (!weak(p)) return p; } };
const show = (p: string) => (p.length === 6 ? p.slice(0, 3) + ' ' + p.slice(3) : p);
const fmt = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
type Saved = Record<string, { pw: string; uid: string; until: number }>;

export function LessonLink() {
  const L = useLocks();
  const [gid, setGid] = useState('g5'); const [uid, setUid] = useState(''); const [hours, setHours] = useState(2);
  const [usePw, setUsePw] = useState(true); const [pw, setPw] = useState(rnd);
  const [out, setOut] = useState<{ link: string; until: string; pw?: string; secs?: string; note?: string } | null>(null);
  const [busy, setBusy] = useState(false); const [open, setOpen] = useState(false); const [msg, setMsg] = useState('');
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { if (L.teacher) store.set('lockout', {}); }, [L.teacher]); // teacher signed in on this device → clear its wrong-code lockouts
  const [ug, setUg] = useState('g5');
  const [secs, setSecs] = useState<string[]>(() => store.get<string[]>('lessonlink.secs', TABS.slice()));
  const allSecs = TABS.every(t => secs.includes(t));
  const toggleSec = (t: string) => { const n = secs.includes(t) ? secs.filter(x => x !== t) : TABS.filter(x => x === t || secs.includes(x)); setSecs(n); store.set('lessonlink.secs', n); };
  const setAllSecs = (on: boolean) => { const n = on ? TABS.slice() : []; setSecs(n); store.set('lessonlink.secs', n); };
  if (!L.teacher) return null;
  const units = unitsOf(gid) || [];
  const saved: Saved = store.get<Saved>('lessonlinks', {});
  const save = (s: Saved) => store.set('lessonlinks', s);

  /** grades that are open right now (a unit or the grade has open_until in the future) */
  const now = Date.now();
  const active = DATA.map((G: any) => {
    let until = 0;
    Object.values(L.rows || {}).forEach((r: any) => { if ((r.id === G.id || r.id.startsWith(G.id + '/')) && r.open_until) { const t = new Date(r.open_until).getTime(); if (t > now && t > until) until = t; } });
    return { gid: G.id, until, pw: saved[G.id]?.pw };
  }).filter(a => a.until);

  const make = async () => {
    if (usePw && !/^[0-9]{6}$/.test(pw)) { setMsg('The class password must be 6 numbers.'); return; }
    if (usePw && weak(pw)) { setMsg('That password is too easy to guess (like 111111 or 123456). Try another, or use the one made for you.'); return; }
    if (!secs.length) { setMsg('Choose at least one section (tab) for the students.'); return; }
    setBusy(true); setMsg('');
    const unitIds = uid ? [lockIdFor(gid, uid)] : units.map((u: any) => lockIdFor(gid, u.id));
    let err: string | null = null;
    if (usePw) {
      err = await L.teacherUpdate([gid], { enabled: true, relock: true, code: pw }); // grade: locked, new password
      if (!err) err = await L.teacherUpdate(unitIds, { openMinutes: hours * 60 }); // units: open until the time
    } else err = await L.teacherUpdate([gid, ...unitIds], { openMinutes: hours * 60 });
    /* sections (tabs): only the chosen ones open, for the same time; the others stay closed */
    const secReady = hasSectionLocks(L, gid); let secNote = '';
    if (!err && secReady) {
      if (allSecs) err = await L.teacherUpdate(TABS.map(t => tabLockId(gid, t)), { enabled: false, relock: true });
      else {
        const off = TABS.filter(t => !secs.includes(t)).map(t => tabLockId(gid, t));
        if (off.length) err = await L.teacherUpdate(off, { enabled: true, relock: true });
        if (!err) err = await L.teacherUpdate(secs.map(t => tabLockId(gid, t as any)), { enabled: true, openMinutes: hours * 60 });
      }
    } else if (!secReady && !allSecs) secNote = 'Section locks are not in the database yet (SQL 0004), so all sections are open.';
    const base = (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');
    const link = base + '?k=1#/' + gid + (uid ? '/' + uid : ''); // ?k=1: this device may show the 🔑 code button
    const untilT = Date.now() + hours * 3600000;
    const noRows = !L.rows[gid];
    if (!err) { const s = { ...saved }; if (usePw) s[gid] = { pw, uid, until: untilT }; else delete s[gid]; save(s); }
    setOut({ link, until: fmt(untilT), pw: usePw ? pw : undefined, secs: allSecs ? '' : secs.join(', '), note: err ? 'Could not open: ' + err : noRows ? 'This grade has no locks yet (JHS before the SQL is run), so it cannot expire or use a password.' : secNote || undefined });
    try { await navigator.clipboard?.writeText(link); } catch { /* ignore */ }
    setPw(rnd()); setBusy(false);
  };

  const close = async (g: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Close ' + (LBL[g] || g) + ' now? Students will see the lock at once.')) return;
    setBusy(true);
    const ids = [g, ...(unitsOf(g) || []).map((u: any) => lockIdFor(g, u.id))];
    let err = await L.teacherUpdate(ids, { relock: true });
    if (!err && saved[g]) err = await L.teacherUpdate([g], { code: rnd() }); // old password stops working
    const s = { ...saved }; delete s[g]; save(s);
    setMsg(err ? 'Could not close: ' + err : '🔒 ' + (LBL[g] || g) + ' is closed.');
    if (out && out.link.includes('#/' + g)) setOut(null);
    setBusy(false);
  };

  /** Unlock blocked devices: set the same password again → lock version changes → every device's lockout for that grade is cleared.
      (Students who already typed the password need to type it once more.) */
  const unblock = async (g: string) => {
    setBusy(true);
    const r = await teacherClearTries([g]);
    if (r === 'ok') { setMsg('🔓 Blocked devices for ' + (LBL[g] || g) + ' are unlocked. The password stays the same.'); setBusy(false); return; }
    if (r !== 'missing') { setMsg('Could not unlock: ' + r); setBusy(false); return; }
    // before SQL 0003: set the same password again → lock version changes → device lockouts reset
    let code = saved[g]?.pw;
    if (!code) { code = (typeof window !== 'undefined' ? window.prompt('Type the password for ' + (LBL[g] || g) + ' (6 numbers). Students will type this to get in.') : '') || ''; if (!/^[0-9]{6}$/.test(code)) { setMsg('Not changed: the password must be 6 numbers.'); setBusy(false); return; } }
    const err = await L.teacherUpdate([g], { code, enabled: true });
    if (!err && !saved[g]) { const s2 = { ...saved }; s2[g] = { pw: code, uid: '', until: 0 }; save(s2); }
    setMsg(err ? 'Could not unlock: ' + err : '🔓 Blocked devices for ' + (LBL[g] || g) + ' are unlocked. Password: ' + code + ' (students type it again).');
    setBusy(false);
  };

  return (
    <div className="st-card ua-lesson">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '🔗 Class link that expires (open for a few hours)'}{!open && active.length ? ' · 🟢 ' + active.length + ' open' : ''}</button>
      {open && <>
        <div className="u-row left">
          <label className="u-sel">Grade <select value={gid} onChange={e => { setGid(e.target.value); setUid(''); }}>{DATA.map((G: any) => <option key={G.id} value={G.id}>{LBL[G.id] || G.id}</option>)}</select></label>
          <label className="u-sel">Unit <select value={uid} onChange={e => setUid(e.target.value)}><option value="">Whole grade</option>{units.map((u: any) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>
          <label className="u-sel">Open for <select value={hours} onChange={e => setHours(+e.target.value)}>{[1, 2, 3, 4, 6, 8, 24].map(h => <option key={h} value={h}>{h} hour{h > 1 ? 's' : ''}</option>)}</select></label>
        </div>
        <div className="ua-llsecs" role="group" aria-label="Sections students can see" style={{ margin: '.9rem 0 .4rem', padding: '.6rem .8rem', border: '3px dashed var(--u-line)', borderRadius: 14 }}>
          <b>🧩 Sections students see</b> <span className="u-small" lang="ja">（生徒に見せるタブ）</span>
          <div className="ua-llchips" style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem', marginTop: '.5rem' }}>
            <button className={'u-chip' + (allSecs ? ' on' : '')} aria-pressed={allSecs} onClick={() => setAllSecs(!allSecs)}>{allSecs ? '✅ All' : 'All'}</button>
            {TABS.map(t => <button key={t} className={'u-chip' + (secs.includes(t) ? ' on' : '')} aria-pressed={secs.includes(t)} onClick={() => toggleSec(t)}>{secs.includes(t) ? '✓ ' : ''}{t}</button>)}
          </div>
          <p className="u-small">Tap to choose. Only the chosen tabs open, for the same time as the link; the other tabs stay closed (students see “closed right now”). The Fun Zone on the Home page follows the <b>Fun</b> tab.</p>
        </div>
        <div className="u-row left">
          <label className="u-sel"><input type="checkbox" checked={usePw} onChange={e => setUsePw(e.target.checked)} /> Class password</label>
          {usePw && <label className="u-sel">🔑 <input className="ua-pw" inputMode="numeric" maxLength={6} value={pw} onChange={e => setPw(e.target.value.replace(/\D/g, '').slice(0, 6))} aria-label="Class password (6 numbers)" /></label>}
          <button className="u-btn u-main" disabled={busy} onClick={make}>🔓 Open & copy link</button>
        </div>
        {msg && <p className="u-small">{msg}</p>}
        {out && <p className="act-report">✅ Open until <b>{out.until}</b>.{out.pw && <> Password: <b className="ua-pwshow">{show(out.pw)}</b> (write it on the board).</>}{out.secs ? <> Sections: <b>{out.secs}</b>.</> : <> All sections.</>} Link copied: <code>{out.link}</code>{out.note && <><br /><span className="u-small">⚠️ {out.note}</span></>}</p>}
        {active.length > 0 && <div className="ua-active">
          <b>Open right now</b>
          {active.map(a => (
            <div key={a.gid} className="u-row left ua-activerow">
              <span>🟢 {LBL[a.gid] || a.gid} until {fmt(a.until)}{a.pw ? ' · 🔑 ' + show(a.pw) : ''}</span>
              <span className="u-row left" style={{ marginTop: 0 }}><button className="u-btn" disabled={busy} onClick={() => unblock(a.gid)}>🔓 Unlock blocked devices</button><button className="u-btn ua-kill" disabled={busy} onClick={() => close(a.gid)}>⛔ Close now</button></span>
            </div>
          ))}
        </div>}
        <div className="u-row left"><b>🔓 Students locked out?</b> <label className="u-sel"><select value={ug} onChange={e => setUg(e.target.value)}>{DATA.map((G: any) => <option key={G.id} value={G.id}>{LBL[G.id] || G.id}</option>)}</select></label><button className="u-btn" disabled={busy} onClick={() => unblock(ug)}>Unlock blocked devices</button></div>
        <p className="u-small">5 wrong passwords lock that device for 30 minutes; 5 more wrong lock it for 24 hours. “Unlock blocked devices” frees every device for that grade at once. The server counts wrong tries, so clearing the browser does not help; if someone floods a grade with 40 wrong tries in 10 minutes, it pauses for 10 minutes (this button clears that too). You can also sign in as teacher on the student’s device.</p>
        <p className="u-small">With a password, students open the link and type the password once on the 🔒 keypad (6 numbers, because the keypad only has numbers; a new one is made for you each time). Don't put it in the link: say it or write it on the board. The units close by themselves when the time is up (server clock). ⛔ Close now locks it at once and changes the password, so everyone is locked out, even students who already typed it.</p>
      </>}
    </div>
  );
}
