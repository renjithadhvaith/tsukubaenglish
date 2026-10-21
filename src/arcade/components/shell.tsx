import React, { useEffect, useState } from 'react';
import { gradeOf, resolveUnit, unitLabel } from '../lib/core';
import { useLocks } from '../lib/locks';
import { useSettings } from '../lib/settings';
import { go } from '../lib/router';
import { Keypad, confetti } from './ui';
import { sfx } from '../lib/sfx';
import { rollSticker, Rarity } from '../lib/rewards';
import { GAME_META } from '../games/meta';

function lockTitle(id: string) {
  const [g = '', u] = id.split('/'); const G = gradeOf(g);
  if (!u) return 'Grade ' + (G ? G.grade : '');
  const R = resolveUnit(g, u); return R ? unitLabel(R.u) + ': ' + R.u.title : id;
}

export function LockScreen({ id }: { id: string }) {
  const L = useLocks();
  const [code, setCode] = useState(''); const [shake, setShake] = useState(false);
  const [tries, setTries] = useState(0); const [wait, setWait] = useState(0); const [msg, setMsg] = useState('');
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(w => w - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const ok = async () => {
    if (wait > 0 || !code) return;
    const r = await L.unlock(id, code);
    if (r === 'ok') { sfx.win(); confetti(60); return; }
    if (r === 'offline') { setMsg('Offline: ask your teacher.'); return; }
    sfx.bad(); setShake(true); setTimeout(() => setShake(false), 450); setCode('');
    const n = tries + 1; setTries(n); if (n >= 5) { setTries(0); setWait(30); }
  };
  return (
    <section className="u-lock">
      <div className="u-lock-ic" aria-hidden="true">🔒</div>
      <h1>{lockTitle(id)}</h1>
      <p className="u-lead">Ask your teacher for the code.<br /><span lang="ja">先生にコードを聞いてね。</span></p>
      {wait > 0 ? <p className="u-wait">Please wait {wait} seconds.<br /><span lang="ja">{wait}秒まってね。</span></p>
        : <Keypad value={code} onChange={setCode} onOk={ok} shake={shake} />}
      {msg && <p className="u-msg">{msg}</p>}
      {!L.online && <p className="u-msg">Offline: ask your teacher.</p>}
    </section>
  );
}

export function Gate({ ids, children }: { ids: string[]; children: React.ReactNode }) {
  const L = useLocks();
  if (!L.ready) return <p className="u-msg">Loading…</p>;
  const closed = ids.find(id => !L.isOpen(id));
  if (closed) return <LockScreen id={closed} />;
  return <>{children}</>;
}

export function Header({ parts }: { parts: string[] }) {
  const { s, update } = useSettings();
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
  const theme = () => {
    const cur = s.theme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    update({ theme: cur === 'dark' ? 'light' : 'dark' });
  };
  return (
    <header className="u-top">
      <button className="u-brand" onClick={() => go('')}>Unit Arcade</button>
      <nav className="u-crumbs" aria-label="Where you are">
        {crumbs.map((cr, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="u-sep" aria-hidden="true">/</span>}
            {i === crumbs.length - 1 ? <span className="u-cur" aria-current="page">{cr.label}</span>
              : <button className="u-crumb" onClick={() => go(cr.go)}>{cr.label}</button>}
          </React.Fragment>
        ))}
      </nav>
      <div className="u-tools">
        <button className={'u-icon' + (s.mode === 'tv' ? ' on' : '')} onClick={() => update({ mode: s.mode === 'tv' ? 'tablet' : 'tv' })}
          aria-label={s.mode === 'tv' ? 'Class TV mode. Switch to tablet mode' : 'Tablet mode. Switch to class TV mode'} title={s.mode === 'tv' ? 'Class TV mode' : 'My Tablet mode'}>{s.mode === 'tv' ? '📺' : '📱'}</button>
        <button className={'u-icon' + (s.relax ? ' on' : '')} onClick={() => update({ relax: !s.relax })} aria-pressed={s.relax} aria-label="Relax mode: no timers" title="Relax mode (no timers)">🐢</button>
        <button className="u-icon" onClick={() => update({ sound: !s.sound })} aria-label={s.sound ? 'Sound on' : 'Sound off'}>{s.sound ? '🔊' : '🔇'}</button>
        <button className="u-icon" onClick={theme} aria-label="Switch light or dark">🌓</button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="u-foot">
      <button className="u-btn" onClick={() => go('stickers')}>⭐ Sticker Book</button>
      <button className="u-btn" onClick={() => go('account')}>🎒 Student sign-in</button>
      <button className="u-btn" onClick={() => go('stats')}>📈 Statistics</button>
      <button className="u-btn" onClick={() => go('teacher')} aria-label="Teacher page">🔑 Teacher</button>
      <span className="u-small">No names or personal data are saved. Progress stays on this device.</span>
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
