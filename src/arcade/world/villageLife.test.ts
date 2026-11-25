/* 🏡 Living Tsukuba Village tests (25 Nov 2026) — tap surprises, passing travellers,
   MAX_EXTRA_MOVERS = 2 cap, reduced motion / Effects off, Gama-chan seasonal outfits,
   Tsunagi uncovered pose cards, and seasonal Web Audio (never starting while sound is off). */

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { poseSrc, TSU_POSES } from '../data/tsunagiPoses';
import { GatewaySound } from './gatewaySound';
import { buildTsunagiPosePiece, buildWorld, TSUNAGI_POSE, TSUNAGI_TAP_POSES } from './tsukubaWorld';
import {
  activeMoverCount,
  allowedTravellers,
  computePaddies,
  createVillageLife,
  drawVillageLife,
  MAX_EXTRA_MOVERS,
  spawnTraveller,
  stepVillageLife,
  tapVillageWorld,
  TRAVELLER_MAX_WAIT,
  TRAVELLER_MIN_WAIT,
  travellerWorldPos,
  tsunagiTapPoseState,
} from './villageLife';
import { fracOf, landmarkAt, LAYOUTS, riverXAt } from './worldLayout';

const L = LAYOUTS.wide;
const zBot = 22;
const halfAt = () => L.across / 2;

function baseTapOpts(fx: number, fy: number, overrides: Partial<Parameters<typeof tapVillageWorld>[1]> = {}) {
  return {
    calm: false,
    introActive: false,
    L,
    zBot,
    halfAt,
    fx,
    fy,
    lockedIds: new Set<string>(),
    poseCount: TSUNAGI_TAP_POSES.length,
    ...overrides,
  };
}

function baseStepOpts(overrides: Partial<Parameters<typeof stepVillageLife>[2]> = {}) {
  return {
    calm: false,
    introActive: false,
    L,
    zBot,
    halfAt,
    season: 'spring' as const,
    mood: 'day' as const,
    ...overrides,
  };
}

describe('🏡 1. Tap the world for surprises (once per spot at a time)', () => {
  it('fires each spot surprise once per tap and ignores duplicate taps until finished', () => {
    const [hx, hz] = L.at.home;
    const [lmx, lmz] = landmarkAt(L, 'home');
    const paddies = computePaddies(L, zBot, halfAt);
    expect(paddies.length).toBeGreaterThan(0);
    const [px, pz] = paddies[0] as [number, number, number, number];

    const spots = [
      { expected: 'house', pt: fracOf(L, lmx, 2.1, lmz) },
      { expected: 'torii', pt: fracOf(L, hx + 3.4, 1.45, hz - 0.4) },
      { expected: 'river', pt: fracOf(L, riverXAt(L, 4), 0, 4) },
      { expected: 'paddy', pt: fracOf(L, px, 0, pz) },
      { expected: 'mountain', pt: [0.5, 0.14] as [number, number] },
      { expected: 'tsunagi', pt: fracOf(L, hx + 1.0, 1.3, hz + 0.6) },
    ] as const;

    for (const s of spots) {
      const life = createVillageLife();
      expect(activeMoverCount(life)).toBe(0);

      // First tap fires the surprise
      const first = tapVillageWorld(life, baseTapOpts(s.pt[0], s.pt[1]));
      expect(first?.triggered).toBe(s.expected);
      expect(activeMoverCount(life)).toBe(1);

      // Tapping the exact same spot again while active does nothing
      const second = tapVillageWorld(life, baseTapOpts(s.pt[0], s.pt[1]));
      expect(second).toBeNull();
      expect(activeMoverCount(life)).toBe(1);

      // Advance past surprise duration -> spot resets to idle and can be tapped again
      stepVillageLife(life, 4.0, baseStepOpts());
      expect(activeMoverCount(life)).toBe(0);

      const afterDone = tapVillageWorld(life, baseTapOpts(s.pt[0], s.pt[1]));
      expect(afterDone?.triggered).toBe(s.expected);
    }
  });

  it('draws active surprises and travellers onto the cheap live layer without throwing', () => {
    const life = createVillageLife();
    const [lmx, lmz] = landmarkAt(L, 'home');
    const housePt = fracOf(L, lmx, 2.1, lmz);
    tapVillageWorld(life, baseTapOpts(housePt[0], housePt[1]));
    spawnTraveller(life, L, zBot, halfAt, 'spring', 'day', 'bicycle');
    stepVillageLife(life, 0.4, baseStepOpts());

    let strokes = 0;
    let fills = 0;
    const g: any = new Proxy({}, {
      get: (_t, k) => {
        if (k === 'stroke') return () => { strokes++; };
        if (k === 'fill') return () => { fills++; };
        return () => {};
      },
      set: () => true,
    });
    const fakeStage = {
      canvas: { width: 960, height: 600 },
      view: { across: L.across },
      proj: (x: number, y: number, z: number) => [480 + x * 16, 300 + (z * 0.64 - y * 0.76) * 16, 1] as const,
    };

    drawVillageLife(fakeStage, g, L, life, 'day');
    expect(fills + strokes).toBeGreaterThanOrEqual(6);
  });
});

