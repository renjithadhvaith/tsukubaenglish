/* Master switch: lock or open every grade (3–9) at once. Teacher only (uses teacher_update). */
import { useEffect, useState } from 'react';
import { getClient } from '../lib/tracking';
import { FoldH2 } from '../lib/fold';
import { unitsOf, lockIdFor, unitLabel } from '../lib/core';

type Row = { id: string; enabled: boolean; version: number; open_until: string | null; is_default: boolean };
type Upd = { new_code?: string; new_enabled?: boolean; open_minutes?: number; relock?: boolean };
const GRADES: { id: string; name: string }[] = [
  { id: 'g3', name: 'Grade 3' }, { id: 'g4', name: 'Grade 4' }, { id: 'g5', name: 'Grade 5' }, { id: 'g6', name: 'Grade 6' },
  { id: 'g7', name: '中1 JHS 1' }, { id: 'g8', name: '中2 JHS 2' }, { id: 'g9', name: '中3 JHS 3' },
];
const isOpenNow = (r: Row) => !r.enabled || (!!r.open_until && new Date(r.open_until).getTime() > Date.now());

export function MasterSwitch() {
  const [c, setC] = useState<any>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [openG, setOpenG] = useState<string>('');
  const load = async (cl: any) => {
    try { const { data } = await cl.rpc('lock_status'); setRows(Array.isArray(data) ? (data as Row[]) : []); } catch { setMsg('Could not load locks.'); }
  };
  useEffect(() => { void getClient().then((cl: any) => { setC(cl); if (cl) void load(cl); }); }, []);
  if (!c) return null;

  const idsFor = (g?: string) => rows.filter(r => !g || r.id === g || r.id.startsWith(g + '/')).map(r => r.id);
  const run = async (lockIds: string[], u: Upd, ok: string) => {
    if (!lockIds.length) { setMsg('No locks found for this grade yet.'); return; }
    if (u.new_code !== undefined && !/^[0-9]{6}$/.test(u.new_code)) { setMsg('The code must be 6 numbers.'); return; }
    setBusy(true); setMsg('');
    const { error } = await c.rpc('teacher_update', {
      lock_ids: lockIds, new_code: u.new_code ?? null, new_enabled: u.new_enabled ?? null,
      open_minutes: u.open_minutes ?? null, relock: !!u.relock,
    });
    setBusy(false); setMsg(error ? (error.message || 'Something went wrong.') : ok); void load(c);
  };
  const lockAll = (g?: string) => run(idsFor(g), { new_enabled: true, relock: true }, (g ? 'Locked. ' : 'Everything is locked. ') + 'Tablets re-lock within a minute.');
  const openAll = (g?: string) => run(idsFor(g), { new_enabled: false }, g ? 'Open for everyone.' : 'Everything is open for everyone.');
  const lesson = (g?: string) => run(idsFor(g), { open_minutes: 45 }, (g ? 'Open' : 'Everything is open') + ' for 45 minutes.');
  const missingJhs = GRADES.slice(4).filter(g => !rows.some(r => r.id === g.id));

  return (
    <section className="st-card st-master">
      <FoldH2 id="master">🔐 Master switch: grades and units</FoldH2>
      <div className="u-row left">
        <button className="u-btn" disabled={busy} onClick={() => void lockAll()}>🔒 Lock everything</button>
        <button className="u-btn" disabled={busy} onClick={() => void lesson()}>⏱ Open everything for 45 min</button>
        <button className="u-btn" disabled={busy} onClick={() => void openAll()}>🔓 Open everything</button>
      </div>
      <div className="u-row left">
        <input inputMode="numeric" maxLength={6} placeholder="6-number code" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} aria-label="One code for every grade and unit" />
        <button className="u-btn" disabled={busy || code.length !== 6} onClick={() => { void run(idsFor(), { new_code: code }, 'The same code is now set for every grade and unit.'); setCode(''); }}>Set for everything</button>
      </div>
      <p className="u-small st-mkey"><b>🔒 Lock</b> = closed now (students need the code) · <b>⏱ 45 min</b> = open for 45 minutes, then closes by itself · <b>🔓 Open</b> = open until you lock it · <b>▾ Units</b> = open just one unit</p>
      <div className="st-mgrid">
        {GRADES.map(g => {
          const rs = rows.filter(r => r.id === g.id || r.id.startsWith(g.id + '/'));
          const open = rs.filter(isOpenNow).length;
          const units = unitsOf(g.id);
          const unitBtns = (u: any) => {
            const id = lockIdFor(g.id, u.id); const r = rows.find(x => x.id === id);
            const tm = r && r.enabled && r.open_until && new Date(r.open_until).getTime() > Date.now() ? new Date(r.open_until) : null;
            const st = !r ? 'no lock' : !r.enabled ? '🔓 open' : tm ? '⏱ open until ' + tm.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '🔒 locked';
            const name = unitLabel(u) + (u.title && u.id !== 'mix' && u.n !== 'Talk' ? ': ' + u.title : '');
            return (
              <div key={id} className="st-mrow st-urow">
                <span className="st-uname">{name}</span>
                <span className="u-small">{st}</span>
                <span className="st-mbtns">
                  <button className="u-btn" disabled={busy || !r} onClick={() => void run([id], { new_enabled: true, relock: true }, name + ' is locked.')} title="Close this unit now">🔒 Lock</button>
                  <button className="u-btn" disabled={busy || !r} onClick={() => void run([g.id, id], { open_minutes: 45 }, name + ' is open for 45 minutes (the grade too).')} title="Open this unit (and its grade) for 45 minutes">⏱ 45 min</button>
                  <button className="u-btn" disabled={busy || !r} onClick={() => void run([g.id, id], { new_enabled: false }, name + ' is open (the grade too) until you lock it.')} title="Open this unit (and its grade) until you lock it">🔓 Open</button>
                </span>
              </div>
            );
          };
          return (
            <div key={g.id} className="st-mblock">
              <div className="st-mrow">
                <b>{g.name}</b>
                <span className="u-small">{rs.length ? (open === 0 ? '🔒 all locked' : open === rs.length ? '🔓 all open' : `🔓 ${open} of ${rs.length} open`) : 'no locks yet'}</span>
                <span className="st-mbtns">
                  <button className="u-btn" disabled={busy || !rs.length} onClick={() => void lockAll(g.id)} title={'Close ' + g.name + ' and all its units now'}>🔒 Lock</button>
                  <button className="u-btn" disabled={busy || !rs.length} onClick={() => void lesson(g.id)} title={'Open ' + g.name + ' and all its units for 45 minutes'}>⏱ 45 min</button>
                  <button className="u-btn" disabled={busy || !rs.length} onClick={() => void openAll(g.id)} title={'Open ' + g.name + ' and all its units until you lock them'}>🔓 Open</button>
                  <button className="u-btn" aria-expanded={openG === g.id} onClick={() => setOpenG(openG === g.id ? '' : g.id)} title="Show each unit">{openG === g.id ? '▴ Units' : '▾ Units'}</button>
                </span>
              </div>
              {openG === g.id && <div className="st-ulist">{units.map(unitBtns)}</div>}
            </div>
          );
        })}
      </div>
      {missingJhs.length > 0 && <p className="u-small">JHS grades have no locks yet, so they are always open. To add locks, run the small <b>jhs-locks.sql</b> once (see the instructions).</p>}
      {msg && <p className="u-msg">{msg}</p>}
    </section>
  );
}
