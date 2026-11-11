// @ts-nocheck -- checked by radar.test.ts (perft, PGN, coach); strict index-signature style is skipped like the other game files
/* 📜 PGN reader for Blunder Radar. Reads headers, the main line, results, and skips variations ( … ), NAGs ($1) and comments.
   Lateral bonus: chess.com and Lichess PGNs carry {[%clk 0:02:59.9]} (time left) and Lichess analysed games {[%eval 0.32]}.
   Clock → seconds spent on each move ("Played too quickly" lessons). Eval → a stronger engine's number when it is there. */
import { Board, START_FEN, uci, type Move, type Color } from './chess';

export type PlyInfo = { san: string; uci: string; move: Move; fenBefore: string; clk?: number; spent?: number; eval?: number; mate?: number };
export type Game = { headers: Record<string, string>; startFen: string; plies: PlyInfo[]; result: string; error?: string };

/** split a text with one or many games into single-game texts */
export function splitGames(text: string): string[] {
  const t = (text || '').replace(/\r/g, '').replace(/^\uFEFF/, '');
  const starts: number[] = []; const re = /^\s*\[Event\s/gm; let m: RegExpExecArray | null;
  while ((m = re.exec(t))) starts.push(m.index);
  if (starts.length && /\d+\.\s*[a-hNBRQKO]/.test(t.slice(0, starts[0]))) starts.unshift(0); // moves before the first [Event
  if (starts.length <= 1) return t.trim() ? [t] : [];
  return starts.map((s, i) => t.slice(s, starts[i + 1] ?? t.length)).filter(x => x.trim());
}

const clkSec = (s: string) => { const p = s.split(':').map(Number); return p.reduce((a, x) => a * 60 + x, 0); };

export function parseGame(text: string): Game {
  const headers: Record<string, string> = {};
  const hre = /^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]\s*$/gm; let h: RegExpExecArray | null;
  while ((h = hre.exec(text))) headers[h[1]] = h[2].replace(/\\"/g, '"');
  const body = text.split('\n').filter(l => !/^\s*\[\w+\s+".*"\s*\]\s*$/.test(l)).join('\n');
  const startFen = headers.FEN && (headers.SetUp === '1' || !headers.SetUp) ? headers.FEN : START_FEN;
  const g: Game = { headers, startFen, plies: [], result: headers.Result || '*' };
  let board: Board;
  try { board = new Board(startFen); } catch { return { ...g, error: 'The starting position (FEN) is broken.' }; }
  const inc = +(String(headers.TimeControl || '').split('+')[1] || 0) || 0;
  const startClk = +(String(headers.TimeControl || '').split('+')[0] || 0) || undefined;
  /* tokenizer */
  let i = 0, depth = 0; const n = body.length;
  while (i < n) {
    const c = body[i];
    if (c === '{') { const j = body.indexOf('}', i); const com = body.slice(i + 1, j < 0 ? n : j); i = j < 0 ? n : j + 1; if (depth) continue;
      const last = g.plies[g.plies.length - 1];
      if (last) {
        const ck = /%clk\s+([\d:.]+)/.exec(com); if (ck) last.clk = clkSec(ck[1]);
        const ev = /%eval\s+(#?)(-?[\d.]+)/.exec(com); if (ev) { if (ev[1]) last.mate = +ev[2]; else last.eval = Math.round(+ev[2] * 100); }
      }
      continue; }
    if (c === ';') { const j = body.indexOf('\n', i); i = j < 0 ? n : j + 1; continue; }
    if (c === '(') { depth++; i++; continue; }
    if (c === ')') { depth = Math.max(0, depth - 1); i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    let j = i; while (j < n && !/[\s{}();]/.test(body[j])) j++;
    let tok = body.slice(i, j); i = j;
    if (depth) continue;
    if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(tok)) { g.result = tok; continue; }
    if (tok[0] === '$') continue;
    tok = tok.replace(/^\d+\.+/, ''); if (!tok || /^\.+$/.test(tok) || /^\d+$/.test(tok)) continue;
    const mv = board.parse(tok);
    if (!mv) { const no = board.full; g.error = `Move ${no}${board.turn === 'w' ? '.' : '...'} ${tok} is not legal here.`; break; }
    const san = board.san(mv); const fenBefore = board.fen();
    g.plies.push({ san, uci: uci(mv), move: mv, fenBefore });
    board.make(mv);
  }
  /* seconds spent per move from %clk (previous clock of the same side + increment − this clock) */
  const prev: Record<Color, number | undefined> = { w: startClk, b: startClk };
  g.plies.forEach(p => { const side: Color = new Board(p.fenBefore).turn; if (p.clk !== undefined) { const pv = prev[side]; if (pv !== undefined) p.spent = Math.max(0, Math.round((pv + inc - p.clk) * 10) / 10); prev[side] = p.clk; } });
  return g;
}

export function parsePGN(text: string): Game[] { return splitGames(text).map(parseGame).filter(g => g.plies.length || g.error); }

/** a short label for a game list: "You (W) vs Kenta · 1-0 · 2026.11.08 · 5+0" */
export function gameTitle(g: Game): string {
  const H = g.headers; const d = (H.UTCDate || H.Date || '').replace(/\?\?/g, '').replace(/\.$/, '');
  return `${H.White || 'White'} vs ${H.Black || 'Black'} · ${g.result}${d ? ' · ' + d : ''}${H.TimeControl && H.TimeControl !== '-' ? ' · ' + fmtTC(H.TimeControl) : ''}`;
}
export function fmtTC(tc: string): string { const [a, b] = tc.split('+'); const m = +a / 60; return (m >= 1 ? (Number.isInteger(m) ? m : m.toFixed(1)) + ' min' : a + ' s') + (b ? ' +' + b : ''); }
