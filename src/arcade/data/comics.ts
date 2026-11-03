/* 📖 Paper Peek Comics (v36, 2026-11). Text for each comic; the paper art lives in games/paperart.tsx (same id).
   Rules (same as the quiz files): every sentence is natural and at the grade's level (NH word list + unit words),
   each quiz question has exactly one right option, wrong options are clearly wrong.
   Comic 1: NH3 Unit 6 "What does it mean to be a global citizen?" — I wish …, If I were you, I would …,
   noun + that-clause, + review of the present perfect (Unit 2) and want + to (Unit 3). Our own story. */
export type ComicLine = { who: 'mei' | 'sora' | 'lina' | 'mom' | 'nar'; en: string; ja: string; x: number; y: number; w?: number; tail?: 'l' | 'r' | 'b' | 'n'; letter?: boolean };
export type ComicPanel = { id: string; size: 'wide' | 'sq'; lines: ComicLine[]; peek: { en: string; ja: string } };
export type ComicQ = { q: string; ja: string; right: string; wrong: string[] };
export type Comic = { id: string; gid: string; units: string[]; title: string; titleJa: string; blurb: string; panels: ComicPanel[]; quiz: ComicQ[]; talk: { frame: string; ja: string; ex: string }[] };

export const COMICS: Comic[] = [
  {
    id: 'backpack', gid: 'g9', units: ['u6', 'mix'],
    title: 'My Backpack Goes Overseas', titleJa: 'わたしのランドセル、海をわたる',
    blurb: 'Mei has an old school backpack. Where will it go?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'unused', ja: '未使用の、使われていない' }, lines: [
        { who: 'nar', en: 'Saturday morning in Tsukuba.', ja: '土曜日の朝、つくばで。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'mei', en: 'I have had this backpack for nine years.', ja: 'このランドセル、9年間ずっと持っているの。', x: 34, y: 6, w: 31, tail: 'b' },
        { who: 'sora', en: 'Wow! It still looks new!', ja: 'わあ！まだ新しく見えるね！', x: 72, y: 10, w: 25, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'donate', ja: '寄付する' }, lines: [
        { who: 'mei', en: 'I don’t use it now. What should I do?', ja: '今はもう使っていないの。どうしたらいいかな？', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'sora', en: 'If I were you, I would donate it.', ja: 'ぼくが君なら、寄付するよ。', x: 44, y: 30, w: 52, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'supply', ja: '必需品、用品' }, lines: [
        { who: 'mei', en: 'Look! This is a group that sends school supplies overseas.', ja: '見て！これは学用品を海外に送っている団体だよ。', x: 4, y: 4, w: 60, tail: 'b' },
        { who: 'sora', en: 'Let’s send a letter with it!', ja: 'いっしょに手紙も送ろうよ！', x: 50, y: 72, w: 46, tail: 'n' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'overseas', ja: '海外へ' }, lines: [
        { who: 'nar', en: 'The backpack went on a long trip across the sea.', ja: 'ランドセルは、海をこえる長い旅に出た。', x: 2.5, y: 4, w: 40, tail: 'n' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'in the open air', ja: '屋外で' }, lines: [
        { who: 'nar', en: 'In Lina’s town, children often study in the open air.', ja: 'リナの町では、子どもたちはよく外で勉強する。', x: 4, y: 3, w: 62, tail: 'n' },
        { who: 'lina', en: 'I wish I had pens and notebooks.', ja: 'ペンとノートがあればいいのになあ。', x: 3, y: 33, w: 46, tail: 'r' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'ready', ja: '用意ができて' }, lines: [
        { who: 'lina', en: 'A backpack from Japan! There is a letter, too!', ja: '日本からのランドセル！手紙も入ってる！', x: 4, y: 4, w: 56, tail: 'b' },
        { who: 'lina', en: 'Now I’m ready for school!', ja: 'これで学校の準備ができた！', x: 62, y: 3, w: 35, tail: 'n' },
      ] },
      { id: 'p7', size: 'wide', peek: { en: 'abroad', ja: '外国に、海外に' }, lines: [
        { who: 'lina', letter: true, en: 'Dear Mei, thank you so much! I wish I could meet you someday. I want to be a teacher in the future. — Lina', ja: 'メイへ　本当にありがとう！いつか会えたらいいのにな。わたしは将来、先生になりたいです。リナより', x: 3, y: 6, w: 36, tail: 'n' },
        { who: 'mei', en: 'She has never been to Japan. I want to go abroad and meet her!', ja: 'リナは日本に来たことがないんだ。わたしが外国に行って会いたいな！', x: 60, y: 6, w: 37, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'connect', ja: '結びつける、つなぐ' }, lines: [
        { who: 'mei', en: 'Many things that we use every day come from overseas.', ja: 'わたしたちが毎日使う多くのものは、海外から来ているんだね。', x: 3, y: 5, w: 36, tail: 'b' },
        { who: 'sora', en: 'And now your backpack is overseas, too!', ja: 'そして今は、君のランドセルも海外にあるね！', x: 62, y: 5, w: 34, tail: 'b' },
        { who: 'mei', en: 'We are all connected.', ja: 'わたしたちはみんな、つながっているんだね。', x: 38, y: 74, w: 28, tail: 'n' },
      ] },
    ],
    quiz: [
      { q: 'How long has Mei had her backpack?', ja: 'メイはどれくらいの間ランドセルを持っている？', right: 'For nine years.', wrong: ['Since last week.', 'For three days.', 'Since she was twelve.'] },
      { q: 'If I ___ you, I would donate it.', ja: '「ぼくが君なら、寄付するよ。」', right: 'were', wrong: ['am', 'is', 'be'] },
      { q: 'What does the group send overseas?', ja: 'その団体は海外に何を送っている？', right: 'School supplies.', wrong: ['Winter coats.', 'Bikes.', 'Japanese food.'] },
      { q: 'Lina wishes she ___ pens and notebooks.', ja: 'リナはペンとノートがあればいいのにと思っている。', right: 'had', wrong: ['has', 'have', 'having'] },
      { q: 'Many things ___ we use every day come from overseas.', ja: '毎日使う多くのもの', right: 'that', wrong: ['who', 'where', 'when'] },
    ],
    talk: [
      { frame: 'I wish I could ___.', ja: '〜できたらいいのに。', ex: 'I wish I could speak five languages.' },
      { frame: 'If I had an unused backpack, I would ___.', ja: '使っていないランドセルがあったら、〜するだろう。', ex: 'If I had an unused backpack, I would donate it.' },
      { frame: 'What would you do if you could meet Lina? — I would ___.', ja: 'リナに会えたら何をする？', ex: 'I would show her Mount Tsukuba.' },
    ],
  },
  {
    id: 'cat-tour', gid: 'g7', units: ['u7'],
    title: 'The Cat Takes the Tour!', titleJa: 'ねこがツアーを乗っ取った！',
    blurb: 'Lina is showing her town online. Then a cat appears!',
    panels: [
      { id: 'c1', size: 'wide', peek: { en: 'online', ja: 'オンラインの' }, lines: [
        { who: 'nar', en: 'Monday in Tsukuba. Mei’s class is on an online tour.', ja: '月曜日のつくば。メイのクラスはオンラインツアー中。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'lina', en: 'Hello, Tsukuba! Welcome to my town!', ja: 'こんにちは、つくば！わたしの町へようこそ！', x: 40, y: 3, w: 27, tail: 'b' },
        { who: 'mei', en: 'Hi, Lina! How exciting!', ja: 'やあ、リナ！なんてわくわくするの！', x: 68, y: 10, w: 23, tail: 'b' },
      ] },
      { id: 'c2', size: 'sq', peek: { en: 'market', ja: '市場' }, lines: [
        { who: 'lina', en: 'I come to this market every day.', ja: 'わたしは毎日この市場に来るの。', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'lina', en: 'Look! People are buying souvenirs now.', ja: '見て！みんな今、おみやげを買っているよ。', x: 52, y: 4, w: 39, tail: 'n' },
      ] },
      { id: 'c3', size: 'sq', peek: { en: 'appear', ja: '現れる' }, lines: [
        { who: 'nar', en: 'Then a cat appears behind Lina.', ja: 'そのとき、リナの後ろにねこが現れた。', x: 4, y: 3, w: 54, tail: 'n' },
        { who: 'sora', en: 'Lina, are you looking at the cat?', ja: 'リナ、ねこを見ているの？', x: 4, y: 20, w: 46, tail: 'n' },
        { who: 'lina', en: 'Cat? No, I’m not. I’m talking to you!', ja: 'ねこ？ううん、見てないよ。みんなと話しているの！', x: 52, y: 22, w: 39, tail: 'b' },
      ] },
      { id: 'c4', size: 'sq', peek: { en: 'souvenir', ja: '記念品、おみやげ' }, lines: [
        { who: 'mei', en: 'Look! The cat is taking a souvenir!', ja: '見て！ねこがおみやげを取っているよ！', x: 52, y: 4, w: 39, tail: 'n' },
        { who: 'lina', en: 'Oh no! Wait, cat!', ja: 'たいへん！待って、ねこちゃん！', x: 4, y: 20, w: 40, tail: 'b' },
      ] },
      { id: 'c5', size: 'sq', peek: { en: 'palace', ja: '宮殿' }, lines: [
        { who: 'sora', en: 'Lina, what are you doing now?', ja: 'リナ、今何をしているの？', x: 52, y: 4, w: 39, tail: 'n' },
        { who: 'lina', en: 'I’m running to the old palace!', ja: '古い宮殿まで走っているの！', x: 4, y: 16, w: 44, tail: 'b' },
      ] },
      { id: 'c6', size: 'wide', peek: { en: 'funny', ja: 'おかしな' }, lines: [
        { who: 'lina', en: 'This cat comes to the palace every day. It’s famous!', ja: 'このねこは毎日宮殿に来るの。有名なのよ！', x: 2.5, y: 4, w: 31, tail: 'b' },
        { who: 'mei', en: 'What a funny tour!', ja: 'なんておもしろいツアー！', x: 39, y: 4, w: 22, tail: 'n' },
        { who: 'sora', en: 'The cat is our tour guide now!', ja: '今はねこがぼくたちのツアーガイドだね！', x: 66, y: 4, w: 25, tail: 'n' },
      ] },
    ],
    quiz: [
      { q: 'What are the people at the market doing?', ja: '市場の人たちは何をしている？', right: 'They’re buying souvenirs.', wrong: ['They’re swimming.', 'They’re sleeping.', 'They’re playing soccer.'] },
      { q: 'Lina ___ to this market every day.', ja: 'リナは毎日この市場に来る。', right: 'comes', wrong: ['come', 'coming', 'is come'] },
      { q: '“Are you looking at the cat?” “No, I ___.”', ja: '「ねこを見ているの？」「ううん、見てないよ。」', right: 'am not', wrong: ['do not', 'is not', 'are not'] },
      { q: 'What does the cat take?', ja: 'ねこは何を取った？', right: 'A fish souvenir.', wrong: ['Lina’s bag.', 'A map.', 'A cake.'] },
      { q: '___ a funny tour!', ja: 'なんておもしろいツアー！', right: 'What', wrong: ['How', 'Who', 'Where'] },
    ],
    talk: [
      { frame: 'I ___ every day. Now I am ___ing.', ja: '毎日〜します。今は〜しています。', ex: 'I walk to school every day. Now I am studying English.' },
      { frame: 'Welcome to ___! People are ___ing here.', ja: '〜へようこそ！ここでは人々が〜しています。', ex: 'Welcome to Tsukuba! People are taking pictures of Mount Tsukuba.' },
      { frame: 'How ___! / What a ___!', ja: 'なんて〜！', ex: 'What a funny cat!' },
    ],
  },
  {
    id: 'perfect-guest', gid: 'g8', units: ['u4'],
    title: 'Mei, the Perfect Guest?', titleJa: 'メイは完ぺきなゲスト？',
    blurb: 'Mei read 100 homestay rules. Is that a good idea?',
    panels: [
      { id: 'h1', size: 'wide', peek: { en: 'homestay', ja: 'ホームステイ' }, lines: [
        { who: 'nar', en: 'Mei is starting a homestay with Lina’s family.', ja: 'メイはリナの家でホームステイを始める。', x: 2.5, y: 4, w: 31, tail: 'n' },
        { who: 'mei', en: 'I read 100 rules for guests. I’m ready!', ja: 'ゲストのルールを100こ読んだの。準備ばっちり！', x: 37, y: 4, w: 28, tail: 'b' },
        { who: 'lina', en: 'Welcome, Mei!', ja: 'ようこそ、メイ！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'h2', size: 'sq', peek: { en: 'take off', ja: '脱ぐ' }, lines: [
        { who: 'mom', en: 'You don’t have to take off your shoes here.', ja: 'ここでは靴を脱がなくていいのよ。', x: 44, y: 4, w: 47, tail: 'b' },
        { who: 'mei', en: 'Really? In Japan, we have to!', ja: '本当？日本では脱がないといけないの！', x: 4, y: 4, w: 38, tail: 'b' },
      ] },
      { id: 'h3', size: 'sq', peek: { en: 'shower', ja: 'シャワー' }, lines: [
        { who: 'mom', en: 'We must save water here.', ja: 'ここでは水を節約しなければならないの。', x: 50, y: 4, w: 41, tail: 'b' },
        { who: 'mei', en: 'Three minutes! I must not take a long shower!', ja: '3分！長いシャワーをしてはいけない！', x: 4, y: 4, w: 44, tail: 'b' },
      ] },
      { id: 'h4', size: 'sq', peek: { en: 'plate', ja: '取り皿' }, lines: [
        { who: 'mei', en: 'Rule 52: A guest has to finish everything!', ja: 'ルール52：ゲストは全部食べなければならない！', x: 4, y: 4, w: 48, tail: 'b' },
        { who: 'mom', en: 'Your plate is clean! Have some more!', ja: 'お皿が空っぽね！もっとどうぞ！', x: 52, y: 22, w: 39, tail: 'b' },
      ] },
      { id: 'h5', size: 'sq', peek: { en: 'advice', ja: '忠告、助言' }, lines: [
        { who: 'lina', en: 'Mei, you don’t have to finish it. Leave a little.', ja: 'メイ、全部食べなくていいよ。少し残して。', x: 46, y: 4, w: 45, tail: 'b' },
        { who: 'mei', en: 'Oh! Thank you for the advice.', ja: 'そうなんだ！アドバイスありがとう。', x: 4, y: 4, w: 40, tail: 'b' },
      ] },
      { id: 'h6', size: 'wide', peek: { en: 'in the end', ja: '結局' }, lines: [
        { who: 'nar', en: 'In the end, Mei stops reading rules and enjoys talking.', ja: '結局、メイはルールを読むのをやめて、おしゃべりを楽しんだ。', x: 2.5, y: 4, w: 32, tail: 'n' },
        { who: 'mei', en: 'Talking with you is fun!', ja: 'みんなと話すのは楽しい！', x: 37, y: 4, w: 25, tail: 'b' },
        { who: 'mom', en: 'You don’t have to be perfect, Mei.', ja: '完ぺきじゃなくていいのよ、メイ。', x: 64, y: 4, w: 27, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: '“You don’t ___ to take off your shoes here.”', ja: '「ここでは靴を脱がなくていいのよ。」', right: 'have', wrong: ['must', 'are', 'can'] },
      { q: 'What must Mei save?', ja: 'メイは何を節約しなければならない？', right: 'Water.', wrong: ['Money.', 'Her shoes.', 'Rice.'] },
      { q: '“I ___ not take a long shower!”', ja: '「長いシャワーをしてはいけない！」', right: 'must', wrong: ['don’t', 'am', 'have'] },
      { q: 'Why does Lina’s mom give Mei more food?', ja: 'リナのお母さんはなぜメイにもっと食べ物をあげる？', right: 'Mei’s plate is clean.', wrong: ['Mei is angry.', 'Mei is late.', 'Mei is taking a shower.'] },
      { q: 'Mei enjoys ___ with her host family.', ja: 'メイはホストファミリーと話すのを楽しむ。', right: 'talking', wrong: ['talk', 'talks', 'to talking'] },
    ],
    talk: [
      { frame: 'At my house, you have to ___.', ja: 'わたしの家では〜しなければなりません。', ex: 'At my house, you have to take off your shoes.' },
      { frame: 'You don’t have to ___.', ja: '〜しなくてもいいです。', ex: 'You don’t have to speak perfect English.' },
      { frame: 'I enjoy ___ing. ___ing is fun.', ja: '〜するのを楽しみます。〜するのは楽しいです。', ex: 'I enjoy cooking. Cooking with my family is fun.' },
    ],
  },
  {
    id: 'sea-otter', gid: 'g9', units: ['u3'],
    title: 'Operation: Sea Otter', titleJa: 'ラッコ大作戦',
    blurb: 'Sora’s favorite animal is in danger. What can two students do?',
    panels: [
      { id: 'o1', size: 'wide', peek: { en: 'article', ja: '記事' }, lines: [
        { who: 'nar', en: 'After school in the library.', ja: '放課後、図書室で。', x: 2.5, y: 4, w: 24, tail: 'n' },
        { who: 'mei', en: 'Sora, look at this article. Sea otters are in danger!', ja: 'ソラ、この記事を見て。ラッコが危険にさらされているよ！', x: 30, y: 4, w: 32, tail: 'b' },
        { who: 'sora', en: 'What? They’re my favorite animal!', ja: 'えっ？ぼくのいちばん好きな動物だよ！', x: 66, y: 6, w: 25, tail: 'b' },
      ] },
      { id: 'o2', size: 'sq', peek: { en: 'population', ja: '（動物の）個体数' }, lines: [
        { who: 'mei', en: 'Their population went down because of hunting and oil spills.', ja: '狩りや石油の流出で、数が減ってしまったんだって。', x: 4, y: 3, w: 60, tail: 'b' },
        { who: 'sora', en: 'It is difficult for them to survive.', ja: 'ラッコが生き残るのは難しいんだね。', x: 52, y: 70, w: 39, tail: 'n' },
      ] },
      { id: 'o3', size: 'sq', peek: { en: 'sea otter', ja: 'ラッコ' }, lines: [
        { who: 'sora', en: 'I want everyone to know about this!', ja: 'みんなにこのことを知ってほしい！', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'mei', en: 'Then let’s make a poster!', ja: 'じゃあ、ポスターを作ろう！', x: 58, y: 30, w: 33, tail: 'b' },
      ] },
      { id: 'o4', size: 'sq', peek: { en: 'endangered', ja: '絶滅の危機にさらされている' }, lines: [
        { who: 'nar', en: 'Their friends help them make a big poster.', ja: '友だちが大きなポスター作りを手伝ってくれる。', x: 4, y: 3, w: 58, tail: 'n' },
        { who: 'sora', en: 'Let me show you. Sea otters sleep like this!', ja: '見せてあげる。ラッコはこうやってねむるんだ！', x: 30, y: 35, w: 54, tail: 'b' },
      ] },
      { id: 'o5', size: 'sq', peek: { en: 'action', ja: '行動' }, lines: [
        { who: 'sora', en: 'Is it difficult for us to help them?', ja: 'ぼくたちが助けるのは難しいかな？', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'mei', en: 'No! It is easy for us to take action.', ja: 'ううん！行動するのは簡単だよ。', x: 52, y: 18, w: 39, tail: 'b' },
      ] },
      { id: 'o6', size: 'wide', peek: { en: 'safely', ja: '安全に' }, lines: [
        { who: 'nar', en: 'On Sunday, many students help clean the beach.', ja: '日曜日、たくさんの生徒が浜辺のそうじを手伝う。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'mei', en: 'Small actions can help animals live safely.', ja: '小さな行動が、動物が安全に暮らす助けになるんだね。', x: 34, y: 4, w: 28, tail: 'b' },
        { who: 'sora', en: 'Look! The sea otter is saying thank you!', ja: '見て！ラッコがありがとうって言ってるよ！', x: 64, y: 4, w: 27, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What does the article say?', ja: '記事には何が書いてある？', right: 'Sea otters are in danger.', wrong: ['Sea otters live in Tsukuba.', 'Sea otters can fly.', 'Sea otters eat rice.'] },
      { q: 'It is difficult ___ them to survive.', ja: 'ラッコが生き残るのは難しい。', right: 'for', wrong: ['at', 'by', 'with'] },
      { q: '“I want everyone ___ about this!”', ja: '「みんなにこのことを知ってほしい！」', right: 'to know', wrong: ['know', 'knowing', 'knows'] },
      { q: 'Their friends help them ___ a big poster.', ja: '友だちが大きなポスター作りを手伝う。', right: 'make', wrong: ['made', 'making', 'makes'] },
      { q: 'What do the students do on Sunday?', ja: '生徒たちは日曜日に何をする？', right: 'They clean the beach.', wrong: ['They go to a movie.', 'They buy a sea otter.', 'They sleep at school.'] },
    ],
    talk: [
      { frame: 'It is important for us to ___.', ja: 'わたしたちが〜することは大切です。', ex: 'It is important for us to save water.' },
      { frame: 'I want everyone to ___.', ja: 'みんなに〜してほしいです。', ex: 'I want everyone to know about sea otters.' },
      { frame: 'Let me tell you about ___.', ja: '〜について話させてください。', ex: 'Let me tell you about cheetahs.' },
    ],
  },
];

export function comicsFor(gid: string, uid: string): Comic[] {
  return COMICS.filter(c => c.gid === gid && (c.units.includes(uid) || uid === 'mix'));
}
/** every line the comic says (for the voice notebook: voice-lines-v36.tsv) */
export function comicLines(c: Comic): string[] {
  const out: string[] = [c.title];
  c.panels.forEach(p => { p.lines.forEach(l => out.push(l.en.replace(/\s+—\s+Lina$/, ''))); out.push(p.peek.en); });
  c.quiz.forEach(q => out.push(q.q.includes('___') ? q.q.replace('___', q.right) : q.right)); // what the quiz says after an answer
  c.talk.forEach(t => out.push(t.ex));
  return out;
}
