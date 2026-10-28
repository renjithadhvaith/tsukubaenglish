// @ts-nocheck -- checked by Learning Hub tests; small UI helper, skip strict type rules for this file
/* ▴/▾ fold arrows for teacher-panel cards. Use <FoldH2 id="master">🔐 Master switch</FoldH2> instead of the card's <h2>:
   the heading becomes a button; folded = only the heading shows (the rest of the card is hidden with CSS, nothing is unmounted,
   so half-typed codes stay). Remembered per card on this device (store "fold.<id>"). <FoldAll /> folds or opens every card. */
import { useEffect, useRef, useState } from 'react';
import { store } from './core';

const EV = 'ua-fold-all';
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
