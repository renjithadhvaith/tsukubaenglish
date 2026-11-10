// @ts-nocheck -- browser-only (Web Worker); checked with a fake UCI worker in radar.test.ts
/* 🐟 Teacher-only Stockfish (Nov 2026).
   Stockfish is GPL, so it is NOT part of the Learning Hub's code: it is a separate program the teacher's browser
   downloads and talks to through UCI text messages (a Web Worker). Students never load it.
   Where it comes from (first that works):
     1. the app's own public folder: /stockfish-18-lite-single.js + /stockfish-18-lite-single.wasm (most reliable)
     2. jsDelivr CDN (experimental: the loader may not find its .wasm from another site)
   If nothing loads in 12 s, the Radar engine keeps working as before. */
import type { Ext } from './coach';

type Job = { fen: string; ms: number; resolve: (r: SfResult | null) => void };
export type SfResult = { cp: number; best: string; pv: string[]; depth: number }; // cp = side to move
export type SfStatus = 'off' | 'loading' | 'ready' | 'failed';

const LOCAL = '/stockfish-18-lite-single.js';
const CDN_DIR = 'https://cdn.jsdelivr.net/npm/stockfish@18.0.0/src/';
const CDN = CDN_DIR + 'stockfish-18-lite-single.js';
let worker: Worker | null = null; let status: SfStatus = 'off'; let where = ''; let enabled = false; let teacher = false;
let why = ''; let queue: Job[] = []; let busy: Job | null = null; let cur: SfResult = { cp: 0, best: '', pv: [], depth: 0 };
const listeners = new Set<(s: SfStatus) => void>();
const setStatus = (s: SfStatus) => { status = s; listeners.forEach(f => f(s)); };

export const sfStatus = () => status; export const sfWhere = () => where;
/** why the last load failed (shown to the teacher) */
export const sfWhy = () => why;
export const sfOnStatus = (f: (s: SfStatus) => void) => { listeners.add(f); return () => listeners.delete(f); };
/** only the teacher's own profile may use Stockfish */
export function sfSetTeacher(t: boolean) { teacher = t; }
export function sfEnabled() { return enabled; }
export const sfActive = () => enabled && teacher && status === 'ready';

export function sfEnable(on: boolean, makeWorker: (url: string) => Worker = defaultWorker): Promise<SfStatus> {
  enabled = on; try { localStorage.setItem('radar.t.sf', JSON.stringify(on)); } catch { /* private mode */ }
  if (!on) { if (worker) worker.terminate(); worker = null; queue = []; busy = null; setStatus('off'); return Promise.resolve('off'); }
  if (status === 'ready' || status === 'loading') return Promise.resolve(status);
  return load(makeWorker);
}
export function sfWanted(): boolean { try { return JSON.parse(localStorage.getItem('radar.t.sf') || 'false'); } catch { return false; } }

