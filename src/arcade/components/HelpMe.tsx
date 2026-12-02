// @ts-nocheck -- checked by helpme.test.tsx
/* 🆘 Help me + ✅ Not yet (Dec 2026, inspired by unspool.net's "Help me" loop and Grown-Up Mode).
   Any speaking game can show <HelpMeButton word="friends" />. Tapping it opens a 3-step repair:
     1. the tricky sound in this word, with a mouth hint and the word slowly
     2. two quick practice words with the same sound (🔊 + say it; a partner or the teacher taps ✅ / 🔁)
     3. back to the original word
   <JudgeBar> is the "Grown-Up Mode" pair (✅ Said it right / 🔁 Not yet) for a person to judge, which works
   better than a tablet microphone in a noisy classroom. Nothing is recorded. */
import { useState } from 'react';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { syllables, KATAKANA, ghostRisk } from '../lib/syllables';
import './HelpMe.css';

export type Trap = { id: string; label: string; mouth: string; tip: string; ja: string; practice: string[] };
export const TRAPS: Record<string, Trap> = {
  sh: { id: 'sh', label: 'SH', mouth: '😗', tip: 'Push your lips out like a kiss and let the air rush: shhh.', ja: '唇を前に出して「シュー」', practice: ['she', 'ship', 'shop', 'fish', 'shoe', 'wash'] },
  s: { id: 's', label: 'S', mouth: '😁', tip: 'Smile and hiss like a snake: sss. Not “shi”!', ja: '口を横に引いてヘビの「スー」', practice: ['see', 'sit', 'six', 'city', 'sing', 'sun'] },
  l: { id: 'l', label: 'L', mouth: '👅', tip: 'Touch the bump behind your top teeth with your tongue tip. Hold it: lll.', ja: '舌先を上の歯の裏につける', practice: ['light', 'lion', 'lemon', 'play', 'blue', 'ball'] },
  r: { id: 'r', label: 'R', mouth: '🌀', tip: 'Pull your tongue back, touch nothing, round your lips: rrr.', ja: '舌をどこにもつけず、唇を丸く', practice: ['red', 'run', 'rice', 'tree', 'green', 'friend'] },
  th: { id: 'th', label: 'TH', mouth: '👅', tip: 'Put your tongue between your teeth and blow gently.', ja: '舌を歯ではさんで息を出す', practice: ['three', 'think', 'thank', 'mouth', 'bath', 'birthday'] },
  v: { id: 'v', label: 'V', mouth: '🦷', tip: 'Top teeth touch your bottom lip. Buzz: vvv.', ja: '上の歯で下唇にふれてブーン', practice: ['very', 'violin', 'vest', 'five', 'love', 'seven'] },
  f: { id: 'f', label: 'F', mouth: '🦷', tip: 'Top teeth on your bottom lip, then blow: fff.', ja: '上の歯を下唇にあてて息', practice: ['fish', 'five', 'food', 'coffee', 'leaf', 'soft'] },
  ghost: { id: 'ghost', label: 'No extra vowel', mouth: '🤐', tip: 'Stop on the last sound. Don’t open your mouth for a vowel: desk, not de-su-ku.', ja: '最後の子音でピタッと止める', practice: ['desk', 'milk', 'bed', 'cat', 'dog', 'cup'] },
  cluster: { id: 'cluster', label: 'Consonant team', mouth: '🌊', tip: 'Slide the consonants together in one wave: str-, pl-, gr-. No vowels in between.', ja: '子音をつなげて一気に', practice: ['street', 'play', 'green', 'blue', 'spring', 'train'] },
  stress: { id: 'stress', label: 'Strong beat', mouth: '💪', tip: 'Make one beat long and loud, the others quick and soft.', ja: '強いところを長く大きく', practice: ['banana', 'tomato', 'computer', 'tennis', 'apple', 'beautiful'] },
};
/** which trap is most likely in this word for a Japanese learner (first match wins) */
export function trapOf(word: string, hint?: string): Trap {
  if (hint && TRAPS[hint]) return TRAPS[hint];
  const w = String(word || '').toLowerCase();
  if (/th/.test(w)) return TRAPS.th;
  if (/^(spl|spr|str|scr|[bcfgp]l|[bcdfgpt]r|s[klmnptw])/.test(w)) return TRAPS.cluster;
  if (/r/.test(w) && !/l/.test(w)) return TRAPS.r;
  if (/l/.test(w)) return TRAPS.l;
  if (/v/.test(w)) return TRAPS.v;
  if (/sh/.test(w)) return TRAPS.sh;
  if (/^s[^h]/.test(w) || /si/.test(w)) return TRAPS.s;
  if (/^f|ph/.test(w)) return TRAPS.f;
  const s = syllables(w); if (s && s.n > 1) return TRAPS.stress;
  if (ghostRisk(w) || KATAKANA[w]) return TRAPS.ghost;
  return TRAPS.stress;
}
const pickTwo = (t: Trap, avoid: string) => { const l = t.practice.filter(x => x !== avoid.toLowerCase()); const a = l[Math.floor(Math.random() * l.length)]; const b = l.filter(x => x !== a)[Math.floor(Math.random() * (l.length - 1))]; return [a, b]; };

