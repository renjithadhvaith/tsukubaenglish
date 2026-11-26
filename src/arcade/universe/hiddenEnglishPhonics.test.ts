import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { EXPLORER_CATEGORIES, HIDDEN_DISCOVERIES, searchDiscoveries } from './hiddenEnglishData';

describe('🔬 Hidden English Phonics & Deep Drive Expansion (32 → 84) & Mount Tsukuba Single-Mountain Guard', () => {
  it('contains 150 unique, contiguous discoveries (32 original + 36 phonics + 16 deep Drive + 66 grammar entries) with zero duplicates', () => {
    expect(HIDDEN_DISCOVERIES).toHaveLength(150);

    const ids = new Set<string>();
    const titles = new Set<string>();
    const numbers: number[] = [];

    for (const d of HIDDEN_DISCOVERIES) {
      expect(ids.has(d.id)).toBe(false);
      expect(titles.has(d.title.toLowerCase())).toBe(false);
      ids.add(d.id);
      titles.add(d.title.toLowerCase());
      numbers.push(d.number);
      expect(d.thinkOptions.some((o) => o.isBest)).toBe(true);
      expect(d.transferOptions.some((o) => o.isBest)).toBe(true);
      expect(d.jaSummary.trim().length).toBeGreaterThan(10);
      expect(d.naturalAlternatives.length).toBeGreaterThanOrEqual(2);
    }

    expect(numbers).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));

    // Every Deep Drive discovery (#69–#84) carries explicit traceable sourceProvenance + visualPattern
    const deepDrive = HIDDEN_DISCOVERIES.filter((d) => d.number >= 69 && d.number <= 84);
    expect(deepDrive).toHaveLength(16);
    for (const d of deepDrive) {
      expect(d.sourceProvenance?.documentTitle.trim().length).toBeGreaterThan(0);
      expect(d.sourceProvenance?.sectionHeading.trim().length).toBeGreaterThan(0);
      expect(d.visualPattern?.tiles.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('populates all 6 new phonics categories with complete visual sound patterns and bilingual explanations', () => {
    const phonicsCats = [
      'Phonological Awareness',
      'Onset & Rime',
      'Consonant Workshop',
      'Vowel Lab',
      'Spelling & Syllables',
      'Pronunciation Mysteries',
    ] as const;

    let totalPhonics = 0;
    for (const cat of phonicsCats) {
      expect(EXPLORER_CATEGORIES).toContain(cat);
      const list = searchDiscoveries({ category: cat });
      expect(list.length).toBeGreaterThanOrEqual(4);
      totalPhonics += list.length;
      for (const d of list) {
        expect(d.visualPattern).toBeTruthy();
        expect(d.visualPattern!.tiles.length).toBeGreaterThanOrEqual(2);
        expect(d.elementaryExplanation?.trim().length).toBeGreaterThan(15);
      }
    }
    expect(totalPhonics).toBe(44);
  });

  it('places exactly ONE Mount Tsukuba twin-peak formation in tsukubaWorld.ts (no duplicate foreground mountain)', () => {
    const src = fs.readFileSync('src/arcade/world/tsukubaWorld.ts', 'utf8');
    const twinPeakCalls = src.match(/place\(\[twinPeaks\(/g) ?? [];
    expect(twinPeakCalls).toHaveLength(1);
  });

  it('adds 24 grammar mysteries (#85–#108) with real New Horizon units, English Folder sources and full teaching steps', () => {
    const grammar = HIDDEN_DISCOVERIES.filter((d) => d.number >= 85 && d.number <= 108);
    expect(grammar).toHaveLength(24);
    const themes = new Set(grammar.map((d) => d.theme));
    for (const t of ['Tense & Time', 'Modals & Certainty', 'Verb Patterns', 'Comparison & Adjectives', 'Passive & Doers', 'Clauses & Questions', 'Quantity & Time Words']) expect(themes.has(t as never)).toBe(true);
    for (const d of grammar) {
      expect(d.sourceProvenance?.documentTitle.trim().length).toBeGreaterThan(0);
      expect(d.sourceProvenance?.sectionHeading.trim().length).toBeGreaterThan(0);
      expect(d.visualPattern?.tiles.length).toBeGreaterThanOrEqual(2);
      expect(d.elementaryExplanation?.trim().length).toBeGreaterThan(15);
      expect(d.relatedUnits.length).toBeGreaterThan(0);
      expect(d.thinkOptions.filter((o) => o.isBest)).toHaveLength(1);
      expect(d.transferOptions.filter((o) => o.isBest)).toHaveLength(1);
      expect(d.whenOriginalIsCorrect.length).toBeGreaterThan(0);
      expect(d.reviewStatus).toBe('needs_linguistic_review'); // until Renjith checks them in class
    }
    expect(searchDiscoveries({ theme: 'Modals & Certainty' as never }).length).toBe(3);
    expect(searchDiscoveries({ query: 'been to' }).map((d) => d.id)).toContain('mystery-been-vs-gone');
  });

  it('adds 24 more junior-high mysteries (#109–#132): 8 conditionals & wishes plus core New Horizon grammar', () => {
    const jhs = HIDDEN_DISCOVERIES.filter((d) => d.number >= 109 && d.number <= 132);
    expect(jhs).toHaveLength(24);
    expect(jhs.filter((d) => d.theme === 'Conditionals & Wishes')).toHaveLength(8);
    for (const d of jhs) {
      expect(d.gradeLevel).toBe('Junior High');
      expect(d.sourceProvenance?.sectionHeading.trim().length).toBeGreaterThan(0);
      expect(d.relatedUnits.every((u) => ['g7', 'g8', 'g9'].includes(u.gid))).toBe(true);
      expect(d.thinkOptions.filter((o) => o.isBest)).toHaveLength(1);
      expect(d.transferOptions.filter((o) => o.isBest)).toHaveLength(1);
      expect(d.reviewStatus).toBe('needs_linguistic_review');
    }
    expect(searchDiscoveries({ query: 'unless' }).map((d) => d.id)).toContain('mystery-unless-if-not');
  });

  it('adds 18 more (#133–#150) with a perfect-tense focus', () => {
    const p = HIDDEN_DISCOVERIES.filter((d) => d.number >= 133);
    expect(p).toHaveLength(18);
    expect(p.filter((d) => d.theme === 'Tense & Time').length).toBeGreaterThanOrEqual(14);
    for (const d of p) {
      expect(d.relatedUnits.length).toBeGreaterThan(0);
      expect(d.thinkOptions.filter((o) => o.isBest)).toHaveLength(1);
      expect(d.transferOptions.filter((o) => o.isBest)).toHaveLength(1);
      expect(d.sourceProvenance?.sectionHeading.trim().length).toBeGreaterThan(0);
    }
    expect(searchDiscoveries({ query: 'already' }).map((d) => d.id)).toContain('mystery-already-yet-just');
  });
});
