import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

/* the same stand-ins as WorldGateway.test.tsx: a student whose 🌌 switch is on, no canvas in jsdom */
vi.mock('../lib/locks', () => ({
  useLocks: () => ({ ready: true, teacher: false, online: false, cloud: true, rows: { 'home#universe': { id: 'home#universe', enabled: false, open_until: null } }, isOpen: (id: string) => ['g5', 'g5/u1'].includes(id) }),
}));
vi.mock('../lib/view', async orig => ({ ...(await orig<typeof import('../lib/view')>()), useStudentPreview: () => false }));
vi.mock('../lib/router', async orig => ({ ...(await orig<typeof import('../lib/router')>()), go: vi.fn() }));
vi.mock('../components/tsunagiday/open', () => ({ openTsunagiDay: vi.fn() }));
vi.mock('../components/open', () => ({ openTsunagiPlanet: vi.fn() }));
vi.mock('../games/funzone', () => ({ FunZone: () => null }));
vi.mock('./paper/stage2d', () => ({ createStage: () => null }));

import {
  INTRO_DANCE_START,
  INTRO_TOGETHER_START,
  INTRO_WORDS_START,
  WorldGateway,
  birdFlock,
  bubbleSpot,
  bubbleTail,
  buildIntroRoute,
  clearSpot,
  overlapsAny,
  pickHoppers,
  stepIntroDance,
  stepWalk,
  tapOnRiver,
  walkDuration,
  walkProfile,
} from './WorldGateway';
import { DEST_IDS } from './gatewayDestinations';
import { LAYOUTS, LANDMARKS, fracOf, gamaSpot, gamaViewFor, landmarkAt, riverXAt, routeBetween, signAnchor, worldAt } from './worldLayout';
import { PIECE } from './gatewaySound';

/* a stand-in Web Audio: every property is callable and returns another stand-in; counts the contexts made */
let contexts = 0;
const fake = (): any => new Proxy(function () {}, {
  get: (_t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : k === 'currentTime' || k === 'sampleRate' ? 24000 : k === 'length' ? 0 : fake()),
  apply: () => fake(), construct: () => fake(), set: () => true,
});
beforeEach(() => { contexts = 0; (window as any).AudioContext = function () { contexts++; return fake(); }; });
afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); delete (window as any).AudioContext; });

describe('🗺️ World Gateway polish: one map, signs on their buildings', () => {
  it('worldAt is the exact inverse of fracOf on the ground, in both layouts', () => {
    for (const L of [LAYOUTS.wide, LAYOUTS.tall]) for (const [x, z] of [[0, 0], [-10, -8], [9, 14], [4, -15]] as const) {
      const [fx, fy] = fracOf(L, x, 0, z), [bx, bz] = worldAt(L, fx, fy);
      expect(bx).toBeCloseTo(x, 6); expect(bz).toBeCloseTo(z, 6);
    }
  });

  it('every landmark has one entry, and each sign stands above its own building, inside the frame', () => {
    expect(Object.keys(LANDMARKS).sort()).toEqual([...DEST_IDS].sort());
    for (const L of [LAYOUTS.wide, LAYOUTS.tall]) for (const id of DEST_IDS) {
      const [x, z, h] = landmarkAt(L, id), [sx, sy] = signAnchor(L, id), [bx, by] = fracOf(L, x, 0, z);
      expect(sx).toBeCloseTo(bx, 6);              // straight above the building's foot
      expect(sy).toBeLessThan(by);                // and above it on screen
      expect(sx).toBeGreaterThan(0.05); expect(sx).toBeLessThan(0.95);
      expect(sy).toBeGreaterThan(0.03); expect(sy).toBeLessThan(0.97);
      expect(h).toBeGreaterThan(0);
    }
  });

  it('no two sign anchors sit on top of each other', () => {
    for (const L of [LAYOUTS.wide, LAYOUTS.tall]) {
      const a = DEST_IDS.map(id => signAnchor(L, id));
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
        const [p, q] = [a[i]!, a[j]!];
        expect(Math.hypot(p[0] - q[0], (p[1] - q[1]) * L.aspect)).toBeGreaterThan(0.06);
      }
    }
  });

  it('labels slide or lift to clear the ones already placed, and stay inside the map', () => {
    const sign = { l: 100, r: 200, t: 50, b: 80 };
    expect(clearSpot(400, 120, 100, 30, 800, [sign])).toBeNull();          // nothing in the way: default
    const at = clearSpot(210, 100, 100, 30, 800, [sign])!;                 // its corner under the sign: it moves
    expect(at).not.toBeNull();
    const l = 210 - at.p * 100, box = { l, r: l + 100, t: 100 - at.dy - 30, b: 100 - at.dy };
    expect(overlapsAny(box, [sign])).toBe(false);
    expect(box.l).toBeGreaterThanOrEqual(2); expect(box.r).toBeLessThanOrEqual(798);
  });

  it('a label whose usual spot runs off the edge is slid back inside the map', () => {
    const at = clearSpot(370, 300, 200, 40, 380, [])!;                    // Gama-chan near the right edge of a phone
    expect(at).not.toBeNull();
    expect(370 - at.p * 200 + 200).toBeLessThanOrEqual(378);
  });

  it('the speech bubble avoids the signs: above him if it can, else below his feet, never off the map', () => {
    const W = 320, H = 420, w = 110, h = 29;
    // nothing around: straight above his head, tail in the middle
    expect(bubbleSpot(160, 200, 230, w, h, W, H, [])).toEqual({ p: 0.5, below: false, d: 0 });
    // a sign right above his head: the bubble slides or hangs below, and covers no sign
    const sign = { l: 100, t: 150, r: 220, b: 190 };
    const at = bubbleSpot(160, 200, 230, w, h, W, H, [sign]);
    const l = 160 - at.p * w, box = at.below ? { l, r: l + w, t: 238 + at.d, b: 238 + at.d + h + 6 } : { l, r: l + w, t: 200 - at.d - h - 6, b: 200 - at.d };
    expect(overlapsAny(box, [sign])).toBe(false);
    // at the right edge of a phone: it slides back inside
    const e = bubbleSpot(310, 200, 230, w, h, W, H, []), el = 310 - e.p * w;
    expect(el).toBeGreaterThanOrEqual(4); expect(el + w).toBeLessThanOrEqual(W - 4);
  });

  it('the speech bubble always stays inside the map, on a narrow phone too', () => {
    for (const [ax, w, mapW] of [[360, 180, 372], [10, 180, 372], [186, 180, 372], [300, 200, 320]] as const) {
      const p = bubbleTail(ax, w, mapW), l = ax - p * w;
      if (w <= mapW - 8 && ax >= 0.08 * w && ax <= mapW - 0.08 * w) { expect(l).toBeGreaterThanOrEqual(4 - 1e-9); expect(l + w).toBeLessThanOrEqual(mapW - 4 + 1e-9); }
      expect(p).toBeGreaterThanOrEqual(0.08); expect(p).toBeLessThanOrEqual(0.92);
    }
  });
});

