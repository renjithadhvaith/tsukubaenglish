// @ts-nocheck -- checked by onsetrime.test.ts; skip strict type rules like the other game files
/* 🚀 Onset & Rime Rockets (Sounds tab, every grade · 21 Nov 2026)
   A syllable = ONSET (the consonant or blend before the vowel: st- in "stop") + RIME (the vowel and what follows: -op).
   Spotting the rime chunk lets children read cat → hat → flat by swapping just the beginning sound, and makes
   spelling word families predictable. Three short stages, 10 points:
     1 ✂️ Split it     — see and hear a word, tap where the onset ends and the rime begins (unit words first)
     2 🚀 Rime rocket  — a rime stays; swap onsets to build real words (and spot the made-up ones)
     3 🏠 Family house — which picture belongs in this rime family?
   Grades 3–4: short families (-at, -ig, -op …, single-letter onsets) · 5–6: + blends and -ake, -ing, -all …
   7–9: + -ight, -ound, -eep, -ink … with longer blends (str-, spl-, thr-). */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Pic } from '../components/ui';
import './onsetrime.css';

type W = [string, string]; // word, picture ('' = no picture: the word is shown big)
export type Fam = { rime: string; lv: 1 | 2 | 3; words: W[]; fake: string[] };
/* real words only, kid-friendly. fake = onsets that make a made-up word with this rime (for the Rime rocket) */
export const FAMILIES: Fam[] = [
  { rime: 'at', lv: 1, words: [['cat', '🐱'], ['hat', '🎩'], ['bat', '🦇'], ['rat', '🐀'], ['mat', ''], ['flat', '']], fake: ['j', 'z', 'k', 'd'] },
  { rime: 'an', lv: 1, words: [['fan', '🪭'], ['pan', '🍳'], ['man', '👨'], ['can', '🥫'], ['van', '🚐'], ['ran', '']], fake: ['g', 'z', 'l', 'j'] },
  { rime: 'ig', lv: 1, words: [['pig', '🐷'], ['big', '🐘'], ['dig', '⛏️'], ['wig', ''], ['fig', '']], fake: ['t', 'h', 'k', 'l'] },
  { rime: 'op', lv: 1, words: [['mop', '🧹'], ['pop', '🍿'], ['hop', '🐸'], ['top', ''], ['stop', '🛑'], ['shop', '🛍️']], fake: ['g', 'n', 'k', 'v'] },
  { rime: 'en', lv: 1, words: [['ten', '🔟'], ['pen', '🖊️'], ['hen', '🐔'], ['men', '']], fake: ['l', 'v', 'j', 'r'] },
  { rime: 'ug', lv: 1, words: [['bug', '🐛'], ['hug', '🤗'], ['mug', '☕'], ['rug', ''], ['jug', '']], fake: ['k', 'z', 'y', 'w'] },
  { rime: 'et', lv: 1, words: [['net', '🥅'], ['wet', '💧'], ['pet', '🐶'], ['jet', '✈️'], ['vet', '']], fake: ['k', 'r', 'z', 'f'] },
  { rime: 'in', lv: 1, words: [['pin', '📌'], ['win', '🏆'], ['bin', '🗑️'], ['fin', ''], ['tin', '']], fake: ['m', 'z', 'r', 'l'] },
  { rime: 'ot', lv: 1, words: [['hot', '🔥'], ['pot', '🍲'], ['dot', '⚫'], ['not', '']], fake: ['k', 'v', 'z', 'f'] },
  { rime: 'un', lv: 1, words: [['sun', '☀️'], ['run', '🏃'], ['bun', '🍞'], ['fun', '🎉']], fake: ['m', 'k', 'v', 'z'] },
  { rime: 'ake', lv: 2, words: [['cake', '🎂'], ['lake', '🏞️'], ['snake', '🐍'], ['make', ''], ['bake', ''], ['shake', '🥤']], fake: ['g', 'z', 'n', 'p'] },
  { rime: 'ing', lv: 2, words: [['king', '👑'], ['ring', '💍'], ['sing', '🎤'], ['wing', '🪽'], ['swing', ''], ['spring', '🌸']], fake: ['m', 'v', 'g', 'j'] },
  { rime: 'all', lv: 2, words: [['ball', '⚽'], ['tall', '🦒'], ['wall', '🧱'], ['fall', '🍂'], ['small', '🐭'], ['call', '📞']], fake: ['n', 'j', 'v', 'z'] },
  { rime: 'ish', lv: 2, words: [['fish', '🐟'], ['dish', '🍽️'], ['wish', '🌠']], fake: ['k', 't', 'n', 'z'] },
  { rime: 'ock', lv: 2, words: [['clock', '🕐'], ['sock', '🧦'], ['rock', '🪨'], ['block', ''], ['lock', '🔒']], fake: ['g', 'v', 'z', 'j'] },
  { rime: 'ip', lv: 2, words: [['ship', '🚢'], ['chip', '🍟'], ['lip', '👄'], ['trip', ''], ['drip', '💧']], fake: ['g', 'm', 'j', 'f'] },
  { rime: 'ain', lv: 2, words: [['rain', '🌧️'], ['train', '🚆'], ['brain', '🧠'], ['main', '']], fake: ['b', 'k', 'z', 'y'] },
  { rime: 'ee', lv: 2, words: [['tree', '🌳'], ['bee', '🐝'], ['three', '3️⃣'], ['see', '👀'], ['free', '']], fake: ['m', 'j', 'k'] },
  { rime: 'ar', lv: 2, words: [['car', '🚗'], ['star', '⭐'], ['jar', '🫙'], ['far', '']], fake: ['v', 'n', 'l', 'z'] },
  { rime: 'ight', lv: 3, words: [['night', '🌙'], ['light', '💡'], ['right', '➡️'], ['bright', '☀️'], ['flight', '✈️'], ['tight', '']], fake: ['g', 'v', 'cr', 'z'] },
  { rime: 'ound', lv: 3, words: [['round', '⭕'], ['sound', '🔊'], ['ground', '🌍'], ['found', ''], ['pound', '']], fake: ['t', 'v', 'cl', 'z'] },
  { rime: 'eep', lv: 3, words: [['sheep', '🐑'], ['sleep', '😴'], ['jeep', '🚙'], ['deep', ''], ['sweep', '🧹'], ['keep', '']], fake: ['f', 'm', 'gr', 'z'] },
  { rime: 'ink', lv: 3, words: [['pink', '🩷'], ['drink', '🥤'], ['think', '🤔'], ['sink', '🚰'], ['wink', '😉']], fake: ['g', 'v', 'tr', 'z'] },
  { rime: 'ash', lv: 3, words: [['cash', '💵'], ['crash', '💥'], ['splash', '💦'], ['trash', '🗑️'], ['wash', '🧼']], fake: ['v', 'pl', 'z', 'j'] },
  { rime: 'ell', lv: 3, words: [['bell', '🔔'], ['shell', '🐚'], ['smell', '👃'], ['spell', '🔤'], ['well', '']], fake: ['g', 'v', 'k', 'pr'] },
  { rime: 'ore', lv: 3, words: [['store', '🏪'], ['score', '💯'], ['snore', '😴'], ['shore', '🏖️'], ['more', '']], fake: ['pl', 'z', 'j', 'fl'] },
  { rime: 'ing', lv: 3, words: [['string', '🧵'], ['spring', '🌸'], ['thing', ''], ['bring', ''], ['sting', '🐝']], fake: ['v', 'gl', 'j', 'sm'] },
];

