// @ts-nocheck -- checked in Chromium by the Blunder Radar harness; strict index-signature style is skipped like the other game files
/* 🧭 Blunder Radar checklist cards (Nov 2026, Batch A). One card per step:
   changed (tick boxes) → idea → C checks → C captures → T threats → L loose/pinned/overloaded → your move (+ simple-move reminder)
   → their best reply → confirm (free-piece warning: Change / Confirm anyway / Confirm and see the line).
   Rapid (v7): King · Lines · Loose → move → their best forcing reply → confirm (10-second timer). Deep Think: my weaknesses → their weaknesses → changed → 2–3 candidates → results. */
import { useEffect, useState } from 'react';
import { sqName } from './chess';
import { THREAT_CHOICES, LABEL_INFO, type Facts, type Review } from './coach';
import { CHANGE_CHOICES, IDEA_CHOICES, type Change, type CandResult } from './radarThink';
import { CIRCLES, SHAPES, circleTruth, type Circle } from './dangerMap';

export type Step = 'circles' | 'changed' | 'idea' | 'checks' | 'captures' | 'threats' | 'loose' | 'intent' | 'reply' | 'confirm' | 'dmine' | 'dtheirs' | 'dcands' | 'dresults';
export const GUIDED_STEPS: Step[] = ['changed', 'idea', 'checks', 'captures', 'threats', 'loose', 'intent', 'reply', 'confirm'];
export const RAPID_STEPS: Step[] = ['circles', 'intent', 'reply', 'confirm'];
export const DEEP_STEPS: Step[] = ['dmine', 'dtheirs', 'changed', 'dcands', 'dresults'];
export const STEP_HEAD: Record<Step, { tag: string; title: string; q: string; ja: string }> = {
  circles: { tag: '⚡', title: 'King · Lines · Loose', q: 'Three fast looks. Answer each one.', ja: 'キング・線・浮き駒をすばやくチェック！' },
  changed: { tag: '👀', title: 'What changed?', q: 'What changed after my opponent’s move? Tick everything you see.', ja: '相手の手で何が変わった？（いくつでも）' },
  idea: { tag: '🎯', title: 'Their idea', q: 'What is my opponent trying to do?', ja: '相手は何をねらっている？' },
  checks: { tag: 'C', title: 'Checks', q: 'Can my opponent check me now?', ja: '相手はチェックできる？' },
  captures: { tag: 'C', title: 'Captures', q: 'Can my opponent capture something now?', ja: '相手は何か取れる？' },
  threats: { tag: 'T', title: 'Threats', q: 'What is my opponent’s strongest threat? (fork, pin, skewer, discovered attack, back-rank mate, pawn fork, mate)', ja: '相手のいちばん強い狙いは？' },
  loose: { tag: 'L', title: 'Loose pieces', q: 'Tap your pieces and pawns with NO defender. Then press Check.', ja: '守られていない自分の駒をタップしてね。' },
  intent: { tag: '🤔', title: 'Your move', q: 'Which move do you want to play? Tap a piece, then a square.', ja: '指したい手を選ぼう（駒→マス）。' },
  reply: { tag: '↩️', title: 'Their best reply', q: 'After my move, what is my opponent’s strongest check, capture or threat? Tap their move, or press “No danger”.', ja: 'その手のあと、相手の一番いい手は？' },
  confirm: { tag: '🛡️', title: 'Safe?', q: 'Does this move allow my opponent an easy check, capture, fork, discovered attack, back-rank mate, or free piece?', ja: 'その手で相手にチャンスをあげていない？' },
  dmine: { tag: '🩹', title: 'My weaknesses', q: 'What are MY weaknesses and hanging pieces? Tap them, then press Check.', ja: '自分の弱点・取られそうな駒は？' },
  dtheirs: { tag: '🎯', title: 'Their weaknesses', q: 'What are my OPPONENT’s weaknesses and hanging pieces? Tap them, then press Check.', ja: '相手の弱点・ねらえる駒は？' },
  dcands: { tag: '💡', title: 'Candidate moves', q: 'Can I find a move that saves my weakness while attacking theirs? Enter 2–3 candidate moves on the board.', ja: '守りながら攻める候補手を2〜3つ！' },
  dresults: { tag: '🔍', title: 'Your candidates', q: 'Here is what happens after each of your candidates.', ja: '候補手を比べよう。' },
};

