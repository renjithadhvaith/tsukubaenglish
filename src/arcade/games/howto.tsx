/* 🧸 How to play + sample round (Dec 2026, Activities phase 4, ES grades).
   - HowTo: three clay picture steps in easy Japanese (mostly hiragana) + one short English line each. Shown for grades 3–6
     (open the first time an activity is used on this device, then folded to one tap), and for any grade on demand.
   - SampleRound: a 20–30 second clay "comic" of one round: each frame shows a clay picture and a speech bubble, the line is
     spoken (Kokoro pack when it exists, else the tablet voice), then the next frame comes. Tap to skip, ✕ to close.
   Pictures live in public/clayart/ (guide/, feel/, spy/, gacha/, weather/, reveal/); every one falls back to its emoji. */
import { useEffect, useRef, useState } from 'react';
import { speakLine } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { CLAY, ClayImg } from './clayart';

export type Step = [img: string, e: string, ja: string, en: string];
export type Frame = { img: string; e: string; who: string; en: string; ja: string; say?: string };
export type Guide = { steps: Step[]; demo: Frame[] };
const G = (n: string) => `${CLAY}guide/${n}.webp`;
export const IMG = {
  feel: (k: string) => `${CLAY}feel/${k.replace(/\s+/g, '-')}.webp`,
  weather: (k: string) => `${CLAY}weather/${k}.webp`,
  spy: (k: string) => `${CLAY}spy/${k.replace(/\s+/g, '-')}.webp`,
  gacha: (k: string) => `${CLAY}gacha/${k}.webp`,
  reveal: (k: string) => `${CLAY}reveal/${k}.webp`,
  secretnum: (k: string) => `${CLAY}secretnum/${k}.webp`,
  twin: (k: string) => `${CLAY}twin/${k}.webp`,
  spectrum: (k: string) => `${CLAY}spectrum/${k}.webp`,
  feud: (k: string) => `${CLAY}feud/${k}.webp`,
  strike: (k: string) => `${CLAY}strike/${k}.webp`,
  janken: (k: string) => `${CLAY}janken/${k}.webp`,
  island: (k: string) => `${CLAY}island/${k}.webp`,
  survey: (k: string) => `${CLAY}survey/${k}.webp`,
};

