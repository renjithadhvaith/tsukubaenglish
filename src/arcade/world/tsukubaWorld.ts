// @ts-nocheck -- paper print drawing (canvas paths in shape units, seeded randoms); checked by browser QA and world tests
/* 🏞️ The Tsukuba English World as a paper pop-up diorama (papercraft skill, 2D Canvas path).

PAPER SPEC (written before the pieces, papercraft SKILL.md §2)
SUBJECT  The Tsukuba lowlands at rice-planting time: the twin violet peaks of Mount Tsukuba (紫峰) along the far edge,
         one blue river running from the saddle between them down through flooded paddies, and six small village
         scenes on its banks, one for each learning place. The eye goes to the peaks first, then follows the river.
STOCK    cardstock for every card (paperkit sheet, near-white #fbf4e8), kraft-mixed backs.
PALETTE  ground light #d9dabd / dark #c2c79f (pale sage-cream, paler and greyer than the cards); lead family: the
         Tsukuba violet of the mountain #7e6bbb/#9a88cf with warm village timber #5a3a24 and straw thatch #c8a35a;
         accents vermilion #c9452e (torii, lanterns) and lantern gold #f2b544; river #4f8cc6 / deep #2f68a8 / cream
         rim #efe4c6; greens sage #7da36a, cedar #3f6b4c; ink #3a2412; shadow #6e3a1c (warm umber by day); dusk (dark
         theme) re-lights the same prints: ground #a6a6bc, shadow #2a2a64, a darker grade, lanterns glow.
LIGHT    key from the upper left [-0.7, 1.1, 0.4] (54° up, beside the camera axis): shadows fall right and behind.
LENS     pitch 40°, mild perspective (dist 70), sharp band 0.30 of the frame at 0.55, ramp 0.3, max blur 6 px @1080
         (kept low: the HTML signboards must stay readable over the scene).
GROUND   flat printed page: sage washes, flooded rice paddies with seedling rows, the river with a torn cream rim and
         ripple slivers, a pond where Gama-chan lives, beaten-earth footpaths with grit, grass and nanohana in drifts.
LAYOUT   leading line = the river (bends 3-4 times in frame); a footpath ring links the six places and crosses the
         river on stepping stones (no bridges); places alternate banks; Gama-chan (the hero, 2.8 units) starts at
         Home; big blurred cedars and bushes overlap the near edge.
KINDS    twin-peak mountain sails (4 nested), cedars, keyaki/round trees, sakura, persimmon, ginkgo, willow, pine,
         bush stacks, rocks, iris and reed clumps, nanohana flowers, stepping stones, scarecrows, herons, jizo,
         farmhouse, torii, Tsunagi stand-up, kura library, book cart, festival stall, lantern line, ghost lantern,
         goldfish tub, observatory hut, magnifier, telescope, fox, lookout tower, map board, signposts.
MOTION   FlapSpring hinges, far-to-near rise ~1.1 s; a chosen place dips and springs up (pop); idle wind sway on
         foliage only (1.4°); Gama-chan walks the printed paths with striding legs; river ripples drift downstream.
         Reduce motion / Effects off: everything stands at once, no sway, no ripples, Gama-chan moves without walking.
SOUND    none (a classroom page).
BANNED   look.md §12 tells: no sky band or horizon, no raised terrain blocks, no bridge cards, no grey shadows, no
         halo edges, no stamped clones (≤3 identical props in view), no neon greens, no text inside prints.
QA       wide 1280×794 and 1600×992, tall 375-wide phone, projector 1600, dark theme, reduced motion, a locked place.
*/
import * as P2 from './paper/paperkit-2d.js';
import { DEST_IDS } from './gatewayDestinations';
import { freeSpot, heightToTop, landmarkAt, nodeAt, pathLines, riverLine, riverXAt as riverX0 } from './worldLayout';

const D = P2.draw2;
/** Tsunagi's pose on the map: his "001-wave" cut-out (public/tsunagi/poses), feet at 390 of 411 px */
export const TSUNAGI_POSE = '/tsunagi/poses/001-wave.webp';
const TSUNAGI_FOOT = 390 / 411;
export const PALETTE = {
  day: { ground: '#d6dcae', washes: ['#b4c785', '#c3d08f', '#dccb94', '#bccd8c'], shadow: '#5e2c10', grade: 'saturate(1.38) contrast(1.1)' },
  dusk: { ground: '#a6a6bc', washes: ['#9396b0', '#a3a2bb', '#b2aab9', '#9ca2b2'], shadow: '#2a2a64', grade: 'saturate(1.08) contrast(1.06) brightness(0.8)' },
};
const C = {
  violet: '#7e6bbb', violetL: '#9a88cf', violetD: '#6655a3', forest: '#5f8a5a', forestL: '#7da36a', cedar: '#4f6a36',
  paddy: '#a7cbc7', paddyRim: '#7fa463', seedling: '#5f8a3e', river: '#4f8cc6', riverDeep: '#2f68a8', rim: '#efe4c6', ripple: '#f4ecd6',
  path: '#efe0bd', pathEdge: '#b5b98c', thatch: '#c8a35a', thatchD: '#8c6a34', plaster: '#f2ead8', timber: '#5a3a24', tile: '#4d5a7c',
  vermilion: '#c9452e', lantern: '#e2543c', lit: '#ffc45a', gold: '#f2b544', cream: '#f6ecd4', ink: '#3a2412', stone: '#b9b0a0',
  sakura: '#f0b2c4', ginkgo: '#e7b83a', persimmon: '#e8732c', iris: '#6a4fb0', leaf: '#7da36a', leafD: '#5e8a52', bark: '#6b4a2e',
  gama: '#6fae55', gamaD: '#4f8a3e', belly: '#f5ecd2', satchel: '#b7793e', kraft: '#c9a77c',
};

/* ---------------------------------------------------------------------------------------------------- shapes */
function twinPeaks(r, w, h, { saddle = 0.72, west = 0.9 } = {}) {
  /* Nantai (west, left) a touch lower than Nyotai (east, right); broad base, rounded summits, a gentle saddle */
  const key = [[-0.5, 0], [-0.4, 0.16], [-0.3, 0.38], [-0.22, west * 0.82], [-0.16, west], [-0.1, west * 0.94], [-0.02, saddle], [0.06, saddle * 1.02], [0.12, 0.93], [0.17, 1], [0.23, 0.9], [0.32, 0.55], [0.42, 0.24], [0.5, 0]];
  const line = P2.pathLine(key.map(([u, v]) => [u * w, v * h]), { step: w / 90 }).pts.map(([x, y]) => [x, Math.max(0, y)]);
  return P2.roughen([[-w / 2, 0], ...line.slice(1, -1), [w / 2, 0]], r, { amp: h * 0.006, step: w / 120 });
}
const mound = (r, w, h, lobes = 7, depth = 0.18) => P2.roughen(P2.shape.mound(r, { w, h, lobes, depth }), r);
const crown = (r, w, h, trunk = 0.3) => P2.roughen(P2.shape.radial(r, { cx: 0, cy: h * (trunk + (1 - trunk) / 2), rx: w / 2, ry: h * (1 - trunk) / 2, lobes: 6 + Math.floor(r() * 3), depth: 0.15, stalk: { w: w * 0.16, base: 0 } }), r);
function cedarShape(r, w, h) {
  return P2.fromDrawing((g) => {
    D.rect(g, -w * 0.07, 0, w * 0.14, h * 0.2, w * 0.03);
    const n = 4;
    for (let i = 0; i < n; i++) { const y = h * (0.14 + i * 0.2), tw = w * (1 - i * 0.2) / 2; D.poly(g, [[-tw, y], [tw, y], [tw * 0.35, y + h * 0.3], [-tw * 0.35, y + h * 0.3]]); }
    D.ell(g, 0, h * 0.92, w * 0.12, h * 0.08);
  }, { w: w * 1.05, h: h * 1.02, name: 'cedar' }).map(([x, y]) => [x, y < 0.02 ? 0 : y]);
}

/* ---------------------------------------------------------------------------------------------------- painters */
function paintSail({ base, crest, low, marks = 'dab', markColor = null }) {
  return (P) => {
    const { box, pts } = P;
    P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.12), 0.5); P.felt(0.9);
    const top = pts.filter(([, y]) => y > 0.01), d = box.h * 0.13;
    P.layer((g) => { g.beginPath(); top.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = top.length - 1; i >= 0; i--) g.lineTo(top[i][0], top[i][1] - d); g.closePath(); g.fill(); }, crest, { lip: 0.9, shadow: 0.8 });
    if (low) P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1); for (let x = box.x0; x <= box.x1; x += box.w / 40) g.lineTo(x, box.y0 + box.h * (0.26 + 0.05 * Math.sin(x * 0.9) + 0.03 * Math.sin(x * 2.3))); g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, low, { lip: 0.8 });
    P.marks(marks, { color: markColor || P2.shade(base, -0.35), alpha: 0.45, size: 0.045, density: 0.5, region: { ...box, y1: box.y0 + box.h * 0.55, h: box.h * 0.55 } });
    P.innerShade('#2a1a3a', { alpha: 0.25, blurPx: 14 });
  };
}

