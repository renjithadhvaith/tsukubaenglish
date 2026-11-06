/* 📖 Paper Peek Comics (v36, 2026-11). Text for each comic; the paper art lives in games/paperart.tsx (same id).
   Rules (same as the quiz files): every sentence is natural and at the grade's level (NH word list + unit words),
   each quiz question has exactly one right option, wrong options are clearly wrong.
   Comic 1: NH3 Unit 6 "What does it mean to be a global citizen?" — I wish …, If I were you, I would …,
   noun + that-clause, + review of the present perfect (Unit 2) and want + to (Unit 3). Our own story. */
export type ComicLine = { who: 'mei' | 'sora' | 'lina' | 'mom' | 'mmom' | 'renji' | 'tora' | 'pan' | 'kiki' | 'momo' | 'cam' | 'fox' | 'zib' | 'pip' | 'blorp' | 'nar'; en: string; ja: string; x: number; y: number; w?: number; tail?: 'l' | 'r' | 'b' | 'n'; letter?: boolean };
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
  {
    id: 'animal-meeting', gid: 'g6', units: ['u6'],
    title: 'The Great Animal Meeting', titleJa: 'どうぶつ大かいぎ',
    blurb: 'Tora the tiger has a big problem. The animals meet in the forest at night.',
    panels: [
      { id: 'a1', size: 'wide', peek: { en: 'forest', ja: '森' }, lines: [
        { who: 'nar', en: 'Night in the forest. The animals have a meeting.', ja: '夜の森。どうぶつたちが大かいぎをひらく。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'momo', en: 'Welcome, everyone! Where do you live?', ja: 'みなさん、ようこそ！どこにすんでいますか？', x: 38, y: 4, w: 30, tail: 'b' },
        { who: 'tora', en: 'ROAR! I live in the forest!', ja: 'ガオー！ぼくは森にすんでいるよ！', x: 70, y: 6, w: 21, tail: 'b' },
      ] },
      { id: 'a2', size: 'sq', peek: { en: 'desert', ja: '砂漠' }, lines: [
        { who: 'cam', en: 'Camels live in deserts.', ja: 'ラクダは砂漠にすんでいます。', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'pan', en: 'Pandas live in forests.', ja: 'パンダは森にすんでいます。', x: 52, y: 22, w: 39, tail: 'b' },
      ] },
      { id: 'a3', size: 'sq', peek: { en: 'forest loss', ja: '森がなくなること' }, lines: [
        { who: 'tora', en: 'Tigers live in forests, too. But look!', ja: 'トラも森にすんでいるよ。でも見て！', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'pan', en: 'Forest loss is a big problem.', ja: '森がなくなることは大きな問題だよ。', x: 44, y: 24, w: 47, tail: 'b' },
      ] },
      { id: 'a4', size: 'sq', peek: { en: 'endangered', ja: '絶滅の危機にある' }, lines: [
        { who: 'tora', en: 'Hunting is a big problem, too. Many tigers are endangered.', ja: 'かりも大きな問題だ。たくさんのトラがあぶない。', x: 4, y: 3, w: 64, tail: 'b' },
        { who: 'momo', en: 'Why must we protect them?', ja: 'どうしてまもらないといけないの？', x: 50, y: 31, w: 41, tail: 'b' },
      ] },
      { id: 'a5', size: 'sq', peek: { en: 'plastic', ja: 'プラスチック' }, lines: [
        { who: 'cam', en: 'We can start from the 4Rs!', ja: '4Rからはじめよう！', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'pan', en: 'I refuse plastic bags!', ja: 'ぼくはプラスチックのふくろをことわる！', x: 52, y: 24, w: 39, tail: 'b' },
      ] },
      { id: 'a6', size: 'wide', peek: { en: 'recycle', ja: '再利用する' }, lines: [
        { who: 'nar', en: 'The next morning, the animals clean the forest.', ja: '次の朝、どうぶつたちは森をそうじする。', x: 2.5, y: 4, w: 31, tail: 'n' },
        { who: 'tora', en: 'Look! I reuse this bottle!', ja: '見て！このボトルを再利用しているよ！', x: 38, y: 4, w: 25, tail: 'b' },
        { who: 'momo', en: 'Let’s recycle it. Save the animals!', ja: 'リサイクルしよう。どうぶつを守ろう！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Where do camels live?', ja: 'ラクダはどこにすんでいる？', right: 'In deserts.', wrong: ['In the sea.', 'In rivers.', 'In forests.'] },
      { q: 'Pandas ___ in forests.', ja: 'パンダは森にすんでいる。', right: 'live', wrong: ['lives', 'living', 'is live'] },
      { q: 'What is a big problem for tigers?', ja: 'トラにとって大きな問題は何？', right: 'Forest loss and hunting.', wrong: ['Too much rain.', 'Too much food.', 'Too many books.'] },
      { q: 'We can start ___ the 4Rs.', ja: '4Rからはじめよう。', right: 'from', wrong: ['of', 'with at', 'in on'] },
      { q: 'What does Tora use as a hat?', ja: 'トラは何をぼうしにしている？', right: 'A plastic bottle.', wrong: ['A banana.', 'A shoe.', 'A book.'] },
    ],
    talk: [
      { frame: '___ live in ___.', ja: '〜は〜にすんでいます。', ex: 'Camels live in deserts.' },
      { frame: '___ is a big problem. We must protect ___.', ja: '〜は大きな問題です。〜をまもらなければ。', ex: 'Hunting is a big problem. We must protect tigers.' },
      { frame: 'I ___ to help animals.', ja: 'どうぶつを助けるために〜します。', ex: 'I refuse plastic bags to help animals.' },
    ],
  },
  {
    id: 'kiki-memory', gid: 'g6', units: ['u7'],
    title: 'Kiki’s Best Memory', titleJa: 'キキのいちばんの思い出',
    blurb: 'The animals go on a field trip to Mount Tsukuba. Kiki the koala is very sleepy.',
    panels: [
      { id: 'k1', size: 'wide', peek: { en: 'field trip', ja: '遠足' }, lines: [
        { who: 'nar', en: 'Today is the field trip!', ja: '今日は遠足だ！', x: 2.5, y: 4, w: 22, tail: 'n' },
        { who: 'fox', en: 'Let’s go to Mount Tsukuba!', ja: '筑波山に行きましょう！', x: 30, y: 4, w: 30, tail: 'b' },
        { who: 'kiki', en: 'I’m so sleepy.', ja: 'とってもねむいよ。', x: 66, y: 28, w: 25, tail: 'b' },
      ] },
      { id: 'k2', size: 'sq', peek: { en: 'mountain', ja: '山' }, lines: [
        { who: 'tora', en: 'We went up the mountain. We saw our school!', ja: '山にのぼったよ。ぼくたちの学校が見えた！', x: 4, y: 3, w: 62, tail: 'b' },
        { who: 'momo', en: 'It was fantastic!', ja: 'すばらしかった！', x: 56, y: 33, w: 35, tail: 'b' },
      ] },
      { id: 'k3', size: 'sq', peek: { en: 'lunch', ja: '昼食' }, lines: [
        { who: 'momo', en: 'Pan, you ate my lunch!', ja: 'パン、ぼくのお昼ごはんを食べたね！', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'pan', en: 'Sorry! I was hungry.', ja: 'ごめん！おなかがすいていたんだ。', x: 46, y: 28, w: 45, tail: 'b' },
      ] },
      { id: 'k4', size: 'sq', peek: { en: 'rock', ja: '岩' }, lines: [
        { who: 'nar', en: 'Kiki sleeps on a warm rock.', ja: 'キキはあたたかい岩の上でねている。', x: 4, y: 3, w: 56, tail: 'n' },
        { who: 'tora', en: 'Kiki, wake up! We saw a big bird!', ja: 'キキ、起きて！大きな鳥を見たよ！', x: 44, y: 24, w: 47, tail: 'b' },
      ] },
      { id: 'k5', size: 'sq', peek: { en: 'memory', ja: '思い出' }, lines: [
        { who: 'fox', en: 'What’s your best memory?', ja: 'いちばんの思い出は何ですか？', x: 4, y: 4, w: 48, tail: 'b' },
        { who: 'tora', en: 'My best memory is the view.', ja: 'ぼくの思い出は、あのけしき。', x: 46, y: 25, w: 45, tail: 'b' },
      ] },
      { id: 'k6', size: 'wide', peek: { en: 'best moment', ja: 'いちばんのしゅんかん' }, lines: [
        { who: 'kiki', en: 'My best memory is sleeping on the rock. It was fantastic!', ja: '私の思い出は、岩の上でねたこと。すばらしかった！', x: 2.5, y: 4, w: 42, tail: 'b' },
        { who: 'momo', en: 'Kiki, you were sleeping all day!', ja: 'キキ、一日中ねていたね！', x: 52, y: 4, w: 37, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Where did the animals go?', ja: 'どうぶつたちはどこへ行った？', right: 'To Mount Tsukuba.', wrong: ['To the sea.', 'To Kyoto.', 'To a museum.'] },
      { q: 'Pan ___ Momo’s lunch.', ja: 'パンはモモのお昼ごはんを食べた。', right: 'ate', wrong: ['eat', 'eats', 'eating'] },
      { q: 'What did Tora see from the mountain?', ja: 'トラは山から何を見た？', right: 'Their school.', wrong: ['A castle.', 'A whale.', 'A pyramid.'] },
      { q: 'What is Kiki’s best memory?', ja: 'キキのいちばんの思い出は？', right: 'Sleeping on the rock.', wrong: ['Playing tag.', 'Swimming in the sea.', 'Drawing a picture.'] },
      { q: 'The trip ___ fantastic.', ja: '旅行はすばらしかった。', right: 'was', wrong: ['is', 'am', 'be'] },
    ],
    talk: [
      { frame: 'My best memory is ___.', ja: '私のいちばんの思い出は〜です。', ex: 'My best memory is our school trip.' },
      { frame: 'We went to ___. We saw ___.', ja: '〜に行きました。〜を見ました。', ex: 'We went to Kyoto. We saw many temples.' },
      { frame: 'It was ___.', ja: 'それは〜でした。', ex: 'It was fantastic.' },
    ],
  },
  {
    id: 'dream-day', gid: 'g6', units: ['u8'],
    title: 'Dream Day in the Forest', titleJa: '森の夢の日',
    blurb: 'The animals tell Mr. Fox their dreams. Kiki wants to be a pilot!',
    panels: [
      { id: 'd1', size: 'wide', peek: { en: 'astronaut', ja: '宇宙飛行士' }, lines: [
        { who: 'nar', en: 'Dream Day at the animal school.', ja: '動物学校の「夢の日」。', x: 2.5, y: 4, w: 24, tail: 'n' },
        { who: 'fox', en: 'What do you want to be?', ja: '何になりたいですか？', x: 32, y: 4, w: 26, tail: 'b' },
        { who: 'momo', en: 'I want to be an astronaut!', ja: '宇宙飛行士になりたい！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'd2', size: 'sq', peek: { en: 'singer', ja: '歌手' }, lines: [
        { who: 'tora', en: 'I want to be a singer. La la… ROAR!', ja: '歌手になりたい。ラララ…ガオー！', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'momo', en: 'Ouch! My ears!', ja: 'いたい！ぼくの耳！', x: 58, y: 30, w: 33, tail: 'b' },
      ] },
      { id: 'd3', size: 'sq', peek: { en: 'baker', ja: 'パン職人' }, lines: [
        { who: 'pan', en: 'I want to be a baker.', ja: 'パン屋さんになりたい。', x: 4, y: 4, w: 45, tail: 'b' },
        { who: 'pan', en: 'I will make bamboo bread!', ja: 'たけのパンを作るよ！', x: 50, y: 24, w: 41, tail: 'b' },
      ] },
      { id: 'd4', size: 'sq', peek: { en: 'pilot', ja: 'パイロット' }, lines: [
        { who: 'fox', en: 'Kiki, what do you want to be?', ja: 'キキ、何になりたいですか？', x: 4, y: 3, w: 50, tail: 'b' },
        { who: 'kiki', en: 'I want to be a pilot… zzz', ja: 'パイロットになりたい…ぐう', x: 46, y: 28, w: 45, tail: 'b' },
      ] },
      { id: 'd5', size: 'sq', peek: { en: 'dream', ja: '夢' }, lines: [
        { who: 'kiki', en: 'My dream is to fly in the sky!', ja: '私の夢は空をとぶこと！', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'fox', en: 'Are you going to study hard?', ja: 'いっしょうけんめい勉強しますか？', x: 46, y: 30, w: 45, tail: 'b' },
      ] },
      { id: 'd6', size: 'wide', peek: { en: 'future', ja: '未来' }, lines: [
        { who: 'momo', en: 'I will go to the moon in the future!', ja: '将来、月に行くよ！', x: 2.5, y: 4, w: 31, tail: 'b' },
        { who: 'tora', en: 'I will sing on the moon!', ja: '月で歌うよ！', x: 38, y: 4, w: 25, tail: 'b' },
        { who: 'kiki', en: 'I will fly you there. Yes, I am going to study!', ja: '私が連れていくよ。勉強するよ！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What does Momo want to be?', ja: 'モモは何になりたい？', right: 'An astronaut.', wrong: ['A baker.', 'A singer.', 'A doctor.'] },
      { q: 'Tora wants to be a ___.', ja: 'トラは歌手になりたい。', right: 'singer', wrong: ['baker', 'pilot', 'doctor'] },
      { q: 'Pan will make ___.', ja: 'パンは何を作る？', right: 'bamboo bread', wrong: ['pizza', 'ice cream', 'curry'] },
      { q: 'My dream ___ to fly in the sky.', ja: '私の夢は空をとぶこと。', right: 'is', wrong: ['are', 'am', 'be'] },
      { q: '“Are you going to study hard?” “Yes, ___.”', ja: '「いっしょうけんめい勉強しますか？」「はい。」', right: 'I am', wrong: ['I do', 'it is', 'you are'] },
    ],
    talk: [
      { frame: 'I want to be a ___.', ja: '私は〜になりたいです。', ex: 'I want to be a vet.' },
      { frame: 'My dream is to ___.', ja: '私の夢は〜することです。', ex: 'My dream is to play soccer in Brazil.' },
      { frame: 'I will ___ in the future.', ja: '将来、〜します。', ex: 'I will study English in the future.' },
    ],
  },
  {
    id: 'alien-zoo', gid: 'g5', units: ['u5'],
    title: 'The Aliens Go to the Zoo', titleJa: 'うちゅう人、動物園へ行く',
    blurb: 'Three funny aliens come to Tsukuba. They want to go to the zoo!',
    panels: [
      { id: 'z1', size: 'wide', peek: { en: 'park', ja: '公園' }, lines: [
        { who: 'nar', en: 'A UFO comes to a park in Tsukuba.', ja: 'つくばの公園にUFOがやってきた！', x: 2.5, y: 4, w: 28, tail: 'n' },
        { who: 'zib', en: 'Hello! We are from Planet Zog.', ja: 'こんにちは！ぼくたちはゾグ星から来たよ。', x: 36, y: 4, w: 27, tail: 'b' },
        { who: 'pip', en: 'We want to go to the zoo!', ja: '動物園に行きたい！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'z2', size: 'sq', peek: { en: 'block', ja: '区画' }, lines: [
        { who: 'zib', en: 'Where is the zoo?', ja: '動物園はどこ？', x: 4, y: 4, w: 40, tail: 'b' },
        { who: 'mei', en: 'Go straight for two blocks. Turn right.', ja: '2ブロックまっすぐ行って。右に曲がってね。', x: 46, y: 18, w: 45, tail: 'b' },
      ] },
      { id: 'z3', size: 'sq', peek: { en: 'fire station', ja: '消防署' }, lines: [
        { who: 'blorp', en: 'Turn… left!', ja: '左に…曲がる！', x: 4, y: 4, w: 34, tail: 'b' },
        { who: 'pip', en: 'Oh no! This is the fire station!', ja: 'あらら！ここは消防署だ！', x: 44, y: 4, w: 47, tail: 'b' },
      ] },
      { id: 'z4', size: 'sq', peek: { en: 'corner', ja: '角' }, lines: [
        { who: 'zib', en: 'Pardon? Where is the zoo?', ja: 'すみません、動物園はどこ？', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'sora', en: 'Turn right at the corner. You can see it on your left.', ja: '角を右に曲がって。左に見えるよ。', x: 40, y: 24, w: 51, tail: 'b' },
      ] },
      { id: 'z5', size: 'sq', peek: { en: 'town', ja: '町' }, lines: [
        { who: 'mei', en: 'What do you have in your town, Zib?', ja: 'ジブの町には何があるの？', x: 4, y: 4, w: 48, tail: 'b' },
        { who: 'zib', en: 'We have a pink sea. We can swim there!', ja: 'ピンクの海があるよ。そこで泳げるんだ！', x: 44, y: 26, w: 47, tail: 'b' },
      ] },
      { id: 'z6', size: 'wide', peek: { en: 'zoo', ja: '動物園' }, lines: [
        { who: 'sora', en: 'Look! Three new animals!', ja: '見て！新しい動物が3びき！', x: 2.5, y: 4, w: 26, tail: 'b' },
        { who: 'zib', en: 'We are not animals! We are aliens!', ja: 'ぼくたちは動物じゃない！うちゅう人だよ！', x: 33, y: 4, w: 30, tail: 'b' },
        { who: 'pan', en: 'Welcome to the zoo!', ja: '動物園へようこそ！', x: 68, y: 4, w: 23, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Where do the aliens want to go?', ja: 'うちゅう人はどこに行きたい？', right: 'To the zoo.', wrong: ['To the moon.', 'To school.', 'To a bookstore.'] },
      { q: 'Go straight ___ two blocks.', ja: '2ブロックまっすぐ行って。', right: 'for', wrong: ['in', 'at', 'on'] },
      { q: 'Blorp turns left. What do they see?', ja: 'ブロープが左に曲がると何が見える？', right: 'The fire station.', wrong: ['A castle.', 'The sea.', 'A temple.'] },
      { q: 'You can see it ___ your left.', ja: '左に見えるよ。', right: 'on', wrong: ['in', 'at', 'to'] },
      { q: 'What do they have on Planet Zog?', ja: 'ゾグ星には何がある？', right: 'A pink sea.', wrong: ['A big zoo.', 'A fire station.', 'A blue cake.'] },
    ],
    talk: [
      { frame: 'Where is the ___?', ja: '〜はどこですか？', ex: 'Where is the post office?' },
      { frame: 'Go straight for ___ blocks. Turn ___.', ja: '〜ブロックまっすぐ行って、〜に曲がって。', ex: 'Go straight for two blocks. Turn right.' },
      { frame: 'We have a ___ in my town. We can ___ there.', ja: '私の町には〜があります。そこで〜できます。', ex: 'We have a nice park in my town. We can play soccer there.' },
    ],
  },
  {
    id: 'alien-restaurant', gid: 'g5', units: ['u6'],
    title: 'Restaurant Zog', titleJa: 'レストラン・ゾグ',
    blurb: 'The aliens open a restaurant in Tsukuba. Mei and Sora are hungry!',
    panels: [
      { id: 'r1', size: 'wide', peek: { en: 'restaurant', ja: 'レストラン' }, lines: [
        { who: 'nar', en: 'The aliens open a UFO restaurant.', ja: 'うちゅう人がUFOレストランを開いた。', x: 2.5, y: 4, w: 27, tail: 'n' },
        { who: 'zib', en: 'Welcome to Restaurant Zog!', ja: 'レストラン・ゾグへようこそ！', x: 34, y: 4, w: 27, tail: 'b' },
        { who: 'mei', en: 'Wow! A UFO restaurant!', ja: 'わあ！UFOのレストランだ！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'r2', size: 'sq', peek: { en: 'curry and rice', ja: 'カレーライス' }, lines: [
        { who: 'zib', en: 'What would you like?', ja: '何になさいますか？', x: 4, y: 4, w: 42, tail: 'b' },
        { who: 'sora', en: 'I’d like curry and rice, please.', ja: 'カレーライスをください。', x: 51, y: 4, w: 40, tail: 'b' },
        { who: 'blorp', en: 'Me too.', ja: 'ぼくも！', x: 66, y: 34, w: 25, tail: 'b' },
      ] },
      { id: 'r3', size: 'sq', peek: { en: 'spicy', ja: 'からい' }, lines: [
        { who: 'pip', en: 'One curry and rice!', ja: 'カレーライス、ひとつ！', x: 4, y: 4, w: 42, tail: 'b' },
        { who: 'blorp', en: 'Hot! It’s very spicy!', ja: 'あつい！とってもからい！', x: 50, y: 22, w: 41, tail: 'b' },
      ] },
      { id: 'r4', size: 'sq', peek: { en: 'parfait', ja: 'パフェ' }, lines: [
        { who: 'mei', en: 'I’d like a parfait, please.', ja: 'パフェをください。', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'zib', en: 'Here you are. A big Zog parfait!', ja: 'どうぞ。ゾグの大きいパフェだよ！', x: 50, y: 4, w: 41, tail: 'b' },
      ] },
      { id: 'r5', size: 'sq', peek: { en: 'change', ja: 'おつり' }, lines: [
        { who: 'sora', en: 'How much is it?', ja: 'いくらですか？', x: 4, y: 4, w: 38, tail: 'b' },
        { who: 'zib', en: 'It’s 980 yen. Your change is 20 yen.', ja: '980円です。おつりは20円です。', x: 44, y: 20, w: 47, tail: 'b' },
      ] },
      { id: 'r6', size: 'wide', peek: { en: 'delicious', ja: 'とてもおいしい' }, lines: [
        { who: 'mei', en: 'The parfait is sweet. It’s delicious!', ja: 'パフェはあまくて、とってもおいしい！', x: 2.5, y: 4, w: 29, tail: 'b' },
        { who: 'blorp', en: 'Water, please!', ja: 'お水ください！', x: 36, y: 4, w: 20, tail: 'b' },
        { who: 'zib', en: 'Thank you for coming. Please come again!', ja: 'ご来店ありがとう。また来てね！', x: 61, y: 4, w: 30, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What would Sora like?', ja: 'ソラは何がほしい？', right: 'Curry and rice.', wrong: ['A parfait.', 'Fried chicken.', 'Soba.'] },
      { q: '“What ___ you like?”', ja: '「何になさいますか？」', right: 'would', wrong: ['are', 'is', 'am'] },
      { q: 'How is the curry?', ja: 'カレーはどんな味？', right: 'It’s very spicy.', wrong: ['It’s sweet.', 'It’s cold.', 'It’s sour.'] },
      { q: 'How much is it?', ja: 'いくら？', right: '980 yen.', wrong: ['100 yen.', '500 yen.', '5000 yen.'] },
      { q: 'What does Blorp want at the end?', ja: '最後にブロープがほしいものは？', right: 'Water.', wrong: ['Curry.', 'Cake.', 'Coffee.'] },
    ],
    talk: [
      { frame: 'What would you like? — I’d like ___.', ja: '何にしますか？—〜をください。', ex: 'I’d like a hamburger and orange juice.' },
      { frame: 'How much is it? — It’s ___ yen.', ja: 'いくらですか？—〜円です。', ex: 'It’s 500 yen.' },
      { frame: 'This ___ is ___.', ja: 'この〜は〜です。（味）', ex: 'This cake is sweet.' },
    ],
  },
  {
    id: 'alien-family', gid: 'g5', units: ['u4'],
    title: 'Zib’s Family Cards', titleJa: 'ジブの家族カード',
    blurb: 'Zib shows cards of his funny family from Planet Zog. Who is who?',
    panels: [
      { id: 'a1', size: 'wide', peek: { en: 'family', ja: '家族' }, lines: [
        { who: 'nar', en: 'Zib shows cards of his family.', ja: 'ジブが家族のカードを見せる。', x: 2.5, y: 4, w: 28, tail: 'n' },
        { who: 'zib', en: 'Look at this card!', ja: 'このカードを見て！', x: 36, y: 4, w: 25, tail: 'b' },
        { who: 'mei', en: 'Wow! Who is this?', ja: 'わあ！これはだれ？', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'a2', size: 'sq', peek: { en: 'pilot', ja: 'パイロット' }, lines: [
        { who: 'zib', en: 'This is my mother. She is a pilot.', ja: 'ぼくのお母さんだよ。パイロットなんだ。', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'sora', en: 'She is brave. She can fly well!', ja: '勇敢だね。じょうずに飛べるんだ！', x: 48, y: 22, w: 43, tail: 'b' },
      ] },
      { id: 'a3', size: 'sq', peek: { en: 'comedian', ja: 'お笑い芸人' }, lines: [
        { who: 'zib', en: 'This is my grandfather. He is a comedian.', ja: 'ぼくのおじいさんだよ。お笑い芸人なんだ。', x: 4, y: 4, w: 50, tail: 'b' },
        { who: 'sora', en: 'He is funny. He can sing, too!', ja: 'おもしろい！歌も歌えるんだね！', x: 50, y: 24, w: 41, tail: 'b' },
      ] },
      { id: 'a4', size: 'sq', peek: { en: 'sister', ja: 'お姉さん、妹' }, lines: [
        { who: 'mei', en: 'Who is this?', ja: 'これはだれ？', x: 4, y: 4, w: 30, tail: 'b' },
        { who: 'zib', en: 'This is my sister, Pip. She is a cook.', ja: 'ぼくの妹のピップだよ。料理人なんだ。', x: 40, y: 18, w: 51, tail: 'b' },
      ] },
      { id: 'a5', size: 'sq', peek: { en: 'shy', ja: '内気な' }, lines: [
        { who: 'sora', en: 'Who is Blorp?', ja: 'ブロープってだれ？', x: 4, y: 4, w: 36, tail: 'b' },
        { who: 'zib', en: 'He is my friend. He is very shy.', ja: 'ぼくの友だちだよ。とても内気なんだ。', x: 44, y: 20, w: 47, tail: 'b' },
      ] },
      { id: 'a6', size: 'wide', peek: { en: 'friends', ja: '友達' }, lines: [
        { who: 'zib', en: 'Who is this?', ja: 'これはだれ？', x: 2.5, y: 4, w: 22, tail: 'b' },
        { who: 'sora', en: 'This is Mei. She is kind. She can run fast, too!', ja: 'メイだよ。親切で、走るのも速いんだ！', x: 28, y: 4, w: 36, tail: 'b' },
        { who: 'blorp', en: 'I am shy!', ja: 'ぼく、はずかしがりや！', x: 70, y: 4, w: 21, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What is Zib’s mother?', ja: 'ジブのお母さんの仕事は？', right: 'A pilot.', wrong: ['A cook.', 'A farmer.', 'A doctor.'] },
      { q: 'Who is funny?', ja: 'おもしろいのはだれ？', right: 'Zib’s grandfather.', wrong: ['Zib’s mother.', 'Pip.', 'Mei.'] },
      { q: '“___ is this?” — “This is my sister.”', ja: '「これはだれ？」「ぼくの妹だよ。」', right: 'Who', wrong: ['What', 'Where', 'When'] },
      { q: '“Blorp is my friend. ___ is shy.”', ja: '「ブロープは友だち。（彼は）内気だよ。」', right: 'He', wrong: ['She', 'You', 'I'] },
      { q: 'What can Pip do well?', ja: 'ピップは何がじょうずにできる？', right: 'She can cook well.', wrong: ['She can fly well.', 'She can sing well.', 'She can swim well.'] },
    ],
    talk: [
      { frame: 'Who is this? — This is my ___.', ja: 'これはだれ？—わたしの〜です。', ex: 'This is my grandmother.' },
      { frame: 'He / She is ___. (job, kind, shy…)', ja: '彼／彼女は〜です。（仕事・せいかく）', ex: 'She is a kind teacher.' },
      { frame: 'He / She can ___ well.', ja: '彼／彼女は〜をじょうずにできます。', ex: 'He can play the piano well.' },
    ],
  },
  {
    id: 'alien-japan', gid: 'g5', units: ['u7'],
    title: 'Welcome to Japan, Zib!', titleJa: 'ようこそ日本へ、ジブ！',
    blurb: 'Zib, Pip and Blorp visit Mount Tsukuba, Ushiku Buddha and JAXA. Where do you want to go?',
    panels: [
      { id: 'j1', size: 'wide', peek: { en: 'Japan', ja: '日本' }, lines: [
        { who: 'nar', en: 'Zib, Pip and Blorp visit Tsukuba.', ja: 'ジブたちがつくばにやって来た。', x: 2.5, y: 4, w: 28, tail: 'n' },
        { who: 'mei', en: 'Welcome to Japan!', ja: 'ようこそ日本へ！', x: 36, y: 4, w: 22, tail: 'b' },
        { who: 'sora', en: 'Where do you want to go in Japan?', ja: '日本ではどこへ行きたい？', x: 62, y: 4, w: 30, tail: 'b' },
      ] },
      { id: 'j2', size: 'sq', peek: { en: 'beautiful', ja: '美しい' }, lines: [
        { who: 'mei', en: 'Why do you want to go to Mount Tsukuba?', ja: 'どうして筑波山に行きたいの？', x: 4, y: 4, w: 48, tail: 'b' },
        { who: 'zib', en: 'I want to see the view. It is very beautiful!', ja: '景色が見たいんだ。とても美しいよ！', x: 40, y: 27, w: 53, tail: 'b' },
      ] },
      { id: 'j3', size: 'sq', peek: { en: 'famous', ja: '有名な' }, lines: [
        { who: 'sora', en: 'This is Ushiku Buddha. It is very big!', ja: 'これは牛久大仏。とても大きいよ！', x: 4, y: 4, w: 48, tail: 'b' },
        { who: 'pip', en: 'It is famous! I want to take a picture here.', ja: '有名なんだね！ここで写真をとりたい。', x: 4, y: 30, w: 50, tail: 'b' },
      ] },
      { id: 'j4', size: 'sq', peek: { en: 'cool', ja: 'かっこいい' }, lines: [
        { who: 'sora', en: 'This is JAXA. It is famous for rockets.', ja: 'ここはJAXA。ロケットで有名だよ。', x: 4, y: 4, w: 50, tail: 'b' },
        { who: 'pip', en: 'I want to see a rocket. It is very cool!', ja: 'ロケットが見たい。とてもかっこいい！', x: 4, y: 30, w: 50, tail: 'b' },
      ] },
      { id: 'j5', size: 'sq', peek: { en: 'buy', ja: '買う' }, lines: [
        { who: 'mei', en: 'What do you want to do, Blorp?', ja: 'ブロープは何をしたい？', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'blorp', en: 'I want to eat ice cream. And I want to buy a hat, too.', ja: 'アイスを食べたい。それに、ぼうしも買いたい。', x: 36, y: 25, w: 56, tail: 'b' },
      ] },
      { id: 'j6', size: 'wide', peek: { en: 'wonderful', ja: 'すばらしい' }, lines: [
        { who: 'zib', en: 'Japan is wonderful. Thank you, Mei!', ja: '日本はすばらしい。ありがとう、メイ！', x: 2.5, y: 4, w: 32, tail: 'b' },
        { who: 'mei', en: 'Welcome to Japan any time!', ja: 'いつでも日本へようこそ！', x: 40, y: 4, w: 24, tail: 'b' },
        { who: 'blorp', en: 'One more ice cream, please!', ja: 'もう1つアイスをください！', x: 68, y: 4, w: 25, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: '“___ do you want to go in Japan?”', ja: '「日本ではどこへ行きたい？」', right: 'Where', wrong: ['Who', 'What', 'Which'] },
      { q: 'Zib: “I want to go to Mount Tsukuba. I want to ___ the view.”', ja: '「筑波山に行きたい。景色を見たい。」', right: 'see', wrong: ['eat', 'buy', 'swim'] },
      { q: 'What is Ushiku Buddha like?', ja: '牛久大仏はどんな大仏？', right: 'It is very big.', wrong: ['It is very small.', 'It is very cold.', 'It is very shy.'] },
      { q: 'Pip wants to see a ___ at JAXA.', ja: 'ピップはJAXAで何を見たい？', right: 'rocket', wrong: ['castle', 'zoo', 'shrine'] },
      { q: 'Blorp: “I want to eat ice cream. And I want to buy a hat, ___.”', ja: '「アイスを食べたい。ぼうしも買いたい。」', right: 'too', wrong: ['two', 'to', 'how'] },
    ],
    talk: [
      { frame: 'Where do you want to go in Japan? — I want to go to ___.', ja: '日本ではどこへ行きたい？—〜へ行きたいです。', ex: 'I want to go to Nara.' },
      { frame: 'Why do you want to go to ___? — I want to see ___.', ja: 'どうして〜へ行きたいの？—〜が見たいからです。', ex: 'I want to see the castle.' },
      { frame: 'It is famous for ___. / It is very ___.', ja: '〜で有名です。／とても〜です。', ex: 'Kyoto is famous for its temples.' },
    ],
  },
  {
    id: 'alien-hero', gid: 'g5', units: ['u8'],
    title: 'Who Is Your Hero?', titleJa: 'あなたのヒーローはだれ？',
    blurb: 'Zib, Pip and Blorp tell Mei and Sora about their heroes. Who is shy Blorp’s hero?',
    panels: [
      { id: 'h1', size: 'wide', peek: { en: 'hero', ja: 'ヒーロー' }, lines: [
        { who: 'nar', en: 'Mei’s class talks about heroes.', ja: 'メイのクラスでヒーローの話をする。', x: 2.5, y: 4, w: 28, tail: 'n' },
        { who: 'mei', en: 'Who is your hero, Zib?', ja: 'ジブのヒーローはだれ？', x: 36, y: 4, w: 25, tail: 'b' },
        { who: 'zib', en: 'My hero is my mother!', ja: 'ぼくのヒーローはお母さん！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'h2', size: 'sq', peek: { en: 'pilot', ja: 'パイロット' }, lines: [
        { who: 'mei', en: 'Why is she your hero?', ja: 'どうして彼女がヒーローなの？', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'zib', en: 'She is a brave pilot. She is good at flying UFOs.', ja: '勇敢なパイロットだよ。UFOを飛ばすのが上手なんだ。', x: 38, y: 26, w: 54, tail: 'b' },
      ] },
      { id: 'h3', size: 'sq', peek: { en: 'comedian', ja: 'お笑い芸人' }, lines: [
        { who: 'sora', en: 'Who is your hero, Pip?', ja: 'ピップのヒーローはだれ？', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'pip', en: 'My hero is my grandfather. He is a funny comedian.', ja: 'ぼくのヒーローはおじいさん。おもしろいお笑い芸人だよ。', x: 40, y: 24, w: 52, tail: 'b' },
      ] },
      { id: 'h4', size: 'sq', peek: { en: 'eye', ja: '目' }, lines: [
        { who: 'sora', en: 'Can he see me?', ja: '彼はぼくが見えるの？', x: 4, y: 4, w: 38, tail: 'b' },
        { who: 'pip', en: 'Yes, he can. He has seven eyes!', ja: 'うん、見えるよ。目が7つあるんだ！', x: 44, y: 20, w: 47, tail: 'b' },
      ] },
      { id: 'h5', size: 'sq', peek: { en: 'shy', ja: '内気な' }, lines: [
        { who: 'zib', en: 'Blorp, who is your hero?', ja: 'ブロープのヒーローはだれ？', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'blorp', en: 'My hero is… Pip!', ja: 'ぼくのヒーローは…ピップ！', x: 50, y: 24, w: 41, tail: 'b' },
      ] },
      { id: 'h6', size: 'wide', peek: { en: 'cook', ja: '料理人' }, lines: [
        { who: 'mei', en: 'Why is he your hero, Blorp?', ja: 'どうして彼がヒーローなの、ブロープ？', x: 2.5, y: 4, w: 28, tail: 'b' },
        { who: 'blorp', en: 'He is a kind cook. He is good at cooking!', ja: '親切な料理人だから。料理がとくいなんだ！', x: 35, y: 4, w: 30, tail: 'b' },
        { who: 'pip', en: 'Thank you! You are my hero, too!', ja: 'ありがとう！きみもぼくのヒーローだよ！', x: 69, y: 4, w: 22, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Who is Zib’s hero?', ja: 'ジブのヒーローはだれ？', right: 'His mother.', wrong: ['His teacher.', 'Mei.', 'Pip.'] },
      { q: 'What is Zib’s mother good at?', ja: 'ジブのお母さんは何がとくい？', right: 'Flying UFOs.', wrong: ['Singing.', 'Swimming.', 'Cooking.'] },
      { q: '“Can he see me?” — “Yes, he ___.”', ja: '「彼は私が見えるの？」「うん、見えるよ。」', right: 'can', wrong: ['is', 'do', 'am'] },
      { q: 'Pip is good at ___.', ja: 'ピップは料理がとくい。', right: 'cooking', wrong: ['cook', 'cooks', 'cooked'] },
      { q: 'Who is Blorp’s hero?', ja: 'ブロープのヒーローはだれ？', right: 'Pip.', wrong: ['Zib.', 'Sora.', 'Mei.'] },
    ],
    talk: [
      { frame: 'Who is your hero? — My hero is ___.', ja: 'あなたのヒーローはだれ？—私のヒーローは〜です。', ex: 'My hero is my mother.' },
      { frame: 'Why is he/she your hero? — He/She is a ___ ___.', ja: 'どうして彼／彼女がヒーローなの？—〜な〜だからです。', ex: 'She is a kind teacher.' },
      { frame: 'He/She is good at ___. He/She can ___ well.', ja: '彼／彼女は〜がとくいです。〜が上手にできます。', ex: 'He is good at cooking. He can cook curry well.' },
    ],
  },
  {
    id: 'alien-dodgeball', gid: 'g5', units: ['u3'],
    title: 'Can Blorp Play Dodgeball?', titleJa: 'ブロープはドッジボールができる？',
    blurb: 'Zib, Pip and Blorp visit the gym. Zib can’t catch and Pip can’t run fast. Can Blorp play?',
    panels: [
      { id: 'd1', size: 'wide', peek: { en: 'play', ja: '（スポーツを）する' }, lines: [
        { who: 'nar', en: 'Zib, Pip and Blorp visit the gym.', ja: 'ジブたちが体育館にやってきた。', x: 2.5, y: 4, w: 28, tail: 'n' },
        { who: 'sora', en: 'Can you play dodgeball?', ja: 'ドッジボールはできる？', x: 35, y: 4, w: 26, tail: 'b' },
        { who: 'zib', en: 'Yes, I can! I can run very fast.', ja: 'うん、できるよ！とても速く走れるんだ。', x: 64, y: 4, w: 27, tail: 'b' },
      ] },
      { id: 'd2', size: 'sq', peek: { en: 'catch', ja: 'とる、つかまえる' }, lines: [
        { who: 'mei', en: 'Can you catch the ball, Zib?', ja: 'ジブ、ボールをとれる？', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'zib', en: 'No, I can’t. Oh no!', ja: 'ううん、とれない。あーあ！', x: 50, y: 24, w: 41, tail: 'b' },
      ] },
      { id: 'd3', size: 'sq', peek: { en: 'run', ja: '走る' }, lines: [
        { who: 'sora', en: 'Can you run fast, Pip?', ja: 'ピップ、速く走れる？', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'pip', en: 'No, I can’t. But I can catch well!', ja: 'ううん、走れない。でも、じょうずにとれるよ！', x: 40, y: 24, w: 52, tail: 'b' },
      ] },
      { id: 'd4', size: 'sq', peek: { en: 'jump', ja: '跳ぶ' }, lines: [
        { who: 'mei', en: 'Blorp, can you play dodgeball?', ja: 'ブロープ、ドッジボールはできる？', x: 4, y: 4, w: 50, tail: 'b' },
        { who: 'blorp', en: 'No, I can’t. I can’t run. I can’t jump.', ja: 'ううん、できない。走れないし、跳べない。', x: 40, y: 28, w: 52, tail: 'b' },
      ] },
      { id: 'd5', size: 'sq', peek: { en: 'see', ja: '見る、見える' }, lines: [
        { who: 'zib', en: 'Wow! Blorp can see all the balls!', ja: 'わあ！ブロープは全部のボールが見えてる！', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'blorp', en: 'That’s OK. I can play!', ja: 'だいじょうぶ。ぼく、できるよ！', x: 44, y: 28, w: 47, tail: 'b' },
      ] },
      { id: 'd6', size: 'wide', peek: { en: 'happy', ja: '楽しい、幸せな' }, lines: [
        { who: 'sora', en: 'You can play dodgeball very well, Blorp!', ja: 'ブロープ、ドッジボールがとてもじょうずだね！', x: 2.5, y: 4, w: 31, tail: 'b' },
        { who: 'blorp', en: 'Thank you! I can’t run, but I can see!', ja: 'ありがとう！走れないけど、見えるんだ！', x: 38, y: 4, w: 27, tail: 'b' },
        { who: 'zib', en: 'Can we play one more game?', ja: 'もう1しあいできる？', x: 69, y: 4, w: 22, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Can Zib catch the ball?', ja: 'ジブはボールをとれる？', right: 'No, he can’t.', wrong: ['Yes, he can.', 'Yes, he is.', 'No, he isn’t.'] },
      { q: 'Pip: “I can ___ well.”', ja: 'ピップ：「じょうずに〜できるよ。」', right: 'catch', wrong: ['fly', 'sing', 'cook'] },
      { q: '“Can you play dodgeball?” — “No, I ___.”', ja: '「ドッジボールはできる？」「ううん、できない。」', right: 'can’t', wrong: ['am not', 'don’t', 'isn’t'] },
      { q: 'Blorp can’t run, but he can ___ the balls.', ja: 'ブロープは走れないけど、ボールが〜。', right: 'see', wrong: ['eat', 'sing', 'cook'] },
      { q: 'Zib can run very ___.', ja: 'ジブはとても〜走れる。', right: 'fast', wrong: ['slow', 'sad', 'cold'] },
    ],
    talk: [
      { frame: 'Can you ___? — Yes, I can. / No, I can’t.', ja: '〜できますか？—はい、できます。／いいえ、できません。', ex: 'Can you play the piano? Yes, I can.' },
      { frame: 'I can ___ well. / I can’t ___.', ja: '私は上手に〜できます。／〜できません。', ex: 'I can swim well. I can’t play the recorder.' },
      { frame: 'I can’t ___. But I can ___.', ja: '〜はできません。でも〜はできます。', ex: 'I can’t run fast. But I can catch well.' },
    ],
  },
  {
    id: 'alien-peru', gid: 'g6', units: ['u4'],
    title: 'Zib Goes to Peru and Bolivia', titleJa: 'ジブのペルーとボリビアの旅',
    blurb: 'Zib, Pip and Blorp fly their UFO to Peru and Bolivia. What is it famous for? Where is it?',
    panels: [
      { id: 'w1', size: 'wide', peek: { en: 'South America', ja: '南アメリカ' }, lines: [
        { who: 'nar', en: 'The UFO flies over South America.', ja: 'UFOが南アメリカの上を飛ぶ。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'pip', en: 'Where are we, Zib?', ja: 'ジブ、ここはどこ？', x: 38, y: 4, w: 22, tail: 'b' },
        { who: 'zib', en: 'We are in South America. Let’s go to Peru!', ja: '南アメリカだよ。ペルーへ行こう！', x: 62, y: 4, w: 28, tail: 'b' },
      ] },
      { id: 'w2', size: 'sq', peek: { en: 'famous', ja: '有名な' }, lines: [
        { who: 'zib', en: 'This is Machu Picchu. It is in Peru.', ja: 'これはマチュピチュ。ペルーにあるよ。', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'pip', en: 'It is famous for the old stone city. It’s amazing!', ja: '古い石の町で有名なんだ。すごい！', x: 4, y: 30, w: 56, tail: 'b' },
      ] },
      { id: 'w3', size: 'sq', peek: { en: 'amazing', ja: 'おどろくほどすばらしい' }, lines: [
        { who: 'blorp', en: 'What is this animal?', ja: 'この動物は何？', x: 4, y: 4, w: 40, tail: 'b' },
        { who: 'zib', en: 'This is a llama. Hey! That is not food!', ja: 'リャマだよ。こら！それは食べ物じゃない！', x: 40, y: 27, w: 54, tail: 'b' },
      ] },
      { id: 'w4', size: 'wide', peek: { en: 'visit', ja: '訪問する' }, lines: [
        { who: 'nar', en: 'Next, they fly to Bolivia.', ja: '次に、ボリビアへ飛ぶ。', x: 2.5, y: 4, w: 26, tail: 'n' },
        { who: 'pip', en: 'Where is Bolivia?', ja: 'ボリビアはどこ？', x: 33, y: 4, w: 22, tail: 'b' },
        { who: 'zib', en: 'Bolivia is next to Peru. Let’s visit Bolivia!', ja: 'ボリビアはペルーのとなり。行ってみよう！', x: 59, y: 4, w: 31, tail: 'b' },
      ] },
      { id: 'w5', size: 'sq', peek: { en: 'beautiful', ja: '美しい' }, lines: [
        { who: 'zib', en: 'This is Uyuni. It is famous for the sky in the water.', ja: 'ここはウユニ。水に空がうつることで有名だよ。', x: 4, y: 4, w: 56, tail: 'b' },
        { who: 'blorp', en: 'Look! Another Blorp! It’s beautiful!', ja: '見て！もう1人のブロープ！きれい！', x: 40, y: 30, w: 53, tail: 'b' },
      ] },
      { id: 'w6', size: 'wide', peek: { en: 'wonderful', ja: 'すばらしい' }, lines: [
        { who: 'pip', en: 'We have been to Peru and Bolivia!', ja: 'ペルーとボリビアに行ったよ！', x: 2.5, y: 4, w: 30, tail: 'b' },
        { who: 'zib', en: 'South America is wonderful. Let’s go home!', ja: '南アメリカはすばらしい。帰ろう！', x: 36, y: 4, w: 31, tail: 'b' },
        { who: 'blorp', en: 'Zib, the llama is in our UFO!', ja: 'ジブ、リャマがUFOに乗ってるよ！', x: 70, y: 4, w: 21, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: '“Peru is ___ South America.”', ja: '「ペルーは南アメリカにある。」', right: 'in', wrong: ['from', 'at', 'to'] },
      { q: 'What is Machu Picchu famous for?', ja: 'マチュピチュは何で有名？', right: 'The old stone city.', wrong: ['The big hamburgers.', 'The spicy curry.', 'The cold sea.'] },
      { q: 'Zib: “This is a ___. It lives in Peru.”', ja: '「これは〜だよ。ペルーにいるよ。」', right: 'llama', wrong: ['shark', 'penguin', 'sea turtle'] },
      { q: 'Where is Bolivia?', ja: 'ボリビアはどこ？', right: 'Next to Peru.', wrong: ['In Africa.', 'In Japan.', 'In Europe.'] },
      { q: 'Pip: “I have ___ to Peru and Bolivia.”', ja: '「ペルーとボリビアに行ったことがある。」', right: 'been', wrong: ['be', 'was', 'go'] },
    ],
    talk: [
      { frame: '___ is in ___. — Where is ___?', ja: '〜は…にあります。—〜はどこですか？', ex: 'Brazil is in South America.' },
      { frame: '___ is famous for ___.', ja: '〜は…で有名です。', ex: 'Egypt is famous for the Pyramids.' },
      { frame: 'I have been to ___. / Let’s go to ___.', ja: '〜に行ったことがあります。／〜へ行こう。', ex: 'I have been to Kyoto. Let’s go to Peru!' },
    ],
  },
  {
    id: 'alien-kerala', gid: 'g6', units: ['u5'],
    title: 'The Houseboat from Kerala', titleJa: 'ケララのハウスボート',
    blurb: 'Mei shows a houseboat and snake boats made of wood, from Kerala, India. Where is it from?',
    panels: [
      { id: 'k1', size: 'wide', peek: { en: 'Asia', ja: 'アジア' }, lines: [
        { who: 'zib', en: 'What is this, Mei?', ja: 'メイ、これは何？', x: 2.5, y: 4, w: 22, tail: 'b' },
        { who: 'mei', en: 'This is a houseboat. It’s from India.', ja: 'これはハウスボート。インドのだよ。', x: 30, y: 4, w: 32, tail: 'b' },
        { who: 'sora', en: 'India is in Asia.', ja: 'インドはアジアにあるよ。', x: 68, y: 4, w: 22, tail: 'b' },
      ] },
      { id: 'k2', size: 'sq', peek: { en: 'south', ja: '南' }, lines: [
        { who: 'pip', en: 'Where is it from?', ja: 'それはどこのもの？', x: 4, y: 4, w: 38, tail: 'b' },
        { who: 'mei', en: 'It comes from Kerala. Kerala is in south India.', ja: 'ケララのだよ。ケララは南インドにあるよ。', x: 40, y: 28, w: 54, tail: 'b' },
      ] },
      { id: 'k3', size: 'sq', peek: { en: 'snake', ja: 'ヘビ' }, lines: [
        { who: 'blorp', en: 'What are these? Snakes?!', ja: 'これは何？ヘビ！？', x: 4, y: 4, w: 46, tail: 'b' },
        { who: 'mei', en: 'These are snake boats. They are small wood boats.', ja: 'へびボートだよ。木の小さなボート。', x: 40, y: 28, w: 54, tail: 'b' },
      ] },
      { id: 'k4', size: 'sq', peek: { en: 'hat', ja: 'ぼうし' }, lines: [
        { who: 'pip', en: 'Where is your hat from, Zib?', ja: 'ジブ、そのぼうしはどこの？', x: 4, y: 4, w: 50, tail: 'b' },
        { who: 'zib', en: 'This hat comes from Peru. A llama ate it!', ja: 'ペルーのだよ。リャマが食べたんだ！', x: 40, y: 28, w: 54, tail: 'b' },
      ] },
      { id: 'k5', size: 'sq', peek: { en: 'present', ja: 'プレゼント' }, lines: [
        { who: 'blorp', en: 'This boat is cool. Where does it come from?', ja: 'このボート、かっこいい。どこから来たの？', x: 4, y: 4, w: 56, tail: 'b' },
        { who: 'mei', en: 'It comes from Kerala. It’s a present for you!', ja: 'ケララからだよ。あなたへのプレゼント！', x: 38, y: 30, w: 56, tail: 'b' },
      ] },
      { id: 'k6', size: 'wide', peek: { en: 'come', ja: '来る' }, lines: [
        { who: 'mei', en: 'Where is your UFO from, Zib?', ja: 'ジブ、そのUFOはどこから？', x: 2.5, y: 4, w: 30, tail: 'b' },
        { who: 'zib', en: 'It is from Planet Zog!', ja: 'ゾグ星からだよ！', x: 38, y: 4, w: 24, tail: 'b' },
        { who: 'blorp', en: 'These boats are from Kerala. We love them!', ja: 'このボートはケララのもの。大好き！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: '“___ is a houseboat. It’s from India.”', ja: '「これはハウスボート。インドのものだよ。」', right: 'This', wrong: ['These', 'They', 'We'] },
      { q: 'Where is India?', ja: 'インドはどこ？', right: 'India is in Asia.', wrong: ['India is in Europe.', 'India is in Africa.', 'India is in Oceania.'] },
      { q: '“What are these?” — “___ are snake boats.”', ja: '「これらは何？」—「これらはへびボートだよ。」', right: 'These', wrong: ['This', 'It', 'Where'] },
      { q: 'Where does Zib’s hat come from?', ja: 'ジブのぼうしはどこから来た？', right: 'Peru', wrong: ['Kerala', 'Japan', 'Egypt'] },
      { q: 'Where is the UFO from?', ja: 'UFOはどこから来た？', right: 'Planet Zog', wrong: ['Kerala', 'Peru', 'Tsukuba'] },
    ],
    talk: [
      { frame: 'This is ___. — What is this? It’s from ___.', ja: 'これは〜です。—これは何？〜からです。', ex: 'This is my bag. It’s from Japan.' },
      { frame: 'Where is this ___ from? — It comes from ___.', ja: 'この〜はどこのものですか？—〜から来ました。', ex: 'Where is this hat from? It comes from Peru.' },
      { frame: 'These are ___. — What are these?', ja: 'これらは〜です。—これらは何？', ex: 'These are snake boats.' },
    ],
  },
  {
    id: 'kiki-schedule', gid: 'g6', units: ['u2'],
    title: 'Kiki’s Daily Schedule', titleJa: 'キキの一日',
    blurb: 'Mr. Fox asks the animals about their daily schedule. Kiki is a very sleepy koala.',
    panels: [
      { id: 'ks1', size: 'wide', peek: { en: 'morning', ja: '朝' }, lines: [
        { who: 'nar', en: 'It’s Monday morning.', ja: '月曜日の朝だ。', x: 2.5, y: 4, w: 24, tail: 'n' },
        { who: 'fox', en: 'Tell me about your daily schedule.', ja: 'みなさんの一日を教えてください。', x: 31, y: 4, w: 36, tail: 'b' },
        { who: 'kiki', en: 'Zzz…', ja: 'ぐーぐー…', x: 70, y: 30, w: 18, tail: 'b' },
      ] },
      { id: 'ks2', size: 'sq', peek: { en: 'get up', ja: '起きる' }, lines: [
        { who: 'tora', en: 'I always get up at six. What time do you get up, Pan?', ja: 'ぼくはいつも6時に起きるよ。パンは何時に起きる？', x: 4, y: 3, w: 62, tail: 'b' },
        { who: 'pan', en: 'I usually get up at seven.', ja: 'ふだんは7時に起きるよ。', x: 44, y: 38, w: 46, tail: 'b' },
      ] },
      { id: 'ks3', size: 'sq', peek: { en: 'have lunch', ja: '昼食を食べる' }, lines: [
        { who: 'momo', en: 'Pan sometimes has lunch at ten!', ja: 'パンはときどき10時にお昼を食べるの！', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'pan', en: 'I’m always hungry!', ja: 'いつもおなかがすいてるんだ！', x: 50, y: 32, w: 41, tail: 'b' },
      ] },
      { id: 'ks4', size: 'sq', peek: { en: 'homework', ja: '宿題' }, lines: [
        { who: 'fox', en: 'What time do you do your homework, Cam?', ja: 'キャムは何時に宿題をしますか？', x: 4, y: 3, w: 62, tail: 'b' },
        { who: 'cam', en: 'I do my homework at five. I wash the dishes at six.', ja: '5時に宿題をします。6時にお皿をあらいます。', x: 40, y: 27, w: 51, tail: 'b' },
      ] },
      { id: 'ks5', size: 'sq', peek: { en: 'go to bed', ja: 'ねる' }, lines: [
        { who: 'fox', en: 'Kiki, what time do you go to bed?', ja: 'キキ、何時にねますか？', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'kiki', en: 'I go to bed in the morning!', ja: '朝にねるよ！', x: 48, y: 32, w: 43, tail: 'b' },
      ] },
      { id: 'ks6', size: 'wide', peek: { en: 'night', ja: '夜' }, lines: [
        { who: 'nar', en: 'It’s eight p.m.', ja: '午後8時だ。', x: 2.5, y: 4, w: 20, tail: 'n' },
        { who: 'kiki', en: 'Good morning! I always get up at night.', ja: 'おはよう！わたしはいつも夜に起きるの。', x: 27, y: 4, w: 36, tail: 'b' },
        { who: 'tora', en: 'Good night, Kiki!', ja: 'おやすみ、キキ！', x: 64, y: 27, w: 27, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What time does Tora get up?', ja: 'トラは何時に起きる？', right: 'At six.', wrong: ['At seven.', 'At nine.', 'At eleven.'] },
      { q: 'When does Pan sometimes have lunch?', ja: 'パンはときどきいつお昼を食べる？', right: 'At ten.', wrong: ['At five.', 'At eight.', 'At night.'] },
      { q: 'What time ___ you go to bed?', ja: 'あなたは何時にねますか？', right: 'do', wrong: ['does', 'are', 'is'] },
      { q: 'When does Kiki go to bed?', ja: 'キキはいつねる？', right: 'In the morning.', wrong: ['In the evening.', 'At ten p.m.', 'On Sunday.'] },
      { q: 'Kiki always gets up at ___.', ja: 'キキはいつも〜に起きる。', right: 'night', wrong: ['six', 'lunch', 'school'] },
    ],
    talk: [
      { frame: 'I always / usually / sometimes ___ at ___.', ja: 'わたしはいつも／たいてい／ときどき〜時に〜します。', ex: 'I usually do my homework at four.' },
      { frame: 'What time do you ___?', ja: '何時に〜しますか？', ex: 'What time do you get up?' },
      { frame: 'I get up at ___. I go to bed at ___.', ja: '〜時に起きます。〜時にねます。', ex: 'I get up at seven. I go to bed at ten.' },
    ],
  },
  {
    id: 'pan-weekend', gid: 'g6', units: ['u3'],
    title: 'Pan’s Big Weekend', titleJa: 'パンの大きな週末',
    blurb: 'The animals tell Mr. Fox about their weekend. Pan ate a lot!',
    panels: [
      { id: 'pw1', size: 'wide', peek: { en: 'great', ja: 'すばらしい' }, lines: [
        { who: 'fox', en: 'How was your weekend?', ja: '週末はどうでしたか？', x: 2.5, y: 4, w: 34, tail: 'b' },
        { who: 'tora', en: 'It was great!', ja: 'すばらしかった！', x: 40, y: 22, w: 22, tail: 'b' },
        { who: 'pan', en: 'It was delicious!', ja: 'とってもおいしかった！', x: 64, y: 4, w: 27, tail: 'b' },
      ] },
      { id: 'pw2', size: 'sq', peek: { en: 'aquarium', ja: '水族館' }, lines: [
        { who: 'tora', en: 'I went to the aquarium. I saw a big shark!', ja: '水族館に行ったよ。大きなサメを見た！', x: 4, y: 3, w: 62, tail: 'b' },
        { who: 'momo', en: 'It was exciting!', ja: 'わくわくしたね！', x: 56, y: 36, w: 35, tail: 'b' },
      ] },
      { id: 'pw3', size: 'sq', peek: { en: 'shaved ice', ja: 'かき氷' }, lines: [
        { who: 'cam', en: 'I went to the park. I ate shaved ice. It was great!', ja: '公園に行きました。かき氷を食べました。すごくよかった！', x: 4, y: 3, w: 66, tail: 'b' },
        { who: 'momo', en: 'I played tag. It was fun!', ja: 'おにごっこをしたよ。楽しかった！', x: 50, y: 38, w: 41, tail: 'b' },
      ] },
      { id: 'pw4', size: 'sq', peek: { en: 'cream puff', ja: 'シュークリーム' }, lines: [
        { who: 'tora', en: 'What did you eat, Pan?', ja: 'パン、何を食べたの？', x: 4, y: 3, w: 46, tail: 'b' },
        { who: 'pan', en: 'I ate fried chicken, a hamburger and ten cream puffs!', ja: 'フライドチキンとハンバーガーとシュークリームを10個食べたよ！', x: 40, y: 26, w: 51, tail: 'b' },
      ] },
      { id: 'pw5', size: 'sq', peek: { en: 'parfait', ja: 'パフェ' }, lines: [
        { who: 'kiki', en: 'I went to bed. I saw a big parfait. I ate it!', ja: 'ベッドに行ったよ。大きなパフェを見たの。食べちゃった！', x: 4, y: 3, w: 62, tail: 'b' },
        { who: 'pan', en: 'A parfait?! Where?', ja: 'パフェ！？どこ？', x: 4, y: 38, w: 35, tail: 'b' },
      ] },
      { id: 'pw6', size: 'wide', peek: { en: 'fun', ja: '楽しいこと' }, lines: [
        { who: 'fox', en: 'What did you play, Pan?', ja: 'パンは何をして遊んだの？', x: 2.5, y: 4, w: 26, tail: 'b' },
        { who: 'pan', en: 'I played with my food. It was fun!', ja: '食べ物で遊んだよ。楽しかった！', x: 33, y: 4, w: 30, tail: 'b' },
        { who: 'tora', en: 'Next weekend, let’s play soccer!', ja: '来週末はサッカーをしよう！', x: 64, y: 4, w: 27, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Where did Tora go?', ja: 'トラはどこへ行った？', right: 'To the aquarium.', wrong: ['To the park.', 'To a library.', 'To the station.'] },
      { q: 'What did Cam eat?', ja: 'キャムは何を食べた？', right: 'Shaved ice.', wrong: ['Fried chicken.', 'A donut.', 'Pudding.'] },
      { q: 'Pan ___ ten cream puffs.', ja: 'パンはシュークリームを10個食べた。', right: 'ate', wrong: ['eat', 'eats', 'eating'] },
      { q: 'What did Kiki eat in bed?', ja: 'キキはベッドで何を食べた？', right: 'A big parfait.', wrong: ['A hamburger.', 'A cake.', 'An apple.'] },
      { q: 'I ___ to the aquarium.', ja: '私は水族館に行った。', right: 'went', wrong: ['go', 'goes', 'going'] },
    ],
    talk: [
      { frame: 'I went to ___.', ja: '〜に行きました。', ex: 'I went to the aquarium.' },
      { frame: 'I ate ___. I played ___.', ja: '〜を食べました。〜をして遊びました。', ex: 'I ate shaved ice. I played tag.' },
      { frame: 'How was your weekend? It was ___.', ja: '週末はどうでしたか？〜でした。', ex: 'It was great.' },
    ],
  },
  {
    id: 'rain-tour', gid: 'g7', units: ['u7'],
    title: 'It Is Raining on Our Tour', titleJa: 'ツアーの日に、雨がふっている',
    blurb: 'Mei and Sora show their town online. But look — it is raining!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'online', ja: 'オンラインで' }, lines: [
        { who: 'nar', en: 'Saturday in the computer room.', ja: '土曜日、コンピュータ室で。', x: 2.5, y: 4, w: 32, tail: 'n' },
        { who: 'mei', en: 'We talk online every Saturday.', ja: 'わたしたちは毎週土曜日、オンラインで話すの。', x: 36, y: 5, w: 30, tail: 'b' },
        { who: 'sora', en: 'Look! It is raining now!', ja: '見て！今、雨がふっているよ！', x: 65, y: 8, w: 26, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'funny', ja: 'おかしい、おもしろい' }, lines: [
        { who: 'sora', en: 'Are you taking a photo?', ja: '写真をとっているの？', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'mei', en: 'Yes, I am. The rain looks funny!', ja: 'うん、とってる。雨、おかしく見えるね！', x: 35, y: 28, w: 56, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'mom', ja: 'おかあさん' }, lines: [
        { who: 'lina', en: 'What is your mom doing?', ja: 'おかあさんは何をしているの？', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'mei', en: 'She is cooking. She cooks every evening.', ja: '今、料理しているよ。毎晩料理をするの。', x: 23, y: 62, w: 68, tail: 'n' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'market', ja: '市場' }, lines: [
        { who: 'nar', en: 'People buy food at the market every morning.', ja: '人々は毎朝、市場で食べ物を買います。', x: 2.5, y: 4, w: 42, tail: 'n' },
        { who: 'sora', en: 'Today they are running in the rain!', ja: '今日は雨の中を走っているよ！', x: 53, y: 6, w: 38, tail: 'b' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'souvenir', ja: 'おみやげ' }, lines: [
        { who: 'mei', en: 'This shop has many souvenirs.', ja: 'この店にはおみやげがたくさんあるよ。', x: 4, y: 4, w: 56, tail: 'b' },
        { who: 'sora', en: 'It is closed today.', ja: '今日は閉まっているよ。', x: 47, y: 27, w: 44, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'exciting', ja: 'わくわくする' }, lines: [
        { who: 'mei', en: 'We are showing our mountain.', ja: 'わたしたちの山を見せているよ。', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'lina', en: 'It looks exciting!', ja: 'わくわくするね！', x: 43, y: 30, w: 48, tail: 'b' },
      ] },
      { id: 'p7', size: 'wide', peek: { en: 'plan', ja: '計画' }, lines: [
        { who: 'mei', en: 'Our plan for tomorrow is a sunny tour!', ja: '明日の計画は、晴れた日のツアーだよ！', x: 3, y: 5, w: 40, tail: 'b' },
        { who: 'sora', en: 'I look forward to it!', ja: '楽しみだなあ！', x: 59, y: 6, w: 32, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'tomorrow', ja: '明日' }, lines: [
        { who: 'nar', en: 'The rain is stopping.', ja: '雨がやんでいく。', x: 2.5, y: 4, w: 28, tail: 'n' },
        { who: 'mei', en: 'Welcome to our town!', ja: 'わたしたちの町へようこそ！', x: 34, y: 6, w: 30, tail: 'b' },
        { who: 'sora', en: 'See you online tomorrow!', ja: '明日、オンラインで会おう！', x: 61, y: 58, w: 30, tail: 'n' },
      ] },
    ],
    quiz: [
      { q: 'When do Mei and Sora talk online?', ja: 'メイとソラはいつオンラインで話す？', right: 'Every Saturday.', wrong: ['Only when it rains.', 'Every morning.', 'On Monday night.'] },
      { q: '___ it raining now?', ja: '今、雨はふっていますか。', right: 'Is', wrong: ['Does', 'Are', 'Did'] },
      { q: 'What is Mom doing?', ja: 'おかあさんは何をしていますか。', right: 'She is cooking.', wrong: ['She is sleeping.', 'She is running.', 'She cooks every morning.'] },
      { q: 'Are you taking a photo? — Yes, ___.', ja: '写真をとっていますか。— はい、…', right: 'I am.', wrong: ['I do.', 'I can.', 'I was.'] },
      { q: 'People ___ food at the market every morning.', ja: '人々は毎朝、市場で食べ物を…。', right: 'buy', wrong: ['are buying', 'buying', 'bought'] },
    ],
    talk: [
      { frame: 'What are you doing right now? — I am ___.', ja: '今、何をしていますか。', ex: 'I am reading a comic.' },
      { frame: 'What do you do every Saturday? — I ___.', ja: '毎週土曜日は何をしますか。', ex: 'I play soccer every Saturday.' },
      { frame: 'Are you looking forward to tomorrow?', ja: '明日が楽しみですか。', ex: 'Yes, I am. I look forward to it.' },
    ],
  },
  {
    id: 'shoes-off', gid: 'g8', units: ['u4'],
    title: 'Shoes by the Door', titleJa: '玄関のくつ',
    blurb: 'Lina is a guest in Mei’s home. So many house rules!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'take off', ja: '（くつを）ぬぐ' }, lines: [
        { who: 'nar', en: 'Lina is a guest at Mei’s house.', ja: 'リナはメイの家のお客さんです。', x: 2.5, y: 4, w: 34, tail: 'n' },
        { who: 'mmom', en: 'Welcome! Please take off your shoes.', ja: 'いらっしゃい！くつをぬいでね。', x: 37, y: 5, w: 31, tail: 'b' },
        { who: 'lina', en: 'I have to remember that.', ja: '覚えておかなくちゃ。', x: 70, y: 5, w: 21, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'rule', ja: '規則' }, lines: [
        { who: 'mei', en: 'These are our house rules.', ja: 'これがうちのルールだよ。', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'lina', en: 'I must read every rule.', ja: '全部読まなくちゃ。', x: 35, y: 66, w: 56, tail: 'n' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'feel like ...ing', ja: '〜したい気がする' }, lines: [
        { who: 'lina', en: 'I feel like touching the cat.', ja: 'ねこにさわりたい気分！', x: 4, y: 4, w: 58, tail: 'b' },
        { who: 'mei', en: 'Sure! You don’t have to ask her.', ja: 'どうぞ！ねこにことわらなくていいよ。', x: 31, y: 30, w: 60, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'plate', ja: '皿' }, lines: [
        { who: 'mmom', en: 'Helping in the kitchen is fun.', ja: '台所を手伝うのは楽しいよ。', x: 3, y: 4, w: 34, tail: 'b' },
        { who: 'mei', en: 'We have to wash every plate.', ja: 'お皿は全部洗わなくちゃ。', x: 40, y: 6, w: 30, tail: 'b' },
        { who: 'lina', en: 'I will do it carefully.', ja: '気をつけてやるね。', x: 66, y: 58, w: 25, tail: 'n' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'shower', ja: 'シャワー' }, lines: [
        { who: 'mei', en: 'You have to take a shower before nine.', ja: '9時までにシャワーをあびてね。', x: 4, y: 4, w: 70, tail: 'b' },
        { who: 'lina', en: 'I must not be late.', ja: '遅れてはいけないんだ。', x: 40, y: 26, w: 50, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'each other', ja: 'おたがい' }, lines: [
        { who: 'lina', en: 'Do I have to speak all day?', ja: '一日じゅう話さなくちゃだめ？', x: 4, y: 4, w: 56, tail: 'b' },
        { who: 'mei', en: 'No. Talking to each other is enough.', ja: 'ううん。おたがいに話せばじゅうぶんだよ。', x: 19, y: 24, w: 72, tail: 'b' },
      ] },
      { id: 'p7', size: 'wide', peek: { en: 'homestay', ja: 'ホームステイ' }, lines: [
        { who: 'mmom', en: 'We go to bed at ten.', ja: '10時に寝るよ。', x: 3, y: 5, w: 28, tail: 'b' },
        { who: 'lina', en: 'I kept smiling all evening.', ja: '夕方からずっと笑っていたよ。', x: 34, y: 6, w: 32, tail: 'b' },
        { who: 'mei', en: 'In the end, a homestay feels like home.', ja: '結局、ホームステイは自分の家みたい。', x: 57, y: 27, w: 34, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'host', ja: 'ホスト、受け入れる人' }, lines: [
        { who: 'lina', letter: true, en: 'Dear host family, thank you. I have to go home today, but I want to come again. Your rules were kind. — Lina', ja: 'ホストファミリーへ　ありがとう。今日は家に帰らなくちゃいけないけど、また来たいです。ルールはやさしかったです。リナより', x: 3, y: 6, w: 40, tail: 'n' },
        { who: 'mei', en: 'We will miss you, Lina!', ja: 'リナがいなくなると、さみしくなるよ！', x: 59, y: 8, w: 32, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What does Lina have to do at the door?', ja: 'リナは玄関で何をしなくてはいけない？', right: 'Take off her shoes.', wrong: ['Thank the cat.', 'Wash the window.', 'Go to bed.'] },
      { q: 'I ___ read every rule.', ja: '全部のルールを読まなければならない。', right: 'must', wrong: ['am', 'are', 'to'] },
      { q: 'Does Lina have to ask the cat?', ja: 'リナはねこにことわる必要がある？', right: 'No. She doesn’t have to.', wrong: ['Yes. It is a house rule.', 'Yes. Every guest must.', 'Yes. Mom said so.'] },
      { q: '___ every plate is our job.', ja: '皿を全部洗うことが仕事です。', right: 'Washing', wrong: ['Wash', 'Washed', 'To washing'] },
      { q: 'Lina has to take a shower ___ nine.', ja: 'リナは9時＿＿シャワーをあびなくてはいけない。', right: 'before', wrong: ['under', 'with', 'of'] },
    ],
    talk: [
      { frame: 'At home, I have to ___.', ja: '家では、〜しなくてはいけない。', ex: 'At home, I have to wash the plates.' },
      { frame: 'I must not ___ at school.', ja: '学校では〜してはいけない。', ex: 'I must not run at school.' },
      { frame: '___ing with my family is fun.', ja: '家族と〜するのは楽しい。', ex: 'Cooking with my family is fun.' },
    ],
  },
  {
    id: 'lost-shoe', gid: 'g9', units: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'],
    title: 'The Shoe with No Name', titleJa: '名前のない上ばき',
    blurb: 'Mei has lost a shoe. Only a red star shows which one.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'never', ja: '一度も〜ない' }, lines: [
        { who: 'nar', en: 'After lunch, at school in Tsukuba.', ja: '昼ごはんのあと、つくばの学校で。', x: 2.5, y: 4, w: 36, tail: 'n' },
        { who: 'mei', en: 'I have lost my shoe! Have you seen it?', ja: '上ばきをなくしちゃった！見なかった？', x: 36, y: 5, w: 30, tail: 'b' },
        { who: 'sora', en: 'No. I have never seen a shoe run away!', ja: 'ううん。くつが走って行くのは見たことがないよ！', x: 66, y: 5, w: 25, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'yet', ja: 'まだ' }, lines: [
        { who: 'sora', en: 'Have you found it yet?', ja: 'もう見つかった？', x: 4, y: 4, w: 52, tail: 'b' },
        { who: 'mei', en: 'Not yet. I have looked for it since lunch.', ja: 'まだだよ。昼からずっとさがしているの。', x: 27, y: 22, w: 64, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'important', ja: '大切な' }, lines: [
        { who: 'sora', en: 'It is important to write your name.', ja: '名前を書くことは大事だよ。', x: 4, y: 4, w: 62, tail: 'b' },
        { who: 'mei', en: 'I wish it had my name on it.', ja: '名前が書いてあればいいのに。', x: 25, y: 64, w: 66, tail: 'n' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'lost', ja: 'なくした' }, lines: [
        { who: 'nar', en: 'The gym keeps every lost thing.', ja: '体育館は、なくし物を全部あずかっている。', x: 2.5, y: 4, w: 36, tail: 'n' },
        { who: 'lina', en: 'Are you the girl who lost a shoe?', ja: 'くつをなくした子はあなた？', x: 40, y: 6, w: 36, tail: 'b' },
        { who: 'mei', en: 'Yes! Do you know where it is?', ja: 'うん！どこにあるか知ってる？', x: 61, y: 60, w: 30, tail: 'n' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'wish', ja: '〜だといいのに' }, lines: [
        { who: 'sora', en: 'If I were you, I would open this box.', ja: 'ぼくが君なら、この箱を開けるよ。', x: 4, y: 4, w: 64, tail: 'b' },
        { who: 'mei', en: 'I wish I knew the right one.', ja: 'どれが正しい箱かわかるといいのに。', x: 23, y: 22, w: 68, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'since', ja: '〜以来' }, lines: [
        { who: 'mei', en: 'A shoe that has a red star, like mine!', ja: '赤い星のくつ！わたしのとおなじ！', x: 4, y: 4, w: 64, tail: 'b' },
        { who: 'lina', en: 'This shoe has been here since Monday.', ja: 'このくつは月曜日からここにあるよ。', x: 29, y: 25, w: 62, tail: 'b' },
      ] },
      { id: 'p7', size: 'wide', peek: { en: 'leader', ja: 'リーダー' }, lines: [
        { who: 'mei', en: 'Now I am writing my name.', ja: '今、名前を書いているよ。', x: 3, y: 5, w: 32, tail: 'b' },
        { who: 'lina', en: 'If I were you, I would write it big.', ja: 'わたしがあなたなら、大きく書くよ。', x: 38, y: 6, w: 36, tail: 'b' },
        { who: 'sora', en: 'Lina is a leader who helps others!', ja: 'リナは、人を助けるリーダーだね！', x: 53, y: 28, w: 38, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'never', ja: '一度も〜ない' }, lines: [
        { who: 'mei', en: 'I have never lost a shoe before.', ja: 'くつをなくしたのは、はじめてだよ。', x: 3, y: 5, w: 40, tail: 'b' },
        { who: 'lina', en: 'Now your name is on it!', ja: 'これで名前が書いてあるね！', x: 48, y: 6, w: 34, tail: 'b' },
        { who: 'sora', en: 'I want everyone to write a name on their shoes!', ja: 'みんなに、くつに名前を書いてほしいな！', x: 62, y: 32, w: 29, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Mei wishes her shoe ___ her name.', ja: 'メイはくつに名前があればいいのにと思っている。', right: 'had', wrong: ['has', 'have', 'having'] },
      { q: 'Have you found it ___?', ja: 'もう見つかりましたか。', right: 'yet', wrong: ['ever', 'ago', 'yesterday'] },
      { q: 'Do you know where ___?', ja: 'それがどこにあるか知っていますか。', right: 'it is', wrong: ['is it', 'it are', 'are it'] },
      { q: 'Are you the girl ___ lost a shoe?', ja: 'くつをなくした子はあなたですか。', right: 'who', wrong: ['what', 'when', 'where'] },
      { q: 'If I ___ you, I would open this box.', ja: 'ぼくが君なら、この箱を開ける。', right: 'were', wrong: ['am', 'is', 'be'] },
    ],
    talk: [
      { frame: 'Have you ever lost something at school?', ja: '学校で何かをなくしたことはありますか。', ex: 'I have lost a pencil.' },
      { frame: 'It is important to ___.', ja: '〜することは大事です。', ex: 'It is important to write your name.' },
      { frame: 'If you found a lost shoe, what would you do?', ja: 'なくしたくつを見つけたら、何をしますか。', ex: 'I would take it to the gym.' },
    ],
  },
  {
    id: 'alien-hello', gid: 'g5', units: ['u1'],
    title: 'Hello from Planet Zog!', titleJa: 'ゾグ星からこんにちは！',
    blurb: 'Zib, Pip and Blorp are new at Mei’s school. They spell their names and say what they like.',
    panels: [
      { id: 'e1', size: 'wide', peek: { en: 'friends', ja: '友達' }, lines: [
        { who: 'nar', en: 'Spring in Tsukuba. Three new friends come to school.', ja: '春のつくば。3人の新しい友だちが学校にやってきた。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'mei', en: 'Hello! I’m Mei. Nice to meet you.', ja: 'こんにちは！わたしはメイ。はじめまして。', x: 35, y: 4, w: 27, tail: 'b' },
        { who: 'zib', en: 'Hello! I’m Zib. Nice to meet you!', ja: 'こんにちは！ぼくはジブ。はじめまして！', x: 65, y: 4, w: 26, tail: 'b' },
      ] },
      { id: 'e2', size: 'sq', peek: { en: 'spell', ja: 'つづる' }, lines: [
        { who: 'mei', en: 'How do you spell your name?', ja: 'あなたの名前はどうつづるの？', x: 4, y: 4, w: 48, tail: 'b' },
        { who: 'zib', en: 'Z-I-B. Zib.', ja: 'Z、I、B。ジブ。', x: 52, y: 28, w: 40, tail: 'b' },
      ] },
      { id: 'e3', size: 'sq', peek: { en: 'name', ja: '名前' }, lines: [
        { who: 'pip', en: 'I’m Pip. P-I-P.', ja: 'ぼくはピップ。P、I、P。', x: 4, y: 4, w: 44, tail: 'b' },
        { who: 'blorp', en: 'I’m… Blorp. B-L-O-R-P.', ja: 'ぼくは…ブロープ。B、L、O、R、P。', x: 42, y: 30, w: 50, tail: 'b' },
      ] },
      { id: 'e4', size: 'sq', peek: { en: 'science', ja: '理科' }, lines: [
        { who: 'mei', en: 'What subject do you like, Zib?', ja: 'ジブ、どの教科が好き？', x: 4, y: 4, w: 50, tail: 'b' },
        { who: 'zib', en: 'I like science. I like math, too.', ja: '理科が好き。算数も好きだよ。', x: 42, y: 28, w: 50, tail: 'b' },
      ] },
      { id: 'e5', size: 'sq', peek: { en: 'pizza', ja: 'ピザ' }, lines: [
        { who: 'sora', en: 'Do you like curry and rice, Blorp?', ja: 'ブロープ、カレーライスは好き？', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'blorp', en: 'No, I don’t. But I like pizza!', ja: 'ううん、好きじゃない。でもピザは好き！', x: 42, y: 28, w: 50, tail: 'b' },
      ] },
      { id: 'e6', size: 'wide', peek: { en: 'like', ja: '好きである' }, lines: [
        { who: 'sora', en: 'Do you like our school, Zib?', ja: 'ジブ、ぼくたちの学校は好き？', x: 2.5, y: 4, w: 28, tail: 'b' },
        { who: 'zib', en: 'Yes, I do! I like school. I like friends!', ja: 'うん、好きだよ！学校が好き。友だちが好き！', x: 34, y: 4, w: 32, tail: 'b' },
        { who: 'blorp', en: 'I like friends, too.', ja: 'ぼくも友だちが好き。', x: 69, y: 4, w: 22, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'How do you spell Zib’s name?', ja: 'ジブの名前はどうつづる？', right: 'Z-I-B', wrong: ['Z-I-P', 'S-I-B', 'Z-E-B'] },
      { q: 'What subject does Zib like?', ja: 'ジブはどの教科が好き？', right: 'Science.', wrong: ['Music.', 'Calligraphy.', 'P.E.'] },
      { q: '“Do you like curry and rice, Blorp?” — “No, I ___.”', ja: '「カレーライスは好き？」「ううん、好きじゃない。」', right: 'don’t', wrong: ['can’t', 'am not', 'isn’t'] },
      { q: 'Blorp doesn’t like curry. He likes ___.', ja: 'ブロープはカレーが好きじゃない。〜が好き。', right: 'pizza', wrong: ['sushi', 'soup', 'salad'] },
      { q: 'Mei: “I’m Mei. ___ to meet you.”', ja: 'メイ：「わたしはメイ。はじめまして。」', right: 'Nice', wrong: ['Thank', 'Sorry', 'Please'] },
    ],
    talk: [
      { frame: 'How do you spell your name?', ja: 'あなたの名前はどうつづりますか？', ex: 'How do you spell your name? S-O-R-A.' },
      { frame: 'What subject do you like? — I like ___.', ja: 'どの教科が好きですか？—〜が好きです。', ex: 'I like P.E. I like science, too.' },
      { frame: 'I don’t like ___. But I like ___.', ja: '〜は好きではありません。でも〜は好きです。', ex: 'I don’t like curry. But I like pizza.' },
    ],
  },
  {
    id: 'alien-birthday', gid: 'g5', units: ['u2'],
    title: 'Zib’s Birthday Present', titleJa: 'ジブのたんじょう日プレゼント',
    blurb: 'Today is Zib’s birthday! He wants a new UFO. His friends make present cards.',
    panels: [
      { id: 'b1', size: 'wide', peek: { en: 'June', ja: '6月' }, lines: [
        { who: 'mei', en: 'When is your birthday, Zib?', ja: 'ジブ、誕生日はいつ？', x: 2.5, y: 4, w: 27, tail: 'b' },
        { who: 'zib', en: 'My birthday is June 19th.', ja: 'ぼくの誕生日は6月19日だよ。', x: 34, y: 4, w: 27, tail: 'b' },
        { who: 'sora', en: 'Wow! It’s today! Happy birthday, Zib!', ja: 'わあ！今日だ！ジブ、誕生日おめでとう！', x: 65, y: 4, w: 26, tail: 'b' },
      ] },
      { id: 'b2', size: 'sq', peek: { en: 'want', ja: 'ほしい' }, lines: [
        { who: 'sora', en: 'What do you want for your birthday?', ja: '誕生日に何がほしい？', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'zib', en: 'I want a new UFO!', ja: '新しいUFOがほしい！', x: 46, y: 28, w: 46, tail: 'b' },
      ] },
      { id: 'b3', size: 'sq', peek: { en: 'pencil case', ja: '筆箱' }, lines: [
        { who: 'mei', en: 'Here you are. This is my present card for you.', ja: 'はい、どうぞ。これはわたしからのプレゼントカードだよ。', x: 4, y: 4, w: 60, tail: 'b' },
        { who: 'zib', en: 'What is it? Oh, a pencil case! I like it!', ja: '何だろう？わあ、筆箱だ！気に入った！', x: 40, y: 30, w: 54, tail: 'b' },
      ] },
      { id: 'b4', size: 'sq', peek: { en: 'big', ja: '大きい' }, lines: [
        { who: 'pip', en: 'Here you are, Zib. It’s a big UFO!', ja: 'はい、ジブ。大きなUFOだよ！', x: 4, y: 4, w: 54, tail: 'b' },
        { who: 'zib', en: 'A UFO! But it’s a picture.', ja: 'UFOだ！でも、絵だね。', x: 44, y: 30, w: 48, tail: 'b' },
      ] },
      { id: 'b5', size: 'sq', peek: { en: 'sticker', ja: 'ステッカー' }, lines: [
        { who: 'blorp', en: 'Here you are. It’s a sticker.', ja: 'はい、どうぞ。ステッカーだよ。', x: 4, y: 4, w: 50, tail: 'b' },
        { who: 'zib', en: 'A UFO sticker! Thank you!', ja: 'UFOのステッカー！ありがとう！', x: 46, y: 30, w: 46, tail: 'b' },
      ] },
      { id: 'b6', size: 'wide', peek: { en: 'ticket', ja: 'チケット' }, lines: [
        { who: 'zib', en: 'Now it’s my turn. This is my present card for you.', ja: '今度はぼくの番。これはぼくからのプレゼントカードだよ。', x: 2.5, y: 4, w: 31, tail: 'b' },
        { who: 'mei', en: 'What is it? Oh, a UFO ticket!', ja: '何だろう？わあ、UFOのチケットだ！', x: 38, y: 4, w: 26, tail: 'b' },
        { who: 'sora', en: 'I want a ticket, too!', ja: 'ぼくもチケットがほしい！', x: 68, y: 4, w: 23, tail: 'b' },
      ] },

    ],
    quiz: [
      { q: 'When is Zib’s birthday?', ja: 'ジブの誕生日はいつ？', right: 'June 19th.', wrong: ['June 9th.', 'July 19th.', 'October 3rd.'] },
      { q: 'What does Zib want for his birthday?', ja: 'ジブは誕生日に何がほしい？', right: 'A new UFO.', wrong: ['A new bag.', 'A new watch.', 'A new tablet.'] },
      { q: 'What is Mei’s present card?', ja: 'メイのプレゼントカードは何？', right: 'A pencil case.', wrong: ['A notebook.', 'A tablet.', 'A glove.'] },
      { q: 'What is Blorp’s present?', ja: 'ブロープのプレゼントは何？', right: 'A UFO sticker.', wrong: ['A pencil case.', 'A notebook.', 'A tablet.'] },
      { q: 'Zib’s present card for Mei is a UFO ___.', ja: 'ジブがメイにあげるプレゼントカードは、UFOの〜。', right: 'ticket', wrong: ['sticker', 'pencil case', 'notebook'] },
    ],
    talk: [
      { frame: 'When is your birthday? — My birthday is ___.', ja: '誕生日はいつですか？—わたしの誕生日は〜です。', ex: 'My birthday is June 19th.' },
      { frame: 'What do you want for your birthday? — I want ___.', ja: '誕生日に何がほしいですか？—〜がほしいです。', ex: 'I want a new pencil case.' },
      { frame: 'This is my present card for you. — Here you are.', ja: 'これはわたしからのプレゼントカードです。—どうぞ。', ex: 'This is my present card for you. Here you are.' },
    ],
  },
  {
    id: 'animal-hello', gid: 'g6', units: ['u1'],
    title: 'Hello! This Is Me!', titleJa: 'はじめまして！これがわたし！',
    blurb: 'It is the first day of school. Mr. Fox meets the animals. Kiki is very sleepy.',
    panels: [
      { id: 'ah1', size: 'wide', peek: { en: 'friends', ja: '友達' }, lines: [
        { who: 'fox', en: 'Hello, I’m Mr. Fox. Let’s be friends!', ja: 'こんにちは、フォックス先生です。みんな、なかよくしましょう！', x: 3, y: 4, w: 33, tail: 'b' },
        { who: 'tora', en: 'Hello, I’m Tora. Nice to meet you!', ja: 'こんにちは、トラです。はじめまして！', x: 39, y: 4, w: 29, tail: 'b' },
        { who: 'momo', en: 'Hello… I’m Momo. Nice to meet you.', ja: 'こ、こんにちは…モモです。はじめまして。', x: 66, y: 36, w: 25, tail: 'b' },
      ] },
      { id: 'ah2', size: 'sq', peek: { en: 'good at', ja: '〜が得意な' }, lines: [
        { who: 'fox', en: 'What’s your name? What are you good at?', ja: 'お名前は？何が得意ですか？', x: 4, y: 3, w: 60, tail: 'b' },
        { who: 'pan', en: 'I’m Pan. I’m good at eating!', ja: 'パンです。ぼくは食べるのが得意だよ！', x: 44, y: 36, w: 48, tail: 'b' },
      ] },
      { id: 'ah3', size: 'wide', peek: { en: 'soccer', ja: 'サッカー' }, lines: [
        { who: 'pan', en: 'What sport do you like, Tora?', ja: 'トラは何のスポーツが好き？', x: 3, y: 4, w: 30, tail: 'b' },
        { who: 'tora', en: 'I like soccer! Do you have a ball, Cam?', ja: 'サッカーが好き！キャム、ボールは持ってる？', x: 35, y: 4, w: 31, tail: 'b' },
        { who: 'cam', en: 'Yes, I do. Let’s play!', ja: 'うん、持ってるよ。いっしょにやろう！', x: 67, y: 4, w: 24, tail: 'b' },
      ] },
      { id: 'ah4', size: 'wide', peek: { en: 'treasure', ja: '宝物' }, lines: [
        { who: 'fox', en: 'What is your treasure?', ja: 'あなたの宝物は何ですか？', x: 3, y: 4, w: 24, tail: 'b' },
        { who: 'tora', en: 'My treasure is my soccer shoes!', ja: 'ぼくの宝物はサッカーシューズだ！', x: 30, y: 4, w: 33, tail: 'b' },
        { who: 'momo', en: 'My treasure is my umbrella.', ja: 'わたしの宝物はこのかさ。', x: 64, y: 30, w: 27, tail: 'b' },
      ] },
      { id: 'ah5', size: 'sq', peek: { en: 'dancing', ja: '踊ること' }, lines: [
        { who: 'tora', en: 'What do you want to do, Momo?', ja: 'モモは何がしたいの？', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'momo', en: 'I want to dance. I like dancing!', ja: 'おどりたいな。おどるのが好きなの！', x: 44, y: 34, w: 48, tail: 'b' },
      ] },
      { id: 'ah6', size: 'wide', peek: { en: 'bed', ja: 'ベッド' }, lines: [
        { who: 'pan', en: 'Look! Kiki is not sleeping!', ja: '見て！キキがねてないよ！', x: 3, y: 26, w: 24, tail: 'b' },
        { who: 'kiki', en: 'Hello, I’m Kiki. I’m good at sleeping! My treasure is my bed.', ja: 'こんにちは、キキです。ねるのが得意！宝物はベッドです。', x: 30, y: 4, w: 38, tail: 'b' },
        { who: 'fox', en: 'Nice to meet you, Kiki!', ja: 'はじめまして、キキ！', x: 70, y: 18, w: 21, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What is Pan good at?', ja: 'パンは何が得意？', right: 'Eating.', wrong: ['Running.', 'Dancing.', 'Reading.'] },
      { q: 'What sport does Tora like?', ja: 'トラが好きなスポーツは？', right: 'Soccer.', wrong: ['Tennis.', 'Baseball.', 'Swimming.'] },
      { q: 'What is Momo’s treasure?', ja: 'モモの宝物は？', right: 'An umbrella.', wrong: ['A ball.', 'A bed.', 'A bag.'] },
      { q: 'Momo wants to ___.', ja: 'モモは〜したい。', right: 'dance', wrong: ['sleep', 'eat', 'run'] },
      { q: 'Do you have a ball? — Yes, I ___.', ja: '「ボールは持ってる？」「うん、持ってるよ。」', right: 'do', wrong: ['am', 'is', 'are'] },
    ],
    talk: [
      { frame: 'Hello, I’m ___. Nice to meet you.', ja: 'こんにちは、わたしは〜です。はじめまして。', ex: 'Hello, I’m Ken. Nice to meet you.' },
      { frame: 'I’m good at ___. My treasure is ___.', ja: 'わたしは〜が得意です。宝物は〜です。', ex: 'I’m good at swimming. My treasure is my bag.' },
      { frame: 'Do you have a ___? Yes, I do. / No, I don’t.', ja: '〜は持ってる？　うん、持ってるよ。／ううん、持ってないよ。', ex: 'Do you have a racket? No, I don’t.' },
    ],
  },
  {
    id: 'heritage-sora', gid: 'g8', units: ['u7'],
    title: 'Sora’s World Heritage Site', titleJa: 'ソラの世界遺産',
    blurb: 'Mei, Sora and Lina talk about World Heritage sites. Sora has a funny idea.',
    panels: [
      { id: 'w1', size: 'wide', peek: { en: 'heritage', ja: '遺産' }, lines: [
        { who: 'nar', en: 'Social studies class: World Heritage sites.', ja: '社会の授業：世界遺産について。', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'mei', en: 'This place is selected as a World Heritage site.', ja: 'この場所は世界遺産に選ばれています。', x: 35, y: 5, w: 31, tail: 'b' },
        { who: 'sora', en: 'Is it called the Taj Mahal?', ja: 'それはタージ・マハルと呼ばれているの？', x: 67, y: 8, w: 24, tail: 'b' },
      ] },
      { id: 'w2', size: 'sq', peek: { en: 'emperor', ja: '皇帝' }, lines: [
        { who: 'mei', en: 'Yes, it is. An emperor built it in memory of his wife.', ja: 'そうだよ。皇帝が妻をしのんで建てたの。', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'lina', en: 'It is loved by many people.', ja: '多くの人に愛されているね。', x: 62, y: 3, w: 29, tail: 'b' },
      ] },
      { id: 'w3', size: 'sq', peek: { en: 'select', ja: '選ぶ' }, lines: [
        { who: 'sora', en: 'It is called Sora Special. It is loved by many people!', ja: 'これは「ソラ・スペシャル」っていうんだ。たくさんの人に愛されてるよ！', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'lina', en: 'Bread is not a site, Sora.', ja: 'ソラ、パンは場所じゃないよ。', x: 56, y: 30, w: 36, tail: 'b' },
      ] },
      { id: 'w4', size: 'wide', peek: { en: 'trail', ja: '山道' }, lines: [
        { who: 'mei', en: 'Mt. Fuji is loved by many people.', ja: '富士山は多くの人に愛されているね。', x: 3, y: 5, w: 28, tail: 'b' },
        { who: 'sora', en: 'Look! A large amount of trash is left on the trail.', ja: '見て！山道に大量のごみが残されてる。', x: 35, y: 5, w: 31, tail: 'b' },
        { who: 'lina', en: 'More and more tourists come here.', ja: 'ここにはますます多くの観光客が来るね。', x: 68, y: 22, w: 23, tail: 'b' },
      ] },
      { id: 'w5', size: 'sq', peek: { en: 'campaign', ja: '運動、キャンペーン' }, lines: [
        { who: 'mei', en: 'Let’s start a cleanup campaign!', ja: '清掃キャンペーンを始めよう！', x: 4, y: 3, w: 52, tail: 'b' },
        { who: 'lina', en: 'The trail will be cleaned by us!', ja: '山道はわたしたちがきれいにするよ！', x: 40, y: 28, w: 54, tail: 'b' },
      ] },
      { id: 'w6', size: 'wide', peek: { en: 'sunrise', ja: '日の出' }, lines: [
        { who: 'mei', en: 'Mt. Fuji will be enjoyed by people forever.', ja: '富士山は、これからもずっと人々に楽しまれるね。', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'lina', en: 'Let’s protect it!', ja: 'ずっと守っていこうよ！', x: 36, y: 6, w: 22, tail: 'b' },
        { who: 'sora', en: 'My melon bread will be eaten by me now!', ja: 'ぼくのメロンパンは、今ぼくが食べるよ！', x: 60, y: 14, w: 31, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'The Taj Mahal ___ by many people.', ja: 'タージ・マハルは多くの人に愛されている。', right: 'is loved', wrong: ['loves', 'loving', 'love'] },
      { q: 'Is it called the Taj Mahal?', ja: '「それはタージ・マハルと呼ばれているの？」', right: 'Yes, it is.', wrong: ['Yes, it does.', 'Yes, I am.', 'No, it has.'] },
      { q: 'What is called Sora Special?', ja: '「ソラ・スペシャル」と呼ばれているのは何？', right: 'His melon bread.', wrong: ['The mountain.', 'The trail.', 'The Taj Mahal.'] },
      { q: 'A large amount of trash ___ on the trail.', ja: '山道に大量のごみが残されている。', right: 'is left', wrong: ['leaves', 'leaving', 'to leave'] },
      { q: 'Mt. Fuji will ___ by people forever.', ja: '富士山は人々にずっと楽しまれるだろう。', right: 'be enjoyed', wrong: ['enjoy', 'enjoyed', 'enjoys'] },
    ],
    talk: [
      { frame: 'It is called ___.', ja: 'それは〜と呼ばれています。', ex: 'It is called the Taj Mahal.' },
      { frame: '___ is loved by many people.', ja: '〜は多くの人に愛されています。', ex: 'Ramen is loved by many people.' },
      { frame: '___ will be enjoyed by people forever.', ja: '〜はこれからもずっと人々に楽しまれるでしょう。', ex: 'Our park will be enjoyed by children forever.' },
    ],
  },
  {
    id: 'phonics-hello', gid: 'g7', units: ['u0'],
    title: 'Nice to Meet You, Lina!', titleJa: 'はじめまして、リナ！',
    blurb: 'It is the first day of junior high. Mei and Sora meet Lina. Then they play a sound game.',
    panels: [
      { id: 'ph1', size: 'wide', peek: { en: 'morning', ja: '朝、午前' }, lines: [
        { who: 'mei', en: 'Good morning! I am Mei.', ja: 'おはよう！わたしはメイです。', x: 3, y: 4, w: 29, tail: 'b' },
        { who: 'sora', en: 'Good morning! I am Sora.', ja: 'おはよう！ぼくはソラです。', x: 35, y: 4, w: 29, tail: 'b' },
        { who: 'lina', en: 'Hello! I am Lina. Nice to meet you!', ja: 'こんにちは！わたしはリナです。はじめまして！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'ph2', size: 'sq', peek: { en: 'tennis', ja: 'テニス' }, lines: [
        { who: 'mei', en: 'Do you like tennis?', ja: 'テニスは好きですか？', x: 4, y: 3, w: 48, tail: 'b' },
        { who: 'lina', en: 'Yes, I do! I like tennis.', ja: 'はい、好きです！テニスが好きです。', x: 44, y: 32, w: 50, tail: 'b' },
      ] },
      { id: 'ph3', size: 'sq', peek: { en: 'like', ja: '好きである' }, lines: [
        { who: 'sora', en: 'Do you like tomatoes?', ja: 'トマトは好きですか？', x: 4, y: 3, w: 50, tail: 'b' },
        { who: 'lina', en: 'No, I don’t. I like cake.', ja: 'いいえ、好きではありません。ケーキが好きです。', x: 44, y: 32, w: 50, tail: 'b' },
      ] },
      { id: 'ph4', size: 'sq', peek: { en: 'cat', ja: 'ネコ' }, lines: [
        { who: 'mei', en: 'A sound game! Cuh… a… tuh…', ja: '音のゲームだよ！クッ…ア…トゥ…', x: 4, y: 3, w: 56, tail: 'b' },
        { who: 'lina', en: 'Cat!', ja: 'キャット！', x: 66, y: 38, w: 26, tail: 'b' },
      ] },
      { id: 'ph5', size: 'sq', peek: { en: 'name', ja: '名前' }, lines: [
        { who: 'mei', en: 'Mmm… Mei!', ja: 'ンー…メイ！', x: 4, y: 4, w: 27, tail: 'b' },
        { who: 'sora', en: 'Sss… Sora!', ja: 'スー…ソラ！', x: 35, y: 4, w: 27, tail: 'b' },
        { who: 'lina', en: 'Lll… Lina!', ja: 'ルー…リナ！', x: 66, y: 4, w: 25, tail: 'b' },
      ] },
      { id: 'ph6', size: 'wide', peek: { en: 'hello', ja: 'こんにちは' }, lines: [
        { who: 'lina', en: 'Oh no! My cat!', ja: 'あっ！わたしのネコ！', x: 3, y: 4, w: 26, tail: 'b' },
        { who: 'sora', en: 'A cat! Do you like cats, Mei?', ja: 'ネコだ！メイ、ネコは好き？', x: 34, y: 4, w: 31, tail: 'b' },
        { who: 'mei', en: 'Yes, I do! Hello, cat!', ja: 'うん、好きだよ！こんにちは、ネコさん！', x: 68, y: 4, w: 23, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'In the morning, Mei says “Good ___!”', ja: '朝、メイは「Good ___！」と言う。', right: 'morning', wrong: ['night', 'bye', 'thanks'] },
      { q: 'I ___ Lina.', ja: '「わたしはリナです。」', right: 'am', wrong: ['is', 'are', 'be'] },
      { q: 'Do you like tennis? — Yes, I ___.', ja: '「テニスは好き？」「はい、好きです。」', right: 'do', wrong: ['am', 'is', 'are'] },
      { q: 'C, A, T makes the word ___.', ja: 'C・A・Tをつなげると、何という言葉？', right: 'cat', wrong: ['dog', 'bag', 'pen'] },
      { q: 'Mmm… Mei! Mei starts with ___.', ja: '「ンー…メイ！」メイは何の文字で始まる？', right: 'M', wrong: ['S', 'L', 'C'] },
    ],
    talk: [
      { frame: 'Good morning! I am ___.', ja: 'おはよう！わたしは〜です。', ex: 'Good morning! I am Ken.' },
      { frame: 'Do you like ___? Yes, I do. / No, I don’t.', ja: '〜は好きですか？　はい、好きです。／いいえ、好きではありません。', ex: 'Do you like soccer? Yes, I do.' },
      { frame: 'Nice to meet you. I like ___.', ja: 'はじめまして。わたしは〜が好きです。', ex: 'Nice to meet you. I like music.' },
    ],
  },
  {
    id: 'alphabet-b', gid: 'g6', units: ['u0'],
    title: 'Where Is B?', titleJa: 'Bはどこ？',
    blurb: 'Mr. Fox writes the alphabet on the board. Where is B?',
    panels: [
      { id: 'ab1', size: 'wide', peek: { en: 'alphabet', ja: 'アルファベット' }, lines: [
        { who: 'fox', en: 'Let’s say the alphabet!', ja: 'アルファベットを言ってみましょう！', x: 3, y: 4, w: 27, tail: 'b' },
        { who: 'tora', en: 'A, C, D, E…', ja: 'エー、シー、ディー、イー…', x: 36, y: 4, w: 24, tail: 'b' },
        { who: 'momo', en: 'Wait! Where is B?', ja: 'あれ？Bはどこ？', x: 65, y: 4, w: 26, tail: 'b' },
      ] },
      { id: 'ab2', size: 'sq', peek: { en: 'small', ja: '小さい' }, lines: [
        { who: 'momo', en: 'This is a big A.', ja: 'これは大文字のAです。', x: 4, y: 3, w: 46, tail: 'b' },
        { who: 'cam', en: 'This is a small a.', ja: 'これは小文字のaです。', x: 50, y: 32, w: 44, tail: 'b' },
      ] },
      { id: 'ab3', size: 'sq', peek: { en: 'letter', ja: '文字' }, lines: [
        { who: 'fox', en: 'Say the letter B.', ja: 'Bの文字を言ってください。', x: 4, y: 3, w: 48, tail: 'b' },
        { who: 'pan', en: 'Sorry! B was my lunch.', ja: 'ごめん！Bはぼくのお昼ごはんだったんだ。', x: 46, y: 34, w: 48, tail: 'b' },
      ] },
      { id: 'ab4', size: 'sq', peek: { en: 'write', ja: '書く' }, lines: [
        { who: 'fox', en: 'Write the letter B.', ja: 'Bの文字を書いてください。', x: 4, y: 3, w: 48, tail: 'b' },
        { who: 'pan', en: 'Big B, small b. I can write B!', ja: '大きいB、小さいb。Bが書けるよ！', x: 40, y: 34, w: 54, tail: 'b' },
      ] },
      { id: 'ab5', size: 'sq', peek: { en: 'mistake', ja: 'まちがい' }, lines: [
        { who: 'fox', en: 'Write the letter C.', ja: 'Cの文字を書いてください。', x: 4, y: 3, w: 46, tail: 'b' },
        { who: 'cam', en: 'Here you are!', ja: 'はい、どうぞ！', x: 33, y: 34, w: 28, tail: 'b' },
        { who: 'momo', en: 'Oh no! A mistake!', ja: 'あっ！まちがいだ！', x: 62, y: 34, w: 34, tail: 'b' },
      ] },
      { id: 'ab6', size: 'wide', peek: { en: 'Z', ja: 'ゼット（最後の文字）' }, lines: [
        { who: 'tora', en: 'I can write the alphabet!', ja: 'アルファベットが書けるよ！', x: 3, y: 4, w: 28, tail: 'b' },
        { who: 'kiki', en: 'Zzz… Z…', ja: 'ぐー…ゼット…', x: 36, y: 46, w: 20, tail: 'b' },
        { who: 'fox', en: 'Good job! ABC without mistakes!', ja: 'よくできました！まちがいなしのABC！', x: 64, y: 4, w: 27, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Which letter is not on the board?', ja: 'ボードにない文字は？', right: 'B', wrong: ['A', 'C', 'D'] },
      { q: 'Who ate the letter B?', ja: 'Bを食べたのはだれ？', right: 'Pan', wrong: ['Tora', 'Cam', 'Kiki'] },
      { q: 'This is a big A. This is a small ___.', ja: '「これは大文字のA。これは小文字の___。」', right: 'a', wrong: ['b', 'd', 'e'] },
      { q: 'Whose C was a mistake?', ja: 'まちがえたCはだれの？', right: 'Cam’s', wrong: ['Pan’s', 'Tora’s', 'Momo’s'] },
      { q: 'Which letter is the last one in the alphabet?', ja: 'アルファベットの最後の文字は？', right: 'Z', wrong: ['A', 'M', 'Y'] },
    ],
    talk: [
      { frame: 'This is a big ___. This is a small ___.', ja: 'これは大文字の〜。これは小文字の〜。', ex: 'This is a big D. This is a small d.' },
      { frame: 'Say the letter ___.', ja: '〜の文字を言ってください。', ex: 'Say the letter K.' },
      { frame: 'Write the letter ___.', ja: '〜の文字を書いてください。', ex: 'Write the letter R.' },
    ],
  },
  {
    id: 'moms-ramen', gid: 'g8', units: ['u2'],
    title: 'Mom’s Ramen Shop', titleJa: 'ママのラーメン屋さん',
    blurb: 'Mei’s mom opens a ramen shop at home. Lina learns how food travels.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'order', ja: '注文する' }, lines: [
        { who: 'nar', en: 'Sunday lunch. Mom’s Ramen Shop is open today!', ja: '日曜日のお昼。きょうは「ママのラーメン屋さん」開店です！', x: 2.5, y: 4, w: 30, tail: 'n' },
        { who: 'mmom', en: 'Welcome! What would you like?', ja: 'いらっしゃい！何にしますか？', x: 35, y: 5, w: 26, tail: 'b' },
        { who: 'sora', en: 'When I go to a ramen restaurant, I order tonkotsu ramen.', ja: 'ラーメン屋さんに行くときは、とんこつラーメンを注文するよ。', x: 63, y: 6, w: 34, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'thick', ja: '濃い、どろっとした' }, lines: [
        { who: 'mei', en: 'I like Sapporo ramen because the soup is thick.', ja: 'スープが濃いから、わたしは札幌ラーメンが好き。', x: 2, y: 2, w: 47, tail: 'b' },
        { who: 'lina', en: 'Why is the soup thick?', ja: 'どうしてスープが濃いの？', x: 52, y: 12, w: 44, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'climate', ja: '気候' }, lines: [
        { who: 'mei', en: 'Because it is cold in Sapporo.', ja: '札幌は寒いからだよ。', x: 2, y: 2, w: 44, tail: 'b' },
        { who: 'mmom', en: 'Local food reflects the climate.', ja: '地元の食べ物は、気候を反映しているのよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'topping', ja: 'トッピング' }, lines: [
        { who: 'mmom', en: 'Here is your ramen! Choose your toppings.', ja: 'はい、ラーメンです！トッピングを選んでね。', x: 3, y: 5, w: 30, tail: 'b' },
        { who: 'sora', en: 'If I add butter, it will be Sapporo ramen!', ja: 'バターを入れたら、札幌ラーメンになるね！', x: 36, y: 5, w: 29, tail: 'b' },
        { who: 'lina', en: 'I will add an egg.', ja: 'わたしは卵を入れるね。', x: 70, y: 8, w: 24, tail: 'b' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'soy sauce', ja: 'しょうゆ' }, lines: [
        { who: 'sora', en: 'I will add a lot of soy sauce!', ja: 'しょうゆをたくさん入れるぞ！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'If you add too much, you will forget the flavor!', ja: '入れすぎたら、味がわからなくなるよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'sauce', ja: 'ソース' }, lines: [
        { who: 'lina', en: 'What is this red spaghetti?', ja: 'この赤いスパゲッティは何？', x: 2, y: 2, w: 40, tail: 'b' },
        { who: 'mmom', en: 'A chef in Japan created it. He named it after Naples.', ja: '日本のシェフがつくったの。ナポリにちなんで名づけたのよ。', x: 44, y: 2, w: 53, tail: 'b' },
      ] },
      { id: 'p7', size: 'wide', peek: { en: 'various', ja: 'いろいろな' }, lines: [
        { who: 'lina', en: 'I think that food travels around the world.', ja: '食べ物は世界じゅうを旅するんだと思う。', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'mei', en: 'Yes! Ramen came from China, and now we have various kinds.', ja: 'うん！ラーメンは中国から来て、今はいろいろな種類があるよ。', x: 37, y: 5, w: 33, tail: 'b' },
        { who: 'sora', en: 'Sapporo, Tokyo, Hakata… I want to eat them all!', ja: '札幌、東京、博多…ぜんぶ食べたい！', x: 72, y: 24, w: 25, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'sometime', ja: 'いつか' }, lines: [
        { who: 'lina', en: 'Sometime, I would love to visit Sapporo.', ja: 'いつか、札幌に行ってみたいな。', x: 3, y: 5, w: 30, tail: 'b' },
        { who: 'mei', en: 'If you have time, you can come with us!', ja: '時間があれば、いっしょに来られるよ！', x: 36, y: 5, w: 30, tail: 'b' },
        { who: 'sora', en: 'One more bowl, please!', ja: 'おかわり、お願い！', x: 70, y: 8, w: 25, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What does Sora order at a ramen restaurant?', ja: 'ソラはラーメン屋さんで何を注文する？', right: 'Tonkotsu ramen.', wrong: ['Curry rice.', 'Ice cream.', 'Fried fish.'] },
      { q: 'Why does Mei like Sapporo ramen?', ja: 'メイはなぜ札幌ラーメンが好き？', right: 'Because the soup is thick.', wrong: ['Because it has no soup.', 'Because it is from Italy.', 'Because it is cold.'] },
      { q: 'If I add butter, it ___ Sapporo ramen.', ja: '「バターを入れたら、札幌ラーメンになる。」', right: 'will be', wrong: ['was', 'be', 'were'] },
      { q: '___ I go to a ramen restaurant, I order tonkotsu ramen.', ja: '「ラーメン屋さんに行くときは、とんこつラーメンを注文する。」', right: 'When', wrong: ['Because', 'But', 'Or'] },
      { q: 'What does Lina think?', ja: 'リナは何だと思っている？', right: 'Food travels around the world.', wrong: ['Ramen is only in Sapporo.', 'Soy sauce is bad for soup.', 'Spaghetti is not food.'] },
    ],
    talk: [
      { frame: 'When I go to ___, I ___.', ja: '〜に行くときは、〜します。', ex: 'When I go to a ramen restaurant, I order miso ramen.' },
      { frame: 'If you have time, you can ___.', ja: '時間があれば、〜できますよ。', ex: 'If you have time, you can come to my house.' },
      { frame: 'I like ___ because ___.', ja: '〜が好きです。なぜなら〜だからです。', ex: 'I like ramen because the soup is hot.' },
    ],
  },
  {
    id: 'nursery-day', gid: 'g8', units: ['u3'],
    title: 'A Day at the Nursery School', titleJa: '保育園の一日',
    blurb: 'Mei, Sora and Lina help at a nursery school. Sora learns how to read a picture book to the children.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'nursery school', ja: '保育園' }, lines: [
        { who: 'nar', en: 'Job experience day at the nursery school!', ja: '保育園で職業体験の日！', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'We came here to learn about careers.', ja: 'いろいろな仕事について学ぶために来ました。', x: 32, y: 5, w: 32, tail: 'b' },
        { who: 'mom', en: 'Welcome! I have a lot of work to do today.', ja: 'ようこそ！今日はやることがたくさんあるの。', x: 67, y: 6, w: 30, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'tag', ja: '名札' }, lines: [
        { who: 'mom', en: 'Wear this tag to show your name.', ja: 'この名札をつけて、名前を見せてね。', x: 2, y: 2, w: 47, tail: 'b' },
        { who: 'lina', en: 'I am glad to meet the children!', ja: '子どもたちに会えてうれしい！', x: 52, y: 12, w: 44, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'picture book', ja: '絵本' }, lines: [
        { who: 'mei', en: 'Why do you use picture books?', ja: 'どうして絵本を使うのですか？', x: 2, y: 2, w: 40, tail: 'b' },
        { who: 'mom', en: 'I use them to tell stories. It is important to look at the children’s faces.', ja: 'お話を聞かせるために使うのよ。子どもたちの顔を見ることが大切なの。', x: 44, y: 2, w: 53, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'story', ja: 'お話' }, lines: [
        { who: 'sora', en: 'I have a story to read to the children!', ja: '子どもたちに読んであげるお話があるよ！', x: 3, y: 5, w: 32, tail: 'b' },
        { who: 'mei', en: 'It is difficult to read loudly and clearly.', ja: '大きな声ではっきり読むのは難しいよ。', x: 60, y: 5, w: 36, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'speed', ja: '速さ' }, lines: [
        { who: 'mei', en: 'Sora, look at the children’s faces!', ja: 'ソラ、子どもたちの顔を見て！', x: 2, y: 5, w: 26, tail: 'b' },
        { who: 'sora', en: 'A tiny caterpillar ate a pear, a plum and a leaf!', ja: 'ちいさなあおむしは、なしとすももと葉っぱを食べました！', x: 30, y: 5, w: 36, tail: 'b' },
        { who: 'lina', en: 'They can’t understand. You read too fast!', ja: 'みんなわからないよ。読むのが速すぎる！', x: 69, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'clap', ja: '拍手する' }, lines: [
        { who: 'sora', en: 'Now I will read slowly to help them understand.', ja: '今度はゆっくり読んで、みんながわかるようにするよ。', x: 2, y: 2, w: 48, tail: 'b' },
        { who: 'nar', en: 'The children smile and clap. “Again and again!”', ja: '子どもたちはにっこりして拍手。「もう１回、もう１回！」', x: 53, y: 2, w: 44, tail: 'n' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'illustration', ja: 'さし絵' }, lines: [
        { who: 'mom', en: 'Thank you for helping today. The children were happy to see you.', ja: '今日は手伝ってくれてありがとう。子どもたちは、あなたたちに会えてうれしかったのよ。', x: 2, y: 2, w: 50, tail: 'b' },
        { who: 'sora', en: 'I am happy to hear that!', ja: 'それを聞いてうれしいです！', x: 56, y: 14, w: 41, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'career', ja: '仕事・進路' }, lines: [
        { who: 'lina', en: 'What kind of job are you interested in, Sora?', ja: 'ソラは、どんな仕事に興味があるの？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'sora', en: 'I want a job to tell stories!', ja: 'お話を伝える仕事がしたい！', x: 37, y: 7, w: 28, tail: 'b' },
        { who: 'mei', en: 'From now on, I will study hard to become a teacher.', ja: 'これからは、先生になるために一生けんめい勉強するよ。', x: 67, y: 4, w: 31, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What does Sora change when he reads the book again?', ja: 'ソラは、もう一度本を読むとき何を変えた？', right: 'His reading speed.', wrong: ['His name tag.', 'His picture book.', 'His shoes.'] },
      { q: 'I use picture books ___ stories.', ja: '「お話を聞かせるために絵本を使う。」', right: 'to tell', wrong: ['tell', 'telling', 'told'] },
      { q: 'She has a lot of work ___.', ja: '「彼女にはやるべき仕事がたくさんある。」', right: 'to do', wrong: ['do to', 'to doing', 'does'] },
      { q: 'It is important ___ at the children’s faces.', ja: '「子どもたちの顔を見ることが大切です。」', right: 'to look', wrong: ['look', 'looking', 'looked'] },
      { q: 'Which word means a picture in a book?', ja: '本の中の絵を表す言葉はどれ？', right: 'Illustration.', wrong: ['Sentence.', 'Chopstick.', 'Career.'] },
    ],
    talk: [
      { frame: 'I use ___ to ___.', ja: '〜するために〜を使います。', ex: 'I use a computer to study English.' },
      { frame: 'I have a lot of ___ to ___.', ja: '〜すべき〜がたくさんあります。', ex: 'I have a lot of work to do.' },
      { frame: 'It is important to ___.', ja: '〜することは大切です。', ex: 'It is important to smile.' },
    ],
  },
  {
    id: 'singapore-trip', gid: 'g8', units: ['u1'],
    title: 'Lina’s Holiday in Singapore', titleJa: 'リナのシンガポール旅行',
    blurb: 'Lina and her mom fly to Singapore for the holiday. They see the Merlion and Little India, and Lina shows her friends the pictures.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'holiday', ja: '休日' }, lines: [
        { who: 'nar', en: 'Tomorrow is the first day of the holiday.', ja: '明日は休みの最初の日。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Are you going to visit Singapore tomorrow, Lina?', ja: 'リナ、明日シンガポールに行くの？', x: 32, y: 5, w: 36, tail: 'b' },
        { who: 'lina', en: 'Yes, I am! I am so excited!', ja: 'うん、行くよ！すごくわくわくしてる！', x: 70, y: 6, w: 27, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'flight', ja: '飛行機の便' }, lines: [
        { who: 'sora', en: 'Are you going to take a bus there?', ja: 'そこへはバスで行くの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'No, I am not. I am going to take a flight.', ja: 'ううん、行かないよ。飛行機に乗るの。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'airport', ja: '空港' }, lines: [
        { who: 'mom', en: 'Our flight leaves soon!', ja: 'もうすぐ飛行機が出発するわよ！', x: 2, y: 2, w: 44, tail: 'b' },
        { who: 'lina', en: 'I will make a reservation at a seafood restaurant.', ja: '海鮮レストランの予約をするね。', x: 48, y: 2, w: 49, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'weigh', ja: '重さがある' }, lines: [
        { who: 'nar', en: 'They arrive in Singapore!', ja: 'シンガポールに到着！', x: 3, y: 4, w: 24, tail: 'n' },
        { who: 'lina', en: 'Look at the Merlion! It is eight meters tall!', ja: 'マーライオンを見て！高さは８メートルもあるよ！', x: 28, y: 5, w: 33, tail: 'b' },
        { who: 'mom', en: 'It weighs about 70 tons.', ja: '重さは約７０トンなのよ。', x: 63, y: 6, w: 34, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'area', ja: '地域' }, lines: [
        { who: 'nar', en: 'Next, they walk to a new area.', ja: 'つぎは、新しい地域へ歩いていく。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mom', en: 'People call this area Little India.', ja: 'この地域は「リトル・インディア」と呼ばれているのよ。', x: 32, y: 5, w: 34, tail: 'b' },
        { who: 'lina', en: 'Look at the painting on the wall!', ja: '壁の絵を見て！', x: 68, y: 6, w: 30, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'mosque', ja: 'モスク' }, lines: [
        { who: 'lina', en: 'Look at the golden dome!', ja: '金色のドームを見て！', x: 2, y: 2, w: 44, tail: 'b' },
        { who: 'mom', en: 'It is a mosque. Take a picture!', ja: 'これはモスクよ。写真をとりましょう！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'language', ja: '言語' }, lines: [
        { who: 'lina', en: 'People use many languages here. For example, English and Chinese.', ja: 'ここでは、いろいろな言語が使われているよ。たとえば、英語と中国語。', x: 2, y: 2, w: 49, tail: 'b' },
        { who: 'mom', en: 'We can communicate in English at the shop.', ja: 'お店では英語で意思を伝え合えるのよ。', x: 53, y: 2, w: 44, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'experience', ja: '経験' }, lines: [
        { who: 'mei', en: 'What can we experience on a trip?', ja: '旅行では何を体験できるの？', x: 3, y: 5, w: 32, tail: 'b' },
        { who: 'lina', en: 'I will show you some pictures!', ja: '写真を見せてあげるね！', x: 38, y: 6, w: 27, tail: 'b' },
        { who: 'sora', en: 'I am going to visit Singapore, too!', ja: 'ぼくもシンガポールに行くぞ！', x: 67, y: 6, w: 30, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What is eight meters tall and weighs about 70 tons?', ja: '高さが８メートルで、重さが約７０トンのものは何？', right: 'The Merlion.', wrong: ['Lina’s bag.', 'Sora’s camera.', 'A school desk.'] },
      { q: '___ you going to visit Singapore tomorrow?', ja: '「あした、シンガポールに行く予定ですか？」', right: 'Are', wrong: ['Do', 'Will', 'Is'] },
      { q: 'I ___ a reservation.', ja: '「予約をします。」', right: 'will make', wrong: ['will to make', 'makes will', 'am make'] },
      { q: 'I will show ___ some pictures.', ja: '「あなたに写真を見せます。」', right: 'you', wrong: ['to you', 'for you', 'your'] },
      { q: 'People ___ this area Little India.', ja: '「人々はこの地域をリトル・インディアと呼びます。」', right: 'call', wrong: ['say', 'tell', 'speak'] },
    ],
    talk: [
      { frame: 'I am going to ___ tomorrow.', ja: '明日は〜するつもりです。', ex: 'I am going to visit my friend tomorrow.' },
      { frame: 'I will show you ___.', ja: 'あなたに〜を見せますね。', ex: 'I will show you my notebook.' },
      { frame: 'People call ___ ___.', ja: '人々は〜を〜と呼びます。', ex: 'People call my dog Momo.' },
    ],
  },
  {
    id: 'design-fair', gid: 'g8', units: ['u5'],
    title: 'Design for Everyone', titleJa: 'みんなのためのデザイン',
    blurb: 'Mei, Sora and Lina visit the Universal Design Fair at City Hall. Sora learns how to use the products… and a door!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'fair', ja: 'フェア、展示会' }, lines: [
        { who: 'nar', en: 'Universal Design Fair at City Hall!', ja: '市役所でユニバーサルデザイン・フェア！', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'I am sure that this fair is useful.', ja: 'このフェアはきっと役に立つよ。', x: 32, y: 5, w: 36, tail: 'b' },
        { who: 'mom', en: 'Welcome! I can show you how to use these products.', ja: 'ようこそ！これらの製品の使い方を教えてあげますよ。', x: 69, y: 6, w: 30, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'bottle', ja: 'ボトル、びん' }, lines: [
        { who: 'sora', en: 'I don’t know which bottle to use.', ja: 'どのボトルを使えばいいか、わからないよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mom', en: 'Touch the line on the side. This one is for washing hair.', ja: '横のぎざぎざにさわってみて。これは髪を洗うほうのボトルよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'stair', ja: '階段' }, lines: [
        { who: 'sora', en: 'A wheelchair can’t go up stairs. I don’t know what to do!', ja: '車いすでは階段を上れないよ。どうしたらいいかわからない！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'Excuse me! Please tell us where to go.', ja: 'すみません！どこへ行けばいいか教えてください。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'ramp', ja: 'スロープ' }, lines: [
        { who: 'mom', en: 'Over here! I will show you where to go.', ja: 'こっちよ！どこへ行けばいいか教えるわね。', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'sora', en: 'A ramp! Thanks to it, I know how to go up!', ja: 'スロープだ！これのおかげで、上り方がわかったよ！', x: 36, y: 5, w: 31, tail: 'b' },
        { who: 'mei', en: 'I am sure that ramps help many people.', ja: 'スロープは、たくさんの人の役に立つと思うよ。', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'sign', ja: '標識、案内表示' }, lines: [
        { who: 'sora', en: 'Where is the restroom?', ja: 'トイレはどこ？', x: 3, y: 5, w: 24, tail: 'b' },
        { who: 'lina', en: 'I can tell you where to go. Look at the sign!', ja: 'どこへ行けばいいか教えてあげる。あの標識を見て！', x: 30, y: 5, w: 36, tail: 'b' },
        { who: 'mom', en: 'Pictures help people regardless of language.', ja: '絵は、言語に関係なく人々の役に立つのよ。', x: 68, y: 6, w: 30, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'left-handed', ja: '左利きの' }, lines: [
        { who: 'mom', en: 'Left-handed and right-handed people can use these scissors.', ja: '左利きの人も右利きの人も、このはさみが使えるのよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'I am glad that I can use them!', ja: 'わたしも使えてうれしいな！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'automatic', ja: '自動の' }, lines: [
        { who: 'sora', en: 'I don’t know how to open this door.', ja: 'このドアの開け方がわからないよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'You don’t have to pull it. It is automatic!', ja: '引かなくていいよ。自動なんだ！', x: 60, y: 2, w: 37, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'universal', ja: '万人のための、普遍的な' }, lines: [
        { who: 'lina', en: 'What design is good for everyone?', ja: 'どんなデザインが、みんなにとってよいのかな？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'mei', en: 'I am sure that these ideas help many people.', ja: 'これらのアイデアは、たくさんの人の役に立つと思うよ。', x: 37, y: 5, w: 29, tail: 'b' },
        { who: 'sora', en: 'I can show you how to open the door. Just stand here!', ja: 'ドアの開け方を教えてあげるよ。ここに立つだけさ！', x: 68, y: 5, w: 29, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'How does Sora go up in his wheelchair?', ja: 'ソラは車いすでどうやって上に行った？', right: 'He uses a ramp.', wrong: ['He uses stairs.', 'He uses a bottle.', 'He uses scissors.'] },
      { q: 'Please tell me ___ go.', ja: '「どこへ行けばいいか教えてください。」', right: 'where to', wrong: ['to where', 'where going', 'where went'] },
      { q: 'I can show ___ how to use these products.', ja: '「あなたにこれらの製品の使い方を教えてあげられます。」', right: 'you', wrong: ['to you', 'for you', 'your'] },
      { q: 'I am sure ___ these ideas help many people.', ja: '「これらのアイデアは多くの人の役に立つとわたしは思います。」', right: 'that', wrong: ['what', 'how', 'to'] },
      { q: 'A door that opens when you come near is ___.', ja: '「近づくと開くドアは「___」です。」', right: 'automatic', wrong: ['adjustable', 'public', 'left-handed'] },
    ],
    talk: [
      { frame: 'I know how to ___.', ja: '〜のしかたを知っています。', ex: 'I know how to use chopsticks.' },
      { frame: 'I can show you how to ___.', ja: 'あなたに〜のしかたを教えてあげられます。', ex: 'I can show you how to open this bottle.' },
      { frame: 'I am sure that ___.', ja: 'きっと〜だと思います。', ex: 'I am sure that this design is useful.' },
    ],
  },
  {
    id: 'sora-presentation', gid: 'g8', units: ['u6'],
    title: 'Sora’s Big Presentation', titleJa: 'ソラの大発表',
    blurb: 'Sora talks about a sports survey in class. Mei and Lina give him feedback. Can he make it better?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'survey', ja: 'アンケート、調査' }, lines: [
        { who: 'nar', en: 'Presentation day! Sora goes first.', ja: '発表の日！最初はソラ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Good luck, Sora!', ja: 'がんばってね、ソラ！', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'sora', en: 'Today my topic is a sports survey.', ja: '今日のテーマは、スポーツのアンケートだよ。', x: 63, y: 5, w: 35, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'trivia', ja: 'トリビア、豆知識' }, lines: [
        { who: 'sora', en: 'Trivia quiz! A volleyball is smaller than a basketball.', ja: 'トリビアクイズ！バレーボールはバスケットボールより小さいよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'Yes! A volleyball is the smallest of the three.', ja: 'そうだね！3つの中で、バレーボールがいちばん小さいよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'slide', ja: 'スライド' }, lines: [
        { who: 'sora', en: 'This sport is more interesting than that one.', ja: 'このスポーツは、あのスポーツよりおもしろいよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'Sora, please look at us! Eye contact is important.', ja: 'ソラ、こっちを見て！アイコンタクトは大事だよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'feedback', ja: 'フィードバック、感想や助言' }, lines: [
        { who: 'lina', en: 'Your slide is smaller than my hand!', ja: 'あなたのスライドは、わたしの手より小さいよ！', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'mei', en: 'Make it big. A graph is more useful than many words.', ja: '大きくしてね。たくさんの言葉より、グラフのほうが役に立つよ。', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'sora', en: 'OK! I will make it better.', ja: 'わかった！もっとよくするよ。', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'graph', ja: 'グラフ' }, lines: [
        { who: 'nar', en: 'Second try!', ja: '2回目！', x: 3, y: 4, w: 20, tail: 'n' },
        { who: 'sora', en: 'Many of our classmates like other sports better than basketball.', ja: 'クラスのたくさんの人が、バスケットボールよりほかのスポーツのほうが好きなんだ。', x: 26, y: 5, w: 42, tail: 'b' },
        { who: 'lina', en: 'The graph is big and clear!', ja: 'グラフが大きくて、わかりやすい！', x: 71, y: 6, w: 27, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'percent', ja: 'パーセント' }, lines: [
        { who: 'sora', en: 'Seven of them like tennis the best.', ja: 'そのうちの7人が、テニスがいちばん好きなんだ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'And soccer is as popular as tennis!', ja: 'それに、サッカーはテニスと同じくらい人気だね！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'conclusion', ja: '結論' }, lines: [
        { who: 'sora', en: 'This sport is the most interesting of all!', ja: 'このスポーツが、すべての中でいちばんおもしろい！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'Curling? There is no curling in your graph!', ja: 'カーリング？グラフにカーリングはないよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'delivery', ja: '話し方、伝え方' }, lines: [
        { who: 'lina', en: 'Your delivery is better now!', ja: '話し方がよくなったね！', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'mei', en: 'Next time, use the data in your conclusion.', ja: '次は、結論にデータを使ってね。', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'sora', en: 'OK! I did my best!', ja: 'わかった！全力でがんばったよ！', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What did Sora change in his second try?', ja: 'ソラは2回目で何を変えた？', right: 'He used a big graph.', wrong: ['He used a smaller slide.', 'He ran away.', 'He turned his back to us.'] },
      { q: 'A volleyball is the ___ of the three.', ja: '「3つの中でバレーボールがいちばん小さいです。」', right: 'smallest', wrong: ['smaller', 'small', 'most small'] },
      { q: 'This sport is ___ interesting than that one.', ja: '「このスポーツはあのスポーツよりおもしろいです。」', right: 'more', wrong: ['most', 'much', 'many'] },
      { q: 'Many of our classmates like other sports ___ than basketball.', ja: '「クラスの多くの人が、バスケットボールよりほかのスポーツが好きです。」', right: 'better', wrong: ['good', 'best', 'more good'] },
      { q: 'Soccer is as popular ___ tennis.', ja: '「サッカーはテニスと同じくらい人気です。」', right: 'as', wrong: ['than', 'more', 'most'] },
    ],
    talk: [
      { frame: '___ is more interesting than ___.', ja: '〜は〜よりおもしろいです。', ex: 'This book is more interesting than that one.' },
      { frame: 'I like ___ better than ___.', ja: '〜より〜のほうが好きです。', ex: 'I like tennis better than basketball.' },
      { frame: '___ is as popular as ___.', ja: '〜は〜と同じくらい人気です。', ex: 'Soccer is as popular as tennis.' },
    ],
  },
  {
    id: 'ramen-vacation', gid: 'g8', units: ['u0'],
    title: 'Sora’s Ramen Vacation', titleJa: 'ソラのラーメン春休み',
    blurb: 'After spring vacation, Sora tells his friends about his ramen experience. Did he go to a ramen shop? Actually, no!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'experience', ja: '経験、体験' }, lines: [
        { who: 'nar', en: 'The first day after spring vacation.', ja: '春休みのあとの、最初の日。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Sora, how was your spring vacation?', ja: 'ソラ、春休みはどうだった？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'sora', en: 'It was great! I had a new experience.', ja: '最高だったよ！新しい経験をしたんだ。', x: 63, y: 5, w: 35, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'ramen', ja: 'ラーメン' }, lines: [
        { who: 'sora', en: 'I ate ramen every day!', ja: '毎日ラーメンを食べたよ！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'Every day? Wow!', ja: '毎日？すごい！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'instant', ja: 'インスタントの、即席の' }, lines: [
        { who: 'lina', en: 'Did you go to a ramen shop?', ja: 'ラーメン屋さんに行ったの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'Actually, it was instant ramen.', ja: '実は、インスタントラーメンだったんだ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'noodle', ja: '麺、ヌードル' }, lines: [
        { who: 'nar', en: 'Spring vacation, at Sora’s home.', ja: '春休み、ソラの家で。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'I put hot water in the cup and waited three minutes.', ja: 'カップにお湯を入れて、3分待ったよ。', x: 36, y: 5, w: 34, tail: 'b' },
        { who: 'nar', en: 'Noodles for breakfast, lunch and dinner!', ja: '朝ごはんも昼ごはんも夕ごはんも、めん！', x: 72, y: 4, w: 26, tail: 'n' },
      ] },
      { id: 'p5', size: 'sq', peek: { en: 'same', ja: '同じ' }, lines: [
        { who: 'sora', en: 'By the way, did you eat ramen too?', ja: 'ところで、きみもラーメンを食べた？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'Yes! Lina and I went to the same ramen shop.', ja: 'うん！リナとわたしは、同じラーメン屋さんに行ったよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'actually', ja: '実は、実際は' }, lines: [
        { who: 'mmom', en: 'Sora, is my ramen the same as instant ramen?', ja: 'ソラ、うちのラーメンはインスタントラーメンと同じ？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'Not at all! Actually, it is much better!', ja: 'ぜんぜんちがう！実は、ずっとおいしいよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What did Sora eat every day in spring vacation?', ja: 'ソラは春休みに毎日何を食べた？', right: 'Instant ramen.', wrong: ['Sushi.', 'Hamburgers.', 'Fried rice.'] },
      { q: '“Did you go to a ramen shop?” “___, it was instant ramen.”', ja: '「実は、インスタントラーメンだったんだ。」', right: 'Actually', wrong: ['Same', 'Experience', 'Noodle'] },
      { q: 'Mei and Lina went to the ___ ramen shop.', ja: '「メイとリナは同じラーメン屋さんに行った。」', right: 'same', wrong: ['instant', 'actually', 'every'] },
      { q: '___, did you eat ramen too?', ja: '「ところで、きみもラーメンを食べた？」', right: 'By the way', wrong: ['Instant', 'Same', 'Every day'] },
      { q: 'Sora had a new ramen ___ at Mei’s mom’s shop.', ja: '「ソラはメイのお母さんのお店で、新しいラーメン体験をした。」', right: 'experience', wrong: ['actually', 'same', 'by the way'] },
    ],
    talk: [
      { frame: 'I ate ___ every day.', ja: '毎日〜を食べました。', ex: 'I ate instant noodles every day.' },
      { frame: 'Actually, ___.', ja: '実は、〜なんです。', ex: 'Actually, it was instant ramen.' },
      { frame: 'By the way, ___?', ja: 'ところで、〜？', ex: 'By the way, do you want to come with us?' },
    ],
  },
  {
    id: 'alien-club-day', gid: 'g7', units: ['u1'],
    title: 'Club Day for the Aliens!', titleJa: '宇宙人たちのクラブ見学！',
    blurb: 'Zib, Pip and Blorp are new at junior high. On Club Day they say who they are, what they like and which club to join.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'club', ja: 'クラブ、部活' }, lines: [
        { who: 'nar', en: 'Club Day at school. Three new students are here.', ja: 'クラブ見学の日。学校に3人の新しい生徒が来た。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'Hello! I am Sora. Are you a new student?', ja: 'こんにちは！ぼくはソラ。きみは新しい生徒？', x: 32, y: 5, w: 29, tail: 'b' },
        { who: 'zib', en: 'Yes, I am! Hello, everyone! Call me Zi.', ja: 'うん、そうだよ！みなさん、こんにちは！ぼくのことはジーって呼んで。', x: 63, y: 5, w: 34, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'Japanese', ja: '日本の、日本人' }, lines: [
        { who: 'lina', en: 'Are you Japanese, Pip?', ja: 'ピップは日本人？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'No, I am not. I am from Planet Zog!', ja: 'ううん、ちがうよ。ぼくはゾグ星から来たんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'rugby', ja: 'ラグビー' }, lines: [
        { who: 'sora', en: 'Do you like rugby, Blorp?', ja: 'ブロープ、ラグビーは好き？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'Yes, I do! I am a big fan of rugby!', ja: 'うん、好きだよ！ラグビーの大ファンなんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'anime', ja: 'アニメ' }, lines: [
        { who: 'zib', en: 'Do you like anime, Pip?', ja: 'ピップ、アニメは好き？', x: 3, y: 5, w: 27, tail: 'b' },
        { who: 'pip', en: 'No, I do not. I like comics. How about you, Mei?', ja: 'ううん、好きじゃないよ。まんがが好き。メイは？', x: 33, y: 5, w: 38, tail: 'b' },
        { who: 'mei', en: 'I love anime! I like comics, too.', ja: 'わたしはアニメが大好き！まんがも好きだよ。', x: 73, y: 5, w: 25, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'draw', ja: '（絵を）かく' }, lines: [
        { who: 'mei', en: 'Do you want to join the art club, Zib?', ja: 'ジブ、美術部に入りたい？', x: 3, y: 5, w: 30, tail: 'b' },
        { who: 'zib', en: 'Yes, I do! I want to draw UFOs!', ja: 'うん！UFOの絵をかきたいな！', x: 36, y: 5, w: 30, tail: 'b' },
        { who: 'lina', en: 'Great! Welcome to the art club.', ja: 'いいね！美術部へようこそ。', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'number', ja: '番号、数' }, lines: [
        { who: 'sora', en: 'Are you number one, Blorp?', ja: 'ブロープ、きみは1番？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'No, I am not. I am number one hundred!', ja: 'ううん、ちがうよ。ぼくは100番だよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'swimming', ja: '水泳' }, lines: [
        { who: 'lina', en: 'Do you like swimming, Zib?', ja: 'ジブ、水泳は好き？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'No, I do not. I am not a fish!', ja: 'ううん、好きじゃないよ。ぼくは魚じゃないもん！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'friend', ja: '友だち' }, lines: [
        { who: 'nar', en: 'Club Day is over.', ja: 'クラブ見学が終わった。', x: 3, y: 4, w: 24, tail: 'n' },
        { who: 'mei', en: 'We are friends now. Are you happy?', ja: 'わたしたちはもう友だちだね。うれしい？', x: 29, y: 5, w: 36, tail: 'b' },
        { who: 'zib', en: 'Yes, I am! Hello, everyone!', ja: 'うん、うれしいよ！みなさん、こんにちは！', x: 68, y: 5, w: 29, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Which club does Zib want to join?', ja: 'ジブはどの部に入りたい？', right: 'The art club.', wrong: ['The rugby club.', 'The swimming club.', 'The anime club.'] },
      { q: '“Are you a new student, Zib?” — “Yes, I ___.”', ja: '「きみは新しい生徒？」「うん、そうだよ。」', right: 'am', wrong: ['do', 'is', 'are'] },
      { q: '“Are you number one, Blorp?” — “No, I ___ not.”', ja: '「きみは1番？」「ううん、ちがうよ。」', right: 'am', wrong: ['are', 'is', 'be'] },
      { q: '“Do you like rugby, Blorp?” — “Yes, I ___.”', ja: '「ラグビーは好き？」「うん、好きだよ。」', right: 'do', wrong: ['am', 'are', 'is'] },
      { q: '“Do you like anime, Pip?” — “No, I do ___. I like comics.”', ja: '「アニメは好き？」「ううん、好きじゃない。まんがが好き。」', right: 'not', wrong: ['no', 'am', 'are'] },
    ],
    talk: [
      { frame: 'Are you ___? — Yes, I am. / No, I am not.', ja: '〜ですか。—はい、そうです。／いいえ、ちがいます。', ex: 'Are you a fan of rugby? No, I am not.' },
      { frame: 'Do you like ___? — Yes, I do. / No, I do not.', ja: '〜は好きですか。—はい、好きです。／いいえ、好きではありません。', ex: 'Do you like anime? Yes, I do.' },
      { frame: 'Call me ___. How about you?', ja: '〜と呼んでください。あなたは？', ex: 'Call me Sora. How about you?' },
    ],
  },
  {
    id: 'new-teacher-renji', gid: 'g7', units: ['u2'],
    title: 'Our New Teacher, Mr. Renji!', titleJa: 'ぼくらの新しい先生、レンジ先生！',
    blurb: 'Class 1 has a new teacher from Kerala, India. Is he Japanese? Can he play cricket? The class asks lots of questions!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'new', ja: '新しい' }, lines: [
        { who: 'nar', en: 'Class 1 has a new teacher today!', ja: '1組に、今日、新しい先生が来るよ！', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'Is he Japanese?', ja: 'その先生は日本人？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'mei', en: 'No, he is not. He is from India!', ja: 'ううん、ちがうよ。インド出身だよ！', x: 63, y: 5, w: 35, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'welcome', ja: 'ようこそ、歓迎する' }, lines: [
        { who: 'renji', en: 'Hello! I am Mr. Renji. Is she Lina?', ja: 'こんにちは！ぼくはレンジ先生です。彼女はリナさんですか？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'Yes, she is. Welcome, Mr. Renji!', ja: 'はい、そうです。ようこそ、レンジ先生！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'excuse', ja: 'すみません、失礼します' }, lines: [
        { who: 'renji', en: 'Excuse me. Is she Lina, too?', ja: 'すみません。彼女もリナさんですか？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'No, she is not. She is Mei!', ja: 'ううん、ちがうよ。彼女はメイだよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'China', ja: '中国' }, lines: [
        { who: 'nar', en: 'Mr. Renji is from Kerala, India.', ja: 'レンジ先生は、インドのケララ出身だよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'lina', en: 'Is Kerala in China?', ja: 'ケララは中国にあるの？', x: 34, y: 5, w: 30, tail: 'b' },
        { who: 'renji', en: 'No, it is not. It is in India!', ja: 'ううん、ちがうよ。インドにあるんだ！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'team', ja: 'チーム' }, lines: [
        { who: 'nar', en: 'Cricket is a team sport.', ja: 'クリケットはチームスポーツだよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'Can you play cricket?', ja: 'クリケットはできますか？', x: 34, y: 5, w: 30, tail: 'b' },
        { who: 'renji', en: 'Yes, I can! I am good at playing it.', ja: 'うん、できるよ！ぼくは得意なんだ。', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'food', ja: '食べ物' }, lines: [
        { who: 'lina', en: 'Can you make sushi?', ja: '寿司は作れますか？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'renji', en: 'No, I cannot. But I like food!', ja: 'ううん、作れないよ。でも食べ物は好きなんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'bird', ja: '鳥' }, lines: [
        { who: 'sora', en: 'Look! Is it a bird?', ja: '見て！あれは鳥かな？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'renji', en: 'Yes, it is! It is in Minecraft.', ja: 'そうだよ！マインクラフトにいるんだ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'cool', ja: 'かっこいい' }, lines: [
        { who: 'mei', en: 'Here you are, Mr. Renji!', ja: 'はい、どうぞ、レンジ先生！', x: 6, y: 5, w: 28, tail: 'b' },
        { who: 'renji', en: 'Thank you! I can play table tennis.', ja: 'ありがとう！ぼくは卓球ができるよ。', x: 36, y: 5, w: 30, tail: 'b' },
        { who: 'sora', en: 'You are very cool, Mr. Renji!', ja: 'レンジ先生、とってもかっこいい！', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Mr. Renji is from ___.', ja: '「レンジ先生は〜の出身です。」', right: 'India', wrong: ['China', 'America', 'Canada'] },
      { q: 'Is she Lina? — No, she ___ not. She is Mei.', ja: '「彼女はリナ？— いいえ、ちがいます。彼女はメイです。」', right: 'is', wrong: ['are', 'am', 'do'] },
      { q: 'Can you play cricket? — Yes, I ___.', ja: '「クリケットはできますか？— はい、できます。」', right: 'can', wrong: ['am', 'do', 'is'] },
      { q: 'Is it a bird? — Yes, it ___.', ja: '「それは鳥ですか？— はい、そうです。」', right: 'is', wrong: ['can', 'do', 'are'] },
      { q: 'Thank you. — You’re ___.', ja: '「ありがとう。— どういたしまして。」', right: 'welcome', wrong: ['here', 'some', 'very'] },
    ],
    talk: [
      { frame: 'Is he/she ___? — Yes, he/she is. / No, he/she is not.', ja: '彼／彼女は〜ですか？— はい、そうです。／いいえ、ちがいます。', ex: 'Is she a teacher? — Yes, she is.' },
      { frame: 'Can you ___? — Yes, I can. / No, I cannot.', ja: '〜できますか？— はい、できます。／いいえ、できません。', ex: 'Can you play table tennis? — Yes, I can.' },
      { frame: 'I am good at ___.', ja: 'わたしは〜が得意です。', ex: 'I am good at playing cricket.' },
    ],
  },
  {
    id: 'alien-school-tour', gid: 'g7', units: ['u3'],
    title: 'The Aliens Visit Our School!', titleJa: 'うちの学校に宇宙人がやってきた！',
    blurb: 'Zib, Pip and Blorp visit Mei, Sora and Lina’s school. What is the school symbol? Who is your favorite character? How do you come to school? By UFO!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'symbol', ja: 'シンボル、象徴' }, lines: [
        { who: 'nar', en: 'Three aliens visit our school today.', ja: '今日、3人の宇宙人がわたしたちの学校に来たよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'zib', en: 'What is this?', ja: 'これは何？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'lina', en: 'It is our school symbol. It is Mt. Tsukuba!', ja: 'わたしたちの学校のシンボルよ。筑波山だよ！', x: 63, y: 5, w: 34, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'hallway', ja: '廊下' }, lines: [
        { who: 'pip', en: 'What is this long room?', ja: 'この長い部屋は何？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'It is the hallway. Please walk here.', ja: '廊下だよ。ここでは歩いてね。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'character', ja: 'キャラクター、登場人物' }, lines: [
        { who: 'sora', en: 'Who is your favorite character, Blorp?', ja: 'ブロープ、いちばん好きなキャラクターはだれ？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'My favorite character is the school cat!', ja: 'ぼくの好きなキャラクターは学校のネコだよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'date', ja: '日付' }, lines: [
        { who: 'nar', en: 'Back in the classroom.', ja: '教室にもどったよ。', x: 3, y: 4, w: 24, tail: 'n' },
        { who: 'pip', en: 'What is the date today?', ja: '今日は何月何日？', x: 30, y: 5, w: 34, tail: 'b' },
        { who: 'mei', en: 'It is Friday, November sixth.', ja: '11月6日、金曜日だよ。', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'walk', ja: '歩く' }, lines: [
        { who: 'sora', en: 'How do you come to school, Mei?', ja: 'メイは、どうやって学校に来るの？', x: 3, y: 5, w: 30, tail: 'b' },
        { who: 'mei', en: 'I walk to school.', ja: 'わたしは歩いて学校に来るよ。', x: 36, y: 5, w: 28, tail: 'b' },
        { who: 'lina', en: 'I come to school by bus.', ja: 'わたしはバスで学校に来るよ。', x: 68, y: 5, w: 30, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'come', ja: '来る' }, lines: [
        { who: 'lina', en: 'How do you come to school, Zib?', ja: 'ジブは、どうやって学校に来るの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'I come to school by UFO!', ja: 'ぼくはUFOで学校に来るよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'practice', ja: '練習する' }, lines: [
        { who: 'sora', en: 'Do you practice after school, Blorp?', ja: 'ブロープ、放課後に練習してる？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'Yes, I do. I want to win the game!', ja: 'うん、してるよ。試合に勝ちたいんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'luck', ja: '幸運' }, lines: [
        { who: 'nar', en: 'The game is next week.', ja: '試合は来週だよ。', x: 3, y: 4, w: 24, tail: 'n' },
        { who: 'sora', en: 'Good luck, Blorp! We are here for you.', ja: 'がんばれ、ブロープ！ぼくたちがついてるよ。', x: 29, y: 5, w: 36, tail: 'b' },
        { who: 'blorp', en: 'Thank you! Your school is interesting!', ja: 'ありがとう！きみたちの学校はおもしろいね！', x: 68, y: 5, w: 29, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'How does Zib come to school?', ja: 'ジブはどうやって学校に来る？', right: 'By UFO.', wrong: ['By bus.', 'By car.', 'By bike.'] },
      { q: '“What is this?” — “___ is our school symbol.”', ja: '「これは何？」「それはわたしたちの学校のシンボルだよ。」', right: 'It', wrong: ['He', 'She', 'You'] },
      { q: '“Who is your favorite character?” — “My favorite character ___ the school cat.”', ja: '「いちばん好きなキャラクターはだれ？」「ぼくの好きなキャラクターは学校のネコだよ。」', right: 'is', wrong: ['am', 'are', 'do'] },
      { q: '“How do you come to school?” — “I ___ to school.”', ja: '「どうやって学校に来るの？」「歩いて学校に来るよ。」', right: 'walk', wrong: ['walks', 'walking', 'to walk'] },
      { q: '“What is the date today?” — “It is November ___.”', ja: '「今日は何日？」「11月6日だよ。」', right: 'sixth', wrong: ['six', 'sixty', 'sixteen'] },
    ],
    talk: [
      { frame: 'What is ___? — It is ___.', ja: '〜は何ですか。—それは〜です。', ex: 'What is this? — It is our school symbol.' },
      { frame: 'Who is your favorite ___? — My favorite ___ is ___.', ja: 'いちばん好きな〜はだれですか。—わたしの好きな〜は…です。', ex: 'Who is your favorite character? — My favorite character is the cat.' },
      { frame: 'How do you come to school? — I ___ to school.', ja: 'どうやって学校に来ますか。—わたしは〜して学校に来ます。', ex: 'How do you come to school? — I walk to school.' },
    ],
  },
  {
    id: 'alien-nz-trip', gid: 'g7', units: ['u4'],
    title: 'The Aliens Visit New Zealand!', titleJa: '宇宙人がニュージーランドにやってきた！',
    blurb: 'Zib, Pip and Blorp take Mei, Sora and Lina to New Zealand by UFO. How many puppies do you have? What time is it? What sports do you play? Look at the sheep!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'sheep', ja: '羊' }, lines: [
        { who: 'nar', en: 'The aliens take us to New Zealand by UFO.', ja: '宇宙人たちが、UFOでわたしたちをニュージーランドへ連れて行くよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Look at the sheep!', ja: '羊を見て！', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'zib', en: 'Wow! So many sheep!', ja: 'わあ！すごくたくさんの羊！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'puppy', ja: '子犬' }, lines: [
        { who: 'sora', en: 'How many puppies do you have, Zib?', ja: 'ジブは、子犬を何びきかっているの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'I have three puppies on Planet Zog!', ja: 'ぼくの星には子犬が3びきいるよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'a lot of', ja: 'たくさんの' }, lines: [
        { who: 'lina', en: 'How many sheep do you have, Blorp?', ja: 'ブロープは、羊を何びきかっているの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'I have a lot of sheep! One hundred!', ja: '羊はたくさんいるよ！100ぴきだよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'noon', ja: '正午' }, lines: [
        { who: 'nar', en: 'It is noon in New Zealand.', ja: 'ニュージーランドはお昼の12時だよ。', x: 3, y: 4, w: 24, tail: 'n' },
        { who: 'pip', en: 'What time is it?', ja: '今、何時？', x: 30, y: 5, w: 34, tail: 'b' },
        { who: 'mei', en: 'It is twelve o’clock. It is noon!', ja: '12時だよ。お昼だね！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'sport', ja: 'スポーツ' }, lines: [
        { who: 'zib', en: 'What sports do you play, Sora?', ja: 'ソラは、どんなスポーツをするの？', x: 3, y: 5, w: 30, tail: 'b' },
        { who: 'sora', en: 'I play basketball and soccer.', ja: 'バスケットボールとサッカーをするよ。', x: 36, y: 5, w: 30, tail: 'b' },
        { who: 'blorp', en: 'I play rugby!', ja: 'ぼくはラグビーをするよ！', x: 68, y: 5, w: 30, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'turn', ja: '曲がる' }, lines: [
        { who: 'mei', en: 'Look at the front! Please turn right!', ja: '前を見て！右に曲がってね！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Do not worry! I am a good pilot!', ja: '心配しないで！ぼくは上手なパイロットだよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'nervous', ja: '緊張して' }, lines: [
        { who: 'pip', en: 'Look at the kiwi! I am nervous.', ja: 'キウイを見て！ぼく、緊張するよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'Do not worry, Pip. It is a nice bird!', ja: '心配しないで、ピップ。やさしい鳥だよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'someday', ja: 'いつか' }, lines: [
        { who: 'nar', en: 'It is five p.m. Time to go home.', ja: '午後5時だよ。帰る時間だね。', x: 3, y: 4, w: 25, tail: 'n' },
        { who: 'zib', en: 'I really enjoy myself here!', ja: 'ここ、本当に楽しいよ！', x: 30, y: 5, w: 33, tail: 'b' },
        { who: 'mei', en: 'Sounds great! Let’s visit again someday!', ja: 'いいね！いつかまた来ようよ！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'How many puppies does Zib have?', ja: 'ジブは子犬を何びきかっている？', right: 'Three.', wrong: ['One.', 'Two.', 'Ten.'] },
      { q: '“How ___ sheep do you have?” — “I have one hundred sheep.”', ja: '「羊は何びきいますか。」「100ぴきいます。」', right: 'many', wrong: ['much', 'long', 'old'] },
      { q: '“What time is it?” — “It is twelve ___.”', ja: '「今、何時ですか。」「12時です。」', right: 'o’clock', wrong: ['clock', 'clocks', 'a clock'] },
      { q: '“What sports do you play?” — “I ___ basketball and soccer.”', ja: '「どんなスポーツをしますか。」「バスケットボールとサッカーをします。」', right: 'play', wrong: ['plays', 'playing', 'to play'] },
      { q: '“Look at the front! Please ___ right.”', ja: '「前を見て！右に曲がってください。」', right: 'turn', wrong: ['turns', 'turned', 'turning'] },
    ],
    talk: [
      { frame: 'How many ___ do you have? — I have ___ ___.', ja: '〜を何こ（何ひき）持っていますか。—わたしは…の〜を持っています。', ex: 'How many puppies do you have? — I have three puppies.' },
      { frame: 'What time is it? — It is ___ o’clock.', ja: '何時ですか。—〜時です。', ex: 'What time is it? — It is twelve o’clock.' },
      { frame: 'What sports do you play? — I play ___ and ___.', ja: 'どんなスポーツをしますか。—わたしは〜と…をします。', ex: 'What sports do you play? — I play basketball and soccer.' },
    ],
  },
  {
    id: 'alien-hawaii-trip', gid: 'g7', units: ['u5'],
    title: 'Zib’s Brother in Hawaii', titleJa: 'ジブのお兄さんはハワイにいる！',
    blurb: 'Zib’s brother lives in Hawaii. Does he write a blog? Does he surf? Does he swim with dolphins? Yes, he does. No, he does not. Mei, Sora and Lina visit him by UFO with Zib, Pip and Blorp!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'brother', ja: '兄・弟' }, lines: [
        { who: 'nar', en: 'Zib’s brother lives in Hawaii. We visit him by UFO.', ja: 'ジブのお兄さんはハワイに住んでいるよ。UFOで会いに行くよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Zib, how old is your brother?', ja: 'ジブ、お兄さんは何才なの？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'zib', en: 'He is three hundred years old!', ja: '300才だよ！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'guide', ja: 'ガイド' }, lines: [
        { who: 'sora', en: 'Does he work here, Zib?', ja: 'ジブ、お兄さんはここで働いているの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Yes, he does. He is a tour guide!', ja: 'うん、そうだよ。ツアーガイドなんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'blog', ja: 'ブログ' }, lines: [
        { who: 'lina', en: 'Does he write a blog?', ja: 'お兄さんはブログを書いているの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Yes, he does. He writes about nature.', ja: 'うん、書いているよ。自然のことを書くんだ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'surf', ja: 'サーフィンをする' }, lines: [
        { who: 'nar', en: 'Look! He is in the sea!', ja: '見て！お兄さんは海にいるよ！', x: 3, y: 4, w: 24, tail: 'n' },
        { who: 'mei', en: 'Does he surf, Zib?', ja: 'お兄さんはサーフィンをするの？', x: 30, y: 5, w: 30, tail: 'b' },
        { who: 'zib', en: 'Yes, he does. He surfs on the weekend!', ja: 'うん、するよ。週末にサーフィンをするんだ！', x: 62, y: 5, w: 36, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'dolphin', ja: 'イルカ' }, lines: [
        { who: 'pip', en: 'Does he swim with dolphins?', ja: 'お兄さんはイルカと泳ぐの？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'zib', en: 'No, he does not. He surfs with them!', ja: 'ううん、泳がないよ。いっしょにサーフィンをするんだ！', x: 36, y: 5, w: 31, tail: 'b' },
        { who: 'blorp', en: 'The dolphins are friendly!', ja: 'イルカはフレンドリーだね！', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'cafe', ja: 'カフェ' }, lines: [
        { who: 'sora', en: 'Does he know a popular cafe, Zib?', ja: 'お兄さんは人気のカフェを知っているの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Yes, he does. The owner is his friend!', ja: 'うん、知っているよ。オーナーは友だちなんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'patty', ja: 'パティ' }, lines: [
        { who: 'pip', en: 'Does Blorp like fried eggs?', ja: 'ブロープは目玉焼きが好きなの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'Yes, I do! Ten eggs on top of the patty!', ja: 'うん、好きだよ！パティの上に卵10こ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'wonderful', ja: 'すばらしい' }, lines: [
        { who: 'nar', en: 'It is evening. Zib’s brother writes a new blog.', ja: '夕方だよ。お兄さんは新しいブログを書くよ。', x: 3, y: 4, w: 25, tail: 'n' },
        { who: 'zib', en: 'He does not miss Zog. He enjoys surfing!', ja: 'ゾグ星のことは恋しくないんだ。サーフィンを楽しんでいるよ！', x: 30, y: 5, w: 33, tail: 'b' },
        { who: 'mei', en: 'What a wonderful life!', ja: 'なんてすてきな生活なの！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'How old is Zib’s brother?', ja: 'ジブのお兄さんは何才？', right: 'Three hundred.', wrong: ['Thirty.', 'Three.', 'Thirteen.'] },
      { q: 'Zib’s brother ___ in Hawaii.', ja: 'ジブのお兄さんはハワイに住んでいる。', right: 'lives', wrong: ['live', 'lived', 'to live'] },
      { q: '“Does he write a blog?” — “Yes, he ___.”', ja: '「彼はブログを書いていますか。」「はい、書いています。」', right: 'does', wrong: ['do', 'is', 'are'] },
      { q: '“He does not ___ with dolphins. He surfs with them.”', ja: '「彼はイルカと泳がない。いっしょにサーフィンをする。」', right: 'swim', wrong: ['swims', 'to swim', 'swimming'] },
      { q: 'Ten fried eggs are ___ the patty.', ja: '10この目玉焼きがパティの上にのっている。', right: 'on top of', wrong: ['under', 'between', 'from'] },
    ],
    talk: [
      { frame: 'My brother ___ in ___. He ___ ___.', ja: 'わたしの兄（弟）は〜に住んでいます。彼は…。', ex: 'My brother lives in Hawaii. He works there.' },
      { frame: 'Does he ___? — Yes, he does. / No, he does not.', ja: '彼は〜しますか。—はい、します。／いいえ、しません。', ex: 'Does he write a blog? — Yes, he does.' },
      { frame: 'He does not ___. He ___.', ja: '彼は〜しません。彼は…します。', ex: 'He does not swim with dolphins. He surfs with them.' },
    ],
  },
  {
    id: 'alien-rakugo-show', gid: 'g7', units: ['u6'],
    title: 'A Rakugo Show from the U.K.', titleJa: 'イギリスから来た落語家',
    blurb: 'A performer from the U.K. does rakugo with a fan and a towel. Whose cushion is this? It is mine! Which do you like, the fan or the towel? Do you know her? Mei, Sora and Lina see the show with Zib, Pip and Blorp!',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'performer', ja: '演者' }, lines: [
        { who: 'nar', en: 'A rakugo show! The performer is from the U.K.', ja: '落語のショーだよ！演者はイギリスから来たよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'Do you know her, Mei?', ja: 'メイ、彼女のことを知ってる？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'mei', en: 'Yes, I do. I see her on TV!', ja: 'うん、知ってるよ。テレビで見るよ！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'ticket', ja: 'チケット' }, lines: [
        { who: 'pip', en: 'Whose ticket is this?', ja: 'これはだれのチケット？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'It is mine. Thank you, Pip!', ja: 'わたしのよ。ありがとう、ピップ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'cushion', ja: 'クッション' }, lines: [
        { who: 'mei', en: 'Whose cushion is this, Blorp?', ja: 'ブロープ、これはだれのクッション？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'It is mine!', ja: 'ぼくのだよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'show', ja: 'ショー' }, lines: [
        { who: 'nar', en: 'One minute to the show! Blorp is on the cushion!', ja: 'ショーまであと1分！ブロープがクッションの上にいるよ！', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'zib', en: 'Blorp, it is not yours. It is hers!', ja: 'ブロープ、きみのじゃないよ。彼女のだよ！', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'blorp', en: 'Oh! Sorry!', ja: 'あっ！ごめんなさい！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'prop', ja: '小道具' }, lines: [
        { who: 'nar', en: 'She uses a fan as a prop.', ja: '彼女は小道具に扇子を使うよ。', x: 3, y: 4, w: 25, tail: 'n' },
        { who: 'sora', en: 'The fan is a cup now!', ja: '扇子が今、カップになったよ！', x: 30, y: 5, w: 30, tail: 'b' },
        { who: 'mei', en: 'She drinks tea with it!', ja: '扇子でお茶を飲んでいるよ！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'towel', ja: 'タオル' }, lines: [
        { who: 'zib', en: 'Which do you like, the fan or the towel?', ja: '扇子とタオル、どっちが好き？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'I like the towel!', ja: 'ぼくはタオルが好き！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'role', ja: '役' }, lines: [
        { who: 'pip', en: 'Look at him! Do you know him, Lina?', ja: '見て！彼を知ってる、リナ？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'Yes, I do. It is a samurai role!', ja: 'うん、知ってるよ。侍の役だよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'history', ja: '歴史' }, lines: [
        { who: 'nar', en: 'The show is over. Everyone says thanks to her.', ja: 'ショーは終わり。みんな彼女にありがとうを言うよ。', x: 3, y: 4, w: 25, tail: 'n' },
        { who: 'mei', en: 'Rakugo has a long history. I like it!', ja: '落語は長い歴史があるね。大好き！', x: 30, y: 5, w: 33, tail: 'b' },
        { who: 'blorp', en: 'She likes us, and we like her!', ja: '彼女はぼくたちが好き、ぼくたちも彼女が好き！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What does the performer use as a prop?', ja: '演者は小道具に何を使いますか。', right: 'A fan.', wrong: ['A pen.', 'A bag.', 'A bike.'] },
      { q: '“Do you know ___?” — “Yes, I do. She is from the U.K.”', ja: '「彼女を知っていますか。」「はい、知っています。」', right: 'her', wrong: ['she', 'hers', 'I'] },
      { q: '“Whose cushion is this?” — “It is ___.”', ja: '「これはだれのクッションですか。」「ぼくのです。」', right: 'mine', wrong: ['me', 'my', 'I'] },
      { q: '“Which do you like, the fan or the towel?” — “I ___ the fan.”', ja: '「扇子とタオル、どちらが好きですか。」「扇子が好きです。」', right: 'like', wrong: ['likes', 'am', 'is'] },
      { q: 'A rakugo performer sits on a ___.', ja: '落語家は（　）の上にすわります。', right: 'cushion', wrong: ['ticket', 'towel', 'fan'] },
    ],
    talk: [
      { frame: 'Do you know ___? — Yes, I do. / No, I do not.', ja: '〜を知っていますか。—はい、知っています。／いいえ、知りません。', ex: 'Do you know her? — Yes, I do.' },
      { frame: 'Whose ___ is this? — It is ___.', ja: 'これはだれの〜ですか。—〜のです。', ex: 'Whose towel is this? — It is mine.' },
      { frame: 'Which do you like, ___ or ___? — I like ___.', ja: '〜と〜、どちらが好きですか。—〜が好きです。', ex: 'Which do you like, the fan or the towel? — I like the fan.' },
    ],
  },
  {
    id: 'alien-think-globally', gid: 'g7', units: ['u8'],
    title: 'Think Globally, Act Locally!', titleJa: '地球規模で考え、足元から行動しよう！',
    blurb: 'Mei’s cousin is a volunteer in Kenya, Africa. The children need a well. What do you want to do? I want to reduce waste! Mei, Sora and Lina act locally with Zib, Pip and Blorp.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'Africa', ja: 'アフリカ' }, lines: [
        { who: 'nar', en: 'Think globally, act locally! Mei has a photo from Kenya.', ja: '地球規模で考え、足元から行動しよう！メイはケニアの写真を持っているよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'My cousin is a volunteer in Kenya, Africa.', ja: 'わたしのいとこはアフリカのケニアでボランティアをしているの。', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'zib', en: 'Wow! We want to see Kenya!', ja: 'わあ！ケニアを見たいな！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'village', ja: '村' }, lines: [
        { who: 'lina', en: 'The children are happy!', ja: '子どもたちは幸せそう！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'But the river is far from the village.', ja: 'でも川は村から遠いの。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'well', ja: '井戸' }, lines: [
        { who: 'sora', en: 'What do the children need?', ja: '子どもたちは何が必要なの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'They need a well to get water.', ja: '水をえるために井戸が必要なの。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'waste', ja: 'ごみ' }, lines: [
        { who: 'nar', en: 'Kenya is far. But we can act locally, at school!', ja: 'ケニアは遠いよ。でもわたしたちは学校で行動できるよ！', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'lina', en: 'What do you want to do, Mei?', ja: 'メイ、何がしたい？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'mei', en: 'I want to reduce plastic waste!', ja: 'プラスチックごみを減らしたい！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'reusable', ja: '再利用できる' }, lines: [
        { who: 'nar', en: 'The group tries to reduce plastic.', ja: 'グループはプラスチックを減らそうとするよ。', x: 3, y: 4, w: 25, tail: 'n' },
        { who: 'lina', en: 'I use a reusable bag. Try a paper straw!', ja: 'わたしは再利用できるバッグを使うよ。紙のストローを試してみて！', x: 30, y: 5, w: 33, tail: 'b' },
        { who: 'pip', en: 'A paper straw? I want to try it!', ja: '紙のストロー？試してみたい！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'collect', ja: '集める' }, lines: [
        { who: 'sora', en: 'We collect plastic bottles.', ja: 'ぼくたちはペットボトルを集めるよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Of course! We do our best!', ja: 'もちろん！ベストをつくすよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'curry', ja: 'カレー' }, lines: [
        { who: 'mei', en: 'What do you want to do, Blorp?', ja: 'ブロープ、何がしたい？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'I eat the curry. No waste!', ja: 'カレーを食べるよ。ごみはなし！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'children', ja: '子どもたち' }, lines: [
        { who: 'nar', en: 'A new photo from Kenya! The village has a well now.', ja: 'ケニアから新しい写真！村に井戸ができたよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'The children look happy now!', ja: '子どもたちは今、うれしそう！', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'zib', en: 'We want to help for a long time!', ja: 'ぼくたちは長い間、助けたいな！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What is Mei’s cousin in Kenya?', ja: 'ケニアにいるメイのいとこは何をしていますか。', right: 'A volunteer.', wrong: ['A teacher.', 'A pilot.', 'A farmer.'] },
      { q: 'I want ___ help the children.', ja: '私は子どもたちを助けたいです。', right: 'to', wrong: ['at', 'of', 'in'] },
      { q: '“What do you want to do?” — “I ___ to collect bottles.”', ja: '「何がしたいですか。」「ペットボトルを集めたいです。」', right: 'want', wrong: ['wants', 'am', 'is'] },
      { q: 'The children ___ happy.', ja: '子どもたちはうれしそうです。', right: 'look', wrong: ['looks', 'looking', 'to look'] },
      { q: 'A ___ gives people water in a village.', ja: '（　）は村の人々に水をあたえます。', right: 'well', wrong: ['straw', 'pie', 'bean'] },
    ],
    talk: [
      { frame: 'What do you want to ___? — I want to ___.', ja: '何を〜したいですか。—〜したいです。', ex: 'What do you want to do? — I want to collect bottles.' },
      { frame: 'I want to ___. / I try to ___.', ja: '〜したいです。／〜しようとします。', ex: 'I try to reduce plastic.' },
      { frame: 'The ___ look ___.', ja: '〜は…に見えます。', ex: 'The children look happy.' },
    ],
  },
  {
    id: 'alien-winter-vacation', gid: 'g7', units: ['u9'],
    title: 'The Aliens’ Winter Vacation', titleJa: 'エイリアンたちの冬休み',
    blurb: 'Winter vacation is over! Did you go snowboarding? Did you eat rice cake? Did you write a wish? Yes, I did. No, I did not. Mei, Sora and Lina talk about their vacation with Zib, Pip and Blorp.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'vacation', ja: '休み' }, lines: [
        { who: 'nar', en: 'School starts again! Everyone talks about winter vacation.', ja: 'また学校が始まったよ！みんな冬休みの話をしているよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Sora, did you have a good vacation?', ja: 'ソラ、いい休みだった？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'sora', en: 'Yes, I did. I went to the mountains!', ja: 'うん、よかったよ。山に行ったんだ！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'snowboarding', ja: 'スノーボード' }, lines: [
        { who: 'lina', en: 'Did you go snowboarding?', ja: 'スノーボードをしたの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'Yes, I did. I had a great time!', ja: 'うん、したよ。すごく楽しかった！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'grandparent', ja: '祖父母' }, lines: [
        { who: 'sora', en: 'Lina, did you stay at home?', ja: 'リナは家にいたの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'lina', en: 'No, I did not. I stayed with my grandparents.', ja: 'ううん。祖父母の家に泊まったよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'traditional', ja: '伝統的な' }, lines: [
        { who: 'nar', en: 'New Year’s Day at the grandparents’ house.', ja: '元日。おじいちゃんとおばあちゃんの家で。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Lina, did you eat special food?', ja: 'リナ、特別な食べ物を食べた？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'lina', en: 'Yes, I did. We ate traditional food!', ja: 'うん、食べたよ。伝統的な食べ物を食べたの！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'fortune slip', ja: 'おみくじ' }, lines: [
        { who: 'nar', en: 'On New Year’s Day, Mei went to a shrine.', ja: '元日に、メイは神社に行ったよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'Mei, did you get a fortune slip?', ja: 'メイ、おみくじを引いた？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'mei', en: 'Yes, I did! It was a good one!', ja: 'うん、引いたよ！いいおみくじだったよ！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'rice cake', ja: 'おもち' }, lines: [
        { who: 'sora', en: 'Pip, did you eat rice cake?', ja: 'ピップ、おもちを食べた？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'No, I did not. Blorp ate fifty!', ja: 'ううん、食べてないよ。ブロープが50こ食べたんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'wish', ja: '願い' }, lines: [
        { who: 'mei', en: 'Zib, did you write a wish?', ja: 'ジブ、願いごとを書いた？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Yes, I did. I wrote it on a wooden board!', ja: 'うん、書いたよ。木の板に書いたんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'future', ja: '未来' }, lines: [
        { who: 'mei', en: 'Did you all have a good time?', ja: 'みんな、楽しく過ごせた？', x: 3, y: 5, w: 28, tail: 'b' },
        { who: 'zib', en: 'Yes, we did! A new year starts!', ja: 'うん、過ごせたよ！新しい年が始まるね！', x: 33, y: 5, w: 31, tail: 'b' },
        { who: 'lina', en: 'How nice! Our future is great!', ja: 'すてき！わたしたちの未来は最高だね！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Who ate fifty rice cakes?', ja: 'おもちを50こ食べたのはだれ？', right: 'Blorp', wrong: ['Pip', 'Zib', 'Mei'] },
      { q: 'Lina ___ with her grandparents.', ja: 'リナは祖父母の家に泊まった。', right: 'stayed', wrong: ['stay', 'stays', 'staying'] },
      { q: 'Sora ___ to the mountains.', ja: 'ソラは山に行った。', right: 'went', wrong: ['go', 'goes', 'going'] },
      { q: '“Did you get a fortune slip?” — “Yes, I ___.”', ja: '「おみくじを引きましたか。」「はい、引きました。」', right: 'did', wrong: ['do', 'am', 'was'] },
      { q: 'Zib wrote his wish on a ___ board.', ja: 'ジブは木の板に願いごとを書いた。', right: 'wooden', wrong: ['fast', 'big', 'sad'] },
    ],
    talk: [
      { frame: 'I ___ on winter vacation.', ja: '冬休みに〜しました。', ex: 'I went to the mountains. I had a great time.' },
      { frame: 'Did you ___? — Yes, I did. / No, I did not.', ja: '〜しましたか。—はい、しました。／いいえ、しませんでした。', ex: 'Did you eat rice cake? — Yes, I did.' },
      { frame: 'I ___ on New Year’s Day. It was ___.', ja: '元日に〜しました。それは…でした。', ex: 'I ate rice cake on New Year’s Day. It was special.' },
    ],
  },
  {
    id: 'alien-memory-album', gid: 'g7', units: ['u10'],
    title: 'The Aliens’ Memory Album', titleJa: 'エイリアンたちの思い出アルバム',
    blurb: 'Were you nervous? Yes, I was. No, I was not. Zib, Pip and Blorp look at the memory album with Mei, Sora and Lina: a chorus contest, a camping trip and a hot spring. Was/were, was/were + verb-ing, and There is/are.',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'album', ja: 'アルバム' }, lines: [
        { who: 'nar', en: 'It is December. Mei has a memory album.', ja: '12月だよ。メイが思い出のアルバムを持ってきたよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'mei', en: 'Look! This is our memory album.', ja: '見て！これはわたしたちの思い出アルバムだよ。', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'sora', en: 'Hey, let’s look at our best memories!', ja: 'ねえ、いちばんの思い出を見よう！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'mistake', ja: 'まちがい' }, lines: [
        { who: 'mei', en: 'Sora, were you nervous at the chorus contest?', ja: 'ソラ、合唱コンクールで緊張した？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'Yes, I was. I made a mistake at first!', ja: 'うん、緊張したよ。最初にミスしたんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'contest', ja: 'コンテスト' }, lines: [
        { who: 'lina', en: 'Blorp, were you at the contest?', ja: 'ブロープ、コンテストにいた？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'No, I was not. I was eating ramen!', ja: 'ううん、いなかったよ。ラーメンを食べてたんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'trip', ja: '旅行' }, lines: [
        { who: 'nar', en: 'Page two: our camping trip. There are three tents.', ja: '2ページ目：キャンプ旅行。テントが3つあるよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'sora', en: 'Zib, is there a UFO near here?', ja: 'ジブ、この近くにUFOはある？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'zib', en: 'No, there is not! Look at the tents!', ja: 'ううん、ないよ！テントを見て！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'tent', ja: 'テント' }, lines: [
        { who: 'nar', en: 'At the campground, everyone set up the tents.', ja: 'キャンプ場で、みんなでテントを立てたよ。', x: 3, y: 4, w: 27, tail: 'n' },
        { who: 'lina', en: 'Sora, were you setting up the tent?', ja: 'ソラ、テントを立てていたの？', x: 32, y: 5, w: 28, tail: 'b' },
        { who: 'sora', en: 'Yes, I was! Zib was helping me.', ja: 'うん、そうだよ！ジブが手伝ってくれてた。', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'campfire', ja: 'たき火' }, lines: [
        { who: 'mei', en: 'Blorp, were you cooking at the campfire?', ja: 'ブロープ、たき火で料理してたの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'Yes, I was! I was cooking hot curry!', ja: 'うん、してたよ！辛いカレーを作ってたんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'hot spring', ja: '温泉' }, lines: [
        { who: 'sora', en: 'Pip, were you bored at the campground?', ja: 'ピップ、キャンプ場でたいくつだった？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'No, I was not! There is a hot spring!', ja: 'ううん、たいくつじゃなかったよ！温泉があるもん！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'memory', ja: '思い出' }, lines: [
        { who: 'mei', en: 'These are our best memories!', ja: 'これがわたしたちの最高の思い出だね！', x: 3, y: 5, w: 28, tail: 'b' },
        { who: 'pip', en: 'Hey, is there a page for next year?', ja: 'ねえ、来年のページはあるの？', x: 34, y: 5, w: 31, tail: 'b' },
        { who: 'lina', en: 'Yes, there is! Let’s make new memories!', ja: 'あるよ！新しい思い出を作ろう！', x: 66, y: 5, w: 31, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Who was eating ramen at the chorus contest?', ja: '合唱コンクールのとき、ラーメンを食べていたのはだれ？', right: 'Blorp', wrong: ['Zib', 'Pip', 'Mei'] },
      { q: '“Were you nervous?” — “Yes, I ___.”', ja: '「緊張しましたか。」「はい、しました。」', right: 'was', wrong: ['do', 'did', 'are'] },
      { q: 'Last night, Blorp ___ curry at the campfire.', ja: '昨夜、ブロープはたき火でカレーを作っていた。', right: 'was cooking', wrong: ['cooking', 'were cooking', 'cooks'] },
      { q: '“Is there a hot spring near the campground?” — “Yes, there ___.”', ja: '「キャンプ場の近くに温泉はありますか。」「はい、あります。」', right: 'is', wrong: ['are', 'do', 'am'] },
      { q: 'Sora set up the ___ with Zib.', ja: 'ソラはジブといっしょにテントを立てた。', right: 'tent', wrong: ['bird', 'song', 'dog'] },
    ],
    talk: [
      { frame: 'Were you ___? — Yes, I was. / No, I was not.', ja: '〜でしたか。—はい、そうでした。／いいえ、ちがいました。', ex: 'Were you nervous? — Yes, I was.' },
      { frame: 'I was ___ing.', ja: 'わたしは〜していました。', ex: 'I was singing in the chorus contest.' },
      { frame: 'Is there a ___ near your house? — Yes, there is. / No, there is not.', ja: 'あなたの家の近くに〜はありますか。—はい、あります。／いいえ、ありません。', ex: 'Is there a park near your house? — Yes, there is.' },
    ],
  },
  {
    id: 'alien-pop-culture', gid: 'g9', units: ['u1'],
    title: 'Aliens Love Japanese Anime!', titleJa: '宇宙人も日本のアニメが大好き！',
    blurb: 'Zib, Pip and Blorp come to Culture Day. Have they ever watched anime? What is special about Japanese pop culture?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'foreigner', ja: '外国人' }, lines: [
        { who: 'nar', en: 'Culture Day! The aliens are foreigners in Japan.', ja: '文化の日！宇宙人たちは日本では外国人です。', x: 3, y: 4, w: 28, tail: 'n' },
        { who: 'sora', en: 'Zib, have you ever watched Japanese anime?', ja: 'ジブ、日本のアニメを見たことある？', x: 34, y: 5, w: 33, tail: 'b' },
        { who: 'zib', en: 'Yes, I have. I have watched it twice!', ja: 'うん、あるよ。2回見たよ！', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'never', ja: '一度も〜ない' }, lines: [
        { who: 'mei', en: 'Pip, have you ever watched anime?', ja: 'ピップ、アニメを見たことある？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'No, I have not. I have never watched it.', ja: 'ううん、ないよ。一度も見たことがないんだ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'adventure', ja: '冒険' }, lines: [
        { who: 'sora', en: 'Zib, have you ever been to an anime event?', ja: 'ジブ、アニメのイベントに行ったことある？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'No, I have not. It is an adventure!', ja: 'ううん、ないよ。冒険だね！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'fashion', ja: 'ファッション' }, lines: [
        { who: 'nar', en: 'An anime event! Pip has never been to one.', ja: 'アニメイベント！ピップは行ったことがありません。', x: 3, y: 4, w: 22, tail: 'n' },
        { who: 'mei', en: 'Look! There are many genres here!', ja: '見て！ここにはいろいろなジャンルがあるよ！', x: 26, y: 5, w: 36, tail: 'b' },
        { who: 'blorp', en: 'I have been to three events! Look at my fashion!', ja: '3回行ったことがあるよ！ぼくのファッションを見て！', x: 64, y: 5, w: 34, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'scroll', ja: '巻物' }, lines: [
        { who: 'nar', en: 'At the museum.', ja: '美術館で。', x: 3, y: 4, w: 19, tail: 'n' },
        { who: 'mei', en: 'It is said that the roots of anime are old picture scrolls.', ja: 'アニメのルーツは、昔の絵巻物だと言われているよ。', x: 24, y: 5, w: 40, tail: 'b' },
        { who: 'pip', en: 'Wow! This scroll is so long!', ja: 'わあ！この巻物、すごく長い！', x: 68, y: 6, w: 30, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'drawing', ja: '絵、描くこと' }, lines: [
        { who: 'lina', en: 'Animation is made from many drawings.', ja: 'アニメは、たくさんの絵でできているよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'I have drawn one hundred pictures!', ja: 'ぼくは100まい絵をかいたよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'pop', ja: 'ポップ、大衆的な' }, lines: [
        { who: 'mei', en: 'What makes you happy, Blorp?', ja: 'ブロープ、何がきみを幸せにする？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'Anime songs make me happy!', ja: 'アニメの歌がぼくを幸せにするよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'global', ja: '世界的な' }, lines: [
        { who: 'lina', en: 'What did you learn from the story?', ja: 'お話から何を学んだ？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'zib', en: 'Japanese pop culture is special. It is global!', ja: '日本のポップカルチャーは特別だね。世界的だよ！', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'blorp', en: 'Zog needs anime, too!', ja: 'ゾグにもアニメが必要だよ！', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What is said about the roots of anime?', ja: 'アニメのルーツについて、何と言われている？', right: 'They are old picture scrolls.', wrong: ['They are new video games.', 'They are school bags.', 'They are ramen shops.'] },
      { q: 'I have ___ Japanese anime twice.', ja: '「わたしは日本のアニメを2回見たことがあります。」', right: 'watched', wrong: ['watch', 'watching', 'watches'] },
      { q: 'Have you ever ___ to an anime event?', ja: '「アニメのイベントに行ったことがありますか？」', right: 'been', wrong: ['be', 'was', 'being'] },
      { q: 'Have you ever been to an anime event? — No, I have ___.', ja: '「いいえ、ありません。」', right: 'not', wrong: ['did', 'am', 'do'] },
      { q: 'Anime songs ___ me happy.', ja: '「アニメの歌はわたしを幸せにします。」', right: 'make', wrong: ['makes', 'to make', 'are'] },
    ],
    talk: [
      { frame: 'I have ___ twice.', ja: 'わたしは〜を2回したことがあります。', ex: 'I have watched Japanese anime twice.' },
      { frame: 'Have you ever been to ___?', ja: '〜に行ったことがありますか？', ex: 'Have you ever been to an anime event?' },
      { frame: '___ make me happy.', ja: '〜はわたしを幸せにします。', ex: 'Anime songs make me happy.' },
    ],
  },
  {
    id: 'alien-fashion-show', gid: 'g9', units: ['u2'],
    title: 'The Aliens’ Fashion Show!', titleJa: '宇宙人のファッションショー！',
    blurb: 'The school fashion show is tomorrow! Have Zib, Pip and Blorp chosen their clothes yet? How do you choose your clothes?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'clothing', ja: '衣服' }, lines: [
        { who: 'nar', en: 'Fashion show tomorrow! The aliens need new clothing.', ja: 'ファッションショーは明日！宇宙人たちは新しい服が必要です。', x: 3, y: 4, w: 29, tail: 'n' },
        { who: 'lina', en: 'Zib, have you chosen your clothes yet?', ja: 'ジブ、もう服を選んだ？', x: 34, y: 5, w: 33, tail: 'b' },
        { who: 'zib', en: 'No, not yet. I have just come from the UFO!', ja: 'ううん、まだだよ。UFOから来たばかりなんだ！', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'designer', ja: 'デザイナー' }, lines: [
        { who: 'mei', en: 'Pip, have you chosen yours yet?', ja: 'ピップ、きみはもう選んだ？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'Yes, I have. I have already made a jacket!', ja: 'うん、選んだよ。もうジャケットを作ったんだ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'recycle', ja: 'リサイクルする' }, lines: [
        { who: 'lina', en: 'Your jacket is eco-friendly!', ja: 'そのジャケットは環境にやさしいね！', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'Yes! I have just recycled ten bottles.', ja: 'うん！ペットボトルを10本リサイクルしたばかりだよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'vegan', ja: '動物を使わない' }, lines: [
        { who: 'nar', en: 'At the clothes shop.', ja: '洋服屋さんで。', x: 3, y: 4, w: 19, tail: 'n' },
        { who: 'mei', en: 'Look! This is vegan leather. No animals!', ja: '見て！これはヴィーガンレザー。動物は使っていないよ！', x: 24, y: 5, w: 40, tail: 'b' },
        { who: 'zib', en: 'Cool! I have just found my jacket!', ja: 'かっこいい！ぼくのジャケットを見つけたところだよ！', x: 68, y: 5, w: 30, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'accessory', ja: 'アクセサリー' }, lines: [
        { who: 'sora', en: 'Blorp, have you chosen your accessories yet?', ja: 'ブロープ、もうアクセサリーは選んだ？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'blorp', en: 'Not yet! I have already tried ten hats!', ja: 'まだだよ！もう帽子を10個ためしたよ！', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'lina', en: 'That is too many hats!', ja: '帽子が多すぎるよ！', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'wool', ja: 'ウール、羊毛' }, lines: [
        { who: 'sora', en: 'How long have you worn that sweater?', ja: 'そのセーター、どれくらい着ているの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'For three days! Since Monday!', ja: '3日間だよ！月曜日からずっとさ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'worker', ja: '働く人' }, lines: [
        { who: 'pip', en: 'How do you choose your clothes, Mei?', ja: 'メイは服をどうやって選ぶの？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'I check the tag. Is it fair to workers?', ja: 'タグを見るよ。働く人に公正かな？', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'planet', ja: '地球、惑星' }, lines: [
        { who: 'lina', en: 'Have you all chosen your clothes yet?', ja: 'みんな、もう服を選んだ？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'zib', en: 'Yes, we have! Good clothes help our planet.', ja: 'うん、選んだよ！いい服は地球を助けるんだ。', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'blorp', en: 'I have just chosen one hat!', ja: 'ぼくは帽子を1個だけ選んだよ！', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'What is Pip’s jacket made from?', ja: 'ピップのジャケットは何でできている？', right: 'Old bottles.', wrong: ['Real fur.', 'Paper.', 'Sheep wool.'] },
      { q: 'I have ___ come from the UFO.', ja: '「わたしはUFOから来たばかりです。」', right: 'just', wrong: ['yet', 'ago', 'for'] },
      { q: 'Pip has ___ made a jacket.', ja: '「ピップはもうジャケットを作りました。」', right: 'already', wrong: ['yet', 'ago', 'for'] },
      { q: 'Have you chosen your clothes ___?', ja: '「もう服を選びましたか？」', right: 'yet', wrong: ['ago', 'since', 'for'] },
      { q: 'Zib has worn his sweater ___ three days.', ja: '「ジブは3日間セーターを着ています。」', right: 'for', wrong: ['since', 'ago', 'yet'] },
    ],
    talk: [
      { frame: 'I have just ___.', ja: 'わたしは〜したところです。', ex: 'I have just chosen my clothes.' },
      { frame: 'Have you ___ yet? — Yes, I have already ___. / No, not yet.', ja: 'もう〜しましたか。—はい、もう〜しました。／いいえ、まだです。', ex: 'Have you finished your homework yet? — Yes, I have already finished it.' },
      { frame: 'How long have you ___? — For ___. / Since ___.', ja: 'どれくらい〜していますか。—〜間です。／〜からです。', ex: 'How long have you lived in Japan? — For five years.' },
    ],
  },
  {
    id: 'alien-disaster-drill', gid: 'g9', units: ['u4'],
    title: 'The Aliens’ Disaster Drill!', titleJa: '宇宙人の防災訓練！',
    blurb: 'It is disaster drill day at school. Zib, Pip and Blorp ask: Do you know where the shelter is? Can we help each other?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'disaster', ja: '災害' }, lines: [
        { who: 'nar', en: 'Disaster drill day at school!', ja: '学校で防災訓練の日！', x: 3, y: 4, w: 22, tail: 'n' },
        { who: 'sora', en: 'Zib, do you know where the local shelter is?', ja: 'ジブ、近くの避難所がどこにあるか知ってる？', x: 26, y: 5, w: 38, tail: 'b' },
        { who: 'zib', en: 'No, I do not know where it is.', ja: 'ううん、どこにあるか知らないよ。', x: 68, y: 5, w: 30, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'shelter', ja: '避難所' }, lines: [
        { who: 'zib', en: 'I was wondering if you knew where it is.', ja: 'どこにあるか、きみは知っているかなと思って。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'mei', en: 'I know where the local shelter is!', ja: '近くの避難所がどこか知ってるよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'extinguisher', ja: '消火器' }, lines: [
        { who: 'lina', en: 'Do you know where the fire extinguisher is?', ja: '消火器がどこにあるか知ってる？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'I know where it is! It is in the corner!', ja: 'どこか知ってるよ！角にあるよ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'emergency', ja: '緊急の' }, lines: [
        { who: 'nar', en: 'In case of an earthquake, prepare an emergency kit.', ja: '地震にそなえて、非常用持ち出し袋を準備しよう。', x: 3, y: 4, w: 29, tail: 'n' },
        { who: 'lina', en: 'Tell me what you have prepared, Pip.', ja: 'ピップ、何を準備したか教えて。', x: 34, y: 5, w: 33, tail: 'b' },
        { who: 'pip', en: 'I have prepared water, food and a light.', ja: '水と食べ物とライトを準備したよ。', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'earthquake', ja: '地震' }, lines: [
        { who: 'nar', en: 'An earthquake drill!', ja: '地震の訓練！', x: 3, y: 4, w: 20, tail: 'n' },
        { who: 'lina', en: 'Do you know what we do first?', ja: '最初に何をするか知ってる？', x: 26, y: 5, w: 36, tail: 'b' },
        { who: 'zib', en: 'I know what we do. We protect our heads!', ja: '何をするか知ってるよ。頭を守るんだ！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'news', ja: 'ニュース' }, lines: [
        { who: 'lina', en: 'Who is this alien in the picture?', ja: '写真のこの宇宙人はだれ？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'sora', en: 'The alien wearing a yellow hat is Blorp.', ja: '黄色いぼうしをかぶっている宇宙人がブロープだよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'recommend', ja: 'すすめる' }, lines: [
        { who: 'mei', en: 'Can you recommend a book about disasters?', ja: '災害についての本をすすめてくれる？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'There is a book called Safe Together.', ja: '『セーフ・トゥギャザー』という本があるよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'safe', ja: '安全な' }, lines: [
        { who: 'lina', en: 'Tell me what you have learned today.', ja: '今日学んだことを教えて。', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'zib', en: 'We have learned to help each other!', ja: 'おたがいを助けることを学んだよ！', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'blorp', en: 'Do you know where my snacks are?', ja: 'ぼくのおやつがどこにあるか知ってる？', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Where is the local shelter?', ja: '近くの避難所はどこ？', right: 'It is the gym.', wrong: ['It is the library.', 'It is the bridge.', 'It is the store.'] },
      { q: 'Do you know where the fire extinguisher ___?', ja: '「消火器がどこにあるか知っていますか？」', right: 'is', wrong: ['does', 'it is', 'is it'] },
      { q: 'Tell me what you have ___.', ja: '「何を準備したか教えてください。」', right: 'prepared', wrong: ['prepare', 'preparing', 'prepares'] },
      { q: 'The alien ___ a yellow hat is Blorp.', ja: '「黄色いぼうしをかぶっている宇宙人はブロープです。」', right: 'wearing', wrong: ['wear', 'wore', 'worn'] },
      { q: 'There is a book ___ Safe Together.', ja: '「『セーフ・トゥギャザー』という本があります。」', right: 'called', wrong: ['call', 'calling', 'calls'] },
    ],
    talk: [
      { frame: 'Do you know where ___ is? — Yes, I know where it is.', ja: '〜がどこにあるか知っていますか。—はい、知っています。', ex: 'Do you know where the local shelter is? — Yes, I know where it is.' },
      { frame: 'Tell me what you have ___.', ja: 'あなたが何を〜したか教えてください。', ex: 'Tell me what you have prepared.' },
      { frame: 'The ___ing ___ is ___. / There is a ___ called ___.', ja: '〜している…は〜です。／〜という…があります。', ex: 'The alien wearing a yellow hat is Blorp.' },
    ],
  },
  {
    id: 'alien-good-leader', gid: 'g9', units: ['u5'],
    title: 'What Makes a Good Leader?', titleJa: 'よいリーダーってどんな人？',
    blurb: 'Zib found a picture of his leader, Captain Zog, on the internet. Who is a person that has influenced many people? What makes a good leader?',
    panels: [
      { id: 'p1', size: 'wide', peek: { en: 'leader', ja: 'リーダー' }, lines: [
        { who: 'nar', en: 'Class topic: What makes a good leader?', ja: '授業のテーマ：よいリーダーってどんな人？', x: 3, y: 4, w: 29, tail: 'n' },
        { who: 'mei', en: 'Zib, where did you find this picture?', ja: 'ジブ、この写真はどこで見つけたの？', x: 34, y: 5, w: 33, tail: 'b' },
        { who: 'zib', en: 'I found it on the internet!', ja: 'インターネットで見つけたよ！', x: 70, y: 5, w: 28, tail: 'b' },
      ] },
      { id: 'p2', size: 'sq', peek: { en: 'internet', ja: 'インターネット' }, lines: [
        { who: 'sora', en: 'What is this?', ja: 'これは何？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'This is a picture that I found on the internet.', ja: 'これはインターネットで見つけた写真だよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p3', size: 'sq', peek: { en: 'person', ja: '人' }, lines: [
        { who: 'lina', en: 'Who is this person?', ja: 'この人はだれ？', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'pip', en: 'He is Captain Zog. He is our leader!', ja: 'ゾグ船長だよ。ぼくたちのリーダーさ！', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p4', size: 'wide', peek: { en: 'thousand', ja: '1000' }, lines: [
        { who: 'nar', en: 'Thousands of aliens follow him.', ja: '何千もの宇宙人が彼について行きます。', x: 3, y: 4, w: 20, tail: 'n' },
        { who: 'sora', en: 'Who is a person that has influenced many people?', ja: 'たくさんの人に影響をあたえた人はだれ？', x: 24, y: 5, w: 38, tail: 'b' },
        { who: 'zib', en: 'Captain Zog is a leader who has influenced a lot of people!', ja: 'ゾグ船長は、たくさんの人に影響をあたえたリーダーだよ！', x: 66, y: 5, w: 32, tail: 'b' },
      ] },
      { id: 'p5', size: 'wide', peek: { en: 'produce', ja: '作る' }, lines: [
        { who: 'pip', en: 'What kind of movie is this?', ja: 'これはどんな映画？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'blorp', en: 'This is a movie that makes people happy!', ja: 'これは人々を幸せにする映画だよ！', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'lina', en: 'What is this movie like?', ja: 'この映画はどんな感じ？', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
      { id: 'p6', size: 'sq', peek: { en: 'peaceful', ja: '平和な' }, lines: [
        { who: 'mei', en: 'A good leader is peaceful and fair.', ja: 'よいリーダーは平和的で公正だよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'zib', en: 'Yes! A leader that helps others is great.', ja: 'うん！人を助けるリーダーはすばらしいね。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p7', size: 'sq', peek: { en: 'note', ja: 'メモ' }, lines: [
        { who: 'mei', en: 'This is a note I wrote about good leaders.', ja: 'これはよいリーダーについて書いたメモだよ。', x: 2, y: 2, w: 46, tail: 'b' },
        { who: 'blorp', en: 'A good leader is a person who listens.', ja: 'よいリーダーは人の話を聞く人だよ。', x: 50, y: 2, w: 47, tail: 'b' },
      ] },
      { id: 'p8', size: 'wide', peek: { en: 'follower', ja: 'ついて行く人' }, lines: [
        { who: 'lina', en: 'What makes a good leader?', ja: 'よいリーダーってどんな人？', x: 3, y: 5, w: 31, tail: 'b' },
        { who: 'zib', en: 'A leader who listens and helps people!', ja: '人の話を聞いて助けるリーダーだよ！', x: 36, y: 5, w: 33, tail: 'b' },
        { who: 'blorp', en: 'A leader who shares snacks!', ja: 'おやつを分けてくれるリーダーさ！', x: 72, y: 6, w: 26, tail: 'b' },
      ] },
    ],
    quiz: [
      { q: 'Who is Captain Zog?', ja: 'ゾグ船長はだれ？', right: 'A leader who has influenced many people.', wrong: ['A cook who makes ramen.', 'A pilot who sleeps a lot.', 'A cat who lives at school.'] },
      { q: 'Where did you ___ this picture?', ja: '「この写真はどこで見つけましたか？」', right: 'find', wrong: ['found', 'finding', 'finds'] },
      { q: 'This is a picture ___ I found on the internet.', ja: '「これはインターネットで見つけた写真です。」', right: 'that', wrong: ['who', 'what', 'where'] },
      { q: 'Captain Zog is a leader ___ has influenced many people.', ja: '「ゾグ船長は多くの人に影響をあたえたリーダーです。」', right: 'who', wrong: ['which', 'what', 'where'] },
      { q: 'This is a movie that ___ people happy.', ja: '「これは人々を幸せにする映画です。」', right: 'makes', wrong: ['make', 'making', 'to make'] },
    ],
    talk: [
      { frame: 'Where did you find ___? — I found it on the internet.', ja: '〜をどこで見つけましたか。—インターネットで見つけました。', ex: 'Where did you find this picture? — I found it on the internet.' },
      { frame: 'This is a ___ (that) I ___.', ja: 'これはわたしが〜した…です。', ex: 'This is a note I wrote about good leaders.' },
      { frame: '___ is a person who ___.', ja: '〜は…する人です。', ex: 'A good leader is a person who listens.' },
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
