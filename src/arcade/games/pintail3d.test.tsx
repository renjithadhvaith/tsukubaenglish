// @ts-nocheck
/* 🐈‍⬛ Pin the Tail 3D: pure helpers (the three.js scene itself needs a browser with WebGL) */
import { describe, it, expect } from 'vitest';
import { cellPos, faceYaw } from './pintail3d';
describe('🐈‍⬛ Pin the Tail 3D', () => {
  it('board is centred and up is away from the class', () => {
    expect(cellPos(7, 3, 3)).toEqual([0, 0]);
    expect(cellPos(7, 0, 3)[1]).toBeLessThan(0); // top row is far (−z)
    expect(faceYaw(2)).toBe(0); expect(faceYaw(0)).toBe(Math.PI);
  });
});
