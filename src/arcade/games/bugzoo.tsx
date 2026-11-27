// @ts-nocheck -- checked by bugzoo.test.tsx; skip strict type rules like the other game files
/* 🐛 Bug Zoo (26 Nov 2026), from the 🔍 MISCONCEPTION MAP of Renjith's resources sheet (MIS-01 to MIS-20).
   Each typical learner error is a little creature caught in a jar. To set it free: 🔎 spot the word where the bug hides,
   🏷️ name the bug, 🔧 fix the sentence. The jar opens and the creature flies home; freed bugs stay free on this device,
   so the zoo grows over the year. Each bug shows the sheet's memory picture (the "anchor") and question, its Grammar Roots
   box, and the Hidden English mystery that explains it. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { HIDDEN_DISCOVERIES } from '../universe/hiddenEnglishData';
import './bugzoo.css';
import { BugHunt } from './bughunt';

export type Bug = { id: string; e: string; name: string; ja: string; band: 'es' | 'jhs'; bad: string; good: string; wrong: string; spot: number[];
  kind: string; anchor: string; ask: string; box: number; mystery?: string };
/* spot = the word positions (0-based, split on spaces) where the bug hides; any one of them counts */
export const BUGS: Bug[] = [
  { id: 'MIS-01', e: '🐌', name: 'Country Snail', ja: 'くにカタツムリ', band: 'es', bad: 'Hello, I am Japan.', good: 'Hello, I’m from Japan.', wrong: 'Hello, I am in Japan from.', spot: [2, 3],
    kind: '“from” is missing before a country', anchor: 'Two-point gestures: hand on chest = “I am Ken.” Arm pointing out = “I’m from Japan.”', ask: 'Are you the whole country of Japan, or do you live in Japan?', box: 1 },
  { id: 'MIS-02', e: '🐍', name: 'Missing-S Snake', ja: 'Sなしヘビ', band: 'es', bad: 'I have three cat.', good: 'I have three cats.', wrong: 'I have three cates.', spot: [3],
    kind: 'the plural -s is missing', anchor: 'The Hissing Plural Snake: an S snake wraps around every “more than one” word: cat-sss!', ask: 'Is there only one cat, or a family of cats? Where is the hissing S?', box: 2, mystery: 'mystery-fish' },
  { id: 'MIS-03', e: '🦀', name: 'Is-Crab', ja: 'isガニ', band: 'es', bad: 'My initials is K.T.', good: 'My initials are K.T.', wrong: 'My initial are K.T.', spot: [2],
    kind: '“is” used for more than one thing', anchor: 'Letter counting: circle K (1) and T (2). Two letters = ARE, never IS!', ask: 'How many letters are in your initials? One or two?', box: 1, mystery: 'mystery-favorite-fruit-is-apples' },
  { id: 'MIS-04', e: '🦘', name: '-ing Kangaroo', ja: 'ingカンガルー', band: 'es', bad: 'Let’s playing soccer!', good: 'Let’s play soccer!', wrong: 'Let’s to play soccer!', spot: [1],
    kind: '-ing after “Let’s”', anchor: 'The Base Verb Trampoline: “Let’s” only bounces the clean base verb: Let’s play! Let’s go!', ask: 'Does “Let’s” want the clean action word or the -ing word?', box: 7 },
  { id: 'MIS-05', e: '🐞', name: 'In-On Ladybug', ja: 'in・onテントウ', band: 'es', bad: 'My birthday is in May 5th.', good: 'My birthday is on May 5th.', wrong: 'My birthday is at May 5th.', spot: [3],
    kind: 'the wrong time word (in / on / at)', anchor: 'Big room vs. stepping tile: “in” is the big May room; “on” is one day tile, May 5th.', ask: 'Is May 5th the whole month, or one day?', box: 5, mystery: 'mystery-at-on-in-time' },
  { id: 'MIS-06', e: '🪲', name: 'Two-Engine Beetle', ja: 'ダブルエンジン虫', band: 'jhs', bad: 'I am play tennis.', good: 'I play tennis.', wrong: 'I am plays tennis.', spot: [1],
    kind: 'be-verb AND action verb together', anchor: 'Two-Engine Car: a sentence runs on a be-verb engine (am) OR an action engine (play). Two engines = crash!', ask: 'Are you doing an action, or saying who you are? Pick ONE engine!', box: 1, mystery: 'mystery-are-you-like' },
  { id: 'MIS-07', e: '🐝', name: 'Buzzless Bee', ja: 'ブンブンしないハチ', band: 'jhs', bad: 'He like music.', good: 'He likes music.', wrong: 'He liking music.', spot: [1],
    kind: 'he / she / it without -s', anchor: 'The He/She/It Alarm Bell: when one other person does the action, the bell rings: -s!', ask: 'Who is doing the action: you, me, or one other person?', box: 23, mystery: 'mystery-he-plays-third-person-s' },
  { id: 'MIS-08', e: '🐜', name: 'Backpack Ant', ja: 'リュックのアリ', band: 'jhs', bad: 'Did you went to Tokyo?', good: 'Did you go to Tokyo?', wrong: 'Did you goes to Tokyo?', spot: [2],
    kind: 'past tense twice after “did”', anchor: 'The Tense Backpack: “Did” already carries the past backpack. The main verb travels light: go.', ask: 'Did “Did” already take the past backpack? Why is “went” carrying it too?', box: 16, mystery: 'mystery-did-you-went' },
  { id: 'MIS-09', e: '🦎', name: 'Pointy Gecko', ja: 'ゆびさしヤモリ', band: 'jhs', bad: 'There is my cat on the bed.', good: 'My cat is on the bed.', wrong: 'There my cat is on the bed.', spot: [0, 1],
    kind: '“There is” used for something already known', anchor: 'The Stage Curtain: “There is” opens the curtain on a NEW actor. Your own cat is not new: “My cat is…”.', ask: 'Are you telling me something new exists, or where your cat is?', box: 24, mystery: 'mystery-there-is-a-cat' },
  { id: 'MIS-10', e: '🦂', name: 'Bridge Scorpion', ja: 'はし渡りサソリ', band: 'jhs', bad: 'I will give you to a present.', good: 'I will give you a present.', wrong: 'I will give a present you.', spot: [4],
    kind: 'an extra “to” after the person', anchor: 'The Toll Bridge: person first = express lane, no bridge (give you a present). Thing first = pay the “to” bridge (give a present to you).', ask: 'Did the person come first? Then no bridge!', box: 32, mystery: 'mystery-give-him-a-book' },
  { id: 'MIS-11', e: '🦟', name: 'Future Mosquito', ja: 'みらいカ', band: 'jhs', bad: 'When I will come home, I will call you.', good: 'When I come home, I will call you.', wrong: 'When I came home, I will call you.', spot: [2],
    kind: '“will” inside a when / if part', anchor: 'The When/If Freeze Room: inside the “when” room, time freezes in the present. No future machines allowed!', ask: 'Are you inside the “when” room? Does it allow “will”?', box: 29, mystery: 'mystery-if-it-rains-not-will' },
  { id: 'MIS-12', e: '🐢', name: 'Wrong-Light Turtle', ja: 'しんごうカメ', band: 'jhs', bad: 'You don’t have to smoke here. (It is not allowed!)', good: 'You must not smoke here.', wrong: 'You must smoke here.', spot: [1, 2, 3],
    kind: '“don’t have to” used for “not allowed”', anchor: 'Yellow light vs. brick wall: “don’t have to” = free choice 🟡. “must not” = a wall, forbidden 🧱.', ask: 'Can you do it if you really want to? If NO, don’t say “don’t have to”!', box: 25, mystery: 'mystery-dont-have-to-vs-must-not' },
  { id: 'MIS-13', e: '🦋', name: 'Camera Moth', ja: 'カメラガ', band: 'jhs', bad: 'Mt. Fuji is climb by many people.', good: 'Mt. Fuji is climbed by many people.', wrong: 'Mt. Fuji climbed by many people.', spot: [3],
    kind: 'the passive without its -ed form', anchor: 'The Camera Spotlight: film the mountain, and the mountain is the subject: is + climbED.', ask: 'Who is the hero of the story: the people or the mountain?', box: 34, mystery: 'mystery-window-was-broken' },
  { id: 'MIS-14', e: '🕷️', name: 'Yesterday Spider', ja: 'きのうグモ', band: 'jhs', bad: 'I have seen him yesterday.', good: 'I saw him yesterday.', wrong: 'I have saw him yesterday.', spot: [1, 2],
    kind: 'present perfect with a finished time', anchor: 'Open door vs. locked box: “yesterday” is a locked box in the past, so “have seen” (open to now) can’t go in.', ask: 'Is “yesterday” finished and locked?', box: 35, mystery: 'mystery-when-have-you-arrived' },
  { id: 'MIS-15', e: '🐙', name: 'Gift-Box Octopus', ja: 'プレゼントダコ', band: 'jhs', bad: 'Do you know where does he live?', good: 'Do you know where he lives?', wrong: 'Do you know where he does live?', spot: [4],
    kind: 'question order inside “Do you know…”', anchor: 'The Politeness Gift Box: “Do you know…” is the wrapping. Inside the box, the question calms down to normal order.', ask: 'Is the question inside a polite wrapper?', box: 37, mystery: 'mystery-indirect-question-order' },
  { id: 'MIS-16', e: '🦗', name: 'Ghost Cricket', ja: 'おばけコオロギ', band: 'jhs', bad: 'The boy run in the park is Ken.', good: 'The boy running in the park is Ken.', wrong: 'The boy runs in the park is Ken.', spot: [2],
    kind: 'the -ing describer lost its -ing', anchor: 'The Ghost Eraser: the ghost erases only “who is”. The -ing running shoes must stay on!', ask: 'Did you leave the -ing shoes on the boy?', box: 40, mystery: 'mystery-invisible-who-is' },
  { id: 'MIS-17', e: '🐛', name: 'Extra-Seat Caterpillar', ja: 'せきとりイモムシ', band: 'jhs', bad: 'This is the book which I read it.', good: 'This is the book which I read.', wrong: 'This is the book it which I read.', spot: [7],
    kind: 'an extra “it” after a relative clause', anchor: 'The Empty Train Seat: “the book” moved to the front of the train, so its seat after “read” stays empty.', ask: 'Where did “the book” move? Is its seat after “read” empty?', box: 41, mystery: 'mystery-the-book-i-bought' },
  { id: 'MIS-18', e: '🦇', name: 'Dream Bat', ja: 'ゆめコウモリ', band: 'jhs', bad: 'I wish I have a dog.', good: 'I wish I had a dog.', wrong: 'I wish I will have a dog.', spot: [3],
    kind: '“wish” without stepping back in time', anchor: 'The Reality Step Backward: a dream about now takes one big step back: have → had.', ask: 'Can you have a dog now? If not, step back!', box: 42, mystery: 'mystery-wish-vs-hope' },
  { id: 'MIS-19', e: '🐸', name: 'Megaphone Frog', ja: 'メガホンガエル', band: 'jhs', bad: 'I was very exciting at the game.', good: 'I was very excited at the game.', wrong: 'I was very excite at the game.', spot: [3],
    kind: '-ing feeling word for the person who feels it', anchor: 'Heart arrow vs. megaphone: feeling INTO your heart = -ed (excited). Blasting OUT to others = -ing (exciting).', ask: 'Are you sending excitement out, or feeling it in your heart?', box: 5, mystery: 'mystery-exciting-vs-excited' },
  { id: 'MIS-20', e: '🦔', name: 'Lonely-Than Hedgehog', ja: 'ひとりぼっちハリネズミ', band: 'jhs', bad: 'Soccer is popular than tennis.', good: 'Soccer is more popular than tennis.', wrong: 'Soccer is popularer than tennis.', spot: [1, 2],
    kind: '“more” is missing before a long word', anchor: 'The Best-Friends Handshake: “than” never comes without its friend “more” (or -er).', ask: 'Can “than” stand alone without “more”?', box: 33, mystery: 'mystery-more-fun-not-funner' },
];
const KEY = 'bugzoo.free';
export const loadFree = (): string[] => { try { const v = store.get<string[]>(KEY, []); return Array.isArray(v) ? v : []; } catch { return []; } };
const saveFree = (v: string[]) => { try { store.set(KEY, v); } catch { /* ignore */ } };
const gradeOfHash = () => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } };
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
export const mysteryOf = (b: Bug) => (b.mystery ? HIDDEN_DISCOVERIES.find(d => d.id === b.mystery) : undefined);
export function nameOptions(b: Bug): string[] { return shuffle([b.kind, ...shuffle(BUGS.filter(x => x.id !== b.id && x.kind !== b.kind)).slice(0, 2).map(x => x.kind)]); }

