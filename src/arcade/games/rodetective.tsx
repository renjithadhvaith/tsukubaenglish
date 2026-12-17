// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 🕵️ R or O? The Sound Detective (Alphabet Perception Universe, game 1). A LISTENING game: a recording plays, the
   student taps the letter they heard. Nothing is spoken by the student and nothing scores pronunciation.
   The phase comes from the student's own history (lib/perception/store.ts):
     🧪 Detective test (baseline / post / retention): audio only. No right/wrong, no pictures, no score, no song.
     🎓 Practice (teach): feedback, the mouth pictures (R open WIDE, O lips ROUND), stars. Locked until the baseline.
   Recordings: 30 checked Kokoro clips (public/perception, docs/perception-stimuli.md), played through Web Audio so the
   response time is measured from the moment the sound starts. ES: R/O, 16 trials. JHS: R/O + 4 filler letters, 24 trials.
   Results are kept on this device AND sent to Lovable Cloud for signed-in students (lib/perception/cloud.ts, approved 18 Dec). The teacher's own device can
   pick any phase to try it; its taps are saved as "teacher" and never mixed with students. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { confetti } from '../components/ui';
import { useLocks } from '../lib/locks';
import { whoAmI } from '../lib/tracking';
import STIM from '../lib/perception/stimuli.json';
import { schedule, rules, recordTap, type Phase, type Stimulus, type Trial, type TrialRecord, type Condition } from '../lib/perception/engine';
import { loadRecords, saveRecords, planFor, practiceBefore } from '../lib/perception/store';
import { queueSession, flush, fetchAllTrials, mergeRecords } from '../lib/perception/cloud';

const S = STIM as Stimulus[];
const byId: Record<string, Stimulus> = Object.fromEntries(S.map(s => [s.id, s]));
export const FILLERS = ['A', 'K', 'S', 'T'];
const ISI = 900, MAX_REPLAYS = 2;
export const PHASE_NAME: Record<Phase, string> = { baseline: '🧪 Detective test', teach: '🎓 Practice', post: '🧪 Detective test 2', retention: '🧪 Two-week test' };
/** session plan for a grade: ES = R/O only (16), JHS = R/O + fillers (24) */
export function sessionFor(grade: number, seed: number): Trial[] {
  return grade >= 7 ? schedule({ stimuli: S, perTarget: 10, fillers: FILLERS, fillerCount: 4, seed, options: ['R', 'O', ...FILLERS] })
    : schedule({ stimuli: S, perTarget: 8, seed });
}

/* ---------- audio: decode every clip once, play with Web Audio, report when the sound really starts ---------- */
let AC: AudioContext | null = null; const BUF: Record<string, AudioBuffer> = {};
async function loadAll(onPct: (p: number) => void) {
  AC = AC || new (window.AudioContext || (window as any).webkitAudioContext)();
  let done = 0;
  await Promise.all(S.map(async s => { if (!BUF[s.id]) { const r = await fetch(s.src); BUF[s.id] = await AC!.decodeAudioData(await r.arrayBuffer()); } onPct(++done / S.length); }));
}
/** play a clip; returns performance.now() times of the sound's start and end */
function playClip(id: string): { start: number; end: number } {
  const b = BUF[id]; if (!AC || !b) return { start: performance.now(), end: performance.now() };
  const lead = .05, src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(AC.currentTime + lead);
  const start = performance.now() + (lead + ((AC as any).outputLatency || 0)) * 1000;
  return { start, end: start + b.duration * 1000 };
}

function ClayCard({ l, onTap, state, disabled }: { l: string; onTap: () => void; state?: 'good' | 'bad' | 'answer' | null; disabled: boolean }) {
  return <button className={'rd-card rd-' + (l === 'R' ? 'R' : l === 'O' ? 'O' : 'X') + (state ? ' is-' + state : '')} onClick={onTap} disabled={disabled} aria-label={'Letter ' + l}><b>{l}</b></button>;
}

