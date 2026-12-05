/* 🚗💨 Car Track Trail (Dec 5 2026) — in 🚛 Truck Garage and 🧩 Truck Play.
   Move the mouse (or drag a finger) and a little cartoon car drives after it, leaving tyre tracks that fade away,
   with puffs of dust on sharp turns. Inspired by the cursor on littlewheels.app (our own drawing, no files).
   It is a see-through layer on top: it never catches taps, so every button works as before.
   Off when the device asks for less motion. */
import { useEffect, useRef } from 'react';

type Mark = { x: number; y: number; a: number; t: number };
type Puff = { x: number; y: number; t: number; r: number };

const LIFE = 1400; /* ms a tyre mark stays */
const STEP = 9; /* px between tyre marks */

function drawCar(g: CanvasRenderingContext2D, x: number, y: number, a: number, bob: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.translate(0, bob);
  g.scale(1.3, 1.3); /* a bit bigger, easy for little eyes to follow */
  /* shadow */
  g.fillStyle = 'rgba(15,23,42,0.18)';
  g.beginPath();
  g.ellipse(2, 3, 20, 13, 0, 0, Math.PI * 2);
  g.fill();
  /* wheels */
  g.fillStyle = '#1E293B';
  for (const [wx, wy] of [[-11, -12], [11, -12], [-11, 12], [11, 12]] as const) {
    g.beginPath();
    g.roundRect(wx - 5, wy - 3, 10, 6, 2);
    g.fill();
  }
  /* body (the car points to the right = the way it is driving) */
  g.fillStyle = '#EF4444';
  g.strokeStyle = '#7F1D1D';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(-18, -11, 36, 22, 9);
  g.fill();
  g.stroke();
  /* roof + windscreen */
  g.fillStyle = '#FCA5A5';
  g.beginPath();
  g.roundRect(-9, -8, 15, 16, 5);
  g.fill();
  g.fillStyle = '#BAE6FD';
  g.beginPath();
  g.roundRect(5, -7, 5, 14, 2);
  g.fill();
  /* headlights + a happy face on the bonnet */
  g.fillStyle = '#FDE047';
  g.beginPath();
  g.arc(17, -6, 2.4, 0, Math.PI * 2);
  g.arc(17, 6, 2.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function CarTrackTrail() {
  const cv = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = cv.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const g = canvas.getContext('2d');
    if (!g || typeof g.roundRect !== 'function') return;

    const marks: Mark[] = [];
    const puffs: Puff[] = [];
    let car: { x: number; y: number; a: number } | null = null;
    let target: { x: number; y: number } | null = null;
    let last: { x: number; y: number } | null = null;
    let lastMove = 0;
    let raf = 0;
    let w = 0;
    let h = 0;

    const fit = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(host);

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
      lastMove = performance.now();
      if (!car) car = { x: target.x - 30, y: target.y, a: 0 };
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      target = null;
    };

    const tick = (now: number) => {
      raf = 0;
      g.clearRect(0, 0, w, h);
      /* drive the car toward the pointer (it trails a little behind, like a toy being pulled) */
      if (car && target) {
        const dx = target.x - car.x;
        const dy = target.y - car.y;
        const d = Math.hypot(dx, dy);
        if (d > 2) {
          const na = Math.atan2(dy, dx);
          let da = na - car.a;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          car.a += da * 0.25;
          car.x += dx * 0.2;
          car.y += dy * 0.2;
          if (Math.abs(da) > 1.1 && d > 20 && puffs.length < 30) puffs.push({ x: car.x, y: car.y, t: now, r: 5 + Math.random() * 5 });
        }
        if (!last || Math.hypot(car.x - last.x, car.y - last.y) > STEP) {
          marks.push({ x: car.x, y: car.y, a: car.a, t: now });
          last = { x: car.x, y: car.y };
          if (marks.length > 220) marks.shift();
        }
      }
      /* tyre tracks: two lines of little tread blocks, fading */
      while (marks.length && now - (marks[0]?.t ?? now) > LIFE) marks.shift();
      for (const m of marks) {
        const k = 1 - (now - m.t) / LIFE;
        g.save();
        g.translate(m.x, m.y);
        g.rotate(m.a);
        g.fillStyle = `rgba(51,65,85,${0.32 * k})`;
        g.fillRect(-18, -18, 6, 5);
        g.fillRect(-18, 13, 6, 5);
        g.restore();
      }
      /* dust puffs */
      while (puffs.length && now - (puffs[0]?.t ?? now) > 600) puffs.shift();
      for (const p of puffs) {
        const k = (now - p.t) / 600;
        g.fillStyle = `rgba(203,213,225,${0.6 * (1 - k)})`;
        g.beginPath();
        g.arc(p.x, p.y - k * 10, p.r * (1 + k), 0, Math.PI * 2);
        g.fill();
      }
      const idle = now - lastMove > 1800;
      if (car && !idle) drawCar(g, car.x, car.y, car.a, Math.sin(now / 60) * 0.8);
      if (!idle || marks.length || puffs.length) raf = requestAnimationFrame(tick);
      else car = null;
    };

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={cv} className="ctt-layer" aria-hidden="true" data-testid="car-track-trail" />;
}
