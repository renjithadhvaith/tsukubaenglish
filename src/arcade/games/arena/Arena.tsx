// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this file
/* ⚔️ Tsunagi Arena (Dec 2026) — a two-player word battle for the classroom TV (or student vs computer).
   Inspired by classroom "word arena" games, but our own: our clay animal champions, unit words in all three picture
   modes, the Kokoro voice, and Tsunagi's rule that mistakes are never punished (a missed word just comes back later).
   Rules live in ./engine.ts; fighters + art paths in ./fighters.ts; look in ./arena.css. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from '../types';
import type { Item } from '../../lib/core';
import { Pic, useKey } from '../../components/ui';
import { say } from '../../lib/speech';
import { sfx } from '../../lib/sfx';
import { store } from '../../lib/core';
import { musicPlay, musicStop } from '../gamemusic';
import {
  MODES, LENGTHS, CHARGE_FULL, KEYS, SPECIAL_KEYS, availableModes, gapCandidates, makeQuestion, newDeck, drawTarget, missed,
  newSide, onCorrect, onWrong, onSpecial, canSpecial, cpuPlan, keyToAction,
} from './engine';
import type { Mode, Length, Question, Side, CpuLevel, Deck } from './engine';
import { FIGHTERS, artUrl, f3dUrl, cardUrl, ARENA_BG } from './fighters';
import type { Fighter } from './fighters';
import './arena.css';

type Opp = 'friend' | CpuLevel;
type Settings = { mode: Mode; length: Length; secs: number; opp: Opp; heal: boolean; choices: 2 | 4 };
type Fx = { id: number; kind: 'orb' | 'special' | 'num' | 'miss'; from: 0 | 1; text?: string };
const SKEY = 'arena.settings';
const TEAM = ['Red', 'Blue'];
/* fixed star field (no randomness on each render): x, y, r, opacity */
const AR_STARS = Array.from({ length: 70 }, (_, i) => [(i * 397) % 1600, (i * 131) % 300, 0.8 + (i % 3) * 0.7, 0.35 + (i % 4) * 0.15]);

/** A fighter picture: the Colab clay art if it is uploaded, otherwise the 3D emoji of the same animal. */
export function FighterImg({ f, className = '' }: { f: Fighter; className?: string }) {
  const [src, setSrc] = useState(artUrl(f));
  useEffect(() => setSrc(artUrl(f)), [f]);
  return <img className={'ar-fimg ' + className + (src === f3dUrl(f) ? ' is-emoji' : '')} src={src} alt={f.name + ' the ' + f.animal} draggable={false} onError={() => { if (src !== f3dUrl(f)) setSrc(f3dUrl(f)); }} />;
}

/** Select-screen card (with its painted background + name banner); falls back to the cut-out / emoji. */
function CardImg({ f }: { f: Fighter }) {
  const [bad, setBad] = useState(false);
  return bad ? <FighterImg f={f} /> : <img className="ar-card" src={cardUrl(f)} alt={f.name} draggable={false} onError={() => setBad(true)} />;
}

