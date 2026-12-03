// @ts-nocheck -- checked by oopstheater.test.tsx; skip strict type rules like the other game files
/* 🎭 Oops! Theater (おっと劇場) — Dec 2026. One wrong sound = a ridiculous disaster on stage.
   "Look at the SEA!" 🌊  vs  "Look at the SHE!" → a giant lady bursts out of the ocean.
   Built on the strongest research for Japanese learners:
   - High Variability Phonetic Training: many voices (every tablet voice we can find + the American voice),
     many words, feedback after every answer (Logan, Lively & Pisoni 1991; meta-analysis Uchihara, Karas & Thomson 2025).
   - Adaptive exaggeration → fading (McCandliss et al. 2002): at first the mouth hint (😁 smile / 😗 kiss / 👅 tongue)
     shows and the key sound is stretched ("shhhe"); after 3 right in a row the hints fade, after a miss they come back.
   - Learning as a by-product of a fast, funny game (Saito et al. 2022 shooting game), and audiovisual help for children.
   Modes: 👂 Who said what? (listen, pick the scene, the wrong scene plays anyway for laughs)
          🤝 Telepathy Duel (pass the tablet: the speaker gets a SECRET scene and says it; the partner picks;
             only clear English makes the right disaster happen) — real speaking, real listener, the app just referees. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { store } from '../lib/core';
import { HelpMeButton } from '../components/HelpMe';
import './oopstheater.css';

type Side = { w: string; line: string; scene: string[]; cap: string };
export type Pair = { id: string; hint: [string, string]; a: Side; b: Side };
/* scene layers: "emoji anim" — anims: rise fall zoom shake float spin run splash grow wobble fly sink */
export const SETS: { id: string; name: string; ja: string; tip: string; pairs: Pair[] }[] = [
  { id: 'ssh', name: 'S or SH', ja: 'シ と ス', tip: '😁 S: smile, hiss like a snake. 😗 SH: push your lips out like a kiss.', pairs: [
    { id: 'sea', hint: ['😁', '😗'], a: { w: 'sea', line: 'Look at the sea!', scene: ['🌊 float', '⛵ wobble', '☀️ spin'], cap: 'A calm blue sea.' }, b: { w: 'she', line: 'Look at the she!', scene: ['🌊 float', '👩 rise', '💦 splash'], cap: 'A GIANT lady bursts out of the ocean!' } },
    { id: 'seat', hint: ['😁', '😗'], a: { w: 'seat', line: 'Please take a seat.', scene: ['💺 zoom', '🧑 fall'], cap: 'He sits down. Nice.' }, b: { w: 'sheet', line: 'Please take a sheet.', scene: ['🛏️ zoom', '👻 fly', '🧑 shake'], cap: 'He runs off with the bed sheet… like a ghost!' } },
    { id: 'sip', hint: ['😁', '😗'], a: { w: 'sip', line: 'Take a sip.', scene: ['🧃 wobble', '😋 grow'], cap: 'One little drink.' }, b: { w: 'ship', line: 'Take a ship.', scene: ['🧃 shake', '🚢 sink', '😱 grow'], cap: 'A whole ship crashes into the juice box!' } },
    { id: 'sell', hint: ['😁', '😗'], a: { w: 'sell', line: 'I sell apples.', scene: ['🍎 float', '💴 fly'], cap: 'A happy fruit shop.' }, b: { w: 'shell', line: 'I shell apples.', scene: ['🍎 shake', '🐚 zoom', '🤨 grow'], cap: 'Apples in shells? What a strange shop!' } },
    { id: 'save', hint: ['😁', '😗'], a: { w: 'save', line: 'Save the cat!', scene: ['🐱 rise', '🦸 fly'], cap: 'A hero rescues the cat.' }, b: { w: 'shave', line: 'Shave the cat!', scene: ['🐱 shake', '🪒 run', '😾 grow'], cap: 'The cat is NOT happy about its new haircut.' } },
    { id: 'sort', hint: ['😁', '😗'], a: { w: 'sort', line: 'Sort the pencils.', scene: ['✏️ run', '📦 zoom'], cap: 'Neat pencils in a box.' }, b: { w: 'short', line: 'Short the pencils.', scene: ['✏️ shake', '🖍️ fall', '😳 grow'], cap: 'Every pencil is now tiny!' } },
  ] },
  { id: 'lr', name: 'L or R', ja: 'ラ行', tip: '👅 L: tongue tip touches the bump behind your top teeth. 🌀 R: pull your tongue back, touch nothing, lips round.', pairs: [
    { id: 'light', hint: ['👅', '🌀'], a: { w: 'light', line: 'Turn on the light.', scene: ['💡 grow', '✨ spin'], cap: 'Bright room!' }, b: { w: 'right', line: 'Turn on the right.', scene: ['➡️ run', '🧑 spin', '😵 wobble'], cap: 'He spins to the right… again and again!' } },
    { id: 'glass', hint: ['👅', '🌀'], a: { w: 'glass', line: 'Cut the glass carefully.', scene: ['🥛 zoom', '✂️ wobble'], cap: 'A careful glass worker.' }, b: { w: 'grass', line: 'Cut the grass carefully.', scene: ['🌱 rise', '🐛 run', '✂️ shake'], cap: 'Snip snip! A tiny lawn haircut.' } },
    { id: 'fly', hint: ['👅', '🌀'], a: { w: 'flies', line: 'I like flies.', scene: ['🪰 fly', '🪰 fly', '😍 grow'], cap: 'Someone REALLY loves bugs.' }, b: { w: 'fries', line: 'I like fries.', scene: ['🍟 rise', '😋 grow'], cap: 'Yummy fries!' } },
    { id: 'lock', hint: ['👅', '🌀'], a: { w: 'lock', line: 'Look at the lock.', scene: ['🔒 zoom', '🗝️ spin'], cap: 'A strong lock.' }, b: { w: 'rock', line: 'Look at the rock.', scene: ['🪨 fall', '🎸 shake', '🤘 grow'], cap: 'A rock… or ROCK music?!' } },
    { id: 'play', hint: ['👅', '🌀'], a: { w: 'play', line: 'Let’s play together.', scene: ['⚽ run', '🧒 rise'], cap: 'Fun in the park.' }, b: { w: 'pray', line: 'Let’s pray together.', scene: ['🙏 grow', '⚽ sink'], cap: 'Everyone stops and prays… the ball waits.' } },
    { id: 'collect', hint: ['👅', '🌀'], a: { w: 'collect', line: 'I collect stamps.', scene: ['📮 zoom', '🧑 grow'], cap: 'A stamp album.' }, b: { w: 'correct', line: 'I correct stamps.', scene: ['📮 shake', '🖍️ run', '🧐 grow'], cap: 'Fixing the stamps with a red pen?!' } },
    { id: 'long', hint: ['👅', '🌀'], a: { w: 'long', line: 'It’s long.', scene: ['🐍 run', '📏 grow'], cap: 'A very long snake.' }, b: { w: 'wrong', line: 'It’s wrong.', scene: ['❌ zoom', '🐍 shake'], cap: 'Bzzt! The snake is… wrong?' } },
  ] },
  { id: 'th', name: 'TH or S', ja: 'ス と th', tip: '👅 TH: tongue between your teeth, blow gently. S: tongue stays inside.', pairs: [
    { id: 'think', hint: ['👅', '😁'], a: { w: 'think', line: 'I think so.', scene: ['🤔 grow', '💭 float'], cap: 'Hmm… thinking.' }, b: { w: 'sink', line: 'I sink so.', scene: ['🌊 float', '🧑 sink', '🫧 rise'], cap: 'Glug glug… down he goes!' } },
    { id: 'mouth', hint: ['👅', '😁'], a: { w: 'mouth', line: 'Open your mouth.', scene: ['😮 zoom', '🦷 wobble'], cap: 'Say “Ahh” at the dentist.' }, b: { w: 'mouse', line: 'Open your mouse.', scene: ['😮 zoom', '🐭 run', '😱 shake'], cap: 'A mouse jumps out of his mouth!' } },
    { id: 'three', hint: ['👅', '🌀'], a: { w: 'three', line: 'I have three.', scene: ['3️⃣ zoom', '🍎 wobble'], cap: 'One, two, three apples.' }, b: { w: 'tree', line: 'I have tree.', scene: ['🌳 grow', '🧑 shake'], cap: 'He is carrying a whole tree!' } },
  ] },
  { id: 'vb', name: 'V or B', ja: 'バ行', tip: '🦷 V: top teeth touch your bottom lip and buzz. 💋 B: both lips pop.', pairs: [
    { id: 'vest', hint: ['🦷', '💋'], a: { w: 'vest', line: 'Wear your vest.', scene: ['🦺 zoom', '🧑 rise'], cap: 'Safety first!' }, b: { w: 'best', line: 'Wear your best.', scene: ['🎩 fall', '👑 spin', '🤵 grow'], cap: 'Super fancy clothes!' } },
    { id: 'vote', hint: ['🦷', '💋'], a: { w: 'vote', line: 'It’s a vote.', scene: ['🗳️ zoom', '✋ rise'], cap: 'Hands up to vote.' }, b: { w: 'boat', line: 'It’s a boat.', scene: ['🌊 float', '⛵ wobble'], cap: 'Sailing away!' } },
    { id: 'very', hint: ['🦷', '💋'], a: { w: 'very', line: 'Very good!', scene: ['👍 grow', '✨ spin'], cap: 'Great job!' }, b: { w: 'berry', line: 'Berry good!', scene: ['🍓 rise', '🍓 fly', '😋 grow'], cap: 'A berry rain!' } },
  ] },
  { id: 'fh', name: 'F or H', ja: 'フ', tip: '🦷 F: top teeth on your bottom lip, then blow. 😮 H: just open your mouth and breathe out.', pairs: [
    { id: 'food', hint: ['🦷', '😮'], a: { w: 'food', line: 'I love food.', scene: ['🍔 rise', '😋 grow'], cap: 'Delicious!' }, b: { w: 'hood', line: 'I love hood.', scene: ['🧥 zoom', '🧑 shake'], cap: 'He hugs his hoodie very tightly.' } },
    { id: 'fall', hint: ['🦷', '😮'], a: { w: 'fall', line: 'Don’t fall!', scene: ['🧗 shake', '🍂 fall'], cap: 'Careful on the cliff!' }, b: { w: 'hall', line: 'Don’t hall!', scene: ['🏛️ zoom', '🤷 grow'], cap: 'Don’t… hall? Nobody knows what that means.' } },
  ] },
  { id: 'y', name: 'EAR or YEAR', ja: 'イヤー', tip: '👂 EAR starts with your mouth open. 😬 YEAR starts with your tongue high, like “yes”.', pairs: [
    { id: 'ear', hint: ['😮', '😬'], a: { w: 'ear', line: 'My ear is big.', scene: ['👂 grow', '🧑 wobble'], cap: 'A huge ear!' }, b: { w: 'year', line: 'My year is big.', scene: ['📅 zoom', '🎉 spin'], cap: 'A BIG year of parties!' } },
  ] },
];
const allPairs = () => SETS.flatMap(s => s.pairs.map(p => ({ ...p, set: s })));
function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

