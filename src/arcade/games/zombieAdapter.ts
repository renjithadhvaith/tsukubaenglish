/**
 * ZOMBIE OUTBREAK: CLASSROOM LOCKDOWN — Universal Grade, Unit, Vocabulary & Dialogue Adapter
 *
 * Stage 3: Pure TypeScript textbook integration layer connecting DATA (units.ts)
 * and KEY_PAIRS / KEY_SENTENCES (keySentences.ts) to the pure Stage 1 game engine (zombie.ts).
 *
 * Design guarantees (Stage 2.4 & Stage 3 approved specification):
 * - Zero DOM, React, network, or runtime AI dependencies.
 * - Zero duplication of textbook vocabulary (reads directly from DATA).
 * - Strict separation between `secretWord` (lexical item stored as engine `zombieWord`)
 *   and `spoken` (exact phrase inserted into the answer slot).
 * - Fail-closed eligibility: requires >= 3 approved compatible words for standard dialogues.
 * - Unit-only mode never leaks words from other units; Grade Mix preserves `originUnit` on every item.
 * - Textbook (`KEY_PAIR`) vs Teacher-authored (`CURATED_FALLBACK` / `TEACHER_OVERRIDE`) provenance
 *   is strictly separated and verified against source records.
 */

import { DATA } from '../data/units';
import { KEY_PAIRS, KEY_SENTENCES } from '../data/keySentences';
import {
  createInitialGameState,
  type AuthoritativeGameState,
  type GameMode,
} from './zombie';

export const MIN_ELIGIBLE_WORDS = 3;

export type DialogueSource =
  | 'KEY_PAIR'
  | 'UNIT_SENTENCE'
  | 'KEY_SENTENCE_DERIVED'
  | 'CURATED_FALLBACK'
  | 'TEACHER_OVERRIDE';

export type VocabScope = 'unit' | 'grade_mix';

export type UnsupportedReason =
  | 'invalid_grade_or_unit'
  | 'review_record'
  | 'talk_record'
  | 'alphabet_unit'
  | 'no_vocabulary'
  | 'no_dialogue'
  | 'no_eligible_slot_dialogue'
  | 'no_approved_words';

export type PracticeOnlyReason =
  | 'fixed_answer_no_slot'
  | 'multi_blank_answer'
  | 'question_has_blank'
  | 'unapproved_slot_semantics'
  | 'insufficient_pool_size';

export interface ResolvedVocabItem {
  vocabKey: string; // e.g. "g6/u3/Town/park"
  w: string;
  p: string;
  j: string;
  japanese: string;
  group: string;
  originUnit: string; // e.g. "g6/u3"
  scope: VocabScope;
}

export interface ApprovedWordEntry {
  vocabKey: string;
  secretWord: string;
  spoken: string;
  japanese: string;
  group: string;
  originUnit: string;
  scope: VocabScope;
  renderedAnswer: string;
}

export interface DialogueRecord {
  id: string;
  gradeId: string;
  unitId: string;
  source: DialogueSource;
  questionSource: string | null;
  answerSource: string | null;
  disclosedPatternPointer: string | null;
  provenanceLabel: string;
  questionText: string;
  answerTemplate: string;
  cleanedAnswerTemplate: string;
  isTextbook: boolean;
  hasSingleAnswerSlot: boolean;
  approvedWords: ApprovedWordEntry[];
  isZombieEligible: boolean;
  ineligibleReason: PracticeOnlyReason | null;
}

export type UnitResolutionResult =
  | {
      kind: 'eligible';
      gradeId: string;
      unitId: string;
      isMix: boolean;
      vocabulary: ResolvedVocabItem[];
      dialogue: DialogueRecord; // Primary default eligible dialogue
      eligibleDialogues: DialogueRecord[];
      practiceDialogues: DialogueRecord[];
    }
  | {
      kind: 'practice_only';
      gradeId: string;
      unitId: string;
      isMix: boolean;
      reason: PracticeOnlyReason;
      vocabulary: ResolvedVocabItem[];
      dialogue: DialogueRecord; // Primary practice dialogue
      eligibleDialogues: DialogueRecord[];
      practiceDialogues: DialogueRecord[];
    }
  | {
      kind: 'unsupported';
      gradeId: string;
      unitId: string;
      isMix: boolean;
      reason: UnsupportedReason;
      vocabulary: ResolvedVocabItem[];
      eligibleDialogues: DialogueRecord[];
      practiceDialogues: DialogueRecord[];
    };

export interface TeacherOverrideInput {
  gradeId: string;
  unitId: string;
  questionText: string;
  answerTemplate: string;
  secretWord: string;
  spoken?: string;
  teacherConfirmedNaturalEnglish: boolean;
}

export interface TeacherOverrideValidationResult {
  valid: boolean;
  isZombieEligible: boolean;
  status: 'eligible' | 'pending_confirmation' | 'rejected';
  reason?: string;
  preview: {
    question: string;
    completedAnswer: string;
  } | null;
  dialogue: DialogueRecord | null;
}

// ============================================================================
// 1. GRAMMAR & PHONETIC SAFETY HELPERS
// ============================================================================

const CONSONANT_SOUND_VOWEL_WORDS = new Set([
  'university',
  'uniform',
  'unit',
  'union',
  'unique',
  'unicorn',
  'ukulele',
  'european',
  'euro',
  'one',
]);

const VOWEL_SOUND_SILENT_H_WORDS = new Set([
  'hour',
  'honest',
  'honor',
  'honour',
  'heir',
]);

const ALLOWED_SPOKEN_PREFIXES = new Set(['a', 'an', 'the', 'my', 'our']);

/**
 * Selects 'a' or 'an' according to initial spoken phonetic sound.
 * Used as a validator to prevent article/noun mismatches; never mutates textbook text blindly.
 */
export function selectIndefiniteArticle(phrase: string): 'a' | 'an' {
  const trimmed = (phrase || '').trim().toLowerCase();
  if (!trimmed) return 'a';
  const firstToken = (trimmed.split(/[\s-]+/)[0] ?? '').replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!firstToken) return 'a';

  if (CONSONANT_SOUND_VOWEL_WORDS.has(firstToken)) return 'a';
  if (VOWEL_SOUND_SILENT_H_WORDS.has(firstToken)) return 'an';

  return 'aeiou'.includes(firstToken[0] ?? '') ? 'an' : 'a';
}

/**
 * Strips textbook blank hints such as `___(adj)` or `___(month date-st, nd, rd, th)` -> `___`.
 */
export function cleanAnswerTemplate(template: string): string {
  return String(template || '').replace(/___\([^)]*\)/g, '___');
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Checks whether `secretWord` appears as a complete lexical item inside `text` (case-insensitive).
 */
export function containsSecretWordWhole(text: string, secretWord: string): boolean {
  const cleanSecret = (secretWord || '').trim();
  if (!cleanSecret) return false;
  const pattern = new RegExp(
    `(^|[^A-Za-z0-9’'])${escapeRegExp(cleanSecret)}(?=$|[^A-Za-z0-9’'])`,
    'i'
  );
  return pattern.test(text);
}

/**
 * Renders the completed English answer by substituting `spoken` into `answerTemplate`.
 * Handles both `a/an ___` and standard `___` (including hint-annotated `___(...)`).
 */
