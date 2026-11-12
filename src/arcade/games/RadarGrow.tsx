// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radarSkills.test.ts
/* 🧪👁️👿📈 Blunder Radar 2.0, Batches 4–6 screens. Logic lives in radarSkills.ts. */
import { useMemo, useState } from 'react';
import { Board, uci, type Move } from './chess';
import { RadarBoard } from './RadarBoard';
import { drillOk } from './radarTrain';
import { gradeCard } from './coach';
import { safeSet, KINDS, kindOf } from './radarMemory';
import { labPositions, gradeLab, REASONS, itdSession, gradeTaps, nemesisQueue, nemesisMore, learningIndex, indexHeadline, decisionProfile, startWeek, weekStatus, winsAutopsy, SHAPES, type ITD, type NemItem } from './radarSkills';
import { StageBar } from './RadarMirror';

const push = (store: any, K: any, key: string, item: any, cap = 400) => safeSet(store, K(key), [item, ...store.get(K(key), [])].slice(0, cap), (v: any[]) => v.slice(0, Math.floor(v.length * 0.8)));
function TapBoard({ fen, sel, setSel, onMove, dots0 = [], marks }: any) {
  const B = new Board(fen); const legal = B.moves(); const dots = sel !== null ? legal.filter(m => m.from === sel).map(m => m.to) : dots0;
  const tap = (s: number) => { if (sel !== null) { const m = legal.find(x => x.from === sel && x.to === s && (!x.promo || x.promo.toLowerCase() === 'q')); if (m) { setSel(null); onMove(m); return; } } setSel(legal.some(m => m.from === s) ? s : null); };
  return <RadarBoard board={B.b} flip={B.turn === 'b'} sel={sel} dots={dots} onTap={tap} label="Position" marks={marks} />;
}

