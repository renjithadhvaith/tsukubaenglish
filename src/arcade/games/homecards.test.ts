// @ts-nocheck -- test file
/* ⚡ Home's light Fun Zone card says how many games there are without loading them: keep the number honest. */
import { describe, expect, it, vi } from 'vitest';
vi.mock('../lib/speech', () => ({ say: () => {}, stopSpeech: () => {}, speak: () => Promise.resolve(), speakLine: () => {} }));
import { FUN_GAME_COUNT, FZ_GRADES } from './homecards';
import { FUN_GAMES, GRADES } from './funzone';

describe('⚡ Home cards', () => {
  it('the Fun Zone card counts the real games', () => { expect(FUN_GAME_COUNT).toBe(Object.keys(FUN_GAMES).length); });
  it('the Fun Zone and its card offer the same grades', () => { expect(GRADES).toBe(FZ_GRADES); });
});
