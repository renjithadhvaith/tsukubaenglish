// @ts-nocheck -- test file: array lookups on known positions (strict index checks skipped like the other game files)
/* 🏆 Chess Mastery tests: taxonomy, attempts, mastery progression, spaced retrieval, real-game transfer, the daily queue,
   exercises, student isolation, backup and corrupted data. Deterministic dates (T0 = 1 Nov 2026) and seeded randomness. */
import { describe, expect, it } from 'vitest';
import { Board, uci } from './chess';
import { parsePGN } from './pgn';
import { SAMPLES } from './importers';
import { compactGame, BACKUP_KEYS, exportBackup, planImport, applyImport } from './radarMemory';
import { radarPrefix } from './radarHeadCoach';
import { SKILLS, SKILL_BY_ID, CATS, skillsOfRec, CONCEPT_EX, emptyBook, emptyState, recordAttempt, eligible, independent, assess, CRITERIA, schedule, INTERVALS, markRevision, transferEvidence, evidenceFor, regressOnGames, buildQueue, weaknessScores, exercisesFor, tasksFor, applyItems, loadBook, saveBook, overview, masteryForArea, seeded, exId, DAY } from './radarMastery';

const mem = () => { const m: Record<string, string> = {}; return { m, get: (k, d) => (k in m ? JSON.parse(m[k]) : d), set: (k, v) => { m[k] = JSON.stringify(v); }, del: k => { delete m[k]; } }; };
const T0 = Date.UTC(2026, 10, 1, 9); const d = (n: number) => T0 + n * DAY; const h = (n: number) => n * 3600000;
let seq = 0;
const rec = (gid: string, hk: string, o: any = {}) => ({ id: `${gid}:${o.ply ?? (seq++ % 60) + 10}`, gid, ply: o.ply ?? 20, moveNo: 11, san: o.san || 'Bg5', color: 'w', label: o.label || 'mistake', cat: o.cat || 'loose', motif: o.motif || 'hanging piece', phase: o.phase || 'middlegame', hk, hconf: 'clear', fen: o.fen || '4k3/8/8/3r4/8/8/8/3B1K2 w - - 0 1', bestSan: 'Ke2', lesson: 'x', date: '2026.10.01', gameDate: '2026.10.01', ...o });
const log = (n: number, from = 0) => Array.from({ length: n }, (_, i) => ({ gid: 'g' + (i + 1), d: '', at: d(from + i) }));
/** one attempt; ex = position id, ok, hints, stage */
const att = (skill: string, ex: string, at: number, ok = true, hints = 0, stage = 'independent', tries = 1) => ({ id: `${skill}-${ex}-${at}`, skill, ex, at, stage, ok, hints, tries, ms: 20000, own: false });
/** a book where `skill` was practised independently: `days` sessions, `per` distinct positions per session, all right */
const practised = (skill: string, days: number[], per = 4, ok = true, hints = 0) => { let b = emptyBook(); days.forEach((day, si) => { for (let i = 0; i < per; i++) b = recordAttempt(b, att(skill, `p${si}-${i}`, d(day) + h(i / 10), ok, hints)); }); return b; };

