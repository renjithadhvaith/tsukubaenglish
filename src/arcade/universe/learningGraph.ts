/* 🌌 Tsukuba Learning Universe — Pure Learning Brain (Graph & Curriculum Engine)
   Independent of any React/visual components. Connects:
   - Actual Grades 3–9 & 63 units from src/arcade/data/units.ts (zero duplicate curriculum data)
   - Actual Motion Comics from src/arcade/data/comics.ts
   - Actual launchable games from src/arcade/games/meta.ts (zero fake routes)
   - Verified Language Skills, prerequisite edges, misconceptions, and Cross-Grade Learning Rivers
   - Hidden English discoveries from ./hiddenEnglishData.ts

   Provenance note:
   Prerequisite-graph structure inspired by Marble Skill Taxonomy (v1) · © Generative Spark, Inc.
   (https://withmarble.com · ODbL 1.0 / CC BY-SA 4.0). All Japanese MEXT / Let's Try / New Horizon
   curriculum placements below are original mappings grounded directly in Tsukuba English unit data. */

import { DATA, type Grade, type Unit } from '../data/units';
import { COMICS } from '../data/comics';
import { parseText } from '../lib/core';
import { GAME_META } from '../games/meta';
import { HIDDEN_DISCOVERIES, type HiddenDiscovery } from './hiddenEnglishData';

export type ProvenanceKind =
  | 'official_textbook'
  | 'pedagogical_inference'
  | 'suggested_progression'
  | 'unverified';

export const PROVENANCE_LABEL: Record<ProvenanceKind, { label: string; ja: string }> = {
  official_textbook: { label: 'Official textbook placement', ja: '教科書単元に基づく配置' },
  pedagogical_inference: { label: 'Pedagogical inference', ja: '教育的関連（推定）' },
  suggested_progression: { label: 'Suggested teaching progression', ja: '推奨される学習ステップ' },
  unverified: { label: 'Unmapped / needs review', ja: '未マッピング・要確認' },
};

export type CoverageStage = 'introduced' | 'practised' | 'revisited';

export interface SkillPlacement {
  gid: Grade['id'];
  uid: string;
  stage: CoverageStage;
  provenance: ProvenanceKind;
  evidence: string;
}

export interface SkillPrereqEdge {
  fromSkillId: string;
  toSkillId: string;
  provenance: ProvenanceKind;
  reason: string;
}

export type SkillStrand =
  | 'Nouns & Quantities'
  | 'Articles & Reference'
  | 'Questions & Requests'
  | 'Verbs & Collocations'
  | 'Discourse & Culture';

export interface SkillNode {
  id: string;
  name: string;
  ja: string;
  emoji: string;
  strand: SkillStrand;
  summary: string;
  misconceptions: string[];
  examples: string[];
  exceptions: string[];
  placements: SkillPlacement[];
  discoveryIds: string[];
}

export interface UnitActivityLink {
  gameId: string;
  name: string;
  emoji: string;
  route: string; // Real hash route e.g. "g3/u3/g3howmany"
  tab: string;
}

export interface UnitComicLink {
  id: string;
  title: string;
  route: string; // Launches Paper Peek Comic on the unit
}

export interface UniverseUnitNode {
  key: string; // e.g. "g3/u3"
  gid: Grade['id'];
  grade: Grade['grade'];
  uid: string;
  n: number | string;
  title: string;
  emoji: string;
  goal: string;
  wordCount: number;
  sentenceCount: number;
  sampleWords: string[];
  sampleSentences: string[];
  isReviewOrEmpty: boolean;
  skillIds: string[];
  discoveryIds: string[];
  activities: UnitActivityLink[];
  comics: UnitComicLink[];
}

export interface UniverseGradeNode {
  id: Grade['id'];
  grade: Grade['grade'];
  book: string;
  regionName: string;
  regionEmoji: string;
  color: string;
  units: UniverseUnitNode[];
  totalWords: number;
  totalSentences: number;
  mappedSkillCount: number;
  discoveryCount: number;
  unmappedUnitCount: number;
}

export interface LearningRiver {
  id: string;
  title: string;
  ja: string;
  strand: SkillStrand;
  description: string;
  provenance: ProvenanceKind;
  skillIds: string[];
  stops: Array<{ gid: Grade['id']; uid: string; label: string; stage: CoverageStage }>;
}

