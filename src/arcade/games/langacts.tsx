// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: genuine LANGUAGE ACTIVITIES (言語活動), built to the "Language Activities" brief.
   Every activity passes the three-criteria test: real purpose, information gap, genuine construction.
   All are shared-screen facilitators (one TV or one tablet), driven by the teacher or a student. */
import { CLAY, ClayImg } from './clayart';
import { HowTo, IMG } from './howto';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { KEY_SENTENCES, KEY_PAIRS } from '../data/keySentences';
import { useLocks } from '../lib/locks';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './activities.css';
import { VocabularyEmoji } from '../components/vocabemoji';

/* ---------- helpers ---------- */
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const uniq = <T,>(a: T[]) => Array.from(new Set(a));
const isJHS = (gid: string) => /^g[789]$/.test(gid || '');
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
function unitKey(ctx: GameCtx): string { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] === ctx.gid ? ctx.gid + '/' + p[1] : ''; } catch { return ''; } }
function keyLines(ctx: GameCtx) {
  const k = unitKey(ctx); const mix = /\/mix$/.test(k);
  const sents: string[] = mix ? Object.keys(KEY_SENTENCES).filter(x => x.startsWith(ctx.gid + '/')).flatMap(x => KEY_SENTENCES[x]) : KEY_SENTENCES[k] || [];
  const pairs: [string, string][] = mix ? Object.keys(KEY_PAIRS).filter(x => x.startsWith(ctx.gid + '/')).flatMap(x => KEY_PAIRS[x]) : KEY_PAIRS[k] || [];
  return { sents: uniq([...sents, ...ctx.sents]), pairs };
}
const words = (pool: Item[]) => pool.filter(p => /^[A-Za-z][A-Za-z ’'.-]{0,22}$/.test(p.w));
/* Dec 8 2026: words you can't count ("How many waters?", "I like dog.") */
export const UNCOUNTABLE = /^(rice|soup|juice|milk|tea|green tea|coffee|water|mineral water|soda|bread|curry|curry and rice|spaghetti|salad|steak|chocolate|ice cream|shaved ice|popcorn|pudding|fried chicken|fried noodles|ramen|soba|udon|sushi|tempura|natto|tofu|cheese|meat|fish|beef|pork|chicken|grilled eel|grilled fish|beef bowl|breakfast|lunch|dinner|money|paper|homework|music|art|math|science|English|Japanese|P\.E\.|rain|snow)$/i;
const plural1 = (w: string) => (/(s|sh|ch|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(sheep|deer|fish)$/.test(w) ? w : w + 's');
/** "I like ___." — dogs / apples, but soccer / music / curry / Mondays */
export const likeForm = (it: Item) => /animal|fruit|vegetable|bug|insect|sea|vehicle|instrument|stationery|things|toy|flower/i.test(it.group || '') && !UNCOUNTABLE.test(it.w) && !/\s/.test(it.w) ? plural1(it.w) : /^days?$/i.test(it.group || '') ? it.w + 's' : it.w;
function Pic({ p, w, big }: { p: string; w?: string; big?: boolean }) {
  if (!p) return null;
  if (p[0] === '#') return <span className="u-swatch" style={{ background: p, width: big ? '6rem' : '2rem', height: big ? '6rem' : '2rem' }} aria-hidden="true" />;
  return <VocabularyEmoji word={w} p={p} className={'la-pic' + (big ? ' big' : '') + (isEmoji(p) ? '' : ' txt')} />;
}

/* ---------- frames: "I can ___(verb) ___(adverb)." → parts + blanks with options ---------- */
const DEF: Record<string, string[]> = {
  adverb: ['well', 'fast', 'high', 'very well', 'a little'], time: ['6:00', '6:30', '7:00', '7:30', '8:00', '9:00', '10:00'],
  freq: ['always', 'usually', 'sometimes', 'never'], adj: ['fun', 'great', 'nice', 'exciting', 'delicious', 'beautiful'],
  day: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};
const GROUPS: [RegExp, RegExp][] = [
  [/adverb/i, /adverb|how often|size and speed/i], [/^verb|action/i, /verbs|action|fun and play|sports|past tense/i],
  [/adj|feel|how/i, /adjective|feeling|how was|taste|personality|size/i], [/day/i, /^days?$/i], [/weather/i, /weather/i],
  [/place|where/i, /town|school places|landmark|japan places|world|countr/i], [/food|eat/i, /food|fruit|dessert|sweets|meals|drinks|japanese food|ingredients/i],
];
function optionsFor(hint: string, ctx: GameCtx, before: string): string[] {
  const w = words(ctx.all.length ? ctx.all : ctx.pool);
  const h = (hint || '').toLowerCase();
  if (/time|at$/.test(h) || /\bat\s*$/.test(before) && !/look|arrive/.test(before)) { const t = w.filter(x => /^\d/.test(x.w)).map(x => x.w); return t.length >= 3 ? t : DEF.time; }
  if (/always|usually|often|freq/.test(h + before)) return DEF.freq;
  for (const [hr, gr] of GROUPS) if (hr.test(h)) { const o = w.filter(x => gr.test(x.group)).map(x => x.w); if (o.length >= 3) return uniq(o).slice(0, 16); if (DEF[h]) return DEF[h]; }
  if (DEF[h]) return DEF[h];
  const the = (x: Item) => (/^[A-Z]/.test(x.w) || /^(the|a|an) /.test(x.w) ? x.w : 'the ' + x.w);
  if (/\blike\s*$/i.test(before)) { const o = w.filter(x => !/verb|action|daily|routine|past|how often|expression|greeting|time/i.test(x.group) && !/\s/.test(x.w)).map(x => x.w); return uniq(o).slice(0, 16); }
  if (/\b(went to|go to|visit|want to go to)\s*$/i.test(before)) { const o = w.filter(x => /town|place|landmark|world|countr|school places|japan places/i.test(x.group)).map(the); if (o.length >= 3) return uniq(o).slice(0, 16); }
  // guess from the word before the blank
  if (/\b(can|can’t|let’s|let's|to|do|don’t|will|I)\s*$/i.test(before)) { const o = w.filter(x => /verb|action|fun|sports/i.test(x.group)).map(x => x.w); if (o.length >= 3) return uniq(o).slice(0, 16); }
  if (/\b(was|is|It’s|It's)\s*$/i.test(before)) { const o = w.filter(x => /adjective|feeling|how was|weather|taste/i.test(x.group)).map(x => x.w); if (o.length >= 3) return uniq(o).slice(0, 16); }
  return uniq(w.filter(x => !/expression|greeting/i.test(x.group)).map(x => x.w)).slice(0, 16);
}
type Frame = { text: string; parts: { t: string; blank?: boolean; opts?: string[] }[] };
function parseFrame(s: string, ctx: GameCtx): Frame | null {
  const parts: Frame['parts'] = []; let rest = s.replace(/great\/fun\/nice/, '___(adj)').replace(/usually\/sometimes/, '___(freq)'); let before = '';
  const re = /___(\(([^)]*)\))?/g; let m; let last = 0;
  while ((m = re.exec(rest))) { const t = rest.slice(last, m.index); if (t) parts.push({ t }); before += t; parts.push({ t: '___', blank: true, opts: optionsFor(m[2] || '', ctx, before) }); last = m.index + m[0].length; }
  if (!parts.some(p => p.blank)) return null; const tail = rest.slice(last); if (tail) parts.push({ t: tail });
  return { text: s, parts };
}
function framesOf(ctx: GameCtx): Frame[] {
  const { sents, pairs } = keyLines(ctx);
  return uniq([...sents, ...pairs.map(p => p[1])]).filter(s => s.includes('___') && !/\?$/.test(s.trim())).map(s => parseFrame(s, ctx)).filter(Boolean).filter(f => f.parts.every(p => !p.blank || p.opts.length >= 2)).slice(0, 10);
}
const fill = (f: Frame, pick: Record<number, string>) => f.parts.map((p, i) => (p.blank ? pick[i] || '___' : p.t)).join('').replace(/\s+([.!?,])/g, '$1');
function questionsOf(ctx: GameCtx): string[] {
  const { sents, pairs } = keyLines(ctx);
  const qs = uniq([...pairs.map(p => p[0]), ...sents].filter(s => /\?\s*$/.test(s)).map(s => s.replace(/___\([^)]*\)/g, '___')));
  return qs.length ? qs : ['What do you like?', 'Do you like ___?', 'How are you?'];
}

/* ---------- shared panels ---------- */
type Plan = { goals: string[]; tips: string[]; steps: [string, string, string][] };
export function Criteria({ purpose, gap, build }: { purpose: string; gap: string; build: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="la-crit">
      <button className="u-btn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕' : '✅'} Why this is a language activity (言語活動)</button>
      {open && <div className="la-critbox"><p>🎯 <b>Real purpose:</b> {purpose}</p><p>🙈 <b>Information gap:</b> {gap}</p><p>🧠 <b>Construction:</b> {build}</p></div>}
    </div>
  );
}
export function Plan({ plan, title }: { plan: Plan; title: string }) {
  const L = useLocks(); const [open, setOpen] = useState(false);
  if (!L.teacher) return null;
  return (
    <div className="act-plan">
      <button className="sg-helpbtn" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? '✕ Close the plan' : '👩‍🏫 Teacher plan: goals, tips, ALT & T1 steps'}</button>
      {open && <div className="act-planbox"><h3>{title}</h3>
        <div><h4>🎯 Goals</h4><ul>{plan.goals.map((g, i) => <li key={i}>{g}</li>)}</ul></div>
        <div><h4>💡 Tips</h4><ul>{plan.tips.map((g, i) => <li key={i}>{g}</li>)}</ul></div>
        <div><h4>👥 How the ALT and T1 run it</h4><ol>{plan.steps.map(([s, t, d], i) => <li key={i}><b>{s}</b> <span className="u-pill">{t}</span> {d}</li>)}</ol></div>
        <p className="u-small">Only the teacher sees this. One shared screen (TV or one tablet): devices do not connect to each other.</p></div>}
    </div>
  );
}
export function Dialogue({ lines }: { lines: [string, string][] }) {
  let a = 0; let b = 0;
  return (
    <div className="la-dlg" aria-label="Model dialogue">
      {lines.map(([who, t], i) => { const n = who === 'A' ? ++a : ++b; return <p key={i} className={'la-turn ' + who}><b>{who}{n}</b><span>{t}</span><button className="la-say" onClick={() => say(t.replace(/\(.*?\)/g, ''))} aria-label="Hear it">🔊</button></p>; })}
    </div>
  );
}
const REACT = ['Oh, nice!', 'Really?', 'Me too!', 'Cool!', 'Oh no!', 'That’s great!', 'I see.'];
function Reactions() { return <div className="la-chips">{REACT.map(r => <button key={r} className="u-chip" onClick={() => say(r)}>{r}</button>)}</div>; }
import { BEST } from './actfit';
function Best({ ctx, id }: { ctx: GameCtx; id: string }) { return (BEST[unitKey(ctx)] || []).includes(id) ? <p className="la-best">⭐ Recommended for this unit</p> : null; }

/* =====================================================================
   1. 🎁 Mystery Reveal: hidden value → guess from the visible set → react / decide
   ===================================================================== */
/** clay weather scenes (Google Flow) for the weather words */
const WX = new Set(['sunny', 'rainy', 'cloudy', 'snowy', 'windy']);
export function MysteryReveal({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => { const s = new Set<string>(); return ctx.pool.filter(i => { if (s.has(i.p)) return false; s.add(i.p); return true; }).slice(0, 16); }, [ctx]);
  const wItems = useMemo(() => items.filter(i => /weather/i.test(i.group)), [items]); const dItems = useMemo(() => items.filter(i => /^days?$/i.test(i.group)), [items]);
  const weather = wItems.length >= 3; const day = !weather && dItems.length >= 3; const hideFrom = weather ? wItems : day ? dItems : items;
  const q = weather ? 'How’s the weather?' : day ? 'What day is it?' : questionsOf(ctx).find(x => !x.includes('___')) || 'What’s this?';
  const [hid, setHid] = useState<Item | null>(null); const [shown, setShown] = useState(false); const [spin, setSpin] = useState(false); const [guess, setGuess] = useState<Record<string, number>>({}); const [n, setN] = useState(0);
  const fr = useMemo(() => framesOf(ctx), [ctx]);
  const go = () => { setShown(false); setGuess({}); setSpin(true); sfx.roll(1.1); setTimeout(() => { setHid(rand(hideFrom)); setSpin(false); }, 1100); };
  const reveal = () => { setShown(true); sfx.coin(); setN(x => x + 1); if (hid) say(weather ? `It’s ${hid.w}.` : day ? `It’s ${hid.w}.` : hid.w); };
  const next = weather ? ['Let’s play soccer!', 'Let’s play cards!', 'Let’s go swimming!', 'Let’s make a snowman!', 'Let’s play tag!'] : null;
  if (items.length < 3) return <p className="u-msg">This activity needs at least 3 different pictures.</p>;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Mystery Reveal" plan={{ goals: ['Students ask the unit question for a real reason: nobody knows the answer yet.', 'After the reveal, each student reacts or decides something with their own words.'], tips: ['Show all options first, so guesses are real reasoning, not random shouting.', 'For bare-fact grammar (day, weather) the construction is the reaction or the next step: “Oh, swimming day!”, “Let’s ___!”.', 'Let a student be the revealer after a few rounds.'], steps: [['Model', '2 min', 'ALT and T1 model the dialogue below with numbered turns.'], ['Hide', '1 min', 'Press Spin. Nobody knows the hidden card.'], ['Ask & guess', '3 min', 'The class asks the question. Students guess from the visible set; tap a card to count each guess.'], ['Reveal & react', '3 min', 'Reveal. Pairs react and say their next step / opinion.'], ['Repeat', '5 min', 'Students take turns as revealer.']] }} />
      <Best ctx={ctx} id="reveal" />
      <HowTo id="reveal" grade={ctx.grade} />
      <Criteria purpose={weather ? 'The weather decides which game we invite friends to play.' : 'Find the hidden card, then decide what to do or say about it.'} gap="Nobody can see the hidden card until it is revealed." build={weather ? 'Each student chooses which activity to invite with, and the partner accepts or declines.' : 'Each student reacts and gives their own opinion or next step.'} />
      <Dialogue lines={weather ? [['A', 'How’s the weather?'], ['B', 'It’s sunny.'], ['A', 'Let’s play soccer!'], ['B', 'Yes, let’s! / Sorry. (I don’t like soccer.)']] : day ? [['A', 'What day is it?'], ['B', 'It’s Monday.'], ['A', 'Oh, swimming day!'], ['B', 'I like Mondays!']] : [['A', q], ['B', 'Is it ___?'], ['A', 'Let’s see… (reveal!)'], ['B', 'Oh, ___! I like ___.']]} />
      <div className="la-stage">
        <p className="la-q">{q} <button className="u-btn" onClick={() => say(q)}>🔊</button></p>
        <div className={'la-box' + (spin ? ' spin' : '') + (shown ? ' open' : '')} aria-live="polite">{shown && hid ? <>{weather && WX.has(hid.w.toLowerCase()) ? <ClayImg className="rv-wx" src={IMG.weather(hid.w.toLowerCase())} e={hid.p} /> : <><ClayImg className="rv-burst" src={IMG.reveal('gift-open')} e="" /><Pic p={hid.p} w={hid.w} big /></>}<b>{hid.w}</b></> : <ClayImg className={'rv-gift' + (spin ? ' shake' : '')} src={IMG.reveal('gift-closed')} e={spin ? '🎲' : '❓'} />}</div>
        <div className="u-row">{!hid || shown ? <button className="u-btn u-main u-big-btn" onClick={go}>🎲 {hid ? 'New mystery' : 'Spin'}</button> : <button className="u-btn u-main u-big-btn" onClick={reveal}>🎁 Reveal!</button>}</div>
      </div>
      <h3 className="u-center">All the options: tap to count guesses</h3>
      <div className="la-grid">{hideFrom.map(it => <button key={it.w} className={'la-opt' + (shown && hid?.w === it.w ? ' hit' : '')} onClick={() => { if (!shown) { setGuess(g => ({ ...g, [it.w]: (g[it.w] || 0) + 1 })); sfx.tick(); } else say(it.w); }}>{weather && WX.has(it.w.toLowerCase()) ? <ClayImg className="la-pic rv-wxs" src={IMG.weather(it.w.toLowerCase())} e={it.p} /> : <Pic p={it.p} w={it.w} />}<span>{it.w}</span>{guess[it.w] ? <i>{guess[it.w]}</i> : null}</button>)}</div>
      {shown && hid && (
        <div className="la-layer">
          <h3>🧠 Now you: react and decide! 自分の言葉で！</h3>
          <Reactions />
          {next ? <><p className="u-muted">Invite a friend: (they answer “Yes, let’s!” or “Sorry.”)</p><div className="la-chips">{next.map(x => <button key={x} className="u-chip" onClick={() => say(x)}>{x}</button>)}</div><div className="la-chips"><button className="u-chip" onClick={() => say('Yes, let’s!')}>✅ Yes, let’s!</button><button className="u-chip" onClick={() => say('Sorry.')}>🙏 Sorry.</button></div></>
            : <div className="la-chips">{[`I like ${likeForm(hid)}.`, `I don’t like ${likeForm(hid)}.`, ...fr.slice(0, 2).map(f => f.text.replace(/___\([^)]*\)/g, '___'))].map(x => <button key={x} className="u-chip" onClick={() => say(x.replace('___', '…'))}>{x}</button>)}</div>}
        </div>
      )}
      <div className="u-row"><button className="u-btn" disabled={!n} onClick={() => ctx.finish(Math.min(n, 5), 5, { title: n + ' mysteries solved!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   2. 🧩 Secret Sentence: student builds a true sentence in secret; class asks to find it
   ===================================================================== */
export function SecretSentence({ ctx }: { ctx: GameCtx }) {
  const frames = useMemo(() => framesOf(ctx), [ctx]);
  const [fi, setFi] = useState(0); const [pick, setPick] = useState<Record<number, string>>({}); const [hidden, setHidden] = useState(false); const [crossed, setCrossed] = useState<Record<string, boolean>>({}); const [asks, setAsks] = useState(0); const [found, setFound] = useState(false); const [rounds, setRounds] = useState(0);
  const f = frames[fi];
  if (!f) return <p className="u-msg">This unit has no fill-in sentences (with ___) yet. Try Grade 6 Unit 2 or 3, or Grade 5 Unit 3.</p>;
  const blanks = f.parts.map((p, i) => (p.blank ? i : -1)).filter(i => i >= 0);
  const ready = blanks.every(i => pick[i]); const sent = fill(f, pick);
  const reset = (k = fi) => { setFi(k); setPick({}); setHidden(false); setCrossed({}); setAsks(0); setFound(false); };
  const qGuess = (o: string) => { const s = f.text.replace(/___\([^)]*\)/g, '___'); if (/^I can/.test(s)) return `Can you ${o}?`; if (/^I went/.test(s)) return `Did you go to ${o}?`; if (/^I (ate|played|enjoyed|saw)/.test(s)) return `Did you ${s.split(' ')[1].replace('ate', 'eat').replace('played', 'play').replace('enjoyed', 'enjoy').replace('saw', 'see')} ${o}?`; if (/^(always|usually|sometimes|never)$/.test(o)) return `Do you ${o} …?`; if (/^I like/.test(s)) return `Do you like ${o}?`; const wt = s.match(/^I want (to [a-z]+(?: to)?) ___/); if (wt) return `Do you want ${wt[1]} ${o}?`; if (/^I want ___/.test(s)) return `Do you want ${o}?`; return `Is it “${o}”?`; };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Secret Sentence" plan={{ goals: ['One student builds a TRUE sentence about themselves; classmates ask questions to discover it.', 'Many real questions with the unit pattern, each with a reason (to find the secret).'], tips: ['The builder must choose what is true for them. That is the construction.', 'Class closes eyes while the builder taps. Then press 🙈 Hide.', 'Count the questions: fewer questions = better detectives.', 'Pairs version: on paper, the partner asks; no cutting needed.'], steps: [['Model', '2 min', 'ALT builds a sentence secretly, T1 asks questions to find it.'], ['Build', '1 min', 'A student taps their true choices while the class closes eyes.'], ['Ask', '4 min', 'Classmates ask Yes/No questions. Tap an option to cross it out after a “No”.'], ['Reveal', '1 min', 'Reveal and the builder says the full sentence + one more detail.'], ['Rotate', '5 min', 'Next builder.']] }} />
      <HowTo id="builder" grade={ctx.grade} />
      <Best ctx={ctx} id="builder" />
      <Criteria purpose="The class wants to discover the builder’s secret sentence." gap="Only the builder knows the choices; the screen hides them." build="The builder picks what is true for them (their ability, routine, weekend…)." />
      <div className="la-chips">{frames.map((x, k) => <button key={k} className={'u-chip' + (k === fi ? ' on' : '')} onClick={() => reset(k)}>{x.text.replace(/___\([^)]*\)/g, '___')}</button>)}</div>
      <p className={'la-q' + (hidden && !found ? ' secret' : '')} aria-live="polite">{hidden && !found ? f.parts.map(p => (p.blank ? ' 🙈 ' : p.t)).join('') : sent}</p>
      {!hidden && (
        <div className="la-build">
          {blanks.map((bi, k) => <div key={bi} className="la-col"><b>Choice {k + 1}</b>{f.parts[bi].opts.map(o => <button key={o} className={'u-chip' + (pick[bi] === o ? ' on' : '')} onClick={() => setPick({ ...pick, [bi]: o })}>{o}</button>)}</div>)}
          <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!ready} onClick={() => { setHidden(true); sfx.flip(); }}>🙈 Hide it! Class, open your eyes.</button></div>
        </div>
      )}
      {hidden && !found && (
        <div className="la-build">
          <p className="u-center u-muted">Ask Yes/No questions! Tap an option to cross it out after “No”. 質問して当てよう！</p>
          {blanks.map((bi, k) => <div key={bi} className="la-col"><b>Choice {k + 1}</b>{f.parts[bi].opts.map(o => <button key={o} className={'u-chip' + (crossed[bi + o] ? ' crossed' : '')} onClick={() => { setCrossed({ ...crossed, [bi + o]: !crossed[bi + o] }); setAsks(a => a + 1); say(qGuess(o)); }} title={qGuess(o)}>{o}</button>)}</div>)}
          <p className="u-center">❓ Questions asked: <b>{asks}</b></p>
          <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => { setFound(true); setRounds(r => r + 1); sfx.win(); say(sent); }}>🎉 Found it! Reveal</button></div>
        </div>
      )}
      {found && <div className="la-layer"><h3>🧠 Builder: say it, and add one more thing!</h3><Dialogue lines={[['A', qGuess(pick[blanks[0]] || '')], ['B', 'Yes! ' + sent], ['A', 'Really? Me too! / Cool!'], ['B', '(one more detail) It’s fun. / I like it.']]} /><div className="u-row"><button className="u-btn u-main" onClick={() => reset()}>Next builder</button></div></div>}
      <div className="u-row"><button className="u-btn" disabled={!rounds} onClick={() => ctx.finish(Math.min(rounds, 5), 5, { title: rounds + ' secrets found!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   3. 📊 Class Spectrum: where does the class stand? (one shared screen)
   ===================================================================== */
const SCALES: Record<string, string[]> = { freq: ['Never', 'Sometimes', 'Usually', 'Always'], like: ['😍 Love it', '🙂 Like it', '😐 So-so', '🙅 Don’t like'], yn: ['Yes', 'No'], inv: ['✅ Yes, let’s!', '🙏 Sorry.'], can: ['Yes, I can.', 'A little.', 'No, I can’t.'] };
const SPEC_ENDS: Record<string, [[string, string], [string, string]]> = {
  freq: [['never', '🙅'], ['always', '⭐']],
  like: [['love', '😍'], ['no', '🙅']],
  yn: [['yes', '👍'], ['no', '🙅']],
  inv: [['yes', '✅'], ['sorry', '🙏']],
  can: [['can', '💪'], ['cant', '😅']],
};
export function ClassSpectrum({ ctx }: { ctx: GameCtx }) {
  const frames = useMemo(() => framesOf(ctx), [ctx]); const all = useMemo(() => words(ctx.pool), [ctx]);
  const key = unitKey(ctx);
  const auto = /g6\/u2/.test(key) || frames.some(f => /usually|always/.test(f.text)) ? 'freq' : /can/i.test(frames.map(f => f.text).join(' ')) ? 'can' : /g4\/u2/.test(key) ? 'inv' : 'like';
  const [scale, setScale] = useState(auto);
  /* Dec 8 2026: only topics that make a real sentence on this scale */
  const ACT = /action|fun and play|sports?$|daily|routine|activit/i;
  const fits = (k: string) => all.filter(i => k === 'like' || k === 'yn' ? !/greeting|expression|number|adverb|size|time/i.test(i.group) : ACT.test(i.group) && !/ing$/.test(i.w));
  const verb = (i: Item) => (/sports?$/i.test(i.group) ? 'play ' + i.w : i.w);
  const pool = useMemo(() => { const f = fits(scale); return (f.length >= 2 ? f : fits('like')).slice(0, 24).map(i => ({ ...i, w: scale === 'like' || scale === 'yn' ? likeForm(i) : verb(i) })); }, [scale, all]); // eslint-disable-line react-hooks/exhaustive-deps
  const [topic, setTopic] = useState(''); const topicNow = pool.some(p => p.w === topic) ? topic : pool[0]?.w || 'English'; const [counts, setCounts] = useState<number[]>([]); const [hist, setHist] = useState<string[]>([]);
  const S = SCALES[scale];
  const statement = scale === 'freq' ? `I ___ ${topicNow}.` : scale === 'can' ? `Can you ${topicNow}?` : scale === 'inv' ? `Let’s ${topicNow}!` : `Do you like ${topicNow}?`;
  const total = counts.reduce((a, b) => a + (b || 0), 0); const topI = counts.indexOf(Math.max(...S.map((_, i) => counts[i] || 0)));
  const summary = total ? (scale === 'freq' ? `Most of the class ${S[topI].toLowerCase()} ${topicNow}.` : `The most popular answer is “${S[topI]}” (${counts[topI] || 0} of ${total}).`) : '';
  const tap = (i: number) => { const c = S.map((_, k) => counts[k] || 0); c[i]++; setCounts(c); sfx.coin(); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Class Spectrum" plan={{ goals: ['Students give a true personal answer and the class finds out where it stands.', 'Then pairs ask “Why?” or a follow-up, so each answer leads to more talk.'], tips: ['One shared screen: students answer aloud or by standing in a line across the room (Never ↔ Always); one person taps.', 'After the count, find a partner from a different part of the spectrum and ask one follow-up question.', 'Do not force reasons on Grade 3–4: a reaction is enough.'], steps: [['Model', '2 min', 'ALT says the statement and their own true answer; T1 reacts.'], ['Stand', '2 min', 'Students stand on the spectrum line. One student taps the count.'], ['Read', '1 min', 'Read the result sentence together.'], ['Talk', '4 min', 'Pair up with someone from another place on the line: “Why?” / “Really? Me too!”']] }} />
      <Best ctx={ctx} id="spectrum" />
      <HowTo id="spectrum" grade={ctx.grade} />
      <Criteria purpose="Answer the real question: where does our class stand?" gap="Nobody knows each classmate’s true answer before the count." build="Every student gives their own true answer, and then a reason or reaction." />
      <div className="la-chips">{Object.keys(SCALES).map(k => <button key={k} className={'u-chip' + (k === scale ? ' on' : '')} onClick={() => { setScale(k); setCounts([]); }}>{SCALES[k].join(' / ')}</button>)}</div>
      <label className="u-sel">Topic <select value={topicNow} onChange={e => { if (total) setHist(h => [`${statement} → ${summary}`, ...h].slice(0, 4)); setTopic(e.target.value); setCounts([]); }}>{pool.map(p => <option key={p.w}>{p.w}</option>)}</select></label>
      <p className="la-q">{statement} <button className="u-btn" onClick={() => say(statement.replace('___', 'usually'))}>🔊</button></p>
      <div className="cs-spec-row">
        <ClayImg className="cs-end" src={IMG.spectrum(SPEC_ENDS[scale][0][0])} e={SPEC_ENDS[scale][0][1]} />
        <div className="la-spec">{S.map((s, i) => <button key={s} className="la-specbtn" onClick={() => tap(i)}><b>{s}</b><i style={{ height: (total ? ((counts[i] || 0) / total) * 100 : 0) + '%' }} /><span>{counts[i] || 0}</span></button>)}</div>
        <ClayImg className="cs-end" src={IMG.spectrum(SPEC_ENDS[scale][1][0])} e={SPEC_ENDS[scale][1][1]} />
      </div>
      {total > 0 && <div className="la-layer"><p className="act-report">{summary}</p><p>🗣️ Find someone from a different place on the line and ask: <b>“Why?”</b> / <b>“Really? Me too!”</b></p><div className="u-row"><button className="u-btn" onClick={() => say(summary)}>🔊 Read it</button><button className="u-btn" onClick={() => setCounts([])}>Reset</button></div></div>}
      {hist.length > 0 && <ul className="u-small">{hist.map((h, i) => <li key={i}>{h}</li>)}</ul>}
      <div className="u-row"><button className="u-btn" disabled={!total} onClick={() => ctx.finish(Math.min(total, 6), 6, { title: total + ' answers counted!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   4. ⏱️ Speed Talk: timed interview facilitator + Switch partners!
   ===================================================================== */
export function SpeedTalk({ ctx }: { ctx: GameCtx }) {
  const qs = useMemo(() => questionsOf(ctx), [ctx]);
  const [secs, setSecs] = useState(ctx.grade <= 4 ? 45 : 60); const [cur, setCur] = useState(-1); const [left, setLeft] = useState(0); const [run, setRun] = useState(false); const [sw, setSw] = useState(false); const [rounds, setRounds] = useState(0);
  const t = useRef<any>(null);
  useEffect(() => () => clearInterval(t.current), []);
  const start = () => {
    const nx = qs.length > 1 ? shuffle(qs.map((_, i) => i).filter(i => i !== cur))[0] : 0; setCur(nx); setLeft(secs); setRun(true); setSw(false); say(qs[nx].replace(/\s*___\s*/g, '… '));
    clearInterval(t.current); t.current = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t.current); setRun(false); setSw(true); setRounds(r => r + 1); sfx.boom(); say('Switch partners!'); return 0; } if (l <= 4) sfx.tick(); return l - 1; }), 1000);
  };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Speed Talk" plan={{ goals: ['Real back-and-forth with many partners: each partner has different answers.', 'Students ask, answer and add one follow-up before time runs out.'], tips: ['Janken rule: only the winner asks; the loser immediately finds a new partner, so nobody waits.', 'Even losers move on and get the next turn: no child is idle.', 'Blanks (___) = the asker chooses their own word.', 'Keep the full question bank visible so students can prepare.'], steps: [['Model', '2 min', 'ALT and T1 model one exchange with a follow-up (A1 → B1 → A2 → B2).'], ['Talk', '45–60 s', 'Press Start. Pairs talk.'], ['Switch!', '10 s', 'New partner. Press Start for a new question.'], ['Repeat', '6–8 min', '5–6 rounds.'], ['Report', '3 min', 'Volunteers report one thing they learned: “Ken can swim.”']] }} />
      <HowTo id="speedtalk" grade={ctx.grade} />
      <Best ctx={ctx} id="speedtalk" />
      <Criteria purpose="Find out about as many classmates as you can." gap="Each new partner has answers you don’t know yet." build="Answers come from each student’s own life; the asker chooses words for the blanks." />
      <Dialogue lines={[['A', qs[Math.max(0, cur)] ? qs[Math.max(0, cur)].replace(/___/g, '(your choice)') : 'What do you like?'], ['B', '(true answer)'], ['A', 'Really? Me too! / Why?'], ['B', '(one more detail)']]} />
      <div className={'la-timer' + (sw ? ' switch' : '')} aria-live="polite">{sw ? '🔄 Switch partners!' : cur < 0 ? '⏱️ Ready?' : <><span className="la-big">{qs[cur]}</span><b>{left}s</b></>}</div>
      <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={run} onClick={start}>{cur < 0 ? '▶ Start' : '▶ Next question'}</button><label className="u-sel">Time <select value={secs} onChange={e => setSecs(+e.target.value)}>{[30, 45, 60, 90].map(s => <option key={s} value={s}>{s}s</option>)}</select></label></div>
      <ol className="la-bank">{qs.map((q, i) => <li key={i} className={i === cur ? 'on' : ''}>{q}</li>)}</ol>
      <div className="u-row"><button className="u-btn" disabled={!rounds} onClick={() => ctx.finish(Math.min(rounds, 5), 5, { title: rounds + ' partners!' })}>Finish</button></div>
    </div>
  );
}

const COUNT_BANK: Item[] = [['apple', '🍎'], ['ball', '⚽'], ['cat', '🐱'], ['star', '⭐'], ['pencil', '✏️'], ['dog', '🐶'], ['flower', '🌸'], ['egg', '🥚'], ['cookie', '🍪'], ['banana', '🍌']].map(([w, p]) => ({ w, p, j: '', group: 'Things' }));
/* =====================================================================
   5. ⚡ Flash Count: brief flash → "How many?" from memory → decision: enough?
   ===================================================================== */
export function FlashCount({ ctx }: { ctx: GameCtx }) {
  const things = useMemo(() => { const t = ctx.pool.filter(i => isEmoji(i.p) && /^[a-z][a-z ]+$/i.test(i.w) && !/number|greeting|expression|feeling|color|weather|day|action|sport|place|town/i.test(i.group) && !UNCOUNTABLE.test(i.w)).slice(0, 20); return t.length >= 2 ? t : COUNT_BANK; }, [ctx]);
  const max = ctx.grade <= 3 ? 12 : 20;
  const [it, setIt] = useState<Item | null>(null); const [n, setN] = useState(0); const [phase, setPhase] = useState<'ready' | 'flash' | 'answer' | 'count' | 'decide'>('ready'); const [ans, setAns] = useState<number[]>([0, 0]); const [score, setScore] = useState([0, 0]); const [k, setK] = useState(-1); const [need, setNeed] = useState(0); const [rounds, setRounds] = useState(0);
  const timers = useRef<any[]>([]); useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (f: () => void, ms: number) => timers.current.push(setTimeout(f, ms));
  const plural = (w: string, c: number) => (c === 1 ? w : /(s|sh|ch|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /fish|sheep/.test(w) ? w : w + 's');
  const go = () => { const x = rand(things); const c = 3 + Math.floor(Math.random() * (max - 2)); setIt(x); setN(c); setAns([0, 0]); setK(-1); setNeed(Math.max(2, c + (Math.random() < 0.5 ? -2 : 2))); setPhase('flash'); sfx.whoosh(); later(() => setPhase('answer'), ctx.relax ? 3500 : 2000); };
  const count = () => { setPhase('count'); let i = 0; const step = () => { setK(i); say(String(i + 1), 1); i++; if (i < n) later(step, 650); else later(() => { const ok = [0, 1].map(t => ans[t] === n); setScore(s => s.map((v, t) => v + (ok[t] ? 1 : 0))); if (ok.some(Boolean)) sfx.win(); setPhase('decide'); setRounds(r => r + 1); }, 700); }; later(step, 300); };
  const pos = useMemo(() => Array.from({ length: n }, (_, i) => ({ x: 6 + ((i * 37) % 88) + Math.random() * 4, y: 8 + ((i * 53) % 80) + Math.random() * 4 })), [n, it]); // eslint-disable-line react-hooks/exhaustive-deps
  if (things.length < 1) return <p className="u-msg">This activity needs picture words (food, animals, things). Try Grade 3 Unit 3, or “All words”.</p>;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Flash Count" plan={{ goals: ['Teams answer “How many ~?” from memory to win a point.', 'Then decide together: is it enough? (the attached layer for a bare-fact answer)'], tips: ['The numbers have one right answer, so the construction lives in the decision and the reaction.', 'Teams talk in English: “I think ten.” “No, twelve!”', 'Relax mode (🐢) shows the picture longer.'], steps: [['Model', '1 min', 'ALT: “How many apples?” T1: “I think seven.”'], ['Flash', '2 s', 'Everybody watches. Then it hides.'], ['Answer', '30 s', 'Each team agrees on a number. Tap it for Team A and Team B.'], ['Count', '20 s', '“Let’s count together!” One, two, three…'], ['Decide', '1 min', 'We need __ for the party. Enough or not enough? Why?']] }} />
      <Best ctx={ctx} id="flashcount" />
      <HowTo id="flashcount" grade={ctx.grade} />
      <Criteria purpose="Win the point, then decide if there is enough for the party." gap="The picture flashes and hides: nobody can check it again." build="Teams agree on their own number and decide “enough / not enough” with a reason." />
      <div className="la-score"><span>🔴 Team A: {score[0]}</span><span>🔵 Team B: {score[1]}</span></div>
      <div className={'la-flash fc-picnic ' + phase} style={{ backgroundImage: `radial-gradient(ellipse at center, rgba(255,255,255,.55) 0%, rgba(255,255,255,.35) 60%, rgba(255,255,255,.1) 100%), url("${CLAY}picnic.webp")` }}>
        {(phase === 'flash' || phase === 'count' || phase === 'decide') && it ? pos.map((p, i) => <VocabularyEmoji key={i} word={it.w} p={it.p} className={'la-fl' + (phase === 'count' && i <= k ? ' c' : '')} style={{ left: p.x + '%', top: p.y + '%' }} />) : <span className="la-qm">{phase === 'answer' ? '🙈' : '⚡'}</span>}
      </div>
      {phase === 'ready' && <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={go}>⚡ Flash!</button></div>}
      {phase === 'answer' && it && (
        <div className="la-layer"><p className="la-q">How many {plural(it.w, 2)}? <button className="u-btn" onClick={() => say(`How many ${plural(it.w, 2)}?`)}>🔊</button></p>
          {[0, 1].map(t => <div key={t} className="la-keys"><b>{t ? '🔵 B' : '🔴 A'}</b>{Array.from({ length: max }, (_, i) => i + 1).map(v => <button key={v} className={'u-chip' + (ans[t] === v ? ' on' : '')} onClick={() => setAns(a => a.map((x, j) => (j === t ? v : x)))}>{v}</button>)}</div>)}
          <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!ans[0] && !ans[1]} onClick={count}>🔢 Let’s count together!</button></div></div>
      )}
      {phase === 'decide' && it && (
        <div className="la-layer"><p className="act-report">{n} {plural(it.w, n)}! {ans.map((a, t) => (a === n ? (t ? '🔵 B got it! ' : '🔴 A got it! ') : '')).join('')}</p>
          <p className="la-q">We need {need} {plural(it.w, need)} for the party. Enough?</p>{ctx.grade <= 4 && <p className="u-center u-small" lang="ja">パーティーに {need} こいるよ。たりるかな？</p>}
          <div className="la-chips"><button className="u-chip" onClick={() => say(n >= need ? 'Yes! It’s enough!' : 'Oh no! Not enough!')}>✅ Enough!</button><button className="u-chip" onClick={() => say(n >= need ? 'Yes! It’s enough!' : 'Oh no! Not enough!')}>❌ Not enough!</button></div>
          <p className="u-small">Answer: {n >= need ? `Enough! (${n} is more than ${need})` : `Not enough! We need ${need - n} more.`} Then react: “Hooray!” / “Let’s buy more!”</p>
          <div className="u-row"><button className="u-btn u-main" onClick={go}>⚡ Next flash</button></div></div>
      )}
      <div className="u-row"><button className="u-btn" disabled={!rounds} onClick={() => ctx.finish(Math.max(score[0], score[1]), Math.max(1, rounds), { title: score[0] === score[1] ? 'It’s a tie!' : score[0] > score[1] ? 'Team A wins!' : 'Team B wins!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   6. 🔢 Secret Number: hide a number → higher / lower → personal meaning
   ===================================================================== */
/** 1st, 2nd, 3rd, 4th … 11th, 12th, 13th … 21st, 22nd */
export const ordinal = (n: number) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export function SecretNumber({ ctx }: { ctx: GameCtx }) {
  const max = ctx.grade <= 4 ? 20 : 100;
  const [secret, setSecret] = useState(0); const [typing, setTyping] = useState(''); const [hist, setHist] = useState<{ g: number; r: string }[]>([]); const [guess, setGuess] = useState(''); const [won, setWon] = useState(false); const [rounds, setRounds] = useState(0);
  const hint = (g: number) => (g < secret ? 'Higher!' : g > secret ? 'Lower!' : 'Yes! That’s right!');
  const tryG = () => { const g = parseInt(guess, 10); if (!g) return; const r = hint(g); setHist(h => [{ g, r }, ...h]); setGuess(''); say(`${g}? ${r}`); if (g === secret) { setWon(true); setRounds(x => x + 1); sfx.win(); } else sfx.tick(); };
  const reset = () => { setSecret(0); setTyping(''); setHist([]); setWon(false); setGuess(''); };
  const pad = (val: string, set: (v: string) => void) => <div className="la-pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => <button key={d} className="u-chip" onClick={() => { const v = (val + d).replace(/^0+/, ''); if (+v <= max) set(v); }}>{d}</button>)}<button className="u-chip" onClick={() => set(val.slice(0, -1))}>⌫</button></div>;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Secret Number" plan={{ goals: ['Guess a classmate’s secret number with English numbers and “Higher / Lower”.', 'The winner of the guess hears WHY the number matters: personal meaning is the construction.'], tips: ['The chooser should pick a number with a meaning: birthday, family, lucky number, shirt number.', 'Grade 3–4: 1–20. Grade 5+: 1–100.', 'Let the chooser say “Higher!” / “Lower!” themselves; the screen just checks.'], steps: [['Model', '2 min', 'ALT picks a secret number; class guesses; ALT explains why it is special.'], ['Choose', '30 s', 'A student taps their secret while the class closes eyes.'], ['Guess', '3 min', 'Classmates ask “Is it 12?” and hear Higher/Lower.'], ['Why?', '1 min', 'The chooser says: “My lucky number is 7, because…”'], ['Rotate', '5 min', 'Next chooser.']] }} />
      <Best ctx={ctx} id="secretnum" />
      <HowTo id="secretnum" grade={ctx.grade} />
      <Criteria purpose="Find the secret number, and learn something personal about the chooser." gap="Only the chooser knows the number." build="The chooser explains why the number is special to them." />
      <Dialogue lines={[['A', 'Is it twelve?'], ['B', 'No. Higher!'], ['A', 'Is it fifteen?'], ['B', 'Yes! My lucky number is fifteen.'], ['A', 'Why?'], ['B', 'My birthday is May 15th!']]} />
      {!secret ? (
        <div className="la-layer"><h3>🙈 Chooser: everyone else, close your eyes! Pick a number (1–{max}).</h3><p className="la-q">{typing ? '●'.repeat(typing.length) : '…'}</p>
          <div className="sn-stage"><ClayImg className="sn-art" src={IMG.secretnum('secret')} e="🙈" />{pad(typing, setTyping)}</div>
          <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!typing} onClick={() => { setSecret(+typing); setTyping(''); sfx.flip(); }}>🔒 Lock my secret</button></div></div>
      ) : !won ? (
        <div className="la-layer"><h3>❓ Is it …? (1–{max})</h3><p className="la-q">{guess || '…'}</p>
          <div className="sn-stage">
            {hist[0] ? <div className="sn-clue" key={hist.length}><ClayImg className="sn-art sn-pop" src={IMG.secretnum(hist[0].r === 'Higher!' ? 'higher' : 'lower')} e={hist[0].r === 'Higher!' ? '⬆️' : '⬇️'} /><b>{hist[0].r}</b></div> : <ClayImg className="sn-art" src={IMG.secretnum('secret')} e="🙈" />}
            {pad(guess, setGuess)}
          </div>
          <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!guess} onClick={tryG}>Is it {guess || '…'}?</button></div>
          <div className="la-hist">{hist.map((h, i) => <span key={i} className="u-pill">{h.g} → {h.r}</span>)}</div></div>
      ) : (
        <div className="la-layer"><ClayImg className="sn-bingo" src={IMG.secretnum('bingo')} e="🎉" /><p className="act-report">🎉 It’s {secret}! Found in {hist.length} {hist.length === 1 ? 'guess' : 'guesses'}.</p>
          <h3>🧠 Chooser: why is {secret} special to you?</h3>
          <div className="la-chips">{[`My lucky number is ${secret}.`, ...(secret <= 31 ? [`My birthday is on the ${ordinal(secret)}.`] : []), ...(secret >= 2 && secret <= 12 ? [`There are ${secret} people in my family.`] : []), ...(secret <= 99 ? [`My shirt number is ${secret}.`] : []), ...(secret >= 8 && secret <= 15 ? [`I am ${secret} years old.`] : [`My favorite number is ${secret}.`])].map(s => <button key={s} className="u-chip" onClick={() => say(s)}>{s}</button>)}</div>
          <p className="u-small">Class reacts: “Really? Nice!” / “Me too!”</p>
          <div className="u-row"><button className="u-btn u-main" onClick={reset}>Next chooser</button></div></div>
      )}
      <div className="u-row"><button className="u-btn" disabled={!rounds} onClick={() => ctx.finish(Math.min(rounds, 5), 5, { title: rounds + ' secrets found!' })}>Finish</button></div>
    </div>
  );
}

export const LANG_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = {
  reveal: MysteryReveal, builder: SecretSentence, spectrum: ClassSpectrum, speedtalk: SpeedTalk, flashcount: FlashCount, secretnum: SecretNumber,
};
export function langNeed(id: string, pool: Item[], sents: string[]): string | null {
  const ctx = { gid: (window.location.hash.replace(/^#\/?/, '').split('/')[0] || ''), pool, all: pool, sents } as any;
  if (id === 'reveal') return new Set(pool.map(p => p.p)).size >= 3 ? null : 'This activity needs at least 3 different pictures.';
  if (id === 'builder') return framesOf(ctx).length ? null : 'This unit has no fill-in sentences (___) yet. Try Grade 5 Unit 3 or Grade 6 Units 2–3.';
  if (id === 'spectrum') return words(pool).length >= 2 ? null : 'This activity needs at least 2 words.';
  return null;
}
