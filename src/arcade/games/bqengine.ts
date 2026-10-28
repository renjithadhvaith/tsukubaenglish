// @ts-nocheck -- checked by Learning Hub tests (Node bot on thousands of worlds); pure game engine
/* 🧱 Block Quest engine (pure, no React, no DOM). Our own game, in the spirit of block-building games; nothing copied.
   World: side view, 16 × 10 tiles. Goals take turns: ⭐ climb to the star · 💎 find 3 gems · 🌉 cross the gap.
   Like real block games, most blocks stay where they are when you dig under them (they "float"), BUT:
     🟨 sand falls down when there is nothing under it,
     🌳 a tree whose trunk is cut falls apart: the logs go into your bag ("Timber!") and the leaves fade away,
        sometimes dropping a 🍎 apple (+1 block, +20 points).
   ✨ gold ore (3 hits) = +30 points. 💎 gem ore (3 hits) counts for the gem goal. */

export const BW = 16, BH = 10, BQ_TIME = 90, SUPER_MS = 20000;
/* tiles: 0 air · 1 grass · 2 dirt · 3 stone · 4 wood · 5 leaves · 6 gem ore · 7 your block · 8 bedrock · 9 sand · 10 gold ore · 11 water · 12 lava */
export const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, WOOD = 4, LEAF = 5, GEM = 6, BLOCK = 7, ROCK = 8, SAND = 9, GOLD = 10, WATER = 11, LAVA = 12;
const HITS = [0, 1, 1, 2, 2, 1, 3, 1, 99, 1, 3, 99, 99];
/* Stage 2 (2026-10-28): 🏠 house goal (fill the dotted outline with your blocks), 🌙 night worlds with 🟢 slimes
   (walk into a slime = bonk it, +20; a slime that bumps you takes 2 blocks), 💧 water (not solid: you sink slowly,
   ⬆️ swims up, building over water works), 🔥 lava in some gem worlds (falling in = back to the start, −2 blocks;
   a block put on lava covers it). */
export const GOALS = ['star', 'gems', 'bridge', 'house'] as const;
export type Slime = { x: number; y: number; d: number };
export const fluid = (v: number) => v === WATER || v === LAVA;
export type P = [number, number];
export type BqItem = { x: number; y: number; k: string };
export type BQ = { air?: number; t: number[][]; hp: number[][]; x: number; y: number; face: number; inv: number; gems: number; need: number;
  goal: string; star: P | null; chests: P[]; level: number; superTil: number; ver: number; items: BqItem[]; opened: number;
  house?: P[]; night?: boolean; slimes?: Slime[]; sink?: boolean };

const rnd = (n: number) => Math.floor(Math.random() * n);
export const solid = (s: BQ, x: number, y: number) => x < 0 || x >= BW || y >= BH || (y >= 0 && s.t[y][x] !== AIR && !fluid(s.t[y][x]));

