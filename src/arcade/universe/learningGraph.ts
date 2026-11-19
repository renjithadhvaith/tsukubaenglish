/* 🌌 Tsukuba Learning Universe — Pure Curriculum Intelligence Engine (Graph & Skill Brain)
   Independent of any React/visual components. Connects:
   - All 7 grades (Grades 3–9) & 63 real units from src/arcade/data/units.ts (zero duplicate curriculum data)
   - All 45 real Motion Comics from src/arcade/data/comics.ts (matched accurately via comic.units)
   - Real launchable games from src/arcade/games/meta.ts (zero fake routes)
   - 22 evidence-backed Language Skills across 6 strands, 20 acyclic prerequisite edges,
     5 Cross-Grade Learning Rivers, and explicit Mapping Status (separate from Coverage Stage & Student Mastery)
   - 14 Hidden English discoveries from ./hiddenEnglishData.ts

   Provenance note:
   Prerequisite-graph structure inspired by Marble Skill Taxonomy (v1) · © Generative Spark, Inc.
   (https://withmarble.com · ODbL 1.0 / CC BY-SA 4.0). All Japanese MEXT / Let's Try / New Horizon
   curriculum placements below are original mappings grounded directly in Tsukuba English unit data. */

import { DATA, type Grade, type Unit } from '../data/units';
import { COMICS } from '../data/comics';
import { KEY_SENTENCES } from '../data/keySentences';
import { parseText } from '../lib/core';
import { GAME_META } from '../games/meta';
import { HIDDEN_DISCOVERIES, type HiddenDiscovery } from './hiddenEnglishData';
import {
  SKILL_PROFICIENCY_PROGRESSION,
  UNIT_CURRICULUM_DEPTH,
  type SkillProficiencyProgression,
} from './curriculumDepth';

export type ProvenanceKind =
  | 'official_textbook'
  | 'pedagogical_inference'
  | 'suggested_progression'
  | 'unverified';

export const PROVENANCE_LABEL: Record<ProvenanceKind, { label: string; ja: string }> = {
  official_textbook: { label: 'Official textbook placement', ja: '教科書単元に基づく配置' },
  pedagogical_inference: { label: 'Pedagogical inference', ja: '教育的関連（推定）' },
  suggested_progression: { label: 'Suggested teaching progression', ja: '推奨される学習ステップ' },
  unverified: { label: 'Unverified / needs review', ja: '未確認・要レビュー' },
};

export type CoverageStage = 'introduced' | 'practised' | 'revisited';

export type MappingStatus = 'fully_mapped' | 'partially_mapped' | 'needs_review' | 'unmapped';

export const MAPPING_STATUS_META: Record<
  MappingStatus,
  { label: string; ja: string; tone: 'emerald' | 'amber' | 'rose' | 'slate' }
> = {
  fully_mapped: { label: 'Fully mapped', ja: 'マッピング完了', tone: 'emerald' },
  partially_mapped: { label: 'Partially mapped', ja: '一部マッピング済み', tone: 'amber' },
  needs_review: { label: 'Needs review', ja: '要確認（情報不足）', tone: 'rose' },
  unmapped: { label: 'Unmapped', ja: '未マッピング', tone: 'slate' },
};

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface SkillPlacement {
  gid: Grade['id'];
  uid: string;
  stage: CoverageStage;
  provenance: ProvenanceKind;
  confidence: ConfidenceLevel;
  evidence: string;
}

export interface SkillPrereqEdge {
  fromSkillId: string;
  toSkillId: string;
  provenance: ProvenanceKind;
  reason: string;
}

export type SkillStrand =
  | 'Foundations & Literacy'
  | 'Nouns & Quantities'
  | 'Articles & Reference'
  | 'Questions & Requests'
  | 'Verbs, Tense & Grammar Craft'
  | 'Discourse & Culture';

export const SKILL_STRANDS: readonly SkillStrand[] = [
  'Foundations & Literacy',
  'Nouns & Quantities',
  'Articles & Reference',
  'Questions & Requests',
  'Verbs, Tense & Grammar Craft',
  'Discourse & Culture',
];

export interface SkillNode {
  id: string;
  name: string;
  ja: string;
  emoji: string;
  strand: SkillStrand;
  gradeRange: string;
  summary: string;
  curriculumEvidence: string;
  relatedSkillIds: string[];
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
  isSpecial?: boolean;
}

export interface UnitComicLink {
  id: string;
  title: string;
  route: string; // Launches Paper Peek Comic on the unit
}

export interface UnitSkillPlacementDetail {
  skillId: string;
  skillName: string;
  skillEmoji: string;
  strand: SkillStrand;
  stage: CoverageStage;
  provenance: ProvenanceKind;
  confidence: ConfidenceLevel;
  evidence: string;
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
  /** Official sentence patterns from src/arcade/data/keySentences.ts */
  keySentencePatterns: string[];
  /** Clearly labeled teacher-created supplementary examples (NOT official textbook quotes). */
  supplementaryExamples: string[];
  communicationObjective?: string;
  languageFunctions?: string[];
  priorLearning?: string;
  supportsLaterLearning?: string;
  sourceNote?: string;
  isReviewOrEmpty: boolean;
  mappingStatus: MappingStatus;
  mappingConfidence: ConfidenceLevel;
  mappingNote: string;
  skillIds: string[];
  skillPlacements: UnitSkillPlacementDetail[];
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
  fullyMappedCount: number;
  partiallyMappedCount: number;
  needsReviewCount: number;
  unmappedUnitCount: number;
}

export interface LearningRiverStop {
  gid: Grade['id'];
  uid: string;
  label: string;
  stage: CoverageStage;
  provenance: ProvenanceKind;
  skillId: string;
  relationship: string;
}

export interface LearningRiver {
  id: string;
  title: string;
  ja: string;
  strand: SkillStrand;
  description: string;
  spiralNote: string;
  provenance: ProvenanceKind;
  skillIds: string[];
  stops: LearningRiverStop[];
}

