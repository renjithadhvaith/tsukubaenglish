/* 🪐 Tsunagi's Planet — Enjoy Communication comics + card makers (2026-11-14).
   Tap the SUN on the home island → fly to Planet Kizuna (きずな星, Tsunagi's home planet) → his house → his room →
   his treasure chest → two albums: 🟧 Grade 5 (Planet Kizuna Album: Tsunagi + the aliens Zib, Pip and Blorp at Star
   School) and 🟦 Grade 6 (Earth Album: Tsunagi visits Mr. Fox's Forest School by Mount Tsukuba, with Tora, Pan,
   Kiki, Momo and Cam). Every unit = one 4-panel comic that models that unit's Enjoy Communication task
   (New Horizon Elementary 5 / 6), then a card maker: drag the unit's words into the blanks, compare with
   Tsunagi's sample card, show it to friends, download it.
   Rules (same as the other data files): every sentence uses the unit's target language at the grade's level; the
   card's sentence frames are the textbook's model sentences; chips are the unit's nouns and adjectives (plus the few
   other words a frame needs: directions, times, frequency words, actions). */

export type Who = 'tsu' | 'zib' | 'pip' | 'blorp' | 'fox' | 'tora' | 'pan' | 'kiki' | 'momo' | 'cam' | 'nar';
export type Mood = 'smile' | 'talk' | 'wave' | 'happy' | 'think' | 'surprised' | 'point' | 'sleepy' | 'spicy' | 'cheer' | 'sad';
export type Bg = 'k-class' | 'k-party' | 'k-gym' | 'k-town' | 'k-park' | 'k-cafe' | 'k-stage' | 'f-class' | 'f-forest' | 'f-beach' | 'f-stage';
export type Prop = 'card' | 'cake' | 'gift' | 'cap' | 'shuttle' | 'ball' | 'eel' | 'curry' | 'tea' | 'coin' | 'photo' | 'badge' | 'pillow'
  | 'bamboo' | 'dog' | 'tshirt' | 'turtle' | 'bag' | 'ecobag' | 'deer' | 'map' | 'clock' | 'heart' | 'star' | 'sign-park' | 'sign-ufo' | 'snow';
export type Cast = { who: Exclude<Who, 'nar'>; x: number; mood?: Mood; flip?: boolean; hold?: Prop; cap?: boolean };
export type Line = { who: Who; en: string; ja: string };
export type Panel = { bg: Bg; cast: Cast[]; lines: Line[]; props?: { k: Prop; x: number; y: number; s?: number }[] };

export type ChipKind = 'noun' | 'adj' | 'more';
export type Word = { w: string; e: string; ja: string };
export type ChipGroup = { id: string; kind: ChipKind; label: string; ja: string; words: Word[] };
/** a card line: plain text, a slot ({ s }), the typed name ({ name: true }), or "a/an" chosen by the slot after it ({ a }) */
export type Tok = string | { s: string } | { name: true } | { a: string };
export type Slot = { id: string; hint: string; accept?: string[]; pick?: string[] };
export type Card = {
  title: string; titleJa: string; icon: string; color: string;
  nameLabel: string; nameJa: string;
  lines: Tok[][]; slots: Slot[];
  sample: { name: string; fill: Record<string, string> };
  pic: string; pic2?: string; map?: boolean;
  /** the word whose picture goes on the album photo (Tsunagi's chest), when sample.fill[pic] would repeat another unit's photo */
  cover?: string;
  chips: ChipGroup[];
  /** how to use the card with a friend (the textbook's flow: greeting → the card → closing) */
  talk: { start: string; end: string; ask: string };
};
export type Unit = { id: string; grade: 5 | 6; n: number; title: string; goalJa: string; comic: { title: string; titleJa: string; panels: Panel[] }; card: Card };

const W = (w: string, e: string, ja: string): Word => ({ w, e, ja });

/* ---------- shared word banks ---------- */
const SUBJECTS: ChipGroup = { id: 'subject', kind: 'noun', label: 'Subjects', ja: '教科', words: [
  W('P.E.', '🤸', '体育'), W('math', '🔢', '算数'), W('science', '🔬', '理科'), W('music', '🎵', '音楽'), W('art', '🎨', '図画工作'),
  W('English', '🔤', '英語'), W('Japanese', '📖', '国語'), W('social studies', '🗺️', '社会'), W('home economics', '🍳', '家庭科'), W('calligraphy', '🖌️', '書写')] };
const SPORTS: ChipGroup = { id: 'sport', kind: 'noun', label: 'Sports', ja: 'スポーツ', words: [
  W('dodgeball', '🤾', 'ドッジボール'), W('soccer', '⚽', 'サッカー'), W('baseball', '⚾', '野球'), W('basketball', '🏀', 'バスケットボール'),
  W('tennis', '🎾', 'テニス'), W('volleyball', '🏐', 'バレーボール'), W('table tennis', '🏓', '卓球'), W('badminton', '🏸', 'バドミントン'),
  W('swimming', '🏊', '水泳'), W('kendo', '🥋', '剣道')] };
const COLORS: ChipGroup = { id: 'color', kind: 'adj', label: 'Colors', ja: '色', words: [
  W('blue', '🔵', '青'), W('red', '🔴', '赤'), W('green', '🟢', '緑'), W('yellow', '🟡', '黄色'), W('pink', '🩷', 'ピンク'),
  W('purple', '🟣', 'むらさき'), W('orange', '🟠', 'オレンジ'), W('black', '⚫', '黒'), W('white', '⚪', '白')] };
const FAMILY: ChipGroup = { id: 'family', kind: 'noun', label: 'People', ja: '人', words: [
  W('mother', '👩', '母'), W('father', '👨', '父'), W('grandmother', '👵', '祖母'), W('grandfather', '👴', '祖父'),
  W('sister', '👧', '姉・妹'), W('brother', '👦', '兄・弟'), W('friend', '🧑‍🤝‍🧑', '友達'), W('cousin', '🧒', 'いとこ'), W('aunt', '👩‍🦱', 'おば'), W('uncle', '👨‍🦱', 'おじ')] };
const COUNTRIES: Word[] = [
  W('France', '🇫🇷🥐', 'フランス'), W('Italy', '🇮🇹🍕', 'イタリア'), W('America', '🇺🇸🗽', 'アメリカ'), W('Australia', '🇦🇺🐨', 'オーストラリア'),
  W('Brazil', '🇧🇷⚽', 'ブラジル'), W('Egypt', '🇪🇬🐪', 'エジプト'), W('India', '🇮🇳🍛', 'インド'), W('China', '🇨🇳🐼', '中国'),
  W('Korea', '🇰🇷🥢', '韓国'), W('Canada', '🇨🇦🍁', 'カナダ'), W('Spain', '🇪🇸💃', 'スペイン'), W('the U.K.', '🇬🇧💂', 'イギリス'),
  W('Kenya', '🇰🇪🦒', 'ケニア'), W('Germany', '🇩🇪🥨', 'ドイツ')];

