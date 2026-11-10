// @ts-nocheck -- checked by radar.test.ts (perft, PGN, coach); strict index-signature style is skipped like the other game files
/* 📥 Getting games into Blunder Radar: chess.com (Published-Data API), Lichess (public API), pasted text, a .pgn file,
   or one of the built-in sample games (work offline in class). No sign-in, no keys: both sites share public games freely.
   chess.com: /pub/player/{name}/games/archives → monthly lists → each game has its full PGN (with %clk times).
   If a site cannot be reached (school network, browser blocks), the student can still copy the PGN and paste it.
   Also: Lichess cloud evaluation for a position (only when someone analysed that position before; often in openings). */

export type GameRef = { site: 'chess.com' | 'lichess' | 'paste' | 'sample'; pgn: string; white: string; black: string; result: string; when: string; speed: string; url: string; you?: 'w' | 'b' };

const UA = { Accept: 'application/json' };
async function getJSON(url: string, ms = 9000): Promise<any> {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { headers: UA, signal: c.signal }); if (r.status === 404) throw new Error('404'); if (r.status === 429) throw new Error('busy'); if (!r.ok) throw new Error('http ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
async function getText(url: string, accept: string, ms = 12000): Promise<string> {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { headers: { Accept: accept }, signal: c.signal }); if (r.status === 404) throw new Error('404'); if (r.status === 429) throw new Error('busy'); if (!r.ok) throw new Error('http ' + r.status); return await r.text(); }
  finally { clearTimeout(t); }
}
export function friendlyError(e: any, site: string): string {
  const m = String(e && e.message || e);
  if (m === '404') return `No ${site} player or game with that name. Check the spelling. 名前を確認してね。`;
  if (m === 'busy') return `${site} is busy. Wait one minute and try again.`;
  return `Could not reach ${site} from this device (network or school filter). You can still copy the PGN on ${site} and paste it here. 「PGNをはりつけ」を使ってね。`;
}

/** "renji", "@renji", "https://www.chess.com/member/renji" → "renji" */
export function cleanName(s: string): string {
  const t = (s || '').trim(); const m = /(?:member|@)\/([\w-]+)/i.exec(t) || /^@?([\w-]{2,30})$/.exec(t);
  return m ? m[1].toLowerCase() : '';
}
const ymd = (sec: number) => { const d = new Date(sec * 1000); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

/** the newest games of a chess.com player (this month and last month), newest first */
export async function chessComGames(name: string, max = 30): Promise<GameRef[]> {
  const u = cleanName(name); if (!u) throw new Error('404');
  const arch = await getJSON(`https://api.chess.com/pub/player/${u}/games/archives`);
  const months: string[] = (arch.archives || []).slice(-2).reverse();
  const out: GameRef[] = [];
  for (const m of months) {
    const j = await getJSON(m);
    const gs = (j.games || []).filter((g: any) => g.pgn && (!g.rules || g.rules === 'chess')).reverse();
    for (const g of gs) {
      const you = String(g.white?.username || '').toLowerCase() === u ? 'w' : String(g.black?.username || '').toLowerCase() === u ? 'b' : undefined;
      const res = /\[Result "([^"]+)"\]/.exec(g.pgn); out.push({ site: 'chess.com', pgn: g.pgn, white: g.white?.username || 'White', black: g.black?.username || 'Black', result: res ? res[1] : '*', when: g.end_time ? ymd(g.end_time) : '', speed: g.time_class || '', url: g.url || '', you });
      if (out.length >= max) return out;
    }
  }
  return out;
}
/** a chess.com game link (…/game/live/123456789) — found in the player's recent months */
export async function chessComByUrl(url: string, name: string): Promise<GameRef | null> {
  const id = (/(\d{6,})/.exec(url) || [])[1]; if (!id) return null;
  const list = await chessComGames(name, 400); return list.find(g => g.url.endsWith(id)) || null;
}

