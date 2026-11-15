// @ts-nocheck -- DOM-driven presenter (refs + styles); checked by theatre.test.tsx and in Chromium
/* 🎭 Tsunagi, the presenter of the Chess Lesson Theatre.
   - her pose comes from the lesson event (tsunagiReactions.ts): pointing, warning, surprised, thinking, celebrating…;
   - her small motion (pop, bounce with damping ratio 0.8, a gentle shake for warnings, a tilt for thinking, a slow
     breath when idle) is computed from the LESSON CLOCK on every frame, so she pauses, replays and steps with the board;
   - she sits beside the board, never on it; with "reduce motion" she stays still;
   - the pictures are her approved cut-outs, recoloured for the 🌓 town skin like everywhere else in the app;
   - if the teacher hid Tsunagi on this device, the coach text still appears, without her. */
import { usePicsReady } from '../lib/picready';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { poseById, poseSrc } from '../data/tsunagiPoses';
import { useTsuColor, tintedSrc, tsuOff } from '../components/tsunagi';
import { spring } from './motionConfig';
import { REACTIONS, ALL_POSES } from './tsunagiReactions';
import type { MotionPlayer } from './motionEngine';
import type { Reaction } from './lessonScript';

function useTinted(src: string, color: string) {
  const [s, setS] = useState(src);
  useEffect(() => { let on = true; if (!color) { setS(src); return; } void tintedSrc(src, color).then(x => { if (on) setS(x); }); return () => { on = false; }; }, [src, color]);
  return s;
}
/** override: a reaction to the student's answer (set by the player at the paused clock time, so it is deterministic too) */
export function TsunagiPresenter({ player, override, size = 120 }: { player: MotionPlayer; override?: { r: Reaction; t0: number } | null; size?: number }) {
  const [cur, setCur] = useState<{ r: Reaction; t0: number }>({ r: 'idle', t0: 0 });
  const fig = useRef<HTMLDivElement | null>(null); const color = useTsuColor();
  const ovr = useRef(override); ovr.current = override;
  const [hidden, setHidden] = useState(false);
  useEffect(() => { setHidden(tsuOff()); const f = () => setHidden(tsuOff()); window.addEventListener('ua-tsu', f); return () => window.removeEventListener('ua-tsu', f); }, []);
  useEffect(() => { if (typeof Image === 'undefined') return; ALL_POSES.forEach(id => { const i = new Image(); i.src = poseSrc(id); }); }, []); /* no flicker on the first change */
  useLayoutEffect(() => player.onFrame(fr => {
    const want = ovr.current && ovr.current.t0 <= fr.t ? ovr.current : fr.reaction;
    setCur(c => (c.r === want.r && c.t0 === want.t0 ? c : want));
    const n = fig.current; if (!n) return;
    if (player.reduced) { n.style.transform = ''; return; }
    const info = REACTIONS[want.r] || REACTIONS.idle; const tau = Math.max(0, (fr.t - want.t0) / 1000);
    let y = 0, sc = 1, rot = 0, dx = 0;
    if (info.motion === 'pop') { sc = 0.9 + 0.1 * spring(tau, 0.8, 16); }
    else if (info.motion === 'bounce') { y = -14 * (1 - spring(tau, 0.8, 13)); sc = 0.94 + 0.06 * spring(tau, 0.8, 16); }
    else if (info.motion === 'shake') { dx = Math.sin(tau * 34) * 4 * Math.exp(-4 * tau); }
    else if (info.motion === 'tilt') { rot = -4 * spring(tau, 0.8, 9); }
    const breath = 1 + 0.012 * Math.sin(fr.t / 700);
    n.style.transform = `translate(${dx.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${(sc).toFixed(4)}, ${(sc * breath).toFixed(4)})`;
  }), [player]);
  useEffect(() => { /* an override set while paused must show at once */ if (override) setCur(override); }, [override]);
  const info = REACTIONS[cur.r] || REACTIONS.idle; const P = poseById(info.pose);
  const src = useTinted(poseSrc(info.pose), color);
  if (hidden || !P) return null;
  const h = Math.round(size * P.h / P.fig); const w = Math.round(h * P.w / P.h);
  const left = `calc(50% - ${Math.round(((P.x0 + P.x1) / 2) / P.w * w)}px)`; const bottom = -Math.round((P.h - 1 - P.foot) / P.h * h);
  return (
    <div className="lt-tsu" style={{ height: size, width: Math.round(size * 1.05) }} role="img" aria-label={info.label} title={info.label}>
      <span className="lt-tsu-shadow" aria-hidden="true" />
      <div className="lt-tsu-fig" ref={fig}><img src={src} alt="" draggable={false} width={w} height={h} style={{ left, bottom, width: w, height: h }} /></div>
    </div>
  );
}

/** Tsunagi standing still (home screen, tools): the same approved cut-outs, no clock needed */
export function TsunagiStill({ r = 'intro', size = 110, line }: { r?: Reaction; size?: number; line?: string }) {
  const color = useTsuColor(); const info = REACTIONS[r] || REACTIONS.idle; const P = poseById(info.pose); const src = useTinted(poseSrc(info.pose), color);
  const [hidden, setHidden] = useState(false); useEffect(() => { setHidden(tsuOff()); }, []);
  const ready = usePicsReady([src]); /* 🖼️ Tsunagi and her line arrive together (Nov 2026) */
  if (hidden || !P) return line ? <p className="lt-cap">{line}</p> : null;
  const h = Math.round(size * P.h / P.fig); const w = Math.round(h * P.w / P.h);
  return <div className="lt-still"><div className="lt-tsu" style={{ height: size, width: Math.round(size * 1.05), visibility: ready ? undefined : 'hidden' }} role="img" aria-label={info.label}><span className="lt-tsu-shadow" aria-hidden="true" /><div className="lt-tsu-fig"><img src={src} alt="" draggable={false} width={w} height={h} style={{ left: `calc(50% - ${Math.round(((P.x0 + P.x1) / 2) / P.w * w)}px)`, bottom: -Math.round((P.h - 1 - P.foot) / P.h * h), width: w, height: h }} /></div></div>{line && ready && <div className="lt-bubble"><p className="lt-cap">{line}</p></div>}</div>;
}
