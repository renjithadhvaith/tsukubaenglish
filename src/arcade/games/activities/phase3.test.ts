// @ts-nocheck -- 🧸 clay art for the Activities (phase 3, 8 Dec 2026): Dream Friend in clay, Flow clay photos
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { eyeSpots, legSpots } from '../dreamfriend3d';
import { CLAY_MONSTERS, CLAY_ZOOM, CLAY_ZOOM_SET, clayZoomUrl, monsterUrl } from '../clayart';
import { platePos } from '../altacts';

const pub = (u: string) => 'public' + u;
describe('Activities phase 3: clay art', () => {
  it('the clay friend has exactly the eyes and legs the describer read out', () => {
    for (let n = 1; n <= 5; n++) { const e = eyeSpots(n); expect(e.length).toBe(n); expect(new Set(e.map(p => p.join())).size).toBe(n); }
    for (const n of [2, 3, 4, 6, 8]) { const l = legSpots(n); expect(l.length).toBe(n); l.forEach(([x]) => expect(Math.abs(x)).toBeLessThanOrEqual(0.9)); }
  });
  it('every clay picture the activities use is in public/clayart', () => {
    CLAY_MONSTERS.forEach(([id]) => expect(existsSync(pub(monsterUrl(id)))).toBe(true));
    Object.keys(CLAY_ZOOM).forEach(w => expect(existsSync(pub(clayZoomUrl(w)))).toBe(true));
    ['cubby', 'room', 'plate', 'diner'].forEach(f => expect(existsSync(`public/clayart/${f}.webp`)).toBe(true));
    expect(CLAY_ZOOM_SET.length).toBe(16); expect(CLAY_MONSTERS.length).toBe(12);
  });
  it('unit words find their clay picture (plurals too) and unknown words fall back to the emoji', () => {
    expect(clayZoomUrl('Cats')).toMatch(/zoom\/cat\.webp$/); expect(clayZoomUrl('soccer ball')).toMatch(/soccer-ball/); expect(clayZoomUrl('desk')).toBe('');
  });
  it('food on the plate stays inside the plate', () => {
    for (let n = 1; n <= 6; n++) for (let i = 0; i < n; i++) { const [x, y] = platePos(i, n); expect(x).toBeGreaterThan(20); expect(x).toBeLessThan(80); expect(y).toBeGreaterThan(20); expect(y).toBeLessThan(80); }
  });
  it('Dream Friend loads the clay friend lazily and keeps the emoji picture', () => {
    const top = readFileSync('src/arcade/games/topacts.tsx', 'utf8');
    expect(top).toMatch(/lazy\(\(\) => import\('\.\/dreamfriend3d'\)\)/); expect(top).toMatch(/Emoji picture/);
    expect(top).toMatch(/ctx\.grade <= 6/); /* ES grades start Zoom Detective with the clay pictures */
  });
});
