import { describe, expect, it } from 'vitest';
import { gradeOf } from '../lib/core';
import { GAME_META } from '../games/meta';
import { UNIVERSE_SUBROUTES, universeLanding } from '../lib/universeVis';
import {
  CONNECTIONS, DESTINATIONS, DEST_IDS, MIST_NOTE, MIST_NOTE_LIBRARY, buildGateway, connectionsOf, gradeJa, pickGrade,
  type GatewayFacts,
} from './gatewayDestinations';

/** the first-level routes Arcade.tsx's Shell knows (kept in step with Shell by this list) */
const SHELL_TOP = new Set(['teacher', 'stickers', 'account', 'stats', 'numbers', 'universe', 'microscope', 'daily']);
function shellKnows(route: string): boolean {
  const [a, b, c] = route.split('/');
  if (!a) return true;
  if (a === 'universe') return !b || (UNIVERSE_SUBROUTES as readonly string[]).includes(b);
  if (a === 'daily') return !!b && !!gradeOf(b);
  if (SHELL_TOP.has(a)) return !b;
  if (!gradeOf(a)) return false;
  if (c) return GAME_META.some(g => g.id === c);
  return true;
}

const facts = (over: Partial<GatewayFacts> = {}): GatewayFacts => ({
  universeOpen: true, teacher: false, previewing: false,
  grades: [{ id: 'g5', grade: 5 }, { id: 'g6', grade: 6 }],
  firstUnit: gid => (gid === 'g5' ? 'u1' : gid === 'g6' ? 'u2' : null),
  lastGrade: '', funGrades: 2, funGameCount: 15, unitsWithStars: 0, streak: 0, universe: null,
  ...over,
});