describe('🚲 2. At most 2 extra movers + passing village travellers', () => {
  it('enforces MAX_EXTRA_MOVERS = 2 across simultaneous taps and passing travellers', () => {
    const life = createVillageLife();
    const [lmx, lmz] = landmarkAt(L, 'home');
    const [hx, hz] = L.at.home;
    const housePt = fracOf(L, lmx, 2.1, lmz);
    const toriiPt = fracOf(L, hx + 3.4, 1.45, hz - 0.4);
    const riverPt = fracOf(L, riverXAt(L, 4), 0, 4);

    expect(tapVillageWorld(life, baseTapOpts(housePt[0], housePt[1]))?.triggered).toBe('house');
    expect(tapVillageWorld(life, baseTapOpts(toriiPt[0], toriiPt[1]))?.triggered).toBe('torii');
    expect(activeMoverCount(life)).toBe(MAX_EXTRA_MOVERS);

    // 3rd tap is blocked while 2 movers are active
    expect(tapVillageWorld(life, baseTapOpts(riverPt[0], riverPt[1]))).toBeNull();
    expect(activeMoverCount(life)).toBe(MAX_EXTRA_MOVERS);

    // Traveller timer will NOT spawn a 3rd mover while 2 surprises are active
    life.nextTravellerIn = 0.01;
    stepVillageLife(life, 0.2, baseStepOpts());
    expect(life.traveller).toBeNull();
    expect(activeMoverCount(life)).toBe(MAX_EXTRA_MOVERS);
  });

  it('spawns ONE traveller every 12–20 s after the intro, never during intro, and respects seasonal rules', () => {
    const life = createVillageLife(3);
    expect(life.nextTravellerIn).toBeGreaterThanOrEqual(TRAVELLER_MIN_WAIT);
    expect(life.nextTravellerIn).toBeLessThanOrEqual(TRAVELLER_MAX_WAIT);

    // Stepping 30 s during the pop-up intro never spawns a traveller
    for (let i = 0; i < 30; i++) {
      stepVillageLife(life, 1.0, baseStepOpts({ introActive: true }));
      expect(life.traveller).toBeNull();
    }

    // After intro finishes, stepping past nextTravellerIn spawns exactly 1 traveller
    stepVillageLife(life, TRAVELLER_MAX_WAIT + 0.5, baseStepOpts({ introActive: false }));
    expect(life.traveller).not.toBeNull();
    expect(activeMoverCount(life)).toBe(1);

    // Tapping the traveller triggers its tiny reaction once without adding another mover
    const pos = travellerWorldPos(life.traveller!);
    const [tx, ty] = fracOf(L, pos.x, pos.y + 0.7, pos.z);
    const react = tapVillageWorld(life, baseTapOpts(tx, ty));
    expect(react?.triggered).toBe('traveller');
    expect(life.traveller!.reacted).toBe(true);
    expect(activeMoverCount(life)).toBe(1);
    expect(tapVillageWorld(life, baseTapOpts(tx, ty))).toBeNull();

    // Seasonal traveller rules: no tractor in winter, no kite in winter dusk
    expect(allowedTravellers('spring', 'day')).toEqual(['bicycle', 'bus', 'tractor', 'kite']);
    expect(allowedTravellers('winter', 'day')).toEqual(['bicycle', 'bus', 'kite']);
    expect(allowedTravellers('winter', 'dusk')).toEqual(['bicycle', 'bus']);

    const winterDusk = createVillageLife(9);
    const spawned = spawnTraveller(winterDusk, L, zBot, halfAt, 'winter', 'dusk', 'kite');
    expect(spawned?.kind).not.toBe('kite');
    expect(spawned?.kind).not.toBe('tractor');
  });
});

