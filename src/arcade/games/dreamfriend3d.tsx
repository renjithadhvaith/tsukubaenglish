// @ts-nocheck -- three.js scene (loaded from a CDN at run time); checked by Learning Hub tests
/* 🎨🧊 Dream Friend in clay (8 Dec 2026, Activities phase 3).
   The friend the describer read out is sculpted in soft clay when the class presses Reveal:
   body (monster / robot / cat / alien / penguin / dragon), the right number of eyes and legs, hair colour, hat and the thing it holds.
   The parts pop on one by one (body → eyes → hair → legs → hat → hand), so the class can check their drawings part by part.
   Drag to turn the friend round. "can" gives it a little move (dance, fly, swim, sing, cook).
   three.js comes from a CDN only when the friend is revealed (same loader as Where's Mewo? 3D). */
import { useEffect, useRef, useState } from 'react';
import { loadThree, lowEnd, reduced, clay, mesh, rbox } from './clay3d';

export type FriendSpec = { body: string; eyes: number; hair: string; legs: number; hat: string; hold: string; can: string };

const BODY: Record<string, { c: number; belly?: number; h: number }> = {
  monster: { c: 0x9b6bd6, h: 1.0 }, robot: { c: 0x8fb4cf, h: 1.0 }, cat: { c: 0xf0a25a, belly: 0xfbe3c6, h: 0.95 },
  alien: { c: 0x7fd36b, h: 1.12 }, penguin: { c: 0x2e3440, belly: 0xf6f3ea, h: 1.0 }, dragon: { c: 0x3fb59b, belly: 0xf4d77a, h: 1.0 },
};
export const HAIR_C: Record<string, number> = { red: 0xff5c6c, blue: 0x3fa7ff, green: 0x36c27a, yellow: 0xffd84d, pink: 0xff9bd2 };

/** where the eyes sit on the face: x, y (relative to the body centre); 1–5 eyes in a gentle arc, 4–5 in two rows */
export function eyeSpots(n: number): [number, number][] {
  const k = Math.max(1, Math.min(5, Math.round(n)));
  if (k === 1) return [[0, 0.32]];
  if (k <= 3) return Array.from({ length: k }, (_, i) => { const x = (i - (k - 1) / 2) * 0.42; return [x, 0.3 + (k === 3 && i === 1 ? 0.1 : 0)] as [number, number]; });
  const top = k === 4 ? 2 : 3; const out: [number, number][] = [];
  for (let i = 0; i < top; i++) out.push([(i - (top - 1) / 2) * 0.4, 0.55]);
  for (let i = 0; i < k - top; i++) out.push([(i - (k - top - 1) / 2) * 0.42, 0.18]);
  return out;
}
/** feet across the front (counted easily on a TV): x, z for n legs */
export function legSpots(n: number): [number, number][] {
  const k = Math.max(1, Math.min(8, Math.round(n))); const w = Math.min(1.7, 0.45 * (k - 1));
  return Array.from({ length: k }, (_, i) => [k === 1 ? 0 : -w / 2 + (w * i) / (k - 1), k > 4 ? (i % 2 ? -0.18 : 0.2) : 0.05] as [number, number]);
}

