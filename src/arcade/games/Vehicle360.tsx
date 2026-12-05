/* 🔄 Vehicle 360 (Dec 5 2026): turn a Truck Garage vehicle all the way round.
   Strips from scripts/colab/Vehicle_360_Studio.ipynb (TripoSR on a Colab GPU): public/tsunagi/vehicles/360/<id>.webp,
   FRAMES views side by side. It spins slowly by itself; drag (or swipe) left and right to turn it, tap to stop/start. */
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { VehicleId } from './vehicleAudio';

export const SPIN_FRAMES = 24;
export const spinSrc = (id: VehicleId) => `/tsunagi/vehicles/360/${id}.webp`;

/** is there a 360 strip for this vehicle? (null while checking) */
export function useHasSpin(id: VehicleId): boolean | null {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    let on = true;
    setOk(null);
    const im = new Image();
    im.onload = () => { if (on) setOk(im.naturalWidth > 0); };
    im.onerror = () => { if (on) setOk(false); };
    im.src = spinSrc(id);
    return () => { on = false; };
  }, [id]);
  return ok;
}

export function Vehicle360({ id, name }: { id: VehicleId; name: string }) {
  const [frame, setFrame] = useState(0);
  const [auto, setAuto] = useState(true);
  const [ratio, setRatio] = useState(1.3);
  const drag = useRef<{ x: number; f: number; moved: boolean } | null>(null);

  useEffect(() => {
    const im = new Image();
    im.onload = () => { if (im.naturalHeight) setRatio(im.naturalWidth / SPIN_FRAMES / im.naturalHeight); };
    im.src = spinSrc(id);
    setFrame(0);
    setAuto(true);
  }, [id]);

  useEffect(() => {
    if (!auto) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setFrame((f) => (f + 1) % SPIN_FRAMES), 140);
    return () => window.clearInterval(t);
  }, [auto]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, f: frame, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) { d.moved = true; setAuto(false); }
    const f = Math.round(d.f - dx / 14);
    setFrame(((f % SPIN_FRAMES) + SPIN_FRAMES) % SPIN_FRAMES);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) setAuto((a) => !a);
  };

  return (
    <div
      className="v360"
      role="img"
      aria-label={`${name}, turning all the way round. Drag to turn it.`}
      data-testid="v360"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => { drag.current = null; }}
    >
      <div
        className="v360-pic"
        style={{
          aspectRatio: String(ratio),
          backgroundImage: `url("${spinSrc(id)}")`,
          backgroundSize: `${SPIN_FRAMES * 100}% 100%`,
          backgroundPosition: `${(frame / (SPIN_FRAMES - 1)) * 100}% 0`,
        }}
      />
      <span className="v360-hint" aria-hidden="true">👆 ◀ drag ▶ · {auto ? '⏸ tap' : '▶ tap'}</span>
    </div>
  );
}
