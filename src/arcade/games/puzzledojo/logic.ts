/* 🥷 Tsunagi's Puzzle Dojo — pure puzzle logic (no React), so the tests can check every generator and rule.
   Twelve logic puzzles in the spirit of Simon Tatham's Portable Puzzle Collection (the ideas only; all code is our own):
   Flip → Lantern Flip · Fifteen → Word Slide · Same Game → Candy Pop · Mines → Ninja Mines · Flood → Paint Flood ·
   Untangle → Yarn Untangle · Net → Power Town · Pegs → Peg Jump · Guess → Color Code · Pattern → Picture Logic ·
   Tents → Camp Tsukuba · Light Up → Lantern House.
   Every checker tests the RULES, not one stored answer, so any correct solution wins. */

export type Rng = () => number;
/** a small seeded random (mulberry32), so a puzzle can be rebuilt and the tests are repeatable */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const ri = (r: Rng, n: number) => Math.floor(r() * n);
export function shuffleR<T>(r: Rng, a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(r, i + 1); [b[i], b[j]] = [b[j]!, b[i]!]; } return b; }
const N4: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const N8: [number, number][] = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

/* =================== 🏮 Lantern Flip (Flip / Lights Out) =================== */
export type FlipState = { n: number; on: boolean[]; sol: boolean[] };
export function flipPress(on: boolean[], n: number, i: number): boolean[] {
  const o = on.slice(), x = i % n, y = (i / n) | 0;
  for (const [dx, dy] of [[0, 0], ...N4] as [number, number][]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n) o[b * n + a] = !o[b * n + a]; }
  return o;
}
/** start from all lanterns lit, press some at random: pressing those same ones again solves it */
export function makeFlip(n: number, presses: number, r: Rng): FlipState {
  for (;;) {
    let on = new Array(n * n).fill(true) as boolean[]; const sol = new Array(n * n).fill(false) as boolean[];
    for (const i of shuffleR(r, [...Array(n * n).keys()]).slice(0, presses)) { on = flipPress(on, n, i); sol[i] = true; }
    if (on.some(v => !v)) return { n, on, sol };
  }
}
export const flipSolved = (on: boolean[]) => on.every(Boolean);

/* =================== 🔤 Word Slide (Fifteen) =================== */
/** tiles: the letters of the word, then ⭐ fillers, then the blank ('') in the last corner */
export function slideTarget(word: string, n: number): string[] {
  const L = word.toUpperCase().replace(/[^A-Z]/g, '').slice(0, n * n - 1).split('');
  while (L.length < n * n - 1) L.push('⭐');
  return [...L, ''];
}
export function slideMoves(t: string[], n: number): number[] {
  const b = t.indexOf(''), x = b % n, y = (b / n) | 0; const out: number[] = [];
  for (const [dx, dy] of N4) { const a = x + dx, c = y + dy; if (a >= 0 && c >= 0 && a < n && c < n) out.push(c * n + a); }
  return out;
}
/** slide the tile at i (in line with the blank: a whole row or column part slides, as in Tatham's Fifteen) */
export function slideTap(t: string[], n: number, i: number): string[] | null {
  const b = t.indexOf(''); const bx = b % n, by = (b / n) | 0, x = i % n, y = (i / n) | 0;
  if (i === b || (bx !== x && by !== y)) return null;
  const o = t.slice(); const step = bx === x ? (y > by ? n : -n) : (x > bx ? 1 : -1);
  for (let k = b; k !== i; k += step) o[k] = o[k + step]!;
  o[i] = ''; return o;
}
export function makeSlide(word: string, n: number, steps: number, r: Rng): { target: string[]; tiles: string[] } {
  const target = slideTarget(word, n);
  for (;;) {
    let t = target.slice(); let prev = -1;
    for (let s = 0; s < steps; s++) { const m = slideMoves(t, n).filter(k => k !== prev); const pick = m[ri(r, m.length)]!; prev = t.indexOf(''); t = slideTap(t, n, pick)!; }
    if (t.join('|') !== target.join('|')) return { target, tiles: t };
  }
}
export const slideSolved = (t: string[], target: string[]) => t.join('|') === target.join('|');

