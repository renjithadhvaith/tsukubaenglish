// @ts-nocheck -- test file: array lookups on known positions (strict index checks skipped like the other game files)
/* ♟️ Head Coach tests: whose data, the skill profile and its thresholds, the priority, the programme, the lesson tasks,
   mastery and spaced repetition, improvement detection, legacy data, corrupted records. No React, no browser. */
import { describe, expect, it } from 'vitest';
import { Board, uci } from './chess';
import { radarPrefix, profileOwner, buildProfile, pickPriority, buildProgramme, buildSession, finishSession, applySession, updateSkill, emptySkill, dueSkills, trainingTrend, checkGames, weeklyReview, todayOf, programmeStale, loadCoach, saveSession, legacyOffer, claimLegacy, declineLegacy, gradeTask, threatTask, looseTask, replyTask, moveTask, BUILTIN, AREA_LIST, AREAS, COACH_KEYS, INTERVALS, DAY } from './radarHeadCoach';
import { BACKUP_KEYS, exportBackup } from './radarMemory';

const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const T0 = Date.UTC(2026, 10, 1); // 1 Nov 2026
const d = (n: number) => T0 + n * DAY;
/* a mistake record with the fields the coach reads. hk = Honest-Coach kind, hconf = its confidence */
let seq = 0;
const rec = (gid: string, hk: string, o: any = {}) => ({ id: `${gid}:${o.ply ?? (seq++ % 60) + 10}`, gid, ply: o.ply ?? 20, moveNo: 11, san: o.san || 'Bg5', color: 'w', label: o.label || 'mistake', cat: o.cat || 'loose', motif: o.motif || 'hanging piece', phase: 'middlegame', hk, hconf: o.hconf || 'clear', fen: o.fen || '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', bestSan: o.bestSan || 'Ke2', lesson: 'A piece was left without protection.', date: '2026.10.' + String(o.day || 1).padStart(2, '0'), gameDate: '2026.10.' + String(o.day || 1).padStart(2, '0'), hasClock: !!o.hasClock, timeTrouble: !!o.timeTrouble, src: o.src || 'radar', ...o });
const log = (n: number, from = 0) => Array.from({ length: n }, (_, i) => ({ gid: 'g' + (i + 1), d: '2026.10.' + String(i + 1).padStart(2, '0'), at: d(from + i) }));
/** a student who ignores threats in most games and leaves a piece loose now and then */
const threatStudent = (games = 10) => { const recs: any[] = []; for (let i = 1; i <= games; i++) { if (i % 2 === 0) recs.push(rec('g' + i, 'threats', { day: i, ply: 20 + i })); if (i % 5 === 0) recs.push(rec('g' + i, 'hanging', { day: i, ply: 40 + i })); } return { recs, log: log(games) }; };

describe('whose data: the profile prefix', () => {
  it('a student seat gets its own namespace; two students never share it', () => {
    const a = radarPrefix({ email: 'g7-1-12@class.invalid' }), b = radarPrefix({ email: 'g7-1-13@class.invalid' });
    expect(a).toBe('radar.s.g7-1-12.'); expect(b).toBe('radar.s.g7-1-13.'); expect(a).not.toBe(b);
    expect(radarPrefix({ email: 'midori-g8-2-5@class.invalid' })).toBe('radar.s.midori-g8-2-5.'); /* a school no longer listed still reads back */
  });
  it('teacher mode is radar.t.; a teacher previewing the student screens is the shared profile, never a student', () => {
    expect(radarPrefix({ teacherMode: true, teacher: true, email: 'renjith@example.com' })).toBe('radar.t.');
    expect(radarPrefix({ teacherMode: false, teacher: true, email: 'renjith@example.com' })).toBe('radar.');
    expect(radarPrefix({ teacherMode: false, teacher: true, email: 'g7-1-12@class.invalid' })).toBe('radar.'); /* even with a seat-shaped address */
    expect(profileOwner({ teacher: true, email: 'renjith@example.com' }).kind).toBe('shared');
  });
  it('nobody signed in = the legacy shared device profile (old behaviour kept); the nickname is never used', () => {
    expect(radarPrefix({})).toBe('radar.'); expect(radarPrefix({ email: '' })).toBe('radar.'); expect(radarPrefix({ email: 'taro@example.com' })).toBe('radar.');
    const o = profileOwner({ email: 'g7-1-12@class.invalid' }); expect(o.kind).toBe('student'); expect(o.label).toContain('12番'); expect(o.label).not.toContain('@');
  });
  it('two students on one device: each reads and writes only its own keys', () => {
    const S = mem(); const KA = k => radarPrefix({ email: 'g7-1-1@class.invalid' }) + k; const KB = k => radarPrefix({ email: 'g7-1-2@class.invalid' }) + k;
    S.set(KA('mistakes'), [rec('g1', 'threats')]); S.set(KA('coach.skills'), { threats: { ...emptySkill('threats'), status: 'learning', sessions: [{ at: 1, n: 3, correct: 3, independent: 3, hints: 0, ms: 1 }], attempts: 3 } });
    expect(S.get(KB('mistakes'), [])).toEqual([]); expect(loadCoach(S, KB).book).toEqual({}); expect(loadCoach(S, KA).book.threats.status).toBe('learning');
    expect(buildProfile({ recs: S.get(KB('mistakes'), []), log: [] }).games).toBe(0);
  });
});

