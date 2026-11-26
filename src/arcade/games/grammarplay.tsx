// @ts-nocheck -- checked by grammarplay.test.tsx; skip strict type rules like the other game files
/* 🎌 Grammar & sound play (26 Nov 2026), from Renjith's English Folder research sheet:
   🧻 Tissue Flutter Olympics (Sounds, every grade): aspirated /p t k/ puff a paper strip, /b d g/ don't.
      Japanese /p t k/ have little aspiration, so "pin" can sound like "bin" (ART-008 Lisker & Abramson; the tissue trick).
   🗿 Statue vs Actor (Sentences, JHS): state verbs (know, like, want) stand still like statues and don't take -ing;
      action verbs (run, eat) act. Shape-shifters (have, think, taste) are both (ART-004 Rothstein & Smith).
   🁫 Chunk Dominoes (Sentences, Grades 5–9): build a domino chain of verb + word chunks (make a mistake, take a photo,
      go swimming). Ready-made chunks make speaking faster (ART-006 Wray & Schmitt). The chain topples at the end! */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './grammarplay.css';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const gradeOfHash = () => { try { const m = /^#?\/?g(\d)\//.exec(window.location.hash); return m ? Number(m[1]) : 0; } catch { return 0; } };
function useTimers() {
  const t = useRef<any[]>([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  return (f: () => void, ms: number) => { t.current.push(setTimeout(f, ms)); };
}

/* ============================================================ 🧻 Tissue Flutter Olympics */
type Pair = { puff: string; still: string; pe: string; se: string };
/* [aspirated word, unaspirated word] at the START of the word, where aspiration is strongest; real, picturable words */
export const FLUTTER_EVENTS: { id: string; name: string; ja: string; sounds: [string, string]; pairs: Pair[] }[] = [
  { id: 'pb', name: 'P or B?', ja: 'P と B', sounds: ['p', 'b'], pairs: [
    { puff: 'pear', still: 'bear', pe: '🍐', se: '🐻' }, { puff: 'pig', still: 'big', pe: '🐷', se: '🐘' },
    { puff: 'peach', still: 'beach', pe: '🍑', se: '🏖️' }, { puff: 'pea', still: 'bee', pe: '🫛', se: '🐝' },
    { puff: 'pin', still: 'bin', pe: '📌', se: '🗑️' }, { puff: 'pack', still: 'back', pe: '🎒', se: '🔙' },
    { puff: 'park', still: 'bark', pe: '🏞️', se: '🐕' }, { puff: 'pat', still: 'bat', pe: '🤚', se: '🦇' } ] },
  { id: 'td', name: 'T or D?', ja: 'T と D', sounds: ['t', 'd'], pairs: [
    { puff: 'ten', still: 'den', pe: '🔟', se: '🦊' }, { puff: 'tie', still: 'die', pe: '👔', se: '🎲' },
    { puff: 'town', still: 'down', pe: '🏘️', se: '⬇️' }, { puff: 'tear', still: 'deer', pe: '💧', se: '🦌' },
    { puff: 'two', still: 'do', pe: '2️⃣', se: '✅' }, { puff: 'tip', still: 'dip', pe: '☝️', se: '🥣' } ] },
  { id: 'kg', name: 'K or G?', ja: 'K と G', sounds: ['k', 'g'], pairs: [
    { puff: 'coat', still: 'goat', pe: '🧥', se: '🐐' }, { puff: 'cold', still: 'gold', pe: '🥶', se: '🥇' },
    { puff: 'coal', still: 'goal', pe: '🪨', se: '🥅' }, { puff: 'curl', still: 'girl', pe: '➰', se: '👧' },
    { puff: 'cap', still: 'gap', pe: '🧢', se: '🕳️' }, { puff: 'cave', still: 'gave', pe: '🕳️', se: '🎁' } ] },
];
export function flutterRounds(perEvent = 3) {
  return FLUTTER_EVENTS.flatMap(ev => shuffle(ev.pairs).slice(0, perEvent).map(p => {
    const target = Math.random() < 0.5 ? 'puff' : 'still';
    return { ev, p, word: p[target], puffs: target === 'puff', opts: shuffle([{ w: p.puff, e: p.pe, puffs: true }, { w: p.still, e: p.se, puffs: false }]) };
  }));
}
function Strip({ blow }: { blow: number }) {
  /* blow: 0 still, >0 = a new puff (changes each time so the animation restarts) */
  return (
    <div className="gp-tissue" aria-hidden="true">
      <span className="gp-mouth">👄</span>
      <span className="gp-air">{blow > 0 ? <i key={blow} className="gp-puffair">💨</i> : null}</span>
      <span key={'s' + blow} className={'gp-strip' + (blow > 0 ? ' is-blown' : '')} />
    </div>
  );
}
export function TissueFlutter({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => flutterRounds(3), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [picked, setPicked] = useState<number | null>(null);
  const [blow, setBlow] = useState(0); const [demo, setDemo] = useState('');
  const medals = useRef<Record<string, number>>({});
  const later = useTimers();
  const puff = (yes: boolean) => setBlow(yes ? Date.now() : 0);
  const r = rounds[i];
  useEffect(() => { if (stage === 'play' && r) { setPicked(null); puff(false); later(() => say(r.word), 350); } }, [stage, i]); // eslint-disable-line react-hooks/exhaustive-deps

  if (stage === 'intro') return (
    <div className="gp-wrap">
      <div className="gp-card gp-center">
        <h2 className="gp-h">🧻 Tissue Flutter Olympics</h2>
        <p className="gp-lead">In English, <b className="gp-hot">p, t, k</b> at the start of a word come with a little <b>puff of air</b>. <b className="gp-cool">b, d, g</b> don't puff. <span lang="ja">英語の p・t・k は息がたくさん出るよ！</span></p>
        <Strip blow={blow} />
        <div className="gp-row">
          <button type="button" className="gp-big gp-hotbtn" onClick={() => { say('pin'); puff(true); setDemo('pin: the strip flutters! 💨'); }}>📌 pin</button>
          <button type="button" className="gp-big gp-coolbtn" onClick={() => { say('bin'); puff(false); setDemo('bin: the strip stays still.'); }}>🗑️ bin</button>
        </div>
        <p className="gp-msg" aria-live="polite">{demo}</p>
        <p className="gp-small">🧻 Real-life challenge: hold a strip of tissue 5 cm in front of your mouth. It must flutter on <b>p, t, k</b> and stay still on <b>b, d, g</b>! <span lang="ja">ティッシュを口の前で持ってためそう。</span></p>
        <button type="button" className="gp-go" onClick={() => { sfx.good(); setStage('play'); }}>🏅 Start the Olympics</button>
      </div>
    </div>
  );
  if (stage === 'end' || !r) {
    const total = rounds.length, pct = score / total;
    const medal = pct >= 0.85 ? '🥇' : pct >= 0.6 ? '🥈' : '🥉';
    return (
      <div className="gp-wrap"><div className="gp-card gp-center">
        <div className="gp-medal">{medal}</div>
        <h2 className="gp-h">{score} / {total}</h2>
        <ul className="gp-events">{FLUTTER_EVENTS.map(ev => <li key={ev.id}>{ev.name} <b>{medals.current[ev.id] ?? 0} / 3</b></li>)}</ul>
        <p className="gp-small">Now try it for real with a tissue: pear · bear · ten · den · coat · goat</p>
        <button type="button" className="gp-go" onClick={() => ctx.finish(score, total, { title: 'Tissue Flutter Olympics' })}>See my score ➜</button>
      </div></div>
    );
  }
  const choose = (k: number) => {
    if (picked !== null) return;
    const o = r.opts[k]; const ok = o.w === r.word;
    setPicked(k); ctx.record(r.word, ok);
    if (ok) { sfx.good(); setScore(s => s + 1); medals.current[r.ev.id] = (medals.current[r.ev.id] ?? 0) + 1; } else sfx.bad();
    puff(r.puffs);
  };
  return (
    <div className="gp-wrap">
      <div className="gp-bar"><span>🏅 Event: {r.ev.name} <span lang="ja" className="gp-small">{r.ev.ja}</span></span><span>{i + 1} / {rounds.length}</span><span>⭐ {score}</span></div>
      <div className="gp-card gp-center">
        <p className="gp-q">Which word did you hear? <span lang="ja" className="gp-small">どちらが聞こえた？</span></p>
        <button type="button" className="gp-hear" onClick={() => say(r.word)}>🔊 Listen again</button>
        <Strip blow={blow} />
        <div className="gp-row">
          {r.opts.map((o, k) => (
            <button key={k} type="button" className={'gp-pick' + (picked === null ? '' : o.w === r.word ? ' is-ok' : picked === k ? ' is-no' : ' is-dim')} onClick={() => choose(k)}>
              <span className="gp-emoji">{o.e}</span><b>{o.w}</b>
              {picked !== null && <small>{o.puffs ? '💨 puff' : '— still'}</small>}
            </button>
          ))}
        </div>
        <p className="gp-msg" aria-live="polite">{picked === null ? '' : r.puffs ? `“${r.word}” starts with ${r.word[0]}: big puff! 💨` : `“${r.word}” starts with ${r.word[0]}: no puff.`}</p>
        {picked !== null && <button type="button" className="gp-go" onClick={() => (i + 1 < rounds.length ? setI(i + 1) : setStage('end'))}>Next ➜</button>}
      </div>
    </div>
  );
}

/* ============================================================ 🗿 Statue vs Actor */
type SV = { v: string; kind: 'state' | 'action'; s: string };
export const STATE_VERBS: SV[] = [
  { v: 'know', kind: 'state', s: 'I know Ken.' }, { v: 'like', kind: 'state', s: 'I like dogs.' },
  { v: 'love', kind: 'state', s: 'She loves music.' }, { v: 'want', kind: 'state', s: 'I want a new bike.' },
  { v: 'need', kind: 'state', s: 'We need some water.' }, { v: 'believe', kind: 'state', s: 'I believe you.' },
  { v: 'understand', kind: 'state', s: 'I understand the question.' }, { v: 'remember', kind: 'state', s: 'I remember his name.' },
  { v: 'belong', kind: 'state', s: 'This bag belongs to Yui.' }, { v: 'hate', kind: 'state', s: 'My cat hates rain.' },
  { v: 'prefer', kind: 'state', s: 'I prefer tea.' }, { v: 'mean', kind: 'state', s: 'What does this word mean?' },
];
export const ACTION_VERBS: SV[] = [
  { v: 'run', kind: 'action', s: 'Ken is running.' }, { v: 'eat', kind: 'action', s: 'We are eating lunch.' },
  { v: 'swim', kind: 'action', s: 'She is swimming.' }, { v: 'study', kind: 'action', s: 'I am studying English.' },
  { v: 'cook', kind: 'action', s: 'Dad is cooking curry.' }, { v: 'dance', kind: 'action', s: 'They are dancing.' },
  { v: 'write', kind: 'action', s: 'I am writing a letter.' }, { v: 'sing', kind: 'action', s: 'Mai is singing.' },
  { v: 'play', kind: 'action', s: 'The boys are playing soccer.' }, { v: 'read', kind: 'action', s: 'I am reading a comic.' },
  { v: 'walk', kind: 'action', s: 'We are walking to school.' }, { v: 'listen', kind: 'action', s: 'I am listening to music.' },
];
/* shape-shifters: the same verb is a statue in one sentence and an actor in another */
export const SHIFTERS = [
  { v: 'have', state: 'I have a dog.', action: 'I am having lunch.', note: '"have" = own (state) · "have lunch" = eat (action)' },
  { v: 'think', state: 'I think English is fun.', action: 'I am thinking about my answer.', note: '"think" = my opinion (state) · "thinking about" = using my brain now (action)' },
  { v: 'taste', state: 'This soup tastes good.', action: 'The chef is tasting the soup.', note: '"tastes good" = what it is like (state) · "tasting" = trying it with your tongue (action)' },
  { v: 'see', state: 'I see what you mean.', action: 'I am seeing the doctor at 3.', note: '"see" = understand (state) · "seeing the doctor" = meeting (action)' },
];
/* fix-it: the natural sentence vs. the "-ing on a statue" slip */
export const FIXES = [
  { good: 'I know the answer.', bad: 'I am knowing the answer.' },
  { good: 'She wants a cat.', bad: 'She is wanting a cat.' },
  { good: 'Do you understand?', bad: 'Are you understanding?' },
  { good: 'This pen belongs to me.', bad: 'This pen is belonging to me.' },
  { good: 'He needs help.', bad: 'He is needing help.' },
];
type SRound = { kind: 'sort'; it: SV } | { kind: 'shift'; v: string; s: string; ans: 'state' | 'action'; note: string } | { kind: 'fix'; good: string; opts: string[] };
export function statueRounds(): SRound[] {
  const sorts = shuffle([...shuffle(STATE_VERBS).slice(0, 3), ...shuffle(ACTION_VERBS).slice(0, 3)]).map(it => ({ kind: 'sort', it } as SRound));
  const shifts = shuffle(SHIFTERS).slice(0, 2).map(x => { const st = Math.random() < 0.5; return { kind: 'shift', v: x.v, s: st ? x.state : x.action, ans: st ? 'state' : 'action', note: x.note } as SRound; });
  const fixes = shuffle(FIXES).slice(0, 2).map(f => ({ kind: 'fix', good: f.good, opts: shuffle([f.good, f.bad]) } as SRound));
  return [...sorts, ...shifts, ...fixes];
}
export function StatueActor({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => statueRounds(), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [ans, setAns] = useState<string | null>(null);
  const r = rounds[i];
  if (stage === 'intro') return (
    <div className="gp-wrap"><div className="gp-card gp-center">
      <h2 className="gp-h">🗿 Statue vs 🎭 Actor</h2>
      <div className="gp-stage2">
        <div className="gp-side gp-statue"><span className="gp-bigemoji">🗿</span><b>STATUE verbs</b><small>know · like · want</small><small>Stand still: no -ing!</small><small lang="ja">状態動詞</small></div>
        <div className="gp-side gp-actor"><span className="gp-bigemoji">🎭</span><b>ACTOR verbs</b><small>run · eat · play</small><small>You can film them: -ing OK</small><small lang="ja">動作動詞</small></div>
      </div>
      <p className="gp-small">Class version: say a verb. Actors act it out, statues freeze! <span lang="ja">動作なら演じる、状態ならストップ！</span></p>
      <button type="button" className="gp-go" onClick={() => { sfx.good(); setStage('play'); }}>🎬 Action!</button>
    </div></div>
  );
  if (stage === 'end' || !r) return (
    <div className="gp-wrap"><div className="gp-card gp-center">
      <div className="gp-medal">{score >= 9 ? '🏆' : score >= 6 ? '🎭' : '🗿'}</div>
      <h2 className="gp-h">{score} / {rounds.length}</h2>
      <p className="gp-lead">Statues: <b>I know · I like · I want</b>. Actors: <b>I'm running · I'm eating</b>.</p>
      <button type="button" className="gp-go" onClick={() => ctx.finish(score, rounds.length, { title: 'Statue vs Actor' })}>See my score ➜</button>
    </div></div>
  );
  const answer = (a: string, ok: boolean, word: string, speak: string) => {
    if (ans) return;
    setAns(a); ctx.record(word, ok); say(speak);
    if (ok) { sfx.good(); setScore(s => s + 1); } else sfx.bad();
  };
  const next = <button type="button" className="gp-go" onClick={() => { setAns(null); if (i + 1 < rounds.length) setI(i + 1); else setStage('end'); }}>Next ➜</button>;
  let body = null;
  if (r.kind === 'sort' || r.kind === 'shift') {
    const word = r.kind === 'sort' ? r.it.v : r.v, sent = r.kind === 'sort' ? r.it.s : r.s, right = r.kind === 'sort' ? r.it.kind : r.ans;
    body = (<>
      <p className="gp-q">{r.kind === 'shift' ? '🔄 Shape-shifter! In THIS sentence, is the verb a statue or an actor?' : 'Statue or actor?'}</p>
      <div className={'gp-verbcard' + (ans ? (ans === right ? ' to-' + right : ' is-shake') : '')}><b>{word}</b><span>{sent}</span></div>
      <div className="gp-row">
        <button type="button" className={'gp-pick gp-statue' + (ans && right === 'state' ? ' is-ok' : ans === 'state' ? ' is-no' : '')} onClick={() => answer('state', right === 'state', word, sent)}><span className="gp-emoji">🗿</span><b>Statue</b><small>state</small></button>
        <button type="button" className={'gp-pick gp-actor' + (ans && right === 'action' ? ' is-ok' : ans === 'action' ? ' is-no' : '')} onClick={() => answer('action', right === 'action', word, sent)}><span className="gp-emoji">🎭</span><b>Actor</b><small>action</small></button>
      </div>
      {ans && <p className="gp-msg">{r.kind === 'shift' ? r.note : right === 'state' ? `“${word}” is a statue: we say “${sent}”, not “-ing”.` : `“${word}” is an actor: you can watch it happen.`}</p>}
    </>);
  } else {
    body = (<>
      <p className="gp-q">🔧 Which sentence sounds natural? <span lang="ja" className="gp-small">自然な文はどっち？</span></p>
      <div className="gp-col">
        {r.opts.map(o => (
          <button key={o} type="button" className={'gp-sent' + (ans ? (o === r.good ? ' is-ok' : ans === o ? ' is-no' : ' is-dim') : '')} onClick={() => answer(o, o === r.good, r.good, r.good)}>{o}</button>
        ))}
      </div>
      {ans && <p className="gp-msg">A statue verb doesn't need -ing: “{r.good}”</p>}
    </>);
  }
  return (
    <div className="gp-wrap">
      <div className="gp-bar"><span>🗿 Statue vs 🎭 Actor</span><span>{i + 1} / {rounds.length}</span><span>⭐ {score}</span></div>
      <div className="gp-card gp-center">{body}{ans && next}</div>
    </div>
  );
}

/* ============================================================ 🁫 Chunk Dominoes */
/* each verb has its own chunk ends; a wrong end is always taken from a group that is safely wrong with this verb */
export const CHUNKS_JHS: Record<string, string[]> = {
  make: ['a mistake', 'friends', 'a wish', 'a speech'],
  take: ['a photo', 'a bath', 'a break', 'the bus'],
  do: ['my homework', 'my best', 'judo', 'the dishes'],
  go: ['swimming', 'camping', 'fishing', 'hiking'],
  play: ['soccer', 'the piano', 'video games', 'cards'],
};
export const SAFE_WRONG: Record<string, string[]> = { make: ['take', 'go', 'play'], take: ['do', 'go', 'play'], do: ['take', 'go', 'make'], go: ['make', 'take', 'play'], play: ['make', 'take', 'go'] };
export const CHUNKS_ES: Record<string, string[]> = {
  play: ['soccer', 'baseball', 'tennis', 'the piano'],
  go: ['swimming', 'skiing', 'camping', 'fishing'],
  do: ['judo', 'karate', 'kendo', 'my homework'],
};
export const SAFE_WRONG_ES: Record<string, string[]> = { play: ['go', 'do'], go: ['play', 'do'], do: ['play', 'go'] };
type Link = { verb: string; end: string; opts: string[] };
export function dominoChain(es: boolean, n = 5): Link[] {
  const C = es ? CHUNKS_ES : CHUNKS_JHS, W = es ? SAFE_WRONG_ES : SAFE_WRONG;
  const verbs = Object.keys(C); const out: Link[] = []; let last = '';
  for (let k = 0; k < n; k++) {
    const verb = shuffle(verbs.filter(v => v !== last))[0]; last = verb;
    const end = shuffle(C[verb].filter(e => !out.some(o => o.end === e)))[0];
    const wrong = shuffle(W[verb]).slice(0, 2).map(w => shuffle(C[w].filter(e => !C[verb].includes(e)))[0]);
    out.push({ verb, end, opts: shuffle([end, ...wrong]) });
  }
  return out;
}
export function ChunkDominoes({ ctx }: { ctx: GameCtx }) {
  const es = (ctx.grade || gradeOfHash()) <= 6;
  const ROUNDS = 3, LINKS = 5;
  const [round, setRound] = useState(0);
  const chain = useMemo(() => dominoChain(es, LINKS), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [k, setK] = useState(0); const [score, setScore] = useState(0); const [miss, setMiss] = useState(''); const [fall, setFall] = useState(false);
  const later = useTimers();
  const done = k >= chain.length;
  useEffect(() => { if (done && stage === 'play') { sfx.win(); later(() => setFall(true), 250); } }, [done, stage]); // eslint-disable-line react-hooks/exhaustive-deps
  if (stage === 'intro') return (
    <div className="gp-wrap"><div className="gp-card gp-center">
      <h2 className="gp-h">🁫 Chunk Dominoes</h2>
      <p className="gp-lead">English speakers learn words in <b>chunks</b>: <b>make</b> a mistake · <b>take</b> a photo · <b>go</b> swimming. Build the domino chain: each new domino must finish the chunk!</p>
      <div className="gp-chain gp-demo" aria-hidden="true">
        <div className="gp-dom"><span>▶</span><span className="gp-verb">take</span></div>
        <div className="gp-dom"><span>a photo</span><span className="gp-verb">play</span></div>
        <div className="gp-dom"><span>soccer</span><span>🏁</span></div>
      </div>
      <p className="gp-small" lang="ja">動詞とことばの「かたまり（チャンク）」をつなげよう！</p>
      <button type="button" className="gp-go" onClick={() => { sfx.good(); setStage('play'); }}>🁫 Start</button>
    </div></div>
  );
  if (stage === 'end') return (
    <div className="gp-wrap"><div className="gp-card gp-center">
      <div className="gp-medal">{score >= ROUNDS * LINKS * 0.85 ? '🏆' : '🁫'}</div>
      <h2 className="gp-h">{score} / {ROUNDS * LINKS}</h2>
      <p className="gp-lead">Use your chunks today: “I made a mistake!” “Let's take a photo!”</p>
      <button type="button" className="gp-go" onClick={() => ctx.finish(score, ROUNDS * LINKS, { title: 'Chunk Dominoes' })}>See my score ➜</button>
    </div></div>
  );
  const cur = chain[k];
  const pick = (o: string) => {
    if (!cur || miss) return;
    if (o === cur.end) {
      sfx.pop(); say(cur.verb + ' ' + cur.end); ctx.record(cur.verb + ' ' + cur.end, true); setScore(s => s + 1); setK(k + 1);
    } else {
      sfx.bad(); ctx.record(cur.verb + ' ' + cur.end, false); setMiss(o); later(() => setMiss(''), 900);
    }
  };
  const nextRound = () => { setFall(false); setK(0); if (round + 1 < ROUNDS) setRound(round + 1); else setStage('end'); };
  return (
    <div className="gp-wrap">
      <div className="gp-bar"><span>🁫 Chain {round + 1} / {ROUNDS}</span><span>{Math.min(k, LINKS)} / {LINKS}</span><span>⭐ {score}</span></div>
      <div className="gp-card">
        <div className={'gp-chain' + (fall ? ' is-falling' : '')}>
          <div className="gp-dom" style={{ '--d': 0 } as any}><span>▶</span><span className="gp-verb">{chain[0].verb}</span></div>
          {chain.slice(0, k).map((c, j) => (
            <div key={j} className="gp-dom is-new" style={{ '--d': j + 1 } as any}><span>{c.end}</span><span className="gp-verb">{chain[j + 1] ? chain[j + 1].verb : '🏁'}</span></div>
          ))}
          {!done && <div className="gp-dom gp-slot"><span>?</span><span /></div>}
        </div>
        {!done ? (<>
          <p className="gp-q gp-center">Finish the chunk: <b className="gp-verbtxt">{cur.verb}</b> + … ?</p>
          <div className="gp-row">
            {cur.opts.map(o => (
              <button key={o} type="button" className={'gp-dom gp-handdom' + (miss === o ? ' is-shake' : '')} onClick={() => pick(o)}>
                <span>{o}</span><span className="gp-dots">⚀</span>
              </button>
            ))}
          </div>
          <p className="gp-msg gp-center" aria-live="polite">{miss ? `“${cur.verb} ${miss}” doesn't sound right. Try another!` : ''}</p>
        </>) : (
          <div className="gp-center">
            <p className="gp-msg">{fall ? '🎉 Topple! Your chain is complete!' : ''}</p>
            <p className="gp-small">{chain.map(c => c.verb + ' ' + c.end).join(' · ')}</p>
            <button type="button" className="gp-go" onClick={nextRound}>{round + 1 < ROUNDS ? 'Next chain ➜' : 'Finish 🏁'}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export const GRAMMAR_PLAY_GAMES = { flutter: TissueFlutter, statue: StatueActor, dominoes: ChunkDominoes };
