// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this page
/* 🔤 Perception tab of the teacher statistics (Alphabet Perception Universe). It shows what students DID: how often they
   picked the right letter, which way they mixed R and O up, how fast they answered, and how that changed between the
   tests. It does not diagnose anyone and does not say WHY a score changed. Only scored trials (R and O) count. */
import { useEffect, useMemo, useState } from 'react';
import { fetchAllTrials } from '../lib/perception/cloud';
import { accuracy, byLetter, confusion, crossRates, rtStats, paired, rawCsv, summaryCsv, csv } from '../lib/perception/analysis';
import type { Phase, TrialRecord } from '../lib/perception/engine';

const PH: Phase[] = ['baseline', 'teach', 'post', 'retention'];
const PN: Record<Phase, string> = { baseline: 'Test 1 (baseline)', teach: 'Practice', post: 'Test 2 (post)', retention: 'Two-week test' };
const pc = (x: number) => (isNaN(x) ? '–' : Math.round(x * 100) + '%');
const sign = (x: number) => (isNaN(x) ? '–' : (x > 0 ? '+' : '') + Math.round(x * 100) + ' pts');
function download(name: string, text: string) { try { const b = new Blob(['\ufeff' + text], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); } catch { /* ignore */ } }

/** add the student's class (from the students table) to each record, and drop baselines taken after practice if asked */
export function prepare(rs: TrialRecord[], students: any[], opts: { cleanBaseline: boolean }) {
  const cls: Record<string, string> = {}; students.forEach(s => { cls[s.user_id] = s.class_name || ''; });
  return rs.filter(r => !(opts.cleanBaseline && r.phase === 'baseline' && r.prior_teach > 0)).map(r => ({ ...r, cls: cls[r.student] || '' }));
}
/** accuracy and mix-ups per grade + class, for each test */
export function groupRows(rs: (TrialRecord & { cls: string })[]) {
  const keys = [...new Set(rs.filter(r => r.scored).map(r => `${r.grade ?? '?'}|${r.cls}`))].sort();
  return keys.map(k => {
    const [g, c] = k.split('|'); const mine = rs.filter(r => `${r.grade ?? '?'}|${r.cls}` === k);
    const row: any = { grade: g, cls: c || '–', students: new Set(mine.map(r => r.student)).size };
    PH.forEach(p => { row[p] = accuracy(mine, { phase: p }); });
    row.x = crossRates(mine, { phase: 'baseline' }); row.xPost = crossRates(mine, { phase: 'post' });
    return row;
  });
}