function build(T: any, f: FriendSpec) {
  const B = BODY[f.body] || BODY.monster; const root = new T.Group(); const stages: any[][] = [[], [], [], [], [], []];
  const add = (s: number, o: any, parent = root) => { parent.add(o); stages[s].push(o); return o; };
  const LEG = 0.75, RY = 1.15 * B.h, CY = LEG + RY * 0.92; /* body centre */
  const skin = clay(T, B.c), dark = clay(T, 0x222024, 0.35), white = clay(T, 0xffffff, 0.45);
  const surfZ = (x: number, y: number) => 0.95 * Math.sqrt(Math.max(0.02, 1 - x * x - (y / RY) * (y / RY)));
  /* stage 0: the body */
  const bodyG = new T.Group(); bodyG.position.y = CY; add(0, bodyG);
  if (f.body === 'robot') { bodyG.add(mesh(T, rbox(T, 1.9, RY * 2, 1.7), skin)); bodyG.add(mesh(T, rbox(T, 0.8, 0.22, 0.1), clay(T, 0x4a5b6a), 0, -0.45, 0.86));
    bodyG.add(mesh(T, new T.CylinderGeometry(0.04, 0.04, 0.5, 8), dark, 0, RY + 0.25, 0)); bodyG.add(mesh(T, new T.SphereGeometry(0.12, 12, 10), clay(T, 0xff5c6c, 0.4), 0, RY + 0.52, 0)); }
  else { const s = mesh(T, new T.SphereGeometry(1, 36, 28), skin); s.scale.set(1, RY, 0.95); bodyG.add(s); }
  if (B.belly) { const b = mesh(T, new T.SphereGeometry(0.55, 24, 18), clay(T, B.belly)); b.scale.set(1, 1.05, 0.5); b.position.set(0, -0.52, 0.55); bodyG.add(b); }
  if (f.body === 'cat') { [-1, 1].forEach(s => { const e = mesh(T, new T.ConeGeometry(0.26, 0.5, 14), skin, 0.55 * s, RY * 0.88, 0); e.rotation.z = -0.35 * s; bodyG.add(e); });
    bodyG.add(mesh(T, new T.SphereGeometry(0.08, 10, 8), clay(T, 0xf28aa0), 0, 0.02, surfZ(0, 0.02) + 0.02));
    const tail = mesh(T, new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, -0.6, -0.8), new T.Vector3(0.5, -0.3, -1.2), new T.Vector3(0.7, 0.3, -1.1)]), 16, 0.1, 8), skin); bodyG.add(tail); }
  if (f.body === 'monster') [-1, 1].forEach(s => { const h = mesh(T, new T.ConeGeometry(0.14, 0.4, 12), clay(T, 0xf3e9dc), 0.42 * s, RY * 0.95, 0); h.rotation.z = -0.3 * s; bodyG.add(h); });
  if (f.body === 'alien') [-1, 1].forEach(s => { const a = mesh(T, new T.CylinderGeometry(0.035, 0.035, 0.55, 8), skin, 0.3 * s, RY + 0.2, 0); a.rotation.z = -0.35 * s; bodyG.add(a); bodyG.add(mesh(T, new T.SphereGeometry(0.11, 12, 10), clay(T, 0xfff07a, 0.4), 0.42 * s, RY + 0.44, 0)); });
  if (f.body === 'penguin') { const bk = mesh(T, new T.ConeGeometry(0.16, 0.34, 14), clay(T, 0xf59a3a), 0, 0.02, surfZ(0, 0.02) + 0.12); bk.rotation.x = Math.PI / 2; bodyG.add(bk); }
  if (f.body === 'dragon') { for (let i = 0; i < 4; i++) { const sp = mesh(T, new T.ConeGeometry(0.14, 0.32, 10), clay(T, 0xf4d77a), 0, RY * (0.7 - i * 0.42), -0.9 + Math.abs(i - 1.5) * 0.05); sp.rotation.x = -1.2; bodyG.add(sp); }
    [-1, 1].forEach(s => { const w = mesh(T, new T.ConeGeometry(0.42, 0.9, 3), clay(T, 0x2c8f7a), 0.95 * s, 0.25, -0.45); w.rotation.set(0.4, 0, -1.2 * s); bodyG.add(w); }); }
  /* mouth: a happy smile (robot: its grille) */
  if (f.body !== 'robot' && f.body !== 'penguin') { const m = mesh(T, new T.TorusGeometry(0.2, 0.035, 8, 20, Math.PI), dark, 0, -0.12, surfZ(0, -0.12) + 0.01, false); m.rotation.z = Math.PI; bodyG.add(m); }
  /* arms */
  const arms = [-1, 1].map(s => { const a = mesh(T, new T.CapsuleGeometry(0.13, 0.55, 6, 12), skin, 1.02 * s, -0.15, 0.15); a.rotation.z = 0.6 * s; bodyG.add(a); return a; });
  /* stage 1: eyes */
  eyeSpots(f.eyes).forEach(([x, y]) => { const z = (f.body === 'robot' ? 0.86 : surfZ(x, y)); const e = new T.Group(); e.position.set(x, CY + y, z);
    e.add(mesh(T, new T.SphereGeometry(0.16, 18, 14), white)); e.add(mesh(T, new T.SphereGeometry(0.085, 12, 10), dark, 0, 0, 0.11)); e.add(mesh(T, new T.SphereGeometry(0.03, 8, 6), white, 0.03, 0.04, 0.18, false)); add(1, e); });
  /* stage 2: hair */
  const top = CY + RY * (f.body === 'robot' ? 1 : 0.98); let hatY = top;
  if (HAIR_C[f.hair]) { const hm = clay(T, HAIR_C[f.hair]); const hg = new T.Group(); hg.position.y = top - 0.08; add(2, hg);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const t = mesh(T, new T.ConeGeometry(0.2, 0.62, 10), hm, Math.cos(a) * 0.5, 0.12, Math.sin(a) * 0.42); t.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); hg.add(t); }
    [-1, 1].forEach(sd => { const fr = mesh(T, new T.SphereGeometry(0.2, 12, 10), hm, 0.28 * sd, -0.02, 0.62); fr.scale.set(1.2, 0.7, 0.8); hg.add(fr); }); /* a fringe in front, so the colour shows under any hat */
    hg.add(mesh(T, new T.SphereGeometry(0.36, 16, 12), hm, 0, 0.1, 0)); hatY = top + 0.3; }
  /* stage 3: legs (+ feet) */
  legSpots(f.legs).forEach(([x, z]) => { const g = new T.Group(); g.position.set(x, 0, z); g.add(mesh(T, new T.CylinderGeometry(0.09, 0.11, LEG + 0.3, 10), skin, 0, (LEG + 0.3) / 2, 0)); const ft = mesh(T, new T.SphereGeometry(0.16, 14, 10), f.body === 'penguin' ? clay(T, 0xf59a3a) : skin, 0, 0.08, 0.08); ft.scale.set(1, 0.6, 1.4); g.add(ft); add(3, g); });
  /* stage 4: hat */
  const hat = new T.Group(); hat.position.y = hatY; add(4, hat);
  if (/big hat/.test(f.hat)) { hat.add(mesh(T, new T.CylinderGeometry(0.62, 0.62, 0.06, 28), dark)); hat.add(mesh(T, new T.CylinderGeometry(0.38, 0.4, 0.62, 28), dark, 0, 0.33, 0)); hat.add(mesh(T, new T.CylinderGeometry(0.405, 0.405, 0.12, 28), clay(T, 0xd8473e), 0, 0.12, 0)); hat.rotation.z = 0.12; }
  else if (/crown/.test(f.hat)) { const gold = clay(T, 0xf2c14e, 0.35); const ring = mesh(T, new T.CylinderGeometry(0.4, 0.4, 0.26, 24, 1, true), gold, 0, 0.13, 0); ring.material.side = T.DoubleSide; hat.add(ring);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; hat.add(mesh(T, new T.ConeGeometry(0.09, 0.24, 8), gold, Math.cos(a) * 0.38, 0.36, Math.sin(a) * 0.38)); hat.add(mesh(T, new T.SphereGeometry(0.045, 8, 6), clay(T, 0xe23d5b, 0.3), Math.cos(a) * 0.4, 0.13, Math.sin(a) * 0.4, false)); } }
  else if (/cap/.test(f.hat)) { const cm = clay(T, 0x3f7fe0); const d = mesh(T, new T.SphereGeometry(0.46, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cm); hat.add(d); const v = mesh(T, rbox(T, 0.7, 0.06, 0.45), cm, 0, 0.02, 0.5); hat.add(v); hat.add(mesh(T, new T.SphereGeometry(0.06, 8, 6), clay(T, 0xffffff), 0, 0.46, 0)); }
  else { hat.position.set(0.35, hatY - 0.05, 0.25); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const p = mesh(T, new T.SphereGeometry(0.16, 12, 10), clay(T, 0xff8fc2), Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2); p.scale.y = 0.45; hat.add(p); } hat.add(mesh(T, new T.SphereGeometry(0.1, 12, 10), clay(T, 0xffd84d), 0, 0.15, 0)); hat.rotation.x = 0.5; }
  /* stage 5: the thing it holds (in the right hand) */
  const held = new T.Group(); held.position.set(1.35, CY - 0.3, 0.55); add(5, held);
  if (/guitar/.test(f.hold)) { const w = clay(T, 0xd99a55); held.add(mesh(T, new T.SphereGeometry(0.3, 18, 14), w, 0, -0.15, 0)); held.add(mesh(T, new T.SphereGeometry(0.22, 18, 14), w, 0, 0.18, 0));
    held.children.forEach((c: any) => (c.scale.z = 0.35)); held.add(mesh(T, new T.CylinderGeometry(0.08, 0.08, 0.02, 14), dark, 0, -0.05, 0.11, false)).rotation.x = Math.PI / 2; held.add(mesh(T, rbox(T, 0.1, 0.8, 0.07), clay(T, 0x7a4a2a), 0, 0.65, 0)); held.rotation.z = -0.5; }
  else if (/ice cream/.test(f.hold)) { const c = mesh(T, new T.ConeGeometry(0.17, 0.5, 14), clay(T, 0xe0a560), 0, -0.1, 0); c.rotation.x = Math.PI; held.add(c); held.add(mesh(T, new T.SphereGeometry(0.2, 16, 12), clay(T, 0xffb3cf), 0, 0.2, 0)); held.add(mesh(T, new T.SphereGeometry(0.17, 16, 12), clay(T, 0xfff1d6), 0, 0.42, 0)); held.add(mesh(T, new T.SphereGeometry(0.05, 8, 6), clay(T, 0xe23d5b), 0, 0.6, 0)); }
  else if (/book/.test(f.hold)) { held.add(mesh(T, rbox(T, 0.5, 0.65, 0.14), clay(T, 0xd8473e))); held.add(mesh(T, rbox(T, 0.44, 0.6, 0.1), white, 0.04, 0, 0)); held.rotation.y = -0.4; }
  else if (/soccer/.test(f.hold)) { held.add(mesh(T, new T.SphereGeometry(0.3, 22, 16), white)); for (let i = 0; i < 9; i++) { const a = i * 2.4, b = Math.acos(1 - (2 * (i + 0.5)) / 9); held.add(mesh(T, new T.SphereGeometry(0.075, 8, 6), dark, 0.29 * Math.sin(b) * Math.cos(a), 0.29 * Math.cos(b), 0.29 * Math.sin(b) * Math.sin(a), false)); } }
  else { const sh = new T.Shape(); sh.moveTo(0, -0.42); sh.lineTo(-0.3, 0.32); sh.quadraticCurveTo(0, 0.4, 0.3, 0.32); sh.closePath();
    const sl = mesh(T, new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), clay(T, 0xf7cf5e)); held.add(sl);
    const cr = mesh(T, new T.CapsuleGeometry(0.06, 0.55, 4, 10), clay(T, 0xc98a45), 0, 0.36, 0.05); cr.rotation.z = Math.PI / 2; held.add(cr);
    [[0, 0.1], [-0.1, -0.08], [0.11, 0.17], [0.02, -0.22]].forEach(([x, y]) => { const pe = mesh(T, new T.CylinderGeometry(0.06, 0.06, 0.03, 14), clay(T, 0xd8473e), x, y, 0.12, false); pe.rotation.x = Math.PI / 2; held.add(pe); });
    held.rotation.z = -0.3; }
  return { root, stages, arms, held, bodyG, CY };
}

