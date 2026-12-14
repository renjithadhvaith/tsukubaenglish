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
import { EXTRA } from './howto-extra';

export type Step = [img: string, e: string, ja: string, en: string];
export type Frame = { img: string; e: string; who: string; en: string; ja: string; say?: string };
export type Guide = { steps: Step[]; demo: Frame[] };
const G = (n: string) => `${CLAY}guide/${n}.webp`;
/** phase 9 Flow clay pictures made for one activity's three steps (public/clayart/howto/<id>-<n>.webp) */
const H = (id: string, n: number) => `${CLAY}howto/${id}-${n}.webp`;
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
  /* ---- Dec 9 2026 (Activities phase 8): the last 13 activities ---- */
  spotdiff: {
    steps: [[H('spotdiff', 1), '🙈', 'AとBは じゅんばんに じぶんの へやだけを こっそり 見るよ。', 'A and B each peek at their own room.'],
      [H('spotdiff', 2), '🗣️', '「Do you have a cat?」「How many?」しつもんしあおう！', 'Ask and answer to find 3 differences.'],
      [`${CLAY}room.webp`, '🔍', 'ちがう マスを タップして、さいごに こたえあわせ！', 'Tap the different squares, then check!']],
    demo: [{ img: `${CLAY}room.webp`, e: '🏠', who: '🧑‍🏫', en: 'Find three differences! Ask your partner.', ja: '3つの ちがいを 見つけよう！' },
      { img: `${CLAY}zoom/cat.webp`, e: '🐱', who: 'A', en: 'Do you have a cat?', ja: 'ねこは いる？' },
      { img: H('spotdiff', 2), e: '🗣️', who: 'B', en: 'Yes, I do.', ja: 'うん、いるよ。' },
      { img: H('spotdiff', 2), e: '🔢', who: 'A', en: 'How many cats?', ja: 'ねこは なんびき？' },
      { img: `${CLAY}zoom/cat.webp`, e: '🐱', who: 'B', en: 'Two cats!', ja: '2ひき！' },
      { img: `${CLAY}room.webp`, e: '🎉', who: 'A', en: 'I have one cat! That’s a difference!', ja: 'ぼくは 1ぴき！ちがい 見つけた！' }],
  },
  builder: {
    steps: [[H('builder', 1), '🙈', '1人が じぶんの ほんとうの 文を こっそり つくるよ。', 'One student secretly builds a true sentence.'],
      [H('builder', 2), '🙋', 'みんなは「Can you …?」など しつもんして、ちがうものを けそう。', 'The class asks Yes/No questions to find it.'],
      [H('builder', 3), '🎉', 'あたったら ぜんぶの 文と、もうひとこと 言おう！', 'Reveal the sentence and add one more detail!']],
    demo: [{ img: H('builder', 1), e: '🙈', who: '🧑‍🏫', en: 'Everyone, close your eyes! B, build your secret sentence.', ja: 'みんな めを とじて！Bさん、ひみつの 文を つくろう。' },
      { img: H('builder', 2), e: '🙋', who: 'A', en: 'Can you cook?', ja: 'りょうり できる？' },
      { img: IMG.spectrum('cant'), e: '😅', who: 'B', en: 'No, I can’t.', ja: 'ううん、できないよ。' },
      { img: H('builder', 2), e: '🙋', who: 'C', en: 'Can you swim?', ja: 'およげる？' },
      { img: IMG.spectrum('can'), e: '💪', who: 'B', en: 'Yes! I can swim very well.', ja: 'あたり！とても じょうずに およげるよ。' },
      { img: H('builder', 3), e: '🎉', who: 'A', en: 'Cool! Let’s go swimming!', ja: 'すごい！いっしょに およごう！' }],
  },
  escape: {
    steps: [[H('escape', 1), '🗝️', 'ヒントカードは 1人1まいだけ こっそり 見て おぼえよう。', 'Each clue holder peeks at one clue and remembers it.'],
      [H('escape', 2), '🧠', 'えいごで ヒントを つたえあって、みんなで すいりしよう！', 'Share your clues in English and reason together.'],
      [H('escape', 3), '🔓', 'かぎを あわせたら アンロック！へやから だっしゅつ！', 'Match the lock and escape the room!']],
    demo: [{ img: `${CLAY}room.webp`, e: '🔒', who: '🧑‍🏫', en: 'You are locked in! The fruits are apples, bananas and grapes. Share your clues.', ja: 'とじこめられた！くだものは りんご、バナナ、ぶどう。ヒントを あわせよう。' },
      { img: H('escape', 1), e: '🗝️', who: 'A', en: 'What’s your clue?', ja: 'きみの ヒントは なに？' },
      { img: `${CLAY}zoom/apple.webp`, e: '🍎', who: 'B', en: 'Ken likes apples.', ja: 'ケンは りんごが すき。' },
      { img: `${CLAY}zoom/banana.webp`, e: '🍌', who: 'A', en: 'My clue says Mia doesn’t like bananas.', ja: 'わたしの ヒントは、ミアは バナナが すきじゃない。' },
      { img: H('escape', 2), e: '🧠', who: 'C', en: 'So Mia likes grapes! Let’s unlock it!', ja: 'じゃあ ミアは ぶどうだ！かぎを あけよう！' },
      { img: H('escape', 3), e: '🔓', who: '🧑‍🏫', en: 'Click! The door is open! You escaped!', ja: 'ガチャッ！ドアが あいた！だっしゅつ せいこう！' }],
  },
  hotline: {
    steps: [[H('hotline', 1), '🤫', 'そうだんする人だけが、ひみつの じょうけんを こっそり 見るよ。', 'Only the caller peeks at the secret condition.'],
      [H('hotline', 2), '☎️', 'みんなは「You can …」と アドバイス！だめなときは りゆうを 言おう。', 'Teams give advice; the caller explains why they refuse.'],
      [H('hotline', 3), '🎉', 'ぴったりの アドバイスを えらんで、ひみつも あてよう！', 'Accept the best advice and guess the secret!']],
    demo: [{ img: H('hotline', 1), e: '☎️', who: 'A', en: 'Hello! I’m late for school!', ja: 'もしもし！がっこうに おくれそう！' },
      { img: H('hotline', 2), e: '🙋', who: 'B', en: 'You can run!', ja: 'はしれば いいよ！' },
      { img: H('hotline', 3), e: '🙅', who: 'A', en: 'Sorry, I can’t. My leg hurts.', ja: 'ごめん、できないんだ。あしが いたいの。' },
      { img: H('hotline', 2), e: '🙋', who: 'C', en: 'Oh! Then you can take a bus!', ja: 'あ！じゃあ バスに のろう！' },
      { img: H('hotline', 3), e: '🎉', who: 'A', en: 'Great idea! Thank you!', ja: 'いい アイデア！ありがとう！' }],
  },
  psych: {
    steps: [[H('psych', 1), '🔮', 'しつもんを 見て、友だちが どれを えらぶか さいしょに よそうしよう。', 'First, predict your partner’s answer secretly.'],
      [H('psych', 2), '🗣️', '友だちに えいごで きいて、こたえを たしかめよう！', 'Ask your partner and check if you were right.'],
      [H('psych', 3), '✨', 'うらないの いみを あけて、クラスに ほうこくしよう！', 'Reveal the meanings and react together!']],
    demo: [{ img: H('psych', 1), e: '🔮', who: '🧑‍🏫', en: 'First, predict your partner’s answer!', ja: 'さいしょに 友だちの こたえを よそうしよう！' },
      { img: H('psych', 2), e: '🗣️', who: 'A', en: 'You see a door in the forest. What color do you want?', ja: 'もりに ドアが あるよ。なにいろが いい？' },
      { img: H('psych', 2), e: '🗣️', who: 'B', en: 'I want a blue door!', ja: 'あおい ドアが いい！' },
      { img: H('psych', 2), e: '🎯', who: 'A', en: 'I knew it! What does blue mean?', ja: 'やっぱり！あおは どんな いみ？' },
      { img: H('psych', 3), e: '✨', who: '🧑‍🏫', en: 'Blue means you are calm and kind!', ja: 'あおは やさしくて おだやか、だって！' }],
  },
  haunted: {
    steps: [['/haunted/start.webp', '🏚️', 'みんなで おばけやしきを たんけん！どちらへ いくか りゆうを 言おう。', 'Read the scene and give a reason for your choice.'],
      [`${CLAY}howto/haunted-vote.webp`, '🗳️', 'クラスで とうひょうして、おおい ほうの ドアへ すすもう！', 'Vote as a class to open a door.'],
      ['/haunted/end.webp', '👻', 'おばけに あったら ほんとうの こたえを 言って、たからを 見つけよう！', 'Answer the ghost truthfully and find the treasure!']],
    demo: [{ img: '/haunted/start.webp', e: '🏚️', who: '🧑‍🏫', en: 'Welcome to the haunted house! Which way?', ja: 'おばけやしきへ ようこそ！どっちへ いく？' },
      { img: '/haunted/hall.webp', e: '🕯️', who: 'A', en: 'Let’s go to the hall! I want to hear the music.', ja: 'ホールへ いこう！おんがくが ききたいな。' },
      { img: '/haunted/garden.webp', e: '🦉', who: 'B', en: 'Let’s go to the garden! The hall is scary.', ja: 'にわへ いこう！ホールは こわいよ。' },
      { img: '/haunted/zombie.webp', e: '👻', who: '🧑‍🏫', en: 'A ghost! What is your favorite food?', ja: 'おばけだ！「いちばん すきな たべものは？」' },
      { img: `${CLAY}howto/haunted-vote.webp`, e: '🗣️', who: 'A', en: 'I like curry and rice!', ja: 'カレーライスが すき！' },
      { img: '/haunted/end.webp', e: '🎉', who: '🧑‍🏫', en: 'The ghost smiles! You found the treasure!', ja: 'おばけが にっこり！たからを 見つけたよ！' }],
  },
  magicstick: {
    steps: [[H('magicstick', 1), '🪄', 'まほうの つえを まわそう。ストップした人が まほうつかい！', 'Pass the magic stick. Freeze = you are the Wizard!'],
      [H('magicstick', 2), '👉', 'がめんの ことばを つかって、友だちに しつもんしよう！', 'Use the word on screen to ask a classmate.'],
      [H('magicstick', 3), '🗣️', 'ぜんぶの 文で こたえたら、つぎの まほうつかいへ！', 'Answer in a full sentence, then take the stick!']],
    demo: [{ img: H('magicstick', 1), e: '🪄', who: '🧑‍🏫', en: 'Pass the magic stick! Three, two, one, freeze!', ja: 'まほうの つえを まわして！3、2、1、ストップ！' },
      { img: H('magicstick', 2), e: '✨', who: '🧑‍🏫', en: 'Question word: Where!', ja: 'しつもんの ことば：Where！' },
      { img: H('magicstick', 2), e: '👉', who: 'A', en: 'Ken! Where do you live?', ja: 'ケン！どこに すんでいるの？' },
      { img: H('magicstick', 2), e: '🗣️', who: 'B', en: 'I live near the park.', ja: 'こうえんの ちかくに すんでいるよ。' },
      { img: H('magicstick', 3), e: '🎉', who: '🧑‍🏫', en: 'Full sentence! Now Ken is the Wizard!', ja: 'バッチリ！つぎは ケンが まほうつかい！' }],
  },
  recrev: {
    steps: [[H('recrev', 1), '🎙️', '30びょうの スピーチを れんしゅうして、ろくおんしよう。', 'Practise and record your 30-second speech.'],
      [H('recrev', 2), '🎧', 'じぶんの 声を ききなおして、チェックリストを たしかめよう。', 'Replay your voice and tick the checklist.'],
      [H('recrev', 3), '🌟', 'もっと よくなる ところを なおして、もう1かい ろくおん！', 'Revise one thing and record again!']],
    demo: [{ img: H('recrev', 2), e: '🎙️', who: '🧑‍🏫', en: 'Press Record and speak for thirty seconds!', ja: 'ろくおんを おして 30びょう はなしてみよう！' },
      { img: H('recrev', 1), e: '🗣️', who: 'A', en: 'Hello! I like soccer. I play every Sunday.', ja: 'こんにちは！サッカーが すきです。まいしゅう 日よう日に します。' },
      { img: H('recrev', 2), e: '🎧', who: '🧑‍🏫', en: 'Now listen back! How was your voice?', ja: 'ききなおしてみよう！声は どうだった？' },
      { img: H('recrev', 2), e: '💡', who: 'A', en: 'I can speak a little louder and add one more sentence!', ja: 'もう少し おおきな声で、もう1文 たしてみよう！' },
      { img: H('recrev', 3), e: '🌟', who: '🧑‍🏫', en: 'Record again! Much clearer! Great job!', ja: 'もう1かい ろくおん！すごく はっきり きこえたよ！' }],
  },
  alibi: {
    steps: [[H('alibi', 1), '🕵️', '2人の ようぎしゃが、ろうかで おなじ アリバイを そうだんするよ。', 'Two suspects invent the same alibi together.'],
      [H('alibi', 2), '❓', '1人ずつ へやに よんで、みんなで かこけいの しつもん！', 'Question each suspect alone in the past tense.'],
      [H('alibi', 3), '⚖️', 'こたえを くらべて、ちがいが 3つ 以上なら ゆうざい！', 'Compare their answers: 3+ differences = guilty!']],
    demo: [{ img: H('alibi', 1), e: '🚨', who: '🧑‍🏫', en: 'Someone ate the cake! Detective A, ask the suspects.', ja: 'ケーキを たべたのは だれ？たんていAさん、しつもんして！' },
      { img: H('alibi', 2), e: '🙋', who: 'A', en: 'Where did you go yesterday?', ja: 'きのう どこへ いったの？' },
      { img: H('alibi', 2), e: '🗣️', who: 'B', en: 'We went to the park and ate ice cream.', ja: 'こうえんへ いって アイスを たべたよ。' },
      { img: H('alibi', 2), e: '🙋', who: 'A', en: 'Suspect B, what did you eat at the park?', ja: 'Bさん、こうえんで なにを たべたの？' },
      { img: H('alibi', 2), e: '🗣️', who: 'C', en: 'We ate pizza!', ja: 'ピザを たべたよ！' },
      { img: H('alibi', 2), e: '🚔', who: '🧑‍🏫', en: 'Ice cream and pizza! That’s different! Guilty!', ja: 'アイスと ピザ！ちがうぞ！ゆうざい！' }],
  },
  fortunately: {
    steps: [[H('fortunately', 1), '🍀', 'ラッキーチームと アンラッキーチームに わかれよう。', 'Split into Team Fortunately and Team Unfortunately.'],
      [H('fortunately', 2), '🃏', 'ことばカードを 1まい ひいて、つづく 文を つくろう！', 'Draw a word card and continue the story.'],
      [H('fortunately', 3), '🏁', 'ヒーローが ゴールに つけるかな？ さいごに ものがたりを ふりかえろう！', 'Can the hero reach the goal? Retell the story!']],
    demo: [{ img: `${CLAY}zoom/cat.webp`, e: '🐈', who: '🧑‍🏫', en: 'Can the brave cat get to the festival on time?', ja: 'ゆうかんな ねこは おまつりに まにあうかな？' },
      { img: `${CLAY}zoom/bicycle.webp`, e: '🍀', who: 'A', en: 'Fortunately, the cat found a bike!', ja: 'こううんなことに、ねこは じてんしゃを 見つけた！' },
      { img: IMG.weather('rainy'), e: '⛈️', who: 'B', en: 'Unfortunately, big rain started!', ja: 'ふこうなことに、おおあめが ふってきた！' },
      { img: `${CLAY}zoom/umbrella.webp`, e: '🍀', who: 'A', en: 'Fortunately, the cat had a yellow umbrella!', ja: 'こううんなことに、きいろい かさを もっていた！' },
      { img: H('fortunately', 3), e: '🏁', who: '🧑‍🏫', en: 'Hooray! The brave cat reached the festival!', ja: 'やったー！ねこは おまつりに ついたよ！' }],
  },
  fsw: {
    steps: [[H('fsw', 1), '📋', 'シートの マスに あう 友だちを さがして あるきまわろう。', 'Walk around and ask classmates to fill each box.'],
      [H('fsw', 2), '🗣️', '「Yes!」なら なまえを かいて、もう1つ しつもんしよう！', 'Write their name and ask one follow-up question.'],
      [H('fsw', 3), '📣', 'さいごに 見つけた 友だちの ことを クラスに ほうこく！', 'Report one classmate to the class!']],
    demo: [{ img: H('fsw', 1), e: '📋', who: '🧑‍🏫', en: 'Walk around and find a classmate for each box!', ja: 'あるきまわって マスに あう 友だちを 見つけよう！' },
      { img: H('fsw', 2), e: '🗣️', who: 'A', en: 'Have you ever climbed Mount Tsukuba?', ja: 'つくば山に のぼったことは ある？' },
      { img: H('fsw', 2), e: '🗣️', who: 'B', en: 'Yes, I have! I went last spring.', ja: 'うん、あるよ！きょねんの はるに いったんだ。' },
      { img: H('fsw', 2), e: '🗣️', who: 'A', en: 'Really? How was it?', ja: 'ほんとう？どうだった？' },
      { img: H('fsw', 2), e: '🗣️', who: 'B', en: 'It was beautiful!', ja: 'とても きれいだったよ！' },
      { img: H('fsw', 3), e: '📣', who: 'A', en: 'Ken has climbed Mount Tsukuba. He went last spring!', ja: 'ケンは つくば山に のぼったことが あります！' },
      { img: H('fsw', 3), e: '🎉', who: '🧑‍🏫', en: 'Great follow-up and report!', ja: 'いい しつもんと ほうこくだね！' }],
  },
  opinion: {
    steps: [[H('opinion', 1), '🗳️', 'じぶんの いけんと りゆうを かんがえて、さいしょの とうひょう！', 'Choose your opinion and vote first.'],
      [H('opinion', 2), '💬', 'えいごで りゆうを はっぴょうして、みんなの いけんを きこう。', 'Share reasons in English and listen to others.'],
      [H('opinion', 3), '🔁', 'もう1かい とうひょう！かんがえが かわった人は なぜかな？', 'Vote again! Did anyone change their mind?']],
    demo: [{ img: H('opinion', 1), e: '🗳️', who: '🧑‍🏫', en: 'Which is better, summer or winter? Vote now!', ja: 'なつと ふゆ、どっちが いい？とうひょうしよう！' },
      { img: IMG.twin('summer'), e: '☀️', who: 'A', en: 'I think summer is better because we can swim.', ja: 'およげるから、なつの ほうが いいと おもうよ。' },
      { img: IMG.twin('winter'), e: '⛄', who: 'B', en: 'That’s a good point, but winter has snow and hot pot!', ja: 'なるほど、でも ふゆは ゆきも おなべも あるよ！' },
      { img: H('opinion', 2), e: '🔁', who: 'C', en: 'I changed my mind! I vote for winter now.', ja: 'かんがえが かわった！ふゆに いれるよ。' },
      { img: H('opinion', 3), e: '🎉', who: '🧑‍🏫', en: 'Great reasons! Winter wins our class vote!', ja: 'いい りゆうが たくさん！クラスの けっていは ふゆ！' }],
  },
  claydiner: {
    steps: [[H('claydiner', 1), '🗣️', 'お客さんの ふきだしを 見て、英語で 注文しよう。', 'Look at the bubble and order: “I’d like …, please.”'],
      [H('claydiner', 2), '🍜', 'メニューの 料理を タップ。カウンターに とんでいくよ！', 'Tap the dishes on the menu. They fly to the counter!'],
      [H('claydiner', 3), '💴', '「How much is it?」 ねだんを 足して えらぼう。', '“How much is it?” Add the prices and choose.']],
    demo: [{ img: H('claydiner', 1), e: '🐰', who: '🧑‍🍳', en: 'Hello! What would you like?', ja: 'いらっしゃい！ 何に しますか？' },
      { img: H('claydiner', 1), e: '🍜', who: 'A', en: 'I’d like ramen and green tea, please.', ja: 'ラーメンと 緑茶を ください。' },
      { img: H('claydiner', 2), e: '🍵', who: '🧑‍🍳', en: 'Here you are.', ja: 'はい、どうぞ。' },
      { img: H('claydiner', 2), e: '💴', who: 'A', en: 'How much is it?', ja: 'いくらですか？' },
      { img: H('claydiner', 3), e: '🧮', who: 'B', en: 'It’s 630 yen.', ja: '630円です。' },
      { img: H('claydiner', 3), e: '😋', who: 'A', en: 'Thank you! It’s delicious!', ja: 'ありがとう！ おいしい！' }],
  },
  moviedir: {
    steps: [[H('moviedir', 1), '🧒', 'キャストを えらぼう。かみがたと 服も かえられるよ。', 'Choose your cast: hair and clothes too.'],
      [H('moviedir', 2), '🏯', '写真・食べ物を ドラッグ。4つの 文で シーンが できる！', 'Drag in places and food. Four lines make four scenes.'],
      [H('moviedir', 3), '🎬', '自分の 声で 録音して、上映会！', 'Record your voice, then the premiere!']],
    demo: [{ img: H('moviedir', 1), e: '🧒', who: 'A', en: 'Who is in your movie?', ja: '映画に だれが 出る？' },
      { img: H('moviedir', 2), e: '🏯', who: 'B', en: 'My best memory is our school trip.', ja: '修学旅行です。' },
      { img: H('moviedir', 2), e: '🦌', who: 'B', en: 'We went to Nara.', ja: '奈良へ 行ったよ。' },
      { img: H('moviedir', 2), e: '🍡', who: 'B', en: 'We ate dango and yatsuhashi.', ja: 'だんごと 八つ橋を 食べたよ。' },
      { img: H('moviedir', 3), e: '😍', who: 'B', en: 'It was beautiful.', ja: 'きれいだった！' },
      { img: H('moviedir', 3), e: '🎬', who: 'A', en: 'Lights, camera, action!', ja: 'さあ、上映会！' }],
  },
  memalbum: {
    steps: [[H('memalbum', 1), '📸', '「What’s your best memory?」 思い出を えらぼう。', '“What’s your best memory?” Choose a memory.'],
      [H('memalbum', 2), '🎌', '何を した？ どうだった？ 答えると ページが できるよ。', 'What did you do? How was it? Your answers fill the page.'],
      [H('memalbum', 3), '🎤', 'アルバムが スピーチに なる！ いっしょに 読もう。', 'Your album becomes a speech. Read it together!']],
    demo: [{ img: H('memalbum', 1), e: '📸', who: 'A', en: 'What’s your best memory?', ja: 'さいこうの 思い出は？' },
      { img: H('memalbum', 2), e: '🏯', who: 'B', en: 'My best memory is our school trip.', ja: '修学旅行です。' },
      { img: H('memalbum', 2), e: '🦌', who: 'A', en: 'What did you do?', ja: '何を したの？' },
      { img: H('memalbum', 2), e: '🦌', who: 'B', en: 'We saw deer in Nara.', ja: '奈良で シカを 見たよ。' },
      { img: H('memalbum', 3), e: '🤩', who: 'A', en: 'How was it?', ja: 'どうだった？' },
      { img: H('memalbum', 3), e: '🤩', who: 'B', en: 'It was fantastic.', ja: 'すばらしかった！' }],
  },
  oceanchain: {
    steps: [[H('oceanchain', 1), '🗣️', '「What do sea turtles eat?」 英語で 答えよう。', '“What do sea turtles eat?” Say the sentence together.'],
      [H('oceanchain', 2), '🫧', 'あわの 線で つなぐと、海の ピラミッドが できるよ！', 'Drag the bubble-string (or tap) to build the ocean pyramid!'],
      [H('oceanchain', 3), '♻️', 'プラスチックぶくろを キャッチ！4Rsを えらんで 海を まもろう。', 'Catch the plastic bag and pick from the 4Rs to save the sea!']],
    demo: [{ img: H('oceanchain', 1), e: '🐢', who: '🤿', en: 'Sea turtles live in the sea. What do sea turtles eat?', ja: 'ウミガメは 海に 住んでいるよ。何を 食べるかな？' },
      { img: H('oceanchain', 2), e: '🪼', who: 'A', en: 'Sea turtles eat jellyfish.', ja: 'ウミガメは クラゲを 食べるよ。' },
      { img: H('oceanchain', 3), e: '🛍️', who: '🤿', en: 'Wait! Is it a jellyfish?', ja: 'まって！ クラゲ かな？' },
      { img: H('oceanchain', 3), e: '🚫', who: 'B', en: 'No! It’s plastic!', ja: 'ちがう！ プラスチックだ！' },
      { img: H('oceanchain', 3), e: '♻️', who: 'A', en: 'We can start from the 4Rs. We can reuse bags.', ja: '4Rsから はじめよう。バッグを くりかえし 使おう。' }],
  },
  flowerpark: {
    steps: [[H('flowerpark', 1), '🔍', 'かんばんの 文に まちがいが 1つ。タップしよう（たりない時は すきま）。', 'One mistake on the sign: tap it (or the gap where a word is missing).'],
      [H('flowerpark', 2), '🌱', 'ただしい たねを えらぶと、ねっこから 花が さくよ！', 'Choose the right seed and a flower grows from its roots!'],
      [H('flowerpark', 3), '🌙', 'さいごは ホタルの よるの にわ。なおした 文を みんなで 読もう。', 'At the end, fireflies light the night garden. Read the fixed sentences together.']],
    demo: [{ img: H('flowerpark', 1), e: '⚾', who: 'A', en: 'I can baseball. Something is missing!', ja: 'なにかが たりないね！' },
      { img: H('flowerpark', 2), e: '🌱', who: 'B', en: 'I can play baseball.', ja: 'やきゅうが できます。' },
      { img: H('flowerpark', 2), e: '🎾', who: 'A', en: 'She plays tennis every day.', ja: 'かのじょは まいにち テニスを します。' },
      { img: H('flowerpark', 3), e: '🌙', who: 'B', en: 'Our garden is blooming!', ja: 'にわの 花が さいたね！' }],
  },
  clocktower: {
    steps: [[H('clocktower', 1), '🕰️', 'ねこの トケイが とけいを うごかすよ。「What time is it?」', 'Tokei the cat turns the clock: “What time is it?”'],
      [H('clocktower', 2), '🍳', 'みんなで えいごで いってから こたえを タップ！ハナが つぎの ばしょへ。', 'Say it together, then tap the answer. Hana goes to her next place!'],
      [H('clocktower', 3), '🌙', 'ゆうがたから よるへ そらが かわる！リボンで 1にちを きこう。', 'Watch the sky turn to starry night, then play the day ribbon!']],
    demo: [{ img: H('clocktower', 1), e: '🐱', who: 'A', en: 'What time is it?', ja: 'なんじ ですか？' },
      { img: H('clocktower', 2), e: '🍳', who: 'B', en: 'It’s seven o’clock. It’s breakfast time!', ja: '7じ だよ。あさごはんの じかん！' },
      { img: H('clocktower', 2), e: '🎒', who: 'A', en: 'It’s eight o’clock. It’s time to go!', ja: '8じ だよ。がっこうへ いく じかん！' },
      { img: H('clocktower', 3), e: '🌙', who: 'B', en: 'It’s nine o’clock. It’s bedtime!', ja: '9じ だよ。ねる じかん！' }],
  },
  shapes: {
    steps: [[H('shapes', 1), '🗣️', 'いろと かたちを 英語で たのもう。「A red triangle, please.」', 'Ask: “A red triangle, please.” Tap the colour, then the shape.'],
      [H('shapes', 2), '🧩', 'ねんどプレスが かたちを 作って、絵に とんでいくよ！', 'The clay press makes it, and it flies into the picture!'],
      [H('shapes', 3), '🎁', 'かぞえたら、じぶんの 絵を 作って プレゼント！「This is for you.」', 'Count the shapes, then make your own picture and give it!']],
    demo: [{ img: H('shapes', 1), e: '🏠', who: '🧑‍🏫', en: 'Let’s make a house!', ja: 'いえを 作ろう！' },
      { img: H('shapes', 1), e: '🔺', who: 'A', en: 'A red triangle, please.', ja: 'あかい さんかくを ください。' },
      { img: H('shapes', 2), e: '🧩', who: '🧑‍🏫', en: 'Here you are!', ja: 'はい、どうぞ！' },
      { img: H('shapes', 2), e: '🟨', who: 'B', en: 'A yellow square, please.', ja: 'きいろい しかくを ください。' },
      { img: H('shapes', 2), e: '🔢', who: '🧑‍🏫', en: 'How many squares?', ja: 'しかくは いくつ？' },
      { img: H('shapes', 3), e: '3️⃣', who: 'A', en: 'Three squares!', ja: '3つ！' },
      { img: H('shapes', 3), e: '🎁', who: 'B', en: 'This is for you!', ja: 'これ、あなたに あげる！' }],
  },
  hotseat: {
    steps: [[H('hotseat', 1), '🔥', '1人が ホットシートに すわって、みんなからの しつもんに こたえるよ。', 'One classmate sits in the hot seat.'],
      [H('hotseat', 2), '🎯', 'チームは ミッションの ぶんけいで しつもんして ポイントを とろう！', 'Teams ask mission questions to score points.'],
      [H('hotseat', 3), '💡', '「Why?」「When?」の ついかしつもんで ボーナスポイント！', 'Ask a follow-up question for a bonus point!']],
    demo: [{ img: H('hotseat', 1), e: '🔥', who: '🧑‍🏫', en: 'Yui is in the hot seat! Two minutes, go!', ja: 'ユイが ホットシート！2ふんかん、スタート！' },
      { img: H('hotseat', 2), e: '🙋', who: 'A', en: 'What are you going to do this weekend?', ja: 'こんしゅうまつ、なにを する よてい？' },
      { img: H('hotseat', 2), e: '🗣️', who: 'B', en: 'I’m going to visit Tokyo.', ja: 'とうきょうへ いく よていだよ。' },
      { img: H('hotseat', 2), e: '💡', who: 'A', en: 'Really? Who are you going with?', ja: 'ほんとう？だれと いくの？' },
      { img: H('hotseat', 2), e: '🗣️', who: 'B', en: 'I’m going with my family!', ja: 'かぞくと いくよ！' },
      { img: H('hotseat', 3), e: '🎉', who: '🧑‍🏫', en: 'Bonus point for the follow-up! Nice listening!', ja: 'ついかしつもんで ボーナスポイント！よく きいたね！' }],
  },
};
GUIDES['survey2'] = GUIDES['survey']!;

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

