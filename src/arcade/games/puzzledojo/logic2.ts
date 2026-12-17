/* 🥷 Puzzle Dojo · four more puzzles (17 Dec 2026): 🕵️ Detective Grid (logic grid), 🚢 Sea Battle (Battleships),
   🌉 Island Bridges (Hashi), 🍱 Picture Sudoku. Classic puzzle types; every line of code is our own.
   Every generator checks its puzzle with a solver, so each puzzle has exactly ONE answer (fair for a class). */
import type { Rng } from './logic';

const pick = <T>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
function shuffle<T>(r: Rng, a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
}
function perms(n: number): number[][] {
  if (n === 1) return [[0]];
  const out: number[][] = [];
  for (const p of perms(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]);
  return out;
}

/* =================== 🕵️ Detective Grid =================== */
export type Cat = { key: string; label: string; items: { w: string; e: string }[]; has: (p: string, x: string) => string; not: (p: string, x: string) => string; withX: (x: string) => string };
export const PEOPLE = ['Ken', 'Yui', 'Sora', 'Mei', 'Taro', 'Hana'];
export const CATS: Cat[] = [
  {
    key: 'pet', label: 'Pet',
    items: [{ w: 'dog', e: '🐶' }, { w: 'cat', e: '🐱' }, { w: 'rabbit', e: '🐰' }, { w: 'bird', e: '🐦' }],
    has: (p, x) => `${p} has the ${x}.`, not: (p, x) => `${p} doesn't have the ${x}.`, withX: x => `the person with the ${x}`,
  },
  {
    key: 'color', label: 'Color',
    items: [{ w: 'red', e: '🔴' }, { w: 'blue', e: '🔵' }, { w: 'green', e: '🟢' }, { w: 'yellow', e: '🟡' }],
    has: (p, x) => `${p} likes ${x}.`, not: (p, x) => `${p} doesn't like ${x}.`, withX: x => `the person who likes ${x}`,
  },
  {
    key: 'food', label: 'Food',
    items: [{ w: 'apples', e: '🍎' }, { w: 'bananas', e: '🍌' }, { w: 'rice balls', e: '🍙' }, { w: 'pizza', e: '🍕' }],
    has: (p, x) => `${p} likes ${x}.`, not: (p, x) => `${p} doesn't like ${x}.`, withX: x => `the person who likes ${x}`,
  },
];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** a clue: kind 0 = person–item (yes/no); kind 1 = item–item across two categories (yes/no) */
export type Clue = { text: string; kind: 0 | 1; yes: boolean; p?: number; c1: number; a: number; c2?: number; b?: number };
export type Detective = { people: string[]; cats: Cat[]; n: number; sol: number[][]; clues: Clue[] };

/** does a full assignment (asg[c][person] = item) agree with the clue? */
function holds(asg: number[][], k: Clue): boolean {
  if (k.kind === 0) return (asg[k.c1]![k.p!] === k.a) === k.yes;
  const who = asg[k.c1]!.indexOf(k.a);
  return (asg[k.c2!]![who] === k.b) === k.yes;
}
/** how many full answers fit these clues (stops at 2) */
export function detectiveCount(n: number, ncat: number, clues: Clue[]): number {
  const P = perms(n);
  let count = 0;
  const asg: number[][] = [];
  const rec = (c: number) => {
    if (count > 1) return;
    if (c === ncat) {
      if (clues.every(k => holds(asg, k))) count++;
      return;
    }
    for (const p of P) {
      asg[c] = p;
      // prune with clues that only use categories decided so far
      if (clues.every(k => (k.kind === 0 ? k.c1 > c : Math.max(k.c1, k.c2!) > c) || holds(asg, k))) rec(c + 1);
      if (count > 1) return;
    }
  };
  rec(0);
  return count;
}

