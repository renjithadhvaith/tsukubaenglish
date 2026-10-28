// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* Teacher panel: "How to open a lesson" + last problem report (helps find errors like "This page didn't load"). */
import { useEffect, useState } from 'react';
import { store } from '../lib/core';

export function HowToOpen() {
  const [open, setOpen] = useState(() => store.get('howto.open', true));
  const toggle = () => { setOpen(!open); store.set('howto.open', !open); };
  useEffect(() => { const f = (e: any) => { setOpen(!!e.detail); store.set('howto.open', !!e.detail); }; window.addEventListener('ua-fold-all', f); return () => window.removeEventListener('ua-fold-all', f); }, []); // ▴ Fold all / ▾ Open all (lib/fold.tsx)
  return (
    <section className="st-card ua-howto">
      <button className="sg-helpbtn" onClick={toggle} aria-expanded={open}>{open ? '▴' : '▾'} 🧭 How to open a lesson (read me first)</button>
      {open && <div className="ua-howto-body">
        <p>Students can play a unit only when <b>its grade</b> and <b>the unit</b> are both open. Sections are optional and only make it smaller.</p>
        <ol>
          <li><b>Quickest:</b> on the Home page press <b>🔗 Class link</b> → choose grade, unit and time → <b>Open & copy link</b>. It opens the grade + unit, gives a class password, and closes by itself.</li>
          <li><b>Master switch</b> (below): press <b>▾ Units</b> next to the grade, then <b>⏱ 45 min</b> or <b>🔓 Open</b> on one unit. This opens that unit <i>and</i> its grade. Use the grade buttons to open or lock <i>every</i> unit of that grade.</li>
          <li><b>🧩 Sections</b> (optional): choose which tabs students see, e.g. only <b>Fun</b> for 30 minutes.</li>
          <li><b>To stop:</b> press <b>🔒 Lock</b> (master switch), or <b>⛔ Close now</b> in the class link panel.</li>
        </ol>
        <p className="u-small">🔒 Lock = closed now · ⏱ 45 min = open for 45 minutes, then closes · 🔓 Open = open until you lock it. The <b>Detailed locks and codes</b> list at the bottom is for setting your own codes (per grade or unit) and letting students open a unit themselves with a code. Its info box explains when to use it.</p>
      </div>}
      <LastProblem />
    </section>
  );
}

function LastProblem() {
  const [p, setP] = useState(() => store.get('lastProblem', null));
  if (!p) return null;
  const when = new Date(p.t).toLocaleString();
  const text = `${p.msg}\n${p.where || ''}\nPage: ${p.hash} · ${when}`;
  return (
    <div className="ua-problem">
      <b>🩺 Last problem on this device</b> <span className="u-small">({when}, page {p.hash})</span>
      <pre>{p.msg}{p.where ? '\n' + p.where : ''}</pre>
      <div className="u-row left">
        <button className="u-btn" onClick={() => { try { navigator.clipboard?.writeText(text); } catch { /* ignore */ } }}>📋 Copy (send this to Claude)</button>
        <button className="u-btn" onClick={() => { store.set('lastProblem', null); setP(null); }}>Clear</button>
      </div>
    </div>
  );
}
