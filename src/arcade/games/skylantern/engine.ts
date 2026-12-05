// @ts-nocheck -- canvas + Web Audio engine, ported from the Sky Lantern Night preview (Dec 2026). Checked by skylantern.test.ts.
/* 🏮 Sky Lantern Night — tap the night sky over Tsukuba to release paper lanterns. Letters of one word find each other,
   join, and are sounded out (/h/ … /æ/ … /t/ … hat!), then the word becomes a picture made of stars.
   startSky(canvas, options) runs it inside any element and returns { set, destroy }.
   Options: words [[word, japanese]], audio (the app's AudioContext), getWord(text, ac) → AudioBuffer (the voice pack),
   sound, ambient, phonics, japanese, surprises ('off' | 'normal' | 'often'), tv, reducedMotion, volume, base,
   onWord(word, count), onFirstTap(). */
import { skyTonight, altAz, raDec } from './realsky';
import { STARS, LINES } from './realsky-data';

export function startSky(cv, opts = {}) {
/* ================= basics ================= */
const X = cv.getContext('2d');
const OPT = { base: '/', sound: true, ambient: true, realSky: true, dusk: true, tilt: false, phonics: false, japanese: true, surprises: 'normal', tv: false, reducedMotion: false, volume: 0.9, ...opts };
let RM = !!OPT.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
let alive = true, rafId = 0; const timers = new Set(), ambNodes = [];
const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; };
const TVS = () => (OPT.tv ? 1.3 : 1);
const SUR = () => ({ off: 0, normal: 1, often: 2 }[OPT.surprises] ?? 1);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const easeInOut = (t) => t * t * (3 - 2 * t);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
let W = 0, H = 0, DPR = 1, Q = 1, T = 0, K = 1;          // size, pixel ratio, quality, time, scale
let L = {};                                              // pre-rendered layers
let stars = [], clouds = [], windows = [], sasa = [], beacons = [], spots = [], townX = 0;
let lanterns = [], sparks = [], ripples = [], meteors = [];
let wash = 0, nextMeteor = 9, px = 0, pxTarget = 0, py = 0, pyTarget = 0, tapped = false;
/* 6 Dec 2026: room at the edges for real depth when the tablet tilts. Every wide layer is W + 2·MG and drawn at −MG;
   GAIN is how far each depth moves per unit of tilt (stars least, the town most), like looking through a window. */
const MG = 130, GAIN = { star: 11, milky: 13, moon: 12, cloud: 18, far: 30, town: 55, vy: 20 };
/* 🌙 tonight's real sky: 8 pm over Tsukuba, looking north toward Mt. Tsukuba (worked out once, when the sky opens) */
let SKY = null, realLines = [], realMoon = null, PROJ = null, MW = null, realMW = false;
/* 🌌 the real Milky Way: a whole-sky map made from ESA's Gaia DR3 survey (scripts/colab/milkyway_gaia.py), RA across, Dec down */
function loadMilkyWay() {
  /* 6 Dec 2026: Renjith preferred the soft painted band, so the Gaia map is off. Pass gaiaMW: true to bring it back. */
  if (MW || OPT.realSky === false || OPT.gaiaMW !== true) return; MW = 'loading';
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => { try { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0); MW = { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data }; if (alive) buildMilky(); } catch (e) { MW = null; } };
  img.onerror = () => { MW = null; };
  img.src = OPT.milkyWay || `${OPT.base}sky/milkyway.webp`;
}
/** paint the part of the Milky Way that is above Mt. Tsukuba at 8 pm tonight, at half size (it is a soft glow) */
function buildMilky() {
  if (!MW || MW === 'loading' || !PROJ || !SKY) return;
  const { hz, ppd } = PROJ, cw = Math.ceil((W + 2 * MG) / 2), ch = Math.ceil((H + 80) / 2);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'), im = g.createImageData(cw, ch), o = im.data;
  const val = new Float32Array(cw * ch), tint = new Float32Array(cw * ch * 3);
  for (let y = 0; y < ch; y++) {
    const alt = (hz - (y * 2 - 40)) / ppd; if (alt < -1) continue;
    const fadeH = clamp(alt / 14, 0, 1), fh = fadeH * fadeH * (3 - 2 * fadeH);          // haze near the horizon
    for (let x = 0; x < cw; x++) {
      const az = (OPT.viewAz || 0) + ((x * 2 - MG) - W / 2) / ppd;
      const [ra, dec] = raDec(alt, az, SKY.lst);
      const u = Math.min(MW.w - 1, Math.floor(ra / 360 * MW.w)), v = Math.min(MW.h - 1, Math.max(0, Math.floor((90 - dec) / 180 * MW.h))), k = (v * MW.w + u) * 4;
      const r = MW.d[k], gg = MW.d[k + 1], b = MW.d[k + 2], m = Math.max(r, gg, b), i = y * cw + x;
      val[i] = (m / 255) * fh; if (m < 3) continue;
      tint[i * 3] = r / m; tint[i * 3 + 1] = gg / m; tint[i * 3 + 2] = b / m;
    }
  }
  /* 🎚️ a mix of both (6 Dec 2026): Gaia's true shape and place, with the brightness and colours of the old painted band.
     Auto-exposure: the brightest part in view is as bright as the painted band, so a faint winter Milky Way still glows. */
  const sorted = Array.from(val).filter(v => v > 0.004).sort((p, q) => p - q);
  const top = sorted.length ? sorted[Math.floor(sorted.length * 0.985)] : 1, gain = clamp(0.92 / Math.max(top, 0.02), 1, 6);
  const LAV = [205, 190, 255], BLUE = [160, 176, 255], WARM = [255, 222, 200];          // the painted band's colours
  for (let i = 0; i < val.length; i++) {
    const v = Math.pow(clamp((val[i] * gain - 0.1) / 0.9, 0, 1), 1.55); if (v < 0.012) continue;   // the bright band glows, faint haze stays faint
    const pal = v < 0.5 ? BLUE.map((c0, j) => c0 + (LAV[j] - c0) * (v / 0.5)) : LAV.map((c0, j) => c0 + (WARM[j] - c0) * ((v - 0.5) / 0.5));
    const j = i * 4;
    for (let ch2 = 0; ch2 < 3; ch2++) o[j + ch2] = Math.min(255, pal[ch2] * 0.6 + tint[i * 3 + ch2] * 255 * 0.4);
    o[j + 3] = Math.min(205, v * 205);
  }
  g.putImageData(im, 0, 0);
  const soft = document.createElement('canvas'); soft.width = cw; soft.height = ch; const sg = soft.getContext('2d');   // soft, like the painted band
  sg.filter = 'blur(2px)'; sg.drawImage(c, 0, 0); sg.filter = 'none'; sg.globalAlpha = 0.45; sg.drawImage(c, 0, 0);
  L.milky = soft; realMW = true;
  /* the river of faint stars: star dust whose density follows the Gaia map, so the band is made of stars, not fog */
  stars = stars.filter(st => !st.dust);
  const want = Math.round(clamp(W * H / 260, 1200, 4200));
  for (let n = 0, tries = 0; n < want && tries < want * 40; tries++) {
    const x = Math.random() * cw, y = Math.random() * ch, k = ((y | 0) * cw + (x | 0)) * 4, a = o[k + 3] / 205;
    if (Math.random() > a * a * 1.6 + 0.004) continue;
    n++;
    stars.push({ x: x * 2 - MG, y: y * 2 - 40, r: rnd(0.28, 0.62) + a * 0.25, a: rnd(0.25, 0.65) * (0.5 + a), f: rnd(0.3, 1.4), p: rnd(0, 6.28),
      c: S.star[o[k + 2] > o[k] ? 0 : (o[k] > o[k + 2] + 20 ? 2 : 1)], b: 0, d: 1, born: 0, dust: true });
  }
}
const nightAt = () => (OPT.dusk === false ? 1 : RM ? clamp(T / 3, 0, 1) : easeInOut(clamp((T - 0.6) / 18, 0, 1)));   // 0 = sunset, 1 = night

/* ================= small cached sprites ================= */
function radial(size, stops) {
  const c = mk(size, size), g = c.getContext('2d'), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
}
const S = {
  glow: radial(256, [[0, 'rgba(255,214,150,.85)'], [0.22, 'rgba(255,170,90,.42)'], [0.55, 'rgba(255,118,56,.12)'], [1, 'rgba(255,90,40,0)']]),
  core: radial(128, [[0, 'rgba(255,250,225,1)'], [0.35, 'rgba(255,220,140,.55)'], [1, 'rgba(255,170,80,0)']]),
  spark: radial(32, [[0, 'rgba(255,244,210,1)'], [0.4, 'rgba(255,196,110,.6)'], [1, 'rgba(255,150,60,0)']]),
  win: radial(64, [[0, 'rgba(255,200,120,.55)'], [1, 'rgba(255,170,90,0)']]),
  star: ['#d6deff', '#ffffff', '#fff0d2', '#ffd6ac'].map(c => radial(32, [[0, c], [0.18, c], [0.5, c.replace('#', '#') + '55'], [1, c + '00']])),
};
S.flame = (() => {                                       // a small teardrop flame
  const c = mk(40, 64), g = c.getContext('2d');
  const gr = g.createRadialGradient(20, 46, 1, 20, 40, 30);
  gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.3, '#ffe08a'); gr.addColorStop(0.7, 'rgba(255,140,40,.85)'); gr.addColorStop(1, 'rgba(255,90,20,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(20, 2); g.bezierCurveTo(30, 22, 36, 38, 34, 48); g.bezierCurveTo(32, 60, 8, 60, 6, 48); g.bezierCurveTo(4, 38, 10, 22, 20, 2); g.fill();
  return c;
})();
S.fiber = (() => {                                       // washi paper fibres
  const c = mk(180, 180), g = c.getContext('2d');
  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * 180, y = Math.random() * 180, a = Math.random() * Math.PI, l = rnd(3, 15);
    g.strokeStyle = `rgba(120,64,26,${rnd(0.07, 0.24).toFixed(2)})`; g.lineWidth = rnd(0.3, 0.9);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(110,60,20,${rnd(0.05, 0.18).toFixed(2)})`; g.fillRect(Math.random() * 180, Math.random() * 180, rnd(0.5, 1.4), rnd(0.5, 1.4)); }
  return c;
})();

/* ================= the world, drawn once per size ================= */
function build() {
  const rect = cv.getBoundingClientRect(); W = Math.max(200, Math.round(rect.width || cv.clientWidth || 800)); H = Math.max(200, Math.round(rect.height || cv.clientHeight || 600));
  DPR = Math.min((typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1, 2) * Q;
  K = clamp(Math.min(W, H) / 800, 0.55, 1.45);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  const layer = (w, h, draw) => { const c = mk(w * DPR, h * DPR), g = c.getContext('2d'); g.scale(DPR, DPR); draw(g); return c; };

  L.sky = layer(W, H, g => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#060719'); gr.addColorStop(0.38, '#121139'); gr.addColorStop(0.66, '#231a52'); gr.addColorStop(0.86, '#3d2560'); gr.addColorStop(1, '#5c335c');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const hz = g.createRadialGradient(W * 0.64, H * 0.95, 0, W * 0.64, H * 0.95, Math.max(W, H) * 0.6);
    hz.addColorStop(0, 'rgba(255,150,110,.16)'); hz.addColorStop(0.5, 'rgba(180,90,140,.06)'); hz.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hz; g.fillRect(0, 0, W, H);
  });

  realMW = false;
  L.milky = layer(W + 2 * MG, H + 80, g => {                 // a diagonal band of dust, colour and dark rifts
    g.translate((W + 2 * MG) / 2, (H + 80) / 2); g.rotate(-0.52);
    const len = Math.hypot(W, H) * 0.62, band = Math.min(W, H) * 0.16;
    g.globalCompositeOperation = 'lighter';
    const cols = ['120,110,220', '170,120,210', '110,150,230', '220,150,190'];
    for (let i = 0; i < 70; i++) {
      const x = rnd(-len, len), y = gauss() * band * 0.7, r = rnd(band * 0.5, band * 1.6);
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${cols[i % 4]},${rnd(0.018, 0.045).toFixed(3)})`); gr.addColorStop(1, `rgba(${cols[i % 4]},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 2600; i++) {
      const x = rnd(-len, len), y = gauss() * band * 0.55, a = rnd(0.15, 0.7) * (1 - Math.abs(y) / (band * 1.4));
      g.fillStyle = `rgba(235,232,255,${clamp(a, 0, 1).toFixed(2)})`; const s = Math.random() < 0.9 ? 0.6 : 1.1; g.fillRect(x, y, s, s);
    }
    g.globalCompositeOperation = 'destination-out';      // dark rifts make it read as a real galaxy
    for (let i = 0; i < 22; i++) {
      const x = rnd(-len * 0.8, len * 0.8), y = gauss() * band * 0.25, r = rnd(band * 0.2, band * 0.55);
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

  const real = OPT.realSky !== false;
  const n = clamp(Math.round(W * H / 3600), 160, 420) * (real ? 0.55 : 1);
  stars = [];
  if (real) {                                                                 // the real stars, where they will be at 8 pm tonight
    if (!SKY) SKY = skyTonight(OPT.now ? new Date(OPT.now) : new Date());
    const hz = H * 0.86, ppd = Math.max(W / 132, hz / 76); PROJ = { hz, ppd };   // a wide lens: from Cygnus (NW) to Capella (NE), up to Cassiopeia
    const proj = (alt, az) => { const daz = ((az - (OPT.viewAz || 0)) % 360 + 540) % 360 - 180; return [W / 2 + daz * ppd, hz - alt * ppd]; };
    const inView = ([x, y]) => x > -MG && x < W + MG && y > -60 && y < hz;
    for (const [ra, dec, m, bv] of STARS) {
      const [alt, az] = altAz(ra, dec, SKY.lst); if (alt < 0) continue;
      const q = proj(alt, az); if (!inView(q)) continue;
      stars.push({ x: q[0], y: q[1], r: clamp(3.1 - 0.46 * m, 0.7, 3.8), a: clamp(1.3 - 0.15 * m, 0.45, 1), f: rnd(0.25, 1.2), p: rnd(0, 6.28),
        c: S.star[bv < 0 ? 0 : bv < 0.5 ? 1 : bv < 1.1 ? 2 : 3], b: 0, d: 1, born: 0, mag: m });
    }
    realLines = [];
    for (const ln of LINES) {
      const pts = ln.map(([ra, dec]) => { const [alt, az] = altAz(ra, dec, SKY.lst); return alt > -3 ? proj(alt, az) : null; });
      for (let i = 0; i < pts.length - 1; i++) if (pts[i] && pts[i + 1] && (inView(pts[i]) || inView(pts[i + 1])) && Math.abs(pts[i][0] - pts[i + 1][0]) < W * 0.5) realLines.push([pts[i], pts[i + 1]]);
    }
    const [malt, maz] = SKY.moonAltAz;
    realMoon = null;
    if (malt > 1) {                                       // the Moon travels the southern sky, so facing north it is rarely in view:
      const q = proj(malt, maz);                          // then it waits at the edge on its real side (east right, west left) at its real height
      if (!inView(q)) { const daz = ((maz - (OPT.viewAz || 0)) % 360 + 540) % 360 - 180; q[0] = daz > 0 ? W * 0.93 : W * 0.07; q[1] = clamp(q[1], H * 0.08, hz - H * 0.18); }
      const sq = proj(SKY.sunAltAz[0], SKY.sunAltAz[1]); realMoon = { x: q[0], y: q[1], lit: SKY.lit, ang: Math.atan2(sq[1] - q[1], sq[0] - q[0]), side: !inView(proj(malt, maz)) };
    }
    if (MW && MW !== 'loading') buildMilky(); else loadMilkyWay();   // the real band replaces the painted one
  }
  for (let i = 0; i < n; i++) {
    const big = !real && Math.random() < 0.07;
    stars.push({ x: rnd(-MG * 0.5, W + MG * 0.5), y: Math.pow(Math.random(), 1.25) * H * 0.84, r: big ? rnd(1.4, 2.3) : rnd(0.45, real ? 0.9 : 1.25), a: real ? rnd(0.15, 0.5) : rnd(0.35, 0.95),
      f: rnd(0.25, 1.6), p: rnd(0, 6.28), c: S.star[Math.random() < 0.55 ? 1 : (Math.random() * 4) | 0], b: 0, d: rnd(0.6, 1.4), born: 0 });
  }

  clouds = [];
  for (let i = 0; i < 6; i++) {
    const cw = rnd(340, 640) * K, ch = cw * rnd(0.2, 0.3), d = rnd(0.3, 1);
    const blobs = Array.from({ length: 16 }, (_, j) => ({ x: cw * (0.14 + 0.72 * j / 15) + rnd(-12, 12) * K, y: ch * 0.55 + gauss() * ch * 0.12,
      rx: cw * rnd(0.07, 0.15) * (1 - 0.7 * Math.abs(j / 15 - 0.5)), ry: ch * rnd(0.16, 0.3) * (1 - 0.8 * Math.abs(j / 15 - 0.5)) }));
    const paint = (col) => layer(cw * 1.4, ch * 1.8, g => {   // soft wisps: overlapping ellipses melted together by a blur (with room for it)
      g.translate(cw * 0.2, ch * 0.4);
      const soft = 'filter' in g; if (soft) g.filter = `blur(${Math.round(ch * 0.18)}px)`;
      g.fillStyle = `rgba(${col},${soft ? 0.085 : 0.05})`;
      for (const b of blobs) { g.beginPath(); g.ellipse(b.x, b.y, b.rx * (soft ? 1 : 1.4), b.ry * (soft ? 1 : 1.4), 0, 0, 6.29); g.fill(); }
      if (soft) { g.filter = 'none'; }
    });
    clouds.push({ img: paint('196,176,236'), warm: paint('255,176,110'), w: cw * 1.4, h: ch * 1.8, x: rnd(-cw, W), y: rnd(H * 0.08, H * 0.6), v: rnd(3, 9) * d, d });
  }

  /* --- Mount Tsukuba, traced from a photo of the real mountain (121 heights, left to right): the lower, rounded Nantai,
     the saddle, then the taller, pointed Nyotai with the weather station on top, and its long eastern slope --- */
  const MT = [0.066,0.063,0.051,0.048,0.055,0.059,0.06,0.07,0.087,0.105,0.115,0.129,0.134,0.144,0.155,0.169,0.182,0.195,0.211,0.224,0.236,0.251,0.257,0.269,0.284,0.3,0.304,0.307,0.316,0.33,0.356,0.383,0.406,0.432,0.465,0.494,0.518,0.542,0.572,0.598,0.629,0.652,0.674,0.695,0.717,0.732,0.724,0.705,0.695,0.701,0.71,0.718,0.726,0.733,0.741,0.749,0.757,0.767,0.782,0.786,0.793,0.81,0.838,0.866,0.892,0.918,0.954,0.99,1,1,0.974,0.938,0.912,0.871,0.84,0.809,0.785,0.755,0.727,0.699,0.669,0.646,0.623,0.601,0.572,0.544,0.51,0.472,0.442,0.418,0.397,0.376,0.352,0.324,0.298,0.282,0.265,0.248,0.24,0.224,0.21,0.194,0.187,0.175,0.153,0.136,0.117,0.097,0.086,0.074,0.064,0.056,0.048,0.042,0.033,0.031,0.03,0.019,0.011,0.003,0];
  const hy = H * 0.885, mw = Math.max(W * 1.08, 700 * K), mx0 = W * 0.52 + MG - mw * 0.56, ph = Math.min(H * 0.3, mw * 0.155);
  const prof = (x) => { const u = (x - mx0) / mw; if (u <= 0 || u >= 1) return -0.24 * Math.min(1, (u <= 0 ? -u : u - 1) * 3); const f = u * 120, i = Math.floor(f); return MT[i] + (MT[Math.min(120, i + 1)] - MT[i]) * (f - i); };
  const front = (x) => { const u = (x - mx0) / mw; if (u < 0.26 || u > 0.62) return 0; const v = (u - 0.26) / 0.36; return Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 1.6) * 0.3; };  // the forested foothill in front
  const peakX = mx0 + mw * 0.567;
  beacons = [{ x: peakX, y: hy - ph - 6 * K }];
  MTN = { x: peakX - MG, y: hy - ph, hy };
  L.far = layer(W + 2 * MG, H, g => {
    g.fillStyle = 'rgba(70,52,120,.55)'; g.beginPath(); g.moveTo(0, hy);     // farther low ridge
    for (let x = 0; x <= W + 2 * MG; x += 8) g.lineTo(x, hy - H * 0.035 - Math.sin(x * 0.006) * H * 0.012 - Math.sin(x * 0.017 + 2) * H * 0.006);
    g.lineTo(W + 2 * MG, H); g.lineTo(0, H); g.fill();
    const body = () => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 2 * MG; x += 2) g.lineTo(x, hy - prof(x) * ph); g.lineTo(W + 2 * MG, H); g.closePath(); };
    const gr = g.createLinearGradient(0, hy - ph, 0, hy); gr.addColorStop(0, '#2d2358'); gr.addColorStop(1, '#1c1742');
    g.fillStyle = gr; body(); g.fill();
    g.save(); body(); g.clip();
    const moon = g.createLinearGradient(mx0, 0, mx0 + mw, 0);                             // moonlight from the west: the left faces are lit
    moon.addColorStop(0, 'rgba(150,140,220,.10)'); moon.addColorStop(0.45, 'rgba(150,140,220,.05)'); moon.addColorStop(0.7, 'rgba(8,6,24,.08)'); moon.addColorStop(1, 'rgba(8,6,24,.16)');
    g.fillStyle = moon; g.fillRect(0, hy - ph, W + 2 * MG, ph + H);
    for (let i = 0; i < 2600 * K; i++) {                                                // forest texture: tiny tree crowns catching the moon
      const x = Math.random() * (W + 2 * MG), top = hy - prof(x) * ph, y = top + Math.random() * (hy - top + 10);
      g.fillStyle = Math.random() < 0.5 ? 'rgba(140,130,210,.05)' : 'rgba(6,5,20,.09)'; g.beginPath(); g.arc(x, y, rnd(0.8, 2.2) * K, 0, 6.29); g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(14,10,36,.42)'; g.beginPath(); g.moveTo(mx0 + mw * 0.25, hy + 4);   // the foothill in front, only a shade darker
    for (let x = mx0 + mw * 0.25; x <= mx0 + mw * 0.63; x += 2) g.lineTo(x, hy - front(x) * ph);
    g.lineTo(mx0 + mw * 0.63, hy + 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(170,150,230,.18)'; g.lineWidth = 1.2; g.beginPath();           // faint moonlit rim
    for (let x = mx0 + mw * 0.05; x <= mx0 + mw * 0.95; x += 2) { const y = hy - prof(x) * ph; x === mx0 + mw * 0.05 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.fillStyle = '#141032'; const st = 3.2 * K;                                         // the weather station on Nyotai's summit
    g.fillRect(peakX - st * 2.2, hy - ph - st * 1.1, st * 1.6, st * 1.3); g.fillRect(peakX + st * 0.2, hy - ph - st * 1.6, st * 1.2, st * 1.8);
    g.beginPath(); g.arc(peakX + st * 0.8, hy - ph - st * 1.8, st * 0.6, Math.PI, 0); g.fill();
    const hz = g.createLinearGradient(0, hy - ph * 0.45, 0, H); hz.addColorStop(0, 'rgba(120,86,160,0)'); hz.addColorStop(1, 'rgba(120,86,160,.38)');
    g.fillStyle = hz; g.fillRect(0, hy - ph * 0.45, W + 2 * MG, H);
  });

  /* --- the sleeping town: roofs with curved eaves, trees, a little torii, Tanabata bamboo --- */
  windows = []; sasa = []; spots = [];
  const gy = (x) => H * 0.968 - Math.sin(x * 0.004 + 1) * H * 0.012;
  L.town = layer(W + 2 * MG, H, g => {
    const gr = g.createLinearGradient(0, H * 0.7, 0, H); gr.addColorStop(0, '#15102e'); gr.addColorStop(0.75, '#110c26'); gr.addColorStop(1, '#09071a'); g.fillStyle = gr;
    let x = -20, toriiAt = W * 0.3 + MG, toriiDone = false, sasaAt = [W * 0.17 + MG, W * 0.74 + MG];
    while (x < W + 2 * MG + 20) {
      if (!toriiDone && x > toriiAt) { torii(g, x + 14 * K, gy(x), K); spots.push({ x0: x + 4 * K, x1: x + 52 * K, y0: gy(x) - 44 * K, y1: gy(x) + 6 * K }); x += 64 * K; toriiDone = true; continue; }
      if (sasaAt.length && x > sasaAt[0]) { const sb = makeSasa(x + 8 * K, gy(x) - 30 * K); sasa.push(sb); spots.push({ x0: sb.x - 26 * K, x1: sb.x + 34 * K, y0: sb.base - sb.h, y1: sb.base + 34 * K }); sasaAt.shift(); }
      const r = Math.random();
      if (r < 0.24) { tree(g, x, gy(x), K); spots.push({ x0: x - 8 * K, x1: x + 36 * K, y0: gy(x) - 46 * K, y1: gy(x) + 6 * K }); x += rnd(22, 40) * K; continue; }
      if (r < 0.3) { x += rnd(6, 16) * K; continue; }
      const w = rnd(44, 92) * K, base = gy(x + w / 2), wall = rnd(17, 28) * K, two = Math.random() < 0.3;
      const rh = rnd(11, 18) * K; house(g, x, base, w, wall, rh); spots.push({ x0: x - 4 * K, x1: x + w + 4 * K, y0: base - wall - rh - (two ? wall : 0), y1: base + 6 * K, house: true });
      if (two) house(g, x + w * 0.14, base - wall, w * 0.7, wall * 0.8, rnd(9, 14) * K);
      const nwin = 1 + ((Math.random() * 2.4) | 0);
      for (let k = 0; k < nwin; k++) {
        const ww = rnd(5, 8) * K, wh = rnd(4, 6) * K, wx = x + w * (0.2 + 0.6 * (k + 0.5) / Math.max(1, nwin)) - ww / 2;
        const wy = (two && Math.random() < 0.5 ? base - wall - wall * 0.45 : base - wall * 0.55) - wh / 2;
        windows.push({ x: wx, y: wy, w: ww, h: wh, on: T < 1 && OPT.dusk !== false ? 0 : Math.random() < 0.6 ? 1 : 0, lv: 0, t: T < 1 && OPT.dusk !== false ? (Math.random() < 0.7 ? rnd(1.5, 18) : rnd(20, 40)) : rnd(8, 40) });   // at dusk the town lights up one window at a time
      }
      x += w + rnd(2, 10) * K;
    }
    g.fillRect(0, H * 0.955, W + 2 * MG, H);
    function house(g, x, base, w, wall, rh) {
      const ov = 5 * K; g.fillRect(x, base - wall, w, wall + 2);
      g.beginPath(); g.moveTo(x - ov, base - wall + 1);
      g.quadraticCurveTo(x + w * 0.12, base - wall - rh * 0.25, x + w * 0.2, base - wall - rh);
      g.lineTo(x + w * 0.8, base - wall - rh);
      g.quadraticCurveTo(x + w * 0.88, base - wall - rh * 0.25, x + w + ov, base - wall + 1); g.closePath(); g.fill();
    }
    function tree(g, x, base, k) {
      const n = 3 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + rnd(0, 24) * k, base - rnd(14, 32) * k, rnd(8, 15) * k, 0, 6.29); g.fill(); }
      g.fillRect(x + 10 * k, base - 16 * k, 3 * k, 16 * k);
    }
    function torii(g, x, base, k) {
      g.save(); g.fillStyle = '#2a1020';
      g.fillRect(x, base - 36 * k, 3.4 * k, 36 * k); g.fillRect(x + 24 * k, base - 36 * k, 3.4 * k, 36 * k);
      g.fillRect(x - 3 * k, base - 30 * k, 33 * k, 2.6 * k);
      g.beginPath(); g.moveTo(x - 8 * k, base - 37 * k); g.quadraticCurveTo(x + 14 * k, base - 35 * k, x + 35 * k, base - 37 * k);
      g.lineTo(x + 36 * k, base - 41 * k); g.quadraticCurveTo(x + 14 * k, base - 38.5 * k, x - 9 * k, base - 41 * k); g.closePath(); g.fill(); g.restore();
    }
  });
  function makeSasa(x, base) {
    const h = rnd(70, 92) * K, cols = ['#e5484d', '#f5c542', '#4f8fe8', '#53b87b', '#b07ae6', '#f08bb4'], strips = [];
    for (let i = 0; i < 11; i++) strips.push({ u: rnd(0.35, 0.95), side: Math.random() < 0.5 ? -1 : 1, c: cols[i % cols.length], l: rnd(9, 14) * K, p: rnd(0, 6.28) });
    return { x, base, h, strips, p: rnd(0, 6.28) };
  }

  /* dusk: the sun has just set behind you (west is on the left when you face Mt. Tsukuba) */
  L.dusk = layer(W, H, g => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#22336e'); gr.addColorStop(0.45, '#5a5596'); gr.addColorStop(0.72, '#c77b84'); gr.addColorStop(0.86, '#f1a66e'); gr.addColorStop(1, '#f6c27e');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(-W * 0.05, H * 0.9, 0, -W * 0.05, H * 0.9, W * 0.8); rg.addColorStop(0, 'rgba(255,170,90,.75)'); rg.addColorStop(0.5, 'rgba(240,120,90,.25)'); rg.addColorStop(1, 'rgba(240,120,90,0)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  });
  L.vig = layer(W, H, g => {
    const gr = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.hypot(W, H) * 0.62);
    gr.addColorStop(0, 'rgba(4,3,16,0)'); gr.addColorStop(1, 'rgba(4,3,16,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  });
  X.setTransform(DPR, 0, 0, DPR, 0, 0);
}

/* ================= lanterns ================= */
const PAPER = [['#fff1c8', '#f4b04e', '#ad5a1c'], ['#ffe2cf', '#ee8b67', '#9c3d2c'], ['#fff4c6', '#f1c24c', '#a96f17'], ['#ffdcbc', '#e9783c', '#953316'], ['#fff7e4', '#efcd8a', '#ab7a3a']];
let fontsReady = false; document.fonts && document.fonts.load('600 40px Fredoka').then(() => { fontsReady = true; }).catch(() => {});

function lanternSprite(w, h, paper, letter, mark) {
  const sw = w * 1.5, sh = h * 1.35, c = mk(sw * DPR, sh * DPR), g = c.getContext('2d');
  g.scale(DPR, DPR); g.translate(sw / 2, sh / 2);
  const j = Array.from({ length: 7 }, () => rnd(-0.025, 0.025) * w);  // handmade: no two lanterns quite alike
  const tw = w * 0.34 + j[0], bw = w * 0.31 + j[1], mw = w * 0.53 + j[2], y0 = -h / 2, y1 = h / 2;
  const shape = () => { g.beginPath(); g.moveTo(-tw, y0); g.bezierCurveTo(-mw - j[3], y0 + h * 0.2, -mw + j[4], y1 - h * 0.2, -bw, y1); g.lineTo(bw, y1); g.bezierCurveTo(mw + j[5], y1 - h * 0.2, mw - j[6], y0 + h * 0.2, tw, y0); g.closePath(); };
  shape(); g.save(); g.clip();
  const lit = g.createRadialGradient(0, h * 0.2, 0, 0, h * 0.05, h * 0.78);              // light from the flame below the middle
  lit.addColorStop(0, '#fffbea'); lit.addColorStop(0.28, paper[0]); lit.addColorStop(0.7, paper[1]); lit.addColorStop(1, paper[2]);
  g.fillStyle = lit; g.fillRect(-w, -h, w * 2, h * 2);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(S.fiber, 'repeat'); g.globalAlpha = 0.85; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1;
  const side = g.createLinearGradient(-mw, 0, mw, 0);                                     // roundness
  side.addColorStop(0, 'rgba(90,30,12,.55)'); side.addColorStop(0.28, 'rgba(255,255,255,0)'); side.addColorStop(0.72, 'rgba(255,255,255,0)'); side.addColorStop(1, 'rgba(90,30,12,.6)');
  g.fillStyle = side; g.fillRect(-w, -h, w * 2, h * 2);
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(96,40,16,.28)'; g.lineWidth = Math.max(0.7, w * 0.018);         // bamboo ribs seen through the paper
  for (let i = 1; i < 7; i++) { const yy = y0 + h * i / 7, hw = tw + (mw - tw) * Math.sin(Math.PI * i / 7) * 1.02; g.beginPath(); g.moveTo(-hw, yy); g.quadraticCurveTo(0, yy + h * 0.045, hw, yy); g.stroke(); }
  g.fillStyle = 'rgba(255,255,240,.13)'; g.beginPath(); g.ellipse(-mw * 0.38, -h * 0.05, mw * 0.12, h * 0.34, 0.05, 0, 6.29); g.fill();
  const fsz = letter.length > 1 ? Math.min(h * 0.4, w * 1.5 / letter.length) : h * 0.5;
  if (paper === GOLD) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 45; i++) { g.fillStyle = `rgba(255,240,170,${rnd(0.2, 0.6).toFixed(2)})`; g.fillRect(rnd(-w / 2, w / 2), rnd(-h / 2, h / 2), rnd(0.6, 2), rnd(0.6, 2)); } g.globalCompositeOperation = 'source-over'; }   // gold leaf
  g.font = `600 ${Math.round(fsz)}px Fredoka, "Zen Maru Gothic", "Arial Rounded MT Bold", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalCompositeOperation = 'multiply';
  g.fillStyle = 'rgba(92,34,14,.9)'; g.shadowColor = 'rgba(92,34,14,.45)'; g.shadowBlur = 1.6 * DPR; g.fillText(letter, 0, h * 0.03);
  if (mark != null) {                                    // a tiny painted constellation: lanterns of one word share it
    g.shadowBlur = 0; g.globalCompositeOperation = 'source-over'; const pts = MARKS[mark % MARKS.length].map(([u, v]) => [u * w, v * h]);
    g.strokeStyle = 'rgba(92,34,14,.32)'; g.lineWidth = 0.7; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.fillStyle = 'rgba(92,34,14,.55)'; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, Math.max(0.9, w * 0.022), 0, 6.29); g.fill(); }
  }
  g.restore();
  g.strokeStyle = 'rgba(80,28,12,.45)'; g.lineWidth = 1; shape(); g.stroke();
  const cap = (cw, cy, ch) => {                                                          // wooden rings
    const gr = g.createLinearGradient(0, cy - ch / 2, 0, cy + ch / 2); gr.addColorStop(0, '#6b4126'); gr.addColorStop(0.45, '#3d2414'); gr.addColorStop(1, '#22130a');
    g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(-cw / 2, cy - ch / 2, cw, ch, ch * 0.45) : g.rect(-cw / 2, cy - ch / 2, cw, ch); g.fill();
    g.strokeStyle = 'rgba(255,200,140,.28)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-cw / 2 + ch * 0.4, cy - ch * 0.2); g.lineTo(cw / 2 - ch * 0.4, cy - ch * 0.2); g.stroke();
  };
  cap(tw * 2 + w * 0.1, y0, h * 0.085); cap(bw * 2 + w * 0.08, y1, h * 0.075);
  g.strokeStyle = '#2b180c'; g.lineWidth = Math.max(1, w * 0.025); g.beginPath(); g.arc(0, y0 - h * 0.05, w * 0.07, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  return { c, sw, sh };
}