export function makeDetective(d: number, r: Rng): Detective {
  const n = d === 2 ? 4 : 3;
  const ncat = d === 0 ? 1 : 2;
  const people = shuffle(r, PEOPLE).slice(0, n);
  const cats = (d === 2 ? [CATS[0]!, CATS[2]!] : d === 1 ? [CATS[0]!, CATS[1]!] : [pick(r, CATS)]).map(c => ({ ...c, items: shuffle(r, c.items).slice(0, n) }));
  const sol = cats.map(() => shuffle(r, [...Array(n).keys()]));
  const pool: Clue[] = [];
  cats.forEach((c, ci) => {
    for (let p = 0; p < n; p++) for (let a = 0; a < n; a++) {
      const yes = sol[ci]![p] === a;
      pool.push({ text: yes ? c.has(people[p]!, c.items[a]!.w) : c.not(people[p]!, c.items[a]!.w), kind: 0, yes, p, c1: ci, a });
    }
  });
  if (ncat === 2) {
    const [A, B] = cats as [Cat, Cat];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const who = sol[0]!.indexOf(a);
      const yes = sol[1]![who] === b;
      const lead = cap(A.withX(A.items[a]!.w));
      const t = yes ? `${lead} likes ${B.items[b]!.w}.` : `${lead} doesn't like ${B.items[b]!.w}.`;
      pool.push({ text: t, kind: 1, yes, c1: 0, a, c2: 1, b });
    }
  }
  // mostly "doesn't" clues (they make you think), then "yes" clues so it can always be finished
  const pos = shuffle(r, pool.filter(k => k.yes));
  // medium/hard start with one "yes" clue (a friendly way in), then "doesn't" clues, then the other "yes" clues
  const order = [...(d > 0 ? pos.slice(0, 1) : []), ...shuffle(r, pool.filter(k => !k.yes)), ...(d > 0 ? pos.slice(1) : pos)];
  let clues: Clue[] = [];
  for (const k of order) {
    clues.push(k);
    if (detectiveCount(n, ncat, clues) === 1) break;
  }
  // drop clues that are not needed (shortest fair list)
  for (let i = clues.length - 1; i >= 0; i--) {
    const t = clues.filter((_, j) => j !== i);
    if (detectiveCount(n, ncat, t) === 1) clues = t;
  }
  return { people, cats, n, sol, clues: shuffle(r, clues) };
}

/** marks[c][p][a]: 0 empty, 1 ✗, 2 ✓. Solved when every ✓ is right and each person has a ✓ in every category. */
export function detectiveWon(p: Detective, marks: number[][][]): boolean {
  return p.cats.every((_, c) => {
    for (let q = 0; q < p.n; q++) for (let a = 0; a < p.n; a++) if ((marks[c]![q]![a] === 2) !== (p.sol[c]![q] === a)) return false;
    return true;
  });
}

/* =================== 🚢 Sea Battle =================== */
export type Sea = { n: number; fleet: number[]; ship: boolean[]; rowN: number[]; colN: number[]; given: (0 | 1 | 2)[] /* 0 none, 1 water, 2 ship */ };
const FLEETS = [[3, 2, 2, 1, 1], [3, 3, 2, 2, 1, 1], [4, 3, 2, 2, 1, 1, 1]];
const SEA_N = [6, 7, 8];

function placeFleet(n: number, fleet: number[], r: Rng): boolean[] | null {
  const ship = new Array<boolean>(n * n).fill(false);
  const free = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const a = x + dx, b = y + dy;
      if (a >= 0 && b >= 0 && a < n && b < n && ship[b * n + a]) return false;
    }
    return true;
  };
  for (const L of fleet) {
    let ok = false;
    for (let t = 0; t < 200 && !ok; t++) {
      const h = r() < 0.5, x = Math.floor(r() * (h ? n - L + 1 : n)), y = Math.floor(r() * (h ? n : n - L + 1));
      const cells = [...Array(L).keys()].map(k => (h ? [x + k, y] : [x, y + k]) as [number, number]);
      if (cells.every(([a, b]) => free(a, b))) {
        cells.forEach(([a, b]) => (ship[b * n + a] = true));
        ok = true;
      }
    }
    if (!ok) return null;
  }
  return ship;
}

