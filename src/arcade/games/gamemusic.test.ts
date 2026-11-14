/* 🎵 Game music: every named tune exists, every game id maps to a real tune, and every song can play
   eight bars with a stub band without throwing (that is what the scheduler does live). */
import { describe, it, expect } from 'vitest';
import { TUNES, GAME_TUNE, OWN_MUSIC, tuneFor } from './gamemusic';

const stubV = () => {
  const calls = { notes: 0 };
  const v = {
    tone: (f: number, t: number, dur: number) => { expect(f).toBeGreaterThan(20); expect(f).toBeLessThan(13000); expect(dur).toBeGreaterThan(0); calls.notes++; },
    tick: () => { calls.notes++; }, kick: () => { calls.notes++; }, snare: () => { calls.notes++; }, hat: () => { calls.notes++; },
  };
  return { v, calls };
};

describe('game music', () => {
  it('maps every listed game to a tune that exists', () => {
    Object.entries(GAME_TUNE).forEach(([g, t]) => { expect((TUNES as Record<string, unknown>)[t as string], g + ' → ' + t).toBeTruthy(); });
  });
  it('skips games with their own music, picks by id then tab', () => {
    OWN_MUSIC.forEach(g => expect(tuneFor(g, 'Fun')).toBeNull());
    expect(tuneFor('carwash', 'Listen')).toBe('bubbles');
    expect(tuneFor('some-new-game', 'Team')).toBe('hero');
    expect(tuneFor('some-new-game', undefined)).toBe('sunny');
    expect(tuneFor(null, 'Fun')).toBeNull();
  });
  it('every song plays 8 bars without throwing and actually makes notes', () => {
    Object.entries(TUNES).forEach(([id, song]) => {
      expect(song.bpm).toBeGreaterThan(60); expect(song.bpm).toBeLessThan(200); expect(song.label.length).toBeGreaterThan(2);
      const { v, calls } = stubV();
      const sd = 60 / song.bpm / 2;
      for (let step = 0; step < 64; step++) song.play(step % 8, Math.floor(step / 8), 1 + step * sd, sd, v);
      expect(calls.notes, id + ' makes sound').toBeGreaterThan(16);
    });
  });
});
