/* 🚂 Little Number World — 3D Clay Little Number Train (1–10 Colourful Coaches)
   - Cute, friendly 3D clay locomotive with chimney steam puffs, headlamp & smiling face
   - Up to 10 clearly separated, distinctly coloured coaches connected by couplings
   - Large, crisp high-contrast numbers (1–10) rendered onto each 3D coach via CanvasTexture
   - Gentle unified chug-chug motion, rotating wheels, tap-to-bounce + Kokoro number speech
   - Smooth camera pan (◀ / ▶) when 5–10 coaches are active so coaches stay large on phones/tablets
   - Automatic & toggleable 2D Clay Train fallback with full GPU/listener cleanup
   21 Nov 2026:
   - 📐 the camera fits the whole train to the screen's shape (a phone turned sideways shows every coach);
     ◀ ▶ pan buttons only appear when 10 coaches really do not fit (a phone held upright)
   - 🎉 all coaches in order → "Choo-choo!": the train runs off the left of the screen and comes back in from the
     right, round and round, with big steam puffs, swaying coaches and a whistle each lap, then parks again
   - 👆 tap an empty coach first (it glows, with a bouncing arrow), then its number in the tray — or the other way round
   - 😊 the engine has a smile, rosy cheeks and blinks */

import React, { useEffect, useRef, useState } from 'react';
import { loadThree, lowEnd } from './ride3d';
import { makeKit, still, type ClayKit } from '../components/island/kit';
import { coachColorFor, type TrainState } from './numberWorldEngine';
import { nwSfx } from './numberWorldSfx';

export interface NumberTrain3DProps {
  train: TrainState;
  celebrating?: boolean;
  force2D?: boolean;
  /** Called when the child taps a filled coach (speaks number + bounces) */
  onCoachTap?: (num: number, slotIdx: number) => void;
  /** Called when the child taps or drops a piece onto an empty coach slot */
  onSlotPlace?: (slotIdx: number, directNum?: number) => void;
  /** the empty coach the child tapped first (glows until a number is chosen) */
  selectedSlot?: number | null;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

function makeNumberTexture(T: any, label: string, bgHex: string, textHex: string, isEmpty: boolean): any {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Coach panel fill
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);