const VOW = /[aeiou]/;
/** where the onset ends (spelling): the letters before the first vowel; y is a vowel unless it starts the word; qu- stays together.
    0 = no onset (egg, apple) or not a plain word */
export function onsetLen(word: string): number {
  const w = (word || '').toLowerCase();
  if (!/^[a-z]{2,}$/.test(w)) return 0;
  if (w.startsWith('qu')) return 2;
  for (let i = 0; i < w.length; i++) { const c = w[i]; if (VOW.test(c) || (c === 'y' && i > 0)) return i; }
  return 0;
}
export const levelFor = (grade: number): 1 | 2 | 3 => (grade <= 4 ? 1 : grade <= 6 ? 2 : 3);

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥぀-ヿ一-鿿]/.test(p);

type SplitQ = { w: string; p: string; cut: number; unit: boolean };
type BuildQ = { fam: Fam; tiles: { on: string; real: boolean; p: string }[] };
type FamQ = { fam: Fam; anchor: W; choices: { w: string; p: string; ok: boolean }[] };

/** one-syllable unit words with an onset, then the family bank (simple words first for younger grades) */
export function splitWords(pool: { w: string; p: string }[], grade: number, n = 4): SplitQ[] {
  const lv = levelFor(grade); const seen = new Set<string>(); const out: SplitQ[] = [];
  const ok = (w: string) => { const c = onsetLen(w); return c > 0 && c < w.length && w.length <= 7 && !seen.has(w.toLowerCase()); };
  const vowels = (w: string) => (w.toLowerCase().match(/[aeiouy]+/g) || []).length;
  for (const it of shuffle(pool)) {
    const w = (it.w || '').trim(); if (out.length >= Math.ceil(n / 2) || !ok(w)) continue;
    if (vowels(w) !== 1 && !/^[^aeiou]+[aeiou][^aeiou]+e$/i.test(w)) continue; /* one beat: cat, stop, cake (magic e) */
    seen.add(w.toLowerCase()); out.push({ w: w.toLowerCase(), p: isEmoji(it.p) ? it.p : '', cut: onsetLen(w), unit: true });
  }
  const bank = shuffle(FAMILIES.filter(f => f.lv <= lv)).sort((a, b) => b.lv - a.lv).flatMap(f => shuffle(f.words.filter(x => x[1])).slice(0, 1));
  for (const [w, p] of shuffle(bank)) { if (out.length >= n) break; if (!ok(w)) continue; seen.add(w); out.push({ w, p, cut: onsetLen(w), unit: false }); }
  return shuffle(out);
}
export function buildRounds(grade: number, n = 2): BuildQ[] {
  const lv = levelFor(grade);
  const fams = shuffle(FAMILIES.filter(f => f.lv === lv && f.words.length >= 4)).slice(0, n);
  return fams.map(fam => {
    const real = shuffle(fam.words).slice(0, 4).map(([w, p]) => ({ on: w.slice(0, w.length - fam.rime.length), real: true, p }));
    const fake = shuffle(fam.fake).slice(0, 2).map(on => ({ on, real: false, p: '' }));
    return { fam, tiles: shuffle([...real, ...fake]) };
  });
}
export function famRounds(grade: number, n = 4): FamQ[] {
  const lv = levelFor(grade);
  const all = FAMILIES.filter(f => f.lv <= lv);
  const seen = new Set<string>();
  const pickFrom = shuffle(all.filter(f => f.words.filter(x => x[1]).length >= 2)).filter(f => !seen.has(f.rime) && !!seen.add(f.rime)).slice(0, n);
  return pickFrom.map(fam => {
    const withPic = shuffle(fam.words.filter(x => x[1]));
    const anchor = withPic[0]; const right = withPic[1];
    const others = shuffle(all.filter(f => f.rime !== fam.rime && !f.rime.endsWith(fam.rime) && !fam.rime.endsWith(f.rime)))
      .map(f => shuffle(f.words.filter(x => x[1]))[0]).filter(Boolean).slice(0, 2);
    return { fam, anchor, choices: shuffle([{ w: right[0], p: right[1], ok: true }, ...others.map(([w, p]) => ({ w, p, ok: false }))]) };
  });
}

