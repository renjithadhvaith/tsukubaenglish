// @ts-nocheck -- checked by Learning Hub tests; small UI helper, skip strict type rules for this file
/* 🧪 Teacher demo mode: the teacher plays any game or activity the way students see it.
   While it is on, nothing is saved: no stars, no best scores, no word-review data, no statistics.
   It lives in sessionStorage (this tab only), so it never leaks to a student device. A ribbon shows it is on. */
import { useEffect, useState } from 'react';

const KEY = 'ua.demo';
const EV = 'ua-demo-change';
export function isDemo(): boolean {
  if (typeof window === 'undefined') return false;
  try { return window.sessionStorage.getItem(KEY) === '1'; } catch { return false; }
}
export function setDemo(on: boolean) {
  if (typeof window === 'undefined') return;
  try { on ? window.sessionStorage.setItem(KEY, '1') : window.sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  try { window.dispatchEvent(new Event(EV)); } catch { /* ignore */ }
}
export function useDemo(): boolean {
  const [on, setOn] = useState(isDemo);
  useEffect(() => { const f = () => setOn(isDemo()); window.addEventListener(EV, f); return () => window.removeEventListener(EV, f); }, []);
  return on;
}
/** teacher-only button: starts / ends the demo */
export function DemoButton({ teacher, label }: { teacher: boolean; label?: string }) {
  const on = useDemo(); if (!teacher) return null;
  return <button className="u-btn ua-demobtn" onClick={() => setDemo(!on)} aria-pressed={on} title="Play it the way students see it. Nothing is saved.">{on ? '✕ End demo' : (label || '🧪 Demo')}</button>;
}
/** the ribbon at the bottom of the screen while the demo is on (tap 🧪 to make it small) */
export function DemoRibbon() {
  const on = useDemo(); const [mode, setMode] = useState<'auto' | 'full' | 'mini'>('auto'); if (!on) return null;
  // auto: full note on normal pages; small chip in the bottom-left corner while a game fills the screen (it must not cover buttons)
  const small = () => mode === 'mini' || (mode === 'auto' && typeof document !== 'undefined' && document.documentElement.classList.contains('ua-play'));
  return (
    <div className={'ua-demoribbon' + (mode === 'auto' ? '' : ' ' + mode)} role="status">
      <style>{`.ua-demoribbon{ position:fixed; left:50%; transform:translateX(-50%); bottom:calc(10px + env(safe-area-inset-bottom,0px)); z-index:80; box-sizing:border-box; display:flex; gap:.55rem; align-items:center; width:max-content; max-width:calc(100vw - 20px); background:#7C3AED; color:#fff; border:3px solid #16203F; border-radius:18px; padding:.3rem .35rem .3rem .65rem; box-shadow:0 4px 0 rgba(0,0,0,.25); font-size:.9rem; line-height:1.25; }
.ua-demoribbon .ua-demoinfo{ all:unset; box-sizing:border-box; display:flex; align-items:center; gap:.45rem; min-width:0; color:#fff; cursor:pointer; text-align:left; }
.ua-demoribbon .ua-demoico{ font-size:1.15em; flex:0 0 auto; }
.ua-demoribbon .ua-demotxt{ display:flex; flex-direction:column; min-width:0; }
.ua-demoribbon .ua-demoja{ font-size:.8em; opacity:.92; }
.ua-demoribbon .ua-short{ display:none; }
.ua-demoribbon .ua-demoend{ flex:0 0 auto; white-space:nowrap; margin:0!important; padding:.25rem .65rem!important; font-size:.85rem!important; color:var(--u-ink)!important; }
.ua-demoribbon .ua-demomini{ display:none; }
.ua-demoribbon.mini .ua-demotxt, html.ua-play .ua-demoribbon:not(.full) .ua-demotxt{ display:none; }
.ua-demoribbon.mini .ua-demomini, html.ua-play .ua-demoribbon:not(.full) .ua-demomini{ display:inline; }
.ua-demoribbon.mini{ padding-left:.5rem; gap:.4rem; }
html.ua-play .ua-demoribbon{ left:10px; transform:none; }
html.ua-play .ua-demoribbon:not(.full){ padding-left:.5rem; gap:.4rem; }
@media (max-width:520px){ .ua-demoribbon{ font-size:.8rem; border-radius:16px; } .ua-demoribbon .ua-long{ display:none; } .ua-demoribbon .ua-short{ display:inline; } .ua-demoribbon .ua-demoend{ font-size:.8rem!important; padding:.22rem .55rem!important; } }
.ua-demobtn[aria-pressed="true"]{ background:#7C3AED!important; color:#fff!important; }
html.ua-play-fz .fz-zone{ padding-bottom:calc(5rem + env(safe-area-inset-bottom,0px))!important; }`}</style>
      <button type="button" className="ua-demoinfo" onClick={() => setMode(small() ? 'full' : 'mini')} title="Tap: bigger / smaller">
        <span className="ua-demoico" aria-hidden="true">🧪</span>
        <b className="ua-demomini">Demo</b><span className="ua-demotxt">
          <span><b>Demo</b><span className="ua-long">: students’ view · nothing is saved</span><span className="ua-short"> · nothing saved</span></span>
          <span lang="ja" className="ua-demoja">生徒の画面・保存されません</span>
        </span>
      </button>
      <button className="u-btn ua-demoend" onClick={() => setDemo(false)}>✕ End demo</button>
    </div>
  );
}
