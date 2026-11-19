import { describe, expect, it } from 'vitest';
import { buildLearningUniverse, validateLearningGraph } from './learningGraph';
import { HIDDEN_DISCOVERIES, getDiscoveryById, searchDiscoveries } from './hiddenEnglishData';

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

  it('honestly marks empty/review units (e.g. g6/u9 Review) as sparse rather than faking curriculum data', () => {
    const u = buildLearningUniverse();
    const g6u9 = u.unitsByKey['g6/u9'];
    expect(g6u9).toBeDefined();
    expect(g6u9!.isReviewOrEmpty).toBe(true);
    expect(g6u9!.activities).toHaveLength(0);
  });
});
