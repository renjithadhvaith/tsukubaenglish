// @ts-nocheck -- built on the ts-nocheck chess modules; checked in cinemaStory.test.ts and cinema.test.tsx
/* 🎬 MY GAME CINEMA — "Your games. Your decisions. Your chess story." (Nov 2026)
   A completed, analysed game of THIS profile becomes an animated story told on the Lesson Theatre's motion engine.

   Where every fact comes from (nothing is invented):
   - the moves: the archived game (K('archive'), written by the Blunder Report or the batch analysis) → its PGN → pgn.ts.
     Every move is replayed by the rules engine; the story never shows a move of the real game that is not in the PGN.
   - evaluations and move labels: the SAME archive entry (whole-game evaluations, white's view, + the analysis labels).
     The engine that made them is named (Radar engine / Lichess cloud / the PGN's own %eval / the teacher's Stockfish).
   - better moves and replies: the profile's stored mistake records (K('mistakes')) and saved reviews (K('games')) first;
     only when a position has none, the students' Radar engine computes them NOW — and the story says so. Stockfish is
     never started here (it is teacher-only, and only inside the teacher's own review).
   - plans, structure, development, king safety: counted from the real positions (pawnFacts, fileFacts, legal moves) and
     always called interpretations, never engine facts.
   - hypothetical lines: legal by construction (every move is parsed in its position by compile()), and every one of them
     is TAGGED 'h' so the board shows "💭 Hypothetical — not played". Actual game moves are tagged 'g'.
   - opening names: only the certain ones (radarReflect.openingFacts: the PGN header, or one unambiguous book line). */
import { Board, uci, sqName, sqIndex, pieceName, colorOf, val, other } from '../games/chess';
import { analyse, scoreMove, chances, MATE, fmtScore } from '../games/engine';
import { reviewMove, cctl, hanging, quickEval } from '../games/coach';
import { parsePGN, fmtTC } from '../games/pgn';
import { pgnOf, labOf, KINDS, CONF_INFO, kindOf, confOf, type Arch } from '../games/radarMemory';
import { mirrorSummary, pawnFacts, fileFacts } from '../games/radarReflect';
import { phaseOf } from '../games/radarStats';
import { skillsOfRec, SKILL_BY_ID } from '../games/radarMastery';
import { OPENINGS } from '../games/openings';
import { compile, materialOf, type Ev, type Compiled } from './lessonScript';
import { twoTimelines, lessonsForSkill } from './lessonRegistry';

type Store = { get<T>(k: string, d: T): T; set(k: string, v: any): void };
type Side = 'w' | 'b';
const WHO: Record<Side, string> = { w: 'White', b: 'Black' };
const sgn = (c: Side) => (c === 'w' ? 1 : -1);

/* ======================== 1. the game ======================== */
export type CPly = { i: number; san: string; uci: string; fenBefore: string; fenAfter: string; side: Side; no: string; label: string; phase: 'o' | 'm' | 'e'; capture: string; check: boolean; mate: boolean; castle: '' | 'k' | 'q'; piece: string; from: number; to: number; promo: string; clk: number | null };
export type CinemaGame = {
  gid: string; you: Side; title: string; date: string; white: string; black: string; welo: string; belo: string; result: string; resultText: string; yourResult: 'win' | 'loss' | 'draw' | '?';
  how: string; tc: string; opening: { name: string; from: string; text: string; id: string | null }; eng: string; engName: string;
  ev: number[]; evalOk: boolean; plies: CPly[]; startFen: string; finalFen: string; summary: any; acc: number | null; error?: string;
};
export const ENGINE_NAME: Record<string, string> = { radar: 'the Radar engine', sf: 'Stockfish (teacher analysis)', cloud: 'the Lichess cloud evaluation', pgn: 'the evaluations stored in the game file' };
export const mvNo = (fen: string) => { const B = new Board(fen); return `${B.full}${B.turn === 'w' ? '.' : '…'}`; };

/** the analysed games of this profile that can be watched (newest first). Games reviewed before the archive existed
    (K('games') only) are listed with prep = true: they are analysed once, by the same pipeline as the batch analysis. */
export function cinemaGames(store: Store, K: (k: string) => string): { gid: string; title: string; date: string; you: Side; res: string; opening: string; moves: number; red: number; prep: boolean; eng: string; at: number }[] {
  const arch = store.get<Arch[]>(K('archive'), []); const list = Array.isArray(arch) ? arch.filter(a => a && a.id && typeof a.san === 'string' && a.san.trim()) : [];
  const out = list.map(a => ({ gid: a.id, title: a.title, date: a.gdate, you: a.you, res: a.res, opening: a.opening, moves: a.san.split(' ').length, red: (a.lab || '').split('').filter((c, i) => c === 'X' && sideOfArch(a, i) === a.you).length, prep: false, eng: a.eng, at: a.at || 0 }));
  const have = new Set(out.map(o => o.gid));
  const saved = store.get<any[]>(K('games'), []);
  for (const g of Array.isArray(saved) ? saved : []) if (g && g.id && g.pgn && !have.has(g.id)) { const p = parsePGN(g.pgn)[0]; if (p && p.plies.length) out.push({ gid: g.id, title: g.title, date: g.date, you: g.you, res: p.result, opening: '', moves: p.plies.length, red: 0, prep: true, eng: '', at: 0 }); }
  return out.sort((a, b) => Number(a.prep) - Number(b.prep) || b.at - a.at);
}
const sideOfArch = (a: Arch, i: number): Side => { const startB = a.h && a.h.FEN && a.h.SetUp === '1' ? a.h.FEN.split(' ')[1] === 'b' : false; return (i % 2 === 0) !== startB ? 'w' : 'b'; };

/** an archived game → the cinema's model. Throws when the stored game cannot be read. */
export function cinemaFromArch(a: Arch): CinemaGame {
  const pg = parsePGN(pgnOf(a))[0]; if (!pg || !pg.plies.length) throw new Error('This game has no readable moves.');
  const n = pg.plies.length; const ev = Array.isArray(a.ev) ? a.ev.slice(0, n + 1) : [];
  const evalOk = ev.length === n + 1 && ev.every(x => typeof x === 'number' && Number.isFinite(x)) && !ev.every(x => x === 0);
  const plies: CPly[] = pg.plies.map((p, i) => {
    const B = new Board(p.fenBefore); const side = B.turn as Side; B.make(p.move); const fenAfter = B.fen();
    const ph = (a.ph && a.ph[i]) || phaseOf(p.fenBefore)[0];
    return { i, san: p.san, uci: p.uci, fenBefore: p.fenBefore, fenAfter, side, no: mvNo(p.fenBefore), label: labOf((a.lab || '')[i] || '-'), phase: ph === 'e' ? 'e' : ph === 'm' ? 'm' : 'o', capture: p.move.captured || '', check: B.inCheck(), mate: B.isMate(), castle: p.move.flag === 'k' || p.move.flag === 'q' ? p.move.flag : '', piece: p.move.piece, from: p.move.from, to: p.move.to, promo: p.move.promo || '', clk: a.clk && a.clk[i] !== undefined ? a.clk[i] : null };
  });
  const H = pg.headers || {}; const S = mirrorSummary(pg, a.you);
  const op = S.opening; const oid = op.from === 'book' ? (OPENINGS.find(o => o.name === op.name) || { id: null }).id : null;
  const yr = pg.result === '1/2-1/2' ? 'draw' : pg.result === '1-0' ? (a.you === 'w' ? 'win' : 'loss') : pg.result === '0-1' ? (a.you === 'b' ? 'win' : 'loss') : '?';
  return {
    gid: a.id, you: a.you, title: a.title, date: a.gdate || H.Date || '', white: H.White || 'White', black: H.Black || 'Black', welo: H.WhiteElo && H.WhiteElo !== '?' ? H.WhiteElo : '', belo: H.BlackElo && H.BlackElo !== '?' ? H.BlackElo : '',
    result: pg.result, resultText: pg.result === '1-0' ? 'White won' : pg.result === '0-1' ? 'Black won' : pg.result === '1/2-1/2' ? 'Draw' : 'No result in the game file', yourResult: yr,
    how: S.ending[0] || '', tc: a.tc ? fmtTC(a.tc) : '', opening: { name: op.name, from: op.from, text: op.text, id: oid }, eng: a.eng || 'radar', engName: ENGINE_NAME[a.eng] || ENGINE_NAME.radar,
    ev, evalOk, plies, startFen: pg.plies[0].fenBefore, finalFen: plies[n - 1].fenAfter, summary: S, acc: a.acc ?? null, error: pg.error,
  };
}
export function loadCinemaGame(store: Store, K: (k: string) => string, gid: string): CinemaGame | null {
  const a = store.get<Arch[]>(K('archive'), []).find(x => x && x.id === gid); return a ? cinemaFromArch(a) : null;
}