/** a 10-second bar for Rapid mode (a habit target, not a punishment) */
export function RapidTimer({ start, secs = 10 }: { start: number; secs?: number }) {
  const [now, setNow] = useState(Date.now()); useEffect(() => { const t = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(t); }, []);
  const left = Math.max(0, secs - (now - start) / 1000);
  return <div className={'rb-timer' + (left <= 0 ? ' over' : left < 4 ? ' low' : '')} aria-label={`${Math.ceil(left)} seconds`}><i style={{ width: (100 * left / secs) + '%' }} /><span>{left > 0 ? `⏱ ${Math.ceil(left)} s` : '⏱ 10 s! In a real game, decide now.'}</span></div>;
}

/** ⚡ King · Lines · Loose: three yes/no looks, each one shows what was there */
function CirclesStep({ D, F, ans, onAnswer }: any) {
  if (!D) return null;
  return <div className="rb-circles">{CIRCLES.map(c => { const a = ans[c.id]; const T = circleTruth(D, F, c.id as Circle);
    return <div key={c.id} className={'rb-circle' + (a ? (a.ok ? ' ok' : ' no') : '')}>
      <p><b>{c.icon} {c.en}:</b> {c.q} <span lang="ja" className="u-small">{c.ja}</span></p>
      {!a ? <div className="u-row left"><button className="u-btn rb-yn" onClick={() => onAnswer(c.id, true)}>👍 Yes</button><button className="u-btn rb-yn" onClick={() => onAnswer(c.id, false)}>👎 No</button></div>
        : <p className="u-small">{a.ok ? '✅' : '❌'} {T.yes ? (T.items.length ? T.items.slice(0, 2).map((i: any) => `${SHAPES[i.shape].icon} ${i.text}`).join(' ') : c.id === 'king' ? (F.inCheck ? 'You are in check.' : `They can check you: ${F.checks.slice(0, 2).map((x: any) => x.san).join(', ')}.`) : 'Yes, look at the marked pieces.') : 'Nothing here 🙂'}</p>}
    </div>; })}</div>;
}
const YesNo = ({ onAnswer }: { onAnswer: (v: boolean) => void }) => <div className="u-row"><button className="u-btn rb-yn" onClick={() => onAnswer(true)}>👍 Yes</button><button className="u-btn rb-yn" onClick={() => onAnswer(false)}>👎 No</button></div>;
const Res = ({ ok, good = '✅ Right!', bad = '❌ Look again!', children }: any) => <p className={'rb-res ' + (ok ? 'ok' : 'no')}>{ok ? good : bad} {children}</p>;
const Facts_ = ({ list }: { list: string[] }) => list.length ? <ul className="rb-facts">{list.slice(0, 5).map((t, i) => <li key={i}>{t}</li>)}</ul> : null;

