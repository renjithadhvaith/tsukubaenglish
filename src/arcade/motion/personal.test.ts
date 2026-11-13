// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎭 Personal lessons come only from the student's real analysed games, use only legal stored moves, label engine lines,
   skip records they cannot trust, and keep every profile separate. Also: Danger Vision and X-ray are computed from the
   position, and the theatre's mastery bridge never awards mastery for watching. */
import { describe, expect, it } from 'vitest';
import { Board } from '../games/chess';
import { usableMistakes, gameContinuation, blunderReplay, whatDidIMiss, shouldHavePlayed, myTimelines, recurringPattern } from './personal';
import { compile } from './lessonScript';
import { dangerVision, xrayView, pieceStatuses } from './dangerVision';
import { markViewed, markDone, proofTasks, saveProof, loadLog } from './theatreProgress';
import { loadBook, assess, independent, eligible } from '../games/radarMastery';
import { FEN } from './lessonData';

const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const KA = k => 'radar.s.g7-1-12.' + k; const KB = k => 'radar.s.g7-1-13.' + k;
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxe5', 'Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+', 'Be2', 'Nf3#'];
const fenBefore = (n: number) => { const B = new Board(); MOVES.slice(0, n).forEach(m => B.make(B.parse(m))); return B.fen(); };
const rec = (gid: string, extra: any = {}) => ({ id: `${gid}:6`, gid, ply: 6, moveNo: 4, san: 'Nxe5', color: 'w', label: 'mistake', cat: 'tactic', motif: 'queen fork', shape: 'double', phase: 'opening', hk: 'threats', hconf: 'likely', fen: fenBefore(6), bestSan: 'Nxd4', replySan: 'Qg5', gameDate: '2026.11.0' + gid.slice(1), src: 'radar', ...extra });
const arch = (gid: string) => ({ id: gid, you: 'w', title: 'Test game', gdate: '2026.11.01', res: '0-1', opening: 'Italian', tc: '', h: {}, san: MOVES.join(' '), ev: [], lab: '', ph: '', eng: 'radar', src: 'review', at: 1, acc: null });
const setup = () => { const S = mem(); S.set(KA('mistakes'), [rec('g1'), rec('g2'), rec('g3'), rec('g4', { fen: 'not a fen' }), rec('g5', { san: 'Ke2' }), rec('g6', { bestSan: '' }), rec('g7', { id: 'g7:9', replySan: 'Qxh2' })]);
  S.set(KA('archive'), [arch('g1')]); S.set(KA('glog'), ['g1', 'g2', 'g3', 'g7'].map((gid, i) => ({ gid, d: '2026.11.0' + (i + 1), at: i }))); return S; };

