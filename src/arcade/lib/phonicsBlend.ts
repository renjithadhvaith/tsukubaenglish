/* 🔤 Phonics blending tiles, phonics rules & high-frequency sight-word helpers (Dec 2026).
   Every tile maps to a verified pre-recorded American Kokoro voice anchor word (public/voice/index.json),
   so tapping a sound tile ALWAYS plays clean, natural American pronunciation — never robotic "n-n-n". */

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
  'igh', 'tch', 'dge', 'air', 'ear', 'ing',
  'sh', 'ch', 'th', 'wh', 'ph', 'ck', 'ng', 'qu', 'kn', 'wr',
  'ee', 'ea', 'oo', 'ai', 'ay', 'oa', 'ou', 'ow', 'oi', 'oy', 'au', 'aw', 'ew', 'ue', 'ie',
  'ar', 'er', 'ir', 'or', 'ur',
  'll', 'ss', 'ff', 'zz', 'tt', 'pp', 'bb', 'dd', 'gg', 'mm', 'nn',
];

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const CONSONANTS = new Set('bcdfghjklmnpqrstvwxyz'.split(''));

/**
 * Split a single English word into tappable phonics sound tiles using real phonics rules:
 * - Magic-e (CVCe): "cake" -> ["c", "a_e", "k"], "bike" -> ["b", "i_e", "k"], "home" -> ["h", "o_e", "m"]
 * - Digraphs & vowel teams: "chair" -> ["ch", "air"], "school" -> ["s", "ch", "oo", "l"]
 * - Short vowels & single consonants: "cat" -> ["c", "a", "t"]
 */
export function phonicsTiles(word: string): string[] {
  const w = cleanWord(word).toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return [];

  // Detect Magic-e (split vowel digraph at the end: ... + vowel + single consonant + silent 'e')
  let base = w;
  let magicVowelIdx = -1;
  if (
    w.length >= 4 &&
    w.endsWith('e') &&
    CONSONANTS.has(w[w.length - 2] ?? '') &&
    VOWELS.has(w[w.length - 3] ?? '') &&
    !VOWELS.has(w[w.length - 4] ?? '')
  ) {
    magicVowelIdx = w.length - 3;
    base = w.slice(0, -1); // silent 'e' is merged into the vowel tile as "a_e", "i_e", etc.
  }

  const tiles: string[] = [];
  let i = 0;
  while (i < base.length) {
    if (i === magicVowelIdx) {
      tiles.push(`${base[i]}_e`);
      i += 1;
      continue;
    }
    let matched = '';
    for (const g of GRAPHEMES) {
      if (base.startsWith(g, i) && !(magicVowelIdx >= i && magicVowelIdx < i + g.length)) {
        matched = g;
        break;
      }
    }
    if (matched) {
      tiles.push(matched);
      i += matched.length;
    } else {
      tiles.push(base[i] ?? '');
      i += 1;
    }
  }
  return tiles;
}

export type TileCue = {
  /** Pre-recorded American Kokoro anchor word (verified in public/voice/index.json) */
  anchor: string;
  /** Short phonics rule cue (English) */
  ruleEn: string;
  /** Short phonics rule cue (Japanese) */
  ruleJa: string;
};

