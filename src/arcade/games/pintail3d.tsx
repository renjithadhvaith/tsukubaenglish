// @ts-nocheck -- checked by pintail3d.test.tsx; three.js scene code
/* 🐈‍⬛ Pin the Tail — 3D view (Dec 2026). A cosy purple party room seen from behind the class:
   - a 7 × 7 carpet of tiles, fairy lights on the walls, floating balloons
   - our own 3D black cat (no tail!) sitting on the target tile, breathing, ears twitching, glowing eyes
   - glowing jack-o'-lanterns as obstacles (they wobble when bumped)
   - the blindfolded MOVER: a little kid with a red blindfold holding the tail, a yellow arrow on the floor shows
     where they face; they spin 3 times at the start, hop from tile to tile, and turn smoothly
   - while the mover moves the room goes dark (spotlight on the mover only), like the 2D board hiding
   - "Pin it!": the tail flies in an arc to the cat, sticks on and wags, the cat jumps, confetti rains, camera zooms
   three.js (MIT) is loaded from a CDN only when this view opens, like 🚲 Tsukuba 3D Ride. Our own models (no files). */
import { useEffect, useRef, useState } from 'react';

const THREE_URLS = ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://unpkg.com/three@0.170.0/build/three.module.min.js'];
let threeP: Promise<any> | null = null;
export function loadThree(): Promise<any> {
  if (!threeP) threeP = (async () => {
    for (const u of THREE_URLS) { try { const url = u; return await import(/* @vite-ignore */ url); } catch { /* next CDN */ } }
    threeP = null; throw new Error('3D library did not load');
  })();
  return threeP;
}
const lowEnd = () => { try { const n: any = navigator; return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; } catch { return false; } };
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export type PinView = { G: number; me: { r: number; c: number; d: number }; target: { r: number; c: number }; pumpkins: Set<number>; phase: 'ready' | 'spin' | 'move' | 'pinned'; blind: boolean; round: number; bumpKey: number; hit: number; dist: number };
const S = 1.25; // tile size
export const cellPos = (G: number, r: number, c: number) => [(c - (G - 1) / 2) * S, (r - (G - 1) / 2) * S];
/** model faces +z; up (row −1) is −z */
export const faceYaw = (d: number) => [Math.PI, Math.PI / 2, 0, -Math.PI / 2][d];

