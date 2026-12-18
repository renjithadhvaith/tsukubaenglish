// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 🧪 The Alphabet Sound Lab (Alphabet Perception Universe, game 2, id 'rolab').
   A calm clay science lab for LEARNING TO HEAR the difference between R ("arr", mouth open WIDE)
   and O ("oh", lips ROUND). Listening only — no microphone, no pronunciation scoring.
   - Locked until the student's Test 1 (baseline) in 🕵️ R or O? Sound Detective is done
     (teacher mode bypasses lock; teacher taps are saved as "teacher" and never sent to cloud).
   - Explore & Compare bench: tap chunky 3D clay R or O to hear random voices/speeds with live
     clay mouth animation + wide.webp / round.webp; Compare button plays R then O with the same voice;
     0.75× Slow-motion toggle (practice extra).
   - Lab Test Tube Mini-Challenge (scored, phase: 'teach', channel: 'clean'):
       ES (grades 3–6): 12 trials (6 R, 6 O), 2 test tubes.
       JHS (grades 7–9): 16 trials (6 R, 6 O + 4 unscored fillers A/K), 4 test tubes.
     Immediate feedback after every tap; wrong answers replay the clip and show the mouth cue. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { confetti } from '../components/ui';
import { useLocks } from '../lib/locks';
import { whoAmI } from '../lib/tracking';
import { schedule, recordTap, type Stimulus, type Trial, type TrialRecord, type Condition } from '../lib/perception/engine';
import { loadRecords, saveRecords, planFor, practiceBefore, PRACTICE_MIN } from '../lib/perception/store';
import { queueSession, flush, fetchAllTrials, mergeRecords } from '../lib/perception/cloud';
import { STIMULI, STIM_BY_ID, loadAllStimuli, playStimulus } from '../lib/perception/audio';

export const LAB_GAME_ID = 'rolab';
export const LAB_FILLERS = ['A', 'K'];
const ISI = 800;
const MAX_REPLAYS = 2;

/** Balanced test-tube challenge schedule: ES = 12 R/O trials (2 tubes), JHS = 16 trials (12 scored R/O + 4 unscored A/K, 4 tubes). */
export function labSessionFor(grade: number, seed: number): Trial[] {
  return grade >= 7
    ? schedule({ stimuli: STIMULI, perTarget: 6, fillers: LAB_FILLERS, fillerCount: 4, seed, options: ['R', 'O', ...LAB_FILLERS] })
    : schedule({ stimuli: STIMULI, perTarget: 6, seed, options: ['R', 'O'] });
}

const R_CLIPS = STIMULI.filter(s => s.letter === 'R');
const O_CLIPS = STIMULI.filter(s => s.letter === 'O');
const SHARED_VOICES = [...new Set(R_CLIPS.map(s => s.voice))].filter(v => O_CLIPS.some(o => o.voice === v));

function cueText(letter: string, simple: boolean): string {
  if (letter === 'R') return simple ? 'R — open WIDE!' : 'R — open WIDE ("arr")';
  if (letter === 'O') return simple ? 'O — lips ROUND!' : 'O — lips ROUND ("oh")';
  return letter;
}