describe('the skill profile', () => {
  it('a new student: every area is "not enough evidence", nothing is invented', () => {
    const P = buildProfile({ recs: [], log: [] }); expect(P.games).toBe(0);
    P.areas.forEach(a => { expect(a.status).toBe('unknown'); expect(a.conf).toBe('none'); expect(a.evidence).toEqual([]); });
    expect(AREA_LIST.length).toBe(9); expect(P.areas.map(a => a.area)).toEqual(AREA_LIST);
  });
  it('one game with one mistake is NOT a weakness (one isolated mistake never diagnoses)', () => {
    const P = buildProfile({ recs: [rec('g1', 'threats'), rec('g1', 'threats', { ply: 30 })], log: log(1) });
    expect(P.games).toBe(1); expect(P.byArea.threats.status).toBe('unknown'); expect(P.byArea.threats.n).toBe(2); expect(P.byArea.threats.statusText).toMatch(/not a pattern/);
  });
  it('recurring across games → needs attention; absent over many games → strong; a single case → developing', () => {
    const { recs, log: L } = threatStudent(10); const P = buildProfile({ recs, log: L });
    expect(P.games).toBe(10); expect(P.byArea.threats.status).toBe('attention'); expect(P.byArea.threats.games).toBe(5);
    expect(P.byArea.safety.status).toBe('developing'); expect(P.byArea.safety.games).toBe(2); /* 2 of 10 games: seen twice, below the attention line */
    expect(P.byArea.tactics.status).toBe('strong'); expect(P.byArea.king.status).toBe('strong');
    const P2 = buildProfile({ recs: [rec('g1', 'blind', { cat: 'tactic', motif: 'fork' })], log: log(4) }); expect(P2.byArea.tactics.status).toBe('developing');
  });
  it('time management is judged only with clock data from 3+ games', () => {
    const noClock = buildProfile({ recs: [rec('g1', 'threats', { timeTrouble: true }), rec('g2', 'threats', { timeTrouble: true })], log: log(5) });
    expect(noClock.byArea.time.status).toBe('unknown'); expect(noClock.byArea.time.statusText).toMatch(/clock/); expect(noClock.byArea.threats.games).toBe(2);
    const clock = buildProfile({ recs: [1, 2, 3].map(i => rec('g' + i, 'hanging', { timeTrouble: true, hasClock: true, ply: 20 + i })), log: log(5), archive: [1, 2, 3].map(i => ({ id: 'g' + i, clk: [60, 50] })) });
    expect(clock.byArea.time.status).toBe('attention'); expect(clock.byArea.time.games).toBe(3); expect(clock.byArea.safety.games).toBe(0);
  });
  it('confidence grows with games and clear tactical errors; positional judgements are capped', () => {
    const { recs, log: L } = threatStudent(10); const P = buildProfile({ recs, log: L });
    expect(P.byArea.threats.conf).toBe('high'); expect(P.byArea.tactics.conf).toBe('high');
    const judged = buildProfile({ recs: Array.from({ length: 6 }, (_, i) => rec('g' + (i + 1), 'positional', { hconf: 'possible', cat: 'strategic', label: 'mistake', ply: 30 + i })), log: log(10) });
    expect(judged.byArea.positional.status).toBe('attention'); expect(['medium', 'low']).toContain(judged.byArea.positional.conf); expect(judged.byArea.positional.conf).not.toBe('high');
    expect(buildProfile({ recs: [rec('g1', 'threats')], log: log(2) }).byArea.threats.conf).toBe('low');
  });
  it('a disappearing pattern is seen as improving; a growing one as worse', () => {
    const recs = [1, 2, 3, 4].map(i => rec('g' + i, 'threats', { ply: 20 + i })); const P = buildProfile({ recs, log: log(10) });
    expect(P.byArea.threats.trend).toBe('improving'); expect(P.byArea.threats.trendText).toMatch(/Fewer/);
    const worse = buildProfile({ recs: [7, 8, 9, 10].map(i => rec('g' + i, 'threats', { ply: 20 + i })), log: log(10) }); expect(worse.byArea.threats.trend).toBe('worse');
    expect(buildProfile({ recs, log: log(5) }).byArea.threats.trend).toBeNull();
  });
  it('duplicate records and a game analysed twice do not count twice; mixed engine sources are listed', () => {
    const r = rec('g1', 'threats'); const P = buildProfile({ recs: [r, { ...r }, { ...r }], log: [...log(3), ...log(3)], archive: [{ id: 'g1', eng: 'sf' }, { id: 'g2', eng: 'radar' }] });
    expect(P.games).toBe(3); expect(P.byArea.threats.n).toBe(1); expect(P.engines.sort()).toEqual(['radar', 'sf']);
  });
  it('training that does not transfer to games is flagged', () => {
    const recs = [1, 2, 3, 4, 5, 6].map(i => rec('g' + i, 'threats', { ply: 20 + i })); const L = log(6, 10); /* games analysed on days 10–15 */
    const coachLog = [0, 2].map(i => ({ id: 's' + i, at: d(i), date: '', progId: 'p', day: 1, area: 'threats', n: 5, correct: 5, independent: 4, hints: 1, ms: 1000, items: [] }));
    const P = buildProfile({ recs, log: L, coachLog }); expect(P.byArea.threats.transfer).toBe(true); expect(P.byArea.threats.transferText).toMatch(/HABIT/);
    expect(buildProfile({ recs, log: L }).byArea.threats.transfer).toBe(false);
  });
});

