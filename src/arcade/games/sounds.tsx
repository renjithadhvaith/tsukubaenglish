// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: 🔊 Sounds tab (+ v13: Mochi Map, Tongue Shapes, Pop Hiss or Hum; v14: Sound Ninja, Puff Balloons, Bottle Band, big zoomable vowel panels, Ship-or-Sheep animations; v15: Ghost Vowels, Robot or Real?, Stress Shift, Beat Catcher from StressScope). Pronunciation games built on Renjith's three tools:
   The Sound Garden (vowels), The Sound Forge (consonants) and StressScope (word stress).
   Uses only the GameCtx passed in, speech and sound, plus data/phonics.ts. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { PHON, PAIRS, PAIR_BANK, PAIR_PIC, PAIR_ART } from '../data/phonics';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './sentences.css';
import './sounds.css';
import { MouthMotion } from './mouthmotion';
import { StressChart } from './stresschart';
import { Zoomable, VMAP, MAP_VB, spotXY, VowelMapSVG, TongueSVG, VowelPanel, VowelCompare, BreezeLanes, LaneKey, keyPartsFor, laneFor, Bottle, ROOM, ROOM_INFO, blow, shapeOf, GLIDE, MorphTongue, REST } from './soundviz';
import { SoundStory, GardenBlock, ForgeBlock, ConsonantGarden, VowelForge, BuzzSwitch, GapSlider, FeelItBox, PLACE_OF } from './soundstory';
import { VocabularyEmoji } from '../components/vocabemoji';

export const TOOL_LINKS = {
  garden: { name: 'The Sound Garden', emoji: '🌸', url: 'https://renjithadhvaith.github.io/the-sound-garden/', desc: 'A talking vowel chart, Tongue Studio, Breezy’s voice tunnel, the Rooms (why size changes the note) and Kuu’s cave games.' },
  forge: { name: 'The Sound Forge', emoji: '🔥', url: 'https://renjithadhvaith.github.io/the-sound-forge/', desc: 'How your mouth makes every consonant: who touches whom, how long, and where the air goes. With Zoom and the Read the Mouth game.' },
  arcade: { name: 'Forge Mic Arcade', emoji: '🎤', url: 'https://renjithadhvaith.github.io/the-sound-forge/arcade.html', desc: 'Aspiration Cannon and Frequency Ninja: games you play with your voice (microphone).' },
  zones: { name: 'Forge Battle Zones', emoji: '⚔️', url: 'https://renjithadhvaith.github.io/the-sound-forge/zones.html', desc: 'Snake vs. Giant, Tuesday Trap, Lip Busters, Twin Dragons, Rolling River.' },
  scope: { name: 'StressScope', emoji: '📈', url: 'https://renjithadhvaith.github.io/stressscope/', desc: 'Watch the voice move: the Conductor, vocal folds, Program the voice, the Taffy Puller and the Heartbeat Tapper.' },
};

/* ---------- helpers ---------- */
function shuffle<T>(a: T[]): T[] { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const gidNow = () => { try { return (window.location.hash.replace(/^#\/?/, '').split('/')[0]) || ''; } catch { return ''; } };
const isJHS = (gid: string) => /^g[789]$/.test(gid || '');
const isEmojiPic = (p: string) => !!p && p[0] !== '#' && !/^[A-Za-z0-9¥\u3040-\u30ff\u4e00-\u9fff]/.test(p);

export type Info = { key: string; chunks: string[] | null; amb: boolean; phones: string[]; vowels: { v: string; s: number }[]; n: number; strong: number; first: string; sv: string; svNext: string };
const cache: Record<string, Info | null> = {};
export function info(word: string): Info | null {
  const key = (word || '').toLowerCase();
  if (key in cache) return cache[key];
  let out: Info | null = null;
  const raw = /^[a-z]{2,}$/.test(key) ? PHON[key] : undefined;
  if (raw) {
    const [syl, ph] = raw.split('|');
    const phones = ph.split(' ');
    const vowels: { v: string; s: number }[] = []; let strong = -1, prim = 0, sv = '', svNext = '';
    phones.forEach((p, i) => { const m = p.match(/^(.*?)([012])$/); if (m) { if (m[2] === '1') { prim++; if (strong < 0) { strong = vowels.length; sv = m[1]; svNext = (phones[i + 1] || '').replace(/[012]$/, ''); } } vowels.push({ v: m[1], s: +m[2] }); } });
    const amb = syl === '?';
    let chunks: string[] | null = null;
    if (syl && !amb) { const parts = syl.split('.'); if (parts.join('') === key && parts.length === vowels.length) { let k = 0; chunks = parts.map(p => { const c = word.slice(k, k + p.length); k += p.length; return c; }); } }
    out = { key, chunks, amb, phones: phones.map(p => p.replace(/[012]$/, '')), vowels, n: vowels.length, strong: prim === 1 ? strong : -1, first: (phones[0] || '').replace(/[012]$/, ''), sv, svNext };
  }
  cache[key] = out; return out;
}
/** Items from the pool that have pronunciation data, one per word and one per picture. */
function withInfo(pool: Item[], test: (f: Info, it: Item) => boolean): { it: Item; f: Info }[] {
  const seenW = new Set<string>(); const seenP = new Set<string>(); const out: { it: Item; f: Info }[] = [];
  for (const it of pool) {
    const f = info(it.w); if (!f || !test(f, it)) continue;
    const k = f.key; if (seenW.has(k) || (isEmojiPic(it.p) && seenP.has(it.p))) continue;
    seenW.add(k); seenP.add(it.p); out.push({ it, f });
  }
  return out;
}
function speakSeq(parts: string[], rate = 0.8, gap = 0) {
  try {
    const s = window.speechSynthesis; if (!s) return; s.cancel();
    const vs = s.getVoices(); const v = vs.find(x => /^en[-_]US/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang));
    parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = 'en-US'; u.rate = rate; if (v) u.voice = v; if (gap && i) { const pause = new SpeechSynthesisUtterance(' '); pause.volume = 0; s.speak(pause); } s.speak(u); });
  } catch { /* ignore */ }
}
function burst() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'sg-burst';
    const em = ['⭐', '✨', '🎵', '💫', '🌟'];
    for (let i = 0; i < 16; i++) { const s = document.createElement('span'); s.textContent = em[i % em.length]; s.style.setProperty('--dx', (Math.random() * 2 - 1) * 240 + 'px'); s.style.setProperty('--dy', -(Math.random() * 240 + 60) + 'px'); box.appendChild(s); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 1200);
  } catch { /* ignore */ }
}
function useKeys(handler: (e: KeyboardEvent) => void, deps: any[]) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; handler(e); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
function Word({ it, big = false, hideWord = false, loud = null }: { it: Item; big?: boolean; hideWord?: boolean; loud?: { chunks: string[]; strong: number } | null }) {
  const emoji = isEmojiPic(it.p);
  return (
    <div className={'sd-word' + (big ? ' big' : '')}>
      {emoji && <VocabularyEmoji word={it.w} p={it.p} className="sd-pic" />}
      {!hideWord && (loud
        ? <span className="sd-w">{loud.chunks.map((c, k) => <span key={k}>{k > 0 && <span className="sd-dot" aria-hidden="true">·</span>}{k === loud.strong ? <mark className="sd-loud">{c}</mark> : c}</span>)}</span>
        : <span className="sd-w">{it.w}</span>)}
      {!emoji && it.p && it.p[0] !== '#' && <span className="sd-ja" lang="ja">{it.p}</span>}
    </div>
  );
}
function ToolLink({ k, hash = '' }: { k: 'garden' | 'forge' | 'scope'; hash?: string }) {
  const t = TOOL_LINKS[k];
  return <a className="sd-tool" href={t.url + hash} target="_blank" rel="noopener noreferrer">{t.emoji} Learn more in {t.name} ↗</a>;
}
function Head({ r, rounds, score, children }: { r: number; rounds: number; score: number; children?: any }) {
  return <div className="u-stats"><span>Round {Math.min(r + 1, rounds)} / {rounds}</span><span>⭐ {score}</span>{children}</div>;
}
function NextBtn({ last, onClick }: { last: boolean; onClick: () => void }) {
  useKeys(e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }, [onClick]);
  return <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={onClick}>{last ? 'See my score ➜' : 'Next ➜'}</button></div>;
}

/* =====================================================================
   1. 🌸 Vowel Garden (The Sound Garden)
   ===================================================================== */
export const VOWELS: Record<string, { key: string; pic: string; color: string; tip: string; ja: string }> = {
  'iː': { key: 'sheep', pic: '🐑', color: '#e7ac5f', tip: 'Long and smiley: “eeee”.', ja: '「いー」と長く、にっこり口で。' },
  'ɪ': { key: 'ship', pic: '🚢', color: '#e7ac5f', tip: 'Short and relaxed, between い and え.', ja: 'みじかく、「い」と「え」の間。' },
  'e': { key: 'bed', pic: '🛏️', color: '#93b26a', tip: 'Almost the same as Japanese え.', ja: '日本語の「え」とほぼ同じ。' },
  'æ': { key: 'cat', pic: '🐱', color: '#d67243', tip: 'Open wide and smile: between あ and え.', ja: '「あ」と「え」の間。口を大きく横に。' },
  'ʌ': { key: 'cup', pic: '🥤', color: '#e7ac5f', tip: 'A short, quick “a” in the middle of the mouth.', ja: 'みじかく軽い「あ」。' },
  'ɑː': { key: 'car', pic: '🚗', color: '#e7ac5f', tip: 'Big, open “aah”, far back in the mouth.', ja: '口を大きく開けて、おくの方で「あー」。' },
  'ɔː': { key: 'ball', pic: '⚽', color: '#e7ac5f', tip: 'Round lips and a long “aw”.', ja: 'くちびるを丸めて、長く「おー」。' },
  'ʊ': { key: 'book', pic: '📖', color: '#e7ac5f', tip: 'A short, soft “u” with lips a little round.', ja: 'みじかく、軽く丸めた「う」。' },
  'uː': { key: 'moon', pic: '🌙', color: '#e7ac5f', tip: 'Push your lips forward: a long “oo”.', ja: 'くちびるを前に出して、長く「うー」。' },
  'ɜː': { key: 'bird', pic: '🐦', color: '#d67243', tip: 'The middle of the mouth, long “er”, tongue curled a little.', ja: '口のまん中で長く。舌を少し丸める。' },
  'eɪ': { key: 'cake', pic: '🎂', color: '#74a3d9', tip: 'A slide: え → い.', ja: '「え」から「い」へすべる。' },
  'aɪ': { key: 'bike', pic: '🚲', color: '#74a3d9', tip: 'A slide: あ → い.', ja: '「あ」から「い」へすべる。' },
  'oʊ': { key: 'boat', pic: '⛵', color: '#74a3d9', tip: 'A slide: お → う.', ja: '「お」から「う」へすべる。' },
  'aʊ': { key: 'cow', pic: '🐄', color: '#74a3d9', tip: 'A slide: あ → う.', ja: '「あ」から「う」へすべる。' },
  'ɔɪ': { key: 'boy', pic: '👦', color: '#74a3d9', tip: 'A slide: お → い.', ja: '「お」から「い」へすべる。' },
};
const NEAR: Record<string, string[]> = { 'iː': ['ɪ', 'eɪ'], 'ɪ': ['iː', 'e'], 'e': ['æ', 'eɪ', 'ɪ'], 'æ': ['ʌ', 'e', 'ɑː'], 'ʌ': ['æ', 'ɑː'], 'ɑː': ['ʌ', 'æ', 'ɜː'], 'ɔː': ['oʊ', 'ɑː'], 'ʊ': ['uː'], 'uː': ['ʊ'], 'ɜː': ['ɑː', 'ʌ'], 'eɪ': ['e', 'aɪ'], 'aɪ': ['eɪ', 'ɔɪ'], 'oʊ': ['ɔː', 'aʊ'], 'aʊ': ['oʊ', 'aɪ'], 'ɔɪ': ['aɪ', 'oʊ'] };
function vowelOk(f: Info) { return f.strong >= 0 && !!VOWELS[f.sv] && ((f.svNext !== 'R' && f.svNext !== 'r') || ['ɑː', 'ɔː', 'ɜː'].includes(f.sv)) && f.n <= 4; }
function Flower({ color, size = 64 }: { color: string; size?: number }) {
  const petals = Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx="22" cy="8.5" rx="5.4" ry="9.2" fill={color} transform={`rotate(${i * 60} 22 22)`} />);
  return <svg className="sd-flower" width={size} height={size} viewBox="0 0 44 44" aria-hidden="true"><g className="sd-petals" opacity="0.95">{petals}</g><circle cx="22" cy="22" r="8.2" fill="#1a120a" /><circle cx="22" cy="22" r="8.2" fill={color} opacity="0.3" /></svg>;
}
export function VowelGarden({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 8;
  const items = useMemo(() => withInfo(ctx.pool, f => vowelOk(f)), [ctx]);
  const order = useMemo(() => { const s = shuffle(items); const out = []; while (out.length < ROUNDS && s.length) out.push(...s.slice(0, ROUNDS - out.length)); return out; }, [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true); const [showWord, setShowWord] = useState(true);
  const cur = order[r];
  const opts = useMemo(() => {
    if (!cur) return [];
    /* a word with 2+ vowel sounds (ruler = /uː/ + /ə/): the answer is the LOUD (stressed) one, and no flower may show another vowel of the same word */
    const right = cur.f.sv; const inWord = new Set(cur.f.vowels.map(x => x.v)); const fine = (v: string) => v !== right && !inWord.has(v);
    const near = shuffle((NEAR[right] || []).filter(v => VOWELS[v] && fine(v)));
    const rest = shuffle(Object.keys(VOWELS).filter(v => fine(v) && !near.includes(v)));
    return shuffle([right, ...[...near.slice(0, 2), ...rest].slice(0, 3)]);
  }, [cur]);
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  useKeys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= opts.length) pick(k - 1); }, [opts, done, marks]);
  const pick = (i: number) => {
    if (done || !cur) return; const v = opts[i];
    if (v === cur.f.sv) { setMarks({ ...marks, [i]: 'good' }); sfx.good(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); setDone(true); speakSeq([cur.it.w, VOWELS[v].key], 0.8); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); say(VOWELS[v].key, 0.8); }
  };
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  if (!cur) return <p className="u-msg">This unit needs more single words with clear vowels.</p>;
  const V = VOWELS[cur.f.sv];
  const multi = cur.f.n > 1; const loudChunk = multi && cur.f.chunks ? cur.f.chunks[cur.f.strong] : ''; const seen = showWord || done;
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score}><label className="u-sel"><input type="checkbox" checked={showWord} onChange={e => setShowWord(e.target.checked)} /> Show word</label></Head>
      <div className="sd-stage"><Word it={cur.it} big hideWord={!showWord && !done} loud={multi && cur.f.chunks ? { chunks: cur.f.chunks, strong: cur.f.strong } : null} /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Which flower has the same vowel sound? <span lang="ja" className="sd-jaq">同じ母音（ぼいん）の花はどれ？</span></p>
      {multi && <p className="u-center u-small sd-loudnote">👂 This word has {cur.f.n} vowel sounds. Choose the <b>LOUD</b> one{loudChunk && seen ? <> (the loud part: <mark className="sd-loud">{loudChunk}</mark>)</> : null}. <span lang="ja">いちばん強く読む母音を選んでね。</span></p>}
      <div className="sd-garden">
        {opts.map((v, i) => (
          <button key={v} className={'sd-bloom ' + (marks[i] || '')} onClick={() => pick(i)} aria-label={'Same vowel as ' + VOWELS[v].key}>
            <span className="sg-n" aria-hidden="true">{i + 1}</span>
            <Flower color={VOWELS[v].color} />
            <span className="sd-key"><span aria-hidden="true">{VOWELS[v].pic}</span> {VOWELS[v].key}</span>
            {done && <span className="sd-ipa">/{v}/</span>}
          </button>
        ))}
      </div>
      {done && <div className="sd-explain">{multi && loudChunk ? <>The loud part of <b>{cur.it.w}</b> (<b>{loudChunk}</b>) and <b>{V.key}</b> {V.pic} share the <b>/{cur.f.sv}/</b> sound.</> : <><b>{cur.it.w}</b> and <b>{V.key}</b> {V.pic} share the <b>/{cur.f.sv}/</b> sound.</>} {V.tip}<br /><span lang="ja">{V.ja}</span>{VMAP[cur.f.sv] && <p className="sd-tip">👅 {VMAP[cur.f.sv].focus}</p>}<div className="u-row"><button className="u-btn" onClick={() => speakSeq([cur.it.w, V.key, cur.it.w], 0.75)}>🔊 Say both</button><ToolLink k="garden" /></div></div>}
      {done && <VowelStory v={cur.f.sv} word={cur.it.w} />}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* =====================================================================
   2. 🐑 Ship or Sheep? (minimal pairs)
   ===================================================================== */
