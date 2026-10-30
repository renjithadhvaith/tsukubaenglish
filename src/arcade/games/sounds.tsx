// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: 🔊 Sounds tab (+ v13: Mochi Map, Tongue Shapes, Pop Hiss or Hum). Pronunciation games built on Renjith's three tools:
   The Sound Garden (vowels), The Sound Forge (consonants) and StressScope (word stress).
   Uses only the GameCtx passed in, speech and sound, plus data/phonics.ts. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameCtx } from './types';
import type { Item } from '../lib/core';
import { PHON, PAIRS, PAIR_BANK } from '../data/phonics';
import { say, stopSpeech } from '../lib/speech';
import { sfx } from '../lib/sfx';
import './sentences.css';
import './sounds.css';
import { MouthMotion } from './mouthmotion';
import { StressChart } from './stresschart';

export const TOOL_LINKS = {
  garden: { name: 'The Sound Garden', emoji: '🌸', url: 'https://renjithadhvaith.github.io/the-sound-garden/', desc: 'A talking vowel chart, Tongue Studio, Breezy’s voice tunnel, the Rooms (why size changes the note) and Kuu’s cave games.' },
  forge: { name: 'The Sound Forge', emoji: '🔥', url: 'https://renjithadhvaith.github.io/the-sound-forge/', desc: 'How your mouth makes every consonant: who touches whom, how long, and where the air goes. With Zoom and the Read the Mouth game.' },
  scope: { name: 'StressScope', emoji: '📈', url: 'https://renjithadhvaith.github.io/stressscope/', desc: 'Watch the voice move: word stress and rhythm.' },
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
      {emoji && <span className="sd-pic" aria-hidden="true">{it.p}</span>}
      {!hideWord && (loud
        ? <span className="sd-w">{loud.chunks.map((c, k) => <span key={k}>{k > 0 && <span className="sd-dot" aria-hidden="true">·</span>}{k === loud.strong ? <mark className="sd-loud">{c}</mark> : c}</span>)}</span>
        : <span className="sd-w">{it.w}</span>)}
      {!emoji && it.p && it.p[0] !== '#' && <span className="sd-ja" lang="ja">{it.p}</span>}
    </div>
  );
}
function ToolLink({ k }: { k: 'garden' | 'forge' | 'scope' }) {
  const t = TOOL_LINKS[k];
  return <a className="sd-tool" href={t.url} target="_blank" rel="noopener noreferrer">{t.emoji} Learn more in {t.name} ↗</a>;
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
function vowelOk(f: Info) { return f.strong >= 0 && !!VOWELS[f.sv] && (f.svNext !== 'R' || ['ɑː', 'ɔː', 'ɜː'].includes(f.sv)) && f.n <= 4; }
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
  'e (bed) / a (cat)': 'Bed: like え. Cat: open wider, between あ and え.',
  'o (boat) / aw (ball)': 'Boat: slide お → う. Ball: round lips, one long “aw”.',
};
type PairRound = { a: { w: string; p: string }; b: { w: string; p: string }; lab: string; unit: string };
export function pairRounds(ctx: GameCtx, max = 8): PairRound[] {
  const out: PairRound[] = []; const used = new Set<string>();
  const items = withInfo(ctx.pool, () => true);
  const bankPic: Record<string, string> = {}; PAIR_BANK.forEach(([a, pa, b, pb]) => { bankPic[a] = pa; bankPic[b] = pb; });
  for (const { it, f } of shuffle(items)) {
    const ps = PAIRS[f.key]; if (!ps || !ps.length) continue;
    const [w, lab] = rand(ps).split(':');
    const k = [f.key, w].sort().join('|'); if (used.has(k)) continue; used.add(k);
    out.push({ a: { w: it.w, p: isEmojiPic(it.p) ? it.p : (bankPic[f.key] || '') }, b: { w, p: bankPic[w] || '' }, lab, unit: it.w });
    if (out.length >= max) break;
  }
  for (const [a, pa, b, pb, lab] of shuffle(PAIR_BANK)) {
    if (out.length >= max) break;
    const k = [a, b].sort().join('|'); if (used.has(k)) continue; used.add(k);
    out.push({ a: { w: a, p: pa }, b: { w: b, p: pb }, lab, unit: '' });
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
            <span className="sd-pic" aria-hidden="true">{c.p || '🔤'}</span><span className="sd-w">{c.w}</span>
          </button>
        ))}
      </div>
      <div className="u-row"><button className="u-btn" onClick={() => play(0.8)}>🔊 Again</button><button className="u-btn" onClick={() => play(0.5)}>🐢 Slow</button>{solved && <button className="u-btn" onClick={() => speakSeq([cards[0].w, cards[1].w, cards[0].w, cards[1].w], 0.7)}>🔁 Hear both</button>}</div>
      {solved && <div className="sd-explain">{PAIR_TIPS[cur.lab] || 'Only one sound is different. Can you hear it?'}<br /><b>Your turn:</b> say both words to a partner. Can they tell which one you said? <span lang="ja">ペアに言ってみよう！</span><div className="u-row"><ToolLink k={/^[a-z] \/ |^(s|z) \/ th/.test(cur.lab) ? 'forge' : 'garden'} /></div></div>}
      {solved && <NextBtn last={r + 1 >= rounds.length} onClick={next} />}
    </div>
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
/* x = front→back, y = high→low (same places as the blooms on The Sound Garden chart);
   pts/jaw/round/spread = the side-view tongue from its Tongue Studio (tip, blade, front, dorsum, root). */
