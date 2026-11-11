// @ts-nocheck -- checked by radarBatch.test.ts; strict index-signature style skipped like the other game files
/* 🗂️ Blunder Radar 2.0, Batch 2: analyse many games at once, then one Honest-Coach report across them.
   analyseGame  : every one of MY moves gets the coach's full review (the same reviewMove as the replay). The evaluations
                  of the other positions come from those reviews, so the opponent's moves are judged too (for "gifts you
                  did not punish"). No React and no browser storage here: it also runs inside radarWorker.ts.
   coachReport  : the numbers and the advice. Every sentence comes from a count, and every count says how many games
                  it rests on. Thresholds are written next to each rule. */
import { Board } from './chess';
import { reviewMove, type Review, type Ext } from './coach';
import { chances, labelFor, MATE } from './engine';
import { parsePGN, type Game } from './pgn';
import { phaseOf } from './radarStats';
import { fensOf, openingFacts } from './radarReflect';
import { buildRecords, compactGame, kindOf, confOf, serious, patternKey, patternName, patternStatuses, gameOrder, honestVerdict, labOf, KINDS, CTX_INFO, type Arch, type Kind } from './radarMemory';

/* ======================== one game ======================== */
const tick = () => new Promise(r => setTimeout(r, 0));
const mateCp = (p: any) => (p.mate !== undefined ? Math.sign(p.mate || -1) * (MATE - Math.abs(p.mate) * 2) : p.eval);
/** accuracy 0…100 of a side from white-view evaluations (Lichess formula, the same as the report's panel) */
export function sideAccuracy(evals: number[], plies: number[], color: 'w' | 'b'): number | null {
  const sgn = color === 'w' ? 1 : -1; let s = 0, n = 0;
  for (const i of plies) { if (evals[i] === undefined || evals[i + 1] === undefined) continue; const wb = 50 + 50 * chances(evals[i] * sgn), wa = 50 + 50 * chances(evals[i + 1] * sgn); s += Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, wb - wa)) - 3.1669)); n++; }
  return n ? Math.round(10 * s / n) / 10 : null;
}
export type Done = { gid: string; recs: any[]; arch: Arch; reviews: Record<number, Review>; mine: number };
/** analyse one game. exts: optional outside evaluations per ply (Stockfish, white view) computed by the caller */
export async function analyseGame(pgn: string, you: 'w' | 'b', o: { gid: string; date?: string; exts?: Record<number, Ext>; onMove?: (k: number, n: number) => void; slow?: boolean }): Promise<Done> {
  const game: Game = parsePGN(pgn)[0];
  if (!game || !game.plies.length) throw new Error(game && game.error ? game.error : 'No moves in this game.');
  const fens = fensOf(game); const P = game.plies; const side = (i: number) => fens[i].split(' ')[1] as 'w' | 'b';
  const mine = P.map((_, i) => i).filter(i => side(i) === you);
  const allPgnEvals = P.every(p => p.eval !== undefined || p.mate !== undefined);
  const reviews: Record<number, Review> = {}; const ev: (number | undefined)[] = new Array(fens.length).fill(undefined); let eng = 'radar';
  for (let k = 0; k < mine.length; k++) {
    const i = mine[k]; const p = P[i]; let ext: Ext | undefined = o.exts && o.exts[i];
    if (!ext && allPgnEvals) { const prev = P[i - 1]; ext = { before: prev ? mateCp(prev) : 20, after: mateCp(p), from: 'pgn' }; }
    const r = reviewMove(fens[i], p.move, { spent: p.spent, ext }); reviews[i] = r; if (r.source !== 'radar') eng = r.source;
    const sg = you === 'w' ? 1 : -1; ev[i] = sg * r.bestScore; ev[i + 1] = sg * r.playedScore;
    if (o.onMove) o.onMove(k + 1, mine.length);
    if (o.slow) await tick();
  }
  /* positions that no review covered: the start (when the opponent moves first) and the very end */
  for (let i = 0; i < fens.length; i++) if (ev[i] === undefined) {
    const B = new Board(fens[i]); const sgn = B.turn === 'w' ? 1 : -1;
    if (!B.moves().length) ev[i] = B.inCheck() ? -sgn * MATE : 0;
    else { const prev = i > 0 ? P[i - 1] : null; ev[i] = prev && (prev.eval !== undefined || prev.mate !== undefined) ? mateCp(prev) : i === 0 ? 20 : (ev[i - 1] ?? 0); }
  }
  const evals = ev as number[];
  const labels = P.map((p, i) => (reviews[i] ? reviews[i].label : (() => { const sg = side(i) === 'w' ? 1 : -1; return labelFor(evals[i] * sg, evals[i + 1] * sg, false); })()));
  const phases = fens.slice(0, P.length).map(f => phaseOf(f)[0]).join('');
  const opening = openingFacts(game, fens).name || 'Other';
  const recs = buildRecords(game, you, reviews, o.gid, opening, o.date);
  const arch = compactGame(game, you, o.gid, { evals, labels, phases, eng, opening, acc: sideAccuracy(evals, mine, you), src: 'batch' });
  const keep: Record<number, Review> = {}; recs.forEach(r => { keep[r.ply] = reviews[r.ply]; });
  return { gid: o.gid, recs, arch, reviews: keep, mine: mine.length };
}

