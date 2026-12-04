/* 🌱 Little Number World — Three.js 3D Clay Garden Stage + Low-End 2D Clay Fallback
   Reuses:
   - loadThree() & lowEnd() from ./ride3d.tsx (zero main-bundle bloat)
   - makeKit(), still(), lumpy() from ../components/island/kit.ts (clay look + GPU cleanup) */

import React, { useEffect, useRef, useState } from 'react';
import { loadThree, lowEnd } from './ride3d';
import { makeKit, still, type ClayKit } from '../components/island/kit';
import { NW_OBJECT_MAP, type NwObjectKind, type SceneItem } from './numberWorldEngine';
import { clonePackObject, disposeObject3D, loadGlbAsset, loadObjectsPack } from './numberWorldGltf';
import { ExplorerArt } from './explorerSprites';

export interface NumberWorldSceneProps {
  items: readonly SceneItem[];
  animal?: 'rabbit' | 'elephant' | 'lion' | undefined;
  showMarketStall?: boolean;
  celebrating?: boolean;
  /** Force 2D clay fallback (low-end devices, user toggle, or reduced GPU) */
  force2D?: boolean;
  /** Drag-to-basket enabled (Feed the Animal / Fruit Market) */
  basketMode?: boolean;
  basketCount?: number;
  basketTarget?: number;
  /** Called when an item is tapped/clicked */
  onItemTap?: (itemId: string) => void;
  /** Called when an item is dragged into or toggled into the basket */
  onItemBasketDrop?: (itemId: string) => void;
  /** Called when the 3D mascot animal itself is tapped (e.g. Elephant trunk spray + "Elephant!") */
  onMascotTap?: (animal: 'rabbit' | 'elephant' | 'lion') => void;
  /** Large classroom display mode */
  classroom?: boolean;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

function buildClayObject(T: any, kit: ClayKit, kind: NwObjectKind, tintHex?: number): any {
  const g = new T.Group();
  const def = NW_OBJECT_MAP[kind];
  const primary = tintHex ?? def.color;
  const accent = def.accent;

  if (kind === 'apple') {
    const body = kit.mesh(kit.lumpy(new T.SphereGeometry(0.46, 14, 12), 0.04, 11), kit.M(primary), 0, 0.44, 0, g);
    body.scale.set(1.06, 0.96, 1.06);
    kit.mesh(new T.CylinderGeometry(0.05, 0.06, 0.24, 6), kit.M(0x7c4f2b), 0, 0.94, 0, g);
    const leaf = kit.mesh(new T.SphereGeometry(0.16, 8, 6), kit.M(accent), 0.16, 0.95, 0, g);
    leaf.scale.set(1.4, 0.45, 0.8);
    leaf.rotation.z = 0.4;
  } else if (kind === 'banana') {
    const seg1 = kit.mesh(new T.CapsuleGeometry(0.16, 0.56, 6, 10), kit.M(primary), 0, 0.46, 0, g);
    seg1.rotation.z = 0.52;
    const tip1 = kit.mesh(new T.SphereGeometry(0.1, 8, 6), kit.M(accent), -0.26, 0.78, 0, g);
    tip1.scale.set(0.8, 0.8, 0.8);
    kit.mesh(new T.SphereGeometry(0.09, 8, 6), kit.M(accent), 0.26, 0.16, 0, g);
  } else if (kind === 'strawberry') {
    const berry = kit.mesh(new T.ConeGeometry(0.42, 0.78, 12), kit.M(primary), 0, 0.44, 0, g);
    berry.rotation.x = Math.PI;
    kit.mesh(new T.CylinderGeometry(0.32, 0.08, 0.14, 7), kit.M(accent), 0, 0.84, 0, g);
  } else if (kind === 'carrot') {
    const root = kit.mesh(new T.ConeGeometry(0.24, 0.88, 10), kit.M(primary), 0, 0.48, 0, g);
    root.rotation.x = Math.PI;
    kit.mesh(new T.ConeGeometry(0.22, 0.34, 7), kit.M(accent), -0.08, 0.98, 0, g).rotation.z = 0.25;
    kit.mesh(new T.ConeGeometry(0.2, 0.34, 7), kit.M(accent), 0.08, 0.98, 0, g).rotation.z = -0.25;
  } else if (kind === 'pencil') {
    const shaft = kit.mesh(new T.CylinderGeometry(0.13, 0.13, 0.92, 6), kit.M(primary), 0, 0.56, 0, g);
    shaft.rotation.z = -0.35;
    const tip = kit.mesh(new T.ConeGeometry(0.13, 0.28, 6), kit.M(0xf2d1a8), 0.2, 1.08, 0, g);
    tip.rotation.z = -0.35;
    const eraser = kit.mesh(new T.CylinderGeometry(0.13, 0.13, 0.18, 8), kit.M(accent), -0.19, 0.1, 0, g);
    eraser.rotation.z = -0.35;
  } else if (kind === 'eraser') {
    const box = kit.mesh(new T.BoxGeometry(0.76, 0.36, 0.44), kit.M(primary), 0, 0.26, 0, g);
    box.rotation.y = 0.3;
    const sleeve = kit.mesh(new T.BoxGeometry(0.42, 0.39, 0.47), kit.M(accent), 0.14, 0.26, 0, g);
    sleeve.rotation.y = 0.3;
  } else if (kind === 'ruler') {
    const bar = kit.mesh(new T.BoxGeometry(1.06, 0.16, 0.34), kit.M(primary), 0, 0.24, 0, g);
    bar.rotation.z = 0.22;
    for (let k = -3; k <= 3; k++) {
      kit.mesh(new T.BoxGeometry(0.03, 0.18, 0.14), kit.M(accent), k * 0.13, 0.26 + k * 0.03, 0.08, g);
    }
  } else if (kind === 'crayon') {
    const body = kit.mesh(new T.CylinderGeometry(0.14, 0.14, 0.78, 10), kit.M(primary), 0, 0.46, 0, g);
    body.rotation.z = 0.25;
    const cone = kit.mesh(new T.ConeGeometry(0.14, 0.28, 10), kit.M(primary), -0.13, 0.94, 0, g);
    cone.rotation.z = 0.25;
    const band = kit.mesh(new T.CylinderGeometry(0.15, 0.15, 0.28, 10), kit.M(accent), 0, 0.46, 0, g);
    band.rotation.z = 0.25;
  } else if (kind === 'book') {
    kit.mesh(new T.BoxGeometry(0.76, 0.22, 0.92), kit.M(primary), 0, 0.2, 0, g).rotation.y = -0.25;
    kit.mesh(new T.BoxGeometry(0.68, 0.16, 0.84), kit.M(accent), 0.03, 0.21, 0, g).rotation.y = -0.25;
  } else if (kind === 'ball') {
    kit.mesh(new T.SphereGeometry(0.46, 14, 12), kit.M(primary), 0, 0.46, 0, g);
    const ring = kit.mesh(new T.TorusGeometry(0.45, 0.08, 8, 16), kit.M(accent), 0, 0.46, 0, g);
    ring.rotation.x = Math.PI / 2;
  } else if (kind === 'star') {
    const core = kit.mesh(new T.OctahedronGeometry(0.46, 0), kit.M(primary, 0x332200), 0, 0.52, 0, g);
    core.scale.set(1.15, 1.15, 0.52);
    const core2 = kit.mesh(new T.OctahedronGeometry(0.46, 0), kit.M(accent, 0x221600), 0, 0.52, 0, g);
    core2.rotation.z = Math.PI / 4;
    core2.scale.set(1.05, 1.05, 0.45);
  } else if (kind === 'flower') {
    kit.mesh(new T.CylinderGeometry(0.06, 0.07, 0.48, 6), kit.M(0x4ca954), 0, 0.24, 0, g);
    kit.mesh(new T.SphereGeometry(0.2, 10, 8), kit.M(accent), 0, 0.62, 0.05, g);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      kit.mesh(new T.SphereGeometry(0.18, 8, 8), kit.M(primary), Math.cos(a) * 0.28, 0.62 + Math.sin(a) * 0.28, 0, g);
    }
  } else if (kind === 'balloon') {
    const bulb = kit.mesh(new T.SphereGeometry(0.52, 14, 12), kit.M(primary), 0, 0.68, 0, g);
    bulb.scale.set(0.92, 1.14, 0.92);
    kit.mesh(new T.ConeGeometry(0.1, 0.14, 8), kit.M(primary), 0, 0.08, 0, g);
    kit.mesh(new T.CylinderGeometry(0.02, 0.02, 0.95, 5), kit.M(0xffffff), 0, -0.45, 0, g);
  } else if (kind === 'dog') {
    kit.mesh(new T.BoxGeometry(0.56, 0.36, 0.36), kit.M(primary), 0, 0.32, 0, g);
    kit.mesh(new T.SphereGeometry(0.28, 12, 10), kit.M(primary), 0.3, 0.58, 0, g);
    kit.mesh(new T.BoxGeometry(0.12, 0.24, 0.12), kit.M(accent), 0.24, 0.6, 0.24, g);
    kit.mesh(new T.BoxGeometry(0.12, 0.24, 0.12), kit.M(accent), 0.24, 0.6, -0.24, g);
    kit.mesh(new T.SphereGeometry(0.06, 6, 6), kit.M(0x2a1f1b), 0.54, 0.58, 0, g);
  } else if (kind === 'rabbit') {
    kit.mesh(new T.SphereGeometry(0.36, 12, 10), kit.M(primary), 0, 0.36, 0, g);
    kit.mesh(new T.SphereGeometry(0.28, 12, 10), kit.M(primary), 0, 0.76, 0.05, g);
    kit.mesh(new T.CapsuleGeometry(0.08, 0.28, 5, 8), kit.M(primary), -0.12, 1.12, 0.02, g);
    kit.mesh(new T.CapsuleGeometry(0.08, 0.28, 5, 8), kit.M(primary), 0.12, 1.12, 0.02, g);
    kit.mesh(new T.SphereGeometry(0.05, 6, 6), kit.M(accent), 0, 0.75, 0.31, g);
  } else if (kind === 'elephant') {
    kit.mesh(new T.SphereGeometry(0.42, 12, 10), kit.M(primary), 0, 0.42, 0, g);
    kit.mesh(new T.SphereGeometry(0.32, 12, 10), kit.M(primary), 0, 0.84, 0.08, g);
    kit.mesh(new T.SphereGeometry(0.22, 8, 8), kit.M(accent), -0.34, 0.86, 0, g).scale.set(0.35, 1, 0.85);
    kit.mesh(new T.SphereGeometry(0.22, 8, 8), kit.M(accent), 0.34, 0.86, 0, g).scale.set(0.35, 1, 0.85);
    kit.mesh(new T.CapsuleGeometry(0.08, 0.28, 5, 8), kit.M(primary), 0, 0.7, 0.38, g).rotation.x = 0.65;
  } else if (kind === 'lion') {
    kit.mesh(new T.SphereGeometry(0.38, 12, 10), kit.M(primary), 0, 0.38, 0, g);
    kit.mesh(new T.SphereGeometry(0.38, 10, 10), kit.M(accent), 0, 0.82, 0, g);
    kit.mesh(new T.SphereGeometry(0.28, 12, 10), kit.M(primary), 0, 0.82, 0.1, g);
    kit.mesh(new T.SphereGeometry(0.06, 6, 6), kit.M(0x6b3e26), 0, 0.8, 0.36, g);
  } else if (kind === 'grape') {
    for (const [gx, gy, gz] of [[-0.18, 0.64, 0], [0.18, 0.64, 0], [0, 0.42, 0.08], [-0.14, 0.24, 0], [0.14, 0.24, 0]] as const) {
      kit.mesh(new T.SphereGeometry(0.2, 10, 8), kit.M(primary), gx, gy, gz, g);
    }
    kit.mesh(new T.SphereGeometry(0.14, 8, 6), kit.M(accent), 0.14, 0.9, 0, g).scale.set(1.3, 0.45, 0.8);
  } else if (kind === 'orange') {
    kit.mesh(new T.SphereGeometry(0.45, 14, 12), kit.M(primary), 0, 0.45, 0, g);
    kit.mesh(new T.SphereGeometry(0.15, 8, 6), kit.M(accent), 0.15, 0.92, 0, g).scale.set(1.3, 0.45, 0.8);
  } else if (kind === 'cat') {
    kit.mesh(new T.SphereGeometry(0.34, 12, 10), kit.M(primary), 0, 0.34, 0, g);
    kit.mesh(new T.SphereGeometry(0.28, 12, 10), kit.M(primary), 0, 0.74, 0.04, g);
    kit.mesh(new T.ConeGeometry(0.12, 0.22, 6), kit.M(primary), -0.18, 1.04, 0.04, g);
    kit.mesh(new T.ConeGeometry(0.12, 0.22, 6), kit.M(primary), 0.18, 1.04, 0.04, g);
  } else if (kind === 'panda') {
    kit.mesh(new T.SphereGeometry(0.38, 12, 10), kit.M(accent), 0, 0.38, 0, g);
    kit.mesh(new T.SphereGeometry(0.3, 12, 10), kit.M(accent), 0, 0.8, 0.04, g);
    kit.mesh(new T.SphereGeometry(0.11, 8, 8), kit.M(primary), -0.22, 1.06, 0, g);
    kit.mesh(new T.SphereGeometry(0.11, 8, 8), kit.M(primary), 0.22, 1.06, 0, g);
  } else if (kind === 'giraffe') {
    kit.mesh(new T.SphereGeometry(0.34, 12, 10), kit.M(primary), 0, 0.34, 0, g);
    kit.mesh(new T.CylinderGeometry(0.14, 0.18, 0.56, 8), kit.M(primary), 0, 0.78, 0.04, g);
    kit.mesh(new T.SphereGeometry(0.22, 10, 8), kit.M(primary), 0, 1.12, 0.1, g);
  } else if (kind === 'penguin') {
    kit.mesh(new T.CapsuleGeometry(0.32, 0.38, 6, 10), kit.M(primary), 0, 0.52, 0, g);
    kit.mesh(new T.SphereGeometry(0.24, 10, 8), kit.M(0xffffff), 0, 0.45, 0.16, g);
    kit.mesh(new T.ConeGeometry(0.08, 0.16, 6), kit.M(accent), 0, 0.72, 0.34, g).rotation.x = Math.PI / 2;
  } else if (kind === 'circle') {
    const disc = kit.mesh(new T.CylinderGeometry(0.46, 0.46, 0.2, 20), kit.M(primary), 0, 0.48, 0, g);
    disc.rotation.x = Math.PI / 2;
  } else if (kind === 'triangle') {
    kit.mesh(new T.ConeGeometry(0.5, 0.84, 3), kit.M(primary), 0, 0.46, 0, g);
  } else {
    // square
    kit.mesh(new T.BoxGeometry(0.72, 0.72, 0.28), kit.M(primary), 0, 0.46, 0, g);
  }

