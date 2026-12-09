/* 🧠 Extra quiz questions (Nov 2026): every unit now has at least 20 (built-in + teacher questions).
   Same line format and rules as data/esQuiz.ts and data/jhsQuiz.ts:
     unit | question | Japanese help | RIGHT answer | wrong 1 ; wrong 2 ; wrong 3 | picture (optional)
   - Exactly ONE right option. Wrong options are clearly wrong (grammar: truly ungrammatical, not "also OK").
   - Words from that unit. No facts that change over time (no presidents, prime ministers, "tallest building", records).
   Some ideas come from Renjith's own question list (Questions.docx): to-infinitive, superlative, passive, hint quizzes. */

export const EXTRA_RAW: Record<string, string> = {
/* ======================= ES ======================= */
g3: `
u1|Where is the Taj Mahal?|タージ・マハルはどこの国？|India|Brazil;Kenya;Canada|🕌
u1|Where is Seoul?|ソウルはどこの国？|Korea|China;Japan;Italy|🏙️
u1|Where is the Statue of Liberty?|自由の女神はどこの国？|America|France;Australia;Egypt|🗽
u1|Where are koalas from?|コアラはどこの国の動物？|Australia|Kenya;Brazil;Korea|🐨
u1|Where is the Amazon River?|アマゾン川はどこの国？|Brazil|India;Canada;Japan|🏞️
u1|Where can you see giraffes and zebras in the wild?|野生のキリンやシマウマがいる国は？|Kenya|Canada;Korea;France|🦒
u1|Where are curry and naan from?|カレーとナンはどこの国の料理？|India|Canada;Italy;Korea|🍛
u1|Where is the Great Wall?|万里の長城はどこの国？|China|Egypt;Brazil;America|🧱
u1|Where is kimchi from?|キムチはどこの国の料理？|Korea|France;Kenya;Australia|🥬
u1|“Hello, I’m Mia.” You say …|「こんにちは、ミアです」と言われたら？|Hello, I’m Ken.|Good night.;Goodbye.;See you.|👋
u1|“Where are you from?” (日本) You say …|「出身は？」（日本）|I’m from Japan.|I’m Japan.;I’m from Ken.;I like Japan.|🗾
u3|3 + 4 = ?|3たす4は？|seven|six;eight;nine|🧮
u3|8 + 8 = ?|8たす8は？|sixteen|fifteen;eighteen;fourteen|🧮
u3|11 + 3 = ?|11たす3は？|fourteen|thirteen;twelve;seventeen|🧮
u3|20 − 3 = ?|20ひく3は？|seventeen|seven;thirteen;eighteen|🧮
u3|How many legs does an octopus have?|タコの足は何本？|eight|six;ten;four|🐙
u3|How many legs does an insect have?|昆虫の足は何本？|six|four;eight;two|🐜
u3|How many months are in a year?|1年は何か月？|twelve|ten;eleven;twenty|🗓️
u3|What number is between eight and ten?|8と10の間の数は？|nine|seven;eleven;six|🔢
u3|How many fingers are on two hands?|両手の指は何本？|ten|eight;twelve;five|🙌
u3|How many wheels does a bicycle have?|自転車のタイヤはいくつ？|two|three;four;one|🚲
u4|What color is a strawberry?|イチゴの色は？|red|blue;black;gray|🍓
u4|What color is an orange?|オレンジの色は？|orange|blue;purple;gray|🍊
u4|What color is milk?|牛乳の色は？|white|black;green;orange|🥛
u4|What color is a tomato?|トマトの色は？|red|blue;purple;gray|🍅
u4|What color is an eggplant?|ナスの色は？|purple|pink;yellow;orange|🍆
u4|What color is a lemon?|レモンの色は？|yellow|blue;black;purple|🍋
u4|What colors is a panda?|パンダの色は？|black and white|red and blue;pink and green;yellow and orange|🐼
u4|What color is a polar bear?|シロクマの色は？|white|blue;pink;green|🐻‍❄️
u4|What color is a flamingo?|フラミンゴの色は？|pink|blue;green;black|🦩
u4|What color is a Halloween pumpkin?|ハロウィンのカボチャの色は？|orange|blue;pink;purple|🎃
u4|“Do you like blue?” (Yes) You say …|「青は好き？」（はい）|Yes, I do.|No, I don’t.;I’m blue.;Yes, I like.|💙
u4|“Do you like green?” (No) You say …|「緑は好き？」（いいえ）|No, I don’t.|Yes, I do.;No, I’m green.;I don’t green.|💚
`,
g4: `
u8|You buy food and drinks here. It is open 24 hours.|24時間開いていて食べ物や飲み物を買う所は？|convenience store|hospital;shrine;library|🌙
u8|You buy flowers here.|花を買う所は？|flower shop|bakery;bank;gym|💐
u8|A cook makes your dinner here.|料理人が作ったご飯を食べる所は？|restaurant|post office;station;pool|🧑‍🍳
u8|You keep your money here.|お金を預ける所は？|bank|park;flower shop;fire station|💰
u8|You play on the swings and slides here.|ブランコやすべり台で遊ぶ所は？|park|bank;hospital;station|🛝
u8|At school, you see the school nurse here.|学校で保健の先生がいる所は？|school nurse’s office|music room;computer room;library|🩹
u8|At school, you play the recorder and sing here.|学校でリコーダーを吹いたり歌ったりする所は？|music room|restroom;teachers’ office;entrance|🎶
u8|At school, you play basketball inside here.|学校の中でバスケットボールをする所は？|gym|library;classroom;restroom|🏀
u8|You visit it at New Year. It has a torii gate.|鳥居があって初もうでに行く所は？|shrine|supermarket;bakery;station|⛩️
u8|“Where is the station?” Which is a good answer?|「駅はどこ？」に合う答えは？|It’s next to the park.|It’s a station.;I like the station.;Yes, it is.|🗺️
`,
g5: `
talk|Your friend says “How are you?” You say …|「元気？」と聞かれたら？|I’m good.|You’re welcome.;Me, too.;Good luck!
talk|You want to ask your friend the same question. You say …|相手にも聞き返すときは？|How about you?|No, thank you.;Excuse me.;It’s my turn.
talk|Your friend is from Hokkaido. You think it’s cool. You say …|すごいと思ったら？|Cool.|I’m sorry.;No, thank you.;Pardon?
talk|You don’t want more cake. You say …|ケーキのおかわりがいらないときは？|No, thank you.|Good luck!;Me, too.;It’s my turn.
talk|It’s time for you to play the game. You say …|自分の番のときは？|It’s my turn.|It’s your turn.;You, too.;I see.
talk|Your friend has a test tomorrow. You say …|明日テストの友だちに？|Good luck!|I’m sorry.;Me, too.;You’re welcome.
talk|You need time to think. You say …|考える時間がほしいときは？|Let me see.|Good job.;You’re welcome.;Nice talking to you.
talk|“Nice talking to you.” You say …|「話せて楽しかった」と言われたら？|You, too.|I’m sorry.;You’re welcome.;Let me see.
talk|You stepped on your friend’s foot. You say …|友だちの足をふんでしまったら？|I’m sorry.|Good job.;Cool.;Me, too.
talk|Your friend says “I got a new bike!” You say …|「新しい自転車を買ったよ！」と言われたら？|That’s nice.|I’m sorry.;No, thank you.;Excuse me.
talk|Your friend says something surprising. You say …|びっくりする話を聞いたら？|Really?|You’re welcome.;Good luck!;No, thank you.
talk|Your friend says the right answer. You say …|友だちが正しいことを言ったら？|That’s right.|I’m sorry.;Pardon?;Excuse me.
talk|You don’t know the answer. You say …|答えがわからないときは？|I don’t know.|You’re welcome.;Good luck!;Me, too.
talk|Now you understand. You say …|わかった！というときは？|Oh, I see.|Pardon?;Good luck!;No, thank you.
u2|What month comes just after July?|7月のすぐ次の月は？|August|June;September;October|🗓️
u2|Tanabata is in …|七夕は何月？|July|March;May;December|🎋
u2|Halloween is in …|ハロウィンは何月？|October|August;April;June|🎃
u2|How do you say “21st”?|「21st」の読み方は？|twenty-first|twenty-one;twentieth;twenty-third|🔢
u2|The last month of the year is …|1年の最後の月は？|December|January;November;July|🗓️
u2|New Year’s Day is …|元日はいつ？|January 1st|December 31st;January 2nd;February 1st|🎍
u2|How do you say “2nd”?|「2nd」の読み方は？|second|two;twelfth;twentieth|🥈
u3|Fish can … but they can’t walk.|魚ができることは？|swim|fly;sing;cook|🐟
u3|Most birds can … in the sky.|鳥が空でできることは？|fly|cook;read;play the guitar|🐦
u3|“Can you play the piano?” (No) You say …|「ピアノを弾ける？」（いいえ）|No, I can’t.|Yes, I can.;No, I don’t.;I can’t piano.|🎹
u3|You hit this instrument with sticks. It goes “boom boom”.|スティックでたたいて「ドンドン」と鳴る楽器は？|drum|violin;recorder;harmonica|🔊
u3|You hold this small instrument at your mouth and move it left and right.|口に当てて左右に動かして吹く小さな楽器は？|harmonica|piano;drum;xylophone|🎵
u3|This smart sea animal jumps out of the water.|水から跳ねる賢い海の動物は？|dolphin|crab;jellyfish;sea turtle|🌊
u3|This sea animal has a hard shell and lays eggs on the beach.|かたいこうらがあり浜辺で卵を産む海の動物は？|sea turtle|shark;jellyfish;dolphin|🏖️
u3|You didn’t sleep last night. You feel …|昨夜寝ていないと…|sleepy|hungry;thirsty;happy|🥱
u3|You want some water. You are …|水が飲みたいときは？|thirsty|hungry;sleepy;cold|🚰
u3|“How’s the weather?” (☔) You say …|「天気は？」（☔）|It’s rainy.|It’s sunny.;It’s snowy.;It’s windy.|☔
u3|You have a big test today. You feel …|今日大きなテストがある。気持ちは？|nervous|hungry;thirsty;sunny|📝
u8|This person takes care of animals at the zoo.|動物園で動物の世話をする人は？|zookeeper|pilot;baker;writer|🦁
u8|This person helps doctors and sick people at a hospital.|病院で医者や患者を助ける人は？|nurse|farmer;comedian;astronaut|🏥
u8|This person sings songs on stage.|ステージで歌を歌う人は？|singer|vet;farmer;baker|🎤
u8|This person makes computer programs.|コンピュータのプログラムを作る人は？|programmer|zookeeper;fire fighter;baker|💻
u8|This person helps people on a plane and serves drinks.|飛行機で乗客を助け飲み物を出す人は？|flight attendant|farmer;vet;writer|✈️
u8|This person catches bad people.|悪い人をつかまえる人は？|police officer|baker;singer;nurse|🚓
u8|This person climbs very high mountains.|とても高い山に登る人は？|mountaineer|cook;nurse;programmer|🏔️
u8|My father’s brother is my …|父の兄弟は？|uncle|aunt;cousin;grandfather|👨‍👩‍👧
u8|My aunt’s child is my …|おばの子どもは？|cousin|uncle;brother;grandfather|👨‍👩‍👧
u8|He helps everyone and says nice things. He is …|みんなを助けてやさしいことを言う人は？|kind|shy;sleepy;busy|💗
`,
/* ======================= JHS ======================= */
g7: `
u0|It’s 9 p.m. You go to bed. You say …|夜、寝るときに言うのは？|Good night.|Good morning.;Nice to meet you.;Hello.
u0|You meet a new classmate. You say …|新しいクラスメイトに初めて会ったら？|Nice to meet you.|Good night.;Goodbye.;You’re welcome.
u0|I ___ tennis.|私はテニスが好きです。|like|am;is;are
u0|___ you like music? — Yes, I do.|あなたは音楽が好きですか。|Do|Are;Is;Am
u0|“Do you like cats?” (No) You answer …|「ネコは好き？」（いいえ）|No, I don’t.|No, I’m not.;No, it isn’t.;Yes, I do.
u0|My ___ is Yuki.|私の名前はユキです。|name|morning;like;meet
u0|“What’s your name?” Which is a good answer?|「名前は？」に合う答えは？|I’m Kenta.|I like Kenta.;Yes, I am.;Good morning.
u0|Which word starts with the same sound as “cat”?|catと同じ音で始まる語は？|cake|city;name;nice
u0|Which word starts with the same sound as “dog”?|dogと同じ音で始まる語は？|desk|bed;good;pen
u0|Which word has the same vowel sound as “cake”?|cakeと同じ母音の語は？|name|cat;pen;dog
u0|“Hi! How are you?” You answer …|「やあ、元気？」|I’m fine, thank you.|Nice to meet you, too.;I’m Kenta.;Good night.
u0|I ___ Mika. Nice to meet you.|私はミカです。はじめまして。|am|is;are;do
u0|“See you tomorrow!” You answer …|「また明日！」と言われたら？|See you!|Nice to meet you.;Good morning.;Yes, I do.
u0|Good ___! It’s 7 a.m.|朝7時のあいさつ|morning|night;meet;name
u1|I ___ in the tennis club.|私はテニス部です。|am|is;are;do
u1|___ you play basketball? — No, I don’t.|あなたはバスケットボールをしますか。|Do|Are;Is;Am
u1|I ___ rugby every Sunday.|私は毎週日曜日にラグビーをします。|play|am;is;are
u1|“Are you a rugby fan?” (Yes) You answer …|「ラグビーファン？」（はい）|Yes, I am.|Yes, I do.;Yes, you are.;Yes, it is.
u1|I am not hungry. = ___ not hungry.|I am not の短縮形|I’m|I’re;Am;Im’
u1|What is 30 + 20?|30たす20は？|fifty|fifteen;forty;sixty
u1|What is 100 − 10?|100ひく10は？|ninety|nineteen;eighty;hundred
u1|How do you say “13”?|13を英語で|thirteen|thirty;three;thirty-one
u1|I ___ anime. I watch it every day.|私はアニメが大好きです。|love|am;are;don’t
u1|“Do you like comics?” (No) You answer …|「漫画は好き？」（いいえ）|No, I don’t.|No, I’m not.;No, you don’t.;Yes, I am.
u1|I ___ the art club.|私は美術部に入ります。|join|am;is;are
u1|“Are you twelve?” (Yes) You answer …|「12歳？」（はい）|Yes, I am.|Yes, I do.;Yes, it is.;No, I’m not.
u2|He is a robot. He is blue. He likes dorayaki. Who is he?|青いロボットでどら焼きが好き|Doraemon|Anpanman;Pikachu;Mario
u2|She is a white cat. She has a red ribbon. Who is she?|赤いリボンの白いネコ|Hello Kitty|Doraemon;Mickey Mouse;Snoopy
u2|He is a hero. His face is bread. He helps hungry people. Who is he?|顔がパンのヒーロー|Anpanman|Baikinman;Doraemon;Conan
u2|It is an animal. It can jump high. It lives in Australia. What is it?|高くジャンプするオーストラリアの動物|kangaroo|koala;panda;penguin
u2|___ is my sister, Emi.|こちらは私の姉のエミです。|This|He;It;They
u2|Ms. Green ___ a teacher from Canada.|グリーン先生はカナダ出身の先生です。|is|are;am;be
u2|“Is Mr. Brown from America?” (No) You answer …|「ブラウン先生はアメリカ出身？」（いいえ）|No, he isn’t.|No, she isn’t.;No, he doesn’t.;No, I’m not.
u2|She is good ___ cooking.|彼女は料理が得意です。|at|in;on;for
u2|Can you ___ Chinese? — Yes, I can.|中国語を話せますか。|speak|speaks;speaking;to speak
u2|I ___ cook well. I’m not good at it.|私は上手に料理できません。|can’t|can;am;don’t can
u2|“Here you are.” You say …|「はい、どうぞ」と渡されたら？|Thank you.|You’re welcome.;Excuse me.;I see.
u2|He ___ English very well.|彼は英語をとても上手に話せます。|can speak|cans speak;can speaks;can speaking
u3|The day after Tuesday is …|火曜日の次の日は？|Wednesday|Monday;Thursday;Friday
u3|The day before Sunday is …|日曜日の前の日は？|Saturday|Monday;Friday;Thursday
u3|___ do you play tennis? — On Sundays.|いつテニスをしますか。|When|Where;Who;What
u3|___ is your favorite singer?|好きな歌手はだれ？|Who|Where;When;How
u3|___ do you live? — I live in Tsukuba.|どこに住んでいますか。|Where|When;Who;What
u3|“When is your birthday?” Which is a good answer?|「誕生日はいつ？」|It’s October 3rd.|It’s in Tsukuba.;I’m twelve.;It’s my cake.
u3|The eighth month of the year is …|1年の8番目の月は？|August|October;June;March
u3|How do you say “1st”?|「1st」の読み方は？|first|one;once;firth
u3|“Who is that man?” Which is a good answer?|「あの男の人はだれ？」|He is our new teacher.|It is a pen.;He is in the gym.;He is fine.
u3|“How do you come to school?” (自転車) You answer …|自転車で来るときは？|I come by bike.|I come by a bike.;I come on bike.;I come with bike.
u3|What ___ is it today? — It’s Friday.|今日は何曜日ですか。|day|time;date;month
u3|My favorite ___ is P.E.|好きな教科は体育です。|subject|sport;food;color
u3|___ is my bag? — It’s on the desk.|私のかばんはどこ？|Where|What;Who;When
u4|___ many dogs do you have? — I have two.|犬を何匹飼っていますか。|How|What;Who;When
u4|What ___ is it? — It’s three o’clock.|何時ですか。|time|day;sport;many
u4|What ___ do you play? — I play soccer.|何のスポーツをしますか。|sport|time;many;day
u4|“What time is it?” (7:00) You answer …|7時のときは？|It’s seven o’clock.|It’s seven time.;It’s seven hours.;I’m seven.
u4|I have two ___.|私はネコを2匹飼っています。|cats|cat;a cat;cat’s
u4|___ careful! The road is busy.|気をつけて！|Be|Are;Is;Do
u4|___ at this picture.|この写真を見て。|Look|Looks;Looking;To look
u4|___ worry. It’s OK.|心配しないで。|Don’t|Not;No;Doesn’t
u4|Kiwi birds and many sheep live in …|キーウィとたくさんの羊がいる国は？|New Zealand|Canada;India;China
u4|12:00 in the daytime is …|昼の12時は？|noon|night;morning;a.m.
u4|“How many brothers do you have?” Which is a good answer?|「兄弟は何人？」|I have one brother.|I have one brothers.;I am one brother.;Yes, I do.
u4|Let’s ___ tennis after school.|放課後テニスをしよう。|play|plays;playing;to play
u4|I eat lunch ___ noon.|正午に昼食を食べます。|at|in;on;of
u5|He eats mushrooms. He jumps very well. He wears a red cap. Who is he?|キノコを食べてジャンプが得意、赤い帽子|Mario|Doraemon;Anpanman;Pikachu
u5|It lives in Australia. It eats leaves. It sleeps a lot. What is it?|オーストラリアで葉を食べてよく寝る動物|koala|kangaroo;penguin;shark
u5|My father ___ coffee every morning.|父は毎朝コーヒーを飲みます。|drinks|drink;drinking;is drink
u5|She ___ English and Japanese.|彼女は英語と日本語を話します。|speaks|speak;speaking;is speak
u5|Ken ___ like tomatoes.|ケンはトマトが好きではありません。|doesn’t|don’t;isn’t;not
u5|“Does your sister play the piano?” (Yes) You answer …|「お姉さんはピアノを弾く？」（はい）|Yes, she does.|Yes, she is.;Yes, he does.;Yes, I do.
u5|___ your father cook? — Yes, he does.|お父さんは料理をしますか。|Does|Do;Is;Are
u5|My brother ___ in Hawaii on weekends.|兄は週末ハワイでサーフィンをします。|surfs|surf;surfing;is surf
u5|He ___ as a tour guide.|彼はツアーガイドとして働いています。|works|work;working;is work
u5|My cousin is ten ___ old.|いとこは10歳です。|years|year;age;olds
u5|The restaurant is popular. Many people ___ there.|そのレストランは人気で多くの人が食事をします。|eat|eats;eating;is eat
u6|This is Kenta. I play soccer with ___.|ケンタとサッカーをします。|him|he;his;he’s
u6|Is this Yumi’s bag? — Yes, it’s ___.|由美のかばん？—はい、彼女のです。|hers|her;she;she’s
u6|___ do you like, tea or coffee? — I like tea.|紅茶とコーヒー、どちらが好き？|Which|Whose;Who;Where
u6|Those are my friends. Do you know ___?|あれは私の友だち。彼らを知っている？|them|they;their;theirs
u6|This is our classroom. It’s ___.|これは私たちの教室。私たちのものです。|ours|our;us;we
u6|___ don’t we see a rakugo show?|落語を見に行きませんか。|Why|What;How;Which
u6|Whose racket is this? — It’s ___.|だれのラケット？—私のです。|mine|my;me;I
u6|Please look at ___. I’m here!|私を見て！ここだよ！|me|my;mine;I
u6|“Whose shoes are these?” Which is a good answer?|「これはだれのくつ？」|They are Ken’s.|They are Ken.;It is Ken.;Yes, they are.
u6|I know Mr. Smith. I like ___ class.|スミス先生の授業が好きです。|his|him;he;he’s
u6|Be careful ___ the hot tea.|熱いお茶に気をつけて。|with|at;to;in
u6|“How old is your sister?” Which is a good answer?|「お姉さんは何歳？」|She is fifteen.|She is fine.;She is tall.;She is my sister.
u7|What are you ___? — I’m doing my homework.|何をしているの？|doing|do;does;did
u7|She is ___ a letter now.|彼女は今手紙を書いています。|writing|write;writes;writeing
u7|They are ___ in the pool.|彼らはプールで泳いでいます。|swimming|swiming;swim;swims
u7|“Is he sleeping?” (No) You answer …|「彼は寝ている？」（いいえ）|No, he isn’t.|No, he doesn’t.;No, he wasn’t.;No, I’m not.
u7|Look! The dog ___ running.|見て！犬が走っている。|is|are;am;does
u7|___ exciting!|なんてわくわくするんだ！|How|What;Who;Why
u7|I’m looking forward ___ the trip.|旅行を楽しみにしています。|to|for;at;on
u7|We ___ dinner now.|私たちは今夕食を食べています。|are eating|is eating;eats;eating
u7|What’s ___? — Not much.|どうしたの？—別に。|up|in;at;for
u7|“What is Ken doing?” Which is a good answer?|「ケンは何をしている？」|He is talking with Mika.|He talks with Mika yesterday.;He is talk with Mika.;Yes, he is.
u7|I’m sorry I’m ___. The bus was slow.|遅れてごめんなさい。|late|busy;free;funny
u7|We are ___ souvenirs at the market.|市場でおみやげを買っています。|buying|buy;buyed;buys
u8|What do you want ___ in the future?|将来何になりたい？|to be|be;being;to is
u8|She tries ___ plastic straws.|彼女はプラスチックのストローを減らそうとしています。|to reduce|reduce;reducing;reduces
u8|The children look ___.|子どもたちはうれしそうに見えます。|happy|happily;happiness;to happy
u8|I want ___ some water. I’m thirsty.|のどがかわいた。水が飲みたい。|to drink|drink;drinking;drinks
u8|“What do you want to be?” Which is a good answer?|「何になりたい？」|I want to be a doctor.|I want a doctor.;I want to doctor.;I am a doctor yesterday.
u8|You look ___ today. Are you OK?|今日は疲れて見えるね。大丈夫？|tired|tiredly;to tired;tire
u8|My cousin ___ to become a teacher.|いとこは先生になりたがっています。|wants|want;wanting;is want
u8|Some children in the world can’t get clean ___.|きれいな○○を手に入れられない子どもがいる。|water|chicken;meat;pie
u8|We use ___ bags. We don’t use plastic bags.|私たちは繰り返し使える袋を使います。|reusable|plastic;bad;angry
u8|Kenya is a country in …|ケニアはどの大陸の国？|Africa|Asia;Europe;South America
u8|I want to ___ a volunteer.|ボランティアになりたい。|become|becomes;becoming;became
u8|“Do you want to help?” (Yes) You answer …|「手伝いたい？」（はい）|Yes, I do.|Yes, I am.;Yes, I want.;Yes, I help.
u8|We should ___ other cultures.|他の文化を尊重するべきです。|respect|respects;respecting;respected
u8|He looks ___ in his new jacket.|新しいジャケットを着た彼はかっこよく見えます。|cool|coolly;to cool;cooling
u9|I ___ my grandparents last winter.|去年の冬、祖父母を訪ねました。|visited|visit;visits;visiting
u9|We ___ New Year’s cards last week.|先週、年賀状を書きました。|wrote|writed;write;writing
u9|I ___ a good fortune slip at the shrine yesterday.|昨日、神社でよいおみくじを引きました。|got|get;getted;gets
u9|She ___ a new tablet last month.|彼女は先月新しいタブレットを買いました。|bought|buyed;buy;buys
u9|“Did you go skiing?” (No) You answer …|「スキーに行った？」（いいえ）|No, I didn’t.|No, I don’t.;No, I wasn’t.;No, I’m not.
u9|We ___ a lot of time at home last week.|先週は家で多くの時間を過ごしました。|spent|spended;spend;spends
u9|___ you meet your cousins? — Yes, I did.|いとこに会いましたか。|Did|Do;Were;Are
u9|He ___ back home last night.|彼は昨夜家に戻ってきました。|came|comed;come;comes
u9|“What did you do on New Year’s Eve?” Which is a good answer?|「大みそかに何をした？」|I watched TV with my family.|I watch TV tomorrow.;Yes, I did.;I’m watching TV.
u9|We ___ toshikoshi soba last night.|昨夜、年越しそばを食べました。|ate|eated;eats;eating
u9|I ___ a wish at the shrine yesterday.|昨日、神社で願いごとをしました。|made|maked;make;makes
u10|We ___ in the chorus contest last month.|先月、合唱コンクールに出ました。|were|was;are;is
u10|“Was the trip fun?” (Yes) You answer …|「旅行は楽しかった？」（はい）|Yes, it was.|Yes, it is.;Yes, I was.;Yes, it did.
u10|I ___ sleeping at 10 p.m. last night.|昨夜10時は寝ていました。|was|were;am;did
u10|What ___ you doing then? — I was reading.|その時何をしていたの？|were|was;did;are
u10|There ___ many tents at the campground yesterday.|昨日、キャンプ場にたくさんのテントがありました。|were|was;is;are
u10|___ there a hot spring near the campground? — Yes, there is.|キャンプ場の近くに温泉はありますか。|Is|Are;Was;Does
u10|We ___ the contest last week! We are so happy.|先週コンテストで優勝しました！|won|winned;win;wins
u10|“Were they at home?” (No) You answer …|「彼らは家にいた？」（いいえ）|No, they weren’t.|No, they didn’t.;No, they aren’t.;No, we weren’t.
u10|I was ___ at first, but the event was fun.|最初は退屈でしたが、行事は楽しかったです。|bored|bore;boredly;to bore
u10|It ___ snowing when I got up.|起きたとき雪が降っていました。|was|were;is;did
u10|This is my best ___ of this year.|今年一番の思い出です。|memory|memories;remember;memorize
`,
g8: `
u0|I ___ to Hokkaido last spring.|去年の春、北海道へ行きました。|went|go;goed;going
u0|We ___ ramen in Sapporo last week.|先週、札幌でラーメンを食べました。|ate|eat;eated;eating
u0|I ___ a new friend last month.|先月、新しい友だちができました。|made|make;maked;making
u0|She ___ a great time at the zoo yesterday.|昨日、彼女は動物園でとても楽しく過ごしました。|had|has;haved;having
u0|My father ___ instant noodles for lunch yesterday.|昨日、父は昼食にインスタントラーメンを作りました。|made|makes;maked;make
u0|I ___ a lot of pictures last Sunday.|先週の日曜日に写真をたくさん撮りました。|took|take;taked;takes
u0|“Did you enjoy your vacation?” (Yes) You answer …|「休暇は楽しかった？」（はい）|Yes, I did.|Yes, I do.;Yes, I was.;Yes, I enjoyed.
u0|___ the way, did you see the new movie?|ところで、新しい映画を見た？|By|On;In;At
u0|I ___ my friend at the station yesterday.|昨日、駅で友だちに会いました。|met|meet;meeted;meets
u0|Instant ramen was first made in …|インスタントラーメンが最初に作られた国は？|Japan|Italy;France;America
u0|___ you study during the vacation? — Yes, I did.|休みの間に勉強しましたか。|Did|Do;Were;Are
u0|I didn’t ___ to the beach last week.|先週は海に行きませんでした。|go|went;goes;going
u0|We ___ in a hotel in Okinawa last spring.|去年の春、沖縄のホテルに泊まりました。|stayed|stay;staied;stays
u0|“Where did you go?” Which is a good answer?|「どこへ行ったの？」|I went to Kyoto.|I go to Kyoto yesterday.;Yes, I did.;I’m going there.
u0|I ___ my homework before the vacation ended.|休みが終わる前に宿題を終えました。|finished|finish;finishing;finishs
u0|Actually, I ___ the same book last year.|実は去年同じ本を読みました。|read|readed;reads;reading
u1|I ___ going to visit my uncle next week.|来週おじを訪ねるつもりです。|am|is;are;will
u1|We are going to ___ the museum.|私たちは博物館を訪れるつもりです。|visit|visits;visiting;visited
u1|I think it ___ be sunny tomorrow.|明日は晴れると思います。|will|is;going;does
u1|“What will you do this weekend?” Which is a good answer?|「週末は何をする？」|I will clean my room.|I cleaned my room.;Yes, I will.;I will cleaning my room.
u1|Singapore uses the Singapore …|シンガポールのお金の単位は？|dollar|yen;won;euro
u1|Our flight will ___ at the airport at 3 p.m.|飛行機は午後3時に空港に着きます。|arrive|arrives;arriving;arrived
u1|___ you help me? — Sure.|手伝ってくれますか。|Will|Are;Is;Does
u1|She is going to ___ a reservation.|彼女は予約をするつもりです。|make|makes;making;made
u1|I won’t ___ late. I promise.|遅れません。約束します。|be|am;is;being
u2|___ I’m hungry, I eat a rice ball.|お腹がすくとおにぎりを食べます。|When|That;So;But
u2|I think ___ Kyoto is beautiful.|京都は美しいと思います。|that|if;when;because
u2|___ you are free, let’s eat ramen together.|ひまならいっしょにラーメンを食べよう。|If|That;So;But
u2|I like this ramen ___ the soup is rich.|スープが濃いのでこのラーメンが好きです。|because|because of;to;then
u2|Sapporo is famous ___ miso ramen.|札幌はみそラーメンで有名です。|for|by;at;of
u2|This dish comes ___ Italy.|この料理はイタリア由来です。|from|to;at;by
u2|I’m interested ___ foreign food.|外国の料理に興味があります。|in|on;at;for
u2|Which seasoning is black and salty?|黒くて塩からい調味料は？|soy sauce|butter;sugar;milk
u2|“Do you want to try natto?” Which is a polite “yes”?|「納豆を食べてみる？」ていねいな「はい」は？|I would love to.|I would love.;I love to would.;I would to love.
u2|___ I got home, my mother was cooking.|帰宅したとき、母は料理をしていました。|When|If;That;So
u3|What do you use to see in the dark?|暗い所で見るために使うものは？|a light|a pillow;a towel;a spoon
u3|What do you use to stay dry in the rain?|雨にぬれないために使うものは？|an umbrella|a fork;a guitar;a ball
u3|What do you wear to protect your eyes from the sun?|日差しから目を守るために身につけるものは？|sunglasses|socks;gloves;a scarf
u3|Where do you go to send a letter?|手紙を送るために行く所は？|the post office|the gym;the pool;the bakery
u3|What do you say to start eating in Japan?|食べ始めるときに言うことばは？|Itadakimasu.|Gochisosama.;Oyasumi.;Ittekimasu.
u3|What is something delicious to eat in Italy?|イタリアで食べるとおいしいものは？|pizza|kimchi;sushi;curry and naan
u3|What is a cute animal to see in the wild in Australia?|オーストラリアの野生で見られるかわいい動物は？|a koala|a polar bear;a panda;a tiger
u3|What is a nice thing to wear at a summer festival in Japan?|日本の夏祭りで着るとよいものは？|a yukata|a raincoat;a ski suit;a heavy coat
u3|What are dangerous animals to meet in the ocean?|海で出会うと危険な動物は？|sharks|dolphins;sea turtles;penguins
u4|Students ___ wear uniforms at our school.|私たちの学校では生徒は制服を着なければなりません。|have to|has to;must to;have
u4|You must not ___ your phone in class.|授業中に携帯電話を使ってはいけません。|use|using;to use;uses
u4|He doesn’t have ___ get up early on Sunday.|日曜日、彼は早起きしなくてもいいです。|to|for;at;on
u4|Please take ___ your shoes here.|ここで靴を脱いでください。|off|on;up;in
u4|I feel like ___ something sweet.|何か甘いものが食べたい気分です。|eating|to eat;eat;ate
u4|Thank you for ___ me.|助けてくれてありがとう。|helping|help;to help;helped
u4|Living with a host family ___ fun.|ホストファミリーとの生活は楽しいです。|is|are;am;be
u5|Can you tell me how ___ to the station?|駅への行き方を教えてくれますか。|to get|get;getting;gets
u5|I don’t know ___ to start.|いつ始めればいいかわかりません。|when|who;that;it
u5|This ramp is useful ___ people in wheelchairs.|このスロープは車いすの人に便利です。|for|of;at;by
u5|Universal design is good ___ everyone.|ユニバーサルデザインはみんなにとってよいものです。|for|at;of;in
u5|Please ___ me how to use this tablet.|このタブレットの使い方を教えてください。|show|say;speak;talk
u5|I’m ___ that you will like this design.|きっとこのデザインを気に入りますよ。|sure|surely;sures;to sure
u5|An automatic door opens when you ___ near it.|自動ドアは近づくと開きます。|come|comes;coming;came
u5|My grandmother taught me ___ to cook rice.|祖母はご飯の炊き方を教えてくれました。|how|what;who;that
u6|What is the tallest mountain in the world?|世界で一番高い山は？|Mt. Everest|Mt. Fuji;Mt. Tsukuba;Mt. Kilimanjaro
u6|What is the biggest lake in Japan?|日本で一番大きい湖は？|Lake Biwa|Lake Kasumigaura;Lake Towada;Lake Ashi
u6|What is the smallest prefecture in Japan?|日本で一番小さい都道府県は（面積）？|Kagawa|Hokkaido;Ibaraki;Tokyo
u6|What is the largest prefecture in Japan?|日本で一番大きい都道府県は（面積）？|Hokkaido|Kagawa;Ibaraki;Okinawa
u6|What is the fastest land animal?|陸上で一番速い動物は？|the cheetah|the lion;the horse;the elephant
u6|What is the tallest animal?|一番背が高い動物は？|the giraffe|the elephant;the horse;the kangaroo
u6|What is the smallest country in the world?|世界で一番小さい国は？|Vatican City|Russia;Japan;China
u6|What is the biggest country in the world (by size)?|世界で一番大きい国は（面積）？|Russia|Japan;Italy;Kenya
u7|What language is spoken in New Zealand?|ニュージーランドで話されている言語は？|English|French;Chinese;Korean
u7|What language is spoken in France?|フランスで話されている言語は？|French|Spanish;German;Japanese
u7|Where is the won used?|ウォンが使われている国は？|South Korea|China;Japan;India
u7|Who was Botchan written by?|『坊っちゃん』はだれによって書かれた？|Natsume Soseki|Akutagawa Ryunosuke;Miyazawa Kenji;Dazai Osamu
u7|Who was Kinkakuji built by?|金閣寺はだれによって建てられた？|Ashikaga Yoshimitsu|Ashikaga Yoshimasa;Oda Nobunaga;Tokugawa Ieyasu
u7|What is eaten by pandas?|パンダが食べるものは？|bamboo|fish;meat;rice
u7|Where were fireworks first made?|花火が最初に作られた国は？|China|America;France;Japan
u7|What vegetable is used to make jack-o’-lanterns?|ジャック・オー・ランタンに使われる野菜は？|pumpkins|carrots;potatoes;tomatoes
`,
g9: `
u1|I have been ___ Okinawa twice.|沖縄に2回行ったことがあります。|to|for;of;from
u1|She has ___ the movie three times.|彼女はその映画を3回見たことがあります。|seen|saw;see;seeing
u1|“Have you ever been to Osaka?” (Yes) You answer …|「大阪に行ったことある？」（はい）|Yes, I have.|Yes, I did.;Yes, I am.;Yes, I been.
u1|How many times ___ you read this comic?|この漫画を何回読んだことがありますか。|have|are;were;has
u1|I have never ___ a horse.|馬に乗ったことがありません。|ridden|rode;ride;riding
u1|It ___ said that anime is popular around the world.|アニメは世界中で人気があると言われています。|is|has;are;does
u1|We have ___ this song many times.|この歌を何度も聞いたことがあります。|heard|hear;heared;hearing
u1|Ken ___ never been to a foreign country.|ケンは外国に行ったことがありません。|has|have;is;was
u1|I ___ watched this anime before.|このアニメを前に見たことがあります。|have|am;was;did
`,
};
