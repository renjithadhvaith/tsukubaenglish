/* 🌱 Little Number World — Pure Game Engine, Adaptive Progress & Round Generators
   Supports two learning experiences in one 3D clay world:
   - Baby Explorer (ages 2–3, 1–10, gentle adaptive range, zero timers/failure)
   - Grade 3 English Explorer ("How many? Let's count and play.", 1–20, classroom TV & pair practice) */

export type NwMode = 'baby' | 'grade3';

export type BabyActivityId =
  | 'count_together'
  | 'feed_animal'
  | 'find_number'
  | 'quantity_match'
  | 'pop_count'
  | 'baby_train';

export type Grade3ActivityId =
  | 'how_many'
  | 'listen_find'
  | 'treasure_hunt'
  | 'fruit_market'
  | 'missing_number'
  | 'shape_counter'
  | 'g3_train'
  | 'qa_challenge';

export type NwActivityId = BabyActivityId | Grade3ActivityId;

export type NwCategory = 'all' | 'fruit' | 'classroom' | 'nature' | 'animals' | 'shapes';

export type NwDifficulty = 'gentle' | 'standard' | 'challenge';

export type NwObjectKind =
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'carrot'
  | 'grape'
  | 'orange'
  | 'pencil'
  | 'eraser'
  | 'ruler'
  | 'crayon'
  | 'book'
  | 'ball'
  | 'star'
  | 'flower'
  | 'balloon'
  | 'dog'
  | 'rabbit'
  | 'elephant'
  | 'lion'
  | 'cat'
  | 'panda'
  | 'giraffe'
  | 'penguin'
  | 'circle'
  | 'triangle'
  | 'square';

export interface NwObjectDef {
  id: NwObjectKind;
  singular: string;
  plural: string;
  ja: string;
  emoji: string;
  category: Exclude<NwCategory, 'all'>;
  color: number;
  accent: number;
  cssColor: string;
  babyFriendly: boolean;
}

export const NUMBER_WORDS: readonly string[] = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
];

export function numberToWord(n: number): string {
  const clamped = Math.max(0, Math.min(20, Math.round(n)));
  return NUMBER_WORDS[clamped] ?? String(clamped);
}

export function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

export const NW_OBJECTS: readonly NwObjectDef[] = [
  { id: 'apple', singular: 'apple', plural: 'apples', ja: 'りんご', emoji: '🍎', category: 'fruit', color: 0xe94f4f, accent: 0x4ca954, cssColor: '#e94f4f', babyFriendly: true },
  { id: 'banana', singular: 'banana', plural: 'bananas', ja: 'バナナ', emoji: '🍌', category: 'fruit', color: 0xf7cf47, accent: 0x9b6b2f, cssColor: '#f7cf47', babyFriendly: true },
  { id: 'strawberry', singular: 'strawberry', plural: 'strawberries', ja: 'いちご', emoji: '🍓', category: 'fruit', color: 0xef4b6c, accent: 0x49a653, cssColor: '#ef4b6c', babyFriendly: true },
  { id: 'carrot', singular: 'carrot', plural: 'carrots', ja: 'にんじん', emoji: '🥕', category: 'fruit', color: 0xf4822e, accent: 0x4ca954, cssColor: '#f4822e', babyFriendly: true },
  { id: 'grape', singular: 'grape', plural: 'grapes', ja: 'ぶどう', emoji: '🍇', category: 'fruit', color: 0x8b5cf6, accent: 0x4ca954, cssColor: '#8b5cf6', babyFriendly: true },
  { id: 'orange', singular: 'orange', plural: 'oranges', ja: 'オレンジ', emoji: '🍊', category: 'fruit', color: 0xf97316, accent: 0x4ca954, cssColor: '#f97316', babyFriendly: true },
  { id: 'pencil', singular: 'pencil', plural: 'pencils', ja: 'えんぴつ', emoji: '✏️', category: 'classroom', color: 0xf6c344, accent: 0xf29db5, cssColor: '#f6c344', babyFriendly: false },
  { id: 'eraser', singular: 'eraser', plural: 'erasers', ja: 'けしごむ', emoji: '🧽', category: 'classroom', color: 0x6cb8f7, accent: 0xf6f6f6, cssColor: '#6cb8f7', babyFriendly: false },
  { id: 'ruler', singular: 'ruler', plural: 'rulers', ja: 'じょうぎ', emoji: '📏', category: 'classroom', color: 0xe6b57c, accent: 0x7b5630, cssColor: '#e6b57c', babyFriendly: false },
  { id: 'crayon', singular: 'crayon', plural: 'crayons', ja: 'クレヨン', emoji: '🖍️', category: 'classroom', color: 0xff6b8b, accent: 0x4b3556, cssColor: '#ff6b8b', babyFriendly: true },
  { id: 'book', singular: 'book', plural: 'books', ja: 'ほん', emoji: '📘', category: 'classroom', color: 0x5c8df6, accent: 0xfdf7e7, cssColor: '#5c8df6', babyFriendly: false },
  { id: 'ball', singular: 'ball', plural: 'balls', ja: 'ボール', emoji: '⚽', category: 'nature', color: 0x52c4b8, accent: 0xffd24d, cssColor: '#52c4b8', babyFriendly: true },
  { id: 'star', singular: 'star', plural: 'stars', ja: 'ほし', emoji: '⭐', category: 'nature', color: 0xffcb3c, accent: 0xfff1a8, cssColor: '#ffcb3c', babyFriendly: true },
  { id: 'flower', singular: 'flower', plural: 'flowers', ja: 'おはな', emoji: '🌼', category: 'nature', color: 0xff86b6, accent: 0xffd54f, cssColor: '#ff86b6', babyFriendly: true },
  { id: 'balloon', singular: 'balloon', plural: 'balloons', ja: 'ふうせん', emoji: '🎈', category: 'nature', color: 0xff6e6e, accent: 0xffffff, cssColor: '#ff6e6e', babyFriendly: true },
  { id: 'dog', singular: 'dog', plural: 'dogs', ja: 'いぬ', emoji: '🐶', category: 'animals', color: 0xc98a52, accent: 0x6b4226, cssColor: '#c98a52', babyFriendly: true },
  { id: 'rabbit', singular: 'rabbit', plural: 'rabbits', ja: 'うさぎ', emoji: '🐰', category: 'animals', color: 0xfff5ec, accent: 0xff9bb3, cssColor: '#ffe8f0', babyFriendly: true },
  { id: 'elephant', singular: 'elephant', plural: 'elephants', ja: 'ぞう', emoji: '🐘', category: 'animals', color: 0x8ec5f8, accent: 0xb9dcff, cssColor: '#8ec5f8', babyFriendly: true },
  { id: 'lion', singular: 'lion', plural: 'lions', ja: 'ライオン', emoji: '🦁', category: 'animals', color: 0xf7c35c, accent: 0xd47e36, cssColor: '#f7c35c', babyFriendly: true },
  { id: 'cat', singular: 'cat', plural: 'cats', ja: 'ねこ', emoji: '🐱', category: 'animals', color: 0xf59e0b, accent: 0xfde68a, cssColor: '#f59e0b', babyFriendly: true },
  { id: 'panda', singular: 'panda', plural: 'pandas', ja: 'パンダ', emoji: '🐼', category: 'animals', color: 0x334155, accent: 0xf8fafc, cssColor: '#e2e8f0', babyFriendly: true },
  { id: 'giraffe', singular: 'giraffe', plural: 'giraffes', ja: 'キリン', emoji: '🦒', category: 'animals', color: 0xeab308, accent: 0xb45309, cssColor: '#eab308', babyFriendly: true },
  { id: 'penguin', singular: 'penguin', plural: 'penguins', ja: 'ペンギン', emoji: '🐧', category: 'animals', color: 0x2563eb, accent: 0xf97316, cssColor: '#3b82f6', babyFriendly: true },
  { id: 'circle', singular: 'circle', plural: 'circles', ja: 'まる', emoji: '🔵', category: 'shapes', color: 0x4ea3f5, accent: 0x9cd0ff, cssColor: '#4ea3f5', babyFriendly: true },
  { id: 'triangle', singular: 'triangle', plural: 'triangles', ja: 'さんかく', emoji: '🔺', category: 'shapes', color: 0xff7058, accent: 0xffb3a6, cssColor: '#ff7058', babyFriendly: false },
  { id: 'square', singular: 'square', plural: 'squares', ja: 'しかく', emoji: '🟩', category: 'shapes', color: 0x56c271, accent: 0xa2e5b2, cssColor: '#56c271', babyFriendly: false },
];

