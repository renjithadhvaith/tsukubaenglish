/* 📊 What the teacher dashboard shows: observed listening performance only. Counts, rates and times — no diagnosis,
   and no claim about WHY a score changed. Only scored trials (R and O) count; JHS filler letters never do. */
import type { Letter, Phase, TrialRecord } from './engine';

export type Filter = { phase?: Phase; grade?: number; klass?: number; student?: string };
export const scoredOf = (rs: TrialRecord[], f: Filter = {}) => rs.filter(r => r.scored
  && (f.phase == null || r.phase === f.phase) && (f.grade == null || r.grade === f.grade)
  && (f.klass == null || r.klass === f.klass) && (f.student == null || r.student === f.student));

/** share correct, with the count it rests on */
export function accuracy(rs: TrialRecord[], f: Filter = {}) { const s = scoredOf(rs, f); return { n: s.length, correct: s.filter(r => r.correct).length, rate: s.length ? s.filter(r => r.correct).length / s.length : NaN }; }
export function byLetter(rs: TrialRecord[], f: Filter = {}) {
  const out: Record<Letter, ReturnType<typeof accuracy>> = {};
  [...new Set(scoredOf(rs, f).map(r => r.target))].sort().forEach(l => { out[l] = accuracy(scoredOf(rs, f).filter(r => r.target === l)); });
  return out;
}
/** confusion matrix: rows = letter played, columns = letter chosen ("—" = no answer) */
export function confusion(rs: TrialRecord[], f: Filter = {}) {
  const m: Record<Letter, Record<string, number>> = {};
  scoredOf(rs, f).forEach(r => { const row = (m[r.target] ||= {}); const k = r.response ?? '—'; row[k] = (row[k] || 0) + 1; });
  return m;
}
/** how often R was heard as O, and O as R (share of the trials where that letter was played) */
export function crossRates(rs: TrialRecord[], f: Filter = {}) {
  const m = confusion(rs, f), tot = (l: string) => Object.values(m[l] || {}).reduce((a, b) => a + b, 0);
  return { RtoO: tot('R') ? (m.R?.O || 0) / tot('R') : NaN, OtoR: tot('O') ? (m.O?.R || 0) / tot('O') : NaN, nR: tot('R'), nO: tot('O') };
}
export const RT_MIN = 200, RT_MAX = 10000; // ms from sound start; outside = not a real listening response
const q = (s: number[], p: number) => { if (!s.length) return NaN; const pos = (s.length - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos); return s[lo]! + (s[hi]! - s[lo]!) * (pos - lo); };
/** response times of CORRECT scored trials (ms from sound start), with how many were left out as too fast / too slow */
export function rtStats(rs: TrialRecord[], f: Filter = {}, binMs = 250) {
  const all = scoredOf(rs, f).filter(r => r.correct && r.rt_onset != null).map(r => r.rt_onset!);
  const ok = all.filter(x => x >= RT_MIN && x <= RT_MAX).sort((a, b) => a - b);
  const bins: number[] = []; ok.forEach(x => { const b = Math.floor(x / binMs); bins[b] = (bins[b] || 0) + 1; });
  return { n: ok.length, excluded: all.length - ok.length, median: q(ok, .5), q1: q(ok, .25), q3: q(ok, .75), bins: Array.from(bins, b => b || 0), binMs };
}
/** each student's accuracy in two phases, for students who did both; plus the class summary of the change */
export function paired(rs: TrialRecord[], a: Phase, b: Phase, f: Omit<Filter, 'phase'> = {}) {
  const ids = [...new Set(scoredOf(rs, f).map(r => r.student).filter(Boolean))] as string[];
  const rows = ids.map(s => ({ student: s, a: accuracy(rs, { ...f, student: s, phase: a }), b: accuracy(rs, { ...f, student: s, phase: b }) }))
    .filter(x => x.a.n > 0 && x.b.n > 0).map(x => ({ student: x.student, a: x.a.rate, b: x.b.rate, change: x.b.rate - x.a.rate, na: x.a.n, nb: x.b.n }));
  const d = rows.map(x => x.change), n = d.length, mean = n ? d.reduce((x, y) => x + y, 0) / n : NaN;
  const sd = n > 1 ? Math.sqrt(d.reduce((x, y) => x + (y - mean) ** 2, 0) / (n - 1)) : NaN;
  return { rows, n, meanChange: mean, sd, improved: d.filter(x => x > 0).length, same: d.filter(x => x === 0).length, lower: d.filter(x => x < 0).length };
}
/** accuracy per grade and class, for comparisons */
export function groups(rs: TrialRecord[], phase?: Phase) {
  const keys = [...new Set(scoredOf(rs, { phase }).map(r => `${r.grade ?? '?'}-${r.klass ?? '?'}`))].sort();
  return keys.map(k => { const [g, c] = k.split('-'); const f = { phase, grade: g === '?' ? undefined : +g!, klass: c === '?' ? undefined : +c! }; return { grade: g, klass: c, ...accuracy(rs, f), ...crossRates(rs, f) }; });
}

/* ---------- CSV (same guard as the stats page: a cell can never start a spreadsheet formula) ---------- */
export function csv(rows: (string | number | boolean | null | undefined)[][]) {
  return rows.map(r => r.map(v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }).join(',')).join('\n');
}
export const RAW_HEAD = ['at', 'session', 'phase', 'student', 'grade', 'class', 'trial', 'stimulus', 'source', 'voice', 'target', 'response', 'correct', 'rt_onset_ms', 'rt_offset_ms', 'replays', 'output', 'channel', 'attempt', 'answer_pos', 'scored', 'prior_practice_taps'];
export const rawCsv = (rs: TrialRecord[]) => csv([RAW_HEAD, ...rs.map(r => [r.at, r.session, r.phase, r.student, r.grade, r.klass, r.trial, r.stim, r.source, r.voice, r.target, r.response, r.correct, r.rt_onset, r.rt_offset, r.replays, r.condition.output, r.condition.channel, r.attempt, r.answer_pos, r.scored, r.prior_teach])]);
export function summaryCsv(rs: TrialRecord[]) {
  const head = ['phase', 'grade', 'class', 'trials', 'accuracy %', 'R heard as O %', 'O heard as R %', 'median RT ms (correct)'];
  const rows: (string | number)[][] = [];
  (['baseline', 'teach', 'post', 'retention'] as Phase[]).forEach(p => groups(rs, p).forEach(g => {
    const rt = rtStats(rs, { phase: p, grade: g.grade === '?' ? undefined : +g.grade!, klass: g.klass === '?' ? undefined : +g.klass! });
    rows.push([p, g.grade!, g.klass!, g.n, pct(g.rate), pct(g.RtoO), pct(g.OtoR), isNaN(rt.median) ? '' : Math.round(rt.median)]);
  }));
  return csv([head, ...rows]);
}
const pct = (x: number) => (isNaN(x) ? '' : Math.round(x * 1000) / 10);