/* ---------- many voices (HVPT) ---------- */
let voiceCache: any[] = [];
export function englishVoices(): any[] { try { const v = window.speechSynthesis?.getVoices?.() || []; const en = v.filter((x: any) => /^en[-_]/i.test(x.lang)); if (en.length) voiceCache = en; } catch { /* ignore */ } return voiceCache; }
/** speak with a random voice; k = which voice (so a round can say who spoke); -1 = the app's American voice */
export function speakVaried(text: string, k: number, slow = false) {
  const vs = englishVoices();
  if (k < 0 || !vs.length) { say(text); return; }
  try { const ss = window.speechSynthesis; ss.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = vs[k % vs.length]; u.lang = u.voice.lang; u.rate = slow ? .72 : .95; u.pitch = .9 + ((k * 37) % 30) / 100; ss.speak(u); } catch { say(text); }
}
const VOICE_FACES = ['🧑‍🚀', '👩‍🍳', '🧙', '👮', '🧛', '👸', '🤖', '🧜', '🦸', '👨‍🔬'];

function Stage({ side, play, k }: { side: Side; play: boolean; k: number }) {
  return (
    <div className={'ot-stage' + (play ? ' play' : '')} key={k}>
      <div className="ot-curtain l" /><div className="ot-curtain r" />
      <div className="ot-layers">{side.scene.map((l, i) => { const [e, a] = l.split(' '); return <span key={i} className={'ot-l ' + (play ? a : '')} style={{ animationDelay: i * .35 + 's', left: 18 + i * 28 + '%' }}>{e}</span>; })}</div>
    </div>
  );
}