const TIMES_AM = ['5 a.m.', '5:30 a.m.', '6 a.m.', '6:30 a.m.', '7 a.m.', '7:30 a.m.', '8 a.m.', '9 a.m.', '9:30 a.m.', '10 a.m.', '11 a.m.'];
const TIMES_PM = ['12 p.m.', '1 p.m.', '3 p.m.', '4 p.m.', '4:30 p.m.', '5 p.m.', '6 p.m.', '7 p.m.', '7:30 p.m.', '8 p.m.', '8:30 p.m.', '9 p.m.', '9:30 p.m.', '10 p.m.'];
const DATES = Array.from({ length: 31 }, (_, i) => { const d = i + 1; const s = d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th'; return d + s; });

export const UNITS: Unit[] = [
  /* =========================== GRADE 5 · Planet Kizuna Album =========================== */
  {
    id: 'g5u1', grade: 5, n: 1, title: 'Hello, friends!', goalJa: '名前や好きなものを伝え合って、おたがいを知ろう。',
    comic: { title: 'Seven Letters, Three Eyes', titleJa: '7文字と3つの目', panels: [
      { bg: 'k-class', cast: [{ who: 'tsu', x: 110, mood: 'wave' }, { who: 'zib', x: 290, mood: 'talk', flip: true }], lines: [
        { who: 'tsu', en: 'Hello! I’m Tsunagi.', ja: 'こんにちは！ぼくはツナギ。' },
        { who: 'zib', en: 'Hi! I’m Zib. How do you spell your name?', ja: 'やあ！ぼくはジブ。名前はどうつづるの？' }] },
      { bg: 'k-class', cast: [{ who: 'tsu', x: 100, mood: 'point' }, { who: 'pip', x: 290, mood: 'surprised', flip: true }], props: [{ k: 'star', x: 200, y: 120, s: 0.8 }], lines: [
        { who: 'tsu', en: 'T-S-U-N-A-G-I. Tsunagi.', ja: 'T-S-U-N-A-G-I。ツナギだよ。' },
        { who: 'pip', en: 'Wow! I can see seven letters with my three eyes!', ja: 'わあ！3つの目で7文字が見えるよ！' }] },
      { bg: 'k-class', cast: [{ who: 'zib', x: 110, mood: 'talk' }, { who: 'tsu', x: 290, mood: 'happy' }], lines: [
        { who: 'zib', en: 'What subject do you like?', ja: '何の教科が好き？' },
        { who: 'tsu', en: 'I like P.E. Do you like math?', ja: '体育が好き。きみは算数が好き？' }] },
      { bg: 'k-class', cast: [{ who: 'zib', x: 95, mood: 'happy' }, { who: 'tsu', x: 215, mood: 'smile', hold: 'card' }, { who: 'blorp', x: 330, mood: 'smile', flip: true }], lines: [
        { who: 'zib', en: 'No, I don’t like math. I like music!', ja: 'ううん、算数は好きじゃない。音楽が好き！' },
        { who: 'tsu', en: 'Here’s my name card. See you!', ja: 'これがぼくの名刺カード。またね！' }] },
    ] },
    card: {
      title: 'My Name Card', titleJa: '名刺カード', icon: '🪪', color: '#F29A4A', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['Hello! I’m ', { name: true }, '.'], ['I like ', { s: 'like1' }, '.'], ['I like ', { s: 'like2' }, ', too.'], ['I don’t like ', { s: 'dislike' }, '.']],
      slots: [{ id: 'like1', hint: '好きな教科', accept: ['subject'] }, { id: 'like2', hint: '好きなスポーツ', accept: ['sport'] }, { id: 'dislike', hint: '好きではないもの', accept: ['subject', 'sport', 'food5', 'animal5'] }],
      sample: { name: 'Tsunagi', fill: { like1: 'P.E.', like2: 'dodgeball', dislike: 'green peppers' } },
      pic: 'like2', pic2: 'like1', cover: 'music', /* 21 Nov 2026: Unit 3 already shows dodgeball on the album page */
      chips: [SUBJECTS, SPORTS,
        { id: 'food5', kind: 'noun', label: 'Food', ja: '食べ物', words: [W('green peppers', '🫑', 'ピーマン'), W('tomatoes', '🍅', 'トマト'), W('carrots', '🥕', 'にんじん'), W('natto', '🫘', '納豆'), W('mushrooms', '🍄', 'きのこ'), W('onions', '🧅', '玉ねぎ'), W('fish', '🐟', '魚'), W('milk', '🥛', '牛乳')] },
        { id: 'animal5', kind: 'noun', label: 'Animals', ja: '動物', words: [W('snakes', '🐍', 'ヘビ'), W('spiders', '🕷️', 'クモ'), W('bugs', '🐛', '虫'), W('dogs', '🐶', '犬'), W('cats', '🐱', 'ねこ'), W('frogs', '🐸', 'カエル')] }],
      talk: { start: 'Hello.', end: 'See you.', ask: 'How do you spell your name?' },
    },
  },
  {
    id: 'g5u2', grade: 5, n: 2, title: 'Happy birthday!', goalJa: '友達の誕生日をたずねて、「プレゼントカード」をわたそう。',
    comic: { title: 'A Cap for Zib', titleJa: 'ジブにぼうしを', panels: [
      { bg: 'k-class', cast: [{ who: 'tsu', x: 110, mood: 'talk' }, { who: 'zib', x: 290, mood: 'happy', flip: true }], lines: [
        { who: 'tsu', en: 'When is your birthday, Zib?', ja: 'ジブ、誕生日はいつ？' },
        { who: 'zib', en: 'My birthday is July 7th.', ja: 'ぼくの誕生日は7月7日だよ。' }] },
      { bg: 'k-class', cast: [{ who: 'tsu', x: 110, mood: 'think' }, { who: 'zib', x: 290, mood: 'talk', flip: true }], props: [{ k: 'cap', x: 200, y: 115, s: 1.1 }], lines: [
        { who: 'tsu', en: 'What do you want for your birthday?', ja: '誕生日に何がほしい？' },
        { who: 'zib', en: 'I want a new cap!', ja: '新しいぼうしがほしい！' }] },
      { bg: 'k-party', cast: [{ who: 'tsu', x: 120, mood: 'cheer', hold: 'gift' }, { who: 'zib', x: 290, mood: 'surprised', flip: true }], lines: [
        { who: 'nar', en: 'July 7th.', ja: '7月7日。' },
        { who: 'tsu', en: 'Happy birthday, Zib! Here you are.', ja: 'ジブ、誕生日おめでとう！はい、どうぞ。' }] },
      { bg: 'k-party', cast: [{ who: 'zib', x: 110, mood: 'cheer', cap: true }, { who: 'blorp', x: 290, mood: 'talk', flip: true, hold: 'card' }], props: [{ k: 'cake', x: 200, y: 250, s: 1 }], lines: [
        { who: 'zib', en: 'Thank you! It’s a cool cap!', ja: 'ありがとう！かっこいいぼうしだね！' },
        { who: 'blorp', en: 'It’s my turn. Here you are!', ja: '次はぼくの番。はい、どうぞ！' }] },
    ] },
    card: {
      title: 'Present Card', titleJa: 'プレゼントカード', icon: '🎁', color: '#E8554E', nameLabel: 'Friend’s name', nameJa: 'おくる友達の名前',
      lines: [['Happy birthday, ', { name: true }, '!'], ['Your birthday is ', { s: 'month' }, ' ', { s: 'date' }, '.'], ['This is ', { a: 'adj' }, ' ', { s: 'adj' }, ' ', { s: 'thing' }, ' for you.']],
      slots: [{ id: 'month', hint: '月', accept: ['month'] }, { id: 'date', hint: '日付', pick: DATES }, { id: 'adj', hint: 'ようす', accept: ['adj2', 'color'] }, { id: 'thing', hint: 'プレゼント', accept: ['thing2'] }],
      sample: { name: 'Zib', fill: { month: 'July', date: '7th', adj: 'cool', thing: 'cap' } },
      pic: 'thing',
      chips: [
        { id: 'month', kind: 'noun', label: 'Months', ja: '月', words: [W('January', '⛄', '1月'), W('February', '👹', '2月'), W('March', '🎎', '3月'), W('April', '🌸', '4月'), W('May', '🎏', '5月'), W('June', '☔', '6月'), W('July', '🎋', '7月'), W('August', '🍉', '8月'), W('September', '🎑', '9月'), W('October', '🎃', '10月'), W('November', '🍁', '11月'), W('December', '🎄', '12月')] },
        { id: 'thing2', kind: 'noun', label: 'Presents', ja: 'プレゼント', words: [W('cap', '🧢', 'ぼうし'), W('bike', '🚲', '自転車'), W('bag', '🎒', 'かばん'), W('watch', '⌚', 'うで時計'), W('T-shirt', '👕', 'Tシャツ'), W('ball', '⚽', 'ボール'), W('book', '📘', '本'), W('cake', '🎂', 'ケーキ'), W('guitar', '🎸', 'ギター'), W('robot', '🤖', 'ロボット'), W('umbrella', '☂️', 'かさ'), W('teddy bear', '🧸', 'くまのぬいぐるみ')] },
        { id: 'adj2', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('new', '✨', '新しい'), W('cool', '😎', 'かっこいい'), W('cute', '🥰', 'かわいい'), W('big', '🐘', '大きい'), W('small', '🐭', '小さい'), W('nice', '👍', 'すてきな'), W('beautiful', '🌸', '美しい')] },
        COLORS],
      talk: { start: 'Hello.', end: 'Thank you.', ask: 'When is your birthday?' },
    },
  },
  {
    id: 'g5u3', grade: 5, n: 3, title: 'Can you play dodgeball?', goalJa: 'できることを伝え合って、おたがいをよく知ろう。',
    comic: { title: 'Blorp’s Long Eyes', titleJa: 'ブロープの長い目', panels: [
      { bg: 'k-gym', cast: [{ who: 'zib', x: 110, mood: 'talk' }, { who: 'tsu', x: 290, mood: 'sad' }], lines: [
        { who: 'zib', en: 'Tsunagi, can you swim fast?', ja: 'ツナギ、速く泳げる？' },
        { who: 'tsu', en: 'No, I can’t. I can’t swim fast.', ja: 'ううん、できない。速く泳げないんだ。' }] },
      { bg: 'k-gym', cast: [{ who: 'tsu', x: 110, mood: 'cheer' }, { who: 'pip', x: 290, mood: 'happy', flip: true }], lines: [
        { who: 'tsu', en: 'But I can run fast! Can you run fast, Pip?', ja: 'でも速く走れるよ！ピップは速く走れる？' },
        { who: 'pip', en: 'Yes, I can. Look!', ja: 'うん、できるよ。見て！' }] },
      { bg: 'k-gym', cast: [{ who: 'blorp', x: 140, mood: 'happy' }, { who: 'zib', x: 300, mood: 'surprised', flip: true }], props: [{ k: 'ball', x: 225, y: 120, s: 1 }], lines: [
        { who: 'blorp', en: 'I can play dodgeball well. I can see the ball with my long eyes!', ja: 'ぼくはドッジボールが上手。長い目でボールが見えるんだ！' },
        { who: 'zib', en: 'Good!', ja: 'いいね！' }] },
      { bg: 'k-gym', cast: [{ who: 'tsu', x: 120, mood: 'point', hold: 'card' }, { who: 'blorp', x: 290, mood: 'smile', flip: true }], lines: [
        { who: 'tsu', en: 'This is my card. I can run fast. How about you?', ja: 'これがぼくのカード。速く走れるよ。きみは？' },
        { who: 'blorp', en: 'Thank you!', ja: 'ありがとう！' }] },
    ] },
    card: {
      title: '“I Can” Card', titleJa: 'できることカード', icon: '💪', color: '#F6A93B', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['I’m ', { name: true }, '.'], ['I can ', { s: 'can' }, ' ', { s: 'how' }, '.'], ['I can play ', { s: 'play' }, ' well.'], ['I can’t ', { s: 'cant' }, '.']],
      slots: [{ id: 'can', hint: 'できること', accept: ['act3'] }, { id: 'how', hint: 'どのように', pick: ['fast', 'well'] }, { id: 'play', hint: 'スポーツ・楽器', accept: ['play3'] }, { id: 'cant', hint: 'できないこと', accept: ['act3'] }],
      sample: { name: 'Tsunagi', fill: { can: 'run', how: 'fast', play: 'dodgeball', cant: 'swim' } },
      pic: 'play', pic2: 'can',
      chips: [
        { id: 'play3', kind: 'noun', label: 'Sports & instruments', ja: 'スポーツ・楽器', words: [W('dodgeball', '🤾', 'ドッジボール'), W('soccer', '⚽', 'サッカー'), W('baseball', '⚾', '野球'), W('basketball', '🏀', 'バスケットボール'), W('tennis', '🎾', 'テニス'), W('kendama', '🪀', 'けん玉'), W('the piano', '🎹', 'ピアノ'), W('the recorder', '🎶', 'リコーダー'), W('the guitar', '🎸', 'ギター'), W('the drums', '🥁', 'ドラム')] },
        { id: 'act3', kind: 'more', label: 'Actions', ja: '動作', words: [W('run', '🏃', '走る'), W('swim', '🏊', '泳ぐ'), W('jump', '🦘', 'とぶ'), W('sing', '🎤', '歌う'), W('dance', '💃', 'おどる'), W('cook', '🍳', '料理する'), W('skate', '⛸️', 'スケートをする'), W('ski', '⛷️', 'スキーをする'), W('draw', '✏️', '絵をかく'), W('ride a unicycle', '🚲', '一輪車に乗る')] }],
      talk: { start: 'Hi.', end: 'Thank you.', ask: 'Can you swim fast?' },
    },
  },
  {
    id: 'g5u4', grade: 5, n: 4, title: 'Who is this?', goalJa: '身近な人を紹介し合って、おたがいをよく知ろう。',
    comic: { title: 'Pip’s Friend', titleJa: 'ピップのともだち', panels: [
      { bg: 'k-class', cast: [{ who: 'tsu', x: 110, mood: 'talk' }, { who: 'pip', x: 290, mood: 'happy', flip: true, hold: 'photo' }], lines: [
        { who: 'tsu', en: 'Who is this?', ja: 'これはだれ？' },
        { who: 'pip', en: 'This is Blorp. He is my friend.', ja: 'これはブロープ。ぼくの友達だよ。' }] },
      { bg: 'k-class', cast: [{ who: 'pip', x: 110, mood: 'talk' }, { who: 'blorp', x: 290, mood: 'cheer', flip: true }], lines: [
        { who: 'pip', en: 'He is kind and active.', ja: 'かれはやさしくて活発なんだ。' },
        { who: 'blorp', en: 'Hello!', ja: 'やあ！' }] },
      { bg: 'k-gym', cast: [{ who: 'blorp', x: 150, mood: 'happy', hold: 'shuttle' }, { who: 'tsu', x: 300, mood: 'surprised', flip: true }], lines: [
        { who: 'pip', en: 'He can play badminton well.', ja: 'かれはバドミントンが上手だよ。' },
        { who: 'tsu', en: 'Wow, badminton!', ja: 'わあ、バドミントン！' }] },
      { bg: 'k-class', cast: [{ who: 'tsu', x: 120, mood: 'point', hold: 'card' }, { who: 'pip', x: 290, mood: 'smile', flip: true }], lines: [
        { who: 'tsu', en: 'Look at this card. This is my grandmother. She is cool. She can dance well!', ja: 'このカードを見て。ぼくのおばあちゃん。かっこいいよ。ダンスが上手なんだ！' },
        { who: 'pip', en: 'Nice talking to you.', ja: '話せてよかったよ。' }] },
    ] },
    card: {
      title: 'Person Card', titleJa: '人物紹介カード', icon: '🧑‍🤝‍🧑', color: '#7CB342', nameLabel: 'Person’s name', nameJa: '紹介する人の名前',
      lines: [['This is ', { name: true }, '.'], [{ s: 'pron' }, ' is my ', { s: 'rel' }, '.'], [{ s: 'pron' }, ' is ', { s: 'adj1' }, ' and ', { s: 'adj2' }, '.'], [{ s: 'pron' }, ' can ', { s: 'can' }, ' well.']],
      slots: [{ id: 'pron', hint: 'He / She', pick: ['He', 'She'] }, { id: 'rel', hint: 'あなたとの関係', accept: ['family'] }, { id: 'adj1', hint: '性格', accept: ['trait'] }, { id: 'adj2', hint: '性格', accept: ['trait'] }, { id: 'can', hint: 'できること', accept: ['act4'] }],
      sample: { name: 'Grandma Kizu', fill: { pron: 'She', rel: 'grandmother', adj1: 'cool', adj2: 'funny', can: 'dance' } },
      pic: 'rel', pic2: 'can',
      chips: [FAMILY,
        { id: 'trait', kind: 'adj', label: 'Personality', ja: '性格', words: [W('kind', '😊', 'やさしい'), W('active', '🏃', '活発な'), W('cool', '😎', 'かっこいい'), W('funny', '😆', 'おもしろい'), W('smart', '🧠', 'かしこい'), W('brave', '🦁', '勇かんな'), W('friendly', '🤝', '親しみやすい'), W('gentle', '🕊️', 'おだやかな'), W('strong', '💪', '強い'), W('cheerful', '🌞', '明るい')] },
        { id: 'act4', kind: 'more', label: 'Actions', ja: '動作', words: [W('play badminton', '🏸', 'バドミントンをする'), W('dance', '💃', 'おどる'), W('cook', '🍳', '料理する'), W('sing', '🎤', '歌う'), W('swim', '🏊', '泳ぐ'), W('draw pictures', '🎨', '絵をかく'), W('play the piano', '🎹', 'ピアノをひく'), W('play soccer', '⚽', 'サッカーをする'), W('run fast', '🏃', '速く走る'), W('do kendama', '🪀', 'けん玉をする')] }],
      talk: { start: 'Hello.', end: 'Nice talking to you.', ask: 'Who is this?' },
    },
  },
  {
    id: 'g5u5', grade: 5, n: 5, title: 'Let’s go to the zoo.', goalJa: 'オリジナルタウンを道案内して、好きなしせつを紹介しよう。',
    comic: { title: 'Turn Right, Blorp!', titleJa: '右だよ、ブロープ！', panels: [
      { bg: 'k-town', cast: [{ who: 'blorp', x: 110, mood: 'talk' }, { who: 'tsu', x: 290, mood: 'happy', flip: true }], lines: [
        { who: 'blorp', en: 'What do you have in your town?', ja: 'きみの町には何があるの？' },
        { who: 'tsu', en: 'We have a nice park.', ja: 'すてきな公園があるよ。' }] },
      { bg: 'k-town', cast: [{ who: 'blorp', x: 110, mood: 'think' }, { who: 'tsu', x: 290, mood: 'point', flip: true, hold: 'map' }], lines: [
        { who: 'blorp', en: 'Where is the park?', ja: '公園はどこ？' },
        { who: 'tsu', en: 'Go straight for one block. Turn right.', ja: '1ブロックまっすぐ行って。右に曲がってね。' }] },
      { bg: 'k-town', cast: [{ who: 'blorp', x: 300, mood: 'surprised', flip: true }, { who: 'tsu', x: 110, mood: 'surprised' }], props: [{ k: 'sign-ufo', x: 360, y: 170, s: 1 }], lines: [
        { who: 'blorp', en: 'Pardon? Turn left?', ja: 'もう一度言って？左に曲がる？' },
        { who: 'tsu', en: 'No! Turn right!', ja: 'ちがう！右だよ！' }] },
      { bg: 'k-park', cast: [{ who: 'tsu', x: 110, mood: 'cheer', hold: 'card' }, { who: 'blorp', x: 290, mood: 'happy', flip: true }], props: [{ k: 'dog', x: 205, y: 262, s: 1 }], lines: [
        { who: 'tsu', en: 'You can see it on your left. We can walk dogs there.', ja: '左に見えるよ。そこで犬の散歩ができるんだ。' },
        { who: 'blorp', en: 'Really? A moon dog!', ja: 'ほんと？月の犬だ！' }] },
    ] },
    card: {
      title: 'Town Guide Card', titleJa: 'オリジナルタウン案内カード', icon: '🗺️', color: '#43A047', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['We have ', { a: 'adj' }, ' ', { s: 'adj' }, ' ', { s: 'place' }, '.'], ['Go straight for ', { s: 'blocks' }, '.'], ['Turn ', { s: 'turn' }, '.'], ['You can see it on your ', { s: 'side' }, '.'], ['We can ', { s: 'do' }, ' there.']],
      slots: [{ id: 'adj', hint: 'ようす', accept: ['adj5'] }, { id: 'place', hint: 'しせつ', accept: ['place5'] }, { id: 'blocks', hint: '何ブロック', pick: ['just a little bit', 'one block', 'two blocks', 'three blocks'] }, { id: 'turn', hint: '右・左', pick: ['right', 'left'] }, { id: 'side', hint: '右・左', pick: ['right', 'left'] }, { id: 'do', hint: 'そこでできること', accept: ['do5'] }],
      sample: { name: 'Tsunagi', fill: { adj: 'nice', place: 'park', blocks: 'one block', turn: 'right', side: 'left', do: 'walk dogs' } },
      pic: 'place', map: true,
      chips: [
        { id: 'place5', kind: 'noun', label: 'Places', ja: 'しせつ', words: [W('park', '🏞️', '公園'), W('zoo', '🦁', '動物園'), W('library', '📚', '図書館'), W('aquarium', '🐠', '水族館'), W('museum', '🏛️', '博物館'), W('stadium', '🏟️', 'スタジアム'), W('swimming pool', '🏊', 'プール'), W('flower shop', '💐', '花屋'), W('bookstore', '📖', '書店'), W('restaurant', '🍽️', 'レストラン'), W('hospital', '🏥', '病院'), W('station', '🚉', '駅'), W('amusement park', '🎡', '遊園地')] },
        { id: 'adj5', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('nice', '👍', 'すてきな'), W('big', '🐘', '大きい'), W('new', '✨', '新しい'), W('beautiful', '🌸', '美しい'), W('famous', '⭐', '有名な'), W('old', '🏯', '古い'), W('small', '🐭', '小さい'), W('fun', '🎉', '楽しい')] },
        { id: 'do5', kind: 'more', label: 'Things to do', ja: 'できること', words: [W('walk dogs', '🐕', '犬の散歩をする'), W('see animals', '🦒', '動物を見る'), W('read books', '📚', '本を読む'), W('see fish', '🐟', '魚を見る'), W('play soccer', '⚽', 'サッカーをする'), W('swim', '🏊', '泳ぐ'), W('buy flowers', '💐', '花を買う'), W('eat lunch', '🍱', '昼ごはんを食べる'), W('ride a roller coaster', '🎢', 'ジェットコースターに乗る')] }],
      talk: { start: 'Hello.', end: 'Yes. / No.', ask: 'Where is the park?' },
    },
  },
  {
    id: 'g5u6', grade: 5, n: 6, title: 'At a restaurant.', goalJa: '「おすすめランチセット」で、注文と値段のやり取りをしよう。',
    comic: { title: 'The UFO Café', titleJa: 'UFOカフェ', panels: [
      { bg: 'k-cafe', cast: [{ who: 'pip', x: 300, mood: 'talk', flip: true }, { who: 'tsu', x: 110, mood: 'happy' }], lines: [
        { who: 'pip', en: 'Welcome! What would you like?', ja: 'いらっしゃいませ！何になさいますか？' },
        { who: 'tsu', en: 'I’d like grilled eel and green tea.', ja: 'うなぎのかば焼きと緑茶をください。' }] },
      { bg: 'k-cafe', cast: [{ who: 'pip', x: 300, mood: 'smile', flip: true, hold: 'eel' }, { who: 'blorp', x: 110, mood: 'talk' }], lines: [
        { who: 'pip', en: 'A grilled eel lunch. Here you are.', ja: 'うなぎランチですね。どうぞ。' },
        { who: 'blorp', en: 'I’d like curry and rice, please.', ja: 'ぼくはカレーライスをください。' }] },
      { bg: 'k-cafe', cast: [{ who: 'blorp', x: 120, mood: 'spicy' }, { who: 'tsu', x: 295, mood: 'surprised', flip: true }], props: [{ k: 'curry', x: 205, y: 250, s: 1 }], lines: [
        { who: 'blorp', en: 'Hot! It’s very spicy!', ja: 'からい！すごくからいよ！' },
        { who: 'tsu', en: 'Ha ha! Here, some water.', ja: 'あはは！はい、お水。' }] },
      { bg: 'k-cafe', cast: [{ who: 'tsu', x: 110, mood: 'talk', hold: 'coin' }, { who: 'pip', x: 300, mood: 'happy', flip: true, hold: 'card' }], lines: [
        { who: 'tsu', en: 'How much is it?', ja: 'いくらですか？' },
        { who: 'pip', en: '980 yen, please. … Your change is 20 yen. Thank you for coming!', ja: '980円です。…おつりは20円です。ご来店ありがとうございました！' }] },
    ] },
    card: {
      title: 'Lunch Set Card', titleJa: 'おすすめランチセットカード', icon: '🍱', color: '#E57373', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['Welcome to ', { s: 'pref' }, ' Restaurant!'], ['Our ', { s: 'main' }, ' lunch is ', { s: 'taste' }, '.'], ['It has ', { s: 'side' }, ' and ', { s: 'drink' }, '.'], ['It’s ', { s: 'price' }, ' yen.']],
      slots: [{ id: 'pref', hint: '都道府県', accept: ['pref'] }, { id: 'main', hint: 'メイン料理', accept: ['main6'] }, { id: 'taste', hint: '味・ようす', accept: ['taste'] }, { id: 'side', hint: 'サイド・デザート', accept: ['side6'] }, { id: 'drink', hint: '飲み物', accept: ['drink6'] }, { id: 'price', hint: '値段', pick: ['480', '550', '600', '680', '750', '800', '880', '920', '980'] }],
      sample: { name: 'Tsunagi', fill: { pref: 'Shizuoka', main: 'grilled eel', taste: 'delicious', side: 'miso soup', drink: 'green tea', price: '980' } },
      pic: 'main', pic2: 'drink',
      chips: [
        { id: 'pref', kind: 'noun', label: 'Prefectures', ja: '都道府県', words: [W('Ibaraki', '🫘', '茨城'), W('Shizuoka', '🗻', '静岡'), W('Hokkaido', '🦀', '北海道'), W('Osaka', '🐙', '大阪'), W('Okinawa', '🌺', '沖縄'), W('Kyoto', '⛩️', '京都'), W('Hiroshima', '🦪', '広島'), W('Fukuoka', '🍜', '福岡'), W('Aomori', '🍎', '青森'), W('Tokyo', '🗼', '東京')] },
        { id: 'main6', kind: 'noun', label: 'Main dishes', ja: 'メイン料理', words: [W('grilled eel', '🐟', 'うなぎのかば焼き'), W('fried noodles', '🍝', '焼きそば'), W('sushi', '🍣', 'すし'), W('ramen', '🍜', 'ラーメン'), W('curry and rice', '🍛', 'カレーライス'), W('tempura', '🍤', '天ぷら'), W('okonomiyaki', '🥞', 'お好み焼き'), W('takoyaki', '🐙', 'たこ焼き'), W('steak', '🥩', 'ステーキ'), W('natto rice', '🍚', '納豆ごはん'), W('crab', '🦀', 'カニ')] },
        { id: 'taste', kind: 'adj', label: 'Taste', ja: '味・ようす', words: [W('delicious', '😋', 'おいしい'), W('sweet', '🍬', 'あまい'), W('spicy', '🌶️', 'からい'), W('hot', '🔥', '熱い'), W('healthy', '🥗', '健康的な'), W('popular', '⭐', '人気のある'), W('salty', '🧂', 'しょっぱい'), W('soft', '☁️', 'やわらかい')] },
        { id: 'side6', kind: 'noun', label: 'Sides & desserts', ja: 'サイド・デザート', words: [W('miso soup', '🥣', 'みそしる'), W('salad', '🥗', 'サラダ'), W('a rice ball', '🍙', 'おにぎり'), W('French fries', '🍟', 'フライドポテト'), W('ice cream', '🍨', 'アイスクリーム'), W('cake', '🍰', 'ケーキ'), W('pudding', '🍮', 'プリン'), W('fruit', '🍇', 'フルーツ'), W('shaved ice', '🍧', 'かき氷')] },
        { id: 'drink6', kind: 'noun', label: 'Drinks', ja: '飲み物', words: [W('green tea', '🍵', '緑茶'), W('milk', '🥛', '牛乳'), W('orange juice', '🧃', 'オレンジジュース'), W('water', '💧', '水'), W('apple juice', '🍎', 'リンゴジュース'), W('soda', '🥤', 'ソーダ')] }],
      talk: { start: 'Welcome!', end: 'Thank you for coming.', ask: 'What would you like?' },
    },
  },
  {
    id: 'g5u7', grade: 5, n: 7, title: 'Welcome to Japan!', goalJa: 'グループで観光案内をして、日本各地のよさを伝えよう。',
    comic: { title: 'Snow for Dessert?', titleJa: 'デザートは雪？', panels: [
      { bg: 'k-stage', cast: [{ who: 'zib', x: 110, mood: 'talk' }, { who: 'tsu', x: 290, mood: 'happy', flip: true }], lines: [
        { who: 'zib', en: 'Where do you want to go in Japan?', ja: '日本のどこに行きたい？' },
        { who: 'tsu', en: 'I want to go to Yokohama.', ja: '横浜に行きたいな。' }] },
      { bg: 'k-stage', cast: [{ who: 'zib', x: 110, mood: 'think' }, { who: 'tsu', x: 290, mood: 'cheer', flip: true }], lines: [
        { who: 'zib', en: 'Why do you want to go to Yokohama?', ja: 'どうして横浜に行きたいの？' },
        { who: 'tsu', en: 'I want to see Chinatown. It’s very colorful!', ja: '中華街を見たいんだ。とってもカラフルなんだよ！' }] },
      { bg: 'k-stage', cast: [{ who: 'blorp', x: 120, mood: 'happy' }, { who: 'pip', x: 290, mood: 'surprised', flip: true }], props: [{ k: 'snow', x: 200, y: 110, s: 1 }], lines: [
        { who: 'blorp', en: 'I want to go to Hokkaido. I want to eat ramen … and snow!', ja: 'ぼくは北海道に行きたい。ラーメンを食べたい…それと雪も！' },
        { who: 'pip', en: 'No, Blorp!', ja: 'だめだよ、ブロープ！' }] },
      { bg: 'k-stage', cast: [{ who: 'pip', x: 70, mood: 'cheer' }, { who: 'tsu', x: 200, mood: 'wave', hold: 'card' }, { who: 'zib', x: 330, mood: 'cheer', flip: true }], lines: [
        { who: 'tsu', en: 'Let’s go to the Kanto Area! Welcome to Japan!', ja: '関東地方に行こう！日本へようこそ！' },
        { who: 'zib', en: 'Sounds nice! Thank you for listening.', ja: 'よさそう！聞いてくれてありがとう。' }] },
    ] },
    card: {
      title: 'Travel Guide Card', titleJa: '観光案内カード', icon: '🗾', color: '#4FA3D1', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [[{ s: 'area' }, ' Area'], ['Let’s go to ', { s: 'place' }, '!'], ['You can ', { s: 'verb' }, ' ', { s: 'thing' }, '.'], ['It’s very ', { s: 'adj' }, '.']],
      slots: [{ id: 'area', hint: '地方', pick: ['Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kinki', 'Chugoku', 'Shikoku', 'Kyushu', 'Okinawa'] }, { id: 'place', hint: '都市・場所', accept: ['place7'] }, { id: 'verb', hint: 'すること', pick: ['see', 'eat', 'visit', 'enjoy'] }, { id: 'thing', hint: 'もの・こと', accept: ['thing7'] }, { id: 'adj', hint: 'ようす', accept: ['adj7'] }],
      sample: { name: 'Tsunagi', fill: { area: 'Kanto', place: 'Yokohama', verb: 'see', thing: 'Chinatown', adj: 'colorful' } },
      pic: 'thing', pic2: 'place',
      chips: [
        { id: 'place7', kind: 'noun', label: 'Places', ja: '都市・場所', words: [W('Yokohama', '🌉', '横浜'), W('Tsukuba', '⛰️', 'つくば'), W('Tokyo', '🗼', '東京'), W('Nikko', '⛩️', '日光'), W('Sapporo', '❄️', '札幌'), W('Kyoto', '🏯', '京都'), W('Nara', '🦌', '奈良'), W('Osaka', '🏯', '大阪'), W('Hiroshima', '🕊️', '広島'), W('Okinawa', '🏝️', '沖縄'), W('Kanazawa', '🌳', '金沢')] },
        { id: 'thing7', kind: 'noun', label: 'Things', ja: 'もの・こと', words: [W('Chinatown', '🏮', '中華街'), W('temples', '🛕', 'お寺'), W('shrines', '⛩️', '神社'), W('deer', '🦌', 'シカ'), W('the snow festival', '⛄', '雪まつり'), W('the beach', '🏖️', 'ビーチ'), W('castles', '🏯', '城'), W('Mount Fuji', '🗻', '富士山'), W('fireworks', '🎆', '花火'), W('hot springs', '♨️', '温泉'), W('ramen', '🍜', 'ラーメン'), W('sushi', '🍣', 'すし'), W('cherry blossoms', '🌸', '桜')] },
        { id: 'adj7', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('colorful', '🌈', 'カラフルな'), W('beautiful', '🌸', '美しい'), W('delicious', '😋', 'おいしい'), W('fun', '🎉', '楽しい'), W('exciting', '🤩', 'わくわくする'), W('famous', '⭐', '有名な'), W('big', '🐘', '大きい'), W('old', '🏯', '古い'), W('cool', '😎', 'かっこいい')] }],
      talk: { start: 'Let’s go to the Kanto Area!', end: 'Thank you for listening.', ask: 'Where do you want to go in Japan?' },
    },
  },
  {
    id: 'g5u8', grade: 5, n: 8, title: 'Who is your hero?', goalJa: 'あこがれの人を紹介して、おたがいをよく知ろう。',
    comic: { title: 'Captain Comet', titleJa: 'キャプテン・コメット', panels: [
      { bg: 'k-stage', cast: [{ who: 'zib', x: 130, mood: 'point', hold: 'photo' }, { who: 'pip', x: 310, mood: 'smile', flip: true }], lines: [
        { who: 'zib', en: 'Hello, everyone. Look at this picture.', ja: 'みなさん、こんにちは。この写真を見てください。' },
        { who: 'zib', en: 'My hero is Captain Comet.', ja: 'ぼくのヒーローはキャプテン・コメットです。' }] },
      { bg: 'k-stage', cast: [{ who: 'zib', x: 130, mood: 'cheer' }, { who: 'blorp', x: 310, mood: 'surprised', flip: true }], props: [{ k: 'star', x: 230, y: 90, s: 1 }], lines: [
        { who: 'zib', en: 'She is a famous astronaut. She is good at running marathons … on the moon!', ja: 'かのじょは有名な宇宙飛行士です。マラソンが得意…月の上で！' },
        { who: 'blorp', en: 'Wow!', ja: 'わあ！' }] },
      { bg: 'k-stage', cast: [{ who: 'blorp', x: 120, mood: 'talk' }, { who: 'zib', x: 300, mood: 'happy', flip: true }], lines: [
        { who: 'blorp', en: 'I have a question. Can she speak English well?', ja: '質問があります。かのじょは英語を上手に話せますか？' },
        { who: 'zib', en: 'Yes, she can. She is amazing!', ja: 'はい、話せます。すごい人なんです！' }] },
      { bg: 'k-stage', cast: [{ who: 'tsu', x: 120, mood: 'point', hold: 'card' }, { who: 'pip', x: 300, mood: 'cheer', flip: true }], lines: [
        { who: 'tsu', en: 'My hero is Mr. Renji. He is a great teacher. He is good at singing.', ja: 'ぼくのヒーローはレンジ先生。すばらしい先生だよ。歌が得意なんだ。' },
        { who: 'pip', en: 'Good job! Thank you for listening.', ja: 'すばらしい！聞かせてくれてありがとう。' }] },
    ] },
    card: {
      title: 'My Hero Card', titleJa: 'あこがれの人カード', icon: '🦸', color: '#5C6BC0', nameLabel: 'Hero’s name', nameJa: 'あこがれの人の名前',
      lines: [['My hero is ', { name: true }, '.'], [{ s: 'pron' }, ' is ', { a: 'adj' }, ' ', { s: 'adj' }, ' ', { s: 'job' }, '.'], [{ s: 'pron' }, ' is good at ', { s: 'good' }, '.'], [{ s: 'pron' }, ' is ', { s: 'feel' }, '!']],
      slots: [{ id: 'pron', hint: 'He / She', pick: ['He', 'She'] }, { id: 'adj', hint: 'ようす', accept: ['adj8'] }, { id: 'job', hint: '職業', accept: ['job8'] }, { id: 'good', hint: '得意なこと', accept: ['good8'] }, { id: 'feel', hint: '感想', accept: ['feel8'] }],
      sample: { name: 'Mr. Renji', fill: { pron: 'He', adj: 'great', job: 'teacher', good: 'singing', feel: 'amazing' } },
      pic: 'job', pic2: 'good',
      chips: [
        { id: 'job8', kind: 'noun', label: 'Jobs', ja: '職業', words: [W('teacher', '🧑‍🏫', '先生'), W('scientist', '🧑‍🔬', '科学者'), W('astronaut', '🧑‍🚀', '宇宙飛行士'), W('soccer player', '⚽', 'サッカー選手'), W('baseball player', '⚾', '野球選手'), W('singer', '🧑‍🎤', '歌手'), W('doctor', '🧑‍⚕️', '医者'), W('artist', '🧑‍🎨', '芸術家'), W('cook', '🧑‍🍳', '料理人'), W('pilot', '🧑‍✈️', 'パイロット'), W('vet', '🐾', '獣医'), W('firefighter', '🧑‍🚒', '消防士')] },
        { id: 'adj8', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('great', '👍', 'すばらしい'), W('famous', '⭐', '有名な'), W('kind', '😊', 'やさしい'), W('cool', '😎', 'かっこいい'), W('strong', '💪', '強い'), W('good', '🙆', '上手な'), W('brave', '🦁', '勇かんな')] },
        { id: 'good8', kind: 'more', label: 'Good at …', ja: '得意なこと', words: [W('singing', '🎤', '歌うこと'), W('cooking', '🍳', '料理'), W('running marathons', '🏃', 'マラソン'), W('drawing', '✏️', '絵をかくこと'), W('dancing', '💃', 'ダンス'), W('swimming', '🏊', '水泳'), W('playing soccer', '⚽', 'サッカー'), W('playing the piano', '🎹', 'ピアノ'), W('helping people', '🤝', '人を助けること')] },
        { id: 'feel8', kind: 'adj', label: 'How I feel', ja: '感想', words: [W('amazing', '🤩', 'すごい'), W('cool', '😎', 'かっこいい'), W('great', '👍', 'すばらしい'), W('kind', '😊', 'やさしい'), W('brave', '🦁', '勇かんな'), W('smart', '🧠', 'かしこい'), W('funny', '😆', 'おもしろい'), W('strong', '💪', '強い')] }],
      talk: { start: 'Hello, everyone.', end: 'Thank you for listening.', ask: 'Who is your hero?' },
    },
  },

  /* =========================== GRADE 6 · Earth Album (Mr. Fox's Forest School) =========================== */
  {
    id: 'g6u1', grade: 6, n: 1, title: 'This is me!', goalJa: '好きなものや宝物を紹介し合って、おたがいをよく知ろう。',
    comic: { title: 'The New Student', titleJa: '転校生がやってきた', panels: [
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'talk' }, { who: 'tsu', x: 290, mood: 'wave', flip: true }], lines: [
        { who: 'fox', en: 'Hello, everyone. This is Tsunagi. Tsunagi is from Planet Kizuna.', ja: 'みなさん、こんにちは。ツナギです。きずな星から来ました。' },
        { who: 'tsu', en: 'Hi! I’m Tsunagi. I like badminton.', ja: 'やあ！ツナギです。バドミントンが好き。' }] },
      { bg: 'f-class', cast: [{ who: 'tsu', x: 140, mood: 'point', hold: 'badge' }, { who: 'momo', x: 310, mood: 'surprised', flip: true }], lines: [
        { who: 'tsu', en: 'My treasure is this badge. It’s from my grandmother.', ja: 'ぼくの宝物はこのバッジ。おばあちゃんからもらったんだ。' },
        { who: 'momo', en: 'It’s beautiful!', ja: 'きれい！' }] },
      { bg: 'f-class', cast: [{ who: 'kiki', x: 120, mood: 'sleepy', hold: 'pillow' }, { who: 'tora', x: 300, mood: 'happy', flip: true }], lines: [
        { who: 'kiki', en: 'My treasure is this pillow. It’s from my father. Zzz …', ja: 'ぼくの宝物はこのまくら。お父さんからもらったんだ。スー…' },
        { who: 'tora', en: 'Kiki! Wake up!', ja: 'キキ！起きて！' }] },
      { bg: 'f-class', cast: [{ who: 'momo', x: 110, mood: 'talk' }, { who: 'tsu', x: 290, mood: 'cheer', flip: true, hold: 'card' }], lines: [
        { who: 'momo', en: 'What color do you like?', ja: '何色が好き？' },
        { who: 'tsu', en: 'I like blue! Any questions?', ja: '青が好き！何か質問はある？' }] },
    ] },
    card: {
      title: 'My Treasure Card', titleJa: '宝物紹介カード', icon: '💎', color: '#3E8ED0', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['I’m ', { name: true }, '. I like ', { s: 'like' }, '.'], ['My treasure is this ', { s: 'treasure' }, '.'], ['It’s from my ', { s: 'from' }, '.'], ['It’s ', { s: 'adj' }, '.']],
      slots: [{ id: 'like', hint: '好きなもの', accept: ['sport', 'color'] }, { id: 'treasure', hint: '宝物', accept: ['treasure'] }, { id: 'from', hint: 'だれから', accept: ['family'] }, { id: 'adj', hint: 'ようす', accept: ['adj61'] }],
      sample: { name: 'Tsunagi', fill: { like: 'badminton', treasure: 'badge', from: 'grandmother', adj: 'beautiful' } },
      pic: 'treasure', pic2: 'like',
      chips: [
        { id: 'treasure', kind: 'noun', label: 'Treasures', ja: '宝物', words: [W('badge', '🏅', 'バッジ'), W('bag', '🎒', 'かばん'), W('watch', '⌚', 'うで時計'), W('cap', '🧢', 'ぼうし'), W('ball', '⚽', 'ボール'), W('book', '📘', '本'), W('racket', '🏸', 'ラケット'), W('glove', '🧤', 'グローブ'), W('pen', '🖊️', 'ペン'), W('photo', '🖼️', '写真'), W('guitar', '🎸', 'ギター'), W('pillow', '🛏️', 'まくら')] },
        FAMILY,
        { id: 'adj61', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('beautiful', '🌸', '美しい'), W('old', '🕰️', '古い'), W('new', '✨', '新しい'), W('cute', '🥰', 'かわいい'), W('cool', '😎', 'かっこいい'), W('special', '⭐', '特別な'), W('small', '🐭', '小さい'), W('big', '🐘', '大きい')] },
        SPORTS, COLORS],
      talk: { start: 'Hello.', end: 'Any questions?', ask: 'What is your treasure?' },
    },
  },
  {
    id: 'g6u2', grade: 6, n: 2, title: 'My Daily Schedule', goalJa: '週末の過ごし方を紹介し合って、おたがいの生活をよく知ろう。',
    comic: { title: 'Kiki’s Long Morning', titleJa: 'キキの長い朝', panels: [
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'talk' }, { who: 'kiki', x: 290, mood: 'sleepy', flip: true }], props: [{ k: 'clock', x: 205, y: 95, s: 1 }], lines: [
        { who: 'fox', en: 'What time do you get up, Kiki?', ja: 'キキ、何時に起きるの？' },
        { who: 'kiki', en: 'I usually get up at … 11 a.m. Zzz …', ja: 'ぼくはふだん…11時に起きるよ。スー…' }] },
      { bg: 'f-forest', cast: [{ who: 'pan', x: 130, mood: 'happy', hold: 'bamboo' }, { who: 'fox', x: 300, mood: 'surprised', flip: true }], lines: [
        { who: 'pan', en: 'I always eat bamboo at 7 a.m.', ja: 'ぼくはいつも朝7時に竹を食べるよ。' },
        { who: 'fox', en: 'Every day?', ja: '毎日？' }] },
      { bg: 'f-forest', cast: [{ who: 'tsu', x: 120, mood: 'happy' }, { who: 'momo', x: 300, mood: 'surprised', flip: true }], props: [{ k: 'dog', x: 205, y: 262, s: 1 }], lines: [
        { who: 'tsu', en: 'I usually walk my dog at 5 p.m.', ja: 'ぼくはふだん午後5時に犬の散歩をするよ。' },
        { who: 'momo', en: 'Oh, you have a dog.', ja: 'へえ、犬を飼っているんだ。' }] },
      { bg: 'f-class', cast: [{ who: 'fox', x: 100, mood: 'talk' }, { who: 'tsu', x: 220, mood: 'point', hold: 'card' }, { who: 'kiki', x: 335, mood: 'happy', flip: true }], lines: [
        { who: 'fox', en: 'What time do you go to bed?', ja: '何時にねるの？' },
        { who: 'tsu', en: 'I usually go to bed at 8 p.m.', ja: 'ぼくはふだん午後8時にねるよ。' },
        { who: 'kiki', en: 'Me too! Lucky you!', ja: 'ぼくも！いいね！' }] },
    ] },
    card: {
      title: 'My Weekend Schedule', titleJa: '週末の過ごし方カード', icon: '⏰', color: '#F2A23C', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['I usually get up at ', { s: 'up' }, '.'], ['I ', { s: 'freq' }, ' ', { s: 'act' }, ' at ', { s: 'when' }, '.'], ['I ', { s: 'freq2' }, ' ', { s: 'act2' }, ' at ', { s: 'when2' }, '.'], ['I usually go to bed at ', { s: 'bed' }, '.']],
      slots: [{ id: 'up', hint: '起きる時刻', pick: TIMES_AM }, { id: 'freq', hint: 'ひん度', accept: ['freq'] }, { id: 'act', hint: 'すること', accept: ['act62'] }, { id: 'when', hint: '時刻', pick: [...TIMES_AM, ...TIMES_PM] }, { id: 'freq2', hint: 'ひん度', accept: ['freq'] }, { id: 'act2', hint: 'すること', accept: ['act62'] }, { id: 'when2', hint: '時刻', pick: [...TIMES_AM, ...TIMES_PM] }, { id: 'bed', hint: 'ねる時刻', pick: TIMES_PM.slice(7) }],
      sample: { name: 'Tsunagi', fill: { up: '6 a.m.', freq: 'sometimes', act: 'play tennis', when: '9:30 a.m.', freq2: 'usually', act2: 'walk my dog', when2: '5 p.m.', bed: '8 p.m.' } },
      pic: 'act', pic2: 'act2',
      chips: [
        { id: 'freq', kind: 'more', label: 'How often', ja: 'ひん度', words: [W('always', '💯', 'いつも'), W('usually', '🔁', 'ふだん'), W('sometimes', '🌗', 'ときどき'), W('never', '🚫', '決して〜ない')] },
        { id: 'act62', kind: 'noun', label: 'Things I do', ja: '一日の生活', words: [W('walk my dog', '🐕', '犬の散歩をする'), W('play tennis', '🎾', 'テニスをする'), W('do my homework', '📝', '宿題をする'), W('read books', '📚', '本を読む'), W('take a bath', '🛁', 'おふろに入る'), W('wash the dishes', '🍽️', '皿をあらう'), W('take out the garbage', '🗑️', 'ゴミを出す'), W('practice the piano', '🎹', 'ピアノを練習する'), W('watch TV', '📺', 'テレビを見る'), W('play video games', '🎮', 'テレビゲームをする'), W('eat breakfast', '🍳', '朝ごはんを食べる'), W('clean my room', '🧹', '部屋をそうじする')] }],
      talk: { start: 'Hello.', end: 'Lucky you! / Thank you.', ask: 'What time do you go to bed?' },
    },
  },
  {
    id: 'g6u3', grade: 6, n: 3, title: 'My Weekend', goalJa: '週末にしたことを伝え合って、おたがいの生活をよく知ろう。',
    comic: { title: 'Pan Ate a Lot', titleJa: 'パンはいっぱい食べた', panels: [
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'talk' }, { who: 'tora', x: 290, mood: 'happy', flip: true }], lines: [
        { who: 'fox', en: 'How was your weekend, Tora?', ja: 'トラ、週末はどうだった？' },
        { who: 'tora', en: 'It was fun. I went to the park with my friends.', ja: '楽しかったよ。友達と公園に行ったんだ。' }] },
      { bg: 'f-forest', cast: [{ who: 'tora', x: 120, mood: 'cheer' }, { who: 'tsu', x: 300, mood: 'happy', flip: true }], props: [{ k: 'ball', x: 210, y: 120, s: 1 }], lines: [
        { who: 'tora', en: 'We enjoyed playing dodgeball.', ja: 'みんなでドッジボールを楽しんだよ。' },
        { who: 'tsu', en: 'Cool! How was the weather?', ja: 'いいね！天気はどうだった？' }] },
      { bg: 'f-class', cast: [{ who: 'tora', x: 110, mood: 'smile' }, { who: 'pan', x: 300, mood: 'happy', flip: true }], lines: [
        { who: 'tora', en: 'It was sunny.', ja: '晴れていたよ。' },
        { who: 'pan', en: 'I went to a restaurant. I ate a lot. It was great!', ja: 'ぼくはレストランに行ったよ。いっぱい食べた。最高だった！' }] },
      { bg: 'f-class', cast: [{ who: 'tsu', x: 120, mood: 'point', hold: 'card' }, { who: 'fox', x: 300, mood: 'smile', flip: true }], lines: [
        { who: 'tsu', en: 'My weekend was great. I went to the beach with my dog.', ja: 'ぼくの週末は最高だった。犬とビーチに行ったんだ。' },
        { who: 'fox', en: 'Cool!', ja: 'いいね！' }] },
    ] },
    card: {
      title: 'My Weekend Card', titleJa: '週末にしたことカード', icon: '🏖️', color: '#26A69A', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['My weekend was ', { s: 'feel' }, '.'], ['I went to ', { s: 'place' }, ' with my ', { s: 'who' }, '.'], ['I enjoyed ', { s: 'ing' }, '.'], ['It was ', { s: 'weather' }, '.']],
      slots: [{ id: 'feel', hint: '感想', accept: ['feel63'] }, { id: 'place', hint: '行った場所', accept: ['place63'] }, { id: 'who', hint: 'だれと', accept: ['family', 'pet'] }, { id: 'ing', hint: '楽しんだこと', accept: ['ing63'] }, { id: 'weather', hint: '天気', accept: ['weather'] }],
      sample: { name: 'Tsunagi', fill: { feel: 'great', place: 'the beach', who: 'dog', ing: 'swimming', weather: 'sunny' } },
      pic: 'place', pic2: 'weather',
      chips: [
        { id: 'feel63', kind: 'adj', label: 'How was it?', ja: '感想', words: [W('fun', '🎉', '楽しい'), W('great', '👍', '最高の'), W('exciting', '🤩', 'わくわくする'), W('good', '🙂', 'よい'), W('nice', '😊', 'すてきな'), W('interesting', '🤔', 'おもしろい'), W('relaxing', '😌', 'のんびりした'), W('busy', '😵', 'いそがしい')] },
        { id: 'place63', kind: 'noun', label: 'Places', ja: '場所', words: [W('the park', '🏞️', '公園'), W('the beach', '🏖️', 'ビーチ'), W('the zoo', '🦁', '動物園'), W('the mountains', '⛰️', '山'), W('the library', '📚', '図書館'), W('the museum', '🏛️', '博物館'), W('the aquarium', '🐠', '水族館'), W('the shopping mall', '🛍️', 'ショッピングモール'), W('the river', '🏞️', '川'), W('a restaurant', '🍽️', 'レストラン')] },
        { id: 'pet', kind: 'noun', label: 'Pets', ja: 'ペット', words: [W('dog', '🐕', '犬'), W('cat', '🐈', 'ねこ'), W('friends', '👫', '友達'), W('family', '👨‍👩‍👧', '家族')] },
        FAMILY,
        { id: 'ing63', kind: 'more', label: 'Fun things', ja: '楽しんだこと', words: [W('swimming', '🏊', '泳ぐこと'), W('playing dodgeball', '🤾', 'ドッジボール'), W('fishing', '🎣', 'つり'), W('camping', '🏕️', 'キャンプ'), W('shopping', '🛍️', '買い物'), W('reading', '📚', '読書'), W('watching movies', '🎬', '映画を見ること'), W('cooking', '🍳', '料理'), W('hiking', '🥾', 'ハイキング'), W('singing', '🎤', '歌うこと')] },
        { id: 'weather', kind: 'adj', label: 'Weather', ja: '天気', words: [W('sunny', '☀️', '晴れの'), W('cloudy', '☁️', 'くもりの'), W('rainy', '🌧️', '雨の'), W('snowy', '❄️', '雪の'), W('windy', '🌬️', '風の強い'), W('hot', '🥵', '暑い'), W('cold', '🥶', '寒い')] }],
      talk: { start: 'Hello.', end: 'Cool! / Thank you.', ask: 'How was your weekend?' },
    },
  },
  {
    id: 'g6u4', grade: 6, n: 4, title: 'Let’s see the world.', goalJa: '行きたい国について、その国のみりょくを紹介し合おう。',
    comic: { title: 'You Can See … Me!', titleJa: '見られるのは…ぼく！', panels: [
      { bg: 'f-stage', cast: [{ who: 'cam', x: 130, mood: 'talk' }, { who: 'momo', x: 310, mood: 'smile', flip: true }], lines: [
        { who: 'cam', en: 'Let’s go to Egypt. You can see the pyramids.', ja: 'エジプトに行こう。ピラミッドが見られるよ。' },
        { who: 'momo', en: 'Wow! Anything else?', ja: 'わあ！ほかには？' }] },
      { bg: 'f-stage', cast: [{ who: 'kiki', x: 130, mood: 'happy' }, { who: 'tora', x: 310, mood: 'surprised', flip: true }], lines: [
        { who: 'kiki', en: 'Let’s go to Australia. You can see koalas … like me!', ja: 'オーストラリアに行こう。コアラが見られるよ…ぼくみたいな！' },
        { who: 'tora', en: 'Ha ha!', ja: 'あはは！' }] },
      { bg: 'f-stage', cast: [{ who: 'tsu', x: 130, mood: 'point' }, { who: 'pan', x: 310, mood: 'think', flip: true }], lines: [
        { who: 'tsu', en: 'Let’s go to France. You can see the Eiffel Tower. It’s beautiful.', ja: 'フランスに行こう。エッフェル塔が見られるよ。きれいなんだ。' },
        { who: 'pan', en: 'Where do you want to go?', ja: 'きみはどこに行きたい？' }] },
      { bg: 'f-stage', cast: [{ who: 'tsu', x: 130, mood: 'cheer', hold: 'card' }, { who: 'fox', x: 310, mood: 'happy', flip: true }], lines: [
        { who: 'tsu', en: 'You can eat croissants, too. France is a nice country.', ja: 'クロワッサンも食べられるよ。フランスはすてきな国です。' },
        { who: 'fox', en: 'Great!', ja: 'すばらしい！' }] },
    ] },
    card: {
      title: 'Let’s Go! Card', titleJa: '行きたい国カード', icon: '✈️', color: '#8E6BB8', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['Let’s go to ', { s: 'country' }, '.'], ['You can see ', { s: 'sight' }, '. It’s ', { s: 'adj' }, '.'], ['You can eat ', { s: 'food' }, '.'], [{ s: 'country' }, ' is a nice country.']],
      slots: [{ id: 'country', hint: '行きたい国', accept: ['country'] }, { id: 'sight', hint: '見られるもの', accept: ['sight'] }, { id: 'adj', hint: 'ようす', accept: ['adj64'] }, { id: 'food', hint: '食べられるもの', accept: ['food64'] }],
      sample: { name: 'Tsunagi', fill: { country: 'France', sight: 'the Eiffel Tower', adj: 'beautiful', food: 'croissants' } },
      pic: 'country', pic2: 'sight',
      chips: [
        { id: 'country', kind: 'noun', label: 'Countries', ja: '国', words: COUNTRIES },
        { id: 'sight', kind: 'noun', label: 'Things to see', ja: '見られるもの', words: [W('the Eiffel Tower', '🗼', 'エッフェル塔'), W('the pyramids', '🔺', 'ピラミッド'), W('koalas', '🐨', 'コアラ'), W('kangaroos', '🦘', 'カンガルー'), W('the Great Wall', '🧱', '万里の長城'), W('pandas', '🐼', 'パンダ'), W('the Statue of Liberty', '🗽', '自由の女神'), W('Big Ben', '🕰️', 'ビッグ・ベン'), W('giraffes', '🦒', 'キリン'), W('the Taj Mahal', '🕌', 'タージ・マハル'), W('Niagara Falls', '🌊', 'ナイアガラの滝'), W('a famous museum', '🏛️', '有名な美術館')] },
        { id: 'adj64', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('beautiful', '🌸', '美しい'), W('big', '🐘', '大きい'), W('famous', '⭐', '有名な'), W('old', '🏛️', '古い'), W('cute', '🥰', 'かわいい'), W('exciting', '🤩', 'わくわくする'), W('great', '👍', 'すばらしい'), W('tall', '📏', '高い')] },
        { id: 'food64', kind: 'noun', label: 'Food', ja: '食べ物', words: [W('croissants', '🥐', 'クロワッサン'), W('pizza', '🍕', 'ピザ'), W('pasta', '🍝', 'パスタ'), W('curry', '🍛', 'カレー'), W('hamburgers', '🍔', 'ハンバーガー'), W('steak', '🥩', 'ステーキ'), W('dumplings', '🥟', 'ぎょうざ'), W('kimchi', '🥬', 'キムチ'), W('paella', '🥘', 'パエリア'), W('fish and chips', '🐟', 'フィッシュアンドチップス'), W('pretzels', '🥨', 'プレッツェル'), W('gelato', '🍨', 'ジェラート')] }],
      talk: { start: 'Hello.', end: 'Anything else? / Thank you.', ask: 'Where do you want to go?' },
    },
  },
  {
    id: 'g6u5', grade: 6, n: 5, title: 'Where is it from?', goalJa: '身の回りのものがどこから来たのか調べて発表しよう。',
    comic: { title: 'Can You Guess?', titleJa: 'わかるかな？', panels: [
      { bg: 'f-stage', cast: [{ who: 'tsu', x: 120, mood: 'point', hold: 'cap' }, { who: 'pan', x: 300, mood: 'think', flip: true }], lines: [
        { who: 'tsu', en: 'This is my cap. Where is it from? Can you guess?', ja: 'これはぼくのぼうし。どこから来たと思う？わかるかな？' },
        { who: 'pan', en: 'China?', ja: '中国？' }] },
      { bg: 'f-stage', cast: [{ who: 'tsu', x: 120, mood: 'happy', cap: true }, { who: 'pan', x: 300, mood: 'surprised', flip: true }], props: [{ k: 'map', x: 210, y: 105, s: 1 }], lines: [
        { who: 'tsu', en: 'No. It’s from Vietnam. Vietnam is in Asia.', ja: 'ちがうよ。ベトナムからだよ。ベトナムはアジアにあるんだ。' },
        { who: 'tsu', en: 'Vietnam is a nice country.', ja: 'ベトナムはすてきな国だよ。' }] },
      { bg: 'f-stage', cast: [{ who: 'cam', x: 120, mood: 'talk', hold: 'tshirt' }, { who: 'kiki', x: 300, mood: 'sleepy', flip: true, hold: 'pillow' }], lines: [
        { who: 'cam', en: 'This is my T-shirt. It’s from India.', ja: 'これはぼくのTシャツ。インドからだよ。' },
        { who: 'kiki', en: 'My pillow is from … Australia. Zzz …', ja: 'ぼくのまくらは…オーストラリアから。スー…' }] },
      { bg: 'f-stage', cast: [{ who: 'fox', x: 110, mood: 'cheer' }, { who: 'tsu', x: 290, mood: 'cheer', flip: true, hold: 'card' }], lines: [
        { who: 'fox', en: 'We are the clothes team!', ja: 'わたしたちは服チームです！' },
        { who: 'tsu', en: 'Many things are from other countries!', ja: 'たくさんのものがほかの国から来ているんだね！' }] },
    ] },
    card: {
      title: 'World Link Card', titleJa: '世界とのつながりカード', icon: '🌏', color: '#2E7D9A', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['This is my ', { s: 'item' }, '.'], ['It’s from ', { s: 'country' }, '.'], [{ s: 'country' }, ' is in ', { s: 'area' }, '.'], [{ s: 'country' }, ' is ', { a: 'adj' }, ' ', { s: 'adj' }, ' country.']],
      slots: [{ id: 'item', hint: '身の回りのもの', accept: ['item65'] }, { id: 'country', hint: '国', accept: ['country65'] }, { id: 'area', hint: '地域', accept: ['area'] }, { id: 'adj', hint: 'ようす', accept: ['adj65'] }],
      sample: { name: 'Tsunagi', fill: { item: 'cap', country: 'Vietnam', area: 'Asia', adj: 'nice' } },
      pic: 'item', pic2: 'country',
      chips: [
        { id: 'item65', kind: 'noun', label: 'Things', ja: '身の回りのもの', words: [W('cap', '🧢', 'ぼうし'), W('T-shirt', '👕', 'Tシャツ'), W('bag', '🎒', 'かばん'), W('watch', '⌚', 'うで時計'), W('pencil case', '✏️', '筆箱'), W('soccer ball', '⚽', 'サッカーボール'), W('banana', '🍌', 'バナナ'), W('umbrella', '☂️', 'かさ'), W('jacket', '🧥', '上着'), W('chocolate', '🍫', 'チョコレート'), W('coffee', '☕', 'コーヒー'), W('glue', '🧴', 'のり')] },
        { id: 'country65', kind: 'noun', label: 'Countries', ja: '国', words: [W('Vietnam', '🇻🇳', 'ベトナム'), W('China', '🇨🇳🐼', '中国'), W('India', '🇮🇳🍛', 'インド'), W('Thailand', '🇹🇭', 'タイ'), W('Korea', '🇰🇷🥢', '韓国'), W('the Philippines', '🇵🇭', 'フィリピン'), W('America', '🇺🇸🗽', 'アメリカ'), W('Brazil', '🇧🇷⚽', 'ブラジル'), W('Italy', '🇮🇹🍕', 'イタリア'), W('France', '🇫🇷🥐', 'フランス'), W('Australia', '🇦🇺🐨', 'オーストラリア'), W('Kenya', '🇰🇪🦒', 'ケニア'), W('Ghana', '🇬🇭', 'ガーナ')] },
        { id: 'area', kind: 'noun', label: 'Areas', ja: '地域', words: [W('Asia', '🌏', 'アジア'), W('Europe', '🌍', 'ヨーロッパ'), W('Africa', '🌍', 'アフリカ'), W('North America', '🌎', '北アメリカ'), W('South America', '🌎', '南アメリカ'), W('Oceania', '🌏', 'オセアニア')] },
        { id: 'adj65', kind: 'adj', label: 'Adjectives', ja: 'ようす', words: [W('nice', '👍', 'すてきな'), W('big', '🐘', '大きい'), W('beautiful', '🌸', '美しい'), W('hot', '🔥', '暑い'), W('interesting', '🤔', 'おもしろい'), W('friendly', '🤝', '親しみやすい'), W('famous', '⭐', '有名な'), W('exciting', '🤩', 'わくわくする')] }],
      talk: { start: 'Hello, everyone.', end: 'Thank you for listening.', ask: 'Where is it from? Can you guess?' },
    },
  },
  {
    id: 'g6u6', grade: 6, n: 6, title: 'Save the animals.', goalJa: '生き物のために身近でできることを発表し合おう。',
    comic: { title: 'Plastic at the Beach', titleJa: 'ビーチのプラスチック', panels: [
      { bg: 'f-beach', cast: [{ who: 'tsu', x: 120, mood: 'point' }, { who: 'momo', x: 300, mood: 'surprised', flip: true }], props: [{ k: 'turtle', x: 210, y: 262, s: 1 }], lines: [
        { who: 'tsu', en: 'Let’s save the sea turtles. Sea turtles live in the sea.', ja: 'ウミガメを守ろう。ウミガメは海に住んでいるよ。' },
        { who: 'momo', en: 'Look! A sea turtle!', ja: '見て！ウミガメ！' }] },
      { bg: 'f-beach', cast: [{ who: 'pan', x: 120, mood: 'sad' }, { who: 'tsu', x: 300, mood: 'sad', flip: true }], props: [{ k: 'bag', x: 210, y: 255, s: 1 }], lines: [
        { who: 'pan', en: 'Oh, no! Plastic bags!', ja: 'ああ！ビニールぶくろだ！' },
        { who: 'tsu', en: 'Plastic is a big problem.', ja: 'プラスチックは大きな問題なんだ。' }] },
      { bg: 'f-forest', cast: [{ who: 'tora', x: 140, mood: 'sad' }, { who: 'fox', x: 310, mood: 'think', flip: true }], lines: [
        { who: 'tora', en: 'Tigers live in the forest. Cutting trees is a big problem, too.', ja: 'トラは森に住んでいる。木を切ることも大きな問題なんだ。' },
        { who: 'fox', en: 'Hmm … What can we do?', ja: 'うーん…わたしたちに何ができるかな？' }] },
      { bg: 'f-beach', cast: [{ who: 'momo', x: 120, mood: 'cheer', hold: 'ecobag' }, { who: 'tsu', x: 300, mood: 'happy', flip: true, hold: 'card' }], lines: [
        { who: 'momo', en: 'I have an idea. We can use eco-friendly bags!', ja: 'いい考えがある。エコバッグを使えばいいんだ！' },
        { who: 'tsu', en: 'Nice idea!', ja: 'いい考えだね！' }] },
    ] },
    card: {
      title: 'We Can Do It! Card', titleJa: 'わたしたちができることカード', icon: '🐢', color: '#2E9E6B', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['Let’s save the ', { s: 'animal' }, '.'], [{ s: 'animal' }, ' live in the ', { s: 'home' }, '.'], [{ s: 'problem' }, ' is a big problem.'], ['We can ', { s: 'action' }, '.']],
      slots: [{ id: 'animal', hint: '救いたい生き物', accept: ['animal66'] }, { id: 'home', hint: '暮らす場所', accept: ['home66'] }, { id: 'problem', hint: '問題', accept: ['problem66'] }, { id: 'action', hint: 'できること', accept: ['action66'] }],
      sample: { name: 'Tsunagi', fill: { animal: 'sea turtles', home: 'sea', problem: 'plastic', action: 'use eco-friendly bags' } },
      pic: 'animal', pic2: 'action',
      chips: [
        { id: 'animal66', kind: 'noun', label: 'Animals', ja: '生き物', words: [W('sea turtles', '🐢', 'ウミガメ'), W('polar bears', '🐻‍❄️', 'ホッキョクグマ'), W('elephants', '🐘', 'ゾウ'), W('tigers', '🐯', 'トラ'), W('pandas', '🐼', 'パンダ'), W('koalas', '🐨', 'コアラ'), W('orangutans', '🦧', 'オランウータン'), W('gorillas', '🦍', 'ゴリラ'), W('whales', '🐋', 'クジラ'), W('penguins', '🐧', 'ペンギン'), W('owls', '🦉', 'フクロウ'), W('sharks', '🦈', 'サメ')] },
        { id: 'home66', kind: 'noun', label: 'Homes', ja: '暮らす場所', words: [W('sea', '🌊', '海'), W('forest', '🌳', '森'), W('savanna', '🌾', 'サバンナ'), W('Arctic', '🧊', '北極'), W('mountains', '⛰️', '山'), W('river', '🏞️', '川'), W('jungle', '🌴', 'ジャングル'), W('Antarctic', '🐧', '南極')] },
        { id: 'problem66', kind: 'noun', label: 'Problems', ja: '問題', words: [W('plastic', '🛍️', 'プラスチック'), W('global warming', '🌡️', '地球温暖化'), W('cutting trees', '🪓', '木を切ること'), W('hunting', '🏹', '狩り'), W('dirty water', '🚱', 'よごれた水'), W('trash', '🗑️', 'ゴミ'), W('forest fires', '🔥', '森林火災')] },
        { id: 'action66', kind: 'more', label: 'What we can do', ja: 'できること', words: [W('use eco-friendly bags', '👜', 'エコバッグを使う'), W('reuse plastic bags', '♻️', 'レジぶくろを再利用する'), W('recycle bottles', '🍶', 'ボトルをリサイクルする'), W('save energy', '💡', '電気を節約する'), W('plant trees', '🌱', '木を植える'), W('clean the beach', '🧹', 'ビーチをそうじする'), W('save water', '🚰', '水を節約する'), W('use my own bottle', '🧴', 'マイボトルを使う')] }],
      talk: { start: 'Hello.', end: 'Nice idea! / Thank you.', ask: 'What can we do?' },
    },
  },
  {
    id: 'g6u7', grade: 6, n: 7, title: 'My Best Memory', goalJa: '小学校生活の思い出をふり返って、思いを伝え合おう。',
    comic: { title: 'The Deer Ate My Map', titleJa: 'シカに地図を食べられた', panels: [
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'talk' }, { who: 'momo', x: 290, mood: 'happy', flip: true }], lines: [
        { who: 'fox', en: 'What’s your best memory, Momo?', ja: 'モモ、いちばんの思い出は何？' },
        { who: 'momo', en: 'My best memory is our school trip.', ja: 'わたしのいちばんの思い出は修学旅行です。' }] },
      { bg: 'f-class', cast: [{ who: 'momo', x: 120, mood: 'talk', hold: 'photo' }, { who: 'tora', x: 300, mood: 'smile', flip: true }], lines: [
        { who: 'momo', en: 'We went to Todaiji Temple.', ja: '東大寺に行きました。' },
        { who: 'tora', en: 'How was Todaiji Temple?', ja: '東大寺はどうだった？' }] },
      { bg: 'f-forest', cast: [{ who: 'momo', x: 120, mood: 'surprised' }, { who: 'tsu', x: 310, mood: 'happy', flip: true }], props: [{ k: 'deer', x: 215, y: 262, s: 1 }], lines: [
        { who: 'momo', en: 'It was old and great. I saw many deer. A deer ate my map!', ja: '古くてすばらしかった。たくさんのシカを見たよ。シカがわたしの地図を食べたの！' },
        { who: 'tsu', en: 'Oh, no!', ja: 'あらら！' }] },
      { bg: 'f-class', cast: [{ who: 'tsu', x: 120, mood: 'cheer', hold: 'card' }, { who: 'fox', x: 300, mood: 'happy', flip: true }], lines: [
        { who: 'tsu', en: 'My best memory is our sports day. I enjoyed the relay. It was exciting!', ja: 'ぼくのいちばんの思い出は運動会。リレーを楽しんだよ。わくわくした！' },
        { who: 'fox', en: 'Nice talking to you.', ja: '話せてよかったです。' }] },
    ] },
    card: {
      title: 'My Best Memory Card', titleJa: '思い出カード', icon: '📸', color: '#C0705A', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['My best memory is our ', { s: 'event' }, '.'], ['We went to ', { s: 'place' }, '.'], ['I ', { s: 'did' }, ' ', { s: 'thing' }, '.'], ['It was ', { s: 'adj1' }, ' and ', { s: 'adj2' }, '.']],
      slots: [{ id: 'event', hint: '学校行事', accept: ['event'] }, { id: 'place', hint: '行った場所', accept: ['place67'] }, { id: 'did', hint: 'したこと', pick: ['saw', 'enjoyed', 'ate', 'played', 'visited'] }, { id: 'thing', hint: 'もの・こと', accept: ['thing67'] }, { id: 'adj1', hint: '感想', accept: ['adj67'] }, { id: 'adj2', hint: '感想', accept: ['adj67'] }],
      sample: { name: 'Tsunagi', fill: { event: 'school trip', place: 'Nara', did: 'saw', thing: 'many deer', adj1: 'fun', adj2: 'exciting' } },
      pic: 'event', pic2: 'thing',
      chips: [
        { id: 'event', kind: 'noun', label: 'School events', ja: '学校行事', words: [W('school trip', '🚌', '修学旅行'), W('sports day', '🏃', '運動会'), W('music festival', '🎶', '音楽会'), W('field trip', '🎒', '遠足'), W('swimming meet', '🏊', '水泳大会'), W('drama festival', '🎭', '学芸会'), W('summer camp', '🏕️', '林間学校'), W('volunteer day', '🤝', 'ボランティアの日')] },
        { id: 'place67', kind: 'noun', label: 'Places', ja: '場所', words: [W('Nara', '🦌', '奈良'), W('Kyoto', '🏯', '京都'), W('Nikko', '⛩️', '日光'), W('Tokyo', '🗼', '東京'), W('Kamakura', '🛕', '鎌倉'), W('Todaiji Temple', '🛕', '東大寺'), W('the mountains', '⛰️', '山'), W('the zoo', '🦁', '動物園'), W('the sea', '🌊', '海'), W('our gym', '🏫', '体育館')] },
        { id: 'thing67', kind: 'noun', label: 'Things', ja: 'もの・こと', words: [W('many deer', '🦌', 'たくさんのシカ'), W('a big Buddha', '🧘', '大仏'), W('beautiful temples', '🛕', '美しいお寺'), W('the relay', '🏃', 'リレー'), W('the recorder', '🎶', 'リコーダー'), W('curry', '🍛', 'カレー'), W('many animals', '🦒', 'たくさんの動物'), W('fireworks', '🎆', '花火'), W('a play', '🎭', '劇'), W('dodgeball', '🤾', 'ドッジボール')] },
        { id: 'adj67', kind: 'adj', label: 'How was it?', ja: '感想', words: [W('fun', '🎉', '楽しい'), W('great', '👍', 'すばらしい'), W('exciting', '🤩', 'わくわくする'), W('old', '🏯', '古い'), W('beautiful', '🌸', '美しい'), W('interesting', '🤔', 'おもしろい'), W('delicious', '😋', 'おいしい'), W('big', '🐘', '大きい')] }],
      talk: { start: 'Hello.', end: 'Nice talking to you.', ask: 'What’s your best memory?' },
    },
  },
  {
    id: 'g6u8', grade: 6, n: 8, title: 'My Future, My Dream', goalJa: 'おたがいの夢を応援するために、将来したいことを伝え合おう。',
    comic: { title: 'The Sleeping Club', titleJa: 'おひるねクラブ', panels: [
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'talk' }, { who: 'kiki', x: 290, mood: 'sleepy', flip: true }], lines: [
        { who: 'fox', en: 'What club do you want to join, Kiki?', ja: 'キキ、何のクラブに入りたい？' },
        { who: 'kiki', en: 'I want to join … the sleeping club.', ja: 'ぼくは…おひるねクラブに入りたい。' }] },
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'surprised' }, { who: 'momo', x: 290, mood: 'cheer', flip: true }], lines: [
        { who: 'fox', en: 'There is no sleeping club, Kiki!', ja: 'おひるねクラブはないよ、キキ！' },
        { who: 'momo', en: 'I want to join the chorus. I’m good at singing.', ja: 'わたしは合唱部に入りたい。歌が得意なの。' }] },
      { bg: 'f-class', cast: [{ who: 'fox', x: 110, mood: 'talk' }, { who: 'tora', x: 290, mood: 'happy', flip: true }], props: [{ k: 'heart', x: 205, y: 110, s: 1 }], lines: [
        { who: 'fox', en: 'What do you want to be, Tora?', ja: 'トラ、将来何になりたい？' },
        { who: 'tora', en: 'I want to be a doctor. I want to help people in Africa.', ja: '医者になりたい。アフリカの人たちを助けたいんだ。' }] },
      { bg: 'f-class', cast: [{ who: 'tsu', x: 120, mood: 'cheer', hold: 'card' }, { who: 'kiki', x: 300, mood: 'happy', flip: true }], lines: [
        { who: 'tsu', en: 'I want to be a teacher in Japan, like Mr. Renji!', ja: 'ぼくはレンジ先生みたいに、日本で先生になりたい！' },
        { who: 'kiki', en: 'Good luck!', ja: 'がんばってね！' }] },
    ] },
    card: {
      title: 'My Future Card', titleJa: '将来カード', icon: '🌠', color: '#E0779B', nameLabel: 'Your name', nameJa: '自分の名前',
      lines: [['I want to join the ', { s: 'club' }, '.'], ['I’m good at ', { s: 'good' }, '.'], ['I want to be ', { a: 'job' }, ' ', { s: 'job' }, '.'], ['I want to help ', { s: 'help' }, '.']],
      slots: [{ id: 'club', hint: '入りたい部活動', accept: ['club'] }, { id: 'good', hint: '得意なこと', accept: ['good68'] }, { id: 'job', hint: 'なりたい職業', accept: ['job68'] }, { id: 'help', hint: '助けたい人・もの', accept: ['help68'] }],
      sample: { name: 'Tsunagi', fill: { club: 'brass band', good: 'singing', job: 'teacher', help: 'children' } },
      pic: 'job', pic2: 'club',
      chips: [
        { id: 'club', kind: 'noun', label: 'Clubs', ja: '部活動', words: [W('chorus', '🎤', '合唱部'), W('brass band', '🎺', '吹奏楽部'), W('soccer team', '⚽', 'サッカー部'), W('baseball team', '⚾', '野球部'), W('basketball team', '🏀', 'バスケットボール部'), W('tennis team', '🎾', 'テニス部'), W('volleyball team', '🏐', 'バレーボール部'), W('track and field team', '🏃', '陸上部'), W('art club', '🎨', '美術部'), W('science club', '🔬', '科学部'), W('computer club', '💻', 'コンピューター部'), W('kendo club', '🥋', '剣道部')] },
        { id: 'good68', kind: 'more', label: 'Good at …', ja: '得意なこと', words: [W('singing', '🎤', '歌うこと'), W('running', '🏃', '走ること'), W('drawing', '✏️', '絵をかくこと'), W('cooking', '🍳', '料理'), W('swimming', '🏊', '水泳'), W('playing soccer', '⚽', 'サッカー'), W('playing the piano', '🎹', 'ピアノ'), W('dancing', '💃', 'ダンス'), W('writing stories', '📝', '物語を書くこと'), W('helping people', '🤝', '人を助けること')] },
        { id: 'job68', kind: 'noun', label: 'Jobs', ja: '職業', words: [W('teacher', '🧑‍🏫', '先生'), W('doctor', '🧑‍⚕️', '医者'), W('vet', '🐾', '獣医'), W('nurse', '🧑‍⚕️', '看護師'), W('pilot', '🧑‍✈️', 'パイロット'), W('singer', '🧑‍🎤', '歌手'), W('astronaut', '🧑‍🚀', '宇宙飛行士'), W('cook', '🧑‍🍳', '料理人'), W('scientist', '🧑‍🔬', '科学者'), W('soccer player', '⚽', 'サッカー選手'), W('artist', '🧑‍🎨', '芸術家'), W('game creator', '🎮', 'ゲームクリエイター'), W('firefighter', '🧑‍🚒', '消防士')] },
        { id: 'help68', kind: 'noun', label: 'People & things', ja: '助けたい人・もの', words: [W('children', '🧒', '子どもたち'), W('people in Africa', '🌍', 'アフリカの人たち'), W('animals', '🐾', '動物'), W('sick people', '🤒', '病気の人'), W('old people', '👵', 'お年寄り'), W('my town', '🏘️', 'わたしの町'), W('the earth', '🌏', '地球'), W('my family', '👨‍👩‍👧', '家族')] }],
      talk: { start: 'Hello.', end: 'Good luck!', ask: 'What do you want to be?' },
    },
  },
];