const PAIR_TIPS: Record<string, string> = {
  'l / r': 'L: the tongue touches the bumpy ridge. R: the tongue floats and touches nothing. (L は舌がつく、R はつかない)',
  'b / v': 'B: lips pop. V: top teeth on your bottom lip and buzz. (V は上の歯を下くちびるに)',
  'f / v': 'F has no buzz, V buzzes. Both use teeth on the lip. (のどに手を当ててみよう)',
  's / th': 'S: a snake hiss. TH: a little tongue between your teeth. (TH は舌を歯の間に)',
  'z / th': 'Z: a bee buzz. TH: tongue between your teeth, with buzz.',
  's / sh': 'S: a snake hiss. SH: round your lips: “shhh”. (SH はシーッの口)',
  'f / h': 'F: teeth on the lip. H: just breathe out from your throat. (ふ ではなく F は歯を使う)',
  'p / f': 'P: lips pop. F: teeth on your lip and blow.',
  'long ee / short i': 'Sheep: long and smiley “ee”. Ship: short and relaxed. (長い「いー」とみじかい「い」)',
  'a (cat) / u (cup)': 'Cat: open wide and smile. Cup: short and quick. (cat は口を横に大きく)',
  'a (car) / u (cup)': 'Car: big, long “aah”. Cup: short and quick.',
  'u (book) / oo (moon)': 'Book: short, soft “u”. Moon: lips forward, long “oo”.',
  'ir (bird) / ar (car)': 'Bird: middle of the mouth, tongue curled. Car: mouth wide open.',
  'ar (car) / ir (bird)': 'Car: mouth wide open. Bird: middle of the mouth, tongue curled.',
  'aw (ball) / ir (bird)': 'Walk: round lips, tongue back. Work: lips relaxed, tongue in the middle. (walk はくちびるを丸く、work は丸めない)',
  'e (bed) / a (cat)': 'Bed: like え. Cat: open wider, between あ and え.',
  'o (boat) / aw (ball)': 'Boat: slide お → う. Ball: round lips, one long “aw”.',
};
type PairCard = { w: string; p: string; j: string };
type PairRound = { a: PairCard; b: PairCard; lab: string; unit: string };
/** 10 Nov 2026: every pair word gets a picture or its Japanese meaning (PAIR_PIC), never the 👂 ear.
    The unit's own picture / Japanese are only used when PAIR_PIC has nothing (it always should: pairPics.test.ts). */
