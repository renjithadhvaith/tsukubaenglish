/* 🏆 Trophy stickers (v25, 2026-11): the weekly top 3 of each Fun Zone game (per grade) win an animated sticker.
   Only signed-in students can win (so the sticker is saved to their account and shows on every tablet).
   Server side (Lovable Cloud, see trophy-stickers.sql): table fun_scores (each finished game's points),
   table trophy_stickers (what each student won), RPC fun_top3 (this week's top 3, nicknames only) and
   RPC claim_trophy (the server checks the rank and saves the sticker; students cannot add stickers by hand).
   A week starts on Monday 00:00 (Japan time on the tablet). A sticker stays yours even if someone passes you later. */
import { getClient, whoAmI } from './tracking';
import { isDemo } from './demo';

export type Top = { place: number; nickname: string; points: number; is_me: boolean };
export type Trophy = { game: string; grade: string; week: string; place: number; points: number; created_at?: string };

export function weekStart(d = new Date()): Date { const x = new Date(d); x.setHours(0, 0, 0, 0); const k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; }
/** ISO week label, e.g. 2026-W45 */
export function weekKey(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); const w = Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}
export const PLACE_NAME = ['', 'Gold', 'Silver', 'Bronze'];

/** after a Fun Zone game: save the points; if the player is now in this week's top 3, the server gives the sticker.
    Announces a new sticker with the window event 'ua-trophy' (the TrophyReveal overlay listens). */
export async function submitFunScore(game: string, grade: string, points: number, label?: { name: string; emoji: string }) {
  try {
    if (isDemo() || !game || !(points > 0)) return null;
    const u = await whoAmI(); if (!u || u.owner) return null;
    const c = await getClient(); if (!c) return null;
    const ins = await c.from('fun_scores').insert({ user_id: u.id, game, grade, points: Math.round(points) }); if (ins.error) return null;
    const r = await c.rpc('claim_trophy', { p_game: game, p_grade: grade, p_since: weekStart().toISOString(), p_week: weekKey() });
    const row = r.data && r.data[0]; if (!row) return null;
    if (row.is_new) window.dispatchEvent(new CustomEvent('ua-trophy', { detail: { place: row.place, points: row.points, game, grade, name: label?.name || game, emoji: label?.emoji || '🎮' } }));
    return row;
  } catch { return null; }
}
export async function fetchTop3(game: string, grade: string): Promise<Top[] | null> {
  try { const u = await whoAmI(); if (!u) return null; const c = await getClient(); if (!c) return null;
    const r = await c.rpc('fun_top3', { p_game: game, p_grade: grade, p_since: weekStart().toISOString() }); return r.error ? null : (r.data || []); } catch { return null; }
}
export async function myTrophies(): Promise<Trophy[] | null> {
  try { const u = await whoAmI(); if (!u) return null; const c = await getClient(); if (!c) return null;
    const r = await c.from('trophy_stickers').select('game,grade,week,place,points,created_at').eq('user_id', u.id).order('created_at', { ascending: false }).limit(200);
    return r.error ? [] : (r.data || []); } catch { return null; }
}

/* Fun Zone game names + emoji, registered by games/funzone.tsx (no import back to it: avoids an import loop) */
let LABELS: Record<string, { name: string; emoji: string }> = {};
export function registerFunGames(m: Record<string, { name: string; emoji: string }>) { LABELS = m; }
export const funGameLabels = () => LABELS;
