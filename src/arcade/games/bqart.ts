// @ts-nocheck -- canvas drawing helpers; checked by Learning Hub tests (build + Chromium screenshots)
/* 🎨 Block Quest art, v3 (2026-11): our own drawings, plain Canvas 2D, no library.
   Direction (from the UI UX Pro Max "casual puzzle game" row + frontend-design + transitions.dev motion tokens):
   soft clay blocks with bevels and carved outlines only where a block meets the air, cheerful pastel sky with
   layered hills, reward gold, springy motion. Three layers: sky (cached) → clouds/stars (live) → terrain (cached)
   → water, lava, sparkles, things, hero, particles, night lighting (live). The terrain is redrawn only when the
   world changes, so old tablets stay smooth. */
import { BW, BH, AIR, GRASS, DIRT, STONE, WOOD, LEAF, GEM, BLOCK, ROCK, SAND, GOLD, WATER, LAVA } from './bqengine';

const hash = (x: number, y: number, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const INK = '#1F2547';
const PAL: Record<number, { top: string; bot: string; dot: string; dot2: string }> = {
  [GRASS]: { top: '#B98552', bot: '#93613A', dot: '#7A4E2C', dot2: '#CF9C68' },
  [DIRT]: { top: '#B98552', bot: '#93613A', dot: '#7A4E2C', dot2: '#CF9C68' },
  [STONE]: { top: '#B4BBCA', bot: '#949CAF', dot: '#7A8297', dot2: '#CDD3DE' },
  [GEM]: { top: '#B4BBCA', bot: '#949CAF', dot: '#7A8297', dot2: '#CDD3DE' },
  [GOLD]: { top: '#B4BBCA', bot: '#949CAF', dot: '#7A8297', dot2: '#CDD3DE' },
  [WOOD]: { top: '#B98048', bot: '#946233', dot: '#74482A', dot2: '#D19A5E' },
  [LEAF]: { top: '#6BD266', bot: '#43A84D', dot: '#2F8A3C', dot2: '#9BEA86' },
  [BLOCK]: { top: '#F6C985', bot: '#DFA45E', dot: '#B9803F', dot2: '#FFE2B0' },
  [ROCK]: { top: '#626879', bot: '#454A59', dot: '#363A47', dot2: '#7D8496' },
  [SAND]: { top: '#F8E7AE', bot: '#EBCF86', dot: '#D2B062', dot2: '#FFF6D4' },
};
const solidAt = (s, x, y) => x >= 0 && x < BW && y >= 0 && y < BH && s.t[y][x] !== AIR && s.t[y][x] !== WATER && s.t[y][x] !== LAVA;
const isLeaf = (s, x, y) => x >= 0 && x < BW && y >= 0 && y < BH && s.t[y][x] === LEAF;

/* a rounded rect with its own radius per corner [tl, tr, br, bl] */
function rr(b: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number[]) {
  const [a, c, d, e] = r; b.beginPath(); b.moveTo(x + a, y); b.lineTo(x + w - c, y); c ? b.arcTo(x + w, y, x + w, y + c, c) : b.lineTo(x + w, y);
  b.lineTo(x + w, y + h - d); d ? b.arcTo(x + w, y + h, x + w - d, y + h, d) : b.lineTo(x + w, y + h); b.lineTo(x + e, y + h); e ? b.arcTo(x, y + h, x, y + h - e, e) : b.lineTo(x, y + h);
  b.lineTo(x, y + a); a ? b.arcTo(x, y, x + a, y, a) : b.lineTo(x, y); b.closePath();
}

/* ---------- sky (cached) ---------- */
export function drawSky(b: CanvasRenderingContext2D, s: any, t: number, cw: number, ch: number) {
  const n = !!s.night; const g = b.createLinearGradient(0, 0, 0, ch);
  if (n) { g.addColorStop(0, '#070D2E'); g.addColorStop(0.55, '#1B2763'); g.addColorStop(1, '#3B3F86'); }
  else { g.addColorStop(0, '#6FC3FF'); g.addColorStop(0.5, '#BDE6FF'); g.addColorStop(1, '#FFF1D2'); }
  b.fillStyle = g; b.fillRect(0, 0, cw, ch);
  // sun or moon with a soft halo
  const sx = cw * 0.84, sy = t * 1.3; const halo = b.createRadialGradient(sx, sy, t * 0.2, sx, sy, t * 2.6);
  halo.addColorStop(0, n ? 'rgba(255,244,200,.55)' : 'rgba(255,240,170,.9)'); halo.addColorStop(1, 'rgba(255,240,170,0)'); b.fillStyle = halo; b.fillRect(sx - t * 3, sy - t * 3, t * 6, t * 6);
  b.fillStyle = n ? '#FFF4CC' : '#FFE27A'; b.beginPath(); b.arc(sx, sy, t * 0.62, 0, 7); b.fill();
  if (n) { b.fillStyle = '#1A2560'; b.beginPath(); b.arc(sx + t * 0.28, sy - t * 0.16, t * 0.52, 0, 7); b.fill(); }
  // three hill layers, far → near, made from smooth noise
  const layers = n ? [['#27357A', 3.2, 0.9], ['#22306B', 4.3, 0.7], ['#1E2B5C', 5.2, 0.55]] : [['#B7DDF7', 3.0, 0.9], ['#9FD3EC', 4.1, 0.75], ['#9ED9A4', 5.0, 0.6]];
  layers.forEach(([c, base, amp]: any, li) => {
    b.fillStyle = c; b.beginPath(); b.moveTo(0, ch);
    for (let i = 0; i <= 64; i++) { const x = (i / 64) * cw; const k = i / 64 * Math.PI * 2; const y = (base - amp * (Math.sin(k * (1.3 + li * 0.4) + li * 2) * 0.6 + Math.sin(k * (3.1 + li) + 1) * 0.4)) * t; b.lineTo(x, y); }
    b.lineTo(cw, ch); b.closePath(); b.fill();
    if (!n && li === 1) { b.fillStyle = 'rgba(255,255,255,.55)'; [[0.18, 0.12], [0.62, 0.1]].forEach(([fx]) => { const px = fx * cw; const k = fx * Math.PI * 2; const py = (base - amp * (Math.sin(k * (1.3 + li * 0.4) + li * 2) * 0.6 + Math.sin(k * (3.1 + li) + 1) * 0.4)) * t; b.beginPath(); b.moveTo(px - t * 0.5, py + t * 0.35); b.lineTo(px, py - 1); b.lineTo(px + t * 0.5, py + t * 0.35); b.closePath(); b.fill(); }); }
  });
  // a gentle haze where the hills meet the sky
  const hz = b.createLinearGradient(0, t * 3, 0, t * 6); hz.addColorStop(0, n ? 'rgba(60,70,140,0)' : 'rgba(255,255,255,0)'); hz.addColorStop(1, n ? 'rgba(60,70,140,.25)' : 'rgba(255,255,255,.35)'); b.fillStyle = hz; b.fillRect(0, t * 3, cw, t * 3);
}

/* ---------- terrain (cached) ---------- */
export function drawTerrain(b: CanvasRenderingContext2D, s: any, t: number) {
  const surf: number[] = []; for (let x = 0; x < BW; x++) { let y = 0; while (y < BH && !solidAt(s, x, y)) y++; surf[x] = y; }
  const R = Math.max(3, t * 0.2), lw = Math.max(1.6, t / 15);
  if (spriteT !== t) { SPR.clear(); spriteT = t; }
  for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) {
    const v = s.t[yy][xx]; if (!v || v === WATER || v === LAVA) continue;
    const variant = Math.floor(hash(xx, yy, 5) * 4);
    if (v === LEAF) { const f = (isLeaf(s, xx + 1, yy) ? 1 : 0) | (isLeaf(s, xx - 1, yy) ? 2 : 0) | (isLeaf(s, xx, yy + 1) ? 4 : 0) | (isLeaf(s, xx, yy - 1) ? 8 : 0);
      blit(b, 'L' + f + ':' + variant, xx, yy, t, (c, px, py) => drawLeaf(c, f, px, py, t, variant)); continue; }
    const oT = !solidAt(s, xx, yy - 1), oB = !solidAt(s, xx, yy + 1), oL = !solidAt(s, xx - 1, yy), oR = !solidAt(s, xx + 1, yy);
    const depth = v === BLOCK ? 0 : Math.max(0, Math.min(5, yy - surf[xx] - 1));
    blit(b, v + ':' + (+oT) + (+oB) + (+oL) + (+oR) + ':' + variant + ':' + depth, xx, yy, t, (c, px, py) => drawTile(c, v, px, py, t, oT, oB, oL, oR, variant, depth));
  }
  /* soft shadows under overhangs */
  for (let yy = 1; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) if (!solidAt(s, xx, yy) && solidAt(s, xx, yy - 1) && s.t[yy - 1][xx] !== LEAF) { b.fillStyle = shadowGrad(b, t); b.save(); b.translate(xx * t, yy * t); b.fillRect(0, 0, t, t * 0.45); b.restore(); }
}
let SPR = new Map<string, HTMLCanvasElement>(); let spriteT = 0; let SG: any = null; let SGt = 0;
function shadowGrad(b, t) { if (!SG || SGt !== t) { SG = b.createLinearGradient(0, 0, 0, t * 0.45); SG.addColorStop(0, 'rgba(20,24,60,.28)'); SG.addColorStop(1, 'rgba(20,24,60,0)'); SGt = t; } return SG; }
/** each kind of tile is drawn once into a small sprite, then copied: fast enough to redraw the world on every dig */
function blit(b, key, xx, yy, t, draw) {
  const pad = Math.ceil(t * 0.3); let c = SPR.get(key);
  if (!c) { const dpr = Math.min(window.devicePixelRatio || 1, 2); c = document.createElement('canvas'); c.width = Math.ceil((t + pad * 2) * dpr); c.height = c.width; const k = c.getContext('2d')!; k.setTransform(dpr, 0, 0, dpr, 0, 0); draw(k, pad, pad); SPR.set(key, c); if (SPR.size > 600) SPR.clear(); }
  b.drawImage(c, xx * t - pad, yy * t - pad, t + pad * 2, t + pad * 2);
}
function drawTile(b, v, px, py, t, oT, oB, oL, oR, xx, depth) {
    const yy = v * 7; const R = Math.max(3, t * 0.2), lw = Math.max(1.6, t / 15);
    const P = PAL[v] || PAL[DIRT];
    const r = [oT && oL ? R : 0, oT && oR ? R : 0, oB && oR ? R : 0, oB && oL ? R : 0];
    b.save(); rr(b, px, py, t, t, r);
    const g = b.createLinearGradient(0, py, 0, py + t); g.addColorStop(0, P.top); g.addColorStop(1, P.bot); b.fillStyle = g; b.fill(); b.clip();
    /* texture */
    if (v === DIRT || v === GRASS) { for (let k = 0; k < 4; k++) { b.fillStyle = k % 2 ? P.dot : P.dot2; const rx = hash(xx, yy, k) * 0.75 + 0.1, ry = hash(yy, xx, k + 7) * 0.7 + 0.18; b.beginPath(); b.ellipse(px + rx * t, py + ry * t, t * 0.07, t * 0.05, 0, 0, 7); b.fill(); } }
    else if (v === STONE || v === GEM || v === GOLD) {
      b.strokeStyle = P.dot; b.lineWidth = Math.max(1, t / 22); b.lineCap = 'round';
      const a = hash(xx, yy, 3); b.beginPath(); b.moveTo(px + t * (0.15 + a * 0.2), py + t * 0.3); b.lineTo(px + t * 0.45, py + t * (0.42 + a * 0.1)); b.lineTo(px + t * 0.6, py + t * 0.34); b.moveTo(px + t * 0.45, py + t * (0.42 + a * 0.1)); b.lineTo(px + t * (0.4 + a * 0.2), py + t * 0.75); b.stroke();
      b.fillStyle = P.dot2; b.beginPath(); b.ellipse(px + t * 0.74, py + t * 0.72, t * 0.08, t * 0.06, 0, 0, 7); b.fill();
      if (v === GEM) gems(b, px, py, t, xx, yy);
      if (v === GOLD) nuggets(b, px, py, t, xx, yy);
    }
    else if (v === WOOD) { b.strokeStyle = P.dot; b.lineWidth = Math.max(1, t / 20); for (const fx of [0.3, 0.55, 0.78]) { b.beginPath(); b.moveTo(px + t * fx, py); b.bezierCurveTo(px + t * (fx - 0.06), py + t * 0.35, px + t * (fx + 0.06), py + t * 0.65, px + t * fx, py + t); b.stroke(); }
      if (hash(xx, yy) > 0.6) { b.fillStyle = P.dot; b.beginPath(); b.ellipse(px + t * 0.45, py + t * 0.5, t * 0.08, t * 0.12, 0, 0, 7); b.fill(); } }
    else if (v === BLOCK) { b.fillStyle = P.dot; const m = Math.max(1, t / 18); b.fillRect(px, py + t * 0.48, t, m); b.fillRect(px + t * 0.5, py, m, t * 0.48); b.fillRect(px + t * 0.22, py + t * 0.5, m, t * 0.5); b.fillRect(px + t * 0.74, py + t * 0.5, m, t * 0.5);
      b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(px + t * 0.06, py + t * 0.06, t * 0.36, Math.max(1, t / 16)); }
    else if (v === ROCK) { b.fillStyle = P.dot2; b.beginPath(); b.moveTo(px + t * 0.1, py + t * 0.45); b.lineTo(px + t * 0.35, py + t * 0.15); b.lineTo(px + t * 0.6, py + t * 0.38); b.lineTo(px + t * 0.35, py + t * 0.55); b.closePath(); b.fill(); b.fillStyle = P.dot; b.beginPath(); b.moveTo(px + t * 0.5, py + t * 0.9); b.lineTo(px + t * 0.72, py + t * 0.55); b.lineTo(px + t * 0.95, py + t * 0.8); b.closePath(); b.fill(); }
    else if (v === SAND) { b.strokeStyle = P.dot; b.lineWidth = Math.max(1, t / 22); for (const fy of [0.35, 0.7]) { b.beginPath(); b.moveTo(px + t * 0.1, py + t * fy); b.quadraticCurveTo(px + t * 0.3, py + t * (fy - 0.08), px + t * 0.5, py + t * fy); b.quadraticCurveTo(px + t * 0.7, py + t * (fy + 0.08), px + t * 0.9, py + t * fy); b.stroke(); } }
    /* grass cap with soft drips */
    if (v === GRASS) { const gg = b.createLinearGradient(0, py, 0, py + t * 0.42); gg.addColorStop(0, '#8EE36B'); gg.addColorStop(1, '#4DB848'); b.fillStyle = gg; b.beginPath(); b.moveTo(px, py);
      b.lineTo(px + t, py); b.lineTo(px + t, py + t * 0.3); const n = 4; for (let k = n; k >= 0; k--) { const x0 = px + (k / n) * t; b.quadraticCurveTo(x0 + t / n / 2, py + t * (0.3 + (k % 2 ? 0.16 : 0.08)), x0, py + t * 0.3); } b.closePath(); b.fill();
      b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(px, py + Math.max(1, t / 20), t, Math.max(1, t / 18)); }
    /* depth: deeper blocks get darker, like a cave */
    if (depth > 0) { b.fillStyle = `rgba(20,24,60,${Math.min(0.32, depth * 0.07)})`; b.fillRect(px, py, t, t); }
    /* bevel light / shade on the open sides */
    if (oT && v !== GRASS) { b.fillStyle = 'rgba(255,255,255,.32)'; b.fillRect(px, py, t, Math.max(2, t / 10)); }
    if (oL) { b.fillStyle = 'rgba(255,255,255,.14)'; b.fillRect(px, py, Math.max(2, t / 12), t); }
    if (oB) { b.fillStyle = 'rgba(0,0,0,.18)'; b.fillRect(px, py + t - Math.max(2, t / 9), t, Math.max(2, t / 9)); }
    if (oR) { b.fillStyle = 'rgba(0,0,0,.12)'; b.fillRect(px + t - Math.max(2, t / 10), py, Math.max(2, t / 10), t); }
    b.restore();
    /* faint seams inside the ground, a carved ink line where the block meets the air */
    b.strokeStyle = 'rgba(31,37,71,.10)'; b.lineWidth = 1; rr(b, px + 0.5, py + 0.5, t - 1, t - 1, r); b.stroke();
    b.strokeStyle = INK; b.lineWidth = lw; b.lineCap = 'round'; b.beginPath();
    if (oT) { b.moveTo(px + r[0], py); b.lineTo(px + t - r[1], py); } if (oR) { b.moveTo(px + t, py + r[1]); b.lineTo(px + t, py + t - r[2]); }
    if (oB) { b.moveTo(px + t - r[2], py + t); b.lineTo(px + r[3], py + t); } if (oL) { b.moveTo(px, py + t - r[3]); b.lineTo(px, py + r[0]); } b.stroke();
    const arc = (cx, cy, a0) => { b.beginPath(); b.arc(cx, cy, R, a0, a0 + Math.PI / 2); b.stroke(); };
    if (r[0]) arc(px + R, py + R, Math.PI); if (r[1]) arc(px + t - R, py + R, -Math.PI / 2); if (r[2]) arc(px + t - R, py + t - R, 0); if (r[3]) arc(px + R, py + t - R, Math.PI / 2);
}
function gems(b, px, py, t, xx, yy) {
  const spots = [[0.32, 0.36, 0.17], [0.66, 0.62, 0.14], [0.3, 0.72, 0.1]];
  spots.forEach(([fx, fy, fr], k) => { const cx = px + t * fx, cy = py + t * fy, r = t * fr * (0.9 + hash(xx, yy, k) * 0.3);
    b.fillStyle = '#18A99A'; b.beginPath(); b.moveTo(cx, cy - r); b.lineTo(cx + r, cy); b.lineTo(cx, cy + r); b.lineTo(cx - r, cy); b.closePath(); b.fill();
    b.fillStyle = '#5CF2DF'; b.beginPath(); b.moveTo(cx, cy - r); b.lineTo(cx + r * 0.55, cy - r * 0.1); b.lineTo(cx, cy + r * 0.2); b.lineTo(cx - r * 0.55, cy - r * 0.1); b.closePath(); b.fill();
    b.fillStyle = 'rgba(255,255,255,.9)'; b.beginPath(); b.arc(cx - r * 0.2, cy - r * 0.35, r * 0.18, 0, 7); b.fill();
    b.strokeStyle = 'rgba(14,80,80,.55)'; b.lineWidth = Math.max(1, t / 28); b.beginPath(); b.moveTo(cx, cy - r); b.lineTo(cx + r, cy); b.lineTo(cx, cy + r); b.lineTo(cx - r, cy); b.closePath(); b.stroke(); });
}
function nuggets(b, px, py, t, xx, yy) {
  [[0.3, 0.35, 0.13], [0.65, 0.58, 0.15], [0.38, 0.74, 0.1]].forEach(([fx, fy, fr], k) => { const cx = px + t * fx, cy = py + t * fy, r = t * fr;
    const g = b.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); g.addColorStop(0, '#FFF3A6'); g.addColorStop(0.5, '#FFD034'); g.addColorStop(1, '#D99A12');
    b.fillStyle = g; b.beginPath(); b.ellipse(cx, cy, r, r * 0.8, hash(xx, yy, k) * 3, 0, 7); b.fill(); b.strokeStyle = 'rgba(120,80,0,.55)'; b.lineWidth = Math.max(1, t / 30); b.stroke(); });
}
function drawLeaf(b, f, px, py, t, variant) {
  const xx = variant, yy = 3; const cx = px + t / 2, cy = py + t / 2;
  const blobs = [[0, 0, 0.56], [-0.28, 0.12, 0.38], [0.28, 0.1, 0.38], [0, -0.22, 0.4]];
  const out = (dx, dy) => !(dx === 1 ? f & 1 : dx === -1 ? f & 2 : dy === 1 ? f & 4 : f & 8);
  b.fillStyle = INK; blobs.forEach(([dx, dy, r]) => { b.beginPath(); b.arc(cx + dx * t, cy + dy * t, r * t + Math.max(1.6, t / 15), 0, 7); b.fill(); });
  const g = b.createLinearGradient(0, py - t * 0.2, 0, py + t); g.addColorStop(0, '#8EE36B'); g.addColorStop(1, '#3F9F48'); b.fillStyle = g;
  blobs.forEach(([dx, dy, r]) => { b.beginPath(); b.arc(cx + dx * t, cy + dy * t, r * t, 0, 7); b.fill(); });
  if (!out(1, 0)) b.fillRect(cx, py + t * 0.08, t * 0.6, t * 0.84); if (!out(-1, 0)) b.fillRect(px - t * 0.1, py + t * 0.08, t * 0.6, t * 0.84);
  if (!out(0, 1)) b.fillRect(px + t * 0.08, cy, t * 0.84, t * 0.6); if (!out(0, -1)) b.fillRect(px + t * 0.08, py - t * 0.1, t * 0.84, t * 0.6);
  b.fillStyle = 'rgba(255,255,255,.35)'; b.beginPath(); b.arc(cx - t * 0.12, cy - t * 0.2, t * 0.12, 0, 7); b.fill();
  if (hash(xx, yy) > 0.7) { b.fillStyle = '#FF8FB1'; b.beginPath(); b.arc(cx + t * 0.18, cy + t * 0.12, t * 0.07, 0, 7); b.fill(); }
}