/* ================= the word engine: the sky quietly deals letters from real words ================= */
const STARTER = [['cat', 'ねこ'], ['dog', 'いぬ'], ['sun', 'たいよう'], ['pig', 'ぶた'], ['hat', 'ぼうし'], ['bus', 'バス'], ['fox', 'きつね'], ['bed', 'ベッド'], ['cup', 'カップ'], ['box', 'はこ'], ['map', 'ちず'], ['bag', 'かばん'], ['pen', 'ペン']];
let WORDS = OPT.words && OPT.words.length >= 3 ? OPT.words : STARTER;
const MARKS = [[[0.2, -0.36], [0.29, -0.3], [0.24, -0.22]], [[0.18, -0.24], [0.25, -0.34], [0.32, -0.26]], [[0.17, -0.33], [0.24, -0.27], [0.31, -0.33]], [[0.2, -0.22], [0.2, -0.34], [0.3, -0.3]]];
const CHORDS = [[0, 2, 4], [1, 3, 5], [2, 4, 6], [0, 3, 5], [1, 4, 6]];   // stacked yo-scale notes: always consonant
let families = [], deck = [], recent = [], famN = 0, groups = [], labels = [];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const k = (Math.random() * (i + 1)) | 0; [a[i], a[k]] = [a[k], a[i]]; } return a; };
function newFamily() {
  if (!deck.length) { deck = shuffle(WORDS.filter(w => !recent.includes(w[0]))); if (!deck.length) deck = shuffle(WORDS.slice()); }   // a small unit: every word was recent
  const [word, ja] = deck.pop(); recent.push(word); if (recent.length > Math.min(4, WORDS.length - 1)) recent.shift();
  const letters = [...word].map((ch, idx) => ({ ch, idx }));
  const n = famN++;
  const f = { word, ja, left: Math.random() < 0.7 ? letters : shuffle(letters), live: [], done: false, id: n, mark: n % MARKS.length,
    paper: PAPER[n % PAPER.length], chord: CHORDS[n % CHORDS.length], p: rnd(0, 100) };
  families.push(f); return f;
}
function deal() {
  families = families.filter(f => !f.done || f.live.length);
  const open = families.filter(f => !f.done && f.left.length).sort((a, b) => b.live.length - a.live.length || a.id - b.id);
  let f = open[0];
  const unfinished = families.filter(x => !x.done).length;
  if (!f || (unfinished < 2 && f.live.length >= 1 && Math.random() < 0.28)) f = newFamily();   // at most two words at once: sometimes a second joins the sky
  else if (open.length > 1 && Math.random() < 0.25) f = open[1];                                   // mixed, so it never feels like a fixed list
  return { f, ...f.left.shift() };
}
function chordNote(f, x) {                               // left is low, right is high, snapped to this word's chord
  const xi = clamp(Math.floor(x / W * NOTES.length), 0, NOTES.length - 1);
  let best = f.chord[0], bd = 99;
  for (let o = 0; o < 3; o++) for (const c of f.chord) { const k = c + o * 5; if (k < NOTES.length && Math.abs(k - xi) < bd) { bd = Math.abs(k - xi); best = k; } }
  return NOTES[best];
}
const sprite = (l) => { l.spr = lanternSprite(l.w, l.h, l.paper, l.letter, l.fam ? l.fam.mark : null); };

function spawn(x, y) {
  const free = !!OPT.free;                                 // free play: lanterns and music only, no letters
  const d = free ? null : deal(), s = clamp(Math.min(W, H) * 0.072 * TVS(), 34, 96) * rnd(0.92, 1.08);
  const l = { x, y, vx: 0, vy: 0, w: s, h: s * 1.22, paper: free ? PAPER[(Math.random() * PAPER.length) | 0] : d.f.paper, letter: free ? '' : d.ch, idx: free ? 0 : d.idx, fam: free ? null : d.f, grp: null, note: free ? null : chordNote(d.f, x),
    age: 0, p: rnd(0, 100), rot: 0, tas: 0, tasV: 0, rise: -rnd(0.042, 0.06) * H, fade: Math.min(H * 0.17, y * 0.55), alpha: 1, leave: false, spr: null };
  sprite(l); lanterns.push(l); if (d) d.f.live.push(l);
  const live = lanterns.filter(o => !o.leave && !(o.grp && o.grp.done));
  if (live.length > 18) { const old = live.find(o => !o.grp) || live[0]; old.leave = true; }  // never a crowded sky
  for (let i = 0; i < 10; i++) { const a = rnd(0, 6.28), v = rnd(25, 95) * K; sparks.push({ x, y: y + l.h * 0.25, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30 * K, life: rnd(0.5, 1.1), max: 1, s: rnd(4, 9) * K }); }
  ripples.push({ x, y, t0: T });
  wash = Math.min(0.9, wash + 0.45);
  bell(x, y, null, null, l.note);
  if (nextGolden) {                                                                      // the shooting star's gift: a golden lantern
    nextGolden = false; l.golden = true; l.paper = GOLD; sprite(l); l.rise *= 0.82;
    bell(x, y, 0.16, null, l.note * 2, 0.06); bell(x, y, 0.1, null, l.note * 3, 0.14);
  } else if (!RM && SUR() && Math.random() < (SUR() === 2 ? 1 / 15 : 1 / 40) && T - lastBless > (SUR() === 2 ? 10 : 25)) {
    lastBless = T; nextGolden = true; meteors.push({ x: rnd(W * 0.15, W * 0.4), y: rnd(H * 0.05, H * 0.2), vx: rnd(600, 760) * K, vy: rnd(200, 280) * K, life: 0 });
    bell(W * 0.7, H * 0.2, 0.08, 0.5, NOTES[11], 0.3);
  }
  return l;
}

/* lanterns of one word find each other, join with a paper thread, and spell their word */
function join(a, b) {
  const g = a.grp || b.grp || { fam: a.fam, m: [], done: false, t0: T, hum: null };
  for (const l of [a, b]) if (l.grp && l.grp !== g) { for (const o of l.grp.m) { o.grp = g; g.m.push(o); } stopHum(l.grp); groups = groups.filter(x => x !== l.grp); }
  for (const l of [a, b]) if (!l.grp) { l.grp = g; g.m.push(l); }
  if (!groups.includes(g)) groups.push(g);
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
  for (let i = 0; i < 14; i++) { const an = rnd(0, 6.28), v = rnd(20, 70) * K; sparks.push({ x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, life: rnd(0.4, 0.9), max: 1, s: rnd(3, 7) * K }); }
  const notes = g.m.map(l => l.note).sort((p, q) => p - q);
  notes.forEach((f, i) => bell(cx, cy, 0.2, clamp(cx / W * 1.6 - 0.8, -0.8, 0.8), f, i * 0.045));   // two notes, then a chord
  if (g.m.length >= g.fam.word.length) complete(g); else startHum(g);
}
function complete(g) {
  g.done = true; g.fam.done = true; g.t0 = T; stopHum(g);
  const p = g.m[0].p; for (const l of g.m) l.p = p;                                     // the flames begin to breathe together
  const cx = g.m.reduce((s, l) => s + l.x, 0) / g.m.length;
  const root = Math.min(...g.m.map(l => l.note)), melody = [1, 1.125, 1.5, 2].map(r => root * r).filter(f => f < 2400);
  melody.forEach((f, i) => bell(cx, H * 0.3, 0.28, 0, f, 0.18 + i * 0.13));              // the chord resolves upward
  bell(cx, H * 0.3, 0.2, 0, root * 2, 0.18 + melody.length * 0.13 + 0.05);
  const wordAt = say(g.fam.word, 0.85, g);
  labels.push({ g, word: g.fam.word, ja: g.fam.ja, t0: T + Math.max(0, wordAt - 0.6) });
  g.hold = wordAt; g.bloomAt = T + wordAt - 0.1;                                       // the word is said, and the lanterns open
}

function flick(l, t) { return 0.86 + 0.07 * Math.sin(t * 9.3 + l.p) + 0.045 * Math.sin(t * 14.1 + l.p * 2.1) + 0.03 * Math.sin(t * 23.7 + l.p * 3.3); }
function wind(x, y, t) { return (13 * Math.sin(t * 0.13 + y * 0.004) + 8 * Math.sin(t * 0.29 + x * 0.006 + 1.3) + 4 * Math.sin(t * 0.7 + y * 0.01)) * K; }

function stepLanterns(dt) {
  for (const l of lanterns) {
    l.age += dt;
    const hover = l.age < 0.38;
    const target = l.leave ? l.rise * 2.4 : l.rise;
    l.vy += ((hover ? 6 * K : target) - l.vy) * dt * (hover ? 3 : 0.55);
    l.vx += (wind(l.x, l.y, T) - l.vx) * dt * 0.5;
    l.x += l.vx * dt; l.y += l.vy * dt;
    const swayRot = clamp(l.vx * 0.0045 / K, -0.16, 0.16) + 0.035 * Math.sin(T * 0.85 + l.p);
    l.tasV += ((-swayRot * 1.6 - l.tas) * 9 - l.tasV * 2.2) * dt; l.tas += l.tasV * dt;  // the tassel lags behind like a pendulum
    l.rot += (swayRot - l.rot) * dt * 2;
    if (l.leave) l.alpha -= dt * (l.burst ? 2.6 : 0.45);
    if (l.wish && !l.wish.said && l.y < H * 0.32) { l.wish.said = true; say(l.wish.word, 0, null, true); for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), v = rnd(30, 100) * K; sparks.push({ x: l.x, y: l.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.5, 1.1), max: 1, s: rnd(4, 8) * K }); } }
    if (l.y < l.fade) l.alpha = Math.min(l.alpha, clamp((l.y + l.h * 0.5) / (l.fade + l.h * 0.5), 0, 1));
  }
  for (let i = 0; i < lanterns.length; i++) for (let j = i + 1; j < lanterns.length; j++) {
    const a = lanterns[i], b = lanterns[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const kin = a.fam && a.fam === b.fam && !a.fam.done && !a.leave && !b.leave && a.age > 0.8 && b.age > 0.8 && (!a.grp || a.grp !== b.grp);
    if (kin) {
      if (d < (a.w + b.w) * 0.56) { join(a, b); continue; }
      const pull = 75 * K * dt * clamp(1 - d / (W * 0.8), 0.35, 1);                    // family lanterns lean toward each other
      a.vx += dx / d * pull; a.vy += dy / d * pull * 0.6; b.vx -= dx / d * pull; b.vy -= dy / d * pull * 0.6;
      continue;
    }
    if (a.grp && a.grp === b.grp) continue;
    const min = (a.w + b.w) * 0.72;                                                      // strangers drift gently apart
    if (d < min) { const f = (min - d) / min * 160 * K * dt; a.x -= dx / d * f; a.y -= dy / d * f; b.x += dx / d * f; b.y += dy / d * f; }
  }
  for (const g of groups) {                                                              // joined lanterns float as one
    const m = g.done ? g.m.slice().sort((p, q) => p.idx - q.idx) : g.m.slice().sort((p, q) => p.x - q.x);
    const cx = m.reduce((s, l) => s + l.x, 0) / m.length, cy = m.reduce((s, l) => s + l.y, 0) / m.length;
    const vx = m.reduce((s, l) => s + l.vx, 0) / m.length, vy = m.reduce((s, l) => s + l.vy, 0) / m.length, rot = m.reduce((s, l) => s + l.rot, 0) / m.length;
    const gap = m.reduce((s, l) => s + l.w, 0) / m.length * 1.12;
    m.forEach((l, i) => { const tx = cx + (i - (m.length - 1) / 2) * gap, ty = cy + Math.sin(T * 1.3 + i) * 2 * K;
      l.x += (tx - l.x) * Math.min(1, dt * (g.done ? 2.2 : 4)); l.y += (ty - l.y) * Math.min(1, dt * 4); l.vx = vx; l.vy = vy; l.rot = rot; });
    if (g.done && T >= g.bloomAt) startBloom(g);
  }
  for (const f of families) {                                                            // the sky waits for a word to meet:
    if (f.done || f.live.length < 2) continue;                                           // higher letters slow down so lower ones catch up
    const lowest = Math.max(...f.live.map(l => l.y));
    for (const l of f.live) if (!l.leave && l.y < lowest - l.h * 0.6) l.vy = Math.max(l.vy, l.rise * 0.15);
  }
  for (let i = lanterns.length - 1; i >= 0; i--) {
    const l = lanterns[i];
    if (l.alpha <= 0.01) {                                                               // it becomes a star
      if (l.y < H * 0.5) stars.push({ x: l.x, y: Math.max(4, l.y), r: rnd(1.1, 1.8), a: 0.9, f: rnd(0.4, 1), p: rnd(0, 6), c: S.star[2], b: 1.2, d: 1, born: T });
      if (stars.length > 520) { const k = stars.findIndex(s => s.born); if (k >= 0) stars.splice(k, 1); }
      const f = l.fam; if (f) { f.live = f.live.filter(o => o !== l); if (!f.done) f.left.unshift({ ch: l.letter, idx: l.idx }); }   // its letter can come back
      if (l.grp) { const g = l.grp; g.m = g.m.filter(o => o !== l); if (g.m.length < 2 && !g.done) { stopHum(g); g.m.forEach(o => { o.grp = null; }); groups = groups.filter(x => x !== g); } if (!g.m.length) groups = groups.filter(x => x !== g); }
      lanterns.splice(i, 1);
    }
  }
}

function drawLanterns() {
  X.globalCompositeOperation = 'lighter';
  for (const l of lanterns) {                                                            // light spills onto sky, clouds and roofs
    const ign = clamp(l.age / 0.9, 0, 1), f = flick(l, T), R = l.w * 2.7 * f * (0.5 + 0.5 * easeOutCubic(ign));
    const boost = l.grp ? (l.grp.done ? 1.7 + 0.3 * Math.sin((T - l.grp.t0) * 6) * Math.exp(-(T - l.grp.t0)) : 1.18) : 1;
    const said = l.sayAt != null && T >= l.sayAt ? Math.exp(-(T - l.sayAt) * 3.2) : 0;   // a flash as its sound is spoken
    X.globalAlpha = clamp(0.34 * l.alpha * (0.35 + 0.65 * ign) * (boost + said * 1.6), 0, 1); X.drawImage(S.glow, l.x - R * boost ** 0.5, l.y - R * 0.9 * boost ** 0.5, R * 2 * boost ** 0.5, R * 2 * boost ** 0.5);
  }
  X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  for (const l of lanterns) if (l.golden && Math.random() < 0.25) sparks.push({ x: l.x + rnd(-l.w / 2, l.w / 2), y: l.y + rnd(-l.h / 2, l.h / 2), vx: rnd(-8, 8) * K, vy: rnd(-15, 5) * K, life: rnd(0.3, 0.7), max: 1, s: rnd(3, 6) * K });
  const liveL = new Set(lanterns);                                                       // 6 Dec 2026: a thread whose lanterns had left the sky
  for (const g of groups) if (!g.m.some(l => liveL.has(l))) stopHum(g);                  // stayed hanging there ("a diamond necklace"); now it goes with them
  groups = groups.filter(g => g.m.some(l => liveL.has(l)));
  for (const g of groups) {                                                              // the paper thread between joined lanterns
    const m = g.m.slice().sort((p, q) => p.x - q.x);
    for (let i = 0; i < m.length - 1; i++) {
      const a = m[i], b = m[i + 1];
      if (!liveL.has(a) || !liveL.has(b)) continue;
      const vis = (l) => l.alpha * clamp(l.age / 0.22, 0, 1), shr = (l) => (l.y < l.fade ? 0.45 + 0.55 * l.alpha : 1);   // exactly as the lantern is drawn
      const al = Math.min(vis(a), vis(b)); if (al < 0.03 || Math.abs(b.x - a.x) > (a.w + b.w) * 1.6) continue;
      const ax = a.x + a.w * 0.42 * shr(a), bx = b.x - b.w * 0.42 * shr(b), ay = a.y - a.h * 0.05 * shr(a), by = b.y - b.h * 0.05 * shr(b), sag = (7 * K + Math.sin(T * 2 + i) * 1.5 * K) * Math.min(shr(a), shr(b));
      X.globalAlpha = al; X.strokeStyle = 'rgba(236,190,110,.9)'; X.lineWidth = 1.3 * K;
      X.beginPath(); X.moveTo(ax, ay); X.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag, bx, by); X.stroke();
      const mx = (ax + bx) / 2, my = (ay + by) / 2 + sag / 2 + 2 * K;
      X.save(); X.translate(mx, my); X.rotate(Math.sin(T * 2.4 + i) * 0.25); X.fillStyle = '#f6ead0'; X.beginPath(); X.moveTo(0, 0); X.lineTo(3 * K, 5 * K); X.lineTo(0, 10 * K); X.lineTo(-3 * K, 5 * K); X.closePath(); X.fill(); X.restore();
    }
  }
  X.globalAlpha = 1;
  const order = lanterns.slice().sort((a, b) => a.w - b.w);
  for (const l of order) {
    const t = l.age, ign = clamp(t / 0.9, 0, 1), f = flick(l, T);
    const grow = t < 0.06 ? 0 : easeOutBack(clamp((t - 0.06) / 0.62, 0, 1));
    const sy = 0.28 + 0.72 * grow, sx = (0.6 + 0.4 * grow) * (1 + 0.014 * Math.sin(T * 1.7 + l.p)), shrink = l.y < l.fade ? 0.45 + 0.55 * l.alpha : 1;
    X.save(); X.translate(l.x, l.y); X.rotate(l.rot); X.scale(sx * shrink, sy * shrink);
    X.globalAlpha = l.alpha * clamp(t / 0.22, 0, 1);
    X.save(); X.translate(0, l.h * 0.5 + l.h * 0.04); X.rotate(l.tas);                   // tassel
    X.strokeStyle = '#3a1a0e'; X.lineWidth = Math.max(1, l.w * 0.022); X.beginPath(); X.moveTo(0, 0); X.lineTo(0, l.h * 0.14); X.stroke();
    X.fillStyle = '#b8322a'; X.beginPath(); X.arc(0, l.h * 0.15, l.w * 0.045, 0, 6.29); X.fill();
    X.fillStyle = '#9a2622'; X.beginPath(); X.moveTo(-l.w * 0.03, l.h * 0.17); X.lineTo(l.w * 0.03, l.h * 0.17); X.lineTo(l.w * 0.075, l.h * 0.36); X.lineTo(-l.w * 0.075, l.h * 0.36); X.closePath(); X.fill();
    X.strokeStyle = 'rgba(255,150,110,.35)'; X.lineWidth = 0.6; for (let k = -2; k <= 2; k++) { X.beginPath(); X.moveTo(k * l.w * 0.012, l.h * 0.19); X.lineTo(k * l.w * 0.028, l.h * 0.355); X.stroke(); }
    X.restore();
    if (l.wish) { X.save(); X.translate(l.w * 0.16, l.h * 0.52); X.rotate(l.tas * 1.4 + 0.1 * Math.sin(T * 1.7 + l.p)); X.globalAlpha *= 0.85; X.strokeStyle = 'rgba(60,30,15,.8)'; X.lineWidth = 1; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, l.h * 0.08); X.stroke(); X.fillStyle = l.wish.c; X.fillRect(-l.w * 0.045, l.h * 0.08, l.w * 0.09, l.h * 0.36); X.fillStyle = 'rgba(255,255,255,.35)'; X.fillRect(-l.w * 0.02, l.h * 0.13, l.w * 0.04, l.h * 0.2); X.restore(); }   // the wish paper
    X.drawImage(l.spr.c, -l.spr.sw / 2, -l.spr.sh / 2, l.spr.sw, l.spr.sh);
    X.globalCompositeOperation = 'lighter';                                              // the flame breathes inside the paper
    const pulse = (0.42 + 0.35 * (f - 0.86) / 0.14) * (0.3 + 0.7 * ign);
    X.globalAlpha = l.alpha * clamp(pulse, 0.15, 0.85); const cr = l.w * 0.62 * f; X.drawImage(S.core, -cr, l.h * 0.17 - cr, cr * 2, cr * 2);
    X.globalAlpha = l.alpha * (0.75 + 0.25 * f); const fw = l.w * 0.14, fh = l.h * 0.2 * (0.85 + 0.3 * (f - 0.86) / 0.14);
    X.save(); X.translate(0, l.h * 0.41); X.transform(1, 0, clamp(-l.vx * 0.004 / K, -0.4, 0.4), 1, 0, 0); X.drawImage(S.flame, -fw / 2, -fh, fw, fh); X.restore();
    X.restore(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  }
  labels = labels.filter(b => T - b.t0 < (b.g.bloom ? 7.2 : 4.6));  /* t0 can be in the future: the word appears as it is said */
  for (const b of labels) {                                                              // the word, written softly beneath it
    const m = b.g.m, bl = b.g.bloom; if (!m.length && !bl) continue;
    let cx, cy; if (bl) { const u = Math.max(0, T - bl.t0 - 1.9), pz = bloomPose(bl, u); cx = clamp(bl.cx + pz.g.dx, 60, W - 60); cy = Math.min(H * 0.86, bl.cy + bl.S * 0.48 + Math.max(0, pz.g.dy)); }
    else { cx = m.reduce((s, l) => s + l.x, 0) / m.length; cy = Math.max(...m.map(l => l.y + l.h * 0.95)); }
    const age = T - b.t0, end = bl ? 7.2 : 4.6;
    const a = clamp((age - 0.5) / 0.5, 0, 1) * clamp((end - age) / 1, 0, 1), size = clamp((m[0] ? m[0].w : 50) * 0.62, 24, 52);
    X.globalAlpha = a; X.textAlign = 'center'; X.textBaseline = 'top';
    X.font = `600 ${Math.round(size)}px Fredoka, "Zen Maru Gothic", sans-serif`; X.shadowColor = 'rgba(255,190,100,.85)'; X.shadowBlur = 18;
    X.fillStyle = '#fff6df'; X.fillText(b.word, cx, cy + 6 * K);
    X.font = `500 ${Math.round(size * 0.42)}px "Zen Maru Gothic", sans-serif`; X.shadowBlur = 8; X.fillStyle = 'rgba(255,240,215,.85)'; if (OPT.japanese && b.ja) X.fillText(b.ja, cx, cy + 10 * K + size * 1.05);
    X.shadowBlur = 0; X.globalAlpha = 1;
  }
}