    // Crisp rounded white inner badge for ultra-clear toddler readability
    ctx.beginPath();
    ctx.roundRect(22, 22, 212, 212, 42);
    ctx.fillStyle = isEmpty ? '#FFF9E6' : 'rgba(255, 255, 255, 0.94)';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = isEmpty ? '#F0A830' : bgHex;
    if (isEmpty) ctx.setLineDash([16, 12]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Large bold Fredoka-style numeral
    ctx.fillStyle = isEmpty ? '#C47B0A' : bgHex === '#FFD23F' ? '#1E2A3A' : bgHex;
    if (!isEmpty && textHex === '#1E2A3A') {
      ctx.fillStyle = '#1E2A3A';
    }
    ctx.font = label.length >= 2 ? '900 132px Fredoka, Nunito, sans-serif' : '900 156px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 134);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildLocomotive(T: any, kit: ClayKit): { group: any; wheels: any[]; puffs: any[]; eyes: any[] } {
  const g = new T.Group();
  const wheels: any[] = [];
  const puffs: any[] = [];

  // Chassis base
  kit.mesh(new T.BoxGeometry(2.45, 0.34, 1.38), kit.M(0x28364a), 0, 0.42, 0, g);
  // Friendly red clay boiler (horizontal cylinder facing -X)
  const boiler = kit.mesh(new T.CylinderGeometry(0.56, 0.56, 1.45, 16), kit.M(0xe63946), -0.35, 1.05, 0, g);
  boiler.rotation.z = Math.PI / 2;
  // Golden front cap & warm glowing headlamp
  const cap = kit.mesh(new T.CylinderGeometry(0.58, 0.58, 0.14, 16), kit.M(0xffd23f), -1.08, 1.05, 0, g);
  cap.rotation.z = Math.PI / 2;
  kit.mesh(new T.SphereGeometry(0.22, 12, 10), kit.M(0xfff4b0, 0x665500), -1.16, 1.18, 0, g);
  // Cute friendly eyes on the front face
  const eyes = [
    kit.mesh(new T.SphereGeometry(0.09, 10, 8), kit.M(0x1e2a3a), -1.17, 1.06, 0.22, g),
    kit.mesh(new T.SphereGeometry(0.09, 10, 8), kit.M(0x1e2a3a), -1.17, 1.06, -0.22, g),
  ];
  /* a smile and rosy cheeks on the face (it looks along -X, so the face is the YZ plane) */
  const smile = kit.mesh(new T.TorusGeometry(0.16, 0.035, 8, 16, Math.PI), kit.M(0x1e2a3a), -1.17, 0.9, 0, g);
  smile.rotation.y = Math.PI / 2; smile.rotation.z = Math.PI;
  for (const z of [0.36, -0.36]) kit.mesh(new T.SphereGeometry(0.075, 8, 8), kit.M(0xff8fa3), -1.15, 0.92, z, g).scale.set(0.5, 0.8, 1);
  // Bright yellow cowcatcher bumper
  const bumper = kit.mesh(new T.ConeGeometry(0.55, 0.55, 4), kit.M(0xffbe3b), -1.36, 0.38, 0, g);
  bumper.rotation.z = Math.PI / 2;
  bumper.rotation.x = Math.PI / 4;

  // Blue clay driver's cab + sunny roof
  kit.mesh(new T.BoxGeometry(1.05, 1.32, 1.32), kit.M(0x2b6cb0), 0.65, 1.24, 0, g);
  kit.mesh(new T.BoxGeometry(1.24, 0.22, 1.48), kit.M(0xffd23f), 0.65, 1.96, 0, g);
  // Cab window (cream)
  kit.mesh(new T.BoxGeometry(0.55, 0.52, 1.36), kit.M(0xe8f6ff), 0.65, 1.4, 0, g);

  // Cute chunky chimney + 3 animated clay steam puffs
  kit.mesh(new T.CylinderGeometry(0.22, 0.15, 0.62, 10), kit.M(0x28364a), -0.7, 1.78, 0, g);
  kit.mesh(new T.TorusGeometry(0.22, 0.06, 8, 12), kit.M(0xffd23f), -0.7, 2.08, 0, g).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const p = kit.mesh(new T.SphereGeometry(0.2 + (i % 3) * 0.06, 10, 8), kit.M(0xffffff), -0.7 + i * 0.25, 2.45 + i * 0.38, 0, g);
    puffs.push(p);
  }

  // Wheels (2 pairs)
  const wheelXs = [-0.72, 0.62];
  for (const wx of wheelXs) {
    for (const wz of [-0.72, 0.72]) {
      const wGroup = new T.Group();
      wGroup.position.set(wx, 0.34, wz);
      const tire = kit.mesh(new T.CylinderGeometry(0.34, 0.34, 0.16, 14), kit.M(0x2d3748), 0, 0, 0, wGroup);
      tire.rotation.x = Math.PI / 2;
      const hub = kit.mesh(new T.CylinderGeometry(0.15, 0.15, 0.19, 10), kit.M(0xffd23f), 0, 0, 0, wGroup);
      hub.rotation.x = Math.PI / 2;
      g.add(wGroup);
      wheels.push(wGroup);
    }
  }

  return { group: g, wheels, puffs, eyes };
}

