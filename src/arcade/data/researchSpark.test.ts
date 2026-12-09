import { requiredAt } from '../lib/arrays';
import { describe, it, expect } from 'vitest';
import { PAPERS, RS_THEMES, buildPrompt } from './researchSpark';

describe('Research Spark papers', () => {
  it('has enough papers, all well-formed', () => {
    expect(PAPERS.length).toBeGreaterThanOrEqual(30);
    for (const p of PAPERS) {
      expect(p.url, p.id).toMatch(/^https?:\/\//);
      expect(p.year, p.id).toBeGreaterThanOrEqual(2023);
      expect(RS_THEMES[p.theme], p.id).toBeTruthy();
      for (const k of ['title', 'authors', 'venue', 'summary', 'whyKids', 'idea'] as const) expect(p[k].trim().length, p.id + '.' + k).toBeGreaterThan(5);
    }
  });
  it('has unique ids and urls', () => {
    expect(new Set(PAPERS.map(p => p.id)).size).toBe(PAPERS.length);
    expect(new Set(PAPERS.map(p => p.url)).size).toBe(PAPERS.length);
  });
  it('every theme has at least one paper', () => {
    for (const t of Object.keys(RS_THEMES)) expect(PAPERS.some(p => p.theme === t), t).toBe(true);
  });
  it('builds a prompt with the paper and the house rules', () => {
    const p = requiredAt(PAPERS, 0); const s = buildPrompt(p);
    for (const bit of [p.title, p.url, 'Sky Lantern Night', 'No new dependencies', 'Tsunagi', 'upload/main', 'wait for me to pick']) expect(s).toContain(bit);
  });
});
