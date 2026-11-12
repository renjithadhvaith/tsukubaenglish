// @ts-nocheck -- checked by radarSkills.test.ts; strict index-signature style skipped like the other game files
/* 🧪👁️👿📈 Blunder Radar 2.0, Batches 4–6 logic. No React here.
   LAB   : the Candidate Move Laboratory. You name 2–3 candidates, the reply you expect and why you prefer your choice;
           the diagnosis says WHICH thinking step failed: generating candidates, seeing forcing moves, calculating the
           reply, evaluating the result, or comparing. Results are saved (K('lab')) and feed the Learning Index.
   ITD   : the Invisible Threat Detector. A frozen position from YOUR games: tap your loose pieces, then pick the
           opponent's strongest forcing reply. Graded by the same cctl/engine facts the replay uses. Saved in K('itd').
   NEM   : Nemesis builds an adaptive queue from your weakest ACTIVE pattern: due cards, drills from your own games,
           and unfamiliar built-in puzzles of the same shape, plus a spot-check of a "corrected" pattern.
   INDEX : nine measures, each only from recorded results, with n, confidence and evidence. No data → no number.
   CLOCK : the Decision-Making Profile, from real clock data only.
   WEEK  : one habit per week, with a baseline taken when it starts and an honest comparison after 3+ games.
   WINS  : the Winning Position Autopsy list. */
import { Board, uci } from './chess';
import { chances } from './engine';
import { analyseCandidate, weaknesses, type CandResult } from './radarThink';
import { cctl } from './coach';
import { drillPool, PUZZLES, type DrillItem } from './radarTrain';
import { patternStatuses, gameOrder, serious, kindOf, shapeOf, KINDS, type Kind } from './radarMemory';
import { diagnose } from './radarRoots';
import { assessmentTrend } from './radarReflect';
import { SHAPES } from './dangerMap';

const rank: Record<string, number> = { best: 4, good: 3, inaccuracy: 2, mistake: 1, blunder: 0 };
const forcing = (san: string) => /x|\+|#/.test(san || '');

/* ======================== 🧪 the Candidate Move Laboratory ======================== */
export const REASONS = [
  { id: 'attack', en: 'It attacks something' }, { id: 'defend', en: 'It defends / escapes' }, { id: 'develop', en: 'It improves a piece' },
  { id: 'trade', en: 'It trades' }, { id: 'force', en: 'It forces a reply (check/capture)' }, { id: 'onlyone', en: 'I only saw this one' },
];
export type LabStep = { id: 'generation' | 'forcing' | 'calculation' | 'evaluation' | 'comparison'; ok: boolean | null; text: string };
export type LabResult = { at: number; src: string; cands: { san: string; label: string }[]; chosen: number; chosenLabel: string; bestSan: string; bestIn: boolean; expected: string; actualReply: string; steps: LabStep[]; weak: string | null };
/** positions for a session: before your serious mistakes, newest first, no repeats */
export function labPositions(recs: any[], n = 5): { fen: string; src: string; title: string }[] {
  const seen = new Set<string>(); const out: { fen: string; src: string; title: string }[] = [];
  for (const r of recs.filter(serious)) { if (!r.fen) continue; const k = r.fen.split(' ').slice(0, 4).join(' '); if (seen.has(k)) continue; seen.add(k); out.push({ fen: r.fen, src: r.id, title: `${r.gameDate || r.date} · before your ${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}` }); if (out.length >= n) break; }
  return out;
}
/** grade one lab answer. cands = the moves you named (1–3), chosen = index of the one you would play,
    expectedReply = the reply you expect to your choice (uci or ''), reason = your reason id. */
