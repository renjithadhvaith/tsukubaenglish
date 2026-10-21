// Unit Arcade word data. Word lines: word|picture|Japanese|price (price optional, yen).
// A line starting with # starts a new word group. Edit freely on GitHub.
export type Unit = {
  id: string;
  n: number | string;
  title: string; emoji: string; goal: string;
  text: string;
  sents: string[];
  choice?: 'word';
  review?: boolean;
};
export type Grade = { id: 'g3'|'g4'|'g5'|'g6'; grade: 3|4|5|6; book: string; units: Unit[] };

export const DATA: Grade[] = [
{id:"g3",grade:3,book:"Let’s Try 1",units:[
{id:"u1",n:1,title:"Hello!",emoji:"👋",goal:"Say hello and introduce your name and country.",
text:`# Countries
Japan|🗻|日本
America|🗽|アメリカ
Canada|🍁|カナダ
Australia|🦘|オーストラリア
China|🐼|中国
India|🐘|インド
Brazil|⚽|ブラジル
France|🥐|フランス
Italy|🍕|イタリア
Egypt|🐪|エジプト
Kenya|🦁|ケニア
Korea|🥢|韓国
# Greetings
Hello|👋|こんにちは
Hi|🙋|やあ
Good morning|🌅|おはよう
Good night|🌙|おやすみ
Goodbye|🚶|さようなら`,
sents:["Hello, I’m Ken.", "I’m from Japan.", "Hello, I’m Mia.", "I’m from Canada.", "Nice to meet you."]},
{id:"u2",n:2,title:"How are you?",emoji:"😊",goal:"Ask and answer questions about feelings.",
text:`# Feelings
happy|😊|うれしい
sad|😢|かなしい
angry|😠|おこっている
sleepy|😴|ねむい
hungry|🍽️|おなかがすいた
thirsty|🥤|のどがかわいた
tired|😩|つかれた
sick|🤒|びょうき
fine|👍|元気
great|🌟|さいこう
hot|🥵|あつい
cold|🥶|さむい
scared|😱|こわい
surprised|😲|おどろいた`,
sents:["How are you?", "I’m happy.", "I’m sleepy.", "I’m fine, thank you.", "Are you hungry?", "I’m fine."]},
{id:"u3",n:3,title:"How many?",emoji:"🔢",goal:"Count from 1 to 20 and ask about quantity.",
text:`# 1 to 10
one|1|いち
two|2|に
three|3|さん
four|4|よん
five|5|ご
six|6|ろく
seven|7|なな
eight|8|はち
nine|9|きゅう
ten|10|じゅう
# 11 to 20
eleven|11|じゅういち
twelve|12|じゅうに
thirteen|13|じゅうさん
fourteen|14|じゅうよん
fifteen|15|じゅうご
sixteen|16|じゅうろく
seventeen|17|じゅうなな
eighteen|18|じゅうはち
nineteen|19|じゅうきゅう
twenty|20|にじゅう`,
sents:["How many dogs?", "Eight dogs.", "How many pencils?", "Twelve pencils.", "One, two, three.", "How many apples?", "Ten apples."]},
{id:"u4",n:4,title:"I like blue.",emoji:"🎨",goal:"Name colors and say what you like.",
text:`# Colors
red|#E5383B|赤
blue|#2F7BEA|青
yellow|#FFD23F|黄色
green|#2DB35D|緑
orange|#FF8A1F|オレンジ
purple|#8E5BD6|むらさき
pink|#FF8FB8|ピンク
brown|#8B5A2B|茶色
black|#1B1B1B|黒
white|#FFFFFF|白
gray|#9AA0A6|灰色
light blue|#7FD0FF|水色`,
sents:["I like blue.", "I like red.", "I don’t like green.", "Do you like yellow?", "Yes, I do.", "Do you like blue?", "I don’t like blue.", "No, I don’t."]},
{id:"u5",n:5,title:"What do you like?",emoji:"⚽",goal:"Ask and answer about sports, fruit and food you like.",
text:`# Sports
soccer|⚽|サッカー
baseball|⚾|やきゅう
basketball|🏀|バスケットボール
tennis|🎾|テニス
volleyball|🏐|バレーボール
swimming|🏊|すいえい
badminton|🏸|バドミントン
table tennis|🏓|たっきゅう
# Fruits
apple|🍎|りんご
banana|🍌|バナナ
grapes|🍇|ぶどう
melon|🍈|メロン
strawberry|🍓|いちご
peach|🍑|もも
lemon|🍋|レモン
cherry|🍒|さくらんぼ
watermelon|🍉|すいか
pineapple|🍍|パイナップル
# Food
pizza|🍕|ピザ
hamburger|🍔|ハンバーガー
ice cream|🍦|アイスクリーム
spaghetti|🍝|スパゲッティ
curry|🍛|カレー
sandwich|🥪|サンドイッチ
French fries|🍟|フライドポテト
hot dog|🌭|ホットドッグ`,
sents:["What do you like?", "I like soccer.", "I like apples.", "Do you like pizza?", "Yes, I do.", "No, I don’t.", "What sport do you like?"]},
{id:"u6",n:6,title:"ALPHABET",emoji:"🔤",choice:'word',goal:"Say and write the uppercase letters A to Z.",
text:`# A to M
A|🍎|apple
B|🐻|bear
C|🐱|cat
D|🐶|dog
E|🐘|elephant
F|🐟|fish
G|🍇|grapes
H|🐴|horse
I|🍦|ice cream
J|🧃|juice
K|🪁|kite
L|🦁|lion
M|🐵|monkey
# N to Z
N|👃|nose
O|🐙|octopus
P|🍕|pizza
Q|👑|queen
R|🐰|rabbit
S|☀️|sun
T|🐯|tiger
U|☂️|umbrella
V|🎻|violin
W|🐳|whale
X|❌|X mark
Y|🪀|yo-yo
Z|🦓|zebra`,
sents:["A is for apple.", "B is for bear.", "C is for cat.", "D is for dog.", "E is for elephant."]},
{id:"u7",n:7,title:"This is for you.",emoji:"🎁",goal:"Name shapes and talk about giving gifts.",
text:`# Shapes
circle|⭕|まる
triangle|🔺|さんかく
square|⬜|しかく
rectangle|▬|ながしかく
star|⭐|ほし
heart|❤️|ハート
diamond|🔶|ひしがた
# Gifts
gift|🎁|プレゼント
flower|🌸|花
cake|🎂|ケーキ
balloon|🎈|ふうせん
card|💌|カード`,
sents:["This is for you.", "Thank you.", "It’s a star.", "What shape is it?", "It’s a red circle."]},
{id:"u8",n:8,title:"What’s this?",emoji:"🔍",goal:"Ask and answer about everyday objects.",
text:`# Objects
pen|🖊️|ペン
pencil|✏️|えんぴつ
book|📖|本
bag|🎒|かばん
ruler|📏|じょうぎ
scissors|✂️|はさみ
notebook|📓|ノート
clock|⏰|とけい
umbrella|☂️|かさ
key|🔑|かぎ
cap|🧢|ぼうし
ball|⚽|ボール
bike|🚲|じてんしゃ
camera|📷|カメラ
chair|🪑|いす
cup|☕|カップ`,
sents:["What’s this?", "It’s a pen.", "It’s an umbrella.", "Is it a book?", "Yes, it is.", "It’s a melon."]},
{id:"u9",n:9,title:"Who are you?",emoji:"🦁",goal:"Ask and answer about animals.",
text:`# Animals
dog|🐶|いぬ
cat|🐱|ねこ
bird|🐦|とり
fish|🐟|さかな
rabbit|🐰|うさぎ
bear|🐻|くま
elephant|🐘|ぞう
lion|🦁|ライオン
monkey|🐵|さる
panda|🐼|パンダ
tiger|🐯|とら
giraffe|🦒|キリン
zebra|🦓|シマウマ
horse|🐴|うま
pig|🐷|ぶた
cow|🐮|うし
frog|🐸|かえる
snake|🐍|へび
penguin|🐧|ペンギン
koala|🐨|コアラ`,
sents:["Who are you?", "I’m a lion.", "I’m a panda.", "I’m a monkey.", "Are you a rabbit?", "Are you a dog?", "Yes, I am.", "No, I’m not."]},
]},
{id:"g4",grade:4,book:"Let’s Try 2",units:[
{id:"u1",n:1,title:"Hello, world!",emoji:"🌍",goal:"Greet people and say where you are from.",
text:`# Countries
Japan|🗻|日本
America|🗽|アメリカ
Canada|🍁|カナダ
Australia|🦘|オーストラリア
China|🐼|中国
India|🐘|インド
Brazil|⚽|ブラジル
France|🥐|フランス
Italy|🍕|イタリア
Egypt|🐪|エジプト
Germany|🍺|ドイツ
Spain|💃|スペイン
# Greetings
Hello|👋|こんにちは
Hi|🙋|やあ
Good morning|🌅|おはよう
Good night|🌙|おやすみ
Goodbye|🚶|さようなら`,
sents:["Hello, I’m from Japan.", "Hi, I’m from Brazil.", "Good morning, Ken.", "Nice to meet you.", "Where are you from?"]},
{id:"u2",n:2,title:"Let’s play cards.",emoji:"🃏",goal:"Suggest activities, agree or say no, and talk about weather.",
text:`# Games
tag|🏃|おにごっこ
dodgeball|🤾|ドッジボール
cards|🃏|トランプ
rock-paper-scissors|✊|じゃんけん
hide-and-seek|🙈|かくれんぼ
soccer|⚽|サッカー
basketball|🏀|バスケットボール
baseball|⚾|やきゅう
tennis|🎾|テニス
badminton|🏸|バドミントン
table tennis|🏓|たっきゅう
volleyball|🏐|バレーボール
board game|♟️|ボードゲーム
# Weather
sunny|☀️|はれ
cloudy|☁️|くもり
rainy|🌧️|あめ
snowy|❄️|ゆき
windy|💨|かぜがつよい
stormy|⛈️|あらし
hot|🥵|あつい
cold|🥶|さむい`,
sents:["Let’s play cards.", "OK, let’s play.", "Sorry, I can’t.", "How’s the weather?", "It’s sunny.", "Yes, let’s.", "How is the weather?"]},
{id:"u3",n:3,title:"I like Mondays.",emoji:"📅",goal:"Say the days of the week and school subjects.",
text:`# Days
Monday|MON|げつようび
Tuesday|TUE|かようび
Wednesday|WED|すいようび
Thursday|THU|もくようび
Friday|FRI|きんようび
Saturday|SAT|どようび
Sunday|SUN|にちようび
# Subjects
Japanese|🎌|こくご
math|➗|さんすう
science|🔬|りか
social studies|🌏|しゃかい
English|🔤|えいご
music|🎵|おんがく
art|🎨|ずがこうさく
P.E.|🤸|たいいく
calligraphy|🖌️|しょしゃ
home economics|🧵|かてい
lunch|🍱|きゅうしょく
moral education|🤝|どうとく`,
sents:["I like Mondays.", "I have math on Tuesday.", "I like music.", "What day is it?", "It’s Friday.", "It’s Monday."]},
{id:"u4",n:4,title:"What time is it?",emoji:"🕒",goal:"Ask and tell the time.",
text:`# O’clock
one o’clock|🕐|1じ
two o’clock|🕑|2じ
three o’clock|🕒|3じ
four o’clock|🕓|4じ
five o’clock|🕔|5じ
six o’clock|🕕|6じ
seven o’clock|🕖|7じ
eight o’clock|🕗|8じ
nine o’clock|🕘|9じ
ten o’clock|🕙|10じ
eleven o’clock|🕚|11じ
twelve o’clock|🕛|12じ
# Time of day
morning|🌅|あさ
afternoon|☀️|ひる
evening|🌆|ゆうがた
night|🌙|よる
lunch time|🍱|きゅうしょくの時間
bedtime|🛌|ねる時間`,
sents:["What time is it?", "It’s eight o’clock.", "It’s three o’clock.", "It’s lunch time.", "It’s time to go.", "It’s 8:30."]},
{id:"u5",n:5,title:"Do you have a pen?",emoji:"✏️",goal:"Ask and answer about school supplies.",
text:`# School supplies
pen|🖊️|ペン
pencil|✏️|えんぴつ
eraser|🧽|けしゴム
ruler|📏|じょうぎ
scissors|✂️|はさみ
glue|🧴|のり
notebook|📓|ノート
crayons|🖍️|クレヨン
pencil case|👝|ふでばこ
paper clip|📎|クリップ
textbook|📘|きょうかしょ
calculator|🔢|けいさんき
book|📖|本
bag|🎒|かばん`,
sents:["Do you have a pen?", "Yes, I do.", "No, I don’t.", "I have a ruler.", "Here you are.", "Thank you."]},
{id:"u6",n:6,title:"Alphabet (lowercase)",emoji:"🔡",choice:'word',goal:"Recognize lowercase letters a to z.",
text:`# a to m
a|A|apple
b|B|bear
c|C|cat
d|D|dog
e|E|elephant
f|F|fish
g|G|grapes
h|H|horse
i|I|ice cream
j|J|juice
k|K|kite
l|L|lion
m|M|monkey
# n to z
n|N|nose
o|O|octopus
p|P|pizza
q|Q|queen
r|R|rabbit
s|S|sun
t|T|tiger
u|U|umbrella
v|V|violin
w|W|whale
x|X|X mark
y|Y|yo-yo
z|Z|zebra`,
sents:["Look at the letter a.", "This is a small b.", "This is a big B.", "I can write c.", "Say the letter d."]},
{id:"u7",n:7,title:"What do you want?",emoji:"🍕",goal:"Order food and say what you want.",
text:`# Food
pizza|🍕|ピザ
hamburger|🍔|ハンバーガー
French fries|🍟|フライドポテト
hot dog|🌭|ホットドッグ
sandwich|🥪|サンドイッチ
spaghetti|🍝|スパゲッティ
salad|🥗|サラダ
steak|🥩|ステーキ
curry|🍛|カレー
rice|🍚|ごはん
soup|🍲|スープ
pancake|🥞|パンケーキ
fried chicken|🍗|からあげ
# Sweets
ice cream|🍦|アイスクリーム
parfait|🍨|パフェ
cake|🎂|ケーキ
cookie|🍪|クッキー
chocolate|🍫|チョコレート
donut|🍩|ドーナツ
# Drinks
juice|🧃|ジュース
milk|🥛|牛乳
tea|🍵|お茶
coffee|☕|コーヒー
water|💧|水
# Fruit
strawberry|🍓|いちご
banana|🍌|バナナ
cherry|🍒|さくらんぼ
pineapple|🍍|パイナップル
kiwi|🥝|キウイ
melon|🍈|メロン
grapes|🍇|ぶどう
peach|🍑|もも`,
sents:["What do you want?", "I want a pizza.", "I want a banana.", "Here you are.", "No, thank you."]},
{id:"u8",n:8,title:"This is my favorite place.",emoji:"🗺️",goal:"Give and follow directions around town.",
text:`# Places
school|🏫|学校
library|📚|図書館
hospital|🏥|病院
park|🌳|公園
station|🚉|駅
post office|🏤|ゆうびんきょく
supermarket|🛒|スーパー
convenience store|🏪|コンビニ
bank|🏦|銀行
gym|🏋️|体育館
pool|🏊|プール
shrine|⛩️|神社
flower shop|💐|花屋
bakery|🥖|パン屋
restaurant|🍴|レストラン
fire station|🚒|しょうぼうしょ
police box|🚓|こうばん
# Directions
Go straight|⬆️|まっすぐ行く
Turn right|➡️|右にまがる
Turn left|⬅️|左にまがる
Stop|🛑|止まる
# School places
classroom|🧑‍🏫|教室
computer room|💻|コンピューター室
entrance|🚪|玄関
gym|🤸|体育館
library|📚|図書館、図書室
music room|🎹|音楽室
playground|🏃|運動場
school nurse’s office|🩹|保健室
restroom|🚻|トイレ
swimming pool|🏊|プール
teachers’ office|📋|職員室
school principal’s office|👔|校長室`,
sents:["Go straight.", "Turn left.", "Turn right at the corner.", "Where is the station?", "It’s next to the park.", "This is the music room.", "This is my favorite place."]},
{id:"u9",n:9,title:"This is my day.",emoji:"⏰",goal:"Talk about your daily routine.",
text:`# Daily routine
get up|⏰|起きる
wash my face|🧼|顔を洗う
brush my teeth|🪥|歯をみがく
eat breakfast|🍳|朝ごはんを食べる
go to school|🏫|学校に行く
eat lunch|🍱|昼ごはんを食べる
go home|🏠|家に帰る
do my homework|✏️|宿題をする
eat dinner|🍽️|夕ごはんを食べる
take a bath|🛁|おふろに入る
watch TV|📺|テレビを見る
go to bed|🛌|ねる
clean the room|🧹|そうじをする
walk the dog|🐕|犬のさんぽをする
read a book|📖|本を読む
play games|🎮|ゲームをする`,
sents:["I get up at six.", "I eat breakfast at seven.", "I go to school at eight.", "I watch TV at six.", "I go to bed at nine."]},
]},
{id:"g5",grade:5,book:"New Horizon 5",units:[
{id:"talk",n:"Talk",title:"Talk Tools",emoji:"💬",goal:"Use friendly phrases to start, keep going and finish a conversation.",
text:`# Talk tools
Hello.|👋|こんにちは。
Hi.|🙋|やあ。
How are you?|❓|元気ですか。
I’m good.|👍|元気です。
How about you?|👉|あなたはどうですか。
Sorry? / Pardon?|👂|もう一度言ってください。
Cool.|😎|いいね。
Good job.|👏|よくできたね。
Great.|🌟|すごいね。
That’s nice.|😊|それはいいね。
Oh, I see.|💡|なるほど。
That’s right.|✅|そのとおりです。
Thank you.|🙏|ありがとう。
You’re welcome.|🤗|どういたしまして。
No, thank you.|✋|けっこうです。
Excuse me.|🙋‍♂️|すみません。
I’m sorry.|🙇|ごめんなさい。
I don’t know.|🤷|分かりません。
It’s my turn.|☝️|わたしの番です。
It’s your turn.|🫵|あなたの番です。
Let me see.|🤔|えっと…。
Really? / Wow.|😮|本当に？／わあ。
Me, too.|🙌|わたしも。
Nice talking to you.|💬|話せてよかった。
You, too.|😄|こちらこそ。
Good luck!|🍀|がんばって！`,
sents:["How are you?", "I’m good.", "How about you?", "Really? Why do you like it?", "It’s interesting!", "Oh, that’s nice!", "Nice talking to you.", "What fruit do you like?"]},
{id:"u1",n:1,title:"Hello, friends!",emoji:"🤝",goal:"Tell each other your name and the things you like.",
text:`# Subjects
English|🔤|英語
Japanese|🎌|国語
calligraphy|🖌️|書写
social studies|🌏|社会科
math|➗|算数
science|🔬|理科
music|🎵|音楽
arts and crafts|🎨|図画工作
home economics|🧵|家庭科
P.E.|🤸|体育
moral education|🤝|道徳
period for integrated studies|🧩|総合的な学習の時間
# Sports
baseball|⚾|野球
basketball|🏀|バスケットボール
volleyball|🏐|バレーボール
dodgeball|🤾|ドッジボール
rugby|🏉|ラグビー
soccer|⚽|サッカー
tennis|🎾|テニス
table tennis|🏓|卓球
badminton|🏸|バドミントン
cricket|🏏|クリケット
gymnastics|🤸|体操
track and field|🏃|陸上競技
judo|🥋|柔道
kendo|⚔️|剣道
sumo|🤼|相撲
swimming|🏊|水泳
skateboarding|🛹|スケートボード
skiing|⛷️|スキー
# Food
rice|🍚|ご飯、米|130
rice ball|🍙|おにぎり|120
curry and rice|🍛|カレーライス|490
grilled eel|🍢|ウナギのかば焼き|830
grilled fish|🐟|焼き魚|400
bread|🍞|パン|160
sandwich|🥪|サンドイッチ|180
pancake|🥞|パンケーキ|300
pizza|🍕|ピザ|500
hamburger|🍔|ハンバーガー|340
hot dog|🌭|ホットドッグ|290
French fries|🍟|フライドポテト|260
fried chicken|🍗|フライドチキン|250
sausage|🌭|ソーセージ|190
steak|🥩|ステーキ
omelet|🍳|オムレツ|410
spaghetti|🍝|スパゲッティ|560
pie|🥧|パイ|330
salad|🥗|サラダ|240
soup|🍲|スープ
# Japanese food
fried noodles|🥡|焼きそば|350
ramen|🍜|ラーメン|480
soba|🥢|そば|420
beef bowl|🥘|牛丼|380
sushi|🍣|すし|400
tempura|🍤|天ぷら|590
# Animals
bear|🐻|クマ
elephant|🐘|ゾウ
tiger|🐯|トラ
lion|🦁|ライオン
horse|🐴|ウマ
zebra|🦓|シマウマ
camel|🐫|ラクダ
giraffe|🦒|キリン
gorilla|🦍|ゴリラ
monkey|🐵|サル
orangutan|🦧|オランウータン
panda|🐼|パンダ
koala|🐨|コアラ
dog|🐶|イヌ
cat|🐱|ネコ
fox|🦊|キツネ
rabbit|🐰|ウサギ
mouse|🐭|ネズミ
crocodile|🐊|ワニ
snake|🐍|ヘビ
frog|🐸|カエル
bird|🐦|鳥
# Action words
spell|🔤|つづる
like|❤️|好きである
listen|👂|聞く`,
sents:["How do you spell your name?", "S-O-P-H-I-A. Sophia.", "What subject do you like?", "I like P.E.", "I like science.", "What sport do you like?", "I like soccer.", "I like bears."]},
{id:"u2",n:2,title:"Happy birthday!",emoji:"🎂",goal:"Tell each other your birthday and what you want.",
text:`# Months
January|🎍|1月
February|👹|2月
March|🎎|3月
April|🌸|4月
May|🎏|5月
June|🐌|6月
July|🎋|7月
August|🍉|8月
September|🎑|9月
October|🎃|10月
November|🍁|11月
December|⛄|12月
# Dates
first|1st|1日
second|2nd|2日
third|3rd|3日
fourth|4th|4日
fifth|5th|5日
sixth|6th|6日
seventh|7th|7日
eighth|8th|8日
ninth|9th|9日
tenth|10th|10日
eleventh|11th|11日
twelfth|12th|12日
thirteenth|13th|13日
fourteenth|14th|14日
fifteenth|15th|15日
sixteenth|16th|16日
seventeenth|17th|17日
eighteenth|18th|18日
nineteenth|19th|19日
twentieth|20th|20日
twenty-first|21st|21日
twenty-second|22nd|22日
twenty-third|23rd|23日
twenty-fourth|24th|24日
twenty-fifth|25th|25日
twenty-sixth|26th|26日
twenty-seventh|27th|27日
twenty-eighth|28th|28日
twenty-ninth|29th|29日
thirtieth|30th|30日
thirty-first|31st|31日
# Events of the year
birthday|🎂|誕生日
New Year’s Day|🌅|元日
Dolls’ Festival|🎎|ひな祭り
cherry blossom viewing|🌸|花見
Children’s Day|🎏|こどもの日
Star Festival|🎋|七夕
fireworks festival|🎆|花火大会
Halloween|🎃|ハロウィーン
Christmas|🎄|クリスマス
New Year’s Eve|🔔|大みそか
# Stationery
crayon|🖍️|クレヨン
marker|🖌️|マーカー
pen|🖊️|ペン
pencil|✏️|えんぴつ
pencil case|👝|筆箱
eraser|🧽|消しゴム
ruler|📏|定規
glue|🧴|のり
scissors|✂️|はさみ
stapler|📎|ホッチキス
notebook|📓|ノート
pencil sharpener|✏️🌀|えんぴつけずり
# My things
bag|👜|かばん
bat|🏏|バット
glove|🧤|グローブ
racket|🏸|ラケット
soccer shoes|👟|サッカーシューズ
umbrella|☂️|かさ
glass|🥛|コップ
mug|☕|マグカップ
textbook|📘|教科書
comic book|💥|マンガ本
dictionary|📙|辞書
present|🎁|プレゼント
treasure|💎|宝物
sticker|🏷️|ステッカー
ticket|🎫|チケット
watch|⌚|腕時計
TV|📺|テレビ
computer|💻|コンピューター
smartphone|📱|スマートフォン
tablet|📲|タブレット
desk|📝|机
chair|🪑|いす
bed|🛏️|ベッド
# Size and speed
big|🐘|大きい
small|🐜|小さい
new|✨|新しい
old|🏚️|古い
long|📏|長い
short|🤏|短い
fast|🏎️|速い
slow|🐢|おそい
high|🏔️|高い
low|⏬|低い
# Action words
want|💭|ほしい`,
sents:["When is your birthday?", "My birthday is June 19th.", "What do you want for your birthday?", "I want a new tablet.", "I want a new pencil case.", "My birthday is in January.", "It’s January 1st.", "Is it big?"]},
{id:"u3",n:3,title:"Can you play dodgeball?",emoji:"🎶",goal:"Tell each other what you can and can’t do.",
text:`# Action words
play|🎲|（スポーツなどを）する、演奏する
walk|🚶|歩く
run|🏃|走る
dance|💃|踊る
jump|🦘|跳ぶ
catch|🧤|とる、つかまえる
swim|🏊|泳ぐ
fly|🕊️|飛ぶ
sing|🎤|歌う
cook|🍳|料理をする
# Instruments
recorder|🎶|リコーダー
harmonica|🎼|ハーモニカ
triangle|🔺|トライアングル
piano|🎹|ピアノ
guitar|🎸|ギター
violin|🎻|バイオリン
drum|🥁|太鼓
xylophone|🌈|木琴
keyboard harmonica|🎹🎵|鍵盤ハーモニカ
# Sea animals
whale|🐳|クジラ
dolphin|🐬|イルカ
penguin|🐧|ペンギン
sea turtle|🐢|ウミガメ
fish|🐟|魚
shark|🦈|サメ
crab|🦀|カニ
jellyfish|🎐|クラゲ
# Feelings
fine|🙂|元気な
good|👍|良い
great|🌟|すばらしい
happy|😊|楽しい、幸せな
sad|😢|悲しい
nervous|😰|緊張して
tired|😩|つかれた
sleepy|😴|ねむい
busy|💼|いそがしい
hungry|🍽️|空腹な
thirsty|🥤|のどがかわいた
# Weather
sunny|☀️|晴れている
cloudy|☁️|くもった
windy|💨|風の強い
rainy|🌧️|雨がふっている
snowy|❄️|雪がふっている
cold|🥶|寒い
warm|🌤️|暖かい
hot|🥵|暑い
humid|💦|湿気の多い`,
sents:["Can you play the recorder?", "No, I can’t.", "I can’t play the recorder.", "I can play the piano.", "I can sing well.", "Whales can swim fast.", "I’m fine.", "It’s a sunny day."]},
{id:"u4",n:4,title:"Who is this?",emoji:"👪",goal:"Introduce people close to you.",
text:`# Family
grandfather|👴|おじいさん
grandmother|👵|おばあさん
grandparents|👴👵|祖父母
father|🧔|お父さん
mother|👩‍🦰|お母さん
parents|👨‍👩‍👧|両親
uncle|🧑‍🦱|おじさん
aunt|👩‍🦱|おばさん
brother|👦|お兄さん、弟
me|🙋|わたしを（に）
sister|👧|お姉さん、妹
cousin|🧑|いとこ
# People
I|🙋|わたしは
you|👉|あなたは
she|👩|彼女は
he|👨|彼は
we|🙌|わたしたちは
children|👧👦|子供たち
child|🧒|子供
boy|👦|男の子
girl|👧|女の子
man|🧑|男性
woman|👱‍♀️|女性
classmates|🧑‍🤝‍🧑|クラスメート
friends|👫|友達
baby|👶|赤ちゃん
# Personality
active|🏃|活動的な
brave|🦁|勇敢な
friendly|🤝|友好的な
funny|🤣|おもしろい
kind|🤗|親切な
shy|🙈|内気な
smart|🧠|利口な
strong|💪|強い
# Jobs
artist|🎨|芸術家
writer|✍️|作家
singer|🎤|歌手
comedian|🤡|お笑い芸人
doctor|👨‍⚕️|医者
nurse|👩‍⚕️|看護師
vet|🐾|獣医
zookeeper|🐒|動物園の飼育員
cook|👨‍🍳|コック、料理人
baker|🥐|パン焼き職人
farmer|🧑‍🌾|農場主
police officer|👮|警察官
fire fighter|👨‍🚒|消防士
pilot|👨‍✈️|パイロット
programmer|💻|プログラマー
office worker|🧑‍💼|会社員
astronaut|🧑‍🚀|宇宙飛行士
teacher|👩‍🏫|先生
researcher|🔬|研究者
scientist|🧪|科学者
flight attendant|🛫|客室乗務員
baseball player|⚾|野球選手
mountaineer|🧗|登山家
# Instruments
recorder|🎶|リコーダー
harmonica|🎼|ハーモニカ
triangle|🔺|トライアングル
piano|🎹|ピアノ
guitar|🎸|ギター
violin|🎻|バイオリン
drum|🥁|太鼓
xylophone|🌈|木琴
keyboard harmonica|🎹🎵|鍵盤ハーモニカ`,
sents:["Who is this?", "This is my friend, Jessica.", "She can play tennis very well.", "She is a good tennis player.", "Who is Carlos?", "He is my father.", "He is a soccer player.", "He is strong.", "He can kick well."]},
{id:"u5",n:5,title:"Let’s go to the zoo.",emoji:"🗺️",goal:"Ask where places are and give directions.",
text:`# Town
house|🏠|家
park|🌳|公園
library|📚|図書館
museum|🏛️|博物館、美術館
hospital|🏥|病院
bus stop|🚏|バス停
station|🚉|駅
police station|🚓|警察署
fire station|🚒|消防署
post office|🏤|郵便局
bookstore|📖|書店
restaurant|🍴|レストラン
supermarket|🛒|スーパーマーケット
castle|🏯|城
shrine|⛩️|神社
temple|🛕|寺
church|⛪|教会
aquarium|🐠|水族館
stadium|🏟️|スタジアム
zoo|🦁|動物園
amusement park|🎢|遊園地
convenience store|🏪|コンビニエンスストア
elementary school|🏫|小学校
junior high school|🏢|中学校
# Vehicles
bus|🚌|バス
taxi|🚕|タクシー
bike|🚲|自転車
train|🚆|電車
# Directions
go|🚶|進む
straight|⬆️|まっすぐに
turn|🔄|向きを変える、曲がる
right|↪️|右、右に
left|↩️|左、左に
see|👀|見る、見える
up|🔼|上へ
down|🔽|下へ
block|🏘️|一区画
corner|📐|角
# Position
by|↔️|そばに
in|📥|中に
on|🔝|上に
under|⤵️|下に
# How was it?
good|👍|良い
great|🌟|すばらしい、すごい
bad|👎|悪い
nice|😊|すてきな、親切な
amazing|😲|おどろくほどすばらしい
fantastic|🤩|すばらしい、すてきな
wonderful|✨|すばらしい、おどろくべき
beautiful|🌹|美しい
cool|😎|かっこいい
cute|🥰|かわいい
favorite|💖|お気に入りの
interesting|🧐|おもしろい
exciting|🎉|わくわくさせる
famous|🏆|有名な
popular|👥|人気のある
colorful|🌈|色あざやかな
international|🌐|国際的な
fun|😄|楽しいこと
# Animals
bear|🐻|クマ
elephant|🐘|ゾウ
tiger|🐯|トラ
lion|🦁|ライオン
horse|🐴|ウマ
zebra|🦓|シマウマ
camel|🐫|ラクダ
giraffe|🦒|キリン
gorilla|🦍|ゴリラ
monkey|🐵|サル
orangutan|🦧|オランウータン
panda|🐼|パンダ
koala|🐨|コアラ
dog|🐶|イヌ
cat|🐱|ネコ
fox|🦊|キツネ
rabbit|🐰|ウサギ
mouse|🐭|ネズミ
crocodile|🐊|ワニ
snake|🐍|ヘビ
frog|🐸|カエル
bird|🐦|鳥
# Action words
have|🤲|ある、持っている
go|➡️|行く
turn|🔄|向きを変える、曲がる
see|👀|見る、見える
look|👁️|見る、目を向ける
drink|🥤|飲む`,
sents:["Where is the post office?", "Go straight for two blocks.", "Turn right.", "You can see it on your left.", "What do you have in your town?", "We have a nice park.", "It’s by the chair."]},
{id:"u6",n:6,title:"At a restaurant.",emoji:"🍽️",goal:"Order politely and ask about prices.",
text:`# Food
rice|🍚|ご飯、米|130
rice ball|🍙|おにぎり|120
curry and rice|🍛|カレーライス|490
grilled eel|🍢|ウナギのかば焼き|830
grilled fish|🐟|焼き魚|400
bread|🍞|パン|160
sandwich|🥪|サンドイッチ|180
pancake|🥞|パンケーキ|300
pizza|🍕|ピザ|500
hamburger|🍔|ハンバーガー|340
hot dog|🌭|ホットドッグ|290
French fries|🍟|フライドポテト|260
fried chicken|🍗|フライドチキン|250
sausage|🌭|ソーセージ|190
steak|🥩|ステーキ
omelet|🍳|オムレツ|410
spaghetti|🍝|スパゲッティ|560
pie|🥧|パイ|330
salad|🥗|サラダ|240
soup|🍲|スープ
# Japanese food
fried noodles|🥡|焼きそば|350
ramen|🍜|ラーメン|480
soba|🥢|そば|420
beef bowl|🥘|牛丼|380
sushi|🍣|すし|400
tempura|🍤|天ぷら|590
# Drinks
coffee|☕|コーヒー|150
tea|🫖|紅茶、茶|140
green tea|🍵|緑茶|150
juice|🧃|ジュース|200
soda|🥤|ソーダ|130
milk|🥛|牛乳|110
water|🚰|水|0
mineral water|💧|ミネラルウォーター|100
# Dessert
cake|🍰|ケーキ|250
donut|🍩|ドーナツ
parfait|🍨|パフェ|320
pudding|🍮|プリン|210
ice cream|🍦|アイスクリーム|220
shaved ice|🍧|かき氷|170
chocolate|🍫|チョコレート|110
cream puff|🧁|シュークリーム|120
popcorn|🍿|ポップコーン|190
potato chips|🥔|ポテトチップス|120
# Taste
bitter|😖|苦い
sweet|🍬|あまい
salty|🧂|塩からい
sour|🍋|すっぱい
spicy|🌶️|からい
delicious|😋|とてもおいしい
soft|☁️|やわらかい
hard|🪨|かたい
cold|🧊|冷たい
hot|🔥|熱い
# Numbers
zero|0|
one|1|
two|2|
three|3|
four|4|
five|5|
six|6|
seven|7|
eight|8|
nine|9|
ten|10|
eleven|11|
twelve|12|
thirteen|13|
fourteen|14|
fifteen|15|
sixteen|16|
seventeen|17|
eighteen|18|
nineteen|19|
twenty|20|
twenty-one|21|
twenty-five|25|
thirty|30|
forty|40|
fifty|50|
sixty|60|
seventy|70|
eighty|80|
ninety|90|
one hundred|100|`,
sents:["What would you like?", "I’d like a beef bowl and orange juice.", "How much is it?", "One set is 980 yen.", "I’d like rice.", "I’d like coffee.", "I’d like cake.", "It’s sour."]},
{id:"u7",n:7,title:"Welcome to Japan!",emoji:"🏯",goal:"Introduce wonderful places in Japan.",
text:`# Seasons
spring|🌷|春
summer|🌻|夏
fall|🍂|秋
winter|☃️|冬
# Colors
white|#FFFFFF|白
red|#E5383B|赤
orange|#FF8A1F|だいだい
yellow|#FFD23F|黄
green|#2DB35D|緑
pink|#FF8FB8|もも（色）
purple|#8E5BD6|むらさき
brown|#8B5A2B|茶
black|#1B1B1B|黒
blue|#2F7BEA|青
light blue|#9ED8FF|水色
yellow green|#A8D63A|黄緑
gold|#D4AF37|金（色）
silver|#C0C0C0|銀（色）
# Shapes
circle|⭕|円
cross|➕|十字形
diamond|🔶|ひし形
heart|❤️|ハート形
rectangle|▬|長方形
square|⬜|正方形
star|⭐|星形
triangle|🔺|三角形
# Town
house|🏠|家
park|🌳|公園
library|📚|図書館
museum|🏛️|博物館、美術館
hospital|🏥|病院
bus stop|🚏|バス停
station|🚉|駅
police station|🚓|警察署
fire station|🚒|消防署
post office|🏤|郵便局
bookstore|📖|書店
restaurant|🍴|レストラン
supermarket|🛒|スーパーマーケット
castle|🏯|城
shrine|⛩️|神社
temple|🛕|寺
church|⛪|教会
aquarium|🐠|水族館
stadium|🏟️|スタジアム
zoo|🦁|動物園
amusement park|🎢|遊園地
convenience store|🏪|コンビニエンスストア
elementary school|🏫|小学校
junior high school|🏢|中学校
# How was it?
good|👍|良い
great|🌟|すばらしい、すごい
bad|👎|悪い
nice|😊|すてきな、親切な
amazing|😲|おどろくほどすばらしい
fantastic|🤩|すばらしい、すてきな
wonderful|✨|すばらしい、おどろくべき
beautiful|🌹|美しい
cool|😎|かっこいい
cute|🥰|かわいい
favorite|💖|お気に入りの
interesting|🧐|おもしろい
exciting|🎉|わくわくさせる
famous|🏆|有名な
popular|👥|人気のある
colorful|🌈|色あざやかな
international|🌐|国際的な
fun|😄|楽しいこと
# Japan places (extra)
Hokkaido|🦀|北海道
Tokyo|🗼|東京
Kyoto|⛩️|京都
Nara|🦌|奈良
Osaka|🐙|大阪
Hiroshima|🕊️|広島
Okinawa|🌺|沖縄
Hirosaki|🌸|弘前
Tsukuba|🚀|つくば
# Action words
eat|🍴|食べる
buy|🛒|買う`,
sents:["Where do you want to go in Japan?", "I want to go to Hirosaki in spring.", "Why do you want to go to Hirosaki?", "I want to see the Cherry Blossom Festival.", "It’s beautiful.", "I like spring.", "I like white.", "I like circles."]},
{id:"u8",n:8,title:"Who is your hero?",emoji:"🦸",goal:"Introduce a person you look up to.",
text:`# Jobs
artist|🎨|芸術家
writer|✍️|作家
singer|🎤|歌手
comedian|🤡|お笑い芸人
doctor|👨‍⚕️|医者
nurse|👩‍⚕️|看護師
vet|🐾|獣医
zookeeper|🐒|動物園の飼育員
cook|👨‍🍳|コック、料理人
baker|🥐|パン焼き職人
farmer|🧑‍🌾|農場主
police officer|👮|警察官
fire fighter|👨‍🚒|消防士
pilot|👨‍✈️|パイロット
programmer|💻|プログラマー
office worker|🧑‍💼|会社員
astronaut|🧑‍🚀|宇宙飛行士
teacher|👩‍🏫|先生
researcher|🔬|研究者
scientist|🧪|科学者
flight attendant|🛫|客室乗務員
baseball player|⚾|野球選手
mountaineer|🧗|登山家
# Personality
active|🏃|活動的な
brave|🦁|勇敢な
friendly|🤝|友好的な
funny|🤣|おもしろい
kind|🤗|親切な
shy|🙈|内気な
smart|🧠|利口な
strong|💪|強い
# Family
grandfather|👴|おじいさん
grandmother|👵|おばあさん
grandparents|👴👵|祖父母
father|🧔|お父さん
mother|👩‍🦰|お母さん
parents|👨‍👩‍👧|両親
uncle|🧑‍🦱|おじさん
aunt|👩‍🦱|おばさん
brother|👦|お兄さん、弟
me|🙋|わたしを（に）
sister|👧|お姉さん、妹
cousin|🧑|いとこ
# Body
hair|💇|髪
head|👤|頭
face|😀|顔
shoulder|🤷|肩
hand|✋|手
arm|💪|腕
knee|🧎|ひざ
eye|👁️|目
ear|👂|耳
nose|👃|鼻
mouth|👄|口
teeth|🦷|歯
neck|🦒|首
leg|🦵|脚
toe|🦶|足の指
# Fun and play
camping|⛺|キャンプ
dancing|💃|踊り
fishing|🎣|魚つり
hiking|🥾|ハイキング
shopping|🛍️|買い物
reading|📖|読書
drawing|✏️|絵をかくこと
jogging|🏃|ジョギング
skateboarding|🛹|スケートボード
swinging|🎠|ぶらんこ乗り
playing the piano|🎹|ピアノをひくこと
playing video games|🎮|テレビゲームをすること
seeing movies|🎬|映画を見ること
cards|🃏|カード、トランプ
jump rope|🪢|縄とび
tag|🏃‍♀️|おにごっこ
hide-and-seek|🙈|かくれんぼ
rock-paper-scissors|✊|じゃんけん`,
sents:["Who is your hero?", "My hero is my mother.", "She is a smart researcher.", "She is good at cooking.", "She is very kind.", "This is my head.", "Do you like camping?"]},
]},
{id:"g6",grade:6,book:"New Horizon 6",units:[
{id:"u0",n:0,title:"Alphabet Review",emoji:"🔤",choice:'word',goal:"Recognize and write the alphabet without common errors.",
text:`# A to M
A|a|
B|b|
C|c|
D|d|
E|e|
F|f|
G|g|
H|h|
I|i|
J|j|
K|k|
L|l|
M|m|
# N to Z
N|n|
O|o|
P|p|
Q|q|
R|r|
S|s|
T|t|
U|u|
V|v|
W|w|
X|x|
Y|y|
Z|z|`,
sents:["I can write the alphabet.", "This is a big A.", "This is a small a.", "Say the letter B.", "Write the letter C."]},
{id:"talk",n:"Talk",title:"Talk Tools",emoji:"💬",goal:"Use friendly phrases to start, keep going and finish a conversation.",
text:`# Talk tools
Hello.|👋|こんにちは。
Hi.|🙋|やあ。
How are you?|❓|元気ですか。
I’m good.|👍|元気です。
How about you?|👉|あなたはどうですか。
Sorry? / Pardon?|👂|もう一度言ってください。
Cool.|😎|いいね。
Good job.|👏|よくできたね。
Great.|🌟|すごいね。
That’s nice.|😊|それはいいね。
Oh, I see.|💡|なるほど。
That’s right.|✅|そのとおりです。
Thank you.|🙏|ありがとう。
You’re welcome.|🤗|どういたしまして。
No, thank you.|✋|けっこうです。
Excuse me.|🙋‍♂️|すみません。
I’m sorry.|🙇|ごめんなさい。
I don’t know.|🤷|分かりません。
It’s my turn.|☝️|わたしの番です。
It’s your turn.|🫵|あなたの番です。
Let me see.|🤔|えっと…。
Really? / Wow.|😮|本当に？／わあ。
Me, too.|🙌|わたしも。
Nice talking to you.|💬|話せてよかった。
You, too.|😄|こちらこそ。
Good luck!|🍀|がんばって！`,
sents:["How are you?", "I’m good.", "How about you?", "Really? Why do you like it?", "It’s interesting!", "Oh, that’s nice!", "Nice talking to you.", "Good luck!"]},
{id:"u1",n:1,title:"This is me!",emoji:"🙋",goal:"Introduce yourself, your favorite things and your treasure.",
text:`# My things
bag|👜|かばん
bat|🏏|バット
glove|🧤|グローブ
racket|🏸|ラケット
soccer shoes|👟|サッカーシューズ
umbrella|☂️|かさ
glass|🥛|コップ
mug|☕|マグカップ
textbook|📘|教科書
comic book|💥|マンガ本
dictionary|📙|辞書
present|🎁|プレゼント
treasure|💎|宝物
sticker|🏷️|ステッカー
ticket|🎫|チケット
watch|⌚|腕時計
TV|📺|テレビ
computer|💻|コンピューター
smartphone|📱|スマートフォン
tablet|📲|タブレット
desk|📝|机
chair|🪑|いす
bed|🛏️|ベッド
# Sports
baseball|⚾|野球
basketball|🏀|バスケットボール
volleyball|🏐|バレーボール
dodgeball|🤾|ドッジボール
rugby|🏉|ラグビー
soccer|⚽|サッカー
tennis|🎾|テニス
table tennis|🏓|卓球
badminton|🏸|バドミントン
cricket|🏏|クリケット
gymnastics|🤸|体操
track and field|🏃|陸上競技
judo|🥋|柔道
kendo|⚔️|剣道
sumo|🤼|相撲
swimming|🏊|水泳
skateboarding|🛹|スケートボード
skiing|⛷️|スキー
# Colors
white|#FFFFFF|白
red|#E5383B|赤
orange|#FF8A1F|だいだい
yellow|#FFD23F|黄
green|#2DB35D|緑
pink|#FF8FB8|もも（色）
purple|#8E5BD6|むらさき
brown|#8B5A2B|茶
black|#1B1B1B|黒
blue|#2F7BEA|青
light blue|#9ED8FF|水色
yellow green|#A8D63A|黄緑
gold|#D4AF37|金（色）
silver|#C0C0C0|銀（色）
# Fun and play
camping|⛺|キャンプ
dancing|💃|踊り
fishing|🎣|魚つり
hiking|🥾|ハイキング
shopping|🛍️|買い物
reading|📖|読書
drawing|✏️|絵をかくこと
jogging|🏃|ジョギング
skateboarding|🛹|スケートボード
swinging|🎠|ぶらんこ乗り
playing the piano|🎹|ピアノをひくこと
playing video games|🎮|テレビゲームをすること
seeing movies|🎬|映画を見ること
cards|🃏|カード、トランプ
jump rope|🪢|縄とび
tag|🏃‍♀️|おにごっこ
hide-and-seek|🙈|かくれんぼ
rock-paper-scissors|✊|じゃんけん
# Family
grandfather|👴|おじいさん
grandmother|👵|おばあさん
grandparents|👴👵|祖父母
father|🧔|お父さん
mother|👩‍🦰|お母さん
parents|👨‍👩‍👧|両親
uncle|🧑‍🦱|おじさん
aunt|👩‍🦱|おばさん
brother|👦|お兄さん、弟
me|🙋|わたしを（に）
sister|👧|お姉さん、妹
cousin|🧑|いとこ
# People
I|🙋|わたしは
you|👉|あなたは
she|👩|彼女は
he|👨|彼は
we|🙌|わたしたちは
children|👧👦|子供たち
child|🧒|子供
boy|👦|男の子
girl|👧|女の子
man|🧑|男性
woman|👱‍♀️|女性
classmates|🧑‍🤝‍🧑|クラスメート
friends|👫|友達
baby|👶|赤ちゃん
# Months
January|🎍|1月
February|👹|2月
March|🎎|3月
April|🌸|4月
May|🎏|5月
June|🐌|6月
July|🎋|7月
August|🍉|8月
September|🎑|9月
October|🎃|10月
November|🍁|11月
December|⛄|12月
# Action words
speak|🗣️|話す
live|🏠|住む
make|🔨|作る
wear|👕|身につけている、着ている`,
sents:["Hello, I’m Nadia.", "I’m from Kenya.", "I can speak Swahili and English.", "I like dancing.", "What is your treasure?", "My treasure is this sweatshirt.", "It’s from my friends in Kenya."]},
{id:"u2",n:2,title:"My Daily Schedule",emoji:"🕗",goal:"Talk about your daily life.",
text:`# Daily life
get up|⏰|起きる
comb my hair|💇|髪をとかす
take out the garbage|🗑️|ごみを出す
get the newspaper|📰|新聞を取る
have breakfast|🍳|朝食を食べる
brush my teeth|🪥|歯をみがく
go to school|🏫|学校へ行く
study English|🔤|英語を勉強する
have lunch|🍱|昼食を食べる
go home|🏠|家へ帰る
play soccer|⚽|サッカーをする
walk my dog|🐕|イヌを散歩させる
do my homework|✏️|宿題をする
have dinner|🍽️|夕食を食べる
wash the dishes|🧽|皿をあらう
watch TV|📺|テレビを見る
take a bath|🛁|風呂に入る
go to bed|🛌|ねる
# How often
always|🌕|いつも
usually|🌖|たいてい、ふだん
sometimes|🌗|ときどき
never|🌑|決して…ない
# Time of day
morning|🌅|午前、朝
afternoon|☀️|午後
evening|🌆|夕方、晩
night|🌙|夜
# Days
Sunday|SUN|日曜日
Monday|MON|月曜日
Tuesday|TUE|火曜日
Wednesday|WED|水曜日
Thursday|THU|木曜日
Friday|FRI|金曜日
Saturday|SAT|土曜日
# Numbers
zero|0|
one|1|
two|2|
three|3|
four|4|
five|5|
six|6|
seven|7|
eight|8|
nine|9|
ten|10|
eleven|11|
twelve|12|
thirteen|13|
fourteen|14|
fifteen|15|
sixteen|16|
seventeen|17|
eighteen|18|
nineteen|19|
twenty|20|
twenty-one|21|
twenty-five|25|
thirty|30|
forty|40|
fifty|50|
sixty|60|
seventy|70|
eighty|80|
ninety|90|
one hundred|100|
# Action words
talk|💬|話す
watch|📺|（テレビなどを）見る
read|📖|読む
help|🤝|手伝う
practice|🏋️|練習する
clean|🧹|そうじをする`,
sents:["I always get up at 6 a.m.", "I usually play basketball at 3 p.m.", "I sometimes watch TV at 8 p.m.", "I usually go to bed at 10 p.m.", "I always walk my dog.", "It’s Sunday."]},
{id:"u3",n:3,title:"My Weekend",emoji:"🏖️",goal:"Tell each other what you did on the weekend.",
text:`# Past tense
ate|eat|食べた
went|go|行った
saw|see|見た
had|have|持っていた、食べた
made|make|作った
enjoyed|enjoy|楽しんだ
played|play|した、演奏した
watched|watch|見た
# Town
house|🏠|家
park|🌳|公園
library|📚|図書館
museum|🏛️|博物館、美術館
hospital|🏥|病院
bus stop|🚏|バス停
station|🚉|駅
police station|🚓|警察署
fire station|🚒|消防署
post office|🏤|郵便局
bookstore|📖|書店
restaurant|🍴|レストラン
supermarket|🛒|スーパーマーケット
castle|🏯|城
shrine|⛩️|神社
temple|🛕|寺
church|⛪|教会
aquarium|🐠|水族館
stadium|🏟️|スタジアム
zoo|🦁|動物園
amusement park|🎢|遊園地
convenience store|🏪|コンビニエンスストア
elementary school|🏫|小学校
junior high school|🏢|中学校
# Weather
sunny|☀️|晴れている
cloudy|☁️|くもった
windy|💨|風の強い
rainy|🌧️|雨がふっている
snowy|❄️|雪がふっている
cold|🥶|寒い
warm|🌤️|暖かい
hot|🥵|暑い
humid|💦|湿気の多い
# Dessert
cake|🍰|ケーキ|250
donut|🍩|ドーナツ
parfait|🍨|パフェ|320
pudding|🍮|プリン|210
ice cream|🍦|アイスクリーム|220
shaved ice|🍧|かき氷|170
chocolate|🍫|チョコレート|110
cream puff|🧁|シュークリーム|120
popcorn|🍿|ポップコーン|190
potato chips|🥔|ポテトチップス|120
# How was it?
good|👍|良い
great|🌟|すばらしい、すごい
bad|👎|悪い
nice|😊|すてきな、親切な
amazing|😲|おどろくほどすばらしい
fantastic|🤩|すばらしい、すてきな
wonderful|✨|すばらしい、おどろくべき
beautiful|🌹|美しい
cool|😎|かっこいい
cute|🥰|かわいい
favorite|💖|お気に入りの
interesting|🧐|おもしろい
exciting|🎉|わくわくさせる
famous|🏆|有名な
popular|👥|人気のある
colorful|🌈|色あざやかな
international|🌐|国際的な
fun|😄|楽しいこと
# Action words
enjoy|😄|楽しむ`,
sents:["I went to the stadium.", "I enjoyed watching a rugby game.", "I ate fried chicken.", "It was great.", "I ate a hamburger.", "It’s a sunny day."]},
{id:"u4",n:4,title:"Let’s see the world.",emoji:"🌍",goal:"Introduce a country you want to visit.",
text:`# World
Asia|🌏|アジア
Africa|🌍|アフリカ
Europe|🏰|ヨーロッパ
Oceania|🦘|オセアニア
North America|🗽|北アメリカ
South America|🦙|南アメリカ
Japan|🗾|日本
America|🦅|アメリカ
China|🐼|中国
the U.K.|💂|イギリス
France|🥖|フランス
Egypt|🐪|エジプト
Brazil|⚽|ブラジル
Australia|🐨|オーストラリア
north|N|北
south|S|南
east|E|東
west|W|西
# Landmarks (extra)
Statue of Liberty|🗽|自由の女神
Eiffel Tower|🗼|エッフェル塔
Great Wall|🧱|万里の長城
Pyramids|🔺|ピラミッド
Taj Mahal|🕌|タージ・マハル
Big Ben|🕰️|ビッグ・ベン
Golden Gate Bridge|🌉|ゴールデンゲートブリッジ
Mt. Fuji|🗻|富士山
# Animals
bear|🐻|クマ
elephant|🐘|ゾウ
tiger|🐯|トラ
lion|🦁|ライオン
horse|🐴|ウマ
zebra|🦓|シマウマ
camel|🐫|ラクダ
giraffe|🦒|キリン
gorilla|🦍|ゴリラ
monkey|🐵|サル
orangutan|🦧|オランウータン
panda|🐼|パンダ
koala|🐨|コアラ
dog|🐶|イヌ
cat|🐱|ネコ
fox|🦊|キツネ
rabbit|🐰|ウサギ
mouse|🐭|ネズミ
crocodile|🐊|ワニ
snake|🐍|ヘビ
frog|🐸|カエル
bird|🐦|鳥
# Town
house|🏠|家
park|🌳|公園
library|📚|図書館
museum|🏛️|博物館、美術館
hospital|🏥|病院
bus stop|🚏|バス停
station|🚉|駅
police station|🚓|警察署
fire station|🚒|消防署
post office|🏤|郵便局
bookstore|📖|書店
restaurant|🍴|レストラン
supermarket|🛒|スーパーマーケット
castle|🏯|城
shrine|⛩️|神社
temple|🛕|寺
church|⛪|教会
aquarium|🐠|水族館
stadium|🏟️|スタジアム
zoo|🦁|動物園
amusement park|🎢|遊園地
convenience store|🏪|コンビニエンスストア
elementary school|🏫|小学校
junior high school|🏢|中学校
# Taste
bitter|😖|苦い
sweet|🍬|あまい
salty|🧂|塩からい
sour|🍋|すっぱい
spicy|🌶️|からい
delicious|😋|とてもおいしい
soft|☁️|やわらかい
hard|🪨|かたい
cold|🧊|冷たい
hot|🔥|熱い
# How was it?
good|👍|良い
great|🌟|すばらしい、すごい
bad|👎|悪い
nice|😊|すてきな、親切な
amazing|😲|おどろくほどすばらしい
fantastic|🤩|すばらしい、すてきな
wonderful|✨|すばらしい、おどろくべき
beautiful|🌹|美しい
cool|😎|かっこいい
cute|🥰|かわいい
favorite|💖|お気に入りの
interesting|🧐|おもしろい
exciting|🎉|わくわくさせる
famous|🏆|有名な
popular|👥|人気のある
colorful|🌈|色あざやかな
international|🌐|国際的な
fun|😄|楽しいこと
# Action words
visit|🧳|訪問する
ride|🚲|乗る`,
sents:["I want to go to America.", "You can eat big hamburgers in America.", "You can see the Golden Gate Bridge.", "You can visit the Computer History Museum in California.", "It’s bitter.", "It’s beautiful."]},
{id:"u5",n:5,title:"Where is it from?",emoji:"📦",goal:"Think about our links with the world and present them.",
text:`# Fruit and vegetables
apple|🍎|リンゴ
banana|🍌|バナナ
bean|🫘|豆
broccoli|🥦|ブロッコリー
cabbage|🥬|キャベツ
carrot|🥕|ニンジン
cherry|🍒|サクランボ
corn|🌽|トウモロコシ
cucumber|🥒|キュウリ
eggplant|🍆|ナス
grapes|🍇|ブドウ
green pepper|🫑|ピーマン
kiwi fruit|🥝|キウイフルーツ
lemon|🍋|レモン
lettuce|🥗|レタス
melon|🍈|メロン
mushroom|🍄|キノコ
nut|🌰|ナッツ、木の実
onion|🧅|タマネギ
orange|🍊|オレンジ
peach|🍑|モモ
pineapple|🍍|パイナップル
potato|🥔|ジャガイモ
spinach|🌿|ホウレンソウ
strawberry|🍓|イチゴ
tomato|🍅|トマト
watermelon|🍉|スイカ
# Ingredients
meat|🥩|肉
beef|🐄|牛肉
chicken|🐔|とり肉
pork|🐖|ぶた肉
bacon|🥓|ベーコン
ham|🍖|ハム
cheese|🧀|チーズ
egg|🥚|たまご
fish|🐟|魚
salmon|🍣|サケ
octopus|🐙|タコ
# Clothes
shirt|👔|シャツ
T-shirt|👕|Tシャツ
sweatshirt|🧥|トレーナー
sweater|🧶|セーター
uniform|🥼|制服
pants|👖|ズボン
jeans|👖|ジーンズ
cap|🧢|（ふちのない）ぼうし
hat|👒|（ふちのある）ぼうし
gloves|🧤|手ぶくろ
socks|🧦|靴下
shoes|👟|靴
# Stationery
crayon|🖍️|クレヨン
marker|🖌️|マーカー
pen|🖊️|ペン
pencil|✏️|えんぴつ
pencil case|👝|筆箱
eraser|🧽|消しゴム
ruler|📏|定規
glue|🧴|のり
scissors|✂️|はさみ
stapler|📎|ホッチキス
notebook|📓|ノート
pencil sharpener|✏️🌀|えんぴつけずり
# World
Asia|🌏|アジア
Africa|🌍|アフリカ
Europe|🏰|ヨーロッパ
Oceania|🦘|オセアニア
North America|🗽|北アメリカ
South America|🦙|南アメリカ
Japan|🗾|日本
America|🦅|アメリカ
China|🐼|中国
the U.K.|💂|イギリス
France|🥖|フランス
Egypt|🐪|エジプト
Brazil|⚽|ブラジル
Australia|🐨|オーストラリア
north|N|北
south|S|南
east|E|東
west|W|西
# Action words
come|👈|来る
get|🏆|手に入れる`,
sents:["This is my sweater.", "It’s from New Zealand.", "Where is New Zealand?", "New Zealand is in Oceania.", "New Zealand is a beautiful country.", "An apple, please.", "Beef, please.", "This is my T-shirt."]},
{id:"u6",n:6,title:"Save the animals.",emoji:"🐯",goal:"Present what we can do for living things.",
text:`# Animals
bear|🐻|クマ
elephant|🐘|ゾウ
tiger|🐯|トラ
lion|🦁|ライオン
horse|🐴|ウマ
zebra|🦓|シマウマ
camel|🐫|ラクダ
giraffe|🦒|キリン
gorilla|🦍|ゴリラ
monkey|🐵|サル
orangutan|🦧|オランウータン
panda|🐼|パンダ
koala|🐨|コアラ
dog|🐶|イヌ
cat|🐱|ネコ
fox|🦊|キツネ
rabbit|🐰|ウサギ
mouse|🐭|ネズミ
crocodile|🐊|ワニ
snake|🐍|ヘビ
frog|🐸|カエル
bird|🐦|鳥
# Nature
desert|🏜️|砂漠
forest|🌲|森
rainforest|🌴|熱帯雨林
lake|🛶|湖
mountain|⛰️|山
river|🏞️|川
savanna|🌾|サバンナ
sea|🌊|海
# Sea animals
whale|🐳|クジラ
dolphin|🐬|イルカ
penguin|🐧|ペンギン
sea turtle|🐢|ウミガメ
fish|🐟|魚
shark|🦈|サメ
crab|🦀|カニ
jellyfish|🎐|クラゲ
# Bugs
ant|🐜|アリ
beetle|🪲|カブトムシ
stag beetle|🪲✂️|クワガタムシ
butterfly|🦋|チョウ
dragonfly|🪰|トンボ
grasshopper|🦗|バッタ
mantis|🦗🙏|カマキリ
spider|🕷️|クモ
# Saving nature
forest loss|🪓|森林がなくなること
plant trees|🌱|木を植える
global warming|🌡️|地球温暖化
save energy|💡|エネルギーを節約する
plastic|🧴|プラスチック
use eco-friendly bags|🛍️|エコバッグを使う
refuse|🚫|ことわる
reduce|⬇️|へらす
reuse|🔁|再利用する
recycle|♻️|再生利用する
# Action words
save|🆘|救う
stop|🛑|止まる`,
sents:["Let’s save the tigers.", "Tigers live in forests.", "Hunting is a big problem.", "Forest loss is a big problem, too.", "What can we do for the tigers?", "We can start from the 4Rs.", "Camels live in deserts.", "Spiders eat butterflies."]},
{id:"u7",n:7,title:"My Best Memory",emoji:"📸",goal:"Tell each other your best memory of elementary school.",
text:`# School events
field trip|🚌|遠足、社会科見学
school trip|🗾|修学旅行
chorus contest|🎤|合唱コンクール
volunteer day|🧹|ボランティアの日
drama festival|🎭|学芸会
music festival|🎶|音楽祭
school festival|🎪|学園祭
sports day|🏅|運動会
evacuation drill|🚨|避難訓練
swimming meet|🏊|水泳競技会
summer vacation|🏖️|夏休み
memory|📸|思い出
entrance ceremony|🌸|入学式
graduation ceremony|🎓|卒業式
# Past tense
ate|eat|食べた
went|go|行った
saw|see|見た
had|have|持っていた、食べた
made|make|作った
enjoyed|enjoy|楽しんだ
played|play|した、演奏した
watched|watch|見た
# How was it?
good|👍|良い
great|🌟|すばらしい、すごい
bad|👎|悪い
nice|😊|すてきな、親切な
amazing|😲|おどろくほどすばらしい
fantastic|🤩|すばらしい、すてきな
wonderful|✨|すばらしい、おどろくべき
beautiful|🌹|美しい
cool|😎|かっこいい
cute|🥰|かわいい
favorite|💖|お気に入りの
interesting|🧐|おもしろい
exciting|🎉|わくわくさせる
famous|🏆|有名な
popular|👥|人気のある
colorful|🌈|色あざやかな
international|🌐|国際的な
fun|😄|楽しいこと
# Meals
breakfast|🥐|朝食
lunch|🍱|昼食
dinner|🍽️|夕食
# Fun and play
camping|⛺|キャンプ
dancing|💃|踊り
fishing|🎣|魚つり
hiking|🥾|ハイキング
shopping|🛍️|買い物
reading|📖|読書
drawing|✏️|絵をかくこと
jogging|🏃|ジョギング
skateboarding|🛹|スケートボード
swinging|🎠|ぶらんこ乗り
playing the piano|🎹|ピアノをひくこと
playing video games|🎮|テレビゲームをすること
seeing movies|🎬|映画を見ること
cards|🃏|カード、トランプ
jump rope|🪢|縄とび
tag|🏃‍♀️|おにごっこ
hide-and-seek|🙈|かくれんぼ
rock-paper-scissors|✊|じゃんけん
# Action words
study|📚|勉強する`,
sents:["What’s your best memory?", "My best memory is our school trip.", "We went to Kyoto.", "We saw many temples.", "It was fantastic.", "Our field trip was interesting.", "Let’s eat breakfast."]},
{id:"u8",n:8,title:"My Future, My Dream",emoji:"🚀",goal:"Talk about junior high school life and your future dream.",
text:`# Clubs
baseball team|⚾|野球部
softball team|🥎|ソフトボール部
basketball team|🏀|バスケットボール部
volleyball team|🏐|バレーボール部
soccer team|⚽|サッカー部
tennis team|🎾|テニス部
table tennis team|🏓|卓球部
badminton team|🏸|バドミントン部
dance team|💃|ダンス部
track and field team|🏃|陸上部
art club|🎨|美術部
cooking club|🍳|料理部
drama club|🎭|演劇部
brass band|🎺|ブラスバンド部
chorus|🎤|合唱部
broadcasting club|📻|放送部
newspaper club|📰|新聞部
photography club|📷|写真部
# Jobs
artist|🎨|芸術家
writer|✍️|作家
singer|🎤|歌手
comedian|🤡|お笑い芸人
doctor|👨‍⚕️|医者
nurse|👩‍⚕️|看護師
vet|🐾|獣医
zookeeper|🐒|動物園の飼育員
cook|👨‍🍳|コック、料理人
baker|🥐|パン焼き職人
farmer|🧑‍🌾|農場主
police officer|👮|警察官
fire fighter|👨‍🚒|消防士
pilot|👨‍✈️|パイロット
programmer|💻|プログラマー
office worker|🧑‍💼|会社員
astronaut|🧑‍🚀|宇宙飛行士
teacher|👩‍🏫|先生
researcher|🔬|研究者
scientist|🧪|科学者
flight attendant|🛫|客室乗務員
baseball player|⚾|野球選手
mountaineer|🧗|登山家
# Subjects
English|🔤|英語
Japanese|🎌|国語
calligraphy|🖌️|書写
social studies|🌏|社会科
math|➗|算数
science|🔬|理科
music|🎵|音楽
arts and crafts|🎨|図画工作
home economics|🧵|家庭科
P.E.|🤸|体育
moral education|🤝|道徳
period for integrated studies|🧩|総合的な学習の時間
# School events
field trip|🚌|遠足、社会科見学
school trip|🗾|修学旅行
chorus contest|🎤|合唱コンクール
volunteer day|🧹|ボランティアの日
drama festival|🎭|学芸会
music festival|🎶|音楽祭
school festival|🎪|学園祭
sports day|🏅|運動会
evacuation drill|🚨|避難訓練
swimming meet|🏊|水泳競技会
summer vacation|🏖️|夏休み
memory|📸|思い出
entrance ceremony|🌸|入学式
graduation ceremony|🎓|卒業式
# Now and future
now|⌚|今
future|🔮|未来、将来
# Fun and play
camping|⛺|キャンプ
dancing|💃|踊り
fishing|🎣|魚つり
hiking|🥾|ハイキング
shopping|🛍️|買い物
reading|📖|読書
drawing|✏️|絵をかくこと
jogging|🏃|ジョギング
skateboarding|🛹|スケートボード
swinging|🎠|ぶらんこ乗り
playing the piano|🎹|ピアノをひくこと
playing video games|🎮|テレビゲームをすること
seeing movies|🎬|映画を見ること
cards|🃏|カード、トランプ
jump rope|🪢|縄とび
tag|🏃‍♀️|おにごっこ
hide-and-seek|🙈|かくれんぼ
rock-paper-scissors|✊|じゃんけん
# Action words
join|➕|参加する
work|💼|働く`,
sents:["What club do you want to join?", "I want to join the English club.", "I like English.", "What do you want to be?", "I want to be an international businessperson.", "I want to work in Australia.", "I want to be an artist.", "I want to join the brass band."]},
{id:"u9",n:9,title:"Review",emoji:"⭐",review:true,goal:"Review words and sentences from all the units.",
text:``,
sents:[]},
]},
];
