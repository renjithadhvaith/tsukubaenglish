import { describe, expect, it } from 'vitest';
import { buildLearningUniverse, validateLearningGraph } from './learningGraph';
import {
  EXPLORER_CATEGORIES,
  HIDDEN_DISCOVERIES,
  getDiscoveryById,
  searchDiscoveries,
} from './hiddenEnglishData';

describe('🌌 Tsukuba Learning Universe — Learning Brain & Linguistic Validation', () => {
  it('loads all 7 real grades (Grades 3–9) and 63 real units with zero broken graph links', () => {
    const u = buildLearningUniverse();
    expect(u.grades.map((g) => g.grade)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(u.stats.unitCount).toBe(63);
    expect(u.stats.wordCount).toBeGreaterThan(2500);
    expect(u.stats.discoveryCount).toBeGreaterThanOrEqual(14);

    // Every unit, skill, edge, river, and discovery reference must be valid
    const check = validateLearningGraph();
    expect(check.errors).toEqual([]);
    expect(check.ok).toBe(true);
  });

  it('includes all 10 required Hidden English mysteries with nuanced verdicts and real linguistic accuracy', () => {
    const requiredIds = [
      'mystery-hamburger',
      'mystery-lettuce',
      'mystery-kiwifruit',
      'mystery-telephone',
      'mystery-fish',
      'mystery-bread',
      'mystery-chicken',
      'mystery-school',
      'mystery-requests',
      'mystery-one-vs-a',
    ];
    for (const id of requiredIds) {
      const d = getDiscoveryById(id);
      expect(d).toBeDefined();
      expect(d!.sources.length).toBeGreaterThan(0);
      expect(d!.whenOriginalIsCorrect.length).toBeGreaterThan(0);
      expect(d!.thinkOptions.some((o) => o.isBest)).toBe(true);
      expect(d!.transferOptions.some((o) => o.isBest)).toBe(true);
    }

    // Specific linguistic accuracy checks:
    // 1. Hamburger must NOT be falsely marked grammatically_incorrect
    expect(getDiscoveryById('mystery-hamburger')!.usageVerdict).not.toBe('grammatically_incorrect');
    // 2. Telephone English must NOT teach "This is I." as the best modern option
    const tel = getDiscoveryById('mystery-telephone')!;
    const thisIsI = tel.thinkOptions.find((o) => o.label.includes('This is I'));
    expect(thisIsI?.isBest).toBe(false);
    // 3. Fish must explain "fishes" for multiple species
    expect(getDiscoveryById('mystery-fish')!.learnerExplanation.toLowerCase()).toContain('species');
    // 4. Kiwifruit must explain regional variation
    expect(getDiscoveryById('mystery-kiwifruit')!.usageVerdict).toBe('regional_variation');
  });

  it('supports searching and filtering Hidden English discoveries by keyword, theme, and verdict', () => {
    expect(searchDiscoveries({ query: 'hamburger' }).map((d) => d.id)).toContain('mystery-hamburger');
    expect(searchDiscoveries({ query: 'telephone' }).map((d) => d.id)).toContain('mystery-telephone');
    expect(searchDiscoveries({ theme: 'Countability' }).length).toBeGreaterThanOrEqual(2);
    expect(searchDiscoveries({ verdict: 'regional_variation' }).map((d) => d.id)).toContain('mystery-kiwifruit');
    expect(searchDiscoveries({}).length).toBe(HIDDEN_DISCOVERIES.length);
  });

  it('honestly marks g6/u9 as needs_review, g8/u0 as partially_mapped via verified project sources, and Grade 7 units with full keySentences + supplementary depth', () => {
    const u = buildLearningUniverse();
    const g6u9 = u.unitsByKey['g6/u9'];
    expect(g6u9).toBeDefined();
    expect(g6u9!.isReviewOrEmpty).toBe(true);
    expect(g6u9!.mappingStatus).toBe('needs_review');
    expect(g6u9!.activities).toHaveLength(0);

    // g8/u0 has verified evidence in keySentences/jhsQuiz/comics, but generic units.ts goal -> partially_mapped
    const g8u0 = u.unitsByKey['g8/u0'];
    expect(g8u0).toBeDefined();
    expect(g8u0!.mappingStatus).toBe('partially_mapped');
    expect(g8u0!.keySentencePatterns.length).toBeGreaterThanOrEqual(2);
    expect(g8u0!.supplementaryExamples.length).toBeGreaterThanOrEqual(2);
    expect(g8u0!.skillIds).toContain('skill-past-future-perfect');

    // Grade 7 units g7/u3–g7/u9 have official keySentences + teacher-created supplementary examples + communicationObjective
    for (const uid of ['u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9']) {
      const unit = u.unitsByKey[`g7/${uid}`];
      expect(unit).toBeDefined();
      expect(unit!.mappingStatus).toBe('fully_mapped');
      expect(unit!.keySentencePatterns.length).toBeGreaterThanOrEqual(4);
      expect(unit!.supplementaryExamples.length).toBeGreaterThanOrEqual(3);
      expect(unit!.communicationObjective).toBeTruthy();
      expect(unit!.priorLearning).toBeTruthy();
      expect(unit!.supportsLaterLearning).toBeTruthy();
    }

    // Totals add up to all 63 real units
    expect(
      u.stats.fullyMappedCount +
        u.stats.partiallyMappedCount +
        u.stats.needsReviewCount +
        u.stats.unmappedUnitCount,
    ).toBe(63);
    expect(u.stats.fullyMappedCount).toBe(61);
    expect(u.stats.partiallyMappedCount).toBe(1);
    expect(u.stats.needsReviewCount).toBe(1);
    expect(u.stats.unmappedUnitCount).toBe(0);
  });

  it('expands skills (22), acyclic prerequisite edges (20), rivers (5), accurate comic matching, and provenance/confidence metadata', () => {
    const u = buildLearningUniverse();
    expect(u.stats.skillCount).toBe(22);
    expect(u.stats.edgeCount).toBe(20);
    expect(u.stats.riverCount).toBe(5);

    // Every skill has unique ID, gradeRange, curriculumEvidence, and non-empty placements with provenance & confidence
    const ids = new Set(u.skills.map((s) => s.id));
    expect(ids.size).toBe(u.skills.length);
    for (const sk of u.skills) {
      expect(sk.gradeRange.length).toBeGreaterThan(0);
      expect(sk.curriculumEvidence.length).toBeGreaterThan(0);
      expect(sk.placements.length).toBeGreaterThan(0);
      for (const p of sk.placements) {
        expect(p.provenance).toBeTruthy();
        expect(p.confidence).toBeTruthy();
        expect(p.evidence.length).toBeGreaterThan(0);
      }
    }

    // Motion comics are matched accurately via comic.units (not blindly assigned across a grade)
    expect(u.stats.connectedComicUnitCount).toBeGreaterThanOrEqual(40);
    const g5u6 = u.unitsByKey['g5/u6']!;
    expect(g5u6.comics.map((c) => c.id)).toContain('alien-restaurant');
    expect(g5u6.comics.map((c) => c.id)).not.toContain('alien-zoo');
    expect(g5u6.activities.map((a) => a.gameId)).toContain('shop');
    expect(g5u6.activities.map((a) => a.gameId)).toContain('papercomic');
  });

  it('expands Hidden English to 108 unique discoveries (14 core + 18 Drive + 36 Phonics + 16 Deep Drive + 24 Grammar) with full provenance, categories & preserved reviewStatus', () => {
    expect(HIDDEN_DISCOVERIES.length).toBe(108);

    // Unique IDs & numbers 1..108
    const ids = new Set(HIDDEN_DISCOVERIES.map((d) => d.id));
    const nums = new Set(HIDDEN_DISCOVERIES.map((d) => d.number));
    expect(ids.size).toBe(108);
    expect(nums.size).toBe(108);

    // All Explorer Categories are populated (zero empty categories)
    for (const cat of EXPLORER_CATEGORIES) {
      expect(HIDDEN_DISCOVERIES.filter((d) => d.explorerCategory === cat).length).toBeGreaterThan(0);
    }

    // Preserve #14 Dummy It linguistic review warning
    expect(getDiscoveryById('mystery-dummy-it')!.reviewStatus).toBe('needs_linguistic_review');

    // Every Drive-researched discovery (#15–#32) has traceable sourceProvenance + Elementary/JHS depth
    const driveEntries = HIDDEN_DISCOVERIES.filter((d) => d.number >= 15 && d.number <= 32);
    expect(driveEntries.length).toBe(18);
    for (const d of driveEntries) {
      expect(d.sourceProvenance?.documentTitle.trim().length).toBeGreaterThan(0);
      expect(d.sourceProvenance?.sectionHeading.trim().length).toBeGreaterThan(0);
      expect(d.elementaryExplanation?.trim().length).toBeGreaterThan(0);
      expect(d.sources.length).toBeGreaterThan(0);
      expect(d.relatedUnits.length).toBeGreaterThan(0);
      expect(d.relatedSkillIds.length).toBeGreaterThan(0);
    }

    // Category & gradeLevel search filters work
    expect(searchDiscoveries({ category: 'Sound Secrets' }).length).toBeGreaterThanOrEqual(4);
    expect(searchDiscoveries({ gradeLevel: 'Elementary' }).length).toBeGreaterThan(0);
    expect(searchDiscoveries({ query: 'yes/no' }).map((d) => d.id)).toContain('mystery-yes-no-logic');
  });
});