/* =================== 🍬 Candy Pop (Same Game) =================== */
/** grid[col][row from bottom]: -1 = empty */
export type Pop = number[][];
export function makePop(cols: number, rows: number, colors: number, r: Rng): Pop { return Array.from({ length: cols }, () => Array.from({ length: rows }, () => ri(r, colors))); }
export function popGroup(g: Pop, c: number, row: number): [number, number][] {
  const k = g[c]?.[row]; if (k == null || k < 0) return [];
  const seen = new Set<string>(), out: [number, number][] = [], st: [number, number][] = [[c, row]];
  while (st.length) { const [a, b] = st.pop()!; const key = a + ',' + b; if (seen.has(key)) continue; seen.add(key); if (g[a]?.[b] !== k) continue; out.push([a, b]); for (const [dx, dy] of N4) st.push([a + dx, b + dy]); }
  return out;
}
export function popRemove(g: Pop, grp: [number, number][]): Pop {
  const rows = g[0]?.length || 0; const kill = new Set(grp.map(([a, b]) => a + ',' + b));
  const cols = g.map((col, a) => { const left = col.filter((v, b) => v >= 0 && !kill.has(a + ',' + b)); return [...left, ...new Array(rows - left.length).fill(-1)]; });
  const full = cols.filter(col => col[0]! >= 0); while (full.length < g.length) full.push(new Array(rows).fill(-1));
  return full;
}
export const popScore = (n: number) => (n - 2) * (n - 2) + n * 5;
export function popHasMove(g: Pop): boolean { for (let a = 0; a < g.length; a++) for (let b = 0; b < g[a]!.length; b++) if (g[a]![b]! >= 0 && popGroup(g, a, b).length >= 2) return true; return false; }
export const popLeft = (g: Pop) => g.reduce((s, col) => s + col.filter(v => v >= 0).length, 0);

/* =================== 🥷 Ninja Mines (Mines) =================== */
export type Mines = { w: number; h: number; mine: boolean[]; num: number[] };
/** mines are placed after the first tap, never on it or next to it */
export function makeMines(w: number, h: number, count: number, safe: number, r: Rng): Mines {
  const sx = safe % w, sy = (safe / w) | 0;
  const ok = [...Array(w * h).keys()].filter(i => Math.abs((i % w) - sx) > 1 || Math.abs(((i / w) | 0) - sy) > 1);
  const mine = new Array(w * h).fill(false) as boolean[]; for (const i of shuffleR(r, ok).slice(0, count)) mine[i] = true;
  const num = mine.map((_, i) => { const x = i % w, y = (i / w) | 0; return N8.filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < w && b < h && mine[b * w + a]; }).length; });
  return { w, h, mine, num };
}
/** open a square; zeros open their neighbours too */
export function minesOpen(m: Mines, open: boolean[], i: number): boolean[] {
  const o = open.slice(); const st = [i];
  while (st.length) { const k = st.pop()!; if (o[k] || m.mine[k]) continue; o[k] = true; if (m.num[k] === 0) { const x = k % m.w, y = (k / m.w) | 0; for (const [dx, dy] of N8) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < m.w && b < m.h) st.push(b * m.w + a); } } }
  return o;
}
export const minesWon = (m: Mines, open: boolean[]) => m.mine.every((v, i) => v || open[i]);

