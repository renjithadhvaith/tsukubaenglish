/* 🎨 Tsunagi's Living Art Gallery — the 31 moving pictures and their simple English.
   The pictures are real-time shaders from gokayfem/glsl-studies (MIT; notices in public/livingart/).
   Each picture: its name (with a/an or none), Japanese, three describing words, and a heavy flag for big shaders
   (those start at a smaller drawing size so school tablets stay smooth). */

export type Art = {
  id: string; // file name in public/livingart/shaders + thumbs
  w: string; // the word, e.g. "comet"
  a: '' | 'a' | 'an'; // article for "It's a comet." ('' = no article: honey, ink…)
  ja: string;
  adj: [string, string, string];
  cat: 'space' | 'water' | 'cold' | 'magic' | 'plants' | 'animals' | 'rocks' | 'food' | 'land';
  heavy?: boolean;
};

export const ART: Art[] = [
  { id: 'astronomy_04', w: 'comet', a: 'a', ja: 'すい星', adj: ['bright', 'fast', 'hot'], cat: 'space' },
  { id: 'astronomy_03', w: 'moon', a: 'a', ja: 'つき', adj: ['gray', 'round', 'small'], cat: 'space' },
  { id: 'astronomy_10', w: 'galaxy', a: 'a', ja: 'ぎんが', adj: ['big', 'sparkly', 'beautiful'], cat: 'space' },
  { id: 'fluids_01', w: 'ink', a: '', ja: 'インク', adj: ['blue', 'wavy', 'smooth'], cat: 'water' },
  { id: 'fluids_08', w: 'honey', a: '', ja: 'はちみつ', adj: ['sweet', 'sticky', 'yellow'], cat: 'food' },
  { id: 'everyday_09', w: 'bubble', a: 'a', ja: 'シャボン玉', adj: ['round', 'shiny', 'colorful'], cat: 'water' },
  { id: 'everyday_07', w: 'sugar', a: '', ja: 'さとう', adj: ['white', 'sweet', 'small'], cat: 'food' },
  { id: 'ice_01', w: 'icicle', a: 'an', ja: 'つらら', adj: ['cold', 'long', 'sharp'], cat: 'cold', heavy: true },
  { id: 'ice_12', w: 'frost', a: '', ja: 'しも', adj: ['white', 'cold', 'sparkly'], cat: 'cold', heavy: true },
  { id: 'vfx_stylized_07', w: 'magic flower', a: 'a', ja: 'まほうの花', adj: ['pink', 'sparkly', 'beautiful'], cat: 'magic' },
  { id: 'vfx_animated_04', w: 'magic ball', a: 'a', ja: 'まほうの玉', adj: ['purple', 'round', 'bright'], cat: 'magic' },
  { id: 'vfx_animated_08', w: 'water dragon', a: 'a', ja: '水のりゅう', adj: ['blue', 'wet', 'fast'], cat: 'magic', heavy: true },
  { id: 'vfx_stylized_09', w: 'tornado', a: 'a', ja: 'たつまき', adj: ['green', 'windy', 'fast'], cat: 'magic' },
  { id: 'vfx_animated_06', w: 'fire bird', a: 'a', ja: '火の鳥', adj: ['red', 'hot', 'bright'], cat: 'magic' },
  { id: 'leaves_02', w: 'maple leaf', a: 'a', ja: 'もみじ', adj: ['red', 'thin', 'beautiful'], cat: 'plants' },
  { id: 'leaves_01', w: 'ginkgo leaf', a: 'a', ja: 'いちょうの葉', adj: ['yellow', 'green', 'small'], cat: 'plants', heavy: true },
  { id: 'plants_11', w: 'sunflower', a: 'a', ja: 'ひまわり', adj: ['yellow', 'big', 'bright'], cat: 'plants' },
  { id: 'plants_15', w: 'strawberry', a: 'a', ja: 'いちご', adj: ['red', 'sweet', 'juicy'], cat: 'food' },
  { id: 'plants_14', w: 'rose', a: 'a', ja: 'バラ', adj: ['red', 'soft', 'beautiful'], cat: 'plants' },
  { id: 'growth_05', w: 'poppy', a: 'a', ja: 'ポピー', adj: ['red', 'soft', 'big'], cat: 'plants' },
  { id: 'growth_01', w: 'seed', a: 'a', ja: 'たね', adj: ['small', 'green', 'brown'], cat: 'plants' },
  { id: 'animal_06', w: 'shell', a: 'a', ja: '貝がら', adj: ['white', 'shiny', 'round'], cat: 'animals' },
  { id: 'animal_04', w: 'butterfly wing', a: 'a', ja: 'ちょうのはね', adj: ['blue', 'colorful', 'soft'], cat: 'animals' },
  { id: 'animal_13', w: 'fish', a: 'a', ja: 'さかな', adj: ['green', 'shiny', 'wet'], cat: 'animals' },
  { id: 'minerals_12', w: 'crystal', a: 'a', ja: 'すいしょう', adj: ['clear', 'sharp', 'shiny'], cat: 'rocks', heavy: true },
  { id: 'minerals_13', w: 'rainbow crystal', a: 'a', ja: 'にじ色の石', adj: ['colorful', 'shiny', 'square'], cat: 'rocks', heavy: true },
  { id: 'minerals_01', w: 'stone', a: 'a', ja: '石', adj: ['brown', 'hard', 'round'], cat: 'rocks', heavy: true },
  { id: 'food_06', w: 'coffee', a: '', ja: 'コーヒー', adj: ['brown', 'hot', 'warm'], cat: 'food' },
  { id: 'food_09', w: 'candy', a: '', ja: 'あめ', adj: ['sweet', 'hard', 'sparkly'], cat: 'food' },
  { id: 'terrain_02', w: 'desert', a: 'a', ja: 'さばく', adj: ['hot', 'dry', 'big'], cat: 'land', heavy: true },
  { id: 'terrain_24', w: 'waterfall', a: 'a', ja: 'たき', adj: ['green', 'tall', 'wet'], cat: 'land', heavy: true },
];