/* ======================== 2. the moments that mattered ======================== */
export type MKind = 'blunder' | 'mistake' | 'missed' | 'strong' | 'combo' | 'turn';
export const MK: Record<MKind, { icon: string; color: string; en: string; ja: string; tsu: string }> = {
  blunder: { icon: '🔴', color: '#e5484d', en: 'Blunder', ja: '大悪手', tsu: 'warn' },
  mistake: { icon: '🟡', color: '#e8b923', en: 'Important decision', ja: '大事な判断', tsu: 'think' },
  missed: { icon: '🔵', color: '#3b82f6', en: 'Missed opportunity', ja: '見逃したチャンス', tsu: 'surprised' },
  strong: { icon: '🟢', color: '#2fb36b', en: 'Strong decision', ja: '好判断', tsu: 'celebrate' },
  combo: { icon: '🟣', color: '#8b5cf6', en: 'Tactical combination', ja: 'コンビネーション', tsu: 'celebrate' },
  turn: { icon: '⭐', color: '#94a3b8', en: 'Turning point (their move)', ja: '流れが変わった手', tsu: 'surprised' },
};
export type Moment = { id: string; kind: MKind; ply: number; side: Side; drop: number; before: number | null; after: number | null; prio: number; why: string; conf: string; rec: any | null; gain?: number; endPly?: number };
/** thresholds (winning-chance units −1…1, the Lichess formula the whole app uses) */
export const T = { gift: 0.3, giftCp: 200, missed: 0.15, kept: 0.08, solid: 0.05, turn: 0.3, combo: 2 };
const ch = (cp: number, side: Side) => chances(cp * sgn(side));
const MAT1: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** find the educationally meaningful moments. Grounded in the stored analysis only; capped so the timeline never fills up
    with small engine preferences: ≤3 per kind, ≤10 in all. Mistake records marked "engine preference" are never shown. */
export function findMoments(G: CinemaGame, recs: any[] = []): Moment[] {
  const P = G.plies; const n = P.length; const you = G.you; const ev = G.ev; const have = G.evalOk; const s = sgn(you);
  const recAt = (i: number) => recs.find(r => r && r.gid === G.gid && r.ply === i) || null;
  const dC = (i: number) => (have ? ch(ev[i], P[i].side) - ch(ev[i + 1], P[i].side) : 0);
  const gift = (j: number) => have && j >= 0 && P[j].side !== you && dC(j) >= T.gift && Math.abs(ev[j + 1] - ev[j]) >= T.giftCp;
  const out: Moment[] = []; const fmt = (cp: number) => fmtScore(cp * s);
  const evalWhy = (i: number) => (have ? `Evaluation from your side: ${fmt(ev[i])} → ${fmt(ev[i + 1])} (${G.engName}).` : 'This game has no stored evaluations, so no numbers are shown.');
  const mk = (kind: MKind, i: number, prio: number, why: string, extra: any = {}) => { const r = recAt(i); out.push({ id: `${kind}-${i}`, kind, ply: i, side: P[i].side, drop: have ? dC(i) : 0, before: have ? ev[i] : null, after: have ? ev[i + 1] : null, prio, why, conf: r ? confOf(r) : extra.conf || (have && dC(i) >= 0.4 ? 'likely' : 'possible'), rec: r, ...extra }); };
  let turn = { i: -1, d: 0 };
  for (let i = 0; i < n; i++) {
    const p = P[i]; const d = dC(i);
    if (have && Math.abs(d) > turn.d) turn = { i, d: Math.abs(d) };
    if (p.side !== you) continue;
    const r = recAt(i); if (r && confOf(r) === 'preference') continue;
    const gave = gift(i - 1);
    const mateMiss = have && ev[i] * s > MATE - 1000 && ev[i + 1] * s < MATE - 1000;
    if (have && gave && d >= T.missed) {
      if (ev[i + 1] * s >= ev[i - 1] * s - 50 || p.label !== 'blunder') { mk('missed', i, d, `After their ${P[i - 1].no} ${P[i - 1].san} you could win a lot, but ${p.san} let most of it go. ${evalWhy(i)}`); continue; }
    }
    if (mateMiss && p.label !== 'best') { mk('missed', i, 1, `There was a forced checkmate here and ${p.san} let it go. ${evalWhy(i)}`, { conf: 'clear' }); continue; }
    if (!have) continue; /* labels without the evaluations behind them are not shown as mistakes */
    if (p.label === 'blunder') { mk('blunder', i, Math.max(d, 0.3), `${p.san} was a blunder by the analysis. ${evalWhy(i)}`); continue; }
    if (p.label === 'mistake') { mk('mistake', i, Math.max(d, 0.2), `${p.san} was a mistake by the analysis. ${evalWhy(i)}`); continue; }
    if (p.label === 'inaccuracy' || p.label === 'mistake') continue;
    /* 🟣 a combination that worked: a forcing move, then material won in the ACTUAL game within 4 plies (or mate) */
    if (p.capture || p.check) {
      const end = Math.min(n - 1, i + 3); const base = materialOf(new Board(i > 0 ? P[i - 1].fenBefore : P[i].fenBefore)) * s;
      let gain = materialOf(new Board(P[end].fenAfter)) * s - base; let mate = false;
      for (let j = i; j <= end; j++) { if (P[j].mate && P[j].side === you) mate = true; if (P[j].side === you && j > i && (P[j].label === 'mistake' || P[j].label === 'blunder')) gain = -99; }
      if (mate || gain >= T.combo) { mk('combo', i, mate ? 2 : gain / 3, mate ? `${p.san} began a forcing sequence that ended in checkmate on the board.` : `${p.san} began a forcing sequence: ${gain} point${gain === 1 ? '' : 's'} of material won in the next moves of the game.`, { conf: 'clear', gain, endPly: end }); continue; }
    }
    /* 🟢 strong decisions: punishing their mistake, or answering a real threat with a move the analysis approves */
    if (have && gave && d < T.kept) { mk('strong', i, dC(i - 1), `Your opponent's ${P[i - 1].no} ${P[i - 1].san} was a big mistake, and ${p.san} took the chance. ${evalWhy(i)}`, { conf: r ? confOf(r) : 'likely' }); continue; }
    if (have && !p.check && (p.label === 'best' || p.label === 'good') && d < T.solid) {
      let t: any = null; try { t = (cctl(p.fenBefore).threats || []).filter(x => x.worth >= 300).sort((a, b) => b.worth - a.worth)[0] || null; } catch { t = null; }
      if (t) { const after = (() => { try { const B = new Board(p.fenAfter); B.makeNull(); return (cctl(B.fen()).threats || []).some(x => x.text === t.text); } catch { return true; } })();
        if (!after) mk('strong', i, Math.min(0.5, t.worth / 1000), `Danger on the board: ${t.text} ${p.san} answered it, and the analysis approves the move.`, { conf: 'likely' }); }
    }
  }
  /* ⭐ the opponent's move that changed the game most (only when it is the single biggest swing of the game) */
  if (turn.i >= 0 && P[turn.i].side !== you && turn.d >= T.turn) mk('turn', turn.i, turn.d, `The biggest swing of the game came from your opponent's move ${P[turn.i].no} ${P[turn.i].san}. ${evalWhy(turn.i)}`);
  const cap: Record<MKind, number> = { blunder: 3, missed: 3, combo: 2, strong: 3, mistake: 3, turn: 1 };
  const order: MKind[] = ['blunder', 'missed', 'combo', 'strong', 'mistake', 'turn'];
  /* a combination is one moment: its later moves (Rd8# after Qb8+) are not shown again */
  const combos = out.filter(m => m.kind === 'combo').sort((a, b) => a.ply - b.ply); const inside = new Set<string>();
  combos.forEach(c => combos.forEach(x => { if (x !== c && !inside.has(c.id) && x.ply > c.ply && x.ply <= (c.endPly ?? c.ply)) inside.add(x.id); }));
  const kept: Moment[] = [];
  for (const k of order) kept.push(...out.filter(m => m.kind === k && !inside.has(m.id)).sort((a, b) => b.prio - a.prio).slice(0, cap[k]));
  return kept.slice(0, 10).sort((a, b) => a.ply - b.ply);
}

/* ======================== 3. verified details for each moment ======================== */
export type Detail = {
  ply: number; best: string; bestSrc: 'stored' | 'radar' | ''; reply: string; replyActual: boolean; actualNext: string; lesson: string;
  lineBest: string[]; linePunish: string[]; alt: { san: string; ok: boolean; why: string } | null; scores: { best?: number; played?: number; alt?: number };
  threat: string[]; skills: string[]; note: string; kind: string;
};
const TYPE_SKILL: Record<string, string> = { fork: 'tactical.fork', pin: 'tactical.pin', discovered: 'tactical.discovered', mate: 'tactical.mate', loose: 'safety.hanging_pieces', capture: 'safety.hanging_pieces', defender: 'safety.loose_pieces', check: 'awareness.cct', king: 'defence.king_safety', candidates: 'calculation.candidate_moves', fast: 'time.rushed' };
/** the Radar engine's own line from a position (each move is its real choice there; stops at mate / no moves) */
export function engineLine(fen: string, plies: number, ms = 160): string[] {
  const B = new Board(fen); const out: string[] = [];
  for (let k = 0; k < plies; k++) { if (!B.moves().length) break; const r = analyse(B.fen(), { maxDepth: 4, ms, nodes: 50000 }); if (!r.best) break; out.push(B.san(r.best)); B.make(r.best); }
  return out;
}
const legalSan = (fen: string, san: string): string => { if (!san) return ''; try { const B = new Board(fen); const m = B.parse(san); return m ? B.san(m) : ''; } catch { return ''; } };
const after = (fen: string, sans: string[]) => { const B = new Board(fen); for (const s of sans) { const m = B.parse(s); if (!m) break; B.make(m); } return B.fen(); };