/* =================== 🎨 Paint Flood (Flood) =================== */
export function makeFlood(n: number, colors: number, r: Rng): number[] { return Array.from({ length: n * n }, () => ri(r, colors)); }
export function floodRegion(g: number[], n: number): Set<number> {
  const k = g[0]; const s = new Set<number>(), st = [0];
  while (st.length) { const i = st.pop()!; if (s.has(i) || g[i] !== k) continue; s.add(i); const x = i % n, y = (i / n) | 0; for (const [dx, dy] of N4) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n) st.push(b * n + a); } }
  return s;
}
export function floodFill(g: number[], n: number, c: number): number[] { const reg = floodRegion(g, n); return g.map((v, i) => (reg.has(i) ? c : v)); }
export const floodDone = (g: number[]) => g.every(v => v === g[0]);
/** the color that grows the paint the most (the hint, and the par solver) */
export function floodBest(g: number[], n: number, colors: number): number {
  let best = -1, bs = -1;
  for (let c = 0; c < colors; c++) { if (c === g[0]) continue; const s = floodRegion(floodFill(g, n, c), n).size; if (s > bs) { bs = s; best = c; } }
  return best;
}
/** greedy with one look-ahead: a fair par that a careful player can beat */
export function floodPar(g0: number[], n: number, colors: number): number {
  let g = g0.slice(), moves = 0;
  while (!floodDone(g) && moves < 200) {
    let best = -1, bs = -1;
    for (let c = 0; c < colors; c++) { if (c === g[0]) continue; const g1 = floodFill(g, n, c); let s = floodRegion(g1, n).size * 10; if (!floodDone(g1)) { let m2 = 0; for (let d = 0; d < colors; d++) if (d !== c) m2 = Math.max(m2, floodRegion(floodFill(g1, n, d), n).size); s += m2; } else s += 1e6; if (s > bs) { bs = s; best = c; } }
    g = floodFill(g, n, best); moves++;
  }
  return moves;
}

/* =================== 🧶 Yarn Untangle (Untangle) =================== */
export type Pt = { x: number; y: number };
export type Tangle = { pts: Pt[]; edges: [number, number][]; home: Pt[] };
function cross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const o = (p: Pt, q: Pt, r: Pt) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}
/** edges that cross another edge (edges sharing a point never count) */
export function crossings(pts: Pt[], edges: [number, number][]): Set<number> {
  const bad = new Set<number>();
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const [a, b] = edges[i]!, [c, d] = edges[j]!; if (a === c || a === d || b === c || b === d) continue;
    if (cross(pts[a]!, pts[b]!, pts[c]!, pts[d]!)) { bad.add(i); bad.add(j); }
  }
  return bad;
}
/** a planar graph (points in a box, short edges added if they cross nothing), then the points thrown onto a circle */
export function makeTangle(n: number, r: Rng): Tangle {
  for (;;) {
    const home: Pt[] = []; while (home.length < n) { const p = { x: 0.1 + r() * 0.8, y: 0.1 + r() * 0.8 }; if (home.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 0.6 / Math.sqrt(n))) home.push(p); }
    const cand: [number, number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) cand.push([i, j, Math.hypot(home[i]!.x - home[j]!.x, home[i]!.y - home[j]!.y)]);
    cand.sort((a, b) => a[2] - b[2]); const edges: [number, number][] = []; const deg = new Array(n).fill(0);
    for (const [i, j] of cand) { if (deg[i] >= 4 || deg[j] >= 4) continue; if (edges.some(([a, b]) => a !== i && a !== j && b !== i && b !== j && cross(home[i]!, home[j]!, home[a]!, home[b]!))) continue; edges.push([i, j]); deg[i]++; deg[j]++; }
    if (deg.some(d => d < 2)) continue;
    const order = shuffleR(r, [...Array(n).keys()]); const pts: Pt[] = new Array(n);
    order.forEach((k, idx) => { const t = (idx / n) * Math.PI * 2; pts[k] = { x: 0.5 + 0.4 * Math.cos(t), y: 0.5 + 0.4 * Math.sin(t) }; });
    if (crossings(pts, edges).size >= Math.min(6, n)) return { pts, edges, home };
  }
}

