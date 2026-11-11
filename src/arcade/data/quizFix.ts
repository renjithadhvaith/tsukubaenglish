/* 🧹 Question wording (2026-11-09). One place that decides HOW a picture question is asked, and fixes the saved
   quiz questions whose wording did not match their answer.

   1. picQuestion(item) — the question under a vocabulary picture, chosen by the word's group (data/units.ts):
        a pilot / mother / baby              → "Who is this?"           (never "What is this?" for a person)
        a colour                             → "What color is this?"
        a sport / shape / instrument / …     → "What sport is this?" …
        an action, a feeling word, an adverb → "Which word matches the picture?"
        a thing, an animal, a food           → "What is this?"
   2. meaningQuestion(item) — "What does “cat” mean?" is right for a word, but a NAME has no meaning to choose:
        "Okinawa", "Canada", "Big Ben"       → "How do you write “Okinawa” in Japanese?"
   3. fixQuiz(q) — every hand-written and teacher-added question goes through here (lib/quizbank.ts,
      data/esQuiz.ts). The teacher's questions live in Lovable Cloud, so they are corrected HERE when the app reads
      them; the database rows stay as they are (nothing to migrate, and a fix never fights the GitHub copy).
        - "What is this?" with a picture whose answer is a sport / shape / feeling / flag / game / person / colour
          gets the matching question (and Japanese help), by the same rule as picQuestion.
        - FIXES: single questions whose wording or options were wrong, by their id (see the list below).
   Keep the fixed English at the level of the grade (Let's Try 1–2, New Horizon 5–6, New Horizon 1–3). */
import type { Item } from '../lib/core';
import type { EsQ } from './esQuiz';

/** groups (data/units.ts "# …" lines) and the question their pictures get; anything not listed → "What is this?" */
const BY_GROUP: Record<string, string> = {
  Jobs: 'Who is this?', Family: 'Who is this?', People: 'Who is this?',
  Colors: 'What color is this?',
  Sports: 'What sport is this?',
  Shapes: 'What shape is this?',
  Instruments: 'What instrument is this?',
  Countries: 'What country is this?', World: 'What country is this?',
  Games: 'What game is this?',
  Weather: 'How’s the weather?',
  Feelings: 'How are you?',
  Subjects: 'What subject is this?',
  Clubs: 'What club is this?',
  Places: 'What place is this?', Town: 'What place is this?', 'School places': 'What place is this?',
  'Japan places (extra)': 'Where is this?',
  Fruits: 'What fruit is this?', Fruit: 'What fruit is this?',
  Animals: 'What animal is this?', 'Sea animals': 'What animal is this?',
  Seasons: 'What season is this?', Months: 'What month is this?', Days: 'What day is this?',
  'Events of the year': 'What event is this?', 'School events': 'What event is this?',
  'O’clock': 'What time is it?',
  '1 to 10': 'What number is this?', '11 to 20': 'What number is this?', Numbers: 'What number is this?',
  Greetings: 'What do you say?', 'Talk tools': 'What do you say?', Expressions: 'What do you say?',
  Taste: 'How does it taste?', 'How was it?': 'How was it?',
};
/** words that are not things: a picture can only hint at them, so the question says so */
const NOT_THINGS = new Set(['Verbs', 'Action words', 'Adjectives', 'Adverbs', 'Personality', 'Size and speed', 'Position',
  'How often', 'Past tense', 'Now and future', 'Daily routine', 'Daily life', 'Dates', 'Time of day', 'Directions',
  'Saving nature', 'Fun and play']);
const PRONOUNS = new Set(['i', 'me', 'you', 'he', 'she', 'we', 'they', 'it', 'us', 'him', 'her', 'them']);
export const MATCH_Q = 'Which word matches the picture?';

