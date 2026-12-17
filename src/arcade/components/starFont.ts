/* ✨ A tiny star-map font: each capital letter is a few polylines on a 4×6 grid (x right, y down).
   Every corner becomes a star and every stroke a constellation line. */
type Pt = [number, number];
type Glyph = Pt[][];

const O: Pt[] = [[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]];
const P: Pt[] = [[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]];

export const STAR_FONT: Record<string, Glyph> = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.7, 4], [3.3, 4]]],
  B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[0, 0], [3, 0], [3.8, 1], [3.8, 2], [3, 3]]],
  C: [[[4, 0.6], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5.4]]],
  D: [[[0, 0], [0, 6], [2.5, 6], [4, 4.5], [4, 1.5], [2.5, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3.5], [2.5, 3.5]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 3], [2, 6]]],
  J: [[[1, 0], [4, 0]], [[3, 0], [3, 5], [2, 6], [1, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 4]], [[1.5, 3], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [O],
  P: [P],
  Q: [O, [[2.5, 4.5], [4, 6.3]]],
  R: [P, [[2, 3], [4, 6]]],
  S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.5], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
};

export type Constellation = {
  stars: { x: number; y: number; r: number; letter: number }[];
  lines: { x1: number; y1: number; x2: number; y2: number; letter: number }[];
  width: number;
  height: number;
};

const ADV = 6.2; // letter advance (4 wide + gap)

function jitter(i: number): number {
  const s = Math.sin(i * 127.1 + 13.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Lay out a word as stars + lines. A space leaves a small gap; other non-letters are skipped. */
export function constellation(word: string): Constellation {
  const chars = word.toUpperCase().replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim().split('');
  const stars: Constellation['stars'] = [];
  const lines: Constellation['lines'] = [];
  let ox = 0;
  let li = 0;
  for (const ch of chars) {
    if (ch === ' ') {
      ox += ADV * 0.6;
      continue;
    }
    const g = STAR_FONT[ch];
    if (!g) continue;
    const seen = new Set<string>();
    for (const poly of g) {
      poly.forEach(([x, y], pi) => {
        const key = `${x},${y}`;
        if (!seen.has(key)) {
          seen.add(key);
          const j = jitter(stars.length + li * 31);
          // ends of strokes are brighter stars, like real constellations
          const end = pi === 0 || pi === poly.length - 1;
          stars.push({ x: ox + x, y, r: (end ? 0.3 : 0.19) + j * 0.1, letter: li });
        }
        if (pi > 0) {
          const [px, py] = poly[pi - 1]!;
          lines.push({ x1: ox + px, y1: py, x2: ox + x, y2: y, letter: li });
        }
      });
    }
    ox += ADV;
    li++;
  }
  return { stars, lines, width: Math.max(4, ox - (ADV - 4)), height: 6.3 };
}