export function RoDetective({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const [who, setWho] = useState<string>('guest');
  useEffect(() => { whoAmI().then(m => setWho(m ? (m.owner ? 'teacher' : m.id) : 'guest')).catch(() => {}); }, []);
  const teacher = L.teacher || who === 'teacher';
  const [rs, setRs] = useState<TrialRecord[]>([]);
  useEffect(() => {
    setRs(loadRecords(who)); void flush();
    /* a student who changed tablets: their earlier sessions come from the cloud, so the phase order still holds */
    if (who !== 'guest' && who !== 'teacher') fetchAllTrials(who).then(c => { if (c.length) setRs(rs0 => mergeRecords(loadRecords(who), c)); }).catch(() => {});
  }, [who]);
  const plan = useMemo(() => planFor(rs), [rs]);
  const [stage, setStage] = useState<'start' | 'load' | 'run' | 'end'>('start');
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<Phase>('baseline');
  const [output, setOutput] = useState<Condition['output']>('speaker');
  const [trials, setTrials] = useState<Trial[]>([]), [k, setK] = useState(0);
  const [fb, setFb] = useState<{ pick: string; ok: boolean } | null>(null);
  const [ready, setReady] = useState(false), [replays, setReplays] = useState(0);
  const sess = useRef(''), timing = useRef<{ start: number; end: number } | null>(null), recs = useRef<TrialRecord[]>([]), prior = useRef(0);
  const R = rules(phase), tr = trials[k];

  const begin = async (p: Phase) => {
    setPhase(p); setStage('load');
    try { await loadAll(setPct); } catch { /* a clip failed: the session still runs with the rest */ }
    sess.current = (crypto as any).randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
    prior.current = practiceBefore(rs); recs.current = [];
    setTrials(sessionFor(ctx.grade, (Date.now() & 0x7fffffff) ^ (who.length * 7919))); setK(0); setFb(null); setStage('run');
  };
  /* each trial: short pause, then the sound plays once by itself */
  useEffect(() => {
    if (stage !== 'run' || !tr) return;
    setReady(false); setReplays(0); setFb(null); timing.current = null;
    const id = setTimeout(() => { timing.current = playClip(tr.stim); setReady(true); }, ISI);
    return () => clearTimeout(id);
  }, [stage, k]); // eslint-disable-line react-hooks/exhaustive-deps
  const replay = () => { if (!tr || replays >= MAX_REPLAYS || fb) return; playClip(tr.stim); setReplays(replays + 1); };
  const tap = (l: string) => {
    if (!tr || !ready || fb) return;
    const t = performance.now(), tm = timing.current;
    const r = recordTap({ session: sess.current, phase, student: who === 'guest' ? null : who, grade: ctx.grade, klass: null, trial: tr, stim: byId[tr.stim], response: l,
      startedAt: tm ? tm.start : t, endedAt: tm ? tm.end : null, tappedAt: t, replays, condition: { output, channel: 'clean' }, attempt: 1, priorTeach: prior.current });
    recs.current.push(r);
    if (R.feedback) { setFb({ pick: l, ok: r.correct }); }
    else next();
  };
  const next = () => {
    setFb(null);
    if (k + 1 < trials.length) setK(k + 1);
    else {
      saveRecords(who, recs.current); queueSession(recs.current); setRs(r0 => mergeRecords(loadRecords(who), r0)); setStage('end');
      const sc = recs.current.filter(r => r.scored);
      if (phase === 'teach') { const ok = sc.filter(r => r.correct).length; if (ok / sc.length >= .9) confetti(60); ctx.finish(ok, sc.length, { title: 'Practice done!' }); }
    }
  };

  /* ---------- screens ---------- */
  if (stage === 'start') {
    const nextP = plan.next, retentionDay = plan.retentionAt ? new Date(plan.retentionAt).toLocaleDateString() : null;
    return (
      <div className="rd rd-start">
        <div className="rd-hero"><img src="/rosong/detective.webp" alt="" /><div className="rd-hero-l"><b className="rd-hl rd-R">R</b><b className="rd-hl rd-O">O</b></div></div>
        <h2>🕵️ R or O? The Sound Detective</h2>
        <p className="rd-sub">Listen. Is it <b className="rd-r">R</b> “arr” or <b className="rd-o">O</b> “oh”? Tap the letter you hear.</p>
        <div className="rd-out" role="radiogroup" aria-label="How are you listening?">
          {(['speaker', 'headphones'] as const).map(o => <button key={o} className={'rd-chip' + (output === o ? ' is-on' : '')} onClick={() => setOutput(o)} role="radio" aria-checked={output === o}>{o === 'speaker' ? '🔊 Speaker' : '🎧 Headphones'}</button>)}
        </div>
        <div className="rd-choices">
          <button className="rd-big" onClick={() => begin(nextP === 'teach' ? 'teach' : nextP)}>
            {nextP === 'teach' ? '🎓 Practice' : PHASE_NAME[nextP]}<small>{nextP === 'baseline' ? 'First, show what you can hear. No help, just listen!' : nextP === 'teach' ? 'Learn to hear the difference, with pictures.' : nextP === 'post' ? 'Show how much you can hear now. No help!' : 'Two weeks later: do you still hear it?'}</small>
          </button>
          {nextP !== 'teach' && plan.practiceOpen && <button className="rd-small" onClick={() => begin('teach')}>🎓 Practice first</button>}
        </div>
        {!plan.practiceOpen && <p className="rd-note">🎓 Practice opens after your first Detective test.</p>}
        {plan.done.post > 0 && !plan.done.retention && retentionDay && <p className="rd-note">🗓️ Two-week test opens on {retentionDay}.</p>}
        {teacher && <div className="rd-teacher"><b>👩‍🏫 Teacher:</b> try any part {(['baseline', 'teach', 'post', 'retention'] as Phase[]).map(p => <button key={p} className="rd-chip" onClick={() => begin(p)}>{PHASE_NAME[p]}</button>)}<small>Saved as “teacher”, never with students. Tests show no answers and no score — on purpose.</small></div>}
        <style>{RD_CSS}</style>
      </div>
    );
  }
  if (stage === 'load') return <div className="rd rd-start"><h2>🕵️ Getting the sounds ready…</h2><div className="rd-bar"><i style={{ width: Math.round(pct * 100) + '%' }} /></div><style>{RD_CSS}</style></div>;
  if (stage === 'end') {
    const sc = recs.current.filter(r => r.scored), ok = sc.filter(r => r.correct).length;
    return (
      <div className="rd rd-start">
        <h2>{R.feedback ? `🎓 ${ok} / ${sc.length} — great listening!` : '🕵️ Case closed. Thank you, detective!'}</h2>
        <p className="rd-sub">{R.feedback ? 'Practise again any time. When you are ready, the Detective test 2 opens.' : 'Your answers are saved. (Tests don’t show a score — that keeps them fair.)'}</p>
        <button className="rd-big" onClick={() => setStage('start')}>↩ Back</button>
        <style>{RD_CSS}</style>
      </div>
    );
  }
  /* run */
  const showPic = R.hints && fb;
  return (
    <div className={'rd rd-run' + (R.test ? ' is-test' : '')}>
      <div className="rd-top"><span className="rd-phase">{PHASE_NAME[phase]}</span><span className="rd-dots" aria-label={`${k + 1} of ${trials.length}`}>{trials.map((_, i) => <i key={i} className={i < k ? 'is-done' : i === k ? 'is-now' : ''} />)}</span></div>
      <div className="rd-stage">
        <button className="rd-ear" onClick={replay} disabled={!ready || replays >= MAX_REPLAYS || !!fb} aria-label="Hear it again">
          {ready ? '🔊' : '👂'}<small>{ready ? (replays >= MAX_REPLAYS ? 'listen done' : `again (${MAX_REPLAYS - replays})`) : 'listen…'}</small>
        </button>
        {showPic && <div className="rd-pic"><img src={tr.target === 'R' ? '/rosong/wide.webp' : '/rosong/round.webp'} alt="" /><span>{tr.target === 'R' ? 'R · arr · open WIDE' : tr.target === 'O' ? 'O · oh · lips ROUND' : tr.target}</span></div>}
      </div>
      <div className={'rd-cards n' + tr.options.length}>
        {tr.options.map(l => <ClayCard key={l} l={l} onTap={() => tap(l)} disabled={!ready || !!fb}
          state={fb ? (l === fb.pick ? (fb.ok ? 'good' : 'bad') : l === tr.target && !fb.ok ? 'answer' : null) : null} />)}
      </div>
      {fb && <div className="rd-fb"><b>{fb.ok ? '✅ Yes! You heard it.' : `This was ${tr.target}.`}</b>{!fb.ok && <button className="rd-chip" onClick={() => playClip(tr.stim)}>🔊 Hear {tr.target} again</button>}<button className="rd-big" onClick={next}>Next ➜</button></div>}
      <style>{RD_CSS}</style>
    </div>
  );
}
const RD_CSS = `
.rd{max-width:900px;margin:0 auto;border-radius:28px;padding:20px;color:#1d3557;background:linear-gradient(135deg,#fff8e1,#e6f4ea);box-shadow:0 10px 30px rgba(0,0,0,.12);font-family:'Baloo 2',system-ui,sans-serif}
.rd.is-test{background:linear-gradient(135deg,#eef2f7,#e3e9f1)}
.rd-hero{position:relative;border-radius:22px;overflow:hidden;aspect-ratio:21/8;margin-bottom:12px;box-shadow:0 6px 16px rgba(0,0,0,.15)}.rd-hero img{width:100%;height:100%;object-fit:cover;object-position:center 35%}
.rd-hero-l{position:absolute;right:6%;top:50%;transform:translateY(-50%);display:flex;gap:18px}
.rd-hl{font:900 clamp(60px,10vw,110px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 9px 0 var(--d),0 14px 12px rgba(0,0,0,.3)}
.rd h2{margin:4px 0 8px;font-size:clamp(26px,4vw,40px);line-height:1.1}
.rd-sub{font-size:18px;margin:0 0 14px}.rd-r{color:#c81e3a}.rd-o{color:#1659a8}
.rd-out,.rd-choices{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}
.rd-chip{border:none;border-radius:999px;padding:10px 16px;font:inherit;font-weight:800;background:#fff;color:#1d3557;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.15);min-height:44px}
.rd-chip.is-on{background:#1d3557;color:#fff}
.rd-big{border:none;border-radius:22px;padding:16px 24px;font:inherit;font-weight:900;font-size:24px;background:#2a9d4f;color:#fff;cursor:pointer;box-shadow:0 6px 0 #1d6e37;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:64px}
.rd-big small{font-size:15px;font-weight:700;opacity:.92}
.rd-small{border:none;border-radius:18px;padding:12px 18px;font:inherit;font-weight:800;font-size:18px;background:#fff;color:#2a9d4f;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.15)}
.rd-note{font-size:16px;opacity:.85;margin:6px 0}
.rd-teacher{margin-top:16px;padding:12px;border-radius:16px;background:rgba(29,53,87,.08);display:flex;gap:8px;flex-wrap:wrap;align-items:center}.rd-teacher small{flex-basis:100%;opacity:.8}
.rd-bar{height:14px;border-radius:9px;background:rgba(29,53,87,.15);overflow:hidden}.rd-bar i{display:block;height:100%;background:#2a9d4f}
.rd-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.rd-phase{font-weight:900;background:#fff;padding:4px 14px;border-radius:999px}
.rd-dots{display:flex;gap:4px;flex-wrap:wrap}.rd-dots i{width:10px;height:10px;border-radius:50%;background:rgba(29,53,87,.18)}.rd-dots i.is-done{background:#1d3557}.rd-dots i.is-now{background:#f4c430}
.rd-stage{display:flex;align-items:center;justify-content:center;gap:24px;min-height:190px;margin:12px 0}
.rd-ear{width:150px;height:150px;border-radius:50%;border:none;background:#fff;font-size:64px;cursor:pointer;box-shadow:0 8px 0 rgba(0,0,0,.12);display:flex;flex-direction:column;align-items:center;justify-content:center}
.rd-ear small{font-size:15px;font-weight:800}
.rd-ear:disabled{cursor:default;opacity:.85}
.rd-pic{display:flex;flex-direction:column;align-items:center;gap:6px}.rd-pic img{width:min(300px,40vw);aspect-ratio:16/9;object-fit:cover;border-radius:18px;box-shadow:0 6px 16px rgba(0,0,0,.2)}.rd-pic span{font-weight:900;background:#fff;padding:3px 12px;border-radius:999px}
.rd-cards{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}.rd-cards.n6{grid-template-columns:repeat(3,minmax(0,1fr))}
.rd-card{border:none;border-radius:26px;background:#fff;cursor:pointer;min-height:150px;box-shadow:0 8px 0 rgba(0,0,0,.14);transition:transform .1s}
.rd-card:active{transform:translateY(4px)}
.rd-card b{display:block;font:900 clamp(80px,13vw,140px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 9px 0 var(--d),0 14px 12px rgba(0,0,0,.25)}
.rd-cards.n6 .rd-card{min-height:110px}.rd-cards.n6 .rd-card b{font-size:clamp(56px,9vw,96px)}
.rd-R{--c:#ff4d5e;--d:#a31d2c}.rd-O{--c:#3aa0ff;--d:#1659a8}.rd-X{--c:#9aa5b1;--d:#5b6672}
.rd.is-test .rd-R,.rd.is-test .rd-O,.rd.is-test .rd-X{--c:#6b7a8c;--d:#3b4756}
.rd-card.is-good{outline:6px solid #2a9d4f}.rd-card.is-bad{outline:6px solid #e63946;opacity:.75}.rd-card.is-answer{outline:6px dashed #2a9d4f}
.rd-card:disabled{cursor:default}
.rd-fb{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:16px;font-size:22px}
@media (prefers-reduced-motion:reduce){.rd *{transition:none!important;animation:none!important}}`;