/** a fresh world for level n (goal type takes turns) */
export function bqNew(level: number, goal?: string, night?: boolean): BQ {
  const g = goal || GOALS[level % GOALS.length];
  const t = Array.from({ length: BH }, () => Array(BW).fill(AIR));
  const top: number[] = []; let h = 6;
  for (let x = 0; x < BW; x++) { if (x > 2 && Math.random() < 0.45) h = Math.max(5, Math.min(7, h + (Math.random() < 0.5 ? -1 : 1))); top.push(h); }
  if (g === 'star') for (let x = 12; x < BW; x++) top[x] = 2 + (x === 12 ? 1 : 0); // a tall cliff on the right
  if (g === 'bridge') { const a = 5 + rnd(2); for (let x = a; x < a + 4; x++) top[x] = 9; } // a deep gap
  let hx = -1; if (g === 'house') { hx = 5 + rnd(4); const hh = top[hx]; for (let x = hx - 1; x <= hx + 3; x++) top[x] = hh; } // a flat plot
  for (let x = 0; x < BW; x++) for (let y = top[x]; y < BH; y++) t[y][x] = y === BH - 1 ? ROCK : y === top[x] ? GRASS : y <= top[x] + 1 ? DIRT : STONE;
  // 🟨 one small sand patch on the surface (it falls when you dig under it)
  if (Math.random() < 0.85) for (let k = 0; k < 20; k++) {
    const x0 = 2 + rnd(8), w = 2 + rnd(2); let ok = x0 + w <= 12 && (hx < 0 || x0 + w < hx - 1 || x0 > hx + 4);
    for (let x = x0; ok && x < x0 + w; x++) if (top[x] >= 8) ok = false;
    if (!ok) continue;
    for (let x = x0; x < x0 + w; x++) { t[top[x]][x] = SAND; if (top[x] + 1 < BH - 1) t[top[x] + 1][x] = SAND; }
    break;
  }
  // trees on flat ground (not at the start, not on the cliff, not on sand)
  for (let k = 0, n = 0; k < 20 && n < 2; k++) {
    const x = 3 + rnd(8), y = top[x] - 1; if (top[x] >= 9 || y < 3 || t[y][x] !== AIR || t[top[x]][x] !== GRASS || (hx >= 0 && x >= hx - 2 && x <= hx + 4)) continue;
    t[y][x] = WOOD; t[y - 1][x] = WOOD; [[x - 1, y - 2], [x, y - 2], [x + 1, y - 2], [x, y - 3]].forEach(([a, b]) => { if (a >= 0 && a < BW && b >= 0 && t[b][a] === AIR) t[b][a] = LEAF; }); n++;
  }
  // ✨ two gold ores in the stone
  for (let k = 0, n = 0; k < 80 && n < 2; k++) { const x = 1 + rnd(BW - 2), y = 6 + rnd(3); if (t[y][x] === STONE) { t[y][x] = GOLD; n++; } }
  const hp = Array.from({ length: BH }, () => Array(BW).fill(0));
  const s: BQ = { t, hp, x: 1, y: top[1] - 1, face: 1, inv: 3, gems: 0, need: g === 'gems' ? 3 : 0, goal: g, star: null, chests: [], level, superTil: 0, ver: 1, items: [], opened: 0 };
  if (g === 'gems') { // 3 gems deep in the stone, apart from each other
    let n = 0; for (let k = 0; k < 200 && n < 3; k++) { const x = 3 + rnd(BW - 4), y = 7 + rnd(2); if (t[y][x] === STONE && ![-1, 0, 1].some(d => t[y][x + d] === GEM)) { t[y][x] = GEM; n++; } }
    s.need = n;
    // 🔥 sometimes a little lava at the bottom, never under or next to a gem
    if (Math.random() < 0.5) for (let k = 0, m = 0; k < 60 && m < 3; k++) { const x = 2 + rnd(BW - 3), y = 8; if (t[y][x] === STONE && ![-1, 0, 1].some(d => t[7][x + d] === GEM || t[8][x + d] === GEM)) { t[y][x] = LAVA; m++; } }
  } else if (g === 'house') { const gy = top[hx]; s.house = [[hx, gy - 1], [hx + 1, gy - 1], [hx + 2, gy - 1], [hx, gy - 2], [hx + 1, gy - 2], [hx + 2, gy - 2], [hx + 1, gy - 3]]; s.inv = 8; } // 7 blocks for the house + 1
  else { const sx = BW - 2; s.star = [sx, top[sx] - 1]; }
  // 💧 a bridge gap is sometimes full of water at the bottom (swim with ⬆️)
  if (g === 'bridge' && Math.random() < 0.5) for (let x = 0; x < BW; x++) if (top[x] === 9) { t[7][x] = WATER; t[8][x] = WATER; }
  // 2 ❓ chests standing on the ground
  for (let k = 0; k < 60 && s.chests.length < 2; k++) {
    const x = 3 + rnd(BW - 5); const y = top[x] - 1;
    if (top[x] >= 9 || y < 0 || t[y][x] !== AIR || (s.star && s.star[0] === x) || (hx >= 0 && x >= hx - 1 && x <= hx + 3) || s.chests.some(c => Math.abs(c[0] - x) < 3)) continue;
    s.chests.push([x, y]);
  }
  // 🌙 night: two slimes on the ground, away from the start
  if (night) { s.night = true; s.slimes = []; for (let k = 0; k < 40 && s.slimes.length < 2; k++) { const x = 7 + rnd(BW - 8); if (top[x] >= 9 || s.slimes.some(m => Math.abs(m.x - x) < 3)) continue; s.slimes.push({ x, y: top[x] - 1, d: Math.random() < 0.5 ? -1 : 1 }); } }
  return s;
}