export function StepCard(p: any) {
  const { step, n, total, F, ans, picked, intRev, intent, onNext } = p;
  const H = STEP_HEAD[step as Step];
  const nextLabel = n + 1 < total ? 'Next ▶' : step === 'dresults' ? '👀 Show the game move' : '👀 Show the game move';
  return (
    <div className={'rb-step' + (p.deep ? ' deep' : '')}>
      <div className="rb-steps" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} className={i < n ? 'done' : i === n ? 'now' : ''} />)}</div>
      {p.rapidStart && <RapidTimer start={p.rapidStart} />}
      <p className="rb-q"><span className="rb-tag">{H.tag}</span> <b>{p.rapidStart && step === 'reply' ? 'Their best forcing reply' : H.title}</b><br />{H.q} <span lang="ja" className="u-small">{H.ja}</span></p>

      {step === 'circles' && <CirclesStep D={p.dmap} F={F} ans={ans || {}} onAnswer={p.onCircle} />}

      {step === 'changed' && <ChangedStep C={p.change} ans={ans} onAnswer={p.onChanged} />}
      {step === 'idea' && <IdeaStep I={p.idea} ans={ans} onAnswer={p.onIdea} />}
      {(step === 'checks' || step === 'captures') && ans === null && <YesNo onAnswer={p.onYesNo} />}
      {step === 'checks' && ans && <><Res ok={ans.ok}>{F.checks.length > 0 ? 'Yes.' : 'No.'}</Res><Facts_ list={F.inCheck ? ['You are in check now!'] : F.checks.map((c: any) => `${c.san}: check from ${sqName(c.m.to)} (blue).`)} /></>}
      {step === 'captures' && ans && <><Res ok={ans.ok}>{F.captures.length > 0 ? 'Yes.' : 'No.'}</Res><Facts_ list={F.captures.map((c: any) => `${c.san}${c.gain > 0 ? ' — WINS material! (red)' : ' (orange)'}`)} /></>}
      {step === 'threats' && ans === null && <div className="rb-chips">{THREAT_CHOICES.map(c => <button key={c.id} className="u-btn" onClick={() => p.onThreat(c.id)}>{c.label} <span lang="ja" className="u-small">{c.ja}</span></button>)}</div>}
      {step === 'threats' && ans && <><Res ok={ans.ok} good="✅ Good radar!" /><Facts_ list={F.threats.length ? F.threats.slice(0, 3).map((t: any) => t.text) : ['No big threat right now. 🙂']} /></>}
      {(step === 'loose' || step === 'dmine' || step === 'dtheirs') && ans === null && <div className="u-row"><span className="u-small">{picked.length} tapped</span><button className="u-btn u-main" onClick={p.onPicked}>Check ✓</button></div>}
      {step === 'loose' && ans && <><Res ok={ans.ok} good="✅ Exactly!" bad="❌ Not quite.">🟡 no defender{F.weak.length ? ' · 🔴 attacked and can be won' : ''}{p.extraL?.pinned.length ? ' · 🟣 pinned' : ''}{p.extraL?.over.length ? ' · 🟠 overloaded' : ''}</Res>
        <Facts_ list={[...(p.extraL?.pinnedText || []), ...(p.extraL?.overText || [])]} />{!F.loose.length && <p className="u-small">All your pieces are defended. 👏</p>}</>}
      {(step === 'dmine' || step === 'dtheirs') && ans && <WeakResult W={step === 'dmine' ? p.deepMine : p.deepTheirs} ans={ans} mine={step === 'dmine'} names={p.names} />}

      {step === 'intent' && !p.simple && <p className="u-small u-center">{intent ? '' : '👆 Make your move on the board.'}</p>}
      {step === 'intent' && p.simple && <SimpleReminder S={p.simple} onYes={p.onSimpleYes} onShow={p.onSimpleShow} onPick={p.onSimplePick} onOther={p.onSimpleOther} />}

      {step === 'reply' && ans === null && <div className="u-row"><button className="u-btn" onClick={p.onNoDanger}>🙂 No danger</button></div>}
      {step === 'reply' && ans && intRev && <><Res ok={ans.ok} good="✅ Great radar!" bad="❌ Missed it." /><p>{intRev.replySan ? <>Their best reply: <b>{intRev.replySan}</b>.</> : 'They have no strong reply.'}</p></>}

      {step === 'confirm' && ans === null && <YesNo onAnswer={p.onConfirmQ} />}
      {step === 'confirm' && ans && <ConfirmCard res={p.resource} ans={ans} intRev={intRev} onChange={p.onChangeMove} onConfirm={p.onConfirm} onLine={p.onConfirmLine} />}

      {step === 'dcands' && <CandPicker cands={p.cands} onRemove={p.onCandRemove} onGo={p.onAnalyse} legalN={p.legalN} />}
      {step === 'dresults' && <CandResults list={p.results} best={p.bestSan} />}

      {ans && step !== 'confirm' && step !== 'dcands' && (step !== 'circles' || Object.keys(ans).length === 3) && <div className="u-row"><button className="u-btn u-main rb-snext" onClick={onNext}>{nextLabel}</button></div>}
      {step === 'dresults' && <div className="u-row"><button className="u-btn u-main rb-snext" onClick={onNext}>{nextLabel}</button></div>}
    </div>
  );
}