export function renderZombieAnswer(answerTemplate: string, spoken: string): string {
  const cleaned = cleanAnswerTemplate(answerTemplate);
  const trimmedSpoken = spoken.trim();
  if (/\ba\/an\s+___/i.test(cleaned)) {
    return cleaned.replace(/\ba\/an\s+___/i, trimmedSpoken);
  }
  return cleaned.replace('___', trimmedSpoken);
}

/**
 * Validates that a `(secretWord, spoken)` pair is grammatically and lexically safe for `answerTemplate`.
 * Rejects blind pluralization, verb inflections, missing secret words, and article mismatches.
 */
export function validateApprovedForm(
  answerTemplate: string,
  secretWord: string,
  spoken: string
): { valid: boolean; reason?: string; renderedAnswer?: string } {
  const cleanSecret = (secretWord || '').trim();
  const cleanSpoken = (spoken || '').trim();

  if (!cleanSecret || !/[A-Za-z]/.test(cleanSecret)) {
    return { valid: false, reason: 'Secret word must be a non-empty English word' };
  }
  if (!cleanSpoken) {
    return { valid: false, reason: 'Spoken phrase must be non-empty' };
  }

  const cleanedTemplate = cleanAnswerTemplate(answerTemplate);
  const blanks = cleanedTemplate.match(/___/g) || [];
  if (blanks.length !== 1) {
    return { valid: false, reason: 'Answer template must contain exactly one ___ slot' };
  }

  // 1. Verify spoken is either exact secretWord (case-insensitive) or "<allowed_prefix> <secretWord>"
  //    This strictly prevents blind pluralization (-s/-es) or verb inflection (-ing/-ed).
  const lowerSecret = cleanSecret.toLowerCase();
  const lowerSpoken = cleanSpoken.toLowerCase();

  let prefix = '';
  if (lowerSpoken !== lowerSecret) {
    if (!lowerSpoken.endsWith(' ' + lowerSecret)) {
      return {
        valid: false,
        reason: `Spoken form "${cleanSpoken}" must not mutate or inflect secret word "${cleanSecret}"`,
      };
    }
    prefix = lowerSpoken.slice(0, lowerSpoken.length - lowerSecret.length).trim();
    if (!ALLOWED_SPOKEN_PREFIXES.has(prefix)) {
      return {
        valid: false,
        reason: `Unsupported prefix "${prefix}" in spoken phrase "${cleanSpoken}"`,
      };
    }
  }

  // 2. If spoken carries an indefinite article ('a' or 'an'), verify phonetic agreement
  if (prefix === 'a' || prefix === 'an') {
    const expectedArticle = selectIndefiniteArticle(cleanSecret);
    if (prefix !== expectedArticle) {
      return {
        valid: false,
        reason: `Article mismatch in spoken form "${cleanSpoken}": expected "${expectedArticle} ${cleanSecret}"`,
      };
    }
  }

  // 3. Check template-level article constraints
  const hasAAnSlash = /\ba\/an\s+___/i.test(cleanedTemplate);
  const fixedArticleMatch = !hasAAnSlash
    ? cleanedTemplate.match(/\b(a|an|the)\s+___/i)
    : null;

  if (hasAAnSlash) {
    if (prefix !== 'a' && prefix !== 'an') {
      return {
        valid: false,
        reason: `Template "${answerTemplate}" requires "a" or "an" in spoken phrase "${cleanSpoken}"`,
      };
    }
  } else if (fixedArticleMatch) {
    const templateArticle = (fixedArticleMatch[1] ?? '').toLowerCase();
    if (prefix !== '') {
      return {
        valid: false,
        reason: `Template already supplies "${templateArticle}", so spoken form "${cleanSpoken}" must not repeat "${prefix}"`,
      };
    }
    if (templateArticle === 'a' || templateArticle === 'an') {
      const expected = selectIndefiniteArticle(cleanSecret);
      if (templateArticle !== expected) {
        return {
          valid: false,
          reason: `Template fixed article "${templateArticle}" conflicts with phonetic sound of "${cleanSecret}" (requires "${expected}")`,
        };
      }
    }
  }

  const rendered = renderZombieAnswer(answerTemplate, cleanSpoken);
  if (rendered.includes('___') || /\ba\/an\b/i.test(rendered)) {
    return { valid: false, reason: 'Rendered answer still contains unreplaced placeholders' };
  }
  if (!containsSecretWordWhole(rendered, cleanSecret)) {
    return {
      valid: false,
      reason: `Rendered answer "${rendered}" does not contain secret word "${cleanSecret}"`,
    };
  }

  return { valid: true, renderedAnswer: rendered };
}

// ============================================================================
// 2. CANDIDATE CONSECUTIVE SENTENCE VETTING (u.sents)
// ============================================================================

/**
 * Vets whether two consecutive sentences in `u.sents` form a genuine Q&A pair.
 * Specifically rejects unrelated drill sequences like g7/u6 ("Do you know her?" -> "It is mine.")
 * and g9/u4 ("Do you know where the local shelter is?" -> "I was wondering if you knew...").
 */
export function vetConsecutiveSentencePair(
  question: string,
  answer: string
): { valid: boolean; reason?: string } {
  const q = (question || '').trim();
  const a = (answer || '').trim();
  if (!q.endsWith('?') || a.endsWith('?')) {
    return { valid: false, reason: 'Not a question-followed-by-statement pair' };
  }

  // Reject indirect question paraphrases (e.g. g9/u4)
  if (/^I was wondering if\b/i.test(a) || /^Tell me\b/i.test(a)) {
    return { valid: false, reason: 'Second sentence is an indirect question or command, not an answer' };
  }

  // Yes/No question concordance
  const ynMatch = q.match(/^(Do|Does|Did|Are|Is|Was|Were|Can|Have|Has|Will)\s+(you|he|she|it|they|there)\b/i);
  if (ynMatch) {
    const aux = (ynMatch[1] ?? '').toLowerCase();
    // For "Do you like blue?" -> "I don't like blue." or "Yes, I do."
    if (/^(Yes|No)\b/i.test(a)) {
      return { valid: true };
    }
    if (aux === 'do' && /^I (like|don’t like|do not like|have|want)\b/i.test(a)) {
      return { valid: true };
    }
    // Otherwise (e.g. "Do you know her?" -> "It is mine." in g7/u6), reject!
    return {
      valid: false,
      reason: `Yes/No question "${q}" does not concord with non-polar statement "${a}"`,
    };
  }

  return { valid: true };
}

// ============================================================================
// 3. VOCABULARY RESOLUTION (UNIT-ONLY & GRADE MIX)
// ============================================================================