/** 🎓 the fixed practice world used by "Learn to play" */
export function bqTutorial(): BQ {
  const top = [6, 6, 6, 6, 4, 4, 4, 4, 9, 9, 9, 4, 4, 4, 4, 4];
  const t = Array.from({ length: BH }, () => Array(BW).fill(AIR));
  for (let x = 0; x < BW; x++) for (let y = top[x]; y < BH; y++) t[y][x] = y === BH - 1 ? ROCK : y === top[x] ? GRASS : y <= top[x] + 1 ? DIRT : STONE;
  const hp = Array.from({ length: BH }, () => Array(BW).fill(0));
  return { t, hp, x: 1, y: 5, face: 1, inv: 6, gems: 0, need: 0, goal: 'tut', star: [14, 3], chests: [[12, 3]], level: 0, superTil: 0, ver: 1, items: [], opened: 0 };
}

function hit(s: BQ, x: number, y: number, now: number): string {
  if (x < 0 || x >= BW || y < 0 || y >= BH) return '';
  const v = s.t[y][x]; if (v === AIR || fluid(v)) return ''; if (v === ROCK) return 'rock';
  s.hp[y][x]++; if (now >= s.superTil && s.hp[y][x] < HITS[v]) { s.ver++; return 'hit'; }
  s.t[y][x] = AIR; s.hp[y][x] = 0; s.ver++;
  if (v === GEM) { s.gems++; return 'gem'; }
  s.inv = Math.min(99, s.inv + 1);
  return v === GOLD ? 'gold' : v === WOOD ? 'log' : 'dig';
}
/** one action: L R (walk / step up / dig the wall), D dig down, U build up, B build forward, Dig dig in front. Returns what happened. */
export function bqAct(s: BQ, a: string, now = 0): string {
  const { x, y } = s;
  if (a === 'L' || a === 'R') {
    const d = a === 'L' ? -1 : 1; s.face = d; const nx = x + d;
    if (nx < 0 || nx >= BW) return '';
    const si = s.slimes ? s.slimes.findIndex(m => m.x === nx && m.y === y) : -1;
    if (si >= 0) { s.slimes!.splice(si, 1); return 'bonk'; } // 🟢 walk into a slime = bonk it
    if (!solid(s, nx, y)) { s.x = nx; return 'walk'; }
    if (!solid(s, nx, y - 1) && !solid(s, x, y - 1) && y - 1 >= 0) { s.x = nx; s.y = y - 1; return 'step'; }
    if (solid(s, nx, y - 1) && y - 1 >= 0 && !solid(s, x, y - 1)) return hit(s, nx, y - 1, now) || 'bump'; // head-height block first
    return hit(s, nx, y, now) || 'bump';
  }
  if (a === 'D') return hit(s, x, y + 1, now);
  if (a === 'Dig') { // dig in front (foot level, then head level)
    const nx = x + s.face; if (solid(s, nx, y) && nx >= 0 && nx < BW) return hit(s, nx, y, now); if (y > 0 && solid(s, nx, y - 1) && nx >= 0 && nx < BW) return hit(s, nx, y - 1, now); return '';
  }
  if (a === 'U') {
    if (y - 1 >= 0 && solid(s, x, y - 1)) return hit(s, x, y - 1, now); // a ceiling: ⬆️ digs it
    if (s.t[y][x] === WATER && !solid(s, x, y + 1) && y - 1 >= 0) { s.y = y - 1; return 'swim'; } // 💧 swim up
    if (s.inv <= 0) return 'nobag'; if (!solid(s, x, y + 1) || y - 1 < 0) return '';
    s.t[y][x] = BLOCK; s.y = y - 1; s.inv--; s.ver++; return 'build';
  }
  if (a === 'B') {
    if (s.inv <= 0) return 'nobag'; const nx = x + s.face; if (nx < 0 || nx >= BW) return '';
    const onChest = (cx: number, cy: number) => s.chests.some(c => c[0] === cx && c[1] === cy) || (s.star && s.star[0] === cx && s.star[1] === cy);
    let ty = -1; if (!solid(s, nx, y) && !solid(s, nx, y + 1) && y + 1 < BH) ty = y + 1; else if (!solid(s, nx, y)) ty = y;
    if (ty < 0 || onChest(nx, ty)) return '';
    s.t[ty][nx] = BLOCK; s.inv--; s.ver++; return 'build';
  }
  return '';
}
/** gravity for the player: one tile per call. true = fell */
export function bqFall(s: BQ): boolean {
  if (solid(s, s.x, s.y + 1)) return false;
  if (s.y >= 0 && s.t[s.y][s.x] === WATER) { s.sink = !s.sink; if (s.sink) return false; } // 💧 sink at half speed
  s.y++; return true;
}
/** 🔥 lava: back to the start with 2 blocks less. true = it happened */
export function bqLava(s: BQ): boolean {
  if (s.y < 0 || s.y >= BH || s.t[s.y][s.x] !== LAVA) return false;
  home(s); return true;
}
/** back to the start column with 2 blocks less (lava, or out of air) */
function home(s: BQ) {
  let y = 0; while (y < BH - 1 && !solid(s, 1, y + 1)) y++;
  while (y > 0 && solid(s, 1, y)) y--;
  s.x = 1; s.y = y; s.face = 1; s.inv = Math.max(0, s.inv - 2); s.air = AIR_MAX;
}
/** 🫧 air under water (like real block games): one bubble less per call (the game calls it every 0.7 s, 10 bubbles ≈ 7 s).
    Head out of the water = full air again. No air left = back to the start, −2 blocks. Returns 'low' (3 or less), 'drown' or ''. */