function pairCard(w: string, it?: Item, key?: string): PairCard {
  const c = PAIR_PIC[w.toLowerCase()] || (key ? PAIR_PIC[key] : undefined);
  if (c) return { w, p: c[0], j: c[1] };
  return { w, p: it && isEmojiPic(it.p) ? it.p : '', j: (it && it.j) || '' };
}
export function pairRounds(ctx: GameCtx, max = 8): PairRound[] {
  const out: PairRound[] = []; const used = new Set<string>();
  const items = withInfo(ctx.pool, () => true);
  for (const { it, f } of shuffle(items)) {
    const ps = PAIRS[f.key]; if (!ps || !ps.length) continue;
    const [w, lab] = rand(ps).split(':');
    const k = [f.key, w].sort().join('|'); if (used.has(k)) continue; used.add(k);
    out.push({ a: pairCard(it.w, it, f.key), b: pairCard(w), lab, unit: it.w });
    if (out.length >= max) break;
  }
  for (const [a, , b, , lab] of shuffle(PAIR_BANK)) {
    if (out.length >= max) break;
    const k = [a, b].sort().join('|'); if (used.has(k)) continue; used.add(k);
    out.push({ a: pairCard(a), b: pairCard(b), lab, unit: '' });
  }
  return out.map(x => Math.random() < 0.5 ? x : { ...x, a: x.b, b: x.a });
}
export function ShipSheep({ ctx }: { ctx: GameCtx }) {
  const rounds = useMemo(() => pairRounds(ctx, 8), [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [pickd, setPickd] = useState<number | null>(null); const [first, setFirst] = useState(true);
  const cur = rounds[r]; const target = useMemo(() => Math.random() < 0.5 ? 0 : 1, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const cards = cur ? [cur.a, cur.b] : [];
  const play = (rate = 0.8) => cur && say(cards[target].w, rate);
  useEffect(() => { const t = setTimeout(() => play(), 400); return () => clearTimeout(t); }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useKeys(e => { if (e.key === '1' || e.key === 'ArrowLeft') tap(0); if (e.key === '2' || e.key === 'ArrowRight') tap(1); }, [r, pickd]);
  if (!cur) return <p className="u-msg">No pairs found.</p>;
  function tap(i: number) {
    if (pickd !== null && cards[pickd] && pickd === target) return;
    setPickd(i);
    const ok = i === target; ctx.record(cur.unit || cards[target].w, ok && first);
    if (ok) { sfx.good(); burst(); if (first) setScore(s => s + 1); speakSeq([cards[0].w, cards[1].w], 0.75); } else { setFirst(false); sfx.bad(); }
  }
  const solved = pickd === target;
  const next = () => { if (r + 1 >= rounds.length) ctx.finish(score, rounds.length); else { setR(r + 1); setPickd(null); setFirst(true); } };
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={rounds.length} score={score}><span className="sd-chip">{cur.lab}</span></Head>
      <p className="u-center u-q">Which one do you hear? <span lang="ja" className="sd-jaq">どっちが聞こえた？</span></p>
      <div className="sd-pair">
        {cards.map((c, i) => (
          <button key={i} className={'sd-paircard' + (pickd === i ? (i === target ? ' good' : ' bad') : '') + (solved && i !== target ? ' dim' : '')} onClick={() => tap(i)}>
            <span className="sg-n" aria-hidden="true">{i + 1}</span>
            {PAIR_ART[c.w.toLowerCase()] ? <img className="sd-pic sd-art" src={`/vocab/${PAIR_ART[c.w.toLowerCase()]}.svg`} alt={c.j || c.w} draggable={false} /> : c.p ? <VocabularyEmoji word={c.w} p={c.p} className="sd-pic" /> : <span className="sd-pic sd-jabig" lang="ja">{c.j || c.w}</span>}<span className="sd-w">{c.w}</span>
            {c.p && c.j && <span className="sd-ja sd-pairja" lang="ja">{c.j}</span>}
          </button>
        ))}
      </div>
      <div className="u-row"><button className="u-btn" onClick={() => play(0.8)}>🔊 Again</button><button className="u-btn" onClick={() => play(0.5)}>🐢 Slow</button>{solved && <button className="u-btn" onClick={() => speakSeq([cards[0].w, cards[1].w, cards[0].w, cards[1].w], 0.7)}>🔁 Hear both</button>}</div>
      {solved && <div className="sd-explain">{PAIR_TIPS[cur.lab] || 'Only one sound is different. Can you hear it?'}<br /><b>Your turn:</b> say both words to a partner. Can they tell which one you said? <span lang="ja">ペアに言ってみよう！</span><div className="u-row">{(() => { const d = diffPhones(cards[0].w, cards[1].w); const [pa, pb] = d ? d.map(x => ARPA[x] || x) : ['', ''];
        /* 11 Nov 2026: every pair opens The Sound Garden on exactly this contrast (#pair=æ,ʌ or #pair=s,θ — the Garden
           now has a Consonant Lab too), and The Sound Forge sits next to it: Garden first, Forge second, every grade. */
        const pairHash = pa && pb ? '#pair=' + encodeURIComponent(pa + ',' + pb) : '';
        return <><ToolLink k="garden" hash={pairHash} /><ToolLink k="forge" /></>; })()}</div></div>}
      {solved && <PairCompare a={cards[0].w} b={cards[1].w} />}
      {solved && <NextBtn last={r + 1 >= rounds.length} onClick={next} />}
    </div>
  );
}

/* After Ship or Sheep: find the one sound that differs and show it (tongue morph for vowels, breeze lanes for consonants). */
const CONS_STORY: Record<string, string> = {
  'b|v': 'B is a lip door that slams: POP! V is a bite: top teeth on the bottom lip, and buzzing air squeezes out. (B は口をとじてポン、V は歯をくちびるに)',
  'f|p': 'P is a lip door that slams, then pops. F: top teeth rest on the bottom lip and the air streams out. (P はポン、F は歯をくちびるに)',
  's|θ': 'S is a snake: the air hisses through a tiny gap behind the teeth. TH is a shy peek: the tongue tip shows between the teeth and the air slides by softly. (TH は舌を歯の間に)',
  's|ʃ': 'Snake vs. Giant: the snake hisses through a pin-hole (s, smile). The hushing giant uses a wider gap and round lips (sh). (SH は口を丸く「シーッ」)',
  'l|r': 'L is a stone in the river: the tongue tip touches, and the air flows around the sides. R is a floating leaf: nothing touches. (L は舌がつく、R はつかない)',
  'f|h': 'F: the teeth on your lip squeeze the air. H: nothing squeezes, it is just a breath from the throat. (ふ ではなく F は歯を使う)',
  'f|v': 'F and V use the same teeth-on-lip. F has no buzz, V buzzes. (のどに手を当ててみよう)',
  'z|ð': 'Z: a bee buzz through a tiny gap. TH: tongue peeks between the teeth, with buzz.',
};
function diffPhones(a: string, b: string): [string, string] | null {
  const A = info(a), B = info(b); if (!A || !B) return null;
  for (let i = 0; i < Math.max(A.phones.length, B.phones.length); i++) if (A.phones[i] !== B.phones[i]) return [A.phones[i] || '', B.phones[i] || ''];
  return null;
}
/** One vowel, both halves: 🌸 the Garden panel, then 🔥 the open road in the Forge. */
function VowelStory({ v, word }: { v: string; word: string }) {
  return <SoundStory garden={<GardenBlock sub="the tongue and the lips"><VowelPanel v={v} V={VOWELS} word={word} /></GardenBlock>} forge={<VowelForge items={[{ ipa: v, word }]} />} />;
}
/** One consonant, both halves: 🌸 where in the mouth, then 🔥 what the air does. */
function ConsonantStory({ ipa, word }: { ipa: string; word: string }) {
  const l = laneFor(ipa, word); if (!l) return null;
  const c = catOf(ipa); const items = consItems([[ipa, word]]);
  return (
    <SoundStory
      garden={items.length ? <ConsonantGarden items={items} /> : <GardenBlock><p className="sd-vtext">Feel where your tongue and lips are for this sound. <span lang="ja">舌とくちびるの場所を感じよう。</span></p></GardenBlock>}
      forge={<ConsonantForge lanes={[l]} cats={c ? [{ c, p: ipa, w: word }] : []} sym={`/${ipa}/`} title={word} />}
    />
  );
}
/** Build the 🌸 Garden half of a consonant from the CATS table. */
function consItems(list: [string, string][]) {
  /* sounds the game tables do not list (ŋ, ʒ …) still get the animation, from PLACE_OF */
  return list.map(([ipa, word]) => { const c = catOf(ipa); return c ? { ipa, word, place: c.place, label: c.label, ja: c.ja } : PLACE_OF[ipa] ? { ipa, word, place: PLACE_OF[ipa], label: '', ja: '' } : null; }).filter(Boolean) as any[];
}
/** 🔥 the Forge half of one or two consonants: the air road, the mouths, the story, and the toys. */
function ConsonantForge({ lanes, cats, story = '', title = '', sym = '' }: { lanes: any[]; cats: any[]; story?: string; title?: string; sym?: string }) {
  const [la, lb] = lanes;
  /* same roadblock, only the throat differs (s↔z, f↔v, p↔b): the buzz switch tells the whole story */
  const voicePair = !!lb && la.mode === lb.mode && la.buzz !== lb.buzz;
  const off = voicePair ? (la.buzz ? lb : la) : null, on = voicePair ? (la.buzz ? la : lb) : null;
  const gappy = lanes.some(l => l.mode === 'fric' || l.mode === 'fricw' || l.mode === 'stop');
  return (
    <ForgeBlock sub={voicePair ? 'same road, different throat' : ''}>
      <Zoomable title={title || sym}>
        <div className="sd-vpanel">
          {sym && <div className="sd-vhead"><span className="sd-vsym">{sym}</span><span>Watch the air! <span lang="ja">息の流れを見よう！</span></span></div>}
          <BreezeLanes lanes={lanes} showKey={false} />
          {cats.length > 0 && <div className="sd-cmouths">{cats.map(({ c, p, w }: any) => <div key={w} className="sd-cmouth"><MouthSVG cat={c} voiced={c.voiced ? samePh(c.voiced, p) : true} /><span><b>{w}</b> /{p}/: {c.emoji} {c.label}</span></div>)}</div>}
          {story && <p className="sd-vtext">{story}</p>}
        </div>
      </Zoomable>
      <LaneKey show={keyPartsFor(lanes)} />
      {voicePair && <BuzzSwitch ipa={off.ipa} word={off.word} pair={on.ipa} pairWord={on.word} />}
      {gappy && <GapSlider />}
      <FeelItBox />
    </ForgeBlock>
  );
}
function PairCompare({ a, b }: { a: string; b: string }) {
  const d = diffPhones(a, b); if (!d) return null;
  const [pa, pb] = d.map(x => ARPA[x] || x);
  /* 11 Nov 2026: every grade now gets BOTH halves — Garden first, Forge below.
     Before, a vowel pair showed only the Garden and a consonant pair only the Forge. */
  if ((VOWELS[pa] || GLIDE[pa]) && (VOWELS[pb] || GLIDE[pb])) return (
    <SoundStory
      garden={<GardenBlock sub="the tongue and the lips"><VowelCompare a={pa} b={pb} wa={a} wb={b} V={VOWELS} /></GardenBlock>}
      forge={<VowelForge items={[{ ipa: pa, word: a }, { ipa: pb, word: b }]} />}
    />
  );
  const la = laneFor(pa, a), lb = laneFor(pb, b); if (!la || !lb) return null;
  const ca = catOf(pa), cb = catOf(pb); const story = CONS_STORY[[pa, pb].sort().join('|')];
  const items = consItems([[pa, a], [pb, b]]);
  const cats = [ca && { c: ca, p: pa, w: a }, cb && { c: cb, p: pb, w: b }].filter(Boolean) as any[];
  return (
    <SoundStory
      garden={items.length === 2 ? <ConsonantGarden items={items} /> : <GardenBlock><p className="sd-vtext">Both sounds live in the same mouth you use for every vowel — look at where your tongue and lips are right now. <span lang="ja">同じ口の中だよ。</span></p></GardenBlock>}
      forge={<ConsonantForge lanes={[la, lb]} cats={cats} story={story} title={`${a} / ${b}`} sym={`/${pa}/ ↔ /${pb}/`} />}
    />
  );
}

/* =====================================================================
   3. 👄 Mouth Detective (The Sound Forge)
   ===================================================================== */
type Cat = { id: string; label: string; ja: string; emoji: string; ph: string[]; place: string; manner: string; letters: string[]; voiced?: string[]; tip?: string };
const PLACE: Record<string, { x: number; y: number }> = { bilabial: { x: 58, y: 124 }, labiodental: { x: 74, y: 116 }, dental: { x: 88, y: 110 }, alveolar: { x: 106, y: 101 }, postalveolar: { x: 124, y: 97 }, palatal: { x: 150, y: 91 }, velar: { x: 190, y: 101 }, glottal: { x: 216, y: 150 } };
export const CATS: Cat[] = [
  { id: 'pop', label: 'Lips pop', ja: 'くちびるをとじて、ポン！', emoji: '💋', ph: ['P', 'B'], place: 'bilabial', manner: 'stop', letters: ['p', 'b'], voiced: ['B'] },
  { id: 'hum', label: 'Lips hum', ja: 'くちびるをとじて、鼻から「ん」', emoji: '🤐', ph: ['M'], place: 'bilabial', manner: 'nasal', letters: ['m'] },
  { id: 'bite', label: 'Teeth on lip', ja: '上の歯を下くちびるに', emoji: '🐰', ph: ['F', 'V'], place: 'labiodental', manner: 'fricative', letters: ['f', 'v', 'ph'], voiced: ['V'], tip: 'Japanese ふ uses both lips. For English F and V, put your top teeth on your bottom lip.' },
  { id: 'tongue', label: 'Tongue between teeth', ja: '舌を歯の間に', emoji: '👅', ph: ['TH', 'DH'], place: 'dental', manner: 'fricative', letters: ['th'], voiced: ['DH'], tip: 'Japanese has no TH. Show a little tongue between your teeth.' },
  { id: 'tap', label: 'Tongue taps', ja: '舌先で歯ぐきをトン', emoji: '👆', ph: ['T', 'D'], place: 'alveolar', manner: 'stop', letters: ['t', 'd'], voiced: ['D'] },
  { id: 'hiss', label: 'Snake hiss', ja: 'ヘビの「スー」', emoji: '🐍', ph: ['S', 'Z'], place: 'alveolar', manner: 'fricative', letters: ['s', 'z', 'c', 'x', 'ps'], voiced: ['Z'] },
  { id: 'nose', label: 'Tongue up, hum', ja: '舌を上につけて、鼻から', emoji: '👃', ph: ['N'], place: 'alveolar', manner: 'nasal', letters: ['n', 'kn', 'gn'] },
  { id: 'shh', label: 'Shh!', ja: '「シーッ」の口', emoji: '🤫', ph: ['SH', 'ZH', 'CH', 'JH'], place: 'postalveolar', manner: 'fricative', letters: ['sh', 'ch', 'j', 'g', 's', 't'], voiced: ['ZH', 'JH'] },
  { id: 'back', label: 'Back of tongue pops', ja: '舌のおくで、クッ', emoji: '🐸', ph: ['K', 'G'], place: 'velar', manner: 'stop', letters: ['k', 'c', 'q', 'g', 'ch'], voiced: ['G'] },
  { id: 'l', label: 'Tongue touches (L)', ja: '舌先を上につける', emoji: '🍭', ph: ['L'], place: 'alveolar', manner: 'approximant', letters: ['l'], tip: 'For L, the tongue tip touches the ridge behind your top teeth.' },
  { id: 'r', label: 'Tongue floats (R)', ja: '舌はどこにもつけない', emoji: '🌀', ph: ['R'], place: 'postalveolar', manner: 'approximant', letters: ['r', 'wr'], tip: 'For R, the tongue touches nothing. That is the big difference from L.' },
  { id: 'w', label: 'Round lips (W)', ja: 'くちびるを丸めて「ウ」', emoji: '😗', ph: ['W'], place: 'bilabial', manner: 'approximant', letters: ['w', 'wh'] },
  { id: 'y', label: 'Y glide', ja: '「イ」からすべる', emoji: '🙂', ph: ['Y'], place: 'palatal', manner: 'approximant', letters: ['y', 'u', 'eu'] },
  { id: 'h', label: 'Breathe out (H)', ja: 'のどから息「ハー」', emoji: '🌬️', ph: ['HH'], place: 'glottal', manner: 'fricative', letters: ['h', 'wh'] },
];
const NEARC: Record<string, string[]> = { pop: ['bite', 'hum'], bite: ['pop', 'h'], tongue: ['hiss', 'tap'], hiss: ['tongue', 'shh'], shh: ['hiss'], l: ['r'], r: ['l', 'w'], h: ['bite'], tap: ['tongue', 'l'], back: ['tap'], hum: ['nose', 'pop'], nose: ['hum', 'l'], w: ['r'], y: ['shh'] };
const ARPA: Record<string, string> = { P: 'p', B: 'b', M: 'm', F: 'f', V: 'v', TH: 'θ', DH: 'ð', T: 't', D: 'd', S: 's', Z: 'z', N: 'n', SH: 'ʃ', ZH: 'ʒ', CH: 'tʃ', JH: 'dʒ', K: 'k', G: 'g', L: 'l', R: 'r', W: 'w', Y: 'j', HH: 'h' };
const samePh = (list: string[] | undefined, ph: string) => !!list && list.some(x => x === ph || ARPA[x] === ph);
const catOf = (ph: string) => CATS.find(c => samePh(c.ph, ph));
function MouthSVG({ cat, voiced, labels = true }: { cat: Cat; voiced: boolean; labels?: boolean }) {
  const p = PLACE[cat.place]; const a = voiced ? '#e7ac5f' : '#74a3d9'; const m = cat.manner;
  const fx = m === 'stop' ? <circle className="sd-fxburst" cx={p.x} cy={p.y} r="9" fill="none" stroke={a} strokeWidth="2.5" />
    : m === 'fricative' ? <g>{[0, 1, 2].map(k => <path key={k} className="sd-fxhiss" style={{ animationDelay: k * 0.15 + 's' }} d={`M${p.x - 4} ${p.y - 6 + k * 6} q6 -3 12 0 q6 3 12 0`} fill="none" stroke={a} strokeWidth="2" strokeLinecap="round" />)}</g>
      : m === 'nasal' ? <g><path d={`M${p.x} ${p.y} C ${p.x - 20} ${p.y - 30}, 70 70, 50 60`} fill="none" stroke={a} strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />{[0, 1, 2].map(k => <circle key={k} className="sd-fxnose" style={{ animationDelay: k * 0.4 + 's' }} cx={60 - k * 3} cy={75 - k * 4} r="3.2" fill={a} />)}</g>
        : <g>{[0, 1].map(k => <circle key={k} className="sd-fxglide" cx={p.x - k * 8} cy={p.y + k * 3} r="3.4" fill={a} />)}</g>;
  return (
    <svg viewBox="0 0 300 230" className={'sd-mouth' + (voiced ? ' voiced' : '')} role="img" aria-label={cat.label}>
      <path d="M40 60 C40 30 95 22 160 26 C232 30 285 60 285 120 C285 168 258 196 214 206 L206 224 L150 216 C92 210 34 180 34 120 C34 96 36 78 40 60 Z" fill="#20180e" stroke="#4a3c28" strokeWidth="1.4" />
      <path d="M60 70 C110 52 170 54 210 74" fill="none" stroke="#3a2f1f" strokeWidth="1.2" strokeDasharray="2 4" />
      <circle cx="50" cy="66" r="3.5" fill="#12100a" stroke="#4a3c28" strokeWidth="1" />
      <path d="M64 128 Q140 78 216 116" fill="none" stroke="#5a4a30" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="120" cy="168" rx="66" ry="26" fill="#6f9048" opacity="0.35" />
      <path d="M60 172 Q120 150 190 168" fill="none" stroke="#93b26a" strokeWidth="2" opacity="0.55" />
      <path d="M40 118 q-8 6 0 14" fill="none" stroke="#c88a72" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 150 q-8 -4 0 -10" fill="none" stroke="#c88a72" strokeWidth="6" strokeLinecap="round" />
      <rect x="66" y="120" width="5" height="8" rx="1.5" fill="#efe6d2" /><rect x="66" y="146" width="5" height="8" rx="1.5" fill="#efe6d2" />
      <circle className="sd-glow" cx={p.x} cy={p.y} r="11" fill={a} opacity="0.85" /><circle cx={p.x} cy={p.y} r="4" fill="#fff" opacity="0.9" />
      {fx}
      <g transform="translate(226,140)">{[0, 6, 12, 18].map(x => <rect key={x} className="sd-buzzbar" x={x} y="0" width="3.4" height="20" rx="1.5" fill={a} opacity={voiced ? 1 : 0.35} />)}</g>
      {labels && <g className="sd-lbl"><text x="50" y="52">nose</text><text x="40" y="176">lips</text><text x="150" y="72">roof</text><text x="196" y="86">back</text><text x="226" y="176">throat</text></g>}
    </svg>
  );
}
function mouthOk(f: Info) { return !!catOf(f.first); }
export function MouthDetective({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 8;
  const [mode, setMode] = useState<'where' | 'buzz'>('where');
  const items = useMemo(() => withInfo(ctx.pool, f => mode === 'where' ? mouthOk(f) : !!catOf(f.first)?.voiced), [ctx, mode]);
  const order = useMemo(() => { const s = shuffle(items); const byCat: Record<string, any[]> = {}; s.forEach(x => { const c = catOf(x.f.first).id; (byCat[c] = byCat[c] || []).push(x); }); const out = []; const keys = shuffle(Object.keys(byCat)); let k = 0; while (out.length < Math.min(ROUNDS, s.length)) { const arr = byCat[keys[k % keys.length]]; if (arr.length) out.push(arr.shift()); k++; } return out; }, [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true);
  useEffect(() => { setR(0); setScore(0); setMarks({}); setDone(false); setFirst(true); }, [mode]);
  const cur = order[r]; const cat = cur ? catOf(cur.f.first) : null; const voiced = cur && cat?.voiced ? samePh(cat.voiced, cur.f.first) : true;
  const opts = useMemo(() => {
    if (!cat) return [];
    if (mode === 'buzz') return ['buzz', 'quiet'];
    const near = shuffle((NEARC[cat.id] || [])); const rest = shuffle(CATS.map(c => c.id).filter(id => id !== cat.id && !near.includes(id)));
    return shuffle([cat.id, ...[...near.slice(0, 2), ...rest].slice(0, 3)]);
  }, [cur, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  useKeys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= opts.length) pick(k - 1); }, [opts, done, marks]);
  const modeBar = <div className="u-row sd-modes"><button className={'u-btn' + (mode === 'where' ? ' u-main' : '')} onClick={() => setMode('where')}>👄 Where in the mouth?</button><button className={'u-btn' + (mode === 'buzz' ? ' u-main' : '')} onClick={() => setMode('buzz')}>🐝 Buzz or no buzz?</button></div>;
  const answerIdx = !cat ? -1 : mode === 'buzz' ? (voiced ? 0 : 1) : opts.indexOf(cat.id);
  const pick = (i: number) => {
    if (done || !cur) return;
    if (i === answerIdx) { setMarks({ ...marks, [i]: 'good' }); sfx.good(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); setDone(true); say(cur.it.w, 0.7); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); }
  };
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  if (!cur || !cat) return <div>{modeBar}<p className="u-msg">This unit needs more words for this mode. Try the other mode!</p></div>;
  const lw = cur.f.key; const spelled = cat.letters.find(l => lw.startsWith(l));
  const trick = !spelled || (cat.id === 'shh' && !/^(sh|ch)/.test(lw)) || /^(ph|kn|wr|wh|gn|ps)/.test(lw);
  const letterPart = (lw.match(/^(ph|kn|wr|wh|gn|ps|sh|ch|th)/) || [lw[0]])[0];
  return (
    <div className="sd-wrap">
      {modeBar}
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      {mode === 'where' ? <>
        <p className="u-center u-q">How does your mouth start this word? <span lang="ja" className="sd-jaq">さいしょの音、口はどうなる？</span></p>
        <div className="sd-mouths">
          {opts.map((id, i) => { const c = CATS.find(x => x.id === id); return (
            <button key={id} className={'sd-mcard ' + (marks[i] || '')} onClick={() => pick(i)}>
              <span className="sg-n" aria-hidden="true">{i + 1}</span>
              <MouthSVG cat={c} voiced={id === cat.id ? voiced : true} labels={false} />
              <span className="sd-mlab"><span aria-hidden="true">{c.emoji}</span> {c.label}</span><span className="sd-mja" lang="ja">{c.ja}</span>
            </button>); })}
        </div>
      </> : <>
        <p className="u-center u-q">Hand on your throat ✋ Does the first sound buzz? <span lang="ja" className="sd-jaq">のどに手を当てて！ふるえる？</span></p>
        <div className="sd-pair">
          {['🐝 Buzz!', '🤫 No buzz'].map((t, i) => <button key={i} className={'sd-paircard ' + (marks[i] || '')} onClick={() => pick(i)}><span className="sg-n" aria-hidden="true">{i + 1}</span><span className="sd-w">{t}</span><span className="sd-mja" lang="ja">{i ? 'ふるえない' : 'ふるえる'}</span></button>)}
        </div>
      </>}
      {done && <div className="sd-explain sd-explain-mouth">
        <MouthSVG cat={cat} voiced={voiced} />
        <div><b>{cur.it.w}</b> starts with <b>/{ARPA[cur.f.first] || cur.f.first}/</b>: {cat.emoji} {cat.label}{cat.voiced ? (voiced ? ', with buzz 🐝' : ', no buzz 🤫') : ''}. <span lang="ja">{cat.ja}</span>
          {trick && <p className="sd-trick">🕵️ Spelling trick! Here “{letterPart}” makes the /{ARPA[cur.f.first] || cur.f.first}/ sound.</p>}
          {cat.tip && <p className="sd-tip">💡 {cat.tip}</p>}
          {FORGE_TIPS[ARPA[cur.f.first] || cur.f.first] && <p className="sd-tip">👉 <b>Try it:</b> {FORGE_TIPS[ARPA[cur.f.first] || cur.f.first].t}</p>}
          <ToolLink k="forge" /></div>
      </div>}
      {done && <MouthMotion key={cur.it.w} mode="sound" phones={[cur.f.first]} word={cur.it.w} title="🎬 Slow motion: the first sound" />}
      {done && <ConsonantStory ipa={ARPA[cur.f.first] || cur.f.first} word={cur.it.w} />}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* =====================================================================
   4. 🦘 Stress Hop (StressScope)
   ===================================================================== */
function stressOk(f: Info) { return !!f.chunks && f.n >= 2 && f.n <= 5 && f.strong >= 0; }
export function StressHop({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 8;
  const items = useMemo(() => withInfo(ctx.pool, stressOk), [ctx]);
  const order = useMemo(() => shuffle(items).slice(0, ROUNDS), [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true);
  const cur = order[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.75), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  useKeys(e => { const k = parseInt(e.key, 10); if (cur && k >= 1 && k <= cur.f.n) pick(k - 1); }, [cur, done, marks]);
  const f = cur ? cur.f : null; const ch = f ? f.chunks : [];
  const pick = (i: number) => {
    if (done || !f) return;
    if (i === f.strong) { setMarks({ ...marks, [i]: 'good' }); sfx.boing(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); setDone(true); say(cur.it.w, 0.7); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); }
  };
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  if (!cur || !f) return <p className="u-msg">This unit needs words with 2 or more beats (like “ba-NA-na”).</p>;
  const pattern = f.vowels.map((v, i) => i === f.strong ? 'BIG' : 'small').join(' – ');
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} hideWord /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.75)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Where does the kangaroo jump? Tap the STRONG beat. <span lang="ja" className="sd-jaq">強く読むところはどこ？</span></p>
      <div className={'sd-syls' + (done ? ' done' : '')}>
        {ch.map((c, i) => (
          <button key={i} className={'sd-syl ' + (marks[i] || '') + (done ? (i === f.strong ? ' strong' : f.vowels[i]?.v === 'ə' ? ' schwa' : ' weak') : '')} onClick={() => pick(i)} aria-label={'Beat ' + (i + 1) + ': ' + c}>
            {done && i === f.strong && <span className="sd-roo" aria-hidden="true">🦘</span>}
            <span className="sg-n" aria-hidden="true">{i + 1}</span>{c}
          </button>
        ))}
      </div>
      {done && <div className="sd-explain"><b>{ch.map((c, i) => i === f.strong ? c.toUpperCase() : c).join('·')}</b> — {pattern}. The strong beat is longer, higher and louder. Weak beats get quick and small{f.vowels.some(v => v.v === 'ə') ? ' (the lazy “uh” sound, schwa)' : ''}.
        <div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.7)}>✅ Natural</button><button className="u-btn" onClick={() => speakSeq(ch, 0.9)}>🤖 Flat robot</button></div>
        <span className="u-small">Japanese gives every beat the same size. English doesn’t! <span lang="ja">英語は強弱がはっきり。</span></span>
        <div className="u-row"><ToolLink k="scope" /></div></div>}
      {done && <MouthMotion key={cur.it.w} mode="word" phones={f.phones} vowels={f.vowels} chunks={f.chunks} word={cur.it.w} title="🎬 Slow motion: the whole word" />}
      {done && <StressChart key={'sc' + cur.it.w} word={cur.it.w} chunks={f.chunks} vowels={f.vowels} />}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* =====================================================================
   5. 👏 Clap the Beats (syllable counting)
   ===================================================================== */
function beatOk(f: Info) { return !f.amb && f.n >= 1 && f.n <= 5; }
export function ClapBeats({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 8;
  const items = useMemo(() => withInfo(ctx.pool, beatOk), [ctx]);
  const order = useMemo(() => { const s = shuffle(items); const one = s.filter(x => x.f.n === 1), many = s.filter(x => x.f.n > 1); const out = []; while (out.length < ROUNDS && (one.length || many.length)) { const src = (out.length % 3 === 2 && one.length) || !many.length ? one : many; out.push(src.shift()); } return out; }, [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [taps, setTaps] = useState(0); const [result, setResult] = useState<null | boolean>(null); const [first, setFirst] = useState(true); const [hit, setHit] = useState(false);
  const cur = order[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.75), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  const drum = () => { if (result === true || taps >= 6) return; sfx.kick(); setTaps(t => t + 1); setResult(null); setHit(true); setTimeout(() => setHit(false), 120); };
  const check = () => {
    if (!cur || !taps || result === true) return;
    const ok = taps === cur.f.n; setResult(ok);
    if (ok) { sfx.win(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); if (cur.f.chunks && cur.f.n > 1) speakSeq(cur.f.chunks, 0.7); else say(cur.it.w, 0.6); }
    else { setFirst(false); sfx.bad(); setTimeout(() => setTaps(0), 700); }
  };
  useKeys(e => { if (e.key === ' ' || e.key === 'd') { e.preventDefault(); drum(); } else if (e.key === 'Enter') { e.preventDefault(); if (result === true) next(); else check(); } else if (e.key === 'Backspace') setTaps(0); }, [cur, taps, result, first]);
  if (!cur) return <p className="u-msg">No words with clear beats here.</p>;
  function next() { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setTaps(0); setResult(null); setFirst(true); } }
  const f = cur.f;
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.75)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.45)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">How many beats? Tap the drum once for each beat. <span lang="ja" className="sd-jaq">いくつの音？ たいこをたたこう！</span></p>
      <div className="sd-drumrow">
        <button className={'sd-drum' + (hit ? ' hit' : '')} onClick={drum} aria-label="Drum">🥁</button>
        <div className="sd-dots" aria-live="polite">{Array.from({ length: Math.max(taps, 1) }, (_, i) => <span key={i} className={'sd-dot' + (i < taps ? ' on' : '')}>{i < taps ? '👏' : '·'}</span>)}<span className="sd-count">{taps}</span></div>
      </div>
      {result !== true && <div className="u-row"><button className="u-btn" onClick={() => setTaps(0)} disabled={!taps}>↺ Reset</button><button className="u-btn u-main u-big-btn" onClick={check} disabled={!taps}>Check ✓</button></div>}
      {result === false && <p className="u-center sd-no">Not quite. Listen again and try! <span lang="ja">もう一回！</span></p>}
      {result === true && <div className="sd-explain">
        <div className="sd-claps">{(f.chunks && f.chunks.length === f.n ? f.chunks : Array.from({ length: f.n }, () => '•')).map((c, i) => <span key={i} className={'sd-clap' + (i === f.strong ? ' strong' : '')}><b>{c}</b><i aria-hidden="true">👏</i></span>)}</div>
        <b>{cur.it.w}</b> has <b>{f.n}</b> beat{f.n > 1 ? 's' : ''}.{f.n === 1 && f.phones.length >= 4 ? ' Only ONE beat, even with lots of letters. Don’t add extra vowels like katakana does!' : ''} <span lang="ja">{f.n === 1 ? 'カタカナのように母音を足さないでね。' : '手をたたきながら言ってみよう。'}</span>
        <div className="u-row"><button className="u-btn" onClick={() => (f.chunks && f.n > 1 ? speakSeq(f.chunks, 0.7) : say(cur.it.w, 0.5))}>👏 Clap and say</button><ToolLink k="scope" /></div></div>}
      {result === true && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* =====================================================================
   6. 🔬 Sound Lab (the three tools, inside the app or in a new tab)
   ===================================================================== */
export function SoundLab({ ctx }: { ctx: GameCtx }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => () => stopSpeech(), []);
  useEffect(() => { if (open && ref.current) try { ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* ignore */ } }, [open]);
  const keys = Object.keys(TOOL_LINKS);
  return (
    <div className="sd-wrap">
      <p className="u-center u-q">Explore how English sounds work. <span lang="ja" className="sd-jaq">英語の音を探検しよう！</span></p>
      <div className="sd-labs">
        {keys.map(k => { const t = TOOL_LINKS[k]; return (
          <div key={k} className={'sd-lab' + (open === k ? ' on' : '')}>
            <div className="sd-labemoji" aria-hidden="true">{t.emoji}</div>
            <h3>{t.name}</h3><p>{t.desc}</p>
            <div className="u-row"><button className="u-btn u-main" onClick={() => setOpen(open === k ? null : k)}>{open === k ? '✕ Close' : '▶ Open here'}</button><a className="u-btn" href={t.url} target="_blank" rel="noopener noreferrer">New tab ↗</a></div>
          </div>); })}
      </div>
      {open && <div ref={ref} className="sd-frame"><iframe title={TOOL_LINKS[open].name} src={TOOL_LINKS[open].url} allow="autoplay; microphone" loading="lazy" /><p className="u-small">If it stays blank, use “New tab ↗”.</p></div>}
      <SlowMoPicker ctx={ctx} />
      {!ctx.tv && <p className="u-small u-center">Tip: on the TV, open one here and use it full screen with the class.</p>}
    </div>
  );
}
function SlowMoPicker({ ctx }: { ctx: GameCtx }) {
  const words = useMemo(() => withInfo(ctx.pool, f => f.phones.length > 0).slice(0, 40), [ctx]);
  const [w, setW] = useState<number>(-1);
  if (!words.length) return null;
  const x = words[w];
  return (
    <div className="sd-slowmo">
      <h3 className="u-center">🎬 Mouth in slow motion <span lang="ja" className="u-small">口の動きをスローで見よう</span></h3>
      <div className="la-chips">{words.map((y, i) => <button key={y.it.w} className={'u-chip' + (i === w ? ' on' : '')} onClick={() => setW(i)}>{y.it.w}</button>)}</div>
      {x && <MouthMotion key={x.it.w} mode="word" phones={x.f.phones} vowels={x.f.vowels} chunks={x.f.chunks} word={x.it.w} />}
      {x && <StressChart key={'sc' + x.it.w} word={x.it.w} chunks={x.f.chunks} vowels={x.f.vowels} />}
    </div>
  );
}

/* =====================================================================
   7. 🍡 Mochi Map · 8. 👅 Tongue Shapes · 9. 💨 Pop, Hiss or Hum?
   Built on the 2026-10 updates of the two sites: The Sound Garden (Tongue Studio,
   Breezy’s voice tunnel, the Rooms, Kuu’s Mochi Forge) and The Sound Forge
   (articulation cards: who touches whom, how long, where the air goes).
   ===================================================================== */
const MAPK = Object.keys(VMAP);
const mapOk = (f: Info) => vowelOk(f) && !!VMAP[f.sv];
function LoudNote({ f, seen }: { f: Info; seen: boolean }) {
  if (f.n < 2) return null;
  const c = f.chunks ? f.chunks[f.strong] : '';
  return <p className="u-center u-small sd-loudnote">👂 This word has {f.n} vowel sounds. Use the <b>LOUD</b> one{c && seen ? <> (<mark className="sd-loud">{c}</mark>)</> : null}. <span lang="ja">いちばん強く読む母音で答えよう。</span></p>;
}
function useRounds<T>(items: T[], n = 8) { return useMemo(() => shuffle(items).slice(0, n), [items]); } // eslint-disable-line react-hooks/exhaustive-deps
const vowelNames = () => { const o: Record<string, string> = {}; MAPK.forEach(k => { o[k] = VOWELS[k].key; }); return o; };

/* ---------- 7. 🍡 Mochi Map: drop the mochi on the coloured spot where your tongue goes ---------- */
export function MochiMap({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, mapOk), [ctx]);
  const order = useRounds(items);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [first, setFirst] = useState(true);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null); const [hot, setHot] = useState(''); const [res, setRes] = useState<null | 'good' | 'bad'>(null); const [tried, setTried] = useState<string[]>([]);
  const svg = useRef<SVGSVGElement | null>(null); const drag = useRef(false);
  const names = useMemo(vowelNames, []);
  const cur = order[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  if (!cur) return <p className="u-msg">This unit needs more single words with clear vowels.</p>;
  const right = cur.f.sv; const solved = res === 'good';
  const at = (e: any) => { const b = svg.current?.getBoundingClientRect(); if (!b || !b.width) return null; return { x: MAP_VB.x + (e.clientX - b.left) / b.width * MAP_VB.w, y: MAP_VB.y + (e.clientY - b.top) / b.height * MAP_VB.h }; };
  const nearest = (p: { x: number; y: number }) => { let best = MAPK[0], d = 1e9; for (const k of MAPK) { const [x, y] = spotXY(k); const dd = (x - p.x) ** 2 + (y - p.y) ** 2; if (dd < d) { d = dd; best = k; } } return best; };
  const judge = (k: string) => {
    const [x, y] = spotXY(k); setPos({ x, y }); setHot('');
    if (k === right) { setRes('good'); sfx.good(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); speakSeq([cur.it.w, VOWELS[right].key], 0.8); }
    else { setRes('bad'); setFirst(false); setTried(t => t.includes(k) ? t : [...t, k]); sfx.bad(); say(VOWELS[k].key, 0.8); }
  };
  const down = (e: any) => { if (solved) return; drag.current = true; try { svg.current?.setPointerCapture?.(e.pointerId); } catch { /* ignore */ } const p = at(e); if (p) { setPos(p); setHot(nearest(p)); setRes(null); } };
  const move = (e: any) => { if (!drag.current || solved) return; const p = at(e); if (p) { setPos(p); setHot(nearest(p)); } };
  const up = (e: any) => { if (!drag.current) return; drag.current = false; const p = at(e) || pos; if (p) judge(nearest(p)); };
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setPos(null); setRes(null); setFirst(true); setTried([]); setHot(''); } };
  const miss = res === 'bad' ? tried[tried.length - 1] : '';
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big loud={cur.f.n > 1 && cur.f.chunks && solved ? { chunks: cur.f.chunks, strong: cur.f.strong } : null} /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Where does your tongue go? Drop the mochi 🍡 on a coloured spot. <span lang="ja" className="sd-jaq">舌はどこ？ 色の点におもちを置こう。</span></p>
      <LoudNote f={cur.f} seen={solved} />
      <div className="sd-mapbox">
        <span className="sd-ax top">⬆ high tongue · mouth closed <span lang="ja">口を閉じる</span></span>
        <span className="sd-ax bot">⬇ low tongue · jaw open <span lang="ja">口を大きく</span></span>
        <span className="sd-ax lft">front<br /><span lang="ja">前</span></span><span className="sd-ax rgt">back<br /><span lang="ja">おく</span></span>
        <VowelMapSVG svgRef={svg} spots={MAPK} names={names} labels={solved ? true : tried} hi={solved ? [right] : []} hot={hot} jp={!solved}
          handlers={{ onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: () => { drag.current = false; setHot(''); } }}>
          {miss && <circle cx={spotXY(miss)[0]} cy={spotXY(miss)[1]} r="6.5" fill="none" className="sd-missring" />}
          {pos && <text x={pos.x} y={pos.y + 3.2} className={'sd-mochi' + (res ? ' ' + res : '')}>🍡</text>}
        </VowelMapSVG>
      </div>
      {res === 'bad' && <p className="u-center sd-no">That spot is <b>{VOWELS[miss].pic} {VOWELS[miss].key}</b>. Listen again and try another spot! <span lang="ja">ほかの点をためそう！</span></p>}
      {solved && <div className="sd-explain"><b>{cur.it.w}</b> and <b>{VOWELS[right].key}</b> {VOWELS[right].pic} share <b>/{right}/</b>. <span lang="ja">{VOWELS[right].ja}</span><div className="u-row"><button className="u-btn" onClick={() => speakSeq([cur.it.w, VOWELS[right].key, cur.it.w], 0.75)}>🔊 Say both</button><ToolLink k="garden" /></div></div>}
      {solved && <VowelStory v={right} word={cur.it.w} />}
      {solved && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* ---------- 8. 👅 Tongue Shapes: which side view makes this vowel? ---------- */
export function TongueShapes({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, mapOk), [ctx]);
  const order = useRounds(items);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true);
  const cur = order[r];
  const opts = useMemo(() => {
    if (!cur) return [];
    const right = cur.f.sv; const R = VMAP[right]; const inWord = new Set(cur.f.vowels.map(x => x.v));
    const far = shuffle(MAPK.filter(k => k !== right && !inWord.has(k) && Math.hypot(VMAP[k].x - R.x, VMAP[k].y - R.y) > 26));
    const picks: string[] = []; for (const k of far) { if (picks.every(p => Math.hypot(VMAP[p].x - VMAP[k].x, VMAP[p].y - VMAP[k].y) > 22)) picks.push(k); if (picks.length >= 2) break; }
    return shuffle([right, ...picks]);
  }, [cur]);
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  useKeys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= opts.length) pick(k - 1); }, [opts, done, marks]);
  function pick(i: number) {
    if (done || !cur) return; const v = opts[i];
    if (v === cur.f.sv) { setMarks({ ...marks, [i]: 'good' }); sfx.good(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); setDone(true); speakSeq([cur.it.w, VOWELS[v].key], 0.8); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); say(VOWELS[v].key, 0.8); }
  }
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  if (!cur) return <p className="u-msg">This unit needs more single words with clear vowels.</p>;
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Which mouth makes this vowel? Look at the tongue and the lips. <span lang="ja" className="sd-jaq">この母音の口はどれ？ 舌とくちびるを見よう。</span></p>
      <LoudNote f={cur.f} seen={done} />
      <div className="sd-tngs">
        {opts.map((v, i) => (
          <button key={v} className={'sd-mcard ' + (marks[i] || '')} onClick={() => pick(i)} aria-label={'Mouth ' + (i + 1)}>
            <span className="sg-n" aria-hidden="true">{i + 1}</span>
            <TongueSVG v={VMAP[v]} small />
            {(done || marks[i]) && <span className="sd-mlab"><span aria-hidden="true">{VOWELS[v].pic}</span> {VOWELS[v].key} /{v}/</span>}
          </button>
        ))}
      </div>
      {done && <VowelStory v={cur.f.sv} word={cur.it.w} />}
      {done && <p className="u-center"><ToolLink k="garden" /></p>}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}