/** number of fleets that fit the counts + givens (stops at 2) */
export function seaCount(n: number, fleet: number[], rowN: number[], colN: number[], given: (0 | 1 | 2)[]): number {
  const ship = new Array<boolean>(n * n).fill(false);
  const rows = new Array<number>(n).fill(0), cols = new Array<number>(n).fill(0);
  let count = 0;
  const sorted = fleet.slice().sort((a, b) => b - a);
  const okCell = (x: number, y: number) => {
    if (given[y * n + x] === 1) return false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const a = x + dx, b = y + dy;
      if (a >= 0 && b >= 0 && a < n && b < n && ship[b * n + a]) return false;
    }
    return true;
  };
  const rec = (k: number, minPos: number) => {
    if (count > 1) return;
    if (k === sorted.length) {
      if (rows.every((v, i) => v === rowN[i]) && cols.every((v, i) => v === colN[i]) && given.every((g, i) => g !== 2 || ship[i])) count++;
      return;
    }
    const L = sorted[k]!;
    // same-length ships are placed in increasing position order (no double counting)
    const start = k > 0 && sorted[k - 1] === L ? minPos : 0;
    for (let pos = start; pos < n * n * 2; pos++) {
      const h = pos % 2 === 0, cell = pos >> 1, x = cell % n, y = (cell / n) | 0;
      if (h ? x + L > n : y + L > n) continue;
      if (L === 1 && !h) continue; // a 1-ship has one orientation
      const cells: number[] = [];
      let ok = true;
      for (let t = 0; t < L && ok; t++) {
        const a = h ? x + t : x, b = h ? y : y + t;
        if (!okCell(a, b) || rows[b]! + (h ? L : 1) > rowN[b]! || cols[a]! + (h ? 1 : L) > colN[a]!) ok = false;
        cells.push(b * n + a);
      }
      if (!ok) continue;
      cells.forEach(i => { ship[i] = true; rows[(i / n) | 0]!++; cols[i % n]!++; });
      rec(k + 1, pos + 1);
      cells.forEach(i => { ship[i] = false; rows[(i / n) | 0]!--; cols[i % n]!--; });
      if (count > 1) return;
    }
  };
  rec(0, 0);
  return count;
}

export function makeSea(d: number, r: Rng): Sea {
  const n = SEA_N[d]!, fleet = FLEETS[d]!;
  for (;;) {
    const ship = placeFleet(n, fleet, r);
    if (!ship) continue;
    const rowN = [...Array(n).keys()].map(y => ship.slice(y * n, y * n + n).filter(Boolean).length);
    const colN = [...Array(n).keys()].map(x => [...Array(n).keys()].filter(y => ship[y * n + x]).length);
    const given = new Array<0 | 1 | 2>(n * n).fill(0);
    const cand = shuffle(r, [...Array(n * n).keys()]);
    let tries = 0;
    while (seaCount(n, fleet, rowN, colN, given) > 1 && tries < cand.length) {
      const i = cand[tries++]!;
      given[i] = ship[i] ? 2 : 1;
    }
    if (seaCount(n, fleet, rowN, colN, given) !== 1) continue;
    // remove givens that are not needed
    for (const i of shuffle(r, [...Array(n * n).keys()])) {
      if (!given[i]) continue;
      const g = given[i]!;
      given[i] = 0;
      if (seaCount(n, fleet, rowN, colN, given) !== 1) given[i] = g;
    }
    return { n, fleet, ship, rowN, colN, given };
  }
}
/** marks: 0 empty, 1 ship, 2 water. Solved when the ship squares are exactly right. */
export const seaWon = (p: Sea, marks: number[]) => p.ship.every((s, i) => s === (marks[i] === 1 || p.given[i] === 2));
export const coord = (n: number, i: number) => `${'ABCDEFGH'[i % n]}${((i / n) | 0) + 1}`;

/* =================== 🌉 Island Bridges =================== */
export type Island = { x: number; y: number; need: number };
export type Edge = { a: number; b: number }; // a < b, in a straight line with nothing between
export type Hashi = { n: number; isl: Island[]; edges: Edge[]; sol: number[] /* bridges 0..2 per edge */ };
const HASHI = [{ n: 7, k: 7 }, { n: 9, k: 11 }, { n: 10, k: 15 }];

