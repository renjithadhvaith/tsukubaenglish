// @ts-nocheck
/* 🧭 Monkey Directions */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { makeMap, bfs, route, sideOf, arrivals, toCommands, sayCmd, MonkeyDirections } from './monkeydirections';
import { CLASSIC_GAMES } from './classics';
import { GAME_META } from './meta';

describe('🧭 Monkey Directions', () => {
  it('every place has a route that ends at its crossing, with the place beside the last block', () => {
    for (let i = 0; i < 60; i++) {
      const m = makeMap([{ w: 'bank', p: '🏦' }, { w: 'park', p: '🌳' }, { w: 'school', p: '🏫' }, { w: 'zoo', p: '🦁' }]);
      expect(m).toBeTruthy(); expect(m.spots).toHaveLength(4);
      expect(new Set(m.spots.map(s => s.node.join())).size).toBe(4); // one place per crossing: “on your left” is never unclear
      for (const s of m.spots) {
        const r = route(m.start, s); expect(r && r.acts.length).toBeTruthy();
        // walk it
        let x = m.start[0], y = m.start[1], f = 'u'; const FV = { u: [0, -1], r: [1, 0], d: [0, 1], l: [-1, 0] }; const F = ['u', 'r', 'd', 'l'];
        for (const a of r.acts) { if (a === 'F') { x += FV[f][0]; y += FV[f][1]; } else f = F[(F.indexOf(f) + (a === 'R' ? 1 : 3)) % 4]; }
        expect([x, y]).toEqual(s.node); expect(r.acts[r.acts.length - 1]).toBe('F');
        expect(['left', 'right']).toContain(sideOf(s, f));
      }
    }
    expect(bfs([0, 3], [3, 0])).toHaveLength(7);
  });
  it('left and right are right', () => {
    // block to the north-west of the crossing: walking south (down) it is on your RIGHT, walking east it is on your LEFT
    expect(sideOf({ bx: 0, by: 0, cx: 1, cy: 1 }, 'd')).toBe('right');
    expect(sideOf({ bx: 0, by: 0, cx: 1, cy: 1 }, 'r')).toBe('left');
    // walking up (north) with the block to the north-east: it is on your right
    expect(sideOf({ bx: 1, by: 0, cx: 0, cy: 1 }, 'u')).toBe('right');
    expect(arrivals({ bx: 1, by: 1, cx: 0, cy: 0 }).map(a => a.f).sort()).toEqual(['l', 'u']);
  });
  it('directions read well', () => {
    expect(toCommands(['F', 'R', 'F', 'F'])).toEqual(['Go straight 1', 'Turn right', 'Go straight 2']);
    expect(sayCmd('see left')).toBe('You can see it on your left.');
    expect(sayCmd('Go straight 2')).toBe('Go straight for two blocks.');
    expect(sayCmd('Turn left')).toBe('Turn left.');
  });
  it('renders all four modes and is registered', () => {
    render(<MonkeyDirections ctx={{ pool: [], all: [], sents: [], finish: vi.fn(), record: vi.fn() }} />);
    for (const m of [/Listen & find/, /Guide/, /Tell the way/, /Delivery/]) expect(screen.getByText(m)).toBeInTheDocument();
    expect(CLASSIC_GAMES.directions).toBeTruthy(); expect(GAME_META.find(g => g.id === 'directions')).toBeTruthy();
  });
});