export const AIR_MAX = 10;
export const underWater = (s: BQ) => s.y >= 0 && s.y < BH && s.t[s.y][s.x] === WATER;
export function bqAir(s: BQ): string {
  if (!underWater(s)) { s.air = AIR_MAX; return ''; }
  s.air = (s.air ?? AIR_MAX) - 1;
  if (s.air <= 0) { home(s); return 'drown'; }
  return s.air <= 3 ? 'low' : '';
}
/** 🟢 slimes hop one tile: towards you when near, else wander. Returns 'hurt' when one bumps into you. */
export function bqSlimes(s: BQ): string {
  if (!s.slimes || !s.slimes.length) return '';
  let r = '';
  s.slimes = s.slimes.filter(m => {
    if (!solid(s, m.x, m.y + 1)) { m.y++; } else {
      if (Math.abs(s.x - m.x) <= 5 && Math.abs(s.y - m.y) <= 2 && s.x !== m.x) m.d = s.x > m.x ? 1 : -1;
      const nx = m.x + m.d;
      if (nx < 0 || nx >= BW) m.d = -m.d;
      else if (!solid(s, nx, m.y)) m.x = nx;
      else if (m.y > 0 && !solid(s, nx, m.y - 1) && !solid(s, m.x, m.y - 1)) { m.x = nx; m.y--; }
      else m.d = -m.d;
    }
    if (m.y >= BH || (m.y >= 0 && s.t[m.y][m.x] === LAVA)) return false;
    if (m.x === s.x && m.y === s.y) { r = 'hurt'; s.inv = Math.max(0, s.inv - 2); const bx = m.x - 2 * (m.d || 1); if (bx >= 0 && bx < BW && !solid(s, bx, m.y)) m.x = bx; m.d = -m.d; }
    return true;
  });
  return r;
}

const taken = (s: BQ, x: number, y: number) => (s.x === x && s.y === y) || s.chests.some(c => c[0] === x && c[1] === y) || (!!s.star && s.star[0] === x && s.star[1] === y);
/** 🟨 sand falls one tile per call (it stops on top of the player, a chest or the star). true = something moved */
export function bqSand(s: BQ): boolean {
  let moved = false;
  for (let y = BH - 2; y >= 0; y--) for (let x = 0; x < BW; x++)
    if (s.t[y][x] === SAND && (s.t[y + 1][x] === AIR || s.t[y + 1][x] === WATER) && !taken(s, x, y + 1)) { s.t[y + 1][x] = SAND; s.t[y][x] = AIR; s.hp[y][x] = 0; s.hp[y + 1][x] = 0; moved = true; }
  if (moved) s.ver++;
  return moved;
}
/** 🌳 trees: a log with nothing under it breaks (→ bag), then leaves far from any log fade one by one.
    Returns what broke, or null when every tree is fine. */
