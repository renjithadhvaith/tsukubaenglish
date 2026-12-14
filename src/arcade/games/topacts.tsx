// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: ALTopedia's highest-rated ES/JHS ideas, rebuilt as LANGUAGE ACTIVITIES.
   Spyfall, The Game of Saying "Huh", Prepositions with Mewo / Where are the Pokemon, Draw My Dream Friend /
   Badly Drawn Animals, MRI Quiz, Haunted House (Choose Your Own Adventure). New implementations, credited in each plan. */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { unitLines } from '../data/unitActs';
import { CLAY_ZOOM_SET, ClayImg, clayZoomUrl } from './clayart';
import { HowTo, IMG } from './howto';
const Mewo3D = lazy(() => import('./mewo3d'));
const Friend3D = lazy(() => import('./dreamfriend3d')); /* 🎨🧊 the clay dream friend, built on Reveal (Dec 2026) */ /* 🧊 the 3D clay room loads only when shown (Dec 2026) */
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const has3D = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Criteria, Dialogue, Plan } from './langacts';
import './activities.css';
import { VocabularyEmoji } from '../components/vocabemoji';
import { CuteLoader } from '../components/CuteLoader';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const lvl = (ctx: GameCtx) => (ctx.grade >= 9 ? 3 : ctx.grade >= 8 ? 2 : ctx.grade >= 7 ? 1 : ctx.grade >= 5 ? 0 : -1);
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
const art = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
function picWords(ctx: GameCtx): Item[] { const s = new Set<string>(); return ctx.pool.filter(i => isEmoji(i.p) && /^[a-z][a-z ]{1,16}$/.test(i.w) && !/weather|feeling|time|number|day|month|date|greeting|expression|color/i.test(i.group) && !s.has(i.w) && (s.add(i.w), true)); }
function useTimer() {
  const [left, setLeft] = useState(0); const t = useRef<any>(null);
  useEffect(() => () => clearInterval(t.current), []);
  return { left, start: (s: number, end?: () => void) => { setLeft(s); clearInterval(t.current); t.current = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t.current); sfx.boom(); end?.(); return 0; } if (l <= 4) sfx.tick(); return l - 1; }), 1000); }, stop: () => { clearInterval(t.current); setLeft(0); } };
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* =====================================================================
   1. 🕵️ SPYFALL: everyone knows the place… except the spy
   ===================================================================== */