describe('🎭 personal lessons from real games', () => {
  it('uses only trustworthy records: valid position, legal played and better move; never another profile', () => {
    const S = setup(); const M = usableMistakes(S, KA);
    expect(M.map(m => m.rec.gid).sort()).toEqual(['g1', 'g2', 'g3', 'g7']); /* g4 bad FEN, g5 illegal move, g6 no better move */
    expect(usableMistakes(S, KB)).toEqual([]);
    const g7 = M.find(m => m.rec.gid === 'g7'); expect(g7.reply).toBe(''); /* ...Qxh2 is not legal after Nxe5: dropped, never replaced by an invented reply */
  });
  it('Blunder Replay: the real move, the stored reply, a rewind, the student’s try and the better move', () => {
    const S = setup(); const M = usableMistakes(S, KA).find(m => m.rec.gid === 'g1'); const cont = gameContinuation(S, KA, M);
    expect(cont).toEqual(['Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+']);
    const C = compile('br', blunderReplay(M, cont)); expect(C.moves[0].san).toBe('Nxe5'); expect(C.moves[1].san).toBe('Qg5'); expect(C.moves[2].san).toBe('Nxd4');
    const a = C.asks.find(x => x.ask.id === 'br-try'); expect(a.fen).toBe(M.fen); expect(a.ask.sol).toEqual(['f3d4']); expect(a.ask.grade).toBe('engine');
    expect(C.captions.some(c => /Radar engine line/.test(c.text)) || C.moves.length === 3).toBe(true);
    const kq = C.asks.find(x => x.ask.id === 'br-kind'); expect(kq.ask.choices.filter(c => c.ok).length).toBe(1); expect(kq.ask.choices.find(c => c.ok).label).toMatch(/threat/i);
  });
  it('PRACTISE: after the replay, a DIFFERENT position with the same weakness from another of your games', () => {
    const S = setup(); const other = { ...rec('g8', { id: 'g8:3' }), ply: 3, moveNo: 2, fen: 'rnbqkbnr/ppp2ppp/8/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3', san: 'Nxe5', bestSan: 'exd5', replySan: 'Qe7' };
    S.set(KA('mistakes'), [...S.get(KA('mistakes'), []), other]); const all = usableMistakes(S, KA); const M = all.find(m => m.rec.gid === 'g1');
    const C = compile('br', blunderReplay(M, [], all)); const pr = C.asks.find(a => a.ask.id === 'pr-own');
    expect(pr).toBeTruthy(); expect(pr.fen.split(' ')[0]).not.toBe(M.fen.split(' ')[0]); expect(pr.ask.sol).toEqual(['e4d5']); expect(C.phases.some(p => p.p === 'practise')).toBe(true);
    expect(pr.ask.wrong['f3e5']).toMatch(/move you played/);
  });
  it('without a stored reply the lesson says so instead of making one up', () => {
    const S = setup(); const M = usableMistakes(S, KA).find(m => m.rec.gid === 'g7'); const C = compile('br', blunderReplay(M, []));
    expect(C.captions.some(c => /No reply was stored/.test(c.text))).toBe(true); expect(C.moves[1].san).toBe('Nxd4');
  });
  it('What did I miss / The move I should have played / Two Timelines compile into legal lessons', () => {
    const S = setup(); const M = usableMistakes(S, KA).find(m => m.rec.gid === 'g1');
    const W = compile('w', whatDidIMiss(M)); expect(W.asks[0].ask.sol).toEqual(['f3d4']);
    const D = shouldHavePlayed(M); const C = compile('d', D.script); expect(C.moves[0].san).toBe('Nxd4'); expect(C.moves.map(m => m.san)).toContain('Qg5');
    /* the quick re-check may not see the deep refutation: then the lesson says so instead of printing contradicting numbers */
    if (!D.facts.agree) expect(C.captions.some(c => /Honest note/.test(c.text))).toBe(true); else expect(C.captions.some(c => /Re-checked by the Radar engine/.test(c.text))).toBe(true);
    const T = compile('t', myTimelines(M, gameContinuation(S, KA, M))); expect(T.boards).toBe(2);
    expect(T.moves.filter(m => m.board === 0).map(m => m.san)).toEqual(['Nxe5', 'Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+']); /* the real game */
    expect(T.moves.filter(m => m.board === 1)[0].san).toBe('Nxd4');
  });
  it('My recurring mistake: the same pattern in different games, side by side; none without a real pattern', () => {
    const S = setup(); const R = recurringPattern(S, KA); expect(R).not.toBeNull(); expect(new Set(R.examples.map(e => e.rec.gid)).size).toBe(R.examples.length); expect(R.examples.length).toBeGreaterThanOrEqual(2);
    const C = compile('r', R.script); expect(C.boards).toBe(R.examples.length);
    const one = mem(); one.set(KA('mistakes'), [rec('g1')]); one.set(KA('glog'), [{ gid: 'g1', d: '', at: 0 }]); expect(recurringPattern(one, KA)).toBeNull();
  });
});

describe('🎭 Danger Vision and X-ray come from the position', () => {
  it('a hanging piece is red, a loose-but-safe piece is only yellow, and nothing is "lost" just because it is undefended', () => {
    const D = dangerVision('4k3/8/8/3q4/8/8/3R4/4K3 b - - 0 1'); /* Black queen d5 attacked by the rook d2 (cheaper attacker) */
    expect(D.items.some(i => i.layer === 'red' && i.squares.includes(35))).toBe(true);
    const P = pieceStatuses(new Board('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')); expect(P.find(p => p.sq === 0).status).toBe('loose');
    const Q = dangerVision('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'); expect(Q.items.some(i => i.layer === 'red')).toBe(false);
  });
  it('your chances (blue) include a mate in one; safe squares (green) are really safe', () => {
    const D = dangerVision(FEN.backRank); expect(D.items.some(i => i.layer === 'blue' && /checkmate/.test(i.text))).toBe(true);
    const G = dangerVision('4k3/8/8/3q4/8/8/3R4/4K3 b - - 0 1'); const g = G.items.find(i => i.layer === 'green' && /Safe squares/.test(i.text)); expect(g).toBeTruthy();
    for (const s of g.squares) { const B = new Board('4k3/8/8/3q4/8/8/3R4/4K3 b - - 0 1'); const m = B.moves().find(x => x.from === 35 && x.to === s); B.make(m); expect(B.attackers(s, 'w').length).toBe(0); }
  });
  it('X-ray finds the queen–king alignment through the queen', () => {
    const B = new Board(FEN.xray); B.make(B.parse('Bc4')); const X = xrayView(B.fen());
    expect(X.arrows.some(a => a.from === 26 && a.to === 62 && a.dash)).toBe(true); expect(X.ghost).toContain(35);
  });
});

