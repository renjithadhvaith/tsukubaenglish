// @ts-nocheck -- checked by radarRoots.test.ts; strict index-signature style skipped like the other game files
/* 🩺 Blunder Radar 2.0, Batch 3. No React in this file.
   1. diagnose      : LEVEL B, the root cause. Never from the move alone: every hypothesis collects evidence from separate
                      SOURCES (the position, your Mirror answers, the clock, your history, your training, what you told the
                      coach). "High" needs two different sources. When two causes fit equally, the answer is "uncertain".
   2. rootSummary   : the causes across many mistakes (only medium/high diagnoses are counted).
   3. familyTree    : mistakes grouped by the chess concept underneath (fork + discovered attack → "two threats at once").
                      The links are fixed chess definitions, written below, never guessed from the data.
   4. altLines      : the actual game and the alternative universe after the best move, every move legality-checked.
   5. filters       : colour / dates / time control / result, for the batch and for the report. */
import { Board, uci, type Move } from './chess';
import { analyse, MATE } from './engine';
import { cctl } from './coach';
import { complexMove } from './radarThink';
import { SHAPES } from './dangerMap';
import { kindOf, shapeOf, serious, recurring, KINDS, type Kind } from './radarMemory';

/* ======================== 1. root causes ======================== */
export type RootId = 'threat' | 'tunnel' | 'calc' | 'compare' | 'defence' | 'time' | 'pattern' | 'transfer' | 'rushed';
export type Src = 'position' | 'mirror' | 'clock' | 'history' | 'training' | 'you';
export const SRC_ICON: Record<Src, string> = { position: '♟️', mirror: '🪞', clock: '⏱️', history: '📚', training: '🔁', you: '🙋' };
export const ROOTS: Record<RootId, { icon: string; en: string; ja: string; what: string; fix: string }> = {
  threat: { icon: '👁️', en: 'Failed threat recognition', ja: '脅威に気づかない', what: 'The opponent’s threat was not seen at all.', fix: 'Before every move ask: “What does their last move want? What is their best check, capture or attack?”' },
  tunnel: { icon: '🔦', en: 'Tunnel vision', ja: '視野が狭くなる', what: 'Your own plan filled the view; their threat was on the board but not checked.', fix: 'When you have a strong idea, stop once and check THEIR best move before you play yours.' },
  calc: { icon: '🧮', en: 'Incorrect calculation', ja: '読み違い', what: 'A forcing line was calculated, but a reply or the final position was misjudged.', fix: 'Calculate to a quiet position, count the material at the end, and check every check and capture for them on the way.' },
  compare: { icon: '⚖️', en: 'No comparison of candidates', ja: '候補手を比べない', what: 'The first idea was played; a better move was never compared with it.', fix: 'Find two candidates before you choose, forcing moves first.' },
  defence: { icon: '🛡️', en: 'Weak defensive thinking', ja: '守りの考えが弱い', what: 'In a difficult position the defence collapsed instead of making things hard for the opponent.', fix: 'When worse: find their threat, then the move that makes their life hardest — not the one that hopes.' },
  time: { icon: '⏰', en: 'Time pressure', ja: '時間切迫', what: 'The mistake came with very little time on the clock.', fix: 'Play the opening faster, and use your time on the critical positions, not the simple ones.' },
  pattern: { icon: '🧩', en: 'Pattern not recognised', ja: '形を知らない', what: 'The same tactical shape has beaten you before: it is not yet a pattern you see at a glance.', fix: 'Drill this exact shape daily for a week (🧩 Shape drills), 10 minutes.' },
  transfer: { icon: '🔀', en: 'Known in training, missed in games', ja: '練習ではできる', what: 'You solve this shape in training, but you do not look for it in real games.', fix: 'Your knowledge is fine; the habit is missing. Use the Radar checklist on EVERY move of your next 3 games.' },
  rushed: { icon: '💨', en: 'Rushed decision', ja: '急いだ判断', what: 'Played very fast although there was time to check.', fix: 'Before a capture or check, or when something is attacked, take 10 seconds for a blunder check.' },
};
export type Ev = { src: Src; text: string; w: number };
export type Hyp = { id: RootId; score: number; conf: 'low' | 'medium' | 'high'; for: Ev[]; against: Ev[] };
export type Diagnosis = { hyps: Hyp[]; top: Hyp | null; uncertain: boolean; text: string; sources: Src[] };
type Ctx = { reflection?: any; history?: any[]; deck?: any[]; fen?: string };
const near = (a: number | null | undefined, b: number, d = 2) => a !== null && a !== undefined && Math.abs(a - b) <= d;
/** the root-cause diagnosis of one mistake record */
export function diagnose(r: any, c: Ctx = {}): Diagnosis {
  const H: Record<string, Hyp> = {}; const add = (id: RootId, src: Src, text: string, w: number) => { const h = H[id] || (H[id] = { id, score: 0, conf: 'low', for: [], against: [] }); if (w >= 0) h.for.push({ src, text, w }); else h.against.push({ src, text, w }); h.score += w; };
  const k: Kind = kindOf(r); const R = c.reflection && !c.reflection.skipped ? c.reflection : null; const ev = r.hev || '';
  const existing = /already there/.test(ev) || r.cat === 'tunnel'; const forcing = /x|\+|#/.test(r.san || '');
  let aggressive = forcing; if (c.fen || r.fen) { try { const B = new Board(c.fen || r.fen); const m = B.parse(r.san); if (m && complexMove(c.fen || r.fen, m)) aggressive = true; } catch { /* */ } }
  /* --- the position --- */
  if (['threats', 'blind', 'hanging', 'king'].includes(k)) add('threat', 'position', `Their reply ${r.replySan || ''} wins by force: a threat was there to be seen.`.replace('  ', ' '), 2);
  if (existing && aggressive) add('tunnel', 'position', `The threat was on the board before your move, and you played an attacking move (${r.san}).`, 2);
  else if (existing) add('threat', 'position', 'The threat already existed before your move.', 1);
  if (k === 'miscalc') add('calc', 'position', `${r.san} was a forcing move and the reply refuted it.`, 2);
  if (r.kind === 'overrated' && k !== 'miscalc') add('calc', 'position', 'You expected more from your move than it gave.', 1);
  if (['candidates', 'passive', 'exchange', 'positional'].includes(k) || (k === 'blind' && /own chance/.test(ev))) add('compare', 'position', r.bestSan ? `${r.bestSan} was available and clearly better.` : 'A clearly better move was available.', 2);
  if ((r.hctx || []).includes('defend') || r.situation === 'losing') add('defence', 'position', 'You were already worse, and this move made it much worse.', (r.hctx || []).includes('defend') ? 2 : 1);
  /* --- the clock (only real clock data) --- */
  if (r.timeTrouble) add('time', 'clock', `You had ${r.clkLeft !== undefined ? Math.round(r.clkLeft) + ' s' : 'very little time'} left.`, 3);
  else if (r.hasClock && r.clkLeft !== undefined) add('time', 'clock', `You still had ${Math.round(r.clkLeft)} s: not time pressure.`, -3);
  if (r.hasClock && r.spent !== undefined && r.spent < 3 && !r.timeTrouble && ['mistake', 'blunder'].includes(r.label)) add('rushed', 'clock', `Played in ${r.spent} s with ${r.clkLeft !== undefined ? Math.round(r.clkLeft) + ' s' : 'time'} left.`, 2);
  if (r.hasClock && r.spent !== undefined && r.spent >= 30) { add('rushed', 'clock', `You thought ${r.spent} s: not rushed.`, -2); add('calc', 'clock', `You thought ${r.spent} s and still chose it: the calculation went wrong, not the attention.`, 1); }
  /* --- your Mirror answers --- */
  if (R) {
    const p = r.ply;
    if (R.threats === 'no' && ['threats', 'blind', 'hanging', 'king'].includes(k)) add('threat', 'mirror', 'After the game you said you overlooked no threat — you still had not seen it.', 2);
    if ((R.threatPlies || []).some((x: number) => near(x, p, 1))) { add('threat', 'mirror', 'You marked a missed threat here yourself.', 1); add('pattern', 'mirror', 'You saw it after the game, so you can recognise it — the check in the game was missing.', -1); }
    if (R.strategy === 'attack' && existing) add('tunnel', 'mirror', 'Your plan in this game was to attack.', 1);
    if (near(R.confusedPly, p)) { add('calc', 'mirror', 'You marked this position as the one that confused you most.', 1); add('rushed', 'mirror', 'You found the position difficult, so it was not simply played too fast.', -1); }
    if (R.mistakeAns === 'ply' && R.mistakePly === p) add(existing || ['threats', 'blind', 'hanging'].includes(k) ? 'threat' : 'calc', 'mirror', 'You named this move as your biggest mistake: you knew it was wrong after the game.', 0);
  }
  /* --- your history --- */
  const hist = (c.history || []).filter((h: any) => h.gid !== r.gid);
  if (hist.length) {
    const rec = recurring(r, hist);
    if (rec.status === 'repeated' && shapeOf(r) !== 'none') add('pattern', 'history', `The same shape with the same cause in ${rec.games} earlier games.`, 2);
    else if (rec.status === 'repeated') add(k === 'miscalc' ? 'calc' : 'compare', 'history', `The same kind of mistake in ${rec.games} earlier games.`, 1);
    else if (rec.status === 'new' && shapeOf(r) !== 'none' && hist.filter(serious).length >= 10) add('pattern', 'history', 'This shape has not beaten you before in your saved games.', -1);
  }
  /* --- your training (Fix-my-blunders cards with the same shape) --- */
  const sh = shapeOf(r);
  if (sh !== 'none' && c.deck && c.deck.length && c.history) {
    const ids = new Set((c.history || []).filter((h: any) => shapeOf(h) === sh && h.fen).map((h: any) => h.fen.split(' ').slice(0, 4).join(' ')));
    const cards = c.deck.filter((d: any) => ids.has(d.id)); const good = cards.filter((d: any) => d.box >= 3), weak = cards.filter((d: any) => (d.reps || 0) >= 2 && d.box <= 1);
    if (good.length) add('transfer', 'training', `You solved ${good.length} “${SHAPES[sh] ? SHAPES[sh].name : sh}” card${good.length === 1 ? '' : 's'} several times in training.`, 2);
    if (weak.length) add('pattern', 'training', `${weak.length} card${weak.length === 1 ? '' : 's'} with this shape still fail in training.`, 1);
  }
  /* --- what you told the coach --- */
  if (r.rootYou && ROOTS[r.rootYou]) add(r.rootYou, 'you', 'You confirmed this cause.', 3);
  (r.rootNo || []).forEach((id: RootId) => { if (ROOTS[id]) add(id, 'you', 'You said this was not the cause.', -3); });
  /* --- scoring --- */
  const hyps = Object.values(H).filter(h => h.score > 0).map(h => { const srcs = new Set(h.for.map(e => e.src)); const conf: Hyp['conf'] = h.score >= 4 && srcs.size >= 2 ? 'high' : h.score >= 2 ? 'medium' : 'low'; return { ...h, conf }; }).sort((a, b) => b.score - a.score || b.for.length - a.for.length);
  const top = hyps[0] || null; const second = hyps[1];
  const onlyPosition = !!top && top.for.filter(e => e.w > 0).every(e => e.src === 'position'); // the move alone never decides a root cause
  const uncertain = !top || top.conf === 'low' || onlyPosition || (!!second && top.score - second.score <= 1 && !(top.for.some(e => e.src === 'you')));
  const sources = [...new Set(hyps.flatMap(h => h.for.map(e => e.src)))];
  let text: string;
  if (!top) text = 'Not enough evidence for a cause. Answer the Mirror questions or tell the coach what happened.';
  else if (onlyPosition && !(second && top.score - second.score <= 1)) text = `Only the position points to “${ROOTS[top.id].en}”. That is a guess, not a diagnosis: your Mirror answers, the clock or your earlier games would confirm it.`;
  else if (uncertain && second) text = `Uncertain: the evidence fits “${ROOTS[top.id].en}” and “${ROOTS[second.id].en}” about equally.`;
  else if (uncertain) text = `Weak evidence: perhaps “${ROOTS[top.id].en}”, but only one clue points there.`;
  else text = `Most likely: ${ROOTS[top.id].en} (${top.conf} confidence, from ${[...new Set(top.for.map(e => e.src))].length} source${new Set(top.for.map(e => e.src)).size === 1 ? '' : 's'}).${second && second.conf !== 'low' ? ` Also possible: ${ROOTS[second.id].en}.` : ''}`;
  return { hyps, top, uncertain, text, sources };
}
/** causes across many mistakes: only medium/high and not-uncertain diagnoses count */
export function rootSummary(recs: any[], reflections: any[], deck: any[], all: any[]): { id: RootId; n: number; games: number; conf: string }[] {
  const byG = new Map((reflections || []).map((x: any) => [x.gid, x])); const out: Record<string, { n: number; games: Set<string>; high: number }> = {};
  recs.filter(serious).forEach(r => { const D = diagnose(r, { reflection: byG.get(r.gid), history: all, deck }); if (!D.top || D.uncertain) return; const o = out[D.top.id] || (out[D.top.id] = { n: 0, games: new Set(), high: 0 }); o.n++; o.games.add(r.gid); if (D.top.conf === 'high') o.high++; });
  return Object.entries(out).map(([id, o]) => ({ id: id as RootId, n: o.n, games: o.games.size, conf: o.high >= o.n / 2 ? 'high' : 'medium' })).sort((a, b) => b.n - a.n);
}
/** change one record (the player's confirmation of a cause). Returns the new list; never drops records. */
export function patchRec(list: any[], id: string, patch: (r: any) => any): any[] { return list.map(r => (r.id === id ? patch({ ...r }) : r)); }
export const confirmRoot = (r: any, id: RootId) => ({ ...r, rootYou: id, rootNo: (r.rootNo || []).filter((x: string) => x !== id) });
export const rejectRoot = (r: any, id: RootId) => ({ ...r, rootYou: r.rootYou === id ? undefined : r.rootYou, rootNo: [...new Set([...(r.rootNo || []), id])] });