/* ================= sound: a fūrin-like glass bell, tuned to the yo scale ================= */
let ac = null, bus, dry, ambBus, master = null, ownAC = false, sndOn = OPT.sound !== false, ambOn = OPT.ambient !== false, voices = [], lastTaps = [], VOICE = {};
let soundMode = OPT.phonics === true;                                    // phonics: /h/ … /æ/ … /t/ … hat!   (off: just "hat!")
const SOUND_OF = { c: 'k', k: 'k' };                     // c says /k/; every other letter in the word list has its own sound file
function clip(buf, delay, level) {                       // the app's own American voice (Kokoro af_heart), never the browser's
  if (!ac || !sndOn || !buf) return 0;
  const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; g.gain.value = level || 1.05;
  src.connect(g); g.connect(dry); const sendR = ac.createGain(); sendR.gain.value = 0.12; g.connect(sendR); sendR.connect(bus);
  src.start(ac.currentTime + (delay || 0)); return buf.duration;
}
/* one voice at a time: a word that finishes while another is being sounded out waits its turn (its lanterns hold and glow),
   so sounds never pile up. Bells are music and may overlap; voices queue. voiceFree is in sky time (T). */
let voiceFree = 0;
const GAP = 0.35;
const nextVoice = (delay) => Math.max(delay || 0, voiceFree - T + GAP);
function sayLine(buf, delay, level) {                   // a whole line (praise) in the queue; returns when it starts
  const t = nextVoice(delay); if (!buf) return t;
  clip(buf, t, level); voiceFree = T + t + buf.duration; return t;
}
function say(word, delay, g, wholeOnly) {
  let t = nextVoice(delay);
  if (soundMode && !wholeOnly && decodable(word) && [...word].every(ch => PH[SOUND_OF[ch] || ch])) {
    [...word].forEach((ch, i) => {                       // each lantern lights up as its sound is said
      const d = PH[SOUND_OF[ch] || ch]; clip(d, t, 0.95);
      if (g) { const l = g.m.find(o => o.idx === i); if (l) l.sayAt = T + t; }
      t += Math.max(0.42, d.duration + 0.18);
    });
    t += 0.25;                                           // a breath, then the blended word
  }
  clip(VOICE[word], t, 1.1);
  voiceFree = T + t + (VOICE[word] ? VOICE[word].duration : 0.7);
  return t;
}
let PH = {};
/** what Tsunagi says when she visits: a different line each time (all in the app's voice pack), never the same twice running */
const PRAISE = [['well done everyone', 'Well done, everyone!'], ['great job everyone', 'Great job, everyone!'], ['good job everyone', 'Good job, everyone!'],
  ['wonderful', 'Wonderful!'], ['fantastic', 'Fantastic!'], ['brilliant', 'Brilliant!'], ['excellent', 'Excellent!'], ['you did it', 'You did it!'],
  ['way to go', 'Way to go!'], ['beautiful', 'Beautiful!'], ['superb', 'Superb!'], ['terrific', 'Terrific!'], ['keep going', 'Keep going!'],
  ['marvelous', 'Marvelous!'], ['outstanding', 'Outstanding!'], ['splendid', 'Splendid!'], ['awesome', 'Awesome!'], ['perfect', 'Perfect!'],
  ['nice work', 'Nice work!'], ['incredible', 'Incredible!']];
let praiseDeck = [], lastPraise = '';
function nextPraise() {
  for (let n = 0; n < PRAISE.length * 2; n++) {
    if (!praiseDeck.length) praiseDeck = shuffle(PRAISE.slice());
    const p = praiseDeck.pop(); if (p[0] !== lastPraise && (VOICE[p[0]] || !ac)) { lastPraise = p[0]; return p; }
  }
  return PRAISE[1];
}
/** a word's clip: the app's own voice pack (OPT.getWord), or a file beside the page */
function loadWord(key, text) {
  if (!ac || VOICE[key]) return;
  const p = OPT.getWord ? OPT.getWord(text || key, ac) : fetch(`${OPT.base}voice/${key}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b));
  Promise.resolve(p).then(buf => { if (buf) VOICE[key] = buf; }).catch(() => {});
}
/** phonics mode only for words that sound out simply: every letter has a sound, one short vowel, no silent e */
const DECODE = new Set('abcdefghijklmnoprstuvwxyz');   // every letter now has its sound (6 Dec 2026: j l r v w y z added)
function decodable(w) { return w.length <= 5 && [...w].every(c => DECODE.has(c)) && (w.match(/[aeiou]/g) || []).length === 1 && !(w.length > 3 && w.endsWith('e')); }
function startHum(g) {                                   // a half-made word hums softly, waiting for its last letter
  if (!ac || !sndOn || g.hum) return;
  const root = Math.min(...g.m.map(l => l.note)) / 2, out = ac.createGain(); out.gain.value = 0; out.connect(bus);
  const os = [root, root * 1.5].map((f, i) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; const v = ac.createGain(); v.gain.value = i ? 0.5 : 1; o.connect(v); v.connect(out); o.start(); return o; });
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.35; lg.gain.value = 0.006; lfo.connect(lg); lg.connect(out.gain); lfo.start();
  out.gain.setTargetAtTime(0.018, ac.currentTime, 0.8); g.hum = { out, os: [...os, lfo] };
}
function stopHum(g) {
  if (!g || !g.hum || !ac) return; const h = g.hum; g.hum = null;
  h.out.gain.cancelScheduledValues(ac.currentTime); h.out.gain.setTargetAtTime(0, ac.currentTime, 0.25); h.os.forEach(o => o.stop(ac.currentTime + 1.5));
}
const YO = [0, 2, 5, 7, 9];                     // D E G A B: no semitones, so any notes sound good together
const NOTES = []; for (let o = 0; o < 3; o++) for (const d of YO) { const f = 293.66 * Math.pow(2, (12 * o + d) / 12); if (f > 380 && f < 1800) NOTES.push(f); }
function impulse(sec, decay) {
  const len = Math.round(ac.sampleRate * sec), b = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0;
    for (let i = 0; i < len; i++) { const t = i / len, k = 0.35 + 0.6 * t; lp = lp * k + (Math.random() * 2 - 1) * (1 - k); d[i] = lp * Math.pow(1 - t, decay) * (i < ac.sampleRate * 0.012 ? 0 : 1) * 2.2; } }
  return b;
}
let noiseBuf = null;
function audio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  ac = OPT.audio || (AC ? new AC() : null); if (!ac) return; ownAC = !OPT.audio; if (ac.state === 'suspended') ac.resume();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.35;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.12;
  master = ac.createGain(); master.gain.value = OPT.volume;
  bus = ac.createGain(); const rev = ac.createConvolver(); rev.buffer = impulse(3.4, 2.8); const wet = ac.createGain(); wet.gain.value = 0.34;
  const pre = ac.createDelay(0.2); pre.delayTime.value = 0.03; const tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 5200;
  bus.connect(comp); bus.connect(pre); pre.connect(rev); rev.connect(tone); tone.connect(wet); wet.connect(comp);
  comp.connect(lim); lim.connect(master); master.connect(ac.destination);
  dry = comp;
  for (const ph of 'aeioubdfghkmnpstxjlrvwyzq') fetch(`${OPT.base}voice/phonics/${ph}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { PH[ph] = buf; }).catch(() => {});
  for (const [w] of WORDS) loadWord(w);
  loadWord('amazing', 'Amazing!'); for (const [k, txt] of PRAISE) loadWord(k, txt);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  ambBus = ac.createGain(); ambBus.gain.value = 0; ambBus.connect(bus);
  ambient();
  ambBus.gain.setTargetAtTime(ambOn ? 1 : 0, ac.currentTime + 0.3, 1.8);
}
function partialSet(bright) {                    // ratio, level, decay seconds: a small glass bell's uneven overtones give the shimmer
  return [[1, 1, 3.4], [1.0016, 0.42, 3.0], [2.32, 0.38 * bright, 1.9], [4.25, 0.2 * bright, 1.15], [6.63, 0.11 * bright, 0.7], [9.38, 0.055 * bright, 0.42], [0.5, 0.09, 2.4]];
}
function bell(x, y, level, pan, note, delay) {
  if (!ac || !sndOn) return;
  const now = ac.currentTime, t = now + 0.008 + (delay || 0);
  lastTaps = lastTaps.filter(s => now - s < 0.4); lastTaps.push(now);
  const freq = note || NOTES[clamp(Math.floor(x / W * NOTES.length), 0, NOTES.length - 1)];
  const vel = (level || 0.42) * rnd(0.9, 1.04) / (1 + 0.12 * (lastTaps.length - 1));
  const bright = 0.7 + 0.6 * (1 - clamp(y / H, 0, 1));                                   // higher in the sky sounds brighter
  const out = ac.createGain(); out.gain.value = vel;
  const pn = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pn) { pn.pan.value = pan != null ? pan : clamp(x / W * 1.6 - 0.8, -0.8, 0.8); out.connect(pn); pn.connect(bus); } else out.connect(bus);
  let end = t;
  for (const [r, a, d] of partialSet(bright)) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = freq * r * (1 + rnd(-0.0015, 0.0015));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * 0.22, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05); end = Math.max(end, t + d);
  }
  const strike = ac.createBufferSource(); strike.buffer = noiseBuf; const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, freq * 3.1); bp.Q.value = 1.6;
  const sg = ac.createGain(); sg.gain.setValueAtTime(0.05, t); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
  strike.connect(bp); bp.connect(sg); sg.connect(out); strike.start(t, Math.random()); strike.stop(t + 0.05);
  const air = ac.createBufferSource(); air.buffer = noiseBuf; air.loop = true; const ab = ac.createBiquadFilter(); ab.type = 'bandpass'; ab.frequency.value = freq; ab.Q.value = 28;
  const ag = ac.createGain(); ag.gain.setValueAtTime(0, t); ag.gain.linearRampToValueAtTime(0.07, t + 0.09); ag.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  air.connect(ab); ab.connect(ag); ag.connect(out); air.start(t); air.stop(t + 1.7);
  voices.push({ out, end });
  voices = voices.filter(v => v.end > now);
  if (voices.length > 14) { const v = voices.shift(); v.out.gain.cancelScheduledValues(now); v.out.gain.setTargetAtTime(0, now, 0.03); }  // gentle voice stealing
}
function ambient() {
  const br = ac.createBufferSource(); br.buffer = noiseBuf; br.loop = true;                // evening breeze
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; const bg = ac.createGain(); bg.gain.value = 0.05;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.06; lg.gain.value = 0.035; lfo.connect(lg); lg.connect(bg.gain); lfo.start();
  br.connect(lp); lp.connect(bg); bg.connect(ambBus); br.start(); ambNodes.push(br, lfo);
  const crickets = [[4380, -0.55, 0.006], [4720, 0.5, 0.005], [4120, 0.1, 0.0035]].map(([f, p, lv]) => {
    const o = ac.createOscillator(); o.frequency.value = f; const g = ac.createGain(); g.gain.value = 0;
    const pn = ac.createStereoPanner ? ac.createStereoPanner() : null; o.connect(g); if (pn) { pn.pan.value = p; g.connect(pn); pn.connect(ambBus); } else g.connect(ambBus);
    o.start(); ambNodes.push(o); return { g, lv, next: ac.currentTime + rnd(0.3, 2) };
  });
  const iv = setInterval(() => {
    if (!ac || !alive) return; const now = ac.currentTime;
    for (const c of crickets) while (c.next < now + 1.2) {
      const n = 3 + ((Math.random() * 2) | 0);
      for (let i = 0; i < n; i++) { const s = c.next + i * 0.062; c.g.gain.setValueAtTime(0, s); c.g.gain.linearRampToValueAtTime(c.lv, s + 0.008); c.g.gain.linearRampToValueAtTime(0, s + 0.03); }
      c.next += n * 0.062 + rnd(0.55, 1.4);
    }
  }, 400); timers.add(iv);
  (function chime() { later(() => { if (ac && ambOn && sndOn) bell(rnd(W * 0.5, W), H * 0.2, 0.05, rnd(-0.6, 0.6)); chime(); }, rnd(16000, 34000)); })();
}