describe('🎛️ 3. Reduce motion / Effects off disables all new motion', () => {
  it('blocks taps and clears any active surprises or travellers when calm is true', () => {
    const life = createVillageLife();
    const [lmx, lmz] = landmarkAt(L, 'home');
    const housePt = fracOf(L, lmx, 2.1, lmz);

    // Calm prevents tap surprises
    expect(tapVillageWorld(life, baseTapOpts(housePt[0], housePt[1], { calm: true }))).toBeNull();
    expect(activeMoverCount(life)).toBe(0);

    // If a surprise + traveller were active and user switches Effects off, stepVillageLife clears them immediately
    tapVillageWorld(life, baseTapOpts(housePt[0], housePt[1], { calm: false }));
    spawnTraveller(life, L, zBot, halfAt, 'summer', 'day', 'bicycle');
    expect(activeMoverCount(life)).toBe(2);

    stepVillageLife(life, 0.016, baseStepOpts({ calm: true }));
    expect(activeMoverCount(life)).toBe(0);
    expect(life.traveller).toBeNull();

    // Even after 60 seconds in calm mode, nothing spawns
    stepVillageLife(life, 60, baseStepOpts({ calm: true }));
    expect(activeMoverCount(life)).toBe(0);
  });
});

describe('🐸 4. Gama-chan seasonal outfits & Tsunagi uncovered clay poses', () => {
  it('gives Gama-chan his matching seasonal outfit while keeping Tsunagi completely uncovered', () => {
    // Verify Tsunagi pose files all exist in public/tsunagi/poses and match tsunagiPoses.ts
    const knownSrcs = new Set(TSU_POSES.map(p => poseSrc(p.id)));
    expect(knownSrcs.has(TSUNAGI_POSE)).toBe(true);
    for (const pose of TSUNAGI_TAP_POSES) {
      expect(knownSrcs.has(pose.src)).toBe(true);
      const diskPath = resolve(process.cwd(), 'public' + pose.src);
      expect(existsSync(diskPath)).toBe(true);
    }

    // Verify Tsunagi's cut-out builder draws ONLY her image onto the card (zero outfits, hats, scarves, or innerShade overlays)
    const paintCalls: string[] = [];
    const fakeStageForTsunagi: any = {
      piece: (_pts: any, paint: (P: any) => void, opts: any) => {
        const P = new Proxy({}, {
          get: (_t, key) => (..._args: any[]) => { paintCalls.push(String(key)); },
        });
        paint(P);
        return { opts, spring: { p: 1 } };
      },
    };
    const fakeImg = { width: 410, height: 411, naturalWidth: 410, naturalHeight: 411 };
    // Stub document.createElement('canvas') 2D context for P2.fromDrawing in jsdom
    const origCreate = document.createElement.bind(document);
    document.createElement = ((tag: string) => {
      const el = origCreate(tag);
      if (tag === 'canvas') {
        (el as any).getContext = () => new Proxy({
          getImageData: (_x: number, _y: number, w: number, h: number) => {
            const data = new Uint8ClampedArray(w * h * 4);
            // Opaque center silhouette so marching-squares trace succeeds cleanly
            for (let y = 4; y < h - 4; y++) {
              for (let x = 4; x < w - 4; x++) data[(y * w + x) * 4 + 3] = 255;
            }
            return { data, width: w, height: h };
          },
          createLinearGradient: () => ({ addColorStop: () => {} }),
          createRadialGradient: () => ({ addColorStop: () => {} }),
          createPattern: () => ({}),
        }, {
          get: (target: any, key) => (key in target ? target[key] : () => {}),
          set: () => true,
        });
      }
      return el;
    }) as typeof document.createElement;

    try {
      buildTsunagiPosePiece(fakeStageForTsunagi, L, fakeImg, 387 / 408, 56);
      // Only backing stock `fill` + `draw` (her image): NO `innerShade`, NO `stroke`, NO outfit overlays!
      expect(paintCalls).toEqual(['fill', 'draw']);

      // Verify Gama-chan gets each season's outfit in buildWorld
      const expectedOutfits = {
        spring: 'petal',
        summer: 'straw-hat',
        autumn: 'maple-leaf',
        winter: 'scarf-hat',
      } as const;

      for (const [season, outfit] of Object.entries(expectedOutfits)) {
        const pieces: any[] = [];
        const minimalStage: any = {
          zBot: 22,
          pieces,
          halfAt: () => L.across / 2,
          printGround: () => {},
          piece: (_pts: any, _paint: any, opts: any) => {
            const p = { ...opts, box: { x0: -1, x1: 1, y0: 0, y1: 2, w: 2, h: 2 }, spring: { p: 1, reset: () => {} } };
            pieces.push(p);
            return p;
          },
        };
        const W = buildWorld(minimalStage, L, { mood: 'day', season, locked: {}, tsunagi: fakeImg as any });
        // Run Gama-chan's puppet task (last task in W.tasks) so his front/back/side seasonal outfits are drawn & verified
        W.tasks[W.tasks.length - 1]!();
        expect(W.gama.outfit).toBe(outfit);
        const bodies = W.gama.bodies as Record<string, unknown>;
        expect(bodies['front']).toBeTruthy();
        expect(bodies['back']).toBeTruthy();
        expect(bodies['side']).toBeTruthy();
      }
    } finally {
      document.createElement = origCreate;
    }

    // Verify Tsunagi tap pose bounce rises, swaps pose index, and returns to -1 (default 001-wave)
    const life = createVillageLife();
    const [hx, hz] = L.at.home;
    const tsuPt = fracOf(L, hx + 1.0, 1.3, hz + 0.6);
    expect(tapVillageWorld(life, baseTapOpts(tsuPt[0], tsuPt[1]))?.triggered).toBe('tsunagi');
    stepVillageLife(life, 0.25, baseStepOpts());
    const mid = tsunagiTapPoseState(life);
    expect(mid.poseIdx).toBe(0);
    expect(mid.bounceY).toBeGreaterThan(0.1);
    stepVillageLife(life, 2.5, baseStepOpts());
    expect(tsunagiTapPoseState(life)).toEqual({ poseIdx: -1, bounceY: 0 });
  });
});