/* ==================== 12 VERIFIED CORE LANGUAGE SKILLS ==================== */
export const SKILLS: readonly SkillNode[] = [
  {
    id: 'skill-nouns-recognition',
    name: 'Recognising Everyday Nouns',
    ja: '身近な名詞を認識する',
    emoji: '🍎',
    strand: 'Nouns & Quantities',
    summary: 'Connecting spoken & written names to concrete objects: food, animals, shapes, and classroom items.',
    misconceptions: ['Confusing katakana loanword pronunciation with English noun sounds (e.g. banana, eraser).'],
    examples: ['apple, pencil, dog, circle, book'],
    exceptions: ['Some words look similar to katakana but shift meaning or pronunciation (e.g. smart, cider, orange).'],
    placements: [
      { gid: 'g3', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 1 U5 introduces fruits, sports & food nouns.' },
      { gid: 'g3', uid: 'u7', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 1 U7 names shapes & gifts.' },
      { gid: 'g3', uid: 'u8', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 1 U8 names everyday & classroom objects.' },
      { gid: 'g3', uid: 'u9', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 1 U9 names animals.' },
      { gid: 'g4', uid: 'u5', stage: 'revisited', provenance: 'official_textbook', evidence: 'Let’s Try 2 U5 revisits stationery nouns.' },
    ],
    discoveryIds: ['mystery-chicken'],
  },
  {
    id: 'skill-singular-plural',
    name: 'Singular & Plural Forms',
    ja: '単数形と複数形の区別',
    emoji: '🔢',
    strand: 'Nouns & Quantities',
    summary: 'Distinguishing one item from two or more using -s/-es endings and recognising zero-plural exceptions.',
    misconceptions: [
      'Using singular audio or form after numbers > 1 (e.g. "six ball", "five triangle").',
      'Assuming "fishes" or "kiwifruits" is always an error without checking species/regional context.',
    ],
    examples: ['one apple → six apples', 'one strawberry → four strawberries', 'one fish → three fish'],
    exceptions: ['Zero plurals: fish, sheep, deer, kiwifruit (NZ). Species plural: fishes.'],
    placements: [
      { gid: 'g3', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 1 U3 "How many?" pairs numbers 1–20 with plural nouns.' },
      { gid: 'g3', uid: 'u7', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 1 U7 counts shapes (circles, triangles, squares).' },
      { gid: 'g6', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 6 U6 discusses animal species & habitats.' },
      { gid: 'g7', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 1 U4 explores New Zealand (kiwifruit).' },
    ],
    discoveryIds: ['mystery-fish', 'mystery-kiwifruit'],
  },
  {
    id: 'skill-countability',
    name: 'Countable vs. Uncountable Nouns',
    ja: '可算名詞と不可算名詞',
    emoji: '🍞',
    strand: 'Nouns & Quantities',
    summary: 'Knowing which foods and materials are counted individually (apples) vs. measured as substances (bread, lettuce, chicken meat).',
    misconceptions: [
      'Saying "a bread" or "three lettuces" when meaning a slice of bread or three leaves.',
      'Not noticing that "chicken" (meat) and "a chicken" (bird) change meaning.',
    ],
    examples: ['some bread / two slices of bread', 'some lettuce / a head of lettuce', 'I like chicken vs. I have a chicken'],
    exceptions: ['Uncountable foods become countable when meaning varieties ("three Indian breads") or whole heads ("two lettuces").'],
    placements: [
      { gid: 'g4', uid: 'u7', stage: 'introduced', provenance: 'pedagogical_inference', evidence: 'Let’s Try 2 U7 builds salads/parfaits mixing countable & uncountable ingredients.' },
      { gid: 'g5', uid: 'u6', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 5 U6 "At a restaurant." orders dishes & drinks.' },
      { gid: 'g8', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 2 U2 "What is local food?" describes regional dishes.' },
    ],
    discoveryIds: ['mystery-lettuce', 'mystery-bread', 'mystery-chicken', 'mystery-kiwifruit'],
  },
  {
    id: 'skill-quantities-natural',
    name: 'Using Quantities Naturally in Context',
    ja: '場面に応じた自然な数量表現',
    emoji: '🧺',
    strand: 'Nouns & Quantities',
    summary: 'Choosing between numbers (1–20), "a/an", "some", and partitives ("a slice of", "a head of") in real communication.',
    misconceptions: ['Overusing "one" instead of unstressed "a/an" when the exact number is not being contrasted.'],
    examples: ['How many pencils? Twelve pencils!', 'I have a question. vs. I have one question.'],
    exceptions: ['Use "one" when contrasting with another number ("one sister, not two").'],
    placements: [
      { gid: 'g3', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 1 U3 counts 1–20 with "How many…?".' },
      { gid: 'g4', uid: 'u5', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 2 U5 uses "Do you have a pen?".' },
      { gid: 'g5', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 5 U6 orders meal quantities & prices.' },
    ],
    discoveryIds: ['mystery-one-vs-a', 'mystery-lettuce', 'mystery-bread'],
  },
  {
    id: 'skill-articles-basic',
    name: 'Articles: a / an / the / Zero Article',
    ja: '冠詞（a / an / the / 無冠詞）の働き',
    emoji: '🔍',
    strand: 'Articles & Reference',
    summary: 'Understanding how tiny determiners ("a", "the", "my", or nothing) completely reshape what a noun points to.',
    misconceptions: [
      'Treating articles as optional decoration rather than meaning-changers.',
      'Confusing "go to school" (studying) with "go to the school" (visiting the building).',
    ],
    examples: ['I go to school. vs. I go to the school.', 'I like chicken. vs. I have a chicken.'],
    exceptions: ['US "in the hospital" vs. UK "in hospital" for patients.'],
    placements: [
      { gid: 'g4', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 2 U5 introduces "a/an" with school supplies.' },
      { gid: 'g4', uid: 'u9', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 2 U9 practises zero-article routines ("go to school", "go to bed").' },
      { gid: 'g7', uid: 'u3', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 1 U3 "Our School" contrasts school routines & places.' },
    ],
    discoveryIds: ['mystery-hamburger', 'mystery-chicken', 'mystery-school', 'mystery-one-vs-a'],
  },
  {
    id: 'skill-generic-vs-specific',
    name: 'Generic vs. Specific Reference',
    ja: '一般論と特定のモノの使い分け',
    emoji: '🍔',
    strand: 'Articles & Reference',
    summary: 'Separating a general category ("Hamburgers are from America.") from one specific object ("My hamburger is hot!").',
    misconceptions: ['Using "my" or "this" when making a general cultural statement about a food or animal.'],
    examples: ['Hamburgers are from America.', 'Curry is from India.', 'My hamburger is from that shop!'],
    exceptions: ['Encyclopedic singular "The elephant is the largest land animal."'],
    placements: [
      { gid: 'g6', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', evidence: 'New Horizon 6 U5 "Where is it from?" talks about food & product origins.' },
      { gid: 'g8', uid: 'u2', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 2 U2 discusses local food traditions.' },
      { gid: 'g9', uid: 'u1', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 3 U1 explains Japanese pop culture generally.' },
    ],
    discoveryIds: ['mystery-hamburger', 'mystery-school'],
  },
  {
    id: 'skill-asking-questions',
    name: 'Asking Information Questions',
    ja: '情報をたずねる疑問文（How many / What / Where）',
    emoji: '❓',
    strand: 'Questions & Requests',
    summary: 'Forming clear WH- and quantity questions to get real information from a classmate.',
    misconceptions: ['Dropping the plural noun after "How many" or mixing up question words.'],
    examples: ['How many apples?', 'What do you like?', 'Where is it from?'],
    exceptions: ['"How many?" can stand alone when the object is already obvious in context.'],
    placements: [
      { gid: 'g3', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 1 U3 "How many?".' },
      { gid: 'g3', uid: 'u5', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 1 U5 "What do you like?".' },
      { gid: 'g4', uid: 'u4', stage: 'practised', provenance: 'official_textbook', evidence: 'Let’s Try 2 U4 "What time is it?".' },
      { gid: 'g6', uid: 'u5', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 6 U5 "Where is it from?".' },
      { gid: 'g7', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 1 U2 asks about teachers & people.' },
    ],
    discoveryIds: ['mystery-one-vs-a'],
  },
  {
    id: 'skill-can-ability-vs-request',
    name: 'Ability vs. Polite Requests (Can / Could)',
    ja: '能力（できる）と依頼（お願い）の Can / Could',
    emoji: '🪟',
    strand: 'Questions & Requests',
    summary: 'Understanding how "Can you…?" shifts from asking about physical ability to making an everyday polite request.',
    misconceptions: ['Responding literally ("Yes, I can.") to a request without acting, or using bare imperatives with teachers.'],
    examples: ['Can you play dodgeball? (ability)', 'Can you open the window? (request)', 'Could you help me? (polite request)'],
    exceptions: ['"Can you…?" can still test physical ability if an object is genuinely stuck or heavy.'],
    placements: [
      { gid: 'g5', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', evidence: 'New Horizon 5 U3 "Can you play dodgeball?" teaches ability.' },
      { gid: 'g8', uid: 'u4', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 2 U4 "Homestay" practises polite requests.' },
      { gid: 'g9', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 3 U4 "Help each other in a disaster" uses helpful requests.' },
    ],
    discoveryIds: ['mystery-requests', 'mystery-borrow-lend'],
  },
  {
    id: 'skill-collocations',
    name: 'Natural Verb-Noun Collocations',
    ja: '自然な動詞と名詞の組み合わせ（コロケーション）',
    emoji: '⚽',
    strand: 'Verbs & Collocations',
    summary: 'Pairing verbs naturally with activities and objects (play/go/do sports, borrow vs. lend, hear vs. listen to).',
    misconceptions: ['Translating 「〜をする」 as "play" for every sport ("play swimming", "play judo"), or writing "borrow me".'],
    examples: ['play soccer / go swimming / do judo', 'Can I borrow your pen?', 'listen to music'],
    exceptions: ['"go bowling" uses "go" even though it involves a ball.'],
    placements: [
      { gid: 'g3', uid: 'u5', stage: 'introduced', provenance: 'pedagogical_inference', evidence: 'Let’s Try 1 U5 introduces soccer, swimming, judo/sports.' },
      { gid: 'g5', uid: 'u3', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 5 U3 pairs verbs with sports & skills.' },
      { gid: 'g7', uid: 'u6', stage: 'revisited', provenance: 'pedagogical_inference', evidence: 'New Horizon 1 U6–U7 discusses shows, music, and watching/listening.' },
      { gid: 'g9', uid: 'u1', stage: 'revisited', provenance: 'pedagogical_inference', evidence: 'New Horizon 3 U1 discusses pop culture, anime, and music.' },
    ],
    discoveryIds: ['mystery-sports-verbs', 'mystery-borrow-lend', 'mystery-hear-vs-listen'],
  },
  {
    id: 'skill-verbs-time',
    name: 'Daily Routines, Weather & Time Expressions',
    ja: '日常・天気・時刻の表現（仮主語 It 含む）',
    emoji: '☀️',
    strand: 'Verbs & Collocations',
    summary: 'Using placeholder "It’s…" for weather and time, and describing daily schedules & past memories.',
    misconceptions: ['Translating 「今日は晴れ」 as "Today is sunny" instead of natural "It’s sunny today.", or "Now is 9:30."'],
    examples: ['It’s sunny today.', 'It’s 7:30.', 'I usually get up at 7 a.m.'],
    exceptions: ['"Today is a sunny day." works when focusing on the day itself.'],
    placements: [
      { gid: 'g4', uid: 'u2', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 2 U2 introduces weather expressions.' },
      { gid: 'g4', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 2 U4 "What time is it?" teaches telling time.' },
      { gid: 'g6', uid: 'u2', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 6 U2 "My Daily Schedule".' },
      { gid: 'g6', uid: 'u3', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 6 U3 "My Weekend" (past tense).' },
    ],
    discoveryIds: ['mystery-dummy-it'],
  },
  {
    id: 'skill-register-politeness',
    name: 'Politeness, Register & Telephone English',
    ja: '丁寧さ・場面の使い分けと電話英語',
    emoji: '📞',
    strand: 'Discourse & Culture',
    summary: 'Adjusting phrasing for friends vs. teachers vs. telephone calls ("This is…", "Speaking.", "Could you…?").',
    misconceptions: ['Using stiff/archaic "This is I." on the phone, or direct commands with adults.'],
    examples: ['Hello, this is Renjith.', 'Speaking!', 'Could you say that again, please?'],
    exceptions: ['British English frequently uses "It’s Renjith." and "Who is that?" on the phone.'],
    placements: [
      { gid: 'g5', uid: 'talk', stage: 'introduced', provenance: 'official_textbook', evidence: 'New Horizon 5 Talk Tools introduces polite classroom dialogue.' },
      { gid: 'g6', uid: 'talk', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 6 Talk Tools builds natural reactions.' },
      { gid: 'g8', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 2 U4 "What is important in a homestay?".' },
    ],
    discoveryIds: ['mystery-telephone', 'mystery-requests'],
  },
  {
    id: 'skill-everyday-dialogues',
    name: 'Real-World Interactive Communication',
    ja: '実生活でのやり取り・発表・文化交流',
    emoji: '🌍',
    strand: 'Discourse & Culture',
    summary: 'Combining vocabulary, questions, polite requests, and cultural awareness in shops, presentations, and global topics.',
    misconceptions: ['Memorizing isolated textbook lines without adapting to the partner’s actual response.'],
    examples: ['How many apples? Six apples, please! Here you are!', 'What does it mean to be a global citizen?'],
    exceptions: ['Real conversation allows short natural elliptical answers ("Six, please!", "Speaking.").'],
    placements: [
      { gid: 'g3', uid: 'u1', stage: 'introduced', provenance: 'official_textbook', evidence: 'Let’s Try 1 U1 "Hello!" greetings & self-introductions.' },
      { gid: 'g5', uid: 'u7', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 5 U7 "Welcome to Japan!".' },
      { gid: 'g7', uid: 'u1', stage: 'practised', provenance: 'official_textbook', evidence: 'New Horizon 1 U1 "Hello, Everyone!".' },
      { gid: 'g8', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 2 U6 "How can we make a good presentation?".' },
      { gid: 'g9', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', evidence: 'New Horizon 3 U6 "What does it mean to be a global citizen?".' },
    ],
    discoveryIds: ['mystery-telephone', 'mystery-hear-vs-listen', 'mystery-dummy-it'],
  },
];

/* ==================== VERIFIED PREREQUISITE EDGES ==================== */
export const SKILL_EDGES: readonly SkillPrereqEdge[] = [
  {
    fromSkillId: 'skill-nouns-recognition',
    toSkillId: 'skill-singular-plural',
    provenance: 'pedagogical_inference',
    reason: 'Learners identify concrete nouns before distinguishing singular vs. plural forms.',
  },
  {
    fromSkillId: 'skill-singular-plural',
    toSkillId: 'skill-countability',
    provenance: 'pedagogical_inference',
    reason: 'Understanding regular plurals prepares learners to notice uncountable food nouns.',
  },
  {
    fromSkillId: 'skill-countability',
    toSkillId: 'skill-quantities-natural',
    provenance: 'suggested_progression',
    reason: 'Countability determines whether learners choose numbers, "a/an", "some", or partitives.',
  },
  {
    fromSkillId: 'skill-nouns-recognition',
    toSkillId: 'skill-articles-basic',
    provenance: 'pedagogical_inference',
    reason: 'Basic noun familiarity supports noticing how "a/an/the" changes noun meaning.',
  },
  {
    fromSkillId: 'skill-articles-basic',
    toSkillId: 'skill-generic-vs-specific',
    provenance: 'suggested_progression',
    reason: 'Distinguishing "a/the/zero" unlocks general statements ("Hamburgers are…") vs. specific ones ("My hamburger…").',
  },
  {
    fromSkillId: 'skill-asking-questions',
    toSkillId: 'skill-can-ability-vs-request',
    provenance: 'pedagogical_inference',
    reason: 'Asking direct questions precedes recognizing indirect polite requests ("Can you open the window?").',
  },
  {
    fromSkillId: 'skill-can-ability-vs-request',
    toSkillId: 'skill-register-politeness',
    provenance: 'suggested_progression',
    reason: 'Indirect requests connect naturally to broader register & telephone politeness.',
  },
  {
    fromSkillId: 'skill-register-politeness',
    toSkillId: 'skill-everyday-dialogues',
    provenance: 'suggested_progression',
    reason: 'Register awareness supports authentic homestay, presentation, and global communication.',
  },
  {
    fromSkillId: 'skill-nouns-recognition',
    toSkillId: 'skill-collocations',
    provenance: 'pedagogical_inference',
    reason: 'Knowing sport/classroom nouns precedes pairing them with natural verbs (play/go/do, borrow/lend).',
  },
];

/* ==================== CROSS-GRADE LEARNING RIVERS ==================== */
export const LEARNING_RIVERS: readonly LearningRiver[] = [
  {
    id: 'river-quantities',
    title: 'The Quantity & Countability River',
    ja: 'かず・可算不可算・自然な数量の川',
    strand: 'Nouns & Quantities',
    description: 'Follows how counting 1–20 in Grade 3 grows into restaurant ordering (G5), species & global foods (G6–G8).',
    provenance: 'pedagogical_inference',
    skillIds: ['skill-nouns-recognition', 'skill-singular-plural', 'skill-countability', 'skill-quantities-natural'],
    stops: [
      { gid: 'g3', uid: 'u3', label: 'G3 U3: How many? (1–20)', stage: 'introduced' },
      { gid: 'g4', uid: 'u7', label: 'G4 U7: What do you want?', stage: 'practised' },
      { gid: 'g5', uid: 'u6', label: 'G5 U6: At a restaurant', stage: 'practised' },
      { gid: 'g7', uid: 'u4', label: 'G7 U4: New Zealand (kiwifruit)', stage: 'revisited' },
      { gid: 'g8', uid: 'u2', label: 'G8 U2: Local food', stage: 'revisited' },
    ],
  },
  {
    id: 'river-articles',
    title: 'The Invisible Articles River',
    ja: '冠詞（a / the / 無冠詞）の川',
    strand: 'Articles & Reference',
    description: 'Tracks how tiny determiners shift meaning from everyday items (G4) to food origins (G6) and school life (G7).',
    provenance: 'suggested_progression',
    skillIds: ['skill-articles-basic', 'skill-generic-vs-specific'],
    stops: [
      { gid: 'g4', uid: 'u5', label: 'G4 U5: Do you have a pen?', stage: 'introduced' },
      { gid: 'g4', uid: 'u9', label: 'G4 U9: go to school / bed', stage: 'practised' },
      { gid: 'g6', uid: 'u5', label: 'G6 U5: Where is it from?', stage: 'practised' },
      { gid: 'g7', uid: 'u3', label: 'G7 U3: Our School', stage: 'revisited' },
    ],
  },
  {
    id: 'river-politeness',
    title: 'The Requests & Real-World Communication River',
    ja: '質問・依頼・リアルな対話の川',
    strand: 'Questions & Requests',
    description: 'Connects simple questions (G3), "Can you…?" ability (G5), polite homestay requests (G8), and global dialogue (G9).',
    provenance: 'pedagogical_inference',
    skillIds: ['skill-asking-questions', 'skill-can-ability-vs-request', 'skill-register-politeness', 'skill-everyday-dialogues'],
    stops: [
      { gid: 'g3', uid: 'u1', label: 'G3 U1: Hello!', stage: 'introduced' },
      { gid: 'g5', uid: 'u3', label: 'G5 U3: Can you play…?', stage: 'introduced' },
      { gid: 'g8', uid: 'u4', label: 'G8 U4: Homestay requests', stage: 'practised' },
      { gid: 'g9', uid: 'u4', label: 'G9 U4: Helping in a disaster', stage: 'revisited' },
      { gid: 'g9', uid: 'u6', label: 'G9 U6: Global citizen', stage: 'revisited' },
    ],
  },
];

/* ==================== GRADE REGION STYLING ==================== */
const GRADE_REGIONS: Record<Grade['id'], { name: string; emoji: string; color: string }> = {
  g3: { name: 'Discovery Meadow', emoji: '🌱', color: '#42b86d' },
  g4: { name: 'Sunbeam Harbor', emoji: '☀️', color: '#ff9a3c' },
  g5: { name: 'Adventure Peak', emoji: '⛰️', color: '#3b82f6' },
  g6: { name: 'World Bridge Island', emoji: '🌍', color: '#8b5cf6' },
  g7: { name: 'Junior High Bay', emoji: '🧭', color: '#0ea5e9' },
  g8: { name: 'Horizon Ridge', emoji: '🚀', color: '#ec4899' },
  g9: { name: 'Global Summit', emoji: '🌟', color: '#f59e0b' },
};

/* ==================== REAL LAUNCHABLE ACTIVITIES PER UNIT ==================== */
const G3_UNIT_SPECIALS: Record<string, string[]> = {
  u3: ['g3howmany', 'g3listenfind', 'g3train', 'g3missingnum', 'g3qa'],
  u5: ['g3fruitmarket', 'g3listenfind', 'g3qa'],
  u7: ['g3shapes', 'g3listenfind'],
  u8: ['g3treasure', 'g3listenfind', 'g3qa'],
  u9: ['g3listenfind', 'g3qa'],
};

export function getLaunchableActivitiesForUnit(gid: Grade['id'], u: Unit, wordCount: number, sentenceCount: number): UnitActivityLink[] {
  if (u.review || wordCount === 0) return [];
  const metaMap = new Map(GAME_META.map((m) => [m.id, m]));
  const ids: string[] = [];

  if (gid === 'g3' && G3_UNIT_SPECIALS[u.id]) {
    ids.push(...G3_UNIT_SPECIALS[u.id]!);
  }
  // Real core unit games verified across all non-empty units
  ids.push('flash', 'listen', 'memory');
  if (sentenceCount > 0) ids.push('sent', 'readalong');
  if (gid === 'g5' && u.id === 'u6') ids.push('shop');
  if (gid === 'g5' || gid === 'g6' || gid === 'g7' || gid === 'g8' || gid === 'g9') {
    ids.push('zombie');
  }

  const seen = new Set<string>();
  const out: UnitActivityLink[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const m = metaMap.get(id);
    if (!m) continue;
    out.push({
      gameId: m.id,
      name: m.name,
      emoji: m.emoji,
      route: `${gid}/${u.id}/${m.id}`,
      tab: m.tab,
    });
  }
  return out;
}

/* ==================== BUILD COMPLETE UNIVERSE FROM LIVE DATA ==================== */
export interface LearningUniverseData {
  grades: UniverseGradeNode[];
  unitsByKey: Record<string, UniverseUnitNode>;
  skills: readonly SkillNode[];
  edges: readonly SkillPrereqEdge[];
  discoveries: readonly HiddenDiscovery[];
  rivers: readonly LearningRiver[];
  stats: {
    gradeCount: number;
    unitCount: number;
    wordCount: number;
    sentenceCount: number;
    skillCount: number;
    discoveryCount: number;
    comicCount: number;
    unmappedUnitCount: number;
  };
}

let cachedUniverse: LearningUniverseData | null = null;

export function buildLearningUniverse(): LearningUniverseData {
  if (cachedUniverse) return cachedUniverse;

  const unitsByKey: Record<string, UniverseUnitNode> = {};
  const grades: UniverseGradeNode[] = [];
  let totalWordsAll = 0;
  let totalSentsAll = 0;
  let totalUnitsAll = 0;
  let totalUnmapped = 0;

  for (const G of DATA) {
    const reg = GRADE_REGIONS[G.id];
    const gradeUnits: UniverseUnitNode[] = [];
    let gWords = 0;
    let gSents = 0;
    let gUnmapped = 0;
    const gSkillSet = new Set<string>();
    const gDiscSet = new Set<string>();

    for (const u of G.units) {
      const sets = parseText(u.text || '');
      const allWords = sets.flatMap((s) => s.items.map((it) => it.w));
      const wordCount = allWords.length;
      const sents = u.sents || [];
      const sentenceCount = sents.length;
      const key = `${G.id}/${u.id}`;

      const skillIds = SKILLS.filter((sk) => sk.placements.some((p) => p.gid === G.id && p.uid === u.id)).map((sk) => sk.id);
      const discoveryIds = HIDDEN_DISCOVERIES.filter((d) =>
        d.relatedUnits.some((ru) => ru.gid === G.id && ru.uid === u.id),
      ).map((d) => d.id);

      skillIds.forEach((s) => gSkillSet.add(s));
      discoveryIds.forEach((d) => gDiscSet.add(d));

      const unitComics: UnitComicLink[] = COMICS.filter(
        (c: { gid?: string; uid?: string }) => c.gid === G.id && (!c.uid || c.uid === u.id),
      )
        .slice(0, 3)
        .map((c: { id: string; title: string }) => ({
          id: c.id,
          title: c.title,
          route: `${G.id}/${u.id}`,
        }));

      const isReviewOrEmpty = Boolean(u.review || wordCount === 0);
      if (skillIds.length === 0) {
        gUnmapped += 1;
        totalUnmapped += 1;
      }

      const node: UniverseUnitNode = {
        key,
        gid: G.id,
        grade: G.grade,
        uid: u.id,
        n: u.n,
        title: u.title,
        emoji: u.emoji,
        goal: u.goal,
        wordCount,
        sentenceCount,
        sampleWords: allWords.slice(0, 10),
        sampleSentences: sents.slice(0, 4),
        isReviewOrEmpty,
        skillIds,
        discoveryIds,
        activities: getLaunchableActivitiesForUnit(G.id, u, wordCount, sentenceCount),
        comics: unitComics,
      };
      unitsByKey[key] = node;
      gradeUnits.push(node);
      gWords += wordCount;
      gSents += sentenceCount;
      totalUnitsAll += 1;
    }

    totalWordsAll += gWords;
    totalSentsAll += gSents;

    grades.push({
      id: G.id,
      grade: G.grade,
      book: G.book,
      regionName: reg.name,
      regionEmoji: reg.emoji,
      color: reg.color,
      units: gradeUnits,
      totalWords: gWords,
      totalSentences: gSents,
      mappedSkillCount: gSkillSet.size,
      discoveryCount: gDiscSet.size,
      unmappedUnitCount: gUnmapped,
    });
  }

  cachedUniverse = {
    grades,
    unitsByKey,
    skills: SKILLS,
    edges: SKILL_EDGES,
    discoveries: HIDDEN_DISCOVERIES,
    rivers: LEARNING_RIVERS,
    stats: {
      gradeCount: grades.length,
      unitCount: totalUnitsAll,
      wordCount: totalWordsAll,
      sentenceCount: totalSentsAll,
      skillCount: SKILLS.length,
      discoveryCount: HIDDEN_DISCOVERIES.length,
      comicCount: COMICS.length,
      unmappedUnitCount: totalUnmapped,
    },
  };
  return cachedUniverse;
}

export function getSkillById(id: string): SkillNode | undefined {
  return SKILLS.find((s) => s.id === id);
}

/** Validates that every skill placement, edge, river stop, and discovery link points to real existing entities. */
export function validateLearningGraph(): { ok: boolean; errors: string[] } {
  const u = buildLearningUniverse();
  const errors: string[] = [];
  const skillSet = new Set(u.skills.map((s) => s.id));
  const discSet = new Set(u.discoveries.map((d) => d.id));

  for (const sk of u.skills) {
    for (const p of sk.placements) {
      if (!u.unitsByKey[`${p.gid}/${p.uid}`]) {
        errors.push(`Skill ${sk.id} references unknown unit ${p.gid}/${p.uid}`);
      }
    }
    for (const did of sk.discoveryIds) {
      if (!discSet.has(did)) errors.push(`Skill ${sk.id} references unknown discovery ${did}`);
    }
  }
  for (const e of u.edges) {
    if (!skillSet.has(e.fromSkillId)) errors.push(`Edge references unknown fromSkill ${e.fromSkillId}`);
    if (!skillSet.has(e.toSkillId)) errors.push(`Edge references unknown toSkill ${e.toSkillId}`);
  }
  for (const d of u.discoveries) {
    for (const ru of d.relatedUnits) {
      if (!u.unitsByKey[`${ru.gid}/${ru.uid}`]) {
        errors.push(`Discovery ${d.id} references unknown unit ${ru.gid}/${ru.uid}`);
      }
    }
    for (const sid of d.relatedSkillIds) {
      if (!skillSet.has(sid)) errors.push(`Discovery ${d.id} references unknown skill ${sid}`);
    }
    for (const rdid of d.relatedDiscoveryIds) {
      if (!discSet.has(rdid)) errors.push(`Discovery ${d.id} references unknown related discovery ${rdid}`);
    }
  }
  for (const r of u.rivers) {
    for (const st of r.stops) {
      if (!u.unitsByKey[`${st.gid}/${st.uid}`]) {
        errors.push(`River ${r.id} references unknown stop ${st.gid}/${st.uid}`);
      }
    }
  }
  return { ok: errors.length === 0, errors };
}
