// @ts-nocheck -- checked by echorunner.test.tsx; skip strict type rules like the other game files
/* 🏃 Echo Runner: The One-Beat Blade (Dec 2026, Renjith's design). The sentence IS the level:
   every word is a platform the hero runs across. Coloured words are obstacles you clear with English beats:
     🔴 RED   final stops (desk, cat, bed)  → "Chin-Lock Slam": ONE beat, no katakana vowel (des-ku = clumsy double jump into mud)
     🔵 BLUE  p / t / k at the start (park, pen, ten) → "Wind-Burst Dash": the beats + a real air puff (🧻 tissue check by the class)
     🟢 GREEN clusters (street, play, green) → "Grind-Rail Zip": one smooth wave (su-to-ri-to = sparks and a popped wheel)
   Beats are counted by 🎤 the microphone (loudness bursts, on the tablet only, nothing is recorded or sent) or by 👆 taps / Space.
   Fail = slow-mo replay: [DES] + [KU] = SPLAT. Clean words build a combo (×2 … ×10 FEVER).
   After the unit's sentences: ⚠️ Time-Warp Boss "Mecha-Katakana" fires sentences from lower grades / earlier units in TURBO.
   Fits the "screens for what they do best" idea: whole class on the TV, real voices, real tissues, a teacher judging. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { KEY_SENTENCES } from '../data/keySentences';
import { syllables, KATAKANA, FUNCTION_WORDS } from '../lib/syllables';
import { HelpMeButton, JudgeBar } from '../components/HelpMe';
import './echorunner.css';

export type Kind = 'red' | 'blue' | 'green';
type W = { w: string; post: string; kind: Kind | null; n: number; parts: string[] };
const GRADES = ['g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9'];
const STEP_MS = 520;
const QUIET_MS = 900;
const SAY_MAX_MS = 4200; // (judge mode waits for the judge)

/* ---------- which words are obstacles ---------- */
const CLUSTER = /^(spl|spr|str|scr|squ|thr|shr|[bcfgps]l|[bcdfgpt]r|s[cklmnptw]|tw)/i;
export function classify(word: string): { kind: Kind | null; n: number; parts: string[] } {
  const w = word.toLowerCase(); const s = syllables(word);
  if (!s || !/^[a-z]+$/.test(w) || FUNCTION_WORDS.has(w) || w.length < 3) return { kind: null, n: s?.n || 1, parts: s?.parts || [word] };
  let kind: Kind | null = null;
  if (CLUSTER.test(w) && s.n <= 2) kind = 'green';
  else if (/^[ptk][aeiouy]/.test(w) && s.stress <= 0) kind = 'blue'; // the letter p / t / k starts the strong beat
  else if (s.n === 1 && /(?:[ptkbdg]|ck|sk|lk|nk|ke|te|pe|de|be)$/.test(w)) kind = 'red';
  return { kind, n: s.n, parts: s.parts };
}
/** a sentence → platforms; at most 3 obstacles, spread out */
export function track(sentence: string): W[] {
  const toks = sentence.split(/\s+/).filter(Boolean).map(t => { const m = /^([^A-Za-z']*)([A-Za-z']+)(.*)$/.exec(t); return m ? { w: m[2], post: m[3] } : { w: t, post: '' }; });
  const ws = toks.map(t => ({ ...t, ...classify(t.w) }));
  let left = 3; let lastK = -2;
  return ws.map((x, i) => { if (x.kind && left > 0 && i - lastK > 1) { left--; lastK = i; return x; } return { ...x, kind: null }; });
}
/** what katakana does to it (for the Mecha-Katakana boss and the replay) */
export function kanaize(word: string): string[] {
  const k = KATAKANA[word.toLowerCase()]; const w = word.toLowerCase().replace(/e$/, '').replace(/l/g, 'r');
  const out: string[] = []; let cur = '';
  for (let i = 0; i < w.length; i++) { const c = w[i]; cur += c; const nx = w[i + 1];
    if (/[aeiou]/.test(c) && !(nx && /[aeiou]/.test(nx))) { if (!(nx && /[nm]/.test(nx) && !(w[i + 2] && /[aeiou]/.test(w[i + 2])))) { out.push(cur); cur = ''; } }
    else if (!/[aeiouy]/.test(c) && (!nx || !/[aeiouy]/.test(nx)) && !(c === 'n' || c === 'm') && !(c === 's' && nx === 'h') && !(c === 'c' && nx === 'h') && !(c === 'c' && nx === 'k')) { cur += /[td]/.test(c) ? 'o' : 'u'; out.push(cur); cur = ''; } }
  if (cur) out.push(cur);
  return k ? out : out;
}
const clean = (s: string) => String(s || '').replace(/\s*\([^)]*\)/g, '').trim();
function fillBlanks(s: string, pool: { w: string }[]) { const nouns = pool.filter(p => /^[A-Za-z ]+$/.test(p.w) && p.w.split(' ').length <= 2); return s.replace(/_{2,}/g, () => (nouns.length ? nouns[Math.floor(Math.random() * nouns.length)].w : 'cat')); }
export function levelSentences(gid: string, uid: string, sents: any[], pool: { w: string }[]) {
  const mine = (sents || []).map(x => clean(typeof x === 'string' ? x : x?.en || '')).filter(Boolean).map(s => fillBlanks(s, pool));
  const unit = mine.filter(s => track(s).some(w => w.kind)).slice(0, 4);
  const gi = GRADES.indexOf(gid); const un = +(uid || 'u1').replace(/\D/g, '') || 1;
  const older = Object.entries(KEY_SENTENCES).filter(([k]) => { const [g, u] = k.split('/'); const a = GRADES.indexOf(g); return a >= 0 && (a < gi || (a === gi && +u.replace(/\D/g, '') < un)); })
    .flatMap(([, l]) => l.map(clean).map(s => fillBlanks(s, pool))).filter(s => s.split(' ').length <= 7 && track(s).some(w => w.kind));
  const boss = older.sort(() => Math.random() - .5).slice(0, 3);
  const fallback = ['I like milk.', 'This is my bag.', 'Put your red cap on the desk.', 'I went to the park by bus.'];
  return { unit: unit.length ? unit : fallback.slice(2), boss: boss.length ? boss : fallback.slice(0, 2) };
}