describe('🎭 the bridge to Chess Mastery', () => {
  it('watching is "discover" only and lesson answers are guided: no mastery, however many lessons are watched', () => {
    const S = mem(); const now = Date.UTC(2026, 10, 1);
    for (let d = 0; d < 12; d++) { markViewed(S, KA, 'fork', ['tactical.fork'], now + d * 86400000); markDone(S, KA, 'fork', ['tactical.fork'], [{ id: 'fork-find', kind: 'move', ok: true, firstTry: true, tries: 1, hints: 0, shown: false, ms: 3000, skill: 'tactical.fork', fen: FEN.knightFork }, { id: 'fork-rule', kind: 'choice', ok: true, firstTry: true, tries: 1, hints: 0, shown: false, ms: 1000, fen: FEN.knightFork }], now + d * 86400000 + 1000); }
    const b = loadBook(S, KA); const st = b.skills['tactical.fork'];
    expect(st.discoveredAt).toBeGreaterThan(0); expect(st.attempts.filter(a => a.stage === 'guided').length).toBeGreaterThan(0);
    expect(eligible(st.attempts).filter(independent).length).toBe(0); expect(['mastered', 'demonstrated']).not.toContain(assess(st, now + 13 * 86400000).status);
    expect(loadLog(S, KA).lessons.fork.done).toBe(12); expect(loadLog(S, KB).lessons.fork).toBeUndefined(); expect(S.get(KB('mastery'), null)).toBeNull();
  });
  it('PRACTISE answers in a lesson are guided attempts on the practice board; the independent test avoids every board shown', () => {
    const S = mem(); const now = Date.UTC(2026, 10, 2); const pf = '3q3k/6pp/8/4N3/8/8/6PP/6K1 w - - 0 1';
    markDone(S, KA, 'fork', ['tactical.fork'], [{ id: 'pr-fork-0', kind: 'move', ok: true, firstTry: false, tries: 2, hints: 1, shown: false, ms: 9000, skill: 'tactical.fork', fen: pf }], now);
    const st = loadBook(S, KA).skills['tactical.fork']; expect(st.attempts.length).toBe(1); expect(st.attempts[0].stage).toBe('guided'); expect(st.attempts[0].hints).toBe(1); expect(st.due).toBeGreaterThan(now); /* first independent try scheduled */
    const { tasks } = proofTasks(S, KA, 'tactical.fork', [pf], 5, now); for (const t of tasks) expect(t.fen.split(' ')[0]).not.toBe(pf.split(' ')[0]);
  });
  it('"Have I really learned it?" uses NEW positions (not the ones watched) and records an independent test', () => {
    const S = mem(); const { it: item, tasks } = proofTasks(S, KA, 'tactical.fork', [FEN.knightFork, FEN.queenFork], 3);
    expect(tasks.length).toBeGreaterThan(0); for (const t of tasks) expect([FEN.knightFork, FEN.queenFork].map(f => f.split(' ')[0])).not.toContain(t.fen.split(' ')[0]);
    expect(item.stage).toBe('independent');
    const A = saveProof(S, KA, item, tasks.map(t => ({ id: t.id, kind: t.kind, area: t.area, fen: t.fen, own: false, ok: true, hints: 0, tries: 1, ms: 4000, skillId: 'tactical.fork' })));
    const st = loadBook(S, KA).skills['tactical.fork']; expect(st.attempts.some(a => a.stage === 'independent')).toBe(true); expect(A.status).not.toBe('mastered'); /* one session is never mastery */
    expect(loadLog(S, KA).proofs.length).toBe(1);
  });
});
