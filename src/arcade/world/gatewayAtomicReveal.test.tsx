import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

/* Controllable mocks for the canvas stage and world build tasks so we can observe every step of the reveal gate */
type Deferred<T> = { promise: Promise<T>; resolve: (v: T) => void; reject: (e: unknown) => void };
function defer<T>(): Deferred<T> {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const mockState = {
  stageEnabled: true,
  folding: true,
  renderCalls: 0,
  renderBaseCalls: 0,
  renderLiveCalls: 0,
  setOpenCalls: [] as Array<{ open: boolean; opts: any }>,
  tasksRun: 0,
  totalTasks: 3,
  lockedIds: ['rivers', 'discovery', 'map'] as string[],
};

const makeFakePiece = (group: string | null, z: number, live = false) => ({
  group,
  z,
  x: 0,
  y: 0,
  yaw: 0,
  cy: 1,
  jit: 0,
  live,
  rider: null as any,
  pending: false,
  wait: 0,
  spring: {
    p: 0,
    target: 0,
    atRest: true,
    reset(v: number) { this.p = v; this.target = v; this.atRest = true; },
    set(v: number) { this.target = v; this.atRest = this.p === v; },
    step() { this.p = this.target; this.atRest = true; },
  },
});

const createFakeStage = () => {
  const pieces = [
    makeFakePiece(null, -18),
    makeFakePiece('home', -10),
    makeFakePiece('library', -4),
    makeFakePiece('rivers', 6),
  ];
  return {
    pieces,
    t: 0,
    sway: false,
    under: null as any,
    live: null as any,
    over: null as any,
    setOpen: vi.fn((open: boolean, opts: any = {}) => {
      mockState.setOpenCalls.push({ open, opts });
      for (const p of pieces) {
        if (opts.instant) {
          p.pending = false;
          p.spring.reset(open ? 1 : 0);
        } else {
          p.pending = true;
          mockState.folding = true;
        }
      }
    }),
    initFoldBase: vi.fn(),
    stepSharpUpgrade: vi.fn(() => true),
    folding: () => mockState.folding,
    settled: () => !mockState.folding,
    update: vi.fn((dt: number) => {
      for (const p of pieces) {
        if (p.pending) { p.pending = false; p.spring.reset(1); }
      }
      if (dt > 0) mockState.folding = false;
    }),
    render: vi.fn(() => { mockState.renderCalls++; }),
    renderBase: vi.fn(() => { mockState.renderBaseCalls++; }),
    renderLive: vi.fn(() => { mockState.renderLiveCalls++; }),
    invalidate: vi.fn(),
    resize: vi.fn(),
    pop: vi.fn(),
    buildMs: () => 12,
  };
};

vi.mock('../lib/locks', () => ({
  useLocks: () => ({
    ready: true, teacher: false, online: false, cloud: true,
    rows: { 'home#universe': { id: 'home#universe', enabled: mockState.lockedIds.includes('rivers'), open_until: null } },
    isOpen: (id: string) => ['g5', 'g5/u1'].includes(id),
  }),
}));
vi.mock('../lib/view', async orig => ({ ...(await orig<typeof import('../lib/view')>()), useStudentPreview: () => false }));
vi.mock('../lib/router', async orig => ({ ...(await orig<typeof import('../lib/router')>()), go: vi.fn() }));
vi.mock('../components/tsunagiday/open', () => ({ openTsunagiDay: vi.fn() }));
vi.mock('../components/open', () => ({ openTsunagiPlanet: vi.fn() }));
vi.mock('../games/funzone', () => ({ FunZone: () => null }));
vi.mock('./paper/stage2d', () => ({
  createStage: () => (mockState.stageEnabled ? createFakeStage() : null),
}));
vi.mock('./tsukubaWorld', () => ({
  TSUNAGI_POSE: '/tsunagi/poses/001-wave.webp',
  PALETTE: {
    day: { ground: '#d6dcae', shadow: '#5e2c10', grade: 'none' },
    dusk: { ground: '#a6a6bc', shadow: '#2a2a64', grade: 'none' },
  },
  paletteFor: (_season: string, mood: string) => (
    mood === 'dusk'
      ? { ground: '#a6a6bc', shadow: '#2a2a64', grade: 'none' }
      : { ground: '#d6dcae', shadow: '#5e2c10', grade: 'none' }
  ),
  poseGama: vi.fn(),
  buildWorld: (S: any, _LY: any, opts: any) => {
    const tsunagi = S.piece ? null : { x: 1, z: -9.4, y: 0, yaw: 0.1, cy: Math.cos(0.1), live: true };
    const tasks = Array.from({ length: mockState.totalTasks }, (_, idx) => () => {
      mockState.tasksRun = idx + 1;
    });
    return {
      tasks,
      gama: { x: 0, z: 0, hopY: 0, want: 'front', view: 'front', face: 1, walked: 0, gait: 0 },
      tsunagi,
      lanterns: [],
      tsunagiLoaded: !!opts?.tsunagi,
    };
  },
}));

import {
  INTRO_DANCE_START,
  INTRO_TOTAL,
  INTRO_WORDS_START,
  SEASON_STORAGE_KEY,
  WorldGateway,
  isGatewayReady,
} from './WorldGateway';
import { DEST_IDS } from './gatewayDestinations';

/* Controllable Image constructor so we can delay onload/decode or trigger onerror deterministically */
type FakeImage = {
  src: string;
  decoding: string;
  complete: boolean;
  naturalWidth: number;
  naturalHeight: number;
  onload: (() => void) | null;
  onerror: (() => void) | null;
  decode: () => Promise<void>;
  triggerLoad: (decodePromise?: Promise<void>) => void;
  triggerError: () => void;
};

let createdImages: FakeImage[] = [];
const OriginalImage = globalThis.Image;

function installControllableImage() {
  createdImages = [];
  (globalThis as any).Image = class MockImage {
    src = '';
    decoding = 'auto';
    complete = false;
    naturalWidth = 0;
    naturalHeight = 0;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    private _decodePromise: Promise<void> = Promise.resolve();
    decode = () => this._decodePromise;
    constructor() {
      createdImages.push(this as unknown as FakeImage);
    }
    triggerLoad(decodePromise?: Promise<void>) {
      this.complete = true;
      this.naturalWidth = 320;
      this.naturalHeight = 411;
      if (decodePromise) this._decodePromise = decodePromise;
      this.onload?.();
    }
    triggerError() {
      this.onerror?.();
    }
  };
}

beforeEach(() => {
  mockState.stageEnabled = true;
  mockState.folding = false;
  mockState.renderCalls = 0;
  mockState.renderBaseCalls = 0;
  mockState.renderLiveCalls = 0;
  mockState.setOpenCalls = [];
  mockState.tasksRun = 0;
  mockState.totalTasks = 3;
  mockState.lockedIds = [];
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.classList.add('ua-juice');
  installControllableImage();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.getElementById('ua-juice-css')?.remove();
  (globalThis as any).Image = OriginalImage;
  delete (window as any).__papercraft;
  vi.clearAllMocks();
});

/* 25 Nov 2026: Updated intentionally from the old "everything appears at once" reveal to the new pop-up book intro order:
   1. Closed book still conceals everything until Tsunagi loads+decodes and every card is printed (zero flash/layout shift).
   2. On first open in a session, the paper world unfolds first (`data-ready="1"`, `data-intro="world"`) with title,
      signboards and Gama-chan's bubble kept hidden (mounted in the DOM, `tabIndex={-1}` so keyboard focus skips them).
   3. Gama-chan frog-hops along the footpath & Tsunagi bounces beside her farmhouse, then words/signs/bubble pop in
      (`data-intro="words"` -> `"done"`). Repeat opens in the session, tap-to-skip, and reduced motion / Effects off
      skip straight to the standing world (`data-intro="done"`). */
describe('📖 World Gateway — Closed-Book Readiness Gate & Pop-Up Intro Order', () => {
  it('1, 3, 4: conceals everything behind the closed book until ready, then unfolds the world first (words hidden & unfocusable) before revealing signs and greeting bubble', async () => {
    mockState.lockedIds = ['rivers'];
    render(<WorldGateway />);

    const root = screen.getByTestId('world-gateway');
    const scene = screen.getByTestId('wg-scene');

    // Immediately on first mount: closed book is visible, entire scene is concealed
    expect(root.dataset['ready']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByTestId('wg-loading')).toBeInTheDocument();
    expect(document.querySelector('.wg-loading-book')).toBeInTheDocument();
    expect(document.querySelector('.wg-loading-cover')).toBeInTheDocument();

    // Wait for Image to be created for Tsunagi
    await waitFor(() => expect(createdImages.length).toBe(1));
    expect(createdImages[0]!.src).toBe('/tsunagi/poses/001-wave.webp');

    // Still hidden while Tsunagi is loading; signboards are real HTML buttons already mounted in the scene
    expect(root.dataset['ready']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('true');
    for (const id of DEST_IDS) {
      expect(scene.contains(screen.getByTestId('wg-isle-' + id))).toBe(true);
    }

    // Even after onload fires, if decode() has not settled yet, scene stays hidden!
    const decodeGate = defer<void>();
    act(() => { createdImages[0]!.triggerLoad(decodeGate.promise); });
    await act(async () => { await Promise.resolve(); });
    expect(root.dataset['ready']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('true');

    // Once decode() completes, all cards print and the world opens FIRST (`data-intro="world"`, layered pop-up)
    await act(async () => { decodeGate.resolve(); await decodeGate.promise; });
    await waitFor(() => expect(root.dataset['ready']).toBe('1'));

    expect(scene.getAttribute('aria-hidden')).toBe('false');
    expect(screen.queryByTestId('wg-loading')).toBeNull();
    expect(mockState.tasksRun).toBe(mockState.totalTasks);
    expect(root.dataset['intro']).toBe('world');
    expect(localStorage.getItem(SEASON_STORAGE_KEY)).toBeTruthy();
    expect(mockState.setOpenCalls).toContainEqual({ open: true, opts: { layered: true } });
    expect(mockState.renderCalls).toBeGreaterThanOrEqual(1);

    // Locked places ('rivers') stay folded flat during the intro
    const pc = (window as any).__papercraft;
    const riversPiece = pc.stage.pieces.find((p: any) => p.group === 'rivers');
    expect(riversPiece.pending).toBe(false);
    expect(riversPiece.spring.p).toBe(0);

    // Signboards stay mounted as real <button> elements, but keyboard focus cannot land on them while hidden
    for (const id of DEST_IDS) {
      const btn = screen.getByTestId('wg-isle-' + id) as HTMLButtonElement;
      expect(btn.tagName).toBe('BUTTON');
      expect(btn.tabIndex).toBe(-1);
    }
    expect(screen.getByTestId('wg-gama').getAttribute('aria-hidden')).toBe('true');

    // Step into the character dance (2.85s): Gama-chan hops on the footpath and Tsunagi bounces, words still hidden
    act(() => { pc.step(INTRO_DANCE_START + 0.7); });
    expect(root.dataset['intro']).toBe('world');
    expect(pc.scene.gama.hopY).toBeGreaterThan(0);
    expect(pc.scene.tsunagi.y).toBeGreaterThan(0);

    // Step past INTRO_WORDS_START (4.40s): title, signboards and greeting bubble reveal & signboards become focusable
    act(() => { pc.step(INTRO_WORDS_START - (INTRO_DANCE_START + 0.7) + 0.05); });
    expect(root.dataset['intro']).toBe('words');
    for (const id of DEST_IDS) {
      expect((screen.getByTestId('wg-isle-' + id) as HTMLButtonElement).tabIndex).toBe(0);
    }
    /* 26 Nov 2026: Gama-chan's bubble stays quiet after the intro; it appears when you tap him or choose a place */
    expect(screen.getByTestId('wg-gama').getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByTestId('wg-gama').className).toContain('is-quiet');
    expect(screen.getByTestId('wg-gama').textContent).toContain('Where shall we go?');

    // Step to INTRO_TOTAL: intro finishes cleanly with locked places still folded flat
    act(() => { pc.step(INTRO_TOTAL - INTRO_WORDS_START + 0.1); });
    expect(root.dataset['intro']).toBe('done');
    expect(riversPiece.spring.p).toBe(0);
  });

  it('1b: every reopen (unmount → mount) AND every tab return (visibilitychange) replays the pop-up intro and cycles spring → summer → autumn → winter → spring', async () => {
    // Seed last season to winter so next open starts cleanly at spring
    localStorage.setItem(SEASON_STORAGE_KEY, 'winter');

    // Open #1 -> spring + full intro
    const { unmount } = render(<WorldGateway />);
    await waitFor(() => expect(createdImages.length).toBe(1));
    act(() => { createdImages[0]!.triggerLoad(); });
    let root = screen.getByTestId('world-gateway');
    await waitFor(() => expect(root.dataset['ready']).toBe('1'));
    expect(root.dataset['season']).toBe('spring');
    expect(root.dataset['intro']).toBe('world');
    fireEvent.click(root); // skip to end
    expect(root.dataset['intro']).toBe('done');
    expect(screen.getByTestId('wg-gama').textContent).toContain("It's spring! Where shall we go?");

    // Navigate away and come back (re-mount) -> summer + full intro replays!
    unmount();
    render(<WorldGateway />);
    await waitFor(() => expect(createdImages.length).toBe(2));
    act(() => { createdImages[1]!.triggerLoad(); });
    root = screen.getByTestId('world-gateway');
    await waitFor(() => expect(root.dataset['ready']).toBe('1'));
    expect(root.dataset['season']).toBe('summer');
    expect(root.dataset['intro']).toBe('world');
    fireEvent.click(root);
    expect(root.dataset['intro']).toBe('done');
    expect(screen.getByTestId('wg-gama').textContent).toContain("It's summer! Where shall we go?");

    // Same-visit interactions (opening board, toggling dark theme) must NOT restart the intro
    fireEvent.click(screen.getByTestId('wg-isle-library'));
    expect(screen.getByTestId('wg-board-library')).toBeInTheDocument();
    expect(root.dataset['intro']).toBe('done');
    act(() => { document.documentElement.setAttribute('data-theme', 'dark'); });
    await waitFor(() => expect((window as any).__papercraft.mood).toBe('dusk'));
    expect(root.dataset['intro']).toBe('done');
    expect(screen.getByTestId('wg-board-library')).toBeInTheDocument();

    // Hide browser tab -> folds world flat while hidden; return to tab -> advances to autumn & replays intro!
    const origHidden = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden');
    try {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      act(() => { document.dispatchEvent(new Event('visibilitychange')); });
      expect(root.dataset['intro']).toBe('world');

      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      act(() => { document.dispatchEvent(new Event('visibilitychange')); });
      await waitFor(() => expect(root.dataset['season']).toBe('autumn'));
      expect(root.dataset['intro']).toBe('world');

      fireEvent.click(root);
      expect(root.dataset['intro']).toBe('done');
      expect(screen.getByTestId('wg-gama').textContent).toContain("It's autumn! Where shall we go?");

      // One more tab hide/return -> winter, then one more -> wraps back to spring!
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      act(() => { document.dispatchEvent(new Event('visibilitychange')); });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      act(() => { document.dispatchEvent(new Event('visibilitychange')); });
      await waitFor(() => expect(root.dataset['season']).toBe('winter'));
      fireEvent.click(root);
      expect(screen.getByTestId('wg-gama').textContent).toContain("It's winter! Where shall we go?");
      expect(localStorage.getItem(SEASON_STORAGE_KEY)).toBe('winter');
    } finally {
      if (origHidden) Object.defineProperty(document, 'hidden', origHidden);
      else delete (document as any).hidden;
    }
  });

  it('1c: any tap during the intro skips immediately to the finished standing world with signs & bubble shown', async () => {
    render(<WorldGateway />);
    await waitFor(() => expect(createdImages.length).toBe(1));
    act(() => { createdImages[0]!.triggerLoad(); });

    const root = screen.getByTestId('world-gateway');
    await waitFor(() => expect(root.dataset['ready']).toBe('1'));
    expect(root.dataset['intro']).toBe('world');

    fireEvent.click(root);
    expect(root.dataset['intro']).toBe('done');
    expect(root.dataset['introSkipped']).toBe('1');
    for (const id of DEST_IDS) {
      expect((screen.getByTestId('wg-isle-' + id) as HTMLButtonElement).tabIndex).toBe(0);
    }
    /* 26 Nov 2026: Gama-chan's bubble stays quiet after the intro; it appears when you tap him or choose a place */
    expect(screen.getByTestId('wg-gama').getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByTestId('wg-gama').className).toContain('is-quiet');
  });

  it('1d: Effects off (`html:not(.ua-juice)`) skips the intro and shows the instant standing world', async () => {
    const style = document.createElement('style');
    style.id = 'ua-juice-css';
    document.head.appendChild(style);
    document.documentElement.classList.remove('ua-juice');

    render(<WorldGateway />);
    await waitFor(() => expect(createdImages.length).toBe(1));
    act(() => { createdImages[0]!.triggerLoad(); });

    const root = screen.getByTestId('world-gateway');
    await waitFor(() => expect(root.dataset['ready']).toBe('1'));
    expect(root.dataset['intro']).toBe('done');
    expect(mockState.setOpenCalls).toContainEqual({ open: true, opts: { instant: true } });
  });

  it('1e: prefers-reduced-motion skips the intro, and tapping the river during an intro skips without starting river sound', async () => {
    let audioContexts = 0;
    const origAC = (window as any).AudioContext;
    const origMM = window.matchMedia;
    (window as any).AudioContext = function () { audioContexts++; return {}; };

    try {
      // First: verify tapping the canvas river coordinate during intro skips intro WITHOUT creating an AudioContext
      render(<WorldGateway />);
      await waitFor(() => expect(createdImages.length).toBe(1));
      act(() => { createdImages[0]!.triggerLoad(); });
      const root = screen.getByTestId('world-gateway');
      await waitFor(() => expect(root.dataset['ready']).toBe('1'));
      expect(root.dataset['intro']).toBe('world');
      expect(audioContexts).toBe(0);

      const canvas = document.querySelector('canvas.wg-canvas') as HTMLCanvasElement;
      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 0, top: 0, width: 1000, height: 680, right: 1000, bottom: 680, x: 0, y: 0, toJSON: () => ({}),
      } as DOMRect);
      fireEvent.pointerUp(canvas, { clientX: 500, clientY: 340 });
      expect(root.dataset['intro']).toBe('done');
      expect(audioContexts).toBe(0);

      cleanup();
      sessionStorage.clear();

      // Second: verify prefers-reduced-motion: reduce bypasses the intro immediately
      window.matchMedia = vi.fn().mockImplementation((q: string) => ({
        matches: q.includes('prefers-reduced-motion'),
        media: q,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })) as any;

      render(<WorldGateway />);
      await waitFor(() => expect(createdImages.length).toBe(2));
      act(() => { createdImages[1]!.triggerLoad(); });
      const root2 = screen.getByTestId('world-gateway');
      await waitFor(() => expect(root2.dataset['ready']).toBe('1'));
      expect(root2.dataset['intro']).toBe('done');
    } finally {
      window.matchMedia = origMM;
      if (origAC) (window as any).AudioContext = origAC;
      else delete (window as any).AudioContext;
    }
  });

  it('2: readiness gate blocks reveal if even one required card is not rendered or any gate condition is false', () => {
    expect(isGatewayReady({ imageReady: false, cardsCompleted: 10, cardsTotal: 10, signboardsReady: true, rendererReady: true })).toBe(false);
    expect(isGatewayReady({ imageReady: true, cardsCompleted: 9, cardsTotal: 10, signboardsReady: true, rendererReady: true })).toBe(false);
    expect(isGatewayReady({ imageReady: true, cardsCompleted: 0, cardsTotal: 0, signboardsReady: true, rendererReady: true })).toBe(false);
    expect(isGatewayReady({ imageReady: true, cardsCompleted: 10, cardsTotal: 10, signboardsReady: false, rendererReady: true })).toBe(false);
    expect(isGatewayReady({ imageReady: true, cardsCompleted: 10, cardsTotal: 10, signboardsReady: true, rendererReady: false })).toBe(false);
    expect(isGatewayReady({ imageReady: true, cardsCompleted: 10, cardsTotal: 10, signboardsReady: true, rendererReady: true })).toBe(true);
  });

  it('5: a late image load does not cause an early reveal and stale loads after unmount are ignored', async () => {
    const { unmount } = render(<WorldGateway />);
    await waitFor(() => expect(createdImages.length).toBe(1));
    const root = screen.getByTestId('world-gateway');

    // Simulate waiting 80ms with image still pending -> still NOT revealed
    await act(async () => { await new Promise(r => setTimeout(r, 80)); });
    expect(root.dataset['ready']).toBe('0');
    expect(mockState.renderBaseCalls).toBe(0);
    expect(mockState.renderCalls).toBe(0);

    // Unmount before image finishes -> resolving late image must not throw or render
    unmount();
    act(() => { createdImages[0]!.triggerLoad(); });
    await act(async () => { await new Promise(r => setTimeout(r, 30)); });
    expect(mockState.renderBaseCalls).toBe(0);
    expect(mockState.renderCalls).toBe(0);
  });

  it('6: a failed Tsunagi image never exposes a partially rendered scene and offers deliberate retry recovery', async () => {
    render(<WorldGateway />);
    await waitFor(() => expect(createdImages.length).toBe(1));

    act(() => { createdImages[0]!.triggerError(); });

    const root = screen.getByTestId('world-gateway');
    const scene = screen.getByTestId('wg-scene');

    await waitFor(() => expect(root.dataset['assetError']).toBe('1'));
    expect(root.dataset['ready']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByTestId('wg-asset-error')).toBeInTheDocument();
    expect(mockState.renderBaseCalls).toBe(0);

    // Clicking retry starts a fresh load and reveals once it succeeds
    fireEvent.click(screen.getByTestId('wg-retry'));
    await waitFor(() => expect(createdImages.length).toBe(2));
    act(() => { createdImages[1]!.triggerLoad(); });

    await waitFor(() => expect(root.dataset['ready']).toBe('1'));
    expect(root.dataset['assetError']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('false');
    expect(screen.queryByTestId('wg-loading')).toBeNull();
  });

  it('7, 8, 9: CSS enforces zero first-paint flash, world-first word concealment (visibility/opacity, not DOM removal), staggered sign pop, and no fixed reveal timer', () => {
    const css = readFileSync(resolve(__dirname, 'worldGateway.css'), 'utf8');
    const tsx = readFileSync(resolve(__dirname, 'WorldGateway.tsx'), 'utf8');

    // First-paint concealment & scene readiness reveal
    expect(css).toMatch(/\.wg-scene\s*\{\s*visibility:\s*hidden;\s*opacity:\s*0;\s*pointer-events:\s*none;/);
    expect(css).toMatch(/\.wg-root\[data-ready="1"\]\s+\.wg-scene\s*\{\s*visibility:\s*visible;\s*opacity:\s*1;\s*pointer-events:\s*auto;/);

    // 25 Nov 2026: During `data-intro="world"`, words/signs/bubble are hidden via visibility/opacity (no layout shift)
    expect(css).toMatch(/\.wg-root\[data-intro="world"\]\s+\.wg-sign[\s\S]*?visibility:\s*hidden;\s*opacity:\s*0;\s*pointer-events:\s*none;/);
    expect(css).toMatch(/wg-sign-pop/);

    // Closed book occupies exact final dimensions (absolute inset: 0 over normal-flow .wg-scene)
    expect(css).toMatch(/\.wg-loading\s*\{[^}]*position:\s*absolute;\s*inset:\s*0;/);

    // Reduced motion uses simple crossfade and disables cover animation
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.wg-loading-cover\s*\{\s*animation:\s*none;\s*\}[^}]*\.wg-root\[data-ready="1"\]\s+\.wg-scene\s*\{\s*animation:\s*wg-fade\s+\.3s\s+ease-out\s+both;\s*\}/s);

    // No fixed 250ms / 4000ms / 5000ms image/reveal timeout in WorldGateway.tsx
    expect(tsx).not.toMatch(/setTimeout\([^)]*res\(null\)/);
    expect(tsx).not.toMatch(/setTimeout\([^)]*setReady\(true\)/);
  });
});