/** a broadleaf crown: fat limbs fanning from a short trunk, then big two-tone leaves and an accent of fruit/flowers */
function paintCrown({ leaf, accents, bark = C.bark, fruit = null, leaves = 18 }) {
  return (P) => {
    const { box, r } = P, cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.3, rx = box.w / 2, ry = (box.y1 - cy0) / 2, cy = cy0 + ry, T = box.w * 0.14;
    P.gradient(P2.shade(leaf, 0.12), P2.shade(leaf, -0.12), 0.6); P.felt(0.9);
    const tips = [], sx = cx, sy = cy0 + ry * 0.3;
    P.layer((g) => {
      P2.fillLimb(g, cx, box.y0 - 0.05, cx, (box.y0 + sy) / 2, sx, sy, T, T * 0.5);
      for (let i = 0; i < 5; i++) {
        const a = (i / 4 - 0.5) * 2.1 + (r() - 0.5) * 0.25, ex = sx + Math.sin(a) * rx * 0.76, ey = sy + Math.cos(a) * (cy + ry * 0.62 - sy) * 0.8;
        P2.fillLimb(g, sx, sy, sx + (ex - sx) * 0.3, sy + (ey - sy) * 0.7, ex, ey, T * 0.36, T * 0.1); tips.push([ex, ey, Math.atan2(ey - sy, ex - sx)]);
      }
    }, bark, { lip: 0.8 });
    const Lb = box.w * 0.15, placed = tips.map(([x, y, a]) => ({ x, y, a, L: Lb }));
    for (let guard = 0; placed.length < leaves && guard < 700; guard++) {
      const ang = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.84, x = cx + Math.cos(ang) * rx * rr, y = cy + Math.sin(ang) * ry * rr;
      if (Math.abs(x - cx) < T * 0.7 && y < sy + ry * 0.1) continue;
      if (placed.some((q) => Math.hypot(q.x - x, q.y - y) < Lb * 0.85)) continue;
      placed.push({ x, y, a: Math.atan2(y - sy, x - sx) + (r() - 0.5) * 1.2, L: Lb * (0.85 + r() * 0.3) });
    }
    const tones = [accents[0], accents[1], P2.shade(leaf, -0.25)];
    P.layer((g) => { placed.forEach((q, i) => { g.fillStyle = tones[i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2]; P2.fillLeaf(g, q.x - Math.cos(q.a) * q.L * 0.45, q.y - Math.sin(q.a) * q.L * 0.45, q.L, q.a); }); }, accents[0], { lip: 0.7, depth: 0.8 });
    if (fruit) P.layer((g) => { for (let k = 0; k < 9; k++) { const q = placed[(k * 5 + 2) % placed.length]; D.ell(g, q.x + (r() - 0.5) * Lb * 0.4, q.y + (r() - 0.5) * Lb * 0.4, Lb * 0.2, Lb * 0.2); } }, fruit, { lip: 0.9, depth: 0.7 });
    P.innerShade('#3a2010', { alpha: 0.32, blurPx: 9 });
  };
}

function paintCedar(col) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.14), 0.6); P.felt(0.8);
    for (let i = 0; i < 4; i++) {
      const y = box.y0 + box.h * (0.14 + i * 0.2), tw = box.w * (1 - i * 0.2) / 2 * 0.92;
      P.layer([[-tw, y + 0.02], [tw, y + 0.02], [tw * 0.36, y + box.h * 0.28], [-tw * 0.36, y + box.h * 0.28]], P2.shade(col, 0.08 + i * 0.04), { lip: 0.9, shadow: 0.9, rim: 0.6 });
    }
    P.marks('tick', { color: P2.shade(col, 0.45), alpha: 0.5, size: 0.06, density: 0.7, region: { ...box, y0: box.y0 + box.h * 0.16 } });
    P.layer([[-box.w * 0.07, box.y0 - 0.05], [box.w * 0.07, box.y0 - 0.05], [box.w * 0.06, box.y0 + box.h * 0.17], [-box.w * 0.06, box.y0 + box.h * 0.17]], C.bark, { lip: 0.6 });
    P.innerShade('#1a2a18', { alpha: 0.3, blurPx: 8 });
  };
}

function paintBush({ leaf, dots = [C.cream, C.gold], flowers = 0 }) {
  return (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(leaf, 0.1), P2.shade(leaf, -0.14), 0.5); P.felt(0.9);
    P.layer(P2.shape.mound(r, { w: box.w * 0.7, h: box.h * 0.62, lobes: 6, depth: 0.22 }).map(([x, y]) => [x + (box.x0 + box.x1) / 2 + box.w * 0.04, y + box.y0]), P2.shade(leaf, 0.14), { lip: 0.9, rim: 0.7 });
    P.layer((g) => { for (let k = 0; k < 7; k++) { const x = box.x0 + box.w * (0.2 + 0.6 * r()), y = box.y0 + box.h * (0.25 + 0.5 * r()); g.fillStyle = P2.shade(leaf, -0.22); P2.fillLeaf(g, x, y, box.h * 0.28, Math.PI / 2 + (r() - 0.5) * 1.4, 0.32); } }, P2.shade(leaf, -0.2), { lip: 0.6 });
    if (flowers) P.layer((g) => { for (let k = 0; k < flowers; k++) { const x = box.x0 + box.w * (0.15 + 0.7 * r()), y = box.y0 + box.h * (0.3 + 0.55 * r()), rad = box.h * 0.07; g.fillStyle = dots[k % dots.length]; for (let q = 0; q < 5; q++) D.ell(g, x + Math.cos(q * 1.257) * rad, y + Math.sin(q * 1.257) * rad, rad * 0.75, rad * 0.75); } }, dots[0], { lip: 0.8, depth: 0.6 });
    P.innerShade('#3a2010', { alpha: 0.3, blurPx: 7 });
  };
}

function paintRock(col = C.stone) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.16), 0.5); P.felt(0.9);
    P.layer([[box.x0 + box.w * 0.55, box.y0 - 0.05], [box.x1 + 0.1, box.y0 - 0.05], [box.x1, box.y0 + box.h * 0.6], [box.x0 + box.w * 0.62, box.y1 + 0.1]], P2.shade(col, -0.22), { lip: 0.4 });
    P.layer((g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2 - box.w * 0.08, box.y1 - box.h * 0.12, box.w * 0.32, box.h * 0.18, 0, 0, 7); g.fill(); }, '#86a06a', { lip: 0.8 });
    P.marks('dot', { color: P2.shade(col, -0.4), alpha: 0.4, size: 0.05, density: 0.4 });
  };
}

/* ---------------------------------------------------------------------------------------------------- the build */
/**
 * buildWorld(stage, L, opts) -> { tasks, gama }. tasks: small build steps the caller runs in time slices (each prints
 * one to three cards, ~10-30 ms), so the page never freezes. opts: { mood: 'day' | 'dusk', locked: Record<id, bool>,
 * tsunagi: HTMLImageElement | null }.
 */
