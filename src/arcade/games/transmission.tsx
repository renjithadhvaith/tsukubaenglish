// @ts-nocheck -- checked by Learning Hub tests; game UI, skip strict type rules for this file
/* 📡 The Alphabet Transmission Rescue (Alphabet Perception Universe, game 3, id 'transmission').
   A Planet Kizuna clay sci-fi rescue story: letter transmissions arrive through Web Audio radio static
   or pink noise, and students decode R ("arr") vs O ("oh") to guide the rescue ship and beam up the crew.
   - Listening only: no microphone, no pronunciation scoring.
   - Practice / teaching only (phase: 'teach'). Locked until Test 1 (baseline) in 🕵️ Sound Detective is done
     (teacher mode bypasses lock; teacher taps are saved as "teacher" and never sent to cloud).
   - ES (grades 3–6): 3 waves × 6 trials = 18 trials (R/O balanced per wave, channel 'radio').
   - JHS (grades 7–9): 3 waves × 8 trials = 24 trials (6 scored R/O + 2 unscored A/K per wave; waves 1–2 'radio', wave 3 'noise').
   - Right: ship moves closer; every 4 correct beams up a crew member.
   - Wrong: ship wobbles, then replays the clip CLEAN so the student hears the real letter. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { confetti } from '../components/ui';
import { useLocks } from '../lib/locks';
import { whoAmI } from '../lib/tracking';
import { schedule, recordTap, type Trial, type TrialRecord, type Condition } from '../lib/perception/engine';
import { loadRecords, saveRecords, planFor, practiceBefore, PRACTICE_MIN } from '../lib/perception/store';
import { queueSession, flush, fetchAllTrials, mergeRecords } from '../lib/perception/cloud';
import { STIMULI, STIM_BY_ID, loadAllStimuli, playStimulus } from '../lib/perception/audio';

export const TRANS_GAME_ID = 'transmission';
export const TRANS_FILLERS = ['A', 'K'];
const ISI = 850;
const MAX_REPLAYS = 2;

export type WaveTrial = Trial & { wave: number; channel: 'radio' | 'noise' };

/** 3 balanced waves via schedule(): ES = 3×6 (18, radio), JHS = 3×8 (24: 18 scored R/O + 6 unscored A/K; waves 1–2 radio, wave 3 noise). */
export function transmissionSessionFor(grade: number, seed: number): WaveTrial[] {
  const jhs = grade >= 7;
  const out: WaveTrial[] = [];
  for (let w = 0; w < 3; w++) {
    const waveSeed = ((seed ^ ((w + 1) * 2654435761)) >>> 0) || (w + 1);
    const waveTrials = jhs
      ? schedule({ stimuli: STIMULI, perTarget: 3, fillers: TRANS_FILLERS, fillerCount: 2, seed: waveSeed, options: ['R', 'O', ...TRANS_FILLERS] })
      : schedule({ stimuli: STIMULI, perTarget: 3, seed: waveSeed, options: ['R', 'O'] });
    const channel: 'radio' | 'noise' = jhs && w === 2 ? 'noise' : 'radio';
    for (const t of waveTrials) {
      out.push({ ...t, i: out.length, wave: w + 1, channel });
    }
  }
  return out;
}

/** Chunky clay rescue ship + tractor beam drawn in SVG/CSS. */
function RescueShip({ progress, wobble, beaming }: { progress: number; wobble: boolean; beaming: boolean }) {
  const pct = Math.max(6, Math.min(82, 8 + progress * 72));
  return (
    <div className="tr-space" aria-hidden="true">
      <img className="tr-planet-bg" src="/tsunagi/kizuna/home-planet.webp" alt="" />
      <div className="tr-stars" />
      <div className={'tr-ship-wrap' + (wobble ? ' is-wobble' : '')} style={{ left: pct + '%' }}>
        <svg viewBox="0 0 120 70" className="tr-ship-svg">
          {/* Engine glow */}
          <ellipse cx="16" cy="40" rx="12" ry="7" fill="#ffb703" opacity="0.85" />
          {/* Clay saucer body */}
          <ellipse cx="62" cy="42" rx="42" ry="15" fill="#fb8500" stroke="#9a3412" strokeWidth="3.5" />
          <ellipse cx="62" cy="36" rx="26" ry="16" fill="#90e0ef" stroke="#1d3557" strokeWidth="3" />
          <ellipse cx="56" cy="30" rx="8" ry="4" fill="#ffffff" opacity="0.7" />
          {/* Antenna */}
          <line x1="62" y1="20" x2="62" y2="8" stroke="#1d3557" strokeWidth="3" strokeLinecap="round" />
          <circle cx="62" cy="7" r="4.5" fill="#ff4d5e" />
          {/* Lights */}
          <circle cx="38" cy="43" r="4" fill="#ffb703" />
          <circle cx="62" cy="46" r="4" fill="#ffffff" />
          <circle cx="86" cy="43" r="4" fill="#ffb703" />
        </svg>
        {beaming && <div className="tr-beam">✨ Beam up!</div>}
      </div>
      <div className="tr-kizuna-pod">
        <img src="/tsunagi/poses/060-megaphone.webp" alt="Tsunagi on Planet Kizuna" />
      </div>
    </div>
  );
}