export function gradeLab(fen: string, cands: { m: any }[], chosen: number, expectedReply: string, reason: string, src = 'fresh'): LabResult {
  const res: CandResult[] = cands.map(c => analyseCandidate(fen, c.m));
  const my = res[chosen]; const B = new Board(fen);
  /* the engine's own choice in this position */
  const all = B.moves().map(m => ({ m, r: null as any })); let best: CandResult | null = null;
  const bestOf = res.slice().sort((a, b) => rank[b.rev.label] - rank[a.rev.label])[0];
  best = bestOf && bestOf.rev.label === 'best' ? bestOf : (() => { const r = analyseCandidate(fen, (my.rev.best || res[0].m)); return my.rev.best ? r : bestOf; })();
  const bestSan = my.rev.bestSan || best.san; const bestIn = res.some(c => c.san === bestSan);
  const steps: LabStep[] = [];
  /* 1 generating candidates: was the engine's move among yours? */
  steps.push({ id: 'generation', ok: bestIn, text: bestIn ? `Your list contained the engine’s choice (${bestSan}).` : `The engine’s choice ${bestSan} was not among your candidates. Generating candidates is the step to train.` });
  /* 2 forcing moves: if the best move is forcing and none of yours was */
  const anyForcing = res.some(c => forcing(c.san));
  steps.push(forcing(bestSan) && !bestIn ? { id: 'forcing', ok: anyForcing, text: anyForcing ? 'You did look at forcing moves.' : `${bestSan} is a forcing move (check or capture). Scan checks and captures FIRST when you collect candidates.` } : { id: 'forcing', ok: null, text: forcing(bestSan) ? 'The forcing move was on your list.' : 'The best move here is quiet, so this step is not tested by this position.' });
  /* 3 calculating: the reply you expected against the engine's real reply to your choice */
  const actualReply = my.rev.replySan || ''; let expSan = '';
  if (expectedReply) { try { const A = new Board(fen); A.make(my.m); const em = A.moves().find(x => uci(x) === expectedReply); expSan = em ? A.san(em) : ''; } catch { /* */ } }
  const calcTested = !!actualReply && rank[my.rev.label] <= 2;
  steps.push({ id: 'calculation', ok: calcTested ? expSan === actualReply : null, text: !actualReply ? 'No forced reply to calculate here.' : !calcTested ? `Their best reply is ${actualReply}; your move holds against it.` : expSan === actualReply ? `Right: ${actualReply} is exactly the reply that punishes it — you saw it and still chose the move, so the EVALUATION of the end position is the step to train.` : `You expected ${expSan || 'something else'}, but the real problem is ${actualReply}. Calculating the opponent’s best reply is the step to train.` });
  /* 4 evaluating: you saw the right reply but still chose the move */
  steps.push({ id: 'evaluation', ok: calcTested && expSan === actualReply ? false : my.rev.label === 'best' || my.rev.label === 'good' ? true : null, text: calcTested && expSan === actualReply ? 'You calculated correctly but judged the result as acceptable; it was not.' : my.rev.label === 'best' || my.rev.label === 'good' ? 'Your judgement of the chosen move was sound.' : 'Not separable from calculation in this position.' });
  /* 5 comparing: a better move sat on your own list */
  const betterOwn = res.find((c, i) => i !== chosen && rank[c.rev.label] > rank[my.rev.label] + (rank[my.rev.label] <= 1 ? 0 : 1));
  steps.push({ id: 'comparison', ok: cands.length < 2 ? null : !betterOwn, text: cands.length < 2 ? 'Only one candidate was named, so comparing was never possible. Always find a second.' : betterOwn ? `Your own candidate ${betterOwn.san} was better than the one you chose (${my.san}). You generated the right move and then compared wrongly.` : 'You chose the best of your own candidates.' });
  const fails = steps.filter(s => s.ok === false).map(s => s.id);
  const weak = fails.includes('comparison') ? 'comparison' : fails.includes('evaluation') ? 'evaluation' : fails.includes('calculation') ? 'calculation' : fails.includes('forcing') ? 'forcing' : fails.includes('generation') ? 'generation' : null;
  return { at: Date.now(), src, cands: res.map(c => ({ san: c.san, label: c.rev.label })), chosen, chosenLabel: my.rev.label, bestSan, bestIn, expected: expSan, actualReply, steps, weak };
}

