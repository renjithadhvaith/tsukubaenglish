// @ts-nocheck -- checked by Learning Hub tests; three.js comes from the CDN at runtime (loadThree), so it has no types here
/* ⛰️ Tsukuba Stage (v37, 2026-11-07): a small clay diorama behind Tsunagi's greeting on Home (🧸 Clay look only).
   A floating island with Mount Tsukuba's twin peaks (Nantai west, Nyotai east) in 紫峰 violet, rice paddies,
   round trees, a little red torii, clouds and the sun (moon in dark mode).
   - Arrives once: the forested slopes, then the violet ridge rise (bounce, 120 ms apart) while the camera settles. That is the
     page's one "big moment"; nothing loops on its own.
   - Point or drag over the card: the camera leans softly toward you (spring).
   - Tap the card (not a button): the peaks hop and the trees follow in a 40 ms ripple.
   - Draws ONLY while something moves, and never while off-screen or in a hidden tab (battery-friendly).
   - Low-end tablet, "reduce motion", 🎛️ Effects off, or no WebGL → a still drawing (SVG), no download.
   Reuses the three.js loader from Tsukuba 3D Ride (same CDN file, downloaded once). */
import { useEffect, useRef, useState } from 'react';
import { loadThree, lowEnd } from '../games/ride3d';
import { getLook } from '../lib/look';
import { juiceOn } from '../lib/juice';

/** true while the 🧸 Clay look is on (updates when the teacher switches the look) */
export function useClayLook(): boolean {
  const [on, setOn] = useState(() => getLook() === 'clay');
  useEffect(() => { const f = () => setOn(getLook() === 'clay'); window.addEventListener('ua-look', f); return () => window.removeEventListener('ua-look', f); }, []);
  return on;
}

const still = () => { try { return !juiceOn() || window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return true; } };
const isNight = () => {
  const t = document.documentElement.getAttribute('data-theme');
  if (t === 'dark') return true; if (t === 'light') return false;
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch { return false; }
};
/* deterministic random so the island looks the same every visit */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const backOut = (t: number) => { const c = 1.7; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; }; /* = --ua-bounce feel */
const smoothOut = (t: number) => 1 - Math.pow(1 - t, 4); /* = --ua-smooth feel */