describe('🐸 Gama-chan walks the right way round', () => {
  it('back when walking away, front when coming closer, side when going across', () => {
    expect(gamaViewFor(0, -1)).toBe('back');
    expect(gamaViewFor(0.3, -1)).toBe('back');
    expect(gamaViewFor(0, 1)).toBe('front');
    expect(gamaViewFor(1, 0.2)).toBe('side');
    expect(gamaViewFor(-1, -0.3)).toBe('side');
  });

  const trip = (from: 'discovery' | 'home', to: 'discovery' | 'home') => {
    const L = LAYOUTS.wide, pts = [gamaSpot(L, from), ...routeBetween(L, from, to), gamaSpot(L, to)];
    const total = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1]![0], p[1] - pts[i - 1]![1]) : 0), 0);
    const gama = { x: pts[0]![0], z: pts[0]![1], want: 'front', face: 1, walked: 0, gait: 0, step: 0.55 };
    return { L, gama, total, sc: { gama, walk: { pts, i: 0, to, done: 0, total, t: 0, T: walkDuration(total) } } as any };
  };

  it('a walk eases in and out, faces the way it goes, and arrives on time, exactly once', () => {
    const { L, gama, sc } = trip('discovery', 'home'); const T = sc.walk.T;
    const arrived: string[] = [], speeds: number[] = [], views = new Set<string>();
    let last = [gama.x, gama.z], n = 0;
    for (; n < 6000 && sc.walk; n++) {
      stepWalk(sc, 1 / 60, id => arrived.push(id));
      speeds.push(Math.hypot(gama.x - last[0]!, gama.z - last[1]!) * 60); last = [gama.x, gama.z];
      views.add(gama.want);
    }
    expect(arrived).toEqual(['home']);
    expect(n / 60).toBeCloseTo(T, 1);                                    // arrives when planned: no wait after the walk
    expect([gama.x, gama.z]).toEqual(gamaSpot(L, 'home'));
    const top = Math.max(...speeds);
    expect(speeds[0]!).toBeLessThan(top * 0.2);                           // a smooth start
    expect(speeds[speeds.length - 2]!).toBeLessThan(top * 0.2);           // and a smooth stop
    expect(views.has('back')).toBe(true);                                 // Discovery → Home is uphill, away from us
  });

  it('a slow frame never slows him down or throws him across the map', () => {
    const { sc, total } = trip('home', 'discovery'); const T = sc.walk.T;
    stepWalk(sc, T * 0.3, () => {});                                      // one long frame, a third of the trip
    expect(sc.walk.done).toBeCloseTo(walkProfile(0.3).s * total, 6);      // exactly where the clock says he should be
    let n = 0; while (sc.walk && n++ < 1000) stepWalk(sc, 1 / 30, () => {});
    expect(sc.walk).toBeNull();
  });

  it('every trip takes between 0.9 and 2.4 seconds, however far', () => {
    expect(walkDuration(1)).toBe(0.9);
    expect(walkDuration(10)).toBeGreaterThan(0.9);
    expect(walkDuration(200)).toBe(2.4);
    for (let u = 0; u <= 1; u += 0.05) { const a = walkProfile(u).s, b = walkProfile(Math.min(1, u + 0.05)).s; expect(b).toBeGreaterThanOrEqual(a); }
    expect(walkProfile(1).s).toBe(1);
  });

  it('he stops at his building (by its door or beside it), not out in the field', () => {
    for (const L of [LAYOUTS.wide, LAYOUTS.tall]) for (const id of DEST_IDS) {
      if (id === 'rivers') continue;
      const [x, z] = landmarkAt(L, id), [gx, gz] = gamaSpot(L, id);
      expect(Math.hypot(gx - x, gz - z)).toBeLessThan(3);
      expect(gz).toBeGreaterThan(z);                                      // in front of it, so he is never hidden behind it
    }
  });

  /* 25 Nov 2026: Intro dance check — Gama-chan frog-hops along the printed footpath from x0 to Home while Tsunagi
     bounces beside her farmhouse, ending with synchronized hops together before the words/signboards appear. */
  it('during the pop-up intro dance, Gama-chan frog-hops along the footpath to Home and hops together with Tsunagi', () => {
    for (const L of [LAYOUTS.wide, LAYOUTS.tall]) {
      const route = buildIntroRoute(L);
      const tsuBase: [number, number] = [L.at.home[0] + 1.0, L.at.home[1] + 0.6];
      const gama: any = { x: 0, z: 0, hopY: 0, want: 'front', view: 'front', face: 1, walked: 0, gait: 0 };
      const tsunagi: any = { x: tsuBase[0], z: tsuBase[1], y: 0, yaw: 0.1, cy: Math.cos(0.1) };

      // Before dance starts (world still unfolding): heroes wait on the ground
      stepIntroDance({ gama, tsunagi }, route, tsuBase, 1.0);
      expect(gama.hopY).toBe(0);
      expect(tsunagi.y).toBe(0);

      // Mid footpath hop + farmhouse skip
      stepIntroDance({ gama, tsunagi }, route, tsuBase, INTRO_DANCE_START + 0.73);
      expect(gama.hopY).toBeGreaterThan(0.2);
      expect(tsunagi.y).toBeGreaterThan(0.1);

      // Synchronized happy hop together at Home
      stepIntroDance({ gama, tsunagi }, route, tsuBase, INTRO_TOGETHER_START + 0.14);
      expect(gama.hopY).toBeGreaterThan(0.4);
      expect(tsunagi.y).toBeCloseTo(gama.hopY, 5);
      expect([gama.x, gama.z]).toEqual(gamaSpot(L, 'home'));

      // Settled when signboards & greeting bubble appear
      stepIntroDance({ gama, tsunagi }, route, tsuBase, INTRO_WORDS_START + 0.05);
      expect(gama.hopY).toBe(0);
      expect(tsunagi.y).toBe(0);
      expect([gama.x, gama.z]).toEqual(gamaSpot(L, 'home'));
    }
  });
});

