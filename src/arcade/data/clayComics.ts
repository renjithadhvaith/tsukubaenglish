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

/* Dec 12 2026 (Renjith's article "The Wish That Couldn't"): Grade 9 (New Horizon 3, wish + could).
   "I wish I could pass the test." is correct English but sounds like "I won't pass" (wish = far from real). The fix is
   to change wish to hope ("I hope I can pass the test!"), not could to can: "I wish I can" is not English, so Usagi's
   try is a `mute` line (shown, never read aloud). Set at a winter shrine at the foot of Mt. Tsukuba (ema plaques before
   the high school entrance tests); the ending is spring. Panels made in Google Flow like Whose Park (docs/CLAY-COMICS.md). */
export const WISH_COULD: ClayComic = {
  id: "wish-could",
  title: "The Wish That Couldn't",
  titleJa: "それ、あきらめてる？",
  grammar: "I hope I can / I wish I could (G9)",
  grade: "g9",
  keywords: "wish could hope can wish had subjunctive irrealis pass the test ema shrine 仮定法 願う 望む 合格 絵馬 入試",
  intro: {
    point: "I hope I can... / I wish I could...",
    en: [
      "Wish + could is for things far from real: \"I wish I could fly.\" (I can't fly.)",
      "\"I wish I could pass the test.\" is correct English. But it sounds like \"I don't think I will pass.\"",
      "Do you have a real chance? Use hope: \"I hope I can pass the test!\"",
      "Change wish to hope, not could to can. After wish, can always becomes could.",
    ],
    ja: [
      "「wish + could」は、現実から遠いことに使います。「I wish I could fly.」（本当は飛べない。）",
      "「I wish I could pass the test.」は正しい英語です。でも「たぶん合格できない」と聞こえます。",
      "本当に合格のチャンスがあるなら、hope を使おう。「I hope I can pass the test!」",
      "直すのは could → can ではなく、wish → hope です。wish のあとでは、can はいつも could になります。",
    ],
    jaSay: [
      "ウィッシュ と クッド は、現実から遠いことに使います。アイ ウィッシュ アイ クッド フライ。本当は、飛べない。",
      "アイ ウィッシュ アイ クッド パス ザ テスト は、正しい英語です。でも、たぶん合格できない、と聞こえます。",
      "本当に合格のチャンスがあるなら、ホープ を使おう。アイ ホープ アイ キャン パス ザ テスト！",
      "直すのは、クッド を キャン に することではなく、ウィッシュ を ホープ に することです。ウィッシュ のあとでは、キャン は いつも クッド に なります。",
    ],
    more: [
      {
        point: "Hope or wish?",
        en: [
          "Hope: it can really happen. Wish: it is far from real, or it is too late.",
          "Hope uses normal forms: \"I hope it is sunny tomorrow.\" Wish moves one step back: \"I wish it were sunny.\" (It's raining now.)",
          "So the verb you choose tells people what you believe. Hope says \"Maybe yes!\" Wish says \"Probably not.\"",
          "For a goal, hope sounds brave: \"I hope I can win.\" For a dream, wish is just right: \"I wish I could meet a dinosaur.\"",
        ],
        ja: [
          "hope は「本当に起こるかも」。wish は「現実から遠い」か「もう遅い」ことです。",
          "hope はふつうの形：「I hope it is sunny tomorrow.」 wish は形を1つ前にずらします：「I wish it were sunny.」（今は雨。）",
          "だから、どちらの動詞を選ぶかで、自分の気持ちが相手に伝わります。hope は「いけるかも！」、wish は「たぶん無理」。",
          "目標には hope が前向き：「I hope I can win.」 夢には wish がぴったり：「I wish I could meet a dinosaur.」",
        ],
        jaSay: [
          "ホープ は、本当に起こるかも。ウィッシュ は、現実から遠いか、もう遅いことです。",
          "ホープ は、ふつうの形。アイ ホープ イット イズ サニー トゥモロー。ウィッシュ は、形を ひとつ前に ずらします。アイ ウィッシュ イット ワー サニー。今は、雨。",
          "だから、どちらの動詞を選ぶかで、自分の気持ちが相手に伝わります。ホープ は、いけるかも！ ウィッシュ は、たぶん無理。",
          "目標には、ホープ が前向き。アイ ホープ アイ キャン ウィン。夢には、ウィッシュ がぴったり。アイ ウィッシュ アイ クッド ミート ア ダイナソー。",
        ],
      },
      {
        point: "More wish patterns",
        en: [
          "Too late? Use had: \"I wish I had studied more.\" (I didn't study much.)",
          "Want someone else to change? Use would: \"I wish you would stop talking.\"",
          "\"I wish to speak to the manager.\" is a very polite \"I want to\". It is not about a dream.",
        ],
        ja: [
          "もう遅いときは had を使います。「I wish I had studied more.」（あまり勉強しなかった。）",
          "だれかに変わってほしいときは would を使います。「I wish you would stop talking.」（話すのをやめてほしいのに。）",
          "「I wish to speak to the manager.」は、とてもていねいな「〜したい」です。夢の話ではありません。",
        ],
        jaSay: [
          "もう遅いときは、ハッド を使います。アイ ウィッシュ アイ ハッド スタディド モア。あまり、勉強しなかった。",
          "だれかに変わってほしいときは、ウッド を使います。アイ ウィッシュ ユー ウッド ストップ トーキング。話すのを、やめてほしいのに。",
          "アイ ウィッシュ トゥ スピーク トゥ ザ マネージャー は、とてもていねいな、したい、です。夢の話では、ありません。",
        ],
      },
      {
        point: "Wishes for other people",
        en: [
          "A personal wish looks inside you: \"I wish I had more free time.\" (I don't.)",
          "A greeting wish goes out to someone: \"I wish you a happy birthday!\" \"I wish you luck!\" Here, wish works like hope.",
          "With hope, put a verb after the person: \"I hope you have a safe trip.\"",
          "Goodwill is the warm feeling. Well-wishes are the words that show it: \"Best wishes!\"",
          "Japanese uses different words for these two kinds of wish. English uses one word for both.",
        ],
        ja: [
          "自分の願いは、心の中を見ています。「I wish I had more free time.」（今はひまがない。）",
          "あいさつの wish は、相手に向いています。「I wish you a happy birthday!」「I wish you luck!」ここでは wish は hope と同じ意味です。",
          "hope なら、人のあとに動詞を入れます。「I hope you have a safe trip.」",
          "goodwill（好意・善意）は、あたたかい気持ち。well-wishes は、その気持ちを伝えることばです。「Best wishes!」",
          "日本語では別のことばです。自分の願いは「願い・望み」、相手へは「お祝い・あいさつ」（お元気で！ ご多幸をお祈りします）。",
        ],
        jaSay: [
          "自分の願いは、心の中を見ています。アイ ウィッシュ アイ ハッド モア フリー タイム。今は、ひまがない。",
          "あいさつの ウィッシュ は、相手に向いています。アイ ウィッシュ ユー ア ハッピー バースデー。アイ ウィッシュ ユー ラック。ここでは、ウィッシュ は ホープ と同じ意味です。",
          "ホープ なら、人のあとに動詞を入れます。アイ ホープ ユー ハブ ア セーフ トリップ。",
          "グッドウィル、好意や善意は、あたたかい気持ち。ウェルウィッシュ は、その気持ちを伝えることばです。ベスト ウィッシーズ！",
          "日本語では別のことばです。自分の願いは、願い、望み。相手へは、お祝い、あいさつ。お元気で！ ご多幸を お祈りします。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "The wish plaque",
      alt: "A small clay shrine in winter at the foot of Mount Tsukuba. Kitsune holds up a wooden wish plaque she has just written; Usagi smiles at her; Tsunagi stands on the right, hand on her chin.",
      lines: [
        { who: "kitsune", en: "There! I wrote, \"I wish I could pass the test.\"", ja: "できた！「合格できたらいいのになあ」って書いたよ。", x: 5, y: 28, w: 38, tail: "b", anchor: "b", tx: 82, voice: n },
        { who: "usagi", en: "Good luck, Kitsune!", ja: "キツネ、がんばってね！", x: 45, y: 29, w: 24, tail: "b", anchor: "b", tx: 58, voice: n },
        { who: "tsunagi", en: "Hmm... wait!", ja: "ん…？ ちょっと待って！", x: 71, y: 40, w: 25, tail: "t", anchor: "b", tx: 28, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Did you give up?",
      alt: "Tsunagi imagines Kitsune slumped over a desk on her test paper, waving a tiny white flag.",
      lines: [
        { who: "tsunagi", en: "\"I wish I could...\" sounds like you already gave up!", ja: "「できたらいいのになあ」って、もうあきらめてるみたいに聞こえるよ！", x: 2, y: 38, w: 35, tail: "b", anchor: "b", tx: 68, voice: n },
        { who: "kitsune", en: "I can't pass... I give up.", ja: "どうせ合格できない…。もうだめだ。", x: 44, y: 24, w: 38, tail: "b", anchor: "b", tx: 56, voice: n },
      ],
    },
    {
      id: "p3",
      title: "Change could?",
      alt: "Back at the shrine. Kitsune looks shocked, holding her plaque; Usagi raises one finger with an idea; Tsunagi frowns on the right.",
      lines: [
        { who: "kitsune", en: "What? I didn't give up!", ja: "えっ？ あきらめてないよ！", x: 3, y: 22, w: 32, tail: "b", anchor: "b", tx: 78, voice: n },
        /* a wrong sentence on purpose: shown, never read aloud */
        { who: "usagi", en: "Then change could to can! \"I wish I can pass the test.\"", ja: "じゃあ、could を can に変えちゃおう！", x: 37, y: 25, w: 42, tail: "b", anchor: "b", tx: 46, voice: n, mute: true },
      ],
    },
    {
      id: "p4",
      title: "Hoot's question",
      alt: "Professor Hoot sits on a stone lantern and asks Usagi a question; Usagi thinks, then gets it. Kitsune watches in the middle.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Usagi, you can't fly. What do you say?", ja: "ホッホー！ ウサギ、きみは飛べないね。なんて言う？", x: 48, y: 21, w: 44, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "usagi", en: "I wish I could fly... Oh! It's could!", ja: "飛べたらいいのになあ…。あっ！ could だ！", x: 2, y: 35, w: 34, tail: "b", anchor: "b", tx: 59, voice: n },
      ],
    },
    {
      id: "p5",
      title: "Far from real",
      alt: "Gama-chan holds up a little clay moon on a stick, far out of reach, and explains; Kitsune listens.",
      lines: [
        { who: "kitsune", en: "So my sentence was right?", ja: "じゃあ、わたしの文は正しかったの？", x: 58, y: 30, w: 38, tail: "b", anchor: "b", tx: 37, voice: n },
        { who: "gama", en: "Yes, it's good English. But wish is for things far from real. It sounds like \"I won't pass.\"", ja: "うん、正しい英語だよ。でも wish は現実から遠いことに使うんだ。「たぶん合格できない」と聞こえるよ。", x: 2, y: 36, w: 43, tail: "b", anchor: "b", tx: 58, voice: n },
      ],
    },
    {
      id: "p6",
      title: "Change wish, not could",
      alt: "Gama-chan points at a fresh wooden plaque; Kitsune writes on it with a big smile; Tsunagi cheers.",
      lines: [
        { who: "gama", en: "Don't change could. Change wish to hope!", ja: "could を変えるんじゃない。wish を hope に変えるんだ！", x: 3, y: 34, w: 33, tail: "b", anchor: "b", tx: 72, voice: n },
        { who: "kitsune", en: "I hope I can pass the test!", ja: "合格できるといいな！", x: 38, y: 32, w: 30, tail: "b", anchor: "b", tx: 54, voice: n },
        { who: "tsunagi", en: "Now you sound ready!", ja: "それなら、やる気が伝わるね！", x: 70, y: 38, w: 27, tail: "b", anchor: "b", tx: 26, voice: n },
      ],
    },
    /* Dec 12 2026 (Renjith's "Wishes, Goodwill, and Hope"): the same New Year's visit, right after Kitsune fixes her
       plaque (p6) and before Kame's "too late" wish (p7). Kitsune over-uses her new rule ("change wish to hope") on a
       New Year greeting: "I hope you a Happy New Year!" is wrong, so it is mute. Hoot and Gama-chan then show the two
       kinds of wish: a personal wish looks inside (far from real); a greeting wish goes out to someone like a gift, and
       there wish works like hope. Ids stay p9/p10 so the picture files keep their names; the reader shows them 7th and 8th. */
    {
      id: "p9",
      title: "Happy New Year!",
      alt: "Still at the snowy shrine on New Year's Day, by the pine decorations at the gate. Usagi bows to Professor Hoot on a low stone lantern; Kitsune raises a finger, sure of her new rule; Tsunagi looks puzzled on the right.",
      lines: [
        { who: "usagi", en: "Professor Hoot, I wish you a Happy New Year!", ja: "先生、すてきな新年になりますように！", x: 2, y: 33, w: 27, tail: "b", anchor: "b", tx: 52, voice: n },
        /* a wrong sentence on purpose: shown, never read aloud */
        { who: "kitsune", en: "Change wish to hope! \"I hope you a Happy New Year!\"", ja: "wish は hope に変えるんでしょ！", x: 42, y: 28, w: 29, tail: "b", anchor: "b", tx: 65, voice: n, mute: true },
        { who: "tsunagi", en: "Hmm... wish? Isn't wish for things far from real?", ja: "ん…？ wish？ wish は現実から遠いことに使うんじゃないの？", x: 72, y: 39, w: 26, tail: "b", anchor: "b", tx: 46, voice: n },
      ],
    },
    {
      id: "p10",
      title: "A gift of words",
      alt: "Professor Hoot holds up a small wrapped New Year present; Gama-chan explains on the left; Tsunagi understands on the right.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Does this wish look inside you, or out to a friend?", ja: "ホッホー！ この wish は、自分の心の中を見ているかな？ それとも友だちに向いているかな？", x: 35, y: 35, w: 34, tail: "b", anchor: "b", tx: 41, voice: n },
        { who: "gama", en: "\"I wish I had...\" looks inside. \"I wish you luck!\" goes out to a friend, like a gift.", ja: "「〜だったらなあ」は自分の中の願い。「幸運を！」は相手にあげる、ことばのプレゼントだよ。", x: 2, y: 39, w: 31, tail: "b", anchor: "b", tx: 78, voice: n },
        { who: "tsunagi", en: "So here, wish works like hope: \"I hope you have good luck!\"", ja: "だから、ここの wish は hope と同じ。「幸運がありますように！」", x: 71, y: 34, w: 27, tail: "b", anchor: "b", tx: 14, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Too late for Kame",
      alt: "Mayor Kame sits on the shrine steps with an old dusty book; Shiba sits beside him; Kitsune listens on the right.",
      lines: [
        { who: "kame", en: "I wish I had studied more when I was young.", ja: "わしも若いころ、もっと勉強しておけばよかったのう。", x: 2, y: 26, w: 42, tail: "b", anchor: "b", tx: 68, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 45, y: 31, w: 14, tail: "b", anchor: "b", tx: 22, voice: n },
        { who: "kitsune", en: "Then I'll study hard now!", ja: "じゃあ、今がんばって勉強する！", x: 61, y: 23, w: 36, tail: "b", anchor: "b", tx: 48, voice: n },
      ],
    },
    {
      id: "p8",
      title: "Spring",
      alt: "Spring at the shrine under cherry blossoms. Kitsune holds up her test paper with a big red flower circle; all seven clay friends cheer.",
      lines: [
        { who: "kitsune", en: "I passed! I'm so happy!", ja: "合格した！ すごくうれしい！", x: 12, y: 27, w: 34, tail: "b", anchor: "b", tx: 78, voice: n },
        { who: "tsunagi", en: "You did it, Kitsune!", ja: "やったね、キツネ！", x: 48, y: 27, w: 30, tail: "b", anchor: "b", tx: 15, voice: n },
        { who: "caption", en: "Tip: I hope I can... (maybe!) / I wish I could... (I don't think so) / I wish I had... (too late) / I wish you luck! (a gift of words)", ja: "hope は「できるかも！」、wish と could は「むりかも」、wish と had は「もう遅い」、wish と相手は「ことばのプレゼント」", x: 3, y: 96, w: 62, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/** every clay grammar comic, newest last */
export const CLAY_COMICS: ClayComic[] = [WHOSE_PARK, WISH_COULD];
export const clayComic = (id: string) => CLAY_COMICS.find((c) => c.id === id);
