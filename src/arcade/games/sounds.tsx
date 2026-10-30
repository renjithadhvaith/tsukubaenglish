// @ts-nocheck -- checked by Unit Arcade tests; skip strict type rules for this game file
/* Unit Arcade: 🔊 Sounds tab. Pronunciation games built on Renjith's three tools:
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
  garden: { name: 'The Sound Garden', emoji: '🌸', url: 'https://renjithadhvaith.github.io/the-sound-garden/', desc: 'A talking vowel chart. Tap a flower to hear each vowel.' },
  forge: { name: 'The Sound Forge', emoji: '🔥', url: 'https://renjithadhvaith.github.io/the-sound-forge/', desc: 'How your mouth makes every consonant.' },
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
      {done && <div className="sd-explain">{multi && loudChunk ? <>The loud part of <b>{cur.it.w}</b> (<b>{loudChunk}</b>) and <b>{V.key}</b> {V.pic} share the <b>/{cur.f.sv}/</b> sound.</> : <><b>{cur.it.w}</b> and <b>{V.key}</b> {V.pic} share the <b>/{cur.f.sv}/</b> sound.</>} {V.tip}<br /><span lang="ja">{V.ja}</span><div className="u-row"><button className="u-btn" onClick={() => speakSeq([cur.it.w, V.key, cur.it.w], 0.75)}>🔊 Say both</button><ToolLink k="garden" /></div></div>}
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

/* ---------- need checks ---------- */
export function soundNeed(id: string, pool: Item[]): string | null {
  const jhs = isJHS(gidNow());
  if (id === 'vgarden') { const it = withInfo(pool, vowelOk); return it.length >= 4 && new Set(it.map(x => x.f.sv)).size >= 2 ? null : 'This game needs at least 4 single words (like “cat” or “apple”).'; }
  if (id === 'pairs') return null;
  if (id === 'mouth') { const it = withInfo(pool, mouthOk); return it.length >= 4 && new Set(it.map(x => catOf(x.f.first).id)).size >= 2 ? null : 'This game needs more single words that start with a consonant (like “dog”).'; }
  if (id === 'stress') return withInfo(pool, stressOk).length >= 3 ? null : 'This game needs at least 3 words with 2 or more beats (like “ba-NA-na”).' + (jhs ? '' : ' Try Grade Mix!');
  if (id === 'beats') return withInfo(pool, beatOk).length >= 4 ? null : 'This game needs at least 4 single words.';
  return null;
}
export const SOUND_GAMES: Record<string, (p: { ctx: GameCtx }) => any> = {
  vgarden: VowelGarden, pairs: ShipSheep, mouth: MouthDetective, stress: StressHop, beats: ClapBeats, soundlab: SoundLab,
};