describe('🗺️ World Gateway destination registry', () => {
  it('has the six places, once each, all bilingual', () => {
    expect(DEST_IDS).toEqual(['home', 'library', 'arcade', 'rivers', 'discovery', 'map']);
    for (const d of DESTINATIONS) {
      expect(d.en.length).toBeGreaterThan(2);
      expect(d.ja).toMatch(/[぀-ヿ一-鿿]/);
      expect(d.tagline.ja).toMatch(/[぀-ヿ一-鿿]/);
      expect(d.gama.ja).toMatch(/[぀-ヿ一-鿿]/);
    }
  });

  it('only the three Learning Universe places use the 🌌 switch', () => {
    expect(DESTINATIONS.filter(d => d.universe).map(d => d.id)).toEqual(['rivers', 'discovery', 'map']);
  });

  it('every link opens a route the app already has (no new pages, no copies)', () => {
    const all = buildGateway(facts({ universeOpen: true, teacher: true, streak: 3, lastGrade: 'g6' }));
    const routes = all.flatMap(d => d.links).flatMap(l => (l.action.kind === 'route' ? [l.action.route] : []));
    expect(routes.length).toBeGreaterThan(8);
    for (const r of routes) expect(shellKnows(r), r).toBe(true);
    expect(routes).toContain('');                 /* Home Village goes back to the real Home page */
    expect(routes).toContain('universe/rivers');
    expect(routes).toContain('universe/explore');
    expect(routes).toContain('microscope');
    expect(routes).toContain('g6/u2/ghost');
    expect(GAME_META.find(g => g.id === 'ghost')?.name).toBe('The Schwa Heist');
  });

  it('a place that is not open is in the mist with a bilingual note and NO links', () => {
    const ds = buildGateway(facts({ universeOpen: false }));
    for (const d of ds) {
      if (d.universe) {
        expect(d.locked).toBe(true);
        expect(d.links).toEqual([]);
        expect(d.status).toBeNull();
        expect(d.lockNote).toEqual(MIST_NOTE);
        expect(d.lockNote!.ja).toContain('先生');
      } else expect(d.locked).toBe(false);
    }
  });

  it('the Library is in the mist until a grade is open (the existing grade locks)', () => {
    const lib = buildGateway(facts({ grades: [], funGrades: 0 })).find(d => d.id === 'library')!;
    expect(lib.locked).toBe(true);
    expect(lib.lockNote).toEqual(MIST_NOTE_LIBRARY);
    expect(lib.links).toEqual([]);
    expect(buildGateway(facts()).find(d => d.id === 'library')!.locked).toBe(false);
  });

  it('no open grade: the Arcade offers only what needs no grade, with an honest note', () => {
    const arc = buildGateway(facts({ grades: [], funGrades: 0 })).find(d => d.id === 'arcade')!;
    expect(arc.links.map(l => l.id)).toEqual(['numbers']);
    expect(arc.status!.en).toMatch(/teacher opens a grade/);
  });

  it('never invents numbers: universe counts appear only when the Learning Universe gives them', () => {
    expect(buildGateway(facts({ universe: null })).find(d => d.id === 'rivers')!.status).toBeNull();
    const after = buildGateway(facts({ universe: { rivers: 5, discoveries: 40, units: 70, skills: 30 } }));
    expect(after.find(d => d.id === 'rivers')!.status!.en).toContain('5 rivers');
    expect(after.find(d => d.id === 'map')!.status!.en).toBe('70 units · 30 skills');
  });

  it('progress lines are device records, never mastery', () => {
    const ds = buildGateway(facts({ unitsWithStars: 3, streak: 2 }));
    const text = ds.flatMap(d => [d.status?.en ?? '', d.tagline.en]).join(' ').toLowerCase();
    expect(text).not.toMatch(/master|complete|percent|%|level up/);
    expect(ds.find(d => d.id === 'library')!.status!.en).toContain('on this device');
    expect(ds.find(d => d.id === 'home')!.status!.en).toContain('on this device');
    expect(buildGateway(facts()).find(d => d.id === 'home')!.status).toBeNull();
  });

  it('grade links say 5年生 for elementary and 中1 for junior high', () => {
    expect(gradeJa(5)).toBe('5年生'); expect(gradeJa(7)).toBe('中1'); expect(gradeJa(9)).toBe('中3');
    const lib = buildGateway(facts({ grades: [{ id: 'g6', grade: 6 }, { id: 'g7', grade: 7 }] })).find(d => d.id === 'library')!;
    expect(lib.links.slice(0, 2).map(l => l.ja)).toEqual(['6年生', '中1']);
  });

  it('Schwa Heist goes to the last played grade if it is still open, else the first open one', () => {
    expect(pickGrade({ grades: [{ id: 'g5', grade: 5 }, { id: 'g6', grade: 6 }], lastGrade: 'g6' })).toBe('g6');
    expect(pickGrade({ grades: [{ id: 'g5', grade: 5 }], lastGrade: 'g9' })).toBe('g5');
    expect(pickGrade({ grades: [], lastGrade: 'g5' })).toBeNull();
  });

  it('the Fun Zone and the comics open through their existing openers', () => {
    const ds = buildGateway(facts());
    expect(ds.find(d => d.id === 'arcade')!.links[0]!.action).toEqual({ kind: 'funzone' });
    const lib = ds.find(d => d.id === 'library')!.links.map(l => l.action);
    expect(lib).toContainEqual({ kind: 'comic', which: 'day' });
    expect(lib).toContainEqual({ kind: 'comic', which: 'planet' });
  });

  it('connections link real places, every place is connected, no bridges, all bilingual', () => {
    for (const c of CONNECTIONS) {
      expect(DEST_IDS).toContain(c.from); expect(DEST_IDS).toContain(c.to);
      expect(c.from).not.toBe(c.to);
      expect(['river', 'path']).toContain(c.kind);
      expect(c.ja.length).toBeGreaterThan(3);
    }
    for (const id of DEST_IDS) expect(connectionsOf(id).length).toBeGreaterThan(0);
    const keys = CONNECTIONS.map(c => [c.from, c.to].sort().join('-'));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('🧭 Learning Universe direct links (#/universe/…)', () => {
  it('opens at the World Gateway, and every other view keeps a direct link', () => {
    expect(universeLanding(undefined)).toEqual({ view: 'world', focus: null });
    expect(universeLanding('explore')).toEqual({ view: 'universe', focus: null });
    expect(universeLanding('rivers')).toEqual({ view: 'universe', focus: 'rivers' });
    expect(universeLanding('map')).toEqual({ view: 'map', focus: null });
    expect(universeLanding('network')).toEqual({ view: 'network', focus: null });
    expect(universeLanding('nonsense')).toEqual({ view: 'world', focus: null });
  });
});
