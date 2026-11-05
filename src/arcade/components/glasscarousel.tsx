/* 🎠 Glass Carousel (v36, 2026-11): a "liquid glass" carousel for picking a grade or a unit.
   Idea from rit3zh/expo-glass-carousel (MIT, React Native + Skia shaders): cards slide under a glass lens and
   bend at its rim, side cards turn away, tap a side card = snap to it, tap the center card = it flips open.
   This is our own web version (no code copied): CSS 3D transforms driven by a small spring in requestAnimationFrame
   (no React re-render per frame), and on Chromium an SVG displacement lens (backdrop-filter: url(#…)) with a
   red/green/blue split at the rim. Other browsers and low-end tablets get the same carousel with a frosted rim.
   Controls: drag / flick, mouse wheel or trackpad, ◀ ▶, arrow keys (also a TV remote), Enter = open, Esc = close.
   View switch 🎠 Carousel / 🔲 Grid is stored in store 'pickView' (default carousel).
   v50 LIGHT LOOK (iPad jitter fix): iPad/iPhone Safari and slow tablets get class gc-lite: no mix-blend-mode sheen, no backdrop-filter on the moving cards
   or the lens, no live blur on the colour blobs (those were repainted on every frame while a card moved), and the per-frame --gc-d/--gc-veil writes are
   skipped. ?lite=1 / ?lite=0 in the address forces it (testing). */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { store } from '../lib/core';
import './glasscarousel.css';

export type GcItem = {
  key: string;
  label: string;          // read by screen readers + the big caption
  sub?: string;           // small caption under the label
  color: string;          // CSS colour (var(--u-g5) …)
  front: ReactNode;       // card face
  back?: ReactNode;       // shown when the center card flips open
  glow?: string;          // big emoji blurred behind the content (the "backdrop" of the original)
  go: () => void;         // open it (grade page / unit page)
  goLabel?: string;
};