/** Japanese for every describing word (shown under the chips). */
export const ADJ_JA: Record<string, string> = {
  bright: 'あかるい', fast: 'はやい', hot: 'あつい', gray: 'はいいろの', round: 'まるい', small: 'ちいさい', big: 'おおきい',
  sparkly: 'キラキラ', beautiful: 'きれい', blue: 'あおい', wavy: 'なみなみ', smooth: 'なめらか', sweet: 'あまい',
  sticky: 'ベタベタ', yellow: 'きいろい', shiny: 'ピカピカ', colorful: 'カラフル', white: 'しろい', cold: 'つめたい',
  long: 'ながい', sharp: 'とがった', pink: 'ピンクの', purple: 'むらさきの', wet: 'ぬれた', green: 'みどりの',
  windy: 'かぜがつよい', red: 'あかい', thin: 'うすい', juicy: 'みずみずしい', soft: 'やわらかい', brown: 'ちゃいろの',
  clear: 'とうめい', square: 'しかくい', hard: 'かたい', warm: 'あたたかい', dry: 'かわいた', tall: 'たかい',
};

export const CATS: { id: Art['cat']; emoji: string; en: string; ja: string }[] = [
  { id: 'space', emoji: '🪐', en: 'Space', ja: 'うちゅう' },
  { id: 'water', emoji: '💧', en: 'Water', ja: '水' },
  { id: 'cold', emoji: '❄️', en: 'Ice', ja: 'こおり' },
  { id: 'magic', emoji: '✨', en: 'Magic', ja: 'まほう' },
  { id: 'plants', emoji: '🌻', en: 'Plants', ja: 'しょくぶつ' },
  { id: 'animals', emoji: '🐟', en: 'Animals', ja: 'どうぶつ' },
  { id: 'rocks', emoji: '💎', en: 'Rocks', ja: '石' },
  { id: 'food', emoji: '🍓', en: 'Food', ja: 'たべもの' },
  { id: 'land', emoji: '🏜️', en: 'Places', ja: 'ばしょ' },
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "a comet", "an icicle", "honey" */
export const named = (x: Art) => (x.a ? `${x.a} ${x.w}` : x.w);

/** "It's a comet!" */
export const itIs = (x: Art) => `It's ${named(x)}!`;

/** "It's bright." */
export const itIsAdj = (adj: string) => `It's ${adj}.`;

/** "It's bright and fast." */
export const itIsTwo = (a: string, b: string) => `It's ${a} and ${b}.`;

/** "What is it?" answer buttons: the word with a capital, e.g. "Magic flower" */
export const label = (x: Art) => cap(x.w);

/** every line the gallery can say (for the voice pack script) */
export function allLines(): string[] {
  const out = new Set<string>(['What is it?', 'Can you describe it?', 'Look!', 'Great job!', 'Try again!']);
  for (const x of ART) {
    out.add(itIs(x));
    out.add(label(x));
    for (const a of x.adj) out.add(itIsAdj(a));
    for (const a of x.adj) for (const b of x.adj) if (a !== b) out.add(itIsTwo(a, b));
  }
  return [...out];
}

/** a seeded shuffle so a round is fair and testable */
export function shuffle<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let s = (seed >>> 0) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** a "What is it?" round: N pictures, each with 3 names (the right one + 2 others, never repeated) */
export function makeRound(n: number, seed: number): { art: Art; options: Art[] }[] {
  const order = shuffle(ART, seed).slice(0, Math.min(n, ART.length));
  return order.map((art, i) => {
    const others = shuffle(ART.filter(x => x.id !== art.id), seed + i * 7 + 1);
    // prefer one from another group so it is not too hard, one from any group
    const far = others.find(x => x.cat !== art.cat) ?? others[0]!;
    const any = others.find(x => x.id !== far.id)!;
    return { art, options: shuffle([art, far, any], seed + i * 13 + 5) };
  });
}

/** stars for one picture by how much of it was shown when the child answered (0..1) */
export function starsFor(reveal: number, firstTry: boolean): number {
  if (!firstTry) return 0;
  if (reveal < 0.45) return 3;
  if (reveal < 0.8) return 2;
  return 1;
}
