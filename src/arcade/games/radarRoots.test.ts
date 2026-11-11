// @ts-nocheck -- test file: array lookups on known games (strict index checks skipped like the other game files)
/* 🩺 🌳 🌌 🎛️ Batch 3 tests: root-cause diagnosis, family tree, alternative universe, filters, memory retention.
   No React, no browser, no network (fetch is replaced by a fake): also runs with `bun test`. */
import { describe, expect, it, vi, afterEach } from 'vitest';
import { Board } from './chess';
import { diagnose, rootSummary, patchRec, confirmRoot, rejectRoot, familyTree, conceptOf, altLines, playLine, speedOf, passes, archivePasses, filterText } from './radarRoots';
import { chessComFind, lichessFind, pasteFind } from './importers';
import { keepSerious, MAX_RECS } from './radarMemory';

const R = (o: any = {}) => ({ id: (o.gid || 'g1') + ':' + (o.ply ?? 10), gid: 'g1', ply: 10, moveNo: 6, color: 'w', san: 'Nc3', label: 'blunder', cat: 'tactic', motif: 'knight fork', shape: 'double', hk: 'blind', hconf: 'clear', phase: 'middlegame', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', ...o });

describe('root causes', () => {
  it('the position alone never gives "high": it needs a second source', () => {
    const D = diagnose(R()); expect(D.top!.id).toBe('threat'); expect(D.top!.conf).not.toBe('high'); expect(D.sources).toEqual(['position']);
  });
  it('an attacking move while their threat was already there → tunnel vision; your plan "attack" makes it stronger', () => {
    const r = R({ hk: 'threats', shape: 'free', hev: 'Before your move the threat was already there: ...', san: 'Bxf7+' });
    const D = diagnose(r, { reflection: { gid: 'g1', strategy: 'attack', threats: 'yes', threatPlies: [] } });
    const T = D.hyps.find(h => h.id === 'tunnel')!; expect(T.score).toBeGreaterThanOrEqual(3); expect(T.for.map(e => e.src)).toEqual(['position', 'mirror']);
  });
  it('time pressure only with clock data; enough time on the clock counts AGAINST it; fast + time left → rushed', () => {
    expect(diagnose(R({ timeTrouble: false })).hyps.some(h => h.id === 'time')).toBe(false);
    const tt = diagnose(R({ timeTrouble: true, hasClock: true, clkLeft: 4 })); expect(tt.hyps.find(h => h.id === 'time')!.for[0].text).toMatch(/4 s left/);
    const ok = diagnose(R({ hasClock: true, clkLeft: 200, spent: 1 })); expect(ok.hyps.some(h => h.id === 'time')).toBe(false); expect(ok.hyps.find(h => h.id === 'rushed')!.score).toBe(2);
  });
  it('“I overlooked no threats” after a missed threat is evidence; history makes it a pattern problem; two sources → high', () => {
    const hist = [R({ gid: 'a', ply: 4, id: 'a:4' }), R({ gid: 'b', ply: 6, id: 'b:6' })];
    const D = diagnose(R(), { reflection: { gid: 'g1', threats: 'no', threatPlies: [] }, history: hist });
    expect(D.top!.id).toBe('threat'); expect(D.top!.conf).toBe('high'); expect(D.hyps.find(h => h.id === 'pattern')!.for[0].src).toBe('history');
  });
  it('training: solved in training but repeated in games → "known in training, missed in games"', () => {
    const hist = [R({ gid: 'a', ply: 4, id: 'a:4', fen: '8/8/8/8/8/8/8/K6k w - - 0 1' })];
    const D = diagnose(R(), { history: hist, deck: [{ id: '8/8/8/8/8/8/8/K6k w - -', box: 4, reps: 5 }] });
    expect(D.hyps.find(h => h.id === 'transfer')!.for[0].src).toBe('training');
  });
  it('equal evidence → uncertain; your own confirmation decides; a rejection removes a cause', () => {
    const r = R({ hk: 'miscalc', hev: '', cat: 'overcomp' }); const D = diagnose(r); expect(D.uncertain).toBe(true); expect(D.text).toMatch(/^Only the position points to “Incorrect calculation”/);
    const tie = diagnose(R(), { history: [R({ gid: 'a', id: 'a:1' }), R({ gid: 'b', id: 'b:1' })] }); expect(tie.uncertain).toBe(true); expect(tie.text).toMatch(/^Uncertain: the evidence fits/);
    const yes = diagnose(confirmRoot(r, 'calc')); expect(yes.top!.id).toBe('calc'); expect(yes.uncertain).toBe(false); expect(yes.top!.for.some(e => e.src === 'you')).toBe(true);
    const no = diagnose(rejectRoot(r, 'threat')); expect(no.hyps.some(h => h.id === 'threat')).toBe(false);
    expect(patchRec([r, R({ id: 'x' })], r.id, x => confirmRoot(x, 'calc')).map(x => x.rootYou)).toEqual(['calc', undefined]);
  });
  it('a summary counts only clear diagnoses', () => {
    const hist = [R({ gid: 'a', id: 'a:1' }), R({ gid: 'b', id: 'b:1' }), R({ gid: 'c', id: 'c:1' })];
    const S = rootSummary(hist, [{ gid: 'a', threats: 'no', threatPlies: [] }], [], hist); expect(S).toEqual([{ id: 'threat', n: 1, games: 1, conf: 'high' }]); // b and c stay uncertain (threat = pattern), so they are not counted
    expect(rootSummary([R({ hk: 'miscalc', hev: '', cat: 'overcomp' })], [], [], [])).toEqual([]);
  });
});

describe('the family tree', () => {
  it('fork and discovered attack share one concept; pins go to lines; a loose bishop to guards', () => {
    expect(conceptOf(R({ shape: 'double' }))).toBe('simul'); expect(conceptOf(R({ shape: 'hidden', motif: 'discovered attack' }))).toBe('simul');
    expect(conceptOf(R({ shape: 'stuck' }))).toBe('lines'); expect(conceptOf(R({ shape: 'free', hk: 'hanging' }))).toBe('guard'); expect(conceptOf(R({ shape: undefined, motif: 'none', hk: 'endgame' }))).toBe('plan');
  });
  it('"underlying weakness" only with 3+ games AND 2+ different forms', () => {
    const T = familyTree([R({ gid: 'a', id: 'a' }), R({ gid: 'b', id: 'b', motif: 'pawn fork' }), R({ gid: 'c', id: 'c', shape: 'hidden', motif: 'discovered attack' })]);
    expect(T[0].id).toBe('simul'); expect(T[0].underlying).toBe(true); expect(T[0].subs.length).toBe(2); expect(T[0].text).toMatch(/Underlying weakness/);
    const same = familyTree([R({ gid: 'a', id: 'a' }), R({ gid: 'b', id: 'b' }), R({ gid: 'c', id: 'c' })]); expect(same[0].underlying).toBe(false);
    const two = familyTree([R({ gid: 'a', id: 'a' }), R({ gid: 'b', id: 'b', shape: 'hidden' })]); expect(two[0].underlying).toBe(false);
    expect(familyTree([R({ label: 'inaccuracy', cat: 'strategic', hk: 'positional', hconf: 'preference', shape: undefined, motif: 'none' })])).toEqual([]);
  });
});

describe('the alternative universe', () => {
  it('A follows the real game, B starts with the best move; every move is legal', () => {
    const fen = 'rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2'; // 1.d4 e6, now 2.Bg5?? Qxg5
    const L = altLines(fen, 'Bg5', ['Qxg5', 'Nf3', 'Qg6'], undefined, 6);
    expect(L.actual.map(s => s.san)).toEqual(['', 'Bg5', 'Qxg5', 'Nf3', 'Qg6']); expect(L.alt[1].san).not.toBe('Bg5'); expect(L.alt.length).toBeGreaterThan(2);
    for (const line of [L.actual, L.alt]) for (let i = 1; i < line.length; i++) { const B = new Board(line[i - 1].fen); expect(B.moves().some(m => B.san(m) === line[i].san)).toBe(true); }
    expect(L.evalAlt!).toBeGreaterThan(L.evalActual!);
  });
  it('stops at an illegal move instead of inventing one', () => {
    expect(playLine(new Board().fen(), ['e4', 'e5', 'Ke3', 'Nf6']).map(s => s.san)).toEqual(['', 'e4', 'e5']);
    expect(playLine(new Board().fen(), ['e2e4', 'e7e5']).length).toBe(3);
  });
});

describe('filters', () => {
  it('time controls', () => {
    expect(speedOf('60')).toBe('bullet'); expect(speedOf('180+2')).toBe('blitz'); expect(speedOf('600')).toBe('rapid'); expect(speedOf('1800+30')).toBe('classical'); expect(speedOf('1/86400')).toBe('daily'); expect(speedOf('-')).toBe(''); expect(speedOf('', 'Rated Blitz game')).toBe('blitz');
  });
  it('colour, dates, speed, result', () => {
    const g = { date: '2026.10.15', you: 'b', res: '0-1', tc: '300' };
    expect(passes(g, {})).toBe(true); expect(passes(g, { color: 'b', result: 'win', speed: 'blitz' })).toBe(true); expect(passes(g, { color: 'w' })).toBe(false);
    expect(passes(g, { from: '2026-10-01', to: '2026-10-15' })).toBe(true); expect(passes(g, { from: '2026-10-16' })).toBe(false); expect(passes({ ...g, date: '' }, { from: '2026-01-01' })).toBe(false);
    expect(archivePasses({ gdate: '2026.10.15', you: 'w', res: '1/2-1/2', tc: '60', h: {} }, { result: 'draw', speed: 'bullet' })).toBe(true);
    expect(filterText({ color: 'w', from: '2026-10-01' })).toBe('⚪ White · 2026-10-01 → today'); expect(filterText({})).toBe('all games');
  });
  it('pasted games: filtered and newest first', () => {
    const t = ['2026.10.01', '2026.10.20', '2026.09.30'].map((d, i) => `[White "${i === 1 ? 'x' : 'me'}"]\n[Black "${i === 1 ? 'me' : 'y'}"]\n[Date "${d}"]\n[Result "1-0"]\n[TimeControl "180"]\n\n1. e4 e5 1-0`).join('\n\n');
    const all = pasteFind(t, 'me', { count: 10 }); expect(all.refs.map(r => r.when)).toEqual(['2026.10.20', '2026.10.01', '2026.09.30']);
    expect(pasteFind(t, 'me', { count: 10, color: 'w', from: '2026-10-01' }).refs.map(r => r.when)).toEqual(['2026.10.01']);
    expect(pasteFind(t, 'me', { count: 10, result: 'loss' }).refs.length).toBe(1);
  });
});

describe('finding games online (fake network)', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  const game = (y: number, m: number, d: number, white: string, black: string, res: string, cls = 'blitz') => ({ url: `https://www.chess.com/game/live/${y}${m}${d}`, end_time: Date.UTC(y, m - 1, d, 12) / 1000, time_class: cls, time_control: cls === 'blitz' ? '180' : '600', white: { username: white }, black: { username: black }, rules: 'chess', pgn: `[White "${white}"]\n[Black "${black}"]\n[Result "${res}"]\n\n1. e4 e5 ${res}` });
  it('chess.com: only months inside the dates are fetched, and games are filtered', async () => {
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => { asked.push(url); const ok = (j: any) => ({ ok: true, status: 200, json: async () => j });
      if (url.endsWith('/archives')) return ok({ archives: ['https://api.chess.com/pub/player/me/games/2026/08', 'https://api.chess.com/pub/player/me/games/2026/09', 'https://api.chess.com/pub/player/me/games/2026/10', 'https://api.chess.com/pub/player/me/games/2026/11'] });
      if (url.endsWith('2026/10')) return ok({ games: [game(2026, 10, 3, 'me', 'a', '1-0'), game(2026, 10, 9, 'b', 'me', '1-0'), game(2026, 10, 20, 'me', 'c', '0-1', 'rapid')] });
      if (url.endsWith('2026/09')) return ok({ games: [game(2026, 9, 28, 'me', 'd', '1-0')] });
      return ok({ games: [] }); });
    const F = await chessComFind('me', { count: 10, from: '2026-09-15', to: '2026-10-31', color: 'w', speed: 'blitz' });
    expect(F.refs.map(r => r.when)).toEqual(['2026.10.03', '2026.09.28']); expect(asked.some(u => u.endsWith('2026/08') || u.endsWith('2026/11'))).toBe(false);
    const L = await chessComFind('me', { count: 1, result: 'loss' }); expect(L.refs.length).toBe(1); expect(L.refs[0].when).toBe('2026.10.20');
  });
  it('Lichess: colour, dates and speed go to the API; the result is filtered here', async () => {
    let asked = '';
    vi.stubGlobal('fetch', async (url: string) => { asked = url; return { ok: true, status: 200, text: async () => '[Event "Rated Blitz game"]\n[White "me"]\n[Black "x"]\n[UTCDate "2026.10.05"]\n[Result "0-1"]\n[TimeControl "180+0"]\n\n1. e4 e5 0-1\n\n\n[Event "Rated Blitz game"]\n[White "me"]\n[Black "y"]\n[UTCDate "2026.10.04"]\n[Result "1-0"]\n[TimeControl "180+0"]\n\n1. d4 d5 1-0' }; });
    const F = await lichessFind('me', { count: 5, color: 'w', from: '2026-10-01', to: '2026-10-31', speed: 'blitz', result: 'win' });
    expect(asked).toMatch(/color=white/); expect(asked).toMatch(/perfType=blitz/); expect(asked).toMatch(/since=\d+/); expect(asked).toMatch(/until=\d+/); expect(asked).toMatch(/max=20/);
    expect(F.refs.length).toBe(1); expect(F.refs[0].black).toBe('y');
  });
});

describe('memory retention', () => {
  it('when the list is full, the oldest small slips go first and serious mistakes stay', () => {
    const list = [R({ id: 'new' }), R({ id: 'slip', label: 'inaccuracy', cat: 'strategic', hk: 'positional', hconf: 'preference' }), R({ id: 'old' })];
    expect(keepSerious(list, 2).map(r => r.id)).toEqual(['new', 'old']); expect(keepSerious(list, 5).length).toBe(3);
    const many = Array.from({ length: MAX_RECS + 5 }, (_, i) => R({ id: 's' + i })); expect(keepSerious(many, MAX_RECS).length).toBe(MAX_RECS); expect(keepSerious(many, MAX_RECS)[0].id).toBe('s0');
  });
});
