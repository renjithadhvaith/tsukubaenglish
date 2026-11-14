// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radarMemory.test.ts
/* 🗣️ Blunder Radar 2.0, Batch 2 screens.
   HonestPanel  : inside a game report — the frank sentence across games, PATTERN ALERT, and the 8 points per mistake.
   BatchTab     : fetch the last N games (chess.com, Lichess, pasted PGNs) and analyse them in the background.
   CoachView    : the Honest-Coach report across the analysed games.
   BackupTab    : download a backup file / merge one back in (never deletes anything).
   PatternList  : recurring patterns and their state (for the dashboard). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Board, uci } from './chess';
import { parsePGN } from './pgn';
import { reviewMove } from './coach';
import { RadarBoard } from './RadarBoard';
import { chessComGames, lichessGames, splitRefs, friendlyError, cleanName, type GameRef } from './importers';
import { resolveGameId } from './radarReflect';
import { sfActive, sfAnalyse } from './sfEngine';
import { MATE } from './engine';
import { honestExplain, recurring, patternStatuses, patternName, gameOrder, honestVerdict, kindOf, confOf, serious, archiveAdd, saveRecords, logGame, exportBackup, planImport, applyImport, trainingOf, pgnOf, KINDS, CONF_INFO, CTX_INFO, today, type Arch } from './radarMemory';
import { coachReport, reportText } from './radarBatch';
import { makePool, type Pool } from './radarPool';
import { DiagnosisBox, AltUniverse, FilterBar } from './RadarTree';
import { rootSummary, ROOTS, archivePasses, filterText, type Filter } from './radarRoots';
import { loadReflections } from './radarReflect';
import { chessComFind, lichessFind, pasteFind } from './importers';
import { feedDeck } from './radarMemory';
import { cloudSave, cloudLoad } from './radarCloud';
import { syncRadar } from './radarSync';
import coachNotes from '../data/radarCoachNotes.json';

const mv = (r: any) => `${r.moveNo}${r.color === 'b' ? '…' : '.'} ${r.san}`;
const LBL: Record<string, string> = { blunder: '🔴', mistake: '🟠', inaccuracy: '🟡' };
function Mini({ fen, flip, arrows }: { fen: string; flip: boolean; arrows?: any[] }) { if (!fen) return null; let B: Board; try { B = new Board(fen); } catch { return null; } return <div className="rh-mini"><RadarBoard board={B.b} flip={flip} small arrows={arrows} label="Position" /></div>; }
const arrowsFor = (fen: string, san: string, best?: string) => { try { const B = new Board(fen); const a: any[] = []; const m = B.parse(san); if (m) a.push({ from: m.from, to: m.to, color: 'red' }); const b = best ? B.parse(best) : null; if (b) a.push({ from: b.from, to: b.to, color: 'green', dash: true }); return a; } catch { return []; } };

/* ---------------- the 8 points of one mistake ---------------- */
export function EightPoints({ X }: { X: any }) {
  const C = CONF_INFO[X.hk.conf]; const K = KINDS[X.hk.kind];
  return (
    <div className="rh-eight">
      <p className="rh-kind"><b>{K.icon} {K.en}</b> <span className="u-small">{C.icon} {C.en}</span>{X.hk.ctx.map((c: string) => <span key={c} className="rb-type">{CTX_INFO[c].icon} {CTX_INFO[c].en}</span>)}</p>
      {X.hk.conf === 'preference' ? <p className="u-small">This is a small engine preference, not a mistake. It is shown only for completeness.</p> : null}
      <ol className="rh-list">
        <li><b>You played</b> {X.played}</li>
        <li><b>The position demanded</b> {X.demanded}</li>
        <li><b>You overlooked</b> {X.overlooked}</li>
        <li><b>Why it was a problem</b> {X.why}</li>
        <li><b>What they could do</b> {X.opp}</li>
        <li><b>Better, practical choice</b> {X.alt}</li>
        <li><b>The thinking that finds it</b><ul>{X.think.map((t: string) => <li key={t}>{t}</li>)}</ul></li>
        <li><b>Rule to remember</b> {X.rule}</li>
      </ol>
      {X.hk.evidence.length > 0 && <p className="u-small">🔎 Evidence: {X.hk.evidence.join(' ')}</p>}
    </div>
  );
}

