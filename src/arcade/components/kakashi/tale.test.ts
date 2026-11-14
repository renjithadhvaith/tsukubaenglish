/* 🧑‍🌾 Kakashi's storybook: pages, scenes and the tap that plays the film. */
import { describe, expect, it } from 'vitest';
import { KAKASHI_PAGES, KAKASHI_TITLE } from './tale';
import { KAKASHI_SCENES, KAKASHI_TAP, renderPage, PW, PH } from '../koibook/scenes';

/* a canvas 2D stand-in: every method is a no-op, gradients accept stops — so a scene really RUNS */
function fakeCtx() {
  const calls = { n: 0 };
  const grad = { addColorStop: () => { calls.n++; } };
  const ctx = new Proxy({}, {
    get: (_, k) => {
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => grad;
      if (k === 'canvas') return { width: PW, height: PH };
      return (..._a: unknown[]) => { calls.n++; return undefined; };
    },
    set: () => true,
  });
  return { ctx, calls };
}

describe("Kakashi's storybook", () => {
  it('has one scene per page, and the film page is the last one', () => {
    expect(KAKASHI_SCENES.length).toBe(KAKASHI_PAGES.length);
    expect(KAKASHI_TAP.page).toBe(KAKASHI_PAGES.length - 1);
    expect(KAKASHI_TITLE.en.length).toBeGreaterThan(3);
  });
  it('keeps the tap spot on the page', () => {
    expect(KAKASHI_TAP.cx - KAKASHI_TAP.rx).toBeGreaterThanOrEqual(0);
    expect(KAKASHI_TAP.cx + KAKASHI_TAP.rx).toBeLessThanOrEqual(PW);
    expect(KAKASHI_TAP.cy - KAKASHI_TAP.ry).toBeGreaterThanOrEqual(0);
    expect(KAKASHI_TAP.cy + KAKASHI_TAP.ry).toBeLessThanOrEqual(PH);
  });
  it('every page really draws (and keeps drawing mid-animation)', () => {
    KAKASHI_SCENES.forEach((_, i) => {
      for (const [t, instant] of [[10, true], [1.2, false], [0.2, false]]) {
        const { ctx, calls } = fakeCtx();
        renderPage(ctx, i, t, 3, {}, instant, KAKASHI_SCENES);
        if (instant) expect(calls.n, 'page ' + (i + 1)).toBeGreaterThan(40);
      }
    });
  });
  it('speaks in short Grade 3-4 sentences with Japanese beside them', () => {
    KAKASHI_PAGES.forEach((p) => {
      expect(p.en.length).toBeGreaterThan(10);
      expect(p.ja.length).toBeGreaterThan(5);
      p.en.split(/[.!?]/).filter((x) => x.trim()).forEach((sent) => expect(sent.trim().split(/\s+/).length).toBeLessThanOrEqual(12));
    });
  });
});