/* ================= the frame ================= */
let last = performance.now(), slow = 0;
function frame(now) {
  if (!alive) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  if (dt > 0.026) slow += dt; else slow = Math.max(0, slow - dt * 0.5);                   // tablets that struggle get a lighter sky
  if (slow > 2.5 && Q > 0.66) { Q = 0.66; slow = 0; const keep = lanterns.map(l => { l.spr = null; return l; }); build(); keep.forEach(sprite); }
  px += (pxTarget - px) * Math.min(1, dt * (tiltOn ? 4 : 1.5)); py += (pyTarget - py) * Math.min(1, dt * 4);
  const drift = RM || tiltOn ? 0 : Math.sin(T * 0.05) * 0.25, ox = (px + drift), oy = py, night = nightAt();
  wash *= Math.exp(-dt * 0.55);

  X.drawImage(L.sky, 0, 0, W, H);
  const mwDrift = RM || realMW ? 0 : 1;                                                   // the real Milky Way stays fixed among its stars
  X.globalAlpha = 0.95 * night * night; X.drawImage(L.milky, -MG - ox * GAIN.milky + mwDrift * Math.sin(T * 0.017) * 10, -40 + oy * GAIN.vy + mwDrift * Math.cos(T * 0.013) * 6, W + 2 * MG, H + 80); X.globalAlpha = 1;

  for (const r of ripples) r.age = T - r.t0;
  ripples = ripples.filter(r => r.age < 1.5);
  X.globalCompositeOperation = 'lighter';
  for (const s of stars) {
    for (const r of ripples) { const d = Math.hypot(s.x - r.x, s.y - r.y), rad = r.age * 430 * K; if (Math.abs(d - rad) < 26 * K) s.b = Math.max(s.b, 0.9 * (1 - r.age / 1.5)); }
    s.b *= Math.exp(-dt * 2.2);
    const tw = RM ? 1 : 0.68 + 0.32 * Math.sin(T * s.f + s.p);
    const vis = s.mag != null ? clamp((night * 7.5 - 1.2 - s.mag) / 1.2, 0, 1) : s.born ? 1 : night * night;   // at dusk the brightest stars come out first
    if (vis <= 0) continue;
    const a = clamp(s.a * tw * vis + s.b, 0, 1), z = s.r * 4 * (1 + s.b * 0.8);
    X.globalAlpha = a; X.drawImage(s.c, s.x - z / 2 - ox * GAIN.star * s.d, s.y - z / 2 + oy * GAIN.vy * s.d, z, z);
  }
  X.globalAlpha = 1;
  if (realLines.length && night > 0.6) {                                          // the constellations, drawn very faintly
    X.globalAlpha = 0.05 * (night - 0.6) / 0.4; X.strokeStyle = '#c8d4ff'; X.lineWidth = Math.max(0.6, 0.8 * K); X.beginPath();
    for (const [a, b] of realLines) { X.moveTo(a[0] - ox * GAIN.star, a[1] + oy * GAIN.vy); X.lineTo(b[0] - ox * GAIN.star, b[1] + oy * GAIN.vy); }
    X.stroke(); X.globalAlpha = 1;
  }
  if (realMoon) drawRealMoon(realMoon, ox, oy, night);
  for (const r of ripples) { X.strokeStyle = `rgba(255,226,170,${(0.07 * (1 - r.age / 1.5)).toFixed(3)})`; X.lineWidth = 1.4; X.beginPath(); X.arc(r.x, r.y, r.age * 430 * K, 0, 6.29); X.stroke(); }

  if (!RM && night > 0.9 && T > nextMeteor) { const dir = Math.random() < 0.5 ? 1 : -1; meteors.push({ x: rnd(W * 0.15, W * 0.85), y: rnd(H * 0.04, H * 0.3), vx: dir * rnd(520, 760) * K, vy: rnd(190, 300) * K, life: 0 }); nextMeteor = T + rnd(14, 32); }
  for (const m of meteors) {
    m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
    const a = Math.sin(clamp(m.life / 0.9, 0, 1) * Math.PI), tl = 0.22;
    const gr = X.createLinearGradient(m.x, m.y, m.x - m.vx * tl, m.y - m.vy * tl); gr.addColorStop(0, `rgba(255,248,230,${(0.85 * a).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,248,230,0)');
    X.strokeStyle = gr; X.lineWidth = 1.6; X.beginPath(); X.moveTo(m.x, m.y); X.lineTo(m.x - m.vx * tl, m.y - m.vy * tl); X.stroke();
    X.globalAlpha = a; X.drawImage(S.spark, m.x - 6, m.y - 6, 12, 12); X.globalAlpha = 1;
  }
  meteors = meteors.filter(m => m.life < 0.9);
  X.globalCompositeOperation = 'source-over';

  for (const c of clouds) {
    if (!RM) c.x += c.v * dt; if (c.x > W + 40) c.x = -c.w - 40;
    const cx = c.x - ox * GAIN.cloud * c.d;
    X.globalAlpha = 0.75 + 0.25 * c.d; X.drawImage(c.img, cx, c.y, c.w, c.h);
    if (wash > 0.01) { X.globalAlpha = wash * 0.55 * c.d; X.drawImage(c.warm, cx, c.y, c.w, c.h); }  // the clouds catch the lantern light
  }
  X.globalAlpha = 1;
  if (night < 1) {                                                               // dusk: the sunset fades into night behind the stars
    X.globalAlpha = (1 - night) * 0.92; X.drawImage(L.dusk, 0, 0, W, H);
    X.globalCompositeOperation = 'lighter';
    for (const c of clouds) { X.globalAlpha = (1 - night) * 0.7; X.drawImage(c.warm, c.x - ox * GAIN.cloud * c.d, c.y + oy * GAIN.vy * 0.6, c.w, c.h); }    // pink sunset clouds
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  }

  drawMoon();
  X.drawImage(L.far, -MG - ox * GAIN.far, 0, W + 2 * MG, H);
  for (const b of beacons) { const a = 0.25 + 0.55 * Math.max(0, Math.sin(T * 1.1)); X.globalCompositeOperation = 'lighter'; X.globalAlpha = a; X.drawImage(S.spark, b.x - MG - ox * GAIN.far - 4, b.y - 4, 8, 8); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; }

  const tx = -MG - ox * GAIN.town; townX = tx;
  for (const s of sasa) {                                                                // Tanabata bamboo with wish papers
    const sway = RM ? 0 : Math.sin(T * 0.8 + s.p) * 0.6 + Math.sin(T * 1.9 + s.p) * 0.25;
    const bx = s.x + tx, tipX = bx + sway * 10 * K, tipY = s.base - s.h;
    X.strokeStyle = '#120d24'; X.lineWidth = 2.4 * K; X.beginPath(); X.moveTo(bx, s.base + 30 * K); X.quadraticCurveTo(bx + sway * 3 * K, s.base - s.h * 0.5, tipX, tipY); X.stroke();
    X.fillStyle = '#120d24';
    for (let k = 0; k < 9; k++) { const u = 0.3 + k * 0.08, lx = bx + (tipX - bx) * u * u, ly = s.base + (tipY - s.base) * u; X.beginPath(); X.ellipse(lx + (k % 2 ? 9 : -9) * K, ly, 9 * K, 2.4 * K, (k % 2 ? 0.4 : -0.4) + sway * 0.1, 0, 6.29); X.fill(); }
    for (const st of s.strips) {
      const lx = bx + (tipX - bx) * st.u * st.u + st.side * 7 * K, ly = s.base + (tipY - s.base) * st.u, a = (RM ? 0 : Math.sin(T * 1.4 + st.p) * 0.18) + sway * 0.12;
      X.save(); X.translate(lx, ly); X.rotate(a); X.globalAlpha = 0.72; X.fillStyle = st.c; X.fillRect(-1.6 * K, 0, 3.2 * K, st.l); X.restore();
    }
    X.globalAlpha = 1;
  }
  X.drawImage(L.town, tx, 0, W + 2 * MG, H);
  for (const w of windows) {                                                             // the town goes to sleep and wakes, one window at a time
    w.t -= dt; if (w.t < 0) { w.on = w.on ? 0 : 1; w.t = rnd(12, 50); }
    w.lv += (w.on - w.lv) * Math.min(1, dt * 0.8);
    if (w.lv < 0.02) continue;
    const x = w.x + tx;
    X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.35 * w.lv; X.drawImage(S.win, x - w.w * 1.5, w.y - w.h * 2, w.w * 4, w.h * 5);
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = 0.9 * w.lv; X.fillStyle = '#ffcd7c'; X.fillRect(x, w.y, w.w, w.h);
    if (w.w > 6) { X.fillStyle = 'rgba(70,35,15,.6)'; X.fillRect(x + w.w / 2 - 0.4, w.y, 0.8, w.h); X.fillRect(x, w.y + w.h / 2 - 0.4, w.w, 0.8); }
  }
  X.globalAlpha = 1;

  for (const press of presses.values()) if (!press.done && T - press.t > 0.55) {          // a long press: the lantern becomes a wish lantern
    press.done = true; const l = press.l;
    if (l && lanterns.includes(l) && !l.grp) { lanterns.splice(lanterns.indexOf(l), 1); const f = l.fam; if (f) { f.live = f.live.filter(o => o !== l); f.left.unshift({ ch: l.letter, idx: l.idx }); } }
    wishLantern(press.x, press.y);
  }
  stepLanterns(dt); drawLanterns(); drawBlooms(dt); stepFireworks(dt); drawVisitor();

  X.globalCompositeOperation = 'lighter';
  for (const p of sparks) { p.life -= dt; p.vx *= Math.exp(-dt * 2.5); p.vy = p.vy * Math.exp(-dt * 2.5) - 22 * K * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life > 0) { X.globalAlpha = clamp(p.life, 0, 1); X.drawImage(S.spark, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } }
  sparks = sparks.filter(p => p.life > 0);
  for (const r of ripples) if (r.age < 0.4) { const a = 1 - r.age / 0.4, z = 90 * K * easeOutCubic(r.age / 0.4); X.globalAlpha = a * 0.8; X.drawImage(S.core, r.x - z / 2, r.y - z / 2 + 10 * K, z, z); }  // ignition flash
  X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  X.drawImage(L.vig, 0, 0, W, H);
  drawCard();
  rafId = requestAnimationFrame(frame);
}

/* ================= Phase 3: word blooms, secrets of the sky ================= */
/* Every finished word becomes a little constellation story. Pictures are drawn on a 100×100 grid as star-and-line
   strokes; a tag lets part of a picture move on its own (legs, tail, wheels, a lid, steam…). */
const PICS = {
  cat: { a: 'walk', s: [
    { p: [[70, 30], [72, 18], [78, 26], [84, 26], [90, 18], [91, 30], [89, 38], [80, 42], [72, 38], [70, 30]] },
    { p: [[72, 40], [60, 44], [40, 44], [28, 48], [26, 58], [30, 64], [62, 64], [72, 58], [76, 44]] },
    { p: [[33, 63], [32, 79]], t: 'legA' }, { p: [[43, 64], [44, 79]], t: 'legB' }, { p: [[58, 64], [58, 79]], t: 'legB' }, { p: [[67, 62], [70, 79]], t: 'legA' },
    { p: [[27, 50], [18, 44], [12, 32], [16, 22]], t: 'tail' }, { p: [[77, 31]], t: 'eye' }, { p: [[84, 31]], t: 'eye' }] },
  dog: { a: 'run', s: [
    { p: [[74, 26], [84, 23], [92, 29], [93, 35], [84, 38], [76, 35], [74, 26]] }, { p: [[76, 27], [70, 37], [75, 42]], t: 'ear' },
    { p: [[74, 37], [66, 42], [42, 42], [30, 46], [28, 56], [34, 60], [62, 60], [72, 53], [74, 40]] },
    { p: [[34, 60], [28, 76]], t: 'legA' }, { p: [[44, 60], [47, 76]], t: 'legB' }, { p: [[60, 60], [57, 76]], t: 'legB' }, { p: [[68, 57], [74, 72]], t: 'legA' },
    { p: [[30, 46], [21, 37], [18, 27]], t: 'tail' }, { p: [[84, 29]], t: 'eye' }, { p: [[93, 32]] }] },
  sun: { a: 'rise', s: [
    { p: Array.from({ length: 13 }, (_, i) => [50 + 19 * Math.cos(i / 12 * 6.283), 50 + 19 * Math.sin(i / 12 * 6.283)]) },
    ...Array.from({ length: 8 }, (_, i) => ({ p: [[50 + 27 * Math.cos(i / 8 * 6.283), 50 + 27 * Math.sin(i / 8 * 6.283)], [50 + 40 * Math.cos(i / 8 * 6.283), 50 + 40 * Math.sin(i / 8 * 6.283)]], t: 'ray' })),
    { p: [[43, 46]] }, { p: [[57, 46]] }, { p: [[42, 55], [50, 60], [58, 55]] }] },
  pig: { a: 'trot', s: [
    { p: Array.from({ length: 13 }, (_, i) => [48 + 26 * Math.cos(i / 12 * 6.283), 54 + 16 * Math.sin(i / 12 * 6.283)]) },
    { p: Array.from({ length: 11 }, (_, i) => [77 + 12 * Math.cos(i / 10 * 6.283), 46 + 12 * Math.sin(i / 10 * 6.283)]) },
    { p: Array.from({ length: 7 }, (_, i) => [90 + 4 * Math.cos(i / 6 * 6.283), 48 + 5 * Math.sin(i / 6 * 6.283)]) },
    { p: [[70, 37], [71, 28], [78, 34]], t: 'ear' }, { p: [[79, 42]], t: 'eye' },
    { p: [[34, 66], [33, 80]], t: 'legA' }, { p: [[44, 69], [45, 81]], t: 'legB' }, { p: [[56, 69], [56, 81]], t: 'legA' }, { p: [[64, 65], [65, 78]], t: 'legB' },
    { p: [[22, 50], [15, 46], [16, 39], [23, 40], [20, 47]], t: 'tail' }] },
  hat: { a: 'float', s: [
    { p: [[34, 28], [66, 28], [64, 62], [36, 62], [34, 28]] }, { p: [[18, 64], [82, 64], [78, 71], [22, 71], [18, 64]] },
    { p: [[36, 54], [64, 54]] }, { p: [[60, 50], [70, 42], [72, 50]] }] },
  bus: { a: 'drive', s: [
    { p: [[10, 32], [84, 32], [92, 40], [92, 66], [10, 66], [10, 32]] },
    ...[16, 32, 48, 64].map(x => ({ p: [[x, 38], [x + 12, 38], [x + 12, 50], [x, 50], [x, 38]] })),
    { p: [[78, 38], [88, 42], [88, 50], [78, 50], [78, 38]] }, { p: [[92, 60], [95, 60]] },
    { p: Array.from({ length: 9 }, (_, i) => [28 + 8 * Math.cos(i / 8 * 6.283), 68 + 8 * Math.sin(i / 8 * 6.283)]), t: 'wheel' },
    { p: [[28, 61], [28, 75]], t: 'wheel' },
    { p: Array.from({ length: 9 }, (_, i) => [74 + 8 * Math.cos(i / 8 * 6.283), 68 + 8 * Math.sin(i / 8 * 6.283)]), t: 'wheel2' },
    { p: [[74, 61], [74, 75]], t: 'wheel2' }] },
  fox: { a: 'leap', s: [
    { p: [[72, 30], [74, 16], [80, 25], [86, 25], [92, 16], [93, 30], [89, 37], [98, 42], [87, 44], [76, 38], [72, 30]] },
    { p: [[74, 39], [60, 45], [40, 45], [30, 51], [34, 59], [60, 59], [72, 53]] },
    { p: [[38, 59], [33, 73]], t: 'legA' }, { p: [[46, 59], [49, 73]], t: 'legB' }, { p: [[60, 59], [57, 73]], t: 'legB' }, { p: [[68, 57], [73, 71]], t: 'legA' },
    { p: [[30, 51], [18, 48], [6, 40], [10, 32], [21, 36], [30, 45]], t: 'tail' }, { p: [[84, 30]], t: 'eye' }] },
  bed: { a: 'sleep', s: [
    { p: [[12, 76], [12, 30], [24, 30], [24, 50]] }, { p: [[24, 50], [90, 50], [90, 76]] }, { p: [[12, 62], [90, 62]] },
    { p: [[26, 41], [40, 41], [40, 50], [26, 50], [26, 41]] }, { p: [[42, 45], [88, 45], [88, 62], [42, 62], [42, 45]] }] },
  cup: { a: 'steam', s: [
    { p: [[28, 42], [72, 42], [67, 76], [33, 76], [28, 42]] }, { p: [[71, 50], [82, 50], [84, 60], [79, 67], [68, 67]] },
    { p: [[20, 80], [80, 80]] },
    { p: [[42, 36], [38, 28], [44, 20], [40, 12]], t: 'steam' }, { p: [[56, 36], [52, 28], [58, 20], [54, 12]], t: 'steam2' }] },
  box: { a: 'open', s: [
    { p: [[24, 44], [64, 44], [64, 80], [24, 80], [24, 44]] }, { p: [[64, 44], [80, 34], [80, 70], [64, 80]] },
    { p: [[22, 44], [64, 44], [80, 34], [38, 34], [22, 44]], t: 'lid' }, { p: [[44, 44], [44, 80]] }] },
  map: { a: 'unfold', s: [
    { p: [[12, 30], [37, 24], [62, 30], [88, 24], [88, 74], [62, 80], [37, 74], [12, 80], [12, 30]] },
    { p: [[37, 24], [37, 74]] }, { p: [[62, 30], [62, 80]] },
    { p: [[20, 66], [30, 54], [45, 60], [55, 46], [69, 50], [76, 38]], t: 'route' },
    { p: [[72, 31], [81, 40]], t: 'route' }, { p: [[81, 31], [72, 40]], t: 'route' }] },
  bag: { a: 'swing', s: [
    { p: [[22, 46], [78, 46], [84, 82], [16, 82], [22, 46]] }, { p: [[35, 46], [37, 27], [50, 20], [63, 27], [65, 46]] },
    { p: [[22, 46], [50, 60], [78, 46]] }, { p: [[50, 60]] }, { p: [[30, 70], [70, 70]] }] },
  pen: { a: 'write', s: [
    { p: [[22, 78], [27, 70], [70, 27], [79, 22], [74, 31], [31, 74], [22, 78]] }, { p: [[60, 37], [68, 45]] }, { p: [[22, 78]] }] },
};
/* ⭐ More word pictures (6 Dec 2026): the short words used most across the units. Same 100×100 star grid.
   C(cx, cy, rx, ry, n, fromDeg, toDeg) gives n+1 points round an ellipse (0° = right, 90° = down). */
const C = (cx, cy, rx, ry = rx, n = 12, a0 = 0, a1 = 360) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const legs4 = (y0, y1, xs) => xs.map((x, i) => ({ p: [[x, y0], [x + (i % 2 ? 2 : -2), y1]], t: i % 3 === 0 ? 'legA' : 'legB' }));
const MORE_PICS = {
  bird: { a: 'fly', s: [
    { p: C(48, 56, 18, 11, 12) }, { p: C(70, 46, 8, 8, 10) }, { p: [[77, 44], [87, 47], [77, 50]] }, { p: [[72, 44]], t: 'eye' },
    { p: [[31, 54], [16, 46], [20, 56], [16, 64], [31, 59]] },
    { p: [[42, 50], [36, 30], [50, 38], [58, 50]], t: 'wingA' }, { p: [[46, 67], [44, 76]] }, { p: [[54, 67], [55, 76]] }] },
  frog: { a: 'hop', s: [
    { p: C(50, 58, 24, 16, 14) }, { p: C(38, 40, 7, 7, 10) }, { p: C(62, 40, 7, 7, 10) }, { p: [[38, 40]], t: 'eye' }, { p: [[62, 40]], t: 'eye' },
    { p: [[38, 60], [50, 66], [62, 60]] },
    { p: [[30, 70], [22, 80], [32, 80]], t: 'legA' }, { p: [[70, 70], [78, 80], [68, 80]], t: 'legB' }] },
  horse: { a: 'trot', s: [
    { p: [[70, 40], [76, 22], [80, 16], [92, 26], [90, 32], [82, 30], [78, 42]] }, { p: [[79, 17], [82, 10]], t: 'ear' }, { p: [[84, 22]], t: 'eye' },
    { p: [[72, 36], [64, 28], [60, 34], [68, 42]] },
    { p: [[78, 42], [74, 52], [68, 58], [32, 58], [24, 50], [28, 42], [70, 40]] },
    { p: [[32, 58], [30, 82]], t: 'legA' }, { p: [[40, 58], [42, 82]], t: 'legB' }, { p: [[62, 58], [60, 82]], t: 'legB' }, { p: [[70, 56], [73, 82]], t: 'legA' },
    { p: [[26, 46], [16, 52], [12, 66]], t: 'tail' }] },
  koala: { a: 'sway', s: [
    { p: C(50, 46, 20, 18, 14) }, { p: C(28, 34, 10, 10, 10) }, { p: C(72, 34, 10, 10, 10) },
    { p: C(50, 50, 5, 7, 8) }, { p: [[42, 42]], t: 'eye' }, { p: [[58, 42]], t: 'eye' },
    { p: C(50, 76, 16, 12, 12) }, { p: [[86, 10], [86, 96]] }, { p: [[64, 72], [86, 66]] }] },
  lion: { a: 'walk', s: [
    { p: C(74, 38, 16, 16, 18) }, { p: C(74, 38, 9, 9, 12) }, { p: [[71, 36]], t: 'eye' }, { p: [[78, 36]], t: 'eye' }, { p: [[72, 42], [74, 44], [76, 42]] },
    { p: [[60, 46], [34, 46], [26, 54], [30, 62], [62, 62], [66, 52]] },
    ...legs4(62, 80, [32, 42, 56, 64]), { p: [[26, 52], [14, 46], [10, 36], [8, 32]], t: 'tail' }, { p: [[8, 32]], t: 'tail' }] },
  panda: { a: 'sway', s: [
    { p: C(50, 40, 20, 17, 14) }, { p: C(32, 25, 6, 6, 8) }, { p: C(68, 25, 6, 6, 8) },
    { p: C(42, 40, 5, 6, 8) }, { p: C(58, 40, 5, 6, 8) }, { p: [[42, 40]], t: 'eye' }, { p: [[58, 40]], t: 'eye' }, { p: [[48, 48], [50, 50], [52, 48]] },
    { p: C(50, 72, 22, 16, 14) }, { p: [[30, 64], [22, 74], [28, 80]] }, { p: [[70, 64], [78, 74], [72, 80]] }, { p: [[76, 58], [82, 48], [88, 40]] }] },
  snake: { a: 'slither', s: [
    { p: [[8, 58], [18, 50], [30, 56], [40, 64], [50, 58], [60, 50], [70, 56], [78, 60]], t: 'body' },
    { p: [[10, 64], [20, 58], [30, 64], [40, 72], [50, 66], [60, 58], [70, 64], [78, 68]], t: 'body' }, { p: [[8, 58], [10, 64]], t: 'body' },
    { p: [[78, 60], [86, 52], [95, 56], [92, 66], [78, 68]], t: 'body' }, { p: [[88, 56]], t: 'eye' }, { p: [[95, 61], [100, 59], [99, 64]], t: 'body' }] },
  tiger: { a: 'walk', s: [
    { p: C(76, 38, 11, 10, 12) }, { p: [[68, 30], [68, 22], [74, 28]], t: 'ear' }, { p: [[84, 30], [86, 22], [80, 27]] }, { p: [[72, 36]], t: 'eye' }, { p: [[80, 36]], t: 'eye' },
    { p: [[66, 44], [34, 44], [26, 52], [30, 62], [64, 62], [68, 52]] },
    { p: [[40, 44], [44, 52]] }, { p: [[50, 44], [53, 54]] }, { p: [[58, 44], [61, 52]] }, { p: [[46, 62], [44, 56]] },
    ...legs4(62, 80, [32, 42, 56, 64]), { p: [[26, 50], [16, 44], [12, 34], [16, 28]], t: 'tail' }] },
  zebra: { a: 'trot', s: [
    { p: [[70, 40], [76, 22], [80, 16], [92, 26], [90, 32], [82, 30], [78, 42]] }, { p: [[79, 17], [82, 10]], t: 'ear' }, { p: [[84, 22]], t: 'eye' },
    { p: [[78, 42], [74, 52], [68, 58], [32, 58], [24, 50], [28, 42], [70, 40]] },
    { p: [[36, 42], [40, 58]] }, { p: [[46, 41], [50, 58]] }, { p: [[56, 41], [60, 58]] }, { p: [[74, 26], [80, 34]] },
    { p: [[32, 58], [30, 82]], t: 'legA' }, { p: [[40, 58], [42, 82]], t: 'legB' }, { p: [[62, 58], [60, 82]], t: 'legB' }, { p: [[70, 56], [73, 82]], t: 'legA' },
    { p: [[26, 46], [16, 52], [12, 66]], t: 'tail' }] },
  bear: { a: 'walk', s: [
    { p: C(74, 40, 12, 11, 12) }, { p: C(66, 30, 4, 4, 8) }, { p: C(82, 30, 4, 4, 8) }, { p: [[71, 38]], t: 'eye' }, { p: [[79, 38]], t: 'eye' }, { p: [[86, 44], [90, 44]] },
    { p: [[64, 46], [52, 40], [34, 40], [22, 48], [22, 62], [66, 62], [68, 52]] },
    ...legs4(62, 80, [28, 38, 54, 64])] },
  camel: { a: 'walk', s: [
    { p: [[86, 22], [94, 24], [92, 30], [84, 28]] }, { p: [[88, 25]], t: 'eye' },
    { p: [[84, 28], [76, 50], [66, 50], [60, 36], [52, 48], [44, 34], [34, 48], [26, 52], [28, 60], [74, 60], [80, 52]] },
    ...legs4(60, 84, [32, 40, 62, 70]), { p: [[26, 54], [20, 64]], t: 'tail' }] },
  mouse: { a: 'run', s: [
    { p: [[70, 56], [58, 44], [40, 42], [28, 50], [30, 62], [70, 62], [84, 58], [70, 56]] }, { p: C(62, 40, 7, 7, 10) },
    { p: [[78, 55]], t: 'eye' }, { p: [[84, 58], [92, 54]] }, { p: [[84, 60], [92, 62]] },
    { p: [[36, 62], [34, 70]], t: 'legA' }, { p: [[60, 62], [62, 70]], t: 'legB' },
    { p: [[28, 54], [16, 50], [10, 60], [4, 56]], t: 'tail' }] },
  fish: { a: 'swim', s: [
    { p: [[78, 50], [64, 38], [44, 38], [30, 50], [44, 62], [64, 62], [78, 50]] }, { p: [[68, 47]], t: 'eye' }, { p: [[52, 40], [56, 60]] },
    { p: [[30, 50], [16, 38], [18, 50], [16, 62], [30, 50]], t: 'tail' }] },
  shark: { a: 'swim', s: [
    { p: [[90, 54], [72, 44], [44, 42], [24, 50], [44, 60], [72, 60], [90, 54]] }, { p: [[52, 43], [58, 26], [64, 43]] }, { p: [[78, 50]], t: 'eye' },
    { p: [[56, 60], [52, 70], [62, 61]] }, { p: [[24, 50], [10, 38], [14, 52], [10, 64], [24, 50]], t: 'tail' }] },
  whale: { a: 'swim', s: [
    { p: [[84, 56], [80, 42], [64, 36], [40, 40], [26, 52], [40, 64], [70, 66], [84, 56]] }, { p: [[72, 50]], t: 'eye' }, { p: [[62, 58], [76, 58]] },
    { p: [[26, 52], [12, 40], [16, 52], [12, 64], [26, 52]], t: 'tail' },
    { p: [[62, 36], [60, 26], [54, 20]], t: 'steam' }, { p: [[62, 36], [64, 26], [70, 20]], t: 'steam2' }] },
  crab: { a: 'scuttle', s: [
    { p: C(50, 58, 20, 12, 14) }, { p: [[44, 46], [42, 38]] }, { p: [[56, 46], [58, 38]] }, { p: [[42, 37]], t: 'eye' }, { p: [[58, 37]], t: 'eye' },
    { p: [[30, 52], [20, 40], [14, 32], [22, 34], [20, 40]] }, { p: [[70, 52], [80, 40], [86, 32], [78, 34], [80, 40]] },
    { p: [[34, 64], [22, 72]], t: 'legA' }, { p: [[38, 68], [28, 78]], t: 'legB' }, { p: [[66, 64], [78, 72]], t: 'legB' }, { p: [[62, 68], [72, 78]], t: 'legA' }] },
  cow: { a: 'walk', s: [
    { p: [[72, 36], [86, 34], [92, 46], [84, 52], [74, 48], [72, 36]] }, { p: [[74, 34], [70, 26]] }, { p: [[84, 33], [88, 26]] }, { p: [[80, 40]], t: 'eye' },
    { p: [[72, 42], [64, 40], [28, 40], [22, 48], [24, 62], [70, 62], [74, 50]] }, { p: C(42, 50, 6, 5, 8) },
    ...legs4(62, 82, [28, 38, 58, 68]), { p: [[22, 44], [14, 54], [14, 64]], t: 'tail' }] },
  sheep: { a: 'trot', s: [
    { p: C(50, 50, 26, 15, 22).map(([x, y], i) => [x + (i % 2 ? 0 : 3 * Math.sign(x - 50)), y + (i % 2 ? 0 : 3 * Math.sign(y - 50))]) },
    { p: C(80, 44, 8, 7, 10) }, { p: [[83, 42]], t: 'eye' }, { p: [[74, 40], [70, 34]], t: 'ear' },
    ...legs4(62, 80, [34, 44, 56, 66])] },
  bat: { a: 'fly', s: [
    { p: C(50, 52, 7, 9, 10) }, { p: [[46, 44], [44, 36], [48, 42]] }, { p: [[54, 44], [56, 36], [52, 42]] }, { p: [[48, 50]], t: 'eye' }, { p: [[52, 50]], t: 'eye' },
    { p: [[44, 50], [32, 40], [16, 42], [22, 50], [14, 56], [26, 56], [34, 62], [44, 56]], t: 'wingA' },
    { p: [[56, 50], [68, 40], [84, 42], [78, 50], [86, 56], [74, 56], [66, 62], [56, 56]], t: 'wingB' }] },
  ant: { a: 'walk', s: [
    { p: C(30, 56, 9, 7, 10) }, { p: C(48, 56, 6, 5, 8) }, { p: C(64, 54, 7, 6, 10) }, { p: [[66, 52]], t: 'eye' },
    { p: [[68, 48], [72, 38], [78, 34]] }, { p: [[64, 48], [64, 38], [70, 32]] },
    { p: [[44, 60], [38, 72]], t: 'legA' }, { p: [[48, 61], [48, 74]], t: 'legB' }, { p: [[52, 60], [58, 72]], t: 'legA' }] },
  cake: { a: 'steam', s: [
    { p: [[22, 56], [78, 56], [78, 80], [22, 80], [22, 56]] }, { p: [[28, 40], [72, 40], [72, 56], [28, 56], [28, 40]] },
    { p: [[22, 64], [30, 68], [38, 64], [46, 68], [54, 64], [62, 68], [70, 64], [78, 68]] }, { p: [[14, 82], [86, 82]] },
    { p: [[40, 40], [40, 30]] }, { p: [[60, 40], [60, 30]] }, { p: [[40, 26], [38, 22], [40, 18]], t: 'steam' }, { p: [[60, 26], [58, 22], [60, 18]], t: 'steam2' }] },
  pizza: { a: 'spin', s: [
    { p: C(50, 50, 32, 32, 18) }, { p: C(50, 50, 26, 26, 16) }, { p: [[50, 18], [50, 82]] }, { p: [[18, 50], [82, 50]] }, { p: [[27, 27], [73, 73]] }, { p: [[73, 27], [27, 73]] },
    { p: C(40, 36, 3, 3, 6) }, { p: C(62, 42, 3, 3, 6) }, { p: C(38, 62, 3, 3, 6) }, { p: C(62, 64, 3, 3, 6) }] },
  apple: { a: 'wobble', s: [
    { p: [[50, 34], [40, 28], [26, 32], [20, 48], [26, 68], [40, 80], [50, 76], [60, 80], [74, 68], [80, 48], [74, 32], [60, 28], [50, 34]] },
    { p: [[50, 34], [52, 20]] }, { p: [[52, 24], [62, 16], [70, 20], [60, 26], [52, 24]] }, { p: [[32, 44], [30, 52]] }] },
  peach: { a: 'wobble', s: [
    { p: [[50, 30], [34, 30], [22, 46], [24, 64], [38, 78], [50, 80], [62, 78], [76, 64], [78, 46], [66, 30], [50, 30]] }, { p: [[50, 30], [46, 50], [50, 78]] },
    { p: [[50, 30], [42, 18], [56, 20], [50, 30]] }, { p: [[50, 30], [62, 22], [70, 26], [58, 30]] }] },
  melon: { a: 'wobble', s: [
    { p: C(50, 54, 28, 26, 20) }, { p: [[50, 28], [44, 54], [50, 80]] }, { p: [[50, 28], [34, 54], [42, 78]] }, { p: [[50, 28], [66, 54], [58, 78]] },
    { p: [[50, 28], [50, 20], [56, 16]] }] },
  lemon: { a: 'wobble', s: [
    { p: [[16, 52], [24, 38], [40, 30], [60, 30], [76, 38], [84, 52], [76, 64], [60, 72], [40, 72], [24, 64], [16, 52]] }, { p: [[84, 52], [90, 52]] }, { p: [[16, 52], [10, 52]] },
    { p: [[40, 40], [50, 38]] }] },
  donut: { a: 'spin', s: [
    { p: C(50, 50, 30, 30, 18) }, { p: C(50, 50, 11, 11, 10) }, { p: C(50, 50, 22, 22, 16, 200, 340) },
    { p: [[34, 34], [36, 38]] }, { p: [[62, 30], [64, 34]] }, { p: [[70, 52], [72, 56]] }, { p: [[30, 60], [32, 64]] }, { p: [[50, 72], [54, 72]] }] },
  pie: { a: 'steam', s: [
    { p: [[16, 60], [84, 60], [76, 76], [24, 76], [16, 60]] }, { p: [[16, 60], [28, 50], [50, 46], [72, 50], [84, 60]] },
    { p: [[36, 52], [42, 58]] }, { p: [[50, 50], [50, 58]] }, { p: [[64, 52], [58, 58]] },
    { p: [[40, 42], [36, 34], [42, 26], [38, 18]], t: 'steam' }, { p: [[60, 42], [56, 34], [62, 26], [58, 18]], t: 'steam2' }] },
  soup: { a: 'steam', s: [
    { p: [[16, 50], [84, 50], [78, 66], [64, 76], [36, 76], [22, 66], [16, 50]] }, { p: [[40, 76], [36, 82], [64, 82], [60, 76]] },
    { p: [[70, 50], [86, 30]] },
    { p: [[40, 44], [36, 36], [42, 28], [38, 20]], t: 'steam' }, { p: [[56, 44], [52, 36], [58, 28], [54, 20]], t: 'steam2' }] },
  rice: { a: 'steam', s: [
    { p: [[18, 50], [82, 50], [76, 66], [62, 76], [38, 76], [24, 66], [18, 50]] }, { p: [[40, 76], [38, 82], [62, 82], [60, 76]] },
    { p: C(50, 50, 30, 12, 12, 180, 360) }, { p: [[66, 30], [92, 50]] }, { p: [[60, 32], [86, 54]] },
    { p: [[42, 34], [38, 26], [44, 18]], t: 'steam' }, { p: [[54, 34], [50, 26], [56, 18]], t: 'steam2' }] },
  juice: { a: 'float', s: [
    { p: [[32, 34], [68, 34], [64, 82], [36, 82], [32, 34]] }, { p: [[33, 46], [67, 46]] }, { p: [[56, 34], [62, 14], [70, 12]] },
    { p: C(70, 34, 8, 8, 10, 180, 360) }, { p: [[46, 60]] }, { p: [[54, 70]] }] },
  milk: { a: 'wobble', s: [
    { p: [[32, 36], [68, 36], [68, 84], [32, 84], [32, 36]] }, { p: [[32, 36], [40, 22], [60, 22], [68, 36]] }, { p: [[40, 22], [50, 36], [60, 22]] },
    { p: [[44, 16], [56, 16], [56, 22], [44, 22], [44, 16]] }, { p: C(50, 60, 9, 9, 10) }] },
  egg: { a: 'wobble', s: [
    { p: [[50, 18], [36, 26], [28, 46], [30, 66], [40, 80], [50, 82], [60, 80], [70, 66], [72, 46], [64, 26], [50, 18]] }, { p: [[40, 38], [38, 46]] }] },
  bread: { a: 'float', s: [
    { p: [[24, 80], [24, 46], [18, 38], [22, 26], [36, 20], [50, 24], [64, 20], [78, 26], [82, 38], [76, 46], [76, 80], [24, 80]] }, { p: [[32, 46], [68, 46]] }] },
  sushi: { a: 'wobble', s: [
    { p: [[20, 56], [80, 56], [82, 70], [18, 70], [20, 56]] }, { p: [[16, 56], [30, 44], [70, 42], [86, 52], [80, 56]] },
    { p: [[34, 48], [40, 54]] }, { p: [[50, 46], [56, 52]] }, { p: [[66, 46], [72, 52]] }, { p: [[46, 56], [46, 70], [54, 70], [54, 56]] }] },
  house: { a: 'steam', s: [
    { p: [[20, 50], [50, 24], [80, 50]] }, { p: [[26, 46], [26, 82], [74, 82], [74, 46]] }, { p: [[44, 82], [44, 62], [56, 62], [56, 82]] },
    { p: [[60, 52], [68, 52], [68, 60], [60, 60], [60, 52]] }, { p: [[64, 34], [64, 22], [70, 22], [70, 40]] },
    { p: [[66, 18], [62, 10], [68, 4]], t: 'steam' }, { p: [[68, 18], [72, 10], [68, 4]], t: 'steam2' }] },
  park: { a: 'sway', s: [
    { p: [[34, 82], [34, 56]] }, { p: C(34, 40, 18, 18, 14) }, { p: [[34, 60], [26, 50]] },
    { p: [[56, 66], [88, 66]] }, { p: [[56, 72], [88, 72]] }, { p: [[60, 66], [60, 82]] }, { p: [[84, 66], [84, 82]] }, { p: [[56, 66], [56, 58], [88, 58], [88, 66]] },
    { p: [[8, 84], [94, 84]] }] },
  heart: { a: 'beat', s: [
    { p: [[50, 34], [42, 24], [28, 22], [18, 32], [18, 46], [28, 60], [50, 80], [72, 60], [82, 46], [82, 32], [72, 22], [58, 24], [50, 34]] }] },
  star: { a: 'twinkle', s: [
    { p: Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 36; return [50 + r * Math.cos(a), 52 + r * Math.sin(a)]; }) }] },
  moon: { a: 'float', s: [
    { p: [...C(50, 50, 32, 32, 14, 290, 70), [52, 72], [46, 61], [44, 50], [46, 39], [52, 28], [61, 20]] },
    { p: [[30, 42]], t: 'eye' }, { p: [[26, 56], [32, 60], [37, 57]] }] },
  book: { a: 'open', s: [
    { p: [[50, 30], [34, 24], [14, 28], [14, 74], [34, 70], [50, 76], [66, 70], [86, 74], [86, 28], [66, 24], [50, 30]] }, { p: [[50, 30], [50, 76]] },
    { p: [[22, 38], [42, 36]] }, { p: [[22, 48], [42, 46]] }, { p: [[22, 58], [42, 56]] }, { p: [[58, 36], [78, 38]] }, { p: [[58, 46], [78, 48]] }] },
  bike: { a: 'drive', s: [
    { p: C(26, 64, 14, 14, 12), t: 'wheel' }, { p: [[26, 50], [26, 78]], t: 'wheel' }, { p: C(74, 64, 14, 14, 12), t: 'wheel2' }, { p: [[74, 50], [74, 78]], t: 'wheel2' },
    { p: [[26, 64], [42, 64], [62, 44], [36, 44], [26, 64]] }, { p: [[42, 64], [36, 40], [30, 40], [42, 40]] }, { p: [[74, 64], [64, 36], [70, 32]] }] },
  chair: { a: 'wobble', s: [
    { p: [[30, 18], [30, 56], [70, 56]] }, { p: [[30, 56], [30, 84]] }, { p: [[70, 56], [70, 84]] }, { p: [[30, 28], [42, 28]] }, { p: [[30, 40], [42, 40]] }, { p: [[36, 56], [36, 78]] }] },
  desk: { a: 'wobble', s: [
    { p: [[12, 44], [88, 44], [88, 50], [12, 50], [12, 44]] }, { p: [[18, 50], [18, 84]] }, { p: [[82, 50], [82, 84]] },
    { p: [[56, 50], [56, 70], [82, 70]] }, { p: [[64, 60], [74, 60]] }, { p: [[24, 44], [24, 32], [40, 32], [40, 44]] }] },
  drum: { a: 'beat', s: [
    { p: C(50, 40, 28, 9, 16) }, { p: [[22, 40], [22, 70]] }, { p: [[78, 40], [78, 70]] }, { p: C(50, 70, 28, 9, 10, 0, 180) },
    { p: [[22, 44], [36, 66], [50, 46], [64, 66], [78, 44]] }, { p: [[30, 20], [44, 36]], t: 'legA' }, { p: [[72, 18], [56, 36]], t: 'legB' }] },
  ball: { a: 'bounce', s: [
    { p: C(50, 50, 28, 28, 16) }, { p: [[22, 50], [78, 50]] }, { p: C(50, 50, 14, 28, 10, 270, 450) }, { p: C(50, 50, 14, 28, 10, 90, 270) }] },
  clock: { a: 'tick', s: [
    { p: C(50, 52, 30, 30, 18) }, { p: [[50, 26], [50, 30]] }, { p: [[76, 52], [72, 52]] }, { p: [[50, 78], [50, 74]] }, { p: [[24, 52], [28, 52]] },
    { p: [[50, 52], [50, 32]], t: 'hand' }, { p: [[50, 52], [64, 52]], t: 'hand2' }, { p: [[36, 22], [30, 16]] }, { p: [[64, 22], [70, 16]] }] },
  watch: { a: 'tick', s: [
    { p: C(50, 50, 18, 18, 14) }, { p: [[42, 32], [42, 12], [58, 12], [58, 32]] }, { p: [[42, 68], [42, 88], [58, 88], [58, 68]] },
    { p: [[50, 50], [50, 38]], t: 'hand' }, { p: [[50, 50], [58, 50]], t: 'hand2' }, { p: [[68, 50], [72, 50]] }] },
  key: { a: 'swing', s: [
    { p: C(50, 30, 12, 12, 12) }, { p: C(50, 30, 4, 4, 8) }, { p: [[50, 42], [50, 84]] }, { p: [[50, 70], [60, 70]] }, { p: [[50, 78], [58, 78]] }] },
  ruler: { a: 'float', s: [
    { p: [[10, 40], [90, 40], [90, 60], [10, 60], [10, 40]] }, ...[18, 26, 34, 42, 50, 58, 66, 74, 82].map((x, i) => ({ p: [[x, 40], [x, i % 2 ? 46 : 50]] }))] },
  cap: { a: 'float', s: [
    { p: [[22, 58], [24, 40], [36, 28], [56, 26], [70, 36], [74, 58], [22, 58]] }, { p: [[74, 58], [92, 62], [90, 66], [72, 64]] }, { p: [[48, 26], [48, 58]] }, { p: [[46, 22], [50, 22]] }] },
  shirt: { a: 'swing', s: [
    { p: [[36, 22], [16, 32], [22, 46], [32, 42], [32, 82], [68, 82], [68, 42], [78, 46], [84, 32], [64, 22], [50, 32], [36, 22]] }, { p: [[50, 32], [50, 82]] }, { p: [[50, 46]] }, { p: [[50, 60]] }] },
  shoes: { a: 'walk', s: [
    { p: [[12, 70], [12, 52], [24, 50], [34, 60], [48, 64], [50, 72], [12, 72]] }, { p: [[52, 66], [52, 48], [64, 46], [74, 56], [88, 60], [90, 68], [52, 68]] }, { p: [[20, 56], [26, 54]] }, { p: [[60, 52], [66, 50]] }] },
  glove: { a: 'wave', s: [
    { p: [[34, 84], [34, 50], [28, 38], [32, 34], [40, 46], [40, 24], [46, 22], [48, 44], [50, 18], [56, 18], [56, 44], [60, 22], [66, 24], [64, 48], [70, 32], [76, 34], [70, 60], [66, 84]] }, { p: [[34, 76], [66, 76]] }] },
  tent: { a: 'sway', s: [
    { p: [[12, 80], [50, 24], [88, 80], [12, 80]] }, { p: [[50, 24], [42, 80]] }, { p: [[50, 24], [58, 80]] }, { p: [[50, 24], [50, 14], [60, 18], [50, 22]] }] },
  train: { a: 'drive', s: [
    { p: [[14, 70], [14, 34], [40, 34], [40, 48], [86, 48], [86, 70], [14, 70]] }, { p: [[20, 40], [34, 40], [34, 52], [20, 52], [20, 40]] }, { p: [[64, 48], [64, 34], [72, 34], [72, 48]] },
    { p: C(28, 74, 7, 7, 8), t: 'wheel' }, { p: [[28, 67], [28, 81]], t: 'wheel' }, { p: C(70, 74, 7, 7, 8), t: 'wheel2' }, { p: [[70, 67], [70, 81]], t: 'wheel2' },
    { p: [[68, 28], [64, 20], [70, 14]], t: 'steam' }] },
  taxi: { a: 'drive', s: [
    { p: [[10, 64], [10, 52], [24, 50], [34, 36], [66, 36], [76, 50], [90, 52], [90, 64], [10, 64]] }, { p: [[38, 40], [48, 40], [48, 50], [30, 50], [38, 40]] }, { p: [[54, 40], [64, 40], [70, 50], [54, 50], [54, 40]] },
    { p: [[42, 36], [42, 28], [58, 28], [58, 36]] },
    { p: C(28, 66, 8, 8, 8), t: 'wheel' }, { p: [[28, 58], [28, 74]], t: 'wheel' }, { p: C(72, 66, 8, 8, 8), t: 'wheel2' }, { p: [[72, 58], [72, 74]], t: 'wheel2' }] },
  globe: { a: 'spin', s: [
    { p: C(50, 46, 26, 26, 16) }, { p: [[24, 46], [76, 46]] }, { p: C(50, 46, 12, 26, 10, 270, 450) }, { p: [[28, 34], [72, 34]] }, { p: [[28, 58], [72, 58]] },
    { p: [[50, 72], [50, 84]] }, { p: [[36, 84], [64, 84]] }] },
  gift: { a: 'open', s: [
    { p: [[24, 46], [76, 46], [76, 82], [24, 82], [24, 46]] }, { p: [[50, 46], [50, 82]] },
    { p: [[20, 36], [80, 36], [80, 46], [20, 46], [20, 36]], t: 'lid' }, { p: [[50, 36], [36, 24], [40, 20], [50, 36], [60, 20], [64, 24], [50, 36]], t: 'lid' }] },
  cloud: { a: 'float', s: [
    { p: [[20, 66], [12, 58], [16, 46], [28, 44], [34, 32], [50, 28], [62, 34], [68, 42], [80, 42], [88, 54], [82, 66], [20, 66]] }] },
  rainy: { a: 'rain', s: [
    { p: [[20, 50], [12, 42], [16, 30], [28, 28], [34, 18], [50, 14], [62, 20], [68, 28], [80, 28], [88, 40], [82, 50], [20, 50]] },
    { p: [[28, 58], [25, 66]], t: 'drop' }, { p: [[44, 60], [41, 68]], t: 'drop' }, { p: [[60, 58], [57, 66]], t: 'drop' }, { p: [[74, 60], [71, 68]], t: 'drop' },
    { p: [[36, 72], [33, 80]], t: 'drop' }, { p: [[52, 74], [49, 82]], t: 'drop' }, { p: [[68, 72], [65, 80]], t: 'drop' }] },
  snowy: { a: 'snow', s: [
    { p: [[20, 46], [12, 38], [16, 26], [28, 24], [34, 14], [50, 10], [62, 16], [68, 24], [80, 24], [88, 36], [82, 46], [20, 46]] },
    ...[[26, 56], [42, 62], [58, 56], [74, 62], [34, 74], [52, 78], [68, 72]].map(([x, y]) => ({ p: [[x - 3, y], [x + 3, y]], t: 'flake' })),
    ...[[26, 56], [42, 62], [58, 56], [74, 62], [34, 74], [52, 78], [68, 72]].map(([x, y]) => ({ p: [[x, y - 3], [x, y + 3]], t: 'flake' }))] },
  windy: { a: 'blow', s: [
    { p: [[10, 34], [56, 34], [66, 28], [62, 18], [52, 22]], t: 'gust' }, { p: [[10, 50], [76, 50], [88, 44], [84, 32], [72, 36]], t: 'gust' },
    { p: [[16, 66], [62, 66], [72, 72], [68, 82], [58, 78]], t: 'gust' }, { p: [[82, 66], [88, 62], [86, 70], [82, 66]], t: 'gust' }] },
  cold: { a: 'twinkle', s: [
    ...[0, 60, 120].map(a => { const r = a * Math.PI / 180; return { p: [[50 - 34 * Math.cos(r), 50 - 34 * Math.sin(r)], [50 + 34 * Math.cos(r), 50 + 34 * Math.sin(r)]] }; }),
    ...[0, 60, 120, 180, 240, 300].map(a => { const r = a * Math.PI / 180, x = 50 + 22 * Math.cos(r), y = 50 + 22 * Math.sin(r); return { p: [[x + 8 * Math.cos(r + 0.8), y + 8 * Math.sin(r + 0.8)], [x, y], [x + 8 * Math.cos(r - 0.8), y + 8 * Math.sin(r - 0.8)]] }; })] },
  happy: { a: 'beat', s: [
    { p: C(50, 50, 32, 32, 18) }, { p: C(38, 42, 4, 4, 6, 180, 360) }, { p: C(62, 42, 4, 4, 6, 180, 360) }, { p: C(50, 56, 16, 12, 8, 0, 180) }, { p: [[34, 56], [66, 56]] }] },
  sad: { a: 'sway', s: [
    { p: C(50, 50, 32, 32, 18) }, { p: [[38, 44]], t: 'eye' }, { p: [[62, 44]], t: 'eye' }, { p: C(50, 70, 13, 8, 8, 200, 340) }, { p: [[64, 50], [64, 56]], t: 'drop' }] },
  smile: { a: 'beat', s: [
    { p: C(50, 50, 32, 32, 18) }, { p: [[38, 42]], t: 'eye' }, { p: [[62, 42]], t: 'eye' }, { p: C(50, 52, 18, 14, 10, 20, 160) }] },
  music: { a: 'float', s: [
    { p: C(30, 72, 8, 6, 10) }, { p: [[38, 72], [38, 30], [72, 22], [72, 62]] }, { p: C(64, 62, 8, 6, 10) }, { p: [[38, 40], [72, 32]] }] },
  leaf: { a: 'sway', s: [
    { p: [[20, 80], [24, 52], [38, 32], [62, 20], [84, 18], [80, 42], [66, 62], [44, 76], [20, 80]] }, { p: [[20, 80], [70, 30]] },
    { p: [[36, 64], [34, 52]] }, { p: [[48, 52], [46, 40]] }, { p: [[42, 58], [56, 60]] }, { p: [[54, 46], [66, 48]] }] },
  plant: { a: 'sway', s: [
    { p: [[34, 64], [66, 64], [62, 86], [38, 86], [34, 64]] }, { p: [[50, 64], [50, 30]] },
    { p: [[50, 52], [36, 44], [28, 30], [42, 34], [50, 48]] }, { p: [[50, 44], [64, 36], [72, 22], [58, 26], [50, 40]] }, { p: [[50, 30], [46, 18], [54, 12], [50, 30]] }] },
  river: { a: 'blow', s: [
    { p: [[6, 40], [20, 34], [34, 40], [48, 34], [62, 40], [76, 34], [94, 40]], t: 'gust' }, { p: [[6, 56], [20, 50], [34, 56], [48, 50], [62, 56], [76, 50], [94, 56]], t: 'gust' },
    { p: [[6, 72], [20, 66], [34, 72], [48, 66], [62, 72], [76, 66], [94, 72]], t: 'gust' }] },
  piano: { a: 'beat', s: [
    { p: [[10, 40], [90, 40], [90, 76], [10, 76], [10, 40]] }, ...[20, 30, 40, 50, 60, 70, 80].map(x => ({ p: [[x, 56], [x, 76]] })),
    ...[16, 26, 46, 56, 66, 86].map(x => ({ p: [[x - 2, 40], [x - 2, 56], [x + 3, 56], [x + 3, 40]] }))] },
  zoo: { a: 'wobble', s: [
    { p: [[14, 82], [14, 40], [86, 40], [86, 82]] }, { p: [[14, 40], [20, 26], [80, 26], [86, 40]] }, ...[26, 38, 50, 62, 74].map(x => ({ p: [[x, 40], [x, 82]] })),
    { p: C(50, 66, 8, 7, 10) }, { p: [[46, 62]], t: 'eye' }, { p: [[54, 62]], t: 'eye' }] },
};
/* the same picture for a few words that mean the same thing in class */
Object.assign(MORE_PICS, { puppy: 'dog', mug: 'cup', tea: 'cup', sunny: 'sun', kitty: 'cat', soda: 'juice' });
/* ⭐ Word pictures, batch 3 (6 Dec 2026). People are star-figures: PERSON(…) gives a head, body, arms and legs. */
const PERSON = (o = {}) => { const x = o.x ?? 50, hy = o.hy ?? 26, s = [
  { p: C(x, hy, 9, 9, 12) }, { p: [[x, hy + 9], [x, hy + 36]] },
  { p: [[x, hy + 16], [x - 16, hy + (o.armsUp ? 2 : 28)]], t: 'armA' }, { p: [[x, hy + 16], [x + 16, hy + (o.armsUp ? 2 : 28)]], t: 'armB' },
  { p: [[x, hy + 36], [x - 10, hy + 58]], t: 'legA' }, { p: [[x, hy + 36], [x + 10, hy + 58]], t: 'legB' },
  { p: [[x - 3, hy - 2]], t: 'eye' }, { p: [[x + 3, hy - 2]], t: 'eye' }, { p: C(x, hy + 2, 3.5, 2.5, 6, 20, 160) }]; return s; };
const BATCH3 = {
  kiwi: { a: 'wobble', s: [{ p: C(50, 52, 28, 24, 18) }, { p: C(50, 52, 20, 17, 14) }, { p: C(50, 52, 6, 5, 8) },
    ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return { p: [[50 + 10 * Math.cos(a), 52 + 9 * Math.sin(a)]] }; })] },
  onion: { a: 'wobble', s: [{ p: [[50, 20], [38, 40], [26, 58], [32, 76], [50, 82], [68, 76], [74, 58], [62, 40], [50, 20]] }, { p: [[50, 20], [44, 52], [50, 82]] }, { p: [[50, 20], [58, 52], [50, 82]] }, { p: [[44, 82], [42, 88]] }, { p: [[56, 82], [58, 88]] }] },
  corn: { a: 'sway', s: [{ p: [[50, 14], [40, 30], [38, 60], [50, 72], [62, 60], [60, 30], [50, 14]] }, { p: [[42, 36], [58, 36]] }, { p: [[40, 48], [60, 48]] }, { p: [[42, 60], [58, 60]] }, { p: [[50, 18], [50, 70]] },
    { p: [[50, 72], [30, 56], [24, 34], [40, 62]] }, { p: [[50, 72], [70, 56], [76, 34], [60, 62]] }, { p: [[50, 72], [50, 86]] }] },
  pear: { a: 'wobble', s: [{ p: [[50, 22], [42, 26], [38, 40], [28, 56], [28, 72], [40, 82], [60, 82], [72, 72], [72, 56], [62, 40], [58, 26], [50, 22]] }, { p: [[50, 22], [52, 12]] }, { p: [[52, 16], [62, 12], [58, 20]] }] },
  grape: { a: 'sway', s: [...[[38, 34], [50, 34], [62, 34], [44, 46], [56, 46], [38, 58], [50, 58], [62, 58], [44, 70], [56, 70], [50, 82]].map(([x, y]) => ({ p: C(x, y, 6, 6, 8) })), { p: [[50, 28], [50, 16], [58, 10]] }, { p: [[50, 20], [64, 18], [70, 24], [58, 24]] }] },
  steak: { a: 'steam', s: [{ p: C(50, 62, 36, 14, 18) }, { p: [[24, 58], [34, 50], [54, 48], [70, 54], [72, 64], [58, 70], [36, 70], [24, 58]] }, { p: C(60, 58, 5, 4, 8) }, { p: [[38, 56], [46, 64]] },
    { p: [[40, 40], [36, 32], [42, 24], [38, 16]], t: 'steam' }, { p: [[60, 40], [56, 32], [62, 24], [58, 16]], t: 'steam2' }] },
  ramen: { a: 'steam', s: [{ p: [[14, 50], [86, 50], [78, 68], [62, 78], [38, 78], [22, 68], [14, 50]] }, { p: [[40, 78], [38, 84], [62, 84], [60, 78]] },
    { p: [[24, 56], [32, 52], [40, 56], [48, 52], [56, 56], [64, 52], [72, 56]] }, { p: C(64, 46, 6, 4, 8) }, { p: [[58, 46], [82, 16]] }, { p: [[64, 48], [90, 22]] },
    { p: [[34, 44], [30, 36], [36, 28], [32, 20]], t: 'steam' }, { p: [[46, 44], [42, 36], [48, 28], [44, 20]], t: 'steam2' }] },
  curry: { a: 'steam', s: [{ p: C(50, 62, 38, 16, 18) }, { p: [[16, 62], [22, 52], [40, 48], [50, 52]] }, { p: [[50, 52], [60, 48], [76, 50], [84, 60]] }, { p: [[50, 48], [50, 76]] },
    { p: C(64, 58, 4, 3, 6) }, { p: C(72, 64, 4, 3, 6) }, { p: [[84, 48], [96, 40]] }, { p: [[34, 40], [30, 32], [36, 24], [32, 16]], t: 'steam' }, { p: [[66, 40], [62, 32], [68, 24], [64, 16]], t: 'steam2' }] },
  salad: { a: 'wobble', s: [{ p: [[14, 54], [86, 54], [78, 72], [62, 80], [38, 80], [22, 72], [14, 54]] }, { p: [[20, 54], [24, 42], [34, 38], [40, 46], [46, 36], [58, 36], [62, 44], [70, 38], [80, 44], [80, 54]] },
    { p: C(36, 48, 5, 5, 8) }, { p: C(62, 48, 5, 5, 8) }, { p: [[48, 44], [52, 50]] }] },
  glue: { a: 'wobble', s: [{ p: [[36, 40], [64, 40], [64, 84], [36, 84], [36, 40]] }, { p: [[40, 40], [44, 26], [56, 26], [60, 40]] }, { p: [[46, 26], [50, 14], [54, 26]] }, { p: [[36, 56], [64, 56]] }, { p: [[50, 10], [50, 6]], t: 'drop' }] },
  note: { a: 'float', s: [{ p: [[24, 18], [70, 18], [80, 28], [80, 84], [24, 84], [24, 18]] }, { p: [[70, 18], [70, 28], [80, 28]] }, ...[34, 46, 58, 70].map(y => ({ p: [[32, y], [72, y]] }))] },
  cards: { a: 'wobble', s: [{ p: [[20, 30], [52, 22], [62, 70], [30, 78], [20, 30]] }, { p: [[46, 24], [76, 26], [72, 74], [42, 72]] }, { p: [[36, 44], [42, 52], [36, 60], [30, 52], [36, 44]] }, { p: [[62, 42], [58, 48], [62, 56], [66, 48], [62, 42]] }] },
  tv: { a: 'twinkle', s: [{ p: [[14, 30], [86, 30], [86, 74], [14, 74], [14, 30]] }, { p: [[20, 36], [72, 36], [72, 68], [20, 68], [20, 36]] }, { p: C(80, 44, 2.5, 2.5, 6) }, { p: C(80, 54, 2.5, 2.5, 6) },
    { p: [[36, 30], [26, 16]] }, { p: [[58, 30], [68, 16]] }, { p: [[30, 74], [26, 82]] }, { p: [[70, 74], [74, 82]] }, { p: [[40, 46], [52, 52], [40, 58], [40, 46]] }] },
  phone: { a: 'wobble', s: [{ p: [[34, 14], [66, 14], [66, 86], [34, 86], [34, 14]] }, { p: [[38, 24], [62, 24], [62, 72], [38, 72], [38, 24]] }, { p: C(50, 79, 3, 3, 6) }, { p: [[46, 19], [54, 19]] }] },
  car: { a: 'drive', s: [{ p: [[10, 64], [10, 52], [26, 48], [36, 36], [62, 36], [74, 48], [90, 52], [90, 64], [10, 64]] }, { p: [[38, 40], [48, 40], [48, 48], [30, 48], [38, 40]] }, { p: [[54, 40], [62, 40], [70, 48], [54, 48], [54, 40]] },
    { p: C(28, 66, 8, 8, 8), t: 'wheel' }, { p: [[28, 58], [28, 74]], t: 'wheel' }, { p: C(72, 66, 8, 8, 8), t: 'wheel2' }, { p: [[72, 58], [72, 74]], t: 'wheel2' }, { p: [[90, 56], [94, 56]] }] },
  boat: { a: 'swim', s: [{ p: [[14, 60], [86, 60], [74, 74], [26, 74], [14, 60]] }, { p: [[50, 60], [50, 16]] }, { p: [[50, 18], [76, 54], [50, 54]] }, { p: [[48, 22], [28, 54], [48, 54]] },
    { p: [[6, 80], [18, 76], [30, 80], [42, 76], [54, 80], [66, 76], [78, 80], [94, 76]], t: 'gust' }] },
  ship: { a: 'swim', s: [{ p: [[10, 58], [90, 58], [80, 76], [20, 76], [10, 58]] }, { p: [[26, 58], [26, 44], [70, 44], [70, 58]] }, { p: [[40, 44], [40, 32], [52, 32], [52, 44]] },
    { p: C(36, 51, 3, 3, 6) }, { p: C(50, 51, 3, 3, 6) }, { p: C(64, 51, 3, 3, 6) }, { p: [[46, 28], [42, 20], [48, 12]], t: 'steam' }] },
  plane: { a: 'fly', s: [{ p: [[10, 50], [20, 44], [80, 44], [92, 50], [80, 56], [20, 56], [10, 50]] }, { p: [[44, 44], [36, 20], [46, 20], [58, 44]], t: 'wingA' }, { p: [[44, 56], [36, 80], [46, 80], [58, 56]], t: 'wingB' },
    { p: [[16, 46], [10, 30], [18, 30], [26, 44]] }, { p: [[72, 47], [78, 47]] }, { p: [[64, 47], [68, 47]] }] },
  kite: { a: 'sway', s: [{ p: [[50, 10], [76, 34], [50, 64], [24, 34], [50, 10]] }, { p: [[50, 10], [50, 64]] }, { p: [[24, 34], [76, 34]] },
    { p: [[50, 64], [44, 72], [52, 80], [44, 88], [50, 96]], t: 'tail' }, { p: [[46, 72], [42, 70]] }, { p: [[48, 84], [44, 82]] }] },
  robot: { a: 'wave', s: [{ p: [[34, 16], [66, 16], [66, 40], [34, 40], [34, 16]] }, { p: [[50, 16], [50, 8]] }, { p: C(50, 6, 2.5, 2.5, 6) }, { p: [[42, 26]], t: 'eye' }, { p: [[58, 26]], t: 'eye' }, { p: [[42, 34], [58, 34]] },
    { p: [[30, 44], [70, 44], [70, 72], [30, 72], [30, 44]] }, { p: C(50, 56, 5, 5, 8) }, { p: [[30, 50], [18, 40], [14, 30]] }, { p: [[70, 50], [82, 62]] },
    { p: [[40, 72], [40, 88], [34, 88]] }, { p: [[60, 72], [60, 88], [66, 88]] }] },
  lake: { a: 'blow', s: [{ p: C(50, 58, 40, 16, 20) }, { p: [[24, 56], [36, 52], [48, 56]], t: 'gust' }, { p: [[52, 62], [64, 58], [76, 62]], t: 'gust' },
    { p: [[10, 52], [16, 36], [22, 52]] }, { p: [[16, 52], [16, 30]] }, { p: [[80, 48], [86, 40], [92, 48]] }] },
  sea: { a: 'blow', s: [{ p: [[4, 40], [16, 32], [28, 40], [40, 32], [52, 40], [64, 32], [76, 40], [88, 32], [98, 40]], t: 'gust' },
    { p: [[4, 56], [16, 48], [28, 56], [40, 48], [52, 56], [64, 48], [76, 56], [88, 48], [98, 56]], t: 'gust' }, { p: [[4, 72], [16, 64], [28, 72], [40, 64], [52, 72], [64, 64], [76, 72], [88, 64], [98, 72]], t: 'gust' },
    { p: C(78, 18, 8, 8, 10) }] },
  pool: { a: 'blow', s: [{ p: [[10, 48], [90, 48], [90, 82], [10, 82], [10, 48]] }, { p: [[18, 60], [30, 56], [42, 60], [54, 56], [66, 60], [78, 56]], t: 'gust' }, { p: [[18, 72], [30, 68], [42, 72], [54, 68], [66, 72], [78, 68]], t: 'gust' },
    { p: [[74, 48], [74, 22], [82, 16]] }, { p: [[84, 48], [84, 22], [92, 16]] }, { p: [[74, 30], [84, 30]] }, { p: [[74, 40], [84, 40]] }] },
  shop: { a: 'sway', s: [{ p: [[14, 40], [86, 40], [86, 84], [14, 84], [14, 40]] }, { p: [[10, 40], [18, 26], [82, 26], [90, 40]] }, { p: [[18, 40], [26, 48], [34, 40], [42, 48], [50, 40], [58, 48], [66, 40], [74, 48], [82, 40]] },
    { p: [[24, 56], [46, 56], [46, 74], [24, 74], [24, 56]] }, { p: [[58, 56], [74, 56], [74, 84], [58, 84], [58, 56]] }, { p: [[30, 26], [30, 14], [70, 14], [70, 26]] }] },
  fire: { a: 'steam', s: [{ p: [[50, 16], [40, 34], [30, 50], [32, 68], [44, 78], [56, 78], [68, 68], [70, 50], [62, 38], [58, 46], [50, 16]] }, { p: [[50, 44], [42, 60], [46, 74], [54, 74], [58, 60], [50, 44]] },
    { p: [[24, 84], [76, 76]] }, { p: [[24, 76], [76, 84]] }, { p: [[40, 12], [38, 6]], t: 'steam' }, { p: [[60, 12], [62, 6]], t: 'steam2' }] },
  tree: { a: 'sway', s: [{ p: [[44, 86], [44, 58], [56, 58], [56, 86]] }, { p: [[50, 58], [26, 56], [16, 42], [24, 26], [38, 16], [56, 12], [72, 20], [84, 34], [80, 50], [68, 58], [50, 58]] },
    { p: [[44, 66], [34, 54]] }, { p: [[56, 64], [66, 52]] }, { p: [[10, 86], [90, 86]] }] },
  rose: { a: 'sway', s: [{ p: C(50, 30, 14, 12, 12) }, { p: [[42, 30], [50, 22], [58, 30], [50, 36], [44, 30]] }, { p: [[50, 42], [50, 86]] },
    { p: [[50, 62], [36, 54], [30, 60], [42, 64], [50, 62]] }, { p: [[50, 72], [64, 64], [70, 70], [58, 74], [50, 72]] }] },
  duck: { a: 'swim', s: [{ p: [[24, 58], [30, 50], [56, 50], [62, 40], [62, 28], [72, 22], [80, 28], [78, 36], [88, 40], [78, 44], [70, 48], [74, 58], [64, 68], [34, 68], [24, 58]] },
    { p: [[72, 30]], t: 'eye' }, { p: [[38, 56], [50, 58], [58, 54]] }, { p: [[8, 72], [20, 68], [32, 72], [44, 68], [56, 72], [68, 68], [80, 72], [92, 68]], t: 'gust' }] },
  owl: { a: 'sway', s: [{ p: [[30, 26], [36, 34], [64, 34], [70, 26], [70, 40], [72, 62], [62, 78], [38, 78], [28, 62], [30, 40], [30, 26]] },
    { p: C(42, 44, 8, 8, 10) }, { p: C(58, 44, 8, 8, 10) }, { p: [[42, 44]], t: 'eye' }, { p: [[58, 44]], t: 'eye' }, { p: [[48, 52], [50, 58], [52, 52]] },
    { p: [[40, 64], [44, 68], [48, 64]] }, { p: [[52, 64], [56, 68], [60, 64]] }, { p: [[20, 82], [80, 82]] }, { p: [[42, 78], [42, 84]] }, { p: [[58, 78], [58, 84]] }] },
  bee: { a: 'fly', s: [{ p: C(50, 56, 18, 12, 14) }, { p: [[42, 45], [42, 67]] }, { p: [[52, 44], [52, 68]] }, { p: C(72, 54, 7, 7, 10) }, { p: [[74, 52]], t: 'eye' },
    { p: [[32, 56], [26, 56]] }, { p: [[46, 46], [36, 28], [52, 32], [50, 46]], t: 'wingA' }, { p: [[56, 45], [62, 28], [72, 36], [60, 46]], t: 'wingB' }, { p: [[74, 47], [76, 38]] }] },
  hand: { a: 'wave', s: [{ p: [[34, 86], [32, 56], [22, 44], [26, 40], [36, 50], [36, 22], [42, 20], [44, 46], [46, 16], [52, 16], [52, 46], [56, 20], [62, 22], [60, 48], [66, 28], [72, 30], [68, 58], [64, 86]] }] },
  face: { a: 'beat', s: [{ p: C(50, 52, 28, 32, 18) }, { p: [[40, 46]], t: 'eye' }, { p: [[60, 46]], t: 'eye' }, { p: [[50, 50], [48, 58], [52, 58]] }, { p: C(50, 64, 10, 6, 8, 20, 160) },
    { p: [[24, 40], [30, 22], [50, 16], [70, 22], [76, 40]] }, { p: C(22, 52, 4, 7, 8) }, { p: C(78, 52, 4, 7, 8) }] },
  eye: { a: 'beat', s: [{ p: [[10, 50], [30, 32], [50, 28], [70, 32], [90, 50], [70, 68], [50, 72], [30, 68], [10, 50]] }, { p: C(50, 50, 14, 14, 12) }, { p: C(50, 50, 5, 5, 8) }, { p: [[45, 45]], t: 'eye' },
    { p: [[28, 30], [24, 22]] }, { p: [[42, 26], [40, 18]] }, { p: [[58, 26], [60, 18]] }, { p: [[72, 30], [76, 22]] }] },
  ear: { a: 'wobble', s: [{ p: [[44, 20], [62, 16], [74, 28], [74, 46], [64, 58], [58, 72], [50, 82], [40, 78], [42, 68]] }, { p: [[52, 36], [60, 30], [64, 40], [56, 50], [54, 58]] },
    { p: [[22, 40], [16, 50], [22, 60]], t: 'gust' }, { p: [[12, 34], [4, 50], [12, 66]], t: 'gust' }] },
  nose: { a: 'wobble', s: [{ p: [[50, 14], [46, 40], [36, 62], [40, 72], [48, 70], [50, 74], [52, 70], [60, 72], [64, 62], [54, 40], [50, 14]] }, { p: C(43, 66, 3, 2, 6) }, { p: C(57, 66, 3, 2, 6) }] },
  mouth: { a: 'beat', s: [{ p: [[16, 50], [30, 40], [42, 44], [50, 40], [58, 44], [70, 40], [84, 50], [66, 66], [50, 70], [34, 66], [16, 50]] }, { p: [[16, 50], [50, 54], [84, 50]] }, { p: [[30, 50], [30, 54]] }, { p: [[40, 52], [40, 56]] }, { p: [[60, 52], [60, 56]] }, { p: [[70, 50], [70, 54]] }] },
  sing: { a: 'float', s: [...PERSON({ x: 34 }), { p: C(70, 40, 4, 3, 8) }, { p: [[74, 40], [74, 20], [84, 24]] }, { p: C(84, 60, 4, 3, 8) }, { p: [[88, 60], [88, 42]] }] },
  jump: { a: 'hop', s: PERSON({ armsUp: true, hy: 22 }) },
  boy: { a: 'wave', s: [...PERSON(), { p: [[42, 20], [46, 14], [52, 16], [58, 14], [58, 22]] }] },
  girl: { a: 'wave', s: [...PERSON(), { p: [[41, 24], [36, 34], [34, 42]] }, { p: [[59, 24], [64, 34], [66, 42]] }, { p: [[42, 20], [50, 14], [58, 20]] }, { p: [[50, 52], [38, 68], [62, 68], [50, 52]] }] },
  baby: { a: 'sway', s: [{ p: C(50, 34, 14, 14, 14) }, { p: [[45, 32]], t: 'eye' }, { p: [[55, 32]], t: 'eye' }, { p: C(50, 40, 3, 2, 6) }, { p: [[50, 20], [48, 14], [54, 16]] },
    { p: [[36, 50], [64, 50], [70, 70], [62, 82], [38, 82], [30, 70], [36, 50]] }, { p: [[36, 56], [26, 64]], t: 'armA' }, { p: [[64, 56], [74, 64]], t: 'armB' }] },
  chef: { a: 'wave', s: [...PERSON({ hy: 34 }), { p: [[40, 26], [36, 16], [42, 8], [50, 12], [58, 8], [64, 16], [60, 26], [40, 26]] }] },
  nurse: { a: 'wave', s: [...PERSON({ hy: 30 }), { p: [[40, 22], [42, 14], [58, 14], [60, 22]] }, { p: [[48, 18], [52, 18]] }, { p: [[50, 16], [50, 20]] }] },
  angry: { a: 'wobble', s: [{ p: C(50, 52, 30, 30, 18) }, { p: [[32, 36], [44, 42]] }, { p: [[68, 36], [56, 42]] }, { p: [[40, 46]], t: 'eye' }, { p: [[60, 46]], t: 'eye' }, { p: C(50, 70, 12, 7, 8, 200, 340) },
    { p: [[76, 20], [82, 26]] }, { p: [[84, 18], [80, 28]] }] },
  tired: { a: 'sleep', s: [{ p: C(50, 52, 30, 30, 18) }, { p: [[34, 46], [44, 46]] }, { p: [[56, 46], [66, 46]] }, { p: C(50, 66, 5, 5, 8) }, { p: [[66, 22], [74, 22], [66, 30], [74, 30]] }] },
  funny: { a: 'bounce', s: [{ p: C(50, 50, 30, 30, 18) }, { p: [[36, 40], [42, 36], [48, 40]] }, { p: [[52, 40], [58, 36], [64, 40]] }, { p: C(50, 56, 16, 14, 10, 0, 180) }, { p: [[34, 56], [66, 56]] }, { p: C(56, 66, 5, 4, 6, 0, 180) }] },
  coat: { a: 'swing', s: [{ p: [[38, 18], [20, 30], [16, 62], [26, 64], [30, 40], [30, 84], [70, 84], [70, 40], [74, 64], [84, 62], [80, 30], [62, 18], [50, 30], [38, 18]] },
    { p: [[50, 30], [50, 84]] }, { p: [[46, 44]] }, { p: [[46, 58]] }, { p: [[46, 72]] }, { p: [[36, 66], [44, 66]] }] },
  socks: { a: 'swing', s: [{ p: [[30, 14], [44, 14], [44, 60], [50, 70], [44, 80], [26, 78], [22, 70], [30, 62], [30, 14]] }, { p: [[30, 22], [44, 22]] },
    { p: [[58, 20], [72, 20], [72, 66], [78, 76], [72, 86], [54, 84], [50, 76], [58, 68], [58, 20]] }, { p: [[58, 28], [72, 28]] }] },
  jeans: { a: 'swing', s: [{ p: [[30, 14], [70, 14], [76, 86], [56, 86], [50, 40], [44, 86], [24, 86], [30, 14]] }, { p: [[30, 22], [70, 22]] }, { p: [[50, 22], [50, 40]] }, { p: [[36, 30], [44, 30]] }] },
  rugby: { a: 'spin', s: [{ p: C(50, 50, 34, 20, 18) }, { p: [[30, 50], [70, 50]] }, ...[38, 46, 54, 62].map(x => ({ p: [[x, 46], [x, 54]] })), { p: C(50, 50, 22, 20, 8, 250, 290) }] },
};
Object.assign(BATCH3, { pilot: 'plane', telephone: 'phone', kids: 'boy' });
Object.assign(MORE_PICS, BATCH3);
/* ⭐ Word pictures, batch 4 (6 Dec 2026) */
const BATCH4 = {
  fan: { a: 'spin', s: [...[0, 120, 240].map(d => { const r = d * Math.PI / 180; return { p: [[50, 44], [50 + 24 * Math.cos(r - 0.35), 44 + 24 * Math.sin(r - 0.35)], [50 + 28 * Math.cos(r + 0.15), 44 + 28 * Math.sin(r + 0.15)], [50, 44]] }; }), { p: C(50, 44, 4, 4, 8) }] },
  bath: { a: 'steam', s: [{ p: [[12, 50], [88, 50], [82, 72], [18, 72], [12, 50]] }, { p: [[24, 72], [22, 80]] }, { p: [[76, 72], [78, 80]] }, { p: [[80, 50], [80, 28], [72, 24], [66, 30]] },
    { p: C(36, 46, 5, 5, 8) }, { p: C(48, 42, 4, 4, 8) }, { p: C(58, 46, 6, 6, 8) }, { p: [[40, 36], [36, 26], [42, 18]], t: 'steam' }, { p: [[56, 34], [52, 24], [58, 16]], t: 'steam2' }] },
  plate: { a: 'spin', s: [{ p: C(50, 50, 34, 34, 20) }, { p: C(50, 50, 22, 22, 14) }] },
  fork: { a: 'wobble', s: [{ p: [[50, 86], [50, 44]] }, { p: [[38, 14], [38, 36], [44, 44], [56, 44], [62, 36], [62, 14]] }, { p: [[46, 14], [46, 36]] }, { p: [[54, 14], [54, 36]] }] },
  spoon: { a: 'wobble', s: [{ p: C(50, 30, 12, 18, 14) }, { p: [[50, 48], [50, 88]] }] },
  pot: { a: 'steam', s: [{ p: [[24, 46], [76, 46], [72, 80], [28, 80], [24, 46]] }, { p: [[24, 52], [14, 52]] }, { p: [[76, 52], [86, 52]] }, { p: [[22, 46], [50, 38], [78, 46]] }, { p: [[46, 38], [54, 38]] },
    { p: [[40, 32], [36, 24], [42, 16]], t: 'steam' }, { p: [[60, 32], [56, 24], [62, 16]], t: 'steam2' }] },
  bell: { a: 'swing', s: [{ p: [[50, 20], [36, 30], [32, 58], [22, 70], [78, 70], [68, 58], [64, 30], [50, 20]] }, { p: [[50, 20], [50, 12]] }, { p: C(50, 76, 5, 5, 8), t: 'legA' }] },
  coin: { a: 'spin', s: [{ p: C(50, 50, 28, 28, 18) }, { p: C(50, 50, 22, 22, 14) }, { p: C(50, 50, 6, 6, 8) }] },
  money: { a: 'float', s: [{ p: [[16, 34], [84, 34], [84, 66], [16, 66], [16, 34]] }, { p: C(50, 50, 10, 10, 10) }, { p: [[24, 42], [30, 42]] }, { p: [[70, 58], [76, 58]] }, { p: [[46, 46], [50, 52], [54, 46]] }, { p: [[50, 52], [50, 58]] }] },
  van: { a: 'drive', s: [{ p: [[10, 64], [10, 30], [70, 30], [84, 44], [90, 48], [90, 64], [10, 64]] }, { p: [[70, 34], [80, 46], [70, 46], [70, 34]] }, { p: [[18, 36], [62, 36], [62, 48], [18, 48], [18, 36]] },
    { p: C(26, 66, 8, 8, 8), t: 'wheel' }, { p: [[26, 58], [26, 74]], t: 'wheel' }, { p: C(72, 66, 8, 8, 8), t: 'wheel2' }, { p: [[72, 58], [72, 74]], t: 'wheel2' }] },
  truck: { a: 'drive', s: [{ p: [[6, 64], [6, 30], [60, 30], [60, 64]] }, { p: [[60, 40], [78, 40], [90, 52], [90, 64], [6, 64]] }, { p: [[66, 44], [76, 44], [84, 52], [66, 52], [66, 44]] },
    { p: C(22, 66, 8, 8, 8), t: 'wheel' }, { p: [[22, 58], [22, 74]], t: 'wheel' }, { p: C(76, 66, 8, 8, 8), t: 'wheel2' }, { p: [[76, 58], [76, 74]], t: 'wheel2' }] },
  jet: { a: 'fly', s: [{ p: [[8, 50], [76, 46], [94, 50], [76, 54], [8, 50]] }, { p: [[40, 48], [30, 24], [50, 48]], t: 'wingA' }, { p: [[40, 52], [30, 76], [50, 52]], t: 'wingB' }, { p: [[12, 50], [6, 38], [18, 48]] }] },
  doll: { a: 'sway', s: [{ p: C(50, 26, 12, 12, 12) }, { p: [[44, 24]], t: 'eye' }, { p: [[56, 24]], t: 'eye' }, { p: C(50, 30, 4, 2, 6, 0, 180) }, { p: [[38, 22], [36, 12], [50, 8], [64, 12], [62, 22]] },
    { p: [[50, 38], [34, 80], [66, 80], [50, 38]] }, { p: [[40, 50], [28, 60]] }, { p: [[60, 50], [72, 60]] }, { p: [[44, 80], [44, 90]] }, { p: [[56, 80], [56, 90]] }] },
  block: { a: 'wobble', s: [{ p: [[24, 40], [60, 40], [60, 80], [24, 80], [24, 40]] }, { p: [[24, 40], [38, 28], [74, 28], [60, 40]] }, { p: [[74, 28], [74, 68], [60, 80]] }, { p: [[36, 52], [48, 52], [42, 66], [36, 52]] }] },
  hen: { a: 'walk', s: [{ p: [[30, 56], [36, 42], [54, 40], [64, 30], [62, 20], [70, 16], [76, 22], [84, 26], [76, 30], [74, 44], [68, 60], [52, 68], [36, 66], [30, 56]] }, { p: [[70, 14], [72, 8], [76, 12]] },
    { p: [[72, 22]], t: 'eye' }, { p: [[30, 56], [20, 44], [24, 58]] }, { p: [[44, 52], [52, 56], [58, 50]] }, { p: [[46, 68], [44, 82]], t: 'legA' }, { p: [[56, 66], [58, 82]], t: 'legB' }] },
  goat: { a: 'walk', s: [{ p: [[70, 36], [80, 30], [90, 36], [86, 46], [76, 48], [70, 40]] }, { p: [[74, 32], [70, 20], [62, 18]] }, { p: [[82, 31], [80, 18]] }, { p: [[82, 38]], t: 'eye' }, { p: [[80, 48], [78, 56]] },
    { p: [[70, 42], [30, 42], [24, 50], [28, 62], [68, 62], [72, 50]] }, ...legs4(62, 82, [30, 40, 58, 66]), { p: [[24, 46], [18, 40]], t: 'tail' }] },
  deer: { a: 'leap', s: [{ p: [[70, 34], [82, 30], [92, 36], [84, 42], [72, 42]] }, { p: [[76, 30], [70, 14], [64, 10]] }, { p: [[72, 20], [80, 12]] }, { p: [[84, 30], [88, 14], [96, 10]] }, { p: [[86, 34]], t: 'eye' },
    { p: [[70, 40], [32, 40], [26, 48], [30, 60], [68, 60], [72, 48]] }, ...legs4(60, 84, [32, 40, 60, 68]), { p: C(44, 48, 2, 2, 4) }, { p: C(54, 46, 2, 2, 4) }] },
  wolf: { a: 'walk', s: [{ p: [[70, 36], [72, 22], [78, 30], [84, 22], [86, 34], [96, 42], [86, 46], [74, 44]] }, { p: [[84, 34]], t: 'eye' }, { p: [[96, 42], [98, 44]] },
    { p: [[72, 44], [64, 40], [32, 40], [24, 48], [28, 60], [66, 60], [72, 52]] }, ...legs4(60, 80, [30, 40, 58, 66]), { p: [[24, 46], [14, 52], [8, 62], [16, 58]], t: 'tail' }] },
  seal: { a: 'swim', s: [{ p: [[20, 70], [34, 60], [56, 56], [70, 44], [74, 30], [82, 28], [88, 36], [84, 46], [78, 60], [64, 70], [20, 70]] }, { p: [[82, 34]], t: 'eye' }, { p: [[88, 38], [94, 40]] },
    { p: [[20, 70], [8, 62], [10, 76], [20, 70]], t: 'tail' }, { p: [[56, 66], [50, 78], [62, 72]] }, { p: C(82, 14, 6, 6, 10), t: 'ray' }] },
  swan: { a: 'swim', s: [{ p: [[20, 60], [30, 50], [56, 50], [62, 40], [60, 24], [64, 16], [72, 16], [80, 20], [72, 22], [68, 30], [70, 44], [74, 58], [64, 68], [30, 68], [20, 60]] }, { p: [[69, 18]], t: 'eye' },
    { p: [[30, 52], [40, 40], [54, 52]] }, { p: [[8, 74], [20, 70], [32, 74], [44, 70], [56, 74], [68, 70], [80, 74], [92, 70]], t: 'gust' }] },
  snail: { a: 'walk', s: [{ p: C(46, 48, 20, 20, 16) }, { p: [[46, 48], [52, 44], [52, 52], [42, 54], [38, 44], [48, 36], [60, 42], [62, 54]] }, { p: [[16, 68], [74, 68], [84, 62], [80, 56], [66, 60]] },
    { p: [[78, 58], [80, 42]] }, { p: [[82, 58], [88, 44]] }, { p: [[80, 42]], t: 'eye' }, { p: [[88, 44]], t: 'eye' }] },
  worm: { a: 'slither', s: [{ p: [[14, 62], [24, 54], [34, 62], [44, 54], [54, 62], [64, 54], [74, 60], [82, 56]], t: 'body' }, { p: [[14, 68], [24, 60], [34, 68], [44, 60], [54, 68], [64, 60], [74, 66], [86, 62]], t: 'body' },
    { p: [[82, 56], [88, 58], [86, 62]], t: 'body' }, { p: [[84, 57]], t: 'eye' }] },
  nest: { a: 'wobble', s: [{ p: [[14, 54], [86, 54], [76, 72], [24, 72], [14, 54]] }, { p: [[18, 60], [82, 62]] }, { p: [[22, 66], [78, 64]] }, { p: C(38, 50, 8, 10, 10, 180, 360) }, { p: C(56, 48, 8, 11, 10, 180, 360) }] },
  jam: { a: 'wobble', s: [{ p: [[30, 34], [70, 34], [74, 46], [74, 80], [26, 80], [26, 46], [30, 34]] }, { p: [[28, 26], [72, 26], [72, 34], [28, 34], [28, 26]] }, { p: [[26, 46], [74, 46]] }, { p: [[38, 58], [44, 54], [50, 58], [44, 68], [38, 58]] }, { p: [[56, 62], [62, 58], [64, 66]] }] },
  tofu: { a: 'wobble', s: [{ p: [[22, 50], [62, 50], [62, 76], [22, 76], [22, 50]] }, { p: [[22, 50], [36, 38], [76, 38], [62, 50]] }, { p: [[76, 38], [76, 64], [62, 76]] }] },
  dango: { a: 'sway', s: [{ p: [[50, 92], [50, 10]] }, { p: C(50, 26, 11, 11, 12) }, { p: C(50, 48, 11, 11, 12) }, { p: C(50, 70, 11, 11, 12) }] },
  mochi: { a: 'wobble', s: [{ p: C(50, 60, 26, 16, 16) }, { p: C(50, 42, 18, 12, 14) }, { p: [[46, 30], [50, 24], [56, 28]] }, { p: [[16, 76], [84, 76]] }] },
  skate: { a: 'drive', s: [{ p: [[24, 20], [44, 20], [46, 52], [72, 58], [76, 66], [24, 66], [24, 20]] }, { p: [[28, 30], [42, 30]] }, { p: [[28, 40], [42, 40]] }, { p: [[18, 74], [82, 74]] },
    { p: C(30, 70, 4, 4, 6), t: 'wheel' }, { p: C(66, 70, 4, 4, 6), t: 'wheel2' }] },
  ski: { a: 'blow', s: [{ p: [[10, 74], [88, 60], [94, 54]] }, { p: [[10, 84], [88, 70], [94, 64]] }, { p: [[30, 18], [44, 72]] }, { p: [[60, 14], [64, 66]] }, ...[[24, 30], [70, 24], [52, 40]].map(([x, y]) => ({ p: [[x - 3, y], [x + 3, y]], t: 'gust' }))] },
  hot: { a: 'twinkle', s: [{ p: [[44, 16], [56, 16], [56, 62], [62, 70], [62, 80], [56, 86], [44, 86], [38, 80], [38, 70], [44, 62], [44, 16]] }, { p: [[50, 30], [50, 76]] }, { p: [[58, 28], [64, 28]] }, { p: [[58, 40], [64, 40]] }, { p: [[58, 52], [64, 52]] },
    { p: [[74, 24], [80, 18]] }, { p: [[78, 34], [86, 34]] }] },
  warm: { a: 'steam', s: [{ p: C(50, 56, 20, 14, 12, 0, 180) }, { p: [[30, 56], [70, 56]] }, { p: [[70, 58], [80, 58], [80, 66], [68, 68]] }, { p: [[40, 48], [36, 40], [42, 32], [38, 24]], t: 'steam' }, { p: [[58, 48], [54, 40], [60, 32], [56, 24]], t: 'steam2' }] },
  king: { a: 'wave', s: [...PERSON({ hy: 34 }), { p: [[40, 24], [38, 10], [45, 18], [50, 8], [55, 18], [62, 10], [60, 24], [40, 24]] }] },
  queen: { a: 'wave', s: [...PERSON({ hy: 34 }), { p: [[42, 24], [42, 14], [50, 18], [58, 14], [58, 24]] }, { p: [[50, 70], [36, 92], [64, 92], [50, 70]] }] },
  man: { a: 'wave', s: [...PERSON(), { p: [[42, 18], [50, 15], [58, 18]] }] },
  woman: { a: 'wave', s: [...PERSON(), { p: [[41, 24], [38, 36]] }, { p: [[59, 24], [62, 36]] }, { p: [[42, 18], [50, 14], [58, 18]] }] },
};
Object.assign(BATCH4, { home: 'house', rain: 'rainy', snow: 'snowy', wind: 'windy', read: 'book', cook: 'chef', sleep: 'bed', dad: 'man', mom: 'woman', mother: 'woman', father: 'man', cat_: 'cat' });
delete BATCH4.cat_;
Object.assign(MORE_PICS, BATCH4);
for (const [k, v] of Object.entries(MORE_PICS)) if (!PICS[k] && typeof v !== 'string') PICS[k] = v;
for (const [k, v] of Object.entries(MORE_PICS)) if (!PICS[k] && typeof v === 'string') PICS[k] = PICS[v];
let blooms = [], petals = [], fw = null, fwP = [], visitor = null, moon = null, nextMoon = 24, completed = 0, nextGolden = false, lastBless = -99, press = null, MTN = { x: 0, y: 0, hy: 0 };
const GOLD = ['#fffbe2', '#ffd65c', '#b98315'];
const ART = {}; const loadImg = (k, src) => { const i = new Image(); i.onload = () => { ART[k] = i; }; i.src = src; };
loadImg('badge', OPT.badge || `${OPT.base}tsunagi/badge.png`);
/* the twin telescope moons, exactly as drawn for Planet Kizuna's telescope: Big Mochi and little winking Pico */
loadImg('mochi', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="22 24 112 112"><circle cx="78" cy="80" r="52" fill="#FFE89A"/><circle cx="78" cy="80" r="52" fill="none" stroke="#F6C84C" stroke-width="4"/><circle cx="58" cy="58" r="9" fill="#F6D774"/><circle cx="102" cy="104" r="7" fill="#F6D774"/><circle cx="96" cy="52" r="5" fill="#F6D774"/><path d="M54 80 q8 -10 16 0" stroke="#5B3A1A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M86 80 q8 -10 16 0" stroke="#5B3A1A" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="94" rx="8" ry="5" fill="#FFB3B3" opacity="0.8"/><ellipse cx="106" cy="94" rx="8" ry="5" fill="#FFB3B3" opacity="0.8"/><path d="M66 96 q12 14 24 0 z" fill="#7A2E2E"/><path d="M71 101 q7 6 14 0" fill="#FF8FA3"/></svg>'));
// (the pink crescent moon was removed on 6 Dec 2026: only the round yellow moon visits)

/* ---- the bloom: lanterns open, their sparks fly together into a picture, which comes alive ---- */
function startBloom(g) {
  if (g.bloomed) return; g.bloomed = true;
  const word = g.fam.word, pic = PICS[word] || starWord(word); completed++; madeList.push([word, g.fam.ja || '']);
  const cx0 = g.m.reduce((s, l) => s + l.x, 0) / g.m.length, cy0 = g.m.reduce((s, l) => s + l.y, 0) / g.m.length;
  const SZ = clamp(Math.min(W, H) * 0.36, 150, 380);
  let cx = clamp(cx0, SZ * 0.6, W - SZ * 0.6), cy = clamp(cy0 - SZ * 0.15, SZ * 0.55, H * 0.6);
  if (pic && pic.a === 'rise') { cx = clamp(MTN.x, SZ * 0.6, W - SZ * 0.6); cy = MTN.y - SZ * 0.42; }
  if (pic && ['walk', 'run', 'drive', 'leap', 'trot', 'write', 'fly', 'hop', 'swim', 'slither'].includes(pic.a)) cx = clamp(cx, SZ * 0.6, W - SZ * 1.5);   // room to travel
  const b = { word, ja: g.fam.ja, pic, cx, cy, S: SZ, t0: T, g: { dx: 0, dy: 0, r: 0, sx: 1, sy: 1 }, sparks: [], trail: [], zs: [] };
  const from = g.m.map(l => [l.x, l.y]);
  if (pic) {
    pic.s.forEach((st, si) => st.p.forEach((pt, pi) => { if (pi % 2 === 0 || st.p.length < 4 || pi === st.p.length - 1) {
      const f = from[(Math.random() * from.length) | 0];
      b.sparks.push({ si, pi, x0: f[0] + rnd(-8, 8), y0: f[1] + rnd(-8, 8), bend: rnd(-0.5, 0.5), d: rnd(0, 0.35) }); } }));
  }
  for (const l of g.m) {                                                                  // the paper panels open like petals
    l.leave = true; l.burst = true;
    for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), v = rnd(40, 120) * K; petals.push({ x: l.x, y: l.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20 * K, r: rnd(0, 6), vr: rnd(-6, 6), c: l.paper[1], life: rnd(0.9, 1.5), w: l.w * rnd(0.18, 0.3), h: l.h * rnd(0.12, 0.2) }); }
    for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28), v = rnd(30, 140) * K; sparks.push({ x: l.x, y: l.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.4, 1), max: 1, s: rnd(4, 9) * K }); }
  }
  blooms.push(b); g.bloom = b; meet(b);
  const root = Math.min(...g.m.map(l => l.note));
  [1, 1.5, 2, 2.25, 3].forEach((r, i) => bell(cx, cy, 0.1, clamp(cx / W * 1.6 - 0.8, -0.7, 0.7), Math.min(2300, root * r), 0.25 + i * 0.16));   // a shimmer as the stars gather
  const sur = SUR(); OPT.onWord && OPT.onWord(word, completed);
  if (sur && completed % (sur === 2 ? 4 : 5) === 0) fw = { t0: T + 7.4, word, done: false, fired: [] };          // the five-word fireworks
  else if (sur && completed % (sur === 2 ? 2 : 3) === 0 && !visitor) visitor = { t0: T + 7.6, said: false };       // Tsunagi comes to say well done
}
const legSwing = (t, sp, off) => 0.38 * Math.sin(t * sp + off);

/* 🤝 Pictures that meet (6 Dec 2026): when a word blooms and a partner word bloomed earlier in the lesson, the partner
   comes back from the stars and the two act out a tiny story, with the sentence written in starlight.
   [mover, other, how, sentence]. "how" decides who moves where (see meetScript). */
const MEET = [
  ['mouse', 'cat', 'chase', 'The cat chases the mouse!'], ['ball', 'dog', 'chase', 'The dog runs after the ball!'],
  ['fish', 'shark', 'chase', 'Swim, fish, swim!'], ['zebra', 'lion', 'chase', 'The lion runs after the zebra!'],
  ['bird', 'cat', 'chase', 'The bird flies away from the cat!'], ['ball', 'boy', 'chase', 'Kick the ball!'], ['ball', 'girl', 'chase', 'Kick the ball!'],
  ['fish', 'whale', 'together', 'The fish and the whale swim together.'], ['boy', 'girl', 'together', 'We are friends!'],
  ['cup', 'cake', 'together', 'Tea and cake!'], ['milk', 'cow', 'together', 'The cow gives us milk.'], ['moon', 'star', 'together', 'The moon and the stars.'],
  ['gift', 'cake', 'together', 'Happy birthday!'], ['chef', 'ramen', 'together', 'The chef makes ramen.'], ['chef', 'curry', 'together', 'The chef makes curry.'],
  ['chef', 'pizza', 'together', 'The chef makes pizza.'], ['chef', 'cake', 'together', 'The chef makes a cake.'], ['koala', 'tree', 'together', 'The koala lives in a tree.'],
  ['kite', 'windy', 'together', 'The kite flies in the wind!'], ['fire', 'tent', 'together', 'A camping night!'], ['panda', 'bear', 'together', 'Two bears!'],
  ['duck', 'lake', 'onto', 'The duck swims on the lake.'], ['boat', 'sea', 'onto', 'The boat sails on the sea.'], ['ship', 'sea', 'onto', 'The ship sails on the sea.'],
  ['duck', 'pool', 'onto', 'The duck swims in the pool.'],
  ['bird', 'tree', 'flyTo', 'The bird flies to the tree.'], ['bird', 'park', 'flyTo', 'The bird flies to the park.'], ['bee', 'rose', 'flyTo', 'The bee visits the rose.'],
  ['owl', 'tree', 'flyTo', 'The owl sits in the tree.'], ['bat', 'moon', 'across', 'The bat flies across the moon.'], ['plane', 'cloud', 'across', 'The plane flies through the clouds.'],
  ['bird', 'moon', 'across', 'The bird flies past the moon.'],
  ['bus', 'house', 'driveTo', 'The bus comes to the house.'], ['car', 'house', 'driveTo', 'The car comes home.'], ['taxi', 'house', 'driveTo', 'The taxi comes to the house.'],
  ['bike', 'park', 'driveTo', 'Let’s ride to the park!'], ['bus', 'zoo', 'driveTo', 'The bus goes to the zoo.'], ['car', 'shop', 'driveTo', 'The car goes to the shop.'],
  ['bus', 'park', 'driveTo', 'The bus goes to the park.'], ['train', 'park', 'driveTo', 'The train goes to the park.'],
  ['rainy', 'frog', 'over', 'The frog loves the rain!'], ['rainy', 'duck', 'over', 'The duck loves the rain!'], ['rainy', 'plant', 'over', 'The rain helps the plant.'],
  ['snowy', 'bear', 'over', 'Snow falls on the bear.'], ['snowy', 'house', 'over', 'It is snowy at home.'], ['cloud', 'sun', 'cover', 'The cloud covers the sun.'],
  ['sheep', 'wolf', 'chase', 'Run, sheep, run!'], ['jet', 'cloud', 'across', 'The jet flies through the clouds.'], ['swan', 'lake', 'onto', 'The swan swims on the lake.'],
  ['king', 'queen', 'together', 'The king and the queen.'], ['man', 'woman', 'together', 'My family!'], ['hen', 'nest', 'together', 'The hen sits on her nest.'],
  ['chef', 'pot', 'together', 'The chef cooks dinner.'], ['seal', 'ball', 'together', 'The seal plays with the ball.'], ['bird', 'nest', 'flyTo', 'The bird flies to its nest.'],
  ['snail', 'leaf', 'together', 'The snail eats the leaf.'], ['van', 'house', 'driveTo', 'The van comes to the house.'], ['truck', 'shop', 'driveTo', 'The truck comes to the shop.'],
  ['pen', 'book', 'write', 'The pen writes in the book.'], ['pen', 'note', 'write', 'The pen writes a note.'], ['clock', 'bed', 'alarm', 'Wake up!'],
];
const ALIAS = {}; for (const [k, v] of Object.entries(MORE_PICS)) if (typeof v === 'string') ALIAS[k] = v;
const canon = (w) => ALIAS[w] || w;
const madeAt = {}, lastMeet = {};
const MOVING = new Set(['walk', 'trot', 'run', 'swim', 'fly', 'hop', 'drive', 'leap', 'slither', 'scuttle']);
const LEGS = (pic) => pic.s.some(st => st.t === 'legA');
/** an actor's own motion (or another), then moved by the story */
function actPose(b, anim, u) { const px = { S: b.S, pic: { ...b.pic, a: anim || b.pic.a } }; const p = bloomPose(px, u); if (px.pivotY != null) b.pivotY = px.pivotY; return p; }
function place(p, dx, dy, sc) { p.g.dx = dx; p.g.dy = (p.g.dy || 0) * 0.4 + dy; if (sc) { p.g.sx *= sc; p.g.sy *= sc; } return p; }
const LAND = { tree: [0.0, -0.36], park: [-0.16, -0.28], rose: [0.0, -0.22], nest: [0.0, -0.12] };
const SMALL = { mouse: 0.55, ball: 0.5, bird: 0.55, fish: 0.6, cup: 0.7, milk: 0.7, gift: 0.75, star: 0.6, kite: 0.75 };   // small things stay small next to big ones
function meetScript(how, role, b, other) {
  const S = b.S, mover = role === 'm';
  const sm = SMALL[canon(b.word)] || 1;
  if (how === 'chase') return mover ? (u) => place(actPose(b, null, u), S * 0.55 + u * S * 0.4, S * 0.25 * (1 - sm), sm) : (u) => place(actPose(b, LEGS(b.pic) ? 'run' : null, u), -S * 0.6 + u * S * 0.38, 0);
  if (how === 'together') return (u) => { const p = actPose(b, null, u); return place(p, (mover ? -1 : 1) * S * 0.58 + (MOVING.has(b.pic.a) ? u * S * 0.06 : 0), S * 0.25 * (1 - sm), 0.85 * sm); };
  if (how === 'onto') return mover ? (u) => place(actPose(b, null, u), -S * 0.25 + u * S * 0.08, -S * 0.1 + Math.sin(u * 2) * S * 0.02, 0.55) : (u) => place(actPose(b, null, u), 0, 0);
  if (how === 'flyTo') {
    const L = LAND[canon(other.word)] || [0, -0.3];
    return mover ? (u) => { const k = easeOutCubic(clamp(u / 3, 0, 1)), p = actPose(b, k < 1 ? 'fly' : 'sway', u); if (k >= 1) { p.tag.wingA = { r: 0 }; p.tag.wingB = { r: 0 }; }
      return place(p, -S * 1.1 + (S * 1.1 + S * 0.35 + L[0] * S) * k, -S * 0.5 * (1 - k) + L[1] * S * k + Math.sin(k * Math.PI) * -S * 0.15, 0.45); }
      : (u) => place(actPose(b, null, u), S * 0.35, 0);
  }
  if (how === 'across') return mover ? (u) => place(actPose(b, null, u), -S * 1.0 + u * S * 0.42, -S * 0.08, 0.5) : (u) => place(actPose(b, null, u), 0, 0);
  if (how === 'driveTo') return mover ? (u) => { const k = easeOutCubic(clamp(u / 3.5, 0, 1)), p = actPose(b, 'drive', Math.min(u, 3.5)); return place(p, -S * 1.5 + S * 1.35 * k, S * 0.18, 0.6); }
    : (u) => place(actPose(b, null, u), S * 0.6, 0);
  if (how === 'over') return mover ? (u) => place(actPose(b, null, u), 0, -S * 0.62, 0.75) : (u) => { const p = actPose(b, null, u); return place(p, Math.sin(u) * S * 0.05, S * 0.12, 0.85); };
  if (how === 'cover') return mover ? (u) => place(actPose(b, null, u), -S * 1.0 + u * S * 0.32, -S * 0.05, 0.85) : (u) => place(actPose(b, 'float', u), 0, 0);
  if (how === 'write') return mover ? (u) => { const p = actPose(b, 'write', u); return place(p, -S * 0.45 + p.g.dx * 0.6, -S * 0.05, 0.55); } : (u) => place(actPose(b, 'float', u), 0, 0);
  if (how === 'alarm') return mover ? (u) => { const p = place(actPose(b, null, u), -S * 0.55, -S * 0.2, 0.7); p.g.r = u > 1 && u < 3.5 ? 0.18 * Math.sin(u * 40) : 0; return p; }
    : (u) => { const p = place(actPose(b, 'sleep', u), S * 0.45, 0, 0.85); if (u > 3.5 && u < 4.3) p.g.dy -= Math.sin((u - 3.5) / 0.8 * Math.PI) * S * 0.15; return p; };
  return null;
}
function meet(b) {
  const w = canon(b.word); madeAt[w] = T; if (!b.pic || !SUR()) return;
  const found = MEET.find(([m, o]) => (m === w || o === w) && PICS[m] && PICS[o] && madeAt[m === w ? o : m] != null && T - madeAt[m === w ? o : m] < 180 && !(T - (lastMeet[m + o] ?? -1e9) < 90));
  if (!found) return;
  const [m, o, how, caption] = found, partner = m === w ? o : m; lastMeet[m + o] = T;
  const pic = PICS[partner], SZ = b.S;
  const wide = ['chase', 'across', 'driveTo'].includes(how);
  b.cx = wide ? clamp(W * 0.36, SZ * 1.1, W - SZ * 1.6) : clamp(b.cx, SZ * 1.2, W - SZ * 1.2); b.cy = clamp(b.cy, SZ * 0.75, H * 0.5);
  const ghost = { word: partner, ja: '', pic, cx: b.cx, cy: b.cy, S: SZ, t0: T, g: { dx: 0, dy: 0, r: 0, sx: 1, sy: 1 }, sparks: [], trail: [], zs: [], life: 11 };
  pic.s.forEach((st, si) => st.p.forEach((pt, pi) => { if (pi % 2 === 0 || st.p.length < 4 || pi === st.p.length - 1)
    ghost.sparks.push({ si, pi, x0: rnd(0, W), y0: rnd(0, H * 0.45), bend: rnd(-0.4, 0.4), d: rnd(0.2, 0.7) }); }));   // the partner gathers from the stars
  b.life = 11; b.caption = caption; b.capX = b.cx + (wide ? SZ * 0.6 : 0); loadWord(caption, caption);
  b.script = meetScript(how, m === w ? 'm' : 'o', b, ghost); ghost.script = meetScript(how, m === w ? 'o' : 'm', ghost, b);
  if (!b.script || !ghost.script) { b.script = ghost.script = null; b.life = undefined; b.caption = null; return; }
  blooms.push(ghost);
}
function bloomPose(b, u) {                                // the picture's movement, u = seconds since it finished drawing
  const S = b.S, g = { dx: 0, dy: 0, r: 0, sx: 1, sy: 1 }, tag = {};   // (S here is the picture size)
  const a = b.pic ? b.pic.a : '';
  if (a === 'walk' || a === 'trot') {
    g.dx = u * S * 0.16; g.dy = -Math.abs(Math.sin(u * 6)) * S * 0.012; g.r = a === 'trot' ? 0.04 * Math.sin(u * 8) : 0;
    if (u < 0.9) { g.sy = 1 - 0.05 * Math.sin(u / 0.9 * Math.PI); g.sx = 1 + 0.04 * Math.sin(u / 0.9 * Math.PI); }      // a stretch first
    tag.legA = { r: legSwing(u, 6, 0) }; tag.legB = { r: legSwing(u, 6, Math.PI) }; tag.tail = { r: 0.25 * Math.sin(u * 2.4) }; tag.ear = { r: 0.1 * Math.sin(u * 5) };
  } else if (a === 'run') {
    g.dx = u * S * 0.3; g.dy = -Math.abs(Math.sin(u * 9)) * S * 0.04;
    tag.legA = { r: legSwing(u, 9, 0) * 1.3 }; tag.legB = { r: legSwing(u, 9, Math.PI) * 1.3 }; tag.tail = { r: 0.4 * Math.sin(u * 14) }; tag.ear = { r: 0.3 * Math.sin(u * 9) };
  } else if (a === 'rise') {
    const k = easeOutCubic(clamp(u / 1.8, 0, 1)); g.dy = (1 - k) * S * 0.45; tag.ray = { r: u * 0.35, px: 50, py: 50, sc: 1 + 0.08 * Math.sin(u * 3) };
  } else if (a === 'float') { g.dy = -u * S * 0.05; g.r = 0.2 * Math.sin(u * 2.2); }
  else if (a === 'drive') { g.dx = u * S * 0.34; g.dy = Math.sin(u * 18) * S * 0.004; tag.wheel = { r: u * 9, centre: true }; tag.wheel2 = { r: u * 9, centre: true }; }
  else if (a === 'leap') {
    const j = clamp(u / 1.5, 0, 1); g.dx = u * S * 0.24; g.dy = -Math.sin(j * Math.PI) * S * 0.32; g.r = -0.25 * Math.cos(j * Math.PI) * (j < 1 ? 1 : 0);
    tag.legA = { r: j < 1 ? -0.5 : legSwing(u, 7, 0) }; tag.legB = { r: j < 1 ? 0.5 : legSwing(u, 7, Math.PI) }; tag.tail = { r: 0.3 * Math.sin(u * 3) };
  } else if (a === 'sleep') { g.r = 0.03 * Math.sin(u * 1.4); }
  else if (a === 'steam') { tag.steam = { wave: u }; tag.steam2 = { wave: u + 1.3 }; }
  else if (a === 'open') { tag.lid = { r: -1.0 * easeOutBack(clamp(u / 1.1, 0, 1)), px: 80, py: 34 }; }
  else if (a === 'unfold') { g.sx = 0.2 + 0.8 * easeOutCubic(clamp(u / 1.1, 0, 1)); tag.route = { reveal: clamp((u - 1.1) / 1.6, 0, 1) }; }
  else if (a === 'swing') { g.r = 0.22 * Math.sin(u * 2.6) * Math.exp(-u * 0.25); b.pivotY = 20; }
  else if (a === 'write') { g.dx = clamp(u / 3.6, 0, 1) * S * 0.9; g.dy = Math.sin(u * 7) * S * 0.07; g.r = 0.12 * Math.sin(u * 7); }
  /* the motions for the pictures added on 6 Dec 2026 */
  else if (a === 'fly') { g.dx = u * S * 0.22; g.dy = -u * S * 0.04 + Math.sin(u * 3) * S * 0.03; const f = Math.abs(Math.sin(u * 9)); tag.wingA = { r: -0.6 * f }; tag.wingB = { r: 0.5 * f }; }
  else if (a === 'hop') { const n = Math.floor(u / 1.2), ph = (u % 1.2) / 1.2; g.dx = (n + easeOutCubic(ph)) * S * 0.12; g.dy = -Math.sin(ph * Math.PI) * S * 0.18; const k = Math.sin(ph * Math.PI); tag.legA = { r: 0.7 * k }; tag.legB = { r: -0.7 * k }; tag.armA = { r: 0.5 * k }; tag.armB = { r: -0.5 * k }; }
  else if (a === 'swim') { g.dx = u * S * 0.16; g.dy = Math.sin(u * 2.4) * S * 0.03; g.r = 0.05 * Math.sin(u * 2.4); tag.tail = { r: 0.35 * Math.sin(u * 8) }; tag.steam = { wave: u }; tag.steam2 = { wave: u + 1.3 }; }
  else if (a === 'slither') { g.dx = u * S * 0.12; tag.body = { sw: u }; }
  else if (a === 'spin') { g.r = u * 0.9; }
  else if (a === 'twinkle') { const k = 1 + 0.1 * Math.sin(u * 4); g.sx = k; g.sy = k; g.r = 0.06 * Math.sin(u * 1.5); }
  else if (a === 'rain') { tag.drop = { fall: u, speed: 30, span: 24 }; }
  else if (a === 'snow') { tag.flake = { fall: u, speed: 7, span: 26, sway: true }; }
  else if (a === 'blow') { tag.gust = { drift: u }; g.dx = Math.sin(u * 0.8) * S * 0.03; }
  else if (a === 'tick') { tag.hand = { r: u * 1.6 }; tag.hand2 = { r: u * 0.25 }; }
  else if (a === 'bounce') { const ph = (u % 0.9) / 0.9; g.dy = -Math.sin(ph * Math.PI) * S * 0.24; g.r = u * 1.2; const sq = Math.max(0, 1 - Math.min(ph, 1 - ph) * 10); g.sy = 1 - 0.12 * sq; g.sx = 1 + 0.1 * sq; }
  else if (a === 'beat') { const k = 1 + 0.12 * Math.pow(Math.max(0, Math.sin(u * 5)), 6); g.sx = k; g.sy = k; const hit = Math.max(0, Math.sin(u * 5)); tag.legA = { r: 0.5 * hit }; tag.legB = { r: -0.5 * hit }; }
  else if (a === 'sway') { g.r = 0.1 * Math.sin(u * 1.8); b.pivotY = 85; tag.drop = { fall: u, speed: 12, span: 20 }; }
  else if (a === 'wobble') { g.r = 0.16 * Math.sin(u * 7) * Math.exp(-u * 0.6); b.pivotY = 82; }
  else if (a === 'scuttle') { g.dx = Math.sin(u * 1.4) * S * 0.18; tag.legA = { r: legSwing(u, 10, 0) }; tag.legB = { r: legSwing(u, 10, Math.PI) }; }
  else if (a === 'wave') { if (b.pic.s.some(st => st.t === 'armB')) { tag.armB = { r: -0.9 + 0.5 * Math.sin(u * 6) }; g.r = 0.04 * Math.sin(u * 2); } else { g.r = 0.22 * Math.sin(u * 5); b.pivotY = 85; } }
  if (tag.eye === undefined) tag.eye = { blink: (u % 2.4) > 2.25 };
  return { g, tag };
}
function picPoint(b, st, pt, pose) {                      // picture grid → screen, with the moving parts moved
  let x = pt[0], y = pt[1]; const tg = st.t && pose.tag[st.t];
  if (tg && tg.r) {
    let px = tg.px, py = tg.py;
    if (px === undefined) { if (tg.centre) { px = st.p.reduce((s, q) => s + q[0], 0) / st.p.length; py = st.p.reduce((s, q) => s + q[1], 0) / st.p.length; } else { px = st.p[0][0]; py = st.p[0][1]; } }
    const c = Math.cos(tg.r), s = Math.sin(tg.r), dx = (x - px) * (tg.sc || 1), dy = (y - py) * (tg.sc || 1); x = px + dx * c - dy * s; y = py + dx * s + dy * c;
  }
  if (tg && tg.wave !== undefined) { x += Math.sin(tg.wave * 3 + y * 0.25) * 3; y -= (tg.wave * 6) % 8; }
  if (tg && tg.sw !== undefined) y += Math.sin(x * 0.12 - tg.sw * 5) * 5;                         // a snake's body ripples
  if (tg && tg.fall !== undefined) { y += (tg.fall * tg.speed + st.p[0][0] * 7) % tg.span; if (tg.sway) x += Math.sin(tg.fall * 2 + st.p[0][0]) * 2.5; }   // rain and snow
  if (tg && tg.drift !== undefined) x += Math.sin(tg.drift * 3 + y * 0.12) * 4;                  // wind and water
  const g = pose.g, oy = b.pivotY != null ? b.pivotY : 50;
  const lx = (x - 50) * g.sx, ly = (y - oy) * g.sy, c = Math.cos(g.r), s = Math.sin(g.r);
  return [b.cx + g.dx + (lx * c - ly * s) * b.S / 100, b.cy + g.dy + ((oy - 50) + lx * s + ly * c) * b.S / 100];
}
function drawBlooms(dt) {
  blooms = blooms.filter(b => T - b.t0 < (b.life || 8.2));
  X.globalCompositeOperation = 'lighter';
  for (const b of blooms) {
    const t = T - b.t0, u = Math.max(0, t - 1.9), pose = b.script ? b.script(u) : bloomPose(b, u), SZ = b.S, life = b.life || 8.2;
    const fade = t < life - 1.6 ? 1 : clamp(1 - (t - (life - 1.6)) / 1.2, 0, 1);
    if (!b.pic) continue;
    const centre = picPoint(b, { p: [[50, 50]] }, [50, 50], pose); b.at = [centre[0], centre[1], SZ * (pose.g.sx || 1) * 0.45, fade];
    X.globalAlpha = 0.22 * fade * clamp((t - 0.9) / 0.8, 0, 1); const z = SZ * (b.pic.a === 'rise' ? 1.9 : 1.3); X.drawImage(S_glow(), centre[0] - z / 2, centre[1] - z / 2, z, z);
    const draw = clamp((t - 1.0) / 0.9, 0, 1);                                            // the lines draw themselves between the stars
    for (const st of b.pic.s) {
      if (st.p.length < 2) continue;
      const tg = st.t && pose.tag[st.t]; const reveal = draw * (tg && tg.reveal !== undefined ? tg.reveal : 1);
      if (reveal <= 0) continue;
      const pts = st.p.map(q => picPoint(b, st, q, pose)); let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      let left = len * reveal;
      for (const [lw, a, col] of [[9 * K, 0.1, '255,200,110'], [4.5 * K, 0.22, '255,214,140'], [1.8 * K, 1, '255,240,205']]) {
        X.strokeStyle = `rgba(${col},${(a * fade).toFixed(3)})`; X.lineWidth = lw; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); X.moveTo(pts[0][0], pts[0][1]);
        let rem = left; for (let i = 1; i < pts.length && rem > 0; i++) { const sl = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const k = Math.min(1, rem / sl); X.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k); rem -= sl; }
        X.stroke();
      }
    }
    for (const sp of b.sparks) {                                                          // the stars of the picture
      const st = b.pic.s[sp.si], target = picPoint(b, st, st.p[sp.pi], pose);
      const k = clamp((t - 0.25 - sp.d) / 0.85, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const mx = (sp.x0 + target[0]) / 2 + (target[1] - sp.y0) * sp.bend, my = (sp.y0 + target[1]) / 2 - (target[0] - sp.x0) * sp.bend;
      const x = (1 - e) * (1 - e) * sp.x0 + 2 * (1 - e) * e * mx + e * e * target[0], y = (1 - e) * (1 - e) * sp.y0 + 2 * (1 - e) * e * my + e * e * target[1];
      if (t < 0.25 + sp.d) continue;
      const blink = st.t === 'eye' && pose.tag.eye.blink ? 0.15 : 1;
      const tw = 0.75 + 0.25 * Math.sin(T * 5 + sp.si * 1.7 + sp.pi);
      const zz = (st.p.length === 1 ? 11 : 8) * K * (k < 1 ? 1.4 : tw);
      X.globalAlpha = fade * blink; X.drawImage(S.spark, x - zz / 2, y - zz / 2, zz, zz);
    }
    if (b.pic.a === 'run' && u > 0) {                                                     // the dog chases a falling star
      const sx = centre[0] + SZ * 0.75 + u * SZ * 0.05, sy = b.cy - SZ * 0.3 + u * SZ * 0.06; X.globalAlpha = fade; const zz = 16 * K; X.drawImage(S.spark, sx - zz / 2, sy - zz / 2, zz, zz);
      if (Math.random() < 0.5) sparks.push({ x: sx, y: sy, vx: rnd(-20, -60) * K, vy: rnd(-10, 10) * K, life: 0.5, max: 1, s: 4 * K });
    }
    if (b.pic.a === 'sleep' && u > 0 && Math.random() < dt * 1.2) b.zs.push({ t: T, x: centre[0] - SZ * 0.2 + rnd(-6, 6), y: b.cy - SZ * 0.15 });
    for (const zq of b.zs) { const a = T - zq.t, s = (10 + a * 9) * K; if (a > 2.6) continue; X.globalAlpha = fade * clamp(1 - a / 2.6, 0, 1) * 0.9; X.strokeStyle = '#ffe9b8'; X.lineWidth = 1.4 * K;
      const x = zq.x + Math.sin(a * 2) * 10 * K, y = zq.y - a * 30 * K; X.beginPath(); X.moveTo(x, y); X.lineTo(x + s, y); X.lineTo(x, y + s); X.lineTo(x + s, y + s); X.stroke(); }
    if (b.pic.a === 'open' && u > 0.9) {                                                  // a star pops out of the box
      const k = clamp((u - 0.9) / 1.4, 0, 1), p = picPoint(b, { p: [[44, 40]] }, [44, 40 - easeOutCubic(k) * 46], pose), zz = (10 + 10 * Math.sin(T * 8)) * K;
      X.globalAlpha = fade; X.drawImage(S.spark, p[0] - zz, p[1] - zz, zz * 2, zz * 2);
    }
    if (b.pic.a === 'write' && u > 0) {                                                   // the pen leaves a sparkling line
      const tip = picPoint(b, b.pic.s[2], b.pic.s[2].p[0], pose); b.trail.push([tip[0], tip[1], T]);
      for (const [x, y, tt] of b.trail) { const a = 1 - (T - tt) / 2.5; if (a <= 0) continue; X.globalAlpha = a * fade * 0.8; X.drawImage(S.spark, x - 3 * K, y - 3 * K, 6 * K, 6 * K); }
    }
    if (b.caption && t > 3.4) {                                                           // the two pictures' little sentence, in starlight
      if (!b.said) { b.said = true; if (VOICE[b.caption]) sayLine(VOICE[b.caption], 0, 1.0); }
      const fs = Math.round(clamp(SZ * 0.12, 20, 38) * TVS());
      X.save(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = fade * clamp((t - 3.4) / 0.7, 0, 1);
      X.font = `600 ${fs}px Fredoka, Nunito, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'top'; X.shadowColor = 'rgba(255,214,140,.85)'; X.shadowBlur = 14 * K; X.fillStyle = '#fff6e0';
      X.fillText(b.caption, clamp(b.capX, fs * 4, W - fs * 4), Math.min(H * 0.82, b.cy + SZ * 0.62)); X.restore();
    }
    if (t > life - 0.6 && !b.left) {                                                             // it settles into a few new stars
      b.left = true;
      b.sparks.filter((_, i) => i % Math.max(1, Math.floor(b.sparks.length / 4)) === 0).slice(0, 4).forEach(sp => { const st = b.pic.s[sp.si], q = picPoint(b, st, st.p[sp.pi], pose);
        if (q[1] < H * 0.8) stars.push({ x: q[0], y: q[1], r: rnd(1.2, 1.9), a: 0.95, f: rnd(0.4, 1), p: rnd(0, 6), c: S.star[2], b: 1, d: 1, born: T }); });
    }
  }
  X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  for (const p of petals) {                                                                // lantern paper drifting away
    p.life -= dt; p.vx *= Math.exp(-dt * 1.8); p.vy = p.vy * Math.exp(-dt * 1.8) + 25 * K * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.life <= 0) continue; X.save(); X.translate(p.x, p.y); X.rotate(p.r); X.globalAlpha = clamp(p.life, 0, 1) * 0.85; X.fillStyle = p.c;
    X.beginPath(); X.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, 6.29); X.fill(); X.restore();
  }
  petals = petals.filter(p => p.life > 0); X.globalAlpha = 1;
}
/** a word without a drawing becomes the word itself, written in starlight */
const starCache = {};
function starWord(word) {
  if (starCache[word]) return starCache[word];
  const pts = textPoints(word, 90); if (!pts.length) return null;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1, k = Math.min(84 / w, 50 / h);
  const keep = pts.filter((_, i) => i % 2 === 0).slice(0, 140);
  return (starCache[word] = { a: 'float', s: keep.map(([x, y]) => ({ p: [[50 + x * k, 50 + y * k]] })) });
}
let glowBig = null; function S_glow() { return glowBig || (glowBig = radial(256, [[0, 'rgba(255,220,150,.7)'], [0.4, 'rgba(255,190,110,.25)'], [1, 'rgba(255,160,90,0)']])); }