/** one moment's facts: better move, the strongest reply, the lines. Stored analysis first; the Radar engine only fills gaps. */
export function detailFor(G: CinemaGame, m: Moment, saved: Record<number, any> = {}, o: { lines?: number; fast?: boolean } = {}): Detail {
  const p = G.plies[m.ply]; const fen = p.fenBefore; const B = new Board(fen); const played = B.parse(p.san); const r = m.rec; const sv = saved && saved[m.ply];
  const L = o.lines ?? 4; const D: Detail = { ply: m.ply, best: '', bestSrc: '', reply: '', replyActual: false, actualNext: G.plies[m.ply + 1] ? G.plies[m.ply + 1].san : '', lesson: '', lineBest: [], linePunish: [], alt: null, scores: {}, threat: [], skills: [], note: '', kind: '' };
  if (m.kind === 'turn') return { ...D, lesson: m.why, skills: [] };
  let rv: any = null; const review = () => { if (!rv) { try { rv = reviewMove(fen, played); } catch { rv = null; } } return rv; };
  /* the better move */
  let best = legalSan(fen, (r && (r.bestSan || r.best)) || (sv && sv.bestSan) || ''); if (best) D.bestSrc = 'stored';
  if (m.kind === 'strong' || m.kind === 'combo') { best = p.san; D.bestSrc = 'stored'; }
  else if (!best || best === p.san) { const x = review(); best = x && x.bestSan && x.bestSan !== p.san ? x.bestSan : ''; D.bestSrc = best ? 'radar' : ''; if (!best) D.note = `A quick re-check by the Radar engine finds no clearly better move here; the original analysis (${G.engName}) looked deeper. Treat this moment with care.`; }
  D.best = best;
  /* the opponent's strongest reply to the move played (blunders and costly decisions) */
  if (m.side === G.you && (m.kind === 'blunder' || m.kind === 'mistake')) {
    let rep = legalSan(p.fenAfter, (r && r.replySan) || (sv && sv.replySan) || ''); if (!rep) { const x = review(); rep = x ? legalSan(p.fenAfter, x.replySan) : ''; }
    D.reply = rep; D.replyActual = !!rep && rep === D.actualNext;
    if (rep) { const R = new Board(after(p.fenAfter, [rep])); const rm = new Board(p.fenAfter).parse(rep); const hits = R.attacksFrom(rm.to).filter(q => R.b[q] && colorOf(R.b[q]) === G.you && R.b[q].toLowerCase() !== 'p'); D.threat = [...new Set([sqName(rm.to), ...hits.map(sqName)])];
      D.linePunish = [p.san, rep, ...(o.fast ? [] : engineLine(after(fen, [p.san, rep]), 2))]; }
  }
  /* why */
  const x = rv; D.lesson = String((sv && sv.lesson) || (r && (r.hev || r.lesson)) || (x && x.lesson) || '').trim();
  D.kind = r ? KINDS[kindOf(r)].en : '';
  /* skills for Chess Mastery */
  D.skills = r ? skillsOfRec(r) : [];
  if (!D.skills.length) { const ty = (x && x.types) || (sv && sv.types) || []; D.skills = ty.map(t => TYPE_SKILL[t]).filter(Boolean); }
  if (!D.skills.length) D.skills = m.kind === 'missed' ? ['calculation.candidate_moves'] : m.kind === 'combo' ? ['calculation.forcing_lines'] : m.kind === 'strong' ? ['awareness.opponent_threats'] : ['calculation.opponent_replies'];
  D.skills = [...new Set(D.skills)].filter(s => SKILL_BY_ID[s]);
  /* the better move's line (hypothetical, Radar engine) */
  if (best && best !== p.san && !o.fast) D.lineBest = [best, ...engineLine(after(fen, [best]), Math.max(0, L - 1))];
  else if (best) D.lineBest = [best];
  /* a third candidate for "Find the better decision", scored with the played and better move at the SAME engine depth */
  if (!o.fast && played && m.side === G.you && m.kind !== 'turn') {
    const legal = B.moves(); const pool = legal.filter(q => { const s = B.san(q); return s !== p.san && s !== best; });
    const pick = pool.find(q => q.captured && val(q.captured) >= val(q.piece)) || pool.find(q => /\+/.test(B.san(q))) || pool.find(q => q.piece.toLowerCase() !== played.piece.toLowerCase() && q.piece.toLowerCase() !== 'k') || pool[0];
    if (pick) {
      const sc = (mv: any) => { try { return scoreMove(fen, mv, { maxDepth: 3, ms: 120 }).score; } catch { return 0; } };
      const bm = best ? B.parse(best) : null; const sB = bm ? sc(bm) : null, sP = sc(played), sA = sc(pick);
      D.scores = { best: sB ?? undefined, played: sP, alt: sA };
      const ref = sB ?? sP; const ok = sA >= ref - 30;
      D.alt = { san: B.san(pick), ok, why: ok ? `${B.san(pick)} is also fine here (Radar engine: ${fmtScore(sA)} against ${fmtScore(ref)}).` : `${B.san(pick)} is weaker: the Radar engine scores it ${fmtScore(sA)} against ${fmtScore(ref)} for ${best || p.san}.` };
    }
  }
  return D;
}
/** all details, in small steps (the page never freezes). Results are cached per game for this session. */
const DCACHE = new Map<string, Record<number, Detail>>();
export async function prepareDetails(G: CinemaGame, moments: Moment[], saved: Record<number, any> = {}, onStep?: (k: number, n: number) => void, o: { lines?: number; fast?: boolean } = {}): Promise<Record<number, Detail>> {
  const key = `${G.gid}|${G.eng}|${G.ev.length}|${moments.map(m => m.id).join(',')}|${o.fast ? 'f' : ''}`; const hit = DCACHE.get(key); if (hit) return hit;
  const out: Record<number, Detail> = {};
  for (let k = 0; k < moments.length; k++) { out[moments[k].ply] = detailFor(G, moments[k], saved, o); if (onStep) onStep(k + 1, moments.length); await new Promise(r => setTimeout(r, 0)); }
  DCACHE.set(key, out); return out;
}

/* ======================== 4. the board's honesty badge ======================== */
export type Tag = 'g' | 'h';
/** which keys (scenes and moves) of each board are the actual game ('g') and which are hypothetical ('h'), in compile order */
export function tagMap(script: Ev[]): Tag[][] {
  const out: Tag[][] = [];
  for (const e of script as any[]) { if (e.t !== 'scene' && e.t !== 'move') continue; const b = e.board || 0; (out[b] = out[b] || []).push(e.tag === 'h' ? 'h' : 'g'); }
  return out;
}
/** actual or hypothetical at time t on board b */
export function tagAt(C: Compiled, tags: Tag[][], b: number, t: number): Tag {
  /* a key that starts exactly now has not been shown yet (paused at a question just before a hypothetical move, the board
     still shows the real position) — so only keys that started BEFORE t count; the very first key counts from t = 0 */
  const ks = C.keys[b] || []; let k = -1; for (let i = 0; i < ks.length; i++) { if (ks[i].t0 < t - 0.5 || (i === 0 && ks[i].t0 <= t)) k = i; else break; }
  return k >= 0 && tags[b] ? tags[b][k] || 'g' : 'g';
}
/** the start time of the last ACTUAL position on board 0 at or before t (↩ Return to the game position) */
export function lastActual(C: Compiled, tags: Tag[][], t: number): number | null {
  const ks = C.keys[0] || []; let best: number | null = null;
  ks.forEach((k, i) => { if (k.kind === 'scene' && (tags[0] || [])[i] !== 'h' && k.t0 <= t + 0.5) best = k.t1; });
  return best;
}