/** the word as two chips: onset (blue) + rime (orange) */
function Chunks({ w, cut, big }: { w: string; cut: number; big?: boolean }) {
  return <span className={'or-chunks' + (big ? ' big' : '')}><b className="or-on">{w.slice(0, cut)}</b><b className="or-ri">{w.slice(cut)}</b></span>;
}
const Picture = ({ w, p }: { w: string; p: string }) => (p ? <span className="or-pic"><Pic p={p} w={w} /></span> : <span className="or-pic or-noword" aria-hidden="true">🔤</span>);

export function OnsetRime({ ctx }: { ctx: GameCtx }) {
  const plan = useMemo(() => ({ split: splitWords(ctx.pool, ctx.grade, 4), build: buildRounds(ctx.grade, 2), fam: famRounds(ctx.grade, 4) }), [ctx]);
  const total = plan.split.length + plan.build.length * 2 + plan.fam.length;
  const [stage, setStage] = useState<'intro' | 'split' | 'build' | 'fam' | 'end'>('intro');
  const [i, setI] = useState(0); const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null); const [found, setFound] = useState<string[]>([]); const [miss, setMiss] = useState<string>('');
  const [msg, setMsg] = useState('');
  const timers = useRef<any[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };
  const next = (st: typeof stage, n: number) => { setPicked(null); setFound([]); setMiss(''); setMsg(''); if (n >= 0) setI(n); setStage(st); };
  /* a stage with no rounds left moves on (after render, never during it) */
  const empty = (stage === 'split' && !plan.split[i]) || (stage === 'build' && !plan.build[i]) || (stage === 'fam' && !plan.fam[i]);
  useEffect(() => { if (!empty) return; if (stage === 'split') next('build', 0); else if (stage === 'build') next('fam', 0); else next('end', -1); }, [empty, stage]); // eslint-disable-line react-hooks/exhaustive-deps
  if (empty) return null;

  /* ---------- intro ---------- */
  if (stage === 'intro') return (
    <div className="or-wrap">
      <div className="or-hero">
        <div className="or-rocket" aria-hidden="true">🚀</div>
        <p className="u-q">Every word has a <b className="or-on">beginning</b> and an <b className="or-ri">ending chunk</b>.</p>
        <p className="or-demo"><Chunks w="stop" cut={2} big /> <span className="or-eq">=</span> <span className="or-lab on">onset<small lang="ja">はじまりの音</small></span> <span className="or-eq">+</span> <span className="or-lab ri">rime<small lang="ja">母音からあと</small></span></p>
        <p className="u-small">Swap the onset, keep the rime: <b><span className="or-on-t">c</span>at → <span className="or-on-t">h</span>at → <span className="or-on-t">fl</span>at</b>. <span lang="ja">はじまりだけ変えると、新しい単語が読めるよ！</span></p>
        <ol className="or-steps"><li>✂️ Split it <span lang="ja">わけよう</span></li><li>🚀 Rime rocket <span lang="ja">つくろう</span></li><li>🏠 Family house <span lang="ja">なかまさがし</span></li></ol>
        <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => { sfx.good(); next('split', 0); /* 21 Nov: no word read here (it said "stop" before the first word) */ }}>🚀 Start</button></div>
      </div>
    </div>
  );

  /* ---------- end ---------- */
  if (stage === 'end') return (
    <div className="or-wrap"><div className="or-hero">
      <p className="u-q">🚀 {score} / {total}</p>
      <p>When you see a new word, find the <b className="or-ri">rime</b> you know, then add the <b className="or-on">onset</b>. <span lang="ja">知っている「うしろのかたまり」を見つけて、はじまりの音をつけよう。</span></p>
      <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => ctx.finish(score, total, { title: 'Onset & Rime Rockets' })}>See my score ➜</button></div>
    </div></div>
  );

  const bar = (label: string, ja: string, n: number, of: number) => (
    <div className="u-stats or-bar"><span>{label} <span lang="ja" className="u-small">{ja}</span></span><span>{n + 1} / {of}</span><span>⭐ {score}</span></div>
  );

  /* ---------- 1 ✂️ split ---------- */
  if (stage === 'split') {
    const q = plan.split[i];
    const tap = (k: number) => {
      if (picked !== null) return;
      setPicked(k); const ok = k === q.cut; if (q.unit) ctx.record(q.w, ok);
      if (ok) { sfx.good(); setScore(s => s + 1); setMsg('✅ ' + q.w.slice(0, q.cut) + ' + ' + q.w.slice(q.cut)); }
      else { sfx.bad(); setMsg('The onset is everything before the first vowel: ' + q.w.slice(0, q.cut) + ' + ' + q.w.slice(q.cut)); }
      say(q.w);
    };
    return (
      <div className="or-wrap">
        {bar('✂️ Split it', 'わけよう', i, plan.split.length)}
        <p className="u-q u-center">Where does the <b className="or-on">onset</b> end? Tap the gap. <span lang="ja" className="u-small">はじまりの音はどこまで？すき間をタップ。</span></p>
        <div className="or-card">
          <button type="button" className="or-hear" onClick={() => say(q.w)} aria-label={'Hear ' + q.w}><Picture w={q.w} p={q.p} /><span>🔊</span></button>
          {picked === null ? (
            <div className="or-letters" role="group" aria-label={'Split ' + q.w}>
              {q.w.split('').map((c, k) => (
                <span key={k} className="or-lt">
                  {k > 0 && <button type="button" className="or-gap" onClick={() => tap(k)} aria-label={'Cut after ' + q.w.slice(0, k)}>✂️</button>}
                  <b>{c}</b>
                </span>
              ))}
            </div>
          ) : <div className={'or-result ' + (picked === q.cut ? 'ok' : 'no')}><Chunks w={q.w} cut={q.cut} big /></div>}
        </div>
        <p className="u-center or-msg" aria-live="polite">{msg}</p>
        {picked !== null && <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => i + 1 < plan.split.length ? next('split', i + 1) : next('build', 0)}>Next ➜</button></div>}
      </div>
    );
  }

  /* ---------- 2 🚀 build ---------- */
  if (stage === 'build') {
    const q = plan.build[i];
    const need = Math.min(3, q.tiles.filter(t => t.real).length);
    const done = found.length >= need;
    const tap = (t: BuildQ['tiles'][number]) => {
      const w = t.on + q.fam.rime;
      if (done || found.includes(w)) return;
      if (t.real) {
        sfx.pop(); say(w); const f = [...found, w]; setFound(f); setMiss('');
        if (f.length >= need) { setScore(s => s + 2); sfx.win(); setMsg('🎉 The -' + q.fam.rime + ' family: ' + f.join(', ') + '!'); }
      } else { sfx.bad(); setMiss(w); setMsg('“' + w + '” is not a real word. Try another onset! 本当の単語じゃないよ。'); later(() => setMiss(''), 900); }
    };
    return (
      <div className="or-wrap">
        {bar('🚀 Rime rocket', 'つくろう', i, plan.build.length)}
        <p className="u-q u-center">Add an onset to <b className="or-ri">-{q.fam.rime}</b>. Make {need} real words! <span lang="ja" className="u-small">本当の単語を{need}つ作ろう。</span></p>
        <div className="or-launch">
          <div className="or-ship"><span className={'or-slot' + (miss ? ' shake' : '')}>{miss ? miss.slice(0, miss.length - q.fam.rime.length) : '?'}</span><b className="or-ri big">{q.fam.rime}</b><span className="or-flame" aria-hidden="true">🔥</span></div>
          <div className="or-tiles">
            {q.tiles.map((t, k) => { const w = t.on + q.fam.rime; const got = found.includes(w);
              return <button key={k} type="button" className={'or-tile' + (got ? ' got' : '')} onClick={() => tap(t)} disabled={done && !got}>{t.on}</button>; })}
          </div>
        </div>
        <div className="or-found">{found.map(w => { const x = q.fam.words.find(y => y[0] === w); return <span key={w} className="or-fw"><Picture w={w} p={x ? x[1] : ''} /><Chunks w={w} cut={w.length - q.fam.rime.length} /></span>; })}</div>
        <p className="u-center or-msg" aria-live="polite">{msg}</p>
        {done && <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => i + 1 < plan.build.length ? next('build', i + 1) : next('fam', 0)}>Next ➜</button></div>}
      </div>
    );
  }

  /* ---------- 3 🏠 family ---------- */
  const q = plan.fam[i];
  const tap = (k: number) => {
    if (picked !== null) return;
    const c = q.choices[k]; setPicked(k); say(c.w);
    if (c.ok) { sfx.good(); setScore(s => s + 1); setMsg('✅ ' + q.anchor[0] + ' and ' + c.w + ': both end in -' + q.fam.rime + '!'); }
    else { sfx.bad(); const r = q.choices.find(x => x.ok); setMsg('“' + c.w + '” ends differently. ' + (r ? r.w : '') + ' is in the -' + q.fam.rime + ' family.'); }
  };
  return (
    <div className="or-wrap">
      {bar('🏠 Family house', 'なかまさがし', i, plan.fam.length)}
      <p className="u-q u-center">Who lives in the <b className="or-ri">-{q.fam.rime}</b> house with <b>{q.anchor[0]}</b>? <span lang="ja" className="u-small">同じ「うしろのかたまり」はどれ？</span></p>
      <div className="or-house">
        <div className="or-roof" aria-hidden="true" />
        <button type="button" className="or-door" onClick={() => say(q.anchor[0])}><Picture w={q.anchor[0]} p={q.anchor[1]} /><Chunks w={q.anchor[0]} cut={q.anchor[0].length - q.fam.rime.length} /></button>
      </div>
      <div className="or-choices">
        {q.choices.map((c, k) => (
          <button key={k} type="button" className={'or-choice' + (picked === null ? '' : c.ok ? ' ok' : picked === k ? ' no' : ' dim')} onClick={() => tap(k)}>
            <Picture w={c.w} p={c.p} />
            {picked === null ? <b className="or-word">{c.w}</b> : <Chunks w={c.w} cut={onsetLen(c.w)} />}
          </button>
        ))}
      </div>
      <p className="u-center or-msg" aria-live="polite">{msg}</p>
      {picked !== null && <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => i + 1 < plan.fam.length ? next('fam', i + 1) : next('end', -1)}>{i + 1 < plan.fam.length ? 'Next ➜' : 'Finish 🏁'}</button></div>}
    </div>
  );
}
