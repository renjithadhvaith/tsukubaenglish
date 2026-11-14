// @ts-nocheck -- canvas drawing code, checked by Learning Hub tests; skip strict type rules for this file
/* 🎏 "Tsunagi and the Koi": the seven pages, drawn in code in a sumi-e + woodblock (浮世絵) hand.
   How a page draws itself (like a woodblock print):
   1. the KEYBLOCK first: sumi-ink brush lines grow along their paths (each stroke tapers in and out and leaves
      dry-brush streaks), one after another;
   2. then the COLOUR BLOCKS are printed under the lines one by one (bokashi gradients for sky and water, flat colour
      for the rest), each landing a few pixels off and settling into register;
   3. last the red seal (落款).
   After that the page stays alive: koi swim, the koinobori flutter, ripples spread, Tsunagi breathes.
   Every scene works in a 1200 × 750 drawing space; the storybook scales it to the screen.
   Style ideas (not code) from the open-source anidoodle project's sumi-e and woodcut recipes (Apache-2.0). */

export const PW = 1200, PH = 750;
const INK = '#1C1A22';
const PAPER = '#F3EAD3';
const BERO = '#1F4FBF'; /* Tsunagi's cobalt, close to Hokusai's Prussian blue */
const BERO_D = '#173B8F';
const SHU = '#D2462E'; /* vermilion */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (p) => 1 - Math.pow(1 - clamp(p), 3);
const prog = (t, start, dur) => clamp((t - start) / dur);

/* ---------- geometry ---------- */
/** Catmull-Rom through the points, n samples per span */
export function smooth(pts, closed = false, n = 8) {
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  const out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(closed ? out[0] : pts[pts.length - 1]);
  return out;
}
const tf = (pts, cx, cy, s, flip = 1) => pts.map(([x, y]) => [cx + x * s * flip, cy + y * s]);
function path(x, pts) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); }

/* ---------- marks ---------- */
/** a sumi brush stroke along pts, drawn up to p (0..1) of its length */
export function brush(x, pts, w, p, o = {}) {
  if (p <= 0 || pts.length < 2) return;
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1] || 1; const end = tot * clamp(p); const seed = o.seed ?? (pts[0][0] * 0.013 + pts[0][1] * 0.007);
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    let [px, py] = pts[i]; let li = L[i];
    if (li > end) { const a = pts[i - 1], f = (end - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); px = a[0] + (pts[i][0] - a[0]) * f; py = a[1] + (pts[i][1] - a[1]) * f; li = end; }
    const s = li / tot;
    const tin = o.closed ? 1 : Math.min(1, s / 0.1 + 0.18), tout = o.closed ? 1 : Math.min(1, (1 - s) / 0.22 + 0.08);
    const ww = w * 0.5 * Math.min(tin, tout) * (1 + (o.wob ?? 0.18) * Math.sin(s * 11 + seed * 7));
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    left.push([px + nx * ww, py + ny * ww]); right.push([px - nx * ww, py - ny * ww]);
    if (li >= end) break;
  }
  x.save(); x.globalAlpha *= o.a ?? 0.92; x.fillStyle = o.color || INK;
  x.beginPath(); left.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); for (let i = right.length - 1; i >= 0; i--) x.lineTo(right[i][0], right[i][1]); x.closePath(); x.fill();
  /* dry-brush streaks: paper showing through near the end of a wide stroke */
  if (w > 5 && !o.wet) {
    x.globalAlpha = 0.45; x.strokeStyle = PAPER; x.lineCap = 'round';
    for (const k of [-0.18, 0.22]) {
      const from = Math.floor(left.length * 0.55); if (left.length - from < 3) continue;
      x.lineWidth = Math.max(0.6, w * 0.07); x.beginPath();
      for (let i = from; i < left.length; i++) { const mx = (left[i][0] + right[i][0]) / 2, my = (left[i][1] + right[i][1]) / 2; const dx = left[i][0] - mx, dy = left[i][1] - my; const X = mx + dx * k * 2, Y = my + dy * k * 2; if (i === from) x.moveTo(X, Y); else x.lineTo(X, Y); }
      x.stroke();
    }
  }
  x.restore();
}
/** a printed colour block: lands a little out of register and settles */
function block(x, pts, fill, p, o = {}) {
  if (p <= 0) return;
  const e = ease(p); x.save(); x.globalAlpha *= (o.a ?? 1) * e; x.translate((1 - e) * 7 + 1.2, -(1 - e) * 5 + 0.8);
  path(x, pts); x.fillStyle = fill; x.fill(); x.restore();
}
const lg = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const rg = (x, cx, cy, r0, r1, stops) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const ellipse = (cx, cy, rx, ry, rot = 0, n = 36) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; o.push([cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot)]); } return o; };
const wavy = (x0, y0, len, amp, waves, n = 30) => { const o = []; for (let i = 0; i <= n; i++) { const f = i / n; o.push([x0 + f * len, y0 + Math.sin(f * waves * 6.2832) * amp]); } return o; };