/** Code-drawn chunky clay mouth animation: R opens wide, O rounds lips. */
function ClayMouth({ active }: { active: 'R' | 'O' | null }) {
  const mode = active || 'rest';
  return (
    <div className={'sl-mouth is-' + mode} aria-live="polite">
      <svg viewBox="0 0 220 140" className="sl-mouth-svg" role="img" aria-label={active === 'R' ? 'Mouth open wide for R' : active === 'O' ? 'Lips round for O' : 'Clay mouth ready'}>
        <defs>
          <radialGradient id="slFace" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffe3c8" />
            <stop offset="100%" stopColor="#f0b88d" />
          </radialGradient>
        </defs>
        <rect x="12" y="10" width="196" height="120" rx="46" fill="url(#slFace)" stroke="#d99a6c" strokeWidth="4" />
        {/* Warm clay cheeks */}
        <ellipse cx="48" cy="76" rx="16" ry="10" fill="#ff8fa3" opacity="0.45" />
        <ellipse cx="172" cy="76" rx="16" ry="10" fill="#ff8fa3" opacity="0.45" />
        {active === 'R' ? (
          <g className="sl-m-wide">
            {/* Wide open mouth + floating tongue */}
            <ellipse cx="110" cy="74" rx="50" ry="34" fill="#6b1d2b" stroke="#e05a6d" strokeWidth="8" />
            <rect x="76" y="45" width="68" height="11" rx="5" fill="#fffaf0" />
            <path d="M84 92 Q110 74 136 92 Q110 104 84 92 Z" fill="#ff758f" />
          </g>
        ) : active === 'O' ? (
          <g className="sl-m-round">
            {/* Tight round lips */}
            <circle cx="110" cy="74" r="24" fill="#4f1624" stroke="#e05a6d" strokeWidth="11" />
            <ellipse cx="103" cy="64" rx="5" ry="3" fill="#ffffff" opacity="0.5" />
          </g>
        ) : (
          <g>
            {/* Friendly calm clay smile */}
            <path d="M78 74 Q110 92 142 74" fill="none" stroke="#c85a6a" strokeWidth="8" strokeLinecap="round" />
          </g>
        )}
      </svg>
      <div className="sl-mouth-lbl">
        {active === 'R' ? 'R · "arr" · open WIDE' : active === 'O' ? 'O · "oh" · lips ROUND' : 'Tap R or O to watch & listen'}
      </div>
    </div>
  );
}

/** Chunky clay science test tube button for the mini-challenge. */
function TestTube({ l, onTap, state, disabled }: { l: string; onTap: () => void; state?: 'good' | 'bad' | 'answer' | null; disabled: boolean }) {
  const cls = l === 'R' ? 'sl-R' : l === 'O' ? 'sl-O' : 'sl-X';
  return (
    <button
      className={'sl-tube ' + cls + (state ? ' is-' + state : '')}
      onClick={onTap}
      disabled={disabled}
      aria-label={'Test tube ' + l}
    >
      <span className="sl-rim" aria-hidden="true" />
      <span className="sl-glass" aria-hidden="true">
        <span className="sl-liquid" />
        {state === 'good' && (
          <span className="sl-bubbles">
            <i /><i /><i /><i />
          </span>
        )}
      </span>
      <b className="sl-tube-let">{l}</b>
    </button>
  );
}