/* ---------- 🎤 beat counter from the microphone (loudness bursts ≈ syllable nuclei) ---------- */
class BeatMic {
  ctx: any; an: any; st: any; buf: any; raf = 0; floor = .01; on = false; lastOn = 0; count = 0; open = false; onBeat: (n: number) => void = () => {}; level = 0;
  async start() {
    this.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const AC = window.AudioContext || (window as any).webkitAudioContext; this.ctx = new AC(); const src = this.ctx.createMediaStreamSource(this.st);
    this.an = this.ctx.createAnalyser(); this.an.fftSize = 1024; src.connect(this.an); this.buf = new Float32Array(this.an.fftSize);
    let env = 0; const tick = () => { this.raf = requestAnimationFrame(tick); this.an.getFloatTimeDomainData(this.buf); let s = 0; for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
      const rms = Math.sqrt(s / this.buf.length); env = env * .6 + rms * .4; this.level = env;
      if (!this.on) this.floor = this.floor * .995 + Math.min(env, this.floor * 3) * .005; // slowly learn the room noise
      const hi = Math.max(.02, this.floor * 3.2), lo = hi * .55; const now = performance.now();
      if (!this.on && env > hi && now - this.lastOn > 140) { this.on = true; this.lastOn = now; if (this.open) { this.count++; this.onBeat(this.count); } }
      else if (this.on && env < lo) this.on = false; };
    tick();
  }
  arm() { this.count = 0; this.open = true; }
  disarm() { this.open = false; return this.count; }
  stop() { cancelAnimationFrame(this.raf); try { this.st?.getTracks().forEach((t: any) => t.stop()); this.ctx?.close(); } catch { /* ignore */ } }
}

