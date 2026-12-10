/* 🌷 Ibaraki Flower Park — sentence bank (10 Dec 2026), sorted by New Horizon grade and unit.
   S(unit, sentence, seeds, hint): {x} marks the one mistake, {} a missing word; seeds[0] is the right seed,
   '' means "take the word out". Every wrong seed must be wrong in that sentence (only one right answer).
   The unit grammar follows the Hub's units.ts (NH5, NH6, NH1–3). Classroom mistakes from Renji's lesson
   reports are kept (I can baseball. / I can speaking English. / It is from myself.).
   Hints are [English, Japanese]; a word in K is a shared hint. */
(function () {
  var K = {
    can: ['After “can”, use the base form.', 'can のあとは、もとの形。'],
    will: ['After “will”, use the base form.', 'will のあとは、もとの形。'],
    did: ['After “did / didn’t”, use the base form.', 'did のあとは、もとの形。'],
    does: ['After “does”, use the base form.', 'does のあとは、もとの形。'],
    must: ['After “must”, use the base form.', 'must のあとは、もとの形。'],
    lets: ['After “Let’s”, use the base form.', 'Let\'s のあとは、もとの形。'],
    to: ['want / try / need + to + verb', '「〜したい」は want to。'],
    tov: ['to + the base form', 'to のあとは、もとの形。'],
    s3: ['He, she, it, one person → add -s.', '3人称単数は s をつけるよ。'],
    nos: ['With I / you / we / they, no -s.', 'I や you のときは s をつけないよ。'],
    is: ['One thing or one person → is.', '1つ・1人だから…？'],
    are: ['Two or more → are.', '2つ以上だから…？'],
    am: ['I → am.', 'I のときの be動詞は？'],
    past: ['A past time word → past form.', '過去の時を表すことばがあるよ。'],
    was: ['Past of am / is → was.', 'am / is の過去は？'],
    were: ['Past of are → were.', 'are の過去は？'],
    ing: ['be + verb-ing (doing now / then)', 'be動詞 + -ing。'],
    ger: ['After this verb, use -ing.', 'この動詞のあとは -ing。'],
    pp: ['have / has + past participle', 'have / has のあとは過去分詞。'],
    pass: ['Passive: be + past participle', '受け身は be + 過去分詞。'],
    er: ['“than” → -er (or more).', 'than があるから比較級。'],
    est: ['the … of / in → -est (or most).', 'the … in / of だから最上級。'],
    an: ['A vowel sound (a, i, u, e, o) → an.', 'a, i, u, e, o の音の前は？'],
    a: ['One thing → a.', '1つのものだから…？'],
    pl: ['Two or more → add -s.', '2つ以上は -s。'],
    one: ['One verb is enough!', '動詞は1つでいいよ。'],
    who: ['For people → who.', '人のときは who。'],
    that: ['For things → that / which.', 'ものには that / which。'],
    obj: ['After a verb or a preposition → me / him / her / us / them.', '動詞や前置詞のあとは目的格。'],
    pos: ['Before a noun → my / his / her / our / their.', '名詞の前は所有格。'],
    wish: ['wish / If … → past form', 'wish や If のあとは過去形。']
  };
  var B = [];
  function S(u, s, opts, h) { var hh = typeof h === 'string' ? K[h] : h; B.push({ u: u, s: s, opts: opts, h: hh[0], j: hh[1] }); }

  /* ─── Grade 5 · New Horizon 5 ─── */
  S('g5u1', 'I {likes} music.', ['like', 'liking', 'is like'], 'nos');
  S('g5u1', 'What subject {} you like?', ['do', 'are', 'is'], ['A question with “like” needs “do”.', 'like の疑問文には do。']);
  S('g5u1', 'How do you {spelling} your name?', ['spell', 'spells', 'spelled'], ['After “do you”, use the base form.', 'do you のあとは、もとの形。']);
  S('g5u1', 'I {am} like science.', ['', 'is', 'are'], 'one');
  S('g5u1', 'My name {are} Sophia.', ['is', 'am', 'be'], 'is');
  S('g5u1', 'I {doesn\'t} like natto.', ['don\'t', 'isn\'t', 'am not'], 'nos');
  S('g5u2', 'When {} your birthday?', ['is', 'are', 'do'], 'is');
  S('g5u2', 'My birthday is {in} June 19th.', ['', 'at', 'to'], ['A date needs no extra word here.', '日づけの前に in はいらないよ。']);
  S('g5u2', 'I {wants} a new bike.', ['want', 'wanting', 'am want'], 'nos');
  S('g5u2', 'What do you want {in} your birthday?', ['for', 'at', 'to'], ['a present ___ your birthday', '「誕生日に」は for。']);
  S('g5u2', 'What {} you want for your birthday?', ['do', 'are', 'is'], ['A question with “want” needs a helper word.', 'want の疑問文には…？']);
  S('g5u2', 'I want {a} eraser.', ['an', 'many', 'much'], 'an');
  S('g5u2', 'I want {a} apple.', ['an', 'two', 'much'], 'an');
  S('g5u3', 'I can {} baseball.', ['play', 'do', 'go'], ['What do you do with baseball?', 'baseball の前に「する」がないよ。']);
  S('g5u3', 'I can {speaking} English.', ['speak', 'speaks', 'spoke'], 'can');
  S('g5u3', 'I can {} badminton.', ['play', 'go', 'eat'], ['What do you do with badminton?', 'badminton の前に「する」がないよ。']);
  S('g5u3', 'He can {swims} fast.', ['swim', 'swimming', 'swam'], 'can');
  S('g5u3', 'I can\'t {plays} the piano.', ['play', 'playing', 'played'], 'can');
  S('g5u3', 'Can you {} the recorder?', ['play', 'do', 'go'], ['What do you do with an instrument?', '楽器を「ふく・ひく」は？']);
  S('g5u4', 'Who {} this?', ['is', 'are', 'do'], 'is');
  S('g5u4', '{He} is my sister.', ['She', 'Her', 'They'], ['A sister is a girl.', 'sister は女の子だね。']);
  S('g5u4', 'She can {plays} tennis very well.', ['play', 'playing', 'played'], 'can');
  S('g5u4', 'This is my brother. {She} is kind.', ['He', 'His', 'Him'], ['A brother is a boy.', 'brother は男の子だね。']);
  S('g5u4', '{He} name is Ken.', ['His', 'He\'s', 'Him'], 'pos');
  S('g5u4', 'She is {} good cook.', ['a', 'an', 'two'], 'a');
  S('g5u5', 'Where {} the post office?', ['is', 'are', 'do'], 'is');
  S('g5u5', 'Go straight {in} two blocks.', ['for', 'at', 'to'], ['Go straight ___ two blocks.', '「2ブロック」は for two blocks。']);
  S('g5u5', 'Turn {to} right.', ['', 'at', 'in'], ['Just “Turn right.”', 'Turn right. だけでいいよ。']);
  S('g5u5', 'You can see it {in} your left.', ['on', 'at', 'to'], ['___ your left / ___ your right', '「左側に」は on your left。']);
  S('g5u5', 'Where {are} the station?', ['is', 'am', 'be'], 'is');
  S('g5u5', 'The zoo is next {} the park.', ['to', 'at', 'in'], ['next ___ = となりに', '「となり」は next to。']);
  S('g5u6', 'I\'d {likes} a beef bowl.', ['like', 'liking', 'to like'], ['I’d like + a thing', 'I\'d like のかたちだよ。']);
  S('g5u6', 'How {many} is it?', ['much', 'long', 'old'], ['Asking the price → How much?', '値段は How much。']);
  S('g5u6', 'What would you like {} dessert?', ['for', 'at', 'in'], ['___ dessert = デザートに', '「デザートに」は for dessert。']);
  S('g5u6', 'How much {are} this hamburger?', ['is', 'am', 'do'], 'is');
  S('g5u6', 'I\'d like {an} hamburger.', ['a', 'two', 'many'], 'a');
  S('g5u6', 'What would you {likes}?', ['like', 'liking', 'liked'], ['would + the base form', 'would のあとは、もとの形。']);
  S('g5u7', 'I want {} go to Hirosaki.', ['to', 'for', 'at'], 'to');
  S('g5u7', 'Where do you want to {going}?', ['go', 'went', 'goes'], 'tov');
  S('g5u7', 'You {} see beautiful cherry blossoms.', ['can', 'is', 'are'], ['You ___ see … = 見ることができる', '「できる」は can。']);
  S('g5u7', '{What} do you want to go to Hokkaido?', ['Why', 'Who', 'Whose'], ['Asking for a reason → Why?', '理由をたずねるのは Why。']);
  S('g5u7', 'You can {eats} delicious ramen.', ['eat', 'eating', 'ate'], 'can');
  S('g5u7', 'I want to go to Okinawa {on} summer.', ['in', 'at', 'to'], ['___ spring / summer / fall / winter', '季節の前は in。']);
  S('g5u8', 'Who {} your hero?', ['is', 'are', 'do'], 'is');
  S('g5u8', 'My hero {are} my mother.', ['is', 'am', 'be'], 'is');
  S('g5u8', 'She can {cooks} well.', ['cook', 'cooking', 'cooked'], 'can');
  S('g5u8', 'He is {kindly}.', ['kind', 'kinds', 'kindness'], ['He is + an adjective (how he is)', 'He is のあとは「どんな人」。']);
  S('g5u8', 'She is {} smart researcher.', ['a', 'an', 'much'], 'a');
  S('g5u8', 'He is good {in} soccer.', ['at', 'to', 'on'], ['good ___ = 〜が得意', '「得意」は good at。']);
  S('g5u8', 'Let\'s {going} to the park.', ['go', 'went', 'goes'], 'lets');

  /* ─── Grade 6 · New Horizon 6 ─── */
  S('g6u1', 'I\'m {} Kenya.', ['from', 'at', 'to'], ['I’m ___ = 〜出身', '「出身」は from。']);
  S('g6u1', 'I can {speaks} Swahili.', ['speak', 'speaking', 'spoke'], 'can');
  S('g6u1', 'My treasure {are} this watch.', ['is', 'am', 'be'], 'is');
  S('g6u1', 'I {} from Tsukuba.', ['am', 'is', 'do'], 'am');
  S('g6u1', 'I like {play} soccer.', ['playing', 'plays', 'played'], ['like + -ing', 'like のあとは -ing（または to）。']);
  S('g6u1', 'I\'m good {in} drawing.', ['at', 'to', 'on'], ['good ___ = 〜が得意', '「得意」は good at。']);
  S('g6u1', 'I have two {cat}.', ['cats', 'dog', 'a cat'], 'pl');
  S('g6u2', 'I always {gets} up at 6 a.m.', ['get', 'getting', 'got'], 'nos');
  S('g6u2', 'I usually {goes} to bed at 9 p.m.', ['go', 'going', 'went'], 'nos');
  S('g6u2', 'What time do you {getting} up?', ['get', 'got', 'gets'], ['After “do you”, use the base form.', 'do you のあとは、もとの形。']);
  S('g6u2', 'I usually eat breakfast {in} 7 a.m.', ['at', 'on', 'for'], ['A clock time → at.', '時刻の前は at。']);
  S('g6u2', 'I sometimes {walking} my dog.', ['walk', 'walks', 'to walk'], 'nos');
  S('g6u2', 'My mother {cook} dinner every day.', ['cooks', 'cooking', 'is cook'], 's3');
  S('g6u3', 'I {go} to the stadium last Sunday.', ['went', 'goes', 'going'], 'past');
  S('g6u3', 'I enjoyed {watch} a rugby game.', ['watching', 'watched', 'watches'], 'ger');
  S('g6u3', 'Yesterday I {eat} fried chicken.', ['ate', 'eats', 'eating'], 'past');
  S('g6u3', 'I {see} a big panda at the zoo yesterday.', ['saw', 'sees', 'seeing'], 'past');
  S('g6u3', 'We {playing} soccer last Saturday.', ['played', 'plays', 'are play'], 'past');
  S('g6u3', 'What did you {did} last weekend?', ['do', 'does', 'done'], 'did');
  S('g6u4', 'I want {} go to America.', ['to', 'for', 'at'], 'to');
  S('g6u4', 'You can {seeing} the Golden Gate Bridge.', ['see', 'saw', 'sees'], 'can');
  S('g6u4', 'You {} eat big hamburgers in America.', ['can', 'are', 'is'], ['You ___ eat … = 食べることができる', '「できる」は can。']);
  S('g6u4', 'Let\'s go {at} Italy.', ['to', 'for', 'in'], ['go ___ a place', '「〜へ行く」は go to。']);
  S('g6u4', 'Where {} you want to go?', ['do', 'are', 'is'], ['A question with “want” needs “do”.', 'want の疑問文には do。']);
  S('g6u4', 'Australia is {} big country.', ['a', 'an', 'much'], 'a');
  S('g6u5', 'It\'s {} New Zealand.', ['from', 'at', 'to'], ['It’s ___ = 〜産・〜から来た', '「〜から来た」は from。']);
  S('g6u5', 'Where {} New Zealand?', ['is', 'are', 'do'], 'is');
  S('g6u5', 'This is {me} sweater.', ['my', 'I', 'mine'], 'pos');
  S('g6u5', 'My shoes {is} from Vietnam.', ['are', 'am', 'be'], 'are');
  S('g6u5', 'Where {is} these bananas from?', ['are', 'am', 'do'], 'are');
  S('g6u5', 'Japan {buy} a lot of food from other countries.', ['buys', 'buying', 'is buy'], s3());
  S('g6u6', 'Tigers {lives} in forests.', ['live', 'living', 'is live'], 'nos');
  S('g6u6', 'Let\'s {saving} the tigers.', ['save', 'saved', 'saves'], 'lets');
  S('g6u6', 'Sea turtles {} in the sea.', ['live', 'lives', 'are live'], ['Sea turtles ___ = 住んでいる', '「住む」は live。']);
  S('g6u6', 'Plastic {are} a big problem.', ['is', 'am', 'be'], 'is');
  S('g6u6', 'What {} we do for animals?', ['can', 'are', 'is'], ['What ___ we do? = 何ができる？', '「できる」は can。']);
  S('g6u6', 'Polar bears {eats} seals.', ['eat', 'eating', 'is eat'], 'nos');
  S('g6u7', 'My best memory {are} our school trip.', ['is', 'am', 'be'], 'is');
  S('g6u7', 'Last year, we {go} to Kyoto.', ['went', 'goes', 'going'], 'past');
  S('g6u7', 'We {visit} Kinkakuji last year.', ['visited', 'visits', 'visiting'], 'past');
  S('g6u7', 'What is your best {memories}?', ['memory', 'memorize', 'remember'], ['your best ___ = いちばんの思い出（1つ）', '1つだから memory。']);
  S('g6u7', 'I {enjoy} singing at the chorus contest last year.', ['enjoyed', 'enjoys', 'enjoying'], 'past');
  S('g6u7', 'We {eat} soba in Nagano last summer.', ['ate', 'eats', 'eating'], 'past');
  S('g6u8', 'I want {} join the English club.', ['to', 'for', 'at'], 'to');
  S('g6u8', 'What club do you want {joining}?', ['to join', 'join', 'joined'], 'to');
  S('g6u8', 'I want to be {} doctor.', ['a', 'an', 'much'], 'a');
  S('g6u8', 'I want to be {a} astronaut.', ['an', 'two', 'much'], 'an');
  S('g6u8', 'What do you want {} be?', ['to', 'for', 'at'], 'to');
  S('g6u8', 'I {wants} to study hard.', ['want', 'wanting', 'am want'], 'nos');

  /* ─── JHS 1 · New Horizon 1 ─── */
  S('g7u1', 'I {} a student.', ['am', 'is', 'are'], 'am');
  S('g7u1', 'Are you from Canada? — Yes, I {do}.', ['am', 'is', 'are'], ['Are you …? → Yes, I am.', 'Are you で聞かれたら I am。']);
  S('g7u1', 'Do you {likes} baseball?', ['like', 'liking', 'liked'], ['After “Do you”, use the base form.', 'Do you のあとは、もとの形。']);
  S('g7u1', '{Are} you play the guitar?', ['Do', 'Does', 'Is'], ['“play” is a doing verb → Do.', '一般動詞の疑問文は Do。']);
  S('g7u1', 'I {is} Tanaka Yuki.', ['am', 'are', 'be'], 'am');
  S('g7u1', 'I {am} like dogs.', ['', 'is', 'are'], 'one');
  S('g7u1', '{Are} you have a pen?', ['Do', 'Does', 'Is'], ['“have” is a doing verb → Do.', 'have の疑問文は…？']);
  S('g7u1', 'We {is} in the same class.', ['are', 'am', 'be'], ['We → are.', 'We のときの be動詞は？']);
  S('g7u2', 'She {} our new teacher.', ['is', 'are', 'am'], 'is');
  S('g7u2', '{Is} she play the piano?', ['Can', 'Are', 'Am'], ['Asking about ability → Can she …?', '「できますか」は Can。']);
  S('g7u2', 'He can {plays} the drums.', ['play', 'playing', 'played'], 'can');
  S('g7u2', 'Ms. Brown is not {} Japan.', ['from', 'at', 'to'], ['___ Japan = 日本出身', '「出身」は from。']);
  S('g7u2', '{She} is Mr. Oka.', ['He', 'His', 'Him'], ['Mr. is for a man.', 'Mr. は男の人。']);
  S('g7u2', 'This flower {are} beautiful.', ['is', 'am', 'be'], ['One flower → is.', '1つの花だから…？']);
  S('g7u3', '{Who} is this? — It\'s a library.', ['What', 'How', 'When'], ['A thing → What.', 'もの・場所は What。']);
  S('g7u3', 'Who {} your favorite singer?', ['is', 'are', 'do'], 'is');
  S('g7u3', 'How {are} you come to school?', ['do', 'is', 'does'], ['“come” is a doing verb → do.', '一般動詞の疑問文は do。']);
  S('g7u3', 'I come to school {in} bike.', ['by', 'at', 'on'], ['___ bike / bus / train', '乗り物は by。']);
  S('g7u3', 'What {} this?', ['is', 'are', 'am'], 'is');
  S('g7u3', 'Who is {you} favorite teacher?', ['your', 'you\'re', 'yours'], 'pos');
  S('g7u4', 'How many {cat} do you have?', ['cats', 'cat\'s', 'a cat'], 'pl');
  S('g7u4', 'I have three {brother}.', ['brothers', 'brother\'s', 'a brother'], 'pl');
  S('g7u4', 'What time {} it?', ['is', 'are', 'do'], 'is');
  S('g7u4', '{Are} quiet, please.', ['Be', 'Is', 'Do'], ['An order with an adjective → Be …', '命令文は動詞のもとの形 Be。']);
  S('g7u4', 'What sports {} you play?', ['do', 'are', 'is'], ['“play” is a doing verb → do.', '一般動詞の疑問文は do。']);
  S('g7u4', 'Please {opens} the window.', ['open', 'opening', 'opened'], ['An order → the base form.', '命令文は、もとの形。']);
  S('g7u5', 'She {play} tennis every day.', ['plays', 'playing', 'is play'], 's3');
  S('g7u5', 'My brother {don\'t} like natto.', ['doesn\'t', 'isn\'t', 'aren\'t'], ['My brother = he.', 'My brother は he と同じ。']);
  S('g7u5', '{Do} he live in Tsukuba?', ['Does', 'Is', 'Are'], ['He, she, it → Does.', 'he の疑問文は…？']);
  S('g7u5', 'Tom {watch} TV after dinner.', ['watches', 'watching', 'is watch'], ['Tom = he → add -es.', 'Tom は he と同じ。']);
  S('g7u5', 'He {study} English every day.', ['studies', 'studying', 'is study'], s3());
  S('g7u5', 'Does she {likes} dogs?', ['like', 'liking', 'liked'], 'does');
  S('g7u5', 'My sister {have} a cat.', ['has', 'having', 'is have'], ['He / she + have → has.', '3人称単数の have は has。']);
  S('g7u6', 'Do you know {she}?', ['her', 'hers', 'she\'s'], 'obj');
  S('g7u6', 'Whose bag is this? — It\'s {my}.', ['mine', 'me', 'I'], ['= my bag → mine', '「わたしのもの」は mine。']);
  S('g7u6', 'This pen is {him}.', ['his', 'he', 'he\'s'], ['= his pen → his', '「彼のもの」は his。']);
  S('g7u6', '{Who} do you like, cats or dogs?', ['Which', 'Whose', 'Where'], ['A or B? → Which', 'どちら？は Which。']);
  S('g7u6', 'I like {they} very much.', ['them', 'their', 'theirs'], 'obj');
  S('g7u6', 'Please help {we}.', ['us', 'our', 'ours'], 'obj');
  S('g7u7', 'I am {study} now.', ['studying', 'studies', 'studied'], 'ing');
  S('g7u7', '{Do} you watching TV?', ['Are', 'Does', 'Is'], ['___ you …-ing? → Are', '-ing の疑問文は be動詞。']);
  S('g7u7', 'She is {run} in the park now.', ['running', 'runs', 'ran'], 'ing');
  S('g7u7', 'They {is} playing soccer.', ['are', 'am', 'be'], 'are');
  S('g7u7', 'What are you {do} now?', ['doing', 'does', 'did'], 'ing');
  S('g7u7', 'Look! The bird {} flying.', ['is', 'are', 'do'], 'ing');
  S('g7u8', 'I want {} see the sunflowers.', ['to', 'for', 'at'], 'to');
  S('g7u8', 'I want to {helping} people.', ['help', 'helps', 'helped'], 'tov');
  S('g7u8', 'The children {looks} happy.', ['look', 'looking', 'is look'], 'nos');
  S('g7u8', 'She looks {happily}.', ['happy', 'happiness', 'to happy'], ['look + an adjective (how someone seems)', 'look のあとは形容詞。']);
  S('g7u8', 'I try {} speak English.', ['to', 'for', 'at'], 'to');
  S('g7u8', 'What do you want {} do?', ['to', 'for', 'at'], 'to');
  S('g7u9', 'I {go} to Kairakuen yesterday.', ['went', 'goes', 'going'], 'past');
  S('g7u9', 'We {eat} curry last night.', ['ate', 'eats', 'eating'], 'past');
  S('g7u9', 'She didn\'t {went} to school.', ['go', 'goes', 'going'], 'did');
  S('g7u9', 'Did you {enjoyed} the trip?', ['enjoy', 'enjoys', 'enjoying'], 'did');
  S('g7u9', 'My father {buy} roses last Sunday.', ['bought', 'buys', 'buying'], 'past');
  S('g7u9', 'I {stay} home yesterday.', ['stayed', 'stays', 'staying'], 'past');
  S('g7u9', 'Did you {went} to Okinawa?', ['go', 'goes', 'going'], 'did');
  S('g7u9', 'We {don\'t} go out last weekend.', ['didn\'t', 'doesn\'t', 'aren\'t'], ['“last weekend” → didn’t', '過去の否定は didn\'t。']);
  S('g7u9', 'Did you enjoy it? — Yes, I {do}.', ['did', 'was', 'am'], ['Did you …? → Yes, I did.', 'Did で聞かれたら did。']);
  S('g7u9', 'Last year, I {can} swim 50 meters.', ['could', 'am', 'will'], ['“Last year” → past of can.', 'can の過去の形は？']);
  S('g7u10', 'I {am} tired yesterday.', ['was', 'were', 'be'], 'was');
  S('g7u10', 'They {was} happy at the flower park.', ['were', 'is', 'am'], 'were');
  S('g7u10', 'I was {watch} TV at nine.', ['watching', 'watched', 'watches'], 'ing');
  S('g7u10', '{Was} you at home last night?', ['Were', 'Did', 'Are'], 'were');
  S('g7u10', 'There {is} two parks near my house.', ['are', 'am', 'be'], 'are');
  S('g7u10', 'Is there a park? — Yes, there {are}.', ['is', 'am', 'be'], ['Is there …? → Yes, there is.', 'Is there で聞かれたら there is。']);
  S('g7u10', 'It {were} cold yesterday.', ['was', 'is', 'be'], 'was');
  S('g7u10', 'There {is} many plum trees in Kairakuen.', ['are', 'am', 'be'], 'are');
  S('g7u10', 'There {are} a bee on the flower.', ['is', 'am', 'be'], 'is');
  S('g7u10', 'She was {water} the flowers.', ['watering', 'waters', 'watered'], 'ing');
  S('g7u10', '{Was} you sleeping at ten?', ['Were', 'Did', 'Do'], 'were');
  S('g7u10', 'We were {play} soccer at three.', ['playing', 'played', 'plays'], 'ing');

  /* ─── JHS 2 · New Horizon 2 ─── */
  S('g8u1', 'I will {goes} to Mito tomorrow.', ['go', 'went', 'going'], 'will');
  S('g8u1', 'It {} going to rain tonight.', ['is', 'are', 'do'], ['It ___ going to…', 'be going to の be が足りないよ。']);
  S('g8u1', 'Are you going {} visit the garden?', ['to', 'for', 'at'], ['going ___ visit', 'going to のかたちだよ。']);
  S('g8u1', 'I am going to {visiting} Singapore.', ['visit', 'visited', 'visits'], 'tov');
  S('g8u1', 'It will {is} sunny tomorrow.', ['be', 'being', 'was'], 'will');
  S('g8u1', 'My grandmother gave {I} a present.', ['me', 'my', 'mine'], 'obj');
  S('g8u1', 'We call {he} Ken.', ['him', 'his', 'he\'s'], 'obj');
  S('g8u1', 'The news made {I} happy.', ['me', 'my', 'mine'], 'obj');
  S('g8u2', 'If it {will} rain tomorrow, I will stay home.', ['', 'is', 'are'], ['After “If”, no “will” (use the present).', 'If の文の中は will を使わないよ。']);
  S('g8u2', 'I think {what} natto is delicious.', ['that', 'who', 'which'], ['I think ___ … = 〜だと思う', '「〜と思う」は think that。']);
  S('g8u2', '{Which} I was a child, I lived in Mito.', ['When', 'Who', 'Whose'], ['___ I was a child = 子どものころ', '「〜のとき」は When。']);
  S('g8u2', 'Why do you like ramen? — {So} it\'s delicious.', ['Because', 'If', 'When'], ['Why? → Because …', 'Why の答えは Because。']);
  S('g8u2', 'I know {} he likes sushi.', ['that', 'who', 'which'], ['I know ___ … = 〜ということを知っている', 'know that のかたち。']);
  S('g8u2', 'When I {will go} home, I will eat dinner.', ['go', 'went', 'going'], ['After “When”, use the present (no will).', 'When の文の中は will を使わないよ。']);
  S('g8u3', 'I use a computer {} study English.', ['to', 'for', 'at'], ['Why? ___ study = 勉強するために', '「〜するために」は to。']);
  S('g8u3', 'I am happy {hear} that.', ['to hear', 'hearing', 'heard'], ['happy + to + verb = 〜してうれしい', '「〜してうれしい」は happy to。']);
  S('g8u3', 'It is fun {} play the guitar.', ['to', 'for', 'at'], ['It is fun ___ play … = 〜することは楽しい', 'It is … to のかたち。']);
  S('g8u3', 'She has a lot of work {doing}.', ['to do', 'does', 'did'], ['work ___ = するべき仕事', '「するべき」は to do。']);
  S('g8u3', 'I want something {} drink.', ['to', 'for', 'at'], ['something ___ drink = 何か飲むもの', '「飲むもの」は something to drink。']);
  S('g8u3', 'I went to the field {} take pictures.', ['to', 'for', 'at'], ['Why did you go? ___ take pictures.', '「〜するために」は？']);
  S('g8u3', 'I have a lot of homework {} do.', ['to', 'for', 'at'], ['homework ___ do', '「するべき宿題」は？']);
  S('g8u4', 'You {has} to speak English.', ['have', 'having', 'is'], ['You → have to', 'You のときは have to。']);
  S('g8u4', 'You must {saves} water.', ['save', 'saving', 'saved'], 'must');
  S('g8u4', 'You don\'t {} to bring lunch.', ['have', 'must', 'are'], ['don’t ___ to = 〜する必要はない', '「必要はない」は don\'t have to。']);
  S('g8u4', '{Swim} is fun.', ['Swimming', 'Swims', 'Swam'], ['As the subject → -ing', '「〜すること」が主語なら -ing。']);
  S('g8u4', 'I enjoy {talk} with my host family.', ['talking', 'to talk', 'talked'], 'ger');
  S('g8u4', 'She {have} to clean her room.', ['has', 'having', 'is'], ['She → has to', 'She のときは has to。']);
  S('g8u4', 'He finished {read} the book.', ['reading', 'to read', 'reads'], 'ger');
  S('g8u4', 'I enjoy {take} pictures of flowers.', ['taking', 'to take', 'took'], 'ger');
  S('g8u4', 'It started {rain}.', ['raining', 'rains', 'rained'], ['started + -ing', 'started のあとは -ing。']);
  S('g8u5', 'I know how {use} this machine.', ['to use', 'using', 'used'], ['how + to + verb = 〜のしかた', '「〜のしかた」は how to。']);
  S('g8u5', 'Can you show me how {} use it?', ['to', 'for', 'at'], ['how ___ use = 使い方', '「使い方」は how to use。']);
  S('g8u5', 'I am sure {what} this idea helps people.', ['that', 'who', 'which'], ['sure ___ … = きっと〜だ', 'sure that のかたち。']);
  S('g8u5', 'I don\'t know {what} to go.', ['where', 'who', 'which'], ['___ to go = どこへ行けばよいか', '「どこへ」は where。']);
  S('g8u5', 'She taught me how {cook} curry.', ['to cook', 'cooking', 'cooked'], ['how + to + verb = 〜のしかた', '「作り方」は how to cook。']);
  S('g8u5', 'I\'m glad {} you like it.', ['that', 'what', 'who'], ['glad ___ … = 〜でうれしい', 'glad that のかたち。']);
  S('g8u6', 'A volleyball is {small} than a basketball.', ['smaller', 'smallest', 'more small'], 'er');
  S('g8u6', 'This is the {more} interesting book of the three.', ['most', 'much', 'many'], 'est');
  S('g8u6', 'Soccer is {good} than tennis for me.', ['better', 'best', 'well'], ['good → better → best', 'good の比較級は better。']);
  S('g8u6', 'Tom runs as {faster} as Ken.', ['fast', 'fastest', 'more fast'], ['as ___ as → the base form', 'as … as のあいだは、もとの形。']);
  S('g8u6', 'Winter is the {cold} season of the year.', ['coldest', 'colder', 'more cold'], 'est');
  S('g8u6', 'This rose is {big} than that one.', ['bigger', 'biggest', 'very big'], 'er');
  S('g8u6', 'Sunflowers are {} popular than roses in my class.', ['more', 'most', 'very'], ['Long words → more … than.', '長い単語は more をつけるよ。']);
  S('g8u6', 'Mt. Tsukuba is the {higher} mountain in our city.', ['highest', 'high', 'more high'], 'est');
  S('g8u7', 'This park {} visited by many people.', ['is', 'does', 'has'], 'pass');
  S('g8u7', 'English is {speak} in many countries.', ['spoken', 'speaking', 'spoke'], 'pass');
  S('g8u7', 'It is {call} the Cape Floral Region.', ['called', 'calling', 'calls'], 'pass');
  S('g8u7', 'These pictures {was} taken by my father.', ['were', 'is', 'be'], ['These pictures → were', '複数だから were。']);
  S('g8u7', 'Natto is {eat} by many people in Ibaraki.', ['eaten', 'eating', 'ate'], 'pass');
  S('g8u7', 'Kairakuen {made} in 1842.', ['was made', 'makes', 'making'], 'pass');

  /* ─── JHS 3 · New Horizon 3 ─── */
  S('g9u1', 'I have {visit} Hitachi Seaside Park twice.', ['visited', 'visits', 'visiting'], 'pp');
  S('g9u1', 'Have you ever {saw} a red kochia?', ['seen', 'see', 'seeing'], 'pp');
  S('g9u1', 'I have {watch} Japanese anime twice.', ['watched', 'watching', 'watches'], 'pp');
  S('g9u1', 'Eddy has never {eat} natto.', ['eaten', 'eating', 'ate'], 'pp');
  S('g9u1', 'Have you ever {be} to Kyoto?', ['been', 'being', 'was'], ['have been to = 〜へ行ったことがある', '「行ったことがある」は have been to。']);
  S('g9u1', 'She {have} visited Okinawa three times.', ['has', 'having', 'is'], ['She → has + past participle', 'She のときは has。']);
  S('g9u2', 'I have lived here {since} five years.', ['for', 'from', 'ago'], ['Five years is a length of time → for.', '期間は for。']);
  S('g9u2', 'I have just {finish} my homework.', ['finished', 'finishing', 'finishes'], 'pp');
  S('g9u2', 'I haven\'t eaten lunch {already}.', ['yet', 'ago', 'since'], ['not … ___ = まだ〜していない', '否定文の「まだ」は yet。']);
  S('g9u2', 'How long {} you lived in Tsukuba?', ['have', 'are', 'do'], ['How long ___ you lived …?', '継続の疑問文は have。']);
  S('g9u2', 'I have known her {for} 2020.', ['since', 'from', 'ago'], ['A starting point (a year) → since', '「〜から」は since。']);
  S('g9u2', 'It has {rain} since this morning.', ['rained', 'raining', 'rains'], 'pp');
  S('g9u3', 'It is important {} us to understand this problem.', ['for', 'to', 'at'], ['It is … ___ us to … = 私たちにとって', '「〜にとって」は for。']);
  S('g9u3', 'I want everyone {know} about this problem.', ['to know', 'knowing', 'knows'], ['want + person + to + verb', 'want 人 to のかたち。']);
  S('g9u3', 'People helped sea otters {lived} safely.', ['live', 'lives', 'living'], ['help + person/animal + the base form', 'help 人 のあとは、もとの形。']);
  S('g9u3', 'My mother let me {to} go out.', ['', 'for', 'at'], ['let + person + the base form (no to)', 'let 人 のあとに to はいらないよ。']);
  S('g9u3', 'It is easy {} me to read this book.', ['for', 'to', 'at'], ['It is … ___ me to … = 私にとって', '「〜にとって」は for。']);
  S('g9u3', 'I want you {help} me.', ['to help', 'helping', 'helped'], ['want + person + to + verb', 'want 人 to のかたち。']);
  S('g9u4', 'Look at the boy {play} soccer.', ['playing', 'played', 'plays'], ['the boy ___ soccer = サッカーをしている男の子', '「〜している」は -ing。']);
  S('g9u4', 'This is a car {make} in Japan.', ['made', 'making', 'makes'], ['a car ___ in Japan = 日本で作られた車', '「〜された」は過去分詞。']);
  S('g9u4', 'The girl {sing} on the stage is my sister.', ['singing', 'sings', 'sang'], ['the girl ___ = 歌っている女の子', '「〜している」は -ing。']);
  S('g9u4', 'I have a cat {name} Tama.', ['named', 'naming', 'names'], ['a cat ___ Tama = タマという名前のねこ', '「〜と名づけられた」は named。']);
  S('g9u4', 'I don\'t know {that} to do.', ['what', 'who', 'whose'], ['___ to do = 何をすればよいか', '「何を」は what。']);
  S('g9u4', 'This is a book {write} by Natsume Soseki.', ['written', 'writing', 'wrote'], ['a book ___ by … = 〜によって書かれた本', '「書かれた」は written。']);
  S('g9u5', 'The girl {which} is singing is my sister.', ['who', 'what', 'where'], 'who');
  S('g9u5', 'This is the flower {who} I like.', ['that', 'what', 'where'], 'that');
  S('g9u5', 'This is a picture {who} I found on the internet.', ['that', 'whose', 'where'], 'that');
  S('g9u5', 'He is a leader {which} everyone likes.', ['who', 'what', 'where'], 'who');
  S('g9u5', 'I have a friend {which} lives in Canada.', ['who', 'what', 'where'], 'who');
  S('g9u5', 'This is a bus {who} goes to Tsukuba Station.', ['that', 'whose', 'where'], 'that');
  S('g9u5', 'It is from {myself}.', ['me', 'I', 'my'], ['from ___ → from me.', 'from のあとは me。']);
  S('g9u6', 'I wish I {can} go to school.', ['could', 'will', 'am'], 'wish');
  S('g9u6', 'If I {have} a lot of money, I would travel.', ['had', 'has', 'having'], 'wish');
  S('g9u6', 'If I were you, I {will} study harder.', ['would', 'am', 'was'], ['If I were … , I ___ … (would)', '仮定法は would。']);
  S('g9u6', 'I wish I {am} a bird.', ['were', 'is', 'be'], ['I wish I ___ … (were)', '仮定法の be は were。']);
  S('g9u6', 'If I {am} rich, I would build a school.', ['were', 'is', 'be'], ['If I ___ … , I would … (were)', '仮定法の be は were。']);
  S('g9u6', 'I wish I {have} a dog.', ['had', 'has', 'having'], 'wish');

  function s3() { return K.s3; }

  window.FP_BANK = B;
  /* the garden each unit grows in (the photo, the flower and the fact) */
  window.FP_GARDEN_OF = function (u) {
    var g = +u.slice(1, 2), n = +u.slice(3);
    if (g <= 6) return 'nemophila';
    if (g === 7) return n <= 5 ? 'tulip' : 'rose';
    if (g === 8) return n <= 3 ? 'plum' : 'sunflower';
    return 'kochia';
  };
})();