function buildCoach(
  T: any,
  kit: ClayKit,
  num: number | null,
  expectedNum: number,
  textures: any[],
): { group: any; wheels: any[] } {
  const g = new T.Group();
  const wheels: any[] = [];
  const col = coachColorFor(num ?? expectedNum);
  const isEmpty = num === null;

  // Coupling bar on left (-X) connecting to locomotive or previous coach
  kit.mesh(new T.CylinderGeometry(0.08, 0.08, 0.56, 8), kit.M(0x3a4a5e), -1.14, 0.42, 0, g).rotation.z = Math.PI / 2;
  kit.mesh(new T.SphereGeometry(0.11, 8, 8), kit.M(0x28364a), -1.38, 0.42, 0, g);

  // Coach chassis
  kit.mesh(new T.BoxGeometry(1.86, 0.24, 1.24), kit.M(0x2f3e52), 0, 0.36, 0, g);

  // Main colourful clay body
  const bodyHex = isEmpty ? 0xfff3d1 : col.hex;
  kit.mesh(new T.BoxGeometry(1.76, 1.18, 1.18), kit.M(bodyHex), 0, 1.04, 0, g);

  // Cute rounded roof cap
  const roofHex = isEmpty ? 0xf3c86a : col.hex;
  kit.mesh(new T.BoxGeometry(1.9, 0.2, 1.32), kit.M(roofHex), 0, 1.68, 0, g);
  // Bright cream roof trim strip
  kit.mesh(new T.BoxGeometry(1.82, 0.09, 1.26), kit.M(0xfffdf7), 0, 1.56, 0, g);

  // Large high-contrast number badge on front-facing side (+Z)
  const tex = makeNumberTexture(T, isEmpty ? '?' : String(num), isEmpty ? '#FFF3D1' : col.css, col.textCss, isEmpty);
  textures.push(tex);
  const badgeMat = kit.keep(new T.MeshBasicMaterial({ map: tex }));
  kit.mesh(new T.PlaneGeometry(1.02, 1.02), badgeMat, 0, 1.04, 0.61, g);

  // 2 pairs of wheels
  for (const wx of [-0.54, 0.54]) {
    for (const wz of [-0.66, 0.66]) {
      const wGroup = new T.Group();
      wGroup.position.set(wx, 0.28, wz);
      const tire = kit.mesh(new T.CylinderGeometry(0.28, 0.28, 0.14, 14), kit.M(0x2d3748), 0, 0, 0, wGroup);
      tire.rotation.x = Math.PI / 2;
      const hub = kit.mesh(new T.CylinderGeometry(0.12, 0.12, 0.17, 10), kit.M(0xfffdf7), 0, 0, 0, wGroup);
      hub.rotation.x = Math.PI / 2;
      g.add(wGroup);
      wheels.push(wGroup);
    }
  }

  return { group: g, wheels };
}

