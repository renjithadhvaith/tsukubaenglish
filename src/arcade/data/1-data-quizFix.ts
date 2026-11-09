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
  'c152ed83-2a66-404a-ae02-4f12852a98f5': { x: ['I have breakfast', 'I get up', 'I go to school'] }, /* a bath after school is fine */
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
};
/** built-in questions fixed by their exact text (data/esQuiz.ts, jhsQuiz.ts, quizExtra.ts) */
const TEXT_FIXES: Record<string, Fix> = {
  'What colors is a panda?': { q: 'What colors are pandas?' },
};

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
  return out;
}