describe('the honest assessment (priority)', () => {
  it('no games / too few games: insufficient, and it says so without inventing a profile', () => {
    const p0 = pickPriority(buildProfile({ recs: [], log: [] })); expect(p0.kind).toBe('insufficient'); expect(p0.area).toBeNull(); expect(p0.message).toMatch(/diagnostic/i);
    const p1 = pickPriority(buildProfile({ recs: [rec('g1', 'threats')], log: log(1) })); expect(p1.kind).toBe('insufficient'); expect(p1.message).toMatch(/One mistake is not a pattern/); expect(p1.message).toMatch(/2 more games/);
  });
  it('the recurring weakness wins, with the numbers and example positions from the student\'s own games', () => {
    const { recs, log: L } = threatStudent(10); const pr = pickPriority(buildProfile({ recs, log: L }));
    expect(pr.kind).toBe('focus'); expect(pr.area).toBe('threats'); expect(pr.games).toBe(5); expect(pr.n).toBe(5); expect(pr.certainty).toBe('confirmed');
    expect(pr.message).toMatch(/last 10 games/); expect(pr.message).toMatch(/five different games/); expect(pr.message).toMatch(/pattern/); expect(pr.message).toMatch(/memorise another opening/);
    expect(pr.evidence.length).toBeGreaterThan(0); pr.evidence.forEach(e => { expect(e.fen).toBeTruthy(); expect(e.gid).toMatch(/^g/); }); expect(pr.runnerUp).toBe('safety');
  });
  it('a hanging-piece student gets piece safety; a fork student gets tactics; uncertain judgements are marked uncertain', () => {
    const hang = pickPriority(buildProfile({ recs: [1, 2, 3, 4].map(i => rec('g' + i, 'hanging', { ply: 20 + i })), log: log(6) })); expect(hang.area).toBe('safety');
    const fork = pickPriority(buildProfile({ recs: [1, 2, 3].map(i => rec('g' + i, 'blind', { cat: 'tactic', motif: 'knight fork', shape: 'double', ply: 20 + i })), log: log(6) })); expect(fork.area).toBe('tactics');
    const pos = pickPriority(buildProfile({ recs: [1, 2, 3, 4].map(i => rec('g' + i, 'positional', { hconf: 'possible', cat: 'strategic', ply: 20 + i })), log: log(6) })); expect(pos.area).toBe('positional'); expect(pos.certainty).toBe('uncertain'); expect(pos.message).toMatch(/judgement/);
  });
  it('no recurring mistake → "none", and it credits the improvement honestly', () => {
    const pr = pickPriority(buildProfile({ recs: [rec('g1', 'threats'), rec('g4', 'hanging')], log: log(6) })); expect(pr.kind).toBe('none'); expect(pr.message).toMatch(/no mistake type repeats/);
    const gone = pickPriority(buildProfile({ recs: [1, 2, 3].map(i => rec('g' + i, 'threats', { ply: 20 + i })), log: log(12) }));
    expect(gone.kind).toBe('none'); expect(gone.message).toMatch(/Real progress/); /* 3 old games, none in the newer 6: corrected */
  });
});

