/* 🃏 Swipe cards (Nov 2026): Tinder-style flash cards.
   Drag the card sideways: it tilts and follows the finger, a stamp fades in (→ ✓ Got it, ← ↺ Again) and the next
   card rises from underneath. Let go past about a quarter of the card (or flick it) and it flies away; let go
   early and it springs back. A tap (no slide) still works as a normal tap, and up/down still scrolls the page.
   Lightweight for classroom tablets: no re-render while dragging (the card is moved directly), no new packages.
   Reduced motion: no tilt or fly, just a quick fade. */
import React, { useLayoutEffect, useRef } from 'react';
import { sfx } from '../lib/sfx';
import './swipecard.css';

type Props = {
  /** changes whenever a different card is showing (plays the "rise from the stack" entrance) */
  cardKey: string;
  disabled?: boolean;
  onSwipe: (dir: 1 | -1) => void;
  onTap: () => void;
  /** the card underneath, drawn exactly like the next card's front (so taking over from it does not jump) */
  under?: React.ReactNode;
  children: React.ReactNode;
};

const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* not supported (iPad) */ } };

export function SwipeCard({ cardKey, disabled, onSwipe, onTap, under, children }: Props) {
  const card = useRef<HTMLButtonElement>(null); const stack = useRef<HTMLDivElement>(null);
  const g = useRef({ on: false, drag: false, x: 0, y: 0, dx: 0, past: false, moved: false, flying: false, hist: [] as [number, number][] });

  const setSw = (v: number) => { const s = stack.current; if (!s) return; s.style.setProperty('--sw', String(v)); s.style.setProperty('--swa', String(Math.abs(v))); };
  const spring = () => {
    const el = card.current; if (!el) return;
    el.style.transition = reduced() ? 'transform 120ms ease' : 'transform 440ms cubic-bezier(.34,1.56,.64,1)';
    el.style.transform = ''; el.classList.remove('u-sw-r', 'u-sw-l'); setSw(0);
  };

  /* a new card.
     After a swipe the card underneath has already risen to full size, so it simply BECOMES the top card: no second
     entrance (a half-see-through card would show the card after it, which has just slid in underneath).
     Underneath, the next card snaps back to its resting place while hidden, and the old stamp and coloured edge
     clear at once (no fading on the new card). After Back / Next / keys, the card rises from the stack as before. */
  useLayoutEffect(() => {
    const el = card.current; const st = stack.current; if (!el || !st) return;
    const swiped = g.current.flying; g.current.flying = false;
    st.classList.add('u-sw-snap');                       /* everything below changes instantly */
    el.classList.remove('u-sw-r', 'u-sw-l'); setSw(0);
    el.style.transition = 'none'; el.style.opacity = '';
    el.style.transform = swiped || reduced() ? '' : 'translateY(10px) scale(.94)';
    if (!swiped && !reduced()) el.style.opacity = '.6';
    void el.offsetWidth;                                  /* apply the instant state before transitions come back */
    const r = requestAnimationFrame(() => requestAnimationFrame(() => {
      st.classList.remove('u-sw-snap');
      if (swiped || reduced()) { el.style.transition = ''; return; }
      el.style.transition = 'transform 420ms cubic-bezier(.34,1.4,.64,1), opacity 220ms ease'; el.style.transform = ''; el.style.opacity = '';
    }));
    return () => cancelAnimationFrame(r);
  }, [cardKey]);

  const down = (e: React.PointerEvent) => {
    if (disabled || g.current.flying || e.button > 0) return;
    const el = card.current; if (!el) return;
    g.current = { ...g.current, on: true, drag: false, x: e.clientX, y: e.clientY, dx: 0, past: false, moved: false, hist: [[e.clientX, e.timeStamp]] };
    el.style.transition = 'transform 90ms ease'; el.style.transform = 'scale(.985)'; /* ✋ a small press the moment the finger lands */
  };
  const move = (e: React.PointerEvent) => {
    const s = g.current; const el = card.current; if (!s.on || !el) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.drag) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { s.on = false; spring(); return; } /* scrolling the page */
      if (Math.abs(dx) < 8) return;
      s.drag = true; s.moved = true; try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      el.style.transition = 'none';
    }
    s.dx = dx; s.hist.push([e.clientX, e.timeStamp]); if (s.hist.length > 5) s.hist.shift();
    const w = el.offsetWidth || 320; const k = Math.max(-1, Math.min(1, dx / (w * 0.28)));
    el.style.transform = reduced() ? `translateX(${dx * 0.35}px)` : `translateX(${dx}px) translateY(${Math.abs(dx) * 0.04}px) rotate(${dx * 0.045}deg)`;
    setSw(k);
    const past = Math.abs(k) >= 1;
    if (past !== s.past) { s.past = past; if (past) buzz(8); el.classList.toggle('u-sw-r', past && dx > 0); el.classList.toggle('u-sw-l', past && dx < 0); }
  };
  const up = (e: React.PointerEvent) => {
    const s = g.current; const el = card.current; if (!s.on || !el) return; s.on = false;
    if (!s.drag) { spring(); return; } /* a tap: the click that follows does the tap */
    const h = s.hist; const first = h[0]; const last = h[h.length - 1];
    const v = first && last && last[1] > first[1] ? (last[0] - first[0]) / (last[1] - first[1]) : 0; /* px per ms */
    const w = el.offsetWidth || 320;
    const dir: 1 | -1 = s.dx > 0 ? 1 : -1;
    if (Math.abs(s.dx) > w * 0.28 || (Math.abs(v) > 0.55 && Math.abs(s.dx) > 40 && Math.sign(v) === dir)) {
      s.flying = true; buzz(14);
      sfx.sci(dir > 0 ? 'select' : 'close');
      if (reduced()) { el.style.transition = 'opacity 140ms ease'; el.style.opacity = '0'; }
      else {
        el.style.transition = 'transform 280ms cubic-bezier(.2,.7,.3,1), opacity 280ms ease';
        el.style.transform = `translateX(${dir * w * 1.5}px) translateY(${w * 0.08}px) rotate(${dir * 24}deg)`; el.style.opacity = '0';
      }
      setSw(dir); /* the card underneath finishes rising */
      window.setTimeout(() => onSwipe(dir), reduced() ? 140 : 250);
    } else spring();
    void e;
  };
  const cancel = () => { const s = g.current; if (!s.on) return; s.on = false; spring(); };
  /* after a slide the browser still fires a click: that is not a tap */
  const click = () => { if (g.current.moved) { g.current.moved = false; return; } if (!g.current.flying) onTap(); };

  return (
    <div className={'u-sw-stack' + (disabled ? ' u-sw-off' : '')} ref={stack}>
      {under != null && <div className="u-fc u-sw-under" aria-hidden="true"><React.Fragment key={'u' + cardKey}>{under}</React.Fragment></div>}
      <button ref={card} className="u-fc u-sw-card" aria-live="polite"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onClick={click}>
        <span className="u-sw-stamp u-sw-yes" aria-hidden="true">✓ Got it</span>
        <span className="u-sw-stamp u-sw-no" aria-hidden="true">↺ Again</span>
        <React.Fragment key={cardKey}>{children}</React.Fragment>
      </button>
    </div>
  );
}