export const GUIDES: Record<string, Guide> = {
  sayitlike: {
    steps: [[G('act'), '🎭', 'えんぎする人が、ひみつの きもちカードを こっそり見るよ。', 'The actor peeks at a secret feeling.'],
      [IMG.feel('sad'), '😢', 'おなじ ことばを、その きもちで 言ってみよう！', 'Say the same words in that feeling.'],
      [G('hand'), '🙋', 'みんなは きもちを あてよう。「Are you sad?」', 'Everyone guesses the feeling.']],
    demo: [{ img: G('act'), e: '🎭', who: '🧑‍🏫', en: 'Let’s play Say It Like!', ja: '「Say It Like」をやってみよう！' },
      { img: IMG.feel('sad'), e: '😢', who: 'A', en: '(in a sad voice) Really?', say: 'Really?', ja: 'かなしい声で「Really?」' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'Are you sad?', ja: 'かなしいの？' },
      { img: IMG.feel('sad'), e: '😢', who: 'A', en: 'Yes! I’m sad.', ja: 'あたり！かなしい！' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'Your voice was low and slow!', ja: '声が ひくくて ゆっくりだったから！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Great job! Next actor!', ja: 'すごい！つぎの人！' }],
  },
  reveal: {
    steps: [[IMG.reveal('gift-closed'), '🎁', 'カードが 1まい、プレゼントの中に かくれているよ。', 'One card is hidden.'],
      [G('hand'), '🙋', 'しつもんして、どれかな？と よそうしよう。', 'Ask the question and guess.'],
      [IMG.reveal('gift-open'), '🎉', 'あけて たしかめたら、じぶんの ことばで はんのう！', 'Open it and react in your own words!']],
    demo: [{ img: IMG.reveal('gift-closed'), e: '🎁', who: '🧑‍🏫', en: 'How’s the weather?', ja: 'てんきは どうかな？' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Is it sunny?', ja: 'はれかな？' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'Is it rainy?', ja: 'あめかな？' },
      { img: IMG.reveal('gift-open'), e: '🎉', who: '🧑‍🏫', en: 'Let’s see!', ja: 'あけてみよう！' },
      { img: IMG.weather('rainy'), e: '☔', who: '🧑‍🏫', en: 'It’s rainy!', ja: 'あめでした！' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'Yes! Let’s play cards!', ja: 'やった！トランプしよう！' }],
  },
  flashcount: {
    steps: [[`${CLAY}picnic.webp`, '🧺', 'えが いっしゅんだけ 出るよ。よく見てね！', 'Pictures flash for a moment. Watch!'],
      [G('count'), '🤔', 'いくつ あったかな？ チームで そうだん！', 'How many? Talk with your team.'],
      [G('team'), '🤝', 'みんなで かぞえて、「たりる？たりない？」を きめよう。', 'Count together, then decide: enough?']],
    demo: [{ img: `${CLAY}picnic.webp`, e: '🧺', who: '🧑‍🏫', en: 'Look! … How many apples?', ja: 'よく見て！りんごは いくつ？' },
      { img: G('count'), e: '🤔', who: 'A', en: 'Five apples!', ja: '5こ！' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'Six apples!', ja: '6こ！' },
      { img: G('count'), e: '🔢', who: '🧑‍🏫', en: 'Let’s count! One, two, three, four, five, six!', ja: 'いっしょに かぞえよう！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Six! Team B gets a point!', ja: '6こ！Bチームに 1ポイント！' },
      { img: G('team'), e: '🤝', who: 'A', en: 'We have five friends. Six apples is enough!', ja: '友だちは5人。6こなら たりるね！' }],
  },
  gacha: {
    steps: [[G('gacha'), '🎰', 'チームの だれかが ガチャを まわすよ。', 'Pull a capsule for your team.'],
      [G('talk'), '🗣️', 'カプセルの ミッションを、ほかの チームの 人と やろう。', 'Do the mission with a partner from another team.'],
      [G('report'), '📣', 'パートナーが クラスに ほうこくできたら ポイント！', 'Your partner tells the class. Points!']],
    demo: [{ img: G('gacha'), e: '🎰', who: '🧑‍🏫', en: 'Team 1, pull the gacha!', ja: '1チーム、ガチャを まわして！' },
      { img: IMG.gacha('rare'), e: '🔵', who: '🧑‍🏫', en: 'Rare! Find one thing you both like.', ja: 'レア！2人とも すきな ものを さがそう。' },
      { img: G('talk'), e: '🗣️', who: 'A', en: 'Do you like cats?', ja: 'ねこは すき？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'Yes, I do! I like cats.', ja: 'うん、すき！' },
      { img: G('report'), e: '📣', who: 'B', en: 'We both like cats!', ja: '2人とも ねこが すき！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Three points for Team 1!', ja: '1チームに 3ポイント！' }],
  },
  spyfall: {
    steps: [[G('peek'), '🤫', 'じゅんばんに タブレットを こっそり見て、つぎの人に わたそう。', 'Peek at the secret place, then pass it on.'],
      [IMG.spy('spy'), '🕵️', '1人だけ スパイ！ スパイには 場所（ばしょ）が わからないよ。', 'One player is the spy. The spy doesn’t know the place.'],
      [G('point'), '👉', 'しつもんしあって、だれが スパイか 見つけよう！', 'Ask questions and find the spy!']],
    demo: [{ img: IMG.spy('zoo'), e: '🦁', who: '🧑‍🏫', en: 'The secret place is the zoo!', ja: 'ひみつの 場所は どうぶつえん！' },
      { img: IMG.spy('spy'), e: '🕵️', who: '🧑‍🏫', en: 'But the spy doesn’t know!', ja: 'でも スパイは しらないよ！' },
      { img: G('talk'), e: '🗣️', who: 'A', en: 'What can you see there?', ja: 'そこで 何が 見える？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'Hmm… I can see noodles!', ja: 'えっと…ラーメンが 見える！' },
      { img: G('point'), e: '👉', who: 'C', en: 'Noodles? I think you are the spy!', ja: 'ラーメン？ きみが スパイだ！' },
      { img: IMG.spy('zoo'), e: '🦁', who: '🧑‍🏫', en: 'Yes! It’s the zoo. Spy caught!', ja: 'せいかい！どうぶつえんでした。スパイ みつけた！' }],
  },
  secretnum: {
    steps: [[IMG.secretnum('secret'), '🙈', '1人が ひみつの かずを こっそり きめるよ。', 'One player secretly chooses a number.'],
      [IMG.secretnum('higher'), '⬆️', 'みんなが「Is it …?」ときいて、「Higher! / Lower!」で ヒント！', 'Ask “Is it …?” and hear “Higher!” or “Lower!”'],
      [IMG.secretnum('bingo'), '🎉', 'あたったら、その かずが なぜ とくべつか おしえてね！', 'When someone gets it, tell why the number is special.']],
    demo: [{ img: IMG.secretnum('secret'), e: '🙈', who: '🧑‍🏫', en: 'Pick a secret number!', ja: 'ひみつの かずを きめよう！' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Is it twelve?', ja: '12 かな？' },
      { img: IMG.secretnum('higher'), e: '⬆️', who: 'B', en: 'No. Higher!', ja: 'ちがうよ。もっと 大きいよ！' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Is it fifteen?', ja: '15 かな？' },
      { img: IMG.secretnum('bingo'), e: '🎉', who: 'B', en: 'Yes! My lucky number is fifteen.', ja: 'あたり！ラッキーナンバーは 15 だよ。' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'My birthday is May 15th!', ja: 'たんじょうびが 5月15日なんだ！' }],
  },
  twin: {
    steps: [[IMG.twin('code'), '🃏', 'AかBを 5回えらんで、ひみつの コードを かこう。', 'Choose A or B five times and write your code.'],
      [G('talk'), '🗣️', 'あるいて 友だちに「Which do you like, A or B?」と きこう。', 'Walk and ask “Which do you like, A or B?”'],
      [IMG.twin('twins'), '👯', 'おなじ コードの人を 見つけたら ふたご！ハイタッチ！', 'Same code = twins! High-five!']],
    demo: [{ img: IMG.twin('code'), e: '🃏', who: '🧑‍🏫', en: 'Choose A or B five times. Keep it a secret!', ja: 'AかBを 5回えらんで、ひみつにしてね！' },
      { img: IMG.twin('cats'), e: '🐱', who: 'A', en: 'Which do you like, cats or dogs?', ja: 'ねこと いぬ、どっちが すき？' },
      { img: IMG.twin('cats'), e: '🐱', who: 'B', en: 'I like cats. How about you?', ja: 'ねこが すき。あなたは？' },
      { img: IMG.twin('summer'), e: '☀️', who: 'A', en: 'Me too! Which do you like, summer or winter?', ja: 'わたしも！なつと ふゆ、どっちが すき？' },
      { img: IMG.twin('summer'), e: '☀️', who: 'B', en: 'I like summer! All five are the same!', ja: 'なつが すき！5つ ぜんぶ おなじだ！' },
      { img: IMG.twin('twins'), e: '👯', who: 'A', en: 'We are twins! We both like cats and summer!', ja: 'わたしたち ふたご！2人とも ねこと なつが すき！' }],
  },
  spectrum: {
    steps: [[G('eyes'), '👀', 'しつもんを よく きこう。「Do you like …?」', 'Listen to the question.'],
      [IMG.spectrum('line'), '🌈', 'じぶんの ほんとうの こたえの ばしょに たとう！', 'Stand on the line where your true answer is.'],
      [G('talk'), '🗣️', 'ちかくの 友だちと「Why?」や「Me too!」で はなそう。', 'Ask a friend near you “Why?” or “Me too!”']],
    demo: [{ img: IMG.spectrum('line'), e: '🌈', who: '🧑‍🏫', en: 'Do you like soccer? Stand on the line!', ja: 'サッカーは すき？ せんの 上に たってね！' },
      { img: IMG.spectrum('love'), e: '😍', who: 'A', en: 'I love soccer!', ja: 'サッカー だいすき！' },
      { img: IMG.spectrum('no'), e: '🙅', who: 'B', en: 'I don’t like soccer.', ja: 'サッカーは すきじゃないよ。' },
      { img: IMG.spectrum('line'), e: '🌈', who: '🧑‍🏫', en: 'Now talk to a friend near you!', ja: 'ちかくの 友だちと はなしてみよう！' },
      { img: G('talk'), e: '🗣️', who: 'A', en: 'Why do you like soccer?', ja: 'どうして サッカーが すきなの？' },
      { img: G('win'), e: '🎉', who: 'C', en: 'It’s fun! I play every Sunday.', ja: 'たのしいから！まいしゅう 日よう日に するよ。' }],
  },
  feud: {
    steps: [[IMG.feud('stage'), '🏆', 'ふせて 手をあげて、ひみつの クラスアンケートを とろう。', 'Heads down, hands up for a secret class survey.'],
      [IMG.feud('buzzer'), '🔴', 'チームで そうだんして、トップ3を よそうしよう！', 'Teams guess the top 3 answers.'],
      [IMG.feud('strike'), '❌', '3回まちがえると、あいてチームに チャンス！', 'Three strikes, and the other team can steal!']],
    demo: [{ img: IMG.feud('stage'), e: '🏆', who: '🧑‍🏫', en: 'Heads down, hands up! What is the best school lunch?', ja: 'ふせて 手をあげて！いちばん すきな きゅうしょくは？' },
      { img: G('team'), e: '🤝', who: 'A', en: 'I think curry is number one!', ja: 'カレーが 1ばん だと おもうよ！' },
      { img: IMG.feud('buzzer'), e: '🔴', who: '🧑‍🏫', en: 'Number one: curry! Twelve points!', ja: '1ばんは カレー！12ポイント！' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'I think bread is in the top three!', ja: 'パンが トップ3に はいってると おもう！' },
      { img: IMG.feud('strike'), e: '❌', who: '🧑‍🏫', en: 'Ooh, strike one! Try again!', ja: 'おしい、ストライク1！もう1かい！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Great guesses! Team A wins!', ja: 'すごい よそう！Aチームの かち！' }],
  },
  strike: {
    steps: [[IMG.strike('envelope'), '✉️', 'チームで 1つ、ほんとうの ひみつを かみにかこう。', 'Each team writes one true secret about a member.'],
      [G('talk'), '🗣️', 'ほかの チームに「Do you like …?」と しつもんしよう。', 'Ask another team Yes/No questions.'],
      [IMG.strike('pins'), '🎳', 'ひみつを あてたら ストライク！ハートを けずろう！', 'Guess their secret = strike!']],
    demo: [{ img: IMG.strike('envelope'), e: '✉️', who: '🧑‍🏫', en: 'Write one true secret for your team!', ja: 'チームの ほんとうの ひみつを 1つ かこう！' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Team Two! Do you like cats?', ja: '2チーム！ねこは すき？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'No, we don’t!', ja: 'ちがうよ！はずれ！' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Team Two! Do you like dogs?', ja: '2チーム！いぬは すき？' },
      { img: IMG.strike('pins'), e: '🎳', who: 'B', en: 'Yes, we do! Oh no, strike!', ja: 'あたり！ストライク！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Nice strike! Next team’s turn!', ja: 'ナイスストライク！つぎの チーム！' }],
  },
  jsteal: {
    steps: [[G('talk'), '🗣️', 'ほかの チームの 人に えいごで しつもんしよう。', 'Ask a classmate from another team.'],
      [IMG.janken('report'), '📣', 'おなじ チームの 友だちが、こたえを クラスに ほうこく！', 'Your teammate reports the answer to the class.'],
      [IMG.janken('rock'), '✊', 'あってたら じゃんけん！かったら ポイントを うばえるよ！', 'Correct report = janken to steal points!']],
    demo: [{ img: G('talk'), e: '🗣️', who: 'A', en: 'What color do you like?', ja: 'なにいろが すき？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'I like blue!', ja: 'あおが すき！' },
      { img: IMG.janken('report'), e: '📣', who: 'C', en: 'Ken likes blue!', ja: 'ケンくんは あおが すきです！' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'That’s right! Janken, pon!', ja: 'せいかい！じゃんけん、ぽん！' },
      { img: IMG.janken('scissors'), e: '✌️', who: 'A', en: 'Scissors! We win!', ja: 'チョキ！かった！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Steal! Points for Team One!', ja: 'スティール！1チームに ポイント！' }],
  },
  island: {
    steps: [[IMG.island('island'), '🏝️', 'むじんとうに もっていく ものを 3つ えらぼう。', 'Choose 3 items to take to the desert island.'],
      [IMG.island('item-rope'), '🪢', 'なぜ えらんだか、えいごで せつめいしよう。', 'Tell the class why you chose each item.'],
      [IMG.island('twist-storm'), '⛈️', 'ハプニングカードが 出たら、アイテムの つかいかたを かんがえよう！', 'A twist happens! Invent a creative use for your item!']],
    demo: [{ img: IMG.island('island'), e: '🏝️', who: '🧑‍🏫', en: 'Choose three items for the desert island!', ja: 'むじんとうに もっていく ものを 3つ えらぼう！' },
      { img: IMG.island('item-frying-pan'), e: '🍳', who: 'A', en: 'We want a frying pan. We can cook with it.', ja: 'フライパンが ほしいよ。りょうり できるからね。' },
      { img: IMG.island('twist-storm'), e: '⛈️', who: '🧑‍🏫', en: 'Twist! A big storm is coming! What will you do?', ja: 'ハプニング！おおあらしが くるよ！どうする？' },
      { img: IMG.island('item-frying-pan'), e: '🍳', who: 'A', en: 'We can use the frying pan as a helmet!', ja: 'フライパンを ヘルメットに するよ！' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'Ha ha! Good idea!', ja: 'あはは！ナイスアイデア！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'One point for Group One!', ja: '1グループに 1ポイント！' }],
  },
  survey: {
    steps: [[IMG.survey('clipboard'), '📋', 'クラスのみんなに えいごで しつもんして かぞえよう。', 'Ask classmates and count their answers.'],
      [IMG.survey('chart'), '📊', 'グラフを 見て、なん人 いたか たしかめよう。', 'Look at the chart and check the numbers.'],
      [G('report'), '📣', 'すうじを つかって クラスに ほうこくしよう！', 'Report the results with numbers!']],
    demo: [{ img: IMG.survey('clipboard'), e: '📋', who: '🧑‍🏫', en: 'Ask five friends and count the answers!', ja: '友だち5人に きいて かぞえよう！' },
      { img: IMG.survey('clipboard'), e: '📋', who: 'A', en: 'Do you like apples?', ja: 'りんごは すき？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'Yes, I do!', ja: 'うん、すき！' },
      { img: IMG.survey('chart'), e: '📊', who: '🧑‍🏫', en: 'Look at the chart! Four friends said yes.', ja: 'グラフを 見て！4人が「すき」だよ。' },
      { img: G('report'), e: '📣', who: 'A', en: 'Four students like apples!', ja: '4人が りんごが すきです！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Great report!', ja: 'じょうずに ほうこく できたね！' }],
  },
  /* ---- Dec 9 2026 (Activities phase 7): six more ES activities ---- */
  mewo: {
    steps: [[`${CLAY}room.webp`, '🐱', 'かくす人が、みんなに 見えないように ミャオを かくすよ。', 'One student hides Mewo the cat.'],
      [G('hand'), '🙋', 'チームで じゅんばんに しつもん！「Is Mewo under the bed?」', 'Teams ask in turns.'],
      [G('win'), '🎉', '見つけたら ぜんぶ 言おう！「Mewo is under the bed!」', 'Found it? Say the whole sentence!']],
    demo: [{ img: `${CLAY}room.webp`, e: '🐱', who: '🧑‍🏫', en: 'Mewo is hiding. Where is Mewo?', ja: 'ミャオが かくれたよ。どこかな？' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Is Mewo on the desk?', ja: 'つくえの 上かな？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'No, it isn’t.', ja: 'ちがうよ。' },
      { img: G('hand'), e: '🙋', who: 'C', en: 'Is Mewo under the bed?', ja: 'ベッドの 下かな？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'Yes, it is!', ja: 'あたり！' },
      { img: G('win'), e: '🎉', who: 'C', en: 'Mewo is under the bed!', ja: 'ミャオは ベッドの 下！' }],
  },
  zoom: {
    steps: [[`${CLAY}zoom/elephant.webp`, '🔍', 'すごく アップの え。なにかな？', 'A picture, zoomed in very close.'],
      [G('hand'), '🙋', 'はい・いいえで こたえる しつもんを しよう。1つ しつもんすると すこし 見えるよ。', 'Ask Yes/No questions. Each question zooms out.'],
      [G('win'), '🎉', '「Is it a ___?」はやく あてると ポイントが おおい！', 'Guess early for more points!']],
    demo: [{ img: G('eyes'), e: '🔍', who: '🧑‍🏫', en: 'What’s this? Ask me questions!', ja: 'これ なあに？しつもんしてね！' },
      { img: G('hand'), e: '🙋', who: 'A', en: 'Is it an animal?', ja: 'どうぶつ？' },
      { img: G('talk'), e: '🗣️', who: '🧑‍🏫', en: 'Yes, it is.', ja: 'そうだよ。' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'Is it big?', ja: 'おおきい？' },
      { img: G('talk'), e: '🗣️', who: '🧑‍🏫', en: 'Yes, it’s very big.', ja: 'うん、とても おおきいよ。' },
      { img: `${CLAY}zoom/elephant.webp`, e: '🐘', who: 'A', en: 'Is it an elephant?', ja: 'ぞう かな？' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Yes! Team A gets three points!', ja: 'あたり！Aチームに 3ポイント！' }],
  },
  monster: {
    steps: [[`${CLAY}monsters/potato.webp`, '👾', 'カードを めくろう。はじめての モンスターなら、なまえを つけて 1文 言おう！', 'New monster? Give it a name and say one sentence.'],
      [G('team'), '👂', 'みんなは なまえを よく きいて おぼえよう。', 'Everyone listens and remembers.'],
      [G('win'), '🎉', 'また 出たら、さいしょに なまえを 言った人が カードを もらえるよ！', 'Seen it before? Shout its name first!']],
    demo: [{ img: `${CLAY}monsters/potato.webp`, e: '🥔', who: 'A', en: 'This is Potato Pete. He’s small and happy.', ja: 'これは ポテト・ピート。ちいさくて げんき。' },
      { img: `${CLAY}monsters/octopus.webp`, e: '🐙', who: 'B', en: 'This is Inky. She’s pink and funny.', ja: 'これは インキー。ピンクで おもしろい。' },
      { img: G('team'), e: '👀', who: '🧑‍🏫', en: 'Next card!', ja: 'つぎの カード！' },
      { img: `${CLAY}monsters/potato.webp`, e: '🥔', who: 'C', en: 'Potato Pete!', ja: 'ポテト・ピート！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Great memory! Take the cards!', ja: 'すごい きおくりょく！カードを どうぞ！' }],
  },
  orderup: {
    steps: [[`${CLAY}diner.webp`, '🤫', 'おきゃくさんは、こっそり ちゅうもんを えらぶよ。', 'The customer chooses an order in secret.'],
      [G('talk'), '🗣️', 'てんいんは きいて、おなじものを つくろう。「Anything else?」', 'The waiter listens and makes the same order.'],
      [`${CLAY}plate.webp`, '🍔', 'さいごに たしかめよう。ぴったりなら パーフェクト！', 'Check the plate. Perfect?']],
    demo: [{ img: `${CLAY}diner.webp`, e: '🧑‍🍳', who: 'A', en: 'Hello! What would you like?', ja: 'いらっしゃいませ！なにに しますか？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'A hamburger, please.', ja: 'ハンバーガーを ください。' },
      { img: G('talk'), e: '🗣️', who: 'A', en: 'Anything else?', ja: 'ほかには？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'Orange juice, please. That’s all.', ja: 'オレンジジュースを ください。いじょうです。' },
      { img: `${CLAY}plate.webp`, e: '🍔', who: 'A', en: 'Here you are!', ja: 'どうぞ！' },
      { img: G('win'), e: '🎉', who: 'B', en: 'Perfect! Thank you!', ja: 'ぴったり！ありがとう！' }],
  },
  dreamfriend: {
    steps: [[G('peek'), '🙈', 'せつめいする人だけが、ゆめの ともだちを こっそり 見るよ。', 'The describer peeks at a crazy friend.'],
      [G('talk'), '✏️', 'えいごを きいて、かみに えを かこう。しつもんも OK！', 'Everyone listens and draws. Ask questions!'],
      [G('win'), '🎉', 'こたえを 見て、いちばん にている えを えらぼう！', 'Reveal it. Whose drawing is closest?']],
    demo: [{ img: G('peek'), e: '🙈', who: 'A', en: 'My friend has three eyes.', ja: 'わたしの ともだちは 目が 3つ。' },
      { img: G('talk'), e: '✏️', who: 'A', en: 'He has long green hair.', ja: 'ながくて みどりの かみ。' },
      { img: G('hand'), e: '🙋', who: 'B', en: 'How many legs?', ja: 'あしは いくつ？' },
      { img: G('talk'), e: '🗣️', who: 'A', en: 'He has four legs.', ja: 'あしは 4ほん。' },
      { img: `${CLAY}monsters/cyclops.webp`, e: '👀', who: '🧑‍🏫', en: 'Let’s see! Show your drawings!', ja: 'こたえは これ！えを 見せて！' },
      { img: G('win'), e: '🎉', who: 'C', en: 'Mine has three eyes, too!', ja: 'ぼくのも 目が 3つ！' }],
  },
  speedtalk: {
    steps: [[G('talk'), '🗣️', 'ペアで しつもん！タイマーが なるまで はなそう。', 'Ask your partner until the timer rings.'],
      [G('pass'), '🔄', '「Switch partners!」で あたらしい ペアへ。', 'Switch partners!'],
      [G('report'), '📣', 'さいごに きいたことを クラスに ほうこく！', 'Tell the class what you learned.']],
    demo: [{ img: G('talk'), e: '⏱️', who: '🧑‍🏫', en: 'Question: What sport do you like? Go!', ja: 'しつもん：なんの スポーツが すき？スタート！' },
      { img: G('talk'), e: '🗣️', who: 'A', en: 'What sport do you like?', ja: 'なんの スポーツが すき？' },
      { img: G('talk'), e: '🗣️', who: 'B', en: 'I like soccer. How about you?', ja: 'サッカーが すき。あなたは？' },
      { img: G('pass'), e: '🔄', who: '🧑‍🏫', en: 'Switch partners!', ja: 'パートナー チェンジ！' },
      { img: G('report'), e: '📣', who: 'A', en: 'Ken likes soccer!', ja: 'ケンは サッカーが すき！' },
      { img: G('win'), e: '🎉', who: '🧑‍🏫', en: 'Great talking, everyone!', ja: 'みんな よく はなせたね！' }],
  },
};
GUIDES.survey2 = GUIDES.survey!;

/** the clay comic of one round */
export function SampleRound({ frames, onClose }: { frames: Frame[]; onClose: () => void }) {
  const [i, setI] = useState(0); const alive = useRef(true); const f = frames[Math.min(i, frames.length - 1)]!;
  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => {
    if (i >= frames.length) return;
    let gone = false; const t = window.setTimeout(() => { if (!gone && alive.current) setI(x => x + 1); }, 9000); /* never stuck */
    speakLine(f.say || f.en.replace(/^\([^)]*\)\s*/, ''), 1, { onEnd: () => { window.setTimeout(() => { if (!gone && alive.current) setI(x => Math.max(x, i + 1)); }, 900); } });
    return () => { gone = true; clearTimeout(t); };
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = i >= frames.length;
  return (
    <div className="ht-demo" role="dialog" aria-label="Sample round">
      <div className="ht-demo-card">
        <button className="ht-x" onClick={onClose} aria-label="Close">✕</button>
        <div className="ht-stage" key={i} onClick={() => { if (!done) { sfx.tick(); setI(x => x + 1); } }}>
          <ClayImg className="ht-big" src={f.img} e={f.e} />
          {!done && <div className={'ht-bubble ' + (f.who === '🧑‍🏫' ? 'tch' : 'kid')}><b>{f.who === '🧑‍🏫' ? '🧑‍🏫' : '🧒 ' + f.who}</b> {f.en}<small>{f.ja}</small></div>}
          {done && <div className="ht-bubble tch"><b>✨</b> Now you try! <small>やってみよう！</small></div>}
        </div>
        <div className="ht-dots">{frames.map((_, k) => <i key={k} className={k < i ? 'on' : k === i ? 'now' : ''} />)}</div>
        <div className="u-row">{done ? <><button className="u-btn" onClick={() => setI(0)}>🔁 Watch again</button><button className="u-btn u-main" onClick={onClose}>▶ Let’s play!</button></> : <button className="u-btn" onClick={() => setI(x => x + 1)}>⏭ Next</button>}</div>
      </div>
    </div>
  );
}

/** the three clay steps + the sample round button (ES grades open it the first time) */
export function HowTo({ id, grade }: { id: string; grade: number }) {
  const g = GUIDES[id]; const key = 'howto.' + id;
  const [open, setOpen] = useState(() => { if (grade > 6) return false; try { return !localStorage.getItem(key); } catch { return true; } });
  const [demo, setDemo] = useState(false);
  useEffect(() => { if (open) try { localStorage.setItem(key, '1'); } catch { /* private mode */ } }, [open, key]);
  if (!g) return null;
  return (
    <div className="ht">
      <div className="u-row"><button className="u-btn" onClick={() => setOpen(o => !o)}>{open ? '🔼 あそびかた をとじる' : '🧸 あそびかた (How to play)'}</button><button className="u-btn u-main" onClick={() => { setDemo(true); sfx.flip(); }}>▶ おためし (Sample round)</button></div>
      {open && <ol className="ht-steps">{g.steps.map(([img, e, ja, en], k) => <li key={k} className="ht-step"><span className="ht-n">{k + 1}</span><ClayImg className="ht-img" src={img} e={e} /><p className="ht-ja">{ja}</p><p className="ht-en">{en}</p></li>)}</ol>}
      {demo && <SampleRound frames={g.demo} onClose={() => setDemo(false)} />}
    </div>
  );
}
