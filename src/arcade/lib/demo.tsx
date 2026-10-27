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
/** the ribbon at the bottom of the screen while the demo is on */
export function DemoRibbon() {
  const on = useDemo(); if (!on) return null;
  return (
    <div className="ua-demoribbon" role="status">
      <style>{`.ua-demoribbon{ position:fixed; left:50%; transform:translateX(-50%); bottom:calc(10px + env(safe-area-inset-bottom,0px)); z-index:80; display:flex; gap:.5rem; align-items:center; background:#7C3AED; color:#fff; border:3px solid #16203F; border-radius:99px; padding:.25rem .4rem .25rem .9rem; box-shadow:0 4px 0 rgba(0,0,0,.25); font-size:.9rem; max-width:94vw; }
.ua-demoribbon .u-btn{ padding:.2rem .7rem; font-size:.85rem; color:var(--u-ink); }
.ua-demobtn[aria-pressed="true"]{ background:#7C3AED!important; color:#fff!important; }`}</style>
      <span>🧪 <b>Demo</b>: students’ view · nothing is saved <span lang="ja">（保存されません）</span></span>
      <button className="u-btn" onClick={() => setDemo(false)}>✕ End demo</button>
    </div>
  );
}