describe('the personalised programme', () => {
  const prog = (recs: any[], L: any[], book = {}) => { const P = buildProfile({ recs, log: L, skills: book }); const pr = pickPriority(P); return { P, pr, prog: buildProgramme(P, pr, book, T0) }; };
  it('always five days of 15–20 minutes, each with real blocks', () => {
    for (const { prog: p } of [prog([], []), prog(threatStudent(10).recs, threatStudent(10).log), prog([rec('g1', 'threats'), rec('g4', 'hanging')], log(6))]) {
      expect(p.days.length).toBe(5); p.days.forEach((dd, i) => { expect(dd.day).toBe(i + 1); const min = dd.blocks.reduce((a, b) => a + b.min, 0); expect(min).toBeGreaterThanOrEqual(15); expect(min).toBeLessThanOrEqual(21); expect(AREAS[dd.focus]).toBeTruthy(); });
    }
  });
  it('a new student gets a diagnostic week, not a weakness programme', () => {
    const { prog: p } = prog([], []); expect(p.area).toBeNull(); expect(p.days[0].title).toMatch(/Diagnostic/); expect(p.days.some(dd => dd.blocks.some(b => b.task === 'review'))).toBe(true); expect(p.message).toMatch(/diagnostic/);
  });
  it('the programme changes with the weakness: threats, hanging pieces, forks, openings each get different work', () => {
    const count = (p, task) => p.days.reduce((a, dd) => a + dd.blocks.filter(b => b.task === task).reduce((x, b) => x + b.n, 0), 0);
    const thr = prog(threatStudent(10).recs, threatStudent(10).log).prog; const hang = prog([1, 2, 3, 4].map(i => rec('g' + i, 'hanging', { ply: 20 + i })), log(6)).prog;
    const fork = prog([1, 2, 3].map(i => rec('g' + i, 'blind', { cat: 'tactic', motif: 'knight fork', shape: 'double', ply: 20 + i })), log(6)).prog; const open = prog([1, 2, 3].map(i => rec('g' + i, 'opening', { cat: 'opening', hconf: 'possible', ply: 6 + i })), log(6)).prog;
    expect(thr.area).toBe('threats'); expect(hang.area).toBe('safety'); expect(fork.area).toBe('tactics'); expect(open.area).toBe('opening');
    expect(count(thr, 'threat')).toBeGreaterThan(count(hang, 'threat')); expect(count(hang, 'loose')).toBeGreaterThan(count(thr, 'loose')); expect(count(fork, 'shape')).toBeGreaterThan(count(thr, 'shape'));
    expect(open.days.filter(dd => dd.blocks.some(b => b.task === 'openings')).length).toBeGreaterThanOrEqual(2); expect(thr.days.some(dd => dd.blocks.some(b => b.task === 'openings'))).toBe(false);
    expect(new Set([thr, hang, fork, open].map(p => JSON.stringify(p.days.map(dd => dd.title)))).size).toBe(4);
    expect(thr.message).toMatch(/one weakness this week/); expect(thr.days[4].blocks.every(b => !b.hints)).toBe(true); /* day 5 = independent test */
  });
  it('an improving student gets harder work: more positions, fewer hints', () => {
    const { recs, log: L } = threatStudent(10); const lv1 = prog(recs, L).prog;
    const lv3 = prog(recs, L, { threats: { ...emptySkill('threats'), status: 'mastered', level: 3, sessions: [{ at: 1, n: 5, correct: 5, independent: 5, hints: 0, ms: 1 }], attempts: 5 } }).prog;
    expect(lv3.level).toBe(3); expect(lv1.level).toBe(1); expect(lv3.days[0].blocks[0].n).toBeGreaterThan(lv1.days[0].blocks[0].n); expect(lv3.days[0].blocks[0].hints).toBe(false); expect(lv1.days[0].blocks[0].hints).toBe(true); expect(lv3.message).toMatch(/harder/);
  });
  it('today = the first day not done; the week ends after 7 days; a changed priority refreshes an untouched programme', () => {
    const { P, pr, prog: p } = prog(threatStudent(10).recs, threatStudent(10).log);
    expect(todayOf(p, T0).day.day).toBe(1); const done = { ...p, days: p.days.map((dd, i) => (i < 2 ? { ...dd, done: { at: T0, correct: 3, n: 4, hints: 1, independent: 2, ms: 1 } } : dd)) };
    expect(todayOf(done, T0 + DAY).day.day).toBe(3); expect(todayOf(p, T0 + 8 * DAY).weekOver).toBe(true); expect(programmeStale(p, pr, T0 + 8 * DAY)).toBe('week-over');
    expect(programmeStale(p, pr, T0 + DAY)).toBe('none'); expect(programmeStale(null, pr)).toBe('none');
    const other = pickPriority(buildProfile({ recs: [1, 2, 3, 4].map(i => rec('g' + i, 'hanging', { ply: 20 + i })), log: log(6) }));
    expect(programmeStale(p, other, T0 + DAY)).toBe('priority-changed'); expect(programmeStale(done, other, T0 + DAY)).toBe('none'); void P;
  });
});

