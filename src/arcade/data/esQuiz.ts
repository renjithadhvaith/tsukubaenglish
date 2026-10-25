/* 🧠 ES quiz questions (Let’s Try 1 & 2, New Horizon 5 & 6): written for Renjith’s Learning Hub.
   Question ideas inspired by ALTopedia contributors; every question here is our own wording.
   Used by the Fun Zone (Home and each unit’s 🎮 Fun tab) next to the word questions.
   JHS questions live in data/jhsQuiz.ts. Questions the teacher adds in the app (🔑 Teacher → 🧠 Quiz questions)
   are kept in Lovable Cloud (table quiz_questions) and merged in here.

   One line per question:  unit | question | Japanese help | RIGHT answer | wrong 1 ; wrong 2 ; wrong 3 | picture (optional)
   RULES (please keep them when you add questions):
   - Exactly ONE option is right. The three wrong options must be clearly wrong, never "also OK".
     (e.g. "You use it on a rainy day" → umbrella; do NOT add "cap" or "boots" as wrong options.)
   - Use words from that unit, so the class knows them.
   - The picture must not give away the answer unless the question is "What is this?".
   - Never use | or ; inside a question or answer. */

import { JHS_RAW } from './jhsQuiz';

export type EsQ = { g: string; u: string; q: string; ja: string; a: string; x: string[]; pic?: string; id?: string };