/* ---- the five-word fireworks over Mt. Tsukuba; the last one spells the word in stars ---- */
function textPoints(word, size) {
  const c = mk(size * word.length * 0.75 + 40, size * 1.3), g = c.getContext('2d');
  g.font = `600 ${size}px Fredoka, "Zen Maru Gothic", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(word, c.width / 2, c.height / 2);
  const d = g.getImageData(0, 0, c.width, c.height).data, pts = [], step = Math.max(4, Math.round(size / 14));
  for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step) if (d[(y * c.width + x) * 4 + 3] > 140) pts.push([x - c.width / 2, y - c.height / 2]);
  return pts;
}
const FWC = ['#ffd37a', '#ff9ab0', '#9fd0ff', '#b8f2cf', '#fff3d6'];
function thump(level) {
  if (!ac || !sndOn) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.35); g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  o.connect(g); g.connect(dry); o.start(t); o.stop(t + 0.5);
  const n = ac.createBufferSource(); n.buffer = noiseBuf; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000; const ng = ac.createGain();
  for (let i = 0; i < 9; i++) { const s = t + 0.25 + Math.random() * 0.7; ng.gain.setValueAtTime(0.0001, s); ng.gain.linearRampToValueAtTime(0.035, s + 0.004); ng.gain.exponentialRampToValueAtTime(0.0001, s + 0.04); }
  n.connect(hp); hp.connect(ng); ng.connect(bus); n.start(t, Math.random()); n.stop(t + 1.2);
}
function stepFireworks(dt) {
  if (fw && T >= fw.t0) {
    const t = T - fw.t0, bx = MTN.x;
    [[0, -0.18], [0.8, 0.16], [1.5, -0.05], [2.3, 0.22]].forEach(([at, off], i) => { if (t >= at && !fw.fired[i]) { fw.fired[i] = true;
      const x = clamp(bx + off * W, W * 0.15, W * 0.85), y = MTN.y - rnd(0.12, 0.3) * H, col = FWC[i % FWC.length];
      fwP.push({ rocket: true, x, y: MTN.hy, ty: y, vx: 0, vy: -(MTN.hy - y) / 0.6, life: 0.6, col, size: 3 * K });
      later(() => { thump(0.18); bell(x, y, 0.14, clamp(x / W * 1.6 - 0.8, -0.7, 0.7), NOTES[(5 + i * 2) % NOTES.length]); }, 600);
    } });
    if (t >= 3.4 && !fw.fired[9]) {                                                       // the finale writes the word
      fw.fired[9] = true; const size = clamp(Math.min(W, H) * 0.17, 60, 170), pts = textPoints(fw.word, size), cx = clamp(bx, W * 0.25, W * 0.75), cy = clamp(MTN.y - H * 0.22, H * 0.2, H * 0.5);
      for (const [px, py] of pts) fwP.push({ x: cx, y: cy, tx: cx + px, ty: cy + py, t0: T, life: 4.2, col: FWC[(Math.random() * 3) | 0], size: rnd(3, 5) * K, word: true });
      for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), v = rnd(80, 260) * K; fwP.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.8, 1.4), col: '#fff3d6', size: 3 * K }); }
      thump(0.22); [0, 2, 4, 7].forEach((k, i) => bell(cx, cy, 0.16, 0, NOTES[Math.min(NOTES.length - 1, k + 3)], 0.05 + i * 0.12));
      sayLine(VOICE['amazing'], 1.1, 1.0); fw.done = true;
    }
    if (fw.done && t > 9) fw = null;
  }
  X.globalCompositeOperation = 'lighter';
  for (const p of fwP) {
    p.life -= dt;
    if (p.rocket) { p.y += p.vy * dt; if (p.life <= 0) { for (let i = 0; i < 70; i++) { const a = rnd(0, 6.28), v = rnd(60, 230) * K; fwP.push({ x: p.x, y: p.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(1.1, 1.9), col: Math.random() < 0.8 ? p.col : '#fff3d6', size: rnd(2.5, 4.5) * K }); } } }
    else if (p.word) { const k = clamp((T - p.t0) / 0.9, 0, 1), e = easeOutCubic(k); p.x += (p.tx - p.x) * Math.min(1, dt * 6) * (k < 1 ? 1 : 0.4); p.y += (p.ty - p.y) * Math.min(1, dt * 6) * (k < 1 ? 1 : 0.4); if (p.life < 1) p.ty += 30 * K * dt; }
    else { p.vx *= Math.exp(-dt * 1.4); p.vy = p.vy * Math.exp(-dt * 1.4) + 45 * K * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    if (p.life <= 0) continue;
    const a = clamp(p.life, 0, 1) * (p.word ? 0.75 + 0.25 * Math.sin(T * 9 + p.tx) : 1), z = p.size * 2.4;
    X.globalAlpha = a; X.drawImage(S.spark, p.x - z / 2, p.y - z / 2, z, z);
  }
  fwP = fwP.filter(p => p.life > 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
}

/* ---- Tsunagi visits as a constellation, drawn from her own picture's measured parts (so her design stays hers) ---- */
/* ⭐ Tsunagi's constellation (6 Dec 2026), measured from her own picture public/tsunagi/poses/001-wave.webp by
   /tmp tracing (OpenCV): outline, eyebrows, eyes, open mouth, cheeks, badge. Stars: [x, y, kind] in her width = 1,
   kind 0 outline, 1 face/badge line, 2 bright (eyes, badge centre), 3 pink cheek. Lines join star indexes. */
const TSU = { aspect: 1.0375, nRing: 66, s: [[-0.4475,-0.2313,0],[-0.4258,-0.1563,0],[-0.4042,-0.0813,0],[-0.3825,-0.0063,0],[-0.3475,0.0325,0],[-0.3125,0.0712,0],[-0.3325,0.1331,0],[-0.3525,0.195,0],[-0.3725,0.2569,0],[-0.3925,0.3187,0],[-0.395,0.3862,0],[-0.365,0.4362,0],[-0.31,0.4462,0],[-0.255,0.4562,0],[-0.1825,0.4462,0],[-0.15,0.4237,0],[-0.1287,0.3837,0],[-0.1075,0.3438,0],[-0.0625,0.3538,0],[-0.0175,0.3637,0],[0.0425,0.3587,0],[0.1025,0.3538,0],[0.1225,0.3937,0],[0.1425,0.4337,0],[0.2,0.4612,0],[0.255,0.4612,0],[0.31,0.4612,0],[0.36,0.4337,0],[0.3775,0.3787,0],[0.3688,0.3212,0],[0.36,0.2637,0],[0.425,0.2212,0],[0.4313,0.1775,0],[0.4375,0.1337,0],[0.4125,0.0787,0],[0.3688,0.035,0],[0.325,-0.0088,0],[0.3094,-0.0819,0],[0.2937,-0.155,0],[0.2781,-0.2281,0],[0.2625,-0.3013,0],[0.2325,-0.38,0],[0.2025,-0.4588,0],[0.16,-0.4613,0],[0.11,-0.4413,0],[0.06,-0.4213,0],[0.0125,-0.4238,0],[-0.03,-0.4438,0],[-0.0725,-0.4638,0],[-0.105,-0.4563,0],[-0.13,-0.415,0],[-0.155,-0.3738,0],[-0.1844,-0.3013,0],[-0.2137,-0.2288,0],[-0.2431,-0.1563,0],[-0.2725,-0.0838,0],[-0.295,-0.1288,0],[-0.28,-0.1688,0],[-0.265,-0.2088,0],[-0.3175,-0.2038,0],[-0.3225,-0.2838,0],[-0.345,-0.2738,0],[-0.355,-0.2238,0],[-0.3925,-0.2838,0],[-0.4075,-0.2613,0],[-0.4025,-0.2163,0],[-0.0762,-0.1832,2],[-0.0762,-0.2355,1],[-0.0354,-0.2158,1],[-0.0253,-0.1716,1],[-0.0536,-0.1362,1],[-0.0989,-0.1362,1],[-0.1272,-0.1716,1],[-0.1171,-0.2158,1],[0.1447,-0.1726,2],[0.1447,-0.2201,1],[0.1818,-0.2022,1],[0.191,-0.162,1],[0.1653,-0.1298,1],[0.1241,-0.1298,1],[0.0984,-0.162,1],[0.1075,-0.2022,1],[-0.115,-0.2863,1],[-0.08,-0.3013,1],[-0.0475,-0.3088,1],[0.1425,-0.2963,1],[0.17,-0.2813,1],[0.2,-0.2638,1],[-0.0275,-0.0563,1],[-0.0025,-0.0313,1],[0.0325,-0.0263,1],[0.075,-0.0563,1],[0.0875,-0.0888,1],[0.0375,-0.0813,1],[-0.025,-0.1013,1],[-0.1455,-0.0993,3],[0.1963,-0.0743,3],[0.0057,0.1374,2],[0.0057,0.0012,1],[0.0579,0.0116,1],[0.1021,0.0411,1],[0.1316,0.0853,1],[0.142,0.1374,1],[0.1316,0.1896,1],[0.1021,0.2338,1],[0.0579,0.2633,1],[0.0057,0.2737,1],[-0.0464,0.2633,1],[-0.0906,0.2338,1],[-0.1201,0.1896,1],[-0.1305,0.1374,1],[-0.1201,0.0853,1],[-0.0906,0.0411,1],[-0.0464,0.0116,1],[0.0057,0.0802,1],[0.0462,0.097,1],[0.063,0.1374,1],[0.0462,0.1779,1],[0.0057,0.1947,1],[-0.0347,0.1779,1],[-0.0515,0.1374,1],[-0.0347,0.097,1]], l: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[20,21],[21,22],[22,23],[23,24],[24,25],[25,26],[26,27],[27,28],[28,29],[29,30],[30,31],[31,32],[32,33],[33,34],[34,35],[35,36],[36,37],[37,38],[38,39],[39,40],[40,41],[41,42],[42,43],[43,44],[44,45],[45,46],[46,47],[47,48],[48,49],[49,50],[50,51],[51,52],[52,53],[53,54],[54,55],[55,56],[56,57],[57,58],[58,59],[59,60],[60,61],[61,62],[62,63],[63,64],[64,65],[65,0],[67,68],[68,69],[69,70],[70,71],[71,72],[72,73],[73,67],[75,76],[76,77],[77,78],[78,79],[79,80],[80,81],[81,75],[82,83],[83,84],[85,86],[86,87],[88,89],[89,90],[90,91],[91,92],[92,93],[93,94],[94,88],[98,99],[99,100],[100,101],[101,102],[102,103],[103,104],[104,105],[105,106],[106,107],[107,108],[108,109],[109,110],[110,111],[111,112],[112,113],[113,98],[114,115],[115,116],[116,117],[117,118],[118,119],[119,120],[120,121],[121,114]] };
const tsuStars = (() => {
  const ring = TSU.s.slice(0, TSU.nRing), inner = TSU.s.slice(TSU.nRing);
  return { ring, inner, kinds: TSU.s.map(p => p[2]), lines: TSU.l.map(([a, b]) => [TSU.s[a], TSU.s[b]]), aspect: TSU.aspect, tw: TSU.s.map(() => rnd(0, 6.28)) };
})();
function drawVisitor() {
  if (!visitor || T < visitor.t0) return;
  const t = T - visitor.t0, D = visitor.lineAt ? Math.max(11, visitor.lineAt - visitor.t0 + 4.5) : 11; if (t > D) { visitor = null; return; }   // she stays until her words are said
  const size = clamp(Math.min(W, H) * 0.4, 170, 400);
  if (!visitor.x) {                                       // the emptier side of the sky, away from the star pictures
    const busy = (side) => blooms.filter(b => (b.cx < W / 2) === side).length + lanterns.filter(l => (l.x < W / 2) === side).length * 0.3;
    const leftSide = busy(true) === busy(false) ? Math.random() < 0.5 : busy(true) < busy(false);
    visitor.x = (leftSide ? 0.2 : 0.8) * W; visitor.y = MTN.y ? Math.min(H * 0.34, MTN.y - size * 0.35) : H * 0.3; }
  const cx = visitor.x, cy = visitor.y + Math.sin(t * 0.8) * 4 * K, fade = clamp((D - t) / 2, 0, 1);
  const P = (p) => [cx + p[0] * size, cy + p[1] * size];
  const all = [...tsuStars.ring, ...tsuStars.inner], nR = tsuStars.ring.length;
  if (!visitor.said && t > 3.2) { visitor.said = true; const pr = nextPraise(); visitor.line = pr[1]; visitor.lineAt = T + sayLine(VOICE[pr[0]], 0, 1.0); bell(cx, cy, 0.12, -0.3, NOTES[7]); bell(cx, cy, 0.12, -0.3, NOTES[9], 0.12); bell(cx, cy, 0.1, -0.3, NOTES[11] || NOTES[9], 0.26); }
  // a faint nebula where she appears
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = 0.16 * clamp(t / 2, 0, 1) * fade; const gz = size * 1.7; X.drawImage(S.glow, cx - gz / 2, cy - gz / 2, gz, gz);
  // the lines draw in after the stars, like a star map
  const lk = clamp((t - 1.6) / 1.6, 0, 1);
  X.globalAlpha = 0.38 * lk * fade; X.strokeStyle = 'rgba(190,210,255,1)'; X.lineWidth = Math.max(0.8, 1 * K); X.beginPath();
  const nl = Math.floor(tsuStars.lines.length * lk);
  for (let k = 0; k < nl; k++) { const [a, b] = tsuStars.lines[k]; const pa = P(a), pb = P(b); X.moveTo(pa[0], pa[1]); X.lineTo(pb[0], pb[1]); }
  X.stroke();
  // the stars light up one by one: outline first, then her face and badge
  for (let k = 0; k < all.length; k++) {
    const at = k < nR ? (k / nR) * 1.6 : 1.6 + ((k - nR) / Math.max(1, all.length - nR)) * 1.2;
    const on = clamp((t - at) / 0.35, 0, 1); if (!on) continue;
    const kind = tsuStars.kinds[k], inner = k >= nR, tw = RM ? 1 : 0.75 + 0.25 * Math.sin(T * 2.2 + tsuStars.tw[k]);
    const wave = t > 3 && t < 6 ? Math.max(0, Math.sin((t - 3) * 3 - (all[k][0] + 0.5) * 6)) * 0.6 : 0;   // a shimmer sweeps across as she says well done
    const [x, y] = P(all[k]), r = (kind === 2 ? 2.6 : kind === 3 ? 1.9 : inner ? 1.45 : 1.35) * K * (1 + wave * 0.6) * (on < 1 ? 1 + (1 - on) * 1.5 : 1);
    X.globalAlpha = fade * on * tw; const g2 = r * 7; X.drawImage(S.glow, x - g2 / 2, y - g2 / 2, g2, g2);
    X.fillStyle = kind === 2 ? '#fffbe8' : kind === 3 ? '#ffc4d6' : inner ? '#fff4d6' : '#eef3ff'; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill();
  }
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  if (visitor.line && T > visitor.lineAt - 0.1) {           // her words, written in starlight under her
    const la = clamp((T - visitor.lineAt + 0.1) / 0.6, 0, 1) * fade, fs = Math.round(clamp(size * 0.13, 20, 40) * TVS());
    X.save(); X.globalAlpha = la; X.font = `600 ${fs}px Fredoka, Nunito, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'top';
    X.shadowColor = 'rgba(200,215,255,.9)'; X.shadowBlur = 14 * K; X.fillStyle = '#f4f1ff';
    X.fillText(visitor.line, cx, cy + size * tsuStars.aspect * 0.5 + 10 * K); X.restore();
  }
  if (!RM && t > 3 && t < 7 && Math.random() < 0.25) { const p = P(all[(Math.random() * all.length) | 0]); sparks.push({ x: p[0], y: p[1], vx: rnd(-8, 8) * K, vy: rnd(-14, -4) * K, life: 0.8, max: 1, s: 3 * K }); }
}

