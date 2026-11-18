// @ts-nocheck -- test file
import { describe, expect, it } from 'vitest';
import { DATA } from '../data/units';
import { KEY_PAIRS } from '../data/keySentences';
import {
  MIN_ELIGIBLE_WORDS,
  selectIndefiniteArticle,
  cleanAnswerTemplate,
  containsSecretWordWhole,
  renderZombieAnswer,
  validateApprovedForm,
  vetConsecutiveSentencePair,
  resolveUnitVocabulary,
  resolveZombieUnit,
  validateTeacherOverride,
  createZombieGameFromAdapter,
  inspectAllDataCoverage,
} from './zombieAdapter';
import {
  assignInitialZombies,
  startEncounter,
  submitJankenMove,
  evaluateQuestioner,
  evaluateAnswerer,
  createPublicState,
} from './zombie';

describe('ZOMBIE OUTBREAK — Stage 3 Textbook & Dialogue Adapter', () => {
  describe('1. Dynamic Whole-DATA Inspection & Coverage Reconciliation', () => {
    it('dynamically inspects every record in DATA without hard-coded totals and reconciles all buckets', () => {
      const expectedTotal = DATA.reduce((acc, g) => acc + g.units.length, 0);
      const cov = inspectAllDataCoverage();

      expect(cov.totalRecords).toBe(expectedTotal);
      expect(
        cov.totalEligibleRecords + cov.practiceOnlyRecords + cov.unsupportedRecords
      ).toBe(cov.totalRecords);
      expect(
        cov.eligibleTextbookRecords + cov.eligibleCuratedOnlyRecords
      ).toBe(cov.totalEligibleRecords);

      // Verify exact Stage 2.4 / Stage 3 reconciled counts
      expect(cov.totalRecords).toBe(63);
      expect(cov.withKeyPair).toBe(46);
      expect(cov.withStructuralSlotPair).toBe(26);
      // 19 textbook-eligible records (g7/u3[2] has 1 word -> practice_only by Decision #3)
      expect(cov.eligibleTextbookRecords).toBe(19);
      // 7 curated-eligible records in JHS (g7/u1, g7/u2, g7/u3 via G7-C, g8/u2, g9/u1, g9/u2, g9/u6)
      expect(cov.eligibleCuratedOnlyRecords).toBe(7);
      expect(cov.totalEligibleRecords).toBe(26);
      expect(cov.practiceOnlyRecords).toBe(21);
      expect(cov.unsupportedRecords).toBe(16);
    });

    it('returns safe unsupported results for Review, Talk, Alphabet, and zero-dialogue units', () => {
      const reviewRes = resolveZombieUnit('g6', 'u9');
      expect(reviewRes.kind).toBe('unsupported');
      if (reviewRes.kind === 'unsupported') {
        expect(reviewRes.reason).toBe('review_record');
        expect(reviewRes.eligibleDialogues).toEqual([]);
      }

      for (const [gid, uid] of [
        ['g5', 'talk'],
        ['g6', 'talk'],
      ] as const) {
        const res = resolveZombieUnit(gid, uid);
        expect(res.kind).toBe('unsupported');
        if (res.kind === 'unsupported') {
          expect(res.reason).toBe('talk_record');
        }
      }

      for (const [gid, uid] of [
        ['g3', 'u6'],
        ['g4', 'u6'],
        ['g6', 'u0'],
      ] as const) {
        const res = resolveZombieUnit(gid, uid);
        expect(res.kind).toBe('unsupported');
        if (res.kind === 'unsupported') {
          expect(res.reason).toBe('alphabet_unit');
        }
      }

      for (const [gid, uid] of [
        ['g3', 'u1'],
        ['g3', 'u3'],
        ['g3', 'u4'],
        ['g4', 'u9'],
        ['g8', 'u0'],
        ['g8', 'u3'],
        ['g8', 'u4'],
        ['g8', 'u5'],
        ['g8', 'u6'],
        ['g9', 'u3'],
      ] as const) {
        const res = resolveZombieUnit(gid, uid);
        expect(res.kind).toBe('unsupported');
        if (res.kind === 'unsupported') {
          expect(res.reason).toBe('no_dialogue');
        }
      }
    });

    it('returns practice_only for fixed-answer-only units and never marks them eligible', () => {
      for (const [gid, uid] of [
        ['g3', 'u5'],
        ['g4', 'u2'],
        ['g4', 'u5'],
        ['g5', 'u3'],
        ['g7', 'u0'],
        ['g7', 'u5'],
        ['g7', 'u6'],
        ['g7', 'u9'],
        ['g7', 'u10'],
        ['g8', 'u7'],
        ['g9', 'u4'],
        ['g9', 'u5'],
      ] as const) {
        const res = resolveZombieUnit(gid, uid);
        expect(res.kind).toBe('practice_only');
        expect(res.eligibleDialogues).toEqual([]);
      }
    });
  });

  describe('2. Minimum 3-Word Eligibility & G7/u3 / G8/u1 Decisions', () => {
    it('enforces minimum 3 approved words on every eligible dialogue across all units and mixes', () => {
      for (const g of DATA) {
        for (const u of g.units) {
          const res = resolveZombieUnit(g.id, u.id);
          for (const d of res.eligibleDialogues) {
            expect(d.isZombieEligible).toBe(true);
            expect(d.approvedWords.length).toBeGreaterThanOrEqual(MIN_ELIGIBLE_WORDS);
          }
          for (const d of res.practiceDialogues) {
            expect(d.isZombieEligible).toBe(false);
          }
        }
        const mixRes = resolveZombieUnit(g.id, 'mix');
        for (const d of mixRes.eligibleDialogues) {
          expect(d.isZombieEligible).toBe(true);
          expect(d.approvedWords.length).toBeGreaterThanOrEqual(MIN_ELIGIBLE_WORDS);
        }
      }
    });

    it('keeps G7/u3 textbook pair [2] (only "walk") practice_only by default and rejects pair [1] (two blanks)', () => {
      const res = resolveZombieUnit('g7', 'u3');
      // G7/u3 has curated G7-C (days of week) as eligible, while all 6 textbook KEY_PAIRS are practice_only
      expect(res.kind).toBe('eligible');

      const pair1 = res.practiceDialogues.find(d => d.id === 'textbook:g7/u3[1]');
      expect(pair1).toBeDefined();
      expect(pair1?.questionText).toBe('Who is your favorite ___?');
      expect(pair1?.answerTemplate).toBe('My favorite ___ is ___.');
      expect(pair1?.isZombieEligible).toBe(false);
      expect(pair1?.ineligibleReason).toBe('multi_blank_answer');

      const pair2 = res.practiceDialogues.find(d => d.id === 'textbook:g7/u3[2]');
      expect(pair2).toBeDefined();
      expect(pair2?.questionText).toBe('How do you come to school?');
      expect(pair2?.answerTemplate).toBe('I ___ to school.');
      expect(pair2?.approvedWords.map(w => w.secretWord)).toEqual(['walk']);
      expect(pair2?.isZombieEligible).toBe(false);
      expect(pair2?.ineligibleReason).toBe('insufficient_pool_size');
    });

    it('keeps G8/u1 practice_only in unit-only mode (2 words, no Italy) and makes G8-B eligible in G8 Grade Mix with Italy from g8/u2', () => {
      const unitRes = resolveZombieUnit('g8', 'u1');
      expect(unitRes.kind).toBe('practice_only');
      expect(unitRes.eligibleDialogues).toEqual([]);

      // Verify fixed textbook pair [0] ("Are you going to visit Singapore tomorrow?" -> "Yes, I am.") is practice_only
      const fixedPair = unitRes.practiceDialogues.find(d => d.id === 'textbook:g8/u1[0]');
      expect(fixedPair?.isZombieEligible).toBe(false);
      expect(fixedPair?.ineligibleReason).toBe('fixed_answer_no_slot');

      // Verify G8-B in unit-only mode has only Singapore and India (no Italy!) -> insufficient_pool_size
      const g8bUnit = unitRes.practiceDialogues.find(d => d.id === 'curated:G8-B:g8/u1');
      expect(g8bUnit).toBeDefined();
      expect(g8bUnit?.isZombieEligible).toBe(false);
      expect(g8bUnit?.ineligibleReason).toBe('insufficient_pool_size');
      expect(g8bUnit?.approvedWords.map(w => w.secretWord)).toEqual(['Singapore', 'India']);
      expect(g8bUnit?.approvedWords.some(w => w.secretWord === 'Italy')).toBe(false);

      // In G8 Grade Mix, Italy from g8/u2 joins Singapore and India -> 3 words -> eligible!
      const mixRes = resolveZombieUnit('g8', 'mix');
      expect(mixRes.kind).toBe('eligible');
      const g8bMix = mixRes.eligibleDialogues.find(d => d.id === 'curated:G8-B:g8/u1');
      expect(g8bMix).toBeDefined();
      expect(g8bMix?.isZombieEligible).toBe(true);
      expect(g8bMix?.approvedWords.map(w => w.secretWord)).toEqual([
        'Singapore',
        'India',
        'Italy',
      ]);
      const italyEntry = g8bMix?.approvedWords.find(w => w.secretWord === 'Italy');
      expect(italyEntry?.originUnit).toBe('g8/u2');
      expect(italyEntry?.scope).toBe('grade_mix');
      expect(italyEntry?.renderedAnswer).toBe('I’m going to visit Italy.');
    });
  });

  describe('3. Unit-Only vs Grade Mix Vocabulary Scope Isolation', () => {
    it('never leaks vocabulary from another unit in unit-only mode across all 63 records', () => {
      for (const g of DATA) {
        for (const u of g.units) {
          const expectedOrigin = `${g.id}/${u.id}`;
          const vocab = resolveUnitVocabulary(g.id, u.id);
          for (const item of vocab) {
            expect(item.originUnit).toBe(expectedOrigin);
            expect(item.scope).toBe('unit');
          }

          const res = resolveZombieUnit(g.id, u.id);
          for (const d of [...res.eligibleDialogues, ...res.practiceDialogues]) {
            for (const w of d.approvedWords) {
              expect(w.originUnit).toBe(expectedOrigin);
              expect(w.scope).toBe('unit');
            }
          }
        }
      }
    });

    it('excludes "Japan" and Sports from G6/u3 unit-only mode, but includes them with originUnit in G6 Grade Mix', () => {
      const g6u3 = resolveZombieUnit('g6', 'u3');
      expect(g6u3.kind).toBe('eligible');

      const wentUnit = g6u3.eligibleDialogues.find(d => d.id === 'textbook:g6/u3[0]')!;
      expect(wentUnit.approvedWords.some(w => w.secretWord === 'Japan')).toBe(false);
      expect(wentUnit.approvedWords.find(w => w.secretWord === 'park')?.renderedAnswer).toBe(
        'I went to the park.'
      );

      // Pair [2] ("What did you play?" -> "I played ___.") is practice_only in g6/u3 unit-only mode
      const playedUnit = g6u3.practiceDialogues.find(d => d.id === 'textbook:g6/u3[2]')!;
      expect(playedUnit.isZombieEligible).toBe(false);
      expect(playedUnit.approvedWords).toEqual([]);

      // In G6 Grade Mix, "Japan" (from g6/u4) and Sports (from g6/u1) become available with originUnit preserved
      const g6Mix = resolveZombieUnit('g6', 'mix');
      expect(g6Mix.kind).toBe('eligible');

      const wentMix = g6Mix.eligibleDialogues.find(d => d.id === 'textbook:g6/u3[0]')!;
      const japanWord = wentMix.approvedWords.find(w => w.secretWord === 'Japan');
      expect(japanWord).toBeDefined();
      expect(japanWord?.originUnit).toBe('g6/u4');
      expect(japanWord?.scope).toBe('grade_mix');
      expect(japanWord?.spoken).toBe('Japan');
      expect(japanWord?.renderedAnswer).toBe('I went to Japan.');

      const playedMix = g6Mix.eligibleDialogues.find(d => d.id === 'textbook:g6/u3[2]')!;
      expect(playedMix.isZombieEligible).toBe(true);
      const soccerWord = playedMix.approvedWords.find(w => w.secretWord === 'soccer');
      expect(soccerWord?.originUnit).toBe('g6/u1');
      expect(soccerWord?.renderedAnswer).toBe('I played soccer.');
    });

    it('extracts Japanese meanings accurately for both Elementary (j column) and JHS (p column)', () => {
      const g3u2Vocab = resolveUnitVocabulary('g3', 'u2');
      expect(g3u2Vocab.find(v => v.w === 'happy')?.japanese).toBe('うれしい');

      const g9u1Vocab = resolveUnitVocabulary('g9', 'u1');
      expect(g9u1Vocab.find(v => v.w === 'foreigner')?.japanese).toBe('外国人');
    });
  });

  describe('4. Secret Word vs Spoken Phrase Separation & Phrase-Level Insertion', () => {
    it('separates lexical secretWord from article/determiner spoken phrase across patterns', () => {
      // 1. Article inside spoken phrase: G5/u8 "My hero is ___."
      const g5u8 = resolveZombieUnit('g5', 'u8');
      expect(g5u8.kind).toBe('eligible');
      const heroWords = g5u8.eligibleDialogues[0].approvedWords;
      const doc = heroWords.find(w => w.secretWord === 'doctor')!;
      expect(doc.secretWord).toBe('doctor');
      expect(doc.spoken).toBe('a doctor');
      expect(doc.renderedAnswer).toBe('My hero is a doctor.');

      const astro = heroWords.find(w => w.secretWord === 'astronaut')!;
      expect(astro.secretWord).toBe('astronaut');
      expect(astro.spoken).toBe('an astronaut');
      expect(astro.renderedAnswer).toBe('My hero is an astronaut.');

      // 2. Definite article 'the' inside spoken phrase: G6/u3 "I went to ___."
      const g6u3 = resolveZombieUnit('g6', 'u3');
      const park = g6u3.eligibleDialogues[0].approvedWords.find(w => w.secretWord === 'park')!;
      expect(park.secretWord).toBe('park');
      expect(park.spoken).toBe('the park');
      expect(park.renderedAnswer).toBe('I went to the park.');

      // 3. Possessive 'my' inside spoken phrase: G6/u1[4] "My treasure is ___."
      const g6u1 = resolveZombieUnit('g6', 'u1');
      const treasureDialogue = g6u1.eligibleDialogues.find(d => d.id === 'textbook:g6/u1[4]')!;
      const watch = treasureDialogue.approvedWords.find(w => w.secretWord === 'watch')!;
      expect(watch.secretWord).toBe('watch');
      expect(watch.spoken).toBe('my watch');
      expect(watch.renderedAnswer).toBe('My treasure is my watch.');

      // 4. Zero-article country & sport: G4/u1 "I’m from ___." & G6/u1[5] "I like ___."
      const g4u1 = resolveZombieUnit('g4', 'u1');
      const japan = g4u1.eligibleDialogues[0].approvedWords.find(w => w.secretWord === 'Japan')!;
      expect(japan.secretWord).toBe('Japan');
      expect(japan.spoken).toBe('Japan');
      expect(japan.renderedAnswer).toBe('I’m from Japan.');

      const sportDialogue = g6u1.eligibleDialogues.find(d => d.id === 'textbook:g6/u1[5]')!;
      const soccer = sportDialogue.approvedWords.find(w => w.secretWord === 'soccer')!;
      expect(soccer.secretWord).toBe('soccer');
      expect(soccer.spoken).toBe('soccer');
      expect(soccer.renderedAnswer).toBe('I like soccer.');

      // 5. Template with a/an ___ notation: G5/u2[1] "I want a/an ___."
      const g5u2 = resolveZombieUnit('g5', 'u2');
      const bdayDialogue = g5u2.eligibleDialogues.find(d => d.id === 'textbook:g5/u2[1]')!;
      const umbrella = bdayDialogue.approvedWords.find(w => w.secretWord === 'umbrella')!;
      expect(umbrella.secretWord).toBe('umbrella');
      expect(umbrella.spoken).toBe('an umbrella');
      expect(umbrella.renderedAnswer).toBe('I want an umbrella.');
    });

    it('guarantees every approved word across all eligible dialogues renders valid English containing secretWord', () => {
      for (const g of DATA) {
        for (const u of g.units) {
          const res = resolveZombieUnit(g.id, u.id);
          for (const d of res.eligibleDialogues) {
            for (const w of d.approvedWords) {
              expect(containsSecretWordWhole(w.renderedAnswer, w.secretWord)).toBe(true);
              expect(w.renderedAnswer).not.toContain('___');
              expect(w.renderedAnswer).not.toMatch(/\ba\/an\b/i);
            }
          }
        }
      }
    });
  });

  describe('5. Phonetic Article Exceptions & Grammar Safety Validator', () => {
    it('handles phonetic article exceptions ("a university", "a uniform", "an hour", "an honest")', () => {
      expect(selectIndefiniteArticle('university')).toBe('a');
      expect(selectIndefiniteArticle('uniform')).toBe('a');
      expect(selectIndefiniteArticle('European')).toBe('a');
      expect(selectIndefiniteArticle('one')).toBe('a');
      expect(selectIndefiniteArticle('hour')).toBe('an');
      expect(selectIndefiniteArticle('honest')).toBe('an');
      expect(selectIndefiniteArticle('astronaut')).toBe('an');
      expect(selectIndefiniteArticle('umbrella')).toBe('an');
      expect(selectIndefiniteArticle('doctor')).toBe('a');

      // Verify G6/u5[0] ("This is ___. ") formats "uniform" as "This is a uniform."
      const g6u5 = resolveZombieUnit('g6', 'u5');
      const thisIs = g6u5.eligibleDialogues.find(d => d.id === 'textbook:g6/u5[0]')!;
      const uniform = thisIs.approvedWords.find(w => w.secretWord === 'uniform');
      expect(uniform?.spoken).toBe('a uniform');
      expect(uniform?.renderedAnswer).toBe('This is a uniform.');
    });

    it('rejects vowel-sound words after fixed "a ___" and rejects blind plural/verb mutations', () => {
      // Fixed "a ___" with vowel-sound word:
      expect(validateApprovedForm('It’s a ___.', 'umbrella', 'umbrella').valid).toBe(false);
      expect(validateApprovedForm('I’m a ___.', 'elephant', 'elephant').valid).toBe(false);
      expect(validateApprovedForm('I want to be a ___.', 'astronaut', 'astronaut').valid).toBe(
        false
      );

      // Fixed "a ___" with consonant-sound word:
      expect(validateApprovedForm('It’s a ___.', 'university', 'university').valid).toBe(true);
      expect(validateApprovedForm('It’s a ___.', 'pen', 'pen').valid).toBe(true);

      // Blind pluralization or verb inflection rejected:
      expect(validateApprovedForm('I like ___.', 'apple', 'apples').valid).toBe(false);
      expect(validateApprovedForm('I like ___.', 'swim', 'swimming').valid).toBe(false);
      expect(validateApprovedForm('I ___ yesterday.', 'go', 'goed').valid).toBe(false);

      // Wrong article in spoken form rejected:
      expect(validateApprovedForm('My hero is ___.', 'doctor', 'an doctor').valid).toBe(false);
      expect(validateApprovedForm('My hero is ___.', 'astronaut', 'a astronaut').valid).toBe(
        false
      );
      expect(validateApprovedForm('My hero is ___.', 'hour', 'a hour').valid).toBe(false);
      expect(validateApprovedForm('My hero is ___.', 'hour', 'an hour').valid).toBe(true);
    });
  });

  describe('6. Provenance, Curated Fallback Labelling & Candidate Sentence Vetting', () => {
    it('verifies every textbook KEY_PAIR pointer matches KEY_PAIRS verbatim and has isTextbook=true', () => {
      for (const g of DATA) {
        for (const u of g.units) {
          const res = resolveZombieUnit(g.id, u.id);
          for (const d of [...res.eligibleDialogues, ...res.practiceDialogues]) {
            if (d.source === 'KEY_PAIR') {
              expect(d.isTextbook).toBe(true);
              const match = d.id.match(/^textbook:([^[]+)\[(\d+)\]$/);
              expect(match).not.toBeNull();
              const [, unitKey, idxStr] = match!;
              const rawPair = KEY_PAIRS[unitKey][Number(idxStr)];
              expect(d.questionText).toBe(rawPair[0]);
              expect(d.answerTemplate).toBe(rawPair[1]);
            }
          }
        }
      }
    });

    it('clearly labels all JHS curated fallbacks as CURATED_FALLBACK with isTextbook=false, including revised G9-C', () => {
      const g9u6 = resolveZombieUnit('g9', 'u6');
      expect(g9u6.kind).toBe('eligible');
      const g9c = g9u6.dialogue;
      expect(g9c.id).toBe('curated:G9-C:g9/u6');
      expect(g9c.source).toBe('CURATED_FALLBACK');
      expect(g9c.isTextbook).toBe(false);
      expect(g9c.provenanceLabel).toContain('not from textbook');
      expect(g9c.questionText).toBe('Where would you like to help children?');
      expect(g9c.answerTemplate).toBe('I would like to help children in ___.');
      expect(g9c.approvedWords.map(w => w.secretWord)).toEqual([
        'Afghanistan',
        'Brazil',
        'Thailand',
      ]);
      expect(g9c.approvedWords[1].renderedAnswer).toBe(
        'I would like to help children in Brazil.'
      );
    });

    it('rejects false consecutive Q&A pairs in u.sents (such as g7/u6 and g9/u4)', () => {
      const g7u6 = DATA.find(g => g.id === 'g7')!.units.find(u => u.id === 'u6')!;
      expect(g7u6.sents).toEqual(['Do you know her?', 'It is mine.']);
      const checkG7u6 = vetConsecutiveSentencePair(g7u6.sents[0], g7u6.sents[1]);
      expect(checkG7u6.valid).toBe(false);

      const g9u4 = DATA.find(g => g.id === 'g9')!.units.find(u => u.id === 'u4')!;
      const checkG9u4 = vetConsecutiveSentencePair(g9u4.sents[1], g9u4.sents[2]);
      expect(checkG9u4.valid).toBe(false);
    });
  });

  describe('7. Teacher Override Validation', () => {
    it('requires single blank, valid grammar, preview, and explicit teacher confirmation before becoming eligible', () => {
      // 1. Missing placeholder rejected
      const noBlank = validateTeacherOverride({
        gradeId: 'g5',
        unitId: 'u1',
        questionText: 'Do you like pizza?',
        answerTemplate: 'Yes, I do.',
        secretWord: 'pizza',
        teacherConfirmedNaturalEnglish: true,
      });
      expect(noBlank.valid).toBe(false);
      expect(noBlank.isZombieEligible).toBe(false);

      // 2. Unconfirmed override returns preview + pending_confirmation, NOT eligible
      const unconfirmed = validateTeacherOverride({
        gradeId: 'g5',
        unitId: 'u8',
        questionText: 'Who is your hero?',
        answerTemplate: 'My hero is ___.',
        secretWord: 'doctor',
        spoken: 'a doctor',
        teacherConfirmedNaturalEnglish: false,
      });
      expect(unconfirmed.valid).toBe(true);
      expect(unconfirmed.status).toBe('pending_confirmation');
      expect(unconfirmed.isZombieEligible).toBe(false);
      expect(unconfirmed.preview).toEqual({
        question: 'Who is your hero?',
        completedAnswer: 'My hero is a doctor.',
      });

      // 3. Confirmed override is eligible and retains TEACHER_OVERRIDE provenance
      const confirmed = validateTeacherOverride({
        gradeId: 'g5',
        unitId: 'u8',
        questionText: 'Who is your hero?',
        answerTemplate: 'My hero is ___.',
        secretWord: 'doctor',
        spoken: 'a doctor',
        teacherConfirmedNaturalEnglish: true,
      });
      expect(confirmed.valid).toBe(true);
      expect(confirmed.status).toBe('eligible');
      expect(confirmed.isZombieEligible).toBe(true);
      expect(confirmed.dialogue?.source).toBe('TEACHER_OVERRIDE');
      expect(confirmed.dialogue?.isTextbook).toBe(false);
    });
  });

  describe('8. Stage 1.1 Engine Integration (createInitialGameState)', () => {
    it('connects an eligible unit to the unchanged Stage 1 engine with lexical secretWord as zombieWord', () => {
      const res = resolveZombieUnit('g5', 'u8');
      const init = createZombieGameFromAdapter(res, {
        secretWord: 'astronaut',
        rows: 3,
        cols: 3,
      });

      expect(init.ok).toBe(true);
      if (!init.ok) return;

      // Engine zombieWord is lexical secretWord ("astronaut"), NOT spoken phrase ("an astronaut")
      expect(init.state.zombieWord).toBe('astronaut');
      expect(init.selectedWord.secretWord).toBe('astronaut');
      expect(init.selectedWord.spoken).toBe('an astronaut');
      expect(init.renderedZombieAnswer).toBe('My hero is an astronaut.');
      expect(init.state.dialogue.question).toBe('Who is your hero?');
      expect(init.state.dialogue.answerPattern).toBe('My hero is ___.');

      // Run a full encounter on the Stage 1 engine and verify public sanitizer safety
      assignInitialZombies(init.state, [1]);
      const pubBefore = createPublicState(init.state);
      expect(JSON.stringify(pubBefore)).not.toContain('astronaut');

      startEncounter(init.state, 1, 2);
      submitJankenMove(init.state, 1, 'rock');
      submitJankenMove(init.state, 2, 'scissors'); // Zombie (seat 1) wins Janken and answers
      evaluateQuestioner(init.state, 'correct');
      evaluateAnswerer(init.state, 'correct');

      expect(init.state.activeEncounter?.wasInfectionApplied).toBe(true);
      expect(init.state.seats.find(s => s.id === 2)?.role).toBe('revealed_zombie');
    });

    it('refuses to start a game from practice_only or unsupported units', () => {
      const practiceRes = resolveZombieUnit('g8', 'u1');
      const practiceInit = createZombieGameFromAdapter(practiceRes);
      expect(practiceInit.ok).toBe(false);

      const unsupportedRes = resolveZombieUnit('g6', 'u9');
      const unsupportedInit = createZombieGameFromAdapter(unsupportedRes);
      expect(unsupportedInit.ok).toBe(false);
    });
  });
});
