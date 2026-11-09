/* 🦊🐇🦝🐦 The island's creatures: what they say when you tap them, and the two-panel tale each one tells
   when you tap it again (Nov 2026).
   - Tap once on the island: the creature makes its OWN sound (public/sfx/critters, lib/critters.ts) and shows a
     caption. No human voice out there: a fox yaps and a tanuki drums its belly (腹鼓).
   - Tap twice: the tale opens in the same sumi-e storybook as Tsunagi and the Koi
     (components/koibook, scenes in koibook/scenes.ts → TALE_SCENES, same order as pages here). INSIDE the book the
     American voice reads each page, as it does in the koi story — the creature's own sound plays once as it opens.
     The page lines below are therefore voice-pack lines: scripts/voice-tsunagi.ts lists them for the notebook.
   The English stays at Grade 3–4 level: short sentences, present tense, and the unit language
   I like ~ / This is ~ / Where / colours / numbers. */
export type TalePage = { en: string; ja: string };
export type Critter = {
  key: 'fox' | 'rabbit' | 'tanuki' | 'sparrow' | 'dragon';
  /** clip in public/sfx/critters (lib/critters.ts) — the creature's own voice, never a human one */
  sound: string;
  /** the caption on a single tap */
  hi: { en: string; ja: string };
  title: { en: string; ja: string };
  pages: TalePage[];
};

export const CRITTERS: Critter[] = [
  {
    key: 'fox', sound: 'fox',
    hi: { en: "Kon kon! I'm Kitsune. I watch the gate.", ja: 'こんこん！キツネだよ。鳥居を見守っているんだ。' },
    title: { en: 'The Fox at the Gate', ja: '鳥居のキツネ' },
    pages: [
      { en: 'This is Kitsune. He sits by the red gate. Who is coming?', ja: 'これはキツネ。赤い鳥居のそばにすわっているよ。だれが来るのかな？' },
      { en: "It's Tsunagi! Kon kon! Hello, friend!", ja: 'ツナギだ！こんこん！やあ、ともだち！' },
    ],
  },
  {
    key: 'rabbit', sound: 'rabbit',
    hi: { en: 'Thump! We are the moon rabbits.', ja: 'トン！わたしたちは月のうさぎ。' },
    title: { en: 'The Moon Rabbits', ja: '月のうさぎ' },
    pages: [
      { en: 'Two rabbits look at the moon. They are white. They like the moon.', ja: '2ひきのうさぎが月を見ている。白いうさぎ。月が大すき。' },
      { en: 'Hop, hop, hop! Up to the moon! Can you hop too?', ja: 'ぴょん、ぴょん、ぴょん！月まで！きみもとべるかな？' },
    ],
  },
  {
    key: 'tanuki', sound: 'drum',
    hi: { en: 'Pon pon! I am Tanuki. Look at my leaf!', ja: 'ぽんぽん！たぬきだよ。葉っぱを見て！' },
    title: { en: "Tanuki's Drum", ja: 'たぬきの腹つづみ' },
    pages: [
      { en: 'Tanuki has a leaf on his head. Pon! Pon! He plays his belly like a drum.', ja: 'たぬきは頭に葉っぱをのせている。ぽん！ぽん！おなかをたいこにしてたたくよ。' },
      { en: 'Tsunagi hears the drum. Pon pon pon! Now they play together.', ja: 'ツナギがたいこを聞いた。ぽんぽんぽん！いっしょにえんそう。' },
    ],
  },
  {
    key: 'sparrow', sound: 'bird',
    hi: { en: 'Tweet tweet! We are sparrows. Good morning!', ja: 'チチッ！すずめだよ。おはよう！' },
    title: { en: 'Two Little Sparrows', ja: '二わのすずめ' },
    pages: [
      { en: 'Two sparrows sit in the tree. Tweet, tweet! Good morning!', ja: '2わのすずめが木にとまっている。チチッ、チチッ！おはよう！' },
      { en: 'Up, up, up! They fly over the mountain. Goodbye, sparrows!', ja: 'とんで、とんで、とんで！山をこえていく。すずめさん、またね！' },
    ],
  },
  {
    /* 🐉 the little lilac dragons that cross the island sky now and then: tap one while it flies by */
    key: 'dragon', sound: 'whoosh',
    hi: { en: "Whoosh! I'm Murasaki, the purple dragon.", ja: 'ビューン！むらさきのりゅう、ムラサキだよ。' },
    title: { en: 'The Purple Dragons', ja: 'むらさきのりゅう' },
    pages: [
      { en: 'Three purple dragons fly over Mount Tsukuba. Whoosh! Where are they going?', ja: '3びきのむらさきのりゅうが筑波山の上をとんでいる。ビューン！どこへ行くのかな？' },
      { en: 'They are sleepy. They sleep on a big white cloud. Good night, dragons!', ja: 'りゅうたちはねむたい。大きな白いくもの上でねむるよ。おやすみ、りゅうたち！' },
    ],
  },
];

/** every line the tales say, for the voice notebook (scripts/voice-tsunagi.ts) */
export const TALE_LINES: string[] = CRITTERS.flatMap((c) => c.pages.map((p) => p.en));

export const critterBy = (key: string): Critter | undefined => CRITTERS.find((c) => c.key === key);
