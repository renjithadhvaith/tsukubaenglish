/* 🧠 JHS quiz questions (New Horizon 1–3): written for Renjith’s Learning Hub, our own wording.
   Same line format and the same rules as data/esQuiz.ts:
     unit | question | Japanese help | RIGHT answer | wrong 1 ; wrong 2 ; wrong 3 | picture (optional)
   Grammar rule: every wrong option must be truly ungrammatical or truly not an answer.
   If a wrong option is also correct English (e.g. "already" in "Have you finished it ___?"), leave it out. */

export const JHS_RAW: Record<string, string> = {
/* ======================= 中1 · New Horizon 1 ======================= */
g7: `
u0|It’s 8 a.m. You meet your friend. You say …|朝8時、友だちに会ったら？|Good morning.|Good night.;Goodbye.;Good evening.
u0|“Nice to meet you.” You answer …|「はじめまして」への返事は？|Nice to meet you, too.|You’re welcome.;I’m fine, thank you.;Good night.
u0|“Do you like music?” (Yes) You answer …|「音楽は好き？」（はい）|Yes, I do.|Yes, I am.;Yes, it is.;Yes, you do.
u0|“Do you play tennis?” (No) You answer …|「テニスをする？」（いいえ）|No, I don’t.|No, I’m not.;No, it isn’t.;No, you aren’t.
u0|I ___ Kenta.|私はケンタです。|am|is;are;be
u0|___ you from Canada?|あなたはカナダ出身ですか。|Are|Is;Am;Do
u1|I ___ not hungry.|私はおなかがすいていません。|am|is;are;do
u1|___ you a soccer fan? — Yes, I am.|あなたはサッカーファンですか。|Are|Do;Is;Am
u1|“Are you from Osaka?” (No) You answer …|「大阪出身？」（いいえ）|No, I’m not.|No, I don’t.;No, it isn’t.;No, you aren’t.
u1|You ___ my friend.|あなたは私の友だちです。|are|am;is;be
u1|I ___ like natto.|私は納豆が好きではありません。|don’t|am not;not;isn’t
u1|___ you like cats? — Yes, I do.|あなたはネコが好きですか。|Do|Are;Is;Am
u1|“Do you have a pet?” (Yes) You answer …|「ペットを飼っている？」（はい）|Yes, I do.|Yes, I am.;Yes, it is.;Yes, I can.
u2|Ms. Brown ___ our new teacher.|ブラウン先生は私たちの新しい先生です。|is|am;are;be
u2|He ___ from Australia.|彼はオーストラリア出身です。|is|are;am;does
u2|“Is she a student?” (Yes) You answer …|「彼女は生徒？」（はい）|Yes, she is.|Yes, he is.;Yes, she does.;Yes, I am.
u2|I can ___ the piano.|私はピアノがひけます。|play|plays;playing;to play
u2|___ you swim? — Yes, I can.|あなたは泳げますか。|Can|Do;Are;Is
u2|She ___ not tall.|彼女は背が高くありません。|is|are;do;am
u2|“Can he cook?” (No) You answer …|「彼は料理ができる？」（いいえ）|No, he can’t.|No, he isn’t.;No, she can’t.;No, he doesn’t.
u3|___ is this? — It’s a dictionary.|これは何ですか。|What|Who;Where;When
u3|___ is that boy? — He is Ken.|あの男の子はだれですか。|Who|What;Where;How
u3|___ is the gym? — It’s next to the library.|体育館はどこですか。|Where|Who;What;How many
u3|___ is your birthday? — It’s May 5th.|あなたの誕生日はいつですか。|When|Where;Who;How
u3|“How do you come to school?” Which is a good answer?|「どうやって学校に来るの？」の答えは？|I come by bike.|It’s my bike.;Yes, I do.;I’m at school.
u3|“What is this?” Which is a good answer?|「これは何？」の答えは？|It’s a racket.|Yes, it is.;He’s a racket.;I’m a racket.
u4|How many ___ do you have?|ペンを何本持っていますか。|pens|pen;a pen;the pen
u4|“How many cats do you have?” Which is a good answer?|「ネコを何びき飼っている？」の答えは？|I have two cats.|I have two cat.;Yes, I do.;It’s two.
u4|“What time is it?” Which is a good answer?|「今何時？」の答えは？|It’s ten thirty.|It’s Monday.;Yes, it is.;It’s sunny.
u4|“What sports do you play?” Which is a good answer?|「どんなスポーツをする？」の答えは？|I play tennis.|I’m tennis.;Yes, I play.;I like blue.
u4|I have three ___.|私には3人の兄弟がいます。|brothers|brother;a brother;brotheres
u5|My brother ___ in Hawaii.|私の兄はハワイに住んでいます。|lives|live;living;is live
u5|She ___ tennis every day.|彼女は毎日テニスをします。|plays|play;playing;is play
u5|He ___ English.|彼は英語を勉強します。|studies|studys;study;studying
u5|Kenta ___ his homework after dinner.|ケンタは夕食後に宿題をします。|does|do;dos;doing
u5|___ he like sushi? — Yes, he does.|彼はおすしが好きですか。|Does|Do;Is;Are
u5|“Does she have a dog?” (No) You answer …|「彼女は犬を飼っている？」（いいえ）|No, she doesn’t.|No, she isn’t.;No, she don’t.;No, he doesn’t.
u5|My sister ___ not watch TV.|私の妹はテレビを見ません。|does|do;is;are
u5|He ___ to school by bus.|彼はバスで学校に行きます。|goes|go;gos;going
u6|Do you know Ms. Sato? — Yes, I know ___.|佐藤先生を知っていますか。—はい、知っています。|her|she;hers;he
u6|Do you know Ken? — Yes, I like ___.|ケンを知っていますか。—はい、彼が好きです。|him|he;his;her
u6|___ bag is this? — It’s mine.|これはだれのかばんですか。|Whose|Who;What;Where
u6|Is this your pen? — Yes, it’s ___.|これはあなたのペン？—はい、私のです。|mine|my;me;I
u6|This book is not mine. It’s Yumi’s. It’s ___.|この本は私のではありません。ユミのです。彼女のものです。|hers|her;she;his
u6|Please help ___.|私たちを手伝ってください。|us|we;our;ours
u6|That is ___ house.|あれは彼らの家です。|their|they;them;theirs
u7|I am ___ a book now.|私は今、本を読んでいます。|reading|read;reads;to read
u7|Look! The children ___ in the park.|見て！子どもたちが公園で遊んでいます。|are playing|is playing;playing;are play
u7|“What are you doing?” Which is a good answer?|「何をしているの？」の答えは？|I’m cooking dinner.|Yes, I am.;It’s dinner.;I like dinner.
u7|“Are you watching TV?” (Yes) You answer …|「テレビを見ているの？」（はい）|Yes, I am.|Yes, I do.;Yes, I watch.;Yes, it is.
u7|She ___ swimming now.|彼女は今泳いでいます。|is|are;does;am
u7|He is ___.|彼は走っています。|running|runing;runs;run
u7|I ___ tennis every Sunday.|私は毎週日曜日にテニスをします。|play|plays;playing;am play
u8|I want ___ a doctor.|私は医者になりたいです。|to be|be;being;to am
u8|“What do you want to do?” Which is a good answer?|「何がしたい？」の答えは？|I want to visit Kyoto.|I want visit Kyoto.;Yes, I want.;I’m Kyoto.
u8|She wants ___ English.|彼女は英語を勉強したがっています。|to study|study;studies;studying
u8|Let’s ___ to clean the river.|川をきれいにしようとしてみましょう。|try|tries;trying;to try
u8|“Do you want to play soccer?” (Yes) You answer …|「サッカーをしたい？」（はい）|Yes, I do.|Yes, I want.;Yes, I am.;Yes, I to play.
u9|I ___ at home yesterday.|私は昨日、家にいました。|stayed|stay;staying;stays
u9|We ___ to Okinawa last summer.|私たちは去年の夏、沖縄に行きました。|went|go;goes;goed
u9|He ___ a whale last week.|彼は先週クジラを見ました。|saw|see;sees;seed
u9|“Did you enjoy the trip?” (Yes) You answer …|「旅行は楽しかった？」（はい）|Yes, I did.|Yes, I do.;Yes, I was.;Yes, I enjoyed.
u9|___ you watch the game last night?|昨夜、試合を見ましたか。|Did|Do;Were;Are
u9|I didn’t ___ breakfast this morning.|今朝、朝ごはんを食べませんでした。|eat|ate;eats;eating
u9|She ___ a cake for her mother yesterday.|彼女は昨日、お母さんのためにケーキを作りました。|made|make;maked;making
u10|I ___ busy yesterday.|私は昨日いそがしかったです。|was|were;am;did
u10|They ___ at the park last Sunday.|彼らはこの前の日曜日、公園にいました。|were|was;are;did
u10|“Were you tired?” (Yes) You answer …|「つかれていた？」（はい）|Yes, I was.|Yes, I were.;Yes, I did.;Yes, you were.
u10|There ___ a park near my house.|私の家の近くに公園があります。|is|are;am;have
u10|There ___ two cats under the table.|テーブルの下にネコが2ひきいます。|are|is;am;has
u10|“Is there a library in your town?” (No) You answer …|「あなたの町に図書館はある？」（いいえ）|No, there isn’t.|No, it isn’t.;No, there aren’t.;No, I don’t.
u10|“What were you doing at 7 p.m.?” Which is a good answer?|「午後7時に何をしていた？」の答えは？|I was watching TV.|I am watching TV.;Yes, I was.;I were watching TV.
u0|“Thank you.” You answer …|「ありがとう」への返事は？|You’re welcome.|Me, too.;Good morning.;I’m sorry.
u1|I ___ a junior high school student.|私は中学生です。|am|is;are;do
u1|“Are you hungry?” (Yes) You answer …|「おなかすいた？」（はい）|Yes, I am.|Yes, I do.;Yes, it is.;Yes, you are.
u2|___ Ms. Brown from Australia? — Yes, she is.|ブラウン先生はオーストラリア出身ですか。|Is|Are;Does;Do
u2|This ___ my friend, Ken.|こちらは友だちのケンです。|is|are;am;be
u3|___ do you go to school? — By bus.|どうやって学校に行きますか。—バスで。|How|What;Who;Where
u3|What ___ these? — They are my books.|これらは何ですか。—私の本です。|are|is;am;be
u4|What time do you get up? — I get up ___ six.|何時に起きる？—6時に起きます。|at|in;on;to
u4|How many ___ are there in your class?|あなたのクラスには生徒が何人いますか。|students|student;a student;studentes
u5|She ___ a dog.|彼女は犬を飼っています。|has|have;haves;having
u5|“Does Ken play baseball?” (Yes) You answer …|「ケンは野球をする？」（はい）|Yes, he does.|Yes, he is.;Yes, he do.;Yes, she does.
u6|This is my brother. Do you know ___?|これは私の兄です。彼を知っていますか。|him|he;his;her
u7|Are they ___ TV now?|彼らは今テレビを見ていますか。|watching|watch;watches;watched
u8|I want ___ to Hawaii.|私はハワイに行きたいです。|to go|go;going;goes
u9|We ___ a lot of pictures yesterday.|私たちは昨日たくさん写真をとりました。|took|take;taked;taking
u9|I ___ my homework last night.|私は昨夜宿題をしました。|did|do;done;does
u10|___ there a convenience store near the station?|駅の近くにコンビニはありますか。|Is|Are;Do;Does
u10|It ___ cold yesterday.|昨日は寒かったです。|was|were;is;did
`,
/* ======================= 中2 · New Horizon 2 ======================= */
g8: `
u0|“How was your spring vacation?” Which is a good answer?|「春休みはどうだった？」の答えは？|It was great.|Yes, it was.;I was spring.;It is great tomorrow.
u0|“What did you do during the vacation?” Which is a good answer?|「休みの間に何をした？」の答えは？|I visited my grandparents.|Yes, I did.;I visit my grandparents tomorrow.;I’m visiting.
u0|I ___ a movie with my friends last week.|先週、友だちと映画を見ました。|saw|seeing;seen;sees
u1|I am going ___ Singapore tomorrow.|私は明日シンガポールを訪れる予定です。|to visit|visit;visiting;to visiting
u1|It ___ rain tomorrow.|明日は雨がふるでしょう。|will|is;does;are
u1|“Are you going to play tennis?” (Yes) You answer …|「テニスをする予定？」（はい）|Yes, I am.|Yes, I do.;Yes, I going.;Yes, I’m go.
u1|I will ___ you some pictures.|写真を何枚か見せましょう。|show|shows;showing;to show
u1|She ___ going to study tonight.|彼女は今夜勉強するつもりです。|is|are;will;does
u1|We call ___ Ken.|私たちは彼をケンと呼びます。|him|he;his;he’s
u1|“Will you come to the party?” (No) You answer …|「パーティーに来る？」（いいえ）|No, I won’t.|No, I’m not.;No, I don’t.;No, I willn’t.
u2|___ I was a child, I lived in Sapporo.|子どものころ、私は札幌に住んでいました。|When|That;What;Who
u2|___ it rains tomorrow, we will stay home.|もし明日雨がふったら、家にいます。|If|That;What;So
u2|If you ___ time, please come.|もし時間があれば、来てください。|have|has;will have;having
u2|“Why do you like Sapporo ramen?” Which is a good answer?|「なぜ札幌ラーメンが好きなの？」の答えは？|Because the soup is thick.|Yes, I do.;It’s in Sapporo.;If soup.
u2|I think ___ this food is delicious.|私はこの食べ物はおいしいと思います。|that|what;because;who
u2|I’m tired ___ I studied a lot.|たくさん勉強したので、つかれています。|because|if;what;who
u3|I use a computer ___ English.|私は英語を勉強するためにコンピューターを使います。|to study|study;studying;studies
u3|I’m happy ___ that.|それを聞いてうれしいです。|to hear|hear;hearing;heard
u3|She has a lot of work ___.|彼女にはするべき仕事がたくさんあります。|to do|do;doing;does
u3|It is important ___ water.|水を節約することは大切です。|to save|save;saves;saved
u3|I want something ___.|何か飲むものがほしいです。|to drink|drink;drinking;drinks
u3|“Why did you go to the library?” Which is a good answer?|「なぜ図書館に行ったの？」の答えは？|To read books.|For read books.;Because read.;To reading books.
u3|It is ___ for me to speak English.|英語を話すことは私にとって簡単です。|easy|easily;to easy;ease
u4|You ___ to speak English here.|ここでは英語を話さなければなりません。|have|must;has;having
u4|He ___ to get up early.|彼は早起きしなければなりません。|has|have;must;having
u4|We must ___ water.|私たちは水を節約しなければなりません。|save|to save;saving;saves
u4|You must not ___ here.|ここで走ってはいけません。|run|to run;running;runs
u4|They enjoy ___ books.|彼らは本を読むことを楽しみます。|reading|read;to read;reads
u4|___ with him was fun.|彼と話すことは楽しかったです。|Talking|Talk;Talks;Talked
u4|“Do I have to wear a uniform?” (It’s not needed.) You answer …|「制服を着なければならない？」（必要ない）|No, you don’t have to.|No, you must.;No, you have.;No, you mustn’t to.
u4|I finished ___ my homework.|私は宿題をし終えました。|doing|to do;do;did
u5|I know how ___ this machine.|私はこの機械の使い方を知っています。|to use|use;using;used
u5|Can you show me how to ___ there?|そこへの行き方を教えてくれますか。|get|gets;getting;got
u5|I don’t know what ___.|何と言えばいいかわかりません。|to say|say;saying;says
u5|I am sure ___ this idea helps many people.|このアイデアは多くの人を助けると確信しています。|that|what;who;which
u5|Please tell me ___ to buy the ticket.|どこで切符を買えばいいか教えてください。|where|who;that;it
u5|He told ___ that he was busy.|彼は私にいそがしいと言いました。|me|I;my;mine
u6|A volleyball is ___ than a basketball.|バレーボールはバスケットボールより小さいです。|smaller|small;smallest;more small
u6|Mt. Fuji is the ___ mountain in Japan.|富士山は日本で一番高い山です。|highest|high;higher;most high
u6|This book is ___ interesting than that one.|この本はあの本よりおもしろいです。|more|most;much;very
u6|“Which is longer, the Shinano River or the Tone River?” Which is right?|信濃川と利根川、どちらが長い？|The Shinano River is.|The Tone River is.;Yes, it is.;It’s long.
u6|“Which is bigger, the sun or the moon?” Which is right?|太陽と月、どちらが大きい？|The sun is.|The moon is.;Yes, it is.;It’s big.
u6|Soccer is the ___ popular sport in the world.|サッカーは世界で一番人気のあるスポーツです。|most|more;much;best
u6|I like summer ___ than winter.|私は冬より夏のほうが好きです。|better|more good;best;well
u6|Ken runs as ___ as Taro.|ケンはタロウと同じくらい速く走ります。|fast|faster;fastest;more fast
u7|This temple ___ built 400 years ago.|この寺は400年前に建てられました。|was|is;did;were
u7|English ___ spoken in many countries.|英語は多くの国で話されています。|is|are;does;do
u7|The Taj Mahal is loved ___ many people.|タージ・マハルは多くの人に愛されています。|by|of;to;for
u7|This bird is ___ “toki” in Japanese.|この鳥は日本語で「トキ」と呼ばれています。|called|call;calling;calls
u7|“Is this cake made by your mother?” (Yes) You answer …|「このケーキはお母さんが作ったの？」（はい）|Yes, it is.|Yes, she is.;Yes, it does.;Yes, she made.
u7|Hamlet was ___ by Shakespeare.|『ハムレット』はシェイクスピアによって書かれました。|written|wrote;write;writing
u7|These cars are ___ in Japan.|これらの車は日本で作られています。|made|make;making;makes
u7|“Where is a lot of coffee grown?” Which is right?|「コーヒーがたくさん育てられているのはどこ？」の正しい答えは？|It is grown in Brazil.|It grows Brazil.;It is grow in Brazil.;Brazil is grown.
u0|We ___ a great time in Okinawa last spring.|この前の春、沖縄でとても楽しく過ごしました。|had|have;has;having
u1|I ___ busy tomorrow.|私は明日いそがしいでしょう。|will be|will;am going;be
u1|“What are you going to do this weekend?” Which is a good answer?|「今週末は何をする予定？」の答えは？|I’m going to see a movie.|Yes, I am.;I went to see a movie.;I see a movie yesterday.
u1|___ you going to visit Kyoto?|あなたは京都を訪れる予定ですか。|Are|Do;Will;Is
u1|It ___ going to be sunny tomorrow.|明日は晴れそうです。|is|are;will;does
u1|Look at those clouds. It’s going to ___.|あの雲を見て。雨がふりそうです。|rain|rains;raining;rained
u2|If it ___ sunny tomorrow, let’s go to the beach.|もし明日晴れたら、海に行こう。|is|will be;be;being
u2|When I ___ home, I always wash my hands.|家に帰ると、いつも手をあらいます。|get|gets;got;getting
u2|I know ___ she likes cats.|彼女がネコを好きなことを知っています。|that|what;because;who
u2|Why are you happy? — ___ I got a present.|なぜうれしいの？—プレゼントをもらったからです。|Because|If;So;That
u2|Take an umbrella ___ it rains.|雨がふったら、かさを持って行きなさい。|if|that;what;who
u3|I went to the park ___ soccer.|私はサッカーをするために公園に行きました。|to play|play;playing;played
u3|Do you have anything ___?|何か食べるものはありますか。|to eat|eat;eating;eats
u3|It is fun ___ new things.|新しいことを学ぶのは楽しいです。|to learn|learn;learns;learned
u3|I was surprised ___ the news.|そのニュースを聞いておどろきました。|to hear|hear;hearing;heard
u3|He got up early ___ breakfast.|彼は朝ごはんを作るために早起きしました。|to make|make;made;makes
u3|Kyoto has many places ___.|京都には訪れるべき場所がたくさんあります。|to visit|visit;visits;to visiting
u4|You ___ not run in the hallway.|ろうかを走ってはいけません。|must|have;has;don’t
u4|“Do I have to come early?” (Yes) You answer …|「早く来なければいけない？」（はい）|Yes, you do.|Yes, you have.;Yes, you must to.;Yes, I have.
u4|She doesn’t ___ to cook today.|彼女は今日料理をする必要はありません。|have|has;must;having
u4|My hobby is ___ pictures.|私の趣味は写真をとることです。|taking|take;takes;took
u4|I like ___ to music.|私は音楽を聞くのが好きです。|listening|listen;listens;listened
u4|Please stop ___. The movie is starting.|話すのをやめてください。映画が始まります。|talking|talk;talks;talked
u5|I don’t know ___ to do.|何をすればいいかわかりません。|what|that;it;this
u5|Can you tell me ___ to go?|どこへ行けばいいか教えてくれますか。|where|what;who;it
u5|She taught me ___ to make sushi.|彼女は私におすしの作り方を教えてくれました。|how|what;who;it
u5|I’m afraid ___ it will rain.|雨がふるのではないかと心配です。|that|what;who;which
u5|Please show ___ your notebook.|私にノートを見せてください。|me|I;my;mine
u5|He gave ___ a present.|彼は彼女にプレゼントをあげました。|her|she;hers;herself
u6|This bag is ___ than that one.|このかばんはあのかばんより重いです。|heavier|heavy;heaviest;more heavy
u6|Which do you like ___, dogs or cats?|犬とネコ、どちらが好きですか。|better|more good;good;well
u6|She is the ___ student in our class.|彼女はクラスで一番背が高い生徒です。|tallest|taller;tall;most tall
u6|This is the most ___ movie of all.|これは全部の中で一番わくわくする映画です。|exciting|excited;excite;excitedly
u6|Tokyo is ___ than Tsukuba.|東京はつくばより大きいです。|bigger|big;biggest;more big
u6|My bag is as ___ as yours.|私のかばんはあなたのと同じくらい大きいです。|big|bigger;biggest;more big
u6|Which is the biggest planet?|一番大きい惑星は？|Jupiter|Mars;Earth;Venus
u7|This song ___ by many young people.|この歌は多くの若者に愛されています。|is loved|loves;is love;loved
u7|Is English ___ in Australia?|オーストラリアでは英語が話されていますか。|spoken|speak;speaking;spoke
u7|The window was broken ___ Ken.|窓はケンによって割られました。|by|of;from;for
u7|When was this house built? — It ___ built in 1990.|この家はいつ建てられましたか。—1990年に建てられました。|was|is;did;were
u7|Mt. Fuji is covered ___ snow.|富士山は雪でおおわれています。|with|of;at;to
`,
/* ======================= 中3 · New Horizon 3 ======================= */
g9: `
u1|I have ___ Japanese anime twice.|私は日本のアニメを2回見たことがあります。|watched|watch;watching;watches
u1|Have you ever ___ to Kyoto?|京都に行ったことがありますか。|been|be;went;being
u1|Eddy has ___ eaten natto.|エディは一度も納豆を食べたことがありません。|never|ever;yet;ago
u1|“Have you ever climbed Mt. Fuji?” (No) You answer …|「富士山に登ったことはある？」（いいえ）|No, I haven’t.|No, I don’t.;No, I didn’t.;No, I’m not.
u1|She ___ visited Canada three times.|彼女はカナダを3回訪れたことがあります。|has|have;is;did
u1|Anime songs make me ___.|アニメソングは私を幸せにします。|happy|happily;to happy;happiness
u1|“What makes you happy?” Which is a good answer?|「何があなたを幸せにする？」の答えは？|Music makes me happy.|Music makes I happy.;Yes, it does.;I’m happy music.
u2|I have just ___ my homework.|私はちょうど宿題を終えたところです。|finished|finish;finishing;finishes
u2|Have you finished your homework ___?|もう宿題を終えましたか。|yet|ago;since;just
u2|I have already ___ lunch.|私はもう昼ごはんを食べました。|eaten|ate;eat;eating
u2|I have lived in Japan ___ five years.|私は5年間日本に住んでいます。|for|since;from;ago
u2|I have lived here ___ 2020.|私は2020年からここに住んでいます。|since|for;ago;during
u2|“How long have you lived in Tsukuba?” Which is a good answer?|「つくばにどのくらい住んでいる？」の答えは？|For three years.|Three years ago.;Yes, I have.;In Tsukuba.
u2|He ___ been busy since last week.|彼は先週からずっといそがしいです。|has|have;is;was
u3|It is important ___ us to understand this problem.|私たちがこの問題を理解することは大切です。|for|of;to;by
u3|I want you ___ me.|私はあなたに手伝ってほしいです。|to help|help;helping;helps
u3|My mother told me ___ my room.|母は私に部屋をそうじするように言いました。|to clean|clean;cleaning;cleaned
u3|Let me ___ you about sea otters.|ラッコについて話させてください。|tell|to tell;telling;tells
u3|People helped sea otters ___ safely.|人々はラッコが安全にくらせるよう手助けしました。|live|lives;living;lived
u3|It is difficult for me ___ early.|私にとって早起きするのは難しいです。|to get up|get up;getting up;got up
u4|Do you know where the shelter ___?|ひなん所がどこにあるか知っていますか。|is|does;are;do
u4|I don’t know what ___.|彼が何をほしがっているかわかりません。|he wants|does he want;wants he;he want
u4|Can you tell me where ___?|駅がどこにあるか教えてくれますか。|the station is|is the station;does the station;the station does
u4|I wonder ___ he will come.|彼は来るかしら。|if|what;who;so
u4|“Do you know who this woman is?” Which is a good answer?|「この女性がだれか知っている？」の答えは？|Yes. She is a nurse.|Yes, she does.;No, she isn’t know.;Yes, I know she.
u5|Gandhi is a man ___ influenced many people.|ガンジーは多くの人に影響をあたえた人です。|who|which;what;whose
u5|This is the book ___ I bought yesterday.|これは私が昨日買った本です。|that|who;what;where
u5|I have a dog ___ runs fast.|私は速く走る犬を飼っています。|which|what;where;whose
u5|This is a picture ___ on the internet.|これは私がインターネットで見つけた写真です。|I found|found I;I found it;finding I
u5|The girl ___ is playing the piano is my sister.|ピアノをひいている女の子は私の姉です。|who|which;what;she
u5|“Who is a person that has influenced you?” Which is a good answer?|「あなたに影響をあたえた人はだれ？」の答えは？|It’s my grandfather.|Yes, he is.;My grandfather is that.;It’s influence.
u6|I wish I ___ fly.|飛べたらいいのに。|could|can;will;am
u6|If I ___ you, I would study more.|もし私があなたなら、もっと勉強するのに。|were|am;is;be
u6|If I had a lot of money, I ___ travel.|もしお金がたくさんあれば、旅行するのに。|would|will;am;did
u6|I wish I ___ a big house.|大きな家があればいいのに。|had|have;has;having
u6|“What would you do if you were me?” Which is a good answer?|「もしあなたが私だったらどうする？」の答えは？|I would talk to her.|Yes, I would.;I were you.;If me.
u1|I have ___ to Hokkaido twice.|私は北海道に2回行ったことがあります。|been|went;go;being
u1|Has she ever ___ sushi?|彼女はおすしを食べたことがありますか。|eaten|ate;eat;eats
u1|How many times have you ___ Tokyo Disneyland?|東京ディズニーランドに何回行ったことがありますか。|visited|visit;visiting;visits
u1|I have ___ seen a shooting star.|私は流れ星を一度も見たことがありません。|never|ever;yet;since
u1|The news made her ___.|そのニュースは彼女を悲しませました。|sad|sadly;sadness;to sad
u2|I have known him ___ I was ten.|10才のときから彼を知っています。|since|for;ago;from
u2|“Has he finished his lunch yet?” (No) You answer …|「彼はもう昼ごはんを食べ終えた？」（いいえ）|No, he hasn’t.|No, he doesn’t.;No, he didn’t.;No, he isn’t.
u2|It ___ been raining since this morning.|今朝からずっと雨がふっています。|has|have;is;was
u2|We have been friends ___ a long time.|私たちは長い間友だちです。|for|since;ago;during
u2|I haven’t eaten lunch ___.|まだ昼ごはんを食べていません。|yet|already;ago;since
u2|“How long has she lived here?” Which is a good answer?|「彼女はどのくらいここに住んでいる？」の答えは？|Since 2018.|2018 ago.;Yes, she has.;Last year ago.
u3|It is easy ___ me to swim.|私にとって泳ぐのは簡単です。|for|of;to;by
u3|I want my brother ___ his room.|弟に部屋をそうじしてほしいです。|to clean|clean;cleaning;cleans
u3|My teacher told us ___ quiet.|先生は私たちに静かにするように言いました。|to be|be;being;are
u3|Let’s help them ___ the boxes.|彼らが箱を運ぶのを手伝いましょう。|carry|carries;carrying;carried
u3|What do you want me ___?|私に何をしてほしいですか。|to do|do;doing;did
u4|Do you know ___ he lives?|彼がどこに住んでいるか知っていますか。|where|what;who;which
u4|I don’t know what time ___.|今何時かわかりません。|it is|is it;does it;it does
u4|Please tell me ___ you were late.|なぜおくれたのか教えてください。|why|what;who;which
u4|Do you know when the concert ___?|コンサートがいつ始まるか知っていますか。|starts|does start;start;starting
u5|I have a friend ___ lives in Canada.|私にはカナダに住んでいる友だちがいます。|who|which;what;where
u5|This is the cake ___ my mother made.|これは母が作ったケーキです。|that|who;what;where
u5|Look at the boy ___ is running.|走っている男の子を見て。|who|which;what;whose
u5|The man ___ yesterday was kind.|私が昨日会った男の人は親切でした。|I met|met I;I met him;meeting I
u5|This is a book ___ cover is red.|これは表紙が赤い本です。|whose|who;which;what
u5|A dictionary is a book ___ tells us the meanings of words.|辞書は言葉の意味を教えてくれる本です。|which|who;what;where
u6|I wish I ___ a little brother.|弟がいればいいのに。|had|have;has;having
u6|If I ___ rich, I would buy a boat.|もしお金持ちなら、ボートを買うのに。|were|am;is;be
u6|If it were sunny, we ___ go hiking.|もし晴れていたら、ハイキングに行けるのに。|could|can;will;are
u6|What would you do if you ___ a million yen?|もし100万円あったらどうしますか。|had|have;has;having
`,
};
