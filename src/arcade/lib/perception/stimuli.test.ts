/* 🔬 The real recordings (Kokoro, checked 18 Dec 2026 — see docs/perception-stimuli.md): every letter has the SAME
   voice × speed set, so a voice or speed can never give the answer away; every file exists; the engine can build
   balanced ES and JHS sessions from them. */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import STIM from './stimuli.json';
import { schedule, longestRun, type Stimulus } from './engine';

const S = STIM as Stimulus[];
const setOf = (l: string) => S.filter(s => s.letter === l).map(s => `${s.voice}@${s.speed}`).sort().join(',');

describe('perception recordings', () => {
  it('R and O (and every filler) share one voice × speed set, American Kokoro only', () => {
    for (const l of ['O', 'A', 'K', 'S', 'T']) expect(setOf(l)).toBe(setOf('R'));
    expect(S.filter(s => s.letter === 'R').length).toBe(5);
    expect(S.every(s => s.source === 'kokoro' && s.accent === 'us')).toBe(true);
  });
  it('every file is shipped, with a sane length', () => {
    for (const s of S) { expect(existsSync('public' + s.src), s.id).toBe(true); expect(s.dur).toBeGreaterThan(250); expect(s.dur).toBeLessThan(1200); }
  });
  it('builds balanced ES (R/O, 16) and JHS (R/O + fillers, 24) sessions', () => {
    const es = schedule({ stimuli: S, perTarget: 8, seed: 11 });
    expect(es.length).toBe(16); expect(longestRun(es.map(t => t.target))).toBeLessThanOrEqual(3);
    const jhs = schedule({ stimuli: S, perTarget: 10, fillers: ['A', 'K', 'S', 'T'], fillerCount: 4, seed: 12 });
    expect(jhs.filter(t => t.scored).length).toBe(20); expect(jhs.length).toBe(24);
  });
});