/* ======================== the report across games ======================== */
const WT = (r: any) => (r.label === 'blunder' ? 3 : r.label === 'mistake' ? 2 : 1);
const pct = (a: number, b: number) => (b ? Math.round(100 * a / b) : 0);
const r1 = (x: number) => Math.round(x * 10) / 10;
const resultFor = (res: string, you: 'w' | 'b') => (res === '1/2-1/2' ? 'draw' : res === '1-0' ? (you === 'w' ? 'win' : 'loss') : res === '0-1' ? (you === 'b' ? 'win' : 'loss') : '?');
const myPlies = (e: Arch) => { const startB = e.h.FEN && e.h.SetUp === '1' ? e.h.FEN.split(' ')[1] === 'b' : false; const n = e.san ? e.san.split(' ').length : 0; const out: number[] = []; for (let i = 0; i < n; i++) { const s = (i % 2 === 0) !== startB ? 'w' : 'b'; if (s === e.you) out.push(i); } return out; };
const sgnOf = (you: 'w' | 'b') => (you === 'w' ? 1 : -1);
const no = (ply: number, e: Arch) => { const startB = e.h.FEN && e.h.SetUp === '1' ? e.h.FEN.split(' ')[1] === 'b' : false; const k = ply + (startB ? 1 : 0); return `${Math.floor(k / 2) + 1}${k % 2 ? '…' : '.'}`; };
const sanAt = (e: Arch, i: number) => (e.san.split(' ')[i] || '');
const baseClock = (tc: string) => +(String(tc || '').split('+')[0] || 0) || 0;
const fenAt = (e: Arch, ply: number) => { const B = new Board(e.h.FEN && e.h.SetUp === '1' ? e.h.FEN : undefined); const s = e.san.split(' '); for (let i = 0; i < ply && i < s.length; i++) { const m = B.parse(s[i]); if (!m) break; B.make(m); } return B.fen(); };