/* ======================== 3. the family tree ======================== */
export type ConceptId = 'simul' | 'lines' | 'guard' | 'king' | 'calc' | 'plan';
export const CONCEPTS: Record<ConceptId, { icon: string; en: string; ja: string; principle: string; why: string }> = {
  simul: { icon: '🔱', en: 'Two threats at once', ja: '同時の二つの脅威', principle: 'One move can create TWO threats. A fork, a double attack and a discovered attack are the same idea: you can only answer one of them. After every enemy move, ask: “Does it attack two things?”', why: 'A fork attacks two targets with one piece; a discovered attack makes two threats with two pieces. Same principle: two threats, one answer.' },
  lines: { icon: '📏', en: 'Lines and rays', ja: '線と筋', principle: 'Rooks, bishops and queens work along lines. Two of your pieces on one line (or a piece in front of your king) are a target. Before every move, look along the lines through your king and queen.', why: 'Pins, skewers and x-rays all use one straight line through two of your pieces.' },
  guard: { icon: '🛡️', en: 'Guards and loose pieces', ja: '守りと浮き駒', principle: 'Every piece needs a guard or a safe square. “Loose pieces drop off.” Count attackers and defenders, and remember that one guard cannot defend two things.', why: 'A free piece, a loose piece and an overworked guard are all about who defends what.' },
  king: { icon: '👑', en: 'King safety', ja: 'キングの安全', principle: 'Checks come first. Look at every check the opponent has after your move, keep an escape square (luft), and do not open lines to your own king.', why: 'Mates, back-rank mates, checks that win material and open kings all start with the king.' },
  calc: { icon: '🧮', en: 'Forcing moves and calculation', ja: '強制手と読み', principle: 'A forcing line is finished only when the position is quiet and you have counted the material. Check their replies, not only the one you expect.', why: 'These mistakes came from your own forcing moves, or from missing a forcing move.' },
  plan: { icon: '🧭', en: 'Plans and judgement', ja: '計画と判断', principle: 'Without a tactic on the board: improve your worst piece, keep your structure, trade when it helps you. These are judgements, not forced losses.', why: 'Positional choices, opening and endgame knowledge: no forced loss was found.' },
};
const SHAPE_CONCEPT: Record<string, ConceptId> = { double: 'simul', hidden: 'simul', stuck: 'lines', lined: 'lines', loose: 'guard', free: 'guard', overload: 'guard', mate: 'king', backdoor: 'king', check: 'king', king: 'king', hole: 'plan' };
const KIND_CONCEPT: Record<Kind, ConceptId> = { threats: 'guard', blind: 'calc', hanging: 'guard', miscalc: 'calc', candidates: 'calc', positional: 'plan', premature: 'plan', passive: 'plan', exchange: 'plan', king: 'king', opening: 'plan', endgame: 'plan' };
export const conceptOf = (r: any): ConceptId => { const s = shapeOf(r); return SHAPE_CONCEPT[s] || KIND_CONCEPT[kindOf(r)] || 'plan'; };
const subOf = (r: any): { id: string; name: string } => { const s = shapeOf(r); if (s !== 'none' && SHAPES[s]) return { id: 's:' + s, name: `${SHAPES[s].icon} ${SHAPES[s].name} (${SHAPES[s].real})` }; const k = kindOf(r); return { id: 'k:' + k, name: `${KINDS[k].icon} ${KINDS[k].en}` }; };
const leafOf = (r: any): string => (r.motif && r.motif !== 'none' ? r.motif : KINDS[kindOf(r)].short);
export type Leaf = { name: string; recs: any[]; games: number };
export type Sub = { id: string; name: string; n: number; games: number; leaves: Leaf[] };
export type Node = { id: ConceptId; n: number; games: number; subs: Sub[]; underlying: boolean; text: string };
/** concept → shape (or kind) → motif → your cases. Only serious mistakes. */
export function familyTree(recs: any[]): Node[] {
  const S = recs.filter(serious); const out: Node[] = [];
  (Object.keys(CONCEPTS) as ConceptId[]).forEach(cid => {
    const L = S.filter(r => conceptOf(r) === cid); if (!L.length) return;
    const subs = new Map<string, { name: string; recs: any[] }>(); L.forEach(r => { const s = subOf(r); (subs.get(s.id) || subs.set(s.id, { name: s.name, recs: [] }).get(s.id)!).recs.push(r); });
    const SS: Sub[] = [...subs.entries()].map(([id, v]) => { const lv = new Map<string, any[]>(); v.recs.forEach(r => { const n = leafOf(r); (lv.get(n) || lv.set(n, []).get(n)!).push(r); });
      return { id, name: v.name, n: v.recs.length, games: new Set(v.recs.map(r => r.gid)).size, leaves: [...lv.entries()].map(([name, rs]) => ({ name, recs: rs, games: new Set(rs.map(r => r.gid)).size })).sort((a, b) => b.recs.length - a.recs.length) };
    }).sort((a, b) => b.n - a.n);
    const games = new Set(L.map(r => r.gid)).size; const varied = SS.filter(s => s.games >= 1).length >= 2 || SS.some(s => s.leaves.length >= 2);
    /* "underlying weakness" only when it is defensible: the same concept in 3+ games AND in 2+ different forms */
    const underlying = cid !== 'plan' && games >= 3 && varied;
    const text = underlying ? `Underlying weakness: ${CONCEPTS[cid].en.toLowerCase()}. It shows up in ${SS.length > 1 ? SS.length + ' different shapes' : SS[0].leaves.length + ' different forms'} across ${games} games — learn the principle, not each case.` : games >= 2 ? `${L.length} cases in ${games} games, mostly one form. Practise that form first.` : 'One game only: not a weakness yet.';
    out.push({ id: cid, n: L.length, games, subs: SS, underlying, text });
  });
  return out.sort((a, b) => Number(b.underlying) - Number(a.underlying) || b.games - a.games || b.n - a.n);
}

