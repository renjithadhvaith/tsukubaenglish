// @ts-nocheck -- checked in Chromium by the Blunder Radar harness + radarReflect.test.ts
/* 🪞 THE MIRROR (Blunder Radar 2.0, Batch 1).
   MirrorStage  : after a game is loaded and BEFORE any engine truth. The facts of the game, a move timeline to mark
                  moments on, and seven short questions (four are required; nothing has to be typed).
   MirrorReport : inside the Blunder Report. The answers against the analysis ("Prediction versus Reality"),
                  each verdict with its evidence, how sure the engine is, and the trend across games.
   StageBar     : the five stages of a post-game review (a progress label, not buttons). */
import { useEffect, useMemo, useState } from 'react';
import { Board } from './chess';
import { gameTitle } from './pgn';
import { RadarBoard } from './RadarBoard';
import { mirrorSummary, fensOf, emptyReflection, reflectionMissing, saveReflection, findReflection, loadReflections, predictionVsReality, needReviews, assessmentTrend, mvNo, FEELS, STRATEGIES, CONF, CERTAINTY, type Reflection } from './radarReflect';

const STAGES = [['🪞', 'The Mirror', 'ふりかえり'], ['🔍', 'The Truth', '事実'], ['🩺', 'The Diagnosis', '原因'], ['💪', 'The Rehabilitation', '練習'], ['📈', 'The Progress Report', '成長']];
export function StageBar({ at }: { at: number }) {
  return <ol className="rm-stages" aria-label="Review stages">{STAGES.map((s, i) => <li key={s[1]} className={i === at ? 'on' : i < at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}><span>{s[0]}</span><b>{i + 1}. {s[1]}</b></li>)}</ol>;
}
const when = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