export type Example = { gid: string; ply: number; title: string; date: string; move: string; label: string; fen: string; best?: string; text: string };
export type Insight = { icon: string; title: string; text: string; evidence: string; tip?: string; tone: 'good' | 'bad' | 'info' };
export type Priority = { kind: Kind; score: number; n: number; games: number; perGame: number; ctx: string[]; conf: string; examples: Example[]; status: string; tips: string[]; think: string[]; rule: string; drill: string };
export type CoachReport = {
  n: number; span: string; wins: number; draws: number; losses: number; byColor: Record<'w' | 'b', { n: number; score: number }>; acc: number | null; accN: number;
  perGame: { blunders: number; mistakes: number; inacc: number }; engine: string; clockGames: number;
  verdict: { text: string; tone: string; evidence: string[] }; priorities: Priority[]; patterns: { name: string; status: string; text: string; games: number }[];
  insights: Insight[]; strengths: Insight[]; trend: { text: string; older: number | null; newer: number | null; enough: boolean };
  phases: { phase: string; moves: number; serious: number; per10: number }[]; openings: { name: string; color: 'w' | 'b'; n: number; score: number; early: number }[];
  focus: { habit: string; why: string } | null; limits: string[];
};
/** the Honest-Coach report for a set of archived games (newest `limit` by game date) and their mistake records */
export function coachReport(archive: Arch[], allRecs: any[], limit = 25): CoachReport | null {
  const games = archive.slice().sort((a, b) => (a.gdate || '').localeCompare(b.gdate || '') || a.at - b.at).slice(-limit);
  if (!games.length) return null;
  const ids = new Set(games.map(g => g.id)); const recs = allRecs.filter(r => ids.has(r.gid)); const S = recs.filter(serious);
  const order = games.map(g => g.id); const n = games.length; const limits: string[] = [];
  /* overview */
  let wins = 0, draws = 0, losses = 0; const byColor = { w: { n: 0, score: 0 }, b: { n: 0, score: 0 } };
  games.forEach(g => { const r = resultFor(g.res, g.you); if (r === 'win') wins++; else if (r === 'draw') draws++; else if (r === 'loss') losses++; byColor[g.you].n++; byColor[g.you].score += r === 'win' ? 1 : r === 'draw' ? 0.5 : 0; });
  const accs = games.map(g => g.acc).filter(x => typeof x === 'number') as number[];
  const cnt = (l: string) => games.reduce((a, g) => { const mp = myPlies(g); return a + mp.filter(i => g.lab[i] === l).length; }, 0);
  const perGame = { blunders: r1(cnt('X') / n), mistakes: r1(cnt('M') / n), inacc: r1(cnt('I') / n) };
  const engs = new Set(games.map(g => g.eng)); const engine = engs.has('radar') ? (engs.size > 1 ? 'mixed: some games by Stockfish or the PGN, the rest by the small Radar engine' : 'the small Radar engine (about 4–5 half-moves deep): trust it for short tactics, not for deep positional verdicts') : engs.has('sf') ? 'Stockfish' : 'the evaluations in the PGN files';
  const clockGames = games.filter(g => g.clk && g.clk.some(x => x !== null)).length;
  const span = `${games[0].gdate} – ${games[n - 1].gdate}`;
  /* priorities: weighted kinds, at least 3 serious cases in at least 2 games */
  const byKind: Record<string, any[]> = {}; S.forEach(r => { (byKind[kindOf(r)] = byKind[kindOf(r)] || []).push(r); });
  const statuses = patternStatuses(recs, order);
  const pri: Priority[] = (Object.keys(byKind) as Kind[]).map(k => {
    const L = byKind[k]; const gs = new Set(L.map(r => r.gid)).size; const K = KINDS[k];
    const ctx: Record<string, number> = {}; L.forEach(r => (r.hctx || []).forEach((c: string) => { ctx[c] = (ctx[c] || 0) + 1; }));
    const ex = L.slice().sort((a, b) => WT(b) - WT(a)).slice(0, 3).map(r => { const g = games.find(x => x.id === r.gid)!; return { gid: r.gid, ply: r.ply, title: g ? g.title : r.gid, date: r.gameDate || r.date, move: `${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`, label: r.label, fen: r.fen, best: r.bestSan, text: r.hev || r.lesson }; });
    const confs = L.map(confOf); const conf = confs.filter(c => c === 'clear').length >= L.length / 2 ? 'clear' : confs.some(c => c === 'clear' || c === 'likely') ? 'likely' : 'possible';
    const pk = statuses.filter(s => s.key.endsWith('|' + k)); const st = pk.find(s => s.status === 'improving') ? 'improving' : pk.find(s => s.status === 'active' || s.status === 'returned') ? 'active' : pk.length ? pk[0].status : 'active';
    return { kind: k, score: L.reduce((a, r) => a + WT(r), 0), n: L.length, games: gs, perGame: r1(L.length / n), ctx: Object.entries(ctx).filter(([, v]) => v >= 2).map(([c, v]) => `${CTX_INFO[c].icon} ${v}× ${CTX_INFO[c].en}`), conf, examples: ex, status: st, tips: K.tips, think: K.think, rule: K.rule, drill: K.drill };
  }).filter(p => p.n >= 3 && p.games >= 2).sort((a, b) => b.score - a.score);
  const priorities = pri.slice(0, 2); // the brief: one or two priorities, never ten
  /* verdict: the frank sentence (same rule as the per-game coach, over these games) */
  const V = honestVerdict(recs, order, Math.min(10, n));
  let verdict = { text: V.text, tone: V.tone, evidence: V.evidence };
  if (priorities[0]) { const p = priorities[0]; const K = KINDS[p.kind]; verdict = { tone: 'warn', evidence: p.examples.map(e => `${e.date} · ${e.move} (${e.label})`), text: `Across ${n} games your most costly habit is “${K.short}”: ${p.n} serious mistake${p.n === 1 ? '' : 's'} in ${p.games} game${p.games === 1 ? '' : 's'} (${pct(p.games, n)}% of your games).${V.kind === p.kind && /This is the [^.]+\./.test(V.text) ? ' ' + (/This is the [^.]+\./.exec(V.text) || [''])[0].replace('This is the', 'In the recent games it was the') : ''} Your immediate priority is ${K.priority}${p.kind !== 'opening' ? ', not learning another opening' : ''}.${/Real progress[^]*$/.test(V.text) ? ' ' + (/Real progress[^]*$/.exec(V.text) || [''])[0] : ''}` }; }
  /* recurring patterns */
  const patterns = statuses.filter(s => s.status !== 'single').slice(0, 6).map(s => ({ name: patternName(s.key), status: s.status, text: s.text, games: s.games }));
  /* phases: serious mistakes per 10 of my moves in each phase */
  const ph: Record<string, { moves: number; serious: number }> = { o: { moves: 0, serious: 0 }, m: { moves: 0, serious: 0 }, e: { moves: 0, serious: 0 } };
  games.forEach(g => myPlies(g).forEach(i => { const c = g.ph[i]; if (!ph[c]) return; ph[c].moves++; }));
  S.forEach(r => { const c = (r.phase || 'm')[0]; if (ph[c]) ph[c].serious++; });
  const PN: Record<string, string> = { o: 'opening', m: 'middlegame', e: 'endgame' };
  const phases = Object.entries(ph).filter(([, v]) => v.moves).map(([k, v]) => ({ phase: PN[k], moves: v.moves, serious: v.serious, per10: r1(10 * v.serious / v.moves) }));
  /* openings */
  const op: Record<string, { name: string; color: 'w' | 'b'; n: number; pts: number; early: number }> = {};
  games.forEach(g => { const k = g.opening + '|' + g.you; const o = op[k] || (op[k] = { name: g.opening, color: g.you, n: 0, pts: 0, early: 0 }); o.n++; const r = resultFor(g.res, g.you); o.pts += r === 'win' ? 1 : r === 'draw' ? 0.5 : 0; o.early += S.filter(x => x.gid === g.id && x.ply < 24).length; });
  const openings = Object.values(op).sort((a, b) => b.n - a.n).map(o => ({ name: o.name, color: o.color, n: o.n, score: pct(o.pts, o.n), early: r1(o.early / o.n) }));
  /* insights */
  const insights: Insight[] = []; const strengths: Insight[] = [];
  /* — conversion and defence (from the evaluations at MY moves) — */
  let winning = 0, converted = 0, losing = 0, saved = 0; const lostWin: Example[] = [];
  games.forEach(g => {
    const mp = myPlies(g); const s = sgnOf(g.you); const at = mp.map(i => g.ev[i] * s); const r = resultFor(g.res, g.you);
    const run = (f: (x: number) => boolean) => at.some((x, k) => f(x) && k + 1 < at.length && f(at[k + 1]));
    if (run(x => x >= 300)) { winning++; if (r === 'win') converted++; else { const k = at.findIndex((x, j) => x >= 300 && j + 1 < at.length && at[j + 1] >= 300); const i = mp[k]; lostWin.push({ gid: g.id, ply: i, title: g.title, date: g.gdate, move: `${no(i, g)} ${sanAt(g, i)}`, label: r, fen: '', text: `You were clearly better here (about +${r1(at[k] / 100)}) and the game ended in a ${r}.` }); } }
    if (run(x => x <= -300)) { losing++; if (r === 'win' || r === 'draw') saved++; }
  });
  if (winning >= 2) { const conv = pct(converted, winning); const I: Insight = { icon: '🏆', title: 'Winning positions', tone: conv >= 80 ? 'good' : 'bad', text: `You reached a clearly winning position (about +3 or more for two moves) in ${winning} game${winning === 1 ? '' : 's'} and won ${converted} of them (${conv}%).`, evidence: lostWin.slice(0, 3).map(e => `${e.date} · ${e.title} · from ${e.move}`).join('; ') || 'all converted', tip: conv < 80 ? 'When you are winning: trade pieces (not pawns), stop attacking with everything, and look for their checks and counter-attacks first. A winning position needs safe moves, not brilliant ones.' : undefined }; (conv >= 80 && winning >= 3 ? strengths : insights).push(I); }
  if (losing >= 2) { const I: Insight = { icon: '🛡️', title: 'Difficult positions', tone: saved ? 'good' : 'info', text: `You were clearly worse (about −3 or more for two moves) in ${losing} game${losing === 1 ? '' : 's'} and still saved ${saved} (won or drew).`, evidence: `${losing} games`, tip: saved ? undefined : 'When you are worse: keep pieces on the board, make the position complicated, and set one trap per move. Resigning early loses half-points.' }; (saved >= 2 ? strengths : insights).push(I); }
  /* — the opponent's gifts you did not take, and your blunders they did not punish — */
  let gifts = 0, taken = 0; const missedGift: Example[] = []; let unpunished = 0; const luck: Example[] = [];
  games.forEach(g => {
    const s = sgnOf(g.you); const mp = new Set(myPlies(g)); const N = g.san.split(' ').length;
    for (let j = 0; j + 1 < N; j++) {
      const before = g.ev[j], after = g.ev[j + 1]; if (before === undefined || after === undefined) continue;
      if (!mp.has(j)) { /* their move j, then my move j+1 */
        const drop = chances(before * -s) - chances(after * -s); if (drop < 0.3 || Math.abs(after - before) < 200) continue; if (!mp.has(j + 1) || g.ev[j + 2] === undefined) continue;
        gifts++; const myDrop = chances(g.ev[j + 1] * s) - chances(g.ev[j + 2] * s); if (myDrop < 0.15) taken++; else missedGift.push({ gid: g.id, ply: j + 1, title: g.title, date: g.gdate, move: `${no(j + 1, g)} ${sanAt(g, j + 1)}`, label: labOf(g.lab[j + 1]), fen: '', text: `After their ${no(j, g)} ${sanAt(g, j)} you could win a lot, but your reply gave much of it back.` });
      } else { /* my move j was a blunder: did they punish it? */
        if (g.lab[j] !== 'X' || g.ev[j + 2] === undefined) continue; const theirDrop = chances(g.ev[j + 1] * -s) - chances(g.ev[j + 2] * -s);
        if (theirDrop >= 0.3) { unpunished++; luck.push({ gid: g.id, ply: j, title: g.title, date: g.gdate, move: `${no(j, g)} ${sanAt(g, j)}`, label: 'blunder', fen: '', text: 'Your blunder was not punished: the opponent missed it.' }); }
      }
    }
  });
  if (gifts >= 2) { const p = pct(taken, gifts); const I: Insight = { icon: '🎁', title: 'Punishing their mistakes', tone: p >= 70 ? 'good' : 'bad', text: `Your opponents made ${gifts} big mistakes. You took the chance ${taken} time${taken === 1 ? '' : 's'} (${p}%).`, evidence: missedGift.slice(0, 3).map(e => `${e.date} · ${e.move}`).join('; ') || 'every one taken', tip: p < 70 ? 'After every opponent move, ask “What did that move leave undefended?” before your own plan. Their mistakes are free points.' : undefined }; (p >= 70 && gifts >= 3 ? strengths : insights).push(I); }
  if (unpunished >= 2) insights.push({ icon: '🍀', title: 'Luck you should not count on', tone: 'bad', text: `${unpunished} of your blunders were not punished because the opponent missed them. Against a stronger player each of them loses.`, evidence: luck.slice(0, 3).map(e => `${e.date} · ${e.move}`).join('; ') });
  /* — wins that hide problems (Part 10, light version) — */
  const hidden = games.filter(g => resultFor(g.res, g.you) === 'win' && (myPlies(g).some(i => g.lab[i] === 'X') || myPlies(g).some(i => g.ev[i] * sgnOf(g.you) <= -300)));
  if (hidden.length) insights.push({ icon: '🎭', title: 'Wins that hide problems', tone: 'info', text: `${hidden.length} of your ${wins} wins contained a blunder of yours or a clearly lost position. Winning a game is not the same as playing it well: study these as seriously as your losses.`, evidence: hidden.slice(0, 4).map(g => `${g.gdate} · ${g.title}`).join('; ') });
  /* — the clock (only from real clock data) — */
  if (clockGames >= 3) {
    let mistakesTT = 0, mistakesFast = 0, mistakesAll = 0, lowClockGames = 0; let flag = 0; const spentBad: number[] = [], spentOk: number[] = [];
    games.forEach(g => {
      if (!g.clk || !g.clk.some(x => x !== null)) return; const base = baseClock(g.tc); const mp = myPlies(g); let low = false;
      if (/time/i.test(g.h.Termination || '') && resultFor(g.res, g.you) === 'loss') flag++;
      mp.forEach((i, k) => { const prev = k > 0 ? g.clk![mp[k - 1]] : base || null; const now = g.clk![i]; if (now === null || now === undefined) return; const inc = +(String(g.tc).split('+')[1] || 0) || 0; const spent = prev !== null && prev !== undefined ? Math.max(0, prev + inc - now) : null;
        const bad = g.lab[i] === 'M' || g.lab[i] === 'X'; const tt = (prev ?? now) < 30 || (base && (prev ?? now) < base * 0.1); if (tt) low = true;
        if (bad) { mistakesAll++; if (tt) mistakesTT++; else if (spent !== null && spent < 3) mistakesFast++; if (spent !== null) spentBad.push(spent); } else if (spent !== null) spentOk.push(spent); });
      if (low) lowClockGames++;
    });
    const med = (a: number[]) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const mb = med(spentBad), mo = med(spentOk);
    if (mistakesAll >= 3) insights.push({ icon: '⏱️', title: 'The clock', tone: mistakesTT + mistakesFast >= mistakesAll / 2 ? 'bad' : 'info', text: `${mistakesAll} mistakes in ${clockGames} games with clock data: ${mistakesTT} with less than 30 s (or 10% of your time) left, ${mistakesFast} played in under 3 s with enough time left.${mb !== null && mo !== null ? ` Typical thinking time: ${mb} s on mistakes, ${mo} s on other moves.` : ''}`, evidence: `${lowClockGames} of ${clockGames} games reached low time${flag ? `; ${flag} lost on time` : ''}`, tip: mistakesFast > mistakesTT ? 'Your fast mistakes happen with time on the clock. In critical moments (checks, captures, threats on the board) take 10 seconds for a blunder check.' : mistakesTT ? 'You make mistakes when the clock is low. Spend less time in the opening (play what you know quickly) so you have time later.' : undefined });
  } else limits.push(clockGames ? `Only ${clockGames} game${clockGames === 1 ? ' has' : 's have'} clock data, so nothing is said about time.` : 'No clock data in these games, so nothing is said about time management.');
  /* — phases — */
  const ok = phases.filter(p => p.moves >= 40);
  if (ok.length >= 2) { const w = ok.slice().sort((a, b) => b.per10 - a.per10); if (w[0].per10 >= 2 * Math.max(0.1, w[w.length - 1].per10) && w[0].serious >= 3) insights.push({ icon: '🧩', title: 'Where it goes wrong', tone: 'bad', text: `${w[0].per10} serious mistakes per 10 moves in the ${w[0].phase}, against ${w[w.length - 1].per10} in the ${w[w.length - 1].phase}.`, evidence: ok.map(p => `${p.phase}: ${p.serious} in ${p.moves} moves`).join('; '), tip: w[0].phase === 'endgame' ? KINDS.endgame.tips[0] : w[0].phase === 'opening' ? KINDS.opening.tips[0] : 'The middlegame is where tactics live: run checks, captures, threats on every move there.' });
    const b = w[w.length - 1]; if (b.moves >= 60 && b.per10 <= 0.3) strengths.push({ icon: '✅', title: `Solid ${b.phase}`, tone: 'good', text: `Only ${b.serious} serious mistake${b.serious === 1 ? '' : 's'} in ${b.moves} ${b.phase} moves.`, evidence: `${b.moves} moves` }); }
  /* — openings — */
  const worst = openings.filter(o => o.n >= 3).sort((a, b) => a.score - b.score)[0]; const best = openings.filter(o => o.n >= 3).sort((a, b) => b.score - a.score)[0];
  if (worst && worst.score <= 35) insights.push({ icon: '📖', title: 'A weak opening', tone: 'bad', text: `${worst.name} with ${worst.color === 'w' ? 'White' : 'Black'}: ${worst.n} games, ${worst.score}% score, ${worst.early} serious mistakes per game before move 12.`, evidence: `${worst.n} games`, tip: worst.early >= 0.7 ? 'The early mistakes are the problem here: learn the first 8 moves of this line with their reasons in 📖 Openings.' : 'The opening itself goes fine; the games are lost later. Do not spend time on new theory for it.' });
  if (best && best !== worst && best.score >= 65) strengths.push({ icon: '📖', title: 'Your best opening', tone: 'good', text: `${best.name} with ${best.color === 'w' ? 'White' : 'Black'}: ${best.score}% in ${best.n} games.`, evidence: `${best.n} games` });
  /* — colours — */
  if (byColor.w.n >= 4 && byColor.b.n >= 4) { const sw = pct(byColor.w.score, byColor.w.n), sb = pct(byColor.b.score, byColor.b.n); if (Math.abs(sw - sb) >= 25) insights.push({ icon: '⚖️', title: 'White and Black', tone: 'info', text: `You score ${sw}% with White and ${sb}% with Black.`, evidence: `${byColor.w.n} White games, ${byColor.b.n} Black games`, tip: `Your ${sw < sb ? 'White' : 'Black'} games need the attention: look at your opening and first plan with that colour.` }); }
  /* — piece most often lost — */
  const lostP: Record<string, number> = {}; S.filter(r => ['hanging', 'blind', 'threats', 'miscalc'].includes(kindOf(r)) && r.piece && r.piece !== 'king' && /x/.test(r.replySan || '') && !/mate|check/.test(r.motif || '')).forEach(r => { lostP[r.piece] = (lostP[r.piece] || 0) + 1; });
  const lp = Object.entries(lostP).sort((a, b) => b[1] - a[1])[0];
  if (lp && lp[1] >= 3) insights.push({ icon: '♞', title: 'The piece you lose most', tone: 'bad', text: `Your ${lp[0]} was the piece in danger in ${lp[1]} serious mistakes.`, evidence: `${lp[1]} of ${S.length} serious mistakes`, tip: lp[0] === 'queen' ? 'Before every queen move, check every square the enemy can attack it from. Do not bring the queen out early.' : lp[0] === 'knight' ? 'Knights near the edge or in the enemy half are easy targets: check pawn attacks before you jump in.' : lp[0] === 'bishop' ? 'Check pawn moves that trap or attack your bishop (…a6, …b5, …h6, …g5).' : `Before each move, look at your ${lp[0]}s first: are they defended?` });
  /* — the patterns as insights — */
  statuses.filter(s => s.status === 'improving' || s.status === 'corrected').slice(0, 2).forEach(s => strengths.push({ icon: '📈', title: 'Getting better', tone: 'good', text: `${patternName(s.key)} — ${s.text}`, evidence: `${s.games} games` }));
  /* strengths from zero counts (only with enough games) */
  if (n >= 10) { const mates = S.filter(r => /mate/.test(r.motif || '') || (r.shape === 'mate' || r.shape === 'backdoor')).length; if (!mates) strengths.push({ icon: '👑', title: 'No mates allowed', tone: 'good', text: `No mating attack or back-rank mate was missed in ${n} games.`, evidence: `${n} games` }); }
  /* trend inside the window */
  let trend = { text: '', older: null as number | null, newer: null as number | null, enough: false };
  if (n >= 10) { const h = Math.floor(n / 2); const o = order.slice(0, h), w = order.slice(h); const c = (gs: string[]) => r1(S.filter(r => gs.includes(r.gid)).length / gs.length); const a = c(o), b = c(w);
    const ch = a ? (b - a) / a : 0; trend = { older: a, newer: b, enough: true, text: Math.abs(ch) < 0.3 || Math.abs(b - a) < 0.5 ? `About the same: ${a} serious mistakes per game in your older ${o.length} games, ${b} in the newer ${w.length}.` : b < a ? `Fewer mistakes: ${a} per game in your older ${o.length} games, ${b} in the newer ${w.length}.` : `More mistakes: ${a} per game in your older ${o.length} games, ${b} in the newer ${w.length}. Look at what changed (time control, opponents, tiredness).` }; }
  else trend.text = `A trend needs at least 10 games (now ${n}).`;
  if (engine.startsWith('the small')) limits.push('Engine: the small Radar engine checked these games. It is reliable for short tactics (loose pieces, forks, mates in two) and weak for deep or positional judgements. Turn on 🐟 Stockfish for stronger verdicts.');
  limits.push('Kinds marked 🧭 are judgements, not proofs. Nothing in this report guesses what you felt or thought.');
  const top = priorities[0]; const focus = top ? { habit: KINDS[top.kind].rule, why: `It targets your biggest habit (${KINDS[top.kind].short}: ${top.n} cases in ${top.games} games).` } : null;
  return { n, span, wins, draws, losses, byColor: { w: { n: byColor.w.n, score: pct(byColor.w.score, byColor.w.n) }, b: { n: byColor.b.n, score: pct(byColor.b.score, byColor.b.n) } }, acc: accs.length ? r1(accs.reduce((a, b) => a + b, 0) / accs.length) : null, accN: accs.length,
    perGame, engine, clockGames, verdict, priorities, patterns, insights, strengths, trend, phases, openings, focus, limits };
}
/** plain-text copy of the report (for notes or a chat) */
export function reportText(R: CoachReport): string {
  const L: string[] = [`🗣️ Honest Coach — ${R.n} games (${R.span})`, `Results: ${R.wins} W · ${R.draws} D · ${R.losses} L${R.acc !== null ? ` · accuracy ${R.acc}%` : ''} · per game: ${R.perGame.blunders} blunders, ${R.perGame.mistakes} mistakes`, '', R.verdict.text, ''];
  R.priorities.forEach((p, i) => { const K = KINDS[p.kind]; L.push(`Priority ${i + 1}: ${K.icon} ${K.en} — ${p.n} cases in ${p.games} games`, `  Rule: ${p.rule}`, ...p.tips.map(t => `  • ${t}`), ''); });
  if (R.insights.length) { L.push('Insights:'); R.insights.forEach(x => L.push(`  ${x.icon} ${x.title}: ${x.text}${x.tip ? ' → ' + x.tip : ''}`)); L.push(''); }
  if (R.strengths.length) { L.push('Going well:'); R.strengths.forEach(x => L.push(`  ${x.icon} ${x.title}: ${x.text}`)); L.push(''); }
  if (R.focus) L.push(`This week: ${R.focus.habit}`);
  L.push('', ...R.limits.map(x => 'ℹ️ ' + x)); return L.join('\n');
}
export { gameOrder, fenAt };
