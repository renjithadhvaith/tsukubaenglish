// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this game file
/* Learning Hub · 🕵️ Slip Master (ES 5–6 and JHS 1–3). v18: 📘 This unit (UNIT_SLIPS tagged u:'g7/u5' + UNIT_TOPICS), 📝/🎯 test traps. Our in-app version of Renjith's Slip Master proofreading arcade
   (renjithadhvaith.github.io/slip-master) plus "Smart Slips": real mistakes clever students made, from his English folder.
   Modes: 🎯 Mixed (all topics up to this grade) · 💡 Smart Slips · 🔥 Tough Zone (hard + your misses) · ⭐ My Stars.
   Stars and misses are saved on this device (store 'slip.stars', 'slip.missed'). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { store } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { SLIPS, SMART_SLIPS, UNIT_SLIPS, TOPIC_JA } from '../data/slips';
import './slipmaster.css';

const ALL = [...UNIT_SLIPS, ...SMART_SLIPS, ...SLIPS];
const BYID: Record<string, any> = {}; ALL.forEach(q => { BYID[q.id] = q; });
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const unitNow = () => { try { return (window.location.hash.replace(/^#\/?/, '').split('/')[1]) || ''; } catch { return ''; } };
const gidNow = () => { try { return (window.location.hash.replace(/^#\/?/, '').split('/')[0]) || ''; } catch { return ''; } };
const getList = (k: string): string[] => { const v = store.get<string[]>(k, []); return Array.isArray(v) ? v : []; };
const PUNCT = /^[.,!?;:—]+$/;
const fixedSentence = (q: any) => { const t = q.t.slice(); if (q.k === 'fix') t[q.e] = q.a === '(remove)' ? '' : q.a; return t.filter((x: string) => x).join(' ').replace(/ ([.,!?;:])/g, '$1'); };
const plainSentence = (q: any) => q.t.join(' ').replace(/ ([.,!?;:])/g, '$1');
type Mode = 'unit' | 'mix' | 'smart' | 'tough' | 'stars' | 'missed';
/* older topics that belong to a unit's grammar (unit questions also carry u: 'g7/u5') */
const UNIT_TOPICS: Record<string, string[]> = {
  'g5/u1': ['I like + plural', 'I like + food'], 'g5/u2': ['Dates', 'A birthday'], 'g5/u3': ['Can + verb', 'Play / do'], 'g5/u6': ['Bread'], 'g5/u7': ['Want to + verb'], 'g5/u8': ['Smart / slim', 'Be + verb'],
  'g6/u1': ['My treasure', 'My favorite', 'Be + verb'], 'g6/u2': ['Days', 'Meals'], 'g6/u3': ['Enjoy + -ing', 'Last summer', 'Go + -ing'], 'g6/u4': ['Want to + verb'], 'g6/u5': ['It is from'], 'g6/u6': ['Sea', 'The Arctic', 'Fish', 'Plastic', 'Kinds (generic)'], 'g6/u7': ['Last summer', 'Enjoy + -ing', 'Plurals'], 'g6/u8': ['Want to + verb'],
  'g7/u0': ['Be + verb', 'Questions'], 'g7/u1': ['Be + verb', 'Questions'], 'g7/u2': ['Can + verb'], 'g7/u3': ['On foot', 'By bus', 'Articles'], 'g7/u4': ['Plurals', 'Much vs many', 'A pair of', 'Fish', 'Dozen'], 'g7/u6': ['Reflexive pronouns'], 'g7/u7': ['Now / -ing', 'Stative verbs'], 'g7/u8': ['Want to + verb', 'Verb + infinitive'], 'g7/u9': ['Did + verb', 'Last / next', 'Last summer'],
  'g8/u0': ['Did + verb', 'Last / next', 'Last summer'], 'g8/u2': ['Because / because of'], 'g8/u3': ['It is ~ for ~ to', 'Superlatives', 'Verb + infinitive', 'Would like'], 'g8/u4': ['Verb + gerund', 'Get used to', 'Enjoy + -ing'], 'g8/u6': ['Comparatives', 'Superlatives'],
  'g9/u2': ['Recently', 'While'], 'g9/u3': ['Want + person + to', 'It is ~ for ~ to', 'Together / with'], 'g9/u4': ['Indirect questions'], 'g9/u5': ['Who vs which', 'Who vs whom', "Whose vs who's"], 'g9/u6': ['If I were', 'I wish'],
};
const MODES: { id: Mode; emoji: string; name: string; ja: string; desc: string }[] = [
  { id: 'unit', emoji: '📘', name: 'This unit', ja: 'この単元', desc: 'Questions for this unit’s grammar.' },
  { id: 'mix', emoji: '🎯', name: 'Mixed', ja: 'ミックス', desc: 'All topics up to your grade.' },
  { id: 'smart', emoji: '💡', name: 'Smart Slips', ja: 'かしこいまちがい', desc: 'Real mistakes clever students made.' },
  { id: 'tough', emoji: '🔥', name: 'Tough Zone', ja: 'むずかしい問題', desc: 'Only hard ones + your past misses.' },
  { id: 'stars', emoji: '⭐', name: 'My Stars', ja: 'お気に入り', desc: 'Questions you starred.' },
];