/* ======================== 5. the seven chapters ======================== */
export type ChapterId = 'opening' | 'plans' | 'critical' | 'blunder' | 'missed' | 'final' | 'takeaways';
export type Chapter = { id: ChapterId; n: number; icon: string; title: string; ja: string; sub: string; script: Ev[] | null; note: string; skills: string[]; moments: number[] };
export const CHAPTERS: { id: ChapterId; icon: string; title: string; ja: string; sub: string }[] = [
  { id: 'opening', icon: '🎬', title: 'The Battle Begins', ja: '戦いの始まり', sub: 'The opening' },
  { id: 'plans', icon: '🗺️', title: 'What Was Each Player Trying to Achieve?', ja: 'それぞれのねらい', sub: 'The plans' },
  { id: 'critical', icon: '⚖️', title: 'The Moments That Mattered', ja: '大事な場面', sub: 'The critical decisions' },
  { id: 'blunder', icon: '💥', title: 'What Went Wrong?', ja: '何が起きた？', sub: 'The blunder moment' },
  { id: 'missed', icon: '🔍', title: 'What Could You Have Seen?', ja: '見えたはずの手', sub: 'The missed opportunity' },
  { id: 'final', icon: '🏁', title: 'How Did the Game Finish?', ja: '最後の戦い', sub: 'The final battle' },
  { id: 'takeaways', icon: '🧠', title: 'What Will You Remember?', ja: '覚えておくこと', sub: 'Your chess takeaways' },
];
const g = (e: any): Ev => ({ ...e, tag: 'g' }) as Ev; const h = (e: any): Ev => ({ ...e, tag: 'h' }) as Ev;
const say = (text: string, tsu?: string, extra: any = {}): Ev => ({ t: 'say', text, tsu, ...extra }) as Ev;
const youSide = (G: CinemaGame, c: Side) => (c === G.you ? 'You' : 'Your opponent');
/** minor pieces that are developed (not on their starting squares and still on the board) */
export function developed(B: Board, c: Side): number { const home = c === 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8']; let n = 0; for (let s = 0; s < 64; s++) { const p = B.b[s]; if (p && colorOf(p) === c && 'nb'.includes(p.toLowerCase()) && !home.includes(sqName(s))) n++; } return n; }
const CENTRE = ['d4', 'e4', 'd5', 'e5'];
const matText = (B: Board, c: Side) => { const n: Record<string, number> = {}; B.b.forEach(p => { if (p && colorOf(p) === c && p.toLowerCase() !== 'k') n[p.toLowerCase()] = (n[p.toLowerCase()] || 0) + 1; }); const L: Record<string, string> = { q: 'Q', r: 'R', b: 'B', n: 'N' }; const parts = ['q', 'r', 'b', 'n'].filter(t => n[t]).map(t => (n[t] > 1 ? n[t] : '') + L[t]); parts.push(`${n.p || 0} pawn${n.p === 1 ? '' : 's'}`); return parts.join(' + '); };
const matPts = (B: Board, c: Side) => B.b.reduce((a, p) => a + (p && colorOf(p) === c ? MAT1[p.toLowerCase()] : 0), 0);

/** 1 · THE OPENING — the real first moves, with the purpose of the important ones (rules, not an engine) */
export function openingScript(G: CinemaGame): { script: Ev[]; end: number } {
  const P = G.plies; const n = P.length; let end = P.findIndex(p => p.phase !== 'o'); if (end < 0) end = n; end = Math.max(Math.min(6, n), Math.min(end, 20, n));
  const ev: Ev[] = [g({ t: 'scene', fen: G.startFen }), say(`Let’s see how you started this game! You are ${WHO[G.you]}.`, 'intro'),
    { t: 'hi', sq: CENTRE, c: 'yellow' } as Ev, say('The four centre squares: both players want them.', 'point', { key: ['centre'] }), { t: 'clear' } as Ev];
  const seen = { centre: { w: false, b: false }, dev: { w: 0, b: 0 }, queen: { w: false, b: false } }; let notes = 0;
  for (let i = 0; i < end; i++) {
    const p = P[i]; const who = youSide(G, p.side); const pc = p.piece.toLowerCase(); let txt = ''; let tsu = p.side === G.you ? 'look' : 'think';
    ev.push(g({ t: 'move', m: p.san }));
    if (notes >= 8) continue;
    if (p.castle) { txt = `${who} castled ${p.castle === 'k' ? 'kingside' : 'queenside'} (${p.no} ${p.san}): the king is safer and a rook comes towards the centre.`; tsu = p.side === G.you ? 'celebrate' : 'look'; }
    else if (pc === 'p' && !seen.centre[p.side] && (CENTRE.includes(sqName(p.to)) || ['c4', 'f4', 'c5', 'f5'].includes(sqName(p.to)))) { seen.centre[p.side] = true; txt = `${who} ${p.side === G.you ? 'fight' : 'fights'} for the centre with ${p.no} ${p.san}.`; }
    else if ((pc === 'n' || pc === 'b') && seen.dev[p.side] < 2 && ['1', '8'].includes(sqName(p.from)[1])) { seen.dev[p.side]++; const A = new Board(p.fenAfter); const c = A.attacksFrom(p.to).map(sqName).filter(q => CENTRE.includes(q)); txt = `${who} ${p.side === G.you ? 'develop' : 'develops'} the ${pieceName(pc)} to ${sqName(p.to)}${c.length ? `: from there it controls ${c.join(' and ')}` : ''}.`; }
    else if (pc === 'q' && !seen.queen[p.side] && i < 14) { seen.queen[p.side] = true; txt = `${who} ${p.side === G.you ? 'bring' : 'brings'} the queen out early (${p.no} ${p.san}). An early queen can become a target for the other side’s pieces.`; tsu = p.side === G.you ? 'warn' : 'look'; }
    else if (p.capture && p.capture.toLowerCase() !== 'p') txt = `${p.no} ${p.san}: a ${pieceName(p.capture)} is captured.`;
    else if (p.check) txt = `${p.no} ${p.san} — check!`;
    if (txt) { ev.push(say(txt, tsu)); notes++; }
  }
  const B = new Board(end > 0 ? P[end - 1].fenAfter : G.startFen); const dy = developed(B, G.you), dt = developed(B, other(G.you) as Side);
  const cast = G.summary.castling.slice(0, 2).join(' · ');
  ev.push(say(`After the opening: you developed ${dy} minor piece${dy === 1 ? '' : 's'}, your opponent ${dt}. ${cast}.`, 'explain'));
  ev.push(say(G.opening.name ? `The opening: ${G.opening.name} (${G.opening.from === 'pgn' ? 'the name comes from the game file' : 'the app’s opening book'}).` : 'This opening has no certain name, so we do not guess one.', 'idea'));
  const truth = dy > dt ? 'You' : dy < dt ? 'Your opponent' : 'The same';
  ev.push({ t: 'ask', ask: { id: 'op-dev', kind: 'choice', q: 'Look at the board now. Who has developed more knights and bishops?', choices: ['You', 'Your opponent', 'The same'].map(l => ({ label: l, ok: l === truth, why: `You have ${dy} developed, your opponent ${dt}.` })), hints: ['Count the knights and bishops that have left their first squares.'], skill: 'opening.development' } } as Ev);
  return { script: ev, end };
}

/** holes: squares in the opponent's half that no enemy pawn can ever attack again (an outpost for `side`) */
export function holes(B: Board, side: Side): string[] {
  const opp = other(side) as Side; const out: string[] = [];
  const rows = side === 'w' ? [3, 4, 5] : [4, 3, 2];
  for (const r of rows) for (let f = 2; f <= 5; f++) {
    let can = false; for (const df of [-1, 1]) { const ff = f + df; if (ff < 0 || ff > 7) continue; for (let rr = 0; rr < 8; rr++) { if (B.b[rr * 8 + ff] !== (opp === 'w' ? 'P' : 'p')) continue; if (opp === 'b' ? rr > r : rr < r) can = true; } }
    if (!can) out.push(sqName(r * 8 + f));
  }
  return out;
}
const centreText = (B: Board): string => {
  const blocked = (f: number) => { for (let r = 1; r < 6; r++) if (B.b[r * 8 + f] === 'P' && B.b[(r + 1) * 8 + f] === 'p') return true; return false; };
  let n = 0; for (let r = 0; r < 8; r++) for (const f of [3, 4]) { const p = B.b[r * 8 + f]; if (p === 'P' || p === 'p') n++; }
  if (!n) return 'The centre is open: no d- or e-pawns are left.'; if (blocked(3) && blocked(4)) return 'The centre is closed: the d- and e-pawns block each other.';
  if (blocked(3) || blocked(4)) return `The ${blocked(3) ? 'd' : 'e'}-pawns are fixed face to face.`; return n <= 2 ? 'The centre is half-open.' : 'The centre pawns can still move or trade.';
};
const mobility = (B: Board, c: Side) => { const X = new Board(B.fen()); if (X.turn !== c) { if (X.inCheck()) return null; X.makeNull(); } return X.moves().length; };

/** 2 · THE PLANS — structure, files, outposts, pawn breaks and where the pieces went (interpretations, clearly said) */
export function plansScript(G: CinemaGame, from: number): Ev[] {
  const P = G.plies; const n = P.length; const at = Math.min(Math.max(0, from), n - 1); const fen = from >= n ? G.finalFen : P[at].fenBefore; const B = new Board(fen); const me = G.you, op = other(me) as Side;
  const ev: Ev[] = [g({ t: 'scene', fen }), say(`Move ${mvNo(fen).replace(/[.…]$/, '')}: the opening is over. What was each player trying to achieve?`, 'think'),
    say('These are plans read from the pawns and pieces — interpretations, not engine facts.', 'look'), say(centreText(B), 'explain')];
  const pf = { [me]: pawnFacts(B, me), [op]: pawnFacts(B, op) }; const ff = fileFacts(B);
  for (const c of [me, op] as Side[]) {
    const f = pf[c]; const bits: string[] = []; const weak: string[] = []; const good: string[] = [];
    if (f.passed.length) { bits.push(`a passed pawn on ${f.passed.join(', ')}`); good.push(...f.passed); }
    if (f.isolated.length) { bits.push(`an isolated pawn on the ${f.isolated.join('- and ')}-file`); for (let s = 0; s < 64; s++) if (B.b[s] === (c === 'w' ? 'P' : 'p') && f.isolated.includes(sqName(s)[0])) weak.push(sqName(s)); }
    if (f.doubled.length) { bits.push(`doubled pawns on the ${f.doubled.join('- and ')}-file`); for (let s = 0; s < 64; s++) if (B.b[s] === (c === 'w' ? 'P' : 'p') && f.doubled.includes(sqName(s)[0])) weak.push(sqName(s)); }
    if (good.length) ev.push({ t: 'hi', sq: good, c: 'green' } as Ev); if (weak.length) ev.push({ t: 'hi', sq: [...new Set(weak)], c: 'yellow', par: !!good.length } as Ev);
    ev.push(say(`${c === me ? 'Your' : 'Their'} pawns: ${f.islands} island${f.islands === 1 ? '' : 's'}${bits.length ? ', ' + bits.join(', ') : ', no weaknesses of this kind'}.`, c === me ? 'point' : 'look'), { t: 'clear' } as Ev);
  }
  if (ff.open.length) { ff.open.slice(0, 2).forEach((f, k) => ev.push({ t: 'arrow', from: f + '1', to: f + '8', c: 'blue', dash: true, par: k > 0 } as Ev)); ev.push(say(`Open file${ff.open.length === 1 ? '' : 's'}: ${ff.open.join(', ')} — roads for the rooks.`, 'explain'), { t: 'clear' } as Ev); }
  const theirK = B.kingSq(op); const kf = theirK & 7; const route = ff.half.concat(ff.open).filter(f => Math.abs('abcdefgh'.indexOf(f) - kf) <= 1 && !B.b.some((p, s) => p === (me === 'w' ? 'P' : 'p') && (s & 7) === 'abcdefgh'.indexOf(f)));
  if (route.length) { const f = route[0]; ev.push({ t: 'arrow', from: f + (me === 'w' ? '1' : '8'), to: sqName(theirK), c: 'purple', dash: true } as Ev, say(`Attack route: the ${f}-file has none of your pawns on it and points at their king.`, 'idea'), { t: 'clear' } as Ev); }
  const hy = holes(B, me).filter(q => !B.b[sqIndex(q)] || colorOf(B.b[sqIndex(q)]) === me).slice(0, 2); const ht = holes(B, op).filter(q => !B.b[sqIndex(q)] || colorOf(B.b[sqIndex(q)]) === op).slice(0, 2);
  if (hy.length) ev.push({ t: 'hi', sq: hy, c: 'purple' } as Ev, say(`Possible outpost${hy.length > 1 ? 's' : ''} for you: ${hy.join(', ')} — no enemy pawn can ever chase a piece away from there.`, 'idea'), { t: 'clear' } as Ev);
  if (ht.length) ev.push({ t: 'hi', sq: ht, c: 'red' } as Ev, say(`Weak square${ht.length > 1 ? 's' : ''} in your camp: ${ht.join(', ')} — none of your pawns can ever guard ${ht.length > 1 ? 'them' : 'it'} again.`, 'warn'), { t: 'clear' } as Ev);
  const mw = mobility(B, 'w'), mb = mobility(B, 'b'); if (mw !== null && mb !== null) ev.push(say(`Piece activity, counted as legal moves right now: White ${mw}, Black ${mb}. More moves usually means more active pieces.`, 'look'));
  /* where the pieces went in the next 20 moves (reading the moves of the real game) */
  const win = P.slice(at, Math.min(n, at + 20)); const myK = B.kingSq(me);
  const toward = (c: Side, k: number) => win.filter(p => p.side === c && Math.abs((p.to & 7) - (k & 7)) <= 2 && (c === 'w' ? p.to >> 3 >= 4 : p.to >> 3 <= 3)).length;
  const them = toward(op, myK), us = toward(me, theirK);
  if (them >= 3) ev.push(say(`Their plan (reading their moves): ${them} of their next moves went towards your king’s side.`, 'warn'));
  if (us >= 3) ev.push(say(`Your plan (reading your moves): ${us} of your next moves went towards their king.`, 'point'));
  if (them < 3 && us < 3) ev.push(say('Neither side sent many pieces at the other king in the next moves: a manoeuvring game.', 'look'));
  /* pawn breaks in the real game: a pawn move that attacks or takes an enemy pawn (one per side) */
  const done: Record<string, boolean> = {};
  for (const p of P.slice(at, Math.min(n, at + 30))) {
    if (p.piece.toLowerCase() !== 'p' || done[p.side]) continue; const A = new Board(p.fenAfter);
    const hitsPawn = p.capture.toLowerCase() === 'p' || A.attacksFrom(p.to).some(q => A.b[q] === (p.side === 'w' ? 'p' : 'P'));
    if (!hitsPawn) continue; done[p.side] = true;
    ev.push(g({ t: 'scene', fen: p.fenBefore }), say(`${p.side === me ? 'Your' : 'Their'} pawn break: ${p.no} ${p.san}. A pawn break opens lines for the pieces behind it.`, p.side === me ? 'point' : 'look'), g({ t: 'move', m: p.san, key: true }), { t: 'clear' } as Ev);
    if (done.w && done.b) break;
  }
  const iy = pf[me].islands, it = pf[op].islands; const truth = iy < it ? 'You' : iy > it ? 'Your opponent' : 'The same';
  ev.push(g({ t: 'scene', fen }), { t: 'ask', ask: { id: 'pl-islands', kind: 'choice', q: 'Back to the position after the opening. Who had FEWER pawn islands (the healthier pawns)?', choices: ['You', 'Your opponent', 'The same'].map(l => ({ label: l, ok: l === truth, why: `You had ${iy} island${iy === 1 ? '' : 's'}, your opponent ${it}. Fewer islands = fewer weak pawns.` })), hints: ['An island is a group of pawns on neighbouring files.'], skill: 'positional.weak_squares' } } as Ev);
  return ev;
}

const sideName = (G: CinemaGame, m: Moment) => (m.side === G.you ? 'you' : 'your opponent');
/** 3 · THE CRITICAL DECISIONS — stop, predict, see what happened and why */
export function criticalScript(G: CinemaGame, M: Moment[], D: Record<number, Detail>): Ev[] {
  const pick = M.filter(m => m.kind !== 'mistake' || M.length <= 4).slice(0, 4); const list = pick.length ? pick : M.slice(0, 4);
  const ev: Ev[] = [];
  list.forEach((m, k) => {
    const p = G.plies[m.ply]; const d = D[m.ply]; const I = MK[m.kind];
    ev.push(g({ t: 'scene', fen: p.fenBefore }), say(k === 0 ? 'Stop here. This was an important decision.' : `Moment ${k + 1}: ${p.no} — ${sideName(G, m) === 'you' ? 'your move' : 'their move'}.`, 'point'));
    if (m.side === G.you && d) {
      const choices: any[] = []; const add = (label: string, ok: boolean, why: string) => { if (label && !choices.some(c => c.label === label)) choices.push({ label, ok, why }); };
      const good = m.kind === 'strong' || m.kind === 'combo';
      if (d.best && !good) add(d.best, true, `${d.best} — the better decision (${d.bestSrc === 'stored' ? G.engName : 'Radar engine, re-checked now'}).`);
      add(p.san, good, good ? `${p.san} — what you played, and the analysis approves it.` : `${p.san} — what you played. ${d.lesson || m.why}`);
      if (d.alt) add(d.alt.san, d.alt.ok, d.alt.why);
      if (choices.length >= 2 && choices.some(c => c.ok)) { const rot = m.ply % choices.length; const ordered = choices.slice(rot).concat(choices.slice(0, rot));
        ev.push({ t: 'ask', ask: { id: `cr-${m.ply}`, kind: 'choice', q: good ? 'Predict the move: which move is right here?' : 'Find the better decision: which move would you play?', choices: ordered, hints: ['Checks, captures and threats first — for both sides.', d.threat.length ? `Look at ${d.threat[0]}.` : 'Which move keeps every piece safe?'], skill: d.skills[0] } } as Ev); }
    }
    ev.push(g({ t: 'move', m: p.san, key: true, tsu: I.tsu }), say(`${I.icon} ${I.en}: ${m.why}`, I.tsu));
    if (m.kind === 'combo' && m.endPly) for (let j = m.ply + 1; j <= m.endPly; j++) ev.push(g({ t: 'move', m: G.plies[j].san }));
    if (m.conf && CONF_INFO[m.conf]) ev.push(say(`How sure: ${CONF_INFO[m.conf].icon} ${CONF_INFO[m.conf].en}.`, 'look'));
    ev.push({ t: 'clear' } as Ev);
  });
  return ev;
}

/** 4 · THE BLUNDER MOMENT — the move, their strongest reply, the threat, rewind, the better move */
export function blunderScript(G: CinemaGame, m: Moment, d: Detail): Ev[] {
  const p = G.plies[m.ply]; const B = new Board(p.fenBefore); const pm = B.parse(p.san);
  const ev: Ev[] = [g({ t: 'scene', fen: p.fenBefore }), say(`Move ${p.no} Something interesting happened here. Let’s look at what your opponent could do.`, 'look'),
    { t: 'hi', sq: [sqName(pm.from)], c: 'yellow' } as Ev, say(`You played ${p.san}.`, 'point'), { t: 'clear' } as Ev, g({ t: 'move', m: p.san, key: true })];
  if (d.reply) {
    const A = new Board(p.fenAfter); const rm = A.parse(d.reply);
    ev.push({ t: 'ask', ask: { id: `bl-threat-${m.ply}`, kind: 'square', q: 'Spot the threat: where does your opponent’s strongest reply land? Tap the square.', sol: [sqName(rm.to)], hints: ['List every check and capture your opponent has now.', `Their ${pieceName(rm.piece)} on ${sqName(rm.from)} is the dangerous piece.`], hintSq: [sqName(rm.from)], ok: `Yes — ${d.reply}.`, nope: 'Look at their checks and captures first.', skill: d.skills[0] } } as Ev);
    /* the reply is played FIRST, then explained: a caption right after a question would show while it is still open */
    const tag = d.replyActual ? g : h; ev.push(tag({ t: 'move', m: d.reply, key: true, tsu: 'warn' }));
    ev.push(say(d.replyActual ? `Their strongest reply was ${d.reply} — and in the game they found it.` : `Their strongest reply (analysis): ${d.reply}. In the game they played ${d.actualNext || 'nothing more'} — so this is a HYPOTHETICAL line.`, 'warn'));
    if (d.threat.length) ev.push({ t: 'hi', sq: d.threat, c: 'red' } as Ev);
    ev.push(say(`What was overlooked: ${d.lesson || m.why}`, 'surprised'));
    /* what came next: the REAL game when the reply was played (never relabelled as a "what if"); otherwise the engine line, labelled */
    const real = d.replyActual ? G.plies.slice(m.ply + 2, m.ply + 4).map(x => x.san) : [];
    if (real.length) { ev.push(say(`What happened next in the game: ${real.join(' ')}.`, 'look')); real.forEach(s => ev.push(g({ t: 'move', m: s }))); }
    else { const more = d.linePunish.slice(2); if (more.length) { ev.push(say(`A likely continuation (Radar engine line, hypothetical): ${more.join(' ')}.`, 'explain')); more.forEach(s => ev.push(h({ t: 'move', m: s }))); } }
    ev.push({ t: 'clear' } as Ev);
  } else ev.push(say(`No reply was stored for this move and the re-check found none to show, so we look at the better move. ${d.lesson || m.why}`, 'think'));
  if (d.best && d.best !== p.san) {
    ev.push(say('Rewind. Same position, second chance.', 'encourage'), g({ t: 'scene', fen: p.fenBefore }));
    const bm = B.parse(d.best);
    ev.push({ t: 'ask', ask: { id: `bl-better-${m.ply}`, kind: 'move', q: `${WHO[G.you]} to move. Find a better move than ${p.san}.`, sol: [d.best], grade: 'engine', hints: [KINDS[kindOf(m.rec || {})] ? KINDS[kindOf(m.rec || {})].rule : 'Check their best reply before you move.', `Look at your ${pieceName(bm.piece)} on ${sqName(bm.from)}.`], hintSq: [sqName(bm.from)], wrong: { [uci(pm)]: `That is the move from the game — ${d.reply ? `${d.reply} punishes it` : 'the analysis found a problem with it'}.` }, skill: d.skills[0] } } as Ev);
    ev.push(h({ t: 'move', m: d.best, key: true }));
    const line = d.lineBest.slice(1, 4); if (line.length) { ev.push(say(`A likely continuation (Radar engine line, hypothetical — not played): ${line.join(' ')}.`, 'explain')); line.forEach(s => ev.push(h({ t: 'move', m: s }))); }
    ev.push(say(`${d.best} instead of ${p.san}. Source: ${d.bestSrc === 'stored' ? G.engName : 'the Radar engine, re-checked just now'}. ${m.conf && CONF_INFO[m.conf] ? `How sure: ${CONF_INFO[m.conf].en}.` : ''}`, 'explain'));
  } else if (d.note) ev.push(say(d.note, 'think'));
  ev.push(say('Every game teaches us something. Mistakes are how we find the next thing to practise.', 'comfort'));
  return ev;
}

/** 5 · THE MISSED OPPORTUNITY — their move, a pause, the student's try, the solution (hypothetical), then the game */
export function missedScript(G: CinemaGame, m: Moment, d: Detail): Ev[] {
  const p = G.plies[m.ply]; const prev = G.plies[m.ply - 1]; const B = new Board(p.fenBefore); const pm = B.parse(p.san);
  const ev: Ev[] = [];
  if (prev && prev.side !== G.you) ev.push(g({ t: 'scene', fen: prev.fenBefore }), say(`Your opponent played ${prev.no} ${prev.san}.`, 'look'), g({ t: 'move', m: prev.san, key: true }));
  else ev.push(g({ t: 'scene', fen: p.fenBefore }));
  ev.push(say('Look carefully. You had another possibility!', 'surprised'));
  if (d.best && d.best !== p.san) {
    const bm = B.parse(d.best);
    ev.push({ t: 'ask', ask: { id: `ms-${m.ply}`, kind: 'move', q: `${WHO[G.you]} to move. What is the strongest move here?`, sol: [d.best], grade: 'engine', hints: ['Start with checks and captures — and ask what their last move left undefended.', `The move is with your ${pieceName(bm.piece)}.`], hintSq: [sqName(bm.from)], wrong: { [uci(pm)]: 'That is what you played in the game — the chance went past.' }, skill: d.skills[0] } } as Ev);
    ev.push(h({ t: 'move', m: d.best, key: true, tsu: 'celebrate' }));
    const line = d.lineBest.slice(1, 4); if (line.length) { ev.push(say(`What it could lead to (Radar engine line, hypothetical — not played): ${line.join(' ')}.`, 'explain')); line.forEach(s => ev.push(h({ t: 'move', m: s }))); }
    const S0 = new Board(p.fenBefore), S1 = new Board(after(p.fenBefore, d.lineBest)); const won = (matPts(S1, G.you) - matPts(S1, other(G.you) as Side)) - (matPts(S0, G.you) - matPts(S0, other(G.you) as Side));
    ev.push(say(won > 0 ? `In that line you would be ${won} point${won === 1 ? '' : 's'} of material better off than before it.` : S1.isMate() ? 'That line ends in checkmate.' : 'The gain there is in the position more than in material.', 'idea'));
  } else if (d.note) ev.push(say(d.note, 'think'));
  ev.push(say(`What happened in the game: you played ${p.san}.`, 'look'), g({ t: 'scene', fen: p.fenBefore }), g({ t: 'move', m: p.san, key: true }), say(m.why, 'encourage'));
  return ev;
}

/** 6 · THE FINAL BATTLE — the last phase of the REAL game, with material, kings and passed pawns at the end */
export function finalScript(G: CinemaGame, M: Moment[]): Ev[] {
  const P = G.plies; const n = P.length; let fs = G.summary.phases.endgame ?? Math.max(0, n - 12); if (n - fs > 24) fs = n - 24; fs = Math.max(0, Math.min(fs, n - 1));
  const B0 = new Board(P[fs].fenBefore); const endgame = G.summary.phases.endgame !== null && G.summary.phases.endgame !== undefined;
  const ev: Ev[] = [g({ t: 'scene', fen: P[fs].fenBefore }), say(endgame ? `How did the game finish? The endgame began at move ${P[fs].no}` : n < 24 ? 'How did the game finish? The game was over quickly — here are its last moves.' : `How did the game finish? The game ended before an endgame. Here are its last ${n - fs} half-moves.`, 'intro'),
    say(`Material here: White ${matText(B0, 'w')}; Black ${matText(B0, 'b')}.`, 'look')];
  let notes = 0;
  for (let i = fs; i < n; i++) {
    const p = P[i]; ev.push(g({ t: 'move', m: p.san }));
    const mm = M.find(x => x.ply === i); if (mm && notes < 5) { ev.push(say(`${MK[mm.kind].icon} ${p.no} ${p.san}: ${MK[mm.kind].en.toLowerCase()} (see the timeline).`, MK[mm.kind].tsu)); notes++; continue; }
    if (notes >= 5 || i === n - 1) continue;
    if (p.promo) { ev.push(say(`${p.no} ${p.san}: a pawn becomes a ${pieceName(p.promo)}!`, 'surprised')); notes++; }
    else if (p.capture && 'qr'.includes(p.capture.toLowerCase())) { ev.push(say(`${p.no} ${p.san}: a ${pieceName(p.capture)} is captured.`, 'look')); notes++; }
  }
  const E = new Board(G.finalFen); const kd = (c: Side) => { const k = E.kingSq(c); return Math.min(...CENTRE.map(q => Math.max(Math.abs((k & 7) - (sqIndex(q) & 7)), Math.abs((k >> 3) - (sqIndex(q) >> 3))))); };
  G.summary.ending.slice(0, 2).forEach((l: string, k: number) => ev.push(say(l, k === 0 ? (G.yourResult === 'win' ? 'celebrate' : G.yourResult === 'loss' ? 'comfort' : 'look') : 'look')));
  if (endgame) ev.push(say(`King activity at the end: your king is ${kd(G.you)} step${kd(G.you) === 1 ? '' : 's'} from the centre, theirs ${kd(other(G.you) as Side)}. In an endgame the king is a fighting piece.`, 'explain'));
  const pm = pawnFacts(E, G.you).passed, pt = pawnFacts(E, other(G.you) as Side).passed; if (pm.length || pt.length) ev.push(say(`Passed pawns at the end: yours ${pm.join(', ') || 'none'}; theirs ${pt.join(', ') || 'none'}.`, 'look'));
  const my = matPts(E, G.you), th = matPts(E, other(G.you) as Side); const truth = my > th ? 'You' : my < th ? 'Your opponent' : 'Equal';
  ev.push({ t: 'ask', ask: { id: 'fin-mat', kind: 'choice', q: 'In the final position, who has more material?', choices: ['You', 'Your opponent', 'Equal'].map(l => ({ label: l, ok: l === truth, why: `Counting 1-3-3-5-9: you have ${my}, your opponent ${th}.` })), hints: ['Pawn 1, knight 3, bishop 3, rook 5, queen 9.'] } } as Ev);
  return ev;
}

/** ▶ the whole game, every real move, with the moments announced as they happen */
export function fullGameScript(G: CinemaGame, M: Moment[]): Ev[] {
  const ev: Ev[] = [g({ t: 'scene', fen: G.startFen }), say(`${G.white}${G.welo ? ` (${G.welo})` : ''} vs ${G.black}${G.belo ? ` (${G.belo})` : ''}. You are ${WHO[G.you]}.`, 'intro')];
  G.plies.forEach(p => { ev.push(g({ t: 'move', m: p.san })); const m = M.find(x => x.ply === p.i); if (m) ev.push(say(`${MK[m.kind].icon} ${p.no} ${p.san} — ${MK[m.kind].en}.`, MK[m.kind].tsu)); });
  ev.push(say(G.how || G.resultText, G.yourResult === 'win' ? 'celebrate' : G.yourResult === 'loss' ? 'comfort' : 'look'));
  return ev;
}

/** 🧪 Replay without hints: the game's own decision points, solved again (recorded as guided practice: seen before) */
export function replayScript(G: CinemaGame, M: Moment[], D: Record<number, Detail>): Ev[] {
  const ev: Ev[] = []; let k = 0;
  for (const m of M) {
    if (m.side !== G.you || k >= 5) continue; const d = D[m.ply]; const p = G.plies[m.ply]; const good = m.kind === 'strong' || m.kind === 'combo';
    const sol = good ? p.san : d && d.best && d.best !== p.san ? d.best : ''; if (!sol) continue;
    const B = new Board(p.fenBefore); const bm = B.parse(sol); k++;
    ev.push(g({ t: 'scene', fen: p.fenBefore }), say(`Position ${k} · ${p.no} No hints this time.`, 'ask'),
      { t: 'ask', ask: { id: `rp-${m.ply}`, kind: 'move', q: `${WHO[G.you]} to move. Find the strongest move.`, sol: [sol], grade: 'engine', hints: [`The move is with your ${pieceName(bm.piece)}.`], skill: d ? d.skills[0] : undefined } } as Ev,
      (sol === p.san ? g : h)({ t: 'move', m: sol, key: true }), say(sol === p.san ? `${sol} — you found it in the game too.` : `${sol} (in the game: ${p.san}).`, 'explain'));
  }
  return ev;
}

/** all chapters of a game (scripts are compiled by the screen; a chapter that cannot be built says why) */
export function buildChapters(G: CinemaGame, M: Moment[], D: Record<number, Detail>): Chapter[] {
  const mine = M.filter(m => m.side === G.you);
  const worst = [...mine.filter(m => m.kind === 'blunder'), ...mine.filter(m => m.kind === 'mistake')].sort((a, b) => (a.kind === b.kind ? b.prio - a.prio : a.kind === 'blunder' ? -1 : 1))[0] || null;
  const miss = mine.filter(m => m.kind === 'missed').sort((a, b) => b.prio - a.prio)[0] || null;
  const op = openingScript(G);
  const out: Chapter[] = CHAPTERS.map((c, k) => ({ ...c, n: k + 1, script: null, note: '', skills: [], moments: [] }));
  const set = (id: ChapterId, f: () => { script: Ev[] | null; note?: string; skills?: string[]; moments?: number[] }) => { const c = out.find(x => x.id === id)!; try { Object.assign(c, f()); } catch (e) { c.script = null; c.note = `This chapter could not be built from the stored game (${String((e && e.message) || e).slice(0, 120)}).`; } };
  set('opening', () => ({ script: op.script, skills: ['opening.principles', 'opening.development'] }));
  set('plans', () => ({ script: G.plies.length > op.end ? plansScript(G, op.end) : null, note: G.plies.length > op.end ? '' : 'The game ended during the opening, so there was no middlegame plan to look at.', skills: ['positional.piece_activity', 'positional.weak_squares'] }));
  set('critical', () => ({ script: M.length ? criticalScript(G, M, D) : null, note: M.length ? '' : G.evalOk ? 'The analysis found no single moment that changed this game — a steady game from both sides.' : 'This game has no stored evaluations, so the critical moments cannot be measured. Analyse it again in Blunder Radar to get them.', moments: M.slice(0, 4).map(m => m.ply), skills: [...new Set(M.flatMap(m => (D[m.ply] ? D[m.ply].skills : [])))] }));
  set('blunder', () => ({ script: worst && D[worst.ply] ? blunderScript(G, worst, D[worst.ply]) : null, note: worst ? '' : G.evalOk ? 'No blunder or costly mistake by you in this game, by the analysis’ standard. Well played!' : 'No evaluations are stored for this game, so mistakes cannot be shown honestly.', moments: worst ? [worst.ply] : [], skills: worst && D[worst.ply] ? D[worst.ply].skills : [] }));
  set('missed', () => ({ script: miss && D[miss.ply] ? missedScript(G, miss, D[miss.ply]) : null, note: miss ? '' : G.evalOk ? 'No missed opportunity was found where the analysis is clear: when your opponent went wrong, you did not let a big chance slip.' : 'No evaluations are stored for this game, so missed chances cannot be measured.', moments: miss ? [miss.ply] : [], skills: miss && D[miss.ply] ? D[miss.ply].skills : [] }));
  set('final', () => ({ script: finalScript(G, M), skills: ['endgame.king_activity'] }));
  set('takeaways', () => ({ script: null }));
  return out;
}
/** compile a script and its honesty tags; never throws (the screen shows the error instead) */
export function compileChapter(id: string, script: Ev[]): { C: Compiled | null; tags: Tag[][]; error: string } {
  try { return { C: compile(id, script), tags: tagMap(script), error: '' }; } catch (e) { return { C: null, tags: [], error: String((e && e.message) || e) }; }
}

/* ======================== 6. the timeline ======================== */
export type Segment = { phase: 'o' | 'm' | 'e'; from: number; to: number; label: string };
export function timeline(G: CinemaGame, M: Moment[]): { segments: Segment[]; markers: (Moment & { x: number; label: string })[]; n: number } {
  const P = G.plies; const n = P.length; const segs: Segment[] = []; const NAME = { o: 'Opening', m: 'Middlegame', e: 'Endgame' };
  P.forEach((p, i) => { const last = segs[segs.length - 1]; if (last && last.phase === p.phase) last.to = i + 1; else segs.push({ phase: p.phase, from: i, to: i + 1, label: NAME[p.phase] }); });
  const markers = M.map(m => ({ ...m, x: (m.ply + 0.5) / Math.max(1, n), label: `${G.plies[m.ply].no} ${G.plies[m.ply].san}: ${MK[m.kind].en}` }));
  return { segments: segs, markers, n };
}

/* ======================== 7. the two possible games ======================== */
export type Compare = { row: string; left: string; right: string; note: string }[];
const kingDanger = (B: Board, c: Side) => { const k = B.kingSq(c); if (k < 0) return 0; let n = 0; for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) { const f = (k & 7) + df, r = (k >> 3) + dr; if (f < 0 || f > 7 || r < 0 || r > 7) continue; n += B.attackers(r * 8 + f, other(c) as Side).length; } return n; };
/** both lines from the same real position: LEFT = the game (actual moves), RIGHT = the better move + the Radar engine line */
export function twoGames(G: CinemaGame, m: Moment, d: Detail): { script: Ev[]; tags: Tag[][]; left: string[]; right: string[]; compare: Compare } | null {
  const p = G.plies[m.ply]; if (!d || !d.best || d.best === p.san || m.side !== G.you || !['blunder', 'mistake', 'missed'].includes(m.kind)) return null;
  const left = G.plies.slice(m.ply, m.ply + 6).map(x => x.san);
  const right: string[] = []; { const X = new Board(p.fenBefore); for (const s of d.lineBest.slice(0, 6)) { const mv = X.parse(s); if (!mv) break; right.push(X.san(mv)); X.make(mv); } }
  if (!right.length) return null;
  const base = twoTimelines({ fen: p.fenBefore, left, right, leftTitle: '🎬 What actually happened', rightTitle: '💭 What could have happened', intro: `Move ${p.no} Same position on both boards. LEFT: your game, exactly as it was played. RIGHT: ${d.best} and the Radar engine’s line — a hypothetical game.`, notes: [{ ply: 0, left: `Left: ${p.san} (played).`, right: `Right: ${d.best} (not played).` }], outro: 'Same position, two futures. Only the left board happened.' });
  const script = base.map((e: any) => (e.t === 'scene' ? { ...e, tag: 'g' } : e.t === 'move' ? { ...e, tag: (e.board || 0) === 1 ? 'h' : 'g' } : e)) as Ev[];
  const L = new Board(after(p.fenBefore, left)), R = new Board(after(p.fenBefore, right)); const me = G.you, op = other(me) as Side; const s = sgn(me);
  const mat = (B: Board) => matPts(B, me) - matPts(B, op); const m0 = mat(new Board(p.fenBefore));
  const sgnTxt = (x: number) => (x > 0 ? `+${x}` : `${x}`);
  const qe = (B: Board) => { if (B.isMate()) return B.turn === me ? 'you are checkmated' : 'you give checkmate'; if (B.isStalemate()) return 'stalemate (draw)'; try { return fmtScore(quickEval(B.fen()).cp * s); } catch { return '?'; } };
  const compare: Compare = [
    { row: '⚖️ Material (change, your view)', left: sgnTxt(mat(L) - m0), right: sgnTxt(mat(R) - m0), note: 'Counted 1-3-3-5-9 at the end of each line.' },
    { row: '👑 King safety (enemy attacks next to your king)', left: String(kingDanger(L, me)), right: String(kingDanger(R, me)), note: 'Fewer is safer.' },
    { row: '⚔️ Tactical chances (their pieces you can win / yours they can win)', left: `${hanging(L, op).length} / ${hanging(L, me).length}`, right: `${hanging(R, op).length} / ${hanging(R, me).length}`, note: 'Pieces that are attacked and not defended enough.' },
    { row: '📈 Evaluation (your view)', left: qe(L), right: qe(R), note: 'A quick Radar engine look at each end position — a guide, not the absolute truth.' },
    { row: '🗺️ Strategy (passed pawns · legal moves)', left: `${pawnFacts(L, me).passed.length} · ${mobility(L, me) ?? '—'}`, right: `${pawnFacts(R, me).passed.length} · ${mobility(R, me) ?? '—'}`, note: 'Your passed pawns and how many moves your pieces have.' },
  ];
  return { script, tags: tagMap(script), left, right, compare };
}

