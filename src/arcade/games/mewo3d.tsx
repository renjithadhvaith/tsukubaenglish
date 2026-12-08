// @ts-nocheck -- three.js scene (loaded from a CDN at run time); checked by Learning Hub tests
/* 🐱🧊 Where's Mewo? in 3D (8 Dec 2026, Activities phase 2).
   A soft clay room with the six furniture pieces of the round. Mewo the clay cat really sits in / on / under / by them.
   - Hider picks a spot: Mewo shows there (the class looks away), then disappears when "Hidden!" is pressed.
   - Each question: the camera glides to that piece. Wrong: the piece wobbles and a "?" puff shows the empty spot.
     Right: Mewo pops out with a bounce.
   three.js comes from a CDN only when this view opens (no new dependency; same files as Tsukuba 3D Ride). */
import { useEffect, useRef, useState } from 'react';

const THREE_URLS = ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://unpkg.com/three@0.170.0/build/three.module.min.js'];
let threeP: Promise<any> | null = null;
function loadThree(): Promise<any> {
  if (!threeP) threeP = (async () => { for (const u of THREE_URLS) { try { return await import(/* @vite-ignore */ u); } catch { /* next CDN */ } } threeP = null; throw new Error('3D library did not load'); })();
  return threeP;
}
const lowEnd = () => { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export type Prep = 'in' | 'on' | 'under' | 'by';
export type Ask = { i: number; p: Prep; hit: boolean; seq: number } | null;
type Props = { room: [string, string][]; hide: [number, string] | null; hiding: boolean; found: boolean; ask: Ask };

/* where each piece stands (3 × 2 on the floor) */
export const SLOTS: [number, number][] = [[-6.8, -3.4], [0, -3.8], [6.8, -3.4], [-6.8, 3.2], [0, 3.4], [6.8, 3.2]];
const SC = 1.35; /* furniture and Mewo size in the room */
/** Mewo's place for a preposition, relative to the piece's centre on the floor: [x, y, z, scale, peek] (peek = only the head shows) */
export function spotFor(kind: string, p: Prep): [number, number, number, number, boolean] {
  /* uz = how far forward Mewo sits when "under" (solid things: she peeks out from beneath the front edge) */
  const S: Record<string, { h: number; w: number; inY: number; underY: number; uz: number }> = {
    bed: { h: 1.5, w: 3.6, inY: 1.0, underY: 0.18, uz: 1.3 }, desk: { h: 2.05, w: 3.0, inY: 1.6, underY: 0.4, uz: 0.15 }, box: { h: 1.6, w: 1.7, inY: 1.05, underY: 0.12, uz: 0.95 },
    sofa: { h: 1.0, w: 3.0, inY: 0.75, underY: 0.12, uz: 0.75 }, piano: { h: 2.55, w: 2.7, inY: 1.9, underY: 0.3, uz: 0.35 }, bag: { h: 1.5, w: 1.3, inY: 1.0, underY: 0.1, uz: 0.6 },
    tree: { h: 3.6, w: 2.0, inY: 2.75, underY: 0.4, uz: 0.95 }, car: { h: 1.45, w: 2.9, inY: 0.95, underY: 0.1, uz: 0.85 }, cup: { h: 1.35, w: 1.4, inY: 0.85, underY: 0.1, uz: 0.8 },
  };
  const s = S[kind] || S.box;
  if (p === 'on') return [0, s.h + 0.02, 0, 1, false];
  if (p === 'in') return [0, s.inY, kind === 'tree' ? 0.3 : 0, 0.85, true];
  if (p === 'under') return [0, s.underY, s.uz, 0.62, false];
  return [s.w / 2 + 0.95, 0, 0.5, 0.9, false];
}

function clay(T: any, color: number, rough = 0.88) { return new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }); }
function mesh(T: any, geo: any, mat: any, x = 0, y = 0, z = 0, sh = true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; return m; }
const rbox = (T: any, w: number, h: number, d: number) => { const g = new T.BoxGeometry(w, h, d, 3, 3, 3); /* soften the corners like pressed clay */
  const p = g.attributes.position; const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.9; const nx = v.x / (w / 2), ny = v.y / (h / 2), nz = v.z / (d / 2); const c = Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz)); if (c > 0.99) { const r = Math.min(w, h, d) * 0.12; v.x -= Math.sign(v.x) * r * (Math.abs(ny) > k && Math.abs(nz) > k ? 0.5 : 0); v.y -= Math.sign(v.y) * r * (Math.abs(nx) > k && Math.abs(nz) > k ? 0.5 : 0); v.z -= Math.sign(v.z) * r * (Math.abs(nx) > k && Math.abs(ny) > k ? 0.5 : 0); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; };