function poolFor(mode: Mode, grade: number, topic: string): any[] {
  const g = grade >= 5 && grade <= 9 ? grade : 9; const stars = getList('slip.stars'); const missed = getList('slip.missed');
  const uk = 'g' + g + '/' + unitNow(); const ut = UNIT_TOPICS[uk] || [];
  let base = mode === 'unit' ? ALL.filter(q => q.u === uk || (!q.u && q.g <= g && ut.includes(q.tp))) : mode === 'stars' ? ALL.filter(q => stars.includes(q.id)) : mode === 'missed' ? ALL.filter(q => missed.includes(q.id)) : ALL.filter(q => q.g <= g);
  if (topic !== 'all' && mode !== 'unit') base = base.filter(q => q.tp === topic);
  if (mode === 'smart') base = base.filter(q => q.sm);
  if (mode === 'tough') base = base.filter(q => q.d >= 3 || missed.includes(q.id));
  return base;
}
function deckFrom(pool: any[], n: number, mode: Mode): any[] {
  const fix = shuffle(pool.filter(q => q.k === 'fix')); const judge = shuffle(pool.filter(q => q.k === 'judge'));
  const nj = mode === 'stars' || mode === 'missed' || mode === 'unit' ? judge.length : Math.min(judge.length, Math.round(n * 0.25));
  const out = [...judge.slice(0, nj), ...fix.slice(0, n - Math.min(nj, n))];
  if (out.length < n) out.push(...judge.slice(nj, nj + n - out.length));
  /* in Mixed, make sure a few Smart Slips show up */
  if (mode === 'mix') { const sm = shuffle(pool.filter(q => q.sm && !out.includes(q))).slice(0, 2); sm.forEach((q, i) => { if (out.length > 4) out[out.length - 1 - i] = q; }); }
  return shuffle(out).slice(0, n);
}

