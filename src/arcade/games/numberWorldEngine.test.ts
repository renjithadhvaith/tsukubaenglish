import { describe, expect, it } from 'vitest';
import {
  BABY_ACTIVITIES,
  GRADE3_ACTIVITIES,
  TRAIN_COACH_COLORS,
  checkBasketQuantity,
  coachColorFor,
  emptyBabyProgress,
  emptyGrade3Stats,
  formatQuantity,
  generatePositions,
  generateRound,
  markItemCounted,
  numberToWord,
  recordBabyOutcome,
  recordGrade3Outcome,
  toggleBasketItem,
} from './numberWorldEngine';
import {
  NW_DESIRED_KOKORO_LINES,
  NW_TRAIN_KOKORO_LINES,
  auditMissingKokoroLines,
  resolveExactNounClip,
} from './numberWorldAudio';

describe('🌱 Little Number World — Pure Engine & Adaptive Logic', () => {
  it('converts numbers 1–20 to English words and formats singular/plural phrases', () => {
    expect(numberToWord(1)).toBe('one');
    expect(numberToWord(12)).toBe('twelve');
    expect(numberToWord(20)).toBe('twenty');
    expect(formatQuantity('apple', 1)).toBe('One apple');
    expect(formatQuantity('apple', 6)).toBe('Six apples');
    expect(formatQuantity('strawberry', 4)).toBe('Four strawberries');
    expect(formatQuantity('pencil', 15)).toBe('Fifteen pencils');
  });

  it('tracks counted objects and NEVER double-counts when tapping the same object repeatedly', () => {
    const round = generateRound({
      mode: 'baby',
      activity: 'count_together',
      maxNumber: 5,
      optionCount: 5,
      category: 'fruit',
      difficulty: 'gentle',
      seed: 42,
    });
    expect(round.items.length).toBe(round.targetCount);
    const firstId = round.items[0]!.id;

    // First tap increments count to 1
    const r1 = markItemCounted(round.items, firstId);
    expect(r1.newlyCounted).toBe(true);
    expect(r1.countedTotal).toBe(1);

    // Repeated taps on the SAME object do NOT increment count
    const r2 = markItemCounted(r1.items, firstId);
    expect(r2.newlyCounted).toBe(false);
    expect(r2.countedTotal).toBe(1);

    // Tapping every remaining object completes the round cleanly
    let cur = r2.items;
    let lastRes = r2;
    for (const item of round.items.slice(1)) {
      lastRes = markItemCounted(cur, item.id);
      cur = lastRes.items;
    }
    expect(lastRes.countedTotal).toBe(round.targetCount);
    expect(lastRes.isComplete).toBe(true);
  });

  it('handles Feed the Animal basket quantities gently (too_few, exact, too_many)', () => {
    const round = generateRound({
      mode: 'baby',
      activity: 'feed_animal',
      maxNumber: 5,
      optionCount: 5,
      category: 'fruit',
      difficulty: 'gentle',
      seed: 101,
    });
    expect(round.animal === 'rabbit' || round.animal === 'elephant' || round.animal === 'lion').toBe(true);
    expect(round.items.length).toBeGreaterThanOrEqual(round.targetCount);

    let items = round.items;
    let count = 0;
    for (let i = 0; i < round.targetCount; i++) {
      const res = toggleBasketItem(items, items[i]!.id, true);
      items = res.items;
      count = res.basketCount;
    }
    expect(count).toBe(round.targetCount);
    expect(checkBasketQuantity(count, round.targetCount)).toBe('exact');
    expect(checkBasketQuantity(count - 1, round.targetCount)).toBe('too_few');
    expect(checkBasketQuantity(count + 1, round.targetCount)).toBe('too_many');
  });

  it('generates valid rounds for all 6 Baby Explorer activities and all 8 Grade 3 activities', () => {
    expect(BABY_ACTIVITIES).toHaveLength(6);
    expect(GRADE3_ACTIVITIES).toHaveLength(8);

    for (const act of BABY_ACTIVITIES) {
      const r = generateRound({
        mode: 'baby',
        activity: act.id,
        maxNumber: 10,
        optionCount: 10,
        category: 'all',
        difficulty: 'standard',
        seed: 77,
      });
      expect(r.mode).toBe('baby');
      expect(r.targetCount).toBeGreaterThanOrEqual(1);
      expect(r.targetCount).toBeLessThanOrEqual(10);
    }

    for (const act of GRADE3_ACTIVITIES) {
      const r = generateRound({
        mode: 'grade3',
        activity: act.id,
        maxNumber: 20,
        optionCount: 20,
        category: 'all',
        difficulty: 'standard',
        seed: 88,
      });
      expect(r.mode).toBe('grade3');
      expect(r.targetCount).toBeGreaterThanOrEqual(1);
      expect(r.targetCount).toBeLessThanOrEqual(20);
    }
  });

  it('supports up to 20 visible non-overlapping selectable objects in Treasure Hunt and Shape Counter', () => {
    const pos20 = generatePositions(20, 123);
    expect(pos20).toHaveLength(20);
    // Verify no two objects overlap (minimum 3D separation > 0.7 units)
    for (let i = 0; i < pos20.length; i++) {
      for (let j = i + 1; j < pos20.length; j++) {
        const dx = pos20[i]!.x - pos20[j]!.x;
        const dz = pos20[i]!.z - pos20[j]!.z;
        expect(Math.hypot(dx, dz)).toBeGreaterThan(0.7);
      }
    }

    const th = generateRound({
      mode: 'grade3',
      activity: 'treasure_hunt',
      maxNumber: 20,
      optionCount: 20,
      category: 'classroom',
      difficulty: 'challenge',
      seed: 555,
    });
    expect(th.items).toHaveLength(20);
    expect(th.items.filter((i) => i.isTarget)).toHaveLength(th.targetCount);

    const sc = generateRound({
      mode: 'grade3',
      activity: 'shape_counter',
      maxNumber: 20,
      optionCount: 20,
      category: 'shapes',
      difficulty: 'standard',
      seed: 666,
    });
    expect(sc.items).toHaveLength(20);
    expect(sc.items.filter((i) => i.isTarget)).toHaveLength(sc.targetCount);
  });

  it('gently adapts Baby Explorer suggested range (1–3 -> 1–5 -> 1–10) without punishing', () => {
    let p = emptyBabyProgress();
    expect(p.suggestedMax).toBe(3);

    // Recognise 1, 2, 3 twice each -> expands gently to 5
    for (const n of [1, 2, 3, 1, 2, 3]) {
      p = recordBabyOutcome(p, 'count_together', n, true);
    }
    expect(p.suggestedMax).toBe(5);

    // Struggle gently on 7 -> recorded in needsPractice
    p = recordBabyOutcome(p, 'find_number', 7, false);
    expect(p.needsPractice).toContain(7);

    // Master 4 and 5 -> expands gently to 10
    for (const n of [4, 5, 4, 5]) {
      p = recordBabyOutcome(p, 'pop_count', n, true);
    }
    expect(p.suggestedMax).toBe(10);
  });

  it('provides 10 unique bright colours for Little Number Train coaches 1–10 and progresses 1–3 -> 1–5 -> 1–10', () => {
    expect(TRAIN_COACH_COLORS).toHaveLength(10);
    const hexes = new Set(TRAIN_COACH_COLORS.map((c) => c.hex));
    const csses = new Set(TRAIN_COACH_COLORS.map((c) => c.css.toLowerCase()));
    expect(hexes.size).toBe(10);
    expect(csses.size).toBe(10);
    for (let n = 1; n <= 10; n++) {
      expect(coachColorFor(n).num).toBe(n);
    }

    const t3 = generateRound({ mode: 'baby', activity: 'baby_train', maxNumber: 3, optionCount: 3, category: 'all', difficulty: 'gentle', seed: 11 });
    const t5 = generateRound({ mode: 'baby', activity: 'baby_train', maxNumber: 5, optionCount: 5, category: 'all', difficulty: 'gentle', seed: 12 });
    const t10 = generateRound({ mode: 'baby', activity: 'baby_train', maxNumber: 10, optionCount: 10, category: 'all', difficulty: 'gentle', seed: 13 });
    expect(t3.train?.length).toBe(3);
    expect(t5.train?.length).toBe(5);
    expect(t10.train?.length).toBe(10);
  });

  it('tracks Grade 3 session metrics and audits missing Kokoro lines cleanly', () => {
    let s = emptyGrade3Stats();
    s = recordGrade3Outcome(s, 'listen_find', 14, true);
    s = recordGrade3Outcome(s, 'how_many', 12, true);
    s = recordGrade3Outcome(s, 'qa_challenge', 17, false);
    expect(s.correct).toBe(2);
    expect(s.attempts).toBe(3);
    expect(s.listeningCorrect).toBe(1);
    expect(s.qaTurns).toBe(2);
    expect(s.numbersPractised).toEqual([12, 14, 17]);

    const missing = auditMissingKokoroLines((line) => line === 'one' || line === 'How many?');
    expect(missing.length).toBe(NW_DESIRED_KOKORO_LINES.length - 2);
    expect(missing).not.toContain('one');
    expect(missing).not.toContain('How many?');

    // Little Number Train lines must use "coaches" and NEVER "star" or "stars"
    expect(NW_TRAIN_KOKORO_LINES.some((l) => /coaches?/i.test(l))).toBe(true);
    expect(NW_TRAIN_KOKORO_LINES.some((l) => /stars?/i.test(l))).toBe(false);

    // Plural safeguard: NEVER silently substitute singular clip ("triangle", "ball") for plural ("triangles", "balls")
    const onlySingular = (line: string) => line === 'triangle' || line === 'ball';
    expect(resolveExactNounClip('triangle', 1, onlySingular)).toBe('triangle');
    expect(resolveExactNounClip('triangle', 5, onlySingular)).toBeNull();
    expect(resolveExactNounClip('ball', 3, onlySingular)).toBeNull();
    const withPlurals = (line: string) => line === 'triangles' || line === 'balls';
    expect(resolveExactNounClip('triangle', 5, withPlurals)).toBe('triangles');
    expect(resolveExactNounClip('ball', 3, withPlurals)).toBe('balls');
  });
});
