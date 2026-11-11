// @ts-nocheck -- checked by Learning Hub tests; skip strict type rules for this visual helper file
/* Learning Hub · 🔊 Sound Story (11 Nov 2026)
   Asked for by Renjith: EVERY grade should see BOTH halves of the story, in the same order —
     🌸 first  The Sound Garden  = WHERE it happens: the shape and the space inside your mouth.
     🔥 then   The Sound Forge   = WHAT HAPPENS TO THE AIR: blocks, doorways, pops and the buzz.
   Before this, a vowel pair only ever showed the Garden half and a consonant pair only the Forge half,
   so elementary classes never met the air road and JHS classes never met the mouth map.

   Pure visuals. Imports React + soundviz + speech/sfx only (never sounds.tsx → no import cycle). */
import { useState } from 'react';
import { say } from '../lib/speech';
import { sfx } from '../lib/sfx';
import { LaneSVG, LaneKey, BREEZE, keyPartsFor, CSHAPE, CTOUCH, REST, MorphTongue, Zoomable } from './soundviz';

/* =====================================================================
   The two labelled halves. Every panel in the Sounds tab is wrapped in
   these, so a child always knows which of Renjith's two sites they are
   looking at and in which order.
   ===================================================================== */
export function StoryBand() {
  return (
    <div className="ss-band">
      <span className="ss-bchip g">🌸 1. The Sound Garden</span>
      <span className="ss-barrow">→</span>
      <span className="ss-bchip f">🔥 2. The Sound Forge</span>
      <span className="ss-bnote">Where your mouth is <b>·</b> then what your air does. <span lang="ja">口のかたち → 息のうごき。</span></span>
    </div>
  );
}
export function GardenBlock({ children, sub = '' }: { children: any; sub?: string }) {
  return (
    <section className="ss-block g">
      <h4 className="ss-h"><span className="ss-badge g">🌸 Part 1 · The Sound Garden</span><span className="ss-hsub">Where it happens in your mouth {sub && <>· {sub}</>}<span lang="ja"> 口のどこ？</span></span></h4>
      {children}
    </section>
  );
}
export function ForgeBlock({ children, sub = '' }: { children: any; sub?: string }) {
  return (
    <section className="ss-block f">
      <h4 className="ss-h"><span className="ss-badge f">🔥 Part 2 · The Sound Forge</span><span className="ss-hsub">What happens to the air {sub && <>· {sub}</>}<span lang="ja"> 息はどうなる？</span></span></h4>
      {children}
    </section>
  );
}

/* =====================================================================
   🌸 Garden half for a CONSONANT — the mouth map.
   The Garden teaches space and shape; this is the same idea applied to
   consonants: which two parts of your mouth meet, and in which room.
   ===================================================================== */
