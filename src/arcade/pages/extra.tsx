import { FriendPasses } from '../lib/pass';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { TrophyShelf } from '../components/trophy';
import { DATA, lockIdFor, resolveUnit, unitLabel, unitsOf } from '../lib/core';
import { useLocks, EXTRA_LOCKS, LOCAL_TEACHER_DEFAULT, LOCAL_TEACHER_DIGITS, validTeacherCode } from '../lib/locks';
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
import { UNIVERSE_LOCK, universeForStudents } from '../lib/universeVis';
import { PARTB_LIST, setPartBFlag, usePartBFlags } from '../lib/partbVis';
import { RidePlacesEditor } from '../components/RidePlacesEditor';
import '../games/ride3d.css';
import { PicToggle } from '../games/drawmode';
import { FocusPanel } from '../games/focus';
import { LessonLink } from '../games/lessonlink';
import { ResearchSpark } from '../games/researchspark';
import { QuestionSpark } from '../games/questionspark';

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

function Row({ id, label, sub, digits = 6 }: { id: string; label: string; sub?: boolean; digits?: number }) {
  const L = useLocks(); const r = L.rows[id];
  const [code, setCode] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  if (!r) return null;
  const openUntil = r.open_until && new Date(r.open_until).getTime() > Date.now() ? new Date(r.open_until) : null;
  const act = async (u: any, okMsg: string) => { setBusy(true); const e = await L.teacherUpdate([id], u); setBusy(false); setMsg(e || okMsg); if (!e) setTimeout(() => setMsg(''), 2500); };
  return (
    <div className={'u-lrow' + (sub ? ' sub' : '')}>
      <span className="u-lname">{label}{r.is_default ? <em className="u-warn-tag">code 0000</em> : null}</span>
      <label className="u-switch"><input type="checkbox" checked={r.enabled} onChange={e => act({ enabled: e.target.checked }, e.target.checked ? 'Locked' : 'Open for everyone')} disabled={busy} /> {!r.enabled ? '🔓 Open' : openUntil ? '⏱ Open now' : '🔒 Locked'}</label>
      <span className="u-lcode"><input inputMode="numeric" pattern="[0-9]*" maxLength={digits} placeholder={digits + ' numbers'} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} aria-label={'New code for ' + label} />
        <button className="u-btn" disabled={busy || code.length !== digits} onClick={() => { act({ code }, 'Code changed'); setCode(''); }}>Set</button></span>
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

/** 🏠 Tsunagi's world (Nov 2026): the TV in his house and the two albums in his chest, each with a 4-number code. */
function TsunagiWorldLocks() {
  const L = useLocks(); const have = EXTRA_LOCKS.some(x => !!L.rows[x.id]);
  return (
    <section className="u-gblock">
      <FoldH2 id="grade.tsunagi">🏠 Tsunagi’s world</FoldH2>
      {have ? EXTRA_LOCKS.map(x => <Row key={x.id} id={x.id} label={x.label} digits={4} />)
        : <p className="u-small">These locks start working after you run <b>drizzle/migrations/0008_tsunagi_world_locks.sql</b> once in Lovable Cloud (SQL). Until then the TV and both albums are open for everyone.</p>}
      {have && <p className="u-small">A locked one asks students for the 4-number code. “Open for lesson…” opens it on every device; when you are signed in it is always open for you.</p>}
    </section>
  );
}

/** 🌌 21 Nov 2026: the Tsukuba Learning Universe card on Home is for the teacher only, until it is switched on here. */
function UniverseSwitch() {
  const L = useLocks(); const have = !!L.rows[UNIVERSE_LOCK]; const on = universeForStudents(L);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const flip = async () => {
    setBusy(true); setMsg('');
    const err = await L.teacherUpdate([UNIVERSE_LOCK], on ? { enabled: true, relock: true } : { enabled: false });
    setBusy(false); if (err) setMsg(err); else sfx.good();
  };
  return (
    <section className="u-gblock">
      <FoldH2 id="grade.universe">🌌 Tsukuba Learning Universe</FoldH2>
      {have ? <>
        <div className="u-row left">
          <button className={'u-btn' + (on ? ' u-main' : '')} role="switch" aria-checked={on} onClick={flip} disabled={busy}>
            {busy ? '…' : on ? '👀 Everyone can see it · tap for teacher only' : '🔑 Teacher only · tap to show everyone'}
          </button>
        </div>
        <p className="u-small">The Learning Universe card (🌌 Explore) on Home. Teacher only: students do not see the card, and a typed link shows “not open yet”. <span lang="ja">オンにすると全員に表示されます。</span></p>
      </> : <p className="u-small">The Learning Universe is shown to you (the teacher) only. To let students see it too, run <b>drizzle/migrations/0009_universe_switch.sql</b> once in Supabase → SQL Editor; this switch then appears here.</p>}
      {msg && <p className="u-msg">{msg}</p>}
    </section>
  );
}

/** 🌟 Classroom Suite switches (Part B features 8–14): turn any feature ON/OFF for students. */
function PartBFeatureSwitches() {
  const flags = usePartBFlags();
  return (
    <section className="u-gblock" data-testid="teacher-partb-switches">
      <FoldH2 id="grade.partb">🌟 Classroom Activities (Voice Mirror, Tomo, Diary &amp; more)</FoldH2>
      <p className="u-small">Turn each classroom feature ON or OFF for students (hidden from unit pages, Tsunagi’s House, and Home Search when OFF). <span lang="ja">生徒への表示をオン・オフできます。</span></p>
      <div style={{ display: 'grid', gap: '0.45rem', marginTop: '0.45rem' }}>
        {PARTB_LIST.map(f => {
          const on = flags[f.id] !== false;
          return (
            <div key={f.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', flexWrap: 'wrap', padding: '0.45rem 0.65rem', borderRadius: '14px', background: 'var(--u-soft)' }}>
              <div>
                <b>{f.emoji} {f.name}</b> <span lang="ja" className="u-small">{f.ja}</span>
                <div className="u-small">{f.desc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                data-testid={`partb-switch-${f.id}`}
                className={'u-btn' + (on ? ' u-main' : '')}
                onClick={() => { void setPartBFlag(f.id, !on); sfx.good(); }}
              >
                {on ? '✅ ON for class' : '🔒 OFF for students'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Teacher email + password. A real <form>, so the Enter key signs in (it did nothing before 11 Nov 2026). */
function TeacherSignIn({ creating }: { creating: boolean }) {
  const L = useLocks();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false); const [sent, setSent] = useState(false); const [show, setShow] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (!email.trim()) { setMsg('Please type your email address.'); return; }
    setBusy(true); setMsg('');
    if (forgot) {
      const err = await L.auth.resetPassword(email);
      setBusy(false);
      if (err) setMsg('Could not send the email: ' + err); else setSent(true);
      return;
    }
    if (!pw) { setBusy(false); setMsg('Please type your password.'); return; }
    if (creating && pw.length < 8) { setBusy(false); setMsg('Please use at least 8 letters or numbers.'); return; }
    const err = creating ? await L.auth.signUp(email.trim(), pw) : await L.auth.signIn(email.trim(), pw);
    setBusy(false);
    if (err) setMsg(/invalid login credentials/i.test(err) ? 'That email and password do not match. Check for a typo, or press “Forgot password?”.' : err);
  };
  if (sent) return (
    <section className="u-auth">
      <h1>📧 Check your email</h1>
      <p className="u-lead">If <b>{email.trim()}</b> is the teacher account, an email with a <b>reset link</b> is on its way. It can take a few minutes; look in the spam folder too.</p>
      <p className="u-small">Open the link on any device. It brings you back here, where you choose a new password. The link works once and only for a short time.</p>
      <div className="u-row left"><button className="u-btn" onClick={() => { setSent(false); setForgot(false); setMsg(''); }}>← Back to sign-in</button></div>
    </section>
  );
  return (
    <form className="u-auth" onSubmit={submit} noValidate>
      <h1>🔑 Teacher {forgot ? '· forgot password' : creating ? '· first time' : 'sign-in'}</h1>
      <p className="u-lead">{forgot ? 'Type the teacher email address. We will send you a link to choose a new password.' : creating ? 'Create the teacher account. Only this first account can manage codes and see statistics.' : 'Only for the teacher. Students sign in with their grade, class and number on the 🎒 Student sign-in page.'}</p>
      <label>Email <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" inputMode="email" required /></label>
      {!forgot && <label>Password
        <span className="u-pwrow"><input type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} autoComplete={creating ? 'new-password' : 'current-password'} required />
          <button type="button" className="u-chip" onClick={() => setShow(x => !x)} aria-pressed={show}>{show ? '🙈 Hide' : '👁️ Show'}</button></span>
      </label>}
      <div className="u-row left">
        <button type="submit" className="u-btn u-main" disabled={busy}>{busy ? '…' : forgot ? '📧 Send the reset link' : creating ? 'Create teacher account' : 'Sign in'}</button>
        {!creating && <button type="button" className="u-chip" onClick={() => { setForgot(f => !f); setMsg(''); }}>{forgot ? '← I remember it' : 'Forgot password?'}</button>}
      </div>
      {msg && <p className="u-msg" role="alert">{msg}</p>}
    </form>
  );
}
/** Shown after the teacher opens the reset link from the email. */
function NewPassword() {
  const L = useLocks();
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (busy) return;
    if (pw !== pw2) { setMsg('The two passwords are not the same. Please type them again.'); return; }
    setBusy(true); const err = await L.auth.setNewPassword(pw); setBusy(false);
    if (err) setMsg(err); else { setDone(true); sfx.good(); }
  };
  if (done) return <section className="u-auth"><h1>✅ New password saved</h1><p className="u-lead">You are signed in. Use the new password next time.</p><div className="u-row left"><button className="u-btn u-main" onClick={() => L.auth.endRecovery()}>Continue to the Teacher panel →</button></div></section>;
  return (
    <form className="u-auth" onSubmit={submit} noValidate>
      <h1>🔑 Choose a new password</h1>
      <p className="u-lead">For {L.auth.email || 'the teacher account'}. At least 8 letters or numbers.</p>
      <label>New password <input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" required /></label>
      <label>Type it again <input type="password" value={pw2} onChange={e => setPw2(e.target.value)} autoComplete="new-password" required /></label>
      <div className="u-row left"><button type="submit" className="u-btn u-main" disabled={busy || !pw || !pw2}>{busy ? '…' : 'Save new password'}</button>
        <button type="button" className="u-chip" onClick={() => L.auth.signOut()}>Cancel</button></div>
      {msg && <p className="u-msg" role="alert">{msg}</p>}
    </form>
  );
}

/** ⚙️ Teacher tools & settings (7 Dec 2026, Renjith: "move all these to teacher settings instead of home screen"):
    pictures & look, focus sounds, the class link that expires, Research Spark and Question Spark used to sit on Home. */
function TeacherTools() {
  return (
    <section className="u-card u-gap ua-teachtools">
      <FoldH2 id="teachtools">⚙️ Teacher tools &amp; settings</FoldH2>
      <PicToggle />
      <FocusPanel />
      <LessonLink />
      <ResearchSpark />
      <QuestionSpark />
    </section>
  );
}

export function Teacher() {
  const L = useLocks(); const { s, update } = useSettings();
  const [owner, setOwner] = useState<boolean | null>(null); const [pin, setPin] = useState(''); const [shake, setShake] = useState(false); const [newPin, setNewPin] = useState('');
  useEffect(() => { L.auth.hasOwner().then(setOwner); }, [L.cloud, L.auth.session]); // eslint-disable-line react-hooks/exhaustive-deps
  const anyDefault = useMemo(() => Object.values(L.rows).some(r => r.is_default), [L.rows]);
  if (!L.ready) return <p className="u-msg">Loading…</p>;

  /* the teacher opened the "reset your password" link: the cloud has signed them in for this one job */
  if (L.cloud && L.auth.recovery && L.auth.session) return <NewPassword />;

  if (!L.teacher) {
    if (!L.cloud) return (
      <section className="u-lock">
        <h1>🔑 Teacher</h1>
        <p className="u-msg">Lovable Cloud is not connected yet, so codes only work on this device. Enter the teacher code (first time: {LOCAL_TEACHER_DEFAULT}).</p>
        <Keypad value={pin} onChange={setPin} shake={shake} len={LOCAL_TEACHER_DIGITS} requireComplete onOk={async () => { if (!validTeacherCode(pin)) return; if (!(await L.auth.localTeacher(pin))) { setShake(true); sfx.bad(); setTimeout(() => setShake(false), 450); setPin(''); } }} />
      </section>
    );
    if (L.auth.session) return (
      <section className="u-auth">
        <h1>🔑 Teacher</h1>
        <p className="u-msg">You are signed in as {/@class\.invalid$/i.test(L.auth.email || '') ? 'a student' : L.auth.email || 'another account'}, which is not the teacher account. Sign out first, then sign in as the teacher.</p>
        <button className="u-btn u-main" onClick={() => L.auth.signOut()}>🚪 Sign out</button>
      </section>
    );
    return <TeacherSignIn creating={owner === false} />;
  }

  return (
    <div className="u-teacher">
      <div className="u-teachtop">
        <h1 className="u-h1">🔑 Teacher panel</h1>
        {L.cloud
          ? <span className="u-whoami">{L.auth.email && <span className="u-small">Signed in as <b>{L.auth.email}</b></span>}<button className="u-btn" onClick={() => L.auth.signOut()}>🚪 Sign out</button></span>
          : <button className="u-btn" onClick={() => L.auth.endLocalTeacher()}>🚪 Leave teacher mode</button>}
      </div>
      {!L.cloud && <p className="u-msg">Local mode: these codes only work on this device. Connect Lovable Cloud to control every tablet.</p>}
      {!L.online && <p className="u-msg">Offline. Changes will not save until the connection is back.</p>}
      {anyDefault && <p className="u-banner">⚠️ Some locks still use the starting code 0000. Set your own codes below.</p>}
      <p className="u-lead">On this device you are the teacher, so everything is open here. Students need the code, or press “Open for lesson”.</p>
      <FoldAll />
      <TeacherTools />
      <FriendPasses />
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
      <TsunagiWorldLocks />
      <UniverseSwitch />
      <PartBFeatureSwitches />
      <section className="u-card u-gap">
        <FoldH2 id="rideplaces">🚲 Tsukuba 3D Ride — Town &amp; School Places</FoldH2>
        <RidePlacesEditor />
      </section>
      <section className="u-card u-gap">
        <FoldH2 id="device">This device</FoldH2>
        <label className="u-sel"><input type="checkbox" checked={s.speech} onChange={e => update({ speech: e.target.checked })} disabled={!canRecognize()} /> Speech recognition (🎤 Say it!) {canRecognize() ? '' : '(not supported in this browser)'}</label>
        <p className="u-small">Chrome sends speech audio to Google for recognition. Check your school’s rules before turning this on.</p>
        <label className="u-sel"><input type="checkbox" checked={s.relax} onChange={e => update({ relax: e.target.checked })} /> Relax mode (no timers)</label>
        <label className="u-sel">Volume <input type="range" min={0} max={1} step={0.1} value={s.volume} onChange={e => update({ volume: +e.target.value })} /></label>
        <label className="u-sel">Class size for “Who answers?” <input type="number" min={2} max={45} value={s.classSize} onChange={e => update({ classSize: +e.target.value || 30 })} /></label>
        {!L.cloud && <div className="u-row left"><input inputMode="numeric" maxLength={LOCAL_TEACHER_DIGITS} placeholder="New teacher code (6 numbers)" value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, LOCAL_TEACHER_DIGITS))} /><button className="u-btn" disabled={!validTeacherCode(newPin)} onClick={async () => { await L.auth.setLocalTeacherCode(newPin); setNewPin(''); sfx.good(); }}>Change teacher code</button></div>}
        <div className="u-row left">{L.cloud ? <button className="u-btn" onClick={() => L.auth.signOut()}>Sign out</button> : <button className="u-btn" onClick={() => L.auth.endLocalTeacher()}>Leave teacher mode</button>}</div>
      </section>
    </div>
  );
}
