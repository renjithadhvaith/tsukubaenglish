// @ts-nocheck -- three.js scene (loaded from a CDN at run time); checked by Learning Hub tests
/* 🔐🧊 Escape Room in 3D (8 Dec 2026, Activities phase 2).
   A small clay room with a locked wooden door. Each clue is a paper note pinned on the cork board, numbered.
   Tap a note (or its button below) to peek: the camera leans in and the note's English shows on a paper card.
   Seen notes get a green tick. A wrong try shakes the padlock; the right answer drops it, the door swings open and
   warm light pours in. */
import { useEffect, useRef, useState } from 'react';
import { loadThree, lowEnd, reduced, clay, mesh, rbox } from './clay3d';

type Props = { n: number; seen: Record<number, boolean>; peek: number; state: '' | 'wrong' | 'open'; clue: string; onPeek: (i: number) => void };

/** where note i hangs on the cork board (board centre x = -4.2, y = 3.4) */
export function notePos(i: number, n: number): [number, number] {
  const cols = n <= 4 ? 2 : 3; const r = Math.floor(i / cols), c = i % cols; const rows = Math.ceil(n / cols);
  return [-4.2 + (c - (cols - 1) / 2) * 1.45, 3.4 + ((rows - 1) / 2 - r) * 1.25];
}
function noteTex(T: any, label: string, tick: boolean) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fbf3dc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d9c9a2'; g.lineWidth = 3; for (let y = 70; y < 250; y += 34) { g.beginPath(); g.moveTo(18, y); g.lineTo(238, y); g.stroke(); }
  g.fillStyle = '#3a2a1a'; g.font = 'bold 130px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 128, 140);
  if (tick) { g.fillStyle = '#3aa76d'; g.beginPath(); g.arc(205, 52, 36, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); g.moveTo(187, 52); g.lineTo(201, 66); g.lineTo(224, 38); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export default function Escape3D({ n, seen, peek, state, clue, onPeek }: Props) {
  const host = useRef<HTMLDivElement>(null); const api = useRef<any>(null); const [err, setErr] = useState('');
  const pk = useRef(onPeek); pk.current = onPeek;
  useEffect(() => {
    let dead = false; let raf = 0; const el = host.current; if (!el) return;
    loadThree().then((T: any) => {
      if (dead) return;
      const low = lowEnd(); const still = reduced();
      const r = new T.WebGLRenderer({ antialias: !low, powerPreference: 'low-power' });
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75)); r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = !low;
      el.appendChild(r.domElement); r.domElement.className = 'mw3-canvas';
      const scene = new T.Scene(); scene.background = new T.Color(0x2a2230);
      const cam = new T.PerspectiveCamera(46, 1, 0.1, 100);
      scene.add(new T.HemisphereLight(0xffe9d0, 0x40304a, 1.15));
      const lamp = new T.PointLight(0xffc47a, 40, 22, 1.6); lamp.position.set(0, 6.5, 3); lamp.castShadow = !low; scene.add(lamp);
      /* walls, floor, rug */
      const floor = mesh(T, new T.PlaneGeometry(16, 12), clay(T, 0x8a6446), 0, 0, 2, false); floor.rotation.x = -Math.PI / 2; scene.add(floor);
      const back = mesh(T, new T.PlaneGeometry(16, 9), clay(T, 0x6e5a7a), 0, 4.5, -2, false); scene.add(back);
      [-8, 8].forEach(x => { const w = mesh(T, new T.PlaneGeometry(12, 9), clay(T, 0x5d4c68), x, 4.5, 4, false); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(w); });
      const rug = mesh(T, new T.CylinderGeometry(3, 3, 0.04, 36), clay(T, 0xb3543f), 0, 0.02, 2.5, false); rug.scale.z = 0.6; scene.add(rug);
      /* the door, its frame, a big golden padlock */
      const fr = clay(T, 0x4a3224); scene.add(mesh(T, rbox(T, 0.32, 5.5, 0.4), fr, 1.14, 2.75, -1.85)); scene.add(mesh(T, rbox(T, 0.32, 5.5, 0.4), fr, 4.06, 2.75, -1.85)); scene.add(mesh(T, rbox(T, 3.24, 0.32, 0.4), fr, 2.6, 5.35, -1.85));
      const light = mesh(T, new T.PlaneGeometry(2.62, 5.2), new T.MeshBasicMaterial({ color: 0xfff1c9 }), 2.6, 2.6, -1.98, false); scene.add(light); /* the bright room behind the door */
      const hinge = new T.Group(); hinge.position.set(1.3, 0, -1.7); scene.add(hinge);
      const door = mesh(T, rbox(T, 2.6, 5.1, 0.25), clay(T, 0x9a6a42), 1.3, 2.6, 0); hinge.add(door);
      [[1.3, 3.9], [1.3, 1.4]].forEach(([x, y]) => hinge.add(mesh(T, rbox(T, 2.0, 1.6, 0.08), clay(T, 0x8a5c38), x, y, 0.15)));
      hinge.add(mesh(T, new T.SphereGeometry(0.16, 12, 10), clay(T, 0xe8c25a, 0.35), 2.25, 2.6, 0.2));
      const lock = new T.Group(); lock.position.set(2.6, 2.75, -1.35); scene.add(lock);
      lock.add(mesh(T, rbox(T, 0.9, 0.75, 0.35), clay(T, 0xe8b93d, 0.3)));
      const shackle = mesh(T, new T.TorusGeometry(0.3, 0.08, 10, 20, Math.PI), clay(T, 0xb9b9c4, 0.3), 0, 0.38, 0); lock.add(shackle);
      const key = mesh(T, new T.CylinderGeometry(0.09, 0.09, 0.05, 12), clay(T, 0x3a2a1a), 0, -0.05, 0.19); key.rotation.x = Math.PI / 2; lock.add(key);
      /* cork board with the clue notes */
      scene.add(mesh(T, rbox(T, 4.6, 3.8, 0.2), clay(T, 0x8a5a3c), -4.2, 3.4, -1.9)); scene.add(mesh(T, rbox(T, 4.2, 3.4, 0.1), clay(T, 0xc99a63), -4.2, 3.4, -1.75));
      const notes = Array.from({ length: n }, (_, i) => {
        const [x, y] = notePos(i, n); const m = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshStandardMaterial({ map: noteTex(T, String(i + 1), false), roughness: 0.9 }));
        m.position.set(x, y, -1.66); m.rotation.z = ((i * 37) % 11 - 5) * 0.025; m.castShadow = true; m.userData = { i, base: m.position.clone(), seen: false }; scene.add(m);
        scene.add(mesh(T, new T.SphereGeometry(0.07, 10, 8), clay(T, 0xd8473e, 0.4), x, y + 0.45, -1.6, false)); return m;
      });
      /* a little table with a lamp and books (decoration) */
      scene.add(mesh(T, rbox(T, 2.4, 0.2, 1.2), clay(T, 0x7a5233), 5.8, 1.6, -0.6)); [[4.8, -0.2], [6.8, -0.2], [4.8, -1], [6.8, -1]].forEach(([x, z]) => scene.add(mesh(T, new T.CylinderGeometry(0.08, 0.08, 1.5, 8), clay(T, 0x5a3a22), x, 0.75, z)));
      [[0xd8473e, 0], [0x3f8fd1, 0.28], [0x5fa053, 0.56]].forEach(([c, dx]) => scene.add(mesh(T, rbox(T, 0.25, 0.8, 0.6), clay(T, c), 5.2 + dx, 2.1, -0.6)));
      const bulb = mesh(T, new T.SphereGeometry(0.3, 14, 12), new T.MeshBasicMaterial({ color: 0xffd58a }), 6.4, 2.4, -0.6, false); scene.add(bulb);
      const home = { pos: new T.Vector3(0, 4.4, 9.5), look: new T.Vector3(-0.6, 2.9, -1.5) }; const camT = { pos: home.pos.clone(), look: home.look.clone() }; const camLook = home.look.clone(); cam.position.copy(home.pos);
      let shake = 0, openT = -1, lift = -1;
      const resize = () => { const w = el.clientWidth || 600, h = el.clientHeight || 340; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      resize(); const ro = new ResizeObserver(resize); ro.observe(el);
      const ray = new T.Raycaster(); const v2 = new T.Vector2();
      const click = (e: PointerEvent) => { const b = r.domElement.getBoundingClientRect(); v2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v2, cam); const hit = ray.intersectObjects(notes)[0]; if (hit) pk.current(hit.object.userData.i); };
      r.domElement.addEventListener('pointerup', click);
      let t0 = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; const t = now / 1000; const k = still ? 1 : 1 - Math.pow(0.04, dt);
        cam.position.lerp(camT.pos, k); camLook.lerp(camT.look, k); cam.lookAt(camLook);
        notes.forEach(m => { const on = m.userData.i === lift; const target = on ? 0.6 : 0; m.position.z += ((m.userData.base.z + target) - m.position.z) * k; m.scale.setScalar(1 + (on ? 0.25 : 0) * (m.position.z - m.userData.base.z) / 0.6); });
        if (shake > 0) { shake = Math.max(0, shake - dt); lock.rotation.z = Math.sin(shake * 60) * 0.25 * shake; }
        if (openT >= 0) { openT = Math.min(1.6, openT + dt); const u = Math.min(1, openT / 1.2); hinge.rotation.y = -(1 - Math.pow(1 - u, 3)) * 1.75; lock.position.y = Math.max(0.3, 2.75 - openT * openT * 4); lock.rotation.z = openT * 2; lamp.intensity = 40 + u * 30; }
        if (!still) { bulb.material.color.setHSL(0.1, 1, 0.72 + Math.sin(t * 5) * 0.03); }
        r.render(scene, cam); raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      api.current = {
        peek(i: number) { lift = i; if (i >= 0 && notes[i]) { const p = notes[i].userData.base; camT.pos.set(p.x + 1.2, p.y + 0.3, 4.2); camT.look.set(p.x, p.y, -1.6); } else { camT.pos.copy(home.pos); camT.look.copy(home.look); } },
        seen(s: Record<number, boolean>) { notes.forEach(m => { const on = !!s[m.userData.i]; if (on !== m.userData.seen) { m.userData.seen = on; m.material.map.dispose(); m.material.map = noteTex(T, String(m.userData.i + 1), on); m.material.needsUpdate = true; } }); },
        state(st: string) { if (st === 'wrong') shake = 0.8; if (st === 'open' && openT < 0) { openT = 0; camT.pos.set(1.5, 3.6, 7.5); camT.look.set(2.4, 2.6, -2); } if (st === '' && openT >= 0) { openT = -1; hinge.rotation.y = 0; lock.position.y = 2.75; lock.rotation.z = 0; lamp.intensity = 40; camT.pos.copy(home.pos); camT.look.copy(home.look); } },
        dispose() { cancelAnimationFrame(raf); ro.disconnect(); r.domElement.removeEventListener('pointerup', click); scene.traverse((o: any) => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); }); r.dispose(); r.domElement.remove(); },
      };
      api.current.seen(seen); api.current.peek(peek); api.current.state(state);
    }).catch(() => setErr('The 3D room could not load (no internet?). The classic view still works.'));
    return () => { dead = true; api.current?.dispose(); api.current = null; };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { api.current?.peek(peek); }, [peek]);
  useEffect(() => { api.current?.seen(seen); }, [seen]);
  useEffect(() => { api.current?.state(state); }, [state]);
  return (
    <div className="mw3 es3" ref={host} role="img" aria-label="A locked room. Clue notes are pinned on a cork board next to the door.">
      {peek >= 0 && clue && <p className="es3-card">📜 {clue}</p>}
      {err && <p className="u-msg">{err}</p>}
    </div>
  );
}
