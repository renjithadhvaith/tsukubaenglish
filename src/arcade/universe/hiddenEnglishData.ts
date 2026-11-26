/* 🔬 English Under the Microscope (Hidden English) — Structured Discovery Knowledge Bank
   Uncovers the invisible logic of everyday English: articles, countability, plurals, register,
   pragmatics, collocations, regional variation, and context-dependent meaning.
   - Never reduces subtle English usage to a simplistic red cross / green tick.
   - Every entry carries explicit usageVerdict, source references, and reviewStatus. */

import { DRIVE_HIDDEN_DISCOVERIES } from './hiddenEnglishDriveDiscoveries';
import { PHONICS_DISCOVERIES_PART1 } from './hiddenEnglishPhonicsDiscoveries';
import { PHONICS_DISCOVERIES_PART2 } from './hiddenEnglishPhonicsDiscoveries2';
import { DRIVE_DEEP_DISCOVERIES } from './hiddenEnglishDriveDeepDiscoveries';
import { GRAMMAR_DISCOVERIES } from './hiddenEnglishGrammarDiscoveries';
import { GRAMMAR_DISCOVERIES_2 } from './hiddenEnglishGrammarDiscoveries2';
import { GRAMMAR_DISCOVERIES_3 } from './hiddenEnglishGrammarDiscoveries3';

export type UsageVerdict =
  | 'grammatically_incorrect'
  | 'grammatically_possible_unnatural'
  | 'correct_but_context_mismatch'
  | 'natural_and_appropriate'
  | 'regional_variation'
  | 'formal_vs_informal';

export const VERDICT_META: Record<
  UsageVerdict,
  { label: string; ja: string; tone: 'blue' | 'amber' | 'teal' | 'purple' | 'rose' | 'emerald' }
> = {
  grammatically_incorrect: { label: 'Grammatically incorrect', ja: '文法的に誤り', tone: 'rose' },
  grammatically_possible_unnatural: {
    label: 'Grammatically possible, but unusual in everyday English',
    ja: '文法的には可能だが日常では不自然',
    tone: 'amber',
  },
  correct_but_context_mismatch: {
    label: 'Grammatically fine, but changes meaning by context',
    ja: '文法的には正しいが場面で意味が変わる',
    tone: 'purple',
  },
  natural_and_appropriate: { label: 'Natural & appropriate', ja: '自然で適切', tone: 'emerald' },
  regional_variation: { label: 'Regional / dialect variation', ja: '地域・方言による違い', tone: 'teal' },
  formal_vs_informal: { label: 'Formal vs. informal register', ja: '丁寧さ・場面の使い分け', tone: 'blue' },
};

export type HiddenTheme =
  | 'Articles'
  | 'Countability'
  | 'Plurals & Exceptions'
  | 'Pronouns & Telephone'
  | 'Requests & Politeness'
  | 'Context & Pragmatics'
  | 'Collocations & Verbs'
  | 'Regional Variation'
  | 'Phonics & Sounds'
  | 'Onset & Rime'
  | 'Spelling Patterns'
  | 'Word Structure'
  | 'Pronunciation & Listening'
  /* 26 Nov 2026: grammar expansion #85–#108 */
  | 'Tense & Time'
  | 'Modals & Certainty'
  | 'Verb Patterns'
  | 'Comparison & Adjectives'
  | 'Passive & Doers'
  | 'Clauses & Questions'
  | 'Quantity & Time Words'
  /* 26 Nov 2026: junior-high expansion #109–#132 */
  | 'Conditionals & Wishes';

export type ChallengeKind =
  | 'compare_natural'
  | 'situation_choice'
  | 'predict_meaning'
  | 'exception_hunt'
  | 'telephone_roleplay'
  | 'spot_difference';

export type ReviewStatus = 'verified' | 'teacher_reviewed' | 'needs_linguistic_review';

export type ExplorerCategory =
  | 'Phonological Awareness'
  | 'Onset & Rime'
  | 'Consonant Workshop'
  | 'Vowel Lab'
  | 'Spelling & Syllables'
  | 'Pronunciation Mysteries'
  | 'Sound Secrets'
  | 'Strange English'
  | 'Hidden Grammar'
  | 'Word Secrets'
  | 'Everyday English'
  | 'Context Changes Everything'
  | 'Exceptions & Surprises';

export const EXPLORER_CATEGORIES: readonly ExplorerCategory[] = [
  'Phonological Awareness',
  'Onset & Rime',
  'Consonant Workshop',
  'Vowel Lab',
  'Spelling & Syllables',
  'Pronunciation Mysteries',
  'Sound Secrets',
  'Strange English',
  'Hidden Grammar',
  'Word Secrets',
  'Everyday English',
  'Context Changes Everything',
  'Exceptions & Surprises',
];

export interface VisualSoundPattern {
  label: string;
  tiles: Array<{
    text: string;
    role?: 'onset' | 'rime' | 'vowel' | 'consonant' | 'silent' | 'schwa' | 'stress';
  }>;
}

export type GradeLevelTag = 'Elementary' | 'Junior High' | 'Both';

export interface SourceProvenance {
  documentTitle: string;
  sectionHeading: string;
  origin: 'direct_from_document' | 'developed_from_observation';
  note: string;
}

export interface DiscoveryOption {
  id: string;
  label: string;
  isBest: boolean;
  verdictNote: string;
}

export interface HiddenDiscovery {
  id: string;
  number: number;
  title: string;
  jaTitle: string;
  emoji: string;
  theme: HiddenTheme;
  explorerCategory?: ExplorerCategory;
  gradeLevel?: GradeLevelTag;
  challengeKind: ChallengeKind;
  originalExpression: string;
  situation: string;
  mysteryQuestion: string;
  contextDescription: string;
  usageVerdict: UsageVerdict;
  clueHint: string;
  learnerExplanation: string;
  /** Simple visual explanation tailored for Elementary students (Grades 3–6) */
  elementaryExplanation?: string;
  /** Optional visual sound-box / segmentation illustration for phonics & sound-letter discoveries */
  visualPattern?: VisualSoundPattern;
  jaSummary: string;
  linguisticExplanation: string;
  naturalAlternatives: Array<{ phrase: string; note: string }>;
  whenOriginalIsCorrect: string[];
  exceptionsAndVariations: string[];
  /** Step 2: Think & Predict */
  thinkPrompt: string;
  thinkOptions: DiscoveryOption[];
  /** Step 5: Transfer check in a NEW context */
  transferPrompt: string;
  transferOptions: DiscoveryOption[];
  /** Step 6: Verified connections */
  relatedDiscoveryIds: string[];
  relatedSkillIds: string[];
  relatedUnits: Array<{ gid: string; uid: string; reason: string }>;
  /** Provenance & Review */
  sources: string[];
  /** Optional Google Drive teacher-document research provenance (kept separate from linguistic authority) */
  sourceProvenance?: SourceProvenance;
  reviewStatus: ReviewStatus;
  classroomPrompt: string;
}