/** ⛶ Full screen for the class TV (9 Dec 2026): the same switch as the game bar's ⛶ (games/appmode.tsx), shown next to the
    guide so teachers find it; the game bar's Fit then grows the activity to fill the screen. */
export function FullBtn() {
  const [fs, setFs] = useState(() => typeof document !== 'undefined' && !!document.fullscreenElement);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement); document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h); }, []);
  const ok = typeof document !== 'undefined' && !!(document.documentElement.requestFullscreen || (document.documentElement as any).webkitRequestFullscreen);
  if (!ok) return null;
  const go = () => {
    const b = document.querySelector('#ua-playbar [data-a="full"]') as HTMLButtonElement | null;
    if (b) { b.click(); return; }
    try { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen(); } catch { /* needs a tap */ }
  };
  return <button className={'u-btn' + (fs ? ' on' : '')} onClick={go} title="Full screen for the class TV">{fs ? '🗗 Leave full screen' : '⛶ Full screen'}</button>;
}

/** the three clay steps + the sample round button (ES grades open it the first time) */
export function HowTo({ id, grade }: { id: string; grade: number }) {
  const g = GUIDES[id]; const key = 'howto.' + id;
  const [open, setOpen] = useState(() => { if (grade > 6) return false; try { return !localStorage.getItem(key); } catch { return true; } });
  const [demo, setDemo] = useState(false); const [pane, setPane] = useState<'' | 'say' | 'tch'>('');
  useEffect(() => { if (open) try { localStorage.setItem(key, '1'); } catch { /* private mode */ } }, [open, key]);
  if (!g) return null; const x = EXTRA[id];
  const tog = (p: 'say' | 'tch') => { sfx.tick(); setPane(v => v === p ? '' : p); };
  return (
    <div className="ht">
      <div className="u-row"><button className="u-btn" onClick={() => setOpen(o => !o)}>{open ? '🔼 あそびかた をとじる' : '🧸 あそびかた (How to play)'}</button><button className="u-btn u-main" onClick={() => { setDemo(true); sfx.flip(); }}>▶ おためし (Sample round)</button>
        <FullBtn />
        {x && <><button className={'u-btn' + (pane === 'say' ? ' on' : '')} onClick={() => tog('say')}>💬 つかう えいご</button><button className={'u-btn' + (pane === 'tch' ? ' on' : '')} onClick={() => tog('tch')}>📘 先生メモ (Teacher notes)</button></>}</div>
      {open && <ol className="ht-steps">{g.steps.map(([img, e, ja, en], k) => <li key={k} className="ht-step"><span className="ht-n">{k + 1}</span><ClayImg className="ht-img" src={img} e={e} /><p className="ht-ja">{ja}</p><p className="ht-en">{en}</p></li>)}</ol>}
      {x && pane === 'say' && <div className="ht-say" aria-label="Useful English"><p className="ht-cap">💬 タップすると 声が きこえるよ。まねして 言ってみよう！ <small>Tap to hear, then say it.</small></p>
        {x.say.map(([en, ja]) => <button key={en} className="ht-phrase" onClick={() => { sfx.tick(); speakLine(en, 1); }}><b>🔊 {en}</b><small>{ja}</small></button>)}</div>}
      {x && pane === 'tch' && <div className="ht-tch" aria-label="Teacher notes">
        <div className="ht-meta"><span>⏱ {x.time}</span><span>👥 {x.size}</span></div>
        <p className="ht-prep"><b>じゅんび Prep:</b> {x.prep[0]}<small>{x.prep[1]}</small></p>
        <h4>🧭 すすめかた Flow</h4><ol className="ht-flow">{x.flow.map(([en, ja]) => <li key={en}>{en}<small>{ja}</small></li>)}</ol>
        <h4>🤝 サポート Support</h4><ul className="ht-help">{x.help.map(([en, ja]) => <li key={en}>{en}<small>{ja}</small></li>)}</ul>
        <p className="ht-up"><b>🚀 レベルアップ:</b> {x.up[0]}<small>{x.up[1]}</small></p></div>}
      {demo && <SampleRound frames={g.demo} onClose={() => setDemo(false)} />}
    </div>
  );
}