/* ---------- helpers (pure, tested) ---------- */
export const unitById = (id: string): Unit | undefined => UNITS.find((u) => u.id === id);
export const unitsOf = (g: 5 | 6): Unit[] => UNITS.filter((u) => u.grade === g);

/** every word a slot can take (chip words for drag slots, the options for pick slots) */
export function wordsFor(card: Card, slotId: string): string[] {
  const sl = card.slots.find((s) => s.id === slotId);
  if (!sl) return [];
  if (sl.pick) return sl.pick.slice();
  const out: string[] = [];
  for (const g of card.chips) if ((sl.accept || []).includes(g.id)) for (const w of g.words) if (!out.includes(w.w)) out.push(w.w);
  return out;
}
/** the chip (word + picture) for a word on this card, if any */
/** the picture on a unit's album photo (21 Nov 2026: no two units of an album show the same picture) */
export function coverWord(card: Card): string | undefined { return card.cover ?? card.sample.fill[card.pic]; }
export function wordInfo(card: Card, w: string | undefined): Word | undefined {
  if (!w) return undefined;
  for (const g of card.chips) { const f = g.words.find((x) => x.w === w); if (f) return f; }
  return undefined;
}
/** may this chip group go in this slot? */
export const accepts = (card: Card, slotId: string, groupId: string): boolean => !!card.slots.find((s) => s.id === slotId)?.accept?.includes(groupId);

