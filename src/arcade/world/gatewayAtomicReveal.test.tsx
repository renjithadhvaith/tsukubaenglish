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
  renderBaseCalls: 0,
  renderLiveCalls: 0,
  tasksRun: 0,
  totalTasks: 3,
  pauseLastTask: false,
  lastTaskGate: null as Deferred<void> | null,
};

const createFakeStage = () => ({
  pieces: [] as any[],
  t: 0,
  sway: false,
  under: null as any,
  live: null as any,
  over: null as any,
  setOpen: vi.fn(),
  folding: () => false,
  settled: () => true,
  update: vi.fn(),
  render: vi.fn(),
  renderBase: vi.fn(() => { mockState.renderBaseCalls++; }),
  renderLive: vi.fn(() => { mockState.renderLiveCalls++; }),
  invalidate: vi.fn(),
  resize: vi.fn(),
  pop: vi.fn(),
  buildMs: () => 12,
});

vi.mock('../lib/locks', () => ({
  useLocks: () => ({
    ready: true, teacher: false, online: false, cloud: true,
    rows: { 'home#universe': { id: 'home#universe', enabled: false, open_until: null } },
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
  poseGama: vi.fn(),
  buildWorld: (_S: any, _LY: any, opts: any) => {
    const tasks = Array.from({ length: mockState.totalTasks }, (_, idx) => () => {
      mockState.tasksRun = idx + 1;
    });
    return {
      tasks,
      gama: { x: 0, z: 0, want: 'front', view: 'front', face: 1, walked: 0, gait: 0 },
      lanterns: [],
      tsunagiLoaded: !!opts?.tsunagi,
    };
  },
}));

import { WorldGateway, isGatewayReady } from './WorldGateway';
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
  mockState.renderBaseCalls = 0;
  mockState.renderLiveCalls = 0;
  mockState.tasksRun = 0;
  mockState.totalTasks = 3;
  installControllableImage();
});

afterEach(() => {
  cleanup();
  (globalThis as any).Image = OriginalImage;
  vi.clearAllMocks();
});

describe('📖 World Gateway — Atomic Papercraft Closed-Book Reveal', () => {
  it('1, 3, 4: hides title, map, all signboards, Gama-chan and Tsunagi behind the closed book until Tsunagi loads+decodes and the renderer confirms readiness', async () => {
    render(<WorldGateway />);

    const root = screen.getByTestId('world-gateway');
    const scene = screen.getByTestId('wg-scene');

    // Immediately on first mount: closed book is visible, entire scene is concealed atomically
    expect(root.dataset['ready']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('true');
    expect(screen.getByTestId('wg-loading')).toBeInTheDocument();
    expect(document.querySelector('.wg-loading-book')).toBeInTheDocument();
    expect(document.querySelector('.wg-loading-cover')).toBeInTheDocument();

    // Wait for Image to be created for Tsunagi
    await waitFor(() => expect(createdImages.length).toBe(1));
    expect(createdImages[0]!.src).toBe('/tsunagi/poses/001-wave.webp');

    // Still hidden while Tsunagi is loading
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

    // Once decode() completes, all cards build, initial frame renders, and rAF confirms -> atomic reveal!
    await act(async () => { decodeGate.resolve(); await decodeGate.promise; });
    await waitFor(() => expect(root.dataset['ready']).toBe('1'));

    expect(scene.getAttribute('aria-hidden')).toBe('false');
    expect(screen.queryByTestId('wg-loading')).toBeNull();
    expect(mockState.tasksRun).toBe(mockState.totalTasks);
    expect(mockState.renderBaseCalls).toBe(1);
    expect(mockState.renderLiveCalls).toBeGreaterThanOrEqual(1);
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

    // Simulate waiting 100ms with image still pending -> still NOT revealed
    await act(async () => { await new Promise(r => setTimeout(r, 80)); });
    expect(root.dataset['ready']).toBe('0');
    expect(mockState.renderBaseCalls).toBe(0);

    // Unmount before image finishes -> resolving late image must not throw or render
    unmount();
    act(() => { createdImages[0]!.triggerLoad(); });
    await act(async () => { await new Promise(r => setTimeout(r, 30)); });
    expect(mockState.renderBaseCalls).toBe(0);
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

    // Clicking retry starts a fresh load and reveals atomically once it succeeds
    fireEvent.click(screen.getByTestId('wg-retry'));
    await waitFor(() => expect(createdImages.length).toBe(2));
    act(() => { createdImages[1]!.triggerLoad(); });

    await waitFor(() => expect(root.dataset['ready']).toBe('1'));
    expect(root.dataset['assetError']).toBe('0');
    expect(scene.getAttribute('aria-hidden')).toBe('false');
    expect(screen.queryByTestId('wg-loading')).toBeNull();
  });

  it('7, 8, 9: CSS enforces zero first-paint flash, identical layout dimensions, reduced-motion crossfade, and no fixed reveal timer', () => {
    const css = readFileSync(resolve(__dirname, 'worldGateway.css'), 'utf8');
    const tsx = readFileSync(resolve(__dirname, 'WorldGateway.tsx'), 'utf8');

    // First-paint concealment & atomic reveal
    expect(css).toMatch(/\.wg-scene\s*\{\s*visibility:\s*hidden;\s*opacity:\s*0;\s*pointer-events:\s*none;/);
    expect(css).toMatch(/\.wg-root\[data-ready="1"\]\s+\.wg-scene\s*\{\s*visibility:\s*visible;\s*opacity:\s*1;\s*pointer-events:\s*auto;/);

    // Closed book occupies exact final dimensions (absolute inset: 0 over normal-flow .wg-scene)
    expect(css).toMatch(/\.wg-loading\s*\{[^}]*position:\s*absolute;\s*inset:\s*0;/);

    // Reduced motion uses simple crossfade and disables cover animation
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.wg-loading-cover\s*\{\s*animation:\s*none;\s*\}[^}]*\.wg-root\[data-ready="1"\]\s+\.wg-scene\s*\{\s*animation:\s*wg-fade\s+\.3s\s+ease-out\s+both;\s*\}/s);

    // No fixed 250ms / 4000ms / 5000ms image/reveal timeout in WorldGateway.tsx
    expect(tsx).not.toMatch(/setTimeout\([^)]*res\(null\)/);
    expect(tsx).not.toMatch(/setTimeout\([^)]*setReady\(true\)/);
  });
});