/* ---------- 9. 💨 Pop, Hiss or Hum? (where the air goes, from The Sound Forge) ---------- */
export const FORGE_TIPS: Record<string, { t: string; jp: string }> = {
  "p": { t: "Press your lips together. Hold one beat… now let go with a tiny puff!", jp: "Japanese ぱ is softer. In English add a puff: a tissue in front of your lips should flutter." },
  "b": { t: "Lips together and hum from the start. Hold one beat… now pop!", jp: "Keep the buzz on right from the start, with no big puff." },
  "t": { t: "Press your tongue tip on the bumpy ridge. Hold one beat… now let go with a tiny pop!", jp: "Japanese た touches the teeth. For English t, move back to the bumpy ridge and add a puff." },
  "d": { t: "Tongue tip on the ridge, buzz on. Hold one beat… release!", jp: "Japanese だ touches the teeth. Move the tip back to the bumpy ridge." },
  "k": { t: "Lift the back of your tongue up to the soft roof. Hold one beat… pop, with a puff!", jp: "English k has a stronger puff than Japanese か." },
  "g": { t: "Back of tongue up, buzz on. Hold one beat… pop!", jp: "Same place as か, with the buzz on." },
  "m": { t: "Close your lips and hum. Keep going as long as you like. The air leaves through your nose!", jp: "Like ん before ま: lips closed, air through the nose." },
  "n": { t: "Tongue tip on the ridge and hum. Pinch your nose… the hum stops!", jp: "Keep the tongue tip on the bumpy ridge the whole time." },
  "ŋ": { t: "Back of tongue up to the soft roof, then hum through your nose, like the end of “sing”.", jp: "Say it at the end of a word. Stop without adding a “g”." },
  "f": { t: "Rest your top teeth lightly on your bottom lip. Blow: ffff… as long as you like.", jp: "ふ uses both lips. For English f, top teeth touch the bottom lip." },
  "v": { t: "Same teeth-on-lip, now buzz: vvvv. Your lip should tickle!", jp: "Not both lips like ぶ. Teeth on lip, buzz on." },
  "θ": { t: "Poke your tongue tip out a little so it brushes your teeth. Blow softly: thhh… hold it!", jp: "Japanese has no θ. It is not さ! Show a little tongue." },
  "ð": { t: "Same tongue-peek, now add the hum: thhh with a buzz.", jp: "Not ざ or だ. Tongue peeks out, buzz on." },
  "s": { t: "Teeth almost closed, tongue blade near the ridge. Leave a hair-wide gap and blow: sssss like a snake.", jp: "Like す. Before “ee”, keep it s: “see” is not し “shee”." },
  "z": { t: "Same snake hiss, now buzz: zzzz like a bee. Hold it!", jp: "Keep it a smooth buzz, not a pop." },
  "ʃ": { t: "Pull your tongue back a little and round your lips. Leave a hair-wide gap and blow: shhhhh, like hushing a baby.", jp: "Close to し, but round the lips a little more." },
  "ʒ": { t: "The shhh shape with a hum on: the middle sound of “vision”. Hold it!", jp: "Like ジ without the first pop: smooth and buzzing." },
  "tʃ": { t: "Press your tongue blade just behind the ridge. Hold a blink… now slide into shhh: tsh!", jp: "Close to チ. Round your lips a little more and make the hiss clear." },
  "dʒ": { t: "Same as ch, but hum from the very start: j-j-jump!", jp: "Close to ジ. Start with the tongue touching, buzz on, then release." },
  "h": { t: "Open your mouth and breathe out like fogging a mirror: hhh. Nothing in your mouth touches.", jp: "Like は. Keep lips and tongue relaxed. It is only a breath." },
  "l": { t: "Touch your tongue tip on the ridge and keep it there. Hum: the air flows around the sides.", jp: "Japanese ら is a quick tap. For English l, the tip stays on the ridge." },
  "r": { t: "Pull your tongue back (or curl the tip up) and touch nothing. Round your lips a little and hum: rrr.", jp: "Not ら! Nothing touches. Lips a bit round." },
  "w": { t: "Round your lips into a tiny tunnel, then glide them open into the vowel: w-wet.", jp: "Round your lips more than for わ." },
  "j": { t: "Tongue front near the hard roof but not touching. Glide straight into the vowel: yes.", jp: "Like や. Keep the tongue front close to the roof." },
};
const AIR: Record<string, 'pop' | 'hiss' | 'hum'> = { p: 'pop', b: 'pop', t: 'pop', d: 'pop', k: 'pop', g: 'pop', f: 'hiss', v: 'hiss', 'θ': 'hiss', 'ð': 'hiss', s: 'hiss', z: 'hiss', 'ʃ': 'hiss', 'ʒ': 'hiss', h: 'hiss', m: 'hum', n: 'hum', 'ŋ': 'hum' };
const AIR_OPTS = [
  { id: 'pop', emoji: '💥', label: 'Pop!', sub: 'Air stops, then bursts out. Very short.', ja: '息を止めて、ポン！（短い）' },
  { id: 'hiss', emoji: '🌬️', label: 'Long air', sub: 'Air squeezes out. You can hold it: ffff, ssss.', ja: '息がずっと出る（のばせる）' },
  { id: 'hum', emoji: '👃', label: 'Nose hum', sub: 'Air goes out through your nose: mmm.', ja: '鼻から「ん〜」' },
];
const airOf = (ph: string) => AIR[ARPA[ph] || ph];
const airOk = (f: Info) => !!airOf(f.first);
export function PopHissHum({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, airOk), [ctx]);
  const order = useMemo(() => { const by: Record<string, any[]> = {}; shuffle(items).forEach(x => { const a = airOf(x.f.first); (by[a] = by[a] || []).push(x); }); const keys = shuffle(Object.keys(by)); const out: any[] = []; let k = 0, guard = 0; while (out.length < Math.min(8, items.length) && guard++ < 99) { const arr = by[keys[k % keys.length]]; if (arr.length) out.push(arr.shift()); k++; } return out; }, [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true);
  const cur = order[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  useKeys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= 3) pick(k - 1); }, [cur, done, marks]);
  function pick(i: number) {
    if (done || !cur) return;
    if (AIR_OPTS[i].id === airOf(cur.f.first)) { setMarks({ ...marks, [i]: 'good' }); if (AIR_OPTS[i].id === 'pop') sfx.pop(); else sfx.good(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); setDone(true); say(cur.it.w, 0.7); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); }
  }
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  if (!cur) return <p className="u-msg">This unit needs more single words that start with a consonant (like “dog”).</p>;
  const ph = ARPA[cur.f.first] || cur.f.first; const tip = FORGE_TIPS[ph]; const kind = airOf(cur.f.first); const cat = catOf(cur.f.first);
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Say the FIRST sound. What does the air do? <span lang="ja" className="sd-jaq">さいしょの音を言ってみて。息はどうなる？</span></p>
      <p className="u-center u-small">🧪 Test: can you make the first sound long? Pinch your nose: does it stop? <span lang="ja">のばせる？ 鼻をつまむと止まる？</span></p>
      <div className="sd-airs">
        {AIR_OPTS.map((o, i) => <button key={o.id} className={'sd-paircard sd-air ' + (marks[i] || '')} onClick={() => pick(i)}><span className="sg-n" aria-hidden="true">{i + 1}</span><span className="sd-pic" aria-hidden="true">{o.emoji}</span><span className="sd-w">{o.label}</span><span className="sd-mja">{o.sub}</span><span className="sd-mja" lang="ja">{o.ja}</span></button>)}
      </div>
      {done && <div className="sd-explain sd-explain-mouth">
        {cat && <MouthSVG cat={cat} voiced={cat.voiced ? samePh(cat.voiced, cur.f.first) : true} />}
        <div><b>{cur.it.w}</b> starts with <b>/{ph}/</b>: {kind === 'pop' ? '💥 the air is trapped, then pops out. It is too short to hold.' : kind === 'hiss' ? '🌬️ the air squeezes through a small gap. You can hold it as long as you like.' : '👃 the lips or the tongue block the mouth, so the air goes out through your nose. Pinch your nose and the hum stops!'}
          {laneFor(ph, cur.it.w) && <ConsonantStory ipa={ph} word={cur.it.w} />}
          {tip && <p className="sd-tip">👉 <b>Try it:</b> {tip.t}</p>}
          {tip && <p className="sd-tip">🇯🇵 {tip.jp}</p>}
          {['p', 't', 'k'].includes(ph) && <p className="u-small">🧻 Puff test: hold a tissue in front of your lips. For “{ph}” it should flutter! <span lang="ja">ティッシュがゆれるかな？</span></p>}
          <ToolLink k="forge" /></div>
      </div>}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* =====================================================================
   10. 🥷 Sound Ninja · 11. 🎈 Puff Balloons · 12. 🍶 Bottle Band
   Our own tap versions (no microphone) of The Sound Forge arcade (Frequency Ninja,
   Aspiration Cannon) and The Sound Garden Rooms (the water-bottle band).
   ===================================================================== */