describe('🐦 gentle life and 🌊 the river', () => {
  it('birds fly over now and then, the same way every time (deterministic, cheap)', () => {
    const L = LAYOUTS.wide;
    expect(birdFlock(3, L)).toEqual(birdFlock(3, L));
    expect(birdFlock(3, L).length).toBeGreaterThanOrEqual(2);
    expect(birdFlock(10, L)).toEqual([]);                                 // a quiet sky between flocks
  });

  it('only a few small plants hop: spread out, inside the picture, away from every place and anything in front', () => {
    const L = LAYOUTS.wide, box = { x0: -1, x1: 1, y0: 0, y1: 1 };
    const cands: any[] = [];
    for (let x = -24; x <= 24; x += 3) for (let z = -10; z <= 20; z += 3) cands.push({ x, z, box });
    const tall = { x: 0, z: 9.5, box: { x0: -2, x1: 2, y0: 0, y1: 6 } };   // a tall tree standing just in front of (0, 8)
    const pick = pickHoppers(L, [...cands, tall], cands);
    expect(pick.length).toBeGreaterThan(0); expect(pick.length).toBeLessThanOrEqual(6);
    for (const p of pick) {
      const [fx, fy] = fracOf(L, p.x, 0, p.z);
      expect(fx).toBeGreaterThan(0.05); expect(fx).toBeLessThan(0.95); expect(fy).toBeGreaterThan(0.1); expect(fy).toBeLessThan(0.96);
      for (const id of DEST_IDS) { const [x, z] = landmarkAt(L, id); expect(Math.hypot(p.x - x, p.z - z)).toBeGreaterThanOrEqual(6); }
      expect(p.x === 0 && p.z === 8).toBe(false);
    }
    for (let i = 0; i < pick.length; i++) for (let j = i + 1; j < pick.length; j++) expect(Math.hypot(pick[i].x - pick[j].x, pick[i].z - pick[j].z)).toBeGreaterThanOrEqual(8);
  });

  it('a tap on the river counts, a tap on the grass does not', () => {
    const L = LAYOUTS.wide, z = 4, [fx, fy] = fracOf(L, riverXAt(L, z), 0, z);
    expect(tapOnRiver(L, fx, fy)).toBe(true);
    expect(tapOnRiver(L, 0.04, 0.9)).toBe(false);
  });

  it('the koto tune keeps to the yo scale (D, E, G, A, B) and fills its bars', () => {
    for (const [bar, , midi] of PIECE.MELODY) {
      expect(PIECE.scale).toContain(((midi % 12) + 12) % 12);
      expect(bar).toBeGreaterThanOrEqual(0); expect(bar).toBeLessThan(PIECE.BARS);
    }
    expect(PIECE.BPM).toBeGreaterThan(50); expect(PIECE.BPM).toBeLessThan(90);
  });
});

