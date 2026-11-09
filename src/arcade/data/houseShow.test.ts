/* 🏠📺 Renji's English Show: every grade has questions, each with a single right answer */
import { describe, expect, it } from 'vitest';
import { SHOW_GRADES, showQuestions, HOUSE_LINES, TAP_SOUND } from './houseShow';
import { backArm } from '../games/paperart';

describe("Renji's English Show", () => {
  it('has questions for every grade, from that grade only', () => {
    SHOW_GRADES.forEach((g) => {
      const qs = showQuestions(g.id);
      expect(qs.length, g.id).toBeGreaterThan(20);
      qs.forEach((q) => { expect(q.g).toBe(g.id); expect(q.x).not.toContain(q.a); expect(q.x.length).toBeGreaterThanOrEqual(2); });
    });
  });
  it('has English and Japanese for every line in the house', () => {
    Object.values(HOUSE_LINES).forEach((l) => { expect(l.en.length).toBeGreaterThan(5); expect(l.ja.length).toBeGreaterThan(3); });
    Object.keys(TAP_SOUND).forEach((k) => expect(HOUSE_LINES[k], k).toBeTruthy());
  });
});

describe('paper comic people', () => {
  it('never hide the back arm behind the body or the head (no more one-armed Mr. Renji)', () => {
    for (let a = -180; a <= 180; a += 2) {
      const b = (backArm(a) * Math.PI) / 180;
      const hx = 11 - Math.sin(b) * 32, hy = Math.cos(b) * 32; /* hand, from the shoulder (11, 0) */
      const inBody = Math.abs(hx) < 15 && hy > -6 && hy < 40;
      const inHead = Math.hypot(hx, hy + 23) < 15.5;
      const behindBack = hx < -14; /* poking out twisted on the other side */
      expect(inBody || inHead || behindBack, `${a}° → ${backArm(a)}°`).toBe(false);
    }
  });
});