  return g;
}

function buildMascot(T: any, kit: ClayKit, animal: 'rabbit' | 'elephant' | 'lion'): any {
  const g = new T.Group();
  if (animal === 'rabbit') {
    // Cute white clay rabbit
    kit.mesh(new T.SphereGeometry(0.68, 14, 12), kit.M(0xfff5ec), 0, 0.68, 0, g);
    kit.mesh(new T.SphereGeometry(0.54, 14, 12), kit.M(0xfff5ec), 0, 1.48, 0.08, g);
    const earL = kit.mesh(new T.CapsuleGeometry(0.15, 0.55, 6, 8), kit.M(0xfff5ec), -0.22, 2.22, 0.04, g);
    earL.rotation.z = 0.15;
    const earR = kit.mesh(new T.CapsuleGeometry(0.15, 0.55, 6, 8), kit.M(0xfff5ec), 0.22, 2.22, 0.04, g);
    earR.rotation.z = -0.15;
    kit.mesh(new T.SphereGeometry(0.08, 8, 8), kit.M(0xff9bb3), 0, 1.46, 0.6, g);
    kit.mesh(new T.SphereGeometry(0.06, 8, 8), kit.M(0x2a2433), -0.18, 1.58, 0.52, g);
    kit.mesh(new T.SphereGeometry(0.06, 8, 8), kit.M(0x2a2433), 0.18, 1.58, 0.52, g);
  } else if (animal === 'lion') {
    // Cute friendly clay baby lion cub (soft golden body + puffy caramel mane)
    kit.mesh(new T.SphereGeometry(0.68, 14, 12), kit.M(0xf7c35c), 0, 0.68, 0, g);
    // Fluffy rounded mane ring
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      kit.mesh(new T.SphereGeometry(0.24, 10, 8), kit.M(0xd47e36), Math.cos(a) * 0.52, 1.52 + Math.sin(a) * 0.52, -0.02, g);
    }
    kit.mesh(new T.SphereGeometry(0.52, 14, 12), kit.M(0xf7c35c), 0, 1.52, 0.1, g);
    // Tiny rounded cub ears
    kit.mesh(new T.SphereGeometry(0.16, 10, 8), kit.M(0xf7c35c), -0.38, 1.98, 0.08, g);
    kit.mesh(new T.SphereGeometry(0.16, 10, 8), kit.M(0xf7c35c), 0.38, 1.98, 0.08, g);
    // Cute nose & eyes
    kit.mesh(new T.SphereGeometry(0.08, 8, 8), kit.M(0x6b3e26), 0, 1.48, 0.6, g);
    kit.mesh(new T.SphereGeometry(0.06, 8, 8), kit.M(0x2a2433), -0.18, 1.62, 0.54, g);
    kit.mesh(new T.SphereGeometry(0.06, 8, 8), kit.M(0x2a2433), 0.18, 1.62, 0.54, g);
  } else {
    // Cute pastel blue clay elephant
    kit.mesh(new T.SphereGeometry(0.82, 14, 12), kit.M(0x8ec5f8), 0, 0.82, 0, g);
    kit.mesh(new T.SphereGeometry(0.62, 14, 12), kit.M(0x8ec5f8), 0, 1.66, 0.12, g);
    const earL = kit.mesh(new T.SphereGeometry(0.44, 10, 10), kit.M(0xa8d4ff), -0.68, 1.72, 0, g);
    earL.scale.set(0.32, 1, 0.85);
    const earR = kit.mesh(new T.SphereGeometry(0.44, 10, 10), kit.M(0xa8d4ff), 0.68, 1.72, 0, g);
    earR.scale.set(0.32, 1, 0.85);
    const trunk = kit.mesh(new T.CapsuleGeometry(0.14, 0.55, 6, 8), kit.M(0x8ec5f8), 0, 1.38, 0.72, g);
    trunk.rotation.x = 0.65;
    kit.mesh(new T.SphereGeometry(0.06, 8, 8), kit.M(0x2a2433), -0.22, 1.78, 0.66, g);
    kit.mesh(new T.SphereGeometry(0.06, 8, 8), kit.M(0x2a2433), 0.22, 1.78, 0.66, g);
  }
  // Woven clay basket in front of animal
  const basket = kit.mesh(new T.CylinderGeometry(0.95, 0.72, 0.68, 14), kit.M(0xd99b52), 0, 0.38, 1.35, g);
  basket.userData = { isBasket: true };
  kit.mesh(new T.TorusGeometry(0.92, 0.09, 8, 18), kit.M(0xb87a35), 0, 0.72, 1.35, g).rotation.x = Math.PI / 2;
  return g;
}