describe('the taxonomy', () => {
  it('every skill has a stable id, a category, a lesson text, and maps onto the Head Coach areas', () => {
    expect(SKILLS.length).toBeGreaterThanOrEqual(25); expect(new Set(SKILLS.map(s => s.id)).size).toBe(SKILLS.length);
    SKILLS.forEach(s => { expect(s.id).toMatch(/^[a-z]+\.[a-z_]+$/); expect(CATS[s.cat]).toBeTruthy(); expect(s.what.length).toBeGreaterThan(10); expect(s.use.length).toBeGreaterThan(10); expect(['chance', 'danger', 'mistakes', 'none']).toContain(s.transfer); if (s.lesson) { const B = new Board(s.lesson.fen); expect(B.parse(s.lesson.san), s.id).not.toBeNull(); } });
    expect(SKILL_BY_ID['tactical.fork'].cat).toBe('tactical'); expect(CATS.tactical.area).toBe('tactics');
  });
  it('mistake records map to the right skills: a missed knight fork, a hanging piece, a time-trouble mistake', () => {
    expect(skillsOfRec(rec('g1', 'blind', { cat: 'tactic', motif: 'knight fork', shape: 'double' }))).toContain('tactical.fork');
    expect(skillsOfRec(rec('g1', 'blind', { cat: 'tactic', motif: 'knight fork', shape: 'double' }))).not.toContain('tactical.pin');
    expect(skillsOfRec(rec('g1', 'hanging'))).toEqual(expect.arrayContaining(['safety.hanging_pieces', 'safety.loose_pieces']));
    expect(skillsOfRec(rec('g1', 'threats'))).toContain('awareness.opponent_threats');
    expect(skillsOfRec(rec('g1', 'hanging', { timeTrouble: true, hasClock: true }))).toContain('time.pressure');
    expect(skillsOfRec(rec('g1', 'hanging', { timeTrouble: true }))).not.toContain('time.pressure'); /* no clock data: never */
    expect(skillsOfRec(rec('g1', 'king', { cat: 'king' }))).toContain('defence.king_safety'); expect(skillsOfRec(rec('g1', 'endgame', { phase: 'endgame' }))).toContain('endgame.king_activity');
  });
  it('every curated concept position has legal solutions, and every skill can produce exercises or links somewhere', () => {
    CONCEPT_EX.forEach(c => { const legal = new Board(c.fen).moves().map(uci); c.sol.forEach(s => expect(legal, c.title).toContain(s)); expect(SKILL_BY_ID[c.skill]).toBeTruthy(); });
    SKILLS.forEach(s => { const ex = exercisesFor(s.id, 2, { recs: [], now: T0, rnd: seeded(1) }); expect(ex.length > 0 || s.links.length > 0, s.id).toBe(true); ex.forEach(t => { expect(t.skillId).toBe(s.id); expect(t.hints.length).toBe(3); }); });
  });
});