const PLACES: [string, string][] = [['school cafeteria', '🍛'], ['hospital', '🏥'], ['zoo', '🦁'], ['beach', '🏖️'], ['airport', '✈️'], ['convenience store', '🏪'], ['onsen', '♨️'], ['movie theater', '🎬'], ['space station', '🚀'], ['library', '📚'], ['amusement park', '🎢'], ['police station', '🚓'], ['ramen shop', '🍜'], ['soccer stadium', '🏟️'], ['pirate ship', '🏴‍☠️'], ['music room', '🎹']];
const SPY_Q: Record<number, string[]> = {
  [-1]: ['Is it big?', 'Is it an animal?', 'Can you eat it?', 'Do you like it?', 'What color is it?', 'Do you have it?'],
  0: ['Can you eat there?', 'What do you do there?', 'Is it in Tsukuba?', 'Do you go there often?', 'What can you see there?', 'Do you like it?'],
  1: ['What do people do there?', 'Do you go there on weekends?', 'What do you wear there?', 'What can you buy there?', 'Is it noisy?', 'Do you like it?'],
  2: ['What are people doing there now?', 'When did you go there last?', 'What do you have to do there?', 'Is it bigger than our school?', 'Will you go there this year?', 'What do you need there?'],
  3: ['Have you ever been there?', 'How long do people stay there?', 'What would you do if you lived there?', 'Who works there?', 'What is it famous for?', 'Is it a place where people relax?'],
};
export function Spyfall({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx); const unitMode = L <= -1;
  const words = useMemo(() => picWords(ctx), [ctx]);
  const deck = useMemo(() => (unitMode && words.length >= 6 ? words.slice(0, 12).map(i => [i.w, i.p] as [string, string]) : PLACES), [unitMode, words]);
  const [np, setNp] = useState(5); const [game, setGame] = useState(() => ({ place: rand(deck), spy: Math.floor(Math.random() * 5) })); const [peek, setPeek] = useState(-1); const [seen, setSeen] = useState<Record<number, boolean>>({}); const [phase, setPhase] = useState<'peek' | 'ask' | 'vote' | 'end'>('peek'); const [votes, setVotes] = useState<number[]>([]); const [result, setResult] = useState(''); const T = useTimer(); const hold = useRef<any>(null);
  useEffect(() => () => clearTimeout(hold.current), []);
  const fresh = (n = np) => { setGame({ place: rand(deck), spy: Math.floor(Math.random() * n) }); setSeen({}); setPeek(-1); setPhase('peek'); setVotes([]); setResult(''); T.stop(); };
  const look = (i: number) => { setPeek(i); setSeen(s => ({ ...s, [i]: true })); sfx.flip(); clearTimeout(hold.current); hold.current = setTimeout(() => setPeek(-1), 5000); };
  const top = votes.length ? votes.indexOf(Math.max(...votes)) : -1;
  const noun = unitMode ? 'secret word' : 'place';
  return (
    <div className="u-sent act-wrap">
      <Plan title="Spyfall" plan={{ goals: ['Every player secretly sees the same ' + noun + ', except ONE spy. Players ask each other questions to find the spy, without making the ' + noun + ' too obvious.', 'The spy listens carefully and tries to guess the ' + noun + '.'], tips: ['Pass the tablet: each player taps their number, peeks (5 seconds) and passes it on. Others look away.', 'Answers must be true for the ' + noun + ' but not too clear: “Many people go there.”', 'The spy bluffs! If voted out, the spy can still win by guessing the ' + noun + '.', 'Groups of 4–7. ' + (unitMode ? 'ES: the secret is a unit word; questions are simple.' : 'JHS questions match the grade’s grammar.'), 'Idea: the board game “Spyfall”, popular on ALTopedia (JHS top 25).'], steps: [['Peek', '1 min', 'Each player peeks at their card.'], ['Ask', '4–5 min', 'Players take turns asking anyone one question.'], ['Vote', '1 min', '“I think ___ is the spy because…” Tap votes.'], ['Reveal', '1 min', 'If the spy is caught, they guess the ' + noun + ' from the list.']] }} />
      <HowTo id="spyfall" grade={ctx.grade} />
      <Criteria purpose="Find the spy (or, as the spy, find the place)." gap="Only the spy doesn’t know the place; nobody knows who the spy is." build="Players invent careful questions and answers that are true but not obvious, and give reasons for their votes." />
      <Dialogue lines={[['A', unitLines('spyfall', SPY_Q[L] || SPY_Q[0])[0]], ['B', 'Hmm… yes, many people do.'], ['A', 'I think you are the spy!'], ['B', 'No! I’m not! Ask me again!']]} />
      <div className="u-row"><label className="u-sel">Players <select value={np} onChange={e => { setNp(+e.target.value); fresh(+e.target.value); }}>{[3, 4, 5, 6, 7, 8].map(n => <option key={n}>{n}</option>)}</select></label><button className="u-btn" onClick={() => fresh()}>🔄 New game</button></div>
      {phase === 'peek' && <>
        <div className="al-teams">{Array.from({ length: np }, (_, i) => <button key={i} className={'al-team' + (seen[i] ? ' out' : '')} onClick={() => look(i)}><b>Player {i + 1}</b><span>{peek === i ? (i === game.spy ? <><ClayImg className="sp-card" src={IMG.spy('spy')} e="🕵️" />🕵️ YOU ARE THE SPY!</> : <>{unitMode ? <VocabularyEmoji word={game.place[0]} p={game.place[1]} className="sp-card" /> : <ClayImg className="sp-card" src={IMG.spy(game.place[0])} e={game.place[1]} />}{game.place[0]}</>) : seen[i] ? '✓ seen' : '👀 tap to peek'}</span></button>)}</div>
        {peek < 0 && Object.keys(seen).length > 0 && Object.keys(seen).length < np && <p className="u-center la-q">🙈 Card hidden. Pass the tablet to the next player. 次の人にわたしてね。</p>}
        <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={Object.keys(seen).length < np} onClick={() => { setPhase('ask'); T.start(L <= 0 ? 240 : 300, () => setPhase('vote')); }}>▶ Everyone has peeked: start!</button></div></>}
      {phase === 'ask' && <div className="la-layer"><p className="la-q">⏱️ {mmss(T.left)}</p><p className="u-center">Take turns: ask anyone one question. 💡</p><div className="la-chips">{unitLines('spyfall', SPY_Q[L] || SPY_Q[0]).map(q => <button key={q} className="u-chip" onClick={() => say(q)}>{q}</button>)}</div><div className="u-row"><button className="u-btn u-main" onClick={() => { T.stop(); setPhase('vote'); }}>🗳️ Vote now</button></div></div>}
      {(phase === 'ask' || phase === 'vote' || phase === 'end') && <><h3 className="u-center">Possible {noun}s (for the spy)</h3><div className="la-grid">{deck.map(([w, p]) => <div key={w} className={'la-opt' + (phase === 'end' && w === game.place[0] ? ' hit' : '')}>{unitMode ? <VocabularyEmoji word={w} p={p} className="la-pic" /> : <ClayImg className="la-pic sp-place" src={IMG.spy(w)} e={p} />}<span>{w}</span></div>)}</div></>}
      {phase === 'vote' && <div className="la-layer"><p className="u-center">“I think Player ___ is the spy because…” Tap a vote for each player.</p><div className="al-teams">{Array.from({ length: np }, (_, i) => <button key={i} className="al-team" onClick={() => { const v = Array.from({ length: np }, (_, k) => votes[k] || 0); v[i]++; setVotes(v); sfx.tick(); }}><b>Player {i + 1}</b><span className="al-big">{votes[i] || 0}</span></button>)}</div>
        <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!votes.some(Boolean)} onClick={() => { setPhase('end'); setResult(top === game.spy ? 'caught' : 'escaped'); top === game.spy ? sfx.win() : sfx.boom(); }}>🔍 Reveal!</button></div></div>}
      {phase === 'end' && <div className="la-layer"><p className="la-q">{result === 'caught' ? `🎉 Caught! Player ${game.spy + 1} was the spy.` : `🕵️ The spy escaped! It was Player ${game.spy + 1}.`}</p><p className="u-center">{result === 'caught' ? 'Spy, last chance: guess the ' + noun + '! “I think it’s the ___.”' : 'The spy wins!'} The {noun} was <b>{game.place[1]} {game.place[0]}</b>.</p><div className="u-row"><button className="u-btn u-main" onClick={() => fresh()}>🔄 Play again</button></div></div>}
      <div className="u-row"><button className="u-btn" disabled={phase !== 'end'} onClick={() => ctx.finish(result === 'caught' ? 1 : 0, 1, { title: result === 'caught' ? 'Spy caught!' : 'The spy escaped!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   2. 😮 SAY IT LIKE…! (from “The Game of Saying Huh”): same words, secret feeling
   ===================================================================== */
const FEEL: [string, string, string][] = [['A', '😠', 'angry'], ['B', '😲', 'surprised'], ['C', '😢', 'sad'], ['D', '😴', 'sleepy'], ['E', '🤩', 'excited'], ['F', '😨', 'scared'], ['G', '😆', 'very happy'], ['H', '🙄', 'bored']];
const LINES: Record<number, string[]> = { [-1]: ['Hello!', 'Really?', 'Thank you.', 'Oh!', 'Yes!'], 0: ['Really?', 'Nice to meet you.', 'I see.', 'Thank you.', 'Me, too!'], 1: ['Really?', 'Oh, I see.', 'That’s nice.', 'What?', 'Is that so?'], 2: ['Really?', 'Are you sure?', 'I’m going to go home.', 'That’s amazing.', 'You have to do it.'], 3: ['Really?', 'I have never seen it.', 'If I were you…', 'I wish I could.', 'You did it!'] };
export function SayItLike({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const [line, setLine] = useState(() => rand(unitLines('sayitlike', LINES[L] || LINES[0]))); const [secret, setSecret] = useState(() => rand(FEEL)); const [peek, setPeek] = useState(false); const [shown, setShown] = useState(false); const [n, setN] = useState(6); const [right, setRight] = useState(0); const [turns, setTurns] = useState(0); const [voiceOnly, setVoiceOnly] = useState(false);
  const cards = FEEL.slice(0, n);
  const next = () => { setSecret(rand(cards)); setPeek(false); setShown(false); setTurns(t => t + 1); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Say It Like…!" plan={{ goals: ['A player secretly gets a feeling card and says the SAME words in that feeling. The others guess the feeling and explain why.', 'Students notice how voice (high/low, fast/slow, loud/soft) carries meaning: intonation practice with a real gap.'], tips: ['Only the actor peeks. Others look away.', 'Guessers must say why: “I think you are sad, because your voice was low and slow.”', 'Hard mode: voice only (no face or gestures). Try it back to back!', 'Link: StressScope shows how the voice moves.', 'Idea: the party game “はぁって言うゲーム” (The Game of Saying “Huh”), JHS top 25 on ALTopedia.'], steps: [['Peek', '10 s', 'The actor peeks at a feeling card.'], ['Say it', '10 s', 'The actor says the line in that feeling.'], ['Guess', '30 s', 'Others guess with a reason: “You are surprised!”'], ['Reveal', '10 s', 'Reveal. The actor gets a point for every correct guesser.']] }} />
      <HowTo id="sayitlike" grade={ctx.grade} />
      <Criteria purpose="Guess the actor’s secret feeling." gap="Only the actor knows the feeling card." build="The actor creates the performance; guessers build a reason from what they heard." />
      <Dialogue lines={[['A', `(sad voice) ${line}`], ['B', 'Are you sad?'], ['A', 'Yes! / No, I’m not.'], ['B', 'I think you are sleepy, because your voice was slow!']]} />
      <p className="la-q">“{line}” <button className="u-btn" onClick={() => setLine(rand(unitLines('sayitlike', LINES[L] || LINES[0])))}>🔀</button></p>
      <div className="jh-ops sl-cards">{cards.map(([k, e, f]) => <div key={k} className={'jh-op sl-card' + (shown && k === secret[0] ? ' done' : '') + (shown && k !== secret[0] ? ' dim' : '')}><ClayImg className="sl-img" src={IMG.feel(f)} e={e} /><b>{k}</b><span>{f}</span></div>)}</div>
      <div className="u-row"><label className="u-sel">Cards <select value={n} onChange={e => setN(+e.target.value)}>{[4, 6, 8].map(x => <option key={x}>{x}</option>)}</select></label><label className="u-sel"><input type="checkbox" checked={voiceOnly} onChange={e => setVoiceOnly(e.target.checked)} /> Voice only (no face!)</label></div>
      <div className="u-row"><button className="u-btn u-main" onClick={() => { setPeek(p => !p); sfx.flip(); }}>{peek ? '🙈 Hide' : '🤫 Actor: peek'}</button>{peek && <span className="act-report sl-peek"><ClayImg className="sl-face" src={IMG.feel(secret[2])} e={secret[1]} />{secret[0]} {secret[2]}{voiceOnly ? ' (voice only!)' : ''}</span>}</div>
      <div className="u-row">{!shown ? <button className="u-btn u-big-btn" onClick={() => { setShown(true); setPeek(false); sfx.win(); }}>🔍 Reveal</button> : <><button className="u-btn" onClick={() => { setRight(r => r + 1); sfx.coin(); }}>✅ Correct guessers +1 ({right})</button><button className="u-btn u-main" onClick={next}>Next actor ➜</button></>}</div>
      <div className="u-row"><button className="u-btn" disabled={!turns} onClick={() => ctx.finish(Math.min(right, 8), 8, { title: turns + ' actors performed!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   3. 🐱 WHERE’S MEWO? (from “Prepositions with Mewo” / “Where are the Pokemon?!”): hide & seek
   ===================================================================== */
const FURN: [string, string][] = [['bed', '🛏️'], ['desk', '🪑'], ['box', '📦'], ['sofa', '🛋️'], ['piano', '🎹'], ['bag', '🎒'], ['tree', '🌳'], ['car', '🚗'], ['cup', '☕']];
const PREP = ['in', 'on', 'under', 'by'];
/** "No" in the question's own tense (Dec 8 2026: "Was Mewo hiding…?" got "No, Mewo isn’t there.") */
export const mewoNo = (L: number) => (L <= 0 ? 'No, it isn’t.' : L === 1 ? 'No, Mewo isn’t.' : L === 2 ? 'No, Mewo wasn’t.' : 'No, Mewo hasn’t.');
export function WheresMewo({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const [room, setRoom] = useState(() => shuffle(FURN).slice(0, 6)); const [hide, setHide] = useState<[number, string] | null>(null); const [hiding, setHiding] = useState(true); const [tried, setTried] = useState<Record<string, boolean>>({}); const [found, setFound] = useState(false); const [n, setN] = useState(2); const [team, setTeam] = useState(0); const [pts, setPts] = useState([0, 0, 0, 0]); const [rounds, setRounds] = useState(0);
  const [view3d, setView3d] = useState(() => { try { const v = localStorage.getItem('mewo.view'); return v ? v === '3d' : has3D(); } catch { return has3D(); } });
  const [lastAsk, setLastAsk] = useState<any>(null);
  const q = (o: string, p: string) => (L <= -1 ? `Is it ${p} the ${o}?` : L <= 0 ? `Is Mewo ${p} the ${o}?` : L === 1 ? `Is Mewo sleeping ${p} the ${o}?` : L === 2 ? `Was Mewo hiding ${p} the ${o}?` : `Has Mewo been ${p} the ${o} all day?`);
  const ask = (i: number, p: string) => {
    if (hiding || found || tried[i + p]) return; const hit = hide && hide[0] === i && hide[1] === p; say(q(room[i][0], p));
    setTried(t => ({ ...t, [i + p]: true })); setLastAsk({ i, p, hit: !!hit, seq: Date.now() });
    setTimeout(() => { if (hit) { setFound(true); setPts(s => s.map((v, k) => (k === team ? v + Math.max(1, 6 - Object.keys(tried).length) : v))); sfx.win(); say(L <= 0 ? 'Yes, it is!' : 'Yes! You found Mewo!'); } else { sfx.bad(); say(mewoNo(L)); setTeam(t => (t + 1) % n); } }, 900);
  };
  const reset = () => { setLastAsk(null); setRoom(shuffle(FURN).slice(0, 6)); setHide(null); setHiding(true); setTried({}); setFound(false); setRounds(r => r + 1); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Where’s Mewo?" plan={{ goals: ['One student secretly hides Mewo the cat (in / on / under / by something). Teams ask questions to find it.', 'Real questions with prepositions; the answer is hidden information.'], tips: ['The hider taps a spot while the class looks away, then presses “Hidden!”.', 'Teams take turns: one question each. Fewer questions = more points.', 'The hider answers aloud: “No, it isn’t.” / “Yes, it is!”', L >= 1 ? 'JHS frames add grammar: “Is Mewo sleeping under the bed?”, “Was Mewo hiding…?”' : 'ES: “Where is Mewo? Is it on the desk?”', 'Ideas: ALTopedia “Prepositions with Mewo”, “Where are the Pokemon?!” and “Find Mr. Alien!” (ES top 25).'], steps: [['Hide', '20 s', 'The hider chooses a place.'], ['Ask', '3 min', 'Teams ask in turns. Tap the spot asked.'], ['Found!', '20 s', 'The finder says the full sentence: “Mewo is under the piano!”']] }} />
      <HowTo id="mewo" grade={ctx.grade} />
      <Criteria purpose="Find Mewo first." gap="Only the hider knows where Mewo is." build="Teams choose their questions; the hider chooses the hiding place and answers." />
      <Dialogue lines={[['A', L <= 0 ? 'Where is Mewo?' : 'Where is Mewo hiding?'], ['B', q('bed', 'under')], ['A', mewoNo(L)], ['B', q('box', 'in')], ['A', 'Yes! You found Mewo!']]} />
      <div className="u-row"><label className="u-sel">Teams <select value={n} onChange={e => setN(+e.target.value)}>{[2, 3, 4].map(x => <option key={x}>{x}</option>)}</select></label>{pts.slice(0, n).map((v, i) => <span key={i} className={'u-pill' + (i === team && !hiding ? ' on' : '')}>Team {i + 1}: {v}</span>)}</div>
      <p className="la-q">{hiding ? (hide ? '🐱 Hidden spot chosen. Press “Hidden!”' : '🙈 Hider: tap a spot for Mewo (others look away!)') : found ? '🎉 Found Mewo!' : `Team ${team + 1}: ask a question!`}</p>
      <div className="u-row"><button className="u-btn" onClick={() => setView3d(v => { const n = !v; try { localStorage.setItem('mewo.view', n ? '3d' : 'classic'); } catch { /* ignore */ } return n; })}>{view3d ? '📋 Classic view' : '🧊 3D room'}</button></div>
      {view3d && <Suspense fallback={<CuteLoader icon="mewo" emoji="🐱" label="Building the room…" ja="へやを つくっているよ…" small />}><Mewo3D room={room} hide={hide} hiding={hiding} found={found} ask={lastAsk} /></Suspense>}
      <div className="mw-room">{room.map(([o, e], i) => <div key={o} className="mw-obj"><span className="mw-e">{e}</span><b>{o}</b><div className="mw-preps">{PREP.map(p => { const k = i + p; const isHide = hide && hide[0] === i && hide[1] === p; return <button key={p} className={'u-chip' + (tried[k] ? (isHide ? ' on' : ' crossed') : '') + (hiding && isHide ? ' on' : '')} onClick={() => (hiding ? setHide([i, p]) : ask(i, p))}>{p}{(found || (hiding && hide)) && isHide ? ' 🐱' : ''}</button>; })}</div></div>)}</div>
      <div className="u-row">{hiding ? <button className="u-btn u-main u-big-btn" disabled={!hide} onClick={() => { setHiding(false); sfx.flip(); }}>🤫 Hidden!</button> : found ? <><p className="act-report">Mewo is {hide && `${hide[1]} the ${room[hide[0]][0]}`}!</p><button className="u-btn u-main" onClick={reset}>🔄 Next hider</button></> : <span className="u-small">Questions asked: {Object.keys(tried).length}</span>}</div>
      <div className="u-row"><button className="u-btn" disabled={!rounds && !found} onClick={() => ctx.finish(Math.min(rounds + (found ? 1 : 0), 5), 5, { title: 'Mewo found ' + (rounds + (found ? 1 : 0)) + ' times!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   4. 🎨 DREAM FRIEND DICTATION (from “Draw My Dream Friend” / “Badly Drawn Animals”)
   ===================================================================== */
const PARTS = { body: [['monster', '👾'], ['robot', '🤖'], ['cat', '🐱'], ['alien', '👽'], ['penguin', '🐧'], ['dragon', '🐉']], eyes: [1, 2, 3, 4, 5], hair: ['red', 'blue', 'green', 'yellow', 'pink', 'no'], legs: [2, 3, 4, 6, 8], hat: [['a big hat', '🎩'], ['a crown', '👑'], ['a cap', '🧢'], ['a flower', '🌸']], hold: [['a guitar', '🎸'], ['an ice cream', '🍦'], ['a book', '📕'], ['a soccer ball', '⚽'], ['a pizza', '🍕']], can: ['fly', 'swim', 'dance', 'sing', 'cook'] };
function makeFriend(L: number) {
  const b = rand(PARTS.body), e = rand(PARTS.eyes), h = rand(PARTS.hair), l = rand(PARTS.legs), hat = rand(PARTS.hat), ho = rand(PARTS.hold), c = rand(PARTS.can);
  const nm = rand(['Popo', 'Kiki', 'Zubu', 'Mimi', 'Gongo', 'Lulu']);
  const lines = L <= -1 ? [`This is ${nm}. ${nm} is ${art(b[0])}.`, `${nm} has ${e} ${e === 1 ? 'eye' : 'eyes'}.`, h === 'no' ? `${nm} has no hair.` : `${nm} has ${h} hair.`, `${nm} has ${l} legs.`, `${nm} has ${ho[0]}.`]
    : L <= 0 ? [`My dream friend is ${art(b[0])}. Her name is ${nm}.`, `She has ${e} ${e === 1 ? 'eye' : 'eyes'} and ${l} legs.`, h === 'no' ? 'She has no hair.' : `She has ${h} hair.`, `She has ${hat[0]} on her head.`, `She has ${ho[0]}. She can ${c} well.`]
      : L === 1 ? [`${nm} is ${art(b[0])}.`, `He has ${e} ${e === 1 ? 'eye' : 'eyes'} and ${l} legs.`, h === 'no' ? 'He doesn’t have any hair.' : `His hair is ${h}.`, `He is wearing ${hat[0]} and holding ${ho[0]}.`, `He can ${c}, but he can’t write.`]
        : L === 2 ? [`${nm} is ${art(b[0])}.`, `He has ${e} ${e === 1 ? 'eye' : 'eyes'}. His legs are longer than his arms.`, h === 'no' ? 'He doesn’t have hair.' : `His hair is ${h} and very long.`, `He is wearing ${hat[0]}. He is going to play with ${ho[0]}.`, `He likes ${c === 'cook' ? 'cooking' : c + 'ing'}.`]
          : [`${nm} is ${art(b[0])} who has ${e} ${e === 1 ? 'eye' : 'eyes'}.`, `${nm} is a creature whose ${l} legs are very short.`, h === 'no' ? `${nm} has never had any hair.` : `${nm} has had ${h} hair since ${nm} was a baby.`, `${nm} is wearing ${hat[0].replace('a big hat', 'a hat')} that is too small.`, `If ${nm} could, ${nm} would ${c} all day with ${ho[0]}.`];
  return { b, e, h, l, hat, ho, c, nm, lines };
}
export function DreamFriend({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const [f, setF] = useState(() => makeFriend(L)); const [view3d, setView3d] = useState(() => { try { const v = localStorage.getItem('friend.view'); return v ? v === '3d' : has3D(); } catch { return has3D(); } }); const [peek, setPeek] = useState(false); const [reveal, setReveal] = useState(false); const [rounds, setRounds] = useState(0); const T = useTimer();
  const hairC: Record<string, string> = { red: '#FF5C6C', blue: '#3FA7FF', green: '#36C27A', yellow: '#FFD84D', pink: '#FF9BD2', no: 'transparent' };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Dream Friend Dictation" plan={{ goals: ['The describer secretly sees a crazy character and describes it. Everyone else DRAWS it on paper (no cutting!) and may ask questions.', 'Funny drawings make everyone want to compare: “Your monster has four eyes! Mine has three!”'], tips: ['Only the describer peeks (or the ALT describes at first).', 'Listeners ask: “How many eyes?” “What color is the hair?” “Can you say that again?”', 'Reveal, then pairs compare drawings using the frames. Vote for the closest (and the funniest!).', L >= 2 ? 'JHS: comparatives (longer than…), relative clauses (a monster who…).' : 'ES: “He has ___. He is ___.”', 'Ideas: ALTopedia “Draw My Dream Friend Game” (ES/JHS top 25) and “Badly Drawn Animals”.'], steps: [['Peek', '20 s', 'The describer reads the card.'], ['Describe & draw', '4 min', 'Describer says each line; listeners draw and ask questions.'], ['Reveal', '1 min', 'Show the friend. Compare drawings in pairs.'], ['Vote', '1 min', 'The closest drawing wins.']] }} />
      <HowTo id="dreamfriend" grade={ctx.grade} />
      <Criteria purpose="Draw the dream friend as close as possible." gap="Only the describer sees the character." build="The describer explains in their own way; listeners create questions to check." />
      <Dialogue lines={[['A', f.lines[0]], ['B', 'How many eyes does it have?'], ['A', f.lines[1]], ['B', 'Can you say that again, please?']]} />
      <div className="u-row"><button className="u-btn u-main" onClick={() => { setPeek(p => !p); sfx.flip(); }}>{peek ? '🙈 Hide' : '🤫 Describer: peek'}</button><button className="u-btn" onClick={() => T.start(240, () => say('Pencils down!'))}>⏱️ {T.left ? mmss(T.left) : 'Drawing timer (4 min)'}</button></div>
      {peek && !reveal && <div className="la-layer"><ol className="la-bank">{f.lines.map((l, i) => <li key={i}>{l} <button className="la-say" onClick={() => say(l)}>🔊</button></li>)}</ol></div>}
      {!reveal ? <p className="la-q">✏️ Listen and draw on paper!</p> : (
        <div className="df-card">{view3d && <Suspense fallback={<CuteLoader icon="dreamfriend" emoji="🧸" label="Sculpting the friend…" ja="ともだちを つくっているよ…" small />}><Friend3D name={f.nm} f={{ body: f.b[0], eyes: f.e, hair: f.h, legs: f.l, hat: f.hat[0], hold: f.ho[0], can: f.c }} /></Suspense>}<div className={'df-pic' + (view3d ? ' df-small' : '')}><span className="df-hat">{f.hat[1]}</span><span className="df-hair" style={{ background: hairC[f.h] }} /><span className="df-body">{f.b[1]}</span><span className="df-eyes">{'👁️'.repeat(f.e)}</span><span className="df-legs">{'🦵'.repeat(Math.min(8, f.l))}</span><span className="df-hold">{f.ho[1]}</span></div><ol className="la-bank">{f.lines.map((l, i) => <li key={i}>{l}</li>)}</ol></div>)}
      <div className="u-row">{!reveal ? <button className="u-btn u-big-btn" onClick={() => { setReveal(true); setPeek(false); sfx.win(); }}>🎨 Reveal the friend</button> : <button className="u-btn u-main" onClick={() => { setF(makeFriend(L)); setReveal(false); setRounds(r => r + 1); }}>🆕 New friend</button>}</div>
      {reveal && <div className="u-row"><button className="u-btn" onClick={() => setView3d(v => { const n = !v; try { localStorage.setItem('friend.view', n ? '3d' : 'classic'); } catch { /* ignore */ } return n; })}>{view3d ? '📋 Emoji picture' : '🧊 Clay friend'}</button></div>}
      {reveal && <p className="u-center">Compare: “My friend has ___, but yours has ___!” Vote for the closest drawing. 🏆</p>}
      <div className="u-row"><button className="u-btn" disabled={!reveal && !rounds} onClick={() => ctx.finish(Math.min(rounds + 1, 3), 3, { title: 'Great artists!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   5. 🔍 ZOOM DETECTIVE (from “MRI Quiz”): super zoom → yes/no questions zoom it out
   ===================================================================== */
const ZQ: Record<number, string[]> = { [-1]: ['Is it an animal?', 'Is it food?', 'Is it red?', 'Is it big?', 'Do you like it?'], 0: ['Is it an animal?', 'Can you eat it?', 'Is it in our classroom?', 'Is it big?', 'Can it fly?', 'Do you use it every day?'], 1: ['Is it an animal?', 'Can you eat it?', 'Do you have one at home?', 'Can it move?', 'Do people use it at school?', 'Is it soft?'], 2: ['Is it bigger than a dog?', 'Is it used for cooking?', 'Is it made of metal?', 'Can you find it in a park?', 'Is it more expensive than a book?'], 3: ['Is it something people have used for a long time?', 'Is it something that can move?', 'Have you ever touched one?', 'Is it something which you can eat?', 'Would you want one as a present?'] };
export function ZoomDetective({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx); const words = useMemo(() => picWords(ctx).filter(i => !/family|people|person|body|job/i.test(i.group)), [ctx]);
  /* 🧸 clay mystery pictures (Dec 2026): ES grades start with them (the unit's own words that have a clay photo, or the whole clay set) */
  const claySet = useMemo(() => CLAY_ZOOM_SET.map(({ w, p }) => ({ w, p, j: '', group: 'Things' })) as Item[], []);
  const clayUnit = useMemo(() => words.filter(i => clayZoomUrl(i.w)), [words]);
  const [clayMode, setClayMode] = useState(() => ctx.grade <= 6 || words.length < 4);
  const bank = clayMode ? (clayUnit.length >= 3 ? clayUnit : claySet) : words.length >= 4 ? words : claySet;
  const [it, setIt] = useState(() => rand(bank));
  useEffect(() => { setIt(rand(bank)); }, [clayMode]); /* eslint-disable-line react-hooks/exhaustive-deps */ const [zoom, setZoom] = useState(0); const [n, setN] = useState(2); const [team, setTeam] = useState(0); const [pts, setPts] = useState([0, 0, 0, 0]); const [done, setDone] = useState(false); const [qs, setQs] = useState(0); const [rounds, setRounds] = useState(0); const [peek, setPeek] = useState(false);
  const STEPS = [9, 6, 4, 2.6, 1.6, 1];
  const ox = useMemo(() => (clayZoomUrl(it.w) ? `${38 + Math.random() * 24}% ${36 + Math.random() * 24}%` : `${20 + Math.random() * 60}% ${20 + Math.random() * 60}%`), [it]); /* clay photos: the object is in the middle */
  const nextQ = () => { setQs(x => x + 1); setZoom(z => Math.min(STEPS.length - 1, z + 1)); setTeam(t => (t + 1) % n); sfx.whoosh(); };
  const win = () => { setDone(true); setZoom(STEPS.length - 1); setPts(s => s.map((v, k) => (k === team ? v + Math.max(1, 6 - zoom) : v))); sfx.win(); say(`Yes! It’s ${art(it.w)}!`); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Zoom Detective" plan={{ goals: ['A picture is zoomed in so much nobody can see what it is. Teams ask Yes/No questions; every question zooms out a little.', 'Guessing early with a good question wins more points.'], tips: ['One student (or the T1) secretly peeks and answers the questions truthfully: “Yes, it is.” / “No, it can’t.”', 'Each question = one zoom step and the turn passes to the next team.', 'A team may guess instead of asking: “Is it a ___?” Wrong guess = turn passes.', 'Idea: ALTopedia “MRI Quiz” (ES/JHS top 25), changed into a 20-questions information gap.'], steps: [['Peek', '10 s', 'The answerer peeks at the answer.'], ['Ask', '3 min', 'Teams take turns asking Yes/No questions (zoom out).'], ['Guess', '—', '“Is it a ___?” Correct = points (more when zoomed in).']] }} />
      <HowTo id="zoom" grade={ctx.grade} />
      <Criteria purpose="Identify the picture before the other teams." gap="Only the answerer knows what it is." build="Teams choose and build their own questions and guesses." />
      <Dialogue lines={[['A', unitLines('zoom', ZQ[L] || ZQ[0])[0]], ['B', 'No, it isn’t.'], ['A', unitLines('zoom', ZQ[L] || ZQ[0])[1]], ['B', 'Yes, you can!'], ['A', `Is it ${art(it.w)}?`]]} />
      <div className="u-row"><label className="u-sel">Teams <select value={n} onChange={e => setN(+e.target.value)}>{[2, 3, 4].map(x => <option key={x}>{x}</option>)}</select></label>{pts.slice(0, n).map((v, i) => <span key={i} className={'u-pill' + (i === team && !done ? ' on' : '')}>Team {i + 1}: {v}</span>)}<button className="u-btn" onClick={() => setPeek(p => !p)}>{peek ? '🙈' : '🤫 Answerer: peek'}</button>{peek && <b>{it.p} {it.w}</b>}</div>
      <div className={'zd-frame' + (clayZoomUrl(it.w) ? ' clay' : '')}>{clayZoomUrl(it.w) ? <ClayImg className="zd-pic zd-img" src={clayZoomUrl(it.w)} e={it.p} style={{ transform: `scale(${STEPS[zoom]})`, transformOrigin: ox, filter: done ? 'none' : `blur(${Math.max(0, 3 - zoom)}px)` }} /> : <VocabularyEmoji word={it.w} p={it.p} className="zd-pic" style={{ transform: `scale(${STEPS[zoom]})`, transformOrigin: ox, filter: done ? 'none' : `blur(${Math.max(0, 3 - zoom)}px)` }} />}</div>
      {words.length >= 4 && <div className="u-row"><button className="u-btn" onClick={() => { setClayMode(v => !v); setZoom(0); setDone(false); setQs(0); setPeek(false); }}>{clayMode ? '📚 Use this unit’s words' : '🧸 Clay mystery pictures'}</button></div>}
      <p className="u-center u-muted">Zoom {zoom + 1} / {STEPS.length} · Questions: {qs} · Worth now: {Math.max(1, 6 - zoom)} points</p>
      <div className="la-chips">{unitLines('zoom', ZQ[L] || ZQ[0]).map(q => <button key={q} className="u-chip" onClick={() => say(q)}>{q}</button>)}</div>
      <div className="u-row">{!done ? <><button className="u-btn u-main" onClick={nextQ}>❓ Asked a question → zoom out</button><button className="u-btn" onClick={win}>🎯 Team {team + 1} guessed right!</button><button className="u-btn" onClick={() => { setTeam(t => (t + 1) % n); sfx.bad(); }}>✗ Wrong guess</button></> : <><p className="act-report">It’s {art(it.w)}! {it.p}</p><button className="u-btn u-main" onClick={() => { setIt(rand(bank)); setZoom(0); setDone(false); setQs(0); setPeek(false); setRounds(r => r + 1); }}>🔄 Next picture</button></>}</div>
      <div className="u-row"><button className="u-btn" disabled={!done && !rounds} onClick={() => { const m = Math.max(...pts.slice(0, n)); ctx.finish(Math.min(rounds + 1, 5), 5, { title: 'Team ' + (pts.indexOf(m) + 1) + ' wins!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   6. 🏚️ HAUNTED HOUSE (from “Haunted House – Choose Your Own Adventure”)
   ===================================================================== */
type Node = { t: string; e: string; c?: [string, string][]; ghost?: boolean; end?: string };
const HOUSE: Record<string, Node> = {
  start: { e: '🏚️', t: 'You are in front of an old house. It is dark and quiet. The door is open…', c: [['Go inside.', 'hall'], ['Walk around the house.', 'garden']] },
  hall: { e: '🕯️', t: 'You are in a big, dusty hall. There are stairs and a door to the kitchen. You can hear piano music upstairs.', c: [['Go upstairs.', 'music'], ['Go to the kitchen.', 'kitchen']] },
  garden: { e: '🌙', t: 'In the garden there is an old well and a small shed. An owl is watching you.', c: [['Look into the well.', 'well'], ['Open the shed.', 'shed']] },
  music: { e: '🎹', t: 'The piano is playing by itself! A ghost girl appears. “Answer my question, and I will let you pass!”', ghost: true, c: [['(Answered!) Go to the attic.', 'attic']] },
  kitchen: { e: '🍛', t: 'The kitchen smells of curry. A pot is boiling. A black cat is sitting on the table.', c: [['Taste the curry.', 'curry'], ['Follow the cat.', 'cat']] },
  well: { e: '🪣', t: 'You look down into the well… A hand comes up! It is holding a golden key.', c: [['Take the key.', 'hall'], ['Run away!', 'start']] },
  shed: { e: '🧟', t: 'A zombie gardener is sleeping in the shed. Next to him is a map of the house.', c: [['Take the map quietly.', 'attic'], ['Wake him up.', 'zombie']] },
  zombie: { e: '🧟', t: 'The zombie wakes up! “Grrr… answer my question, or I will eat your homework!”', ghost: true, c: [['(Answered!) He gives you the map.', 'attic']] },
  curry: { e: '😴', t: 'The curry is delicious! But you feel very sleepy… You wake up in the garden.', c: [['Stand up.', 'garden']] },
  cat: { e: '🐈‍⬛', t: 'The cat walks behind the fridge. There is a secret door!', c: [['Open the secret door.', 'attic'], ['Go back to the hall.', 'hall']] },
  attic: { e: '🧰', t: 'You are in the attic. There is a treasure box with a lock. On the lock, it says: “Tell me three things you can do, and I will open.”', ghost: true, c: [['(Done!) Open the box.', 'end'], ['Go back down.', 'hall']] },
  end: { e: '💎', t: 'The box opens… it’s full of treasure (and some old candy)! You escaped from the haunted house!', end: 'win' },
};
/* 📜 Papercraft diorama for each scene (Dec 2026, Activities phase 2): paper cut-outs in three layers that move with the
   pointer, a sky colour per room, and a slot for a Google Flow painting at public/haunted/<scene>.webp (shown behind the
   cut-outs when the file exists). */
const PAPER: Record<string, { sky: [string, string]; back: string[]; front: string[] }> = {
  start: { sky: ['#1b2450', '#3b2d5c'], back: ['🌕', '🌲', '🌲'], front: ['🌿', '🪦', '🍂', '🌿'] },
  hall: { sky: ['#3a2a22', '#1e1612'], back: ['🖼️', '🕯️', '🪞'], front: ['🕸️', '🪜', '🕯️'] },
  garden: { sky: ['#14284a', '#2a3f3a'], back: ['🌙', '🌳', '🦉'], front: ['🌿', '🍄', '🌿'] },
  music: { sky: ['#2c1b4a', '#4a2a5e'], back: ['🎼', '🕯️', '🎶'], front: ['🕸️', '🎵', '🕸️'] },
  kitchen: { sky: ['#5a3a22', '#2e1d12'], back: ['🍳', '🫖', '🧄'], front: ['🐈‍⬛', '🍛', '🥄'] },
  well: { sky: ['#0f1d38', '#26364f'], back: ['🌙', '🌲', '🌲'], front: ['✋', '🔑', '🌿'] },
  shed: { sky: ['#1c2a26', '#33402f'], back: ['🛖', '🪓', '🌙'], front: ['🗺️', '💤', '🌿'] },
  zombie: { sky: ['#1f3a2a', '#3d2a3a'], back: ['🛖', '⚡', '🌙'], front: ['📚', '❗', '🌿'] },
  curry: { sky: ['#4a3a6a', '#1e2a4a'], back: ['💫', '🌙', '💫'], front: ['🍛', '💤', '🌿'] },
  cat: { sky: ['#3d2a1e', '#1a120c'], back: ['🧊', '🚪', '✨'], front: ['🐾', '🐾', '🐾'] },
  attic: { sky: ['#2e2433', '#14101a'], back: ['🕸️', '💡', '📦'], front: ['🔒', '🕷️', '📦'] },
  end: { sky: ['#ffcf6b', '#ff8fa3'], back: ['✨', '🎉', '✨'], front: ['🍬', '💰', '🍭'] },
};
/* which scene paintings exist (remembered after the first try), and all of them load when the house opens */
const HH_ART = new Map<string, boolean>();
function PaperScene({ id, node, open }: { id: string; node: Node; open: number }) {
  /* 10 Dec 2026: the paper cut-outs (emoji) floated for a second on every page turn: the old answer 'ok' carried over,
     then 'try' showed the cut-outs while the painting loaded. Now each scene mounts fresh (key={at} below), shows
     only its sky while the painting loads (it fades in), and uses the cut-outs only if there is no painting. */
  const P = PAPER[id] || PAPER.start; const [m, setM] = useState({ x: 0, y: 0 });
  const [art, setArt] = useState<'try' | 'ok' | 'none'>(() => (HH_ART.get(id) === true ? 'ok' : HH_ART.get(id) === false ? 'none' : 'try'));
  const par = (k: number) => ({ transform: `translate(${m.x * k}px, ${m.y * k * 0.5}px)` });
  return (
    <><div className={'pp-stage' + (open >= 0 ? ' opening' : '')} style={{ ['--sky1' as any]: P.sky[0], ['--sky2' as any]: P.sky[1] }}
      onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); setM({ x: ((e.clientX - r.left) / r.width - 0.5) * 24, y: ((e.clientY - r.top) / r.height - 0.5) * 24 }); }} onPointerLeave={() => setM({ x: 0, y: 0 })}>
      {art !== 'none' && <img className="pp-art" src={`/haunted/${id}.webp`} alt="" onLoad={() => { HH_ART.set(id, true); setArt('ok'); }} onError={() => { HH_ART.set(id, false); setArt('none'); }} style={{ ...par(-0.3), opacity: art === 'ok' ? 1 : 0, transition: 'opacity .25s' }} />}
      {art === 'none' && <div className="pp-layer pp-back" style={par(-0.4)}>{P.back.map((e, i) => <span key={i} className="pp-cut" style={{ ['--r' as any]: `${(i - 1) * 5}deg` }}>{e}</span>)}</div>} {/* the painting already shows the sky and the room */}
      {/* the paper cut-outs are only the stand-in for a missing painting; on top of a painting they looked like stickers */}
      {(art === 'none' || node.ghost) && <div className={'pp-layer pp-main' + (node.ghost ? ' ghost' : '')} style={par(0.25)}>{art === 'none' && <span className="pp-cut pp-hero">{node.e}</span>}{node.ghost && <span className="pp-cut pp-boo">👻</span>}</div>}
      {art === 'none' && <div className="pp-layer pp-front" style={par(0.9)}>{P.front.map((e, i) => <span key={i} className="pp-cut" style={{ ['--r' as any]: `${(i % 2 ? 1 : -1) * 7}deg` }}>{e}</span>)}</div>}
      {art === 'none' && <div className="pp-ground" />}
      <div className="pp-curtain" />
    </div>
    <p className="pp-text">{node.t}</p></>
  );
}
const GHOST_Q: Record<number, string[]> = { [-1]: ['What color do you like?', 'How are you?', 'What animal do you like?'], 0: ['What do you want to be?', 'What can you do?', 'Where do you want to go?', 'What did you eat for breakfast?'], 1: ['What do you usually do on Sundays?', 'What are you doing now?', 'What did you do last night?'], 2: ['What are you going to do tomorrow?', 'What do you have to do at home?', 'What is the most important thing for you?'], 3: ['Have you ever seen a ghost?', 'What would you do if you saw a ghost?', 'How long have you lived in your town?'] };
export function HauntedHouse({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const [at, setAt] = useState('start'); const [votes, setVotes] = useState<number[]>([]); const [steps, setSteps] = useState(0); const [gq, setGq] = useState(() => rand(unitLines('haunted', GHOST_Q[L] || GHOST_Q[0]))); const [reasons, setReasons] = useState(0);
  const N = HOUSE[at];
  const [opening, setOpening] = useState(-1);
  useEffect(() => { Object.keys(HOUSE).forEach(k => { const im = new Image(); im.src = `/haunted/${k}.webp`; }); }, []);
  const go0 = (to: string) => { setAt(to); setVotes([]); setSteps(s => s + 1); setGq(rand(unitLines('haunted', GHOST_Q[L] || GHOST_Q[0]))); setReasons(0); to === 'end' ? sfx.win() : HOUSE[to].ghost ? sfx.boom() : sfx.flip(); setTimeout(() => say(HOUSE[to].t.replace(/[“”]/g, '')), 400); };
  const go = (to: string) => { const i = N.c ? N.c.findIndex(c => c[1] === to) : 0; setOpening(i); sfx.whoosh(); setTimeout(() => { setOpening(-1); go0(to); }, reduced() ? 0 : 750); };
  const frame = L <= 0 ? 'Let’s ___! / I want to ___.' : L === 1 ? 'Let’s ___ because ___.' : L === 2 ? 'I think we should ___ because ___.' : 'If we ___, we might ___.';
  return (
    <div className="u-sent act-wrap">
      <Plan title="Haunted House" plan={{ goals: ['The class explores a haunted house together. At each choice, groups must give a reason in English before the class votes.', 'Ghosts block the way: a volunteer must answer a REAL personal question to pass, and the class reacts.'], tips: ['Read each scene aloud (🔊) and act it out: lights off for extra fun!', 'Before voting, at least two groups give a reason with the frame. Tap “Reason given”.', 'Ghost questions have no right answer: the volunteer answers about themselves.', 'Choices change the ending; play twice to explore other paths.', 'Idea: ALTopedia “Haunted House – Choose Your Own Adventure” (JHS top 10); new story.'], steps: [['Read', '30 s', 'Read the scene together.'], ['Reasons', '1 min', 'Groups say which way and why.'], ['Vote', '20 s', 'Tap votes; the most votes wins.'], ['Ghost!', '1 min', 'A volunteer answers the ghost’s question; the class reacts.']] }} />
      <HowTo id="haunted" grade={ctx.grade} />
      <Criteria purpose="Escape from the haunted house with the treasure." gap="Nobody knows what is behind each door, or how a volunteer will answer the ghost." build="Groups build reasons for their choices; volunteers answer about their own lives." />
      <PaperScene key={at} id={at} node={N} open={opening} />
      <div className="u-row"><button className="u-btn" onClick={() => say(N.t.replace(/[“”]/g, ''))}>🔊 Read it</button></div>
      {N.ghost && <div className="la-layer hh-ghost"><p className="la-q">👻 “{gq}”</p><p className="u-center">A volunteer answers truthfully. The class reacts: “Really? Me too!” 😱</p><div className="u-row"><button className="u-btn" onClick={() => say(gq)}>🔊</button><button className="u-btn" onClick={() => setGq(rand(unitLines('haunted', GHOST_Q[L] || GHOST_Q[0])))}>🔀 Another question</button></div></div>}
      {N.c && <><p className="u-center"><b>Frame:</b> {frame} <span className="u-pill">Reasons given: {reasons}</span> <button className="u-btn" onClick={() => { setReasons(r => r + 1); sfx.coin(); }}>💬 +1 reason</button></p>
        <div className="jh-ops pp-doors">{N.c.map(([t, to], i) => <button key={i} className={'jh-op pp-door' + (opening === i ? ' open' : '')} onClick={() => { const v = N.c.map((_, k) => votes[k] || 0); v[i]++; setVotes(v); sfx.tick(); }}><b>{t}</b><span>🗳️ {votes[i] || 0}</span></button>)}</div>
        <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!votes.some(Boolean) || (N.c.length > 1 && reasons < 1)} onClick={() => go(N.c[votes.indexOf(Math.max(...votes))][1])}>➡️ Go!</button></div>
        {N.c.length > 1 && reasons < 1 && <p className="u-center u-small">Give at least one reason first!</p>}</>}
      {N.end && <div className="u-row"><p className="act-report">🎉 You escaped in {steps} steps!</p><button className="u-btn u-main" onClick={() => { setAt('start'); setSteps(0); setVotes([]); }}>🔄 Play again (try another path!)</button></div>}
      <div className="u-row"><button className="u-btn" disabled={!N.end} onClick={() => ctx.finish(1, 1, { title: 'You escaped in ' + steps + ' steps!' })}>Finish</button></div>
    </div>
  );
}

export const TOP_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { spyfall: Spyfall, sayitlike: SayItLike, mewo: WheresMewo, dreamfriend: DreamFriend, zoom: ZoomDetective, haunted: HauntedHouse };
