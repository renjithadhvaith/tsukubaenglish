/* ✨ A modern touch for Home (Nov 2026, after afternow.co): Home only, nothing else changes.
   - a floating glass top bar that slims down once you scroll (html.ua-home / html.ua-scrolled)
   - a big, tight "Pick your grade" headline with more air around it (CSS only)
   - a slow, endless strip of unit pictures in the teacher's picture style (<PicStrip />)
   - a calm scroll reveal: sections below the first screen ease in once; what is already on screen never moves
   - 🧈 26 Nov 2026: Lenis smooth scrolling on Home (mouse wheel / trackpad only; touch keeps the phone's own scroll;
     off with reduced motion). Lenis is MIT (lenis.dev). Other pages keep normal scrolling.
   - the top bar no longer changes height when you scroll: the slimmer padding made the page shorter, the browser
     moved the scroll back above 12 px, the bar grew again… and it shook. Now only its shadow and glass change,
     with a gap between "on" (past 40 px) and "off" (back above 8 px).
   Respects reduced motion (no strip motion, no reveal). Light: one scroll listener, one IntersectionObserver. */
import { useEffect, useMemo } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { DATA } from '../lib/core';
import { UnitArt, unitShown } from '../components/unitart';
import { usePicMode, type PicMode } from '../lib/picmode';
import './homemodern.css';

/** Home switches the modern look on while it is showing (and off again when you leave Home) */
export function useHomeModern(): void {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('ua-home');
    let raf = 0;
    const onScroll = () => { if (raf) return; raf = requestAnimationFrame(() => {
      raf = 0; const y = window.scrollY, on = root.classList.contains('ua-scrolled');
      if (!on && y > 40) root.classList.add('ua-scrolled'); else if (on && y < 8) root.classList.remove('ua-scrolled');
    }); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

    /* 🌤️ calm reveal: only sections that start below the first screen, each once */
    let io: IntersectionObserver | null = null; const hidden: Element[] = [];
    const still = (() => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return true; } })();

    /* 🧈 Lenis: smooth wheel scrolling on Home */
    let lenis: Lenis | null = null, lraf = 0;
    if (!still) {
      try {
        lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, allowNestedScroll: true,
          prevent: (node: HTMLElement) => !!node.closest?.('[role="dialog"], [aria-modal="true"], [data-lenis-prevent]') });
        const tick = (time: number) => { lenis?.raf(time); lraf = requestAnimationFrame(tick); };
        lraf = requestAnimationFrame(tick);
        (window as any).__uaLenis = lenis;
      } catch { lenis = null; }
    }
    const t = window.setTimeout(() => {
      if (still || typeof IntersectionObserver === 'undefined') return;
      const home = document.querySelector('.u-main > div'); if (!home) return;
      io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ua-rv-in'); io?.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      Array.from(home.children).forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return; /* already on screen: leave it alone */
        el.classList.add('ua-rv'); hidden.push(el); io?.observe(el);
      });
    }, 250);
    return () => {
      window.clearTimeout(t); window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf);
      if (lraf) cancelAnimationFrame(lraf);
      try { lenis?.destroy(); } catch { /* ignore */ }
      if ((window as any).__uaLenis === lenis) (window as any).__uaLenis = null;
      try { io?.disconnect(); } catch { /* ignore */ }
      hidden.forEach(el => el.classList.remove('ua-rv', 'ua-rv-in'));
      root.classList.remove('ua-home', 'ua-scrolled');
    };
  }, []);
}

/** 🎞️ an endless, slow strip of unit pictures (like a logo wall). Decoration only: the grade cards below are the way in. */
/** the strip's units for a picture style: grades in turn, each picture once, never a "missing picture" stand-in */
export function stripTiles(mode: PicMode, max = 18): { G: any; u: any; key: string }[] {
  const per = DATA.map((G: any) => G.units.filter((u: any) => !u.review && u.n !== 'Talk').map((u: any) => ({ G, u })));
  const out: { G: any; u: any; key: string }[] = []; const seen = new Set<string>();
  for (let k = 0; out.length < max && per.some((l: any[]) => k < l.length); k++) per.forEach((l: any[]) => {
    const t = l[k]; if (!t || out.length >= max) return;
    const { s, p } = unitShown(t.G.id, t.u, mode);
    if (s.k === 'ph') return;
    /* two units can share a picture (the same icon, or the same first word): compare what is actually drawn */
    const key = s.k === 'plain' ? 'e:' + p : s.k === 'bg' ? s.urls.join('|') : s.url;
    if (seen.has(key)) return; seen.add(key); out.push({ ...t, key });
  });
  return out;
}

export function PicStrip() {
  const mode = usePicMode();
  const tiles = useMemo(() => stripTiles(mode), [mode]);
  if (!tiles.length) return null;
  const row = (half: number) => tiles.map(({ G, u }) => <span key={half + G.id + u.id} className="ua-pstrip-tile"><UnitArt gid={G.id} u={u} /></span>);
  return (
    <div className="ua-pstrip" aria-hidden="true" data-vocab="strip">
      <div className="ua-pstrip-track">{row(0)}{row(1)}</div>
    </div>
  );
}