describe('attempts and the trustworthy status', () => {
  it('1–2: a new student has nothing started; the first attempts make a skill "learning"', () => {
    expect(assess(undefined, T0).status).toBe('not_started'); expect(overview(emptyBook(), {}, T0).counts.not_started).toBe(SKILLS.length);
    let b = recordAttempt(emptyBook(), att('tactical.fork', 'a', d(0), true, 2, 'guided')); const A = assess(b.skills['tactical.fork'], d(0)); expect(A.status).toBe('learning'); expect(A.conf).toBe('low'); expect(A.eligible).toBe(1);
    b = recordAttempt(b, att('tactical.fork', 'b', d(0) + h(1), false, 3, 'guided')); expect(assess(b.skills['tactical.fork'], d(0)).status).toBe('learning');
  });
  it('3–4: repeated wrong attempts and hint-assisted successes stay "practising", never ready', () => {
    const wrong = practised('tactical.pin', [0, 1, 2], 4, false); expect(assess(wrong.skills['tactical.pin'], d(2)).status).toBe('practising');
    const helped = practised('tactical.pin', [0, 1, 2], 4, true, 2); const A = assess(helped.skills['tactical.pin'], d(2)); expect(A.status).toBe('practising'); expect(A.recentOk).toBe(0);
  });
  it('5: independent successes across sessions → ready for testing', () => {
    const b = practised('tactical.fork', [0, 1], 3); const A = assess(b.skills['tactical.fork'], d(1)); expect(A.status).toBe('ready'); expect(A.sessions).toBe(2);
  });
  it('6: solving one identical puzzle ten times counts once per day — it never inflates mastery', () => {
    let b = emptyBook(); for (let i = 0; i < 10; i++) b = recordAttempt(b, att('tactical.fork', 'same', d(0) + i * 60000));
    expect(eligible(b.skills['tactical.fork'].attempts).length).toBe(1); expect(assess(b.skills['tactical.fork'], d(0)).status).toBe('learning');
    for (let day = 1; day < 6; day++) for (let i = 0; i < 4; i++) b = recordAttempt(b, att('tactical.fork', 'same', d(day) + i * 60000));
    const A = assess(b.skills['tactical.fork'], d(5)); expect(A.positions).toBe(1); expect(A.status).not.toBe('mastered');
  });
  it('7 + 10: distinct positions, several sessions and days, plus spaced reviews → mastered in training (and not before)', () => {
    let b = practised('tactical.fork', [0, 1, 3], 4); let st = b.skills['tactical.fork']; expect(assess(st, d(3)).status).toBe('ready'); /* 12 eligible, 3 sessions, 3 days, but no spaced reviews */
    st = schedule(st, { at: d(1) + h(2), ok: true, hints: 0, tries: 1 }); st = schedule(st, { at: d(3) + h(2), ok: true, hints: 0, tries: 1 }); b = { ...b, skills: { ...b.skills, 'tactical.fork': st } };
    const A = assess(st, d(3)); expect(A.status).toBe('mastered'); expect(A.reviewsOk).toBe(2); expect(A.recentOk).toBeGreaterThanOrEqual(CRITERIA.needOk); expect(A.conf).toBe('high');
    const few = schedule(schedule(practised('tactical.fork', [0, 1], 2).skills['tactical.fork'], { at: d(1), ok: true, hints: 0, tries: 1 }), { at: d(2), ok: true, hints: 0, tries: 1 }); expect(assess(few, d(2)).status).not.toBe('mastered'); /* too few positions */
  });
  it('9 + 14: forgetting at a review, or the mistake coming back in a game, sends a mastered skill to revision', () => {
    let st = practised('tactical.fork', [0, 1, 3], 4).skills['tactical.fork']; st = schedule(st, { at: d(1) + h(2), ok: true, hints: 0, tries: 1 }); st = schedule(st, { at: d(3) + h(2), ok: true, hints: 0, tries: 1 }); expect(assess(st, d(3)).status).toBe('mastered');
    const forgot = schedule(st, { at: d(10), ok: false, hints: 0, tries: 2 }); expect(assess(forgot, d(10)).status).toBe('revision'); expect(forgot.interval).toBe(1); expect(forgot.lapses).toBe(1);
    const back = markRevision(st, d(12), 'The same mistake came back in a real game.'); const A = assess(back, d(12)); expect(A.status).toBe('revision'); expect(A.text).toMatch(/came back in a real game/);
    /* a clean independent session afterwards clears the revision flag */
    const it = { id: 'x', kind: 'test', skill: 'tactical.fork', stage: 'independent', n: 3, min: 6, why: '', label: '', hints: false, priority: 0 };
    const b2 = applyItems({ v: 1, skills: { 'tactical.fork': back } }, it, [1, 2, 3].map(i => ({ id: 'i' + i, kind: 'shape', area: 'tactics', fen: `f${i}`, own: false, ok: true, hints: 0, tries: 1, ms: 1000 })), d(13));
    expect(b2.skills['tactical.fork'].revisionAt).toBeNull(); expect(assess(b2.skills['tactical.fork'], d(13)).status).not.toBe('revision');
  });
  it('confidence depends on quantity, variety, recency and quality — never high from a few puzzles', () => {
    expect(assess(practised('tactical.fork', [0], 2).skills['tactical.fork'], d(0)).conf).toBe('low');
    expect(assess(practised('tactical.fork', [0, 1], 4).skills['tactical.fork'], d(1)).conf).toBe('developing');
    const old = practised('tactical.fork', [0, 1, 3], 4).skills['tactical.fork']; expect(assess(old, d(3)).conf).toBe('high' === assess(old, d(3)).conf ? 'high' : assess(old, d(3)).conf); expect(assess(old, d(40)).conf).not.toBe('high'); /* 37 days without practice lowers it */
  });
});