/* ======================== 👁️ the Invisible Threat Detector ======================== */
export type ITD = { fen: string; src: string; title: string; level: number; loose: number[]; replies: { san: string; ok: boolean }[]; replyWhy: string };
/** one exercise from a position of your own game. level grows with the number of things to find. */
export function threatExercise(fen: string, src: string, title: string): ITD | null {
  try {
    const W = weaknesses(fen, 'me'); const loose = [...new Set([...W.hanging, ...W.loose])];
    const T = cctl(fen); // cctl lists THEIR checks, captures and threats against the mover — exactly what must be seen
    const B0 = new Board(fen); B0.makeNull(); const legalSan = new Set(B0.moves().map(m => B0.san(m)));
    const strongest = [...T.captures.map(c => ({ san: c.san, worth: c.gain })), ...T.checks.map(c => ({ san: c.san, worth: 250 })), ...T.threats.map(t => ({ san: t.san || '', worth: t.worth }))].filter(x => x.san && legalSan.has(x.san));
    if (!strongest.length && !loose.length) return null;
    strongest.sort((a, b) => b.worth - a.worth); const right = strongest[0];
    const legal = [...legalSan];
    const wrong = legal.filter(s => s !== (right && right.san) && !strongest.slice(0, 1).some(x => x.san === s)).sort(() => 0.5 - Math.random()).slice(0, 3);
    const replies = right ? [{ san: right.san, ok: true }, ...wrong.map(s => ({ san: s, ok: false }))].sort(() => 0.5 - Math.random()) : [];
    const level = Math.min(3, 1 + (loose.length > 1 ? 1 : 0) + (strongest.length > 2 ? 1 : 0));
    return { fen, src, title, level, loose, replies, replyWhy: right ? `If you pass, ${right.san} is their strongest idea${right.worth >= 300 ? ' (it wins material or worse)' : ''}.` : 'No forcing reply: the danger here is only the loose pieces.' };
  } catch { return null; }
}
/** a session: easiest first, from your mistakes (threat/tactic kinds first), then any serious mistake */
export function itdSession(recs: any[], n = 5): ITD[] {
  const S = recs.filter(serious); const pri = S.filter(r => ['threats', 'blind', 'hanging'].includes(kindOf(r)));
  const out: ITD[] = []; const seen = new Set<string>();
  for (const r of [...pri, ...S]) { if (out.length >= n) break; if (!r.fen || seen.has(r.fen)) continue; seen.add(r.fen);
    const e = threatExercise(r.fen, r.id, `${r.gameDate || r.date} · before ${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`); if (e) out.push(e); }
  return out.sort((a, b) => a.level - b.level);
}
export const gradeTaps = (truth: number[], taps: number[]) => ({ ok: truth.length === taps.length && truth.every(s => taps.includes(s)), missed: truth.filter(s => !taps.includes(s)), wrong: taps.filter(s => !truth.includes(s)) });

