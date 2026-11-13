// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🔍 Guided Discovery — the logic: every tactic is verified on a real position, every clue matches its FEN, the
   hypothetical lines are legal and never touch the game, only the defined clues count, the replay hold cannot be
   passed, and discovery progress is stored apart from Chess Mastery. */
import { beforeAll, describe, expect, it } from 'vitest';
import { Board, sqIndex } from '../games/chess';
import { analyseGame } from '../games/radarBatch';
import { compile } from './lessonScript';
import { MotionPlayer } from './motionEngine';
import { cinemaFromArch, findMoments, prepareDetails } from './cinemaStory';
import { detectTactic, buildDiscovery, buildDiscoveries, validateDiscovery, requiredTargets, stageIndex, allFound, tapTarget, compileDemo, legalLine } from './guidedDiscovery';
import { loadDiscovery, saveDiscovery, markCinemaView, loadCinemaLog } from './cinemaInsights';
import { loadBook } from '../games/radarMastery';

import { FORKGAME, TRAP } from './discoveryFixtures';
const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const K = k => 'radar.s.g7-1-12.' + k;

describe('🔍 detectTactic: patterns are recognised only when the board proves them', () => {
  const C: [string, string, string, string, string[]][] = [
    ['knight fork with check', 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', 'Nc7+', 'fork', ['e8', 'a8']],
    ['black knight fork', '4k3/8/8/8/8/8/1n3R2/4K3 b - - 0 1', 'Nd3+', 'fork', ['e1', 'f2']],
    ['absolute pin', '4k3/8/2n5/8/8/8/8/3BK3 w - - 0 1', 'Ba4', 'absolute-pin', ['c6', 'e8']],
    ['relative pin', '3qk3/8/5n2/8/8/8/8/2B1K3 w - - 0 1', 'Bg5', 'relative-pin', ['f6', 'd8']],
    ['skewer through the king', '4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1', 'Re1+', 'skewer', ['e5', 'e8']],
    ['discovered attack', '6k1/4q3/8/8/8/8/4N3/4R1K1 w - - 0 1', 'Nf4', 'discovered-attack', ['e7']],
    ['discovered check', '4k3/q7/8/8/8/4B3/8/4R1K1 w - - 0 1', 'Bxa7+', 'discovered-check', ['e8']],
    ['double check', '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1', 'Nd6+', 'double-check', ['e8']],
    ['back-rank mate', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'Ra8#', 'backrank', ['g8', 'f7', 'g7', 'h7']],
    ['hanging piece', '4k3/8/8/3n4/8/8/8/3QK3 w - - 0 1', 'Qxd5', 'hanging', ['d5']],
    ['removing the defender', '6k1/4r3/2n5/1B6/8/8/8/4R1K1 w - - 0 1', 'Bxc6', 'removing-defender', ['c6', 'e7']],
    ['overloaded defender', '7k/3q4/8/3n4/6b1/5Q2/8/3R2K1 w - - 0 1', 'Rxd5', 'overloaded', ['d7', 'g4']],
    ['promotion', '8/4P3/8/8/8/k7/8/4K3 w - - 0 1', 'e8=Q', 'promotion', []],
  ];
  for (const [name, fen, san, pattern, targets] of C) it(name, () => {
    const t = detectTactic(fen, san); expect(t && t.pattern).toBe(pattern);
    expect(t.targets.map(x => ['abcdefgh'[x.sq & 7] + ((x.sq >> 3) + 1)]).flat().sort()).toEqual([...targets].sort());
    /* every attack line is a real attack in the position after the move */
    for (const l of t.lines) if (l.rel === 'attack') expect(new Board(l.fen).attacksFrom(l.from)).toContain(l.to);
  });
  it('a quiet move gets no invented story; an illegal move gets nothing', () => {
    expect(detectTactic('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'Ra2')).toBeNull();
    expect(detectTactic('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'Ra9')).toBeNull();
    /* a “fork” from a square where the knight is simply taken (the bishop on d8 guards c7) is not a fork */
    expect(detectTactic('r2bk3/8/8/1N6/8/8/8/4K3 w - - 0 1', 'Nc7+')).toBeNull();
  });
});

let F: any = null, T: any = null;
beforeAll(async () => {
  for (const [pgn, key] of [[FORKGAME, 'F'], [TRAP, 'T']] as const) {
    const a = await analyseGame(pgn, 'w', { gid: key === 'F' ? 'fork' : 'trap', date: '2026.11.10' }); const G = cinemaFromArch(a.arch); const M = findMoments(G, a.recs); const D = await prepareDetails(G, M, {});
    const v = { a, G, M, D, GD: buildDiscoveries(G, M, D) }; if (key === 'F') F = v; else T = v;
  }
}, 120000);

describe('🔍 buildDiscovery on real analysed games', () => {
  it('the missed fork: actual position BEFORE the move, the real move preserved, the hypothetical line legal', () => {
    const m = F.M.find(x => x.kind === 'missed'); expect(m).toBeTruthy(); const gd = F.GD[m.id]; const p = F.G.plies[m.ply];
    expect(gd.positionFen).toBe(p.fenBefore); expect(gd.actualMove).toBe('Nb4'); expect(gd.actualMove).toBe(p.san);
    expect(gd.candidateMove).toBe('Bxc6+'); expect(gd.pattern).toBe('fork');
    expect(legalLine(gd.positionFen, gd.variation).sans).toEqual(gd.variation);
    expect(validateDiscovery(gd)).toEqual([]);
    expect(requiredTargets(gd).map(t => `${t.type}:${t.square}`)).toEqual(['piece:a4', 'piece:e8', 'piece:a8', 'square:c6']);
    for (const st of gd.stages) for (const t of st.targets) if (t.type === 'piece') expect(new Board(st.fen).b[sqIndex(t.square)]).toBe(t.piece);
    expect(gd.stages.every(s => s.view === 'actual' && s.viewLabel.includes('before 11. Nb4'))).toBe(true);
    expect(gd.question.choices.filter(c => c.ok).map(c => c.label)).toEqual(['The king on e8 and the rook on a8']);
    /* the narration never names a target before it is tapped */
    expect(gd.stages[1].narration).not.toMatch(/e8|a8/);
  });
  it('the demonstration compiles (every move legal), tags hypothetical moves, and ends on the actual position', () => {
    const gd = F.GD[F.M.find(x => x.kind === 'missed').id]; const d = compileDemo(gd);
    expect(d.C).toBeTruthy(); const moves = gd.demo.filter(e => e.t === 'move');
    expect(moves.every(e => e.tag === 'h')).toBe(true); expect(moves[0].m).toBe('Bxc6+');
    const scenes = gd.demo.filter(e => e.t === 'scene'); expect(scenes[scenes.length - 1]).toMatchObject({ fen: gd.positionFen, tag: 'g' });
  });
  it('building and playing discoveries never changes the game (the PGN replay state)', () => {
    const before = JSON.stringify(F.G.plies); const arch = JSON.stringify(F.a.arch);
    const again = buildDiscoveries(F.G, F.M, F.D); Object.values(again).forEach(gd => { const d = compileDemo(gd); const p = new MotionPlayer(d.C); p.seek(d.C.dur); p.destroy(); });
    expect(JSON.stringify(F.G.plies)).toBe(before); expect(JSON.stringify(F.a.arch)).toBe(arch);
  });
  it('a blunder: what the move allowed (mate), on the actual position after it, then the better move (purple)', () => {
    const m = T.M.find(x => T.G.plies[x.ply].san === 'Be2'); const gd = T.GD[m.id];
    expect(gd.mode).toBe('threat'); expect(gd.pattern).toBe('mate'); expect(gd.reply).toBe('Nf3#');
    expect(gd.stages[0].fen).toBe(T.G.plies[m.ply].fenAfter); expect(gd.stages[0].viewLabel).toMatch(/after 7\. Be2/);
    const alt = gd.stages[gd.stages.length - 1]; expect(alt.fen).toBe(T.G.plies[m.ply].fenBefore); expect(alt.targets.some(t => t.color === 'purple')).toBe(true);
    expect(validateDiscovery(gd)).toEqual([]); expect(gd.question.choices.find(c => c.ok).label).toBe('Checkmate (Nf3#)');
    /* the reply was really played: it is the actual game, not a "what if" */
    expect(gd.replyActual).toBe(true); expect(gd.demo.find(e => e.t === 'move' && e.m === 'Nf3#').tag).toBe('g');
  });
  it('only verified learning events of the student get a discovery', () => {
    for (const v of [F, T]) for (const m of v.M) { const has = !!v.GD[m.id]; if (has) expect(['missed', 'blunder', 'mistake']).toContain(m.kind); if (['strong', 'combo', 'turn'].includes(m.kind)) expect(has).toBe(false); }
    const m = F.M.find(x => x.kind === 'missed'); expect(buildDiscovery(F.G, m, { ...F.D[m.ply], best: '', lineBest: [] })).toBeNull(); /* no analysis → no invented move */
  });
  it('a candidate move with no verifiable tactic gets the simpler explanation (key piece + landing square)', () => {
    const m = F.M.find(x => x.kind === 'missed'); const p = F.G.plies[m.ply];
    const gd = buildDiscovery(F.G, m, { ...F.D[m.ply], best: 'h3', lineBest: ['h3'] });
    expect(gd.pattern).toBe('simple'); expect(gd.simple).toBe(true); expect(requiredTargets(gd).map(t => t.square)).toEqual(['h2', 'h3']); expect(gd.positionFen).toBe(p.fenBefore);
  });
  it('validation catches a clue that does not match its position', () => {
    const gd = structuredClone(F.GD[F.M.find(x => x.kind === 'missed').id]); gd.stages[0].targets[0].square = 'b4';
    expect(validateDiscovery(gd).join(' ')).toMatch(/expected B on b4/);
    gd.stages[0].targets[0].square = 'a4'; gd.stages[1].lines = [{ from: 'a8', to: 'h1', color: 'cyan', dash: true, fen: gd.positionFen, rel: 'attack' }];
    expect(validateDiscovery(gd).join(' ')).toMatch(/a8 does not attack h1/);
  });
});

describe('🔍 tapping: only the defined clues count, stage by stage', () => {
  it('right piece, right square, wrong taps, already found, progress', () => {
    const gd = F.GD[F.M.find(x => x.kind === 'missed').id]; let found: string[] = [];
    expect(tapTarget(gd, found, 'h3')).toBeNull();
    expect(tapTarget(gd, found, 'e8')).toBeNull(); /* a clue of a LATER stage does not count yet */
    const a = tapTarget(gd, found, 'a4'); expect(a.type).toBe('piece'); found = [a.id];
    expect(tapTarget(gd, found, 'a4')).toBe('again'); expect(stageIndex(gd, found)).toBe(1);
    /* tapping every square of the board finds only the current stage's clue */
    const hits = 'abcdefgh'.split('').flatMap(f => '12345678'.split('').map(r => f + r)).map(s => tapTarget(gd, found, s)).filter(x => x && x !== 'again');
    expect(hits.map(t => t.square)).toEqual(['e8']);
    for (const s of ['e8', 'a8']) found.push(tapTarget(gd, found, s).id);
    expect(allFound(gd, found)).toBe(false);
    const sq = tapTarget(gd, found, 'c6'); expect(sq.type).toBe('square'); found.push(sq.id);
    expect(allFound(gd, found)).toBe(true); expect(stageIndex(gd, found)).toBe(-1);
  });
});

describe('🔒 the replay hold', () => {
  const C = compile('hold', [{ t: 'scene', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1' }, { t: 'move', m: 'Ra2' }, { t: 'move', m: 'Kd8' }, { t: 'move', m: 'Ra3' }, { t: 'move', m: 'Kc8' }] as any);
  it('auto-pauses at the hold; play, seek, next and the scrubber cannot pass it; release lets the game continue', () => {
    const P = new MotionPlayer(C, { reduced: true }); const at = C.moves[2].t0; P.hold('ev', at);
    P.play(); P.advance(1e6); expect(P.t).toBe(at); expect(P.playing).toBe(false); expect(P.beat().held).toBe('ev');
    P.play(); expect(P.playing).toBe(false);
    P.seek(C.dur); expect(P.t).toBe(at); P.next(); expect(P.t).toBe(at);
    P.seek(0); expect(P.beat().held).toBe(null); P.seek(C.moves[3].t1); expect(P.t).toBe(at); /* seeking from before still stops there */
    P.release('ev'); P.play(); P.advance(1e6); expect(P.t).toBe(C.dur); expect(P.beat().held).toBe(null);
    P.destroy();
  });
});

describe('🔍 progress is saved per event, separately from Chess Mastery', () => {
  it('exit keeps the clues found (not done); done stays done; other logs keep it; mastery untouched', () => {
    const S = mem(); saveDiscovery(S, K, 'fork', 'missed-20', { found: ['a'], done: false });
    expect(loadDiscovery(S, K, 'fork')['missed-20']).toMatchObject({ found: ['a'], done: 0 });
    markCinemaView(S, K, 'fork'); expect(loadDiscovery(S, K, 'fork')['missed-20'].found).toEqual(['a']);
    saveDiscovery(S, K, 'fork', 'missed-20', { found: ['a', 'b'], done: true, q: 'skip' }); saveDiscovery(S, K, 'fork', 'missed-20', { found: [], done: false });
    expect(loadDiscovery(S, K, 'fork')['missed-20']).toMatchObject({ found: ['a', 'b'], done: 1, q: 'skip' });
    expect(Object.keys(loadBook(S, K).skills || {}).length).toBe(0);
    S.set(K('cinema'), { v: 1, games: { x: { disc: { e: { found: 'bad', done: 'yes' } } } } }); expect(loadCinemaLog(S, K).games.x.disc.e).toMatchObject({ found: [], done: 1 });
  });
});