/* =================== ⚡ Power Town (Net) =================== */
/** each tile is a 4-bit mask: 1 up, 2 right, 4 down, 8 left. The power station is in the middle. */
export const rot = (m: number) => ((m << 1) | (m >> 3)) & 15;
export type Net = { n: number; tiles: number[]; sol: number[]; src: number };
export function makeNet(n: number, r: Rng): Net {
  const sol = new Array(n * n).fill(0); const src = ((n / 2) | 0) * n + ((n / 2) | 0); const seen = new Set([src]); const front = [src];
  while (front.length) {
    const k = front[ri(r, front.length)]!; const x = k % n, y = (k / n) | 0;
    const opts = N4.map(([dx, dy], d) => [x + dx, y + dy, d] as const).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen.has(b * n + a));
    if (!opts.length) { front.splice(front.indexOf(k), 1); continue; }
    const [a, b, d] = opts[ri(r, opts.length)]!; const j = b * n + a; sol[k] |= 1 << d; sol[j] |= 1 << ((d + 2) % 4); seen.add(j); front.push(j);
  }
  for (;;) { const tiles = sol.map(m => { let t = m; for (let s = ri(r, 4); s > 0; s--) t = rot(t); return t; }); if (!netWon(n, tiles)) return { n, tiles, sol, src }; }
}
/** squares the power reaches from the station (only through matching ends) */
export function netLit(n: number, t: number[], src: number): Set<number> {
  const s = new Set<number>(), st = [src];
  while (st.length) { const k = st.pop()!; if (s.has(k)) continue; s.add(k); const x = k % n, y = (k / n) | 0; N4.forEach(([dx, dy], d) => { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= n || b >= n) return; const j = b * n + a; if (t[k]! & (1 << d) && t[j]! & (1 << ((d + 2) % 4))) st.push(j); }); }
  return s;
}
/** won = every end meets another end, and the power reaches every square */
export function netWon(n: number, t: number[]): boolean {
  for (let k = 0; k < n * n; k++) { const x = k % n, y = (k / n) | 0; for (let d = 0; d < 4; d++) { if (!(t[k]! & (1 << d))) continue; const [dx, dy] = N4[d]!; const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= n || b >= n) return false; if (!(t[b * n + a]! & (1 << ((d + 2) % 4)))) return false; } }
  return netLit(n, t, ((n / 2) | 0) * n + ((n / 2) | 0)).size === n * n;
}

/* =================== 🪵 Peg Jump (Pegs) =================== */
/** boards: '#' = hole with a peg, 'o' = empty hole, ' ' = no hole (all on the English cross board) */
export const PEG_BOARDS: { id: string; name: string; rows: string[] }[] = [
  { id: 'cross', name: 'Little Cross', rows: ['  ooo  ', '  o#o  ', 'oo###oo', 'ooo#ooo', 'ooo#ooo', '  ooo  ', '  ooo  '] },
  { id: 'plus', name: 'Plus', rows: ['  ooo  ', '  o#o  ', 'ooo#ooo', 'o#####o', 'ooo#ooo', '  o#o  ', '  ooo  '] },
  { id: 'fire', name: 'Fireplace', rows: ['  ###  ', '  ###  ', 'oo###oo', 'oo#o#oo', 'ooooooo', '  ooo  ', '  ooo  '] },
  { id: 'pyramid', name: 'Pyramid', rows: ['  ooo  ', '  o#o  ', 'oo###oo', 'o#####o', '#######', '  ooo  ', '  ooo  '] },
  { id: 'full', name: 'The Big One', rows: ['  ###  ', '  ###  ', '#######', '###o###', '#######', '  ###  ', '  ###  '] },
];
export type Pegs = (0 | 1 | -1)[]; // 1 peg, 0 hole, -1 off the board
export const pegsFrom = (rows: string[]): Pegs => rows.join('').split('').map(c => (c === '#' ? 1 : c === 'o' ? 0 : -1));
export function pegJump(b: Pegs, from: number, to: number): Pegs | null {
  const fx = from % 7, fy = (from / 7) | 0, tx = to % 7, ty = (to / 7) | 0;
  if (b[from] !== 1 || b[to] !== 0) return null;
  if (!((fx === tx && Math.abs(fy - ty) === 2) || (fy === ty && Math.abs(fx - tx) === 2))) return null;
  const mid = ((fy + ty) / 2) * 7 + (fx + tx) / 2; if (b[mid] !== 1) return null;
  const o = b.slice() as Pegs; o[from] = 0; o[mid] = 0; o[to] = 1; return o;
}
export function pegMovesFrom(b: Pegs, from: number): number[] { const x = from % 7, y = (from / 7) | 0; return N4.map(([dx, dy]) => [x + dx * 2, y + dy * 2]).filter(([a, c]) => a! >= 0 && c! >= 0 && a! < 7 && c! < 7).map(([a, c]) => c! * 7 + a!).filter(t => pegJump(b, from, t)); }
export const pegCount = (b: Pegs) => b.filter(v => v === 1).length;
export function pegAnyMove(b: Pegs): boolean { return b.some((v, i) => v === 1 && pegMovesFrom(b, i).length > 0); }
/** finds a move that can still end with one peg (depth-first, remembers dead ends, gives up after `budget` steps) */
export function pegHint(b: Pegs, budget = 60000): [number, number] | null {
  const dead = new Set<string>(); let steps = 0;
  const go = (s: Pegs): [number, number] | null | true => {
    if (pegCount(s) === 1) return true; const key = s.join(''); if (dead.has(key)) return null; if (++steps > budget) return null;
    for (let i = 0; i < 49; i++) if (s[i] === 1) for (const t of pegMovesFrom(s, i)) { const r = go(pegJump(s, i, t)!); if (r) return [i, t]; }
    dead.add(key); return null;
  };
  const r = go(b); return r === true || r === null ? null : r;
}