/* ======================== 👿 Nemesis ======================== */
export type NemItem = { kind: 'drill'; it: DrillItem; why: string; check?: boolean };
/** the queue: weakest ACTIVE shape (own + unfamiliar built-ins), plus one spot-check of a corrected pattern */
export function nemesisQueue(recs: any[], log: any[]): { target: string | null; items: NemItem[]; note: string } {
  const st = patternStatuses(recs, gameOrder(log, recs));
  const active = st.find(s => (s.status === 'active' || s.status === 'returned') && SHAPES[s.key.split('|')[0]]);
  const corrected = st.find(s => s.status === 'corrected' && SHAPES[s.key.split('|')[0]]);
  const items: NemItem[] = [];
  if (active) { const sh = active.key.split('|')[0];
    drillPool(recs, sh, 3).forEach(it => items.push({ kind: 'drill', it, why: it.own ? 'From your own game.' : 'Unfamiliar position, same shape.' }));
    PUZZLES.filter(p => p.shape === sh).slice(0, 2).forEach(p => { if (!items.some(x => x.it.fen === p.fen)) items.push({ kind: 'drill', it: { ...p, own: false }, why: 'Unfamiliar position, same shape.' }); });
  }
  if (corrected) { const sh = corrected.key.split('|')[0]; const it = drillPool(recs, sh, 1)[0]; if (it) items.push({ kind: 'drill', it, why: 'Spot check: this pattern looked corrected. Is it still?', check: true }); }
  return { target: active ? active.key : null, items, note: active ? `Target: ${SHAPES[active.key.split('|')[0]].icon} ${SHAPES[active.key.split('|')[0]].name} — ${active.text}` : 'No active recurring pattern: Nemesis has nothing to target. Good — train the due cards instead.' };
}
/** adapt: one more unfamiliar puzzle of the same shape after a failure */
export function nemesisMore(shape: string, used: string[]): NemItem | null {
  const p = PUZZLES.find(x => x.shape === shape && !used.includes(x.fen));
  return p ? { kind: 'drill', it: { ...p, own: false }, why: 'One more: you missed this shape just now.' } : null;
}