/* ---------- paper ---------- */
export function makePaper(w, h, overlay = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (!x) return c;
  let r = 12345; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  if (!overlay) {
    x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
    x.fillStyle = rg(x, w / 2, h / 2, Math.min(w, h) * 0.3, Math.max(w, h) * 0.75, [[0, 'rgba(255,250,235,0.5)'], [1, 'rgba(150,110,60,0.18)']]); x.fillRect(0, 0, w, h);
  }
  const k = w / 1200;
  for (let i = 0; i < 260; i++) {
    const px = R() * w, py = R() * h, len = (8 + R() * 40) * k, a = R() * 6.28;
    x.strokeStyle = overlay ? `rgba(120,90,50,${0.05 + R() * 0.06})` : `rgba(140,105,60,${0.06 + R() * 0.08})`; x.lineWidth = Math.max(0.5, k * 0.8);
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * len * 0.5 + R() * 6 * k, py + Math.sin(a) * len * 0.5, px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
  }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(110,80,40,${R() * (overlay ? 0.06 : 0.08)})`; x.fillRect(R() * w, R() * h, k * (0.6 + R()), k * (0.6 + R())); }
  return c;
}

/* ---------- the page timeline ---------- */
/** draws page idx at time t (s since the page opened); life = s since the book opened (for swimming etc.) */
export function renderPage(x, idx, t, life, st, instant, scenes) {
  /* items are DRAWN in the order the scene adds them (so a later thing covers an earlier one, lines included), but
     TIMED by kind: all ink lines first, then the colour blocks */
  const items = []; let nF = 0, nL = 0;
  const api = { x, t, life, st, fill: (f) => items.push({ f, k: 0, i: nF++ }), line: (f) => items.push({ f, k: 1, i: nL++ }) };
  (scenes || SCENES)[idx](api);
  seal(api);
  for (const it of items) {
    const p = instant ? 1 : it.k ? prog(t, 0.08 + (it.i / Math.max(1, nL)) * 1.9, 0.45) : prog(t, 1.15 + (it.i / Math.max(1, nF)) * 1.75, 0.5);
    /* one piece that cannot draw must never take the rest of the page with it */
    if (p > 0) { try { it.f(p); } catch (err) { if (import.meta.env && import.meta.env.DEV) console.error('piece', err); } }
  }
}
export const DRAW_SECONDS = 3.5;

/* ---------- pieces ---------- */
function seal({ fill, x }) {
  fill((p) => {
    const e = ease(p); x.save(); x.translate(1128, 680); x.rotate(-0.04); x.globalAlpha = 0.88 * e; x.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e);
    x.fillStyle = '#B8302A'; x.beginPath(); if (x.roundRect) x.roundRect(-30, -42, 60, 84, 6); else x.rect(-30, -42, 60, 84); x.fill();
    x.fillStyle = '#F6E9D6'; x.font = '700 22px "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    ['ツ', 'ナ', 'ギ'].forEach((c, i) => x.fillText(c, 0, -24 + i * 24)); x.restore();
  });
}
export function sky({ fill, x }, h, dark = BERO_D) {
  fill((p) => block(x, [[0, 0], [PW, 0], [PW, h], [0, h]], lg(x, 0, 0, 0, h, [[0, dark], [0.45, 'rgba(70,110,190,0.55)'], [1, 'rgba(243,234,211,0)']]), p));
}
export function sun({ fill, x }, cx, cy, r) { fill((p) => block(x, ellipse(cx, cy, r, r), SHU, p, { a: 0.9 })); }
export function clouds({ line, x }, y, xs) {
  xs.forEach((cx, i) => line((p) => { brush(x, smooth([[cx - 70, y + i * 8], [cx - 30, y - 14 + i * 8], [cx + 10, y + i * 8], [cx + 50, y - 12 + i * 8], [cx + 90, y + i * 8]]), 4, p, { a: 0.55, color: '#5B6FA8' }); }));
}
/** Mt Tsukuba (筑波山): two peaks, Nantai (west) and the slightly higher Nyotai (east); 紫峰, the purple mountain */
export function tsukuba({ fill, line, x }, cx, base, s, a = 1) {
  const pts = smooth([[-1.6, 0], [-1.05, -0.32], [-0.62, -0.78], [-0.42, -0.86], [-0.2, -0.66], [0.05, -0.6], [0.3, -0.84], [0.5, -0.9], [0.72, -0.62], [1.2, -0.28], [1.7, 0]].map(([u, v]) => [cx + u * s, base + v * s]), false, 6);
  const poly = [...pts, [cx + 1.7 * s, base + 2], [cx - 1.6 * s, base + 2]];
  fill((p) => block(x, poly, lg(x, 0, base - 0.9 * s, 0, base, [[0, '#5E4B9C'], [0.6, '#9C8CCB'], [1, 'rgba(200,190,225,0.35)']]), p, { a }));
  line((p) => brush(x, pts, 5, p, { a: 0.75 * a }));
}
export function ground({ fill, line, x }, y, col = '#7FA65A', tufts = [90, 330, 560, 1010, 1130]) {
  const top = smooth([[-20, y + 10], [250, y - 12], [600, y + 6], [900, y - 10], [1220, y + 4]]);
  fill((p) => block(x, [...top, [PW + 20, PH + 20], [-20, PH + 20]], lg(x, 0, y - 10, 0, PH, [[0, col], [1, '#4E7A3A']]), p));
  line((p) => brush(x, top, 4, p, { a: 0.7 }));
  tufts.forEach((gx, i) => line((p) => { for (let k = -1; k <= 1; k++) brush(x, smooth([[gx + k * 9, y + 40 + (i % 2) * 30], [gx + k * 13, y + 22 + (i % 2) * 30], [gx + k * 18, y + 8 + (i % 2) * 30]]), 3, p, { a: 0.6, color: '#2F4A22' }); }));
}
function pondShape(cx, cy, rx, ry) { return smooth(ellipse(cx, cy, rx, ry, 0, 10).map(([a, b], i) => [a + Math.sin(i * 2.1) * rx * 0.05, b + Math.cos(i * 1.7) * ry * 0.06]), true, 6); }
export function pond(api, cx, cy, rx, ry) {
  const { fill, line, x, life } = api; const sh = pondShape(cx, cy, rx, ry);
  fill((p) => block(x, sh, rg(x, cx, cy - ry * 0.2, Math.min(rx, ry) * 0.1, Math.max(rx, ry), [[0, '#9CC8E0'], [0.6, '#4E86BF'], [1, '#22508F']]), p));
  /* ripples: rings that spread and fade, at quiet random spots */
  fill((p) => {
    x.save(); x.globalAlpha = p; path(x, sh); x.clip(); x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const cyc = (life * 0.33 + k / 3) % 1, n = Math.floor(life * 0.33 + k / 3) + k * 7;
      const rx0 = cx + Math.sin(n * 12.9) * rx * 0.6, ry0 = cy + Math.cos(n * 7.3) * ry * 0.5;
      x.globalAlpha = p * (1 - cyc) * 0.8; x.beginPath(); x.ellipse(rx0, ry0, 10 + cyc * 60, 4 + cyc * 22, 0, 0, 6.2832); x.stroke();
    }
    x.restore();
  });
  [[-0.5, -0.35], [0.15, 0.05], [-0.2, 0.42], [0.45, -0.3]].forEach(([u, v], i) => line((p) => brush(x, wavy(cx + u * rx - 50, cy + v * ry, 100, 4, 1.5), 3, p, { a: 0.5, color: '#E8F2FA', wet: true, seed: i })));
  line((p) => brush(x, sh, 5, p, { closed: true, a: 0.8 }));
  /* stones on the bank */
  [[0.92, 0.3, 30], [-0.85, 0.5, 26], [0.6, 0.85, 22], [-0.4, -0.95, 20]].forEach(([u, v, r]) => {
    const st = smooth(ellipse(cx + u * rx, cy + v * ry, r, r * 0.65, 0.2, 7), true, 4);
    fill((p) => block(x, st, '#9A9488', p)); line((p) => brush(x, st, 3, p, { closed: true, a: 0.7 }));
  });
  return sh;
}
export function lily(api, cx, cy, r, rot = 0, flower = false) {
  const { fill, line, x } = api; const pts = [];
  for (let i = 0; i <= 30; i++) { const a = rot + 0.35 + (i / 30) * (6.2832 - 0.7); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62]); }
  pts.push([cx, cy]);
  fill((p) => block(x, pts, lg(x, cx - r, cy - r, cx + r, cy + r, [[0, '#7DB46A'], [1, '#3F7A3E']]), p));
  line((p) => brush(x, pts, 3, p, { closed: true, a: 0.75 }));
  if (flower) fill((p) => {
    const e = ease(p); x.save(); x.globalAlpha = e; x.translate(cx + r * 0.15, cy - r * 0.15);
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.45; x.save(); x.rotate(a); x.beginPath(); x.ellipse(0, -r * 0.28, r * 0.11, r * 0.3, 0, 0, 6.2832); x.fillStyle = k % 2 ? '#F2A7C0' : '#F7C5D6'; x.fill(); x.strokeStyle = 'rgba(28,26,34,0.5)'; x.lineWidth = 1.2; x.stroke(); x.restore(); }
    x.beginPath(); x.arc(0, -r * 0.05, r * 0.09, 0, 6.2832); x.fillStyle = '#F2C14E'; x.fill(); x.restore();
  });
}
export function rock(api, cx, cy, s) {
  const { fill, line, x } = api; const sh = smooth([[-1, 0.4], [-0.9, -0.2], [-0.5, -0.6], [0.1, -0.75], [0.6, -0.45], [1, 0.05], [0.9, 0.4]].map(([u, v]) => [cx + u * s, cy + v * s]), true, 5);
  fill((p) => block(x, sh, lg(x, cx, cy - s, cx, cy + s * 0.4, [[0, '#B9B3A6'], [1, '#6F6A60']]), p));
  line((p) => brush(x, sh, 6, p, { closed: true }));
  [[-0.5, -0.3, 0.1, -0.05], [0.2, -0.5, 0.5, -0.2], [-0.2, 0.05, 0.3, 0.2]].forEach(([a, b, c, d], i) => line((p) => brush(x, smooth([[cx + a * s, cy + b * s], [cx + (a + c) / 2 * s, cy + ((b + d) / 2 - 0.08) * s], [cx + c * s, cy + d * s]]), 5, p, { a: 0.6, seed: i })));
}
/** taiko-bashi: the red arched bridge */
function bridge(api, x0, x1, y, rise) {
  const { fill, line, x } = api; const n = 24; const top = [], bot = [];
  for (let i = 0; i <= n; i++) { const f = i / n; const px = x0 + (x1 - x0) * f; const py = y - Math.sin(f * Math.PI) * rise; top.push([px, py]); bot.push([px, py + 26]); }
  const deck = [...top, ...bot.reverse()];
  fill((p) => block(x, deck, SHU, p));
  [0.12, 0.3, 0.5, 0.7, 0.88].forEach((f) => { const px = x0 + (x1 - x0) * f; const py = y - Math.sin(f * Math.PI) * rise; fill((p) => block(x, [[px - 7, py - 56], [px + 7, py - 56], [px + 7, py], [px - 7, py]], '#B8382A', p)); });
  line((p) => brush(x, top, 5, p)); line((p) => brush(x, top.map(([a, b]) => [a, b - 50]), 4, p));
  line((p) => brush(x, bot.slice().reverse(), 4, p, { a: 0.7 }));
  /* the bridge's shadow on the water */
  fill((p) => { x.save(); x.globalAlpha = 0.18 * p; x.fillStyle = '#0E2450'; x.beginPath(); top.forEach(([a, b], i) => { const yy = y + 40 + (y - b) * 0.6; if (i) x.lineTo(a, yy); else x.moveTo(a, yy); }); x.lineTo(x1, y + 40); x.lineTo(x0, y + 40); x.fill(); x.restore(); });
}

/* ---------- koi ---------- */
const KCOL = {
  red: { base: '#D6402B', belly: '#F07A4A' },
  white: { base: '#F7F1E6', belly: '#FFFFFF' },
  black: { base: '#2A2730', belly: '#4A4250' },
  kohaku: { base: '#F7F1E6', belly: '#FFFFFF', spots: '#D6402B' },
  orange: { base: '#EE8A2E', belly: '#F9B45E' },
  gold: { base: '#E5AE2E', belly: '#FFE08A' },
};
/** a koi seen from above, head pointing along ang; t drives the tail */
export function koi(x, cx, cy, ang, L, kind, t, alpha = 1) {
  const c = KCOL[kind] || KCOL.red; const n = 20; const left = [], right = [], spine = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const w = s < 0.13 ? 0.15 * Math.sqrt(Math.max(0.05, s / 0.13)) : s < 0.45 ? 0.155 : s < 0.86 ? 0.155 - ((s - 0.45) / 0.41) * 0.12 : 0.035;
    const off = Math.sin(t * 5 - s * 4) * 0.07 * Math.pow(s, 1.3);
    spine.push([L * (0.5 - s), L * off]); left.push([L * (0.5 - s), L * (off - w)]); right.push([L * (0.5 - s), L * (off + w)]);
  }
  const tip = spine[n]; const wag = Math.sin(t * 5 - 4) * 0.12;
  x.save(); x.translate(cx, cy); x.rotate(ang); x.globalAlpha *= alpha;
  /* shadow on the pond floor */
  x.save(); x.translate(L * 0.05, L * 0.08); x.globalAlpha *= 0.18; x.fillStyle = '#0B1E45'; x.beginPath(); left.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); for (let i = n; i >= 0; i--) x.lineTo(right[i][0], right[i][1]); x.fill(); x.restore();
  /* tail fan */
  x.beginPath(); x.moveTo(tip[0] + L * 0.04, tip[1]);
  x.quadraticCurveTo(tip[0] - L * 0.12, tip[1] - L * (0.2 - wag), tip[0] - L * 0.24, tip[1] - L * (0.15 - wag));
  x.quadraticCurveTo(tip[0] - L * 0.15, tip[1] + L * wag, tip[0] - L * 0.24, tip[1] + L * (0.15 + wag));
  x.quadraticCurveTo(tip[0] - L * 0.12, tip[1] + L * (0.2 + wag), tip[0] + L * 0.04, tip[1]);
  x.fillStyle = kind === 'black' ? 'rgba(60,55,70,0.8)' : kind === 'white' || kind === 'kohaku' ? 'rgba(255,250,240,0.85)' : c.base; x.globalAlpha *= 0.9; x.fill(); x.globalAlpha /= 0.9;
  x.strokeStyle = 'rgba(28,26,34,0.55)'; x.lineWidth = Math.max(1, L * 0.012); x.stroke();
  /* pectoral fins */
  for (const sd of [-1, 1]) { x.save(); x.translate(L * 0.24, spine[5][1] * L / L + sd * L * 0.15); x.rotate(sd * (0.9 + Math.sin(t * 3 + sd) * 0.2)); x.beginPath(); x.ellipse(-L * 0.06, 0, L * 0.09, L * 0.04, 0, 0, 6.2832); x.fillStyle = kind === 'black' ? 'rgba(80,72,90,0.75)' : 'rgba(255,245,230,0.75)'; x.fill(); x.restore(); }
  /* body */
  const body = () => { x.beginPath(); left.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); for (let i = n; i >= 0; i--) x.lineTo(right[i][0], right[i][1]); x.closePath(); };
  body(); x.fillStyle = lg(x, 0, -L * 0.16, 0, L * 0.16, [[0, c.base], [0.5, c.belly], [1, c.base]]); x.fill();
  x.save(); body(); x.clip();
  if (kind === 'kohaku') { x.fillStyle = c.spots; [[0.36, 0, 0.1, 0.12], [0.08, -0.04, 0.13, 0.1], [-0.2, 0.03, 0.1, 0.09]].forEach(([a, b, rx, ry]) => { x.beginPath(); x.ellipse(L * a, L * b, L * rx, L * ry, 0.3, 0, 6.2832); x.fill(); }); }
  if (kind === 'gold') { const sh = (Math.sin(t * 2) + 1) / 2; x.fillStyle = `rgba(255,255,230,${0.35 + sh * 0.35})`; x.beginPath(); x.ellipse(L * (0.1 + sh * 0.1), -L * 0.04, L * 0.22, L * 0.04, 0, 0, 6.2832); x.fill(); }
  if (kind !== 'white' && kind !== 'kohaku') { x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 1; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(L * (0.25 - k * 0.09), 0, L * 0.06, -1.2, 1.2); x.stroke(); } }
  x.restore();
  body(); x.strokeStyle = 'rgba(28,26,34,0.75)'; x.lineWidth = Math.max(1.2, L * 0.014); x.stroke();
  /* eyes */
  for (const sd of [-1, 1]) { x.beginPath(); x.arc(L * 0.42, sd * L * 0.07, L * 0.018, 0, 6.2832); x.fillStyle = INK; x.fill(); }
  x.restore();
}
/** koi swimming on an ellipse: {cx, cy, rx, ry, w (rad/s), ph, L, kind} */
export function koiAt(k, life) {
  const a = k.w * life + k.ph; const x = k.cx + k.rx * Math.cos(a), y = k.cy + k.ry * Math.sin(a);
  const dx = -k.rx * Math.sin(a) * k.w, dy = k.ry * Math.cos(a) * k.w; return { x, y, ang: Math.atan2(dy, dx) };
}
function swim(api, k) { const { fill, x, life } = api; fill((p) => { const q = koiAt(k, life); koi(x, q.x, q.y, q.ang, k.L, k.kind, life + k.ph, ease(p)); }); }

/* ---------- Tsunagi ---------- */
/* the body is drawn UNFLIPPED on purpose: like Mt Tsukuba (Nyotai, the east peak, is the higher one), Tsunagi's
   right peak is always the taller one, so flipping her to face the other way must not swap her peaks. Only the face,
   arms and feet below use fl. */
const TSU_BODY = smooth([[-0.36, 0.46], [-0.44, 0.22], [-0.42, -0.05], [-0.34, -0.3], [-0.27, -0.46], [-0.19, -0.5], [-0.11, -0.42], [0.02, -0.37], [0.13, -0.51], [0.22, -0.58], [0.29, -0.5], [0.36, -0.28], [0.43, -0.02], [0.45, 0.24], [0.37, 0.46], [0.2, 0.53], [0, 0.54], [-0.2, 0.53]], true, 6);
/** Tsunagi in ink and Prussian blue. pose: wave | point | search | happy | up | stand; h = height in px */
export function tsunagi(api, cx, cy, h, pose = 'stand', o = {}) {
  const { fill, line, x, life } = api; const fl = o.flip ? -1 : 1;
  const bob = Math.sin(life * 2.2) * h * 0.008; const Y = cy + bob; const S = h;
  const P = (u, v) => [cx + u * S * fl, Y + v * S];
  const limb = (u, v, rx, ry, rot) => fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e; const [ax, ay] = P(u, v); x.translate(ax, ay); x.rotate(rot * fl); x.beginPath(); x.ellipse(0, 0, rx * S, ry * S, 0, 0, 6.2832); x.fillStyle = BERO; x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(2, S * 0.012); x.stroke(); x.restore(); });
  /* feet and arms behind the body */
  limb(-0.18, 0.52, 0.13, 0.07, 0); limb(0.18, 0.52, 0.13, 0.07, 0);
  const wave = Math.sin(life * 6) * 0.25;
  const armL = pose === 'happy' ? [-0.5, -0.2, -0.9] : [-0.46, 0.14, 0.35];
  const armR = pose === 'wave' ? [0.5, -0.18, -0.95 + wave] : pose === 'point' ? [0.56, 0.0, -0.15] : pose === 'search' ? [0.3, -0.33, -1.9] : pose === 'happy' ? [0.52, -0.2, 0.9] : [0.47, 0.14, -0.35];
  limb(armL[0], armL[1], 0.13, 0.085, armL[2]); if (pose !== 'search') limb(armR[0], armR[1], 0.13, 0.085, armR[2]);
  const body = tf(TSU_BODY, cx, Y, S, 1);
  fill((p) => block(x, body, rg(x, cx - 0.12 * S * fl, Y - 0.2 * S, S * 0.05, S * 0.62, [[0, '#3C6FDB'], [0.7, BERO], [1, BERO_D]]), p));
  line((p) => brush(x, body, Math.max(3, S * 0.022), p, { closed: true, wob: 0.25 }));
  /* face */
  const look = pose === 'up' ? [0, -0.025] : pose === 'search' ? [0.02 * fl, 0] : [0, 0];
  fill((p) => {
    const e = ease(p); x.save(); x.globalAlpha *= e;
    for (const sd of [-1, 1]) {
      const [ex, ey] = P(sd * 0.12, -0.15);
      if (pose === 'happy') { x.strokeStyle = INK; x.lineWidth = S * 0.018; x.lineCap = 'round'; x.beginPath(); x.arc(ex, ey + S * 0.02, S * 0.045, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); continue; }
      x.beginPath(); x.ellipse(ex + look[0] * S, ey + look[1] * S, S * 0.052, S * 0.066, 0, 0, 6.2832); x.fillStyle = INK; x.fill();
      x.beginPath(); x.arc(ex + look[0] * S + S * 0.016, ey + look[1] * S - S * 0.024, S * 0.017, 0, 6.2832); x.fillStyle = '#FFFFFF'; x.fill();
    }
    for (const sd of [-1, 1]) { const [chx, chy] = P(sd * 0.215, -0.03); x.beginPath(); x.ellipse(chx, chy, S * 0.048, S * 0.032, 0, 0, 6.2832); x.fillStyle = 'rgba(244,150,160,0.9)'; x.fill(); }
    const [mx, my] = P(0, 0.0); x.beginPath(); x.ellipse(mx, my, S * 0.05, S * (pose === 'search' ? 0.02 : 0.042), 0, 0, Math.PI); x.closePath(); x.fillStyle = '#6E1A22'; x.fill();
    x.beginPath(); x.ellipse(mx, my + S * 0.025, S * 0.025, S * 0.012, 0, 0, 6.2832); x.fillStyle = '#E4606D'; if (pose !== 'search') x.fill();
    x.restore();
  });
  for (const sd of [-1, 1]) line((p) => { const [bx, by] = P(sd * 0.12, -0.26); brush(x, smooth([[bx - S * 0.05, by + S * 0.012], [bx, by - S * 0.01], [bx + S * 0.05, by + S * 0.012]]), Math.max(2, S * 0.014), p, { a: 0.9 }); });
  /* the badge: pillar, three people (student, JTE, ALT) and the letter A */
  fill((p) => {
    const e = ease(p); const [bx, by] = P(0, 0.27); x.save(); x.globalAlpha *= e;
    x.beginPath(); x.arc(bx, by, S * 0.15, 0, 6.2832); x.fillStyle = '#F2E4C4'; x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(1.5, S * 0.01); x.stroke();
    x.strokeStyle = 'rgba(28,26,34,0.75)'; x.lineWidth = Math.max(1, S * 0.008);
    x.strokeRect(bx - S * 0.055, by - S * 0.05, S * 0.11, S * 0.13); x.beginPath(); x.moveTo(bx - S * 0.075, by - S * 0.05); x.lineTo(bx + S * 0.075, by - S * 0.05); x.stroke();
    x.fillStyle = 'rgba(28,26,34,0.7)'; [-0.04, 0, 0.04].forEach((u) => { x.beginPath(); x.arc(bx + u * S, by - S * 0.085, S * 0.016, 0, 6.2832); x.fill(); });
    x.font = `700 ${Math.round(S * 0.06)}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('A', bx, by + S * 0.015); x.restore();
  });
  if (pose === 'search') limb(armR[0], armR[1], 0.13, 0.085, armR[2]); /* the hand over the eyes goes in front */
}