/** the question under a vocabulary picture */
export function picQuestion(it?: Pick<Item, 'w' | 'p' | 'group'> | null): string {
  if (!it) return 'What is this?';
  if (typeof it.p === 'string' && it.p.startsWith('#')) return 'What color is this?';
  const g = it.group || '';
  if ((g === 'People' || g === 'Family') && PRONOUNS.has(it.w.toLowerCase())) return MATCH_Q;
  if (BY_GROUP[g]) return BY_GROUP[g]!;
  if (NOT_THINGS.has(g)) return MATCH_Q;
  return 'What is this?';
}

/** groups whose capitalised words are names (places, countries, landmarks): they are written, not "meant" */
const NAME_GROUPS = new Set(['Countries', 'World', 'Japan places (extra)', 'Landmarks (extra)']);
/** a name (Okinawa, Canada, Big Ben), not a word with a meaning */
export function isName(it: Pick<Item, 'w' | 'group'>): boolean {
  const w = (it.w || '').trim();
  if (NAME_GROUPS.has(it.group || '')) return true;
  if (/^(Months|Days|Dates|Greetings|Talk tools|Expressions)$/.test(it.group || '')) return false;
  /* one or two capitalised words, no sentence punctuation (not "I", not "OK", not "Mr.") */
  return /^(the )?[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(w) && !/^(I|OK|Mr|Ms|Mrs)$/.test(w);
}
/** the question for "word → its Japanese" */
export function meaningQuestion(it: Pick<Item, 'w' | 'group'>): string {
  return isName(it) ? `How do you write “${it.w}” in Japanese?` : `What does “${it.w}” mean?`;
}

/* ---------- saved quiz questions ---------- */
/** "What is this?" (and its short forms), the question that only fits a thing */
const WHAT_THIS = /^(what is this|what’s this|what's this|what is it)\?$/i;
const JA: Record<string, string> = {
  'Who is this?': 'これはだれ？',
  'What color is this?': 'これは何色？',
  'What sport is this?': 'このスポーツは何？',
  'What shape is this?': 'これは何の形？',
  'How are you?': '絵を見て答えよう。この子の気持ちは？',
  'What country is this?': 'この国旗はどこの国？',
  'What game is this?': 'これは何の遊び？',
};
/** answer words → the group they belong to, for questions that do not carry their own group */
const ANSWER_GROUP: Record<string, string> = {};
const put = (g: string, ws: string) => ws.split(',').forEach((w) => (ANSWER_GROUP[w.trim().toLowerCase()] = g));
put('Sports', 'soccer, baseball, basketball, tennis, swimming, volleyball, table tennis, badminton, rugby, judo, kendo, sumo, skiing, skating, softball, dodgeball, gymnastics, track and field, wheelchair basketball');
put('Shapes', 'circle, triangle, square, star, heart, diamond, rectangle, oval');
put('Feelings', 'happy, sad, angry, sleepy, hungry, thirsty, tired, sick, fine, great, good, scared, surprised, hot, cold, nervous, excited, bored');
put('Countries', 'japan, america, canada, australia, china, india, brazil, france, italy, egypt, kenya, korea, spain, germany, the u.k., russia, mexico, peru, thailand, singapore, new zealand');
put('Games', 'cards, tag, hide-and-seek, board game, rock-paper-scissors, jump rope');
put('Jobs', 'pilot, doctor, nurse, teacher, farmer, baker, cook, vet, singer, artist, writer, comedian, astronaut, scientist, zookeeper, police officer, fire fighter, firefighter, florist, programmer, office worker, researcher, flight attendant, baseball player, soccer player, mountaineer, dentist, bus driver');
put('Family', 'mother, father, brother, sister, grandmother, grandfather, grandparents, parents, uncle, aunt, cousin, baby, boy, girl, man, woman, child, children, friend, friends, classmates');
/* colours are NOT listed: "orange" or "gold" under a picture of the fruit or the medal is a thing; a colour question
   is only chosen for a colour swatch (picture "#…"), in picQuestion */

/** questions whose wording or options were wrong, by their id in Lovable Cloud (🔑 Teacher → 🧠 Quiz questions) */
type Fix = Partial<Pick<EsQ, 'q' | 'ja' | 'a' | 'x' | 'pic'>>;
export const FIXES: Record<string, Fix> = {
  /* facts */
  '243195bb-d948-45c5-8bee-330341363449': { q: 'Which fruit is brown and fuzzy outside and green inside?', ja: '外は茶色でけばけば、中が緑の果物は？' },
  '3e35b0b3-601a-47d3-b18d-e85c6bb1237b': { q: 'Which fruit grows in a bunch of small round balls?', ja: '小さくて丸い実がふさになる果物は？', x: ['watermelon', 'peach', 'lemon'] },
  '3d197c81-1af6-4a3a-92a0-3a00dd0a47e9': { q: 'Where can you see many animals?', ja: 'たくさんの動物を見られる場所は？' },
  /* two answers could be right: a wrong option that also fits the clue is swapped for one that clearly doesn't */
  '1deb305d-d9ea-44a1-95fd-20d7f0fd7f68': { q: 'You read this book in class. It has your lessons.', ja: '授業で読む、勉強の内容がのっている本は？', x: ['pencil case', 'bag', 'crayons'] }, /* a notebook is a book for class too */
  'fd664d23-b187-4331-b456-35b26d713227': { x: ['notebook', 'ruler', 'book'] }, /* pens go in a bag too */
  'ae961bae-98ec-42e5-9d87-954c3168cfc4': { x: ['notebook', 'glue', 'book'] },
  '0b07faf5-dbb6-418e-b07b-48dd08a25125': { x: ['singer', 'writer', 'baker'] }, /* zookeepers look after sick animals too */
  '5c93647c-c77c-4ff1-9b9a-662c8a2c0301': { x: ['tiger', 'panda', 'lion'] }, /* wild camels live in Australia */
  '604414c9-9567-4e1a-ab48-f507e2f9f66c': { x: ['library', 'church', 'fire station'] }, /* zoos and museums sell food */
  '148cc5ee-4cbc-46ec-9f75-2ea93a6ca0eb': { x: ['At the fire station', 'At the shrine', 'At the bus stop'] },
  '2ba7e8f9-94e5-47d6-ad4f-7f4b1994e554': { x: ['Temple', 'Bus stop', 'Fire station'] }, /* stadiums sell food */
  'aa06b07c-de20-4f79-9396-2b1fedf6473a': { x: ['down', 'straight', 'left'] }, /* "under the desk" is right too */
  'c138b174-2a48-4fd1-b46d-c34434309351': { x: ['under', 'by', 'on'] }, /* "turn left" is right too */
  '45bc2dc3-69ab-468e-9e64-087064f7e231': { x: ['evacuation drill', 'swimming meet', 'field trip'] }, /* graduation has songs */
  'a4abfa49-47fd-4104-8879-b2f62e5e2b9e': { x: ['ate', 'slept', 'went'] }, /* "made a school play" can be true */
  '3252b9c3-c162-42c9-93d4-2e2dce70e0ce': { a: 'went', x: ['saw', 'ate', 'made'] }, /* "went camping" was a wrong option */
  '0ca209e2-4ab6-453d-8e04-377f8b4b1a12': { x: ['I go to school', 'I have dinner', 'I go to bed'] }, /* TV before breakfast is fine */
  /* "What do you do after school?" has many right answers: the ⚽ picture says which one */
  'c152ed83-2a66-404a-ae02-4f12852a98f5': { ja: '絵を見て答えよう。放課後に何をする？', x: ['I have breakfast', 'I get up', 'I go to school'], pic: '⚽' },
  'aaa7802f-71c9-4623-baf6-dbee1c25620a': { x: ['Ticket', 'Bat', 'Mug'] }, /* you can sit on a bed */
  '234f1f88-bb93-44cb-99e2-e04b60610d18': { q: 'The sun comes up. It’s ___.', ja: '日がのぼる。___です。' }, /* the sun is up in the evening too */
  '4e0bc886-b585-4bc3-826b-9d6e23ab97aa': { q: 'This is made with bread.', ja: 'パンでつくるものは？', x: ['salad', 'soup', 'cake'] }, /* you eat soup with bread */
  '8cc1fe56-9bcd-45fa-ba96-ca88d4b7c97c': { x: ['ice cream', 'juice', 'salad'] }, /* hot milk */
  'a8ed0f53-0fd5-4b62-a44e-2068c3f8bd34': { x: ['juice', 'soda', 'ice cream'] }, /* hot milk, hot water */
  'cfd5dd21-ee3a-4f05-9aa5-d46cc187c481': { x: ['eat dinner', 'go to bed', 'go home'] }, /* TV in the morning is fine */
  'ca7bbf46-98fd-41f0-b8bd-a815b9640cef': { x: ['get up', 'eat breakfast', 'go to school'] },
  '138d39d1-2865-412b-bebd-4dbe7c748b2f': { x: ['hungry', 'sleepy', 'sad'] }, /* hot people want water too */
  'c1861ae1-208b-4fdb-ae98-5aa11a17b9ad': { x: ['Good night', 'Good evening', 'Good afternoon'] }, /* "Hello" works in the morning */
  'ea1a19f0-c76b-4083-bc6d-0da27b193144': { q: 'You say this when you go to bed.', ja: 'ねるときに言うことばは？', x: ['Good morning', 'Hello', 'Nice to meet you'] },
  '18db91d4-1eda-436b-85e8-cb53b6f49f70': { x: ['Good night', 'Goodbye', 'See you'] }, /* "Good morning" greets too */
  '4ee513e2-4352-46b5-9125-d041e5b31ee7': { x: ['designer', 'accessory', 'company'] }, /* you can finish a message */
  '564d57be-4178-4c40-8822-4d8fce0207ed': { a: 'baker' }, /* "I love making cakes." → a baker */
  '6746b583-f050-4447-8914-83988fb17aea': { x: ['I ate a museum', 'I ate a station', 'I ate a bus stop'] },
  '43045adc-a58c-4f12-a7f9-0b740edf2474': { a: 'I ate hot soup.' },
  /* no "I eat my dog" option, ever (and brushing a dog's teeth is a real thing, so it can't be a wrong answer) */
  'd202daeb-40cb-42f3-94b2-b2d79e3df1f1': { x: ['I study my dog', 'I go to bed', 'I wash the dishes'] },
  /* "What day…?" asks for a weekday; these ask for the date */
  'a8bd5bea-c7b1-4283-836c-e15d67136464': { q: 'What is the date of New Year’s Day?', ja: '元日は何月何日？' },
  'fef8df80-3e08-4fae-a891-988c815512ac': { q: 'What is the date of Christmas?', ja: 'クリスマスは何月何日？' },
  '4625e37a-c797-427f-9fd9-33ae1b5b9fa6': { q: 'What month comes after November?', ja: '11月の次は何月？' },
  '04461aca-f84b-424e-89d1-05faabe7d608': { q: 'In which class do you learn English?', ja: '英語を学ぶ教科は？' },
  '8c7ab34f-db8d-468c-9244-e475c7b9054f': { q: 'You measure lines with this.', ja: '長さをはかるものは？' },
  '7d155a1d-d396-40ce-b792-8a62aa4fe801': { q: 'It’s time for bed. It’s ___.', ja: '寝る時間です。___です。' },
  '19f11b39-8dca-487e-b9da-38a75581e852': { q: 'You eat it with rice. It’s spicy.', ja: 'ごはんといっしょに食べる、からい料理は？' },
  'c31a03d9-227d-435d-8722-f8af82ff70f7': { q: 'You play this sport on a table.', ja: 'テーブルの上でするスポーツは？' },
  /* "warm" is not "hot", and "I feel not …" is not English */
  'c7ca821b-26cf-4607-bf04-94310fc10889': { q: 'The sun is strong. You sweat. It’s ___.', ja: '日差しが強くて、あせが出ます。___です。' },
  '0a45acc4-530d-49d5-a5ff-1db3655d7a12': { q: 'Brrr! It’s winter. It’s ___.', ja: 'ブルブル！冬です。___です。' },
  '7913521d-e8a0-49be-a148-dc8aa13a2a70': { q: 'I open a book and read. I ___.', ja: '本を開いて読みます。___します。' },
  '720942f5-4445-4eb6-9651-4e91a2692385': { q: 'Brrr! I need a coat. I am ___.', ja: 'ブルブル！コートがほしい。___です。' },
  'df28fd80-93ba-4df5-a0a1-640f69fcfe55': { q: 'Wow! A friend jumps out! I am ___.', ja: 'わっ！友だちが急に飛び出してきた！___です。', x: ['sleepy', 'sad', 'angry'] },
  'f91047d0-52d2-492f-97ee-266daaf71a3f': { q: 'I don’t feel well. I am ___.', ja: '気分がよくないです。___です。' },
  /* 🥵 is a hot face, and "hot" was a wrong option: it is the hot question now */
  'a8b2cd8f-f377-44fb-877d-74244d0e7a05': { a: 'hot', x: ['cold', 'hungry', 'sleepy'] },
  /* relative pronouns: a wrong option must really be wrong ("who" and "that" are BOTH right for a person) */
  '453fd438-fc34-463a-8690-55aace33d2dc': { x: ['what', 'where', 'when'] },
  '6ee4106e-c805-45d7-9e89-63d36efe188f': { x: ['which', 'what', 'where'] },
  'ea1727cd-d2b2-498d-949b-77727f0c3449': { x: ['which', 'what', 'where'] },
  'ec918adf-c564-45a1-a4a1-3e3a76ef2f70': { q: 'The person ___ was born in those days led the fight.' },

  /* ---- 2026-11-10 audit: two options could be right ---- */
  /* 📖 and 📓 look alike: a book question never offers "notebook", and the other way round */
  '5b439a5f-bbb8-4320-afb4-bda3c176c058': { x: ['bag', 'pencil', 'clock'] },
  'ccd59c44-2eeb-499e-b104-42e1f6d4261b': { x: ['ruler', 'clock', 'bag'] },
  /* present or past: both fit when the sentence has no time word, so it gets one */
  'f0a47535-103d-4fe6-b671-604711290d82': { q: 'I ___ to bed at nine every night.', ja: '毎晩9時にねます。', x: ['goes', 'going', 'gone'] }, /* "went" is right too */
  '2ce048cc-99da-4729-83ce-cedb70a3c5a8': { q: 'I ___ breakfast at seven every day.', ja: '毎日7時に朝ごはんを食べます。' },
  '6a2606ee-bc5c-4c08-a355-7b705eee2445': { q: 'I ___ English after lunch every day.', ja: '毎日昼ごはんのあとに英語を勉強します。' },
  '68f4a27f-d4a6-43aa-92ab-4b348a54494c': { q: 'I ___ soccer after school every day.', ja: '毎日放課後にサッカーをします。' },
  'cf3322cb-4d31-441c-9371-627e74d65e1b': { q: 'I ___ my homework every afternoon.', ja: '毎日午後に宿題をします。' },
  '476a300e-bd7c-425f-8573-cd2c8c6956ef': { q: 'I ___ TV every evening.', ja: '毎晩テレビを見ます。' },
  'bb85e49d-1855-4b06-87eb-cd4ac640cada': { q: 'I ___ the dishes after dinner every day.', ja: '毎日夕食のあとにお皿を洗います。' },
  'e075db7b-2a5b-43d1-bbf9-63c515dfda22': { q: 'I ___ a cake with my family yesterday.', ja: 'きのう家族とケーキを作りました。' },
  'ba4720ef-1e5e-4cf7-99bc-7fa80803ac66': { q: 'I ___ a cake with my family yesterday.', ja: 'きのう家族とケーキを作りました。' },
  '029e15c6-fa32-4017-b835-b2ab92de91bf': { q: 'I ___ a lion at the zoo last Sunday.', ja: 'この前の日曜日、動物園でライオンを見ました。' },
  'aad49a30-722a-4951-b15e-d9117c0e579b': { q: 'I ___ a beautiful castle last summer.', ja: '去年の夏、きれいなお城を見ました。' },
  '84830108-16fd-4045-bf25-e8d8a8e5b07e': { q: 'We ___ a great time at the park yesterday.', ja: 'きのう公園でとても楽しく過ごしました。' },
  '29ea95f1-9781-490f-a369-e11415c6e3a3': { q: 'I ___ soccer with my friends yesterday.', ja: 'きのう友だちとサッカーをしました。' },
  '00538d44-5979-4158-b4b2-85648e15897d': { q: 'We ___ last weekend together.', ja: 'この前の週末をいっしょに楽しみました。' },
  '154e2d34-f773-4ff8-aa6e-bbd2974938e8': { q: 'We ___ a great time at the school festival last year.', ja: '去年の文化祭はとても楽しかったです。' },
  '2a461934-82aa-4b78-aecf-6b2a31406037': { q: 'I ___ many pictures on the school trip last month.', ja: '先月の修学旅行でたくさん写真をとりました。' },
  '040b5b4e-e4f5-4b10-ad9a-dcb01334cc01': { q: 'We ___ a beautiful song at the chorus contest last week.', ja: '先週の合唱コンクールできれいな歌を歌いました。' },
  '8f87bb94-463c-4462-81b8-aed323803921': { q: 'Do you know who ___ this emergency program last year?', ja: '去年この防災プログラムを作ったのはだれか知っていますか。' }, /* "makes" is right too */
  /* "I take a bath" can be true in the morning too (asaburo) */
  '01a62a16-912e-4194-8b84-21831b358e55': { x: ['I go to bed', 'I have dinner', 'I go home'] },
  'f7f208e9-0a9f-48c0-a575-d4fd3368d2cd': { x: ['I have dinner', 'I go home', 'I go to bed'] },
  '5cb8cdd3-6d40-4ad7-bbc4-adc999c3638d': { x: ['I go to bed', 'I have dinner', 'I go home'] },
  '1b41ae14-7aa9-43c8-bd7d-d49a5eeae9cd': { x: ['I have dinner', 'I go to bed', 'I have lunch'] }, /* dishes in the morning are fine */
  /* the textbook greeting for a first meeting is "Nice to meet you." */
  '9e6a3077-24ce-4c7a-a5aa-2954f1511837': { q: 'What do you say when you meet someone for the first time?', ja: 'はじめて会った人に何と言う？', a: 'Nice to meet you.' },
  '0d53b663-bfbe-4266-90ae-b1104d1fc95e': { q: 'What do you say when you meet someone for the first time?', ja: 'はじめて会った人に何と言う？', a: 'Nice to meet you!' },
  '76554163-e107-4499-8032-2463351f0066': { x: ['Good night', 'Goodbye', 'Thank you'] }, /* "Good morning" is a hello too */
  /* a wrong option that also fits */
  'c8f8adc4-e339-4916-a5a8-741fb3cf8ea8': { q: 'It’s summer. I’m sweating. I am ___.', ja: '夏です。あせが出ます。___です。' }, /* "warm" is not "hot" */
  'd20be70f-81a7-4799-927e-8a85565e624b': { x: ['Snowy', 'Cold', 'Cake'] }, /* rainy days can be warm */
  '2c6ac96c-3874-419e-9fda-2e4511aad072': { x: ['Snowy', 'Cold', 'Cake'] },
  'ae78f520-36fa-4dad-8186-01e7ee2b8bf4': { x: ['Sunny', 'Snowy', 'Museum'] }, /* rainy days are humid, often warm */
  '87175c5c-c228-49d7-9b5d-7ed85a13e001': { x: ['went', 'saw', 'played'] }, /* you can make lunch on a field trip */
  'ae57be2b-ed0a-4bb7-8002-3356cf3d523b': { x: ['went', 'ate', 'slept'] }, /* "saw a picture" fits too */
  '75a2b68a-c815-42b8-9c60-ca97c34d0d35': { x: ['cookie', 'donut', 'rice ball'] }, /* 🥞 is a "hot cake" in Japan */

  /* ---- 2026-11-10 audit: the picture did not match the word ---- */
  'a0f7db5e-954c-4038-9e1c-284214ac26ec': { pic: '🔶' }, /* 💎 is a gem, not the shape */
  '17f9ac4c-7095-4e3e-b145-27ac037da638': { pic: '🍽️' }, /* 😋 means "yummy"; 🍽️ shows the clay "hungry" picture */
  'b700d074-17f9-40ca-98b9-5034ac0e92aa': { pic: '🔢➗' }, /* 🧮 is an abacus; this shows the clay calculator */
};
/** built-in questions fixed by their exact text (data/esQuiz.ts, jhsQuiz.ts, quizExtra.ts) */
const TEXT_FIXES: Record<string, Fix> = {
  'What colors is a panda?': { q: 'What colors are pandas?' },
};

/* ✏️ Same ending for every choice (audit G1). In 65 questions only the right answer ended with a full stop
   ("At the library." / "At the zoo" / "At the cake"), so it could be picked without reading. When the right
   answer and ALL the wrong ones differ like that, the missing full stops are added on screen. The saved words
   are not changed. Short forms ("the U.K.", "P.E.", "7 a.m.") do not count as a sentence ending. */
const SHORT_FORM = /(?:\b[A-Za-z]\.|\betc\.)$/;
const endsLikeSentence = (t: string) => /[.?!]$/.test(t.trim()) && !SHORT_FORM.test(t.trim());
const withStop = (t: string) => (/[.?!]$/.test(t.trim()) ? t : t.trim() + '.');
export function evenEndings(answer: string, wrong: string[]): { a: string; x: string[] } {
  const w = wrong.filter(o => String(o || '').trim());
  if (w.length < 2 || !String(answer || '').trim()) return { a: answer, x: wrong };
  const aEnd = endsLikeSentence(answer);
  if (!w.every(o => endsLikeSentence(o) !== aEnd)) return { a: answer, x: wrong };
  if (aEnd) return /\.$/.test(answer.trim()) ? { a: answer, x: wrong.map(o => (String(o || '').trim() ? withStop(o) : o)) } : { a: answer, x: wrong };
  return w.every(o => /\.$/.test(o.trim())) ? { a: withStop(answer), x: wrong } : { a: answer, x: wrong };
}

/** a quiz question as it should be asked (never changes the object passed in) */
export function fixQuiz<T extends EsQ>(q: T): T {
  let out: T = q;
  const f = (q.id && FIXES[q.id]) || TEXT_FIXES[q.q];
  if (f) out = { ...out, ...f };
  if (out.pic && WHAT_THIS.test(out.q.trim())) {
    const g = ANSWER_GROUP[out.a.trim().toLowerCase()];
    const want = g ? picQuestion({ w: out.a, p: out.pic, group: g }) : '';
    if (want && want !== 'What is this?') out = { ...out, q: want, ja: JA[want] || out.ja };
  }
  const even = evenEndings(out.a, out.x);
  if (even.a !== out.a || even.x.some((o, i) => o !== out.x[i])) out = { ...out, a: even.a, x: even.x };
  return out;
}