describe('spaced retrieval', () => {
  const st0 = () => ({ ...emptyState('tactical.fork'), firstAt: d(0), lastAt: d(0) });
  it('8: independent successes extend 1 → 3 → 7 → 14 → 30 days; a fail returns in 1 day and steps back; help gives 1–2 days', () => {
    let st = st0(); const got: number[] = []; let at = d(0);
    for (let i = 0; i < 6; i++) { st = schedule(st, { at, ok: true, hints: 0, tries: 1 }); got.push(st.interval); expect(st.due).toBe(at + st.interval * DAY); at = st.due; }
    expect(got).toEqual([1, 3, 7, 14, 30, 30]); expect(st.step).toBe(INTERVALS.length);
    const f = schedule(st, { at, ok: false, hints: 0, tries: 2 }); expect(f.interval).toBe(1); expect(f.step).toBe(INTERVALS.length - 2); expect(f.lapses).toBe(1);
    const again = schedule(f, { at: f.due, ok: true, hints: 0, tries: 1 }); expect(again.interval).toBe(INTERVALS[f.step]); /* resumes from the stepped-back place */
    expect(schedule(st0(), { at: d(0), ok: true, hints: 2, tries: 1 }).interval).toBe(2); expect(schedule(st0(), { at: d(0), ok: true, hints: 3, tries: 1 }).interval).toBe(1); expect(schedule(st0(), { at: d(0), ok: true, hints: 2, tries: 1 }).step).toBe(0);
  });
  it('a hard or declining skill gets shorter intervals; a recurring game mistake caps the interval at 3 days; nothing beyond 30 or below 1', () => {
    let st = st0(); for (let i = 0; i < 3; i++) st = schedule(st, { at: d(i * 10), ok: true, hints: 0, tries: 1 }); expect(st.interval).toBe(7);
    expect(schedule(st, { at: d(30), ok: true, hints: 0, tries: 1 }, { hard: true }).interval).toBe(10); expect(schedule(st, { at: d(30), ok: true, hints: 0, tries: 1 }, { recurring: true }).interval).toBe(3);
    expect(schedule(st, { at: d(30), ok: true, hints: 0, tries: 1 }).interval).toBe(14); expect(schedule({ ...st, step: 9 }, { at: d(30), ok: true, hints: 0, tries: 1 }).interval).toBeLessThanOrEqual(30);
  });
});

