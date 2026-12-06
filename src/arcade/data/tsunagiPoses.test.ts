/* 🧸 Tsunagi's poses: every picture is there, every pose can talk and make a sound, the island has a pose for each
   kind of stop, the house's shuffle bag shows every pose before repeating, and every pose fits in the room */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TSU_POSES, islePoses, nextFromBag, POINT_POSE, poseById, poseSrc, type IslePart } from './tsunagiPoses';
import { placePose } from '../components/tsunagihouse/TsunagiHouse';

const critterSrc = readFileSync(resolve(process.cwd(), 'src/arcade/lib/critters.ts'), 'utf8');

describe("Tsunagi's poses", () => {
  it('has all 67 poses, each with its picture, a line in English and Japanese, and a sound', () => {
    expect(TSU_POSES.length).toBe(67);
    expect(new Set(TSU_POSES.map((p) => p.id)).size).toBe(67);
    TSU_POSES.forEach((p) => {
      expect(existsSync(resolve(process.cwd(), 'public' + poseSrc(p.id))), p.id).toBe(true);
      expect(p.en.length, p.id).toBeGreaterThan(8);
      expect(p.ja.length, p.id).toBeGreaterThan(4);
      expect(critterSrc.includes(` ${p.sound}: '`) || critterSrc.includes(`{ ${p.sound}: '`), p.sound).toBe(true);
      expect(p.x0).toBeLessThan(p.x1); expect(p.top).toBeLessThan(p.foot); expect(p.foot).toBeLessThan(p.h); expect(p.x1).toBeLessThan(p.w);
    });
  });
  it('gives the island a pose for every kind of stop, and the pointing pose for the book', () => {
    (['greet', 'wave', 'look', 'admire', 'nap', 'sleep', 'rest', 'summit', 'wake'] as IslePart[]).forEach((k) => expect(islePoses(k).length, k).toBeGreaterThan(0));
    expect(poseById(POINT_POSE)).toBeTruthy();
  });
  it('shows every pose once before any comes again, and never the same one twice in a row', () => {
    const all = TSU_POSES.map((p) => p.id);
    let bag: string[] = [], last: string | null = null; const seen: string[] = [];
    for (let i = 0; i < all.length * 4; i++) {
      const r = nextFromBag(bag, all, last);
      expect(r.pick).not.toBe(last);
      seen.push(r.pick); bag = r.bag; last = r.pick;
    }
    for (let k = 0; k < 4; k++) expect(new Set(seen.slice(k * all.length, (k + 1) * all.length)).size).toBe(all.length);
  });
  it('puts the peek at the side of the room, with the door edge in its picture on the room edge', () => {
    const p = poseById('113-peeking-wall')!; const b = placePose(p);
    expect(p.spot).toBe('edge');
    expect(Math.abs(b.x + (p.x1 / p.w) * b.w - 1200)).toBeLessThan(1);
  });
  it('fits every pose inside the room, standing on the floor', () => {
    TSU_POSES.forEach((p) => {
      const b = placePose(p);
      expect(b.x, p.id).toBeGreaterThan(20); expect(b.x + b.w, p.id).toBeLessThan(p.spot === 'edge' ? 1215 : 1190);
      expect(b.head, p.id).toBeGreaterThan(380); expect(b.feet, p.id).toBeLessThanOrEqual(750);
    });
  });
});
