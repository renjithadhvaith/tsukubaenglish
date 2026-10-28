// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Teacher: open only some sections (tabs) of a grade, e.g. "Fun only, for 30 minutes".
   SectionGate: students who open a game in a closed section see "This section is closed". */
import { useEffect, useState } from 'react';
import { DATA } from '../lib/core';
import { FoldH2 } from '../lib/fold';
import { useLocks } from '../lib/locks';
import { go } from '../lib/router';
import { TABS } from '../games/meta';
import { tabLockId, sectionOpenForClass, sectionTimer, hasSectionLocks, sectionVisible } from '../lib/sections';
import { useStudentPreview } from '../lib/view';

const LBL = { g3: 'Grade 3', g4: 'Grade 4', g5: 'Grade 5', g6: 'Grade 6', g7: '中1', g8: '中2', g9: '中3' };
const fmt = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const CSS = `
.ua-sec{ margin:1rem 0; }
.ua-sec h2{ margin:0 0 .4rem; font-size:1.25rem; }
.ua-secpick{ position:relative; display:inline-block; }
.ua-secpick > button{ min-width:13rem; text-align:left; }
.ua-secmenu{ position:absolute; z-index:30; top:calc(100% + .3rem); left:0; min-width:15rem; background:var(--u-card); color:var(--u-ink); border:3px solid var(--u-line); border-radius:14px; padding:.5rem .7rem; box-shadow:0 6px 0 var(--u-shade); display:grid; gap:.15rem; }
.ua-secmenu label{ display:flex; gap:.5rem; align-items:center; font-weight:700; padding:.2rem .1rem; cursor:pointer; }
.ua-secmenu label.all{ border-bottom:2px dashed var(--u-line); padding-bottom:.4rem; margin-bottom:.2rem; }
.ua-secmenu input{ width:1.2rem; height:1.2rem; }
.ua-secstat{ display:flex; flex-wrap:wrap; gap:.35rem; margin-top:.5rem; }
.ua-secstat span{ border:2px solid var(--u-line); border-radius:999px; padding:.1rem .6rem; font-size:.85rem; font-weight:700; background:var(--u-soft); color:var(--u-ink); }
.ua-secstat span.off{ opacity:.55; text-decoration:line-through; }
.ua-secstat span.on{ background:#D3F9D8; color:#1B4D2A; }
.ua-secclosed{ text-align:center; padding:2rem 1rem; }
.ua-secclosed .ic{ font-size:3.5rem; }
`;
function useCss() { useEffect(() => { if (typeof document === 'undefined' || document.getElementById('ua-sec-css')) return; const s = document.createElement('style'); s.id = 'ua-sec-css'; s.textContent = CSS; document.head.appendChild(s); }, []); }