export function bqTree(s: BQ): { k: 'log' | 'leaf'; x: number; y: number } | null {
  for (let y = BH - 2; y >= 0; y--) for (let x = 0; x < BW; x++) {
    if (s.t[y][x] !== WOOD) continue; const b = s.t[y + 1][x];
    if (b === AIR || b === LEAF) { s.t[y][x] = AIR; s.hp[y][x] = 0; s.inv = Math.min(99, s.inv + 1); s.ver++; return { k: 'log', x, y }; }
  }
  const near = new Set<number>(); const q: number[][] = [];
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.t[y][x] === WOOD) { near.add(y * BW + x); q.push([x, y, 0]); }
  while (q.length) {
    const [x, y, d] = q.shift()!; if (d >= 3) continue;
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && a < BW && b >= 0 && b < BH && s.t[b][a] === LEAF && !near.has(b * BW + a)) { near.add(b * BW + a); q.push([a, b, d + 1]); }
  }
  const lost: P[] = []; for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.t[y][x] === LEAF && !near.has(y * BW + x)) lost.push([x, y]);
  if (!lost.length) return null;
  const [x, y] = lost[rnd(lost.length)]; s.t[y][x] = AIR; s.hp[y][x] = 0; s.ver++;
  if (Math.random() < 0.3) s.items.push({ x, y, k: 'apple' });
  return { k: 'leaf', x, y };
}
/** 🍎 items fall like the player; if sand lands on one, it pops up. Returns the items picked up this call. */
export function bqItems(s: BQ): BqItem[] {
  const got: BqItem[] = [];
  s.items = s.items.filter(it => {
    if (it.y >= 0 && it.y < BH && s.t[it.y][it.x] !== AIR) it.y--;
    else if (!solid(s, it.x, it.y + 1)) it.y++;
    if (it.y < 0 || it.y >= BH) return false;
    if (it.x === s.x && it.y === s.y) { got.push(it); return false; }
    return true;
  });
  return got;
}
export const houseLeft = (s: BQ): P[] => (s.house || []).filter(([x, y]) => s.t[y][x] !== BLOCK);
export function bqDone(s: BQ): boolean { return s.goal === 'gems' ? s.gems >= s.need : s.goal === 'house' ? !!s.house && houseLeft(s).length === 0 : !!s.star && s.x === s.star[0] && s.y === s.star[1]; }

export const BQ_TXT: Record<string, [string, string]> = {
  star: ['⭐ Climb to the star!', '⭐ ほしまでのぼろう！'], gems: ['💎 Find 3 gems in the stone!', '💎 石の中の宝石を3つさがそう！'], bridge: ['🌉 Cross the gap to the star!', '🌉 あなをこえてほしへ！'],
  house: ['🏠 Build a house on the dotted lines!', '🏠 点線の上にブロックで家をたてよう！'],
  tut: ['🎓 Learn to play', '🎓 あそびかたをおぼえよう'],
};

