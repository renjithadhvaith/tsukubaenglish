// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: "Activities" tab. Two lesson activities from the October group-meeting report
   ("Ideas for Future Lessons": integrated skills + ICT), turned into classroom tools that use
   each unit's own key sentences and words. The teacher plan is shown only to the teacher. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { KEY_SENTENCES, KEY_PAIRS } from '../data/keySentences';
import { useLocks } from '../lib/locks';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { ClayImg } from './clayart';
import { HowTo, IMG } from './howto';
import './activities.css';
import { LANG_ACTS } from './langacts';
import { JHS_ACTS } from './jhsacts';
import { FUN_ACTS } from './funacts';
import { ALT_ACTS } from './altacts';
import { TOP_ACTS } from './topacts';
import { SHAPE_ACTS } from './shapeact';

const uniq = (a: string[]) => Array.from(new Set(a));
const clean = (s: string) => s.replace(/___\([^)]*\)/g, '___');
const isJHS = (gid: string) => /^g[789]$/.test(gid || '');
function unitKey(ctx: GameCtx): string { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] === ctx.gid ? ctx.gid + '/' + p[1] : ''; } catch { return ''; } }
function keyLines(ctx: GameCtx) {
  const k = unitKey(ctx); const mix = /\/mix$/.test(k);
  const sents = mix ? Object.keys(KEY_SENTENCES).filter(x => x.startsWith(ctx.gid + '/')).flatMap(x => KEY_SENTENCES[x]) : KEY_SENTENCES[k] || [];
  const pairs = mix ? Object.keys(KEY_PAIRS).filter(x => x.startsWith(ctx.gid + '/')).flatMap(x => KEY_PAIRS[x]) : KEY_PAIRS[k] || [];
  return { sents: sents.map(clean), pairs: pairs.map(([q, a]) => [clean(q), clean(a)]) };
}
const words = (ctx: GameCtx) => uniq(ctx.pool.map(p => p.w).filter(w => /^[A-Za-z][A-Za-z ’'-]{1,18}$/.test(w)));

/* ---------- teacher plan panel ---------- */
type Plan = { goals: string[]; tips: string[]; steps: [string, string, string][] };
function TeacherPlan({ plan, title }: { plan: Plan; title: string }) {
  const L = useLocks(); const [open, setOpen] = useState(false);
  if (!L.teacher) return null;
  return (
    <div className="act-plan">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close the plan' : '👩‍🏫 Teacher plan: goals, tips, ALT & T1 steps'}</button>
      {open && (
        <div className="act-planbox">
          <h3>{title}</h3>
          <div><h4>🎯 Goals</h4><ul>{plan.goals.map((g, i) => <li key={i}>{g}</li>)}</ul></div>
          <div><h4>💡 Remarks / tips</h4><ul>{plan.tips.map((g, i) => <li key={i}>{g}</li>)}</ul></div>
          <div><h4>👥 How the ALT and T1 run it</h4><ol>{plan.steps.map(([s, t, d], i) => <li key={i}><b>{s}</b> <span className="u-pill">{t}</span> {d}</li>)}</ol></div>
          <p className="u-small">Only the teacher sees this plan. Students see the tool below.</p>
        </div>
      )}
    </div>
  );
}

/* =====================================================================
   1. Survey → Chart → Report (integrated skills)
   ===================================================================== */
const SURVEY_PLAN = (jhs: boolean): Plan => ({
  goals: [
    'Students use all four skills in one task: listen to the model, speak in the interviews, read their own results, and write a report.',
    'Students ask the same question many times for a real reason, not just repetition.',
  ],
  tips: [
    jhs ? 'Report frame: “___ of ___ students have ___. The most popular answer is ___.”' : 'Report frame: “___ students like ___.” Count together in English first.',
    'Let students choose their own question. Choice raises motivation and keeps answers unpredictable.',
    'Rule: one name per row, so students keep moving around the room.',
    jhs ? 'Higher-level students add a follow-up question (“When did you go?”).' : 'Grade 3–4: Yes/No questions only. Grade 5–6: add a choice question (“What ___ do you like?”).',
    'Time: 25–30 min, or split over two lessons.',
  ],
  steps: [
    ['Listen', '5 min', 'ALT and T1 model a short interview. Students fill in the ALT’s answer on a mini chart.'],
    ['Speak', '10 min', 'Students walk around and interview 6 classmates, tallying the answers (paper or tablet).'],
    ['Read', '3 min', 'In groups, students combine their data and find the “champion” answer.'],
    ['Write', '7 min', 'Each student writes 2–3 sentences with the report frame.'],
    ['Share', '5 min', 'The T1 checks grammar while circulating. The ALT reads a few reports aloud for pronunciation and listening.'],
  ],
});
function surveyQuestions(ctx: GameCtx): string[] {
  const { sents, pairs } = keyLines(ctx);
  const qs = uniq([...pairs.map(p => p[0]), ...sents, ...ctx.sents].filter(s => /\?$/.test(s.trim())));
  const w = words(ctx);
  const filled = qs.flatMap(q => (q.includes('___') ? (w.length ? [q] : []) : [q]));
  if (!filled.length) filled.push(isJHS(ctx.gid) ? 'Do you like ___?' : 'Do you like ___?');
  return filled.slice(0, 12);
}
export function SurveyReport({ ctx }: { ctx: GameCtx }) {
  const jhs = isJHS(ctx.gid); const qs = useMemo(() => surveyQuestions(ctx), [ctx]); const w = useMemo(() => words(ctx), [ctx]);
  const [q, setQ] = useState(qs[0] || 'Do you like ___?'); const [blank, setBlank] = useState(w[0] || '');
  const [kind, setKind] = useState<'yn' | 'choice'>(() => (/^(What|Where|Who|When|Which|How|Why)\b/.test(qs[0] || '') ? 'choice' : 'yn'));
  useEffect(() => { setKind(/^(What|Where|Who|When|Which|How|Why)\b/.test(q) ? 'choice' : 'yn'); }, [q]); const [choices, setChoices] = useState<string[]>(() => w.slice(0, 4));
  const [counts, setCounts] = useState<Record<string, number>>({}); const [names, setNames] = useState<string[]>([]); const [name, setName] = useState('');
  const question = q.replace('___', blank || '___');
  const opts = kind === 'yn' ? ['Yes', 'No'] : choices.filter(Boolean);
  const total = opts.reduce((a, o) => a + (counts[o] || 0), 0);
  const top = opts.slice().sort((a, b) => (counts[b] || 0) - (counts[a] || 0))[0];
  const add = (o: string) => { setCounts(c => ({ ...c, [o]: (c[o] || 0) + 1 })); if (name.trim()) { setNames(n => [...n, name.trim() + ': ' + o]); setName(''); } sfx.coin(); };
  const subjectOf = () => { const m = q.match(/^(Do|Can|Are|Have|Did|Is|Will) you\s+(.*)\?$/i); return m ? [m[1].toLowerCase(), m[2].replace('___', blank)] : null; };
  const reportLines = (): string[] => {
    if (!total) return [];
    const s = subjectOf(); const lines: string[] = [];
    if (kind === 'yn' && s) {
      const yes = counts.Yes || 0; const verb = s[0] === 'do' ? '' : s[0] === 'can' ? 'can ' : s[0] === 'are' ? 'are ' : s[0] === 'have' ? 'have ' : s[0] === 'did' ? '' : s[0] === 'will' ? 'will ' : 'are ';
      let rest = s[1].replace(/^ever\s+/, ''); if (s[0] === 'did') rest = rest.replace(/^(\w+)/, x => (x.endsWith('e') ? x + 'd' : x + 'ed'));
      lines.push(`${yes} of ${total} students ${verb}${rest}.`);
      lines.push(yes * 2 > total ? 'More than half of the class said “Yes”.' : yes * 2 === total ? 'Half of the class said “Yes”.' : 'Most students said “No”.');
    } else if (kind === 'choice') {
      lines.push(`The most popular answer is ${top} (${counts[top] || 0} ${counts[top] === 1 ? 'student' : 'students'}).`);
      opts.filter(o => o !== top && counts[o]).slice(0, 2).forEach(o => lines.push(`${counts[o]} ${counts[o] === 1 ? 'student' : 'students'} chose ${o}.`));
    } else lines.push(`${counts.Yes || 0} of ${total} students said “Yes”.`);
    return lines;
  };
  const rep = reportLines();
  return (
    <div className="u-sent act-wrap">
      <TeacherPlan plan={SURVEY_PLAN(jhs)} title="Survey → Chart → Report (integrated skills)" />
      <HowTo id="survey2" grade={ctx.grade} />
      <div className="act-steps"><span>👂 Listen</span><span>🗣️ Ask</span><span>📊 Read</span><span>✍️ Write</span><span>📣 Share</span></div>
      <section className="act-card">
        <h3>1. Choose your question</h3>
        <select className="act-select" value={q} onChange={e => setQ(e.target.value)} aria-label="Question">{qs.map((x, i) => <option key={i} value={x}>{x}</option>)}</select>
        <input className="act-input" value={q} onChange={e => setQ(e.target.value)} aria-label="Edit the question" />
        {q.includes('___') && <label className="u-sel">Fill the blank <select value={blank} onChange={e => setBlank(e.target.value)}>{w.map(x => <option key={x}>{x}</option>)}</select></label>}
        <p className="act-q">{question} <button className="u-btn" onClick={() => say(question)}>🔊</button></p>
        <div className="snd-chips"><button className={'u-chip' + (kind === 'yn' ? ' on' : '')} onClick={() => setKind('yn')}>Yes / No</button><button className={'u-chip' + (kind === 'choice' ? ' on' : '')} onClick={() => setKind('choice')}>Choices</button></div>
        {kind === 'choice' && <div className="act-choices">{[0, 1, 2, 3].map(i => <input key={i} className="act-input small" value={choices[i] || ''} placeholder={'Answer ' + (i + 1)} onChange={e => { const c = choices.slice(); c[i] = e.target.value; setChoices(c); }} />)}</div>}
      </section>
      <section className="act-card">
        <h3>2. Ask and tally</h3>
        <ClayImg className="sv-pic" src={IMG.survey('clipboard')} e="📋" />
        <input className="act-input" value={name} onChange={e => setName(e.target.value)} placeholder="Friend’s name (optional)" aria-label="Friend's name" />
        <div className="act-tally">{opts.map(o => <button key={o} className="act-tbtn" onClick={() => add(o)}><b>{o}</b><span>{'𝍸'.repeat(Math.floor((counts[o] || 0) / 5))}{'|'.repeat((counts[o] || 0) % 5)}</span><i>{counts[o] || 0}</i></button>)}</div>
        <div className="u-row"><button className="u-btn" onClick={() => { setCounts({}); setNames([]); }}>Reset</button></div>
        {names.length > 0 && <p className="u-small">{names.slice(-6).join(' · ')}</p>}
      </section>
      <section className="act-card">
        <h3>3. Read the chart</h3>
        <ClayImg className="sv-pic" src={IMG.survey('chart')} e="📊" />
        <div className="act-chart" role="img" aria-label="Survey chart">{opts.map(o => <div key={o} className="act-bar"><span>{o}</span><i style={{ width: (total ? ((counts[o] || 0) / total) * 100 : 0) + '%' }} /><b>{counts[o] || 0}</b></div>)}</div>
        <p className="u-small">Total: {total} {total === 1 ? 'student' : 'students'}</p>
      </section>
      <section className="act-card">
        <h3>4. Write the report</h3>
        {rep.length ? <>{rep.map((l, i) => <p key={i} className="act-report">{l}</p>)}<div className="u-row"><button className="u-btn" onClick={() => say(rep.join(' '))}>🔊 Read the report</button></div></> : <p className="u-muted">Ask some friends first!</p>}
        <p className="u-small">Copy it in your notebook, then add one sentence of your own: “I think ___.”</p>
      </section>
      <div className="u-row"><button className="u-btn u-main" disabled={total < 1} onClick={() => ctx.finish(Math.min(total, 6), 6, { title: total + ' friends asked!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   2. Record → Replay → Revise (ICT)
   ===================================================================== */
const RECORD_PLAN = (jhs: boolean): Plan => ({
  goals: [
    'Students notice their own pronunciation and grammar by listening to their recording.',
    'Students build confidence by repeating: they can re-record until they are happy.',
    'Teachers get a speaking record for assessment (e.g. collect the files in Loilo Note).',
  ],
  tips: [
    'Rehearse in pairs first, so recording is not the first time students say the sentences.',
    'Keep it short: 30 seconds. Longer recordings are hard to review.',
    'Run quick cycles: record → replay → fix one thing → re-record.',
    'Record in the hallway or in pairs to reduce noise.',
    jhs ? 'JHS: ask for all the unit’s grammar parts plus one original sentence.' : 'ES: 2–3 key sentences are enough. Praise a clear, big voice.',
    'Backup plan for Wi-Fi or tablet trouble: rehearse in pairs on paper.',
  ],
  steps: [
    ['Model', '3 min', 'The ALT plays a model. The T1 elicits the checklist points from students.'],
    ['Rehearse', '5 min', 'Pairs practise while the ALT and T1 circulate.'],
    ['Record', '5 min', 'Students record themselves (max 30 s).'],
    ['Replay & self-check', '3 min', 'Students listen back and tick the checklist.'],
    ['Revise', '4 min', 'Students re-record once, improving one thing.'],
    ['Share', '5 min', 'Play 2–3 volunteer recordings with positive feedback. The T1 can collect files for assessment.'],
  ],
});
const CHECKS = ['🔊 Clear, big voice', '😊 Smile', '🧩 All key sentences', '👀 Eye contact', '🥁 Strong beats'];
function scriptFor(ctx: GameCtx): string {
  const { sents, pairs } = keyLines(ctx); const w = words(ctx);
  let i = 0; const fill = (s: string) => s.replace(/___/g, () => w[(i++) % Math.max(1, w.length)] || '___');
  const all = uniq([...sents.filter(s => !/\?$/.test(s)), ...pairs.map(p => p[1]), ...ctx.sents.filter(s => !/\?$/.test(s))]);
  const max = isJHS(ctx.gid) ? 5 : 3; void fill;
  const full = all.filter(s => !s.includes('___')); const frames = all.filter(s => s.includes('___'));
  const lines = [...frames.slice(0, 2), ...full].slice(0, max);
  return (isJHS(ctx.gid) ? 'Hello, everyone.\n' : 'Hello!\n') + lines.join('\n') + '\nThank you.';
}
type Take = { url: string; secs: number; checks: boolean[] };
export function RecordReplay({ ctx }: { ctx: GameCtx }) {
  const jhs = isJHS(ctx.gid); const [script, setScript] = useState(() => scriptFor(ctx));
  const [takes, setTakes] = useState<Take[]>([]); const [rec, setRec] = useState(false); const [left, setLeft] = useState(30); const [err, setErr] = useState('');
  const mr = useRef<any>(null); const chunks = useRef<any[]>([]); const t0 = useRef(0); const timer = useRef<any>(null); const stream = useRef<any>(null);
  const canRec = typeof window !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && typeof (window as any).MediaRecorder !== 'undefined';
  useEffect(() => () => { clearInterval(timer.current); try { stream.current?.getTracks().forEach((t: any) => t.stop()); } catch { /* ignore */ } takes.forEach(t => URL.revokeObjectURL(t.url)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stop = () => { clearInterval(timer.current); try { if (mr.current && mr.current.state !== 'inactive') mr.current.stop(); } catch { /* ignore */ } };
  const start = async () => {
    setErr('');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }); stream.current = s;
      const m = new (window as any).MediaRecorder(s); mr.current = m; chunks.current = [];
      m.ondataavailable = (e: any) => { if (e.data && e.data.size) chunks.current.push(e.data); };
      m.onstop = () => {
        const blob = new Blob(chunks.current, { type: m.mimeType || 'audio/webm' }); const secs = Math.round((Date.now() - t0.current) / 1000);
        setTakes(t => [...t, { url: URL.createObjectURL(blob), secs, checks: CHECKS.map(() => false) }]); setRec(false); sfx.good();
        try { s.getTracks().forEach((t: any) => t.stop()); } catch { /* ignore */ }
      };
      m.start(); t0.current = Date.now(); setRec(true); setLeft(30);
      timer.current = setInterval(() => setLeft(l => { if (l <= 1) { stop(); return 0; } return l - 1; }), 1000);
    } catch { setErr('The microphone is blocked. Allow the microphone in the browser, or practise in pairs on paper.'); }
  };
  const tick = (ti: number, ci: number) => setTakes(t => t.map((x, i) => (i === ti ? { ...x, checks: x.checks.map((c, j) => (j === ci ? !c : c)) } : x)));
  const best = takes.reduce((a, t) => Math.max(a, t.checks.filter(Boolean).length), 0);
  return (
    <div className="u-sent act-wrap">
      <TeacherPlan plan={RECORD_PLAN(jhs)} title="Record → Replay → Revise (ICT)" />
      <HowTo id="recrev" grade={ctx.grade} />
      <div className="act-steps"><span>👀 Model</span><span>👯 Rehearse</span><span>🎙️ Record</span><span>🎧 Replay</span><span>🔁 Revise</span></div>
      <section className="act-card">
        <h3>1. Your speech (30 seconds)</h3>
        <textarea className="act-script" value={script} onChange={e => setScript(e.target.value)} aria-label="Your speech" />
        <div className="u-row"><button className="u-btn" onClick={() => say(script.replace(/\n/g, ' '), 0.85)}>🔊 Hear a model</button><button className="u-btn" onClick={() => setScript(scriptFor(ctx))}>↺ New words</button></div>
        <p className="u-small">Fill every ___ with your own words, and change words to make it about you. Practise with a partner first!</p>
      </section>
      <section className="act-card">
        <h3>2. Record</h3>
        {!canRec ? <p className="u-msg">Recording is not available in this browser. Practise in pairs instead: one speaks, one checks the list below.</p>
          : rec ? <div className="u-center"><button className="act-recbtn live" onClick={stop}>⏹ Stop <b>{left}s</b></button></div>
            : <div className="u-center"><button className="act-recbtn" onClick={start}>🎙️ {takes.length ? 'Record again' : 'Start recording'}</button></div>}
        {err && <p className="u-msg">{err}</p>}
      </section>
      {takes.map((t, ti) => (
        <section key={ti} className="act-card">
          <h3>{ti === 0 ? '3. Replay and check' : 'Try ' + (ti + 1) + ': did you improve?'}</h3>
          <audio controls src={t.url} className="act-audio" />
          <p className="u-small">{t.secs} seconds · <a href={t.url} download={`speech-${ctx.gid}-try${ti + 1}.webm`}>⬇️ Save the file</a> (for Loilo Note)</p>
          <div className="act-checks">{CHECKS.map((c, ci) => <button key={ci} className={'u-chip' + (t.checks[ci] ? ' on' : '')} aria-pressed={t.checks[ci]} onClick={() => tick(ti, ci)}>{t.checks[ci] ? '✅ ' : '⬜ '}{c}</button>)}</div>
        </section>
      ))}
      {takes.length > 0 && <p className="u-center u-muted">Fix one thing, then press “Record again”. 🔁</p>}
      <div className="u-row"><button className="u-btn u-main" disabled={!takes.length} onClick={() => ctx.finish(best, CHECKS.length, { title: takes.length + (takes.length === 1 ? ' recording' : ' recordings') + ' done!' })}>Finish</button></div>
    </div>
  );
}

export const ACTIVITY_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = { survey2: SurveyReport, recrev: RecordReplay, ...LANG_ACTS, ...JHS_ACTS, ...FUN_ACTS, ...ALT_ACTS, ...TOP_ACTS, ...SHAPE_ACTS };