/** Default vocabulary category for each Grade 3 Let's Try 1 unit. */
export function defaultCategoryForGrade3Unit(unitId: string): NwCategory {
  if (unitId === 'u5') return 'fruit';
  if (unitId === 'u7') return 'shapes';
  if (unitId === 'u8') return 'classroom';
  if (unitId === 'u9') return 'animals';
  return 'all';
}

export const NW_OBJECT_MAP: Record<NwObjectKind, NwObjectDef> = NW_OBJECTS.reduce(
  (acc, obj) => {
    acc[obj.id] = obj;
    return acc;
  },
  {} as Record<NwObjectKind, NwObjectDef>,
);

export function formatQuantity(kind: NwObjectKind, count: number): string {
  const def = NW_OBJECT_MAP[kind];
  const word = numberToWord(count);
  return `${capitalize(word)} ${count === 1 ? def.singular : def.plural}`;
}

export function pluralName(kind: NwObjectKind, count: number): string {
  const def = NW_OBJECT_MAP[kind];
  return count === 1 ? def.singular : def.plural;
}

export interface ActivityMeta {
  id: NwActivityId;
  mode: NwMode;
  title: string;
  ja: string;
  emoji: string;
  shortDesc: string;
}

export const BABY_ACTIVITIES: readonly ActivityMeta[] = [
  { id: 'count_together', mode: 'baby', title: 'Count Together', ja: 'いっしょにかぞえよう', emoji: '🍎', shortDesc: 'Tap each object to count aloud 1–10' },
  { id: 'feed_animal', mode: 'baby', title: 'Feed the Animal', ja: 'どうぶつにごはん', emoji: '🐰', shortDesc: 'Give the exact number of treats to Rabbit or Elephant' },
  { id: 'find_number', mode: 'baby', title: 'Find the Number', ja: 'おなじかずをみつけよう', emoji: '🔍', shortDesc: 'Tap the group that matches the number' },
  { id: 'quantity_match', mode: 'baby', title: 'Number & Stars', ja: 'かずとすうじマッチ', emoji: '⭐', shortDesc: 'Match quantities with numerals both ways' },
  { id: 'pop_count', mode: 'baby', title: 'Pop & Count', ja: 'ふうせんパチン！', emoji: '🎈', shortDesc: 'Pop colourful balloons and count together' },
  { id: 'baby_train', mode: 'baby', title: 'Little Number Train', ja: 'すうじのきしゃ', emoji: '🚂', shortDesc: 'Put numbered train carriages in order' },
];

