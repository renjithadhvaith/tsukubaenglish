// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this page
/* Teacher statistics: Kahoot-style summaries plus deeper word analysis (inspired by Tango Station Nerd Stats). */
import { useEffect, useMemo, useState } from 'react';
import { getClient, fetchAll, mean, median, sd, quantile } from '../lib/tracking';
import { GAME_META } from '../games/meta';
import './stats.css';
import { StatsGuide } from './statsguide';
import { PerceptionStats } from './perceptionstats';

const gameName = (id: string) => GAME_META.find(g => g.id === id)?.name || id;
const unitName = (g: string, u: string) => `Grade ${g.replace('g', '')} ${u === 'mix' ? 'Mix' : u === 'talk' ? 'Talk Tools' : 'Unit ' + u.replace('u', '')}`;
const pctOf = (a: any) => (a.score / Math.max(1, a.total)) * 100;
const r0 = (x: number) => Math.round(x);
const fmtDate = (s: string) => new Date(s).toLocaleDateString([], { month: 'short', day: 'numeric' });
function csv(rows: any[][]) { return rows.map(r => r.map(v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }).join(',')).join('\n'); }
function download(name: string, text: string) { try { const b = new Blob(['\ufeff' + text], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); } catch { /* ignore */ } }

function useSort<T>(rows: T[], init: keyof T, desc = true) {
  const [key, setKey] = useState<keyof T>(init); const [d, setD] = useState(desc);
  const sorted = useMemo(() => rows.slice().sort((a: any, b: any) => { const x = a[key], y = b[key]; const c = typeof x === 'number' ? x - y : String(x).localeCompare(String(y)); return d ? -c : c; }), [rows, key, d]);
  const th = (k: keyof T, label: string) => <th onClick={() => { if (k === key) setD(!d); else { setKey(k); setD(true); } }} aria-sort={k === key ? (d ? 'descending' : 'ascending') : 'none'}>{label}{k === key ? (d ? ' ▼' : ' ▲') : ''}</th>;
  return { sorted, th };
}
function Hist({ values }: { values: number[] }) {
  const bins = Array(10).fill(0); values.forEach(v => { bins[Math.min(9, Math.floor(v / 10))]++; }); const max = Math.max(1, ...bins);
  return <div className="st-hist">{bins.map((b, i) => <div key={i} className="st-hcol"><i style={{ height: (b / max * 100) + '%' }} title={b + ' games'} /><span>{i * 10}</span><b>{b || ''}</b></div>)}</div>;
}