export function SlipMaster({ ctx }: { ctx: GameCtx }) {
  const grade = ctx.grade >= 5 && ctx.grade <= 9 ? ctx.grade : 9; const es = grade <= 6;
  const N = 10; const LIVES = 3; const TIME = ctx.relax ? 0 : ctx.tv ? 40 : 30;
  const [screen, setScreen] = useState<'menu' | 'play' | 'over'>('menu');
  const [mode, setMode] = useState<Mode>('mix'); const [topic, setTopic] = useState('all');
  const [deck, setDeck] = useState<any[]>([]); const [qi, setQi] = useState(0);
  const [lives, setLives] = useState(LIVES); const [score, setScore] = useState(0); const [streak, setStreak] = useState(0); const [bestStreak, setBestStreak] = useState(0);
  const [phase, setPhase] = useState<'find' | 'choose' | 'done'>('find'); const [tapBad, setTapBad] = useState(-1); const [chosen, setChosen] = useState(''); const [ok, setOk] = useState<boolean | null>(null); const [clean, setClean] = useState(true);
  const [right, setRight] = useState(0); const [answered, setAnswered] = useState(0); const [wrongTopics, setWrongTopics] = useState<Record<string, number>>({});
  const [stars, setStars] = useState<string[]>(() => getList('slip.stars')); const [left, setLeft] = useState(TIME); const [msg, setMsg] = useState('');
  const timer = useRef<any>(null); const phaseRef = useRef('find'); const qRef = useRef<any>(null);
  const q = deck[qi]; qRef.current = q; phaseRef.current = phase;
  const topics = useMemo(() => { const m: Record<string, number> = {}; ALL.filter(x => x.g <= grade).forEach(x => { m[x.tp] = (m[x.tp] || 0) + 1; }); return Object.keys(m).sort(); }, [grade]);
  const counts = useMemo(() => { const o: Record<string, number> = {}; MODES.forEach(m => { o[m.id] = poolFor(m.id, grade, topic).length; }); return o; }, [grade, topic, screen, stars]);
  const choices = useMemo(() => q && q.k === 'fix' ? shuffle(q.c) : [], [q]);
  const stopTimer = () => { if (timer.current) { clearInterval(timer.current); timer.current = null; } };
  useEffect(() => () => stopTimer(), []);
  useEffect(() => {
    stopTimer(); if (screen !== 'play' || !q || !TIME) return undefined;
    setLeft(TIME);
    timer.current = setInterval(() => setLeft(t => { if (t <= 1) { stopTimer(); setTimeout(() => timeUp(), 0); return 0; } return t - 1; }), 1000);
    return () => stopTimer();
  }, [qi, screen, deck]); // eslint-disable-line react-hooks/exhaustive-deps

  function start(m: Mode, tp = topic) {
    const pool = poolFor(m, grade, tp); if (!pool.length) return;
    sfx.good(); setMode(m); setDeck(deckFrom(pool, N, m)); setQi(0); setLives(LIVES); setScore(0); setStreak(0); setBestStreak(0); setRight(0); setAnswered(0); setWrongTopics({}); resetQ(); setScreen('play');
  }
  function resetQ() { setPhase('find'); setTapBad(-1); setChosen(''); setOk(null); setClean(true); setMsg(''); }
  function addMissed(id: string, add: boolean) { const m = getList('slip.missed'); const s = new Set(m); if (add) s.add(id); else s.delete(id); store.set('slip.missed', Array.from(s).slice(-200)); }
  function toggleStar(id: string) { const s = new Set(getList('slip.stars')); if (s.has(id)) s.delete(id); else s.add(id); const a = Array.from(s); store.set('slip.stars', a); setStars(a); }
  function loseLife(why: string) {
    sfx.bad(); setClean(false); setStreak(0); setMsg(why);
    setWrongTopics(w => ({ ...w, [q.tp]: (w[q.tp] || 0) + 1 })); addMissed(q.id, true);
    setLives(l => Math.max(0, l - 1));
  }
  function finishQ(good: boolean) {
    stopTimer(); setPhase('done'); setOk(good); setAnswered(a => a + 1);
    if (good) {
      const s2 = streak + 1; const bonus = clean ? 100 + s2 * 10 + (TIME ? left * 2 : 0) : 30;
      if (clean) { setRight(r => r + 1); setStreak(s2); setBestStreak(b => Math.max(b, s2)); addMissed(q.id, false); }
      setScore(x => x + bonus); sfx.good(); if (clean && s2 >= 3) sfx.win();
    }
    try { say(fixedSentence(q), 0.85); } catch { /* ignore */ }
  }
  function timeUp() { const ph = phaseRef.current, cq = qRef.current; if (ph === 'done' || !cq) return; loseLife('⏰ Time is up!'); if (cq.k === 'judge' || ph === 'choose') finishQ(false); else { setTapBad(-2); setPhase('choose'); } }
  function tapWord(i: number) {
    if (phase !== 'find' || !q) return;
    if (q.k === 'fix' && i === q.e) { sfx.pop(); setPhase('choose'); return; }
    setTapBad(i);
    if (q.k === 'judge') { loseLife('This sentence was already correct!'); finishQ(false); }
    else { loseLife('Not that word. The slip is shown in red.'); setPhase('choose'); }
  }
  function sayCorrect() {
    if (phase !== 'find' || !q) return;
    if (q.k === 'judge') { finishQ(true); }
    else { setTapBad(-2); loseLife('There IS a slip here (in red).'); setPhase('choose'); }
  }
  function pick(c: string) {
    if (phase !== 'choose' || !q) return; setChosen(c);
    if (c === q.a) finishQ(true); else { if (clean) loseLife('Not quite.'); else { sfx.bad(); setMsg('Not quite.'); } finishQ(false); }
  }
  function next() {
    stopTimer();
    if (lives <= 0 || qi + 1 >= deck.length) { setScreen('over'); const b = store.get<number>('slip.best', 0); if (score > b) store.set('slip.best', score); return; }
    setQi(qi + 1); resetQ();
  }
  useEffect(() => {
    if (screen !== 'play') return undefined;
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if (phase === 'done' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
      else if (phase === 'find' && e.key === '0') sayCorrect();
      else if (phase === 'choose') { const k = parseInt(e.key, 10); if (k >= 1 && k <= choices.length) pick(choices[k - 1]); }
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });

  /* ---------- menu ---------- */
  if (screen === 'menu') {
    const best = store.get<number>('slip.best', 0); const missedN = poolFor('missed', grade, topic).length;
    return (
      <div className="sm-wrap">
        <div className="sm-hero"><span className="sm-glass" aria-hidden="true">🕵️</span><div><h2>Slip Master</h2><p>Find the slip, fix it, keep your 3 hearts! <span lang="ja">まちがいを見つけて直そう！</span></p>{best > 0 && <p className="sm-best">🏆 Best: {best}</p>}</div></div>
        <div className={'sm-modes' + (counts.unit ? ' with-unit' : '')}>
          {MODES.map(m => (
            <button key={m.id} className={'sm-mode ' + m.id} onClick={() => start(m.id)} disabled={!counts[m.id]}>
              <span className="sm-memo" aria-hidden="true">{m.emoji}</span><b>{m.name}</b><span lang="ja" className="sm-mja">{m.ja}</span><span className="sm-mdesc">{m.desc}</span>
              <span className="sm-count">{counts[m.id] ? counts[m.id] + ' questions' : m.id === 'stars' ? 'Tap ☆ on a question to save it' : m.id === 'unit' ? 'Try Mixed for this unit' : 'none yet'}</span>
            </button>))}
        </div>
        <div className="u-row sm-tools">
          <label className="u-sel">Topic <select value={topic} onChange={e => setTopic(e.target.value)}><option value="all">All topics</option>{topics.map(t => <option key={t} value={t}>{t}{TOPIC_JA[t] ? ' · ' + TOPIC_JA[t] : ''}</option>)}</select></label>
          {missedN > 0 && <button className="u-btn" onClick={() => start('missed')}>🔁 Replay my {missedN} misses</button>}
        </div>
        <p className="u-small u-center">{es ? `Grade ${grade}: elementary questions (NH5–6).` : `Grade ${grade} plays everything up to NH${grade - 6}.`} {TIME ? `${TIME} seconds per question.` : 'Relax mode: no timer.'} <span lang="ja">「No slip」ボタン＝まちがいなし。</span></p>
      </div>
    );
  }

  /* ---------- game over ---------- */
  if (screen === 'over') {
    const wt = Object.keys(wrongTopics).sort((a, b) => wrongTopics[b] - wrongTopics[a]);
    return (
      <div className="sm-wrap">
        <div className="sm-over">
          <h2>{lives > 0 ? '🎉 Case closed!' : '💔 Out of hearts!'}</h2>
          <div className="sm-stats"><span>⭐ <b>{score}</b> points</span><span>✅ <b>{right}</b> / {answered} first try</span><span>🔥 best streak <b>{bestStreak}</b></span></div>
          {wt.length > 0 && <div><p className="u-center">Review these topics: <span lang="ja">ふくしゅうしよう</span></p><div className="la-chips sm-topics">{wt.map(t => <button key={t} className="u-chip" onClick={() => { setTopic(t); start('mix', t); }}>{t} ×{wrongTopics[t]}</button>)}</div></div>}
          <div className="u-row"><button className="u-btn" onClick={() => setScreen('menu')}>↩ Menu</button>{getList('slip.missed').length > 0 && <button className="u-btn" onClick={() => start('missed', 'all')}>🔁 Replay my misses</button>}<button className="u-btn u-main u-big-btn" onClick={() => ctx.finish(right, Math.max(1, answered), { title: 'Slip Master' })}>See my score ➜</button></div>
        </div>
      </div>
    );
  }

  /* ---------- play ---------- */
  if (!q) return <p className="u-msg">No questions here.</p>;
  const starred = stars.includes(q.id); const showSlip = phase !== 'find' && q.k === 'fix';
  return (
    <div className="sm-wrap">
      <div className="u-stats sm-hud">
        <span>{qi + 1} / {deck.length}</span><span className="sm-hearts" aria-label={lives + ' hearts'}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={i < lives ? '' : 'lost'}>❤️</i>)}</span>
        <span>⭐ {score}</span>{streak > 1 && <span className="sm-streak">🔥 {streak}</span>}
        {TIME > 0 && phase !== 'done' && <span className={'sm-time' + (left <= 5 ? ' low' : '')}>⏱ {left}</span>}
      </div>
      {TIME > 0 && phase !== 'done' && <div className="sm-bar"><i style={{ width: (left / TIME * 100) + '%' }} /></div>}
      <div className={'sm-card' + (q.sm ? ' smart' : '')}>
        <div className="sm-cardtop"><span className="sm-topic">{q.tp}{TOPIC_JA[q.tp] ? <small lang="ja"> {TOPIC_JA[q.tp]}</small> : null}</span><span className="sm-diff" aria-label={'Difficulty ' + q.d}>{'●'.repeat(q.d)}{'○'.repeat(3 - q.d)}</span>
          <button className={'sm-star' + (starred ? ' on' : '')} onClick={() => toggleStar(q.id)} aria-label={starred ? 'Unstar' : 'Star this question'} title="Star it to play later">{starred ? '★' : '☆'}</button></div>
        {q.sm && !q.u && <p className="sm-smartlab">💡 A smart student wrote: <span lang="ja">かしこい生徒の文</span></p>}
        {q.tr && <p className="sm-smartlab trap">📝 Test-style question <span lang="ja">テストによく出る</span></p>}
        <p className="sm-sent">
          {q.t.map((w: string, i: number) => {
            const slip = showSlip && i === q.e; const fixedNow = phase === 'done' && slip;
            return <button key={i} className={'sm-w' + (PUNCT.test(w) ? ' p' : '') + (slip ? (ok ? ' sm-fixw' : ' slip') : '') + (tapBad === i ? ' bad' : '')} onClick={() => tapWord(i)} disabled={phase !== 'find'}>
              {fixedNow && ok ? (q.a === '(remove)' ? <s>{w}</s> : <><s>{w}</s> <b>{q.a}</b></>) : w}</button>;
          })}
        </p>
        {phase === 'find' && <div className="sm-ask"><p>Tap the slip! <span lang="ja">まちがいの単語をタップ</span></p><button className="u-btn sm-noslip" onClick={sayCorrect}>✅ No slip here <span lang="ja">まちがいなし</span></button></div>}
        {phase === 'choose' && <div className="sm-choose"><p>Fix “<b>{q.t[q.e]}</b>” with: <span lang="ja">正しいのはどれ？</span></p>
          <div className="sm-choices">{choices.map((c: string, i: number) => <button key={c} className={'sm-ch' + (chosen === c ? (c === q.a ? ' good' : ' bad') : '')} onClick={() => pick(c)}><span className="sg-n" aria-hidden="true">{i + 1}</span>{c === '(remove)' ? '✂️ remove the word' : c}</button>)}</div></div>}
        {msg && phase !== 'done' && <p className="sm-msg">{msg}</p>}
      </div>
      {phase === 'done' && <div className={'sm-explain' + (ok ? ' ok' : ' no')}>
        <p className="sm-verdict">{ok ? (q.k === 'judge' ? '✅ Right, no slip here!' : clean ? '✅ Slip spotted!' : '👍 Fixed (no bonus)') : '❌ ' + (msg || 'Not this time.')}</p>
        <p className="sm-fixed">“{fixedSentence(q)}” <button className="u-btn sm-hear" onClick={() => say(fixedSentence(q), 0.8)}>🔊</button></p>
        {q.k === 'judge' && <p>✔️ This sentence was correct. {q.n}</p>}
        {q.k === 'fix' && q.x && <ul className="sm-why">{q.x.map((l: string, i: number) => <li key={i}>{l}</li>)}</ul>}
        {q.k === 'fix' && q.n && !q.sm && <p className="sm-note">📌 {q.n}</p>}
        {q.sm && <p className="sm-smart">💡 <b>{q.u ? 'Why it’s a smart mistake:' : 'Why it was smart:'}</b> {q.sm}</p>}
        {q.tr && <p className="sm-smart trap">🎯 <b>Test trap:</b> {q.tr}</p>}
        {q.ja && <p lang="ja" className="sm-ja">{q.ja}</p>}
        {q.src && <p className="sm-src">📁 From Renjith’s English folder: {q.src}</p>}
        <div className="u-row"><button className={'u-btn sm-starbtn' + (starred ? ' on' : '')} onClick={() => toggleStar(q.id)}>{starred ? '★ Starred' : '☆ Star it'}</button><button className="u-btn u-main u-big-btn" onClick={next}>{lives <= 0 ? 'Game over ➜' : qi + 1 >= deck.length ? 'See my score ➜' : 'Next ➜'}</button></div>
      </div>}
    </div>
  );
}

export function slipNeed(): string | null {
  return /^g[5-9]$/.test(gidNow()) ? null : 'Slip Master is for Grades 5–9. 5年生から中学3年生向けです。';
}
export const SLIP_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = { slips: SlipMaster };