describe('the lesson: tasks, hints, grading', () => {
  it('every built-in position makes a valid task with three hints and a solution', () => {
    for (const b of BUILTIN) {
      const o = { id: b.id, title: b.title, own: false };
      const t = b.kind === 'threat' ? threatTask(b.fen, o) : b.kind === 'loose' ? looseTask(b.fen, o) : b.kind === 'reply' ? replyTask(b.fen, o) : moveTask(b.kind, b.fen, o);
      expect(t, b.id).not.toBeNull(); expect(t.hints.length).toBe(3); t.hints.forEach(h => expect(h.length).toBeGreaterThan(10)); expect(t.explain.length).toBeGreaterThan(10);
      if (t.kind === 'threat' || t.kind === 'loose') expect(t.truth.length).toBeGreaterThan(0); if (t.kind === 'reply') expect(t.choices.filter(c => c.ok).length).toBe(1); if (t.kind === 'safe' || t.kind === 'best') expect(t.sol.length).toBeGreaterThan(0);
      expect(t.hintSquares[2].length).toBeGreaterThan(0); /* hint 3 points at squares */
    }
  });
  it('threat task: the rook attacks the loose bishop; right tap, wrong tap; hints get more specific', () => {
    const t = threatTask('4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', { id: 'x', title: 't', own: false });
    const d1 = 3; expect(t.truth).toEqual([d1]); expect(gradeTask(t, { squares: [d1] }).ok).toBe(true); expect(gradeTask(t, { squares: [5] }).ok).toBe(false);
    expect(t.hints[0]).toMatch(/every enemy piece/); expect(t.hints[2]).toMatch(/bishop on d1/); expect(t.hintSquares[1]).toContain(35); /* d5 */
  });
  it('loose task needs all of them and nothing else; reply task is multiple choice; move tasks use the engine', () => {
    const l = looseTask('4k3/8/8/8/8/1N6/8/4K2R w - - 0 1', { id: 'l', title: 'l', own: false }); expect(l.truth.sort()).toEqual([7, 17].sort());
    expect(gradeTask(l, { squares: [7, 17] }).ok).toBe(true); expect(gradeTask(l, { squares: [7] }).ok).toBe(false); expect(gradeTask(l, { squares: [7, 17, 4] }).ok).toBe(false);
    const r = replyTask('4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', { id: 'r', title: 'r', own: false }); const ok = r.choices.findIndex(c => c.ok); expect(r.choices[ok].san).toBe('Rxd1+'); expect(gradeTask(r, { choice: ok }).ok).toBe(true); expect(gradeTask(r, { choice: (ok + 1) % r.choices.length }).ok).toBe(false);
    const s = moveTask('safe', '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', { id: 's', title: 's', own: false }); const B = new Board(s.fen); const legal = B.moves();
    const ke2 = legal.find(m => uci(m) === 'f1e2'); const bad = legal.find(m => uci(m) === 'f1g2'); expect(gradeTask(s, { move: ke2 }).ok).toBe(true); const g = gradeTask(s, { move: bad }); expect(g.ok).toBe(false); expect(g.text).toMatch(/not safe/);
  });
  it('a session uses the student\'s own positions first, then built-ins, never the same position twice; a new student still gets work', () => {
    const { recs, log: L } = threatStudent(10); const P = buildProfile({ recs, log: L }); const pr = pickPriority(P); const p = buildProgramme(P, pr, {}, T0);
    const S = buildSession(p.days[0], { recs, now: T0 }); expect(S.length).toBeGreaterThanOrEqual(6); expect(S[0].own).toBe(true); expect(S[0].kind).toBe('threat');
    expect(new Set(S.map(t => t.fen + t.kind)).size).toBe(S.length); S.forEach(t => { expect(t.question.length).toBeGreaterThan(10); expect(t.ja.length).toBeGreaterThan(2); });
    const fresh = buildSession(buildProgramme(buildProfile({ recs: [], log: [] }), pickPriority(buildProfile({ recs: [], log: [] })), {}, T0).days[0], { recs: [], now: T0 });
    expect(fresh.length).toBeGreaterThanOrEqual(5); fresh.forEach(t => expect(t.own).toBe(false));
  });
  it('due skills add revision tasks at the end of the lesson', () => {
    const P = buildProfile({ recs: [], log: [] }); const p = buildProgramme(P, pickPriority(P), {}, T0);
    const book = { safety: { ...emptySkill('safety'), status: 'learning', sessions: [{ at: T0 - 3 * DAY, n: 3, correct: 2, independent: 1, hints: 2, ms: 1 }], attempts: 3, due: T0 - DAY } };
    const S = buildSession(p.days[0], { recs: [], book, now: T0 }); expect(S[S.length - 1].revision).toBe(true); expect(S[S.length - 1].area).toBe('safety'); expect(dueSkills(book, T0)).toEqual(['safety']);
    expect(dueSkills({ safety: emptySkill('safety') }, T0)).toEqual([]); /* a brand-new skill is never "due" */
  });
});

