// @ts-nocheck -- test file (strict index checks skipped like the other game files)
/* 🎬 My Game Cinema: the story is built only from the real game (every 'actual' move is the PGN's move in that position),
   every hypothetical line is legal and labelled, the moments come from the stored analysis, chapters / timeline / two games
   compile, the clock replays the real positions, profiles stay separate, and nothing here ever counts as mastery by itself.
   Fixtures: two well-known legal games (Morphy's Opera Game, 1858, and the Blackburne–Shilling trap), analysed by the
   app's own pipeline (radarBatch.analyseGame with the Radar engine) exactly as a batch analysis would store them. */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Board } from '../games/chess';
import { analyseGame } from '../games/radarBatch';
import { compactGame } from '../games/radarMemory';
import { parsePGN } from '../games/pgn';
import { loadBook, independent, assess } from '../games/radarMastery';
import { fenAt } from './lessonScript';
import { MotionPlayer } from './motionEngine';
import { cinemaGames, cinemaFromArch, loadCinemaGame, findMoments, prepareDetails, detailFor, buildChapters, compileChapter, fullGameScript, replayScript, timeline, twoGames, takeaways, tagAt, lastActual, holes, CHAPTERS } from './cinemaStory';
import { gameInsights, patternScript, levelOf, recordChapter, recordReplay, loadCinemaLog, addGameToDeck, markCinemaView } from './cinemaInsights';

const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const KA = k => 'radar.s.g7-1-12.' + k; const KB = k => 'radar.s.g7-1-13.' + k;
export const OPERA = '[Event "Paris"]\n[Site "Paris FRA"]\n[Date "1858.??.??"]\n[White "Paul Morphy"]\n[Black "Duke Karl / Count Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
export const TRAP = '[Event "Club game"]\n[Date "2026.11.02"]\n[White "Renji"]\n[Black "Trap Master"]\n[WhiteElo "1100"]\n[BlackElo "1240"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1';
const sanList = (pgn: string) => parsePGN(pgn)[0].plies.map(p => p.san);
let OP, TR; /* { arch, recs } */
beforeAll(async () => {
  const a = await analyseGame(OPERA, 'b', { gid: 'opera', date: '2026.11.01' }); OP = { arch: a.arch, recs: a.recs };
  const b = await analyseGame(TRAP, 'w', { gid: 'trap', date: '2026.11.02' }); TR = { arch: b.arch, recs: b.recs };
}, 60000);
const storeWith = (K, list) => { const S = mem(); S.set(K('archive'), list.map(x => x.arch)); S.set(K('mistakes'), list.flatMap(x => x.recs)); S.set(K('glog'), list.map((x, i) => ({ gid: x.arch.id, d: x.arch.gdate, at: i }))); return S; };
/** position (board + side + castling + ep) → the move the REAL game played there */
const actualMap = (G) => { const m = new Map<string, string>(); G.plies.forEach(p => m.set(p.fenBefore.split(' ').slice(0, 4).join(' '), p.san)); return m; };
/** every move tagged 'g' must be the real game's move in that real position — and a move tagged 'h' never is */
const assertActual = (G, C, tags) => { const A = actualMap(G); const per = [0, 0, 0];
  C.keys.forEach((ks, b) => ks.forEach((k, i) => { if (k.kind !== 'move') return; const key = k.before.fen.split(' ').slice(0, 4).join(' ');
    if ((tags[b] || [])[i] === 'h') { if (A.has(key)) expect(k.mv.san, `${k.mv.san} WAS played in the game but is labelled hypothetical`).not.toBe(A.get(key)); return; } expect(A.has(key), `actual move ${k.mv.san} from a position that is not in the game`).toBe(true); expect(k.mv.san).toBe(A.get(key)); per[b]++; }));
  return per; };