/* =================== 🔮 Color Code (Guess / Mastermind) =================== */
export const CODE_COLORS = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown'];
export function makeCode(slots: number, colors: number, repeats: boolean, r: Rng): number[] {
  if (!repeats) return shuffleR(r, [...Array(colors).keys()]).slice(0, slots);
  return Array.from({ length: slots }, () => ri(r, colors));
}
/** [right color in the right place, right color in the wrong place] */
export function codeScore(code: number[], guess: number[]): [number, number] {
  let black = 0; const a: number[] = [], b: number[] = [];
  code.forEach((c, i) => { if (guess[i] === c) black++; else { a.push(c); b.push(guess[i]!); } });
  let white = 0; for (const g of b) { const k = a.indexOf(g); if (k >= 0) { white++; a.splice(k, 1); } }
  return [black, white];
}

/* =================== 🖼️ Picture Logic (Pattern / nonogram) =================== */
/** hand-drawn pictures: '#' = filled. Each one is an English word (said when it appears). */
export const PICTURES: { word: string; emoji: string; ja: string; rows: string[] }[] = [
  { word: 'heart', emoji: '❤️', ja: 'ハート', rows: ['.#.#.', '#####', '#####', '.###.', '..#..'] },
  { word: 'house', emoji: '🏠', ja: '家', rows: ['..#..', '.###.', '#####', '#.#.#', '#.###'] },
  { word: 'cup', emoji: '☕', ja: 'カップ', rows: ['####.', '#..##', '#..#.', '####.', '.##..'] },
  { word: 'tree', emoji: '🌲', ja: '木', rows: ['..#..', '.###.', '#####', '..#..', '.###.'] },
  { word: 'star', emoji: '⭐', ja: '星', rows: ['..#..', '.###.', '#####', '.###.', '.#.#.'] },
  { word: 'hat', emoji: '🎩', ja: 'ぼうし', rows: ['.###.', '.###.', '.###.', '#####', '#####'] },
  { word: 'cat', emoji: '🐱', ja: 'ねこ', rows: ['#........#', '##......##', '#.######.#', '##########', '#.##..##.#', '##########', '###.##.###', '.########.', '..######..', '...####...'] },
  { word: 'fish', emoji: '🐟', ja: '魚', rows: ['..........', '....####..', '#..######.', '##########', '###.######', '##########', '##########', '#..######.', '....####..', '..........'] },
  { word: 'apple', emoji: '🍎', ja: 'りんご', rows: ['.....#....', '....#..##.', '....#.##..', '..##.##...', '.########.', '##########', '##########', '##########', '.########.', '..##..##..'] },
  { word: 'umbrella', emoji: '☂️', ja: 'かさ', rows: ['....##....', '..######..', '.########.', '##########', '##########', '#...##...#', '....##....', '....##....', '.#..##....', '..###.....'] },
  { word: 'rocket', emoji: '🚀', ja: 'ロケット', rows: ['....##....', '...####...', '...#..#...', '...####...', '...####...', '..######..', '.##.##.##.', '.#..##..#.', '....##....', '...#..#...'] },
  { word: 'duck', emoji: '🦆', ja: 'アヒル', rows: ['..###.....', '.#####....', '.##.###...', '###.###...', '..####....', '..####...#', '.#########', '##########', '.########.', '..######..'] },
];
export function runs(line: boolean[]): number[] { const o: number[] = []; let c = 0; for (const v of line) { if (v) c++; else if (c) { o.push(c); c = 0; } } if (c) o.push(c); return o.length ? o : [0]; }
export function picClues(rows: string[]): { rows: number[][]; cols: number[][] } {
  const h = rows.length, w = rows[0]!.length; const g = (x: number, y: number) => rows[y]![x] === '#';
  return { rows: rows.map((_, y) => runs([...Array(w).keys()].map(x => g(x, y)))), cols: [...Array(w).keys()].map(x => runs([...Array(h).keys()].map(y => g(x, y)))) };
}
/** won when the filled squares give the same clues (another picture with the same clues counts too) */
export function picWon(fill: boolean[], w: number, h: number, clues: { rows: number[][]; cols: number[][] }): boolean {
  for (let y = 0; y < h; y++) if (runs(fill.slice(y * w, y * w + w)).join(',') !== clues.rows[y]!.join(',')) return false;
  for (let x = 0; x < w; x++) if (runs([...Array(h).keys()].map(y => fill[y * w + x]!)).join(',') !== clues.cols[x]!.join(',')) return false;
  return true;
}

