// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: creative, lateral-thinking LANGUAGE ACTIVITIES (ES + JHS).
   Alibi, Find Your Twin, Desert Island, Escape Room, Fortunately/Unfortunately.
   All pass the brief's test (real purpose, information gap, genuine construction) and run on ONE shared screen. */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { unitLines, hashUnit, UNIT_TWIN } from '../data/unitActs';
const Escape3D = lazy(() => import('./escape3d')); /* 🔐🧊 the 3D room loads only when shown (Dec 2026) */
const has3D = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
import type { GameCtx } from './types';
import { store } from '../lib/core';
import type { Item } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Criteria, Dialogue, Plan } from './langacts';
import { ClayImg } from './clayart';
import { HowTo, IMG } from './howto';
import './activities.css';
import { UNCOUNTABLE } from './langacts';
import { VocabularyEmoji } from '../components/vocabemoji';
import { CuteLoader } from '../components/CuteLoader';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const lvl = (ctx: GameCtx) => (ctx.grade >= 9 ? 3 : ctx.grade >= 8 ? 2 : ctx.grade >= 7 ? 1 : ctx.grade >= 5 ? 0 : -1);
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
const art = (w: string) => (/^[aeiou]/i.test(w) && !/^(uni|use|usu|eu|one)/i.test(w) ? 'an ' : 'a ') + w;
const plural = (w: string) => (/(s|sh|ch|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /fish|sheep/.test(w) ? w : w + 's');
function useTimer() {
  const [left, setLeft] = useState(0); const t = useRef<any>(null);
  useEffect(() => () => clearInterval(t.current), []);
  const start = (s: number, end?: () => void) => { setLeft(s); clearInterval(t.current); t.current = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t.current); sfx.boom(); end?.(); return 0; } if (l <= 4) sfx.tick(); return l - 1; }), 1000); };
  return { left, start, stop: () => { clearInterval(t.current); setLeft(0); } };
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function picWords(ctx: GameCtx, groupRe?: RegExp): Item[] {
  const seen = new Set<string>();
  return (ctx.all.length ? ctx.pool.concat(ctx.all) : ctx.pool).filter(i => isEmoji(i.p) && /^[a-z][a-z ]{1,16}$/.test(i.w) && (!groupRe || groupRe.test(i.group)) && !seen.has(i.w) && (seen.add(i.w), true));
}

/* =====================================================================
   1. 🕵️ ALIBI: two suspects invent the same story; the class interrogates them separately
   ===================================================================== */