/* ---------- little extras ---------- */
export function hearts({ fill, x, life }, cx, cy) {
  fill((p) => {
    for (let k = 0; k < 3; k++) {
      const cyc = (life * 0.4 + k / 3) % 1; const hx = cx + Math.sin(k * 2 + life) * 18 + k * 26, hy = cy - cyc * 120; const s = 14 + k * 3;
      x.save(); x.globalAlpha = ease(p) * (1 - cyc); x.translate(hx, hy); x.fillStyle = '#E8607A';
      x.beginPath(); x.moveTo(0, s * 0.35); x.bezierCurveTo(-s, -s * 0.3, -s * 0.45, -s, 0, -s * 0.45); x.bezierCurveTo(s * 0.45, -s, s, -s * 0.3, 0, s * 0.35); x.fill(); x.strokeStyle = 'rgba(28,26,34,0.6)'; x.lineWidth = 1.5; x.stroke(); x.restore();
    }
  });
}
export function inkText({ line, x }, txt, cx, cy, size, rot = 0) {
  line((p) => { x.save(); x.globalAlpha *= ease(p); x.translate(cx, cy); x.rotate(rot); x.font = `700 ${size}px "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(txt, 0, 0); x.restore(); });
}
export function sparkles(x, cx, cy, life, r = 60) {
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + life * 1.5; const cyc = (life * 0.9 + k / 7) % 1; const px = cx + Math.cos(a) * r * (0.4 + cyc), py = cy + Math.sin(a) * r * (0.4 + cyc); const s = 7 * (1 - cyc) + 2;
    x.save(); x.globalAlpha = 1 - cyc; x.translate(px, py); x.fillStyle = '#F2C14E'; x.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? s * 0.35 : s; x.lineTo(Math.cos(i * 0.785) * rr, Math.sin(i * 0.785) * rr); } x.closePath(); x.fill(); x.restore();
  }
}
export function koinobori({ fill, line, x, life }, poleX, topY, groundY) {
  line((p) => brush(x, [[poleX, groundY], [poleX, topY]], 9, p, { color: '#5A4632' }));
  fill((p) => block(x, ellipse(poleX, topY - 8, 11, 11), '#E5AE2E', p));
  const carp = [[80, 0, '#2A2730', '#4A4250', 280], [190, 1.1, SHU, '#F07A4A', 235], [290, 2.2, '#2F67C8', '#6E9BE6', 190]];
  carp.forEach(([dy, ph, c1, c2, len]) => fill((p) => {
    const e = ease(p); const y0 = topY + dy; const n = 16; const topE = [], botE = []; const hW = len * 0.2;
    for (let i = 0; i <= n; i++) { const f = i / n; const wv = Math.sin(life * 4.5 - f * 5 + ph) * len * 0.07 * f; const w = hW * (1 - f * 0.35); const px = poleX + 6 + f * len * e; topE.push([px, y0 + wv - w]); botE.push([px, y0 + wv + w]); }
    x.save(); x.globalAlpha *= e;
    x.beginPath(); topE.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    const tl = topE[n], bl = botE[n]; x.lineTo(tl[0] + len * 0.12, (tl[1] + bl[1]) / 2 - hW * 0.5); x.lineTo(tl[0] + len * 0.02, (tl[1] + bl[1]) / 2); x.lineTo(bl[0] + len * 0.12, (tl[1] + bl[1]) / 2 + hW * 0.5);
    for (let i = n; i >= 0; i--) x.lineTo(botE[i][0], botE[i][1]); x.closePath();
    x.fillStyle = lg(x, 0, y0 - hW, 0, y0 + hW, [[0, c1], [0.5, c2], [1, c1]]); x.fill(); x.strokeStyle = INK; x.lineWidth = 2.5; x.stroke();
    x.save(); x.clip(); x.strokeStyle = 'rgba(255,255,255,0.45)'; x.lineWidth = 2;
    for (let i = 3; i < n; i += 2) { const [a, b] = topE[i], [, d] = botE[i]; x.beginPath(); x.arc(a, (b + d) / 2, hW * 0.55, -1.2, 1.2); x.stroke(); }
    x.restore();
    const [ex, ey] = topE[1]; const by = (ey + botE[1][1]) / 2; x.beginPath(); x.arc(ex + 8, by - hW * 0.2, hW * 0.3, 0, 6.2832); x.fillStyle = '#FFFFFF'; x.fill(); x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.arc(ex + 8, by - hW * 0.2, hW * 0.15, 0, 6.2832); x.fillStyle = INK; x.fill(); x.restore();
  }));
}

/* ---------- the koi of each page (hit tests use the same paths) ---------- */
export const KOI2 = [
  { cx: 640, cy: 470, rx: 260, ry: 120, w: 0.32, ph: 0, L: 120, kind: 'red' },
  { cx: 700, cy: 500, rx: 190, ry: 90, w: -0.27, ph: 2, L: 110, kind: 'white' },
  { cx: 620, cy: 455, rx: 300, ry: 140, w: 0.22, ph: 4, L: 125, kind: 'black' },
];
export const KOI3 = [
  { cx: 600, cy: 400, rx: 380, ry: 170, w: 0.2, ph: 0.3, L: 115, kind: 'red' },
  { cx: 560, cy: 420, rx: 250, ry: 120, w: -0.24, ph: 1.7, L: 105, kind: 'kohaku' },
  { cx: 660, cy: 380, rx: 310, ry: 150, w: 0.17, ph: 3.4, L: 120, kind: 'black' },
  { cx: 600, cy: 410, rx: 160, ry: 80, w: 0.3, ph: 5.0, L: 95, kind: 'white' },
  { cx: 620, cy: 390, rx: 420, ry: 200, w: -0.15, ph: 2.6, L: 110, kind: 'orange' },
];
const KIN4 = { cx: 560, cy: 420, rx: 150, ry: 80, w: 0.35, ph: 0, L: 230, kind: 'gold' };
export const LILY6 = { cx: 760, cy: 380, r: 175 }; /* where Kin is hiding (tap area) */

/* ---------- the seven scenes ---------- */
const SCENES = [
  /* 1 Hello! I'm Tsunagi. I like koi! */
  (a) => { sky(a, 330); sun(a, 1010, 130, 62); tsukuba(a, 420, 360, 210, 0.85); clouds(a, 120, [200, 780]); ground(a, 360, '#7FA65A', [80, 590, 700, 1150]); pond(a, 880, 560, 250, 120); swim(a, { cx: 880, cy: 560, rx: 160, ry: 60, w: 0.4, ph: 0, L: 95, kind: 'red' }); swim(a, { cx: 880, cy: 565, rx: 120, ry: 45, w: -0.35, ph: 2, L: 85, kind: 'kohaku' }); tsunagi(a, 380, 495, 300, 'wave'); },
  /* 2 This is my pond. Look! Red koi, white koi, black koi. */
  (a) => { sky(a, 200); tsukuba(a, 640, 210, 140, 0.7); ground(a, 220, '#8DB367'); pond(a, 650, 480, 470, 215); KOI2.forEach((k) => swim(a, k)); lily(a, 1000, 360, 55, 0.6); lily(a, 300, 600, 45, 2.4, true); tsunagi(a, 140, 520, 230, 'point'); },
  /* 3 How many koi? (tap to count) */
  (a) => { pond(a, 600, 400, 560, 320); KOI3.forEach((k) => swim(a, k)); lily(a, 140, 140, 50, 1.2); lily(a, 1080, 640, 55, 3.6, true);
    a.fill(() => { const c = a.st.counted || []; c.forEach((ki, i) => { const q = koiAt(KOI3[ki], a.life); const x = a.x; x.save(); x.translate(q.x, q.y - 60); x.beginPath(); x.arc(0, 0, 24, 0, 6.2832); x.fillStyle = '#B8302A'; x.fill(); x.strokeStyle = '#F6E9D6'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#F6E9D6'; x.font = '700 28px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 0, 2); x.restore(); }); if (c.length >= 5) sparkles(a.x, 600, 400, a.life, 160); }); },
  /* 4 This is Kin. She is gold. She is my friend. */
  (a) => { pond(a, 560, 420, 470, 280); lily(a, 180, 220, 50, 0.4); lily(a, 900, 640, 40, 2); swim(a, KIN4); a.fill(() => sparkles(a.x, koiAt(KIN4, a.life).x, koiAt(KIN4, a.life).y, a.life, 120)); tsunagi(a, 1030, 470, 300, 'happy', { flip: true }); hearts(a, 960, 260); },
  /* 5 Where is Kin? Under the bridge? No. By the rock? No… */
  (a) => { sky(a, 180, '#2C4A8F'); pond(a, 600, 470, 600, 260); bridge(a, 230, 820, 360, 120); rock(a, 880, 600, 95); swim(a, { cx: 520, cy: 560, rx: 200, ry: 60, w: 0.25, ph: 1, L: 90, kind: 'black' }); tsunagi(a, 1020, 560, 215, 'search', { flip: true }); inkText(a, '?', 540, 180, 90, -0.15); inkText(a, '?', 880, 420, 70, 0.2); },
  /* 6 In the lilies! There she is! (tap to find) */
  (a) => { const { st, life, x } = a; ground(a, 120, '#86AF60', [60, 1150]); pond(a, 700, 410, 470, 290);
    const k = { cx: 640, cy: 430, rx: 260, ry: 120, w: 0.45, ph: 0, L: 170, kind: 'gold' };
    if (st.found) { const f = clamp((life - st.foundAt) / 1.2); a.fill((p) => { const q = koiAt(k, life); const hx = LILY6.cx + 20, hy = LILY6.cy; koi(x, hx + (q.x - hx) * ease(f), hy + (q.y - hy) * ease(f), q.ang, k.L, 'gold', life, ease(p)); sparkles(x, hx + (q.x - hx) * ease(f), hy + (q.y - hy) * ease(f), life, 90); }); }
    else a.fill((p) => koi(x, LILY6.cx + 25, LILY6.cy + 10, 0.4 + Math.sin(life * 1.5) * 0.08, 170, 'gold', life * 0.6, ease(p)));
    lily(a, LILY6.cx - 40, LILY6.cy - 20, 95, 0.3, true); lily(a, LILY6.cx + 90, LILY6.cy + 30, 80, 2.2); lily(a, LILY6.cx - 10, LILY6.cy + 80, 70, 4.1, true); lily(a, 420, 250, 55, 1); lily(a, 480, 600, 50, 3);
    tsunagi(a, 150, 575, 230, st.found ? 'happy' : 'search'); },
  /* 7 Look! Koi in the sky! */
  (a) => { sky(a, 520); sun(a, 260, 140, 55); tsukuba(a, 560, 520, 180, 0.8); ground(a, 540); koinobori(a, 700, 70, 640); pond(a, 1040, 650, 150, 70);
    a.fill((p) => { const cyc = (a.life * 0.35) % 1; if (cyc < 0.45) { const f = cyc / 0.45; koi(a.x, 970 + f * 140, 640 - Math.sin(f * Math.PI) * 130, -0.9 + f * 1.8, 80, 'gold', a.life, ease(p)); } });
    tsunagi(a, 300, 600, 220, 'up'); clouds(a, 90, [1050]); },
];
export const PAGE_COUNT = SCENES.length;

/* =====================================================================
   🦊🐇🦝🐦 Critter Tales: one two-panel story for each creature on the island, in the same
   sumi-e / woodblock hand as "Tsunagi and the Koi". Opened by tapping a creature twice.
   The text lives in data/critterTales.ts; the order here matches its pages.
   ===================================================================== */
/** a "#RRGGBB" colour made lighter (k > 1) or darker (k < 1). It was called below but never defined, so the fox
    and the tanuki lost their body highlight and one front paw (audit A5). */
export function shade(hex: string, k: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0');
  return '#' + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255);
}
const INU = { fox: ['#E08A3C', '#FBE6CF'], tanuki: ['#8A5A36', '#E7CFA6'] };

/** a sitting fox or tanuki, seen from the side; kind: 'fox' | 'tanuki' */
function beast({ fill, line, x, life }, cx, cy, h, kind, o = {}) {
  const [c1, c2] = INU[kind]; const fl = o.flip ? -1 : 1; const S = h;
  const breathe = Math.sin(life * 2.4) * S * 0.008; const Y = cy + breathe;
  const P = (u, v) => [cx + u * S * fl, Y + v * S];
  /* brush tail (fox) or ringed tail (tanuki), behind the body */
  if (kind === 'fox') {
    const t = [];
    for (let i = 0; i <= 14; i++) { const f = i / 14; const a = 2.5 - f * 2.2 + Math.sin(life * 1.6) * 0.18 * f; t.push(P(0.3 + Math.cos(a) * 0.55 * f, 0.3 - Math.sin(a) * 0.55 * f)); }
    line((p) => brush(x, smooth(t), S * 0.26, p, { color: c1, a: 1 }));
    line((p) => brush(x, smooth(t.slice(10)), S * 0.17, p, { color: c2, a: 1 }));
  } else {
    const t = [];
    for (let i = 0; i <= 12; i++) { const f = i / 12; const a = 2.4 - f * 1.5 + Math.sin(life * 1.3) * 0.15 * f; t.push(P(0.3 + Math.cos(a) * 0.5 * f, 0.3 - Math.sin(a) * 0.5 * f)); }
    const pts = smooth(t);
    line((p) => brush(x, pts, S * 0.2, p, { color: c1 }));
    [4, 10, 16].forEach((i) => line((p) => { const q = pts[Math.min(pts.length - 1, i * 2)]; if (q) { x.save(); x.globalAlpha *= ease(p); x.beginPath(); x.arc(q[0], q[1], S * 0.085, 0, 6.2832); x.fillStyle = '#3B2A20'; x.fill(); x.restore(); } }));
  }
  /* body: a soft sitting teardrop */
  const body = smooth([[-0.3, 0.42], [-0.34, 0.1], [-0.26, -0.16], [-0.06, -0.3], [0.16, -0.22], [0.3, 0.04], [0.34, 0.3], [0.26, 0.45], [0, 0.48]].map(([u, v]) => P(u, v)), true, 6);
  fill((p) => block(x, body, c1, p));
  fill((p) => block(x, smooth([[-0.3, 0.2], [-0.34, 0.1], [-0.26, -0.16], [-0.06, -0.3], [0.16, -0.22], [0.26, 0.0], [0.1, 0.1]].map(([u, v]) => P(u, v)), true, 6), shade(c1, 1.12), p, { a: 0.55 }));
  line((p) => brush(x, body, Math.max(2, S * 0.02), p, { closed: true, wob: 0.22 }));
  fill((p) => block(x, smooth([[-0.1, 0.46], [0.02, 0.2], [0.2, 0.3], [0.2, 0.47]].map(([u, v]) => P(u, v)), true, 5), c2, p, { a: 0.9 }));
  /* two front paws resting on the ground, so he is sitting rather than floating */
  [0.04, 0.26].forEach((u, i) => {
    const paw = smooth(ellipse(P(u, 0.44)[0], P(u, 0.44)[1], S * 0.1, S * 0.062, 0, 9), true, 5);
    fill((p) => block(x, paw, i ? c1 : shade(c1, 1.08), p));
    line((p) => brush(x, paw, S * 0.016, p, { closed: true, a: 0.75 }));
    [-1, 1].forEach((k) => line((p) => brush(x, [[P(u, 0.44)[0] + k * S * 0.035 * fl, P(u, 0.44)[1] + S * 0.01], [P(u, 0.44)[0] + k * S * 0.04 * fl, P(u, 0.44)[1] + S * 0.05]], S * 0.012, p, { a: 0.5 })));
  });
  /* head */
  const hp = P(0.06, -0.42);
  const head = smooth([[-0.25, 0.08], [-0.2, -0.12], [0, -0.22], [0.2, -0.12], [0.26, 0.06], [0.14, 0.22], [-0.1, 0.22]].map(([u, v]) => [hp[0] + u * S * fl, hp[1] + v * S]), true, 6);
  fill((p) => block(x, head, c1, p));
  /* ears */
  [-1, 1].forEach((sd) => {
    const e = kind === 'fox'
      ? [[sd * 0.13, -0.18], [sd * 0.2, -0.42], [sd * 0.3, -0.14]]
      : [[sd * 0.15, -0.16], [sd * 0.24, -0.33], [sd * 0.33, -0.12]];
    const pts = smooth(e.map(([u, v]) => [hp[0] + u * S * fl, hp[1] + v * S]), true, 5);
    fill((p) => block(x, pts, c1, p)); line((p) => brush(x, pts, S * 0.016, p, { closed: true, a: 0.8 }));
  });
  line((p) => brush(x, head, Math.max(2, S * 0.02), p, { closed: true, wob: 0.2 }));
  /* snout, mask, eyes */
  fill((p) => {
    const e = ease(p); x.save(); x.globalAlpha *= e;
    const snout = kind === 'fox' ? 0.3 : 0.24;
    x.beginPath(); x.ellipse(hp[0] + snout * S * fl * 0.6, hp[1] + S * 0.06, S * 0.16, S * 0.1, 0, 0, 6.2832); x.fillStyle = c2; x.fill();
    if (kind === 'tanuki') for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(hp[0] + sd * S * 0.13 * fl, hp[1] - S * 0.03, S * 0.1, S * 0.07, sd * 0.3, 0, 6.2832); x.fillStyle = '#3B2A20'; x.fill(); }
    for (const sd of [-1, 1]) {
      const ex = hp[0] + sd * S * 0.12 * fl, ey = hp[1] - S * 0.03;
      if (o.happy) { x.strokeStyle = INK; x.lineWidth = S * 0.022; x.beginPath(); x.arc(ex, ey + S * 0.02, S * 0.05, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
      else { x.beginPath(); x.arc(ex, ey, S * 0.042, 0, 6.2832); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(ex + S * 0.015, ey - S * 0.015, S * 0.015, 0, 6.2832); x.fillStyle = '#FFF'; x.fill(); }
    }
    x.beginPath(); x.ellipse(hp[0] + snout * S * fl, hp[1] + S * 0.06, S * 0.035, S * 0.028, 0, 0, 6.2832); x.fillStyle = INK; x.fill();
    if (kind === 'tanuki' && o.leaf) { x.save(); x.translate(hp[0], hp[1] - S * 0.26); x.rotate(-0.3); x.beginPath(); x.ellipse(0, 0, S * 0.14, S * 0.05, 0, 0, 6.2832); x.fillStyle = '#4FB47A'; x.fill(); x.strokeStyle = 'rgba(28,26,34,0.5)'; x.lineWidth = 1.4; x.stroke(); x.restore(); }
    x.restore();
  });
}

/** a moon rabbit; pose: 'sit' | 'hop' */
function bunny({ fill, line, x, life }, cx, cy, h, pose = 'sit', o = {}) {
  const fl = o.flip ? -1 : 1; const S = h;
  const air = pose === 'hop' ? Math.abs(Math.sin(life * 3)) : 0;
  const Y = cy - air * S * 0.35 + (pose === 'sit' ? Math.sin(life * 2.2) * S * 0.01 : 0);
  const P = (u, v) => [cx + u * S * fl, Y + v * S];
  const WHITE = '#F7F3FF';
  fill((p) => { const e = ease(p) * (1 - air * 0.5); x.save(); x.globalAlpha *= 0.2 * e; x.beginPath(); x.ellipse(cx, cy + S * 0.5, S * 0.33, S * 0.08, 0, 0, 6.2832); x.fillStyle = '#0B2A1E'; x.fill(); x.restore(); });
  const body = smooth([[-0.3, 0.44], [-0.33, 0.14], [-0.22, -0.14], [0, -0.26], [0.22, -0.12], [0.32, 0.16], [0.28, 0.45], [0, 0.5]].map(([u, v]) => P(u, v)), true, 6);
  fill((p) => block(x, body, '#FFFFFF', p));
  fill((p) => block(x, smooth([[-0.3, 0.44], [-0.33, 0.2], [-0.2, 0.3], [-0.1, 0.5]].map(([u, v]) => P(u, v)), true, 5), '#DCD7F0', p, { a: 0.8 }));
  line((p) => brush(x, body, Math.max(2, S * 0.02), p, { closed: true, wob: 0.22 }));
  const hp = P(0.08, -0.42);
  const head = smooth([[-0.22, 0.06], [-0.16, -0.14], [0.04, -0.2], [0.22, -0.08], [0.22, 0.1], [0.06, 0.2], [-0.12, 0.18]].map(([u, v]) => [hp[0] + u * S * fl, hp[1] + v * S]), true, 6);
  /* ears, laid back a little when hopping */
  [-1, 1].forEach((sd) => {
    const lean = pose === 'hop' ? 0.1 : 0.04;
    const e = smooth([[sd * 0.07 - lean, -0.1], [sd * 0.13 - lean * 2.2, -0.46], [sd * 0.22 - lean * 2.2, -0.48], [sd * 0.2 - lean * 0.6, -0.08]].map(([u, v]) => [hp[0] + u * S * fl, hp[1] + v * S]), true, 6);
    fill((p) => block(x, e, WHITE, p)); line((p) => brush(x, e, S * 0.016, p, { closed: true, a: 0.75 }));
    /* the pink inside sits INSIDE its own ear: shrink the ear around the ear's own middle, not around the head */
    const ec = e.reduce((m, q) => [m[0] + q[0] / e.length, m[1] + q[1] / e.length], [0, 0]);
    fill((p) => block(x, e.map(([a2, b2]) => [ec[0] + (a2 - ec[0]) * 0.5, ec[1] + (b2 - ec[1]) * 0.72]), '#F2A6B8', p));
  });
  fill((p) => block(x, head, '#FFFFFF', p)); line((p) => brush(x, head, Math.max(2, S * 0.02), p, { closed: true, wob: 0.2 }));
  fill((p) => {
    const e = ease(p); x.save(); x.globalAlpha *= e;
    for (const sd of [-1, 1]) {
      const ex = hp[0] + sd * S * 0.1 * fl, ey = hp[1] - S * 0.02;
      if (o.happy) { x.strokeStyle = INK; x.lineWidth = S * 0.022; x.beginPath(); x.arc(ex, ey + S * 0.02, S * 0.05, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
      else { x.beginPath(); x.arc(ex, ey, S * 0.04, 0, 6.2832); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(ex + S * 0.014, ey - S * 0.014, S * 0.014, 0, 6.2832); x.fillStyle = '#FFF'; x.fill(); }
    }
    x.beginPath(); x.ellipse(hp[0] + S * 0.2 * fl, hp[1] + S * 0.06, S * 0.03, S * 0.024, 0, 0, 6.2832); x.fillStyle = '#F2A6B8'; x.fill();
    x.beginPath(); x.arc(cx - S * 0.3 * fl, Y + S * 0.3, S * 0.09, 0, 6.2832); x.fillStyle = WHITE; x.fill(); x.strokeStyle = 'rgba(28,26,34,0.5)'; x.lineWidth = 1.5; x.stroke();
    x.restore();
  });
}

/** a sparrow; pose: 'perch' | 'fly' */
function sparrowPic({ fill, line, x, life }, cx, cy, h, pose = 'perch', o = {}) {
  const fl = o.flip ? -1 : 1; const S = h;
  const Y = cy + (pose === 'fly' ? Math.sin(life * 2.6) * S * 0.12 : Math.sin(life * 2.2) * S * 0.015);
  const P = (u, v) => [cx + u * S * fl, Y + v * S];
  const body = smooth([[-0.42, 0.06], [-0.2, -0.22], [0.1, -0.3], [0.36, -0.14], [0.42, 0.1], [0.2, 0.3], [-0.14, 0.3]].map(([u, v]) => P(u, v)), true, 6);
  fill((p) => block(x, body, '#6D7FA8', p));
  fill((p) => block(x, smooth([[-0.3, 0.1], [-0.05, 0.02], [0.2, 0.1], [0.1, 0.3], [-0.14, 0.3]].map(([u, v]) => P(u, v)), true, 5), '#F2E6C8', p));
  const wing = smooth((pose === 'fly'
    ? [[-0.1, -0.1], [0.05, -0.55 - Math.sin(life * 9) * 0.2], [0.3, -0.2], [0.14, 0.02]]
    : [[-0.12, -0.08], [0.1, -0.12], [0.28, 0.06], [0.0, 0.14]]).map(([u, v]) => P(u, v)), true, 6);
  fill((p) => block(x, wing, '#55678F', p)); line((p) => brush(x, wing, S * 0.018, p, { closed: true, a: 0.8 }));
  line((p) => brush(x, body, Math.max(2, S * 0.022), p, { closed: true, wob: 0.2 }));
  fill((p) => {
    const e = ease(p); x.save(); x.globalAlpha *= e;
    const [hx2, hy2] = P(0.3, -0.16);
    x.beginPath(); x.arc(hx2, hy2, S * 0.05, 0, 6.2832); x.fillStyle = INK; x.fill();
    x.beginPath(); x.arc(hx2 + S * 0.018, hy2 - S * 0.018, S * 0.018, 0, 6.2832); x.fillStyle = '#FFF'; x.fill();
    x.beginPath(); x.moveTo(P(0.42, -0.14)[0], P(0.42, -0.14)[1]); x.lineTo(P(0.6, -0.08)[0], P(0.6, -0.08)[1]); x.lineTo(P(0.42, -0.04)[0], P(0.42, -0.04)[1]); x.closePath(); x.fillStyle = '#E8B24A'; x.fill();
    x.restore();
  });
}

const torii = ({ fill, line, x }, cx, base, S) => {
  const post = (u) => [[cx + u * S - 0.065 * S, base], [cx + u * S + 0.065 * S, base], [cx + u * S * 0.9 + 0.05 * S, base - S], [cx + u * S * 0.9 - 0.05 * S, base - S]];
  [-0.42, 0.42].forEach((u) => { fill((p) => block(x, post(u), SHU, p)); line((p) => brush(x, [post(u)[0], post(u)[3]], S * 0.025, p, { a: 0.45 })); });
  /* 貫 (nuki), the straight beam */
  fill((p) => block(x, [[cx - 0.5 * S, base - S * 0.72], [cx + 0.5 * S, base - S * 0.72], [cx + 0.5 * S, base - S * 0.86], [cx - 0.5 * S, base - S * 0.86]], '#B8382A', p));
  /* 笠木 (kasagi), the top beam, with its gentle upward curve */
  fill((p) => {
    const top = [], bot = [];
    for (let i = 0; i <= 16; i++) { const f = i / 16; const px = cx + (f - 0.5) * 1.5 * S; const lift = Math.pow(Math.abs(f - 0.5) * 2, 2) * S * 0.1; top.push([px, base - S * 1.14 - lift]); bot.push([px, base - S * 1.0 - lift]); }
    block(x, [...top, ...bot.reverse()], SHU, p);
  });
  fill((p) => block(x, [[cx - 0.1 * S, base - S * 0.6], [cx + 0.1 * S, base - S * 0.6], [cx + 0.1 * S, base - S * 0.78], [cx - 0.1 * S, base - S * 0.78]], '#EFE2C2', p));
};

/** 🐉 one of the sleepy lilac dragons from the island sky (Murasaki's family): a long lumpy body that waves like a
    ribbon, a round head with two little horns, a soft belly line and two small wings. o.sleepy = curled up, eyes shut. */
function dragonPic({ fill, line, x, life }, cx, cy, h, o = {}) {
  const fl = o.flip ? -1 : 1; const S = h;
  const ph = life * (o.sleepy ? 0.8 : 2.4) + cx * 0.01;
  /* the spine, tail (u = -1) to neck (u = 1); curled into a soft C when sleeping */
  const spine = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18 * 2 - 1;
    const px = o.sleepy ? Math.cos((u + 1) * 1.45 + 1.2) * 0.55 : u * 0.9;
    const py = o.sleepy ? Math.sin((u + 1) * 1.45 + 1.2) * 0.26 : Math.sin(u * 3.2 + ph) * 0.12 * (1 - u * 0.4);
    spine.push([cx + px * S * fl, cy + py * S]);
  }
  /* body outline: thick in the middle, thin at the tail, the neck a little narrower */
  const top = [], bot = [];
  spine.forEach((q, i) => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const f = i / (spine.length - 1); const w = S * (0.03 + 0.11 * Math.sin(Math.PI * Math.min(1, f * 1.15)));
    top.push([q[0] + nx * w, q[1] + ny * w]); bot.push([q[0] - nx * w, q[1] - ny * w]);
  });
  const body = [...top, ...bot.reverse()];
  fill((p) => block(x, body, lg(x, 0, cy - S * 0.2, 0, cy + S * 0.2, [[0, '#B79CF0'], [0.6, '#9B7FE0'], [1, '#7E64C4']]), p));
  line((p) => brush(x, smooth(bot.slice().reverse().slice(4), false, 3), Math.max(2, S * 0.03), p, { a: 0.55, color: '#E9DDFF' }));
  line((p) => brush(x, body, Math.max(2, S * 0.018), p, { closed: true, wob: 0.25 }));
  /* little back spikes */
  [0.3, 0.45, 0.6, 0.75].forEach((f) => fill((p) => { const i = Math.round(f * (top.length - 1)); const [tx, ty] = top[i]; block(x, [[tx - S * 0.03, ty + 2], [tx, ty - S * 0.07], [tx + S * 0.03, ty + 2]], '#7E64C4', p); }));
  /* two small wings, flapping while it flies */
  const [wx, wy] = spine[11]; const flap = o.sleepy ? 0.15 : Math.sin(life * 5 + cx) * 0.35;
  [-1, 1].forEach((sd) => {
    const tip = [wx + sd * S * 0.18 * fl, wy - S * (0.32 + flap * sd * 0.3)];
    const wing = smooth([[wx - S * 0.06 * fl, wy - S * 0.02], tip, [wx + S * 0.14 * fl, wy - S * 0.04]], true, 5);
    fill((p) => block(x, wing, '#C9B6F2', p, { a: 0.95 })); line((p) => brush(x, wing, Math.max(2, S * 0.014), p, { closed: true, a: 0.8 }));
  });
  /* the head at the end of the neck */
  const [hx, hy] = spine[spine.length - 1]; const H = [hx + S * 0.12 * fl, hy - S * 0.08];
  const head = smooth(ellipse(H[0], H[1], S * 0.16, S * 0.12, 0, 9), true, 6);
  [-1, 1].forEach((sd) => { const hb = [H[0] - S * 0.05 * fl + sd * S * 0.05, H[1] - S * 0.1];
    fill((p) => block(x, [[hb[0] - S * 0.025, hb[1]], [hb[0] + sd * S * 0.02, hb[1] - S * 0.12], [hb[0] + S * 0.025, hb[1]]], '#F2E4C4', p)); });
  fill((p) => block(x, head, '#A88BE8', p)); line((p) => brush(x, head, Math.max(2, S * 0.02), p, { closed: true, wob: 0.2 }));
  fill((p) => {
    const e = ease(p); x.save(); x.globalAlpha *= e;
    const [ex, ey] = [H[0] + S * 0.05 * fl, H[1] - S * 0.02];
    if (o.sleepy) { x.strokeStyle = INK; x.lineWidth = Math.max(2, S * 0.02); x.lineCap = 'round'; x.beginPath(); x.arc(ex, ey - S * 0.01, S * 0.035, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); }
    else { x.beginPath(); x.arc(ex, ey, S * 0.035, 0, 6.2832); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(ex + S * 0.012, ey - S * 0.012, S * 0.012, 0, 6.2832); x.fillStyle = '#FFF'; x.fill(); }
    x.beginPath(); x.arc(H[0] + S * 0.13 * fl, H[1] + S * 0.02, S * 0.012, 0, 6.2832); x.fillStyle = INK; x.fill(); /* nostril */
    x.beginPath(); x.ellipse(H[0] + S * 0.02 * fl, H[1] + S * 0.05, S * 0.03, S * 0.018, 0, 0, 6.2832); x.fillStyle = 'rgba(244,150,160,0.85)'; x.fill(); /* cheek */
    x.restore();
  });
}
/** a soft round cloud to sleep on */
function bigCloud({ fill, line, x }, cx, cy, w) {
  const c = smooth([[-0.5, 0.1], [-0.42, -0.1], [-0.25, -0.18], [-0.1, -0.3], [0.1, -0.26], [0.25, -0.34], [0.42, -0.16], [0.52, 0.08], [0.3, 0.16], [-0.3, 0.16]].map(([u, v]) => [cx + u * w, cy + v * w]), true, 6);
  fill((p) => block(x, c, lg(x, 0, cy - w * 0.3, 0, cy + w * 0.16, [[0, '#FFFFFF'], [1, '#DCE3F5']]), p));
  line((p) => brush(x, c, 4, p, { closed: true, a: 0.5, color: '#5B6FA8' }));
}

/** one two-panel tale per creature, in the order of data/critterTales.ts */
export const TALE_SCENES = {
  /* 🦊 the shrine fox */
  fox: [
    (a) => { sky(a, 260); torii(a, 430, 560, 200); ground(a, 430, '#86AF60', [120, 900, 1120]); beast(a, 760, 500, 330, 'fox'); inkText(a, '？', 950, 300, 80, 0.1); },
    (a) => { sky(a, 240); sun(a, 1020, 140, 55); torii(a, 430, 560, 200); ground(a, 430, '#8DB367', [120, 1120]);
      beast(a, 700, 505, 320, 'fox', { happy: true }); tsunagi(a, 1010, 520, 240, 'wave', { flip: true }); hearts(a, 860, 300); },
  ],
  /* 🐇 the moon rabbits */
  rabbit: [
    (a) => { sky(a, 420, '#1C3270'); fill_moon(a, 980, 170, 80); tsukuba(a, 420, 470, 190, 0.8); ground(a, 450, '#5B7F4E', [100, 1100]);
      bunny(a, 560, 520, 300, 'sit'); bunny(a, 790, 530, 265, 'sit', { flip: true }); },
    (a) => { sky(a, 420, '#1C3270'); fill_moon(a, 980, 170, 80); ground(a, 460, '#5B7F4E', [120, 1080]);
      bunny(a, 480, 530, 290, 'hop'); bunny(a, 760, 530, 260, 'hop', { happy: true });
      a.fill((p) => sparkles(a.x, 980, 170, a.life, 120 * ease(p))); },
  ],
  /* 🦝 the tanuki */
  tanuki: [
    (a) => { sky(a, 230); ground(a, 300, '#7FA65A', [80, 560, 1140]); tree(a, 300, 300, 230); tree(a, 1000, 320, 200);
      beast(a, 640, 540, 330, 'tanuki', { leaf: true }); inkText(a, 'ぽん', 900, 330, 70, -0.12); },
    (a) => { sky(a, 230); ground(a, 300, '#7FA65A', [80, 1140]); tree(a, 260, 310, 210);
      beast(a, 560, 540, 330, 'tanuki', { happy: true }); tsunagi(a, 930, 520, 250, 'happy', { flip: true });
      a.fill((p) => sparkles(a.x, 750, 400, a.life, 140 * ease(p))); },
  ],
  /* 🐉 the purple dragons over Mount Tsukuba */
  dragon: [
    (a) => { sky(a, 520); clouds(a, 150, [260, 900]); tsukuba(a, 640, 600, 260, 0.85); ground(a, 600, '#86AF60', [120, 1100]);
      /* a little flock in a V, all flying the same way (toward the right) */
      dragonPic(a, 330, 330, 230); dragonPic(a, 640, 175, 190); dragonPic(a, 930, 330, 160);
      inkText(a, 'ビューン', 180, 150, 64, -0.08); },
    (a) => { sky(a, 520, '#24366F'); fill_moon(a, 1040, 130, 60); ground(a, 600, '#5B7F4E', [120, 1100]);
      bigCloud(a, 760, 330, 520); dragonPic(a, 660, 270, 210, { sleepy: true }); dragonPic(a, 880, 290, 160, { sleepy: true });
      tsunagi(a, 260, 520, 230, 'wave'); inkText(a, 'Zzz', 960, 170, 60, 0.12); },
  ],
  /* 🐦 the sparrows */
  sparrow: [
    (a) => { sky(a, 300); sun(a, 220, 140, 50); ground(a, 480, '#86AF60', [120, 1120]); tree(a, 850, 480, 300);
      sparrowPic(a, 700, 300, 190, 'perch'); sparrowPic(a, 930, 250, 165, 'perch', { flip: true }); inkText(a, 'チチッ', 450, 230, 60, -0.1); },
    (a) => { sky(a, 330); tsukuba(a, 640, 520, 200, 0.75); ground(a, 500, '#8DB367', [100, 1100]);
      sparrowPic(a, 430, 230, 180, 'fly'); sparrowPic(a, 690, 170, 160, 'fly'); sparrowPic(a, 900, 260, 150, 'fly'); /* one flock, one way */
      tsunagi(a, 300, 580, 230, 'up'); },
  ],
};

/** the moon */
function fill_moon({ fill, x }, cx, cy, r) {
  fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e; const g = rg(x, cx - r * 0.3, cy - r * 0.3, r * 0.1, r, [[0, '#FFFBE8'], [1, '#EFE2B4']]); x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fillStyle = g; x.fill(); x.restore(); });
}
/** a round island tree */
function tree({ fill, line, x, life }, cx, base, h) {
  const sway = Math.sin(life * 1.1 + cx) * 0.02;
  const tr = [[cx - h * 0.06, base], [cx + h * 0.06, base], [cx + h * 0.05 + sway * h, base - h * 0.45], [cx - h * 0.05 + sway * h, base - h * 0.45]];
  fill((p) => block(x, tr, '#8A6240', p)); line((p) => brush(x, [tr[0], tr[3]], h * 0.03, p, { a: 0.5 }));
  const cr = smooth(ellipse(cx + sway * h, base - h * 0.62, h * 0.34, h * 0.3, 0, 9), true, 6);
  fill((p) => block(x, cr, lg(x, 0, base - h, 0, base - h * 0.4, [[0, '#7DC46A'], [1, '#3F7A3E']]), p));
  line((p) => brush(x, cr, h * 0.025, p, { closed: true, wob: 0.3 }));
}

/* ---------- 🧑‍🌾 Kakashi the scarecrow (Nov 2026): his storybook, opened from the island ----------
   Look matches the island scarecrow and his film: wooden post, indigo happi coat, cream head, cone straw hat. */
const KAK_INDIGO = '#2A3B6E', KAK_STRAW = '#D9B86A', KAK_CREAM = '#F2E6C8', KAK_WOOD = '#8A6B42';
export function kakashiPic({ fill, line, x, life }, cx, base, h, o = {}) {
  const S = h; const sway = (o.still ? 0 : Math.sin(life * 1.4) * 0.008) * S;
  const X = (u) => cx + u * S + sway, Y = (v) => base + v * S; /* u,v in -1..0 space (base at v=0) */
  /* the post and the arm bar */
  line((p) => brush(x, [[X(0), Y(0)], [X(0), Y(-0.52)]], S * 0.045, p, { color: KAK_WOOD }));
  line((p) => brush(x, [[X(-0.34), Y(-0.6)], [X(0.34), Y(-0.6)]], S * 0.04, p, { color: KAK_WOOD }));
  /* the happi coat */
  const coat = smooth([[-0.2, -0.18], [-0.24, -0.5], [-0.34, -0.56], [-0.34, -0.64], [0.34, -0.64], [0.34, -0.56], [0.24, -0.5], [0.2, -0.18]].map(([u, v]) => [X(u), Y(v)]), true, 5);
  fill((p) => block(x, coat, KAK_INDIGO, p));
  line((p) => brush(x, coat, S * 0.02, p, { closed: true, wob: 0.25 }));
  line((p) => brush(x, [[X(0), Y(-0.6)], [X(0), Y(-0.24)]], S * 0.016, p, { color: KAK_CREAM, a: 0.8 }));
  fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e * 0.9; x.fillStyle = KAK_CREAM;
    [[-0.13, -0.33], [0.13, -0.4], [-0.09, -0.52], [0.1, -0.26]].forEach(([u, v]) => { x.beginPath(); x.arc(X(u), Y(v), S * 0.016, 0, 6.2832); x.fill(); }); x.restore(); });
  /* sleeves on the bar */
  [[-1, 0], [1, 0]].forEach(([f]) => {
    const sl = smooth([[0.2 * f, -0.66], [0.38 * f, -0.66], [0.42 * f, -0.56], [0.26 * f, -0.54]].map(([u, v]) => [X(u), Y(v)]), true, 5);
    fill((p) => block(x, sl, KAK_INDIGO, p)); line((p) => brush(x, sl, S * 0.018, p, { closed: true }));
  });
  /* head, face, and the straw hat */
  fill((p) => block(x, ellipse(X(0), Y(-0.76), S * 0.13, S * 0.125), KAK_CREAM, p));
  line((p) => brush(x, ellipse(X(0), Y(-0.76), S * 0.13, S * 0.125), S * 0.02, p, { closed: true, wob: 0.2 }));
  fill((p) => { const e = ease(p); if (e < 0.6) return; x.save(); x.fillStyle = INK;
    x.beginPath(); x.arc(X(-0.05), Y(-0.775), S * 0.013, 0, 6.2832); x.fill();
    x.beginPath(); x.arc(X(0.05), Y(-0.775), S * 0.013, 0, 6.2832); x.fill();
    x.strokeStyle = INK; x.lineWidth = S * 0.012; x.beginPath();
    if (o.sleepy) { x.moveTo(X(-0.065), Y(-0.78)); x.lineTo(X(-0.035), Y(-0.78)); x.moveTo(X(0.035), Y(-0.78)); x.lineTo(X(0.065), Y(-0.78)); x.fillStyle = PAPER; x.fillRect(X(-0.07), Y(-0.8), S * 0.14, S * 0.02); }
    x.beginPath(); x.arc(X(0), Y(-0.75), S * 0.05, 0.35, 2.8); x.stroke();
    x.fillStyle = '#E8A0A8'; x.globalAlpha = 0.7;
    x.beginPath(); x.arc(X(-0.09), Y(-0.74), S * 0.018, 0, 6.2832); x.fill();
    x.beginPath(); x.arc(X(0.09), Y(-0.74), S * 0.018, 0, 6.2832); x.fill(); x.restore(); });
  const hat = smooth([[-0.2, -0.85], [-0.07, -0.99], [0, -1], [0.07, -0.99], [0.2, -0.85]].map(([u, v]) => [X(u), Y(v)]), true, 4);
  fill((p) => block(x, hat, KAK_STRAW, p));
  line((p) => brush(x, hat, S * 0.02, p, { closed: true, wob: 0.3 }));
  line((p) => brush(x, [[X(-0.2), Y(-0.85)], [X(0.2), Y(-0.85)]], S * 0.02, p, { color: '#B8934A' }));
}
/** the rice paddy rows he watches over */
export function paddy({ fill, line, x }, y) {
  fill((p) => block(x, smooth([[-30, y], [1230, y], [1230, 760], [-30, 760]], true, 2), '#8DB367', p, { a: 0.9 }));
  [0, 1, 2].forEach((r) => line((p) => brush(x, wavy(-20, y + 60 + r * 70, 1240, 5, 3), 4, p, { color: '#6E9450', a: 0.7 })));
  [140, 320, 520, 860, 1050].forEach((tx, i) => line((p) => brush(x, [[tx, y + 46 + (i % 3) * 66], [tx - 12, y + 10 + (i % 3) * 66], [tx, y + 44 + (i % 3) * 66], [tx + 12, y + 8 + (i % 3) * 66], [tx, y + 42 + (i % 3) * 66]], 5, p, { color: '#5F8A48', a: 0.85 })));
}
/** page 4's little cinema: a byōbu-style screen the reader taps to play the real film.
    KAKASHI_TAP is the same oval the book listens on (KoiBook.tsx story.tap). */
export const KAKASHI_TAP = { page: 3, cx: 600, cy: 350, rx: 300, ry: 200 };
function filmScreen(a, cx, cy) {
  const { fill, line, x, life } = a;
  /* legs + frame */
  line((p) => brush(x, [[cx - 260, cy + 210], [cx - 200, cy + 150]], 10, p, { color: KAK_WOOD }));
  line((p) => brush(x, [[cx + 260, cy + 210], [cx + 200, cy + 150]], 10, p, { color: KAK_WOOD }));
  const frame = smooth([[cx - 310, cy - 190], [cx + 310, cy - 190], [cx + 310, cy + 160], [cx - 310, cy + 160]], true, 2);
  fill((p) => block(x, frame, '#5A4632', p));
  const screen = smooth([[cx - 285, cy - 165], [cx + 285, cy - 165], [cx + 285, cy + 135], [cx - 285, cy + 135]], true, 2);
  fill((p) => block(x, screen, '#10142E', p));
  line((p) => brush(x, frame, 8, p, { closed: true, color: '#3A2D20' }));
  /* on the screen: the film's hero and the strip light */
  fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e * 0.9;
    const g = lg(x, cx - 285, cy, cx + 285, cy, [[0, 'rgba(255,220,120,0)'], [0.45, 'rgba(255,220,120,0.5)'], [0.55, 'rgba(255,220,120,0.5)'], [1, 'rgba(255,220,120,0)']]);
    x.fillStyle = g; x.fillRect(cx - 285, cy - 165, 570, 300); x.restore(); });
  kakashiPic(a, cx + 150, cy + 130, 230, { still: true });
  /* the big play button */
  fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e;
    const r = 64 + Math.sin(life * 2.4) * 4; const bx = cx - 110;
    x.beginPath(); x.arc(bx, cy - 20, r, 0, 6.2832); x.fillStyle = 'rgba(243,234,211,0.92)'; x.fill();
    x.lineWidth = 7; x.strokeStyle = SHU; x.stroke();
    x.beginPath(); x.moveTo(bx - 18, cy - 52); x.lineTo(bx + 34, cy - 20); x.lineTo(bx - 18, cy + 12); x.closePath();
    x.fillStyle = SHU; x.fill(); x.restore(); });
  sparkles(x, cx + 250, cy - 150, life, 70);
}
/** a night tree with a side branch, and the sparrow asleep on it: round, tucked in, eyes shut, little feet on the branch */
function sleepTree(a, cx, base, h) {
  const { fill, line, x, life } = a;
  /* trunk */
  const tr = [[cx - h * 0.06, base], [cx + h * 0.06, base], [cx + h * 0.045, base - h * 0.5], [cx - h * 0.045, base - h * 0.5]];
  fill((p) => block(x, tr, '#6B4E33', p)); line((p) => brush(x, [tr[0], tr[3]], h * 0.03, p, { a: 0.5 }));
  /* crown: dark night leaves */
  const cr = smooth(ellipse(cx, base - h * 0.72, h * 0.34, h * 0.28, 0, 9), true, 6);
  fill((p) => block(x, cr, lg(x, 0, base - h, 0, base - h * 0.45, [[0, '#4F7F57'], [1, '#2C4F3A']]), p));
  line((p) => brush(x, cr, h * 0.025, p, { closed: true, wob: 0.3 }));
  /* the branch, reaching left toward Kakashi */
  const bx0 = cx - h * 0.02, by0 = base - h * 0.4, bx1 = cx - h * 0.42, by1 = base - h * 0.47;
  line((p) => brush(x, [[bx0, by0], [(bx0 + bx1) / 2, by0 - h * 0.035], [bx1, by1]], h * 0.035, p, { color: '#6B4E33' }));
  line((p) => brush(x, [[bx1 + h * 0.06, by1 - h * 0.01], [bx1 + h * 0.02, by1 - h * 0.07]], h * 0.018, p, { color: '#6B4E33' }));
  fill((p) => block(x, ellipse(bx1 + h * 0.02, by1 - h * 0.09, h * 0.035, h * 0.022, -0.6), '#3F6B45', p));
  /* the sleeping sparrow, sitting ON the branch (its feet touch it) */
  const S = h * 0.42, sx = bx1 + h * 0.17, breathe = 1 + Math.sin(life * 1.6) * 0.025;
  const sy = by1 - h * 0.01 - S * 0.2;
  const P = (u, v) => [sx + u * S, sy + v * S * breathe];
  fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e; x.strokeStyle = '#C9933A'; x.lineWidth = S * 0.025; x.lineCap = 'round';
    [-0.07, 0.07].forEach((u) => { x.beginPath(); x.moveTo(...P(u, 0.17)); x.lineTo(...P(u, 0.24)); x.stroke(); }); x.restore(); });
  const body = smooth([[-0.3, 0.06], [-0.24, -0.14], [0, -0.22], [0.22, -0.14], [0.28, 0.06], [0.16, 0.2], [-0.16, 0.2]].map(([u, v]) => P(u, v)), true, 6);
  fill((p) => block(x, body, '#6D7FA8', p));
  fill((p) => block(x, smooth([[-0.16, 0.08], [0.06, 0.02], [0.2, 0.1], [0.1, 0.2], [-0.12, 0.2]].map(([u, v]) => P(u, v)), true, 5), '#F2E6C8', p));
  const wing = smooth([[-0.24, -0.04], [-0.04, -0.12], [0.08, 0.02], [-0.14, 0.12]].map(([u, v]) => P(u, v)), true, 5);
  fill((p) => block(x, wing, '#55678F', p)); line((p) => brush(x, wing, S * 0.02, p, { closed: true, a: 0.7 }));
  line((p) => brush(x, body, Math.max(2, S * 0.025), p, { closed: true, wob: 0.2 }));
  fill((p) => { const e = ease(p); if (e < 0.5) return; x.save(); x.globalAlpha *= e;
    /* shut eye: a small sleepy curve, and the beak tucked down */
    x.strokeStyle = INK; x.lineWidth = S * 0.03; x.lineCap = 'round';
    x.beginPath(); x.arc(...P(0.12, -0.08), S * 0.045, 0.2, Math.PI - 0.2); x.stroke();
    x.beginPath(); x.moveTo(...P(0.25, -0.06)); x.lineTo(...P(0.34, 0.0)); x.lineTo(...P(0.24, 0.02)); x.closePath(); x.fillStyle = '#E8B24A'; x.fill();
    x.restore(); });
  return { zx: sx + S * 0.15, zy: sy - S * 0.5 };
}
/** the perched sparrow's little feet, so at noon it clearly SITS on the arm (not flies) */
function sparrowFeet({ fill, x }, cx, cy, h) {
  fill((p) => { const e = ease(p); x.save(); x.globalAlpha *= e; x.strokeStyle = '#C9933A'; x.lineWidth = h * 0.03; x.lineCap = 'round';
    [-0.08, 0.06].forEach((u) => { x.beginPath(); x.moveTo(cx + u * h, cy + h * 0.27); x.lineTo(cx + u * h, cy + h * 0.36); x.stroke(); }); x.restore(); });
}
export const KAKASHI_SCENES = [
  /* 1. sunrise */
  (a) => { sky(a, 300, '#B86A4A'); sun(a, 950, 250, 64); a.fill((p) => sparkles(a.x, 950, 250, a.life, 110 * ease(p)));
    tsukuba(a, 260, 420, 180, 0.8); paddy(a, 420); kakashiPic(a, 640, 660, 420); inkText(a, 'おはよう', 220, 180, 62, -0.08); },
  /* 2. noon: the sparrow lands */
  (a) => { sky(a, 280); sun(a, 600, 120, 58); clouds(a, 200, [220, 980]); paddy(a, 430);
    kakashiPic(a, 560, 660, 420); sparrowFeet(a, 700, 330, 140); sparrowPic(a, 700, 330, 140, 'perch', { flip: true }); inkText(a, 'チチッ', 880, 230, 58, 0.1); },
  /* 3. night */
  (a) => { sky(a, 430, '#1C2250'); fill_moon(a, 700, 120, 62); a.fill((p) => sparkles(a.x, 240, 170, a.life, 90 * ease(p)));
    paddy(a, 450); kakashiPic(a, 430, 660, 420); { const z = sleepTree(a, 960, 640, 440); inkText(a, 'Zzz', z.zx - 170, z.zy - 10, 52, 0.12); } },
  /* 4. the cinema page (tap the screen → the real film plays) */
  (a) => { sky(a, 240, '#3A3156'); paddy(a, 560); filmScreen(a, KAKASHI_TAP.cx, KAKASHI_TAP.cy); },
];
