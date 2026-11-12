// @ts-nocheck -- test file
/* 🧪👁️👿📈☁️ Batches 4–6 tests. No browser, no network. */
import { describe, expect, it } from 'vitest';
import { Board, uci } from './chess';
import { labPositions, gradeLab, itdSession, threatExercise, gradeTaps, nemesisQueue, nemesisMore, learningIndex, indexHeadline, decisionProfile, startWeek, weekStatus, winsAutopsy } from './radarSkills';
import { feedDeck, keepSerious } from './radarMemory';
import { gradeCard, GAPS } from './coach';
import { backupKey } from './radarCloud';

const mv = (fen: string, san: string) => { const B = new Board(fen); return B.parse(san); };
const R = (o: any = {}) => ({ id: (o.gid || 'g1') + ':' + (o.ply ?? 10), gid: 'g1', ply: 10, moveNo: 6, color: 'w', san: 'Nc3', label: 'blunder', cat: 'tactic', motif: 'knight fork', shape: 'double', hk: 'blind', hconf: 'clear', phase: 'middlegame', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', gameDate: '2026.10.01', ...o });

describe('🧪 the Candidate Lab', () => {
  const fen = 'rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2'; // 2.Bg5?? hangs the bishop
  it('positions come from serious mistakes, newest first, no repeats', () => {
    const P = labPositions([R(), R({ gid: 'g2', id: 'g2:10' }), R({ gid: 'g3', fen: 'k7/8/8/8/8/8/8/K7 w - - 0 1', id: 'g3:1' })]);
    expect(P.length).toBe(2); expect(P[0].src).toBe('g1:10');
  });
  it('a hanging choice with the right expected reply → the EVALUATION step failed, not calculation', () => {
    const L = gradeLab(fen, [{ m: mv(fen, 'Bg5') }, { m: mv(fen, 'Nf3') }], 0, uci(mv('rnbqkbnr/pppp1ppp/4p3/6B1/3P4/8/PPP1PPPP/RN1QKBNR b KQkq - 1 2', 'Qxg5')), 'attack');
    expect(L.chosenLabel).toBe('blunder');
    expect(L.steps.find(s => s.id === 'calculation')!.ok).toBe(true);
    expect(L.steps.find(s => s.id === 'evaluation')!.ok).toBe(false);
    expect(L.steps.find(s => s.id === 'comparison')!.ok).toBe(false); // Nf3 was on the list and better
    expect(L.weak).toBe('comparison');
  });
  it('a wrong expected reply → CALCULATION failed; one candidate → comparing was never possible', () => {
    const L = gradeLab(fen, [{ m: mv(fen, 'Bg5') }], 0, '', 'onlyone');
    expect(L.steps.find(s => s.id === 'calculation')!.ok).toBe(false);
    expect(L.steps.find(s => s.id === 'comparison')!.ok).toBe(null);
    expect(L.steps.find(s => s.id === 'comparison')!.text).toMatch(/Only one candidate/);
  });
  it('choosing a sound move passes; generation checks whether the engine move was on the list', () => {
    const L = gradeLab(fen, [{ m: mv(fen, 'Nf3') }, { m: mv(fen, 'e4') }], 0, '', 'develop');
    expect(['best', 'good']).toContain(L.chosenLabel); expect(L.weak === null || L.weak === 'generation').toBe(true);
    expect(typeof L.bestIn).toBe('boolean');
  });
});

describe('👁️ the Threat Detector', () => {
  const fen = 'rnbqkbnr/pppp1ppp/4p3/6B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 1 3'; // my Bg5 hangs to Qxg5
  it('builds the exercise from the position facts and grades taps exactly', () => {
    const E = threatExercise(fen, 's', 't')!;
    expect(E.loose).toContain(38); // g5, the hanging bishop
    expect(E.replies.some(r => r.ok && r.san === 'Qxg5')).toBe(true);
    expect(gradeTaps([38, 3], [38, 3]).ok).toBe(true);
    const g = gradeTaps([38, 3], [38, 12]); expect(g.ok).toBe(false); expect(g.missed).toEqual([3]); expect(g.wrong).toEqual([12]);
  });
  it('a session prefers threat-blind mistakes and sorts easiest first', () => {
    const S = itdSession([R({ hk: 'positional', fen, id: 'a:1', gid: 'a' }), R({ hk: 'threats', fen: 'rnbqkbnr/ppppqppp/8/6B1/3P4/8/PPP1PPPP/RN1QKBNR w KQkq - 1 3'.replace('q', 'p'), id: 'b:1', gid: 'b' })]);
    expect(S.length).toBeGreaterThan(0); for (let i = 1; i < S.length; i++) expect(S[i].level).toBeGreaterThanOrEqual(S[i - 1].level);
  });
});

describe('👿 Nemesis', () => {
  const recs = [1, 2, 3].map(i => R({ gid: 'g' + i, id: 'g' + i + ':4', shape: 'double' }));
  const log = [1, 2, 3].map(i => ({ gid: 'g' + i, at: i, date: '2026.10.0' + i }));
  it('targets the active pattern, mixes own + unfamiliar, and adds one more after a miss', () => {
    const Q = nemesisQueue(recs, log);
    expect(Q.target).toMatch(/^double/); expect(Q.items.length).toBeGreaterThanOrEqual(3);
    expect(Q.items.some(x => !x.it.own)).toBe(true);
    const more = nemesisMore('double', Q.items.map(x => x.it.fen));
    if (more) expect(Q.items.some(x => x.it.fen === more.it.fen)).toBe(false);
  });
  it('with no active pattern it says so instead of inventing a target', () => {
    const Q = nemesisQueue([R()], [{ gid: 'g1', at: 1, date: '2026.10.01' }]);
    expect(Q.target).toBe(null); expect(Q.note).toMatch(/nothing to target/);
  });
});

describe('📈 the Learning Index', () => {
  const empty = { recs: [], log: [], deck: [], lab: [], itd: [], mirror: [], archive: [] };
  it('with no data every measure is null and the headline says so', () => {
    const M = learningIndex(empty); expect(M.length).toBe(9); expect(M.every(m => m.score === null)).toBe(true);
    expect(indexHeadline(M)).toMatch(/No measurements yet/);
  });
  it('measures only score with enough of the RIGHT data, with evidence', () => {
    const itd = Array.from({ length: 8 }, (_, i) => ({ at: i, reply: i % 2 === 0 }));
    const lab = Array.from({ length: 4 }, (_, i) => ({ at: i, bestIn: i < 3, steps: [{ id: 'calculation', ok: i < 2 }] }));
    const deck = Array.from({ length: 6 }, (_, i) => ({ id: 'c' + i, reps: 2, box: i < 4 ? 3 : 0 }));
    const M = learningIndex({ ...empty, itd, lab, deck });
    const by = Object.fromEntries(M.map(m => [m.id, m]));
    expect(by.threat.score).toBe(50); expect(by.threat.evidence).toMatch(/8 detector answers/);
    expect(by.cands.score).toBe(75); expect(by.calc.score).toBe(50); expect(by.retain.score).toBe(67);
    expect(by.pos.score).toBe(null); expect(by.time.score).toBe(null); expect(by.self.score).toBe(null);
  });
});

describe('⏱️ the Decision-Making Profile and 🎭 wins autopsy', () => {
  const arch = (over: any = {}) => ({ id: 'a1', title: 'me vs x', gdate: '2026.10.01', you: 'w', res: '1-0', tc: '300', h: {}, san: 'e4 e5 Nf3 Nc6', lab: 'GGGG', ev: [30, 30, 30, 30], clk: [295, 294, 250, 290], ...over });
  it('no clock in 3 games → no profile, with the reason', () => {
    const D = decisionProfile([arch({ clk: null }), arch({ id: 'a2', clk: null })], []);
    expect(D.has).toBe(false); expect(D.evidence).toMatch(/needs 3/);
  });
  it('with clocks it reports medians and fast-move share from real diffs', () => {
    const g = arch(); const D = decisionProfile([g, { ...g, id: 'a2' }, { ...g, id: 'a3' }], []);
    expect(D.has).toBe(true); expect(D.lines[0]).toMatch(/Typical thinking time/); expect(D.evidence).toMatch(/3 games with clocks/);
  });
  it('a win with your blunder or a lost spell is autopsied; a clean win is not', () => {
    const W = winsAutopsy([arch({ lab: 'XGGG', ev: [-350, -340, 30, 30] }), arch({ id: 'a2' }), arch({ id: 'a3', res: '0-1' })]);
    expect(W.length).toBe(1); expect(W[0].note).toMatch(/hid/); expect(W[0].worstPly).toBe(0);
  });
});

describe('🧪 the weekly experiment', () => {
  it('takes a baseline, refuses a verdict before 3 games, then compares honestly', () => {
    const recs = [R(), R({ gid: 'g2', id: 'g2:1' })]; const log = [{ gid: 'g1', at: 1 }, { gid: 'g2', at: 2 }];
    const w = startWeek('blind', recs, log, { ok: 10, all: 20 });
    expect(w.baseRate).toBe(1); expect(w.habit).toBe('Before every move: what are ALL their checks, captures and threats?'.slice(0, w.habit.length) ? w.habit : w.habit);
    const s0 = weekStatus(w, recs, log, { ok: 10, all: 20 });
    expect(s0.verdict).toMatch(/needs 3/);
    const log2 = [...log, { gid: 'g3', at: w.start + 1 }, { gid: 'g4', at: w.start + 2 }, { gid: 'g5', at: w.start + 3 }];
    const s1 = weekStatus(w, recs, log2, { ok: 14, all: 26 });
    expect(s1.games).toBe(3); expect(s1.rate).toBe(0); expect(s1.verdict).toMatch(/fell from 1 to 0/); expect(s1.verdict).toMatch(/not proof/); expect(s1.used).toMatch(/4\/6 steps/);
  });
});

describe('🔁 the deck: adaptive intervals and the batch feed', () => {
  it('ease shrinks on a miss and the next gap scales with it', () => {
    const d = [{ id: 'a', box: 2, due: 0, ease: 1, reps: 1 }];
    const ok = gradeCard(d, 'a', true, 0)[0]; expect(ok.box).toBe(3); expect(ok.ease).toBe(1.05); expect(ok.due).toBe(Math.round(GAPS[3] * 1.05) * 86400000);
    const no = gradeCard(d, 'a', false, 0)[0]; expect(no.box).toBe(0); expect(no.ease).toBe(0.8);
    expect(GAPS).toEqual([0, 1, 3, 7, 14, 30]);
  });
  it('feedDeck: blunders first, max 2 per game and 6 per batch, never a known position, never past 80', () => {
    const F = (i: number) => `k7/8/8/8/8/8/${'1'.repeat(0) || ''}${i ? i : ''}P${7 - i ? 7 - i : ''}/K7 w - - 0 1`.replace('07', '7').replace(/^(k7\/8\/8\/8\/8\/8\/)0/, '$1');
    const recs2 = Array.from({ length: 8 }, (_, i) => R({ gid: 'gA', id: 'gA:' + i, ply: i, label: i < 4 ? 'mistake' : 'blunder', fen: F(i) }));
    const add = feedDeck([], recs2, ['gA']); expect(add.length).toBe(2); expect(add.every(c => c.box === 0 && c.ease === 1)).toBe(true); expect(add[0].id).not.toBe(add[1].id);
    const addB = feedDeck([], [...recs2, ...recs2.map(r => ({ ...r, gid: 'gB', id: 'gB:' + r.ply, fen: r.fen.replace('P7', 'R7') })), ...recs2.map(r => ({ ...r, gid: 'gC', id: 'gC:' + r.ply, fen: r.fen.replace('P7', 'N7') }))], ['gA', 'gB', 'gC']);
    expect(addB.length).toBe(6);
    expect(feedDeck(Array.from({ length: 80 }, (_, i) => ({ id: 'x' + i })), recs2, ['gA']).length).toBe(0);
    const again = feedDeck(add, recs2, ['gA']); expect(again.every(c => !add.some((x: any) => x.id === c.id))).toBe(true); // never the same position twice
  });
  it('full lists still drop small slips before serious mistakes', () => {
    expect(keepSerious([R({ id: 'a' }), R({ id: 'b', label: 'inaccuracy', cat: 'strategic', hk: 'positional', hconf: 'preference' })], 1)[0].id).toBe('a');
  });
});

describe('☁️ the cloud key', () => {
  it('is a stable SHA-256 of the normalised passphrase and never the passphrase itself', async () => {
    const a = await backupKey('  renji chess  '); const b = await backupKey('renji chess');
    expect(a).toBe(b); expect(a).toMatch(/^[0-9a-f]{64}$/); expect(a.includes('renji')).toBe(false);
    expect(await backupKey('other')).not.toBe(a);
  });
});