/* ---------------- stage 1: the Mirror ---------------- */
export function MirrorStage({ K, store, game, you, gid, fast, onDone, onBack }: { K: (k: string) => string; store: any; game: any; you: 'w' | 'b'; gid: string; fast?: boolean; onDone: (r: Reflection, quick: boolean) => void; onBack: () => void }) {
  const fens = useMemo(() => fensOf(game), [game]); const S = useMemo(() => mirrorSummary(game, you), [game, you]);
  const old = useMemo(() => findReflection(store, K('mirror'), gid), [gid]); // eslint-disable-line react-hooks/exhaustive-deps
  const [again, setAgain] = useState(false);
  const [R, setR] = useState<Reflection>(() => emptyReflection(gid, gameTitle(game), you)); const up = (p: Partial<Reflection>) => setR(r => ({ ...r, ...p }));
  const [cur, setCur] = useState(0); const [warn, setWarn] = useState(''); const [tried, setTried] = useState(false);
  const n = game.plies.length; const no = (i: number) => mvNo(i, S.startBlack); const turns = useMemo(() => fens.map(f => f.split(' ')[1]), [fens]); const mineAt = (i: number) => turns[i] === you;
  const B = useMemo(() => new Board(fens[cur]), [fens, cur]); const lastMv = cur > 0 ? game.plies[cur - 1].move : null; const i = cur - 1; // the move just played
  const name = (p: number | null) => (p === null || !game.plies[p] ? '' : `${no(p)} ${game.plies[p].san}`);
  const missing = reflectionMissing(R);
  const finish = (quick: boolean) => {
    if (missing.length) { setTried(true); return; }
    const out = { ...R, at: Date.now() }; const ok = saveReflection(store, K('mirror'), out);
    if (!ok) { setWarn('⚠️ This device could not save your answers (storage is full or blocked). They will be used for this report only.'); setTimeout(() => onDone(out, quick), 2500); return; }
    onDone(out, quick);
  };
  const skip = () => { const out = { ...emptyReflection(gid, gameTitle(game), you), skipped: true }; if (!old) saveReflection(store, K('mirror'), out); onDone(old || out, false); };

  if (old && !old.skipped && !again) return (
    <div className="rb-wrap rm-wrap">
      <StageBar at={0} />
      <div className="rb-card"><h3>🪞 You already looked in the Mirror</h3>
        <p>You answered the questions for this game on <b>{when(old.at)}</b>. Your first answers are the honest ones: you gave them before you saw the analysis.</p>
        <div className="u-row"><button className="u-btn u-main" onClick={() => onDone(old, false)}>Keep my first answers ▶</button><button className="u-btn" onClick={() => setAgain(true)}>Answer again (replaces them)</button></div></div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button></div>
    </div>);

  const tags = (p: number) => [R.mistakePly === p && R.mistakeAns === 'ply' ? '🔴' : '', R.proudPly === p ? '⭐' : '', R.confusedPly === p ? '😵' : '', (R.threatPlies || []).includes(p) ? '⚠️' : ''].join('');
  return (
    <div className="rb-wrap rm-wrap">
      <StageBar at={0} />
      <div className="rb-hero rm-hero"><h2>🪞 The Mirror</h2><p className="rb-sub">Your game before the truth <span lang="ja">答えを見る前に、自分でふりかえろう</span></p>
        <p className="u-small">{gameTitle(game)} · you were {you === 'w' ? 'White' : 'Black'}. No engine has spoken yet. First say what YOU think.</p></div>

      <details className="rb-card rm-facts" open><summary><b>📋 The facts of this game</b> <span lang="ja" className="u-small">この対局の事実</span></summary>
        <p><b>Opening:</b> {S.opening.text}</p>
        <p><b>Kings:</b> {S.castling.join('. ')}.</p>
        {S.structure && <><p><b>Pawns after move {no(Math.max(0, S.structure.at - 1)).replace(/\D/g, '')}:</b></p><ul className="rb-facts">{S.structure.lines.map(l => <li key={l}>{l}</li>)}</ul></>}
        <p><b>Trades:</b> {S.exchanges.length ? S.exchanges.map(x => <span key={x.ply}><button className="rm-link" onClick={() => setCur(x.ply + 1)}>{x.text}</button> </span>) : 'No pieces of the same kind were traded.'}</p>
        <p><b>Middlegame and endgame:</b> {S.phases.lines.join(' ')}</p>
        <p><b>The end:</b> {S.ending.join(' ')}</p>
        <p className="u-small">⏱️ {S.clock.text}</p>
      </details>

      <div className="rb-card rm-time"><p><b>🎞️ Your game.</b> Step through it and mark the moments. <span lang="ja" className="u-small">手を進めて、場面にしるしをつけよう</span></p>
        <div className="rm-board"><RadarBoard board={B.b} flip={you === 'b'} last={lastMv ? { from: lastMv.from, to: lastMv.to } : null} label="Your game" /></div>
        <div className="u-row rm-nav"><button className="u-btn" aria-label="First move" onClick={() => setCur(0)} disabled={!cur}>⏮</button><button className="u-btn" aria-label="Back one move" onClick={() => setCur(c => Math.max(0, c - 1))} disabled={!cur}>◀</button>
          <b className="rm-now">{cur ? name(i) : 'Start'}</b>
          <button className="u-btn" aria-label="Forward one move" onClick={() => setCur(c => Math.min(n, c + 1))} disabled={cur >= n}>▶</button><button className="u-btn" aria-label="Last move" onClick={() => setCur(n)} disabled={cur >= n}>⏭</button></div>
        {cur > 0 && <div className="rb-chips rm-marks">
          {mineAt(i) && <button className={'u-btn' + (R.mistakeAns === 'ply' && R.mistakePly === i ? ' rm-on' : '')} onClick={() => up(R.mistakePly === i && R.mistakeAns === 'ply' ? { mistakePly: null, mistakeAns: '' } : { mistakePly: i, mistakeAns: 'ply' })}>🔴 My biggest mistake</button>}
          {mineAt(i) && <button className={'u-btn' + (R.proudPly === i ? ' rm-on' : '')} onClick={() => up({ proudPly: R.proudPly === i ? null : i })}>⭐ Proud of this move</button>}
          <button className={'u-btn' + (R.confusedPly === i ? ' rm-on' : '')} onClick={() => up({ confusedPly: R.confusedPly === i ? null : i })}>😵 This confused me</button>
          <button className={'u-btn' + ((R.threatPlies || []).includes(i) ? ' rm-on' : '')} onClick={() => { const t = R.threatPlies || []; up({ threatPlies: t.includes(i) ? t.filter(x => x !== i) : [...t, i].slice(-6), threats: R.threats || 'yes' }); }}>⚠️ I missed a threat here</button>
        </div>}
        {cur === 0 && <p className="u-small u-center">Press ▶ or tap a move below. Then mark it.</p>}
        <div className="rm-moves" role="list">{game.plies.map((p: any, k: number) => <button key={k} role="listitem" className={'rm-mv' + (k === i ? ' cur' : '') + (mineAt(k) ? ' mine' : '')} onClick={() => setCur(k + 1)}>{turns[k] === 'w' || k === 0 ? no(k) + ' ' : ''}{p.san}{tags(k) && <i>{tags(k)}</i>}</button>)}</div>
      </div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">1</span> How do you feel about this game? <span lang="ja" className="u-small">この対局はどうだった？</span></p>
        <div className="rb-chips">{FEELS.map(f => <button key={f.id} className={'u-btn' + (R.feel === f.id ? ' rm-on' : '')} aria-pressed={R.feel === f.id} onClick={() => up({ feel: f.id })}>{f.icon} {f.en}<small lang="ja">{f.ja}</small></button>)}</div></div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">2</span> What was your biggest mistake? <span lang="ja" className="u-small">いちばん大きなミスは？</span></p>
        {R.mistakeAns === 'ply' && R.mistakePly !== null ? <p className="rm-pick">🔴 <b>{name(R.mistakePly)}</b> <button className="rm-link" onClick={() => setCur(R.mistakePly! + 1)}>show</button> <button className="rm-link" onClick={() => up({ mistakePly: null, mistakeAns: '' })}>✕ clear</button></p> : <p className="u-small">Go to the move on the board above and tap “🔴 My biggest mistake”. Or:</p>}
        <div className="rb-chips"><button className={'u-btn' + (R.mistakeAns === 'none' ? ' rm-on' : '')} aria-pressed={R.mistakeAns === 'none'} onClick={() => up({ mistakeAns: 'none', mistakePly: null })}>I made no big mistake</button><button className={'u-btn' + (R.mistakeAns === 'unknown' ? ' rm-on' : '')} aria-pressed={R.mistakeAns === 'unknown'} onClick={() => up({ mistakeAns: 'unknown', mistakePly: null })}>I don’t know</button></div>
        <input className="rm-note" maxLength={200} placeholder="Why was it a mistake? (optional)" value={R.notes.mistake || ''} onChange={e => up({ notes: { ...R.notes, mistake: e.target.value } })} /></div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">3</span> Which move are you most proud of? <span lang="ja" className="u-small">いちばんよかった手は？</span> <span className="u-small">(optional)</span></p>
        {R.proudPly !== null ? <p className="rm-pick">⭐ <b>{name(R.proudPly)}</b> <button className="rm-link" onClick={() => setCur(R.proudPly! + 1)}>show</button> <button className="rm-link" onClick={() => up({ proudPly: null })}>✕ clear</button></p> : <p className="u-small">Go to the move on the board above and tap “⭐ Proud of this move”.</p>}</div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">4</span> Did you overlook a threat from your opponent? <span lang="ja" className="u-small">相手のねらいを見落とした？</span></p>
        <div className="rb-chips">{[['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']].map(([id, t]) => <button key={id} className={'u-btn rb-yn' + (R.threats === id ? ' rm-on' : '')} aria-pressed={R.threats === id} onClick={() => up({ threats: id as any })}>{t}</button>)}</div>
        {(R.threatPlies || []).length > 0 && <p className="rm-pick">⚠️ Marked: {R.threatPlies.map(p => <span key={p}><button className="rm-link" onClick={() => setCur(p + 1)}>{name(p)}</button> </span>)}</p>}</div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">5</span> Which position confused you most? <span lang="ja" className="u-small">いちばん迷った場面は？</span> <span className="u-small">(optional)</span></p>
        {R.confusedPly !== null ? <p className="rm-pick">😵 after <b>{name(R.confusedPly)}</b> <button className="rm-link" onClick={() => setCur(R.confusedPly! + 1)}>show</button> <button className="rm-link" onClick={() => up({ confusedPly: null })}>✕ clear</button></p> : <p className="u-small">Go to the position on the board above and tap “😵 This confused me”.</p>}</div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">6</span> What was your plan? <span lang="ja" className="u-small">どんな作戦だった？</span> <span className="u-small">(optional)</span></p>
        <div className="rb-chips">{STRATEGIES.map(f => <button key={f.id} className={'u-btn' + (R.strategy === f.id ? ' rm-on' : '')} aria-pressed={R.strategy === f.id} onClick={() => up({ strategy: R.strategy === f.id ? '' : f.id })}>{f.icon} {f.en}<small lang="ja">{f.ja}</small></button>)}</div>
        <input className="rm-note" maxLength={200} placeholder="In your own words (optional)" value={R.notes.strategy || ''} onChange={e => up({ notes: { ...R.notes, strategy: e.target.value } })} /></div>

      <div className="rb-card rm-q"><p className="rm-qt"><span className="rb-tag">7</span> How sure are you about these answers? <span lang="ja" className="u-small">どのくらい自信がある？</span></p>
        <div className="rb-chips">{[1, 2, 3, 4, 5].map(c => <button key={c} className={'u-btn rm-conf' + (R.confidence === c ? ' rm-on' : '')} aria-pressed={R.confidence === c} onClick={() => up({ confidence: c })}><b>{c}</b><small>{CONF[c]}</small></button>)}</div></div>

      {tried && missing.length > 0 && <p className="rm-warn" role="alert">Still needed: {missing.join(' · ')}.</p>}
      {warn && <p className="rm-warn" role="alert">{warn}</p>}
      <div className="u-row">
        <button className="u-btn u-main rb-big" onClick={() => finish(false)}>🔓 Save my answers and replay the game ▶</button>
        {fast && <button className="u-btn" onClick={() => finish(true)}>⚡ Save and go straight to the analysis</button>}
      </div>
      <div className="u-row"><button className="u-btn" onClick={onBack}>⬅ Back</button><button className="rm-link" onClick={skip}>Skip the Mirror this time</button></div>
    </div>
  );
}