export function Jar({ b, free, onOpen, big, lit, style }: { b: Bug; free: boolean; onOpen?: () => void; big?: boolean; lit?: boolean; style?: any }) {
  return (
    <button type="button" style={style} className={'bz-jar' + (free ? ' is-free' : '') + (big ? ' is-big' : '') + (lit ? ' is-lit' : '')} onClick={onOpen} aria-label={`${b.name}${free ? ' (free!)' : ''}${lit ? ' (sniffed in your writing!)' : ''}: ${b.bad}`}>
      <span className="bz-lid" aria-hidden="true" />
      <span className="bz-glass" aria-hidden="true">{!free && <span className="bz-critter">{b.e}</span>}{free && <span className="bz-leaf">🌿</span>}</span>
      {free && <span className="bz-flyer" aria-hidden="true">{b.e}</span>}
      <span className="bz-tag"><b>{b.name}</b><small>{b.id}</small></span>
    </button>
  );
}

/* one bug: spot → name → fix → free */
export function Case({ b, ctx, onDone }: { b: Bug; ctx: GameCtx; onDone: (pts: number) => void }) {
  const words = b.bad.split(' ');
  const [step, setStep] = useState<'spot' | 'name' | 'fix' | 'free'>('spot');
  const [tries, setTries] = useState(0); const [pts, setPts] = useState(0); const [miss, setMiss] = useState<number | string | null>(null); const [hint, setHint] = useState(false);
  const names = useMemo(() => nameOptions(b), [b]);
  const fixes = useMemo(() => shuffle([b.good, b.bad.replace(/\s*\(.*\)$/, ''), b.wrong]), [b]);
  const timer = useRef<any>(null); useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { say(b.bad.replace(/\s*\(.*\)$/, '')); }, [b]);
  const next = (s: typeof step, ok: boolean) => { if (ok && tries === 0) setPts(p => p + 1); setTries(0); setMiss(null); setHint(false); setStep(s); };
  const wrongTry = (m: number | string) => { sfx.bad(); setTries(t => t + 1); setMiss(m); setHint(true); clearTimeout(timer.current); timer.current = setTimeout(() => setMiss(null), 700); };
  const m = mysteryOf(b);
  return (
    <div className="bz-case">
      <div className="bz-casehead"><Jar b={b} free={step === 'free'} big /><div>
        <h3>{b.e} {b.name} <span lang="ja">{b.ja}</span></h3>
        <ol className="bz-steps"><li className={step === 'spot' ? 'is-cur' : 'is-done'}>🔎 Spot</li><li className={step === 'name' ? 'is-cur' : step === 'spot' ? '' : 'is-done'}>🏷️ Name</li><li className={step === 'fix' ? 'is-cur' : step === 'free' ? 'is-done' : ''}>🔧 Fix</li><li className={step === 'free' ? 'is-cur' : ''}>🦋 Free</li></ol>
      </div></div>
      {step !== 'free' && <p className="bz-bad">{step === 'spot'
        ? words.map((w, i) => <button key={i} type="button" className={'bz-word' + (miss === i ? ' is-no' : '')} onClick={() => { if (b.spot.includes(i)) { sfx.good(); next('name', true); } else wrongTry(i); }}>{w}</button>)
        : words.map((w, i) => <span key={i} className={'bz-word' + (b.spot.includes(i) ? ' is-bug' : '')}>{w}</span>)}</p>}
      {step === 'spot' && <p className="bz-q">🔎 Tap the word where the bug is hiding! <span lang="ja">まちがいのある単語をタップ！</span></p>}
      {step === 'name' && <><p className="bz-q">🏷️ What kind of bug is it? <span lang="ja">どんなまちがい？</span></p>
        <div className="bz-opts">{names.map(n => <button key={n} type="button" className={'bz-opt' + (miss === n ? ' is-no' : '')} onClick={() => { if (n === b.kind) { sfx.good(); next('fix', true); } else wrongTry(n); }}>{n}</button>)}</div></>}
      {step === 'fix' && <><p className="bz-q">🔧 Which sentence sets it free? <span lang="ja">正しい文はどれ？</span></p>
        <div className="bz-opts">{fixes.map(f => <button key={f} type="button" className={'bz-opt' + (miss === f ? ' is-no' : '')} onClick={() => {
          if (f === b.good) { sfx.win(); say(b.good); ctx.record(b.good, tries === 0); next('free', true); const fr = loadFree(); if (!fr.includes(b.id)) saveFree([...fr, b.id]); } else wrongTry(f);
        }}>{f}</button>)}</div></>}
      {hint && step !== 'free' && <p className="bz-hint">💭 {b.ask}</p>}
      {step === 'free' && <div className="bz-freed">
        <p className="bz-good">✅ {b.good}</p>
        <p className="bz-anchor">🧠 <b>Remember:</b> {b.anchor}</p>
        <p className="bz-links">🌳 Grammar Roots: box {b.box}{m ? <> · 🔬 Learn more in Hidden English: <b>#{m.number} {m.title}</b></> : null}</p>
        <button type="button" className="bz-go" onClick={() => onDone(pts)}>Back to the zoo ➜</button>
      </div>}
    </div>
  );
}

