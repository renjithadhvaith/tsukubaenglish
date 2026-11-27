// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this game file
/* 🚀 Tsukuba Quiz Rally: the 3D town from Tsukuba 3D Ride, but every corner is a question.
   Each road leaving the corner carries an answer sign (also on the big buttons). Ride down the right road!
   Wrong road = bump + ✗. After the last question the Space Center rocket launches.
   Questions: the unit's quiz bank (esQuizFor: built-in + teacher questions). Fallback: picture → word. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { esQuizFor } from '../data/esQuiz';
import { picQuestion } from '../data/quizFix';
import { speakLine, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { loadThree, makeScene, lowEnd, townPlaces, buildTown, rideStep, START, N, type Pos } from './ride3d';
import { useRidePlaces } from '../lib/ridePlaces';
import './ride3d.css';
import './quizrally3d.css';
import { VocabularyEmoji } from '../components/vocabemoji';

type Q = { q: string; ja?: string; a: string; x: string[]; pic?: string };
const shuffle = <T,>(a: T[]): T[] => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const routeParts = () => { try { return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); } catch { return []; } };
const isPic = (p?: string) => !!p && !p.startsWith('#') && !/^[A-Za-z]/.test(p);
/** questions for this unit: quiz bank first, then "What is this?" from the unit's pictures */
export function rallyQuestions(ctx: { gid: string; pool: any[]; all: any[] }, n: number): Q[] {
  const p = routeParts(); const uid = p[0] === ctx.gid ? p[1] : undefined;
  let bank: Q[] = [];
  try { bank = esQuizFor(ctx.gid, uid && uid !== 'mix' ? uid : undefined).filter(q => q.a && q.x && q.x.length >= 1 && q.a.length <= 28 && q.x.every(w => w.length <= 28)); } catch { bank = []; }
  const out = shuffle(bank).slice(0, n);
  if (out.length < n) {
    const words = (ctx.all && ctx.all.length ? ctx.all : ctx.pool).filter(i => isPic(i.p) && i.w && i.w.length <= 20);
    const uniq = Array.from(new Map(words.map(i => [i.w.toLowerCase(), i])).values());
    shuffle(uniq).slice(0, n - out.length).forEach(it => {
      const wrong = shuffle(uniq.filter(o => o.w !== it.w)).slice(0, 2).map(o => o.w);
      if (wrong.length) out.push({ q: picQuestion(it), a: it.w, x: wrong, pic: it.p });
    });
  }
  return out;
}
const REL = [['L', 3, '⬅️', 'Left'], ['S', 0, '⬆️', 'Straight'], ['R', 1, '➡️', 'Right']] as const;