describe('🎐 5. Season Web Audio (never starts while sound is off)', () => {
  let contexts = 0;
  let targetCalls: { value: number; timeConstant: number }[] = [];

  beforeEach(() => {
    contexts = 0;
    targetCalls = [];
    const makeNode = (): any => new Proxy(function () {}, {
      get: (_t, k) => {
        if (k === 'then') return undefined;
        if (k === Symbol.toPrimitive) return () => 0;
        if (k === 'currentTime') return 1.0;
        if (k === 'sampleRate') return 24000;
        if (k === 'state') return 'running';
        if (k === 'length') return 24000;
        if (k === 'getChannelData') return () => new Float32Array(24000);
        if (k === 'setTargetAtTime') {
          return (value: number, _startTime: number, timeConstant: number) => {
            targetCalls.push({ value, timeConstant });
          };
        }
        return makeNode();
      },
      apply: () => makeNode(),
      construct: () => makeNode(),
      set: () => true,
    });
    (window as any).AudioContext = function () {
      contexts++;
      return makeNode();
    };
  });

  afterEach(() => {
    localStorage.clear();
    delete (window as any).AudioContext;
  });

  it('never creates AudioContext or plays chimes/season voices while panel sound switches are off', () => {
    const snd = new GatewaySound();
    snd.setSeason('spring');
    snd.setSeason('summer');
    expect(snd.playTapEffect('torii-bell')).toBe(false);
    expect(snd.playTapEffect('bicycle-bell')).toBe(false);
    expect(snd.playTapEffect('splash')).toBe(false);
    expect(contexts).toBe(0);
    expect(snd.state.unlocked).toBe(false);
    expect(snd.activeSeasonSound).toBeNull();
  });

  it('starts the matching season voice (~1 s fade) when River or Koto turns on, cycles with season, and stops when turned off', () => {
    const snd = new GatewaySound();
    snd.setSeason('spring');

    // Visitor turns River ON in the sound panel
    snd.toggleRiver();
    expect(contexts).toBe(1);
    expect(snd.activeSeasonSound).toBe('spring');
    expect(snd.playTapEffect('torii-bell')).toBe(true);
    // ~1 s smooth fade uses timeConstant ≈ 0.33 s (3 * 0.33 ≈ 1.0 s)
    expect(targetCalls.some(c => Math.abs(c.timeConstant - 0.33) < 0.05 && c.value > 0)).toBe(true);

    // Switching across all four seasons crossfades to each season's Web Audio voice without extra AudioContexts
    for (const s of ['summer', 'autumn', 'winter', 'spring'] as const) {
      snd.setSeason(s);
      expect(snd.activeSeasonSound).toBe(s);
      expect(contexts).toBe(1);
    }

    // Muting silences tap effects too
    snd.setMuted(true);
    expect(snd.playTapEffect('torii-bell')).toBe(false);
    snd.setMuted(false);
    expect(snd.playTapEffect('bus-beep')).toBe(true);

    // Turning River OFF stops the seasonal voice
    snd.toggleRiver();
    expect(snd.activeSeasonSound).toBeNull();
    expect(snd.playTapEffect('torii-bell')).toBe(false);
    snd.dispose();
  });
});