function lineEdges(isl: Island[]): Edge[] {
  const out: Edge[] = [];
  isl.forEach((p, i) => {
    let best = -1, bd = 1e9;
    isl.forEach((q, j) => { if (q.y === p.y && q.x > p.x && q.x - p.x < bd) { bd = q.x - p.x; best = j; } });
    if (best >= 0) out.push({ a: Math.min(i, best), b: Math.max(i, best) });
    best = -1; bd = 1e9;
    isl.forEach((q, j) => { if (q.x === p.x && q.y > p.y && q.y - p.y < bd) { bd = q.y - p.y; best = j; } });
    if (best >= 0) out.push({ a: Math.min(i, best), b: Math.max(i, best) });
  });
  return out;
}
export const crosses = (isl: Island[], e: Edge, f: Edge) => {
  const A = isl[e.a]!, B = isl[e.b]!, C = isl[f.a]!, D = isl[f.b]!;
  const eh = A.y === B.y, fh = C.y === D.y;
  if (eh === fh) return false;
  const [H1, H2, V1, V2] = eh ? [A, B, C, D] : [C, D, A, B];
  return V1.x > H1.x && V1.x < H2.x && H1.y > V1.y && H1.y < V2.y;
};
export function hashiConnected(isl: Island[], edges: Edge[], b: number[]): boolean {
  const seen = new Set([0]), st = [0];
  while (st.length) {
    const i = st.pop()!;
    edges.forEach((e, k) => {
      if (!b[k]) return;
      const j = e.a === i ? e.b : e.b === i ? e.a : -1;
      if (j >= 0 && !seen.has(j)) { seen.add(j); st.push(j); }
    });
  }
  return seen.size === isl.length;
}
/** count answers (stops at 2): bridges 0..2 per edge, sums = needs, no crossing, all connected */
export function hashiCount(isl: Island[], edges: Edge[]): number {
  const left = isl.map(p => p.need);
  const b = new Array<number>(edges.length).fill(0);
  const cross = edges.map(e => edges.map((f, j) => (crosses(isl, e, f) ? j : -1)).filter(j => j >= 0));
  let count = 0;
  const rec = (k: number) => {
    if (count > 1) return;
    if (k === edges.length) {
      if (left.every(v => v === 0) && hashiConnected(isl, edges, b)) count++;
      return;
    }
    const e = edges[k]!;
    // an island whose last edge is this one must be finished by it
    for (let v = 0; v <= 2; v++) {
      if (v > left[e.a]! || v > left[e.b]!) break;
      if (v && cross[k]!.some(j => j < k && b[j])) break;
      b[k] = v; left[e.a]! -= v; left[e.b]! -= v;
      const doneA = !edges.some((f, j) => j > k && (f.a === e.a || f.b === e.a));
      const doneB = !edges.some((f, j) => j > k && (f.a === e.b || f.b === e.b));
      if ((!doneA || left[e.a] === 0) && (!doneB || left[e.b] === 0)) rec(k + 1);
      b[k] = 0; left[e.a]! += v; left[e.b]! += v;
      if (count > 1) return;
    }
  };
  rec(0);
  return count;
}

export function makeHashi(d: number, r: Rng): Hashi {
  const { n, k } = HASHI[d]!;
  for (let attempt = 0; attempt < 400; attempt++) {
    // grow islands: each new island is in a straight line from an old one, with a gap of at least one square
    const isl: Island[] = [{ x: Math.floor(r() * n), y: Math.floor(r() * n), need: 0 }];
    const taken = new Set([isl[0]!.y * n + isl[0]!.x]);
    const links: [number, number][] = [];
    for (let t = 0; t < 300 && isl.length < k; t++) {
      const from = Math.floor(r() * isl.length), p = isl[from]!;
      const [dx, dy] = pick(r, [[1, 0], [-1, 0], [0, 1], [0, -1]] as const);
      const len = 2 + Math.floor(r() * 3);
      const x = p.x + dx * len, y = p.y + dy * len;
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      let clear = true;
      for (let s = 1; s <= len; s++) { const a = p.x + dx * s, b = p.y + dy * s; if (taken.has(b * n + a) && s < len) clear = false; }
      if (!clear || taken.has(y * n + x)) continue;
      // no island right beside another (keeps the board readable)
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const a = x + u!, b = y + v!; return a >= 0 && b >= 0 && a < n && b < n && taken.has(b * n + a); })) continue;
      isl.push({ x, y, need: 0 });
      taken.add(y * n + x);
      links.push([from, isl.length - 1]);
    }
    if (isl.length < k) continue;
    const edges = lineEdges(isl);
    // the bridges: the growth links (a tree) + a few extra lines, 1 or 2 bridges each, never crossing
    const sol = new Array<number>(edges.length).fill(0);
    const idx = (a: number, b: number) => edges.findIndex(e => e.a === Math.min(a, b) && e.b === Math.max(a, b));
    let bad = false;
    for (const [a, b] of links) {
      const j = idx(a, b);
      if (j < 0) { bad = true; break; }
      sol[j] = r() < 0.4 ? 2 : 1;
    }
    if (bad) continue;
    for (const j of shuffle(r, [...edges.keys()])) if (!sol[j] && r() < 0.35) sol[j] = 1;
    if (edges.some((e, i) => sol[i] && edges.some((f, j) => sol[j] && crosses(isl, e, f)))) continue;
    edges.forEach((e, i) => { isl[e.a]!.need += sol[i]!; isl[e.b]!.need += sol[i]!; });
    if (isl.some(p => p.need < 1 || p.need > 8)) continue;
    if (hashiCount(isl, edges) !== 1) continue;
    return { n, isl, edges, sol };
  }
  // very rare: fall back to an easier board
  return d > 0 ? makeHashi(d - 1, r) : makeHashi(0, r);
}
export function hashiWon(p: Hashi, b: number[]): boolean {
  const have = p.isl.map(() => 0);
  p.edges.forEach((e, i) => { have[e.a]! += b[i]!; have[e.b]! += b[i]!; });
  if (have.some((v, i) => v !== p.isl[i]!.need)) return false;
  if (p.edges.some((e, i) => b[i] && p.edges.some((f, j) => b[j] && crosses(p.isl, e, f)))) return false;
  return hashiConnected(p.isl, p.edges, b);
}