function build(T: any, host: HTMLElement, low: boolean) {
  const W = () => Math.max(1, host.clientWidth), H = () => Math.max(1, host.clientHeight);
  const renderer = new T.WebGLRenderer({ antialias: !low, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.75)); renderer.setSize(W(), H());
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.shadowMap.enabled = !low; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.domElement.className = 'pt3-canvas'; host.appendChild(renderer.domElement);
  const scene = new T.Scene(); scene.background = new T.Color(0x2b2045); scene.fog = new T.Fog(0x2b2045, 14, 26);
  const camera = new T.PerspectiveCamera(42, W() / H(), 0.1, 100); camera.position.set(0, 8.2, 8.6); camera.lookAt(0, 0, 0.3);
  const geos: any[] = []; const mats: any[] = [];
  const M = (o: any) => { const m = new T.MeshStandardMaterial({ roughness: .55, metalness: 0, ...o }); mats.push(m); return m; };
  const mesh = (g: any, m: any, x = 0, y = 0, z = 0, parent: any = scene) => { geos.push(g); const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !low; o.receiveShadow = !low; parent.add(o); return o; };
  /* lights */
  const hemi = new T.HemisphereLight(0xd9ccff, 0x3a2a55, 1.1); scene.add(hemi);
  const key = new T.DirectionalLight(0xfff1dd, 1.6); key.position.set(4, 10, 6); key.castShadow = !low; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); scene.add(key);
  const spot = new T.SpotLight(0xfff4c2, 0, 9, 0.42, 0.6, 1.2); spot.position.set(0, 6, 0); scene.add(spot); scene.add(spot.target);
  /* room: floor, walls with fairy lights */
  mesh(new T.BoxGeometry(14, .2, 14), M({ color: 0x3b2d5e }), 0, -.11, 0);
  const wallM = M({ color: 0x4a3a78 });
  mesh(new T.BoxGeometry(14, 4, .2), wallM, 0, 2, -6.2); mesh(new T.BoxGeometry(.2, 4, 14), wallM, -6.6, 2, 0); mesh(new T.BoxGeometry(.2, 4, 14), wallM, 6.6, 2, 0);
  const bulbs: any[] = []; const bulbG = new T.SphereGeometry(.09, 10, 8); geos.push(bulbG);
  const bulbCols = [0xff6b9d, 0xffd84d, 0x6ee7ff, 0x9dff8a, 0xc49bff];
  for (let i = 0; i < 26; i++) { const m = new T.MeshBasicMaterial({ color: bulbCols[i % 5] }); mats.push(m); const b = new T.Mesh(bulbG, m); b.position.set(-6.3 + i * .5, 3.1 + Math.sin(i * .9) * .18, -6.05); scene.add(b); bulbs.push(b); }
  /* balloons */
  const balloons: any[] = []; const balG = new T.SphereGeometry(.32, 18, 14); geos.push(balG);
  [[-5.4, 2.4, -4.6, 0xff6b9d], [5.2, 2.8, -4.2, 0x6ee7ff], [-5.2, 2.1, 1.5, 0xffd84d], [5.4, 2.3, 2, 0xc49bff]].forEach(([x, y, z, c]) => { const b = mesh(balG, M({ color: c, roughness: .25 }), x, y, z); b.scale.set(1, 1.18, 1); balloons.push(b); });
  /* board tiles */
  const tileG = new T.BoxGeometry(S * .94, .12, S * .94); geos.push(tileG);
  const tA = M({ color: 0x5b4a92 }), tB = M({ color: 0x4f4084 });
  const tiles: any[] = [];
  const group = new T.Group(); scene.add(group);
  /* the target X */
  const xM = new T.MeshBasicMaterial({ color: 0xff4d6d }); mats.push(xM); const xG = new T.BoxGeometry(.6, .03, .1); geos.push(xG);
  const X = new T.Group(); const x1 = new T.Mesh(xG, xM); x1.rotation.y = Math.PI / 4; const x2 = new T.Mesh(xG, xM); x2.rotation.y = -Math.PI / 4; X.add(x1, x2); scene.add(X);
  /* 🐈‍⬛ the cat (faces +z, stump at the back right) */
  const cat = new T.Group(); scene.add(cat);
  const fur = M({ color: 0x1f1b33, roughness: .8 }), edge = M({ color: 0x6a61a8 }), eyeM = new T.MeshBasicMaterial({ color: 0xffd84d }); mats.push(eyeM);
  const pupilM = M({ color: 0x111111 }), pink = M({ color: 0xff8fb1 }), earIn = M({ color: 0x7c5a8e });
  const body = mesh(new T.SphereGeometry(.42, 24, 18), fur, 0, .42, 0, cat); body.scale.set(1, .95, 1.1);
  const head = new T.Group(); head.position.set(0, .95, .18); cat.add(head);
  mesh(new T.SphereGeometry(.32, 24, 18), fur, 0, 0, 0, head);
  const earG = new T.ConeGeometry(.12, .26, 4); geos.push(earG);
  const earL = mesh(earG, fur, -.17, .3, 0, head); earL.rotation.z = .3; const earR = mesh(earG, fur, .17, .3, 0, head); earR.rotation.z = -.3;
  const inG = new T.ConeGeometry(.06, .14, 4); geos.push(inG); mesh(inG, earIn, -.16, .28, .05, head).rotation.z = .3; mesh(inG, earIn, .16, .28, .05, head).rotation.z = -.3;
  const eyeG = new T.SphereGeometry(.075, 14, 10); geos.push(eyeG);
  const eyeL = mesh(eyeG, eyeM, -.12, .05, .27, head), eyeR = mesh(eyeG, eyeM, .12, .05, .27, head);
  const pupG = new T.BoxGeometry(.025, .1, .02); geos.push(pupG); mesh(pupG, pupilM, -.12, .05, .345, head); mesh(pupG, pupilM, .12, .05, .345, head);
  mesh(new T.SphereGeometry(.035, 8, 6), pink, 0, -.06, .31, head);
  const pawG = new T.SphereGeometry(.12, 12, 10); geos.push(pawG); mesh(pawG, fur, -.18, .08, .3, cat).scale.set(1, .6, 1.3); mesh(pawG, fur, .18, .08, .3, cat).scale.set(1, .6, 1.3);
  const stump = mesh(new T.SphereGeometry(.08, 10, 8), fur, .42, .3, -.12, cat); /* on the side, so the class sees the tail */
  /* the tail: a curved tube (made once, shared by the mover's hand and the flying tail) */
  const tailCurve = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(.12, .18, -.18), new T.Vector3(.05, .5, -.32), new T.Vector3(.18, .78, -.28)]);
  const tailG = new T.TubeGeometry(tailCurve, 24, .055, 8, false); geos.push(tailG);
  const tail = new T.Mesh(tailG, fur); tail.castShadow = !low; scene.add(tail);
  const tailTip = mesh(new T.SphereGeometry(.06, 10, 8), fur, .18, .78, -.28, tail);
  /* 🎃 pumpkins */
  const pumpkinTpl = (() => { const g = new T.Group(); const orange = M({ color: 0xff8c1a, roughness: .5, emissive: 0x7a2e00, emissiveIntensity: .45 });
    const lobe = new T.SphereGeometry(.3, 16, 12); geos.push(lobe);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const m = new T.Mesh(lobe, orange); m.position.set(Math.cos(a) * .1, .26, Math.sin(a) * .1); m.scale.set(.75, .82, .75); m.castShadow = !low; g.add(m); }
    const stem = new T.Mesh(new T.CylinderGeometry(.04, .06, .16, 8), M({ color: 0x3f8f3a })); geos.push(stem.geometry); stem.position.y = .58; g.add(stem);
    const glow = new T.MeshBasicMaterial({ color: 0xffe066 }); mats.push(glow); const eye = new T.ConeGeometry(.06, .08, 3); geos.push(eye);
    [[-.1, .32], [.1, .32]].forEach(([x, y]) => { const e = new T.Mesh(eye, glow); e.position.set(x, y, .33); e.rotation.x = Math.PI / 2; g.add(e); });
    const mouth = new T.Mesh(new T.BoxGeometry(.2, .04, .02), glow); geos.push(mouth.geometry); mouth.position.set(0, .2, .34); g.add(mouth);
    return g; })();
  let pumpkins: any[] = [];
  /* 🧒 the mover: kid with a blindfold, holding the tail */
  const kid = new T.Group(); scene.add(kid); const kidInner = new T.Group(); kid.add(kidInner);
  const shirt = M({ color: 0x3fa7ff }), skin = M({ color: 0xffd8a8 }), red = M({ color: 0xe8454b }), hair = M({ color: 0x3b2a20 });
  mesh(new T.CylinderGeometry(.2, .26, .5, 16), shirt, 0, .35, 0, kidInner);
  mesh(new T.SphereGeometry(.22, 20, 16), skin, 0, .82, 0, kidInner);
  mesh(new T.SphereGeometry(.23, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, .86, -.02, kidInner);
  const band = mesh(new T.TorusGeometry(.215, .045, 8, 24), red, 0, .84, 0, kidInner); band.rotation.x = Math.PI / 2;
  mesh(new T.BoxGeometry(.1, .14, .03), red, .1, .78, -.22, kidInner).rotation.z = .4;
  const armG = new T.CapsuleGeometry(.06, .26, 4, 8); geos.push(armG);
  const armL = mesh(armG, skin, -.26, .45, .12, kidInner); armL.rotation.x = -1.1; const armR = mesh(armG, skin, .26, .45, .12, kidInner); armR.rotation.x = -1.1;
  const legG = new T.CapsuleGeometry(.07, .16, 4, 8); geos.push(legG);
  const legL = mesh(legG, M({ color: 0x2b3a67 }), -.1, .1, 0, kidInner), legR = mesh(legG, M({ color: 0x2b3a67 }), .1, .1, 0, kidInner);
  const held = new T.Mesh(tailG, fur); held.position.set(.26, .42, .32); held.rotation.set(-1.2, 0, .3); held.scale.setScalar(.85); kidInner.add(held);
  /* arrow on the floor in front of the mover */
  const arrowM = new T.MeshBasicMaterial({ color: 0xffd84d, transparent: true, opacity: .95 }); mats.push(arrowM);
  const arrow = new T.Group(); const cone = new T.Mesh(new T.ConeGeometry(.2, .36, 3), arrowM); geos.push(cone.geometry); cone.rotation.x = Math.PI / 2; cone.position.z = .62; arrow.add(cone);
  const ring = new T.Mesh(new T.RingGeometry(.42, .5, 32), arrowM); geos.push(ring.geometry); ring.rotation.x = -Math.PI / 2; arrow.add(ring); arrow.position.y = .08; kid.add(arrow);
  /* confetti */
  const confG = new T.PlaneGeometry(.08, .12); geos.push(confG); let confetti: any[] = [];
  return { T, renderer, scene, camera, group, tiles, tileG, tA, tB, mesh, M, geos, mats, X, cat, head, earL, earR, eyeL, eyeR, body, stump, tail, tailTip, pumpkinTpl, get pumpkins() { return pumpkins; }, set pumpkins(v) { pumpkins = v; },
    kid, kidInner, armL, armR, legL, legR, held, arrow, bulbs, balloons, hemi, key, spot, confG, get confetti() { return confetti; }, set confetti(v) { confetti = v; }, W, H, low };
}

