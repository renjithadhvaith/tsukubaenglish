// @ts-nocheck
/* 🧭 Monkey Directions */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { makeMap, bfs, toCommands, sayCmd, MonkeyDirections } from './monkeydirections';
import { CLASSIC_GAMES } from './classics';
import { GAME_META } from './meta';

describe('🧭 Monkey Directions', () => {
  it('maps always have a way to every place and the gate', () => {
    for (let i = 0; i < 40; i++) {
      const m = makeMap([{ w: 'bank', p: '🏦' }, { w: 'park', p: '🌳' }, { w: 'school', p: '🏫' }, { w: 'zoo', p: '🦁' }]);
      expect(m).toBeTruthy(); expect(bfs(m.walls, m.start, m.gate)).toBeTruthy();
      for (const s of m.spots) expect(bfs(m.walls, m.start, [s.x, s.y])).toBeTruthy();
    }
  });
  it('directions read well', () => {
    expect(toCommands([[2, 4], [2, 3], [3, 3], [4, 3]])).toEqual(['Go straight 1', 'Turn right', 'Go straight 2']);
    expect(sayCmd('Go straight 2')).toBe('Go straight for two blocks.');
    expect(sayCmd('Turn left')).toBe('Turn left.');
  });
  it('renders all four modes and is registered', () => {
    render(<MonkeyDirections ctx={{ pool: [], all: [], sents: [], finish: vi.fn(), record: vi.fn() }} />);
    for (const m of [/Listen & find/, /Guide/, /Tell the way/, /Delivery/]) expect(screen.getByText(m)).toBeInTheDocument();
    expect(CLASSIC_GAMES.directions).toBeTruthy(); expect(GAME_META.find(g => g.id === 'directions')).toBeTruthy();
  });
});