export function OopsTheater({ ctx }: { ctx: GameCtx }) {
  const [stage, setStage] = useState<'menu' | 'listen' | 'duel' | 'end'>('menu');
  const [setIds, setSetIds] = useState<string[]>(() => { try { const r = store.get<any>('soundcheck.' + ctx.gid, null); if (r) { const weak = Object.entries(r.by || {}).filter(([, v]: any) => v[1] && v[0] / v[1] < .75).map(([k]) => k); if (weak.length) return weak; } } catch { /* ignore */ } return store.get('ot.sets', ['ssh', 'lr']); });
  const deck = useMemo(() => shuffle(allPairs().filter(p => setIds.includes(p.set.id))).slice(0, 10), [setIds, stage]); // eslint-disable-line
  const [i, setI] = useState(0); const [pick, setPick] = useState<'a' | 'b' | null>(null); const [score, setScore] = useState(0); const [streak, setStreak] = useState(0);
  const [support, setSupport] = useState(2); // 2 = hint + stretched sound, 1 = hint only, 0 = nothing (fades with success, comes back after a miss)
  const [which, setWhich] = useState<'a' | 'b'>('a'); const [voice, setVoice] = useState(-1); const [showWrong, setShowWrong] = useState(false);
  const [secret, setSecret] = useState(false); const [turn, setTurn] = useState(0); const [pts, setPts] = useState([0, 0]);
  const t = useRef<any[]>([]); const later = (f: () => void, ms: number) => { t.current.push(setTimeout(f, ms)); };
  useEffect(() => { englishVoices(); try { window.speechSynthesis.onvoiceschanged = () => englishVoices(); } catch { /* ignore */ } return () => t.current.forEach(clearTimeout); }, []);
  const P = deck[i];
  const newTrial = (idx: number) => { const w = Math.random() < .5 ? 'a' : 'b'; setWhich(w); setPick(null); setShowWrong(false); const vs = englishVoices(); const v = vs.length ? Math.floor(Math.random() * (vs.length + 1)) - 1 : -1; setVoice(v); return { w, v }; };
  useEffect(() => { if (stage === 'listen' && P) { const { w, v } = newTrial(i); later(() => playLine(w, v), 600); /* pass this round's voice: the state is not updated yet */ } if (stage === 'duel' && P) { newTrial(i); setSecret(false); } }, [stage, i]); // eslint-disable-line
  const stretch = (line: string, w: string) => (support >= 2 ? line.replace(new RegExp('\\b' + w + '\\b', 'i'), m => m.replace(/^(sh|th|s|f|v|b|l|r|h|y)/i, x => x + x.slice(-1) + x.slice(-1))) : line);
  const playLine = (w = which, v = voice) => { if (!P) return; const side = P[w]; speakVaried(support >= 2 ? stretch(side.line, side.w) : side.line, v, support >= 2); };
  const choose = (c: 'a' | 'b') => {
    if (pick) return; setPick(c); const ok = c === which; ctx.record(P[which].w, ok);
    if (ok) { sfx.good(); setScore(s => s + 1); const st = streak + 1; setStreak(st); if (st >= 3) setSupport(s => Math.max(0, s - 1)); if (st >= 3) setStreak(0); }
    else { sfx.boing ? sfx.boing() : sfx.bad(); setStreak(0); setSupport(2); }
    later(() => setShowWrong(true), 2600);
  };
  const next = () => { if (i + 1 >= deck.length) { setStage('end'); return; } setI(i + 1); };
  const toggleSet = (id: string) => { const n = setIds.includes(id) ? setIds.filter(x => x !== id) : [...setIds, id]; if (!n.length) return; setSetIds(n); store.set('ot.sets', n); };

  if (stage === 'menu') return (
    <div className="ot-wrap"><div className="ot-card">
      <div className="ot-marquee">🎭 OOPS! THEATER <span lang="ja">おっと劇場</span></div>
      <p className="ot-lead">One wrong sound = a <b>disaster on stage</b>. “Look at the <b>sea</b>!” 🌊 … “Look at the <b>she</b>!” 👩💦 Listen carefully, then speak clearly so your partner gets the right scene!</p>
      <div className="ot-sets">{SETS.map(s => <button key={s.id} className={'ot-set' + (setIds.includes(s.id) ? ' on' : '')} onClick={() => toggleSet(s.id)}><b>{s.name}</b><small lang="ja">{s.ja}</small><span>{s.pairs.length} scenes</span></button>)}</div>
      <div className="ot-modes">
        <button className="ot-mode" onClick={() => { setI(0); setScore(0); setSupport(2); setStage('listen'); }}><span>👂</span><b>Who said what?</b><small>Many voices say a line. Pick the scene you heard!</small></button>
        <button className="ot-mode duel" onClick={() => { setI(0); setPts([0, 0]); setTurn(0); setStage('duel'); }}><span>🤝</span><b>Telepathy Duel</b><small>Pass the tablet. Say your secret line. Can your partner see your scene?</small></button>
      </div>
    </div></div>
  );
  if (stage === 'end' || !P) return (
    <div className="ot-wrap"><div className="ot-card ot-center">
      <div className="ot-marquee">🎭 CURTAIN CALL 👏</div>
      {pts[0] + pts[1] > 0 ? <h2>🤝 Team telepathy: {pts[0] + pts[1]} / {deck.length}</h2> : <h2>{score} / {deck.length} scenes right</h2>}
      <button className="ot-go" onClick={() => ctx.finish(pts[0] + pts[1] || score, deck.length, { title: 'Oops! Theater' })}>See my score ➜</button>
    </div></div>
  );
  const other = which === 'a' ? 'b' : 'a';
  const order: ('a' | 'b')[] = (P.id.length % 2 ? ['b', 'a'] : ['a', 'b']);
  if (stage === 'listen') return (
    <div className="ot-wrap">
      <div className="ot-hud"><span>🎭 {i + 1}/{deck.length}</span><span>{P.set.name}</span><span>⭐ {score}</span><span className="ot-sup" title="hints fade as you get better">{support === 2 ? '🔎 big hints' : support === 1 ? '💡 hints' : '🏆 no hints'}</span></div>
      <div className="ot-card ot-center">
        <div className="ot-speaker">{voice >= 0 ? VOICE_FACES[voice % VOICE_FACES.length] : '🧑‍🏫'}<span>{voice >= 0 ? 'Voice ' + (voice + 1) : 'Ms. Kokoro'}</span></div>
        <button className="ot-play" onClick={() => playLine()}>🔊 Listen again</button>
        <p className="ot-q">Which scene did you hear? <span lang="ja">どっちの場面？</span></p>
        <div className="ot-choices">{order.map(c => (
          <button key={c} className={'ot-choice' + (pick ? (c === which ? ' ok' : pick === c ? ' no' : ' dim') : '')} onClick={() => choose(c)}>
            <Stage side={P[c]} play={!!pick && (c === which || (showWrong && c === other))} k={i} />
            <b>{support >= 1 && <span className="ot-hint">{P.hint[c === 'a' ? 0 : 1]}</span>} {P[c].w}</b>
            {pick && <small>{P[c].cap}</small>}
          </button>))}</div>
        {pick && <>
          <p className="ot-say">{pick === which ? '🎉 Right! ' : '🙈 Oops! '}They said: “{P[which].line}”</p>
          <p className="ot-small">{P.set.tip}</p>
          <div className="ot-row">{pick !== which && <HelpMeButton word={P[which].w} hint={({ ssh: /^sh/.test(P[which].w) ? 'sh' : 's', lr: /l/.test(P[which].w) ? 'l' : 'r', th: /th/.test(P[which].w) ? 'th' : 's', vb: 'v', fh: 'f' } as any)[P.set.id]} />}<button className="ot-btn" onClick={() => speakVaried(P.a.line, voice)}>🔊 {P.a.w}</button><button className="ot-btn" onClick={() => speakVaried(P.b.line, voice)}>🔊 {P.b.w}</button><button className="ot-go" onClick={next}>Next scene ➜</button></div>
        </>}
      </div>
    </div>
  );
  /* 🤝 Telepathy Duel */
  const speakerName = turn % 2 ? '🔵 Player B' : '🔴 Player A', listener = turn % 2 ? '🔴 Player A' : '🔵 Player B';
  return (
    <div className="ot-wrap">
      <div className="ot-hud"><span>🤝 {i + 1}/{deck.length}</span><span>🧠 Team {pts[0] + pts[1]}</span></div>
      <div className="ot-card ot-center">
        {!pick && !secret && <div className="ot-pass"><p className="ot-q"><b>{speakerName}</b>: hold the tablet so only YOU can see. <span lang="ja">相手に見せないで！</span></p><button className="ot-go" onClick={() => { setSecret(true); sfx.tick(); }}>🤫 Show my secret line</button></div>}
        {!pick && secret && <div className="ot-secret">
          <p className="ot-small">Your secret scene (say the line clearly to your partner):</p>
          <Stage side={P[which]} play k={i} />
          <p className="ot-line">“{P[which].line}”</p>
          <p className="ot-small"><span className="ot-hint">{P.hint[which === 'a' ? 0 : 1]}</span> {P.set.tip}</p>
          <div className="ot-row"><button className="ot-btn" onClick={() => say(P[which].line)}>🔊 Model</button><button className="ot-go" onClick={() => { setSecret(false); setPick('wait' as any); sfx.whoosh ? sfx.whoosh() : null; }}>🙈 Hide it & pass the tablet</button></div>
        </div>}
        {pick === ('wait' as any) && <>
          <p className="ot-q"><b>{listener}</b>: which scene did your partner say? <span lang="ja">どっちを言った？</span></p>
          <div className="ot-choices">{order.map(c => <button key={c} className="ot-choice" onClick={() => { setPick(c); const ok = c === which; ctx.record(P[which].w, ok); if (ok) { sfx.win(); setPts(p => (turn % 2 ? [p[0], p[1] + 1] : [p[0] + 1, p[1]])); } else sfx.boing ? sfx.boing() : sfx.bad(); }}><Stage side={P[c]} play={false} k={i} /><b>{P[c].w}</b></button>)}</div>
        </>}
        {pick && pick !== ('wait' as any) && <>
          <p className="ot-say">{pick === which ? '🧠✨ TELEPATHY! Same scene!' : '💥 OOPS! Different scenes!'}</p>
          <div className="ot-choices">{(['a', 'b'] as const).map(c => <div key={c} className={'ot-choice' + (c === which ? ' ok' : ' no')}><Stage side={P[c]} play k={i + 100} /><b>{c === which ? '🗣️ said: ' : '👂 heard: '}{P[c].w}</b><small>{P[c].cap}</small></div>).filter((_, k) => (pick === which ? k === (which === 'a' ? 0 : 1) : true))}</div>
          {pick !== which && <p className="ot-small">Speaker: try again with the tip. {P.set.tip}</p>}
          <button className="ot-go" onClick={() => { setTurn(x => x + 1); next(); }}>Swap roles ➜</button>
        </>}
      </div>
    </div>
  );
}
export const OOPS_GAMES = { oops: OopsTheater };