/* ---------- live layers ---------- */
export function drawAtmos(x: CanvasRenderingContext2D, s: any, t: number, cw: number, ch: number, now: number, low: boolean) {
  if (s.night) { for (let i = 0; i < (low ? 18 : 40); i++) { const sx = hash(i, 1) * cw, sy = hash(i, 2) * t * 4; const a = 0.35 + 0.65 * Math.abs(Math.sin(now / (700 + hash(i, 3) * 900) + i)); x.fillStyle = `rgba(255,248,214,${a})`; const r = Math.max(1, t * (0.03 + hash(i, 4) * 0.04)); x.fillRect(sx - r, sy - r, r * 2, r * 2); } return; }
  for (let i = 0; i < 3; i++) { const sp = 60000 + i * 25000; const cx = (((now / sp) + i * 0.37) % 1.3 - 0.15) * cw, cy = t * (0.7 + i * 0.6); cloud(x, cx, cy, t * (0.9 + (i % 2) * 0.35)); }
}
function cloud(x, cx, cy, r) {
  x.fillStyle = 'rgba(31,37,71,.08)'; puff(x, cx + r * 0.08, cy + r * 0.12, r);
  x.fillStyle = '#FFFFFF'; puff(x, cx, cy, r);
  x.fillStyle = 'rgba(210,230,250,.9)'; x.beginPath(); x.ellipse(cx, cy + r * 0.32, r * 1.2, r * 0.18, 0, 0, 7); x.fill();
}
function puff(x, cx, cy, r) { x.beginPath(); x.arc(cx - r * 0.7, cy + r * 0.1, r * 0.45, 0, 7); x.arc(cx - r * 0.15, cy - r * 0.2, r * 0.62, 0, 7); x.arc(cx + r * 0.55, cy, r * 0.5, 0, 7); x.arc(cx, cy + r * 0.2, r * 0.55, 0, 7); x.fill(); }