export function BugZoo({ ctx }: { ctx: GameCtx }) {
  const g = ctx.grade || gradeOfHash();
  const [band, setBand] = useState<'es' | 'jhs'>(g && g <= 6 ? 'es' : 'jhs');
  const [free, setFree] = useState<string[]>(loadFree);
  const [open, setOpen] = useState<Bug | null>(null);
  const [score, setScore] = useState(0); const [done, setDone] = useState(0);
  const [hunt, setHunt] = useState(false);
  const shown = BUGS.filter(b => b.band === band || (band === 'es' && b.id === 'MIS-19'));
  if (hunt) return <BugHunt ctx={ctx} onBack={() => { setHunt(false); setFree(loadFree()); }} />;
  if (open) return <div className="bz-wrap"><Case key={open.id} b={open} ctx={ctx} onDone={p => { setScore(s => s + p); setDone(d => d + 1); setFree(loadFree()); setOpen(null); }} /></div>;
  const caught = shown.filter(b => !free.includes(b.id));
  return (
    <div className="bz-wrap">
      <div className="bz-head">
        <div><h2>🐛 Bug Zoo</h2><p>Grammar bugs are stuck in jars! Spot the bug, name it and fix the sentence to set it free. <span lang="ja">まちがい虫を見つけて、名前をつけて、文を直して、にがしてあげよう！</span></p></div>
        <div className="bz-count"><b>{free.length}</b> / {BUGS.length}<small>bugs freed</small></div>
      </div>
      <div className="bz-bar">
        <button type="button" className={'bz-tab' + (band === 'es' ? ' is-on' : '')} onClick={() => setBand('es')}>🎒 Elementary bugs</button>
        <button type="button" className={'bz-tab' + (band === 'jhs' ? ' is-on' : '')} onClick={() => setBand('jhs')}>🏫 Junior high bugs</button>
        {caught.length > 0 && <button type="button" className="bz-go" onClick={() => setOpen(shuffle(caught)[0])}>🎲 Catch a random bug</button>}
        <button type="button" className="bz-go is-quiet" onClick={() => setHunt(true)}>🐽 Check my own writing</button>
        {done > 0 && <button type="button" className="bz-go is-quiet" onClick={() => ctx.finish(score, done * 3, { title: 'Bug Zoo' })}>Finish 🏁</button>}
      </div>
      <div className="bz-shelf">{shown.map(b => <Jar key={b.id} b={b} free={free.includes(b.id)} onOpen={() => { sfx.good(); setOpen(b); }} />)}</div>
      {caught.length === 0 && <p className="bz-allfree">🎉 Every bug on this shelf is free! Tap a jar to practise again.</p>}
    </div>
  );
}
export const BUG_ZOO_GAMES = { bugzoo: BugZoo };