/* ======================== 📈 the Learning Index ======================== */
export type Measure = { id: string; icon: string; name: string; score: number | null; n: number; conf: 'none' | 'low' | 'medium' | 'high'; evidence: string; delta: number | null; next: string };
const confOfN = (n: number, lo: number, hi: number): Measure['conf'] => (n <= 0 ? 'none' : n < lo ? 'low' : n < hi ? 'medium' : 'high');
const pc = (a: number, b: number) => (b ? Math.round(100 * a / b) : null);
const halves = (xs: number[]) => { if (xs.length < 6) return null; const h = Math.floor(xs.length / 2); const m = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length; return Math.round(100 * (m(xs.slice(h)) - m(xs.slice(0, h)))) / 1; };
/** the nine measures. stores: { recs, log, deck, lab, itd, mirror, archive } straight from storage. */
export function learningIndex(S: { recs: any[]; log: any[]; deck: any[]; lab: LabResult[]; itd: any[]; mirror: any[]; archive: any[] }): Measure[] {
  const M: Measure[] = []; const order = gameOrder(S.log, S.recs); const Sr = S.recs.filter(serious);
  const perGame = (f: (r: any) => boolean) => order.map(g => Sr.filter(r => r.gid === g && f(r)).length);
  const rateScore = (xs: number[]) => (xs.length ? Math.max(0, Math.round(100 - 35 * xs.reduce((a, b) => a + b, 0) / xs.length)) : null);
  /* 1 threat recognition — ITD reply answers + the share of games without a missed-threat mistake */
  { const t = S.itd.filter(x => x.reply !== undefined); const okN = t.filter(x => x.reply).length; const games = perGame(r => ['threats', 'blind', 'hanging', 'king'].includes(kindOf(r)));
    const n = t.length + (games.length >= 6 ? games.length : 0);
    const parts = [t.length ? pc(okN, t.length) : null, games.length >= 6 ? rateScore(games) : null].filter(x => x !== null) as number[];
    M.push({ id: 'threat', icon: '⚠️', name: 'Threat recognition', score: parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : null, n, conf: confOfN(n, 8, 20), evidence: `${t.length} detector answers (${okN} right); ${games.length} games`, delta: halves(games.map(x => -x)), next: 'Run 👁️ Threat Detector sessions; use the CCT-L pause in replays.' }); }
  /* 2 tactical pattern recognition — ITD loose-piece taps */
  { const t = S.itd.filter(x => x.taps !== undefined); const okN = t.filter(x => x.taps).length;
    M.push({ id: 'tactic', icon: '🧩', name: 'Tactical pattern recognition', score: t.length ? pc(okN, t.length) : null, n: t.length, conf: confOfN(t.length, 6, 15), evidence: `${t.length} loose-piece scans (${okN} fully right)`, delta: null, next: '🧩 Shape drills on your weakest shape, 10 minutes a day.' }); }
  /* 3 candidate generation — lab generation+forcing steps */
  { const xs = S.lab.map(l => l.bestIn ? 1 : 0);
    M.push({ id: 'cands', icon: '⚖️', name: 'Candidate move generation', score: xs.length ? pc(xs.filter(Boolean).length, xs.length) : null, n: xs.length, conf: confOfN(xs.length, 4, 10), evidence: `${xs.length} lab positions; engine’s move on your list ${xs.filter(Boolean).length}×`, delta: halves(xs.map(x => x * 1)), next: '🧪 Candidate Lab: always name two candidates, forcing moves first.' }); }
  /* 4 calculation accuracy — lab calculation step */
  { const t = S.lab.flatMap(l => l.steps.filter(s => s.id === 'calculation' && s.ok !== null).map(s => s.ok ? 1 : 0));
    M.push({ id: 'calc', icon: '🧮', name: 'Calculation accuracy', score: t.length ? pc(t.filter(Boolean).length, t.length) : null, n: t.length, conf: confOfN(t.length, 4, 10), evidence: `${t.length} calculated replies in the lab`, delta: null, next: 'Before a forcing move: name their best reply out loud.' }); }
  /* 5 positional judgement — positional serious mistakes per game */
  { const xs = perGame(r => ['positional', 'exchange', 'passive', 'premature', 'opening', 'endgame'].includes(kindOf(r)));
    M.push({ id: 'pos', icon: '🧭', name: 'Positional judgement', score: xs.length >= 6 ? rateScore(xs) : null, n: xs.length, conf: confOfN(xs.length >= 6 ? xs.length : 0, 8, 20), evidence: `${xs.length} analysed games`, delta: halves(xs.map(x => -x)), next: 'Engine judgements, not proofs: fix tactics first.' }); }
  /* 6 decisions under time pressure — mistakes with clock context */
  { const clk = Sr.filter(r => r.hasClock); const tt = clk.filter(r => (r.hctx || []).includes('time') || r.timeTrouble).length;
    M.push({ id: 'time', icon: '⏱️', name: 'Decisions under time pressure', score: clk.length >= 5 ? Math.max(0, 100 - Math.round(100 * tt / clk.length)) : null, n: clk.length, conf: confOfN(clk.length >= 5 ? clk.length : 0, 8, 20), evidence: clk.length ? `${clk.length} mistakes with clock data, ${tt} in time trouble` : 'No clock data yet', delta: null, next: 'Play the opening faster; save the time for critical moments.' }); }
  /* 7 retention — cards that were trained and now sit in a high box */
  { const trained = S.deck.filter(c => (c.reps || 0) >= 2); const kept = trained.filter(c => c.box >= 3).length;
    M.push({ id: 'retain', icon: '🔁', name: 'Retention of previous lessons', score: trained.length ? pc(kept, trained.length) : null, n: trained.length, conf: confOfN(trained.length, 5, 12), evidence: `${trained.length} cards trained 2+ times; ${kept} now in box 3–5`, delta: null, next: 'Clear the due cards every day or two.' }); }
  /* 8 transfer — shapes you solve in training but still miss in games */
  { const strong = new Set(S.deck.filter(c => c.box >= 3).map(c => c.id)); let tested = 0, failed = 0;
    if (strong.size) Sr.slice(0, 40).forEach(r => { const sh = shapeOf(r); if (sh === 'none') return; const same = S.recs.filter(h => shapeOf(h) === sh && h.fen && strong.has(h.fen.split(' ').slice(0, 4).join(' '))); if (same.length) { tested++; failed++; } });
    const okShapes = [...strong].length;
    M.push({ id: 'transfer', icon: '🔀', name: 'Transfer to real games', score: tested ? Math.max(0, 100 - pc(failed, Math.max(tested, 3))!) : null, n: tested, conf: confOfN(tested, 3, 8), evidence: tested ? `${tested} game mistakes in shapes you already master in training (${okShapes} mastered cards)` : 'Needs mastered cards AND new games', delta: null, next: 'The knowledge is there; the habit is not. Use the checklist on every move of your next 3 games.' }); }
  /* 9 self-assessment — the Mirror trend */
  { const T = assessmentTrend(S.mirror);
    M.push({ id: 'self', icon: '🪞', name: 'Self-assessment accuracy', score: T.enough ? T.recent : null, n: T.n, conf: confOfN(T.enough ? T.n : 0, 4, 8), evidence: T.text, delta: T.delta, next: 'Answer the Mirror before every analysis.' }); }
  return M;
}
export const indexHeadline = (M: Measure[]) => { const have = M.filter(m => m.score !== null); if (!have.length) return 'No measurements yet: the Learning Index is built from your lab, detector, deck and game results, not invented.'; const worst = have.slice().sort((a, b) => (a.score as number) - (b.score as number))[0]; return `${have.length} of 9 skills have enough data. Weakest measured skill: ${worst.icon} ${worst.name} (${worst.score}). Next: ${worst.next}`; };

