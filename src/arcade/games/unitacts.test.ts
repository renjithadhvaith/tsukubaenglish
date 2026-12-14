// @ts-nocheck
/* 🎯 15 Dec 2026: every unit shows only its own activities, and shared activities with grade-only examples get the unit's own */
import { describe, it, expect } from 'vitest';
import { DATA, unitsOf } from '../lib/core';
import { GAME_META } from './meta';
import { UNIT_ACTS, UNIT_LINES, UNIT_TWIN, actsForUnit } from '../data/unitActs';

const ACTS = new Set(GAME_META.filter(g => g.tab === 'Activities').map(g => g.id));
const units = DATA.flatMap(G => unitsOf(G.id).filter(u => u.id !== 'mix').map(u => G.id + '/' + u.id));
/** activities whose examples are built in per grade: kept only where the unit gives its own (or the grade's are the unit's grammar) */
const NEEDS_LINES = ['sayitlike', 'zoom', 'spyfall', 'haunted', 'alibi', 'hotline', 'feud', 'monster'];

describe('activities per unit', () => {
  it('every unit has a list, and every id is a real activity', () => {
    for (const k of units) { expect(UNIT_ACTS[k], k).toBeDefined(); for (const id of UNIT_ACTS[k]) expect(ACTS.has(id), k + ' ' + id).toBe(true); }
  });
  it('every activity is still used by some unit', () => {
    const used = new Set(Object.values(UNIT_ACTS).flat());
    for (const id of ACTS) expect(used.has(id), id).toBe(true);
  });
  it('a unit shows a handful, not the whole catalogue', () => {
    for (const k of units) expect(UNIT_ACTS[k].length, k).toBeLessThanOrEqual(5);
  });
  it('single-unit clay activities appear only in their unit', () => {
    const home = { moviedir: ['g6/u7'], memalbum: ['g6/u7'], claydiner: ['g5/u6'], oceanchain: ['g6/u6'], shapes: ['g3/u7'] };
    for (const [id, ks] of Object.entries(home)) expect(Object.keys(UNIT_ACTS).filter(k => UNIT_ACTS[k].includes(id)).sort(), id).toEqual(ks);
  });
  it('grade-bank activities get the unit’s own lines', () => {
    for (const k of units) for (const id of UNIT_ACTS[k]) if (NEEDS_LINES.includes(id)) expect(UNIT_LINES[k]?.[id]?.length, k + ' ' + id).toBeGreaterThan(0);
    for (const k of Object.keys(UNIT_TWIN)) expect(UNIT_ACTS[k]).toContain('twin');
  });
  it('Grade Mix shows the book’s activities', () => {
    expect(actsForUnit('g6/mix')).toContain('moviedir');
    expect(actsForUnit('g6/mix')).not.toContain('fsw');
  });
});