function ChangedStep({ C, ans, onAnswer }: { C: Change; ans: any; onAnswer: (ids: string[]) => void }) {
  const [sel, setSel] = useState<string[]>([]); useEffect(() => setSel([]), [C]);
  if (!ans) return (<>
    <div className="rb-ticks">{CHANGE_CHOICES.map(c => <button key={c.id} className={'rb-tick' + (sel.includes(c.id) ? ' on' : '')} aria-pressed={sel.includes(c.id)} onClick={() => setSel(s => c.id === 'nothing' ? (s.includes('nothing') ? [] : ['nothing']) : s.includes(c.id) ? s.filter(x => x !== c.id) : [...s.filter(x => x !== 'nothing'), c.id])}>{sel.includes(c.id) ? '☑' : '☐'} {c.label} <span lang="ja" className="u-small">{c.ja}</span></button>)}</div>
    <div className="u-row"><button className="u-btn u-main" disabled={!sel.length} onClick={() => onAnswer(sel)}>Check ✓</button></div>
  </>);
  return (<>
    <Res ok={ans.ok} good="✅ Sharp eyes!" bad="❌ Look again at the colours." />
    <ul className="rb-ticklist">{CHANGE_CHOICES.filter(c => C.truth.includes(c.id) || ans.picked.includes(c.id)).map(c => {
      const t = C.truth.includes(c.id), pk = ans.picked.includes(c.id);
      return <li key={c.id} className={t && pk ? 'ok' : t ? 'miss' : 'wrong'}><b>{t && pk ? '✅' : t ? '👀 missed:' : '✖'} {c.label}</b> <i className={'rb-sw ' + c.color} />{(C.text[c.id] || []).slice(0, 2).map((x, i) => <span key={i} className="rb-tickwhy">{x}</span>)}</li>; })}</ul>
    <p className="u-small rb-legend"><i className="c-blue">■</i> opened line <i className="c-orange">■</i> removed defender <i className="c-red">■</i> new attack <i className="c-yellow">■</i> loose <i className="c-purple">■</i> king risk / tactic</p>
  </>);
}
function IdeaStep({ I, ans, onAnswer }: any) {
  if (!ans) return <div className="rb-chips">{IDEA_CHOICES.map(c => <button key={c.id} className="u-btn" onClick={() => onAnswer(c.id)}>{c.label} <span lang="ja" className="u-small">{c.ja}</span></button>)}</div>;
  return <><Res ok={ans.ok} good="✅ You read their mind!" bad="❌ Not quite.">{IDEA_CHOICES.filter(c => I.truth.includes(c.id)).map(c => c.label).join(' · ')}</Res><Facts_ list={I.why} /></>;
}
function WeakResult({ W, ans, mine, names }: any) {
  const line = (arr: number[], label: string) => arr.length ? <li>{label}: {arr.map(s => names(s)).join(', ')}</li> : null;
  return <><Res ok={ans.ok} good="✅ Good scan!" bad="❌ Not quite." />
    <ul className="rb-facts">{line(W.hanging, mine ? '🔴 Hanging (can be won)' : '🔴 Hanging: you can win it')}{line(W.loose, '🟡 Loose (no defender)')}{line(W.pinned, '🟣 Pinned')}{line(W.over, '🟠 Overloaded defender')}{!W.all.length && <li>{mine ? 'No weaknesses right now. 👏' : 'No easy targets right now: improve your pieces.'}</li>}</ul></>;
}
function SimpleReminder({ S, onYes, onShow, onPick, onOther }: any) {
  return (
    <div className="rb-simple">
      <p>⚠️ <b>This is {S.reason}.</b> Before choosing a complicated move, ask: <b>Can I clearly explain my opponent’s best reply?</b> If not, consider the simplest safe improving move. <span lang="ja" className="u-small">相手の一番いい返しを説明できる？できなければシンプルで安全な手を。</span></p>
      {!S.list && <div className="u-row"><button className="u-btn u-main" onClick={onYes}>✅ Yes, I can explain it</button><button className="u-btn" onClick={onShow}>🙂 Show simple safe moves</button><button className="u-btn" onClick={onOther}>↩ Choose another move</button></div>}
      {S.list && <><p className="u-small">Simple, safe moves here (tap one to choose it):</p><div className="rb-chips">{S.list.map((x: any) => <button key={x.san} className="u-btn" onClick={() => onPick(x.m)}>{x.san} <span className="u-small">{x.why}</span></button>)}{!S.list.length && <span className="u-small">No simple move found: think carefully!</span>}</div>
        <div className="u-row"><button className="u-btn" onClick={onYes}>Keep my move</button></div></>}
    </div>
  );
}
function ConfirmCard({ res, ans, intRev, onChange, onConfirm, onLine }: any) {
  return (<>
    <Res ok={ans.ok} good="✅ Right." bad="❌ Careful.">{res.yes ? `Yes: ${res.what}.` : 'No easy tactic for them.'}</Res>
    {res.yes ? <div className="rb-warn" role="alert"><b>🚨 Your move may give your opponent a tactical resource.</b> Check the opponent’s best reply before confirming.{intRev && intRev.replySan ? <> Their best reply: <b>{intRev.replySan}</b>.</> : null} <span lang="ja" className="u-small">相手にチャンスをあげるかも！</span></div>
      : <div className="rb-ok">🟢 {intRev ? <b>{intRev.playedSan}</b> : 'Your move'} looks safe. Confirm it.</div>}
    <div className="u-row">
      <button className={'u-btn' + (res.yes ? ' u-main' : '')} onClick={onChange}>🔄 Change my move</button>
      <button className={'u-btn' + (res.yes ? '' : ' u-main')} onClick={onConfirm}>✔ {res.yes ? 'Confirm anyway' : 'Confirm'}</button>
      {res.yes && <button className="u-btn" onClick={onLine}>🎬 Confirm and see the line</button>}
    </div>
  </>);
}
function CandPicker({ cands, onRemove, onGo, legalN }: any) {
  const need = Math.min(2, legalN);
  return (<>
    <div className="rb-cands">{cands.map((c: any, i: number) => <span key={i} className="rb-cand">{i + 1}. <b>{c.san}</b> <button className="rb-x" aria-label="Remove" onClick={() => onRemove(i)}>✖</button></span>)}{!cands.length && <span className="u-small">👆 Tap a piece, then a square, to add a candidate.</span>}</div>
    <div className="u-row"><button className="u-btn u-main" disabled={cands.length < need} onClick={onGo}>🔍 Analyse my {cands.length} candidate{cands.length === 1 ? '' : 's'}</button></div>
    <p className="u-small u-center">Key question: “Can I find a move that saves my weakness while attacking my opponent’s weakness?”</p>
  </>);
}
function CandResults({ list, best }: { list: CandResult[]; best: string }) {
  if (!list) return <p className="rb-busy">📡 Analysing your candidates…</p>;
  const top = list.slice().sort((a, b) => b.score - a.score)[0];
  return (<>
    {list.map(c => { const L = LABEL_INFO[c.rev.label];
      return <div key={c.san} className={'rb-candres' + (c === top ? ' top' : '')} style={{ borderLeftColor: L.color }}>
        <p><b>{c.san}</b> <span className="rb-badge" style={{ background: L.color }}>{L.icon} {L.en}</span>{c === top ? ' ⭐ your best candidate' : ''}</p>
        <p className="u-small">↩️ Their strongest reply: <b>{c.rev.replySan || '—'}</b> · 📊 Evaluation after: <b>{fmt(c.score)}</b></p>
        <p className="u-small">🩹 Solves my problem? {c.solveText}</p>
        <p className="u-small">⚔️ Creates a threat? {c.threat}</p>
        <p className="u-small">🚨 Gives them a tactic? {c.resource}</p>
        <p>💬 {c.why}</p>
      </div>; })}
    <p className="u-small">{list.some(c => c.san === best) ? `🎯 The engine’s best move (${best}) was one of your candidates!` : 'The engine’s best move was not in your list: you will see it after the game move.'}</p>
  </>);
}
const fmt = (cp: number) => (Math.abs(cp) > 99000 ? (cp > 0 ? '#' : '-#') : (cp >= 0 ? '+' : '') + (cp / 100).toFixed(1));