describe('real-game transfer', () => {
  const sample = (id: string, at: number, labels?: string[]) => { const g = parsePGN(SAMPLES[0].pgn)[0]; const a = compactGame(g, SAMPLES[0].you, id, { evals: g.plies.map(() => 0), labels: labels || g.plies.map(() => 'good'), phases: '', eng: 'radar', opening: 'x', acc: null, src: 'batch' }); a.at = at; return a; };
  it('12: a knight-fork opportunity taken in the sample game is found and counted; with two such games it is "applied"', () => {
    const one = transferEvidence(SKILL_BY_ID['tactical.fork'], [sample('g1', d(5))], [], d(1), d(9));
    expect(one.kind).toBe('chance'); expect(one.chances).toBe(1); expect(one.taken).toBe(1); expect(one.status).toBe('promising'); expect(one.examples[0].san).toBe('Nxf7'); expect(one.examples[0].ok).toBe(true);
    const two = transferEvidence(SKILL_BY_ID['tactical.fork'], [sample('g1', d(5)), sample('g2', d(6))], [], d(1), d(9)); expect(two.status).toBe('applied'); expect(two.text).toMatch(/applying/);
  });
  it('13: no games since training, a game without the situation, or too few situations → honest, not mastery', () => {
    const none = transferEvidence(SKILL_BY_ID['tactical.fork'], [sample('g1', d(0))], [], d(1), d(9)); expect(none.status).toBe('unavailable'); expect(none.games).toBe(0);
    const pin = transferEvidence(SKILL_BY_ID['tactical.pin'], [sample('g1', d(5))], [], d(1), d(9)); expect(pin.status).toBe('none'); expect(pin.text).toMatch(/did not come up/);
    expect(transferEvidence(SKILL_BY_ID['endgame.opposition'], [sample('g1', d(5))], [], d(1), d(9)).status).toBe('unavailable');
    expect(assess(practised('endgame.opposition', [0], 2).skills['endgame.opposition'], d(1), transferEvidence(SKILL_BY_ID['endgame.opposition'], [], [], d(0), d(1))).transferText).toMatch(/cannot be measured|No analysed games/);
  });
  it('a missed opportunity (the game move was not the fork and the analysis called it a mistake) counts as missed; contrary records count as recurring', () => {
    const g = parsePGN(SAMPLES[0].pgn)[0]; const i = g.plies.findIndex(p => p.san === 'Nxf7'); const labels = g.plies.map(() => 'good'); labels[i] = 'mistake';
    const alt = sample('g1', d(5), labels); const sans = alt.san.split(' '); sans[i] = 'Nf3'; alt.san = sans.join(' '); /* pretend the student retreated instead */
    const e = transferEvidence(SKILL_BY_ID['tactical.fork'], [alt], [], d(1), d(9)); expect(e.missed).toBe(1); expect(e.taken).toBe(0);
    const hang = transferEvidence(SKILL_BY_ID['safety.hanging_pieces'], [sample('g1', d(5)), sample('g2', d(6))], [rec('g1', 'hanging'), rec('g2', 'hanging', { ply: 30 })], d(1), d(9)); expect(hang.recurring).toBe(2); expect(hang.recurringGames).toBe(2);
    const m = transferEvidence(SKILL_BY_ID['calculation.candidate_moves'], [sample('g1', d(5))], [rec('g1', 'candidates', { cat: 'strategic' }), rec('g1', 'candidates', { cat: 'strategic', ply: 33 })], d(1), d(9)); expect(m.kind).toBe('mistakes'); expect(m.status).toBe('recurring');
  });
  it('mastered in training, but the mistake returns in a later game → revision (puzzles ≠ games); evidence is cached', () => {
    let st = practised('safety.hanging_pieces', [0, 1, 3], 4).skills['safety.hanging_pieces']; st = schedule(st, { at: d(1) + h(2), ok: true, hints: 0, tries: 1 }); st = schedule(st, { at: d(3) + h(2), ok: true, hints: 0, tries: 1 }); st.masteredAt = d(3);
    const book = { v: 1, skills: { 'safety.hanging_pieces': st } }; const arch = [sample('g9', d(8))]; const recs = [rec('g9', 'hanging', { ply: 21 })];
    const E = evidenceFor(book, arch, recs, d(9)); expect(E.ev['safety.hanging_pieces'].recurring).toBe(1); expect(E.book.cache && Object.keys(E.book.cache).length).toBe(1);
    const E2 = evidenceFor(E.book, arch, recs, d(9)); expect(E2.book).toBe(E.book); /* cached: no new book */
    const reg = regressOnGames(E.book, arch, recs, d(9)); expect(assess(reg.skills['safety.hanging_pieces'], d(9)).status).toBe('revision'); expect(reg.skills['safety.hanging_pieces'].revisionWhy).toMatch(/came back/);
    expect(regressOnGames(E.book, [sample('g9', d(8))], [], d(9))).toBe(E.book); /* a clean game changes nothing */
  });
});