const RAW: Record<string, string> = {
/* ======================= Grade 3 · Let’s Try 1 ======================= */
g3: `
u1|Where is Mt. Fuji?|富士山はどの国にある？|Japan|Kenya;Brazil;Italy
u1|Where are pandas from?|パンダはどの国から来た？|China|Canada;Egypt;France|🐼
u1|Where are kangaroos from?|カンガルーはどの国から来た？|Australia|India;Korea;Italy|🦘
u1|Where is pizza from?|ピザはどの国から来た？|Italy|Kenya;Canada;Egypt|🍕
u1|Where are the pyramids?|ピラミッドはどの国にある？|Egypt|America;Japan;Brazil
u1|Where is the Eiffel Tower?|エッフェル塔はどの国にある？|France|Kenya;China;Australia
u1|A maple leaf is on the flag of …?|カエデの葉が国旗にある国は？|Canada|China;Australia;India|🍁
u1|It’s morning. You meet your teacher. You say …|朝、先生に会ったら何と言う？|Good morning|Good night;Goodbye;Thank you
u1|You go to bed. You say …|ねる前に何と言う？|Good night|Good morning;Hello;Nice to meet you
u1|You go home from school. You say to your friend …|学校から帰るとき、友だちに何と言う？|Goodbye|Good morning;Good night;Nice to meet you
u2|You want to eat something. You are …|何か食べたい！どんな気持ち？|hungry|sleepy;cold;scared
u2|You want to drink water. You are …|水が飲みたい！どんな気持ち？|thirsty|angry;sleepy;surprised
u2|It’s bedtime. Your eyes are closing. You are …|ねる時間。目がとじてくる…|sleepy|hungry;thirsty;angry
u2|It’s snowy. Brrr! You are …|雪の日、ブルブル…|cold|hot;hungry;happy
u2|It’s a summer day. Phew! You are …|夏の日、あせびっしょり…|hot|cold;sleepy;scared
u2|You got a present! You are …|プレゼントをもらった！|happy|sad;angry;sick|🎁
u2|You have a fever. You are …|熱がある…|sick|happy;great;hungry
u2|You see a big snake! You are …|大きなヘビがいた！|scared|sleepy;hungry;thirsty|🐍
u2|“How are you?” Which is a good answer?|「How are you?」の答えは？|I’m fine, thank you.|I’m ten.;I’m from Japan.;Nice to meet you.
u3|2 + 3 = ?|2 たす 3 は？|five|four;six;seven
u3|10 + 10 = ?|10 たす 10 は？|twenty|twelve;eleven;nineteen
u3|7 + 5 = ?|7 たす 5 は？|twelve|eleven;thirteen;fifteen
u3|9 + 6 = ?|9 たす 6 は？|fifteen|fourteen;sixteen;nineteen
u3|20 − 1 = ?|20 ひく 1 は？|nineteen|eighteen;twenty;eleven
u3|How many legs does a dog have?|犬の足は何本？|four|two;six;eight|🐶
u3|How many legs does a bird have?|鳥の足は何本？|two|four;six;three|🐦
u3|How many fingers are on one hand?|片手の指は何本？|five|four;ten;six|✋
u3|How many days are in a week?|1週間は何日？|seven|five;six;ten
u3|What number comes after twelve?|12 の次の数は？|thirteen|eleven;twenty;fourteen
u3|How many legs does a spider have?|クモの足は何本？|eight|six;four;ten|🕷️
u4|What color is a banana?|バナナは何色？|yellow|blue;purple;black|🍌
u4|What color is snow?|雪は何色？|white|red;green;orange
u4|What color is a crow?|カラスは何色？|black|pink;yellow;white
u4|red + white = ?|赤と白をまぜると？|pink|green;black;blue
u4|blue + yellow = ?|青と黄色をまぜると？|green|pink;orange;red
u4|red + yellow = ?|赤と黄色をまぜると？|orange|blue;purple;white
u4|red + blue = ?|赤と青をまぜると？|purple|yellow;green;white
u4|black + white = ?|黒と白をまぜると？|gray|pink;orange;green
u4|The Japanese flag is white and …|日本の国旗は白と何色？|red|blue;green;yellow
u4|What color is chocolate?|チョコレートは何色？|brown|blue;green;pink|🍫
u5|You kick the ball into the goal.|ボールをけってゴールに入れるスポーツは？|soccer|baseball;tennis;swimming
u5|You hit the ball with a bat.|バットでボールを打つスポーツは？|baseball|soccer;swimming;basketball
u5|You play in the water.|水の中でするスポーツは？|swimming|baseball;basketball;tennis
u5|You throw the ball into a high basket.|高いかごにボールを入れるスポーツは？|basketball|soccer;tennis;swimming
u5|This fruit is yellow and sour.|黄色くてすっぱいフルーツは？|lemon|strawberry;grapes;melon
u5|This fruit is big. It is green outside and red inside.|大きくて、外は緑、中は赤いフルーツは？|watermelon|banana;cherry;lemon
u5|This fruit is red. It has small seeds on the outside.|赤くて、外側に小さなつぶがあるフルーツは？|strawberry|lemon;banana;melon
u5|Which one is cold and sweet?|冷たくてあまいのはどれ？|ice cream|curry;pizza;hot dog
u5|Which one is a fruit?|フルーツはどれ？|pineapple|pizza;hot dog;curry
u6|What letter comes after A?|A の次の文字は？|B|C;D;Z
u6|What letter comes after M?|M の次の文字は？|N|L;O;W
u6|What letter comes before Z?|Z の前の文字は？|Y|X;W;A
u6|D, E, F, …?|D, E, F の次は？|G|H;C;B
u6|Which letter is first in the alphabet?|アルファベットの一番はじめは？|A|B;Z;M
u6|Which word starts with B?|B で始まる言葉は？|banana|apple;cat;dog
u6|Which word starts with C?|C で始まる言葉は？|cat|dog;apple;egg
u7|How many sides does a triangle have?|三角形の辺はいくつ？|three|four;five;six|🔺
u7|How many sides does a square have?|正方形の辺はいくつ？|four|three;five;six|🟥
u7|What shape is this?|この形は？|star|heart;circle;diamond|⭐
u7|What shape is this?|この形は？|heart|star;square;triangle|❤️
u7|What shape is this?|この形は？|circle|square;triangle;star|🔵
u7|Which shape has no corners?|かどがない形は？|circle|square;triangle;rectangle
u7|You say “This is for you.” Your friend says …|「This is for you.」と言われたら？|Thank you.|I’m sorry.;Good night.;I’m hungry.
u7|You blow into it. It gets big and floats.|ふくらませると、ふわふわうかぶものは？|balloon|cake;card;flower
u8|You use it on a rainy day.|雨の日に使うものは？|umbrella|ruler;pencil;cup
u8|You use it to cut paper.|紙を切るときに使うものは？|scissors|ruler;cup;key
u8|It tells the time.|時間がわかるものは？|clock|key;bag;chair
u8|You open a door with it.|ドアを開けるときに使うものは？|key|cup;pen;ball
u8|You drink from it.|飲み物を入れて飲むものは？|cup|chair;key;ruler
u8|You sit on it.|すわるものは？|chair|cup;pencil;camera
u8|You take pictures with it.|写真をとるものは？|camera|bike;clock;umbrella
u8|You ride it.|乗るものは？|bike|chair;cup;notebook
u9|This animal has a very long neck.|首がとても長い動物は？|giraffe|pig;frog;penguin
u9|This animal says “moo”.|「モー」と鳴く動物は？|cow|cat;dog;pig
u9|This animal says “meow”.|「ニャー」と鳴く動物は？|cat|cow;horse;lion
u9|This animal says “woof”.|「ワン」と鳴く動物は？|dog|cat;cow;pig
u9|It is black and white. It eats bamboo.|白と黒で、竹を食べる動物は？|panda|tiger;frog;monkey
u9|This animal has a very long nose.|鼻がとても長い動物は？|elephant|rabbit;cat;penguin
u9|This bird can’t fly. It swims well.|飛べないけど、泳ぐのが上手な鳥は？|penguin|lion;horse;koala
u9|It has long ears. It hops.|耳が長くて、ぴょんぴょんはねる動物は？|rabbit|snake;fish;cow
u9|It has no legs. It is long.|足がなくて長い動物は？|snake|horse;tiger;frog
`,
/* ======================= Grade 4 · Let’s Try 2 ======================= */
g4: `
u1|Where is the Statue of Liberty?|自由の女神はどの国にある？|America|Japan;Spain;India
u1|Where is the Great Wall?|万里の長城はどの国にある？|China|Germany;Brazil;Canada
u1|Where is the Taj Mahal?|タージ・マハルはどの国にある？|India|Spain;Germany;Canada
u1|Which country is in South America?|南アメリカにある国は？|Brazil|France;Germany;China
u1|Where is sushi from?|おすしはどの国から来た？|Japan|Italy;Germany;Brazil
u1|You meet someone for the first time. You say …|はじめて会った人に何と言う？|Nice to meet you.|Good night.;Goodbye.;See you.
u2|How’s the weather?|天気は？|sunny|rainy;snowy;cloudy|☀️
u2|How’s the weather?|天気は？|rainy|sunny;snowy;windy|☔
u2|How’s the weather?|天気は？|snowy|sunny;rainy;hot|⛄
u2|How’s the weather?|天気は？|cloudy|sunny;snowy;hot|☁️
u2|You throw a ball at the other players.|相手にボールを当てるゲームは？|dodgeball|tag;cards;board game
u2|One player is “it” and chases the others.|オニが追いかけるゲームは？|tag|cards;dodgeball;board game
u2|You hide. Your friend looks for you.|かくれて、友だちがさがすゲームは？|hide-and-seek|tag;cards;dodgeball
u2|“Let’s play cards!” You want to play. You say …|「トランプしよう！」やりたいときは？|Yes, let’s!|I’m fine.;It’s sunny.;Thank you.
u3|Today is Monday. Tomorrow is …|今日は月曜日。明日は？|Tuesday|Sunday;Friday;Wednesday
u3|What day comes after Friday?|金曜日の次の日は？|Saturday|Thursday;Sunday;Monday
u3|What day comes before Monday?|月曜日の前の日は？|Sunday|Tuesday;Saturday;Friday
u3|Which day is on the weekend?|週末の曜日は？|Sunday|Monday;Wednesday;Thursday
u3|You sing songs in … class.|歌を歌う教科は？|music|math;science;P.E.
u3|You add numbers in … class.|数をたし算する教科は？|math|music;art;calligraphy
u3|You write kanji with a brush in … class.|筆で漢字を書く教科は？|calligraphy|math;P.E.;science
u3|You run and jump in … class.|走ったりとんだりする教科は？|P.E.|calligraphy;math;music
u3|You cook and sew in … class.|料理やさいほうをする教科は？|home economics|math;music;science
u4|What time is it?|何時？|one o’clock|two o’clock;seven o’clock;eleven o’clock|🕐
u4|What time is it?|何時？|three o’clock|four o’clock;nine o’clock;twelve o’clock|🕒
u4|What time is it?|何時？|seven o’clock|one o’clock;six o’clock;eight o’clock|🕖
u4|What time is it?|何時？|nine o’clock|three o’clock;ten o’clock;eleven o’clock|🕘
u4|What time is it?|何時？|twelve o’clock|six o’clock;eleven o’clock;two o’clock|🕛
u4|You eat breakfast in the …|朝ごはんを食べるのは？|morning|evening;night;bedtime
u4|The sun goes down. You eat dinner. It’s …|日がしずんで、夜ごはんの時間。|evening|morning;afternoon;lunch time
u5|You erase mistakes with it.|まちがいを消すものは？|eraser|glue;ruler;calculator
u5|You stick paper together with it.|紙をはりつけるものは？|glue|eraser;ruler;pencil case
u5|You put your pens and pencils in it.|ペンやえんぴつを入れるものは？|pencil case|glue;calculator;eraser
u5|It helps you do math fast.|計算をはやくしてくれるものは？|calculator|glue;crayons;paper clip
u5|You color pictures with them.|絵に色をぬるものは？|crayons|calculator;glue;ruler
u5|“Do you have a pen?” You have one. You say …|「ペン持ってる？」持っているときは？|Yes, I do.|Yes, I am.;Yes, it is.;Yes, I can.
u5|“Do you have a ruler?” You don’t have one. You say …|「定規持ってる？」持っていないときは？|No, I don’t.|No, I’m not.;No, it isn’t.;No, I can’t.
u6|Which is the small letter of G?|G の小文字は？|g|q;p;j
u6|Which is the small letter of B?|B の小文字は？|b|d;p;q
u6|Which is the small letter of D?|D の小文字は？|d|b;p;q
u6|Which is the small letter of Q?|Q の小文字は？|q|p;g;d
u6|a, b, c, …?|a, b, c の次は？|d|e;b;f
u6|x, y, …?|x, y の次は？|z|w;v;a
u7|Which one is a drink?|飲み物はどれ？|juice|cake;salad;steak
u7|It is white. It comes from cows.|白くて、牛からとれる飲み物は？|milk|juice;coffee;tea
u7|Which one is a dessert?|デザートはどれ？|parfait|steak;rice;soup
u7|It is round. It has cheese and tomato on top.|丸くて、チーズとトマトがのっているのは？|pizza|rice;soup;cookie
u7|This fruit is brown outside and green inside.|外は茶色、中は緑のフルーツは？|kiwi|banana;cherry;lemon|🥝
u7|“What do you want?” Which is a good answer?|「What do you want?」の答えは？|I want curry.|Yes, I do.;It’s ten o’clock.;I’m fine.
u8|You borrow books here.|本を借りるところは？|library|hospital;station;bank
u8|You see a doctor here.|お医者さんにみてもらうところは？|hospital|library;bakery;pool
u8|You get on a train here.|電車に乗るところは？|station|gym;shrine;flower shop
u8|You swim here.|泳ぐところは？|pool|bank;library;post office
u8|You buy bread here.|パンを買うところは？|bakery|bank;hospital;fire station
u8|You send letters here.|手紙を出すところは？|post office|bakery;gym;pool
u8|Fire trucks wait here.|消防車がいるところは？|fire station|bank;bakery;library
u8|Which way?|どっちに行く？|Turn right|Turn left;Go straight;Stop|➡️
u8|Which way?|どっちに行く？|Turn left|Turn right;Go straight;Stop|⬅️
u8|Which way?|どっちに行く？|Go straight|Turn right;Turn left;Stop|⬆️
u9|You use a toothbrush.|歯ブラシを使うのは？|brush my teeth|take a bath;go to bed;walk the dog
u9|You get into hot water and wash your body.|おふろに入ること。|take a bath|eat breakfast;go to school;walk the dog
u9|Your alarm clock rings in the morning. You …|朝、目覚ましが鳴ったら？|get up|go to bed;eat dinner;take a bath
u9|You do your worksheet at home.|家でプリントをする。|do my homework|watch TV;take a bath;go to bed
u9|You go out with your dog.|犬といっしょに出かける。|walk the dog|take a bath;do my homework;eat lunch
`,
/* ======================= Grade 5 · New Horizon 5 ======================= */
g5: `
talk|Your friend says “Thank you.” You say …|「Thank you.」と言われたら？|You’re welcome.|Me, too.;Good job.;Excuse me.
talk|You didn’t hear your friend. You say …|友だちの声が聞こえなかったら？|Pardon?|Cool.;Me, too.;Good job.
talk|Your friend says “I like dogs.” You like dogs, too. You say …|「犬が好き」と言われて、自分も好きなら？|Me, too.|You’re welcome.;Excuse me.;I’m sorry.
talk|You step on someone’s foot. You say …|人の足をふんでしまったら？|I’m sorry.|Good job.;Cool.;Me, too.
talk|Your friend got 100 points! You say …|友だちが100点をとった！|Good job!|I’m sorry.;Pardon?;Excuse me.
talk|You want to ask a stranger a question. First you say …|知らない人に話しかけるとき、最初に何と言う？|Excuse me.|Me, too.;Good job.;You’re welcome.
u1|You use a bamboo sword in this sport.|竹刀を使うスポーツは？|kendo|judo;rugby;cricket
u1|In this sport, you throw your partner.|相手を投げるスポーツは？|judo|kendo;tennis;soccer
u1|You play this sport with an oval ball.|だ円形のボールを使うスポーツは？|rugby|tennis;table tennis;basketball
u1|You hit a shuttlecock in this sport.|シャトルを打つスポーツは？|badminton|tennis;table tennis;baseball
u1|You do experiments in this subject.|実験をする教科は？|science|music;calligraphy;P.E.
u1|You learn about maps and history in this subject.|地図や歴史を学ぶ教科は？|social studies|math;music;P.E.
u1|“What subject do you like?” Which is a good answer?|「好きな教科は？」の答えは？|I like music.|I’m music.;I can music.;It’s Monday.
u1|“Do you like soccer?” You like it. You say …|「サッカー好き？」好きなときは？|Yes, I do.|Yes, I am.;Yes, it is.;Yes, I can.
u2|The first month of the year is …|1年で最初の月は？|January|February;December;June
u2|Christmas is in …|クリスマスは何月？|December|November;January;July
u2|Children’s Day is in …|こどもの日は何月？|May|March;June;October
u2|Hinamatsuri is in …|ひなまつりは何月？|March|April;May;January
u2|What month comes after April?|4月の次の月は？|May|March;June;July
u2|What month comes before October?|10月の前の月は？|September|November;August;December
u2|How do you say “3rd”?|「3rd」の言い方は？|third|first;second;fourth
u2|How do you say “12th”?|「12th」の言い方は？|twelfth|twelve;twentieth;second
u2|“When is your birthday?” (4月10日) You say …|「誕生日はいつ？」（4月10日）|My birthday is April 10th.|My birthday is October 4th.;I’m ten years old.;I like April.
u3|Penguins can … very well.|ペンギンが上手にできるのは？|swim|fly;sing;cook|🐧
u3|“Can penguins fly?” Which answer is right?|「ペンギンは飛べる？」正しい答えは？|No, they can’t.|Yes, they can.;Yes, they do.;No, it isn’t.
u3|“Can you swim?” You can. You say …|「泳げる？」泳げるときは？|Yes, I can.|Yes, I do.;Yes, I am.;Yes, it is.
u3|You play this with a bow. It sits under your chin.|弓を使って、あごにはさむ楽器は？|violin|piano;drum;recorder
u3|You hit it with sticks. Boom, boom!|スティックでたたく楽器。ドン、ドン！|drum|violin;guitar;recorder
u3|This instrument has six strings.|弦が6本の楽器は？|guitar|piano;drum;triangle
u3|It is a shape and an instrument, too!|形の名前でもあり、楽器の名前でもあるのは？|triangle|piano;drum;guitar
u3|This sea animal walks sideways.|横に歩く海の生き物は？|crab|whale;dolphin;shark
u3|This is the biggest animal in the sea.|海で一番大きい動物は？|whale|crab;fish;jellyfish
u3|It is soft and you can see through it. It lives in the sea.|やわらかくてすきとおっている海の生き物は？|jellyfish|crab;whale;shark
u4|Your father’s father is your …|お父さんのお父さんは？|grandfather|uncle;brother;cousin
u4|Your mother’s sister is your …|お母さんのお姉さん・妹は？|aunt|uncle;grandmother;cousin
u4|Your father’s brother is your …|お父さんのお兄さん・弟は？|uncle|aunt;cousin;grandfather
u4|Your uncle’s child is your …|おじさんの子どもは？|cousin|sister;brother;aunt
u4|Your father and mother are your …|お父さんとお母さんをまとめて言うと？|parents|grandparents;children;classmates
u4|Ken is a boy. … is my friend.|ケンは男の子。「…は私の友だち」|He|She;We;You
u4|Mia is a girl. … is kind.|ミアは女の子。「…はやさしい」|She|He;We;You
u4|He is not afraid of anything. He is …|何もこわがらない人は？|brave|shy;sad;sleepy
u4|She makes everyone laugh. She is …|みんなを笑わせる人は？|funny|shy;tired;sad
u4|He can lift heavy things. He is …|重いものを持ち上げられる人は？|strong|shy;funny;sleepy
u5|You can see many fish here.|たくさんの魚が見られるところは？|aquarium|stadium;library;station
u5|You can see old art and history here.|昔の美術品や歴史が見られるところは？|museum|aquarium;stadium;zoo
u5|You watch a baseball game here.|野球の試合を見るところは？|stadium|museum;library;temple
u5|You ride a roller coaster here.|ジェットコースターに乗るところは？|amusement park|museum;library;post office
u5|You can see lions and pandas here.|ライオンやパンダが見られるところは？|zoo|aquarium;museum;bookstore
u5|You buy books here.|本を買うところは？|bookstore|library;hospital;museum
u5|You wait for a bus here.|バスを待つところは？|bus stop|temple;museum;zoo
u5|“Where is the station?” Which is a good answer?|「駅はどこ？」の答えは？|Go straight. It’s on your left.|It’s sunny.;I like trains.;Yes, it is.
u6|100 yen + 200 yen = ?|100円 たす 200円 は？|three hundred yen|two hundred yen;four hundred yen;one hundred yen
u6|Which one is Japanese food?|日本の食べ物はどれ？|sushi|pizza;hamburger;steak
u6|Which one is noodles?|めんはどれ？|ramen|rice ball;sushi;omelet
u6|It is rice in a ball, with nori.|のりをまいた、ごはんのボールは？|rice ball|pizza;pie;hot dog
u6|Which drink is green?|緑色の飲み物は？|green tea|milk;coffee;water
u6|“How much is it?” Which is a good answer?|「いくらですか？」の答えは？|It’s 500 yen.|I’d like pizza.;Yes, it is.;It’s delicious.
u6|“What would you like?” Which is a good answer?|「何にしますか？」の答えは？|I’d like curry and rice.|It’s 500 yen.;Yes, it is.;I’m curry and rice.
u7|Cherry blossoms come out in …|桜がさくのは？|spring|summer;fall;winter|🌸
u7|It is very hot. You swim in the sea. It’s …|とても暑くて、海で泳ぐ季節は？|summer|winter;spring;fall
u7|The leaves turn red and yellow in …|葉っぱが赤や黄色になる季節は？|fall|spring;summer;winter
u7|It is cold and it snows. It’s …|寒くて雪がふる季節は？|winter|summer;spring;fall
u7|The medal for 1st place is …|1位のメダルは何色？|gold|silver;brown;gray
u7|The medal for 2nd place is …|2位のメダルは何色？|silver|gold;pink;green
u7|What shape is this?|この形は？|diamond|heart;circle;square|♦️
u8|This person flies a plane.|飛行機を飛ばす人は？|pilot|farmer;baker;writer
u8|This person makes bread.|パンを作る人は？|baker|pilot;singer;astronaut
u8|This person goes into space.|宇宙に行く人は？|astronaut|farmer;cook;vet
u8|This person helps sick animals.|病気の動物を助ける人は？|vet|pilot;writer;comedian
u8|This person grows rice and vegetables.|お米や野菜を育てる人は？|farmer|pilot;astronaut;singer
u8|This person puts out fires.|火を消す人は？|fire fighter|baker;writer;teacher
u8|This person makes people laugh.|人を笑わせる人は？|comedian|doctor;farmer;pilot
u8|This person writes stories.|物語を書く人は？|writer|pilot;cook;vet
u8|This person teaches at a school.|学校で教える人は？|teacher|pilot;farmer;baker
u8|“Who is your hero?” Which is a good answer?|「あなたのヒーローは？」の答えは？|My hero is my mother.|I’m my mother.;Yes, she is.;It’s my turn.
`,
/* ======================= Grade 6 · New Horizon 6 ======================= */
g6: `
talk|You finished. Now your friend plays. You say …|自分の番が終わって、次は友だち。|It’s your turn.|It’s my turn.;Good night.;I’m sorry.
talk|You need time to think. You say …|考える時間がほしいときは？|Let me see.|Me, too.;You’re welcome.;Good job.
talk|You don’t know the answer. You say …|答えがわからないときは？|I don’t know.|You’re welcome.;Good job.;Me, too.
talk|Your friend says “I saw a whale!” You are surprised. You say …|「クジラを見たよ！」びっくりしたら？|Really?|You’re welcome.;Excuse me.;It’s my turn.
u0|Which word ends with “g”?|g で終わる言葉は？|dog|cat;pen;bus
u0|How many letters are in the alphabet?|アルファベットは何文字？|twenty-six|twenty-four;thirty;sixteen
u0|Which one is a vowel?|母音（ぼいん）はどれ？|e|b;k;t
u0|ABC order: which word comes first?|ABC順で一番前に来る言葉は？|apple|cat;dog;egg
u0|Which word has five letters?|5文字の言葉は？|apple|cat;dog;banana
u1|You hit a baseball with a …|野球のボールを打つものは？|bat|glove;racket;mug
u1|You catch a baseball with a …|野球のボールをとるものは？|glove|bat;racket;ticket
u1|You look up words in it.|言葉の意味を調べるものは？|dictionary|comic book;sticker;ticket
u1|You play tennis with it.|テニスをするときに使うものは？|racket|bat;glove;mug
u1|You wear it on your wrist. It tells the time.|手首につけて、時間がわかるものは？|watch|glove;mug;sticker
u1|You need it to get on a train or to see a movie.|電車に乗ったり映画を見たりするときにいるものは？|ticket|sticker;mug;bat
u1|“What is your treasure?” Which is a good answer?|「あなたの宝物は？」の答えは？|My treasure is this watch.|I’m a treasure.;Yes, it is.;It’s my turn.
u2|I eat breakfast every day. (100%) I … eat breakfast.|毎日朝ごはんを食べる（100%）|always|never;sometimes;usually
u2|I don’t eat natto. (0%) I … eat natto.|納豆は食べない（0%）|never|always;usually;sometimes
u2|I play tennis on some days. (50%) I … play tennis.|ときどきテニスをする（50%）|sometimes|always;never;usually
u2|You carry trash bags outside.|ゴミぶくろを外に出す。|take out the garbage|comb my hair;wash the dishes;get the newspaper
u2|You use a comb.|くしを使う。|comb my hair|brush my teeth;wash the dishes;take a bath
u2|After dinner, you clean the plates and cups.|夜ごはんのあと、お皿やコップをあらう。|wash the dishes|get the newspaper;comb my hair;walk my dog
u2|“What time do you get up?” Which is a good answer?|「何時に起きる？」の答えは？|I usually get up at 6:30.|Yes, I do.;I get up at school.;I’m a student.
u3|go → past?|go の過去形は？|went|goed;going;goes
u3|eat → past?|eat の過去形は？|ate|eated;eats;eating
u3|see → past?|see の過去形は？|saw|seed;sees;seeing
u3|have → past?|have の過去形は？|had|haved;has;having
u3|make → past?|make の過去形は？|made|maked;makes;making
u3|play → past?|play の過去形は？|played|plays;playing;play
u3|watch → past?|watch の過去形は？|watched|watches;watching;watch
u3|“What did you do last weekend?” Which is a good answer?|「週末に何をした？」の答えは？|I went to the zoo.|Yes, I did.;I like the zoo.;It’s Sunday.
u3|“How was it?” Which is a good answer?|「どうだった？」の答えは？|It was fun.|Yes, it was.;I’m fine.;It’s my bag.
u4|Japan is in …|日本はどこにある？|Asia|Europe;Africa;South America
u4|Egypt is in …|エジプトはどこにある？|Africa|Asia;Europe;Oceania
u4|France is in …|フランスはどこにある？|Europe|Africa;Asia;North America
u4|Brazil is in …|ブラジルはどこにある？|South America|North America;Europe;Asia
u4|Australia is in …|オーストラリアはどこにある？|Oceania|Asia;Africa;Europe
u4|Where is Big Ben?|ビッグ・ベンはどの国にある？|the U.K.|France;China;Brazil
u4|Where is the Golden Gate Bridge?|ゴールデン・ゲート・ブリッジはどの国にある？|America|the U.K.;Egypt;China
u4|The sun comes up in the …|太陽がのぼる方角は？|east|west;north;south
u4|The sun goes down in the …|太陽がしずむ方角は？|west|east;north;south
u4|“Where do you want to go?” Which is a good answer?|「どこに行きたい？」の答えは？|I want to go to France.|Yes, I do.;I’m France.;It’s my turn.
u5|Cheese is made from …|チーズは何から作られる？|milk|rice;corn;tomatoes
u5|French fries are made from …|フライドポテトは何から作られる？|potatoes|carrots;onions;cabbage
u5|Ketchup is made from …|ケチャップは何から作られる？|tomatoes|potatoes;bananas;cabbage
u5|Ham and bacon are made from …|ハムとベーコンは何の肉？|pork|beef;chicken;fish
u5|Popcorn is made from …|ポップコーンは何から作られる？|corn|rice;beans;potatoes
u5|Tofu is made from …|豆腐は何から作られる？|beans|corn;rice;potatoes
u5|This vegetable is purple.|むらさき色の野菜は？|eggplant|carrot;corn;spinach
u5|This vegetable is orange and long. Rabbits love it.|オレンジ色で長くて、ウサギが大好きな野菜は？|carrot|tomato;onion;lettuce
u5|“Where is it from?” Which is a good answer?|「どこから来たもの？」の答えは？|It’s from Brazil.|I’m from Brazil.;Yes, it is.;It’s for Brazil.
u6|Camels live in the …|ラクダがすんでいるところは？|desert|sea;rainforest;lake
u6|Orangutans live in the …|オランウータンがすんでいるところは？|rainforest|desert;sea;savanna
u6|Zebras and lions live on the …|シマウマやライオンがすんでいるところは？|savanna|sea;lake;rainforest
u6|Whales live in the …|クジラがすんでいるところは？|sea|desert;forest;mountain
u6|Which animal can live in the desert?|さばくでくらせる動物は？|camel|penguin;dolphin;koala
u6|Which animal has black and white stripes?|白と黒のしまもようの動物は？|zebra|lion;camel;fox
u6|Which one is an insect?|昆虫はどれ？|ant|crab;frog;snake
u7|You sing on the stage with your class.|クラスでステージに立って歌う行事は？|chorus contest|sports day;evacuation drill;swimming meet
u7|You run races and play tug of war.|かけっこやつなひきをする行事は？|sports day|chorus contest;drama festival;school trip
u7|You practice what to do in a fire or an earthquake.|火事や地震のときの練習をする行事は？|evacuation drill|school festival;field trip;swimming meet
u7|You go to Kyoto and Nara with your class and stay at a hotel.|クラスで京都や奈良へ行き、ホテルにとまる行事は？|school trip|sports day;chorus contest;evacuation drill
u7|We … the festival yesterday.|昨日、お祭りを楽しんだ。|enjoyed|enjoy;enjoying;enjoys
u7|“What is your best memory?” Which is a good answer?|「一番の思い出は？」の答えは？|My best memory is our school trip.|I’m a memory.;Yes, it was.;It’s my turn.
u8|You take pictures in the …|写真をとる部活は？|photography club|cooking club;drama club;brass band
u8|You play the trumpet in the …|トランペットをふく部活は？|brass band|chorus;art club;tennis team
u8|You act in plays in the …|劇をする部活は？|drama club|brass band;photography club;cooking club
u8|You make food in the …|料理を作る部活は？|cooking club|art club;chorus;broadcasting club
u8|“What club do you want to join?” Which is a good answer?|「何部に入りたい？」の答えは？|I want to join the art club.|I’m the art club.;Yes, I do.;It’s my turn.
u8|“What do you want to be?” Which is a good answer?|「将来何になりたい？」の答えは？|I want to be a doctor.|I want to be doctor.;Yes, I want.;I’m a doctor want.
`,
};