export function AlphabetSoundLab({ ctx }: { ctx: GameCtx }) {
  const L = useLocks();
  const [who, setWho] = useState<string>('guest');
  useEffect(() => {
    whoAmI().then(m => setWho(m ? (m.owner ? 'teacher' : m.id) : 'guest')).catch(() => {});
  }, []);
  const teacher = !!L?.teacher || who === 'teacher';
  const [rs, setRs] = useState<TrialRecord[]>([]);
  useEffect(() => {
    setRs(loadRecords(who));
    void flush();
    if (who !== 'guest' && who !== 'teacher') {
      fetchAllTrials(who).then(c => {
        if (c.length) setRs(() => mergeRecords(loadRecords(who), c));
      }).catch(() => {});
    }
  }, [who]);

  const plan = useMemo(() => planFor(rs), [rs]);
  const canPlay = plan.practiceOpen || teacher;
  const simple = (ctx.grade || 5) <= 4;

  const [stage, setStage] = useState<'start' | 'load' | 'bench' | 'run' | 'end'>('start');
  const [targetStage, setTargetStage] = useState<'bench' | 'run'>('bench');
  const [pct, setPct] = useState(0);
  const [output, setOutput] = useState<Condition['output']>('speaker');

  // Explore & Compare bench state
  const [slowMo, setSlowMo] = useState(false);
  const [activeMouth, setActiveMouth] = useState<'R' | 'O' | null>(null);
  const [lastVoiceInfo, setLastVoiceInfo] = useState('');
  const [benchStats, setBenchStats] = useState({ explores: 0, compares: 0, slowUses: 0 });
  const rIdx = useRef(0), oIdx = useRef(0), voiceIdx = useRef(0);
  const timers = useRef<any[]>([]);

  // Mini-challenge state (phase: 'teach' only)
  const [trials, setTrials] = useState<Trial[]>([]);
  const [k, setK] = useState(0);
  const [fb, setFb] = useState<{ pick: string; ok: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [replays, setReplays] = useState(0);
  const sess = useRef('');
  const timing = useRef<{ start: number; end: number } | null>(null);
  const recs = useRef<TrialRecord[]>([]);
  const prior = useRef(0);
  const tr = trials[k];

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearTimers(), []);

  const openMode = async (dest: 'bench' | 'run') => {
    setTargetStage(dest);
    setStage('load');
    try { await loadAllStimuli(setPct); } catch { /* continue with loaded clips */ }
    if (dest === 'run') {
      sess.current = (crypto as any).randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
      prior.current = practiceBefore(rs);
      recs.current = [];
      setTrials(labSessionFor(ctx.grade || 5, (Date.now() & 0x7fffffff) ^ (who.length * 7919)));
      setK(0);
      setFb(null);
      setStage('run');
    } else {
      setActiveMouth(null);
      setStage('bench');
    }
  };

  // Explore tap: random/cycled voice & speed for R or O
  const exploreLetter = (letter: 'R' | 'O') => {
    clearTimers();
    const pool = letter === 'R' ? R_CLIPS : O_CLIPS;
    const ref = letter === 'R' ? rIdx : oIdx;
    const stim: Stimulus = pool[ref.current % pool.length]!;
    ref.current += 1;
    const rate = slowMo ? 0.75 : 1;
    setActiveMouth(letter);
    setLastVoiceInfo(`${letter} · ${stim.voice.replace('_', ' ')} · ${slowMo ? '0.75× slow' : `${stim.speed}×`}`);
    setBenchStats(b => ({ ...b, explores: b.explores + 1, slowUses: b.slowUses + (slowMo ? 1 : 0) }));
    const tm = playStimulus(stim.id, { rate, channel: 'clean' });
    const hold = Math.max(650, tm.end - tm.start + 300);
    timers.current.push(setTimeout(() => setActiveMouth(null), hold));
  };

  // Compare: plays R then O using the SAME voice back-to-back
  const comparePair = () => {
    clearTimers();
    const voice = SHARED_VOICES[voiceIdx.current % SHARED_VOICES.length] || R_CLIPS[0]!.voice;
    voiceIdx.current += 1;
    const rStim = R_CLIPS.find(s => s.voice === voice && s.speed === 1) || R_CLIPS.find(s => s.voice === voice) || R_CLIPS[0]!;
    const oStim = O_CLIPS.find(s => s.voice === voice && s.speed === 1) || O_CLIPS.find(s => s.voice === voice) || O_CLIPS[0]!;
    const rate = slowMo ? 0.75 : 1;
    setActiveMouth('R');
    setLastVoiceInfo(`Compare R → O · ${voice.replace('_', ' ')}${slowMo ? ' · 0.75× slow' : ''}`);
    setBenchStats(b => ({ ...b, compares: b.compares + 1, slowUses: b.slowUses + (slowMo ? 1 : 0) }));
    const tmR = playStimulus(rStim.id, { rate, channel: 'clean' });
    const gap = Math.max(650, tmR.end - tmR.start + 350);
    timers.current.push(setTimeout(() => {
      setActiveMouth('O');
      const tmO = playStimulus(oStim.id, { rate, channel: 'clean' });
      const hold = Math.max(650, tmO.end - tmO.start + 300);
      timers.current.push(setTimeout(() => setActiveMouth(null), hold));
    }, gap));
  };

  // Challenge trial auto-play
  useEffect(() => {
    if (stage !== 'run' || !tr) return;
    setReady(false);
    setReplays(0);
    setFb(null);
    timing.current = null;
    const id = setTimeout(() => {
      timing.current = playStimulus(tr.stim, { channel: 'clean' });
      setReady(true);
    }, ISI);
    return () => clearTimeout(id);
  }, [stage, k]); // eslint-disable-line react-hooks/exhaustive-deps

  const replay = () => {
    if (!tr || replays >= MAX_REPLAYS || fb) return;
    playStimulus(tr.stim, { channel: 'clean' });
    setReplays(r => r + 1);
  };

  const tapTube = (l: string) => {
    if (!tr || !ready || fb) return;
    const t = performance.now();
    const tm = timing.current;
    const rec = recordTap({
      session: sess.current,
      phase: 'teach',
      student: who === 'guest' ? null : who,
      grade: ctx.grade ?? null,
      klass: null,
      trial: tr,
      stim: STIM_BY_ID[tr.stim]!,
      response: l,
      startedAt: tm ? tm.start : t,
      endedAt: tm ? tm.end : null,
      tappedAt: t,
      replays,
      condition: { output, channel: 'clean' },
      attempt: 1,
      priorTeach: prior.current,
    });
    recs.current.push(rec);
    setFb({ pick: l, ok: rec.correct });
    if (!rec.correct) {
      // Wrong answer: replay that exact clip so the student hears the real letter
      playStimulus(tr.stim, { channel: 'clean' });
    }
  };

  const nextTrial = () => {
    setFb(null);
    if (k + 1 < trials.length) {
      setK(k + 1);
    } else {
      saveRecords(who, recs.current);
      queueSession(recs.current, LAB_GAME_ID);
      setRs(r0 => mergeRecords(loadRecords(who), r0));
      setStage('end');
      const sc = recs.current.filter(r => r.scored);
      const ok = sc.filter(r => r.correct).length;
      if (sc.length && ok / sc.length >= 0.9) confetti(60);
      ctx.finish(ok, sc.length, { title: 'Lab challenge done!' });
    }
  };

  /* ---------- Start screen ---------- */
  if (stage === 'start') {
    return (
      <div className="sl sl-start">
        <div className="sl-hero">
          <div className="sl-hero-pics">
            <img src="/rosong/wide.webp" alt="R open wide" />
            <img src="/rosong/round.webp" alt="O lips round" />
          </div>
          <div className="sl-hero-letters" aria-hidden="true">
            <b className="sl-hl sl-R">R</b>
            <b className="sl-hl sl-O">O</b>
          </div>
        </div>
        <h2>🧪 The Alphabet Sound Lab</h2>
        <p className="sl-sub">
          {simple
            ? <>Listen in the clay lab! <b className="sl-r">R</b> is open WIDE. <b className="sl-o">O</b> is lips ROUND.</>
            : <>A calm clay science lab for learning to hear <b className="sl-r">R</b> (“arr”, open WIDE) vs <b className="sl-o">O</b> (“oh”, lips ROUND).</>}
        </p>

        {!canPlay ? (
          <div className="sl-lock" role="status">
            <div className="sl-lock-icon">🔒</div>
            <div>
              <b>Locked until Detective Test 1 is done!</b>
              <p>First play <b>🕵️ R or O? The Sound Detective</b> and finish Test 1. Then the Sound Lab opens!</p>
              <small lang="ja">まずは「🕵️ R or O? Sound Detective」のテスト1をおわらせよう！</small>
            </div>
          </div>
        ) : (
          <>
            <div className="sl-out" role="radiogroup" aria-label="How are you listening?">
              {(['speaker', 'headphones'] as const).map(o => (
                <button key={o} className={'sl-chip' + (output === o ? ' is-on' : '')} onClick={() => setOutput(o)} role="radio" aria-checked={output === o}>
                  {o === 'speaker' ? '🔊 Speaker' : '🎧 Headphones'}
                </button>
              ))}
            </div>
            <div className="sl-choices">
              <button className="sl-big sl-big-lab" onClick={() => openMode('bench')}>
                🔬 Explore &amp; Compare
                <small>{simple ? 'Tap R and O to listen & watch the mouth' : 'Hear different voices, compare R → O, try 0.75× slow'}</small>
              </button>
              <button className="sl-big sl-big-go" onClick={() => openMode('run')}>
                🧪 Test Tube Challenge
                <small>{ctx.grade >= 7 ? '16 tubes (R, O + A, K) · bubbles & feedback' : '12 tubes (R & O) · bubbles & feedback'}</small>
              </button>
            </div>
            <p className="sl-note">
              🎓 Practice progress toward Test 2: <b>{Math.min(plan.practiced, PRACTICE_MIN)} / {PRACTICE_MIN}</b> scored taps
            </p>
            {teacher && !plan.practiceOpen && (
              <p className="sl-teacher">👩‍🏫 <b>Teacher mode:</b> open without baseline lock. Taps save as “teacher” and never go to the cloud.</p>
            )}
          </>
        )}
        <style>{SL_CSS}</style>
      </div>
    );
  }

  /* ---------- Loading ---------- */
  if (stage === 'load') {
    return (
      <div className="sl sl-start">
        <h2>🧪 Warming up the Sound Lab…</h2>
        <div className="sl-bar"><i style={{ width: Math.round(pct * 100) + '%' }} /></div>
        <style>{SL_CSS}</style>
      </div>
    );
  }

  /* ---------- Explore & Compare Bench ---------- */
  if (stage === 'bench') {
    return (
      <div className="sl sl-bench">
        <div className="sl-top">
          <span className="sl-badge">🔬 Explore Bench</span>
          <div className="sl-top-acts">
            <button className={'sl-chip' + (slowMo ? ' is-on' : '')} onClick={() => setSlowMo(s => !s)} aria-pressed={slowMo}>
              🐢 Slow 0.75× {slowMo ? 'ON' : 'OFF'}
            </button>
            <button className="sl-chip sl-chip-go" onClick={() => openMode('run')}>🧪 Start Test Tubes ➜</button>
            <button className="sl-chip" onClick={() => { clearTimers(); setStage('start'); }}>↩ Back</button>
          </div>
        </div>

        <div className="sl-bench-grid">
          <div className="sl-bench-left">
            <div className="sl-big-letters">
              <button className={'sl-clay-btn sl-R' + (activeMouth === 'R' ? ' is-active' : '')} onClick={() => exploreLetter('R')} aria-label="Explore R">
                <b>R</b>
                <span>open WIDE · “arr”</span>
              </button>
              <button className={'sl-clay-btn sl-O' + (activeMouth === 'O' ? ' is-active' : '')} onClick={() => exploreLetter('O')} aria-label="Explore O">
                <b>O</b>
                <span>lips ROUND · “oh”</span>
              </button>
            </div>
            <div className="sl-compare-row">
              <button className="sl-big sl-big-cmp" onClick={comparePair}>
                🔁 Compare R → O (same voice)
                <small>{slowMo ? 'Plays R then O at 0.75× slow speed' : 'Plays R then O back to back'}</small>
              </button>
            </div>
            {lastVoiceInfo && <p className="sl-voice-info">🔊 {lastVoiceInfo}</p>}
          </div>

          <div className="sl-bench-right">
            <ClayMouth active={activeMouth} />
            <div className="sl-ref-pics">
              <div className={'sl-ref' + (activeMouth === 'R' ? ' is-lit' : '')}>
                <img src="/rosong/wide.webp" alt="R open wide" />
                <span>R · open WIDE</span>
              </div>
              <div className={'sl-ref' + (activeMouth === 'O' ? ' is-lit' : '')}>
                <img src="/rosong/round.webp" alt="O lips round" />
                <span>O · lips ROUND</span>
              </div>
            </div>
          </div>
        </div>
        {(benchStats.explores > 0 || benchStats.compares > 0) && (
          <p className="sl-note">Lab practice extra: {benchStats.explores} explores · {benchStats.compares} comparisons · {benchStats.slowUses} slow-mo plays</p>
        )}
        <style>{SL_CSS}</style>
      </div>
    );
  }

  /* ---------- End screen ---------- */
  if (stage === 'end') {
    const sc = recs.current.filter(r => r.scored);
    const ok = sc.filter(r => r.correct).length;
    const latestPlan = planFor(rs);
    return (
      <div className="sl sl-start">
        <h2>🧪 {ok} / {sc.length} — great lab listening!</h2>
        <p className="sl-sub">
          {latestPlan.practiced >= PRACTICE_MIN
            ? '🌟 Practice goal reached! Detective Test 2 is now open in 🕵️ Sound Detective.'
            : `Practice progress: ${latestPlan.practiced} / ${PRACTICE_MIN} scored taps toward Test 2.`}
        </p>
        <div className="sl-choices">
          <button className="sl-big sl-big-go" onClick={() => openMode('run')}>🔁 Play again</button>
          <button className="sl-big sl-big-lab" onClick={() => openMode('bench')}>🔬 Explore bench</button>
          <button className="sl-chip" onClick={() => setStage('start')}>↩ Back</button>
        </div>
        <style>{SL_CSS}</style>
      </div>
    );
  }

  /* ---------- Test Tube Mini-Challenge (run) ---------- */
  return (
    <div className="sl sl-run">
      <div className="sl-top">
        <span className="sl-badge">🧪 Test Tube Lab ({k + 1} / {trials.length})</span>
        <span className="sl-dots" aria-label={`${k + 1} of ${trials.length}`}>
          {trials.map((_, i) => <i key={i} className={i < k ? 'is-done' : i === k ? 'is-now' : ''} />)}
        </span>
      </div>

      <div className="sl-run-stage">
        <button className="sl-ear" onClick={replay} disabled={!ready || replays >= MAX_REPLAYS || !!fb} aria-label="Hear it again">
          {ready ? '🔊' : '👂'}
          <small>{ready ? (replays >= MAX_REPLAYS ? 'listen done' : `again (${MAX_REPLAYS - replays})`) : 'listen…'}</small>
        </button>

        {fb && (
          <div className="sl-fb-visual">
            {(tr.target === 'R' || tr.target === 'O') && (
              <img src={tr.target === 'R' ? '/rosong/wide.webp' : '/rosong/round.webp'} alt={cueText(tr.target, simple)} />
            )}
            <div className={'sl-fb-msg ' + (fb.ok ? 'is-ok' : 'is-no')}>
              <b>{fb.ok ? `🫧 Yes! ${cueText(tr.target, simple)}` : `That was ${cueText(tr.target, simple)}`}</b>
              <div className="sl-fb-btns">
                {!fb.ok && <button className="sl-chip" onClick={() => playStimulus(tr.stim, { channel: 'clean' })}>🔊 Hear {tr.target} again</button>}
                <button className="sl-big sl-big-next" onClick={nextTrial}>Next ➜</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={'sl-tubes n' + tr.options.length}>
        {tr.options.map(l => (
          <TestTube
            key={l}
            l={l}
            onTap={() => tapTube(l)}
            disabled={!ready || !!fb}
            state={fb ? (l === fb.pick ? (fb.ok ? 'good' : 'bad') : l === tr.target && !fb.ok ? 'answer' : null) : null}
          />
        ))}
      </div>
      <style>{SL_CSS}</style>
    </div>
  );
}

const SL_CSS = `
.sl{max-width:960px;margin:0 auto;border-radius:28px;padding:18px 20px;color:#1d3557;background:linear-gradient(145deg,#fff9eb,#e6f7f2 55%,#edf6ff);box-shadow:0 10px 30px rgba(0,0,0,.12);font-family:'Baloo 2',system-ui,sans-serif}
.sl h2{margin:4px 0 8px;font-size:clamp(24px,3.6vw,38px);line-height:1.1}
.sl-sub{font-size:17px;margin:0 0 12px}.sl-r{color:#c81e3a}.sl-o{color:#1659a8}
.sl-hero{position:relative;border-radius:22px;overflow:hidden;margin-bottom:12px;box-shadow:0 6px 16px rgba(0,0,0,.14)}
.sl-hero-pics{display:grid;grid-template-columns:1fr 1fr;aspect-ratio:24/8}.sl-hero-pics img{width:100%;height:100%;object-fit:cover}
.sl-hero-letters{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-around;pointer-events:none}
.sl-hl{font:900 clamp(54px,9vw,96px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 10px 12px rgba(0,0,0,.32)}
.sl-R{--c:#ff4d5e;--d:#a31d2c}.sl-O{--c:#3aa0ff;--d:#1659a8}.sl-X{--c:#9aa5b1;--d:#5b6672}
.sl-lock{display:flex;gap:14px;align-items:center;background:#fff;border:3px dashed #fb8500;border-radius:20px;padding:16px;margin:12px 0}
.sl-lock-icon{font-size:40px}.sl-lock p{margin:4px 0}
.sl-out,.sl-choices{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}
.sl-chip{border:none;border-radius:999px;padding:10px 16px;font:inherit;font-weight:800;background:#fff;color:#1d3557;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.15);min-height:44px}
.sl-chip.is-on{background:#1d3557;color:#fff}.sl-chip-go{background:#2a9d4f;color:#fff}
.sl-big{border:none;border-radius:22px;padding:14px 22px;font:inherit;font-weight:900;font-size:21px;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:60px}
.sl-big small{font-size:14px;font-weight:700;opacity:.92}
.sl-big-lab{background:#2a9d8f;box-shadow:0 6px 0 #1c6e64}.sl-big-go{background:#2a9d4f;box-shadow:0 6px 0 #1d6e37}
.sl-big-cmp{background:#1d3557;box-shadow:0 6px 0 #0f1d33;width:100%;align-items:center}.sl-big-next{background:#2a9d4f;box-shadow:0 5px 0 #1d6e37;padding:10px 22px;min-height:48px;font-size:20px}
.sl-note{font-size:15px;opacity:.88;margin:8px 0 0}.sl-teacher{margin-top:10px;padding:10px 14px;border-radius:14px;background:rgba(29,53,87,.08);font-size:14px}
.sl-bar{height:14px;border-radius:9px;background:rgba(29,53,87,.15);overflow:hidden}.sl-bar i{display:block;height:100%;background:#2a9d8f}
.sl-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.sl-top-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.sl-badge{font-weight:900;background:#fff;padding:5px 14px;border-radius:999px;box-shadow:0 2px 0 rgba(0,0,0,.08)}
.sl-dots{display:flex;gap:4px;flex-wrap:wrap}.sl-dots i{width:10px;height:10px;border-radius:50%;background:rgba(29,53,87,.18)}.sl-dots i.is-done{background:#2a9d8f}.sl-dots i.is-now{background:#ffb703}
.sl-bench-grid{display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:center}
.sl-big-letters{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:12px}
.sl-clay-btn{border:none;border-radius:26px;background:#fff;padding:16px 12px;cursor:pointer;box-shadow:0 8px 0 rgba(0,0,0,.13);display:flex;flex-direction:column;align-items:center;gap:4px;min-height:150px;transition:transform .12s}
.sl-clay-btn:active,.sl-clay-btn.is-active{transform:scale(1.04);outline:5px solid var(--c)}
.sl-clay-btn b{font:900 clamp(72px,10vw,112px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 10px 10px rgba(0,0,0,.22)}
.sl-clay-btn span{font-weight:800;font-size:15px;color:#1d3557}
.sl-voice-info{margin:8px 0 0;font-weight:800;text-align:center;color:#1d3557}
.sl-mouth{background:#fff;border-radius:22px;padding:12px;text-align:center;box-shadow:0 6px 14px rgba(0,0,0,.08);margin-bottom:10px}
.sl-mouth-svg{width:min(210px,100%);height:auto;display:block;margin:0 auto}
.sl-mouth-lbl{font-weight:900;font-size:16px;margin-top:4px}
.sl-mouth.is-R .sl-m-wide{transform-origin:110px 74px;animation:slWide .45s ease-out}
.sl-mouth.is-O .sl-m-round{transform-origin:110px 74px;animation:slRound .45s ease-out}
.sl-ref-pics{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sl-ref{background:#fff;border-radius:16px;padding:6px;text-align:center;box-shadow:0 4px 10px rgba(0,0,0,.08);opacity:.78;transition:opacity .15s,transform .15s}
.sl-ref.is-lit{opacity:1;transform:scale(1.03);outline:4px solid #ffb703}
.sl-ref img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;display:block}
.sl-ref span{font-size:13px;font-weight:900;display:block;margin-top:3px}
.sl-run-stage{display:flex;align-items:center;justify-content:center;gap:20px;min-height:155px;margin:8px 0 14px;flex-wrap:wrap}
.sl-ear{width:130px;height:130px;border-radius:50%;border:none;background:#fff;font-size:54px;cursor:pointer;box-shadow:0 8px 0 rgba(0,0,0,.12);display:flex;flex-direction:column;align-items:center;justify-content:center}
.sl-ear small{font-size:14px;font-weight:800}.sl-ear:disabled{cursor:default;opacity:.85}
.sl-fb-visual{display:flex;align-items:center;gap:14px;background:#fff;border-radius:20px;padding:10px 14px;box-shadow:0 6px 14px rgba(0,0,0,.1);flex-wrap:wrap}
.sl-fb-visual > img{width:170px;aspect-ratio:16/9;object-fit:cover;border-radius:12px}
.sl-fb-msg{display:flex;flex-direction:column;gap:8px;font-size:19px}.sl-fb-msg.is-ok b{color:#1d6e37}.sl-fb-msg.is-no b{color:#c81e3a}
.sl-fb-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.sl-tubes{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}.sl-tubes.n4{grid-template-columns:repeat(4,minmax(0,1fr))}
.sl-tube{position:relative;border:none;border-radius:24px 24px 52px 52px;background:#fff;padding:12px 10px 16px;cursor:pointer;min-height:155px;box-shadow:0 8px 0 rgba(0,0,0,.14);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;transition:transform .1s}
.sl-tube:active{transform:translateY(4px)}.sl-tube:disabled{cursor:default}
.sl-rim{width:76%;height:12px;border-radius:999px;background:#e2e8f0;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12);margin-bottom:6px}
.sl-glass{position:absolute;inset:24px 12px 10px;border-radius:14px 14px 44px 44px;background:rgba(241,245,249,.65);overflow:hidden;pointer-events:none}
.sl-liquid{position:absolute;left:0;right:0;bottom:0;height:52%;background:var(--c);opacity:.22;border-radius:0 0 42px 42px}
.sl-tube-let{position:relative;z-index:1;font:900 clamp(68px,10vw,108px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 10px 10px rgba(0,0,0,.22)}
.sl-tube.is-good{outline:6px solid #2a9d4f}.sl-tube.is-bad{outline:6px solid #e63946;opacity:.78}.sl-tube.is-answer{outline:6px dashed #2a9d4f}
.sl-bubbles i{position:absolute;bottom:8px;width:14px;height:14px;border-radius:50%;background:var(--c);opacity:.7;animation:slBub .9s ease-out infinite}
.sl-bubbles i:nth-child(1){left:22%}.sl-bubbles i:nth-child(2){left:44%;animation-delay:.15s;width:18px;height:18px}.sl-bubbles i:nth-child(3){left:66%;animation-delay:.3s}.sl-bubbles i:nth-child(4){left:54%;animation-delay:.45s;width:10px;height:10px}
@keyframes slBub{0%{transform:translateY(0) scale(.6);opacity:.85}100%{transform:translateY(-90px) scale(1.25);opacity:0}}
@keyframes slWide{0%{transform:scale(.85)}50%{transform:scale(1.12,1.16)}100%{transform:scale(1)}}
@keyframes slRound{0%{transform:scale(1.15)}50%{transform:scale(.88)}100%{transform:scale(1)}}
@media (max-width:860px){.sl{padding:12px 14px}.sl-bench-grid{grid-template-columns:1fr}.sl-ear{width:104px;height:104px;font-size:44px}.sl-tube{min-height:118px}.sl-clay-btn{min-height:118px}}
@media (max-height:460px){.sl{padding:10px 14px}.sl-hero-pics{aspect-ratio:32/7}.sl-run-stage{min-height:105px;margin:4px 0 8px}.sl-tube{min-height:105px}.sl-tube-let{font-size:58px}}
@media (prefers-reduced-motion:reduce){.sl *{transition:none!important;animation:none!important}}
`;
