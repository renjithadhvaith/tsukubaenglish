import { usePass } from '../lib/pass';
import React, { useEffect, useState } from 'react';
import { gradeOf, resolveUnit, unitLabel, store } from '../lib/core';
import { useLocks, lastTry } from '../lib/locks';
import { useSettings } from '../lib/settings';
import { go } from '../lib/router';
import { Keypad, confetti } from './ui';
import { sfx } from '../lib/sfx';
import { rollSticker, Rarity } from '../lib/rewards';
import { ShareBack } from '../lib/share';
import { GAME_META } from '../games/meta';
import { BuildInfo } from '../games/drawmode';
import { useStudentPreview } from '../lib/view';
import { TsunagiCheer } from './tsunagi';
import { SKINS, setSkin, currentSkinId } from '../games/townskin'; /* v34: 🐻 Tsunagi cheers on the results screen */

function lockTitle(id: string) {
  const X: Record<string, string> = { 'xtra.tv': 'Renji’s English Show', 'xtra.album5': 'Grade 5 album', 'xtra.album6': 'Grade 6 album' };
  if (X[id]) return X[id];
  const [g = '', u] = id.split('/'); const G = gradeOf(g);
  if (!u) return 'Grade ' + (G ? G.grade : '');
  const R = resolveUnit(g, u); return R ? unitLabel(R.u) + ': ' + R.u.title : id;
}

/* Wrong-password lockout (this device): 5 wrong → 30 minutes, then 5 more wrong → 24 hours.
   Cleared by the right code, by the teacher changing/re-setting the code (lock version changes),
   or by the teacher signing in on this device. */
type LO = { fails: number; stage: number; until: number; v: number; srv?: boolean };
const LO_KEY = 'lockout';
const loAll = (): Record<string, LO> => store.get<Record<string, LO>>(LO_KEY, {});
const loSave = (id: string, x: LO | null) => { const m = loAll(); if (x) m[id] = x; else delete m[id]; store.set(LO_KEY, m); };
const fmtLeft = (ms: number) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };

export function LockScreen({ id }: { id: string }) {
  const L = useLocks();
  const ver = L.rows[id]?.version ?? 1;
  const [code, setCode] = useState(''); const [shake, setShake] = useState(false); const [msg, setMsg] = useState('');
  const [lo, setLo] = useState<LO>(() => { const x = loAll()[id]; return x && x.v === ver ? x : { fails: 0, stage: 0, until: 0, v: ver }; });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const x = loAll()[id]; if (x && x.v !== ver) { loSave(id, null); setLo({ fails: 0, stage: 0, until: 0, v: ver }); } }, [id, ver]);
  useEffect(() => { if (lo.until <= now) return; const t = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(t); }, [lo.until, now]);
  const blocked = lo.until > now;
  const ok = async () => {
    if (blocked || !code) return;
    const r = await L.unlock(id, code);
    if (r === 'ok') { loSave(id, null); sfx.win(); confetti(60); return; }
    if (r === 'offline') { setMsg('Offline: ask your teacher.'); return; }
    sfx.bad(); setShake(true); setTimeout(() => setShake(false), 450); setCode('');
    let nx: LO;
    if (lastTry.server) { // the server counts the tries (cannot be reset by clearing the browser)
      const t = Date.now(); setNow(t);
      nx = lastTry.waitUntil > t ? { fails: 0, stage: lo.stage + 1, until: lastTry.waitUntil, v: ver, srv: true } : { ...lo, fails: Math.max(0, 5 - Math.max(0, lastTry.left)), v: ver, srv: true };
    } else {
      const fails = lo.fails + 1; nx = { ...lo, fails, v: ver };
      if (fails >= 5) { const t = Date.now(); nx = { fails: 0, stage: lo.stage + 1, until: t + (lo.stage === 0 ? 30 * 60000 : 24 * 3600000), v: ver }; setNow(t); }
    }
    setLo(nx); loSave(id, nx);
  };
  const left = 5 - lo.fails;
  return (
    <section className="u-lock">
      <div className="u-lock-ic" aria-hidden="true">{blocked ? '⛔' : '🔒'}</div>
      <h1>{lockTitle(id)}</h1>
      {blocked ? <>
        <p className="u-wait">Too many wrong codes. Locked for {fmtLeft(lo.until - now)}.<br /><span lang="ja">まちがいが多すぎます。あと{fmtLeft(lo.until - now).replace(' h ', '時間').replace(' min', '分')}まってね。</span></p>
        <p className="u-small">Ask your teacher to unlock this device. <span lang="ja">先生に言ってね。</span> <button className="u-btn" onClick={() => go('teacher')}>🔑 Teacher</button></p>
        {lo.srv && <p className="u-small"><button className="u-btn" onClick={() => { const x = { ...lo, until: 0, fails: 0 }; setLo(x); loSave(id, null); }}>🔄 My teacher unlocked it</button> <span lang="ja">先生がロックを外したら押してね。</span></p>}
      </> : <>
        <p className="u-lead">Ask your teacher for the code.<br /><span lang="ja">先生にコードを聞いてね。</span></p>
        <Keypad value={code} onChange={setCode} onOk={ok} shake={shake} len={id.startsWith('xtra.') ? 4 : 6} />
        {lo.fails > 0 && <p className="u-msg">❌ Wrong code. {left} {left === 1 ? 'try' : 'tries'} left{lo.stage === 0 ? ' before a 30-minute lock' : ' before a 24-hour lock'}. <span lang="ja">あと{left}回まちがえるとロック。</span></p>}
      </>}
      {msg && <p className="u-msg">{msg}</p>}
      {!L.online && <p className="u-msg">Offline: ask your teacher.</p>}
    </section>
  );
}

