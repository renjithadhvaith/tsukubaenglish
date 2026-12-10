/* 📖 Clay Grammar Comics (Dec 2026). One short Mary and Max–style claymation comic per grammar article in Renjith's
   Google Drive pronoun doc, with the same clay cast every time. They open in the Tsunagi's Day reader
   (components/tsunagiday), so bubbles, Japanese lines, swipe, light mode and the voice walk-through all work the same.
   - Panels: public/tsunagi/days/<id>/p1…pN.webp (1376×768, Google Flow / Nano Banana) and p1-lite… (960×536).
     Tsunagi's medallion is baked into these pictures (made with badge.png as the reference), so no `badge` here.
   - Bubbles: HTML, placed in % of the panel. Voice: kind "new" until the lines are recorded in Colab.
   - How to make the next one (cast sheet, prompts, steps): docs/CLAY-COMICS.md */
import type { DayEpisode } from "./tsunagiDays";

export type ClayComic = DayEpisode & {
  /** the grammar point, shown in Home search ("Clay Grammar Comic · …") */
  grammar: string;
  /** extra search words */
  keywords: string;
};

const n = { kind: "new" } as const;

export const WHOSE_PARK: ClayComic = {
  id: "whose-park",
  title: "Whose Park Is It Anyway?",
  titleJa: "だれの 公園？",
  grammar: "your / we / the (G5)",
  keywords: "possessive pronoun your our we the park textbook 所有 代名詞 わたしたち",
  panels: [
    {
      id: "p1",
      title: "The textbook",
      alt: "A clay classroom. Kitsune the fox reads the textbook aloud; Usagi the rabbit holds the same book. Tsunagi sits at a desk in the back, puzzled.",
      lines: [
        { who: "kitsune", en: "We have a nice park.", ja: "わたしたちには すてきな 公園が あります。", x: 3, y: 4, w: 34, tail: "b", voice: n },
        { who: "usagi", en: "Your park is in space C.", ja: "あなたの 公園は Cの ところに あります。", x: 63, y: 4, w: 34, tail: "b", voice: n },
        { who: "tsunagi", en: "Hmm... wait!", ja: "うーん…ちょっと まって！", x: 3, y: 36, w: 24, tail: "b", voice: n },
      ],
    },
    {
      id: "p2",
      title: "Is it HER park?",
      alt: "Tsunagi imagines Kitsune wearing a crown inside a fenced park, asking for coins, while Shiba waits sadly outside.",
      lines: [
        { who: "tsunagi", en: "Is it HER park?!", ja: "キツネの 公園なの？！", x: 3, y: 4, w: 34, tail: "b", voice: n },
        { who: "kitsune", en: "My park! 100 yen, please!", ja: "わたしの 公園！ 100円 ください！", x: 58, y: 4, w: 38, tail: "b", voice: n },
      ],
    },
    {
      id: "p3",
      title: "A question",
      alt: "Professor Hoot the owl leans toward Tsunagi by the chalkboard.",
      lines: [
        { who: "hoot", en: "Tsunagi, is your hometown yours? Did you buy it?", ja: "ツナギ、きみの ふるさとは きみの もの？ 買ったの？", x: 44, y: 4, w: 52, tail: "b", voice: n },
        { who: "tsunagi", en: "No...", ja: "ううん…", x: 64, y: 40, w: 18, tail: "b", voice: n },
      ],
    },
    {
      id: "p4",
      title: "Connected, not owned",
      alt: "Gama-chan the toad in a red scarf holds a small clay park and explains; Tsunagi listens.",
      lines: [
        { who: "gama", en: "\"Your park\" means the park you talked about. Connected, not owned!", ja: "「あなたの 公園」は 話に 出た 公園の こと。持ち主じゃなくて、つながりだよ！", x: 3, y: 4, w: 54, tail: "b", voice: n },
      ],
    },
    {
      id: "p5",
      title: "Everyone's park",
      alt: "Mayor Kame turns a giant key and the fence falls; Shiba runs in, Tsunagi cheers.",
      lines: [
        { who: "kame", en: "This is everyone's park!", ja: "ここは みんなの 公園じゃ！", x: 3, y: 4, w: 36, tail: "b", voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 43, y: 4, w: 16, tail: "b", voice: n },
        { who: "tsunagi", en: "Yay! Thank you!", ja: "やったー！ ありがとう！", x: 64, y: 4, w: 32, tail: "b", voice: n },
      ],
    },
    {
      id: "p6",
      title: "Why \"we\"?",
      alt: "Kitsune stands in front of a crowd of clay townspeople; Gama-chan points at them.",
      lines: [
        { who: "tsunagi", en: "Kitsune is ONE fox. Why \"we\"?", ja: "キツネは 1ぴき なのに、どうして「わたしたち」？", x: 3, y: 4, w: 38, tail: "b", voice: n },
        { who: "gama", en: "One voice for the whole town! Like fans: \"We won!\"", ja: "町 みんなの 声だよ！ ファンの「勝ったぞ！」と いっしょ！", x: 48, y: 4, w: 49, tail: "b", voice: n },
      ],
    },
    {
      id: "p7",
      title: "I or we?",
      alt: "Split scene: alone, Kitsune points at herself while the others frown; then she opens her arms and everyone smiles.",
      lines: [
        { who: "kitsune", en: "I have a nice park!", ja: "わたしは すてきな 公園を もってる！", x: 3, y: 4, w: 42, tail: "b", voice: n },
        { who: "kitsune", en: "WE have a nice park!", ja: "わたしたちには すてきな 公園が ある！", x: 53, y: 4, w: 44, tail: "b", voice: n },
      ],
    },
    {
      id: "p8",
      title: "Our park",
      alt: "Sunset. All seven clay friends sit together on one park bench.",
      lines: [
        { who: "tsunagi", en: "The park is in space C. Our park is for everyone!", ja: "公園は Cの ところ。わたしたちの 公園は みんなの もの！", x: 22, y: 4, w: 56, tail: "b", voice: n },
        { who: "caption", en: "Tip: We have... / Our school is... / The park is...", ja: "みんなの ものは we / our / the で 話そう", x: 3, y: 96, w: 46, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/** every clay grammar comic, newest last */
export const CLAY_COMICS: ClayComic[] = [WHOSE_PARK];
export const clayComic = (id: string) => CLAY_COMICS.find((c) => c.id === id);