function buildMarketStall(T: any, kit: ClayKit): any {
  const g = new T.Group();
  kit.mesh(new T.BoxGeometry(5.6, 0.9, 1.3), kit.M(0xd89c5a), 0, 0.45, -2.9, g);
  kit.mesh(new T.CylinderGeometry(0.11, 0.11, 2.8, 8), kit.M(0x9e6a35), -2.5, 1.4, -3.2, g);
  kit.mesh(new T.CylinderGeometry(0.11, 0.11, 2.8, 8), kit.M(0x9e6a35), 2.5, 1.4, -3.2, g);
  for (let i = 0; i < 6; i++) {
    const col = i % 2 === 0 ? 0xf25c54 : 0xfff8f0;
    const stripe = kit.mesh(new T.BoxGeometry(0.94, 0.18, 1.8), kit.M(col), -2.35 + i * 0.94, 2.85, -2.8, g);
    stripe.rotation.x = 0.22;
  }
  return g;
}

export function NumberWorldScene3D({
  items,
  animal,
  showMarketStall,
  celebrating,
  force2D,
  basketMode,
  basketCount = 0,
  basketTarget = 0,
  onItemTap,
  onItemBasketDrop,
  onMascotTap,
  classroom,
}: NumberWorldSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [dragItemId, setDragItemId] = useState<string | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const tapRef = useRef(onItemTap);
  tapRef.current = onItemTap;
  const dropRef = useRef(onItemBasketDrop);
  dropRef.current = onItemBasketDrop;
  const mascotTapRef = useRef(onMascotTap);
  mascotTapRef.current = onMascotTap;
  const celebRef = useRef(Boolean(celebrating));
  celebRef.current = Boolean(celebrating);
  const basketModeRef = useRef(Boolean(basketMode));
  basketModeRef.current = Boolean(basketMode);

  // Detect WebGL & jsdom/headless fallback cleanly
  const shouldUse2D = Boolean(force2D || webglFailed);

  // Key that forces rebuilding 3D meshes only when the item list / animal / stall layout changes
  const sceneKey = `${items.map((i) => `${i.id}:${i.kind}:${i.counted ? 1 : 0}:${i.popped ? 1 : 0}:${i.inBasket ? 1 : 0}`).join('|')}|${animal ?? ''}|${showMarketStall ? 1 : 0}`;

  useEffect(() => {
    if (shouldUse2D) return;
    const host = hostRef.current;
    if (!host) return;
    // Quick WebGL capability check (avoids errors in jsdom or software-disabled browsers)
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
        scene.fog = new T.Fog(0xc9ecff, 22, 48);

        const cam = new T.PerspectiveCamera(42, 16 / 9, 0.5, 100);
        cam.position.set(0, 6.2, 10.6);
        cam.lookAt(0, 0.6, 0);

        const hemi = new T.HemisphereLight(0xffffff, 0x8cc97e, 1.25);
        scene.add(hemi);
        const sun = new T.DirectionalLight(0xfff7e6, 1.15);
        sun.position.set(7, 14, 9);
        scene.add(sun);

        const kit = makeKit(T, scene);

        // Rolling pastel clay island ground
        const island = kit.mesh(kit.lumpy(new T.CylinderGeometry(11.5, 10.2, 2.2, 28), 0.14, 4), kit.M(0x8bd97c), 0, -1.1, 0);
        island.receiveShadow = true;
        // Soft pastel meadow ring & decorative clay trees in background
        const treeSpots: Array<[number, number, number]> = [
          [-7.5, -4.6, 1.1],
          [-5.4, -5.2, 0.85],
          [7.4, -4.4, 1.15],
          [5.6, -5.1, 0.9],
        ];
        for (const [tx, tz, sc] of treeSpots) {
          kit.mesh(new T.CylinderGeometry(0.22 * sc, 0.28 * sc, 1.3 * sc, 7), kit.M(0x9a683a), tx, 0.65 * sc, tz);
          kit.mesh(kit.lumpy(new T.SphereGeometry(0.95 * sc, 10, 8), 0.1, tx * 7), kit.M(0x52b669), tx, 1.65 * sc, tz);
        }
        // Soft white clouds
        const cloudSpots: Array<[number, number, number]> = [
          [-6.2, 5.2, -9],
          [0.8, 5.8, -11],
          [6.8, 4.9, -9.5],
        ];
        for (const [cx, cy, cz] of cloudSpots) {
          kit.mesh(new T.SphereGeometry(0.9, 10, 8), kit.M(0xffffff), cx, cy, cz);
          kit.mesh(new T.SphereGeometry(0.7, 10, 8), kit.M(0xffffff), cx + 0.8, cy - 0.1, cz);
          kit.mesh(new T.SphereGeometry(0.65, 10, 8), kit.M(0xffffff), cx - 0.75, cy - 0.15, cz);
        }

        // True hollow woven basket builder (open top, interior floor, rounded rim — ZERO wall piercing!)
        const BASKET_Z = -0.35;
        const buildHollowBasket = (parent: any, bx: number, bz: number) => {
          const bg = new T.Group();
          bg.position.set(bx, 0, bz);
          // Hollow open-ended tapered basket wall (DoubleSide so interior is visible too)
          const wallMat = kit.keep(
            new T.MeshStandardMaterial({
              color: 0xd99b52,
              flatShading: true,
              roughness: 0.92,
              metalness: 0,
              side: T.DoubleSide,
            }),
          );
          const wall = kit.mesh(new T.CylinderGeometry(1.06, 0.80, 0.66, 20, 1, true), wallMat, 0, 0.35, 0, bg);
          wall.userData = { isBasket: true };
          // Solid woven basket bottom floor inside
          const floor = kit.mesh(new T.CylinderGeometry(0.79, 0.78, 0.08, 20), kit.M(0xba803d), 0, 0.06, 0, bg);
          floor.userData = { isBasket: true };
          // Thick woven rim torus around the top opening
          const rim = kit.mesh(new T.TorusGeometry(1.06, 0.095, 10, 24), kit.M(0xb87a35), 0, 0.68, 0, bg);
          rim.rotation.x = Math.PI / 2;
          // Decorative woven mid-band
          const band = kit.mesh(new T.TorusGeometry(0.95, 0.045, 8, 22), kit.M(0xc68841), 0, 0.36, 0, bg);
          band.rotation.x = Math.PI / 2;
          parent.add(bg);
          return bg;
        };

        /** Compute a clean non-intersecting interior position inside the hollow basket. */
        const basketSlotPos = (slotIndex: number): [number, number, number] => {
          // Layer 0: center + 4 evenly spaced inner ring slots (r = 0.34, strictly inside inner wall r ~ 0.78)
          // Layer 1: upper nestled ring (y = 0.44) for >5 items
          const layer = Math.floor(slotIndex / 5);
          const k = slotIndex % 5;
          const y = 0.11 + layer * 0.36;
          if (k === 0) return [0, y, BASKET_Z];
          const ang = ((k - 1) / 4) * Math.PI * 2 + layer * 0.45;
          const r = 0.34;
          return [Math.cos(ang) * r, y, BASKET_Z + Math.sin(ang) * r];
        };

        // Optional Mascot (Feed the Animal — ALL 3 animals use sculpted & animated Blender GLBs!)
        let mascotGroup: any = null;
        const glbDisposeList: any[] = [];
        let mixer: any = null;
        const glbActions: Record<string, any> = {};
        let currentAction: any = null;
        let prevCelebrating = false;
        const playGlbClip = (name: string, once = false) => {
          const act = glbActions[name];
          if (!act) return;
          if (currentAction && currentAction !== act) {
            currentAction.fadeOut(0.18);
          }
          act.reset();
          act.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity);
          act.clampWhenFinished = false;
          act.fadeIn(0.18).play();
          currentAction = act;
        };

        // Playful water-spray droplets for the Blender Elephant!
        const sprayDrops: Array<{ mesh: any; vx: number; vy: number; vz: number; life: number }> = [];
        const triggerWaterSpray = () => {
          if (!mascotGroup) return;
          for (let i = 0; i < 12; i++) {
            const drop = kit.mesh(new T.SphereGeometry(0.11, 8, 8), kit.M(0x63d2ff, 0x114466), 0, 2.2, -1.2);
            const angle = (i / 12) * Math.PI * 2;
            sprayDrops.push({
              mesh: drop,
              vx: Math.cos(angle) * (0.04 + Math.random() * 0.04),
              vy: 0.11 + Math.random() * 0.07,
              vz: 0.04 + Math.sin(angle) * 0.04,
              life: 1.0,
            });
          }
        };

        // Interactive Objects + Mascot pickables
        const itemGroups = new Map<string, { group: any; baseY: number; bounce: number; wobble: number; item: SceneItem }>();
        const pickables: any[] = [];

        if (animal) {
          mascotGroup = new T.Group();
          mascotGroup.position.set(0, 0, -2.55);
          scene.add(mascotGroup);
          // Separate hollow basket cleanly positioned in front of the animal (zero clipping!)
          buildHollowBasket(scene, 0, BASKET_Z);

          const glbUrl = `/models/numberworld/${animal}.glb`;
          const mascotScale = animal === 'elephant' ? 1.15 : animal === 'lion' ? 1.12 : 1.05;
          void loadGlbAsset(glbUrl)
            .then(({ scene: glbScene, animations }) => {
              if (cancelled) {
                disposeObject3D(glbScene);
                return;
              }
              glbDisposeList.push(glbScene);
              glbScene.scale.setScalar(mascotScale);
              glbScene.traverse((child: any) => {
                if (child.isMesh) {
                  child.userData.mascotAnimal = animal;
                  pickables.push(child);
                }
              });
              mascotGroup.add(glbScene);
              if (animations && animations.length > 0) {
                mixer = new T.AnimationMixer(glbScene);
                for (const clip of animations) {
                  glbActions[clip.name] = mixer.clipAction(clip);
                }
                if (glbActions['Idle']) playGlbClip('Idle', false);
                mixer.addEventListener('finished', () => {
                  if (glbActions['Idle']) playGlbClip('Idle', false);
                });
              }
            })
            .catch(() => {
              if (cancelled || !mascotGroup) return;
              const fallback = buildMascot(T, kit, animal);
              mascotGroup.add(fallback);
            });
        }
        if (showMarketStall) {
          scene.add(buildMarketStall(T, kit));
          buildHollowBasket(scene, 0, BASKET_Z);
        }

        // Load sculpted Blender objects.glb pack once and upgrade every item mesh cleanly!
        let basketCounter = 0;
        const itemSlots = new Map<string, { holder: any; item: SceneItem; inBasket: boolean }>();

        itemsRef.current.forEach((item) => {
          if (item.popped) return;
          const holder = new T.Group();
          const inBasket = item.inBasket;
          let bx: number;
          let by: number;
          let bz: number;
          if (inBasket) {
            [bx, by, bz] = basketSlotPos(basketCounter++);
          } else {
            bx = item.x;
            by = item.y;
            // Push uncollected treats cleanly in front of the basket so nothing overlaps!
            bz = animal || showMarketStall ? Math.max(1.25, item.z + 1.85) : item.z;
          }
          holder.position.set(bx, by, bz);
          const baseScale = itemsRef.current.length >= 15 ? 0.82 : itemsRef.current.length >= 10 ? 0.94 : 1.12;
          holder.scale.setScalar(inBasket ? 0.56 : baseScale);

          // Procedural fallback placeholder until objects.glb resolves (instant first frame!)
          const fallbackObj = buildClayObject(T, kit, item.kind, item.tintHex);
          fallbackObj.userData.isPlaceholder = true;
          fallbackObj.traverse((child: any) => {
            if (child.isMesh) {
              child.userData.itemId = item.id;
              pickables.push(child);
            }
          });
          holder.add(fallbackObj);

          // Add subtle glow ring under counted items
          if (item.counted) {
            const ring = kit.mesh(new T.TorusGeometry(0.55, 0.08, 8, 16), kit.M(0xffd93d, 0x554400), 0, 0.08, 0, holder);
            ring.rotation.x = Math.PI / 2;
          }

          scene.add(holder);
          itemGroups.set(item.id, { group: holder, baseY: by, bounce: item.counted ? 0.35 : 0, wobble: 0, item });
          itemSlots.set(item.id, { holder, item, inBasket });
        });

        // Swap in real sculpted Blender GLB meshes from cached objects.glb (and animal GLBs if counting animals!)
        void loadObjectsPack()
          .then((pack) => {
            if (cancelled) return;
            itemSlots.forEach(({ holder, item }) => {
              const sculpted = clonePackObject(pack, item.kind, item.tintHex);
              if (!sculpted) return;
              // Remove placeholder geometry
              const ph = holder.children.find((c: any) => c.userData?.isPlaceholder);
              if (ph) holder.remove(ph);
              sculpted.traverse((child: any) => {
                if (child.isMesh) {
                  child.userData.itemId = item.id;
                  pickables.push(child);
                }
              });
              holder.add(sculpted);
              glbDisposeList.push(sculpted);
            });
          })
          .catch(() => {
            /* keep procedural clay fallback if offline */
          });

        // If counting sculpted animals (dog, rabbit, elephant, lion in Unit 9 or Count Together), load their GLBs too!
        const animalItemKinds = new Set(['dog', 'rabbit', 'elephant', 'lion']);
        itemSlots.forEach(({ holder, item }) => {
          if (!animalItemKinds.has(item.kind)) return;
          void loadGlbAsset(`/models/numberworld/${item.kind}.glb`)
            .then(({ scene: aScene }) => {
              if (cancelled) {
                disposeObject3D(aScene);
                return;
              }
              const ph = holder.children.find((c: any) => c.userData?.isPlaceholder);
              if (ph) holder.remove(ph);
              aScene.scale.setScalar(0.52);
              aScene.traverse((child: any) => {
                if (child.isMesh) {
                  child.userData.itemId = item.id;
                  pickables.push(child);
                }
              });
              holder.add(aScene);
              glbDisposeList.push(aScene);
            })
            .catch(() => {});
        });

        // Celebration confetti particles
        const confettiCount = 36;
        const confettiPos = new Float32Array(confettiCount * 3);
        const confettiCol = new Float32Array(confettiCount * 3);
        const palette = [0xff6b81, 0xffd32a, 0x2ed573, 0x1e90ff, 0xa55eea];
        const tmpColor = new T.Color();
        for (let i = 0; i < confettiCount; i++) {
          confettiPos[i * 3] = (Math.random() - 0.5) * 8;
          confettiPos[i * 3 + 1] = 1 + Math.random() * 4;
          confettiPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
          tmpColor.setHex(palette[i % palette.length]!);
          confettiCol[i * 3] = tmpColor.r;
          confettiCol[i * 3 + 1] = tmpColor.g;
          confettiCol[i * 3 + 2] = tmpColor.b;
        }
        const confettiGeo = new T.BufferGeometry();
        confettiGeo.setAttribute('position', new T.BufferAttribute(confettiPos, 3));
        confettiGeo.setAttribute('color', new T.BufferAttribute(confettiCol, 3));
        const confettiMat = new T.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, opacity: 0.9 });
        const confetti = new T.Points(confettiGeo, confettiMat);
        confetti.visible = Boolean(celebRef.current);
        scene.add(confetti);

        // Raycaster for mouse & touch interactions
        const raycaster = new T.Raycaster();
        const pointer = new T.Vector2();

        const pickAt = (clientX: number, clientY: number): { itemId?: string; mascotAnimal?: 'rabbit' | 'elephant' | 'lion' } | null => {
          const rect = renderer.domElement.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return null;
          pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, cam);
          const hits = raycaster.intersectObjects(pickables, false);
          for (const h of hits) {
            if (h.object?.userData?.itemId) return { itemId: String(h.object.userData.itemId) };
            if (h.object?.userData?.mascotAnimal) return { mascotAnimal: h.object.userData.mascotAnimal };
          }
          return null;
        };

        const onPointerDown = (ev: PointerEvent) => {
          const hit = pickAt(ev.clientX, ev.clientY);
          if (!hit) return;
          if (hit.mascotAnimal) {
            if (joy >= 0) { mascotTapRef.current?.(hit.mascotAnimal); return; } /* running its happy lap: keep running */
            if (hit.mascotAnimal === 'elephant') {
              if (glbActions['Spray']) playGlbClip('Spray', true);
              triggerWaterSpray();
            } else if (glbActions['React']) {
              playGlbClip('React', true);
            } else if (glbActions['Happy']) {
              playGlbClip('Happy', true);
            }
            mascotTapRef.current?.(hit.mascotAnimal);
            return;
          }
          if (!hit.itemId) return;
          const entry = itemGroups.get(hit.itemId);
          if (entry) {
            entry.bounce = 1;
            entry.wobble = 1;
          }
          if (basketModeRef.current && dropRef.current) {
            dropRef.current(hit.itemId);
          } else if (tapRef.current) {
            tapRef.current(hit.itemId);
          }
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);

        const resize = () => {
          const w = Math.max(240, host.clientWidth || 640);
          const h = Math.max(200, host.clientHeight || 360);
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
          renderer.render(scene, cam);
        };
        resize();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
        ro?.observe(host);

        let raf = 0;
        let t = 0;
        /* 🏃 21 Nov 2026: fed the right number → the animal runs a happy lap (two, actually) round the basket,
           hopping, with little dust puffs, then trots home and faces the children again */
        const HOME_Z = -2.55;
        const LAP = 2.4; const LAPS = 2;
        let joy = -1; /* seconds into the joy run; -1 = not running */
        let joyPrev = false;
        let dustAt = 0;
        const dust: Array<{ mesh: any; life: number }> = [];
        const joyRun = () => {
          if (!mascotGroup) return;
          if (celebRef.current && !joyPrev) { joy = 0; if (glbActions['Happy']) { const a = glbActions['Happy']; if (currentAction && currentAction !== a) currentAction.fadeOut(0.15); a.reset(); a.setLoop(T.LoopRepeat, Infinity); a.timeScale = 1.6; a.fadeIn(0.15).play(); currentAction = a; } }
          joyPrev = celebRef.current;
          if (joy < 0) return;
          joy += 0.016;
          const total = LAP * LAPS;
          if (joy >= total + 0.6) {
            joy = -1; mascotGroup.position.set(0, 0, HOME_Z); mascotGroup.rotation.y = 0;
            const a = glbActions['Happy']; if (a) a.timeScale = 1;
            if (glbActions['Idle']) playGlbClip('Idle', false);
            return;
          }
          if (joy >= total) { /* turn back to face the children */
            const k = (joy - total) / 0.6; mascotGroup.position.set(0, 0, HOME_Z);
            mascotGroup.rotation.y = mascotGroup.rotation.y * (1 - k); return;
          }
          const ease = Math.min(1, joy / 0.5) * Math.min(1, (total - joy) / 0.5); /* start and stop softly */
          const ang = -Math.PI / 2 + (joy / LAP) * Math.PI * 2;
          const RX = 3.1, RZ = 1.7, CZ = HOME_Z + RZ;
          const x = Math.cos(ang) * RX, z = CZ + Math.sin(ang) * RZ;
          const dx = -Math.sin(ang) * RX, dz = Math.cos(ang) * RZ;
          mascotGroup.position.set(x, Math.abs(Math.sin(joy * Math.PI * 5)) * 0.42 * ease, z);
          mascotGroup.rotation.y = Math.atan2(dx, dz);
          mascotGroup.rotation.z = Math.sin(joy * Math.PI * 5) * 0.08 * ease;
          if (joy - dustAt > 0.14) { /* a puff of dust where the feet land */
            dustAt = joy;
            const d = kit.mesh(new T.SphereGeometry(0.16, 8, 6), kit.M(0xf4ead2), x, 0.12, z);
            dust.push({ mesh: d, life: 1 });
          }
        };
        const tick = () => {
          t += 0.016;
          if (!reduced) {
            joyRun();
            for (let i = dust.length - 1; i >= 0; i--) {
              const d = dust[i]!; d.life -= 0.04; d.mesh.position.y += 0.012;
              d.mesh.scale.setScalar(0.6 + (1 - d.life) * 1.4); d.mesh.material.opacity = Math.max(0, d.life);
              d.mesh.material.transparent = true;
              if (d.life <= 0) { scene.remove(d.mesh); dust.splice(i, 1); }
            }
            itemGroups.forEach((entry, id) => {
              const hash = id.charCodeAt(id.length - 1) * 0.7;
              const floatAmp = entry.item.kind === 'balloon' ? 0.16 : 0.04;
              let y = entry.baseY + Math.sin(t * 2.2 + hash) * floatAmp;
              if (entry.bounce > 0.01) {
                y += Math.sin(entry.bounce * Math.PI) * 0.55;
                entry.bounce = Math.max(0, entry.bounce - 0.055);
              }
              if (entry.wobble > 0.01) {
                // Playful toddler-friendly fruit wobble + gentle roll tilt!
                entry.group.rotation.z = Math.sin(entry.wobble * Math.PI * 3) * 0.28 * entry.wobble;
                entry.wobble = Math.max(0, entry.wobble - 0.035);
              } else {
                entry.group.rotation.z = 0;
              }
              entry.group.position.y = y;
              if (entry.item.kind === 'star' || entry.item.kind === 'flower') {
                entry.group.rotation.y = Math.sin(t * 1.4 + hash) * 0.35;
              }
            });
            if (mixer) {
              mixer.update(0.016);
              if (celebRef.current && !prevCelebrating && animal === 'elephant') triggerWaterSpray();
              prevCelebrating = celebRef.current;
            } else if (mascotGroup && joy < 0) {
              mascotGroup.position.y = Math.sin(t * 2) * 0.06;
            }
            // Animate playful water spray droplets
            for (let i = sprayDrops.length - 1; i >= 0; i--) {
              const d = sprayDrops[i]!;
              d.mesh.position.x += d.vx;
              d.mesh.position.y += d.vy;
              d.mesh.position.z += d.vz;
              d.vy -= 0.006;
              d.life -= 0.025;
              d.mesh.scale.setScalar(Math.max(0.01, d.life));
              if (d.life <= 0) {
                scene.remove(d.mesh);
                sprayDrops.splice(i, 1);
              }
            }
            if (celebRef.current) {
              confetti.visible = true;
              confetti.rotation.y += 0.025;
            } else {
              confetti.visible = false;
            }
          }
          renderer.render(scene, cam);
          if (!reduced) raf = requestAnimationFrame(tick);
        };
        tick();

        cleanupFn = () => {
          if (raf) cancelAnimationFrame(raf);
          ro?.disconnect();
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          if (mixer) mixer.stopAllAction();
          glbDisposeList.forEach((root) => disposeObject3D(root));
          confettiGeo.dispose();
          confettiMat.dispose();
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
  }, [shouldUse2D, sceneKey, animal, showMarketStall]);

  /* ================= 2D Pastel Clay Fallback Stage (also used on low-end / jsdom) ================= */
  if (shouldUse2D) {
    const dense = items.length >= 15;
    return (
      <div
        className={`nw-stage-2d${classroom ? ' is-classroom' : ''}${celebrating ? ' is-celebrating' : ''}`}
        data-testid="nw-stage-2d"
        role="region"
        aria-label="Little Number World Garden"
      >
        <div className="nw-sky-clouds" aria-hidden="true">
          <span>☁️</span>
          <span>☁️</span>
          <span>☀️</span>
        </div>

        {animal && (
          <div
            className={`nw-2d-animal${celebrating ? ' is-happy' : ''}`}
            data-testid="nw-animal-basket"
            onDragOver={(e) => {
              if (basketMode) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer?.getData('text/plain') || dragItemId;
              if (id && onItemBasketDrop) onItemBasketDrop(id);
              setDragItemId(null);
            }}
          >
            <button
              type="button"
              className="nw-2d-animal-emoji nw-2d-animal-btn"
              onClick={() => onMascotTap?.(animal)}
              aria-label={animal}
            >
              <ExplorerArt
                kind={animal}
                fallbackEmoji={animal === 'rabbit' ? '🐰' : animal === 'lion' ? '🦁' : '🐘'}
                className="nw-2d-animal-sprite"
                eager
              />
            </button>
            <div className="nw-2d-basket">
              <span className="nw-basket-icon" aria-hidden="true">🧺</span>
              <span className="nw-basket-count" data-testid="nw-basket-count">
                {basketCount}
                {basketTarget > 0 ? ` / ${basketTarget}` : ''}
              </span>
            </div>
          </div>
        )}

        {showMarketStall && (
          <div className="nw-2d-stall" aria-hidden="true">
            <div className="nw-stall-awning" />
            <span className="nw-stall-label">🍓 Fruit Market · フルーツショップ</span>
          </div>
        )}

        <div className={`nw-2d-grid${dense ? ' is-dense' : ''}`}>
          {items.map((item, idx) => {
            const def = NW_OBJECT_MAP[item.kind];
            const isPopped = item.popped;
            return (
              <button
                key={item.id}
                type="button"
                draggable={Boolean(basketMode)}
                onDragStart={(e) => {
                  setDragItemId(item.id);
                  e.dataTransfer?.setData('text/plain', item.id);
                }}
                onDragEnd={() => setDragItemId(null)}
                onClick={() => {
                  if (basketMode && onItemBasketDrop) onItemBasketDrop(item.id);
                  else if (onItemTap) onItemTap(item.id);
                }}
                className={`nw-clay-obj${item.counted ? ' is-counted' : ''}${isPopped ? ' is-popped' : ''}${item.inBasket ? ' is-in-basket' : ''}`}
                style={{ ['--obj-bg' as string]: item.tintCss ?? def.cssColor }}
                data-testid={`nw-item-${item.id}`}
                data-kind={item.kind}
                data-counted={item.counted ? 'true' : 'false'}
                data-in-basket={item.inBasket ? 'true' : 'false'}
                aria-label={`${def.singular} ${idx + 1}${item.counted ? ', counted' : ''}${item.inBasket ? ', in basket' : ''}`}
              >
                <span className="nw-clay-emoji" aria-hidden="true">
                  {isPopped ? '✨' : <ExplorerArt kind={item.kind} fallbackEmoji={def.emoji} className="nw-clay-sprite" />}
                </span>
                {item.counted && !isPopped && <span className="nw-counted-check" aria-hidden="true">✓</span>}
                {item.inBasket && <span className="nw-counted-check" aria-hidden="true">🧺</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`nw-stage-3d-wrap${classroom ? ' is-classroom' : ''}`}
      data-testid="nw-stage-3d"
      role="region"
      aria-label="Little Number World 3D Garden"
    >
      <div ref={hostRef} className="nw-stage-3d-host" />
      {basketMode && (
        <div className="nw-3d-basket-hud" data-testid="nw-basket-count">
          🧺 {basketCount}
          {basketTarget > 0 ? ` / ${basketTarget}` : ''}
        </div>
      )}
      <div className="nw-3d-hint" aria-hidden="true">
        {basketMode ? 'Tap an object to put it in the basket!' : 'Tap any 3D object to count!'}
      </div>
    </div>
  );
}