const SPOTS: Record<string, { x: number; y: number; name: string; ja: string }> = {
  bilabial: { x: 36, y: 120, name: 'your two lips', ja: '両くちびる' },
  labiodental: { x: 56, y: 102, name: 'teeth on lip', ja: '歯とくちびる' },
  dental: { x: 72, y: 94, name: 'tongue at the teeth', ja: '舌と歯' },
  alveolar: { x: 96, y: 85, name: 'the bumpy ridge', ja: '歯ぐきのふくらみ' },
  postalveolar: { x: 118, y: 79, name: 'just behind the ridge', ja: 'ふくらみの少しうしろ' },
  palatal: { x: 150, y: 74, name: 'the hard roof', ja: 'かたい上あご' },
  velar: { x: 192, y: 78, name: 'the soft roof', ja: 'やわらかい上あご' },
  glottal: { x: 224, y: 124, name: 'deep in the throat', ja: 'のどのおく' },
};
const ROOMOF = (p: string) => (['bilabial', 'labiodental', 'dental'].includes(p) ? ['front', '🚪 At the front door', 'くちの入口'] : ['alveolar', 'postalveolar', 'palatal'].includes(p) ? ['mid', '🛋️ In the front room', 'くちの前の部屋'] : ['back', '🏠 In the back room', 'くちのおくの部屋']);
/** Side view of the mouth with every meeting place marked; the sound's own place glows. */
export function PlaceMap({ place, place2 = '', small = false }: { place: string; place2?: string; small?: boolean }) {
  const hit = (k: string) => k === place || k === place2;
  return (
    <svg viewBox="0 0 268 196" className={'ss-map' + (small ? ' small' : '')} role="img" aria-label="Side view of the mouth, showing where the sound is made">
      <path d="M30 40 C30 18 92 10 150 16 C214 22 252 54 252 104 C252 146 230 172 196 180 L190 194" className="ss-face" />
      <path d="M34 128 C34 160 96 184 158 182" className="ss-face" />
      <path d="M38 112 C62 96 104 78 150 74 C186 72 212 82 226 100" className="ss-roof" />
      <text x="146" y="62" className="ss-lab">roof of your mouth</text>
      <ellipse cx="112" cy="146" rx="62" ry="24" className="ss-tongue" />
      <text x="110" y="152" className="ss-lab t">tongue</text>
      <rect x="46" y="104" width="7" height="13" rx="2" className="ss-teeth" />
      <rect x="46" y="127" width="7" height="12" rx="2" className="ss-teeth" />
      <path d="M34 104 q-9 10 0 20" className="ss-lip" />
      <path d="M34 140 q-9 -6 0 -14" className="ss-lip" />
      <text x="16" y="94" className="ss-lab">lips</text>
      <text x="218" y="152" className="ss-lab">throat</text>
      {Object.entries(SPOTS).map(([k, s]) => (
        <g key={k} className={'ss-spot' + (hit(k) ? ' on' : '')}>
          <circle cx={s.x} cy={s.y} r={hit(k) ? 10 : 4} />
          {hit(k) && <circle cx={s.x} cy={s.y} r="3.4" className="ss-spot-c" />}
        </g>
      ))}
    </svg>
  );
}
/** where each consonant is made, for sounds the game tables do not list (ŋ, ʒ, …) */
export const PLACE_OF: Record<string, string> = {
  p: 'bilabial', b: 'bilabial', m: 'bilabial', w: 'bilabial', f: 'labiodental', v: 'labiodental', 'θ': 'dental', 'ð': 'dental',
  t: 'alveolar', d: 'alveolar', n: 'alveolar', s: 'alveolar', z: 'alveolar', l: 'alveolar',
  'ʃ': 'postalveolar', 'ʒ': 'postalveolar', 'tʃ': 'postalveolar', 'dʒ': 'postalveolar', r: 'postalveolar',
  j: 'palatal', k: 'velar', g: 'velar', 'ŋ': 'velar', h: 'glottal',
};
const MANNER: Record<string, string> = { stop: 'pops (the air is stopped, then bursts out)', fric: 'hisses (air squeezes through a tiny gap)', fricw: 'whooshes softly (a wider gap)', affr: 'pops, then hushes', nasal: 'hums through the nose', side: 'lets the air flow round the sides of the tongue', float: 'glides (nothing touches)', breath: 'is just a breath' };
/** 🎬 The consonant version of the “pen ↔ pan” animation (11 Nov 2026): the tongue and lips morph from one
    sound to the other and back, a red ✳ shows what touches, and the mouth map shows both places. */