type VShape = { x: number; y: number; pts: number[][]; jaw: number; round: number; spread: number; focus: string; habit: string; fix: string };
export const VMAP: Record<string, VShape> = {
  'iː': { x: 12, y: 10, pts: [[100, 186], [135, 150], [180, 118], [235, 128], [284, 205]], jaw: .2, round: 0, spread: 1, focus: 'Keep the tip low; lift the front of the tongue high and forward.', habit: 'Lifting the tip', fix: 'Rest the tip behind the lower teeth and raise the front of the tongue instead.' },
  'ɪ': { x: 26, y: 24, pts: [[100, 188], [135, 156], [180, 128], [235, 136], [288, 206]], jaw: .28, round: 0, spread: .6, focus: 'Relax and keep it short: just below “ee”, lips only lightly spread.', habit: 'Drifting up to a tense “ee”', fix: 'Let the front of the tongue sink a touch and relax the lips; keep it short.' },
  'e': { x: 24, y: 54, pts: [[100, 188], [135, 160], [180, 135], [235, 145], [292, 208]], jaw: .4, round: 0, spread: .6, focus: 'A little lower than “ee”; let the jaw open slightly.', habit: 'Pointing the tip up', fix: 'Keep the tip down and raise only the front of the tongue, a little.' },
  'æ': { x: 30, y: 80, pts: [[100, 196], [135, 184], [180, 172], [238, 186], [308, 218]], jaw: .85, round: 0, spread: .8, focus: 'Drop the jaw and keep the tongue forward and low. Not あ (too far back), not え (too high).', habit: 'Sliding back to “ah”', fix: 'Keep the tongue forward and spread the lips; do not pull back.' },
  'ʌ': { x: 56, y: 66, pts: [[100, 194], [135, 186], [180, 176], [238, 174], [304, 216]], jaw: .6, round: 0, spread: .3, focus: 'Short and relaxed: jaw half open, tongue low in the middle, not far back.', habit: 'Too far back, too wide and long', fix: 'Keep it short and in the middle: open the jaw less.' },
  'ɑː': { x: 72, y: 86, pts: [[100, 200], [135, 200], [180, 205], [240, 210], [318, 225]], jaw: 1, round: 0, spread: .2, focus: 'Let the whole tongue sink; open the jaw. Long, low and back.', habit: 'Pulling the tip back', fix: 'Open the jaw and let the whole tongue sink; leave the tip where it is.' },
  'ɔː': { x: 81, y: 54, pts: [[100, 197], [135, 190], [182, 180], [252, 150], [312, 215]], jaw: .7, round: .6, spread: 0, focus: 'Open the jaw more than for “oh”, round the lips, and hold it long.', habit: 'Not rounding enough (オ)', fix: 'Open the jaw and round the lips; keep it long.' },
  'ʊ': { x: 70, y: 26, pts: [[100, 194], [135, 188], [180, 170], [252, 122], [300, 200]], jaw: .3, round: .55, spread: 0, focus: 'Short and relaxed: back of the tongue up, lips only lightly round.', habit: 'Tensing into a long “oo”', fix: 'Relax the lips and let the back of the tongue drop a little; keep it short.' },
  'uː': { x: 84, y: 12, pts: [[100, 195], [135, 190], [180, 172], [255, 112], [302, 198]], jaw: .2, round: 1, spread: 0, focus: 'Lift the BACK of the tongue and push the lips forward. Do not curl the tip.', habit: 'Curling the tip', fix: 'Keep the tip low and flat; raise the back of the tongue and push the lips forward.' },
  'ɜː': { x: 44, y: 42, pts: [[100, 190], [135, 176], [180, 156], [240, 152], [298, 208]], jaw: .4, round: 0, spread: .2, focus: 'Tongue in the middle, jaw half open, lips relaxed. In US “bird” the tongue bunches a little.', habit: 'Opening to a full “ah” (アー)', fix: 'Stay half open with the tongue in the middle, not low and back.' },
};
const JP_HINTS: [string, number, number][] = [['い', 17, 14], ['え', 27, 50], ['あ', 52, 76], ['お', 78, 48], ['う', 70, 17]];
const mapOk = (f: Info) => vowelOk(f) && !!VMAP[f.sv];
function LoudNote({ f, seen }: { f: Info; seen: boolean }) {
  if (f.n < 2) return null;
  const c = f.chunks ? f.chunks[f.strong] : '';
  return <p className="u-center u-small sd-loudnote">👂 This word has {f.n} vowel sounds. Use the <b>LOUD</b> one{c && seen ? <> (<mark className="sd-loud">{c}</mark>)</> : null}. <span lang="ja">いちばん強く読む母音で答えよう。</span></p>;
}
function useRounds<T>(items: T[], n = 8) { return useMemo(() => shuffle(items).slice(0, n), [items]); } // eslint-disable-line react-hooks/exhaustive-deps