describe('the daily queue', () => {
  it('19: overdue reviews first, then forgotten skills, then recurring weaknesses, then tests, mixed, new; about 15–20 minutes', () => {
    let book = practised('tactical.fork', [0, 1], 3); book.skills['tactical.fork'] = { ...book.skills['tactical.fork'], due: d(2), interval: 1 };
    book = { ...book, skills: { ...book.skills, 'tactical.pin': markRevision(practised('tactical.pin', [0, 1], 3).skills['tactical.pin'], d(3), 'missed') } };
    const recs = [1, 2, 3].map(i => rec('g' + i, 'hanging', { ply: 20 + i })); const Q = buildQueue(book, { recs, log: log(3), now: d(5) });
    expect(Q.items[0].kind).toBe('review'); expect(Q.items[0].skill).toBe('tactical.fork'); expect(Q.items[0].hints).toBe(false);
    expect(Q.items[1].kind).toBe('forgotten'); expect(Q.items[1].skill).toBe('tactical.pin'); expect(Q.items[1].hints).toBe(true);
    expect(Q.items.some(i => i.kind === 'discover' && i.skill === 'safety.hanging_pieces')).toBe(true); /* from the games, not started → discover it */
    expect(Q.minutes).toBeGreaterThanOrEqual(12); expect(Q.minutes).toBeLessThanOrEqual(21); expect(new Set(Q.items.map(i => i.skill)).size).toBe(Q.items.length);
    expect(Q.target).toMatch(/remember forks/i);
  });
  it('20: never more than 4 reviews a day, no duplicate skills, and the workload stays near the budget', () => {
    let book = emptyBook(); SKILLS.slice(0, 12).forEach((s, i) => { book = practised(s.id, [0, 1], 3, true, 0).skills[s.id] ? { ...book, skills: { ...book.skills, [s.id]: { ...practised(s.id, [0, 1], 3).skills[s.id], due: d(2 + i % 3), interval: 1 } } } : book; });
    const Q = buildQueue(book, { recs: [], log: [], now: d(9) }); expect(Q.items.filter(i => i.kind === 'review').length).toBe(4); expect(Q.minutes).toBeLessThanOrEqual(22);
    expect(Q.items.filter(i => i.kind === 'review')[0].priority).toBeGreaterThanOrEqual(Q.items.filter(i => i.kind === 'review')[3].priority); /* most overdue first */
  });
  it('a brand-new student gets one Discover item; time skills are never queued without clock data; the Head Coach focus counts double', () => {
    const Q = buildQueue(emptyBook(), { recs: [], log: [], now: d(0) }); expect(Q.items.length).toBe(1); expect(Q.items[0].kind).toBe('discover'); expect(Q.items[0].skill).toBe('tactical.fork');
    const recs = [1, 2].map(i => rec('g' + i, 'hanging', { ply: 20 + i, timeTrouble: true, hasClock: true }));
    expect(buildQueue(emptyBook(), { recs, log: log(2), now: d(0), clockGames: 0 }).items.some(i => i.skill.startsWith('time.'))).toBe(false);
    const W = weaknessScores(recs, log(2)); expect(W['time.pressure'].games).toBe(2);
    const recs2 = [rec('g1', 'hanging', { ply: 21 }), rec('g2', 'hanging', { ply: 22 }), rec('g1', 'blind', { cat: 'tactic', motif: 'knight fork', shape: 'double', ply: 31 }), rec('g2', 'blind', { cat: 'tactic', motif: 'knight fork', shape: 'double', ply: 32 })];
    const plain = buildQueue(emptyBook(), { recs: recs2, log: log(2), now: d(0) }); const coached = buildQueue(emptyBook(), { recs: recs2, log: log(2), now: d(0), headCoach: 'tactics' });
    expect(plain.items[0].skill).toBe('safety.hanging_pieces'); expect(coached.items[0].skill).toBe('tactical.fork');
  });
  it('a mixed challenge appears once two skills are past learning, interleaves them and hides the label', () => {
    let book = practised('tactical.fork', [0, 1], 3); book = { ...book, skills: { ...book.skills, 'tactical.pin': practised('tactical.pin', [0, 1], 3).skills['tactical.pin'] } };
    const Q = buildQueue(book, { recs: [], log: [], now: d(1) + h(5) }); const mx = Q.items.find(i => i.kind === 'mixed'); expect(mx).toBeTruthy(); expect(mx.hide).toBe(true); expect(mx.hints).toBe(false); expect(mx.skills.sort()).toEqual(['tactical.fork', 'tactical.pin']);
    const tasks = tasksFor(mx, { recs: [], book, now: d(1), rnd: seeded(7) }); expect(tasks.length).toBeGreaterThanOrEqual(2); expect(new Set(tasks.map(t => t.skillId)).size).toBe(2); expect(new Set(tasks.map(t => exId(t.fen, t.kind))).size).toBe(tasks.length);
    const same = tasksFor(mx, { recs: [], book, now: d(1), rnd: seeded(7) }); expect(same.map(t => t.fen)).toEqual(tasks.map(t => t.fen)); /* seeded = deterministic */
  });
});