function parseUnitVocabulary(
  gradeId: string,
  unitId: string,
  rawText: string,
  scope: VocabScope
): ResolvedVocabItem[] {
  const items: ResolvedVocabItem[] = [];
  let currentGroup = 'Words';
  const isJhs = /^g[789]$/.test(gradeId);

  String(rawText || '')
    .split(/\r?\n/)
    .forEach(rawLine => {
      const line = rawLine.trim();
      if (!line) return;
      if (line.startsWith('#')) {
        currentGroup = line.replace(/^#+\s*/, '').trim() || 'Words';
        return;
      }
      const parts = (
        line.includes('\t')
          ? line.split('\t')
          : line.includes('|')
          ? line.split('|')
          : line.split(',')
      ).map(s => s.trim());

      const w = parts[0];
      if (!w) return;
      const p = parts[1] || w;
      const j = parts[2] || '';
      const japanese = j || (isJhs ? p : '');
      const originUnit = `${gradeId}/${unitId}`;
      const vocabKey = `${originUnit}/${currentGroup}/${w}`;

      items.push({
        vocabKey,
        w,
        p,
        j,
        japanese,
        group: currentGroup,
        originUnit,
        scope,
      });
    });

  return items;
}

/**
 * Resolves the vocabulary pool for a specific `(gradeId, unitId)` or Grade Mix (`unitId === 'mix'`).
 * - Unit-only mode strictly returns items with `originUnit === "${gradeId}/${unitId}"` and `scope === 'unit'`.
 * - Grade Mix mode aggregates all non-review units in `gradeId` with `scope === 'grade_mix'`,
 *   preserving each word's exact `originUnit` and `vocabKey`.
 */
export function resolveUnitVocabulary(gradeId: string, unitId: string): ResolvedVocabItem[] {
  const grade = DATA.find(g => g.id === gradeId);
  if (!grade) return [];

  if (unitId === 'mix') {
    const out: ResolvedVocabItem[] = [];
    for (const u of grade.units) {
      if (u.review || u.id === 'talk' || u.id === 'u0') continue;
      out.push(...parseUnitVocabulary(gradeId, u.id, u.text, 'grade_mix'));
    }
    return out;
  }

  const unit = grade.units.find(u => u.id === unitId);
  if (!unit || unit.review) return [];
  return parseUnitVocabulary(gradeId, unit.id, unit.text, 'unit');
}

// ============================================================================
// 4. APPROVED PHRASE-LEVEL VOCABULARY INSERTION TABLE
// ============================================================================

interface RawApprovedSpec {
  originUnit: string;
  group: string;
  entries: Array<string | { secretWord: string; spoken: string }>;
  defaultPrefix?: '' | 'a_an' | 'the' | 'my' | 'our';
  onlyInMix?: boolean;
}

function expandSpecEntries(
  spec: RawApprovedSpec
): Array<{ originUnit: string; group: string; secretWord: string; spoken: string; onlyInMix: boolean }> {
  return spec.entries.map(entry => {
    if (typeof entry === 'string') {
      const secretWord = entry;
      let spoken = secretWord;
      if (spec.defaultPrefix === 'a_an') {
        spoken = `${selectIndefiniteArticle(secretWord)} ${secretWord}`;
      } else if (spec.defaultPrefix === 'the') {
        spoken = `the ${secretWord}`;
      } else if (spec.defaultPrefix === 'my') {
        spoken = `my ${secretWord}`;
      } else if (spec.defaultPrefix === 'our') {
        spoken = `our ${secretWord}`;
      }
      return {
        originUnit: spec.originUnit,
        group: spec.group,
        secretWord,
        spoken,
        onlyInMix: !!spec.onlyInMix,
      };
    }
    return {
      originUnit: spec.originUnit,
      group: spec.group,
      secretWord: entry.secretWord,
      spoken: entry.spoken,
      onlyInMix: !!spec.onlyInMix,
    };
  });
}

/**
 * Keyed by textbook KEY_PAIRS pointer `${gradeId}/${unitId}[${pairIndex}]`.
 * Every entry is verified against the actual unit vocabulary in `DATA`.
 */
const TEXTBOOK_APPROVED_SPECS: Record<string, RawApprovedSpec[]> = {
  'g3/u2[0]': [
    {
      originUnit: 'g3/u2',
      group: 'Feelings',
      entries: [
        'happy', 'sad', 'angry', 'sleepy', 'hungry', 'thirsty', 'tired',
        'sick', 'fine', 'great', 'hot', 'cold', 'scared', 'surprised',
      ],
    },
  ],
  'g3/u7[0]': [
    {
      originUnit: 'g3/u7',
      group: 'Shapes',
      entries: ['circle', 'triangle', 'square', 'rectangle', 'star', 'heart', 'diamond'],
    },
    {
      originUnit: 'g3/u7',
      group: 'Gifts',
      entries: ['gift', 'flower', 'cake', 'balloon', 'card'],
    },
  ],
  'g3/u8[0]': [
    {
      originUnit: 'g3/u8',
      group: 'Objects',
      // Excludes 'umbrella' (vowel sound after fixed 'a ___') and 'scissors' (plural)
      entries: [
        'pen', 'pencil', 'book', 'bag', 'ruler', 'notebook', 'clock',
        'key', 'cap', 'ball', 'bike', 'camera', 'chair', 'cup',
      ],
    },
  ],
  'g3/u9[0]': [
    {
      originUnit: 'g3/u9',
      group: 'Animals',
      // Excludes 'elephant' (vowel sound after fixed 'a ___')
      entries: [
        'dog', 'cat', 'bird', 'fish', 'rabbit', 'bear', 'lion', 'monkey',
        'panda', 'tiger', 'giraffe', 'zebra', 'horse', 'pig', 'cow',
        'frog', 'snake', 'penguin', 'koala',
      ],
    },
  ],
  'g4/u1[0]': [
    {
      originUnit: 'g4/u1',
      group: 'Countries',
      entries: [
        'Japan', 'America', 'Canada', 'Australia', 'China', 'India',
        'Brazil', 'France', 'Italy', 'Egypt', 'Germany', 'Spain',
      ],
    },
  ],
  'g4/u7[0]': [
    {
      originUnit: 'g4/u7',
      group: 'Food',
      // Countable singular consonant-sound foods fitting "I want a ___."
      entries: ['pizza', 'hamburger', 'hot dog', 'sandwich', 'salad', 'steak', 'pancake'],
    },
    {
      originUnit: 'g4/u7',
      group: 'Fruit',
      // Singular consonant-sound fruits fitting "I want a ___." (excludes 'grapes')
      entries: ['strawberry', 'banana', 'cherry', 'pineapple', 'kiwi', 'melon', 'peach'],
    },
  ],
  'g5/u1[1]': [
    {
      originUnit: 'g5/u1',
      group: 'Subjects',
      entries: [
        'English', 'Japanese', 'calligraphy', 'social studies', 'math',
        'science', 'music', 'arts and crafts', 'home economics', 'P.E.',
      ],
    },
  ],
  'g5/u2[1]': [
    {
      originUnit: 'g5/u2',
      group: 'My things',
      defaultPrefix: 'a_an',
      // Excludes plural 'soccer shoes'
      entries: [
        'bag', 'bat', 'glove', 'racket', 'umbrella', 'glass', 'mug',
        'textbook', 'comic book', 'dictionary', 'present', 'sticker',
        'ticket', 'watch', 'TV', 'computer', 'smartphone', 'tablet',
        'desk', 'chair', 'bed',
      ],
    },
    {
      originUnit: 'g5/u2',
      group: 'Stationery',
      defaultPrefix: 'a_an',
      // Excludes uncountable 'glue' and plural 'scissors'
      entries: [
        'crayon', 'marker', 'pen', 'pencil', 'pencil case', 'eraser',
        'ruler', 'stapler', 'notebook', 'pencil sharpener',
      ],
    },
  ],
  'g5/u2[2]': [
    {
      originUnit: 'g5/u2',
      group: 'My things',
      defaultPrefix: 'a_an',
      entries: [
        'bag', 'bat', 'glove', 'racket', 'umbrella', 'glass', 'mug',
        'textbook', 'comic book', 'dictionary', 'present', 'sticker',
        'ticket', 'watch', 'TV', 'computer', 'smartphone', 'tablet',
        'desk', 'chair', 'bed',
      ],
    },
    {
      originUnit: 'g5/u2',
      group: 'Stationery',
      defaultPrefix: 'a_an',
      entries: [
        'crayon', 'marker', 'pen', 'pencil', 'pencil case', 'eraser',
        'ruler', 'stapler', 'notebook', 'pencil sharpener',
      ],
    },
  ],
  'g5/u6[0]': [
    {
      originUnit: 'g5/u6',
      group: 'Food',
      entries: [
        { secretWord: 'rice', spoken: 'rice' },
        { secretWord: 'curry and rice', spoken: 'curry and rice' },
        { secretWord: 'bread', spoken: 'bread' },
        { secretWord: 'sandwich', spoken: 'a sandwich' },
        { secretWord: 'pancake', spoken: 'a pancake' },
        { secretWord: 'pizza', spoken: 'pizza' },
        { secretWord: 'hamburger', spoken: 'a hamburger' },
        { secretWord: 'hot dog', spoken: 'a hot dog' },
        { secretWord: 'French fries', spoken: 'French fries' },
        { secretWord: 'fried chicken', spoken: 'fried chicken' },
        { secretWord: 'steak', spoken: 'a steak' },
        { secretWord: 'spaghetti', spoken: 'spaghetti' },
        { secretWord: 'salad', spoken: 'a salad' },
        { secretWord: 'soup', spoken: 'soup' },
      ],
    },
    {
      originUnit: 'g5/u6',
      group: 'Japanese food',
      entries: [
        { secretWord: 'ramen', spoken: 'ramen' },
        { secretWord: 'soba', spoken: 'soba' },
        { secretWord: 'beef bowl', spoken: 'a beef bowl' },
        { secretWord: 'sushi', spoken: 'sushi' },
        { secretWord: 'tempura', spoken: 'tempura' },
      ],
    },
    {
      originUnit: 'g5/u6',
      group: 'Drinks',
      entries: ['coffee', 'tea', 'green tea', 'juice', 'soda', 'milk', 'water', 'mineral water'],
    },
    {
      originUnit: 'g5/u6',
      group: 'Dessert',
      entries: [
        { secretWord: 'cake', spoken: 'cake' },
        { secretWord: 'donut', spoken: 'a donut' },
        { secretWord: 'parfait', spoken: 'a parfait' },
        { secretWord: 'pudding', spoken: 'pudding' },
        { secretWord: 'ice cream', spoken: 'ice cream' },
      ],
    },
  ],
  'g5/u6[2]': [
    {
      originUnit: 'g5/u6',
      group: 'Drinks',
      entries: ['coffee', 'tea', 'green tea', 'juice', 'soda', 'milk', 'water', 'mineral water'],
    },
  ],
  'g5/u7[0]': [
    {
      originUnit: 'g5/u7',
      group: 'Japan places (extra)',
      entries: [
        'Hokkaido', 'Tokyo', 'Kyoto', 'Nara', 'Osaka',
        'Hiroshima', 'Okinawa', 'Hirosaki', 'Tsukuba',
      ],
    },
  ],
  'g5/u7[2]': [
    {
      originUnit: 'g5/u7',
      group: 'Seasons',
      entries: ['spring', 'summer', 'fall', 'winter'],
    },
  ],
  'g5/u7[4]': [
    {
      originUnit: 'g5/u7',
      group: 'Town',
      entries: ['castle', 'aquarium', 'museum', 'shrine', 'temple'],
    },
  ],
  'g5/u8[0]': [
    {
      originUnit: 'g5/u8',
      group: 'Jobs',
      defaultPrefix: 'a_an',
      entries: [
        'artist', 'writer', 'singer', 'comedian', 'doctor', 'nurse', 'vet',
        'zookeeper', 'cook', 'baker', 'farmer', 'police officer', 'pilot',
        'programmer', 'astronaut', 'teacher', 'researcher', 'scientist',
        'baseball player',
      ],
    },
  ],
  'g6/u1[1]': [
    {
      originUnit: 'g6/u1',
      group: 'Sports',
      entries: [
        'baseball', 'basketball', 'volleyball', 'dodgeball', 'rugby',
        'soccer', 'tennis', 'table tennis', 'badminton', 'cricket',
        'gymnastics', 'judo', 'kendo', 'sumo', 'swimming',
        'skateboarding', 'skiing',
      ],
    },
    {
      originUnit: 'g6/u1',
      group: 'Fun and play',
      entries: ['dancing', 'drawing', 'reading', 'playing the piano', 'playing video games'],
    },
  ],
  'g6/u1[4]': [
    {
      originUnit: 'g6/u1',
      group: 'My things',
      defaultPrefix: 'my',
      entries: [
        'bag', 'glove', 'racket', 'soccer shoes', 'dictionary',
        'sticker', 'ticket', 'watch', 'tablet', 'smartphone', 'computer',
      ],
    },
  ],
  'g6/u1[5]': [
    {
      originUnit: 'g6/u1',
      group: 'Sports',
      entries: [
        'baseball', 'basketball', 'volleyball', 'dodgeball', 'rugby',
        'soccer', 'tennis', 'table tennis', 'badminton', 'cricket',
        'gymnastics', 'judo', 'kendo', 'sumo', 'swimming',
        'skateboarding', 'skiing',
      ],
    },
  ],
  'g6/u2[0]': [
    {
      originUnit: 'g6/u2',
      group: 'Numbers',
      entries: ['five', 'six', 'seven', 'eight'],
    },
  ],
  'g6/u2[1]': [
    {
      originUnit: 'g6/u2',
      group: 'Numbers',
      entries: ['four', 'five', 'six', 'seven', 'eight'],
    },
  ],
  'g6/u2[2]': [
    {
      originUnit: 'g6/u2',
      group: 'Numbers',
      entries: ['eight', 'nine', 'ten', 'eleven'],
    },
  ],
  'g6/u2[4]': [
    {
      originUnit: 'g6/u2',
      group: 'Numbers',
      entries: [
        'one', 'two', 'three', 'four', 'five', 'six',
        'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
      ],
    },
  ],
  'g6/u3[0]': [
    {
      originUnit: 'g6/u3',
      group: 'Town',
      defaultPrefix: 'the',
      entries: [
        'park', 'library', 'museum', 'aquarium', 'stadium', 'zoo',
        'amusement park', 'restaurant', 'supermarket', 'castle',
        'shrine', 'temple', 'bookstore', 'convenience store',
      ],
    },
    // Grade-mix only: countries from g6/u4/World ("I went to Japan.")
    {
      originUnit: 'g6/u4',
      group: 'World',
      onlyInMix: true,
      entries: ['Japan', 'America', 'China', 'France', 'Egypt', 'Brazil', 'Australia'],
    },
  ],
  'g6/u3[1]': [
    {
      originUnit: 'g6/u3',
      group: 'Dessert',
      entries: [
        { secretWord: 'cake', spoken: 'cake' },
        { secretWord: 'donut', spoken: 'a donut' },
        { secretWord: 'parfait', spoken: 'a parfait' },
        { secretWord: 'pudding', spoken: 'pudding' },
        { secretWord: 'ice cream', spoken: 'ice cream' },
        { secretWord: 'shaved ice', spoken: 'shaved ice' },
        { secretWord: 'chocolate', spoken: 'chocolate' },
        { secretWord: 'cream puff', spoken: 'a cream puff' },
        { secretWord: 'popcorn', spoken: 'popcorn' },
        { secretWord: 'potato chips', spoken: 'potato chips' },
      ],
    },
  ],
  'g6/u3[2]': [
    // Mix-only: "What did you play?" -> "I played ___." using Sports from g6/u1
    {
      originUnit: 'g6/u1',
      group: 'Sports',
      onlyInMix: true,
      entries: [
        'baseball', 'basketball', 'volleyball', 'dodgeball', 'rugby',
        'soccer', 'tennis', 'table tennis', 'badminton', 'cricket',
      ],
    },
    {
      originUnit: 'g6/u1',
      group: 'Fun and play',
      onlyInMix: true,
      entries: ['cards', 'tag', 'hide-and-seek'],
    },
  ],
  'g6/u3[3]': [
    {
      originUnit: 'g6/u3',
      group: 'How was it?',
      entries: [
        'good', 'great', 'bad', 'nice', 'amazing',
        'fantastic', 'wonderful', 'exciting', 'interesting', 'fun',
      ],
    },
  ],
  'g6/u4[2]': [
    {
      originUnit: 'g6/u4',
      group: 'World',
      entries: ['Japan', 'America', 'China', 'France', 'Egypt', 'Brazil', 'Australia'],
    },
  ],
  'g6/u5[0]': [
    {
      originUnit: 'g6/u5',
      group: 'Clothes',
      defaultPrefix: 'a_an',
      // Singular items only; note 'uniform' gets 'a uniform' via phonetic exception
      entries: ['shirt', 'T-shirt', 'sweatshirt', 'sweater', 'uniform', 'cap', 'hat'],
    },
    {
      originUnit: 'g6/u5',
      group: 'Stationery',
      defaultPrefix: 'a_an',
      entries: [
        'crayon', 'marker', 'pen', 'pencil', 'pencil case',
        'eraser', 'ruler', 'stapler', 'notebook',
      ],
    },
  ],
  'g6/u5[1]': [
    {
      originUnit: 'g6/u5',
      group: 'World',
      entries: ['Japan', 'America', 'China', 'France', 'Egypt', 'Brazil', 'Australia'],
    },
  ],
  'g6/u5[2]': [
    {
      originUnit: 'g6/u5',
      group: 'Clothes',
      entries: ['gloves', 'socks', 'shoes', 'pants', 'jeans'],
    },
    {
      originUnit: 'g6/u5',
      group: 'Fruit and vegetables',
      entries: ['grapes'],
    },
    {
      originUnit: 'g6/u5',
      group: 'Stationery',
      entries: ['scissors'],
    },
  ],
  'g6/u6[2]': [
    {
      originUnit: 'g6/u6',
      group: 'Saving nature',
      entries: ['plant trees', 'save energy', 'use eco-friendly bags', 'recycle'],
    },
  ],
  'g6/u7[0]': [
    {
      originUnit: 'g6/u7',
      group: 'School events',
      entries: [
        { secretWord: 'field trip', spoken: 'our field trip' },
        { secretWord: 'school trip', spoken: 'our school trip' },
        { secretWord: 'chorus contest', spoken: 'the chorus contest' },
        { secretWord: 'drama festival', spoken: 'the drama festival' },
        { secretWord: 'music festival', spoken: 'the music festival' },
        { secretWord: 'school festival', spoken: 'the school festival' },
        { secretWord: 'sports day', spoken: 'sports day' },
        { secretWord: 'swimming meet', spoken: 'the swimming meet' },
        { secretWord: 'summer vacation', spoken: 'summer vacation' },
      ],
    },
  ],
  'g6/u7[3]': [
    {
      originUnit: 'g6/u7',
      group: 'How was it?',
      entries: [
        'good', 'great', 'nice', 'amazing', 'fantastic',
        'wonderful', 'exciting', 'interesting', 'fun', 'cool', 'beautiful',
      ],
    },
  ],
  'g6/u8[0]': [
    {
      originUnit: 'g6/u8',
      group: 'Jobs',
      // Template has fixed "a ___", so consonant-sound jobs only (spoken === secretWord)
      entries: [
        'singer', 'doctor', 'nurse', 'vet', 'cook', 'baker',
        'farmer', 'pilot', 'teacher', 'scientist', 'programmer', 'baseball player',
      ],
    },
  ],
  'g7/u3[2]': [
    {
      originUnit: 'g7/u3',
      group: 'Verbs',
      // Only 1 compatible word ('walk') in unit -> practice_only by Decision #1 & #3
      entries: ['walk'],
    },
  ],
  'g7/u4[1]': [
    // Mix-only: "What time is it?" -> "It is ___ o’clock." using numbers from g7/u1
    {
      originUnit: 'g7/u1',
      group: 'Nouns',
      onlyInMix: true,
      entries: [
        'one', 'two', 'three', 'four', 'five',
        'six', 'seven', 'eight', 'nine', 'eleven', 'twelve',
      ],
    },
  ],
};

// ============================================================================
// 5. TEACHER-AUTHORED CURATED FALLBACKS FOR JHS (G7–G9)
// ============================================================================

interface CuratedFallbackSpec {
  id: string;
  gradeId: string;
  unitId: string;
  questionText: string;
  answerTemplate: string;
  disclosedPatternPointer: string | null;
  specs: RawApprovedSpec[];
}

const CURATED_FALLBACK_SPECS: CuratedFallbackSpec[] = [
  {
    id: 'curated:G7-A:g7/u1',
    gradeId: 'g7',
    unitId: 'u1',
    questionText: 'What do you like?',
    answerTemplate: 'I like ___.',
    disclosedPatternPointer: "KEY_SENTENCES['g7/u1'][1]",
    specs: [
      {
        originUnit: 'g7/u1',
        group: 'Nouns',
        entries: ['rugby', 'anime', 'art', 'swimming'],
      },
    ],
  },
  {
    id: 'curated:G7-B:g7/u2',
    gradeId: 'g7',
    unitId: 'u2',
    questionText: 'Where are you from?',
    answerTemplate: 'I’m from ___.',
    disclosedPatternPointer: null,
    specs: [
      {
        originUnit: 'g7/u2',
        group: 'Nouns',
        entries: ['Canada', 'America', 'China'],
      },
    ],
  },
  {
    id: 'curated:G7-C:g7/u3',
    gradeId: 'g7',
    unitId: 'u3',
    questionText: 'What day is it today?',
    answerTemplate: 'It is ___.',
    disclosedPatternPointer: "KEY_PAIRS['g7/u3'][0][1]",
    specs: [
      {
        originUnit: 'g7/u3',
        group: 'Nouns',
        entries: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      },
    ],
  },
  {
    id: 'curated:G8-B:g8/u1',
    gradeId: 'g8',
    unitId: 'u1',
    questionText: 'Which country are you going to visit?',
    answerTemplate: 'I’m going to visit ___.',
    disclosedPatternPointer: "KEY_SENTENCES['g8/u1'][7]",
    specs: [
      {
        originUnit: 'g8/u1',
        group: 'Nouns',
        // Only 2 words in g8/u1 unit-only mode -> practice_only in unit mode!
        entries: ['Singapore', 'India'],
      },
      {
        originUnit: 'g8/u2',
        group: 'Nouns',
        // Decision #4: Italy is available ONLY in G8 Grade Mix!
        onlyInMix: true,
        entries: ['Italy'],
      },
    ],
  },
  {
    id: 'curated:G8-A:g8/u2',
    gradeId: 'g8',
    unitId: 'u2',
    questionText: 'What do you add to your ramen?',
    answerTemplate: 'I add ___ to my ramen.',
    disclosedPatternPointer: null,
    specs: [
      {
        originUnit: 'g8/u2',
        group: 'Nouns',
        entries: ['salt', 'butter', 'soy sauce', 'sauce'],
      },
    ],
  },
  {
    id: 'curated:G9-A:g9/u1',
    gradeId: 'g9',
    unitId: 'u1',
    questionText: 'What makes you happy?',
    answerTemplate: '___ makes me happy.',
    disclosedPatternPointer: "KEY_PAIRS['g9/u1'][1][0]",
    specs: [
      {
        originUnit: 'g9/u1',
        group: 'Nouns',
        entries: [
          { secretWord: 'animation', spoken: 'Animation' },
          { secretWord: 'adventure', spoken: 'Adventure' },
          { secretWord: 'fashion', spoken: 'Fashion' },
          { secretWord: 'drawing', spoken: 'Drawing' },
        ],
      },
    ],
  },
  {
    id: 'curated:G9-B:g9/u2',
    gradeId: 'g9',
    unitId: 'u2',
    questionText: 'What is your jacket made of?',
    answerTemplate: 'It is made of ___.',
    disclosedPatternPointer: null,
    specs: [
      {
        originUnit: 'g9/u2',
        group: 'Nouns',
        entries: ['wool', 'leather', 'fur'],
      },
    ],
  },
  {
    // Decision #5: Revised G9-C
    id: 'curated:G9-C:g9/u6',
    gradeId: 'g9',
    unitId: 'u6',
    questionText: 'Where would you like to help children?',
    answerTemplate: 'I would like to help children in ___.',
    disclosedPatternPointer: null,
    specs: [
      {
        originUnit: 'g9/u6',
        group: 'Nouns',
        entries: ['Afghanistan', 'Brazil', 'Thailand'],
      },
    ],
  },
];

// ============================================================================
// 6. DIALOGUE & WORD RESOLUTION ENGINE
// ============================================================================

function matchApprovedWordsAgainstPool(
  answerTemplate: string,
  specs: RawApprovedSpec[],
  pool: ResolvedVocabItem[],
  selectedUnitKey: string,
  isMix: boolean
): ApprovedWordEntry[] {
  const byKey = new Map<string, ResolvedVocabItem>();
  for (const item of pool) {
    byKey.set(item.vocabKey, item);
  }

  const out: ApprovedWordEntry[] = [];
  const seenSecret = new Set<string>();

  for (const spec of specs) {
    const expanded = expandSpecEntries(spec);
    for (const candidate of expanded) {
      if (candidate.onlyInMix && !isMix) {
        continue; // Strictly block cross-unit words in unit-only mode
      }
      if (!isMix && candidate.originUnit !== selectedUnitKey) {
        continue; // Enforce unit-only boundary
      }

      const vocabKey = `${candidate.originUnit}/${candidate.group}/${candidate.secretWord}`;
      const resolvedItem = byKey.get(vocabKey);
      if (!resolvedItem) {
        continue; // Must exist in actual resolved vocabulary pool
      }

      const check = validateApprovedForm(answerTemplate, candidate.secretWord, candidate.spoken);
      if (!check.valid || !check.renderedAnswer) {
        continue;
      }

      const dedupeKey = candidate.secretWord.toLowerCase();
      if (seenSecret.has(dedupeKey)) continue;
      seenSecret.add(dedupeKey);

      out.push({
        vocabKey: resolvedItem.vocabKey,
        secretWord: resolvedItem.w,
        spoken: candidate.spoken,
        japanese: resolvedItem.japanese,
        group: resolvedItem.group,
        originUnit: resolvedItem.originUnit,
        scope: isMix ? 'grade_mix' : 'unit',
        renderedAnswer: check.renderedAnswer,
      });
    }
  }

  return out;
}

function buildTextbookDialogueRecord(
  gradeId: string,
  unitId: string,
  pairIndex: number,
  pair: [string, string],
  pool: ResolvedVocabItem[],
  isMix: boolean
): DialogueRecord {
  const unitKey = `${gradeId}/${unitId}`;
  const pointerKey = `${unitKey}[${pairIndex}]`;
  const [questionText, answerTemplate] = pair;
  const cleanedAnswer = cleanAnswerTemplate(answerTemplate);
  const cleanedQuestion = cleanAnswerTemplate(questionText);

  const answerBlanks = (cleanedAnswer.match(/___/g) || []).length;
  const questionBlanks = (cleanedQuestion.match(/___/g) || []).length;
  const hasSingleAnswerSlot = answerBlanks === 1 && questionBlanks === 0;

  const specs = TEXTBOOK_APPROVED_SPECS[pointerKey] || [];
  const approvedWords = hasSingleAnswerSlot
    ? matchApprovedWordsAgainstPool(answerTemplate, specs, pool, unitKey, isMix)
    : [];

  let isZombieEligible = false;
  let ineligibleReason: PracticeOnlyReason | null = null;

  if (answerBlanks === 0) {
    ineligibleReason = 'fixed_answer_no_slot';
  } else if (answerBlanks > 1) {
    ineligibleReason = 'multi_blank_answer';
  } else if (questionBlanks > 0) {
    ineligibleReason = 'question_has_blank';
  } else if (approvedWords.length === 0) {
    ineligibleReason = 'unapproved_slot_semantics';
  } else if (approvedWords.length < MIN_ELIGIBLE_WORDS) {
    ineligibleReason = 'insufficient_pool_size';
  } else {
    isZombieEligible = true;
  }

  return {
    id: `textbook:${pointerKey}`,
    gradeId,
    unitId,
    source: 'KEY_PAIR',
    questionSource: `KEY_PAIRS['${unitKey}'][${pairIndex}][0]`,
    answerSource: `KEY_PAIRS['${unitKey}'][${pairIndex}][1]`,
    disclosedPatternPointer: null,
    provenanceLabel: `Textbook KEY_PAIRS['${unitKey}'][${pairIndex}]`,
    questionText,
    answerTemplate,
    cleanedAnswerTemplate: cleanedAnswer,
    isTextbook: true,
    hasSingleAnswerSlot,
    approvedWords,
    isZombieEligible,
    ineligibleReason,
  };
}

function buildCuratedDialogueRecord(
  spec: CuratedFallbackSpec,
  pool: ResolvedVocabItem[],
  isMix: boolean
): DialogueRecord {
  const unitKey = `${spec.gradeId}/${spec.unitId}`;
  const cleanedAnswer = cleanAnswerTemplate(spec.answerTemplate);
  const approvedWords = matchApprovedWordsAgainstPool(
    spec.answerTemplate,
    spec.specs,
    pool,
    unitKey,
    isMix
  );

  const isZombieEligible = approvedWords.length >= MIN_ELIGIBLE_WORDS;
  const ineligibleReason: PracticeOnlyReason | null = isZombieEligible
    ? null
    : approvedWords.length === 0
    ? 'unapproved_slot_semantics'
    : 'insufficient_pool_size';

  return {
    id: spec.id,
    gradeId: spec.gradeId,
    unitId: spec.unitId,
    source: 'CURATED_FALLBACK',
    questionSource: null,
    answerSource: null,
    disclosedPatternPointer: spec.disclosedPatternPointer,
    provenanceLabel: 'Teacher-authored curated fallback (not from textbook)',
    questionText: spec.questionText,
    answerTemplate: spec.answerTemplate,
    cleanedAnswerTemplate: cleanedAnswer,
    isTextbook: false,
    hasSingleAnswerSlot: true,
    approvedWords,
    isZombieEligible,
    ineligibleReason,
  };
}

/**
 * Resolves a `(gradeId, unitId)` or Grade Mix (`unitId === 'mix'`) into a fail-closed
 * discriminated union: `'eligible' | 'practice_only' | 'unsupported'`.
 */
export function resolveZombieUnit(gradeId: string, unitId: string): UnitResolutionResult {
  const grade = DATA.find(g => g.id === gradeId);
  if (!grade) {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: unitId === 'mix',
      reason: 'invalid_grade_or_unit',
      vocabulary: [],
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  if (unitId === 'mix') {
    const vocabulary = resolveUnitVocabulary(gradeId, 'mix');
    if (vocabulary.length === 0) {
      return {
        kind: 'unsupported',
        gradeId,
        unitId: 'mix',
        isMix: true,
        reason: 'no_vocabulary',
        vocabulary: [],
        eligibleDialogues: [],
        practiceDialogues: [],
      };
    }

    const allDialogues: DialogueRecord[] = [];
    for (const u of grade.units) {
      if (u.review || u.id === 'talk') continue;
      const kpList = KEY_PAIRS[`${gradeId}/${u.id}`] || [];
      kpList.forEach((pair, idx) => {
        allDialogues.push(
          buildTextbookDialogueRecord(gradeId, u.id, idx, pair, vocabulary, true)
        );
      });
    }
    for (const cSpec of CURATED_FALLBACK_SPECS) {
      if (cSpec.gradeId === gradeId) {
        allDialogues.push(buildCuratedDialogueRecord(cSpec, vocabulary, true));
      }
    }

    const eligibleDialogues = allDialogues.filter(d => d.isZombieEligible);
    const practiceDialogues = allDialogues.filter(d => !d.isZombieEligible);

    if (eligibleDialogues.length > 0) {
      return {
        kind: 'eligible',
        gradeId,
        unitId: 'mix',
        isMix: true,
        vocabulary,
        dialogue: eligibleDialogues[0]!,
        eligibleDialogues,
        practiceDialogues,
      };
    }
    if (practiceDialogues.length > 0) {
      return {
        kind: 'practice_only',
        gradeId,
        unitId: 'mix',
        isMix: true,
        reason: practiceDialogues[0]!.ineligibleReason || 'fixed_answer_no_slot',
        vocabulary,
        dialogue: practiceDialogues[0]!,
        eligibleDialogues: [],
        practiceDialogues,
      };
    }
    return {
      kind: 'unsupported',
      gradeId,
      unitId: 'mix',
      isMix: true,
      reason: 'no_dialogue',
      vocabulary,
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  const unit = grade.units.find(u => u.id === unitId);
  if (!unit) {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: false,
      reason: 'invalid_grade_or_unit',
      vocabulary: [],
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  if (unit.review) {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: false,
      reason: 'review_record',
      vocabulary: [],
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  if (unit.id === 'talk') {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: false,
      reason: 'talk_record',
      vocabulary: resolveUnitVocabulary(gradeId, unitId),
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  if (
    (gradeId === 'g3' && unitId === 'u6') ||
    (gradeId === 'g4' && unitId === 'u6') ||
    (gradeId === 'g6' && unitId === 'u0')
  ) {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: false,
      reason: 'alphabet_unit',
      vocabulary: resolveUnitVocabulary(gradeId, unitId),
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  const vocabulary = resolveUnitVocabulary(gradeId, unitId);
  if (vocabulary.length === 0) {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: false,
      reason: 'no_vocabulary',
      vocabulary: [],
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  const unitKey = `${gradeId}/${unitId}`;
  const kpList = KEY_PAIRS[unitKey] || [];
  const textbookDialogues = kpList.map((pair, idx) =>
    buildTextbookDialogueRecord(gradeId, unitId, idx, pair, vocabulary, false)
  );
  const curatedDialogues = CURATED_FALLBACK_SPECS.filter(
    c => c.gradeId === gradeId && c.unitId === unitId
  ).map(c => buildCuratedDialogueRecord(c, vocabulary, false));

  const allDialogues = [...textbookDialogues, ...curatedDialogues];
  if (allDialogues.length === 0) {
    return {
      kind: 'unsupported',
      gradeId,
      unitId,
      isMix: false,
      reason: 'no_dialogue',
      vocabulary,
      eligibleDialogues: [],
      practiceDialogues: [],
    };
  }

  const eligibleDialogues = allDialogues.filter(d => d.isZombieEligible);
  const practiceDialogues = allDialogues.filter(d => !d.isZombieEligible);

  if (eligibleDialogues.length > 0) {
    return {
      kind: 'eligible',
      gradeId,
      unitId,
      isMix: false,
      vocabulary,
      dialogue: eligibleDialogues[0]!,
      eligibleDialogues,
      practiceDialogues,
    };
  }

  return {
    kind: 'practice_only',
    gradeId,
    unitId,
    isMix: false,
    reason: practiceDialogues[0]!.ineligibleReason || 'fixed_answer_no_slot',
    vocabulary,
    dialogue: practiceDialogues[0]!,
    eligibleDialogues: [],
    practiceDialogues,
  };
}

// ============================================================================
// 7. TEACHER OVERRIDE VALIDATION
// ============================================================================

/**
 * Validates a teacher-authored override at the pure-logic level.
 * Requires:
 * 1. Non-empty question ending with '?'.
 * 2. Evaluated answer template with exactly one `___` placeholder.
 * 3. Grammatically valid `(secretWord, spoken)` insertion where completed answer contains `secretWord`.
 * 4. Preview of both question and completed answer.
 * 5. Explicit `teacherConfirmedNaturalEnglish === true` before becoming `isZombieEligible`.
 */
export function validateTeacherOverride(
  input: TeacherOverrideInput
): TeacherOverrideValidationResult {
  const question = (input.questionText || '').trim();
  const answerTemplate = (input.answerTemplate || '').trim();
  const secretWord = (input.secretWord || '').trim();
  const spoken = (input.spoken ?? secretWord).trim();

  if (!question || !question.endsWith('?')) {
    return {
      valid: false,
      isZombieEligible: false,
      status: 'rejected',
      reason: 'Question must be non-empty and end with "?"',
      preview: null,
      dialogue: null,
    };
  }

  const cleanedTemplate = cleanAnswerTemplate(answerTemplate);
  const blanks = cleanedTemplate.match(/___/g) || [];
  if (blanks.length !== 1) {
    return {
      valid: false,
      isZombieEligible: false,
      status: 'rejected',
      reason: 'Answer template must contain exactly one ___ placeholder',
      preview: null,
      dialogue: null,
    };
  }

  const formCheck = validateApprovedForm(answerTemplate, secretWord, spoken);
  if (!formCheck.valid || !formCheck.renderedAnswer) {
    return {
      valid: false,
      isZombieEligible: false,
      status: 'rejected',
      reason: formCheck.reason || 'Invalid secretWord or spoken insertion',
      preview: null,
      dialogue: null,
    };
  }

  const preview = {
    question,
    completedAnswer: formCheck.renderedAnswer,
  };

  const approvedEntry: ApprovedWordEntry = {
    vocabKey: `${input.gradeId}/${input.unitId}/TEACHER_OVERRIDE/${secretWord}`,
    secretWord,
    spoken,
    japanese: '',
    group: 'TEACHER_OVERRIDE',
    originUnit: `${input.gradeId}/${input.unitId}`,
    scope: input.unitId === 'mix' ? 'grade_mix' : 'unit',
    renderedAnswer: formCheck.renderedAnswer,
  };

  const isConfirmed = input.teacherConfirmedNaturalEnglish === true;

  const dialogue: DialogueRecord = {
    id: `teacher_override:${input.gradeId}/${input.unitId}`,
    gradeId: input.gradeId,
    unitId: input.unitId,
    source: 'TEACHER_OVERRIDE',
    questionSource: null,
    answerSource: null,
    disclosedPatternPointer: null,
    provenanceLabel: 'Teacher custom override (not from textbook)',
    questionText: question,
    answerTemplate,
    cleanedAnswerTemplate: cleanedTemplate,
    isTextbook: false,
    hasSingleAnswerSlot: true,
    approvedWords: [approvedEntry],
    isZombieEligible: isConfirmed,
    ineligibleReason: isConfirmed ? null : 'unapproved_slot_semantics',
  };

  if (!isConfirmed) {
    return {
      valid: true,
      isZombieEligible: false,
      status: 'pending_confirmation',
      reason: 'Teacher must review preview and confirm natural English before starting',
      preview,
      dialogue,
    };
  }

  return {
    valid: true,
    isZombieEligible: true,
    status: 'eligible',
    preview,
    dialogue,
  };
}

// ============================================================================
// 8. STAGE 1 ENGINE INTEGRATION BRIDGE
// ============================================================================

export type AdapterGameInitResult =
  | {
      ok: true;
      state: AuthoritativeGameState;
      activeDialogue: DialogueRecord;
      selectedWord: ApprovedWordEntry;
      renderedZombieAnswer: string;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Connects a resolved unit (or confirmed teacher override) to `createInitialGameState`
 * from Stage 1 (`zombie.ts`) without modifying Stage 1 engine mechanics.
 *
 * Guarantees:
 * - Refuses `unsupported` and `practice_only` results.
 * - Sets `state.zombieWord` to `selectedWord.secretWord` (never the entire `spoken` phrase).
 * - Exposes `selectedWord.spoken` and `renderedZombieAnswer` for teacher preview / zombie card.
 */
export function createZombieGameFromAdapter(
  resolution: UnitResolutionResult,
  options?: {
    dialogueId?: string;
    secretWord?: string;
    rows?: number;
    cols?: number;
    mode?: GameMode;
    minutes?: number;
    roomPin?: string;
  }
): AdapterGameInitResult {
  if (resolution.kind !== 'eligible') {
    return {
      ok: false,
      error: `Cannot start Zombie Outbreak on ${resolution.kind} unit (${resolution.gradeId}/${resolution.unitId}: ${resolution.reason})`,
    };
  }

  const dialogue = options?.dialogueId
    ? resolution.eligibleDialogues.find(d => d.id === options.dialogueId)
    : resolution.dialogue;

  if (!dialogue || !dialogue.isZombieEligible) {
    return {
      ok: false,
      error: 'Selected dialogue is not eligible for Zombie Outbreak infection encounters',
    };
  }

  if (
    dialogue.source !== 'TEACHER_OVERRIDE' &&
    dialogue.approvedWords.length < MIN_ELIGIBLE_WORDS
  ) {
    return {
      ok: false,
      error: `Dialogue requires at least ${MIN_ELIGIBLE_WORDS} approved secret words`,
    };
  }

  const selectedWord = options?.secretWord
    ? dialogue.approvedWords.find(
        w => w.secretWord.toLowerCase() === options.secretWord!.trim().toLowerCase()
      )
    : dialogue.approvedWords[0];

  if (!selectedWord) {
    return {
      ok: false,
      error: `Secret word "${options?.secretWord}" is not in the approved compatible pool for dialogue "${dialogue.id}"`,
    };
  }

  const state = createInitialGameState({
    gradeId: resolution.gradeId,
    unitId: resolution.unitId,
    ...(options?.rows !== undefined ? { rows: options.rows } : {}),
    ...(options?.cols !== undefined ? { cols: options.cols } : {}),
    zombieWord: selectedWord.secretWord, // Lexical secretWord only!
    question: dialogue.questionText,
    answerPattern: dialogue.cleanedAnswerTemplate,
    ...(options?.mode !== undefined ? { mode: options.mode } : {}),
    ...(options?.minutes !== undefined ? { minutes: options.minutes } : {}),
    ...(options?.roomPin !== undefined ? { roomPin: options.roomPin } : {}),
  });

  return {
    ok: true,
    state,
    activeDialogue: dialogue,
    selectedWord,
    renderedZombieAnswer: selectedWord.renderedAnswer,
  };
}

/**
 * Helper to inspects all records in DATA dynamically and return coverage statistics.
 */
export function inspectAllDataCoverage() {
  const records: Array<{
    key: string;
    gradeId: string;
    unitId: string;
    hasKeyPair: boolean;
    hasStructuralSlotPair: boolean;
    result: UnitResolutionResult;
  }> = [];

  for (const g of DATA) {
    for (const u of g.units) {
      const key = `${g.id}/${u.id}`;
      const kp = KEY_PAIRS[key] || [];
      const hasKeyPair = kp.length > 0;
      const hasStructuralSlotPair = kp.some(p => p[1].includes('___'));
      const result = resolveZombieUnit(g.id, u.id);
      records.push({
        key,
        gradeId: g.id,
        unitId: u.id,
        hasKeyPair,
        hasStructuralSlotPair,
        result,
      });
    }
  }

  return {
    totalRecords: records.length,
    withKeyPair: records.filter(r => r.hasKeyPair).length,
    withStructuralSlotPair: records.filter(r => r.hasStructuralSlotPair).length,
    eligibleTextbookRecords: records.filter(
      r =>
        r.result.kind === 'eligible' &&
        r.result.eligibleDialogues.some(d => d.isTextbook)
    ).length,
    eligibleCuratedOnlyRecords: records.filter(
      r =>
        r.result.kind === 'eligible' &&
        !r.result.eligibleDialogues.some(d => d.isTextbook)
    ).length,
    totalEligibleRecords: records.filter(r => r.result.kind === 'eligible').length,
    practiceOnlyRecords: records.filter(r => r.result.kind === 'practice_only').length,
    unsupportedRecords: records.filter(r => r.result.kind === 'unsupported').length,
    records,
  };
}

export { KEY_SENTENCES };