const CRIMES = ['The principal’s melon pan disappeared!', 'Someone ate the ALT’s birthday cake!', 'The class goldfish has a new hat. Who did it?', 'The school mascot costume is missing!', 'Someone wrote “I ❤️ natto” on the blackboard!', 'All the red pens in the teachers’ room are gone!'];
const QBANK: Record<number, string[]> = {
  [-1]: ['Where did you go?', 'What did you eat?', 'What color was your bag?', 'What animal did you see?', 'How was the weather?', 'What did you play?'],
  0: ['Where did you go?', 'What did you eat?', 'What did you play?', 'Who did you see?', 'How was the weather?', 'What did you buy?', 'What time did you go home?'],
  1: ['Where were you at 4:30?', 'What were you doing at 5:00?', 'What did you eat?', 'Who were you with?', 'What was your friend wearing?', 'How was the weather?', 'How did you go there?', 'What time did you go home?'],
  2: ['What were you doing at 4:30?', 'Where were you going at 5:00?', 'What did you eat, and why?', 'What was your friend wearing?', 'What were you going to buy?', 'What did you see on the way?', 'What time did you get home?', 'Who did you talk to?'],
  3: ['Where have you been since 4:00?', 'What were you doing when it started to rain?', 'Who was the person who talked to you?', 'What did you eat, and who paid?', 'Have you ever been there before?', 'What was your friend wearing?', 'How long did you stay there?', 'What did you do just before you went home?'],
};
export function Alibi({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx); const bank = unitLines('alibi', QBANK[L] || QBANK[0]); // this unit’s own questions first
  const [crime, setCrime] = useState(() => rand(CRIMES)); const [qs, setQs] = useState<string[]>(() => shuffle(bank).slice(0, 6));
  const [phase, setPhase] = useState<'brief' | 'plan' | 'A' | 'B' | 'judge' | 'verdict'>('brief'); const [ans, setAns] = useState<{ A: string[]; B: string[] }>({ A: [], B: [] }); const [same, setSame] = useState<Record<number, boolean>>({}); const [cases, setCases] = useState(0);
  const T = useTimer(); const when = L <= 0 ? 'last Sunday afternoon' : 'yesterday from 4:00 to 6:00 p.m.';
  const diffs = qs.filter((_, i) => same[i] === false).length; const judged = Object.keys(same).length;
  const setA = (who: 'A' | 'B', i: number, v: string) => setAns(a => ({ ...a, [who]: Object.assign([...a[who]], { [i]: v }) }));
  const reset = () => { setCrime(rand(CRIMES)); setQs(shuffle(bank).slice(0, 6)); setPhase('brief'); setAns({ A: [], B: [] }); setSame({}); T.stop(); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Alibi" plan={{ goals: ['Two “suspects” invent the same story together; detectives ask past-tense questions to each one alone and catch the differences.', 'The class listens carefully because the answers really matter (guilty or innocent!).'], tips: ['Choose two confident students as suspects first; later, pairs of quieter students.', 'Suspects plan in the hallway for 2 minutes. They cannot write anything.', 'While waiting, the class prepares extra questions in groups.', 'One student types short notes (a word or two) for each answer.', L <= 0 ? 'ES: “Where did you go? I went to ___.” is enough.' : 'JHS: past continuous (What were you doing at…?) makes it harder to keep the story the same.'], steps: [['Brief', '1 min', 'Read the crime. Choose 2 suspects.'], ['Plan', '2 min', 'Suspects leave and make their alibi. The class prepares questions.'], ['Suspect A', '3 min', 'A comes in alone. Detectives ask; note A’s answers.'], ['Suspect B', '3 min', 'B comes in. Same questions; note B’s answers.'], ['Judge', '2 min', 'Compare answers: same or different? 3+ differences = guilty!']] }} />
      <HowTo id="alibi" grade={ctx.grade} />
      <Criteria purpose="Catch the suspects (or prove they are innocent!)." gap="Only the two suspects know their story, and each is questioned alone." build="Suspects invent their own story; detectives choose and invent questions; everyone judges the answers." />
      <Dialogue lines={[['A', qs[0] || 'Where did you go?'], ['B', L <= 0 ? 'I went to the park.' : 'I was at the park with Ken.'], ['A', qs[1] || 'What did you eat?'], ['B', L <= 0 ? 'I ate ice cream.' : 'We were eating ice cream.'], ['A', 'Hmm… are you sure?'], ['B', 'Yes! I’m sure!']]} />
      <div className="jh-crime"><span className="la-pic big">🚨</span><div><p className="la-q">{crime}</p><p>When? <b>{when}</b></p></div></div>
      <div className="la-chips">{(['brief', 'plan', 'A', 'B', 'judge', 'verdict'] as const).map((p, i) => <button key={p} className={'u-chip' + (phase === p ? ' on' : '')} onClick={() => setPhase(p)}>{i + 1}. {{ brief: '📋 Case', plan: '🤫 Suspects plan', A: '🅰️ Suspect A', B: '🅱️ Suspect B', judge: '⚖️ Judge', verdict: '🔨 Verdict' }[p]}</button>)}</div>
      {phase === 'brief' && <div className="la-layer"><p>Choose two suspects. They say they were <b>together</b> {when}. Is it true?</p><div className="u-row"><button className="u-btn" onClick={() => setCrime(rand(CRIMES))}>🎲 Another crime</button><button className="u-btn u-main" onClick={() => { setPhase('plan'); T.start(120); say('Suspects, you have two minutes. Make your story!'); }}>Start: suspects plan (2 min)</button></div></div>}
      {phase === 'plan' && <div className="la-layer"><p className="la-q">{T.left ? '🤫 ' + mmss(T.left) : 'Time! Suspect A, come in.'}</p><p>Suspects: agree on <b>where, what, who, what time, what you ate, what you wore</b>. Detectives: write 2 more questions!</p><ol className="la-bank">{qs.map((q, i) => <li key={i}>{q}</li>)}</ol><div className="u-row"><button className="u-btn" onClick={() => setQs(shuffle(bank).slice(0, 6))}>🔀 Other questions</button><button className="u-btn u-main" onClick={() => { T.stop(); setPhase('A'); }}>Suspect A comes in ➜</button></div></div>}
      {(phase === 'A' || phase === 'B') && <div className="la-layer"><h3>{phase === 'A' ? '🅰️ Suspect A' : '🅱️ Suspect B'}: detectives, ask! (note the answers)</h3>
        {qs.map((q, i) => <div key={i} className="jh-qrow"><button className="u-btn" onClick={() => say(q)}>🔊</button><b>{q}</b><input className="act-input small" value={ans[phase][i] || ''} onChange={e => setA(phase, i, e.target.value)} placeholder="answer (a word or two)" aria-label={q} /></div>)}
        <div className="u-row"><button className="u-btn u-main" onClick={() => setPhase(phase === 'A' ? 'B' : 'judge')}>{phase === 'A' ? 'Suspect B comes in ➜' : 'Compare! ➜'}</button></div></div>}
      {(phase === 'judge' || phase === 'verdict') && <div className="la-layer"><h3>⚖️ Same or different?</h3>
        <table className="st-table jh-judge"><thead><tr><th>Question</th><th>🅰️</th><th>🅱️</th><th /></tr></thead><tbody>{qs.map((q, i) => <tr key={i} className={same[i] === false ? 'bad' : same[i] ? 'good' : ''}><td>{q}</td><td>{ans.A[i] || '—'}</td><td>{ans.B[i] || '—'}</td><td><button className="u-chip" onClick={() => setSame(x => ({ ...x, [i]: true }))}>✅</button><button className="u-chip" onClick={() => { setSame(x => ({ ...x, [i]: false })); sfx.bad(); }}>❌</button></td></tr>)}</tbody></table>
        {phase === 'judge' ? <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={judged < qs.length} onClick={() => { setPhase('verdict'); setCases(c => c + 1); if (diffs >= 3) { sfx.boom(); say('Guilty!'); } else { sfx.win(); say('Not guilty! They are innocent!'); } }}>🔨 Verdict!</button></div>
          : <p className="la-q">{diffs >= 3 ? `🚔 GUILTY! (${diffs} differences)` : `😇 NOT GUILTY! (only ${diffs} ${diffs === 1 ? 'difference' : 'differences'})`}</p>}
        {phase === 'verdict' && <><p className="u-center">Suspects, tell the truth now: “Actually, we ___.” 😄</p><div className="u-row"><button className="u-btn u-main" onClick={reset}>🆕 New case</button></div></>}</div>}
      <div className="u-row"><button className="u-btn" disabled={!cases} onClick={() => ctx.finish(Math.min(cases, 3), 3, { title: cases + (cases === 1 ? ' case' : ' cases') + ' closed!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   2. 👯 FIND YOUR TWIN: everyone secretly makes an A/B code; find the classmate with the same code
   ===================================================================== */
const WYR: Record<number, [string, string, string][]> = {
  1: [['Which do you like, ___ or ___?', 'summer ☀️', 'winter ⛄'], ['Which do you like, ___ or ___?', 'cats 🐱', 'dogs 🐶'], ['Which do you like, ___ or ___?', 'rice 🍚', 'bread 🍞'], ['Which do you want, ___ or ___?', 'a dragon 🐉', 'a robot 🤖'], ['Which do you like, ___ or ___?', 'morning 🌅', 'night 🌙'], ['Which do you want to visit, ___ or ___?', 'the moon 🌕', 'the sea floor 🐙']],
  2: [['Would you rather ___ or ___?', 'fly like a bird 🕊️', 'swim like a fish 🐟'], ['Which is better, ___ or ___?', 'a day with no homework 📚', 'a day with free ice cream 🍦'], ['Would you rather ___ or ___?', 'talk to animals 🐾', 'speak every language 🌍'], ['Which is more fun, ___ or ___?', 'a trip to space 🚀', 'a trip to the dinosaur age 🦖'], ['Would you rather ___ or ___?', 'have cat ears 🐱', 'have a dog tail 🐶'], ['Which is more important, ___ or ___?', 'money 💰', 'free time ⏰']],
  3: [['If you could, would you rather ___ or ___?', 'live 100 years in the past 🏯', 'live 100 years in the future 🛸'], ['Would you rather ___ or ___?', 'have a pet dragon 🐉', 'have a personal robot 🤖'], ['If you were invisible for a day, would you ___ or ___?', 'play tricks 😜', 'help people 🦸'], ['Would you rather ___ or ___?', 'never use a smartphone again 📵', 'never eat sweets again 🍬'], ['If you could meet one person, would you choose ___ or ___?', 'someone from history 📜', 'your future self 🔮'], ['Would you rather ___ or ___?', 'be famous 🌟', 'be rich 💎']],
};
const TWIN_PIC: Record<string, string> = {
  summer: 'summer', winter: 'winter', cats: 'cats', dogs: 'dogs', rice: 'rice', bread: 'bread',
  'a dragon': 'dragon', 'a robot': 'robot', morning: 'morning', night: 'night', 'the moon': 'moon', 'the sea floor': 'sea-floor',
  'have a pet dragon': 'dragon', 'have a personal robot': 'robot',
};
const twinSlug = (raw: string) => TWIN_PIC[raw.replace(/\s\S+$/, '').trim()] || '';
const twinEmoji = (raw: string) => (raw.match(/\s(\S+)$/) || [])[1] || '✨';
export function FindTwin({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const set = useMemo(() => {
    const ut = UNIT_TWIN[hashUnit()]; if (ut) return shuffle(ut).slice(0, 5); // the unit’s own choices
    if (L >= 1) return shuffle(WYR[Math.min(3, L)]).slice(0, 5);
    // elementary: pairs of unit pictures from the same group
    const w = picWords(ctx); const byG: Record<string, Item[]> = {}; w.forEach(i => { const v = verbFor(i.group, L); if (!v || (v.ok && !v.ok(i.w))) return; (byG[i.group] = byG[i.group] || []).push(i); });
    const out: [string, string, string][] = [];
    for (const g of shuffle(Object.keys(byG))) { const a = shuffle(byG[g]); for (let i = 0; i + 1 < a.length && out.length < 5; i += 2) out.push(['Which do you like, ___ or ___?', `${a[i].w} ${a[i].p}`, `${a[i + 1].w} ${a[i + 1].p}`]); }
    const fb = WYR[1]; while (out.length < 5) out.push(fb[out.length % fb.length]);
    return out.slice(0, 5);
  }, [ctx, L]);
  const [step, setStep] = useState(0); const [tally, setTally] = useState<number[][]>(() => set.map(() => [0, 0])); const [twins, setTwins] = useState(0); const T = useTimer();
  const q = (x: [string, string, string]) => x[0].replace('___', x[1].replace(/\s\S+$/, '')).replace('___', x[2].replace(/\s\S+$/, ''));
  const done = step >= set.length;
  const rare = done ? set.map((x, i) => ({ i, m: Math.min(tally[i][0], tally[i][1]), side: tally[i][0] <= tally[i][1] ? 'A' : 'B' })).sort((a, b) => a.m - b.m)[0] : null;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Find Your Twin" plan={{ goals: ['Everyone makes a secret 5-letter code from their own choices (e.g. ABBAB), then asks the questions to find a classmate with the SAME code.', 'Students ask the same question pattern many times, and every answer matters.'], tips: ['Students write their code in their notebook, hidden. No showing!', 'Janken rule: the winner asks all 5 questions; the loser finds a new partner if the codes don’t match.', 'Exact match = TWIN 👯. 4 of 5 = COUSIN 🤝.', 'If nobody has an exact twin, the closest pair wins.', 'Lateral twist: after the mingle, twins explain one choice: “We would both rather fly because…”'], steps: [['Choose', '3 min', 'Show each question; students secretly write A or B. (Optional: count hands to see rare answers.)'], ['Mingle', '6 min', 'Find your twin! Ask all five questions.'], ['Report', '3 min', '“Yui and I are twins! We both like winter.” The class guesses why.']] }} />
      <HowTo id="twin" grade={ctx.grade} />
      <Criteria purpose="Find your twin: the classmate who made the same choices." gap="Everyone’s code is secret." build="Each code comes from the student’s own choices; twins explain their reasons." />
      <Dialogue lines={[['A', q(set[0])], ['B', `I like ${set[0][1].replace(/\s\S+$/, '')}. How about you?`], ['A', 'Me too! Next question…'], ['B', 'Oh no, different! Bye!']]} />
      {!done ? (
        <div className="la-layer">
          <p className="u-center u-muted">Question {step + 1} of {set.length}. Write A or B secretly! こっそり A か B を書こう。</p>
          <p className="la-q">{q(set[step])} <button className="u-btn" onClick={() => say(q(set[step]))}>🔊</button></p>
          <div className="jh-ops">{[1, 2].map(k => { const raw = set[step][k]; const sl = twinSlug(raw); return <button key={k} className="jh-op tw-op" onClick={() => setTally(t => t.map((v, i) => (i === step ? v.map((x, j) => (j === k - 1 ? x + 1 : x)) : v)))}>{sl && <ClayImg className="tw-pic" src={IMG.twin(sl)} e={twinEmoji(raw)} />}<b>{k === 1 ? 'A' : 'B'}: {raw}</b><span>✋ {tally[step][k - 1]} (tap to count hands, optional)</span></button>; })}</div>
          <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => { setStep(s => s + 1); sfx.flip(); }}>Next ➜</button></div>
        </div>
      ) : (
        <div className="la-layer">
          <ClayImg className="tw-hero" src={IMG.twin('twins')} e="👯" />
          <h3>👯 Find your twin! Ask all 5 questions.</h3>
          <ol className="la-bank">{set.map((x, i) => <li key={i}>{q(x)} <small>(A: {x[1]} / B: {x[2]})</small></li>)}</ol>
          {rare && rare.m > 0 && <p>💎 Rare choice: only <b>{rare.m}</b> chose {rare.side === 'A' ? set[rare.i][1] : set[rare.i][2]}. If that’s you, your twin is hard to find!</p>}
          <div className="u-row"><button className="u-btn u-main" disabled={T.left > 0} onClick={() => T.start(360, () => say('Time! Did you find your twin?'))}>⏱️ Start mingle {T.left ? mmss(T.left) : '(6 min)'}</button><button className="u-btn" onClick={() => { setTwins(n => n + 1); sfx.win(); }}>👯 Twins found: {twins}</button></div>
          <p className="u-small">Report: “___ and I are twins! We both ___.” / “We are cousins: only one answer was different.”</p>
          <div className="u-row"><button className="u-btn" onClick={() => { setStep(0); setTally(set.map(() => [0, 0])); }}>↺ Again</button></div>
        </div>
      )}
      <div className="u-row"><button className="u-btn" disabled={!done} onClick={() => ctx.finish(Math.min(Math.max(1, twins), 3), 3, { title: twins + ' twin pairs!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   3. 🏝️ DESERT ISLAND: choose 3 items, then twist cards demand creative uses
   ===================================================================== */
const ISLAND: [string, string][] = [['rope', '🪢'], ['pot', '🍲'], ['guitar', '🎸'], ['umbrella', '☂️'], ['smartphone (no battery!)', '📱'], ['chocolate', '🍫'], ['blanket', '🧣'], ['mirror', '🪞'], ['dictionary', '📖'], ['frying pan', '🍳'], ['soccer ball', '⚽'], ['cat', '🐈'], ['flashlight', '🔦'], ['notebook', '📓'], ['sunglasses', '🕶️']];
const ISLAND_PIC: Record<string, string> = {
  rope: 'rope', pot: 'pot', guitar: 'guitar', umbrella: 'umbrella', 'smartphone (no battery!)': 'smartphone',
  chocolate: 'chocolate', blanket: 'blanket', mirror: 'mirror', dictionary: 'dictionary', 'frying pan': 'frying-pan',
  'soccer ball': 'soccer-ball', cat: 'cat', flashlight: 'flashlight', notebook: 'notebook', sunglasses: 'sunglasses',
};
const TWISTS = ['⛈️ A big storm is coming!', '🍽️ You are very, very hungry.', '🦈 A shark is near the beach.', '🌑 It is very dark at night.', '🆘 You see a ship far away!', '🥱 You are so bored.', '🥶 It is very cold tonight.', '🐒 A monkey steals your food!', '🌋 The volcano is smoking!', '🎂 It’s your friend’s birthday.'];
const TWIST_SLUG = ['storm', 'hungry', 'shark', 'dark', 'ship', 'bored', 'cold', 'monkey', 'volcano', 'birthday'];
const twistPic = (t: string) => { const idx = TWISTS.indexOf(t); return idx >= 0 ? IMG.island('twist-' + TWIST_SLUG[idx]) : ''; };
export function DesertIsland({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const items = useMemo(() => { const u = picWords(ctx, /things|stationery|gift|present|clothes|food|fruit|sweets|instrument|sport|object|school supplies|nouns/i).slice(0, 5).map(i => [i.w, i.p] as [string, string]); return shuffle([...u, ...shuffle(ISLAND)].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i)).slice(0, 10); }, [ctx]);
  const [phase, setPhase] = useState<'pick' | 'twist'>('pick'); const [pop, setPop] = useState<Record<string, number>>({}); const [twist, setTwist] = useState(''); const [used, setUsed] = useState<string[]>([]); const [score, setScore] = useState([0, 0, 0, 0]); const [teams, setTeams] = useState(4);
  const frame = L <= 0 ? 'We want ___. We can ___ with it.' : L === 1 ? 'We will take ___ because we can ___ with it.' : L === 2 ? 'We will take ___ to ___. It is useful for ___ing.' : 'If a storm came, we would use ___ to ___.';
  const nextTwist = () => { const left = TWISTS.filter(t => !used.includes(t)); const t = rand(left.length ? left : TWISTS); setTwist(t); setUsed(u => [...u, t]); sfx.roll(1); setTimeout(() => say(t.replace(/^\S+\s/, '')), 900); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Desert Island" plan={{ goals: ['Groups choose only 3 items and justify them; then surprise “twist cards” force creative, unexpected uses of the items.', 'Lateral thinking: the most creative (and convincing) English explanation wins.'], tips: ['Each group writes its 3 items secretly first, so every group’s plan is different.', 'Twist card: each group has 30 seconds to explain how ONE of its items helps. Any creative use is OK: “We can use the guitar as a paddle!”', 'The class votes for the most creative explanation (not the most correct).', 'Good for any unit: the frame changes with the grade.'], steps: [['Island!', '1 min', 'Show the 10 items. Groups secretly choose 3 and write them.'], ['Reveal', '3 min', 'Each group says its items with the frame. Tap items to see which are popular.'], ['Twist', '8 min', 'Draw a twist card. Each group explains how one item helps. Class votes; tap +1.'], ['Reflect', '2 min', '“Which item was the most useful? Why?”']] }} />
      <HowTo id="island" grade={ctx.grade} />
      <Criteria purpose="Survive on the island and win the twist votes." gap="Each group’s 3 items are secret until they reveal them, and the twist cards are unknown." build="Groups choose their own items and invent creative uses, with reasons." />
      <Dialogue lines={[['A', 'What will you take?'], ['B', L <= 0 ? 'We want a rope. We can climb trees with it.' : 'We will take a rope because we can make a swing with it.'], ['A', '⛈️ A storm is coming! What will you do?'], ['B', L <= 0 ? 'We have an umbrella! Ha ha!' : 'We will use the frying pan as a helmet!']]} />
      {phase === 'pick' && <ClayImg className="is-hero" src={IMG.island('island')} e="🏝️" />}
      <p className="u-center"><b>Frame:</b> {frame}</p>
      <div className="la-grid">{items.map(([w, p]) => { const sl = ISLAND_PIC[w]; return <button key={w} className="la-opt" onClick={() => { if (phase === 'pick') { setPop(x => ({ ...x, [w]: (x[w] || 0) + 1 })); sfx.tick(); } else say(w); }}>{sl ? <ClayImg className="la-pic is-item" src={IMG.island('item-' + sl)} e={p} /> : <VocabularyEmoji word={w} p={p} className="la-pic" />}<span>{w}</span>{pop[w] ? <i>{pop[w]}</i> : null}</button>; })}</div>
      {phase === 'pick' ? <div className="u-row"><p className="u-muted">Each group: choose 3 items secretly. Then reveal, and tap the items each group chose.</p><button className="u-btn u-main u-big-btn" onClick={() => { setPhase('twist'); nextTwist(); }}>🌀 Twist card!</button></div> : (
        <div className="la-layer">
          {twistPic(twist) && <ClayImg className="is-twist" src={twistPic(twist)} e="🌀" />}
          <p className="la-q">{twist}</p>
          <p className="u-center">How does ONE of your items help? Be creative! 30 seconds. 自由な発想で！</p>
          <div className="la-chips">{Array.from({ length: teams }, (_, i) => <button key={i} className="u-chip" onClick={() => { setScore(s => s.map((v, j) => (j === i ? v + 1 : v))); sfx.coin(); }}>👍 Group {i + 1}: {score[i]}</button>)}</div>
          <div className="u-row"><button className="u-btn u-main" onClick={nextTwist}>🌀 Next twist</button><label className="u-sel">Groups <select value={teams} onChange={e => setTeams(+e.target.value)}>{[2, 3, 4].map(n => <option key={n}>{n}</option>)}</select></label></div>
        </div>
      )}
      <div className="u-row"><button className="u-btn" disabled={!used.length} onClick={() => { const m = Math.max(...score.slice(0, teams)); ctx.finish(Math.min(used.length, 5), 5, { title: m ? 'Group ' + (score.indexOf(m) + 1) + ' survived best!' : 'Everyone survived!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   4. 🔐 ESCAPE ROOM: jigsaw clues (each held by one student) → logic → unlock the door
   ===================================================================== */
const NAMES = ['Ken', 'Mia', 'Yui', 'Leo'];
type Puzzle = { names: string[]; A: Item[]; B: Item[] | null; sol: number[]; solB: number[] | null; clues: string[]; verbA: string; verbB: string };
function perms(n: number): number[][] { if (n === 1) return [[0]]; const out: number[][] = []; perms(n - 1).forEach(p => { for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]); }); return out; }
const GO_ING = /^(shopping|swimming|camping|fishing|skiing|skating|hiking|cycling|jogging|bowling)$/;
const NO_A = /^(glue|tape|paper|chalk|money|water|homework|clay|paint)$/;
const COUNT_FOOD = /^(donut|doughnut|cookie|egg|sandwich|hamburger|hot dog|pancake|cupcake|onion|carrot|tomato|potato|cucumber|pepper|banana|apple|orange|lemon|peach|cherry|grape|strawberry|melon|pineapple|kiwi fruit)$/;
type Verb = { pos: string; neg: string; f: (w: string) => string; ok?: (w: string) => boolean };
function verbFor(g: string, L: number): Verb | null {
  if (/action|sport|instrument|fun/i.test(g)) return { pos: 'can', neg: L <= 0 ? 'can’t' : 'cannot', f: (w: string) => (/instrument/i.test(g) ? 'play the ' + w : GO_ING.test(w) ? 'go ' + w : /sport/i.test(g) ? 'play ' + w : w), ok: (w: string) => !/ing$/.test(w) || GO_ING.test(w) || /instrument/i.test(g) };
  if (/countr|world|place|town|landmark/i.test(g)) return { pos: 'wants to go to', neg: 'doesn’t want to go to', f: (w: string) => (/^[A-Z]/.test(w) ? w : 'the ' + w) };
  if (/thing|stationery|gift|present|clothes|object|supplies/i.test(g)) return { pos: 'has', neg: 'doesn’t have', f: (w: string) => (NO_A.test(w) || /s$/.test(w) ? w : art(w)) };
  if (/feeling|personality/i.test(g)) return { pos: 'is', neg: 'isn’t', f: (w: string) => w };
  if (/^jobs?$/i.test(g)) return { pos: 'wants to be', neg: 'doesn’t want to be', f: art };
  /* "likes" only for things you can like; other groups (adjectives, verbs, numbers, greetings, events…) make no sense in these clues */
  if (!/fruit|animal|bug|vegetable|food|dessert|drink|sweet|color|colour|subject|season|game|vehicle|ingredient|days|months/i.test(g)) return null;
  const many = /fruit|animal|bug|vegetable|vehicle/i.test(g);
  return { pos: 'likes', neg: 'doesn’t like', f: (w: string) => (/s$/.test(w) ? w : many || COUNT_FOOD.test(w) ? plural(w) : w) };
}
const FIRST: [string, string][] = [['doesn’t want to go to', 'don’t want to go to'], ['wants to go to', 'want to go to'], ['doesn’t want to be', 'don’t want to be'], ['wants to be', 'want to be'], ['doesn’t like', 'don’t like'], ['doesn’t have', 'don’t have'], ['likes', 'like'], ['has', 'have'], ['isn’t', 'am not'], ['is', 'am']];
export const firstVerb = (v: string) => (FIRST.find(([a]) => a === v)?.[1] ?? v);
/** "Ken likes apples." → "Ken: I like apples." */
export function firstPerson(t: string, names: string[]): string {
  const n = names.find(x => t.startsWith(x + ' ')); if (!n) return t;
  let rest = t.slice(n.length + 1);
  for (const [a, b] of FIRST) if (rest.startsWith(a + ' ')) { rest = b + rest.slice(a.length); break; }
  return `${n}: “I ${rest.replace(/^am not /, '’m not ').replace(/^am /, '’m ')}”`.replace('I ’m', 'I’m');
}
function makePuzzle(ctx: GameCtx): Puzzle {
  const L = lvl(ctx); const n = L >= 2 ? 4 : 3; const two = L >= 1;
  const w = picWords(ctx); const byG: Record<string, Item[]> = {}; w.forEach(i => { const v = verbFor(i.group, L); if (!v || (v.ok && !v.ok(i.w))) return; (byG[i.group] = byG[i.group] || []).push(i); });
  const gs = shuffle(Object.keys(byG).filter(g => byG[g].length >= n));
  const fallback = (k: number) => ([['apple', '🍎'], ['banana', '🍌'], ['cherry', '🍒'], ['grape', '🍇']].slice(0, k).map(([a, b]) => ({ w: a, p: b, j: '', group: 'Fruit' })));
  const fb2 = (k: number) => ([['cat', '🐱'], ['dog', '🐶'], ['rabbit', '🐰'], ['hamster', '🐹']].slice(0, k).map(([a, b]) => ({ w: a, p: b, j: '', group: 'Animals' })));
  const A = gs[0] ? shuffle(byG[gs[0]]).slice(0, n) : fallback(n);
  const B = two ? (gs[1] ? shuffle(byG[gs[1]]).slice(0, n) : (A[0].group === 'Animals' ? fallback(n) : fb2(n))) : null;
  const names = NAMES.slice(0, n);
  const vA = verbFor(A[0].group, L)!; const vB = B ? verbFor(B[0].group, L) : null;
  const sol = shuffle([...Array(n).keys()]); const solB = B ? shuffle([...Array(n).keys()]) : null; // sol[person] = item index
  // candidate clues as predicates over (pa, pb)
  type C = { t: string; ok: (pa: number[], pb: number[] | null) => boolean };
  const cands: C[] = [];
  for (let p = 0; p < n; p++) for (let i = 0; i < n; i++) {
    if (sol[p] === i) cands.push({ t: `${names[p]} ${vA.pos} ${vA.f(A[i].w)}.`, ok: pa => pa[p] === i });
    else cands.push({ t: `${names[p]} ${vA.neg} ${vA.f(A[i].w)}.`, ok: pa => pa[p] !== i });
    if (B && vB) {
      if (solB[p] === i) cands.push({ t: `${names[p]} ${vB.pos} ${vB.f(B[i].w)}.`, ok: (_, pb) => pb[p] === i });
      else cands.push({ t: `${names[p]} ${vB.neg} ${vB.f(B[i].w)}.`, ok: (_, pb) => pb[p] !== i });
    }
  }
  if (B && vB) for (let i = 0; i < n; i++) { const p = sol.indexOf(i); const j = solB[p]; cands.push({ t: `The person who ${vA.pos} ${vA.f(A[i].w)} ${vB.pos} ${vB.f(B[j].w)}.`, ok: (pa, pb) => pb[pa.indexOf(i)] === j }); }
  const PA = perms(n); const PB = B ? perms(n) : [null];
  const count = (cl: C[]) => { let c = 0; for (const pa of PA) for (const pb of PB) if (cl.every(x => x.ok(pa, pb))) { c++; if (c > 1) return c; } return c; };
  // greedy: add random clues until unique, then try to drop redundant ones
  let chosen: C[] = []; for (const c of shuffle(cands)) { chosen.push(c); if (count(chosen) === 1) break; }
  for (const c of chosen.slice()) { const rest = chosen.filter(x => x !== c); if (rest.length >= 3 && count(rest) === 1) chosen = rest; }
  const es = L <= 0; /* elementary: “Ken: I like apples.” (third-person -s is 中1 grammar; 8 Dec 2026) */
  return { names, A, B, sol, solB, clues: shuffle(chosen).map(c => (es ? firstPerson(c.t, names) : c.t)), verbA: es ? firstVerb(vA.pos) : vA.pos, verbB: vB ? (es ? firstVerb(vB.pos) : vB.pos) : '' };
}
export function EscapeRoom({ ctx }: { ctx: GameCtx }) {
  const [pz, setPz] = useState<Puzzle>(() => makePuzzle(ctx)); const [peek, setPeek] = useState(-1); const [seen, setSeen] = useState<Record<number, boolean>>({}); const [ga, setGa] = useState<Record<number, number>>({}); const [gb, setGb] = useState<Record<number, number>>({}); const [state, setState] = useState<'' | 'wrong' | 'open'>(''); const [tries, setTries] = useState(0); const T = useTimer(); const t0 = useRef(Date.now()); const tm = useRef<any>(null);
  useEffect(() => () => clearTimeout(tm.current), []);
  const n = pz.names.length; const L = lvl(ctx);
  const [view3d, setView3d] = useState(() => { try { const v = localStorage.getItem('escape.view'); return v ? v === '3d' : has3D(); } catch { return has3D(); } });
  const look = (i: number) => { setPeek(i); setSeen(s => ({ ...s, [i]: true })); sfx.flip(); clearTimeout(tm.current); tm.current = setTimeout(() => setPeek(-1), ctx.relax ? 12000 : 8000); };
  const unlock = () => { const ok = pz.names.every((_, p) => ga[p] === pz.sol[p] && (!pz.B || gb[p] === pz.solB[p])); setTries(x => x + 1); if (ok) { setState('open'); sfx.win(); say('Click! The door is open!'); } else { setState('wrong'); sfx.bad(); setTimeout(() => setState(''), 1400); } };
  const fresh = () => { setPz(makePuzzle(ctx)); setPeek(-1); setSeen({}); setGa({}); setGb({}); setState(''); setTries(0); t0.current = Date.now(); };
  const secs = Math.round((Date.now() - t0.current) / 1000);
  const pickRow = (items: Item[], g: Record<number, number>, set: (x: Record<number, number>) => void, p: number) => <div className="la-chips">{items.map((it, i) => <button key={i} className={'u-chip' + (g[p] === i ? ' on' : '')} onClick={() => set({ ...g, [p]: i })}>{it.p} {it.w}</button>)}</div>;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Escape Room" plan={{ goals: ['Each clue is seen by ONE student only; the group must share clues in English and reason together to unlock the door.', L <= 0 ? 'Target: likes / doesn’t like, can / can’t, has / doesn’t have.' : 'JHS: two categories and “the person who…” clues (relative clauses preview) make real reasoning necessary.'], tips: ['Clue holders peek while the others look away, then memorize. No writing for the holder!', 'Others ask: “What’s your clue?” “Can you say it again?” “So Ken likes…?”', 'Reasoning phrases: “Ken doesn’t like apples, so he likes…”, “That’s not possible because…”.', 'Groups of 3–4 with one tablet, or the whole class on TV with 4 volunteer holders.', 'Every puzzle is new and always has exactly one answer.'], steps: [['Peek', '2 min', 'Each clue holder peeks at their clue (8 seconds) and remembers it.'], ['Share', '4 min', 'Holders say their clues; the group reasons and fills the lock.'], ['Unlock', '1 min', 'Press Unlock. Wrong? Explain your thinking again!'], ['Explain', '2 min', 'One student explains the solution step by step in English.']] }} />
      <HowTo id="escape" grade={ctx.grade} />
      <Criteria purpose="Escape the room by unlocking the door." gap="Each clue is seen by only one student (jigsaw)." build="Students explain their clue and build the reasoning together: “…so…, because…”." />
      <Dialogue lines={[['A', 'What’s your clue?'], ['B', pz.clues[0] || 'Ken likes apples.'], ['A', 'OK. My clue: ' + (pz.clues[1] || 'Mia doesn’t like bananas.')], ['B', 'So… ' + pz.names[0] + ' … Let’s try!']]} />
      <div className="jh-crime"><span className="la-pic big">{state === 'open' ? '🚪✨' : '🔒'}</span><div><p className="la-q">{state === 'open' ? `You escaped in ${mmss(secs)}! 🎉` : 'You are locked in! Share the clues to open the door.'}</p>{state === 'wrong' && <p className="u-msg">❌ The lock didn’t open. Check each clue again!</p>}</div></div>
      <div className="u-row"><button className="u-btn" onClick={() => setView3d(v => { const x = !v; try { localStorage.setItem('escape.view', x ? '3d' : 'classic'); } catch { /* ignore */ } return x; })}>{view3d ? '📋 Classic view' : '🧊 3D room'}</button></div>
      {view3d && <Suspense fallback={<CuteLoader icon="escape" emoji="🔐" label="Building the room…" ja="へやを つくっているよ…" small />}><Escape3D n={pz.clues.length} seen={seen} peek={peek} state={state} clue={peek >= 0 ? pz.clues[peek] : ''} onPeek={look} /></Suspense>}
      <h3 className="u-center">🗝️ Clue holders (one person each)</h3>
      <div className="jh-ops">{pz.clues.map((c, i) => <button key={i} className={'jh-op' + (seen[i] ? ' done' : '')} onClick={() => look(i)}><b>{peek === i ? c : `🃏 Clue ${i + 1}`}</b><span>{peek === i ? '👀 Remember it!' : seen[i] ? 'Seen ✓ (tap to peek again)' : 'Holder only: tap to peek'}</span></button>)}</div>
      <div className="la-layer">
        <h3>🔐 The lock</h3>
        {pz.names.map((nm, p) => <div key={p} className="jh-lockrow"><b>{nm}</b> {L <= 0 ? '(I ' + pz.verbA + ')' : pz.verbA}…{pickRow(pz.A, ga, setGa, p)}{pz.B && <>…and {pz.verbB}…{pickRow(pz.B, gb, setGb, p)}</>}</div>)}
        <div className="u-row">{state === 'open' ? <button className="u-btn u-main u-big-btn" onClick={fresh}>🆕 Next room</button> : <button className="u-btn u-main u-big-btn" disabled={Object.keys(ga).length < n || (pz.B && Object.keys(gb).length < n)} onClick={unlock}>🔓 Unlock!</button>}<button className="u-btn" onClick={fresh}>🔄 New puzzle</button></div>
        {state === 'open' && <p className="u-center">Now explain: “{pz.names[0]} {pz.verbA} ___ because…” (tries: {tries})</p>}
      </div>
      <div className="u-row"><button className="u-btn" disabled={state !== 'open'} onClick={() => ctx.finish(Math.max(1, 4 - tries), 3, { title: 'Escaped!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   5. 🍀 FORTUNATELY / UNFORTUNATELY: tug-of-war story with random word cards
   ===================================================================== */
const HEROES = [['our ALT', '🧑‍🏫'], ['a brave cat', '🐈'], ['a tiny robot', '🤖'], ['a ninja penguin', '🐧'], ['Grandma Tanaka', '👵'], ['a lost alien', '👽']];
const GOALS = ['get to the school festival on time', 'find the lost treasure on Mt. Tsukuba', 'deliver a birthday cake', 'win the sports day race', 'get home before dinner', 'save the last melon pan'];
const STORY_BANK = [['banana', '🍌'], ['bike', '🚲'], ['robot', '🤖'], ['dog', '🐕'], ['bus', '🚌'], ['map', '🗺️'], ['phone', '📱'], ['river', '🏞️'], ['ghost', '👻'], ['pizza', '🍕'], ['balloon', '🎈'], ['key', '🔑']];
export function FortunatelyGame({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const cards = useMemo(() => { const u = picWords(ctx).filter(i => !UNCOUNTABLE.test(i.w) && !/s$/.test(i.w)).map(i => [i.w, i.p] as [string, string]); return shuffle(u.length >= 6 ? u : [...u, ...STORY_BANK]); }, [ctx]);
  const [hero, setHero] = useState(() => rand(HEROES)); const [goal, setGoal] = useState(() => rand(GOALS)); const [pos, setPos] = useState(0); const [turn, setTurn] = useState(0); const [card, setCard] = useState<[string, string] | null>(null); const [log, setLog] = useState<{ team: number; w: string; p: string }[]>([]); const [end, setEnd] = useState<'' | 'win' | 'lose'>('');
  const MAX = 10; const GOAL = 4; const team = turn % 2; // 0 = Fortunately team, 1 = Unfortunately team
  const draw = () => { setCard(cards[log.length % cards.length]); sfx.flip(); };
  const accept = (ok: boolean) => {
    if (!card) return; const np = ok ? pos + (team === 0 ? 1 : -1) : pos; const nl = ok ? [...log, { team, w: card[0], p: card[1] }] : log;
    setPos(Math.max(-GOAL, Math.min(GOAL, np))); setLog(nl); setCard(null); setTurn(t => t + 1); ok ? sfx.coin() : sfx.bad();
    if (np >= GOAL) { setEnd('win'); sfx.win(); say('Hooray! The hero did it!'); } else if (np <= -GOAL || turn + 1 >= MAX) { setEnd(np > 0 ? 'win' : 'lose'); np > 0 ? sfx.win() : sfx.boom(); }
  };
  const frameF = L <= 0 ? `Fortunately, ${hero[0]} found a ___!` : L === 1 ? `Fortunately, ${hero[0]} saw a ___ and ___.` : L === 2 ? `Fortunately, there was a ___, so ${hero[0]} could ___.` : `Fortunately, ${hero[0]} had a ___ which ___.`;
  const frameU = L <= 0 ? 'Unfortunately, a ___ came!' : L === 1 ? 'Unfortunately, a ___ was ___ing.' : L === 2 ? 'Unfortunately, the ___ was broken, so ___.' : 'Unfortunately, the ___ that ___ had disappeared.';
  return (
    <div className="u-sent act-wrap">
      <Plan title="Fortunately / Unfortunately" plan={{ goals: ['Two teams pull the story in opposite directions. Each sentence must use a random word card: lateral thinking with real language.', 'Students listen closely, because each new sentence must connect to the last one.'], tips: ['Team 🍀 says “Fortunately, …” to help the hero; Team ⛈️ says “Unfortunately, …” to stop them.', 'The sentence must use the card AND connect to the last sentence. The class decides ✓ or ✗.', '30 seconds to think; any team member can help, but one person speaks.', 'Afterwards, pairs retell the whole story from the word cards (great for past tense).'], steps: [['Set up', '1 min', 'Read the hero and the goal. Split into two teams.'], ['Story', '10 min', 'Draw a card; the team makes a sentence; the class accepts or rejects.'], ['End', '1 min', 'The hero reaches the goal (or not) within 10 turns.'], ['Retell', '4 min', 'Pairs retell the story using the card list.']] }} />
      <HowTo id="fortunately" grade={ctx.grade} />
      <Criteria purpose="Team 🍀 wants the hero to reach the goal; Team ⛈️ wants to stop them." gap="Nobody knows the next word card or what the other team will say." build="Each team invents a new sentence that uses the card and connects to the story." />
      <div className="jh-crime"><span className="la-pic big">{hero[1]}</span><div><p className="la-q">Can {hero[0]} {goal}?</p><div className="u-row"><button className="u-btn" onClick={() => setHero(rand(HEROES))}>🎲 Hero</button><button className="u-btn" onClick={() => setGoal(rand(GOALS))}>🎲 Goal</button></div></div></div>
      <div className="jh-track" aria-label="Story track">{Array.from({ length: GOAL * 2 + 1 }, (_, i) => i - GOAL).map(k => <span key={k} className={'jh-step' + (k === pos ? ' me' : '') + (k === GOAL ? ' goal' : k === -GOAL ? ' fail' : '')}>{k === pos ? hero[1] : k === GOAL ? '🏁' : k === -GOAL ? '💥' : '·'}</span>)}</div>
      <p className="u-center u-muted">Turn {Math.min(turn + 1, MAX)} of {MAX}</p>
      {!end ? (
        <div className="la-layer">
          <h3>{team === 0 ? '🍀 Team Fortunately' : '⛈️ Team Unfortunately'}: your turn!</h3>
          {!card ? <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={draw}>🃏 Draw a word card</button></div> : <>
            <p className="la-q"><span className="la-pic big">{card[1]}</span> {card[0]}</p>
            <p className="u-center"><b>Frame:</b> {team === 0 ? frameF : frameU}</p>
            <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => accept(true)}>✅ Good sentence!</button><button className="u-btn" onClick={() => accept(false)}>✗ Doesn’t connect</button></div></>}
        </div>
      ) : <div className="la-layer"><p className="la-q">{end === 'win' ? `🏁 Hooray! ${hero[0]} did it!` : `💥 Oh no! ${hero[0]} didn’t make it…`}</p><p>Retell the story in pairs with these cards:</p><div className="la-chips">{log.map((x, i) => <span key={i} className="u-pill">{x.team === 0 ? '🍀' : '⛈️'} {x.p} {x.w}</span>)}</div><div className="u-row"><button className="u-btn u-main" onClick={() => { setPos(0); setTurn(0); setLog([]); setEnd(''); setCard(null); setHero(rand(HEROES)); setGoal(rand(GOALS)); }}>🆕 New story</button></div></div>}
      <div className="u-row"><button className="u-btn" disabled={!end} onClick={() => ctx.finish(Math.min(log.length, 8), 8, { title: log.length + ' story sentences!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   6. 🪄 MAGIC STICK: pass the wand, become the Wizard, ask real questions
      (Who/What/Where/When/Why + Be/Can/Do) with freeze spells & lateral twists
   ===================================================================== */
const WH = ['Who', 'What', 'Where', 'When', 'Why'] as const;
const AUX = ['Be', 'Can', 'Do'] as const;
type PromptCat = typeof WH[number] | typeof AUX[number] | 'Mystery';
type MSMode = 'classic' | 'potato' | 'freeze' | 'mystery' | 'speed' | 'lateral';
type MSPhase = 'ready' | 'pass' | 'wizard' | 'answer' | 'freeze';
/* the way the teacher calls it: "Question word: Where" / "Verb: Can" */
const catLabel = (c: string) => ((WH as readonly string[]).includes(c) ? 'Question word: ' + c : (AUX as readonly string[]).includes(c) ? 'Verb: ' + c : c);

/* present tense only (be / can / do), exactly the scope of the activity sheet */
const EX: Record<string, { q: string; a: string }[]> = {
  Who: [
    { q: 'Who is your best friend?', a: 'My best friend is ___.' },
    { q: 'Who do you sit with?', a: 'I sit with ___.' },
    { q: 'Who helps you with homework?', a: 'My ___ helps me.' },
  ],
  What: [
    { q: 'What do you eat for breakfast?', a: 'I eat ___ for breakfast.' },
    { q: 'What is your favorite color?', a: 'My favorite color is ___.' },
    { q: 'What do you do after school?', a: 'I ___ after school.' },
  ],
  Where: [
    { q: 'Where do you live?', a: 'I live in ___.' },
    { q: 'Where is your favorite place?', a: 'My favorite place is ___.' },
    { q: 'Where do you eat lunch?', a: 'I eat lunch in ___.' },
  ],
  When: [
    { q: 'When is your birthday?', a: 'My birthday is in ___.' },
    { q: 'When do you wake up?', a: 'I wake up at ___.' },
    { q: 'When do you eat dinner?', a: 'I eat dinner at ___.' },
  ],
  Why: [
    { q: 'Why are you happy today?', a: 'I am happy because ___.' },
    { q: 'Why do you like this class?', a: 'I like this class because ___.' },
    { q: 'Why is English useful?', a: 'English is useful because ___.' },
  ],
  Be: [
    { q: 'Are you tired?', a: 'Yes, I am. / No, I am not.' },
    { q: 'Is she your sister?', a: 'Yes, she is. / No, she is not.' },
    { q: 'Are they at school?', a: 'Yes, they are. / No, they are not.' },
    { q: 'Am I late?', a: 'Yes, you are. / No, you are not.' },
  ],
  Can: [
    { q: 'Can you swim?', a: 'Yes, I can. / No, I cannot.' },
    { q: 'Can he play the guitar?', a: 'Yes, he can. / No, he cannot.' },
    { q: 'Can we go outside?', a: 'Yes, we can. / No, we cannot.' },
  ],
  Do: [
    { q: 'Do you like pizza?', a: 'Yes, I do. / No, I do not.' },
    { q: 'Does she have a pet?', a: 'Yes, she does. / No, she does not.' },
    { q: 'Do they play soccer?', a: 'Yes, they do. / No, they do not.' },
  ],
};

const LATERAL_TWISTS = [
  'Answer must include a color.',
  'Answer must use a number.',
  'Answer must mention food or drink.',
  'Answer must include an animal.',
  'Answer must use “because”.',
  'Answer must be longer than 6 words.',
  'Answer must include a place in Japan.',
  'Answer must start with “Actually…”.',
  'Make the answer a little funny!',
  'Answer must include a classmate’s name (politely!).',
];

const MYSTERY_PROMPTS = [
  { q: 'Is it soft?' }, { q: 'Is it big?' }, { q: 'Can you eat it?' }, { q: 'Can you wear it?' },
  { q: 'What color is it?' }, { q: 'What shape is it?' }, { q: 'Where do we use it?' }, { q: 'Who uses it often?' },
];
const MYSTERY_FALLBACK = ['apple', 'pencil', 'eraser', 'ball', 'hat', 'book'].map(w => ({ w, p: '' }));

/* =====================================================================
   🥔 HOT POTATO: a mode of Magic Stick. A real object is passed around the room; when the beep sounds, the student
   holding it asks the ALT a question using a word on the chalkboard. Optional 2nd potato: its holder ANSWERS.
   Setup: difficulty, question words with COUNTS (a word is used up after its count, so nobody repeats the same word),
   topic, game time, and the random beep range (min–max seconds).
   ===================================================================== */
type PotDiff = 'basic' | 'inter' | 'adv' | 'custom';
const PW_BASE = ['is', 'are', 'be', 'do', 'does', 'did', 'can', 'have', 'has', 'would', 'who', 'what', 'where', 'when', 'why', 'how', 'how much', 'how many'];
const PW_PRESET: Record<'basic' | 'inter' | 'adv', string[]> = {
  basic: ['be', 'do', 'can', 'who', 'what', 'where'],
  inter: ['be', 'do', 'does', 'can', 'who', 'what', 'where', 'when', 'why'],
  adv: ['be', 'do', 'does', 'did', 'can', 'have', 'who', 'what', 'where', 'when', 'why', 'how'],
};
const PW_TOPICS = ['No topic', 'School', 'Sports', 'Movies', 'Seasons', 'Food', 'TV', 'Video Games', 'Summer Vacation', 'Winter Vacation', 'The Future', 'Animals', 'Travel', 'Music', 'Hobbies', 'Family', 'Friends', 'Weather', 'Shopping'];
const POT_KEY = 'ms.potato';
const wordShow = (w: string) => (w === 'be' ? 'be (is / are)' : w);
const mmss2 = (n: number) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
const clampN = (v: any, lo: number, hi: number, d: number) => { const n = parseInt(String(v), 10); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };

function PotatoMode({ ctx }: { ctx: GameCtx }) {
  const sv: any = useRef(store.get<any>(POT_KEY, {}) || {}).current;
  const [diff, setDiff] = useState<PotDiff>(['basic', 'inter', 'adv', 'custom'].includes(sv.d) ? sv.d : 'adv');
  const [xw, setXw] = useState<string[]>(Array.isArray(sv.xw) ? sv.xw.filter((x: any) => typeof x === 'string').slice(0, 12) : []);
  const [words, setWords] = useState<{ w: string; n: number }[]>(() => (Array.isArray(sv.w) && sv.w.length ? sv.w.filter((x: any) => x && typeof x.w === 'string').map((x: any) => ({ w: x.w, n: clampN(x.n, 1, 9, 2) })) : PW_PRESET.adv.map(w => ({ w, n: 2 }))));
  const [xt, setXt] = useState<string[]>(Array.isArray(sv.xt) ? sv.xt.filter((x: any) => typeof x === 'string').slice(0, 8) : []);
  const [topic, setTopic] = useState<string>(typeof sv.t === 'string' ? sv.t : 'No topic');
  const [mins, setMins] = useState<number>([1, 2, 3, 5, 10].includes(sv.m) ? sv.m : 3);
  const [custMin, setCustMin] = useState<string>(typeof sv.cm === 'string' ? sv.cm : '');
  const [tLo, setTLo] = useState<string>(typeof sv.lo === 'string' ? sv.lo : '2');
  const [tHi, setTHi] = useState<string>(typeof sv.hi === 'string' ? sv.hi : '10');
  const [second, setSecond] = useState<boolean>(!!sv.s2);
  const [newW, setNewW] = useState(''); const [newT, setNewT] = useState('');
  const [phase, setPhase] = useState<'setup' | 'ready' | 'passing' | 'stop' | 'done'>('setup');
  const [left, setLeft] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [log, setLog] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [endWhy, setEndWhy] = useState<'time' | 'words' | 'stopped'>('time');
  const tGame = useRef<any>(null); const tPot = useRef<any>(null);
  useEffect(() => () => { clearInterval(tGame.current); clearTimeout(tPot.current); }, []);
  useEffect(() => { store.set(POT_KEY, { d: diff, xw, w: words, xt, t: topic, m: mins, cm: custMin, lo: tLo, hi: tHi, s2: second }); }, [diff, xw, words, xt, topic, mins, custMin, tLo, tHi, second]);

  const chips = [...PW_BASE, ...xw];
  const picked = (w: string) => words.some(x => x.w === w);
  const sortWords = (a: { w: string; n: number }[]) => a.slice().sort((x, y) => chips.indexOf(x.w) - chips.indexOf(y.w));
  const setPreset = (d: PotDiff) => { setDiff(d); if (d !== 'custom') setWords(PW_PRESET[d].map(w => ({ w, n: 2 }))); };
  const toggleWord = (w: string) => { setDiff('custom'); setWords(l => (l.some(x => x.w === w) ? l.filter(x => x.w !== w) : sortWords([...l, { w, n: 2 }]))); };
  const bump = (w: string, d: number) => setWords(l => l.map(x => (x.w === w ? { ...x, n: Math.max(1, Math.min(9, x.n + d)) } : x)));
  const addWord = () => {
    const t = newW.trim().toLowerCase().slice(0, 24); if (!t) return; setNewW('');
    if (!chips.includes(t)) setXw(x => [...x, t]);
    setDiff('custom'); setWords(l => (l.some(x => x.w === t) ? l : [...l, { w: t, n: 2 }]));
  };
  const addTopic = () => { const t = newT.trim().slice(0, 24); if (!t) return; setNewT(''); if (![...PW_TOPICS, ...xt].includes(t)) setXt(x => [...x, t]); setTopic(t); };

  const endGame = (why: 'time' | 'words' | 'stopped') => { clearInterval(tGame.current); clearTimeout(tPot.current); setEndWhy(why); setPhase('done'); sfx.boom(); if (why === 'time') say('Time!'); };
  const start = () => {
    if (!words.length) { setMsg('Pick at least one question word.'); return; }
    clearInterval(tGame.current); clearTimeout(tPot.current);
    const total = (custMin.trim() ? clampN(custMin, 1, 60, mins) : mins) * 60;
    setCounts(Object.fromEntries(words.map(x => [x.w, x.n]))); setLog([]); setMsg('');
    let g = total; setLeft(g); setPhase('ready'); sfx.coin();
    tGame.current = setInterval(() => { g -= 1; if (g <= 0) { setLeft(0); endGame('time'); } else setLeft(g); }, 1000);
  };
  const passIt = () => {
    clearTimeout(tPot.current);
    const lo = clampN(tLo, 1, 120, 2); const hi = Math.max(lo, clampN(tHi, 1, 120, 10));
    const ms = (lo + Math.random() * (hi - lo)) * 1000;
    setMsg(''); setPhase('passing'); sfx.roll(1.1);
    tPot.current = setTimeout(() => { setPhase('stop'); sfx.boom(); say('Stop!'); }, ms);
  };
  const spendWord = (w: string) => {
    if (phase !== 'stop' || (counts[w] || 0) <= 0) return;
    const nc = { ...counts, [w]: counts[w] - 1 };
    setCounts(nc); setLog(l => [...l, w]); sfx.coin();
    setMsg('✅ ' + wordShow(w) + '…  (' + nc[w] + ' left)');
    if (Object.values(nc).every(v => v <= 0)) { endGame('words'); return; }
    setPhase('ready');
  };
  const board = (clickable: boolean) => (
    <div style={{ background: '#1f4d3a', color: '#f4f1e6', border: '6px solid #8a5a2b', borderRadius: 16, padding: '.7rem .8rem', textAlign: 'center' }}>
      <div style={{ fontWeight: 800, fontSize: '.9rem', opacity: .85, marginBottom: '.4rem' }}>✏️ Chalkboard{topic !== 'No topic' ? ' · Topic: ' + topic : ''}</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.45rem', justifyContent: 'center' }}>
        {words.map(x => {
          const c = counts[x.w] ?? x.n; const out = c <= 0;
          return (
            <button key={x.w} disabled={!clickable || out} onClick={() => spendWord(x.w)} aria-label={wordShow(x.w) + ', ' + c + ' left'}
              style={{ font: 'inherit', fontWeight: 800, fontSize: 'clamp(1.1rem,3.6vw,1.7rem)', padding: '.2rem .8rem', borderRadius: 999, cursor: clickable && !out ? 'pointer' : 'default', color: out ? '#9fb5a9' : '#1f4d3a', background: out ? 'transparent' : '#f4f1e6', border: '2px dashed ' + (out ? '#9fb5a9' : '#f4f1e6'), textDecoration: out ? 'line-through' : 'none', opacity: out ? .6 : 1 }}>
              {wordShow(x.w)} <span style={{ fontSize: '.6em', letterSpacing: '.05em' }}>{'●'.repeat(Math.max(0, c)) + '○'.repeat(Math.max(0, x.n - Math.max(0, c)))}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  if (phase === 'setup') {
    return (
      <div className="act-card">
        <h3>Difficulty</h3>
        <div className="la-chips" style={{ flexWrap: 'wrap' }}>
          {([['basic', 'Basic'], ['inter', 'Intermediate'], ['adv', 'Advanced'], ['custom', 'Custom']] as const).map(([k, l]) => <button key={k} className={'u-chip' + (diff === k ? ' on' : '')} aria-pressed={diff === k} onClick={() => setPreset(k)}>{l}</button>)}
        </div>

        <h3 style={{ marginTop: '1rem' }}>Question words &amp; counts</h3>
        <p className="u-muted u-small">Tap a word to put it on the chalkboard. The number is how many times it can be used, so students cannot keep using the same word.</p>
        <div className="la-chips" style={{ flexWrap: 'wrap' }}>
          {chips.map(w => <button key={w} className={'u-chip' + (picked(w) ? ' on' : '')} aria-pressed={picked(w)} onClick={() => toggleWord(w)}>{wordShow(w)}</button>)}
        </div>
        <div className="u-row" style={{ marginTop: '.5rem' }}>
          <input type="text" value={newW} maxLength={24} placeholder="Add your own prompt…" aria-label="Add your own prompt" onChange={e => setNewW(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addWord(); }} style={{ flex: 1, minWidth: 0 }} />
          <button className="u-btn" onClick={addWord}>＋ Add</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(11rem,1fr))', gap: '.5rem', marginTop: '.6rem' }}>
          {words.map(x => (
            <div key={x.w} className="u-row" style={{ justifyContent: 'space-between', gap: '.3rem', padding: '.3rem .6rem', borderRadius: 14, border: '2px solid var(--u-line)' }}>
              <b>{wordShow(x.w)}</b>
              <span className="u-row" style={{ gap: '.25rem' }}>
                <button className="u-btn" aria-label={'Fewer ' + x.w} onClick={() => bump(x.w, -1)}>−</button>
                <b style={{ minWidth: '1.4rem', textAlign: 'center' }}>{x.n}</b>
                <button className="u-btn" aria-label={'More ' + x.w} onClick={() => bump(x.w, 1)}>＋</button>
                <button className="u-btn" aria-label={'Remove ' + x.w} onClick={() => toggleWord(x.w)}>✕</button>
              </span>
            </div>
          ))}
        </div>

        <h3 style={{ marginTop: '1rem' }}>Topic</h3>
        <div className="la-chips" style={{ flexWrap: 'wrap' }}>
          {[...PW_TOPICS, ...xt].map(t => <button key={t} className={'u-chip' + (topic === t ? ' on' : '')} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}
        </div>
        <div className="u-row" style={{ marginTop: '.5rem' }}>
          <input type="text" value={newT} maxLength={24} placeholder="Add your own topic…" aria-label="Add your own topic" onChange={e => setNewT(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addTopic(); }} style={{ flex: 1, minWidth: 0 }} />
          <button className="u-btn" onClick={addTopic}>＋ Add</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(15rem,1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <h3>Game time</h3>
            <div className="la-chips" style={{ flexWrap: 'wrap' }}>
              {[1, 2, 3, 5, 10].map(m => <button key={m} className={'u-chip' + (!custMin.trim() && mins === m ? ' on' : '')} onClick={() => { setMins(m); setCustMin(''); }}>{m} min</button>)}
              <input type="text" inputMode="numeric" value={custMin} placeholder="Custom (min)" aria-label="Custom minutes" onChange={e => setCustMin(e.target.value.replace(/\D/g, '').slice(0, 2))} style={{ width: '8rem' }} />
            </div>
            <p className="la-q" style={{ margin: '.4rem 0 0' }}>{mmss2((custMin.trim() ? clampN(custMin, 1, 60, mins) : mins) * 60)}</p>
          </div>
          <div>
            <h3>Magic Stick timer</h3>
            <p className="u-muted u-small">The beep comes at a random moment between:</p>
            <div className="u-row" style={{ gap: '.4rem' }}>
              <input type="text" inputMode="numeric" value={tLo} aria-label="Shortest seconds" onChange={e => setTLo(e.target.value.replace(/\D/g, '').slice(0, 3))} style={{ width: '4.5rem', textAlign: 'center' }} />
              <span>–</span>
              <input type="text" inputMode="numeric" value={tHi} aria-label="Longest seconds" onChange={e => setTHi(e.target.value.replace(/\D/g, '').slice(0, 3))} style={{ width: '4.5rem', textAlign: 'center' }} />
              <span>seconds</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <button className={'u-chip' + (second ? ' on' : '')} aria-pressed={second} onClick={() => setSecond(v => !v)}>🥕 Challenge: a 2nd potato (its holder ANSWERS)</button>
        </div>
        {msg && <p className="la-best">{msg}</p>}
        <div className="u-row" style={{ justifyContent: 'center', marginTop: '1rem' }}>
          <button className="u-btn u-main u-big-btn" onClick={start}>▶️ Start the game</button>
        </div>
        <details style={{ marginTop: '.8rem' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 800 }}>How to play</summary>
          <ol style={{ margin: '.4rem 0 0 1.4rem' }}>
            <li>Students pass a real object (a ball, a soft toy…) around the room.</li>
            <li>When the beep sounds, the student holding the 🥔 asks the ALT a question, using a word on the chalkboard.</li>
            <li>Tap the word they used. Each word can only be used the number of times shown, so students must pick different words.</li>
            <li>Challenge: add a second 🥕 potato. Its holder has to ANSWER the question.</li>
          </ol>
        </details>
      </div>
    );
  }

  if (phase === 'done') {
    const tally: Record<string, number> = {}; log.forEach(w => { tally[w] = (tally[w] || 0) + 1; });
    return (
      <div className="act-card" style={{ textAlign: 'center' }}>
        <p className="la-q" style={{ fontSize: 'clamp(1.8rem,6vw,3rem)' }}>{endWhy === 'words' ? '🎉 Every word was used!' : endWhy === 'stopped' ? '🛑 Game stopped' : '⏱️ Time!'}</p>
        <p className="la-q">🥔 Questions asked: <b>{log.length}</b></p>
        {log.length > 0 && <div className="la-chips" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>{Object.keys(tally).map(w => <span key={w} className="u-pill">{wordShow(w)} × {tally[w]}</span>)}</div>}
        <div className="u-row" style={{ justifyContent: 'center', gap: '.6rem', flexWrap: 'wrap', marginTop: '.8rem' }}>
          <button className="u-btn u-main" onClick={start}>🔁 Play again (same settings)</button>
          <button className="u-btn" onClick={() => setPhase('setup')}>⚙️ Settings</button>
          <button className="u-btn" disabled={log.length < 1} onClick={() => ctx.finish(Math.min(log.length, 10), 10, { title: log.length + (log.length === 1 ? ' hot-potato question!' : ' hot-potato questions!') })}>Finish</button>
        </div>
      </div>
    );
  }

  const nLeft = Object.values(counts).reduce((a, b) => a + Math.max(0, b), 0);
  return (
    <div>
      <div className={'la-timer' + (left <= 10 ? ' switch' : '')}>
        <span className="la-big">⏱️ {mmss2(left)}</span>
        <span className="u-muted">Questions: <b>{log.length}</b> · Words left: <b>{nLeft}</b></span>
      </div>
      <div className="act-card" style={{ textAlign: 'center' }}>
        {phase === 'ready' && (
          <>
            {msg && <p className="la-best">{msg}</p>}
            <p className="u-muted">Pass a real object around the room. Students, hold on tight!</p>
            <button className="u-btn u-main u-big-btn" onClick={passIt}>🥔 Pass the potato!</button>
          </>
        )}
        {phase === 'passing' && (
          <>
            <div style={{ fontSize: '4.5rem', animation: 'act-pulse 0.6s infinite' }}>{second ? '🥔🥕' : '🥔'}</div>
            <p className="la-q">Pass it fast…</p>
          </>
        )}
        {phase === 'stop' && (
          <>
            <p className="la-q" style={{ fontSize: 'clamp(2rem,7vw,3.4rem)', color: '#E03131' }}>🛑 STOP!</p>
            <p className="la-q" style={{ fontSize: 'clamp(1.2rem,4vw,1.9rem)' }}>{second ? '🥔 holder ASKS · 🥕 holder ANSWERS' : '🥔 holder asks the ALT a question'}</p>
            <p className="u-muted">Use a word from the chalkboard. Tap the word they used.</p>
            <button className="u-btn" onClick={() => { setMsg('Passing again (no word counted)'); setPhase('ready'); }}>⏭️ Skip, pass again</button>
          </>
        )}
      </div>
      {board(phase === 'stop')}
      <div className="u-row" style={{ justifyContent: 'center', marginTop: '.8rem' }}>
        <button className="u-btn" onClick={() => endGame('stopped')}>🛑 End game</button>
      </div>
    </div>
  );
}

export function MagicStick({ ctx }: { ctx: GameCtx }) {
  const vocab = useMemo(() => {
    const seen = new Set<string>();
    return (ctx.pool.length ? ctx.pool : ctx.all).filter(i => /^[a-z][a-z ’'-]{1,16}$/i.test(i.w) && !seen.has(i.w.toLowerCase()) && (seen.add(i.w.toLowerCase()), true)).slice(0, 24);
  }, [ctx]);
  /* mystery objects: concrete picture words only (not "happy" or "run"), so a real object can match */
  const things = useMemo(() => picWords(ctx).slice(0, 40), [ctx]);

  const [mode, setMode] = useState<MSMode>('classic');
  const [phase, setPhase] = useState<MSPhase>('ready');
  const [cat, setCat] = useState<PromptCat | ''>('');
  const [ex, setEx] = useState(() => rand(EX.What));
  const [showHint, setShowHint] = useState(false);
  const [twist, setTwist] = useState('');
  const [wizardNo, setWizardNo] = useState<number | null>(null);
  const [targetNo, setTargetNo] = useState<number | null>(null);
  const [sizeTxt, setSizeTxt] = useState(() => String(store.get('ms.size', 30))); /* raw text, so "25" can be typed; clamped when used */
  const classSize = Math.max(4, Math.min(45, parseInt(sizeTxt, 10) || 30));
  useEffect(() => { store.set('ms.size', classSize); }, [classSize]); /* remembered for next lesson */
  const [pairs, setPairs] = useState(0);
  const [combo, setCombo] = useState(0);
  const [speedState, setSpeedState] = useState<'idle' | 'run' | 'done'>('idle');
  const [speedLeft, setSpeedLeft] = useState(0);
  const [passLeft, setPassLeft] = useState(0);
  const [mystery, setMystery] = useState<{ w: string; p: string } | null>(null);
  const [peek, setPeek] = useState(false);
  const [mQs, setMQs] = useState<{ q: string }[]>([]);
  const [mq, setMq] = useState('');
  /* v-limits: a word (Who, Can …) can only be used a few times per round, and a Wizard has to try a NEW word each turn,
     so the same question word is not used again and again */
  const [lim, setLim] = useState<number>(() => { const n = Number(store.get('ms.lim', 2)); return n >= 0 && n <= 3 ? n : 2; }); /* 0 = off */
  const [stuLim, setStuLim] = useState<boolean>(() => store.get('ms.stu', true) !== false);
  const [used, setUsed] = useState<Record<string, number>>({});
  const [stuUsed, setStuUsed] = useState<Record<number, string[]>>({});
  const [lastWord, setLastWord] = useState('');
  const [note, setNote] = useState('');
  const tPass = useRef<any>(null);
  const tSpeed = useRef<any>(null);
  const spent = useRef<Set<number>>(new Set()); /* students who already had a turn: everybody gets one before repeats */
  useEffect(() => () => { clearInterval(tPass.current); clearInterval(tSpeed.current); }, []);

  const pickStudent = (not: number | null) => {
    const all: number[] = []; for (let i = 1; i <= classSize; i++) if (i !== not) all.push(i);
    let c = all.filter(i => !spent.current.has(i));
    if (!c.length) { spent.current.clear(); c = all; }
    const n = rand(c); spent.current.add(n); return n;
  };

  const newMystery = () => {
    setMystery(things.length ? rand(things) : rand(MYSTERY_FALLBACK));
    setPeek(false); setMq('');
    setMQs(shuffle(MYSTERY_PROMPTS).slice(0, 5));
  };

  const newRound = () => { setUsed({}); setStuUsed({}); setLastWord(''); setNote(''); };
  /* why a word cannot be called right now ('' = free) */
  const blockedWhy = (w: string): '' | 'full' | 'wiz' | 'last' => {
    if (mode === 'mystery') return '';
    if (lim && (used[w] || 0) >= lim) return 'full';
    if (stuLim && wizardNo != null && (stuUsed[wizardNo] || []).includes(w)) return 'wiz';
    if (lim && w === lastWord) return 'last';
    return '';
  };
  const WHY_TXT = { full: 'Used up this round', wiz: 'This Wizard already used it', last: 'Just used: pick a different word' } as const;

  const chooseMode = (m: MSMode) => {
    newRound();
    clearInterval(tPass.current); clearInterval(tSpeed.current);
    setMode(m); setPhase('ready'); setWizardNo(null); setTargetNo(null);
    setSpeedState('idle'); setSpeedLeft(0); setTwist(''); setShowHint(false); setPeek(false);
    if (m === 'mystery') { setCat('Mystery'); newMystery(); } else { setCat(''); setMystery(null); }
  };

  const startPass = () => {
    clearInterval(tPass.current);
    setPhase('pass'); setWizardNo(null); setTargetNo(null);
    let left = 6 + Math.floor(Math.random() * 5);
    setPassLeft(left);
    sfx.roll(1.1);
    tPass.current = setInterval(() => { /* no side effects inside state updaters */
      left -= 1;
      if (left <= 0) {
        clearInterval(tPass.current);
        setPassLeft(0);
        setWizardNo(pickStudent(null));
        setPhase('wizard');
        sfx.coin(); say('Wizard!');
      } else { setPassLeft(left); if (left <= 3) sfx.tick(); }
    }, 1000);
  };

  const startSpeed = () => {
    clearInterval(tSpeed.current); clearInterval(tPass.current);
    spent.current.clear(); newRound();
    setPairs(0); setCombo(0); setTargetNo(null);
    setWizardNo(pickStudent(null)); setPhase('wizard');
    let left = 60; setSpeedLeft(60); setSpeedState('run');
    sfx.coin(); say('Go!');
    tSpeed.current = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(tSpeed.current);
        setSpeedLeft(0); setSpeedState('done'); setPhase('ready'); setWizardNo(null); setTargetNo(null);
        sfx.boom(); say('Time!');
      } else { setSpeedLeft(left); if (left <= 5) sfx.tick(); }
    }, 1000);
  };

  const pickExample = (c: PromptCat, keepHint = false) => {
    let base: PromptCat = c;
    if (c === 'Mystery') { setCat('Mystery'); setTwist(''); return; }
    setCat(base);
    setEx(rand(EX[base] || EX.What));
    setTwist(mode === 'lateral' ? rand(LATERAL_TWISTS) : '');
    if (!keepHint) setShowHint(false);
  };

  const callCategory = (c?: PromptCat) => {
    let chosen: PromptCat;
    if (c) {
      const why = c === 'Mystery' ? '' : blockedWhy(c);
      if (why) { setNote('🚫 ' + c + ': ' + WHY_TXT[why] + '. Pick another word!'); sfx.bad(); return; }
      chosen = c;
    } else if (mode === 'mystery') chosen = 'Mystery';
    else {
      const all = [...WH, ...AUX] as PromptCat[];
      const free = all.filter(w => !blockedWhy(w));
      if (free.length) { chosen = rand(free); setNote(''); }
      else { newRound(); chosen = rand(all); setNote('🎉 Every word was used. New round!'); }
    }
    if (c) setNote('');
    pickExample(chosen);
    if (chosen === 'Mystery' && !mystery) newMystery();
    if (chosen !== 'Mystery') say(catLabel(chosen));
    sfx.flip();
  };

  const pointAt = () => {
    if (phase === 'wizard' && cat && cat !== 'Mystery' && mode !== 'mystery') { /* the question is being asked: count this word */
      setUsed(u => ({ ...u, [cat]: (u[cat] || 0) + 1 }));
      if (wizardNo != null) setStuUsed(s => ({ ...s, [wizardNo]: [...(s[wizardNo] || []), cat] }));
      setLastWord(cat);
    }
    const t = pickStudent(wizardNo);
    setTargetNo(t); setPhase('answer');
    sfx.tick(); say(`Number ${t}!`);
  };

  /* step 5 of the activity: the classmate who answered takes the stick and becomes the next Wizard */
  const goodPair = () => {
    setPairs(p => p + 1); setCombo(c => c + 1);
    sfx.coin();
    setWizardNo(targetNo); setTargetNo(null); setPhase('wizard');
    if (mode !== 'mystery') { setCat(''); setTwist(''); }
    setShowHint(false);
    if (mode !== 'speed') say('Next Wizard!');
  };

  const freezeSpell = () => { setPhase('freeze'); setCombo(0); sfx.bad(); say('Freeze spell!'); };
  const unfreeze = () => { setPhase('answer'); sfx.good(); };

  const frozen = phase === 'freeze';
  const canFreeze = mode === 'freeze' || mode === 'lateral';
  const speedRun = mode === 'speed' && speedState === 'run';
  const bank = cat && cat !== 'Mystery' ? EX[cat] || EX.What : [];

  return (
    <div className="u-sent act-wrap">
      <Plan title="Magic Stick 🪄" plan={{
        goals: [
          'Students form complete Wh- questions and Yes/No questions with be / can / do while speaking to a real classmate.',
          'Full-sentence answers become automatic through playful pressure and positive freeze-spell recovery.',
          'Lateral and mystery modes force creative, unexpected answers that still use accurate grammar.',
        ],
        tips: [
          'Use a real decorated ruler / pointer / dowel as the physical magic stick. The screen is the Wizard’s spell book.',
          'Pass the stick while music plays or while the screen counts down. When it freezes, the holder is the Wizard.',
          'The screen calls only the category (“Question word: Where”). The Wizard makes up the question; 💡 shows an example if they are stuck.',
          'Freeze Spell mode: an incomplete answer = freeze until a friend helps fix the sentence.',
          'Mystery Box: put a real object in a bag. The screen hides its suggestion; tap “Teacher peek” only for yourself.',
          'Word limits: each question word can be used only 1–3 times per round (the dots show how many are left), and a Wizard must try a new word each turn. Used words turn grey. Tap 🔄 New round to reset.',
        ],
        steps: [
          ['Setup', '1 min', 'Students stand or sit in a circle / rows. One decorated stick ready. Class size set on screen.'],
          ['Pass', '10–15 s', 'Music or countdown. Stick moves. Freeze → Wizard.'],
          ['Spell', 'live', 'Call a category. The Wizard points at a classmate and asks a full question.'],
          ['Answer', 'live', 'The chosen student answers in a full sentence, then takes the stick and becomes the next Wizard.'],
          ['Variations', 'any', 'Switch to Freeze / Mystery / Speed / Lateral modes for extra fun.'],
        ],
      }} />
      <HowTo id="magicstick" grade={ctx.grade} />
      <Criteria
        purpose="Practice real questions and full-sentence answers with a physical prop and a shared screen."
        gap="The Wizard does not know what the classmate will answer; the class does not know the next category."
        build="Students invent their own questions from the prompt category and must answer completely."
      />
      <Dialogue lines={[
        ['A', 'Where do you live?'],
        ['B', 'I live near the park.'],
        ['A', 'Can you swim?'],
        ['B', 'Yes, I can.'],
      ]} />

      {/* Mode picker */}
      <div className="u-row" style={{ flexWrap: 'wrap', gap: '.4rem', justifyContent: 'center', marginBottom: '.6rem' }}>
        {(['classic', 'potato', 'freeze', 'mystery', 'speed', 'lateral'] as const).map(m => (
          <button key={m} className={'u-chip' + (mode === m ? ' on' : '')} onClick={() => chooseMode(m)}>
            {m === 'classic' ? '🪄 Classic' : m === 'potato' ? '🥔 Hot Potato' : m === 'freeze' ? '❄️ Freeze Spell' : m === 'mystery' ? '🎁 Mystery Box' : m === 'speed' ? '⏱️ Speed Round' : '🌀 Lateral'}
          </button>
        ))}
      </div>

      {mode === 'potato' ? <PotatoMode ctx={ctx} /> : (<>
      {mode === 'speed' && speedState !== 'idle' && (
        <div className={'la-timer' + (speedState === 'run' && speedLeft <= 5 ? ' switch' : '')}>
          <span className="la-big">⏱️ {speedState === 'run' ? speedLeft + 's' : 'TIME!'}</span>
          <span className="u-muted">Pairs: <b>{pairs}</b> · Streak: <b>{combo}</b></span>
        </div>
      )}

      {/* Class size + pass / start */}
      <div className="act-card" style={{ textAlign: 'center' }}>
        <div className="u-row" style={{ justifyContent: 'center', gap: '.8rem', flexWrap: 'wrap' }}>
          <span className="u-sel" role="group" aria-label="Class size">
            Class size
            <button className="u-btn" aria-label="One fewer student" onClick={() => setSizeTxt(String(Math.max(4, classSize - 1)))}>−</button>
            <input type="text" inputMode="numeric" pattern="[0-9]*" aria-label="Class size" value={sizeTxt} onChange={e => setSizeTxt(e.target.value.replace(/\D/g, '').slice(0, 2))} onBlur={() => setSizeTxt(String(classSize))} onFocus={e => e.target.select()} style={{ width: '4.6rem', textAlign: 'center', fontSize: '1.2rem', fontWeight: 800 }} />
            <button className="u-btn" aria-label="One more student" onClick={() => setSizeTxt(String(Math.min(45, classSize + 1)))}>+</button>
          </span>
          {phase === 'ready' && (mode === 'speed'
            ? <button className="u-btn u-main u-big-btn" onClick={startSpeed}>{speedState === 'done' ? '🔁 Play again (60 s)' : '▶️ Start 60 seconds!'}</button>
            : <button className="u-btn u-main u-big-btn" onClick={startPass}>🪄 Pass the Magic Stick!</button>)}
          {phase === 'pass' && <div className="la-q" style={{ margin: 0 }}>✨ Passing… {passLeft}</div>}
          {phase === 'wizard' && !speedRun && <button className="u-btn" onClick={startPass}>🪄 Pass the stick again</button>}
        </div>

        {phase === 'pass' && <div style={{ fontSize: '4rem', animation: 'act-pulse 0.6s infinite', margin: '.4rem 0' }}>🪄</div>}

        {(phase === 'wizard' || phase === 'answer' || phase === 'freeze') && wizardNo != null && (
          <div style={{ margin: '.6rem 0' }}>
            <p className="la-q" style={{ fontSize: 'clamp(1.8rem,6vw,3rem)' }}>🧙 Wizard: Student <span style={{ color: 'var(--c, #7c3aed)' }}>#{wizardNo}</span></p>
            {targetNo != null && <p className="la-q" style={{ fontSize: 'clamp(1.4rem,4vw,2.2rem)' }}>👉 Points at #{targetNo}</p>}
            {frozen && <p className="la-q" style={{ color: '#3b82f6' }}>❄️ FREEZE SPELL! A friend helps fix the sentence.</p>}
            {phase === 'wizard' && <button className="u-btn u-main u-big-btn" onClick={pointAt}>👉 Point at a classmate</button>}
          </div>
        )}
      </div>

      {/* Category (the teacher's call) + optional example */}
      <div className="act-card">
        <h3 style={{ textAlign: 'center' }}>Spell Book — call a category</h3>
        {mode !== 'mystery' ? (
          <div className="u-row" style={{ justifyContent: 'center', gap: '.5rem', flexWrap: 'wrap', marginBottom: '.5rem' }}>
            <span className="u-sel" role="group" aria-label="How many times each word can be used">
              🔒 Each word
              {[1, 2, 3, 0].map(n => <button key={n} className={'u-chip' + (lim === n ? ' on' : '')} aria-pressed={lim === n} onClick={() => { setLim(n); store.set('ms.lim', n); }}>{n === 0 ? 'No limit' : n + '×'}</button>)}
            </span>
            <button className={'u-chip' + (stuLim ? ' on' : '')} aria-pressed={stuLim} onClick={() => { const v = !stuLim; setStuLim(v); store.set('ms.stu', v); }}>👤 New word for each Wizard</button>
            <button className="u-btn" onClick={newRound}>🔄 New round</button>
          </div>
        ) : <p className="u-muted u-small" style={{ textAlign: 'center' }}>Word limits are off in Mystery Box.</p>}
        {note && <p className="la-best" style={{ textAlign: 'center', margin: '.3rem 0' }}>{note}</p>}
        <div className="la-chips" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          {([...WH, ...AUX] as PromptCat[]).map(w => {
            const why = blockedWhy(w); const left = lim ? Math.max(0, lim - (used[w] || 0)) : 0;
            return (
              <button key={w} className={'u-chip' + (cat === w ? ' on' : '')} disabled={!!why} aria-disabled={!!why}
                title={why ? WHY_TXT[why] : undefined} style={why ? { opacity: .4, textDecoration: 'line-through' } : undefined} onClick={() => callCategory(w)}>
                {w}{lim > 0 && mode !== 'mystery' && <span aria-label={left + ' left'} style={{ fontSize: '.6em', marginLeft: '.35rem', letterSpacing: '.05em' }}>{'●'.repeat(left) + '○'.repeat(lim - left)}</span>}
              </button>
            );
          })}
          {mode === 'mystery' && <button className={'u-chip' + (cat === 'Mystery' ? ' on' : '')} onClick={() => callCategory('Mystery')}>🎁 Mystery</button>}
          <button className="u-chip" onClick={() => callCategory()}>🎲 Random</button>
        </div>

        {!cat && <p className="u-muted" style={{ textAlign: 'center', marginTop: '.8rem' }}>Tap a category (or 🎲) — the Wizard makes up the question!</p>}

        {cat && cat !== 'Mystery' && (
          <div style={{ marginTop: '.8rem', textAlign: 'center' }}>
            <p className="la-q" style={{ fontSize: 'clamp(1.6rem,5vw,2.6rem)' }}>{catLabel(cat)}</p>
            {twist && <p className="la-best" style={{ marginTop: '.5rem' }}>🌀 Twist: {twist}</p>}
            <div className="u-row" style={{ justifyContent: 'center', marginTop: '.4rem' }}>
              <button className="u-btn" onClick={() => setShowHint(h => !h)}>{showHint ? '🙈 Hide example' : '💡 Need an idea?'}</button>
              {showHint && <button className="u-btn" onClick={() => pickExample(cat, true)}>🔄 Another example</button>}
            </div>
            {showHint && (
              <div style={{ marginTop: '.5rem' }}>
                <p className="la-q" style={{ fontSize: 'clamp(1.2rem,4vw,1.9rem)' }}>{ex.q} <button className="la-say" onClick={() => say(ex.q)} aria-label="Hear it">🔊</button></p>
                <p className="u-muted"><b>Model answer:</b> {ex.a}</p>
                {bank.length > 1 && (
                  <div className="la-chips" style={{ marginTop: '.4rem', justifyContent: 'center' }}>
                    {bank.map((e, i) => <button key={i} className="u-chip" onClick={() => { setEx(e); say(e.q); }}>{e.q}</button>)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {mode === 'mystery' && (
          <div style={{ marginTop: '.8rem', textAlign: 'center' }}>
            <p className="la-q" style={{ fontSize: 'clamp(1.4rem,4.5vw,2.2rem)' }}>🎁 Mystery Box</p>
            <p className="u-muted">Put a real object in a bag. Ask questions to find out what it is!</p>
            {mystery && (
              <p className="u-small u-muted">
                Teacher only:{' '}
                {peek ? <b>{isEmoji(mystery.p) ? mystery.p + ' ' : ''}{mystery.w}</b> : <b>• • • • •</b>}{' '}
                <button className="u-btn" onClick={() => setPeek(p => !p)}>{peek ? '🙈 Hide' : '👀 Teacher peek'}</button>
              </p>
            )}
            {mq && <p className="la-q" style={{ fontSize: 'clamp(1.2rem,4vw,1.9rem)' }}>{mq}</p>}
            <div className="la-chips" style={{ justifyContent: 'center', marginTop: '.4rem' }}>
              {mQs.map((m, i) => <button key={i} className="u-chip" onClick={() => { setMq(m.q); say(m.q); }}>{m.q}</button>)}
            </div>
            <div className="u-row" style={{ justifyContent: 'center', marginTop: '.5rem' }}>
              <button className="u-btn" onClick={newMystery}>🎁 New mystery</button>
            </div>
          </div>
        )}
      </div>

      {/* Judge the current pair */}
      {(phase === 'answer' || phase === 'freeze') && (
        <div className="act-card" style={{ textAlign: 'center' }}>
          <p className="u-muted">{frozen ? 'Frozen! Wait for a friend to help.' : 'Did they answer in a full sentence?'}</p>
          <div className="u-row" style={{ justifyContent: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
            <button className="u-btn u-main u-big-btn" disabled={frozen} onClick={goodPair}>✅ Full sentence! Next Wizard</button>
            {phase === 'answer' && <button className="u-btn" onClick={pointAt}>🔀 Someone else (absent?)</button>}
            {canFreeze && !frozen && <button className="u-btn" onClick={freezeSpell}>❄️ Freeze spell</button>}
            {frozen && <button className="u-btn u-main" onClick={unfreeze}>✨ Friend helped — Unfreeze!</button>}
          </div>
        </div>
      )}

      {/* Quick reference board */}
      <details className="act-card" style={{ marginTop: '.6rem' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 800 }}>📋 Quick reference (tap to expand)</summary>
        <div style={{ display: 'grid', gap: '.6rem', marginTop: '.6rem', fontSize: '.95rem' }}>
          <div><b>Wh- words:</b> Who · What · Where · When · Why</div>
          <div><b>Be:</b> Am / Is / Are … ? → Yes, I am. / No, I am not.</div>
          <div><b>Can:</b> Can you / he / we … ? → Yes, I can. / No, I cannot.</div>
          <div><b>Do:</b> Do / Does … ? → Yes, I do. / No, I do not. · Yes, she does. / No, she does not.</div>
          {vocab.length > 0 && (
            <div>
              <b>Unit words you can use:</b>
              <div className="la-chips" style={{ marginTop: '.3rem' }}>
                {vocab.slice(0, 12).map(v => <span key={v.w} className="u-pill">{v.w}</span>)}
              </div>
            </div>
          )}
        </div>
      </details>

      <div className="u-row" style={{ marginTop: '1rem' }}>
        <span className="u-muted">Pairs: <b>{pairs}</b> · Streak: <b>{combo}</b></span>
        <button className="u-btn" disabled={pairs < 1} onClick={() => { clearInterval(tPass.current); clearInterval(tSpeed.current); ctx.finish(Math.min(pairs, 10), 10, { title: pairs + (pairs === 1 ? ' magic pair!' : ' magic pairs!') }); }}>
          Finish
        </button>
      </div>
      </>)}
    </div>
  );
}

export const FUN_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { alibi: Alibi, twin: FindTwin, island: DesertIsland, escape: EscapeRoom, fortunately: FortunatelyGame, magicstick: MagicStick };