/* ---------- 💡 hints: what to press now, and why (English + Japanese) ---------- */
export type Hint = { k: string; en: string; ja: string; at?: P };
/** true if walking into column x (at your height) would drop you into 🔥 lava */
export function lavaAhead(s: BQ, x: number): boolean {
  if (x < 0 || x >= BW || solid(s, x, s.y)) return false;
  for (let y = s.y; y < BH; y++) { const v = s.t[y][x]; if (v === LAVA) return true; if (solid(s, x, y)) return false; }
  return false;
}
function lavaHint(s: BQ, d: number): Hint {
  if (s.inv <= 0) return gather({ ...s, face: -d } as BQ);
  if (s.face !== d) return { k: d > 0 ? 'R' : 'L', en: '🔥 Lava!', ja: '🔥 マグマ！' };
  return { k: 'B', en: '🔥 Lava in front! Press 🧱 Build to cover it with a block, then walk on.', ja: '🔥 前にマグマ！🧱 Build でブロックをのせてふさごう。', at: [s.x + d, s.y + 1] };
}
/** a hint for going sideways to column tx (used by the goals and the tutorial) */
export function bqWayTo(s: BQ, tx: number): Hint {
  const d = tx > s.x ? 1 : -1; const go = d > 0 ? 'R' : 'L'; const ar = d > 0 ? '➡️' : '⬅️'; const ax = s.x + d;
  if (s.x === tx) return { k: '', en: '', ja: '' };
  if (lavaAhead(s, ax)) return lavaHint(s, d);
  const goodAt = (x: number, y: number) => s.chests.some(c => c[0] === x && c[1] === y) || (!!s.star && s.star[0] === x && s.star[1] === y);
  // a real hole = 2 or more blocks deep (a 1-block dip: just walk down and up again); a ❓ chest or the ⭐ below is never a hole
  if (!solid(s, ax, s.y) && !solid(s, ax, s.y + 1) && s.y + 1 < BH && !goodAt(ax, s.y + 1) && (s.y + 2 >= BH || !solid(s, ax, s.y + 2)) && !goodAt(ax, s.y + 2)) {
    if (s.inv <= 0) return { k: 'D', en: '🎒 No blocks for a bridge. ⬇️ Dig down (or walk into a wall) to get blocks first.', ja: '🎒 ブロックがないよ。⬇️ で下をほってブロックをあつめよう。' };
    if (s.face !== d) return { k: go, en: `A hole! First face it: press ${ar} once.`, ja: `あながあるよ。まず ${ar} であなのほうを向こう。` };
    return { k: 'B', en: `🕳️ A hole! Press 🧱 Build: a block goes in front of you (a bridge). Then walk ${ar} onto it.`, ja: `🕳️ あな！🧱 Build で前にブロックをおいて、はしを作ろう。それから ${ar} でわたろう。`, at: [ax, s.y + 1] };
  }
  if (solid(s, ax, s.y) && solid(s, ax, s.y - 1)) {
    if (s.inv >= 2 && !solid(s, s.x, s.y - 1)) return { k: 'U', en: `🧗 A tall wall! Press ⬆️ Build up: you jump and put a block under your feet. Then ${ar}.`, ja: `🧗 高いかべ！⬆️ でジャンプして足もとにブロックをおこう。それから ${ar}。` };
    return { k: go, en: `${ar} Walk into the wall to dig through it (you get blocks!).`, ja: `${ar} かべに向かってあるくと、ほれるよ（ブロックがもらえる！）。` };
  }
  return { k: go, en: `${ar} Walk on! You step up one block by yourself.`, ja: `${ar} すすもう！1だんなら自分でのぼれるよ。` };
}
/** a hint, but never "build" with an empty bag (then it says how to get blocks) */
export function bqHint(s: BQ): Hint {
  let h = hintRaw(s);
  if (underWater(s)) { // 💧 under water: air first
    if ((s.air ?? AIR_MAX) <= 4) return { k: 'U', en: '🫧 Your air is running out! Press ⬆️ to swim up to the top and breathe.', ja: '🫧 いきがつづかない！⬆️ で上までおよいで、いきをすおう。' };
    h = { ...h, en: '💧 Under water: watch your 🫧 air! ' + h.en, ja: '💧 水の中：🫧 いきに気をつけて！' + h.ja };
  }
  if (s.inv <= 0 && (h.k === 'B' || (h.k === 'U' && !solid(s, s.x, s.y - 1)))) h = gather(s);
  // 🏠 a hint may never break a house block: try the other buttons instead
  if (s.house && h.k && breaksHouse(s, h.k)) {
    for (const k of ['R', 'L', 'D', 'U']) if (!breaksHouse(s, k) && !(s.inv <= 0 && k === 'U' && !solid(s, s.x, s.y - 1))) {
      const ar: Record<string, string> = { R: '➡️', L: '⬅️', D: '⬇️', U: '⬆️' };
      return { k, en: `${ar[k]} Careful, don’t break your house! Press ${ar[k]} instead.`, ja: `${ar[k]} 家をこわさないように、${ar[k]} をおそう。` };
    }
  }
  return h;
}
function breaksHouse(s: BQ, k: string): boolean {
  const c: BQ = { ...s, t: s.t.map(r => r.slice()), hp: s.hp.map(r => r.slice()), slimes: [], items: [], chests: s.chests.slice() };
  const before = houseLeft(c).length; c.superTil = Date.now() + 99999; bqAct(c, k, Date.now()); return houseLeft(c).length > before;
}
function hintRaw(s: BQ): Hint {
  if (s.goal === 'gems') {
    let b: number[] | null = null;
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.t[y][x] === GEM) { const d = Math.abs(x - s.x) + Math.abs(y - s.y); if (!b || d < b[2]) b = [x, y, d]; }
    if (!b) return { k: '', en: '', ja: '' };
    const lavaUnder = (s.y + 1 < BH && s.t[s.y + 1][s.x] === LAVA) || (s.y + 2 < BH && s.t[s.y + 2][s.x] === LAVA);
    if (lavaUnder) { const d = b[0] >= s.x ? 1 : -1; return { k: d > 0 ? 'R' : 'L', en: `🔥 Lava under here! Don’t dig down. Walk ${d > 0 ? '➡️' : '⬅️'} first.`, ja: '🔥 下はマグマ！ここはほらないで。まず横へあるこう。' }; }
    if (b[1] > s.y && Math.abs(b[0] - s.x) <= 0) return { k: 'D', en: '⬇️ Dig down! A 💎 is under you, in the grey stone.', ja: '⬇️ 下をほろう！💎は下の石の中だよ。', at: [b[0], b[1]] };
    if (b[1] > s.y + 1 && s.y < 6) return { k: 'D', en: '⬇️ Gems are deep in the grey stone. Dig down first.', ja: '⬇️ 宝石は下のほうの石の中。まず下をほろう。' };
    const ar = b[0] > s.x ? '➡️' : '⬅️';
    if (b[0] !== s.x && lavaAhead(s, s.x + (b[0] > s.x ? 1 : -1))) return lavaHint(s, b[0] > s.x ? 1 : -1);
    if (b[1] < s.y) return { k: 'U', en: '⬆️ The 💎 is above you: ⬆️ digs the block over your head.', ja: '⬆️ 💎は上！⬆️ で頭の上をほろう。', at: [b[0], b[1]] };
    return { k: b[0] > s.x ? 'R' : 'L', en: `${ar} The 💎 is that way. Walk into the stone to dig it (3 hits).`, ja: `${ar} 💎はあっち。石に向かってあるくとほれるよ（3回）。`, at: [b[0], b[1]] };
  }
  if (s.goal === 'house') return houseHint(s);
  if (!s.star) return { k: '', en: '', ja: '' };
  const [tx, ty] = s.star;
  if (s.x === tx) return ty < s.y ? { k: 'U', en: '⬆️ The ⭐ is right above you: build up!', ja: '⬆️ ⭐はま上！ブロックをつもう！' } : { k: 'D', en: '⬇️ Go down to the ⭐.', ja: '⬇️ ⭐まで下りよう。' };
  const w = bqWayTo(s, tx); return w;
}

