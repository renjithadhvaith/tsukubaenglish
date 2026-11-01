import { useEffect, useMemo, useState } from 'react';
import { TrophyShelf } from '../components/trophy';
import { DATA, lockIdFor, resolveUnit, unitLabel, unitsOf } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useSettings } from '../lib/settings';
import { THEMES, getBook, buySticker, rarityOf } from '../lib/rewards';
import { sfx } from '../lib/sfx';
import { confetti, Keypad } from '../components/ui';
import { canRecognize } from '../lib/speech';
import { MasterSwitch } from './master';
import { SectionControl } from './sections';
import { QuizEditor } from './quizedit';
import { HowToOpen } from './teacherhelp';
import { BookletMaker } from './booklet';
import { FoldH2, FoldAll } from '../lib/fold';

export function Stickers() {
  const [b, setB] = useState(getBook());
  const count = Object.keys(b.owned).length;
  return (
    <div>
      <h1 className="u-h1">⭐ Sticker Book</h1>
      <TrophyShelf />
      <p className="u-lead">You have {count} of 60 stickers and {b.coins} ⭐ coins. Finish games to open mystery eggs. Spend 10 coins to choose any sticker you don’t have.</p>
      {THEMES.map(t => (
        <section key={t.name} className="u-sbook">
          <h2>{t.name}</h2>
          <div className="u-sgrid">
            {[...t.common, ...t.rare, ...t.legendary].map(e => {
              const own = !!b.owned[e]; const r = rarityOf(e);
              return (
                <button key={e} className={'u-sticker ' + r + (own ? ' own' : '')} aria-label={own ? 'Sticker ' + e : 'Locked ' + r + ' sticker'}
                  onClick={() => { if (own) { sfx.boing(); return; } if (buySticker(e)) { sfx.coin(); confetti(50); setB(getBook()); } else sfx.bad(); }}>
                  {own ? e : '?'}<span className="u-small">{r === 'common' ? '' : r}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Row({ id, label, sub }: { id: string; label: string; sub?: boolean }) {
  const L = useLocks(); const r = L.rows[id];
  const [code, setCode] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  if (!r) return null;
  const openUntil = r.open_until && new Date(r.open_until).getTime() > Date.now() ? new Date(r.open_until) : null;
  const act = async (u: any, okMsg: string) => { setBusy(true); const e = await L.teacherUpdate([id], u); setBusy(false); setMsg(e || okMsg); if (!e) setTimeout(() => setMsg(''), 2500); };
  return (
    <div className={'u-lrow' + (sub ? ' sub' : '')}>
      <span className="u-lname">{label}{r.is_default ? <em className="u-warn-tag">code 0000</em> : null}</span>
      <label className="u-switch"><input type="checkbox" checked={r.enabled} onChange={e => act({ enabled: e.target.checked }, e.target.checked ? 'Locked' : 'Open for everyone')} disabled={busy} /> {!r.enabled ? '🔓 Open' : openUntil ? '⏱ Open now' : '🔒 Locked'}</label>
      <span className="u-lcode"><input inputMode="numeric" pattern="[0-9]*" maxLength={6} placeholder="6 numbers" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} aria-label={'New code for ' + label} />
        <button className="u-btn" disabled={busy || code.length !== 6} onClick={() => { act({ code }, 'Code changed'); setCode(''); }}>Set</button></span>
      <select aria-label="Open for this lesson" value="" onChange={e => { if (e.target.value) act({ openMinutes: +e.target.value }, 'Open for ' + e.target.value + ' minutes'); }} disabled={busy}>
        <option value="">Open for lesson…</option>{[15, 30, 45, 90].map(m => <option key={m} value={m}>{m} minutes</option>)}
      </select>
      <button className="u-btn" disabled={busy} onClick={() => act({ relock: true }, 'Locked again on every device')}>Lock again now</button>
      <span className="u-small">{openUntil ? 'Open until ' + openUntil.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''} {msg}</span>
    </div>
  );
}

function GradeBlock({ gid }: { gid: string }) {
  const L = useLocks(); const G: any = DATA.find((g: any) => g.id === gid);
  const [code, setCode] = useState(''); const [msg, setMsg] = useState(''); const [open, setOpen] = useState(false);
  const unitIds = unitsOf(gid).map(u => lockIdFor(gid, u.id));
  const bulk = async (u: any, m: string) => { const e = await L.teacherUpdate(unitIds, u); setMsg(e || m); setTimeout(() => setMsg(''), 3000); };
  return (
    <section className="u-gblock" style={{ ['--c' as any]: `var(--u-${gid})` }}>
      <FoldH2 id={'grade.' + gid}>Grade {G.grade} <span className="u-pill">{G.book}</span></FoldH2>
      <Row id={gid} label={'Grade ' + G.grade + ' (whole book)'} />
      <div className="u-row left">
        <button className="u-btn" onClick={() => bulk({ enabled: true }, 'All units locked')}>Lock all units</button>
        <button className="u-btn" onClick={() => bulk({ openMinutes: 45 }, 'All units open for 45 minutes')}>Open all units for 45 min</button>
        <span className="u-lcode"><input inputMode="numeric" maxLength={6} placeholder="6 numbers for all units" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />
          <button className="u-btn" disabled={code.length !== 6} onClick={() => { bulk({ code }, 'Same code set for all units'); setCode(''); }}>Set for all</button></span>
        <button className="u-btn" onClick={() => setOpen(o => !o)}>{open ? 'Hide units' : 'Show units'}</button>
        <span className="u-small">{msg}</span>
      </div>
      {open && unitsOf(gid).map(u => { const R = resolveUnit(gid, u.id); return <Row key={u.id} sub id={lockIdFor(gid, u.id)} label={unitLabel(R ? R.u : u) + ': ' + u.title} />; })}
    </section>
  );
}

export function Teacher() {
  const L = useLocks(); const { s, update } = useSettings();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [msg, setMsg] = useState('');
  const [owner, setOwner] = useState<boolean | null>(null); const [pin, setPin] = useState(''); const [shake, setShake] = useState(false); const [newPin, setNewPin] = useState('');
  useEffect(() => { L.auth.hasOwner().then(setOwner); }, [L.cloud, L.auth.session]); // eslint-disable-line react-hooks/exhaustive-deps
  const anyDefault = useMemo(() => Object.values(L.rows).some(r => r.is_default), [L.rows]);
  if (!L.ready) return <p className="u-msg">Loading…</p>;

  if (!L.teacher) {
    if (!L.cloud) return (
      <section className="u-lock">
        <h1>🔑 Teacher</h1>
        <p className="u-msg">Lovable Cloud is not connected yet, so codes only work on this device. Enter the teacher code (first time: 0000).</p>
        <Keypad value={pin} onChange={setPin} shake={shake} onOk={async () => { if (!(await L.auth.localTeacher(pin))) { setShake(true); sfx.bad(); setTimeout(() => setShake(false), 450); setPin(''); } }} />
      </section>
    );
    return (
      <section className="u-auth">
        <h1>🔑 Teacher</h1>
        {L.auth.session ? (
          <><p className="u-msg">This app already has a teacher account. You are signed in as {L.auth.email}, which is not the teacher account.</p><button className="u-btn" onClick={() => L.auth.signOut()}>Sign out</button></>
        ) : (
          <>
            <p className="u-lead">{owner === false ? 'Create the teacher account. Only the first account can manage codes.' : 'Sign in with the teacher account.'}</p>
            <label>Email <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
            <label>Password <input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete={owner === false ? 'new-password' : 'current-password'} /></label>
            <div className="u-row left">
              {owner === false ? <button className="u-btn u-main" onClick={async () => setMsg((await L.auth.signUp(email, pw)) || '')}>Create teacher account</button>
                : <button className="u-btn u-main" onClick={async () => setMsg((await L.auth.signIn(email, pw)) || '')}>Sign in</button>}
            </div>
            {msg && <p className="u-msg">{msg}</p>}
          </>
        )}
      </section>
    );
  }

  return (
    <div className="u-teacher">
      <h1 className="u-h1">🔑 Teacher panel</h1>
      {!L.cloud && <p className="u-msg">Local mode: these codes only work on this device. Connect Lovable Cloud to control every tablet.</p>}
      {!L.online && <p className="u-msg">Offline. Changes will not save until the connection is back.</p>}
      {anyDefault && <p className="u-banner">⚠️ Some locks still use the starting code 0000. Set your own codes below.</p>}
      <p className="u-lead">On this device you are the teacher, so everything is open here. Students need the code, or press “Open for lesson”.</p>
      <FoldAll />
      <HowToOpen />
      <MasterSwitch />
      <SectionControl />
      <BookletMaker />
      <QuizEditor />
      <h2 className="u-gap">🔐 Detailed locks and codes (one by one)</h2>
      <details className="st-card ua-detinfo" open>
        <summary><b>ℹ️ What is this part for? When should I use it?</b></summary>
        <p>The master switch opens and closes things. This part is for the <b>codes</b> and for fine control of <b>one grade or one unit</b>:</p>
        <ul>
          <li><b>Set your own codes</b> (start of the year, or when a code has leaked): type 6 numbers next to a grade or unit and press <b>Set</b>, or use <b>Set for all</b> for all units of a grade. Anything marked <i>code 0000</i> still has the starting code. Change it!</li>
          <li><b>Different codes for different classes:</b> for example Grade 5 uses one code and Grade 6 another, so a student who knows one code cannot open the other grade.</li>
          <li><b>Let students open a unit themselves</b> (lunch break, self-study, review days): tell them that unit’s code. They type it once on the 🔒 keypad, and nothing else opens.</li>
          <li><b>☑ Locked tick box:</b> untick it to leave a grade or unit open for everyone with no time limit (for example the Grade Mix review all term). Tick it again to lock.</li>
          <li><b>Open for lesson…</b> opens just this one item for 15–90 minutes. Remember: a unit also needs its grade open (the master switch’s ▾ Units does both for you).</li>
          <li><b>Lock again now</b> closes it at once <i>on every tablet</i>, even ones where a student already typed the code. Use it when a lesson ends or if a code got out.</li>
        </ul>
        <p className="u-small">Everyday tip: for normal lessons use the 🔗 Class link or the master switch. Come here when you want to manage codes.</p>
      </details>
      {DATA.map((G: any) => <GradeBlock key={G.id} gid={G.id} />)}
      <section className="u-card u-gap">
        <FoldH2 id="device">This device</FoldH2>
        <label className="u-sel"><input type="checkbox" checked={s.speech} onChange={e => update({ speech: e.target.checked })} disabled={!canRecognize()} /> Speech recognition (🎤 Say it!) {canRecognize() ? '' : '(not supported in this browser)'}</label>
        <p className="u-small">Chrome sends speech audio to Google for recognition. Check your school’s rules before turning this on.</p>
        <label className="u-sel"><input type="checkbox" checked={s.relax} onChange={e => update({ relax: e.target.checked })} /> Relax mode (no timers)</label>
        <label className="u-sel">Volume <input type="range" min={0} max={1} step={0.1} value={s.volume} onChange={e => update({ volume: +e.target.value })} /></label>
        <label className="u-sel">Class size for “Who answers?” <input type="number" min={2} max={45} value={s.classSize} onChange={e => update({ classSize: +e.target.value || 30 })} /></label>
        {!L.cloud && <div className="u-row left"><input inputMode="numeric" maxLength={6} placeholder="New teacher code (6 numbers)" value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))} /><button className="u-btn" disabled={newPin.length !== 6} onClick={async () => { await L.auth.setLocalTeacherCode(newPin); setNewPin(''); sfx.good(); }}>Change teacher code</button></div>}
        <div className="u-row left">{L.cloud ? <button className="u-btn" onClick={() => L.auth.signOut()}>Sign out</button> : <button className="u-btn" onClick={() => L.auth.endLocalTeacher()}>Leave teacher mode</button>}</div>
      </section>
    </div>
  );
}