let cache: EsQ[] | null = null;
/** parse "unit | question | Japanese | right | wrong;wrong;wrong | picture" lines (also used by the teacher's question editor) */
export function parseQuizLines(g: string, text: string, unit?: string): EsQ[] {
  const out: EsQ[] = [];
  (text || '').split('\n').forEach(line => {
    let p = line.split('|').map(s => s.trim()); if (unit !== undefined) p = [unit, ...p];
    if (p.length < 5) return;
    const [u = '', q = '', ja = '', a = '', xs = '', pic = ''] = p;
    const x = xs.split(';').map(s => s.trim()).filter(Boolean);
    if (!q || !a || x.length < 2) return;
    out.push(pic ? { g, u, q, ja, a, x, pic } : { g, u, q, ja, a, x });
  });
  return out;
}
/** every built-in question (ES + JHS), parsed once */
export function builtinQuiz(): EsQ[] {
  if (cache) return cache;
  const out: EsQ[] = [];
  const add = (raw: Record<string, string>) => Object.keys(raw).forEach(g => { out.push(...parseQuizLines(g, raw[g] || '')); });
  add(RAW); add(JHS_RAW);
  cache = out; return out;
}
/* questions the teacher added in the app (lib/quizbank.ts fills these) */
let custom: EsQ[] = []; let hidden = new Set<string>();
export const quizKey = (x: { g: string; u: string; q: string; pic?: string }) => x.g + '|' + x.u + '|' + x.q + '|' + (x.pic || '');
export function setCustomQuiz(list: EsQ[], hide: string[]) { custom = list; hidden = new Set(hide); }
/** built-in (minus any the teacher hid) + teacher-added */
export function allEsQuiz(): EsQ[] { return builtinQuiz().filter(x => !hidden.has(quizKey(x))).concat(custom); }
const CHAINS = [['g3', 'g4', 'g5', 'g6'], ['g7', 'g8', 'g9']];
/** questions for one unit (teacher-added "whole grade" questions are added to every unit; review units get the whole grade);
    grade-wide on the Home Fun Zone, where a grade also gets the easier grades below it in the same school (中3 plays 中1–中3). */
export function esQuizFor(gid: string, uid?: string): EsQ[] {
  const chain = CHAINS.find(c => c.includes(gid)); if (!chain) return [];
  const gi = chain.indexOf(gid); const all = allEsQuiz();
  if (uid) {
    const own = all.filter(x => x.g === gid && x.u === uid); const wide = all.filter(x => x.g === gid && !x.u);
    if (own.length) return own.concat(wide);
    return all.filter(x => x.g === gid);
  }
  return all.filter(x => chain.indexOf(x.g) >= 0 && chain.indexOf(x.g) <= gi);
}
