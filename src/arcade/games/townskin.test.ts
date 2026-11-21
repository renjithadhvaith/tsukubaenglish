import { afterEach, describe, expect, it, vi } from 'vitest';
import { startTown, stopTown } from './townskin';

describe('townskin timer cleanup & teardown safety', () => {
  afterEach(() => {
    stopTown();
    vi.useRealTimers();
  });

  it('cancels pending click/hashchange route timers on stopTown and pagehide without touching document after teardown', () => {
    vi.useFakeTimers();
    startTown();

    // Trigger click & hashchange handlers that schedule 60ms route() callbacks
    window.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    window.dispatchEvent(new Event('hashchange'));

    // Dispose before the 60ms timers fire (simulating jsdom / page teardown)
    window.dispatchEvent(new Event('pagehide'));

    const origDocument = globalThis.document;
    try {
      // Simulate jsdom environment having torn down global document
      Object.defineProperty(globalThis, 'document', { value: undefined, configurable: true, writable: true });
      expect(() => {
        vi.advanceTimersByTime(5000);
      }).not.toThrow();
    } finally {
      Object.defineProperty(globalThis, 'document', { value: origDocument, configurable: true, writable: true });
    }
  });
});