describe('🔈 the sound panel', () => {
  it('nothing plays on load; the switches toggle; only volume and mute are remembered', async () => {
    render(<WorldGateway />);
    await waitFor(() => expect(screen.getByTestId('world-gateway').dataset['ready']).toBe('1'));
    const river = screen.getByTestId('wg-snd-river'), music = screen.getByTestId('wg-snd-music'), mute = screen.getByTestId('wg-snd-mute');
    expect(contexts).toBe(0);                                             // no audio before a tap
    expect(river.getAttribute('aria-pressed')).toBe('false');
    expect(music.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(river);
    await waitFor(() => expect(river.getAttribute('aria-pressed')).toBe('true'));
    expect(contexts).toBe(1);
    fireEvent.click(music); fireEvent.click(music);                       // on, off: never two copies
    await waitFor(() => expect(music.getAttribute('aria-pressed')).toBe('false'));
    fireEvent.click(mute);
    await waitFor(() => expect(mute.getAttribute('aria-pressed')).toBe('true'));
    expect(contexts).toBe(1);                                             // still the one context
    const saved = JSON.parse(localStorage.getItem('unitarcade.gatewaySound') ?? '{}');
    expect(saved).toEqual({ volume: expect.any(Number), muted: true });
  });

  it('map canvas taps never start Web Audio while sound switches are off, and signboard taps still work', async () => {
    render(<WorldGateway />);
    await waitFor(() => expect(screen.getByTestId('world-gateway').dataset['ready']).toBe('1'));
    const cv = document.querySelector('canvas.wg-canvas') as HTMLCanvasElement;
    cv.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 500, right: 800, bottom: 500, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);

    // Tap across river, house, mountain, and paddy while sound switches are off -> zero AudioContexts created
    for (const [cx, cy] of [[400, 250], [200, 220], [400, 70], [160, 300]]) {
      fireEvent.pointerUp(cv, { clientX: cx, clientY: cy });
    }
    expect(contexts).toBe(0);

    // Signboard HTML button taps still open the destination board as before
    fireEvent.click(screen.getByTestId('wg-isle-home'));
    await waitFor(() => expect(screen.getByTestId('wg-board-home')).toBeTruthy());
    expect(contexts).toBe(0);
  });
});

describe('⛶ World Gateway full screen', () => {
  it('opens full screen (window-filling where the browser has no full screen for a page part) and closes with ✕ or Esc', () => {
    render(<WorldGateway />);
    const wrap = screen.getByTestId('wg-fs'), btn = screen.getByTestId('wg-fullscreen');
    expect(wrap.className).not.toContain('is-full');
    fireEvent.click(btn);
    expect(wrap.className).toContain('is-full'); expect(wrap.className).toContain('is-fake');
    expect(document.documentElement.classList.contains('wg-fs-lock')).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(wrap.className).not.toContain('is-full');
    fireEvent.click(btn); fireEvent.click(btn);
    expect(wrap.className).not.toContain('is-full');
    expect(document.documentElement.classList.contains('wg-fs-lock')).toBe(false);
  });
});