/** the furniture, built from soft clay shapes */
function build(T: any, kind: string) {
  const g = new T.Group(); const leg = (x: number, z: number, h: number, c = 0x8a5a3c) => g.add(mesh(T, new T.CylinderGeometry(0.12, 0.14, h, 10), clay(T, c), x, h / 2, z));
  if (kind === 'bed') { [[-1.6, -1], [1.6, -1], [-1.6, 1], [1.6, 1]].forEach(([x, z]) => leg(x, z, 0.6)); g.add(mesh(T, rbox(T, 3.6, 0.35, 2.4), clay(T, 0x9c6b47), 0, 0.75, 0)); g.add(mesh(T, rbox(T, 3.4, 0.35, 2.2), clay(T, 0xf4efe6), 0, 1.08, 0)); g.add(mesh(T, rbox(T, 2.3, 0.18, 2.25), clay(T, 0x6f9fd8), 0.5, 1.3, 0)); g.add(mesh(T, rbox(T, 0.8, 0.3, 1.3), clay(T, 0xffffff), -1.25, 1.38, 0)); g.add(mesh(T, rbox(T, 0.25, 1.6, 2.4), clay(T, 0x9c6b47), -1.85, 1.1, 0)); }
  else if (kind === 'desk') { [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]].forEach(([x, z]) => leg(x, z, 1.9)); g.add(mesh(T, rbox(T, 3.0, 0.22, 1.8), clay(T, 0xc98f55), 0, 1.95, 0)); g.add(mesh(T, rbox(T, 0.9, 0.12, 0.6), clay(T, 0xf2d16b), 0.7, 2.12, 0.1)); g.add(mesh(T, new T.CylinderGeometry(0.06, 0.06, 0.7, 8), clay(T, 0xe2574c), -0.8, 2.1, 0.2)); }
  else if (kind === 'box') { const m = clay(T, 0xc79a5f); g.add(mesh(T, rbox(T, 1.7, 1.4, 1.7), m, 0, 0.75, 0)); g.add(mesh(T, rbox(T, 1.45, 0.08, 1.45), clay(T, 0x5b3d22), 0, 1.47, 0)); const f = mesh(T, rbox(T, 1.7, 0.06, 0.8), m, 0, 1.75, -1.05); f.rotation.x = -1.1; g.add(f); const f2 = mesh(T, rbox(T, 1.7, 0.06, 0.8), m, 0, 1.75, 1.05); f2.rotation.x = 1.1; g.add(f2); }
  else if (kind === 'sofa') { [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]].forEach(([x, z]) => leg(x, z, 0.3, 0x4a3426)); const c = clay(T, 0xd9746a); g.add(mesh(T, rbox(T, 3.0, 0.55, 1.4), c, 0, 0.55, 0)); g.add(mesh(T, rbox(T, 3.0, 1.1, 0.4), c, 0, 1.1, -0.55)); g.add(mesh(T, rbox(T, 0.35, 0.8, 1.4), c, -1.45, 0.85, 0)); g.add(mesh(T, rbox(T, 0.35, 0.8, 1.4), c, 1.45, 0.85, 0)); g.add(mesh(T, rbox(T, 1.3, 0.22, 1.1), clay(T, 0xe8928a), -0.65, 0.92, 0.1)); g.add(mesh(T, rbox(T, 1.3, 0.22, 1.1), clay(T, 0xe8928a), 0.65, 0.92, 0.1)); }
  else if (kind === 'piano') { leg(-1.1, 0.3, 0.6, 0x2b2522); leg(1.1, 0.3, 0.6, 0x2b2522); g.add(mesh(T, rbox(T, 2.7, 2.0, 0.9), clay(T, 0x2f2a28, 0.6), 0, 1.55, -0.25)); g.add(mesh(T, rbox(T, 2.5, 0.12, 0.5), clay(T, 0xf8f6f0, 0.5), 0, 1.2, 0.35)); for (let k = 0; k < 9; k++) g.add(mesh(T, new T.BoxGeometry(0.1, 0.06, 0.28), clay(T, 0x1d1a19), -1.05 + k * 0.27, 1.29, 0.27, false)); }
  else if (kind === 'bag') { const c = clay(T, 0xd8473e); g.add(mesh(T, rbox(T, 1.3, 1.4, 0.8), c, 0, 0.72, 0)); const lid = mesh(T, rbox(T, 1.35, 0.9, 0.12), clay(T, 0xb93a33), 0, 1.0, 0.45); lid.rotation.x = -0.15; g.add(lid); g.add(mesh(T, new T.TorusGeometry(0.32, 0.07, 8, 16, Math.PI), clay(T, 0x7a2a25), 0, 1.45, 0)); g.add(mesh(T, new T.CylinderGeometry(0.1, 0.1, 0.06, 12), clay(T, 0xf0c64a), 0, 0.75, 0.53)); }
  else if (kind === 'tree') { g.add(mesh(T, new T.CylinderGeometry(0.65, 0.5, 0.9, 16), clay(T, 0xb86b45), 0, 0.45, 0)); g.add(mesh(T, new T.CylinderGeometry(0.15, 0.22, 1.8, 10), clay(T, 0x7a5233), 0, 1.6, 0)); [[0, 2.8, 0, 1.0], [-0.6, 2.5, 0.2, 0.7], [0.65, 2.6, -0.1, 0.75], [0.1, 3.3, -0.2, 0.7]].forEach(([x, y, z, r]) => g.add(mesh(T, new T.IcosahedronGeometry(r, 2), clay(T, 0x5fa053), x, y, z))); }
  else if (kind === 'car') { const c = clay(T, 0x3f8fd1); g.add(mesh(T, rbox(T, 2.9, 0.7, 1.5), c, 0, 0.7, 0)); g.add(mesh(T, rbox(T, 1.6, 0.6, 1.3), c, -0.2, 1.3, 0)); g.add(mesh(T, rbox(T, 1.3, 0.42, 1.34), clay(T, 0xcfe8f7, 0.4), -0.2, 1.3, 0)); [[-0.95, -0.75], [0.95, -0.75], [-0.95, 0.75], [0.95, 0.75]].forEach(([x, z]) => { const w = mesh(T, new T.CylinderGeometry(0.36, 0.36, 0.3, 16), clay(T, 0x2b2b2b), x, 0.36, z); w.rotation.x = Math.PI / 2; g.add(w); }); }
  else { const c = clay(T, 0xf3e9dc, 0.6); const cup = mesh(T, new T.CylinderGeometry(0.72, 0.58, 1.3, 24, 1, true), c, 0, 0.66, 0); cup.material.side = T.DoubleSide; g.add(cup); g.add(mesh(T, new T.CylinderGeometry(0.58, 0.58, 0.06, 24), c, 0, 0.03, 0)); g.add(mesh(T, new T.TorusGeometry(0.33, 0.09, 10, 20), c, 0.8, 0.7, 0)); const ring = mesh(T, new T.TorusGeometry(0.72, 0.05, 8, 24), clay(T, 0x6fb3d9), 0, 0.95, 0); ring.rotation.x = Math.PI / 2; g.add(ring); }
  return g;
}
/** Mewo: a cream clay cat with ginger patches */
function buildMewo(T: any) {
  const g = new T.Group(); const fur = clay(T, 0xf6e3c6), patch = clay(T, 0xe39a52), dark = clay(T, 0x2a211d, 0.4), pink = clay(T, 0xf29aa6);
  const body = mesh(T, new T.SphereGeometry(0.5, 20, 16), fur, 0, 0.45, 0); body.scale.set(1, 0.85, 1.25); g.add(body);
  const back = mesh(T, new T.SphereGeometry(0.3, 14, 10), patch, 0, 0.78, -0.2); back.scale.set(1.2, 0.5, 1.3); g.add(back);
  const head = new T.Group(); head.position.set(0, 0.95, 0.42); g.add(head);
  head.add(mesh(T, new T.SphereGeometry(0.42, 22, 18), fur));
  [-1, 1].forEach(s => { const e = mesh(T, new T.ConeGeometry(0.15, 0.3, 12), s < 0 ? patch : fur, 0.24 * s, 0.38, -0.02); e.rotation.z = -0.35 * s; head.add(e); head.add(mesh(T, new T.SphereGeometry(0.055, 10, 8), dark, 0.15 * s, 0.07, 0.37, false)); });
  head.add(mesh(T, new T.SphereGeometry(0.05, 10, 8), pink, 0, -0.04, 0.41, false));
  const tail = mesh(T, new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0.4, -0.55), new T.Vector3(0.05, 0.6, -0.85), new T.Vector3(0.2, 1.0, -0.9), new T.Vector3(0.3, 1.2, -0.7)]), 16, 0.08, 8), patch); g.add(tail);
  [[-0.22, 0.32], [0.22, 0.32]].forEach(([x, z]) => g.add(mesh(T, new T.SphereGeometry(0.13, 10, 8), fur, x, 0.1, z)));
  g.userData = { head, tail };
  return g;
}