function SignalButton({ l, onTap, state, disabled }: { l: string; onTap: () => void; state?: 'good' | 'bad' | 'answer' | null; disabled: boolean }) {
  const cls = l === 'R' ? 'tr-R' : l === 'O' ? 'tr-O' : 'tr-X';
  return (
    <button className={'tr-btn ' + cls + (state ? ' is-' + state : '')} onClick={onTap} disabled={disabled} aria-label={'Letter ' + l}>
      <b>{l}</b>
    </button>
  );
}

export function TransmissionRescue({ ctx }: { ctx: GameCtx }) {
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

  const [stage, setStage] = useState<'start' | 'load' | 'run' | 'end'>('start');
  const [pct, setPct] = useState(0);
  const [output, setOutput] = useState<Condition['output']>('speaker');
  const [trials, setTrials] = useState<WaveTrial[]>([]);
  const [k, setK] = useState(0);
  const [fb, setFb] = useState<{ pick: string; ok: boolean; beamed: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [replays, setReplays] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wobble, setWobble] = useState(false);

  const sess = useRef('');
  const timing = useRef<{ start: number; end: number } | null>(null);
  const recs = useRef<TrialRecord[]>([]);
  const prior = useRef(0);
  const tr = trials[k];

  const crewRescued = Math.floor(correctCount / 4);

  const begin = async () => {
    setStage('load');
    try { await loadAllStimuli(setPct); } catch { /* continue with loaded clips */ }
    sess.current = (crypto as any).randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
    prior.current = practiceBefore(rs);
    recs.current = [];
    setTrials(transmissionSessionFor(ctx.grade || 5, (Date.now() & 0x7fffffff) ^ (who.length * 7919)));
    setK(0);
    setFb(null);
    setCorrectCount(0);
    setWobble(false);
    setStage('run');
  };

  useEffect(() => {
    if (stage !== 'run' || !tr) return;
    setReady(false);
    setReplays(0);
    setFb(null);
    setWobble(false);
    timing.current = null;
    const id = setTimeout(() => {
      timing.current = playStimulus(tr.stim, { channel: tr.channel });
      setReady(true);
    }, ISI);
    return () => clearTimeout(id);
  }, [stage, k]); // eslint-disable-line react-hooks/exhaustive-deps

  const replay = () => {
    if (!tr || replays >= MAX_REPLAYS || fb) return;
    playStimulus(tr.stim, { channel: tr.channel });
    setReplays(r => r + 1);
  };

  const tapLetter = (l: string) => {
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
      condition: { output, channel: tr.channel },
      attempt: 1,
      priorTeach: prior.current,
    });
    recs.current.push(rec);
    if (rec.correct) {
      const nextOk = correctCount + 1;
      setCorrectCount(nextOk);
      const beamed = nextOk % 4 === 0;
      setFb({ pick: l, ok: true, beamed });
    } else {
      setWobble(true);
      setFb({ pick: l, ok: false, beamed: false });
      // Wrong answer: replay the clip CLEAN so the student hears the real letter
      playStimulus(tr.stim, { channel: 'clean' });
    }
  };

  const nextTrial = () => {
    setFb(null);
    setWobble(false);
    if (k + 1 < trials.length) {
      setK(k + 1);
    } else {
      saveRecords(who, recs.current);
      queueSession(recs.current, TRANS_GAME_ID);
      setRs(r0 => mergeRecords(loadRecords(who), r0));
      setStage('end');
      const sc = recs.current.filter(r => r.scored);
      const ok = sc.filter(r => r.correct).length;
      if (sc.length && ok / sc.length >= 0.8) confetti(65);
      ctx.finish(ok, sc.length, { title: 'Crew rescued!' });
    }
  };

  /* ---------- Start screen ---------- */
  if (stage === 'start') {
    const jhs = (ctx.grade || 5) >= 7;
    return (
      <div className="tr tr-start">
        <div className="tr-hero">
          <img className="tr-hero-bg" src="/tsunagi/kizuna/home-planet.webp" alt="Planet Kizuna" />
          <img className="tr-hero-tsunagi" src="/tsunagi/poses/060-megaphone.webp" alt="Tsunagi calling for rescue" />
          <div className="tr-hero-letters" aria-hidden="true">
            <b className="tr-hl tr-R">R</b>
            <b className="tr-hl tr-O">O</b>
          </div>
        </div>
        <h2>📡 The Alphabet Transmission Rescue</h2>
        <p className="tr-sub">
          {simple
            ? <>Radio messages from Planet Kizuna! Listen and tap <b className="tr-r">R</b> or <b className="tr-o">O</b> to rescue the crew!</>
            : <>Crackly radio signals are arriving from Planet Kizuna. Decode <b className="tr-r">R</b> (“arr”) and <b className="tr-o">O</b> (“oh”) to guide the rescue ship and beam up the crew!</>}
        </p>

        {!canPlay ? (
          <div className="tr-lock" role="status">
            <div className="tr-lock-icon">🔒</div>
            <div>
              <b>Locked until Detective Test 1 is done!</b>
              <p>First play <b>🕵️ R or O? The Sound Detective</b> and finish Test 1. Then Transmission Rescue opens!</p>
              <small lang="ja">まずは「🕵️ R or O? Sound Detective」のテスト1をおわらせよう！</small>
            </div>
          </div>
        ) : (
          <>
            <div className="tr-out" role="radiogroup" aria-label="How are you listening?">
              {(['speaker', 'headphones'] as const).map(o => (
                <button key={o} className={'tr-chip' + (output === o ? ' is-on' : '')} onClick={() => setOutput(o)} role="radio" aria-checked={output === o}>
                  {o === 'speaker' ? '🔊 Speaker' : '🎧 Headphones'}
                </button>
              ))}
            </div>
            <div className="tr-choices">
              <button className="tr-big" onClick={begin}>
                🚀 Launch Rescue Mission
                <small>{jhs ? '3 waves × 8 signals (radio + pink noise · R, O, A, K)' : '3 waves × 6 radio signals (R & O)'}</small>
              </button>
            </div>
            <p className="tr-note">
              🎓 Practice progress toward Test 2: <b>{Math.min(plan.practiced, PRACTICE_MIN)} / {PRACTICE_MIN}</b> scored taps
            </p>
            {teacher && !plan.practiceOpen && (
              <p className="tr-teacher">👩‍🏫 <b>Teacher mode:</b> open without baseline lock. Taps save as “teacher” and never go to the cloud.</p>
            )}
          </>
        )}
        <style>{TR_CSS}</style>
      </div>
    );
  }

  /* ---------- Loading ---------- */
  if (stage === 'load') {
    return (
      <div className="tr tr-start">
        <h2>📡 Tuning the Kizuna radio…</h2>
        <div className="tr-bar"><i style={{ width: Math.round(pct * 100) + '%' }} /></div>
        <style>{TR_CSS}</style>
      </div>
    );
  }

  /* ---------- End screen ---------- */
  if (stage === 'end') {
    const sc = recs.current.filter(r => r.scored);
    const ok = sc.filter(r => r.correct).length;
    const latestPlan = planFor(rs);
    return (
      <div className="tr tr-start">
        <div className="tr-end-row">
          <img className="tr-end-tsunagi" src="/tsunagi/poses/083-confetti-cheer.webp" alt="Tsunagi celebrating rescue" />
          <div>
            <h2>🚀 Mission complete! {ok} / {sc.length}</h2>
            <p className="tr-sub">🧑‍🚀 Crew beamed up: <b>{crewRescued}</b> · Great decoding under static!</p>
            <p className="tr-note">
              {latestPlan.practiced >= PRACTICE_MIN
                ? '🌟 Practice goal reached! Detective Test 2 is now open in 🕵️ Sound Detective.'
                : `Practice progress: ${latestPlan.practiced} / ${PRACTICE_MIN} scored taps toward Test 2.`}
            </p>
          </div>
        </div>
        <div className="tr-choices">
          <button className="tr-big" onClick={begin}>🔁 Fly another rescue</button>
          <button className="tr-chip" onClick={() => setStage('start')}>↩ Back</button>
        </div>
        <style>{TR_CSS}</style>
      </div>
    );
  }

  /* ---------- Run screen ---------- */
  const progress = trials.length ? correctCount / trials.length : 0;
  return (
    <div className="tr tr-run">
      <div className="tr-top">
        <span className="tr-badge">📡 Wave {tr.wave} / 3 · {tr.channel === 'noise' ? '🌫️ Pink Noise' : '📻 Radio Static'}</span>
        <span className="tr-crew">🧑‍🚀 Crew: <b>{crewRescued}</b></span>
        <span className="tr-dots" aria-label={`${k + 1} of ${trials.length}`}>
          {trials.map((_, i) => <i key={i} className={i < k ? 'is-done' : i === k ? 'is-now' : ''} />)}
        </span>
      </div>

      <RescueShip progress={progress} wobble={wobble} beaming={!!fb?.beamed} />

      <div className="tr-console">
        <button className="tr-ear" onClick={replay} disabled={!ready || replays >= MAX_REPLAYS || !!fb} aria-label="Replay transmission">
          {ready ? '📻' : '📡'}
          <small>{ready ? (replays >= MAX_REPLAYS ? 'signal done' : `replay (${MAX_REPLAYS - replays})`) : 'receiving…'}</small>
        </button>

        {fb && (
          <div className={'tr-fb ' + (fb.ok ? 'is-ok' : 'is-no')}>
            <b>
              {fb.ok
                ? (fb.beamed ? `✨ Crew beamed up! Signal was ${tr.target}!` : `✅ Decoded! Signal was ${tr.target}.`)
                : `Static tricked us! Listen clean — that was ${tr.target}${tr.target === 'R' ? ' (open WIDE)' : tr.target === 'O' ? ' (lips ROUND)' : ''}.`}
            </b>
            <div className="tr-fb-btns">
              {!fb.ok && <button className="tr-chip" onClick={() => playStimulus(tr.stim, { channel: 'clean' })}>🔊 Hear {tr.target} clean</button>}
              <button className="tr-big tr-big-next" onClick={nextTrial}>Next ➜</button>
            </div>
          </div>
        )}
      </div>

      <div className={'tr-btns n' + tr.options.length}>
        {tr.options.map(l => (
          <SignalButton
            key={l}
            l={l}
            onTap={() => tapLetter(l)}
            disabled={!ready || !!fb}
            state={fb ? (l === fb.pick ? (fb.ok ? 'good' : 'bad') : l === tr.target && !fb.ok ? 'answer' : null) : null}
          />
        ))}
      </div>
      <style>{TR_CSS}</style>
    </div>
  );
}