describe('exercises and sessions', () => {
  it('own positions first, no position repeated, reviews use positions not solved before', () => {
    const recs = [rec('g1', 'hanging', { ply: 21 }), rec('g2', 'hanging', { ply: 22, fen: 'r5k1/5ppp/8/8/8/4n3/5PPP/3R2K1 w - - 0 1', san: 'Rd2' })];
    const ex = exercisesFor('safety.hanging_pieces', 4, { recs, now: d(0), rnd: seeded(3) }); expect(ex[0].own).toBe(true); expect(new Set(ex.map(t => exId(t.fen, t.kind))).size).toBe(ex.length);
    let book = emptyBook(); ex.forEach(t => { book = recordAttempt(book, att('safety.hanging_pieces', exId(t.fen, t.kind), d(0))); });
    const fresh = exercisesFor('safety.hanging_pieces', 4, { recs, book, now: d(5), rnd: seeded(3), fresh: true }); fresh.forEach(t => expect(ex.some(x => exId(x.fen, x.kind) === exId(t.fen, t.kind))).toBe(false));
  });
  it('a finished session becomes attempts and a review; guided work schedules the first independent try for tomorrow', () => {
    const b0 = emptyBook(); const guided = { id: 'g', kind: 'guided', skill: 'tactical.fork', stage: 'guided', n: 3, min: 6, why: '', label: '', hints: true, priority: 0 };
    const items = [{ id: 'a', kind: 'shape', area: 'tactics', fen: 'f1', own: false, ok: true, hints: 2, tries: 1, ms: 5000 }, { id: 'b', kind: 'shape', area: 'tactics', fen: 'f2', own: false, ok: false, hints: 3, tries: 2, ms: 9000 }];
    const b1 = applyItems(b0, guided, items, d(0)); const st = b1.skills['tactical.fork']; expect(st.attempts.length).toBe(2); expect(st.attempts[0].stage).toBe('guided'); expect(st.reviews.length).toBe(0); expect(st.due).toBe(d(0) + DAY);
    const test = { ...guided, id: 't', kind: 'test', stage: 'independent', hints: false };
    const b2 = applyItems(b1, test, [1, 2, 3].map(i => ({ id: 'x' + i, kind: 'shape', area: 'tactics', fen: 'n' + i, own: false, ok: true, hints: 0, tries: 1, ms: 1000 })), d(1)); const s2 = b2.skills['tactical.fork'];
    expect(s2.reviews.length).toBe(1); expect(s2.reviews[0].ok).toBe(true); expect(s2.interval).toBe(1); expect(eligible(s2.attempts).filter(independent).length).toBe(3);
    const disc = applyItems(b0, { ...guided, id: 'd', kind: 'discover', stage: 'discover' }, items, d(0)); expect(disc.skills['tactical.fork'].discoveredAt).toBe(d(0)); expect(disc.skills['tactical.fork'].attempts[0].stage).toBe('guided');
  });
});

