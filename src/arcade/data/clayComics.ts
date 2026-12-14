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

/* Dec 12 2026 (Renjith's "Why Both...And Fails in Negation"): Grade 9 stretch comic on both / neither / not both and
   either. Tsunagi gives away fruit at a little fruit stand: what you say decides which plate you get. Usagi (oranges yes,
   apples no) says "I don't like both apples and oranges." It is correct English but unclear (it fits three of the four
   plates: one or none), so Tsunagi hears neither and gives her nothing. Hoot's four plates are the four rows of the
   truth table on the 💡 card. Then neither...nor (Kame), sentence-final either = "also not" (Gama-chan), Usagi's wrong
   "I don't like apples too!" (mute: shown, never read aloud), too → either, "I do too / I don't either", and an offer
   with either (pick one). Panels made in Google Flow like Whose Park (docs/prompts/EMPTY-PLATE-FLOW.md). */
const YES = "○",
  NO = "×";
export const EMPTY_PLATE: ClayComic = {
  id: "empty-plate",
  title: "The Empty Plate",
  titleJa: "からっぽのお皿",
  grammar: "both / neither / not ... either (G9)",
  grade: "g9",
  keywords:
    "both neither nor either too not both apples oranges truth table logic correlative conjunction negation de morgan 両方 どちらも どっちも 〜も 否定 真理表 ド・モルガン",
  intro: {
    point: "both / neither / not both",
    en: [
      "Both = yes and yes: \"I like both apples and oranges.\"",
      "Neither = no and no: \"I like neither apples nor oranges.\" You can also say, \"I don't like apples or oranges.\"",
      "Not both = only the \"both\" plate is out: \"I don't like both apples and oranges.\" It can mean one or none, so it is not clear.",
      "Say which one: \"I like oranges, but I don't like apples.\"",
    ],
    ja: [
      "both は「はい・はい」。「I like both apples and oranges.」（りんごもオレンジも好き。）",
      "neither は「いいえ・いいえ」。「I like neither apples nor oranges.」（どちらも好きじゃない。）「I don't like apples or oranges.」とも言えます。",
      "not both は「両方」のお皿だけがダメ。「I don't like both apples and oranges.」は「1つだけ」か「ゼロ」か分からないので、はっきりしません。",
      "どっちか言おう：「I like oranges, but I don't like apples.」（オレンジは好き、りんごは好きじゃない。）",
    ],
    jaSay: [
      "ボウス は、はい、はい。アイ ライク ボウス アップルズ アンド オレンジズ。りんごも オレンジも 好き。",
      "ニーザー は、いいえ、いいえ。アイ ライク ニーザー アップルズ ノア オレンジズ。どちらも 好きじゃない。アイ ドント ライク アップルズ オア オレンジズ、とも 言えます。",
      "ノット ボウス は、両方の お皿だけが ダメ。アイ ドント ライク ボウス アップルズ アンド オレンジズ は、ひとつだけか、ゼロか 分からないので、はっきりしません。",
      "どっちか 言おう。アイ ライク オレンジズ、バット アイ ドント ライク アップルズ。オレンジは 好き、りんごは 好きじゃない。",
    ],
    table: {
      head: [
        { en: "🍎", ja: "りんご" },
        { en: "🍊", ja: "オレンジ" },
        { en: "both", ja: "両方とも好き" },
        { en: "neither", ja: "どちらも×" },
        { en: "not both", ja: "両方は×" },
      ],
      rows: [
        [YES, YES, YES, NO, NO],
        [YES, NO, NO, NO, YES],
        [NO, YES, NO, NO, YES],
        [NO, NO, NO, YES, YES],
      ],
      note: {
        en: "Each row is one person. ○ = the sentence fits that person. \"Not both\" has three ○, so nobody knows which plate is yours.",
        ja: "1行が1人。○＝その文がその人に合う。「not both」は ○ が3つ。だから、どのお皿か分かりません。",
      },
    },
    more: [
      {
        point: "either",
        en: [
          "Not + either = neither: \"I don't like either apples or oranges.\" \"I don't like either of them.\"",
          "Either at the end means \"also not\". It is the \"not\" version of too: \"I don't like apples, and I don't like oranges either.\"",
          "Agree with a yes: \"I like apples.\" \"I do too!\" Agree with a no: \"I don't like apples.\" \"I don't either!\"",
          "After not, use either, not too.",
          "In an offer, either means \"pick one\": \"You can have either an apple or an orange.\" \"Either is fine.\"",
        ],
        ja: [
          "not と either で neither。「I don't like either apples or oranges.」「I don't like either of them.」（どっちも好きじゃない。）",
          "文の最後の either は「〜も…ない」。too の「ない」バージョンです。「りんごは好きじゃないし、オレンジも好きじゃない。」",
          "「はい」に合わせるなら「I do too!」（わたしも！）。「いいえ」に合わせるなら「I don't either!」（わたしも好きじゃない！）",
          "not のあとは too ではなく either を使います。",
          "すすめるときの either は「どちらか1つ」。「You can have either an apple or an orange.」「Either is fine.」（どちらでもいいよ。）",
        ],
        jaSay: [
          "ノット と イーザー で ニーザー。アイ ドント ライク イーザー アップルズ オア オレンジズ。アイ ドント ライク イーザー オブ ゼム。どっちも 好きじゃない。",
          "文の最後の イーザー は、〜も ない。トゥー の、ない バージョンです。りんごは 好きじゃないし、オレンジも 好きじゃない。",
          "はい に合わせるなら、アイ ドゥー トゥー。わたしも！ いいえ に合わせるなら、アイ ドント イーザー。わたしも 好きじゃない！",
          "ノット の あとは、トゥー ではなく、イーザー を 使います。",
          "すすめるときの イーザー は、どちらか ひとつ。ユー キャン ハブ イーザー アン アップル オア アン オレンジ。イーザー イズ ファイン。どちらでも いいよ。",
        ],
        table: {
          head: [
            { en: "🍎", ja: "りんご" },
            { en: "🍊", ja: "オレンジ" },
            { en: "not either", ja: "どっちも×" },
            { en: "only apples", ja: "りんごだけ" },
            { en: "only oranges", ja: "オレンジだけ" },
            { en: "only one", ja: "1つだけ" },
          ],
          rows: [
            [YES, YES, NO, NO, NO, NO],
            [YES, NO, NO, YES, NO, YES],
            [NO, YES, NO, NO, YES, YES],
            [NO, NO, YES, NO, NO, NO],
          ],
          note: {
            en: "\"Not either\" has the same ○ and × as neither. \"Only one\" (I like only one of them) fits two people, so say which one.",
            ja: "「not either」は neither と同じ ○×。「only one」（1つだけ好き）は2人に合うので、どっちか言おう。",
          },
        },
      },
      {
        point: "and or or after not?",
        en: [
          "\"I don't like apples or oranges.\" After not, or means \"not this one, and not that one\". It is the clearest way to say neither.",
          "\"I don't like apples and oranges.\" Most people hear neither, too. But it can also mean \"not together\", like in a fruit salad.",
          "Japanese has the same trap. With tomo, it means neither. With wa, it means not both: one or none.",
          "Japanese uses mo for too and for either. English needs two words: too after yes, either after not.",
          "Math: not (A and B) = not A, or not B. Not (A or B) = not A, and not B. This is called De Morgan's law.",
        ],
        ja: [
          "「I don't like apples or oranges.」 not のあとの or は「これもダメ、あれもダメ」。neither を言う、いちばんはっきりした言い方です。",
          "「I don't like apples and oranges.」もふつうは neither に聞こえます。でも「いっしょに食べるのはいや」（フルーツサラダ）の意味にもなります。",
          "日本語も同じ。「両方とも好きじゃない」は neither（どっちも×）。「両方は好きじゃない」は not both（1つかゼロ）。",
          "「お寿司もご飯もいらない」は neither ... nor と同じ。日本語の「わたしも」は too にも either にもなります。英語では、「はい」なら too、「いいえ」なら either。",
          "数学では「ド・モルガンの法則」といいます。「A かつ B」ではない ＝「A ではない」または「B ではない」。",
        ],
        jaSay: [
          "アイ ドント ライク アップルズ オア オレンジズ。ノット の あとの オア は、これも ダメ、あれも ダメ。ニーザー を 言う、いちばん はっきりした 言い方です。",
          "アイ ドント ライク アップルズ アンド オレンジズ も、ふつうは ニーザー に 聞こえます。でも、いっしょに 食べるのは いや、フルーツサラダ の 意味にも なります。",
          "日本語も 同じ。両方とも 好きじゃない は、ニーザー、どっちも ダメ。両方は 好きじゃない は、ノット ボウス、ひとつか ゼロ。",
          "お寿司も ご飯も いらない は、ニーザー ノア と 同じ。日本語の わたしも は、トゥー にも イーザー にも なります。英語では、はい なら トゥー、いいえ なら イーザー。",
          "数学では、ド・モルガンの 法則 と いいます。エー かつ ビー ではない は、エー ではない、または、ビー ではない。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Free fruit!",
      alt: "A sunny winter afternoon at a small clay fruit stand by the school gate, with a basket of red apples and a basket of oranges. Tsunagi stands behind the stand on the right; Kitsune on the left happily holds an apple and an orange.",
      lines: [
        { who: "tsunagi", en: "Free fruit! Do you like apples and oranges?", ja: "フルーツ、どうぞ！ りんごとオレンジは好き？", x: 62, y: 19, w: 36, tail: "b", anchor: "b", tx: 24, voice: n },
        { who: "kitsune", en: "I like both apples and oranges!", ja: "りんごもオレンジも、両方とも好き！", x: 3, y: 27, w: 35, tail: "b", anchor: "b", tx: 82, voice: n },
        { who: "tsunagi", en: "Then here are both!", ja: "じゃあ、両方どうぞ！", x: 39, y: 37, w: 22, tail: "b", anchor: "b", tx: 88, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Not both",
      alt: "At the fruit stand, Usagi stands shyly on the left, hands together. Tsunagi on the right holds out an empty plate.",
      lines: [
        { who: "usagi", en: "Um... I don't like both apples and oranges.", ja: "えっと…りんごとオレンジの、両方は好きじゃないの。", x: 4, y: 30, w: 36, tail: "b", anchor: "b", tx: 82, voice: n },
        { who: "tsunagi", en: "Not both? Then no fruit for you, Usagi.", ja: "両方とも好きじゃないの？ じゃあ、ウサギにはなしだね。", x: 56, y: 29, w: 38, tail: "b", anchor: "b", tx: 29, voice: n },
      ],
    },
    {
      id: "p3",
      title: "But I love oranges!",
      alt: "Usagi, teary, holds the empty plate on the left; Kitsune in the middle points at her, surprised; Tsunagi on the right, hand on her chin, puzzled.",
      lines: [
        { who: "usagi", en: "Wait! I love oranges!", ja: "待って！ オレンジは大好きなの！", x: 3, y: 30, w: 27, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "kitsune", en: "But you said, \"not both\"!", ja: "でも「両方は好きじゃない」って言ったよね？", x: 35, y: 31, w: 30, tail: "b", anchor: "b", tx: 67, voice: n },
        { who: "tsunagi", en: "Hmm... what does \"not both\" mean?", ja: "ん…？「両方は好きじゃない」って、どういう意味？", x: 68, y: 33, w: 29, tail: "t", anchor: "b", tx: 26, voice: n },
      ],
    },
    {
      id: "p4",
      title: "Four plates",
      alt: "Professor Hoot sets four round plates in a row on the stand: one with an apple and an orange, one with only an apple, one with only an orange, and one empty. Tsunagi counts them.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Four plates: both, only apples, only oranges, nothing. Which ones fit \"not both\"?", ja: "ホッホー！ お皿は4つ。両方、りんごだけ、オレンジだけ、なし。「両方は好きじゃない」に合うのはどれ？", x: 2, y: 22, w: 54, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "tsunagi", en: "Only apples, only oranges... and nothing! Three plates!", ja: "りんごだけ、オレンジだけ…それに、なしも！ 3つだ！", x: 61, y: 34, w: 36, tail: "b", anchor: "b", tx: 47, voice: n },
      ],
    },
    {
      id: "p5",
      title: "Say which one",
      alt: "Gama-chan explains on the left; Usagi in the middle points at the orange; Tsunagi on the right hands her an orange, smiling.",
      lines: [
        { who: "gama", en: "\"Not both\" fits three plates, so nobody knows yours. Say which one!", ja: "「両方は〜ない」は3つのお皿に合うから、どれか分からない。どっちか言おう！", x: 2, y: 37, w: 34, tail: "b", anchor: "b", tx: 76, voice: n },
        { who: "usagi", en: "I like oranges, but I don't like apples.", ja: "オレンジは好きだけど、りんごは好きじゃないの。", x: 37, y: 29, w: 29, tail: "b", anchor: "b", tx: 48, voice: n },
        { who: "tsunagi", en: "Now I know! Here's your orange!", ja: "わかった！ はい、オレンジ！", x: 68, y: 23, w: 29, tail: "b", anchor: "b", tx: 24, voice: n },
      ],
    },
    {
      id: "p6",
      title: "Neither, please",
      alt: "Mayor Kame, the old tortoise, waves away the fruit with a smile on the left; Shiba sits beside him; Tsunagi on the right gives him an empty plate and a small cup of tea.",
      lines: [
        { who: "kame", en: "I like neither apples nor oranges. Tea, please!", ja: "わしは、りんごもオレンジも好きではない。お茶をたのむ！", x: 2, y: 36, w: 36, tail: "b", anchor: "b", tx: 80, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 40, y: 42, w: 14, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "tsunagi", en: "The empty plate is yours, Mayor Kame. Here's your tea!", ja: "町長さんは、からっぽのお皿だね。はい、お茶！", x: 56, y: 36, w: 38, tail: "b", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Too?",
      alt: "Gama-chan on the left shakes his head at the fruit and holds up a tiny clay bug; Usagi in the middle nods eagerly; Tsunagi on the right tilts her head.",
      lines: [
        { who: "gama", en: "I don't like apples, and I don't like oranges either. I like bugs!", ja: "ぼくは、りんごは好きじゃないし、オレンジも好きじゃない。虫が好き！", x: 2, y: 36, w: 36, tail: "b", anchor: "b", tx: 52, voice: n },
        /* a wrong sentence on purpose: shown, never read aloud (after not, too becomes either) */
        { who: "usagi", en: "I don't like apples too!", ja: "わたしも、りんごは好きじゃない！", x: 44, y: 31, w: 25, tail: "b", anchor: "b", tx: 72, voice: n, mute: true },
        { who: "tsunagi", en: "Hmm... too, after not?", ja: "ん…？「ない」のあとに too？", x: 71, y: 34, w: 27, tail: "t", anchor: "b", tx: 38, voice: n },
      ],
    },
    {
      id: "p8",
      title: "Too becomes either",
      alt: "Professor Hoot on a crate in the middle raises one wing to teach; Usagi on the left claps, happy; Gama-chan on the right nods.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! After not, too changes to either. It means \"also not\".", ja: "ホッホー！「ない」のあとでは、too は either に変わる。「〜も…ない」という意味だよ。", x: 32, y: 25, w: 35, tail: "b", anchor: "b", tx: 51, voice: n },
        { who: "usagi", en: "Oh! I don't like apples either!", ja: "あっ！ わたしも、りんごは好きじゃない！", x: 2, y: 33, w: 28, tail: "b", anchor: "b", tx: 36, voice: n },
        { who: "gama", en: "And not + either = neither: \"I don't like either of them.\"", ja: "not と either で neither。「どっちも好きじゃない」だよ。", x: 69, y: 38, w: 29, tail: "b", anchor: "b", tx: 58, voice: n },
      ],
    },
    {
      id: "p9",
      title: "I do too! I don't either!",
      alt: "Four friends in a row at the stand: Kitsune holding an apple, Tsunagi holding an apple, Gama-chan shaking his head, Usagi shaking her head and holding her orange.",
      lines: [
        { who: "kitsune", en: "I like apples!", ja: "りんご、好き！", x: 3, y: 32, w: 20, tail: "b", anchor: "b", tx: 78, voice: n },
        { who: "tsunagi", en: "I do too!", ja: "わたしも！", x: 28, y: 39, w: 18, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "gama", en: "I don't.", ja: "ぼくは好きじゃない。", x: 55, y: 41, w: 18, tail: "b", anchor: "b", tx: 56, voice: n },
        { who: "usagi", en: "I don't either!", ja: "わたしも好きじゃない！", x: 75, y: 34, w: 22, tail: "b", anchor: "b", tx: 36, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Either is fine",
      alt: "Sunset at the fruit stand. All seven clay friends sit together with their plates; Tsunagi holds out an apple in one hand and an orange in the other to Professor Hoot.",
      lines: [
        { who: "tsunagi", en: "Professor Hoot, you can have either an apple or an orange.", ja: "先生、りんごかオレンジ、どちらか1つどうぞ。", x: 36, y: 32, w: 36, tail: "b", anchor: "b", tx: 16, voice: n },
        { who: "hoot", en: "Either is fine. Just one, thank you!", ja: "どちらでもいいよ。1つだけ、ありがとう！", x: 2, y: 36, w: 32, tail: "b", anchor: "b", tx: 28, voice: n },
        { who: "caption", en: "Tip: both = yes, yes / neither = no, no / not both = one or none (say which!) / not ... either = also not", ja: "both は「両方とも」、neither は「どちらも〜ない」、not both は「1つかゼロ」（どっちか言おう！）、not … either は「〜も…ない」", x: 3, y: 96, w: 62, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/* Dec 12 2026 (Renjith's "Sea Turtles live in sea. Why \"Sea\" Resists the Bare Generic"): Grade 8 comic on the with
   one big place (the sea, the sky, the ground) and no the with stuff (water, rice, beef). A day at the beach: Kitsune's
   report "Sea turtles live in sea. Birds fly in sky." (mute: shown, never read aloud), her "but water has no the!",
   Hoot's cup of seawater (a cup of water is still water; a cup of the sea is not the sea), the sky and the ground, then
   the extra angle: set phrases with no the (on land, at sea, by sea, like at school / by bus), and kame = tortoise or
   sea turtle. The word table on card page 1 is checked by data/clayComics.test.ts (WORDS). Panels made in Google Flow
   like the others (docs/prompts/CUP-OF-SEA-FLOW.md). */
export const CUP_OF_SEA: ClayComic = {
  id: "cup-of-sea",
  title: "A Cup of the Sea?",
  titleJa: "コップの中の海？",
  grammar: "water / the sea / the sky (G6 · Save the animals)",
  grade: "g6",
  keywords:
    "save the animals unit 6 動物を守ろう the article a the no article mass noun uncountable generic sea sky ground water rice beef at sea by sea on land by land sea turtle tortoise beach 冠詞 the 海 空 地面 水 ウミガメ リクガメ 数えられない名詞",
  intro: {
    point: "water / the sea",
    en: [
      "Stuff words like water, rice and beef need no the when you talk about all of it: \"Water is important.\" \"Rice is popular in Asia.\"",
      "Big place words like sea, sky and ground need the: \"Sea turtles live in the sea.\" \"Birds fly in the sky.\" \"Plants grow in the ground.\"",
      "There is only one sea, one sky and one ground around us, like the sun and the moon. Everybody knows which one, so we say the.",
    ],
    ja: [
      "「もの」のことば（water・rice・beef）は、ぜんぶの話なら the なし。「Water is important.」（水は大切。）「Rice is popular in Asia.」（お米はアジアで人気。）",
      "大きな「場所」のことば（sea・sky・ground）は the がいります。「Sea turtles live in the sea.」（ウミガメは海にすむ。）「Birds fly in the sky.」（鳥は空をとぶ。）「Plants grow in the ground.」（植物は地面で育つ。）",
      "海・空・地面は、the sun（太陽）や the moon（月）と同じで、わたしたちのまわりに1つだけ。みんなどれか分かるので the をつけます。",
    ],
    jaSay: [
      "もの の ことば、ウォーター、ライス、ビーフ は、ぜんぶの 話なら、ザ なし。ウォーター イズ インポータント。水は 大切。ライス イズ ポピュラー イン エイジア。お米は アジアで 人気。",
      "大きな 場所 の ことば、シー、スカイ、グラウンド は、ザ が いります。シー タートルズ リブ イン ザ シー。ウミガメは 海に すむ。バーズ フライ イン ザ スカイ。鳥は 空を とぶ。プランツ グロウ イン ザ グラウンド。植物は 地面で 育つ。",
      "海、空、地面は、ザ サン、太陽 や、ザ ムーン、月 と 同じで、わたしたちの まわりに ひとつだけ。みんな どれか 分かるので、ザ を つけます。",
    ],
    /* the cup test (Hoot, panel 4): a little of it in a cup. Still the same thing → stuff, no the. Not the same
       thing (a cup of the sea is just seawater) → one big place, the. */
    table: {
      rowHead: true,
      head: [
        { en: "word", ja: "ことば" },
        { en: "cup test", ja: "コップでも同じ？" },
        { en: "one big place", ja: "1つの大きな場所？" },
        { en: "say it", ja: "言い方" },
      ],
      rows: [
        ["water", YES, NO, "water"],
        ["rice", YES, NO, "rice"],
        ["beef", YES, NO, "beef"],
        ["sea", NO, YES, "the sea"],
        ["sky", NO, YES, "the sky"],
        ["ground", NO, YES, "the ground"],
      ],
      note: {
        en: "Cup test: put a little in a cup. A cup of water is still water. A cup of the sea is just seawater, not the sea!",
        ja: "コップテスト：少しだけコップに入れてみよう。コップの水は、やっぱり水。でもコップの海は、ただの海水。海ではありません！",
      },
    },
    more: [
      {
        point: "water or the sea?",
        en: [
          "Same water, two ideas: water is the stuff, the sea is the place. \"Seawater is salty.\" \"The sea is big.\"",
          "\"Fish live in water.\" is OK: it talks about the stuff around them. \"Fish live in the sea.\" names their home.",
          "\"In the water\" also works for some water we can see: \"Look! A sea turtle in the water!\"",
          "This the does not mean \"that one we talked about\". It means \"the only one everybody knows\", like the sun.",
          "Idea words are like stuff words, so no the: \"Music makes us happy.\" \"Knowledge is power.\"",
        ],
        ja: [
          "同じ水でも、考え方は2つ。water は「もの」、the sea は「場所」。「Seawater is salty.」（海水はしょっぱい。）「The sea is big.」（海は大きい。）",
          "「Fish live in water.」も OK。魚のまわりの「水というもの」の話です。「Fish live in the sea.」は、魚のおうち（場所）を言っています。",
          "目の前に見えている水なら「in the water」も使えます。「Look! A sea turtle in the water!」（見て！水の中にウミガメ！）",
          "この the は「その・あの（前に話したもの）」ではありません。「1つしかない、みんな知っている」の the です。the sun と同じ。日本語には the がないので、忘れやすいところです。",
          "考えや気持ちのことばも「もの」と同じで the なし。「Music makes us happy.」（音楽はわたしたちを楽しくする。）「Knowledge is power.」（知識は力なり。）",
        ],
        jaSay: [
          "同じ 水でも、考え方は ふたつ。ウォーター は もの、ザ シー は 場所。シーウォーター イズ ソルティ。海水は しょっぱい。ザ シー イズ ビッグ。海は 大きい。",
          "フィッシュ リブ イン ウォーター も オーケー。魚の まわりの、水 という もの の 話です。フィッシュ リブ イン ザ シー は、魚の おうち、場所 を 言っています。",
          "目の前に 見えている 水なら、イン ザ ウォーター も 使えます。ルック！ ア シー タートル イン ザ ウォーター！ 見て！ 水の中に ウミガメ！",
          "この ザ は、その、あの、前に 話した もの では ありません。ひとつしか ない、みんな 知っている、の ザ です。ザ サン と 同じ。日本語には ザ が ないので、忘れやすい ところです。",
          "考えや 気持ちの ことばも、もの と 同じで、ザ なし。ミュージック メイクス アス ハッピー。音楽は わたしたちを 楽しくする。ナレッジ イズ パワー。知識は 力なり。",
        ],
      },
      {
        point: "no the: at sea, by sea, on land",
        en: [
          "Some set phrases drop the: \"at sea\" (on a ship, out on the sea), \"by sea\" (by ship), \"on land\", \"by land\".",
          "They say how or where you are, not which place. It is like \"at school\", \"at home\" and \"by bus\".",
          "\"The ship was lost at sea.\" \"We sent the box by sea.\" \"Sea turtles lay their eggs on land.\"",
          "Fun fact: kame is two words in English. Mayor Kame is a tortoise: he lives on land. A sea turtle lives in the sea.",
        ],
        ja: [
          "きまった言い方では the が消えます。「at sea」（船の上で、海に出て）、「by sea」（船で）、「on land」（陸で）、「by land」（陸路で）。",
          "どの場所かではなく、どうやって・どんな様子かを言っています。「at school」（学校で）、「at home」（家で）、「by bus」（バスで）と同じです。",
          "「The ship was lost at sea.」（船は海で消えた。）「We sent the box by sea.」（箱を船便で送った。）「Sea turtles lay their eggs on land.」（ウミガメは陸でたまごをうむ。）",
          "豆ちしき：日本語の「カメ」は英語では2つ。カメ町長は tortoise（リクガメ）で、陸にすんでいます。sea turtle（ウミガメ）は海にすんでいます。",
        ],
        jaSay: [
          "きまった 言い方では、ザ が 消えます。アット シー、船の上で、海に 出て。バイ シー、船で。オン ランド、陸で。バイ ランド、陸路で。",
          "どの 場所か ではなく、どうやって、どんな 様子か を 言っています。アット スクール、学校で。アット ホーム、家で。バイ バス、バスで。と 同じです。",
          "ザ シップ ワズ ロスト アット シー。船は 海で 消えた。ウィー セント ザ ボックス バイ シー。箱を 船便で 送った。シー タートルズ レイ ゼア エッグズ オン ランド。ウミガメは 陸で たまごを うむ。",
          "豆ちしき。日本語の カメ は、英語では ふたつ。カメ町長は トータス、リクガメ で、陸に すんでいます。シー タートル、ウミガメ は、海に すんでいます。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Look, a sea turtle!",
      alt: "A sunny clay beach. A big green sea turtle swims in the waves near the shore. Kitsune on the left holds a sketchbook and a pencil; Usagi in the middle looks at the sea; Tsunagi on the right points at the turtle, excited.",
      lines: [
        { who: "tsunagi", en: "Look! A sea turtle in the water!", ja: "見て！ 水の中に ウミガメが いる！", x: 47, y: 34, w: 35, tail: "b", anchor: "b", tx: 31, voice: n },
        { who: "kitsune", en: "I'll write a report about sea turtles!", ja: "ウミガメの レポートを 書こうっと！", x: 3, y: 25, w: 34, tail: "b", anchor: "b", tx: 47, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Kitsune's report",
      alt: "On the beach, Kitsune on the left proudly holds up her sketchbook with drawings of a sea turtle and a bird. Usagi in the middle, hand on her cheek, looks unsure. Tsunagi on the right tilts her head.",
      lines: [
        /* wrong on purpose: shown, never read aloud (sea and sky need the) */
        { who: "kitsune", en: "My report: \"Sea turtles live in sea. Birds fly in sky.\"", ja: "わたしの レポート：「ウミガメは 海に すむ。鳥は 空を とぶ。」", x: 2, y: 25, w: 38, tail: "b", anchor: "b", tx: 63, voice: n, mute: true },
        { who: "usagi", en: "Hmm... I think a word is missing.", ja: "うーん… ことばが 1つ 足りない 気がする。", x: 41, y: 25, w: 28, tail: "b", anchor: "b", tx: 32, voice: n },
        { who: "tsunagi", en: "Where is \"the\"?", ja: "「the」は どこ？", x: 70, y: 35, w: 26, tail: "t", anchor: "b", tx: 14, voice: n },
      ],
    },
    {
      id: "p3",
      title: "But water has no the!",
      alt: "Kitsune on the left, hands on her hips, argues with a big grin. Tsunagi on the right scratches her head. The blue sea is behind them.",
      lines: [
        { who: "kitsune", en: "But we say, \"Fish live in water.\" No the! The sea is water, right?", ja: "でも「魚は 水に すむ」は the なしだよ！ 海も 水でしょ？", x: 6, y: 25, w: 42, tail: "b", anchor: "b", tx: 76, voice: n },
        { who: "tsunagi", en: "Hmm... same water. So why \"the sea\"?", ja: "ん…？ 同じ 水なのに、どうして the が つくの？", x: 52, y: 33, w: 35, tail: "t", anchor: "b", tx: 32, voice: n },
      ],
    },
    {
      id: "p4",
      title: "A cup of the sea",
      alt: "At the edge of the waves, Professor Hoot on the left holds up a small clay cup full of seawater. Tsunagi on the right leans in and looks into the cup.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! I took a cup from the sea. Is the sea in my cup now?", ja: "ホッホー！ 海から コップに 水を くんだよ。今、コップの中に 海が あるかな？", x: 4, y: 32, w: 46, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "tsunagi", en: "No! That's just seawater!", ja: "ううん！ それは ただの 海水だよ！", x: 54, y: 35, w: 32, tail: "b", anchor: "b", tx: 28, voice: n },
      ],
    },
    {
      id: "p5",
      title: "Stuff or place?",
      alt: "Gama-chan on the left holds a small bowl of rice and explains, one hand raised. Usagi in the middle opens her arms wide toward the big sea. Tsunagi on the right smiles.",
      lines: [
        { who: "gama", en: "Water and rice are stuff. A cup of water is still water. No the!", ja: "水や お米は「もの」。コップ1ぱいでも 水は 水。だから the なし！", x: 2, y: 35, w: 34, tail: "b", anchor: "b", tx: 59, voice: n },
        { who: "usagi", en: "But the sea is one big place, like the sun. There is only one!", ja: "でも 海は 1つの 大きな 場所。お日さまと 同じで、1つしか ないね！", x: 38, y: 24, w: 32, tail: "b", anchor: "b", tx: 32, voice: n },
        { who: "tsunagi", en: "So we say, \"the sea\"!", ja: "だから the を つけるんだ！", x: 71, y: 36, w: 27, tail: "b", anchor: "b", tx: 26, voice: n },
      ],
    },
    {
      id: "p6",
      title: "The sky and the ground",
      alt: "Professor Hoot in the middle stands on a rock, one wing pointing up at clay seagulls in the sky and the other pointing down at a small green sprout in the ground. Shiba on the left digs a hole in the sand. Kitsune on the right writes in her sketchbook.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! The sky and the ground are big places too. Birds fly in the sky. Plants grow in the ground.", ja: "ホッホー！ 空と 地面も 大きな 場所。鳥は 空を とび、植物は 地面で 育つ。どちらも the を つけよう。", x: 25, y: 27, w: 44, tail: "b", anchor: "b", tx: 76, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 9, y: 48, w: 14, tail: "b", anchor: "b", tx: 80, voice: n },
        { who: "kitsune", en: "Got it! Sea turtles live in the sea!", ja: "わかった！ ウミガメは 海に すむ。the を つけて 書きなおし！", x: 71, y: 26, w: 27, tail: "b", anchor: "b", tx: 34, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Your cousin?",
      alt: "On the sand, Mayor Kame, the old grey tortoise with his mayor sash, stands on the left and laughs. Behind, the sea turtle swims in the shallow water. Tsunagi on the right points from the sea turtle to Kame.",
      lines: [
        { who: "tsunagi", en: "Mayor Kame! Is that sea turtle your cousin? Do you live in the sea too?", ja: "カメ町長！ あの ウミガメは いとこ？ 町長も 海に すんでるの？", x: 56, y: 35, w: 40, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "kame", en: "Ho ho! I'm a tortoise, not a sea turtle. I live on land!", ja: "ほっほっ！ わしは リクガメ。ウミガメでは ないぞ。陸に すんでおる！", x: 4, y: 31, w: 38, tail: "b", anchor: "b", tx: 71, voice: n },
      ],
    },
    {
      id: "p8",
      title: "On land? No the?",
      alt: "Tsunagi on the left, hand on her chin, thinks hard. Gama-chan in the middle hops proudly out of a small tide pool onto the sand. Usagi on the right raises a finger, smiling.",
      lines: [
        { who: "tsunagi", en: "On land... with no the?!", ja: "陸…なのに the が ない？！", x: 3, y: 33, w: 27, tail: "t", anchor: "b", tx: 76, voice: n },
        { who: "gama", en: "I'm a toad! I was born in water, and now I live on land!", ja: "ぼくは ヒキガエル！ 水の中で 生まれて、今は 陸に すんでいる！", x: 32, y: 29, w: 34, tail: "b", anchor: "b", tx: 53, voice: n },
        { who: "usagi", en: "\"On land\" is a set phrase, like \"at school\". No the!", ja: "「陸で」は きまった 言い方。「学校で」と 同じで the なし！", x: 68, y: 26, w: 29, tail: "b", anchor: "b", tx: 32, voice: n },
      ],
    },
    {
      id: "p9",
      title: "At sea",
      alt: "Professor Hoot on the left holds up a small clay sailboat. Far out on the sea, a little clay ship sails. Kitsune on the right listens, holding her sketchbook.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Sailors on a ship are \"at sea\". We send boxes \"by sea\" or \"by land\". Set phrases, no the!", ja: "ホッホー！ 船の上の 船乗りは「海に 出ている」。荷物は「船で」か「陸路で」送る。きまった 言い方は the なし！", x: 2, y: 30, w: 50, tail: "b", anchor: "b", tx: 46, voice: n },
        { who: "kitsune", en: "Like \"by bus\" and \"at home\"!", ja: "「バスで」や「家で」と 同じだね！", x: 64, y: 24, w: 32, tail: "b", anchor: "b", tx: 44, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Home to the sea",
      alt: "Sunset on the clay beach, golden light. Tiny baby sea turtles crawl across the sand toward the waves. Kitsune in the middle reads her sketchbook; Tsunagi on the right waves goodbye. Around them: Professor Hoot, Gama-chan, Usagi, Mayor Kame and Shiba watch.",
      lines: [
        { who: "kitsune", en: "My new report: \"Sea turtles lay their eggs on land. Then the babies go to the sea!\"", ja: "新しい レポート：「ウミガメは 陸で たまごを うむ。そして 赤ちゃんは 海へ 行く！」", x: 22, y: 33, w: 41, tail: "b", anchor: "b", tx: 71, voice: n },
        { who: "tsunagi", en: "Bye-bye, little turtles! Go home to the sea!", ja: "バイバイ、小さな ウミガメたち！ 海の おうちへ 帰ってね！", x: 66, y: 38, w: 31, tail: "b", anchor: "b", tx: 56, voice: n },
        { who: "caption", en: "Tip: stuff (water, rice, beef) = no the / one big place (the sea, the sky, the ground) = the / set phrases (at sea, by sea, on land) = no the", ja: "「もの」（水・お米・牛肉）は the なし／1つしかない 大きな 場所（海・空・地面）は the／きまった 言い方（at sea・by sea・on land）は the なし", x: 2, y: 97, w: 48, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/* 📖 Clay comic 5 (Dec 13 2026): "One Plastic?" (Grade 6 · Unit 6 "Save the animals.", the textbook's own sentence
   "Plastic is a big problem."). From Renjith's Drive article "Plastic Is A Big Problem" (mass noun, zero article,
   kind-level vs token-level reference). The same clay beach as "A Cup of the Sea?": a beach clean-up. Kitsune's
   poster "A plastic is a big problem!" (p2) is wrong on purpose (mute: shown, never read aloud). Hoot's made-of test
   (a bottle, a bag, a straw... all made of plastic), Gama-chan: a bottle is one thing, plastic is the stuff. Extra
   angles: glass / a glass (Japanese ガラス and グラス are both from "glass"), chicken / a chicken at lunch, and Mayor
   Kame: "a big problem" HAS a, because we can count problems. Sea turtles eat jellyfish, and a floating plastic bag
   looks like one (a true fact). Panels made in Google Flow (docs/prompts/ONE-PLASTIC-FLOW.md). */
export const ONE_PLASTIC: ClayComic = {
  id: "one-plastic",
  title: "One Plastic?",
  titleJa: "プラスチック 1こ？",
  grammar: "plastic / a plastic bottle (G6 · Save the animals)",
  grade: "g6",
  keywords:
    "save the animals unit 6 動物を守ろう plastic is a big problem a an no article mass noun uncountable stuff material made of glass a glass chicken a chicken paper hair trash global warming beach clean-up eco-friendly bag sea turtle jellyfish 冠詞 a プラスチック ガラス グラス チキン ニワトリ 数えられない名詞 ペットボトル",
  intro: {
    point: "plastic / a plastic bottle",
    en: [
      "\"Plastic is a big problem.\" Here plastic means the stuff, all the plastic in the world. Stuff words need no a: \"Water is important.\" \"Plastic is useful.\"",
      "A bottle is one thing, so it needs a: \"a plastic bottle\", \"a plastic bag\". Here plastic only tells us what the bottle is made of.",
      "Made-of test: ask \"What is it made of?\" The answer is stuff: plastic, glass, paper. No a! Ask \"What is it?\" The answer is one thing: a bottle, a cup. Use a!",
    ],
    ja: [
      "「Plastic is a big problem.」（プラスチックは大きな問題です。）この plastic は「ざいりょう」、世界じゅうのプラスチックぜんぶのことです。ざいりょうのことばには a がつきません。「Water is important.」（水は大切。）「Plastic is useful.」（プラスチックは役に立つ。）",
      "ボトルは1つ、2つと数えられる「1つのもの」なので a がつきます。「a plastic bottle」（ペットボトル1本）、「a plastic bag」（ビニールぶくろ1まい）。この plastic は、ボトルが何でできているかを言っているだけです。",
      "「何でできているの？」テスト：「What is it made of?」の答えは「ざいりょう」。plastic・glass・paper で a なし！「What is it?」の答えは「1つのもの」。a bottle・a cup で a をつけよう！",
    ],
    jaSay: [
      "プラスチック イズ ア ビッグ プロブレム。プラスチックは 大きな 問題です。この プラスチック は、ざいりょう、世界じゅうの プラスチック ぜんぶの ことです。ざいりょうの ことばには、ア が つきません。ウォーター イズ インポータント。水は 大切。プラスチック イズ ユースフル。プラスチックは 役に立つ。",
      "ボトルは ひとつ、ふたつ と 数えられる、ひとつの もの なので、ア が つきます。ア プラスチック ボトル、ペットボトル いっぽん。ア プラスチック バッグ、ビニールぶくろ いちまい。この プラスチック は、ボトルが 何で できているか を 言っている だけです。",
      "何で できているの？ テスト。ワット イズ イット メイド オブ？ の 答えは、ざいりょう。プラスチック、グラス、ペーパー で、ア なし！ ワット イズ イット？ の 答えは、ひとつの もの。ア ボトル、ア カップ で、ア を つけよう！",
    ],
    /* the made-of test as a word table: the same word, as stuff (no a) and as one thing (a). Japanese often has two
       different words for the two (ガラス / グラス, とり肉 / ニワトリ). Checked by KIND in clayComics.test.ts. */
    table: {
      rowHead: true,
      head: [
        { en: "word", ja: "ことば" },
        { en: "stuff: no a", ja: "ざいりょう：a なし" },
        { en: "one thing: a", ja: "1つのもの：a" },
      ],
      rows: [
        ["plastic", "plastic (プラスチック)", "a plastic bottle (ペットボトル)"],
        ["glass", "glass (ガラス)", "a glass (グラス・コップ)"],
        ["paper", "paper (紙)", "a paper (新聞・レポート)"],
        ["chicken", "chicken (とり肉)", "a chicken (ニワトリ)"],
        ["hair", "hair (かみの毛)", "a hair (かみの毛1本)"],
        ["cake", "cake (ケーキ)", "a cake (ケーキ1台)"],
      ],
      note: {
        en: "Same word, two ideas! No a = the stuff, all of it. A = one thing you can count.",
        ja: "同じことばで、考え方は2つ！ a なし＝ざいりょう、ぜんぶ。a あり＝数えられる1つのもの。",
      },
    },
    more: [
      {
        point: "no a, but \"a big problem\"",
        en: [
          "\"Plastic is a big problem.\" has no a before plastic, but it has a before big problem. Why? We can count problems: one problem, two problems.",
          "The textbook's other big problems are stuff or ideas too, so no a: \"Trash is a big problem.\" \"Global warming is a big problem.\"",
          "Strong slogans talk about the whole world, so they use no a: \"Time is money.\" \"Peace is important.\" \"Plastic is a big problem!\"",
          "Plastic is not all bad: plastic is useful in hospitals and at home. Plastic trash in the sea is the big problem.",
          "The plastic here, in this bag, takes the: \"The plastic in this bag is from the beach.\" The = this plastic, not all plastic.",
        ],
        ja: [
          "「Plastic is a big problem.」は、plastic の前には a がないのに、big problem の前には a があります。なぜ？ 問題は「1つ、2つ」と数えられるからです。",
          "教科書の ほかの「大きな問題」も、ざいりょうや考えのことばなので a なし。「Trash is a big problem.」（ゴミは大きな問題。）「Global warming is a big problem.」（地球温暖化は大きな問題。）",
          "力強いスローガンは世界ぜんぶの話なので a なし。「Time is money.」（時は金なり。）「Peace is important.」（平和は大切。）「Plastic is a big problem!」",
          "プラスチックは悪いものだけではありません。病院でも家でも役に立ちます。大きな問題なのは、海のプラスチックゴミです。",
          "ここにある、このふくろのプラスチックなら the。「The plastic in this bag is from the beach.」（このふくろのプラスチックはビーチのもの。）the ＝ この プラスチック。ぜんぶではありません。",
        ],
        jaSay: [
          "プラスチック イズ ア ビッグ プロブレム は、プラスチック の 前には ア が ないのに、ビッグ プロブレム の 前には ア が あります。なぜ？ 問題は、ひとつ、ふたつ と 数えられる から です。",
          "教科書の ほかの、大きな 問題 も、ざいりょうや 考えの ことば なので、ア なし。トラッシュ イズ ア ビッグ プロブレム。ゴミは 大きな 問題。グローバル ウォーミング イズ ア ビッグ プロブレム。地球温暖化は 大きな 問題。",
          "力強い スローガンは、世界 ぜんぶの 話 なので、ア なし。タイム イズ マネー。時は 金なり。ピース イズ インポータント。平和は 大切。プラスチック イズ ア ビッグ プロブレム！",
          "プラスチックは 悪い もの だけ では ありません。病院でも 家でも 役に立ちます。大きな 問題 なのは、海の プラスチックゴミ です。",
          "ここに ある、この ふくろの プラスチック なら、ザ。ザ プラスチック イン ディス バッグ イズ フロム ザ ビーチ。この ふくろの プラスチックは ビーチの もの。ザ は、この プラスチック。ぜんぶ では ありません。",
        ],
      },
      {
        point: "why English has two ideas",
        en: [
          "We see the world in two ways: one thing with a shape (a bottle, a chicken), or stuff with no shape (plastic, chicken meat).",
          "Cut test: cut a bottle in half. Is it still a bottle? No! Cut plastic in half. Is it still plastic? Yes! Stuff stays the same, so it has no a.",
          "Japanese counts things with counters: a hair is kami no ke ippon, a paper is shinbun ichimai. English uses a like a tiny counter.",
          "Japanese sometimes has two words. Garasu (glass) and gurasu (a glass) both come from the word glass. Niwatori is a chicken, and chikin is chicken meat.",
          "English asks every time: one thing, or all of it? Japanese doesn't ask, so this is the tricky part for us!",
        ],
        ja: [
          "わたしたちは世界を2つの見方で見ています。形のある「1つのもの」（a bottle・a chicken）と、形のない「ざいりょう」（plastic・とり肉の chicken）です。",
          "半分テスト：ボトルを半分に切ったら、まだボトル？ ちがう！ プラスチックを半分に切ったら、まだプラスチック？ そう！ ざいりょうは切っても同じなので、a がつきません。",
          "日本語は「本・まい・こ」などの数えことばで数えます。a hair は「かみの毛1本」、a paper は「新聞1まい」。英語の a は、小さな数えことばのようなものです。",
          "日本語には、ことばが2つあることも。「ガラス」と「グラス」は、どちらも glass から来たことばです（ガラスはオランダ語から、グラスは英語から）。「ニワトリ」は a chicken、「チキン」は chicken（とり肉）です。",
          "英語は毎回「1つ？ それとも、ぜんぶ？」と聞いてきます。日本語は聞かないので、わたしたちには むずかしいところです！",
        ],
        jaSay: [
          "わたしたちは 世界を、ふたつの 見方で 見ています。形の ある、ひとつの もの、ア ボトル、ア チキン と、形の ない、ざいりょう、プラスチック、とり肉の チキン です。",
          "半分テスト。ボトルを 半分に 切ったら、まだ ボトル？ ちがう！ プラスチックを 半分に 切ったら、まだ プラスチック？ そう！ ざいりょうは 切っても 同じ なので、ア が つきません。",
          "日本語は、本、まい、こ などの 数えことばで 数えます。ア ヘア は、かみの毛 いっぽん。ア ペーパー は、新聞 いちまい。英語の ア は、小さな 数えことば のような ものです。",
          "日本語には、ことばが ふたつ あることも。ガラス と グラス は、どちらも グラス から 来た ことば です。ガラスは オランダ語から、グラスは 英語から。ニワトリ は ア チキン、チキン は とり肉 です。",
          "英語は 毎回、ひとつ？ それとも、ぜんぶ？ と 聞いて きます。日本語は 聞かない ので、わたしたちには むずかしい ところです！",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Beach clean-up",
      alt: "The same sunny clay beach. A plastic bag floats in the waves next to the big green sea turtle. Kitsune on the left holds a rolled-up poster paper; Usagi in the middle holds a basket for trash; Tsunagi on the right points at the bag, worried.",
      lines: [
        { who: "tsunagi", en: "Oh no! A plastic bag in the sea!", ja: "たいへん！ 海に ビニールぶくろが！", x: 60, y: 39, w: 31, tail: "b", anchor: "b", tx: 8, voice: n },
        { who: "usagi", en: "Sea turtles eat jellyfish. A plastic bag looks like a jellyfish!", ja: "ウミガメは クラゲを 食べるの。ビニールぶくろは クラゲに そっくり！", x: 31, y: 27, w: 27, tail: "b", anchor: "b", tx: 26, voice: n },
        { who: "kitsune", en: "Let's clean the beach! I'll make a poster too!", ja: "ビーチを そうじしよう！ わたし、ポスターも 作る！", x: 3, y: 27, w: 27, tail: "b", anchor: "b", tx: 58, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Kitsune's poster",
      alt: "On the beach, Kitsune on the left proudly holds up her poster with a drawing of a sea turtle and a bottle. Usagi in the middle, hand on her cheek, looks unsure. Tsunagi on the right tilts her head.",
      lines: [
        /* wrong on purpose: shown, never read aloud (plastic, the stuff, takes no a) */
        { who: "kitsune", en: "My poster: \"A plastic is a big problem!\"", ja: "わたしの ポスター：「プラスチックは 大きな 問題！」", x: 2, y: 25, w: 31, tail: "b", anchor: "b", tx: 55, voice: n, mute: true },
        { who: "usagi", en: "Hmm... I think there's an extra word.", ja: "うーん… ことばが 1つ 多い 気がする。", x: 34, y: 25, w: 26, tail: "b", anchor: "b", tx: 16, voice: n },
        { who: "tsunagi", en: "Can I count plastic?", ja: "プラスチックって 数えられるの？", x: 61, y: 36, w: 27, tail: "t", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p3",
      title: "But it's a bottle!",
      alt: "Kitsune on the left holds up an empty plastic bottle from the beach and grins. Tsunagi on the right scratches her head. The blue sea is behind them.",
      lines: [
        { who: "kitsune", en: "But look! \"A plastic bottle\" has a! So plastic gets a, right?", ja: "でも 見て！ ペットボトルには a が つくよ！ だから プラスチックにも a でしょ？", x: 3, y: 23, w: 42, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "tsunagi", en: "Hmm... is a for the bottle, or for plastic?", ja: "ん…？ その a は ボトルの？ それとも プラスチックの？", x: 49, y: 33, w: 35, tail: "t", anchor: "b", tx: 23, voice: n },
      ],
    },
    {
      id: "p4",
      title: "What is it made of?",
      alt: "Professor Hoot on the left stands next to a little pile of beach trash: plastic bottles, a bag, straws, a cup and a toy spade. Tsunagi on the right looks at the pile and raises her hand.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! A bottle, a bag, a straw, a cup... What are they all made of?", ja: "ホッホー！ ボトル、ふくろ、ストロー、コップ… みんな 何で できて いるかな？", x: 3, y: 30, w: 46, tail: "b", anchor: "b", tx: 38, voice: n },
        { who: "tsunagi", en: "They're all made of plastic!", ja: "みんな プラスチックで できてる！", x: 52, y: 35, w: 32, tail: "b", anchor: "b", tx: 22, voice: n },
      ],
    },
    {
      id: "p5",
      title: "One thing or stuff?",
      alt: "Gama-chan on the left holds up one plastic bottle and explains, one hand raised. Usagi in the middle opens her arms wide toward the beach and the sea. Tsunagi on the right smiles.",
      lines: [
        { who: "gama", en: "A bottle is one thing. Plastic is the stuff. We can't count stuff, so no a!", ja: "ボトルは 1つの「もの」。プラスチックは「ざいりょう」。ざいりょうは 数えられないから a なし！", x: 2, y: 35, w: 34, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "usagi", en: "\"Plastic is a big problem\" means all the plastic in the world!", ja: "「プラスチックは 大きな 問題」は、世界じゅうの プラスチック ぜんぶの 話なんだね！", x: 38, y: 24, w: 32, tail: "b", anchor: "b", tx: 41, voice: n },
        { who: "tsunagi", en: "Like \"Water is important\"! No a!", ja: "「水は 大切」と 同じだ！ a なし！", x: 71, y: 36, w: 26, tail: "b", anchor: "b", tx: 16, voice: n },
      ],
    },
    {
      id: "p6",
      title: "Glass and a glass",
      alt: "Usagi on the left holds an empty glass bottle from the beach. Professor Hoot in the middle holds up a clear drinking glass of water. Kitsune on the right looks surprised.",
      lines: [
        { who: "usagi", en: "This bottle is made of glass.", ja: "この びんは ガラスで できてるよ。", x: 2, y: 26, w: 28, tail: "b", anchor: "b", tx: 57, voice: n },
        { who: "hoot", en: "Hoo-hoo! And this is a glass. Glass is the stuff. A glass is a cup!", ja: "ホッホー！ そして これは グラス。ガラスは ざいりょう、グラスは 1つの コップ！ 英語では どちらも glass だよ。", x: 32, y: 34, w: 36, tail: "b", anchor: "b", tx: 66, voice: n },
        { who: "kitsune", en: "Garasu and gurasu! The same word?!", ja: "ガラスと グラス！ 同じ ことばなの？！", x: 70, y: 27, w: 27, tail: "b", anchor: "b", tx: 24, voice: n },
      ],
    },
    {
      id: "p7",
      title: "I like chicken!",
      alt: "Lunch on a picnic mat on the sand. Mayor Kame, the old grey tortoise with his mayor sash, on the left hands out sandwiches. Kitsune in the middle happily eats a chicken sandwich. Tsunagi on the right has a little thought cloud above her with a small clay hen in it.",
      lines: [
        { who: "kame", en: "Ho ho! Lunch time! Chicken sandwiches for everyone!", ja: "ほっほっ！ お昼じゃ！ みんなに チキンサンドを どうぞ！", x: 3, y: 34, w: 34, tail: "b", anchor: "b", tx: 86, voice: n },
        { who: "kitsune", en: "Yummy! I like chicken!", ja: "おいしい！ とり肉 大好き！", x: 39, y: 33, w: 25, tail: "b", anchor: "b", tx: 56, voice: n },
        { who: "tsunagi", en: "Chicken is food. A chicken is a bird!", ja: "a なしの チキンは 食べもの。a が つくと ニワトリ！", x: 66, y: 26, w: 32, tail: "t", anchor: "b", tx: 46, voice: n },
      ],
    },
    {
      id: "p8",
      title: "A big problem",
      alt: "Usagi on the left holds up three picture cards with no writing: a pile of trash, a hot red Earth, and a plastic bottle. Mayor Kame on the right raises one finger and smiles.",
      lines: [
        { who: "usagi", en: "Trash is a big problem. Global warming is a big problem, too.", ja: "ゴミは 大きな 問題。地球温暖化も 大きな 問題。", x: 11, y: 26, w: 36, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "kame", en: "Ho ho! But \"a big problem\" has a. We can count problems: one problem, two problems!", ja: "ほっほっ！ でも「大きな 問題」には a が つく。問題は 1つ、2つと 数えられるからじゃ！", x: 50, y: 30, w: 46, tail: "b", anchor: "b", tx: 61, voice: n },
      ],
    },
    {
      id: "p9",
      title: "The new poster",
      alt: "Kitsune in the middle holds up her new poster with a drawing of a happy sea turtle. Usagi and Tsunagi raise their fists and cheer. Shiba jumps happily. Professor Hoot and Gama-chan clap.",
      lines: [
        { who: "kitsune", en: "My new poster: \"Plastic is a big problem!\"", ja: "新しい ポスター：「プラスチックは 大きな 問題！」", x: 30, y: 24, w: 36, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "usagi", en: "Let's save the sea turtles!", ja: "ウミガメを 守ろう！", x: 2, y: 29, w: 26, tail: "b", anchor: "b", tx: 44, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 78, y: 44, w: 14, tail: "b", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p10",
      title: "A clean sea",
      alt: "Sunset on the clean clay beach, golden light. The big green sea turtle swims in clear water next to a pink jellyfish. Usagi on the left holds up a cloth eco bag; Tsunagi on the right waves goodbye. Around them: Kitsune, Professor Hoot, Gama-chan, Mayor Kame and Shiba watch.",
      lines: [
        { who: "usagi", en: "We can use eco-friendly bags!", ja: "エコバッグを 使えば いいね！", x: 2, y: 28, w: 30, tail: "b", anchor: "b", tx: 44, voice: n },
        { who: "tsunagi", en: "Bye-bye, sea turtle! Eat jellyfish, not plastic!", ja: "バイバイ、ウミガメさん！ クラゲを 食べてね。プラスチックは だめ！", x: 52, y: 39, w: 34, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "caption", en: "Tip: stuff (plastic, glass, chicken) = no a / one thing (a bottle, a glass, a chicken) = a / Plastic is a big problem!", ja: "ざいりょう（プラスチック・ガラス・とり肉）は a なし／1つのもの（ボトル・グラス・ニワトリ）は a／プラスチックは 大きな 問題！", x: 2, y: 97, w: 48, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/* 📖 Clay comic 6 (Dec 13 2026): "The Kanto?" (Grade 6 · Unit 7 "My Best Memory": "My best memory is our school
   trip. We went to ___. We saw ___. It was ___."). From Renjith's article "Let's go to the Kanto Area" (proper noun vs
   proper noun + common noun, The + Name + Category like the Atlantic Ocean / the Sahara Desert, the head noun, the
   dropped category word in the Pacific / the Sahara, capital Area). Speech practice in class, with memories of the
   school trip around the Kanto area: Kitsune's speech "We went to the Kanto!" (p2) is wrong on purpose (mute: shown,
   never read aloud). For Grade 6 the head noun is "the boss word" and the rule is a last-word test: the last word is a
   name (Kanto, Mt. Tsukuba, Lake Kasumigaura) → no the; it is a boss word (area, ocean, river) → the. Extra angles:
   Mt. / Lake come first, so the last word is still the name; the hiding boss word (the Pacific, the Tone); pacific
   means peaceful (Magellan, 1520); card facts checked Dec 13 2026: Kanto = "east of the checkpoints" (関東), Tokyo +
   six prefectures, the Kanto Plain is Japan's biggest plain, the Tone River is Japan's second longest (322 km, old
   nickname Bando Taro), Lake Kasumigaura is Japan's second biggest lake, Mt. Tsukuba 877 m, "Fuji in the west,
   Tsukuba in the east". The word table on card page 1 is checked by data/clayComics.test.ts (BOSS). Panels made in
   Google Flow (docs/prompts/KANTO-AREA-FLOW.md). */
export const KANTO_AREA: ClayComic = {
  id: "kanto-area",
  title: "The Kanto?",
  titleJa: "ザ・関東？",
  grammar: "Kanto / the Kanto area, the Pacific Ocean (G6 · My Best Memory)",
  grade: "g6",
  keywords:
    "my best memory unit 7 思い出 school trip 修学旅行 we went to we saw it was the article the no article proper noun place names kanto the kanto area the kanto region the pacific ocean the tone river the sahara desert the atlantic ocean mt. tsukuba mount tsukuba lake kasumigaura ibaraki tokyo tsukuba head noun boss word 冠詞 the 地名 関東 関東地方 太平洋 利根川 筑波山 霞ケ浦 茨城",
  intro: {
    point: "Kanto / the Kanto area",
    en: [
      "Kanto is a name, like Tokyo, Ibaraki and Tsukuba. Place names need no the: \"I live in Kanto.\" \"We went to Tokyo.\"",
      "Area is not a name. It's a boss word: it tells us what kind of place it is. A boss word needs the: \"the Kanto area\", \"the Kanto region\".",
      "Last-word test: look at the last word. Is it a name? No the! (Kanto, Mt. Tsukuba) Is it a boss word like area, ocean or river? Use the! (the Kanto area, the Pacific Ocean)",
    ],
    ja: [
      "Kanto（関東）は、Tokyo（東京）・Ibaraki（茨城）・Tsukuba（つくば）と同じ「名前」です。場所の名前には the がつきません。「I live in Kanto.」（関東に住んでいます。）「We went to Tokyo.」（東京に行きました。）",
      "area（地方・地域）は名前ではありません。「どんな場所か」を言う「ボスことば」です。ボスことばには the がつきます。「the Kanto area」「the Kanto region」（関東地方）。",
      "「さいごのことば」テスト：さいごのことばを見よう。名前なら the なし！（Kanto・Mt. Tsukuba）area・ocean・river みたいなボスことばなら the！（the Kanto area・the Pacific Ocean）",
    ],
    jaSay: [
      "カントー、関東は、トーキョー、東京、イバラキ、茨城、ツクバ、つくば と 同じ、名前 です。場所の 名前には、ザ が つきません。アイ リブ イン カントー。関東に 住んでいます。ウィー ウェント トゥ トーキョー。東京に 行きました。",
      "エリア、地方 は、名前では ありません。どんな 場所か を 言う、ボスことば です。ボスことば には、ザ が つきます。ザ カントー エリア。ザ カントー リージョン。関東地方。",
      "さいごの ことば テスト。さいごの ことばを 見よう。名前なら、ザ なし！ カントー、マウント ツクバ。エリア、オーシャン、リバー みたいな ボスことば なら、ザ！ ザ カントー エリア、ザ パシフィック オーシャン。",
    ],
    /* the last-word test as a word table: the place, is its last word a boss word (area, ocean, river…)?, and how to
       say it. Checked by BOSS in clayComics.test.ts (○ ⇔ the last word is a boss word ⇔ say it = "the " + place). */
    table: {
      rowHead: true,
      head: [
        { en: "place", ja: "場所" },
        { en: "boss word at the end", ja: "さいごがボスことば？" },
        { en: "say it", ja: "言い方" },
        { en: "Japanese", ja: "日本語" },
      ],
      rows: [
        ["Kanto", NO, "Kanto", "関東"],
        ["Kanto area", YES, "the Kanto area", "関東地方"],
        ["Pacific Ocean", YES, "the Pacific Ocean", "太平洋"],
        ["Tone River", YES, "the Tone River", "利根川"],
        ["Sahara Desert", YES, "the Sahara Desert", "サハラ砂漠"],
        ["Ibaraki", NO, "Ibaraki", "茨城"],
        ["Mt. Tsukuba", NO, "Mt. Tsukuba", "筑波山"],
        ["Lake Kasumigaura", NO, "Lake Kasumigaura", "霞ケ浦"],
      ],
      note: {
        en: "Look at the last word! A name: no the. A boss word: the.",
        ja: "さいごのことばを見よう！ 名前なら the なし。ボスことばなら the。",
      },
    },
    more: [
      {
        point: "the Pacific: the hiding boss word",
        en: [
          "Famous places can hide the boss word, but the stays: the Pacific (Ocean), the Tone (River), the Sahara (Desert).",
          "Kanto never does this. Kanto is the name of an area, like a city or a prefecture, so no the: \"I live in Kanto.\"",
          "Mount and Lake come first, so the last word is the name: Mt. Fuji, Mt. Tsukuba, Lake Biwa, Lake Kasumigaura. No the!",
          "Big letter or small letter? You can write the Kanto area or the Kanto Area. With a big A, Area is part of the name, like the Pacific Ocean. You still need the!",
          "One more: \"I love Italy.\" has no the, but \"I love the Italian peninsula.\" has the. Peninsula is the boss word!",
        ],
        ja: [
          "有名な場所は、ボスことばがかくれることがあります。でも the はのこります。the Pacific（Ocean がかくれている：太平洋）、the Tone（River：利根川）、the Sahara（Desert：サハラ砂漠）。",
          "Kanto はこうなりません。Kanto は、市や県と同じ「地方の名前」なので the なし。「I live in Kanto.」（関東に住んでいます。）",
          "Mount（山）と Lake（湖）は前に来るので、さいごのことばは名前。Mt. Fuji（富士山）・Mt. Tsukuba（筑波山）・Lake Biwa（琵琶湖）・Lake Kasumigaura（霞ケ浦）。the なし！",
          "大文字？ 小文字？ the Kanto area とも the Kanto Area とも書けます。大きな A なら、Area も名前の一部。the Pacific Ocean と同じです。どちらも the がいります！",
          "もう1つ：「I love Italy.」（イタリアが大好き。）は the なし。でも「I love the Italian peninsula.」（イタリア半島が大好き。）は the。peninsula（半島）がボスことばです！",
        ],
        jaSay: [
          "有名な 場所は、ボスことば が かくれる ことが あります。でも、ザ は のこります。ザ パシフィック、オーシャン が かくれている、太平洋。ザ トネ、リバー、利根川。ザ サハラ、デザート、サハラ砂漠。",
          "カントー は こう なりません。カントー は、市や 県と 同じ、地方の 名前 なので、ザ なし。アイ リブ イン カントー。関東に 住んでいます。",
          "マウント、山 と、レイク、湖 は、前に 来るので、さいごの ことばは 名前。マウント フジ、富士山。マウント ツクバ、筑波山。レイク ビワ、琵琶湖。レイク カスミガウラ、霞ケ浦。ザ なし！",
          "大文字？ 小文字？ ザ カントー エリア とも、大きな エー の ザ カントー エリア とも 書けます。大きな エー なら、エリア も 名前の 一部。ザ パシフィック オーシャン と 同じです。どちらも ザ が いります！",
          "もう ひとつ。アイ ラブ イタリー。イタリアが 大好き。は、ザ なし。でも、アイ ラブ ザ イタリアン ペニンシュラ。イタリア半島が 大好き。は、ザ。ペニンシュラ、半島 が ボスことば です！",
        ],
      },
      {
        point: "Kanto facts for your speech",
        en: [
          "Kanto means \"east of the checkpoints\". Long ago, there were checkpoint gates on the roads from the old capital.",
          "The Kanto area has Tokyo and six prefectures: Ibaraki, Tochigi, Gunma, Saitama, Chiba and Kanagawa.",
          "The Kanto Plain is the biggest plain in Japan. You can see it from the top of Mt. Tsukuba (877 meters).",
          "An old saying: \"Fuji in the west, Tsukuba in the east.\" From Mt. Tsukuba you can see Lake Kasumigaura, the second biggest lake in Japan.",
          "The Tone River is the second longest river in Japan. Its old nickname is Bando Taro: Bando is an old name for Kanto, and Taro is a name for a first son.",
          "Magellan named the Pacific Ocean in 1520. Pacific means peaceful, because the sea was calm that day.",
        ],
        ja: [
          "「関東」は「関所の東」という意味です。むかし、都から出る道に関所（チェックポイントの門）がありました。",
          "関東地方には、東京都と6つの県があります。茨城・栃木・群馬・埼玉・千葉・神奈川です。",
          "関東平野（the Kanto Plain）は日本でいちばん広い平野です。筑波山（877メートル）のてっぺんから見えます。",
          "むかしのことば：「西の富士、東の筑波」。筑波山からは、日本で2番目に大きい湖、霞ケ浦も見えます。",
          "利根川は日本で2番目に長い川です。むかしのニックネームは「坂東太郎」。坂東は関東のむかしの名前、太郎は長男の名前です。",
          "1520年、マゼランが太平洋に名前をつけました。Pacific は「おだやかな」という意味。その日、海がおだやかだったからです。",
        ],
        jaSay: [
          "関東 は、関所の 東 という 意味です。むかし、都から 出る 道に、関所、チェックポイントの 門 が ありました。",
          "関東地方には、東京都と むっつの 県が あります。茨城、栃木、群馬、埼玉、千葉、神奈川 です。",
          "関東平野、ザ カントー プレーン は、日本で いちばん 広い 平野です。筑波山、はっぴゃく ななじゅう なな メートル の てっぺんから 見えます。",
          "むかしの ことば。西の 富士、東の 筑波。筑波山からは、日本で にばんめに 大きい 湖、霞ケ浦 も 見えます。",
          "利根川は 日本で にばんめに 長い 川です。むかしの ニックネームは、ばんどう たろう。ばんどう は 関東の むかしの 名前、たろう は 長男の 名前 です。",
          "せん ごひゃく にじゅう ねん、マゼランが 太平洋に 名前を つけました。パシフィック は、おだやかな という 意味。その日、海が おだやか だった から です。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Speech practice",
      alt: "A cosy clay classroom with a blackboard and a big clay map of the Kanto area on the wall. Usagi on the left holds a little photo album; Tsunagi in the middle smiles; Kitsune on the right waves a speech card.",
      lines: [
        { who: "usagi", en: "What's your best memory?", ja: "いちばんの 思い出は 何？", x: 2, y: 24, w: 24, tail: "b", anchor: "b", tx: 88, voice: n },
        { who: "tsunagi", en: "My best memory is our school trip!", ja: "わたしの いちばんの 思い出は 修学旅行！", x: 48, y: 36, w: 24, tail: "b", anchor: "b", tx: 15, voice: n },
        { who: "kitsune", en: "Me too! Listen to my speech!", ja: "わたしも！ わたしの スピーチ、聞いて！", x: 74, y: 28, w: 24, tail: "b", anchor: "b", tx: 12, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Kitsune's speech",
      alt: "Kitsune on the left stands at the front of the classroom and proudly reads her speech card. Usagi in the middle, hand on her cheek, looks unsure. Tsunagi on the right tilts her head.",
      lines: [
        /* wrong on purpose: shown, never read aloud (Kanto is a name, so no the) */
        { who: "kitsune", en: "My best memory is our school trip. We went to the Kanto!", ja: "わたしの いちばんの 思い出は 修学旅行。関東に 行きました！", x: 2, y: 31, w: 33, tail: "b", anchor: "b", tx: 75, voice: n, mute: true },
        { who: "usagi", en: "Hmm... that sounds a little strange.", ja: "うーん… ちょっと へんな 気が する。", x: 37, y: 28, w: 26, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "tsunagi", en: "Do we need the before Kanto?", ja: "関東の 前に the って いるの？", x: 65, y: 36, w: 30, tail: "t", anchor: "b", tx: 22, voice: n },
      ],
    },
    {
      id: "p3",
      title: "But Kame said it!",
      alt: "Kitsune on the left points at the big clay map of the Kanto area on the wall and grins. Tsunagi on the right scratches her head.",
      lines: [
        { who: "kitsune", en: "But Mayor Kame said \"the Kanto area\" on our trip! So Kanto gets the, right?", ja: "でも 旅行で カメ町長が「the Kanto area」って 言ったよ！ だから 関東にも the でしょ？", x: 44, y: 31, w: 29, tail: "b", anchor: "b", tx: 14, voice: n },
        { who: "tsunagi", en: "Hmm... is the for Kanto, or for area?", ja: "ん…？ その the は 関東の？ それとも area の？", x: 74, y: 41, w: 24, tail: "t", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p4",
      title: "On top of Mt. Tsukuba",
      alt: "A memory of the school trip: the rocky top of Mt. Tsukuba. Far below, a wide flat green plain, a shining lake and a tiny city; small Mt. Fuji far away. Mayor Kame on the left holds a little tour flag; Professor Hoot in the middle points with one wing; Tsunagi on the right raises her hand.",
      lines: [
        { who: "kame", en: "Ho ho! Welcome to Mt. Tsukuba! Look! This is the Kanto area.", ja: "ほっほっ！ 筑波山へ ようこそ！ 見てごらん。これが 関東地方じゃ。", x: 2, y: 30, w: 30, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "hoot", en: "Hoo-hoo! Kanto is a name. What is the last word in \"the Kanto area\"?", ja: "ホッホー！ Kanto は 名前。では「the Kanto area」の さいごの ことばは 何かな？", x: 34, y: 26, w: 31, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "tsunagi", en: "Area! It's not a name!", ja: "area！ 名前じゃ ない！", x: 66, y: 39, w: 27, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p5",
      title: "The boss word",
      alt: "Still on top of Mt. Tsukuba. Gama-chan on the left raises one hand and explains. Usagi in the middle opens her arms wide toward the big view. Tsunagi on the right smiles.",
      lines: [
        { who: "gama", en: "The last word is the boss word. Area is a boss word, so we say the!", ja: "さいごの ことばが ボスことば。area は ボスことば だから the が つくんだ！", x: 2, y: 33, w: 32, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "usagi", en: "Kanto is just a name, like Tokyo or Tsukuba. No the!", ja: "関東は ただの 名前。東京や つくばと 同じ。the なし！", x: 35, y: 27, w: 29, tail: "b", anchor: "b", tx: 26, voice: n },
        { who: "tsunagi", en: "We live in Kanto. We live in the Kanto area, too!", ja: "わたしたちは 関東に 住んでる。関東地方に 住んでる、とも 言えるね！", x: 65, y: 38, w: 30, tail: "b", anchor: "b", tx: 12, voice: n },
      ],
    },
    {
      id: "p6",
      title: "The Pacific Ocean",
      alt: "A memory of the trip: the sunny clay beach with big blue waves. Usagi on the left points at the sea. Professor Hoot in the middle smiles. Kitsune on the right is soaking wet from a wave, water dripping from her tail.",
      lines: [
        { who: "usagi", en: "We saw the Pacific Ocean! Ocean is the boss word!", ja: "太平洋を 見たね！ ocean が ボスことば！", x: 8, y: 27, w: 29, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "hoot", en: "Hoo-hoo! And pacific means \"peaceful\".", ja: "ホッホー！ そして pacific は「おだやかな」と いう 意味だよ。", x: 40, y: 26, w: 30, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "kitsune", en: "Peaceful? A big wave got me!", ja: "おだやか？ 大きな 波に やられたよ！", x: 72, y: 27, w: 26, tail: "b", anchor: "b", tx: 35, voice: n },
      ],
    },
    {
      id: "p7",
      title: "The hiding boss word",
      alt: "A memory of the trip: a wide, slow clay river with green banks and a small wooden boat. Mayor Kame on the left points at the river. Gama-chan in the middle holds up one finger. Tsunagi on the right has a little thought cloud with a tiny clay ocean wave in it.",
      lines: [
        { who: "kame", en: "Ho ho! This is the Tone River. People call it \"the Tone\", too.", ja: "ほっほっ！ これが 利根川じゃ。「the Tone」とも 呼ぶんじゃよ。", x: 2, y: 30, w: 33, tail: "b", anchor: "b", tx: 72, voice: n },
        { who: "gama", en: "The boss word River is hiding, but the stays!", ja: "ボスことばの River は かくれてる。でも the は のこるんだ！", x: 37, y: 35, w: 30, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "tsunagi", en: "Like the Pacific! Ocean is hiding, too!", ja: "the Pacific と 同じだ！ ocean も かくれてる！", x: 68, y: 21, w: 30, tail: "t", anchor: "b", tx: 45, voice: n },
      ],
    },
    {
      id: "p8",
      title: "Mt. and Lake",
      alt: "Back on top of Mt. Tsukuba, looking down at the big shining lake. Kitsune on the left, puzzled, points down at the lake. Professor Hoot in the middle raises one wing. Usagi on the right smiles at the lake.",
      lines: [
        { who: "kitsune", en: "Wait! Mount and Lake are boss words too. Where is the the?", ja: "まって！ Mount（山）も Lake（湖）も ボスことば でしょ？ the は どこ？", x: 2, y: 29, w: 32, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "hoot", en: "Hoo-hoo! Look at the last word. Mt. Tsukuba ends with a name, so no the!", ja: "ホッホー！ さいごの ことばを 見てごらん。筑波山は 名前で おわる。だから the なし！", x: 36, y: 28, w: 30, tail: "b", anchor: "b", tx: 25, voice: n },
        { who: "usagi", en: "Lake Kasumigaura, too! It's the second biggest lake in Japan!", ja: "霞ケ浦も 同じ！ 日本で 2番目に 大きい 湖だよ！", x: 68, y: 36, w: 30, tail: "b", anchor: "b", tx: 20, voice: n },
      ],
    },
    {
      id: "p9",
      title: "The new speech",
      alt: "Back in the classroom. Kitsune in the middle reads her new speech card proudly. Usagi and Tsunagi clap and cheer. Shiba jumps happily. Professor Hoot and Gama-chan clap.",
      lines: [
        { who: "kitsune", en: "My best memory is our school trip. We saw the Kanto area from Mt. Tsukuba. It was fantastic!", ja: "わたしの いちばんの 思い出は 修学旅行。筑波山から 関東地方を 見ました。すばらしかった！", x: 28, y: 28, w: 42, tail: "b", anchor: "b", tx: 52, voice: n },
        { who: "usagi", en: "Great speech, Kitsune!", ja: "いい スピーチ、キツネちゃん！", x: 2, y: 30, w: 24, tail: "b", anchor: "b", tx: 65, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 72, y: 36, w: 16, tail: "b", anchor: "b", tx: 20, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Our best memory",
      alt: "Sunset in the classroom, golden light through the window. All of them hold up a big framed clay photo of the whole group on top of Mt. Tsukuba. Tsunagi on the left smiles; Mayor Kame on the right raises one finger.",
      lines: [
        { who: "tsunagi", en: "Kanto is a name. In \"the Kanto area\", area is the boss!", ja: "関東は 名前。「the Kanto area」では area が ボス！", x: 2, y: 38, w: 28, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "kame", en: "Ho ho! Fuji in the west, Tsukuba in the east!", ja: "ほっほっ！ 西の 富士、東の 筑波じゃ！", x: 70, y: 36, w: 28, tail: "b", anchor: "b", tx: 22, voice: n },
        { who: "caption", en: "Tip: a name = no the (Kanto, Tokyo, Mt. Tsukuba, Lake Kasumigaura) / name + boss word = the (the Kanto area, the Pacific Ocean, the Tone River)", ja: "名前だけなら the なし（関東・東京・筑波山・霞ケ浦）／名前＋ボスことばなら the（関東地方・太平洋・利根川）", x: 31, y: 35, w: 38, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/* 📖 Clay comic 7 (Dec 13 2026): "Which Left?" (どっちの 左？), Grade 5 Unit 5 "Let's go to the zoo." From Renjith's
   article "To Your Left, On the Left: Two Ways of Pointing" (with his Section 2.3 "On your left"). The friends visit the
   zoo. Kitsune's directions "You can see it in your left!" (mute: shown, never read aloud) make Usagi hold up the carrot
   in her left hand; Hoot: in is for inside. Gama-chan: "Look to your left!" (where to look) and Tsunagi: "The panda is
   on my left!" (where it is). The turn-around test (Kitsune turns, her left turns with her), the photo that keeps its
   own left, Kitsune's new directions (the textbook route), Shiba on the left of the stage, and the bus that drives on
   the left. The first comic with moving panels: each panel has a short muted loop made in Google Flow (motion: true,
   public/tsunagi/days/which-left/pN.mp4), with the still as its poster and fallback (docs/prompts/WHICH-LEFT-FLOW.md). */
export const WHICH_LEFT: ClayComic = {
  id: "which-left",
  title: "Which Left?",
  titleJa: "どっちの 左？",
  grammar: "to your left / on your left / on the left (G5 · Let's go to the zoo.)",
  grade: "g5",
  keywords:
    "let's go to the zoo unit 5 道案内 directions where is go straight turn left turn right you can see it on your left on your right to your left on the left left side right side in on to prepositions turn around stage left photo map drive on the left 左 右 左に 右に 左がわ 前置詞 どうぶつえん パンダ コアラ",
  intro: {
    point: "to your left / on your left",
    en: [
      "Your left turns with you. It's on the same side as your left hand.",
      "To your left tells you where to look. \"Look to your left!\" To is like an arrow from your body.",
      "On your left tells you where something is. \"You can see it on your left.\" On is for a place.",
      "In is for inside: in your left hand, in my photo. For directions, use on: \"It's on your left.\"",
    ],
    ja: [
      "your left（あなたの左）は、あなたといっしょにまわります。あなたの左手と同じがわです。",
      "to your left は「どこを見るか」を言います。「Look to your left!」（左を見て！）to は、あなたの体から出る矢印のようなものです。",
      "on your left は「どこにあるか」を言います。「You can see it on your left.」（左に見えます。）on は場所を言います。",
      "in は「中」です。in your left hand（左手の中）、in my photo（わたしの写真の中）。道案内では on を使います。「It's on your left.」（左にあります。）",
    ],
    jaSay: [
      "ユア レフト、あなたの 左 は、あなたと いっしょに まわります。あなたの 左手と 同じ がわ です。",
      "トゥー ユア レフト は、どこを 見るか を 言います。ルック トゥー ユア レフト。左を 見て！ トゥー は、あなたの 体から 出る、矢印の ような もの です。",
      "オン ユア レフト は、どこに あるか を 言います。ユー キャン シー イット オン ユア レフト。左に 見えます。オン は、場所を 言います。",
      "イン は、中 です。イン ユア レフト ハンド、左手の 中。イン マイ フォト、わたしの 写真の 中。道案内 では、オン を 使います。イッツ オン ユア レフト。左に あります。",
    ],
    /* where to look (to: a direction, an arrow from your body) or where it is (on: a place). Checked by POINT in
       clayComics.test.ts: ○ under "where to look" ⇔ to … left / turn left; ○ under "where it is" ⇔ on … left. */
    table: {
      rowHead: true,
      head: [
        { en: "sentence", ja: "文" },
        { en: "where to look", ja: "どこを見る？" },
        { en: "where it is", ja: "どこにある？" },
        { en: "Japanese", ja: "日本語" },
      ],
      rows: [
        ["Look to your left.", YES, NO, "左を見て。"],
        ["Turn left.", YES, NO, "左に曲がって。"],
        ["It's on your left.", NO, YES, "あなたの左にあるよ。"],
        ["The panda is on my left.", NO, YES, "パンダはわたしの左にいる。"],
        ["It's on the left of the photo.", NO, YES, "写真の左にあるよ。"],
        ["Cars drive on the left.", NO, YES, "車は左を走る。"],
      ],
      note: {
        en: "To: where to look (an arrow). On: where it is (a place).",
        ja: "to は「どこを見るか」（矢印）。on は「どこにあるか」（場所）。",
      },
    },
    more: [
      {
        point: "on the left: a photo has its own left",
        en: [
          "A photo, a map, a stage and a road have their own left side. \"The panda is on the left of the photo.\"",
          "Turn-around test: turn around! Your left changes, so to your left and on your left change. On the left of a photo does not change.",
          "Look at panel 4: the panda is on the right of the picture, but it's on Tsunagi's left. She is looking at you!",
          "Ask: whose left? On the left needs a frame, too: a photo, a room, a road, or the way you are looking.",
          "Try towards, or in the left part. \"Look towards your left\" works, so it's a to sentence. \"In the left part of the photo\" works, so it's an on sentence.",
        ],
        ja: [
          "写真・地図・ステージ・道には、それぞれ自分の「左がわ」があります。「The panda is on the left of the photo.」（パンダは写真の左にいます。）",
          "うしろ向きテスト：うしろを向いてみよう！ あなたの左は変わるので、to your left も on your left も変わります。でも、写真の on the left は変わりません。",
          "パネル4を見よう：パンダは絵の右にいるけれど、ツナギの左にいます。ツナギはあなたのほうを向いているからです！",
          "「だれの左？」と考えよう。on the left にも、もとになるものがいります。写真、部屋、道、または今見ている向きです。",
          "towards（〜のほうへ）か in the left part（左の部分に）を入れてみよう。「Look towards your left」と言えるなら to の文。「in the left part of the photo」と言えるなら on の文です。",
        ],
        jaSay: [
          "写真、地図、ステージ、道には、それぞれ 自分の 左がわ が あります。ザ パンダ イズ オン ザ レフト オブ ザ フォト。パンダは 写真の 左に います。",
          "うしろむき テスト。うしろを 向いて みよう！ あなたの 左は 変わるので、トゥー ユア レフト も、オン ユア レフト も 変わります。でも、写真の オン ザ レフト は 変わりません。",
          "パネル よん を 見よう。パンダは 絵の 右に いる けれど、ツナギの 左に います。ツナギは あなたの ほうを 向いている から です！",
          "だれの 左？ と 考えよう。オン ザ レフト にも、もとに なる ものが いります。写真、部屋、道、または 今 見ている 向き です。",
          "トゥワーズ、のほうへ、か、イン ザ レフト パート、左の 部分に、を 入れて みよう。ルック トゥワーズ ユア レフト と 言えるなら、トゥー の 文。イン ザ レフト パート オブ ザ フォト と 言えるなら、オン の 文 です。",
        ],
      },
      {
        point: "Left facts",
        en: [
          "Which hand is left? Hold up both hands, palms out, thumbs out. Your left hand makes a real L!",
          "Tsunagi's nose is an L, too. L is for left!",
          "In Japan, cars drive on the left. About one in three people in the world live where cars drive on the left, like Japan, the UK, India and Australia.",
          "In America, China and Korea, cars drive on the right.",
          "Stage left is the actors' left when they look at the people watching. From your seat, stage left is on your right! In Japanese, it's kamite, and people say it's on the right.",
        ],
        ja: [
          "左手はどっち？ 両手を前に上げて、手のひらを前に向け、親指を横に出そう。ちゃんと L の形になるのが左手！",
          "ツナギの鼻も L の形。L は left（左）の L！",
          "日本では、車は道の左を走ります。世界の人のおよそ3人に1人が、日本・イギリス・インド・オーストラリアのように、車が左を走る国に住んでいます。",
          "アメリカ・中国・韓国では、車は右を走ります。",
          "英語の stage left は、客席のほうを向いた役者さんの左です。客席から見ると、右に見えます！ 日本語では「上手（かみて）」。日本では客席から見て「右」と言います。",
        ],
        jaSay: [
          "左手は どっち？ 両手を 前に 上げて、手のひらを 前に 向け、親指を 横に 出そう。ちゃんと エル の 形に なるのが 左手！",
          "ツナギの 鼻も エル の 形。エル は、レフト、左 の エル！",
          "日本では、車は 道の 左を 走ります。世界の 人の およそ さんにんに ひとりが、日本、イギリス、インド、オーストラリア の ように、車が 左を 走る 国に 住んでいます。",
          "アメリカ、中国、韓国 では、車は 右を 走ります。",
          "英語の ステージ レフト は、客席の ほうを 向いた 役者さんの 左 です。客席から 見ると、右に 見えます！ 日本語では、かみて。日本では 客席から 見て、右 と 言います。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Let's go to the zoo!",
      alt: "The gate of a little clay zoo with a wooden arch and green bushes. Mayor Kame on the left holds a small zoo map; Tsunagi in the middle smiles; Kitsune on the right points ahead.",
      motion: true,
      lines: [
        { who: "kame", en: "Ho ho! Welcome to the zoo!", ja: "ほっほっ！ どうぶつえんへ ようこそ！", x: 2, y: 32, w: 24, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "tsunagi", en: "Where is the panda?", ja: "パンダは どこ？", x: 27, y: 38, w: 20, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "kitsune", en: "I know! Follow me!", ja: "知ってる！ ついてきて！", x: 48, y: 29, w: 22, tail: "b", anchor: "b", tx: 25, voice: n },
      ],
    },
    {
      id: "p2",
      title: "In your left?",
      alt: "A clay zoo path with trees. Kitsune on the left points ahead and gives directions. Usagi in the middle holds up a carrot in her left hand. Tsunagi on the right tilts her head.",
      motion: true,
      lines: [
        /* wrong on purpose: shown, never read aloud (a place is on your left, not in it) */
        { who: "kitsune", en: "Go straight. You can see it in your left!", ja: "まっすぐ 行って。左に 見えるよ！", x: 10, y: 31, w: 30, tail: "b", anchor: "b", tx: 88, voice: n, mute: true },
        { who: "usagi", en: "In my left hand? I have a carrot!", ja: "わたしの 左手の 中？ ニンジンが あるよ！", x: 42, y: 28, w: 26, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "tsunagi", en: "Hmm... in? Is that OK?", ja: "うーん… in で いいの？", x: 70, y: 34, w: 28, tail: "t", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p3",
      title: "In or on?",
      alt: "Still on the zoo path. Professor Hoot on the left sits on a low wooden fence and raises one wing. Usagi in the middle looks at the carrot in her hand. Kitsune on the right covers her mouth, embarrassed.",
      motion: true,
      lines: [
        { who: "hoot", en: "Hoo-hoo! In is inside. The carrot is in your left hand. For places, we say on your left.", ja: "ホッホー！ in は「中」。ニンジンは 左手の 中。場所なら「on your left」と 言うよ。", x: 2, y: 26, w: 36, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "usagi", en: "The panda is not in my hand!", ja: "パンダは 手の 中に いないね！", x: 40, y: 28, w: 25, tail: "b", anchor: "b", tx: 65, voice: n },
        { who: "kitsune", en: "Oops! You can see it on your left!", ja: "しまった！ 左に 見えるよ！", x: 68, y: 30, w: 28, tail: "b", anchor: "b", tx: 28, voice: n },
      ],
    },
    {
      id: "p4",
      title: "To your left, on your left",
      alt: "The panda house. The friends face us, so their left is the picture's right: a clay panda eats bamboo on the right. Mayor Kame on the left raises one finger. Gama-chan in the middle points to his left, at the panda. Tsunagi turns her head to her left and smiles at the panda.",
      motion: true,
      lines: [
        { who: "gama", en: "Look to your left!", ja: "左を 見て！", x: 31, y: 38, w: 17, tail: "b", anchor: "b", tx: 12, voice: n },
        { who: "tsunagi", en: "Wow! The panda is on my left!", ja: "わあ！ パンダが わたしの 左に いる！", x: 49, y: 30, w: 23, tail: "b", anchor: "b", tx: 10, voice: n },
        { who: "kame", en: "Ho ho! To your left tells you where to look. On your left tells you where it is!", ja: "ほっほっ！「to your left」は どこを 見るか。「on your left」は どこに あるか じゃ！", x: 2, y: 34, w: 28, tail: "b", anchor: "b", tx: 42, voice: n },
      ],
    },
    {
      id: "p5",
      title: "The turn-around test",
      alt: "Still at the panda house, the panda on the right. Kitsune in the middle has turned around, her back to us, and looks back over her shoulder: now the panda is on her right. Usagi and Gama-chan on the left watch her.",
      motion: true,
      lines: [
        { who: "kitsune", en: "Look! I turned around.", ja: "見て！ うしろを 向いたよ。", x: 49, y: 33, w: 23, tail: "b", anchor: "b", tx: 52, voice: n },
        { who: "usagi", en: "Now the panda is on your right!", ja: "今、パンダは あなたの 右に いるよ！", x: 2, y: 31, w: 21, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "gama", en: "Your left turns with you!", ja: "「あなたの 左」は、あなたと いっしょに まわるんだ！", x: 24, y: 36, w: 23, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p6",
      title: "The photo's left",
      alt: "Usagi on the left holds up a big framed clay photo: a panda on the left of the photo and Usagi on the right. Kitsune in the middle looks toward the photo. Professor Hoot on the right raises one wing.",
      motion: true,
      lines: [
        { who: "usagi", en: "In my photo, the panda is on the left.", ja: "わたしの 写真では、パンダは 左に いるよ。", x: 2, y: 29, w: 28, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "kitsune", en: "I turned around. It's still on the left!", ja: "うしろを 向いたよ。まだ 左に いる！", x: 46, y: 28, w: 26, tail: "b", anchor: "b", tx: 88, voice: n },
        { who: "hoot", en: "Hoo-hoo! A photo has its own left. It doesn't turn with you.", ja: "ホッホー！ 写真には 写真の 左が ある。あなたと いっしょに まわらないよ。", x: 73, y: 35, w: 25, tail: "b", anchor: "b", tx: 60, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Kitsune's new directions",
      alt: "A crossroads in the zoo with a koala in a tree. Professor Hoot on the left asks the way. Kitsune in the middle points straight ahead, then to the left. Usagi on the right claps.",
      motion: true,
      lines: [
        { who: "hoot", en: "Hoo-hoo! Where is the koala?", ja: "ホッホー！ コアラは どこ？", x: 15, y: 39, w: 25, tail: "b", anchor: "b", tx: 88, voice: n },
        { who: "kitsune", en: "Go straight. Turn left. You can see it on your left!", ja: "まっすぐ 行って。左に 曲がって。左に 見えるよ！", x: 41, y: 30, w: 29, tail: "b", anchor: "b", tx: 38, voice: n },
        { who: "usagi", en: "Great directions, Kitsune!", ja: "いい 道案内だね、キツネちゃん！", x: 71, y: 34, w: 26, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p8",
      title: "The little stage",
      alt: "The zoo's little wooden show stage, seen from the seats. Shiba dances on the left half of the stage. Gama-chan and Tsunagi sit in the front row, seen from behind, and clap.",
      motion: true,
      lines: [
        { who: "gama", en: "It's Shiba's show! Where is Shiba?", ja: "シバの ショーだ！ シバは どこ？", x: 48, y: 40, w: 24, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "tsunagi", en: "Shiba is on the left of the stage!", ja: "シバは ステージの 左に いるよ！", x: 74, y: 38, w: 24, tail: "b", anchor: "b", tx: 40, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 16, y: 17, w: 15, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p9",
      title: "On the left of the road",
      alt: "Seen from behind, a small round clay bus drives away along the left side of a country road with trees. Mayor Kame drives. Tsunagi and Usagi lean out of the side windows and smile back at us.",
      motion: true,
      lines: [
        { who: "tsunagi", en: "Our bus is on the left side of the road.", ja: "わたしたちの バスは 道の 左がわを 走ってる。", x: 2, y: 29, w: 29, tail: "b", anchor: "b", tx: 80, voice: n },
        { who: "kame", en: "Ho ho! In Japan, cars drive on the left.", ja: "ほっほっ！ 日本では、車は 左を 走るんじゃ。", x: 32, y: 29, w: 24, tail: "b", anchor: "b", tx: 42, voice: n },
        { who: "usagi", en: "In America, cars drive on the right!", ja: "アメリカでは、車は 右を 走るよ！", x: 57, y: 29, w: 30, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Which left?",
      alt: "Sunset at the zoo gate, golden light. All seven friends stand together and wave. Tsunagi on the left smiles; Mayor Kame on the right raises one finger.",
      motion: true,
      lines: [
        { who: "tsunagi", en: "To your left: where to look. On your left: where it is!", ja: "to your left は どこを 見るか。on your left は どこに あるか！", x: 2, y: 35, w: 27, tail: "b", anchor: "b", tx: 38, voice: n },
        { who: "kame", en: "Ho ho! And look at your left hand. It makes an L!", ja: "ほっほっ！ 左手を 見てごらん。L の 形じゃ！", x: 71, y: 34, w: 27, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "caption", en: "Tip: to your left = where to look (an arrow) / on your left = where it is (a place) / on the left of a photo = the photo's own left", ja: "to your left＝どこを見るか（矢印）／on your left＝どこにあるか（場所）／写真の on the left＝写真の左", x: 31, y: 34, w: 38, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

export const BRING_TAKE: ClayComic = {
  id: "bring-take",
  title: "Bring or Take?",
  titleJa: "持ってくる？ 持っていく？",
  grammar: "bring / take: toward me or you, or away (G8 · What is important in a homestay?)",
  grade: "g8",
  keywords:
    "bring take brought took bring back take home fetch come go come or go test homestay unit 4 what is important in a homestay party gift present speaker listener here there deixis motion verbs Malayalam Kerala kondu varuka kondu pokuka 持ってくる 持っていく 持って帰る 来る 行く 今行きます ホームステイ パーティー 手紙",
  intro: {
    point: "bring / take",
    en: [
      "Bring: the thing comes toward me or you. \"Bring your book here.\"",
      "Take: the thing goes away to another place. \"Take this letter to Mayor Kame.\"",
      "Come or go test: would you say come? Use bring. Would you say go? Use take.",
      "Bring is carry and come. Take is carry and go.",
    ],
    ja: [
      "bring：ものが「わたし」や「あなた」のほうへ来ます。「Bring your book here.」（本をここに持ってきて。）",
      "take：ものが、ほかの場所へはなれて行きます。「Take this letter to Mayor Kame.」（この手紙をカメ町長に持っていって。）",
      "come か go かテスト：come と言える？ なら bring。go と言える？ なら take。",
      "bring は「持って＋来る」。take は「持って＋行く」。",
    ],
    jaSay: [
      "ブリング。ものが、わたし や あなた の ほうへ 来ます。ブリング ユア ブック ヒア。本を ここに 持ってきて。",
      "テイク。ものが、ほかの 場所へ はなれて 行きます。テイク ディス レター トゥー メイヤー カメ。この 手紙を カメ町長に 持っていって。",
      "カム か ゴー か テスト。カム と 言える？ なら ブリング。ゴー と 言える？ なら テイク。",
      "ブリング は、持って、来る。テイク は、持って、行く。",
    ],
    /* toward me / you (bring) or away to another place (take). Checked by MOVE in clayComics.test.ts: ○ under
       "toward me / you" ⇔ the sentence has bring / brought; ○ under "away to another place" ⇔ take / took. */
    table: {
      rowHead: true,
      head: [
        { en: "sentence", ja: "文" },
        { en: "toward me / you", ja: "わたし・あなたのほうへ" },
        { en: "away to another place", ja: "ほかの場所へ" },
        { en: "Japanese", ja: "日本語" },
      ],
      rows: [
        ["Bring your book here.", YES, NO, "本をここに持ってきて。"],
        ["Can you bring me some water?", YES, NO, "水を持ってきてくれる？"],
        ["I'll bring cookies to your party.", YES, NO, "あなたのパーティーにクッキーを持っていくね。"],
        ["Take this letter to Mayor Kame.", NO, YES, "この手紙をカメ町長に持っていって。"],
        ["Take your umbrella with you.", NO, YES, "かさを持っていきなさい。"],
        ["Please take some cake home.", NO, YES, "ケーキを家に持って帰ってね。"],
      ],
      note: {
        en: "Bring: toward me or you. Take: away to another place. Look at row 3: Japanese uses iku (go), but English says bring!",
        ja: "bring は「わたし・あなたのほうへ」。take は「ほかの場所へ」。3行目を見よう：日本語は「行く」なのに、英語は bring！",
      },
    },
    more: [
      {
        point: "Who is speaking? Where are you?",
        en: [
          "Bring and take look from the place of the speaker, or of the person they are talking to.",
          "One letter, two words. Kitsune at school: \"Take this to Mayor Kame.\" Mayor Kame at home: \"You brought me a letter!\"",
          "Bring works toward the listener, too. Going to a friend's party? Say \"I'll bring cookies to your party.\"",
          "Use English come and go for the test. When your mom calls you, English says \"I'm coming!\" Japanese says ima ikimasu, with go.",
          "Bring also works for where you will be. The teacher says \"Please bring your textbook tomorrow.\" It comes to school, where the teacher will be.",
        ],
        ja: [
          "bring と take は、話す人、または話しかけている相手の「いる場所」から見ます。",
          "1つの手紙に、2つのことば。学校にいるキツネちゃん：「Take this to Mayor Kame.」 家にいるカメ町長：「You brought me a letter!」",
          "bring は「聞く人のほうへ」でも使います。友だちのパーティーに行くとき：「I'll bring cookies to your party.」（パーティーにクッキーを持っていくね。）",
          "テストには英語の come と go を使おう。お母さんに呼ばれたとき、英語は「I'm coming!」、日本語は「今行きます！」と go で言います。",
          "bring は「これから相手がいる場所」にも使います。先生の「Please bring your textbook tomorrow.」（明日、教科書を持ってきてね。）は、先生がいる学校へ来るからです。",
        ],
        jaSay: [
          "ブリング と テイク は、話す 人、または 話しかけて いる 相手の、いる 場所 から 見ます。",
          "ひとつの 手紙に、ふたつの ことば。学校に いる キツネちゃん。テイク ディス トゥー メイヤー カメ。家に いる カメ町長。ユー ブロート ミー ア レター！",
          "ブリング は、聞く 人の ほうへ でも 使います。友だちの パーティーに 行く とき。アイル ブリング クッキーズ トゥー ユア パーティー。パーティーに クッキーを 持っていくね。",
          "テストには、英語の カム と ゴー を 使おう。お母さんに 呼ばれた とき、英語は アイム カミング、日本語は 今 行きます、と ゴー で 言います。",
          "ブリング は、これから 相手が いる 場所 にも 使います。先生の プリーズ ブリング ユア テキストブック トゥモロー。明日、教科書を 持ってきてね。は、先生が いる 学校へ 来る から です。",
        ],
      },
      {
        point: "Bring and take in other languages",
        en: [
          "Japanese: motte kuru (hold and come) is bring. Motte iku (hold and go) is take. A lot like English!",
          "Malayalam, a language of Kerala in India: kondu varuka (take and come) is bring. Kondu pokuka (take and go) is take.",
          "In Malayalam, the carrying word is always take. So people from Kerala sometimes say take for bring. In English, say \"Bring your book here.\"",
          "Japanese has one more: motte kaeru (hold and go home). In English, that's take it home.",
          "Fetch is go, get it, and bring it back. Dogs love to play fetch, like Shiba!",
        ],
        ja: [
          "日本語：「持ってくる」（持って＋来る）が bring。「持っていく」（持って＋行く）が take。英語とよくにています！",
          "マラヤーラム語（インドのケーララ州のことば）：「コンドゥ ヴァルカ」（持って＋来る）が bring。「コンドゥ ポークカ」（持って＋行く）が take。",
          "マラヤーラム語では、「持つ」の部分はいつも take と同じことば。だからケーララの人は、bring のところで take と言うことがあります。英語では「Bring your book here.」と言おう。",
          "日本語にはもう1つあります：「持って帰る」（持って＋帰る）。英語では take it home です。",
          "fetch は「行って、取って、持ってくる」こと。犬は fetch（ボール取り）が大好き。シバもね！",
        ],
        jaSay: [
          "日本語。持ってくる、持って、来る、が ブリング。持っていく、持って、行く、が テイク。英語と よく にています！",
          "マラヤーラム語、インドの ケーララ州の ことば。コンドゥ ヴァルカ、持って、来る、が ブリング。コンドゥ ポークカ、持って、行く、が テイク。",
          "マラヤーラム語 では、持つ の 部分は いつも テイク と 同じ ことば。だから ケーララの 人は、ブリング の ところで テイク と 言う ことが あります。英語では、ブリング ユア ブック ヒア、と 言おう。",
          "日本語には もう ひとつ あります。持って帰る、持って、帰る。英語では テイク イット ホーム です。",
          "フェッチ は、行って、取って、持ってくる こと。犬は フェッチ、ボール取り が 大好き。シバも ね！",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Mayor Kame's party",
      alt: "The round front door of Mayor Kame's little clay cottage. Mayor Kame on the left stands in the open door with his giant brass key and waves. Tsunagi in the middle jumps with joy. Usagi on the right holds her paws together, happy.",
      lines: [
        { who: "kame", en: "Ho ho! Come to my house on Sunday. Please bring your favorite food!", ja: "ほっほっ！ 日曜日に わしの 家へ おいで。好きな 食べ物を 持ってきて おくれ！", x: 14, y: 30, w: 28, tail: "b", anchor: "b", tx: 64, voice: n },
        { who: "tsunagi", en: "A party! What can I bring?", ja: "パーティーだ！ 何を 持っていこうかな？", x: 44, y: 34, w: 24, tail: "b", anchor: "b", tx: 71, voice: n },
        { who: "usagi", en: "I can bring cookies!", ja: "わたし、クッキーを 持っていけるよ！", x: 70, y: 31, w: 26, tail: "b", anchor: "b", tx: 52, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Take it here?",
      alt: "A cosy clay classroom. Far back on the left, Gama-chan stands by a tall wooden shelf holding a big plain cardboard box. Tsunagi in the middle tilts her head. Kitsune on the right, near us at a table with party things, waves Gama-chan over with one paw.",
      lines: [
        /* wrong on purpose: shown, never read aloud (the box comes toward Kitsune, so it's bring) */
        { who: "kitsune", en: "Gama-chan! Take that box here, please!", ja: "ガマちゃん！ その 箱、ここに 持ってきて！", x: 64, y: 29, w: 30, tail: "b", anchor: "b", tx: 55, voice: n, mute: true },
        { who: "gama", en: "Hmm? Where do you want this box?", ja: "ん？ この 箱、どこに ほしいの？", x: 2, y: 31, w: 26, tail: "b", anchor: "b", tx: 57, voice: n },
        { who: "tsunagi", en: "Take... toward Kitsune? Hmm...", ja: "take… キツネちゃんの ほうへ？ うーん…", x: 33, y: 34, w: 28, tail: "t", anchor: "b", tx: 61, voice: n },
      ],
    },
    {
      id: "p3",
      title: "Toward you, or away?",
      alt: "Still in the classroom. Professor Hoot on the left sits on a desk with his tiny book and raises one wing. Kitsune in the middle scratches her head. Gama-chan on the right holds the big box and listens.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Is the box coming toward you, or going away from you?", ja: "ホッホー！ 箱は きみの ほうへ 来るの？ それとも きみから はなれて 行くの？", x: 2, y: 22, w: 32, tail: "b", anchor: "b", tx: 52, voice: n },
        { who: "kitsune", en: "Toward me! It's coming here.", ja: "わたしの ほうへ！ ここに 来るよ。", x: 36, y: 31, w: 24, tail: "b", anchor: "b", tx: 38, voice: n },
        { who: "gama", en: "Then it's bring. I'll bring it to you!", ja: "じゃあ bring だね。きみの ところへ 持っていくよ！", x: 66, y: 33, w: 30, tail: "b", anchor: "b", tx: 82, voice: n },
      ],
    },
    {
      id: "p4",
      title: "Come or go?",
      alt: "The classroom. Gama-chan on the left, now next to Kitsune, raises one hand and explains. Kitsune in the middle hugs the big box, happy. Tsunagi on the right has a bright idea face.",
      lines: [
        { who: "gama", en: "Bring is carry and come. Take is carry and go.", ja: "bring は「持って 来る」。take は「持って 行く」。", x: 2, y: 32, w: 30, tail: "b", anchor: "b", tx: 65, voice: n },
        { who: "kitsune", en: "Bring it here! Got it!", ja: "「ここに 持ってきて」だね！ わかった！", x: 34, y: 30, w: 24, tail: "b", anchor: "b", tx: 42, voice: n },
        { who: "tsunagi", en: "Would you say come? Then say bring!", ja: "come って 言える？ それなら bring だね！", x: 62, y: 34, w: 30, tail: "b", anchor: "b", tx: 61, voice: n },
      ],
    },
    {
      id: "p5",
      title: "Take it to Mayor Kame",
      alt: "By the classroom door. Kitsune on the left holds out a small plain envelope. Tsunagi in the middle takes it, ready to run. Usagi on the right points out of the window, far away.",
      lines: [
        { who: "kitsune", en: "Tsunagi, please take this letter to Mayor Kame.", ja: "ツナギ、この 手紙を カメ町長に 持っていって。", x: 2, y: 29, w: 30, tail: "b", anchor: "b", tx: 56, voice: n },
        { who: "tsunagi", en: "OK! I'll take it to his house.", ja: "オーケー！ 町長の 家に 持っていくね。", x: 36, y: 36, w: 25, tail: "b", anchor: "b", tx: 56, voice: n },
        { who: "usagi", en: "It goes away from here, so it's take!", ja: "ここから はなれて 行くから、take だね！", x: 66, y: 30, w: 30, tail: "b", anchor: "b", tx: 60, voice: n },
      ],
    },
    {
      id: "p6",
      title: "You brought me a letter!",
      alt: "Mayor Kame's round front door again. Tsunagi on the left, a little out of breath, holds out the envelope. Mayor Kame on the right stands in his doorway and smiles, very pleased.",
      lines: [
        { who: "tsunagi", en: "Mayor Kame! Here is a letter from Kitsune!", ja: "カメ町長！ キツネちゃんからの 手紙です！", x: 3, y: 44, w: 25, tail: "b", anchor: "b", tx: 90, voice: n },
        { who: "kame", en: "Ho ho! You brought me a letter! Thank you!", ja: "ほっほっ！ 手紙を 持ってきて くれたんじゃな！ ありがとう！", x: 58, y: 40, w: 30, tail: "b", anchor: "b", tx: 43, voice: n },
        { who: "tsunagi", en: "Wait! Kitsune said take. Mayor Kame said bring!", ja: "あれ？ キツネちゃんは take、町長は bring って 言った！", x: 30, y: 30, w: 27, tail: "t", anchor: "b", tx: 6, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Who is speaking?",
      alt: "Mayor Kame's little front garden with flowers and a low fence. Professor Hoot on the left sits on a fence post with his tiny book. Tsunagi in the middle holds up one finger, thinking hard. Mayor Kame on the right holds the opened letter and nods.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! It's one letter. Who is speaking? Where are they?", ja: "ホッホー！ 手紙は 1つだよ。話して いるのは だれ？ その人は どこに いる？", x: 2, y: 27, w: 30, tail: "b", anchor: "b", tx: 40, voice: n },
        { who: "tsunagi", en: "Kitsune is at school, so it goes away: take. Mayor Kame is here, so it comes to him: bring!", ja: "キツネちゃんは 学校。だから はなれて 行く：take。町長は ここ。だから 町長の ほうへ 来る：bring！", x: 34, y: 40, w: 32, tail: "b", anchor: "b", tx: 53, voice: n },
        { who: "kame", en: "Ho ho! Bring and take look from the speaker's place.", ja: "ほっほっ！ bring と take は、話す 人の 場所から 見るんじゃ。", x: 68, y: 38, w: 30, tail: "b", anchor: "b", tx: 20, voice: n },
      ],
    },
    {
      id: "p8",
      title: "I'll bring cookies!",
      alt: "Usagi's cosy clay kitchen with a plate of round cookies on the table. Usagi on the left talks into an old-fashioned clay telephone. Tsunagi in the middle looks surprised. Gama-chan on the right raises one finger and explains.",
      lines: [
        { who: "usagi", en: "Hello, Mayor Kame! I'll bring cookies to your party!", ja: "もしもし、カメ町長！ パーティーに クッキーを 持っていきますね！", x: 2, y: 29, w: 30, tail: "b", anchor: "b", tx: 78, voice: n },
        { who: "tsunagi", en: "Bring? But you're going to his house!", ja: "bring？ でも、町長の 家に 行くんでしょ？", x: 36, y: 41, w: 26, tail: "b", anchor: "b", tx: 62, voice: n },
        { who: "gama", en: "She's talking to him, and the cookies go toward him. So it's bring, like \"I'm coming!\"", ja: "町長と 話して いて、クッキーは 町長の ほうへ 行く。だから bring。「I'm coming!（今 行くよ！）」と 同じ だよ。", x: 64, y: 44, w: 34, tail: "b", anchor: "b", tx: 68, voice: n },
      ],
    },
    {
      id: "p9",
      title: "Everyone brought food!",
      alt: "Sunday. A warm party inside Mayor Kame's cottage: a long wooden table with clay food, onigiri, cookies and a cake. Mayor Kame on the left raises a cup, happy. Kitsune in the middle proudly holds up a plate of onigiri. Usagi on the right laughs as Shiba runs back to her with a red ball in his mouth.",
      lines: [
        { who: "kame", en: "Ho ho! Everyone brought food!", ja: "ほっほっ！ みんな 食べ物を 持ってきて くれたのう！", x: 2, y: 44, w: 26, tail: "b", anchor: "b", tx: 35, voice: n },
        { who: "kitsune", en: "I brought onigiri!", ja: "わたしは おにぎりを 持ってきたよ！", x: 40, y: 41, w: 22, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "usagi", en: "Look! Shiba brought the ball back!", ja: "見て！ シバが ボールを 持ってきたよ！", x: 70, y: 39, w: 28, tail: "b", anchor: "b", tx: 47, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Take some cake home!",
      alt: "Evening at Mayor Kame's round front door, golden light. Mayor Kame on the left holds out small plain boxes of cake. Usagi takes one with a bow. All seven friends stand together and wave goodbye; Tsunagi on the right smiles.",
      lines: [
        { who: "kame", en: "Please take some cake home to your family.", ja: "ケーキを 家族に 持って帰って おくれ。", x: 1, y: 46, w: 26, tail: "b", anchor: "b", tx: 59, voice: n },
        { who: "usagi", en: "Thank you! I'll take it home.", ja: "ありがとう！ 家に 持って帰ります。", x: 29, y: 46, w: 22, tail: "b", anchor: "b", tx: 18, voice: n },
        { who: "tsunagi", en: "Bring: toward me or you. Take: away to another place!", ja: "bring は わたしや あなたの ほうへ。take は ほかの 場所へ！", x: 70, y: 48, w: 28, tail: "b", anchor: "b", tx: 89, voice: n },
        { who: "caption", en: "Tip: bring = carry and come (toward the speaker or the listener) / take = carry and go (away to another place)", ja: "bring＝持って くる（話す人・聞く人のほうへ）／take＝持って いく（ほかの場所へ）", x: 2, y: 15, w: 96, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/** every clay grammar comic, newest last */
/* 🎂 "Five-Year-Old Shiba" (Grade 9 clay comic, Dec 13 2026). Paste this entry into src/arcade/data/clayComics.ts after
   the newest comic, and add FIVE_YEAR_OLD at the end of CLAY_COMICS. It uses the YES / NO constants and `n` that are
   already in that file. Source: Renjith's Drive doc "Adjectives", sections "Compound Modifiers vs. Adjectives",
   "Compound Modifiers And Adjectival Compounds" and "The Curious Case of “One-Bited Chicken”".
   Look: the first mixed comic. The clay cast is the same as always, but every background and object is a real
   photograph (a real park, a real bakery café, a real red bicycle). See PANEL-PROMPTS.md.
   Story: it's Shiba's fifth birthday. Kitsune writes the card and reads it out as "a five-years-old dog" (p2): wrong on
   purpose (mute: shown, never read aloud). Hoot: before a noun the words join hands with hyphens and year has no s;
   Gama-chan: after is, say it the long way (five years old). Then one-bite cookies (一口クッキー), a red bike (one word, no
   hyphen), a beautifully made cake (no hyphen after -ly), 5さいの犬 (Japanese の does the joining), and the party. */
export const FIVE_YEAR_OLD: ClayComic = {
  id: "five-year-old",
  title: "Five-Year-Old Shiba",
  titleJa: "5さいの シバ",
  grammar: "compound modifiers: a five-year-old child / the child is five years old, a red car / the car is red (G9 · Help each other in a disaster?)",
  grade: "g9",
  keywords:
    "compound modifier compound adjective adjectival compound hyphen hyphens hyphenated five-year-old five years old year old age birthday two-hour three-day one-bite bite-sized red car adjective before a noun after is attributive predicative -ly adverb beautifully made highly anticipated long-term well-known nationwide describing words 複合修飾語 複合形容詞 ハイフン 形容詞 5さい 何さい 誕生日 たんじょう日 一口 一口クッキー 名詞の前",
  intro: {
    point: "a five-year-old child / The child is five years old.",
    en: [
      "Before a noun, two or more words can work together as one describing word: a five-year-old child.",
      "We join them with hyphens, and the middle word has no s: year, not years.",
      "After is, we say it the long way: The child is five years old. No hyphens, and years has an s.",
      "One word, like red, needs no hyphen. It can go before the noun or after is: a red car, the car is red.",
    ],
    ja: [
      "名詞の前では、2つ以上のことばが いっしょに はたらいて、1つの「説明することば」になれます：a five-year-old child（5さいの子ども）。",
      "ことばを ハイフン（-）で つなぎます。そして まん中のことばに s は つきません：years ではなく year。",
      "is のあとでは、長い言い方をします：The child is five years old.（その子は5さいです。）ハイフンなし、years には s がつきます。",
      "red のような1語なら、ハイフンは いりません。名詞の前でも、is のあとでも OK：a red car、the car is red。",
    ],
    jaSay: [
      "名詞の 前では、ふたつ 以上の ことばが いっしょに はたらいて、ひとつの 説明する ことば に なれます。ア ファイブ イヤー オールド チャイルド。5さいの 子ども。",
      "ことばを ハイフンで つなぎます。そして、まん中の ことばに エス は つきません。イヤーズ では なく、イヤー。",
      "イズ の あとでは、長い 言い方を します。ザ チャイルド イズ ファイブ イヤーズ オールド。その 子は 5さい です。ハイフン なし、イヤーズ には エス が つきます。",
      "レッド の ような 1語 なら、ハイフンは いりません。名詞の 前でも、イズ の あとでも オーケー。ア レッド カー。ザ カー イズ レッド。",
    ],
    /* sentence | before the noun? | hyphens? | Japanese. Checked by COMPOUND in clayComics.test.ts: "before the noun?" is ○
       exactly when there is no is / are / was / were; "hyphens?" is ○ exactly when a word has a hyphen. A hyphen only comes
       before the noun, never after is, and no part of a hyphenated word ends in s (year, not years) or -ly. A × row before
       the noun has one describing word, or an -ly word and one more ("a beautifully made cake"). */
    table: {
      rowHead: true,
      head: [
        { en: "sentence", ja: "文" },
        { en: "before the noun?", ja: "名詞の前？" },
        { en: "hyphens?", ja: "ハイフン？" },
        { en: "Japanese", ja: "日本語" },
      ],
      rows: [
        ["a five-year-old child", YES, YES, "5さいの子ども"],
        ["The child is five years old.", NO, NO, "その子は5さいです。"],
        ["a two-hour movie", YES, YES, "2時間の映画"],
        ["The movie is two hours long.", NO, NO, "その映画は2時間です。"],
        ["a one-bite cookie", YES, YES, "一口クッキー"],
        ["a red car", YES, NO, "赤い車"],
        ["The car is red.", NO, NO, "その車は赤い。"],
        ["a beautifully made cake", YES, NO, "きれいに作られたケーキ"],
      ],
      note: {
        en: "Two or more words before a noun: join them with hyphens (year, not years). After is: no hyphens. One word, or a word with -ly: no hyphen.",
        ja: "名詞の前に2語以上：ハイフンでつなぐ（years ではなく year）。is のあと：ハイフンなし。1語、または -ly のことば：ハイフンなし。",
      },
    },
    more: [
      {
        point: "Hyphen tips",
        en: [
          "A word with -ly needs no hyphen: a beautifully made cake, a highly anticipated event.",
          "Hyphens help the reader. A small-animal doctor helps small animals. Without the hyphen, a small animal doctor could be a doctor who is small!",
          "Number words work this way, too: a two-hour movie, a three-day trip, a ten-dollar bill.",
          "Hitokuchi chikin is one-bite chicken, or bite-sized chicken. In bite-sized, the -ed goes on size, not on bite!",
          "You can't hear a hyphen. When you speak, say a five-year-old child smoothly, as one group.",
        ],
        ja: [
          "-ly のことばには ハイフンは いりません：a beautifully made cake（きれいに作られたケーキ）、a highly anticipated event（とても楽しみにされているイベント）。",
          "ハイフンは 読む人を 助けます。a small-animal doctor は「小さな動物」の お医者さん。ハイフンがないと、a small animal doctor は「小さい 動物のお医者さん」、つまり お医者さんが 小さい、とも 読めてしまいます！",
          "数のことばも 同じです：a two-hour movie（2時間の映画）、a three-day trip（3日間の旅行）、a ten-dollar bill（10ドル札）。",
          "「一口チキン」は one-bite chicken、または bite-sized chicken。bite-sized では、-ed は bite ではなく size につきます！",
          "ハイフンは 耳には 聞こえません。話すときは、a five-year-old child を ひとまとまりで なめらかに 言いましょう。",
        ],
        jaSay: [
          "エル ワイ の ことばには、ハイフンは いりません。ア ビューティフリー メイド ケーキ。きれいに 作られた ケーキ。ア ハイリー アンティシペイテッド イベント。とても 楽しみに されている イベント。",
          "ハイフンは、読む 人を 助けます。ア スモール アニマル ドクター は、小さな 動物 の お医者さん。ハイフンが ないと、小さい 動物の お医者さん、つまり、お医者さんが 小さい、とも 読めて しまいます！",
          "数の ことばも 同じ です。ア ツー アワー ムービー、2時間の 映画。ア スリー デイ トリップ、3日間の 旅行。ア テン ダラー ビル、10ドル札。",
          "一口チキン は、ワン バイト チキン、または バイト サイズド チキン。バイト サイズド では、イー ディー は バイト では なく、サイズ に つきます！",
          "ハイフンは 耳には 聞こえません。話す ときは、ア ファイブ イヤー オールド チャイルド を、ひとまとまりで なめらかに 言いましょう。",
        ],
      },
      {
        point: "What it is, what it does",
        en: [
          "An adjectival compound is what a word is: two or more words that make one adjective, like well-known or long-term.",
          "A compound modifier is what a word does: it stands before a noun and describes it.",
          "A long-term plan: long-term is both. The plan is long-term: it is an adjectival compound, but not a compound modifier.",
          "So a compound modifier always comes before its noun. An adjectival compound can also come after is.",
          "In Japanese, no does the joining: gosai no inu. In English, hyphens do it: a five-year-old dog.",
        ],
        ja: [
          "adjectival compound（複合形容詞）は、ことばが「何であるか」：well-known や long-term のように、2つ以上のことばで できた1つの形容詞です。",
          "compound modifier（複合修飾語）は、ことばが「何をするか」：名詞の前に立って、その名詞を説明します。",
          "a long-term plan（長期の計画）の long-term は、両方です。The plan is long-term. では、複合形容詞ですが、複合修飾語ではありません。",
          "だから compound modifier は いつも名詞の前。adjectival compound は is のあとにも 来られます。",
          "日本語では「の」が つなぎます：「5さいの犬」。英語では ハイフンが つなぎます：a five-year-old dog。",
        ],
        jaSay: [
          "アジェクティバル コンパウンド、複合形容詞 は、ことばが 何で あるか。ウェル ノウン や ロング ターム の ように、ふたつ 以上の ことばで できた、ひとつの 形容詞 です。",
          "コンパウンド モディファイアー、複合修飾語 は、ことばが 何を するか。名詞の 前に 立って、その 名詞を 説明します。",
          "ア ロング ターム プラン、長期の 計画 の ロング ターム は、両方 です。ザ プラン イズ ロング ターム、では、複合形容詞 ですが、複合修飾語 では ありません。",
          "だから、コンパウンド モディファイアー は、いつも 名詞の 前。アジェクティバル コンパウンド は、イズ の あとにも 来られます。",
          "日本語では、の が つなぎます。5さいの 犬。英語では、ハイフンが つなぎます。ア ファイブ イヤー オールド ドッグ。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Shiba's birthday",
      alt: "A real park in late autumn, photographed: a weathered wooden bench, yellow ginkgo trees and a gravel path. The clay friends stand on the bench. Usagi on the left smiles and points at Shiba. Tsunagi in the middle jumps with joy. Kitsune on the right holds up a pencil, proud. Shiba sits in front, wagging his tail.",
      lines: [
        { who: "usagi", en: "Today is Shiba's birthday. He is five years old!", ja: "今日は シバの たんじょう日。5さいに なったよ！", x: 2, y: 30, w: 28, tail: "b", anchor: "b", tx: 64, voice: n },
        { who: "tsunagi", en: "Five years old! Let's make him a card.", ja: "5さい！ カードを 作ろう。", x: 32, y: 28, w: 24, tail: "b", anchor: "b", tx: 46, voice: n },
        { who: "kitsune", en: "I'll write it! I'm good at writing.", ja: "わたしが 書く！ 書くのは とくい なんだ。", x: 58, y: 31, w: 28, tail: "b", anchor: "b", tx: 21, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Five-years-old?",
      alt: "A real bakery café, photographed: a wooden table by the window with real coloured pencils and a blank folded card. Kitsune on the left holds up the card and reads it out proudly. Usagi in the middle peeks at it, unsure. Tsunagi on the right tilts her head, thinking.",
      lines: [
        /* wrong on purpose: shown, never read aloud (before a noun it is five-year-old: hyphens, and year has no s) */
        { who: "kitsune", en: "Listen! Happy birthday to a five-years-old dog!", ja: "聞いて！ 5さいの 犬、おたんじょう日 おめでとう！", x: 10, y: 30, w: 30, tail: "b", anchor: "b", tx: 63, voice: n, mute: true },
        { who: "usagi", en: "Hmm... five years old, or five-year-old?", ja: "うーん… five years old？ それとも five-year-old？", x: 41, y: 34, w: 26, tail: "b", anchor: "b", tx: 42, voice: n },
        { who: "tsunagi", en: "Years or year? Which one is right?", ja: "years？ year？ どっちが 正しいの？", x: 69, y: 36, w: 28, tail: "t", anchor: "b", tx: 14, voice: n },
      ],
    },
    {
      id: "p3",
      title: "Words hold hands",
      alt: "The bakery café table. Professor Hoot on the left stands next to a real white teacup and raises one wing like a teacher. Kitsune in the middle looks at the card, surprised. Gama-chan on the right raises one finger and explains.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Before a noun, the words hold hands with hyphens: a five-year-old dog.", ja: "ホッホー！ 名詞の 前では、ことばが ハイフンで 手を つなぐ：a five-year-old dog。", x: 6, y: 38, w: 32, tail: "b", anchor: "b", tx: 69, voice: n },
        { who: "kitsune", en: "Hyphens? The little lines?", ja: "ハイフン？ あの 小さな 線？", x: 40, y: 30, w: 22, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "gama", en: "Yes. The words work as one, so year has no s.", ja: "そう。ことばが ひとつに なって はたらくから、year に s は つかないんだ。", x: 64, y: 40, w: 32, tail: "b", anchor: "b", tx: 37, voice: n },
      ],
    },
    {
      id: "p4",
      title: "After is",
      alt: "The bakery café table. Gama-chan on the left points at Shiba. Tsunagi in the middle counts on her fingers. Usagi on the right claps, happy. Shiba sits on the table next to the blank card.",
      lines: [
        { who: "gama", en: "After is, say it the long way: Shiba is five years old.", ja: "is の あとなら、長い 言い方：Shiba is five years old。", x: 2, y: 46, w: 30, tail: "b", anchor: "b", tx: 29, voice: n },
        { who: "tsunagi", en: "No hyphens, and years has an s!", ja: "ハイフンなし、years には s が つく！", x: 42, y: 36, w: 24, tail: "b", anchor: "b", tx: 63, voice: n },
        { who: "usagi", en: "Before the noun, five-year-old. After is, five years old!", ja: "名詞の 前は five-year-old。is の あとは five years old！", x: 68, y: 34, w: 30, tail: "b", anchor: "b", tx: 20, voice: n },
      ],
    },
    {
      id: "p5",
      title: "One-bite cookies",
      alt: "The real bakery counter, photographed: a tray of small round cookies and loaves of bread on the shelves behind. Mayor Kame on the left points at the tray of cookies. Kitsune in the middle holds one tiny cookie, delighted. Tsunagi on the right has a bright idea face, one finger up.",
      lines: [
        { who: "kame", en: "Ho ho! These are hitokuchi cookies. In English, they're one-bite cookies!", ja: "ほっほっ！ これは 一口クッキー。英語では one-bite cookies じゃ！", x: 6, y: 38, w: 32, tail: "b", anchor: "b", tx: 81, voice: n },
        { who: "kitsune", en: "One-bite, with no s? Just like five-year-old!", ja: "one-bite で、s なし？ five-year-old と 同じだ！", x: 40, y: 32, w: 22, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "tsunagi", en: "A two-hour party, a three-day trip... the middle word has no s!", ja: "a two-hour party、a three-day trip… まん中の ことばに s は つかない！", x: 64, y: 38, w: 33, tail: "b", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p6",
      title: "A red bike",
      alt: "A real sidewalk in front of the bakery, photographed: a real red city bicycle is parked by the shop window. Usagi on the left points at the red bicycle. Professor Hoot in the middle sits on the bicycle's basket and raises one wing. Kitsune on the right nods.",
      lines: [
        { who: "usagi", en: "Look, a red bike! The bike is red.", ja: "見て、赤い 自転車！ その 自転車は 赤いね。", x: 2, y: 46, w: 22, tail: "b", anchor: "b", tx: 82, voice: n },
        { who: "hoot", en: "Hoo-hoo! Red is one word. It goes before the noun or after is, with no hyphen.", ja: "ホッホー！ red は 1語。名詞の 前でも is の あとでも、ハイフンは いらない。", x: 25, y: 26, w: 50, tail: "b", anchor: "b", tx: 52, voice: n },
        { who: "kitsune", en: "One word, no hyphen. Two or more words before a noun, hyphens!", ja: "1語なら ハイフンなし。名詞の 前に 2語 以上なら、ハイフン！", x: 76, y: 46, w: 23, tail: "b", anchor: "b", tx: 17, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Beautifully made",
      alt: "The bakery café table. Mayor Kame in the middle proudly holds up a real round birthday cake with white cream and strawberries on a cake stand. Gama-chan on the left raises one hand and explains. Tsunagi on the right scratches her head, thinking.",
      lines: [
        { who: "gama", en: "A word with -ly already shows its job, so it needs no hyphen.", ja: "-ly の ことばは、はたらきが もう わかるから、ハイフンは いらないんだ。", x: 2, y: 44, w: 30, tail: "b", anchor: "b", tx: 77, voice: n },
        { who: "kame", en: "Ho ho! A beautifully made cake for Shiba!", ja: "ほっほっ！ シバに、きれいに 作られた ケーキじゃ！", x: 36, y: 36, w: 28, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "tsunagi", en: "Two words before cake. Do we need a hyphen?", ja: "cake の 前に 2語。ハイフンは いるの？", x: 66, y: 38, w: 30, tail: "b", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p8",
      title: "Gosai no inu",
      alt: "The real park, photographed, on the wooden bench by the ginkgo trees. Usagi on the left holds up five fingers. Gama-chan in the middle smiles and raises one finger. Tsunagi on the right looks amazed. Shiba lies on the bench, happy.",
      lines: [
        { who: "usagi", en: "In Japanese, we say gosai no inu. No joins the words!", ja: "日本語では「5さいの 犬」。「の」が ことばを つなぐね！", x: 2, y: 32, w: 30, tail: "b", anchor: "b", tx: 67, voice: n },
        { who: "gama", en: "In English, the hyphens do that job when we write.", ja: "英語では、書く ときに ハイフンが その しごとを するんだ。", x: 30, y: 42, w: 24, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "tsunagi", en: "No in Japanese, hyphens in English!", ja: "日本語は「の」、英語は ハイフン！", x: 56, y: 36, w: 28, tail: "b", anchor: "b", tx: 32, voice: n },
      ],
    },
    {
      id: "p9",
      title: "Party in the park",
      alt: "A birthday picnic in the real park, photographed: a checked picnic blanket on the grass, real balloons and the cake. Kitsune on the left gives Shiba the folded card. Shiba in the middle jumps with joy. Usagi on the right claps. The other friends sit on the blanket behind them.",
      lines: [
        { who: "kitsune", en: "Happy birthday to our five-year-old friend!", ja: "5さいの お友だち、おたんじょう日 おめでとう！", x: 2, y: 38, w: 28, tail: "b", anchor: "b", tx: 79, voice: n },
        { who: "shiba", en: "Woof!", ja: "ワン！", x: 36, y: 40, w: 14, tail: "b", anchor: "b", tx: 43, voice: n },
        { who: "usagi", en: "Shiba is five years old today!", ja: "シバは 今日で 5さい！", x: 68, y: 44, w: 30, tail: "b", anchor: "b", tx: 87, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Five-year-old Shiba",
      alt: "The real park at sunset, photographed in golden light with long soft shadows. All seven clay friends stand together on the picnic blanket. Tsunagi on the left smiles; Shiba wears a little paper party hat; Mayor Kame on the right raises one finger.",
      lines: [
        { who: "tsunagi", en: "Before the noun, the words hold hands: five-year-old. After is: five years old!", ja: "名詞の 前では、ことばが 手を つなぐ：five-year-old。is の あと：five years old！", x: 2, y: 36, w: 30, tail: "b", anchor: "b", tx: 15, voice: n },
        { who: "kame", en: "Ho ho! And one word, like red, needs no hyphen at all.", ja: "ほっほっ！ そして red の ような 1語には、ハイフンは いらんのじゃ。", x: 68, y: 36, w: 30, tail: "b", anchor: "b", tx: 77, voice: n },
        { who: "caption", en: "Tip: a five-year-old child / the child is five years old / a red car, the car is red / no hyphen after -ly: a beautifully made cake", ja: "名詞の前は five-year-old（ハイフン、year に s なし）／is のあとは five years old／1語の red はハイフンなし／-ly のあともハイフンなし", x: 33, y: 36, w: 34, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

export const TRUTH_TIME: ClayComic = {
  id: "truth-time",
  title: "Who Ate the Cake?",
  titleJa: "ケーキを 食べたのは だれ？",
  grammar: "simple past vs present perfect: I ate it yesterday / I have eaten it (now), had eaten by three; speaking time, event time and viewpoint (G9 · How do you choose your clothes?)",
  grade: "g9",
  keywords:
    "present perfect simple past past perfect tense time viewpoint reference time speech time event time Reichenbach have eaten ate had eaten yesterday now just yet already ago by three o'clock truth at a time camera cake Hanako 現在完了 過去形 過去完了 時制 視点 基準時 発話時 出来事の時 昨日 もう ちょうど まだ ケーキ",
  intro: {
    point: "I ate the cake yesterday. / I have eaten the cake.",
    en: [
      "Every sentence has a speaking time: now, when you say it.",
      "It also has an event time: when the thing happened.",
      "And it has a viewpoint: the time you stand and look from. Think of it as a camera.",
      "Simple past: the camera goes back to the event. So it goes with yesterday, ago and last week: I ate the cake yesterday.",
      "Present perfect: the camera stays now and looks back. So it goes with now, just and yet: I have eaten the cake.",
    ],
    ja: [
      "どの文にも「話す時」があります：いま、その文を言っている時です。",
      "「出来事の時」もあります：そのことが 起きた時です。",
      "そして「視点」があります：どの時に 立って 見ているか。カメラだと 思いましょう。",
      "過去形：カメラは 出来事の時まで もどります。だから yesterday、ago、last week と いっしょに使います：I ate the cake yesterday.（きのう ケーキを 食べた。）",
      "現在完了：カメラは いまに いて、ふり返ります。だから now、just、yet と いっしょに使います：I have eaten the cake.（ケーキを 食べてしまった［いま、もうない］。）",
    ],
    jaSay: [
      "どの 文にも、話す 時 が あります。いま、その 文を 言っている 時 です。",
      "出来事の 時 も あります。その ことが 起きた 時 です。",
      "そして、視点 が あります。どの 時に 立って 見ているか。カメラ だと 思いましょう。",
      "過去形。カメラは 出来事の 時まで もどります。だから、イエスタデイ、アゴー、ラスト ウィーク と いっしょに 使います。アイ エイト ザ ケーキ イエスタデイ。きのう ケーキを 食べた。",
      "現在完了。カメラは いまに いて、ふり返ります。だから、ナウ、ジャスト、イェット と いっしょに 使います。アイ ハブ イートゥン ザ ケーキ。ケーキを 食べて しまった。いま、もう ない。",
    ],
    /* sentence | camera: then | camera: now | Japanese. Checked by VIEW in clayComics.test.ts: "camera: now" is ○ exactly
       when the sentence has have / has (present perfect), "camera: then" exactly when it doesn't. A then row never has
       now / just / yet, and a now row never has yesterday / ago / last / o'clock. */
    table: {
      rowHead: true,
      head: [
        { en: "sentence", ja: "文" },
        { en: "camera: then", ja: "カメラ：あの時" },
        { en: "camera: now", ja: "カメラ：いま" },
        { en: "Japanese", ja: "日本語" },
      ],
      rows: [
        ["I ate the cake yesterday.", YES, NO, "きのう ケーキを 食べた。"],
        ["I ate the cake two hours ago.", YES, NO, "2時間前に ケーキを 食べた。"],
        ["I have eaten the cake.", NO, YES, "ケーキを 食べてしまった（いま ない）。"],
        ["I have just eaten the cake.", NO, YES, "ちょうど ケーキを 食べたところだ。"],
        ["Have you made a new one yet?", NO, YES, "もう 新しいのを 作った？"],
        ["She had eaten it by three o'clock.", YES, NO, "3時までに 食べてしまっていた。"],
      ],
      note: {
        en: "No have: the camera is back then (yesterday, ago). With have / has: the camera is now (now, just, yet). Never have eaten with yesterday.",
        ja: "have なし：カメラは あの時（yesterday、ago）。have / has あり：カメラは いま（now、just、yet）。have eaten と yesterday は いっしょに 使いません。",
      },
    },
    more: [
      {
        point: "Three times: S, E, R",
        en: [
          "In 1947, a thinker named Hans Reichenbach gave the three times letters: S for speaking time, E for event time, R for reference time. R is the viewpoint, our camera.",
          "Simple past: E and R are together, before S. I ate it yesterday: the camera is at the eating.",
          "Present perfect: E is before S, but R is with S. I have eaten it: the camera is now, and the plate is empty now.",
          "Past perfect: all three are different. E, then R, then S. She had eaten it by three o'clock: the eating, then three o'clock, then now.",
          "That is why I have eaten it yesterday sounds wrong. Have puts the camera now. Yesterday puts it back then. One camera can't be in two places!",
        ],
        ja: [
          "1947年、ハンス・ライヘンバッハという 学者が、3つの時に 文字を つけました：S は 話す時、E は 出来事の時、R は 基準時。R が 視点、つまり カメラです。",
          "過去形：E と R が いっしょで、S より前。I ate it yesterday. カメラは 食べている時に あります。",
          "現在完了：E は S より前。でも R は S と いっしょ。I have eaten it. カメラは いまに あって、いま お皿が からっぽ。",
          "過去完了：3つとも ちがう時。E、次に R、次に S。She had eaten it by three o'clock. 食べた → 3時 → いま。",
          "だから「have eaten ＋ yesterday」は へんに 聞こえます。have は カメラを いまに 置き、yesterday は あの時に 置きます。カメラは 1台。2か所には いられません！",
        ],
        jaSay: [
          "1947年、ハンス ライヘンバッハ という 学者が、3つの 時に 文字を つけました。エス は 話す 時。イー は 出来事の 時。アール は 基準時。アール が 視点、つまり カメラ です。",
          "過去形。イー と アール が いっしょで、エス より 前。アイ エイト イット イエスタデイ。カメラは 食べている 時に あります。",
          "現在完了。イー は エス より 前。でも、アール は エス と いっしょ。アイ ハブ イートゥン イット。カメラは いまに あって、いま お皿が からっぽ。",
          "過去完了。3つとも ちがう 時。イー、次に アール、次に エス。シー ハッド イートゥン イット バイ スリー オクロック。食べた、3時、いま。",
          "だから、ハブ イートゥン と イエスタデイ を いっしょに 使うと、へんに 聞こえます。ハブ は カメラを いまに 置き、イエスタデイ は あの 時に 置きます。カメラは 1台。2か所には いられません！",
        ],
      },
      {
        point: "Truth at a time",
        en: [
          "A sentence can be true at one time and false at another. Hanako is in fourth grade now. Hanako is a fourth-grade student: true now.",
          "Last year, Hanako is a third-grade student was true. So today, Hanako was a third-grade student is true.",
          "Hanako has never been in fifth grade. So Hanako was a fifth-grade student is false.",
          "Next year she will be in fifth grade. So Hanako will be a fifth-grade student is true now, too.",
          "In Japanese, ta does both jobs: kinou tabeta and mou tabeta. English uses two forms: I ate it yesterday and I have already eaten it.",
          "Might and could move the camera too, but to another world, not another time: Hanako might be a singer someday!",
        ],
        ja: [
          "文は、ある時には 正しくて、別の時には まちがい、ということが あります。花子は いま 4年生。Hanako is a fourth-grade student. は いま 正しい。",
          "去年は Hanako is a third-grade student. が 正しかった。だから 今日、Hanako was a third-grade student. は 正しい。",
          "花子は 5年生だったことが 一度もない。だから Hanako was a fifth-grade student. は まちがい。",
          "来年、花子は 5年生に なる。だから Hanako will be a fifth-grade student. も いま 正しい。",
          "日本語では「た」が 両方の 仕事を します：「きのう 食べた」と「もう 食べた」。英語は 2つの形を 使います：I ate it yesterday. と I have already eaten it.",
          "might や could も カメラを 動かします。でも 別の「時」ではなく、別の「世界」へ：Hanako might be a singer someday!（花子は いつか 歌手に なるかも！）",
        ],
        jaSay: [
          "文は、ある 時には 正しくて、別の 時には まちがい、という ことが あります。花子は いま 4年生。ハナコ イズ ア フォース グレード スチューデント は、いま 正しい。",
          "去年は、ハナコ イズ ア サード グレード スチューデント が 正しかった。だから 今日、ハナコ ワズ ア サード グレード スチューデント は 正しい。",
          "花子は 5年生 だった ことが 一度も ない。だから、ハナコ ワズ ア フィフス グレード スチューデント は まちがい。",
          "来年、花子は 5年生に なる。だから、ハナコ ウィル ビー ア フィフス グレード スチューデント も、いま 正しい。",
          "日本語では、た が 両方の 仕事を します。きのう 食べた と、もう 食べた。英語は 2つの 形を 使います。アイ エイト イット イエスタデイ と、アイ ハブ オールレディ イートゥン イット。",
          "マイト や クッド も、カメラを 動かします。でも、別の 時 ではなく、別の 世界へ。ハナコ マイト ビー ア シンガー サムデイ。花子は いつか 歌手に なるかも！",
        ],
      },
      {
        point: "Time words pick the tense",
        en: [
          "Look at the time word first. It tells you which chair to stand on.",
          "A. Finished past times go with the simple past: yesterday, last night, last week, two days ago, in 2019, when I was young. I visited Kyoto yesterday.",
          "B. Time words connected to now go with the present perfect: already, just, yet, ever, never, so far, up to now, recently, for three years, since April. I have already visited Kyoto.",
          "C. Some times can be open or closed: today, this week, this month, this year, this morning. It depends: is that time still going? I have taught three classes this week (the week is still going). I taught three classes last week (finished).",
          "This morning is the tricky one. In the afternoon, the morning is over: Kitsune ate the cake this morning. But today is not over: Kitsune has eaten two cakes today!",
          "Be careful: recently and just sometimes go with the past too (I recently moved). In American English you will also hear I just ate.",
        ],
        ja: [
          "まず 時の ことばを 見よう。どの いすに 立つかを 教えてくれます。",
          "A. 終わった 過去の 時は 過去形と：yesterday、last night、last week、two days ago、in 2019、when I was young。I visited Kyoto yesterday.（きのう 京都を 訪れた。）",
          "B. いまに つながる 時の ことばは 現在完了と：already、just、yet、ever、never、so far、up to now、recently、for three years、since April。I have already visited Kyoto.（もう 京都を 訪れたことがある。）",
          "C. 開いているか 閉じているか、どちらにも なる 時：today、this week、this month、this year、this morning。その時が まだ 続いているかで 決まります。I have taught three classes this week.（今週は まだ 続いている）／I taught three classes last week.（終わった）",
          "this morning は 要注意。午後なら 朝は もう 終わり：Kitsune ate the cake this morning. でも today は まだ 終わっていない：Kitsune has eaten two cakes today!",
          "注意：recently や just は 過去形とも 使うことが あります（I recently moved.）。アメリカ英語では I just ate. も よく 聞きます。",
        ],
        jaSay: [
          "まず、時の ことばを 見よう。どの いすに 立つかを 教えて くれます。",
          "エー。終わった 過去の 時は、過去形と。イエスタデイ、ラスト ナイト、ラスト ウィーク、トゥー デイズ アゴー、イン ニセンジュウキュウ、ホエン アイ ワズ ヤング。アイ ヴィジティッド キョウト イエスタデイ。きのう 京都を 訪れた。",
          "ビー。いまに つながる 時の ことばは、現在完了と。オールレディ、ジャスト、イェット、エバー、ネバー、ソー ファー、アップ トゥ ナウ、リーセントリー、フォー スリー イヤーズ、シンス エイプリル。アイ ハブ オールレディ ヴィジティッド キョウト。もう 京都を 訪れた ことが ある。",
          "シー。開いているか、閉じているか、どちらにも なる 時。トゥデイ、ディス ウィーク、ディス マンス、ディス イヤー、ディス モーニング。その 時が まだ 続いているかで 決まります。アイ ハブ トート スリー クラシーズ ディス ウィーク。今週は まだ 続いている。アイ トート スリー クラシーズ ラスト ウィーク。終わった。",
          "ディス モーニング は 要注意。午後なら、朝は もう 終わり。キツネ エイト ザ ケーキ ディス モーニング。でも、トゥデイ は まだ 終わって いない。キツネ ハズ イートゥン トゥー ケーキス トゥデイ！",
          "注意。リーセントリー や ジャスト は、過去形とも 使う ことが あります。アイ リーセントリー ムーブド。アメリカ英語では、アイ ジャスト エイト も よく 聞きます。",
        ],
        /* time words | group | example | Japanese. Checked by TIMEWORD in clayComics.test.ts: A rows use the simple past
           (no have / has), B rows the present perfect (have / has), and every example uses one of its row's time words. */
        table: {
          rowHead: true,
          head: [
            { en: "time words", ja: "時の ことば" },
            { en: "group", ja: "グループ" },
            { en: "example", ja: "例" },
            { en: "Japanese", ja: "日本語" },
          ],
          rows: [
            ["yesterday / last night / last week", "A · finished → past", "I visited Kyoto yesterday.", "きのう 京都を 訪れた。"],
            ["… ago / in 2019 / when I was young", "A · finished → past", "Kitsune ate the cake two hours ago.", "2時間前に ケーキを 食べた。"],
            ["already / just / yet", "B · reaches now → have + p.p.", "I have already visited Kyoto.", "もう 京都を 訪れた。"],
            ["ever / never", "B · reaches now → have + p.p.", "Have you ever eaten a leaning cake?", "かたむいた ケーキを 食べたこと ある？"],
            ["so far / up to now / recently", "B · reaches now → have + p.p.", "I have taught ten classes so far.", "これまでに 10クラス 教えた。"],
            ["for … / since …", "B · reaches now → have + p.p.", "I have lived in Tsukuba since 2019.", "2019年から つくばに 住んでいる。"],
            ["this week / today / this year", "C · still going? → it depends", "I have taught three classes this week.", "今週は 3クラス 教えた（週は まだ 続く）。"],
            ["this morning", "C · still going? → it depends", "Kitsune ate the cake this morning.", "けさ ケーキを 食べた（もう 午後）。"],
          ],
          note: {
            en: "A: the time is finished, so the camera goes back. B: the time reaches now, so the camera stays now. C: ask yourself, is that time still going?",
            ja: "A：時は 終わった → カメラは もどる。B：時が いまに 届く → カメラは いまに いる。C：その時は まだ 続いている？ と 考えよう。",
          },
        },
      },
      {
        point: "Slide along the timeline",
        en: [
          "Move the slider. Watch where the time sits, and where the camera stands.",
          "A finished time ends before NOW, so the camera goes back: simple past. A time that reaches NOW keeps the camera at NOW: present perfect.",
          "A C time that is still going crosses NOW: present perfect. If it has already closed, it is finished: simple past.",
        ],
        ja: [
          "スライダーを 動かそう。時が どこに あるか、カメラが どこに 立つかを 見よう。",
          "終わった 時は いまより前で 終わる → カメラは もどる：過去形。いまに 届く 時は カメラを いまに 置く：現在完了。",
          "まだ 続いている C の 時は いまを またぐ：現在完了。もう 閉じていたら 終わった 時：過去形。",
        ],
        jaSay: [
          "スライダーを 動かそう。時が どこに あるか、カメラが どこに 立つかを 見よう。",
          "終わった 時は、いまより 前で 終わる。カメラは もどる。過去形。いまに 届く 時は、カメラを いまに 置く。現在完了。",
          "まだ 続いている シー の 時は、いまを またぐ。現在完了。もう 閉じていたら、終わった 時。過去形。",
        ],
        /* checked in clayComics.test.ts: A ends before NOW and is simple past; B ends at NOW and is present perfect; an
           open C crosses NOW (present perfect), a closed C ends before it (simple past); each sentence uses its word */
        timeline: [
          { word: "in 2019", wordJa: "2019年に", group: "A", from: 2, to: 12, en: "I visited Kyoto in 2019.", ja: "2019年に 京都を 訪れた。", verb: "visited" },
          { word: "last week", wordJa: "先週", group: "A", from: 30, to: 42, en: "I taught three classes last week.", ja: "先週は 3クラス 教えた。", verb: "taught" },
          { word: "two days ago", wordJa: "2日前", group: "A", from: 50, to: 54, en: "Kitsune baked a cake two days ago.", ja: "キツネは 2日前に ケーキを 焼いた。", verb: "baked" },
          { word: "yesterday", wordJa: "きのう", group: "A", from: 58, to: 66, en: "Kitsune ate the cake yesterday.", ja: "キツネは きのう ケーキを 食べた。", verb: "ate" },
          { word: "by three o'clock", wordJa: "3時までに", group: "A", from: 59, to: 63, r: 66, en: "Kitsune had eaten the cake by three o'clock.", ja: "キツネは 3時までに ケーキを 食べてしまっていた（カメ町長が 来たときには）。", verb: "eaten" },
          { word: "this morning", wordJa: "けさ（いまは 午後）", group: "C", from: 71, to: 76, en: "Kitsune ate the cake this morning.", ja: "キツネは けさ ケーキを 食べた（朝は もう 終わり）。", verb: "ate" },
          { word: "ever / never", wordJa: "これまでに／一度も", group: "B", from: 0, to: 80, en: "Have you ever eaten a leaning cake?", ja: "かたむいた ケーキを 食べたこと ある？", verb: "eaten" },
          { word: "since 2019 / for seven years", wordJa: "2019年から／7年間", group: "B", from: 6, to: 80, en: "I have lived in Tsukuba since 2019.", ja: "2019年から つくばに 住んでいる。", verb: "lived" },
          { word: "already / yet", wordJa: "もう／まだ", group: "B", from: 46, to: 80, en: "Kitsune has already eaten the cake.", ja: "キツネは もう ケーキを 食べてしまった。", verb: "eaten" },
          { word: "just", wordJa: "ちょうど", group: "B", from: 75, to: 80, en: "Kitsune has just made a new cake!", ja: "キツネは ちょうど 新しい ケーキを 作った！", verb: "made" },
          { word: "today", wordJa: "今日", group: "C", from: 72, to: 92, en: "Kitsune has eaten two cakes today!", ja: "キツネは 今日 ケーキを 2つ 食べた！（今日は まだ 続く）", verb: "eaten" },
          { word: "this week", wordJa: "今週", group: "C", from: 62, to: 96, en: "I have taught three classes this week.", ja: "今週は 3クラス 教えた（週は まだ 続く）。", verb: "taught" },
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "The cake is gone",
      alt: "A cosy clay kitchen in warm lamplight. On the table, an empty white cake plate with a few crumbs. Usagi on the left points at the empty plate, shocked. Tsunagi in the middle looks at the plate with big eyes. Kitsune on the right looks away and whistles, with white cream on the tip of her nose.",
      lines: [
        { who: "usagi", en: "Mayor Kame's birthday cake! I put it here this morning.", ja: "カメ町長の たんじょう日ケーキ！ けさ ここに 置いたのに。", x: 2, y: 30, w: 30, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "tsunagi", en: "Where is it now?", ja: "いま どこに あるの？", x: 36, y: 28, w: 22, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "kitsune", en: "Um... I don't know!", ja: "えっと… 知らない！", x: 66, y: 30, w: 26, tail: "b", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Have eaten... yesterday?",
      alt: "The clay kitchen. Gama-chan on the left points at Kitsune's nose. Kitsune in the middle throws up both hands and confesses, cream still on her nose. Tsunagi on the right tilts her head, puzzled.",
      lines: [
        { who: "gama", en: "Kitsune, you have cream on your nose.", ja: "キツネ、鼻に クリームが ついてるよ。", x: 2, y: 34, w: 28, tail: "b", anchor: "b", tx: 60, voice: n },
        /* wrong on purpose: shown, never read aloud (have eaten puts the camera now; yesterday puts it back then) */
        { who: "kitsune", en: "OK, OK! I have eaten the cake yesterday!", ja: "わかった、わかった！ わたしが ケーキを 食べたの！", x: 36, y: 30, w: 28, tail: "b", anchor: "b", tx: 50, voice: n, mute: true },
        { who: "tsunagi", en: "Hmm... have eaten and yesterday together? That sounds strange.", ja: "うーん… have eaten と yesterday を いっしょに？ なんだか へん。", x: 68, y: 34, w: 30, tail: "t", anchor: "b", tx: 30, voice: n },
      ],
    },
    {
      id: "p3",
      title: "Two times",
      alt: "The clay kitchen. Professor Hoot on the left stands on the table next to a little clay wall clock with no numbers and raises one wing like a teacher. Kitsune in the middle listens, nodding. Gama-chan on the right raises one finger.",
      lines: [
        { who: "hoot", en: "Hoo-hoo! Every sentence has a speaking time. That's now, when you say it.", ja: "ホッホー！ どの文にも「話す時」が ある。いま、それを 言っている時じゃ。", x: 2, y: 36, w: 32, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "kitsune", en: "Now. Got it!", ja: "いま。わかった！", x: 46, y: 30, w: 20, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "gama", en: "And an event time. That's when you ate the cake.", ja: "それと「出来事の時」。きみが ケーキを 食べた時さ。", x: 70, y: 36, w: 28, tail: "b", anchor: "b", tx: 50, voice: n },
      ],
    },
    {
      id: "p4",
      title: "The third time",
      alt: "The clay kitchen. Professor Hoot in the middle holds up a little clay camera. Tsunagi on the left looks at the camera, curious. Usagi on the right claps her paws, excited.",
      lines: [
        { who: "hoot", en: "And a third time: your viewpoint. The time you stand and look from. Think of a camera!", ja: "そして3つめ：「視点」。どの時に 立って 見るか。カメラだと 思いなさい！", x: 32, y: 36, w: 36, tail: "b", anchor: "b", tx: 62, voice: n },
        { who: "tsunagi", en: "Where does the camera stand?", ja: "カメラは どこに 立つの？", x: 2, y: 34, w: 28, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "usagi", en: "I love cameras!", ja: "カメラ、大すき！", x: 72, y: 30, w: 24, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p5",
      title: "Camera then",
      alt: "The clay kitchen, but the picture looks like an old memory: soft and a little faded. In the middle, a happy Kitsune eats the whole cake with both hands, cream everywhere. Gama-chan on the left holds the little clay camera and films her. Tsunagi on the right watches, amazed.",
      lines: [
        { who: "gama", en: "I ate the cake yesterday. The camera goes back to the eating.", ja: "I ate the cake yesterday.（きのう 食べた。）カメラは 食べている時まで もどるんだ。", x: 2, y: 34, w: 30, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "kitsune", en: "Yum! So yesterday goes with ate!", ja: "おいしい！ だから yesterday は ate と いっしょ！", x: 36, y: 28, w: 26, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "tsunagi", en: "The camera is back then.", ja: "カメラは あの時に いるんだ。", x: 68, y: 34, w: 28, tail: "b", anchor: "b", tx: 40, voice: n },
      ],
    },
    {
      id: "p6",
      title: "Camera now",
      alt: "The clay kitchen in warm lamplight, back to normal. Professor Hoot on the left holds the little clay camera and points it at the empty cake plate. Usagi in the middle holds up the empty plate. Kitsune on the right looks guilty, cream still on her nose.",
      lines: [
        { who: "hoot", en: "I have eaten the cake. The camera stays now and looks back.", ja: "I have eaten the cake. カメラは いまに いて、ふり返るのじゃ。", x: 2, y: 34, w: 34, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "usagi", en: "And now the plate is empty!", ja: "そして いま、お皿は からっぽ！", x: 40, y: 30, w: 24, tail: "b", anchor: "b", tx: 62, voice: n },
        { who: "kitsune", en: "So have eaten goes with now and just.", ja: "だから have eaten は now や just と いっしょなんだ。", x: 68, y: 34, w: 30, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Two places at once",
      alt: "The clay kitchen. Tsunagi in the middle tries to stand with one foot on each of two chairs that are sliding apart, wobbling with her arms out, about to fall. Beside Gama-chan, a little clay TV floats in the air and keeps playing a sepia replay of Kitsune eating the cake; Gama-chan on the left points at it with a wooden pointer stick. Kitsune on the right covers her mouth, laughing.",
      /* Dec 14 2026: a 4 s loop (Flow, start = end = the still): the replay plays on the TV and Gama-chan taps it */
      motion: true,
      lines: [
        { who: "gama", en: "Look at the replay! Yesterday: I ate it.", ja: "リプレイを 見て！ yesterday：I ate it.（きのう 食べた）", x: 1, y: 44, w: 17, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "tsunagi", en: "Whoa! Have eaten keeps me now. I can't stand on both chairs!", ja: "わわっ！ have eaten は わたしを いまに 置く。両方の いすには 立てない！", x: 42, y: 30, w: 26, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "kitsune", en: "So, looking back from now: I have eaten it. The plate is empty!", ja: "いまから ふり返ると：I have eaten it.（食べてしまった）。お皿は からっぽ！", x: 70, y: 34, w: 28, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "caption", en: "Tip: yesterday, ago → I ate it. Just, already, yet → I have eaten it.", ja: "yesterday、ago → I ate it。just、already、yet → I have eaten it。", x: 1, y: 99, w: 36, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p8",
      title: "Three o'clock",
      alt: "The clay kitchen door. Mayor Kame on the left has just come in, holding his giant brass key and a small wrapped present, looking at the empty plate. Behind him, a clay wall clock with no numbers shows its hands at three. Usagi in the middle counts on her fingers. Professor Hoot on the right nods.",
      lines: [
        { who: "kame", en: "I came at three o'clock, but Kitsune had eaten the cake!", ja: "わしは 3時に 来た。でも キツネが もう ケーキを 食べてしまっていた！", x: 2, y: 34, w: 32, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "usagi", en: "Three times! The eating, then three o'clock, then now.", ja: "3つの時！ 食べた、それから 3時、それから いま。", x: 38, y: 30, w: 28, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "hoot", en: "Hoo-hoo! That's the past perfect: had eaten.", ja: "ホッホー！ それが 過去完了：had eaten じゃ。", x: 70, y: 34, w: 28, tail: "b", anchor: "b", tx: 70, voice: n },
      ],
    },
    {
      id: "p9",
      title: "A new cake",
      alt: "The clay kitchen. Kitsune in the middle proudly holds up a new homemade cake that leans to one side, with lumpy cream and one strawberry falling off. Mayor Kame on the left raises an eyebrow. Tsunagi on the right laughs.",
      lines: [
        { who: "kame", en: "Hmm. Have you made a new one yet?", ja: "ふむ。もう 新しいのを 作ったかね？", x: 2, y: 34, w: 28, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "kitsune", en: "Yes! I have just made a new one! I'm sorry, Mayor.", ja: "はい！ ちょうど 新しいのを 作ったところです！ ごめんなさい、町長。", x: 34, y: 28, w: 30, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "tsunagi", en: "It's a little... leaning.", ja: "ちょっと… かたむいてる。", x: 70, y: 34, w: 26, tail: "b", anchor: "b", tx: 40, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Happy birthday, Mayor",
      alt: "A small birthday party in the clay kitchen in warm lamplight. All seven clay friends stand around the leaning cake. Mayor Kame in the middle smiles. Tsunagi on the left raises one finger. Shiba wags his tail in front.",
      lines: [
        { who: "tsunagi", en: "Ate: the camera is back then. Have eaten: the camera is here, now.", ja: "ate：カメラは あの時。have eaten：カメラは ここ、いま。", x: 2, y: 34, w: 32, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "kame", en: "And now, let's eat this cake together!", ja: "では いま、この ケーキを みんなで 食べよう！", x: 34, y: 34, w: 26, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "caption", en: "Tip: I ate it yesterday = the camera is back then. I have eaten it = the camera is now. Never use have eaten with yesterday.", ja: "I ate it yesterday＝カメラは あの時／I have eaten it＝カメラは いま／have eaten と yesterday は いっしょに 使わない", x: 62, y: 36, w: 36, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

export const SOME_OF_THEM: ClayComic = {
  id: "some-of-them",
  title: "Some of Them",
  titleJa: "いくつか？ ぜんぶ？",
  grammar: "word ladders and what they hint: some → most → all, good → better → the best; saying some usually means 'not all' (G8 · How can we make a good presentation?)",
  grade: "g8",
  keywords:
    "some most all good better the best warm hot sometimes always like love scale ladder implicature hint promise Grice not all whole truth court judge melon pan bakery Tsukuba Center comparative superlative いくつか 全部 ほとんど ほのめかし 含意 比較級 最上級 メロンパン つくば 裁判",
  intro: {
    point: "I ate some of them. (= not all … right?)",
    en: [
      "Some words stand on a ladder: some → most → all. good → better → the best. warm → hot.",
      "A higher word makes the lower word true. If you ate all ten melon pans, you also ate some of them.",
      "But when you choose a lower word, people hear 'not the higher one'. Some sounds like 'not all'. Good sounds like 'not the best'.",
      "That is only a hint, not a promise. You can take it back: I ate some of them. In fact, I ate all of them!",
    ],
    ja: [
      "はしごに 並ぶ ことばが あります：some → most → all。good → better → the best。warm → hot。",
      "上の ことばが 正しければ、下の ことばも 正しい。メロンパンを 10個 全部 食べたなら、いくつか（some）食べたのも 本当です。",
      "でも 下の ことばを 選ぶと、聞く人は「上の ことばでは ない」と 受け取ります。some は「全部では ない」、good は「最高では ない」に 聞こえます。",
      "これは ヒント（ほのめかし）で、約束では ありません。取り消せます：I ate some of them. In fact, I ate all of them!（いくつか 食べた。実は 全部！）",
    ],
    jaSay: [
      "はしごに 並ぶ ことばが あります。サム、モースト、オール。グッド、ベター、ザ ベスト。ウォーム、ホット。",
      "上の ことばが 正しければ、下の ことばも 正しい。メロンパンを 10個 全部 食べたなら、いくつか 食べたのも 本当です。",
      "でも、下の ことばを 選ぶと、聞く人は、上の ことばでは ない、と 受け取ります。サム は、全部では ない、グッド は、最高では ない、に 聞こえます。",
      "これは ヒント、ほのめかしで、約束では ありません。取り消せます。アイ エイト サム オブ ゼム。イン ファクト、アイ エイト オール オブ ゼム。いくつか 食べた。実は 全部！",
    ],
    /* you say | stronger word | people hear | Japanese. Checked by LADDER in clayComics.test.ts: "people hear" is
       exactly "not " + the stronger word, and the example (Japanese column's English source) uses the word you say. */
    table: {
      rowHead: true,
      head: [
        { en: "you say", ja: "言う ことば" },
        { en: "a stronger word", ja: "もっと 強い ことば" },
        { en: "people hear", ja: "聞く人の 受け取り方" },
        { en: "example", ja: "例" },
      ],
      rows: [
        ["some", "all", "not all", "I ate some of the melon pans."],
        ["most", "all", "not all", "Most of the students like bread."],
        ["good", "the best", "not the best", "Your speech was good."],
        ["better", "the best", "not the best", "This melon pan is better than that one."],
        ["warm", "hot", "not hot", "The tea is warm."],
        ["sometimes", "always", "not always", "Kitsune is sometimes honest."],
        ["like", "love", "not love", "I like your melon pans."],
      ],
      note: {
        en: "The higher word makes the lower one true, so the lower one is not a lie. It only hints 'not the higher one'.",
        ja: "上の ことばが 正しければ 下も 正しいので、うそでは ない。「上では ない」と ほのめかすだけ。",
      },
    },
    more: [
      {
        point: "A hint or a promise?",
        en: [
          "Test it: try to take it back. I ate some of them. In fact, I ate all of them! That works, so not all was only a hint.",
          "Now try: I ate all of them. In fact, I ate some of them. That sounds wrong. All is a promise, so you can't take it back.",
          "In 1975 the thinker Paul Grice said that good speakers give as much information as the listener needs. So if you only say some, people think all is not true.",
          "Kitsune knew she ate all ten, and she said some. Her words were true, but she broke Grice's rule. That's the trick!",
        ],
        ja: [
          "試してみよう：取り消せるかな？ I ate some of them. In fact, I ate all of them!（いくつか 食べた。実は 全部！）OK。だから「全部では ない」は ヒントだけ。",
          "今度は：I ate all of them. In fact, I ate some of them.（全部 食べた。実は いくつか。）へんですね。all は 約束なので 取り消せません。",
          "1975年、ポール・グライスという 学者は「上手な 話し手は、聞き手が 必要なだけの 情報を 言う」と 言いました。だから some としか 言わなければ、聞き手は all では ないと 考えます。",
          "キツネは 10個 全部 食べたと 知っていて、some と 言いました。ことばは 本当。でも グライスの ルールを やぶった。それが トリック！",
        ],
        jaSay: [
          "試してみよう。取り消せるかな？ アイ エイト サム オブ ゼム。イン ファクト、アイ エイト オール オブ ゼム。いくつか 食べた。実は 全部。オーケー。だから、全部では ない、は ヒントだけ。",
          "今度は。アイ エイト オール オブ ゼム。イン ファクト、アイ エイト サム オブ ゼム。全部 食べた。実は いくつか。へんですね。オール は 約束なので、取り消せません。",
          "1975年、ポール グライス という 学者は、上手な 話し手は、聞き手が 必要な だけの 情報を 言う、と 言いました。だから、サム としか 言わなければ、聞き手は オール では ない と 考えます。",
          "キツネは 10個 全部 食べたと 知っていて、サム と 言いました。ことばは 本当。でも、グライスの ルールを やぶった。それが トリック！",
        ],
      },
      {
        point: "Ladders in real life",
        en: [
          "A shop sign says: Some items are half price. Don't expect everything to be cheap!",
          "Your friend says: The movie was good. Maybe it was not the best movie of the year.",
          "A survey says: Most students walk to school. So some students don't.",
          "And when it really is all, say all. Like Mayor Kame says: tell the whole truth!",
        ],
        ja: [
          "お店の 表示：Some items are half price.（一部の 商品が 半額。）全部が 安いとは 思わないで！",
          "友だち：The movie was good.（映画、よかった。）今年 最高の 映画では なかったのかも。",
          "アンケート：Most students walk to school.（ほとんどの 生徒が 歩いて 通学。）つまり、歩かない 生徒も いる。",
          "そして 本当に 全部なら、all と 言おう。カメ町長の ことば：すべての 真実を 話しなさい！",
        ],
        jaSay: [
          "お店の 表示。サム アイテムズ アー ハーフ プライス。一部の 商品が 半額。全部が 安いとは 思わないで！",
          "友だち。ザ ムービー ワズ グッド。映画、よかった。今年 最高の 映画では なかったのかも。",
          "アンケート。モースト スチューデンツ ウォーク トゥ スクール。ほとんどの 生徒が 歩いて 通学。つまり、歩かない 生徒も いる。",
          "そして、本当に 全部なら、オール と 言おう。カメ町長の ことば。すべての 真実を 話しなさい！",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Ten melon pans",
      alt: "A real small Tsukuba bakery in the morning: a real wooden counter with a real basket of ten fresh melon pans, real bread on shelves behind. The clay friends stand on the counter: Usagi on the left proudly shows the basket, Kitsune in the middle sniffs the melon pans with her eyes closed, Tsunagi on the right waves one finger.",
      lines: [
        { who: "usagi", en: "Ten melon pans for our picnic. Done!", ja: "ピクニック用の メロンパン 10個。できた！", x: 2, y: 37, w: 28, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "kitsune", en: "Mmm... they smell great.", ja: "うーん… いい においだなあ。", x: 36, y: 40, w: 28, tail: "b", anchor: "b", tx: 72, voice: n },
        { who: "tsunagi", en: "Don't eat them, Kitsune!", ja: "食べちゃ だめだよ、キツネ！", x: 68, y: 40, w: 28, tail: "b", anchor: "b", tx: 35, voice: n },
      ],
    },
    {
      id: "p2",
      title: "I ate some",
      alt: "The same real bakery, a little later. Usagi on the left has just come back and looks at Kitsune. Kitsune in the middle has real crumbs on her face and smiles sweetly. Tsunagi on the right stands next to the basket, which is covered with a real cloth.",
      lines: [
        { who: "usagi", en: "Kitsune, did you eat my melon pans?", ja: "キツネ、わたしの メロンパン 食べた？", x: 2, y: 36, w: 30, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "kitsune", en: "Well... I ate some of them.", ja: "えっと… いくつか 食べたよ。", x: 36, y: 38, w: 26, tail: "b", anchor: "b", tx: 80, voice: n },
        { who: "usagi", en: "Only some? Phew!", ja: "いくつかだけ？ よかった！", x: 68, y: 36, w: 28, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p3",
      title: "The empty basket",
      alt: "The real bakery counter. Gama-chan in the middle lifts the real cloth: the real basket is completely empty except for a few crumbs. Usagi on the left is shocked, paws on her cheeks. Kitsune on the right whistles and looks away.",
      lines: [
        { who: "gama", en: "Usagi... the basket is empty!", ja: "ウサギ… かごが からっぽだよ！", x: 33, y: 22, w: 28, tail: "b", anchor: "b", tx: 18, voice: n },
        { who: "usagi", en: "All ten?! Kitsune, you said some!", ja: "10個 全部？！ キツネ、いくつかって 言ったじゃない！", x: 2, y: 35, w: 28, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "kitsune", en: "And some is true!", ja: "いくつかも 本当だよ！", x: 66, y: 36, w: 28, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p4",
      title: "The court of Tsukuba",
      alt: "Tsukuba Center's real sunken stone plaza with curved stone steps like a little theatre, and a real stone cascade behind. Mayor Kame sits high on the top step like a judge, holding his giant brass key like a gavel. Tsunagi and Usagi stand on the lower step; Usagi points at Kitsune. Kitsune on the right puts one paw on her chest, innocent.",
      lines: [
        { who: "kame", en: "Order! The court of Tsukuba is open.", ja: "静粛に！ つくば裁判所を 開きます。", x: 36, y: 28, w: 30, tail: "b", anchor: "b", tx: 53, voice: n },
        { who: "usagi", en: "She ate all of my melon pans, and she said some!", ja: "キツネは メロンパンを 全部 食べたのに、いくつかって 言ったの！", x: 8, y: 46, w: 30, tail: "b", anchor: "b", tx: 90, voice: n },
        { who: "kitsune", en: "But I didn't lie, Your Honor!", ja: "でも うそは ついてません、裁判長！", x: 66, y: 44, w: 30, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p5",
      title: "The ladder",
      alt: "The real stone steps of the plaza. Three real stacks of melon pans stand in front: one small, one tall, one very tall, like a ladder. Gama-chan on the left raises one hand, Professor Hoot stands next to him, and Tsunagi, between the tall stacks, looks surprised.",
      lines: [
        { who: "hoot", en: "Some, most, all. It's a ladder, and all is at the top.", ja: "some、most、all。はしごじゃ。all が いちばん 上。", x: 28, y: 26, w: 40, tail: "b", anchor: "b", tx: 4, voice: n },
        { who: "gama", en: "If you ate all ten, you also ate some.", ja: "10個 全部 食べたなら、いくつか 食べたのも 本当だね。", x: 2, y: 44, w: 24, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "tsunagi", en: "So some was true!", ja: "じゃあ「いくつか」は 本当だったんだ！", x: 50, y: 46, w: 22, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p6",
      title: "Only a hint",
      alt: "The real stone plaza. Professor Hoot in the middle raises one wing like a teacher. Usagi on the left frowns, arms crossed. Kitsune on the right grins, holding a real melon pan.",
      lines: [
        { who: "hoot", en: "But when you say some, we hear not all. That's a hint, not a promise.", ja: "でも some と 言うと、みんなは「全部では ない」と 受け取る。それは ヒントで、約束では ないのじゃ。", x: 34, y: 30, w: 40, tail: "b", anchor: "b", tx: 37, voice: n },
        { who: "usagi", en: "So she didn't lie... but she tricked me!", ja: "じゃあ うそじゃ ない… でも だまされた！", x: 2, y: 44, w: 30, tail: "b", anchor: "b", tx: 98, voice: n },
        { who: "kitsune", en: "Hee hee!", ja: "えへへ！", x: 68, y: 48, w: 16, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p7",
      title: "Only good?",
      alt: "The real stone plaza. Kitsune on the left folds her paws politely and smiles sweetly at Mayor Kame. Mayor Kame in the middle, on the top step, frowns, offended. Professor Hoot on the right nods.",
      lines: [
        { who: "kitsune", en: "Your Honor, your speech was good!", ja: "裁判長、あなたの スピーチ、よかったです！", x: 2, y: 34, w: 28, tail: "b", anchor: "b", tx: 85, voice: n },
        { who: "kame", en: "Only good? Not the best?!", ja: "ただの「よかった」？ 最高じゃ ないのか？！", x: 34, y: 24, w: 30, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "hoot", en: "The same ladder: good, better, the best.", ja: "同じ はしごじゃ：good、better、the best。", x: 66, y: 42, w: 30, tail: "b", anchor: "b", tx: 40, voice: n },
      ],
    },
    {
      id: "p8",
      title: "The verdict",
      alt: "The real stone plaza. Mayor Kame on the left raises his giant brass key like a gavel. Kitsune in the middle closes her eyes and lowers her head, saying nothing. Usagi and Tsunagi on the right listen.",
      lines: [
        { who: "kame", en: "Kitsune, you told the truth, but not the whole truth.", ja: "キツネ、きみは 本当の ことを 言った。でも すべての 真実では ない。", x: 2, y: 34, w: 32, tail: "b", anchor: "b", tx: 85, voice: n },
        { who: "kame", en: "Say all when it's all! Now bake ten new melon pans.", ja: "全部なら「全部」と 言いなさい！ さあ、新しい メロンパンを 10個 焼きなさい。", x: 38, y: 30, w: 36, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p9",
      title: "Some more",
      alt: "The real bakery. Kitsune in the middle, covered in real flour, proudly holds a real tray piled very high with fresh melon pans. Usagi on the left stares. Tsunagi on the right waves and laughs.",
      lines: [
        { who: "kitsune", en: "I baked some melon pans!", ja: "メロンパン、いくつか 焼いたよ！", x: 48, y: 16, w: 30, tail: "b", anchor: "b", tx: 25, voice: n },
        { who: "usagi", en: "Some? How many?", ja: "いくつか？ 何個？", x: 2, y: 38, w: 24, tail: "b", anchor: "b", tx: 85, voice: n },
        { who: "kitsune", en: "OK, OK: twenty! That's more than ten!", ja: "わかった、わかった：20個！ 10個より 多いよ！", x: 61, y: 47, w: 34, tail: "b", anchor: "b", tx: 4, voice: n },
      ],
    },
    {
      id: "p10",
      title: "The best picnic",
      alt: "A real grassy park on a sunny day with the twin peaks of Mt. Tsukuba in the distance. All seven clay friends sit on a real red-and-white checked picnic blanket around a real basket full of melon pans. Tsunagi on the left waves; Mayor Kame and Shiba sit on the right, smiling.",
      lines: [
        { who: "tsunagi", en: "Some is true when all is true. But say all when you mean all!", ja: "全部が 本当なら「いくつか」も 本当。でも 全部なら「全部」と 言おう！", x: 2, y: 48, w: 32, tail: "b", anchor: "b", tx: 25, voice: n },
        { who: "kame", en: "And this picnic is the best!", ja: "そして この ピクニックは 最高じゃ！", x: 64, y: 52, w: 30, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "caption", en: "Tip: some hints 'not all'. Say all when it's all!", ja: "ヒント：some は「全部では ない」と ほのめかす。全部なら all と 言おう！", x: 56, y: 24, w: 42, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/* 📖 Clay comic 12 (Dec 14 2026): "The Question You Can't Ask" (G9 · A Rakugo Performer from the UK). Syntactic
   islands, simplified: a question word is a little climber that jumps to the front of its sentence (What is Kitsune
   eating?); inside Do you know …? it stops early and nothing else moves (Do you know where she lives?, the G9 indirect
   question); and some places are islands it can never jump off: "and" (Kitsune is eating dango and what? is fine, but
   "What is Kitsune eating dango and?" is impossible) and a question inside a question (John Ross 1967). From Renjith's
   English Folder index (Logical Forms / Semantic Perspective tabs). Mixed look like "Some of Them": the clay cast,
   with tiny yellow clay climbers, in a real Tsukuba park with a pond, stepping stones and a tiny island; p10 is a
   rakugo show under a tree. p2's wrong question is a mute line. */
export const ISLANDS: ClayComic = {
  id: "islands",
  title: "The Question You Can't Ask",
  titleJa: "聞けない しつもん",
  grammar: "question words climb to the front (What is Kitsune eating?), but inside Do you know …? they stop early and nothing else moves (Do you know where she lives?); 'and' makes an island they can never jump off (G9 · A Rakugo Performer from the UK)",
  grade: "g9",
  keywords:
    "indirect question do you know where she lives what where when who how much question word wh-word climb island and syntax John Ross rakugo pond stepping stones sakura mochi dango echo question can you tell me 間接疑問文 疑問詞 島 落語 さくらもち だんご 公園 つくば",
  intro: {
    point: "What is Kitsune eating? (the question word climbs)",
    en: [
      "A question word is a little climber. In a sentence, it has a home: Kitsune is eating what?",
      "To make a question, it climbs to the front, and is, does or did jumps in front of the subject too: What is Kitsune eating? Where does she live?",
      "Inside Do you know …?, the climber stops early, at the front of the inside sentence. Nothing else jumps: Do you know where she lives?",
      "Japanese question words stay at home in the middle of the sentence. English ones climb to the front. That's why English questions feel upside down!",
    ],
    ja: [
      "疑問詞は 小さな クライマー（登る人）。文の 中に お家が あります：Kitsune is eating what?（キツネは 何を 食べてる？）",
      "疑問文に するとき、疑問詞は 先頭まで 登ります。is・does・did も 主語の 前に ジャンプ：What is Kitsune eating? Where does she live?",
      "Do you know …? の 中では、クライマーは 中の 文の 先頭で 止まります。ほかは ジャンプしない：Do you know where she lives?（彼女が どこに 住んでいるか 知ってる？）",
      "日本語の 疑問詞は 文の まん中の お家に いたまま。英語の 疑問詞は 先頭に 登る。だから 英語の 疑問文は さかさまに 感じるんだね！",
    ],
    jaSay: [
      "疑問詞は 小さな クライマー、登る人。文の 中に お家が あります。キツネ イズ イーティング ワット。キツネは 何を 食べてる？",
      "疑問文に するとき、疑問詞は 先頭まで 登ります。イズ、ダズ、ディド も 主語の 前に ジャンプ。ワット イズ キツネ イーティング。ウェア ダズ シー リブ。",
      "ドゥー ユー ノウ の 中では、クライマーは 中の 文の 先頭で 止まります。ほかは ジャンプしない。ドゥー ユー ノウ ウェア シー リブズ。彼女が どこに 住んでいるか 知ってる？",
      "日本語の 疑問詞は 文の まん中の お家に いたまま。英語の 疑問詞は 先頭に 登る。だから 英語の 疑問文は さかさまに 感じるんだね！",
    ],
    /* climber | statement | question | Do you know …? Checked by INDIRECT in clayComics.test.ts: the question starts
       with the climber, the last column is "Do you know " + climber + … with no do / does / did, and the climber's
       home sentence is a real statement (ends with a period, no climber in it). */
    table: {
      rowHead: true,
      head: [
        { en: "climber", ja: "疑問詞" },
        { en: "statement", ja: "ふつうの 文" },
        { en: "question", ja: "疑問文" },
        { en: "Do you know …?", ja: "知ってる？（間接疑問）" },
      ],
      rows: [
        ["where", "She lives near the pond.", "Where does she live?", "Do you know where she lives?"],
        ["what", "Kitsune is eating mochi.", "What is Kitsune eating?", "Do you know what Kitsune is eating?"],
        ["when", "The show starts at six.", "When does the show start?", "Do you know when the show starts?"],
        ["who", "Hoot told the story.", "Who told the story?", "Do you know who told the story?"],
        ["where", "He came from the UK.", "Where did he come from?", "Do you know where he came from?"],
        ["how much", "The ticket is 500 yen.", "How much is the ticket?", "Do you know how much the ticket is?"],
      ],
      note: {
        en: "In the last column nothing jumps: no do, does or did, and is stays after the subject. Who is already at the front, so it never needs does.",
        ja: "最後の 列では 何も ジャンプしない：do・does・did は なし、is は 主語の あと。who は もともと 先頭なので does は いらない。",
      },
    },
    more: [
      {
        point: "Islands",
        en: [
          "Some places in a sentence are islands. A climber can never jump off an island.",
          "And makes an island. Kitsune is eating dango and what? is OK: the climber stays at home. But What is Kitsune eating dango and? is impossible. No English speaker says it.",
          "A question inside a question is an island too. Do you know who ate the mochi? is fine, but you can't ask about the mochi from outside it.",
          "In 1967 the linguist John Ross found these islands and gave them their name. Nobody learns this rule at school, but nobody breaks it!",
        ],
        ja: [
          "文の 中には 島（アイランド）が あります。クライマーは 島から 絶対に ジャンプできません。",
          "and は 島を 作ります。Kitsune is eating dango and what? は OK（クライマーは お家に いる）。でも What is Kitsune eating dango and? は ありえない。英語の 話し手は だれも 言いません。",
          "質問の 中の 質問も 島です。Do you know who ate the mochi? は OK。でも 外から mochi に ついて 聞くことは できません。",
          "1967年、言語学者 ジョン・ロスが この 島を 見つけて 名前を つけました。学校では 習わないのに、だれも この ルールを やぶらない！",
        ],
        jaSay: [
          "文の 中には 島、アイランドが あります。クライマーは 島から 絶対に ジャンプできません。",
          "アンド は 島を 作ります。キツネ イズ イーティング ダンゴ アンド ワット は オーケー。クライマーは お家に いる。でも、ワット イズ キツネ イーティング ダンゴ アンド は ありえない。英語の 話し手は だれも 言いません。",
          "質問の 中の 質問も 島です。ドゥー ユー ノウ フー エイト ザ モチ は オーケー。でも、外から モチ に ついて 聞くことは できません。",
          "1967年、言語学者 ジョン ロス が この 島を 見つけて 名前を つけました。学校では 習わないのに、だれも この ルールを やぶらない！",
        ],
      },
      {
        point: "When the climber stays home",
        en: [
          "When you are surprised, the climber can stay at home: You ate what? Kitsune lives where?",
          "That's how Tsunagi asked: Dango and what? The climber stayed at home, so the island was no problem.",
          "To ask politely, put the question inside Do you know …? or Can you tell me …?: Can you tell me where the station is?",
          "Remember: inside, nothing jumps. Do you know what time it is? Can you tell me where she lives?",
        ],
        ja: [
          "びっくりした ときは、クライマーは お家に いたままで いい：You ate what?（何を 食べたって？）Kitsune lives where?（キツネが どこに 住んでるって？）",
          "ツナギも そう 聞きました：Dango and what?（だんごと 何？）クライマーが お家に いたので、島は 問題なし。",
          "ていねいに 聞くときは、Do you know …? や Can you tell me …? の 中に 入れよう：Can you tell me where the station is?（駅が どこか 教えてくれますか？）",
          "おぼえよう：中では 何も ジャンプしない。Do you know what time it is? Can you tell me where she lives?",
        ],
        jaSay: [
          "びっくりした ときは、クライマーは お家に いたままで いい。ユー エイト ワット。何を 食べたって？ キツネ リブズ ウェア。キツネが どこに 住んでるって？",
          "ツナギも そう 聞きました。ダンゴ アンド ワット。だんごと 何？ クライマーが お家に いたので、島は 問題なし。",
          "ていねいに 聞くときは、ドゥー ユー ノウ や キャン ユー テル ミー の 中に 入れよう。キャン ユー テル ミー ウェア ザ ステーション イズ。駅が どこか 教えてくれますか？",
          "おぼえよう。中では 何も ジャンプしない。ドゥー ユー ノウ ワット タイム イット イズ。キャン ユー テル ミー ウェア シー リブズ。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Dango and what?",
      alt: "A real park pond in Tsukuba on a sunny afternoon, with real flat stepping stones across the water and a tiny grassy island in the middle. Kitsune on the right sits on a real rock by the water with a skewer of dango. Usagi on the left asks her a question; Tsunagi next to her leans in, curious.",
      lines: [
        { who: "usagi", en: "Kitsune, what are you eating?", ja: "キツネ、何を 食べてるの？", x: 2, y: 40, w: 28, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "kitsune", en: "Dango... and something else.", ja: "だんご… と、ほかの もの。", x: 60, y: 38, w: 30, tail: "b", anchor: "b", tx: 40, voice: n },
        { who: "tsunagi", en: "Dango and what?", ja: "だんごと 何？", x: 34, y: 46, w: 22, tail: "b", anchor: "b", tx: 40, voice: n },
      ],
    },
    {
      id: "p2",
      title: "A stuck question",
      alt: "The same real pond. A tiny yellow clay climber with a little backpack stands stuck on the tiny grassy island in the middle of the water, waving its arms for help. Tsunagi on the left frowns, puzzled; Gama-chan in the middle scratches his head; Kitsune on the right giggles.",
      lines: [
        { who: "tsunagi", en: "What are you eating dango and?", ja: "（まちがい！ この 質問は 英語では 言えない）", x: 2, y: 42, w: 30, tail: "b", anchor: "b", tx: 52, voice: n, mute: true },
        { who: "gama", en: "Huh? That question doesn't work!", ja: "え？ その 質問は へんだよ！", x: 34, y: 48, w: 26, tail: "b", anchor: "b", tx: 30, voice: n },
        { who: "kitsune", en: "Hee hee. I can't answer that!", ja: "えへへ。それには 答えられない！", x: 64, y: 40, w: 30, tail: "b", anchor: "b", tx: 28, voice: n },
      ],
    },
    {
      id: "p3",
      title: "Question words are climbers",
      alt: "Professor Hoot stands on a real flat stepping stone in the pond and points with his wing. A tiny yellow clay climber is jumping from a stone at the back to the front stone. Usagi on the left, on the shore, watches, amazed.",
      lines: [
        { who: "hoot", en: "Hoo! Question words are climbers. Kitsune is eating what? It jumps to the front: What is Kitsune eating?", ja: "ホッホー！ 疑問詞は クライマーじゃ。Kitsune is eating what? → 先頭に ジャンプ：What is Kitsune eating?", x: 56, y: 44, w: 42, tail: "b", anchor: "b", tx: 33, voice: n },
        { who: "usagi", en: "And is jumps in front of Kitsune too!", ja: "is も キツネの 前に ジャンプした！", x: 2, y: 34, w: 28, tail: "b", anchor: "b", tx: 80, voice: n },
      ],
    },
    {
      id: "p4",
      title: "The island",
      alt: "Close to the tiny grassy island in the real pond. The tiny yellow clay climber sits on the island, surrounded by water, and cannot jump off. Professor Hoot on the left points at it from a stepping stone; Gama-chan on the right looks closely.",
      lines: [
        { who: "hoot", en: "But and makes an island. A climber can never jump off an island.", ja: "でも and は 島を 作る。クライマーは 島から 絶対に ジャンプできん。", x: 2, y: 44, w: 34, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "gama", en: "So dango and what stays together?", ja: "だから dango and what は いっしょの まま？", x: 68, y: 44, w: 30, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "hoot", en: "Yes. You can only ask: You're eating dango and what?", ja: "そうじゃ。聞けるのは：You're eating dango and what? だけ。", x: 38, y: 20, w: 26, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p5",
      title: "Islands keep secrets",
      alt: "The real pond shore. Kitsune on a rock on the right laughs, holding her hidden snack behind her back. Tsunagi on the left raises one finger with a clever idea. Usagi in the middle looks from one to the other.",
      lines: [
        { who: "kitsune", en: "Ha! Islands keep my secrets!", ja: "ハハ！ 島が わたしの ひみつを 守ってくれる！", x: 60, y: 36, w: 30, tail: "b", anchor: "b", tx: 40, voice: n },
        { who: "tsunagi", en: "Then I'll ask another way. What else are you eating?", ja: "じゃあ ちがう 聞き方を するね。ほかに 何を 食べてるの？", x: 2, y: 44, w: 32, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "kitsune", en: "Um... nothing!", ja: "えーと… 何も！", x: 40, y: 44, w: 20, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p6",
      title: "The mayor's mochi",
      alt: "The real pond shore. Mayor Kame on the left holds up an open, empty lunch box, upset. Professor Hoot in the middle lifts one wing politely. Shiba on the right sniffs the grass.",
      lines: [
        { who: "kame", en: "Where is my sakura mochi? It was right here!", ja: "わしの さくらもちは どこじゃ？ ここに あったのに！", x: 2, y: 40, w: 32, tail: "b", anchor: "b", tx: 65, voice: n },
        { who: "hoot", en: "Ask nicely, Mayor: Do you know where my mochi is?", ja: "町長、ていねいに：Do you know where my mochi is?", x: 38, y: 36, w: 30, tail: "b", anchor: "b", tx: 67, voice: n },
        { who: "kame", en: "Ahem. Do you know where my mochi is?", ja: "ゴホン。わしの もちが どこに あるか 知っとるか？", x: 70, y: 52, w: 28, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p7",
      title: "Inside, nothing jumps",
      alt: "On the real stepping stones. Professor Hoot in the middle explains with one wing up; a tiny yellow clay climber stands still on the middle stone, not jumping. Usagi on the left and Tsunagi on the right nod.",
      lines: [
        { who: "hoot", en: "Inside Do you know, the climber stops early: where my mochi is.", ja: "Do you know の 中では、クライマーは 早めに 止まる：where my mochi is。", x: 30, y: 30, w: 36, tail: "b", anchor: "b", tx: 25, voice: n },
        { who: "usagi", en: "And is doesn't jump. Like: Do you know where she lives?", ja: "is も ジャンプしない。Do you know where she lives? と 同じ！", x: 2, y: 44, w: 26, tail: "b", anchor: "b", tx: 85, voice: n },
        { who: "tsunagi", en: "Not where does she live. Got it!", ja: "where does she live じゃ ないんだね。わかった！", x: 66, y: 42, w: 32, tail: "b", anchor: "b", tx: 28, voice: n },
      ],
    },
    {
      id: "p8",
      title: "A sakura leaf",
      alt: "The real pond shore. Shiba in the middle holds a real pink sakura mochi leaf in his mouth, found right next to Kitsune. Mayor Kame on the left glares at Kitsune. Kitsune on the right looks away.",
      lines: [
        { who: "shiba", en: "Woof! A sakura leaf!", ja: "ワン！ さくらの 葉っぱ！", x: 34, y: 28, w: 22, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "kame", en: "Kitsune, do you know who ate my mochi?", ja: "キツネ、だれが わしの もちを 食べたか 知っとるか？", x: 2, y: 40, w: 30, tail: "b", anchor: "b", tx: 75, voice: n },
        { who: "kitsune", en: "I don't know who ate it...", ja: "だれが 食べたか 知らない…", x: 60, y: 30, w: 30, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p9",
      title: "Escape to the island",
      alt: "Kitsune has jumped onto the tiny grassy island in the real pond and hides there, hugging her knees. On the shore, Mayor Kame on the left points at her; Professor Hoot next to him shakes his head.",
      lines: [
        { who: "kitsune", en: "You can't ask me anything! I'm on an island!", ja: "何も 聞けないよ！ わたし、島に いるもん！", x: 54, y: 38, w: 30, tail: "b", anchor: "b", tx: 32, voice: n },
        { who: "hoot", en: "Islands stop question words, not mayors.", ja: "島が 止めるのは 疑問詞じゃ。町長は 止められん。", x: 27, y: 52, w: 26, tail: "b", anchor: "b", tx: 37, voice: n },
        { who: "kame", en: "Kitsune! What did you eat?", ja: "キツネ！ 何を 食べたんじゃ？", x: 2, y: 46, w: 22, tail: "b", anchor: "b", tx: 55, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Rakugo time",
      alt: "Under a real tree in the park, Professor Hoot kneels on a purple cushion like a rakugo performer, holding a folding fan, telling the story. Tsunagi, Gama-chan and Usagi sit on a real red mat on the left; Shiba and Mayor Kame sit on the right. Kitsune on the far right bows, holding a plate with a new sakura mochi for Mayor Kame.",
      lines: [
        { who: "kitsune", en: "Dango and... your sakura mochi. I'm sorry! Here's a new one.", ja: "だんごと… 町長の さくらもち。ごめんなさい！ 新しいのを どうぞ。", x: 60, y: 46, w: 38, tail: "b", anchor: "b", tx: 74, voice: n },
        { who: "hoot", en: "And that is the story of the question you can't ask!", ja: "これにて「聞けない 質問」の お話、おしまい！", x: 30, y: 32, w: 32, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "caption", en: "Tip: Do you know where she lives? Inside, nothing jumps!", ja: "ヒント：Do you know where she lives? 中では 何も ジャンプしない！", x: 2, y: 36, w: 26, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

/* 📖 Clay comic 13 (Dec 14 2026): "The Walking Tree" (G9 · Help each other in a disaster?, where the key sentence is
   "The woman smiling in a kimono is Taylor."). Present participles, from Renjith's own article "Mastering Present
   Participles": -ing means doing, active, at the same time; three jobs (part of a tense: is walking / describes a noun:
   a falling leaf, the girl dragging a bag / adds an action: She walked home, dragging her bag); only one verb tells the
   time; falling (still going) vs fallen (done); and who is walking? (the dangling -ing: "Walking down the street, the
   tree fell." is p7's mute line, and p8 shows the tree walking). Mixed look: the clay cast on a real ginkgo avenue in
   Tsukuba in late autumn, then a real bus shelter in the rain. */
export const WALKING_TREE: ClayComic = {
  id: "walking-tree",
  title: "The Walking Tree",
  titleJa: "歩く 木？",
  grammar: "present participles: -ing means doing, at the same time (She walked home, dragging her bag); -ing after a noun (The girl dragging a bag is Usagi.); falling vs fallen; who is walking? (G9 · Help each other in a disaster?)",
  grade: "g9",
  keywords:
    "present participle -ing doing at the same time participle phrase dragging walking falling fallen leaf past participle the girl dragging a bag the woman smiling in a kimono dangling participle who is walking ginkgo rain bus stop nagara 現在分詞 過去分詞 分詞 後置修飾 ながら いちょう 雨 バス停 つくば",
  intro: {
    point: "She walked home, dragging her bag.",
    en: [
      "A present participle is a verb + -ing that means doing: an action that is active and happening at the same time.",
      "Only one verb tells the time: walked. Dragging rides along with it. She walked home, dragging her bag = she walked and dragged at the same time.",
      "Present is an old name. It doesn't mean now: Yesterday she walked home, dragging her bag.",
      "It feels like Japanese -nagara: doing two things at once.",
    ],
    ja: [
      "現在分詞は 動詞 + -ing で「〜している」という 意味。動いている、同時に 起きている 動作です。",
      "時を 表す 動詞は 1つだけ：walked。dragging は それに 乗っかっているだけ。She walked home, dragging her bag. =（かばんを）引きずりながら 歩いて 帰った。",
      "「現在」は 古い 名前。「今」と いう 意味では ありません：Yesterday she walked home, dragging her bag.（きのうも OK）",
      "日本語の「〜ながら」に 似ているね。2つの ことを 同時に している 感じ。",
    ],
    jaSay: [
      "現在分詞は、動詞 プラス イング で、〜している という 意味。動いている、同時に 起きている 動作です。",
      "時を 表す 動詞は 1つだけ。ウォークト。ドラッギング は それに 乗っかっているだけ。シー ウォークト ホーム、ドラッギング ハー バッグ。かばんを 引きずりながら 歩いて 帰った。",
      "現在 は 古い 名前。今 と いう 意味では ありません。イエスタデイ シー ウォークト ホーム、ドラッギング ハー バッグ。きのうも オーケー。",
      "日本語の ながら に 似ているね。2つの ことを 同時に している 感じ。",
    ],
    /* -ing word | job | example. Checked by PARTICIPLE in clayComics.test.ts: the job is one of the three, the example
       uses the -ing word as a whole word, a "part of a tense" example has am / is / are / was / were right before it,
       and an "adds an action" example has a comma right before its phrase. */
    table: {
      rowHead: true,
      head: [
        { en: "-ing word", ja: "-ing の 語" },
        { en: "job", ja: "はたらき" },
        { en: "example", ja: "例" },
      ],
      rows: [
        ["walking", "part of a tense", "She is walking home."],
        ["beginning", "part of a tense", "The rain is beginning to fall."],
        ["falling", "describes a noun", "Look at the falling leaves."],
        ["dragging", "describes a noun", "The girl dragging a bag is Usagi."],
        ["chasing", "describes a noun", "The dog chasing leaves is Shiba."],
        ["dragging", "adds an action", "She walked home, dragging her bag."],
        ["holding", "adds an action", "We ran, holding our bags over our heads."],
      ],
      note: {
        en: "Three jobs: part of a tense (is walking), describes a noun (a falling leaf), adds an action (walked home, dragging her bag).",
        ja: "進行形の 一部 ・ 名詞を 説明する ・ 同時の 動作を たす（〜ながら）",
      },
    },
    more: [
      {
        point: "Falling or fallen?",
        en: [
          "-ing means doing and still going: a falling leaf is still in the air.",
          "A past participle means done: a fallen leaf is already on the ground. A broken chair: someone broke it.",
          "After a noun, both work: the girl dragging a bag (she is dragging it), a bag carried by Tsunagi (Tsunagi carries it).",
          "Ask: is the noun doing it? Use -ing. Did it happen to the noun? Use the past participle.",
        ],
        ja: [
          "-ing は「〜している、まだ 続いている」：a falling leaf は まだ 空中を 落ちている 葉っぱ。",
          "過去分詞は「〜された、終わった」：a fallen leaf は もう 地面に 落ちた 葉っぱ。a broken chair は こわされた いす。",
          "名詞の あとでも 両方 使える：the girl dragging a bag（かばんを 引きずっている 女の子）、a bag carried by Tsunagi（ツナギに 運ばれる かばん）。",
          "聞いてみよう：名詞が 自分で している？ → -ing。名詞が された？ → 過去分詞。",
        ],
        jaSay: [
          "イング は、〜している、まだ 続いている。ア フォーリング リーフ は、まだ 空中を 落ちている 葉っぱ。",
          "過去分詞は、〜された、終わった。ア フォールン リーフ は、もう 地面に 落ちた 葉っぱ。ア ブロークン チェア は、こわされた いす。",
          "名詞の あとでも 両方 使える。ザ ガール ドラッギング ア バッグ、かばんを 引きずっている 女の子。ア バッグ キャリード バイ ツナギ、ツナギに 運ばれる かばん。",
          "聞いてみよう。名詞が 自分で している？ それなら イング。名詞が された？ それなら 過去分詞。",
        ],
      },
      {
        point: "Who is walking?",
        en: [
          "An -ing phrase at the start belongs to the subject right after the comma.",
          "Walking down the street, the tree fell. This is wrong: it says the tree was walking!",
          "Walking down the street, I saw a fallen tree. This is right: I was walking.",
          "Writers love -ing phrases. One smooth movie instead of choppy sentences: She walked home, dragging her bag, the rain beginning to fall.",
        ],
        ja: [
          "文の 最初の -ing の かたまりは、コンマの すぐ あとの 主語の 動作です。",
          "Walking down the street, the tree fell. は まちがい：木が 歩いていた ことに なる！",
          "Walking down the street, I saw a fallen tree. は 正しい：歩いていたのは「わたし」。",
          "作家は -ing の かたまりが 大好き。短い 文を 並べるより、1本の なめらかな 映画みたいに なる：She walked home, dragging her bag, the rain beginning to fall.",
        ],
        jaSay: [
          "文の 最初の イング の かたまりは、コンマの すぐ あとの 主語の 動作です。",
          "ウォーキング ダウン ザ ストリート、ザ ツリー フェル。は まちがい。木が 歩いていた ことに なる！",
          "ウォーキング ダウン ザ ストリート、アイ ソー ア フォールン ツリー。は 正しい。歩いていたのは わたし。",
          "作家は イング の かたまりが 大好き。短い 文を 並べるより、1本の なめらかな 映画みたいに なる。シー ウォークト ホーム、ドラッギング ハー バッグ、ザ レイン ビギニング トゥ フォール。",
        ],
      },
    ],
  },
  panels: [
    {
      id: "p1",
      title: "Dragging a bag",
      alt: "A real ginkgo avenue in Tsukuba in late autumn: a wide paved path under tall golden ginkgo trees, yellow leaves falling and covering the ground. Usagi walks home, dragging a big, heavy bag of books behind her. Tsunagi walks next to her. Kitsune watches from a real bench on the right.",
      lines: [
        { who: "kitsune", en: "Look! Usagi is walking home, dragging her bag.", ja: "見て！ ウサギが かばんを 引きずりながら 歩いて 帰ってる。", x: 62, y: 28, w: 34, tail: "b", anchor: "b", tx: 40, voice: n },
        { who: "usagi", en: "My bag is so heavy!", ja: "かばんが すごく 重いの！", x: 8, y: 40, w: 26, tail: "b", anchor: "b", tx: 92, voice: n },
        { who: "tsunagi", en: "Dragging? What is that word doing there?", ja: "dragging？ あの ことば、あそこで 何を してるの？", x: 38, y: 46, w: 22, tail: "b", anchor: "b", tx: 45, voice: n },
      ],
    },
    {
      id: "p2",
      title: "Two actions at once",
      alt: "The same real ginkgo avenue. Professor Hoot lands next to them, holding a real golden ginkgo leaf like a pointer. Usagi on the left stops, tired, her bag on the ground. Gama-chan on the right hops up, curious.",
      lines: [
        { who: "hoot", en: "Hoo! Dragging is a present participle. The -ing means doing.", ja: "ホッホー！ dragging は 現在分詞じゃ。-ing は「〜している」の しるし。", x: 2, y: 26, w: 36, tail: "n", anchor: "b", voice: n },
        { who: "hoot", en: "Usagi walked home. At the same time, she was dragging her bag.", ja: "ウサギは 歩いて 帰った。同時に、かばんを 引きずっていた。", x: 40, y: 44, w: 30, tail: "b", anchor: "b", tx: 32, voice: n },
        { who: "gama", en: "Two actions at once!", ja: "2つの 動作が 同時に！", x: 70, y: 50, w: 28, tail: "b", anchor: "b", tx: 60, voice: n },
      ],
    },
    {
      id: "p3",
      title: "Falling and fallen",
      alt: "On the real ginkgo avenue, Shiba jumps to catch a golden leaf still falling in the air. Professor Hoot points at it; Tsunagi stands next to a big real pile of yellow leaves on the ground.",
      lines: [
        { who: "shiba", en: "Woof! I caught a falling leaf!", ja: "ワン！ 落ちてくる 葉っぱを キャッチ！", x: 40, y: 38, w: 24, tail: "b", anchor: "b", tx: 50, voice: n },
        { who: "hoot", en: "A falling leaf is still falling. A fallen leaf has finished.", ja: "falling leaf は まだ 落ちている 葉。fallen leaf は もう 落ちおわった 葉じゃ。", x: 2, y: 48, w: 32, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "tsunagi", en: "So these are fallen leaves!", ja: "じゃあ これは 落ち葉だね！", x: 70, y: 52, w: 28, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p4",
      title: "Who is that?",
      alt: "The real ginkgo avenue. Mayor Kame on the left points ahead. Behind, Usagi drags her bag and Shiba chases leaves; Gama-chan is asleep on a real bench on the right. Tsunagi, in front of the bench, answers him.",
      lines: [
        { who: "kame", en: "Who is the girl dragging that big bag?", ja: "あの 大きな かばんを 引きずっている 女の子は だれじゃ？", x: 2, y: 18, w: 36, tail: "n", anchor: "b", voice: n },
        { who: "tsunagi", en: "The girl dragging the bag is Usagi. The dog chasing leaves is Shiba!", ja: "かばんを 引きずっている 女の子は ウサギ。葉っぱを 追いかけている 犬は シバ！", x: 60, y: 46, w: 38, tail: "b", anchor: "b", tx: 70, voice: n },
        { who: "kame", en: "And the frog sleeping on the bench?", ja: "では ベンチで 寝ている カエルは？", x: 10, y: 56, w: 30, tail: "b", anchor: "b", tx: 95, voice: n },
      ],
    },
    {
      id: "p5",
      title: "One engine",
      alt: "The real ginkgo avenue. Professor Hoot holds up one wing like a teacher. Usagi on the left and Kitsune listen; Gama-chan on the right, just awake, rubs his eyes.",
      lines: [
        { who: "hoot", en: "Only one verb tells the time: walked. The -ing words ride along.", ja: "時を 表す 動詞は 1つだけ：walked。-ing の 語は それに 乗っているだけじゃ。", x: 30, y: 30, w: 36, tail: "b", anchor: "b", tx: 47, voice: n },
        { who: "gama", en: "Like a train! One engine and some cars.", ja: "電車みたい！ 機関車 1つと 車両が いくつか。", x: 66, y: 40, w: 30, tail: "b", anchor: "b", tx: 45, voice: n },
        { who: "usagi", en: "Like nagara in Japanese, too!", ja: "日本語の「〜ながら」とも 同じだね！", x: 6, y: 42, w: 26, tail: "b", anchor: "b", tx: 98, voice: n },
      ],
    },
    {
      id: "p6",
      title: "The rain begins",
      alt: "The real ginkgo avenue, darker now. The first real raindrops hit the wet paving. Usagi on the left looks up, worried. Kitsune holds her bag over her head and starts to run.",
      lines: [
        { who: "usagi", en: "Oh no! The rain is beginning to fall.", ja: "たいへん！ 雨が 降りはじめた。", x: 6, y: 44, w: 30, tail: "b", anchor: "b", tx: 92, voice: n },
        { who: "kitsune", en: "Let's run, holding our bags over our heads!", ja: "かばんを 頭の 上に のせて 走ろう！", x: 58, y: 36, w: 34, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p7",
      title: "A strange sentence",
      alt: "Everyone shelters from the rain under a real bus shelter next to the avenue, a little wet. Tsunagi, Gama-chan and Usagi stand together on the left; Gama-chan tells a story with big gestures.",
      lines: [
        { who: "gama", en: "Walking down the street, the tree fell!", ja: "（まちがい！ 木が 歩いていた ことに なる 文）", x: 2, y: 24, w: 36, tail: "b", anchor: "b", tx: 70, voice: n, mute: true },
        { who: "tsunagi", en: "The tree was walking?!", ja: "木が 歩いてたの？！", x: 2, y: 46, w: 24, tail: "b", anchor: "b", tx: 62, voice: n },
        { who: "usagi", en: "That's a funny picture!", ja: "へんな 絵が うかぶね！", x: 40, y: 46, w: 26, tail: "b", anchor: "b", tx: 4, voice: n },
      ],
    },
    {
      id: "p8",
      title: "The walking tree",
      alt: "What everyone imagines: a real young ginkgo tree with two stubby clay legs walks down the real rainy street, its golden leaves bouncing. Kitsune and Shiba stare at it, amazed.",
      lines: [
        { who: "kitsune", en: "A walking tree! I want to see that!", ja: "歩く 木！ 見てみたい！", x: 2, y: 36, w: 30, tail: "b", anchor: "b", tx: 60, voice: n },
        { who: "hoot", en: "Who is walking? The subject right after the comma!", ja: "歩いているのは だれ？ コンマの すぐ あとの 主語じゃ！", x: 73, y: 98, w: 26, tail: "n", anchor: "b", voice: n },
      ],
    },
    {
      id: "p9",
      title: "Fixed!",
      alt: "Back under the real bus shelter. Gama-chan in the middle raises one finger, proud of his fixed sentence. Professor Hoot on the left and Mayor Kame on the right listen.",
      lines: [
        { who: "gama", en: "Walking down the street, I saw a fallen tree!", ja: "道を 歩いていたら、たおれた 木を 見たんだ！", x: 34, y: 36, w: 30, tail: "b", anchor: "b", tx: 55, voice: n },
        { who: "hoot", en: "Yes! You were walking, and the tree was fallen.", ja: "そうじゃ！ 歩いていたのは きみ、たおれていたのは 木。", x: 8, y: 46, w: 26, tail: "b", anchor: "b", tx: 98, voice: n },
        { who: "kame", en: "Walking, fallen. Doing, done!", ja: "walking と fallen。「している」と「された」じゃ！", x: 66, y: 42, w: 32, tail: "b", anchor: "b", tx: 10, voice: n },
      ],
    },
    {
      id: "p10",
      title: "Walking home together",
      alt: "After the rain, the real ginkgo avenue glows in the sunset, the wet paving shining. The friends walk home together; Tsunagi and Kitsune carry Usagi's bag between them, and Usagi smiles.",
      lines: [
        { who: "usagi", en: "Thank you! Walking home together, I feel happy.", ja: "ありがとう！ みんなで 歩いて 帰ると しあわせ。", x: 58, y: 46, w: 36, tail: "b", anchor: "b", tx: 28, voice: n },
        { who: "kitsune", en: "Carrying it together is easier!", ja: "みんなで 運ぶと 楽だね！", x: 24, y: 50, w: 30, tail: "b", anchor: "b", tx: 100, voice: n },
        { who: "caption", en: "Tip: -ing = doing, at the same time. Who? The subject after the comma!", ja: "ヒント：-ing ＝「〜している」（同時に）。だれが？ コンマの あとの 主語！", x: 2, y: 18, w: 48, tail: "n", anchor: "b", voice: n },
      ],
    },
  ],
};

export const CLAY_COMICS: ClayComic[] = [WHOSE_PARK, WISH_COULD, EMPTY_PLATE, CUP_OF_SEA, ONE_PLASTIC, KANTO_AREA, WHICH_LEFT, BRING_TAKE, FIVE_YEAR_OLD, TRUTH_TIME, SOME_OF_THEM, ISLANDS, WALKING_TREE];
export const clayComic = (id: string) => CLAY_COMICS.find((c) => c.id === id);
