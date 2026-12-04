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
import { computePaddies } from './villageLife';
import { fallsZ, freeSpot, heightToTop, landmarkAt, nodeAt, pathLines, riverLine, riverXAt as riverX0 } from './worldLayout';

const D = P2.draw2;
/** Tsunagi's pose on the map: his "001-wave" cut-out (public/tsunagi/poses), feet at 390 of 411 px.
 *  25 Nov 2026: Tapping Tsunagi briefly swaps to one of these existing clay poses (cheer / happy / peace), with
 *  NO outfits and nothing drawn over Tsunagi's illustration. */
export const TSUNAGI_POSE = '/tsunagi/poses/001-wave.webp';
const TSUNAGI_FOOT = 390 / 411;
export const TSUNAGI_TAP_POSES = [
  { id: '004-cheer-fists', src: '/tsunagi/poses/004-cheer-fists.webp', footRatio: 387 / 408 },
  { id: '006-happy-cheeks', src: '/tsunagi/poses/006-happy-cheeks.webp', footRatio: 363 / 384 },
  { id: '002-peace-wink', src: '/tsunagi/poses/002-peace-wink.webp', footRatio: 396 / 414 },
];

/** Build a pure cut-out card for an existing Tsunagi pose image (nothing drawn over her picture). */
export function buildTsunagiPosePiece(S, L, img, footRatio = TSUNAGI_FOOT, seed = 55) {
  const [hx, hz] = L.at.home;
  const w = 2.5, h = w * (img.naturalHeight / img.naturalWidth || 1.04), drop = h * (1 - footRatio);
  const drawImg = (g) => { g.save(); g.scale(1, -1); g.drawImage(img, -w / 2, -h + drop, w, h); g.restore(); };
  const pts = P2.fromDrawing(drawImg, { w: w + 0.1, h: h + 0.1, res: 160, name: 'tsunagi' }).map(([a, b]) => [a, b < 0.04 ? 0 : b]);
  // Note: P.fill sets the card stock's backing colour behind transparent fringes, then P.draw paints ONLY Tsunagi's image on top.
  return S.piece(pts, (P) => { P.fill('#2f55c8'); P.draw(drawImg); }, {
    x: hx + 1.0, z: hz + 0.6, group: 'home', yaw: 0.1, sharp: true, seed, live: true, layer: 'heroes', hiRes: 3, clay: true,
  });
}

export { computePaddies };

/* 25 Nov 2026: Four-season palettes (spring → summer → autumn → winter), each in day & dusk light.
   `PALETTE` remains exported as the spring palette so existing callers/tests keep working unchanged. */
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_PALETTES = {
  spring: {
    day: { ground: '#d6dcae', washes: ['#b8cc8a', '#c8d696', '#e5d1d5', '#bfd190'], shadow: '#5e2c10', grade: 'saturate(1.38) contrast(1.1)' },
    dusk: { ground: '#a6a6bc', washes: ['#9396b0', '#a69fb8', '#b4a8ba', '#9ca2b2'], shadow: '#2a2a64', grade: 'saturate(1.08) contrast(1.06) brightness(0.8)' },
  },
  summer: {
    day: { ground: '#bed685', washes: ['#9fc468', '#b2d278', '#cae088', '#a6ca6e'], shadow: '#4f2c12', grade: 'saturate(1.44) contrast(1.12)' },
    dusk: { ground: '#8c96b2', washes: ['#7c86a8', '#8c94b4', '#989cb8', '#838eae'], shadow: '#21255c', grade: 'saturate(1.14) contrast(1.08) brightness(0.78)' },
  },
  autumn: {
    day: { ground: '#dfd09a', washes: ['#d2bd7c', '#dec783', '#e4b87c', '#ccb878'], shadow: '#612a10', grade: 'saturate(1.38) contrast(1.1)' },
    dusk: { ground: '#ab9fb6', washes: ['#9d8fad', '#ad9bb2', '#ba9fae', '#9c93ad'], shadow: '#2e255e', grade: 'saturate(1.1) contrast(1.07) brightness(0.8)' },
  },
  winter: {
    day: { ground: '#e7ebf0', washes: ['#f2f4f8', '#dfe5ee', '#f6f7fa', '#d8e0ec'], shadow: '#475478', grade: 'saturate(1.14) contrast(1.06)' },
    dusk: { ground: '#adb5cd', washes: ['#9fa8c4', '#b4bbd2', '#c0c5da', '#98a2bf'], shadow: '#252b5e', grade: 'saturate(1.08) contrast(1.07) brightness(0.82)' },
  },
};
export const PALETTE = SEASON_PALETTES.spring;
export function paletteFor(season = 'spring', mood = 'day') {
  const sp = SEASON_PALETTES[season] || SEASON_PALETTES.spring;
  return sp[mood] || sp.day;
}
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
function paintSail({ base, crest, low, marks = 'dab', markColor = null, snowCap = false }) {
  return (P) => {
    const { box, pts } = P;
    P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.12), 0.5); P.felt(0.9);
    const top = pts.filter(([, y]) => y > 0.01), d = box.h * 0.13;
    P.layer((g) => { g.beginPath(); top.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = top.length - 1; i >= 0; i--) g.lineTo(top[i][0], top[i][1] - d); g.closePath(); g.fill(); }, crest, { lip: 0.9, shadow: 0.8 });
    if (snowCap) {
      // Crisp cut-paper snow caps crowning Mount Tsukuba's twin summits and upper ridges
      const capFloor = box.y0 + box.h * 0.52;
      P.layer((g) => {
        g.beginPath();
        top.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        for (let i = top.length - 1; i >= 0; i--) {
          const [x, y] = top[i];
          const dip = box.h * (0.24 + 0.05 * Math.sin(x * 0.85) + 0.03 * Math.cos(x * 1.9));
          g.lineTo(x, Math.max(capFloor * 0.72, y - dip));
        }
        g.closePath();
        g.fill();
      }, '#fcfaf5', { lip: 0.95, shadow: 0.85 });
    }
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

function paintCedar(col, { snow = false } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.14), 0.6); P.felt(0.8);
    for (let i = 0; i < 4; i++) {
      const y = box.y0 + box.h * (0.14 + i * 0.2), tw = box.w * (1 - i * 0.2) / 2 * 0.92;
      P.layer([[-tw, y + 0.02], [tw, y + 0.02], [tw * 0.36, y + box.h * 0.28], [-tw * 0.36, y + box.h * 0.28]], P2.shade(col, 0.08 + i * 0.04), { lip: 0.9, shadow: 0.9, rim: 0.6 });
      if (snow) {
        P.layer([[-tw * 0.86, y + box.h * 0.17], [tw * 0.86, y + box.h * 0.17], [tw * 0.38, y + box.h * 0.285], [-tw * 0.38, y + box.h * 0.285]], '#faf8f4', { lip: 0.9, shadow: 0.7 });
      }
    }
    P.marks('tick', { color: snow ? '#eef2f8' : P2.shade(col, 0.45), alpha: 0.5, size: 0.06, density: 0.7, region: { ...box, y0: box.y0 + box.h * 0.16 } });
    P.layer([[-box.w * 0.07, box.y0 - 0.05], [box.w * 0.07, box.y0 - 0.05], [box.w * 0.06, box.y0 + box.h * 0.17], [-box.w * 0.06, box.y0 + box.h * 0.17]], C.bark, { lip: 0.6 });
    P.innerShade('#1a2a18', { alpha: 0.3, blurPx: 8 });
  };
}

/** 25 Nov 2026: Bare winter deciduous tree on an analytic paper card (zero pixel-contour scan so 20 trees build in <2 ms). */
function bareTreePiece(r, w, h, { bark = C.bark, berries = null } = {}) {
  const jitter = (r() - 0.5) * 0.14;
  const hw = w * 0.44, th = w * 0.1;
  const pts = P2.roughen([
    [-th, 0], [th, 0],
    [th * 0.85, h * 0.42],
    [hw, h * 0.72],
    [hw * 0.62, h * 0.94],
    [0, h],
    [-hw * 0.62, h * 0.94],
    [-hw, h * 0.72],
    [-th * 0.85, h * 0.42],
  ], r, { amp: w * 0.025, step: w * 0.18 });
  const paint = (P) => {
    P.gradient('#eef2f8', '#dce4f0', 0.6); P.felt(0.85);
    const branches = [
      [-0.34 + jitter * 0.25, 0.72, -0.06, 0.44, 0.1],
      [0.34 + jitter * 0.25, 0.73, 0.06, 0.45, 0.1],
      [-0.2, 0.89, -0.03, 0.55, 0.085],
      [0.2, 0.9, 0.03, 0.56, 0.085],
      [0.01 + jitter * 0.15, 0.94, 0.0, 0.56, 0.075],
    ];
    P.layer((g) => {
      D.poly(g, [[-w * 0.085, -0.04], [w * 0.085, -0.04], [w * 0.05, h * 0.58], [-w * 0.05, h * 0.58]]);
      for (const [tx, ty, bx, by, t0] of branches) {
        P2.fillLimb(g, bx * w, by * h, (bx + tx) * 0.45 * w, (by + ty) * 0.55 * h, tx * w, ty * h, w * t0, w * t0 * 0.32);
      }
    }, bark, { lip: 0.75 });
    P.layer((g) => {
      for (const [tx, ty, bx, by] of branches) {
        D.ell(g, ((bx + tx) * 0.52) * w, ((by + ty) * 0.54) * h + h * 0.03, w * 0.095, h * 0.032);
        D.ell(g, tx * w, ty * h + h * 0.02, w * 0.075, h * 0.026);
      }
    }, '#faf8f4', { lip: 0.9, shadow: 0.7 });
    if (berries) {
      P.layer((g) => {
        D.ell(g, -w * 0.22, h * 0.71, w * 0.042, w * 0.042);
        D.ell(g, w * 0.18, h * 0.84, w * 0.042, w * 0.042);
      }, berries, { lip: 0.85 });
    }
    P.innerShade('#2c3650', { alpha: 0.18, blurPx: 7 });
  };
  return [pts, paint];
}