describe('🎬 the game model', () => {
  it('replays the PGN exactly: every move, every position, the header facts, no invented opening name', () => {
    const G = cinemaFromArch(TR.arch);
    expect(G.plies.map(p => p.san)).toEqual(sanList(TRAP));
    const B = new Board(); G.plies.forEach(p => { expect(p.fenBefore).toBe(B.fen()); B.make(B.parse(p.san)); expect(p.fenAfter).toBe(B.fen()); });
    expect(G.white).toBe('Renji'); expect(G.black).toBe('Trap Master'); expect(G.welo).toBe('1100'); expect(G.result).toBe('0-1'); expect(G.yourResult).toBe('loss');
    expect(G.how).toMatch(/checkmate/); expect(G.plies[G.plies.length - 1].mate).toBe(true);
    expect(G.evalOk).toBe(true); expect(G.engName).toMatch(/Radar engine/);
    expect(['', 'Italian Game']).toContain(G.opening.name); /* only a certain name (the PGN header or ONE unambiguous book line) */
    const H = cinemaFromArch(compactGame(parsePGN(TRAP.replace('[Result', '[Opening "Italian Game: Blackburne Shilling Gambit"]\n[Result'))[0], 'w', 'x', { evals: TR.arch.ev, labels: [], phases: '', eng: 'radar', opening: '', acc: null }));
    expect(H.opening.name).toMatch(/Blackburne Shilling/); expect(H.opening.from).toBe('pgn');
  });
  it('lists only this profile’s games; games reviewed before the archive are offered for preparation', () => {
    const S = storeWith(KA, [OP, TR]); S.set(KA('games'), [{ id: 'old', title: 'Old game', date: '2026.10.01', you: 'w', pgn: OPERA, reviews: {} }]);
    const L = cinemaGames(S, KA); expect(L.map(x => x.gid).sort()).toEqual(['old', 'opera', 'trap']); expect(L.find(x => x.gid === 'old').prep).toBe(true);
    expect(cinemaGames(S, KB)).toEqual([]); expect(loadCinemaGame(S, KB, 'trap')).toBe(null);
  });
});

describe('🎬 critical moments (grounded in the stored analysis)', () => {
  it('finds the student’s blunders in the trap game, capped, with the evaluation and its engine named', () => {
    const G = cinemaFromArch(TR.arch); const M = findMoments(G, TR.recs);
    expect(M.length).toBeGreaterThan(0); expect(M.length).toBeLessThanOrEqual(10);
    expect(M.filter(m => m.kind === 'blunder').length).toBeGreaterThan(0); expect(M.filter(m => m.kind === 'blunder').length).toBeLessThanOrEqual(3);
    M.forEach(m => { expect(m.kind === 'turn' || m.side === 'w').toBe(true); expect(m.why).toMatch(/Radar engine|checkmate|material/); });
    expect(M.map(m => m.ply)).toEqual([...M.map(m => m.ply)].sort((a, b) => a - b));
  });
  it('a combination is one moment (Qb8+ … Rd8# is not shown twice); the opponent’s game-changing move is a turning point', () => {
    const W = await_(analyseOperaWhite); const G = cinemaFromArch(W.arch); const M = findMoments(G, W.recs);
    const combos = M.filter(m => m.kind === 'combo'); expect(combos.length).toBeGreaterThan(0);
    combos.forEach(c => combos.forEach(x => { if (x !== c) expect(x.ply > c.ply && x.ply <= c.endPly).toBe(false); }));
    expect(M.filter(m => m.kind === 'turn').length).toBeLessThanOrEqual(1);
  });
  it('never shows a record marked “engine preference”, and never measures moments without evaluations', () => {
    const G = cinemaFromArch(TR.arch); const recs = TR.recs.map(r => ({ ...r, hconf: 'preference' }));
    expect(findMoments(G, recs).filter(m => m.kind === 'blunder' || m.kind === 'mistake')).toEqual([]);
    const N = cinemaFromArch({ ...TR.arch, ev: TR.arch.ev.map(() => 0) }); expect(N.evalOk).toBe(false);
    expect(findMoments(N, TR.recs).filter(m => m.kind !== 'combo')).toEqual([]);
    const CH = buildChapters(N, [], {}); expect(CH.find(c => c.id === 'blunder').note).toMatch(/No evaluations/); expect(CH.find(c => c.id === 'critical').note).toMatch(/no stored evaluations/);
  });
  it('details: stored better move and reply first (legal), the Radar engine only fills gaps — and says so', async () => {
    const G = cinemaFromArch(TR.arch); const M = findMoments(G, TR.recs); const D = await prepareDetails(G, M, {});
    for (const m of M) { const d = D[m.ply]; const p = G.plies[m.ply];
      if (d.best) expect(new Board(p.fenBefore).parse(d.best)).toBeTruthy();
      if (d.reply) expect(new Board(p.fenAfter).parse(d.reply)).toBeTruthy();
      if (d.reply) expect(d.replyActual).toBe(d.reply === (G.plies[m.ply + 1] || {}).san);
      const X = new Board(p.fenBefore); for (const s of d.lineBest) { const mv = X.parse(s); expect(mv, `${s} illegal in ${X.fen()}`).toBeTruthy(); X.make(mv); } }
    const withRec = M.find(m => TR.recs.some(r => r.ply === m.ply && r.bestSan)); expect(D[withRec.ply].bestSrc).toBe('stored'); expect(D[withRec.ply].best).toBe(TR.recs.find(r => r.ply === withRec.ply).bestSan);
    const bare = detailFor(G, { ...withRec, rec: null }, {}, { fast: true }); expect(['radar', '']).toContain(bare.bestSrc);
  });
});

