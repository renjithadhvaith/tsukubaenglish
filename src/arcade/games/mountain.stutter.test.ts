/* ⛰️ Mountain: the singer sings "Ma-ma-ma-ma-ma-mountain!" (Renjith, 18 Dec), not "M-m-m…". The clap card and the action must still find mountain. */
import { it, expect } from 'vitest';
import { wordOfLine, actionOf } from './mountain';
it('ma stutter', () => { expect(wordOfLine('Ma-ma-ma-ma-ma-mountain!')).toBe('mountain'); expect(actionOf('Ma-ma-ma-ma-ma-mountain!')).toBe('⛰️ Make a mountain!'); });
