// @ts-nocheck -- canvas drawing; the card text comes from ecData.ts (typed + tested)
/* ⬇️ The finished card as a picture (PNG, 1500 × 1000) for "Download": drawn straight onto a canvas, so the app's own
   fonts are used and nothing has to leave the device. Pictures: the word's 3D picture (public/f3d) when there is one,
   otherwise the emoji itself. */
import { f3dFor } from '../data/fluent3d';
import { linePieces, wordInfo, faceById } from './ecData';
import { poseSrc } from '../data/tsunagiPoses';
import { tsuReady } from '../lib/tsutint'; /* 🎨 the downloaded card's Tsunagi in the 🌓 skin's colour too */

const FONT = '"Fredoka", "Nunito", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Arial Rounded MT Bold", system-ui, sans-serif';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
async function picture(g, emoji, x, y, size) {
  if (!emoji) return;
  g.globalAlpha = 1; g.fillStyle = '#000000';
  const urls = f3dFor(emoji);
  if (urls && urls.length) {
    const ims = (await Promise.all(urls.slice(0, 2).map(load))).filter(Boolean);
    if (ims.length === 1) { g.drawImage(ims[0], x, y, size, size); return; }
    if (ims.length === 2) { const s = size * 0.62; g.drawImage(ims[0], x, y + size * 0.05, s, s * (ims[0].height / ims[0].width || 1)); g.drawImage(ims[1], x + size - s, y + size - s, s, s); return; }
  }
  g.save(); g.globalAlpha = 1; g.fillStyle = '#000000'; g.font = `${Math.round(size * 0.8)}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, x + size / 2, y + size / 2 + size * 0.04); g.restore();
}
/** the little route map of the town card (same rules as TownMap in CardMaker.tsx) */
export function routeOf(fill) {
  /* 21 Nov 2026: "just a little bit" (the textbook's "Go straight for just a little bit.") turns at a short lane before the first block */
  const n = { 'just a little bit': 0.5, 'one block': 1, 'two blocks': 2, 'three blocks': 3 }[fill.blocks] || 1;
  const east = fill.turn !== 'left';
  const y = 190 - 50 * n; const ex = east ? 160 : 40;
  const north = (east && fill.side !== 'right') || (!east && fill.side === 'right');
  /* the pin's tip: just beside the street, on the student's left/right */
  return { n, y, ex, dy: north ? -22 : 22, north, tipY: north ? y - 10 : y + 36 };
}
/** 📍 21 Nov 2026: a red map pin (like Google Maps) marks the place, instead of the place's picture in a circle
    (the picture slid out of its circle on the iPad in landscape). Tip at (0,0); the head is a circle above it. */
export const PIN_PATH = 'M0 0 C-3 -9 -12 -14 -12 -25 A12 12 0 1 1 12 -25 C12 -14 3 -9 0 0 Z';
function pin(g, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(232,40,40,.28)'; g.beginPath(); g.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'rgba(255,40,40,.9)'; g.shadowBlur = 14 * k;
  g.fillStyle = '#E53935'; g.strokeStyle = '#A01818'; g.lineWidth = 1.6;
  const p = new Path2D(PIN_PATH); g.fill(p); g.shadowBlur = 0; g.stroke(p);
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, -25, 4.6, 0, Math.PI * 2); g.fill();
  g.restore();
}
function map(g, fill, emoji, x, y, s) {
  const k = s / 200; const P = (a, b) => [x + a * k, y + b * k];
  g.save(); g.fillStyle = '#E8F5E1'; rrect(g, x, y, s, s, 24); g.fill();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 18 * k; g.lineCap = 'round';
  g.beginPath(); g.moveTo(...P(100, 196)); g.lineTo(...P(100, 6)); for (const yy of [140, 90, 40]) { g.moveTo(...P(8, yy)); g.lineTo(...P(192, yy)); } g.stroke();
  const r = routeOf(fill);
  if (r.n < 1) { g.lineWidth = 12 * k; g.beginPath(); g.moveTo(...P(8, r.y)); g.lineTo(...P(192, r.y)); g.stroke(); } /* the short lane */
  g.strokeStyle = '#E8554E'; g.lineWidth = 6 * k; g.setLineDash([12 * k, 9 * k]);
  g.beginPath(); g.moveTo(...P(100, 188)); g.lineTo(...P(100, r.y)); g.lineTo(...P(r.ex, r.y)); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#2E3F73'; g.beginPath(); g.arc(...P(100, 188), 8 * k, 0, Math.PI * 2); g.fill();
  g.restore();
  if (fill.blocks && fill.turn && fill.side) pin(g, ...P(r.ex, r.tipY), k * 1.25);
  return Promise.resolve();
}
function wrapLine(g, pieces, maxW, size) {
  /* split pieces into words that keep their style, then wrap */
  const words = [];
  for (const p of pieces) {
    const t = p.empty ? '_____' : p.t;
    t.split(/(\s+)/).forEach((w) => { if (w) words.push({ w, hot: !!(p.slot || p.name) && !p.empty }); });
  }
  const lines = [[]]; let wNow = 0;
  for (const w of words) {
    g.font = `${w.hot ? 800 : 600} ${size}px ${FONT}`;
    const ww = g.measureText(w.w).width;
    if (wNow + ww > maxW && wNow > 0 && w.w.trim()) { lines.push([]); wNow = 0; }
    if (!lines[lines.length - 1].length && !w.w.trim()) continue;
    lines[lines.length - 1].push({ ...w, ww }); wNow += ww;
  }
  return lines;
}

/** draw the card and return it as a PNG blob */
export async function paintCard({ card, fill, name, color, face = '' }) {
  try { await document.fonts?.ready; } catch { /* ignore */ }
  const W = 1500, H = 1000;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
  g.fillStyle = color; rrect(g, 0, 0, W, H, 60); g.fill();
  g.fillStyle = '#FFFDF6'; rrect(g, 22, 150, W - 44, H - 172, 44); g.fill();
  /* title band */
  g.fillStyle = '#FFFFFF'; g.textBaseline = 'middle';
  g.font = `110px ${EMOJI}`; g.fillText(card.icon, 50, 78);
  g.font = `800 70px ${FONT}`; g.fillText(card.title, 190, 70);
  g.font = `700 34px ${FONT}`; g.globalAlpha = 0.9; g.fillText(card.titleJa, 192, 122); g.globalAlpha = 1;
  /* picture box */
  g.fillStyle = color + '22'; rrect(g, 60, 200, 440, 600, 36); g.fill();
  const main = wordInfo(card, fill[card.pic]); const second = card.pic2 ? wordInfo(card, fill[card.pic2]) : null;
  /* the chosen face (big) with the main word as a round badge; no face → the word's picture, as before */
  const badge = async (draw) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(405, 705, 88, 0, Math.PI * 2); g.fill(); g.strokeStyle = color + '55'; g.lineWidth = 6; g.stroke(); await draw(340, 640, 130); };
  const drawFace = async (x, y, s) => {
    if (face === 'tsu') { const im = await load(await tsuReady(poseSrc('006-happy-cheeks'))); if (im) { const r = Math.min(s / im.width, s / im.height); g.drawImage(im, x + (s - im.width * r) / 2, y + (s - im.height * r) / 2, im.width * r, im.height * r); } return; }
    const f = faceById(face); if (f) await picture(g, f.e, x, y, s);
  };
  if (card.map) { await map(g, fill, main?.e, 80, 240, 400); if (face) await badge(drawFace); else if (second) await picture(g, second.e, 330, 640, 140); }
  else if (face) { await drawFace(100, 230, 360); if (main) await badge((x, y, s) => picture(g, main.e, x, y, s)); }
  else { await picture(g, main?.e, 110, 250, 340); if (second && second.e !== main?.e) await picture(g, second.e, 330, 600, 150); }
  /* the sentences */
  const top = 230, maxW = 900; let size = 56;
  const all = card.lines.map((l) => linePieces(l, fill, name));
  let rows;
  for (; size >= 34; size -= 4) { rows = all.map((pc) => wrapLine(g, pc, maxW, size)); const n = rows.reduce((a, r) => a + r.length, 0); if (n * size * 1.42 + (all.length - 1) * size * 0.45 < 560) break; }
  let yy = top + size * 0.6;
  for (const r of rows) {
    for (const ln of r) {
      /* one highlight behind each run of filled-in words ("sea turtles", not "sea" + "turtles") */
      let xx = 540;
      for (let i = 0; i < ln.length; i++) {
        const w = ln[i];
        if (w.hot && w.w.trim() && !(i > 0 && ln[i - 1].hot)) {
          let j = i, ww = 0; while (j < ln.length && ln[j].hot) { ww += ln[j].ww; j++; }
          while (j - 1 > i && !ln[j - 1].w.trim()) { j--; ww -= ln[j].ww; }
          g.fillStyle = color + '33'; rrect(g, xx - 6, yy - size * 0.62, ww + 12, size * 1.18, 14); g.fill();
        }
        g.font = `${w.hot ? 800 : 600} ${size}px ${FONT}`;
        g.fillStyle = w.hot ? '#1E2A4A' : '#2B2F3A';
        g.fillText(w.w, xx, yy); xx += w.ww;
      }
      yy += size * 1.42;
    }
    yy += size * 0.45;
  }
  /* name + footer */
  if (!card.lines.some((l) => l.some((t) => typeof t !== 'string' && 'name' in t))) {
    g.fillStyle = '#2B2F3A'; g.font = `700 40px ${FONT}`; g.fillText((card.nameLabel === 'Your name' ? 'Name' : card.nameLabel) + ': ' + (name || '__________'), 70, 880);
  }
  g.fillStyle = '#9AA3B5'; g.font = `600 26px ${FONT}`; g.textAlign = 'right';
  g.fillText('Made on Tsunagi’s Planet · Renjith’s Learning Hub · ' + new Date().toLocaleDateString('en-GB'), W - 60, 940);
  g.textAlign = 'left';
  return await new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));
}

/** save a blob as a file (a share sheet on tablets that have one, a normal download otherwise) */
export async function saveBlob(blob, filename) {
  if (!blob) return false;
  try {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPad|iPhone|Android/i.test(navigator.userAgent)) { await navigator.share({ files: [file], title: filename }); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