/* ---------------- inside one game's report ---------------- */
export function HonestPanel({ K, store, recs, reviews, game, you, open, onJump }: { K: (k: string) => string; store: any; recs: any[]; reviews: Record<number, any>; game: any; you: 'w' | 'b'; open?: boolean; onJump?: (ply: number, kind: 'recheck', label: string) => void }) {
  const all = useMemo(() => store.get(K('mistakes'), []), [recs]); // eslint-disable-line react-hooks/exhaustive-deps
  const log = useMemo(() => store.get(K('glog'), []), [recs]); // eslint-disable-line react-hooks/exhaustive-deps
  const deck = useMemo(() => store.get(K('deck'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const gid = recs[0] ? recs[0].gid : null;
  const order = useMemo(() => gameOrder(log, all), [log, all]);
  const V = useMemo(() => honestVerdict(all, order), [all, order]);
  const history = useMemo(() => all.filter((r: any) => r.gid !== gid), [all, gid]);
  const main = recs.filter(serious);
  const alerts = useMemo(() => { const seen = new Set<string>(); return main.map(r => ({ r, R: recurring(r, history) })).filter(x => (x.R.status === 'repeated' || x.R.status === 'once' || x.R.status === 'lookalike') && !seen.has(x.R.key + x.R.status) && seen.add(x.R.key + x.R.status)); }, [main.length, history]); // eslint-disable-line react-hooks/exhaustive-deps
  const [openI, setOpenI] = useState<number | null>(null); const [X, setX] = useState<any>(null); const [alt, setAlt] = useState<any>(null);
  const show = (r: any) => { if (openI === r.ply) { setOpenI(null); return; } setOpenI(r.ply); const rev = reviews[r.ply]; const fen = game.plies[r.ply].fenBefore; try { setX(honestExplain(rev, fen, r)); } catch { setX(null); } };
  return (
    <details className="rb-card rh-panel" open={open}>
      <summary><b>🗣️ Honest Coach</b> <span lang="ja" className="u-small">正直なコーチ</span>{alerts.some(a => a.R.status === 'repeated') ? <span className="rh-alert-chip"> ⚠️ pattern alert</span> : null}</summary>
      <p className={'rh-verdict ' + V.tone}>{V.text}</p>
      {V.evidence.length > 0 && <p className="u-small">Evidence: {V.evidence.join(' · ')}</p>}
      {alerts.map(({ r, R }) => (
        <div key={R.key + R.status} className={'rh-alert ' + R.status}>
          <p className="rh-alert-h">{R.status === 'repeated' ? '⚠️ PATTERN ALERT — YOU HAVE SEEN THIS BEFORE' : R.status === 'once' ? '👀 Seen once before' : '🔍 Looks similar, different cause'}</p>
          <p>{mv(r)}: {R.text}</p>
          {R.status !== 'lookalike' && <details><summary className="u-small">Earlier cases ({R.prior.length})</summary>
            <div className="rh-prior">{R.prior.slice(0, 4).map((h: any) => <div key={h.id} className="rh-pcase"><Mini fen={h.fen} flip={h.color === 'b'} arrows={arrowsFor(h.fen, h.san, h.bestSan || h.best)} /><p className="u-small">{h.gameDate || h.date} · {mv(h)} · {h.label}<br />{h.hev || h.lesson}</p></div>)}</div>
            <p className="u-small">What repeats: the same shape ({patternName(R.key)}) with the same cause. Rule: <b>{KINDS[kindOf(r)].rule}</b></p></details>}
        </div>))}
      {!main.length ? <p className="u-small">No serious mistakes in this game{recs.length ? ' (only small engine preferences)' : ''}.</p> : <>
        <p className="u-small">Tap a move for the 8 points: what you played, what the position demanded, what you overlooked, and the rule.</p>
        <ul className="rh-rows">{main.map(r => { const T = trainingOf(r, deck); return (
          <li key={r.id}><button className="rh-row" aria-expanded={openI === r.ply} onClick={() => show(r)}><span>{LBL[r.label] || '•'} <b>{mv(r)}</b></span><span className="u-small">{KINDS[kindOf(r)].icon} {KINDS[kindOf(r)].short} · {CONF_INFO[confOf(r)].icon}{T.status !== 'not in deck' ? ` · 🔁 ${T.status}` : ''}</span></button>
            {openI === r.ply && X && <><EightPoints X={X} /><DiagnosisBox K={K} store={store} rec={r} /><div className="u-row"><button className="u-btn" onClick={() => setAlt({ fen: game.plies[r.ply].fenBefore, played: r.san, next: game.plies.slice(r.ply + 1, r.ply + 9).map((p: any) => p.san), best: reviews[r.ply] && reviews[r.ply].best ? uci(reviews[r.ply].best) : undefined })}>🌌 Alternative universe</button>{onJump && <button className="u-btn" onClick={() => onJump(r.ply, 'recheck', r.label)}>🔁 Try this position again</button>}</div></>}</li>); })}</ul></>}
      {alt && <AltUniverse {...alt} onClose={() => setAlt(null)} />}
    </details>
  );
}

/* ---------------- patterns for the dashboard ---------------- */
const ST: Record<string, string> = { active: '🔴 active', returned: '↩️ came back', improving: '📈 improving', corrected: '✅ corrected', single: '· once' };
export function PatternList({ K, store }: { K: (k: string) => string; store: any }) {
  const recs = useMemo(() => store.get(K('mistakes'), []), []); const log = useMemo(() => store.get(K('glog'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const P = useMemo(() => patternStatuses(recs, gameOrder(log, recs)).filter(p => p.status !== 'single'), [recs, log]);
  if (!P.length) return null;
  return <div className="rb-card"><h4 className="rb-h">🔁 Recurring patterns <span className="u-small">(same shape + same cause, 2+ games)</span></h4>
    <ul className="rh-pats">{P.slice(0, 8).map(p => <li key={p.key}><b>{patternName(p.key)}</b> <span className={'rh-st ' + p.status}>{ST[p.status]}</span><br /><span className="u-small">{p.n} cases in {p.games} games. {p.text}</span></li>)}</ul></div>;
}

/* ---------------- 🗂️ batch analysis ---------------- */
type QJob = { pgn: string; you: 'w' | 'b'; gid: string; title: string };
export function BatchTab({ K, store, onReport, onBack }: { K: (k: string) => string; store: any; onReport: () => void; onBack: () => void }) {
  const [src, setSrc] = useState<'chesscom' | 'lichess' | 'paste'>(() => store.get(K('batch.src'), 'chesscom'));
  const [name, setName] = useState(() => store.get(K('cc'), '')); const [li, setLi] = useState(() => store.get(K('li'), '')); const [me, setMe] = useState(() => store.get(K('batch.me'), ''));
  const [text, setText] = useState(''); const [count, setCount] = useState<number>(() => store.get(K('batch.n'), 25)); const [useSf, setUseSf] = useState(false);
  const [flt, setFlt] = useState<Filter>(() => store.get(K('batch.f'), {})); const [note, setNote] = useState('');
  const [phase, setPhase] = useState<'setup' | 'loading' | 'pick' | 'run' | 'done'>('setup'); const [err, setErr] = useState('');
  const [jobs, setJobs] = useState<QJob[]>([]); const [skipped, setSkipped] = useState<string[]>([]); const [again, setAgain] = useState(false);
  const saved = store.get(K('batch.q'), null); const archive: Arch[] = store.get(K('archive'), []);
  const [prog, setProg] = useState<Record<string, [number, number]>>({}); const [done, setDone] = useState<string[]>([]); const doneRef = useRef<string[]>([]); const [fed, setFed] = useState(0); const [fails, setFails] = useState<string[]>([]); const [mode, setMode] = useState('');
  const poolRef = useRef<Pool | null>(null); const t0 = useRef(0); const alive = useRef(true);
  useEffect(() => () => { alive.current = false; if (poolRef.current) poolRef.current.stop(); }, []);

  const load = async () => {
    setErr(''); setPhase('loading'); store.set(K('batch.src'), src); store.set(K('batch.n'), count);
    try {
      let refs: GameRef[] = []; store.set(K('batch.f'), flt); const F = { ...flt, count };
      const found = src === 'chesscom' ? (store.set(K('cc'), name), await chessComFind(name, F)) : src === 'lichess' ? (store.set(K('li'), li), await lichessFind(li, F)) : (store.set(K('batch.me'), me), pasteFind(text, me, F));
      refs = found.refs; setNote(`${filterText(flt)}: ${refs.length} matching game${refs.length === 1 ? '' : 's'} (${found.scanned} looked at).${found.note ? ' ' + found.note : ''}`);
      const games = loadGames(); const q: QJob[] = []; const skip: string[] = [];
      refs.slice(0, count).forEach(r => {
        const g = parsePGN(r.pgn)[0]; const title = `${r.white} vs ${r.black}${r.when ? ' · ' + r.when : ''}`;
        if (!g || !g.plies.length) { skip.push(`${title}: no moves`); return; }
        if (!r.you) { skip.push(`${title}: your colour is unknown${src === 'paste' ? ' (check “your name in these games”)' : ''}`); return; }
        q.push({ pgn: r.pgn, you: r.you, gid: resolveGameId(g, r.you, games), title });
      });
      if (!q.length) { setErr(skip.length ? 'No game could be used: ' + skip.slice(0, 3).join(' · ') : 'No games found.'); setPhase('setup'); return; }
      setJobs(q); setSkipped(skip); setPhase('pick');
    } catch (e) { setErr(friendlyError(e, src === 'chesscom' ? 'chess.com' : src === 'lichess' ? 'Lichess' : 'the text')); setPhase('setup'); }
  };
  const loadGames = () => store.get(K('games'), []);
  const fresh = (q: QJob[]) => (again ? q : q.filter(j => !archive.some(a => a.id === j.gid)));
  const sfExts = async (pgn: string, you: 'w' | 'b') => {
    const g = parsePGN(pgn)[0]; const fens = g.plies.map(p => p.fenBefore); const L = g.plies[g.plies.length - 1]; const B = new Board(L.fenBefore); B.make(L.move); fens.push(B.fen());
    const cp: (number | null)[] = []; const best: string[] = [];
    for (const f of fens) { const P = new Board(f); const sgn = P.turn === 'w' ? 1 : -1; if (!P.moves().length) { cp.push(P.inCheck() ? -sgn * MATE : 0); best.push(''); continue; } const r = await sfAnalyse(f, 300); cp.push(r ? sgn * r.cp : null); best.push(r ? r.best : ''); if (!alive.current) return undefined; }
    const ex: Record<number, any> = {}; g.plies.forEach((p, i) => { if (fens[i].split(' ')[1] === you && cp[i] !== null && cp[i + 1] !== null) ex[i] = { before: cp[i], after: cp[i + 1], best: best[i], from: 'sf' }; });
    return ex;
  };
  const run = async (q: QJob[]) => {
    if (!q.length) { setPhase('done'); return; }
    store.set(K('batch.q'), { jobs: q, at: Date.now() }); setPhase('run'); setDone([]); setFails([]); setProg({}); t0.current = Date.now();
    const pool = makePool(); poolRef.current = pool; setMode(pool.mode === 'workers' ? `${pool.size} background worker${pool.size === 1 ? '' : 's'}` : 'this page (no background workers)');
    const left = q.slice(); const sf = useSf && sfActive();
    const lane = async () => {
      while (left.length && alive.current) {
        const j = left.shift()!;
        try {
          const exts = sf ? await sfExts(j.pgn, j.you) : undefined;
          const d = await pool.run({ pgn: j.pgn, you: j.you, gid: j.gid, date: today(), exts }, (k, n) => alive.current && setProg(p => ({ ...p, [j.gid]: [k, n] })));
          if (!alive.current) return;
          const a = archiveAdd(store, K('archive'), d.arch); saveRecords(store, K('mistakes'), j.gid, d.recs); logGame(store, K('glog'), j.gid, d.arch.gdate);
          if (!a.ok) setFails(f => [...f, `${j.title}: the device storage is full`]);
          const Q = store.get(K('batch.q'), null); if (Q) store.set(K('batch.q'), { ...Q, jobs: Q.jobs.filter((x: QJob) => x.gid !== j.gid) });
          doneRef.current.push(j.gid); setDone(x => [...x, j.gid]);
        } catch (e: any) { if (!alive.current || (e && e.message === 'stopped')) return; setFails(f => [...f, `${j.title}: ${e && e.message ? e.message : 'could not be analysed'}`]); const Q = store.get(K('batch.q'), null); if (Q) store.set(K('batch.q'), { ...Q, jobs: Q.jobs.filter((x: QJob) => x.gid !== j.gid) }); }
      }
    };
    await Promise.all(Array.from({ length: pool.size }, lane));
    if (!alive.current) return; pool.stop(); poolRef.current = null; store.del(K('batch.q'));
    { const deck = store.get(K('deck'), []); const add = feedDeck(deck, store.get(K('mistakes'), []), doneRef.current); if (add.length) { store.set(K('deck'), [...deck, ...add]); setFed(add.length); } }
    setPhase('done');
  };
  const stop = () => { if (poolRef.current) poolRef.current.stop(); poolRef.current = null; alive.current = false; onBack(); };

  if (phase === 'run') {
    const total = jobs.length || 1; const part = Object.entries(prog).filter(([g]) => !done.includes(g)).reduce((a, [, [k, n]]) => a + (n ? k / n : 0), 0); const frac = (done.length + fails.length + part) / total;
    const el = (Date.now() - t0.current) / 1000; const eta = frac > 0.03 ? Math.round(el / frac - el) : null;
    return <div className="rb-wrap"><div className="rb-card u-center"><h3>🗂️ Analysing your games</h3>
      <p role="status"><b>{done.length}</b> of {total} games done{fails.length ? ` · ${fails.length} could not be read` : ''}</p>
      <div className="rm-prog" aria-hidden="true"><span style={{ width: `${Math.round(100 * frac)}%` }} /></div>
      <p className="u-small">{eta !== null ? `About ${eta > 90 ? Math.round(eta / 60) + ' min' : eta + ' s'} left. ` : ''}Running in {mode}{useSf && sfActive() ? ' with 🐟 Stockfish' : ''}. Every finished game is saved at once, so you can stop and resume later.</p>
      <p className="u-small">Keep this page open. On a phone, keep the screen on.</p></div>
      <div className="u-row"><button className="u-btn" onClick={stop}>⏸ Stop (keep what is done)</button></div></div>;
  }
  if (phase === 'done') return <div className="rb-wrap"><div className="rb-card u-center"><h3>✅ Done</h3><p>{done.length} game{done.length === 1 ? '' : 's'} analysed and saved.{fed ? ` ${fed} new card${fed === 1 ? '' : 's'} went to Fix my blunders (max 6 per batch, so the deck is never flooded).` : ''}</p>
    {fails.length > 0 && <details><summary>{fails.length} problem{fails.length === 1 ? '' : 's'}</summary><ul className="rb-facts">{fails.map(f => <li key={f} className="u-small">{f}</li>)}</ul></details>}
    <div className="u-row"><button className="u-btn u-main rb-big" onClick={onReport}>🗣️ Open the Honest Coach report ▶</button></div></div>
    <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  if (phase === 'pick') { const f = fresh(jobs); const w = jobs.filter(j => j.you === 'w').length;
    return <div className="rb-wrap"><div className="rb-card"><h3>🗂️ {jobs.length} game{jobs.length === 1 ? '' : 's'} found</h3>
      <p>{w} as White, {jobs.length - w} as Black. {jobs.length - f.length ? `${jobs.length - f.length} already analysed.` : ''}</p>
      {note && <p className="u-small">🎛️ {note}</p>}
      {skipped.length > 0 && <details><summary className="u-small">{skipped.length} skipped</summary><ul className="rb-facts">{skipped.map(s => <li key={s} className="u-small">{s}</li>)}</ul></details>}
      {jobs.length - f.length > 0 && <label className="rh-check"><input type="checkbox" checked={again} onChange={e => setAgain(e.target.checked)} /> Analyse the already-analysed games again</label>}
      {sfActive() && <label className="rh-check"><input type="checkbox" checked={useSf} onChange={e => setUseSf(e.target.checked)} /> 🐟 Use Stockfish too (stronger verdicts, about 3× slower)</label>}
      <p className="u-small">Time: about {Math.max(1, Math.round(fresh(jobs).length * 0.4 * (useSf && sfActive() ? 3 : 1)))} min on a laptop, longer on a phone. The Mirror is skipped for batch games.</p>
      <div className="u-row"><button className="u-btn u-main rb-big" disabled={!f.length} onClick={() => { setJobs(f); void run(f); }}>▶ Analyse {f.length} game{f.length === 1 ? '' : 's'}</button>{!f.length && <button className="u-btn" onClick={onReport}>🗣️ Open the report</button>}</div></div>
      <div className="u-row"><button className="u-btn" onClick={() => setPhase('setup')}>⬅ Back</button></div></div>; }
  return (
    <div className="rb-wrap">
      <div className="rb-hero"><h2>🗂️ Analyse many games</h2><p className="rb-sub">Your last games, checked one by one, then one honest report <span lang="ja">まとめて分析</span></p></div>
      {saved && saved.jobs && saved.jobs.length > 0 && phase === 'setup' && <div className="rb-card"><p>⏸ A batch was stopped with <b>{saved.jobs.length}</b> game{saved.jobs.length === 1 ? '' : 's'} left.</p><div className="u-row"><button className="u-btn u-main" onClick={() => { setJobs(saved.jobs); void run(saved.jobs); }}>▶ Resume</button><button className="u-btn" onClick={() => { store.del(K('batch.q')); setErr(''); setPhase('setup'); }}>Forget it</button></div></div>}
      <div className="rb-tabs" role="tablist">{[['chesscom', '♟️ chess.com'], ['lichess', '🐴 Lichess'], ['paste', '📋 Paste PGNs']].map(([k, t]) => <button key={k} role="tab" aria-selected={src === k} className={'rb-tab' + (src === k ? ' on' : '')} onClick={() => setSrc(k as any)}>{t}</button>)}</div>
      <form className="rb-form" onSubmit={e => { e.preventDefault(); void load(); }}>
        {src === 'chesscom' && <label>chess.com username <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. hikaru" autoComplete="off" /></label>}
        {src === 'lichess' && <label>Lichess username <input value={li} onChange={e => setLi(e.target.value)} placeholder="e.g. DrNykterstein" autoComplete="off" /></label>}
        {src === 'paste' && <><label>Your name in these games <input value={me} onChange={e => setMe(e.target.value)} placeholder="as written in [White] / [Black]" autoComplete="off" /></label>
          <textarea rows={6} value={text} onChange={e => setText(e.target.value)} placeholder="Paste many games (PGN). Or open a .pgn file below." />
          <input type="file" accept=".pgn,.txt,text/plain" onChange={e => { const f = e.target.files && e.target.files[0]; if (f) f.text().then(setText); }} /></>}
        <label>How many? <select value={count} onChange={e => setCount(+e.target.value)}>{[10, 25, 50].map(n => <option key={n} value={n}>last {n} games</option>)}</select></label>
        <FilterBar f={flt} setF={setFlt} compact />
        <button className="u-btn u-main" type="submit" disabled={phase === 'loading' || (src === 'chesscom' ? !name.trim() : src === 'lichess' ? !li.trim() : !text.trim())}>{phase === 'loading' ? '⏳ Loading…' : '🔍 Find the games'}</button>
      </form>
      {err && <p className="rm-warn" role="alert">{err}</p>}
      <p className="u-small">Lichess is asked without cloud evaluations (to stay within its limits); games that Lichess already analysed bring their own evaluations. Stockfish is used only if you turn it on in your teacher profile.</p>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button>{archive.length > 0 && <button className="u-btn" onClick={onReport}>🗣️ Report ({archive.length} game{archive.length === 1 ? '' : 's'})</button>}</div>
    </div>
  );
}

/* ---------------- 🗣️ the report across games ---------------- */
export function CoachView({ K, store, onOpenGame, onDrill, onTree, onBack }: { K: (k: string) => string; store: any; onOpenGame: (pgn: string, you: 'w' | 'b') => void; onDrill: (d: string) => void; onTree?: () => void; onBack: () => void }) {
  const all: Arch[] = useMemo(() => store.get(K('archive'), []), []); const recs = useMemo(() => store.get(K('mistakes'), []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [flt, setFlt0] = useState<Filter>(() => store.get(K('coach.f'), {})); const setFlt = (f: Filter) => { setFlt0(f); store.set(K('coach.f'), f); };
  const archive = useMemo(() => all.filter(a => archivePasses(a, flt)), [all, flt]);
  const [limit, setLimit] = useState(25); const R = useMemo(() => coachReport(archive, recs, limit), [archive, recs, limit]);
  const roots = useMemo(() => { if (!R) return []; const ids = new Set(archive.slice().sort((a, b) => (a.gdate || '').localeCompare(b.gdate || '') || a.at - b.at).slice(-limit).map(a => a.id)); return rootSummary(recs.filter((r: any) => ids.has(r.gid)), loadReflections(store, K('mirror')), store.get(K('deck'), []), recs); }, [R]); // eslint-disable-line react-hooks/exhaustive-deps
  const [alt, setAlt] = useState<any>(null);
  const altOf = (e: any) => { const a = all.find(x => x.id === e.gid); let next: string[] = []; if (a) { const g = parsePGN(pgnOf(a))[0]; if (g) next = g.plies.slice(e.ply + 1, e.ply + 9).map((p: any) => p.san); } setAlt({ fen: e.fen, played: e.move.split(' ').pop(), next, best: e.best }); };
  const [ex, setEx] = useState<string | null>(null); const [X, setX] = useState<any>(null); const [copied, setCopied] = useState(false);
  const explain = (e: any) => { const id = e.gid + ':' + e.ply; if (ex === id) { setEx(null); return; } setEx(id); setX(null); setTimeout(() => { try { const B = new Board(e.fen); const m = B.parse(e.move.split(' ').pop()); const r = recs.find((x: any) => x.gid === e.gid && x.ply === e.ply); if (m) setX(honestExplain(reviewMove(e.fen, m), e.fen, r || {})); } catch { setX(null); } }, 30); };
  const open = (gid: string) => { const a = archive.find(x => x.id === gid); if (a) onOpenGame(pgnOf(a), a.you); };
  if (!R) return <div className="rb-wrap"><div className="rb-card"><h3>🗣️ Honest Coach report</h3><p>{all.length ? `No analysed game matches the filters (${filterText(flt)}).` : 'No analysed games yet. Use 🗂️ Analyse many games, or review a game.'}</p></div>{all.length > 0 && <FilterBar f={flt} setF={setFlt} />}<div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>;
  const DR: Record<string, string> = { shapes: '🧩 Shape drills', openings: '📖 Openings', deck: '🔁 Fix my blunders', spar: '⚔️ Sparring' };
  return (
    <div className="rb-wrap rh-report">
      <div className="rb-hero"><h2>🗣️ Honest Coach</h2><p className="rb-sub">{R.n} games · {R.span} <span lang="ja">正直なコーチのレポート</span></p>
        <div className="rb-tabs" role="radiogroup" aria-label="How many games">{[10, 25, 50].map(n => <button key={n} role="radio" aria-checked={limit === n} className={'rb-tab' + (limit === n ? ' on' : '')} onClick={() => setLimit(n)}>last {n}</button>)}</div></div>
      <FilterBar f={flt} setF={setFlt} compact />
      {(flt.color || flt.from || flt.to || flt.speed || flt.result) && <p className="u-small u-center">🎛️ {filterText(flt)}: {archive.length} of {all.length} analysed games match.</p>}
      <div className="rh-stats"><div><b>{R.wins}-{R.draws}-{R.losses}</b><span>W-D-L</span></div><div><b>{R.acc !== null ? R.acc + '%' : '—'}</b><span>accuracy</span></div><div><b>{R.perGame.blunders}</b><span>🔴 blunders / game</span></div><div><b>{R.perGame.mistakes}</b><span>🟠 mistakes / game</span></div><div><b>{R.byColor.w.score}%</b><span>⚪ score ({R.byColor.w.n})</span></div><div><b>{R.byColor.b.score}%</b><span>⚫ score ({R.byColor.b.n})</span></div></div>
      <div className={'rb-card rh-big ' + R.verdict.tone}><p className="rh-verdict">{R.verdict.text}</p>{R.verdict.evidence.length > 0 && <p className="u-small">Evidence: {R.verdict.evidence.join(' · ')}</p>}</div>
      {R.priorities.map((p, i) => { const Kd = KINDS[p.kind]; return (
        <div key={p.kind} className="rb-card rh-pri">
          <h3>{i === 0 ? '🎯 Priority 1' : '🎯 Priority 2'}: {Kd.icon} {Kd.en}</h3>
          <p>{p.n} serious case{p.n === 1 ? '' : 's'} in {p.games} of {R.n} games ({p.perGame} per game) · {p.status === 'improving' ? '📈 improving' : '🔴 active'} · {p.conf === 'clear' ? '🎯 mostly clear tactical errors' : p.conf === 'likely' ? '🔎 likely' : '🧭 judgement'}</p>
          {p.ctx.length > 0 && <p className="u-small">Often: {p.ctx.join(' · ')}</p>}
          <p className="rh-rule">📌 <b>Rule:</b> {p.rule}</p>
          <p><b>The thinking that finds it:</b></p><ol className="rb-facts">{p.think.map(t => <li key={t}>{t}</li>)}</ol>
          <p><b>Tips</b></p><ul className="rb-facts">{p.tips.map(t => <li key={t}>{t}</li>)}</ul>
          <p><b>Your examples</b> <span className="u-small">(tap for the 8 points)</span></p>
          <div className="rh-exs">{p.examples.map(e => { const id = e.gid + ':' + e.ply; return <div key={id} className="rh-ex"><button className="rh-row" aria-expanded={ex === id} onClick={() => explain(e)}><span>{LBL[e.label] || '•'} <b>{e.move}</b> <span className="u-small">{e.date}</span></span><span className="u-small">{e.title}</span></button>
            {ex === id && <div className="rh-exbody"><Mini fen={e.fen} flip={new Board(e.fen).turn === 'b'} arrows={arrowsFor(e.fen, e.move.split(' ').pop(), e.best)} />{X ? <EightPoints X={X} /> : <p className="u-small" role="status">📡 Checking the position…</p>}<div className="u-row"><button className="u-btn" onClick={() => altOf(e)}>🌌 Alternative universe</button><button className="u-btn" onClick={() => open(e.gid)}>📂 Open this game</button></div>{recs.find((x: any) => x.gid === e.gid && x.ply === e.ply) && <DiagnosisBox K={K} store={store} rec={recs.find((x: any) => x.gid === e.gid && x.ply === e.ply)} />}</div>}</div>; })}</div>
          <div className="u-row"><button className="u-btn u-main" onClick={() => onDrill(p.drill)}>Train it: {DR[p.drill]} ▶</button></div>
        </div>); })}
      {!R.priorities.length && <div className="rb-card"><p>No mistake type appears at least 3 times in 2 different games, so there is no priority to name yet. That is a good sign — or there are too few games (now {R.n}).</p></div>}
      {roots.length > 0 && <div className="rb-card"><h3>🩺 Root causes <span className="u-small">(why, not what)</span></h3><ul className="rh-ins">{roots.slice(0, 4).map(x => <li key={x.id} className="bad"><p><b>{ROOTS[x.id].icon} {ROOTS[x.id].en}</b> — {x.n} mistake{x.n === 1 ? '' : 's'} in {x.games} game{x.games === 1 ? '' : 's'} ({x.conf} confidence)</p><p>👉 {ROOTS[x.id].fix}</p></li>)}</ul><p className="u-small">Only mistakes with a clear diagnosis count (medium or high, not “uncertain”). Confirm or reject causes on a mistake to make this sharper.</p></div>}
      {R.insights.length > 0 && <div className="rb-card"><h3>💡 Insights</h3><ul className="rh-ins">{R.insights.map(x => <li key={x.title} className={x.tone}><p><b>{x.icon} {x.title}</b> — {x.text}</p>{x.tip && <p>👉 {x.tip}</p>}<p className="u-small">Based on: {x.evidence}</p></li>)}</ul></div>}
      {R.strengths.length > 0 && <div className="rb-card"><h3>✅ What is going well</h3><p className="u-small">Only things the numbers show.</p><ul className="rh-ins">{R.strengths.map(x => <li key={x.title} className="good"><p><b>{x.icon} {x.title}</b> — {x.text}</p><p className="u-small">Based on: {x.evidence}</p></li>)}</ul></div>}
      {R.patterns.length > 0 && <div className="rb-card"><h3>🔁 Recurring patterns</h3><ul className="rh-pats">{R.patterns.map(p => <li key={p.name}><b>{p.name}</b> <span className={'rh-st ' + p.status}>{ST[p.status]}</span><br /><span className="u-small">{p.text}</span></li>)}</ul></div>}
      <div className="rb-card"><h3>📊 By phase and opening</h3>
        <ul className="rb-facts">{R.phases.map(p => <li key={p.phase}><b>{p.phase}</b>: {p.per10} serious mistakes per 10 moves <span className="u-small">({p.serious} in {p.moves} of your moves)</span></li>)}</ul>
        <div className="rh-table" role="table"><div role="row" className="rh-tr rh-th"><span role="columnheader">Opening</span><span role="columnheader">Games</span><span role="columnheader">Score</span><span role="columnheader">Early slips</span></div>
          {R.openings.slice(0, 8).map(o => <div role="row" key={o.name + o.color} className="rh-tr"><span role="cell">{o.color === 'w' ? '⚪' : '⚫'} {o.name}</span><span role="cell">{o.n}</span><span role="cell">{o.score}%</span><span role="cell">{o.early}</span></div>)}</div>
        <p className="u-small">“Early slips” = serious mistakes per game before move 12.</p></div>
      <div className="rb-card"><h3>📈 Trend</h3><p>{R.trend.text}</p></div>
      {R.focus && <div className="rb-card rh-focus"><h3>🧪 This week, one habit</h3><p className="rh-rule"><b>{R.focus.habit}</b></p><p className="u-small">{R.focus.why} One habit at a time works better than ten.</p></div>}
      {(coachNotes as any).notes && (coachNotes as any).notes.length > 0 && <div className="rb-card"><h3>📬 Coach notes <span className="u-small">(from the repo file)</span></h3>
        <ul className="rh-ins">{(coachNotes as any).notes.slice(0, 8).map((n: any, i: number) => <li key={i}><p><b>{n.date ? n.date + ' · ' : ''}{n.title}</b></p><p>{n.text}</p></li>)}</ul>
        <p className="u-small">These come from src/arcade/data/radarCoachNotes.json in GitHub. Give Claude your downloaded backup, upload the new notes file Claude writes, Publish → Update, and your personal tips appear here.</p></div>}
      <div className="rb-card"><h3>ℹ️ How sure is this?</h3>{!R.engine.startsWith('the small') && <p className="u-small">Engine: {R.engine}.</p>}<ul className="rb-facts">{R.limits.map(l => <li key={l} className="u-small">{l}</li>)}</ul></div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button><button className="u-btn" onClick={() => { try { void navigator.clipboard.writeText(reportText(R)); setCopied(true); } catch { /* */ } }}>{copied ? '✅ Copied' : '📋 Copy report'}</button>{onTree && <button className="u-btn" onClick={onTree}>🌳 Family tree</button>}</div>
      {alt && <AltUniverse {...alt} onClose={() => setAlt(null)} />}
    </div>
  );
}

/* ---------------- 💾 backup ---------------- */
export function BackupTab({ K, store, profile, onBack }: { K: (k: string) => string; store: any; profile: string; onBack: () => void }) {
  const [plan, setPlan] = useState<any>(null); const [msg, setMsg] = useState('');
  /* ☁️ Lovable Cloud: the same backup JSON, stored under a passphrase so it survives this browser and device */
  const [pp, setPp] = useState<string>(() => store.get(K('cloud.pp'), '')); const [busy, setBusy] = useState(''); const [cmsg, setCmsg] = useState('');
  const [auto, setAuto] = useState<boolean>(() => store.get(K('cloud.auto'), true) !== false);
  const syncNowBtn = async () => { if (pp.trim().length < 8) { setCmsg('⚠️ Type your passphrase (at least 8 characters) first.'); return; }
    store.set(K('cloud.pp'), pp); setBusy('sync'); setCmsg('');
    const r = await syncRadar(store, K, profile); setBusy('');
    setCmsg(r.ok ? `✅ In sync (${r.at.slice(11, 16)} UTC).` + (r.got ? ` ${r.got} new item${r.got === 1 ? '' : 's'} came from your other devices.` : ' Nothing new from other devices.') + (r.sent ? ' This device’s new work was sent to the cloud.' : '') : '⚠️ ' + r.error); };
  const toCloud = async () => { if (pp.trim().length < 8) { setCmsg('⚠️ Use a passphrase of at least 8 characters — it IS the key to this backup.'); return; }
    store.set(K('cloud.pp'), pp); setBusy('saving'); setCmsg('');
    const r = await cloudSave(pp, exportBackup(store, K, profile));
    setBusy(''); setCmsg(r.ok ? `✅ Saved to Lovable Cloud (${r.kb} KB). The same passphrase loads it on any device.` : '⚠️ ' + r.error); };
  const fromCloud = async () => { if (!pp.trim()) { setCmsg('⚠️ Type the passphrase first.'); return; }
    store.set(K('cloud.pp'), pp); setBusy('loading'); setCmsg('');
    const r = await cloudLoad(pp); setBusy('');
    if (!r.ok) { setCmsg('⚠️ ' + r.error); return; }
    if (!r.backup) { setCmsg('Nothing is stored under this passphrase yet.'); return; }
    setPlan({ ...planImport(store, K, typeof r.backup === 'string' ? r.backup : JSON.stringify(r.backup)), fromCloud: r.at }); /* 14 Nov: the cloud hands back an object; planImport reads text */ setCmsg(`☁️ Backup from ${r.at} found — check the plan below, then merge.`); };
  const download = () => {
    const data = exportBackup(store, K, profile); const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `blunder-radar-${profile}-${today().replace(/\./g, '-')}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    setMsg(`✅ Backup made: ${Object.keys(data.data).length} parts (${Math.round(JSON.stringify(data).length / 1024)} KB).`);
  };
  const NAMES: Record<string, string> = { games: '📚 games (full reviews)', mistakes: '📈 mistake records', deck: '🔁 Fix-my-blunders cards', stats: '🏅 stats', streak: 'checklist streak', mirror: '🪞 Mirror answers', archive: '🗂️ analysed games', glog: 'game list', rep: '📖 opening repertoire', drills: '🧩 drill stats', blink: '👁️ Blink records', cc: 'chess.com name', li: 'Lichess name', lab: '🧪 Candidate Lab results', itd: '👁️ Threat Detector results', nem: '👿 Nemesis results', weeks: '🧪 weekly experiments', week: '🧪 this week’s experiment', 'coach.log': '♟️ Head Coach sessions', 'coach.skills': '♟️ Head Coach skill book', 'coach.prog': '♟️ Head Coach weekly programme', 'coach.legacy': '♟️ Head Coach legacy choice', mastery: '🏆 Chess Mastery book' };
  return (
    <div className="rb-wrap"><div className="rb-card"><h3>💾 Backup</h3>
      <p>Everything Blunder Radar keeps for <b>{profile === 'teacher' ? '👨‍🏫 your own games' : '👥 the students on this device'}</b> lives in this browser only. A backup file keeps it safe (new phone, cleared browser data).</p>
      <div className="u-row"><button className="u-btn u-main" onClick={download}>⬇️ Download a backup file</button></div>
      <h4 className="rb-h">☁️ Lovable Cloud (survives this browser)</h4>
      <p className="u-small">One passphrase = one backup. The passphrase itself never leaves this device — only its fingerprint names the row — so the SAME passphrase on another device finds the SAME backup. Forget it and the cloud copy is unreachable.</p>
      <label className="rh-check">Passphrase <input type="password" value={pp} onChange={e => setPp(e.target.value)} placeholder="at least 8 characters" autoComplete="off" /></label>
      <div className="u-row"><button className="u-btn u-main" disabled={!!busy} onClick={() => void toCloud()}>{busy === 'saving' ? '☁️ Saving…' : '☁️ Save to cloud now'}</button><button className="u-btn" disabled={!!busy} onClick={() => void fromCloud()}>{busy === 'loading' ? '☁️ Looking…' : '☁️ Load from cloud'}</button></div>
      {cmsg && <p className="u-small" role="status">{cmsg}</p>}
      <div className="rh-sync">
        <label className="rh-check"><input type="checkbox" checked={auto} onChange={e => { store.set(K('cloud.auto'), e.target.checked); setAuto(e.target.checked); }} /> 🔄 Keep my devices in sync automatically</label>
        <p className="u-small">On: Blunder Radar syncs by itself when it opens, when you come back to its home screen and when you leave it. Use the <b>same passphrase</b> on the laptop, the phone and the iPad (in the same 👨‍🏫 / 👥 profile). Games, mistakes and cards from every device are combined; nothing is deleted.</p>
        <div className="u-row"><button className="u-btn" disabled={!!busy} onClick={() => void syncNowBtn()}>{busy === 'sync' ? '🔄 Syncing…' : '🔄 Sync now'}</button></div>
      </div>
      <p className="u-small">First time only: the table must exist in Lovable Cloud — run <b>radar-backup.sql</b> (in the repo root) once in Lovable → Cloud → Database → SQL. Loading merges like a file import: nothing on this device is deleted.</p>
      <h4 className="rb-h">Bring a backup back (file)</h4>
      <p className="u-small">Nothing on this device is deleted or replaced: only games, mistakes and cards that are missing here are added.</p>
      <input type="file" accept=".json,application/json" onChange={e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; f.text().then(t => { const P = planImport(store, K, t); setPlan(P); setMsg(P.ok ? '' : '⚠️ ' + P.error); }); }} />
      {plan && plan.ok && <div className="rh-plan"><p>File from {String(plan.at || '').slice(0, 10)} ({plan.profile}).{plan.profile && plan.profile !== profile ? ` ⚠️ It belongs to the ${plan.profile} profile, and you are in the ${profile} profile.` : ''}</p>
        <ul className="rb-facts">{plan.changes.map((c: any) => <li key={c.key} className="u-small">{NAMES[c.key] || c.key}: {/^(taken|kept)/.test(c.note) ? c.note : <>{c.add ? `+${c.add} new` : 'nothing new'}{c.keep ? `, ${c.keep} kept` : ''}{c.note ? ` (${c.note})` : ''}</>}</li>)}</ul>
        <div className="u-row"><button className="u-btn u-main" disabled={!Object.keys(plan.next).length} onClick={() => { const r = applyImport(store, K, plan); setMsg(r.ok ? '✅ Merged.' : '⚠️ Not saved (device storage full?): ' + r.failed.join(', ')); setPlan(null); }}>✅ Merge it in</button><button className="u-btn" onClick={() => setPlan(null)}>Cancel</button></div></div>}
      {msg && <p role="status">{msg}</p>}</div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div></div>
  );
}
export { uci };