export default function DreamFriend3D({ f, name }: { f: FriendSpec; name?: string }) {
  const host = useRef<HTMLDivElement>(null); const [err, setErr] = useState('');
  const key = JSON.stringify(f);
  useEffect(() => {
    let dead = false, raf = 0, cleanup = () => {}; const el = host.current; if (!el) return;
    loadThree().then((T: any) => {
      if (dead) return;
      const low = lowEnd(); const r = new T.WebGLRenderer({ antialias: !low, powerPreference: 'low-power' });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75)); r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = !low; r.shadowMap.type = T.PCFSoftShadowMap;
      el.appendChild(r.domElement); r.domElement.className = 'mw3-canvas';
      const scene = new T.Scene(); scene.background = new T.Color(0xfbe9d7);
      const cam = new T.PerspectiveCamera(36, 1, 0.1, 100); cam.position.set(0, 2.6, 8.4); cam.lookAt(0, 1.55, 0);
      scene.add(new T.HemisphereLight(0xfff8ee, 0xd4a98a, 1.6));
      const sun = new T.DirectionalLight(0xfff1dd, 2.1); sun.position.set(-4, 8, 6); sun.castShadow = !low; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; scene.add(sun);
      const ped = mesh(T, new T.CylinderGeometry(2.3, 2.5, 0.3, 48), clay(T, 0xf4c7a1), 0, -0.15, 0, false); scene.add(ped);
      const wall = mesh(T, new T.PlaneGeometry(30, 16), clay(T, 0xfbe0c8), 0, 6, -5, false); scene.add(wall);
      [[-3.6, 3.4, 0xffd84d], [3.8, 4.2, 0x9fd8ff], [-2.6, 5.4, 0xff9bd2], [2.9, 2.2, 0xb6e39a]].forEach(([x, y, c]) => scene.add(mesh(T, new T.SphereGeometry(0.28, 14, 10), clay(T, c as number), x as number, y as number, -4.7, false)));
      const F = build(T, f); scene.add(F.root);
      const resize = () => { const w = el.clientWidth || 600, h = el.clientHeight || 340; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      resize(); const ro = new ResizeObserver(resize); ro.observe(el);
      let spin = 0, vel = 0, drag = false, lx = 0;
      const dn = (e: PointerEvent) => { drag = true; lx = e.clientX; }; const mv = (e: PointerEvent) => { if (drag) { vel = (e.clientX - lx) * 0.012; spin += vel; lx = e.clientX; } }; const up = () => { drag = false; };
      r.domElement.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      const still = reduced(); const start = performance.now(); const STEP = still ? 0 : 0.42;
      F.stages.forEach(st => st.forEach((o: any) => { o.userData.s0 = o.scale.clone(); if (STEP) o.scale.setScalar(0.0001); }));
      const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2)); /* overshoot pop */
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        if (STEP) F.stages.forEach((st, i) => { const u = ease((t - i * STEP) / 0.45); st.forEach((o: any) => o.scale.copy(o.userData.s0).multiplyScalar(Math.max(0.0001, u))); });
        if (!drag) { vel *= 0.94; spin += vel; if (!still && Math.abs(vel) < 0.002) spin += Math.sin(t * 0.6) * 0.002; }
        F.root.rotation.y = spin;
        if (!still && t > F.stages.length * STEP) {
          const b = f.can === 'fly' ? 0.35 + Math.sin(t * 2.2) * 0.2 : f.can === 'dance' ? Math.abs(Math.sin(t * 4)) * 0.18 : Math.sin(t * 1.8) * 0.04;
          F.root.position.y = b; F.root.rotation.z = f.can === 'dance' ? Math.sin(t * 4) * 0.08 : f.can === 'swim' ? Math.sin(t * 2) * 0.05 : 0;
          F.arms[0].rotation.z = -0.6 - (f.can === 'fly' ? Math.abs(Math.sin(t * 8)) * 0.8 : f.can === 'sing' ? Math.sin(t * 3) * 0.3 : 0);
          F.held.rotation.x = f.can === 'cook' ? Math.sin(t * 5) * 0.25 : 0;
        }
        r.render(scene, cam); raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      cleanup = () => { cancelAnimationFrame(raf); ro.disconnect(); r.domElement.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
        scene.traverse((o: any) => { o.geometry?.dispose?.(); if (o.material) [].concat(o.material).forEach((m: any) => m.dispose?.()); }); r.dispose(); r.domElement.remove(); };
    }).catch(() => setErr('The clay friend could not load (no internet?). The picture below still shows it.'));
    return () => { dead = true; cancelAnimationFrame(raf); cleanup(); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="mw3 df3" ref={host} role="img" aria-label={`A clay ${f.body}${name ? ' called ' + name : ''} with ${f.eyes} eyes, ${f.legs} legs, ${f.hair === 'no' ? 'no' : f.hair} hair, ${f.hat} and ${f.hold}.`}>{err && <p className="u-msg">{err}</p>}</div>;
}