function makeStage(T: any, host: HTMLElement, card: HTMLElement, onReady: () => void) {
  const low = lowEnd();
  const renderer = new T.WebGLRenderer({ antialias: !low, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.domElement.className = 'tsu-stage-canvas'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1.6, 0.5, 120);
  const hemi = new T.HemisphereLight(0xffffff, 0x9fd3b0, 1.25); scene.add(hemi);
  const sunL = new T.DirectionalLight(0xfff1dc, 1.7); sunL.position.set(-7, 11, 9); scene.add(sunL);

  const geos: any[] = []; const mats: any[] = [];
  const M = (c: number, em = 0) => { const m = new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 1, metalness: 0, emissive: em }); mats.push(m); return m; };
  const mesh = (g: any, m: any, x: number, y: number, z: number, parent: any = scene) => { geos.push(g); const o = new T.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };
  /* soft, hand-made clay: nudge every vertex a little (same nudge for duplicated seam vertices, so no cracks) */
  const lumpy = (g: any, amt: number, seed: number, keepBottom = true) => {
    const p = g.attributes.position; let minY = Infinity; for (let i = 0; i < p.count; i++) minY = Math.min(minY, p.getY(i));
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (keepBottom && Math.abs(y - minY) < 1e-4) continue;
      const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453; const r = h - Math.floor(h);
      const h2 = Math.sin(x * 93.989 + y * 67.345 + z * 12.123 + seed) * 24634.6345; const r2 = h2 - Math.floor(h2);
      p.setX(i, x + (r - 0.5) * amt); p.setZ(i, z + (r2 - 0.5) * amt); p.setY(i, y + (r - r2) * amt * 0.4);
    }
    g.computeVertexNormals(); return g;
  };

  const island = new T.Group(); scene.add(island);
  /* the floating island: green top, clay-coloured earth underneath */
  mesh(lumpy(new T.CylinderGeometry(7.4, 6.9, 1.0, 16, 1), 0.35, 1, false), M(0x9EDC9A), 0, -0.5, 0, island);
  mesh(lumpy(new T.CylinderGeometry(6.9, 3.6, 2.2, 14, 2), 0.5, 2, false), M(0xE7B98C), 0, -2.1, 0, island);
  mesh(lumpy(new T.CylinderGeometry(3.6, 0.6, 1.8, 10, 1), 0.4, 3, false), M(0xD9A273), 0, -4.1, 0, island);

  /* Mount Tsukuba (紫峰 = "the purple peak"), as seen from Tsukuba city in the south: a long, low violet ridge on
     forested lower slopes. West (left) Nantai-san 871 m: a rounded hump. A shallow saddle (Miyukigahara) just east of it.
     East (right) Nyotai-san 877 m: the higher, sharper top, with a steep east face and a long tail down to the plain.
     Both pieces stand on their own base at y=0, so the rise and the hop (which scale peaks[] upward) keep working. */
  const peaks: any[] = [];
  /* forested lower slopes: a wide, low dome (lathe profile: [radius, height] as shares) */
  const DOME = [[1, 0], [0.86, 0.16], [0.68, 0.36], [0.5, 0.56], [0.34, 0.74], [0.2, 0.88], [0.09, 0.97], [0, 1]];
  peaks.push(mesh(lumpy(new T.LatheGeometry(DOME.map(([a, b]) => new T.Vector2(a * 5.8, b * 1.3)), 13), 0.4, 11), M(0x7FCB98), 0, 0, -1.4, island));
  /* the ridge line, west → east: [position −1…1, height as a share of Nyotai] */
  const PROFILE = [[-1, 0], [-0.74, 0.32], [-0.5, 0.58], [-0.36, 0.72], [-0.26, 0.78], [-0.16, 0.74], [-0.1, 0.72], /* Nantai, saddle */
    [0.04, 0.85], [0.16, 0.97], [0.2, 1], [0.25, 0.93], [0.32, 0.8], [0.53, 0.58], [0.79, 0.3], [1, 0]]; /* Nyotai, steep east face, long tail */
  const L = 5.2, DZ = 2.5, HMAX = 2.6, NZ = 8, STEPS = 2; /* about 4 : 1, long and low like the real mountain; coarse facets = clay */
  const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const P = (i: number) => PROFILE[Math.max(0, Math.min(PROFILE.length - 1, i))];
  const cols: number[][] = []; /* smooth (Catmull-Rom) ridge through the profile points */
  for (let k = 0; k < PROFILE.length - 1; k++) for (let s = 0; s < STEPS; s++) {
    const t = s / STEPS; cols.push([cr(P(k - 1)[0], P(k)[0], P(k + 1)[0], P(k + 2)[0], t), Math.max(0, cr(P(k - 1)[1], P(k)[1], P(k + 1)[1], P(k + 2)[1], t))]);
  }
  cols.push(PROFILE[PROFILE.length - 1]);
  const west = new T.Color(0xA28DE8), east = new T.Color(0x8F79DD); /* Nantai a little lighter, Nyotai a little deeper */
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  cols.forEach(([u, h]) => {
    const c = west.clone().lerp(east, (u + 1) / 2);
    for (let j = 0; j <= NZ; j++) {
      const t = (j / NZ) * 2 - 1; /* rounded north–south cross-section, 0 at the foot */
      pos.push(u * L, HMAX * h * Math.pow(Math.max(0, 1 - t * t), 0.6), t * DZ); col.push(c.r, c.g, c.b);
    }
  });
  for (let i = 0; i < cols.length - 1; i++) for (let j = 0; j < NZ; j++) {
    const a = i * (NZ + 1) + j, b = a + NZ + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); /* faces point up */
  }
  const ridge = new T.BufferGeometry();
  ridge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ridge.setAttribute('color', new T.Float32BufferAttribute(col, 3)); ridge.setIndex(idx);
  const ridgeM = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 }); mats.push(ridgeM);
  peaks.push(mesh(lumpy(ridge, 0.06, 12), ridgeM, 0, 0, -1.4, island));

  /* rice paddies on the Tsukuba plain, in front of the mountain */
  const padC = [0x9ADB7E, 0xC6E98C, 0xF2D46B, 0xB2E27F];
  const R = rng(7);
  for (let gx = -4; gx <= 4; gx++) for (let gz = 0; gz < 3; gz++) {
    const x = gx * 1.05 + (gz % 2) * 0.3, z = 2.4 + gz * 1.0; if (Math.hypot(x, z) > 6.3) continue;
    mesh(new T.BoxGeometry(0.92, 0.08, 0.84), M(padC[Math.floor(R() * padC.length)]), x, 0.04, z, island);
  }
  /* round clay trees that hop after the peaks */
  const trees: { o: any; d: number; v: number; s: number; at: number }[] = [];
  const treeC = [0x4FB47A, 0x63C38A, 0x3FA56E, 0x7BD08F];
  const spots: [number, number][] = [[-5.2, 0.6], [-4.4, -1.8], [-3.6, 1.4], [4.6, 0.4], [5.3, -1.4], [3.7, 1.3], [-2.9, -3.6], [3.1, -3.5], [-5.6, -0.7], [5.8, 1.1], [0.2, 1.4], [-1.4, 1.7]];
  spots.forEach(([x, z], i) => {
    const g = new T.Group(); g.position.set(x, 0, z); island.add(g);
    mesh(new T.CylinderGeometry(0.09, 0.12, 0.45, 6), M(0x9A6A45), 0, 0.22, 0, g);
    const s = 0.42 + R() * 0.22; mesh(new T.IcosahedronGeometry(s, 0), M(treeC[i % treeC.length]), 0, 0.45 + s * 0.85, 0, g);
    trees.push({ o: g, d: Math.hypot(x, z + 1.4), v: 0, s: 1, at: 0 });
  });
  /* a little red torii, like the gate on the way up to Tsukubasan Shrine */
  const torii = new T.Group(); torii.position.set(-2.9, 0, 2.2); torii.rotation.y = 0.35; island.add(torii);
  const red = M(0xE8473B);
  mesh(new T.CylinderGeometry(0.07, 0.08, 1.0, 8), red, -0.42, 0.5, 0, torii); mesh(new T.CylinderGeometry(0.07, 0.08, 1.0, 8), red, 0.42, 0.5, 0, torii);
  mesh(new T.BoxGeometry(1.25, 0.11, 0.16), red, 0, 1.04, 0, torii); mesh(new T.BoxGeometry(1.0, 0.07, 0.1), M(0x2B2B3A), 0, 0.82, 0, torii);

  /* clouds and the sun / moon */
  const sky = new T.Group(); scene.add(sky);
  const cloudM = M(0xFFFFFF, 0x2a2f40);
  const cloud = (x: number, y: number, z: number, s: number) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); sky.add(g);
    [[0, 0, 0, 0.7], [0.65, -0.1, 0.1, 0.5], [-0.6, -0.12, 0, 0.48], [0.2, 0.25, -0.1, 0.45]].forEach(([a, b, c, r]) => mesh(new T.IcosahedronGeometry(r, 1), cloudM, a, b, c, g)); return g; };
  cloud(-5.8, 5.6, -2, 1.1); cloud(4.2, 5.0, -3.5, 0.9); cloud(-1.4, 6.6, -5, 0.8);
  const sunM = M(0xFFD45C, 0xFFB800); const sun = mesh(new T.IcosahedronGeometry(0.75, 1), sunM, 5.4, 6.6, -4.5, sky);

  const theme = () => {
    const n = isNight();
    hemi.color.set(n ? 0x9aa6ff : 0xffffff); hemi.groundColor.set(n ? 0x1d2a55 : 0x9fd3b0); hemi.intensity = n ? 0.75 : 1.25;
    sunL.color.set(n ? 0xb9c4ff : 0xfff1dc); sunL.intensity = n ? 0.7 : 1.7;
    sunM.color.set(n ? 0xF2F0FF : 0xFFD45C); sunM.emissive.set(n ? 0xC9CCFF : 0xFFB800);
    cloudM.color.set(n ? 0xC9D0F2 : 0xFFFFFF); cloudM.emissive.set(n ? 0x101530 : 0x2a2f40);
  };
  theme();

  /* ---- camera, framing and springs ---- */
  const S = { yaw: -0.28, pitch: 0.3, dist: 26, tYaw: -0.28, tPitch: 0.3, tDist: 26, vYaw: 0, vPitch: 0, vDist: 0, hop: 1, vHop: 0 };
  const BASE_YAW = -0.28, BASE_PITCH = 0.3, DIST = 26;
  const calm = still();
  let W = 1, H = 1, intro0 = calm ? -1 : performance.now();
  /* half the island's on-screen width, as a share of the frame height (measured: ≈0.64, plus a little air) */
  const HALF = 0.68, GAP = 16;
  const layout = () => {
    const r = host.getBoundingClientRect(); W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setSize(W, H, false);
    /* wide card: the island floats on the right of the text; narrow (phone): a band at the top.
       CSS decides which (--tsu-mode) and how tall the band is (padding-top), so text and island never disagree. */
    const cs = getComputedStyle(card);
    const wide = cs.getPropertyValue('--tsu-mode').trim() !== 'narrow';
    let boxH: number, cx: number, cy: number;
    if (wide) {
      /* right edge of everything that is not the stage (Tsunagi, bubble, buttons, story) */
      let textR = 0;
      card.querySelectorAll(':scope > :not(.tsu-stage-3d), .tsu-bubble').forEach((el: Element) => { textR = Math.max(textR, el.getBoundingClientRect().right - r.left); });
      const room = W - GAP - Math.max(textR + GAP, W * 0.5); /* never cross the text, never past the middle */
      boxH = Math.max(H * 0.5, Math.min(H * 0.98, room / (2 * HALF)));
      cx = W - GAP - boxH * HALF; cy = H * 0.5;
    } else {
      const band = Math.max(80, parseFloat(cs.paddingTop) || W / 1.5);
      boxH = Math.min(band - 8, W / 1.5); cx = W / 2; cy = boxH * 0.5 + 4;
    }
    const FH = boxH, FW = boxH * 1.6;
    cam.aspect = FW / FH; cam.setViewOffset(FW, FH, FW / 2 - cx, FH / 2 - cy, W, H); cam.updateProjectionMatrix();
  };
  const place = () => {
    const cp = Math.cos(S.pitch);
    cam.position.set(Math.sin(S.yaw) * cp * S.dist, 1.4 + Math.sin(S.pitch) * S.dist, Math.cos(S.yaw) * cp * S.dist);
    cam.lookAt(0, 1.6, 0);
  };
  const spring = (x: number, v: number, t: number, k: number, d: number) => { v = (v + (t - x) * k) * d; return [x + v, v]; };

  let raf = 0, visible = true, alive = true;
  const frame = (now: number) => {
    raf = 0; if (!alive) return;
    let busy = false;
    /* intro: peaks rise one after another, camera settles (≈1.2 s, once) */
    if (intro0 > 0) {
      const t = now - intro0;
      peaks.forEach((p, i) => { const k = Math.min(1, Math.max(0, (t - 120 - i * 40 * 3) / 500)); p.scale.set(1, 0.04 + 0.96 * backOut(k), 1); });
      const k = Math.min(1, t / 1200); const e = smoothOut(k);
      S.dist = 38 - (38 - DIST) * e; S.pitch = 0.08 + (BASE_PITCH - 0.08) * e; S.tDist = S.dist;
      if (t < 1300) busy = true; else { intro0 = 0; S.dist = S.tDist = DIST; }
    } else if (!calm) {
      let r = spring(S.yaw, S.vYaw, S.tYaw, 0.06, 0.8); S.yaw = r[0]; S.vYaw = r[1];
      r = spring(S.pitch, S.vPitch, S.tPitch, 0.06, 0.8); S.pitch = r[0]; S.vPitch = r[1];
      r = spring(S.hop, S.vHop, 1, 0.22, 0.8); S.hop = r[0]; S.vHop = r[1];
      const sq = 1 / Math.sqrt(Math.max(0.5, S.hop));
      peaks.forEach(p => p.scale.set(sq, S.hop, sq));
      trees.forEach(tr => {
        if (tr.at && now >= tr.at) { tr.v += 0.32; tr.at = 0; }
        const q = spring(tr.s, tr.v, 1, 0.25, 0.78); tr.s = q[0]; tr.v = q[1];
        tr.o.scale.set(1 / Math.sqrt(Math.max(0.5, tr.s)), tr.s, 1 / Math.sqrt(Math.max(0.5, tr.s)));
        if (tr.at || Math.abs(tr.v) > 1e-4 || Math.abs(tr.s - 1) > 1e-4) busy = true;
      });
      if (Math.abs(S.vYaw) + Math.abs(S.vPitch) + Math.abs(S.vHop) > 1e-5 || Math.abs(S.tYaw - S.yaw) + Math.abs(S.tPitch - S.pitch) + Math.abs(S.hop - 1) > 1e-4) busy = true;
    }
    place(); renderer.render(scene, cam);
    if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };

  /* interaction (on the whole greeting card; buttons and Tsunagi keep their own taps) */
  const onMove = (e: PointerEvent) => {
    if (calm || intro0 > 0) return;
    const r = card.getBoundingClientRect(); const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    S.tYaw = BASE_YAW + Math.max(-1, Math.min(1, nx)) * 0.22; S.tPitch = BASE_PITCH - Math.max(-1, Math.min(1, ny)) * 0.06; kick();
  };
  const onLeave = () => { S.tYaw = BASE_YAW; S.tPitch = BASE_PITCH; kick(); };
  const onDown = (e: PointerEvent) => {
    if (calm || intro0 > 0) return;
    const t = e.target as HTMLElement; if (t && t.closest && t.closest('button, a, .tsu-fig, .tsu-bubble, .tsu-story')) return;
    S.vHop -= 0.16; const now = performance.now();
    trees.forEach(tr => { tr.at = now + 80 + Math.round(tr.d) * 40; }); /* 40 ms ripple outward from the mountain */
    kick();
  };
  card.addEventListener('pointermove', onMove); card.addEventListener('pointerleave', onLeave); card.addEventListener('pointerdown', onDown);
  const ro = new ResizeObserver(() => { layout(); kick(); }); ro.observe(host);
  const io = new IntersectionObserver(es => { visible = es.some(x => x.isIntersecting); if (visible) kick(); }); io.observe(host);
  const onVis = () => { if (!document.hidden) kick(); }; document.addEventListener('visibilitychange', onVis);
  const mo = new MutationObserver(() => { theme(); kick(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null; const onMq = () => { theme(); kick(); }; mq?.addEventListener?.('change', onMq);

  layout(); place(); renderer.render(scene, cam); onReady(); if (intro0 > 0) { intro0 = performance.now(); kick(); }

  return () => {
    alive = false; if (raf) cancelAnimationFrame(raf);
    card.removeEventListener('pointermove', onMove); card.removeEventListener('pointerleave', onLeave); card.removeEventListener('pointerdown', onDown);
    ro.disconnect(); io.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', onVis); mq?.removeEventListener?.('change', onMq);
    geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); renderer.dispose(); try { renderer.forceContextLoss(); } catch { /* ignore */ }
    renderer.domElement.remove();
  };
}

/** the still drawing: shown first, and kept when 3D is off or cannot run */
function StageSketch() {
  return (
    <svg className="tsu-stage-sketch" viewBox="0 0 320 200" aria-hidden="true" focusable="false">
      <ellipse cx="160" cy="150" rx="150" ry="26" fill="#9EDC9A" />
      <path d="M12 152 Q160 214 308 152 L250 184 Q160 222 70 184 Z" fill="#E7B98C" />
      {/* the same ridge line as the 3D model: Nantai's rounded hump (west, left), a shallow saddle,
          Nyotai's higher, sharper top (east, right), its steep east face and the long tail to the plain */}
      <defs><linearGradient id="tsu-ridge" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#A28DE8" /><stop offset="1" stopColor="#8F79DD" /></linearGradient></defs>
      <path d="M40 140 C58 129 84 114 100 105 C108 100 118 94 129 93 C136 93 141 96 148 97 C156 96 166 88 179 82 C182 80 186 79 188 81 C192 85 194 89 198 92 C210 100 240 116 280 140 Z" fill="url(#tsu-ridge)" />
      <path d="M30 147 C70 128 112 120 160 119 C208 120 250 128 290 147 Z" fill="#7FCB98" />
      <circle cx="268" cy="44" r="12" fill="#FFD45C" />
    </svg>
  );
}

export function TsukubaStage() {
  const host = useRef<HTMLDivElement | null>(null);
  const [on3d, setOn3d] = useState(false);
  useEffect(() => {
    const el = host.current; const card = el?.parentElement; if (!el || !card) return;
    if (lowEnd()) return; /* old tablets: keep the drawing */
    let stop: (() => void) | null = null; let dead = false;
    loadThree().then(T => {
      if (dead) return;
      try { stop = makeStage(T, el, card, () => setOn3d(true)); } catch { setOn3d(false); }
    }).catch(() => { /* CDN blocked: keep the drawing */ });
    return () => { dead = true; if (stop) stop(); };
  }, []);
  return <div ref={host} className={'tsu-stage-3d' + (on3d ? ' is-3d' : '')} aria-hidden="true"><StageSketch /></div>;
}

export const STAGE_CSS = `
html.ua-clay .tsu-hello.tsu-stage{ position:relative; isolation:isolate; max-width:none; min-height:17.5rem; margin:.6rem 0 1.4rem;
  padding:1.6rem clamp(1rem,3vw,2rem) 1.1rem; border:0; border-radius:34px;
  background:linear-gradient(180deg, var(--clay-sky1) 0%, var(--clay-sky2) 55%, var(--clay-sky3) 100%);
  box-shadow:var(--clay-drop), inset 0 -8px 18px rgba(38,54,120,.10), inset 0 6px 12px rgba(255,255,255,.7); }
html.ua-clay .tsu-stage-3d{ position:absolute; inset:0; z-index:-1; overflow:hidden; border-radius:inherit; pointer-events:none; }
html.ua-clay .tsu-stage-canvas{ position:absolute; inset:0; width:100%!important; height:100%!important; opacity:0; transition:opacity var(--ua-emph) var(--ua-smooth); }
html.ua-clay .tsu-stage-3d.is-3d .tsu-stage-canvas{ opacity:1; }
html.ua-clay .tsu-stage-sketch{ position:absolute; right:3%; bottom:2%; width:min(34%, 380px); height:auto; transition:opacity var(--ua-emph) var(--ua-smooth); }
html.ua-clay .tsu-stage-3d.is-3d .tsu-stage-sketch{ opacity:0; }
html.ua-clay .tsu-stage .tsu{ justify-content:flex-start; }
html.ua-clay .tsu-stage .tsu-hello-row{ justify-content:flex-start; }
html.ua-clay .tsu-stage .tsu-story{ max-width:62ch; padding:.6rem .9rem; border-radius:20px; background:color-mix(in srgb, var(--u-card) 88%, transparent); box-shadow:var(--clay-drop), var(--clay-in); }
/* --tsu-mode tells layout() which arrangement CSS chose, so the island and the text always agree */
@media (min-width:900px){
  html.ua-clay .tsu-hello.tsu-stage{ --tsu-mode:wide; }
  html.ua-clay .tsu-stage > :not(.tsu-stage-3d){ max-width:min(62%, 620px); }
  /* the bubble keeps its fixed height but fits inside the text column (it used to spill onto the island) */
  html.ua-clay .tsu-stage .tsu-bubble{ flex:1 1 auto; width:auto; min-width:0; max-width:440px; }
}
@media (max-width:899px){
  /* the island's band = this padding (layout() reads it), so the bubble never sits on the island */
  html.ua-clay .tsu-hello.tsu-stage{ --tsu-mode:narrow; padding-top:min(52vw, 14rem); }
  html.ua-clay .tsu-stage .tsu, html.ua-clay .tsu-stage .tsu-hello-row{ justify-content:center; }
  html.ua-clay .tsu-stage-sketch{ left:50%; right:auto; top:.4rem; bottom:auto; transform:translateX(-50%); width:min(70%, 300px); }
}
@media (prefers-reduced-motion: reduce){ html.ua-clay .tsu-stage-canvas, html.ua-clay .tsu-stage-sketch{ transition:none; } }
`;
(function start() {
  if (typeof document === 'undefined' || document.getElementById('ua-stage-css')) return;
  const st = document.createElement('style'); st.id = 'ua-stage-css'; st.textContent = STAGE_CSS; document.head.appendChild(st);
})();