export function PerceptionStats({ c, students }: { c: any; students: any[] }) {
  const [rs, setRs] = useState<TrialRecord[] | null>(null), [err, setErr] = useState('');
  const [phase, setPhase] = useState<Phase>('baseline'), [grade, setGrade] = useState(''), [cls, setCls] = useState(''), [clean, setClean] = useState(true);
  const load = () => { setRs(null); setErr(''); fetchAllTrials().then(setRs).catch(e => setErr(e?.message || 'Could not load.')); };
  useEffect(load, [c]);
  const all = useMemo(() => (rs ? prepare(rs, students, { cleanBaseline: clean }) : []), [rs, students, clean]);
  const sel = useMemo(() => all.filter(r => (!grade || String(r.grade) === grade) && (!cls || r.cls === cls)), [all, grade, cls]);
  if (err) return <p className="u-msg">{err}</p>;
  if (!rs) return <p className="u-msg">Loading listening results…</p>;
  if (!rs.length) return <div className="st-card"><h2>🔤 Letter listening (R or O?)</h2><p>No results yet. Students play 🕵️ <b>R or O? Sound Detective</b> (Sounds tab) while signed in; their first visit is Test 1.</p></div>;
  const grades = [...new Set(all.map(r => r.grade).filter(x => x != null))].sort((a, b) => a - b);
  const classes = [...new Set(all.map(r => r.cls).filter(Boolean))].sort();
  const A = accuracy(sel, { phase }), L = byLetter(sel, { phase }), M = confusion(sel, { phase }), X = crossRates(sel, { phase }), RT = rtStats(sel, { phase });
  const pp = paired(sel, 'baseline', 'post'), pr = paired(sel, 'post', 'retention');
  const nick: Record<string, string> = {}; students.forEach(s => { nick[s.user_id] = s.nickname; });
  const G = groupRows(sel);
  const dropped = rs.filter(r => r.phase === 'baseline' && r.prior_teach > 0).length;
  const maxBin = Math.max(1, ...RT.bins);
  return (
    <div className="st-perc">
      <div className="st-filters">
        <label className="u-sel">Show <select value={phase} onChange={e => setPhase(e.target.value as Phase)}>{PH.map(p => <option key={p} value={p}>{PN[p]}</option>)}</select></label>
        <label className="u-sel">Grade <select value={grade} onChange={e => setGrade(e.target.value)}><option value="">All</option>{grades.map(g => <option key={g} value={String(g)}>Grade {g}</option>)}</select></label>
        <label className="u-sel">Class <select value={cls} onChange={e => setCls(e.target.value)}><option value="">All</option>{classes.map(k => <option key={k}>{k}</option>)}</select></label>
        <label className="u-sel"><input type="checkbox" checked={clean} onChange={e => setClean(e.target.checked)} /> Leave out Test 1 taken after practice{dropped ? ` (${dropped} taps)` : ''}</label>
        <button className="u-btn" onClick={load}>↻ Refresh</button>
        <button className="u-btn" onClick={() => download('perception-trials.csv', rawCsv(sel))}>⬇️ All taps (CSV)</button>
        <button className="u-btn" onClick={() => download('perception-summary.csv', summaryCsv(sel))}>⬇️ Summary (CSV)</button>
        <button className="u-btn" onClick={() => download('perception-pre-post.csv', csv([['student', 'test 1 %', 'test 2 %', 'change (pts)', 'test 1 taps', 'test 2 taps'], ...pp.rows.map(r => [nick[r.student] || r.student, Math.round(r.a * 100), Math.round(r.b * 100), Math.round(r.change * 100), r.na, r.nb])]))}>⬇️ Test 1 → 2 per student (CSV)</button>
      </div>
      <div className="st-kpis">
        <div className="st-kpi"><b>{new Set(sel.map(r => r.student)).size}</b><span>students</span></div>
        <div className="st-kpi"><b>{A.n}</b><span>scored taps ({PN[phase]})</span></div>
        <div className="st-kpi"><b>{pc(A.rate)}</b><span>picked the right letter</span></div>
        <div className="st-kpi"><b>{pc(X.RtoO)}</b><span>R heard as O</span></div>
        <div className="st-kpi"><b>{pc(X.OtoR)}</b><span>O heard as R</span></div>
        <div className="st-kpi"><b>{isNaN(RT.median) ? '–' : Math.round(RT.median) + ' ms'}</b><span>median answer time (right answers)</span></div>
      </div>
      <div className="st-grid2">
        <div className="st-card"><h2>Each letter</h2>
          <table className="st-table"><thead><tr><th>Letter played</th><th>Taps</th><th>Right</th></tr></thead>
            <tbody>{Object.entries(L).map(([l, v]) => <tr key={l}><td><b>{l}</b></td><td>{v.n}</td><td><span className="st-bar"><i style={{ width: (v.rate * 100) + '%' }} /></span>{pc(v.rate)}</td></tr>)}</tbody></table>
        </div>
        <div className="st-card"><h2>Mix-up table</h2>
          <table className="st-table"><thead><tr><th>Played ↓ / Tapped →</th><th>R</th><th>O</th><th>other / none</th></tr></thead>
            <tbody>{['R', 'O'].map(l => { const row = M[l] || {}, tot = Object.values(row).reduce((a: number, b: number) => a + b, 0) || 1, other = tot - (row.R || 0) - (row.O || 0);
              return <tr key={l}><td><b>{l}</b></td>{['R', 'O'].map(k => <td key={k} className={k === l ? '' : 'st-low'}>{row[k] || 0} <span className="u-small">({Math.round((row[k] || 0) / tot * 100)}%)</span></td>)}<td>{other}</td></tr>; })}</tbody></table>
          <p className="u-small">Each row is one letter that was played; the columns show what students tapped.</p>
        </div>
      </div>
      <div className="st-card"><h2>Answer times (right answers, {PN[phase]})</h2>
        <div className="st-hist">{RT.bins.map((b, i) => <div key={i} className="st-hcol"><i style={{ height: (b / maxBin * 100) + '%' }} title={b + ' taps'} /><span>{((i * RT.binMs) / 1000).toFixed(2)}</span><b>{b || ''}</b></div>)}</div>
        <p className="u-small">Seconds from the start of the sound to the tap. Middle half: {isNaN(RT.q1) ? '–' : `${Math.round(RT.q1)}–${Math.round(RT.q3)} ms`}. {RT.excluded} taps faster than 0.2 s or slower than 10 s are not shown.</p>
      </div>
      <div className="st-grid2">
        <div className="st-card"><h2>Test 1 → Test 2</h2>
          {pp.n ? <><p><b>{pp.n}</b> students did both. Average change <b>{sign(pp.meanChange)}</b> (spread {isNaN(pp.sd) ? '–' : Math.round(pp.sd * 100) + ' pts'}). Higher: {pp.improved} · same: {pp.same} · lower: {pp.lower}.</p>
            <table className="st-table"><thead><tr><th>Student</th><th>Test 1</th><th>Test 2</th><th>Change</th></tr></thead><tbody>{pp.rows.sort((a, b) => b.change - a.change).map(r => <tr key={r.student}><td>{nick[r.student] || '–'}</td><td>{pc(r.a)}</td><td>{pc(r.b)}</td><td>{sign(r.change)}</td></tr>)}</tbody></table></> : <p className="u-small">Shows students who have done Test 1 and Test 2.</p>}
        </div>
        <div className="st-card"><h2>Test 2 → Two-week test</h2>
          {pr.n ? <p><b>{pr.n}</b> students did both. Average change <b>{sign(pr.meanChange)}</b>. Higher: {pr.improved} · same: {pr.same} · lower: {pr.lower}.</p> : <p className="u-small">The two-week test opens 14 days after each student's Test 2.</p>}
        </div>
      </div>
      <div className="st-card st-scroll"><h2>Grades and classes</h2>
        <table className="st-table"><thead><tr><th>Grade</th><th>Class</th><th>Students</th>{PH.filter(p => p !== 'teach').map(p => <th key={p}>{PN[p]}</th>)}<th>R→O (test 1 → 2)</th><th>O→R (test 1 → 2)</th></tr></thead>
          <tbody>{G.map(g => <tr key={g.grade + g.cls}><td>{g.grade}</td><td>{g.cls}</td><td>{g.students}</td>{PH.filter(p => p !== 'teach').map(p => <td key={p}>{pc(g[p].rate)} <span className="u-small">({g[p].n})</span></td>)}<td>{pc(g.x.RtoO)} → {pc(g.xPost.RtoO)}</td><td>{pc(g.x.OtoR)} → {pc(g.xPost.OtoR)}</td></tr>)}</tbody></table>
      </div>
      <div className="st-card"><h2>💡 Reading these numbers</h2><ul className="st-insights">
        <li>These are observed answers only: which letter a student tapped after hearing a recording. They are not a diagnosis and do not show <i>why</i> a result changed.</li>
        <li>A change from Test 1 to Test 2 can come from the practice, the song, getting used to the game, or other lessons. Small groups (fewer than about 10 students) change a lot by chance.</li>
        <li>Compare tests taken the same way (same room, speakers or headphones). Junior-high filler letters (A, K, S, T) never count.</li>
      </ul></div>
    </div>
  );
}