/* ==================== 22 EVIDENCE-BACKED LANGUAGE SKILLS ==================== */
export const SKILLS: readonly SkillNode[] = [
  /* ----- STRAND 1: FOUNDATIONS & LITERACY ----- */
  {
    id: 'skill-alphabet-phonics',
    name: 'Alphabet, Letter Case & Phonics Foundations',
    ja: 'アルファベット（大文字・小文字）とフォニックスの基礎',
    emoji: '🔤',
    strand: 'Foundations & Literacy',
    gradeRange: 'G3–G7',
    summary: 'Recognizing, writing, and sounding out uppercase/lowercase letters A–Z and linking letters to initial word sounds.',
    curriculumEvidence: 'Explicitly taught in Let’s Try 1 U6 (uppercase), Let’s Try 2 U6 (lowercase), New Horizon 6 U0 (Alphabet Review), and New Horizon 1 U0 (Phonics).',
    relatedSkillIds: ['skill-nouns-recognition', 'skill-greetings-introductions'],
    misconceptions: ['Confusing mirror letters (b/d, p/q) or reading letter names instead of letter sounds when decoding.'],
    examples: ['A is for apple.', 'This is a big B. This is a small b.', 'S-O-P-H-I-A. Sophia.'],
    exceptions: ['English letter names (e.g. "aitch" for H) often differ from their spoken phonics sounds (/h/).'],
    placements: [
      { gid: 'g3', uid: 'u6', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U6 "ALPHABET" introduces uppercase A–Z and initial-letter links ("A is for apple.").' },
      { gid: 'g4', uid: 'u6', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U6 "Alphabet (lowercase)" builds lowercase a–z recognition and big/small pairing.' },
      { gid: 'g5', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U1 practises spelling names aloud ("How do you spell your name?").' },
      { gid: 'g6', uid: 'u0', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U0 "Alphabet Review" consolidates accurate A–Z writing without common letter errors.' },
      { gid: 'g7', uid: 'u0', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U0 "Nice to Meet You (Phonics)" bridges elementary letters into JHS phonics.' },
    ],
    discoveryIds: [],
  },

  /* ----- STRAND 2: NOUNS & QUANTITIES ----- */
  {
    id: 'skill-nouns-recognition',
    name: 'Recognising Everyday Nouns',
    ja: '身近な名詞を認識する',
    emoji: '🍎',
    strand: 'Nouns & Quantities',
    gradeRange: 'G3–G6',
    summary: 'Connecting spoken & written names to concrete objects: colors, foods, animals, shapes, stationery, and school subjects.',
    curriculumEvidence: 'Core vocabulary focus across Let’s Try 1 U4–U9, Let’s Try 2 U3/U5, and New Horizon 5 U2.',
    relatedSkillIds: ['skill-alphabet-phonics', 'skill-singular-plural', 'skill-articles-basic'],
    misconceptions: ['Confusing katakana loanword pronunciation with English noun sounds (e.g. banana, eraser, orange).'],
    examples: ['apple, pencil, dog, circle, book, Monday, math'],
    exceptions: ['Some words look similar to katakana but shift meaning or pronunciation (e.g. smart, cider, orange).'],
    placements: [
      { gid: 'g3', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U4 "I like blue." names everyday color vocabulary.' },
      { gid: 'g3', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U5 introduces fruits, sports & food nouns.' },
      { gid: 'g3', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U7 names shapes & gifts.' },
      { gid: 'g3', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U8 names everyday & classroom objects.' },
      { gid: 'g3', uid: 'u9', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U9 names animals.' },
      { gid: 'g4', uid: 'u3', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U3 "I like Mondays." introduces days of the week and school subjects.' },
      { gid: 'g4', uid: 'u5', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U5 revisits stationery nouns.' },
      { gid: 'g5', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U2 expands months, dates, events, and everyday personal items.' },
    ],
    discoveryIds: ['mystery-chicken', 'mystery-fish'],
  },
  {
    id: 'skill-singular-plural',
    name: 'Singular & Plural Forms',
    ja: '単数形と複数形の区別',
    emoji: '🔢',
    strand: 'Nouns & Quantities',
    gradeRange: 'G3–G7',
    summary: 'Distinguishing one item from two or more using -s/-es endings and recognising zero-plural exceptions.',
    curriculumEvidence: 'Introduced in Let’s Try 1 U3 ("How many?"), practised in U7 shapes and Let’s Try 2 U3 ("Mondays"), and revisited in G6 U6 & G7 U4.',
    relatedSkillIds: ['skill-nouns-recognition', 'skill-countability', 'skill-quantities-natural'],
    misconceptions: [
      'Using singular audio or form after numbers > 1 (e.g. "six ball", "five triangle").',
      'Assuming "fishes" or "kiwifruits" is always an error without checking species/regional context.',
    ],
    examples: ['one apple → six apples', 'one strawberry → four strawberries', 'one fish → three fish'],
    exceptions: ['Zero plurals: fish, sheep, deer, kiwifruit (NZ). Species plural: fishes.'],
    placements: [
      { gid: 'g3', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U3 "How many?" pairs numbers 1–20 with plural nouns ("Eight dogs.").' },
      { gid: 'g3', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U7 counts shapes (circles, triangles, squares).' },
      { gid: 'g4', uid: 'u3', stage: 'practised', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'Let’s Try 2 U3 uses plural days ("I like Mondays.") for recurring days.' },
      { gid: 'g6', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U6 discusses animal species & habitats ("Tigers live in forests.").' },
      { gid: 'g7', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U4 explicitly practises "How many + plural noun + do you have?" in New Zealand.' },
    ],
    discoveryIds: ['mystery-fish', 'mystery-kiwifruit'],
  },
  {
    id: 'skill-countability',
    name: 'Countable vs. Uncountable Nouns',
    ja: '可算名詞と不可算名詞',
    emoji: '🍞',
    strand: 'Nouns & Quantities',
    gradeRange: 'G4–G8',
    summary: 'Knowing which foods and materials are counted individually (apples) vs. measured as substances (bread, lettuce, chicken meat).',
    curriculumEvidence: 'Emerges in Let’s Try 2 U7 (food/salad ordering), practised in NH5 U6 (restaurant menu) & NH6 U5 (ingredients), revisited in NH2 U2 (local food).',
    relatedSkillIds: ['skill-singular-plural', 'skill-quantities-natural', 'skill-articles-basic'],
    misconceptions: [
      'Saying "a bread" or "three lettuces" when meaning a slice of bread or three leaves.',
      'Not noticing that "chicken" (meat) and "a chicken" (bird) change meaning.',
    ],
    examples: ['some bread / two slices of bread', 'some lettuce / a head of lettuce', 'I like chicken vs. I have a chicken'],
    exceptions: ['Uncountable foods become countable when meaning varieties ("three Indian breads") or whole heads ("two lettuces").'],
    placements: [
      { gid: 'g4', uid: 'u7', stage: 'introduced', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'Let’s Try 2 U7 builds meals/salads mixing countable & uncountable ingredients.' },
      { gid: 'g5', uid: 'u6', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U6 "At a restaurant." orders countable dishes & uncountable drinks/rice/bread.' },
      { gid: 'g6', uid: 'u5', stage: 'practised', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 6 U5 covers fruit, vegetables & ingredients from around the world.' },
      { gid: 'g8', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U2 "What is local food?" describes regional dishes, soup, salt, and soy sauce.' },
    ],
    discoveryIds: ['mystery-lettuce', 'mystery-bread', 'mystery-chicken', 'mystery-kiwifruit'],
  },
  {
    id: 'skill-quantities-natural',
    name: 'Using Quantities Naturally in Context',
    ja: '場面に応じた自然な数量表現',
    emoji: '🧺',
    strand: 'Nouns & Quantities',
    gradeRange: 'G3–G7',
    summary: 'Choosing between numbers (1–20), prices, "a/an", "some", and partitives ("a slice of", "a head of") in real communication.',
    curriculumEvidence: 'Directly supported by Let’s Try 1 U3 (1–20), Let’s Try 2 U5 ("a pen"), NH5 U6 (prices & orders), and NH1 U4 ("How many…?").',
    relatedSkillIds: ['skill-singular-plural', 'skill-countability', 'skill-asking-questions'],
    misconceptions: ['Overusing "one" instead of unstressed "a/an" when the exact number is not being contrasted.'],
    examples: ['How many pencils? Twelve pencils!', 'I have a question. vs. I have one question.', 'How much is it?'],
    exceptions: ['Use "one" when contrasting with another number ("one sister, not two").'],
    placements: [
      { gid: 'g3', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U3 counts 1–20 with "How many…?".' },
      { gid: 'g4', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U5 uses "Do you have a pen?".' },
      { gid: 'g5', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U6 orders meal quantities & asks prices ("How much is it?").' },
      { gid: 'g7', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U4 revisits quantity questions ("How many + plural noun + do you have?").' },
    ],
    discoveryIds: ['mystery-one-vs-a', 'mystery-lettuce', 'mystery-bread'],
  },

  /* ----- STRAND 3: ARTICLES & REFERENCE ----- */
  {
    id: 'skill-articles-basic',
    name: 'Articles: a / an / the / Zero Article',
    ja: '冠詞（a / an / the / 無冠詞）の働き',
    emoji: '🔍',
    strand: 'Articles & Reference',
    gradeRange: 'G3–G9',
    summary: 'Understanding how tiny determiners ("a", "an", "the", "my", or nothing) completely reshape what a noun points to.',
    curriculumEvidence: 'Appears in G3 U8 ("It’s a pen / an umbrella"), G4 U5 ("a pen"), G4 U9 ("go to school"), G6 U2, G7 U3 ("Our School"), and G9 U6.',
    relatedSkillIds: ['skill-nouns-recognition', 'skill-generic-vs-specific', 'skill-countability'],
    misconceptions: [
      'Treating articles as optional decoration rather than meaning-changers.',
      'Confusing "go to school" (studying) with "go to the school" (visiting the building).',
    ],
    examples: ['It’s a pen. / It’s an umbrella.', 'I go to school. vs. I go to the school.', 'I like chicken. vs. I have a chicken.'],
    exceptions: ['US "in the hospital" vs. UK "in hospital" for patients.'],
    placements: [
      { gid: 'g3', uid: 'u8', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U8 contrasts "It’s a pen." and "It’s an umbrella.".' },
      { gid: 'g4', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U5 practises "a/an" with school supplies.' },
      { gid: 'g4', uid: 'u9', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U9 practises zero-article routines ("go to school", "go to bed").' },
      { gid: 'g6', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U2 revisits zero-article routines ("go to school", "have breakfast").' },
      { gid: 'g7', uid: 'u3', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U3 "Our School" contrasts school routines ("come to school") & facilities.' },
    ],
    discoveryIds: ['mystery-hamburger', 'mystery-chicken', 'mystery-school', 'mystery-one-vs-a'],
  },
  {
    id: 'skill-generic-vs-specific',
    name: 'Generic vs. Specific Reference',
    ja: '一般論と特定のモノの使い分け',
    emoji: '🍔',
    strand: 'Articles & Reference',
    gradeRange: 'G6–G9',
    summary: 'Separating a general category ("Hamburgers are from America.") from one specific object ("My hamburger is hot!").',
    curriculumEvidence: 'Directly surfaced in G6 U4–U6 (world foods & animals), G8 U2 (local food traditions), and G9 U1 (Japanese pop culture).',
    relatedSkillIds: ['skill-articles-basic', 'skill-singular-plural'],
    misconceptions: ['Using "my" or "this" when making a general cultural statement about a food or animal.'],
    examples: ['Hamburgers are from America.', 'You can eat big hamburgers in America.', 'My hamburger is from that shop!'],
    exceptions: ['Encyclopedic singular "The elephant is the largest land animal."'],
    placements: [
      { gid: 'g6', uid: 'u4', stage: 'introduced', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 6 U4 models generic plurals ("You can eat big hamburgers in America.").' },
      { gid: 'g6', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U5 "Where is it from?" contrasts specific possessions ("This is my sweater.") with food origins.' },
      { gid: 'g6', uid: 'u6', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U6 uses generic plurals for species ("Tigers live in forests.").' },
      { gid: 'g8', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U2 discusses local food traditions generally and specifically.' },
      { gid: 'g9', uid: 'u1', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U1 explains Japanese pop culture generally.' },
    ],
    discoveryIds: ['mystery-hamburger', 'mystery-school'],
  },
  {
    id: 'skill-pronouns-reference',
    name: 'Pronouns, Possession & Existence (He/She, Mine, There is)',
    ja: '代名詞・所有格・存在文（There is/are）の使い分け',
    emoji: '👤',
    strand: 'Articles & Reference',
    gradeRange: 'G5–G7',
    summary: 'Referring clearly to people, ownership, and existence using subject/object/possessive pronouns and "There is/are".',
    curriculumEvidence: 'Introduced in NH5 U4 & U8 (he/she/my), expanded in NH1 U2 (3rd person), NH1 U6 (him/her, mine/yours), and NH1 U10 (There is/are).',
    relatedSkillIds: ['skill-greetings-introductions', 'skill-present-tense-forms', 'skill-articles-basic'],
    misconceptions: ['Mixing subject and object pronouns ("I know he") or confusing possessive determiner "my" with possessive pronoun "mine".'],
    examples: ['This is my friend. She can play tennis.', 'Do you know her? — It is mine.', 'Is there a park near your house?'],
    exceptions: ['On the telephone, English uses demonstrative "This is…" rather than "I am…" to identify the caller.'],
    placements: [
      { gid: 'g5', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U4 "Who is this?" introduces "This is my…" and "He/She can…".' },
      { gid: 'g5', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U8 "Who is your hero?" practises "He/She is…".' },
      { gid: 'g7', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U2 explicitly teaches 3rd-person pronouns with be-verb ("Is he/she…?").' },
      { gid: 'g7', uid: 'u6', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U6 explicitly teaches object pronouns (him/her) & possessive pronouns (mine/yours/his/hers).' },
      { gid: 'g7', uid: 'u10', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U10 explicitly teaches "There is/are" existence statements & questions.' },
    ],
    discoveryIds: ['mystery-telephone', 'mystery-borrow-lend'],
  },

  /* ----- STRAND 4: QUESTIONS & REQUESTS ----- */
  {
    id: 'skill-asking-questions',
    name: 'Asking Information & Yes/No Questions',
    ja: '情報をたずねる疑問文（How / What / When / Where / Who / Which）',
    emoji: '❓',
    strand: 'Questions & Requests',
    gradeRange: 'G3–G9',
    summary: 'Forming clear WH- questions, choice questions, and Yes/No questions to get real information from a classmate.',
    curriculumEvidence: 'Core thread from Let’s Try 1 U2/U3/U5/U8/U9 through Let’s Try 2 U4/U5, NH5 U2/U5, NH6 U5, NH1 U2–U6, and NH3 U4 (indirect questions).',
    relatedSkillIds: ['skill-can-ability-vs-request', 'skill-quantities-natural', 'skill-clauses-comparisons-passive'],
    misconceptions: ['Dropping the plural noun after "How many", mixing up question words, or keeping inverted word order inside indirect questions.'],
    examples: ['How are you?', 'How many apples?', 'When is your birthday?', 'Where is the post office?', 'Do you know where the local shelter is?'],
    exceptions: ['"How many?" can stand alone when the object is already obvious in context.'],
    placements: [
      { gid: 'g3', uid: 'u2', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U2 "How are you?" asks and answers about feelings.' },
      { gid: 'g3', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U3 "How many?" asks about quantities 1–20.' },
      { gid: 'g3', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U5 "What do you like?".' },
      { gid: 'g3', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U8 "What’s this?" asks about everyday objects.' },
      { gid: 'g4', uid: 'u4', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U4 "What time is it?".' },
      { gid: 'g4', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U5 "Do you have a pen?" practises Yes/No questions.' },
      { gid: 'g5', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U2 "When is your birthday?" introduces When-questions.' },
      { gid: 'g6', uid: 'u5', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U5 "Where is it from?".' },
      { gid: 'g7', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U2 asks Yes/No be-verb questions about teachers & people.' },
      { gid: 'g7', uid: 'u3', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U3 consolidates What/Who/How questions.' },
      { gid: 'g7', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U6 teaches "Whose…?" and "Which do you…, A or B?" choice questions.' },
    ],
    discoveryIds: ['mystery-one-vs-a'],
  },
  {
    id: 'skill-can-ability-vs-request',
    name: 'Ability, Suggestions & Polite Requests (Can / Could / Let’s)',
    ja: '能力（できる）・誘い（Let’s）・依頼（お願い）の表現',
    emoji: '🪟',
    strand: 'Questions & Requests',
    gradeRange: 'G4–G9',
    summary: 'Understanding how "Let’s…" suggests activities and how "Can you…?" shifts from asking about ability to making polite requests.',
    curriculumEvidence: 'Let’s Try 2 U2 ("Let’s play cards / Sorry, I can’t"), NH5 U3 ("Can you play dodgeball?"), NH1 U2 (can ability), NH2 U4 (homestay), NH3 U4 (polite indirect requests).',
    relatedSkillIds: ['skill-asking-questions', 'skill-register-politeness', 'skill-infinitives-gerunds-modals'],
    misconceptions: ['Responding literally ("Yes, I can.") to a request without acting, or using bare imperatives with teachers.'],
    examples: ['Let’s play cards. — Sorry, I can’t.', 'Can you play dodgeball? (ability)', 'Can you open the window? (request)', 'I was wondering if you knew…'],
    exceptions: ['"Can you…?" can still test physical ability if an object is genuinely stuck or heavy.'],
    placements: [
      { gid: 'g4', uid: 'u2', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U2 "Let’s play cards." introduces making/declining suggestions ("Sorry, I can’t.").' },
      { gid: 'g5', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U3 "Can you play dodgeball?" teaches ability with can/can’t.' },
      { gid: 'g7', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U2 explicitly revisits "Can" for ability (affirmative/negative/questions).' },
      { gid: 'g8', uid: 'u4', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U4 "Homestay" practises polite requests & house-rule negotiation.' },
      { gid: 'g9', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U4 "Help each other in a disaster?" practises polite indirect requests.' },
    ],
    discoveryIds: ['mystery-requests', 'mystery-borrow-lend'],
  },
  {
    id: 'skill-preferences-wishes',
    name: 'Expressing Feelings, Preferences, Desires & Wishes',
    ja: '気持ち・好み・希望・願いを伝える表現',
    emoji: '💛',
    strand: 'Questions & Requests',
    gradeRange: 'G3–G9',
    summary: 'Sharing how you feel, what you like/don’t like, what you want to do, and imagining future dreams or wishes.',
    curriculumEvidence: 'Spans G3 U2/U4/U5, G4 U3/U7, G5 U1/U2, G6 U1/U4/U8, G7 U1/U8, and G9 U6 ("I wish I could…").',
    relatedSkillIds: ['skill-asking-questions', 'skill-infinitives-gerunds-modals', 'skill-reasons-presentations'],
    misconceptions: ['Saying "I want go" instead of "I want to go", or using present tense after hypothetical "I wish".'],
    examples: ['I’m happy.', 'I like blue. / I don’t like green.', 'I want to join the English club.', 'I wish I could go to school.'],
    exceptions: ['In restaurant ordering, "I’d like…" is more polite than "I want…".'],
    placements: [
      { gid: 'g3', uid: 'u2', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U2 "How are you?" expresses feelings ("I’m happy / sleepy.").' },
      { gid: 'g3', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U4 "I like blue." introduces "I like / I don’t like…".' },
      { gid: 'g3', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U5 asks & answers about favorite sports, fruits, and foods.' },
      { gid: 'g4', uid: 'u3', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U3 expresses favorite days and school subjects ("I like Mondays / music.").' },
      { gid: 'g4', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U7 "What do you want?" expresses desires with "I want…".' },
      { gid: 'g5', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U1 shares favorite subjects, sports, and foods.' },
      { gid: 'g5', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U2 asks "What do you want for your birthday?".' },
      { gid: 'g6', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U1 "This is me!" shares favorite things and treasures.' },
      { gid: 'g6', uid: 'u4', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U4 introduces "I want to go to…" for countries to visit.' },
      { gid: 'g6', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U8 "My Future, My Dream" expresses future goals ("I want to join…").' },
      { gid: 'g7', uid: 'u1', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U1 formalizes affirmative/negative preferences ("I like / I do not like…").' },
      { gid: 'g7', uid: 'u8', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U8 explicitly teaches "want/try + to + verb".' },
      { gid: 'g9', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U6 teaches "wish + past form" for hopes & global citizenship.' },
    ],
    discoveryIds: [],
  },
  {
    id: 'skill-directions-places',
    name: 'Places, Locations & Giving Directions',
    ja: '場所の説明と道案内（Go straight / Turn left）',
    emoji: '🗺️',
    strand: 'Questions & Requests',
    gradeRange: 'G4–G7',
    summary: 'Naming school & town places, describing where things are, and giving clear step-by-step directions.',
    curriculumEvidence: 'Introduced in Let’s Try 2 U8 ("This is my favorite place"), expanded in NH5 U5 ("Let’s go to the zoo"), and revisited in NH1 U10.',
    relatedSkillIds: ['skill-asking-questions', 'skill-pronouns-reference'],
    misconceptions: ['Confusing left/right or omitting prepositions ("at the corner", "for two blocks", "near your house").'],
    examples: ['Go straight for two blocks.', 'Turn right at the corner.', 'Where is the post office?'],
    exceptions: ['Imperatives ("Go straight.", "Turn left.") are completely polite and normal when giving directions!'],
    placements: [
      { gid: 'g4', uid: 'u8', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U8 "This is my favorite place." introduces town/school places and "Go straight / Turn left / Turn right."' },
      { gid: 'g5', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U5 "Let’s go to the zoo." practises "Where is…?" and multi-block directions.' },
      { gid: 'g7', uid: 'u10', stage: 'revisited', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 1 U10 practises neighbourhood locations ("Is there a park near your house?").' },
    ],
    discoveryIds: [],
  },

  /* ----- STRAND 5: VERBS, TENSE & GRAMMAR CRAFT ----- */
  {
    id: 'skill-collocations',
    name: 'Natural Verb-Noun Collocations',
    ja: '自然な動詞と名詞の組み合わせ（コロケーション）',
    emoji: '⚽',
    strand: 'Verbs, Tense & Grammar Craft',
    gradeRange: 'G3–G9',
    summary: 'Pairing verbs naturally with activities and objects (play/go/do sports, borrow vs. lend, hear vs. listen to).',
    curriculumEvidence: 'Grounded in G3 U5 & G5 U3 sports, G6 U8 clubs, G7 U4 ("What sports do you play?"), G7 U6, G8 U3 ("happy to hear"), and G9 U1.',
    relatedSkillIds: ['skill-nouns-recognition', 'skill-can-ability-vs-request'],
    misconceptions: ['Translating 「〜をする」 as "play" for every sport ("play swimming", "play judo"), or writing "borrow me".'],
    examples: ['play soccer / go swimming / do judo', 'Can I borrow your pen?', 'listen to music / happy to hear that'],
    exceptions: ['"go bowling" uses "go" even though it involves a ball.'],
    placements: [
      { gid: 'g3', uid: 'u5', stage: 'introduced', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'Let’s Try 1 U5 introduces soccer, swimming, tennis, and sports vocabulary.' },
      { gid: 'g5', uid: 'u3', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U3 pairs verbs with sports & musical instruments ("play the recorder").' },
      { gid: 'g6', uid: 'u8', stage: 'practised', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 6 U8 pairs "join" with school clubs and sports teams.' },
      { gid: 'g7', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U4 explicitly practises "What sports do you play?".' },
      { gid: 'g7', uid: 'u6', stage: 'revisited', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 1 U6 discusses live rakugo shows and watching/listening.' },
      { gid: 'g9', uid: 'u1', stage: 'revisited', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 3 U1 discusses watching anime and listening to pop music.' },
    ],
    discoveryIds: ['mystery-sports-verbs', 'mystery-borrow-lend', 'mystery-hear-vs-listen'],
  },
  {
    id: 'skill-verbs-time',
    name: 'Daily Routines, Weather & Time Expressions',
    ja: '日常・天気・時刻の表現（仮主語 It 含む）',
    emoji: '☀️',
    strand: 'Verbs, Tense & Grammar Craft',
    gradeRange: 'G4–G7',
    summary: 'Using placeholder "It’s…" for weather and time, and describing daily schedules with frequency adverbs.',
    curriculumEvidence: 'Let’s Try 2 U2 (weather), U4 (time), U9 (daily routine), NH6 U2 (daily schedule + always/usually/sometimes), NH1 U4 (time review).',
    relatedSkillIds: ['skill-present-tense-forms', 'skill-infinitives-gerunds-modals'],
    misconceptions: ['Translating 「今日は晴れ」 as "Today is sunny" instead of natural "It’s sunny today.", or "Now is 9:30."'],
    examples: ['It’s sunny today.', 'It’s eight o’clock.', 'I usually play basketball at 3 p.m.'],
    exceptions: ['"Today is a sunny day." works when focusing on the day itself.'],
    placements: [
      { gid: 'g4', uid: 'u2', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U2 introduces weather expressions ("It’s sunny / rainy.").' },
      { gid: 'g4', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U4 "What time is it?" teaches telling time with "It’s…".' },
      { gid: 'g4', uid: 'u9', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U9 "This is my day." combines daily routine verbs with times ("at six").' },
      { gid: 'g6', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U2 "My Daily Schedule" adds frequency adverbs (always, usually, sometimes).' },
      { gid: 'g7', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U4 revisits "What time is it? — It is ___ o’clock."' },
    ],
    discoveryIds: ['mystery-dummy-it'],
  },
  {
    id: 'skill-present-tense-forms',
    name: 'Be-Verb, Present Simple & Present Continuous',
    ja: 'be動詞・一般動詞（三単現）・現在進行形の使い分け',
    emoji: '⚡',
    strand: 'Verbs, Tense & Grammar Craft',
    gradeRange: 'G7',
    summary: 'Building accurate present-tense sentences with be-verb vs. general verbs, 3rd-person singular (-s / does), and present continuous (be + -ing).',
    curriculumEvidence: 'Explicit core JHS1 grammar backbone in New Horizon 1 U0, U1, U2, U5, and U7.',
    relatedSkillIds: ['skill-verbs-time', 'skill-pronouns-reference', 'skill-past-future-perfect'],
    misconceptions: ['Combining be-verb and general verb ("I am like tennis"), dropping 3rd-person -s ("He live"), or using present simple for an action happening right now.'],
    examples: ['I am Ken. / I do not like…', 'He lives in Hawaii. / Does he speak Japanese?', 'Are you watching the tour now?'],
    exceptions: ['Stative verbs (know, like, want) rarely appear in present continuous.'],
    placements: [
      { gid: 'g7', uid: 'u0', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U0 introduces 1st-person be-verb ("I am…") and general verb ("I like… / Do you…?").' },
      { gid: 'g7', uid: 'u1', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U1 explicitly contrasts be-verb vs. general verb affirmative, negative & Yes/No questions.' },
      { gid: 'g7', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U2 extends be-verb to 3rd-person singular ("He/She is… / Is he/she…?").' },
      { gid: 'g7', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U5 explicitly teaches 3rd-person singular present (-s, does not, Does…?).' },
      { gid: 'g7', uid: 'u7', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U7 explicitly contrasts Present Simple (habit) vs. Present Continuous (happening now).' },
    ],
    discoveryIds: [],
  },
  {
    id: 'skill-past-future-perfect',
    name: 'Past, Future & Present Perfect Tenses',
    ja: '過去形・未来表現・現在完了形（経験・完了・継続）',
    emoji: '⏳',
    strand: 'Verbs, Tense & Grammar Craft',
    gradeRange: 'G6–G9',
    summary: 'Talking across time: past memories (regular/irregular & past continuous), future plans (be going to / will), and Present Perfect (experience, recent completion, duration).',
    curriculumEvidence: 'Spirals from NH6 U3 & U7 (past stories) → NH1 U9 & U10 (simple past & past continuous) → NH2 U1 (future) → NH3 U1 & U2 (Present Perfect).',
    relatedSkillIds: ['skill-present-tense-forms', 'skill-verbs-time'],
    misconceptions: ['Keeping past tense after "Did" ("Did you went?"), or using Present Perfect with a finished specific past time ("I have watched it yesterday").'],
    examples: ['I went to Kyoto. / Did you stay home?', 'I am going to visit Singapore.', 'I have watched Japanese anime twice.', 'Have you finished your homework yet?'],
    exceptions: ['American English often accepts Simple Past with "just/already/yet" ("Did you finish yet?"), whereas textbooks emphasize Present Perfect.'],
    placements: [
      { gid: 'g6', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U3 "My Weekend" introduces everyday past verbs (went, ate, saw, enjoyed).' },
      { gid: 'g6', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U7 "My Best Memory" practises narrating elementary school memories in past tense.' },
      { gid: 'g7', uid: 'u9', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U9 explicitly teaches regular (-ed), irregular past forms, and Did-questions.' },
      { gid: 'g7', uid: 'u10', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U10 teaches past be-verb (was/were) and Past Continuous (was/were + -ing).' },
      { gid: 'g8', uid: 'u0', stage: 'revisited', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 2 U0 "My Spring Vacation" revisits simple past ("I went to ___.", "I ___ ed.") via keySentences.ts, jhsQuiz.ts, quizExtra.ts & comic "Sora’s Ramen Vacation".' },
      { gid: 'g8', uid: 'u1', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U1 explicitly teaches Future ("be going to" & "will") alongside SVOO/SVOC patterns.' },
      { gid: 'g9', uid: 'u1', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U1 explicitly teaches Present Perfect for experience ("Have you ever…?").' },
      { gid: 'g9', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U2 extends Present Perfect to recent actions (just/yet) and duration (How long / for / since).' },
    ],
    discoveryIds: [],
  },
  {
    id: 'skill-infinitives-gerunds-modals',
    name: 'Infinitives, Gerunds, Modals & Dummy "It"',
    ja: '不定詞・動名詞・助動詞（have to / must）・仮主語 It',
    emoji: '🧩',
    strand: 'Verbs, Tense & Grammar Craft',
    gradeRange: 'G7–G9',
    summary: 'Expanding verbs with to-infinitives, gerunds (-ing nouns), obligation modals (have to / must), causative help/let, and preparatory "It is + adj + to…".',
    curriculumEvidence: 'Explicit JHS grammar in NH1 U8 (want/try + to), NH2 U3 (infinitives + Expletive It), NH2 U4 (have to/must + gerunds), NH2 U5 (wh- + to), and NH3 U3 (It is… for… to / causative help/let).',
    relatedSkillIds: ['skill-present-tense-forms', 'skill-can-ability-vs-request', 'skill-verbs-time'],
    misconceptions: ['Confusing "must not" (prohibition) with "do not have to" (not necessary), or adding "to" after causative "let/help + object + verb".'],
    examples: ['I use a computer to study English.', 'You do not have to speak perfect English.', 'I know how to use these products.', 'It is important for us to understand this problem.'],
    exceptions: ['"help + object" allows both bare infinitive ("helped sea otters live") and to-infinitive ("helped them to live").'],
    placements: [
      { gid: 'g7', uid: 'u8', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U8 introduces "want/try + to + verb" and linking verb + adjective.' },
      { gid: 'g8', uid: 'u3', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U3 teaches adverbial/adjectival infinitives and Expletive/Dummy "It" with infinitive.' },
      { gid: 'g8', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U4 teaches "have to / must" and gerunds as subject & object.' },
      { gid: 'g8', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U5 teaches "Wh-word + to-infinitive" ("how to use these products").' },
      { gid: 'g9', uid: 'u3', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U3 extends to "It is + adj + for + person + to verb", "want + O + to", and causative help/let.' },
    ],
    discoveryIds: ['mystery-dummy-it'],
  },
  {
    id: 'skill-clauses-comparisons-passive',
    name: 'Clauses, Comparisons, Relatives & Passive Voice',
    ja: '接続詞・比較・受動態・関係代名詞・間接疑問文・仮定法',
    emoji: '🏗️',
    strand: 'Verbs, Tense & Grammar Craft',
    gradeRange: 'G8–G9',
    summary: 'Connecting complex ideas using conjunctions (when/if/because/that), comparatives/superlatives, passive voice, relative clauses, indirect questions, and hypothetical conditionals.',
    curriculumEvidence: 'Explicit upper-JHS grammar across NH2 U2, U5, U6, U7 and NH3 U4, U5, U6.',
    relatedSkillIds: ['skill-past-future-perfect', 'skill-infinitives-gerunds-modals', 'skill-reasons-presentations'],
    misconceptions: ['Using question word order inside indirect questions ("Do you know where is the shelter?"), or double-marking comparatives ("more smaller").'],
    examples: ['I like Sapporo ramen because the soup is thick.', 'A volleyball is smaller than a basketball.', 'It is called the Cape Floral Region.', 'This is a picture I found on the internet.'],
    exceptions: ['Object relative pronouns ("the picture [that] I found") are frequently omitted in natural speech.'],
    placements: [
      { gid: 'g8', uid: 'u2', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U2 teaches When, First Conditional (If), Why/Because, and that-clauses.' },
      { gid: 'g8', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U5 practises declarative that-clauses ("I am sure that these ideas help…").' },
      { gid: 'g8', uid: 'u6', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U6 explicitly teaches comparatives (-er/more/as…as) and superlatives (-est/most).' },
      { gid: 'g8', uid: 'u7', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U7 explicitly teaches Passive Voice ("be + past participle", "be called", "will be + pp").' },
      { gid: 'g9', uid: 'u4', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U4 teaches Indirect Questions (statement word order) and past-participle modifiers.' },
      { gid: 'g9', uid: 'u5', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U5 teaches Relative Pronouns (who/which/that) and Reduced Relative Clauses.' },
      { gid: 'g9', uid: 'u6', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U6 teaches hypothetical conditionals ("If + past, would + verb") and embedded clauses.' },
    ],
    discoveryIds: [],
  },

  /* ----- STRAND 6: DISCOURSE & CULTURE ----- */
  {
    id: 'skill-greetings-introductions',
    name: 'Greetings, Self-Introductions & Describing People',
    ja: 'あいさつ・自己紹介・身近な人やヒーローの紹介',
    emoji: '👋',
    strand: 'Discourse & Culture',
    gradeRange: 'G3–G7',
    summary: 'Greeting others warmly, introducing yourself (name, country, favorites), and describing family, friends, teachers, and heroes.',
    curriculumEvidence: 'Spirals across G3 U1/U7/U9, G4 U1, G5 U1/U4/U8, G6 U1, and G7 U0/U1/U2.',
    relatedSkillIds: ['skill-pronouns-reference', 'skill-everyday-dialogues', 'skill-preferences-wishes'],
    misconceptions: ['Overusing stiff "My name is…" in casual peer greetings where "Hi, I’m…" is warmer and more natural.'],
    examples: ['Hello, I’m Ken. I’m from Japan.', 'This is my friend, Jessica.', 'My hero is my mother. She is a smart researcher.'],
    exceptions: ['"This is for you." uses "This is…" for handing over a gift, just as "This is Ken." introduces a person or phone caller.'],
    placements: [
      { gid: 'g3', uid: 'u1', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U1 "Hello!" introduces greetings, names, and countries.' },
      { gid: 'g3', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U7 "This is for you." practises polite gift-giving phrases.' },
      { gid: 'g3', uid: 'u9', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U9 "Who are you?" practises playful identity Q&A ("I’m a lion.").' },
      { gid: 'g4', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 2 U1 "Hello, world!" revisits world greetings and self-introductions.' },
      { gid: 'g5', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U1 "Hello, friends!" combines name spelling with personal introductions.' },
      { gid: 'g5', uid: 'u4', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U4 "Who is this?" introduces family & friends with personality/ability details.' },
      { gid: 'g5', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U8 "Who is your hero?" describes admired people and jobs.' },
      { gid: 'g6', uid: 'u1', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U1 "This is me!" delivers fuller multi-sentence self-introductions.' },
      { gid: 'g7', uid: 'u0', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U0 "Nice to Meet You" transitions greetings into JHS.' },
      { gid: 'g7', uid: 'u1', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U1 "Hello, Everyone!" expands self-introductions with clubs & interests.' },
    ],
    discoveryIds: [],
  },
  {
    id: 'skill-register-politeness',
    name: 'Politeness, Register & Telephone English',
    ja: '丁寧さ・場面の使い分けと電話英語',
    emoji: '📞',
    strand: 'Discourse & Culture',
    gradeRange: 'G5–G9',
    summary: 'Adjusting phrasing for friends vs. teachers vs. restaurants vs. telephone calls ("This is…", "Speaking.", "What would you like?", "Could you…?").',
    curriculumEvidence: 'Explicitly trained in NH5 Talk Tools & U6 (polite restaurant ordering), NH6 Talk Tools, NH2 U4 (homestay), and NH3 U4 (polite disaster requests).',
    relatedSkillIds: ['skill-can-ability-vs-request', 'skill-everyday-dialogues'],
    misconceptions: ['Using stiff/archaic "This is I." on the phone, or direct commands with adults or restaurant staff.'],
    examples: ['Hello, this is Renjith.', 'Speaking!', 'What would you like? — I’d like…', 'Sorry? / Pardon?'],
    exceptions: ['British English frequently uses "It’s Renjith." and "Who is that?" on the phone.'],
    placements: [
      { gid: 'g5', uid: 'talk', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 Talk Tools introduces friendly conversation starters, reactions & clarification ("Sorry? / Pardon?").' },
      { gid: 'g5', uid: 'u6', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U6 "At a restaurant." models polite "What would you like? / I’d like…".' },
      { gid: 'g6', uid: 'talk', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 Talk Tools expands natural conversational reactions & turn-taking.' },
      { gid: 'g8', uid: 'u4', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U4 "What is important in a homestay?" practises polite cross-cultural register.' },
    ],
    discoveryIds: ['mystery-telephone', 'mystery-requests'],
  },
  {
    id: 'skill-reasons-presentations',
    name: 'Explaining Reasons, Opinions & Presentations',
    ja: '理由の説明・意見発信・プレゼンテーション',
    emoji: '🎤',
    strand: 'Discourse & Culture',
    gradeRange: 'G5–G9',
    summary: 'Supporting opinions with reasons ("Why? / Because…"), comparing evidence, and presenting cultural or global topics to an audience.',
    curriculumEvidence: 'Grows from NH5 U7 (Welcome to Japan) & NH6 U4–U8 (world, nature, dreams) into NH2 U2/U5/U6/U7 (reasons, design, presentations, heritage) and NH3 U3/U5/U6.',
    relatedSkillIds: ['skill-clauses-comparisons-passive', 'skill-everyday-dialogues', 'skill-preferences-wishes'],
    misconceptions: ['Listing isolated facts without connecting them with reasons ("because", "so") or audience-friendly comparisons.'],
    examples: ['Why do you want to go to Hirosaki?', 'I like Sapporo ramen because the soup is thick.', 'A volleyball is smaller than a basketball.'],
    exceptions: ['In spoken answers, starting with "Because…" is completely natural even though formal essays prefer a full main clause.'],
    placements: [
      { gid: 'g5', uid: 'u7', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U7 "Welcome to Japan!" introduces "Why do you want to go…?" and place presentations.' },
      { gid: 'g6', uid: 'u4', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U4 "Let’s see the world." presents a country and what visitors can see/eat.' },
      { gid: 'g6', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U5 "Where is it from?" presents our links with the world.' },
      { gid: 'g6', uid: 'u6', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U6 "Save the animals." presents problems and actions for living things.' },
      { gid: 'g6', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U8 "My Future, My Dream" presents future goals with supporting likes.' },
      { gid: 'g8', uid: 'u2', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U2 explicitly teaches explaining food preferences with "Why / Because".' },
      { gid: 'g8', uid: 'u5', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U5 explains universal design benefits ("I am sure that these ideas help…").' },
      { gid: 'g8', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U6 "How can we make a good presentation?" uses comparisons & survey trivia.' },
      { gid: 'g8', uid: 'u7', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U7 presents World Heritage Sites using passive definitions & evaluations.' },
      { gid: 'g9', uid: 'u3', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U3 argues why saving endangered animals matters.' },
      { gid: 'g9', uid: 'u5', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U5 discusses "What makes a good leader?" using relative clauses.' },
      { gid: 'g9', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U6 reflects on global citizenship and shares wishes.' },
    ],
    discoveryIds: [],
  },
  {
    id: 'skill-everyday-dialogues',
    name: 'Real-World Interactive Communication & Culture',
    ja: '実生活でのやり取りと異文化コミュニケーション',
    emoji: '🌍',
    strand: 'Discourse & Culture',
    gradeRange: 'G3–G9',
    summary: 'Combining vocabulary, questions, polite requests, and cultural awareness in real dialogues, trips, homestays, and global issues.',
    curriculumEvidence: 'Capstone communicative thread uniting G3 U1, G5 U7, G6 U7, G7 U1/U8, G8 U1/U6, and G9 U2/U6.',
    relatedSkillIds: ['skill-greetings-introductions', 'skill-register-politeness', 'skill-reasons-presentations'],
    misconceptions: ['Memorizing isolated textbook lines without adapting to the partner’s actual response.'],
    examples: ['How many apples? Six apples, please! Here you are!', 'What does it mean to be a global citizen?'],
    exceptions: ['Real conversation allows short natural elliptical answers ("Six, please!", "Speaking.").'],
    placements: [
      { gid: 'g3', uid: 'u1', stage: 'introduced', provenance: 'official_textbook', confidence: 'high', evidence: 'Let’s Try 1 U1 "Hello!" initiates first intercultural greetings.' },
      { gid: 'g5', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 5 U7 "Welcome to Japan!" exchanges travel recommendations.' },
      { gid: 'g6', uid: 'u7', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 6 U7 "My Best Memory" shares personal school stories.' },
      { gid: 'g7', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U1 "Hello, Everyone!" builds two-way JHS classroom exchanges.' },
      { gid: 'g7', uid: 'u8', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 1 U8 "Think Globally, Act Locally" connects English to global volunteer work.' },
      { gid: 'g8', uid: 'u0', stage: 'practised', provenance: 'pedagogical_inference', confidence: 'medium', evidence: 'New Horizon 2 U0 introduces casual spoken markers ("actually", "by the way") for recounting spring break stories.' },
      { gid: 'g8', uid: 'u1', stage: 'practised', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U1 discusses overseas travel experiences in Singapore.' },
      { gid: 'g8', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 2 U6 "How can we make a good presentation?".' },
      { gid: 'g9', uid: 'u2', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U2 discusses ethical fashion choices & everyday consumer decisions.' },
      { gid: 'g9', uid: 'u6', stage: 'revisited', provenance: 'official_textbook', confidence: 'high', evidence: 'New Horizon 3 U6 "What does it mean to be a global citizen?".' },
    ],
    discoveryIds: ['mystery-telephone', 'mystery-hear-vs-listen', 'mystery-dummy-it'],
  },
];

/* ==================== 20 ACYCLIC PREREQUISITE EDGES ==================== */
export const SKILL_EDGES: readonly SkillPrereqEdge[] = [
  {
    fromSkillId: 'skill-alphabet-phonics',
    toSkillId: 'skill-nouns-recognition',
    provenance: 'pedagogical_inference',
    reason: 'Letter-sound awareness helps learners read and spell everyday vocabulary nouns.',
  },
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
    fromSkillId: 'skill-greetings-introductions',
    toSkillId: 'skill-pronouns-reference',
    provenance: 'pedagogical_inference',
    reason: 'Introducing yourself and friends ("I’m… / This is…") leads into 3rd-person, object, and possessive pronouns.',
  },
  {
    fromSkillId: 'skill-asking-questions',
    toSkillId: 'skill-can-ability-vs-request',
    provenance: 'pedagogical_inference',
    reason: 'Asking direct questions precedes recognizing indirect polite requests ("Can you open the window?").',
  },
  {
    fromSkillId: 'skill-asking-questions',
    toSkillId: 'skill-directions-places',
    provenance: 'pedagogical_inference',
    reason: 'Asking "Where is…?" pairs directly with giving step-by-step town directions.',
  },
  {
    fromSkillId: 'skill-nouns-recognition',
    toSkillId: 'skill-preferences-wishes',
    provenance: 'official_textbook',
    reason: 'Naming colors, foods, sports, and subjects feeds directly into "I like / I want…" expressions.',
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
  {
    fromSkillId: 'skill-verbs-time',
    toSkillId: 'skill-present-tense-forms',
    provenance: 'official_textbook',
    reason: 'Elementary daily-routine patterns ("I get up at 6") formalize into JHS1 present simple & continuous.',
  },
  {
    fromSkillId: 'skill-pronouns-reference',
    toSkillId: 'skill-present-tense-forms',
    provenance: 'official_textbook',
    reason: 'Mastering 3rd-person pronouns (he/she) underpins 3rd-person singular verb agreement (-s / does).',
  },
  {
    fromSkillId: 'skill-present-tense-forms',
    toSkillId: 'skill-past-future-perfect',
    provenance: 'official_textbook',
    reason: 'Present simple & continuous anchor the timeline before expanding to past, future, and Present Perfect.',
  },
  {
    fromSkillId: 'skill-present-tense-forms',
    toSkillId: 'skill-infinitives-gerunds-modals',
    provenance: 'official_textbook',
    reason: 'Basic verb structure precedes attaching to-infinitives, gerunds, modals, and preparatory "It".',
  },
  {
    fromSkillId: 'skill-past-future-perfect',
    toSkillId: 'skill-clauses-comparisons-passive',
    provenance: 'official_textbook',
    reason: 'Past participles and multi-tense control unlock passive voice, relative clauses, and hypothetical conditionals.',
  },
  {
    fromSkillId: 'skill-preferences-wishes',
    toSkillId: 'skill-reasons-presentations',
    provenance: 'pedagogical_inference',
    reason: 'Stating likes and wants in elementary school grows into giving reasons and structured presentations.',
  },
  {
    fromSkillId: 'skill-clauses-comparisons-passive',
    toSkillId: 'skill-reasons-presentations',
    provenance: 'suggested_progression',
    reason: 'Because-clauses, comparisons, and passive voice equip JHS students for persuasive presentations.',
  },
];

/* ==================== 5 CROSS-GRADE LEARNING RIVERS ==================== */
export const LEARNING_RIVERS: readonly LearningRiver[] = [
  {
    id: 'river-quantities',
    title: 'The Quantity & Countability River',
    ja: 'かず・可算不可算・自然な数量の川',
    strand: 'Nouns & Quantities',
    description: 'Follows how counting 1–20 in Grade 3 grows into restaurant ordering (G5), species & global foods (G6–G8).',
    spiralNote: 'Spiral development: counting, plurals, and food countability are revisited in parallel across elementary and junior high rather than mastered once.',
    provenance: 'pedagogical_inference',
    skillIds: ['skill-nouns-recognition', 'skill-singular-plural', 'skill-countability', 'skill-quantities-natural'],
    stops: [
      { gid: 'g3', uid: 'u3', label: 'G3 U3: How many? (1–20)', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-singular-plural', relationship: 'Introduces counting 1–20 paired with regular plural nouns.' },
      { gid: 'g4', uid: 'u7', label: 'G4 U7: What do you want?', stage: 'introduced', provenance: 'pedagogical_inference', skillId: 'skill-countability', relationship: 'First mixes countable fruits with uncountable salad/drink items.' },
      { gid: 'g5', uid: 'u6', label: 'G5 U6: At a restaurant', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-countability', relationship: 'Applies countability and quantities to polite restaurant orders & prices.' },
      { gid: 'g7', uid: 'u4', label: 'G7 U4: New Zealand (kiwifruit)', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-singular-plural', relationship: 'Formalizes "How many + plural noun + do you have?" and introduces zero-plural kiwifruit/sheep.' },
      { gid: 'g8', uid: 'u2', label: 'G8 U2: Local food', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-countability', relationship: 'Revisits mass/uncountable food nouns (soup, salt, soy sauce, local dishes) in essays.' },
    ],
  },
  {
    id: 'river-articles',
    title: 'The Invisible Articles River',
    ja: '冠詞（a / the / 無冠詞）の川',
    strand: 'Articles & Reference',
    description: 'Tracks how tiny determiners shift meaning from everyday items (G3–G4) to food origins (G6) and school life (G7).',
    spiralNote: 'Articles develop gradually alongside vocabulary and cultural topics; learners revisit the same contrast from new angles each year.',
    provenance: 'suggested_progression',
    skillIds: ['skill-articles-basic', 'skill-generic-vs-specific'],
    stops: [
      { gid: 'g3', uid: 'u8', label: 'G3 U8: It’s a pen / an umbrella', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-articles-basic', relationship: 'First explicit sound-based contrast between "a" and "an" for single objects.' },
      { gid: 'g4', uid: 'u5', label: 'G4 U5: Do you have a pen?', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-articles-basic', relationship: 'Practises neutral indefinite "a/an" in classroom supply questions.' },
      { gid: 'g4', uid: 'u9', label: 'G4 U9: go to school / bed', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-articles-basic', relationship: 'Introduces zero-article institutional routines ("go to school", "go to bed").' },
      { gid: 'g6', uid: 'u5', label: 'G6 U5: Where is it from?', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-generic-vs-specific', relationship: 'Contrasts specific items ("my sweater") with generic food origins ("Hamburgers are from…").' },
      { gid: 'g7', uid: 'u3', label: 'G7 U3: Our School', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-articles-basic', relationship: 'Revisits zero-article "come to school" vs. specific school buildings & symbols.' },
    ],
  },
  {
    id: 'river-politeness',
    title: 'The Requests & Real-World Communication River',
    ja: '質問・依頼・リアルな対話の川',
    strand: 'Questions & Requests',
    description: 'Connects simple greetings & questions (G3), "Can you…?" ability (G5), polite homestay requests (G8), and disaster indirect requests (G9).',
    spiralNote: 'Pragmatic politeness grows alongside grammar — the same modal "Can" shifts from ability to indirect request as social contexts widen.',
    provenance: 'pedagogical_inference',
    skillIds: ['skill-asking-questions', 'skill-can-ability-vs-request', 'skill-register-politeness', 'skill-everyday-dialogues'],
    stops: [
      { gid: 'g3', uid: 'u1', label: 'G3 U1: Hello!', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-everyday-dialogues', relationship: 'Initiates first polite greetings and cross-cultural self-introductions.' },
      { gid: 'g5', uid: 'u3', label: 'G5 U3: Can you play…?', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-can-ability-vs-request', relationship: 'Introduces "Can you…?" for physical ability, laying the foundation for later indirect requests.' },
      { gid: 'g5', uid: 'talk', label: 'G5 Talk: Polite reactions', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-register-politeness', relationship: 'Adds friendly conversation starters, reactions, and polite clarification ("Sorry? / Pardon?").' },
      { gid: 'g8', uid: 'u4', label: 'G8 U4: Homestay requests', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-can-ability-vs-request', relationship: 'Applies polite requests and register negotiation to homestay life.' },
      { gid: 'g9', uid: 'u4', label: 'G9 U4: Helping in a disaster', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-can-ability-vs-request', relationship: 'Elevates politeness to indirect requests ("I was wondering if you knew…") in emergencies.' },
    ],
  },
  {
    id: 'river-time-tense',
    title: 'The Time, Stories & Tense River',
    ja: '時刻・日常・過去・未来・現在完了の川',
    strand: 'Verbs, Tense & Grammar Craft',
    description: 'Traces how telling time (G4) and daily routines (G4–G6) expand into past memories (G6–G8 U0), future travel (G8), and Present Perfect (G9).',
    spiralNote: 'Official MEXT / New Horizon sequence: elementary introduces oral routines & past stories before JHS formalizes tense morphology and bridges into JHS2.',
    provenance: 'official_textbook',
    skillIds: ['skill-verbs-time', 'skill-present-tense-forms', 'skill-past-future-perfect'],
    stops: [
      { gid: 'g4', uid: 'u4', label: 'G4 U4: What time is it?', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-verbs-time', relationship: 'Anchors clock time ("It’s eight o’clock.") before scheduling daily routines.' },
      { gid: 'g6', uid: 'u2', label: 'G6 U2: My Daily Schedule', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-verbs-time', relationship: 'Combines present routines with frequency adverbs (always, usually, sometimes).' },
      { gid: 'g6', uid: 'u3', label: 'G6 U3: My Weekend (past)', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-past-future-perfect', relationship: 'Introduces oral past-tense story chunks (went, ate, enjoyed) in elementary school.' },
      { gid: 'g7', uid: 'u7', label: 'G7 U7: Present simple vs. -ing', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-present-tense-forms', relationship: 'Formalizes the contrast between daily habits (present simple) and live actions (present continuous).' },
      { gid: 'g7', uid: 'u9', label: 'G7 U9: Winter Vacation (past)', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-past-future-perfect', relationship: 'Formalizes regular (-ed), irregular past verbs, and Did-questions.' },
      { gid: 'g8', uid: 'u0', label: 'G8 U0: My Spring Vacation', stage: 'revisited', provenance: 'pedagogical_inference', skillId: 'skill-past-future-perfect', relationship: 'Bridges JHS1 past tense into JHS2 via spring break storytelling (verified in keySentences/comics).' },
      { gid: 'g8', uid: 'u1', label: 'G8 U1: Future (going to / will)', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-past-future-perfect', relationship: 'Expands the verb timeline forward into planned and predicted future travel.' },
      { gid: 'g9', uid: 'u1', label: 'G9 U1: Present Perfect (exp.)', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-past-future-perfect', relationship: 'Connects past experiences to the present ("Have you ever…?").' },
      { gid: 'g9', uid: 'u2', label: 'G9 U2: Present Perfect (duration)', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-past-future-perfect', relationship: 'Extends Present Perfect to recent completion (just/yet) and ongoing duration (for/since).' },
    ],
  },
  {
    id: 'river-ideas-world',
    title: 'The Preferences, Reasons & Global Voice River',
    ja: '好み・理由の説明・世界へ発信する川',
    strand: 'Discourse & Culture',
    description: 'Shows how simple "I like blue." (G3) matures into explaining reasons (G5, G8), presenting comparisons (G8), and discussing global citizenship (G9).',
    spiralNote: 'Parallel communicative growth: vocabulary, grammar clauses, and presentation confidence build together across grades.',
    provenance: 'pedagogical_inference',
    skillIds: ['skill-preferences-wishes', 'skill-clauses-comparisons-passive', 'skill-reasons-presentations', 'skill-everyday-dialogues'],
    stops: [
      { gid: 'g3', uid: 'u4', label: 'G3 U4: I like blue.', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-preferences-wishes', relationship: 'First personal opinion expression ("I like / I don’t like…").' },
      { gid: 'g5', uid: 'u7', label: 'G5 U7: Welcome to Japan (Why?)', stage: 'introduced', provenance: 'official_textbook', skillId: 'skill-reasons-presentations', relationship: 'Connects preferences to reasons ("Why do you want to go…?") in short presentations.' },
      { gid: 'g6', uid: 'u6', label: 'G6 U6: Save the animals', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-reasons-presentations', relationship: 'Expands personal presentations to social/environmental action ("Let’s save…").' },
      { gid: 'g8', uid: 'u2', label: 'G8 U2: Why & Because (food)', stage: 'practised', provenance: 'official_textbook', skillId: 'skill-reasons-presentations', relationship: 'Formalizes causal reasoning with "because" clauses.' },
      { gid: 'g8', uid: 'u6', label: 'G8 U6: Good presentation', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-reasons-presentations', relationship: 'Combines survey data and comparatives/superlatives for persuasive presentations.' },
      { gid: 'g9', uid: 'u5', label: 'G9 U5: What makes a good leader?', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-reasons-presentations', relationship: 'Defines leadership qualities using relative clauses.' },
      { gid: 'g9', uid: 'u6', label: 'G9 U6: Global citizen', stage: 'revisited', provenance: 'official_textbook', skillId: 'skill-reasons-presentations', relationship: 'Capstone global citizenship reflection uniting wishes, conditionals, and personal voice.' },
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
  u4: ['carwash'],
  u5: ['g3fruitmarket', 'g3listenfind', 'g3qa'],
  u6: ['trace', 'bubbles', 'picletters', 'showdown'],
  u7: ['g3shapes', 'g3listenfind'],
  u8: ['g3treasure', 'g3listenfind', 'g3qa'],
  u9: ['g3listenfind', 'g3qa'],
};

const SPECIAL_UNIT_GAMES: Record<string, string[]> = {
  'g4/u6': ['trace', 'bubbles', 'picletters', 'showdown'],
  'g4/u8': ['map', 'ride3d', 'monkey'],
  'g5/u5': ['map', 'ride3d', 'monkey'],
  'g5/u6': ['shop'],
  'g6/u0': ['trace', 'bubbles', 'picletters', 'showdown'],
};

export function getLaunchableActivitiesForUnit(
  gid: Grade['id'],
  u: Unit,
  wordCount: number,
  sentenceCount: number,
  hasComic = false,
): UnitActivityLink[] {
  if (u.review || wordCount === 0) return [];
  const metaMap = new Map(GAME_META.map((m) => [m.id, m]));
  const ids: Array<{ id: string; isSpecial?: boolean }> = [];
  const key = `${gid}/${u.id}`;

  if (gid === 'g3' && G3_UNIT_SPECIALS[u.id]) {
    G3_UNIT_SPECIALS[u.id]!.forEach((id) => ids.push({ id, isSpecial: true }));
  }
  if (SPECIAL_UNIT_GAMES[key]) {
    SPECIAL_UNIT_GAMES[key]!.forEach((id) => ids.push({ id, isSpecial: true }));
  }
  if (hasComic) {
    ids.push({ id: 'papercomic', isSpecial: true });
  }

  // Real core unit games verified across all non-empty units
  ids.push({ id: 'flash' }, { id: 'listen' }, { id: 'memory' });
  if (sentenceCount > 0) {
    ids.push({ id: 'sent' }, { id: 'readalong' });
  }
  if (gid === 'g5' || gid === 'g6' || gid === 'g7' || gid === 'g8' || gid === 'g9') {
    ids.push({ id: 'zombie' });
  }
  if ((gid === 'g7' || gid === 'g8' || gid === 'g9') && sentenceCount > 0) {
    ids.push({ id: 'grammarmagic', isSpecial: true }, { id: 'fsw', isSpecial: true });
  }

  const seen = new Set<string>();
  const out: UnitActivityLink[] = [];
  for (const entry of ids) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    const m = metaMap.get(entry.id);
    if (!m) continue;
    out.push({
      gameId: m.id,
      name: m.name,
      emoji: m.emoji,
      route: `${gid}/${u.id}/${m.id}`,
      tab: m.tab,
      ...(entry.isSpecial ? { isSpecial: true } : {}),
    });
  }
  return out;
}

/* ==================== CONSISTENT EVIDENCE-BASED MAPPING STATUS CALCULATOR ==================== */
function computeUnitMappingStatus(
  u: Unit,
  wordCount: number,
  sentenceCount: number,
  keyPatternCount: number,
  placements: UnitSkillPlacementDetail[],
): { status: MappingStatus; confidence: ConfidenceLevel; note: string } {
  const isGenericGoal = /^words and key sentences for this unit\.?$/i.test((u.goal || '').trim());

  // 1. Intentional review/empty placeholder -> honestly Needs Review
  if (u.review || wordCount === 0) {
    return {
      status: 'needs_review',
      confidence: 'low',
      note: 'Intentional grade-wide review placeholder in units.ts (0 words, 0 sentences, no keySentences.ts entry). Retained as needs_review rather than forced into a new skill.',
    };
  }

  // 2. No skill placements found -> Unmapped
  if (placements.length === 0) {
    return {
      status: 'unmapped',
      confidence: 'low',
      note: 'No reliable skill mapping established yet.',
    };
  }

  // 3. Incomplete data-entry unit (generic goal + sparse words/sentences in units.ts, even when supported by keySentences/comics) -> Partially Mapped
  if (isGenericGoal || (wordCount < 10 && sentenceCount === 0)) {
    return {
      status: 'partially_mapped',
      confidence: 'medium',
      note: `Mapped to ${placements.length} skill(s) via verified project sources (${keyPatternCount} keySentences.ts patterns, quizzes & comic), but units.ts still has a generic goal and ${wordCount} words / ${sentenceCount} sentences.`,
    };
  }

  // 4. Official textbook goal + vocabulary + verified sentence evidence (either >=3 units.ts sentences OR >=4 official keySentences.ts patterns) -> Fully Mapped
  const hasRichSentenceEvidence = sentenceCount >= 3 || keyPatternCount >= 4;
  const hasHighConf = placements.some((p) => p.confidence === 'high');
  if (!hasRichSentenceEvidence) {
    return {
      status: 'partially_mapped',
      confidence: hasHighConf ? 'medium' : 'low',
      note: `Official textbook goals & ${wordCount} words are mapped to ${placements.length} skill(s), but sentence evidence remains sparse (${sentenceCount} sentences, ${keyPatternCount} key patterns).`,
    };
  }

  const sentSummary =
    sentenceCount >= 3
      ? `${sentenceCount} sentences`
      : `${sentenceCount} sentence(s) in units.ts + ${keyPatternCount} official patterns in keySentences.ts`;
  return {
    status: 'fully_mapped',
    confidence: hasHighConf ? 'high' : 'medium',
    note: `Mapped to ${placements.length} skill(s) from official textbook goal, ${wordCount} words, and ${sentSummary}.`,
  };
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
    edgeCount: number;
    riverCount: number;
    discoveryCount: number;
    comicCount: number;
    connectedComicUnitCount: number;
    fullyMappedCount: number;
    partiallyMappedCount: number;
    needsReviewCount: number;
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
  let totalFullyMapped = 0;
  let totalPartiallyMapped = 0;
  let totalNeedsReview = 0;
  let totalUnmapped = 0;
  let totalConnectedComicUnits = 0;

  for (const G of DATA) {
    const reg = GRADE_REGIONS[G.id];
    const gradeUnits: UniverseUnitNode[] = [];
    let gWords = 0;
    let gSents = 0;
    let gFully = 0;
    let gPartial = 0;
    let gReview = 0;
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

      const skillPlacements: UnitSkillPlacementDetail[] = [];
      for (const sk of SKILLS) {
        for (const p of sk.placements) {
          if (p.gid === G.id && p.uid === u.id) {
            skillPlacements.push({
              skillId: sk.id,
              skillName: sk.name,
              skillEmoji: sk.emoji,
              strand: sk.strand,
              stage: p.stage,
              provenance: p.provenance,
              confidence: p.confidence,
              evidence: p.evidence,
            });
          }
        }
      }
      const skillIds = skillPlacements.map((sp) => sp.skillId);

      const discoveryIds = HIDDEN_DISCOVERIES.filter((d) =>
        d.relatedUnits.some((ru) => ru.gid === G.id && ru.uid === u.id),
      ).map((d) => d.id);

      skillIds.forEach((s) => gSkillSet.add(s));
      discoveryIds.forEach((d) => gDiscSet.add(d));

      // Accurately match real COMICS via comic.units array!
      const unitComics: UnitComicLink[] = COMICS.filter(
        (c) => c.gid === G.id && Array.isArray(c.units) && c.units.includes(u.id),
      ).map((c) => ({
        id: c.id,
        title: c.title,
        route: `${G.id}/${u.id}/papercomic`,
      }));
      if (unitComics.length > 0) totalConnectedComicUnits += 1;

      const isReviewOrEmpty = Boolean(u.review || wordCount === 0);
      const keySentencePatterns = KEY_SENTENCES[key] ?? [];
      const depth = UNIT_CURRICULUM_DEPTH[key];
      const { status: mappingStatus, confidence: mappingConfidence, note: mappingNote } = computeUnitMappingStatus(
        u,
        wordCount,
        sentenceCount,
        keySentencePatterns.length,
        skillPlacements,
      );

      if (mappingStatus === 'fully_mapped') {
        gFully += 1;
        totalFullyMapped += 1;
      } else if (mappingStatus === 'partially_mapped') {
        gPartial += 1;
        totalPartiallyMapped += 1;
      } else if (mappingStatus === 'needs_review') {
        gReview += 1;
        totalNeedsReview += 1;
      } else {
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
        keySentencePatterns,
        supplementaryExamples: depth?.supplementaryExamples ?? [],
        ...(depth
          ? {
              communicationObjective: depth.communicationObjective,
              languageFunctions: depth.languageFunctions,
              priorLearning: depth.priorLearning,
              supportsLaterLearning: depth.supportsLaterLearning,
              sourceNote: depth.sourceNote,
            }
          : {}),
        isReviewOrEmpty,
        mappingStatus,
        mappingConfidence,
        mappingNote,
        skillIds,
        skillPlacements,
        discoveryIds,
        activities: getLaunchableActivitiesForUnit(G.id, u, wordCount, sentenceCount, unitComics.length > 0),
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
      fullyMappedCount: gFully,
      partiallyMappedCount: gPartial,
      needsReviewCount: gReview,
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
      edgeCount: SKILL_EDGES.length,
      riverCount: LEARNING_RIVERS.length,
      discoveryCount: HIDDEN_DISCOVERIES.length,
      comicCount: COMICS.length,
      connectedComicUnitCount: totalConnectedComicUnits,
      fullyMappedCount: totalFullyMapped,
      partiallyMappedCount: totalPartiallyMapped,
      needsReviewCount: totalNeedsReview,
      unmappedUnitCount: totalUnmapped,
    },
  };
  return cachedUniverse;
}

export function getSkillById(id: string): SkillNode | undefined {
  return SKILLS.find((s) => s.id === id);
}

export function getSkillProficiency(id: string): SkillProficiencyProgression | undefined {
  return SKILL_PROFICIENCY_PROGRESSION[id];
}

/** Validates graph integrity: real unit/activity/discovery links, zero duplicate IDs,
    acyclic prerequisite DAG, provenance & confidence presence, and consistent mapping status. */
export function validateLearningGraph(): { ok: boolean; errors: string[] } {
  const u = buildLearningUniverse();
  const errors: string[] = [];
  const skillSet = new Set<string>();
  const discSet = new Set(u.discoveries.map((d) => d.id));
  const gameSet = new Set(GAME_META.map((m) => m.id));

  // 1. Unique skill IDs
  for (const sk of u.skills) {
    if (skillSet.has(sk.id)) {
      errors.push(`Duplicate skill ID: ${sk.id}`);
    }
    skillSet.add(sk.id);
  }

  // 2. Skill placements, related skills, discovery links, provenance & confidence
  for (const sk of u.skills) {
    const seenUnits = new Set<string>();
    for (const p of sk.placements) {
      const uk = `${p.gid}/${p.uid}`;
      if (!u.unitsByKey[uk]) {
        errors.push(`Skill ${sk.id} references unknown unit ${uk}`);
      }
      if (seenUnits.has(uk)) {
        errors.push(`Skill ${sk.id} has duplicate placement for unit ${uk}`);
      }
      seenUnits.add(uk);
      if (!p.provenance || !p.confidence || !p.evidence.trim()) {
        errors.push(`Skill ${sk.id} placement ${uk} missing provenance/confidence/evidence`);
      }
    }
    for (const rsid of sk.relatedSkillIds) {
      if (!skillSet.has(rsid)) errors.push(`Skill ${sk.id} references unknown relatedSkill ${rsid}`);
    }
    for (const did of sk.discoveryIds) {
      if (!discSet.has(did)) errors.push(`Skill ${sk.id} references unknown discovery ${did}`);
    }
  }

  // 3. Prerequisite edges valid & acyclic (DFS 3-color cycle check)
  const adj = new Map<string, string[]>();
  for (const e of u.edges) {
    if (!skillSet.has(e.fromSkillId)) errors.push(`Edge references unknown fromSkill ${e.fromSkillId}`);
    if (!skillSet.has(e.toSkillId)) errors.push(`Edge references unknown toSkill ${e.toSkillId}`);
    if (e.fromSkillId === e.toSkillId) errors.push(`Self-loop edge on ${e.fromSkillId}`);
    if (!e.provenance || !e.reason.trim()) errors.push(`Edge ${e.fromSkillId}->${e.toSkillId} missing provenance/reason`);
    const list = adj.get(e.fromSkillId) ?? [];
    list.push(e.toSkillId);
    adj.set(e.fromSkillId, list);
  }

  const color = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done
  const dfs = (node: string, path: string[]) => {
    color.set(node, 1);
    for (const next of adj.get(node) ?? []) {
      const c = color.get(next) ?? 0;
      if (c === 1) {
        errors.push(`Prerequisite cycle detected: ${[...path, next].join(' -> ')}`);
      } else if (c === 0) {
        dfs(next, [...path, next]);
      }
    }
    color.set(node, 2);
  };
  for (const sid of skillSet) {
    if ((color.get(sid) ?? 0) === 0) dfs(sid, [sid]);
  }

  // 4. Discoveries reference real units, skills, discoveries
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

  // 5. Rivers reference real units, real skills, and every stop's skillId is genuinely mapped on that unit
  for (const r of u.rivers) {
    for (const sid of r.skillIds) {
      if (!skillSet.has(sid)) errors.push(`River ${r.id} references unknown skill ${sid}`);
    }
    for (const st of r.stops) {
      const stopUnit = u.unitsByKey[`${st.gid}/${st.uid}`];
      if (!stopUnit) {
        errors.push(`River ${r.id} references unknown stop ${st.gid}/${st.uid}`);
      } else {
        if (!skillSet.has(st.skillId)) {
          errors.push(`River ${r.id} stop ${st.gid}/${st.uid} references unknown skillId ${st.skillId}`);
        } else if (!stopUnit.skillIds.includes(st.skillId)) {
          errors.push(`River ${r.id} stop ${st.gid}/${st.uid} skillId ${st.skillId} is not mapped to that unit`);
        }
        if (!st.relationship.trim()) {
          errors.push(`River ${r.id} stop ${st.gid}/${st.uid} missing relationship explanation`);
        }
      }
    }
  }

  // 5b. Every skill has a complete 6-stage cognitive progression record
  for (const sk of u.skills) {
    if (!SKILL_PROFICIENCY_PROGRESSION[sk.id]) {
      errors.push(`Skill ${sk.id} missing cognitive proficiency progression`);
    }
  }

  // 6. All unit activities reference real GAME_META IDs and valid routes
  for (const unit of Object.values(u.unitsByKey)) {
    for (const act of unit.activities) {
      if (!gameSet.has(act.gameId)) {
        errors.push(`Unit ${unit.key} references unknown gameId ${act.gameId}`);
      }
      if (!act.route.startsWith(`${unit.key}/`)) {
        errors.push(`Unit ${unit.key} has mismatched activity route ${act.route}`);
      }
    }
    if (unit.mappingStatus === 'fully_mapped' && unit.skillIds.length === 0) {
      errors.push(`Unit ${unit.key} marked fully_mapped without any skill mappings`);
    }
  }

  return { ok: errors.length === 0, errors };
}