export default function Mewo3D({ room, hide, hiding, found, ask }: Props) {
  const host = useRef<HTMLDivElement>(null); const api = useRef<any>(null); const [err, setErr] = useState('');
  const kinds = room.map(r => r[0]).join(',');
  useEffect(() => {
    let dead = false; let raf = 0; const el = host.current; if (!el) return;
    loadThree().then((T: any) => {
      if (dead) return;
      const low = lowEnd();
      const r = new T.WebGLRenderer({ antialias: !low, powerPreference: 'low-power' });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75)); r.outputColorSpace = T.SRGBColorSpace;
      r.shadowMap.enabled = !low; r.shadowMap.type = T.PCFSoftShadowMap; el.appendChild(r.domElement); r.domElement.className = 'mw3-canvas';
      const scene = new T.Scene(); scene.background = new T.Color(0xf3e6d3);
      const cam = new T.PerspectiveCamera(44, 1, 0.1, 200);
      scene.add(new T.HemisphereLight(0xfff8ee, 0xc9a47c, 1.55));
      const sun = new T.DirectionalLight(0xfff1dd, 2.0); sun.position.set(-8, 16, 10); sun.castShadow = !low; sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12 }); sun.shadow.radius = 4; scene.add(sun);
      /* room: plank floor, rug, two walls, a window with daylight, a picture */
      const floor = mesh(T, new T.PlaneGeometry(30, 20), clay(T, 0xd7b48a), 0, 0, 0, false); floor.rotation.x = -Math.PI / 2; scene.add(floor);
      for (let k = -14; k <= 14; k += 2) { const ln = mesh(T, new T.BoxGeometry(0.04, 0.01, 20), clay(T, 0xc29d72), k, 0.006, 0, false); scene.add(ln); }
      const rug = mesh(T, new T.CylinderGeometry(4.5, 4.5, 0.05, 40), clay(T, 0xe9c7a4), 0, 0.03, 0.3, false); rug.scale.z = 0.7; scene.add(rug);
      const wall = mesh(T, new T.PlaneGeometry(30, 12), clay(T, 0xf1dcc4), 0, 6, -8, false); scene.add(wall);
      const side = mesh(T, new T.PlaneGeometry(20, 12), clay(T, 0xeacfb2), -13, 6, 0, false); side.rotation.y = Math.PI / 2; scene.add(side);
      scene.add(mesh(T, rbox(T, 4.2, 3.2, 0.2), clay(T, 0xffffff), 4, 6.2, -7.9, false)); scene.add(mesh(T, rbox(T, 3.8, 2.8, 0.1), clay(T, 0xbfe3f5, 0.3), 4, 6.2, -7.75, false));
      scene.add(mesh(T, rbox(T, 2.2, 1.6, 0.15), clay(T, 0x8a5a3c), -5, 6.4, -7.9, false)); scene.add(mesh(T, rbox(T, 1.8, 1.2, 0.1), clay(T, 0x9fcf8f), -5, 6.4, -7.8, false));
      /* the six pieces */
      const pieces = room.map(([kind], i) => { const g = build(T, kind); const [x, z] = SLOTS[i] || [0, 0]; g.position.set(x, 0, z); g.rotation.y = (x < 0 ? 0.25 : x > 0 ? -0.25 : 0); g.scale.setScalar(SC); scene.add(g); return g; });
      const mewo = buildMewo(T); mewo.visible = false; scene.add(mewo);
      const puff = mesh(T, new T.TorusGeometry(0.5, 0.08, 8, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), 0, 0, 0, false); scene.add(puff);
      const home = { pos: new T.Vector3(0, 10, 14), look: new T.Vector3(0, 1.4, 0.4) };
      const camT = { pos: home.pos.clone(), look: home.look.clone() }; const camLook = home.look.clone(); cam.position.copy(home.pos);
      let wob = { g: null as any, t: 0 }, pop = 0, puffT = 0, back = 0;
      const placeMewo = (i: number, p: Prep) => { const g = pieces[i]; if (!g) return; const [dx, y, dz, s, peek] = spotFor(room[i][0], p); const v = new T.Vector3(dx * SC, 0, dz * SC).applyAxisAngle(new T.Vector3(0, 1, 0), g.rotation.y); mewo.position.set(g.position.x + v.x, (y - (peek ? 0.55 : 0)) * SC, g.position.z + v.z); mewo.scale.setScalar(s * SC); mewo.rotation.y = p === 'by' ? -0.6 : 0.2; mewo.userData.base = mewo.position.y; };
      const focus = (i: number) => { const g = pieces[i]; if (!g) return; camT.look.set(g.position.x, 1.6, g.position.z); camT.pos.set(g.position.x * 0.8, 9, g.position.z + 7.5); back = 3.2; };
      const resize = () => { const w = el.clientWidth || 600, h = el.clientHeight || 340; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      resize(); const ro = new ResizeObserver(resize); ro.observe(el);
      let drag = 0, dragX = 0; const dn = (e: PointerEvent) => { dragX = e.clientX; drag = 1; }; const mv = (e: PointerEvent) => { if (drag) { home.pos.x = Math.max(-8, Math.min(8, home.pos.x - (e.clientX - dragX) * 0.03)); dragX = e.clientX; if (!back) camT.pos.copy(home.pos); } }; const up = () => { drag = 0; };
      r.domElement.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      const still = reduced(); let t0 = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; const t = now / 1000;
        if (back > 0) { back -= dt; if (back <= 0) { camT.pos.copy(home.pos); camT.look.copy(home.look); } }
        const k = still ? 1 : 1 - Math.pow(0.03, dt);
        cam.position.lerp(camT.pos, k); camLook.lerp(camT.look, k); cam.lookAt(camLook);
        if (!still && !back) cam.position.x += Math.sin(t * 0.3) * 0.004;
        if (wob.g) { wob.t += dt; wob.g.rotation.z = Math.sin(wob.t * 30) * 0.06 * Math.max(0, 1 - wob.t * 2); if (wob.t > 0.6) { wob.g.rotation.z = 0; wob.g = null; } }
        if (mewo.visible) { const b = mewo.userData.base ?? 0; if (pop > 0) { pop = Math.max(0, pop - dt); const u = 1 - pop / 0.8; mewo.position.y = b + Math.sin(u * Math.PI) * 1.4; mewo.rotation.y += dt * 9 * (pop > 0 ? 1 : 0); } else if (!still) { mewo.position.y = b + Math.abs(Math.sin(t * 2.2)) * 0.06; mewo.userData.tail.rotation.y = Math.sin(t * 3) * 0.3; mewo.userData.head.rotation.z = Math.sin(t * 1.3) * 0.12; } }
        if (puffT > 0) { puffT = Math.max(0, puffT - dt); puff.material.opacity = puffT; puff.scale.setScalar(1 + (1 - puffT) * 1.5); }
        r.render(scene, cam); raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      api.current = {
        show(h: [number, string] | null, visible: boolean) { if (h) placeMewo(h[0], h[1] as Prep); mewo.visible = !!h && visible; },
        ask(a: Ask) { if (!a) return; focus(a.i); if (a.hit) { placeMewo(a.i, a.p); setTimeout(() => { mewo.visible = true; pop = 0.8; }, 700); } else { const g = pieces[a.i]; wob = { g, t: 0 }; const [dx, y, dz] = spotFor(room[a.i][0], a.p); const v = new T.Vector3(dx * SC, 0, dz * SC).applyAxisAngle(new T.Vector3(0, 1, 0), g.rotation.y); puff.position.set(g.position.x + v.x, (y + 0.5) * SC, g.position.z + v.z); puff.lookAt(cam.position); puffT = 1; } },
        dispose() { cancelAnimationFrame(raf); ro.disconnect(); r.domElement.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); scene.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); r.dispose(); r.domElement.remove(); },
      };
      api.current.show(hide, hiding || found);
    }).catch(() => setErr('The 3D room could not load (no internet?). The classic view still works.'));
    return () => { dead = true; api.current?.dispose(); api.current = null; };
  }, [kinds]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { api.current?.show(hide, hiding || found); }, [hide, hiding, found]);
  useEffect(() => { api.current?.ask(ask); }, [ask?.seq]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="mw3" ref={host} role="img" aria-label="A clay room with furniture. Mewo the cat is hiding somewhere.">{err && <p className="u-msg">{err}</p>}</div>;
}
