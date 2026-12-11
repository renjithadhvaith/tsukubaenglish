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
  /** the grade page that shows it on its 📖 Clay Comics shelf (and where the search 📍 goes) */
  grade: string;
};

const n = { kind: "new" } as const;

export const WHOSE_PARK: ClayComic = {
  id: "whose-park",
  title: "Whose Park Is It Anyway?",
  titleJa: "だれの 公園？",
  grammar: "your / we / the (G5)",
  grade: "g5",
  keywords: "possessive pronoun your our we the park textbook 所有 代名詞 わたしたち",
  intro: {
    point: "your park / we have / the park",
    en: [
      "\"Your park\" does not mean you own it. It means the park that is connected to you, the one you talked about.",
      "One person can say \"we\" for the whole town: \"We have a nice park.\"",
      "For things everyone shares, say we, our or the: \"Our school is big.\" \"The park is in space C.\"",
    ],
    ja: [
      "「your park」は「あなたが 持っている 公園」では ありません。あなたに 関係のある 公園、話に 出た 公園の ことです。",
      "1人でも 町 みんなの 代わりに「we」と 言えます。「We have a nice park.」",
      "みんなの ものには we・our・the を 使います。「Our school is big.」「The park is in space C.」",
    ],
    jaSay: [
      "ユア パーク は、あなたが 持っている 公園 では ありません。あなたに 関係のある 公園、話に 出た 公園の ことです。",
      "ひとりでも、町 みんなの 代わりに、ウィー と 言えます。",
      "みんなの ものには、ウィー、アワー、ザ を 使います。",
    ],
    /* page 2 (Dec 11 2026): Renjith's "The Question That Shapes the Answer" — linguistic priming, made easy for ES */
    more: [
      {
        point: "Why did Kitsune say \"I have\"?",
        en: [
          "The question changes the answer! You hear \"What do YOU have?\" and your mouth wants to say \"I have...\". This is called priming.",
          "Funny test: say \"silk\" five times. Now, what do cows drink? Did you say \"milk\"? Cows drink water!",
          "Kids in Japan play the same trick: say \"pizza\" ten times, then point at your elbow. \"What is this?\" \"Hiza!\"",
          "So \"I have a nice park.\" is OK too. Before we fix an answer, let's look at the question!",
        ],
        ja: [
          "質問が 答えを 変えます！「What do YOU have?」と 聞かれると、つい「I have...」と 言いたく なります。これを「プライミング」と いいます。",
          "おもしろ テスト：「silk（シルク）」と 5回 言って。牛が 飲むのは なに？「milk」と 言った？ 牛が 飲むのは 水だよ！",
          "「ピザって 10回 言って」と 同じ しくみ です。ひじを 指して「ここは？」と 聞くと、つい「ひざ！」と 言っちゃう。",
          "だから「I have a nice park.」も まちがい では ありません。答えを 直す 前に、質問を 見て みよう！",
        ],
        jaSay: [
          "質問が 答えを 変えます！ ワット ドゥー ユー ハブ と 聞かれると、つい アイ ハブ と 言いたく なります。これを プライミング と いいます。",
          "おもしろ テスト。シルク と ごかい 言って。牛が 飲むのは なに？ ミルク と 言った？ 牛が 飲むのは 水だよ！",
          "ピザって じゅっかい 言って と 同じ しくみ です。ひじを 指して、ここは？ と 聞くと、つい ひざ！ と 言っちゃう。",
          "だから、アイ ハブ ア ナイス パーク も、まちがい では ありません。答えを 直す 前に、質問を 見て みよう！",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "The map",
      alt: "A clay classroom. Kitsune the fox points at a chalk map on the board. Usagi the rabbit looks at the circled square C. Tsunagi sits at a desk, puzzled.",
      /* Dec 11 2026 (Renjith): Kitsune gives the directions, Usagi looks at space C and says the line, Tsunagi only
         THINKS "Your park?!" (thought bubble, tail "t"), which leads into panel 2. */
      lines: [
        { who: "kitsune", en: "We have a nice park. Go straight and turn right.", ja: "わたしたちには すてきな 公園が あります。まっすぐ 行って、右に まがってね。", x: 6, y: 26, w: 36, tail: "b", anchor: "b", tx: 82, voice: n },
        { who: "usagi", en: "Your park is in space C.", ja: "あなたの 公園は Cの ところに あります。", x: 44, y: 29, w: 28, tail: "b", anchor: "b", tx: 46, voice: n },
        { who: "tsunagi", en: "Your park?!", ja: "あなたの 公園？！", x: 74, y: 34, w: 23, tail: "t", anchor: "b", tx: 42, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Is it HER park?",
      alt: "Tsunagi imagines Kitsune wearing a crown inside a fenced park, asking for coins, while Shiba waits sadly outside.",
      lines: [
        { who: "tsunagi", en: "Is it HER park?!", ja: "キツネの 公園なの？！", x: 3, y: 58, w: 30, tail: "b", anchor: "b", tx: 40, voice: n },
        { who: "kitsune", en: "My park! 100 yen, please!", ja: "わたしの 公園！ 100円 ください！", x: 33, y: 33, w: 36, tail: "b", anchor: "b", tx: 47, voice: n },
      ],
    },
    {
      id: "p3",
      title: "A question",
      alt: "Professor Hoot the owl leans toward Tsunagi by the chalkboard.",
      lines: [
        { who: "hoot", en: "Tsunagi, is your hometown yours? Did you buy it?", ja: "ツナギ、きみの ふるさとは きみの もの？ 買ったの？", x: 8, y: 35, w: 46, tail: "b", anchor: "b", tx: 59, voice: n },
        { who: "tsunagi", en: "No...", ja: "ううん…", x: 57, y: 47, w: 16, tail: "b", anchor: "b", tx: 50, voice: n },
      ],
    },
    {
      id: "p4",
      title: "Connected, not owned",
      alt: "Gama-chan the toad in a red scarf holds a small clay park and explains; Tsunagi listens.",
      lines: [
        { who: "gama", en: "\"Your park\" means the park you talked about. Connected, not owned!", ja: "「あなたの 公園」は 話に 出た 公園の こと。持ち主じゃなくて、つながりだよ！", x: 10, y: 27, w: 56, tail: "b", anchor: "b", tx: 54, voice: n },
      ],
    },
    {
      id: "p6",
      title: "Why \"we\"?",
      alt: "Kitsune stands in front of a crowd of clay townspeople; Gama-chan points at them.",
      lines: [
        { who: "tsunagi", en: "Kitsune is ONE fox. Why \"we\"?", ja: "キツネは 1ぴき なのに、どうして「わたしたち」？", x: 12, y: 27, w: 40, tail: "b", anchor: "b", tx: 37, voice: n },
        { who: "gama", en: "One voice for the whole town! Like fans: \"We won!\"", ja: "町 みんなの 声だよ！ ファンの「勝ったぞ！」と いっしょ！", x: 30, y: 73, w: 40, tail: "l", voice: n },
      ],
    },
    {
      id: "p9",
      title: "The question",
      alt: "Professor Hoot points at Kitsune and asks her a question; Kitsune answers proudly, hand on her chest. Usagi and Tsunagi look surprised.",
      lines: [
        { who: "hoot", en: "Kitsune, what do you have in your town?", ja: "キツネ、きみの 町には 何が ある？", x: 22, y: 37, w: 40, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "kitsune", en: "I have a nice park!", ja: "わたしには すてきな 公園が あるよ！", x: 60, y: 22, w: 36, tail: "b", anchor: "b", tx: 19, voice: n },
        { who: "usagi", en: "I?!", ja: "「わたし」？！", x: 2, y: 33, w: 13, tail: "b", anchor: "b", tx: 50, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Priming!",
      alt: "Gama-chan explains from his stack of books; Tsunagi giggles, Kitsune grins and Usagi laughs.",
      lines: [
        { who: "gama", en: "Not a mistake! You heard \"you have\", so you said \"I have\". That's priming!", ja: "まちがい じゃ ないよ！「you have」と 聞いたから「I have」と 答えたんだ。これが プライミング！", x: 2, y: 31, w: 38, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "tsunagi", en: "Like the \"pizza ten times\" game!", ja: "「ピザって 10回 言って」と 同じだ！", x: 40, y: 33, w: 28, tail: "b", anchor: "b", tx: 21, voice: n },
        { who: "kitsune", en: "So \"I have\" and \"we have\" are both OK!", ja: "「I have」も「we have」も どっちも OK！", x: 66, y: 18, w: 32, tail: "b", anchor: "b", tx: 22, voice: n },
      ],
    },
    {
      id: "p7",
      title: "I or we?",
      alt: "Split scene: alone, Kitsune points at herself while the others frown; then she opens her arms and everyone smiles.",
      lines: [
        { who: "kitsune", en: "I have a nice park!", ja: "わたしは すてきな 公園を もってる！", x: 2, y: 29, w: 40, tail: "b", anchor: "b", tx: 20, voice: n },
        { who: "kitsune", en: "WE have a nice park!", ja: "わたしたちには すてきな 公園が ある！", x: 54, y: 29, w: 42, tail: "b", anchor: "b", tx: 26, voice: n },
        { who: "caption", en: "Both are OK! \"I\" is just me. \"We\" is all of us.", ja: "どちらも OK！「I」は じぶん だけ、「we」は みんな。", x: 3, y: 96, w: 60, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p5",
      title: "Everyone's park",
      alt: "Mayor Kame turns a giant key and the fence falls; Shiba runs in, Tsunagi cheers.",
      lines: [
        { who: "kame", en: "This is everyone's park!", ja: "ここは みんなの 公園じゃ！", x: 3, y: 33, w: 32, tail: "b", anchor: "b", tx: 37, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 41, y: 42, w: 14, tail: "b", anchor: "b", tx: 64, voice: n },
        { who: "tsunagi", en: "Yay! Thank you!", ja: "やったー！ ありがとう！", x: 60, y: 27, w: 32, tail: "b", anchor: "b", tx: 47, voice: n },
      ],
    },
    {
      id: "p8",
      title: "Our park",
      alt: "Sunset. All seven clay friends sit together on one park bench.",
      lines: [
        { who: "tsunagi", en: "The park is in space C. Our park is for everyone!", ja: "公園は Cの ところ。わたしたちの 公園は みんなの もの！", x: 30, y: 29, w: 52, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "caption", en: "Tip: We have... / Our school is... / The park is...", ja: "みんなの ものは we / our / the で 話そう", x: 3, y: 96, w: 46, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/** every clay grammar comic, newest last */
export const CLAY_COMICS: ClayComic[] = [WHOSE_PARK];
export const clayComic = (id: string) => CLAY_COMICS.find((c) => c.id === id);