describe('mastery and spaced repetition', () => {
  const ses = (day: number, n: number, correct: number, independent = correct, hints = 0) => ({ at: d(day), n, correct, independent, hints, ms: 60000 });
  it('30% → 60% → 85% → 90%: learning, learning, learning, improving — then ready, then mastered only with retention and game evidence', () => {
    let s = updateSkill(undefined, 'tactics', ses(0, 10, 3, 2, 8)); expect(s.status).toBe('learning'); expect(s.interval).toBe(1); expect(s.due).toBe(d(1));
    s = updateSkill(s, 'tactics', ses(1, 10, 6, 5, 4)); expect(s.status).toBe('learning');
    s = updateSkill(s, 'tactics', ses(2, 10, 8, 8, 1)); expect(s.status).toBe('learning'); expect(s.passes).toBe(1); expect(s.interval).toBe(INTERVALS[0]);
    s = updateSkill(s, 'tactics', ses(4, 10, 9, 9, 0)); expect(s.status).toBe('improving'); expect(s.level).toBe(2); expect(s.interval).toBe(INTERVALS[1]);
    s = updateSkill(s, 'tactics', ses(8, 10, 9, 9, 0)); expect(s.status).toBe('ready'); expect(s.readyAt).toBe(d(8));
    /* one more good session the next day: still only "ready" (no retention gap, no games) */
    s = updateSkill(s, 'tactics', ses(9, 10, 10, 10, 0)); expect(s.status).toBe('ready');
    /* 6 days later, still right without hints, but no games yet → ready (one retention pass) */
    s = updateSkill(s, 'tactics', ses(15, 10, 9, 9, 0)); expect(s.status).toBe('ready'); expect(s.retention).toBe(1);
    /* with 3 clean games since it became ready → mastered */
    const m = updateSkill(s, 'tactics', ses(21, 10, 9, 9, 0), { games: 3, bad: 0 }); expect(m.status).toBe('mastered'); expect(m.level).toBe(3); expect(m.interval).toBe(30);
    /* or without games: a second retention pass */
    const m2 = updateSkill(s, 'tactics', ses(21, 10, 9, 9, 0)); expect(m2.status).toBe('mastered'); expect(m2.retention).toBe(2);
    expect(trainingTrend(s).improving).toBe(true); expect(trainingTrend(s).rates[0]).toBe(30); expect(trainingTrend(s).text).toMatch(/clear improvement/);
  });
  it('one solved puzzle never makes a skill mastered; a failed session drops a ready skill to revision', () => {
    const one = updateSkill(undefined, 'threats', ses(0, 1, 1, 1, 0)); expect(one.status).toBe('learning'); expect(one.passes).toBe(0); /* 1 position is not even a pass */
    let s = emptySkill('threats'); for (const k of [0, 2, 5]) s = updateSkill(s, 'threats', ses(k, 6, 6, 6, 0)); expect(s.status).toBe('ready');
    const f = updateSkill(s, 'threats', ses(6, 6, 2, 1, 5)); expect(f.status).toBe('revision'); expect(f.readyAt).toBeNull(); expect(f.interval).toBe(1);
    const f2 = updateSkill(f, 'threats', ses(7, 6, 2, 1, 5)); expect(f2.status).toBe('revision');
  });
  it('puzzles right but the mistake keeps appearing in games → needs revision (training ≠ games)', () => {
    let s = emptySkill('threats'); for (const k of [0, 2, 5]) s = updateSkill(s, 'threats', ses(k, 6, 6, 6, 0)); expect(s.status).toBe('ready');
    const r = updateSkill(s, 'threats', ses(12, 6, 6, 6, 0), { games: 2, bad: 1 }); expect(r.status).toBe('revision');
    /* and checkGames catches it when a new game is analysed, without a session */
    const recs = [rec('g9', 'threats', { ply: 21 })]; const L = [{ gid: 'g9', d: '2026.10.09', at: d(9) }];
    const book = checkGames({ threats: s }, recs, L, d(10)); expect(book.threats.status).toBe('revision'); expect(book.threats.level).toBe(1);
    expect(checkGames({ threats: s }, [], L, d(10)).threats.status).toBe('ready'); /* clean game: unchanged */
    const same = { threats: s }; expect(checkGames(same, [rec('g1', 'threats')], [{ gid: 'g1', d: '', at: d(1) }], d(10))).toBe(same); /* the game was BEFORE ready: nothing changes */
  });
  it('intervals grow 1 · 2 · 4 · 7 · 14 · 30 days with consecutive passes', () => {
    let s = emptySkill('safety'); const got: number[] = [];
    for (let k = 0; k < 7; k++) { s = updateSkill(s, 'safety', ses(k, 5, 5, 5, 0)); got.push(s.interval); }
    expect(got).toEqual([1, 2, 4, 7, 14, 30, 30]); expect(s.due - s.lastAt).toBe(30 * DAY); expect(s.status).toBe('ready'); /* daily sessions alone never reach mastered: retention needs days between */
  });
  it('a finished session is summarised, stored and applied to the focus skill and to the revision skills separately', () => {
    const S = mem(); const K = k => 'radar.s.g7-1-12.' + k; const P = buildProfile({ recs: [], log: [] }); const p = buildProgramme(P, pickPriority(P), {}, T0);
    const items = [{ id: 'a', kind: 'threat', area: 'threats', fen: 'f', own: false, ok: true, hints: 0, tries: 1, ms: 5000 }, { id: 'b', kind: 'threat', area: 'threats', fen: 'f2', own: false, ok: true, hints: 2, tries: 1, ms: 9000 }, { id: 'c', kind: 'loose', area: 'safety', fen: 'f3', own: false, ok: false, hints: 3, tries: 2, ms: 20000 }, { id: 'd', kind: 'loose', area: 'safety', fen: 'f4', own: false, ok: true, hints: 0, tries: 1, ms: 3000, revision: true }];
    const s = finishSession(p, p.days[0], items, T0); expect(s.n).toBe(3); expect(s.correct).toBe(2); expect(s.independent).toBe(1); expect(s.hints).toBe(5); expect(s.ms).toBe(37000); expect(s.area).toBe('threats'); expect(s.date).toBe('2026.11.01');
    expect(saveSession(S, K, s)).toBe(true); expect(loadCoach(S, K).log.length).toBe(1); expect(saveSession(S, K, s)).toBe(true); expect(loadCoach(S, K).log.length).toBe(1); /* same id: replaced, not doubled */
    const book = applySession({}, s, [], []); expect(book.threats.attempts).toBe(3); expect(book.threats.correct).toBe(2); expect(book.threats.independent).toBe(1); expect(book.safety.attempts).toBe(1); expect(book.safety.correct).toBe(1);
    expect(S.get(K('coach.log'), [])[0].items.length).toBe(4);
  });
});