/** ✅ / 🔁 judged by a person (teacher, partner, parent) */
export function JudgeBar({ onJudge, small }: { onJudge: (ok: boolean) => void; small?: boolean }) {
  return (
    <div className={'hm-judge' + (small ? ' small' : '')} role="group" aria-label="Judge">
      <button type="button" className="hm-ok" onClick={() => { sfx.good(); onJudge(true); }}>✅ Said it right</button>
      <button type="button" className="hm-not" onClick={() => { sfx.tick(); onJudge(false); }}>🔁 Not yet</button>
    </div>
  );
}

/** the 3-step repair loop in a pop-up */
export function HelpMe({ word, hint, onClose }: { word: string; hint?: string; onClose: (done: boolean) => void }) {
  const t = trapOf(word, hint); const [two] = useState(() => pickTwo(t, word));
  const [step, setStep] = useState(0); const [got, setGot] = useState<boolean[]>([]);
  const kata = KATAKANA[word.toLowerCase()]; const s = syllables(word);
  return (
    <div className="hm-back" role="dialog" aria-modal="true" aria-label={'Help with ' + word} onClick={e => { if (e.target === e.currentTarget) onClose(false); }}>
      <div className="hm-card">
        <div className="hm-steps">{['The sound', 'Practise 2', 'Back to ' + word].map((x, i) => <span key={i} className={i === step ? 'on' : i < step ? 'done' : ''}>{i < step ? '✓' : i + 1} {x}</span>)}</div>
        {step === 0 && <>
          <div className="hm-mouth">{t.mouth}</div>
          <h3>{t.label} <small>in “{word}”</small></h3>
          <p>{t.tip}</p><p className="hm-ja" lang="ja">{t.ja}</p>
          {s && <p className="hm-beats">{s.parts.map((p, i) => <b key={i} className={i === s.stress && s.n > 1 ? 'st' : ''}>{p}</b>)} <span>{s.n} beat{s.n > 1 ? 's' : ''}</span>{kata && <span lang="ja"> · not {kata}</span>}</p>}
          <div className="hm-row"><button type="button" className="hm-btn" onClick={() => say(word)}>🔊 {word}</button><button type="button" className="hm-go" onClick={() => setStep(1)}>Practise ➜</button></div>
        </>}
        {step === 1 && <>
          <p className="hm-q">Same sound, two quick words. Listen, say it, and let a friend or your teacher judge. <span lang="ja">聞いて、言って、友だちが判定！</span></p>
          {two.map((w, i) => (
            <div key={w} className={'hm-word' + (got[i] === true ? ' ok' : got[i] === false ? ' no' : '')}>
              <button type="button" className="hm-big" onClick={() => say(w)}>🔊 {w}</button>
              {got[i] === undefined ? <JudgeBar small onJudge={ok => { const g = got.slice(); g[i] = ok; setGot(g); if (!ok) setTimeout(() => say(w), 300); }} />
                : got[i] ? <span className="hm-tick">✅</span> : <button type="button" className="hm-btn" onClick={() => { const g = got.slice(); g[i] = undefined as any; setGot(g); }}>↺ Again</button>}
            </div>))}
          <div className="hm-row"><button type="button" className="hm-go" disabled={got.filter(Boolean).length < 2} onClick={() => { setStep(2); setTimeout(() => say(word), 300); }}>Back to “{word}” ➜</button><button type="button" className="hm-link" onClick={() => setStep(2)}>skip</button></div>
        </>}
        {step === 2 && <>
          <div className="hm-mouth">{t.mouth}</div>
          <p className="hm-q">Now try the real word again! <span lang="ja">もう一度！</span></p>
          <button type="button" className="hm-big" onClick={() => say(word)}>🔊 {word}</button>
          <div className="hm-row"><button type="button" className="hm-go" onClick={() => onClose(true)}>💪 I’m ready</button></div>
        </>}
        <button type="button" className="hm-x" aria-label="Close" onClick={() => onClose(false)}>✕</button>
      </div>
    </div>
  );
}
export function HelpMeButton({ word, hint, onDone, label = '🆘 Help me' }: { word: string; hint?: string; onDone?: () => void; label?: string }) {
  const [open, setOpen] = useState(false);
  return <><button type="button" className="hm-help" onClick={() => setOpen(true)}>{label}</button>{open && <HelpMe word={word} hint={hint} onClose={d => { setOpen(false); if (d) onDone?.(); }} />}</>;
}