function paintBush({ leaf, dots = [C.cream, C.gold], flowers = 0, snow = false }) {
  return (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(leaf, 0.1), P2.shade(leaf, -0.14), 0.5); P.felt(0.9);
    P.layer(P2.shape.mound(r, { w: box.w * 0.7, h: box.h * 0.62, lobes: 6, depth: 0.22 }).map(([x, y]) => [x + (box.x0 + box.x1) / 2 + box.w * 0.04, y + box.y0]), P2.shade(leaf, 0.14), { lip: 0.9, rim: 0.7 });
    P.layer((g) => { for (let k = 0; k < 7; k++) { const x = box.x0 + box.w * (0.2 + 0.6 * r()), y = box.y0 + box.h * (0.25 + 0.5 * r()); g.fillStyle = P2.shade(leaf, -0.22); P2.fillLeaf(g, x, y, box.h * 0.28, Math.PI / 2 + (r() - 0.5) * 1.4, 0.32); } }, P2.shade(leaf, -0.2), { lip: 0.6 });
    if (snow) {
      P.layer((g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2, box.y1 - box.h * 0.22, box.w * 0.42, box.h * 0.24, 0, 0, 7); g.fill(); }, '#faf8f4', { lip: 0.9 });
    } else if (flowers) {
      P.layer((g) => { for (let k = 0; k < flowers; k++) { const x = box.x0 + box.w * (0.15 + 0.7 * r()), y = box.y0 + box.h * (0.3 + 0.55 * r()), rad = box.h * 0.07; g.fillStyle = dots[k % dots.length]; for (let q = 0; q < 5; q++) D.ell(g, x + Math.cos(q * 1.257) * rad, y + Math.sin(q * 1.257) * rad, rad * 0.75, rad * 0.75); } }, dots[0], { lip: 0.8, depth: 0.6 });
    }
    P.innerShade('#3a2010', { alpha: 0.3, blurPx: 7 });
  };
}

function paintRock(col = C.stone, { snow = false } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.16), 0.5); P.felt(0.9);
    P.layer([[box.x0 + box.w * 0.55, box.y0 - 0.05], [box.x1 + 0.1, box.y0 - 0.05], [box.x1, box.y0 + box.h * 0.6], [box.x0 + box.w * 0.62, box.y1 + 0.1]], P2.shade(col, -0.22), { lip: 0.4 });
    P.layer((g) => { g.beginPath(); g.ellipse((box.x0 + box.x1) / 2 - box.w * 0.08, box.y1 - box.h * 0.12, box.w * 0.32, box.h * 0.18, 0, 0, 7); g.fill(); }, snow ? '#faf8f4' : '#86a06a', { lip: 0.8 });
    P.marks('dot', { color: P2.shade(col, -0.4), alpha: 0.4, size: 0.05, density: 0.4 });
  };
}

/* ---------------------------------------------------------------------------------------------------- the build */
/**
 * buildWorld(stage, L, opts) -> { tasks, gama }. tasks: small build steps the caller runs in time slices (each prints
 * one to three cards, ~10-30 ms), so the page never freezes. opts: { mood: 'day' | 'dusk', locked: Record<id, bool>,
 * tsunagi: HTMLImageElement | null }.
 */
