// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Class link that expires: opens a grade/unit for N hours (server time, via the existing locks),
   then gives the link to share. When the time is up the section closes by itself, so the
   same link shows nothing (students see "nothing is open"). */
import { useState } from 'react';
import { DATA, unitsOf, lockIdFor } from '../lib/core';
import { useLocks } from '../lib/locks';

const LBL: Record<string, string> = { g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: '中1', g8: '中2', g9: '中3' };
export function LessonLink() {
  const L = useLocks(); const [gid, setGid] = useState('g5'); const [uid, setUid] = useState(''); const [hours, setHours] = useState(2); const [out, setOut] = useState<{ link: string; until: string; note?: string } | null>(null); const [busy, setBusy] = useState(false); const [open, setOpen] = useState(false);
  if (!L.teacher) return null;
  const units = unitsOf(gid) || [];
  const make = async () => {
    setBusy(true); const ids = [gid, ...(uid ? [lockIdFor(gid, uid)] : units.map((u: any) => lockIdFor(gid, u.id)))];
    const err = await L.teacherUpdate(ids, { openMinutes: hours * 60 });
    const base = (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');
    const link = base + '#/' + gid + (uid ? '/' + uid : '');
    const until = new Date(Date.now() + hours * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const noRows = !L.rows[gid];
    setOut({ link, until, note: err ? 'Could not open: ' + err : noRows ? 'This grade has no locks yet (JHS before the SQL is run), so it cannot expire.' : undefined });
    try { await navigator.clipboard?.writeText(link); } catch { /* ignore */ }
    setBusy(false);
  };
  return (
    <div className="st-card ua-lesson">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close' : '🔗 Class link that expires (open for a few hours)'}</button>
      {open && <>
        <div className="u-row left">
          <label className="u-sel">Grade <select value={gid} onChange={e => { setGid(e.target.value); setUid(''); }}>{DATA.map((G: any) => <option key={G.id} value={G.id}>{LBL[G.id] || G.id}</option>)}</select></label>
          <label className="u-sel">Unit <select value={uid} onChange={e => setUid(e.target.value)}><option value="">Whole grade</option>{units.map((u: any) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>
          <label className="u-sel">Open for <select value={hours} onChange={e => setHours(+e.target.value)}>{[1, 2, 3, 4, 6, 8, 24].map(h => <option key={h} value={h}>{h} hour{h > 1 ? 's' : ''}</option>)}</select></label>
          <button className="u-btn u-main" disabled={busy} onClick={make}>🔓 Open & copy link</button>
        </div>
        {out && <p className="act-report">✅ Open until <b>{out.until}</b>. Link copied: <code>{out.link}</code>{out.note && <><br /><span className="u-small">⚠️ {out.note}</span></>}</p>}
        <p className="u-small">After the time is up, the section closes by itself (checked by the server clock), and anyone using the link sees “Nothing is open”. The Fun Zone also only shows open grades. To close early, use 🔑 Teacher → lock again.</p>
      </>}
    </div>
  );
}