/* =================== ⛺ Camp Tsukuba (Tents) =================== */
export type Tents = { n: number; tree: boolean[]; rowN: number[]; colN: number[]; sol: boolean[] };
export function makeTents(n: number, r: Rng): Tents {
  for (;;) {
    const tent = new Array(n * n).fill(false) as boolean[], tree = new Array(n * n).fill(false) as boolean[]; const want = Math.round(n * n / 5);
    let placed = 0;
    for (const i of shuffleR(r, [...Array(n * n).keys()])) {
      if (placed >= want) break; if (tree[i]) continue; const x = i % n, y = (i / n) | 0;
      if (N8.some(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < n && b < n && tent[b * n + a]; })) continue;
      const spots = shuffleR(r, N4).map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a! >= 0 && b! >= 0 && a! < n && b! < n && !tent[b! * n + a!] && !tree[b! * n + a!]);
      if (!spots.length) continue; tent[i] = true; tree[spots[0]![1]! * n + spots[0]![0]!] = true; placed++;
    }
    if (placed < want - 1) continue;
    const rowN = [...Array(n).keys()].map(y => tent.slice(y * n, y * n + n).filter(Boolean).length), colN = [...Array(n).keys()].map(x => [...Array(n).keys()].filter(y => tent[y * n + x]).length);
    return { n, tree, rowN, colN, sol: tent };
  }
}
/** a perfect pairing of trees and tents (each tent beside its own tree), by augmenting paths */
function tentsMatch(n: number, tree: boolean[], tent: boolean[]): boolean {
  const T = tree.map((v, i) => (v ? i : -1)).filter(i => i >= 0), S = tent.map((v, i) => (v ? i : -1)).filter(i => i >= 0);
  if (T.length !== S.length) return false; const own = new Map<number, number>();
  const adj = (t: number) => S.filter(s => Math.abs((s % n) - (t % n)) + Math.abs(((s / n) | 0) - ((t / n) | 0)) === 1);
  const tryT = (t: number, seen: Set<number>): boolean => { for (const s of adj(t)) { if (seen.has(s)) continue; seen.add(s); const o = own.get(s); if (o == null || tryT(o, seen)) { own.set(s, t); return true; } } return false; };
  return T.every(t => tryT(t, new Set()));
}
export function tentsWon(p: Tents, tent: boolean[]): boolean {
  const n = p.n;
  for (let i = 0; i < n * n; i++) { if (!tent[i]) continue; if (p.tree[i]) return false; const x = i % n, y = (i / n) | 0; if (N8.some(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < n && b < n && tent[b * n + a]; })) return false; }
  for (let y = 0; y < n; y++) if (tent.slice(y * n, y * n + n).filter(Boolean).length !== p.rowN[y]) return false;
  for (let x = 0; x < n; x++) if ([...Array(n).keys()].filter(y => tent[y * n + x]).length !== p.colN[x]) return false;
  return tentsMatch(n, p.tree, tent);
}
/** tents that touch another tent (shown in red as a gentle warning) */
export function tentsTouching(n: number, tent: boolean[]): Set<number> {
  const s = new Set<number>(); tent.forEach((v, i) => { if (!v) return; const x = i % n, y = (i / n) | 0; if (N8.some(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < n && b < n && tent[b * n + a]; })) s.add(i); }); return s;
}