export function PinTail3D(props: PinView & { onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null); const api = useRef<any>(null); const P = useRef(props); P.current = props;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true; let raf = 0; let ro: any = null;
    loadThree().then(T => {
      if (!alive || !host.current) return;
      let A: any; try { A = build(T, host.current, lowEnd()); } catch { props.onFail(); return; }
      api.current = A; setReady(true);
      const st = { x: 0, z: 0, yaw: 0, hop: 0, spin: 0, tailT: -1, tailFrom: null as any, shake: 0, zoom: 0, catJump: 0, lastRound: -1, lastBump: 0, lastPhase: '', dark: 0, wobble: new Map<any, number>() };
      const layout = () => {
        const p = P.current; const { G } = p;
        // tiles (rebuilt only when the size changes)
        if (A.tiles.length !== G * G) { A.tiles.forEach((t: any) => A.group.remove(t)); A.tiles.length = 0;
          for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) { const [x, z] = cellPos(G, r, c); const t = new T.Mesh(A.tileG, (r + c) % 2 ? A.tA : A.tB); t.position.set(x, 0, z); t.receiveShadow = !A.low; A.group.add(t); A.tiles.push(t); } }
        const [tx, tz] = cellPos(G, p.target.r, p.target.c);
        A.cat.position.set(tx, .06, tz); A.cat.rotation.y = 0;
        A.X.position.set(tx + .5, .09, tz - .12);
        A.pumpkins.forEach((m: any) => A.scene.remove(m)); A.pumpkins = [];
        p.pumpkins.forEach((i: number) => { const r = Math.floor(i / G), c = i % G; const [x, z] = cellPos(G, r, c); const m = A.pumpkinTpl.clone(); m.position.set(x, .06, z); m.rotation.y = Math.random() * .6 - .3; m.userData.cell = i; A.scene.add(m); A.pumpkins.push(m); });
        const [mx, mz] = cellPos(G, p.me.r, p.me.c); st.x = mx; st.z = mz; st.yaw = faceYaw(p.me.d); st.tailT = -1; st.catJump = 0; st.zoom = 0;
        A.tail.visible = false; A.held.visible = true;
      };
      layout();
      const onResize = () => { A.renderer.setSize(A.W(), A.H()); A.camera.aspect = A.W() / A.H(); A.camera.updateProjectionMatrix(); };
      try { ro = new ResizeObserver(onResize); ro.observe(host.current); } catch { window.addEventListener('resize', onResize); }
      const still = reduced(); let t0 = performance.now(); const tmpV = new T.Vector3();
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - t0) / 1000); t0 = now; const t = now / 1000; const p = P.current;
        if (p.round !== st.lastRound) { st.lastRound = p.round; layout(); }
        if (p.bumpKey !== st.lastBump) { st.lastBump = p.bumpKey; st.shake = .35; A.pumpkins.forEach((m: any) => { if (m.userData.cell === p.hit) st.wobble.set(m, .8); }); }
        if (p.phase !== st.lastPhase) { if (p.phase === 'spin') st.spin = Math.PI * 6; if (p.phase === 'pinned') { const hp = new T.Vector3(); A.held.getWorldPosition(hp); st.tailFrom = hp; st.tailT = 0; A.held.visible = false; A.tail.visible = true; } st.lastPhase = p.phase; }
        /* mover: glide + hop between tiles, turn the short way */
        const [gx, gz] = cellPos(p.G, p.me.r, p.me.c); const dx = gx - st.x, dz = gz - st.z; const dist = Math.hypot(dx, dz);
        const k = Math.min(1, dt * 9); st.x += dx * k; st.z += dz * k;
        const hop = dist > .02 ? Math.sin(Math.min(1, dist / S) * Math.PI) * .28 : 0;
        let dy = faceYaw(p.me.d) - st.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; st.yaw += dy * Math.min(1, dt * 10);
        if (st.spin > 0) { const s = Math.min(st.spin, dt * 14); st.spin -= s; A.kidInner.rotation.y += s; } else A.kidInner.rotation.y *= .8;
        A.kid.position.set(st.x, hop, st.z); A.kid.rotation.y = st.yaw;
        const walk = dist > .02 ? Math.sin(t * 22) * .5 : 0; A.legL.rotation.x = walk; A.legR.rotation.x = -walk;
        A.armL.rotation.x = -1.1 + (still ? 0 : Math.sin(t * 3) * .08); A.armR.rotation.x = -1.1 - (still ? 0 : Math.sin(t * 3) * .08);
        A.arrow.visible = p.phase === 'move'; A.arrow.children[0].position.z = .62 + (still ? 0 : Math.sin(t * 5) * .05);
        /* cat idle: breathing, ears, eyes blink */
        A.body.scale.y = .95 + (still ? 0 : Math.sin(t * 2.2) * .02); A.earL.rotation.z = .3 + (Math.sin(t * 7) > .97 ? .25 : 0); A.earR.rotation.z = -.3 - (Math.sin(t * 6.3 + 1) > .97 ? .25 : 0);
        const blink = (t % 3.7) < .12 ? .1 : 1; A.eyeL.scale.y = blink; A.eyeR.scale.y = blink;
        A.head.rotation.z = p.phase === 'pinned' ? Math.sin(t * 8) * .12 : Math.sin(t * .8) * .06;
        if (p.phase !== 'pinned') A.cat.rotation.z = Math.sin(t * 1.5) * .02;
        /* X pulses until the tail is on */
        A.X.visible = p.phase !== 'pinned'; const xs = 1 + (still ? 0 : Math.sin(t * 4) * .12); A.X.scale.set(xs, 1, xs);
        /* pumpkins: gentle bob + wobble when hit */
        A.pumpkins.forEach((m: any, i: number) => { const w = st.wobble.get(m) || 0; m.rotation.z = Math.sin(t * 30) * w * .3; if (w > 0) st.wobble.set(m, Math.max(0, w - dt * 1.6)); m.position.y = .06 + (still ? 0 : Math.sin(t * 2 + i) * .02); });
        /* the tail flies in an arc to the stump, sticks, wags; the cat jumps; confetti */
        if (st.tailT >= 0) {
          const stumpW = new T.Vector3(); A.stump.getWorldPosition(stumpW);
          if (st.tailT < 1) { st.tailT = Math.min(1, st.tailT + dt * (p.dist === 0 ? 2.2 : 1.1)); const e = 1 - Math.pow(1 - st.tailT, 3);
            tmpV.lerpVectors(st.tailFrom, stumpW, e); tmpV.y += Math.sin(e * Math.PI) * 1.6; A.tail.position.copy(tmpV); A.tail.rotation.set(0, -Math.PI / 2 + (1 - e) * Math.PI * 4, (1 - e) * 1.2);
            if (st.tailT >= 1) { st.catJump = 1; st.zoom = 1; for (let i = 0; i < (p.dist > 2 ? 0 : A.low ? 40 : 90); i++) { const m = new T.MeshBasicMaterial({ color: [0xff6b9d, 0xffd84d, 0x6ee7ff, 0x9dff8a, 0xc49bff][i % 5], side: T.DoubleSide }); A.mats.push(m); const c = new T.Mesh(A.confG, m);
              c.position.set(stumpW.x + (Math.random() - .5) * 1.5, 3 + Math.random() * 2, stumpW.z + (Math.random() - .5) * 1.5); c.userData.v = new T.Vector3((Math.random() - .5) * 1.5, -1 - Math.random(), (Math.random() - .5) * 1.5); c.userData.s = Math.random() * 8; A.scene.add(c); A.confetti.push(c); } } }
          else { A.tail.position.copy(stumpW); A.tail.rotation.set(0, -Math.PI / 2 + Math.sin(t * 9) * .35, 0); }
        }
        if (st.catJump > 0) { st.catJump = Math.max(0, st.catJump - dt * .9); A.cat.position.y = .06 + Math.abs(Math.sin((1 - st.catJump) * Math.PI * 3)) * .45 * st.catJump; }
        A.confetti = A.confetti.filter((c: any) => { c.position.addScaledVector(c.userData.v, dt); c.rotation.x += dt * c.userData.s; c.rotation.y += dt * 3; if (c.position.y < 0) { A.scene.remove(c); return false; } return true; });
        /* dark room while the mover is blind: only a spotlight on the mover; the cat and pumpkins disappear */
        st.dark += ((p.blind ? 1 : 0) - st.dark) * Math.min(1, dt * 4);
        A.hemi.intensity = 1.1 * (1 - st.dark * .85); A.key.intensity = 1.6 * (1 - st.dark * .9); A.spot.intensity = 30 * st.dark;
        A.spot.position.set(st.x, 6, st.z); A.spot.target.position.set(st.x, 0, st.z);
        A.cat.visible = st.dark < .6; A.X.visible = A.X.visible && st.dark < .6; A.pumpkins.forEach((m: any) => { m.visible = st.dark < .6; });
        A.bulbs.forEach((b: any, i: number) => { b.scale.setScalar(.8 + (still ? .2 : Math.max(0, Math.sin(t * 3 + i)) * .5)); });
        A.balloons.forEach((b: any, i: number) => { b.position.y += still ? 0 : Math.sin(t * 1.2 + i) * .002; });
        /* camera: behind the class, follows a little; zooms to the cat when pinned; shakes on bumps */
        st.zoom = Math.max(0, st.zoom - dt * .25);
        const fx = st.zoom > 0 ? A.cat.position.x : st.x * .25, fz = st.zoom > 0 ? A.cat.position.z : st.z * .2;
        const cx = fx * (st.zoom > 0 ? .6 : 1), cz = (st.zoom > 0 ? fz + 4.5 : 8.6 + fz), cy = st.zoom > 0 ? 4.2 : 8.2;
        A.camera.position.x += (cx - A.camera.position.x) * Math.min(1, dt * 2.5); A.camera.position.y += (cy - A.camera.position.y) * Math.min(1, dt * 2.5); A.camera.position.z += (cz - A.camera.position.z) * Math.min(1, dt * 2.5);
        if (st.shake > 0) { st.shake = Math.max(0, st.shake - dt); A.camera.position.x += (Math.random() - .5) * st.shake * .5; A.camera.position.y += (Math.random() - .5) * st.shake * .3; }
        A.camera.lookAt(fx * (st.zoom > 0 ? 1 : .6), .3, st.zoom > 0 ? fz : fz * .5 + .3);
        A.renderer.render(A.scene, A.camera);
      };
      raf = requestAnimationFrame(loop);
    }).catch(() => { if (alive) props.onFail(); });
    return () => {
      alive = false; cancelAnimationFrame(raf); try { ro?.disconnect(); } catch { /* ignore */ }
      const A = api.current; if (A) { try { A.geos.forEach((g: any) => g.dispose()); A.mats.forEach((m: any) => m.dispose()); A.renderer.dispose(); A.renderer.domElement.remove(); } catch { /* ignore */ } }
      api.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="pt3-host" ref={host}>{!ready && <div className="pt3-load">🐈‍⬛ Building the party room…</div>}</div>;
}