export function SectionControl() {
  useCss();
  const L = useLocks();
  const [gid, setGid] = useState(() => (typeof window !== 'undefined' && (/#\/(g[3-9])/.exec(window.location.hash) || [])[1]) || 'g5');
  const [pick, setPick] = useState(['Fun']);
  const [menu, setMenu] = useState(false);
  const [mins, setMins] = useState(30);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!menu) return; const h = e => { if (!e.target.closest?.('.ua-secpick')) setMenu(false); }; window.addEventListener('pointerdown', h, true); return () => window.removeEventListener('pointerdown', h, true); }, [menu]);
  if (!L.teacher) return null;
  const ready = hasSectionLocks(L, gid);
  const all = pick.length === TABS.length;
  const toggle = t => setPick(p => (p.includes(t) ? p.filter(x => x !== t) : TABS.filter(x => x === t || p.includes(x))));
  const label = all ? 'All sections' : pick.length === 0 ? 'Choose sections…' : pick.length <= 2 ? pick.join(', ') : pick.length + ' sections';

  const openOnly = async () => {
    if (!pick.length) { setMsg('Choose at least one section.'); return; }
    setBusy(true); setMsg('');
    const on = pick.map(t => tabLockId(gid, t)); const off = TABS.filter(t => !pick.includes(t)).map(t => tabLockId(gid, t));
    let err = null;
    if (off.length) err = await L.teacherUpdate(off, { enabled: true, relock: true });
    if (!err) err = mins ? await L.teacherUpdate(on, { enabled: true, openMinutes: mins }) : await L.teacherUpdate(on, { enabled: false });
    setBusy(false);
    setMsg(err ? 'Could not change: ' + err : '✅ ' + LBL[gid] + ': ' + (all ? 'all sections' : pick.join(', ')) + ' open' + (mins ? ' until ' + fmt(Date.now() + mins * 60000) + ', then closed' : '') + '.' + (all ? '' : ' Other sections are closed.'));
  };
  const openAll = async () => {
    setBusy(true); const err = await L.teacherUpdate(TABS.map(t => tabLockId(gid, t)), { enabled: false, relock: true }); setBusy(false);
    setMsg(err ? 'Could not change: ' + err : '🔓 ' + LBL[gid] + ': every section is open again.');
  };
  const closeAll = async () => {
    setBusy(true); const err = await L.teacherUpdate(TABS.map(t => tabLockId(gid, t)), { enabled: true, relock: true }); setBusy(false);
    setMsg(err ? 'Could not change: ' + err : '🔒 ' + LBL[gid] + ': every section is closed.');
  };

  return (
    <section className="st-card ua-sec">
      <FoldH2 id="sections">🧩 Sections (tabs) for a grade</FoldH2>
      <p className="u-small">Open only some tabs, e.g. <b>Fun</b> for 30 minutes, so the class works on one thing at a time. This works together with the grade and unit locks (the grade and unit must be open too).</p>
      {!ready && <p className="u-banner">⚠️ Section locks are not in the database yet. Run the SQL 0004 prompt once, then this works.</p>}
      <div className="u-row left">
        <label className="u-sel">Grade <select value={gid} onChange={e => setGid(e.target.value)}>{DATA.map(G => <option key={G.id} value={G.id}>{LBL[G.id] || G.id}</option>)}</select></label>
        <span className="ua-secpick">
          <button className="u-btn" aria-haspopup="true" aria-expanded={menu} onClick={() => setMenu(m => !m)}>☑️ {label} ▾</button>
          {menu && <span className="ua-secmenu" role="group" aria-label="Sections to open">
            <label className="all"><input type="checkbox" checked={all} onChange={() => setPick(all ? [] : TABS.slice())} /> All sections</label>
            {TABS.map(t => <label key={t}><input type="checkbox" checked={pick.includes(t)} onChange={() => toggle(t)} /> {t}</label>)}
            <button className="u-btn" onClick={() => setMenu(false)}>Done</button>
          </span>}
        </span>
        <label className="u-sel">for <select value={mins} onChange={e => setMins(+e.target.value)}>{[10, 15, 20, 30, 45, 60, 90].map(m => <option key={m} value={m}>{m} minutes</option>)}<option value={0}>until I change it</option></select></label>
        <button className="u-btn u-main" disabled={busy || !ready} onClick={openOnly}>▶ Open only these</button>
      </div>
      <div className="u-row left">
        <button className="u-btn" disabled={busy || !ready} onClick={openAll}>🔓 Open all sections</button>
        <button className="u-btn" disabled={busy || !ready} onClick={closeAll}>🔒 Close all sections</button>
      </div>
      {msg && <p className="u-small">{msg}</p>}
      {ready && <div className="ua-secstat" aria-label={'Sections of ' + (LBL[gid] || gid)}>
        {TABS.map(t => { const o = sectionOpenForClass(L, gid, t); const tm = sectionTimer(L, gid, t); return <span key={t} className={o ? (tm ? 'on' : '') : 'off'}>{o ? (tm ? '⏱ ' : '') : '🔒 '}{t}{tm ? ' → ' + fmt(tm) : ''}</span>; })}
      </div>}
    </section>
  );
}

/** Wrap a game: if its section is closed for this student, show a friendly message instead. */
export function SectionGate({ gid, tab, back, children }) {
  useCss();
  const L = useLocks(); const pv = useStudentPreview();
  if (!tab || sectionVisible(L, gid, tab, pv)) return children;
  return (
    <section className="ua-secclosed u-card">
      <div className="ic" aria-hidden="true">🚧</div>
      <h2>“{tab}” is closed right now</h2>
      <p className="u-lead">Your teacher opened other activities. <span lang="ja"><br />今はほかの活動の時間です。</span></p>
      <button className="u-btn u-main" onClick={() => go(back)}>⬅ Back to the unit</button>
    </section>
  );
}