describe('improvement in real games (the weekly review)', () => {
  it('needs 3 games since the week began; then compares before and after', () => {
    const recs = [1, 2, 3, 4, 5, 6].map(i => rec('g' + i, 'threats', { ply: 20 + i })); const L = log(6);
    const P = buildProfile({ recs, log: L }); const pr = pickPriority(P); const p = buildProgramme(P, pr, {}, d(6)); expect(p.area).toBe('threats');
    const sess = { id: 's1', at: d(6), date: '', progId: p.id, day: 1, area: 'threats', n: 5, correct: 4, independent: 3, hints: 1, ms: 1, items: [] };
    const early = weeklyReview(p, recs, L, [sess]); expect(early.enough).toBe(false); expect(early.text).toMatch(/3 games/); expect(early.sessions).toBe(1);
    const after = [...L, ...[7, 8, 9].map(i => ({ gid: 'g' + i, d: '', at: d(i) }))];
    const good = weeklyReview(p, recs, after, [sess]); expect(good.enough).toBe(true); expect(good.improved).toBe(true); expect(good.before).toEqual({ games: 6, bad: 6 }); expect(good.after).toEqual({ games: 3, bad: 0 }); expect(good.text).toMatch(/Real improvement/);
    const bad = weeklyReview(p, [...recs, rec('g7', 'threats', { ply: 27 }), rec('g8', 'threats', { ply: 28 }), rec('g9', 'threats', { ply: 29 })], after, [sess]); expect(bad.improved).toBe(false); expect(bad.text).toMatch(/Not yet/);
    expect(weeklyReview(null, recs, L, []).enough).toBe(false);
  });
  it('a new analysed game changes the next assessment', () => {
    const base = [1, 2, 3].map(i => rec('g' + i, 'hanging', { ply: 20 + i })); const L = log(4);
    expect(pickPriority(buildProfile({ recs: base, log: L })).area).toBe('safety');
    const more = [...base, ...[4, 5, 6, 7].map(i => rec('g' + i, 'threats', { ply: 20 + i, label: 'blunder' }))];
    expect(pickPriority(buildProfile({ recs: more, log: log(8) })).area).toBe('threats');
  });
});

