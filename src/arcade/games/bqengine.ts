// @ts-nocheck -- checked by Learning Hub tests (Node bot on thousands of worlds); pure game engine
/* 🧱 Block Quest engine (pure, no React, no DOM). Our own game, in the spirit of block-building games; nothing copied.
   World: side view, 16 × 10 tiles. Goals take turns: ⭐ climb to the star · 💎 find 3 gems · 🌉 cross the gap.
   Like real block games, most blocks stay where they are when you dig under them (they "float"), BUT:
     🟨 sand falls down when there is nothing under it,
     🌳 a tree whose trunk is cut falls apart: the logs go into your bag ("Timber!") and the leaves fade away,
        sometimes dropping a 🍎 apple (+1 block, +20 points).
   ✨ gold ore (3 hits) = +30 points. 💎 gem ore (3 hits) counts for the gem goal. */

export const BW = 16, BH = 10, BQ_TIME = 90, SUPER_MS = 20000;
/* tiles: 0 air · 1 grass · 2 dirt · 3 stone · 4 wood · 5 leaves · 6 gem ore · 7 your block · 8 bedrock · 9 sand · 10 gold ore */
export const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, WOOD = 4, LEAF = 5, GEM = 6, BLOCK = 7, ROCK = 8, SAND = 9, GOLD = 10;
const HITS = [0, 1, 1, 2, 2, 1, 3, 1, 99, 1, 3];
export const GOALS = ['star', 'gems', 'bridge'] as const;
export type P = [number, number];
export type BqItem = { x: number; y: number; k: string };
export type BQ = { t: number[][]; hp: number[][]; x: number; y: number; face: number; inv: number; gems: number; need: number;
  goal: string; star: P | null; chests: P[]; level: number; superTil: number; ver: number; items: BqItem[]; opened: number };

const rnd = (n: number) => Math.floor(Math.random() * n);
export const solid = (s: BQ, x: number, y: number) => x < 0 || x >= BW || y >= BH || (y >= 0 && s.t[y][x] !== AIR);