const TR_CSS = `
.tr{max-width:960px;margin:0 auto;border-radius:28px;padding:18px 20px;color:#f8fafc;background:linear-gradient(155deg,#101b38,#1d3557 58%,#274060);box-shadow:0 12px 32px rgba(0,0,0,.28);font-family:'Baloo 2',system-ui,sans-serif}
.tr h2{margin:4px 0 8px;font-size:clamp(24px,3.6vw,38px);line-height:1.1;color:#fff}
.tr-sub{font-size:17px;margin:0 0 12px;color:#e2e8f0}.tr-r{color:#ff758f}.tr-o{color:#7cc4ff}
.tr-hero{position:relative;border-radius:22px;overflow:hidden;aspect-ratio:24/8;margin-bottom:12px;box-shadow:0 6px 18px rgba(0,0,0,.35);background:#0c152c}
.tr-hero-bg{width:100%;height:100%;object-fit:cover;opacity:.75}
.tr-hero-tsunagi{position:absolute;left:4%;bottom:0;height:94%;width:auto;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}
.tr-hero-letters{position:absolute;right:6%;top:50%;transform:translateY(-50%);display:flex;gap:18px}
.tr-hl{font:900 clamp(56px,9vw,98px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 10px 14px rgba(0,0,0,.4)}
.tr-R{--c:#ff4d5e;--d:#a31d2c}.tr-O{--c:#3aa0ff;--d:#1659a8}.tr-X{--c:#cbd5e1;--d:#64748b}
.tr-lock{display:flex;gap:14px;align-items:center;background:rgba(255,255,255,.1);border:3px dashed #ffb703;border-radius:20px;padding:16px;margin:12px 0;color:#fff}
.tr-lock-icon{font-size:40px}.tr-lock p{margin:4px 0}
.tr-out,.tr-choices{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}
.tr-chip{border:none;border-radius:999px;padding:10px 16px;font:inherit;font-weight:800;background:rgba(255,255,255,.15);color:#fff;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.25);min-height:44px}
.tr-chip.is-on{background:#ffb703;color:#1d3557}
.tr-big{border:none;border-radius:22px;padding:14px 22px;font:inherit;font-weight:900;font-size:21px;background:#fb8500;color:#fff;cursor:pointer;box-shadow:0 6px 0 #b85d00;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:60px}
.tr-big small{font-size:14px;font-weight:700;opacity:.95}
.tr-big-next{background:#2a9d4f;box-shadow:0 5px 0 #1d6e37;padding:10px 22px;min-height:48px;font-size:20px}
.tr-note{font-size:15px;color:#cbd5e1;margin:8px 0 0}.tr-teacher{margin-top:10px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.1);font-size:14px}
.tr-bar{height:14px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden}.tr-bar i{display:block;height:100%;background:#ffb703}
.tr-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.tr-badge,.tr-crew{font-weight:900;background:rgba(255,255,255,.14);padding:5px 14px;border-radius:999px;color:#fff}
.tr-dots{display:flex;gap:4px;flex-wrap:wrap}.tr-dots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.22)}.tr-dots i.is-done{background:#22c55e}.tr-dots i.is-now{background:#ffb703}
.tr-space{position:relative;height:124px;border-radius:20px;overflow:hidden;background:#0b132b;margin-bottom:12px;border:2px solid rgba(255,255,255,.16)}
.tr-planet-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
.tr-ship-wrap{position:absolute;top:16px;transform:translateX(-50%);transition:left .45s ease-out;display:flex;flex-direction:column;align-items:center}
.tr-ship-svg{width:106px;height:auto;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}
.tr-ship-wrap.is-wobble{animation:trWobble .45s ease-in-out}
.tr-beam{margin-top:-4px;padding:2px 10px;border-radius:999px;background:rgba(144,224,239,.9);color:#1d3557;font-weight:900;font-size:12px;box-shadow:0 0 14px #90e0ef}
.tr-kizuna-pod{position:absolute;right:10px;bottom:0;height:108px;display:flex;align-items:flex-end}.tr-kizuna-pod img{height:102px;width:auto;object-fit:contain}
.tr-console{display:flex;align-items:center;justify-content:center;gap:18px;min-height:112px;margin-bottom:12px;flex-wrap:wrap}
.tr-ear{width:116px;height:116px;border-radius:50%;border:3px solid #ffb703;background:#fff;color:#1d3557;font-size:48px;cursor:pointer;box-shadow:0 7px 0 rgba(0,0,0,.28);display:flex;flex-direction:column;align-items:center;justify-content:center}
.tr-ear small{font-size:13px;font-weight:900}.tr-ear:disabled{cursor:default;opacity:.85}
.tr-fb{background:rgba(255,255,255,.12);border-radius:18px;padding:12px 16px;display:flex;flex-direction:column;gap:8px;font-size:18px;max-width:560px}
.tr-fb.is-ok{border:2px solid #22c55e}.tr-fb.is-no{border:2px solid #ff4d5e}
.tr-fb-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tr-btns{display:grid;gap:14px;grid-template-columns:repeat(2,minmax(0,1fr))}.tr-btns.n4{grid-template-columns:repeat(4,minmax(0,1fr))}
.tr-btn{border:none;border-radius:24px;background:#fff;cursor:pointer;min-height:126px;box-shadow:0 8px 0 rgba(0,0,0,.28);transition:transform .1s}
.tr-btn:active{transform:translateY(4px)}.tr-btn:disabled{cursor:default}
.tr-btn b{display:block;font:900 clamp(68px,10vw,108px)/1 'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif;color:var(--c);text-shadow:0 3px 0 var(--d),0 6px 0 var(--d),0 10px 10px rgba(0,0,0,.25)}
.tr-btn.is-good{outline:6px solid #22c55e}.tr-btn.is-bad{outline:6px solid #ff4d5e;opacity:.75}.tr-btn.is-answer{outline:6px dashed #22c55e}
.tr-end-row{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.tr-end-tsunagi{height:150px;width:auto;object-fit:contain}
@keyframes trWobble{0%,100%{transform:translateX(-50%) rotate(0deg)}25%{transform:translateX(-50%) rotate(-10deg)}50%{transform:translateX(-50%) rotate(10deg)}75%{transform:translateX(-50%) rotate(-6deg)}}
@media (max-height:460px){.tr{padding:10px 14px}.tr-space{height:88px;margin-bottom:6px}.tr-console{min-height:84px;margin-bottom:6px}.tr-ear{width:84px;height:84px;font-size:36px}.tr-btn{min-height:88px}.tr-btn b{font-size:56px}}
@media (prefers-reduced-motion:reduce){.tr *{transition:none!important;animation:none!important}}
`;