type Card = { it: Item; first: string; sv?: string; unit: boolean };
type BankW = [string, string, string];
/** unit words first (their first sound passes `test`), then words from a small bank; one per word */
function mixCards(ctx: GameCtx, test: (ph: string) => boolean, bank: BankW[]): Card[] {
  const unit: Card[] = shuffle(withInfo(ctx.pool, f => test(ARPA[f.first] || f.first)).map(x => ({ it: x.it, first: ARPA[x.f.first] || x.f.first, unit: true })));
  const used = new Set(unit.map(c => c.it.w.toLowerCase()));
  const extra: Card[] = shuffle(bank.filter(([w, , f]) => test(f) && !used.has(w)).map(([w, p, f]) => ({ it: { w, p } as any, first: f, unit: false })));
  return [...unit, ...extra];
}
/** n cards, taking turns between the groups (unit words come first inside each group) */
function balance<T>(cards: T[], key: (c: T) => string, n: number): T[] {
  const by: Record<string, T[]> = {}; cards.forEach(c => { (by[key(c)] = by[key(c)] || []).push(c); });
  const keys = Object.keys(by); const out: T[] = []; let k = Math.floor(Math.random() * Math.max(1, keys.length)), guard = 0;
  while (out.length < n && guard++ < 400 && keys.some(x => by[x].length)) { const g = by[keys[k % keys.length]]; if (g.length) out.push(g.shift() as T); k++; }
  return shuffle(out);
}
const recordIf = (ctx: GameCtx, c: Card, ok: boolean) => { if (c.unit) ctx.record(c.it.w, ok); };
const unZoom = (el: HTMLElement | null) => { if (!el) return 1; const r = el.getBoundingClientRect(); return r.width ? el.offsetWidth / r.width : 1; };