/** Verified Kokoro American voice anchor words + phonics rules for every tile */
const TILE_CUES: Record<string, TileCue> = {
  // Short vowels
  a: { anchor: 'apple', ruleEn: 'short a, as in apple', ruleJa: '短い a（apple の音）' },
  e: { anchor: 'egg', ruleEn: 'short e, as in egg', ruleJa: '短い e（egg の音）' },
  i: { anchor: 'in', ruleEn: 'short i, as in in', ruleJa: '短い i（in の音）' },
  o: { anchor: 'on', ruleEn: 'short o, as in on', ruleJa: '短い o（on の音）' },
  u: { anchor: 'up', ruleEn: 'short u, as in up', ruleJa: '短い u（up の音）' },
  // Magic-e long vowels
  a_e: { anchor: 'cake', ruleEn: 'Magic e! Long a, as in cake', ruleJa: 'マジック e！長い a（cake の音）' },
  e_e: { anchor: 'tree', ruleEn: 'Magic e! Long e, as in tree', ruleJa: 'マジック e！長い e（tree の音）' },
  i_e: { anchor: 'bike', ruleEn: 'Magic e! Long i, as in bike', ruleJa: 'マジック e！長い i（bike の音）' },
  o_e: { anchor: 'home', ruleEn: 'Magic e! Long o, as in home', ruleJa: 'マジック e！長い o（home の音）' },
  u_e: { anchor: 'music', ruleEn: 'Magic e! Long u, as in music', ruleJa: 'マジック e！長い u（music の音）' },
  // Single consonants (including doubled consonants)
  b: { anchor: 'ball', ruleEn: 'b, as in ball', ruleJa: 'b（ball の最初の音）' },
  bb: { anchor: 'ball', ruleEn: 'double b, one sound as in ball', ruleJa: 'bb は1つの音（ball）' },
  c: { anchor: 'cat', ruleEn: 'hard c, as in cat', ruleJa: 'c（cat の最初の音）' },
  d: { anchor: 'dog', ruleEn: 'd, as in dog', ruleJa: 'd（dog の最初の音）' },
  dd: { anchor: 'dog', ruleEn: 'double d, one sound as in dog', ruleJa: 'dd は1つの音（dog）' },
  f: { anchor: 'fish', ruleEn: 'f, top teeth on lip as in fish', ruleJa: 'f（fish の最初の音）' },
  ff: { anchor: 'fish', ruleEn: 'double f, one sound as in fish', ruleJa: 'ff は1つの音（fish）' },
  g: { anchor: 'girl', ruleEn: 'g, as in girl', ruleJa: 'g（girl の最初の音）' },
  gg: { anchor: 'egg', ruleEn: 'double g, one sound as in egg', ruleJa: 'gg は1つの音（egg）' },
  h: { anchor: 'hat', ruleEn: 'h, breathy sound as in hat', ruleJa: 'h（hat の最初の音）' },
  j: { anchor: 'jump', ruleEn: 'j, as in jump', ruleJa: 'j（jump の最初の音）' },
  k: { anchor: 'key', ruleEn: 'k, crisp puff as in key', ruleJa: 'k（key の最初の音）' },
  l: { anchor: 'lion', ruleEn: 'l, tongue tip up as in lion', ruleJa: 'l（lion の最初の音）' },
  ll: { anchor: 'ball', ruleEn: 'double l, one sound as in ball', ruleJa: 'll は1つの音（ball）' },
  m: { anchor: 'milk', ruleEn: 'm, lips closed as in milk', ruleJa: 'm（milk の最初の音）' },
  mm: { anchor: 'milk', ruleEn: 'double m, one sound as in milk', ruleJa: 'mm は1つの音（milk）' },
  n: { anchor: 'nose', ruleEn: 'n, tongue up as in nose', ruleJa: 'n（nose の最初の音）' },
  nn: { anchor: 'nose', ruleEn: 'double n, one sound as in nose', ruleJa: 'nn は1つの音（nose）' },
  p: { anchor: 'pen', ruleEn: 'p, puff of air as in pen', ruleJa: 'p（pen の最初の音）' },
  pp: { anchor: 'apple', ruleEn: 'double p, one sound as in apple', ruleJa: 'pp は1つの音（apple）' },
  q: { anchor: 'queen', ruleEn: 'q, as in queen', ruleJa: 'q（queen の最初の音）' },
  qu: { anchor: 'queen', ruleEn: 'qu together, as in queen', ruleJa: 'qu はセットで（queen）' },
  r: { anchor: 'red', ruleEn: 'r, tongue curled back as in red', ruleJa: 'r（red の最初の音）' },
  s: { anchor: 'sun', ruleEn: 's, hiss as in sun', ruleJa: 's（sun の最初の音）' },
  ss: { anchor: 'sun', ruleEn: 'double s, one sound as in sun', ruleJa: 'ss は1つの音（sun）' },
  t: { anchor: 'top', ruleEn: 't, crisp puff as in top', ruleJa: 't（top の最初の音）' },
  tt: { anchor: 'top', ruleEn: 'double t, one sound as in top', ruleJa: 'tt は1つの音（top）' },
  v: { anchor: 'van', ruleEn: 'v, buzz lip as in van', ruleJa: 'v（van の最初の音）' },
  w: { anchor: 'water', ruleEn: 'w, round lips as in water', ruleJa: 'w（water の最初の音）' },
  x: { anchor: 'box', ruleEn: 'x = ks, as in box', ruleJa: 'x は ks の音（box）' },
  y: { anchor: 'yellow', ruleEn: 'y, as in yellow', ruleJa: 'y（yellow の最初の音）' },
  z: { anchor: 'zoo', ruleEn: 'z, buzz as in zoo', ruleJa: 'z（zoo の最初の音）' },
  zz: { anchor: 'zoo', ruleEn: 'double z, one sound as in zoo', ruleJa: 'zz は1つの音（zoo）' },
  // Consonant digraphs
  sh: { anchor: 'ship', ruleEn: 'Digraph sh (2 letters, 1 sound), as in ship', ruleJa: '2文字で1音 sh（ship）' },
  ch: { anchor: 'chair', ruleEn: 'Digraph ch, as in chair', ruleJa: '2文字で1音 ch（chair）' },
  th: { anchor: 'think', ruleEn: 'Digraph th (tongue out!), as in think', ruleJa: '舌を出して th（think）' },
  wh: { anchor: 'whale', ruleEn: 'Digraph wh, as in whale', ruleJa: '2文字で1音 wh（whale）' },
  ph: { anchor: 'elephant', ruleEn: 'ph sounds like f, as in elephant', ruleJa: 'ph は f の音（elephant）' },
  ck: { anchor: 'duck', ruleEn: 'ck = one k sound, as in duck', ruleJa: 'ck で1つの k（duck）' },
  ng: { anchor: 'ring', ruleEn: 'ng together, as in ring', ruleJa: 'ng（ring の終わりの音）' },
  ing: { anchor: 'sing', ruleEn: '-ing ending, as in sing', ruleJa: '-ing（sing の終わりの音）' },
  kn: { anchor: 'no', ruleEn: 'Silent k! kn sounds like n', ruleJa: 'k は発音しない（n の音）' },
  wr: { anchor: 'red', ruleEn: 'Silent w! wr sounds like r', ruleJa: 'w は発音しない（r の音）' },
  tch: { anchor: 'chair', ruleEn: 'tch = ch sound, as in chair', ruleJa: 'tch は ch の音' },
  dge: { anchor: 'jump', ruleEn: 'dge = j sound, as in jump', ruleJa: 'dge は j の音' },
  // Vowel teams & r-controlled vowels
  ee: { anchor: 'tree', ruleEn: 'Vowel team ee (long e), as in tree', ruleJa: '長い e の音（tree）' },
  ea: { anchor: 'tea', ruleEn: 'Vowel team ea (long e), as in tea', ruleJa: '長い e の音（tea）' },
  oo: { anchor: 'moon', ruleEn: 'Vowel team oo, as in moon', ruleJa: 'oo の音（moon）' },
  ai: { anchor: 'rain', ruleEn: 'Vowel team ai (long a), as in rain', ruleJa: '長い a の音（rain）' },
  ay: { anchor: 'cake', ruleEn: 'Vowel team ay (long a), as in cake', ruleJa: '長い a の音（cake）' },
  oa: { anchor: 'boat', ruleEn: 'Vowel team oa (long o), as in boat', ruleJa: '長い o の音（boat）' },
  ou: { anchor: 'house', ruleEn: 'Vowel team ou, as in house', ruleJa: 'ou の音（house）' },
  ow: { anchor: 'snow', ruleEn: 'Vowel team ow, as in snow', ruleJa: 'ow の音（snow）' },
  oi: { anchor: 'oil', ruleEn: 'Diphthong oi, as in oil', ruleJa: 'oi の音（oil）' },
  oy: { anchor: 'oil', ruleEn: 'Diphthong oy, as in oil', ruleJa: 'oy の音（oil）' },
  au: { anchor: 'walk', ruleEn: 'Vowel team au, as in walk', ruleJa: 'au の音（walk）' },
  aw: { anchor: 'walk', ruleEn: 'Vowel team aw, as in walk', ruleJa: 'aw の音（walk）' },
  ew: { anchor: 'two', ruleEn: 'Vowel team ew, as in two', ruleJa: 'ew の音（two）' },
  ue: { anchor: 'two', ruleEn: 'Vowel team ue, as in two', ruleJa: 'ue の音（two）' },
  ie: { anchor: 'bike', ruleEn: 'Vowel team ie, as in bike', ruleJa: 'ie の音（bike）' },
  igh: { anchor: 'light', ruleEn: 'igh = long i, as in light', ruleJa: 'igh は長い i（light）' },
  ar: { anchor: 'car', ruleEn: 'Bossy r! ar, as in car', ruleJa: 'ar の音（car）' },
  er: { anchor: 'water', ruleEn: 'Bossy r! er, as in water', ruleJa: 'er の音（water）' },
  ir: { anchor: 'bird', ruleEn: 'Bossy r! ir, as in bird', ruleJa: 'ir の音（bird）' },
  or: { anchor: 'fork', ruleEn: 'Bossy r! or, as in fork', ruleJa: 'or の音（fork）' },
  ur: { anchor: 'girl', ruleEn: 'Bossy r! ur, as in girl', ruleJa: 'ur の音（girl）' },
  air: { anchor: 'air', ruleEn: 'air, as in chair', ruleJa: 'air の音（chair）' },
  ear: { anchor: 'ear', ruleEn: 'ear, as in ear', ruleJa: 'ear の音（ear）' },
};

export function cueForTile(tile: string): TileCue {
  const key = tile.toLowerCase();
  return TILE_CUES[key] ?? { anchor: key, ruleEn: `${tile} sound`, ruleJa: `${tile} の音` };
}
