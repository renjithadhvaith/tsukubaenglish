// @ts-nocheck -- checked by tomcase.test.tsx; skip strict type rules like the other game files
/* 🕵️ Mystery on Tom's Street (26 Nov 2026): the classroom-safe app version of the "Who Killed Tom?" activity in
   Renjith's Activity Bank (present perfect continuous, JHS 3). Something happened at Tom's house. Walk down the street
   (a 3D paper street: the camera glides to each house), hear each suspect's alibi ("I've been reading all afternoon!"),
   look closer at the clue (cream on his mouth, out of breath…) and say what they have REALLY been doing
   ("He's been eating cake and running!"). The one whose clue doesn't match the alibi is the culprit. */
import { useEffect, useMemo, useState } from 'react';
import type { GameCtx } from './types';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './tomcase.css';

type Suspect = { who: string; e: string; he: 'He' | 'She'; house: string; roof: string; alibi: string; clue: string; ce: string; truth: string; liar?: boolean };
export type TomCase = { id: string; title: string; ja: string; icon: string; what: string; suspects: Suspect[]; solved: string };
export const TOM_CASES: TomCase[] = [
  { id: 'cake', title: 'Who ate Tom’s birthday cake?', ja: 'トムのケーキを食べたのはだれ？', icon: '🎂', what: 'Tom’s birthday cake has disappeared from the kitchen!',
    suspects: [
      { who: 'Ken', e: '👦', he: 'He', house: '#f4a261', roof: '#9c4a2f', alibi: 'I’ve been studying for my test all afternoon.', clue: 'Pencil marks on his hands and notes all over his desk.', ce: '📚', truth: 'He’s been studying.' },
      { who: 'Yui', e: '👧', he: 'She', house: '#90be6d', roof: '#3d6b35', alibi: 'I’ve been playing the piano since lunch.', clue: 'Her fingers are tired and music sheets are on the piano.', ce: '🎹', truth: 'She’s been playing the piano.' },
      { who: 'Sho', e: '🧒', he: 'He', house: '#8ecae6', roof: '#2f5d7c', alibi: 'I’ve been sleeping in my room.', clue: 'Cream on his mouth, and he is out of breath!', ce: '🍰', truth: 'He’s been eating cake and running!', liar: true },
      { who: 'Grandma', e: '👵', he: 'She', house: '#f6bd60', roof: '#a5652a', alibi: 'I’ve been gardening outside.', clue: 'Soil on her gloves and a basket of tomatoes.', ce: '🌱', truth: 'She’s been gardening.' },
    ], solved: 'Sho said he had been sleeping, but he has been eating cake and running! Case closed. 🍰' },
  { id: 'window', title: 'Who broke Tom’s window?', ja: 'トムの窓を割ったのはだれ？', icon: '🪟', what: 'Crash! Tom’s window is broken, and there is a ball on the floor.',
    suspects: [
      { who: 'Mai', e: '👩', he: 'She', house: '#cdb4db', roof: '#6d4c7d', alibi: 'I’ve been cooking curry.', clue: 'Curry on her apron and a hot pan.', ce: '🍛', truth: 'She’s been cooking.' },
      { who: 'Taro', e: '🧑', he: 'He', house: '#ffafcc', roof: '#a3445f', alibi: 'I’ve been reading a book on the sofa.', clue: 'A baseball glove on his hand, and he’s sweating.', ce: '⚾', truth: 'He’s been playing baseball!', liar: true },
      { who: 'Dad', e: '👨', he: 'He', house: '#a8dadc', roof: '#457b9d', alibi: 'I’ve been washing the car.', clue: 'Wet sleeves and soap bubbles on his shoes.', ce: '🧽', truth: 'He’s been washing the car.' },
      { who: 'Aoi', e: '👧', he: 'She', house: '#ffd166', roof: '#b07d00', alibi: 'I’ve been painting a picture.', clue: 'Blue paint on her hands and a new painting.', ce: '🎨', truth: 'She’s been painting.' },
    ], solved: 'Taro said he had been reading, but he has been playing baseball! The ball broke the window. ⚾' },
  { id: 'comic', title: 'Who took Tom’s comic book?', ja: 'トムのマンガを持っていったのはだれ？', icon: '📕', what: 'Tom’s new comic book is missing from his bag!',
    suspects: [
      { who: 'Hana', e: '👧', he: 'She', house: '#b5e48c', roof: '#52796f', alibi: 'I’ve been running in the park.', clue: 'Her face is red and she’s drinking lots of water.', ce: '💦', truth: 'She’s been running.' },
      { who: 'Mom', e: '👩', he: 'She', house: '#f7b267', roof: '#a35d2b', alibi: 'I’ve been shopping at the supermarket.', clue: 'Two full shopping bags and a receipt.', ce: '🛍️', truth: 'She’s been shopping.' },
      { who: 'Riku', e: '👦', he: 'He', house: '#9bf6ff', roof: '#3a7ca5', alibi: 'I’ve been doing my homework.', clue: 'He’s laughing, and a comic book is under his homework!', ce: '📕', truth: 'He’s been reading comics!', liar: true },
      { who: 'Ren', e: '🧑', he: 'He', house: '#e5989b', roof: '#8d4b55', alibi: 'I’ve been watching a sad movie.', clue: 'Red eyes and a box of tissues.', ce: '😢', truth: 'He’s been crying at the movie.' },
    ], solved: 'Riku said he had been doing homework, but he has been reading Tom’s comic! 📕' },
];
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
/** three "what has he really been doing?" choices: the truth, the alibi (said as he/she), and another suspect's truth */
export function truthOptions(c: TomCase, s: Suspect): string[] {
  const said = s.he + '’s been ' + s.alibi.replace(/^I’ve been /, '').replace(/\.$/, '').replace(/\bmy\b/g, s.he === 'He' ? 'his' : 'her') + '.';
  const other = shuffle(c.suspects.filter(x => x !== s)).map(x => x.truth.replace(/^(He|She)/, s.he)).find(t => t !== s.truth && t !== said)!;
  const opts = s.liar ? [s.truth, said, other] : [s.truth, other, shuffle(c.suspects.filter(x => x !== s && x.truth.replace(/^(He|She)/, s.he) !== other))[0].truth.replace(/^(He|She)/, s.he)];
  return shuffle([...new Set(opts)]);
}

