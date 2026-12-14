// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: classroom favourites (ideas popular on ALTopedia) turned into real LANGUAGE ACTIVITIES.
   Each keeps the fun mechanic but adds the brief's three criteria: real purpose, information gap, construction.
   Original ideas: Secret Attack & Janken Stealers & When/If Psychology Test (jiggswalsh), Gachapon, Typhoon/mystery box,
   Family Feud survey, Nanja Monja, Burger Time, "Late for school – If I were you". All new implementations. */
import { CLAY, CLAY_MONSTERS, ClayImg, monsterUrl } from './clayart';
import { unitLines } from '../data/unitActs';
import { HowTo, IMG } from './howto';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { KEY_PAIRS } from '../data/keySentences';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { Criteria, Dialogue, Plan } from './langacts';
import './activities.css';
import { VocabularyEmoji } from '../components/vocabemoji';

function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const lvl = (ctx: GameCtx) => (ctx.grade >= 9 ? 3 : ctx.grade >= 8 ? 2 : ctx.grade >= 7 ? 1 : ctx.grade >= 5 ? 0 : -1);
const isEmoji = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥]/.test(p) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(p);
const art = (w: string) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const plural = (w: string) => (/(s|sh|ch|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /fish|sheep|rice|bread|juice|milk|water|tea|soup|curry|pizza|cheese/.test(w) ? w : w + 's');
const TEAM_C = ['#FF5C6C', '#3FA7FF', '#36C27A', '#FFC83D', '#A57BFF', '#FF8A3D'];
function picWords(ctx: GameCtx, re?: RegExp): Item[] { const s = new Set<string>(); return ctx.pool.concat(ctx.all || []).filter(i => isEmoji(i.p) && /^[a-z][a-z ]{1,16}$/.test(i.w) && (!re || re.test(i.group)) && !s.has(i.w) && (s.add(i.w), true)); }
function unitKey(): string { try { const p = window.location.hash.replace(/^#\/?/, '').split('/'); return p[0] + '/' + (p[1] || ''); } catch { return ''; } }
/** Yes/No question for a word, by its group. */
function ynQ(it: Item): { q: string; yes: string; no: string } {
  const g = it.group.toLowerCase(), w = it.w;
  if (/action|fun and play/.test(g)) return { q: `Can you ${w}?`, yes: 'Yes, I can.', no: 'No, I can’t.' };
  if (/sport/.test(g)) return { q: `Do you play ${w}?`, yes: 'Yes, I do.', no: 'No, I don’t.' };
  if (/instrument/.test(g)) return { q: `Can you play the ${w}?`, yes: 'Yes, I can.', no: 'No, I can’t.' };
  if (/countr|world|place|town|landmark/.test(g)) return { q: `Do you want to go to ${/^[A-Z]/.test(w) ? w : 'the ' + w}?`, yes: 'Yes, I do.', no: 'No, I don’t.' };
  if (/thing|stationery|clothes|gift|present|supplies|object/.test(g)) return { q: `Do you have ${art(w)}?`, yes: 'Yes, I do.', no: 'No, I don’t.' };
  if (/animal|fruit|bug|sea|vegetable/.test(g)) return { q: `Do you like ${plural(w)}?`, yes: 'Yes, I do.', no: 'No, I don’t.' };
  return { q: `Do you like ${w}?`, yes: 'Yes, I do.', no: 'No, I don’t.' };
}
const BANK_Q: Record<number, string[]> = {
  [-1]: ['What color do you like?', 'What animal do you like?', 'What food do you like?', 'How many pencils do you have?', 'Do you like cats?'],
  0: ['What do you want to be?', 'Where do you want to go?', 'What sport can you play?', 'What time do you get up?', 'What did you eat for breakfast?', 'When is your birthday?'],
  1: ['What do you usually do on Sundays?', 'What did you do last weekend?', 'What are you good at?', 'Who is your favorite singer?', 'What do you want to do this summer?', 'How do you come to school?'],
  2: ['What are you going to do this weekend?', 'What do you want to be in the future?', 'What do you enjoy doing?', 'Which season do you like the best?', 'What do you have to do at home?', 'What will you do after school?'],
  3: ['Have you ever been abroad?', 'How long have you lived in your town?', 'What would you do if you had a million yen?', 'What do you wish you could do?', 'Who is the person you respect the most?', 'What have you never tried?'],
};
function unitQuestions(ctx: GameCtx): string[] {
  const k = unitKey(); const ps = (KEY_PAIRS[k] || []).map(p => p[0].replace(/___\([^)]*\)/g, '___')).filter(q => /\?$/.test(q));
  const fromWords = picWords(ctx).slice(0, 6).map(i => ynQ(i).q);
  const own = Array.from(new Set([...unitLines('strike', []), ...ps, ...fromWords])); // the unit’s own questions; the grade bank only tops up a thin unit
  return (own.length >= 4 ? own : Array.from(new Set([...own, ...(BANK_Q[lvl(ctx)] || BANK_Q[0])]))).slice(0, 12);
}
function Teams({ n, setN }: { n: number; setN: (x: number) => void }) { return <label className="u-sel">Teams <select value={n} onChange={e => setN(+e.target.value)}>{[2, 3, 4, 5, 6].map(x => <option key={x}>{x}</option>)}</select></label>; }

/* =====================================================================
   1. ⚔️ SECRET STRIKE (from “Secret Attack”): teams hide TRUE answers; others ask to strike
   ===================================================================== */
export function SecretStrike({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const words = useMemo(() => {
    const ok = (i: Item) => !/weather|feeling|personality|how was|time|number|day|month|date|shape|color|size|taste|greeting|expression|adjective|adverb|direction|position/i.test(i.group);
    const w = picWords({ ...ctx, all: [] } as any).filter(ok); const byG: Record<string, Item[]> = {}; w.forEach(i => { (byG[i.group] = byG[i.group] || []).push(i); });
    const best = Object.values(byG).sort((a, b) => b.length - a.length)[0] || [];
    return best.length >= 4 ? best : w;
  }, [ctx]);
  const [n, setN] = useState(4); const [hearts, setHearts] = useState<number[]>([3, 3, 3, 3, 3, 3]); const [round, setRound] = useState(0); const [turn, setTurn] = useState(0); const [target, setTarget] = useState(-1); const [log, setLog] = useState<string[]>([]); const [lastHit, setLastHit] = useState(false);
  const opts = useMemo(() => shuffle(words.length >= 4 ? words : [{ w: 'cats', p: '🐱', j: '', group: 'Animals' }, { w: 'dogs', p: '🐶', j: '', group: 'Animals' }, { w: 'rabbits', p: '🐰', j: '', group: 'Animals' }, { w: 'pandas', p: '🐼', j: '', group: 'Animals' }] as Item[]).slice(0, 6), [words, round]);
  const likeW = (o: Item) => (/animal|fruit|bug|sea|vegetable/i.test(o.group) ? plural(o.w) : o.w);
  const askQ = (o: Item) => L < 0 ? `Do you like ${likeW(o)}?` : L === 0 ? ynQ(o).q : L === 1 ? ynQ(o).q : L === 2 ? `When you have free time, do you enjoy ${likeW(o)}?` : `If you were choosing one, would you pick ${likeW(o)}?`;
  const frame = L < 0 ? 'Do you like ___? — Yes, I do. / I like ___.' : L === 0 ? 'I can ___. / I want to ___. / What ___ do you like?' : L === 1 ? 'Do you ___? / Can you ___? — Yes, we do. / No, we don’t.' : L === 2 ? 'Did you ___ yesterday? / When you have free time, do you ___?' : 'If I were …, I would ___. / Would you pick ___?';
  const hit = (yes: boolean) => {
    if (target < 0) return; const lose = round >= 4 ? 1 : 0.5;
    setLastHit(yes);
    if (yes) { setHearts(h => h.map((v, i) => (i === target ? Math.max(0, v - lose) : v))); sfx.boom(); setLog(l => [`Team ${turn + 1} ⚔️ Team ${target + 1}: HIT!`, ...l].slice(0, 6)); }
    else { sfx.whoosh(); setLog(l => [`Team ${turn + 1} → Team ${target + 1}: miss`, ...l].slice(0, 6)); }
    setTarget(-1); const nt = (turn + 1) % n; setTurn(nt); if (nt === 0) setRound(r => r + 1);
  };
  const alive = hearts.slice(0, n).filter(h => h > 0).length;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Secret Strike" plan={{ goals: ['Each team secretly writes ONE true answer about its members (e.g. something one member really likes or can do).', 'Other teams ask Yes/No questions to find it. A correct guess = strike! Real questions, real answers, real stakes.'], tips: ['Answers must be TRUE for at least one team member: the team must agree (talk!).', 'Show the options so guesses are real reasoning (not random shouting).', 'From round 5, a strike costs a whole heart.', 'Teams with no hearts still ask questions, so nobody is idle.', 'Idea: ALTopedia “Secret Attack” (jiggswalsh), changed into an information-gap activity.'], steps: [['Hide', '1 min', 'Each team writes one secret answer from the options (true for a member).'], ['Ask', '1 min / turn', 'The team whose turn it is picks a target team and asks: “Do you like…?”'], ['Answer', 'live', 'The target answers truthfully: “Yes, we do!” = HIT, “No, we don’t.” = miss.'], ['New round', '—', 'After everyone asks, teams write a new secret (new options).']] }} />
      <HowTo id="strike" grade={ctx.grade} />
      <Criteria purpose="Survive with the most hearts." gap="Each team’s answer is secret." build="Teams agree on a true answer about themselves, and choose who to ask and what." />
      <Dialogue lines={[['A', 'Team 3! ' + askQ(opts[0] || { w: 'cats', p: '🐱', j: '', group: 'Animals' })], ['B', L >= 3 ? 'No, we wouldn’t! (Miss!)' : 'No, we don’t! (Miss!)'], ['A', 'Hmm… ' + askQ(opts[1] || { w: 'dogs', p: '🐶', j: '', group: 'Animals' })], ['B', L >= 3 ? 'Yes, we would! (Hit!)' : 'Yes, we do! (Hit!)']]} />
      <p className="u-center"><b>Frame:</b> {frame}</p>
      <div className="u-row"><Teams n={n} setN={x => { setN(x); setTurn(0); }} /><span className="u-pill">Round {round + 1}</span></div>
      <div className="st-hero">{lastHit ? <ClayImg className="st-pins" src={IMG.strike('pins')} e="🎳" /> : <ClayImg className="st-art" src={IMG.strike('envelope')} e="✉️" />}</div>
      <div className="la-grid">{opts.map(o => <button key={o.w} className="la-opt" onClick={() => say(askQ(o))}><VocabularyEmoji word={o.w} p={o.p} className="la-pic" /><span>{o.w}</span></button>)}</div>
      <p className="u-center u-muted">1️⃣ Each team: write one of these secretly (true for someone in your team!). 2️⃣ Take turns asking.</p>
      <div className="al-teams">{hearts.slice(0, n).map((h, i) => <button key={i} className={'al-team' + (i === turn ? ' turn' : '') + (i === target ? ' tgt' : '') + (h <= 0 ? ' out' : '')} style={{ borderColor: TEAM_C[i] }} disabled={i === turn} onClick={() => { setTarget(i); setLastHit(false); sfx.tick(); }}><b style={{ color: TEAM_C[i] }}>Team {i + 1}</b><span>{'❤️'.repeat(Math.floor(h))}{h % 1 ? '💔' : ''}{h <= 0 ? '💀' : ''}</span>{i === turn && <em>asking</em>}</button>)}</div>
      {target >= 0 ? <div className="la-layer"><p className="la-q">Team {turn + 1} asks Team {target + 1}…</p><div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => hit(true)}>💥 “Yes!” Hit!</button><button className="u-btn u-big-btn" onClick={() => hit(false)}>💨 “No.” Miss</button></div></div> : <p className="u-center">Team {turn + 1}: tap the team you want to ask.</p>}
      {log.length > 0 && <div className="la-hist">{log.map((l, i) => <span key={i} className="u-pill">{l}</span>)}</div>}
      <div className="u-row"><button className="u-btn" onClick={() => { setRound(r => r + 1); setLastHit(false); }}>🔀 New options</button><button className="u-btn" onClick={() => { setHearts([3, 3, 3, 3, 3, 3]); setRound(0); setTurn(0); setLog([]); setLastHit(false); }}>Reset</button><button className="u-btn" disabled={!log.length} onClick={() => { const m = Math.max(...hearts.slice(0, n)); ctx.finish(Math.min(log.length, 8), 8, { title: alive <= 1 ? 'Team ' + (hearts.indexOf(m) + 1) + ' survives!' : 'Team ' + (hearts.indexOf(m) + 1) + ' has the most hearts!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   2. ✊ JANKEN STEAL (from “Janken Stealers”): ask a classmate, report it, janken to steal
   ===================================================================== */
export function JankenSteal({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx); const qs = useMemo(() => unitQuestions(ctx), [ctx]);
  const [n, setN] = useState(5); const [pts, setPts] = useState<number[]>([10, 10, 10, 10, 10, 10]); const [q, setQ] = useState(1); const [asker, setAsker] = useState(0); const [target, setTarget] = useState(-1); const [cur, setCur] = useState(() => rand(qs)); const [step, setStep] = useState<'ask' | 'report' | 'janken'>('ask');
  const next = () => { setQ(x => x + 1); setAsker(a => (a + 1) % n); setTarget(-1); setCur(rand(qs)); setStep('ask'); };
  const steal = (win: boolean) => { if (win) { setPts(p => p.map((v, i) => (i === asker ? v + q : i === target ? Math.max(0, v - q) : v))); sfx.coin(); say('Steal!'); } else sfx.bad(); next(); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Janken Steal" plan={{ goals: ['A student asks a classmate from another team a real question, then their teammate REPORTS the answer to the class (third person).', 'Only a correct report earns the janken chance to steal points: everyone must listen.'], tips: ['Points to steal go up every question (1, 2, 3…), so the game stays exciting to the end.', 'The answer must be true. The reporter must not ask again: listen the first time!', 'Rotate askers by rows so everyone takes part.', 'Only the asking team can steal (if they lose janken, nothing happens).', 'Idea: ALTopedia “Janken Stealers!” (jiggswalsh), changed into an interview + report activity.'], steps: [['Ask', '30 s', 'Team asker chooses a student from another team and asks the question.'], ['Answer', '15 s', 'The student answers truthfully.'], ['Report', '15 s', 'The asker’s teammate reports: “Ken likes cats.” The answerer says “That’s right!”'], ['Janken', '10 s', 'Correct report → janken with that team. Win = steal points.']] }} />
      <HowTo id="jsteal" grade={ctx.grade} />
      <Criteria purpose="Steal points from other teams." gap="Only the answering student knows their answer." build="The answer is about the student’s own life; the reporter builds a new third-person sentence." />
      <Dialogue lines={[['A', cur.replace('___', '…')], ['B', '(true answer) I like…'], ['A', L < 1 ? '(teammate to the class) Ken’s answer is “cats”!' : '(teammate to the class) He / She likes…'], ['B', 'That’s right! Janken, pon!']]} />
      <div className="u-row"><Teams n={n} setN={setN} /><span className="u-pill">Question {q}: steal {q} {q === 1 ? 'point' : 'points'}</span></div>
      <div className="al-teams">{pts.slice(0, n).map((v, i) => <button key={i} className={'al-team' + (i === asker ? ' turn' : '') + (i === target ? ' tgt' : '')} style={{ borderColor: TEAM_C[i] }} disabled={i === asker || step !== 'ask'} onClick={() => setTarget(i)}><b style={{ color: TEAM_C[i] }}>Team {i + 1}</b><span className="al-big">{v}</span>{i === asker && <em>asking</em>}</button>)}</div>
      <p className="la-q">{cur} <button className="u-btn" onClick={() => say(cur.replace(/\s*___\s*/g, '… '))}>🔊</button></p>
      {cur.includes('___') && <p className="u-center u-small">___ = the asker chooses the word.</p>}
      {step === 'ask' && <div className="u-row"><button className="u-btn" onClick={() => setCur(rand(qs))}>🔀 Other question</button><button className="u-btn u-main u-big-btn" disabled={target < 0} onClick={() => setStep('report')}>{target < 0 ? 'Tap the team you will ask' : `Asked Team ${target + 1} ✓ → Report`}</button></div>}
      {step === 'report' && <div className="la-layer"><ClayImg className="jk-rep" src={IMG.janken('report')} e="📣" /><p>Teammate, report to the class: <b>{L < 1 ? '“Ken’s answer is ___.”' : '“He / She ___.”'}</b> Is it right?</p><div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => { setStep('janken'); sfx.good(); }}>✅ “That’s right!”</button><button className="u-btn" onClick={() => { sfx.bad(); next(); }}>❌ Wrong report</button></div></div>}
      {step === 'janken' && <div className="la-layer"><div className="jk-hands"><ClayImg className="jk-hand" src={IMG.janken('rock')} e="✊" /><ClayImg className="jk-hand" src={IMG.janken('scissors')} e="✌️" /><ClayImg className="jk-hand" src={IMG.janken('paper')} e="✋" /></div><p className="la-q">✊✌️✋ Janken: Team {asker + 1} vs Team {target + 1}!</p><div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => steal(true)}>🏆 Team {asker + 1} wins: steal {q}!</button><button className="u-btn" onClick={() => steal(false)}>Lost janken</button></div></div>}
      <div className="u-row"><button className="u-btn" disabled={q < 2} onClick={() => { const m = Math.max(...pts.slice(0, n)); ctx.finish(Math.min(q - 1, 8), 8, { title: 'Team ' + (pts.indexOf(m) + 1) + ' wins with ' + m + '!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   3. 🎰 GACHA TALK (from “Gachapon!”): pull a capsule = a talk mission, partner reports
   ===================================================================== */
type Cap = { r: 'common' | 'rare' | 'legend'; t: string; pts: number };
function capsules(ctx: GameCtx): Cap[] {
  const L = lvl(ctx); const w = picWords(ctx).slice(0, 8).map(i => i.w); const W = () => (w.length ? rand(w) : rand(['summer', 'curry', 'soccer', 'cats', 'music']));
  const c: Cap[] = [];
  for (let i = 0; i < 6; i++) {
    const word = W();
    const common = L < 0 ? `Say “I like ${word}.” or “I don’t like ${word}.” Partner: say “Me too!” or “Oh!”`
      : L === 0 ? `Say 2 sentences about “${word}”. (I like… / I can… / I want to…)`
      : L === 1 ? `Talk about “${word}” for 20 seconds (use present tense or “can”). Partner: ask one question.`
      : L === 2 ? `Talk about “${word}” for 20 seconds (use past tense or “When …,”). Partner: ask one question.`
      : `Talk about “${word}” for 20 seconds (try “If I were …, I would …”). Partner: ask one question.`;
    c.push({ r: 'common', pts: 1, t: common });
  }
  const rare = L < 0 ? [
    'Ask your partner “Do you like ___?” 3 times. Tell the class one answer.',
    'Say your favorite color, animal, or food: “I like ___.”',
    'Say 3 words from this unit! Your partner repeats them.',
    'Find one thing that you and your partner BOTH like: “I like ___.” “Me too!”',
  ] : L === 0 ? [
    'Ask your partner 3 questions (“What ___ do you like?” / “Can you ___?”). Tell the class one answer.',
    'Tell your partner your favorite thing in this unit and why.',
    'Say what you can do and what you want to do: “I can ___. I want to ___.”',
    'Find one thing that you and your partner BOTH like.',
  ] : L === 1 ? [
    'Ask your partner 3 questions. Then tell the class one answer.',
    'Tell your partner what you can do and what you do on Sundays.',
    'Say what you want to do this weekend.',
    'Find one thing that you and your partner BOTH like.',
  ] : L === 2 ? [
    'Ask your partner 3 questions (past tense or “When …,”). Then tell the class one answer.',
    'Tell your partner about your last weekend. Partner: ask “Really? How was it?”',
    'Say one thing you are going to do this week, and why.',
    'Find one thing that you and your partner BOTH did last week.',
  ] : [
    'Ask your partner 3 questions. Then tell the class one answer.',
    'Tell your partner about your last weekend. Partner: ask “Really? How was it?”',
    'Say “If I were …, I would …” about your dream day, and why.',
    'Find one thing that you and your partner BOTH like.',
  ];
  rare.forEach(t => c.push({ r: 'rare', pts: 3, t }));
  const legend = L < 0 ? [
    'Play a 2-clue quiz! “I like ___. I don’t like ___.” Partner guesses your favorite!',
    'Show something in your pencil case! “This is my ___. It’s (color)!”',
    'Ask your partner 3 “Do you like ___?” questions like a TV reporter!',
  ] : L === 0 ? [
    'Make a quiz about yourself! “Who am I? I like… I can… I want to…” Partner guesses your favorite.',
    'Sell something in your pencil case to your partner! “This is a great ___. It’s…”',
    'Interview your partner with “What ___ do you like?” and “Can you ___?” for 30 seconds!',
  ] : L === 1 ? [
    'Two truths and a lie about yourself (present tense / can). Partner finds the lie!',
    'Sell something in your pencil case to your partner! “This is a great ___. It’s…”',
    'Interview your partner like a TV reporter for 30 seconds!',
  ] : L === 2 ? [
    'Two truths and a lie about your past (“Yesterday I…”). Partner finds the lie!',
    'Tell a short “When I was little, …” story to your partner!',
    'Interview your partner like a TV reporter for 30 seconds!',
  ] : [
    'Two truths and a lie about yourself. Partner finds the lie!',
    'Convince your partner: “If you came to my town, you would love it because…”',
    'Interview your partner like a TV reporter for 30 seconds!',
  ];
  legend.forEach(t => c.push({ r: 'legend', pts: 5, t }));
  return c;
}
export function GachaTalk({ ctx }: { ctx: GameCtx }) {
  const caps = useMemo(() => capsules(ctx), [ctx]);
  const [cur, setCur] = useState<Cap | null>(null); const [spin, setSpin] = useState(false); const [n, setN] = useState(4); const [team, setTeam] = useState(0); const [pts, setPts] = useState<number[]>([0, 0, 0, 0, 0, 0]); const [left, setLeft] = useState(0); const t = useRef<any>(null);
  useEffect(() => () => clearInterval(t.current), []);
  const pull = () => { setSpin(true); setCur(null); sfx.roll(1.3); setTimeout(() => { const r = Math.random(); const pool = caps.filter(c => c.r === (r < 0.12 ? 'legend' : r < 0.42 ? 'rare' : 'common')); const c = rand(pool); setCur(c); setSpin(false); c.r === 'legend' ? sfx.win() : sfx.coin(); }, 1400); };
  const go = () => { setLeft(cur?.r === 'common' ? 30 : 60); clearInterval(t.current); t.current = setInterval(() => setLeft(l => { if (l <= 1) { clearInterval(t.current); sfx.boom(); return 0; } return l - 1; }), 1000); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Gacha Talk" plan={{ goals: ['A team member pulls a gacha capsule: a talk mission. They do it with a partner from ANOTHER team.', 'The partner must report one new fact to the class to bank the points.'], tips: ['Common ⚪ = 1 point, rare 🔵 = 3, legendary 🌈 = 5. Legendary missions are harder.', 'Points only count when the partner reports something they learned: listening matters.', 'Let students pull for their team in turns (rows).', 'Idea: ALTopedia “Gachapon!”, changed into personal talk missions.'], steps: [['Pull', '10 s', 'A student pulls a capsule.'], ['Talk', '30–60 s', 'They do the mission with a partner from another team.'], ['Report', '20 s', 'The partner reports: “Ken told me…”'], ['Bank', '—', 'Correct report → tap +points for the puller’s team.']] }} />
      <HowTo id="gacha" grade={ctx.grade} />
      <Criteria purpose="Collect the most capsule points." gap="The partner doesn’t know what the speaker will say." build="Missions are about the student’s own life and opinions." />
      <div className="u-row"><Teams n={n} setN={setN} /></div>
      <div className="al-teams">{pts.slice(0, n).map((v, i) => <button key={i} className={'al-team' + (i === team ? ' turn' : '')} style={{ borderColor: TEAM_C[i] }} onClick={() => setTeam(i)}><b style={{ color: TEAM_C[i] }}>Team {i + 1}</b><span className="al-big">{v}</span></button>)}</div>
      <div className="al-gacha"><div className={'al-machine clay' + (spin ? ' spin' : '')}><ClayImg className="gc-machine" src={IMG.gacha('machine')} e="🎰" /></div>
        {cur && <div className={'al-cap ' + cur.r}><ClayImg className="gc-cap" src={IMG.gacha(cur.r === 'legend' ? 'legend' : cur.r === 'rare' ? 'rare' : 'common')} e={cur.r === 'legend' ? '🌈' : cur.r === 'rare' ? '🔵' : '⚪'} /><b>{cur.r === 'legend' ? '🌈 LEGENDARY (5)' : cur.r === 'rare' ? '🔵 RARE (3)' : '⚪ COMMON (1)'}</b><p>{cur.t}</p></div>}</div>
      <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={spin} onClick={pull}>🎰 Pull for Team {team + 1}</button>{cur && <button className="u-btn" onClick={go}>⏱️ {left ? left + 's' : 'Start timer'}</button>}{cur && <button className="u-btn u-main" onClick={() => { setPts(p => p.map((v, i) => (i === team ? v + cur.pts : v))); setCur(null); setTeam(x => (x + 1) % n); sfx.win(); }}>✅ Partner reported! +{cur.pts}</button>}</div>
      <div className="u-row"><button className="u-btn" disabled={!pts.some(Boolean)} onClick={() => { const m = Math.max(...pts.slice(0, n)); ctx.finish(Math.min(m, 10), 10, { title: 'Team ' + (pts.indexOf(m) + 1) + ' wins!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   4. 🔮 PSYCHOLOGY TEST (from “When/If Psychology test”): predict your partner, then ask
   ===================================================================== */
const PSY: { q: Record<string, string>; o: string[]; m: string[] }[] = [
  { q: { g34: 'A magic door! What color do you like?', g56: 'You see a door in the forest. What color do you want?', j1: 'You find a door in the forest. What color is it?', j2: 'When you find a door in the forest, what color is it?', j3: 'If you found a door in a forest, what color would it be?' }, o: ['red 🔴', 'blue 🔵', 'gold 🟡', 'black ⚫'], m: ['You are full of energy!', 'You are calm and kind.', 'You want to be famous!', 'You are mysterious.'] },
  { q: { g34: 'What animal do you like in your room?', g56: 'An animal is in your room. What animal do you want?', j1: 'An animal is in your room. What animal is it?', j2: 'When you open your door, an animal is there. What animal is it?', j3: 'If an animal lived in your room, what would it be?' }, o: ['a cat 🐱', 'a dog 🐶', 'a dragon 🐉', 'a panda 🐼'], m: ['That is how you act at school: free!', 'That is how you act with friends: loyal!', 'That is your secret power!', 'That is how you relax: slow and happy.'] },
  { q: { g34: 'A magic box! What do you like?', g56: 'You get a magic box. What do you want inside?', j1: 'You get a magic box. What is in it?', j2: 'When you open a magic box, what do you see?', j3: 'If you got a magic box, what would be inside?' }, o: ['money 💰', 'a letter ✉️', 'food 🍰', 'nothing 🫥'], m: ['You love adventure.', 'You value friendship most.', 'You enjoy every day!', 'You are a dreamer.'] },
  { q: { g34: 'A big river or a small river? Which one?', g56: 'You see a river. How big is it? Can you swim in it?', j1: 'You see a river. How big is it?', j2: 'When you walk, you see a river. How big is it?', j3: 'If you saw a river, how wide would it be?' }, o: ['very small 💧', 'small 🏞️', 'big 🌊', 'huge 🌀'], m: ['Your worries are tiny today!', 'You have a few small worries.', 'You are thinking about something big.', 'You love big challenges!'] },
  { q: { g34: 'Where do you like to sleep?', g56: 'Where do you want to sleep tonight?', j1: 'Where do you sleep tonight?', j2: 'When you are very tired, where do you want to sleep?', j3: 'If you could sleep anywhere tonight, where would you sleep?' }, o: ['on a cloud ☁️', 'in a castle 🏰', 'on the beach 🏖️', 'in my bed 🛏️'], m: ['You need more free time!', 'You want to be a leader.', 'You need a vacation!', 'You love your home.'] },
  { q: { g34: 'You see a ghost! What do you say?', g56: 'You meet a ghost! What can you say?', j1: 'You meet a ghost. What do you say?', j2: 'When you meet a ghost, what do you say?', j3: 'If you met a ghost, what would you say?' }, o: ['“Hello!” 👋', '“Help!” 😱', '“Let’s be friends!” 🤝', 'nothing, I run 🏃'], m: ['You are brave and friendly.', 'You are honest about your feelings.', 'You can make friends anywhere!', 'You are fast and careful.'] },
];
export function PsychTest({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx); const mode = L < 0 ? 'g34' : L === 0 ? 'g56' : L === 1 ? 'j1' : L === 2 ? 'j2' : 'j3';
  const [i, setI] = useState(0); const [show, setShow] = useState(false); const [right, setRight] = useState(0); const [tot, setTot] = useState(0);
  const P = PSY[i % PSY.length]; const Q = P.q[mode];
  const ans = mode === 'g34' ? 'I like ___. / It’s ___.' : mode === 'g56' ? 'I want ___. / I can ___.' : mode === 'j1' ? 'It’s ___. / I ___.' : mode === 'j2' ? 'When I find…, I…' : 'If I were there, I would…';
  return (
    <div className="u-sent act-wrap">
      <Plan title="Psychology Test" plan={{ goals: ['Before asking, each student PREDICTS their partner’s answer (secretly). Then they ask, answer and compare.', 'The (just-for-fun!) meanings make everyone want to hear the answers and talk about them.'], tips: ['Stress: this is just for fun, not a real test. Answer quickly, without thinking too much.', 'Prediction is the information gap: “I think you chose blue.”', 'After each meaning, partners react: “That’s true!” / “No way!”', mode === 'j2' ? 'Target: When…, …' : mode === 'j3' ? 'Target: If + past, would…' : mode === 'j1' ? 'Target: present tense & can' : mode === 'g56' ? 'NH Elementary: I want to… / I can…' : 'Let’s Try: single words & I like…', 'Idea: ALTopedia “When/If Psychology test!” (jiggswalsh); new questions and meanings.'], steps: [['Predict', '20 s', 'Read the question. Write what you think your partner will answer.'], ['Ask', '40 s', 'Ask your partner and write their answer. Were you right?'], ['Meaning', '30 s', 'Reveal the meaning. React and report: “Yui chose gold. She wants to be famous!”']] }} />
      <HowTo id="psych" grade={ctx.grade} />
      <Criteria purpose="Find out if you know your partner, and what their answer “means”." gap="You must predict before you know your partner’s answer." build="Answers are each student’s own imagination; the report and reactions are their own." />
      <Dialogue lines={[['A', Q], ['B', mode === 'g34' ? 'I like blue!' : mode === 'g56' ? 'I want a blue door!' : mode === 'j1' ? 'It’s blue!' : mode === 'j2' ? 'When I find a door, it’s blue!' : 'If I found a door, it would be blue!'], ['A', 'I knew it! / Really? I thought red!'], ['B', 'What does it mean?']]} />
      <p className="u-center u-muted">Question {i % PSY.length + 1} of {PSY.length}. First, write your PREDICTION for your partner! 予想を書いてから聞こう。</p>
      <p className="la-q">{Q} <button className="u-btn" onClick={() => say(Q)}>🔊</button></p>
      <p className="u-center"><b>Answer:</b> {ans}</p>
      <div className="jh-ops">{P.o.map((o, k) => <div key={k} className="jh-op"><b>{o}</b>{show && <span>➡️ {P.m[k]}</span>}</div>)}</div>
      <div className="u-row">{!show ? <button className="u-btn u-main u-big-btn" onClick={() => { setShow(true); sfx.win(); }}>🔮 Reveal the meanings</button> : <>
        <button className="u-btn" onClick={() => { setRight(r => r + 1); setTot(t => t + 1); sfx.coin(); }}>🎯 My prediction was right! ({right})</button>
        <button className="u-btn" onClick={() => setTot(t => t + 1)}>✗ Wrong prediction</button>
        <button className="u-btn u-main" onClick={() => { setI(x => x + 1); setShow(false); }}>Next question ➜</button></>}</div>
      {show && <p className="u-center">Report: “{mode === 'g34' || mode === 'g56' || mode === 'j1' ? 'Yui’s door is gold. She wants to be famous!' : mode === 'j2' ? 'When Yui finds a door, it is gold. She wants to be famous!' : 'If Yui found a door, it would be gold. She wants to be famous!'}”</p>}
      <div className="u-row"><button className="u-btn" disabled={!tot} onClick={() => ctx.finish(right, Math.max(1, tot), { title: 'You know your partner ' + Math.round(right / Math.max(1, tot) * 100) + '%!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   5. ☎️ ADVICE HOTLINE (from “Late for school – If I were you…”): a problem + a SECRET condition
   ===================================================================== */
const PROBLEMS_JA = ['学校におくれそう！', 'ねこがしゅくだいを食べちゃった！', 'イオンモールで自転車のかぎをなくした！', '庭にクマがいる！', '明日テストなのにゲームがしたい。', '友だちのたんじょう日をわすれた！', '雨なのにかさがない。', '授業中におなかがすいた！', '弟がゲームをこわした。', '転校生と話したいけど、はずかしい。'];
const SECRETS_JA = ['お金がない。', '今日は走れない（足がいたい）。', 'スマホがない。', 'とてもねむい。', 'お母さんがとてもきびしい。', '犬がこわい。', '5分しかない。', '声が出ない（のどがいたい）。書くだけ。'];
const PROBLEMS = ['I’m late for school!', 'My cat ate my homework!', 'I lost my bike key at Aeon Mall!', 'There is a bear in my garden!', 'I have a test tomorrow, but I want to play games.', 'I forgot my friend’s birthday!', 'It’s raining and I have no umbrella.', 'I’m so hungry in class!', 'My little brother broke my game.', 'I want to talk to the new student, but I’m shy.'];
const SECRETS = ['You have no money. 💸', 'You can’t run today (your leg hurts). 🦵', 'You have no phone. 📵', 'You are very, very sleepy. 😴', 'Your mom is very strict. 👩', 'You are scared of dogs. 🐕', 'You have only 5 minutes. ⏱️', 'You can’t speak (you have a sore throat), only write. ✍️'];
export function AdviceHotline({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const probs = useMemo(() => unitLines('hotline', PROBLEMS), []); const [prob, setProb] = useState(() => rand(probs)); const [sec, setSec] = useState(() => rand(SECRETS)); const [peek, setPeek] = useState(false); const [n, setN] = useState(4); const [pts, setPts] = useState<number[]>([0, 0, 0, 0, 0, 0]); const [noes, setNoes] = useState(0); const [guessed, setGuessed] = useState(false); const [calls, setCalls] = useState(0);
  const frame = L <= 0 ? 'You can ___. / Let’s ___!' : L === 1 ? 'You can ___. / Why don’t you ___?' : L === 2 ? 'You should ___. / You have to ___.' : 'If I were you, I would ___.';
  const newCall = () => { setProb(rand(probs)); setSec(rand(SECRETS)); setPeek(false); setNoes(0); setGuessed(false); setCalls(c => c + 1); };
  return (
    <div className="u-sent act-wrap">
      <Plan title="Advice Hotline" plan={{ goals: ['A “caller” has a problem AND a secret condition (e.g. “You have no money”). The class gives advice; the caller must refuse advice that breaks the secret and explain why.', 'Advisers listen to the refusals and work out the secret, so their next advice fits.'], tips: ['Only the caller peeks at the secret.', 'Caller: accept or refuse each idea: “Sorry, I can’t. I have no money.” / “Great idea! I will…”', 'The team whose advice the caller accepts gets a point; guessing the secret = bonus point.', L >= 3 ? 'Target: If I were you, I would…' : L === 2 ? 'Target: You should… / You have to…' : 'Target: You can… / Let’s…', 'Idea: ALTopedia “Late for school – If I were you, I would…”, with a secret condition added for the information gap.'], steps: [['Call', '30 s', 'Caller peeks at the secret, then says the problem.'], ['Advice', '3 min', 'Teams give advice with the frame. Caller accepts or refuses with a reason.'], ['Secret', '1 min', 'Teams guess the secret: “Do you have no money?”'], ['Thanks', '30 s', 'Caller: “Thanks! I will ___.”']] }} />
      <HowTo id="hotline" grade={ctx.grade} />
      <Criteria purpose="Help the caller solve the problem (and win points)." gap="Only the caller knows the secret condition." build="Advisers invent advice; the caller decides and explains refusals in their own words." />
      <Dialogue lines={[['A', '(caller) Hello! ' + prob], ['B', frame.split(' / ')[0].replace('___', 'take a taxi')], ['A', 'Sorry, I can’t. I have no money!'], ['B', 'Oh! Then ' + (L >= 3 ? 'I would ask your friend for help.' : 'you can ask your friend.')], ['A', 'Great idea! Thank you!']]} />
      <div className="jh-crime"><span className="la-pic big">☎️</span><div><p className="la-q">“{prob}”</p>{L <= 0 && <p className="u-small" lang="ja">{PROBLEMS_JA[PROBLEMS.indexOf(prob)]}</p>}<div className="u-row"><button className="u-btn" onClick={() => setPeek(p => !p)}>{peek ? '🙈 Hide secret' : '🤫 Caller: peek at your secret'}</button></div>{peek && <p className="act-report">🤫 {sec}{L <= 0 && <><br /><span className="u-small" lang="ja">{SECRETS_JA[SECRETS.indexOf(sec)]}</span></>}</p>}</div></div>
      <p className="u-center"><b>Frame:</b> {frame}</p>
      <div className="u-row"><Teams n={n} setN={setN} /><span className="u-pill">Refusals: {noes}</span><button className="u-btn" onClick={() => { setNoes(x => x + 1); sfx.bad(); say('Sorry, I can’t.'); }}>🙅 “Sorry, I can’t…”</button></div>
      <div className="al-teams">{pts.slice(0, n).map((v, i) => <button key={i} className="al-team" style={{ borderColor: TEAM_C[i] }} onClick={() => { setPts(p => p.map((x, j) => (j === i ? x + 1 : x))); sfx.coin(); say('Great idea! Thank you!'); }}><b style={{ color: TEAM_C[i] }}>Team {i + 1}</b><span className="al-big">{v}</span><em>✅ accepted +1</em></button>)}</div>
      <div className="u-row">{!guessed ? <button className="u-btn" onClick={() => { setGuessed(true); setPeek(true); sfx.win(); }}>🔍 Secret guessed / reveal</button> : <span className="u-pill">Secret: {sec}</span>}<button className="u-btn u-main" onClick={newCall}>📞 Next caller</button></div>
      <div className="u-row"><button className="u-btn" disabled={!calls && !pts.some(Boolean)} onClick={() => { const m = Math.max(...pts.slice(0, n)); ctx.finish(Math.min(calls + 1, 5), 5, { title: m ? 'Team ' + (pts.indexOf(m) + 1) + ' gave the best advice!' : 'Great advice!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   6. 👾 NAME THE MONSTER (from “Nanja Monja”): invent names + a sentence, then remember them
   ===================================================================== */
/* 🧸 12 clay monsters (Google Flow, Dec 2026): each card is a clay photo; the emoji is only the fallback */
const HATS = ['🎩', '👑', '🎀', '🧢', '🌸', '⭐', '🍕', '🎧'];
const BG = ['#FFD0D5', '#CFE8FF', '#D7F5DD', '#FFF0B8', '#E6DAFF', '#FFE0C7'];
export function NameMonster({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const deck = useMemo(() => { const ms = shuffle(CLAY_MONSTERS).slice(0, 8).map(([cid, b], i) => ({ id: i, cid, b, h: HATS[i % HATS.length], bg: BG[i % BG.length] })); return shuffle(ms.flatMap(m => [m, m, m])); }, []);
  const [k, setK] = useState(-1); const [names, setNames] = useState<Record<number, string>>({}); const [txt, setTxt] = useState(''); const [pile, setPile] = useState(0); const [n, setN] = useState(4); const [pts, setPts] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const cur = deck[k]; const known = cur && names[cur.id];
  const flip = () => { setK(x => x + 1); setPile(p => p + 1); setTxt(''); sfx.flip(); };
  const frame = unitLines('monster', [])[0] || (L <= 0 ? 'This is ___. It’s ___ and ___.' : L === 1 ? 'This is ___. ___ can ___, but ___ can’t ___.' : L === 2 ? 'This is ___. ___ is going to ___ tomorrow.' : 'This is ___, a monster who ___.');
  const done = k >= deck.length - 1;
  return (
    <div className="u-sent act-wrap">
      <Plan title="Name the Monster" plan={{ goals: ['The first time a monster appears, the student who flipped it INVENTS its name and one sentence about it.', 'Next time it appears, the first to shout its name AND sentence wins all the cards in the pile.'], tips: ['Names can be silly: “Pizza-Hat Bob”. The sentence makes it a language activity.', 'Students must listen carefully to classmates’ inventions, because those are the answers.', 'In groups of 4–6, students take turns flipping.', 'Idea: the card game “Nanja Monja”, with an English sentence added.'], steps: [['Flip', '5 s', 'Flip a card.'], ['New monster?', '20 s', 'The flipper names it and says one sentence with the frame.'], ['Seen before?', '5 s', 'First to shout the name + sentence wins the pile!'], ['End', '—', 'Most cards wins. Can the class remember ALL the monsters?']] }} />
      <HowTo id="monster" grade={ctx.grade} />
      <Criteria purpose="Win the cards by remembering the monsters." gap="The names and sentences are invented by classmates: only good listeners know them." build="Students invent names and sentences about their monster." />
      <p className="u-center"><b>Frame:</b> {frame}</p>
      <div className="u-row"><Teams n={n} setN={setN} /><span className="u-pill">Pile: {pile} cards</span></div>
      <div className={'al-monster' + (cur ? ' clay' : '')} key={k} style={{ background: cur ? cur.bg : 'var(--u-soft)' }}>{cur ? <ClayImg className="al-mimg" src={monsterUrl(cur.cid)} e={cur.b} /> : <span className="al-mbody">🃏</span>}</div>
      {cur && !known && <div className="la-layer"><h3>✨ A new monster! Name it and say a sentence.</h3><input className="act-input" value={txt} onChange={e => setTxt(e.target.value)} placeholder="Its name (e.g. Pizza-Hat Bob)" aria-label="Monster name" /><div className="u-row"><button className="u-btn u-main" disabled={!txt.trim()} onClick={() => { setNames({ ...names, [cur.id]: txt.trim() }); say('This is ' + txt.trim() + '!'); sfx.coin(); }}>✅ Named!</button></div></div>}
      {cur && known && <div className="la-layer"><p className="la-q">🗣️ What’s its name?</p><div className="la-chips">{pts.slice(0, n).map((v, i) => <button key={i} className="u-chip" onClick={() => { setPts(p => p.map((x, j) => (j === i ? x + pile : x))); setPile(0); sfx.win(); say(`Yes! It's ${known}!`); }}>Team {i + 1} said it first! ({v})</button>)}</div><p className="u-small">Answer (after someone shouts): <b>{known}</b></p></div>}
      <div className="u-row">{!done ? <button className="u-btn u-main u-big-btn" disabled={cur && !known} onClick={flip}>🃏 Flip</button> : <p className="act-report">All cards are gone!</p>}</div>
      {Object.keys(names).length > 0 && <div className="la-hist">{Object.entries(names).map(([id, nm]) => { const m = deck.find(x => x.id === +id); return <span key={id} className="u-pill al-mpill">{m && <ClayImg className="al-mthumb" src={monsterUrl(m.cid)} e={m.b} />} {done ? nm : '???'}</span>; })}</div>}
      <div className="u-row"><button className="u-btn" disabled={k < 3} onClick={() => { const m = Math.max(...pts.slice(0, n)); ctx.finish(Math.min(k + 1, 24), 24, { title: m ? 'Team ' + (pts.indexOf(m) + 1) + ' remembered the most!' : 'Great names!' }); }}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   7. 🍔 ORDER UP! (from “Burger Time!”): the customer’s order is secret; the waiter builds it by listening
   ===================================================================== */
const MENU: [string, string, string][] = [['bun', '🍞', 'base'], ['beef patty', '🥩', 'main'], ['fish', '🐟', 'main'], ['chicken', '🍗', 'main'], ['cheese', '🧀', 'top'], ['lettuce', '🥬', 'top'], ['tomato', '🍅', 'top'], ['egg', '🍳', 'top'], ['onion', '🧅', 'top'], ['pickles', '🥒', 'top'], ['bacon', '🥓', 'top'], ['fries', '🍟', 'side'], ['salad', '🥗', 'side'], ['orange juice', '🧃', 'drink'], ['cola', '🥤', 'drink'], ['milk', '🥛', 'drink'], ['ice cream', '🍦', 'dessert'], ['cake', '🍰', 'dessert']];
/** 🍽️ the clay plate (Dec 2026): the food pictures sit round the plate; on the diner counter when `diner` is set */
export function platePos(i: number, n: number): [number, number] { if (n <= 1) return [50, 50]; const a = -Math.PI / 2 + (i / n) * Math.PI * 2, r = n <= 3 ? 17 : 22; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; }
function Plate({ ws, items, diner }: { ws: string[]; items: [string, string, string][]; diner?: boolean }) {
  const plate = <div className="ou-plate" style={{ backgroundImage: `url("${CLAY}plate.webp")` }}>{ws.map((w, i) => { const it = items.find(x => x[0] === w); const [x, y] = platePos(i, ws.length); return it ? <VocabularyEmoji key={w} word={w} p={it[1]} className="ou-food" style={{ left: x + '%', top: y + '%' }} /> : null; })}</div>;
  return diner ? <div className="ou-stage" style={{ backgroundImage: `url("${CLAY}diner.webp")` }}>{plate}</div> : plate;
}
export function OrderUp({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const items = useMemo(() => { const u = picWords(ctx, /food|drink|dessert|sweets|fruit|meal|japanese food|ingredient/i).slice(0, 6).map(i => [i.w, i.p, 'unit'] as [string, string, string]); const m = [...u, ...MENU].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i); return m.slice(0, 16); }, [ctx]);
  const [phase, setPhase] = useState<'order' | 'serve' | 'check'>('order'); const [secret, setSecret] = useState<string[]>([]); const [plate, setPlate] = useState<string[]>([]); const [peek, setPeek] = useState(true); const [served, setServed] = useState(0); const [perfect, setPerfect] = useState(0);
  const tog = (arr: string[], set: (x: string[]) => void, w: string) => set(arr.includes(w) ? arr.filter(x => x !== w) : arr.length >= 6 ? arr : [...arr, w]);
  const ok = secret.filter(w => plate.includes(w)).length; const extra = plate.filter(w => !secret.includes(w)).length;
  const q = L < 0 ? 'What do you want?' : L <= 1 ? 'What would you like?' : 'What would you like? Would you like a drink?';
  const a = L < 0 ? 'I want ___, please.' : 'I’d like ___, please. That’s all.';
  return (
    <div className="u-sent act-wrap">
      <Plan title="Order Up!" plan={{ goals: ['The customer secretly builds an order; the waiter must build the same order by listening only.', 'Natural restaurant talk with checking: “Anything else?” “Do you want cheese?”'], tips: ['Customer taps their order while the waiter looks away, then presses Hide.', 'The waiter may ask questions but may not look at the customer’s notes.', 'Swap roles each round. With a TV, two volunteers + class helps the waiter.', 'Idea: ALTopedia “Burger Time!”, changed into an information-gap ordering task.'], steps: [['Order', '30 s', 'Customer secretly taps up to 6 items, then Hide.'], ['Serve', '2 min', 'Waiter: “What would you like?” Customer orders. Waiter builds the plate.'], ['Check', '30 s', 'Check: perfect order? The customer reacts: “Perfect! Thank you!”']] }} />
      <HowTo id="orderup" grade={ctx.grade} />
      <Criteria purpose="Get the customer’s order exactly right." gap="The waiter can’t see the order: only the customer knows it." build="The customer chooses their own order; the waiter asks their own checking questions." />
      <Dialogue lines={[['A', q], ['B', a.replace('___', 'a fish burger with cheese')], ['A', 'Anything else?'], ['B', L < 0 ? 'Orange juice, please.' : 'I’d like a glass of orange juice, too. That’s all.'], ['A', 'Here you are!'], ['B', 'Thank you!']]} />
      <div className="la-chips">{(['order', 'serve', 'check'] as const).map((p, i) => <span key={p} className={'u-pill' + (phase === p ? ' on' : '')}>{i + 1}. {{ order: '🤫 Customer orders', serve: '🧑‍🍳 Waiter serves', check: '✅ Check' }[p]}</span>)}</div>
      {phase === 'order' && <div className="la-layer"><h3>🤫 Customer: tap your order (waiter, look away!)</h3>{peek ? <div className="la-grid">{items.map(([w, p]) => <button key={w} className={'la-opt' + (secret.includes(w) ? ' hit' : '')} onClick={() => tog(secret, setSecret, w)}><VocabularyEmoji word={w} p={p} className="la-pic" /><span>{w}</span></button>)}</div> : <p className="la-q">🙈 Order hidden</p>}
        <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!secret.length} onClick={() => { setPeek(false); setPhase('serve'); sfx.flip(); }}>🙈 Hide my order</button></div></div>}
      {phase === 'serve' && <div className="la-layer"><h3>🧑‍🍳 Waiter: ask and build the plate</h3><div className="la-grid">{items.map(([w, p]) => <button key={w} className={'la-opt' + (plate.includes(w) ? ' hit' : '')} onClick={() => tog(plate, setPlate, w)}><VocabularyEmoji word={w} p={p} className="la-pic" /><span>{w}</span></button>)}</div>
        <Plate ws={plate} items={items} diner />
        <div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!plate.length} onClick={() => { setPhase('check'); setServed(s => s + 1); const perf = ok === secret.length && !extra; if (perf) { setPerfect(x => x + 1); sfx.win(); say('Perfect! Thank you!'); } else sfx.good(); }}>🛎️ Here you are!</button></div></div>}
      {phase === 'check' && <div className="la-layer"><p className="act-report">{ok === secret.length && !extra ? '🌟 PERFECT ORDER!' : `${ok} of ${secret.length} right${extra ? `, ${extra} extra` : ''}.`}</p><div className="jh-two"><div><h3>Order</h3><Plate ws={secret} items={items} /></div><div><h3>Served</h3><Plate ws={plate} items={items} /></div></div>
        <div className="u-row"><button className="u-btn u-main" onClick={() => { setSecret([]); setPlate([]); setPeek(true); setPhase('order'); }}>🔄 Swap roles: next customer</button></div></div>}
      <div className="u-row"><button className="u-btn" disabled={!served} onClick={() => ctx.finish(perfect, served, { title: perfect + ' perfect orders!' })}>Finish</button></div>
    </div>
  );
}

/* =====================================================================
   8. 🏆 CLASS FEUD (from “Grade Survey Family Feud”): hidden class survey → teams guess the ranking
   ===================================================================== */
const FEUD_BANK: [string, string[]][] = [
  ['What is the best school lunch?', ['curry', 'fried chicken', 'ramen', 'bread', 'jelly']],
  ['What is the best season?', ['spring', 'summer', 'fall', 'winter']],
  ['What do you do after school?', ['study', 'play games', 'club activities', 'watch videos', 'sleep']],
  ['What pet do you want?', ['dog', 'cat', 'rabbit', 'hamster', 'fish']],
  ['Where do you want to go?', ['Tokyo Disneyland', 'Okinawa', 'Hokkaido', 'abroad', 'Mt. Tsukuba']],
];
/** Dec 8 2026: the survey question for a word group, or null when the group can't make one ("My things", "Size and speed", "People") */
export function feudQ(group: string): string | null {
  const g = group.toLowerCase();
  const M: [RegExp, string][] = [[/japanese food/, 'Which Japanese food do you like the best?'], [/fruit and veg/, 'Which fruit or vegetable do you like the best?'], [/fruit/, 'Which fruit do you like the best?'],
    [/vegetable/, 'Which vegetable do you like the best?'], [/^food|food$|meals?/, 'Which food do you like the best?'], [/drink/, 'Which drink do you like the best?'], [/dessert|sweets/, 'Which dessert do you like the best?'],
    [/animal|zoo/, 'Which animal do you like the best?'], [/sea/, 'Which sea animal do you like the best?'], [/bug|insect/, 'Which bug do you like the best?'], [/^sports?$/, 'Which sport do you like the best?'],
    [/subject/, 'Which subject do you like the best?'], [/season/, 'Which season do you like the best?'], [/color|colour/, 'Which color do you like the best?'], [/instrument/, 'Which instrument do you like the best?'],
    [/countr|world/, 'Which country do you want to visit the most?'], [/^jobs?$/, 'Which job do you want the most?'], [/event/, 'Which school event do you like the best?'], [/school places|^places?$|town/, 'Which place do you like the best?'],
    [/vehicle/, 'Which vehicle do you like the best?'], [/action|fun and play/, 'What do you like doing the best?']];
  for (const [re, q] of M) if (re.test(g)) return q;
  return null;
}
export function ClassFeud({ ctx }: { ctx: GameCtx }) {
  const L = lvl(ctx);
  const sets = useMemo(() => {
    const w = picWords(ctx); const byG: Record<string, Item[]> = {}; w.forEach(i => { (byG[i.group] = byG[i.group] || []).push(i); });
    const u = Object.entries(byG).filter(([g, v]) => v.length >= 4 && feudQ(g)).slice(0, 2).map(([g, v]) => [feudQ(g)!, shuffle(v).slice(0, 5).map(i => i.w)] as [string, string[]]);
    const uq = unitLines('feud', []).map(q0 => { const [q, ans] = q0.split(' | '); if (ans) return [q, ans.split(', ')] as [string, string[]]; const g = Object.entries(byG).find(([g]) => feudQ(g) && q.toLowerCase().includes(g.toLowerCase().replace(/s$/, ''))); return [q, g ? shuffle(g[1]).slice(0, 5).map(i => i.w) : ['…', '…', '…', '…', '…']] as [string, string[]]; }).filter(x => x[1][0] !== '…');
    const mine = [...uq, ...u]; return mine.length ? mine : shuffle(FEUD_BANK); // this unit’s survey questions only
  }, [ctx]);
  const [si, setSi] = useState(0); const [cnt, setCnt] = useState<number[]>([]); const [phase, setPhase] = useState<'survey' | 'feud'>('survey'); const [open, setOpen] = useState<Record<number, boolean>>({}); const [strikes, setStrikes] = useState(0); const [team, setTeam] = useState(0); const [pts, setPts] = useState([0, 0]);
  const [Q, O] = sets[si % sets.length]; const ranked = O.map((o, i) => ({ o, i, c: cnt[i] || 0 })).sort((a, b) => b.c - a.c);
  const guess = (i: number) => { const r = ranked.findIndex(x => x.i === i); if (r >= 0 && r < 3 && ranked[r].c > 0 && !open[r]) { setOpen({ ...open, [r]: true }); setPts(p => p.map((v, k) => (k === team ? v + ranked[r].c : v))); sfx.coin(); say(`Number ${r + 1}: ${ranked[r].o}!`); } else { setStrikes(s => { const ns = s + 1; if (ns >= 3) { setTeam(t => 1 - t); sfx.boom(); return 0; } sfx.bad(); return ns; }); } };
  const frame = L >= 2 ? 'I think ___ is the most popular because ___.' : L === 1 ? 'I think many students like ___.' : 'I think ___ is number one!';
  return (
    <div className="u-sent act-wrap">
      <Plan title="Class Feud" plan={{ goals: ['First a secret class survey (heads down, hands up), so the results are REAL class data nobody has seen.', 'Then teams guess the top 3 answers and give reasons, like the TV show Family Feud.'], tips: ['Survey: everyone puts their head down and raises a hand for their answer; one person taps the counts (they are hidden).', 'Guessing teams must use the frame with a reason.', '3 wrong guesses = the other team can steal.', L >= 2 ? 'Great for superlatives: “the most popular”, “the best”.' : 'ES: “I think ___ is number one!” is enough.', 'Idea: ALTopedia “Grade Survey and Results Quiz (Family Feud Style)”.'], steps: [['Survey', '2 min', 'Heads down, hands up. Tap the counts (hidden).'], ['Feud', '5 min', 'Team A guesses with a reason. Tap the guess. Top 3 = points.'], ['Steal', '1 min', '3 strikes: Team B can steal.'], ['Talk', '2 min', 'Look at the results: “Most students like… I was surprised!”']] }} />
      <HowTo id="feud" grade={ctx.grade} />
      <Criteria purpose="Win by guessing what the class really chose." gap="The survey results are hidden from everyone." build="Every student gives a true answer, and teams build guesses with reasons." />
      <p className="la-q">{Q} <button className="u-btn" onClick={() => say(Q)}>🔊</button></p>
      {phase === 'survey' ? <div className="la-layer"><ClayImg className="fd-stage" src={IMG.feud('stage')} e="🏆" /><h3>🙇 Heads down, hands up! Tap to count (the numbers are hidden).</h3><div className="jh-ops">{O.map((o, i) => <button key={o} className="jh-op" onClick={() => { const c = O.map((_, k) => cnt[k] || 0); c[i]++; setCnt(c); sfx.tick(); }}><b>{o}</b><span>{cnt[i] ? '✋ counted' : '—'}</span></button>)}</div><p className="u-small">Total counted: {cnt.reduce((a, b) => a + (b || 0), 0)}</p><div className="u-row"><button className="u-btn u-main u-big-btn" disabled={!cnt.some(Boolean)} onClick={() => { setPhase('feud'); sfx.win(); }}>🏆 Start the Feud!</button></div></div> : <>
        <ClayImg className="fd-buzz" src={IMG.feud('buzzer')} e="🔴" />
        <div className="al-board">{[0, 1, 2].map(r => <div key={r} className={'al-slot' + (open[r] ? ' open' : '')}><b>{r + 1}</b><span>{open[r] ? ranked[r].o : '?????'}</span><i>{open[r] ? ranked[r].c : ''}</i></div>)}</div>
        <div className="la-score"><span className={team === 0 ? 'jh-turn' : ''}>🔴 Team A: {pts[0]}</span><span className="fd-strikes">{Array.from({ length: strikes }, (_, k) => <ClayImg key={k} className="fd-x" src={IMG.feud('strike')} e="❌" />)}</span><span className={team === 1 ? 'jh-turn' : ''}>🔵 Team B: {pts[1]}</span></div>
        <p className="u-center"><b>Frame:</b> {frame}</p>
        <div className="la-chips">{O.map((o, i) => <button key={o} className="u-chip" onClick={() => guess(i)}>{o}</button>)}</div>
        <div className="u-row"><button className="u-btn" onClick={() => setOpen({ 0: true, 1: true, 2: true })}>👀 Show all</button><button className="u-btn u-main" onClick={() => { setSi(x => x + 1); setCnt([]); setOpen({}); setStrikes(0); setPhase('survey'); }}>Next question ➜</button></div></>}
      <div className="u-row"><button className="u-btn" disabled={phase !== 'feud'} onClick={() => ctx.finish(Math.max(...pts), Math.max(1, pts[0] + pts[1]), { title: pts[0] === pts[1] ? 'A tie!' : pts[0] > pts[1] ? 'Team A wins!' : 'Team B wins!' })}>Finish</button></div>
    </div>
  );
}

export const ALT_ACTS: Record<string, (p: { ctx: GameCtx }) => any> = { strike: SecretStrike, jsteal: JankenSteal, gacha: GachaTalk, psych: PsychTest, hotline: AdviceHotline, monster: NameMonster, orderup: OrderUp, feud: ClassFeud };
