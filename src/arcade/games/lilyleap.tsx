// @ts-nocheck -- like funzone.tsx: checked by Unit Arcade tests; skip strict type rules for this file
/* 🐸 Lily Leap v2 — hop on the lily pad with the right answer. 12 hops to the far bank.
   Same rules as before (12 hops, 3 hearts, shrinking timer, 🔊 hear it again, 🌧️ rain sound). New in v2: a drawn frog and pads (lilyart.tsx),
   three skins 🌧️ Rainy Pond · 🌙 Firefly Night · 🛸 Sci-Fi Lagoon (saved on the device), and 🪶 Light mode (default on iPad/iPhone/slow tablets;
   address ?lite=1 / ?lite=0 wins). Only the look changed: the pads are still real <button>s, the frog still leaps with the Web Animations API. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { juiceOn } from '../lib/juice';
import type { Q, Hooks } from './funzone';
import { LilyDefs, PadArt, FrogArt, FarBank, Dragonfly } from './lilyart';
import './lilyleap.css';
import { VocabularyEmoji } from '../components/vocabemoji';

export const HOPS = 12;
export const LILY_SKINS: [string, string, string][] = [['pond', '🌧️', 'Pond'], ['night', '🌙', 'Night'], ['scifi', '🛸', 'Sci-Fi']];

function lowEnd() { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } }
function appleTouch() { try { const n: any = navigator; return /iPad|iPhone|iPod/.test(String(n.userAgent || '')) || (n.platform === 'MacIntel' && (n.maxTouchPoints || 0) > 1); } catch { return false; } }
/** 🪶 light mode: address ?lite=1/0 wins (testing), then the choice saved on this device, then Effects off in 🎛️ Knobs, else iPad/iPhone/slow tablets */
function liteDefault(): boolean {
  try {
    const m = /[?&#]lite=([01])/.exec(window.location.href); if (m) return m[1] === '1';
    const s = store.get<string>('lily.fx', ''); if (s === 'light') return true; if (s === 'high') return false;
    if (!juiceOn()) return true;
  } catch { /* ignore */ }
  return appleTouch() || lowEnd();
}

export function LilyLeap({ hooks }: { hooks: Hooks }) {
  /* 🐸 the frog sits on its pad at the bottom. Right answer → it leaps in an arc onto that pad (ribbit!), the river moves on.
     Wrong answer → it jumps, the pad sinks, splash! (then it climbs back). 🌧️ adds a soft rain sound. */
  const [q, setQ] = useState<Q | null>(() => hooks.ask(true)); const [hop, setHop] = useState(0); const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0); const [streak, setStreak] = useState(0); const [pick, setPick] = useState<number | null>(null);
  const [msg, setMsg] = useState(''); const [stats, setStats] = useState({ c: 0, a: 0 }); const [t0, setT0] = useState(() => Date.now()); const [, tick] = useState(0);
  const [moving, setMoving] = useState(false); const [splashAt, setSplashAt] = useState<{ x: number; y: number; k: number } | null>(null); const [qn, setQn] = useState(0);
  const [rainOn, setRainOn] = useState(() => store.get<boolean>('lily.rain', false));
  const [skin, setSkin] = useState<string>(() => { const s = store.get<string>('lily.skin', 'pond'); return LILY_SKINS.some(k => k[0] === s) ? s : 'pond'; });
  const [light, setLight] = useState<boolean>(() => liteDefault());
  const river = useRef<HTMLDivElement | null>(null); const frog = useRef<HTMLDivElement | null>(null); const pads = useRef<(HTMLButtonElement | null)[]>([]);
  const busy = useRef(false); const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drops = useMemo(() => Array.from({ length: reduce ? 0 : light ? 12 : 34 }, () => ({ l: Math.random() * 100, d: Math.random() * 1.2, s: 0.55 + Math.random() * 0.5, h: 10 + Math.random() * 14, far: Math.random() < 0.4 })), [light]); // eslint-disable-line react-hooks/exhaustive-deps
  const rips = useMemo(() => Array.from({ length: reduce ? 0 : light ? 3 : 7 }, () => ({ l: 5 + Math.random() * 90, t: 24 + Math.random() * 66, d: Math.random() * 3 })), [light]); // eslint-disable-line react-hooks/exhaustive-deps
  const flies = useMemo(() => Array.from({ length: light ? 7 : 16 }, (_, k) => ({ l: 4 + Math.random() * 92, t: 22 + Math.random() * 62, dx: (Math.random() - 0.5) * 70, dy: -20 - Math.random() * 40, d: 6 + Math.random() * 6, de: -Math.random() * 9, alt: k % 3 === 0 })), [light]); // eslint-disable-line react-hooks/exhaustive-deps
  const over = lives <= 0 || hop >= HOPS; const limit = Math.max(6, 14 - hop * 0.6) * 1000;
  useEffect(() => { if (q?.speak) setTimeout(() => say(q.speak!), 250); setT0(Date.now()); }, [q]);
  useEffect(() => { if (over || pick !== null || !q) return; const t = setInterval(() => { tick(n => n + 1); if (Date.now() - t0 > limit) { clearInterval(t); fail(-1); } }, 200); return () => clearInterval(t); }, [q, pick, over, t0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { sfx.croak(); }, []);
  useEffect(() => { if (!rainOn) return undefined; const stop = sfx.rain(); return stop; }, [rainOn]);
  const pose = (p: string) => { const f = frog.current; if (f) f.dataset.pose = p; };
  const ribbit = () => { const f = frog.current; if (!f) return; f.classList.add('rib'); setTimeout(() => { try { f.classList.remove('rib'); } catch { /* ignore */ } }, 900); };
  /** where pad i is, measured from the frog's centre */
  const delta = (i: number) => { const f = frog.current, p = pads.current[i]; if (!f || !p) return { dx: 0, dy: -120 }; const a = f.getBoundingClientRect(), b = p.getBoundingClientRect(); return { dx: (b.left + b.width / 2) - (a.left + a.width / 2), dy: (b.top + b.height * 0.5) - (a.top + a.height / 2) }; };
  const leap = (i: number, dur = 620) => {
    const f = frog.current; if (!f) return; pose('leap'); setTimeout(() => pose('sit'), dur * 0.92);
    if (reduce || !f.animate) return;
    const { dx, dy } = delta(i); const peak = Math.min(-60, dy * 0.5 - 70);
    const ang = Math.max(-38, Math.min(38, Math.atan2(dx, -dy) * 180 / Math.PI)); /* the head turns toward the pad */
    f.animate([
      { transform: 'translate(0,0) scale(1,1) rotate(0deg)' },
      { transform: 'translate(0,2px) scale(1.12,.86) rotate(0deg)', offset: 0.14 },
      { transform: `translate(${dx * 0.5}px,${peak}px) scale(1.4,1.4) rotate(${ang}deg)`, offset: 0.52 },
      { transform: `translate(${dx}px,${dy}px) scale(1.06,.94) rotate(${ang}deg)`, offset: 0.93 },
      { transform: `translate(${dx}px,${dy}px) scale(1,1) rotate(${ang * 0.4}deg)` },
    ], { duration: dur, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
  };
  const splash = (i: number) => { const r = river.current, p = i >= 0 ? pads.current[i] : frog.current; if (!r || !p) return; const a = r.getBoundingClientRect(), b = p.getBoundingClientRect(); setSplashAt({ x: b.left + b.width / 2 - a.left, y: b.top + b.height / 2 - a.top, k: Date.now() }); };
  const reset = () => { const f = frog.current; if (f && f.getAnimations) f.getAnimations().forEach(an => an.cancel()); pose('sit'); };
  const nextQ = () => { reset(); setPick(null); setMoving(false); busy.current = false; setQ(hooks.ask(true)); setQn(n => n + 1); };
  const fail = (i: number) => {
    if (!q || busy.current) return; busy.current = true; setPick(i); hooks.record(q.word, false); setStats(s => ({ c: s.c, a: s.a + 1 })); setStreak(0);
    setMsg(i < 0 ? '⏰ The pads sank! It was “' + q.answer + '”.' : '💦 Splash! It was “' + q.answer + '”.');
    if (i >= 0) leap(i, 480); else sfx.bad();
    setTimeout(() => { sfx.splash(); splash(i); pose('sink'); const f = frog.current; if (f && f.animate && !reduce) { const { dx, dy } = i >= 0 ? delta(i) : { dx: 0, dy: 0 }; f.animate([{ transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 1 }, { transform: `translate(${dx}px,${dy + 40}px) scale(.5)`, opacity: 0 }], { duration: 380, fill: 'forwards' }); } }, i >= 0 ? 470 : 0);
    setLives(l => { const n = l - 1; setTimeout(() => { if (n > 0) nextQ(); else busy.current = false; }, 1600); return n; });
  };
  const tap = (o: string, i: number) => {
    if (!q || pick !== null || over || busy.current) return;
    if (o !== q.answer) { fail(i); return; }
    busy.current = true; setPick(i); const left = Math.max(0, limit - (Date.now() - t0)); const pts = 40 + Math.round(left / 100) + streak * 10;
    setScore(s => s + pts); setStreak(k => k + 1); hooks.record(q.word, true); setStats(s => ({ c: s.c + 1, a: s.a + 1 })); sfx.croak(); setMsg('🐸 Ribbit! +' + pts);
    leap(i);
    setTimeout(() => { sfx.good(); splash(i); ribbit(); setMoving(true); }, 600); // landed: the river moves on
    setTimeout(() => { const h = hop + 1; setHop(h); if (h >= HOPS) { sfx.win(); sfx.croak(); setMsg('🏝️ You crossed the river! +200'); setScore(s => s + 200); busy.current = false; } else nextQ(); }, 1150);
  };
  const pickSkin = (k: string) => { setSkin(k); store.set('lily.skin', k); };
  const toggleLight = () => { const v = !light; setLight(v); store.set('lily.fx', v ? 'light' : 'high'); };
  const frac = q && pick === null && !over ? Math.max(0, 1 - (Date.now() - t0) / limit) : 0;
  const seedBase = qn * 5 + 1;
  return (
    <div className="fz-game">
      <div className="fz-hud"><span>Hop {Math.min(hop + 1, HOPS)}/{HOPS}</span><span>⭐ {score}</span><span>{'❤️'.repeat(Math.max(0, lives))}{'🖤'.repeat(Math.max(0, 3 - lives))}</span>{streak > 1 && <span>🔥 {streak}</span>}<button className="u-btn fz-rainbtn" onClick={() => { const v = !rainOn; setRainOn(v); store.set('lily.rain', v); }} aria-pressed={rainOn} title="Rain sound">{rainOn ? '🌧️ on' : '🌧️ off'}</button></div>
      <div className="lp-skinbar" role="group" aria-label="Pond look">
        {LILY_SKINS.map(([k, e, n]) => <button key={k} className={'u-btn lp-chip' + (skin === k ? ' on' : '')} aria-pressed={skin === k} onClick={() => pickSkin(k)}>{e} {n}</button>)}
        <button className={'u-btn lp-chip' + (light ? ' on' : '')} aria-pressed={light} onClick={toggleLight} title="Light pictures for iPads and slow tablets. 軽いモード">🪶 Light</button>
      </div>
      <div className="fz-lprog" aria-hidden="true"><span style={{ width: (hop / HOPS * 100) + '%' }} /><b style={{ left: (hop / HOPS * 100) + '%' }}>🐸</b><i>🏝️</i></div>
      {q && !over && <div className="fz-tq">{q.pic && <VocabularyEmoji word={q.word} p={q.pic} className="u-pic fz-tpic" />}<b>{q.prompt}</b>{q.ja && <span className="u-small fz-qja" lang="ja"> {q.ja}</span>}{q.speak && <button className="u-btn" onClick={() => say(q.speak!)} aria-label="Hear it again">🔊</button>}</div>}
      <div className={'lp-scene' + (light ? ' lp-light' : '')} data-skin={skin} ref={river}>
        <LilyDefs />
        <FarBank skin={skin} />
        <div className="lp-water" aria-hidden="true"><div className="lp-wl" /><div className="lp-wl b" /></div>
        {skin === 'scifi' && !light && <div className="lp-grid" aria-hidden="true" />}
        <div className="lp-sheen" aria-hidden="true" />
        <div className="lp-wx" aria-hidden="true">
          <div className="lp-rain">{drops.map((d, k) => <i key={k} className={d.far ? 'far' : ''} style={{ left: d.l + '%', animationDelay: d.d + 's', animationDuration: d.s + 's', height: d.h + 'px' }} />)}</div>
          <div className="lp-rips">{rips.map((r, k) => <b key={k} style={{ left: r.l + '%', top: r.t + '%', animationDelay: r.d + 's' }} />)}</div>
          <div className="lp-fl2">{flies.map((f, k) => <i key={k} className={'lp-fly' + (f.alt ? ' alt' : '')} style={{ left: f.l + '%', top: f.t + '%', '--dx': f.dx + 'px', '--dy': f.dy + 'px', animationDuration: f.d + 's', animationDelay: f.de + 's' }} />)}</div>
        </div>
        {skin === 'pond' && !light && !reduce && <div className="lp-df" aria-hidden="true"><Dragonfly /></div>}
        {skin === 'scifi' && !light && !reduce && <div className="lp-scan" aria-hidden="true" />}
        {splashAt && <div key={splashAt.k} className="lp-splash" style={{ left: splashAt.x, top: splashAt.y }} aria-hidden="true"><b /><b />{[0, 1, 2, 3, 4, 5].map(u => <u key={u} style={{ '--dx': (u - 2.5) * 13 + 'px', '--dy': -(26 + (u % 3) * 14) + 'px', animationDelay: (u % 2) * 0.04 + 's' }} />)}</div>}
        <div key={qn} className={'lp-pads' + (moving ? ' move' : '')}>
          {q && !over && q.options.map((o, i) => (
            <button key={i} ref={el => { pads.current[i] = el; }} className={'lp-pad' + (pick === i ? (o === q.answer ? ' good' : ' sink') : pick !== null && o === q.answer ? ' show' : '') + (pick === -1 ? ' sink' : '')} disabled={pick !== null} onClick={() => tap(o, i)}>
              <span className="lp-padart" style={{ '--i': i }} aria-hidden="true"><PadArt seed={seedBase + i * 3} /></span>
              <span className="lp-ring" aria-hidden="true" />
              <span className="lp-lab">{o}</span>
            </button>
          ))}
        </div>
        <div className={'lp-home' + (moving ? ' move' : '')}>
          <div className="lp-homepad" aria-hidden="true"><PadArt seed={qn + 2} home /></div>
          <div className="lp-frog" ref={frog} data-pose="sit" aria-hidden="true"><FrogArt /></div>
        </div>
        <div className={'lp-timer' + (frac < 0.3 ? ' low' : '')} aria-hidden="true"><span style={{ width: (frac * 100) + '%' }} /></div>
        <div className="lp-vig" aria-hidden="true" />
      </div>
      {msg && <p className="fz-msg">{msg}</p>}
      {over && <p className="fz-msg">{hop >= HOPS ? '🏆 Safe on the island!' : '🏁 Game over!'} ⭐ {score}</p>}
      <p className="u-center u-small">Tap the lily pad with the right answer, and the frog jumps! <span lang="ja">正しい答えのハスの葉をタップすると、カエルがジャンプ！</span></p>
      <div className="u-row">{over && <button className="u-btn u-main" onClick={() => { setLives(3); setScore(0); setHop(0); setStreak(0); setMsg(''); nextQ(); }}>▶ Play again</button>}<button className="u-btn" onClick={() => hooks.done(score, stats.c, stats.a)}>🏁 Finish</button></div>
    </div>
  );
}