export const GRADE3_ACTIVITIES: readonly ActivityMeta[] = [
  { id: 'how_many', mode: 'grade3', title: 'How Many?', ja: 'いくつあるかな？', emoji: '🍎', shortDesc: 'Ask and answer "How many ...?" (1–20)' },
  { id: 'listen_find', mode: 'grade3', title: 'Listen & Find', ja: 'きいてさがそう', emoji: '👂', shortDesc: 'Listen to the target quantity and find it' },
  { id: 'treasure_hunt', mode: 'grade3', title: 'Classroom Treasure Hunt', ja: 'きょうしつたからさがし', emoji: '✏️', shortDesc: 'Count hidden classroom objects among up to 20 items' },
  { id: 'fruit_market', mode: 'grade3', title: 'Fruit Market', ja: 'フルーツマーケット', emoji: '🏪', shortDesc: 'Role-play shopkeeper & customer dialogue' },
  { id: 'missing_number', mode: 'grade3', title: 'Missing Number', ja: 'かくれたすうじ', emoji: '🧩', shortDesc: 'Find the missing number in 1–20 sequences' },
  { id: 'shape_counter', mode: 'grade3', title: 'Shape Counter', ja: 'かたちをかぞえよう', emoji: '🔺', shortDesc: 'Count circles, triangles, squares & stars' },
  { id: 'g3_train', mode: 'grade3', title: 'Number Train 1–20', ja: 'すうじのきしゃ 1〜20', emoji: '🚂', shortDesc: 'Order, missing-number & listening train challenges' },
  { id: 'qa_challenge', mode: 'grade3', title: 'Q&A Challenge', ja: 'しつもん＆こたえ', emoji: '💬', shortDesc: 'Pair & class speaking practice: "How many ...?"' },
];

/* ================= 3D / 2D Non-Overlapping Scene Item Layout ================= */

export interface SceneItem {
  id: string;
  kind: NwObjectKind;
  /** World X in [-5.4, 5.4] for Three.js, also mapped to % for 2D fallback */
  x: number;
  /** World Y height offset */
  y: number;
  /** World Z in [-2.6, 2.6] */
  z: number;
  /** Normalized 2D fallback coordinates in [8, 92] % */
  px: number;
  py: number;
  isTarget: boolean;
  counted: boolean;
  popped: boolean;
  inBasket: boolean;
  /** Distinct balloon/crayon tint override */
  tintHex?: number;
  tintCss?: string;
}

const BALLOON_PALETTE: readonly [number, string][] = [
  [0xff6b81, '#ff6b81'],
  [0xffa502, '#ffa502'],
  [0xffd32a, '#ffd32a'],
  [0x2ed573, '#2ed573'],
  [0x1e90ff, '#1e90ff'],
  [0xa55eea, '#a55eea'],
  [0xff7f50, '#ff7f50'],
  [0x00d2d3, '#00d2d3'],
];

export function seededRng(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function shuffleWith<T>(arr: readonly T[], rnd: () => number): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

/** Generate up to 20 well-spaced, non-overlapping 3D & 2D coordinates. */
export function generatePositions(
  count: number,
  seed: number,
  floating = false,
): Array<{ x: number; y: number; z: number; px: number; py: number }> {
  const n = Math.max(1, Math.min(20, count));
  const rnd = seededRng(seed);
  // Choose balanced grid columns/rows so items never overlap even at 20 objects
  const cols = n <= 3 ? n : n <= 6 ? 3 : n <= 10 ? 5 : n <= 15 ? 5 : 5;
  const rows = Math.ceil(n / cols);
  const out: Array<{ x: number; y: number; z: number; px: number; py: number }> = [];

  const spreadX = cols <= 3 ? 6.0 : 9.2;
  const spreadZ = rows === 1 ? 0 : rows === 2 ? 2.6 : rows === 3 ? 3.8 : 4.4;

  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const itemsInRow = r === rows - 1 ? n - r * cols : cols;
    const c = i % cols;
    const u = itemsInRow === 1 ? 0.5 : c / (itemsInRow - 1);
    const v = rows === 1 ? 0.5 : r / (rows - 1);

    // Subtle organic jitter while guaranteeing generous separation
    const jx = (rnd() - 0.5) * (cols >= 5 ? 0.36 : 0.48);
    const jz = (rnd() - 0.5) * (rows >= 4 ? 0.22 : 0.32);

    const x = (u - 0.5) * spreadX + jx;
    const z = (v - 0.5) * spreadZ + jz;
    const y = floating ? 1.55 + (rnd() - 0.5) * 0.55 : 0;

    // 2D fallback percentage coordinates (strictly inside [10%, 90%] x [16%, 84%])
    const px = Math.max(10, Math.min(90, 12 + u * 76 + (rnd() - 0.5) * 3));
    const py = Math.max(16, Math.min(84, 20 + v * 60 + (rnd() - 0.5) * 3));

    out.push({ x, y, z, px, py });
  }
  return out;
}

/* ================= Counting Logic (Zero Double-Counting) ================= */

export interface CountActionResult {
  items: SceneItem[];
  countedTotal: number;
  newlyCounted: boolean;
  isComplete: boolean;
}

/** Tap an object in Count Together or Pop & Count.
    Repeatedly touching an already-counted/popped item NEVER increments the count. */
export function markItemCounted(
  items: readonly SceneItem[],
  itemId: string,
  popMode = false,
): CountActionResult {
  let newlyCounted = false;
  const next = items.map((it) => {
    if (it.id !== itemId) return it;
    if (it.counted || (popMode && it.popped)) return it;
    newlyCounted = true;
    return popMode ? { ...it, counted: true, popped: true } : { ...it, counted: true };
  });
  const targets = next.filter((it) => it.isTarget);
  const countedTotal = targets.filter((it) => it.counted).length;
  return {
    items: next,
    countedTotal,
    newlyCounted,
    isComplete: targets.length > 0 && countedTotal === targets.length,
  };
}

/** Toggle an item into or out of the animal's basket in Feed the Animal. */
export function toggleBasketItem(
  items: readonly SceneItem[],
  itemId: string,
  putInBasket?: boolean,
): { items: SceneItem[]; basketCount: number; changed: boolean } {
  let changed = false;
  const next = items.map((it) => {
    if (it.id !== itemId) return it;
    const want = putInBasket !== undefined ? putInBasket : !it.inBasket;
    if (it.inBasket === want) return it;
    changed = true;
    return { ...it, inBasket: want };
  });
  return {
    items: next,
    basketCount: next.filter((it) => it.inBasket).length,
    changed,
  };
}

export type BasketCheckStatus = 'exact' | 'too_few' | 'too_many';