/* =================== 💡 Lantern House (Light Up / Akari) =================== */
/** wall: -2 = plain wall, 0..4 = wall with a number, -1 = floor */
export type Akari = { n: number; wall: number[]; sol: boolean[] };
export function akariLit(n: number, wall: number[], bulb: boolean[]): { lit: boolean[]; clash: Set<number> } {
  const lit = new Array(n * n).fill(false) as boolean[]; const clash = new Set<number>();
  bulb.forEach((b, i) => {
    if (!b) return; lit[i] = true; const x = i % n, y = (i / n) | 0;
    for (const [dx, dy] of N4) { let a = x + dx, c = y + dy; while (a >= 0 && c >= 0 && a < n && c < n && wall[c * n + a] === -1) { const j = c * n + a; lit[j] = true; if (bulb[j]) { clash.add(i); clash.add(j); } a += dx; c += dy; } }
  });
  return { lit, clash };
}
export function makeAkari(n: number, r: Rng, density = 0.2): Akari {
  for (;;) {
    const wall = new Array(n * n).fill(-1) as number[];
    for (let i = 0; i < n * n; i++) if (r() < density) { wall[i] = -2; wall[n * n - 1 - i] = -2; } // a little symmetry looks nicer
    const bulb = new Array(n * n).fill(false) as boolean[];
    for (const i of shuffleR(r, [...Array(n * n).keys()])) { if (wall[i] !== -1) continue; if (akariLit(n, wall, bulb).lit[i]) continue; bulb[i] = true; }
    if (akariLit(n, wall, bulb).clash.size) continue;
    const walls = wall.map((v, i) => (v === -1 ? -1 : i)).filter(i => i >= 0); if (walls.length < n) continue;
    for (const i of walls) { const x = i % n, y = (i / n) | 0; const k = N4.filter(([dx, dy]) => { const a = x + dx, c = y + dy; return a >= 0 && c >= 0 && a < n && c < n && bulb[c * n + a]; }).length; if (r() < 0.75) wall[i] = k; }
    return { n, wall, sol: bulb };
  }
}
export function akariWon(p: Akari, bulb: boolean[]): boolean {
  const n = p.n; const { lit, clash } = akariLit(n, p.wall, bulb); if (clash.size) return false;
  for (let i = 0; i < n * n; i++) {
    if (p.wall[i] === -1) { if (!lit[i]) return false; continue; }
    if (bulb[i]) return false;
    if (p.wall[i]! >= 0) { const x = i % n, y = (i / n) | 0; const k = N4.filter(([dx, dy]) => { const a = x + dx, c = y + dy; return a >= 0 && c >= 0 && a < n && c < n && bulb[c * n + a]; }).length; if (k !== p.wall[i]) return false; }
  }
  return true;
}
