import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { EXPLORER_CATEGORIES, HIDDEN_DISCOVERIES, searchDiscoveries } from './hiddenEnglishData';

describe('🔬 Hidden English Phonics & Deep Drive Expansion (32 → 84) & Mount Tsukuba Single-Mountain Guard', () => {
  it('contains 84 unique, contiguous discoveries (32 original + 36 phonics + 16 deep Drive entries) with zero duplicates', () => {
    expect(HIDDEN_DISCOVERIES).toHaveLength(84);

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

    expect(numbers).toEqual(Array.from({ length: 84 }, (_, i) => i + 1));

    // Every Deep Drive discovery (#69–#84) carries explicit traceable sourceProvenance + visualPattern
    const deepDrive = HIDDEN_DISCOVERIES.filter((d) => d.number >= 69);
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
});
