// @ts-nocheck -- checked by Learning Hub tests; small UI helper, skip strict type rules for this file
/* ▴/▾ fold arrows for teacher-panel cards + global Minimize-all toggle (minimized by default, saved in localStorage).
   - <FoldH2 id="master">🔐 Master switch</FoldH2> folds/opens teacher-page cards.
   - <MinimizeAllToggle /> collapses Home cards to title + button, and collapses unit word grids (.u-preview) to
     category tabs only until a category tab is tapped. Choice is persisted under store key "ui.minimizeAll". */
import { useEffect, useRef, useState } from 'react';
import { store } from './core';

const EV = 'ua-fold-all';
const MIN_KEY = 'ui.minimizeAll';
let minNow: boolean = store.get<boolean>(MIN_KEY, true);
const minSubs = new Set<() => void>();

function syncDocClass() {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('ua-minimized', minNow);
  }
}
syncDocClass();

export function getMinimizeAll(): boolean {
  minNow = store.get<boolean>(MIN_KEY, true);
  return minNow;
}

export function setMinimizeAll(v: boolean): void {
  minNow = !!v;
  store.set(MIN_KEY, minNow);
  syncDocClass();
  minSubs.forEach(fn => { try { fn(); } catch { /* ignore */ } });
}

export function useMinimizeAll(): boolean {
  const [val, setVal] = useState<boolean>(() => getMinimizeAll());
  useEffect(() => {
    syncDocClass();
    const fn = () => setVal(getMinimizeAll());
    minSubs.add(fn);
    return () => { minSubs.delete(fn); };
  }, []);
  return val;
}

/** Single persistent Minimize-all toggle (minimized by default). */
export function MinimizeAllToggle() {
  const min = useMinimizeAll();
  return (
    <>
      <style>{MIN_CSS}</style>
      <button
        type="button"
        className={'u-btn ua-minbtn' + (min ? ' is-min' : '')}
        data-testid="minimize-all-toggle"
        aria-pressed={min}
        onClick={() => setMinimizeAll(!min)}
        title={min ? 'Cards and word grids are minimized — tap to expand all' : 'Collapse Home cards and unit word grids'}
      >
        <span aria-hidden="true">{min ? '▾' : '▴'}</span>{' '}
        <span>{min ? 'Expand all' : 'Minimize all'}</span>{' '}
        <span lang="ja" className="u-small">{min ? 'ぜんぶ開く' : 'コンパクト'}</span>
      </button>
    </>
  );
}

export function FoldH2({ id, children, className }: { id: string; children: any; className?: string }) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const [open, setOpen] = useState<boolean>(() => store.get('fold.' + id, true));
  const set = (v: boolean) => { setOpen(v); store.set('fold.' + id, v); };
  useEffect(() => { const sec = ref.current?.parentElement; if (!sec) return; if (open) sec.removeAttribute('data-ua-folded'); else sec.setAttribute('data-ua-folded', '1'); }, [open]);
  useEffect(() => { const f = (e: any) => set(!!e.detail); window.addEventListener(EV, f); return () => window.removeEventListener(EV, f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <h2 ref={ref} className={'ua-foldh' + (className ? ' ' + className : '')}>
      <style>{FOLD_CSS}</style>
      <button type="button" className="ua-foldbtn" aria-expanded={open} onClick={() => set(!open)} title={open ? 'Fold (make small)' : 'Open'}>
        <span className="ua-foldt">{children}</span>
        <span className="ua-foldarr" aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
    </h2>
  );
}

/** two buttons: fold every card / open every card */
export function FoldAll() {
  const all = (v: boolean) => { try { window.dispatchEvent(new CustomEvent(EV, { detail: v })); } catch { /* ignore */ } };
  return (
    <div className="u-row left ua-foldall">
      <button className="u-btn" onClick={() => all(false)}>▴ Fold all cards</button>
      <button className="u-btn" onClick={() => all(true)}>▾ Open all cards</button>
    </div>
  );
}

const MIN_CSS = `
.ua-minbtn{ font-size:.9rem!important; padding:.34rem .82rem!important; display:inline-flex; align-items:center; gap:.32rem; background:var(--u-card)!important; color:var(--u-ink)!important; border:2.5px solid var(--u-line)!important; }
.ua-minbtn.is-min{ background:var(--u-soft)!important; color:var(--u-ink)!important; }
/* Home minimized: collapse Home feature cards to title + button, hide decorative strip */
.ua-home-min .fz-card{ padding:.58rem .95rem!important; gap:.65rem!important; align-items:center!important; }
.ua-home-min .fz-card > div > p,
.ua-home-min .fz-card > div > span.u-small{ display:none!important; }
.ua-home-min .bk-card > p.u-small{ display:none!important; }
.ua-home-min .bk-card{ padding:.55rem .9rem!important; }
.ua-home-min .tsu-hello:not(.tsu-stage){ padding:.55rem .9rem!important; display:flex!important; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.5rem; }
/* only the speech bubble hides; "Who is Tsunagi?" is opened on purpose, so its story stays visible (and fills the row) */
.ua-home-min .tsu-hello .tsu-bubble{ display:none!important; }
.ua-home-min .tsu-hello .tsu-story{ flex-basis:100%; }
.ua-home-min .ua-pstrip{ display:none!important; }
.ua-home-min .u-daily{ padding:.6rem .95rem!important; display:flex!important; flex-wrap:wrap; align-items:center; justify-content:flex-start; gap:.55rem; }
.ua-home-min .u-daily .u-flame{ font-size:1.6rem!important; line-height:1; }
.ua-home-min .u-daily .u-row{ flex-basis:100%; margin-top:.1rem; }
.ua-home-min .u-daily p{ display:none!important; }
.ua-home-min .u-daily h2{ margin:0!important; font-size:1.15rem!important; }
.ua-home-min .u-wod{ padding:.55rem .95rem!important; flex-direction:row!important; align-items:center!important; justify-content:space-between!important; gap:.6rem!important; min-height:0!important; }
.ua-home-min .u-wod .ua-wod-art{ font-size:1.8rem!important; }
.ua-home-min .u-lead{ display:none!important; }
`;

const FOLD_CSS = `
[data-ua-folded] > :not(.ua-foldh):not(style){ display:none!important; }
[data-ua-folded]{ padding-bottom:.5rem!important; }
h2.ua-foldh{ margin-bottom:.3rem; }
[data-ua-folded] > h2.ua-foldh{ margin-bottom:0!important; }
.ua-foldbtn{ all:unset; box-sizing:border-box; display:flex; width:100%; align-items:center; justify-content:space-between; gap:.6rem; cursor:pointer; font:inherit; color:inherit; text-align:left; }
.ua-foldbtn:focus-visible{ outline:3px solid #3B82F6; outline-offset:3px; border-radius:8px; }
.ua-foldt{ min-width:0; }
.ua-foldarr{ flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:2.1rem; height:2.1rem; border:3px solid var(--u-line, #16203F); border-radius:50%; background:var(--u-card, #fff); color:var(--u-ink, #16203F); font-size:1rem; line-height:1; box-shadow:0 3px 0 var(--u-shade, rgba(0,0,0,.2)); }
.ua-foldbtn:hover .ua-foldarr{ background:#FFF6CF; }
.ua-foldall{ margin:.4rem 0 .6rem; } .ua-foldall .u-btn{ font-size:.9rem; padding:.3rem .8rem; color:var(--u-ink); }
`;
