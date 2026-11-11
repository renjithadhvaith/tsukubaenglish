// @ts-nocheck -- browser-only helper; checked in Chromium and by the real Vite build
/* 🗂️ A small pool of radarWorker.ts workers (Batch 2). If workers cannot start (old browser, blocked, a build
   that does not ship the worker), every job runs on the main thread instead, in small steps. */
import { analyseGame, type Done } from './radarBatch';

export type Job = { pgn: string; you: 'w' | 'b'; gid: string; date?: string; exts?: Record<number, any> };
export type Pool = { size: number; mode: 'workers' | 'main'; run: (job: Job, onProg?: (k: number, n: number) => void) => Promise<Done>; stop: () => void };

function makeWorker(): Worker { return new Worker(new URL('./radarWorker.ts', import.meta.url), { type: 'module' }); }

export function makePool(want = 0, factory: () => Worker = makeWorker): Pool {
  const cores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 2;
  const size = Math.max(1, Math.min(4, want || cores - 1));
  let workers: { w: Worker; busy: boolean }[] = []; let broken = typeof Worker === 'undefined';
  if (!broken) { try { for (let i = 0; i < size; i++) workers.push({ w: factory(), busy: false }); } catch { broken = true; workers.forEach(x => x.w.terminate()); workers = []; } }
  let seq = 0; const waiting: (() => void)[] = []; let stopped = false;
  const mainRun = (job: Job, onProg?: (k: number, n: number) => void) => analyseGame(job.pgn, job.you, { gid: job.gid, date: job.date, exts: job.exts, onMove: onProg, slow: true });
  const pool: Pool = {
    size: broken ? 1 : size, mode: broken ? 'main' : 'workers',
    stop() { stopped = true; workers.forEach(x => { try { x.w.terminate(); } catch { /* */ } }); workers = []; waiting.splice(0).forEach(f => f()); },
    async run(job, onProg) {
      if (stopped) throw new Error('stopped');
      if (broken || !workers.length) return mainRun(job, onProg);
      let slot = workers.find(x => !x.busy);
      while (!slot) { await new Promise<void>(r => waiting.push(r)); if (stopped) throw new Error('stopped'); slot = workers.find(x => !x.busy); }
      slot.busy = true; const id = ++seq; const me = slot;
      try {
        return await new Promise<Done>((resolve, reject) => {
          me.w.onmessage = (e: MessageEvent) => { const d = e.data || {}; if (d.id !== id) return; if (d.prog) { if (onProg) onProg(d.prog[0], d.prog[1]); return; } if (d.ok) resolve({ gid: job.gid, recs: d.recs, arch: d.arch, reviews: {}, mine: 0 }); else reject(new Error(d.error || 'analysis failed')); };
          me.w.onerror = (e: any) => { e && e.preventDefault && e.preventDefault(); reject(Object.assign(new Error('worker failed'), { worker: true })); };
          me.w.postMessage({ id, ...job });
        });
      } catch (err: any) {
        if (err && err.worker && !stopped) { broken = true; pool.mode = 'main'; workers.forEach(x => { try { x.w.terminate(); } catch { /* */ } }); workers = []; return mainRun(job, onProg); }
        throw err;
      } finally { me.busy = false; const f = waiting.shift(); if (f) f(); }
    },
  };
  return pool;
}