/* ======================== ⏱️ the Decision-Making Profile ======================== */
export function decisionProfile(archive: any[], recs: any[]): { has: boolean; lines: string[]; evidence: string } {
  const games = archive.filter(g => g.clk && g.clk.some((x: any) => x !== null));
  if (games.length < 3) return { has: false, lines: [], evidence: `Clock data in ${games.length} of ${archive.length} analysed games — the profile needs 3. Nothing is invented without it.` };
  const med = (a: number[]) => { const s = a.slice().sort((x, y) => x - y); return s.length ? Math.round(s[Math.floor(s.length / 2)]) : null; };
  const spentBad: number[] = [], spentOk: number[] = []; let fast = 0, mine = 0, long = 0;
  games.forEach(g => { const startB = g.h.FEN && g.h.SetUp === '1' ? g.h.FEN.split(' ')[1] === 'b' : false; const inc = +(String(g.tc).split('+')[1] || 0) || 0;
    const mp: number[] = []; const n = g.san.split(' ').length; for (let i = 0; i < n; i++) if (((i % 2 === 0) !== startB ? 'w' : 'b') === g.you) mp.push(i);
    mp.forEach((i, k) => { const prev = k > 0 ? g.clk[mp[k - 1]] : null; const now = g.clk[i]; if (prev === null || now === null || prev === undefined || now === undefined) return; const sp = Math.max(0, prev + inc - now); mine++;
      const bad = 'MX'.includes(g.lab[i]); (bad ? spentBad : spentOk).push(sp); if (sp < 3) fast++; if (sp >= 60) long++; }); });
  const mb = med(spentBad), mo = med(spentOk);
  const tt = recs.filter(r => r.hasClock && serious(r)); const ttN = tt.filter(r => (r.hctx || []).includes('time') || r.timeTrouble).length;
  const lines = [
    `Typical thinking time: ${mo}s on ordinary moves${mb !== null ? `, ${mb}s on the moves that turned out to be mistakes` : ''}.`,
    mb !== null && mo !== null ? (mb < mo ? 'Your mistakes come on FASTER moves than normal: the blunder check is skipped, not failed.' : 'Your mistakes do not come from moving faster than usual: the calculation itself needs the work.') : '',
    `${pc(fast, mine)}% of your moves were played in under 3 seconds; ${pc(long, mine)}% took a minute or more.`,
    tt.length ? `${ttN} of your ${tt.length} clock-tracked serious mistakes came in time trouble.` : '',
  ].filter(Boolean);
  return { has: true, lines, evidence: `${games.length} games with clocks, ${mine} of your moves timed.` };
}