/** 🏠 the lock screen as a window over Tsunagi's house or planet (Nov 2026): for things that are not pages (the TV, the albums).
    Opens what was asked for as soon as the lock is open (right code on this device, the teacher signed in, or opened for the lesson). */
export function LockOverlay({ id, onOpen, onClose }: { id: string; onOpen: () => void; onClose: () => void }) {
  const L = useLocks(); const open = L.isOpen(id);
  useEffect(() => { if (open) onOpen(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  if (open) return null;
  return (
    <div className="u-veil ua-lockveil" style={{ zIndex: 2147482500 }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="u-dlg ua-lockdlg" role="dialog" aria-modal="true" aria-label={lockTitle(id) + ' is locked'}>
        <LockScreen id={id} />
        <div className="u-row"><button className="u-btn" onClick={onClose}>✕ Close</button></div>
      </div>
    </div>
  );
}
export function Gate({ ids, children }: { ids: string[]; children: React.ReactNode }) {
  const L = useLocks();
  if (!L.ready) return <p className="u-msg">Loading…</p>;
  const closed = ids.find(id => !L.isOpen(id));
  if (closed) return <><ShareBack /><LockScreen id={closed} /></>;
  return <>{children}</>;
}

export function Header({ parts }: { parts: string[] }) {
  const { s, update } = useSettings();
  /* laptop mode is kept by topbar.tsx (html.ua-laptop); it tells us by an event so the icon AND the label match */
  const [lap, setLap] = useState(() => { try { return store.get<boolean>('laptop', false); } catch { return false; } });
  useEffect(() => { const f = (e: any) => setLap(!!(e && e.detail)); window.addEventListener('ua-laptop', f); return () => window.removeEventListener('ua-laptop', f); }, []);
  useEffect(() => { try { document.title = 'Renjith’s Learning Hub'; } catch { /* ignore */ } }, [parts.join('/')]); // eslint-disable-line react-hooks/exhaustive-deps
  const crumbs: { label: string; go: string }[] = [{ label: 'Home', go: '' }];
  const [a, b, c] = parts;
  if (a === 'teacher') crumbs.push({ label: 'Teacher', go: 'teacher' });
  else if (a === 'stickers') crumbs.push({ label: 'Sticker Book', go: 'stickers' });
  else if (a === 'daily') crumbs.push({ label: 'Daily Challenge', go: 'daily/' + (b || '') });
  else if (a && gradeOf(a)) {
    crumbs.push({ label: 'Grade ' + gradeOf(a)?.grade, go: a });
    if (b) { const R = resolveUnit(a, b); if (R) crumbs.push({ label: unitLabel(R.u), go: a + '/' + b }); }
    if (c) { const m = GAME_META.find(g => g.id === c); if (m) crumbs.push({ label: m.name, go: a + '/' + b + '/' + c }); }
  }
  return (
    <header className="u-top">
      <button className="u-brand ua-brand" onClick={() => go('')} aria-label="Renjith's Learning Hub: Empowering Minds, One Lesson at a Time. Home">
        <span className="ua-bname"><span className="ua-bwho">Renjith’s </span>Learning Hub</span>
        <span className="ua-btag">Empowering Minds, One Lesson at a Time</span>
      </button>
      <nav className="u-crumbs" aria-label="Where you are">
        {crumbs.map((cr, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="u-sep" aria-hidden="true">/</span>}
            {/* 🏠 21 Nov 2026: "Home" is always a button (on Home it was plain text that did nothing); on Home it scrolls to the top */}
            {i === crumbs.length - 1 && i > 0 ? <span className="u-cur" aria-current="page">{cr.label}</span>
              : <button className="u-crumb ua-homecrumb" aria-current={i === crumbs.length - 1 ? 'page' : undefined}
                  onClick={() => { if (!cr.go && !a) { const L = (window as any).__uaLenis; if (L) L.scrollTo(0); else { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { window.scrollTo(0, 0); } } } else go(cr.go); }}>
                  {i === 0 ? '🏠 ' : ''}{cr.label}</button>}
          </React.Fragment>
        ))}
      </nav>
      <div className="u-tools">
        <button data-ua-modebtn="1" className={'u-icon' + (s.mode === 'tv' ? ' on' : '')} onClick={() => update({ mode: s.mode === 'tv' ? 'tablet' : 'tv' })}
          aria-label={s.mode === 'tv' ? 'Class TV mode. Switch to tablet and phone mode' : lap ? 'Laptop mode. Switch to class TV mode' : 'Tablet and phone mode. Switch to laptop mode'}
          title={s.mode === 'tv' ? 'Class TV mode' : lap ? 'Laptop mode' : 'Tablet / phone mode'}>{s.mode === 'tv' ? '📺' : lap ? '💻' : '📱'}</button>
        <button className={'u-icon' + (s.relax ? ' on' : '')} onClick={() => update({ relax: !s.relax })} aria-pressed={s.relax} aria-label="Relax mode: no timers" title="Relax mode (no timers)">🐢</button>
        <button className="u-icon" onClick={() => update({ sound: !s.sound })} aria-label={s.sound ? 'Sound on' : 'Sound off'}>{s.sound ? '🔊' : '🔇'}</button>
        <SkinPicker />
      </div>
    </header>
  );
}

/** 🌓 21 Nov 2026: one tap opens a menu of every look (Light, Dark and all the towns), so the teacher jumps straight
    to the one they want instead of stepping through all of them. The button shows the town's icon (games/townskin.tsx). */
function SkinPicker() {
  const { s, update } = useSettings();
  const [open, setOpen] = useState(false); const [cur, setCur] = useState(() => { try { return currentSkinId(); } catch { return 'plain'; } });
  const wrap = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away, true); window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away, true); window.removeEventListener('keydown', esc); };
  }, [open]);
  const dark = s.theme === 'dark';   // light unless chosen (the device's dark mode no longer decides)
  const now = cur === 'plain' ? (dark ? 'dark' : 'light') : cur;
  const pick = (id: string) => {
    if (id === 'light' || id === 'dark') { update({ theme: id }); setSkin('plain'); setCur('plain'); }
    else { update({ theme: 'light' }); setSkin(id); setCur(id); } /* the towns bring their own colours (dark towns too) */
    setOpen(false);
  };
  const opt = (id: string, icon: string, name: string, ja: string) => (
    <button key={id} type="button" role="menuitemradio" aria-checked={now === id} className="ua-skinopt" onClick={() => pick(id)}>
      <span className="ua-skinic" aria-hidden="true">{icon}</span><span>{name}<small lang="ja">{ja}</small></span>
    </button>
  );
  const es = SKINS.filter(k => k.id !== 'plain' && !k.jhs); const jhs = SKINS.filter(k => k.jhs);
  return (
    <div className="ua-skinwrap" ref={wrap}>
      <button className="u-icon" data-ua-skinbtn="1" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}
        aria-label="Choose a look: light, dark or a town" title="Choose a look">🌓</button>
      {open && (
        <div className="ua-skinmenu" role="menu" aria-label="Looks">
          <h3>Basic · きほん</h3>
          {opt('light', '☀️', 'Light', 'あかるい')}
          {opt('dark', '🌑', 'Dark', 'くらい')}
          <h3>Towns · 町</h3>
          {es.map(k => opt(k.id, k.icon, k.name, k.ja))}
          <h3>JHS worlds · 中学</h3>
          {jhs.map(k => opt(k.id, k.icon, k.name, k.ja))}
        </div>
      )}
    </div>
  );
}