function defaultWorker(url: string): Worker {
  if (url.startsWith('/')) return new Worker(url);
  // cross-origin: a same-origin blob that imports the CDN script
  const blob = new Blob([`importScripts(${JSON.stringify(url)});`], { type: 'text/javascript' });
  return new Worker(URL.createObjectURL(blob) + '#' + encodeURIComponent(CDN_DIR + 'stockfish-18-lite-single.wasm'));
}
/** is the file really there? (a missing file often comes back as the app's own HTML page with status 200) */
async function exists(url: string): Promise<string> {
  try { const r = await fetch(url, { method: 'HEAD', cache: 'no-store' }); const t = r.headers.get('content-type') || '';
    if (!r.ok) return `${url} not found (${r.status})`; if (/html/i.test(t)) return `${url} not found (the app page came back)`; return '';
  } catch (e) { return `${url}: ${String((e as any)?.message || e)}`; }
}
async function load(makeWorker: (url: string) => Worker): Promise<SfStatus> {
  setStatus('loading');
  const notes: string[] = []; const tries: string[] = [];
  const miss = await exists(LOCAL); if (miss) notes.push(miss); else tries.push(LOCAL); tries.push(CDN);
  for (const url of tries) {
    const err = await new Promise<string>(res => {
      let w: Worker; try { w = makeWorker(url); } catch (e) { res(`could not start (${String((e as any)?.message || e)})`); return; }
      /* the .wasm is about 7 MB: give a slow school Wi-Fi up to 45 s */
      const t = setTimeout(() => { try { w.terminate(); } catch { /* */ } res('no answer after 45 s (slow network?)'); }, 45000);
      w.onmessage = e => { const line = String(e.data || ''); if (line.startsWith('uciok')) { clearTimeout(t); worker = w; w.onmessage = ev => onLine(String(ev.data || '')); w.onerror = null; res(''); } };
      w.onerror = (e: any) => { clearTimeout(t); try { w.terminate(); } catch { /* */ } res(`error: ${e && e.message ? e.message : 'the browser blocked or could not run it'}`); };
      w.postMessage('uci');
    });
    if (!err) { why = ''; where = url === LOCAL ? 'this app' : 'CDN'; worker!.postMessage('setoption name Hash value 16'); worker!.postMessage('isready'); setStatus('ready'); pump(); return 'ready'; }
    notes.push(`${url === LOCAL ? 'app file' : 'CDN'}: ${err}`);
  }
  why = notes.join(' · '); setStatus('failed'); return 'failed';
}
function onLine(line: string) {
  if (line.startsWith('info') && / pv /.test(line)) {
    const d = /depth (\d+)/.exec(line); const cp = /score cp (-?\d+)/.exec(line); const mt = /score mate (-?\d+)/.exec(line); const pv = / pv (.+)$/.exec(line);
    if (/multipv (?!1\b)\d+/.test(line)) return;
    cur = { depth: d ? +d[1] : cur.depth, cp: mt ? Math.sign(+mt[1] || -1) * (100000 - Math.abs(+mt[1]) * 2) : cp ? +cp[1] : cur.cp, pv: pv ? pv[1].trim().split(/\s+/) : cur.pv, best: pv ? pv[1].trim().split(/\s+/)[0] : cur.best };
  } else if (line.startsWith('bestmove')) {
    const b = line.split(/\s+/)[1]; const job = busy; busy = null;
    if (job) job.resolve(b && b !== '(none)' ? { ...cur, best: b } : { ...cur, best: '' });
    pump();
  }
}
function pump() {
  if (busy || !worker || !queue.length) return;
  busy = queue.shift()!; cur = { cp: 0, best: '', pv: [], depth: 0 };
  worker.postMessage('position fen ' + busy.fen); worker.postMessage('go movetime ' + busy.ms);
}
/** analyse one position: score for the side to move. null if Stockfish is not active. */
export function sfAnalyse(fen: string, ms = 700): Promise<SfResult | null> {
  if (!sfActive()) return Promise.resolve(null);
  return new Promise(resolve => { queue.push({ fen, ms, resolve }); pump(); setTimeout(() => resolve(null), ms + 6000); });
}
/** evaluation of a move for reviewMove: white's view before and after, plus the best move */
export async function sfPair(fenBefore: string, fenAfter: string): Promise<Ext | null> {
  const a = await sfAnalyse(fenBefore); if (!a) return null; const b = await sfAnalyse(fenAfter); if (!b) return null;
  const wb = fenBefore.split(' ')[1] === 'w' ? 1 : -1, wa = fenAfter.split(' ')[1] === 'w' ? 1 : -1;
  const noMoves = !b.best; // after the move: mate or stalemate
  const after = noMoves ? (b.cp ? wa * b.cp : 0) : wa * b.cp;
  return { before: wb * a.cp, after, best: a.best, from: 'sf' as any };
}
/** for tests: reset everything */
export function sfReset() { if (worker) try { worker.terminate(); } catch { /* */ } worker = null; status = 'off'; why = ''; enabled = false; teacher = false; queue = []; busy = null; }