/* 🏠 house hints. The house is 3 columns (2 · 3 · 2 blocks high), built left → right, each column with ⬆️ Build up:
   stand on the lowest dotted spot of the column and press ⬆️ until the column is full. Walking off the top of a full
   column drops you into the next one. (bqHint never lets a hint break a house block.) */
function houseHint(s: BQ): Hint {
  const left = houseLeft(s); if (!left.length) return { k: '', en: '', ja: '' };
  if (s.inv <= 0) { const hx = s.house![0][0];
    if (s.x >= hx - 1 && s.x <= hx + 3) { const d = s.x <= hx + 1 ? -1 : 1; return { k: d < 0 ? 'L' : 'R', en: `🎒 No blocks left. ${d < 0 ? '⬅️' : '➡️'} Walk away from your house first, then dig ⬇️ to get more.`, ja: '🎒 ブロックがない。まず家からはなれて、⬇️ でほろう。' }; }
    return gather(s); }
  const hx = s.house![0][0];
  let c = -1, ty = -1;
  for (const cx of [hx, hx + 1, hx + 2]) { const e = left.filter(p => p[0] === cx).sort((a, b) => b[1] - a[1]); if (e.length) { c = cx; ty = e[0][1]; break; } }
  const n = left.filter(p => p[0] === c).length;
  if (s.x === c) {
    if (s.y >= ty && solid(s, s.x, s.y + 1)) return { k: 'U', en: n > 1 ? `⬆️ Press ⬆️ Build up ${n} times: it fills this column of dotted spots.` : '⬆️ Press ⬆️ Build up: it puts a block right here.', ja: `⬆️ ⬆️ を${n}回おして、このれつの点線をうめよう。`, at: [c, ty] };
    if (s.y < ty) return { k: s.x <= hx + 1 ? 'L' : 'R', en: 'Step off to the side, then come back down to the dotted spots.', ja: '横におりて、点線の所へもどろう。' };
  }
  const d = c > s.x ? 1 : -1, nx = s.x + d, ar = d > 0 ? '➡️' : '⬅️';
  if (Math.abs(c - s.x) === 1) {
    if (!solid(s, nx, s.y)) return { k: d > 0 ? 'R' : 'L', en: `${ar} Walk ${ar} into the dotted column (you drop down onto the lowest spot).`, ja: `${ar} 点線のれつへすすもう（下までおりるよ）。`, at: [c, ty] };
    return { k: 'U', en: '⬆️ Build up first, then walk over to the dotted column.', ja: '⬆️ まずブロックをつんでから、点線のれつへ。', at: [c, ty] };
  }
  const hbk = (x: number, y: number) => s.house!.some(p => p[0] === x && p[1] === y) && solid(s, x, y);
  if (hbk(nx, s.y) || (solid(s, nx, s.y) && hbk(nx, s.y - 1))) return { k: 'U', en: '⬆️ Your house is in the way: build up and walk over it (don’t break it!).', ja: '⬆️ 家がじゃま。ブロックをつんで上をこえよう（こわさないでね）。' };
  const w = bqWayTo(s, c);
  return { ...w, en: w.k === 'R' || w.k === 'L' ? `${ar} Walk to the 🏠 dotted lines.` : w.en, ja: w.k === 'R' || w.k === 'L' ? '🏠 点線のところまであるこう。' : w.ja, at: [c, ty] };
}