/* ======================== 8. your chess takeaways ======================== */
export type Takeaway = { icon: string; title: string; text: string; ply: number | null; evidence: string };
export type Takeaways = { best: Takeaway | null; worst: Takeaway | null; missed: Takeaway | null; strength: Takeaway | null; weakness: Takeaway | null; practise: { skill: string; en: string; why: string; lessons: { id: string; title: string }[] } | null };
export function takeaways(G: CinemaGame, M: Moment[], D: Record<number, Detail>): Takeaways {
  const P = G.plies; const mine = M.filter(m => m.side === G.you); const s = sgn(G.you);
  const top = (ks: MKind[]) => mine.filter(m => ks.includes(m.kind)).sort((a, b) => (ks.indexOf(a.kind) - ks.indexOf(b.kind)) || b.prio - a.prio)[0] || null;
  const tk = (m: Moment | null, icon: string, title: string): Takeaway | null => m ? { icon, title, text: `${P[m.ply].no} ${P[m.ply].san} — ${m.why}`, ply: m.ply, evidence: m.conf && CONF_INFO[m.conf] ? `${CONF_INFO[m.conf].icon} ${CONF_INFO[m.conf].en}` : '' } : null;
  const b = top(['combo', 'strong']); const w = top(['blunder', 'mistake']); const ms = top(['missed']);
  /* one strategic strength, from facts of THIS game (the first that is true) */
  let strength: Takeaway | null = null; const myPlies = P.filter(p => p.side === G.you);
  const castled = myPlies.find(p => p.castle); const opEnd = P.findIndex(p => p.phase !== 'o'); const devB = new Board(P[Math.min(P.length - 1, Math.max(0, (opEnd < 0 ? P.length : opEnd) - 1))].fenAfter);
  const serious = (ph: string) => myPlies.filter(p => p.phase === ph && (p.label === 'mistake' || p.label === 'blunder')).length;
  const opMoves = myPlies.filter(p => p.phase === 'o');
  if (b) strength = { icon: '💪', title: 'Strength', text: b.kind === 'combo' ? 'You saw a forcing sequence and played it to the end.' : 'You answered a real chance or threat with the right move.', ply: b.ply, evidence: `${P[b.ply].no} ${P[b.ply].san}` };
  else if (G.evalOk && opMoves.length >= 5 && !opMoves.some(p => ['inaccuracy', 'mistake', 'blunder'].includes(p.label))) strength = { icon: '💪', title: 'Strength', text: `A clean opening: ${opMoves.length} opening moves without an inaccuracy.`, ply: null, evidence: `labels of your ${opMoves.length} opening moves` };
  else if (castled && P.indexOf(castled) <= 20) strength = { icon: '💪', title: 'Strength', text: `King safety first: you castled early (${castled.no} ${castled.san}).`, ply: castled.i, evidence: 'from the moves of the game' };
  else if (developed(devB, G.you) >= 3) strength = { icon: '💪', title: 'Strength', text: `Good development: ${developed(devB, G.you)} minor pieces out by the end of the opening.`, ply: null, evidence: 'counted on the board' };
  else if (G.evalOk && serious('e') === 0 && myPlies.some(p => p.phase === 'e')) strength = { icon: '💪', title: 'Strength', text: 'No serious mistake in the endgame.', ply: null, evidence: 'labels of your endgame moves' };
  /* one weakness: the phase with the most serious mistakes, named with the kind of the biggest one */
  let weakness: Takeaway | null = null;
  if (G.evalOk) {
    const ph = (['o', 'm', 'e'] as const).map(x => ({ x, n: serious(x), moves: myPlies.filter(p => p.phase === x).length })).sort((a, b) => b.n - a.n)[0];
    const NAME = { o: 'the opening', m: 'the middlegame', e: 'the endgame' };
    if (ph && ph.n > 0) weakness = { icon: '🎯', title: 'To improve', text: `${ph.n} serious mistake${ph.n === 1 ? '' : 's'} in ${NAME[ph.x]} (${ph.moves} of your moves were played there)${w && D[w.ply] && D[w.ply].kind ? `. The biggest one: ${D[w.ply].kind.toLowerCase()}.` : '.'}`, ply: w ? w.ply : null, evidence: 'move labels of this game' };
  }
  /* the lesson to practise next: the skill behind the biggest mistake (or the missed chance) */
  let practise: Takeaways['practise'] = null; const src = w || ms;
  if (src && D[src.ply] && D[src.ply].skills.length) { const sk = D[src.ply].skills[0]; const def = SKILL_BY_ID[sk]; if (def) practise = { skill: sk, en: def.en, why: def.use || def.what, lessons: lessonsForSkill(sk).map(l => ({ id: l.id, title: `${l.icon} ${l.title}` })) }; }
  void s;
  return { best: tk(b, '🌟', 'Your best decision'), worst: tk(w, '💥', 'Your biggest mistake'), missed: tk(ms, '🔍', 'Your most important missed opportunity'), strength, weakness, practise };
}
export { fmtScore, CONF_INFO };