export function buildWorld(S, L, { mood = 'day', season = 'spring', locked = {}, tsunagi = null } = {}) {
  const tasks = [];
  const add = (f) => tasks.push(f);
  const sn = SEASONS.includes(season) ? season : 'spring';
  const isSpring = sn === 'spring', isSummer = sn === 'summer', isAutumn = sn === 'autumn', isWinter = sn === 'winter';
  const isDusk = mood === 'dusk';
  const M = paletteFor(sn, mood);
  const river = riverLine(L), paths = pathLines(L);
  let r = P2.rng(71);
  const between = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];
  const place = ([pts, paint], x, z, o = {}) => S.piece(pts, paint, { x, z, ...o });
  const hopCands = [];
  const lanterns = [];   // world points of lit panes (they glow at dusk)

  /* rice paddies: a few FIELDS inside the visible page, each a small grid of skewed panels between grass levees */
  const paddies = computePaddies(L, S.zBot, (z) => S.halfAt(z));
  const inPaddy = (x, z, m = 0.6) => paddies.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + m && Math.abs(z - cz) < d / 2 + m);

  // ---- 1. the printed ground -----------------------------------------------------------------------------------------
  add(() => S.printGround(({ x, W, H, GQ, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, line, drifts }) => {
    washes(M.washes);
    // the far ranges behind Mount Tsukuba: printed (never a sky) as crisp cut-paper layers, each with a thin dark cut
    // line and a pale lip on its lit edge — no gradient, no haze (Nov 2026 polish: "remove mist and fog")
    const farZ = L.peaks.z + 1, fy = Z(farZ);
    const farSky = isWinter ? (isDusk ? '#68739e' : '#b7c2df') : isSummer ? (isDusk ? '#5e6896' : '#9aa6da') : isAutumn ? (isDusk ? '#6d6592' : '#b0a0ce') : (isDusk ? '#6c6a96' : '#a99fd2');
    const nearRidgeCol = isWinter ? '#b6c2d8' : isAutumn ? '#bc7444' : isSummer ? '#4e8850' : '#6f9a62';
    x.fillStyle = farSky; x.fillRect(0, 0, W, fy + GQ);
    for (const [dz, col, amp] of [[-9, isWinter ? '#96a0cc' : '#8f83c8', 1.6], [-5, isWinter ? '#838ebe' : '#7f74bd', 1.2], [-2, nearRidgeCol, 0.9]]) {
      const c = isDusk ? P2.shade(col, -0.25) : col, edge = (wx) => Z(farZ + dz - amp * (1 + Math.sin(wx * 0.23 + dz) * 0.6 + Math.sin(wx * 0.07 + dz * 2) * 0.8));
      x.fillStyle = c; x.beginPath(); x.moveTo(0, Z(farZ + dz + 3));
      for (let wx = GX0; wx <= GX1; wx += 0.8) x.lineTo(X(wx), edge(wx));
      x.lineTo(W, Z(farZ + dz + 3)); x.closePath(); x.fill();
      x.lineWidth = Math.max(1, GQ * 0.06); x.strokeStyle = P2.rgba(P2.shade(c, -0.45), 0.9);           // the cut line
      x.beginPath(); for (let wx = GX0; wx <= GX1; wx += 0.8) (wx === GX0 ? x.moveTo : x.lineTo).call(x, X(wx), edge(wx)); x.stroke();
      x.lineWidth = Math.max(1, GQ * 0.05); x.strokeStyle = P2.rgba(isWinter ? '#fcfaf6' : P2.shade(c, 0.35), 0.78); // the lit lip
      x.beginPath(); for (let wx = GX0; wx <= GX1; wx += 0.8) (wx === GX0 ? x.moveTo : x.lineTo).call(x, X(wx), edge(wx) + GQ * 0.08); x.stroke();
    }
    // rice paddies by season: flooded young rice (spring), tall green rice (summer), golden ripe rice (autumn), snowy stubble (winter)
    const paddyRimCol = isWinter ? '#c4d0df' : isAutumn ? '#b7974f' : isSummer ? '#639b4f' : C.paddyRim;
    const paddyFillCol = isWinter ? '#dce4ee' : isAutumn ? '#e2c063' : isSummer ? '#82b864' : C.paddy;
    for (const [cx, cz, w, d] of paddies) {
      const sk = 0.22;
      const poly = [[cx - w / 2 + sk, cz - d / 2], [cx + w / 2 + sk, cz - d / 2], [cx + w / 2 - sk, cz + d / 2], [cx - w / 2 - sk, cz + d / 2]];
      const torn = P2.roughen(poly.map(([a, b]) => [X(a), Z(b)]), rnd, { amp: GQ * 0.08, step: GQ * 0.35, keepBase: false });
      x.fillStyle = P2.rgba(paddyRimCol, 0.88); x.beginPath(); torn.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill();
      x.save(); x.beginPath(); torn.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip();
      x.fillStyle = paddyFillCol; x.fillRect(X(cx - w / 2 - 1) + GQ * 0.16, Z(cz - d / 2) + GQ * 0.16, (w + 2) * GQ - GQ * 0.32, d * GQ - GQ * 0.32);
      if (isSpring) {
        x.strokeStyle = P2.rgba(C.cream, 0.55); x.lineWidth = GQ * 0.05; for (let k = 0; k < 2; k++) { const yy = Z(cz - d / 4 + k * d / 2.4); x.beginPath(); x.moveTo(X(cx - w * 0.3), yy); x.lineTo(X(cx + w * 0.1), yy - GQ * 0.05); x.stroke(); }
        x.fillStyle = P2.rgba(C.seedling, 0.85);
        for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) { const px = X(cx - w * 0.38 + col * w * 0.12 + (rnd() - 0.5) * 0.06), py = Z(cz - d * 0.32 + row * d * 0.2); x.fillRect(px, py - GQ * 0.12, GQ * 0.07, GQ * 0.14); }
      } else if (isSummer) {
        // Tall lush green rice rows
        for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) {
          const px = X(cx - w * 0.4 + col * w * 0.11 + (rnd() - 0.5) * 0.05), py = Z(cz - d * 0.34 + row * d * 0.17);
          x.fillStyle = P2.rgba(col % 2 ? '#387a30' : '#4b923d', 0.92);
          x.fillRect(px - GQ * 0.03, py - GQ * 0.24, GQ * 0.08, GQ * 0.26);
          x.fillRect(px + GQ * 0.03, py - GQ * 0.2, GQ * 0.06, GQ * 0.22);
        }
      } else if (isAutumn) {
        // Golden rice heavy with grain ready to harvest
        for (let row = 0; row < 5; row++) for (let col = 0; col < 8; col++) {
          const px = X(cx - w * 0.4 + col * w * 0.11 + (rnd() - 0.5) * 0.05), py = Z(cz - d * 0.34 + row * d * 0.17);
          x.fillStyle = P2.rgba('#c48420', 0.9);
          x.fillRect(px, py - GQ * 0.22, GQ * 0.08, GQ * 0.24);
          x.fillStyle = P2.rgba('#f5d76e', 0.92);
          x.fillRect(px + GQ * 0.02, py - GQ * 0.24, GQ * 0.1, GQ * 0.09);
        }
      } else {
        // Winter snow-covered paddies with tiny pale straw stubble
        x.fillStyle = P2.rgba('#f8f9fc', 0.65); x.fillRect(X(cx - w * 0.36), Z(cz - d * 0.3), w * 0.72 * GQ, d * 0.6 * GQ);
        x.fillStyle = P2.rgba('#b59e78', 0.65);
        for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) { const px = X(cx - w * 0.34 + col * w * 0.17 + (rnd() - 0.5) * 0.05), py = Z(cz - d * 0.26 + row * d * 0.26); x.fillRect(px, py - GQ * 0.06, GQ * 0.06, GQ * 0.08); }
      }
      x.restore();
    }
    // the river: a torn cream/snow rim, the water, a deeper middle; the pond where the river widens at Gama-chan's place
    const pond = L.at.rivers, riverRim = isWinter ? '#f7f9fc' : C.rim;
    /* 26 Nov 2026: the river is born at the foot of a waterfall on the hillside (a small plunge pool), starts as a narrow
       stream and widens as it runs down the valley, instead of appearing full-width from under the hill */
    const fz = fallsZ(L), fx = riverX0(L, fz);
    const widen = (wz) => Math.max(0.28, Math.min(1, 0.28 + (wz - fz) / 9));
    const tline = (pts, w, col) => { x.strokeStyle = col; x.lineCap = x.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i]; if (bz < fz + 0.2) continue; x.lineWidth = w * widen(bz) * GQ; x.beginPath(); x.moveTo(X(ax), Z(az)); x.lineTo(X(bx), Z(bz)); x.stroke(); } };
    const pool = (rx, rz, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(X(fx), Z(fz + 0.3), rx * GQ, rz * GQ, 0, 0, 7); x.fill(); };
    tline(river.pts, 5.4, P2.rgba(riverRim, 0.95)); pool(2.4, 1.2, P2.rgba(riverRim, 0.95));
    const ell = (rx, rz, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(X(pond[0]), Z(pond[1]), rx * GQ, rz * GQ, 0, 0, 7); x.fill(); };
    ell(5.6, 3.6, P2.rgba(riverRim, 0.95));
    tline(river.pts, 4.2, isWinter ? '#4a82bc' : C.river); ell(4.9, 3.0, isWinter ? '#4a82bc' : C.river); pool(1.9, 0.9, isWinter ? '#4a82bc' : C.river);
    tline(river.pts, 1.9, P2.rgba(C.riverDeep, 0.6)); ell(2.6, 1.5, P2.rgba(C.riverDeep, 0.45)); pool(0.9, 0.45, P2.rgba(C.riverDeep, 0.5));
    for (let k = 0; k < 520; k++) { const i = Math.floor(rnd() * river.pts.length), [wx, wz] = river.pts[i]; if (wz < fz) continue; const l = (0.3 + rnd() * 0.5) * GQ * widen(wz), ox = (rnd() - 0.5) * 3.2 * widen(wz); x.strokeStyle = k % 4 ? P2.rgba(C.ripple, 0.75) : P2.rgba(C.riverDeep, 0.55); x.lineWidth = 0.1 * GQ; x.beginPath(); x.moveTo(X(wx + ox) - l / 2, Z(wz)); x.quadraticCurveTo(X(wx + ox), Z(wz) - 0.1 * GQ, X(wx + ox) + l / 2, Z(wz)); x.stroke(); }
    for (let k = 0; k < 9; k++) {  // pond pads (spring/summer lotus, autumn bronze pads, winter thin ice crystals)
      const a = rnd() * 6.28, rr = 1.2 + rnd() * 2.8, px = X(pond[0] + Math.cos(a) * rr), py = Z(pond[1] + Math.sin(a) * rr * 0.6), s = (0.32 + rnd() * 0.18) * GQ;
      if (isWinter) {
        x.fillStyle = P2.rgba('#eaf1fa', 0.72); x.beginPath(); x.ellipse(px, py, s * 0.9, s * 0.52, 0, 0, 7); x.fill();
      } else {
        x.fillStyle = isAutumn ? '#8d8346' : isSummer ? '#478b44' : '#5f9a55'; x.beginPath(); x.ellipse(px, py, s, s * 0.62, 0, 0.35, 6.0); x.lineTo(px, py); x.closePath(); x.fill();
        x.strokeStyle = P2.rgba('#cfe6a8', 0.6); x.lineWidth = GQ * 0.04; x.beginPath(); x.moveTo(px, py); x.lineTo(px - s * 0.7, py - s * 0.1); x.stroke();
        if (!isAutumn && k % 3 === 0) { x.fillStyle = isSummer ? '#f7c5d8' : '#f3b7c9'; for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(px + Math.cos(q * 1.26) * s * 0.18, py + Math.sin(q * 1.26) * s * 0.12, s * 0.14, 0, 7); x.fill(); } }
      }
    }
    // footpaths: a darker fringe, the beaten earth, a paler middle, fine grit
    const pathEdgeCol = isDusk ? '#8d8ea4' : isWinter ? '#b9c4d6' : isAutumn ? '#b5a272' : C.pathEdge;
    const pathFillCol = isWinter ? '#e5dccb' : C.path;
    for (const p of paths) { line(p.pts, 2.3, P2.rgba(pathEdgeCol, 0.55)); line(p.pts, 1.85, P2.rgba(pathFillCol, 0.92)); line(p.pts, 1.1, P2.rgba(isWinter ? '#f5efe4' : '#f7ecd2', 0.72)); }
    for (const p of paths) for (let k = 0; k < p.pts.length * 3; k++) { const [wx, wz] = p.pts[Math.floor(rnd() * p.pts.length)]; x.fillStyle = P2.rgba(rnd() < 0.5 ? '#b9a07a' : '#fff7e6', 0.6); x.fillRect(X(wx + (rnd() - 0.5) * 1.5), Z(wz + (rnd() - 0.5) * 1.5), GQ * 0.07, GQ * 0.07); }
    // the yards in front of each place: a paler beaten patch
    for (const id of DEST_IDS) { if (id === 'rivers') continue; const [nx, nz] = nodeAt(L, id); const gr = x.createRadialGradient(X(nx), Z(nz - 1), 0, X(nx), Z(nz - 1), GQ * 4.2); gr.addColorStop(0, P2.rgba(isWinter ? '#eef1f6' : '#f2e6c8', 0.85)); gr.addColorStop(0.7, P2.rgba(pathFillCol, 0.5)); gr.addColorStop(1, P2.rgba(pathFillCol, 0)); x.fillStyle = gr; x.beginPath(); x.ellipse(X(nx), Z(nz - 1), GQ * 4.6, GQ * 2.6, 0, 0, 7); x.fill(); }
    // seasonal grass, blossoms, fallen maple leaves, or snow sparkles in drifts (off the water)
    drifts((px, py) => {
      const wx = px / GQ + GX0, wz = py / GQ + GZ0;
      if (river.dist(wx, wz) < 2.8 || wz < L.peaks.z + 2) return;   /* no grass on the water or on the far ranges */
      if (isWinter) {
        x.fillStyle = P2.rgba(rnd() < 0.65 ? '#ffffff' : '#cad5e6', 0.82);
        x.beginPath(); x.arc(px, py, (0.06 + rnd() * 0.06) * GQ, 0, 7); x.fill();
      } else if (rnd() < 0.7) {
        const blade = isAutumn ? (rnd() < 0.5 ? '#9c8344' : '#b5984e') : isSummer ? (rnd() < 0.5 ? '#4c7b38' : '#659648') : (rnd() < 0.5 ? '#6c7c4a' : '#8d9a58');
        x.strokeStyle = P2.rgba(blade, 0.75); x.lineWidth = 0.07 * GQ; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 0.15 * GQ, py - (0.25 + rnd() * 0.25) * GQ); x.stroke();
      } else {
        const dot = isSpring ? (rnd() < 0.55 ? '#f4aec4' : '#f2cf45') : isSummer ? (rnd() < 0.5 ? '#ffca28' : '#5e7ce2') : (rnd() < 0.55 ? '#d94e34' : '#eb9a2e');
        x.fillStyle = dot; for (let q = 0; q < 4; q++) { const t = q / 4 * 6.283; x.beginPath(); x.arc(px + Math.cos(t) * 0.09 * GQ, py + Math.sin(t) * 0.09 * GQ, 0.07 * GQ, 0, 7); x.fill(); }
      }
    }, { n: 5000 });
  }, { seed: 31 }));

  // ---- 2. Mount Tsukuba: ONE recognizable twin-peak silhouette (Nantai west + Nyotai east) along the far edge -------
  const pk = L.peaks;
  add(() => {
    r = P2.rng(11);
    /* sized from the camera so both summits sit just inside the top edge; a broad base (Tsukuba is gentle, not spiky) */
    const hB = heightToTop(L, pk.z - 1.2, 0.03);
    const wB = Math.min(hB * 3.9, L.across * 1.05);
    const peakPaint = isWinter
      ? paintSail({ base: '#7985ba', crest: '#b8c4e0', low: '#9fb0c6', marks: 'hatch', snowCap: true })
      : isAutumn
        ? paintSail({ base: '#8168b5', crest: '#a38ad1', low: '#b86a3e', marks: 'hatch' })
        : isSummer
          ? paintSail({ base: '#695cb0', crest: '#8578ca', low: '#4b7e4c', marks: 'hatch' })
          : paintSail({ base: C.violet, crest: C.violetL, low: '#6f8f63', marks: 'hatch' });
    place([twinPeaks(r, wB, hB), peakPaint], pk.x, pk.z - 1.2, { layer: 'mountains', orderBias: 0 });
  });
  add(() => {
    r = P2.rng(12);
    const hillW = L.across * 1.15;
    const hill1 = isWinter
      ? paintSail({ base: '#8697ad', crest: '#e4eaf3', marks: 'dab', markColor: '#63758c' })
      : isAutumn
        ? paintSail({ base: '#ba5a36', crest: '#df7e3a', marks: 'leaf', markColor: '#8f3820' })
        : isSummer
          ? paintSail({ base: '#447844', crest: '#5e9654', marks: 'leaf', markColor: '#2d5c32' })
          : paintSail({ base: C.forest, crest: C.forestL, marks: 'leaf', markColor: '#3f6b4c' });
    const hill2 = isWinter
      ? paintSail({ base: '#9eadc0', crest: '#f2f5fa', marks: 'dab', markColor: '#7a8ba1' })
      : isAutumn
        ? paintSail({ base: '#ca8a3a', crest: '#eab348', marks: 'dab', markColor: '#9e5d28' })
        : isSummer
          ? paintSail({ base: '#588f50', crest: '#7ab364', marks: 'dab', markColor: '#3e723d' })
          : paintSail({ base: C.forestL, crest: '#9cbb7c', marks: 'dab', markColor: '#efa8be' });
    place([P2.shape.hill(r, { w: hillW, h: 3.6 * pk.s, bumps: 5 }), hill1], pk.x - 2, pk.z + 2.4, { layer: 'mountains', orderBias: 0.1 });
    place([P2.shape.hill(r, { w: hillW * 0.9, h: 2.4 * pk.s, bumps: 4 }), hill2], pk.x + 4, pk.z + 3.8, { layer: 'mountains', orderBias: 0.18 });
  });
  // 💧 26 Nov 2026: the waterfall where the river is born: water tumbles down the hillside over rocks into a small pool
  add(() => {
    r = P2.rng(17); const fz = fallsZ(L), fx = riverX0(L, fz), h = 3.3 * pk.s + 0.6;
    const water = isWinter ? '#8fb8e0' : '#5a9fd8', foam = '#f7fbff', rock = isWinter ? '#8c929c' : '#7d7466';
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(rock); D.poly(g, [[-1.5, h - 0.2], [-0.7, h + 0.25], [0.8, h + 0.2], [1.6, h - 0.3], [1.2, h - 0.9], [-1.1, h - 0.8]]);   // the rocky lip
      if (isWinter) { g.fillStyle = ink('#fbfcff'); D.poly(g, [[-1.4, h - 0.15], [-0.7, h + 0.25], [0.8, h + 0.2], [1.5, h - 0.25], [0.6, h - 0.05], [-0.5, h]]); }
      g.fillStyle = ink(rock); D.poly(g, [[-1.7, 0.2], [-1.2, h * 0.55], [-0.55, h - 0.7], [-0.55, 0.2]]); D.poly(g, [[0.55, 0.2], [0.55, h - 0.7], [1.25, h * 0.5], [1.8, 0.2]]);   // the rock walls either side
      g.fillStyle = ink(water); D.poly(g, [[-0.6, h - 0.6], [0.6, h - 0.6], [0.75, 0.3], [-0.75, 0.3]]);                                         // the falling water
      g.fillStyle = ink(foam, 'print'); for (let k = 0; k < 5; k++) { const xx = -0.45 + k * 0.22; D.rect(g, xx, 0.5 + (k % 2) * 0.3, 0.07, h - 1.4 - (k % 3) * 0.25, 0.03); }   // white streaks
      g.fillStyle = ink(foam); D.ell(g, 0, 0.32, 1.05, 0.32); D.ell(g, -0.6, 0.45, 0.35, 0.22); D.ell(g, 0.6, 0.42, 0.38, 0.22); D.ell(g, 0, 0.62, 0.5, 0.2);   // foam at the foot
      g.fillStyle = ink(rock, 'print'); D.ell(g, -1.35, 0.25, 0.45, 0.28); D.ell(g, 1.45, 0.22, 0.5, 0.26);
    }, { w: 3.8, h: h + 0.5, name: 'waterfall' }), fx, fz, { layer: 'mountains', orderBias: 0.3 });
  });
  // cedars at the mountain's foot, in two loose groves (kept clear of Home and the river) — split into 4 micro-slices
  {
    let cedarJobs = [];
    const CHUNKS = 4;
    add(() => {
      r = P2.rng(13); const z0 = pk.z + 4.6, half = S.halfAt(z0);
      cedarJobs = [];
      for (let x0 = -half + 1; x0 < half; x0 += between(2.4, 3.4) * (pk.s < 1 ? 0.75 : 1)) {
        if (Math.abs(x0 - riverX0(L, z0)) < 4 || Math.abs(x0 - L.at.home[0]) < 6.5) continue;
        const h = between(4.2, 5.4) * (pk.s < 1 ? 0.75 : 1), z = z0 + r() * 0.8;
        const cedarCols = isSummer ? ['#3a6432', '#447039', '#31582b'] : isWinter ? ['#4a6350', '#526b56', '#3f5746'] : [C.cedar, '#5a7238', '#465f34'];
        const col = pick(cedarCols), seed = Math.floor(r() * 1e6);
        cedarJobs.push(() => { const lr = P2.rng(seed); place([cedarShape(lr, h * 0.42, h), paintCedar(col, { snow: isWinter })], x0, z, { sway: 0.3, layer: 'mountains', orderBias: 0.24 }); });
      }
    });
    for (let c = 0; c < CHUNKS; c++) {
      add(() => {
        const a = Math.floor((c * cedarJobs.length) / CHUNKS), b = Math.floor(((c + 1) * cedarJobs.length) / CHUNKS);
        for (let i = a; i < b; i++) cedarJobs[i]();
      });
    }
  }

  // ---- 3. the six places ---------------------------------------------------------------------------------------------
  const G = (id) => ({ group: id });
  /** a place's main building stands exactly where LANDMARKS says (the signboards hang from the same point) */
  const LM = (id) => landmarkAt(L, id).slice(0, 2);
  const at = L.at;
  let tsunagiPiece = null;

  const sunflowerPiece = () => P2.drawnPiece((g, ink) => {
    for (const [sx, h0, rad] of [[-0.42, 1.55, 0.34], [0.36, 1.95, 0.42]]) {
      g.fillStyle = ink('#44853a'); D.rect(g, sx - 0.06, 0, 0.12, h0, 0.04);
      D.ell(g, sx - 0.22, h0 * 0.46, 0.2, 0.09, -0.45);
      D.ell(g, sx + 0.22, h0 * 0.62, 0.2, 0.09, 0.45);
      g.fillStyle = ink('#ffc41f');
      for (let q = 0; q < 10; q++) {
        const a = (q / 10) * Math.PI * 2;
        D.ell(g, sx + Math.cos(a) * rad * 0.72, h0 + Math.sin(a) * rad * 0.72, rad * 0.34, rad * 0.18, a);
      }
      g.fillStyle = ink('#5c381c'); D.ell(g, sx, h0, rad * 0.44, rad * 0.44);
      g.fillStyle = ink('#85532a', 'print'); D.ell(g, sx - rad * 0.1, h0 + rad * 0.08, rad * 0.14, rad * 0.14);
    }
  }, { w: 1.9, h: 2.55, name: 'sunflowers' });

  const snowmanPiece = () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#dce4f0'); D.ell(g, 0.03, 0.54, 0.64, 0.52);
    g.fillStyle = ink('#fbfaf6'); D.ell(g, 0, 0.58, 0.62, 0.5);
    g.fillStyle = ink('#dce4f0'); D.ell(g, 0.02, 1.32, 0.46, 0.42);
    g.fillStyle = ink('#fbfaf6'); D.ell(g, 0, 1.36, 0.44, 0.4);
    // Warm vermilion scarf
    g.fillStyle = ink(C.vermilion); D.rect(g, -0.42, 0.96, 0.84, 0.16, 0.07); D.poly(g, [[0.12, 0.98], [0.3, 0.98], [0.36, 0.56], [0.16, 0.58]]);
    // Little red bucket hat
    g.fillStyle = ink('#445272'); D.poly(g, [[-0.32, 1.68], [0.32, 1.68], [0.24, 2.08], [-0.24, 2.08]]);
    // Twig arms, charcoal eyes & buttons, carrot nose
    g.fillStyle = ink(C.bark); D.poly(g, [[-0.56, 0.78], [-0.94, 1.08], [-0.9, 1.14], [-0.52, 0.84]]); D.poly(g, [[0.56, 0.78], [0.94, 1.06], [0.9, 1.12], [0.52, 0.84]]);
    g.fillStyle = ink('#2e2422', 'print'); D.ell(g, -0.14, 1.44, 0.045, 0.05); D.ell(g, 0.14, 1.44, 0.045, 0.05);
    D.ell(g, 0, 0.72, 0.045, 0.045); D.ell(g, 0, 0.48, 0.045, 0.045);
    g.fillStyle = ink('#e8732c'); D.poly(g, [[0, 1.38], [0.32, 1.33], [0, 1.29]]);
  }, { w: 2.1, h: 2.2, name: 'snowman' });

  const riceRackPiece = () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.bark); D.poly(g, [[-1.15, 0], [-0.98, 0], [-0.78, 1.48], [-0.92, 1.48]]); D.poly(g, [[0.98, 0], [1.15, 0], [0.92, 1.48], [0.78, 1.48]]);
    D.rect(g, -1.08, 1.25, 2.16, 0.14, 0.04);
    for (let k = 0; k < 5; k++) {
      const sx = -0.72 + k * 0.36;
      g.fillStyle = ink(k % 2 ? '#dfac38' : '#ebb948');
      D.poly(g, [[sx - 0.16, 0.32], [sx + 0.16, 0.32], [sx + 0.11, 1.36], [sx - 0.11, 1.36]]);
      g.fillStyle = ink(C.vermilion, 'print'); D.rect(g, sx - 0.12, 1.12, 0.24, 0.06);
    }
  }, { w: 2.4, h: 1.65, name: 'rice rack' });

  // 🏠 Home: Tsunagi's thatched farmhouse, a little red torii, a seasonal farmhouse tree, paddy scarecrow, Tsunagi
  add(() => {
    r = P2.rng(21); const [hx, hz] = at.home;
    /* 26 Nov 2026: the farmhouse tree never stands in the river (on a phone the river runs close past the house):
       keep its trunk clear of the water's rim, on the bank away from the house if there is no room beside it */
    const htz = hz - 0.2, hrx = riverX0(L, htz), hfz = fallsZ(L);
    const hClear = 2.7 * Math.max(0.28, Math.min(1, 0.28 + (htz - hfz) / 9)) + 1.2;
    let htx = hx - 5.6;
    if (Math.abs(htx - hrx) < hClear) htx = hrx + hClear <= hx - 3.4 && htx > hrx ? hrx + hClear : hrx - hClear;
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
      if (isWinter) {
        g.fillStyle = ink('#faf8f4'); D.poly(g, [[-2.85, 1.92], [2.85, 1.92], [2.45, 2.48], [-2.45, 2.48]]);
        D.rect(g, -1.58, 4.02, 3.16, 0.28, 0.12);
      }
    }, { w: 6, h: 4.45, name: 'farmhouse' }), ...LM('home'), { ...G('home'), yaw: -0.12, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.vermilion); D.rect(g, -1.05, 0, 0.26, 2.6, 0.06); D.rect(g, 0.79, 0, 0.26, 2.6, 0.06); D.rect(g, -1.2, 2.0, 2.4, 0.2, 0.04);
      g.fillStyle = ink('#2e2422'); D.poly(g, [[-1.55, 2.55], [1.55, 2.55], [1.7, 2.85], [0, 2.75], [-1.7, 2.85]]);
      g.fillStyle = ink(C.vermilion); D.rect(g, -1.4, 2.38, 2.8, 0.22, 0.04);
      g.fillStyle = ink('#2e2422'); D.rect(g, -1.1, 0, 0.36, 0.24, 0.04); D.rect(g, 0.74, 0, 0.36, 0.24, 0.04);
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.rect(g, -1.62, 2.76, 3.24, 0.16, 0.07); }
    }, { w: 3.6, h: 3.05, name: 'torii' }), hx + 3.4, hz - 0.4, { ...G('home'), yaw: 0.3, layer: 'buildings' });
    if (isWinter) {
      place(bareTreePiece(r, 4.4, 5.8, { berries: C.persimmon }), htx, htz, { ...G('home'), sway: 0.35, layer: 'trees' });
    } else if (isSpring) {
      place([crown(r, 4.6, 6), paintCrown({ leaf: '#f3b2c6', accents: ['#fcd7e3', '#e58aa8'], bark: '#5a3a2e' })], htx, htz, { ...G('home'), sway: 0.6, slotted: true, layer: 'trees' });
    } else if (isSummer) {
      place([crown(r, 4.6, 6), paintCrown({ leaf: '#4c8845', accents: ['#3a7236', '#6da858'] })], htx, htz, { ...G('home'), sway: 0.6, slotted: true, layer: 'trees' });
    } else {
      // Autumn: persimmons ripe on the farmhouse tree
      place([crown(r, 4.6, 6), paintCrown({ leaf: '#8a9446', accents: ['#6f7e3c', '#b4a248'], fruit: C.persimmon })], htx, htz, { ...G('home'), sway: 0.6, slotted: true, layer: 'trees' });
    }
    place(P2.drawnPiece((g, ink) => {
      g.fillStyle = ink(C.bark); D.rect(g, -0.1, 0, 0.2, 2.2); D.rect(g, -0.95, 1.3, 1.9, 0.18);
      g.fillStyle = ink('#3d6aa8'); D.poly(g, [[-0.55, 0.6], [0.55, 0.6], [0.42, 1.5], [-0.42, 1.5]]);
      g.fillStyle = ink('#f1dcb8'); D.ell(g, 0, 1.85, 0.32, 0.3);
      g.fillStyle = ink(C.thatch); D.poly(g, [[-0.85, 2.0], [0.85, 2.0], [0, 2.5]]);
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.poly(g, [[-0.78, 2.06], [0.78, 2.06], [0, 2.54]]); }
      g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.11, 1.86, 0.04, 0.05); D.ell(g, 0.11, 1.86, 0.04, 0.05); D.rect(g, -0.1, 1.72, 0.2, 0.03);
      g.fillStyle = ink(C.vermilion, 'print'); D.rect(g, -0.55, 0.95, 1.1, 0.12);
    }, { w: 2.0, h: 2.65, name: 'scarecrow' }), hx + 6.2, hz + 1.2, { ...G('home'), yaw: -0.3, sway: 0.2, layer: 'buildings' });
    // Seasonal yard/field prop at Home: summer sunflowers, autumn harvested rice rack, winter snowman
    if (isSummer) {
      place(sunflowerPiece(), hx - 3.3, hz + 1.1, { ...G('home'), yaw: 0.15, sway: 0.45, layer: 'props' });
      place(sunflowerPiece(), hx + 4.8, hz + 1.8, { ...G('home'), yaw: -0.2, sway: 0.45, layer: 'props' });
    } else if (isAutumn) {
      place(riceRackPiece(), hx + 4.6, hz + 1.9, { ...G('home'), yaw: -0.18, layer: 'props' });
    } else if (isWinter) {
      place(snowmanPiece(), hx - 3.2, hz + 1.1, { ...G('home'), yaw: 0.18, layer: 'props' });
    }
    if (tsunagi) {
      /* Tsunagi waving hello (her "001-wave" cut-out: NO outfits and nothing drawn over her picture). */
      tsunagiPiece = buildTsunagiPosePiece(S, L, tsunagi, TSUNAGI_FOOT, 5);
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
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.rect(g, -1.85, 4.1, 3.7, 0.22, 0.09); D.poly(g, [[-2.42, 3.24], [2.42, 3.24], [2.15, 3.52], [-2.15, 3.52]]); }
    }, { w: 5.2, h: 4.55, name: 'kura library' }), ...LM('library'), { ...G('library'), yaw: 0.08, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // an open book cart: shelves with books, two fat wheels
      g.fillStyle = ink('#9c6a3c'); D.rect(g, -1.1, 0.3, 2.2, 1.5, 0.06);
      g.fillStyle = ink('#6b4526', 'print'); D.rect(g, -1.0, 0.95, 2.0, 0.08);
      const sp = ['#5a73e0', '#c9452e', '#f2b544', '#3fa6a0', '#e8732c', '#7e6bbb', '#c9452e']; for (let k = 0; k < 7; k++) { g.fillStyle = ink(sp[k], 'print'); D.rect(g, -0.95 + k * 0.27, 1.05, 0.22, 0.6 - (k % 2) * 0.12, 0.03); D.rect(g, -0.95 + k * 0.27, 0.38, 0.22, 0.5 - (k % 3) * 0.08, 0.03); }
      g.fillStyle = ink('#3b2a20'); D.ell(g, -0.75, 0.3, 0.3, 0.3); D.ell(g, 0.75, 0.3, 0.3, 0.3);
    }, { w: 2.5, h: 1.9, name: 'book cart' }), lx + 3.4, lz + 0.2, { ...G('library'), yaw: -0.4, layer: 'buildings' });
    place(P2.drawnPiece((g, ink) => {   // a stack of big books
      const cs = ['#c9452e', '#3fa6a0', '#f2b544', '#5a73e0']; for (let k = 0; k < 4; k++) { g.fillStyle = ink(cs[k]); D.rect(g, -0.7 + (k % 2) * 0.12, k * 0.32, 1.4, 0.32, 0.05); g.fillStyle = ink('#f6ecd4', 'print'); D.rect(g, -0.6 + (k % 2) * 0.12, k * 0.32 + 0.08, 1.2, 0.07); }
    }, { w: 1.7, h: 1.4, name: 'books' }), lx - 3.4, lz + 0.6, { ...G('library'), yaw: 0.4, layer: 'props' });
    if (isWinter) {
      place(bareTreePiece(r, 4.2, 6.0, { bark: '#7a5534' }), lx - 5.8, lz - 0.6, { ...G('library'), sway: 0.35, layer: 'trees' });
    } else {
      const ginkgoPaint = isAutumn
        ? paintCrown({ leaf: '#f0be34', accents: ['#fae06b', '#d99622'], bark: '#7a5534' })
        : isSummer
          ? paintCrown({ leaf: '#4d8a45', accents: ['#3a7236', '#72ab58'], bark: '#7a5534' })
          : paintCrown({ leaf: '#8ebe56', accents: ['#aed474', '#6f9e44'], bark: '#7a5534' });
      place([crown(r, 4.4, 6.4), ginkgoPaint], lx - 5.8, lz - 0.6, { ...G('library'), sway: 0.6, slotted: true, layer: 'trees' });
    }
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
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.rect(g, -2.06, 3.44, 4.12, 0.22, 0.09); }
    }, { w: 4.8, h: 3.75, name: 'yatai stall' }), ...LM('arcade'), { ...G('arcade'), yaw: -0.1, layer: 'buildings' });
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
    if (isWinter) {
      place(bareTreePiece(r, 4.4, 5.8), rx + 4.6, rz - 2.6, { ...G('rivers'), sway: 0.4, layer: 'trees' });
    } else {
      const wTop = isAutumn ? '#d8b454' : isSummer ? '#6ea655' : '#a7c47a';
      const wBot = isAutumn ? '#9e7c36' : isSummer ? '#3e7838' : '#6f9a55';
      const wAcc = isAutumn ? '#ebd074' : isSummer ? '#90c66c' : '#c7dd8e';
      place([P2.roughen(P2.shape.radial(r, { cx: 0, cy: 3.6, rx: 2.4, ry: 2.6, lobes: 9, depth: 0.2, stalk: { w: 0.55, base: 0 } }), r), (P) => {
        const { box, r: rr } = P; P.gradient(wTop, wBot, 0.6); P.felt(0.9);
        P.layer((g) => { P2.fillLimb(g, 0, box.y0, 0.1, box.y0 + 2, 0, box.y0 + 3.4, 0.5, 0.2); }, C.bark, { lip: 0.7 });
        P.layer((g) => { for (let k = 0; k < 16; k++) { const x = box.x0 + box.w * (0.1 + 0.8 * rr()), y = box.y0 + box.h * (0.4 + 0.5 * rr()); g.fillStyle = k % 3 ? wAcc : wBot; P2.fillLeaf(g, x, y, box.h * 0.32, -Math.PI / 2 + (rr() - 0.5) * 0.5, 0.16); } }, wAcc, { lip: 0.6 });
        P.innerShade('#2a3a18', { alpha: 0.3, blurPx: 8 });
      }], rx + 4.6, rz - 2.6, { ...G('rivers'), sway: 0.8, slotted: true, layer: 'trees' });
    }
    const iris = () => P2.drawnPiece((g, ink) => {
      const stemCol = isWinter ? '#8e969e' : isAutumn ? '#a88c48' : isSummer ? '#3f7e3c' : '#5e8a52';
      g.fillStyle = ink(stemCol); for (const [x0, a] of [[-0.35, -0.3], [-0.1, 0.05], [0.15, 0.25], [0.4, 0.4]]) D.poly(g, [[x0 - 0.09, 0], [x0 + 0.09, 0], [x0 + Math.sin(a) * 1.4 + 0.04, 1.5], [x0 + Math.sin(a) * 1.4 - 0.04, 1.5]]);
      if (!isWinter) {
        const bloom = isAutumn ? '#d9a448' : isSummer ? '#5674e2' : C.iris;
        g.fillStyle = ink(bloom); D.ell(g, -0.25, 1.35, 0.2, 0.15); D.ell(g, 0.35, 1.55, 0.2, 0.15);
        g.fillStyle = ink('#f2cf45', 'print'); D.ell(g, -0.25, 1.33, 0.05, 0.04); D.ell(g, 0.35, 1.53, 0.05, 0.04);
      } else {
        g.fillStyle = ink('#faf8f4'); D.ell(g, -0.22, 1.48, 0.16, 0.08); D.ell(g, 0.34, 1.5, 0.16, 0.08);
      }
    }, { w: 1.4, h: 1.8, name: 'iris' });
    place(iris(), rx - 4.4, rz - 1.4, { ...G('rivers'), sway: 0.9, live: true, layer: 'water' });   /* live: they sway over the cached world */
    place(iris(), rx + 3.8, rz + 1.6, { ...G('rivers'), sway: 0.9, live: true, layer: 'water' });
    place([mound(r, 2.6, 1.0, 9, 0.3), paintBush({ leaf: isWinter ? '#7d8c84' : isAutumn ? '#a8843e' : isSummer ? '#4c8c42' : '#7f9a4a', flowers: 0, snow: isWinter })], rx - 5.2, rz + 0.8, { ...G('rivers'), sway: 0.5, layer: 'water' });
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
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.ell(g, 0, 3.46, 0.88, 0.2); D.rect(g, -1.76, 2.3, 3.52, 0.14, 0.06); }
    }, { w: 3.7, h: 3.75, name: 'observatory hut' }), ...LM('discovery'), { ...G('discovery'), layer: 'buildings' });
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
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.poly(g, [[-1.38, 4.7], [1.38, 4.7], [0.65, 5.15], [-0.65, 5.15]]); }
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
      if (isWinter) { g.fillStyle = ink('#faf8f4'); D.rect(g, -1.46, 2.6, 2.92, 0.12, 0.05); }
    }, { w: 3.0, h: 2.8, name: 'map board' }), mx + 2.6, mz + 0.2, { ...G('map'), yaw: -0.25, layer: 'buildings' });
    place([crown(r, 4.2, 5.4, 0.36), paintCrown({ leaf: isWinter ? '#486852' : '#4f7a4a', accents: isWinter ? ['#dce6ef', '#3f6b4c'] : ['#3f6b4c', '#6f9a5a'], bark: '#5a3a24', leaves: 14 })], mx - 5.2, mz + 0.2, { ...G('map'), sway: 0.4, slotted: true, layer: 'trees' });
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
      for (let k = 0; k < n; k++) { const p = near[Math.round((k + 0.5) / n * (near.length - 1))]; if (!p) continue; place([mound(r, between(1.7, 2.1), between(0.5, 0.62), 4, 0.1), paintRock('#c3bba9', { snow: isWinter })], p[0] + (r() - 0.5) * 0.2, p[1], { group: 'stones', layer: 'water' }); }
    };
    L.crossZ.forEach((z, i) => { const [cx, cz] = nodeAt(L, 'x' + i); for (const p of paths) if (p.a === 'x' + i || p.b === 'x' + i) stonesOn(p.pts, cx, cz, 2, 3.0); });
    const [px, pz] = L.at.rivers; for (const p of paths) if (p.a === 'rivers' || p.b === 'rivers') stonesOn(p.pts, px, pz, 3, 4.6);
  });

  // ---- 5. the fill: groups of different pieces where the page is free, woods where a slow noise is high -------------
  let fillSlices = [];
  add(() => {
    r = P2.rng(231);
    const used = {}, CAP = { scarecrow: 1, heron: 2, jizo: 2, sunflower: 2 };
    const K = {
      tree: () => {
        if (isWinter) return bareTreePiece(r, between(3.9, 4.6), between(5.2, 6.1));
        if (isAutumn) {
          const maple = pick([
            ['#d8462f', '#f07834', '#9e281d'],
            ['#e5762b', '#f5ad3b', '#b54622'],
            ['#ebad2e', '#f9d562', '#bd7d22'],
          ]);
          return [crown(r, between(4, 4.8), between(5.4, 6.4)), paintCrown({ leaf: maple[0], accents: [maple[1], maple[2]], bark: '#5a3a2e' })];
        }
        if (isSummer) return [crown(r, between(4, 4.8), between(5.4, 6.4)), paintCrown({ leaf: pick(['#44823f', '#4f8c46', '#3c7638']), accents: [pick(['#346a31', '#65a250']), pick(['#7db864', '#2e5e2b'])] })];
        return [crown(r, between(4, 4.8), between(5.4, 6.4)), paintCrown({ leaf: pick([C.leaf, '#88a85e', '#6f9a5a']), accents: [pick(['#5e8a52', '#9cbb6c']), pick(['#c7dd8e', '#4f7a4a'])] })];
      },
      sakura: () => {
        if (isWinter) return bareTreePiece(r, between(4.0, 4.7), between(4.9, 5.8), { bark: '#5a3a2e' });
        if (isAutumn) return [crown(r, between(4.2, 5), between(5, 6)), paintCrown({ leaf: '#d94832', accents: ['#f28238', '#a62c22'], bark: '#5a3a2e' })];
        if (isSummer) return [crown(r, between(4.2, 5), between(5, 6)), paintCrown({ leaf: '#488844', accents: ['#6ab05a', '#356c34'], bark: '#5a3a2e' })];
        return [crown(r, between(4.2, 5), between(5, 6)), paintCrown({ leaf: '#f2adc2', accents: ['#fcd6e2', '#e486a4'], bark: '#5a3a2e' })];
      },
      cedar: () => {
        const h = between(5.5, 7);
        const col = isSummer ? pick(['#396432', '#44723a']) : isWinter ? pick(['#48624e', '#526b56']) : pick([C.cedar, '#5a7238']);
        return [cedarShape(r, h * 0.42, h), paintCedar(col, { snow: isWinter })];
      },
      bush: () => {
        const w = between(3, 4);
        if (isWinter) return [mound(r, w, w * 0.5, 8, 0.2), paintBush({ leaf: pick(['#788982', '#83928c']), flowers: 0, snow: true })];
        if (isAutumn) return [mound(r, w, w * 0.5, 8, 0.2), paintBush({ leaf: pick(['#b86e34', '#c98c38', '#987c3c']), flowers: pick([0, 4]), dots: [['#e55632', '#f2b544']] })];
        if (isSummer) return [mound(r, w, w * 0.5, 8, 0.2), paintBush({ leaf: pick(['#45853f', '#529248', '#3c7838']), flowers: pick([0, 6, 8]), dots: pick([['#5674e2', '#b388eb'], ['#ffca28', '#fff2b2']]) })];
        return [mound(r, w, w * 0.5, 8, 0.2), paintBush({ leaf: pick(['#6f9a5a', '#7f9a4a', '#5e8a52']), flowers: pick([0, 5, 7]), dots: pick([['#f5b5c8', C.cream], ['#f2cf45', C.cream], ['#e58fab', C.cream]]) })];
      },
      rock: () => { const w = between(2.2, 3); return [mound(r, w, w * 0.5, 4, 0.1), paintRock(C.stone, { snow: isWinter })]; },
      nanohana: () => {
        if (isWinter) return [mound(r, between(2.4, 3.0), 0.95, 9, 0.25), paintBush({ leaf: '#8a9892', flowers: 0, snow: true })];
        if (isAutumn) return [mound(r, between(2.6, 3.2), 1.1, 11, 0.3), paintBush({ leaf: '#a87d38', flowers: 8, dots: ['#e04e30', '#f4b93e'] })];
        if (isSummer) return [mound(r, between(2.6, 3.2), 1.15, 11, 0.3), paintBush({ leaf: '#468840', flowers: 9, dots: ['#5874e6', '#9a6ee2'] })];
        return [mound(r, between(2.6, 3.2), 1.1, 11, 0.3), paintBush({ leaf: '#7e9a4a', flowers: 10, dots: ['#f2cf45', '#f7dd6a'] })];
      },
      sunflower: () => sunflowerPiece(),
      jizo: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#a8a39a'); D.rect(g, -0.4, 0, 0.8, 0.25, 0.05); D.ell(g, 0, 0.75, 0.36, 0.5); D.ell(g, 0, 1.35, 0.26, 0.26); g.fillStyle = ink(C.vermilion); D.poly(g, [[-0.32, 1.05], [0.32, 1.05], [0.22, 0.7], [-0.22, 0.7]]); if (isWinter) { g.fillStyle = ink('#faf8f4'); D.ell(g, 0, 1.58, 0.22, 0.09); } g.fillStyle = ink('#5a5048', 'print'); D.rect(g, -0.12, 1.37, 0.08, 0.025); D.rect(g, 0.04, 1.37, 0.08, 0.025); }, { w: 0.9, h: 1.7, name: 'jizo' }),
      heron: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#f4efe4'); D.ell(g, 0, 0.95, 0.45, 0.28, -0.2); D.rect(g, 0.25, 1.0, 0.12, 0.6, 0.05); D.ell(g, 0.36, 1.62, 0.15, 0.12); g.fillStyle = ink(C.gold); D.poly(g, [[0.48, 1.65], [0.85, 1.6], [0.48, 1.56]]); g.fillStyle = ink('#3a3530'); D.rect(g, -0.05, 0, 0.06, 0.75); D.rect(g, 0.12, 0, 0.06, 0.75); g.fillStyle = ink('#2e2422', 'print'); D.ell(g, 0.4, 1.66, 0.03, 0.03); }, { w: 1.4, h: 1.85, name: 'heron' }),
    };
    const treePool = isSpring ? ['sakura', 'sakura', 'tree', 'cedar'] : ['tree', 'tree', 'sakura', 'cedar'];
    const kinds = isSummer ? ['bush', 'rock', 'nanohana', 'sunflower', 'jizo', 'heron'] : ['bush', 'rock', 'nanohana', 'bush', 'jizo', 'heron'];
    const pieces = [];
    const fillJobs = [];
    for (let gz = S.zTop + 7; gz <= S.zBot - 1; gz += 3.4) {
      const half = S.halfAt(gz) + 1;
      for (let gx = -half; gx <= half; gx += 3.6) {
        const x = gx + (r() - 0.5) * 2.4, z = gz + (r() - 0.5) * 2.2;
        if (z < L.peaks.z + 8 || !freeSpot(L, x, z, 0.3) || inPaddy(x, z, 0.8) || pieces.some(([a, b]) => Math.hypot(x - a, z - b) < 3.2)) continue;
        /* 26 Nov 2026: keep the ground round Tsunagi clear (she stands at home + (1.0, 0.6)); a fill tree there made her look
           as if she were sitting on top of it, in every season */
        if (Math.hypot(x - (L.at.home[0] + 1.0), z - (L.at.home[1] + 0.6)) < 5.2) continue;
        const lush = 0.5 + 0.3 * Math.sin(x * 0.17 + 1.1) * Math.sin(z * 0.19 + 0.3) + 0.2 * Math.sin(x * 0.31 + z * 0.23);
        if (lush < 0.2) continue;
        pieces.push([x, z]);
        if (lush > 0.62) {
          const k = pick(treePool);
          const slotted = !isWinter && k !== 'cedar';
          fillJobs.push(() => place(K[k](), x, z, { sway: isWinter ? 0.35 : 0.7, slotted, layer: 'trees' }));
          continue;
        }
        const n = 1 + Math.floor(r() * 2);
        for (let i = 0; i < n; i++) {
          let k = pick(kinds); if ((used[k] || 0) >= (CAP[k] ?? 99)) k = 'bush'; used[k] = (used[k] || 0) + 1;
          const px = x + (i - (n - 1) / 2) * 2.2, pz = z + (i % 2) * 0.8;
          if (!freeSpot(L, px, pz, 0) || inPaddy(px, pz) || Math.hypot(px - (L.at.home[0] + 1.0), pz - (L.at.home[1] + 0.6)) < 3) continue;
          const yaw = (r() - 0.5) * 0.6;
          fillJobs.push(() => {
            const pc = place(K[k](), px, pz, { yaw, sway: ['bush', 'nanohana', 'sunflower'].includes(k) ? 0.5 : 0, layer: k === 'heron' ? 'water' : 'props' });
            if (k === 'nanohana' || k === 'bush') hopCands.push(pc);   // small plants that may give a little hop now and then
          });
        }
      }
    }
    // Run fill cards across 12 pre-registered slices so season switches never block a frame AND `cardsTotal` stays exact
    fillSlices = fillJobs;
  });
  for (let c = 0; c < 12; c++) {
    add(() => {
      const a = Math.floor((c * fillSlices.length) / 12), b = Math.floor(((c + 1) * fillSlices.length) / 12);
      for (let i = a; i < b; i++) fillSlices[i]();
    });
  }
  // low fillers between the groups (grass tufts, small stones, a few flowers), so the open ground is quiet, not empty
  let lowSlices = [];
  add(() => {
    r = P2.rng(251);
    const tuft = () => {
      if (isWinter) return [P2.shape.mound(r, { w: between(1.3, 1.8), h: between(0.5, 0.7), lobes: 6, depth: 0.3 }), paintBush({ leaf: '#8b9892', flowers: 0, snow: true })];
      const leafCol = isAutumn ? pick(['#b8883c', '#c69a42', '#9b7d3c']) : isSummer ? pick(['#46863e', '#55964a', '#3d7938']) : pick(['#7f9a4a', '#8fa458', '#6f9a5a']);
      const dots = isAutumn ? ['#df5232', '#f2b93e'] : isSummer ? ['#ffca28', '#647ee6'] : ['#f4b4c8', '#f2cf45'];
      return [P2.shape.mound(r, { w: between(1.3, 1.8), h: between(0.6, 0.8), lobes: 7, depth: 0.42 }), paintBush({ leaf: leafCol, flowers: pick([0, 0, 3]), dots })];
    };
    const pebble = () => [mound(r, between(1.0, 1.4), between(0.4, 0.55), 4, 0.1), paintRock(pick([C.stone, '#c3b49a']), { snow: isWinter })];
    const taken = S.pieces.map((p) => [p.x, p.z]);
    const lowJobs = [];
    for (let gz = L.peaks.z + 8; gz <= S.zBot - 0.5; gz += 2.3) {
      const half = S.halfAt(gz);
      for (let gx = -half; gx <= half; gx += 2.6) {
        const x = gx + (r() - 0.5) * 1.8, z = gz + (r() - 0.5) * 1.6;
        if (r() < 0.45 || !freeSpot(L, x, z, -0.6) || inPaddy(x, z, 0.3) || taken.some(([a, b]) => Math.hypot(x - a, z - b) < 1.9)) continue;
        taken.push([x, z]);
        const isTuft = r() < 0.75, yaw = (r() - 0.5) * 0.6;
        lowJobs.push(() => {
          const pc = place(isTuft ? tuft() : pebble(), x, z, { yaw, sway: 0.4, layer: 'props' });
          if (isTuft) hopCands.push(pc);
        });
      }
    }
    lowSlices = lowJobs;
  });
  for (let c = 0; c < 8; c++) {
    add(() => {
      const a = Math.floor((c * lowSlices.length) / 8), b = Math.floor(((c + 1) * lowSlices.length) / 8);
      for (let i = a; i < b; i++) lowSlices[i]();
    });
  }
  // big blurred pieces overlapping the near edge sell the miniature scale
  add(() => {
    r = P2.rng(241); const z = S.zBot + 2.2, half = S.halfAt(z);
    for (const [fx, kind] of [[-0.78, 'cedar'], [-0.32, 'bush'], [0.36, 'bush'], [0.82, 'tree']]) {
      const x = fx * half;
      if (kind === 'cedar') place([cedarShape(r, 3.2, 7.5), paintCedar(isSummer ? '#386230' : '#4f6a36', { snow: isWinter })], x, z, { sway: 0.3, layer: 'trees' });
      else if (kind === 'tree') {
        if (isWinter) place(bareTreePiece(r, 4.8, 6.2), x, z, { sway: 0.3, layer: 'trees' });
        else if (isAutumn) place([crown(r, 5, 6.6), paintCrown({ leaf: '#d94830', accents: ['#f28436', '#a82c22'] })], x, z, { sway: 0.5, slotted: true, layer: 'trees' });
        else if (isSpring) place([crown(r, 5, 6.6), paintCrown({ leaf: '#f2adc2', accents: ['#fcd6e2', '#e486a4'], bark: '#5a3a2e' })], x, z, { sway: 0.5, slotted: true, layer: 'trees' });
        else place([crown(r, 5, 6.6), paintCrown({ leaf: '#45843e', accents: ['#356e32', '#78b460'] })], x, z, { sway: 0.5, slotted: true, layer: 'trees' });
      } else {
        const bLeaf = isWinter ? '#7d8c86' : isAutumn ? '#b86c34' : isSummer ? '#45843e' : '#5e8a52';
        const bDots = isAutumn ? ['#e24e30', '#f4b93e'] : isSummer ? ['#ffca28', '#5e7ce2'] : ['#f5b5c8', C.cream];
        place([mound(r, 5.2, 2.2, 8, 0.2), paintBush({ leaf: bLeaf, flowers: 6, dots: bDots, snow: isWinter })], x, z + 0.6, { sway: 0.4, layer: 'props' });
      }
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
    const trees = S.pieces.filter((p) => (p.slotted || p.layer === 'trees') && p.z > L.peaks.z + 7 && p.z < S.zBot - 3);
    for (let k = 0, n = Math.min(4, trees.length); k < n; k++) {
      const t = trees[Math.floor(((k + 0.5) / n) * trees.length)];
      const side = k % 2 ? 1 : -1;
      place(sparrow(k % 2 ? '#9a6a44' : '#7f5a3c'), t.x + side * between(1.6, 2.2), t.z + 0.6, { yaw: side * 0.3, seed: 700 + k, layer: 'props' });
    }
  });

  // ---- 7. Gama-chan: a paper puppet seen from three sides, the world's guide -----------------------------------------
  // front (coming toward you), back (walking away), side (walking left or right; mirrored for left); two striding legs.
  // 25 Nov 2026: Gama-chan wears a tiny seasonal touch baked into his own card (spring sakura petal on head, summer straw
  // hat, autumn maple leaf in hand, winter scarf & knit hat). Tsunagi never wears outfits.
  const outfit = isSummer ? 'straw-hat' : isWinter ? 'scarf-hat' : isAutumn ? 'maple-leaf' : 'petal';
  const gama = { bodies: {}, body: null, legs: [], outfit, view: 'front', want: 'front', wantT: 0, x: 0, z: 0, hopY: 0, face: 1, flip: 1, walked: 0, gait: 0, step: 0.55 };
  add(() => {
    const leaf = (g, ink, x0, y0) => { g.fillStyle = ink('#8cc35c'); D.poly(g, [[x0 - 0.05, y0], [x0 + 0.1, y0 + 0.02], [x0 + 0.62, y0 + 0.44], [x0 + 0.18, y0 + 0.37]]); g.fillStyle = ink('#5e8a3e', 'print'); D.rect(g, x0 + 0.05, y0 + 0.12, 0.4, 0.03); };
    const springPetal = (g, ink, x0, y0) => {
      g.fillStyle = ink('#f49ab6'); D.ell(g, x0, y0, 0.24, 0.14, 0.28);
      g.fillStyle = ink('#fde0ea', 'print'); D.ell(g, x0 - 0.04, y0 + 0.02, 0.11, 0.06, 0.28);
    };
    const strawHat = (g, ink, cx, y0) => {
      g.fillStyle = ink('#dfc058'); D.ell(g, cx, y0, 0.92, 0.17);
      g.fillStyle = ink('#f2d87c'); D.poly(g, [[cx - 0.52, y0 + 0.04], [cx + 0.52, y0 + 0.04], [cx + 0.4, y0 + 0.42], [cx - 0.4, y0 + 0.42]]);
      D.ell(g, cx, y0 + 0.42, 0.4, 0.11);
      g.fillStyle = ink(C.vermilion, 'print'); D.rect(g, cx - 0.49, y0 + 0.06, 0.98, 0.1, 0.03);
    };
    const mapleInHand = (g, ink, hx0, hy0) => {
      g.fillStyle = ink(C.bark); D.poly(g, [[hx0 - 0.08, hy0 - 0.22], [hx0 - 0.02, hy0 - 0.24], [hx0 + 0.06, hy0 + 0.04], [hx0, hy0 + 0.06]]);
      g.fillStyle = ink('#df462c');
      D.poly(g, [
        [hx0 + 0.04, hy0 - 0.02], [hx0 - 0.24, hy0 + 0.08], [hx0 - 0.1, hy0 + 0.18],
        [hx0 - 0.22, hy0 + 0.36], [hx0 - 0.02, hy0 + 0.28], [hx0 + 0.06, hy0 + 0.48],
        [hx0 + 0.14, hy0 + 0.28], [hx0 + 0.32, hy0 + 0.34], [hx0 + 0.2, hy0 + 0.16],
        [hx0 + 0.32, hy0 + 0.05],
      ]);
      g.fillStyle = ink('#f59e32', 'print'); D.ell(g, hx0 + 0.05, hy0 + 0.18, 0.06, 0.1);
    };
    const winterGear = (g, ink, cx, neckY, hatY, tailX) => {
      // Cozy red & cream winter scarf
      g.fillStyle = ink(C.vermilion); D.rect(g, cx - 0.62, neckY, 1.24, 0.2, 0.08);
      D.poly(g, [[tailX, neckY + 0.04], [tailX + 0.24, neckY + 0.04], [tailX + 0.3, neckY - 0.42], [tailX + 0.06, neckY - 0.4]]);
      g.fillStyle = ink('#f6ecd4', 'print'); D.rect(g, cx - 0.56, neckY + 0.07, 1.12, 0.045);
      // Ribbed knit beanie + white pom-pom
      g.fillStyle = ink(C.vermilion); g.beginPath(); g.ellipse(cx, hatY + 0.06, 0.56, 0.38, 0, 0, Math.PI); g.fill();
      g.fillStyle = ink('#f6ecd4'); D.rect(g, cx - 0.6, hatY, 1.2, 0.15, 0.06);
      g.fillStyle = ink('#faf8f4'); D.ell(g, cx, hatY + 0.46, 0.16, 0.15);
    };
    const cardDim = { w: 2.35, h: 3.0 };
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
      if (isSummer) strawHat(g, ink, 0, 2.32);
      else if (isWinter) winterGear(g, ink, 0, 1.32, 2.28, 0.22);
      else {
        leaf(g, ink, -0.05, 2.18);
        if (isSpring) springPetal(g, ink, -0.18, 2.34);
        if (isAutumn) mapleInHand(g, ink, 0.86, 1.18);
      }
    }, { ...cardDim, name: 'gama-chan front' });
    const back = P2.drawnPiece((g, ink) => {          // seen from behind: no face, the satchel strap across his back
      g.fillStyle = ink(C.gamaD); D.ell(g, 0.78, 0.95, 0.2, 0.32, -0.4); D.ell(g, -0.78, 0.95, 0.2, 0.32, 0.4);
      g.fillStyle = ink(C.gama); D.ell(g, 0, 0.9, 0.86, 0.78);
      g.fillStyle = ink('#5f9a4a', 'print'); for (const [x, y, rr] of [[-0.35, 1.05, 0.11], [0.28, 0.8, 0.09], [0.05, 1.25, 0.08], [-0.15, 0.55, 0.07]]) D.ell(g, x, y, rr, rr * 0.8);
      g.fillStyle = ink(C.satchel); D.poly(g, [[0.62, 1.42], [0.48, 1.52], [-0.6, 0.62], [-0.46, 0.52]]); D.rect(g, -0.74, 0.25, 0.42, 0.4, 0.08);
      g.fillStyle = ink(C.gama); D.ell(g, 0, 1.72, 0.8, 0.52);
      g.fillStyle = ink('#6ea858'); D.ell(g, -0.38, 2.12, 0.3, 0.3); D.ell(g, 0.38, 2.12, 0.3, 0.3);
      g.fillStyle = ink('#5f9a4a', 'print'); D.ell(g, -0.38, 2.08, 0.18, 0.14); D.ell(g, 0.38, 2.08, 0.18, 0.14);
      if (isSummer) strawHat(g, ink, 0, 2.32);
      else if (isWinter) winterGear(g, ink, 0, 1.32, 2.28, -0.36);
      else {
        leaf(g, ink, -0.05, 2.18);
        if (isSpring) springPetal(g, ink, -0.18, 2.34);
        if (isAutumn) mapleInHand(g, ink, 0.86, 1.18);
      }
    }, { ...cardDim, name: 'gama-chan back' });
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
      if (isSummer) strawHat(g, ink, 0.08, 2.28);
      else if (isWinter) winterGear(g, ink, 0.08, 1.3, 2.24, -0.32);
      else {
        leaf(g, ink, -0.25, 2.12);
        if (isSpring) springPetal(g, ink, 0.02, 2.32);
        if (isAutumn) mapleInHand(g, ink, 0.56, 1.15);
      }
    }, { ...cardDim, name: 'gama-chan side' });
    const opts = (seed) => ({ x: 0, z: 0, sharp: true, seed, rim: 0.04, live: true, layer: 'heroes', hiRes: 2 });
    gama.bodies = { front: S.piece(...front, opts(3)), back: S.piece(...back, opts(13)), side: S.piece(...side, opts(23)) };
    gama.body = gama.bodies.front;
    for (const v of ['back', 'side']) { gama.bodies[v].hidden = true; gama.bodies[v].rider = gama.body; }
    const leg = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.gamaD); D.rect(g, -0.13, 0.12, 0.26, 0.35, 0.08); g.fillStyle = ink('#528640'); D.ell(g, 0.05, 0.1, 0.26, 0.11); }, { w: 0.6, h: 0.5, name: 'gama leg' });
    gama.legs = [0, 1].map((i) => { const p = S.piece(...leg(), { x: 0, z: 0, sharp: true, float: true, seed: 4 + i, rim: 0.03, live: true, layer: 'heroes', hiRes: 2 }); p.rider = gama.body; return p; });
  });

  return { tasks, gama, tsunagi: tsunagiPiece, lanterns, hopCands };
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
      const lx = phase((ph + i) % 2) * Math.min(gama.step, 0.7) / 2 * gama.gait;   // a longer stride, never a split
      p.x = gama.x + ((i ? 0.32 : -0.32) + lx) * gama.flip; p.y = hop; p.flip = gama.flip;
    } else {
      p.x = gama.x + (i ? 0.34 : -0.34); p.flip = 1;
      p.y = Math.max(0, Math.sin((ph + i) * Math.PI)) * 0.16 * gama.gait + hop;   // each foot lifts in turn
    }
    p.z = gama.z + 0.06 + i * 0.02;
  });
}
