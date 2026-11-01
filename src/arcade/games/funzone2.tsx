// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 🎮 More Fun Zone games (our own games and drawings, in the spirit of popular classroom party games):
   🎨 Paint Splat: roll around the board painting it your colour while 3 robots paint theirs. Roll over a ❓ to answer:
      right = 💣 paint bomb + ⚡ speed. Most paint after 60 seconds wins.
   ❄️ Snowball Fort: snowmen pop out of the igloo windows; tap to throw. Don't hit the penguin! Out of snowballs?
      Answer a question to make more. A snowman that stays up too long throws back (−❤️).
   Both use the shared Fun Zone question gate (Gate) and hooks from funzone.tsx. */
import { useEffect, useRef, useState } from 'react';
import { Gate, type Hooks, type Q } from './funzone';
import { sfx } from '../lib/sfx';
import { say } from '../lib/speech';

const DIRS: Record<string, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYS: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };

/* ============================================ 🎨 Paint Splat ============================================ */
const PW = 15, PH = 11, ROUND = 60;
const TEAM = [
  { name: 'You', color: '#FF4F8B', tint: '#FFC2D7', face: '😀', paint: '#FF74A8', dark: '#D93A73' },
  { name: 'Blue bot', color: '#2F8FEA', tint: '#BFDDFB', face: '🤖', paint: '#55AEF7', dark: '#2370C2' },
  { name: 'Green bot', color: '#22A85A', tint: '#BDEBCF', face: '🤖', paint: '#45CC7C', dark: '#1C8A4A' },
  { name: 'Orange bot', color: '#F08C1A', tint: '#FDD9AE', face: '🤖', paint: '#FFAA45', dark: '#D97A10' },
];
type PS = { g: number[][]; rock: boolean[][]; pos: [number, number][]; dir: [number, number][]; want: [number, number]; q: [number, number] | null; qAt: number;
  left: number; boostTil: number; acc: number[]; last: number; running: boolean; over: boolean; splats: { x: number; y: number; t: number; c: number }[]; stamps: number[][]; id: number };

/** a fresh board: 4 starting corners, a few rocks (never next to a start) */
export function psBoard(): PS {
  const g = Array.from({ length: PH }, () => Array(PW).fill(-1));
  const rock = Array.from({ length: PH }, () => Array(PW).fill(false));
  const starts: [number, number][] = [[1, 1], [PW - 2, 1], [1, PH - 2], [PW - 2, PH - 2]];
  let n = 0;
  for (let tries = 0; n < 9 && tries < 200; tries++) {
    const x = 2 + Math.floor(Math.random() * (PW - 4)), y = 2 + Math.floor(Math.random() * (PH - 4));
    if (rock[y][x] || starts.some(([sx, sy]) => Math.abs(sx - x) + Math.abs(sy - y) < 3)) continue;
    rock[y][x] = true; n++;
  }
  starts.forEach(([x, y], i) => { g[y][x] = i; });
  return { g, rock, pos: starts.map(p => [p[0], p[1]] as [number, number]), dir: [[1, 0], [-1, 0], [1, 0], [-1, 0]], want: [1, 0], q: null, qAt: 0,
    left: ROUND * 1000, boostTil: 0, acc: [0, 0, 0, 0], last: 0, running: false, over: false, splats: [], stamps: starts.map(([x, y], i) => [x, y, i, 1]), id: Math.random() };
}
const free = (s: PS, x: number, y: number) => x >= 0 && y >= 0 && x < PW && y < PH && !s.rock[y][x];
/** robot brain: go where there is the most paint that is not yours (a little random, never straight back) */
export function psBotDir(s: PS, i: number): [number, number] {
  const [x, y] = s.pos[i]; const [dx, dy] = s.dir[i];
  let best: [number, number] = [dx, dy]; let bestV = -1e9;
  Object.values(DIRS).forEach(([ax, ay]) => {
    const nx = x + ax, ny = y + ay; if (!free(s, nx, ny)) return;
    let v = Math.random() * 1.6; if (ax === -dx && ay === -dy) v -= 3;
    for (let k = 1; k <= 3; k++) { const tx = x + ax * k, ty = y + ay * k; if (!free(s, tx, ty)) break; if (s.g[ty][tx] !== i) v += 4 / k; }
    if (v > bestV) { bestV = v; best = [ax, ay]; }
  });
  return best;
}
export function psCount(s: PS): number[] { const c = [0, 0, 0, 0]; s.g.forEach(r => r.forEach(v => { if (v >= 0) c[v]++; })); return c; }
function psSpawnQ(s: PS) {
  const [px, py] = s.pos[0]; const spots: [number, number][] = [];
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (free(s, x, y) && Math.abs(x - px) + Math.abs(y - py) >= 4 && !s.pos.some(p => p[0] === x && p[1] === y)) spots.push([x, y]);
  s.q = spots.length ? spots[Math.floor(Math.random() * spots.length)] : null;
}