/** water and lava move: drawn every frame (there are only a few of them) */
export function drawFluids(x: CanvasRenderingContext2D, s: any, t: number, now: number) {
  for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) {
    const v = s.t[yy][xx]; if (v !== WATER && v !== LAVA) continue; const px = xx * t, py = yy * t; const top = yy === 0 || s.t[yy - 1][xx] !== v;
    if (v === WATER) {
      const g = x.createLinearGradient(0, py, 0, py + t); g.addColorStop(0, 'rgba(84,170,255,.62)'); g.addColorStop(1, 'rgba(40,110,220,.72)'); x.fillStyle = g;
      if (top) { x.beginPath(); x.moveTo(px, py + t); x.lineTo(px, py + t * 0.18); for (let k = 0; k <= 8; k++) { const fx = px + (k / 8) * t; x.lineTo(fx, py + t * 0.18 + Math.sin(now / 380 + (xx * 8 + k) * 0.8) * t * 0.05); } x.lineTo(px + t, py + t); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = Math.max(1.5, t / 16); x.beginPath(); for (let k = 0; k <= 8; k++) { const fx = px + (k / 8) * t; const fy = py + t * 0.18 + Math.sin(now / 380 + (xx * 8 + k) * 0.8) * t * 0.05; k ? x.lineTo(fx, fy) : x.moveTo(fx, fy); } x.stroke(); }
      else x.fillRect(px, py, t, t);
      x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = Math.max(1, t / 26); const o = (now / 1400 + hash(xx, yy)) % 1; x.beginPath(); x.moveTo(px + t * 0.15, py + t * (0.4 + o * 0.5)); x.quadraticCurveTo(px + t * 0.4, py + t * (0.32 + o * 0.5), px + t * 0.62, py + t * (0.42 + o * 0.5)); x.stroke();
    } else {
      const g = x.createLinearGradient(0, py, 0, py + t); g.addColorStop(0, '#FFB23D'); g.addColorStop(0.5, '#FF6A1A'); g.addColorStop(1, '#D9300F'); x.fillStyle = g;
      x.beginPath(); x.moveTo(px, py + t); x.lineTo(px, py + (top ? t * 0.14 : 0)); if (top) for (let k = 0; k <= 6; k++) x.lineTo(px + (k / 6) * t, py + t * 0.14 + Math.sin(now / 260 + (xx * 6 + k)) * t * 0.04); else x.lineTo(px + t, py); x.lineTo(px + t, py + t); x.closePath(); x.fill();
      for (let k = 0; k < 2; k++) { const ph = ((now / 1100) + hash(xx, yy, k)) % 1; x.fillStyle = `rgba(255,236,150,${1 - ph})`; x.beginPath(); x.arc(px + t * (0.25 + k * 0.45), py + t * (0.85 - ph * 0.6), t * (0.05 + ph * 0.06), 0, 7); x.fill(); }
    }
  }
}
/** gems and gold glint now and then */
export function drawGlints(x: CanvasRenderingContext2D, s: any, t: number, now: number) {
  for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) { const v = s.t[yy][xx]; if (v !== GEM && v !== GOLD) continue;
    const ph = ((now / 1600) + hash(xx, yy, 9)) % 1; if (ph > 0.35) continue; const a = Math.sin((ph / 0.35) * Math.PI); sparkle(x, xx * t + t * 0.32, yy * t + t * 0.3, t * 0.22 * a, `rgba(255,255,255,${a})`); }
}
export function sparkle(x, cx, cy, r, c) { if (r <= 0) return; x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); }

