// @ts-nocheck -- canvas drawing ported line for line from papercraft's harness-2d.js; checked by browser QA and world tests
/* 📄 Paper stage (2D Canvas) for the World Gateway: the papercraft skill's FIXED 2D harness
   (templates/popup-2d/harness-2d.js, papercraft v0.3.0, MIT), ported to live inside one React component.
   What is kept exactly: the pitched projection with mild perspective, the printed ground drawn in depth strips, the
   tilt-shift blur baked into each print and the ground, printed cards on hinges at their bases (FlapSpring), cast
   shadows projected along the light, contact pools, the forward fold with flat-stack order (far cards rise first),
   card shading from the key + a frontal fill, the warm vignette, the [0, 0.05] s clock clamp and the capture hook.
   What changed for the app: the canvas is the component's (not a full-page #c), the size is the container's (not the
   window), there is no keyboard walking, no sound and no global listeners; the reference frame's aspect is set per
   layout (wide / tall); a scene may draw on the ground (under) and over everything (over) every frame. */
import * as P2 from './paperkit-2d.js';
import { FlapSpring, windSway } from './paper-motion.js';

export function createStage({ canvas, view = {}, aspect = 10 / 16, light = [-0.7, 1.1, 0.4], grade = 'saturate(1.22) contrast(1.06)',
  ground = '#cfc4a1', shadow = '#6e3010', kraft = '#c9a77c', cssW = 960, dpr = 1, deferResize = false }) {
  const T0 = performance.now();
  const VIEW = { pitch: 40, dist: 70, across: 54, focus: 0.55, band: 0.3, ramp: 0.3, maxBlur: 9, ...view };
  const sinP = Math.sin(VIEW.pitch * Math.PI / 180), cosP = Math.cos(VIEW.pitch * Math.PI / 180);
  const L = (() => { const n = Math.hypot(...light); return light.map((v) => v / n); })();
  const cv = canvas, g0 = cv.getContext('2d'); let g = g0;
  if (!g0) return null;                                  // no canvas (tests, very old browsers): the caller shows its fallback
  let S = 1, CX = 0, CY = 0, pendingW = 0, pendingH = 0;
  function ensureCanvas() {
    if (pendingW > 0) { cv.width = pendingW; cv.height = pendingH; pendingW = 0; pendingH = 0; }
  }
  function resize(w, d, defer = false) {
    const r = Math.min(Math.max(1, d || 1), 2);
    const nw = Math.max(2, Math.round(w * r)), nh = Math.max(2, Math.round(w * aspect * r));
    if (defer) { pendingW = nw; pendingH = nh; }
    else { pendingW = 0; pendingH = 0; cv.width = nw; cv.height = nh; }
    S = nw / VIEW.across; CX = nw / 2; CY = nh / 2;
  }
  resize(cssW, dpr, deferResize);
  const depthK = (z) => VIEW.dist / (VIEW.dist - z * cosP);
  const proj = (x, y, z) => { const k = depthK(z); return [CX + x * S * k, CY + (z * sinP - y * cosP) * S * k, k]; };
  const S0 = S, H0 = pendingH || cv.height;              // prints and blurs are made once for this size; resizes rescale them
  const Q = Math.min(44, Math.max(14, S0 * 1.25));      // print px per unit: near the on-screen size (a big downscale rings into halos)
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const blurAt = (fy) => { const d = Math.max(0, Math.abs(fy - VIEW.focus) - VIEW.band / 2); return VIEW.maxBlur * (H0 / 1080) * Math.min(1, d / VIEW.ramp); };
  const sheet = P2.paperSheet({ size: 512, color: '#fbf4e8', seed: 9 });
  const REF_H = aspect * VIEW.across;
  const zAt = (fy) => { const v = (fy - 0.5) * REF_H; return v * VIEW.dist / (sinP * VIEW.dist + v * cosP); };
  const zTop = zAt(0), zBot = zAt(1), halfAt = (z) => (VIEW.across / 2) / depthK(z);
  /** screen fraction (0..1 of the canvas) of a world point: where the HTML signboards go */
  const frac = (x, y, z) => { const [sx, sy] = proj(x, y, z); return [sx / cv.width, sy / cv.height]; };

  // ---- the printed ground ------------------------------------------------------------------------------------------
  const GX0 = -Math.ceil(halfAt(zTop) + 8), GX1 = -GX0, GZ0 = Math.floor(zTop - 8), GZ1 = Math.ceil(zBot + 6), GQ = Math.min(18, Q);
  let groundSheet = null, groundLayer = null, groundLayerCache = new Map();
  function printGround(draw, { seed = 31 } = {}) {
    const rnd = P2.rng(seed);
    const c = mk((GX1 - GX0) * GQ, (GZ1 - GZ0) * GQ), x = c.getContext('2d'), W = c.width, H = c.height;
    const X = (wx) => (wx - GX0) * GQ, Z = (wz) => (wz - GZ0) * GQ;
    x.fillStyle = ground; x.fillRect(0, 0, W, H);
    const washes = (cols) => {
      for (const [n, r0, r1, a] of [[50, 8, 20, 0.3], [180, 2.5, 7, 0.2], [600, 0.5, 1.6, 0.12]]) for (let i = 0; i < n; i++) {
        const px = rnd() * W, py = rnd() * H, r = (r0 + rnd() * (r1 - r0)) * GQ, col = cols[Math.floor(rnd() * cols.length)];
        const gr = x.createRadialGradient(px, py, 0, px, py, r);
        gr.addColorStop(0, P2.rgba(col, a * 0.6)); gr.addColorStop(0.78, P2.rgba(col, a)); gr.addColorStop(0.9, P2.rgba(P2.shade(col, -0.15), a * 1.2)); gr.addColorStop(1, P2.rgba(col, 0));
        x.fillStyle = gr; x.fillRect(px - r, py - r, 2 * r, 2 * r);
      }
    };
    const line = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w * GQ; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([wx, wz], i) => (i ? x.lineTo(X(wx), Z(wz)) : x.moveTo(X(wx), Z(wz)))); x.stroke(); };
    const drifts = (fn, { n = 14000, inside = 0.55, outside = 0.02, threshold = 0.6 } = {}) => {
      const mask = P2.tileNoise(128, 7, rnd), at = (px, py) => mask[(Math.floor(py / H * 128) & 127) * 128 + (Math.floor(px / W * 128) & 127)];
      for (let k = 0; k < n; k++) { const px = rnd() * W, py = rnd() * H; if (rnd() > (at(px, py) > threshold ? inside : outside)) continue; fn(px, py); }
    };
    draw({ x, W, H, GQ, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, line, drifts });
    x.globalCompositeOperation = 'multiply'; x.fillStyle = x.createPattern(sheet, 'repeat'); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    /* 25 Nov 2026 perf: bake colour `grade` once into `groundSheet` at build time so `buildGroundLayer()` never invokes
       expensive full-canvas CSS filters during resizes or animation frames. */
    if (grade && grade !== 'none') {
      const graded = mk(W, H), gx = graded.getContext('2d');
      gx.filter = grade; gx.drawImage(c, 0, 0); gx.filter = 'none';
      groundSheet = graded;
    } else {
      groundSheet = c;
    }
    groundLayer = null;
    groundLayerCache.clear();
  }
  function buildGroundLayer() {
    const key = cv.width + 'x' + cv.height;
    const cached = groundLayerCache.get(key);
    if (cached) { groundLayer = cached; return; }
    const c = mk(cv.width, cv.height), x = c.getContext('2d');
    x.fillStyle = ground; x.fillRect(0, 0, c.width, c.height);
    if (groundSheet) {
      x.imageSmoothingQuality = 'low';
      const N = 160, dz = (GZ1 - GZ0) / N;
      for (let i = 0; i < N; i++) {
        const z0 = GZ0 + i * dz, z1 = z0 + dz, [, y0] = proj(0, 0, z0), [, , k] = proj(0, 0, (z0 + z1) / 2), [, y2] = proj(0, 0, z1);
        x.drawImage(groundSheet, 0, (z0 - GZ0) * GQ, groundSheet.width, dz * GQ, CX + GX0 * S * k, y0, (GX1 - GX0) * S * k, y2 - y0 + 0.75);
      }
    }
    if (VIEW.maxBlur > 0) {   /* App change: maxBlur 0 = no tilt-shift at all (a sharp map that reads on a phone) */
      const b = mk(cv.width, cv.height), bx = b.getContext('2d');
      bx.filter = `blur(${VIEW.maxBlur * (cv.height / 1080)}px)`; bx.drawImage(c, 0, 0); bx.filter = 'none';
      bx.globalCompositeOperation = 'destination-in';
      const gr = bx.createLinearGradient(0, 0, 0, cv.height);
      for (let i = 0; i <= 24; i++) gr.addColorStop(i / 24, `rgba(0,0,0,${blurAt(i / 24) / Math.max(1e-6, VIEW.maxBlur * (H0 / 1080))})`);
      bx.fillStyle = gr; bx.fillRect(0, 0, cv.width, cv.height);
      x.drawImage(b, 0, 0);
    }
    groundLayer = c;
    if (groundLayerCache.size >= 3) groundLayerCache.clear();
    groundLayerCache.set(key, c);
  }

  // ---- pieces --------------------------------------------------------------------------------------------------------
  const pieces = [];
  const decks = [];
  function piece(pts, paint, { x = 0, z = 0, y = 0, seed = pieces.length * 7 + 3, sway = 0, yaw = 0, slotted = false, sharp = false, holes = null, float = false, group = null, rim = 0.05, live = false, layer = null, orderBias = 0, hiRes = 1, clay = false } = {}) {
    /* hiRes: print this card at hiRes x the map's usual px-per-unit. Hero characters (Tsunagi, Gama-chan) are small on screen, so at
       the shared Q (<= 44) they were baked ~100 px wide and then stretched on retina screens, which looked pixelated whatever
       the source picture's quality. clay: a real clay picture (Tsunagi) prints with no paper fibres or tooth laid over it. */
    const pr = P2.printCard(pts, { pxPerUnit: Q * Math.max(1, hiRes), sheet: clay ? null : sheet, tooth: clay ? 0 : 0.45, seed, holes, paint: (P) => {
      paint(P);
      P.draw((gg) => { const gr = gg.createLinearGradient(0, P.box.y0, 0, P.box.y0 + 0.4); gr.addColorStop(0, 'rgba(60,34,14,0.14)'); gr.addColorStop(1, 'rgba(60,34,14,0)'); gg.fillStyle = gr; gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.4); });
      P.rim({ width: rim, skip: (x0, y0, x1, y1) => Math.abs(y0 - P.box.y0) < 1e-6 && Math.abs(y1 - P.box.y0) < 1e-6 });
    } });
    const q = pr.pxPerUnit, box = pr.box, [, by0, k0] = proj(x, 0, z);
    const fy = (by0 - box.h * 0.5 * cosP * S0 * k0) / H0;
    const blur = sharp ? 0 : blurAt(fy) * q / (S0 * k0), pad = Math.ceil(blur * 2 + 4);
    const cy = Math.cos(yaw);
    const wrapInit = (d) => Math.max(0, (d + 0.3) / 1.3);
    /* 25 Nov 2026 perf: pre-bake upright key-light shading + slotted cross-fin directly into `img`, and flat shading into
       `back`, once when the card is printed. Avoids allocating 151 extra `dark` canvases and cuts per-card frame draws from
       2–4 alpha-blended passes down to 1 axis-aligned drawImage. */
    const nLUpright = L[2] * cy - Math.sin(yaw) * L[0];
    const litUpright = Math.min(1, 0.62 + 0.3 * wrapInit(nLUpright) + 0.12 * Math.max(0, cosP));
    const darkUpright = Math.min(0.9, (1 - litUpright) * 0.9);
    const img = mk(pr.canvas.width + 2 * pad, pr.canvas.height + 2 * pad);
    {
      const c = img.getContext('2d');
      c.filter = (blur > 0.4 ? `blur(${blur}px) ` : '') + grade;
      c.drawImage(pr.canvas, pad, pad);
      c.filter = 'none';
      if (darkUpright > 0.005) {
        c.globalCompositeOperation = 'source-atop';
        c.fillStyle = `rgba(42,22,8,${darkUpright})`;
        c.fillRect(0, 0, img.width, img.height);
        c.globalCompositeOperation = 'source-over';
      }
      if (slotted) {
        const fin = mk(img.width, img.height), fc = fin.getContext('2d');
        const uCenter = pad - box.x0 * q;
        fc.translate(uCenter, 0); fc.scale(0.16, 1); fc.translate(-uCenter, 0);
        fc.filter = (blur > 0.4 ? `blur(${blur}px) ` : '') + grade;
        fc.drawImage(pr.canvas, pad, pad);
        fc.filter = 'none';
        fc.setTransform(1, 0, 0, 1, 0, 0);
        const darkFin = Math.min(0.9, darkUpright + 0.22);
        fc.globalCompositeOperation = 'source-atop';
        fc.fillStyle = `rgba(42,22,8,${darkFin})`;
        fc.fillRect(0, 0, fin.width, fin.height);
        c.drawImage(fin, 0, 0);
      }
    }
    const tint = (src, col) => { const c = mk(src.width, src.height), xx = c.getContext('2d'); xx.drawImage(src, 0, 0); xx.globalCompositeOperation = 'source-in'; xx.fillStyle = col; xx.fillRect(0, 0, c.width, c.height); return c; };
    const back = tint(img, P2.mix(pr.mean || kraft, kraft, 0.6));
    {
      const xx = back.getContext('2d');
      xx.globalCompositeOperation = 'multiply'; xx.fillStyle = xx.createPattern(sheet, 'repeat'); xx.fillRect(0, 0, back.width, back.height);
      xx.globalCompositeOperation = 'destination-in'; xx.drawImage(img, 0, 0);
      const litFlat = Math.min(1, 0.62 + 0.3 * wrapInit(L[1]));
      const darkFlat = Math.min(0.9, (1 - litFlat) * 0.9);
      if (darkFlat > 0.005) {
        xx.globalCompositeOperation = 'source-atop';
        xx.fillStyle = `rgba(42,22,8,${darkFlat})`;
        xx.fillRect(0, 0, back.width, back.height);
      }
      xx.globalCompositeOperation = 'source-over';
    }
    const sb = Math.max(1.5, 0.05 * box.h * q / 2) + blur / 2, sp = Math.ceil(sb * 2 + 3);
    const shadowImg = mk(pr.canvas.width / 2 + 2 * sp, pr.canvas.height / 2 + 2 * sp);
    { const xx = shadowImg.getContext('2d'); xx.filter = `blur(${sb}px)`; xx.drawImage(pr.canvas, sp, sp, pr.canvas.width / 2, pr.canvas.height / 2); xx.filter = 'none'; xx.globalCompositeOperation = 'source-in'; xx.fillStyle = shadow; xx.fillRect(0, 0, shadowImg.width, shadowImg.height); }
    /* 25 Nov 2026 perf: pre-shear upright shadow (`shadowUp`) once at build time for live hero cards (`live && !float`)
       so `renderLive()` uses the axis-aligned `drawImage` fast path without allocating extra canvases for static cards. */
    let shadowUp = null;
    if (live && !float) {
      const qs = q / 2, aUp = -L[0] / L[1], bzUp = -L[2] / L[1];
      const A0 = cy, C0 = -aUp, D0 = -sinP * bzUp;
      const corners = [[0, 0], [shadowImg.width, 0], [0, shadowImg.height], [shadowImg.width, shadowImg.height]].map(([u, v]) => [
        A0 * u + C0 * v,
        D0 * v,
      ]);
      const ux0 = Math.floor(Math.min(...corners.map((c) => c[0]))) - 1;
      const ux1 = Math.ceil(Math.max(...corners.map((c) => c[0]))) + 1;
      const uy0 = Math.floor(Math.min(...corners.map((c) => c[1]))) - 1;
      const uy1 = Math.ceil(Math.max(...corners.map((c) => c[1]))) + 1;
      const su = mk(Math.max(2, ux1 - ux0), Math.max(2, uy1 - uy0)), sx = su.getContext('2d');
      sx.globalAlpha = 0.58;
      sx.setTransform(A0, 0, C0, D0, -ux0, -uy0);
      sx.drawImage(shadowImg, 0, 0);
      const baseOffX = (cy * box.x0 + aUp * box.y1) * qs - sp * A0 - sp * C0 + ux0;
      const baseOffY = (sinP * bzUp * box.y1) * qs - sp * D0 + uy0;
      shadowUp = { cv: su, qs, offX: baseOffX, offY: baseOffY };
    }
    const jr = P2.rng(seed * 13 + 5);
    const p = { id: pieces.length, x, z, y, box, q, pad, img, back, shadow: shadowImg, shadowUp, sp, sway, slotted, yaw, float, group, live, layer, orderBias, cy, jit: jr() * 0.04,
      spring: new FlapSpring({ p: 0, size: Math.min(1, box.h / 12) }), wait: 0, pending: false, flip: 1 };
    pieces.push(p);
    return p;
  }

  // ---- drawing (25 Nov 2026: progressive standing cache + single-pass pre-baked cards for 60 fps pop-up folds) --------
  let t = 0;
  const pitchRad = VIEW.pitch * Math.PI / 180;
  const pool = (() => { const c = mk(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, P2.rgba(shadow, 0.9)); gr.addColorStop(0.55, P2.rgba(shadow, 0.45)); gr.addColorStop(1, P2.rgba(shadow, 0)); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })();
  function stateOf(p, withSway) {
    const sway = withSway && p.sway && swayOn ? windSway(t, p.x, p.z, { amp: 1.4 * p.sway, heroHeight: 3.2 }) : 0;
    const phi = (1 - p.spring.p) * Math.PI / 2 + sway * Math.min(1, p.spring.p);
    const [bx, by, pk] = proj(p.x, p.y || 0, p.z);
    return { p, phi, k: Math.cos(phi + pitchRad), bx, by, s: S * pk };
  }
  function drawShadow(s) {
    const { p, phi, bx, by } = s, open01 = Math.min(1, Math.max(0, p.spring.p)); if (open01 < 0.02) return;
    const f = p.flip ?? 1;
    if (p.shadowUp && Math.abs(phi) < 0.03 && Math.abs(f - 1) < 0.02) {
      const su = p.shadowUp, k = s.s / su.qs;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = open01;
      g.drawImage(su.cv, bx + su.offX * k, by + su.offY * k, su.cv.width * k, su.cv.height * k);
      return;
    }
    const a = -Math.cos(phi) * L[0] / L[1], bz = Math.sin(phi) - Math.cos(phi) * L[2] / L[1], qs = p.q / 2, sp = p.sp, { box } = p, Sk = s.s;
    const A = Sk * p.cy * f / qs, Cc = -Sk * a / qs, Dd = -Sk * sinP * bz / qs;
    g.globalAlpha = 0.58 * open01;
    g.setTransform(A, 0, Cc, Dd, bx + Sk * p.cy * f * box.x0 + Sk * a * box.y1 - sp * A - sp * Cc, by + Sk * sinP * bz * box.y1 - sp * Dd);
    g.drawImage(p.shadow, 0, 0);
  }
  function drawContact(s) {
    const o = Math.min(1, Math.max(0, s.p.spring.p)); if (o < 0.05) return;
    const w = s.p.box.w * s.s * s.p.cy * 0.52, h = Math.max(2, 0.4 * s.s * sinP), cx = s.bx + s.s * s.p.cy * (s.p.flip ?? 1) * (s.p.box.x0 + s.p.box.x1) / 2 + w * 0.1;
    g.setTransform(w, 0, 0, h, cx, s.by); g.globalAlpha = 0.82 * o; g.drawImage(pool, -1, -1, 2, 2);
  }
  function drawCardBody(s) {
    const { p, k, bx, by } = s, { box, q, pad } = p, Sk = s.s, sx = Sk * p.cy * (p.flip ?? 1);
    if (Math.abs(k) < 0.004) return;
    g.setTransform(sx / q, 0, 0, k * Sk / q, bx + sx * box.x0 - pad * sx / q, by - k * Sk * box.y1 - k * pad * Sk / q);
    g.drawImage(k > 0 ? p.img : p.back, 0, 0);
  }
  let under = null, over = null, live = null, swayOn = true;
  let baseVer = 0;
  /* ⚡ Static world cache (`baseCv`) when settled, plus a single opaque progressive standing cache (`foldBaseCv`) while
     cards fold: ground + already-standing back-to-front cards are stamped ONCE onto `foldBaseCv`, so each fold frame is
     1 opaque blit + only the few moving cards (25 Nov 2026). */
  const baseCv = mk(cv.width, cv.height); let baseOk = false, foldReadyForBase = false;
  const foldBaseCv = mk(cv.width, cv.height);
  const FLAT_BANDS = ['props', 'trees', 'buildings'];
  const bandCvs = { props: mk(cv.width, cv.height), trees: mk(cv.width, cv.height), buildings: mk(cv.width, cv.height) };
  const bandSheets = {};
  let foldCount = -1, sortedStatic = [], sortedForLen = -1;
  function getSortedStatic() {
    if (sortedForLen !== pieces.length) {
      sortedStatic = pieces.filter((p) => !p.live).sort((a, b) => a.z - b.z);
      sortedForLen = pieces.length;
    }
    return sortedStatic;
  }
  function resetFoldCache() { foldCount = -1; foldReadyForBase = false; }
  function render() {
    if (!folding()) { renderLive(); return; }
    renderFold();
  }
  function initFoldBase() {
    ensureCanvas();
    if (!groundLayer || groundLayer.width !== cv.width || groundLayer.height !== cv.height) buildGroundLayer();
    if (foldBaseCv.width !== cv.width || foldBaseCv.height !== cv.height) {
      foldBaseCv.width = cv.width; foldBaseCv.height = cv.height;
    }
    const fc = foldBaseCv.getContext('2d');
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalAlpha = 1; fc.imageSmoothingQuality = 'low';
    fc.drawImage(groundLayer, 0, 0);
    if (under) { g = fc; try { fc.save(); under(fc, t); fc.restore(); } finally { g = g0; } fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalAlpha = 1; }
    // Permanently flat locked cards lie directly on the ground underneath all standing cards
    const stat = getSortedStatic();
    const lockedFlat = [];
    for (const p of stat) {
      if (!p.hidden && !p.pending && p.spring.atRest && p.spring.p <= 0) lockedFlat.push(stateOf(p, false));
    }
    lockedFlat.sort((a, b) => b.p.z - a.p.z);
    g = fc;
    try {
      fc.globalAlpha = 1;
      for (const s of lockedFlat) drawCardBody(s);
    } finally { g = g0; }
    // Pre-bake stationary flat card-back sheets per layer band into reusable canvases ONCE before fold starts (zero GC!)
    for (const band of FLAT_BANDS) {
      const list = stat.filter((p) => !p.hidden && p.layer === band && p.pending && p.spring.p <= 0);
      if (!list.length) { bandSheets[band] = null; continue; }
      const sc = bandCvs[band];
      if (sc.width !== cv.width || sc.height !== cv.height) { sc.width = cv.width; sc.height = cv.height; }
      const sx = sc.getContext('2d');
      sx.setTransform(1, 0, 0, 1, 0, 0);
      sx.clearRect(0, 0, sc.width, sc.height);
      sx.imageSmoothingQuality = 'low';
      sx.globalAlpha = 1;
      g = sx;
      try {
        for (let j = list.length - 1; j >= 0; j--) drawCardBody(stateOf(list[j], false));
      } finally { g = g0; }
      bandSheets[band] = { cv: sc, list };
    }
    foldCount = 0;
  }
  function renderFold() {
    ensureCanvas();
    if (foldCount < 0 || foldBaseCv.width !== cv.width || foldBaseCv.height !== cv.height) initFoldBase();
    const stat = getSortedStatic();
    const fc = foldBaseCv.getContext('2d');
    // Stamp up to 3 small newly-settled cards (or 1 wide mountain/building card) per frame: zero spike & zero end-of-fold cliff
    let bakedCost = 0;
    g = fc;
    try {
      fc.imageSmoothingQuality = 'low';
      while (foldCount < stat.length && bakedCost < 3) {
        const p = stat[foldCount];
        if (p.hidden || (!p.pending && p.spring.atRest && p.spring.p <= 0)) { foldCount++; continue; }
        if (!p.pending && p.spring.atRest && p.spring.p >= 1) {
          const cost = p.box.w > 10 ? 3 : 1;
          if (bakedCost > 0 && bakedCost + cost > 3) break;
          const s = stateOf(p, false);
          if (!(p.y > 0.01) && !p.float) {
            if (p.box.h >= 1.5 && p.layer !== 'mountains') drawShadow(s);
            if (p.layer !== 'mountains') drawContact(s);
          }
          fc.globalAlpha = 1;
          drawCardBody(s);
          foldCount++;
          bakedCost += cost;
          continue;
        }
        break;
      }
    } finally { g = g0; }

    // Mark foldBaseCv ready to promote on the next renderLive() frame so the last fold frame never double-blits
    if (foldCount >= stat.length && !pieces.some((p) => !p.live && !p.rider && (p.pending || !p.spring.atRest))) {
      foldReadyForBase = true;
      baseOk = true; baseVer++;
    }

    g = g0;
    try {
      g.imageSmoothingQuality = 'low';
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      g.drawImage(foldBaseCv, 0, 0);

      const skipBand = new Set();
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      for (const band of FLAT_BANDS) {
        const bs = bandSheets[band];
        if (bs && bs.cv.width === cv.width && bs.list.every((p) => p.pending && p.spring.p <= 0)) {
          g.drawImage(bs.cv, 0, 0);
          skipBand.add(band);
        }
      }

      const flat = [], activeUp = [];
      for (let i = foldCount; i < stat.length; i++) {
        const p = stat[i];
        if (p.hidden || skipBand.has(p.layer)) continue;
        if (!p.pending && p.spring.atRest && p.spring.p <= 0) continue; // locked flat: already in foldBaseCv
        const s = stateOf(p, false);
        if (s.k <= 0) flat.push(s); else activeUp.push(s);
      }
      g.globalAlpha = 1;
      for (let j = flat.length - 1; j >= 0; j--) drawCardBody(flat[j]);

      for (const s of activeUp) if (!(s.p.y > 0.01) && !s.p.float) drawContact(s);
      g.globalAlpha = 1;
      for (const s of activeUp) {
        if (s.p.y > 0.01 && !s.p.float) { drawContact(s); g.globalAlpha = 1; }
        drawCardBody(s);
      }

      if (live) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.save(); live(g, t); g.restore(); }
      const liveSt = pieces.filter((p) => p.live && !p.hidden).map((p) => stateOf(p, false));
      const liveFlat = liveSt.filter((s) => s.k <= 0).sort((a, b) => b.p.z - a.p.z);
      const liveUp = liveSt.filter((s) => s.k > 0).sort((a, b) => a.p.z - b.p.z);
      for (const s of liveUp) if (!(s.p.y > 0.01) && !s.p.float) drawContact(s);
      g.globalAlpha = 1;
      for (const s of liveFlat) drawCardBody(s);
      for (const s of liveUp) {
        if (s.p.y > 0.01 && !s.p.float) { drawContact(s); g.globalAlpha = 1; }
        drawCardBody(s);
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      if (over) { g.save(); over(g, t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    } finally {
      g = g0;
    }
  }
  function renderBase() {
    ensureCanvas();
    if (baseCv.width !== cv.width || baseCv.height !== cv.height) { baseCv.width = cv.width; baseCv.height = cv.height; }
    paint({ list: pieces.filter((p) => !p.live), target: baseCv.getContext('2d'), ground: true, quality: 'medium' }); baseOk = true; baseVer++;
  }
  function renderLive() {
    ensureCanvas();
    if (foldReadyForBase && foldBaseCv.width === cv.width && foldBaseCv.height === cv.height) {
      foldReadyForBase = false;
      if (baseCv.width !== cv.width || baseCv.height !== cv.height) { baseCv.width = cv.width; baseCv.height = cv.height; }
      const bc = baseCv.getContext('2d');
      bc.setTransform(1, 0, 0, 1, 0, 0); bc.globalAlpha = 1; bc.drawImage(foldBaseCv, 0, 0);
      if (over) { g = bc; try { bc.save(); over(bc, t); bc.restore(); } finally { g = g0; } }
      baseOk = true; baseVer++;
    } else if (!baseOk || baseCv.width !== cv.width) {
      renderBase();
    }
    g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; g0.imageSmoothingQuality = 'low'; g0.drawImage(baseCv, 0, 0);
    if (live) { g0.save(); live(g0, t); g0.restore(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; }
    paint({ list: pieces.filter((p) => p.live), target: g0, ground: false, quality: 'low' });
  }
  function paint({ list, target, ground, quality = 'medium' }) {
    g = target;
    try { paintNow(list, ground, quality); } finally { g = g0; }
  }
  function paintNow(list, ground, quality = 'medium') {
    if (ground) {
      if (!groundLayer || groundLayer.width !== cv.width || groundLayer.height !== cv.height) buildGroundLayer();
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = quality;
      g.drawImage(groundLayer, 0, 0);
      if (under) { g.save(); under(g, t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    }
    g.imageSmoothingQuality = quality;
    const st = list.filter((p) => !p.hidden).map((p) => stateOf(p, true));
    for (const s of st) if (!(s.p.y > 0.01) && !s.p.float) drawShadow(s);
    for (const s of st) if (!(s.p.y > 0.01) && !s.p.float) drawContact(s);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    for (const d of decks) if (d.shadow) { g.save(); d.shadow(); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    const flat = st.filter((s) => s.k <= 0).sort((a, b) => b.p.z - a.p.z), up = st.filter((s) => s.k > 0).sort((a, b) => a.p.z - b.p.z);
    const order = [...flat, ...up];
    for (const d of decks) { const at = order.findIndex((s) => !s.deck && s.k > 0 && s.p.z > d.z + 1e-3); order.splice(at < 0 ? order.length : at, 0, { deck: d }); }
    for (const s of order) {
      if (s.deck) { g.save(); s.deck.draw(); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; continue; }
      if (s.p.y > 0.01 && !s.p.float) { drawShadow(s); drawContact(s); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
      g.globalAlpha = 1;
      drawCardBody(s);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (!ground) return;
    if (over) { g.save(); over(g, t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.45, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * 0.75);
    vg.addColorStop(0, 'rgba(42,23,11,0)'); vg.addColorStop(1, 'rgba(42,23,11,0.05)'); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
  }

  // ---- motion: open / fold, the fixed-step clock, settled test -------------------------------------------------------
  let open = false;
  let hiUpgrade = null;
  /* 25 Nov 2026: layered pop-up timing bands (mountains → river/paddies → village buildings → trees → small props → heroes) */
  const LAYER_BAND = {
    mountains: [0.04, 0.24],
    water: [0.42, 0.30],
    buildings: [0.78, 0.44],
    trees: [1.26, 0.38],
    props: [1.60, 0.36],
    heroes: [1.88, 0.08],
  };
  function setOpen(o, { instant = false, layered = false } = {}) {
    open = o; resetFoldCache(); baseOk = false; hiUpgrade = null;
    const zs = pieces.filter((p) => !p.rider).map((p) => p.z), zMin = Math.min(...zs), zMax = Math.max(...zs);
    for (const p of pieces) {
      if (p.rider) continue;
      if (instant) { p.spring.reset(o ? 1 : 0); p.pending = false; continue; }
      const k = (p.z - zMin) / Math.max(1e-6, zMax - zMin);   // forward folds: the farthest card lies on top, so it rises first
      if (layered && o && p.layer && LAYER_BAND[p.layer]) {
        const [t0, span] = LAYER_BAND[p.layer];
        p.wait = t0 + k * span + (p.orderBias || 0) + p.jit;
      } else {
        p.wait = 0.15 + (o ? k * 1.1 : (1 - k) * 0.6) + p.jit;
      }
      p.pending = true;
    }
    if (instant) {
      for (const p of pieces) if (p.rider) p.spring.p = p.rider.spring.p;   // riders stand with their card at once
    } else {
      for (const p of pieces) if (p.rider) p.spring.reset(o ? 0 : 1);
    }
  }
  /** Upgrade canvas from DPR 1 to `targetDpr` across small background steps (~6 cards/frame) so post-intro sharpening never drops a frame. */
  function stepSharpUpgrade(cssWidth, targetDpr) {
    const r = Math.min(Math.max(1, targetDpr || 1), 2);
    const wantW = Math.max(2, Math.round(cssWidth * r)), wantH = Math.max(2, Math.round(cssWidth * aspect * r));
    if (cv.width === wantW && cv.height === wantH) { hiUpgrade = null; return true; }
    if (!hiUpgrade || hiUpgrade.w !== wantW || hiUpgrade.h !== wantH) {
      const targetCv = mk(wantW, wantH);
      hiUpgrade = { w: wantW, h: wantH, cv: targetCv, step: -1, order: null };
    }
    const prevW = cv.width, prevH = cv.height, prevS = S, prevCX = CX, prevCY = CY, prevG = g;
    try {
      S = wantW / VIEW.across; CX = wantW / 2; CY = wantH / 2;
      const hc = hiUpgrade.cv.getContext('2d');
      g = hc;
      if (hiUpgrade.step < 0) {
        // Step -1: render crisp ground + under onto hiUpgrade.cv
        hc.fillStyle = ground; hc.fillRect(0, 0, wantW, wantH);
        if (groundSheet) {
          hc.imageSmoothingQuality = 'medium';
          const N = 160, dz = (GZ1 - GZ0) / N;
          for (let i = 0; i < N; i++) {
            const z0 = GZ0 + i * dz, z1 = z0 + dz, [, y0] = proj(0, 0, z0), [, , k] = proj(0, 0, (z0 + z1) / 2), [, y2] = proj(0, 0, z1);
            hc.drawImage(groundSheet, 0, (z0 - GZ0) * GQ, groundSheet.width, dz * GQ, CX + GX0 * S * k, y0, (GX1 - GX0) * S * k, y2 - y0 + 0.75);
          }
        }
        if (under) { hc.save(); under(hc, t); hc.restore(); hc.setTransform(1, 0, 0, 1, 0, 0); hc.globalAlpha = 1; }
        const st = pieces.filter((p) => !p.live && !p.hidden).map((p) => stateOf(p, true));
        const flat = st.filter((s) => s.k <= 0).sort((a, b) => b.p.z - a.p.z), up = st.filter((s) => s.k > 0).sort((a, b) => a.p.z - b.p.z);
        hiUpgrade.st = st;
        hiUpgrade.order = [...flat, ...up];
        hiUpgrade.shadowIdx = 0;
        hiUpgrade.step = 0;
        return false;
      }
      hc.imageSmoothingQuality = 'medium';
      // Phase A: cast + contact shadows in small batches of 8
      if (hiUpgrade.shadowIdx < hiUpgrade.st.length) {
        const end = Math.min(hiUpgrade.st.length, hiUpgrade.shadowIdx + 8);
        for (let i = hiUpgrade.shadowIdx; i < end; i++) {
          const s = hiUpgrade.st[i];
          if (!(s.p.y > 0.01) && !s.p.float) { drawShadow(s); drawContact(s); }
        }
        hiUpgrade.shadowIdx = end;
        return false;
      }
      // Phase B: card bodies in small batches of 12
      if (hiUpgrade.step < hiUpgrade.order.length) {
        const end = Math.min(hiUpgrade.order.length, hiUpgrade.step + 12);
        for (let i = hiUpgrade.step; i < end; i++) {
          const s = hiUpgrade.order[i];
          if (s.p.y > 0.01 && !s.p.float) { drawShadow(s); drawContact(s); }
          hc.globalAlpha = 1;
          drawCardBody(s);
        }
        hiUpgrade.step = end;
        return false;
      }
      // Phase C: finalize over + vignette, then swap atomically into cv & baseCv
      hc.setTransform(1, 0, 0, 1, 0, 0); hc.globalAlpha = 1;
      if (over) { hc.save(); over(hc, t); hc.restore(); hc.setTransform(1, 0, 0, 1, 0, 0); hc.globalAlpha = 1; }
      const vg = hc.createRadialGradient(wantW / 2, wantH / 2, wantH * 0.45, wantW / 2, wantH / 2, Math.max(wantW, wantH) * 0.75);
      vg.addColorStop(0, 'rgba(42,23,11,0)'); vg.addColorStop(1, 'rgba(42,23,11,0.05)'); hc.fillStyle = vg; hc.fillRect(0, 0, wantW, wantH);
    } finally {
      g = prevG;
      if (hiUpgrade && hiUpgrade.step < (hiUpgrade.order ? hiUpgrade.order.length : 999999)) {
        S = prevS; CX = prevCX; CY = prevCY;
      }
    }
    // Commit finished sharp canvas!
    cv.width = wantW; cv.height = wantH;
    S = wantW / VIEW.across; CX = wantW / 2; CY = wantH / 2;
    groundLayer = null;
    baseCv.width = wantW; baseCv.height = wantH;
    baseCv.getContext('2d').drawImage(hiUpgrade.cv, 0, 0);
    // Deterministically release temporary offscreen backing store immediately (avoids delayed V8 GC spike on slow CPUs)
    hiUpgrade.cv.width = 1; hiUpgrade.cv.height = 1;
    baseOk = true; baseVer++;
    resetFoldCache();
    hiUpgrade = null;
    renderLive();
    return true;
  }
  /** one group (a destination's cards) folds down a little and springs up again: the "pop" when it is chosen */
  function pop(group, { depth = 0.35 } = {}) {
    resetFoldCache(); baseOk = false; hiUpgrade = null;
    for (const p of pieces) if (p.group === group && !p.rider) { p.spring.reset(Math.max(0, 1 - depth)); p.spring.set(1); }
  }
  function update(dt) {
    t += dt;
    for (const p of pieces) {
      if (p.rider) { p.spring.p = p.rider.spring.p; continue; }
      if (p.pending) { p.wait -= dt; if (p.wait <= 0) { p.pending = false; p.spring.set(open ? 1 : 0); } }
      p.spring.step(dt);
    }
  }
  const settled = () => pieces.every((p) => p.rider || (!p.pending && p.spring.atRest));
  /** are any cards other than the live ones moving, or still finishing progressive foldBaseCv stamping? */
  const folding = () => pieces.some((p) => !p.live && !p.rider && (p.pending || !p.spring.atRest)) || (!baseOk && foldCount >= 0 && foldCount < getSortedStatic().length);
  /* 🎭 26 Nov 2026: a silhouette of every standing card (houses, trees, stones…), redrawn whenever the cached base is.
     The live layer erases its water ripples / koi wherever a card stands, so moving water never shows through things
     that are in front of the river. */
  let maskCv = null, maskVer = -1;
  function pieceMask() {
    if (!baseOk) return null;
    if (!maskCv) maskCv = document.createElement('canvas');
    if (maskVer !== baseVer || maskCv.width !== cv.width || maskCv.height !== cv.height) {
      if (maskCv.width !== cv.width || maskCv.height !== cv.height) { maskCv.width = cv.width; maskCv.height = cv.height; }
      const mc = maskCv.getContext('2d'); mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, maskCv.width, maskCv.height);
      paint({ list: pieces.filter((p) => !p.live && !p.hidden), target: mc, ground: false, quality: 'low' });
      maskVer = baseVer;
    }
    return maskCv;
  }
  const stage = { P2, g: g0, canvas: cv, pieceMask, proj, frac, view: VIEW, L, zTop, zBot, zAt, halfAt, sheet, Q, mk, grade, printGround, piece, decks, pieces,
    render, renderBase, renderLive, renderFold, initFoldBase, stepSharpUpgrade,
    invalidate: () => { baseOk = false; resetFoldCache(); hiUpgrade = null; }, folding, update, setOpen, pop, settled,
    resize: (w, d) => { resize(w, d); groundLayer = null; baseOk = false; resetFoldCache(); hiUpgrade = null; },
    set under(f) { under = f; baseOk = false; resetFoldCache(); hiUpgrade = null; }, set over(f) { over = f; baseOk = false; resetFoldCache(); hiUpgrade = null; }, set live(f) { live = f; }, set sway(v) { swayOn = v; },
    get t() { return t; }, buildMs: () => Math.round(performance.now() - T0) };
  return stage;
}