export function QuizRally({ ctx }: { ctx: GameCtx }) {
  const { profile } = useRidePlaces();
  const TOTAL = ctx.tv ? 6 : 8;
  const questions = useMemo(() => rallyQuestions(ctx as any, TOTAL), [ctx]);
  const places = useMemo(() => townPlaces(ctx.all && ctx.all.length ? ctx.all : ctx.pool, profile), [ctx, profile]);
  const town = useMemo(() => buildTown(places, Math.random, profile), [places, profile]);
  const [started, setStarted] = useState(false); const [night, setNight] = useState(false);
  const [err, setErr] = useState(''); const [sceneId, setSceneId] = useState(0);
  const [qi, setQi] = useState(0); const [opts, setOpts] = useState<{ d: number; rel: number; label: string; ok: boolean; out: boolean }[]>([]);
  const [busy, setBusy] = useState(false); const [score, setScore] = useState(0); const scoreRef = useRef(0); const [tried, setTried] = useState(false);
  const [msg, setMsg] = useState(''); const [phase, setPhase] = useState<'q' | 'launch' | 'done'>('q'); const [cam, setCam] = useState<'chase' | 'bird'>('chase');
  const host = useRef<HTMLDivElement>(null); const sc = useRef<any>(null); const pos = useRef<Pos>({ ...START }); const alive = useRef(true);

  useEffect(() => { alive.current = true; return () => { alive.current = false; stopSpeech(); if (sc.current) { sc.current.dispose(); sc.current = null; } }; }, []);
  useEffect(() => {
    if (!started) return; let off = false;
    loadThree().then(T => {
      if (off) return; if (!host.current) return;
      try { sc.current && sc.current.dispose(); sc.current = makeScene(T, host.current, town, { night, words: true, low: lowEnd(), noSigns: true }); (window as any).__rally = sc.current; setSceneId(n => n + 1); }
      catch { setErr('3D could not start on this device (WebGL).'); }
    }).catch(() => { if (!off) setErr('The 3D part could not load. Check the internet and try again.'); });
    return () => { off = true; };
  }, [started, town, night]);
  useEffect(() => { const el = host.current; if (!el || typeof ResizeObserver === 'undefined') return; const ro = new ResizeObserver(() => sc.current && sc.current.resize()); ro.observe(el); return () => ro.disconnect(); }, [started]);
  useEffect(() => { if (sc.current) sc.current.setCam(cam); }, [cam]);

  /* set up the question at the current corner (turn around first if fewer than 2 roads lead on) */
  const ask = async (k: number) => {
    const q = questions[k]; if (!q || !sc.current) return;
    let p = pos.current;
    const valid = (pp: Pos) => REL.filter(([, add]) => { const d = (pp.d + add) % 4; return !!rideStep({ ...pp, d }, 'S'); });
    if (valid(p).length < 2) { setBusy(true); const t1 = rideStep(p, 'R')!; await sc.current.turn(t1, 1); const t2 = rideStep(t1, 'R')!; await sc.current.turn(t2, 1); p = t2; pos.current = p; }
    const roads = valid(p); const answers = shuffle([q.a, ...shuffle(q.x).slice(0, roads.length - 1)]);
    const use = roads.slice(0, answers.length);
    const o = use.map(([, add], i) => ({ d: (p.d + add) % 4, rel: REL.findIndex(r => r[1] === add), label: answers[i], ok: answers[i] === q.a, out: false }));
    setOpts(o); setTried(false); setMsg(''); setBusy(false);
    sc.current.choices(p, o.map(x => ({ d: x.d, label: x.label })));
    speakLine(q.q);
  };
  useEffect(() => { if (started && sceneId && sc.current && phase === 'q') ask(qi); }, [sceneId, qi]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = async (i: number) => {
    const o = opts[i]; if (!o || busy || o.out || phase !== 'q' || !sc.current) return;
    setBusy(true);
    if (!o.ok) {
      setTried(true); sfx.bad(); sc.current.markChoice(o.d, false); setOpts(a => a.map((x, j) => (j === i ? { ...x, out: true } : x)));
      setMsg('Not that road! 🚧 Try another.'); await sc.current.bump(); if (alive.current) setBusy(false); return;
    }
    sfx.good(); sc.current.markChoice(o.d, true); try { sc.current.cheer(pos.current, o.d); if (!tried) setTimeout(() => sc.current && sc.current.cheer(pos.current, o.d), 260); } catch { /* old engine */ } if (!tried) { scoreRef.current += 1; setScore(scoreRef.current); }
    setMsg(tried ? '🙂 That’s it: ' + o.label : '🌟 Right! ' + o.label); speakLine(o.label);
    const p = pos.current; const rel = REL[o.rel][0];
    let q: Pos = p; if (rel !== 'S') { q = rideStep(p, rel)!; await sc.current.turn(q, rel === 'R' ? 1 : -1); }
    sc.current.clearChoices(); setOpts([]); /* old answers off the buttons right away */
    const nx = rideStep(q, 'S')!; sfx.flip(); await sc.current.move(q, nx); pos.current = nx;
    if (!alive.current) return;
    if (qi + 1 >= questions.length) { finale(); return; }
    setQi(k => k + 1);
  };
  const finale = async () => {
    setPhase('launch'); setMsg('🚀 3… 2… 1… Lift off!'); setOpts([]); speakLine('Three, two, one. Lift off!');
    await new Promise(r => setTimeout(r, 900));
    sfx.whoosh && sfx.whoosh(); await sc.current.launch(); sfx.win(); try { sc.current.setCam('bird'); sc.current.fireworks(scoreRef.current === questions.length ? 8 : 5); } catch { /* ignore */ }
    await new Promise(r => setTimeout(r, 2200));
    if (!alive.current) return; setPhase('done');
    const sc0 = scoreRef.current; setTimeout(() => alive.current && ctx.finish(sc0, questions.length, { title: sc0 === questions.length ? 'Rocket hero!' : 'Lift off!' }), 900);
  };
  useEffect(() => {
    if (!started) return;
    const k = (e: KeyboardEvent) => { const rel = e.key === 'ArrowLeft' ? 0 : e.key === 'ArrowUp' ? 1 : e.key === 'ArrowRight' ? 2 : -1; if (rel < 0) return; const i = opts.findIndex(o => o.rel === rel); if (i >= 0) { e.preventDefault(); choose(i); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  if (questions.length < 3) return <div className="u-start"><div className="u-big">🚀</div><p>This unit needs at least 3 quiz questions or picture words.</p></div>;
  if (!started) return (
    <div className="u-start rd-start">
      <div className="u-big">🚀</div>
      <p><b>Tsukuba Quiz Rally</b>: ride through Tsukuba. At every corner, each road has an answer sign. Ride down the road with the <b>right answer</b>!</p>
      <p>Answer all {questions.length} questions and the <b>Space Center rocket</b> blasts off! 🚀</p>
      <div className="u-row rd-opts"><button className={'rd-chip' + (night ? ' on' : '')} onClick={() => setNight(v => !v)}>{night ? '🌙 Night' : '☀️ Day'}</button></div>
      <p className="u-small">正しい答えの道を選んで進もう！最後にロケットが発射するよ。</p>
      <button className="u-btn u-main u-big-btn" onClick={() => setStarted(true)}>Start</button>
      <p className="u-small rd-credit">3D: three.js (MIT). Our own town, bike and rocket.</p>
    </div>
  );
  const q = questions[qi];
  return (
    <div className={'rd-wrap' + (ctx.tv ? ' rd-tv' : '')}>
      <div className="rd-top"><span className="u-small">🚀 Quiz Rally · {Math.min(qi + 1, questions.length)} / {questions.length} · ⭐ {score}</span></div>
      {phase === 'q' && q && <div className="qr-q">{isPic(q.pic) && <VocabularyEmoji word={q.a} p={q.pic} className="qr-pic" />}<b>{q.q}</b><button className="rd-chip" onClick={() => speakLine(q.q)} aria-label="Listen">🔊</button>{q.ja && <small lang="ja">{q.ja}</small>}</div>}
      <div className="rd-stage">
        <div ref={host} className="rd-host" />
        {!sceneId && !err && <div className="rd-over">Building the town… 🏗️</div>}
        {err && <div className="rd-over">{err}</div>}
        <div className="rd-cams"><button className="rd-chip" onClick={() => setCam(c => (c === 'chase' ? 'bird' : 'chase'))}>{cam === 'chase' ? '🛩️ Bird view' : '🚲 Bike view'}</button></div>
        <div className="qr-progress" aria-hidden="true">{questions.map((_, i) => <i key={i} className={i < qi ? 'done' : i === qi ? 'now' : ''} />)}<span>🚀</span></div>
      </div>
      <div className="rd-msg">{msg || '\u00a0'}</div>
      {phase === 'q' && <div className="qr-pad">
        {[0, 1, 2].map(rel => { const i = opts.findIndex(o => o.rel === rel); const o = opts[i];
          return o ? <button key={rel} className={'u-btn qr-b' + (o.out ? ' out' : '')} disabled={busy || o.out} onClick={() => choose(i)}><span className="qr-arrow">{REL[rel][2]}</span><b>{o.label}</b></button>
            : <div key={rel} className="qr-b qr-none">🚧</div>; })}
      </div>}
    </div>
  );
}
export const RALLY_GAMES = { quizrally: QuizRally };