export function buildWorld(S, L, { mood = 'day', locked = {}, tsunagi = null } = {}) {
  const tasks = [];
  const add = (f) => tasks.push(f);
  const M = PALETTE[mood] || PALETTE.day;
  const river = riverLine(L), paths = pathLines(L);
  let r = P2.rng(71);
  const between = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];
  const place = ([pts, paint], x, z, o = {}) => S.piece(pts, paint, { x, z, ...o });
  const lanterns = [];   // world points of lit panes (they glow at dusk)

  /* rice paddies: a few FIELDS inside the visible page, each a small grid of skewed panels between grass levees */
  const paddies = [];
  {
    const pr = P2.rng(17), fields = [];
    for (let k = 0; k < 500 && fields.length < (L.name === 'wide' ? 6 : 4); k++) {
      const cz = L.peaks.z + 7 + pr() * (S.zBot - L.peaks.z - 8), half = S.halfAt(cz), cx = (pr() * 2 - 1) * (half + 1);
      if (!freeSpot(L, cx, cz, 1.4) || fields.some(([a, b]) => Math.hypot(a - cx, b - cz) < 12)) continue;
      fields.push([cx, cz]);
    }
    for (const [fx, fz] of fields) {
      const cols = 2 + Math.floor(pr() * 2), rows = 1 + Math.floor(pr() * 3), pw = 2.4 + pr() * 1.2, pd = 1.7 + pr() * 0.7, lean = (pr() - 0.5) * 0.5;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const w = pw * (0.85 + pr() * 0.3), cx = fx + (i - (cols - 1) / 2) * (pw + 0.35) + j * lean, cz = fz + (j - (rows - 1) / 2) * (pd + 0.35);
        if (freeSpot(L, cx, cz, 0.4)) paddies.push([cx, cz, w, pd * (0.9 + pr() * 0.2)]);
      }
    }
  }
  const inPaddy = (x, z, m = 0.6) => paddies.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + m && Math.abs(z - cz) < d / 2 + m);

  // ---- 1. the printed ground -----------------------------------------------------------------------------------------
  add(() => S.printGround(({ x, W, H, GQ, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, line, drifts }) => {
    washes(M.washes);
    // the far ranges behind Mount Tsukuba: printed (never a sky) as crisp cut-paper layers, each with a thin dark cut
    // line and a pale lip on its lit edge — no gradient, no haze (Nov 2026 polish: "remove mist and fog")
    const farZ = L.peaks.z + 1, fy = Z(farZ), dusk = M === PALETTE.dusk;
    x.fillStyle = dusk ? '#6c6a96' : '#a99fd2'; x.fillRect(0, 0, W, fy + GQ);
    for (const [dz, col, amp] of [[-9, '#8f83c8', 1.6], [-5, '#7f74bd', 1.2], [-2, '#6f9a62', 0.9]]) {
      const c = dusk ? P2.shade(col, -0.25) : col, edge = (wx) => Z(farZ + dz - amp * (1 + Math.sin(wx * 0.23 + dz) * 0.6 + Math.sin(wx * 0.07 + dz * 2) * 0.8));
      x.fillStyle = c; x.beginPath(); x.moveTo(0, Z(farZ + dz + 3));
      for (let wx = GX0; wx <= GX1; wx += 0.8) x.lineTo(X(wx), edge(wx));
      x.lineTo(W, Z(farZ + dz + 3)); x.closePath(); x.fill();
      x.lineWidth = Math.max(1, GQ * 0.06); x.strokeStyle = P2.rgba(P2.shade(c, -0.45), 0.9);           // the cut line
      x.beginPath(); for (let wx = GX0; wx <= GX1; wx += 0.8) (wx === GX0 ? x.moveTo : x.lineTo).call(x, X(wx), edge(wx)); x.stroke();
      x.lineWidth = Math.max(1, GQ * 0.05); x.strokeStyle = P2.rgba(P2.shade(c, 0.35), 0.7);            // the lit lip
      x.beginPath(); for (let wx = GX0; wx <= GX1; wx += 0.8) (wx === GX0 ? x.moveTo : x.lineTo).call(x, X(wx), edge(wx) + GQ * 0.08); x.stroke();
    }
    // flooded rice paddies (laid out below, shared with the fill so nothing stands in the water)
    for (const [cx, cz, w, d] of paddies) {
      const sk = 0.22;
      const poly = [[cx - w / 2 + sk, cz - d / 2], [cx + w / 2 + sk, cz - d / 2], [cx + w / 2 - sk, cz + d / 2], [cx - w / 2 - sk, cz + d / 2]];
      const torn = P2.roughen(poly.map(([a, b]) => [X(a), Z(b)]), rnd, { amp: GQ * 0.08, step: GQ * 0.35, keepBase: false });
      x.fillStyle = P2.rgba(C.paddyRim, 0.85); x.beginPath(); torn.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill();
      x.save(); x.beginPath(); torn.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip();
      x.fillStyle = C.paddy; x.fillRect(X(cx - w / 2 - 1) + GQ * 0.16, Z(cz - d / 2) + GQ * 0.16, (w + 2) * GQ - GQ * 0.32, d * GQ - GQ * 0.32);
      x.strokeStyle = P2.rgba(C.cream, 0.55); x.lineWidth = GQ * 0.05; for (let k = 0; k < 2; k++) { const yy = Z(cz - d / 4 + k * d / 2.4); x.beginPath(); x.moveTo(X(cx - w * 0.3), yy); x.lineTo(X(cx + w * 0.1), yy - GQ * 0.05); x.stroke(); }
      x.fillStyle = P2.rgba(C.seedling, 0.85);
      for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) { const px = X(cx - w * 0.38 + col * w * 0.12 + (rnd() - 0.5) * 0.06), py = Z(cz - d * 0.32 + row * d * 0.2); x.fillRect(px, py - GQ * 0.12, GQ * 0.07, GQ * 0.14); }
      x.restore();
    }
    // the river: a torn cream rim, the water, a deeper middle; the pond where the river widens at Gama-chan's place
    const pond = L.at.rivers;
    line(river.pts, 5.4, P2.rgba(C.rim, 0.95));
    const ell = (rx, rz, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(X(pond[0]), Z(pond[1]), rx * GQ, rz * GQ, 0, 0, 7); x.fill(); };
    ell(5.6, 3.6, P2.rgba(C.rim, 0.95));
    line(river.pts, 4.2, C.river); ell(4.9, 3.0, C.river);
    line(river.pts, 1.9, P2.rgba(C.riverDeep, 0.6)); ell(2.6, 1.5, P2.rgba(C.riverDeep, 0.45));
    for (let k = 0; k < 520; k++) { const i = Math.floor(rnd() * river.pts.length), [wx, wz] = river.pts[i], l = (0.3 + rnd() * 0.5) * GQ, ox = (rnd() - 0.5) * 3.2; x.strokeStyle = k % 4 ? P2.rgba(C.ripple, 0.75) : P2.rgba(C.riverDeep, 0.55); x.lineWidth = 0.1 * GQ; x.beginPath(); x.moveTo(X(wx + ox) - l / 2, Z(wz)); x.quadraticCurveTo(X(wx + ox), Z(wz) - 0.1 * GQ, X(wx + ox) + l / 2, Z(wz)); x.stroke(); }
    for (let k = 0; k < 9; k++) {  // lily pads in the pond
      const a = rnd() * 6.28, rr = 1.2 + rnd() * 2.8, px = X(pond[0] + Math.cos(a) * rr), py = Z(pond[1] + Math.sin(a) * rr * 0.6), s = (0.32 + rnd() * 0.18) * GQ;
      x.fillStyle = '#5f9a55'; x.beginPath(); x.ellipse(px, py, s, s * 0.62, 0, 0.35, 6.0); x.lineTo(px, py); x.closePath(); x.fill();
      x.strokeStyle = P2.rgba('#cfe6a8', 0.6); x.lineWidth = GQ * 0.04; x.beginPath(); x.moveTo(px, py); x.lineTo(px - s * 0.7, py - s * 0.1); x.stroke();
      if (k % 3 === 0) { x.fillStyle = '#f3b7c9'; for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(px + Math.cos(q * 1.26) * s * 0.18, py + Math.sin(q * 1.26) * s * 0.12, s * 0.14, 0, 7); x.fill(); } }
    }
    // footpaths: a darker fringe, the beaten earth, a paler middle, fine grit
    for (const p of paths) { line(p.pts, 2.3, P2.rgba(M === PALETTE.dusk ? '#8d8ea4' : C.pathEdge, 0.5)); line(p.pts, 1.85, P2.rgba(C.path, 0.92)); line(p.pts, 1.1, P2.rgba('#f7ecd2', 0.7)); }
    for (const p of paths) for (let k = 0; k < p.pts.length * 3; k++) { const [wx, wz] = p.pts[Math.floor(rnd() * p.pts.length)]; x.fillStyle = P2.rgba(rnd() < 0.5 ? '#b9a07a' : '#fff7e6', 0.6); x.fillRect(X(wx + (rnd() - 0.5) * 1.5), Z(wz + (rnd() - 0.5) * 1.5), GQ * 0.07, GQ * 0.07); }
    // the yards in front of each place: a paler beaten patch
    for (const id of DEST_IDS) { if (id === 'rivers') continue; const [nx, nz] = nodeAt(L, id); const gr = x.createRadialGradient(X(nx), Z(nz - 1), 0, X(nx), Z(nz - 1), GQ * 4.2); gr.addColorStop(0, P2.rgba('#f2e6c8', 0.85)); gr.addColorStop(0.7, P2.rgba('#efe0bd', 0.5)); gr.addColorStop(1, P2.rgba('#efe0bd', 0)); x.fillStyle = gr; x.beginPath(); x.ellipse(X(nx), Z(nz - 1), GQ * 4.6, GQ * 2.6, 0, 0, 7); x.fill(); }
    // grass and flowers in drifts (off the water)
    drifts((px, py) => {
      const wx = px / GQ + GX0, wz = py / GQ + GZ0;
      if (river.dist(wx, wz) < 2.8 || wz < L.peaks.z + 2) return;   /* no grass on the water or on the far ranges */
      if (rnd() < 0.72) { x.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6c7c4a' : '#8d9a58', 0.75); x.lineWidth = 0.07 * GQ; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 0.15 * GQ, py - (0.25 + rnd() * 0.25) * GQ); x.stroke(); }
      else { x.fillStyle = rnd() < 0.6 ? '#f2cf45' : '#f3e6c8'; for (let q = 0; q < 4; q++) { const t = q / 4 * 6.283; x.beginPath(); x.arc(px + Math.cos(t) * 0.09 * GQ, py + Math.sin(t) * 0.09 * GQ, 0.07 * GQ, 0, 7); x.fill(); } }
    }, { n: 5000 });
  }, { seed: 31 }));

  // ---- 2. Mount Tsukuba: ONE recognizable twin-peak silhouette (Nantai west + Nyotai east) along the far edge -------
  const pk = L.peaks;
  add(() => {
    r = P2.rng(11);
    /* sized from the camera so both summits sit just inside the top edge; a broad base (Tsukuba is gentle, not spiky) */
    const hB = heightToTop(L, pk.z - 1.2, 0.03);
    const wB = Math.min(hB * 3.9, L.across * 1.05);
    place([twinPeaks(r, wB, hB), paintSail({ base: C.violet, crest: C.violetL, low: '#6f8f63', marks: 'hatch' })], pk.x, pk.z - 1.2, { layer: 'mountains', orderBias: 0 });
  });
  add(() => {
    r = P2.rng(12);
    const hillW = L.across * 1.15;
    place([P2.shape.hill(r, { w: hillW, h: 3.6 * pk.s, bumps: 5 }), paintSail({ base: C.forest, crest: C.forestL, marks: 'leaf', markColor: '#3f6b4c' })], pk.x - 2, pk.z + 2.4, { layer: 'mountains', orderBias: 0.1 });
    place([P2.shape.hill(r, { w: hillW * 0.9, h: 2.4 * pk.s, bumps: 4 }), paintSail({ base: C.forestL, crest: '#9cbb7c', marks: 'dab', markColor: '#5f8a5a' })], pk.x + 4, pk.z + 3.8, { layer: 'mountains', orderBias: 0.18 });
  });
  // cedars at the mountain's foot, in two loose groves (kept clear of Home and the river)
  add(() => {
    r = P2.rng(13); const z0 = pk.z + 4.6, half = S.halfAt(z0);
    for (let x0 = -half + 1; x0 < half; x0 += between(2.4, 3.4) * (pk.s < 1 ? 0.75 : 1)) {
      if (Math.abs(x0 - riverX0(L, z0)) < 4 || Math.abs(x0 - L.at.home[0]) < 6.5) continue;
      const h = between(4.2, 5.4) * (pk.s < 1 ? 0.75 : 1);
      place([cedarShape(r, h * 0.42, h), paintCedar(pick([C.cedar, '#5a7238', '#465f34']))], x0, z0 + r() * 0.8, { sway: 0.3, layer: 'mountains', orderBias: 0.24 });
    }
  });

  // ---- 3. the six places ---------------------------------------------------------------------------------------------
  const G = (id) => ({ group: id });
  /** a place's main building stands exactly where LANDMARKS says (the signboards hang from the same point) */
  const LM = (id) => landmarkAt(L, id).slice(0, 2);
  const at = L.at;
  let tsunagiPiece = null;
  // 🏠 Home: Tsunagi's thatched farmhouse, a little red torii, a persimmon tree, a scarecrow in the paddy, Tsunagi
  add(() => {
    r = P2.rng(21); const [hx, hz] = at.home;
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.plaster); D.rect(g, -2.2, 0, 4.4, 1.9, 0.05);
      g.fillStyle = ink(C.timber); D.rect(g, -2.3, 0, 0.22, 2.0); D.rect(g, 2.08, 0, 0.22, 2.0); D.rect(g, -0.1, 0, 0.2, 1.9); D.rect(g, -2.3, 1.75, 4.6, 0.2);
      g.fillStyle = ink('#3b2a20'); D.rect(g, -2.4, 0, 4.8, 0.32);
      g.fillStyle = ink(C.lit, 'print'); D.rect(g, -1.75, 0.55, 1.2, 0.85, 0.05); D.rect(g, 0.5, 0.55, 1.2, 0.85, 0.05);
      g.fillStyle = ink(C.timber, 'print'); for (const wx of [-1.75, 0.5]) { for (let k = 1; k < 4; k++) D.rect(g, wx + k * 0.3 - 0.02, 0.55, 0.05, 0.85); D.rect(g, wx, 0.95, 1.2, 0.05); }
      g.fillStyle = ink(C.thatch); D.poly(g, [[-2.9, 1.8], [2.9, 1.8], [1.6, 3.6], [-1.6, 3.6]]);
      g.fillStyle = ink(C.thatchD); D.poly(g, [[-1.75, 3.5], [1.75, 3.5], [1.4, 4.05], [-1.4, 4.05]]);
      g.fillStyle = ink('#3b2a20'); D.rect(g, -1.5, 3.95, 3.0, 0.28, 0.1);
      g.fillStyle = ink(C.thatchD, 'print'); for (let k = 0; k < 9; k++) D.rect(g, -2.5 + k * 0.6, 1.95, 0.06, 1.4);
    }, { w: 6, h: 4.4, name: 'farmhouse' }), ...LM('home'), { ...G('home'), yaw: -0.12, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.vermilion); D.rect(g, -1.05, 0, 0.26, 2.6, 0.06); D.rect(g, 0.79, 0, 0.26, 2.6, 0.06); D.rect(g, -1.2, 2.0, 2.4, 0.2, 0.04);
      g.fillStyle = ink('#2e2422'); D.poly(g, [[-1.55, 2.55], [1.55, 2.55], [1.7, 2.85], [0, 2.75], [-1.7, 2.85]]);
      g.fillStyle = ink(C.vermilion); D.rect(g, -1.4, 2.38, 2.8, 0.22, 0.04);
      g.fillStyle = ink('#2e2422'); D.rect(g, -1.1, 0, 0.36, 0.24, 0.04); D.rect(g, 0.74, 0, 0.36, 0.24, 0.04);
    }, { w: 3.6, h: 3.0, name: 'torii' }), hx + 3.4, hz - 0.4, { ...G('home'), yaw: 0.3, layer: 'buildings' });
    place([crown(r, 4.6, 6), paintCrown({ leaf: C.leaf, accents: ['#5e8a52', '#9cbb6c'], fruit: C.persimmon })], hx - 5.6, hz - 0.2, { ...G('home'), sway: 0.6, slotted: true, layer: 'trees' });
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.bark); D.rect(g, -0.1, 0, 0.2, 2.2); D.rect(g, -0.95, 1.3, 1.9, 0.18);
      g.fillStyle = ink('#3d6aa8'); D.poly(g, [[-0.55, 0.6], [0.55, 0.6], [0.42, 1.5], [-0.42, 1.5]]);
      g.fillStyle = ink('#f1dcb8'); D.ell(g, 0, 1.85, 0.32, 0.3);
      g.fillStyle = ink(C.thatch); D.poly(g, [[-0.85, 2.0], [0.85, 2.0], [0, 2.5]]);
      g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.11, 1.86, 0.04, 0.05); D.ell(g, 0.11, 1.86, 0.04, 0.05); D.rect(g, -0.1, 1.72, 0.2, 0.03);
      g.fillStyle = ink(C.vermilion, 'print'); D.rect(g, -0.55, 0.95, 1.1, 0.12);
    }, { w: 2.0, h: 2.6, name: 'scarecrow' }), hx + 6.2, hz + 1.2, { ...G('home'), yaw: -0.3, sway: 0.2, layer: 'buildings' });
    if (tsunagi) {
      /* Tsunagi waving hello (his "001-wave" cut-out: one hand up, a big smile; badge and colours unchanged). The
         picture has a little transparent margin under his feet (foot at 390 of 411 px): draw it lower so he stands.
         25 Nov 2026: marked `live: true` so Tsunagi can bounce happily beside the farmhouse during the pop-up intro. */
      const w = 2.5, h = w * (tsunagi.naturalHeight / tsunagi.naturalWidth || 1.04), drop = h * (1 - TSUNAGI_FOOT);
      const drawImg = (g) => { g.save(); g.scale(1, -1); g.drawImage(tsunagi, -w / 2, -h + drop, w, h); g.restore(); };
      const pts = P2.fromDrawing(drawImg, { w: w + 0.1, h: h + 0.1, res: 70, name: 'tsunagi' }).map(([a, b]) => [a, b < 0.04 ? 0 : b]);
      tsunagiPiece = place([pts, (P) => { P.fill('#2f55c8'); P.draw(drawImg); P.innerShade('#1a1a40', { alpha: 0.18, blurPx: 6 }); }], hx + 1.0, hz + 0.6, { ...G('home'), yaw: 0.1, sharp: true, seed: 5, live: true, layer: 'heroes' });
    }
  });

  // 📚 Library: a white-walled kura storehouse full of books, a book cart, a stack of books, a ginkgo tree
  add(() => {
    r = P2.rng(31); const [lx, lz] = at.library;
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.plaster); D.rect(g, -1.8, 0, 3.6, 3.3, 0.05);
      g.fillStyle = ink('#3f4a5e'); D.rect(g, -1.9, 0, 3.8, 1.15, 0.04);
      g.fillStyle = ink('#f0ead8', 'print'); for (let k = 0; k < 6; k++) { D.rect(g, -1.85 + k * 0.66, 0.06, 0.05, 1.05); } for (let k = 0; k < 3; k++) D.rect(g, -1.9, 0.18 + k * 0.36, 3.8, 0.05);
      g.fillStyle = ink(C.timber); D.rect(g, -0.62, 0.0, 1.24, 1.75, 0.06);
      const sp = ['#c9452e', '#f2b544', '#3fa6a0', '#5a73e0', '#e8732c', '#7e6bbb']; for (let k = 0; k < 6; k++) { g.fillStyle = ink(sp[k], 'print'); D.rect(g, -0.54 + k * 0.18, 0.1, 0.15, 1.45 - (k % 3) * 0.12, 0.03); }
      g.fillStyle = ink(C.lit, 'print'); D.ell(g, 0, 2.45, 0.38, 0.38); g.fillStyle = ink(C.timber, 'print'); D.rect(g, -0.38, 2.43, 0.76, 0.05); D.rect(g, -0.025, 2.07, 0.05, 0.76);
      g.fillStyle = ink(C.tile); D.poly(g, [[-2.45, 3.2], [2.45, 3.2], [1.6, 4.1], [-1.6, 4.1]]);
      g.fillStyle = ink('#3a4462'); D.rect(g, -1.85, 4.0, 3.7, 0.24, 0.08); D.ell(g, -1.9, 4.18, 0.2, 0.16); D.ell(g, 1.9, 4.18, 0.2, 0.16);
      g.fillStyle = ink('#6b7898', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -2.2 + k * 0.08, 3.3 + k * 0.2, 4.4 - k * 0.16, 0.05);
    }, { w: 5.2, h: 4.5, name: 'kura library' }), ...LM('library'), { ...G('library'), yaw: 0.08, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // an open book cart: shelves with books, two fat wheels
      g.fillStyle = ink('#9c6a3c'); D.rect(g, -1.1, 0.3, 2.2, 1.5, 0.06);
      g.fillStyle = ink('#6b4526', 'print'); D.rect(g, -1.0, 0.95, 2.0, 0.08);
      const sp = ['#5a73e0', '#c9452e', '#f2b544', '#3fa6a0', '#e8732c', '#7e6bbb', '#c9452e']; for (let k = 0; k < 7; k++) { g.fillStyle = ink(sp[k], 'print'); D.rect(g, -0.95 + k * 0.27, 1.05, 0.22, 0.6 - (k % 2) * 0.12, 0.03); D.rect(g, -0.95 + k * 0.27, 0.38, 0.22, 0.5 - (k % 3) * 0.08, 0.03); }
      g.fillStyle = ink('#3b2a20'); D.ell(g, -0.75, 0.3, 0.3, 0.3); D.ell(g, 0.75, 0.3, 0.3, 0.3);
    }, { w: 2.5, h: 1.9, name: 'book cart' }), lx + 3.4, lz + 0.2, { ...G('library'), yaw: -0.4, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // a stack of big books
      const cs = ['#c9452e', '#3fa6a0', '#f2b544', '#5a73e0']; for (let k = 0; k < 4; k++) { g.fillStyle = ink(cs[k]); D.rect(g, -0.7 + (k % 2) * 0.12, k * 0.32, 1.4, 0.32, 0.05); g.fillStyle = ink('#f6ecd4', 'print'); D.rect(g, -0.6 + (k % 2) * 0.12, k * 0.32 + 0.08, 1.2, 0.07); }
    }, { w: 1.7, h: 1.4, name: 'books' }), lx - 3.4, lz + 0.6, { ...G('library'), yaw: 0.4, layer: 'props' });
    place([crown(r, 4.4, 6.4), paintCrown({ leaf: C.ginkgo, accents: ['#f4cd52', '#d99a2a'], bark: '#7a5534' })], lx - 5.8, lz - 0.6, { ...G('library'), sway: 0.6, slotted: true, layer: 'trees' });
  });

  // 🏮 Festival Arcade: a yatai stall with a striped awning, a lantern line, a ghost lantern (the Schwa Heist), a goldfish tub
  add(() => {
    r = P2.rng(41); const [ax, az] = at.arcade;
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.timber); D.rect(g, -1.9, 0, 0.22, 3.2); D.rect(g, 1.68, 0, 0.22, 3.2);
      g.fillStyle = ink('#b5532f'); D.rect(g, -1.8, 0.0, 3.6, 1.25, 0.05);
      g.fillStyle = ink(C.cream, 'print'); for (let k = 0; k < 6; k++) D.rect(g, -1.7 + k * 0.6, 0.15, 0.3, 0.95, 0.03);
      g.fillStyle = ink('#f0dcae'); D.rect(g, -1.95, 1.2, 3.9, 0.22, 0.04);
      g.fillStyle = ink(C.cream); D.poly(g, [[-2.3, 2.75], [2.3, 2.75], [2.0, 3.55], [-2.0, 3.55]]);
      g.fillStyle = ink(C.vermilion, 'print'); for (let k = 0; k < 8; k++) D.poly(g, [[-2.3 + k * 0.575, 2.75], [-2.3 + k * 0.575 + 0.29, 2.75], [-2.02 + k * 0.5 + 0.25, 3.55], [-2.02 + k * 0.5, 3.55]]);
      g.fillStyle = ink(C.vermilion); for (let k = 0; k < 6; k++) D.ell(g, -2.2 + k * 0.88, 2.72, 0.24, 0.16);
      g.fillStyle = ink(C.lantern); D.ell(g, -1.1, 2.25, 0.28, 0.36); D.ell(g, 1.1, 2.25, 0.28, 0.36);
      g.fillStyle = ink('#2e2422', 'print'); D.rect(g, -1.28, 2.55, 0.36, 0.06); D.rect(g, -1.28, 1.93, 0.36, 0.06); D.rect(g, 0.92, 2.55, 0.36, 0.06); D.rect(g, 0.92, 1.93, 0.36, 0.06);
    }, { w: 4.8, h: 3.7, name: 'yatai stall' }), ...LM('arcade'), { ...G('arcade'), yaw: -0.1, layer: 'buildings' });
    lanterns.push([ax - 1.7, 2.25, az - 1.5], [ax + 0.5, 2.25, az - 1.5]);
    place(P2.drawnPiece((g, ink) => {   // chōchin-obake: the paper-lantern ghost (Schwa Heist's sneaky vowel)
      g.fillStyle = ink('#f3ead6'); D.ell(g, 0, 1.25, 0.62, 0.78);
      g.fillStyle = ink('#2e2422'); D.rect(g, -0.32, 1.92, 0.64, 0.16, 0.05); D.rect(g, -0.32, 0.42, 0.64, 0.16, 0.05); D.rect(g, -0.06, 0, 0.12, 0.5);
      g.fillStyle = ink('#c9b99a', 'print'); for (let k = 0; k < 5; k++) D.rect(g, -0.6, 0.75 + k * 0.22, 1.2, 0.04);
      g.fillStyle = ink('#2e2422', 'print'); D.ell(g, 0.12, 1.45, 0.17, 0.2); g.fillStyle = ink('#fff', 'print'); D.ell(g, 0.16, 1.5, 0.06, 0.07);
      g.fillStyle = ink('#c9452e'); D.ell(g, -0.05, 0.85, 0.24, 0.28);
    }, { w: 1.5, h: 2.2, name: 'ghost lantern' }), ax + 3.2, az + 0.2, { ...G('arcade'), yaw: -0.3, sway: 0.4, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // a goldfish tub
      g.fillStyle = ink('#5a8fb8'); D.rect(g, -1.1, 0, 2.2, 0.8, 0.3);
      g.fillStyle = ink('#9cc6dc'); D.ell(g, 0, 0.8, 1.1, 0.25);
      g.fillStyle = ink('#e8732c', 'print'); D.ell(g, -0.4, 0.82, 0.16, 0.07); D.ell(g, 0.3, 0.78, 0.16, 0.07); D.ell(g, 0.05, 0.9, 0.12, 0.05);
      g.fillStyle = ink('#f6ecd4', 'print'); D.rect(g, -1.1, 0.35, 2.2, 0.08);
    }, { w: 2.4, h: 1.15, name: 'goldfish tub' }), ax - 3.4, az + 0.8, { ...G('arcade'), yaw: 0.35, layer: 'props' });
    place(P2.drawnPiece((g, ink) => {   // a line of lanterns between two poles
      g.fillStyle = ink(C.timber); D.rect(g, -2.1, 0, 0.18, 3.0); D.rect(g, 1.92, 0, 0.18, 3.0); D.rect(g, -2.1, 2.72, 4.2, 0.1);
      for (let k = 0; k < 4; k++) { g.fillStyle = ink(k % 2 ? C.lantern : '#f3ead6'); D.ell(g, -1.35 + k * 0.9, 2.3, 0.26, 0.34); g.fillStyle = ink('#2e2422', 'print'); D.rect(g, -1.52 + k * 0.9, 2.58, 0.34, 0.05); }
    }, { w: 4.4, h: 3.1, name: 'lantern line' }), ax + 2.4, az - 3.4, { ...G('arcade'), yaw: 0.2, layer: 'buildings' });
    for (let k = 0; k < 4; k++) lanterns.push([ax + 2.4 - 1.35 + k * 0.9, 2.3, az - 3.4]);
  });

  // 🐸 Learning Rivers: Gama-chan's pond: a willow, iris and reed clumps, stepping stones across
  add(() => {
    r = P2.rng(51); const [rx, rz] = at.rivers;
    place([P2.roughen(P2.shape.radial(r, { cx: 0, cy: 3.6, rx: 2.4, ry: 2.6, lobes: 9, depth: 0.2, stalk: { w: 0.55, base: 0 } }), r), (P) => {
      const { box, r: rr } = P; P.gradient('#a7c47a', '#6f9a55', 0.6); P.felt(0.9);
      P.layer((g) => { P2.fillLimb(g, 0, box.y0, 0.1, box.y0 + 2, 0, box.y0 + 3.4, 0.5, 0.2); }, C.bark, { lip: 0.7 });
      P.layer((g) => { for (let k = 0; k < 16; k++) { const x = box.x0 + box.w * (0.1 + 0.8 * rr()), y = box.y0 + box.h * (0.4 + 0.5 * rr()); g.fillStyle = k % 3 ? '#c7dd8e' : '#4f8040'; P2.fillLeaf(g, x, y, box.h * 0.32, -Math.PI / 2 + (rr() - 0.5) * 0.5, 0.16); } }, '#c7dd8e', { lip: 0.6 });
      P.innerShade('#2a3a18', { alpha: 0.3, blurPx: 8 });
    }], rx + 4.6, rz - 2.6, { ...G('rivers'), sway: 0.8, slotted: true, layer: 'trees' });
    const iris = () => P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#5e8a52'); for (const [x0, a] of [[-0.35, -0.3], [-0.1, 0.05], [0.15, 0.25], [0.4, 0.4]]) D.poly(g, [[x0 - 0.09, 0], [x0 + 0.09, 0], [x0 + Math.sin(a) * 1.4 + 0.04, 1.5], [x0 + Math.sin(a) * 1.4 - 0.04, 1.5]]);
      g.fillStyle = ink(C.iris); D.ell(g, -0.25, 1.35, 0.2, 0.15); D.ell(g, 0.35, 1.55, 0.2, 0.15);
      g.fillStyle = ink('#f2cf45', 'print'); D.ell(g, -0.25, 1.33, 0.05, 0.04); D.ell(g, 0.35, 1.53, 0.05, 0.04);
    }, { w: 1.4, h: 1.8, name: 'iris' });
    place(iris(), rx - 4.4, rz - 1.4, { ...G('rivers'), sway: 0.9, live: true, layer: 'water' });   /* live: they sway over the cached world */
    place(iris(), rx + 3.8, rz + 1.6, { ...G('rivers'), sway: 0.9, live: true, layer: 'water' });
    place([mound(r, 2.6, 1.0, 9, 0.3), paintBush({ leaf: '#7f9a4a', flowers: 0 })], rx - 5.2, rz + 0.8, { ...G('rivers'), sway: 0.5, layer: 'water' });
  });

  // 🔬 Discovery Hut: an observatory hut with a dome, a giant magnifying glass, a telescope, a fox, mushrooms
  add(() => {
    r = P2.rng(61); const [dx, dz] = at.discovery;
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#a06c42'); D.rect(g, -1.6, 0, 3.2, 2.3, 0.05);
      g.fillStyle = ink('#7d5232', 'print'); for (let k = 0; k < 5; k++) D.rect(g, -1.6, 0.4 + k * 0.42, 3.2, 0.05);
      g.fillStyle = ink(C.timber); D.rect(g, -0.45, 0, 0.9, 1.45, 0.1);
      g.fillStyle = ink(C.lit, 'print'); D.ell(g, 0.95, 1.4, 0.3, 0.3);
      g.fillStyle = ink('#6a58b4'); g.beginPath(); g.ellipse(0, 2.3, 1.55, 1.3, 0, 0, Math.PI); g.fill();
      g.fillStyle = ink('#2e2440', 'print'); D.poly(g, [[-0.16, 2.3], [0.16, 2.3], [0.12, 3.5], [-0.12, 3.5]]);
      g.fillStyle = ink('#9a88cf', 'print'); D.ell(g, -0.6, 2.95, 0.35, 0.18);
      g.fillStyle = ink('#c9b8ea'); D.rect(g, -1.75, 2.18, 3.5, 0.2, 0.06);
    }, { w: 3.7, h: 3.7, name: 'observatory hut' }), ...LM('discovery'), { ...G('discovery'), layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#7a5534'); D.rect(g, -0.15, 0, 0.3, 1.5, 0.08); D.rect(g, -0.6, 0, 1.2, 0.22, 0.08);
      g.fillStyle = ink('#4b3f7a'); D.ell(g, 0, 2.3, 0.95, 0.95);
      g.fillStyle = ink('#cdeefb'); D.ell(g, 0, 2.3, 0.72, 0.72);
      g.fillStyle = ink('#ffffff', 'print'); D.ell(g, -0.25, 2.6, 0.22, 0.12);
      g.fillStyle = ink('#6a58b4', 'print'); D.ell(g, 0.1, 2.2, 0.12, 0.12);
    }, { w: 2.0, h: 3.3, name: 'magnifier' }), dx + 3.2, dz - 0.2, { ...G('discovery'), yaw: -0.3, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#7a5534'); D.poly(g, [[-0.7, 0], [-0.5, 0], [0.05, 1.1], [-0.08, 1.15]]); D.poly(g, [[0.5, 0], [0.7, 0], [0.08, 1.15], [-0.05, 1.1]]);
      g.fillStyle = ink('#3e5f8a'); D.poly(g, [[-0.6, 1.05], [0.75, 1.65], [0.85, 1.42], [-0.5, 0.86]]);
      g.fillStyle = ink(C.gold); D.ell(g, 0.82, 1.54, 0.16, 0.18);
    }, { w: 1.9, h: 1.9, name: 'telescope' }), dx - 3.4, dz + 0.6, { ...G('discovery'), yaw: 0.3, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // a kitsune (fox)
      g.fillStyle = ink('#e08a3c'); D.ell(g, -0.55, 0.55, 0.42, 0.22, -0.6);
      g.fillStyle = ink('#f6ecd4'); D.ell(g, -0.85, 0.75, 0.16, 0.12);
      g.fillStyle = ink('#e08a3c'); D.ell(g, 0.05, 0.55, 0.5, 0.33); D.rect(g, -0.35, 0, 0.16, 0.45, 0.06); D.rect(g, 0.3, 0, 0.16, 0.45, 0.06);
      D.ell(g, 0.55, 0.95, 0.27, 0.24); D.poly(g, [[0.38, 1.1], [0.46, 1.42], [0.56, 1.12]]); D.poly(g, [[0.62, 1.12], [0.74, 1.4], [0.78, 1.06]]);
      g.fillStyle = ink('#f6ecd4'); D.ell(g, 0.72, 0.86, 0.14, 0.1);
      g.fillStyle = ink('#2e2422', 'print'); D.ell(g, 0.58, 1.0, 0.035, 0.045); D.ell(g, 0.84, 0.88, 0.035, 0.03);
    }, { w: 1.9, h: 1.5, name: 'fox' }), dx + 1.8, dz + 1.6, { ...G('discovery'), yaw: -0.4, layer: 'props' });
  });

  // 🧭 Explorer's Lookout: a wooden yagura lookout, a map board on posts, a pine, a signpost
  add(() => {
    r = P2.rng(71); const [mx, mz] = at.map;
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#8a5a33'); D.poly(g, [[-1.3, 0], [-1.0, 0], [-0.55, 4.0], [-0.75, 4.0]]); D.poly(g, [[1.0, 0], [1.3, 0], [0.75, 4.0], [0.55, 4.0]]);
      g.fillStyle = ink('#9c6a3c'); D.poly(g, [[-1.1, 2.6], [1.1, 2.6], [1.05, 2.78], [-1.05, 2.78]]);
      g.fillStyle = ink('#b07a46'); D.rect(g, -1.15, 3.85, 2.3, 0.85, 0.05);
      g.fillStyle = ink('#7d522c', 'print'); for (let k = 0; k < 6; k++) D.rect(g, -1.1 + k * 0.42, 3.9, 0.08, 0.75);
      g.fillStyle = ink('#2f7d7a'); D.poly(g, [[-1.45, 4.65], [1.45, 4.65], [0, 5.55]]);
      g.fillStyle = ink(C.timber); D.rect(g, -0.04, 5.3, 0.1, 0.8);
      g.fillStyle = ink(C.gold); D.poly(g, [[0.06, 6.05], [0.75, 5.88], [0.06, 5.7]]);
    }, { w: 3.2, h: 6.3, name: 'yagura lookout' }), ...LM('map'), { ...G('map'), layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // the explorer's map board
      g.fillStyle = ink(C.timber); D.rect(g, -1.25, 0, 0.18, 1.2); D.rect(g, 1.07, 0, 0.18, 1.2);
      g.fillStyle = ink('#f0e2c0'); D.rect(g, -1.4, 0.95, 2.8, 1.65, 0.06);
      g.fillStyle = ink(C.river, 'print'); D.poly(g, [[-0.2, 2.5], [0.05, 2.5], [0.3, 1.7], [-0.1, 1.05], [-0.35, 1.05], [0.05, 1.7]]);
      g.fillStyle = ink(C.violet, 'print'); D.poly(g, [[-1.2, 2.2], [-0.8, 2.5], [-0.55, 2.3], [-0.3, 2.55], [0, 2.2]]);
      g.fillStyle = ink(C.vermilion, 'print'); for (const [x, y] of [[-0.85, 1.8], [0.75, 1.9], [0.55, 1.25], [-0.75, 1.25]]) D.ell(g, x, y, 0.1, 0.1);
      g.fillStyle = ink('#9c6a3c'); D.rect(g, -1.45, 2.52, 2.9, 0.14, 0.04);
    }, { w: 3.0, h: 2.75, name: 'map board' }), mx + 2.6, mz + 0.2, { ...G('map'), yaw: -0.25, layer: 'buildings' });
    place([crown(r, 4.2, 5.4, 0.36), paintCrown({ leaf: '#4f7a4a', accents: ['#3f6b4c', '#6f9a5a'], bark: '#5a3a24', leaves: 14 })], mx - 5.2, mz + 0.2, { ...G('map'), sway: 0.4, slotted: true, layer: 'trees' });
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.timber); D.rect(g, -0.1, 0, 0.2, 1.9);
      g.fillStyle = ink('#c48a52'); D.poly(g, [[-0.9, 1.25], [0.75, 1.25], [1.0, 1.45], [0.75, 1.65], [-0.9, 1.65]]); D.poly(g, [[0.9, 0.7], [-0.75, 0.7], [-1.0, 0.9], [-0.75, 1.1], [0.9, 1.1]]);
      g.fillStyle = ink('#8a5a33', 'print'); D.rect(g, -0.7, 1.43, 1.2, 0.05); D.rect(g, -0.5, 0.88, 1.2, 0.05);
    }, { w: 2.1, h: 2.0, name: 'signpost' }), mx + 4.8, mz - 2.2, { ...G('map'), yaw: 0.3, layer: 'buildings' });
  });

  // ---- 4. stepping stones where the paths meet the river, and across Gama-chan's pond --------------------------------
  add(() => {
    r = P2.rng(81);
    const stonesOn = (pts, cx, cz, n, span) => {
      // the path's own points near the crossing, spaced along it
      const near = pts.filter(([x, z]) => Math.hypot(x - cx, z - cz) < span);
      for (let k = 0; k < n; k++) { const p = near[Math.round((k + 0.5) / n * (near.length - 1))]; if (!p) continue; place([mound(r, between(1.7, 2.1), between(0.5, 0.62), 4, 0.1), paintRock('#c3bba9')], p[0] + (r() - 0.5) * 0.2, p[1], { group: 'stones', layer: 'water' }); }
    };
    L.crossZ.forEach((z, i) => { const [cx, cz] = nodeAt(L, 'x' + i); for (const p of paths) if (p.a === 'x' + i || p.b === 'x' + i) stonesOn(p.pts, cx, cz, 2, 3.0); });
    const [px, pz] = L.at.rivers; for (const p of paths) if (p.a === 'rivers' || p.b === 'rivers') stonesOn(p.pts, px, pz, 3, 4.6);
  });

  // ---- 5. the fill: groups of different pieces where the page is free, woods where a slow noise is high -------------
  add(() => {
    r = P2.rng(231);
    const used = {}, CAP = { scarecrow: 1, heron: 2, jizo: 2 };
    const K = {
      tree: () => [crown(r, between(4, 4.8), between(5.4, 6.4)), paintCrown({ leaf: pick([C.leaf, '#88a85e', '#6f9a5a']), accents: [pick(['#5e8a52', '#9cbb6c']), pick(['#c7dd8e', '#4f7a4a'])] })],
      sakura: () => [crown(r, between(4.2, 5), between(5, 6)), paintCrown({ leaf: C.sakura, accents: ['#f7cdd9', '#e58fab'], bark: '#5a3a2e' })],
      cedar: () => { const h = between(5.5, 7); return [cedarShape(r, h * 0.42, h), paintCedar(pick([C.cedar, '#5a7238']))]; },
      bush: () => { const w = between(3, 4); return [mound(r, w, w * 0.5, 8, 0.2), paintBush({ leaf: pick(['#6f9a5a', '#7f9a4a', '#5e8a52']), flowers: pick([0, 5, 7]), dots: pick([[C.cream, C.gold], ['#f2cf45', C.cream], ['#e58fab', C.cream]]) })]; },
      rock: () => { const w = between(2.2, 3); return [mound(r, w, w * 0.5, 4, 0.1), paintRock()]; },
      nanohana: () => [mound(r, between(2.6, 3.2), 1.1, 11, 0.3), paintBush({ leaf: '#7e9a4a', flowers: 10, dots: ['#f2cf45', '#f7dd6a'] })],
      jizo: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a8a39a'); D.rect(g, -0.4, 0, 0.8, 0.25, 0.05); D.ell(g, 0, 0.75, 0.36, 0.5); D.ell(g, 0, 1.35, 0.26, 0.26); g.fillStyle = ink(C.vermilion); D.poly(g, [[-0.32, 1.05], [0.32, 1.05], [0.22, 0.7], [-0.22, 0.7]]); g.fillStyle = ink('#5a5048', 'print'); D.rect(g, -0.12, 1.37, 0.08, 0.025); D.rect(g, 0.04, 1.37, 0.08, 0.025); }, { w: 0.9, h: 1.65, name: 'jizo' }),
      heron: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f4efe4'); D.ell(g, 0, 0.95, 0.45, 0.28, -0.2); D.rect(g, 0.25, 1.0, 0.12, 0.6, 0.05); D.ell(g, 0.36, 1.62, 0.15, 0.12); g.fillStyle = ink(C.gold); D.poly(g, [[0.48, 1.65], [0.85, 1.6], [0.48, 1.56]]); g.fillStyle = ink('#3a3530'); D.rect(g, -0.05, 0, 0.06, 0.75); D.rect(g, 0.12, 0, 0.06, 0.75); g.fillStyle = ink('#2e2422', 'print'); D.ell(g, 0.4, 1.66, 0.03, 0.03); }, { w: 1.4, h: 1.85, name: 'heron' }),
    };
    const kinds = ['bush', 'rock', 'nanohana', 'bush', 'jizo', 'heron'];
    const pieces = [];
    for (let gz = S.zTop + 7; gz <= S.zBot - 1; gz += 3.4) {
      const half = S.halfAt(gz) + 1;
      for (let gx = -half; gx <= half; gx += 3.6) {
        const x = gx + (r() - 0.5) * 2.4, z = gz + (r() - 0.5) * 2.2;
        if (z < L.peaks.z + 8 || !freeSpot(L, x, z, 0.3) || inPaddy(x, z, 0.8) || pieces.some(([a, b]) => Math.hypot(x - a, z - b) < 3.2)) continue;
        const lush = 0.5 + 0.3 * Math.sin(x * 0.17 + 1.1) * Math.sin(z * 0.19 + 0.3) + 0.2 * Math.sin(x * 0.31 + z * 0.23);
        if (lush < 0.2) continue;
        pieces.push([x, z]);
        if (lush > 0.62) { const k = pick(['tree', 'tree', 'sakura', 'cedar']); place(K[k](), x, z, { sway: 0.7, slotted: k !== 'cedar', layer: 'trees' }); continue; }
        const n = 1 + Math.floor(r() * 2);
        for (let i = 0; i < n; i++) {
          let k = pick(kinds); if ((used[k] || 0) >= (CAP[k] ?? 99)) k = 'bush'; used[k] = (used[k] || 0) + 1;
          const px = x + (i - (n - 1) / 2) * 2.2, pz = z + (i % 2) * 0.8;
          if (!freeSpot(L, px, pz, 0) || inPaddy(px, pz)) continue;
          place(K[k](), px, pz, { yaw: (r() - 0.5) * 0.6, sway: ['bush', 'nanohana'].includes(k) ? 0.5 : 0, layer: k === 'heron' ? 'water' : 'props' });
        }
      }
    }
  });
  // low fillers between the groups (grass tufts, small stones, a few flowers), so the open ground is quiet, not empty
  add(() => {
    r = P2.rng(251);
    const tuft = () => [P2.shape.mound(r, { w: between(1.3, 1.8), h: between(0.6, 0.8), lobes: 7, depth: 0.42 }), paintBush({ leaf: pick(['#7f9a4a', '#8fa458', '#6f9a5a']), flowers: pick([0, 0, 3]), dots: ['#f2cf45', C.cream] })];
    const pebble = () => [mound(r, between(1.0, 1.4), between(0.4, 0.55), 4, 0.1), paintRock(pick([C.stone, '#c3b49a']))];
    const taken = S.pieces.map((p) => [p.x, p.z]);
    for (let gz = L.peaks.z + 8; gz <= S.zBot - 0.5; gz += 2.3) {
      const half = S.halfAt(gz);
      for (let gx = -half; gx <= half; gx += 2.6) {
        const x = gx + (r() - 0.5) * 1.8, z = gz + (r() - 0.5) * 1.6;
        if (r() < 0.45 || !freeSpot(L, x, z, -0.6) || inPaddy(x, z, 0.3) || taken.some(([a, b]) => Math.hypot(x - a, z - b) < 1.9)) continue;
        taken.push([x, z]);
        place(r() < 0.75 ? tuft() : pebble(), x, z, { yaw: (r() - 0.5) * 0.6, sway: 0.4, layer: 'props' });
      }
    }
  });
  // big blurred pieces overlapping the near edge sell the miniature scale
  add(() => {
    r = P2.rng(241); const z = S.zBot + 2.2, half = S.halfAt(z);
    for (const [fx, kind] of [[-0.78, 'cedar'], [-0.32, 'bush'], [0.36, 'bush'], [0.82, 'tree']]) {
      const x = fx * half;
      if (kind === 'cedar') place([cedarShape(r, 3.2, 7.5), paintCedar('#4f6a36')], x, z, { sway: 0.3, layer: 'trees' });
      else if (kind === 'tree') place([crown(r, 5, 6.6), paintCrown({ leaf: '#6f9a5a', accents: ['#5e8a52', '#c7dd8e'] })], x, z, { sway: 0.5, slotted: true, layer: 'trees' });
      else place([mound(r, 5.2, 2.2, 8, 0.2), paintBush({ leaf: '#5e8a52', flowers: 6, dots: ['#f2cf45', C.cream] })], x, z + 0.6, { sway: 0.4, layer: 'props' });
    }
  });

  // ---- 6. little birds resting near the trees (paper sparrows; the flying ones are drawn live) ----------------------
  // (Nov 2026 polish: the paper mist over places that are not open is gone; such a place simply has not popped up yet)
  add(() => {
    r = P2.rng(97);
    const sparrow = (tone) => P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(tone); D.ell(g, 0, 0.42, 0.42, 0.26, -0.15);                       // body
      g.fillStyle = ink(P2.shade(tone, -0.25)); D.poly(g, [[-0.36, 0.42], [-0.78, 0.62], [-0.7, 0.48], [-0.3, 0.32]]);  // tail
      g.fillStyle = ink(tone); D.ell(g, 0.3, 0.68, 0.2, 0.18);                              // head
      g.fillStyle = ink('#f6ecd4'); D.ell(g, 0.08, 0.34, 0.24, 0.12);                       // pale breast
      g.fillStyle = ink(P2.shade(tone, -0.35), 'print'); D.ell(g, -0.04, 0.5, 0.22, 0.1, -0.3);   // wing
      g.fillStyle = ink('#e3a33a'); D.poly(g, [[0.46, 0.7], [0.62, 0.66], [0.46, 0.62]]); // beak
      g.fillStyle = ink('#2e2422', 'print'); D.ell(g, 0.36, 0.72, 0.035, 0.035);
      g.fillStyle = ink('#5a3a24'); D.rect(g, -0.06, 0, 0.05, 0.2); D.rect(g, 0.08, 0, 0.05, 0.2);  // legs
    }, { w: 1.5, h: 0.95, name: 'sparrow' });
    const trees = S.pieces.filter((p) => p.slotted && p.z > L.peaks.z + 7 && p.z < S.zBot - 3);
    for (let k = 0, n = Math.min(4, trees.length); k < n; k++) {
      const t = trees[Math.floor(((k + 0.5) / n) * trees.length)];
      const side = k % 2 ? 1 : -1;
      place(sparrow(k % 2 ? '#9a6a44' : '#7f5a3c'), t.x + side * between(1.6, 2.2), t.z + 0.6, { yaw: side * 0.3, seed: 700 + k, layer: 'props' });
    }
  });

  // ---- 7. Gama-chan: a paper puppet seen from three sides, the world's guide -----------------------------------------
  // front (coming toward you), back (walking away), side (walking left or right; mirrored for left); two striding legs.
  // Only the view that fits the way he walks is drawn (WorldGateway.tsx picks it from his direction).
  const gama = { bodies: {}, body: null, legs: [], view: 'front', want: 'front', wantT: 0, x: 0, z: 0, hopY: 0, face: 1, flip: 1, walked: 0, gait: 0, step: 0.55 };
  add(() => {
    const leaf = (g, ink, x0, y0) => { g.fillStyle = ink('#8cc35c'); D.poly(g, [[x0 - 0.05, y0], [x0 + 0.1, y0 + 0.02], [x0 + 0.62, y0 + 0.44], [x0 + 0.18, y0 + 0.37]]); g.fillStyle = ink('#5e8a3e', 'print'); D.rect(g, x0 + 0.05, y0 + 0.12, 0.4, 0.03); };
    const front = P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.gamaD); D.ell(g, -0.78, 0.95, 0.2, 0.32, 0.4);
      g.fillStyle = ink(C.gama); D.ell(g, 0, 0.9, 0.86, 0.78);
      g.fillStyle = ink(C.belly); D.ell(g, 0.06, 0.8, 0.55, 0.5);
      g.fillStyle = ink('#d4c08f', 'print'); D.ell(g, -0.1, 0.75, 0.05, 0.05); D.ell(g, 0.2, 0.62, 0.06, 0.06); D.ell(g, 0.12, 0.95, 0.04, 0.04);
      g.fillStyle = ink(C.satchel); D.poly(g, [[-0.62, 1.42], [-0.48, 1.52], [0.6, 0.62], [0.46, 0.52]]); D.rect(g, 0.32, 0.25, 0.42, 0.4, 0.08);
      g.fillStyle = ink('#fde68a', 'print'); D.ell(g, 0.53, 0.45, 0.06, 0.06);
      g.fillStyle = ink('#6ea858'); D.ell(g, 0.8, 0.98, 0.2, 0.3, -0.4);
      g.fillStyle = ink(C.gama); D.ell(g, 0, 1.72, 0.8, 0.52);
      g.fillStyle = ink('#fef9c3'); D.ell(g, -0.38, 2.12, 0.3, 0.3); D.ell(g, 0.38, 2.12, 0.3, 0.3);
      g.fillStyle = ink('#1f2937', 'print'); D.ell(g, -0.33, 2.1, 0.13, 0.15); D.ell(g, 0.43, 2.1, 0.13, 0.15);
      g.fillStyle = ink('#ffffff', 'print'); D.ell(g, -0.3, 2.16, 0.045, 0.045); D.ell(g, 0.46, 2.16, 0.045, 0.045);
      g.fillStyle = ink('#f59e8b', 'print'); D.ell(g, -0.52, 1.62, 0.14, 0.08); D.ell(g, 0.52, 1.62, 0.14, 0.08);
      g.fillStyle = ink('#2f5224', 'print'); D.rect(g, -0.18, 1.52, 0.36, 0.05, 0.02);
      leaf(g, ink, -0.05, 2.18);
    }, { w: 2.0, h: 2.75, name: 'gama-chan front' });
    const back = P2.drawnPiece((g, ink) => {          // seen from behind: no face, the satchel strap across his back
      g.fillStyle = ink(C.gamaD); D.ell(g, 0.78, 0.95, 0.2, 0.32, -0.4); D.ell(g, -0.78, 0.95, 0.2, 0.32, 0.4);
      g.fillStyle = ink(C.gama); D.ell(g, 0, 0.9, 0.86, 0.78);
      g.fillStyle = ink('#5f9a4a', 'print'); for (const [x, y, rr] of [[-0.35, 1.05, 0.11], [0.28, 0.8, 0.09], [0.05, 1.25, 0.08], [-0.15, 0.55, 0.07]]) D.ell(g, x, y, rr, rr * 0.8);
      g.fillStyle = ink(C.satchel); D.poly(g, [[0.62, 1.42], [0.48, 1.52], [-0.6, 0.62], [-0.46, 0.52]]); D.rect(g, -0.74, 0.25, 0.42, 0.4, 0.08);
      g.fillStyle = ink(C.gama); D.ell(g, 0, 1.72, 0.8, 0.52);
      g.fillStyle = ink('#6ea858'); D.ell(g, -0.38, 2.12, 0.3, 0.3); D.ell(g, 0.38, 2.12, 0.3, 0.3);
      g.fillStyle = ink('#5f9a4a', 'print'); D.ell(g, -0.38, 2.08, 0.18, 0.14); D.ell(g, 0.38, 2.08, 0.18, 0.14);
      leaf(g, ink, -0.05, 2.18);
    }, { w: 2.0, h: 2.75, name: 'gama-chan back' });
    const side = P2.drawnPiece((g, ink) => {          // profile, facing right (mirrored to walk left)
      g.fillStyle = ink(C.gamaD); D.ell(g, -0.42, 0.95, 0.2, 0.3, 0.5);
      g.fillStyle = ink(C.gama); D.ell(g, -0.05, 0.88, 0.74, 0.74);
      g.fillStyle = ink(C.belly); D.ell(g, 0.36, 0.78, 0.32, 0.46);
      g.fillStyle = ink(C.satchel); D.rect(g, -0.62, 0.32, 0.4, 0.42, 0.08); D.poly(g, [[-0.36, 0.72], [-0.24, 0.74], [0.1, 1.5], [-0.02, 1.52]]);
      g.fillStyle = ink('#fde68a', 'print'); D.ell(g, -0.42, 0.52, 0.05, 0.05);
      g.fillStyle = ink('#6ea858'); D.ell(g, 0.32, 1.0, 0.18, 0.3, -0.7);
      g.fillStyle = ink(C.gama); D.ell(g, 0.1, 1.68, 0.72, 0.5);
      g.fillStyle = ink('#fef9c3'); D.ell(g, 0.34, 2.1, 0.3, 0.3);
      g.fillStyle = ink('#1f2937', 'print'); D.ell(g, 0.45, 2.08, 0.12, 0.15);
      g.fillStyle = ink('#ffffff', 'print'); D.ell(g, 0.49, 2.14, 0.045, 0.045);
      g.fillStyle = ink('#f59e8b', 'print'); D.ell(g, 0.5, 1.6, 0.13, 0.08);
      g.fillStyle = ink('#2f5224', 'print'); D.rect(g, 0.5, 1.48, 0.28, 0.05, 0.02);
      leaf(g, ink, -0.25, 2.12);
    }, { w: 2.0, h: 2.75, name: 'gama-chan side' });
    const opts = (seed) => ({ x: 0, z: 0, sharp: true, seed, rim: 0.04, live: true, layer: 'heroes' });
    gama.bodies = { front: S.piece(...front, opts(3)), back: S.piece(...back, opts(13)), side: S.piece(...side, opts(23)) };
    gama.body = gama.bodies.front;
    for (const v of ['back', 'side']) { gama.bodies[v].hidden = true; gama.bodies[v].rider = gama.body; }
    const leg = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.gamaD); D.rect(g, -0.13, 0.12, 0.26, 0.35, 0.08); g.fillStyle = ink('#528640'); D.ell(g, 0.05, 0.1, 0.26, 0.11); }, { w: 0.6, h: 0.5, name: 'gama leg' });
    gama.legs = [0, 1].map((i) => { const p = S.piece(...leg(), { x: 0, z: 0, sharp: true, float: true, seed: 4 + i, rim: 0.03, live: true, layer: 'heroes' }); p.rider = gama.body; return p; });
  });

  return { tasks, gama, tsunagi: tsunagiPiece, lanterns };
}