export function ConsonantCompare({ a, b, wa, wb }: { a: string; b: string; wa: string; wb: string }) {
  const A = CSHAPE[a], B = CSHAPE[b];
  const [k, setK] = useState(0);
  if (!A || !B) return null;
  const la = BREEZE[a], lb = BREEZE[b];
  const pa = PLACE_OF[a], pb = PLACE_OF[b];
  const diffs: string[] = [];
  if (pa === pb) diffs.push(`Place: the same for both (${SPOTS[pa]?.name || pa}). So listen to the air — Part 2 shows it.`);
  else diffs.push(`Place: “${wa}” — ${CTOUCH[a]}. “${wb}” — ${CTOUCH[b]}.`);
  if (la && lb && la.mode !== lb.mode) diffs.push(`Air: “${wa}” ${MANNER[la.mode] || la.mode}; “${wb}” ${MANNER[lb.mode] || lb.mode}.`);
  if (la && lb && la.buzz !== lb.buzz) diffs.push(`Voice: the throat buzzes for “${la.buzz ? wa : wb}”, not for “${la.buzz ? wb : wa}”.`);
  if (Math.abs((A.round || 0) - (B.round || 0)) > .4) diffs.push(`Lips: rounder for “${(A.round || 0) > (B.round || 0) ? wa : wb}”.`);
  return (
    <Zoomable title={`${wa} / ${wb}`}>
      <div className="sd-vpanel">
        <div className="sd-vhead"><span className="sd-vsym">/{a}/ ↔ /{b}/</span><button className="sd-vbtn" onClick={() => say(wa, 0.7)}>🔊 {wa}</button><button className="sd-vbtn" onClick={() => say(wb, 0.7)}>🔊 {wb}</button><button className="sd-vbtn" onClick={() => setK(x => x + 1)}>↺ Replay</button></div>
        <div className="sd-vgrid">
          <div className="sd-vcol"><MorphTongue from={A} to={B} loop k={k} ghost touch hump={false} /><p className="sd-vcap">Pink = “{wa}” moving to “{wb}” · dashed line = “{wb}” · <span className="ss-red">✳ touch!</span> = something touches. <span lang="ja">舌とくちびるの動きをくらべよう。</span></p></div>
          <div className="sd-vcol"><PlaceMap place={pa} place2={pb} small /><p className="sd-vcap">Where in the mouth: the glowing {pa === pb ? 'dot is the same for both' : 'dots are the two places'}. <span lang="ja">光っているところ＝音を作る場所。</span></p></div>
        </div>
        <ul className="sd-vdiff">{diffs.map((d, i) => <li key={i}>{d}</li>)}</ul>
      </div>
    </Zoomable>
  );
}
/** 🎬 One consonant: the mouth moves from resting to the sound and back. */
export function ConsonantMorph({ ipa, word }: { ipa: string; word: string }) {
  const C = CSHAPE[ipa];
  const [k, setK] = useState(0);
  if (!C) return null;
  return (
    <Zoomable title={word}>
      <div className="sd-vpanel">
        <div className="sd-vhead"><span className="sd-vsym">/{ipa}/</span><button className="sd-vbtn" onClick={() => say(word, 0.7)}>🔊 {word}</button><button className="sd-vbtn" onClick={() => setK(x => x + 1)}>↺ Replay</button></div>
        <div className="sd-vgrid">
          <div className="sd-vcol"><MorphTongue from={REST} to={C} loop k={k} ghost touch hump={false} /><p className="sd-vcap">Resting mouth → /{ipa}/ and back · dashed line = /{ipa}/ · <span className="ss-red">✳ touch!</span> = something touches. <span lang="ja">口が「休み」から音の形へ。</span></p></div>
          <div className="sd-vcol"><PlaceMap place={PLACE_OF[ipa]} small /><p className="sd-vcap">{CTOUCH[ipa]}.</p></div>
        </div>
      </div>
    </Zoomable>
  );
}
/** 🌸 the Garden half of a consonant: the animation, then which room and which two parts meet. */
export function ConsonantGarden({ items }: { items: { ipa: string; word: string; place: string; label: string; ja: string; active?: string; passive?: string }[] }) {
  const [, rm, rja] = ROOMOF(items[0].place);
  const same = items.length > 1 && items.every(i => i.place === items[0].place);
  return (
    <GardenBlock sub={items.length > 1 ? (same ? 'same place!' : 'two different places') : 'watch the tongue and lips'}>
      {items.length > 1 ? <ConsonantCompare a={items[0].ipa} b={items[1].ipa} wa={items[0].word} wb={items[1].word} /> : <ConsonantMorph ipa={items[0].ipa} word={items[0].word} />}
      <ul className="ss-cglist ss-cgrow">
        {items.map(it => {
          const sp = SPOTS[it.place] || SPOTS.alveolar; const [, rm2, rja2] = ROOMOF(it.place);
          return (
            <li key={it.ipa + it.word}>
              <button className="sd-vbtn" onClick={() => say(it.word, 0.7)}>🔊 <b>{it.word}</b> /{it.ipa}/</button>
              <div><b>{rm2}</b> <span lang="ja">（{rja2}）</span></div>
              <div>Meeting place: <b>{sp.name}</b> <span lang="ja">{sp.ja}</span></div>
              {it.label && <div>{it.label} <span lang="ja">{it.ja}</span></div>}
            </li>
          );
        })}
      </ul>
      <p className="ss-roomline">{same ? <>Both sounds are made in the <b>same spot</b>, so the difference must be what the <b>air</b> does. Look at Part 2! <span lang="ja">同じ場所。ちがいは息のほう！</span></> : <>{rm} <span lang="ja">（{rja}）</span> — the Garden calls the space in front of the tongue the <b>front room</b> and the space behind it the <b>back room</b>. <span lang="ja">舌の前の部屋 ／ うしろの部屋。</span></>}</p>
    </GardenBlock>
  );
}