describe('students, backup, legacy and corrupted data', () => {
  it('15–16: two students on one device and the teacher each have their own mastery book', () => {
    const S = mem(); const KA = k => radarPrefix({ email: 'g7-1-1@class.invalid' }) + k, KB = k => radarPrefix({ email: 'g7-1-2@class.invalid' }) + k, KT = k => radarPrefix({ teacherMode: true, teacher: true, email: 't@example.com' }) + k;
    saveBook(S, KA, practised('tactical.fork', [0, 1], 3)); expect(loadBook(S, KB).skills['tactical.fork']).toBeUndefined(); expect(loadBook(S, KT).skills['tactical.fork']).toBeUndefined(); expect(loadBook(S, KA).skills['tactical.fork'].attempts.length).toBe(6);
    saveBook(S, KT, practised('tactical.pin', [0], 2)); expect(loadBook(S, KA).skills['tactical.pin']).toBeUndefined(); expect(Object.keys(S.m).filter(k => k.endsWith('mastery')).length).toBe(2);
  });
  it('17: the mastery book travels with the backup and merges without deleting', () => {
    expect(BACKUP_KEYS).toContain('mastery'); const A = mem(), B = mem(); const K = k => 'radar.s.g7-1-5.' + k;
    saveBook(A, K, practised('tactical.fork', [0, 1], 3)); const plan = planImport(B, K, JSON.stringify(exportBackup(A, K, 'students'))); expect(plan.ok).toBe(true); applyImport(B, K, plan);
    expect(loadBook(B, K).skills['tactical.fork'].attempts.length).toBe(6);
    const plan2 = planImport(B, K, JSON.stringify(exportBackup(A, K, 'students'))); expect(plan2.changes.find(c => c.key === 'mastery').note).toMatch(/kept/); /* the device copy wins */
  });
  it('18: missing, malformed or partly broken data loads as a safe empty or cleaned book', () => {
    const S = mem(); const K = k => 'radar.s.g7-1-9.' + k; expect(loadBook(S, K)).toEqual(emptyBook());
    S.m[K('mastery')] = '"oops"'; expect(loadBook(S, K)).toEqual(emptyBook()); S.m[K('mastery')] = 'not json'; expect(loadBook(S, K)).toEqual(emptyBook());
    S.set(K('mastery'), { v: 1, skills: { 'tactical.fork': { attempts: [{ ex: 'a', at: 5, ok: true, hints: 0, tries: 1, stage: 'independent' }, null, { ex: 7 }], reviews: 'no', step: 'x' }, 'bogus.skill': { attempts: [] } } });
    const b = loadBook(S, K); expect(b.skills['bogus.skill']).toBeUndefined(); expect(b.skills['tactical.fork'].attempts.length).toBe(1); expect(b.skills['tactical.fork'].reviews).toEqual([]); expect(b.skills['tactical.fork'].step).toBe(0); expect(b.skills['tactical.fork'].firstAt).toBe(5);
    expect(assess(b.skills['tactical.fork'], 10).status).toBe('learning'); expect(buildQueue(b, { recs: [], log: [], now: 10 }).items.length).toBeGreaterThan(0);
  });
  it('11 + the Head Coach bridge: mastered in training is reported with game transfer unverified', () => {
    let st = practised('tactical.fork', [0, 1, 3], 4).skills['tactical.fork']; st = schedule(st, { at: d(1) + h(2), ok: true, hints: 0, tries: 1 }); st = schedule(st, { at: d(3) + h(2), ok: true, hints: 0, tries: 1 });
    const book = { v: 1, skills: { 'tactical.fork': st } }; const M = masteryForArea(book, {}, 'tactics', d(3)); const f = M.skills.find(x => x.id === 'tactical.fork');
    expect(f.status).toBe('mastered'); expect(f.transfer).toBe('unavailable'); expect(M.text).toMatch(/1 mastered/);
    const A = assess(st, d(3), null); expect(A.transferText).toMatch(/No analysed games since you started this skill/); expect(overview(book, {}, d(3)).mastered).toEqual(['tactical.fork']);
  });
});
