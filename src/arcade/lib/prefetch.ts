/* ⚡ Lightweight, idempotent route & heavy-view prefetcher (Nov 2026)
   - Never eagerly bundles routes into Home; instead triggers Vite's existing dynamic imports
     on hover/pointerdown/tap or during browser idle time so navigation feels instant.
   - Every prefetcher is memoized so rapid repeated taps never issue duplicate requests. */

const cache = new Map<string, Promise<unknown>>();

function once(key: string, load: () => Promise<unknown>): Promise<unknown> {
  let p = cache.get(key);
  if (!p) {
    p = load().catch(() => {
      cache.delete(key); // allow retry if a transient network error happened
      return null;
    });
    cache.set(key, p);
  }
  return p;
}

export const prefetchPlay = () => once('play', () => import('../pages/play'));
export const prefetchUniverse = () => once('universe', () => import('../universe/LearningUniversePage'));
export const prefetchExtra = () => once('extra', () => import('../pages/extra'));
export const prefetchNumbers = () => once('numbers', () => import('../games/littlenumberworld'));
export const prefetchWorldGateway = () => once('world-gateway', () => import('../world/WorldGateway'));
export const prefetchLivingRivers = () => once('living-rivers', () => import('../universe/LivingLearningRivers'));
export const prefetchHiddenEnglish = () => once('hidden-english', () => import('../universe/HiddenEnglishLab'));

/** Prefetch the likely route chunk for any internal Arcade hash route. */
export function prefetchRoute(route: string): void {
  const clean = String(route || '').replace(/^#?\/?/, '').split('?')[0] ?? '';
  const [a, b, c] = clean.split('/').filter(Boolean);
  if (!a) return;
  if (a === 'universe') {
    void prefetchUniverse();
    if (b === 'rivers') void prefetchLivingRivers();
    else if (!b) void prefetchWorldGateway();
    return;
  }
  if (a === 'microscope') {
    void prefetchUniverse();
    void prefetchHiddenEnglish();
    return;
  }
  if (a === 'funzone') {
    void import('../games/funzone');
    return;
  }
  if (a === 'numbers') {
    void prefetchNumbers();
    return;
  }
  if (a === 'stickers' || a === 'teacher') {
    void prefetchExtra();
    return;
  }
  if (a === 'daily' || (b && c)) {
    void prefetchPlay();
  }
}

/** Schedule a non-urgent prefetch when the main thread is idle. */
export function prefetchOnIdle(fn: () => void, delayMs = 1200): () => void {
  if (typeof window === 'undefined') return () => {};
  let cancelled = false;
  let idleId: number | null = null;
  const run = () => {
    if (cancelled) return;
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) idleId = ric(() => { if (!cancelled) fn(); }, { timeout: 3000 });
    else fn();
  };
  const timer = window.setTimeout(run, delayMs);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
    if (idleId !== null && cic) cic(idleId);
  };
}