const vowel = (w: string) => /^[aeiou]/i.test(w.trim()) && !/^(uni|use|eu|one)/i.test(w.trim());
/** "a" or "an" for the word that follows */
export const article = (next: string | undefined): string => (next && vowel(next) ? 'an' : 'a');
const capFirst = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export type Piece = { t: string; slot?: string; name?: boolean; empty?: boolean };
/** one card line as pieces: text, filled/empty slots, the name, a/an; the first word of a line gets a capital */
export function linePieces(line: Tok[], fill: Record<string, string>, name: string): Piece[] {
  const out: Piece[] = [];
  line.forEach((tk, i) => {
    if (typeof tk === 'string') { out.push({ t: tk }); return; }
    if ('name' in tk) { out.push({ t: name, name: true, empty: !name.trim() }); return; }
    if ('a' in tk) { out.push({ t: article(fill[tk.a]) }); return; }
    const v = fill[tk.s];
    out.push({ t: v ? (i === 0 ? capFirst(v) : v) : '', slot: tk.s, empty: !v });
  });
  if (out[0] && !out[0].slot && !out[0].name) out[0] = { ...out[0], t: capFirst(out[0].t) };
  return out;
}
/** the finished sentence (for reading aloud and for the download) */
export const lineText = (line: Tok[], fill: Record<string, string>, name: string): string =>
  linePieces(line, fill, name).map((p) => (p.empty ? '___' : p.t)).join('');