/* =================== 🍱 Picture Sudoku =================== */
export const SUDOKU_PICS = [
  { w: 'apple', e: '🍎' }, { w: 'banana', e: '🍌' }, { w: 'grapes', e: '🍇' }, { w: 'orange', e: '🍊' },
  { w: 'strawberry', e: '🍓' }, { w: 'peach', e: '🍑' },
];
export type Sudoku = { n: number; bw: number; bh: number; sol: number[]; given: boolean[] };
const SUD = [{ n: 4, bw: 2, bh: 2, keep: 7 }, { n: 6, bw: 3, bh: 2, keep: 18 }, { n: 6, bw: 3, bh: 2, keep: 13 }];

export const sudBox = (s: { n: number; bw: number; bh: number }, i: number) => {
  const x = i % s.n, y = (i / s.n) | 0;
  return ((y / s.bh) | 0) * (s.n / s.bw) + ((x / s.bw) | 0);
};
function canPut(s: { n: number; bw: number; bh: number }, g: number[], i: number, v: number) {
  const x = i % s.n, y = (i / s.n) | 0, bx = sudBox(s, i);
  for (let j = 0; j < s.n * s.n; j++) {
    if (j === i || g[j] !== v) continue;
    if (j % s.n === x || ((j / s.n) | 0) === y || sudBox(s, j) === bx) return false;
  }
  return true;
}
export function sudokuCount(s: { n: number; bw: number; bh: number }, g0: number[]): number {
  const g = g0.slice();
  let count = 0;
  const rec = () => {
    if (count > 1) return;
    let best = -1, opts: number[] = [];
    for (let i = 0; i < g.length; i++) {
      if (g[i] !== -1) continue;
      const o = [...Array(s.n).keys()].filter(v => canPut(s, g, i, v));
      if (!o.length) return;
      if (best < 0 || o.length < opts.length) { best = i; opts = o; }
    }
    if (best < 0) { count++; return; }
    for (const v of opts) { g[best] = v; rec(); g[best] = -1; if (count > 1) return; }
  };
  rec();
  return count;
}
export function makeSudoku(d: number, r: Rng): Sudoku {
  const { n, bw, bh, keep } = SUD[d]!;
  const s = { n, bw, bh };
  const g = new Array<number>(n * n).fill(-1);
  const fill = (i: number): boolean => {
    if (i === g.length) return true;
    for (const v of shuffle(r, [...Array(n).keys()])) {
      if (canPut(s, g, i, v)) { g[i] = v; if (fill(i + 1)) return true; g[i] = -1; }
    }
    return false;
  };
  fill(0);
  const sol = g.slice();
  const puz = sol.slice();
  let left = n * n;
  for (const i of shuffle(r, [...Array(n * n).keys()])) {
    if (left <= keep) break;
    const v = puz[i]!;
    puz[i] = -1;
    if (sudokuCount(s, puz) === 1) left--;
    else puz[i] = v;
  }
  return { n, bw, bh, sol, given: puz.map(v => v !== -1) };
}
/** cells that clash with another (same picture in a row, column or box) */
export function sudokuClash(s: Sudoku, g: number[]): Set<number> {
  const bad = new Set<number>();
  g.forEach((v, i) => { if (v >= 0 && !canPut(s, g, i, v)) bad.add(i); });
  return bad;
}
export const sudokuWon = (s: Sudoku, g: number[]) => g.every((v, i) => v === s.sol[i]);