/* =====================================================================
   🔥 Forge half for a VOWEL — the open road.
   Vowels never block the air, so the Forge view of a vowel is the empty
   road with the buzz always on. This is the piece elementary classes
   were missing.
   ===================================================================== */
export function VowelForge({ items }: { items: { ipa: string; word: string }[] }) {
  const lanes = items.map(i => ({ ipa: i.ipa, word: i.word, mode: 'open', buzz: true, title: 'Open road: nothing touches, the voice buzzes all the way' }));
  return (
    <ForgeBlock sub="an open road">
      <div className="sd-lanes">
        {lanes.map((l, i) => (
          <div key={i} className="sd-lanerow">
            <button className="sd-vbtn sd-lanebtn" onClick={() => say(l.word, 0.7)}><b>/{l.ipa}/</b> {l.word} 🔊</button>
            <LaneSVG l={l} />
            <span className="sd-lanecap">Nothing blocks the air · 🐝 the buzz is ON the whole time</span>
          </div>
        ))}
      </div>
      <p className="ss-vf">A vowel is the <b>easy</b> part of a word: the road is wide open from your throat all the way out, and your voice box buzzes from start to finish. You can hold a vowel as long as your breath lasts — try it: “aaaaaaa”. <span lang="ja">母音（ぼいん）は道がカラッポ。だから、ずっとのばせる。</span></p>
      <p className="ss-vf">So if nothing touches… what makes <b>“ee”</b> different from <b>“oo”</b>? Your tongue and lips change the <b>shape of the tunnel</b>, and a different shape rings a different note — exactly like blowing across bottles with different amounts of water. That shape is what Part 1 above was showing you. <span lang="ja">舌とくちびるで「トンネルの形」を変えると、音が変わる。</span></p>
      <BuzzSwitch word={items[0].word} alwaysOn />
      <LaneKey show={keyPartsFor(lanes)} />
    </ForgeBlock>
  );
}

/* =====================================================================
   Hands-on toys: the concept has to be felt, not just seen.
   ===================================================================== */