/* ---------- things ---------- */
export function drawChest(x, cx, cy, t, now) {
  const px = cx * t, py = cy * t + Math.sin(now / 260 + cx) * t * 0.05; const w = t * 0.78, h = t * 0.56, l = px + (t - w) / 2, top = py + t * 0.36;
  const glow = x.createRadialGradient(px + t / 2, top + h / 2, t * 0.1, px + t / 2, top + h / 2, t * 0.9); glow.addColorStop(0, `rgba(255,214,80,${0.35 + 0.2 * Math.sin(now / 300)})`); glow.addColorStop(1, 'rgba(255,214,80,0)'); x.fillStyle = glow; x.fillRect(px - t * 0.4, py - t * 0.2, t * 1.8, t * 1.6);
  x.fillStyle = 'rgba(31,37,71,.2)'; x.beginPath(); x.ellipse(px + t / 2, py + t * 0.95, w * 0.5, t * 0.07, 0, 0, 7); x.fill();
  x.fillStyle = '#C47F3A'; rr(x, l, top, w, h, [t * 0.12, t * 0.12, t * 0.08, t * 0.08]); x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(1.5, t / 16); x.stroke();
  x.fillStyle = '#A2652B'; x.fillRect(l, top + h * 0.38, w, h * 0.14);
  x.fillStyle = '#FFD34D'; x.fillRect(l + w * 0.12, top, w * 0.1, h); x.fillRect(l + w * 0.78, top, w * 0.1, h); rr(x, l + w * 0.4, top + h * 0.3, w * 0.2, h * 0.32, [3, 3, 3, 3]); x.fill();
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(l + w * 0.05, top + h * 0.08, w * 0.9, Math.max(1, t / 22));
  const by = py + t * 0.08 + Math.sin(now / 200 + cx) * t * 0.05; x.fillStyle = '#7C5CFF'; x.beginPath(); x.arc(px + t / 2, by, t * 0.22, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = Math.max(1.5, t / 18); x.stroke();
  x.fillStyle = '#fff'; x.font = `900 ${Math.floor(t * 0.3)}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', px + t / 2, by + 1);
}
export function drawStar(x, sx, sy, t, now) {
  const cx = (sx + 0.5) * t, cy = (sy + 0.5) * t + Math.sin(now / 300) * t * 0.08; const rot = now / 2400;
  x.save(); x.translate(cx, cy);
  const gl = x.createRadialGradient(0, 0, t * 0.1, 0, 0, t * 1.2); gl.addColorStop(0, 'rgba(255,224,90,.7)'); gl.addColorStop(1, 'rgba(255,224,90,0)'); x.fillStyle = gl; x.beginPath(); x.arc(0, 0, t * 1.2, 0, 7); x.fill();
  x.rotate(rot); x.fillStyle = 'rgba(255,236,150,.55)'; for (let k = 0; k < 8; k++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(-t * 0.05, 0); x.lineTo(0, -t * 0.95); x.lineTo(t * 0.05, 0); x.fill(); }
  x.rotate(-rot - Math.PI * 2) ; const sc = 1 + Math.sin(now / 180) * 0.05; x.scale(sc, sc);
  x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? t * 0.2 : t * 0.44; const a = -Math.PI / 2 + k * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath();
  const g = x.createLinearGradient(0, -t * 0.44, 0, t * 0.44); g.addColorStop(0, '#FFF27A'); g.addColorStop(1, '#FFB21A'); x.fillStyle = g; x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(1.6, t / 15); x.lineJoin = 'round'; x.stroke();
  x.fillStyle = INK; x.beginPath(); x.arc(-t * 0.08, -t * 0.02, t * 0.035, 0, 7); x.arc(t * 0.08, -t * 0.02, t * 0.035, 0, 7); x.fill();
  x.strokeStyle = INK; x.lineWidth = Math.max(1.2, t / 26); x.beginPath(); x.arc(0, t * 0.05, t * 0.07, 0.2, Math.PI - 0.2); x.stroke();
  x.restore();
}
export function drawApple(x, ax, ay, t, now) {
  const cx = (ax + 0.5) * t, cy = (ay + 0.6) * t + Math.sin(now / 280 + ax) * t * 0.04; const r = t * 0.26;
  x.fillStyle = '#E8414E'; x.beginPath(); x.arc(cx - r * 0.35, cy, r * 0.8, 0, 7); x.arc(cx + r * 0.35, cy, r * 0.8, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(1.4, t / 18); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(cx - r * 0.45, cy - r * 0.3, r * 0.18, r * 0.12, -0.5, 0, 7); x.fill();
  x.strokeStyle = '#6B4423'; x.lineWidth = Math.max(1.5, t / 20); x.beginPath(); x.moveTo(cx, cy - r * 0.6); x.lineTo(cx + r * 0.1, cy - r * 1.05); x.stroke();
  x.fillStyle = '#4DB848'; x.beginPath(); x.ellipse(cx + r * 0.42, cy - r * 0.95, r * 0.34, r * 0.16, -0.4, 0, 7); x.fill();
}
export function drawSlime(x, m, t, now) {
  const hop = Math.abs(Math.sin(now / 170 + m.x)); const sq = 1 - hop * 0.12; const px = (m.x + 0.5) * t, base = (m.y + 1) * t - t * 0.04;
  const w = t * 0.76 / sq, h = t * 0.6 * sq + hop * t * 0.08; const y = base - h - hop * t * 0.14;
  x.fillStyle = 'rgba(31,37,71,.22)'; x.beginPath(); x.ellipse(px, base, w * 0.45 * (1 - hop * 0.3), t * 0.06, 0, 0, 7); x.fill();
  const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7CF29B'); g.addColorStop(1, '#25B456'); x.fillStyle = g;
  x.beginPath(); x.moveTo(px - w / 2, y + h); x.bezierCurveTo(px - w / 2, y - h * 0.15, px + w / 2, y - h * 0.15, px + w / 2, y + h); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = Math.max(1.5, t / 16); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(px - w * 0.2, y + h * 0.3, w * 0.1, h * 0.12, -0.5, 0, 7); x.fill();
  const ey = y + h * 0.5; x.fillStyle = '#fff'; [-1, 1].forEach(k => { x.beginPath(); x.arc(px + k * w * 0.17, ey, t * 0.08, 0, 7); x.fill(); });
  x.fillStyle = INK; [-1, 1].forEach(k => { x.beginPath(); x.arc(px + k * w * 0.17 + m.d * t * 0.03, ey + t * 0.01, t * 0.04, 0, 7); x.fill(); });
}

/* ---------- the hero: a little miner with a hard hat, a lamp and a pickaxe ---------- */
export function drawMiner(x, cx, cy, t, o: { face: number; now: number; sup: boolean; walk: boolean; swing: number; squash: number; night: boolean; swim: boolean; grounded: boolean }) {
  const { face, now, sup, walk, swing, squash, night } = o; const u = t / 10;
  const bob = walk ? Math.abs(Math.sin(now / 75)) * u * 0.8 : Math.sin(now / 500) * u * 0.2; const feet = cy + t / 2;
  if (o.grounded) { x.fillStyle = 'rgba(31,37,71,.25)'; x.beginPath(); x.ellipse(cx, feet - u * 0.2, u * 3.2 * (1 + squash * 0.3), u * 0.7, 0, 0, 7); x.fill(); }
  x.save(); x.translate(cx, feet); x.scale(face * (1 + squash * 0.18), 1 - squash * 0.2); x.translate(0, -bob);
  if (sup) { const a = 0.35 + 0.25 * Math.sin(now / 120); const g = x.createRadialGradient(0, -u * 5, u, 0, -u * 5, u * 7); g.addColorStop(0, `rgba(92,242,223,${a})`); g.addColorStop(1, 'rgba(92,242,223,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -u * 5, u * 7, 0, 7); x.fill(); }
  x.lineJoin = 'round'; x.lineCap = 'round'; const lw = Math.max(1.4, t / 17); x.strokeStyle = INK; x.lineWidth = lw;
  const leg = walk ? Math.sin(now / 75) * u * 1.1 : 0;
  // legs
  x.fillStyle = '#2E5BB8'; rr(x, -u * 2.4 + leg, -u * 3.2, u * 1.9, u * 3.2, [2, 2, 2, 2]); x.fill(); x.stroke(); rr(x, u * 0.5 - leg, -u * 3.2, u * 1.9, u * 3.2, [2, 2, 2, 2]); x.fill(); x.stroke();
  x.fillStyle = '#4A3326'; rr(x, -u * 2.6 + leg, -u * 1, u * 2.3, u, [3, 3, 1, 1]); x.fill(); rr(x, u * 0.4 - leg, -u * 1, u * 2.3, u, [3, 3, 1, 1]); x.fill();
  // body
  const bg = x.createLinearGradient(0, -u * 6.6, 0, -u * 3); bg.addColorStop(0, '#FF9E4F'); bg.addColorStop(1, '#F07A28'); x.fillStyle = bg; rr(x, -u * 3, -u * 6.6, u * 6, u * 3.8, [u * 1.4, u * 1.4, u, u]); x.fill(); x.stroke();
  x.fillStyle = '#2E5BB8'; rr(x, -u * 1.9, -u * 5.2, u * 3.8, u * 2.4, [u * 0.6, u * 0.6, 2, 2]); x.fill(); x.fillStyle = '#FFD34D'; x.beginPath(); x.arc(-u * 1.2, -u * 4.9, u * 0.35, 0, 7); x.arc(u * 1.2, -u * 4.9, u * 0.35, 0, 7); x.fill();
  // arm + pickaxe (swings when digging)
  const ang = -0.5 + swing * 2.3; x.save(); x.translate(u * 1.8, -u * 5.6); x.rotate(ang);
  x.strokeStyle = '#7A4E2C'; x.lineWidth = u * 0.9; x.beginPath(); x.moveTo(0, 0); x.lineTo(u * 4.2, 0); x.stroke();
  x.fillStyle = sup ? '#5CF2DF' : '#C9D0DC'; x.strokeStyle = INK; x.lineWidth = lw; x.beginPath(); x.moveTo(u * 3.6, -u * 2.1); x.quadraticCurveTo(u * 5.4, -u * 0.2, u * 3.9, u * 2.1); x.lineTo(u * 4.6, 0); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#F6C9A0'; x.beginPath(); x.arc(0, 0, u * 0.85, 0, 7); x.fill(); x.stroke(); x.restore();
  // head
  const hg = x.createLinearGradient(0, -u * 10, 0, -u * 6.4); hg.addColorStop(0, '#FBDDBB'); hg.addColorStop(1, '#F2BF92'); x.fillStyle = hg; rr(x, -u * 2.6, -u * 9.6, u * 5.2, u * 3.6, [u * 1.4, u * 1.4, u * 1.2, u * 1.2]); x.fill(); x.stroke();
  const blink = (now % 3200) < 120; x.fillStyle = INK; if (blink) { x.fillRect(u * 0.3, -u * 7.9, u * 1.0, u * 0.25); } else { x.beginPath(); x.ellipse(u * 0.8, -u * 7.9, u * 0.36, u * 0.5, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(u * 0.92, -u * 8.1, u * 0.13, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,120,120,.45)'; x.beginPath(); x.ellipse(u * 1.7, -u * 7, u * 0.5, u * 0.3, 0, 0, 7); x.fill();
  x.strokeStyle = INK; x.lineWidth = Math.max(1.2, t / 26); x.beginPath(); x.arc(u * 0.9, -u * 7.1, u * 0.5, 0.3, Math.PI - 0.6); x.stroke();
  // hard hat + lamp
  const hat = x.createLinearGradient(0, -u * 11.4, 0, -u * 9); hat.addColorStop(0, '#FFE867'); hat.addColorStop(1, '#F5B800'); x.fillStyle = hat; x.strokeStyle = INK; x.lineWidth = lw;
  x.beginPath(); x.moveTo(-u * 2.9, -u * 9.2); x.quadraticCurveTo(-u * 2.6, -u * 11.8, 0, -u * 11.8); x.quadraticCurveTo(u * 2.6, -u * 11.8, u * 2.9, -u * 9.2); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#F5B800'; rr(x, -u * 3.2, -u * 9.6, u * 7, u * 0.8, [3, 3, 3, 3]); x.fill(); x.stroke();
  x.fillStyle = night ? '#FFF7C2' : '#E8EEF6'; x.beginPath(); x.arc(u * 1.5, -u * 10.6, u * 0.7, 0, 7); x.fill(); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(-u * 1, -u * 11, u * 0.9, u * 0.35, -0.3, 0, 7); x.fill();
  if (night) { const lg = x.createRadialGradient(u * 2, -u * 10.6, 0, u * 6, -u * 10, u * 9); lg.addColorStop(0, 'rgba(255,247,190,.55)'); lg.addColorStop(1, 'rgba(255,247,190,0)'); x.fillStyle = lg; x.beginPath(); x.moveTo(u * 1.6, -u * 10.6); x.lineTo(u * 14, -u * 15); x.lineTo(u * 14, -u * 5); x.closePath(); x.fill(); }
  x.restore();
}

/* ---------- particles: block chunks, dust, floating points, confetti ---------- */
export type Part = { k: 'chunk' | 'dust' | 'txt' | 'conf' | 'spark'; x: number; y: number; vx: number; vy: number; c: string; t: number; life: number; r?: number; vr?: number; s?: string; sz?: number };
export const tileColor = (v: number) => (PAL[v] ? [PAL[v].top, PAL[v].bot, PAL[v].dot2] : ['#B98552', '#93613A', '#CF9C68']);
export function burstChunks(P: Part[], v: number, x: number, y: number, now: number, low: boolean) {
  const cols = v === GEM ? ['#5CF2DF', '#18A99A', '#B4BBCA'] : v === GOLD ? ['#FFD034', '#FFF3A6', '#B4BBCA'] : v === LEAF ? ['#8EE36B', '#43A84D', '#FF8FB1'] : v === GRASS ? ['#8EE36B', '#B98552', '#93613A'] : tileColor(v);
  const n = low ? 5 : 10; for (let i = 0; i < n; i++) P.push({ k: 'chunk', x: x + 0.5 + (Math.random() - 0.5) * 0.4, y: y + 0.5 + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 7, vy: -3 - Math.random() * 5, c: cols[i % cols.length], t: now, life: 650 + Math.random() * 250, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, sz: 0.1 + Math.random() * 0.1 });
  if (v === GEM || v === GOLD) for (let i = 0; i < 6; i++) P.push({ k: 'spark', x: x + 0.5, y: y + 0.5, vx: Math.cos(i) * 3, vy: Math.sin(i) * 3 - 1, c: '#FFFFFF', t: now, life: 600 });
}
export function dust(P: Part[], x: number, y: number, now: number) { for (let i = 0; i < 4; i++) P.push({ k: 'dust', x: x + 0.5 + (i - 1.5) * 0.15, y: y + 0.95, vx: (i - 1.5) * 0.9, vy: -0.4, c: 'rgba(255,255,255,.85)', t: now, life: 420 }); }
export function floatText(P: Part[], s: string, x: number, y: number, now: number, c = '#FFD34D') { P.push({ k: 'txt', x: x + 0.5, y: y + 0.2, vx: 0, vy: -1.4, c, t: now, life: 900, s }); }
export function confetti(P: Part[], x: number, y: number, now: number, n = 40) { const cols = ['#FFD23F', '#FF5D73', '#3EE0D0', '#7C5CFF', '#6CC24A', '#FF9E4F']; for (let i = 0; i < n; i++) P.push({ k: 'conf', x, y, vx: (Math.random() - 0.5) * 10, vy: -5 - Math.random() * 6, c: cols[i % cols.length], t: now, life: 1300, r: Math.random() * 6, vr: (Math.random() - 0.5) * 18 }); }
export function drawParts(x: CanvasRenderingContext2D, P: Part[], t: number, now: number) {
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; const age = now - p.t; if (age > p.life) { P.splice(i, 1); continue; } const k = age / 1000; const f = 1 - age / p.life;
    const g = p.k === 'chunk' || p.k === 'conf' ? 16 : p.k === 'dust' ? -0.5 : p.k === 'spark' ? 0 : 0; const px = (p.x + p.vx * k) * t, py = (p.y + p.vy * k + g * k * k * 0.5) * t;
    if (p.k === 'chunk') { x.save(); x.translate(px, py); x.rotate((p.r || 0) + (p.vr || 0) * k); const s = (p.sz || 0.12) * t; x.fillStyle = p.c; x.fillRect(-s / 2, -s / 2, s, s); x.strokeStyle = 'rgba(31,37,71,.6)'; x.lineWidth = 1; x.strokeRect(-s / 2, -s / 2, s, s); x.restore(); }
    else if (p.k === 'conf') { x.save(); x.translate(px, py); x.rotate((p.r || 0) + (p.vr || 0) * k); x.scale(1, Math.cos(age / 90)); x.fillStyle = p.c; x.fillRect(-t * 0.1, -t * 0.05, t * 0.2, t * 0.1); x.restore(); }
    else if (p.k === 'dust') { x.fillStyle = `rgba(255,255,255,${0.75 * f})`; x.beginPath(); x.arc(px, py, t * (0.08 + (1 - f) * 0.14), 0, 7); x.fill(); }
    else if (p.k === 'spark') sparkle(x, px, py, t * 0.16 * f, `rgba(255,255,255,${f})`);
    else if (p.k === 'txt') { const sc = age < 160 ? 0.6 + (age / 160) * 0.6 : 1.2 - Math.min(0.2, (age - 160) / 800); x.save(); x.translate(px, py); x.scale(sc, sc); x.globalAlpha = Math.min(1, f * 1.6);
      x.font = `900 ${Math.floor(t * 0.42)}px "Fredoka","Nunito",system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = Math.max(3, t / 9); x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(p.s || '', 0, 0); x.fillStyle = p.c; x.fillText(p.s || '', 0, 0); x.restore(); }
  }
}