export function NumberTrain3D({
  train,
  celebrating = false,
  force2D = false,
  onCoachTap,
  onSlotPlace,
  selectedSlot = null,
}: NumberTrain3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [bouncedIdx, setBouncedIdx] = useState<number | null>(null);
  const [panIndex, setPanIndex] = useState(0); // 0 = front (engine + coaches 1..5), 1 = back (coaches 6..10)
  const [needPan, setNeedPan] = useState(false); // only when the whole train cannot fit (phone held upright)
  const selRef = useRef<number | null>(selectedSlot);
  selRef.current = selectedSlot;

  const coachTapRef = useRef(onCoachTap);
  coachTapRef.current = onCoachTap;
  const slotPlaceRef = useRef(onSlotPlace);
  slotPlaceRef.current = onSlotPlace;
  const celebRef = useRef(celebrating);
  celebRef.current = celebrating;
  const panRef = useRef(panIndex);
  panRef.current = panIndex;

  // Reset pan to front when train length shrinks to <= 5
  useEffect(() => {
    if (train.length <= 5) setPanIndex(0);
  }, [train.length]);

  const shouldUse2D = Boolean(force2D || webglFailed);
  const trainKey = `${train.start}:${train.length}:${train.slots.map((s) => (s === null ? '_' : s)).join(',')}`;

  useEffect(() => {
    if (shouldUse2D) return;
    const host = hostRef.current;
    if (!host) return;
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setWebglFailed(true);
        return;
      }
    } catch {
      setWebglFailed(true);
      return;
    }

    let cancelled = false;
    let cleanupFn: (() => void) | null = null;

    void loadThree()
      .then((T) => {
        if (cancelled || !host) return;
        const reduced = still();
        const isLow = lowEnd();
        const renderer = new T.WebGLRenderer({
          antialias: !isLow,
          powerPreference: 'low-power',
          alpha: false,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLow ? 1 : 1.5));
        renderer.outputColorSpace = T.SRGBColorSpace;
        renderer.domElement.className = 'nw-canvas';
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        const scene = new T.Scene();
        scene.background = new T.Color(0xc9ecff);
        scene.fog = new T.Fog(0xc9ecff, 34, 72);

        const cam = new T.PerspectiveCamera(40, 16 / 9, 0.5, 120);
        const kit = makeKit(T, scene);
        const textures: any[] = [];

        const hemi = new T.HemisphereLight(0xffffff, 0x8cc97e, 1.3);
        scene.add(hemi);
        const sun = new T.DirectionalLight(0xfff7e6, 1.15);
        sun.position.set(10, 18, 14);
        scene.add(sun);

        // Long sunlit green meadow ground
        kit.mesh(new T.BoxGeometry(240, 2, 18), kit.M(0x8bd97c), 8, -1, 0); /* long: the joy run goes off screen */

        // Wooden toy train tracks (sleepers + twin rails)
        kit.mesh(new T.BoxGeometry(230, 0.08, 0.14), kit.M(0x8b6b4f), 8, 0.04, 0.62);
        kit.mesh(new T.BoxGeometry(230, 0.08, 0.14), kit.M(0x8b6b4f), 8, 0.04, -0.62);
        { /* sleepers: one shared geometry + material, drawn as a single instanced mesh */
          const n = Math.ceil(220 / 0.9);
          const sl = new T.InstancedMesh(kit.keep(new T.BoxGeometry(0.28, 0.06, 1.65)), kit.M(0xb88450), n);
          const m4 = new T.Matrix4();
          for (let k = 0; k < n; k++) { m4.makeTranslation(-102 + k * 0.9, 0.02, 0); sl.setMatrixAt(k, m4); }
          scene.add(sl);
        }

        // Decorative pastel clay trees & fluffy clouds behind track
        for (let tx = -46; tx <= 62; tx += 6) {
          kit.mesh(new T.CylinderGeometry(0.22, 0.28, 1.2, 7), kit.M(0x9a683a), tx, 0.6, -4.4);
          kit.mesh(kit.lumpy(new T.SphereGeometry(0.95, 10, 8), 0.1, tx * 3), kit.M(0x52b669), tx, 1.6, -4.4);
          kit.mesh(new T.SphereGeometry(0.85, 10, 8), kit.M(0xffffff), tx + 1.5, 5.2, -9);
          kit.mesh(new T.SphereGeometry(0.65, 10, 8), kit.M(0xffffff), tx + 2.2, 5.1, -9);
        }

        // Unified moving train root group so engine & all coaches move together naturally!
        const trainRoot = new T.Group();
        scene.add(trainRoot);

        const spacing = 2.38;
        const loco = buildLocomotive(T, kit);
        loco.group.position.set(-2.55, 0.04, 0);
        trainRoot.add(loco.group);

        const allWheels: any[] = [...loco.wheels];
        const coachEntries: Array<{ slotIdx: number; num: number | null; group: any; bounce: number }> = [];
        const pickables: any[] = [];

        train.slots.forEach((val, idx) => {
          const expected = train.start + idx;
          const built = buildCoach(T, kit, val, expected, textures);
          built.group.position.set(idx * spacing, 0.04, 0);
          built.group.traverse((child: any) => {
            if (child.isMesh) {
              child.userData.slotIdx = idx;
              child.userData.coachNum = val;
              pickables.push(child);
            }
          });
          trainRoot.add(built.group);
          allWheels.push(...built.wheels);
          coachEntries.push({ slotIdx: idx, num: val, group: built.group, bounce: 0 });
        });

        // 👆 the glowing marker over the coach the child tapped first (21 Nov 2026)
        const marker = new T.Group();
        const arrow = kit.mesh(new T.ConeGeometry(0.34, 0.6, 14), kit.M(0xffc400, 0x664400), 0, 0, 0, marker);
        arrow.rotation.z = Math.PI;
        const halo = kit.mesh(new T.TorusGeometry(1.05, 0.07, 8, 32), kit.keep(new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85 })), 0, -1.55, 0, marker);
        halo.rotation.x = Math.PI / 2;
        marker.visible = false;
        trainRoot.add(marker);

        // 📐 fit the camera to the screen's shape: the whole train when it fits, else the front or back half
        const TAN = Math.tan((40 / 2) * Math.PI / 180);
        const noseX = -3.95;
        const tailX = (train.length - 1) * spacing + 1.15;
        const fit = (xa: number, xb: number, aspect: number) => {
          const dW = ((xb - xa) / 2 + 0.7) / (TAN * aspect);
          const dH = 2.9 / TAN; /* the train is about 2.4 high; keep sky and track in view */
          const d = Math.max(dW, dH);
          return { cx: (xa + xb) / 2, cz: d, cy: 2.4 + d * 0.11 };
        };
        const MAX_FIT = 22; /* farther than this and the numbers get too small to read */
        const aspectNow = () => Math.max(0.4, (host.clientWidth || 640) / Math.max(1, host.clientHeight || 340));
        const panNeeded = () => train.length > 5 && fit(noseX, tailX, aspectNow()).cz > MAX_FIT;
        const computeCamGoal = () => {
          const a = aspectNow();
          if (!panNeeded()) return fit(noseX, tailX, a);
          return panRef.current === 1 ? fit(5 * spacing - 1.3, tailX, a) : fit(noseX, 4 * spacing + 1.15, a);
        };

        let curCamX = computeCamGoal().cx;
        let curCamZ = computeCamGoal().cz;
        let curCamY = computeCamGoal().cy;
        cam.position.set(curCamX, curCamY, curCamZ);
        cam.lookAt(curCamX, 1.05, 0);

        // Raycaster for tapping coaches or empty slots
        const raycaster = new T.Raycaster();
        const pointer = new T.Vector2();
        const onPointerDown = (ev: PointerEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, cam);
          const hits = raycaster.intersectObjects(pickables, false);
          if (!hits.length) return;
          const hit = hits[0]!.object;
          const slotIdx = hit.userData?.slotIdx;
          if (typeof slotIdx !== 'number') return;
          const entry = coachEntries[slotIdx];
          if (!entry) return;
          entry.bounce = 1;
          if (entry.num !== null) {
            coachTapRef.current?.(entry.num, slotIdx);
          } else {
            slotPlaceRef.current?.(slotIdx);
          }
        };
        renderer.domElement.addEventListener('pointerdown', onPointerDown);

        const resize = () => {
          const w = Math.max(240, host.clientWidth || 640);
          const h = Math.max(220, host.clientHeight || 340);
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
          setNeedPan(panNeeded());
          if (reduced) { const g0 = computeCamGoal(); curCamX = g0.cx; curCamY = g0.cy; curCamZ = g0.cz; cam.position.set(curCamX, curCamY, curCamZ); cam.lookAt(curCamX, 1.05, 0); }
          renderer.render(scene, cam);
        };
        resize();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
        ro?.observe(host);

        let raf = 0;
        let t = 0;
        /* 🎉 the joy run: runX moves the whole train; it leaves on the left and comes back in on the right */
        let runX = 0;
        let wasCeleb = false;
        let blinkAt = 2.5;
        const timers: number[] = [];
        const viewHalf = () => curCamZ * TAN * cam.aspect;
        const tick = () => {
          t += 0.016;
          const celeb = celebRef.current;
          if (celeb && !wasCeleb && !reduced) timers.push(window.setTimeout(() => nwSfx.chooChoo(), 650)); /* after the finish bell */
          wasCeleb = celeb;
          const running = !reduced && (celeb || Math.abs(runX) > 0.01);
          if (!reduced) {
            const chugSpeed = running ? 7.5 : 1.8;
            if (running) {
              if (celeb || runX < 0) {
                runX -= 0.17;
                const hw = viewHalf();
                if (runX + tailX < curCamX - hw - 1.5) { /* gone off the left: come back in from the right */
                  runX = curCamX + hw + 1.5 - noseX;
                  if (celeb) nwSfx.chooChoo();
                }
              } else {
                runX = runX > 0.02 ? Math.max(0, runX - Math.max(0.03, runX * 0.06)) : 0; /* the last lap: slow down and park */
              }
              trainRoot.position.x = runX;
            } else {
              trainRoot.position.x = Math.sin(t * 0.7) * 0.25;
            }
            loco.group.position.y = 0.04 + Math.abs(Math.sin(t * chugSpeed)) * (running ? 0.13 : 0.06);
            loco.group.rotation.x = running ? Math.sin(t * chugSpeed) * 0.035 : 0;

            for (const w of allWheels) w.rotation.z += running ? 0.32 : 0.045;
            // steam: bigger, faster puffs on the run
            loco.puffs.forEach((p, i) => {
              const phase = (t * (running ? 1.9 : 0.8) + i / loco.puffs.length) % 1;
              p.position.y = 2.25 + phase * (running ? 2.4 : 1.45);
              p.position.x = -0.7 + phase * (running ? 2.6 : 0.9);
              const s2 = (running ? 0.8 : 0.55) + Math.sin(phase * Math.PI) * (running ? 1.25 : 0.75);
              p.scale.setScalar(s2);
            });
            // blink every few seconds
            if (t > blinkAt) { const k = (t - blinkAt) / 0.14; const sy = k < 1 ? 1 - Math.sin(k * Math.PI) * 0.9 : 1; loco.eyes.forEach((e) => e.scale.set(1, sy, 1)); if (k >= 1) blinkAt = t + 2.2 + Math.random() * 3; }

            coachEntries.forEach((entry, i) => {
              let y = 0.04 + Math.abs(Math.sin(t * chugSpeed - i * 0.35)) * (running ? 0.1 : 0.04);
              if (entry.bounce > 0.01) {
                y += Math.sin(entry.bounce * Math.PI) * 0.68;
                entry.bounce = Math.max(0, entry.bounce - 0.055);
              }
              const picked = selRef.current === entry.slotIdx && entry.num === null;
              if (picked && !running) y += 0.18 + Math.sin(t * 5) * 0.08;
              entry.group.position.y = y;
              entry.group.rotation.x = running ? Math.sin(t * chugSpeed - i * 0.6) * 0.05 : 0;
            });

            const goal = computeCamGoal();
            curCamX += (goal.cx - curCamX) * 0.09;
            curCamY += (goal.cy - curCamY) * 0.09;
            curCamZ += (goal.cz - curCamZ) * 0.09;
            cam.position.set(curCamX, curCamY, curCamZ);
            cam.lookAt(curCamX, 1.05, 0);
          }
          // 👆 marker over the chosen empty coach
          const sel = selRef.current;
          const entry = sel == null ? undefined : coachEntries[sel];
          if (entry && entry.num === null && !running) {
            marker.visible = true;
            marker.position.set(entry.group.position.x, 2.75 + (reduced ? 0 : Math.abs(Math.sin(t * 4)) * 0.35), 0);
            halo.scale.setScalar(reduced ? 1 : 1 + Math.sin(t * 5) * 0.06);
          } else marker.visible = false;

          renderer.render(scene, cam);
          raf = requestAnimationFrame(tick);
        };
        tick();

        cleanupFn = () => {
          if (raf) cancelAnimationFrame(raf);
          timers.forEach((x) => clearTimeout(x));
          ro?.disconnect();
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          textures.forEach((tx) => tx.dispose());
          kit.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        if (!cancelled) setWebglFailed(true);
      });

    return () => {
      cancelled = true;
      cleanupFn?.();
    };
  }, [shouldUse2D, trainKey]);

  /* ================= 2D CLAY TRAIN FALLBACK (also used in jsdom / low-end) ================= */
  if (shouldUse2D) {
    return (
      <div className={`nw-train-2d-stage${celebrating ? ' is-celebrating' : ''}`} data-testid="nw-train-2d">
        {celebrating && <div className="nw-choo" aria-hidden="true">Choo-choo! 🚂💨</div>}
        <div className="nw-train-scroll-row">
          <div className="nw-loco-2d" data-testid="nw-train-locomotive" aria-label="Friendly clay locomotive">
            <span className="nw-loco-steam" aria-hidden="true">💨</span>
            <span className="nw-loco-emoji" aria-hidden="true">🚂</span>
          </div>

          {train.slots.map((val, idx) => {
            const expected = train.start + idx;
            const col = coachColorFor(val ?? expected);
            const isEmpty = val === null;
            return (
              <div key={idx} className="nw-coach-unit">
                <span className="nw-coach-link" aria-hidden="true" />
                <button
                  type="button"
                  className={`nw-coach-2d${isEmpty ? ' is-empty' : ' is-filled'}${bouncedIdx === idx ? ' is-bouncing' : ''}${isEmpty && selectedSlot === idx ? ' is-picked' : ''}`}
                  style={
                    isEmpty
                      ? undefined
                      : {
                          backgroundColor: col.css,
                          borderColor: col.roofCss,
                          color: col.textCss,
                        }
                  }
                  data-testid={`nw-train-slot-${expected}`}
                  data-coach-color={col.css}
                  onDragOver={(e) => {
                    if (isEmpty) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const num = Number(e.dataTransfer?.getData('text/plain'));
                    if (Number.isFinite(num)) onSlotPlace?.(idx, num);
                  }}
                  onClick={() => {
                    if (isEmpty) {
                      onSlotPlace?.(idx);
                    } else {
                      setBouncedIdx(idx);
                      window.setTimeout(() => setBouncedIdx((b) => (b === idx ? null : b)), 380);
                      onCoachTap?.(val, idx);
                    }
                  }}
                  aria-label={isEmpty ? `Empty coach for number ${expected}` : `Coach number ${val}`}
                >
                  <span className="nw-coach-num-badge">{isEmpty ? '?' : val}</span>
                  <span className="nw-coach-wheels" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="nw-train-3d-wrap" data-testid="nw-train-3d">
      <div ref={hostRef} className="nw-stage-3d-host" />
      {celebrating && <div className="nw-choo" aria-hidden="true">Choo-choo! 🚂💨</div>}
      {needPan && (
        <div className="nw-train-pan-bar">
          <button
            type="button"
            className={`nw-pill-btn${panIndex === 0 ? ' is-active' : ''}`}
            data-testid="nw-train-pan-front"
            onClick={() => setPanIndex(0)}
          >
            ◀ Engine &amp; 1–5
          </button>
          <button
            type="button"
            className={`nw-pill-btn${panIndex === 1 ? ' is-active' : ''}`}
            data-testid="nw-train-pan-back"
            onClick={() => setPanIndex(1)}
          >
            Coaches 6–10 ▶
          </button>
        </div>
      )}
      <div className="nw-3d-hint" aria-hidden="true">
        {selectedSlot != null ? '👆 Now tap its number below!' : 'Tap a coach, then its number. Tap a full coach to hear it!'}
      </div>
    </div>
  );
}