describe('🎬 the seven chapters, the full replay and the two games', () => {
  for (const name of ['trap', 'opera']) it(`${name}: all chapters compile; every ACTUAL move is the game's move, hypothetical ones are tagged`, async () => {
    const X = name === 'trap' ? TR : OP; const G = cinemaFromArch(X.arch); const M = findMoments(G, X.recs); const D = await prepareDetails(G, M, {});
    const CH = buildChapters(G, M, D); expect(CH.map(c => c.id)).toEqual(CHAPTERS.map(c => c.id));
    for (const c of CH) { if (!c.script) { if (c.id !== 'takeaways') expect(c.note.length).toBeGreaterThan(10); continue; }
      const { C, tags, error } = compileChapter(c.id, c.script); expect(error).toBe(''); assertActual(G, C, tags);
      const hypo = C.keys.flatMap((ks, b) => ks.filter((k, i) => k.kind === 'move' && tags[b][i] === 'h'));
      if (hypo.length) expect(C.captions.some(cp => /hypothetical|not played|Rewind|instead/i.test(cp.text))).toBe(true); }
    const op = compileChapter('o', CH[0].script); expect(op.C.moves.slice(0, 6).map(m => m.san)).toEqual(G.plies.slice(0, 6).map(p => p.san));
    const F = compileChapter('full', fullGameScript(G, M)); expect(F.C.moves.map(m => m.san)).toEqual(G.plies.map(p => p.san)); assertActual(G, F.C, F.tags);
    const R = compileChapter('rp', replayScript(G, M, D)); expect(R.error).toBe(''); R.C.asks.forEach(a => expect(a.ask.grade).toBe('engine'));
  }, 30000);
  it('the blunder chapter: the move played, the strongest reply (actual or labelled), the threat question, rewind, the better move as a hypothetical', async () => {
    const G = cinemaFromArch(TR.arch); const M = findMoments(G, TR.recs); const D = await prepareDetails(G, M, {});
    const ch = buildChapters(G, M, D).find(c => c.id === 'blunder'); const { C, tags } = compileChapter('b', ch.script); const m = M.find(x => x.ply === ch.moments[0]); const d = D[m.ply];
    expect(C.moves[0].san).toBe(G.plies[m.ply].san); expect(tags[0][1]).toBe('g');
    expect(C.asks.map(a => a.ask.kind)).toEqual(['square', 'move']);
    expect(C.asks[1].fen).toBe(G.plies[m.ply].fenBefore); expect(C.asks[1].ask.wrong[G.plies[m.ply].uci]).toMatch(/move from the game/);
    const bi = C.keys[0].findIndex(k => k.kind === 'move' && k.mv.san === d.best && k.before.fen === G.plies[m.ply].fenBefore); expect(tags[0][bi]).toBe('h');
    expect(tagAt(C, tags, 0, C.asks[1].at)).toBe('g'); /* paused at the question: the board shows the REAL position, and the badge says so */
    expect(tagAt(C, tags, 0, C.keys[0][bi].t1 + 1)).toBe('h'); const back = lastActual(C, tags, C.keys[0][bi].t1 + 1); expect(back).not.toBe(null); expect(fenAt(C, 0, back)).toBe(G.plies[m.ply].fenBefore);
  });
  it('two possible games: LEFT = the real continuation, RIGHT = the better move + engine line, both legal, compared on five measures', async () => {
    const G = cinemaFromArch(TR.arch); const M = findMoments(G, TR.recs); const D = await prepareDetails(G, M, {});
    const m = M.find(x => x.kind === 'blunder'); const T = twoGames(G, m, D[m.ply]); expect(T).toBeTruthy();
    expect(T.left).toEqual(G.plies.slice(m.ply, m.ply + 6).map(p => p.san)); expect(T.right[0]).toBe(D[m.ply].best);
    const { C, tags, error } = compileChapter('two', T.script); expect(error).toBe(''); expect(C.boards).toBe(2);
    expect(assertActual(G, C, tags)[1]).toBe(0); expect(tags[1].filter(t => t === 'h').length).toBe(T.right.length);
    expect(T.compare.map(r => r.row)).toHaveLength(5); expect(T.compare.find(r => /Evaluation/.test(r.row)).note).toMatch(/guide, not the absolute truth/);
    expect(twoGames(G, { ...m, kind: 'turn', side: 'b' }, D[m.ply])).toBe(null); /* only the student's own decisions */
  });
  it('the timeline: phases cover the whole game, one marker per moment, in order', () => {
    const G = cinemaFromArch(OP.arch); const M = findMoments(G, OP.recs); const T = timeline(G, M);
    expect(T.segments[0].from).toBe(0); expect(T.segments[T.segments.length - 1].to).toBe(G.plies.length);
    for (let i = 1; i < T.segments.length; i++) expect(T.segments[i].from).toBe(T.segments[i - 1].to);
    expect(T.markers.length).toBe(M.length); T.markers.forEach(x => { expect(x.x).toBeGreaterThan(0); expect(x.x).toBeLessThan(1); });
  });
  it('the clock: play, pause, resume, rewind and replay always show the real positions', () => {
    const G = cinemaFromArch(TR.arch); const F = compileChapter('full', fullGameScript(G, findMoments(G, TR.recs))); const P = new MotionPlayer(F.C, { reduced: true });
    F.C.moves.forEach((mv, i) => { expect(fenAt(F.C, 0, mv.t1)).toBe(G.plies[i].fenAfter); expect(fenAt(F.C, 0, mv.t0)).toBe(G.plies[i].fenBefore); });
    P.play(); P.advance(3000); const t1 = P.t; expect(t1).toBeGreaterThan(0); P.pause(); P.advance(3000); expect(P.t).toBe(t1); /* paused: the clock stands still */
    P.play(); P.advance(2000); expect(P.t).toBeGreaterThan(t1); P.seek(F.C.moves[4].t0); expect(fenAt(F.C, 0, P.t)).toBe(G.plies[4].fenBefore); /* rewind */
    P.restart(); expect(P.t).toBe(0); P.play(); P.advance(F.C.dur + 10); expect(P.ended()).toBe(true); expect(fenAt(F.C, 0, P.t)).toBe(G.finalFen); P.destroy();
  });
  it('takeaways come from THIS game: best decision, biggest mistake, a skill to practise linked to existing lessons', async () => {
    const G = cinemaFromArch(TR.arch); const M = findMoments(G, TR.recs); const D = await prepareDetails(G, M, {}); const T = takeaways(G, M, D);
    expect(T.worst.ply).not.toBe(null); expect(T.worst.text).toContain(G.plies[T.worst.ply].san); expect(T.practise).toBeTruthy(); expect(T.practise.skill).toMatch(/\./);
    expect(T.weakness.text).toMatch(/serious mistake/);
  });
  it('outposts: squares no enemy pawn can ever attack', () => {
    const B = new Board('4k3/8/3p4/2p1p3/8/1N6/8/4K3 w - - 0 1'); expect(holes(B, 'w')).toContain('d5'); expect(holes(B, 'w')).not.toContain('d4'); /* the Sicilian-style d5 hole; d4 is hit by c5 */
  });
});