/** 🎒 how to get blocks: walk into a wall (digs it, no block used), else dig down. Never digs the house. */
export function gather(s: BQ): Hint {
  const f = s.face, fx = s.x + f; const hs = (x: number, y: number) => (s.house || []).some(c => c[0] === x && c[1] === y);
  const can = (x: number, y: number) => y >= 0 && y < BH && x >= 0 && x < BW && solid(s, x, y) && s.t[y][x] !== ROCK && !hs(x, y);
  const lavaBelow = s.y + 2 < BH && s.t[s.y + 2][s.x] === LAVA;
  if (can(s.x, s.y + 1) && !lavaBelow && s.t[s.y + 1][s.x] !== BLOCK) return { k: 'D', en: '🎒 No blocks left. ⬇️ Dig down to get more.', ja: '🎒 ブロックがない。⬇️ でほってあつめよう。' };
  // ⛏️ Dig takes the block in front of you even where walking would just step up
  if (can(fx, s.y) || (!solid(s, fx, s.y) && can(fx, s.y - 1))) return { k: 'Dig', en: '⛏️ Press ⛏️ Dig: it digs the block in front of you. Every block goes in your 🎒 bag.', ja: '⛏️ Dig で前のブロックをほろう。ブロックは🎒に入るよ。' };
  // walking only digs when you can't simply step up
  const digs = solid(s, fx, s.y) && (solid(s, fx, s.y - 1) || solid(s, s.x, s.y - 1));
  if ((digs && can(fx, s.y)) || (solid(s, fx, s.y - 1) && !solid(s, s.x, s.y - 1) && can(fx, s.y - 1))) return { k: f > 0 ? 'R' : 'L', en: `⛏️ Walk ${f > 0 ? '➡️' : '⬅️'} into the wall to dig it. Every block goes in your 🎒 bag.`, ja: '⛏️ かべに向かってあるくとほれるよ。ブロックは🎒に入る。' };
  if (can(s.x, s.y + 1) && !lavaBelow) return { k: 'D', en: '🎒 No blocks left. ⬇️ Dig down to get more.', ja: '🎒 ブロックがない。⬇️ でほってあつめよう。' };
  return { k: f > 0 ? 'R' : 'L', en: '🎒 No blocks left. Walk to the ground and dig.', ja: '🎒 ブロックがない。地面まであるいてほろう。' };
}