/* ---------- night lighting: darkness with holes of light (hero lamp, lava, chests, star) ---------- */
let dark: HTMLCanvasElement | null = null;
export function drawNight(x: CanvasRenderingContext2D, s: any, t: number, cw: number, ch: number, dpr: number, hx: number, hy: number, now: number) {
  if (!dark) dark = document.createElement('canvas'); if (dark.width !== cw * dpr || dark.height !== ch * dpr) { dark.width = cw * dpr; dark.height = ch * dpr; }
  const d = dark.getContext('2d')!; d.setTransform(dpr, 0, 0, dpr, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, cw, ch);
  d.fillStyle = 'rgba(8,12,44,.66)'; d.fillRect(0, 0, cw, ch); d.globalCompositeOperation = 'destination-out';
  const hole = (cx, cy, r, a = 1) => { const g = d.createRadialGradient(cx, cy, r * 0.15, cx, cy, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(cx - r, cy - r, r * 2, r * 2); };
  hole(hx, hy, t * (4.6 + Math.sin(now / 400) * 0.15)); hole(hx + t * 1.6 * (s.face || 1), hy - t * 0.3, t * 2.4, 0.7);
  for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) { const v = s.t[yy][xx]; if (v === LAVA) hole((xx + 0.5) * t, (yy + 0.5) * t, t * 1.6, 0.85); else if (v === GEM && (xx + yy) % 2 === 0) hole((xx + 0.5) * t, (yy + 0.5) * t, t * 0.8, 0.45); }
  (s.chests || []).forEach(([cx, cy]) => hole((cx + 0.5) * t, (cy + 0.5) * t, t * 1.4, 0.7)); if (s.star) hole((s.star[0] + 0.5) * t, (s.star[1] + 0.5) * t, t * 1.8, 0.85);
  d.globalCompositeOperation = 'source-over'; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(dark, 0, 0); x.restore();
  /* warm lava glow on top */
  x.save(); x.globalCompositeOperation = 'lighter'; for (let yy = 0; yy < BH; yy++) for (let xx = 0; xx < BW; xx++) if (s.t[yy][xx] === LAVA) { const g = x.createRadialGradient((xx + 0.5) * t, (yy + 0.5) * t, 0, (xx + 0.5) * t, (yy + 0.5) * t, t * 1.4); g.addColorStop(0, 'rgba(255,120,30,.28)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.fillRect((xx - 1) * t, (yy - 1) * t, t * 3, t * 3); } x.restore();
}
export function fireflies(x: CanvasRenderingContext2D, t: number, cw: number, now: number, n = 6) {
  x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const fx = (hash(i, 11) * cw + Math.sin(now / (1700 + i * 230) + i) * t * 1.4); const fy = t * (1.5 + hash(i, 12) * 3) + Math.cos(now / (1300 + i * 170) + i) * t * 0.8; const a = 0.4 + 0.6 * Math.abs(Math.sin(now / 500 + i * 2));
    const g = x.createRadialGradient(fx, fy, 0, fx, fy, t * 0.35); g.addColorStop(0, `rgba(210,255,140,${a})`); g.addColorStop(1, 'rgba(210,255,140,0)'); x.fillStyle = g; x.fillRect(fx - t * 0.35, fy - t * 0.35, t * 0.7, t * 0.7); } x.restore();
}