describe('🎬 profiles, mastery, insights', () => {
  it('records stay in the student’s own profile; chapter answers are GUIDED attempts, never mastery', () => {
    const S = storeWith(KA, [TR]); const G = cinemaFromArch(TR.arch); const fen = G.plies[8].fenBefore;
    markCinemaView(S, KA, 'trap');
    const res = [{ id: 'q1', kind: 'move', ok: true, firstTry: true, tries: 1, hints: 0, shown: false, ms: 900, skill: 'calculation.opponent_replies', fen }, { id: 'q2', kind: 'choice', ok: true, firstTry: true, tries: 1, hints: 0, shown: false, ms: 500, fen }];
    expect(recordChapter(S, KA, 'trap', 'blunder', ['calculation.opponent_replies'], res).guided).toBe(1); /* the choice question is not sent */
    const L = loadCinemaLog(S, KA); expect(L.games.trap.views).toBe(1); expect(L.games.trap.chapters.blunder).toMatchObject({ done: 1, asks: 2, ok: 2, first: 2 });
    const book = loadBook(S, KA); const st = book.skills['calculation.opponent_replies']; expect(st.attempts).toHaveLength(1); expect(st.attempts[0].stage).toBe('guided'); expect(independent(st.attempts[0])).toBe(false);
    expect(['mastered', 'demonstrated']).not.toContain(assess(st).status);
    recordReplay(S, KA, 'trap', ['calculation.opponent_replies'], [{ ...res[0], id: 'rp' }]); expect(loadBook(S, KA).skills['calculation.opponent_replies'].attempts.every(a => !independent(a))).toBe(true);
    expect(loadCinemaLog(S, KB).games).toEqual({}); expect(loadBook(S, KB).skills).toEqual({}); expect(Object.keys(S.m).every(k => k.startsWith('radar.s.g7-1-12.'))).toBe(true);
  });
  it('➕ Fix my blunders: at most 2 positions of the game, never twice', () => {
    const S = storeWith(KA, [TR]); const n = addGameToDeck(S, KA, 'trap'); expect(n).toBeGreaterThan(0); expect(n).toBeLessThanOrEqual(2); expect(addGameToDeck(S, KA, 'trap')).toBe(0); expect(S.get(KB('deck'), null)).toBe(null);
  });
  it('insights: one game is “observed”, two a “possible tendency”, three+ still happening is “confirmed”; counts are real', () => {
    expect(levelOf({ games: 1, status: 'single' })).toBe('observed'); expect(levelOf({ games: 2, status: 'active' })).toBe('possible'); expect(levelOf({ games: 3, status: 'active' })).toBe('confirmed'); expect(levelOf({ games: 5, status: 'improving' })).toBe('improving');
    const S = storeWith(KA, [TR, OP]); const I = gameInsights(S, KA); expect(I.games).toBe(2); expect(I.positions).toBe(TR.recs.length + OP.recs.length);
    I.patterns.forEach(p => { expect(p.n).toBeGreaterThan(0); expect(p.games).toBeGreaterThan(0); if (p.games < 2) expect(p.level).toBe('observed'); if (p.examples.length) { const { error } = compileChapter('p', patternScript(p)); expect(error).toBe(''); } });
    expect(I.phases).toBe(null); /* fewer than 3 games: no phase claims */
    expect(gameInsights(S, KB).patterns).toEqual([]);
  });
  it('the cinema never starts Stockfish (teacher-only) — the students’ Radar engine is the only engine here', () => {
    for (const f of ['cinemaStory.ts', 'GameCinema.tsx', 'cinemaInsights.ts']) expect(readFileSync(new URL('./' + f, import.meta.url), 'utf8')).not.toMatch(/sfEngine|sfAnalyse|stockfish-18/);
  });
});

/* the Opera Game seen from White (Morphy's side) — analysed lazily for the combination test */
let OPW: any = null; const analyseOperaWhite = async () => { if (!OPW) { const a = await analyseGame(OPERA, 'w', { gid: 'opera-w' }); OPW = { arch: a.arch, recs: a.recs }; } return OPW; };
beforeAll(async () => { await analyseOperaWhite(); }, 60000);
const await_ = () => OPW;