describe('storage: corrupted records, legacy data, backup', () => {
  it('an empty or corrupted training record never breaks the coach', () => {
    const S = mem(); const K = k => 'radar.s.g7-1-1.' + k;
    expect(loadCoach(S, K)).toEqual({ prog: null, book: {}, log: [] });
    S.m[K('coach.prog')] = '{"v":1,"days":"nope"}'; S.m[K('coach.skills')] = '[1,2,3]'; S.m[K('coach.log')] = '{"x":1}';
    expect(loadCoach(S, K)).toEqual({ prog: null, book: {}, log: [] });
    S.m[K('coach.skills')] = JSON.stringify({ threats: { area: 'threats', status: 'bogus' }, safety: { ...emptySkill('safety'), status: 'learning', sessions: [{ at: 1, n: 2 }, null, 'x'] } });
    S.m[K('coach.log')] = JSON.stringify([null, { id: 's', at: 1, n: 2, area: 'nowhere', items: [] }, { id: 's2', at: 1, n: 2, area: 'threats', items: [] }]);
    const C = loadCoach(S, K); expect(C.book.threats).toBeUndefined(); expect(C.book.safety.status).toBe('learning'); expect(C.book.safety.sessions.length).toBe(1); expect(C.log.length).toBe(1);
    S.m[K('coach.prog')] = 'not json'; expect(loadCoach(S, K).prog).toBeNull();
  });
  it('legacy shared data is offered to a signed-in student, never assigned silently; the shared copy stays', () => {
    const S = mem(); const LK = k => 'radar.' + k; const K = k => 'radar.s.g7-1-12.' + k; const K2 = k => 'radar.s.g7-1-13.' + k;
    S.set(LK('mistakes'), [rec('g1', 'threats')]); S.set(LK('archive'), [{ id: 'g1', eng: 'radar' }]); S.set(LK('games'), []);
    const o = legacyOffer(S, K, LK); expect(o.offer).toBe(true); expect(o.games).toBe(1); expect(o.mistakes).toBe(1);
    expect(legacyOffer(S, LK, LK).offer).toBe(false); /* the shared profile itself: nothing to claim */
    expect(S.get(K('mistakes'), []).length).toBe(0); /* nothing moved by itself */
    declineLegacy(S, K2); expect(legacyOffer(S, K2, LK).offer).toBe(false); expect(S.get(K2('mistakes'), []).length).toBe(0);
    const r = claimLegacy(S, K, LK); expect(r.ok).toBe(true); expect(S.get(K('mistakes'), []).length).toBe(1); expect(S.get(K('archive'), []).length).toBe(1);
    expect(S.get(LK('mistakes'), []).length).toBe(1); /* the legacy copy is preserved */ expect(legacyOffer(S, K, LK).offer).toBe(false);
    S.set(K2('mistakes'), [rec('g5', 'hanging')]); expect(legacyOffer(S, K2, LK).offer).toBe(false); /* a student with own data is never asked */
  });
  it('the coach data travels with the backup', () => {
    COACH_KEYS.forEach(k => expect(BACKUP_KEYS).toContain(k));
    const S = mem(); const K = k => 'radar.t.' + k; S.set(K('coach.skills'), { threats: emptySkill('threats') }); S.set(K('coach.log'), [{ id: 's1', at: 1 }]);
    const bk = exportBackup(S, K, 'teacher'); expect(bk.data['coach.skills'].threats.area).toBe('threats'); expect(bk.data['coach.log'].length).toBe(1);
  });
});