/** a fresh world for level n (goal type takes turns) */
export function bqNew(level: number, goal?: string): BQ {
  const g = goal || GOALS[level % 3];
  const t = Array.from({ length: BH }, () => Array(BW).fill(AIR));
  const top: number[] = []; let h = 6;
  for (let x = 0; x < BW; x++) { if (x > 2 && Math.random() < 0.45) h = Math.max(5, Math.min(7, h + (Math.random() < 0.5 ? -1 : 1))); top.push(h); }
  if (g === 'star') for (let x = 12; x < BW; x++) top[x] = 2 + (x === 12 ? 1 : 0); // a tall cliff on the right
  if (g === 'bridge') { const a = 5 + rnd(2); for (let x = a; x < a + 4; x++) top[x] = 9; } // a deep gap
  for (let x = 0; x < BW; x++) for (let y = top[x]; y < BH; y++) t[y][x] = y === BH - 1 ? ROCK : y === top[x] ? GRASS : y <= top[x] + 1 ? DIRT : STONE;
  // 🟨 one small sand patch on the surface (it falls when you dig under it)
  if (Math.random() < 0.85) for (let k = 0; k < 20; k++) {
    const x0 = 2 + rnd(8), w = 2 + rnd(2); let ok = x0 + w <= 12;
    for (let x = x0; ok && x < x0 + w; x++) if (top[x] >= 8) ok = false;
    if (!ok) continue;
    for (let x = x0; x < x0 + w; x++) { t[top[x]][x] = SAND; if (top[x] + 1 < BH - 1) t[top[x] + 1][x] = SAND; }
    break;
  }
  // trees on flat ground (not at the start, not on the cliff, not on sand)
  for (let k = 0, n = 0; k < 20 && n < 2; k++) {
    const x = 3 + rnd(8), y = top[x] - 1; if (top[x] >= 9 || y < 3 || t[y][x] !== AIR || t[top[x]][x] !== GRASS) continue;
    t[y][x] = WOOD; t[y - 1][x] = WOOD; [[x - 1, y - 2], [x, y - 2], [x + 1, y - 2], [x, y - 3]].forEach(([a, b]) => { if (a >= 0 && a < BW && b >= 0 && t[b][a] === AIR) t[b][a] = LEAF; }); n++;
  }
  // ✨ two gold ores in the stone
  for (let k = 0, n = 0; k < 80 && n < 2; k++) { const x = 1 + rnd(BW - 2), y = 6 + rnd(3); if (t[y][x] === STONE) { t[y][x] = GOLD; n++; } }
  const hp = Array.from({ length: BH }, () => Array(BW).fill(0));
  const s: BQ = { t, hp, x: 1, y: top[1] - 1, face: 1, inv: 3, gems: 0, need: g === 'gems' ? 3 : 0, goal: g, star: null, chests: [], level, superTil: 0, ver: 1, items: [], opened: 0 };
  if (g === 'gems') { // 3 gems deep in the stone, apart from each other
    let n = 0; for (let k = 0; k < 200 && n < 3; k++) { const x = 3 + rnd(BW - 4), y = 7 + rnd(2); if (t[y][x] === STONE && ![-1, 0, 1].some(d => t[y][x + d] === GEM)) { t[y][x] = GEM; n++; } }
    s.need = n;
  } else { const sx = BW - 2; s.star = [sx, top[sx] - 1]; }
  // 2 ❓ chests standing on the ground
  for (let k = 0; k < 60 && s.chests.length < 2; k++) {
    const x = 3 + rnd(BW - 5); const y = top[x] - 1;
    if (top[x] >= 9 || y < 0 || t[y][x] !== AIR || (s.star && s.star[0] === x) || s.chests.some(c => Math.abs(c[0] - x) < 3)) continue;
    s.chests.push([x, y]);
  }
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
  const v = s.t[y][x]; if (v === AIR) return ''; if (v === ROCK) return 'rock';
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
export function bqFall(s: BQ): boolean { if (!solid(s, s.x, s.y + 1)) { s.y++; return true; } return false; }

const taken = (s: BQ, x: number, y: number) => (s.x === x && s.y === y) || s.chests.some(c => c[0] === x && c[1] === y) || (!!s.star && s.star[0] === x && s.star[1] === y);
/** 🟨 sand falls one tile per call (it stops on top of the player, a chest or the star). true = something moved */
export function bqSand(s: BQ): boolean {
  let moved = false;
  for (let y = BH - 2; y >= 0; y--) for (let x = 0; x < BW; x++)
    if (s.t[y][x] === SAND && s.t[y + 1][x] === AIR && !taken(s, x, y + 1)) { s.t[y + 1][x] = SAND; s.t[y][x] = AIR; s.hp[y][x] = 0; s.hp[y + 1][x] = 0; moved = true; }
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
export function bqDone(s: BQ): boolean { return s.goal === 'gems' ? s.gems >= s.need : !!s.star && s.x === s.star[0] && s.y === s.star[1]; }

export const BQ_TXT: Record<string, [string, string]> = {
  star: ['⭐ Climb to the star!', '⭐ ほしまでのぼろう！'], gems: ['💎 Find 3 gems in the stone!', '💎 石の中の宝石を3つさがそう！'], bridge: ['🌉 Cross the gap to the star!', '🌉 あなをこえてほしへ！'],
  tut: ['🎓 Learn to play', '🎓 あそびかたをおぼえよう'],
};

/* ---------- 💡 hints: what to press now, and why (English + Japanese) ---------- */
export type Hint = { k: string; en: string; ja: string; at?: P };
/** a hint for going sideways to column tx (used by the goals and the tutorial) */
export function bqWayTo(s: BQ, tx: number): Hint {
  const d = tx > s.x ? 1 : -1; const go = d > 0 ? 'R' : 'L'; const ar = d > 0 ? '➡️' : '⬅️'; const ax = s.x + d;
  if (s.x === tx) return { k: '', en: '', ja: '' };
  const goodAt = (x: number, y: number) => s.chests.some(c => c[0] === x && c[1] === y) || (!!s.star && s.star[0] === x && s.star[1] === y);
  // a real hole = 2 or more blocks deep (a 1-block dip: just walk down and up again); a ❓ chest or the ⭐ below is never a hole
  if (!solid(s, ax, s.y) && !solid(s, ax, s.y + 1) && s.y + 1 < BH && !goodAt(ax, s.y + 1) && (s.y + 2 >= BH || !solid(s, ax, s.y + 2)) && !goodAt(ax, s.y + 2)) {
    if (s.inv <= 0) return { k: 'D', en: '🎒 No blocks for a bridge. ⬇️ Dig down (or walk into a wall) to get blocks first.', ja: '🎒 ブロックがないよ。⬇️ で下をほってブロックをあつめよう。' };
    if (s.face !== d) return { k: go, en: `A hole! First face it: press ${ar} once.`, ja: `あながあるよ。まず ${ar} であなのほうを向こう。` };
    return { k: 'B', en: `🕳️ A hole! Press 🧱 Build: a block goes in front of you (a bridge). Then walk ${ar} onto it.`, ja: `🕳️ あな！🧱 Build で前にブロックをおいて、はしを作ろう。それから ${ar} でわたろう。`, at: [ax, s.y + 1] };
  }
  if (solid(s, ax, s.y) && solid(s, ax, s.y - 1)) {
    if (s.inv > 0 && !solid(s, s.x, s.y - 1)) return { k: 'U', en: `🧗 A tall wall! Press ⬆️ Build up: you jump and put a block under your feet. Then ${ar}.`, ja: `🧗 高いかべ！⬆️ でジャンプして足もとにブロックをおこう。それから ${ar}。` };
    return { k: go, en: `${ar} Walk into the wall to dig through it (you get blocks!).`, ja: `${ar} かべに向かってあるくと、ほれるよ（ブロックがもらえる！）。` };
  }
  return { k: go, en: `${ar} Walk on! You step up one block by yourself.`, ja: `${ar} すすもう！1だんなら自分でのぼれるよ。` };
}
export function bqHint(s: BQ): Hint {
  if (s.goal === 'gems') {
    let b: number[] | null = null;
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.t[y][x] === GEM) { const d = Math.abs(x - s.x) + Math.abs(y - s.y); if (!b || d < b[2]) b = [x, y, d]; }
    if (!b) return { k: '', en: '', ja: '' };
    if (b[1] > s.y && Math.abs(b[0] - s.x) <= 0) return { k: 'D', en: '⬇️ Dig down! A 💎 is under you, in the grey stone.', ja: '⬇️ 下をほろう！💎は下の石の中だよ。', at: [b[0], b[1]] };
    if (b[1] > s.y + 1 && s.y < 6) return { k: 'D', en: '⬇️ Gems are deep in the grey stone. Dig down first.', ja: '⬇️ 宝石は下のほうの石の中。まず下をほろう。' };
    const ar = b[0] > s.x ? '➡️' : '⬅️';
    if (b[1] < s.y) return { k: 'U', en: '⬆️ The 💎 is above you: ⬆️ digs the block over your head.', ja: '⬆️ 💎は上！⬆️ で頭の上をほろう。', at: [b[0], b[1]] };
    return { k: b[0] > s.x ? 'R' : 'L', en: `${ar} The 💎 is that way. Walk into the stone to dig it (3 hits).`, ja: `${ar} 💎はあっち。石に向かってあるくとほれるよ（3回）。`, at: [b[0], b[1]] };
  }
  if (!s.star) return { k: '', en: '', ja: '' };
  const [tx, ty] = s.star;
  if (s.x === tx) return ty < s.y ? { k: 'U', en: '⬆️ The ⭐ is right above you: build up!', ja: '⬆️ ⭐はま上！ブロックをつもう！' } : { k: 'D', en: '⬇️ Go down to the ⭐.', ja: '⬇️ ⭐まで下りよう。' };
  const w = bqWayTo(s, tx); return w;
}