/* ---------- 10. 🥷 Sound Ninja: shuriken for a HISS (no buzz), hammer for a BUZZ ---------- */
const VOICE: Record<string, boolean> = { p: false, b: true, t: false, d: true, k: false, g: true, f: false, v: true, 'θ': false, 'ð': true, s: false, z: true, 'ʃ': false, 'ʒ': true, 'tʃ': false, 'dʒ': true, h: false };
const NINJA_BANK: BankW[] = [['sun', '☀️', 's'], ['zoo', '🦓', 'z'], ['fish', '🐟', 'f'], ['van', '🚐', 'v'], ['pen', '🖊️', 'p'], ['bed', '🛏️', 'b'], ['ten', '🔟', 't'], ['dog', '🐶', 'd'], ['cat', '🐱', 'k'], ['goat', '🐐', 'g'], ['ship', '🚢', 'ʃ'], ['think', '🤔', 'θ'], ['this', '👇', 'ð'], ['chair', '🪑', 'tʃ'], ['jump', '🦘', 'dʒ'], ['hat', '👒', 'h'], ['sea', '🌊', 's'], ['vest', '🦺', 'v'], ['kite', '🪁', 'k'], ['girl', '👧', 'g']];
function Shuriken() { return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 29 19 46 24 29 29 24 46 19 29 2 24 19 19Z" fill="#cfd8e3" stroke="#1b2333" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="24" cy="24" r="5" fill="#1b2333" /></svg>; }
function Hammer() { return <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="21" y="14" width="6" height="32" rx="2" fill="#a0693a" stroke="#1b2333" strokeWidth="1.5" /><rect x="6" y="4" width="36" height="16" rx="4" fill="#ffb347" stroke="#1b2333" strokeWidth="1.5" /></svg>; }
function Oni({ hurt }: { hurt: boolean }) {
  return (
    <svg viewBox="0 0 100 110" className="sd-onisvg" aria-hidden="true">
      <path d="M22 30 L14 4 L36 22Z M78 30 L86 4 L64 22Z" fill="#f2e6c9" stroke="#3a1010" strokeWidth="2" />
      <ellipse cx="50" cy="58" rx="40" ry="44" fill="#e0483a" stroke="#3a1010" strokeWidth="3" />
      <path d="M22 26 Q50 6 78 26 Q60 20 50 22 Q40 20 22 26Z" fill="#2b1741" />
      {hurt ? <g stroke="#3a1010" strokeWidth="4" strokeLinecap="round"><path d="M28 46 l12 10 M40 46 l-12 10 M60 46 l12 10 M72 46 l-12 10" /></g>
        : <g><path d="M26 44 L44 50" stroke="#3a1010" strokeWidth="4" strokeLinecap="round" /><path d="M74 44 L56 50" stroke="#3a1010" strokeWidth="4" strokeLinecap="round" /><circle cx="36" cy="56" r="6" fill="#fff" /><circle cx="64" cy="56" r="6" fill="#fff" /><circle cx="37" cy="57" r="3" fill="#111" /><circle cx="63" cy="57" r="3" fill="#111" /></g>}
      <path d="M30 78 Q50 90 70 78 L70 84 Q50 98 30 84Z" fill="#3a1010" /><path d="M36 80 l4 8 l4 -7 M64 80 l-4 8 l-4 -7" fill="#fff" />
    </svg>
  );
}
export function SoundNinja({ ctx }: { ctx: GameCtx }) {
  const ROUNDS = 10; const walk = ctx.relax ? 0 : ctx.tv ? 10 : 8;
  const cards = useMemo(() => balance(mixCards(ctx, ph => ph in VOICE, NINJA_BANK), c => VOICE[c.first] ? 'v' : 'u', ROUNDS), [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [streak, setStreak] = useState(0); const [best, setBest] = useState(0);
  const [phase, setPhase] = useState<'aim' | 'fly' | 'hit' | 'miss' | 'late'>('aim'); const [weapon, setWeapon] = useState<'shuriken' | 'hammer'>('shuriken'); const [tx, setTx] = useState(300);
  const ph = useRef('aim'); const timers = useRef<any[]>([]); const stage = useRef<HTMLDivElement | null>(null); const oni = useRef<HTMLDivElement | null>(null); const hand = useRef<HTMLDivElement | null>(null);
  const cur = cards[r];
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };
  const setP = (p: any) => { ph.current = p; setPhase(p); };
  useEffect(() => () => clear(), []);
  useEffect(() => {
    if (!cur) return undefined; clear(); setP('aim');
    later(() => say(cur.it.w, 0.8), 350);
    if (walk) later(() => { if (ph.current === 'aim') { setP('late'); setStreak(0); sfx.bad(); recordIf(ctx, cur, false); } }, walk * 1000 + 400);
    return undefined;
  }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => { clear(); if (r + 1 >= cards.length) ctx.finish(score, cards.length); else setR(r + 1); };
  function hurl(kind: 'shuriken' | 'hammer') {
    if (!cur || ph.current !== 'aim') return; clear();
    const s = stage.current, o = oni.current, h = hand.current;
    if (s && o && h) { const z = unZoom(s); const a = o.getBoundingClientRect(), b = h.getBoundingClientRect(); setTx(((a.left + a.width / 2) - (b.left + b.width / 2)) * z); }
    setWeapon(kind); setP('fly'); sfx.whoosh();
    const ok = (kind === 'hammer') === !!VOICE[cur.first];
    later(() => {
      recordIf(ctx, cur, ok);
      if (ok) { setP('hit'); if (kind === 'hammer') sfx.kick(); else sfx.pop(); sfx.good(); burst(); setScore(x => x + 1); setStreak(x => { const n = x + 1; setBest(b => Math.max(b, n)); return n; }); later(next, 1700); }
      else { setP('miss'); setStreak(0); sfx.bad(); }
    }, 480);
  }
  useKeys(e => { if (e.key === '1' || e.key === 'ArrowLeft') hurl('shuriken'); else if (e.key === '2' || e.key === 'ArrowRight') hurl('hammer'); else if ((e.key === 'Enter' || e.key === ' ') && (phase === 'miss' || phase === 'late')) { e.preventDefault(); next(); } }, [cur, phase]);
  if (!cur) return <p className="u-msg">No words here.</p>;
  const voiced = !!VOICE[cur.first]; const answered = phase === 'hit' || phase === 'miss' || phase === 'late';
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={cards.length} score={score}><span>🔥 {streak}</span>{best > 1 && <span>🏆 {best}</span>}</Head>
      <div className="sd-dojo" ref={stage}>
        <div className="sd-ncard"><Word it={cur.it} /></div>
        <div className="sd-ninja" ref={hand} aria-hidden="true">🥷</div>
        <div key={'o' + r} ref={oni} className={'sd-oni' + (walk ? ' walk' : '') + (phase !== 'aim' ? ' stop' : '')} style={{ animationDuration: walk + 's' }}><div className={'sd-oni-in' + (phase === 'hit' ? ' hit' : '') + (phase === 'late' ? ' won' : '')}><Oni hurt={phase === 'hit'} /></div></div>
        {(phase === 'fly' || phase === 'miss' || phase === 'hit') && <span key={'p' + r} className={'sd-proj ' + weapon + (phase === 'miss' ? ' bounce' : '') + (phase === 'hit' ? ' gone' : '')} style={{ ['--tx' as any]: tx + 'px' }}>{weapon === 'hammer' ? <Hammer /> : <Shuriken />}</span>}
        {walk > 0 && phase === 'aim' && <div className="sd-ntimer" style={{ animationDuration: walk + 's' }} key={'t' + r} />}
      </div>
      <p className="u-center u-q">Say the FIRST sound with a hand on your throat ✋. Hiss or buzz? <span lang="ja" className="sd-jaq">のどに手を当てて最初の音を言おう。ふるえる？</span></p>
      <div className="sd-weapons">
        <button className={'sd-paircard sd-weapon' + (answered && !voiced ? ' good' : '')} onClick={() => hurl('shuriken')} disabled={phase !== 'aim'}><span className="sg-n" aria-hidden="true">1</span><Shuriken /><span className="sd-w">Shuriken</span><span className="sd-mja">🤫 HISS · no buzz</span><span className="sd-mja" lang="ja">ふるえない</span></button>
        <button className={'sd-paircard sd-weapon' + (answered && voiced ? ' good' : '')} onClick={() => hurl('hammer')} disabled={phase !== 'aim'}><span className="sg-n" aria-hidden="true">2</span><Hammer /><span className="sd-w">Hammer</span><span className="sd-mja">🐝 BUZZ · throat shakes</span><span className="sd-mja" lang="ja">ふるえる</span></button>
      </div>
      <div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div>
      {answered && <div className="sd-explain">{phase === 'hit' ? '🎯 Direct hit! ' : phase === 'late' ? '⏰ The oni got too close! ' : '🛡️ Clang! '}<b>{cur.it.w}</b> starts with <b>/{cur.first}/</b>: {voiced ? '🐝 a BUZZ, so the hammer wins.' : '🤫 no buzz, so the shuriken wins.'} {FORGE_TIPS[cur.first] ? FORGE_TIPS[cur.first].t : ''}
        {laneFor(cur.first, cur.it.w) && <ConsonantStory ipa={cur.first} word={cur.it.w} />}
      </div>}
      {(phase === 'miss' || phase === 'late') && <NextBtn last={r + 1 >= cards.length} onClick={next} />}
    </div>
  );
}

/* ---------- 11. 🎈 Puff Balloons: p, t, k puff out air; b, d, g do not ---------- */
const PUFF: Record<string, boolean> = { p: true, t: true, k: true, b: false, d: false, g: false };
const PUFF_BANK: BankW[] = [['pen', '🖊️', 'p'], ['pig', '🐷', 'p'], ['pie', '🥧', 'p'], ['panda', '🐼', 'p'], ['tea', '🍵', 't'], ['ten', '🔟', 't'], ['tiger', '🐯', 't'], ['tomato', '🍅', 't'], ['key', '🔑', 'k'], ['kite', '🪁', 'k'], ['cat', '🐱', 'k'], ['cake', '🎂', 'k'], ['bed', '🛏️', 'b'], ['bag', '👜', 'b'], ['bus', '🚌', 'b'], ['bear', '🐻', 'b'], ['dog', '🐶', 'd'], ['duck', '🦆', 'd'], ['door', '🚪', 'd'], ['doll', '🪆', 'd'], ['girl', '👧', 'g'], ['goat', '🐐', 'g'], ['game', '🎮', 'g'], ['gift', '🎁', 'g']];
const BAL_COL = ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c', '#da77f2', '#ffa94d', '#38d9a9', '#f783ac'];
type Bal = { id: number; c: Card; x: number; col: string; st: 'up' | 'pop' | 'fizz' };
export function PuffBalloons({ ctx }: { ctx: GameCtx }) {
  const TOTAL = 14; const rise = ctx.relax ? 11 : 8; const gap = ctx.relax ? 2000 : 1500;
  const deck = useMemo(() => balance(mixCards(ctx, ph => ph in PUFF, PUFF_BANK), c => PUFF[c.first] ? 'p' : 'n', TOTAL), [ctx]);
  const [started, setStarted] = useState(false); const [bals, setBals] = useState<Bal[]>([]); const [over, setOver] = useState(false);
  const [score, setScore] = useState(0); const [wrong, setWrong] = useState(0); const [puffs, setPuffs] = useState(0); const [msg, setMsg] = useState('');
  const spawned = useRef(0); const timers = useRef<any[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!started) return undefined;
    const add = () => {
      if (spawned.current >= deck.length) return;
      const c = deck[spawned.current]; const id = spawned.current++;
      setBals(b => [...b, { id, c, x: 6 + Math.random() * 70, col: BAL_COL[id % BAL_COL.length], st: 'up' }]); if (PUFF[c.first]) setPuffs(n => n + 1);
      timers.current.push(setTimeout(add, gap));
    };
    add(); return undefined;
  }, [started]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (started && spawned.current >= deck.length && bals.length === 0) setOver(true); }, [bals, started, deck.length]);
  const remove = (id: number) => setBals(b => b.filter(x => x.id !== id));
  const tap = (b: Bal) => {
    if (b.st !== 'up') return; say(b.c.it.w, 0.9); recordIf(ctx, b.c, !!PUFF[b.c.first]);
    if (PUFF[b.c.first]) { sfx.pop(); setScore(s => s + 1); setMsg(`💨 “${b.c.it.w}” starts with /${b.c.first}/: a puff of air!`); setBals(x => x.map(y => y.id === b.id ? { ...y, st: 'pop' } : y)); timers.current.push(setTimeout(() => remove(b.id), 520)); }
    else { sfx.bad(); setWrong(s => s + 1); setMsg(`🤫 “${b.c.it.w}” starts with /${b.c.first}/: no puff. Leave it!`); setBals(x => x.map(y => y.id === b.id ? { ...y, st: 'fizz' } : y)); }
  };
  if (!deck.length) return <p className="u-msg">No words here.</p>;
  if (!started) return (
    <div className="sd-wrap sd-puffstart">
      <p className="u-center u-q">Pop only the <b>PUFF</b> balloons! <span lang="ja" className="sd-jaq">「息がポッと出る」ふうせんだけ割ろう！</span></p>
      <div className="sd-pufflist"><div className="sd-puffgo">💨 <b>p · t · k</b><br />pen, ten, cat<br /><span>A puff of air: POP them!</span></div><div className="sd-puffno">🤫 <b>b · d · g</b><br />bed, dog, girl<br /><span>No puff: leave them.</span></div></div>
      <p className="u-center u-small">🧻 Hold a tissue in front of your lips and say “pen”, then “Ben”. It flutters only for the puff! <span lang="ja">ティッシュがゆれるのは p t k だけ。</span></p>
      <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => { sfx.good(); setStarted(true); }}>🎈 Start</button></div>
    </div>
  );
  if (over) {
    const pts = Math.max(0, score - wrong);
    return (
      <div className="sd-wrap"><div className="sd-explain u-center">
        <p className="u-q">🎈 You popped <b>{score}</b> of <b>{puffs}</b> puff balloons{wrong ? <> and tapped <b>{wrong}</b> no-puff balloon{wrong > 1 ? 's' : ''}</> : null}.</p>
        <p>In English, <b>p, t, k</b> at the start of a word come with a little puff of air. <b>b, d, g</b> don’t. That puff helps people hear “pie” and not “buy”. <span lang="ja">英語の p t k は息が強く出るよ。</span></p>
        <div className="u-row"><button className="u-btn u-main u-big-btn" onClick={() => ctx.finish(pts, Math.max(1, puffs))}>See my score ➜</button></div>
      </div></div>
    );
  }
  return (
    <div className="sd-wrap">
      <div className="u-stats"><span>💨 {score} / {puffs}</span><span>🤫 {wrong}</span><span>🎈 {Math.max(0, deck.length - spawned.current)} left</span></div>
      <div className="sd-sky">
        {bals.map(b => (
          <div key={b.id} className="sd-bal" style={{ left: b.x + '%', animationDuration: rise + 's' }} onAnimationEnd={e => { if (e.target === e.currentTarget) remove(b.id); }}>
            <button className={'sd-bal-in ' + b.st} onClick={() => tap(b)} aria-label={b.c.it.w}>
              <svg viewBox="0 0 92 116" aria-hidden="true"><ellipse cx="46" cy="44" rx="40" ry="42" fill={b.col} stroke="#1b2333" strokeWidth="2" /><ellipse cx="32" cy="28" rx="9" ry="14" fill="#fff" opacity=".35" /><path d="M42 86h8l-4 8Z" fill={b.col} /><path d="M46 94q-8 10 0 20" fill="none" stroke="#1b2333" strokeWidth="2" /></svg>
              <span className="sd-bal-w">{isEmojiPic(b.c.it.p) && <VocabularyEmoji word={b.c.it.w} p={b.c.it.p} className="" as="i" />}{b.c.it.w}</span>
              {b.st === 'pop' && <span className="sd-bal-boom">💥<small>puff!</small></span>}
              {b.st === 'fizz' && <span className="sd-bal-fizz">🤫 /{b.c.first}/</span>}
            </button>
          </div>
        ))}
        <div className="sd-cannon" aria-hidden="true">💨</div>
      </div>
      <p className="u-center sd-pmsg" aria-live="polite">{msg || 'Tap a balloon to say it. Pop only p, t, k words! 💨'}</p>
    </div>
  );
}