export type PickView = 'carousel' | 'grid';
const VKEY = 'pickView';
export function getPickView(): PickView { return store.get<string>(VKEY, 'carousel') === 'grid' ? 'grid' : 'carousel'; }
export function usePickView(): [PickView, (v: PickView) => void] {
  const [v, setV] = useState<PickView>('carousel');
  useEffect(() => { setV(getPickView()); }, []);
  return [v, (n: PickView) => { store.set(VKEY, n); setV(n); }];
}
/** 🎠 / 🔲 switch, like the "Carousel / Present" switch in the original demo. */
export function ViewSwitch({ view, set }: { view: PickView; set: (v: PickView) => void }) {
  return (
    <div className="gc-switch" role="radiogroup" aria-label="How to show the cards">
      <span className="gc-switch-pill" data-v={view} aria-hidden="true" />
      <button type="button" role="radio" aria-checked={view === 'carousel'} className={view === 'carousel' ? 'on' : ''} onClick={() => set('carousel')}>🎠 Carousel</button>
      <button type="button" role="radio" aria-checked={view === 'grid'} className={view === 'grid' ? 'on' : ''} onClick={() => set('grid')}>🔲 Grid</button>
    </div>
  );
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/* SVG icons, not ◀ ▶ characters: 🧊 3D-everywhere would turn those into pictures */
const Chev = ({ dir }: { dir: 'l' | 'r' }) => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d={dir === 'l' ? 'M15 5 8 12l7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Play = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" /></svg>;
function reducedMotion(): boolean { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } }
function appleTouch(): boolean { try { const n: any = navigator; return /iPad|iPhone|iPod/.test(String(n.userAgent || '')) || (n.platform === 'MacIntel' && (n.maxTouchPoints || 0) > 1); } catch { return false; } }
/** v50: light look on Apple touch devices and slow tablets; ?lite=1 / ?lite=0 in the address wins */
function liteLook(): boolean { try { const q = new URLSearchParams(location.search).get('lite'); if (q === '1') return true; if (q === '0') return false; } catch { /* ignore */ } return appleTouch() || lowEnd(); }
function lowEnd(): boolean { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } }
/* backdrop-filter: url(#svg) only renders in Chromium (Chrome, Edge, Chromebooks); Safari/iPad and Firefox get the lite lens */
function isChromium(): boolean { try { const n: any = navigator; const ua = String(n.userAgent || ''); if (/iPhone|iPad|CriOS|FxiOS/.test(ua)) return false; return !!(n.userAgentData && n.userAgentData.brands && n.userAgentData.brands.some((b: any) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand))) || /Chrome\//.test(ua); } catch { return false; } }

/* ---------- the glass lens: one displacement map per lens size (cached) ---------- */
let lensSeq = 0;
function lensMap(w: number, h: number, r: number, bevel: number): string {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); if (!g) return '';
  const img = g.createImageData(w, h); const d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    /* signed distance to a rounded rectangle (negative = inside) and its outward normal */
    const qx = Math.abs(x + 0.5 - w / 2) - (w / 2 - r), qy = Math.abs(y + 0.5 - h / 2) - (h / 2 - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    const dist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
    let nx = 0, ny = 0;
    if (qx > 0 && qy > 0) { const l = Math.hypot(ox, oy) || 1; nx = ox / l; ny = oy / l; }
    else if (qx > qy) nx = 1; else ny = 1;
    nx *= Math.sign(x + 0.5 - w / 2) || 1; ny *= Math.sign(y + 0.5 - h / 2) || 1;
    const t = clamp(-dist / bevel, 0, 1);          // 0 at the rim, 1 deep inside
    const k = dist > 0 ? 0 : Math.pow(1 - t, 2.2);  // strong bend only near the rim (a thick glass slab)
    const i = (y * w + x) * 4;
    d[i] = 128 - nx * k * 127; d[i + 1] = 128 - ny * k * 127; d[i + 2] = 128; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

type Dims = { cw: number; ch: number; sp: number; stageH: number };
function measure(width: number): Dims {
  const tv = document.documentElement.classList.contains('ua-tv');
  const vh = window.innerHeight || 800;
  let ch = clamp(Math.round(vh * (tv ? 0.5 : 0.46)), 250, tv ? 470 : 400);
  let cw = Math.round(ch * 0.74);
  const maxW = width < 520 ? width * 0.66 : width * 0.36;
  if (cw > maxW) { cw = Math.round(maxW); ch = Math.round(cw / 0.74); }
  const sp = Math.round(cw * (width < 520 ? 0.78 : 0.86));
  return { cw, ch, sp, stageH: ch + 56 };
}

export function GlassCarousel({ items, id, start = 0, label }: { items: GcItem[]; id: string; start?: number; label: string }) {
  const n = items.length;
  const wrap = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const sim = useRef({ pos: 0, vel: 0, target: 0, raf: 0, last: 0, drag: null as null | { x: number; y: number; p0: number; t: number; moved: boolean; lastX: number; lastT: number; v: number; dirLock: '' | 'x' | 'y' } });
  const [dims, setDims] = useState<Dims>({ cw: 220, ch: 300, sp: 190, stageH: 356 });
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const [flat, setFlat] = useState(false); // after the flip: the open card is drawn flat (phones can't scroll inside a card turned in 3D)
  useEffect(() => { if (!open) { setFlat(false); return undefined; } const t = setTimeout(() => setFlat(true), 640); return () => clearTimeout(t); }, [open]);
  const [fancy, setFancy] = useState(false);  // SVG lens on/off (Chromium, not low-end)
  const [lite, setLite] = useState(false);     // v50 light look (iPad / slow tablets)
  const idxRef = useRef(0);                    // the card the caption shows (so a frame in the middle of a move does not call setState again)
  const [lens, setLens] = useState({ id: '', url: '', w: 0, h: 0 });
  const rm = useRef(false);

  /* start index: remembered per carousel, else the given one */
  useLayoutEffect(() => {
    rm.current = reducedMotion();
    const saved = items.findIndex(it => it.key === store.get<string>('gc.k.' + id, ''));  // remembered by card key (lists differ for students)
    const s0 = clamp(saved >= 0 ? saved : start, 0, Math.max(0, n - 1));
    const S = sim.current; S.pos = s0; S.target = s0; S.vel = 0; idxRef.current = s0; setIdx(s0);
    setFancy(isChromium() && !lowEnd() && !rm.current); setLite(liteLook());
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* size from the container width */
  useLayoutEffect(() => {
    const el = wrap.current; if (!el) return undefined;
    const upd = () => setDims(measure(el.clientWidth || 360));
    upd();
    let ro: ResizeObserver | null = null;
    try { ro = new ResizeObserver(upd); ro.observe(el); } catch { window.addEventListener('resize', upd); }
    return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', upd); };
  }, []);

  /* lens displacement map for this card size */
  useEffect(() => {
    if (!fancy) return;
    const w = dims.cw + 22, h = dims.ch + 22;
    const t = setTimeout(() => { try { setLens({ id: 'gcLens' + (++lensSeq), url: lensMap(w, h, 30, Math.min(34, w * 0.14)), w, h }); } catch { setFancy(false); } }, 30);
    return () => clearTimeout(t);
  }, [fancy, dims.cw, dims.ch]);

  /* paint every card from pos/vel (no React render) */
  const paint = () => {
    const S = sim.current; const { sp } = dims;
    const v = rm.current ? 0 : clamp(S.vel, -14, 14);
    for (let i = 0; i < n; i++) {
      const el = cards.current[i]; if (!el) continue;
      const d = i - S.pos; const ad = Math.abs(d);
      const me = el as HTMLElement & { __gc?: string };
      if (ad > (lite ? 2.6 : 3.6)) { if (me.__gc !== 'h') { el.style.visibility = 'hidden'; me.__gc = 'h'; } continue; }
      const x = Math.sign(d) * (ad < 1 ? ad * sp : sp + (ad - 1) * sp * 0.62);
      const ry = -clamp(d, -2.2, 2.2) * 32;
      const z = -Math.min(ad, 3) * 150;
      const sc = 1 - Math.min(ad, 2.5) * 0.06;
      const skew = clamp(-v * 1.6, -11, 11) * (1 - Math.min(ad, 1) * 0.4);   // liquid lean while moving
      const stretch = 1 + Math.min(Math.abs(v) * 0.012, 0.07);
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) skewX(${skew.toFixed(2)}deg) scale(${(sc * stretch).toFixed(4)},${(sc / Math.sqrt(stretch)).toFixed(4)})`;
      /* v50: write the rarely-changing style values only when they change (every write restyles the card); light look: fewer cards alive (fade out earlier) */
      const zi = String(100 - Math.round(ad * 10)); const op = lite ? (ad > 1.9 ? String(clamp(1 - (ad - 1.9) * 1.4, 0, 1)) : '1') : (ad > 2.4 ? String(clamp(1 - (ad - 2.4) * 0.85, 0, 1)) : '1'); const sig = zi + '|' + op;
      if (me.__gc !== sig) { el.style.visibility = ''; el.style.zIndex = zi; el.style.opacity = op; me.__gc = sig; }
      if (!lite) {   // light look: the sheen and the veil are fixed by CSS, nothing is repainted per frame
        el.style.setProperty('--gc-d', clamp(d, -2, 2).toFixed(3));
        el.style.setProperty('--gc-veil', Math.min(ad, 1.4).toFixed(3));
      }
    }
  };

  const settleIdx = () => {
    const S = sim.current; const i = clamp(Math.round(S.pos), 0, n - 1);
    if (i === idxRef.current) return;
    idxRef.current = i; const it = items[i]; if (it) store.set('gc.k.' + id, it.key);
    setOpen(false); setIdx(i);
  };

  const loop = (t: number) => {
    const S = sim.current;
    const dt = Math.min(0.034, S.last ? (t - S.last) / 1000 : 0.016); S.last = t;
    if (!S.drag) {
      const k = 190, c = 2 * Math.sqrt(k) * 0.78;   // a little under-damped = the "liquid" wobble at the end
      const a = k * (S.target - S.pos) - c * S.vel;
      S.vel += a * dt; S.pos += S.vel * dt;
      if (Math.abs(S.target - S.pos) < 0.0008 && Math.abs(S.vel) < 0.01) { S.pos = S.target; S.vel = 0; paint(); settleIdx(); S.raf = 0; S.last = 0; return; }
    }
    paint(); settleIdx();
    S.raf = requestAnimationFrame(loop);
  };
  const kick = () => { const S = sim.current; if (rm.current) { S.pos = S.target; S.vel = 0; paint(); settleIdx(); return; } if (!S.raf) { S.last = 0; S.raf = requestAnimationFrame(loop); } };
  const goTo = (i: number) => { const S = sim.current; S.target = clamp(Math.round(i), 0, n - 1); kick(); };

  useLayoutEffect(() => { paint(); }); // after every render (size change, open/close)
  useEffect(() => () => { const S = sim.current; if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }, []);

  /* pointer: drag / flick; a tap with no movement = select or open */
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('.gc-go,.gc-flat .gc-back-scroll')) return;
    const S = sim.current;
    S.drag = { x: e.clientX, y: e.clientY, p0: S.pos, t: performance.now(), moved: false, lastX: e.clientX, lastT: performance.now(), v: 0, dirLock: '' };
  };
  const onMove = (e: React.PointerEvent) => {
    const S = sim.current; const D = S.drag; if (!D) return;
    const dx = e.clientX - D.x, dy = e.clientY - D.y;
    if (!D.dirLock) { if (Math.abs(dx) > 7 || Math.abs(dy) > 7) D.dirLock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; else return; }
    if (D.dirLock === 'y') { S.drag = null; return; }  // let the page scroll
    if (!D.moved) { D.moved = true; try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ } setOpen(false); }
    let p = D.p0 - dx / dims.sp;
    if (p < 0) p = -Math.pow(-p, 0.7) * 0.5; else if (p > n - 1) p = n - 1 + Math.pow(p - (n - 1), 0.7) * 0.5; // rubber band
    const now = performance.now(); const dtm = Math.max(1, now - D.lastT);
    const inst = -((e.clientX - D.lastX) / dims.sp) / (dtm / 1000);
    D.v = D.v * 0.6 + inst * 0.4; D.lastX = e.clientX; D.lastT = now;
    S.vel = D.v; S.pos = p; paint(); settleIdx();
    if (!S.raf) { S.last = 0; S.raf = requestAnimationFrame(loop); }
  };
  const onUp = (e: React.PointerEvent) => {
    const S = sim.current; const D = S.drag; S.drag = null; if (!D) return;
    if (!D.moved) { tapAt(e); return; }
    const proj = S.pos + clamp(D.v, -18, 18) * 0.22;
    S.vel = clamp(D.v, -18, 18); S.target = clamp(Math.round(proj), 0, n - 1); kick();
  };
  const tapAt = (e: React.PointerEvent) => {
    const el = (e.target as HTMLElement).closest('[data-gci]') as HTMLElement | null; if (!el) return;
    const i = +(el.dataset['gci'] || 0); const S = sim.current;
    if (i === Math.round(S.target) && Math.abs(S.pos - i) < 0.2) setOpen(o => !o);
    else goTo(i);
  };

  /* wheel / trackpad */
  const wheelAcc = useRef({ v: 0, t: 0 });
  useEffect(() => {
    const el = wrap.current; if (!el) return undefined;
    const h = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      const W = wheelAcc.current; const now = performance.now(); if (now - W.t > 220) W.v = 0; W.t = now;
      W.v += dx; const S = sim.current;
      if (Math.abs(W.v) > 60) { S.target = clamp(Math.round(S.target) + Math.sign(W.v), 0, n - 1); W.v = 0; setOpen(false); kick(); }
    };
    el.addEventListener('wheel', h, { passive: false });
    return () => el.removeEventListener('wheel', h);
  }, [n, dims.sp]); // eslint-disable-line react-hooks/exhaustive-deps

  /* keys: arrows anywhere on the page (TV remote) unless typing or a dialog is open */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest('input,textarea,select,[contenteditable="true"]') || document.querySelector('.u-veil,.lq-over,[role="dialog"]'))) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const S = sim.current; const cur = Math.round(S.target);
      if (e.key === 'ArrowRight') { e.preventDefault(); setOpen(false); goTo(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setOpen(false); goTo(cur - 1); }
      else if (e.key === 'Home') { setOpen(false); goTo(0); }
      else if (e.key === 'End') { setOpen(false); goTo(n - 1); }
      else if (e.key === 'Escape') setOpen(false);
      else if ((e.key === 'Enter' || e.key === ' ') && wrap.current && wrap.current.contains(document.activeElement)) { e.preventDefault(); const it = items[cur]; if (it) { if (open) it.go(); else setOpen(true); } }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [n, open, items]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!n) return null;
  const cur = items[clamp(idx, 0, n - 1)] as GcItem;
  const lensOn = fancy && !!lens.url;
  return (
    <div className={'gc' + (open ? ' gc-isopen' : '') + (lensOn ? ' gc-fancy' : '') + (lite ? ' gc-lite' : '')} ref={wrap}
      style={{ ['--gc-cw' as any]: dims.cw + 'px', ['--gc-ch' as any]: dims.ch + 'px', ['--gc-stage' as any]: dims.stageH + 'px', ['--gc-c' as any]: cur.color }}
      role="region" aria-roledescription="carousel" aria-label={label}>
      {lensOn && (
        <svg className="gc-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <filter id={lens.id} x="0" y="0" width={lens.w} height={lens.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens.url} x="0" y="0" width={lens.w} height={lens.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="46" xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="40" xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" result="db" />
            <feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      )}
      <div className="gc-amb" aria-hidden="true"><i /><i /><i /></div>
      <div className="gc-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { const S = sim.current; S.drag = null; S.target = clamp(Math.round(S.pos), 0, n - 1); kick(); }}>
        <div className="gc-floor" aria-hidden="true" />
        {items.map((it, i) => (
          <div key={it.key} className={'gc-card' + (i === idx ? ' gc-cur' : '') + (i === idx && open ? ' gc-open' : '') + (i === idx && open && flat ? ' gc-flat' : '')} data-gci={i}
            ref={el => { cards.current[i] = el; }} style={{ ['--c' as any]: it.color }}
            role="button" tabIndex={i === idx ? 0 : -1} aria-label={it.label + (i === idx ? (open ? ', open. ' : '. Tap to open.') : '')} aria-current={i === idx ? 'true' : undefined}
            onKeyDown={e => { if (e.key === 'Enter' && i === idx && open) it.go(); }}>
            <div className="gc-flip">
              <div className="gc-face gc-front">
                {it.glow && <span className="gc-glow" aria-hidden="true">{it.glow}</span>}
                <div className="gc-content">{it.front}</div>
                <span className="gc-sheen" aria-hidden="true" />
                <span className="gc-veil" aria-hidden="true" />
                {i === idx && <button type="button" className="gc-go gc-go-mini" onClick={e => { e.stopPropagation(); it.go(); }} aria-label={'Open ' + it.label}><Play /></button>}
              </div>
              <div className="gc-face gc-back" aria-hidden={!(i === idx && open)}>
                <div className="gc-back-scroll">{it.back || it.front}</div>
                <button type="button" className="gc-go" tabIndex={i === idx && open ? 0 : -1} onClick={e => { e.stopPropagation(); it.go(); }}><Play /> {it.goLabel || 'Let’s go!'}</button>
                <span className="gc-sheen" aria-hidden="true" />
              </div>
            </div>
          </div>
        ))}
        <div className={'gc-lens' + (lensOn ? '' : ' gc-lens-lite')} aria-hidden="true" style={lensOn ? { backdropFilter: `url(#${lens.id})`, WebkitBackdropFilter: `url(#${lens.id})` } as any : undefined}>
          <i className="gc-rim" /><i className="gc-spec" />
        </div>
      </div>
      <div className="gc-nav">
        <button type="button" className="gc-arrow" onClick={() => { setOpen(false); goTo(Math.round(sim.current.target) - 1); }} disabled={idx <= 0} aria-label="Previous"><Chev dir="l" /></button>
        <div className="gc-cap" aria-live="polite">
          <b>{cur.label}</b>{cur.sub && <span>{cur.sub}</span>}
        </div>
        <button type="button" className="gc-arrow" onClick={() => { setOpen(false); goTo(Math.round(sim.current.target) + 1); }} disabled={idx >= n - 1} aria-label="Next"><Chev dir="r" /></button>
      </div>
      <div className="gc-dots" role="tablist" aria-label="Cards">
        {items.map((it, i) => <button key={it.key} type="button" role="tab" aria-selected={i === idx} aria-label={it.label} className={i === idx ? 'on' : ''} style={{ ['--c' as any]: it.color }} onClick={() => { setOpen(false); goTo(i); }} />)}
      </div>
      <p className="gc-hint u-small">{open ? 'Tap the card again to close it.' : 'Swipe, or use the arrows. Tap the middle card to open it, or the round play button to go.'} <span lang="ja">{open ? 'もう一度タップでとじる' : 'スワイプしてね。まん中のカードをタップ！'}</span></p>
    </div>
  );
}
