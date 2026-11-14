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
export type Grade = { id: 'g3'|'g4'|'g5'|'g6'|'g7'|'g8'|'g9'; grade: 3|4|5|6|7|8|9; book: string; units: Unit[] };

export const DATA: Grade[] = [
{id:"g3",grade:3,book:"Let’s Try 1",units:[
{id:"u1",n:1,title:"Hello!",emoji:"👋",goal:"Say hello and introduce your name and country.",
text:`# Countries
Japan|🇯🇵🗻|日本
America|🇺🇸🗽|アメリカ
Canada|🇨🇦🍁|カナダ
Australia|🇦🇺🦘|オーストラリア
China|🇨🇳🐼|中国
India|🇮🇳🐘|インド
Brazil|🇧🇷⚽|ブラジル
France|🇫🇷🥐|フランス
Italy|🇮🇹🍕|イタリア
Egypt|🇪🇬🐪|エジプト
Kenya|🇰🇪🦁|ケニア
Korea|🇰🇷🥢|韓国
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
great|😁|さいこう
hot|🥵|あつい
cold|🥶|さむい
scared|😱|こわい
surprised|😲|おどろいた`,
sents:["How are you?", "I’m happy.", "I’m sleepy.", "I’m fine, thank you.", "Are you hungry?", "Yes, I am."]},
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
Japan|🇯🇵🗻|日本
America|🇺🇸🗽|アメリカ
Canada|🇨🇦🍁|カナダ
Australia|🇦🇺🦘|オーストラリア
China|🇨🇳🐼|中国
India|🇮🇳🐘|インド
Brazil|🇧🇷⚽|ブラジル
France|🇫🇷🥐|フランス
Italy|🇮🇹🍕|イタリア
Egypt|🇪🇬🐪|エジプト
Germany|🇩🇪🥨|ドイツ
Spain|🇪🇸💃|スペイン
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
eraser|🧽✏️|けしゴム
ruler|📏|じょうぎ
scissors|✂️|はさみ
glue|🧴📄|のり
notebook|📓|ノート
crayons|🖍️|クレヨン
pencil case|👝|ふでばこ
paper clip|📎|クリップ
textbook|📘|きょうかしょ
calculator|🔢➗|けいさんき
calendar|📅|カレンダー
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
pancake|🥞|パンケーキ（ホットケーキ）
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
Great.|😁|すごいね。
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
arts and crafts|✂️🎨|図画工作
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
gymnastics|🤸🏅|体操
track and field|🏁🏃|陸上競技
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
pancake|🥞|パンケーキ（ホットケーキ）|300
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
spell|🔡|つづる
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
marker|🖊️🌈|マーカー
pen|🖊️|ペン
pencil|✏️|えんぴつ
pencil case|👝|筆箱
eraser|🧽✏️|消しゴム
ruler|📏|定規
glue|🧴📄|のり
scissors|✂️|はさみ
stapler|📎📄|ホッチキス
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
comic book|📕💥|マンガ本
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
desk|📝🪑|机
chair|🪑|いす
bed|🛏️|ベッド
# Size and speed
big|🐘|大きい
small|🐜|小さい
new|✨|新しい
old|🏚️|古い
long|🐍|長い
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
recorder|🪈|リコーダー
harmonica|🎼|ハーモニカ
triangle|🔺|トライアングル
piano|🎹|ピアノ
guitar|🎸|ギター
violin|🎻|バイオリン
drum|🥁|太鼓
xylophone|🎵🌈|木琴
keyboard harmonica|🎹🎵|鍵盤ハーモニカ
# Sea animals
whale|🐳|クジラ
dolphin|🐬|イルカ
penguin|🐧|ペンギン
sea turtle|🐢|ウミガメ
fish|🐟|魚
shark|🦈|サメ
crab|🦀|カニ
jellyfish|🪼|クラゲ
# Feelings
fine|🙂|元気な
good|👍|良い
great|😁|すばらしい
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
sents:["Can you play the recorder?", "No, I can’t.", "I can’t play the recorder.", "I can play the piano.", "I can sing well.", "Whales can swim fast.", "Can you swim?", "Yes, I can."]},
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
man|🧍‍♂️|男性
woman|👱‍♀️|女性
classmates|🧑‍🤝‍🧑|クラスメート
friends|👫|友達
baby|👶|赤ちゃん
# Personality
active|🏃💨|活動的な
brave|🦁|勇敢な
friendly|🤝|友好的な
funny|🤣|おもしろい
kind|🤗|親切な
shy|🙈|内気な
smart|🧠|利口な
strong|🏋️‍♂️|強い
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
recorder|🪈|リコーダー
harmonica|🎼|ハーモニカ
triangle|🔺|トライアングル
piano|🎹|ピアノ
guitar|🎸|ギター
violin|🎻|バイオリン
drum|🥁|太鼓
xylophone|🎵🌈|木琴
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
zoo|🦓🦒|動物園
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
great|😁|すばらしい、すごい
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
sents:["Where is the post office?", "Go straight for two blocks.", "Turn right.", "You can see it on your left.", "What do you have in your town?", "We have a nice park.", "We can play soccer there."]},
{id:"u6",n:6,title:"At a restaurant.",emoji:"🍽️",goal:"Order politely and ask about prices.",
text:`# Food
rice|🍚|ご飯、米|130
rice ball|🍙|おにぎり|120
curry and rice|🍛|カレーライス|490
grilled eel|🍢|ウナギのかば焼き|830
grilled fish|🐟|焼き魚|400
bread|🍞|パン|160
sandwich|🥪|サンドイッチ|180
pancake|🥞|パンケーキ（ホットケーキ）|300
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
sents:["What would you like?", "I’d like a beef bowl and orange juice.", "How much is it?", "One set is 980 yen.", "I’d like rice.", "I’d like coffee.", "I’d like cake.", "It’s delicious."]},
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
zoo|🦓🦒|動物園
amusement park|🎢|遊園地
convenience store|🏪|コンビニエンスストア
elementary school|🏫|小学校
junior high school|🏢|中学校
# How was it?
good|👍|良い
great|😁|すばらしい、すごい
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
Kyoto|⛩️🍁|京都
Nara|🦌|奈良
Osaka|🐙|大阪
Hiroshima|🕊️|広島
Okinawa|🌺|沖縄
Hirosaki|🌸|弘前
Tsukuba|🚀|つくば
# Action words
eat|🥢🍚|食べる
buy|🛒|買う`,
sents:["Where do you want to go in Japan?", "I want to go to Hirosaki in spring.", "Why do you want to go to Hirosaki?", "I want to see the Cherry Blossom Festival.", "It’s beautiful.", "I like spring.", "Hirosaki is famous for its castle."]},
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
active|🏃💨|活動的な
brave|🦁|勇敢な
friendly|🤝|友好的な
funny|🤣|おもしろい
kind|🤗|親切な
shy|🙈|内気な
smart|🧠|利口な
strong|🏋️‍♂️|強い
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
sents:["Who is your hero?", "My hero is my mother.", "She is a smart researcher.", "She is good at cooking.", "She is very kind.", "She can cook well."]},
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
Great.|😁|すごいね。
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
comic book|📕💥|マンガ本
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
desk|📝🪑|机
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
gymnastics|🤸🏅|体操
track and field|🏁🏃|陸上競技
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
man|🧍‍♂️|男性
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
watch|👀📺|（テレビなどを）見る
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
zoo|🦓🦒|動物園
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
great|😁|すばらしい、すごい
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
sents:["I went to the stadium.", "I enjoyed watching a rugby game.", "I ate fried chicken.", "It was great.", "I ate a hamburger.", "It was fun."]},
{id:"u4",n:4,title:"Let’s see the world.",emoji:"🌍",goal:"Introduce a country you want to visit.",
text:`# World
Asia|🌏|アジア
Africa|🌍|アフリカ
Europe|🏰|ヨーロッパ
Oceania|🦘|オセアニア
North America|🇺🇸🗽|北アメリカ
South America|🦙|南アメリカ
Japan|🇯🇵🗾|日本
America|🇺🇸🦅|アメリカ
China|🇨🇳🐼|中国
the U.K.|🇬🇧💂|イギリス
France|🇫🇷🥖|フランス
Egypt|🇪🇬🐪|エジプト
Brazil|🇧🇷⚽|ブラジル
Australia|🇦🇺🐨|オーストラリア
north|N|北
south|S|南
east|E|東
west|W|西
# Landmarks (extra)
Statue of Liberty|🗽|自由の女神
Eiffel Tower|🇫🇷🗼|エッフェル塔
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
zoo|🦓🦒|動物園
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
great|😁|すばらしい、すごい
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
sents:["I want to go to America.", "You can eat big hamburgers in America.", "You can see the Golden Gate Bridge.", "You can visit the Computer History Museum in California.", "America is a big country.", "It’s beautiful."]},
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
marker|🖊️🌈|マーカー
pen|🖊️|ペン
pencil|✏️|えんぴつ
pencil case|👝|筆箱
eraser|🧽✏️|消しゴム
ruler|📏|定規
glue|🧴📄|のり
scissors|✂️|はさみ
stapler|📎📄|ホッチキス
notebook|📓|ノート
pencil sharpener|✏️🌀|えんぴつけずり
# World
Asia|🌏|アジア
Africa|🌍|アフリカ
Europe|🏰|ヨーロッパ
Oceania|🦘|オセアニア
North America|🇺🇸🗽|北アメリカ
South America|🦙|南アメリカ
Japan|🇯🇵🗾|日本
America|🇺🇸🦅|アメリカ
China|🇨🇳🐼|中国
the U.K.|🇬🇧💂|イギリス
France|🇫🇷🥖|フランス
Egypt|🇪🇬🐪|エジプト
Brazil|🇧🇷⚽|ブラジル
Australia|🇦🇺🐨|オーストラリア
north|N|北
south|S|南
east|E|東
west|W|西
# Action words
come|👈|来る
get|🏆|手に入れる`,
sents:["This is my sweater.", "It’s from New Zealand.", "Where is New Zealand?", "New Zealand is in Oceania.", "New Zealand is a beautiful country.", "This beef is from Australia.", "This is my T-shirt.", "It’s from Vietnam."]},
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
jellyfish|🪼|クラゲ
# Bugs
ant|🐜|アリ
beetle|🪲|カブトムシ
stag beetle|🪲✂️|クワガタムシ
butterfly|🦋|チョウ
dragonfly|🪰🌿|トンボ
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
chorus contest|🎶🏆|合唱コンクール
volunteer day|🧹|ボランティアの日
drama festival|🎭🎉|学芸会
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
great|😁|すばらしい、すごい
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
sents:["What’s your best memory?", "My best memory is our school trip.", "We went to Kyoto.", "We saw many temples.", "It was fantastic.", "Our field trip was interesting."]},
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
dance team|💃🕺|ダンス部
track and field team|🏁🏃|陸上部
art club|🎨🖼️|美術部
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
arts and crafts|✂️🎨|図画工作
home economics|🧵|家庭科
P.E.|🤸|体育
moral education|🤝|道徳
period for integrated studies|🧩|総合的な学習の時間
# School events
field trip|🚌|遠足、社会科見学
school trip|🗾|修学旅行
chorus contest|🎶🏆|合唱コンクール
volunteer day|🧹|ボランティアの日
drama festival|🎭🎉|学芸会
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
// ---------- JHS: New Horizon 1–3 (from the NH JHS word list and the October sheet) ----------
{id:"g7",grade:7,book:"New Horizon 1 (中1)",units:[
{id:"u0",n:0,title:"Nice to Meet You (Phonics)",emoji:"👋",goal:"Grammar: Greeting expressions: Hello. / Good morning. / Nice to meet you. Be-verb (1st person): Subject (I) + am + noun/adjective. General verb (present): Subject (I) + like + noun. Yes/No Question with general verb: Do + subject",
text:`# Nouns
morning|朝、午前|
name|名前|
tennis|テニス|
# Verbs
meet|知り合いになる|
am|す、…だ|
is|す、…だ|
like|好む、…が好きである|
# Adjectives
nice|すてきな、よい|
good|よい|
# Adverbs
yes|はい、ええ|
# Expressions
hi|やあ、こんにちは|
hello|やあ、こんにちは|
Nice to meet you.|はじめまして。|
Good morning.|おはようございます。|`,
sents:["Good morning.", "Nice to meet you.", "Yes, I do.", "No, I don’t."]},
{id:"u1",n:1,title:"Hello, Everyone!",emoji:"🙋",goal:"Grammar: Be-verb (affirmative/negative): I am ___. / I am not ___. Be-verb (Yes/No Question): Are you ___? —Yes, I am. / No, I am not. General verb (affirmative/negative): I like ___. / I do not like ___. General verb (Yes/No Que",
text:`# Nouns
South Africa|南アフリカ共和国|
sweet|甘い菓子|
club|クラブ、部|
number|数、数字|
one|1つ（の）|
two|2つ（の）|
three|3つ（の）|
four|4つ（の）|
five|5つ（の）|
six|6つ（の）|
seven|7つ（の）|
eight|8つ（の）|
nine|9つ（の）|
eleven|11（の）|
twelve|12（の）|
thirteen|13（の）|
fourteen|14（の）|
fifteen|15（の）|
sixteen|16（の）|
seventeen|17（の）|
eighteen|18（の）|
nineteen|19（の）|
twenty|20（の）|
thirty|30（の）|
forty|40（の）|
fifty|50（の）|
sixty|60（の）|
seventy|70（の）|
eighty|80（の）|
ninety|90（の）|
hundred|100（の）|
zero|0（の）|
fan|ファン|
rugby|ラグビー|
friend|友達|
anime|（日本の）アニメ|
lesson|授業、レッスン|
comic|マンガ|
art|芸術、美術|
school|学校|
swimming|水泳|
# Verbs
call|（～と）呼ぶ|
love|大好きである|
join|加わる、参加する|
watch|（注意して）見る|
draw|（線画）をかく|
are|す、…だ|
take|利用する、…を受ける|
# Adjectives
Japanese|日本の、日本人の|
great|すばらしい|
# Adverbs
too|…もまた、そのうえ|
often|しばしば、よく|
no|いいえ、いや|
not|ない、…しない|
how|どんなようすで|
now|今、現在は|
# Expressions
Call me ....|私を…と呼んでください。|
want to|…したい|
oh|まあ、あら|
wow|うわあ、わあ|
How about you?|あなたはどうですか。|`,
sents:["Yes, I do.", "No, I do not.", "Yes, I am.", "No, I am not."]},
{id:"u2",n:2,title:"Our New Teacher",emoji:"🧑‍🏫",goal:"Grammar: Be-verb (3rd person, affirmative/negative): He/She is ___. / He/She is not ___. Be-verb (3rd person, Yes/No Question): Is he/she ___? —Yes, he/she is. / No, he/she is not. Can (ability, affirmative/negative): Subject + c",
text:`# Nouns
class|学級、組|
Canada|カナダ|
America|アメリカ（合衆国）|
Ms.|…さん、先生|
Mr.|…さん、先生|
teacher|先生、教師|
team|チーム、組|
parent|親、親たち|
China|中国|
food|食べ物|
father|父、お父さん|
bird|鳥|
# Verbs
make|作る、得る|
read|（…を）読む|
see|（…が）わかる|
excuse|許す|
thank|感謝する|
are|（…に）いる、ある|
# Adjectives
new|新しい、新任の|
cool|かっこいい|
English|英語の|
good|じょうずな、うまい|
Chinese|中国の|
some|いくつかの|
welcome|歓迎される|
# Adverbs
very|非常に、とても|
well|じょうずに、うまく|
really|本当ですか、へえ|
here|さあ、ほら|
# Expressions
be good at (...ing)|（…することが）じょうずだ|
I see.|なるほど。わかった。|
oops|おっと、うわっ|
Excuse me.|すみません。失礼ですが。|
Here you are.|はい、どうぞ。|
Thank you.|ありがとう。|
You’re welcome.|どういたしまして。|`,
sents:["Yes, she is.", "No, she is not.", "Yes, I can.", "No, I cannot.", "Yes, it is.", "No, it is not."]},
{id:"u3",n:3,title:"Our School",emoji:"🏫",goal:"Grammar: Wh-question ’what’ with be-verb: What is ___? —It is ___. Wh-question ’who’ with be-verb: Who is your favorite ___? —My favorite ___ is ___. Wh-question ’how’ with general verb: How do you come to school? —I ___ to schoo",
text:`# Nouns
symbol|シンボル、象徴|
character|登場人物|
family|一族|
week|週、1週間|
Sunday|日曜日|
Monday|月曜日|
Tuesday|火曜日|
Wednesday|水曜日|
Thursday|木曜日|
Friday|金曜日|
Saturday|土曜日|
here|ここ|
Japanese|日本語、日本人|
hallway|ろうか|
luck|運、幸運|
park|公園、遊園地|
station|駅|
month|（暦の上での）月|
date|日、日付|
January|1月|
February|2月|
March|3月|
April|4月|
June|6月|
July|7月|
August|8月|
September|9月|
October|10月|
November|11月|
December|12月|
first|1日、1番め（の）|
second|2日、2番め（の）|
third|3日、3番め（の）|
fourth|4日、4番め（の）|
fifth|5日、5番め（の）|
sixth|6日、6番め（の）|
seventh|7日、7番め（の）|
eighth|8日、8番め（の）|
ninth|9日、9番め（の）|
tenth|10日|
eleventh|11日|
twelfth|12日|
thirteenth|13日|
fourteenth|14日|
fifteenth|15日|
sixteenth|16日|
seventeenth|17日|
eighteenth|18日|
nineteenth|19日|
twentieth|20日|
thirtieth|30日|
game|試合、競技|
# Verbs
live|住む、住んでいる|
come|来る|
walk|（…を）歩く|
study|（…を）勉強する|
do|（…を）する、行う|
win|（…に）勝つ|
practice|（ …を）練習する|
go|行く|
see|見える、…を見る|
is|（…に）いる、ある|
# Adjectives
interesting|おもしろい、興味深い|
favorite|いちばん好きな|
brave|勇かんな、勇ましい|
kind|親切な、やさしい|
next|次の、今度の|
# Adverbs
also|…もまた、そのうえ|
why|なぜ、どうして|
online|オンラインで|
when|いつ、どんなときに|
how|どのようにして|
where|どこに|
hard|熱心に、一生懸命に|
# Expressions
after school|放課後（に）|
Good luck.|幸運を祈ります。がんばって。|`,
sents:["How do you come to school?"]},
{id:"u4",n:4,title:"Friends in New Zealand",emoji:"🥝",goal:"Grammar: Quantity question: How many + plural noun + do you have? —I have + number + plural noun. Time question: What time is it? —It is ___ o’clock. Activity question: What sports do you play? —I play ___ and ___. Imperative sen",
text:`# Nouns
New Zealand|ニュージーランド|
puppy|子イヌ|
lot|たくさん|
animal|動物|
Japan|日本|
family|家族|
noon|正午、真昼|
time|時刻|
afternoon|午後|
sport|スポーツ|
basketball|バスケットボール|
class|授業|
front|前、正面|
sheep|ヒツジ|
kiwi|キーウィ|
turn|順番、番|
# Verbs
visit|（人・場所）を訪ねる|
sound|聞こえる、思える|
be|ある、…になる|
worry|心配する、悩む|
look|見る、目を向ける|
# Adjectives
many|たくさんの、多くの|
last|最後の、最終の|
what|何の、どんな|
nervous|緊張して|
right|正しい、正確な|
# Adverbs
someday|いつか|
really|本当に、実際に|
how|どれくらい|
so|とても、非常に|
o’clock|…時|
a.m.|午前|
p.m.|午後|
please|どうぞ、お願いします|
# Expressions
one of|1つ|
a lot of|たくさんの、多数の|
How many ...?|どれくらい多くの|
Sounds ....|…そうですね。|
enjoy oneself|楽しむ、楽しく過ごす|
look at|見る|`,
sents:["What time is it?", "What sports do you play?"]},
{id:"u5",n:5,title:"My Brother in Hawaii",emoji:"🌺",goal:"Grammar: 3rd person singular present tense (affirmative): Subject + verb-s. (e.g., lives, speaks) 3rd person singular present tense (negative): Subject + does not + verb (base form). Yes/No Question with ’does’: Does + subject + ",
text:`# Nouns
tour|旅行、ツアー|
guide|ガイド、案内人|
blog|ブログ|
spot|地点、場所|
brother|兄、弟|
year|…歳、年齢|
nature|自然|
life|生活、暮らし|
question|質問、疑問|
weekend|週末|
dolphin|イルカ|
cafe|喫茶店、カフェ|
website|ウェブサイト|
owner|所有者、持ち主|
patty|パティ（ひき肉などを丸く平たい形にして焼いたもの）|
top|表面、上部|
restaurant|レストラン|
dish|料理、（料理の）1品|
# Verbs
write|（…を）書く|
work|働く、作業をする|
surf|サーフィンをする|
swim|泳ぐ|
know|（…を）知っている|
# Adjectives
local|（ある）地方の|
beautiful|美しい|
old|…歳の|
any|いくらかの、何らかの|
popular|人気のある|
fried|油であげた|
wonderful|すばらしい、すてきな|
friendly|好意的な、親切な|
# Adverbs
there|そこに|
sometimes|ときどき|
# Expressions
... year(s) old|…歳、創立…年|
enjoy ...ing|…して楽しむ|
fried egg|目玉焼き|
on top of|上に|`,
sents:["Yes, he does.", "No, he does not."]},
{id:"u6",n:6,title:"A Rakugo Performer from the UK",emoji:"🎭",goal:"Grammar: Object pronouns: Do you know him/her? Possessive pronouns: Whose ___ is this? —It is mine/yours/his/hers. Choice question: Which do you ___, A or B? —I ___ A.",
text:`# Nouns
show|ショー|
performer|演技者|
U.K.|the U.K. 英国|
minute|（時間の単位の）分|
history|歴史|
ticket|切符、チケット|
thank|感謝|
cushion|クッション、ざぶとん|
role|役、役割|
prop|小道具|
collection|収集したもの|
hand|手|
towel|タオル、手拭い|
clothes|衣服|
# Verbs
say|（…を）言う|
see|会う|
wait|待つ|
start|始まる、出発する|
use|使う、利用する|
wear|着ている|
play|（役）を演じる|
# Adjectives
fine|けっこうな|
careful|注意深い|
crowded|こみ合った、満員の|
different|いろいろな|
casual|カジュアルな|
large|多い、多数の|
# Adverbs
together|いっしょに、ともに|
maybe|たぶん、もしかすると|
still|まだ、今でも|
here|ここに|
only|ただ…だけ|
# Expressions
Why don’t we ...?|…しませんか。|
Thanks.|ありがとう。|
be careful with|あつかいに気をつける|
How old ...?|何歳で|
well|①ええと、そうですね|`,
sents:["Do you know her?", "It is mine."]},
{id:"u7",n:7,title:"An Online Tour of the UK",emoji:"💻",goal:"Grammar: Present simple (habit): Subject + verb. (e.g., I ___ every day) Present continuous (now): Subject + am/is/are + verb-ing. Present continuous (Yes/No Question): Are you ___ing ___? —Yes, I am. / No, I am not. Present cont",
text:`# Nouns
tomorrow|明日（は）|
plan|計画、予定|
market|市場|
souvenir|記念品、みやげ|
place|場所、ところ|
people|人々|
home|故郷|
mom|お母さん|
dad|お父さん|
palace|宮殿、王宮|
excuse|言い訳、弁解|
# Verbs
mean|意味する|
talk|話す、しゃべる|
appear|現れる、姿を現す|
buy|買う|
take|（写真など）を撮る|
travel|旅行する|
# Adjectives
free|ひまな|
busy|忙しい|
online|オンラインの|
those|あれらの、それらの|
angry|怒った、腹を立てた|
exciting|興奮させるような|
late|遅い、おくれた|
sorry|すまなく思って|
funny|おかしな|
big|大きい|
what|なんと、なんて|
# Adverbs
forward|楽しみに待つ|
up|[What's up?で] どうしたのですか。|
how|なんと、なんて|
too|あまりに、…すぎる|
# Expressions
What’s up?|どうしたのですか。|
sound like|ように聞こえる|
look forward to|楽しみに待つ|
hello|（電話で）もしもし|
Welcome to ....|…へようこそ。|
welcome|ようこそ|
OK|よろしい、はい|
I’m sorry.|ごめんなさい。すみません。|
well|②さて、ところで|`,
sents:["Yes, I am.", "No, I am not."]},
{id:"u8",n:8,title:"Think Globally, Act Locally",emoji:"🌍",goal:"Grammar: To-infinitive after verbs: Subject + want/try + to + verb. Question with ’want to’: What do you want to ___? —I want to ___. Linking verb + adjective: The children are ___. / The children look ___.",
text:`# Nouns
Africa|アフリカ|
Kenya|ケニア|
volunteer|ボランティア|
need|困っている状態、貧困|
best|最もよいもの|
cousin|いとこ|
children|childの複数形|
child|子供|
country|国|
waste|ごみ、廃棄物|
straw|ストロー|
course|もちろん|
meat|肉|
pie|パイ|
bean|豆|
soup|スープ|
chicken|とり肉、チキン|
curry|カレー（料理）|
well|井戸|
village|村|
group|グループ、団体|
money|金、通貨|
river|川|
help|援助、助け|
time|時間、期間|
# Verbs
teach|（～を）教える|
try|（…を）試す|
respect|尊敬する、尊重する|
become|なる|
reduce|（サイズ・数量・程度など）を減らす|
collect|集める|
build|建てる、つくる|
get|得る、受け取る|
look|…（のよう）に見える|
# Adjectives
ethnic|民族（特有）の|
some|一部の|
African|アフリカ（人）の|
plastic|プラスチック製の|
paper|紙の|
original|独創的な、独自の|
reusable|再利用できる|
all|全ての、全部の|
that|あの、その|
other|（2つの中で）もう1つの|
clean|きれいな、清潔な|
happy|幸せな、うれしい|
# Adverbs
always|いつも、常に|
far|遠くに|
# Expressions
in need|困っている|
do one’s best|最善を尽くす|
try to|…しようと試みる|
of course|もちろん|
need to|…する必要がある|
on the other hand|他方では|
for a long time|長い間|`,
sents:[]},
{id:"u9",n:9,title:"Winter Vacation",emoji:"⛄",goal:"Grammar: Simple past tense (regular verbs): Subject + verb-ed. (e.g., stayed) Simple past tense (irregular verbs): Subject + past form. (e.g., went, ate, bought) Yes/No Question with ’did’: Did + subject + verb (base form) ___? —",
text:`# Nouns
snowboarding|スノーボード（をすること）|
Christmas Day|クリスマス|
ice hockey|アイスホッケー|
vacation|休暇、休み|
mountain|山|
year|年、1年|
grandparent|祖父、祖母|
New Year|新年|
New Year’s Eve|大みそか|
card|カード、はがき|
fortune slip|おみくじ|
charm|お守り|
wish|願い、願い事|
board game|ボードゲーム|
New Year’s Day|元日|
future|未来、将来|
tablet|板状の小片|
time|（ある経験をした）時間|
# Verbs
stay|滞在する、泊まる|
relax|くつろぐ|
met|meetの過去形|
went|goの過去形|
saw|seeの過去形|
meet|（…に）会う|
wrote|writeの過去形|
ate|eatの過去形|
clean|そうじする|
spent|spendの過去形|
spend|（時）を過ごす|
came|comeの過去形|
bought|buyの過去形|
read|readの過去形|
said|sayの過去形|
got|getの過去形|
had|haveの過去形|
have|（ある経験）をする|
# Adjectives
last|この前の、昨…|
traditional|伝統的な|
special|特別な|
wooden|木でできた、木製の|
bad|悪い、よくない|
# Adverbs
back|戻って、返して|
so|そんなに、それほど|
# Expressions
go back|帰る、戻る|
at home|家で|
rice cake|もち|
Good for you!|よくやった。|
How nice!|いいね。すばらしい。うれしい。|
have a ... time|…な時を過ごす|`,
sents:["Yes, I did.", "No, I did not."]},
{id:"u10",n:10,title:"This Year’s Memories",emoji:"📸",goal:"Grammar: Past tense of be-verb: Was/Were + subject + ___? —Yes, I was. / No, I was not. Past continuous tense: Subject + was/were + verb-ing. There is/are (existence): There is/are + noun. There is/are (Yes/No Question): Is there",
text:`# Nouns
mistake|誤り、まちがい|
chorus|合唱|
contest|コンテスト|
memory|思い出|
place|順位、立場|
practice|練習|
break|休憩|
heart|心臓、心|
way|道、道筋|
album|アルバム|
yesterday|昨日（は）|
trip|旅行|
campground|キャンプ場|
hot spring|温泉|
tent|テント|
campfire|キャンプファイア|
camping|キャンプ（生活）|
night|夜、晩|
event|出来事、行事|
lot|たいへん、とても|
# Verbs
remember|（…を）思い出す|
were|areの過去形|
realize|…だと気づく|
made|makeの過去形|
won|winの過去形|
win|勝ち取る、獲得する|
make|する、行う|
bring|もたらす|
beat|どきどきする|
show|（…に）～を見せる|
set|setの過去形|
# Adjectives
this|今の、現在の|
bored|退屈した|
best|最もよい|
each|それぞれの、各自の|
these|これらの|
main|主な、主要な|
# Adverbs
anyway|とにかく、それでも|
then|そのとき（に）|
fast|速く|
up|上へ、上のほうへ|
# Expressions
at first|最初は|
like ...ing|…するのが好きである|
chorus contest|合唱コンクール|
hey|やあ、おい|
bring back|思い出させる|
on one’s way (to)|（…へ行く）途中で|
there is［are］|ある|
set up|建てる|`,
sents:["Yes, I was.", "No, I was not.", "Is there a park near your house?", "Yes, there is.", "No, there is not."]},
]},
{id:"g8",grade:8,book:"New Horizon 2 (中2)",units:[
{id:"u0",n:0,title:"My Spring Vacation",emoji:"🌸",goal:"Words and key sentences for this unit.",
text:`# Nouns
experience|経験、体験|
ramen|ラーメン|
noodle|ヌードル、めん|
# Adjectives
same|同じ、同一の|
instant|即座の、緊急の|
# Adverbs
actually|実は、本当は|
# Expressions
by the way|ところで|`,
sents:[]},
{id:"u1",n:1,title:"What can we experience on a trip?",emoji:"✈️",goal:"Grammar: Future (am going to & will ); Future (be going to + verb ); Future(will + verb); Subject + Verb + Object + Object; Subject + Verb + Object + Complement",
text:`# Nouns
holiday|休日、休暇|
Singapore|シンガポール|
flight|飛ぶこと、飛行|
airport|空港、飛行場|
seafood|シーフード|
reservation|予約|
meter|メートル|
ton|トン|
language|言語、言葉|
dollar|ドル|
example|例、実例|
Chinese|中国語|
painting|（絵の具でかいた）絵|
wall|かべ|
area|区域、場所|
India|インド|
mosque|モスク|
culture|文化|
# Verbs
experience|経験する|
arrive|到着する|
leave|去る、出発する|
show|案内する|
weigh|重さがある|
found|findの過去形|
find|見つける、発見する|
communicate|連絡する|
shop|買い物をする|
# Adjectives
golden|金色の、すばらしい|
excited|わくわくした|
tall|身長が…ある|
different|ちがう、異なる|
surprised|驚いた、びっくりした|
# Adverbs
soon|すぐに、まもなく|
first|第1に、最初に|
# Expressions
See you.|またね。|
be going to|…するつもりだ|
for example|例えば|`,
sents:["I am going to visit Singapore tomorrow.", "Are you going to visit Singapore tomorrow?", "Yes, I am.", "No, I am not.", "I will make a reservation.", "I will show you some pictures.", "People call this area Little India."]},
{id:"u2",n:2,title:"What is local food?",emoji:"🍜",goal:"Grammar: When (conjunction); First Conditional; Why and Because; Declarative Content Clause",
text:`# Nouns
topping|トッピング|
flavor|（独特な）味|
soy sauce|しょうゆ|
salt|塩、食塩|
speech|スピーチ、演説|
butter|バター|
kind|種類|
manufacturer|製造業者、メーカー|
climate|気候|
lives|lifeの複数形|
creativity|創造性、独創性|
chef|シェフ、コック長|
variation|変化、変種|
Italy|イタリア|
sauce|ソース|
# Verbs
order|注文する|
add|（ ～に）…を加える|
forget|（ …を）忘れる|
stay|ままでいる|
reflect|（物事・考えなど）を反映する|
create|創造する、つくり出す|
change|変わる、変化する|
name|（ 人など）に…という名前をつける|
# Adjectives
various|いろいろな|
interested|興味を持っている|
-based|ベースにした|
thick|濃い、どろっとした|
recommended|おすすめの|
foreign|外国（へ）の|
another|もう1つの|
# Adverbs
especially|特に、とりわけ|
so|そのように、そう|
sometime|いつか、そのうち|
early|早く|
# Expressions
and so on|…など|
would love to|…したい（のですが）|
be interested in|興味がある|
... kind(s) of ～|…種類の～|
come from|…出身である|
Here is [are] ....|これが…です。ここに…があります。…をどうぞ。|
name ... after ～|～にちなんで（人など）を…と名づける|`,
sents:["When I go to a ramen restaurant, I order tonkotsu ramen.", "If you have time, you can come.", "I like Sapporo ramen because the soup is thick.", "I think that food travels around the world."]},
{id:"u3",n:3,title:"What kind of job are you interested in?",emoji:"💼",goal:"Grammar: Infinitive (Adverbial); Infinitive (Adjectival); Expletive \"It\" with an Infinitive Phrase (also known as the Dummy Subject or Preparatory \"It\")",
text:`# Nouns
career|職業|
information|情報|
nursery|保育所、託児所|
note|メモ、覚え書き|
tag|つけ札、下げ札|
chopstick|（食事用の）はし|
picture book|（主に子供用の）絵本|
illustration|例、挿絵|
moon|（天体の）月|
leaf|（草木の）葉|
pop|ポンと鳴る音|
caterpillar|イモムシ、毛虫|
pear|西洋ナシ|
plum|西洋スモモ、プラム|
light|光|
speed|スピード、速度|
story|話、物語|
sentence|文|
now|今、現在|
# Verbs
park|（自動車など）を駐車する|
play|遊ぶ|
chose|chooseの過去形|
choose|選ぶ|
taught|teachの過去形|
lay|lieの過去形|
lie|位置する、ある|
start|（…を）始める|
learn|（…を）学ぶ、習う|
adjust|調節する|
understand|（…を）理解する|
smile|ほほえむ、微笑する|
clap|（手）をたたく|
# Adjectives
international|国際的な|
own|自分自身の、独自の|
colorful|色彩に富んだ|
pretty|かわいい、きれいな|
important|重要な、大切な|
tiny|ごく小さい|
necessary|必要な|
difficult|難しい、困難な|
glad|うれしい|
# Adverbs
clearly|はっきりと|
loud|大きな声で|
sincerely|心から、本気で|
on|先へ、前へ|
out|はっきりと、大声で|
second|第2に、2番めに|
# Expressions
nursery school|保育園|
How about ...?|…どうですか。|
come up|のぼる|
come out of|…から出てくる|
Thank you［Thanks］for ....|ありがとう。|
again and again|何度も何度も|
from now on|これからは、今後は|
Sincerely (yours),|（手紙の結びで）敬具|`,
sents:["I use a computer to study English.", "I am happy to hear that.", "She has a lot of work to do.", "It is important to look at the children’s faces."]},
{id:"u4",n:4,title:"What is important in a homestay?",emoji:"🏠",goal:"Grammar: Have to; Must; Gerunds(as an object); Gerunds(as a subject)",
text:`# Nouns
homestay|ホームステイ|
advice|忠告、助言|
member|一員、メンバー|
guest|客、泊まり客|
rule|規則、ルール|
host|（招待した客をもてなす）主人（役）|
shower|シャワー|
limit|限界、限度|
couple|夫婦|
living room|居間、リビングルーム|
plate|（浅い）取り皿|
feeling|感情、気持ち|
end|（期間|
# Verbs
follow|従う、…を守る|
ask|（…を）たずねる|
save|節約する|
finish|終える|
hurt|傷つける|
answer|答える|
enter|（場所）に入る|
explain|説明する|
felt|feelの過去分詞|
feel|感じる、気持ちがする|
kept|keepの過去形|
keep|…し続ける|
get|着く、到着する|
# Adjectives
perfect|完全な、完ぺきな|
elderly|年配の|
much|多くの、多量の|
near|近い、近くの|
# Adverbs
carefully|注意深く|
off|脱いで|
# Expressions
have to|…しなければならない|
don’t [doesn’t] have to|…しなくてよい|
host family|ホストファミリー|
must not|…してはいけない|
go to bed|床につく、寝る|
take off|（服など）を脱ぐ|
feel like ...ing|…したい気がする|
in the end|結局|
each other|たがい（に）|
keep ...ing|…し続ける|
in the future|未来に、将来に|
listen to|聞く|`,
sents:["You have to speak English.", "You do not have to speak perfect English.", "You must save water.", "We must not take long showers.", "They enjoy reading books.", "Talking with him was fun."]},
{id:"u5",n:5,title:"What design is good for everyone?",emoji:"♿",goal:"Grammar: Subject + Verb (Cognition/Communication) + [Wh- Word + To-Infinitive]; Subject + Verb (Communication) + Indirect Object + [Wh- Word + To-Infinitive]; Subject + Linking Verb + Adjective + [that + Clause]-Declarative Conte",
text:`# Nouns
design|デザイン|
fair|博覧会、フェア|
bottle|びん、ボトル|
product|製品|
facility|施設、設備|
city hall|市役所|
staff|職員、従業員|
castanets|カスタネット|
paper|紙、用紙|
sign|標識、看板|
ramp|スロープ|
stair|階段|
wheelchair|車いす|
baggage|（旅行者の）手荷物|
baby|赤ん坊|
presentation|発表|
professor|教授|
childhood|子供のころ|
barrier|壁、障壁|
ability|（…する）能力|
situation|立場、境遇|
center|（活動などの）中心地|
father|創始者、生みの親|
# Verbs
touch|さわる、ふれる|
tap|軽くたたく|
pull|ひく、ひっぱる|
remove|取り除く|
found|創立する|
spread|spreadの過去形|
# Adjectives
universal|全ての人々の|
automatic|（機械などが）自動式の|
adjustable|調節可能な|
public|公の、公共の|
left-handed|左利きの、左利き用の|
right-handed|右利きの、右利き用の|
useful|役に立つ、有用な|
young|若い、幼い|
sure|確信して|
American|アメリカの|
disabled|体の不自由な|
accessible|（…にとって）使いやすい|
# Adverbs
over|向こうへ、あちらへ|
next|次に、今度は|
regardless|何があっても|
# Expressions
how to|…する方法|
over here|こちらに、こちらでは|
thanks to|おかげで|
regardless of|かかわらず|`,
sents:["I know how to use these products.", "I can show you how to use these products.", "I am sure that these ideas help many people."]},
{id:"u6",n:6,title:"How can we make a good presentation?",emoji:"🎤",goal:"Grammar: \"Comparative (-er), Superlative (-est)\"; Comparative (more + adjective),Superlative (most + adjective); Irregular Comparative ,Superlative; Comparative (as ~ as)",
text:`# Nouns
trivia|雑学的な知識|
quiz|クイズ|
court|（テニス・バレーボールなどの）コート|
survey|調査|
curling|カーリング|
strategy|戦略、作戦|
skill|腕前、技術|
answer|答え、返事|
graph|グラフ、図表|
percent|パーセント|
conclusion|結論、決定|
half|半分、2分の1|
yes|賛成|
feedback|意見、フィードバック|
speaker|話す人、演説者|
content|中身、内容|
delivery|話しぶり|
contact|接触|
comment|批評、コメント|
topic|話題、トピック|
data|資料、データ|
slide|（プレゼンテーション用の）スライド|
letter|文字|
work|仕事、職|
# Verbs
find|気がつく、…がわかる|
spoke|speak の過去形|
# Adjectives
such|そのような|
clear|はっきりした|
# Adverbs
more|（～より）もっと…|
most|いちばん…、最も…|
according|よれば|
better|よりよく、より以上に|
best|最もよく|
then|それから、その次に|
# Expressions
according to|よれば|
as for|ついて言えば|
... such as ～|～のような…|
in conclusion|最後に、結論として|
more than|…より多くの人|
eye contact|視線を合わすこと|`,
sents:["A volleyball is smaller than a basketball.", "A volleyball is the smallest of the three.", "This sport is more interesting than that one.", "This sport is the most interesting sport of all.", "Many of our classmates like other sports better than basketball.", "Seven of them like tennis the best.", "Soccer is as popular as tennis."]},
{id:"u7",n:7,title:"World Heritage Sites",emoji:"🏛️",goal:"Grammar: Passive voice (be + pp); Naming / defining Passive voice-be + called + name; General Opinion Passive voice-be + past participle + by + people(evaluation); Future Passive voice - will be + past participle (prediction)",
text:`# Nouns
heritage|（文化的な）遺産|
site|遺跡|
selection|選択|
standard|基準|
conference|会議、評議会|
hometown|故郷|
region|地方、地域|
plant|植物|
diversity|（…の）多様性|
species|（生物学上の）種|
emperor|皇帝|
wife|妻|
architecture|建築、建築学|
marble|大理石|
jewel|宝石|
material|原料、材料|
pollution|汚染、汚れ|
government|政府|
tourist|観光客、旅行者|
sunrise|日の出|
cloud|雲|
crater|噴火口|
amount|量、額|
trail|（通ってできた）小道|
cleanup|大そうじ|
campaign|キャンペーン|
bath|ふろ場、浴室|
# Verbs
select|選ぶ|
decide|決める|
known|knowの過去分詞|
found|findの過去分詞|
built|buildの過去分詞|
cover|おおう、包む|
protect|守る、保護する|
face|直面する|
turn|（…に）なる、変わる|
list|（文化財のリストに）載せる|
seen|seeの過去分詞|
climb|のぼる|
left|leaveの過去分詞|
# Adjectives
natural|自然の|
cultural|文化の|
mixed|混合した|
general|一般的な、総合的な|
fantastic|すばらしい、すてきな|
floral|花の|
# Adverbs
recently|最近、近ごろ|
forever|永久に、永遠に|
# Expressions
more than|…より多い|
in memory of|記念して|
from far away|遠くから|
because of|ために|
more and more|ますます（多くの）|
a ... amount of ～|量の～|`,
sents:["This place is selected as a World Heritage site.", "It is called the Cape Floral Region.", "Is it called the Cape Floral Region?", "Yes, it is.", "No, it is not.", "The Taj Mahal is loved by many people.", "Mt. Fuji will be enjoyed by people forever."]},
]},
{id:"g9",grade:9,book:"New Horizon 3 (中3)",units:[
{id:"u1",n:1,title:"What is special about Japanese pop culture?",emoji:"📺",goal:"Grammar: Present Perfect(exp).Positive-Subject + have/has + Past Participle.....+Adverbs of Frequency/Repetition Negative-Subject + have/has + never/not + Past Participle; Have/Has + Subject + Past Participle (V3) + ... ?(Yes/No ",
text:`# Nouns
fashion|（服装・行動様式などの）人気のもの|
foreigner|外国人|
genre|（ 文学・芸術作品などの）ジャンル|
adventure|冒険、冒険心|
adult|おとな|
quality|質、品質|
animation|アニメーション、動画|
drawing|絵、図|
addition|足し算、加えること|
existence|存在すること、生存|
root|起源|
movement|動き|
scroll|巻物|
technique|（芸術の）手法|
advantage|有利（であること）|
taste|（飲食物の）味、味覚|
# Verbs
hear|耳にする、聞いて知る|
match|調和する|
go|（ある状態）になる|
make|（人・もの）を…の状態にする|
ignore|無視する|
drawn|drawの過去分詞|
express|表現する、言い表す|
influence|影響を及ぼす|
link|（～と）つなぐ|
said|sayの過去分詞|
# Adjectives
regional|地方の、地域の|
pop|大衆的な|
global|全世界の、世界的な|
delicate|上品な、優美な|
positive|肯定の、前向きな|
# Adverbs
never|今までに一度も…しない|
ever|今まで、かつて|
more|もっと|
entirely|全く、すっかり|
around|あちこち、めぐって|
# Expressions
have never [not] been to|行ったことがない|
have been to|行ったことがある|
in addition|そのうえ、さらに|
It is said that ....|あると言われている。|
take advantage of|利用する|`,
sents:["I have watched Japanese anime twice.", "Eddy has never watched Japanese anime.", "Have you ever been to an anime event?", "Yes, I have.", "No, I have not.", "What makes you happy?", "Anime songs make me happy.", "What did the story show you?", "What did you learn from the story?"]},
{id:"u2",n:2,title:"How do you choose your clothes?",emoji:"👕",goal:"Grammar: Present Perfect(Recent Past Actions)Have/Has + Subject + Past Participle (V3) + ... + yet? (Expectation); How long + have/has + subject + past participle?Subject + have/has + past participle + for + [period of time]Subje",
text:`# Nouns
essay|随筆、評論|
designer|デザイナー、設計者|
message|伝言、メッセージ|
accessory|（車・カメラ・機械類の）付属品|
impact|（強い）影響、衝撃|
clothing|衣類、衣料品|
company|会社|
chemical|化学物質|
vegan|絶対菜食主義者（卵・チーズ・牛乳などをとらないベジタリアン）|
leather|革、なめし革|
wool|羊毛、毛糸|
fur|毛皮、毛皮製品|
use|使うこと、使用|
worker|働く人、労働者|
condition|状況|
wage|賃金、給料|
labor|労働|
hour|（決まった）時間|
planet|地球|
# Verbs
interview|インタビューする|
sleep|眠る、寝ている|
read|readの過去分詞|
recycle|（廃品）を再生利用する|
become|becomeの過去分詞|
introduce|導入する|
design|設計する|
made|makeの過去分詞|
lead|（…に）通じる|
include|含む、含める|
avoid|避ける、よける|
prohibit|（法律・規則などが）…を禁止する|
# Adjectives
ethical|道義にかなった|
eco-friendly|環境にやさしい|
less|もっと少ない|
negative|否定的な、よくない|
animal-free|（食品が）動物性原料を含んでいない|
small|少ない、わずかな|
developing|発展途上の|
working|働く|
fair|公平な、相当の|
responsible|（人が）（物事に対して）責任がある|
low|（値段・程度などが）低い|
# Adverbs
already|すでに、もう|
yet|もう、すでに|
just|たった今|
morally|道徳上、道徳的に見て|
moreover|なおそのうえに|
# Expressions
How long ...?|どれくらい長く|
avoid ...ing|…することを避ける|
vegan leather|ヴィーガンレザー（非動物性の材料で作られた素材）|
what to|何を…すべきか|`,
sents:["I have just finished my homework.", "Have you finished your homework yet?", "Yes, I have.", "I have already finished it.", "I have lived in Japan for five years.", "How long have you lived in Japan?", "For five years.", "I have been reading a book since four o’clock."]},
{id:"u3",n:3,title:"How can we save animals?",emoji:"🦦",goal:"Grammar: Infinitive (It is + adjective + for + person + to verb); Infinitive (want + object + infinitive); Causative verbs(help + object + verb); Causative verb(let + object + verb)",
text:`# Nouns
danger|危険（性）|
extinction|絶滅|
challenge|難問|
trouble|困難、面倒|
change|変化|
cheetah|チーター|
sea otter|ラッコ|
article|記事|
list|表、リスト|
population|人口|
beginning|最初の部分|
century|世紀、100年|
overhunting|乱獲|
oil|油、石油|
spill|（液体・粉などの）こぼれ|
hunting|狩り|
killer whale|シャチ|
logging|伐採|
traffic accident|交通事故|
research|研究、調査|
citizen|市民|
ecosystem|生態系|
human being|人間（全体）|
action|アクション、行動|
decrease|（…の）減少|
# Verbs
survive|生き残る|
be|（…に）いる、ある|
heard|hearの過去分詞|
shock|衝撃をあたえる|
end|終える|
help|（人）が…するのを手伝う|
increase|増える、増加する|
let|（人）に…させる|
categorize|分類する|
relate|（～に）関係させる|
# Adjectives
human|人間の、人間的な|
endangered|絶滅の危機にさらされている|
native|（その土地に）固有の|
# Adverbs
rapidly|速く、急速に|
safely|安全に|
critically|危機的な|
# Expressions
be in danger of|危険がある|
hear of|ついて聞く|
want ... to ～|～することを望む|
as a result (of)|（…の）結果として|
decide to|…しようと決心する|`,
sents:["It is important for us to understand this problem.", "I want everyone to know about this problem.", "People helped sea otters live safely.", "Let us tell you about sea otters."]},
{id:"u4",n:4,title:"Help each other in a disaster?",emoji:"🆘",goal:"Grammar: Indirect question = statement word order; Indirect Question(command/request + indirect question); Can use reduced relative clause; Past participle as modifier",
text:`# Nouns
disaster|災害|
shelter|避難所|
case|場合|
extinguisher|消火器|
fire|火事、火災|
number|番号|
emergency|緊急事態|
kit|道具一式|
earthquake|地震|
link|リンク、接続|
bridge|橋、かけ橋|
personality|個性、性格|
bicycle|自転車|
apartment|アパートの部屋|
tsunami|津波|
news|ニュース、知らせ|
corner|コーナー|
exchange|交流、やりとり|
program|プログラム、計画|
crisis|危機、難局|
# Verbs
store|蓄える|
call|（…に）電話をかける|
circle|丸で囲む|
done|doの過去分詞|
prepare|（…の）準備をする|
recommend|すすめる|
encourage|勇気づける、励ます|
hit|hitの過去形|
comfort|慰める、元気づける|
kill|死ぬ|
rode|rideの過去形|
caught|catchの過去形・過去分詞|
support|支援する、応援する|
work|努力する|
# Adjectives
prepared|用意ができている|
hard|難しい、困難な|
several|いくつかの|
energetic|精力的な|
nearby|近くの|
safe|安全な|
sudden|突然の、不意の|
ordinary|ふつうの|
# Adverbs
shortly|まもなく、すぐに|
on|（動作を）続けて|
# Expressions
in case of|場合には|
How much ...?|どれくらいの量の|
all the time|常に|
be caught in|巻き込まれる|
bring ... together|団結させる|
keep on ...ing|…し続ける|
no longer|もはや…ない|
every year|毎年|`,
sents:["I know where the local shelter is.", "Do you know where the local shelter is?", "I was wondering if you knew where the local shelter is.", "Tell me what you have done.", "Who is this woman in the picture?", "The woman smiling in a kimono is Taylor.", "Do you know any good movies?", "Can you recommend a movie?", "There is a movie called Live Your Dream."]},
{id:"u5",n:5,title:"What makes a good leader?",emoji:"🦸",goal:"Grammar: Reduced Relative Clause(Zero relative-relative pronoun omission); who / which / that; Relative Pronoun(that / which); Relative Pronoun(that / which + object relative clause)",
text:`# Nouns
internet|インターネット|
person|人、個人|
image|像、肖像|
leader|指導者、リーダー|
non-violence|非暴力|
note|紙幣|
independence|独立|
violence|暴力|
right|権利|
lawyer|弁護士|
discrimination|差別|
sidewalk|歩道|
law|法律、法|
jail|刑務所|
movement|（政治的・社会的な）運動|
rule|支配、統治|
colony|植民地|
tax|税、税金|
follower|信奉者、支持者|
thousand|1,000（の）|
kilometer|キロメートル|
march|行進、マーチ|
legacy|遺産|
# Verbs
print|印刷する|
born|be born 生まれる|
fight|たたかう|
protest|抗議する|
accept|受け入れる|
stood|standの過去形|
arrest|逮捕する|
lead|導く、…を先導する|
sent|sendの過去分詞|
stand|立ち上がる、起立する|
produce|生産する、生じる|
put|（罪・責任など）を課す|
spread|広がる、広まる|
# Adjectives
national|国の|
tough|困難な、難しい|
little|ほとんど（ない）|
British|イギリスの|
unfair|不公平な、不当な|
non-violent|非暴力の|
effective|効果的な|
expensive|高価な、費用のかかる|
peaceful|平和な|
# Adverbs
greatly|おおいに、非常に|
freely|自由に|
even|さらにいっそう|
# Expressions
on the internet|インターネットで|
human rights|人権|
go on|する、始める|
at that [the] time|その当時（には）|
go out|外へ出る|
even if|たとえ…だとしても|
in those days|そのころは、当時は|
thousands of|何千もの、多くの|
way to|…する方法|`,
sents:["Where did you find this picture?", "What is this?", "This is a picture I found on the internet.", "Who is Gandhi?", "Who is a person that has influenced many people?", "Gandhi is a man who has influenced a lot of people.", "What kind of movie is this?", "What is this movie like?", "This is a movie that makes people happy.", "This is a picture that I found on the internet."]},
{id:"u6",n:6,title:"What does it mean to be a global citizen?",emoji:"🌏",goal:"Grammar: wish + past form; If + past, would + verb; noun + embedded clause + main statement",
text:`# Nouns
backpack|バックパック|
supply|必需品|
Afghanistan|アフガニスタン|
son|息子|
daughter|娘|
air|空気、空中|
service|サービス、公的事業|
globe|地球|
border|国境|
trade|貿易|
survival|存続、生き残ること|
Brazil|ブラジル|
Thailand|タイ|
coat|上着、コート|
fact|現実、事実|
exception|例外|
relationship|関係、結びつき|
third|3分の1（の）|
# Verbs
donate|寄付する|
run|主催する|
wish|あればよいのだが|
imagine|想像する|
connect|結びつける、つなぐ|
depend|頼る|
import|輸入する|
sold|sellの過去分詞|
surround|囲む|
# Adjectives
unused|未使用の|
illiterate|読み書きのできない|
ready|用意ができて|
open|開いている|
Asian|アジア（人）の|
daily|日常の|
interdependent|相互に依存している|
most|たいていの、大部分の|
no|決して…ではない|
# Adverbs
overseas|外国へ、海外へ|
abroad|外国に、海外に|
definitely|もちろん、確かに|
quite|かなり、相当|
# Expressions
this way|このように|
so far|今まで（は）|
encourage ... to ～|～するよう促す|
most of|大部分|
be ready for|用意ができている|
in the open air|屋外で|
depend on|頼る|
in fact|実際に、事実上|`,
sents:["What do you wish you could do?", "What is your wish?", "I wish I could go to school.", "I wish I had pens and notebooks.", "What would you do if you were me?", "What should I do?", "If I were you, I would ask my friends for help.", "What would you do if you had a school backpack?", "If I had a school backpack, I would donate it.", "Many things that we see every day come from overseas."]},
]},
];