/* ---------------- inside the report: prediction versus reality ---------------- */
export function MirrorReport({ K, store, game, you, gid, evals, fens, reviews, reviewPly, strong, onJump }: { K: (k: string) => string; store: any; game: any; you: 'w' | 'b'; gid: string; evals: { cp: number; best?: string }[]; fens: string[]; reviews: Record<number, any>; reviewPly: (i: number) => Promise<any>; strong?: boolean; onJump?: (ply: number, kind: 'recheck', label: string) => void }) {
  const [R] = useState<Reflection | null>(() => findReflection(store, K('mirror'), gid));
  const [extra, setExtra] = useState<Record<number, any>>({}); const all = useMemo(() => ({ ...extra, ...reviews }), [extra, reviews]);
  const ready = evals.length >= fens.length;
  const need = useMemo(() => (R && !R.skipped && ready ? needReviews(game, you, R, evals, all) : []), [R, ready, all]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // the coach's full review for the few moves that still need one (one at a time, so the page stays smooth)
    if (!need.length) return undefined; let alive = true;
    const t = setTimeout(async () => { try { const r = await reviewPly(need[0]); if (alive) setExtra(x => ({ ...x, [need[0]]: r })); } catch { if (alive) setExtra(x => ({ ...x, [need[0]]: null })); } }, 60);
    return () => { alive = false; clearTimeout(t); };
  }, [need.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const clean = useMemo(() => { const o: Record<number, any> = {}; Object.keys(all).forEach(k => { if (all[+k]) o[+k] = all[+k]; }); return o; }, [all]);
  const done = !!R && !R.skipped && ready && !need.length;
  const X = useMemo(() => (done ? predictionVsReality(R!, game, you, evals, clean, { strong }) : null), [done, clean, strong]); // eslint-disable-line react-hooks/exhaustive-deps
  const [trend, setTrend] = useState(() => assessmentTrend(loadReflections(store, K('mirror'))));
  useEffect(() => { // keep the outcome with the reflection, so the trend survives after old games leave the game list
    if (!X || !R) return; const old = R.reality;
    if (old && old.score === X.snap.score && old.engine === X.snap.engine && old.covered === X.snap.covered && old.calibration === X.snap.calibration) return;
    const cur = findReflection(store, K('mirror'), gid); if (!cur) return;
    saveReflection(store, K('mirror'), { ...cur, reality: X.snap }); R.reality = X.snap; setTrend(assessmentTrend(loadReflections(store, K('mirror'))));
  }, [X]); // eslint-disable-line react-hooks/exhaustive-deps
  const startBlack = new Board(fens[0]).turn === 'b'; const no = (i: number) => mvNo(i, startBlack);

  if (!R) return <div className="rb-card rm-rep"><p><b>🪞 Prediction versus Reality</b></p><p className="u-small">No Mirror answers were recorded for this game (it was analysed in a batch, or reviewed before the Mirror existed), so there is nothing to compare.</p></div>;
  if (R.skipped) return <div className="rb-card rm-rep"><p><b>🪞 Prediction versus Reality</b></p><p className="u-small">You skipped the Mirror for this game, so there is nothing to compare. Skipped games are not counted in your self-assessment trend.</p></div>;
  const feel = FEELS.find(f => f.id === R.feel); const plan = STRATEGIES.find(f => f.id === R.strategy);
  return (
    <div className="rb-card rm-rep">
      <h3>🪞 Prediction versus Reality <span lang="ja" className="u-small">自分の予想 と 事実</span></h3>
      <p className="u-small">Your answers from {when(R.at)}, given before the analysis.</p>
      {!X && <p className="rm-wait" role="status">📡 Checking your answers against the analysis… {ready ? `${need.length} move${need.length === 1 ? '' : 's'} still to review` : `${evals.length}/${fens.length} positions`}</p>}
      {X && <>
        {X.score !== null && <p className="rm-score"><b>{Math.round(X.score * 100)}%</b> of your self-assessment matched the analysis <span className="u-small">({X.scored} scored answer{X.scored === 1 ? '' : 's'})</span></p>}
        <div className="rm-verdicts">{X.verdicts.map(v => (
          <div key={v.id} className={'rm-v ' + (v.ok === true ? 'ok' : v.ok === false ? 'no' : 'open')}>
            <p><span className="rm-vi" aria-hidden="true">{v.ok === true ? '✅' : v.ok === false ? '❌' : '➖'}</span> <b>{v.title}</b></p>
            <p>{v.text}</p>
            {v.id === 'mistake' && R.notes.mistake && <p className="u-small">You wrote: “{R.notes.mistake}”</p>}
            {v.evidence.length > 0 && <details><summary className="u-small">Evidence</summary><ul className="rb-facts">{v.evidence.map(e => <li key={e} className="u-small">{e}</li>)}</ul></details>}
            {onJump && v.plies.filter(p => game.plies[p] && new Board(fens[p]).turn === you).slice(0, 3).map(p => <button key={p} className="u-btn rm-jump" onClick={() => onJump(p, 'recheck', (clean[p] && clean[p].label) || 'move')}>🔁 Look at {no(p)} {game.plies[p].san} again</button>)}
          </div>))}</div>
        <p className="u-small"><b>Recorded, not judged:</b> {feel ? `you felt “${feel.en.toLowerCase()}”` : 'no feeling given'}{plan ? `; your plan was “${plan.en.toLowerCase()}”` : ''}{R.notes.strategy ? ` (“${R.notes.strategy}”)` : ''}. An engine cannot mark a feeling or a plan right or wrong.</p>
        {X.actual && <p className="u-small">{CERTAINTY[X.actual.certainty].icon} <b>{CERTAINTY[X.actual.certainty].en}:</b> {CERTAINTY[X.actual.certainty].note}</p>}
        <p className="u-small rm-engine">ℹ️ {X.engine.text}</p>
      </>}
      <div className="rm-trend"><p><b>📈 Is your self-assessment getting better?</b></p><p className="u-small">{trend.text}</p>
        {trend.enough && <div className="rm-bars" aria-label="Self-assessment match per game, oldest first">{trend.series.slice(-12).map(s => <span key={s.at} title={`${s.title}: ${Math.round(s.score * 100)}%`} style={{ height: `${Math.max(6, Math.round(s.score * 100))}%` }} />)}</div>}</div>
    </div>
  );
}
