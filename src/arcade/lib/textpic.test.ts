import { describe, expect, it } from 'vitest';
import { isJaPic, isTextPic } from './textpic';

describe('text pictures (Dec 14 2026: Japanese stand-ins spilled out of the Daily Challenge answer boxes)', () => {
  it('Latin, digits, ¥ and Japanese are text; emoji and colours are not', () => {
    for (const p of ['Monday', '3:00', '¥500', 'もう、すでに', '今まで、かつて', 'コーナー', '環境', '（～を）経験する']) expect(isTextPic(p), p).toBe(true);
    for (const p of ['🍎', '🐱', '🇯🇵', '#ff0000', '', undefined]) expect(isTextPic(p as string), String(p)).toBe(false);
  });
  it('only Japanese gets the Japanese style', () => {
    expect(isJaPic('もちろん')).toBe(true);
    expect(isJaPic('Monday')).toBe(false);
    expect(isJaPic('🍎')).toBe(false);
  });
});