export function checkBasketQuantity(basketCount: number, targetCount: number): BasketCheckStatus {
  if (basketCount === targetCount) return 'exact';
  return basketCount < targetCount ? 'too_few' : 'too_many';
}

/* ================= Round State Types ================= */

export interface GroupChoice {
  id: string;
  count: number;
  kind: NwObjectKind;
  isCorrect: boolean;
}

export interface TrainCoachColor {
  num: number;
  name: string;
  hex: number;
  css: string;
  roofCss: string;
  textCss: string;
}

/** 10 bright, unmistakably distinct colours for the Little Number Train coaches (1–10). */
export const TRAIN_COACH_COLORS: readonly TrainCoachColor[] = [
  { num: 1, name: 'Bright Red', hex: 0xef476f, css: '#EF476F', roofCss: '#C92D55', textCss: '#FFFFFF' },
  { num: 2, name: 'Tangerine Orange', hex: 0xff8a2b, css: '#FF8A2B', roofCss: '#D96A12', textCss: '#FFFFFF' },
  { num: 3, name: 'Sunny Yellow', hex: 0xffd23f, css: '#FFD23F', roofCss: '#E0AE14', textCss: '#1E2A3A' },
  { num: 4, name: 'Grass Green', hex: 0x2ec46b, css: '#2EC46B', roofCss: '#1D994F', textCss: '#FFFFFF' },
  { num: 5, name: 'Bright Teal', hex: 0x14b8a6, css: '#14B8A6', roofCss: '#0D8F81', textCss: '#FFFFFF' },
  { num: 6, name: 'Sky Blue', hex: 0x3b82f6, css: '#3B82F6', roofCss: '#2363CC', textCss: '#FFFFFF' },
  { num: 7, name: 'Royal Indigo', hex: 0x5b5ce6, css: '#5B5CE6', roofCss: '#3F40BF', textCss: '#FFFFFF' },
  { num: 8, name: 'Vivid Purple', hex: 0xa855f7, css: '#A855F7', roofCss: '#8333D4', textCss: '#FFFFFF' },
  { num: 9, name: 'Bubblegum Pink', hex: 0xf472b6, css: '#F472B6', roofCss: '#D14B92', textCss: '#1E2A3A' },
  { num: 10, name: 'Warm Caramel', hex: 0xa86434, css: '#A86434', roofCss: '#824921', textCss: '#FFFFFF' },
];

export function coachColorFor(num: number): TrainCoachColor {
  const idx = ((Math.max(1, Math.round(num)) - 1) % TRAIN_COACH_COLORS.length);
  return TRAIN_COACH_COLORS[idx]!;
}

export interface TrainState {
  start: number;
  length: number;
  slots: Array<number | null>; // fixed numbers or null blanks
  tray: number[]; // draggable / tappable carriages
  variant: 'order' | 'missing' | 'mixed' | 'listen';
  listenTarget?: number | undefined;
}

export interface FruitMarketState {
  fruit: NwObjectKind;
  quantity: number;
  role: 'shopkeeper' | 'customer';
  step: number; // 0..5 dialogue steps
  packedCount: number;
}

export interface NwRound {
  seed: number;
  mode: NwMode;
  activity: NwActivityId;
  targetKind: NwObjectKind;
  targetCount: number;
  totalVisible: number;
  animal?: 'rabbit' | 'elephant' | 'lion';
  items: SceneItem[];
  /** For Find the Number, Quantity Match, Listen & Find */
  groups?: GroupChoice[] | undefined;
  /** For Quantity Match direction */
  matchDirection?: 'stars_to_num' | 'num_to_stars' | undefined;
  /** Number button choices for How Many?, Missing Number, Shape Counter, Quantity Match */
  numberChoices?: number[] | undefined;
  /** For Missing Number */
  sequence?: Array<number | null>;
  missingIndex?: number;
  /** For Number Train */
  train?: TrainState;
  /** For Fruit Market */
  market?: FruitMarketState;
  /** For Q&A Challenge */
  qaWithNoun?: boolean;
  /** Spoken & displayed prompt */
  promptEn: string;
  promptJa: string;
  answerEn: string;
}

/* ================= Round Generation ================= */

export interface RoundConfig {
  mode: NwMode;
  activity: NwActivityId;
  maxNumber: number; // Baby: 3, 5, or 10; Grade 3: 10 or 20
  optionCount: number; // Baby: 3, 5, 10; Grade 3: 5, 10, 15, 20
  category: NwCategory;
  difficulty: NwDifficulty;
  seed?: number;
  forceDirection?: 'stars_to_num' | 'num_to_stars';
  trainVariant?: 'order' | 'missing' | 'mixed' | 'listen';
}

export function objectsForCategory(category: NwCategory, babyOnly: boolean): NwObjectDef[] {
  let list = NW_OBJECTS.filter((o) => o.id !== 'balloon');
  if (category !== 'all') {
    list = list.filter((o) => o.category === category);
  }
  if (babyOnly) {
    const bf = list.filter((o) => o.babyFriendly);
    if (bf.length > 0) list = bf;
  }
  return list.length > 0 ? list : [NW_OBJECT_MAP.apple, NW_OBJECT_MAP.star, NW_OBJECT_MAP.flower];
}

function pickDistinctNumbers(
  target: number,
  min: number,
  max: number,
  total: number,
  rnd: () => number,
): number[] {
  const set = new Set<number>([target]);
  const pool: number[] = [];
  for (let n = min; n <= max; n++) {
    if (n !== target) pool.push(n);
  }
  const shuffled = shuffleWith(pool, rnd);
  for (const n of shuffled) {
    if (set.size >= total) break;
    set.add(n);
  }
  return shuffleWith(Array.from(set), rnd);
}