export function Arena({ ctx }: { ctx: GameCtx }) {
  const pool = ctx.pool;
  const modes = useMemo(() => availableModes(pool, ctx.sents), [pool, ctx.sents]);
  const gaps = useMemo(() => gapCandidates(pool, ctx.sents), [pool, ctx.sents]);
  const [set, setSet] = useState<Settings>(() => {
    const s = store.get<Partial<Settings>>(SKEY, {});
    return { mode: s.mode && modes.includes(s.mode) ? s.mode : (ctx.grade <= 4 ? 'listen' : 'pic2word'), length: s.length || 'standard', secs: s.secs ?? 10, opp: s.opp || 'friend', heal: !!s.heal, choices: s.choices === 4 ? 4 : 2 };
  });
  const save = (p: Partial<Settings>) => { const n = { ...set, ...p }; setSet(n); store.set(SKEY, n); };
  const [phase, setPhase] = useState<'setup' | 'pick' | 'count' | 'fight' | 'ko'>('setup');
  const [pick, setPick] = useState<[Fighter, Fighter]>([FIGHTERS[0], FIGHTERS[1]]);

  /* ── 🎵 the arena's own soundtrack: select theme → battle → final round (someone under 30% HP) → quiet at K.O. ── */
  const [musicOn, setMusicOn] = useState(() => store.get('gm.on', true));
  const [armed, setArmed] = useState(false); // tablets only allow sound after the first tap
  useEffect(() => { const arm = () => setArmed(true); window.addEventListener('pointerdown', arm, { once: true, capture: true }); return () => { window.removeEventListener('pointerdown', arm, true); musicStop(); }; }, []);

  /* ── match state ── */
  const [sides, setSides] = useState<[Side, Side]>([newSide(1000), newSide(1000)]);
  const [qs, setQs] = useState<[Question | null, Question | null]>([null, null]);
  const [frozen, setFrozen] = useState<[boolean, boolean]>([false, false]);
  const [done, setDone] = useState<[boolean, boolean]>([false, false]); // listen mode: answered this round
  const [anim, setAnim] = useState<[string, string]>(['', '']);
  const [fx, setFx] = useState<Fx[]>([]);
  const [count, setCount] = useState(3);
  const [shake, setShake] = useState(false);
  const [flashSide, setFlashSide] = useState<[string, string]>(['', '']);
  const [, tick] = useState(0);
  const [bgArt, setBgArt] = useState(false);
  useEffect(() => { if (typeof Image === 'undefined') return; const im = new Image(); im.onload = () => setBgArt(true); im.src = ARENA_BG; }, []);
  const decks = useRef<[Deck, Deck]>([newDeck(pool), newDeck(pool)]);
  const qStart = useRef<[number, number]>([0, 0]);
  const live = useRef({ sides, qs, frozen, done, phase });
  live.current = { sides, qs, frozen, done, phase };
  const fxId = useRef(1);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { const t = window.setTimeout(fn, ms); timers.current.push(t); return t; };
  useEffect(() => () => timers.current.forEach(t => clearTimeout(t)), []);
  const cpu = set.opp !== 'friend';
  const lowHp = sides.some(s => s.hp > 0 && s.hp < s.max * 0.3);
  const tune = phase === 'setup' || phase === 'pick' ? 'arenaMenu' : phase === 'ko' ? '' : lowHp ? 'arenaFinal' : 'arena';
  useEffect(() => {
    if (!armed || !musicOn || !tune || (typeof document !== 'undefined' && document.hidden)) { musicStop(); return; }
    musicPlay(tune, store.get('gm.vol', 0.5));
  }, [armed, musicOn, tune]);
  useEffect(() => { const vis = () => { if (document.hidden) musicStop(); else if (armed && musicOn && tune) musicPlay(tune, store.get('gm.vol', 0.5)); }; document.addEventListener('visibilitychange', vis); return () => document.removeEventListener('visibilitychange', vis); }, [armed, musicOn, tune]);
  const musicBtn = <button className="ar-music" aria-pressed={musicOn} aria-label={musicOn ? 'Music off' : 'Music on'} onClick={() => { const v = !musicOn; setMusicOn(v); store.set('gm.on', v); }}>{musicOn ? '🎵' : '🔇'}</button>;
  const listen = set.mode === 'listen';
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const addFx = (f: Omit<Fx, 'id'>, ms = 900) => { const id = fxId.current++; setFx(a => [...a, { ...f, id }]); later(() => setFx(a => a.filter(x => x.id !== id)), ms); };
  const pulse = (side: 0 | 1, cls: string, ms = 450) => { setAnim(a => { const b = a.slice() as [string, string]; b[side] = cls; return b; }); later(() => setAnim(a => { const b = a.slice() as [string, string]; if (b[side] === cls) b[side] = ''; return b; }), ms); };

  /* ── questions ── */
  const nextFor = (side: 0 | 1, avoid?: Item) => {
    const r = drawTarget(decks.current[side], pool, Math.random, avoid);
    decks.current[side] = r.deck;
    const q = makeQuestion(pool, set.mode, r.it, Math.random, gaps, set.choices);
    setQs(a => { const b = a.slice() as [Question | null, Question | null]; b[side] = q; return b; });
    qStart.current[side] = Date.now();
  };
  const nextRound = () => { // listen mode: same word for both, own choice order
    const r = drawTarget(decks.current[0], pool, Math.random, live.current.qs[0]?.target);
    decks.current[0] = r.deck;
    const a = makeQuestion(pool, 'listen', r.it, Math.random, undefined, set.choices), b = makeQuestion(pool, 'listen', r.it, Math.random, undefined, set.choices);
    setQs([a, b]); setDone([false, false]); qStart.current = [Date.now(), Date.now()];
    later(() => say(r.it.w), 250);
  };

  const start = () => {
    const max = LENGTHS[set.length];
    setSides([newSide(max), newSide(max)]); setFrozen([false, false]); setDone([false, false]); setFx([]);
    decks.current = [newDeck(pool), newDeck(pool)];
    setPhase('count'); setCount(3); sfx.tick();
    later(() => { setCount(2); sfx.tick(); }, 800); later(() => { setCount(1); sfx.tick(); }, 1600);
    later(() => {
      setCount(0); sfx.win(); say('Fight!'); setPhase('fight');
      if (listen) nextRound(); else { nextFor(0); nextFor(1); }
    }, 2400);
  };

  const ko = (winner: 0 | 1) => {
    setPhase('ko'); sfx.boom(); setShake(!reduce); later(() => setShake(false), 500);
    later(() => say('K.O.!'), 250);
    later(() => { sfx.win(); say(pick[winner].win); }, 1500);
  };

  const hit = (me: 0 | 1, special = false, bonus = 0) => {
    const them = (1 - me) as 0 | 1; const cur = live.current.sides;
    const r = special ? onSpecial(cur[me], cur[them]) : onCorrect(cur[me], cur[them], bonus);
    if (!r.dmg) return;
    const n = [cur[0], cur[1]] as [Side, Side]; n[me] = r.me; n[them] = r.them; setSides(n);
    pulse(me, special ? 'ar-cast' : 'ar-lunge', special ? 900 : 450);
    addFx({ kind: special ? 'special' : 'orb', from: me }, special ? 1100 : 700);
    later(() => {
      pulse(them, 'ar-hit', 420); addFx({ kind: 'num', from: me, text: '-' + r.dmg + (bonus ? ' ⚡' : '') }, 1000);
      special ? sfx.boom() : sfx.kick();
      setFlashSide(f => { const g = f.slice() as [string, string]; g[them] = 'ar-flash'; return g; });
      later(() => setFlashSide(['', '']), 260);
      if (special && !reduce) { setShake(true); later(() => setShake(false), 420); }
      if (r.them.hp <= 0) ko(me);
    }, special ? 520 : 320);
  };

  const answer = (side: 0 | 1, i: number) => {
    const L = live.current; const q = L.qs[side];
    if (L.phase !== 'fight' || !q || L.frozen[side] || (listen && L.done[side])) return;
    const human = !(cpu && side === 1);
    if (i === q.answer) {
      sfx.good(); if (human) ctx.record(q.target.w, true);
      const first = listen && !L.done[1 - side];
      hit(side, false, listen && first ? 50 : 0);
      if (listen) { const d = L.done.slice() as [boolean, boolean]; d[side] = true; setDone(d); if (d[0] && d[1]) later(nextRound, 900); }
      else later(() => nextFor(side, q.target), 380);
    } else {
      sfx.bad(); if (human) ctx.record(q.target.w, false);
      const cur = L.sides; const them = (1 - side) as 0 | 1;
      const r = onWrong(cur[side], cur[them], set.heal); const n = [cur[0], cur[1]] as [Side, Side]; n[side] = r.me; n[them] = r.them; setSides(n);
      decks.current[side] = missed(decks.current[side], q.target);
      addFx({ kind: 'miss', from: side, text: set.heal ? '+100 💚' : '' }, 700);
      const f = L.frozen.slice() as [boolean, boolean]; f[side] = true; setFrozen(f);
      later(() => setFrozen(ff => { const g = ff.slice() as [boolean, boolean]; g[side] = false; return g; }), 1000);
    }
  };
  const special = (side: 0 | 1) => { const L = live.current; if (L.phase === 'fight' && canSpecial(L.sides[side])) hit(side, true); };

  /* ── per-question timer ── */
  useEffect(() => {
    if (phase !== 'fight' || !set.secs) return;
    const t = window.setInterval(() => {
      tick(n => n + 1);
      const L = live.current; if (L.phase !== 'fight') return;
      const now = Date.now(); const limit = set.secs * 1000;
      if (listen) {
        if (L.qs[0] && now - qStart.current[0] > limit) {
          const n = [L.sides[0], L.sides[1]] as [Side, Side];
          ([0, 1] as const).forEach(s => { if (!L.done[s]) { n[s] = { ...n[s], streak: 0 }; } });
          setSides(n); decks.current[0] = missed(decks.current[0], L.qs[0].target); qStart.current = [now, now]; nextRound();
        }
      } else ([0, 1] as const).forEach(s => {
        const q = L.qs[s];
        if (q && now - qStart.current[s] > limit) {
          const n = [L.sides[0], L.sides[1]] as [Side, Side]; n[s] = { ...n[s], streak: 0 }; setSides(n);
          decks.current[s] = missed(decks.current[s], q.target); qStart.current[s] = now; nextFor(s, q.target);
        }
      });
    }, 200);
    return () => clearInterval(t);
  }, [phase, set.secs, listen]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── computer opponent ── */
  useEffect(() => {
    if (!cpu || phase !== 'fight' || !qs[1] || frozen[1] || (listen && done[1])) return;
    if (canSpecial(sides[1])) { const t = later(() => special(1), 700); return () => clearTimeout(t); }
    const plan = cpuPlan(set.opp as CpuLevel, qs[1]);
    const t = later(() => answer(1, plan.pick), plan.delay);
    return () => clearTimeout(t);
  }, [qs[1], frozen[1], done[1], phase, sides[1].charge]); // eslint-disable-line react-hooks/exhaustive-deps

  useKey(e => {
    if (phase !== 'fight') return;
    const a = keyToAction(e.key); if (!a) return;
    if (cpu && a.side === 1) return;
    e.preventDefault();
    if (a.special) special(a.side); else answer(a.side, a.choice!);
  }, [phase, qs, frozen, done, sides]);

  /* ── screens ── */
  if (pool.length < 4) return <div className="u-start"><p>Tsunagi Arena needs at least 4 words in this unit.</p></div>;

  if (phase === 'setup') return (
    <div className="ar-setup">
      <div className="ar-topright">{musicBtn}</div>
      <h2 className="ar-title">⚔️ Tsunagi Arena</h2>
      <p className="u-small">Two players, one screen. Answer YOUR questions as fast as you can. Right answers attack! 3 in a row = ⚡ Special. <span lang="ja">二人で対戦！自分の問題にどんどん答えよう。</span></p>
      <div className="ar-opts">
        <fieldset><legend>Question type</legend>{MODES.map(m => <button key={m.id} disabled={!modes.includes(m.id)} className={'u-chip' + (set.mode === m.id ? ' on' : '')} aria-pressed={set.mode === m.id} onClick={() => save({ mode: m.id })} title={!modes.includes(m.id) ? 'Not enough words or sentences in this unit' : m.ja}>{m.label}</button>)}</fieldset>
        <fieldset><legend>Choices</legend>{([2, 4] as const).map(n => <button key={n} className={'u-chip' + (set.choices === n ? ' on' : '')} aria-pressed={set.choices === n} onClick={() => save({ choices: n })}>{n === 2 ? '✌️ 2 (big & fast)' : '🔢 4 (harder)'}</button>)}</fieldset>
        <fieldset><legend>Match</legend>{(['short', 'standard', 'long'] as Length[]).map(l => <button key={l} className={'u-chip' + (set.length === l ? ' on' : '')} aria-pressed={set.length === l} onClick={() => save({ length: l })}>{l === 'short' ? '⚡ Short' : l === 'standard' ? '⚔️ Standard' : '🏆 Long'}</button>)}</fieldset>
        <fieldset><legend>Time per question</legend>{[5, 8, 10, 15, 0].map(s => <button key={s} className={'u-chip' + (set.secs === s ? ' on' : '')} aria-pressed={set.secs === s} onClick={() => save({ secs: s })}>{s ? s + ' s' : '∞'}</button>)}</fieldset>
        <fieldset><legend>Opponent</legend>{(['friend', 'easy', 'normal', 'hard'] as Opp[]).map(o => <button key={o} className={'u-chip' + (set.opp === o ? ' on' : '')} aria-pressed={set.opp === o} onClick={() => save({ opp: o })}>{o === 'friend' ? '🧑‍🤝‍🧑 Friend' : '🤖 ' + o[0].toUpperCase() + o.slice(1)}</button>)}</fieldset>
        <label className="u-sel ar-heal"><input type="checkbox" checked={set.heal} onChange={e => save({ heal: e.target.checked })} /> Drama rule: a wrong answer heals the other side (+100)</label>
      </div>
      <button className="u-btn u-main u-big-btn" onClick={() => setPhase('pick')}>Choose fighters ➜</button>
    </div>
  );

  if (phase === 'pick') return (
    <div className="ar-pick">
      {[0, 1].map(s => (
        <div key={s} className={'ar-pickside ar-s' + s}>
          <div className="ar-picktitle">{s === 1 && cpu ? '🤖 Computer' : 'Player ' + (s + 1)} · {TEAM[s]}</div>
          <div className="ar-hero"><FighterImg f={pick[s]} /><div><b>{pick[s].name}</b><span>⚡ {pick[s].move}</span></div></div>
          <div className="ar-grid">{FIGHTERS.map(f => <button key={f.id} className={'ar-chip' + (pick[s].id === f.id ? ' on' : '')} aria-pressed={pick[s].id === f.id} style={{ '--fc': f.color } as any} onClick={() => { const p = pick.slice() as [Fighter, Fighter]; p[s] = f; setPick(p); sfx.flip(); say(f.name + '!'); }}><CardImg f={f} /><span>{f.name}</span></button>)}</div>
        </div>
      ))}
      <div className="ar-pickbar"><button className="u-btn" onClick={() => setPhase('setup')}>← Back</button>{musicBtn}<button className="u-btn u-main u-big-btn" onClick={start}>FIGHT! ⚔️</button></div>
    </div>
  );

  const winner = sides[0].hp <= 0 ? 1 : sides[1].hp <= 0 ? 0 : -1;
  const timeLeft = (s: 0 | 1) => set.secs ? Math.max(0, 1 - (Date.now() - qStart.current[s]) / (set.secs * 1000)) : 1;
  const panel = (s: 0 | 1) => {
    const q = qs[s]; const isCpu = cpu && s === 1;
    const wordChoices = set.mode === 'pic2word' || set.mode === 'ja2en' || set.mode === 'gap' || (set.mode === 'listen' && ctx.choice === 'word');
    return (
      <div className={'ar-panel ar-s' + s + (frozen[s] ? ' frozen' : '') + (listen && done[s] ? ' waiting' : '')}>
        <div className="ar-phead"><span className="ar-tag">{isCpu ? '🤖' : 'P' + (s + 1)}</span><b>{pick[s].name}</b>
          <span className="ar-streak">{sides[s].streak >= 2 ? '🔥×' + sides[s].streak : ''}</span>
          {set.secs > 0 && phase === 'fight' && <span className="ar-timer"><i style={{ transform: `scaleX(${listen ? timeLeft(0) : timeLeft(s)})` }} /></span>}
        </div>
        <div className="ar-prompt" aria-live="polite">
          {!q || phase !== 'fight' ? <span className="ar-ready">{phase === 'ko' ? (winner === s ? '🏆 WIN!' : 'Good fight!') : 'Get ready…'}</span>
            : q.prompt.kind === 'audio' ? <button className="ar-listen" onClick={() => say(q.target.w)} aria-label="Hear the word again">🔊</button>
            : q.prompt.kind === 'pic' ? <span className="ar-ppic"><Pic p={q.target.p} w={q.target.w} /></span>
            : q.prompt.kind === 'ja' ? <span className="ar-pword" lang="ja">{q.prompt.text}</span>
            : q.prompt.kind === 'sentence' ? <span className="ar-psent">{q.prompt.text}</span>
            : <span className="ar-pword">{q.prompt.text}</span>}
        </div>
        <div className={'ar-choices n' + set.choices + (wordChoices ? ' words' : ' pics')}>
          {(q?.choices || Array.from({ length: set.choices }, () => null)).map((c, i) => (
            <button key={i} className="ar-choice" disabled={!c || phase !== 'fight' || isCpu} onClick={() => answer(s, i)} aria-label={c ? c.w : 'choice'}>
              <kbd>{KEYS[s][i] === ';' ? ';' : KEYS[s][i].toUpperCase()}</kbd>
              {c && (wordChoices ? <span className="ar-cw">{c.w}</span> : <Pic p={c.p} w={c.w} />)}
            </button>
          ))}
        </div>
        <button className={'ar-special' + (canSpecial(sides[s]) ? ' ready' : '')} disabled={!canSpecial(sides[s]) || isCpu || phase !== 'fight'} onClick={() => special(s)}>
          ⚡ {canSpecial(sides[s]) ? pick[s].move + ' (' + SPECIAL_KEYS[s].toUpperCase() + ')' : 'Special ' + '◆'.repeat(sides[s].charge) + '◇'.repeat(CHARGE_FULL - sides[s].charge)}
        </button>
      </div>
    );
  };

  return (
    <div className={'ar-root' + (shake ? ' ar-shake' : '') + (ctx.tv ? ' tv' : '')} style={{ '--c0': pick[0].color, '--c1': pick[1].color, '--g0': pick[0].glow, '--g1': pick[1].glow } as any}>
      <div className="ar-hud">
        {[0, 1].map(s => (
          <div key={s} className={'ar-hp ar-s' + s}>
            <span className="ar-face"><FighterImg f={pick[s]} /></span>
            <div className="ar-hpbox"><div className="ar-hpname"><b>{pick[s].name}</b><span>{sides[s].hp} / {sides[s].max}</span></div>
              <div className="ar-bar"><i className="ar-ghost" style={{ width: (100 * sides[s].hp / sides[s].max) + '%' }} /><i className="ar-fill" style={{ width: (100 * sides[s].hp / sides[s].max) + '%' }} /></div>
              <div className="ar-pips">{Array.from({ length: CHARGE_FULL }, (_, k) => <i key={k} className={k < sides[s].charge ? 'on' : ''} />)}</div>
            </div>
          </div>
        ))}
        <div className="ar-vs">VS</div>
        <div className="ar-hudmusic">{musicBtn}</div>
      </div>
      <div className={'ar-stage' + (bgArt ? ' has-art' : '')}>
        <svg className="ar-sky" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="arSkyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset=".6" stopColor="#2a1f5c" /><stop offset="1" stopColor="#5a3a7a" /></linearGradient>
            <radialGradient id="arMoonG"><stop offset="0" stopColor="#fffbe6" /><stop offset=".7" stopColor="#ffe08a" /><stop offset="1" stopColor="#e9b84a" /></radialGradient>
            <radialGradient id="arGlowG"><stop offset="0" stopColor="#ffe7a6" stopOpacity=".55" /><stop offset="1" stopColor="#ffe7a6" stopOpacity="0" /></radialGradient>
            <linearGradient id="arFloorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2c6e" /><stop offset="1" stopColor="#140f2e" /></linearGradient>
            <radialGradient id="arStageG"><stop offset="0" stopColor="#7d6bd6" /><stop offset=".7" stopColor="#3b2f7a" /><stop offset="1" stopColor="#231b4f" /></radialGradient>
          </defs>
          <rect width="1600" height="600" fill="url(#arSkyG)" />
          {AR_STARS.map((s, k) => <circle key={k} cx={s[0]} cy={s[1]} r={s[2]} fill="#fff" opacity={s[3]} className={k % 5 === 0 ? 'ar-twinkle' : ''} />)}
          <circle cx="800" cy="110" r="130" fill="url(#arGlowG)" /><circle cx="800" cy="110" r="46" fill="url(#arMoonG)" />
          <path d="M0 420 L330 300 L470 205 L560 262 L640 190 L760 290 L1000 360 L1300 330 L1600 400 L1600 600 L0 600Z" fill="#241d55" />
          <path d="M0 450 L260 380 L520 330 L800 372 L1080 340 L1360 380 L1600 430 L1600 600 L0 600Z" fill="#1b1645" />
          <path d="M60 300 Q800 360 1540 300" fill="none" stroke="#ffffff30" strokeWidth="2" />
          {[140, 330, 520, 1080, 1270, 1460].map((x, k) => { const y = 300 + 60 * Math.sin(Math.PI * (x - 60) / 1480) * 0.98; return <g key={x} className="ar-lantern" style={{ animationDelay: -k * 0.4 + 's' }}><line x1={x} y1={y - 26} x2={x} y2={y - 6} stroke="#ffffff55" /><rect x={x - 13} y={y - 6} width="26" height="34" rx="11" fill={k % 2 ? '#ff7a59' : '#ffc45e'} /><rect x={x - 13} y={y - 6} width="26" height="34" rx="11" fill="url(#arGlowG)" /></g>; })}
          <rect y="455" width="1600" height="145" fill="url(#arFloorG)" />
          <ellipse cx="800" cy="520" rx="640" ry="60" fill="url(#arStageG)" stroke="#a99cff66" strokeWidth="4" />
          <ellipse cx="800" cy="520" rx="520" ry="44" fill="none" stroke="#ffffff22" strokeWidth="2" strokeDasharray="14 12" />
        </svg>
        {[0, 1].map(s => <div key={s} className={'ar-fighter ar-s' + s + ' ' + anim[s] + ' ' + flashSide[s] + (phase === 'ko' && winner === s ? ' ar-winner' : '') + (phase === 'ko' && winner !== s && winner >= 0 ? ' ar-down' : '')}><FighterImg f={pick[s]} /><i className="ar-shadow" /></div>)}
        {fx.map(f => <i key={f.id} className={'ar-fx ar-fx-' + f.kind + ' from' + f.from}>{f.text || ''}</i>)}
        {phase === 'count' && <div className="ar-count" key={count}>{count || 'FIGHT!'}</div>}
        {phase === 'ko' && winner >= 0 && <div className="ar-ko"><b>K.O.!</b><span>{pick[winner].name} wins!</span>
          <div className="u-row"><button className="u-btn u-main" onClick={start}>Rematch</button><button className="u-btn" onClick={() => setPhase('pick')}>New fighters</button>
            <button className="u-btn" onClick={() => ctx.finish(cpu ? sides[0].right : 1, cpu ? Math.max(1, sides[0].right + sides[0].wrong) : 1, { title: pick[winner].name + ' wins! (' + TEAM[winner] + ')' })}>Finish</button></div></div>}
      </div>
      <div className="ar-panels">{panel(0)}{panel(1)}</div>
    </div>
  );
}
