/* 🎬 Memory Movie Director: every word list and voice line in one place (the page and scripts/voice-moviedir.mjs both read it) */
(function (root) {
  const EVENTS = [
    ['trip', 'our school trip', '修学旅行', '🚌'],
    ['sports', 'our sports day', '運動会', '🏃'],
    ['festival', 'our summer festival', '夏祭り', '🏮'],
    ['camp', 'our summer camp', '林間学校', '⛺'],
    ['ski', 'our ski trip', 'スキー教室', '⛷️'],
    ['music', 'our music festival', '音楽会', '🎵'],
    ['field', 'our field trip', '遠足', '🎒'],
    ['family', 'my family trip', '家族旅行', '🚗']
  ];
  /* id, place phrase (null = not a "We went to" place), Japanese, best event for this photo */
  const PLACES = [
    ['kyoto', 'Kyoto', '京都', 'trip'],
    ['nara', 'Nara', '奈良', 'trip'],
    ['nikko', 'Nikko', '日光', 'trip'],
    ['tokyo', 'Tokyo', '東京', 'trip'],
    ['fuji', 'Mt. Fuji', '富士山', 'family'],
    ['miyajima', 'Miyajima', '宮島', 'family'],
    ['okinawa', 'Okinawa', '沖縄', 'family'],
    ['tsukuba', 'Mt. Tsukuba', '筑波山', 'field'],
    ['aquarium', 'the aquarium', '水族館', 'field'],
    ['ski', 'Nagano', '長野', 'ski'],
    ['camp', 'the campsite', 'キャンプ場', 'camp'],
    ['festival', 'the summer festival', '夏祭り', 'festival'],
    ['sports', null, '運動場', 'sports'],
    ['stage', null, '体育館のステージ', 'music'],
    ['classroom', null, '教室', null],
    ['foodpark', 'the park', '屋台の 公園', null],
    ['classclap', null, '教室（はくしゅ）', null],
    /* 15 Dec 2026: world-class places for every memory (Flow) */
    ['schoolfield', 'the sports ground', '学校の グラウンド', 'sports'],
    ['stadium', 'the stadium', '競技場', 'sports'],
    ['hall', 'the concert hall', 'コンサートホール', 'music'],
    ['openair', 'the music festival', '野外 音楽祭', 'music'],
    ['hanabi', 'the fireworks festival', '花火大会', 'festival'],
    ['shrine', 'the shrine festival', '神社の お祭り', 'festival'],
    ['lake', 'the lake', '湖', 'camp'],
    ['mountain', 'the mountains', '山', 'camp'],
    ['skiresort', 'the ski resort', 'スキー場', 'ski'],
    ['snowfest', 'the snow festival', '雪まつり', 'ski'],
    ['zoo', 'the zoo', '動物園', 'field'],
    ['museum', 'the science museum', '科学館', 'field'],
    ['themepark', 'the amusement park', '遊園地', 'family'],
    ['onsen', 'a hot spring', '温泉', 'family'],
    /* 15 Dec 2026: where we ate (scene 3), one for each memory — the floor in front is empty for the clay table */
    ['eatski', null, '雪の町の 食堂', 'ski'], ['eatfest', null, 'お祭りの 屋台', 'festival'], ['eattrip', null, '京都の お座敷', 'trip'],
    ['eatschool', null, '学校の ランチルーム', 'music'], ['eatfamily', null, 'ファミリーレストラン', 'family'], ['eatsports', null, '運動会の お昼', 'sports'],
    ['eatcamp', null, 'キャンプの 炊事場', 'camp']
  ];
  /* scene 3 eats where the memory happened (Renjith: a ski trip doesn't picnic in a green park) */
  const EAT_BG = { ski: 'eatski', festival: 'eatfest', trip: 'eattrip', music: 'eatschool', family: 'eatfamily', sports: 'eatsports', camp: 'eatcamp', field: 'foodpark' };
  /* 15 Dec 2026: what we did there — “We enjoyed ___ing.” (NH6 Unit 7), with verbs from Let's Try 1–2 and NH5–6.
     id, -ing phrase ({my} = my / our), Japanese, emoji, the memories it fits best */
  const DOINGS = [
    ['running', 'running', '走ること', '🏃', 'sports'], ['soccer', 'playing soccer', 'サッカー', '⚽', 'sports camp'],
    ['dodgeball', 'playing dodgeball', 'ドッジボール', '🔴', 'sports'], ['jumprope', 'jumping rope', 'なわとび', '🪢', 'sports'],
    ['tugofwar', 'playing tug of war', 'つなひき', '💪', 'sports'], ['relay', 'running the relay', 'リレー', '🏅', 'sports'],
    ['cheering', 'cheering', '応援', '📣', 'sports music'], ['dancing', 'dancing', 'ダンス', '💃', 'sports music festival'],
    ['singing', 'singing', '歌うこと', '🎤', 'music'], ['recorder', 'playing the recorder', 'リコーダー', '🎶', 'music'],
    ['piano', 'playing the piano', 'ピアノ', '🎹', 'music'], ['guitar', 'playing the guitar', 'ギター', '🎸', 'music'],
    ['drums', 'playing the drums', 'ドラム', '🥁', 'music'], ['fireworks', 'watching the fireworks', '花火を 見ること', '🎆', 'festival'],
    ['games', 'playing games', 'ゲーム', '🎯', 'festival field'], ['goldfish', 'catching goldfish', '金魚すくい', '🐟', 'festival'],
    ['yukata', 'wearing a yukata', 'ゆかたを 着ること', '👘', 'festival'], ['camping', 'camping', 'キャンプ', '⛺', 'camp'],
    ['hiking', 'hiking', 'ハイキング', '🥾', 'camp field trip'], ['fishing', 'fishing', 'つり', '🎣', 'camp family'],
    ['swimming', 'swimming', '水泳', '🏊', 'camp family'], ['cooking', 'cooking', '料理', '🍳', 'camp'],
    ['stars', 'watching the stars', '星を 見ること', '✨', 'camp'], ['skiing', 'skiing', 'スキー', '⛷️', 'ski'],
    ['skating', 'skating', 'スケート', '⛸️', 'ski'], ['snowboard', 'snowboarding', 'スノーボード', '🏂', 'ski'],
    ['snowman', 'making a snowman', '雪だるま作り', '☃️', 'ski'], ['snowball', 'playing in the snow', '雪あそび', '❄️', 'ski'],
    ['animals', 'watching the animals', '動物を 見ること', '🦒', 'field'], ['fish', 'watching the fish', '魚を 見ること', '🐠', 'field'],
    ['pictures', 'taking pictures', '写真を とること', '📷', 'trip field family'], ['walking', 'walking', 'さんぽ', '🚶', 'trip field'],
    ['shopping', 'shopping', '買い物', '🛍️', 'trip family'], ['temples', 'visiting temples', 'お寺めぐり', '⛩️', 'trip'],
    ['dog', 'walking {my} dog', '犬の さんぽ', '🐕', 'family'], ['bike', 'riding {my} bike', '自転車', '🚲', 'family field'],
    ['coaster', 'riding a roller coaster', 'ジェットコースター', '🎢', 'family'], ['beach', 'playing on the beach', '海で あそぶこと', '🏖️', 'family'],
    ['onsen', 'taking a hot spring bath', '温泉', '♨️', 'family'], ['tag', 'playing tag', 'おにごっこ', '🙌', 'sports field']
  ];
  const did = (id, who = 'We') => { const d = DOINGS.find(x => x[0] === id); return d ? who + ' enjoyed ' + d[1].replace('{my}', { I: 'my', We: 'our', They: 'their', He: 'his', She: 'her' }[who] || 'our') + '.' : ''; };
  const FOODS = [
    ['ramen', 'ramen', 'ラーメン'], ['curry', 'curry and rice', 'カレーライス'], ['sushi', 'sushi', 'すし'],
    ['takoyaki', 'takoyaki', 'たこ焼き'], ['kakigori', 'shaved ice', 'かき氷'], ['onigiri', 'rice balls', 'おにぎり'],
    ['yakisoba', 'yakisoba', '焼きそば'], ['icecream', 'ice cream', 'アイス'], ['bento', 'bento', 'お弁当'],
    ['dango', 'dango', 'だんご'], ['yatsuhashi', 'yatsuhashi', '八つ橋'], ['watermelon', 'watermelon', 'スイカ']
  ];
  const PROPS = [
    ['baton', 'バトン'], ['soccerball', 'サッカーボール'], ['camera', 'カメラ'], ['skis', 'スキー板'], ['beachball', 'ビーチボール'],
    ['goldfish', '金魚'], ['uchiwa', 'うちわ'], ['guitar', 'ギター'], ['recorder', 'リコーダー'], ['backpack', 'リュック'],
    ['bucket', 'バケツ'], ['lantern', 'ちょうちん'],
    /* 15 Dec 2026: 12 more clay things (Flow) — each one writes “We enjoyed ___ing.” into the script */
    ['dog', '犬'], ['bike', '自転車'], ['fishingrod', 'つりざお'], ['tent', 'テント'], ['drum', 'ドラム'], ['snowman', '雪だるま'],
    ['skates', 'スケートぐつ'], ['snowboard', 'スノーボード'], ['binoculars', 'そうがんきょう'], ['shoppingbag', '買い物ぶくろ'], ['jumprope', 'なわとび'], ['rope', 'つなひきの つな'],
    /* 16 Dec 2026: a clay thing for every activity (Renjith: hiking showed a randoseru) */
    ['rucksack', 'リュックサック'], ['runshoes', 'ランニングシューズ'], ['playball', 'ボール'], ['megaphone', 'メガホン'], ['pompoms', 'ポンポン'], ['mic', 'マイク'],
    ['keyboard', 'キーボード'], ['sparklers', '花火'], ['yoyo', 'ヨーヨー'], ['yukata', 'ゆかた'], ['swimring', 'うきわ'], ['fryingpan', 'フライパン'],
    ['telescope', '望遠鏡'], ['snowballs', '雪玉'], ['fishbowl', '金魚ばち'], ['map', '地図'], ['torii', '鳥居'], ['coaster', 'ジェットコースター'], ['onsenbucket', '温泉の おけ'], ['sportscap', '紅白帽']
  ];
  /* feeling, Japanese, emoji, screen effect */
  const FEELS = [
    ['fun', '楽しかった', '😆', 'confetti'], ['exciting', 'わくわくした', '🤩', 'fireworks'], ['beautiful', 'きれいだった', '😍', 'petals'],
    ['delicious', 'おいしかった', '😋', 'hearts'], ['fantastic', 'すばらしかった', '🌟', 'stars'], ['amazing', 'すごかった', '😲', 'rays'],
    ['wonderful', 'すてきだった', '🥰', 'bubbles'], ['great', 'さいこうだった', '👍', 'confetti']
  ];
  /* the six stars: id, name, girl?, hair names, outfit names */
  const CAST = [
    ['haruto', 'Haruto', 0, ['Spiky', 'Short']], ['yui', 'Yui', 1, ['Pigtails', 'Long']], ['kenta', 'Kenta', 0, ['Neat', 'Curly']],
    ['mei', 'Mei', 1, ['Bob', 'Buns']], ['riku', 'Riku', 0, ['Wavy', 'Quiff']], ['aoi', 'Aoi', 1, ['Ponytail', 'Braid']]
  ];
  const OUTFITS = [['hoodie', 'Hoodie', 'パーカー', '🧥'], ['gym', 'Sports day', '体操服', '🧢'], ['yukata', 'Yukata', 'ゆかた', '👘'], ['winter', 'Winter', '冬服', '🧣']];
  // “curry and rice” is one dish, so with another food it gets a comma: “We ate ramen, and curry and rice.” / “We ate ramen, curry and rice, and sushi.” (Oxford comma, Renjith 15 Dec 2026)
  /* up to three different foods, always in menu order, so every sentence has its own American-voice clip */
  const ate = (ids, who = 'We') => { const f = FOODS.filter(x => ids.includes(x[0])).slice(0, 3).map(x => x[1]); return !f.length ? '' : who + ' ate ' + (f.length === 1 ? f[0] : f.length === 2 ? f[0] + (f.some(x => x.includes(' and ')) ? ', and ' : ' and ') + f[1] : f[0] + ', ' + f[1] + ', and ' + f[2]) + '.'; };
  const UI = ['Welcome to Memory Movie Director!', 'Who is in your movie?', 'Choose your star!', 'Scene one!', 'Scene two!', 'Scene three!', 'Scene four!',
    'What’s your best memory?', 'Where did you go?', 'What did you eat?', 'How was it?', 'Lights, camera, action!', 'Quiet on the set!', 'Cut! Great job!',
    'The End.', 'And the award goes to…', 'Retell the movie!', 'Now you say it!', 'Your movie is ready!', 'Drag a place into the screen.',
    'Drag some food into the screen.', 'Choose a feeling.', 'Choose your memory.', 'Who is your friend?', 'Action!',
    'Welcome to the Film Festival!', 'Unit 7. My Best Memory.', 'Clap for this movie!', 'And the winner is…', 'Can you guess?', 'Time to eat!',
    'Question time!', 'Who has a question?', 'Welcome to the premiere!', 'Your own scene! What happened?', 'Open the class vote on your tablet.', 'Scene five!', 'Scene six!', 'Wow!', 'Yummy!', 'Look!', 'So cute!', 'Let’s go!', 'Cheese!', 'Who did you go with?', 'What was your favorite food?', 'Did you have fun?', 'What did you see there?', 'Great answer!'];
  function allLines() {
    const L = [...UI];
    EVENTS.forEach(e => L.push('My best memory is ' + e[1] + '.'));
    PLACES.forEach(p => p[1] && L.push('We went to ' + p[1] + '.', 'I went to ' + p[1] + '.')); // a solo film says I, a film with friends says We
    for (const who of ['We', 'I']) FOODS.forEach((f, i) => { L.push(ate([f[0]], who)); FOODS.forEach((g, j) => { if (j > i) { L.push(ate([f[0], g[0]], who)); FOODS.forEach((h, k) => { if (k > j) L.push(ate([f[0], g[0], h[0]], who)); }); } }); });
    FEELS.forEach(f => L.push('It was ' + f[0] + '.'));
    for (const who of ['We', 'I', 'They', 'He', 'She']) DOINGS.forEach(d => L.push(did(d[0], who)));
    return L;
  }
  const api = { EAT_BG, EVENTS, PLACES, DOINGS, did, FOODS, PROPS, FEELS, CAST, OUTFITS, ate, allLines };
  if (typeof module !== 'undefined') module.exports = api; else root.MD = api;
})(this);