/** one blob of paint: a big round splat + little drops around it, so the board looks really painted */
function splatAt(L: CanvasRenderingContext2D, x: number, y: number, ti: number, big: number, t: number) {
  const cx = (x + .5) * t, cy = (y + .5) * t; const tm = TEAM[ti]; const rnd = (k: number) => { const v = Math.sin((x * 12.9898 + y * 78.233 + k * 37.719 + ti * 3.1) * 43758.5453); return v - Math.floor(v); };
  L.fillStyle = tm.paint; L.beginPath(); L.arc(cx, cy, t * (big === 2 ? 1.05 : .66), 0, 7); L.fill();
  const n = big === 2 ? 14 : 5; for (let k = 0; k < n; k++) { const a = rnd(k) * Math.PI * 2, r = t * (big === 2 ? 0.9 + rnd(k + 9) * 1.6 : 0.4 + rnd(k + 9) * 0.5), d = t * (big === 2 ? 0.1 + rnd(k + 4) * 0.22 : 0.07 + rnd(k + 4) * 0.16);
    L.beginPath(); L.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, d, 0, 7); L.fill(); }
  L.fillStyle = 'rgba(255,255,255,.22)'; L.beginPath(); L.ellipse(cx - t * .18, cy - t * .2, t * .16, t * .08, -.5, 0, 7); L.fill();
}
/** tile size so the board AND its buttons fit on the screen (buttons beside the board on wide screens) */
function psFit(box: HTMLElement): number {
  const play = box.parentElement as HTMLElement | null; const side = play ? play.querySelector('.ps-side') as HTMLElement | null : null;
  const pcs = play ? getComputedStyle(play) : null; const row = !!pcs && pcs.display === 'flex' && pcs.flexDirection === 'row';
  const zone = box.closest('.fz-zone') as HTMLElement | null; const fixed = !!zone && getComputedStyle(zone).position === 'fixed';
  const top = box.getBoundingClientRect().top + (fixed && zone ? zone.scrollTop : window.scrollY);
  const availW = (row && play ? play.clientWidth - (side ? side.offsetWidth : 0) - 40 : (play ? play.clientWidth : box.clientWidth)) - 10;
  const availH = Math.max(220, window.innerHeight - top - (row ? 18 : (side ? side.offsetHeight : 150) + 24)) - 10;
  return Math.max(16, Math.min(52, Math.floor(Math.min(availW / PW, availH / PH))));
}
export function PaintSplat({ hooks }: { hooks: Hooks }) {
  const S = useRef<PS>(psBoard()); const cv = useRef<HTMLCanvasElement | null>(null); const wrap = useRef<HTMLDivElement | null>(null);
  const [q, setQ] = useState<Q | null>(null); const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [, force] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [msg, setMsg] = useState('');
  const touch = useRef<[number, number] | null>(null); const scoreRef = useRef(0);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2200); return () => clearTimeout(t); }, [msg]);
  const setWant = (d: string) => { const v = DIRS[d]; if (v) S.current.want = v; };
  const [cd, setCd] = useState(0); /* 3-2-1-SPLAT! */
  const start = () => { const s = psBoard(); s.running = false; S.current = s; setPhase('play'); setMsg(''); setStats({ c: 0, a: 0 });
    [3, 2, 1, 0].forEach((n, k) => setTimeout(() => { if (S.current !== s) return; setCd(n === 0 ? -1 : n); n ? sfx.tick() : sfx.boom ? sfx.boom() : sfx.flip(); if (!n) { s.running = true; s.last = 0; s.qAt = Date.now() + 2500; say('Splat!'); setTimeout(() => setCd(0), 700); } }, k * 650)); };
  const finish = () => {
    const s = S.current; s.running = false; s.over = true; const c = psCount(s); const rank = 1 + c.slice(1).filter(v => v > c[0]).length;
    const pts = c[0] * 10 + (rank === 1 ? 300 : rank === 2 ? 100 : 0); scoreRef.current = pts;
    setPhase('over'); if (rank === 1) { sfx.win(); say('You win!'); } else sfx.good();
  };
  const gateDone = (ok: boolean) => {
    const s = S.current; hooks.record(q!.word, ok); setStats(t => ({ c: t.c + (ok ? 1 : 0), a: t.a + 1 })); setQ(null);
    if (ok) { // 💣 paint bomb around you + ⚡ speed
      const [px, py] = s.pos[0];
      for (let y = py - 2; y <= py + 2; y++) for (let x = px - 2; x <= px + 2; x++) if (Math.abs(x - px) + Math.abs(y - py) <= 2 && free(s, x, y)) { s.g[y][x] = 0; s.stamps.push([x, y, 0, x === px && y === py ? 2 : 1]); }
      s.splats.push({ x: px, y: py, t: Date.now(), c: 0 }); s.boostTil = Date.now() + 5000; setMsg('💣 Paint bomb! ⚡ Speed for 5 seconds!'); sfx.win();
    } else setMsg('Not this time. Find the next ❓!');
    s.qAt = Date.now() + 2500; s.last = 0; s.running = true;
  };
  /* keys */
  useEffect(() => { const f = (e: KeyboardEvent) => { const d = KEYS[e.key]; if (d && phase === 'play') { e.preventDefault(); setWant(d); } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [phase]);
  /* game loop: steps on timers, drawing at ~30 fps */
  useEffect(() => {
    let raf = 0; let alive = true; let lastDraw = 0; let hudAt = 0; let fitT = 0; let fitN = 0; let layer: HTMLCanvasElement | null = null; let layerKey = ''; const rp: number[][] = [];
    const loop = (ts: number) => {
      if (!alive) return; raf = requestAnimationFrame(loop);
      const s = S.current; const now = Date.now();
      if (s.running && !document.hidden) {
        const dt = s.last ? Math.min(100, now - s.last) : 0; s.last = now; s.left -= dt;
        const speeds = [now < s.boostTil ? 105 : 170, 245, 260, 275]; // robots a little slower than you
        for (let i = 0; i < 4; i++) {
          s.acc[i] += dt;
          while (s.acc[i] >= speeds[i]) {
            s.acc[i] -= speeds[i];
            if (i === 0) { const [wx, wy] = s.want; const [x, y] = s.pos[0]; if (free(s, x + wx, y + wy)) s.dir[0] = [wx, wy]; }
            else s.dir[i] = psBotDir(s, i);
            const [x, y] = s.pos[i]; const [dx, dy] = s.dir[i]; const nx = x + dx, ny = y + dy;
            if (free(s, nx, ny)) { s.pos[i] = [nx, ny]; if (s.g[ny][nx] !== i) s.stamps.push([nx, ny, i, 0]); s.g[ny][nx] = i; }
            if (i === 0 && s.q && s.pos[0][0] === s.q[0] && s.pos[0][1] === s.q[1]) { s.q = null; s.running = false; sfx.coin(); const nq = hooks.ask(); if (nq) setQ(nq); else { s.running = true; s.qAt = now + 2500; } break; }
          }
        }
        if (!s.q && s.running && now > s.qAt) psSpawnQ(s);
        if (s.left <= 0) { s.left = 0; finish(); }
        if (ts - hudAt > 250) { hudAt = ts; force(x => x + 1); }
      } else s.last = 0;
      if (ts - lastDraw < 32) return; lastDraw = ts;
      const c = cv.current, box = wrap.current; if (!c || !box) return;
      if (!fitT || ++fitN % 15 === 0) fitT = psFit(box); const t = fitT;
      const cw = t * PW, ch = t * PH; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== cw * dpr || c.height !== ch * dpr) { c.width = cw * dpr; c.height = ch * dpr; c.style.width = cw + 'px'; c.style.height = ch + 'px'; }
      (c as any).__ps = s; // lets the kit's browser test read the board
      const x = c.getContext('2d'); if (!x) return; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* 🎨 v2: cream floor tiles → a paint layer (real splats that pile up) → rocks, ❓, rollers, splashes */
      if (!layer || layerKey !== s.id + ':' + cw + ':' + dpr) { layer = layer || document.createElement('canvas'); layer.width = cw * dpr; layer.height = ch * dpr; layerKey = s.id + ':' + cw + ':' + dpr;
        const L = layer.getContext('2d')!; L.setTransform(dpr, 0, 0, dpr, 0, 0); L.clearRect(0, 0, cw, ch); s.stamps = []; for (let yy = 0; yy < PH; yy++) for (let xx = 0; xx < PW; xx++) if (s.g[yy][xx] >= 0) splatAt(L, xx, yy, s.g[yy][xx], 0, t); }
      if (s.stamps.length) { const L = layer.getContext('2d')!; L.setTransform(dpr, 0, 0, dpr, 0, 0); s.stamps.splice(0).forEach(([sx, sy, ti, big]) => splatAt(L, sx, sy, ti, big, t)); }
      for (let yy = 0; yy < PH; yy++) for (let xx = 0; xx < PW; xx++) { x.fillStyle = (xx + yy) % 2 ? '#F7F2E7' : '#EFE8D8'; x.fillRect(xx * t, yy * t, t, t); }
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(layer, 0, 0); x.restore();
      x.strokeStyle = 'rgba(31,37,71,.06)'; x.lineWidth = 1; for (let k = 1; k < PW; k++) { x.beginPath(); x.moveTo(k * t + .5, 0); x.lineTo(k * t + .5, ch); x.stroke(); } for (let k = 1; k < PH; k++) { x.beginPath(); x.moveTo(0, k * t + .5); x.lineTo(cw, k * t + .5); x.stroke(); }
      for (let yy = 0; yy < PH; yy++) for (let xx = 0; xx < PW; xx++) if (s.rock[yy][xx]) { const cx = (xx + .5) * t, cy = (yy + .55) * t;
        x.fillStyle = 'rgba(31,37,71,.25)'; x.beginPath(); x.ellipse(cx + t * .06, cy + t * .3, t * .4, t * .14, 0, 0, 7); x.fill();
        const rg = x.createRadialGradient(cx - t * .12, cy - t * .18, t * .05, cx, cy, t * .48); rg.addColorStop(0, '#C9C6D6'); rg.addColorStop(1, '#6E6A80'); x.fillStyle = rg;
        x.beginPath(); x.moveTo(cx - t * .42, cy + t * .22); x.quadraticCurveTo(cx - t * .45, cy - t * .3, cx - t * .05, cy - t * .38); x.quadraticCurveTo(cx + t * .42, cy - t * .36, cx + t * .42, cy + t * .1); x.quadraticCurveTo(cx + t * .3, cy + t * .3, cx - t * .42, cy + t * .22); x.fill();
        x.lineWidth = Math.max(1.5, t / 18); x.strokeStyle = '#1F2547'; x.stroke(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(cx - t * .14, cy - t * .2, t * .1, t * .05, -.4, 0, 7); x.fill(); }
      s.splats = s.splats.filter(p => now - p.t < 900);
      s.splats.forEach(p => { const k = (now - p.t) / 900; const cx = (p.x + .5) * t, cy = (p.y + .5) * t; x.strokeStyle = `rgba(255,116,168,${1 - k})`; x.lineWidth = t * .18 * (1 - k); x.beginPath(); x.arc(cx, cy, t * (0.6 + 2.8 * k), 0, 7); x.stroke();
        for (let d = 0; d < 10; d++) { const a = d * 0.63 + p.t % 7, r = t * (0.5 + 3.2 * k * (0.7 + (d % 3) * 0.2)); x.fillStyle = TEAM[p.c].paint; x.globalAlpha = 1 - k; x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r - Math.sin(k * Math.PI) * t * .8, t * .14 * (1 - k * .5), 0, 7); x.fill(); x.globalAlpha = 1; } });
      if (s.q) { const bob = Math.sin(now / 220) * t * 0.1; const cx = (s.q[0] + .5) * t, cy = (s.q[1] + .45) * t + bob; const gl = x.createRadialGradient(cx, cy, t * .1, cx, cy, t * .9); gl.addColorStop(0, 'rgba(255,214,80,.55)'); gl.addColorStop(1, 'rgba(255,214,80,0)'); x.fillStyle = gl; x.fillRect(cx - t, cy - t, t * 2, t * 2);
        const w = Math.abs(Math.cos(now / 400)); x.save(); x.translate(cx, cy); x.scale(Math.max(.15, w), 1); const cg = x.createLinearGradient(0, -t * .4, 0, t * .4); cg.addColorStop(0, '#FFF27A'); cg.addColorStop(1, '#FFB21A'); x.fillStyle = cg; x.beginPath(); x.arc(0, 0, t * .38, 0, 7); x.fill(); x.lineWidth = Math.max(2, t / 14); x.strokeStyle = '#1F2547'; x.stroke();
        if (w > .35) { x.fillStyle = '#1F2547'; x.font = `900 ${Math.floor(t * .45)}px system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, t * .03); } x.restore(); }
      for (let i = 3; i >= 0; i--) {
        const [px, py] = s.pos[i]; const R = rp[i] || (rp[i] = [px, py]); R[0] += (px - R[0]) * .45; R[1] += (py - R[1]) * .45; if (Math.abs(px - R[0]) > 2 || Math.abs(py - R[1]) > 2) { R[0] = px; R[1] = py; }
        const cx = (R[0] + .5) * t, cy = (R[1] + .5) * t; const [dx, dy] = s.dir[i]; const roll = (R[0] + R[1]) * Math.PI * .9; const tm = TEAM[i];
        x.fillStyle = 'rgba(31,37,71,.22)'; x.beginPath(); x.ellipse(cx, cy + t * .36, t * .36, t * .1, 0, 0, 7); x.fill();
        const bg = x.createRadialGradient(cx - t * .14, cy - t * .18, t * .04, cx, cy, t * .46); bg.addColorStop(0, tm.paint); bg.addColorStop(.7, tm.color); bg.addColorStop(1, tm.dark); x.fillStyle = bg;
        x.beginPath(); x.arc(cx, cy, t * .42, 0, 7); x.fill();
        x.save(); x.beginPath(); x.arc(cx, cy, t * .42, 0, 7); x.clip(); x.fillStyle = 'rgba(255,255,255,.28)'; const off = Math.sin(roll) * t * .42; if (dx) { x.fillRect(cx + off - t * .07, cy - t * .5, t * .14, t); } else { x.fillRect(cx - t * .5, cy + off - t * .07, t, t * .14); } x.restore();
        x.lineWidth = Math.max(2, t / 15); x.strokeStyle = '#1F2547'; x.beginPath(); x.arc(cx, cy, t * .42, 0, 7); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(cx - t * .16, cy - t * .2, t * .1, t * .06, -.6, 0, 7); x.fill();
        x.fillStyle = '#fff'; [-1, 1].forEach(k => { x.beginPath(); x.arc(cx + k * t * .13 + dx * t * .08, cy - t * .04 + dy * t * .06, t * .1, 0, 7); x.fill(); });
        x.fillStyle = '#1F2547'; [-1, 1].forEach(k => { x.beginPath(); x.arc(cx + k * t * .13 + dx * t * .12, cy - t * .04 + dy * t * .1, t * .05, 0, 7); x.fill(); });
        if (i > 0) { x.strokeStyle = '#1F2547'; x.lineWidth = Math.max(1.5, t / 22); x.beginPath(); x.moveTo(cx, cy - t * .42); x.lineTo(cx, cy - t * .6); x.stroke(); x.fillStyle = tm.paint; x.beginPath(); x.arc(cx, cy - t * .63, t * .07, 0, 7); x.fill(); x.stroke(); }
        if (i === 0) { const lbl = 'YOU'; x.font = `900 ${Math.floor(t * .3)}px system-ui,sans-serif`; x.textAlign = 'center'; x.lineWidth = Math.max(3, t / 9); x.strokeStyle = '#fff'; x.strokeText(lbl, cx, cy - t * .58); x.fillStyle = '#1F2547'; x.fillText(lbl, cx, cy - t * .58);
          if (now < s.boostTil) { for (let k = 0; k < 3; k++) { const a = now / 120 + k * 2.1; x.fillStyle = '#FFE27A'; x.beginPath(); x.arc(cx + Math.cos(a) * t * .55, cy + Math.sin(a) * t * .55, t * .07, 0, 7); x.fill(); } } }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const s = S.current; const cnt = psCount(s); const total = cnt.reduce((a, b) => a + b, 0) || 1;
  const order = [0, 1, 2, 3].sort((a, b) => cnt[b] - cnt[a]);
  return (
    <div className="fz-game fz-paint">
      <style>{CSS}</style>
      <div className="fz-hud"><span className={phase === 'play' && s.left < 10500 ? 'ps-urgent' : ''}>⏱️ {Math.ceil(s.left / 1000)}</span>{TEAM.map((tm, i) => <span key={i} style={{ color: tm.color }}>{i === 0 ? '😀' : '🤖'} {Math.round(100 * cnt[i] / total)}%</span>)}</div>
      <div className="ps-bar" aria-hidden="true">{order.map(i => <i key={i} style={{ width: (100 * cnt[i] / total) + '%', background: TEAM[i].color }} />)}</div>
      <p className="u-center u-small ps-help">Paint the board <b style={{ color: TEAM[0].color }}>pink</b>! Roll over a <b>❓</b> to answer: right = 💣 paint bomb + ⚡ speed. <span lang="ja">ピンクでぬろう！❓で問題に正解すると💣と⚡！</span></p>
      <div className="ps-play">
        <div className="ps-wrap" ref={wrap}
          onTouchStart={e => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY]; }}
          onTouchEnd={e => { const s0 = touch.current; touch.current = null; if (!s0) return; const t = e.changedTouches[0]; const dx = t.clientX - s0[0], dy = t.clientY - s0[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; setWant(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); }}>
          <canvas ref={cv} className={'ps-canvas' + (phase === 'over' ? ' ps-judge' : phase === 'play' ? ' ps-tilt' : '')} aria-label="Paint board" />
          {cd !== 0 && phase === 'play' && <div className="ps-cd" key={cd}><span>{cd > 0 ? cd : 'SPLAT!'}</span></div>}
          {msg && phase === 'play' && <p className="fz-msg ps-msg" aria-live="polite">{msg}</p>}
          {phase === 'start' && <div className="ps-over"><p className="ps-big">🎨 Paint Splat</p><p>Swipe, use the arrows or the buttons to roll. You keep rolling until you turn!</p><p lang="ja" className="u-small">スワイプか矢印で動こう。曲がるまで転がり続けるよ！</p><button className="u-btn u-main" onClick={start}>▶ Start</button></div>}
          {phase === 'over' && <div className="ps-over">
            <p className="ps-big">{order[0] === 0 ? '🏆 You win!' : '🎨 Time’s up!'}</p>
            <div className="ps-podium" aria-label="Results">{[order[1], order[0], order[2]].map((i, k) => i == null ? null : <div key={i} className={'ps-pod p' + (k === 1 ? 1 : k === 0 ? 2 : 3)} style={{ ['--c' as any]: TEAM[i].color, ['--d' as any]: TEAM[i].dark, animationDelay: (k === 1 ? 900 : k === 0 ? 500 : 200) + 'ms' }}>
              <span className="ps-ball" style={{ background: `radial-gradient(circle at 35% 30%, ${TEAM[i].paint}, ${TEAM[i].dark})` }}>{i === 0 ? '😀' : '🤖'}</span><b>{Math.round(100 * cnt[i] / total)}%</b><i>{k === 1 ? 1 : k === 0 ? 2 : 3}</i></div>)}</div>
            <ol className="ps-rank">{order.map((i, k) => <li key={i} style={{ color: TEAM[i].color }}><b>{k + 1}. {TEAM[i].name}</b> {Math.round(100 * cnt[i] / total)}%</li>)}</ol>
            <p><b>⭐ {scoreRef.current}</b> points</p>
            <div className="u-row"><button className="u-btn u-main" onClick={start}>🔁 Play again</button><button className="u-btn" onClick={() => hooks.done(scoreRef.current, stats.c, stats.a)}>🏁 Finish</button></div>
          </div>}
        </div>
        {phase === 'play' && <div className="ps-side">
          <div className="fz-swpad">
            <span /><button className="u-btn" onClick={() => setWant('up')} aria-label="Up">⬆️</button><span />
            <button className="u-btn" onClick={() => setWant('left')} aria-label="Left">⬅️</button><span /><button className="u-btn" onClick={() => setWant('right')} aria-label="Right">➡️</button>
            <span /><button className="u-btn" onClick={() => setWant('down')} aria-label="Down">⬇️</button><span />
          </div>
          <div className="u-row"><button className="u-btn" onClick={finish}>🏁 Finish</button></div>
        </div>}
      </div>
      {q && <Gate q={q} title="❓ Answer for a paint bomb!" ja="正解すると💣ペイントばくだん！" onDone={gateDone} />}
    </div>
  );
}

/* ============================================ ❄️ Snowball Fort ============================================ */
const WINS = 6, FORT_TIME = 60;
type Pop = { kind: 'snow' | 'gold' | 'peng'; until: number; born: number } | null;

export function SnowballFort({ hooks }: { hooks: Hooks }) {
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [q, setQ] = useState<Q | null>(null); const [stats, setStats] = useState({ c: 0, a: 0 }); const [, force] = useState(0);
  const S = useRef({ pops: Array(WINS).fill(null) as Pop[], ammo: 8, score: 0, hearts: 3, combo: 0, left: FORT_TIME * 1000, last: 0, nextPop: 0, running: false, hurtAt: 0, msg: '', msgAt: 0, throwAt: -1, throwT: 0, fx: [] as { i: number; t: number; txt: string }[] });
  const say2 = (m: string) => { S.current.msg = m; S.current.msgAt = Date.now(); };
  const start = () => { S.current = { pops: Array(WINS).fill(null), ammo: 8, score: 0, hearts: 3, combo: 0, left: FORT_TIME * 1000, last: 0, nextPop: Date.now() + 800, running: true, hurtAt: 0, msg: '', msgAt: 0, throwAt: -1, throwT: 0, fx: [] }; setStats({ c: 0, a: 0 }); setPhase('play'); sfx.flip(); };
  const end = () => { const s = S.current; s.running = false; setPhase('over'); s.score > 0 ? sfx.win() : sfx.good(); };
  const needAmmo = () => { const s = S.current; s.running = false; const nq = hooks.ask(); if (nq) setQ(nq); else { s.ammo = 5; s.running = true; } };
  const gateDone = (ok: boolean) => {
    const s = S.current; hooks.record(q!.word, ok); setStats(t => ({ c: t.c + (ok ? 1 : 0), a: t.a + 1 })); setQ(null);
    s.ammo += ok ? 8 : 3; say2(ok ? '❄️ +8 snowballs!' : '+3 snowballs. Keep going!'); s.pops = s.pops.map(() => null); s.nextPop = Date.now() + 700; s.last = 0; s.running = true;
  };
  const throwAt = (i: number) => {
    const s = S.current; if (!s.running) return;
    if (s.ammo <= 0) { needAmmo(); return; }
    s.ammo--; s.throwAt = i; s.throwT = Date.now(); const p = s.pops[i];
    if (!p) { s.combo = 0; s.fx.push({ i, t: Date.now(), txt: 'miss' }); sfx.tick(); }
    else if (p.kind === 'peng') { s.combo = 0; s.score = Math.max(0, s.score - 100); s.pops[i] = null; s.fx.push({ i, t: Date.now(), txt: '−100' }); sfx.bad(); say2('🐧 Oh no! Don’t hit the penguin!'); }
    else { s.combo = Math.min(5, s.combo + 1); const pts = (p.kind === 'gold' ? 300 : 100) * (p.kind === 'gold' ? 1 : s.combo); s.score += pts; s.pops[i] = null; s.fx.push({ i, t: Date.now(), txt: '+' + pts }); p.kind === 'gold' ? sfx.win() : sfx.coin(); }
    if (s.ammo <= 0) setTimeout(() => { if (S.current.running && S.current.ammo <= 0) needAmmo(); }, 450);
    force(x => x + 1);
  };
  useEffect(() => { const f = (e: KeyboardEvent) => { const n = parseInt(e.key, 10); if (phase === 'play' && n >= 1 && n <= WINS) throwAt(n - 1); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [phase]);
  useEffect(() => {
    const iv = setInterval(() => {
      const s = S.current; const now = Date.now(); if (!s.running || document.hidden) { s.last = 0; return; }
      const dt = s.last ? Math.min(200, now - s.last) : 0; s.last = now; s.left -= dt;
      const speed = 1 - Math.max(0, s.left) / (FORT_TIME * 1000); // 0 → 1 as the game goes on
      s.pops = s.pops.map((p, i) => {
        if (!p || now < p.until) return p;
        if (p.kind === 'snow') { s.hearts--; s.hurtAt = now; s.combo = 0; sfx.bad(); say2('☃️ Splat! A snowman hit you!'); s.fx.push({ i, t: now, txt: '−❤️' }); }
        return null;
      });
      if (now > s.nextPop) {
        const empty = s.pops.map((p, i) => (p ? -1 : i)).filter(i => i >= 0);
        if (empty.length) {
          const i = empty[Math.floor(Math.random() * empty.length)]; const r = Math.random();
          const kind = r < 0.08 ? 'gold' : r < 0.26 ? 'peng' : 'snow';
          const life = (kind === 'gold' ? 1100 : 2300 - speed * 900);
          s.pops[i] = { kind, born: now, until: now + life };
        }
        s.nextPop = now + 950 - speed * 450 + Math.random() * 300;
      }
      s.fx = s.fx.filter(f => now - f.t < 700);
      if (s.hearts <= 0 || s.left <= 0) { s.left = Math.max(0, s.left); end(); }
      force(x => x + 1);
    }, 100);
    return () => clearInterval(iv);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const s = S.current; const now = Date.now(); const hurt = now - s.hurtAt < 400;
  return (
    <div className={'fz-game fz-fort' + (hurt ? ' sf-hurt' : '')}>
      <style>{CSS}</style>
      <div className="fz-hud"><span>⏱️ {Math.ceil(Math.max(0, s.left) / 1000)}</span><span>⭐ {s.score}</span><span>{'❤️'.repeat(Math.max(0, s.hearts))}</span><span>❄️ × {s.ammo}</span>{s.combo > 1 && <span>🔥 ×{s.combo}</span>}</div>
      <p className="u-center u-small">Tap a snowman ☃️ to throw a snowball. ⭐ = +300. <b>Don’t hit the penguin 🐧!</b> <span lang="ja">雪だるまをタップ！ペンギンには当てないで！</span></p>
      <div className="sf-fort" role="group" aria-label="Igloo windows">
        {s.pops.map((p, i) => { const fx = s.fx.filter(f => f.i === i).slice(-1)[0]; const leaving = p && p.until - now < 450 && p.kind === 'snow';
          return (
            <button key={i} className="sf-win" onClick={() => throwAt(i)} disabled={phase !== 'play'} aria-label={'Window ' + (i + 1) + (p ? (p.kind === 'peng' ? ', penguin' : p.kind === 'gold' ? ', gold star' : ', snowman') : ', empty')}>
              <span className="sf-door" />
              {p && <span className={'sf-pop' + (leaving ? ' sf-angry' : '')}>{p.kind === 'snow' ? '☃️' : p.kind === 'gold' ? '🌟' : '🐧'}</span>}
              {s.throwAt === i && now - s.throwT < 300 && <span className="sf-ball">⚪</span>}
              {fx && <span className={'sf-fx' + (fx.txt.startsWith('+') ? ' good' : '')}>{fx.txt}</span>}
              <span className="sf-num">{i + 1}</span>
            </button>); })}
      </div>
      {s.msg && now - s.msgAt < 1800 && phase === 'play' && <p className="fz-msg u-center" aria-live="polite">{s.msg}</p>}
      {phase === 'play' && <div className="u-row">{s.ammo <= 0 && <button className="u-btn u-main" onClick={needAmmo}>❄️ Make snowballs</button>}<button className="u-btn" onClick={end}>🏁 Finish</button></div>}
      {phase === 'start' && <div className="u-start u-center"><p className="ps-big">❄️ Snowball Fort</p><p>Snowmen pop out of the igloo. Tap them fast! Out of snowballs? Answer a question to make more.</p><p lang="ja" className="u-small">雪だるまをすばやくタップ！雪玉がなくなったら問題に答えよう。</p><p className="u-small">Keys 1–6 work too.</p><button className="u-btn u-main" onClick={start}>▶ Start</button></div>}
      {phase === 'over' && <div className="u-start u-center"><p className="ps-big">{s.hearts <= 0 ? '☃️ Splat! Game over' : '⏱️ Time’s up!'}</p><p><b>⭐ {s.score}</b> points</p><div className="u-row"><button className="u-btn u-main" onClick={start}>🔁 Play again</button><button className="u-btn" onClick={() => hooks.done(s.score, stats.c, stats.a)}>🏁 Finish</button></div></div>}
      {q && <Gate q={q} title="❄️ Answer to make snowballs!" ja="正解すると雪玉が8こ！" onDone={gateDone} />}
    </div>
  );
}

const CSS = `
.fz-paint .ps-bar{ display:flex; height:12px; border-radius:99px; overflow:hidden; border:2px solid var(--u-line); margin:.3rem auto; max-width:700px; background:#F4F1EA; }
.fz-paint .ps-bar i{ display:block; height:100%; transition:width .3s; }
.fz-paint .ps-help{ margin:.2rem 0!important; }
.fz-paint .ps-play{ display:flex; flex-direction:column; align-items:center; }
.fz-paint .ps-wrap{ position:relative; width:min(100%, 700px); display:flex; justify-content:center; touch-action:none; user-select:none; margin:.3rem auto; }
.fz-paint .ps-canvas{ display:block; border:4px solid var(--u-line); border-radius:14px; box-shadow:0 5px 0 var(--u-shade); background:#F4F1EA; }
.fz-paint .ps-msg{ position:absolute; left:50%; top:.5rem; transform:translateX(-50%); margin:0!important; width:max-content; max-width:88%; padding:.2rem .6rem; border-radius:10px; background:rgba(255,255,255,.92); color:#16203F; border:2px solid #16203F; pointer-events:none; font-size:.9rem; animation:sg-in .25s; }
.fz-paint .ps-over{ position:absolute; inset:4px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.3rem; background:rgba(255,255,255,.9); border-radius:12px; text-align:center; padding:.6rem; color:#16203F; }
.fz-paint .ps-over p{ margin:.15rem 0!important; } .fz-paint .ps-rank{ list-style:none; padding:0; margin:.2rem 0; font-size:1.15rem; }
.ps-big{ font-family:var(--u-display); font-size:clamp(1.6rem,5vw,2.4rem); margin:.2rem 0!important; }
.fz-paint .ps-side{ display:flex; flex-direction:column; align-items:center; } .fz-paint .ps-side .fz-swpad{ margin:.3rem auto; }
@media (min-width:700px) and (min-aspect-ratio:5/4){ .fz-paint .ps-play{ flex-direction:row; justify-content:center; gap:1.2rem; } .fz-paint .ps-wrap{ width:auto; flex:0 1 auto; } }
.fz-fort .sf-fort{ display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(.5rem,2vw,1.1rem); max-width:640px; margin:.5rem auto; padding:clamp(.6rem,2vw,1.2rem); border-radius:26px 26px 14px 14px;
  background:linear-gradient(#EAF6FF,#CFE7FA); border:4px solid var(--u-line); box-shadow:0 6px 0 var(--u-shade); }
.fz-fort .sf-win{ all:unset; box-sizing:border-box; position:relative; aspect-ratio:1/1; cursor:pointer; border-radius:50% 50% 14px 14px; background:radial-gradient(circle at 50% 30%,#FFFFFF,#DDEEFB); border:3px solid #9CC3E6; overflow:hidden; -webkit-tap-highlight-color:transparent; touch-action:manipulation; }
.fz-fort .sf-win:active{ transform:scale(.97); } .fz-fort .sf-win:focus-visible{ outline:3px solid var(--u-ink); outline-offset:2px; }
.fz-fort .sf-door{ position:absolute; left:22%; right:22%; bottom:0; height:52%; border-radius:999px 999px 0 0; background:#24456B; }
.fz-fort .sf-pop{ position:absolute; left:50%; bottom:6%; transform:translateX(-50%); font-size:clamp(2.4rem,9vw,4rem); line-height:1; animation:sf-up .18s ease-out; }
.fz-fort .sf-pop.sf-angry{ animation:sf-wob .2s infinite; }
@keyframes sf-up{ from{ transform:translate(-50%,70%); } to{ transform:translate(-50%,0); } }
@keyframes sf-wob{ 0%,100%{ transform:translateX(-50%) rotate(-6deg); } 50%{ transform:translateX(-50%) rotate(6deg) scale(1.08); } }
.fz-fort .sf-ball{ position:absolute; left:50%; bottom:-10%; font-size:1.6rem; transform:translateX(-50%); animation:sf-throw .28s ease-out forwards; }
@keyframes sf-throw{ to{ bottom:40%; transform:translateX(-50%) scale(.6); opacity:.2; } }
.fz-fort .sf-fx{ position:absolute; left:50%; top:10%; transform:translateX(-50%); font-weight:800; font-size:1.3rem; color:#B3261E; animation:sf-rise .7s ease-out forwards; pointer-events:none; text-shadow:0 1px 0 #fff; }
.fz-fort .sf-fx.good{ color:#14532D; } @keyframes sf-rise{ to{ top:-10%; opacity:0; } }
.fz-fort .sf-num{ position:absolute; top:6%; left:8%; font-weight:800; font-size:.8rem; opacity:.45; color:#16203F; }
.fz-fort.sf-hurt .sf-fort{ animation:sf-shake .35s; box-shadow:0 0 0 6px rgba(229,72,77,.5); } @keyframes sf-shake{ 25%{ transform:translateX(-6px); } 75%{ transform:translateX(6px); } }

/* ===== Paint Splat v2 (2026-11): tilted 3D board, countdown, judge spin, podium ===== */
.fz-paint .ps-wrap{ perspective:1100px; }
.fz-paint .ps-canvas{ border:5px solid #1F2547; border-radius:20px; box-shadow:0 8px 0 rgba(31,37,71,.85), 0 22px 40px -14px rgba(31,37,71,.6); transition:transform 600ms cubic-bezier(.22,1,.36,1); transform-origin:50% 60%; }
.fz-paint .ps-canvas.ps-tilt{ transform:rotateX(18deg) translateY(-6px); }
.fz-paint .ps-canvas.ps-judge{ animation:psJudge 1.5s cubic-bezier(.22,1,.36,1) both; }
@keyframes psJudge{ 0%{ transform:rotateX(18deg); } 45%{ transform:rotateX(55deg) rotateZ(180deg) scale(.82); } 100%{ transform:rotateX(0) rotateZ(360deg) scale(1); } }
.fz-paint .ps-cd{ position:absolute; inset:0; display:grid; place-items:center; pointer-events:none; z-index:3; }
.fz-paint .ps-cd span{ font:900 clamp(3rem,13vw,7rem)/1 var(--u-display,"Fredoka",system-ui); color:#FF74A8; -webkit-text-stroke:4px #1F2547; paint-order:stroke fill; text-shadow:0 8px 0 #1F2547; animation:psCd 650ms cubic-bezier(.34,1.36,.64,1) both; }
@keyframes psCd{ 0%{ transform:scale(.2) rotate(-15deg); opacity:0; } 60%{ transform:scale(1.12) rotate(3deg); opacity:1; } 100%{ transform:scale(1) rotate(0); opacity:1; } }
.fz-paint .ps-urgent{ display:inline-block; color:#E5484D!important; animation:psBeat 1s ease-in-out infinite; }
@keyframes psBeat{ 50%{ transform:scale(1.15); } }
.fz-paint .ps-over{ background:linear-gradient(160deg,rgba(255,255,255,.88),rgba(255,236,246,.88)); -webkit-backdrop-filter:blur(5px); backdrop-filter:blur(5px); border-radius:16px; animation:psFade 600ms 900ms both; }
@keyframes psFade{ from{ opacity:0; } to{ opacity:1; } }
.fz-paint .ps-podium{ display:flex; align-items:flex-end; justify-content:center; gap:.4rem; margin:1.6rem 0 .3rem; }
.fz-paint .ps-pod{ position:relative; width:clamp(4.2rem,14vw,6rem); display:flex; flex-direction:column; align-items:center; justify-content:flex-end; gap:.15rem; padding-bottom:.4rem; border-radius:14px 14px 6px 6px;
  background:linear-gradient(var(--c), var(--d)); border:3px solid #1F2547; box-shadow:0 5px 0 #1F2547; color:#fff; transform-origin:50% 100%; animation:psRise 700ms cubic-bezier(.34,1.36,.64,1) both; }
.fz-paint .ps-pod.p1{ height:7.2rem; } .fz-paint .ps-pod.p2{ height:5.4rem; } .fz-paint .ps-pod.p3{ height:4.2rem; }
.fz-paint .ps-pod b{ font-size:1.05rem; text-shadow:0 2px 0 rgba(0,0,0,.3); } .fz-paint .ps-pod i{ font-style:normal; font-weight:900; font-size:1.5rem; text-shadow:0 2px 0 rgba(0,0,0,.3); }
.fz-paint .ps-ball{ position:absolute; top:-2.7rem; width:2.4rem; height:2.4rem; border-radius:50%; display:grid; place-items:center; font-size:1.15rem; border:3px solid #1F2547; animation:psHop 1s ease-in-out infinite; }
.fz-paint .ps-pod.p1 .ps-ball::after{ content:"👑"; position:absolute; top:-1.1rem; font-size:1rem; }
@keyframes psRise{ from{ transform:scaleY(0); } to{ transform:scaleY(1); } }
@keyframes psHop{ 50%{ transform:translateY(-6px); } }
.fz-paint .ps-rank{ font-size:.95rem!important; }
@media (prefers-reduced-motion:reduce){ .fz-paint .ps-canvas.ps-judge, .fz-paint .ps-cd span, .fz-paint .ps-urgent, .fz-paint .ps-pod, .fz-paint .ps-ball{ animation:none!important; } .fz-paint .ps-canvas.ps-tilt{ transform:none; } }
`;