/* ---- the twin moons peek over the far hills now and then ---- */
/** the real Moon with tonight's phase: lit on the side facing the (set) Sun */
function drawRealMoon(m, ox, oy, night) {
  const R = clamp(Math.min(W, H) * 0.028, 13, 30), x = m.x - ox * GAIN.moon, y = m.y + oy * GAIN.vy, k = m.lit;
  X.save(); X.translate(x, y);
  X.globalCompositeOperation = 'lighter'; X.globalAlpha = (0.15 + 0.35 * k) * (0.4 + 0.6 * night); const gz = R * 9; X.drawImage(S.glow, -gz / 2, -gz / 2, gz, gz);
  X.globalCompositeOperation = 'source-over'; X.rotate(m.ang);
  X.globalAlpha = 0.35; X.fillStyle = '#2b3056'; X.beginPath(); X.arc(0, 0, R, 0, 6.29); X.fill();             // the dark part, faint earthshine
  X.globalAlpha = 0.95; X.fillStyle = '#fff4d6'; X.beginPath();
  X.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);                                                          // the lit half faces the Sun (+x)
  X.ellipse(0, 0, Math.max(0.01, R * Math.abs(1 - 2 * k)), R, 0, Math.PI / 2, -Math.PI / 2, k < 0.5);         // the terminator
  X.closePath(); X.fill();
  X.globalAlpha = 0.12; X.fillStyle = '#b9a98a'; X.beginPath(); X.arc(R * 0.25, -R * 0.2, R * 0.22, 0, 6.29); X.arc(-R * 0.15, R * 0.3, R * 0.16, 0, 6.29); X.fill();   // seas
  X.restore(); X.globalAlpha = 1;
}
function drawMoon() {
  if (!moon && !realMoon && T > nextMoon && ART.mochi && !RM && SUR() && nightAt() > 0.95) {
    const left = Math.random() < 0.5, img = 'mochi';
    moon = { img, x: left ? rnd(W * 0.06, W * 0.24) : rnd(W * 0.8, W * 0.95), t0: T, size: clamp(Math.min(W, H) * 0.09, 40, 90) };
  }
  if (!moon) return;
  const t = T - moon.t0, D = 9; if (t > D) { moon = null; nextMoon = T + (SUR() === 2 ? rnd(20, 40) : rnd(45, 80)); return; }
  const up = easeOutCubic(clamp(t / 2.2, 0, 1)) * (1 - easeOutCubic(clamp((t - 6.5) / 2.5, 0, 1)));
  const s = moon.size, m = meteors[0], look = m ? clamp((m.x - moon.x) / W, -0.3, 0.3) : 0;
  const y = MTN.hy - H * 0.03 + s * 0.6 - up * s * 1.15 + Math.sin(T * 2.4) * 2 * K;
  X.save(); X.translate(moon.x, y); X.rotate(look * 0.8 + 0.05 * Math.sin(T * 1.8));
  X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.25 * up; X.drawImage(S.glow, -s * 1.3, -s * 1.3, s * 2.6, s * 2.6); X.globalCompositeOperation = 'source-over';
  X.globalAlpha = 0.95; X.drawImage(ART[moon.img], -s / 2, -s / 2, s, s); X.restore(); X.globalAlpha = 1;
}