/* ======================== 4. the alternative universe ======================== */
export type Step = { fen: string; san: string; mv: Move | null };
export type Lines = { actual: Step[]; alt: Step[]; evalActual: number | null; evalAlt: number | null; at: number; note: string };
/** play a list of SAN or UCI moves from fen, stopping at the first illegal one */
export function playLine(fen: string, moves: string[], max = 10): Step[] {
  const B = new Board(fen); const out: Step[] = [{ fen: B.fen(), san: '', mv: null }];
  for (const s of moves.slice(0, max)) { const m = B.parse(s) || B.moves().find(x => uci(x) === s); if (!m) break; const san = B.san(m); B.make(m); out.push({ fen: B.fen(), san, mv: m }); }
  return out;
}
/** your view (centipawns) of a position from the engine; null when it cannot say */
export function myEval(fen: string, me: 'w' | 'b', ms = 300): number | null {
  const B = new Board(fen); if (!B.moves().length) return B.inCheck() ? (B.turn === me ? -MATE : MATE) : 0;
  const r = analyse(fen, { maxDepth: 4, ms, nodes: 80000 }); return B.turn === me ? r.score : -r.score;
}
/** A = the game after the mistake (the real moves), B = the best move and the engine's line. Legal moves only. */
export function altLines(fenBefore: string, played: string, nextMoves: string[], best?: string, plies = 8): Lines {
  const me = new Board(fenBefore).turn as 'w' | 'b';
  const actual = playLine(fenBefore, [played, ...nextMoves], plies);
  let bestMv = best; if (!bestMv) { const r = analyse(fenBefore, { maxDepth: 5, ms: 450 }); bestMv = r.best ? uci(r.best) : ''; }
  let alt = playLine(fenBefore, bestMv ? [bestMv] : [], 1);
  /* extend the engine line a few moves at a time, so every move is the engine's real choice in that position */
  for (let guard = 0; alt.length - 1 < plies && guard < plies; guard++) {
    const last = alt[alt.length - 1]; const B = new Board(last.fen); if (!B.moves().length) break;
    const r = analyse(last.fen, { maxDepth: 4, ms: 220, nodes: 60000 }); if (!r.pv.length) break;
    const more = playLine(last.fen, r.pv.slice(0, 2), 2); if (more.length < 2) break; alt = alt.concat(more.slice(1));
  }
  alt = alt.slice(0, plies + 1);
  const n = Math.min(actual.length, alt.length) - 1; // compare both universes after the SAME number of half-moves
  const evalActual = n >= 1 ? myEval(actual[n].fen, me) : null; const evalAlt = n >= 1 ? myEval(alt[n].fen, me) : null;
  const note = actual.length < alt.length ? `The real game ends ${actual.length - 1} half-move${actual.length === 2 ? '' : 's'} after this point; universe B goes on for ${alt.length - 1}.` : `${n} half-moves in each universe.`;
  return { actual, alt, evalActual, evalAlt, at: n, note };
}

export { speedOf, passes, archivePasses, filterText, SPEEDS, type Speed, type Filter } from './radarFilter';
export { cctl, KINDS };