/* ---------- 12. 🍶 Bottle Band: which bottle sings like your mouth's front room? ---------- */
const BAND: Record<string, 'high' | 'mid' | 'low'> = { 'iː': 'high', 'ɪ': 'high', 'e': 'high', 'ɜː': 'mid', 'ʌ': 'mid', 'uː': 'low', 'ʊ': 'low', 'ɔː': 'low' };
const BAND_BANK: [string, string][] = [['sheep', '🐑'], ['tree', '🌳'], ['fish', '🐟'], ['pig', '🐷'], ['bed', '🛏️'], ['egg', '🥚'], ['bird', '🐦'], ['girl', '👧'], ['cup', '🥤'], ['sun', '☀️'], ['moon', '🌙'], ['blue', '🔵'], ['book', '📖'], ['foot', '🦶'], ['ball', '⚽'], ['fork', '🍴']];
const BOTTLES: ('high' | 'mid' | 'low')[] = ['high', 'mid', 'low'];
export function BottleBand({ ctx }: { ctx: GameCtx }) {
  const cards = useMemo(() => {
    const ok = (f: Info) => vowelOk(f) && !!BAND[f.sv];
    const unit = shuffle(withInfo(ctx.pool, ok)).map(x => ({ it: x.it, f: x.f, unit: true }));
    const used = new Set(unit.map(c => c.f.key));
    const extra = shuffle(BAND_BANK.filter(([w]) => !used.has(w)).map(([w, p]) => ({ it: { w, p } as any, f: info(w), unit: false })).filter(c => c.f && ok(c.f)));
    return balance([...unit, ...extra], c => BAND[c.f.sv], 8);
  }, [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true); const [on, setOn] = useState(-1); const [k, setK] = useState(0);
  const timers = useRef<any[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const cur = cards[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  const ring = (i: number) => { blow(ROOM_INFO[BOTTLES[i]].hz); setOn(i); timers.current.push(setTimeout(() => setOn(o => o === i ? -1 : o), 1000)); };
  const playAll = () => { BOTTLES.forEach((_, i) => timers.current.push(setTimeout(() => ring(i), i * 1100))); };
  function pick(i: number) {
    if (done || !cur) return; ring(i);
    if (BOTTLES[i] === BAND[cur.f.sv]) { setMarks({ ...marks, [i]: 'good' }); timers.current.push(setTimeout(() => { sfx.good(); burst(); }, 500)); if (cur.unit) ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); setDone(true); setK(x => x + 1); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); timers.current.push(setTimeout(() => sfx.bad(), 450)); }
  }
  useKeys(e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 3) pick(n - 1); }, [cur, done, marks]);
  const next = () => { if (r + 1 >= cards.length) ctx.finish(score, cards.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  if (!cur) return <p className="u-msg">No words here.</p>;
  const v = cur.f.sv; const I = ROOM_INFO[BAND[v]];
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={cards.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button><button className="u-btn" onClick={playAll}>🎵 Hear the bottles</button></div></div>
      <p className="u-center u-q">Say it slowly. Which bottle sings like the FRONT room of your mouth? <span lang="ja" className="sd-jaq">口の「前のへや」と同じ音のびんはどれ？</span></p>
      <LoudNote f={cur.f} seen={done} />
      <div className="sd-band">
        {BOTTLES.map((b, i) => { const B = ROOM_INFO[b]; return (
          <button key={b} className={'sd-paircard sd-bandbtn ' + (marks[i] || '')} onClick={() => pick(i)}>
            <span className="sg-n" aria-hidden="true">{i + 1}</span>
            <Bottle fill={B.fill} on={on === i} label={B.name} />
            <span className="sd-w">{B.who} {B.name}</span>
            <span className="sd-mja">{b === 'high' ? 'Tongue up front: tiny room' : b === 'mid' ? 'Tongue in the middle' : 'Tongue back, round lips: big room'}</span>
          </button>); })}
      </div>
      {done && <div className="sd-explain sd-explain-mouth">
        <MorphTongueRooms v={v} k={k} />
        <div><b>{cur.it.w}</b> /{v}/ → {I.who} <b>{I.name}</b>. {I.why} <span lang="ja">{I.ja}</span>
          <p className="sd-tip">🍶 Blow across a bottle: lots of water = small air room = high note. Your tongue is the water! <span lang="ja">舌がびんの水の役。</span></p>
          <p className="u-small">Green = front room · blue = back room. <ToolLink k="garden" /></p></div>
      </div>}
      {done && <NextBtn last={r + 1 >= cards.length} onClick={next} />}
    </div>
  );
}
function MorphTongueRooms({ v, k }: { v: string; k: number }) { const s = shapeOf(v); return s ? <MorphTongue from={REST} to={s} k={k} rooms /> : null; }

/* =====================================================================
   13. 👻 Ghost Vowels · 14. 🤖 Robot or Real? · 15. 🔀 Stress Shift · 16. 💓 Beat Catcher
   From StressScope (stress = pitch + LENGTH + vowel reduction; loudness changes little;
   suffixes move the stress; English rhythm leans on the stressed words).
   ===================================================================== */
const WEAKV = ['ə', 'i', 'u', 'ʊ'];
function ghostOk(f: Info) { return !!f.chunks && f.n >= 2 && f.n <= 4 && f.vowels.some(v => v.v === 'ə' && v.s === 0) && f.vowels.every(v => v.s > 0 || WEAKV.includes(v.v)); }
const vowelLetter = (c: string) => ((c.match(/[aeiouy]+/i) || [''])[0]);

/* ---------- 13. 👻 Ghost Vowels: which syllables turn into a lazy “uh”? ---------- */
export function GhostVowels({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, ghostOk), [ctx]);
  const order = useMemo(() => shuffle(items).slice(0, 8), [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [sel, setSel] = useState<number[]>([]); const [res, setRes] = useState<null | boolean>(null); const [first, setFirst] = useState(true);
  const cur = order[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.75), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  if (!cur) return <p className="u-msg">This unit needs words with a lazy “uh” sound (like “banana” or “computer”).</p>;
  const f = cur.f; const ch = f.chunks as string[]; const ghosts = f.vowels.map((v, i) => v.v === 'ə' && v.s === 0 ? i : -1).filter(i => i >= 0);
  const toggle = (i: number) => { if (res === true) return; setRes(null); setSel(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]); sfx.tick ? sfx.tick() : null; };
  const check = () => {
    const ok = sel.length === ghosts.length && ghosts.every(i => sel.includes(i)); setRes(ok); ctx.record(cur.it.w, ok && first);
    if (ok) { sfx.good(); burst(); if (first) setScore(s => s + 1); } else { setFirst(false); sfx.bad(); }
  };
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setSel([]); setRes(null); setFirst(true); } };
  const lettersLie = ghosts.map(i => vowelLetter(ch[i])).filter(Boolean);
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.75)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.45)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Which parts turn into a lazy ghost “uh”? Tap all of them. <span lang="ja" className="sd-jaq">弱くなって「ア」でも「ウ」でもない“ə”になる所をぜんぶタップ</span></p>
      <div className={'sd-syls' + (res === true ? ' done' : '')}>
        {ch.map((c, i) => {
          const isG = ghosts.includes(i); const on = sel.includes(i);
          const cls = res === null ? (on ? ' ghost-on' : '') : res === true ? (isG ? ' ghost-ok' : i === f.strong ? ' strong' : ' weak') : (on && !isG ? ' bad' : on && isG ? ' ghost-on' : '');
          return <button key={i} className={'sd-syl' + cls} onClick={() => toggle(i)} aria-pressed={on}><span className="sg-n" aria-hidden="true">{i + 1}</span>{(on || (res === true && isG)) && <span className="sd-ghost" aria-hidden="true">👻</span>}{c}</button>;
        })}
      </div>
      {res !== true && <div className="u-row"><button className="u-btn" onClick={() => setSel([])} disabled={!sel.length}>↺ Clear</button><button className="u-btn u-main u-big-btn" onClick={check}>Check ✓</button></div>}
      {res === false && <p className="u-center sd-no">Not yet! {sel.length < ghosts.length ? 'There are more ghosts.' : 'Some of those are not ghosts.'} Listen for the shortest, quietest parts. <span lang="ja">もう一回！</span></p>}
      {res === true && <div className="sd-explain">
        <b>{ch.map((c, i) => i === f.strong ? c.toUpperCase() : ghosts.includes(i) ? '(' + c + ')' : c).join('·')}</b>: {ghosts.length} ghost{ghosts.length > 1 ? 's' : ''} 👻 = the lazy “uh” sound /ə/ (schwa).
        {lettersLie.length > 0 && <p className="sd-tip">🔤 <b>Spelling lies!</b> Here the letter{lettersLie.length > 1 ? 's' : ''} “{Array.from(new Set(lettersLie)).join('”, “')}” {lettersLie.length > 1 ? 'say' : 'says'} just “uh”. Don’t read it like katakana. <span lang="ja">つづりにだまされないで！</span></p>}
        <p className="u-small">Schwa is the most common vowel in English. The strong part gets a full, long vowel; the ghosts get tiny and quick. <span lang="ja">強い所は長く、弱い所は短く“ə”。</span></p>
        <div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.7)}>✅ Natural</button><button className="u-btn" onClick={() => speakSeq(ch, 0.9)}>🤖 Every vowel full</button><ToolLink k="scope" /></div>
      </div>}
      {res === true && <StressChart key={'gc' + cur.it.w} word={cur.it.w} chunks={f.chunks} vowels={f.vowels} />}
      {res === true && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* ---------- 14. 🤖 Robot or Real? (perception training: natural vs flat, even beats) ---------- */
export function RobotReal({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, stressOk), [ctx]);
  const order = useMemo(() => shuffle(items).slice(0, 8), [items]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [pickd, setPickd] = useState<number | null>(null); const [first, setFirst] = useState(true); const [playing, setPlaying] = useState(-1);
  const real = useMemo(() => Math.random() < 0.5 ? 0 : 1, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  const timers = useRef<any[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const cur = order[r];
  const playOne = (i: number) => { if (!cur) return; setPlaying(i); if (i === real) say(cur.it.w, 0.75); else speakSeq(cur.f.chunks as string[], 0.95); timers.current.push(setTimeout(() => setPlaying(p => p === i ? -1 : p), 1600)); };
  const playBoth = () => { timers.current.forEach(clearTimeout); playOne(0); timers.current.push(setTimeout(() => playOne(1), 2200)); };
  useEffect(() => { if (cur) { const t = setTimeout(playBoth, 450); return () => clearTimeout(t); } return undefined; }, [r]); // eslint-disable-line react-hooks/exhaustive-deps
  useKeys(e => { if (e.key === '1' || e.key === 'ArrowLeft') pick(0); if (e.key === '2' || e.key === 'ArrowRight') pick(1); }, [r, pickd]);
  if (!cur) return <p className="u-msg">This unit needs words with 2 or more beats.</p>;
  function pick(i: number) {
    if (pickd === real) return; setPickd(i); const ok = i === real; ctx.record(cur.it.w, ok && first);
    if (ok) { sfx.good(); burst(); if (first) setScore(s => s + 1); } else { setFirst(false); sfx.bad(); }
  }
  const solved = pickd === real; const f = cur.f;
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setPickd(null); setFirst(true); } };
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} /></div>
      <p className="u-center u-q">Two voices say the word. Which one sounds like real English? <span lang="ja" className="sd-jaq">本物の英語はどっち？</span></p>
      <div className="sd-pair">
        {[0, 1].map(i => (
          <button key={i} className={'sd-paircard sd-voice' + (pickd === i ? (i === real ? ' good' : ' bad') : '') + (playing === i ? ' playing' : '')} onClick={() => pick(i)}>
            <span className="sg-n" aria-hidden="true">{i + 1}</span><span className="sd-pic" aria-hidden="true">{solved ? (i === real ? '🗣️' : '🤖') : i ? '🅱️' : '🅰️'}</span>
            <span className="sd-w">{solved ? (i === real ? 'Real' : 'Robot') : 'Voice ' + (i ? 'B' : 'A')}</span>
            <span className="sd-wave" aria-hidden="true">{(f.chunks as string[]).map((c, k) => <i key={k} style={{ height: solved ? (i === real ? (k === f.strong ? 2.4 : 1) : 1.5) + 'rem' : '1.2rem' }} />)}</span>
          </button>))}
      </div>
      <div className="u-row"><button className="u-btn" onClick={playBoth}>🔁 Play A then B</button><button className="u-btn" onClick={() => playOne(0)}>🅰️</button><button className="u-btn" onClick={() => playOne(1)}>🅱️</button></div>
      {solved && <div className="sd-explain">The robot gives every beat the <b>same size</b>: {(f.chunks as string[]).join(' – ')}. Real English makes <b>{(f.chunks as string[])[f.strong].toUpperCase()}</b> longer and higher, and squeezes the rest.
        <p className="u-small">🔬 Research: for Japanese learners, listening for <b>length</b> and <b>lazy vowels</b> (not only high pitch) is what makes stress easier to hear. Short listening practice with your own unit words helps most. <span lang="ja">「長さ」と「弱い母音」を聞こう。</span></p>
        <div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.7)}>🗣️ Real</button><button className="u-btn" onClick={() => speakSeq(f.chunks as string[], 0.95)}>🤖 Robot</button><ToolLink k="scope" /></div></div>}
      {solved && <StressChart key={'rr' + cur.it.w} word={cur.it.w} chunks={f.chunks} vowels={f.vowels} />}
      {solved && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* ---------- 15. 🔀 Stress Shift: suffixes move the beat; noun/verb pairs ---------- */
type Fam = { b: string[]; bs: number; d: string[]; ds: number; rule: 'pre' | 'self' | 'neutral' | 'graph' };
const FAMS: Fam[] = [
  { b: ['Ja', 'pan'], bs: 1, d: ['Jap', 'a', 'nese'], ds: 2, rule: 'self' }, { b: ['Chi', 'na'], bs: 0, d: ['Chi', 'nese'], ds: 1, rule: 'self' },
  { b: ['en', 'gine'], bs: 0, d: ['en', 'gi', 'neer'], ds: 2, rule: 'self' }, { b: ['em', 'ploy'], bs: 1, d: ['em', 'ploy', 'ee'], ds: 2, rule: 'self' },
  { b: ['mu', 'sic'], bs: 0, d: ['mu', 'si', 'cian'], ds: 1, rule: 'pre' }, { b: ['his', 'to', 'ry'], bs: 0, d: ['his', 'tor', 'i', 'cal'], ds: 1, rule: 'pre' },
  { b: ['sci', 'ence'], bs: 0, d: ['sci', 'en', 'tif', 'ic'], ds: 2, rule: 'pre' }, { b: ['e', 'lec', 'tric'], bs: 1, d: ['e', 'lec', 'tric', 'i', 'ty'], ds: 2, rule: 'pre' },
  { b: ['en', 'er', 'gy'], bs: 0, d: ['en', 'er', 'get', 'ic'], ds: 2, rule: 'pre' }, { b: ['ac', 'tive'], bs: 0, d: ['ac', 'tiv', 'i', 'ty'], ds: 1, rule: 'pre' },
  { b: ['com', 'mu', 'ni', 'cate'], bs: 1, d: ['com', 'mu', 'ni', 'ca', 'tion'], ds: 3, rule: 'pre' }, { b: ['ed', 'u', 'cate'], bs: 0, d: ['ed', 'u', 'ca', 'tion'], ds: 2, rule: 'pre' },
  { b: ['cel', 'e', 'brate'], bs: 0, d: ['cel', 'e', 'bra', 'tion'], ds: 2, rule: 'pre' }, { b: ['in', 'vite'], bs: 1, d: ['in', 'vi', 'ta', 'tion'], ds: 2, rule: 'pre' },
  { b: ['in', 'form'], bs: 1, d: ['in', 'for', 'ma', 'tion'], ds: 2, rule: 'pre' }, { b: ['i', 'mag', 'ine'], bs: 1, d: ['i', 'mag', 'i', 'na', 'tion'], ds: 3, rule: 'pre' },
  { b: ['e', 'con', 'o', 'my'], bs: 1, d: ['ec', 'o', 'nom', 'ic'], ds: 2, rule: 'pre' },
  { b: ['pub', 'lic'], bs: 0, d: ['pub', 'lic', 'i', 'ty'], ds: 1, rule: 'pre' }, { b: ['per', 'son'], bs: 0, d: ['per', 'son', 'al', 'i', 'ty'], ds: 2, rule: 'pre' },
  { b: ['pol', 'i', 'tics'], bs: 0, d: ['po', 'lit', 'i', 'cal'], ds: 1, rule: 'pre' }, { b: ['fam', 'i', 'ly'], bs: 0, d: ['fa', 'mil', 'iar'], ds: 1, rule: 'pre' },
  { b: ['pho', 'to', 'graph'], bs: 0, d: ['pho', 'tog', 'ra', 'pher'], ds: 1, rule: 'graph' }, { b: ['pho', 'to', 'graph'], bs: 0, d: ['pho', 'tog', 'ra', 'phy'], ds: 1, rule: 'graph' },
  { b: ['beau', 'ty'], bs: 0, d: ['beau', 'ti', 'ful'], ds: 0, rule: 'neutral' }, { b: ['hap', 'py'], bs: 0, d: ['hap', 'pi', 'ness'], ds: 0, rule: 'neutral' },
  { b: ['en', 'joy'], bs: 1, d: ['en', 'joy', 'ment'], ds: 1, rule: 'neutral' }, { b: ['com', 'pute'], bs: 1, d: ['com', 'pu', 'ter'], ds: 1, rule: 'neutral' },
  { b: ['dan', 'ger'], bs: 0, d: ['dan', 'ger', 'ous'], ds: 0, rule: 'neutral' }, { b: ['care'], bs: 0, d: ['care', 'ful', 'ly'], ds: 0, rule: 'neutral' },
];
const RULES: Record<string, { en: string; ja: string }> = {
  pre: { en: 'Endings like -tion, -ic, -ical, -ity, -ian, -iar: the beat lands RIGHT BEFORE the ending.', ja: '-tion / -ic / -ity などの直前が強くなる。' },
  self: { en: 'Endings like -ese, -ee, -eer: the ending takes the beat itself.', ja: '-ese / -ee / -eer はその部分が強い。' },
  graph: { en: 'Endings like -grapher, -graphy (and -logy): the beat jumps to the syllable before -graph.', ja: '-grapher / -graphy は -graph の前が強い。' },
  neutral: { en: 'Endings like -ful, -ness, -ment, -er, -ous, -ly: the beat stays where it was.', ja: '-ful / -ness / -ment などは強さが動かない。' },
};
type NV = { syl: string[]; n: string; v: string; ja: string };
const NVS: NV[] = [
  { syl: ['re', 'cord'], n: 'She broke the world ___.', v: "Let's ___ a song.", ja: '記録（名詞）／録音する（動詞）' },
  { syl: ['pre', 'sent'], n: 'Thank you for the birthday ___.', v: 'I will ___ my idea to the class.', ja: 'プレゼント（名詞）／発表する（動詞）' },
  { syl: ['ob', 'ject'], n: 'What is that strange ___?', v: 'I ___ to this plan.', ja: '物（名詞）／反対する（動詞）' },
  { syl: ['pro', 'ject'], n: 'Our class ___ is about recycling.', v: 'They ___ the movie onto the wall.', ja: '計画（名詞）／映す（動詞）' },
  { syl: ['in', 'crease'], n: 'There was a big ___ in tourists.', v: 'Prices ___ every year.', ja: '増加（名詞）／増える（動詞）' },
  { syl: ['ex', 'port'], n: 'Cars are a big Japanese ___.', v: 'Japan ___s cars to many countries.', ja: '輸出品（名詞）／輸出する（動詞）' },
  { syl: ['im', 'port'], n: 'Bananas are an ___ from the Philippines.', v: 'Japan ___s a lot of wheat.', ja: '輸入品（名詞）／輸入する（動詞）' },
  { syl: ['per', 'mit'], n: 'You need a ___ to fish here.', v: 'Our school does not ___ phones in class.', ja: '許可証（名詞）／許す（動詞）' },
];
type ShiftQ = { kind: 'fam'; f: Fam } | { kind: 'nv'; nv: NV; verb: boolean };
export function StressShift({ ctx }: { ctx: GameCtx }) {
  const [mode, setMode] = useState<'fam' | 'nv'>('fam');
  const known = useMemo(() => new Set(ctx.all.map(i => i.w.toLowerCase())), [ctx]);
  const order: ShiftQ[] = useMemo(() => {
    if (mode === 'nv') return shuffle(NVS).slice(0, 8).map(nv => ({ kind: 'nv', nv, verb: Math.random() < 0.5 }));
    const inUnit = (f: Fam) => known.has(f.d.join('').toLowerCase()) || known.has(f.b.join('').toLowerCase());
    const a = shuffle(FAMS.filter(inUnit)); const b = shuffle(FAMS.filter(f => !inUnit(f)));
    const shifts = [...a, ...b].filter(f => f.rule !== 'neutral').slice(0, 6); const neutral = shuffle(FAMS.filter(f => f.rule === 'neutral')).slice(0, 2);
    return shuffle([...shifts, ...neutral]).map(f => ({ kind: 'fam', f }));
  }, [mode, known]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true);
  useEffect(() => { setR(0); setScore(0); setMarks({}); setDone(false); setFirst(true); }, [mode]);
  const cur = order[r];
  const word = cur ? (cur.kind === 'fam' ? cur.f.d : cur.nv.syl) : []; const strong = cur ? (cur.kind === 'fam' ? cur.f.ds : cur.verb ? 1 : 0) : 0;
  const spoken = cur ? (cur.kind === 'fam' ? cur.f.d.join('') : cur.nv.syl.join('')) : '';
  useEffect(() => { if (cur && cur.kind === 'fam') { const t = setTimeout(() => say(cur.f.b.join(''), 0.75), 350); return () => clearTimeout(t); } return undefined; }, [r, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useKeys(e => { const k = parseInt(e.key, 10); if (k >= 1 && k <= word.length) pick(k - 1); }, [r, done, marks, mode]);
  function pick(i: number) {
    if (done || !cur) return;
    if (i === strong) { setMarks({ ...marks, [i]: 'good' }); sfx.boing(); burst(); if (first) setScore(s => s + 1); setDone(true); if (cur.kind === 'fam') speakSeq([cur.f.b.join(''), spoken], 0.75); else say(cur.verb ? cur.nv.v.replace('___', spoken) : cur.nv.n.replace('___', spoken), 0.8); }
    else { setFirst(false); setMarks({ ...marks, [i]: 'bad' }); sfx.bad(); }
  }
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setMarks({}); setDone(false); setFirst(true); } };
  const modeBar = <div className="u-row sd-modes"><button className={'u-btn' + (mode === 'fam' ? ' u-main' : '')} onClick={() => setMode('fam')}>🔀 Word families</button><button className={'u-btn' + (mode === 'nv' ? ' u-main' : '')} onClick={() => setMode('nv')}>📝 Noun or verb?</button></div>;
  if (!cur) return <div>{modeBar}<p className="u-msg">No words here.</p></div>;
  const big = (syl: string[], s: number) => syl.map((c, i) => i === s ? c.toUpperCase() : c).join('·');
  return (
    <div className="sd-wrap">
      {modeBar}
      <Head r={r} rounds={order.length} score={score} />
      {cur.kind === 'fam' ? <>
        <div className="sd-shift"><span className="sd-base"><button className="u-btn" onClick={() => say(cur.f.b.join(''), 0.7)}>🔊</button> {cur.f.b.map((c, i) => <span key={i} className={i === cur.f.bs ? 'big' : ''}>{c}</span>)}</span><span className="sd-arrow" aria-hidden="true">➜</span><span className="sd-new">{cur.f.d.join('')}</span></div>
        <p className="u-center u-q">A new ending! Where does the strong beat go now? <span lang="ja" className="sd-jaq">語尾がついたら、強い所はどこ？</span></p>
      </> : <>
        <p className="sd-nvsent">{(cur.verb ? cur.nv.v : cur.nv.n).split('___').map((p, i, a) => <span key={i}>{p}{i < a.length - 1 && <b className="sd-blankw">{spoken}</b>}</span>)}</p>
        <p className="u-center u-q">Is “{spoken}” a noun or a verb here? Tap its strong beat. <span lang="ja" className="sd-jaq">名詞？動詞？ 強い所をタップ</span></p>
      </>}
      <div className={'sd-syls' + (done ? ' done' : '')}>
        {word.map((c, i) => <button key={i} className={'sd-syl ' + (marks[i] || '') + (done ? (i === strong ? ' strong' : ' weak') : '')} onClick={() => pick(i)}>{done && i === strong && <span className="sd-roo" aria-hidden="true">🦘</span>}<span className="sg-n" aria-hidden="true">{i + 1}</span>{c}</button>)}
      </div>
      {!done && cur.kind === 'fam' && <div className="u-row"><button className="u-btn" onClick={() => say(spoken, 0.75)}>🔊 Hear the new word</button></div>}
      {!done && cur.kind === 'nv' && <div className="u-row"><button className="u-btn" onClick={() => say((cur.verb ? cur.nv.v : cur.nv.n).replace('___', spoken), 0.8)}>🔊 Hear the sentence</button></div>}
      {done && <div className="sd-explain">{cur.kind === 'fam' ? <>
        <b>{big(cur.f.b, cur.f.bs)}</b> ➜ <b>{big(cur.f.d, cur.f.ds)}</b>{cur.f.rule === 'neutral' ? ' (the beat stayed!)' : ' (the beat moved!)'}<br />📏 {RULES[cur.f.rule].en} <span lang="ja">{RULES[cur.f.rule].ja}</span>
        <div className="u-row"><button className="u-btn" onClick={() => speakSeq([cur.f.b.join(''), spoken], 0.7)}>🔊 Both words</button><ToolLink k="scope" /></div>
      </> : <>
        <b>{big(cur.nv.syl, strong)}</b> is a <b>{cur.verb ? 'verb' : 'noun'}</b> here. 📏 Two-syllable pairs: NOUN = strong at the front, VERB = strong at the back. <span lang="ja">名詞は前、動詞は後ろが強い。{cur.nv.ja}</span>
        <div className="u-row"><button className="u-btn" onClick={() => say(cur.nv.n.replace('___', cur.nv.syl.join('')), 0.8)}>🔊 Noun: {big(cur.nv.syl, 0)}</button><button className="u-btn" onClick={() => say(cur.nv.v.replace('___', cur.nv.syl.join('')), 0.8)}>🔊 Verb: {big(cur.nv.syl, 1)}</button></div>
      </>}</div>}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* ---------- 16. 💓 Beat Catcher: tap the words that carry the beat ---------- */
const FUNC = new Set('a an the to of in on at for from with by about as and but or so if than i you he she it we they me him her us them my your his its our their is am are was were be been being do does did have has had can could will would shall should may might must to'.split(' '));
const FLEX = new Set('this that these those there here some any all very much many too also just not up out off'.split(' '));
const AUX = new Set('is am are was were do does did have has had can could will would should'.split(' '));
const PREP = new Set('to of in on at for from with by about'.split(' '));
const BEAT_FALLBACK = ['The cat sat on the mat.', 'I want to go to the park.', 'She likes to read a book.', 'Tell me what you want to do.', 'We went to the zoo by bus.', 'Can you play the piano?'];
type Tok = { w: string; s: 0 | 1 | 2 }; // 0 weak · 1 strong · 2 either
function beatToks(sent: string): Tok[] {
  const words = sent.replace(/[“”"]/g, '').split(/\s+/).filter(Boolean);
  return words.map((raw, i) => {
    const w = raw.toLowerCase().replace(/[^a-z']/g, ''); const last = i === words.length - 1;
    if (/n't$/.test(w)) return { w: raw, s: 1 };
    if (FLEX.has(w)) return { w: raw, s: 2 };
    if (last && (AUX.has(w) || PREP.has(w))) return { w: raw, s: 1 };
    if (FUNC.has(w) || /^(i'm|you're|he's|she's|it's|we're|they're|i'll|let's)$/.test(w)) return { w: raw, s: 0 };
    return { w: raw, s: 1 };
  });
}
export function BeatCatcher({ ctx }: { ctx: GameCtx }) {
  const sents = useMemo(() => { const s = (ctx.sents || []).filter(x => !x.includes('___')).map(x => x.trim()).filter(x => { const n = x.split(/\s+/).length; return n >= 4 && n <= 10 && /^[A-Za-z'’.,!?\s-]+$/.test(x); }); const base = s.length >= 3 ? s : s.concat(BEAT_FALLBACK); return shuffle(Array.from(new Set(base))).slice(0, 6); }, [ctx]);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [sel, setSel] = useState<number[]>([]); const [res, setRes] = useState<null | boolean>(null); const [first, setFirst] = useState(true); const [beat, setBeat] = useState(-1);
  const timers = useRef<any[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const sent = sents[r]; const toks = useMemo(() => sent ? beatToks(sent) : [], [sent]);
  useEffect(() => { if (sent) { const t = setTimeout(() => say(sent, 0.8), 400); return () => clearTimeout(t); } return undefined; }, [sent]);
  if (!sent) return <p className="u-msg">No sentences here.</p>;
  const must = toks.map((t, i) => t.s === 1 ? i : -1).filter(i => i >= 0);
  const toggle = (i: number) => { if (res === true) return; setRes(null); setSel(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]); };
  const check = () => {
    const ok = must.every(i => sel.includes(i)) && sel.every(i => toks[i].s !== 0); setRes(ok);
    if (ok) { sfx.good(); burst(); if (first) setScore(s => s + 1); timers.current.push(setTimeout(playBeat, 600)); } else { setFirst(false); sfx.bad(); }
  };
  function playBeat() {
    timers.current.forEach(clearTimeout); timers.current = [];
    const strong = toks.map((t, i) => t.s === 1 || (t.s === 2 && sel.includes(i)) ? i : -1).filter(i => i >= 0); const BEAT = 650; let t = 0;
    const firstS = strong[0] ?? 0; const pre = firstS; t = pre ? 0 : 0;
    const times: number[] = new Array(toks.length).fill(0);
    for (let i = 0; i < firstS; i++) times[i] = (i + 1) * BEAT / (firstS + 1) - BEAT / 2;
    strong.forEach((si, n) => { times[si] = n * BEAT; const nx = strong[n + 1] ?? toks.length; const cnt = nx - si - 1; for (let a = 1; a <= cnt; a++) times[si + a] = n * BEAT + a * BEAT / (cnt + 1); });
    const off = Math.min(...times); toks.forEach((tk, i) => { const at = times[i] - off + 200; timers.current.push(setTimeout(() => { setBeat(i); if (strong.includes(i)) sfx.kick(); else (sfx as any).hat ? (sfx as any).hat() : sfx.tick(); }, at)); });
    timers.current.push(setTimeout(() => setBeat(-1), Math.max(...times) - off + 700)); timers.current.push(setTimeout(() => say(sent, 0.85), Math.max(...times) - off + 900));
  }
  const next = () => { timers.current.forEach(clearTimeout); setBeat(-1); if (r + 1 >= sents.length) ctx.finish(score, sents.length); else { setR(r + 1); setSel([]); setRes(null); setFirst(true); } };
  const nStrong = must.length + toks.filter((t, i) => t.s === 2 && sel.includes(i)).length;
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={sents.length} score={score} />
      <p className="u-center u-q">Which words carry the heartbeat 💓? Tap the STRONG words. <span lang="ja" className="sd-jaq">強く言う単語（ビート）をタップ</span></p>
      <div className="sd-beatline">
        {toks.map((t, i) => {
          const on = sel.includes(i); const showS = res === true ? (t.s === 1 || (t.s === 2 && on)) : on;
          const cls = res === false ? (on && t.s === 0 ? ' bad' : !on && t.s === 1 ? ' miss' : on ? ' on' : '') : showS ? ' on' : res === true ? ' small' : '';
          return <button key={i} className={'sd-bw' + cls + (beat === i ? ' beat' : '')} onClick={() => toggle(i)} aria-pressed={on}>{showS && <span className="sd-heart" aria-hidden="true">💓</span>}{t.w}</button>;
        })}
      </div>
      {res !== true && <div className="u-row"><button className="u-btn" onClick={() => say(sent, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(sent, 0.55)}>🐢 Slow</button><button className="u-btn u-main u-big-btn" onClick={check} disabled={!sel.length}>Check ✓</button></div>}
      {res === false && <p className="u-center sd-no">Almost! Orange = a strong word you missed. Red = a small word (it gets squeezed). <span lang="ja">もう一回！</span></p>}
      {res === true && <div className="sd-explain"><b>{nStrong}</b> beats in <b>{toks.length}</b> words. The <b>content words</b> (things, actions, describing words, question words, “not”) carry the beat. Small words (a, the, to, is, I, you…) get squeezed in between, quick and quiet.
        <p className="u-small">Japanese gives every mora the same time; English leans on the strong words. That’s why “the CAT sat on the MAT” has only a few beats. <span lang="ja">英語は強い単語にビート、小さい単語はつめて短く。</span></p>
        <div className="u-row"><button className="u-btn" onClick={playBeat}>💓 Play the heartbeat</button><button className="u-btn" onClick={() => speakSeq(toks.map(t => t.w), 0.95)}>🤖 Robot: every word the same</button><ToolLink k="scope" /></div></div>}
      {res === true && <NextBtn last={r + 1 >= sents.length} onClick={next} />}
    </div>
  );
}

/* ---------- need checks ---------- */
export function soundNeed(id: string, pool: Item[]): string | null {
  const jhs = isJHS(gidNow());
  if (id === 'vgarden') { const it = withInfo(pool, vowelOk); return it.length >= 4 && new Set(it.map(x => x.f.sv)).size >= 2 ? null : 'This game needs at least 4 single words (like “cat” or “apple”).'; }
  if (id === 'pairs') return null;
  if (id === 'mouth') { const it = withInfo(pool, mouthOk); return it.length >= 4 && new Set(it.map(x => catOf(x.f.first).id)).size >= 2 ? null : 'This game needs more single words that start with a consonant (like “dog”).'; }
  if (id === 'stress') return withInfo(pool, stressOk).length >= 3 ? null : 'This game needs at least 3 words with 2 or more beats (like “ba-NA-na”).' + (jhs ? '' : ' Try Grade Mix!');
  if (id === 'mochi' || id === 'tongue') { const it = withInfo(pool, mapOk); return it.length >= 4 && new Set(it.map(x => x.f.sv)).size >= 2 ? null : 'This game needs at least 4 single words (like “cat” or “moon”).'; }
  if (id === 'air') { const it = withInfo(pool, airOk); return it.length >= 4 && new Set(it.map(x => airOf(x.f.first))).size >= 2 ? null : 'This game needs more single words that start with a consonant (like “dog” or “sun”).'; }
  if (id === 'ghost') return withInfo(pool, ghostOk).length >= 3 ? null : 'This game needs at least 3 words with a lazy “uh” sound (like “banana”).';
  if (id === 'robot') return withInfo(pool, stressOk).length >= 3 ? null : 'This game needs at least 3 words with 2 or more beats.';
  if (id === 'beats') return withInfo(pool, beatOk).length >= 4 ? null : 'This game needs at least 4 single words.';
  return null;
}
export const SOUND_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = {
  vgarden: VowelGarden, pairs: ShipSheep, mouth: MouthDetective, stress: StressHop, beats: ClapBeats, mochi: MochiMap, tongue: TongueShapes, air: PopHissHum, ninja: SoundNinja, puff: PuffBalloons, bottles: BottleBand, ghost: GhostVowels, robot: RobotReal, shift: StressShift, heartbeat: BeatCatcher, soundlab: SoundLab,
};