/* ---- a long press releases a wish lantern carrying a whole word ---- */
function wishLantern(x, y) {
  const [word] = WORDS[(Math.random() * WORDS.length) | 0];
  const s = clamp(Math.min(W, H) * 0.072 * TVS(), 34, 96) * 1.6, paper = ['#fff6ea', '#f7c9a8', '#b35a3c'];
  const l = { x, y, vx: 0, vy: 0, w: s, h: s * 1.12, paper, letter: word, idx: 0, fam: null, grp: null, note: NOTES[2], age: 0.3, p: rnd(0, 100), rot: 0, tas: 0, tasV: 0,
    rise: -0.032 * H, fade: Math.min(H * 0.1, y * 0.4), alpha: 1, leave: false, spr: null, wish: { word, said: false, c: ['#e5484d', '#f5c542', '#4f8fe8', '#53b87b', '#b07ae6'][(Math.random() * 5) | 0] } };
  sprite(l); lanterns.push(l);
  ripples.push({ x, y, t0: T }); wash = Math.min(0.9, wash + 0.6);
  for (let i = 0; i < 18; i++) { const a = rnd(0, 6.28), v = rnd(30, 110) * K; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20 * K, life: rnd(0.6, 1.2), max: 1, s: rnd(4, 9) * K }); }
  [0, 2, 4].forEach((k, i) => bell(x, y, 0.2, null, NOTES[k + 2], i * 0.07));
}