/* ---------------- 🧪 the Candidate Move Laboratory ---------------- */
export function LabTab({ K, store, onPoints, onBack }: any) {
  const recs = useMemo(() => store.get(K('mistakes'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = useMemo(() => labPositions(recs, 5), [recs]);
  const [k, setK] = useState(0); const P = pos[k];
  const [cands, setCands] = useState<{ m: Move; san: string }[]>([]); const [sel, setSel] = useState<number | null>(null);
  const [stage, setStage] = useState<'collect' | 'pick' | 'reply' | 'reason' | 'result'>('collect');
  const [chosen, setChosen] = useState(0); const [expect, setExpect] = useState<{ m: Move; san: string } | null>(null); const [selR, setSelR] = useState<number | null>(null);
  const [reason, setReason] = useState(''); const [R, setR] = useState<any>(null); const [busy, setBusy] = useState(false);
  if (!P) return <div className="rb-wrap"><div className="rb-card"><h3>🧪 Candidate Lab</h3><p>No positions yet: the lab uses positions where you really went wrong. Review or batch-analyse some games first.</p></div><div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  const B = new Board(P.fen); const afterFen = () => { const A = new Board(P.fen); A.make(cands[chosen].m); return A.fen(); };
  const add = (m: Move) => { const san = B.san(m); if (cands.some(c => c.san === san) || cands.length >= 3) return; setCands(c => [...c, { m, san }]); };
  const finish = (rs: string) => { setReason(rs); setBusy(true); setTimeout(() => { const res = gradeLab(P.fen, cands, chosen, expect ? uci(expect.m) : '', rs, P.src); push(store, K, 'lab', res); if (res.chosenLabel === 'best' || res.chosenLabel === 'good') onPoints(20); setR(res); setStage('result'); setBusy(false); }, 30); };
  const next = () => { setCands([]); setChosen(0); setExpect(null); setReason(''); setR(null); setStage('collect'); setK(x => x + 1); };
  const ST: Record<string, string> = { generation: 'Generating candidates', forcing: 'Seeing forcing moves', calculation: 'Calculating the reply', evaluation: 'Evaluating the result', comparison: 'Comparing' };
  return (
    <div className="rb-wrap rg-lab">
      <div className="rb-hero"><h2>🧪 Candidate Lab</h2><p className="rb-sub">Which thinking step fails? <span lang="ja">候補手ラボ</span></p><p className="u-small">{k + 1}/{pos.length} · {P.title} · {B.turn === 'w' ? 'White' : 'Black'} to move</p></div>
      {stage !== 'result' && <div className="rm-board"><TapBoard fen={P.fen} sel={sel} setSel={setSel} onMove={(m: Move) => { if (stage === 'collect') add(m); }} /></div>}
      {stage === 'collect' && <div className="rb-card"><p><b>1 · Name your candidates</b> — tap a piece, then a square. Two at least, forcing moves first.</p>
        <p className="rb-chips">{cands.map((c, i) => <button key={c.san} className="u-btn rm-on" onClick={() => setCands(x => x.filter((_, j) => j !== i))}>{c.san} ✕</button>)}</p>
        <div className="u-row"><button className="u-btn u-main" disabled={!cands.length} onClick={() => { setChosen(0); setStage(cands.length > 1 ? 'pick' : 'reply'); }}>Done ({cands.length}) ▶</button></div></div>}
      {stage === 'pick' && <div className="rb-card"><p><b>2 · Which one would you play?</b></p><div className="rb-chips">{cands.map((c, i) => <button key={c.san} className={'u-btn' + (chosen === i ? ' rm-on' : '')} onClick={() => setChosen(i)}>{c.san}</button>)}</div><div className="u-row"><button className="u-btn u-main" onClick={() => setStage('reply')}>Next ▶</button></div></div>}
      {stage === 'reply' && <div className="rb-card"><p><b>3 · After your {cands[chosen].san}, what do you expect from the opponent?</b> Tap their reply on the board{expect ? '' : ' (or skip if nothing is forced)'}.</p>
        <div className="rm-board"><TapBoard fen={afterFen()} sel={selR} setSel={setSelR} onMove={(m: Move) => { const A = new Board(afterFen()); setExpect({ m, san: A.san(m) }); }} /></div>
        {expect && <p>Expected: <b>{expect.san}</b> <button className="rm-link" onClick={() => setExpect(null)}>✕</button></p>}
        <div className="u-row"><button className="u-btn u-main" onClick={() => setStage('reason')}>{expect ? 'Next ▶' : 'Nothing forced — next ▶'}</button></div></div>}
      {stage === 'reason' && <div className="rb-card"><p><b>4 · Why {cands[chosen].san}?</b></p><div className="rb-chips">{REASONS.map(r => <button key={r.id} className="u-btn" disabled={busy} onClick={() => finish(r.id)}>{r.en}</button>)}</div>{busy && <p role="status">📡 Checking your candidates against the engine…</p>}</div>}
      {stage === 'result' && R && <div className="rb-card">
        <p className="rh-verdict">{R.weak ? `The step to train: ${ST[R.weak]}.` : 'All tested steps passed here. Clean thinking.'}</p>
        <p>Your candidates: {R.cands.map((c: any, i: number) => <span key={c.san} className="rb-type">{i === R.chosen ? '▶ ' : ''}{c.san} · {c.label}</span>)} · engine: <b>{R.bestSan}</b></p>
        <ul className="rb-facts">{R.steps.map((s: any) => <li key={s.id} className={s.ok === false ? 'c-red' : ''}>{s.ok === true ? '✅' : s.ok === false ? '❌' : '➖'} <b>{ST[s.id]}:</b> {s.text}</li>)}</ul>
        <div className="u-row">{k + 1 < pos.length ? <button className="u-btn u-main" onClick={next}>Next position ▶</button> : <button className="u-btn u-main" onClick={onBack}>🏁 Finish</button>}</div></div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- 👁️ the Invisible Threat Detector ---------------- */
export function ThreatTab({ K, store, onPoints, onBack }: any) {
  const recs = useMemo(() => store.get(K('mistakes'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const ses = useMemo(() => itdSession(recs, 5), [recs]);
  const [k, setK] = useState(0); const E: ITD | undefined = ses[k];
  const [taps, setTaps] = useState<number[]>([]); const [step, setStep] = useState<'taps' | 'reply' | 'done'>('taps'); const [g, setG] = useState<any>(null); const [rep, setRep] = useState<any>(null);
  if (!E) return <div className="rb-wrap"><div className="rb-card"><h3>👁️ Threat Detector</h3><p>No exercises yet: they are built from positions in your own games. Analyse some games first.</p></div><div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  const B = new Board(E.fen);
  const gradeT = () => { const r = gradeTaps(E.loose, taps); setG(r); push(store, K, 'itd', { at: Date.now(), src: E.src, level: E.level, taps: r.ok }); if (r.ok) onPoints(10); setStep(E.replies.length ? 'reply' : 'done'); };
  const pick = (i: number) => { const ok = E.replies[i].ok; setRep({ i, ok }); push(store, K, 'itd', { at: Date.now(), src: E.src, level: E.level, reply: ok }); if (ok) onPoints(10); setStep('done'); };
  const marks = g ? Object.fromEntries([...E.loose.map(s => [s, taps.includes(s) ? '✅' : '❗']), ...g.wrong.map((s: number) => [s, '✖'])]) : undefined;
  return (
    <div className="rb-wrap">
      <div className="rb-hero"><h2>👁️ Threat Detector</h2><p className="rb-sub">The position is frozen. What is really going on? <span lang="ja">見えない脅威</span></p><p className="u-small">{k + 1}/{ses.length} · level {E.level} · {E.title} · {B.turn === 'w' ? 'White (you)' : 'Black (you)'} to move</p></div>
      <div className="rm-board"><RadarBoard board={B.b} flip={B.turn === 'b'} picked={taps} marks={marks} onTap={step === 'taps' ? ((s: number) => setTaps(t => t.includes(s) ? t.filter(x => x !== s) : [...t, s])) : undefined} label="Frozen position" /></div>
      {step === 'taps' && <div className="rb-card"><p><b>Tap every piece of yours that has no defender</b> (loose or hanging). {E.loose.length === 0 ? 'It may be none — then just press check.' : ''}</p>
        <div className="u-row"><button className="u-btn u-main" onClick={gradeT}>✔ Check ({taps.length} marked)</button></div></div>}
      {step === 'reply' && <div className="rb-card">{g && <p className={g.ok ? 'c-green' : 'c-red'}>{g.ok ? '✅ All found.' : `❗ ${g.missed.length} missed, ${g.wrong.length} wrong — see the board.`}</p>}
        <p><b>If you “pass”, what is their strongest forcing reply?</b></p>
        <div className="rb-chips">{E.replies.map((r, i) => <button key={r.san} className="u-btn" onClick={() => pick(i)}>{r.san}</button>)}</div></div>}
      {step === 'done' && <div className="rb-card">{g && <p className={g.ok ? 'c-green' : 'c-red'}>{g.ok ? '✅ Loose pieces: all found.' : `Loose pieces: ${g.missed.length} missed.`}</p>}
        {rep && <p className={rep.ok ? 'c-green' : 'c-red'}>{rep.ok ? '✅ Right reply.' : `❌ Not that one.`} {E.replyWhy}</p>}
        <div className="u-row">{k + 1 < ses.length ? <button className="u-btn u-main" onClick={() => { setK(k + 1); setTaps([]); setG(null); setRep(null); setStep('taps'); }}>Next ▶</button> : <button className="u-btn u-main" onClick={onBack}>🏁 Finish</button>}</div></div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- 👿 Nemesis ---------------- */
export function NemesisTab({ K, store, onPoints, onBack }: any) {
  const recs = useMemo(() => store.get(K('mistakes'), []), []); const log = useMemo(() => store.get(K('glog'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const Q0 = useMemo(() => nemesisQueue(recs, log), [recs, log]);
  const [items, setItems] = useState<NemItem[]>(Q0.items); const [k, setK] = useState(0); const [sel, setSel] = useState<number | null>(null); const [res, setRes] = useState<any>(null); const [score, setScore] = useState({ ok: 0, all: 0 });
  const it = items[k];
  const move = (m: Move) => { if (res) return; const r = drillOk(it.it, m); setRes(r); setScore(s => ({ ok: s.ok + (r.ok ? 1 : 0), all: s.all + 1 })); if (r.ok) onPoints(15);
    push(store, K, 'nem', { at: Date.now(), shape: it.it.shape, ok: r.ok, own: it.it.own, check: !!it.check });
    if (!r.ok) { const more = nemesisMore(it.it.shape, items.map(x => x.it.fen)); if (more) setItems(x => [...x, more]); } };
  if (!it) return <div className="rb-wrap"><div className="rb-card"><h3>👿 Nemesis</h3><p>{Q0.note}</p>{score.all > 0 && <p>Session: {score.ok}/{score.all} right.</p>}</div><div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  return (
    <div className="rb-wrap">
      <div className="rb-hero"><h2>👿 Nemesis</h2><p className="rb-sub">It attacks your weakest pattern until it is gone <span lang="ja">ネメシス</span></p><p className="u-small">{Q0.note}</p></div>
      <div className="rb-card"><p><b>{k + 1}/{items.length}</b> · {SHAPES[it.it.shape].icon} {SHAPES[it.it.shape].name} · {it.why} {it.check ? '🔎' : ''}</p>
        <p className="u-small">{it.it.title} — {it.it.hint}</p>
        <div className="rm-board"><TapBoard fen={it.it.fen} sel={sel} setSel={setSel} onMove={move} /></div>
        {res && <p className={res.ok ? 'c-green' : 'c-red'}><b>{res.ok ? '✅ ' + res.rev.playedSan : '❌ ' + res.rev.playedSan}</b>{!res.ok && res.rev.bestSan ? ` — better: ${res.rev.bestSan}` : ''}{it.check && !res.ok ? ' · The “corrected” pattern is NOT solid yet: it goes back on the active list.' : ''}</p>}
        {res && <div className="u-row">{k + 1 < items.length ? <button className="u-btn u-main" onClick={() => { setRes(null); setSel(null); setK(k + 1); }}>Next ▶</button> : <button className="u-btn u-main" onClick={() => setK(k + 1)}>🏁 Finish ({score.ok}/{score.all})</button>}</div>}</div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}

/* ---------------- 📈 Progress: Learning Index, clock profile, weekly experiment, wins autopsy ---------------- */
export function ProgressTab({ K, store, stats, onOpenGame, onBack }: any) {
  const S = useMemo(() => ({ recs: store.get(K('mistakes'), []), log: store.get(K('glog'), []), deck: store.get(K('deck'), []), lab: store.get(K('lab'), []), itd: store.get(K('itd'), []), mirror: store.get(K('mirror'), []), archive: store.get(K('archive'), []) }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const M = useMemo(() => learningIndex(S), [S]);
  const D = useMemo(() => decisionProfile(S.archive, S.recs), [S]);
  const wins = useMemo(() => winsAutopsy(S.archive), [S]);
  const steps = (stats && stats.steps) || { ok: 0, all: 0 };
  const [week, setWeek] = useState(() => store.get(K('week'), null));
  const W = week ? weekStatus(week, S.recs, S.log, steps) : null;
  const begin = (kind: string) => { const w = startWeek(kind, S.recs, S.log, steps); store.set(K('week'), w); setWeek(w); };
  const endW = () => { if (week && W) push(store, K, 'weeks', { ...week, end: Date.now(), result: W.verdict }); store.del(K('week')); setWeek(null); };
  const topKinds = useMemo(() => { const c: any = {}; S.recs.forEach((r: any) => { c[kindOf(r)] = (c[kindOf(r)] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 3); }, [S]);
  const bar = (v: number | null) => v === null ? null : <span className="rg-bar" aria-hidden="true"><i style={{ width: `${v}%` }} /></span>;
  return (
    <div className="rb-wrap rg-prog">
      <StageBar at={4} />
      <div className="rb-hero"><h2>📈 The Progress Report</h2><p className="rb-sub">Learning, measured — never invented <span lang="ja">成長レポート</span></p></div>
      <div className="rb-card"><h3>🎓 Learning Index</h3><p className="u-small">{indexHeadline(M)}</p>
        <ul className="rg-measures">{M.map(m => <li key={m.id}><div className="rg-mh"><b>{m.icon} {m.name}</b><b className="rg-score">{m.score === null ? '—' : m.score}</b></div>{bar(m.score)}
          <p className="u-small">{m.score === null ? 'Not enough data to measure this honestly.' : ''} {m.evidence} · confidence: {m.conf}{m.delta !== null && m.score !== null ? ` · change: ${m.delta > 0 ? '+' : ''}${m.delta}` : ''}</p>
          <p className="u-small">👉 {m.next}</p></li>)}</ul></div>
      <div className="rb-card"><h3>⏱️ Decision-Making Profile</h3>{D.has ? <ul className="rb-facts">{D.lines.map(l => <li key={l}>{l}</li>)}</ul> : null}<p className="u-small">{D.evidence}</p></div>
      <div className="rb-card"><h3>🧪 This week’s experiment</h3>
        {!week && <><p>Pick ONE habit. The baseline is taken now; after 3+ analysed games the numbers are compared.</p>
          <div className="rb-chips">{topKinds.map(kd => <button key={kd} className="u-btn" onClick={() => begin(kd)}>{KINDS[kd].icon} {KINDS[kd].rule}</button>)}</div>
          {!topKinds.length && <p className="u-small">No mistakes recorded yet, so there is nothing to experiment on.</p>}</>}
        {week && W && <><p className="rh-rule">📌 <b>{week.habit}</b></p><p>{W.verdict}</p><p className="u-small">{W.used} Baseline: {week.baseRate} per game over {week.baseGames} games.</p>
          <div className="u-row">{W.done && <button className="u-btn u-main" onClick={endW}>🏁 Close the week</button>}<button className="u-btn" onClick={endW}>Stop the experiment</button></div></>}</div>
      {wins.length > 0 && <div className="rb-card"><h3>🎭 Winning Position Autopsy</h3><p className="u-small">Wins are analysed as seriously as losses. These wins hid real problems:</p>
        <ul className="rh-ins">{wins.slice(0, 5).map(w => <li key={w.id} className="bad"><p><b>{w.gdate} · {w.title}</b> — {w.note}</p><button className="u-btn" onClick={() => onOpenGame(w.id)}>📂 Open this game</button></li>)}</ul></div>}
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>
  );
}
export { gradeCard };