/* ---------- 7. 🍡 Mochi Map: drop the mochi where your tongue goes ---------- */
export function MochiMap({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, mapOk), [ctx]);
  const order = useRounds(items);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [first, setFirst] = useState(true);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null); const [res, setRes] = useState<null | 'good' | 'bad'>(null); const [miss, setMiss] = useState('');
  const svg = useRef<SVGSVGElement | null>(null); const drag = useRef(false);
  const cur = order[r];
  useEffect(() => { if (cur) { const t = setTimeout(() => say(cur.it.w, 0.8), 350); return () => clearTimeout(t); } return undefined; }, [cur]);
  if (!cur) return <p className="u-msg">This unit needs more single words with clear vowels.</p>;
  const right = cur.f.sv; const T = VMAP[right];
  const at = (e: any) => { const b = svg.current?.getBoundingClientRect(); if (!b || !b.width) return null; return { x: Math.max(4, Math.min(96, (e.clientX - b.left) / b.width * 100)), y: Math.max(3, Math.min(87, (e.clientY - b.top) / b.height * 90)) }; };
  const nearest = (p: { x: number; y: number }) => { let best = '', d = 1e9; for (const k of Object.keys(VMAP)) { const v = VMAP[k]; const dd = (v.x - p.x) ** 2 + (v.y * 0.9 - p.y) ** 2; if (dd < d) { d = dd; best = k; } } return best; };
  const drop = (p: { x: number; y: number }) => {
    const near = nearest(p); const dist = Math.hypot(T.x - p.x, T.y * 0.9 - p.y);
    if (near === right || dist < 12) { setRes('good'); sfx.good(); burst(); ctx.record(cur.it.w, first); if (first) setScore(s => s + 1); speakSeq([cur.it.w, VOWELS[right].key], 0.8); }
    else { setRes('bad'); setFirst(false); setMiss(near); sfx.bad(); say(VOWELS[near].key, 0.8); }
  };
  const down = (e: any) => { if (res === 'good') return; drag.current = true; try { (e.target as Element).setPointerCapture?.(e.pointerId); } catch { /* ignore */ } const p = at(e); if (p) { setPos(p); setRes(null); } };
  const move = (e: any) => { if (!drag.current || res === 'good') return; const p = at(e); if (p) setPos(p); };
  const up = (e: any) => { if (!drag.current) return; drag.current = false; const p = at(e) || pos; if (p) { setPos(p); drop(p); } };
  const next = () => { if (r + 1 >= order.length) ctx.finish(score, order.length); else { setR(r + 1); setPos(null); setRes(null); setFirst(true); setMiss(''); } };
  const solved = res === 'good'; const V = VOWELS[right];
  return (
    <div className="sd-wrap">
      <Head r={r} rounds={order.length} score={score} />
      <div className="sd-stage"><Word it={cur.it} big loud={cur.f.n > 1 && cur.f.chunks && solved ? { chunks: cur.f.chunks, strong: cur.f.strong } : null} /><div className="u-row"><button className="u-btn" onClick={() => say(cur.it.w, 0.8)}>🔊 Again</button><button className="u-btn" onClick={() => say(cur.it.w, 0.5)}>🐢 Slow</button></div></div>
      <p className="u-center u-q">Where does your tongue go? Drop the mochi 🍡 on the map. <span lang="ja" className="sd-jaq">舌はどこ？ おもちを地図に置こう。</span></p>
      <LoudNote f={cur.f} seen={solved} />
      <div className="sd-mapbox">
        <span className="sd-ax top">⬆ high tongue · mouth closed <span lang="ja">口を閉じる</span></span>
        <span className="sd-ax bot">⬇ low tongue · jaw open <span lang="ja">口を大きく</span></span>
        <span className="sd-ax lft">front<br /><span lang="ja">前</span></span><span className="sd-ax rgt">back<br /><span lang="ja">おく</span></span>
        <svg ref={svg} className="sd-map" viewBox="0 0 100 90" preserveAspectRatio="none" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = false; }} role="img" aria-label="Vowel map. Tap or drag to drop the mochi.">
          <polygon points="8,5 92,5 74,84 26,84" className="sd-bed" />
          <line x1="50" y1="5" x2="50" y2="84" className="sd-grid" /><line x1="17" y1="44" x2="83" y2="44" className="sd-grid" />
          {!solved && JP_HINTS.map(([k, x, y]) => <text key={k} x={x} y={y} className="sd-jph" lang="ja">{k}</text>)}
          {solved && Object.keys(VMAP).map(k => <g key={k} opacity={k === right ? 1 : 0.45}><circle cx={VMAP[k].x} cy={VMAP[k].y * 0.9} r={k === right ? 5 : 3} fill={VOWELS[k].color} /><text x={VMAP[k].x} y={VMAP[k].y * 0.9 + (k === right ? 10 : 7)} className={'sd-mk' + (k === right ? ' on' : '')}>{VOWELS[k].key}</text></g>)}
          {res === 'bad' && miss && <g><circle cx={VMAP[miss].x} cy={VMAP[miss].y * 0.9} r="3" fill="none" className="sd-missring" /><text x={VMAP[miss].x} y={VMAP[miss].y * 0.9 - 5} className="sd-mk">{VOWELS[miss].pic} {VOWELS[miss].key}</text></g>}
          {pos && <text x={pos.x} y={pos.y + 3} className={'sd-mochi' + (res ? ' ' + res : '')}>🍡</text>}
        </svg>
      </div>
      {res === 'bad' && <p className="u-center sd-no">That spot sounds like <b>{VOWELS[miss].pic} {VOWELS[miss].key}</b>. Listen again and move the mochi! <span lang="ja">もう一回！</span></p>}
      {solved && <div className="sd-explain"><b>{cur.it.w}</b> and <b>{V.key}</b> {V.pic} share <b>/{right}/</b>. {T.focus} <br /><span lang="ja">{V.ja}</span>
        <p className="sd-tip">⚠️ Watch out: <b>{T.habit}</b>. ✅ {T.fix}</p>
        <div className="u-row"><button className="u-btn" onClick={() => speakSeq([cur.it.w, V.key, cur.it.w], 0.75)}>🔊 Say both</button><ToolLink k="garden" /></div></div>}
      {solved && <NextBtn last={r + 1 >= order.length} onClick={next} />}
    </div>
  );
}