/* ================= 🏠 a word comes out of the town (6 Dec 2026) ================= */
/* Tap a house, a tree, the torii, the bamboo or a star picture: a word made tonight comes out as letter tiles.
   Tap a letter → its sound (/k/ … /æ/ … /t/). Tap the speaker → the whole word. Tap the sky → the tiles float away. */
const madeList = [], shownAt = {};
let card = null;
const VOWEL = (c) => 'aeiou'.includes(c);
function pickWord(pref) {
  if (pref) return pref;
  const pool = madeList.length ? madeList : WORDS.map(w => [w[0], w[1] || '']);
  const fresh = pool.filter(([w]) => !(T - (shownAt[w] ?? -1e9) < 25));
  const list = fresh.length ? fresh : pool; return list[(Math.random() * list.length) | 0];
}
function openCard(x, y, pref) {
  const [word, ja] = pickWord(pref); if (!word) return; shownAt[word] = T;
  const n = word.length, tile = clamp(Math.min(W, H) * 0.085 * TVS(), 40, 104), gap = tile * 0.16, spk = tile * 0.9;
  const width = n * tile + (n - 1) * gap + gap * 2 + spk;
  const cx = clamp(x, width / 2 + 14, W - width / 2 - 14), cy = clamp(y - tile * 1.7, tile * 0.95, H * 0.74);
  const left = cx - width / 2;
  card = { word, ja, t0: T, last: T, ox: x, oy: y, cx, cy, tile, gap, width, closing: 0,
    tiles: [...word].map((c, i) => ({ c, x: left + i * (tile + gap) + tile / 2, pop: -9, d: i * 0.09 })),
    spk: { x: left + n * (tile + gap) + gap + spk / 2, r: spk / 2, pop: -9 } };
  bell(x, y, 0.08, (x / W - 0.5) * 1.2, NOTES[8] || 660); bell(x, y, 0.06, (x / W - 0.5) * 1.2, NOTES[11] || 880, 0.1);
  for (let i = 0; i < 14; i++) { const a = rnd(-2.8, -0.3), v = rnd(40, 130) * K; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.5, 1), max: 1, s: rnd(4, 8) * K }); }
  say(word, 0.9 + n * 0.09, null, true);                   // the word once as it arrives; then the letters are theirs to tap
}
function tapLetter(t) {
  t.pop = T; card.last = T; const k = SOUND_OF[t.c] || t.c;
  if (PH[k]) clip(PH[k], 0, 1.0); else bell(t.x, card.cy, 0.1, 0, NOTES[5]);
  for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), v = rnd(30, 90) * K; sparks.push({ x: t.x, y: card.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.4, 0.8), max: 1, s: rnd(4, 7) * K }); }
}
/** a tap: true when the card or the town took it (no lantern then) */
function cardTap(x, y) {
  if (card && !card.closing) {
    const c = card, h = c.tile * 0.62;
    for (const t of c.tiles) if (Math.abs(x - t.x) < c.tile / 2 + c.gap / 2 && Math.abs(y - c.cy) < h) { tapLetter(t); return true; }
    if (Math.hypot(x - c.spk.x, y - c.cy) < c.spk.r * 1.25) { c.spk.pop = T; c.last = T; say(c.word, 0, null, true); return true; }
    if (Math.abs(x - c.cx) < c.width / 2 + 10 && Math.abs(y - c.cy) < h + 18 * K) return true;
    c.closing = T;                                         // a tap anywhere else: the tiles float away, and the sky works as usual
  }
  for (const b of blooms) if (b.at && b.at[3] > 0.5 && T - b.t0 > 2.2 && Math.hypot(x - b.at[0], y - b.at[1]) < b.at[2]) {   // a star picture
    openCard(x, y, [b.word, b.ja || (madeList.find(m => m[0] === b.word) || [])[1] || '']); return true; }
  const lx = x - townX;
  for (const sp of spots) if (lx > sp.x0 && lx < sp.x1 && y > sp.y0 && y < sp.y1) {
    for (const w of windows) if (w.x > sp.x0 && w.x < sp.x1) { w.on = 1; w.t = rnd(20, 40); }   // its windows light up
    openCard(x, y); return true;
  }
  return false;
}
function drawCard() {
  const c = card; if (!c) return;
  const life = c.closing ? T - c.closing : 0, gone = clamp(life / 0.9, 0, 1);
  if (!c.closing && T - c.last > 14) c.closing = T;
  if (c.closing && gone >= 1) { card = null; return; }
  const tile = c.tile, r = tile * 0.22;
  X.save();
  for (const t of c.tiles) {
    const k = clamp((T - c.t0 - t.d) / 0.55, 0, 1), e = easeOutBack(k);           // each tile flies out of the house
    if (k <= 0) continue;
    const x = c.ox + (t.x - c.ox) * e, y0 = c.oy + (c.cy - c.oy) * e - gone * tile * 1.5;
    const pp = clamp((T - t.pop) / 0.45, 0, 1), sc = (0.4 + 0.6 * k) * (1 + 0.28 * Math.sin(pp * Math.PI)), w = tile * sc, h = tile * 1.16 * sc;
    const y = y0 - Math.sin(pp * Math.PI) * tile * 0.18;
    X.globalAlpha = (1 - gone) * 0.55; X.globalCompositeOperation = 'lighter'; const gz = tile * (2.2 + 0.8 * Math.sin(pp * Math.PI)); X.drawImage(S.glow, x - gz / 2, y - gz / 2, gz, gz);
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1 - gone;
    const gr = X.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#fff4d8'); gr.addColorStop(1, pp > 0 && pp < 1 ? '#ffd98a' : '#f6d9a4');
    X.fillStyle = gr; X.beginPath(); X.roundRect(x - w / 2, y - h / 2, w, h, r * sc); X.fill();
    X.strokeStyle = 'rgba(160,90,40,.55)'; X.lineWidth = Math.max(1, 1.5 * K); X.stroke();
    X.fillStyle = VOWEL(t.c) ? '#c4372b' : '#24306b';                                // vowels red, consonants blue (the phonics colours)
    X.font = `700 ${Math.round(tile * 0.78 * sc)}px Fredoka, Nunito, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(t.c, x, y + tile * 0.03 * sc);
  }
  const k = clamp((T - c.t0 - c.tiles.length * 0.09) / 0.5, 0, 1);
  if (k > 0) {                                                                     // the speaker: the whole word
    const pp = clamp((T - c.spk.pop) / 0.45, 0, 1), rr = c.spk.r * easeOutBack(k) * (1 + 0.2 * Math.sin(pp * Math.PI)), x = c.spk.x, y = c.cy - gone * tile * 1.5;
    X.globalAlpha = 1 - gone; X.fillStyle = 'rgba(255,244,216,.92)'; X.beginPath(); X.arc(x, y, rr, 0, 6.29); X.fill();
    X.strokeStyle = 'rgba(160,90,40,.55)'; X.lineWidth = Math.max(1, 1.5 * K); X.stroke();
    X.fillStyle = '#24306b'; X.strokeStyle = '#24306b'; X.lineWidth = Math.max(1.5, rr * 0.11); X.lineCap = 'round';
    X.beginPath(); X.moveTo(x - rr * 0.5, y - rr * 0.2); X.lineTo(x - rr * 0.25, y - rr * 0.2); X.lineTo(x + rr * 0.05, y - rr * 0.48); X.lineTo(x + rr * 0.05, y + rr * 0.48); X.lineTo(x - rr * 0.25, y + rr * 0.2); X.lineTo(x - rr * 0.5, y + rr * 0.2); X.closePath(); X.fill();
    X.beginPath(); X.arc(x + rr * 0.12, y, rr * 0.32, -0.8, 0.8); X.stroke(); X.beginPath(); X.arc(x + rr * 0.12, y, rr * 0.56, -0.8, 0.8); X.stroke();
  }
  if (OPT.japanese && c.ja && k > 0) {                                             // the meaning, small, under the tiles
    X.globalAlpha = (1 - gone) * k * 0.9; X.fillStyle = '#fff6e0'; X.font = `500 ${Math.round(tile * 0.3)}px "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif`;
    X.textAlign = 'center'; X.textBaseline = 'top'; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 6; X.fillText(c.ja, c.cx - c.spk.r, c.cy + tile * 0.72 - gone * tile * 1.5);
  }
  X.restore();
}

/* ================= 📱 tilt to look around (6 Dec 2026) ================= */
/* The iPad's tilt moves the sky, mountain and town at different depths, like looking through a window.
   The first reading is "straight ahead", and that slowly follows the hands. (iPad asks once; the screen's button does that.) */
let tiltOn = false, tiltBase = null, tiltSeen = false;
const onTilt = (e) => {
  if (e.gamma == null || e.beta == null) return;
  const ang = (screen.orientation && screen.orientation.angle) ?? (window.orientation || 0);
  const lr = ang === 90 ? e.beta : ang === 270 || ang === -90 ? -e.beta : ang === 180 ? -e.gamma : e.gamma;
  const ud = ang === 90 ? -e.gamma : ang === 270 || ang === -90 ? e.gamma : ang === 180 ? -e.beta : e.beta;
  if (!tiltBase) tiltBase = [lr, ud];
  tiltBase[0] += (lr - tiltBase[0]) * 0.004; tiltBase[1] += (ud - tiltBase[1]) * 0.004;
  pxTarget = clamp((lr - tiltBase[0]) / 11, -2.1, 2.1); pyTarget = clamp((ud - tiltBase[1]) / 12, -1.4, 1.4); tiltSeen = true;
};
function setTilt(on) {
  if (on === tiltOn) return; tiltOn = on; tiltBase = null;
  if (on) addEventListener('deviceorientation', onTilt); else { removeEventListener('deviceorientation', onTilt); pxTarget = 0; pyTarget = 0; }
}
setTilt(!!OPT.tilt);

/* ================= input ================= */
const presses = new Map();
const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const onDown = (e) => {
  e.preventDefault(); audio(); const [x, y] = pos(e);
  if (cardTap(x, y)) { if (!tapped) { tapped = true; OPT.onFirstTap && OPT.onFirstTap(); } return; }
  const l = spawn(x, y);
  presses.set(e.pointerId, { x, y, t: T, l, done: false });
  if (!tapped) { tapped = true; OPT.onFirstTap && OPT.onFirstTap(); }
};
const onMove = (e) => { const [x, y] = pos(e); if (!tiltOn) pxTarget = (x / W - 0.5) * 0.45; const p = presses.get(e.pointerId); if (p && Math.hypot(x - p.x, y - p.y) > 18) presses.delete(e.pointerId); };
const onUp = (e) => { presses.delete(e.pointerId); };
cv.addEventListener('pointerdown', onDown, { passive: false });
cv.addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
let rt = 0; const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (!alive) return; build(); lanterns.forEach(sprite); }, 150); }) : null;
ro && ro.observe(cv);
const debugState = () => ({ B: blooms.map(b => b.word), done: completed, fw: !!fw, vis: !!visitor, moon: moon && moon.img, L: lanterns.map(l => ({ ch: l.letter, w: l.fam ? l.fam.word : (l.wish ? 'wish:' + l.wish.word : ''), x: Math.round(l.x), y: Math.round(l.y), g: l.grp ? l.grp.m.length : 0, age: +l.age.toFixed(1), leave: l.leave })), G: groups.length });  // for automated checks only
const debugTest = { sky: () => ({ stars: stars.filter(s => s.mag != null).length, lines: realLines.length, moon: realMoon, lit: SKY && SKY.lit, night: nightAt() }), tilt: (lr, ud) => { tiltOn = true; pxTarget = lr; pyTarget = ud; }, card: (x, y, w) => { openCard(x, y, w ? [w, ''] : undefined); }, tapCard: (x, y) => cardTap(x, y), cardState: () => card && { word: card.word, tiles: card.tiles.map(t => [t.c, Math.round(t.x), Math.round(card.cy)]), spk: [Math.round(card.spk.x), Math.round(card.cy)] }, spots: () => spots.map(s => ({ ...s, x0: s.x0 + townX, x1: s.x1 + townX })), bloom: (w) => { blooms = []; completed = 0; fw = null; visitor = null; const fam = { word: w, ja: '' }; startBloom({ fam, m: [{ x: W / 2, y: H * 0.5, note: 440, paper: PAPER[0], w: 50, h: 60 }] }); }, visit: () => { visitor = { t0: T, said: false }; }, fireworks: (w) => { fw = { t0: T, word: w || 'cat', done: false, fired: [] }; }, moon: () => { nextMoon = T; }, wish: (x, y) => wishLantern(x, y), gold: () => { nextGolden = true; } };   // for automated checks only
build(); rafId = requestAnimationFrame(t => { last = t; rafId = requestAnimationFrame(frame); });
return {
  /** change settings while it runs (teacher panel) */
  set(o) {
    Object.assign(OPT, o);
    if ('sound' in o) sndOn = o.sound !== false;
    if ('ambient' in o) ambOn = o.ambient !== false;
    if ('phonics' in o) soundMode = o.phonics === true;
    if ('reducedMotion' in o) RM = !!o.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if ('words' in o) { WORDS = o.words && o.words.length >= 3 ? o.words : STARTER; deck = []; if (ac) for (const [w] of WORDS) loadWord(w); }
    if (ac && ambBus) ambBus.gain.setTargetAtTime(sndOn && ambOn ? 1 : 0, ac.currentTime, 0.4);
    if (master && 'volume' in o) master.gain.setTargetAtTime(o.volume, ac.currentTime, 0.1);
    if ('tv' in o || 'realSky' in o) { build(); lanterns.forEach(sprite); }
    if ('tilt' in o) setTilt(!!o.tilt);
  },
  wordsMade: () => completed,
  state: debugState, test: debugTest,
  destroy() {
    alive = false; cancelAnimationFrame(rafId); timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers.clear(); clearTimeout(rt);
    cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
    ro && ro.disconnect(); setTilt(false);
    for (const g of groups) stopHum(g);
    ambNodes.forEach(n => { try { n.stop(); } catch (e) { /* already stopped */ } });
    try { master && master.disconnect(); } catch (e) { /* ignore */ }
    if (ownAC && ac) ac.close().catch(() => {});
  },
};
}