/** every slot that must be filled before the card is done (each slot once, even if it shows on two lines) */
export const slotIds = (card: Card): string[] => card.slots.map((s) => s.id);
export const isDone = (card: Card, fill: Record<string, string>): boolean => slotIds(card).every((id) => !!fill[id]);
export const usesName = (card: Card): boolean => card.lines.some((l) => l.some((t) => typeof t !== 'string' && 'name' in t));

/* ---------- 🙂 faces for the card's picture box (tap the box): clay 3D people and funny characters ---------- */
export type Face = { id: string; e: string; en: string; ja: string; group: 'kids' | 'grown' | 'funny' };
const F = (id: string, e: string, en: string, ja: string, group: Face['group']): Face => ({ id, e, en, ja, group });
export const FACE_GROUPS: { id: Face['group']; en: string; ja: string }[] = [
  { id: 'kids', en: 'Boys & girls', ja: '男の子・女の子' }, { id: 'grown', en: 'Family', ja: '家族・大人' }, { id: 'funny', en: 'Funny', ja: 'おもしろ' }];
export const FACES: Face[] = [
  F('boy', '👦', 'boy', '男の子', 'kids'), F('girl', '👧', 'girl', '女の子', 'kids'), F('kid', '🧒', 'kid', '子ども', 'kids'),
  F('blond-boy', '👱', 'boy', '男の子', 'kids'), F('blond-girl', '👱‍♀️', 'girl', '女の子', 'kids'), F('red-girl', '👩‍🦰', 'girl', '女の子', 'kids'),
  F('curly-boy', '👨‍🦱', 'boy', '男の子', 'kids'), F('curly-girl', '👩‍🦱', 'girl', '女の子', 'kids'), F('student', '🧑‍🎓', 'student', '学生', 'kids'),
  F('cap-boy', '👲', 'boy', '男の子', 'kids'), F('scarf-girl', '🧕', 'girl', '女の子', 'kids'),
  F('woman', '👩', 'woman', '女の人', 'grown'), F('man', '👨', 'man', '男の人', 'grown'), F('grandma', '👵', 'grandma', 'おばあちゃん', 'grown'),
  F('grandpa', '👴', 'grandpa', 'おじいちゃん', 'grown'), F('baby', '👶', 'baby', '赤ちゃん', 'grown'), F('cook', '🧑‍🍳', 'cook', '料理人', 'grown'),
  F('scientist', '🧑‍🔬', 'scientist', '科学者', 'grown'), F('singer', '🧑‍🎤', 'singer', '歌手', 'grown'), F('artist', '🧑‍🎨', 'artist', '芸術家', 'grown'),
  F('ninja', '🥷', 'ninja', '忍者', 'funny'), F('hero', '🦸', 'superhero', 'スーパーヒーロー', 'funny'), F('heroine', '🦸‍♀️', 'superhero', 'スーパーヒーロー', 'funny'),
  F('wizard', '🧙', 'wizard', '魔法使い', 'funny'), F('fairy', '🧚', 'fairy', '妖精', 'funny'), F('astronaut', '🧑‍🚀', 'astronaut', '宇宙飛行士', 'funny'),
  F('prince', '🤴', 'prince', '王子', 'funny'), F('princess', '👸', 'princess', 'お姫さま', 'funny'), F('robot', '🤖', 'robot', 'ロボット', 'funny'),
  F('alien', '👽', 'alien', 'うちゅう人', 'funny'), F('dino', '🦖', 'dinosaur', '恐竜', 'funny'), F('unicorn', '🦄', 'unicorn', 'ユニコーン', 'funny'),
  F('ghost', '👻', 'ghost', 'おばけ', 'funny'), F('cowboy', '🤠', 'cowboy', 'カウボーイ', 'funny'), F('disguise', '🥸', 'disguise', '変そう', 'funny'),
  F('cat', '🐱', 'cat', 'ねこ', 'funny'), F('dog', '🐶', 'dog', '犬', 'funny'), F('panda', '🐼', 'panda', 'パンダ', 'funny'),
  F('frog', '🐸', 'frog', 'カエル', 'funny'), F('monkey', '🐵', 'monkey', 'サル', 'funny')];
export const faceById = (id: string | undefined): Face | undefined => FACES.find((f) => f.id === id);

/* ---------- 🎙️ every line the planet says, for the American voice pack (scripts/voice-planet.ts) ---------- */
/** words = false: only the dialogues (comic lines, Tsunagi's sample sentences, the talk steps); true: also every chip word and ▾ option */
export function planetVoiceLines(words = false): string[] {
  const out: string[] = [];
  const add = (t: string) => { const v = t.trim(); if (v && !out.includes(v)) out.push(v); };
  for (const u of UNITS) {
    u.comic.panels.forEach((p) => p.lines.forEach((l) => add(l.en)));
    const c = u.card;
    c.lines.forEach((l) => add(lineText(l, c.sample.fill, c.sample.name)));
    add(c.talk.start); add(c.talk.ask); add(c.talk.end);
    if (!words) continue;
    c.chips.forEach((g) => g.words.forEach((w) => add(w.w)));
    c.slots.forEach((s) => (s.pick || []).forEach(add));
  }
  return out;
}