/* ---------- 8. 👅 Tongue Shapes: which side view makes this vowel? ---------- */
function curve(p: number[][]) { let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; d += i === 1 ? ` L${mx} ${my}` : ` Q${a[0]} ${a[1]} ${mx} ${my}`; } const l = p[p.length - 1]; return d + ` L${l[0]} ${l[1]}`; }
export function TongueSVG({ v, small = false }: { v: VShape; small?: boolean }) {
  const lipX = 78 - v.round * 18; const lipGap = 6 + v.jaw * 30; const lipT = 7 - v.spread * 3 + v.round * 2;
  const jawY = 175 + v.jaw * 40; const pts = v.pts.map(([x, y]) => [x, y + v.jaw * 18]);
  const top = curve(pts); const tongue = top + ` L330 ${jawY + 60} L100 ${jawY + 60} Z`;
  return (
    <svg viewBox="40 60 320 230" className={'sd-tng' + (small ? ' small' : '')} role="img" aria-label="Side view of the mouth and tongue">
      <path d="M92 150 C130 98 230 86 300 112 C322 122 334 150 334 190 L334 290" className="sd-tng-roof" />
      <path d={`M92 ${jawY} L100 ${jawY + 8} L100 ${jawY + 60}`} className="sd-tng-roof" />
      <path d={tongue} className="sd-tng-body" />
      <path d={top} className="sd-tng-line" />
      <ellipse cx={lipX} cy={150 - lipGap / 2 - lipT / 2} rx={11 - v.spread * 2 + v.round * 3} ry={lipT} className="sd-tng-lip" />
      <ellipse cx={lipX} cy={150 + lipGap / 2 + lipT / 2 + v.jaw * 10} rx={11 - v.spread * 2 + v.round * 3} ry={lipT} className="sd-tng-lip" />
      {!small && <g className="sd-lbl"><text x="56" y="120">lips</text><text x="190" y="84">roof</text><text x="300" y="276">throat</text></g>}
    </svg>
  );
}
export function TongueShapes({ ctx }: { ctx: GameCtx }) {
  const items = useMemo(() => withInfo(ctx.pool, mapOk), [ctx]);
  const order = useRounds(items);
  const [r, setR] = useState(0); const [score, setScore] = useState(0); const [marks, setMarks] = useState<Record<number, string>>({}); const [done, setDone] = useState(false); const [first, setFirst] = useState(true);
  const cur = order[r];
  const opts = useMemo(() => {
    if (!cur) return [];
    const right = cur.f.sv; const R = VMAP[right]; const inWord = new Set(cur.f.vowels.map(x => x.v));
    const far = shuffle(Object.keys(VMAP).filter(k => k !== right && !inWord.has(k) && Math.hypot(VMAP[k].x - R.x, VMAP[k].y - R.y) > 26));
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
  const T = VMAP[cur.f.sv]; const V = VOWELS[cur.f.sv];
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
      {done && <div className="sd-explain sd-explain-mouth"><TongueSVG v={T} />
        <div><b>{cur.it.w}</b> uses <b>/{cur.f.sv}/</b>, like <b>{V.key}</b> {V.pic}. {T.focus}<br /><span lang="ja">{V.ja}</span>
          <p className="sd-tip">⚠️ Common habit: <b>{T.habit}</b>. ✅ {T.fix}</p>
          <p className="u-small">The <b>whole</b> tongue moves, not only the tip! <span lang="ja">舌先だけでなく、舌全体が動くよ。</span></p>
          <ToolLink k="garden" /></div></div>}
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
          {tip && <p className="sd-tip">👉 <b>Try it:</b> {tip.t}</p>}
          {tip && <p className="sd-tip">🇯🇵 {tip.jp}</p>}
          {['p', 't', 'k'].includes(ph) && <p className="u-small">🧻 Puff test: hold a tissue in front of your lips. For “{ph}” it should flutter! <span lang="ja">ティッシュがゆれるかな？</span></p>}
          <ToolLink k="forge" /></div>
      </div>}
      {done && <NextBtn last={r + 1 >= order.length} onClick={next} />}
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
  if (id === 'beats') return withInfo(pool, beatOk).length >= 4 ? null : 'This game needs at least 4 single words.';
  return null;
}
export const SOUND_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = {
  vgarden: VowelGarden, pairs: ShipSheep, mouth: MouthDetective, stress: StressHop, beats: ClapBeats, mochi: MochiMap, tongue: TongueShapes, air: PopHissHum, soundlab: SoundLab,
};