export function Footer() {
  const L = useLocks(); const pv = useStudentPreview(); const pass = usePass();
  return (
    <footer className="u-foot">
      <button className="u-btn" onClick={() => go('stickers')}>⭐ Sticker Book</button>
      <button className="u-btn" onClick={() => go('account')}>🎒 Student sign-in</button>
      {!pass && <button className="u-btn" onClick={() => go('stats')}>📈 Statistics</button>}
      {!pass && <button className="u-btn" onClick={() => go('teacher')} aria-label="Teacher page">🔑 Teacher</button>}
      {pass && <span className="u-small">🎟️ Friend pass: everything open until {new Date(pass.until).toLocaleDateString()}</span>}
      {/* audit C1: this used to say nothing was saved, which was not true once a student signed in */}
      <span className="u-small">Not signed in: nothing is saved online. Signed in: your class, number, nickname and scores are saved for your teacher. No names, no email addresses.</span>
      {/* ℹ️ build info stays down here, closed (v32); 🖼️ picture settings now live in 🔑 Teacher → ⚙️ Teacher tools & settings (7 Dec 2026) */}
      {L.teacher && !pv && <BuildInfo />}
    </footer>
  );
}

/* Results screen with stars and a mystery sticker egg */
export function Results({ score, total, stars, title, onAgain, onBack, guaranteedRare }: {
  score: number; total: number; stars: number; title?: string; onAgain: () => void; onBack: () => void; guaranteedRare?: boolean;
}) {
  const [egg, setEgg] = useState<null | { e: string; rarity: Rarity; dup: boolean }>(null);
  const [cracking, setCracking] = useState(false);
  useEffect(() => { sfx.win(); if (stars >= 2) confetti(); }, [stars]);
  const open = () => {
    if (egg || cracking) return;
    setCracking(true); sfx.roll(0.8);
    setTimeout(() => { const r = rollSticker(!!guaranteedRare); setEgg(r); setCracking(false); sfx.coin(); if (r.rarity !== 'common') confetti(80); }, 850);
  };
  return (
    <div className="u-results" role="dialog" aria-label="Results">
      <TsunagiCheer stars={stars} />
      <h2>{title || (stars === 3 ? 'Perfect!' : stars === 2 ? 'Great job!' : stars === 1 ? 'Good try!' : 'Keep going!')}</h2>
      <div className="u-stars" aria-label={stars + ' stars out of 3'}>{[0, 1, 2].map(i => <span key={i} className={i < stars ? 'on' : ''}>★</span>)}</div>
      {total > 0 && <p className="u-score">{score} / {total}</p>}
      <div className="u-egg-wrap">
        {!egg ? <button className={'u-egg' + (cracking ? ' crack' : '')} onClick={open} aria-label="Open your mystery egg">🥚<span>Tap the egg!</span></button>
          : <div className={'u-got ' + egg.rarity}><span className="u-got-e">{egg.e}</span><span>{egg.dup ? 'You have this one: +1 ⭐ coin' : egg.rarity === 'legendary' ? 'LEGENDARY sticker!' : egg.rarity === 'rare' ? 'Rare sticker!' : 'New sticker!'}</span></div>}
      </div>
      <div className="u-row">
        <button className="u-btn u-main" onClick={onAgain}>Play again</button>
        <button className="u-btn" onClick={onBack}>Try another game</button>
      </div>
    </div>
  );
}