/** Lichess: a game link / 8-letter id, or a username (newest 20 games) */
export async function lichessGames(input: string): Promise<GameRef[]> {
  const t = input.trim();
  const gm = /lichess\.org\/([a-zA-Z0-9]{8})/.exec(t) || /^([a-zA-Z0-9]{8})$/.exec(t);
  const isUser = !gm || /lichess\.org\/@\//.test(t);
  const pgnText = isUser
    ? await getText(`https://lichess.org/api/games/user/${encodeURIComponent(cleanName(t.replace(/.*lichess\.org\/@\//, '')) || t)}?max=20&clocks=true&evals=true&opening=true`, 'application/x-chess-pgn')
    : await getText(`https://lichess.org/game/export/${gm![1]}?clocks=true&evals=true`, 'application/x-chess-pgn');
  const me = isUser ? cleanName(t.replace(/.*lichess\.org\/@\//, '')) : '';
  const color = /lichess\.org\/[a-zA-Z0-9]{8}\/(white|black)/.exec(t);
  return splitRefs(pgnText, 'lichess', me, color ? (color[1] === 'white' ? 'w' : 'b') : undefined);
}
/** a block of PGN text → game refs (for paste / upload / Lichess) */
export function splitRefs(text: string, site: GameRef['site'], me = '', you?: 'w' | 'b'): GameRef[] {
  const parts = text.replace(/\r/g, '').split(/\n\s*\n(?=\[Event )/).filter(x => x.trim());
  return parts.map(p => {
    const h = (k: string) => ((new RegExp(`\\[${k} "([^"]*)"\\]`)).exec(p) || [])[1] || '';
    const w = h('White'), b = h('Black');
    const yc = you || (me && w.toLowerCase() === me ? 'w' : me && b.toLowerCase() === me ? 'b' : undefined);
    return { site, pgn: p, white: w || 'White', black: b || 'Black', result: h('Result') || '*', when: (h('UTCDate') || h('Date')).replace(/\?/g, ''), speed: h('Speed') || h('TimeControl'), url: h('Site'), you: yc };
  });
}

/** Lichess cloud evaluation (white's view, centipawns; mate as ±(100000 − n)). null when no one has analysed this position. */
let cloudOffUntil = 0; // after a network failure, stop asking for 10 minutes (school networks: no waiting on every move)
export async function cloudEval(fen: string, ms = 1800): Promise<{ cp: number; best: string } | null> {
  if (Date.now() < cloudOffUntil) return null;
  try {
    const j = await getJSON(`https://lichess.org/api/cloud-eval?fen=${encodeURIComponent(fen)}&multiPv=1`, ms);
    const pv = j && j.pvs && j.pvs[0]; if (!pv) return null;
    const cp = pv.mate !== undefined ? Math.sign(pv.mate) * (100000 - Math.abs(pv.mate) * 2) : pv.cp;
    return { cp, best: String(pv.moves || '').split(' ')[0] || '' };
  } catch (e: any) { if (String(e && e.message) !== '404') cloudOffUntil = Date.now() + 600000; return null; }
}

/* 📚 sample games (offline): each one has a classic beginner trap, so the radar has something to find */
export const SAMPLES: GameRef[] = [
  { site: 'sample', white: 'You', black: 'Trap Master', result: '0-1', when: '', speed: 'sample', url: '', you: 'w',
    pgn: '[Event "Sample: Blackburne Shilling trap"]\n[White "You"]\n[Black "Trap Master"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1' },
  { site: 'sample', white: 'Legal', black: 'You', result: '1-0', when: '', speed: 'sample', url: '', you: 'b',
    pgn: '[Event "Sample: Legall’s mate"]\n[White "Legal"]\n[Black "You"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0' },
  { site: 'sample', white: 'You', black: 'Kenta', result: '0-1', when: '', speed: 'sample', url: '', you: 'w',
    pgn: '[Event "Sample: too fast!"]\n[White "You"]\n[Black "Kenta"]\n[Result "0-1"]\n[TimeControl "300+0"]\n\n1. e4 {[%clk 0:04:58]} 1... e5 {[%clk 0:04:57]} 2. Nf3 {[%clk 0:04:55]} 2... Nc6 {[%clk 0:04:54]} 3. Bc4 {[%clk 0:04:52]} 3... h6 {[%clk 0:04:50]} 4. d3 {[%clk 0:04:49]} 4... Nf6 {[%clk 0:04:45]} 5. O-O {[%clk 0:04:47]} 5... Bc5 {[%clk 0:04:40]} 6. Nc3 {[%clk 0:04:44]} 6... d6 {[%clk 0:04:33]} 7. Bxf7+ {[%clk 0:04:42]} 7... Kxf7 {[%clk 0:04:30]} 8. Ng5+ {[%clk 0:04:41]} 8... hxg5 {[%clk 0:04:25]} 9. Qf3 {[%clk 0:04:30]} 9... Nd4 {[%clk 0:04:10]} 10. Qd1 {[%clk 0:04:28]} 10... Rh5 {[%clk 0:04:00]} 0-1' },
];