const CORE_HIDDEN_DISCOVERIES: readonly HiddenDiscovery[] = [
  /* ==================== MYSTERY 1: THE HAMBURGER ==================== */
  {
    id: 'mystery-hamburger',
    number: 1,
    title: 'The Hamburger Mystery',
    jaTitle: '「私のハンバーガーはアメリカ出身？」のなぞ',
    emoji: '🍔',
    theme: 'Articles',
    challengeKind: 'predict_meaning',
    originalExpression: 'My hamburger is from America.',
    situation: 'A student wants to explain where hamburgers come from as a food culture.',
    mysteryQuestion: 'Is "My hamburger is from America." wrong — or does it just mean something unexpected?',
    contextDescription:
      'In Grade 6 "Where is it from?", students talk about where foods and products originate. Using "my" points to one specific burger on your plate, not the food in general.',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Look at the first word: "My". Does "my hamburger" mean ALL hamburgers in the world, or one burger in your hand?',
    learnerExplanation:
      '"My hamburger is from America." is NOT a grammar mistake! It sounds like the specific burger you are holding right now was shipped from America. To talk about hamburgers as a food in general, English uses the plural without "my": "Hamburgers are from America."',
    jaSummary:
      '文法ミスではありません！ただ「My」をつけると「今持っているこの1個のバーガー」という意味になります。料理全般の出身を言うときは「Hamburgers are from America.」が自然です。',
    linguisticExplanation:
      'Possessive determiners ("my", "this") create specific definite reference to a single token. Generic reference for countable food items in English normally uses the bare plural ("Hamburgers are…") or, in encyclopedic register, "the hamburger" ("The hamburger became popular in the US"). Note also that historically the hamburger has German (Hamburg) roots and US popularization.',
    naturalAlternatives: [
      { phrase: 'Hamburgers are from America.', note: 'Natural classroom generic statement about the food.' },
      { phrase: 'The hamburger became popular in America.', note: 'Slightly more encyclopedic / historical.' },
      { phrase: 'This hamburger is from an American restaurant.', note: 'Natural when talking about one specific burger.' },
    ],
    whenOriginalIsCorrect: [
      'You are eating an imported frozen burger or a burger from an American shop and joking about it: "My hamburger is from America!"',
      'In a menu-origin activity where each student builds a tray of items from different countries ("My hamburger is from America, and my curry is from India.").',
    ],
    exceptionsAndVariations: [
      'For uncountable foods, use the bare singular instead of plural: "Curry is from India." / "Sushi is from Japan."',
    ],
    thinkPrompt: 'What picture pops into a native speaker’s head when you say "My hamburger is from America."?',
    thinkOptions: [
      {
        id: 'a',
        label: 'One specific hamburger in your hand was brought from America.',
        isBest: true,
        verdictNote: 'Spot on! "My" zooms in on one specific burger, not the whole food category.',
      },
      {
        id: 'b',
        label: 'The sentence is completely broken English and can never be used.',
        isBest: false,
        verdictNote: 'Careful! The grammar is 100% valid — it just means a specific burger rather than hamburgers in general.',
      },
      {
        id: 'c',
        label: 'All hamburgers in the world come from America.',
        isBest: false,
        verdictNote: 'For a general fact about all hamburgers, drop "My" and use the plural: "Hamburgers are from America."',
      },
    ],
    transferPrompt: 'You want to tell a friend that tacos (in general) come from Mexico. Which sounds most natural?',
    transferOptions: [
      { id: 't1', label: 'Tacos are from Mexico.', isBest: true, verdictNote: 'Natural! Bare plural expresses a general fact.' },
      { id: 't2', label: 'My taco is from Mexico.', isBest: false, verdictNote: 'That points to one specific taco on your plate.' },
      { id: 't3', label: 'A taco is from Mexico.', isBest: false, verdictNote: 'Unusual for food origin unless defining a single example.' },
    ],
    relatedDiscoveryIds: ['mystery-chicken', 'mystery-bread', 'mystery-school'],
    relatedSkillIds: ['skill-articles-basic', 'skill-generic-vs-specific'],
    relatedUnits: [
      { gid: 'g6', uid: 'u5', reason: 'Grade 6 Unit 5 "Where is it from?" directly teaches food & item origins.' },
      { gid: 'g6', uid: 'u4', reason: 'Grade 6 Unit 4 "Let’s see the world." uses generic plurals ("You can eat big hamburgers in America.").' },
      { gid: 'g8', uid: 'u2', reason: 'Grade 8 Unit 2 "What is local food?" contrasts general regional dishes with specific meals.' },
      { gid: 'g3', uid: 'u5', reason: 'Grade 3 Unit 5 introduces food & fruit preferences generically.' },
    ],
    sources: ['Cambridge Dictionary (Determiners & generic reference)', 'Oxford Learner’s Dictionary (my / generic plural)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Hold up a picture of one burger vs. a tray of burgers. Ask the class: "Which one is MY hamburger, and which one is HAMBURGERS?"',
  },

  /* ==================== MYSTERY 2: LETTUCE ==================== */
  {
    id: 'mystery-lettuce',
    number: 2,
    title: 'Why Not "Three Lettuces" for Leaves?',
    jaTitle: 'レタスを数えるときのふしぎ',
    emoji: '🥬',
    theme: 'Countability',
    challengeKind: 'compare_natural',
    originalExpression: 'I want three lettuces in my sandwich.',
    situation: 'A student is ordering a sandwich and wants three leaves of lettuce inside.',
    mysteryQuestion: 'Why do we say "some lettuce" or "three leaves of lettuce" instead of "three lettuces" for a sandwich?',
    contextDescription:
      'In English, leafy vegetables eaten in pieces (lettuce, cabbage, spinach) are usually uncountable as food, so we use partitives ("a leaf of", "a head of") when counting.',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Think about the difference between a WHOLE round lettuce at the supermarket and a single leaf in a sandwich!',
    learnerExplanation:
      'As a food ingredient, "lettuce" is uncountable: "some lettuce", "a little lettuce". If you say "three lettuces", it sounds like THREE WHOLE HEADS of lettuce — way too big for a sandwich! For sandwich pieces, say "three leaves of lettuce" or just "some lettuce".',
    jaSummary:
      '食材としての lettuce は不可算名詞なので「some lettuce」と言います。「three lettuces」と言うと丸ごと3玉の意味になりやすいので、葉を数えるときは「three leaves of lettuce」と言います。',
    linguisticExplanation:
      'Many culinary nouns shift between mass (uncountable substance: "some lettuce") and count (whole botanical unit or variety: "two lettuces"). Without a partitive ("leaf of", "head of"), plural "lettuces" defaults to whole heads or distinct cultivars.',
    naturalAlternatives: [
      { phrase: 'Some lettuce, please.', note: 'Most natural everyday sandwich request.' },
      { phrase: 'Three leaves of lettuce.', note: 'Clear when counting individual leaves.' },
      { phrase: 'A head of lettuce.', note: 'Standard shopping unit for one whole lettuce.' },
    ],
    whenOriginalIsCorrect: [
      'At a farm stand or supermarket checkout: "We bought three lettuces for the school salad." (= three whole heads).',
      'In gardening or cooking shows comparing varieties: "These three lettuces grow well in spring." (= three types of lettuce).',
    ],
    exceptionsAndVariations: [
      'In British English, "two lettuces" for whole heads at a greengrocer is quite common; in American English, "two heads of lettuce" is more frequent.',
    ],
    thinkPrompt: 'You ask a sandwich shop: "Can I have three lettuces?" What might the shopkeeper imagine?',
    thinkOptions: [
      { id: 'a', label: 'Three whole round heads of lettuce!', isBest: true, verdictNote: 'Exactly! Countable "lettuces" usually means whole heads (or varieties), not single leaves.' },
      { id: 'b', label: 'Three tiny chopped pieces of lettuce.', isBest: false, verdictNote: 'For pieces or leaves, English uses "some lettuce" or "three leaves of lettuce".' },
    ],
    transferPrompt: 'You are making soup and want to buy one whole cabbage at the store. Which is most natural?',
    transferOptions: [
      { id: 't1', label: 'a head of cabbage', isBest: true, verdictNote: 'Natural! Just like "a head of lettuce".' },
      { id: 't2', label: 'a slice of cabbage', isBest: false, verdictNote: 'Slices are for bread, pizza, or cake, not a whole cabbage.' },
    ],
    relatedDiscoveryIds: ['mystery-bread', 'mystery-chicken', 'mystery-kiwifruit'],
    relatedSkillIds: ['skill-countability', 'skill-quantities-natural'],
    relatedUnits: [
      { gid: 'g5', uid: 'u6', reason: 'Grade 5 Unit 6 "At a restaurant." practises ordering countable & uncountable dishes.' },
      { gid: 'g4', uid: 'u7', reason: 'Grade 4 Unit 7 "What do you want?" builds salads/parfaits with countable & uncountable ingredients.' },
      { gid: 'g6', uid: 'u5', reason: 'Grade 6 Unit 5 "Where is it from?" covers vegetables & ingredients (cabbage, broccoli, corn).' },
    ],
    sources: ['Cambridge Dictionary (lettuce: U or C)', 'Merriam-Webster (lettuce)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Draw a giant sandwich with 3 whole heads of lettuce! Ask students: "How do we ask for just 3 leaves?"',
  },

  /* ==================== MYSTERY 3: KIWIFRUIT ==================== */
  {
    id: 'mystery-kiwifruit',
    number: 3,
    title: 'One Kiwifruit, Two Kiwifruit… or Kiwifruits?',
    jaTitle: 'キウイフルーツの複数形はどっち？',
    emoji: '🥝',
    theme: 'Regional Variation',
    challengeKind: 'exception_hunt',
    originalExpression: 'I bought two kiwifruit.',
    situation: 'A New Zealand friend says "two kiwifruit", while a classmate writes "two kiwifruits" or "two kiwis".',
    mysteryQuestion: 'Why is there no "-s" in "two kiwifruit", and is "kiwifruits" wrong?',
    contextDescription:
      'Grade 7 Unit 4 visits New Zealand, where "kiwifruit" is the everyday name — and its plural often stays unchanged, just like "fruit"!',
    usageVerdict: 'regional_variation',
    clueHint: 'Look at the second half of the word: kiwi + FRUIT. How do we usually use the word "fruit"?',
    learnerExplanation:
      'In New Zealand and Australia, "kiwifruit" usually has the same singular and plural form: "one kiwifruit, two kiwifruit" (and "kiwi" means the bird or a New Zealander!). In American English, people often say "two kiwis" or "two kiwifruits" — all of these are understood, depending on region.',
    jaSummary:
      'ニュージーランドでは「one kiwifruit / two kiwifruit」と単複同形が一般的です（kiwi だけだと鳥やNZ人の意味になるため）。アメリカでは「two kiwis」や「kiwifruits」も使われます。',
    linguisticExplanation:
      'Compounds ending in "-fruit" ("grapefruit", "kiwifruit", "passionfruit") frequently take zero plural (invariable plural) in Commonwealth and NZ English, while "-s" plurals ("kiwifruits", "grapefruits") also occur, especially when counting individual pieces or referring to varieties.',
    naturalAlternatives: [
      { phrase: 'two kiwifruit', note: 'Standard in New Zealand & Australian English (also widely accepted internationally).' },
      { phrase: 'two kiwis', note: 'Very common in everyday American English (careful in NZ: "kiwi" = the bird/person!).' },
      { phrase: 'two kiwifruits', note: 'Also grammatical, especially when counting individual fruits or comparing varieties.' },
    ],
    whenOriginalIsCorrect: [
      'Everyday English in New Zealand, Australia, UK, and international contexts: "I ate two kiwifruit for breakfast."',
    ],
    exceptionsAndVariations: [
      'Similar pattern: "one grapefruit / two grapefruit" (or "two grapefruits").',
      'In New Zealand, saying "I ate a kiwi!" gets a big laugh because a kiwi is their national bird!',
    ],
    thinkPrompt: 'Why do New Zealanders usually say "kiwifruit" instead of just "kiwi" when talking about the fruit?',
    thinkOptions: [
      { id: 'a', label: 'Because "kiwi" means the bird (or a New Zealander)!', isBest: true, verdictNote: 'Yes! Saying "I ate two kiwis" in New Zealand sounds funny!' },
      { id: 'b', label: 'Because English never allows adding "-s" to fruit names.', isBest: false, verdictNote: 'Most fruits take "-s" (apples, bananas), but "-fruit" compounds often keep zero plural.' },
    ],
    transferPrompt: 'Which sentence is standard in New Zealand English?',
    transferOptions: [
      { id: 't1', label: 'We picked five kiwifruit from the garden.', isBest: true, verdictNote: 'Natural NZ English with zero plural!' },
      { id: 't2', label: 'We picked five kiwis from the garden.', isBest: false, verdictNote: 'Common in the US, but in NZ it sounds like picking birds!' },
    ],
    relatedDiscoveryIds: ['mystery-fish', 'mystery-lettuce'],
    relatedSkillIds: ['skill-singular-plural', 'skill-countability'],
    relatedUnits: [
      { gid: 'g7', uid: 'u4', reason: 'Grade 7 Unit 4 "Friends in New Zealand" explores New Zealand culture & plural quantities.' },
      { gid: 'g6', uid: 'u5', reason: 'Grade 6 Unit 5 "Where is it from?" discusses fruit & products from New Zealand.' },
      { gid: 'g3', uid: 'u5', reason: 'Grade 3 Unit 5 introduces fruit vocabulary.' },
    ],
    sources: ['Oxford Learner’s Dictionary (kiwifruit)', 'Cambridge Dictionary (kiwifruit: plural kiwifruit or kiwifruits)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Ask the class: "If you visit New Zealand and say I like eating kiwis, why might your host look surprised?"',
  },

  /* ==================== MYSTERY 4: TELEPHONE ENGLISH ==================== */
  {
    id: 'mystery-telephone',
    number: 4,
    title: 'Telephone English: "This is Renjith."',
    jaTitle: '電話で「This is …」と言うのはなぜ？',
    emoji: '📞',
    theme: 'Pronouns & Telephone',
    challengeKind: 'telephone_roleplay',
    originalExpression: 'This is Renjith.',
    situation: 'Someone calls your phone and asks, "Hello, may I speak to Renjith?"',
    mysteryQuestion: 'Why do people say "This is Renjith." on the phone, and how does it compare to "Speaking.", "I’m Renjith.", "This is me.", and "This is I."?',
    contextDescription:
      'On the telephone, listeners cannot see your face. English uses "This is…" (pointing to the voice on the line) or "Speaking." rather than face-to-face introductions.',
    usageVerdict: 'formal_vs_informal',
    clueHint: 'On a phone call, you are introducing the VOICE on the line — and politeness/formality changes which phrase feels right!',
    learnerExplanation:
      '• "This is Renjith." — The clearest, most natural all-purpose American English way to introduce yourself on the phone.\n• "Speaking." — Short, polite, and very natural when someone just asked "May I speak to Renjith?"\n• "I’m Renjith." — Normal face-to-face, and sometimes heard in casual calls, though "This is…" is much more idiomatic on the phone.\n• "This is me." — Informal/playful with close friends or family when they didn’t recognize your voice.\n• "This is I." — Very old-fashioned / stiff textbook phrasing; almost nobody uses it in modern everyday calls.',
    jaSummary:
      '電話では「This is Renjith.」や「Speaking.（私です）」が現代の自然な表現です。「This is I.」は古風で硬すぎるため、今の日常会話ではほぼ使いません。',
    linguisticExplanation:
      'Demonstrative "this" on the telephone identifies the caller’s voice/presence at the near end of the line (mirroring "Who is this?" / BrE "Who is that?"). Prescriptive "This is I" follows Latinate predicate-nominative rules and sounds archaic in contemporary spoken English; "Speaking" is an elliptical response meaning "[This is Renjith] speaking."',
    naturalAlternatives: [
      { phrase: 'Hello, this is Renjith.', note: 'Natural, polite, standard American telephone English.' },
      { phrase: 'Speaking!', note: 'Very natural reply to "May I speak to Renjith?"' },
      { phrase: 'Hi, it’s Renjith.', note: 'Warm & natural with friends, family, or colleagues (common in both US & UK).' },
    ],
    whenOriginalIsCorrect: [
      'Calling a school, office, friend, or answering a call: "Hello, this is Renjith." is natural and appropriate in almost every modern context.',
    ],
    exceptionsAndVariations: [
      'In British English, "It’s Renjith" and "Who is that?" are especially common alongside "This is Renjith."',
      'On modern mobile phones with caller ID, casual openings like "Hi, it’s Renjith." or "Hey, it’s me!" are completely natural with friends and family.',
      'Never force students to memorize "This is I" as everyday spoken English — explain it only as an old formal/literary form.',
    ],
    thinkPrompt: 'Your phone rings and a polite caller asks: "Hello, may I speak to Ken?" Which TWO replies sound most natural today?',
    thinkOptions: [
      { id: 'a', label: '"Speaking." or "This is Ken."', isBest: true, verdictNote: 'Both are completely natural modern English!' },
      { id: 'b', label: '"This is I."', isBest: false, verdictNote: 'Grammatically archaic/stiff — almost never used in real modern phone calls.' },
      { id: 'c', label: '"I am Ken’s voice."', isBest: false, verdictNote: 'Literal, not idiomatic telephone English.' },
    ],
    transferPrompt: 'You call your friend Yuki. Yuki’s mom answers. How do you introduce yourself naturally?',
    transferOptions: [
      { id: 't1', label: 'Hello, this is Mia. May I speak to Yuki?', isBest: true, verdictNote: 'Polite, clear, and completely natural!' },
      { id: 't2', label: 'Hello, this is I, Mia.', isBest: false, verdictNote: 'Too stiff/old-fashioned for a real phone call.' },
    ],
    relatedDiscoveryIds: ['mystery-requests', 'mystery-one-vs-a'],
    relatedSkillIds: ['skill-register-politeness', 'skill-everyday-dialogues', 'skill-pronouns-reference'],
    relatedUnits: [
      { gid: 'g5', uid: 'talk', reason: 'Grade 5 Talk Tools practises polite classroom & everyday conversation starters.' },
      { gid: 'g6', uid: 'talk', reason: 'Grade 6 Talk Tools expands natural conversational reactions & register.' },
      { gid: 'g5', uid: 'u4', reason: 'Grade 5 Unit 4 "Who is this?" contrasts face-to-face "This is…" with telephone "This is…".' },
      { gid: 'g8', uid: 'u4', reason: 'Grade 8 Unit 4 "Homestay" practises polite real-world communication.' },
    ],
    sources: ['Cambridge Dictionary (Telephoning: This is… / Speaking)', 'Merriam-Webster (Usage note on "It is I" vs. modern telephone English)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Role-play a quick 2-line phone call in pairs! Student A calls, Student B answers with "This is…" or "Speaking."',
  },

  /* ==================== MYSTERY 5: FISH ==================== */
  {
    id: 'mystery-fish',
    number: 5,
    title: 'Two Fish… or Two Fishes?',
    jaTitle: 'fish と fishes のちがいは？',
    emoji: '🐟',
    theme: 'Plurals & Exceptions',
    challengeKind: 'spot_difference',
    originalExpression: 'I saw three fish. / Scientists study many fishes.',
    situation: 'A student notices "five fish" in a storybook, then sees "fishes of the coral reef" at an aquarium.',
    mysteryQuestion: 'Why is the plural normally "fish", and when do people actually say "fishes"?',
    contextDescription:
      'Many learners are told "fishes is always wrong!" — but aquariums and marine biologists use "fishes" all the time. Why?',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Imagine 5 identical goldfish in a bowl vs. a shark, a clownfish, and a tuna swimming together!',
    learnerExplanation:
      'In everyday English, "fish" is used for both singular and plural: "one fish, five fish". However, "fishes" IS real English — it usually means DIFFERENT SPECIES (kinds) of fish, like in an aquarium sign: "Fishes of Japan"!',
    jaSummary:
      'ふつうは単複同形で「five fish」と言いますが、水族館や図鑑などで「さまざまな種類の魚」を指すときは「fishes」も正しく使われます！',
    linguisticExplanation:
      '"Fish" takes a zero plural for multiple individuals ("three fish"). The regular plural "fishes" is standard in biology, ecology, and taxonomy to denote multiple distinct species, and also appears in older/idiomatic expressions ("sleeping with the fishes", "loaves and fishes").',
    naturalAlternatives: [
      { phrase: 'I have three pet fish.', note: 'Everyday plural for individual fish.' },
      { phrase: 'The aquarium has hundreds of tropical fishes.', note: 'Natural when emphasizing many different species.' },
    ],
    whenOriginalIsCorrect: [
      'Everyday counting: "We caught four fish at the lake."',
      'Scientific/species context: "The reef is home to over 200 fishes." (= 200 species of fish).',
    ],
    exceptionsAndVariations: [
      'Other zero-plural animals: "one sheep / two sheep", "one deer / two deer" (these do NOT normally add -s even for species).',
    ],
    thinkPrompt: 'You visit an aquarium exhibit showing clownfish, sharks, rays, and seahorses. Why does the sign say "Fishes of the Pacific"?',
    thinkOptions: [
      { id: 'a', label: 'Because it is talking about many different SPECIES (kinds) of fish!', isBest: true, verdictNote: 'Exactly! "Fishes" highlights multiple species.' },
      { id: 'b', label: 'Because the aquarium made a spelling mistake.', isBest: false, verdictNote: 'No mistake — marine biologists use "fishes" for multiple species.' },
    ],
    transferPrompt: 'You are counting 4 goldfish in your classroom tank. Which is more natural?',
    transferOptions: [
      { id: 't1', label: 'There are four fish in the tank.', isBest: true, verdictNote: 'Natural everyday plural!' },
      { id: 't2', label: 'There are four fishes in the tank.', isBest: false, verdictNote: 'Unusual for 4 fish of the same kind in everyday speech.' },
    ],
    relatedDiscoveryIds: ['mystery-kiwifruit', 'mystery-chicken'],
    relatedSkillIds: ['skill-singular-plural', 'skill-nouns-recognition'],
    relatedUnits: [
      { gid: 'g3', uid: 'u3', reason: 'Grade 3 Unit 3 practises counting animals and objects 1–20.' },
      { gid: 'g3', uid: 'u9', reason: 'Grade 3 Unit 9 "Who are you?" introduces animal vocabulary including fish.' },
      { gid: 'g6', uid: 'u6', reason: 'Grade 6 Unit 6 "Save the animals." discusses wildlife & species.' },
      { gid: 'g9', uid: 'u3', reason: 'Grade 9 Unit 3 "How can we save animals?" discusses marine wildlife & endangered species.' },
    ],
    sources: ['Oxford Learner’s Dictionary (fish: plural fish or fishes)', 'Merriam-Webster (fish vs. fishes)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Show 3 goldfish vs. 1 shark + 1 clownfish + 1 tuna. Ask: "Which picture fits FISH, and which one fits FISHES?"',
  },

  /* ==================== MYSTERY 6: BREAD ==================== */
  {
    id: 'mystery-bread',
    number: 6,
    title: 'Why Not "Two Breads" for Breakfast?',
    jaTitle: 'パンを「a bread」と言わない理由',
    emoji: '🍞',
    theme: 'Countability',
    challengeKind: 'compare_natural',
    originalExpression: 'I ate a bread for breakfast.',
    situation: 'A student wants to say they ate toast or a piece of bread this morning.',
    mysteryQuestion: 'Why do we say "some bread" or "two slices of bread" instead of "a bread" — and when CAN you say "a bread"?',
    contextDescription:
      'In Japanese, 「パンを1個」 can mean one bun or roll, so students often translate it as "a bread". In English, bread is treated as an uncountable food substance.',
    usageVerdict: 'grammatically_possible_unnatural',
    clueHint: 'Bread can be cut into any size — so English treats "bread" like water or rice, unless you name the shape (slice, loaf, roll) or a TYPE of bread!',
    learnerExplanation:
      'For breakfast, say "some bread", "a slice of bread", "a piece of toast", or "a roll/bun". Saying "I ate a bread" sounds unnatural in everyday English — EXCEPT when "a bread" means a TYPE/STYLE of bread (like "Naan is a delicious Indian bread!").',
    jaSummary:
      '朝食のパンは「some bread」や「a slice of bread」「a roll」と言います。ただし「種類」を指すときは「Naan is a traditional bread.」のように a bread も自然に使えます。',
    linguisticExplanation:
      '"Bread" is prototypically a mass noun requiring measure/partitive classifiers ("a loaf of bread", "two slices of bread", "a piece of bread"). Countable usage ("a bread", "artisan breads") arises via type-coercion meaning "a kind/variety of bread".',
    naturalAlternatives: [
      { phrase: 'I ate some bread for breakfast.', note: 'Simple, natural everyday English.' },
      { phrase: 'I had two slices of bread.', note: 'Clear when counting sliced bread.' },
      { phrase: 'We bought a loaf of bread.', note: 'Standard for one whole uncut or bagged loaf.' },
    ],
    whenOriginalIsCorrect: [
      'Talking about a TYPE of bread: "Focaccia is a bread from Italy." / "This bakery sells ten different breads."',
    ],
    exceptionsAndVariations: [
      'Individual Japanese bakery items (melon-pan, an-pan) are best called "a sweet bun", "a roll", or by name ("a melon bread bun").',
    ],
    thinkPrompt: 'You had two pieces of sliced toast this morning. Which sentence sounds most natural?',
    thinkOptions: [
      { id: 'a', label: 'I had two slices of bread for breakfast.', isBest: true, verdictNote: 'Natural and clear!' },
      { id: 'b', label: 'I had two breads for breakfast.', isBest: false, verdictNote: '"Two breads" sounds like two different varieties of bread at a bakery.' },
    ],
    transferPrompt: 'Which sentence uses "a bread" in a genuinely natural English way?',
    transferOptions: [
      { id: 't1', label: 'Naan is a flatbread from South Asia.', isBest: true, verdictNote: 'Yes! Talking about a TYPE of bread makes countable "a … bread" completely natural.' },
      { id: 't2', label: 'Please pass me a bread.', isBest: false, verdictNote: 'At the dinner table, say "some bread", "a slice of bread", or "a roll".' },
    ],
    relatedDiscoveryIds: ['mystery-lettuce', 'mystery-chicken', 'mystery-hamburger'],
    relatedSkillIds: ['skill-countability', 'skill-quantities-natural'],
    relatedUnits: [
      { gid: 'g4', uid: 'u7', reason: 'Grade 4 Unit 7 "What do you want?" orders countable & uncountable food items.' },
      { gid: 'g5', uid: 'u6', reason: 'Grade 5 Unit 6 practises ordering food & meals including bread.' },
      { gid: 'g8', uid: 'u2', reason: 'Grade 8 Unit 2 "What is local food?" describes traditional foods & regional breads.' },
    ],
    sources: ['Cambridge Dictionary (bread: U; C for types)', 'Oxford Learner’s Dictionary (bread)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Compare a bakery menu ("5 artisan breads") with a breakfast plate ("2 slices of bread"). Ask students what changed!',
  },

  /* ==================== MYSTERY 7: CHICKEN ==================== */
  {
    id: 'mystery-chicken',
    number: 7,
    title: 'Chicken vs. A Chicken!',
    jaTitle: '「chicken」と「a chicken」で意味が大変身！',
    emoji: '🐔',
    theme: 'Articles',
    challengeKind: 'spot_difference',
    originalExpression: 'I like chicken. / I have a chicken. / I ate a chicken.',
    situation: 'Adding one tiny letter — "a" — turns a dinner dish into a whole living bird!',
    mysteryQuestion: 'How does the tiny article "a" completely change the picture in these three sentences?',
    contextDescription:
      'Many animal/food pairs in English (chicken, fish, turkey, duck) use NO article for the food (uncountable) and "a/an" for the whole animal (countable).',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'No "a" = food on your plate. With "a" = one whole bird!',
    learnerExplanation:
      '• "I like chicken." = I like chicken meat as food.\n• "I have a chicken." = I keep one pet/farm bird!\n• "I ate a chicken." = Grammatically fine, but it sounds like you ate ONE ENTIRE WHOLE BIRD by yourself — impressive (or hilarious)! Normally we say "I ate some chicken."',
    jaSummary:
      'a をつけない「chicken」は食材（鶏肉）、a をつける「a chicken」は丸ごと1羽のニワトリ！だから「I ate a chicken.」は1羽まるごと食べた感じになります。',
    linguisticExplanation:
      'This is classic "universal grinder" polysemy in English: countable animal nouns ("a chicken", "a duck", "a lamb") convert to uncountable mass nouns ("chicken", "duck", "lamb") when denoting meat/food.',
    naturalAlternatives: [
      { phrase: 'I ate some chicken for dinner.', note: 'Natural for eating chicken meat.' },
      { phrase: 'I like chickens.', note: 'Natural if you mean you like the cute animals!' },
    ],
    whenOriginalIsCorrect: [
      '"I ate a whole roast chicken with my family!" — completely natural when you really mean one whole bird.',
      '"I have a chicken in my backyard." — completely natural for a pet/farm animal.',
    ],
    exceptionsAndVariations: [
      'Some animals have separate meat words from French/English history: cow → beef, pig → pork, deer → venison.',
    ],
    thinkPrompt: 'You love cute farm birds (NOT eating them!). Which sentence should you say?',
    thinkOptions: [
      { id: 'a', label: 'I like chickens!', isBest: true, verdictNote: 'Yes! Plural "chickens" means the animals.' },
      { id: 'b', label: 'I like chicken!', isBest: false, verdictNote: 'Careful — without "-s", people hear "I like eating chicken meat!"' },
    ],
    transferPrompt: 'You are talking about eating fish for lunch. Which sounds natural?',
    transferOptions: [
      { id: 't1', label: 'I had some fish for lunch.', isBest: true, verdictNote: 'Natural! Uncountable "fish" for food.' },
      { id: 't2', label: 'I had a fish for lunch.', isBest: false, verdictNote: 'Sounds like one whole fish (okay for a small whole grilled fish, otherwise "some fish" is more general).' },
    ],
    relatedDiscoveryIds: ['mystery-hamburger', 'mystery-bread', 'mystery-fish'],
    relatedSkillIds: ['skill-articles-basic', 'skill-countability'],
    relatedUnits: [
      { gid: 'g3', uid: 'u5', reason: 'Grade 3 Unit 5 "What do you like?" teaches food preferences.' },
      { gid: 'g3', uid: 'u9', reason: 'Grade 3 Unit 9 "Who are you?" teaches living animals.' },
      { gid: 'g5', uid: 'u6', reason: 'Grade 5 Unit 6 "At a restaurant." orders uncountable meat/food dishes.' },
      { gid: 'g6', uid: 'u3', reason: 'Grade 6 Unit 3 "My Weekend" models "I ate fried chicken." (uncountable food).' },
    ],
    sources: ['Cambridge Dictionary (chicken: C animal vs. U meat)', 'Oxford Learner’s Dictionary (chicken)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Show a cute cartoon hen vs. fried chicken. Ask students to match "I like chicken." and "I like chickens!"',
  },

  /* ==================== MYSTERY 8: SCHOOL ==================== */
  {
    id: 'mystery-school',
    number: 8,
    title: 'Go to School vs. Go to the School',
    jaTitle: '「go to school」と「go to the school」のちがい',
    emoji: '🏫',
    theme: 'Articles',
    challengeKind: 'predict_meaning',
    originalExpression: 'I go to school. / I go to the school.',
    situation: 'Both sentences are 100% grammatical — yet one means a student going to study, and the other means visiting the building!',
    mysteryQuestion: 'Why does adding "the" change WHO is going and WHY they are going?',
    contextDescription:
      'English drops "the" before certain institutions (school, bed, hospital [BrE], church, prison) when you go there for their primary purpose.',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'No "the" = doing the main activity (studying). With "the" = visiting the specific building!',
    learnerExplanation:
      '• "I go to school." = I am a student (or teacher) going to study/work as part of daily life.\n• "I go to the school." = I am visiting the specific school building (for example, a parent attending a meeting, or a delivery truck dropping off books).',
    jaSummary:
      '「go to school」は本来の目的（勉強しに登校する）、「go to the school」は特定の学校という「建物」に行く（保護者の参観や配達など）意味になります。',
    linguisticExplanation:
      'Zero-article institution phrases ("go to school", "in bed", "at school") express institutional activity/status, whereas definite "the school" refers to the physical building as a specific location.',
    naturalAlternatives: [
      { phrase: 'I walk to school every morning.', note: 'Student daily routine.' },
      { phrase: 'My mom went to the school for a parent meeting.', note: 'Visiting the building as a guest.' },
    ],
    whenOriginalIsCorrect: [
      '"I go to school at 8:00." — natural for students.',
      '"I went to the school to pick up my little brother." — natural when visiting the building.',
    ],
    exceptionsAndVariations: [
      'Regional variation: British English says "in hospital" (as a patient) vs. "in the hospital" (visiting), while American English normally says "in the hospital" for both!',
    ],
    thinkPrompt: 'Ken’s dad is NOT a student, but he visits Ken’s school for Sports Day. Which sentence fits best?',
    thinkOptions: [
      { id: 'a', label: 'Ken’s dad went to the school for Sports Day.', isBest: true, verdictNote: 'Yes! He is visiting the building, not attending classes.' },
      { id: 'b', label: 'Ken’s dad goes to school for Sports Day.', isBest: false, verdictNote: 'Without "the", it sounds like Dad is a student enrolled there!' },
    ],
    transferPrompt: 'It is 10 p.m. and you are sleepy. Which means going to sleep?',
    transferOptions: [
      { id: 't1', label: 'I’m going to bed.', isBest: true, verdictNote: 'Natural! Zero article = primary purpose (sleeping).' },
      { id: 't2', label: 'I’m going to the bed.', isBest: false, verdictNote: 'Sounds like walking over to the furniture (e.g. to grab a pillow).' },
    ],
    relatedDiscoveryIds: ['mystery-hamburger', 'mystery-chicken'],
    relatedSkillIds: ['skill-articles-basic', 'skill-generic-vs-specific'],
    relatedUnits: [
      { gid: 'g4', uid: 'u9', reason: 'Grade 4 Unit 9 "This is my day." teaches daily routines ("go to school", "go to bed").' },
      { gid: 'g6', uid: 'u2', reason: 'Grade 6 Unit 2 "My Daily Schedule" revisits "go to school" in daily routines.' },
      { gid: 'g7', uid: 'u3', reason: 'Grade 7 Unit 3 "Our School" contrasts school life ("come to school") with school facilities.' },
      { gid: 'g9', uid: 'u6', reason: 'Grade 9 Unit 6 "Global citizen" features "I wish I could go to school." (institutional schooling).' },
    ],
    sources: ['Cambridge Dictionary (Zero article with institutions)', 'Oxford Learner’s Dictionary (school)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Ask: "Does a pizza delivery driver go to school, or go to the school?"',
  },

  /* ==================== MYSTERY 9: REQUESTS ==================== */
  {
    id: 'mystery-requests',
    number: 9,
    title: 'When "Can you…?" Isn’t About Ability!',
    jaTitle: '「Can you open the window?」は能力の質問じゃない？',
    emoji: '🪟',
    theme: 'Requests & Politeness',
    challengeKind: 'situation_choice',
    originalExpression: 'Can you open the window?',
    situation: 'A hot classroom. Your teacher asks, "Can you open the window?" and a student replies, "Yes, I can!" — without standing up!',
    mysteryQuestion: 'Why is "Yes, I can!" (without moving) funny here?',
    contextDescription:
      'In Grade 5 Unit 3 ("Can you play dodgeball?"), "Can you…?" asks about ability. In real life, "Can you open the window?" is usually an indirect REQUEST!',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Think about literal meaning vs. what the speaker actually WANTS you to do!',
    learnerExplanation:
      'Literally, "Can you open the window?" asks if you are physically strong enough. In real communication, it is a polite way to say "Please open the window!" — so the natural reply is "Sure!" or "Of course!" (and then opening it!).',
    jaSummary:
      '「Can you…?」は能力を聞くだけでなく、場面によっては「〜してくれますか？」という丁寧なお願い（依頼）になります。答えは「Sure! / Of course!」が自然です。',
    linguisticExplanation:
      'This is a conventionalized indirect speech act (Searle). Asking about a hearer’s preparatory condition ("Can you…?" / "Could you…?") softens an imperative ("Open the window!") into a polite request. "Could you…?" adds extra politeness/distance.',
    naturalAlternatives: [
      { phrase: 'Could you open the window, please?', note: 'More polite request (great with teachers or strangers).' },
      { phrase: 'Sure! / Of course!', note: 'Natural helpful response to a request.' },
    ],
    whenOriginalIsCorrect: [
      '"Can you open the window?" is completely natural as an everyday friendly request.',
      'And if a window is rusted shut, it CAN genuinely be an ability question too ("It’s stuck — can you open it?").',
    ],
    exceptionsAndVariations: [
      'Multiple forms are acceptable depending on social distance: "Can you…?" (friendly/peers), "Could you…?" (polite/teachers/strangers), and "Would you mind + -ing?" (extra polite/formal).',
    ],
    thinkPrompt: 'Your classmate is carrying heavy books and asks: "Can you open the door?" What is the best response?',
    thinkOptions: [
      { id: 'a', label: '"Sure!" (and open the door for them)', isBest: true, verdictNote: 'Natural! You understood the hidden request behind "Can you…?".' },
      { id: 'b', label: '"Yes, I have strong arms." (and walk away)', isBest: false, verdictNote: 'Funny literal answer — misses the real request!' },
    ],
    transferPrompt: 'You want to politely ask a teacher to repeat a sentence. Which is best?',
    transferOptions: [
      { id: 't1', label: 'Could you say that again, please?', isBest: true, verdictNote: 'Polite, natural, and respectful!' },
      { id: 't2', label: 'Say that again.', isBest: false, verdictNote: 'A direct imperative sounds too bossy with a teacher.' },
    ],
    relatedDiscoveryIds: ['mystery-telephone', 'mystery-one-vs-a'],
    relatedSkillIds: ['skill-can-ability-vs-request', 'skill-register-politeness'],
    relatedUnits: [
      { gid: 'g5', uid: 'u3', reason: 'Grade 5 Unit 3 "Can you play dodgeball?" introduces "Can you…?" for ability.' },
      { gid: 'g8', uid: 'u4', reason: 'Grade 8 Unit 4 "Homestay" practises polite requests & rules.' },
      { gid: 'g9', uid: 'u4', reason: 'Grade 9 Unit 4 "Help each other in a disaster?" practises polite indirect requests ("Do you know where…?", "I was wondering if…").' },
    ],
    sources: ['Cambridge Dictionary (Requests: can / could)', 'Oxford Learner’s Dictionary (can: polite requests)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Act out the funny scene! Ask a student "Can you open the door?" and laugh together if they say "Yes, I can!" without moving.',
  },

  /* ==================== MYSTERY 10: A vs ONE ==================== */
  {
    id: 'mystery-one-vs-a',
    number: 10,
    title: '"I Have a Question" vs. "I Have One Question"',
    jaTitle: '「a question」と「one question」の微妙なニュアンス',
    emoji: '☝️',
    theme: 'Context & Pragmatics',
    challengeKind: 'compare_natural',
    originalExpression: 'I have a question. / I have one question.',
    situation: 'Both sentences are 100% correct — yet they send slightly different signals to the listener!',
    mysteryQuestion: 'When should you say "a question" vs. "one question"?',
    contextDescription:
      'Japanese 「質問がひとつあります」 often gets translated as "I have one question." That works, but in English "a" is the neutral default while "one" puts a spotlight on the NUMBER.',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Say both aloud: "I have a question." vs. "I have ONE question." Where does the emphasis land?',
    learnerExplanation:
      '• "I have a question." = The normal, relaxed everyday way to raise your hand in class.\n• "I have one question." = Also completely correct! It emphasizes "just ONE (not many!)" — great when time is short, or when you want to say "I only have one quick question before we finish!"',
    jaSummary:
      'どちらも正しい英語です！ふつうに質問するときは「I have a question.」、「（たくさんではなく）1つだけ！」と数を強調したいときは「I have one question.」がぴったりです。',
    linguisticExplanation:
      'The indefinite article "a/an" is unstressed and introduces a new singular countable referent neutrally. The numeral "one" carries contrastive numerical focus (implying "one, as opposed to two or many").',
    naturalAlternatives: [
      { phrase: 'Excuse me, I have a question.', note: 'Default neutral classroom phrasing.' },
      { phrase: 'I have just one quick question!', note: 'Great when emphasizing it will be brief.' },
    ],
    whenOriginalIsCorrect: [
      'Both are natural and correct! Use "a" as your default, and "one" when the exact number matters.',
    ],
    exceptionsAndVariations: [
      'Same contrast everywhere: "I have a dog." (neutral fact) vs. "I have one dog, not two." (number emphasis).',
    ],
    thinkPrompt: 'You raise your hand normally during math class. Which is the most neutral, everyday choice?',
    thinkOptions: [
      { id: 'a', label: 'I have a question.', isBest: true, verdictNote: 'Yes! Unstressed "a" is the relaxed everyday default.' },
      { id: 'b', label: 'I have one question.', isBest: false, verdictNote: 'Also correct, though it subtly emphasizes "just one (not two)"!' },
    ],
    transferPrompt: 'Your friend asks: "Do you have two sisters?" You only have one. Which answer fits best?',
    transferOptions: [
      { id: 't1', label: 'No, I have one sister.', isBest: true, verdictNote: 'Spot on! Here the exact NUMBER contrasts with "two", so "one" is best!' },
      { id: 't2', label: 'No, I have a sister.', isBest: false, verdictNote: 'Understood, but "one" makes the contrast with "two" much clearer.' },
    ],
    relatedDiscoveryIds: ['mystery-requests', 'mystery-chicken'],
    relatedSkillIds: ['skill-articles-basic', 'skill-quantities-natural'],
    relatedUnits: [
      { gid: 'g3', uid: 'u3', reason: 'Grade 3 Unit 3 "How many?" focuses on exact numbers (1–20).' },
      { gid: 'g3', uid: 'u8', reason: 'Grade 3 Unit 8 "What’s this?" introduces neutral singular "It’s a pen / an umbrella."' },
      { gid: 'g4', uid: 'u5', reason: 'Grade 4 Unit 5 "Do you have a pen?" contrasts neutral "a/an" with exact counts.' },
    ],
    sources: ['Cambridge Dictionary (a/an vs. one)', 'Oxford Learner’s Dictionary (one: contrast with a/an)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Ask: "If the bell is about to ring and you promise to be fast, is it better to say a question or just ONE question?"',
  },

  /* ==================== MYSTERY 11: PLAY / GO / DO SPORTS ==================== */
  {
    id: 'mystery-sports-verbs',
    number: 11,
    title: 'Play Soccer, Go Swimming, Do Judo!',
    jaTitle: 'スポーツの動詞はなぜ play / go / do に分かれる？',
    emoji: '⚽',
    theme: 'Collocations & Verbs',
    challengeKind: 'exception_hunt',
    originalExpression: 'I play swimming. / I play judo.',
    situation: 'In Japanese, almost every sport uses 「〜をする」, so students often say "I play swimming" or "I play judo."',
    mysteryQuestion: 'Why does English split sports into PLAY, GO, and DO?',
    contextDescription:
      'Grade 3 Unit 5 and Grade 5 Unit 3 teach sports. Learning the hidden visual pattern makes choosing the right verb effortless!',
    usageVerdict: 'grammatically_possible_unnatural',
    clueHint: 'Look at the equipment and endings: ball/team games vs. -ing activities vs. martial arts!',
    learnerExplanation:
      '• PLAY = ball games & competitive team/board games (play soccer, play tennis, play dodgeball).\n• GO = outdoor/movement activities ending in -ing (go swimming, go skiing, go hiking).\n• DO = martial arts & individual exercise/training (do judo, do karate, do gymnastics).',
    jaSummary:
      'ボールや対戦ゲームは play、〜ing で動くスポーツは go、武道や体操などは do を使うのが英語の自然な組み合わせ（コロケーション）です！',
    linguisticExplanation:
      'Verb-noun collocation in English sports follows strong semantic tendencies (though with a few idiomatic exceptions like "do boxing" vs. "go bowling").',
    naturalAlternatives: [
      { phrase: 'I go swimming on Saturdays.', note: 'Natural for -ing movement sports.' },
      { phrase: 'I do judo after school.', note: 'Natural for martial arts.' },
      { phrase: 'I play basketball.', note: 'Natural for ball & team games.' },
    ],
    whenOriginalIsCorrect: [
      'Note: you CAN say "I swim" as a simple verb ("I swim every Sunday") instead of "I go swimming"!',
    ],
    exceptionsAndVariations: [
      'Exceptions to watch: "go bowling" (even though it uses a ball!), "do weight training", and "play golf" (uses a ball).',
      'More than one phrasing is often acceptable: "I swim every Sunday." and "I go swimming every Sunday." are both completely natural.',
    ],
    thinkPrompt: 'Which verb pairs naturally with "karate"?',
    thinkOptions: [
      { id: 'a', label: 'do karate', isBest: true, verdictNote: 'Yes! Martial arts collocate with "do".' },
      { id: 'b', label: 'play karate', isBest: false, verdictNote: 'Unnatural collocation — martial arts use "do", not "play".' },
      { id: 'c', label: 'go karate', isBest: false, verdictNote: '"Go" pairs with -ing activities like swimming or skiing.' },
    ],
    transferPrompt: 'Your friend loves hiking in Mt. Tsukuba. Which sentence is natural?',
    transferOptions: [
      { id: 't1', label: 'We go hiking on Mt. Tsukuba.', isBest: true, verdictNote: 'Natural! "-ing" movement activity uses "go".' },
      { id: 't2', label: 'We play hiking on Mt. Tsukuba.', isBest: false, verdictNote: 'Hiking is not a ball/team game, so "go hiking" is natural.' },
    ],
    relatedDiscoveryIds: ['mystery-hear-vs-listen'],
    relatedSkillIds: ['skill-collocations'],
    relatedUnits: [
      { gid: 'g3', uid: 'u5', reason: 'Grade 3 Unit 5 introduces soccer, swimming, tennis, etc.' },
      { gid: 'g5', uid: 'u3', reason: 'Grade 5 Unit 3 practises "Can you play…?" with sports & activities.' },
      { gid: 'g6', uid: 'u8', reason: 'Grade 6 Unit 8 "My Future, My Dream" introduces joining junior high sports clubs.' },
      { gid: 'g7', uid: 'u4', reason: 'Grade 7 Unit 4 explicitly practises "What sports do you play?"' },
    ],
    sources: ['Cambridge Dictionary (Collocations: play / go / do sports)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Sort 6 sport cards on the board into 3 baskets: 🏀 PLAY, 🏊 GO, 🥋 DO!',
  },

  /* ==================== MYSTERY 12: BORROW VS LEND ==================== */
  {
    id: 'mystery-borrow-lend',
    number: 12,
    title: 'Borrow vs. Lend: Which Way Does the Pen Move?',
    jaTitle: '「borrow」と「lend」の矢印の向き！',
    emoji: '✏️',
    theme: 'Collocations & Verbs',
    challengeKind: 'situation_choice',
    originalExpression: 'Can you borrow me your pen?',
    situation: 'You forgot your pen and want to use your friend’s pen for five minutes.',
    mysteryQuestion: 'Why does "Can you borrow me your pen?" confuse listeners?',
    contextDescription:
      'In Japanese, 借りる (take temporarily) and 貸す (give temporarily) are distinct, yet learners often mix up the direction of "borrow" and "lend" in English.',
    usageVerdict: 'grammatically_incorrect',
    clueHint: 'BORROW = bring TOWARD yourself (I borrow). LEND = send AWAY to someone (You lend me).',
    learnerExplanation:
      'Think of the arrow!\n• "Can I BORROW your pen?" → The pen moves TO me.\n• "Can you LEND me your pen?" → You send the pen TO me.\nSo say "Can I borrow your pen?" (most common in everyday school English!) or "Can you lend me your pen?"',
    jaSummary:
      'borrow は「（自分が）借りる（→自分へ）」、lend は「（相手に）貸す（→相手へ）」。学校で一番よく使うのは「Can I borrow your pen?」です！',
    linguisticExplanation:
      '"Borrow" is recipient-subject (takes a single direct object + optional "from" PP; cannot take an indirect object in standard English). "Lend" is giver-subject and ditransitive ("lend someone something").',
    naturalAlternatives: [
      { phrase: 'Can I borrow your pen?', note: 'Most natural everyday classroom phrasing!' },
      { phrase: 'Could you lend me your pen?', note: 'Polite giver-focused request.' },
    ],
    whenOriginalIsCorrect: [
      'In standard US/UK English, "borrow me" is non-standard (though heard in a few regional dialects such as Upper Midwest US / some northern UK dialects). Stick to "Can I borrow…?" or "Can you lend me…?".',
    ],
    exceptionsAndVariations: [
      'American English often uses "loan" as a verb too ("Can you loan me a pencil?").',
    ],
    thinkPrompt: 'You need an eraser from your friend Sora. Which question is standard and natural?',
    thinkOptions: [
      { id: 'a', label: 'Can I borrow your eraser?', isBest: true, verdictNote: 'Natural, friendly, and 100% clear!' },
      { id: 'b', label: 'Can you borrow me your eraser?', isBest: false, verdictNote: 'Non-standard — switch to "Can I borrow…" or "Can you lend me…".' },
    ],
    transferPrompt: 'You are offering YOUR umbrella to a friend in the rain. Which is right?',
    transferOptions: [
      { id: 't1', label: 'I can lend you my umbrella!', isBest: true, verdictNote: 'Yes! You are giving it temporarily, so use "lend".' },
      { id: 't2', label: 'I can borrow you my umbrella!', isBest: false, verdictNote: '"Borrow" means taking, not giving!' },
    ],
    relatedDiscoveryIds: ['mystery-requests'],
    relatedSkillIds: ['skill-collocations', 'skill-can-ability-vs-request', 'skill-pronouns-reference'],
    relatedUnits: [
      { gid: 'g4', uid: 'u5', reason: 'Grade 4 Unit 5 "Do you have a pen?" uses stationery items.' },
      { gid: 'g5', uid: 'u2', reason: 'Grade 5 Unit 2 "Happy birthday!" expands stationery & personal belongings.' },
      { gid: 'g7', uid: 'u6', reason: 'Grade 7 Unit 6 practises object & possessive pronouns ("Whose is this? It is mine.") and perspective.' },
      { gid: 'g8', uid: 'u4', reason: 'Grade 8 Unit 4 "Homestay" practises polite everyday requests.' },
    ],
    sources: ['Cambridge Dictionary (borrow vs. lend)', 'Oxford Learner’s Dictionary (borrow)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Pass a real pen across a desk: draw arrows on the board for "I BORROW ⬅️" and "You LEND ➡️".',
  },

  /* ==================== MYSTERY 13: HEAR VS LISTEN ==================== */
  {
    id: 'mystery-hear-vs-listen',
    number: 13,
    title: 'Hear vs. Listen: Ears Open vs. Attention On!',
    jaTitle: '「hear」と「listen to」の隠れたちがい',
    emoji: '🎧',
    theme: 'Context & Pragmatics',
    challengeKind: 'spot_difference',
    originalExpression: 'I heard music. / I listened to music.',
    situation: 'Both involve your ears — yet one happens automatically and the other is a choice!',
    mysteryQuestion: 'What is the hidden difference between "hear" and "listen to"?',
    contextDescription:
      'English pairs passive perception verbs (hear, see) with active attention verbs (listen to, look at / watch).',
    usageVerdict: 'correct_but_context_mismatch',
    clueHint: 'Can you "hear" a sudden thunderclap without trying? Yes! Now think about putting on headphones.',
    learnerExplanation:
      '• HEAR = sound reaches your ears automatically ("Did you hear that bird?").\n• LISTEN TO = you choose to focus your attention ("I listen to music every night."). Notice that "listen" needs "to" before an object!',
    jaSummary:
      'hear は「自然と耳に入る（聞こえる）」、listen to は「意識して聞く（聴く）」。対象を言うときは必ず listen TO にします！',
    linguisticExplanation:
      'English lexicalizes volition in perception verbs: non-agentive "hear / see" vs. agentive "listen (to) / look (at) / watch".',
    naturalAlternatives: [
      { phrase: 'I listen to pop music on the bus.', note: 'Active, intentional listening.' },
      { phrase: 'I heard a strange sound outside.', note: 'Automatic perception.' },
    ],
    whenOriginalIsCorrect: [
      '"I heard music coming from the gym!" — completely natural when you accidentally noticed music playing.',
      '"I listened to music while studying." — completely natural when you chose to play and listen to it.',
    ],
    exceptionsAndVariations: [
      'When no object follows, drop "to": "Listen!" / "Listen carefully!"',
      'When receiving news or information, English uses "hear" (not "listen"): "I am happy to hear that." / "I heard you won!"',
    ],
    thinkPrompt: 'You are walking past a music room and accidentally catch the sound of a piano. Which fits best?',
    thinkOptions: [
      { id: 'a', label: 'I heard a piano!', isBest: true, verdictNote: 'Yes! You noticed it automatically without planning to.' },
      { id: 'b', label: 'I listened a piano!', isBest: false, verdictNote: 'Remember two things: intentional listening needs "listen to", and accidental noticing uses "hear".' },
    ],
    transferPrompt: 'Which sentence is natural for your evening hobby?',
    transferOptions: [
      { id: 't1', label: 'I like listening to English songs.', isBest: true, verdictNote: 'Natural! Active choice + "to".' },
      { id: 't2', label: 'I like hearing English songs.', isBest: false, verdictNote: 'Unusual for a hobby — use "listening to".' },
    ],
    relatedDiscoveryIds: ['mystery-sports-verbs'],
    relatedSkillIds: ['skill-collocations', 'skill-everyday-dialogues'],
    relatedUnits: [
      { gid: 'g6', uid: 'talk', reason: 'Grade 6 Talk Tools practises active listening & conversational responses.' },
      { gid: 'g7', uid: 'u6', reason: 'Grade 7 Unit 6 "A Rakugo Performer from the UK" discusses live performances.' },
      { gid: 'g8', uid: 'u3', reason: 'Grade 8 Unit 3 models "I am happy to hear that." (involuntary reception of news).' },
      { gid: 'g9', uid: 'u1', reason: 'Grade 9 Unit 1 "Japanese pop culture" discusses music, anime & media.' },
    ],
    sources: ['Cambridge Dictionary (hear vs. listen)'],
    reviewStatus: 'verified',
    classroomPrompt: 'Clap suddenly! Ask the class: "Did you HEAR that clap, or were you LISTENING TO music?"',
  },

  /* ==================== MYSTERY 14: IT IS SUNNY (DUMMY IT) ==================== */
  {
    id: 'mystery-dummy-it',
    number: 14,
    title: 'Who Is "It" in "It’s Sunny!"?',
    jaTitle: '「It’s sunny!」の It ってだれのこと？',
    emoji: '☀️',
    theme: 'Pronouns & Telephone',
    challengeKind: 'predict_meaning',
    originalExpression: 'It’s sunny today. / Today is sunny.',
    situation: 'Students often ask: "What does IT refer to in It’s sunny or It’s 3 o’clock?"',
    mysteryQuestion: 'Why does English need "It" when talking about weather or time?',
    contextDescription:
      'English sentences almost always require a grammatical subject before the verb. When there is no real person or thing doing the action (weather, time, distance), English puts a "seat-warmer" subject: "It".',
    usageVerdict: 'natural_and_appropriate',
    clueHint: 'Think of "It" as a placeholder sitting in the subject chair so the verb "is" isn’t lonely!',
    learnerExplanation:
      'In "It’s sunny!" or "It’s 7:30!", "It" doesn’t point to a single object — it’s a friendly placeholder subject ("dummy it") for the weather or time. Saying "Today is sunny." is also understandable, but "It’s sunny today." is much more natural in everyday speech!',
    jaSummary:
      '天気や時刻の「It」は特定の物を指すのではなく、主語の位置をうめるための「仮の主語」です。「It’s sunny today.」が日常英語で最も自然です。',
    linguisticExplanation:
      'English is a non-pro-drop language requiring an overt syntactic subject in finite clauses; expletive (pleonastic/weather) "it" satisfies the Extended Projection Principle without carrying referential meaning.',
    naturalAlternatives: [
      { phrase: 'It’s sunny today.', note: 'Most natural everyday weather expression.' },
      { phrase: 'It’s four o’clock.', note: 'Standard way to tell time.' },
    ],
    whenOriginalIsCorrect: [
      '"Today is a sunny day." is natural when emphasizing the day itself, while "It’s sunny today." is the everyday default.',
    ],
    exceptionsAndVariations: [
      'Also used for distance & temperature: "It’s 10 minutes to the station." / "It’s cold in here!"',
      'In JHS Grades 8–9, extraposed/preparatory "it" ("It is important for us to…") plays a closely related placeholder role, though formal linguistics distinguishes atmospheric "it" from extraposition.',
    ],
    thinkPrompt: 'In "It’s raining!", what does "It" stand for?',
    thinkOptions: [
      { id: 'a', label: 'Nothing specific — it is a placeholder subject for weather!', isBest: true, verdictNote: 'Spot on! Linguists call this "dummy it" or "weather it".' },
      { id: 'b', label: 'The sun.', isBest: false, verdictNote: 'The sun isn’t raining — "It" is just a grammatical seat-warmer!' },
    ],
    transferPrompt: 'Your friend asks "What time is it?" How do you reply naturally?',
    transferOptions: [
      { id: 't1', label: 'It’s nine thirty.', isBest: true, verdictNote: 'Natural! Placeholder "It" for time.' },
      { id: 't2', label: 'Now is nine thirty.', isBest: false, verdictNote: 'Direct translation from Japanese — use "It’s…" in English!' },
    ],
    relatedDiscoveryIds: ['mystery-telephone'],
    relatedSkillIds: ['skill-everyday-dialogues', 'skill-verbs-time', 'skill-infinitives-gerunds-modals'],
    relatedUnits: [
      { gid: 'g4', uid: 'u2', reason: 'Grade 4 Unit 2 "Let’s play cards." introduces weather expressions ("It’s sunny.").' },
      { gid: 'g4', uid: 'u4', reason: 'Grade 4 Unit 4 "What time is it?" practises telling time with "It’s…".' },
      { gid: 'g8', uid: 'u3', reason: 'Grade 8 Unit 3 explicitly teaches Expletive / Preparatory "It" with an infinitive phrase.' },
      { gid: 'g9', uid: 'u3', reason: 'Grade 9 Unit 3 extends dummy "It" to "It is important for us to understand…".' },
    ],
    sources: ['Cambridge Dictionary (Dummy subjects: it)', 'Oxford Learner’s Dictionary (it: time & weather)'],
    reviewStatus: 'needs_linguistic_review',
    classroomPrompt: 'Put an empty chair at the front labeled "SUBJECT". Show how "It" sits in the chair for weather & time!',
  },
];

const CORE_META_MAP: Record<string, { explorerCategory: ExplorerCategory; gradeLevel: GradeLevelTag; elementaryExplanation: string }> = {
  'mystery-hamburger': {
    explorerCategory: 'Context Changes Everything',
    gradeLevel: 'Both',
    elementaryExplanation: '"My hamburger" = the ONE burger in your hand! "Hamburgers are from America." = ALL hamburgers as a food!',
  },
  'mystery-lettuce': {
    explorerCategory: 'Strange English',
    gradeLevel: 'Both',
    elementaryExplanation: 'Say "some lettuce" for sandwich leaves — "three lettuces" sounds like three giant round cabbages!',
  },
  'mystery-kiwifruit': {
    explorerCategory: 'Exceptions & Surprises',
    gradeLevel: 'Both',
    elementaryExplanation: 'In New Zealand, "kiwi" is a cute bird — so they say "one kiwifruit, two kiwifruit" for the fruit!',
  },
  'mystery-telephone': {
    explorerCategory: 'Everyday English',
    gradeLevel: 'Both',
    elementaryExplanation: 'On the phone, nobody can see your face! Say "This is [Name]." or "Speaking!" — super friendly and natural!',
  },
  'mystery-fish': {
    explorerCategory: 'Exceptions & Surprises',
    gradeLevel: 'Both',
    elementaryExplanation: '5 goldfish = "five fish"! 5 DIFFERENT kinds of fish at an aquarium = "fishes"!',
  },
  'mystery-bread': {
    explorerCategory: 'Strange English',
    gradeLevel: 'Both',
    elementaryExplanation: 'English treats bread like water or rice — say "some bread" or "two slices of bread" instead of "a bread"!',
  },
  'mystery-chicken': {
    explorerCategory: 'Context Changes Everything',
    gradeLevel: 'Elementary',
    elementaryExplanation: 'No "a" = chicken food on your plate ("I like chicken."). With "a" = a living bird ("I have a chicken.")!',
  },
  'mystery-school': {
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Both',
    elementaryExplanation: '"Go to school" = going to study as a student! "Go to the school" = visiting the school building (like Mom for Sports Day)!',
  },
  'mystery-requests': {
    explorerCategory: 'Everyday English',
    gradeLevel: 'Both',
    elementaryExplanation: '"Can you open the window?" usually means "Please open it!" — so smile, say "Sure!", and open it!',
  },
  'mystery-one-vs-a': {
    explorerCategory: 'Everyday English',
    gradeLevel: 'Both',
    elementaryExplanation: 'Normal question? Say "I have a question." Want to promise it’s super fast? Say "I have ONE quick question!"',
  },
  'mystery-sports-verbs': {
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Both',
    elementaryExplanation: 'Ball/team games = PLAY (play soccer). -ing outdoor sports = GO (go swimming). Martial arts = DO (do judo)!',
  },
  'mystery-borrow-lend': {
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Both',
    elementaryExplanation: 'BORROW = comes TO me ("Can I borrow your pen?"). LEND = goes FROM you ("Can you lend me your pen?").',
  },
  'mystery-hear-vs-listen': {
    explorerCategory: 'Word Secrets',
    gradeLevel: 'Both',
    elementaryExplanation: 'HEAR = sounds pop into your ears by themselves! LISTEN TO = you put on headphones and pay attention!',
  },
  'mystery-dummy-it': {
    explorerCategory: 'Hidden Grammar',
    gradeLevel: 'Both',
    elementaryExplanation: 'In "It’s sunny!" and "It’s 8:00!", "It" is just a friendly seat-warmer sitting in the subject chair!',
  },
};

export const HIDDEN_DISCOVERIES: readonly HiddenDiscovery[] = [
  ...CORE_HIDDEN_DISCOVERIES.map((d) => ({
    ...d,
    ...(CORE_META_MAP[d.id] ?? { explorerCategory: 'Hidden Grammar' as ExplorerCategory, gradeLevel: 'Both' as GradeLevelTag }),
  })),
  ...DRIVE_HIDDEN_DISCOVERIES,
  ...PHONICS_DISCOVERIES_PART1,
  ...PHONICS_DISCOVERIES_PART2,
  ...DRIVE_DEEP_DISCOVERIES,
  ...GRAMMAR_DISCOVERIES,
  ...GRAMMAR_DISCOVERIES_2,
  ...GRAMMAR_DISCOVERIES_3,
];

export function getDiscoveryById(id: string): HiddenDiscovery | undefined {
  return HIDDEN_DISCOVERIES.find((d) => d.id === id);
}

export function searchDiscoveries(opts: {
  query?: string;
  theme?: HiddenTheme | 'ALL';
  category?: ExplorerCategory | 'ALL';
  gradeLevel?: GradeLevelTag | 'ALL';
  verdict?: UsageVerdict | 'ALL';
}): HiddenDiscovery[] {
  const q = (opts.query ?? '').trim().toLowerCase();
  return HIDDEN_DISCOVERIES.filter((d) => {
    if (opts.theme && opts.theme !== 'ALL' && d.theme !== opts.theme) return false;
    if (opts.category && opts.category !== 'ALL' && d.explorerCategory !== opts.category) return false;
    if (opts.gradeLevel && opts.gradeLevel !== 'ALL') {
      if (d.gradeLevel !== opts.gradeLevel && d.gradeLevel !== 'Both') return false;
    }
    if (opts.verdict && opts.verdict !== 'ALL' && d.usageVerdict !== opts.verdict) return false;
    if (!q) return true;
    const hay = [
      d.title,
      d.jaTitle,
      d.originalExpression,
      d.mysteryQuestion,
      d.contextDescription,
      d.learnerExplanation,
      d.elementaryExplanation ?? '',
      d.theme,
      d.explorerCategory ?? '',
      d.sourceProvenance?.documentTitle ?? '',
      d.sourceProvenance?.sectionHeading ?? '',
      ...d.naturalAlternatives.map((a) => a.phrase),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}