/* ---------- the hero (our own SVG ninja) ---------- */
function Hero({ act }: { act: string }) {
  return (
    <svg viewBox="0 0 80 100" className={'er-hero ' + act} aria-hidden="true">
      <g className="er-legs"><path className="er-legA" d="M36 66 L30 92" stroke="#1f2a44" strokeWidth="8" strokeLinecap="round" /><path className="er-legB" d="M44 66 L50 92" stroke="#2b3a67" strokeWidth="8" strokeLinecap="round" /></g>
      <path d="M26 40 Q40 30 54 40 L56 68 Q40 74 24 68Z" fill="#3fa7ff" stroke="#1f2a44" strokeWidth="3" />
      <rect x="25" y="56" width="31" height="6" fill="#ffd84d" stroke="#1f2a44" strokeWidth="2" />
      <g className="er-sword"><path d="M54 46 L76 20" stroke="#dfe7ff" strokeWidth="5" strokeLinecap="round" /><path d="M54 46 L76 20" stroke="#1f2a44" strokeWidth="1.5" /><path d="M50 50 L58 42" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" /></g>
      <circle cx="40" cy="24" r="16" fill="#ffd8a8" stroke="#1f2a44" strokeWidth="3" />
      <path d="M24 20 L56 18 L56 25 L24 27Z" fill="#e8454b" stroke="#1f2a44" strokeWidth="2" /><path d="M24 22 Q14 18 8 26 M24 24 Q16 28 10 34" stroke="#e8454b" strokeWidth="4" fill="none" strokeLinecap="round" className="er-band" />
      <circle cx="45" cy="30" r="2.4" fill="#1f2a44" /><path d="M42 36 Q46 38 50 35" stroke="#1f2a44" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
const OBST = {
  red: { e: '🌋', move: 'Chin-Lock Slam', hint: 'ONE beat. Clamp your jaw on the last sound!', ja: '最後の音でピタッと止める' },
  blue: { e: '🔥', move: 'Wind-Burst Dash', hint: 'Puff air on p / t / k! (hold a tissue)', ja: 'p・t・kで息をパッ！' },
  green: { e: '⚡', move: 'Grind-Rail Zip', hint: 'One smooth wave, no extra vowels!', ja: '母音を入れずに一気に' },
};

export function EchoRunner({ ctx }: { ctx: GameCtx }) {
  const uid = (() => { try { return location.hash.split('/')[2] || 'u1'; } catch { return 'u1'; } })();
  const lv = useMemo(() => levelSentences(ctx.gid, uid, ctx.sents, ctx.pool?.length ? ctx.pool : ctx.all || []), [ctx]); // eslint-disable-line
  const levels = useMemo(() => [...lv.unit.map(s => ({ s, boss: false })), ...lv.boss.map(s => ({ s, boss: true }))], [lv]);
  const [mode, setMode] = useState<'tap' | 'mic' | 'judge'>(() => store.get('er.mode', 'tap'));
  const [tissue, setTissue] = useState<boolean>(() => store.get('er.tissue', !!ctx.tv));
  const [stage, setStage] = useState<'intro' | 'preview' | 'run' | 'say' | 'judge' | 'result' | 'warp' | 'end'>('intro');
  const [li, setLi] = useState(0); const [wi, setWi] = useState(0); const [beats, setBeats] = useState(0);
  const [act, setAct] = useState('run'); const [out, setOut] = useState<any>(null);
  const [coins, setCoins] = useState(0); const [combo, setCombo] = useState(0); const [stats, setStats] = useState({ c: 0, a: 0 }); const [bossHp, setBossHp] = useState(100);
  const [micErr, setMicErr] = useState(''); const [level, setLevel] = useState(0);
  const mic = useRef<BeatMic | null>(null); const beatsRef = useRef(0); const quiet = useRef<any>(0); const maxT = useRef<any>(0); const timers = useRef<any[]>([]); const lastTap = useRef(0);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearTimeout(quiet.current); clearTimeout(maxT.current); mic.current?.stop(); }, []);
  useEffect(() => { if (mode !== 'mic' || !mic.current) return undefined; let r = 0; const f = () => { r = requestAnimationFrame(f); setLevel(mic.current?.level || 0); }; f(); return () => cancelAnimationFrame(r); }, [mode, stage]);

  const L = levels[li]; const T = useMemo(() => (L ? track(L.s) : []), [L]);
  const turbo = L?.boss; const cur = T[wi];
  /* run: walk word to word; stop at an obstacle */
  useEffect(() => {
    if (stage !== 'run' || !L) return undefined;
    if (wi >= T.length) { later(() => nextLevel(), 600); return undefined; }
    if (T[wi].kind) { setStage('say'); openSay(); return undefined; }
    const t = setTimeout(() => setWi(i => i + 1), turbo ? STEP_MS * .66 : STEP_MS); return () => clearTimeout(t);
  }, [stage, wi, li]); // eslint-disable-line

  const startMic = async () => { try { if (!mic.current) { const m = new BeatMic(); await m.start(); mic.current = m; } setMicErr(''); return true; } catch { setMicErr('The microphone is not available. Using 👆 taps instead. マイクが使えないので、タップで遊びます。'); setMode('tap'); return false; } };
  const openSay = () => {
    beatsRef.current = 0; setBeats(0); setAct('ready');
    if (mode === 'mic' && mic.current) { mic.current.onBeat = n => { beatsRef.current = n; setBeats(n); sfx.tick(); clearTimeout(quiet.current); quiet.current = setTimeout(closeSay, QUIET_MS); }; mic.current.arm(); }
    clearTimeout(maxT.current); if (mode !== 'judge') maxT.current = setTimeout(closeSay, SAY_MAX_MS);
  };
  const tapBeat = (e?: any) => {
    if (e) { try { e.preventDefault(); } catch { /* ignore */ } }
    if (stage !== 'say' || mode !== 'tap') return; const now = Date.now(); if (now - lastTap.current < 110) return; lastTap.current = now;
    beatsRef.current += 1; setBeats(beatsRef.current); sfx.tick(); clearTimeout(quiet.current); quiet.current = setTimeout(closeSay, QUIET_MS);
  };
  useEffect(() => { const kd = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); tapBeat(); } }; window.addEventListener('keydown', kd); return () => window.removeEventListener('keydown', kd); });
  const closeSay = () => {
    clearTimeout(quiet.current); clearTimeout(maxT.current);
    const n = mode === 'mic' && mic.current ? mic.current.disarm() : beatsRef.current; const w = T[wi]; if (!w) return;
    if (!n) { setStage('say'); openSay(); return; } // nothing heard yet: keep waiting
    const ok = n === w.n;
    if (ok && w.kind === 'blue' && tissue) { setStage('judge'); return; }
    resolve(ok, n);
  };
  const resolve = (ok: boolean, n: number, puffFail = false) => {
    const w = T[wi]; ctx.record(w.w.toLowerCase(), ok); setStats(s => ({ c: s.c + (ok ? 1 : 0), a: s.a + 1 }));
    if (ok) {
      const cb = combo + 1; setCombo(cb); const mult = cb >= 10 ? 10 : cb >= 5 ? 5 : cb >= 3 ? 2 : 1; setCoins(c => c + 10 * mult);
      setAct(w.kind === 'red' ? 'slam' : w.kind === 'blue' ? 'dash' : 'grind'); sfx.good(); if (L.boss) { setBossHp(h => Math.max(0, h - 34)); sfx.boom ? sfx.boom() : null; }
      setOut({ ok: true, n, w, mult }); setStage('result'); later(() => { setAct('run'); setOut(null); setStage('run'); setWi(i => i + 1); }, 1300);
    } else {
      setCombo(0); setAct(n > w.n ? 'splat' : 'fizzle'); sfx.bad(); later(() => sfx.boing ? sfx.boing() : null, 300);
      setOut({ ok: false, n, w, puffFail, split: n > w.n ? (KATAKANA[w.w.toLowerCase()] ? kanaize(w.w) : kanaize(w.w)).slice(0, Math.max(n, 2)) : w.parts });
      setStage('result');
    }
  };
  const retry = () => { setOut(null); setAct('ready'); setStage('say'); openSay(); };
  const skip = () => { setOut(null); setAct('run'); setStage('run'); setWi(i => i + 1); };
  const nextLevel = () => {
    const n = li + 1; if (n >= levels.length) { setStage('end'); return; }
    if (!levels[li].boss && levels[n].boss) { setStage('warp'); setLi(n); setWi(0); sfx.whoosh ? sfx.whoosh() : null; return; }
    setLi(n); setWi(0); setStage('preview');
  };
  const go = async () => { if (mode === 'mic') await startMic(); setStage('preview'); };

  /* ---------- screens ---------- */
  if (stage === 'intro') return (
    <div className="er-wrap"><div className="er-card">
      <h2 className="er-title">🏃 Echo Runner <small>The One-Beat Blade</small></h2>
      <p className="er-lead">The sentence <b>is</b> the level. Read it as you run. Coloured words are obstacles: say them with clean English beats!</p>
      <div className="er-legend">{(['red', 'blue', 'green'] as Kind[]).map(k => <div key={k} className={'er-leg ' + k}><b>{OBST[k].e} {OBST[k].move}</b><span>{k === 'red' ? 'desk · cat · bed' : k === 'blue' ? 'park · pen · ten' : 'street · play · green'}</span><small>{OBST[k].hint} <span lang="ja">{OBST[k].ja}</span></small></div>)}</div>
      <div className="er-opts">
        <span className="er-seg"><button className={mode === 'tap' ? 'on' : ''} onClick={() => { setMode('tap'); store.set('er.mode', 'tap'); }}>👆 Tap each beat (or Space)</button><button className={mode === 'mic' ? 'on' : ''} onClick={() => { setMode('mic'); store.set('er.mode', 'mic'); }}>🎤 Voice beat counter</button><button className={mode === 'judge' ? 'on' : ''} onClick={() => { setMode('judge'); store.set('er.mode', 'judge'); }}>👩‍🏫 Teacher / partner judges</button></span>
        <label className="er-check"><input type="checkbox" checked={tissue} onChange={e => { setTissue(e.target.checked); store.set('er.tissue', e.target.checked); }} /> 🧻 Tissue check for blue words (the class judges the puff)</label>
      </div>
      {mode === 'mic' && <p className="er-small">🎤 The tablet listens for loud bursts (one per beat). Nothing is recorded or sent. Works best one speaker at a time in a quiet moment.</p>}
      {micErr && <p className="er-warn">{micErr}</p>}
      <button className="er-go" onClick={go}>▶ Scout the track</button>
    </div></div>
  );
  if (stage === 'end') return (
    <div className="er-wrap"><div className="er-card er-center">
      <div className="er-trophy">{stats.c === stats.a ? '🏆' : stats.c >= stats.a * .7 ? '🥈' : '🥉'}</div>
      <h2 className="er-title">{stats.c} / {stats.a} clean obstacles</h2><p>🪙 {coins} coins · {lv.boss.length ? (bossHp <= 0 ? '🤖💥 Mecha-Katakana defeated!' : '🤖 Mecha-Katakana escaped… next time!') : ''}</p>
      <button className="er-go" onClick={() => ctx.finish(stats.c, Math.max(1, stats.a), { title: '🏃 Echo Runner: ' + coins + ' coins' })}>See my score ➜</button>
    </div></div>
  );
  if (stage === 'warp') return (
    <div className="er-wrap"><div className="er-card er-center er-warp">
      <div className="er-warning">⚠️ WARNING: BOSS APPROACHING! ⚠️</div>
      <div className="er-mecha">🤖</div>
      <h2 className="er-title">Mecha-Katakana</h2>
      <p>Time-Warp activated: sentences from earlier units and lower grades in <b>⚡ TURBO</b>! The boss turns English into katakana… slice the extra vowels off its missiles!</p>
      <button className="er-go" onClick={() => setStage('preview')}>⚔️ Fight!</button>
    </div></div>
  );
  const fever = combo >= 10 ? 'x10 SUPER FEVER' : combo >= 5 ? 'x5' : combo >= 3 ? 'x2' : '';
  const plat = (w: W) => Math.max(90, w.w.length * 22 + 30);
  const xs: number[] = []; T.reduce((x, w) => { const at = x + (w.kind ? 80 : 0); xs.push(at); return at + plat(w) + 18; }, 40);
  const heroX = (xs[Math.min(wi, T.length - 1)] ?? 0) + (stage === 'say' || stage === 'judge' || (stage === 'result' && !out?.ok) ? -150 : 20);
  const bossLine = L?.boss ? (() => { const r = T.find(w => w.kind); return r ? kanaize(r.w).join('-').toUpperCase() + '!' : 'KA-TA-KA-NA!'; })() : '';
  return (
    <div className={'er-wrap er-game' + (turbo ? ' turbo' : '') + (combo >= 5 ? ' fever' : '')}>
      <div className="er-hud">
        <span className="er-chip">{L?.boss ? '🤖 Boss' : '📘 Level'} {L?.boss ? li - lv.unit.length + 1 : li + 1}/{L?.boss ? lv.boss.length : lv.unit.length}</span>
        <span className="er-chip">🪙 {coins}</span>
        {fever && <span className="er-chip er-fever" key={combo}>🔥 {fever}</span>}
        {L?.boss && <span className="er-hp"><i style={{ width: bossHp + '%' }} /><b>🤖 {bossHp}%</b></span>}
        {mode === 'mic' && <span className="er-meter" title="microphone"><i style={{ width: Math.min(100, level * 900) + '%' }} /></span>}
      </div>
      <div className="er-stage">
        <div className="er-sky"><div className="er-sun" /><div className="er-cloud c1" /><div className="er-cloud c2" /></div>
        <div className="er-mtn far" /><div className="er-mtn near" />
        <div className="er-world" style={{ transform: `translateX(calc(30% - ${heroX}px))` }}>
          {T.map((w, i) => (
            <div key={i} className={'er-plat' + (w.kind ? ' obs ' + w.kind : '') + (i < wi ? ' done' : i === wi ? ' now' : '') + (i === wi && out && !out.ok ? ' fail' : '') + (i === wi && out?.ok ? ' cleared' : '')} style={{ left: xs[i], width: plat(w) }}>
              {w.kind && <span className="er-obs" aria-hidden="true">{w.kind === 'red' ? <><i className="lava" /><i className="bridge" /></> : w.kind === 'blue' ? <><i className="fire" /><i className="fire f2" /><i className="fire f3" /></> : <i className="rail" />}</span>}
              <span className="er-word">{w.w}{w.post}</span>
              {w.kind && <span className="er-beatdots">{w.parts.map((_, k) => <em key={k} />)}</span>}
            </div>
          ))}
          {L?.boss && <div className="er-boss" style={{ left: (xs[T.length - 1] || 0) + 260 }}><span className="er-mecha2">🤖</span><span className="er-bubble">{bossLine}</span><span className="er-missile">🥛</span></div>}
          <div className="er-herobox" style={{ left: heroX }}><Hero act={act} />{out?.ok && <span className="er-slash">{out.w.kind === 'red' ? '⚔️ SLAM!' : out.w.kind === 'blue' ? '💨 BLAST!' : '⚡ ZIP!'}{out.mult > 1 ? ` ×${out.mult}` : ''}</span>}</div>
        </div>
      </div>
      {stage === 'preview' && <div className="er-panel">
        <p className="er-q">Scout the track! Read the sentence. <span lang="ja">まず文を読もう！</span></p>
        <p className="er-sent">{T.map((w, i) => <span key={i} className={w.kind ? 'k ' + w.kind : ''}>{w.w}{w.post} </span>)}</p>
        <div className="er-row"><button className="er-btn" onClick={() => say(L.s)}>🔊 Hear it</button><button className="er-go" onClick={() => { setWi(0); setStage('run'); }}>🏃 Run!</button></div>
      </div>}
      {(stage === 'say' || stage === 'run') && cur && <div className={'er-panel' + (stage === 'say' ? ' say ' + cur.kind : '')}>
        {stage === 'say' ? <>
          <p className="er-q">{OBST[cur.kind].e} <b>{OBST[cur.kind].move}!</b> Say <b className="er-big">{cur.w}</b> <span className="er-need">{cur.n} beat{cur.n > 1 ? 's' : ''}</span></p>
          <p className="er-small">{OBST[cur.kind].hint} <span lang="ja">{OBST[cur.kind].ja}</span></p>
          <div className="er-beats">{Array.from({ length: Math.max(beats, cur.n) }, (_, k) => <span key={k} className={k < beats ? (k < cur.n ? 'hit' : 'extra') : ''} />)}</div>
          {mode === 'tap' ? <button className="er-tap" onPointerDown={tapBeat} onContextMenu={e => e.preventDefault()}>👆 Tap once per beat <small>(or Space)</small></button> : mode === 'judge' ? <JudgeBar onJudge={ok => { clearTimeout(maxT.current); if (ok && cur.kind === 'blue' && tissue) setStage('judge'); else resolve(ok, ok ? cur.n : cur.n + 1); }} /> : <p className="er-listen">🎤 Listening… say it now!</p>}
          <button className="er-link" onClick={() => say(cur.w)}>🔊 hear “{cur.w}”</button>
        </> : <p className="er-karaoke">{T.map((w, i) => <span key={i} className={(i < wi ? 'past' : i === wi ? 'now' : '') + (w.kind ? ' ' + w.kind : '')}>{w.w}{w.post} </span>)}</p>}
      </div>}
      {stage === 'judge' && cur && <div className="er-panel say blue">
        <p className="er-q">🧻 Class judges: did the tissue move on “{cur.w}”? <span lang="ja">ティッシュは動いた？</span></p>
        <div className="er-row"><button className="er-go" onClick={() => resolve(true, cur.n)}>✅ Yes, a big puff!</button><button className="er-btn" onClick={() => resolve(false, cur.n, true)}>❌ No puff</button></div>
      </div>}
      {stage === 'result' && out && !out.ok && <div className="er-panel fail">
        {mode === 'judge' && !out.puffFail ? <p className="er-q">🔁 Not yet! Listen and try “{out.w.w}” again: <b>{out.w.parts.join(' · ')}</b></p> : out.puffFail ? <p className="er-q">😮‍💨 Just a tiny burp of wind… the hero got singed! Push a big puff on <b>{cur.w[0]}</b>.</p>
          : out.n > out.w.n ? <><p className="er-q">💥 SPLAT! {out.n} beats for {out.w.n}.</p><div className="er-replay">{out.split.map((p: string, k: number) => <span key={k} style={{ animationDelay: k * .25 + 's' }}>[{p.toUpperCase()}]</span>)}<b>= SPLAT!</b></div><p className="er-small">English: <b>{out.w.parts.join(' · ')}</b> = {out.w.n} beat{out.w.n > 1 ? 's' : ''}. No extra vowel!</p></>
          : <><p className="er-q">💨 Fizzle… only {out.n} beat{out.n > 1 ? 's' : ''}.</p><p className="er-small">Say every beat: <b>{out.w.parts.join(' · ')}</b></p></>}
        <div className="er-row"><button className="er-btn" onClick={() => say(out.w.w)}>🔊 {out.w.w}</button><HelpMeButton word={out.w.w} hint={out.w.kind === 'red' ? 'ghost' : out.w.kind === 'green' ? 'cluster' : undefined} onDone={retry} /><button className="er-go" onClick={retry}>↺ Try again</button><button className="er-btn" onClick={skip}>Skip ➜</button></div>
      </div>}
    </div>
  );
}
export const ECHO_RUNNER_GAMES = { echorunner: EchoRunner };
