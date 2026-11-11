// @ts-nocheck -- worker entry: `self` is a DedicatedWorkerGlobalScope, which the app's DOM typings do not describe
/* 🗂️ Blunder Radar batch worker (Batch 2): analyses whole games off the main thread, so the page stays smooth.
   Message in : { id, pgn, you, gid, date, exts? }
   Messages out: { id, prog: [done, total] } while working, then { id, ok: true, recs, arch } or { id, ok: false, error } */
import { analyseGame } from './radarBatch';

self.onmessage = async (e: MessageEvent) => {
  const { id, pgn, you, gid, date, exts } = e.data || {};
  try {
    const r = await analyseGame(pgn, you, { gid, date, exts, onMove: (k, n) => self.postMessage({ id, prog: [k, n] }) });
    self.postMessage({ id, ok: true, recs: r.recs, arch: r.arch });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