export function TeacherStats() {
  const [c, setC] = useState<any>(undefined); const [owner, setOwner] = useState<boolean | null>(null);
  const [data, setData] = useState<{ students: any[]; attempts: any[]; answers: any[]; blocked: any[] } | null>(null); const [err, setErr] = useState('');
  const [days, setDays] = useState(30); const [fGrade, setFGrade] = useState(''); const [fUnit, setFUnit] = useState(''); const [fClass, setFClass] = useState(''); const [fGame, setFGame] = useState('');
  const [teacherNote, setTeacherNote] = useState(''); /* "Nickname changed." etc: survives the reload below */
  const [tab, setTab] = useState<'overview' | 'students' | 'words' | 'games' | 'activity' | 'perception'>('overview'); const [sel, setSel] = useState<string | null>(null);
  const load = async (cl: any) => {
    setErr(''); setData(null);
    try {
      const since = days ? new Date(Date.now() - days * 86400000).toISOString() : '2000-01-01';
      /* who is paused. Needs audit/proposed/0010_teacher_controls.sql; without it the list is simply empty. */
      const blocked = await cl.rpc('blocked_list').then((r: any) => (Array.isArray(r.data) ? r.data : [])).catch(() => []);
      const [students, attempts, answers] = await Promise.all([
        fetchAll(cl, 'students', q => q),
        fetchAll(cl, 'attempts', q => q.gte('created_at', since).order('created_at', { ascending: true })),
        fetchAll(cl, 'answers', q => q.gte('created_at', since).neq('game', '__diary').order('created_at', { ascending: true }), 40000),
      ]);
      setData({ students, attempts, answers, blocked });
    } catch (e: any) { setErr(e?.message || 'Could not load data.'); }
  };
  useEffect(() => { getClient().then(async cl => { setC(cl); if (!cl) return; const o = await cl.rpc('is_owner'); setOwner(!!o.data); if (o.data) load(cl); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (c && owner) load(c); }, [days]); // eslint-disable-line react-hooks/exhaustive-deps

  const S = useMemo(() => {
    if (!data) return null;
    const stu: Record<string, any> = {}; data.students.forEach(s => { stu[s.user_id] = s; });
    const blockMap: Record<string, string> = {}; (data.blocked || []).forEach((b: any) => { blockMap[b.user_id] = b.reason || 'paused'; });
    const okRow = (r: any) => (!fGrade || r.grade === fGrade) && (!fUnit || r.unit === fUnit) && (!fGame || r.game === fGame) && (!fClass || stu[r.user_id]?.class_name === fClass);
    const att = data.attempts.filter(okRow); const ans = data.answers.filter(okRow);
    const pcts = att.map(pctOf);
    const players = new Set(att.map(a => a.user_id));
    // students
    const perStu: Record<string, { a: any[]; w: any[] }> = {};
    att.forEach(a => { (perStu[a.user_id] = perStu[a.user_id] || { a: [], w: [] }).a.push(a); });
    ans.forEach(a => { (perStu[a.user_id] = perStu[a.user_id] || { a: [], w: [] }).w.push(a); });
    const students = Object.entries(perStu).map(([id, v]) => {
      const p = v.a.map(pctOf); const first = p.slice(0, 5), last = p.slice(-5);
      const acc = v.w.length ? v.w.filter(x => x.correct).length / v.w.length * 100 : NaN;
      return { id, nick: stu[id]?.nickname || '(no profile)', cls: stu[id]?.class_name || '', seat: stu[id]?.seat ?? null, paused: blockMap[id] ?? null, games: v.a.length, mean: p.length ? mean(p) : 0, median: p.length ? median(p) : 0, best: p.length ? Math.max(...p) : 0, acc: isNaN(acc) ? -1 : acc, trend: p.length >= 6 ? mean(last) - mean(first) : 0, last: v.a.length ? v.a[v.a.length - 1].created_at : v.w.length ? v.w[v.w.length - 1].created_at : '', stars: v.a.reduce((x, a) => x + (a.stars || 0), 0) };
    });
    // words with discrimination index (top 27% vs bottom 27% of students by answer accuracy)
    const ranked = students.filter(s => s.acc >= 0).sort((a, b) => b.acc - a.acc);
    const k = Math.max(1, Math.floor(ranked.length * 0.27)); const top = new Set(ranked.slice(0, k).map(s => s.id)); const bot = new Set(ranked.slice(-k).map(s => s.id));
    const W: Record<string, { n: number; wrong: number; users: Set<string>; missers: Set<string>; tN: number; tC: number; bN: number; bC: number; games: Set<string> }> = {};
    ans.forEach(a => {
      const o = (W[a.word] = W[a.word] || { n: 0, wrong: 0, users: new Set(), missers: new Set(), tN: 0, tC: 0, bN: 0, bC: 0, games: new Set() });
      o.n++; o.users.add(a.user_id); o.games.add(a.game); if (!a.correct) { o.wrong++; o.missers.add(a.user_id); }
      if (top.has(a.user_id)) { o.tN++; if (a.correct) o.tC++; } if (bot.has(a.user_id)) { o.bN++; if (a.correct) o.bC++; }
    });
    const words = Object.entries(W).map(([w, o]) => ({ w, n: o.n, err: o.wrong / o.n * 100, users: o.users.size, missers: o.missers.size, d: ranked.length >= 6 && o.tN >= 2 && o.bN >= 2 ? o.tC / o.tN - o.bC / o.bN : NaN, games: Array.from(o.games).map(gameName).join(', ') }));
    const wrongSorted = words.map(x => x.n * x.err / 100).sort((a, b) => b - a); const totalWrong = wrongSorted.reduce((a, b) => a + b, 0);
    const topN = Math.max(1, Math.ceil(words.length * 0.2)); const pareto = totalWrong ? wrongSorted.slice(0, topN).reduce((a, b) => a + b, 0) / totalWrong * 100 : 0;
    // games & units
    const group = (key: (a: any) => string) => { const m: Record<string, number[]> = {}; att.forEach(a => { (m[key(a)] = m[key(a)] || []).push(pctOf(a)); }); return Object.entries(m).map(([kk, p]) => ({ k: kk, n: p.length, mean: mean(p), median: median(p), best: Math.max(...p), low: Math.min(...p) })); };
    // activity
    const dayMap: Record<string, number> = {}; att.forEach(a => { const d = a.created_at.slice(0, 10); dayMap[d] = (dayMap[d] || 0) + 1; });
    const wk = Array(7).fill(0); att.forEach(a => { wk[new Date(a.created_at).getDay()]++; });
    const hours = Array(24).fill(0); att.forEach(a => { hours[new Date(a.created_at).getHours()]++; });
    return { att, ans, pcts, players: players.size, students, words, pareto, topN, games: group(a => a.game), units: group(a => a.grade + '/' + a.unit), dayMap, wk, hours, stu,
      classes: Array.from(new Set(data.students.map(s => s.class_name).filter(Boolean))).sort(),
      unitsAvail: Array.from(new Set(data.attempts.filter(a => !fGrade || a.grade === fGrade).map(a => a.unit))).sort(),
      gamesAvail: Array.from(new Set(data.attempts.map(a => a.game))).sort() };
  }, [data, fGrade, fUnit, fClass, fGame]);

  const stuSort = useSort(S?.students || [], 'mean');
  const wordSort = useSort((S?.words || []).filter(w => w.n >= 3), 'err');
  const gameSort = useSort(S?.games || [], 'n');
  const unitSort = useSort(S?.units || [], 'n');

  if (c === undefined || owner === null && c) return <p className="u-msg">Loading…</p>;
  if (!c) return <p className="u-msg">Statistics need Lovable Cloud.</p>;
  if (!owner) return <p className="u-msg">Only the teacher can see statistics. Sign in on the 🔑 Teacher page first.</p>;
  if (err) return <div><p className="u-msg">{err}</p><button className="u-btn" onClick={() => load(c)}>Try again</button></div>;
  if (!S) return <p className="u-msg">Loading statistics…</p>;
  const p = S.pcts;
  const selStu = sel ? S.students.find(s => s.id === sel) : null;
  const exportAttempts = () => download('unit-arcade-attempts.csv', csv([['date', 'nickname', 'class', 'grade', 'unit', 'game', 'score', 'total', 'percent', 'stars'], ...S.att.map(a => [a.created_at, S.stu[a.user_id]?.nickname, S.stu[a.user_id]?.class_name, a.grade, a.unit, gameName(a.game), a.score, a.total, r0(pctOf(a)), a.stars])]));
  const exportWords = () => download('unit-arcade-words.csv', csv([['word', 'answers', 'error %', 'students tried', 'students missed', 'discrimination'], ...S.words.map(w => [w.w, w.n, r0(w.err), w.users, w.missers, isNaN(w.d) ? '' : w.d.toFixed(2)])]));

  return (
    <section className="st-page">
      <h1 className="u-h1">📈 Class statistics</h1>
      <div className="st-filters">
        <label className="u-sel">Period <select value={days} onChange={e => setDays(+e.target.value)}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={0}>All time</option></select></label>
        <label className="u-sel">Grade <select value={fGrade} onChange={e => { setFGrade(e.target.value); setFUnit(''); }}><option value="">All</option>{['g3', 'g4', 'g5', 'g6'].map(g => <option key={g} value={g}>Grade {g[1]}</option>)}</select></label>
        <label className="u-sel">Unit <select value={fUnit} onChange={e => setFUnit(e.target.value)}><option value="">All</option>{S.unitsAvail.map(u => <option key={u} value={u}>{u}</option>)}</select></label>
        <label className="u-sel">Class <select value={fClass} onChange={e => setFClass(e.target.value)}><option value="">All</option>{S.classes.map(k => <option key={k}>{k}</option>)}</select></label>
        <label className="u-sel">Game <select value={fGame} onChange={e => setFGame(e.target.value)}><option value="">All</option>{S.gamesAvail.map(g => <option key={g} value={g}>{gameName(g)}</option>)}</select></label>
        <button className="u-btn" onClick={() => load(c)}>↻ Refresh</button>
        <button className="u-btn u-main" onClick={() => { location.hash = `#/${fGrade || 'g5'}/${fUnit || 'u1'}/treasurejar`; }}>💎 Friday Treasure Reveal</button>
      </div>
      <div className="u-tabs" role="tablist">{(['overview', 'students', 'words', 'games', 'activity', 'perception'] as const).map(t => <button key={t} role="tab" aria-selected={tab === t} className={'u-tab' + (tab === t ? ' on' : '')} onClick={() => { setTab(t); setSel(null); }}>{{ overview: 'Overview', students: 'Students', words: 'Words', games: 'Games & units', activity: 'Activity', perception: '🔤 Letter listening' }[t]}</button>)}</div>

      {tab === 'perception' ? <PerceptionStats c={c} students={data.students} /> : !S.att.length && !S.ans.length ? <p className="u-msg">No results yet for these filters. Students need to sign in (🎒 in the footer) before playing so their scores are saved.</p> : <>
      {tab === 'overview' && <>
        <div className="st-kpis">
          <div className="st-kpi"><b>{S.players}</b><span>students</span></div>
          <div className="st-kpi"><b>{S.att.length}</b><span>games finished</span></div>
          <div className="st-kpi"><b>{p.length ? r0(mean(p)) + '%' : '–'}</b><span>mean score</span></div>
          <div className="st-kpi"><b>{p.length ? r0(median(p)) + '%' : '–'}</b><span>median score</span></div>
          <div className="st-kpi"><b>{p.length ? r0(Math.max(...p)) + '%' : '–'}</b><span>highest</span></div>
          <div className="st-kpi"><b>{p.length ? r0(Math.min(...p)) + '%' : '–'}</b><span>lowest</span></div>
          <div className="st-kpi"><b>{p.length > 1 ? r0(sd(p)) : '–'}</b><span>spread (SD)</span></div>
          <div className="st-kpi"><b>{p.length ? r0(quantile(p, 0.25)) + '–' + r0(quantile(p, 0.75)) + '%' : '–'}</b><span>middle half (IQR)</span></div>
          <div className="st-kpi"><b>{S.ans.length ? r0(S.ans.filter(a => a.correct).length / S.ans.length * 100) + '%' : '–'}</b><span>word accuracy</span></div>
        </div>
        <div className="st-card"><h2>Score distribution</h2><Hist values={p} /><p className="u-small">Each bar shows how many finished games scored in that range (0–9%, 10–19% … 90–100%).</p></div>
        <div className="st-grid2">
          <div className="st-card"><h2>🔥 Hardest words</h2><ol className="st-list">{S.words.filter(w => w.n >= 3).sort((a, b) => b.err - a.err).slice(0, 8).map(w => <li key={w.w}><b>{w.w}</b> <span>{r0(w.err)}% missed ({w.n} answers)</span></li>)}</ol></div>
          <div className="st-card"><h2>🌟 Most improved</h2><ol className="st-list">{S.students.filter(s => s.games >= 6).sort((a, b) => b.trend - a.trend).slice(0, 8).map(s => <li key={s.id}><b>{s.nick}</b> <span>{s.trend >= 0 ? '+' : ''}{r0(s.trend)} points</span></li>)}</ol>{!S.students.some(s => s.games >= 6) && <p className="u-small">Shows students with 6+ games (last 5 vs first 5).</p>}</div>
        </div>
        <div className="st-card"><h2>💡 What this tells you</h2><ul className="st-insights">
          {p.length > 0 && <li>Half of all games scored <b>{r0(median(p))}%</b> or more. {mean(p) < median(p) - 5 ? 'The mean is lower than the median, so a few very low scores pull the average down. Check the Students tab for who needs help.' : 'Mean and median are close, so scores are fairly even.'}</li>}
          {S.words.length >= 5 && <li>The top 20% of words ({S.topN}) cause <b>{r0(S.pareto)}%</b> of all mistakes. Re-teach those first for the biggest effect.</li>}
          {S.words.some(w => !isNaN(w.d) && w.d < 0) && <li>⚠️ Some words have a <b>negative discrimination</b>: strong students miss them more than weak students. The picture, the audio or the answer might be confusing (see Words tab).</li>}
        </ul></div>
        <StatsGuide topic="overview" p={p} words={S.words} />
        <div className="u-row left"><button className="u-btn" onClick={exportAttempts}>⬇️ Export results (CSV)</button><button className="u-btn" onClick={exportWords}>⬇️ Export word analysis (CSV)</button></div>
      </>}

      {tab === 'students' && teacherNote && <p className="u-msg" role="status">{teacherNote}</p>}
      {tab === 'students' && !selStu && <StatsGuide topic="students" />}
      {tab === 'students' && !selStu && <div className="st-card st-scroll"><table className="st-table"><thead><tr>{stuSort.th('nick', 'Student')}{stuSort.th('cls', 'Class')}{stuSort.th('seat', 'No.')}{stuSort.th('games', 'Games')}{stuSort.th('mean', 'Mean')}{stuSort.th('median', 'Median')}{stuSort.th('best', 'Best')}{stuSort.th('acc', 'Word accuracy')}{stuSort.th('trend', 'Trend')}{stuSort.th('stars', 'Stars')}{stuSort.th('last', 'Last played')}</tr></thead>
        <tbody>{stuSort.sorted.map(s => <tr key={s.id} onClick={() => setSel(s.id)} className="st-click"><td><b>{s.nick}</b>{s.paused && <span className="u-pill st-paused" title={s.paused}> ⏸ paused</span>}</td><td>{s.cls}</td><td>{s.seat ?? '–'}</td><td>{s.games}</td><td className={s.mean < 60 ? 'st-low' : ''}>{r0(s.mean)}%</td><td>{r0(s.median)}%</td><td>{r0(s.best)}%</td><td>{s.acc < 0 ? '–' : r0(s.acc) + '%'}</td><td>{s.games >= 6 ? (s.trend >= 0 ? '▲ +' : '▼ ') + r0(s.trend) : '–'}</td><td>{s.stars}</td><td>{s.last ? fmtDate(s.last) : ''}</td></tr>)}</tbody></table>
        <p className="u-small">Tap a student for details. Red mean = below 60%. Trend compares the last 5 games with the first 5. <b>No.</b> is the seat number a student signs in with; a nickname can change, that cannot.</p></div>}
      {tab === 'students' && selStu && <StudentDetail s={selStu} att={S.att.filter(a => a.user_id === selStu.id)} ans={S.ans.filter(a => a.user_id === selStu.id)} onBack={() => setSel(null)} c={c} onDeleted={() => { setSel(null); load(c); }} onChanged={(m: string) => { setTeacherNote(m); load(c); }} />}

      {tab === 'words' && <StatsGuide topic="words" />}
      {tab === 'words' && <div className="st-card st-scroll">
        <p className="u-small">Words with 3+ answers. <b>Error %</b> = how often the word was answered wrong. <b>Discrimination</b> (−1 to +1): how much better strong students do than weak students on this word. Above 0.3 is a good test word; below 0 means something may be confusing.</p>
        <table className="st-table"><thead><tr>{wordSort.th('w', 'Word')}{wordSort.th('n', 'Answers')}{wordSort.th('err', 'Error %')}{wordSort.th('users', 'Students tried')}{wordSort.th('missers', 'Students missed')}{wordSort.th('d', 'Discrimination')}<th>Games</th></tr></thead>
          <tbody>{wordSort.sorted.map(w => <tr key={w.w}><td><b>{w.w}</b>{w.err >= 50 ? ' 🔥' : ''}{!isNaN(w.d) && w.d < 0 ? ' ⚠️' : ''}</td><td>{w.n}</td><td><span className="st-bar"><i style={{ width: w.err + '%' }} /></span>{r0(w.err)}%</td><td>{w.users}</td><td>{w.missers}</td><td>{isNaN(w.d) ? '–' : w.d.toFixed(2)}</td><td className="u-small">{w.games}</td></tr>)}</tbody></table></div>}

      {tab === 'games' && <StatsGuide topic="games" />}
      {tab === 'games' && <div className="st-grid2">
        <div className="st-card st-scroll"><h2>By game</h2><table className="st-table"><thead><tr>{gameSort.th('k', 'Game')}{gameSort.th('n', 'Played')}{gameSort.th('mean', 'Mean')}{gameSort.th('median', 'Median')}{gameSort.th('best', 'Best')}</tr></thead><tbody>{gameSort.sorted.map(g => <tr key={g.k}><td>{gameName(g.k)}</td><td>{g.n}</td><td>{r0(g.mean)}%</td><td>{r0(g.median)}%</td><td>{r0(g.best)}%</td></tr>)}</tbody></table></div>
        <div className="st-card st-scroll"><h2>By unit</h2><table className="st-table"><thead><tr>{unitSort.th('k', 'Unit')}{unitSort.th('n', 'Played')}{unitSort.th('mean', 'Mean')}{unitSort.th('median', 'Median')}{unitSort.th('low', 'Lowest')}</tr></thead><tbody>{unitSort.sorted.map(g => { const [gg, uu] = g.k.split('/'); return <tr key={g.k}><td>{unitName(gg, uu)}</td><td>{g.n}</td><td>{r0(g.mean)}%</td><td>{r0(g.median)}%</td><td>{r0(g.low)}%</td></tr>; })}</tbody></table></div>
      </div>}

      {tab === 'activity' && <StatsGuide topic="activity" />}
      {tab === 'activity' && <>
        <div className="st-card"><h2>Games per day</h2><div className="st-days">{Object.entries(S.dayMap).slice(-45).map(([d, n]) => { const max = Math.max(...Object.values(S.dayMap)); return <div key={d} className="st-hcol"><i style={{ height: (n / max * 100) + '%' }} title={d + ': ' + n} /><span>{d.slice(5)}</span></div>; })}</div></div>
        <div className="st-grid2">
          <div className="st-card"><h2>By weekday</h2><div className="st-hist">{S.wk.map((n, i) => { const max = Math.max(1, ...S.wk); return <div key={i} className="st-hcol"><i style={{ height: (n / max * 100) + '%' }} /><span>{'SMTWTFS'[i]}</span><b>{n || ''}</b></div>; })}</div></div>
          <div className="st-card"><h2>By hour</h2><div className="st-hist">{S.hours.map((n, i) => { const max = Math.max(1, ...S.hours); return i >= 7 && i <= 20 ? <div key={i} className="st-hcol"><i style={{ height: (n / max * 100) + '%' }} /><span>{i}</span><b>{n || ''}</b></div> : null; })}</div><p className="u-small">Play outside school hours means students are practising at home.</p></div>
        </div>
      </>}
      </>}
    </section>
  );
}

function StudentDetail({ s, att, ans, onBack, c, onDeleted, onChanged }: { s: any; att: any[]; ans: any[]; onBack: () => void; c: any; onDeleted: () => void; onChanged: (m: string) => void }) {
  const byWord: Record<string, { n: number; wrong: number }> = {}; ans.forEach(a => { const o = (byWord[a.word] = byWord[a.word] || { n: 0, wrong: 0 }); o.n++; if (!a.correct) o.wrong++; });
  const weak = Object.entries(byWord).filter(([, v]) => v.wrong > 0).map(([w, v]) => ({ w, rate: v.wrong / v.n * 100, n: v.n })).sort((a, b) => b.rate - a.rate || b.n - a.n).slice(0, 15);
  const strong = Object.entries(byWord).filter(([, v]) => v.n >= 3 && v.wrong === 0).map(([w]) => w).slice(0, 15);
  const byGame: Record<string, number[]> = {}; att.forEach(a => { (byGame[a.game] = byGame[a.game] || []).push(pctOf(a)); });
  const [confirm, setConfirm] = useState(false);
  const [rename, setRename] = useState(''); const [why, setWhy] = useState(''); const [note, setNote] = useState('');
  const [newPin, setNewPin] = useState(''); const [pinBusy, setPinBusy] = useState(false);
  /* 🔑 forgotten PIN (11 Nov 2026): needs the cloud function supabase/functions/reset-student-pin */
  const resetPin = async () => {
    if (!/^[0-9]{4}$/.test(newPin)) { setNote('A PIN is 4 numbers.'); return; }
    setPinBusy(true); setNote('');
    let reason = '';
    try {
      const r = await c.functions.invoke('reset-student-pin', { body: { target: s.id, pin: newPin } });
      if (r.error) { try { reason = (await r.error.context?.json?.())?.reason || ''; } catch { /* not JSON */ } if (!reason) reason = /not found|404|failed to send|fetch/i.test(String(r.error.message)) ? 'missing' : String(r.error.message); }
      else if (!r.data?.ok) reason = r.data?.reason || 'error';
    } catch (e) { reason = /not found|404|failed to send|fetch/i.test(String((e as Error)?.message)) ? 'missing' : String((e as Error)?.message || e); }
    setPinBusy(false);
    if (!reason) { setNote(`✅ New PIN for ${s.nick}: ${newPin}. Tell the student; their stars stay.`); setNewPin(''); return; }
    setNote(reason === 'missing' ? 'PIN reset is not switched on yet: upload the folder supabase/functions/reset-student-pin (see the upload guide).'
      : reason === 'not-a-student-seat' ? 'This account does not sign in with a seat and PIN, so it has no PIN to reset.'
      : reason === 'not-owner' ? 'Only the teacher account can give a new PIN.'
      : 'Could not change the PIN: ' + reason);
  };
  /* these need audit/proposed/0010_teacher_controls.sql; until it is run they report what is missing */
  const call = async (fn: string, args: Record<string, unknown>, ok: string) => {
    const r = await c.rpc(fn, args);
    if (r.error) setNote(/function|does not exist/i.test(r.error.message) ? 'Teacher controls are not set up yet: run audit/proposed/0010_teacher_controls.sql.' : r.error.message);
    else onChanged(ok); /* the page reloads, so the message is shown there, not here */
  };
  const del = async () => { await c.from('perception_trials').delete().eq('user_id', s.id); await c.from('perception_sessions').delete().eq('user_id', s.id); await c.from('answers').delete().eq('user_id', s.id); await c.from('attempts').delete().eq('user_id', s.id); await c.from('students').delete().eq('user_id', s.id); onDeleted(); };
  return (
    <div>
      <button className="u-btn" onClick={onBack}>← All students</button>
      <h2 className="st-h2">{s.nick} <span className="u-pill">{s.cls}{s.seat != null ? ` · ${s.seat}番` : ''}</span>{s.paused && <span className="u-pill st-paused"> ⏸ paused</span>}</h2>
      <div className="st-kpis">
        <div className="st-kpi"><b>{s.games}</b><span>games</span></div><div className="st-kpi"><b>{r0(s.mean)}%</b><span>mean</span></div><div className="st-kpi"><b>{r0(s.median)}%</b><span>median</span></div><div className="st-kpi"><b>{r0(s.best)}%</b><span>best</span></div><div className="st-kpi"><b>{s.acc < 0 ? '–' : r0(s.acc) + '%'}</b><span>word accuracy</span></div>
      </div>
      <div className="st-card"><h2>Score over time</h2><div className="st-days">{att.slice(-40).map((a, i) => <div key={i} className="st-hcol"><i style={{ height: pctOf(a) + '%' }} title={gameName(a.game) + ': ' + r0(pctOf(a)) + '%'} /></div>)}</div></div>
      <div className="st-grid2">
        <div className="st-card"><h2>💪 Needs practice</h2><div className="st-chips">{weak.map(x => <span key={x.w} className="st-wchip">{x.w} <em>{r0(x.rate)}% of {x.n}</em></span>)}</div>{!weak.length && <p className="u-small">No mistakes recorded yet.</p>}</div>
        <div className="st-card"><h2>✅ Knows well</h2><div className="st-chips">{strong.map(w => <span key={w} className="st-wchip ok">{w}</span>)}</div>{!strong.length && <p className="u-small">Shows words answered right 3+ times with no mistakes.</p>}</div>
      </div>
      <div className="st-card st-scroll"><h2>By game</h2><table className="st-table"><thead><tr><th>Game</th><th>Played</th><th>Mean</th><th>Best</th></tr></thead><tbody>{Object.entries(byGame).map(([g, p]) => <tr key={g}><td>{gameName(g)}</td><td>{p.length}</td><td>{r0(mean(p))}%</td><td>{r0(Math.max(...p))}%</td></tr>)}</tbody></table></div>
      <div className="st-card">
        <h2>🧑‍🏫 Teacher controls</h2>
        {s.paused
          ? <p className="u-small">This account is paused: nothing the student does is saved, and they cannot change their nickname. Reason: <b>{s.paused}</b></p>
          : <p className="u-small">Pausing keeps the account and its results, but stops anything new being saved until you restart it. It does not delete the sign-in.</p>}
        <div className="u-row left">
          <label>Change nickname <input value={rename} onChange={e => setRename(e.target.value)} maxLength={30} placeholder={s.nick} /></label>
          <button className="u-btn" disabled={!rename.trim()} onClick={() => { void call('teacher_set_nickname', { target: s.id, new_nick: rename.trim() }, 'Nickname changed.'); setRename(''); }}>Save name</button>
        </div>
        <div className="u-row left">
          {s.paused
            ? <button className="u-btn" onClick={() => void call('teacher_unblock', { target: s.id }, 'Account restarted.')}>▶️ Restart this account</button>
            : <><label>Reason <input value={why} onChange={e => setWhy(e.target.value)} maxLength={200} placeholder="e.g. rude nickname" /></label>
              <button className="u-btn" onClick={() => void call('teacher_block', { target: s.id, why: why.trim() }, 'Account paused.')}>⏸ Pause this account</button></>}
        </div>
        <div className="u-row left">
          <label>🔑 Forgot their PIN? New PIN <input inputMode="numeric" pattern="[0-9]*" maxLength={4} value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="4 numbers" style={{ width: '7rem' }} /></label>
          <button className="u-btn" disabled={pinBusy || newPin.length !== 4} onClick={() => void resetPin()}>{pinBusy ? '…' : 'Give this PIN'}</button>
        </div>
        {note && <p className="u-msg" role="status">{note}</p>}
      </div>
      <div className="u-row left">{!confirm ? <button className="u-btn" onClick={() => setConfirm(true)}>🗑️ Delete this student’s data</button> : <><span>Delete all saved results for {s.nick}? This cannot be undone.</span><button className="u-btn u-main" onClick={del}>Yes, delete</button><button className="u-btn" onClick={() => setConfirm(false)}>Cancel</button></>}</div>
    </div>
  );
}