export function TomStreet({ ctx }: { ctx: GameCtx }) {
  const cases = useMemo(() => shuffle(TOM_CASES), []);
  const [stage, setStage] = useState<'intro' | 'play' | 'end'>('intro');
  const [ci, setCi] = useState(0); const c = cases[ci];
  const [at, setAt] = useState(-1); const [look, setLook] = useState(false); const [ans, setAns] = useState<Record<number, string>>({});
  const [acc, setAcc] = useState<string | null>(null); const [score, setScore] = useState(0);
  const opts = useMemo(() => (c && at >= 0 ? truthOptions(c, c.suspects[at]) : []), [c, at]);
  useEffect(() => { if (stage === 'play' && c && at >= 0) say(c.suspects[at].alibi); }, [stage, ci, at]); // eslint-disable-line react-hooks/exhaustive-deps
  if (stage === 'intro') return (
    <div className="tc-wrap"><div className="tc-intro">
      <div className="tc-introsky" aria-hidden="true"><span>🏠</span><span>🏡</span><span>🕵️</span><span>🏘️</span></div>
      <h2>🕵️ Mystery on Tom’s Street</h2>
      <p className="tc-lead">Something happened at Tom’s house! Visit each neighbour. Listen to their alibi: <b>“I’ve been reading all afternoon.”</b> Then look closer at the clue and say what they have <b>really been doing</b>. Catch the one who isn’t telling the truth!</p>
      <p className="tc-lead" lang="ja">となりの人たちの「アリバイ」を聞いて、手がかりを見よう。「本当はずっと何をしていたの？」have been + -ing で推理！</p>
      <p className="tc-small">Grammar: <b>have / has been + -ing</b> (present perfect continuous) · NH3 Unit 2</p>
      <button type="button" className="tc-go" onClick={() => { sfx.good(); setStage('play'); }}>🔍 Start the investigation</button>
    </div></div>
  );
  if (stage === 'end' || !c) return (
    <div className="tc-wrap"><div className="tc-intro">
      <div className="tc-introsky" aria-hidden="true"><span>🏅</span></div>
      <h2>{score} / {cases.length * 5}</h2>
      <p className="tc-lead">Detective tip: clues show what someone <b>has been doing</b>. Red face? “You’ve been running!” Paint on hands? “You’ve been painting!”</p>
      <button type="button" className="tc-go" onClick={() => ctx.finish(score, cases.length * 5, { title: 'Mystery on Tom’s Street' })}>See my score ➜</button>
    </div></div>
  );
  const visited = Object.keys(ans).length, all = visited === c.suspects.length;
  const s = at >= 0 ? c.suspects[at] : null;
  const pick = (o: string) => {
    if (!s || ans[at]) return; const ok = o === s.truth; setAns(a => ({ ...a, [at]: o })); ctx.record(s.truth, ok); say(s.truth);
    if (ok) { sfx.good(); setScore(x => x + 1); } else sfx.bad();
  };
  const accuse = (who: string) => {
    if (acc) return; setAcc(who); const ok = c.suspects.find(x => x.who === who)?.liar; ctx.record(c.title, !!ok);
    if (ok) { sfx.win(); setScore(x => x + 1); say(c.solved.replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, '')); } else sfx.bad();
  };
  return (
    <div className="tc-wrap">
      <div className="tc-bar"><span>{c.icon} Case {ci + 1} / {cases.length}</span><span>🔎 {visited} / {c.suspects.length} visited</span><span>⭐ {score}</span></div>
      <p className="tc-what">{c.what} <b>{c.title}</b> <span lang="ja">{c.ja}</span></p>
      {/* 🎥 the 3D street: the camera glides to the house you visit */}
      <div className={'tc-street' + (at >= 0 ? ' is-zoom' : '')} style={{ ['--at' as any]: at < 0 ? 1.5 : at }}>
        <div className="tc-world">
          <div className="tc-sky" aria-hidden="true"><span className="tc-sun">🌤️</span><span className="tc-cloud">☁️</span><span className="tc-cloud tc-c2">☁️</span></div>
          <div className="tc-road" aria-hidden="true" />
          {c.suspects.map((p, k) => (
            <button key={p.who} type="button" className={'tc-house' + (k === at ? ' is-at' : '') + (ans[k] ? ' is-done' : '') + (acc && p.liar ? ' is-liar' : '')}
              style={{ ['--h' as any]: p.house, ['--r' as any]: p.roof, ['--k' as any]: k }} onClick={() => { sfx.good(); setAt(k); setLook(false); }} aria-label={`Visit ${p.who}`}>
              <span className="tc-roof" aria-hidden="true" />
              <span className="tc-walls" aria-hidden="true"><span className="tc-win" /><span className="tc-win" /><span className="tc-door" /></span>
              <span className="tc-person" aria-hidden="true">{p.e}</span>
              <span className="tc-name">{p.who}{ans[k] ? ' ✓' : ''}</span>
            </button>
          ))}
        </div>
      </div>
      {s && !acc && (
        <div className="tc-panel" key={ci + '-' + at}>
          <div className="tc-alibi"><span className="tc-face">{s.e}</span><p><b>{s.who}:</b> “{s.alibi}” <button type="button" className="tc-mini" onClick={() => say(s.alibi)}>🔊</button></p></div>
          {!look && !ans[at] && <button type="button" className="tc-go" onClick={() => { sfx.pop(); setLook(true); }}>🔍 Look closer</button>}
          {(look || ans[at]) && <>
            <p className="tc-clue"><span>{s.ce}</span> {s.clue}</p>
            <p className="tc-q">What has {s.who} <b>really been doing</b>? <span lang="ja">本当はずっと何をしていた？</span></p>
            <div className="tc-opts">{opts.map(o => (
              <button key={o} type="button" className={'tc-opt' + (ans[at] ? (o === s.truth ? ' is-ok' : ans[at] === o ? ' is-no' : ' is-dim') : '')} onClick={() => pick(o)}>{o}</button>
            ))}</div>
            {ans[at] && <p className="tc-msg">{s.liar ? `🤨 Hmm! ${s.who} said “${s.alibi}”, but the clue says something else…` : `✅ The clue matches the alibi.`}</p>}
            {ans[at] && !all && <p className="tc-small">Visit another house ⬆️</p>}
          </>}
        </div>
      )}
      {at < 0 && <p className="tc-q">⬆️ Tap a house to visit the first neighbour. <span lang="ja">家をタップしよう</span></p>}
      {all && !acc && <div className="tc-panel tc-accuse"><p className="tc-q">🕵️ Who is not telling the truth? <span lang="ja">うそをついているのはだれ？</span></p>
        <div className="tc-opts tc-row">{c.suspects.map(p => <button key={p.who} type="button" className="tc-opt tc-sus" onClick={() => accuse(p.who)}><span>{p.e}</span>{p.who}</button>)}</div></div>}
      {acc && <div className="tc-panel tc-solved">
        <p className="tc-big">{c.suspects.find(x => x.who === acc)?.liar ? '🎉 You caught them!' : `Not ${acc}…`}</p>
        <p className="tc-lead">{c.solved}</p>
        <button type="button" className="tc-go" onClick={() => { setAcc(null); setAns({}); setAt(-1); setLook(false); if (ci + 1 < cases.length) setCi(ci + 1); else setStage('end'); }}>{ci + 1 < cases.length ? 'Next case ➜' : 'Finish 🏁'}</button>
      </div>}
    </div>
  );
}
export const TOM_GAMES = { tomstreet: TomStreet };
