import { afterEach, describe, expect, it } from 'vitest';
import { store } from './core';
import { TSU_SKIN, tsuColor, tsuReady } from './tsutint';

afterEach(() => { localStorage.clear(); });
describe('🎨 Tsunagi colour (21 Nov 2026: shared by Home, the island, the house and the planet)', () => {
  it('follows the town skin, and stays cobalt in Plain or when fixed', () => {
    store.set('townSkin', 'sunny');
    expect(tsuColor()).toBe(TSU_SKIN['sunny']);
    store.set('tsu.fixed', true);
    expect(tsuColor()).toBe('');
    store.set('tsu.fixed', false); store.set('townSkin', 'plain');
    expect(tsuColor()).toBe('');
  });
  it('without a skin colour the original picture is used as it is', async () => {
    await expect(tsuReady('/tsunagi/poses/001-wave.webp', '', 10)).resolves.toBe('/tsunagi/poses/001-wave.webp');
  });
});
