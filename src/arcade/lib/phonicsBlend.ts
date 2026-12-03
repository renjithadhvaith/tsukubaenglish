/* 🔤 Phonics blending tiles & high-frequency sight-word helpers (Dec 2026).
   Used in Planet Kizuna comics (tap-to-read sight-word underlines + tap-to-blend word tiles). */

export const SIGHT_WORDS = new Set([
  'a', 'all', 'am', 'an', 'and', 'are', 'at', 'be', 'because', 'by',
  'can', 'come', 'could', 'do', 'does', 'for', 'friend', 'friends', 'from',
  'go', 'has', 'have', 'he', 'here', 'i', 'in', 'is', 'it', 'like', 'live',
  'love', 'many', 'me', 'my', 'no', 'of', 'on', 'one', 'people', 'said',
  'school', 'she', 'should', 'so', 'some', 'the', 'their', 'there', 'they',
  'this', 'to', 'two', 'very', 'want', 'was', 'we', 'were', 'what', 'where',
  'who', 'why', 'with', 'would', 'you', 'your',
]);

/** Strip outer punctuation from a display token to get the plain English word. */
export function cleanWord(token: string): string {
  return token.replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '');
}

/** True when a token is a high-frequency sight word (should be recognized by sight). */
export function isSightWord(token: string): boolean {
  const w = cleanWord(token).toLowerCase();
  return w.length > 0 && SIGHT_WORDS.has(w);
}

/** Multi-letter phonics graphemes (digraphs, vowel teams, r-controlled vowels) ordered longest-first. */
const GRAPHEMES = [
  'igh', 'tch', 'dge', 'eau', 'air', 'ear', 'ure', 'ing',
  'sh', 'ch', 'th', 'wh', 'ph', 'ck', 'ng', 'qu', 'kn', 'wr',
  'ee', 'ea', 'oo', 'ai', 'ay', 'oa', 'ou', 'ow', 'oi', 'oy', 'au', 'aw', 'ew', 'ue', 'ie', 'ei',
  'ar', 'er', 'ir', 'or', 'ur',
  'll', 'ss', 'ff', 'zz', 'tt', 'pp', 'bb', 'dd', 'gg', 'mm', 'nn',
];

/**
 * Split a single English word into tappable phonics sound tiles.
 * Example: "chair" -> ["ch", "air"], "school" -> ["s", "ch", "oo", "l"], "cat" -> ["c", "a", "t"].
 */
export function phonicsTiles(word: string): string[] {
  const w = cleanWord(word).toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return [];
  const tiles: string[] = [];
  let i = 0;
  while (i < w.length) {
    let matched = '';
    for (const g of GRAPHEMES) {
      if (w.startsWith(g, i)) {
        matched = g;
        break;
      }
    }
    if (matched) {
      tiles.push(matched);
      i += matched.length;
    } else {
      tiles.push(w[i] ?? '');
      i += 1;
    }
  }
  return tiles;
}

/** Short spoken approximation for a single phonics tile (so tapping a tile gives a clear sound cue). */
const TILE_SAY: Record<string, string> = {
  a: 'ah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fuh', g: 'guh',
  h: 'huh', i: 'ih', j: 'juh', k: 'kuh', l: 'luh', m: 'mmm', n: 'nnn',
  o: 'aw', p: 'puh', q: 'kwuh', r: 'ruh', s: 'sss', t: 'tuh', u: 'uh',
  v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz',
  sh: 'shh', ch: 'chuh', th: 'thuh', wh: 'wuh', ph: 'fuh', ck: 'kuh',
  ng: 'ing', qu: 'kwuh', kn: 'nnn', wr: 'ruh',
  ee: 'ee', ea: 'ee', oo: 'oo', ai: 'ay', ay: 'ay', oa: 'oh',
  ou: 'ow', ow: 'ow', oi: 'oy', oy: 'oy', au: 'aw', aw: 'aw', ew: 'oo', ue: 'oo', ie: 'ee',
  ar: 'ar', er: 'er', ir: 'er', or: 'or', ur: 'er',
  igh: 'eye', tch: 'chuh', dge: 'juh', air: 'air', ear: 'ear', ing: 'ing',
};

export function soundForTile(tile: string): string {
  return TILE_SAY[tile.toLowerCase()] ?? tile;
}