export function generateRound(cfg: RoundConfig): NwRound {
  const seed = cfg.seed ?? Math.floor(Date.now() % 1000000) + Math.floor(Math.random() * 9999);
  const rnd = seededRng(seed);
  const isBaby = cfg.mode === 'baby';
  const maxN = isBaby ? Math.max(3, Math.min(10, cfg.maxNumber)) : Math.max(5, Math.min(20, cfg.maxNumber));
  const clampedOptions = Math.max(3, Math.min(20, cfg.optionCount));

  const pool = objectsForCategory(cfg.category, isBaby);
  const pickObj = () => pool[Math.floor(rnd() * pool.length)]!;
  const randInt = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));

  // 1. BABY: Count Together
  if (cfg.activity === 'count_together') {
    const obj = pickObj();
    const targetCount = randInt(1, maxN);
    const pos = generatePositions(targetCount, seed + 7, false);
    const items: SceneItem[] = pos.map((p, i) => ({
      id: `item-${i}`,
      kind: obj.id,
      ...p,
      isTarget: true,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: obj.id,
      targetCount,
      totalVisible: targetCount,
      items,
      promptEn: `Let's count the ${obj.plural}!`,
      promptJa: `${obj.ja}をいっしょにかぞえよう！`,
      answerEn: `${formatQuantity(obj.id, targetCount)}!`,
    };
  }

  // 2. BABY: Feed the Animal (Rabbit, Elephant, or Friendly Baby Lion Cub)
  if (cfg.activity === 'feed_animal') {
    const animals: Array<'rabbit' | 'elephant' | 'lion'> = ['rabbit', 'elephant', 'lion'];
    const animal = animals[Math.floor(rnd() * animals.length)]!;
    const treatKind: NwObjectKind = animal === 'rabbit' ? 'carrot' : animal === 'elephant' ? 'apple' : 'banana';
    const targetCount = randInt(1, Math.min(maxN, clampedOptions));
    const totalVisible = Math.min(20, Math.max(targetCount + 2, Math.min(clampedOptions, targetCount + 4)));
    const pos = generatePositions(totalVisible, seed + 13, false);
    const items: SceneItem[] = pos.map((p, i) => ({
      id: `treat-${i}`,
      kind: treatKind,
      ...p,
      isTarget: true,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    const treatWord = pluralName(treatKind, targetCount);
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: treatKind,
      targetCount,
      totalVisible,
      animal,
      items,
      promptEn: `Can you give me ${numberToWord(targetCount)} ${treatWord}?`,
      promptJa: `${NW_OBJECT_MAP[treatKind].ja}を ${targetCount}こ あげてね！`,
      answerEn: `${formatQuantity(treatKind, targetCount)}!`,
    };
  }

  // 3. BABY: Find the Number
  if (cfg.activity === 'find_number') {
    const obj = pickObj();
    const targetCount = randInt(1, maxN);
    const groupCount = cfg.difficulty === 'gentle' ? 2 : cfg.difficulty === 'standard' ? 3 : 4;
    const counts = pickDistinctNumbers(targetCount, 1, Math.max(maxN, groupCount), groupCount, rnd);
    const groups: GroupChoice[] = counts.map((c, idx) => ({
      id: `grp-${idx}`,
      count: c,
      kind: obj.id,
      isCorrect: c === targetCount,
    }));
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: obj.id,
      targetCount,
      totalVisible: counts.reduce((a, b) => a + b, 0),
      items: [],
      groups,
      promptEn: `Find ${numberToWord(targetCount)} ${pluralName(obj.id, targetCount)}!`,
      promptJa: `${targetCount}この グループを タップしよう！`,
      answerEn: `${formatQuantity(obj.id, targetCount)}!`,
    };
  }

  // 4. BABY: Number and Quantity Match
  if (cfg.activity === 'quantity_match') {
    const obj = cfg.category === 'all' ? NW_OBJECT_MAP.star : pickObj();
    const targetCount = randInt(1, maxN);
    const direction = cfg.forceDirection ?? (rnd() < 0.5 ? 'stars_to_num' : 'num_to_stars');
    const choiceTotal = cfg.difficulty === 'gentle' ? 3 : 4;
    const choices = pickDistinctNumbers(targetCount, 1, Math.max(maxN, choiceTotal), choiceTotal, rnd);
    const pos = generatePositions(targetCount, seed + 19, false);
    const items: SceneItem[] = pos.map((p, i) => ({
      id: `match-${i}`,
      kind: obj.id,
      ...p,
      isTarget: true,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    const groups: GroupChoice[] = choices.map((c, idx) => ({
      id: `mgrp-${idx}`,
      count: c,
      kind: obj.id,
      isCorrect: c === targetCount,
    }));
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: obj.id,
      targetCount,
      totalVisible: targetCount,
      items: direction === 'stars_to_num' ? items : [],
      groups: direction === 'num_to_stars' ? groups : undefined,
      numberChoices: direction === 'stars_to_num' ? choices : undefined,
      matchDirection: direction,
      promptEn:
        direction === 'stars_to_num'
          ? `How many ${obj.plural}? Find the number!`
          : `Find ${numberToWord(targetCount)} ${pluralName(obj.id, targetCount)}!`,
      promptJa:
        direction === 'stars_to_num'
          ? `${obj.ja}は いくつ？ すうじをえらぼう！`
          : `${targetCount}この ${obj.ja}を えらぼう！`,
      answerEn: `${formatQuantity(obj.id, targetCount)}!`,
    };
  }

  // 5. BABY: Pop and Count
  if (cfg.activity === 'pop_count') {
    const targetCount = randInt(1, Math.min(10, maxN));
    const pos = generatePositions(targetCount, seed + 23, true);
    const items: SceneItem[] = pos.map((p, i) => {
      const [hex, css] = BALLOON_PALETTE[i % BALLOON_PALETTE.length]!;
      return {
        id: `balloon-${i}`,
        kind: 'balloon',
        ...p,
        isTarget: true,
        counted: false,
        popped: false,
        inBasket: false,
        tintHex: hex,
        tintCss: css,
      };
    });
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: 'balloon',
      targetCount,
      totalVisible: targetCount,
      items,
      promptEn: `Pop the balloons and count!`,
      promptJa: `ふうせんを パチン！ いっしょにかぞえよう！`,
      answerEn: `${formatQuantity('balloon', targetCount)}!`,
    };
  }

  // 6. BABY: Little Number Train (1–3 -> 1–5 -> 1–10)
  if (cfg.activity === 'baby_train') {
    const length = maxN <= 3 ? 3 : maxN <= 5 ? 5 : 10;
    const full = Array.from({ length }, (_, i) => i + 1);
    const blanks =
      cfg.trainVariant === 'listen'
        ? 0
        : length <= 3
          ? 2
          : length <= 5
            ? cfg.difficulty === 'gentle'
              ? 2
              : 3
            : cfg.difficulty === 'gentle'
              ? 3
              : 5;
    const blankIndices = new Set(shuffleWith(full.map((_, i) => i), rnd).slice(0, blanks));
    const slots = full.map((n, i) => (blankIndices.has(i) ? null : n));
    const tray = shuffleWith(
      full.filter((_, i) => blankIndices.has(i)),
      rnd,
    );
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: 'star',
      targetCount: length,
      totalVisible: length,
      items: [],
      train: { start: 1, length, slots, tray, variant: cfg.trainVariant === 'listen' ? 'listen' : 'order' },
      promptEn:
        blanks === 0
          ? `Tap each train coach to count 1 to ${length}!`
          : `Put the train coaches in order (1–${length})!`,
      promptJa:
        blanks === 0
          ? `きしゃの しゃりょうを タップして 1〜${length}をかぞえよう！`
          : `すうじの きしゃを 1〜${length}の じゅんばんに ならべよう！`,
      answerEn: full.join(', '),
    };
  }

  // 7. GRADE 3: How Many?
  if (cfg.activity === 'how_many') {
    const obj = pickObj();
    const targetCount = randInt(2, maxN);
    const pos = generatePositions(targetCount, seed + 31, false);
    const items: SceneItem[] = pos.map((p, i) => ({
      id: `hm-${i}`,
      kind: obj.id,
      ...p,
      isTarget: true,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    const choiceCount = Math.min(6, Math.max(4, Math.min(clampedOptions, 6)));
    const numberChoices = pickDistinctNumbers(targetCount, 1, maxN, choiceCount, rnd);
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: obj.id,
      targetCount,
      totalVisible: targetCount,
      items,
      numberChoices,
      promptEn: `How many ${obj.plural}?`,
      promptJa: `${obj.ja}は いくつありますか？`,
      answerEn: `${formatQuantity(obj.id, targetCount)}!`,
    };
  }

  // 8. GRADE 3: Listen and Find
  if (cfg.activity === 'listen_find') {
    const obj = pickObj();
    const targetCount = randInt(2, maxN);
    const groupCount = cfg.difficulty === 'gentle' ? 3 : 4;
    const counts = pickDistinctNumbers(targetCount, 1, maxN, groupCount, rnd);
    const groups: GroupChoice[] = counts.map((c, idx) => ({
      id: `lf-${idx}`,
      count: c,
      kind: obj.id,
      isCorrect: c === targetCount,
    }));
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: obj.id,
      targetCount,
      totalVisible: counts.reduce((a, b) => a + b, 0),
      items: [],
      groups,
      promptEn: `Find ${numberToWord(targetCount)} ${pluralName(obj.id, targetCount)}!`,
      promptJa: `英語をきいて、ただしい数をみつけよう！`,
      answerEn: `${formatQuantity(obj.id, targetCount)}!`,
    };
  }

  // 9. GRADE 3: Classroom Treasure Hunt (up to 20 mixed visible objects!)
  if (cfg.activity === 'treasure_hunt') {
    const classroomObjs = objectsForCategory('classroom', false);
    const targetObj = classroomObjs[Math.floor(rnd() * classroomObjs.length)]!;
    const distractors = classroomObjs.filter((o) => o.id !== targetObj.id);
    const totalVisible = Math.max(5, Math.min(20, clampedOptions));
    const maxTargets = Math.min(maxN, Math.max(2, totalVisible - 2));
    const targetCount = randInt(2, maxTargets);

    const kinds: NwObjectKind[] = [];
    for (let i = 0; i < targetCount; i++) kinds.push(targetObj.id);
    for (let i = targetCount; i < totalVisible; i++) {
      kinds.push(distractors[i % distractors.length]!.id);
    }
    const mixedKinds = shuffleWith(kinds, rnd);
    const pos = generatePositions(totalVisible, seed + 41, false);
    const items: SceneItem[] = mixedKinds.map((k, i) => ({
      id: `th-${i}`,
      kind: k,
      ...pos[i]!,
      isTarget: k === targetObj.id,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    const numberChoices = pickDistinctNumbers(targetCount, 1, Math.max(maxN, totalVisible), 5, rnd);
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: targetObj.id,
      targetCount,
      totalVisible,
      items,
      numberChoices,
      promptEn: `Find ${numberToWord(targetCount)} ${pluralName(targetObj.id, targetCount)}! Tap every ${targetObj.singular}.`,
      promptJa: `${targetObj.ja}をぜんぶ見つけてかぞえよう！（ぜんぶで${totalVisible}こ）`,
      answerEn: `${formatQuantity(targetObj.id, targetCount)}!`,
    };
  }

  // 10. GRADE 3: Fruit Market (3D Fruit Shop role-play)
  if (cfg.activity === 'fruit_market') {
    const fruits: NwObjectKind[] = ['apple', 'banana', 'strawberry', 'carrot'];
    const fruit = fruits[Math.floor(rnd() * fruits.length)]!;
    const quantity = randInt(2, Math.min(maxN, 12));
    const totalVisible = Math.min(20, Math.max(quantity + 3, Math.min(clampedOptions, 15)));
    const pos = generatePositions(totalVisible, seed + 47, false);
    const items: SceneItem[] = pos.map((p, i) => ({
      id: `fm-${i}`,
      kind: fruit,
      ...p,
      isTarget: true,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: fruit,
      targetCount: quantity,
      totalVisible,
      items,
      market: {
        fruit,
        quantity,
        role: 'shopkeeper',
        step: 0,
        packedCount: 0,
      },
      promptEn: `How many ${NW_OBJECT_MAP[fruit].plural}?`,
      promptJa: `お店やさんごっこ！ 英語で注文してみよう`,
      answerEn: `${formatQuantity(fruit, quantity)}, please!`,
    };
  }

  // 11. GRADE 3: Missing Number
  if (cfg.activity === 'missing_number') {
    const seqLen = 5;
    const maxStart = Math.max(1, maxN - seqLen + 1);
    const start = randInt(1, maxStart);
    const ordered = Array.from({ length: seqLen }, (_, i) => start + i);
    const missingIndex = randInt(1, seqLen - 2);
    const targetCount = ordered[missingIndex]!;
    const isMixed = cfg.difficulty === 'challenge';
    const baseSeq = isMixed ? shuffleWith(ordered, rnd) : ordered;
    const actualMissingIdx = baseSeq.indexOf(targetCount);
    const sequence = baseSeq.map((n, i) => (i === actualMissingIdx ? null : n));
    const numberChoices = pickDistinctNumbers(targetCount, 1, maxN, 5, rnd);
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: 'star',
      targetCount,
      totalVisible: seqLen,
      items: [],
      sequence,
      missingIndex: actualMissingIdx,
      numberChoices,
      promptEn: isMixed ? `Which number is missing from this group?` : `What is the missing number?`,
      promptJa: `かくれている すうじは なあに？`,
      answerEn: `${capitalize(numberToWord(targetCount))}!`,
    };
  }

  // 12. GRADE 3: Shape Counter (mixed 3D shapes up to 20 objects)
  if (cfg.activity === 'shape_counter') {
    const shapeKinds: NwObjectKind[] = ['circle', 'triangle', 'square', 'star'];
    const targetKind = shapeKinds[Math.floor(rnd() * shapeKinds.length)]!;
    const others = shapeKinds.filter((s) => s !== targetKind);
    const totalVisible = Math.max(6, Math.min(20, clampedOptions));
    const targetCount = randInt(2, Math.min(maxN, Math.max(3, totalVisible - 3)));
    const kinds: NwObjectKind[] = [];
    for (let i = 0; i < targetCount; i++) kinds.push(targetKind);
    for (let i = targetCount; i < totalVisible; i++) {
      kinds.push(others[i % others.length]!);
    }
    const mixed = shuffleWith(kinds, rnd);
    const pos = generatePositions(totalVisible, seed + 59, false);
    const items: SceneItem[] = mixed.map((k, i) => ({
      id: `sh-${i}`,
      kind: k,
      ...pos[i]!,
      isTarget: k === targetKind,
      counted: false,
      popped: false,
      inBasket: false,
    }));
    const numberChoices = pickDistinctNumbers(targetCount, 1, Math.max(maxN, totalVisible), 5, rnd);
    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind,
      targetCount,
      totalVisible,
      items,
      numberChoices,
      promptEn: `How many ${NW_OBJECT_MAP[targetKind].plural}?`,
      promptJa: `${NW_OBJECT_MAP[targetKind].ja}は いくつありますか？`,
      answerEn: `${formatQuantity(targetKind, targetCount)}!`,
    };
  }

  // 13. GRADE 3: Number Train 1–20
  if (cfg.activity === 'g3_train') {
    const variant = cfg.trainVariant ?? (cfg.difficulty === 'gentle' ? 'missing' : cfg.difficulty === 'standard' ? 'order' : 'mixed');
    const length = Math.min(10, maxN);
    const start = maxN > 10 && rnd() < 0.55 ? maxN - length + 1 : 1;
    const full = Array.from({ length }, (_, i) => start + i);
    const blankCount = variant === 'missing' ? 3 : variant === 'listen' ? 1 : Math.min(6, length);
    const blankIndices = new Set(shuffleWith(full.map((_, i) => i), rnd).slice(0, blankCount));
    const slots = full.map((n, i) => (blankIndices.has(i) ? null : n));
    const missingNums = full.filter((_, i) => blankIndices.has(i));
    const listenTarget = variant === 'listen' ? missingNums[0] : undefined;
    const tray =
      variant === 'listen' && listenTarget !== undefined
        ? pickDistinctNumbers(listenTarget, start, start + length - 1, 4, rnd)
        : shuffleWith(missingNums, rnd);

    return {
      seed,
      mode: cfg.mode,
      activity: cfg.activity,
      targetKind: 'star',
      targetCount: listenTarget ?? length,
      totalVisible: length,
      items: [],
      train: { start, length, slots, tray, variant, listenTarget },
      promptEn:
        variant === 'listen' && listenTarget !== undefined
          ? `Listen and place number ${numberToWord(listenTarget)}!`
          : `Build the Number Train (${start}–${start + length - 1})!`,
      promptJa:
        variant === 'listen'
          ? `きこえた すうじを きしゃにのせよう！`
          : `${start}から${start + length - 1}まで すうじをならべよう！`,
      answerEn: full.join(', '),
    };
  }

  // 14. GRADE 3: Question and Answer Challenge
  const obj = pickObj();
  const targetCount = randInt(2, maxN);
  const pos = generatePositions(targetCount, seed + 71, false);
  const items: SceneItem[] = pos.map((p, i) => ({
    id: `qa-${i}`,
    kind: obj.id,
    ...p,
    isTarget: true,
    counted: false,
    popped: false,
    inBasket: false,
  }));
  const qaWithNoun = cfg.difficulty !== 'gentle';
  return {
    seed,
    mode: cfg.mode,
    activity: 'qa_challenge',
    targetKind: obj.id,
    targetCount,
    totalVisible: targetCount,
    items,
    qaWithNoun,
    promptEn: qaWithNoun ? `How many ${obj.plural}?` : `How many?`,
    promptJa: qaWithNoun ? `「How many ${obj.plural}?」ときいて答えよう！` : `「How many?」ときいて英語で答えよう！`,
    answerEn: qaWithNoun ? `${formatQuantity(obj.id, targetCount)}!` : `${capitalize(numberToWord(targetCount))}!`,
  };
}

/* ================= Adaptive Baby Progress (localStorage, no account) ================= */

export interface BabyProgress {
  practised: Record<number, number>;
  recognised: Record<number, number>;
  needsPractice: number[];
  activitiesPlayed: Record<string, number>;
  suggestedMax: 3 | 5 | 10;
}

const BABY_PROGRESS_KEY = 'unitarcade.nw.babyProgress.v1';

export function emptyBabyProgress(): BabyProgress {
  return {
    practised: {},
    recognised: {},
    needsPractice: [],
    activitiesPlayed: {},
    suggestedMax: 3,
  };
}

export function loadBabyProgress(): BabyProgress {
  try {
    const raw = localStorage.getItem(BABY_PROGRESS_KEY);
    if (!raw) return emptyBabyProgress();
    const parsed = JSON.parse(raw) as Partial<BabyProgress>;
    return {
      practised: parsed.practised ?? {},
      recognised: parsed.recognised ?? {},
      needsPractice: Array.isArray(parsed.needsPractice) ? parsed.needsPractice : [],
      activitiesPlayed: parsed.activitiesPlayed ?? {},
      suggestedMax: parsed.suggestedMax === 10 ? 10 : parsed.suggestedMax === 5 ? 5 : 3,
    };
  } catch {
    return emptyBabyProgress();
  }
}

export function saveBabyProgress(p: BabyProgress): void {
  try {
    localStorage.setItem(BABY_PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}

export function resetBabyProgress(): BabyProgress {
  const fresh = emptyBabyProgress();
  saveBabyProgress(fresh);
  return fresh;
}

/** Gently update Baby Explorer progress and adapt suggested range (1–3 -> 1–5 -> 1–10).
    Never punishes mistakes; if a child struggles on a higher number, notes it gently. */
export function recordBabyOutcome(
  prev: BabyProgress,
  activity: BabyActivityId,
  num: number,
  recognised: boolean,
): BabyProgress {
  const practised = { ...prev.practised, [num]: (prev.practised[num] ?? 0) + 1 };
  const rec = { ...prev.recognised };
  const needs = new Set(prev.needsPractice);
  if (recognised) {
    rec[num] = (rec[num] ?? 0) + 1;
    if ((rec[num] ?? 0) >= 2) needs.delete(num);
  } else {
    needs.add(num);
  }
  const activitiesPlayed = { ...prev.activitiesPlayed, [activity]: (prev.activitiesPlayed[activity] ?? 0) + 1 };

  // Gentle adaptive suggestion:
  // If 1..3 each recognised >= 2 times -> suggest 5
  // If 1..5 each recognised >= 2 times -> suggest 10
  const masteredUpTo = (limit: number) => {
    for (let i = 1; i <= limit; i++) {
      if ((rec[i] ?? 0) < 2) return false;
    }
    return true;
  };
  let suggestedMax: 3 | 5 | 10 = prev.suggestedMax;
  if (masteredUpTo(5)) suggestedMax = 10;
  else if (masteredUpTo(3)) suggestedMax = Math.max(5, prev.suggestedMax) as 3 | 5 | 10;

  return {
    practised,
    recognised: rec,
    needsPractice: Array.from(needs).sort((a, b) => a - b),
    activitiesPlayed,
    suggestedMax,
  };
}

/* ================= Grade 3 Session Stats (in-memory, teacher resettable) ================= */

export interface Grade3SessionStats {
  correct: number;
  attempts: number;
  listeningCorrect: number;
  listeningAttempts: number;
  qaTurns: number;
  numbersPractised: number[];
}

export function emptyGrade3Stats(): Grade3SessionStats {
  return {
    correct: 0,
    attempts: 0,
    listeningCorrect: 0,
    listeningAttempts: 0,
    qaTurns: 0,
    numbersPractised: [],
  };
}

export function recordGrade3Outcome(
  prev: Grade3SessionStats,
  activity: Grade3ActivityId,
  num: number,
  ok: boolean,
): Grade3SessionStats {
  const nums = prev.numbersPractised.includes(num)
    ? prev.numbersPractised
    : [...prev.numbersPractised, num].sort((a, b) => a - b);
  const isListening = activity === 'listen_find';
  const isQa = activity === 'qa_challenge' || activity === 'fruit_market' || activity === 'how_many';
  return {
    correct: prev.correct + (ok ? 1 : 0),
    attempts: prev.attempts + 1,
    listeningCorrect: prev.listeningCorrect + (isListening && ok ? 1 : 0),
    listeningAttempts: prev.listeningAttempts + (isListening ? 1 : 0),
    qaTurns: prev.qaTurns + (isQa ? 1 : 0),
    numbersPractised: nums,
  };
}

/** 🎲 Dec 5 2026: a new round whose number is not one of the last ones asked (children heard "three… three…
    three" because each round was rolled on its own). Tries hard to avoid the last two numbers, then at least
    the last one; with a single possible number it gives up gracefully. */
export function generateFreshRound(cfg: RoundConfig, recent: readonly number[]): NwRound {
  const last1 = recent.length ? recent[recent.length - 1] : undefined;
  const last2 = recent.slice(-2);
  let fallback: NwRound | null = null;
  for (let i = 0; i < 24; i++) {
    const r = generateRound({ ...cfg, seed: Math.floor(Math.random() * 1e9) });
    if (!last2.includes(r.targetCount)) return r;
    if (!fallback && r.targetCount !== last1) fallback = r;
  }
  return fallback ?? generateRound({ ...cfg, seed: Math.floor(Math.random() * 1e9) });
}