/* ======================== 🧪 the weekly experiment ======================== */
export type Week = { start: number; kind: Kind; habit: string; baseGames: number; baseRate: number; baseSteps: { ok: number; all: number } };
export function startWeek(kind: Kind, recs: any[], log: any[], steps: { ok: number; all: number }): Week {
  const order = gameOrder(log, recs).slice(-10); const n = Math.max(1, order.length);
  const rel = recs.filter(r => serious(r) && kindOf(r) === kind && order.includes(r.gid)).length;
  return { start: Date.now(), kind, habit: KINDS[kind].rule, baseGames: order.length, baseRate: Math.round(100 * rel / n) / 100, baseSteps: steps };
}
export function weekStatus(w: Week, recs: any[], log: any[], steps: { ok: number; all: number }): { games: number; rate: number | null; used: string; verdict: string; done: boolean } {
  const since = log.filter((l: any) => l.at >= w.start).map((l: any) => l.gid); const games = since.length;
  const rel = recs.filter(r => serious(r) && kindOf(r) === w.kind && since.includes(r.gid)).length;
  const rate = games ? Math.round(100 * rel / games) / 100 : null;
  const dOk = Math.max(0, steps.ok - w.baseSteps.ok), dAll = Math.max(0, steps.all - w.baseSteps.all);
  const used = dAll ? `Checklist this week: ${dOk}/${dAll} steps right in replays.` : 'The checklist was not used in a replay this week (batch games cannot measure it).';
  const days = Math.floor((Date.now() - w.start) / 86400000);
  let verdict: string;
  if (games < 3) verdict = `${games} analysed game${games === 1 ? '' : 's'} since the experiment began (day ${days + 1}). A comparison needs 3; nothing is claimed before that.`;
  else if (rate !== null && rate <= w.baseRate * 0.6) verdict = `“${KINDS[w.kind].short}” fell from ${w.baseRate} to ${rate} per game (${games} games vs ${w.baseGames} before). The games are few, so treat it as a good sign, not proof.`;
  else if (rate !== null && rate >= w.baseRate * 1.3 && rate > 0.3) verdict = `No drop yet: ${rate} per game now against ${w.baseRate} before (${games} games). Keep the habit one more week before changing it.`;
  else verdict = `About the same so far: ${rate} per game now, ${w.baseRate} before (${games} games vs ${w.baseGames}).`;
  return { games, rate, used, verdict, done: days >= 7 && games >= 3 };
}

/* ======================== 🎭 the Winning Position Autopsy ======================== */
export function winsAutopsy(archive: any[]): { id: string; title: string; gdate: string; note: string; worstPly: number }[] {
  const out: any[] = [];
  archive.forEach(g => {
    const win = g.res === (g.you === 'w' ? '1-0' : '0-1'); if (!win) return;
    const startB = g.h.FEN && g.h.SetUp === '1' ? g.h.FEN.split(' ')[1] === 'b' : false; const sgn = g.you === 'w' ? 1 : -1;
    const mp: number[] = []; const n = g.san.split(' ').length; for (let i = 0; i < n; i++) if (((i % 2 === 0) !== startB ? 'w' : 'b') === g.you) mp.push(i);
    const bl = mp.filter(i => g.lab[i] === 'X'); const losing = mp.filter(i => g.ev[i] * sgn <= -300 && g.ev[i + 1] * sgn <= -300);
    if (!bl.length && !losing.length) return;
    const worst = bl[0] ?? losing[0];
    out.push({ id: g.id, title: g.title, gdate: g.gdate, worstPly: worst, note: bl.length ? `${bl.length} blunder${bl.length === 1 ? '' : 's'} of yours in this win${losing.length ? ', and you stood lost for a while' : ''}. The result hid ${bl.length === 1 ? 'it' : 'them'}.` : 'You stood clearly lost in this game and won anyway. Against a stronger player this is a loss.' });
  });
  return out;
}
export { patternStatuses, gameOrder, serious, kindOf, shapeOf, KINDS, SHAPES, diagnose, chances };
