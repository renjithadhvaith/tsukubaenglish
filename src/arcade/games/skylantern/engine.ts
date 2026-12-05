// @ts-nocheck -- canvas + Web Audio engine, ported from the Sky Lantern Night preview (Dec 2026). Checked by skylantern.test.ts.
/* 🏮 Sky Lantern Night — tap the night sky over Tsukuba to release paper lanterns. Letters of one word find each other,
   join, and are sounded out (/h/ … /æ/ … /t/ … hat!), then the word becomes a picture made of stars.
   startSky(canvas, options) runs it inside any element and returns { set, destroy }.
   Options: words [[word, japanese]], audio (the app's AudioContext), getWord(text, ac) → AudioBuffer (the voice pack),
   sound, ambient, phonics, japanese, surprises ('off' | 'normal' | 'often'), tv, reducedMotion, volume, base,
   onWord(word, count), onFirstTap(). */
export function startSky(cv, opts = {}) {
/* ================= basics ================= */
const X = cv.getContext('2d');
const OPT = { base: '/', sound: true, ambient: true, phonics: true, japanese: true, surprises: 'normal', tv: false, reducedMotion: false, volume: 0.9, ...opts };
let RM = !!OPT.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
let alive = true, rafId = 0; const timers = new Set(), ambNodes = [];
const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; };
const TVS = () => (OPT.tv ? 1.3 : 1);
const SUR = () => ({ off: 0, normal: 1, often: 2 }[OPT.surprises] ?? 1);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
let W = 0, H = 0, DPR = 1, Q = 1, T = 0, K = 1;          // size, pixel ratio, quality, time, scale
let L = {};                                              // pre-rendered layers
let stars = [], clouds = [], windows = [], sasa = [], beacons = [];
let lanterns = [], sparks = [], ripples = [], meteors = [];
let wash = 0, nextMeteor = 9, px = 0, pxTarget = 0, tapped = false;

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

  L.milky = layer(W + 80, H + 80, g => {                 // a diagonal band of dust, colour and dark rifts
    g.translate((W + 80) / 2, (H + 80) / 2); g.rotate(-0.52);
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

  const n = clamp(Math.round(W * H / 3600), 160, 420);
  stars = [];
  for (let i = 0; i < n; i++) {
    const big = Math.random() < 0.07;
    stars.push({ x: Math.random() * W, y: Math.pow(Math.random(), 1.25) * H * 0.84, r: big ? rnd(1.4, 2.3) : rnd(0.45, 1.25), a: rnd(0.35, 0.95),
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
  const hy = H * 0.885, mw = Math.max(W * 1.08, 700 * K), mx0 = W * 0.52 + 40 - mw * 0.56, ph = Math.min(H * 0.3, mw * 0.155);
  const prof = (x) => { const u = (x - mx0) / mw; if (u <= 0 || u >= 1) return -0.24 * Math.min(1, (u <= 0 ? -u : u - 1) * 3); const f = u * 120, i = Math.floor(f); return MT[i] + (MT[Math.min(120, i + 1)] - MT[i]) * (f - i); };
  const front = (x) => { const u = (x - mx0) / mw; if (u < 0.26 || u > 0.62) return 0; const v = (u - 0.26) / 0.36; return Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 1.6) * 0.3; };  // the forested foothill in front
  const peakX = mx0 + mw * 0.567;
  beacons = [{ x: peakX, y: hy - ph - 6 * K }];
  MTN = { x: peakX - 40, y: hy - ph, hy };
  L.far = layer(W + 80, H, g => {
    g.fillStyle = 'rgba(70,52,120,.55)'; g.beginPath(); g.moveTo(0, hy);     // farther low ridge
    for (let x = 0; x <= W + 80; x += 8) g.lineTo(x, hy - H * 0.035 - Math.sin(x * 0.006) * H * 0.012 - Math.sin(x * 0.017 + 2) * H * 0.006);
    g.lineTo(W + 80, H); g.lineTo(0, H); g.fill();
    const body = () => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 80; x += 2) g.lineTo(x, hy - prof(x) * ph); g.lineTo(W + 80, H); g.closePath(); };
    const gr = g.createLinearGradient(0, hy - ph, 0, hy); gr.addColorStop(0, '#2d2358'); gr.addColorStop(1, '#1c1742');
    g.fillStyle = gr; body(); g.fill();
    g.save(); body(); g.clip();
    const moon = g.createLinearGradient(mx0, 0, mx0 + mw, 0);                             // moonlight from the west: the left faces are lit
    moon.addColorStop(0, 'rgba(150,140,220,.10)'); moon.addColorStop(0.45, 'rgba(150,140,220,.05)'); moon.addColorStop(0.7, 'rgba(8,6,24,.08)'); moon.addColorStop(1, 'rgba(8,6,24,.16)');
    g.fillStyle = moon; g.fillRect(0, hy - ph, W + 80, ph + H);
    for (let i = 0; i < 2600 * K; i++) {                                                // forest texture: tiny tree crowns catching the moon
      const x = Math.random() * (W + 80), top = hy - prof(x) * ph, y = top + Math.random() * (hy - top + 10);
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
    g.fillStyle = hz; g.fillRect(0, hy - ph * 0.45, W + 80, H);
  });

  /* --- the sleeping town: roofs with curved eaves, trees, a little torii, Tanabata bamboo --- */
  windows = []; sasa = [];
  const gy = (x) => H * 0.968 - Math.sin(x * 0.004 + 1) * H * 0.012;
  L.town = layer(W + 80, H, g => {
    const gr = g.createLinearGradient(0, H * 0.7, 0, H); gr.addColorStop(0, '#15102e'); gr.addColorStop(0.75, '#110c26'); gr.addColorStop(1, '#09071a'); g.fillStyle = gr;
    let x = -20, toriiAt = W * 0.3 + 40, toriiDone = false, sasaAt = [W * 0.17 + 40, W * 0.74 + 40];
    while (x < W + 100) {
      if (!toriiDone && x > toriiAt) { torii(g, x + 14 * K, gy(x), K); x += 64 * K; toriiDone = true; continue; }
      if (sasaAt.length && x > sasaAt[0]) { sasa.push(makeSasa(x + 8 * K, gy(x) - 30 * K)); sasaAt.shift(); }
      const r = Math.random();
      if (r < 0.24) { tree(g, x, gy(x), K); x += rnd(22, 40) * K; continue; }
      if (r < 0.3) { x += rnd(6, 16) * K; continue; }
      const w = rnd(44, 92) * K, base = gy(x + w / 2), wall = rnd(17, 28) * K, two = Math.random() < 0.3;
      house(g, x, base, w, wall, rnd(11, 18) * K);
      if (two) house(g, x + w * 0.14, base - wall, w * 0.7, wall * 0.8, rnd(9, 14) * K);
      const nwin = 1 + ((Math.random() * 2.4) | 0);
      for (let k = 0; k < nwin; k++) {
        const ww = rnd(5, 8) * K, wh = rnd(4, 6) * K, wx = x + w * (0.2 + 0.6 * (k + 0.5) / Math.max(1, nwin)) - ww / 2;
        const wy = (two && Math.random() < 0.5 ? base - wall - wall * 0.45 : base - wall * 0.55) - wh / 2;
        windows.push({ x: wx, y: wy, w: ww, h: wh, on: Math.random() < 0.6 ? 1 : 0, lv: 0, t: rnd(8, 40) });
      }
      x += w + rnd(2, 10) * K;
    }
    g.fillRect(0, H * 0.955, W + 80, H);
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
  for (const g of groups) {                                                              // the paper thread between joined lanterns
    const m = g.m.slice().sort((p, q) => p.x - q.x);
    for (let i = 0; i < m.length - 1; i++) {
      const a = m[i], b = m[i + 1], ax = a.x + a.w * 0.42, bx = b.x - b.w * 0.42, ay = a.y - a.h * 0.05, by = b.y - b.h * 0.05, sag = 7 * K + Math.sin(T * 2 + i) * 1.5 * K;
      X.globalAlpha = Math.min(a.alpha, b.alpha); X.strokeStyle = 'rgba(236,190,110,.9)'; X.lineWidth = 1.3 * K;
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
let soundMode = OPT.phonics !== false;                                    // phonics: /h/ … /æ/ … /t/ … hat!   (off: just "hat!")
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
const DECODE = new Set('abcdefghikmnopstux');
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
  for (const ph of 'aeioubdfghkmnpstx') fetch(`${OPT.base}voice/phonics/${ph}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { PH[ph] = buf; }).catch(() => {});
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
  px += (pxTarget - px) * Math.min(1, dt * 1.5);
  const drift = RM ? 0 : Math.sin(T * 0.05) * 0.25, ox = (px + drift);
  wash *= Math.exp(-dt * 0.55);

  X.drawImage(L.sky, 0, 0, W, H);
  X.globalAlpha = 0.95; X.drawImage(L.milky, -40 + ox * -6 + (RM ? 0 : Math.sin(T * 0.017) * 10), -40 + (RM ? 0 : Math.cos(T * 0.013) * 6), W + 80, H + 80); X.globalAlpha = 1;

  for (const r of ripples) r.age = T - r.t0;
  ripples = ripples.filter(r => r.age < 1.5);
  X.globalCompositeOperation = 'lighter';
  for (const s of stars) {
    for (const r of ripples) { const d = Math.hypot(s.x - r.x, s.y - r.y), rad = r.age * 430 * K; if (Math.abs(d - rad) < 26 * K) s.b = Math.max(s.b, 0.9 * (1 - r.age / 1.5)); }
    s.b *= Math.exp(-dt * 2.2);
    const tw = RM ? 1 : 0.68 + 0.32 * Math.sin(T * s.f + s.p);
    const a = clamp(s.a * tw + s.b, 0, 1), z = s.r * 4 * (1 + s.b * 0.8);
    X.globalAlpha = a; X.drawImage(s.c, s.x - z / 2 - ox * 2 * s.d, s.y - z / 2, z, z);
  }
  X.globalAlpha = 1;
  for (const r of ripples) { X.strokeStyle = `rgba(255,226,170,${(0.07 * (1 - r.age / 1.5)).toFixed(3)})`; X.lineWidth = 1.4; X.beginPath(); X.arc(r.x, r.y, r.age * 430 * K, 0, 6.29); X.stroke(); }

  if (!RM && T > nextMeteor) { const dir = Math.random() < 0.5 ? 1 : -1; meteors.push({ x: rnd(W * 0.15, W * 0.85), y: rnd(H * 0.04, H * 0.3), vx: dir * rnd(520, 760) * K, vy: rnd(190, 300) * K, life: 0 }); nextMeteor = T + rnd(14, 32); }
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
    const cx = c.x - ox * 8 * c.d;
    X.globalAlpha = 0.75 + 0.25 * c.d; X.drawImage(c.img, cx, c.y, c.w, c.h);
    if (wash > 0.01) { X.globalAlpha = wash * 0.55 * c.d; X.drawImage(c.warm, cx, c.y, c.w, c.h); }  // the clouds catch the lantern light
  }
  X.globalAlpha = 1;

  drawMoon();
  X.drawImage(L.far, -40 - ox * 7, 0, W + 80, H);
  for (const b of beacons) { const a = 0.25 + 0.55 * Math.max(0, Math.sin(T * 1.1)); X.globalCompositeOperation = 'lighter'; X.globalAlpha = a; X.drawImage(S.spark, b.x - 40 - ox * 7 - 4, b.y - 4, 8, 8); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; }

  const tx = -40 - ox * 15;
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
  X.drawImage(L.town, tx, 0, W + 80, H);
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
let blooms = [], petals = [], fw = null, fwP = [], visitor = null, moon = null, nextMoon = 24, completed = 0, nextGolden = false, lastBless = -99, press = null, MTN = { x: 0, y: 0, hy: 0 };
const GOLD = ['#fffbe2', '#ffd65c', '#b98315'];
const ART = {}; const loadImg = (k, src) => { const i = new Image(); i.onload = () => { ART[k] = i; }; i.src = src; };
loadImg('tsu', OPT.tsunagi || `${OPT.base}tsunagi/poses/001-wave.webp`); loadImg('badge', OPT.badge || `${OPT.base}tsunagi/badge.png`);
/* the twin telescope moons, exactly as drawn for Planet Kizuna's telescope: Big Mochi and little winking Pico */
loadImg('mochi', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="22 24 112 112"><circle cx="78" cy="80" r="52" fill="#FFE89A"/><circle cx="78" cy="80" r="52" fill="none" stroke="#F6C84C" stroke-width="4"/><circle cx="58" cy="58" r="9" fill="#F6D774"/><circle cx="102" cy="104" r="7" fill="#F6D774"/><circle cx="96" cy="52" r="5" fill="#F6D774"/><path d="M54 80 q8 -10 16 0" stroke="#5B3A1A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M86 80 q8 -10 16 0" stroke="#5B3A1A" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="94" rx="8" ry="5" fill="#FFB3B3" opacity="0.8"/><ellipse cx="106" cy="94" rx="8" ry="5" fill="#FFB3B3" opacity="0.8"/><path d="M66 96 q12 14 24 0 z" fill="#7A2E2E"/><path d="M71 101 q7 6 14 0" fill="#FF8FA3"/></svg>'));
loadImg('pico', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="130 20 82 82"><path d="M176 30 a34 34 0 1 0 22 60 a28 28 0 1 1 -22 -60 z" fill="#FFC1DC" stroke="#F072A8" stroke-width="3.5" stroke-linejoin="round"/><circle cx="166" cy="58" r="4.5" fill="#5B1A3A"/><path d="M158 72 q6 3 12 -1" stroke="#5B1A3A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M160 49 l8 4" stroke="#5B1A3A" stroke-width="3" stroke-linecap="round"/><path d="M164 74 q3 8 7 1" fill="#FF5C8A"/><circle cx="155" cy="66" r="4" fill="#FF8FB8" opacity="0.8"/><path d="M196 26 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#FFF7D6"/></svg>'));

/* ---- the bloom: lanterns open, their sparks fly together into a picture, which comes alive ---- */
function startBloom(g) {
  if (g.bloomed) return; g.bloomed = true;
  const word = g.fam.word, pic = PICS[word] || starWord(word); completed++;
  const cx0 = g.m.reduce((s, l) => s + l.x, 0) / g.m.length, cy0 = g.m.reduce((s, l) => s + l.y, 0) / g.m.length;
  const SZ = clamp(Math.min(W, H) * 0.36, 150, 380);
  let cx = clamp(cx0, SZ * 0.6, W - SZ * 0.6), cy = clamp(cy0 - SZ * 0.15, SZ * 0.55, H * 0.6);
  if (pic && pic.a === 'rise') { cx = clamp(MTN.x, SZ * 0.6, W - SZ * 0.6); cy = MTN.y - SZ * 0.42; }
  if (pic && ['walk', 'run', 'drive', 'leap', 'trot', 'write'].includes(pic.a)) cx = clamp(cx, SZ * 0.6, W - SZ * 1.5);   // room to travel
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
  blooms.push(b); g.bloom = b;
  const root = Math.min(...g.m.map(l => l.note));
  [1, 1.5, 2, 2.25, 3].forEach((r, i) => bell(cx, cy, 0.1, clamp(cx / W * 1.6 - 0.8, -0.7, 0.7), Math.min(2300, root * r), 0.25 + i * 0.16));   // a shimmer as the stars gather
  const sur = SUR(); OPT.onWord && OPT.onWord(word, completed);
  if (sur && completed % (sur === 2 ? 4 : 5) === 0) fw = { t0: T + 7.4, word, done: false, fired: [] };          // the five-word fireworks
  else if (sur && completed % (sur === 2 ? 2 : 3) === 0 && !visitor) visitor = { t0: T + 7.6, said: false };       // Tsunagi comes to say well done
}
const legSwing = (t, sp, off) => 0.38 * Math.sin(t * sp + off);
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
  const g = pose.g, oy = b.pivotY != null ? b.pivotY : 50;
  const lx = (x - 50) * g.sx, ly = (y - oy) * g.sy, c = Math.cos(g.r), s = Math.sin(g.r);
  return [b.cx + g.dx + (lx * c - ly * s) * b.S / 100, b.cy + g.dy + ((oy - 50) + lx * s + ly * c) * b.S / 100];
}
function drawBlooms(dt) {
  blooms = blooms.filter(b => T - b.t0 < 8.2);
  X.globalCompositeOperation = 'lighter';
  for (const b of blooms) {
    const t = T - b.t0, u = Math.max(0, t - 1.9), pose = bloomPose(b, u), SZ = b.S;
    const fade = t < 6.6 ? 1 : clamp(1 - (t - 6.6) / 1.2, 0, 1);
    if (!b.pic) continue;
    const centre = picPoint(b, { p: [[50, 50]] }, [50, 50], pose);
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
    if (t > 7.6 && !b.left) {                                                             // it settles into a few new stars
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

/* ---- Tsunagi visits as a constellation: stars traced from her own picture (outline, eyes, L nose, badge), so her design stays hers ---- */
let tsuStars = null;
function traceTsunagi(img) {
  const w = 150, h = Math.round(w * img.height / img.width), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
  let d; try { d = g.getImageData(0, 0, w, h).data; } catch (e) { return null; }
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  const Lm = (x, y) => { const k = (y * w + x) * 4; return 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2]; };
  const edge = [], feat = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (A(x, y) < 128) continue;
    if (A(x - 1, y) < 128 || A(x + 1, y) < 128 || A(x, y - 1) < 128 || A(x, y + 1) < 128) { edge.push([x, y]); continue; }
    if (A(x - 2, y) < 128 || A(x + 2, y) < 128 || A(x, y - 2) < 128 || A(x, y + 2) < 128) continue;   // inside only: eyes, nose, badge, arm lines
    const gx = Lm(x + 1, y) - Lm(x - 1, y), gy = Lm(x, y + 1) - Lm(x, y - 1);
    if (Lm(x, y) < 60 || Math.hypot(gx, gy) > 150) feat.push([x, y]);
  }
  const pick = (pts, gap) => { const out = []; for (const p of shuffle(pts.slice())) if (out.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= gap)) out.push(p); return out; };
  const ring = pick(edge, 8.5), inner = pick(feat, 5.5).filter(p => ring.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 5));
  // order the outline into a chain (nearest neighbour), so the lines follow her silhouette
  const chain = []; const left = ring.slice(); let cur = left.sort((a, b) => a[1] - b[1])[0]; left.splice(left.indexOf(cur), 1); chain.push(cur);
  while (left.length) { let bi = 0, bd = 1e9; for (let k = 0; k < left.length; k++) { const dd = Math.hypot(left[k][0] - cur[0], left[k][1] - cur[1]); if (dd < bd) { bd = dd; bi = k; } } cur = left.splice(bi, 1)[0]; chain.push(cur); }
  const lines = [];
  for (let k = 0; k < chain.length; k++) { const a = chain[k], b = chain[(k + 1) % chain.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 19) lines.push([a, b]); }
  for (const a of inner) { let b = null, bd = 9; for (const q of inner) { const dd = Math.hypot(q[0] - a[0], q[1] - a[1]); if (q !== a && dd < bd) { bd = dd; b = q; } } if (b && a[0] < b[0]) lines.push([a, b]); }
  const n = (p) => [p[0] / w - 0.5, p[1] / w - 0.5 * h / w];
  return { ring: chain.map(n), inner: inner.map(n), lines: lines.map(([a, b]) => [n(a), n(b)]), aspect: h / w, tw: [...chain, ...inner].map(() => rnd(0, 6.28)) };
}
function drawVisitor() {
  if (!visitor || T < visitor.t0 || !ART.tsu) return;
  if (tsuStars === null) tsuStars = traceTsunagi(ART.tsu) || false;
  if (!tsuStars) { visitor = null; return; }
  const t = T - visitor.t0, D = visitor.lineAt ? Math.max(11, visitor.lineAt - visitor.t0 + 4.5) : 11; if (t > D) { visitor = null; return; }   // she stays until her words are said
  const size = clamp(Math.min(W, H) * 0.3, 140, 320);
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
    const inner = k >= nR, tw = RM ? 1 : 0.75 + 0.25 * Math.sin(T * 2.2 + tsuStars.tw[k]);
    const wave = t > 3 && t < 6 ? Math.max(0, Math.sin((t - 3) * 3 - (all[k][0] + 0.5) * 6)) * 0.6 : 0;   // a shimmer sweeps across as she says well done
    const [x, y] = P(all[k]), r = (inner ? 1.7 : 1.35) * K * (1 + wave * 0.6) * (on < 1 ? 1 + (1 - on) * 1.5 : 1);
    X.globalAlpha = fade * on * tw; const g2 = r * 7; X.drawImage(S.glow, x - g2 / 2, y - g2 / 2, g2, g2);
    X.fillStyle = inner ? '#fff4d6' : '#eef3ff'; X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fill();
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
function drawMoon() {
  if (!moon && T > nextMoon && ART.mochi && ART.pico && !RM && SUR()) {
    const left = Math.random() < 0.5, img = Math.random() < 0.55 ? 'mochi' : 'pico';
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

/* ================= input ================= */
const presses = new Map();
const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const onDown = (e) => {
  e.preventDefault(); audio(); const [x, y] = pos(e);
  const l = spawn(x, y);
  presses.set(e.pointerId, { x, y, t: T, l, done: false });
  if (!tapped) { tapped = true; OPT.onFirstTap && OPT.onFirstTap(); }
};
const onMove = (e) => { const [x, y] = pos(e); pxTarget = (x / W - 0.5); const p = presses.get(e.pointerId); if (p && Math.hypot(x - p.x, y - p.y) > 18) presses.delete(e.pointerId); };
const onUp = (e) => { presses.delete(e.pointerId); };
cv.addEventListener('pointerdown', onDown, { passive: false });
cv.addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
let rt = 0; const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => { if (!alive) return; build(); lanterns.forEach(sprite); }, 150); }) : null;
ro && ro.observe(cv);
const debugState = () => ({ B: blooms.map(b => b.word), done: completed, fw: !!fw, vis: !!visitor, moon: moon && moon.img, L: lanterns.map(l => ({ ch: l.letter, w: l.fam ? l.fam.word : (l.wish ? 'wish:' + l.wish.word : ''), x: Math.round(l.x), y: Math.round(l.y), g: l.grp ? l.grp.m.length : 0, age: +l.age.toFixed(1), leave: l.leave })), G: groups.length });  // for automated checks only
const debugTest = { bloom: (w) => { blooms = []; completed = 0; fw = null; visitor = null; const fam = { word: w, ja: '' }; startBloom({ fam, m: [{ x: W / 2, y: H * 0.5, note: 440, paper: PAPER[0], w: 50, h: 60 }] }); }, visit: () => { visitor = { t0: T, said: false }; }, fireworks: (w) => { fw = { t0: T, word: w || 'cat', done: false, fired: [] }; }, moon: () => { nextMoon = T; }, wish: (x, y) => wishLantern(x, y), gold: () => { nextGolden = true; } };   // for automated checks only
build(); rafId = requestAnimationFrame(t => { last = t; rafId = requestAnimationFrame(frame); });
return {
  /** change settings while it runs (teacher panel) */
  set(o) {
    Object.assign(OPT, o);
    if ('sound' in o) sndOn = o.sound !== false;
    if ('ambient' in o) ambOn = o.ambient !== false;
    if ('phonics' in o) soundMode = o.phonics !== false;
    if ('reducedMotion' in o) RM = !!o.reducedMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if ('words' in o) { WORDS = o.words && o.words.length >= 3 ? o.words : STARTER; deck = []; if (ac) for (const [w] of WORDS) loadWord(w); }
    if (ac && ambBus) ambBus.gain.setTargetAtTime(sndOn && ambOn ? 1 : 0, ac.currentTime, 0.4);
    if (master && 'volume' in o) master.gain.setTargetAtTime(o.volume, ac.currentTime, 0.1);
    if ('tv' in o) { build(); lanterns.forEach(sprite); }
  },
  wordsMade: () => completed,
  state: debugState, test: debugTest,
  destroy() {
    alive = false; cancelAnimationFrame(rafId); timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers.clear(); clearTimeout(rt);
    cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
    ro && ro.disconnect();
    for (const g of groups) stopHum(g);
    ambNodes.forEach(n => { try { n.stop(); } catch (e) { /* already stopped */ } });
    try { master && master.disconnect(); } catch (e) { /* ignore */ }
    if (ownAC && ac) ac.close().catch(() => {});
  },
};
}