/** Flip the buzz on the very same picture: s↔z, f↔v, and “a vowel can never switch it off”. */
export function BuzzSwitch({ ipa = '', word = '', pair = '', pairWord = '', alwaysOn = false }: { ipa?: string; word?: string; pair?: string; pairWord?: string; alwaysOn?: boolean }) {
  const [on, setOn] = useState(alwaysOn);
  const [nope, setNope] = useState(false);
  const base = BREEZE[ipa] || { mode: 'open', buzz: true, title: '' };
  const lane = { ipa: on && pair ? pair : ipa || 'a', word: on && pairWord ? pairWord : word, mode: alwaysOn ? 'open' : base.mode, buzz: on, title: '' };
  const flip = () => {
    if (alwaysOn) { setNope(true); sfx.bad(); setTimeout(() => setNope(false), 2200); return; }
    const n = !on; setOn(n); sfx.good();
    const w = n ? (pairWord || word) : word; if (w) say(w, 0.7);
  };
  return (
    <div className={'ss-toy' + (nope ? ' shake' : '')}>
      <div className="ss-toyhead">🔊 <b>The buzz switch</b> <span lang="ja">声のスイッチ</span></div>
      <LaneSVG l={lane} marks={false} />
      <div className="ss-toyrow">
        <button className={'ss-switch' + (on ? ' on' : '')} onClick={flip} aria-pressed={on}>
          <span className="ss-knob" />{on ? '🐝 BUZZ ON' : '🤫 buzz off'}
        </button>
        {!alwaysOn && pair && <span className="ss-toycap">Same mouth, same roadblock — only the throat changed: <b>/{ipa}/</b> → <b>/{pair}/</b>. <span lang="ja">口は同じ。のどだけ変える。</span></span>}
        {alwaysOn && <span className="ss-toycap">{nope ? <b className="ss-no">You cannot turn it off! A vowel with no buzz is only a whisper. 母音は声を切れないよ。</b> : <>Try switching it off… <span lang="ja">切ってみて！</span></>}</span>}
      </div>
      <p className="ss-feel">✋ <b>Feel it:</b> two fingers flat on the front of your throat. Buzz on = your fingers tickle. <span lang="ja">のどに指をあてて、ふるえをさがそう。</span></p>
    </div>
  );
}
/** Drag the doorway from shut → hair-thin → wide → gone, and watch the sound change its name. */
const GAPS = [
  { lab: 'SHUT', sound: 'p · t · k', en: 'No doorway at all. The air is trapped and pressure builds… then the door bursts open: POP!', ja: 'すきまゼロ → たまって、ポン！', mode: 'stop' },
  { lab: 'HAIR-THIN', sound: 's · z', en: 'A doorway as thin as a hair. The air must rush through, so it screams: a sharp snake hiss.', ja: '細いすきま → するどい「スー」。', mode: 'fric' },
  { lab: 'A BIT WIDER', sound: 'th · sh', en: 'A wider doorway. The air still rubs on the way past, but softly — a quiet, fuzzy sound.', ja: '少し広い → やわらかい息。', mode: 'fricw' },
  { lab: 'WIDE OPEN', sound: 'a · e · i · o · u', en: 'No roadblock left. The air strolls straight out and you hear a vowel. Welcome back to the Garden! 🌸', ja: 'まったく広い → 母音（ぼいん）になる。', mode: 'open' },
];
export function GapSlider() {
  const [i, setI] = useState(1);
  const g = GAPS[i];
  return (
    <div className="ss-toy">
      <div className="ss-toyhead">🎚️ <b>The doorway slider</b> — make the gap bigger and listen to the sound change its name <span lang="ja">すきまの大きさスライダー</span></div>
      <LaneSVG l={{ ipa: '', word: '', mode: g.mode, buzz: false, title: g.lab }} marks={false} gap={i} />
      <input className="ss-slider" type="range" min="0" max="3" step="1" value={i} onChange={e => { setI(+e.target.value); sfx.good(); }} aria-label="How wide is the doorway?" />
      <div className="ss-gaprow">{GAPS.map((x, k) => <span key={k} className={'ss-gapl' + (k === i ? ' on' : '')} onClick={() => setI(k)}>{x.lab}</span>)}</div>
      <p className="ss-gapwhy"><b className="ss-gapname">{g.sound}</b> — {g.en} <span lang="ja">{g.ja}</span></p>
      <p className="ss-feel">✋ <b>Feel it:</b> hold your palm in front of your mouth and make each one. The thin gap feels like a cold jet; the wide gap feels warm and soft. <span lang="ja">手のひらを口の前に。つめたい？あたたかい？</span></p>
    </div>
  );
}
/** 20-second body check: the two tests that settle almost every pronunciation argument. */
export function FeelItBox({ which = 'both' }: { which?: 'buzz' | 'puff' | 'nose' | 'both' }) {
  const all = [
    { k: 'buzz', t: '🖐️ The throat test', en: 'Two fingers on your throat. If it tickles, the buzz is on.', ja: 'のどがふるえる？' },
    { k: 'puff', t: '🧻 The tissue test', en: 'A small piece of tissue in front of your lips. If it jumps, you made a real pop or a real hiss.', ja: 'ティッシュはゆれる？' },
    { k: 'nose', t: '👃 The nose test', en: 'Pinch your nose while you make the sound. If the sound dies, the air was going through your nose.', ja: '鼻をつまむと止まる？' },
  ].filter(x => which === 'both' || x.k === which);
  return (
    <div className="ss-feelbox">
      <b>Your body already knows. Just check:</b>
      <ul>{all.map(x => <li key={x.k}><b>{x.t}</b> {x.en} <span lang="ja">{x.ja}</span></li>)}</ul>
    </div>
  );
}

/* =====================================================================
   The whole story in one piece. Garden on top, Forge underneath, always.
   ===================================================================== */
export function SoundStory({ garden, forge }: { garden: any; forge: any }) {
  return (
    <div className="ss-story">
      <StoryBand />
      {garden}
      <div className="ss-bridge"><span>🌸 that was <b>where</b> · now <b>what the air does</b> 🔥</span></div>
      {forge}
    </div>
  );
}