/**
 * Gama-chan's pose for this frame. gama.want is the view his direction asks for (front / back / side); he changes to
 * it only after it has held for 0.15 s, so a wiggle in the path never makes him flicker. Side view: the harness-2d
 * stride (legs swing along the path, the card mirrors with a cut at the midpoint, never edge-on). Front / back view:
 * the legs stay under him and step up and down in turn, and the body bobs a little with each step.
 */
export function poseGama(gama, dt) {
  if (!gama.body) return;
  if (gama.want !== gama.view) { gama.wantT += dt; if (gama.wantT >= 0.15 || dt === 0) { gama.view = gama.want; gama.wantT = 0; if (gama.view === 'side') gama.flip = 0.3 * gama.face; } } else gama.wantT = 0;
  const side = gama.view === 'side';
  const faceNow = side ? gama.face : 1;
  gama.flip += (faceNow - gama.flip) * (1 - Math.exp(-dt * 16));
  if (Math.abs(gama.flip) < 0.3 && Math.sign(gama.flip) !== faceNow) gama.flip = 0.3 * faceNow;
  const ph = gama.walked / gama.step;
  const hop = gama.hopY || 0;
  const bob = Math.abs(Math.sin(ph * Math.PI)) * 0.06 * gama.gait + hop;
  for (const [v, p] of Object.entries(gama.bodies)) {
    p.hidden = v !== gama.view;
    p.x = gama.x; p.z = gama.z; p.y = bob; p.flip = side ? gama.flip : 1;
  }
  const phase = (u) => (u >= 1 ? 3 - 2 * u : 2 * (u * u * (3 - 2 * u)) - 1);
  gama.legs.forEach((p, i) => {
    if (side) {
      const lx = phase((ph + i) % 2) * gama.step / 2 * gama.gait;
      p.x = gama.x + ((i ? 0.32 : -0.32) + lx) * gama.flip; p.y = hop; p.flip = gama.flip;
    } else {
      p.x = gama.x + (i ? 0.34 : -0.34); p.flip = 1;
      p.y = Math.max(0, Math.sin((ph + i) * Math.PI)) * 0.16 * gama.gait + hop;   // each foot lifts in turn
    }
    p.z = gama.z + 0.06 + i * 0.02;
  });
}
