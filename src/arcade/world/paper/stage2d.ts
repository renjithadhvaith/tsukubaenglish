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
  ground = '#cfc4a1', shadow = '#6e3010', kraft = '#c9a77c', cssW = 960, dpr = 1 }) {
  const T0 = performance.now();
  const VIEW = { pitch: 40, dist: 70, across: 54, focus: 0.55, band: 0.3, ramp: 0.3, maxBlur: 9, ...view };
  const sinP = Math.sin(VIEW.pitch * Math.PI / 180), cosP = Math.cos(VIEW.pitch * Math.PI / 180);
  const L = (() => { const n = Math.hypot(...light); return light.map((v) => v / n); })();
  const cv = canvas, g0 = cv.getContext('2d'); let g = g0;
  if (!g0) return null;                                  // no canvas (tests, very old browsers): the caller shows its fallback
  let S = 1, CX = 0, CY = 0;
  function resize(w, d) {
    const r = Math.min(Math.max(1, d || 1), 2);
    cv.width = Math.max(2, Math.round(w * r)); cv.height = Math.max(2, Math.round(w * aspect * r));
    S = cv.width / VIEW.across; CX = cv.width / 2; CY = cv.height / 2;
  }
  resize(cssW, dpr);
  const depthK = (z) => VIEW.dist / (VIEW.dist - z * cosP);
  const proj = (x, y, z) => { const k = depthK(z); return [CX + x * S * k, CY + (z * sinP - y * cosP) * S * k, k]; };
  const S0 = S, H0 = cv.height;                         // prints and blurs are made once for this size; resizes rescale them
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
  let groundSheet = null, groundLayer = null;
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
    groundSheet = c; groundLayer = null;
  }
  function buildGroundLayer() {
    const c = mk(cv.width, cv.height), x = c.getContext('2d');
    x.fillStyle = ground; x.fillRect(0, 0, c.width, c.height);
    if (groundSheet) {
      x.imageSmoothingQuality = 'medium'; x.filter = grade;
      const N = 160, dz = (GZ1 - GZ0) / N;
      for (let i = 0; i < N; i++) {
        const z0 = GZ0 + i * dz, z1 = z0 + dz, [, y0] = proj(0, 0, z0), [, , k] = proj(0, 0, (z0 + z1) / 2), [, y2] = proj(0, 0, z1);
        x.drawImage(groundSheet, 0, (z0 - GZ0) * GQ, groundSheet.width, dz * GQ, CX + GX0 * S * k, y0, (GX1 - GX0) * S * k, y2 - y0 + 0.75);
      }
      x.filter = 'none';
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
  }

  // ---- pieces --------------------------------------------------------------------------------------------------------
  const pieces = [];
  const decks = [];
  function piece(pts, paint, { x = 0, z = 0, y = 0, seed = pieces.length * 7 + 3, sway = 0, yaw = 0, slotted = false, sharp = false, holes = null, float = false, group = null, rim = 0.05, live = false } = {}) {
    const pr = P2.printCard(pts, { pxPerUnit: Q, sheet, seed, holes, paint: (P) => {
      paint(P);
      P.draw((gg) => { const gr = gg.createLinearGradient(0, P.box.y0, 0, P.box.y0 + 0.4); gr.addColorStop(0, 'rgba(60,34,14,0.14)'); gr.addColorStop(1, 'rgba(60,34,14,0)'); gg.fillStyle = gr; gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.4); });
      P.rim({ width: rim, skip: (x0, y0, x1, y1) => Math.abs(y0 - P.box.y0) < 1e-6 && Math.abs(y1 - P.box.y0) < 1e-6 });
    } });
    const q = pr.pxPerUnit, box = pr.box, [, by0, k0] = proj(x, 0, z);
    const fy = (by0 - box.h * 0.5 * cosP * S0 * k0) / H0;
    const blur = sharp ? 0 : blurAt(fy) * q / (S0 * k0), pad = Math.ceil(blur * 2 + 4);
    const img = mk(pr.canvas.width + 2 * pad, pr.canvas.height + 2 * pad);
    { const c = img.getContext('2d'); c.filter = (blur > 0.4 ? `blur(${blur}px) ` : '') + grade; c.drawImage(pr.canvas, pad, pad); }
    const tint = (src, col) => { const c = mk(src.width, src.height), xx = c.getContext('2d'); xx.drawImage(src, 0, 0); xx.globalCompositeOperation = 'source-in'; xx.fillStyle = col; xx.fillRect(0, 0, c.width, c.height); return c; };
    const dark = tint(img, '#2a1608');
    const back = tint(img, P2.mix(pr.mean || kraft, kraft, 0.6));
    { const xx = back.getContext('2d'); xx.globalCompositeOperation = 'multiply'; xx.fillStyle = xx.createPattern(sheet, 'repeat'); xx.fillRect(0, 0, back.width, back.height); xx.globalCompositeOperation = 'destination-in'; xx.drawImage(img, 0, 0); }
    const sb = Math.max(1.5, 0.05 * box.h * q / 2) + blur / 2, sp = Math.ceil(sb * 2 + 3);
    const shadowImg = mk(pr.canvas.width / 2 + 2 * sp, pr.canvas.height / 2 + 2 * sp);
    { const xx = shadowImg.getContext('2d'); xx.filter = `blur(${sb}px)`; xx.drawImage(pr.canvas, sp, sp, pr.canvas.width / 2, pr.canvas.height / 2); xx.filter = 'none'; xx.globalCompositeOperation = 'source-in'; xx.fillStyle = shadow; xx.fillRect(0, 0, shadowImg.width, shadowImg.height); }
    const jr = P2.rng(seed * 13 + 5);
    const p = { id: pieces.length, x, z, y, box, q, pad, img, dark, back, shadow: shadowImg, sp, sway, slotted, yaw, float, group, live, cy: Math.cos(yaw), jit: jr() * 0.04,
      spring: new FlapSpring({ p: 0, size: Math.min(1, box.h / 12) }), wait: 0, pending: false, flip: 1 };
    pieces.push(p);
    return p;
  }

  // ---- drawing (harness-2d render(), unchanged in substance) ----------------------------------------------------------
  let t = 0;
  const wrapL = (d) => Math.max(0, (d + 0.3) / 1.3);
  const pool = (() => { const c = mk(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, P2.rgba(shadow, 0.9)); gr.addColorStop(0.55, P2.rgba(shadow, 0.45)); gr.addColorStop(1, P2.rgba(shadow, 0)); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })();
  function drawShadow(s) {
    const { p, phi, bx, by } = s, open01 = Math.min(1, Math.max(0, p.spring.p)); if (open01 < 0.02) return;
    const a = -Math.cos(phi) * L[0] / L[1], bz = Math.sin(phi) - Math.cos(phi) * L[2] / L[1], qs = p.q / 2, sp = p.sp, { box } = p, Sk = s.s, f = p.flip ?? 1;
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
  let under = null, over = null, live = null, swayOn = true;
  /* ⚡ App change: a still world is drawn ONCE into a base image (every card except the `live` ones, e.g. Gama-chan);
     each frame then shows the base, the live drawing (river ripples) and the live cards. Redrawing ~150 transformed
     sprites every frame ran at ~4 fps on a GPU-less pane; folding cards still get full redraws while they move. */
  const baseCv = mk(cv.width, cv.height); let baseOk = false;
  function render() { paint({ list: pieces, target: g0, ground: true }); }
  function renderBase() {
    if (baseCv.width !== cv.width || baseCv.height !== cv.height) { baseCv.width = cv.width; baseCv.height = cv.height; }
    paint({ list: pieces.filter((p) => !p.live), target: baseCv.getContext('2d'), ground: true }); baseOk = true;
  }
  function renderLive() {
    if (!baseOk || baseCv.width !== cv.width) renderBase();
    g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; g0.drawImage(baseCv, 0, 0);
    if (live) { g0.save(); live(g0, t); g0.restore(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; }
    paint({ list: pieces.filter((p) => p.live), target: g0, ground: false });
  }
  function paint({ list, target, ground }) {
    g = target;
    try { paintNow(list, ground); } finally { g = g0; }
  }
  function paintNow(list, ground) {
    if (ground) {
      if (!groundLayer || groundLayer.width !== cv.width || groundLayer.height !== cv.height) buildGroundLayer();
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'medium';
      g.drawImage(groundLayer, 0, 0);
      if (under) { g.save(); under(g, t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    }
    g.imageSmoothingQuality = 'medium';
    const st = list.filter((p) => !p.hidden).map((p) => {   /* hidden: e.g. the Gama-chan views not in use */
      const sway = p.sway && swayOn ? windSway(t, p.x, p.z, { amp: 1.4 * p.sway, heroHeight: 3.2 }) : 0;
      const phi = (1 - p.spring.p) * Math.PI / 2 + sway * Math.min(1, p.spring.p);
      const [bx, by, k] = proj(p.x, p.y || 0, p.z);
      return { p, phi, k: Math.cos(phi + VIEW.pitch * Math.PI / 180), bx, by, s: S * k };
    });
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
      const { p, phi, k, bx, by } = s, { box, q, pad } = p, Sk = s.s, sx = Sk * p.cy * (p.flip ?? 1);
      if (Math.abs(k) < 0.004) continue;
      const front = k > 0, nL = front ? -Math.sin(phi) * L[1] + Math.cos(phi) * L[2] * p.cy - Math.sin(p.yaw) * L[0] : Math.sin(phi) * L[1] - Math.cos(phi) * L[2];
      const lit = Math.min(1, 0.62 + 0.3 * wrapL(nL) + 0.12 * Math.max(0, k));
      const draw = (scaleX, darkK) => {
        g.setTransform(sx * scaleX / q, 0, 0, k * Sk / q, bx + sx * scaleX * box.x0 - pad * sx * scaleX / q, by - k * Sk * box.y1 - k * pad * Sk / q);
        g.drawImage(front ? p.img : p.back, 0, 0);
        const a = Math.min(0.9, (1 - lit) * 0.9 + darkK); if (a > 0.005) { g.globalAlpha = a; g.drawImage(p.dark, 0, 0); g.globalAlpha = 1; }
      };
      draw(1, 0);
      if (p.slotted && front && k > 0.2) draw(0.16, 0.22);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (!ground) return;
    if (over) { g.save(); over(g, t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.45, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * 0.75);
    vg.addColorStop(0, 'rgba(42,23,11,0)'); vg.addColorStop(1, 'rgba(42,23,11,0.05)'); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
  }

  // ---- motion: open / fold, the fixed-step clock, settled test -------------------------------------------------------
  let open = false;
  function setOpen(o, { instant = false } = {}) {
    open = o;
    const zs = pieces.filter((p) => !p.rider).map((p) => p.z), zMin = Math.min(...zs), zMax = Math.max(...zs);
    for (const p of pieces) {
      if (p.rider) continue;
      if (instant) { p.spring.reset(o ? 1 : 0); p.pending = false; continue; }
      const k = (p.z - zMin) / Math.max(1e-6, zMax - zMin);   // forward folds: the farthest card lies on top, so it rises first
      p.wait = 0.15 + (o ? k * 1.1 : (1 - k) * 0.6) + p.jit; p.pending = true;
    }
    if (instant) for (const p of pieces) if (p.rider) p.spring.p = p.rider.spring.p;   // riders stand with their card at once
  }
  /** one group (a destination's cards) folds down a little and springs up again: the "pop" when it is chosen */
  function pop(group, { depth = 0.35 } = {}) {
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
  /** are any cards other than the live ones moving (then the frame needs a full redraw)? */
  const folding = () => pieces.some((p) => !p.live && !p.rider && (p.pending || !p.spring.atRest));
  const stage = { P2, g: g0, canvas: cv, proj, frac, view: VIEW, L, zTop, zBot, zAt, halfAt, sheet, Q, mk, grade, printGround, piece, decks, pieces,
    render, renderBase, renderLive, invalidate: () => { baseOk = false; }, folding, update, setOpen, pop, settled,
    resize: (w, d) => { resize(w, d); groundLayer = null; baseOk = false; },
    set under(f) { under = f; baseOk = false; }, set over(f) { over = f; baseOk = false; }, set live(f) { live = f; }, set sway(v) { swayOn = v; },
    get t() { return t; }, buildMs: () => Math.round(performance.now() - T0) };
  return stage;
}
