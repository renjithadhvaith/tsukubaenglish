// @ts-nocheck -- checked by grammarplay2.test.tsx; skip strict type rules like the other game files
/* 🎌 More grammar play (26 Nov 2026), from Renjith's English Folder research sheet and the Hidden English grammar mysteries:
   🕵️ Grammar Detective (JHS): each Hidden English grammar mystery becomes a 2-minute case: read, vote, reveal, try a new one.
   🚂 Tense Time Machine (JHS): put each sentence at the right stop on the timeline (yesterday · before now · now · every day · tomorrow).
   🎚️ Polite-o-Meter (Grade 5+ and JHS): line requests up from blunt to polite, then choose the right one for the listener.
   🔍 Mystery Doer (JHS): passive clues ("was broken", "was seen by") rule out suspects until only the doer is left.
   📦 Classroom Courier (Grade 5+ and JHS): bring (to where the speaker is) or take (away from the speaker)? */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { GRAMMAR_DISCOVERIES } from '../universe/hiddenEnglishGrammarDiscoveries';
import { GRAMMAR_DISCOVERIES_2 } from '../universe/hiddenEnglishGrammarDiscoveries2';
import { GRAMMAR_DISCOVERIES_3 } from '../universe/hiddenEnglishGrammarDiscoveries3';
import './grammarplay.css';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const routeParts = () => { try { return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); } catch { return []; } };
function useTimers() {
  const t = useRef<any[]>([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  return (f: () => void, ms: number) => { t.current.push(setTimeout(f, ms)); };
}
function Intro({ title, lead, ja, extra, go, onGo }: any) {
  return (
    <div className="gp-wrap"><div className="gp-card gp-center">
      <h2 className="gp-h">{title}</h2>
      <p className="gp-lead">{lead}</p>
      {extra}
      {ja && <p className="gp-small" lang="ja">{ja}</p>}
      <button type="button" className="gp-go" onClick={() => { sfx.good(); onGo(); }}>{go}</button>
    </div></div>
  );
}
function End({ medal, score, total, line, title, ctx }: any) {
  return (
    <div className="gp-wrap"><div className="gp-card gp-center">
      <div className="gp-medal">{medal}</div>
      <h2 className="gp-h">{score} / {total}</h2>
      {line && <p className="gp-lead">{line}</p>}
      <button type="button" className="gp-go" onClick={() => ctx.finish(score, total, { title })}>See my score ➜</button>
    </div></div>
  );
}
const Bar = ({ name, i, n, score }: any) => <div className="gp-bar"><span>{name}</span><span>{i + 1} / {n}</span><span>⭐ {score}</span></div>;
const optCls = (shown: boolean, best: boolean, mine: boolean) => 'gp-sent' + (shown ? (best ? ' is-ok' : mine ? ' is-no' : ' is-dim') : '');

/* ============================================================ 🕵️ Grammar Detective */
export function detectiveCases(n = 4) {
  const cases = [...GRAMMAR_DISCOVERIES, ...GRAMMAR_DISCOVERIES_2, ...GRAMMAR_DISCOVERIES_3].filter(d => d.thinkOptions?.some(o => o.isBest) && d.transferOptions?.some(o => o.isBest));
  const p = routeParts(); const here = (d: any) => (d.relatedUnits || []).some((u: any) => u.gid === p[0] && (!p[1] || u.uid === p[1]));
  const mine = shuffle(cases.filter(here)), rest = shuffle(cases.filter(d => !here(d)));
  return [...mine, ...rest].slice(0, n);
}
export function GrammarDetective({ ctx }: { ctx: GameCtx }) {
  const cases = useMemo(() => detectiveCases(4), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [step, setStep] = useState<'think' | 'transfer'>('think');
  const [ans, setAns] = useState<string | null>(null); const [score, setScore] = useState(0); const [clue, setClue] = useState(false);
  const total = cases.length * 2;
  if (stage === 'intro') return <Intro title="🕵️ Grammar Detective" go="🔎 Open case 1"
    lead={<>Every case is a strange little sentence. Read the clues, <b>vote</b>, then see the answer. Then solve a <b>new case</b> on your own!</>}
    ja="ふしぎな英文の「事件」を解決しよう！クラスで投票してから答えを見よう。"
    extra={<p className="gp-small">📺 Class vote: hands up for each answer before you tap it.</p>} onGo={() => setStage('play')} />;
  const d: any = cases[i];
  if (stage === 'end' || !d) return <End medal={score >= total - 1 ? '🏆' : '🕵️'} score={score} total={total} title="Grammar Detective" ctx={ctx}
    line="Want more? Open these cases in Hidden English: 🔬 in the Learning Universe." />;
  const opts = step === 'think' ? d.thinkOptions : d.transferOptions;
  const prompt = step === 'think' ? d.thinkPrompt : d.transferPrompt;
  const pick = (o: any) => {
    if (ans) return;
    setAns(o.id); ctx.record(d.id, !!o.isBest); say(o.label);
    if (o.isBest) { sfx.good(); setScore(s => s + 1); } else sfx.bad();
  };
  const next = () => {
    setAns(null); setClue(false);
    if (step === 'think') setStep('transfer'); else { setStep('think'); if (i + 1 < cases.length) setI(i + 1); else setStage('end'); }
  };
  const mine = opts.find((o: any) => o.id === ans);
  return (
    <div className="gp-wrap">
      <Bar name={'🕵️ Case ' + (i + 1) + (step === 'transfer' ? ' · new case' : '')} i={i} n={cases.length} score={score} />
      <div className="gp-card">
        {step === 'think' && <div className="gp-case">
          <span className="gp-bigemoji">{d.emoji}</span>
          <div><p className="gp-casetitle">{d.originalExpression}</p><p>{d.situation}</p><p className="gp-small" lang="ja">{d.jaTitle}</p></div>
        </div>}
        <p className="gp-q">{prompt}</p>
        <div className="gp-col">
          {opts.map((o: any) => <button key={o.id} type="button" className={optCls(!!ans, o.isBest, ans === o.id)} onClick={() => pick(o)}>{o.label}</button>)}
        </div>
        {!ans && d.clueHint && step === 'think' && (clue ? <p className="gp-msg">🔎 {d.clueHint}</p> : <button type="button" className="gp-hear" onClick={() => setClue(true)}>🔎 Clue</button>)}
        {ans && <div className="gp-reveal">
          <p className="gp-msg">{mine?.isBest ? '✅ ' : '🤔 '}{mine?.verdictNote}</p>
          {step === 'think' && <><p>💡 {d.elementaryExplanation}</p><p className="gp-small" lang="ja">{d.jaSummary}</p></>}
          <div className="gp-center"><button type="button" className="gp-go" onClick={next}>{step === 'think' ? 'New case ➜' : i + 1 < cases.length ? 'Next case ➜' : 'Finish 🏁'}</button></div>
        </div>}
      </div>
    </div>
  );
}

/* ============================================================ 🚂 Tense Time Machine */
export const STOPS = [
  { id: 'past', label: 'Yesterday', ja: 'きのう', e: '⏪' },
  { id: 'perfect', label: 'Up to now', ja: '今までに', e: '🌉' },
  { id: 'now', label: 'Right now', ja: '今', e: '⏺️' },
  { id: 'habit', label: 'Every day', ja: '毎日', e: '🔁' },
  { id: 'future', label: 'Tomorrow', ja: 'あした', e: '⏩' },
] as const;
type Stop = typeof STOPS[number]['id'];
export const TIME_SENTS: { s: string; stop: Stop; why: string }[] = [
  { s: 'I ate curry last night.', stop: 'past', why: '“ate” + “last night”: finished, in the past.' },
  { s: 'We went to Tokyo yesterday.', stop: 'past', why: '“went” + “yesterday”: a finished trip.' },
  { s: 'I was sleeping at ten last night.', stop: 'past', why: '“was sleeping”: in the middle of something at a past time.' },
  { s: 'She visited Kyoto two years ago.', stop: 'past', why: '“ago” always points back to a finished time.' },
  { s: 'I have just eaten lunch.', stop: 'perfect', why: '“have just eaten”: it happened before now, and it matters now (I’m full!).' },
  { s: 'I have been to Okinawa twice.', stop: 'perfect', why: '“have been”: experience from my life up to now.' },
  { s: 'He has lived here since 2020.', stop: 'perfect', why: '“has lived … since”: it started in the past and is still true now.' },
  { s: 'Have you finished your homework yet?', stop: 'perfect', why: '“yet”: up to this moment.' },
  { s: 'I am eating breakfast now.', stop: 'now', why: '“am eating”: happening at this moment.' },
  { s: 'Look! It is snowing.', stop: 'now', why: '“Look!” + “is snowing”: you can see it right now.' },
  { s: 'Ken is talking on the phone.', stop: 'now', why: '“is talking”: in progress now.' },
  { s: 'I walk to school every day.', stop: 'habit', why: '“walk” + “every day”: a habit.' },
  { s: 'My father usually cooks dinner.', stop: 'habit', why: '“usually cooks”: what he normally does.' },
  { s: 'She plays the piano on Sundays.', stop: 'habit', why: '“on Sundays”: again and again.' },
  { s: 'I will call you tomorrow.', stop: 'future', why: '“will” + “tomorrow”: later.' },
  { s: 'We are going to visit Grandma next week.', stop: 'future', why: '“are going to”: a plan for later.' },
  { s: 'It will rain this afternoon.', stop: 'future', why: '“will rain”: a guess about later.' },
];
export function timeRounds(n = 8) {
  /* at least one sentence from every stop, then fill up */
  const by = STOPS.map(st => shuffle(TIME_SENTS.filter(t => t.stop === st.id)));
  const first = by.map(b => b[0]); const rest = shuffle(by.flatMap(b => b.slice(1)));
  return shuffle([...first, ...rest.slice(0, Math.max(0, n - first.length))]);
}
export function TenseTimeMachine({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => timeRounds(8), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [ans, setAns] = useState<Stop | null>(null);
  const [train, setTrain] = useState(2);
  const r = rounds[i];
  useEffect(() => { if (stage === 'play' && r) say(r.s); }, [stage, i]); // eslint-disable-line react-hooks/exhaustive-deps
  if (stage === 'intro') return <Intro title="🚂 Tense Time Machine" go="🚂 All aboard!"
    lead={<>The time train stops at five stations. Read the sentence and send the train to <b>when</b> it happens.</>}
    ja="文を読んで、いつのことか考えよう。タイムトレインを正しい駅へ！"
    extra={<Track train={2} />} onGo={() => setStage('play')} />;
  if (stage === 'end' || !r) return <End medal={score >= 7 ? '🏆' : '🚂'} score={score} total={rounds.length} title="Tense Time Machine" ctx={ctx}
    line="Time words help: yesterday · just · now · every day · tomorrow." />;
  const pick = (k: number) => {
    if (ans) return;
    const st = STOPS[k].id; const ok = st === r.stop;
    setAns(st); setTrain(STOPS.findIndex(x => x.id === r.stop)); ctx.record(r.s, ok);
    if (ok) { sfx.good(); setScore(s => s + 1); } else sfx.bad();
  };
  return (
    <div className="gp-wrap">
      <Bar name="🚂 Tense Time Machine" i={i} n={rounds.length} score={score} />
      <div className="gp-card gp-center">
        <button type="button" className="gp-ticket" onClick={() => say(r.s)}>🎫 {r.s} 🔊</button>
        <Track train={train} ans={ans} right={ans ? r.stop : null} onPick={pick} />
        {ans && <><p className="gp-msg">{ans === r.stop ? '✅ ' : '🤔 '}{r.why}</p>
          <button type="button" className="gp-go" onClick={() => { setAns(null); if (i + 1 < rounds.length) setI(i + 1); else setStage('end'); }}>Next ➜</button></>}
      </div>
    </div>
  );
}
function Track({ train, ans, right, onPick }: { train: number; ans?: Stop | null; right?: Stop | null; onPick?: (k: number) => void }) {
  return (
    <div className="gp-track">
      <div className="gp-rail" />
      <span className="gp-train" style={{ left: `calc(${(train + 0.5) * 20}% - 22px)` }} aria-hidden="true">🚂</span>
      <div className="gp-stops">
        {STOPS.map((st, k) => (
          <button key={st.id} type="button" disabled={!onPick} onClick={() => onPick && onPick(k)}
            className={'gp-stop' + (right ? (st.id === right ? ' is-ok' : st.id === ans ? ' is-no' : '') : '')}>
            <span className="gp-emoji">{st.e}</span><b>{st.label}</b><small lang="ja">{st.ja}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================ 🎚️ Polite-o-Meter */
/* ladders run from blunt (0) to most polite (last) */
export const LADDERS: { want: string; steps: string[] }[] = [
  { want: '💧 water', steps: ['Water!', 'Give me water.', 'Can I have some water, please?', 'Could I have some water, please?'] },
  { want: '🪟 open the window', steps: ['Open the window.', 'Open the window, please.', 'Can you open the window?', 'Would you mind opening the window?'] },
  { want: '✏️ borrow a pen', steps: ['Pen!', 'Give me your pen.', 'Can I borrow your pen?', 'May I borrow your pen, please?'] },
  { want: '🔁 say it again', steps: ['What?', 'Say it again.', 'Can you say that again, please?', 'Could you say that again, please?'] },
];
/* who you talk to: the best fit, plus a choice that is too blunt and one that is a bit too much */
export const LISTENERS: { to: string; e: string; best: string; opts: string[]; why: string }[] = [
  { to: 'your best friend, at lunch', e: '🧒', best: 'Can I have some of your chips?', opts: ['Give me chips.', 'Can I have some of your chips?', 'Would you mind if I possibly had some of your chips?'], why: 'With friends, “Can I…?” is friendly and natural. Super-polite English can sound strange or even joking.' },
  { to: 'the principal', e: '👩‍🏫', best: 'Could you sign this paper, please?', opts: ['Sign this.', 'Can you sign this?', 'Could you sign this paper, please?'], why: 'For a teacher or the principal, “Could you…, please?” is the safe, polite choice.' },
  { to: 'a shop staff member', e: '🧑‍🍳', best: 'Could I have a hamburger, please?', opts: ['Hamburger.', 'I want hamburger.', 'Could I have a hamburger, please?'], why: '“Could I have…, please?” is the polite way to order. “I want…” sounds like a little child.' },
  { to: 'a stranger on the street', e: '🧑', best: 'Excuse me, could you tell me the way to the station?', opts: ['Where is the station?', 'Tell me the way to the station.', 'Excuse me, could you tell me the way to the station?'], why: 'Start with “Excuse me” for a stranger, then “could you…?”.' },
  { to: 'your little brother', e: '👦', best: 'Can you pass me the remote?', opts: ['Can you pass me the remote?', 'Would you be so kind as to pass me the remote?', 'I would be grateful if you passed the remote.'], why: 'In the family, simple “Can you…?” is perfect. Very formal English sounds funny at home.' },
];
export function PoliteMeter({ ctx }: { ctx: GameCtx }) {
  const ladders = useMemo(() => shuffle(LADDERS).slice(0, 2), []);
  const listeners = useMemo(() => shuffle(LISTENERS).slice(0, 3).map(l => ({ ...l, opts: shuffle(l.opts) })), []);
  const total = ladders.length + listeners.length;
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [score, setScore] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]); const [miss, setMiss] = useState(''); const [ans, setAns] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const later = useTimers();
  const order = useRef<Record<number, string[]>>({});
  if (stage === 'intro') return <Intro title="🎚️ Polite-o-Meter" go="🎚️ Start"
    lead={<>Some requests are blunt 😠, some are polite 😊. Line them up, then pick the <b>right one for the person</b> you are talking to.</>}
    ja="ていねいさメーター！ていねいじゃない順からならべて、相手にぴったりの言い方を選ぼう。"
    extra={<Meter level={0.15} />} onGo={() => setStage('play')} />;
  if (stage === 'end' || i >= total) return <End medal={score >= total ? '🏆' : '😊'} score={score} total={total} title="Polite-o-Meter" ctx={ctx}
    line="Polite magic words: Could you…? · May I…? · Would you mind …ing? · please · Excuse me" />;
  const nextBtn = <button type="button" className="gp-go" onClick={() => { setPlaced([]); setAns(null); setWrong(false); setI(i + 1); }}>Next ➜</button>;
  if (i < ladders.length) {
    const L = ladders[i]; const done = placed.length === L.steps.length;
    if (!order.current[i]) order.current[i] = shuffle(L.steps);
    const cards = order.current[i];
    const tap = (s: string) => {
      if (done || placed.includes(s)) return;
      if (s === L.steps[placed.length]) { sfx.pop(); say(s); setPlaced(p => { const np = [...p, s]; if (np.length === L.steps.length) { sfx.win(); if (!wrong) setScore(x => x + 1); ctx.record(L.want, !wrong); } return np; }); }
      else { sfx.bad(); setWrong(true); setMiss(s); later(() => setMiss(''), 700); }
    };
    return (
      <div className="gp-wrap">
        <Bar name="🎚️ Polite-o-Meter · line them up" i={i} n={total} score={score} />
        <div className="gp-card gp-center">
          <p className="gp-q">You want: {L.want}. Tap from the most <b>blunt</b> 😠 to the most <b>polite</b> 😊.</p>
          <Meter level={placed.length / L.steps.length} />
          <div className="gp-col">
            {cards.map(s => { const k = placed.indexOf(s); return (
              <button key={s} type="button" className={'gp-sent' + (k >= 0 ? ' is-ok' : '') + (miss === s ? ' is-shake is-no' : '')} onClick={() => tap(s)}>
                {k >= 0 ? <b className="gp-num">{k + 1}</b> : null} {s}
              </button>); })}
          </div>
          {done && <><p className="gp-msg">{wrong ? 'Done! Close: say them in order again.' : '✅ Perfect ladder!'} “Could / May / Would you mind” are the politest.</p>{nextBtn}</>}
        </div>
      </div>
    );
  }
  const L = listeners[i - ladders.length];
  const pick = (o: string) => { if (ans) return; setAns(o); say(o); const ok = o === L.best; ctx.record(L.best, ok); if (ok) { sfx.good(); setScore(s => s + 1); } else sfx.bad(); };
  return (
    <div className="gp-wrap">
      <Bar name="🎚️ Polite-o-Meter · who are you talking to?" i={i} n={total} score={score} />
      <div className="gp-card gp-center">
        <div className="gp-case"><span className="gp-bigemoji">{L.e}</span><p className="gp-q">You are talking to <b>{L.to}</b>. Which is best?</p></div>
        <div className="gp-col">{L.opts.map(o => <button key={o} type="button" className={optCls(!!ans, o === L.best, ans === o)} onClick={() => pick(o)}>{o}</button>)}</div>
        {ans && <><p className="gp-msg">{ans === L.best ? '✅ ' : '🤔 '}{L.why}</p>{nextBtn}</>}
      </div>
    </div>
  );
}
function Meter({ level }: { level: number }) {
  const face = level >= 0.99 ? '😊' : level >= 0.5 ? '🙂' : level > 0 ? '😐' : '😠';
  return (
    <div className="gp-meter" aria-hidden="true">
      <span>😠</span><div className="gp-meterbar"><i style={{ width: Math.max(6, level * 100) + '%' }} /></div><span>😊</span>
      <span className="gp-meterface">{face}</span>
    </div>
  );
}

/* ============================================================ 🔍 Mystery Doer */
export const DOER_CASES = [
  { thing: '🏺 vase', crime: 'Who broke the vase?', suspects: [['Ken', '👦'], ['Yui', '👧'], ['Pochi', '🐶'], ['Tama', '🐱']], doer: 'Tama',
    clues: [
      { s: 'The vase was broken at three o’clock.', out: '' },
      { s: 'At three o’clock, Ken was seen at the park by his friends.', out: 'Ken' },
      { s: 'Yui was helped with her homework by Mom from two to four.', out: 'Yui' },
      { s: 'Pochi was taken for a walk at three o’clock.', out: 'Pochi' },
      { s: 'Cat hair was found next to the vase.', out: '' },
    ], solved: 'The vase was broken by Tama!' },
  { thing: '🍰 cake', crime: 'Who ate the cake?', suspects: [['Dad', '👨'], ['Grandma', '👵'], ['Ken', '👦'], ['Pochi', '🐶']], doer: 'Dad',
    clues: [
      { s: 'The cake was eaten last night.', out: '' },
      { s: 'Grandma was driven home before dinner.', out: 'Grandma' },
      { s: 'Pochi was kept in the garden all night.', out: 'Pochi' },
      { s: 'Ken was put to bed at seven. He had a cold.', out: 'Ken' },
      { s: 'A fork with cream on it was found in Dad’s room.', out: '' },
    ], solved: 'The cake was eaten by Dad!' },
  { thing: '🪟 window', crime: 'Who broke the window?', suspects: [['Ken', '👦'], ['Yui', '👧'], ['Taro', '🧒'], ['Mai', '👩']], doer: 'Taro',
    clues: [
      { s: 'The window was broken by a baseball.', out: '' },
      { s: 'Yui was taught the piano inside all afternoon.', out: 'Yui' },
      { s: 'Ken’s ball was kept in his bag all day.', out: 'Ken' },
      { s: 'Mai was invited to a party in another town.', out: 'Mai' },
      { s: 'A baseball with “TARO” written on it was found in the room.', out: '' },
    ], solved: 'The window was broken by Taro!' },
];
export function MysteryDoer({ ctx }: { ctx: GameCtx }) {
  const cases = useMemo(() => shuffle(DOER_CASES), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [n, setN] = useState(1); const [score, setScore] = useState(0); const [acc, setAcc] = useState<string | null>(null);
  const c = cases[i];
  useEffect(() => { if (stage === 'play' && c && n <= c.clues.length) say(c.clues[n - 1].s); }, [stage, i, n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (stage === 'intro') return <Intro title="🔍 Mystery Doer" go="🔍 Start the case"
    lead={<>Something was broken… but <b>by whom?</b> Passive sentences hide the doer (“The vase <b>was broken</b>”). Read the clues, cross out suspects, and find who did it!</>}
    ja="受け身の文（〜された）がヒント。だれがやったか推理しよう！"
    extra={<p className="gp-small">Look for <b>was / were + done</b> and <b>by …</b></p>} onGo={() => setStage('play')} />;
  if (stage === 'end' || !c) return <End medal={score === cases.length ? '🏆' : '🔍'} score={score} total={cases.length} title="Mystery Doer" ctx={ctx}
    line="The passive: was + broken / eaten / seen (+ by someone)." />;
  const shown = c.clues.slice(0, n); const out = new Set(shown.map(x => x.out).filter(Boolean));
  const all = n >= c.clues.length;
  const accuse = (who: string) => {
    if (acc || !all) return;
    setAcc(who); const ok = who === c.doer; ctx.record(c.crime, ok);
    if (ok) { sfx.win(); setScore(s => s + 1); say(c.solved); } else sfx.bad();
  };
  return (
    <div className="gp-wrap">
      <Bar name={'🔍 ' + c.crime} i={i} n={cases.length} score={score} />
      <div className="gp-card">
        <div className="gp-suspects">
          {c.suspects.map(([nm, e]) => (
            <button key={nm} type="button" disabled={!all || !!acc} onClick={() => accuse(nm)}
              className={'gp-suspect' + (out.has(nm) ? ' is-out' : '') + (acc ? (nm === c.doer ? ' is-ok' : acc === nm ? ' is-no' : '') : '')}>
              <span className="gp-emoji">{e}</span><b>{nm}</b>
            </button>
          ))}
        </div>
        <ol className="gp-clues">{shown.map((x, k) => <li key={k} className="is-new" onClick={() => say(x.s)}>{x.s}</li>)}</ol>
        <div className="gp-center">
          {!all && <button type="button" className="gp-go" onClick={() => setN(n + 1)}>🔎 Next clue</button>}
          {all && !acc && <p className="gp-q">Who did it? Tap the suspect! <span className="gp-small" lang="ja">犯人をタップ！</span></p>}
          {acc && <><p className="gp-msg">{acc === c.doer ? '🎉 ' + c.solved : `Not ${acc}… ${c.solved}`}</p>
            <p className="gp-small">Active: {c.doer} {c.solved.includes('eaten') ? 'ate the cake' : c.solved.includes('vase') ? 'broke the vase' : 'broke the window'}. · Passive: {c.solved}</p>
            <button type="button" className="gp-go" onClick={() => { setAcc(null); setN(1); if (i + 1 < cases.length) setI(i + 1); else setStage('end'); }}>Next ➜</button></>}
        </div>
      </div>
    </div>
  );
}

/* ============================================================ 📦 Classroom Courier (bring vs take) */
export const PLACES = [
  { id: 'home', label: 'home', e: '🏠', to: 'home' },
  { id: 'school', label: 'school', e: '🏫', to: 'to school' },
  { id: 'park', label: 'the park', e: '🏞️', to: 'to the park' },
  { id: 'library', label: 'the library', e: '📚', to: 'to the library' },
];
export const PARCELS = [['your umbrella', '☂️'], ['your lunch', '🍱'], ['the ball', '⚽'], ['this book', '📕'], ['your recorder', '🎶'], ['a water bottle', '🧴']];
export type CourierRound = { speaker: typeof PLACES[number]; from: typeof PLACES[number]; dest: typeof PLACES[number]; item: string[]; verb: 'bring' | 'take'; s: string };
export function courierRounds(n = 8): CourierRound[] {
  const out: CourierRound[] = [];
  for (let k = 0; k < n; k++) {
    const verb = k % 2 === 0 ? 'bring' : 'take';
    const [a, b] = shuffle(PLACES);
    /* bring: the parcel comes to where the speaker is; take: it goes away from the speaker */
    const speaker = verb === 'bring' ? b : a, from = a, dest = b;
    const item = PARCELS[k % PARCELS.length];
    out.push({ speaker, from, dest, item, verb, s: `Please ${verb} ${item[0]} ${dest.to}.` });
  }
  return shuffle(out);
}
export function ClassroomCourier({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => courierRounds(8), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [i, setI] = useState(0); const [score, setScore] = useState(0); const [ans, setAns] = useState<string | null>(null);
  const r = rounds[i];
  if (stage === 'intro') return <Intro title="📦 Classroom Courier" go="📦 Start delivering"
    lead={<><b>bring</b> = to <b>here</b>, where the speaker is. <b>take</b> = away from here, to <b>there</b>.</>}
    ja="bring は「話している人のところへ持ってくる」、take は「よそへ持っていく」。"
    extra={<div className="gp-row"><div className="gp-side gp-actor"><b>🧑‍🏫 at school:</b><span>“Please <b>bring</b> your recorder to school.”</span></div><div className="gp-side gp-statue"><b>👩 at home:</b><span>“Please <b>take</b> your umbrella to school.”</span></div></div>}
    onGo={() => setStage('play')} />;
  if (stage === 'end' || !r) return <End medal={score >= 7 ? '🏆' : '📦'} score={score} total={rounds.length} title="Classroom Courier" ctx={ctx}
    line="Bring it HERE. Take it THERE." />;
  const blank = r.s.replace(r.verb, '____');
  const pick = (v: string) => {
    if (ans) return;
    setAns(v); const ok = v === r.verb; ctx.record(r.s, ok); say(r.s);
    if (ok) sfx.good(); else sfx.bad();
    if (ok) setScore(s => s + 1);
  };
  return (
    <div className="gp-wrap">
      <Bar name="📦 Classroom Courier" i={i} n={rounds.length} score={score} />
      <div className="gp-card gp-center">
        <div className="gp-map">
          <div className="gp-place"><span className="gp-bigemoji">{r.from.e}</span><b>{r.from.label}</b>{r.speaker.id === r.from.id && <span className="gp-speaker">🗣️ speaker here</span>}</div>
          <div className="gp-road">{ans && <span key={i} className="gp-parcel">{r.item[1]}</span>}{!ans && <span>{r.item[1]}</span>}<i /></div>
          <div className="gp-place"><span className="gp-bigemoji">{r.dest.e}</span><b>{r.dest.label}</b>{r.speaker.id === r.dest.id && <span className="gp-speaker">🗣️ speaker here</span>}</div>
        </div>
        <p className="gp-q">The speaker is at <b>{r.speaker.label}</b>: “{blank}”</p>
        <div className="gp-row">
          {(['bring', 'take'] as const).map(v => (
            <button key={v} type="button" className={'gp-pick' + (ans ? (v === r.verb ? ' is-ok' : ans === v ? ' is-no' : ' is-dim') : '')} onClick={() => pick(v)}>
              <span className="gp-emoji">{v === 'bring' ? '⬅️🗣️' : '🗣️➡️'}</span><b>{v}</b>
            </button>
          ))}
        </div>
        {ans && <><p className="gp-msg">{r.verb === 'bring' ? `It comes to where the speaker is (${r.dest.e} ${r.dest.label}): bring.` : `It goes away from the speaker (${r.speaker.e}) to ${r.dest.label}: take.`}</p>
          <button type="button" className="gp-go" onClick={() => { setAns(null); if (i + 1 < rounds.length) setI(i + 1); else setStage('end'); }}>Next ➜</button></>}
      </div>
    </div>
  );
}

export const GRAMMAR_PLAY_GAMES_2 = { detective: GrammarDetective, timetrain: TenseTimeMachine, politemeter: PoliteMeter, doer: MysteryDoer, courier: ClassroomCourier };
