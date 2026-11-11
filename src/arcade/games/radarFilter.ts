// @ts-nocheck -- checked by radarRoots.test.ts
/* 🎛️ Blunder Radar game filters (Batch 3): colour, dates, time control, result. Used by the batch import and the report.
   Kept in its own tiny file so importers.ts can use it without pulling in the engine. */
export type Speed = 'bullet' | 'blitz' | 'rapid' | 'classical' | 'daily';
export const SPEEDS: Speed[] = ['bullet', 'blitz', 'rapid', 'classical', 'daily'];
/** time-control class from a PGN TimeControl ("180+2", "600", "1/86400", "-"), Lichess/chess.com style */
export function speedOf(tc: string, hint = ''): Speed | '' {
  const h = (hint || '').toLowerCase(); for (const s of SPEEDS) if (h.includes(s)) return s; if (/correspondence/.test(h)) return 'daily';
  const t = String(tc || '').trim(); if (!t || t === '-' || t === '?') return ''; if (/^\d+\/\d+$/.test(t)) return 'daily';
  const [a, b] = t.split('+'); const base = +a || 0, inc = +b || 0; if (!base && !inc) return ''; const est = base + 40 * inc;
  return est < 180 ? 'bullet' : est < 480 ? 'blitz' : est < 1500 ? 'rapid' : est >= 86400 ? 'daily' : 'classical';
}
export type Filter = { color?: 'w' | 'b' | ''; from?: string; to?: string; speed?: Speed | ''; result?: 'win' | 'loss' | 'draw' | '' };
const normDate = (d: string) => (d || '').replace(/-/g, '.').slice(0, 10);
const resultFor = (res: string, you: 'w' | 'b') => (res === '1/2-1/2' ? 'draw' : res === '1-0' ? (you === 'w' ? 'win' : 'loss') : res === '0-1' ? (you === 'b' ? 'win' : 'loss') : '');
/** does a game (date YYYY.MM.DD, your colour, result, time control) pass the filter? */
export function passes(g: { date: string; you?: 'w' | 'b'; res: string; tc: string; hint?: string }, f: Filter): boolean {
  if (f.color && g.you !== f.color) return false;
  const d = normDate(g.date); if ((f.from || f.to) && !/^\d{4}\.\d\d\.\d\d$/.test(d)) return false;
  if (f.from && d < normDate(f.from)) return false; if (f.to && d > normDate(f.to)) return false;
  if (f.speed && speedOf(g.tc, g.hint) !== f.speed) return false;
  if (f.result && (!g.you || resultFor(g.res, g.you) !== f.result)) return false;
  return true;
}
export const archivePasses = (a: any, f: Filter) => passes({ date: a.gdate, you: a.you, res: a.res, tc: a.tc, hint: (a.h && a.h.Event) || '' }, f);
export const filterText = (f: Filter) => [f.color === 'w' ? '⚪ White' : f.color === 'b' ? '⚫ Black' : '', f.from || f.to ? `${f.from || '…'} → ${f.to || 'today'}` : '', f.speed || '', f.result ? f.result + 's' : ''].filter(Boolean).join(' · ') || 'all games';
